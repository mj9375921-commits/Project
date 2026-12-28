#!/usr/bin/env node
/* Renderizador offline (Node) das músicas e SFX de A Chama de Lumen.
 * Usa os MESMOS dados, o MESMO compilador de eventos e os MESMOS coeficientes
 * de onda / buffers de ruído de game/js/audio.js. Aqui reimplementamos só as
 * primitivas do Web Audio que o player usa (OscillatorNode com PeriodicWave,
 * AudioBufferSourceNode em loop, GainNode com setValueAtTime / linearRamp /
 * exponentialRamp), com a mesma semântica de automação.
 *
 * Gera WAVs em game/tools/music/out/ e confere:
 *  - duração de cada loop; pico < 0 dBFS (sem clipping, ANTES do compressor);
 *  - nenhum silêncio inesperado (> 2,5 s abaixo de -60 dBFS) dentro da música;
 *  - emenda do loop: nível contínuo dos dois lados da emenda;
 *  - faixas "uma vez" terminam (últimos 0,25 s em silêncio).
 * Uso: node game/tools/music/render.js [ids...]   (sem ids = tudo)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const A = require(path.join(__dirname, '../../js/audio.js'));

const SR = 44100;
const OUT = path.join(__dirname, 'out');

// ---------- tabelas de onda limitadas em banda (como o PeriodicWave faz) ----------
const TABLE = 2048;
const LIMITS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128];
const tableCache = {};
function tablesFor(key) {
  if (tableCache[key]) return tableCache[key];
  const c = A.waveCoeffs(key), out = {};
  for (const L of LIMITS) {
    const t = new Float32Array(TABLE + 1);
    for (let i = 0; i < TABLE; i++) {
      let v = 0;
      for (let k = 1; k <= L; k++) { const a = 2 * Math.PI * k * i / TABLE; v += c.real[k] * Math.cos(a) + c.imag[k] * Math.sin(a); }
      t[i] = v;
    }
    t[TABLE] = t[0];
    out[L] = t;
  }
  tableCache[key] = out;
  return out;
}
function pickLimit(f) {
  const maxH = Math.floor((SR / 2) / Math.max(f, 1));
  let best = 1;
  for (const L of LIMITS) if (L <= maxH) best = L;
  return best;
}

// ---------- avaliação de automação com a semântica do AudioParam ----------
// pts: [[t, v, 's'|'l'|'e'], ...] em ordem. Valor em x: último evento <= x;
// se o próximo é rampa, interpola do evento anterior até ele.
function Param(pts) { this.p = pts; this.j = 0; }
Param.prototype.at = function (x) {
  const p = this.p;
  while (this.j + 1 < p.length && p[this.j + 1][0] <= x) this.j++;
  const cur = p[this.j];
  if (x < cur[0]) return cur[1];
  const nx = p[this.j + 1];
  if (!nx || nx[2] === 's') return cur[1];
  const u = (x - cur[0]) / (nx[0] - cur[0] || 1e-9);
  if (nx[2] === 'e') return cur[1] * Math.pow(nx[1] / cur[1], u);
  return cur[1] + (nx[1] - cur[1]) * u;
};
function gainPts(g) {
  const pts = [[g[0], g[1], 's']];
  for (let i = 2; i < g.length; i += 2) pts.push([g[i], g[i + 1], 'l']);
  return pts;
}

function renderEvent(ev, start, buf) {
  const n0 = Math.ceil(start * SR), n1 = Math.min(buf.length, Math.ceil((start + ev.end) * SR));
  const G = new Param(gainPts(ev.g)), P = new Param(ev.p);
  if (ev.wave === 'noise') {
    const data = A.makeNoise(ev.key), len = data.length, ratio = A.NOISE_SR / SR;
    let pos = 0;
    for (let n = n0; n < n1; n++) {
      const x = n / SR - start;
      const i = Math.floor(pos), fr = pos - i;
      const y = data[i % len] * (1 - fr) + data[(i + 1) % len] * fr;
      buf[n] += y * G.at(x);
      pos += P.at(x) * ratio;
      if (pos >= len) pos -= len * Math.floor(pos / len);
    }
  } else {
    const tabs = tablesFor(ev.key);
    let ph = 0;
    for (let n = n0; n < n1; n++) {
      const x = n / SR - start, f = P.at(x), t = tabs[pickLimit(f)];
      const fi = ph * TABLE, i = Math.floor(fi), fr = fi - i;
      buf[n] += (t[i] * (1 - fr) + t[i + 1] * fr) * G.at(x);
      ph += f / SR; ph -= Math.floor(ph);
    }
  }
}

function writeWav(file, buf) {
  const data = Buffer.alloc(buf.length * 2);
  for (let i = 0; i < buf.length; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i])) * 32767), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

const dB = v => (v > 0 ? 20 * Math.log10(v) : -Infinity);
function rms(buf, a, b) {
  a = Math.max(0, Math.floor(a * SR)); b = Math.min(buf.length, Math.floor(b * SR));
  let s = 0; for (let i = a; i < b; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / Math.max(1, b - a));
}
function longestSilence(buf, from, to, win = 0.05, thr = 0.001) {
  let best = 0, run = 0, at = 0, bestAt = 0;
  for (let t = from; t + win <= to; t += win) {
    if (rms(buf, t, t + win) < thr) { if (run === 0) at = t; run += win; if (run > best) { best = run; bestAt = at; } } else run = 0;
  }
  return { len: best, at: bestAt };
}

module.exports = { renderEvent, writeWav, rms, SR };
if (require.main === module) main();

function main() {
fs.mkdirSync(OUT, { recursive: true });
const gainMusic = A.LEVELS.master * A.LEVELS.music; // volume da música no máximo (1.0)
const gainSfx = A.LEVELS.master * A.LEVELS.sfx;
const errors = [], lines = [];
const only = process.argv.slice(2);

for (const id of A.MUSIC_IDS) {
  if (only.length && !only.includes(id)) continue;
  const c = A.compileSong(id);
  const t0 = Date.now();
  let total, placed = [];
  if (c.once) {
    total = c.length + 0.6;
    c.events.forEach(e => placed.push([e, e.t]));
  } else {
    // introdução + 2 voltas do loop (exatamente como o player agenda)
    total = c.loopEnd + c.loopLen;
    c.events.forEach(e => { if (!e.wrap) placed.push([e, e.t]); });
    c.events.forEach(e => { if (e.t >= c.loopStart - 1e-9) placed.push([e, e.t + c.loopLen]); });
  }
  const buf = new Float32Array(Math.ceil(total * SR));
  for (const [e, t] of placed) renderEvent(e, t, buf);
  for (let i = 0; i < buf.length; i++) buf[i] *= gainMusic;
  let peak = 0; for (let i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i]));
  const overall = rms(buf, 0, total);
  const problems = [];
  if (peak >= 1) problems.push(`CLIPPING pico ${dB(peak).toFixed(2)} dBFS`);
  const endCheck = c.once ? c.length - 0.5 : total - 0.3;
  const sil = longestSilence(buf, 0.3, endCheck);
  if (sil.len > 2.5) problems.push(`silêncio de ${sil.len.toFixed(2)} s em ${sil.at.toFixed(1)} s`);
  let seam = '';
  if (!c.once) {
    const before = rms(buf, c.loopEnd - 0.5, c.loopEnd), after = rms(buf, c.loopEnd, c.loopEnd + 0.5);
    const first = rms(buf, c.loopStart, c.loopStart + 0.5);
    seam = `emenda ${dB(before).toFixed(1)}→${dB(after).toFixed(1)} dB (início do loop na 1ª volta ${dB(first).toFixed(1)} dB)`;
    if (after < 0.001 || before < 0.001) problems.push('emenda do loop em silêncio');
    if (Math.abs(dB(after) - dB(first)) > 3) problems.push('2ª volta começa com nível diferente da 1ª');
  } else {
    const tail = rms(buf, total - 0.25, total);
    seam = `termina em ${c.length.toFixed(2)} s (cauda ${dB(tail).toFixed(0)} dB)`;
    if (tail > 0.001) problems.push('faixa "uma vez" não termina em silêncio');
  }
  writeWav(path.join(OUT, id + '.wav'), buf);
  const durTxt = c.once ? `${c.length.toFixed(1)} s (1x)` : `loop ${c.loopLen.toFixed(1)} s` + (c.loopStart ? ` + intro ${c.loopStart.toFixed(1)} s` : '');
  lines.push(`${id.padEnd(9)} ${durTxt.padEnd(24)} pico ${dB(peak).toFixed(2).padStart(6)} dBFS  RMS ${dB(overall).toFixed(1)} dB  ${seam}  [${((Date.now() - t0) / 1000).toFixed(1)} s]` +
    (problems.length ? '\n          !! ' + problems.join('; ') : ''));
  problems.forEach(p => errors.push(id + ': ' + p));
}

if (!only.length || only.includes('sfx')) {
  const sfxLine = [];
  for (const id of A.SFX_IDS) {
    const c = A.compileSfx(id), total = c.length + 0.2;
    const buf = new Float32Array(Math.ceil(total * SR));
    c.events.forEach(e => renderEvent(e, e.t, buf));
    let peak = 0; for (let i = 0; i < buf.length; i++) { buf[i] *= gainSfx; peak = Math.max(peak, Math.abs(buf[i])); }
    if (peak >= 1) errors.push(`sfx ${id}: CLIPPING ${dB(peak).toFixed(2)} dBFS`);
    if (peak < 0.01) errors.push(`sfx ${id}: quase mudo (${dB(peak).toFixed(1)} dBFS)`);
    writeWav(path.join(OUT, 'sfx_' + id + '.wav'), buf);
    sfxLine.push(`${id} ${c.length.toFixed(2)}s/${dB(peak).toFixed(1)}dB`);
  }
  lines.push('SFX (duração/pico): ' + sfxLine.join(', '));
}

console.log(lines.join('\n'));
console.log(`\nWAVs em ${OUT}`);
if (errors.length) { console.log('\nPROBLEMAS:'); errors.forEach(e => console.log('  x ' + e)); process.exit(1); }
console.log('OK: sem clipping, sem silêncio inesperado, loops contínuos, faixas "uma vez" terminam.');
}
