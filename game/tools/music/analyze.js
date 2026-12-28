#!/usr/bin/env node
/* Analisador de teoria e estrutura das músicas de A Chama de Lumen.
 * Usa os MESMOS dados e o MESMO parser de game/js/audio.js.
 *
 * Verifica, para cada seção de cada música:
 *  - compassos com a duração exata em todos os canais (e na linha de acordes);
 *  - toda nota (melodia, contracanto, baixo, notas de arpejo) dentro do tom/modo
 *    declarado, a não ser que esteja marcada com "!" (cromatismo proposital);
 *  - baixo (triângulo) coerente com o acorde: nota de acorde no início de cada acorde
 *    e nos tempos fortes (exceção só com "?");
 *  - sem quintas/oitavas paralelas grosseiras (amostragem por tempo) entre
 *    p1×tri, p1×p2 e p2×tri (arpejos são ignorados);
 *  - extensão de cada canal; duração dos loops (≥ 60 s), finais "uma vez";
 *  - presença do leitmotiv e do motivo de Vesper onde a história pede.
 * Uso: node game/tools/music/analyze.js   (código de saída 1 se houver erro)
 */
'use strict';
const path = require('path');
const A = require(path.join(__dirname, '../../js/audio.js'));

const SPEC_MUSIC = ['title', 'village', 'forest', 'cave', 'ruins', 'tower', 'boss', 'sad', 'ending', 'gameover', 'fanfare'];
const SPEC_ONCE = { ending: 1, gameover: 1, fanfare: 1 };
const SPEC_SFX = 'sword hit hurt enemy_die pickup heart key door chest text menu_move menu_select push plate fire ember boss_roar boss_hit boss_teleport beam_warn beam explosion save error lantern bolt'.split(' ');
const RANGE = { p1: [52, 98], p2: [45, 96], tri: [28, 64] }; // E3..D7, A2..C7, E1..E4
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const nm = m => NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);

const errors = [], warns = [], rows = [];
const err = (where, msg) => errors.push(where + ': ' + msg);
const warn = (where, msg) => warns.push(where + ': ' + msg);

// ---- conjuntos de ids ----
for (const id of SPEC_MUSIC) if (!A.SONGS[id]) err('músicas', 'falta a faixa ' + id);
for (const id of Object.keys(A.SONGS)) if (!SPEC_MUSIC.includes(id)) err('músicas', 'faixa fora do SPEC: ' + id);
for (const id of SPEC_SFX) if (!A.SFX[id]) err('sfx', 'falta o efeito ' + id);
for (const id of Object.keys(A.SFX)) if (!SPEC_SFX.includes(id)) err('sfx', 'efeito fora do SPEC: ' + id);
for (const id of SPEC_SFX) { try { const c = A.compileSfx(id); if (!(c.length > 0.02 && c.length < 3)) err('sfx ' + id, 'duração estranha ' + c.length.toFixed(2) + ' s'); } catch (e) { err('sfx ' + id, e.message); } }

function checkBars(where, line, spb, bars) {
  const len = spb * bars;
  if (line.total !== len) err(where, `duração total ${line.total} passos, esperado ${len} (${bars} compassos de ${spb})`);
  const want = [];
  for (let k = 1; k < bars; k++) want.push(k * spb);
  const got = line.bars.filter(b => b !== len);
  if (got.length !== want.length || got.some((b, i) => b !== want[i])) {
    // aponta o primeiro compasso errado
    let prev = 0;
    for (let i = 0; i < line.bars.length; i++) {
      const sz = line.bars[i] - prev;
      if (sz !== spb) { err(where, `compasso ${i + 1} tem ${sz} passos (esperado ${spb})`); break; }
      prev = line.bars[i];
    }
    if (got.length !== want.length) err(where, `${got.length + 1} compassos marcados, esperado ${bars}`);
  }
}

function soundingAt(line, step) { // item que soa no passo (nota/pausa), ou null
  for (const it of line.items) if (it.step <= step && step < it.step + it.dur) return it;
  return null;
}
function chordAt(chords, step) {
  for (const c of chords.items) if (c.step <= step && step < c.step + c.dur) return c;
  return null;
}
const isChordTone = (pc, c) => c.ints.some(i => (c.root + i) % 12 === pc);

for (const id of SPEC_MUSIC) {
  const song = A.SONGS[id];
  if (!song) continue;
  let comp;
  try { comp = A.compileSong(id); } catch (e) { err(id, 'não compila: ' + e.message); continue; }
  const keys = new Set(), samples = { p1: [], p2: [], tri: [] }; // linha do tempo por tempo (beat)
  let loopSampleIdx = 0, noteCount = 0;
  song.order.forEach((name, oi) => {
    if (oi === (song.loopFrom || 0)) loopSampleIdx = samples.p1.length;
    const where = `${id}/${name}`;
    let sec;
    try { sec = A.getSection(song, name); } catch (e) { err(where, e.message); return; }
    const meter = sec.meter || song.meter || 4, spb = meter * 4, len = sec.bars * spb;
    if (!sec.key) { err(where, 'seção sem tom declarado'); return; }
    let key;
    try { key = A.parseKey(sec.key); } catch (e) { err(where, e.message); return; }
    keys.add(sec.key);
    if (!sec.chords) { err(where, 'seção sem linha de acordes'); return; }
    const chords = A.parseChordLine(sec.chords, A.trFor(sec, 'chords'));
    checkBars(where + ' [acordes]', chords, spb, sec.bars);
    for (const c of chords.items) if (!c.chrom && !c.ints.every(i => key.pcs[(c.root + i) % 12])) {
      const outside = c.ints.map(i => (c.root + i) % 12).filter(pc => !key.pcs[pc]);
      // acorde com nota fora do tom só é aceito se o próprio canal marcar o cromatismo
      warn(where, `acorde ${c.sym} tem ${outside.map(p => NAMES[p]).join(',')} fora de ${sec.key} (deve ser marcado "!" nas notas)`);
    }
    const lines = {};
    for (const ch of A.CHANNELS) {
      const src = sec.ch && sec.ch[ch];
      if (!src) continue;
      let line;
      try { line = A.parseLine(src, ch === 'noi' ? 'drum' : 'pitch', A.trFor(sec, ch)); } catch (e) { err(where + ' ' + ch, e.message); continue; }
      lines[ch] = line;
      checkBars(`${where} [${ch}]`, line, spb, sec.bars);
      if (ch === 'noi') continue;
      for (const it of line.items) {
        if (it.type !== 'note') continue;
        noteCount++;
        const tones = it.chord ? it.chord.map(i => it.midi + i) : [it.midi];
        for (const m of tones) {
          if (!key.pcs[((m % 12) + 12) % 12] && !it.chrom) err(`${where} [${ch}] passo ${it.step}`, `${nm(m)} (${it.tok}) fora de ${sec.key} sem marca "!"`);
          const r = RANGE[ch];
          if (m < r[0] || m > r[1]) err(`${where} [${ch}]`, `${nm(m)} fora da extensão ${nm(r[0])}..${nm(r[1])}`);
        }
        if (it.chrom && tones.every(m => key.pcs[((m % 12) + 12) % 12])) warn(`${where} [${ch}]`, `${it.tok} marcado "!" mas está no tom`);
      }
    }
    // ---- baixo x acorde ----
    if (lines.tri) {
      const strong = meter === 4 ? [0, 8] : [0];
      const checkSteps = new Set(chords.items.map(c => c.step));
      for (let b = 0; b < sec.bars; b++) for (const s of strong) checkSteps.add(b * spb + s);
      for (const st of [...checkSteps].sort((a, b) => a - b)) {
        const it = soundingAt(lines.tri, st), c = chordAt(chords, st);
        if (!it || it.type !== 'note' || !c || it.pass) continue;
        // só exige nota de acorde se a nota do baixo começa aqui ou se o acorde muda aqui
        if (it.step !== st && c.step !== st) continue;
        if (!isChordTone(((it.midi % 12) + 12) % 12, c)) err(`${where} [tri] passo ${st}`, `baixo ${nm(it.midi)} não pertence ao acorde ${c.sym}`);
      }
    }
    // ---- amostras por tempo (para paralelas) ----
    for (let st = 0; st < len; st += 4) {
      for (const ch of ['p1', 'p2', 'tri']) {
        const ln = lines[ch];
        const it = ln ? soundingAt(ln, st) : null;
        samples[ch].push(it && it.type === 'note' && !it.chord ? { m: it.midi, start: it.step === st, where: `${where} passo ${st}` } : null);
      }
    }
  });

  // ---- quintas e oitavas paralelas ----
  const pairs = [['p1', 'tri'], ['p1', 'p2'], ['p2', 'tri']];
  const N = samples.p1.length;
  const idxs = [];
  for (let i = 0; i < N; i++) idxs.push(i);
  if (!song.once) idxs.push(loopSampleIdx); // fronteira do loop: último tempo -> primeiro tempo do loop
  for (const [a, b] of pairs) {
    for (let k = 1; k < idxs.length; k++) {
      const i0 = idxs[k - 1], i1 = idxs[k];
      const x0 = samples[a][i0], x1 = samples[a][i1], y0 = samples[b][i0], y1 = samples[b][i1];
      if (!x0 || !x1 || !y0 || !y1) continue;
      const dx = x1.m - x0.m, dy = y1.m - y0.m;
      if (dx === 0 || dy === 0 || Math.sign(dx) !== Math.sign(dy)) continue;
      const iv0 = (((x0.m - y0.m) % 12) + 12) % 12, iv1 = (((x1.m - y1.m) % 12) + 12) % 12;
      if (iv0 === iv1 && (iv0 === 0 || iv0 === 7)) {
        err(`${x1.where} (${a}×${b})`, `${iv0 === 0 ? 'oitavas' : 'quintas'} paralelas: ${nm(x0.m)}/${nm(y0.m)} -> ${nm(x1.m)}/${nm(y1.m)}`);
      }
    }
  }

  // ---- durações ----
  const once = !!song.once;
  if (once !== !!SPEC_ONCE[id]) err(id, once ? 'marcada "uma vez" mas devia repetir' : 'devia tocar uma vez só');
  if (!once && comp.loopLen < 60) err(id, `loop de ${comp.loopLen.toFixed(1)} s (< 60 s)`);
  if (id === 'ending' && comp.length < 120) err(id, `final com ${comp.length.toFixed(1)} s (< 120 s)`);
  if (id === 'fanfare' && (comp.length < 2.5 || comp.length > 4)) err(id, `fanfarra com ${comp.length.toFixed(2)} s (esperado ~3 s)`);
  if (id === 'gameover' && comp.length > 12) err(id, `jingle longo demais (${comp.length.toFixed(1)} s)`);
  rows.push({ id, keys: [...keys].join(' / '), bpm: [...new Set(comp.sections.map(s => s.bpm))].join('/'),
    dur: once ? comp.length : comp.loopLen, once, sections: song.order.join(' '), notes: noteCount, events: comp.events.length });
}

// ---- leitmotivs ----
function p1Notes(id, secName) {
  const song = A.SONGS[id], sec = A.getSection(song, secName);
  return A.parseLine(sec.ch.p1, 'pitch', A.trFor(sec, 'p1')).items.filter(i => i.type === 'note' && !i.chord).map(i => i.midi);
}
function hasPattern(notes, pat) {
  outer: for (let i = 0; i + pat.length < notes.length; i++) {
    for (let j = 0; j < pat.length; j++) if (notes[i + j + 1] - notes[i + j] !== pat[j]) continue outer;
    return true;
  }
  return false;
}
const motifChecks = [
  ['title', 'A', [5, 7, -2], 'leitmotiv (A-D-A-G)'], ['boss', 'A', [5, 7, -2], 'leitmotiv em diminuição'],
  ['ending', 'A', [5, 7, -2], 'leitmotiv em maior'], ['gameover', 'A', [5, 7, -2], 'cabeça do leitmotiv'],
  ['cave', 'C', [5, 7, -2], 'citação do leitmotiv'], ['tower', 'B', [5, 7, -2], 'leitmotiv um tom acima'],
  ['boss', 'T', [5, 7], 'leitmotiv aumentado'],
  ['sad', 'A', [-1, -2, -1], 'motivo de Vesper'], ['boss', 'B', [-1, -2, -1], 'motivo de Vesper'],
  ['ending', 'B', [-2, -2, -1], 'motivo de Vesper redimido (maior)']
];
const motifReport = [];
for (const [id, sec, pat, label] of motifChecks) {
  const ok = hasPattern(p1Notes(id, sec), pat);
  motifReport.push(`${ok ? 'ok ' : 'FALTA'} ${id}/${sec}: ${label} [${pat.join(',')}]`);
  if (!ok) err(`${id}/${sec}`, `não encontrei o ${label}`);
}

// ---- relatório ----
console.log('\nFAIXA      TOM(S)                                    BPM      DURAÇÃO   SEÇÕES');
for (const r of rows) {
  console.log(`${r.id.padEnd(10)} ${r.keys.padEnd(41).slice(0, 41)} ${String(r.bpm).padEnd(8)} ${(r.dur.toFixed(1) + ' s').padEnd(8)}${r.once ? '(1x)' : 'loop'} ${r.sections}  [${r.notes} notas]`);
}
console.log('\nLeitmotivs:'); motifReport.forEach(l => console.log('  ' + l));
console.log(`\nSFX: ${SPEC_SFX.length} ids conferidos.`);
if (warns.length) { console.log(`\nAvisos (${warns.length}):`); warns.forEach(w => console.log('  - ' + w)); }
if (errors.length) {
  console.log(`\nERROS (${errors.length}):`); errors.forEach(e => console.log('  x ' + e));
  process.exit(1);
}
console.log('\nOK: nenhum erro de teoria/estrutura.');
