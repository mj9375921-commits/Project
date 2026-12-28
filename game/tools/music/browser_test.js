#!/usr/bin/env node
/* Teste do AudioSys no Chromium (Playwright).
 *  1. Página test.html: init(), cada música, cada SFX, fanfarra que devolve a música,
 *     "mesma música não reinicia", mute, volumes, stopMusic, jingles "uma vez" que terminam,
 *     e a emenda real de um loop (espera a 2ª volta da faixa mais curta).
 *  2. Web Audio x Node: renderiza cada faixa num OfflineAudioContext do Chromium com o
 *     mesmo código do player e compara o envelope com o render do Node (render.js).
 *  3. Página sem AudioContext: tudo tem de virar no-op silencioso.
 * Falha (código 1) se houver erro de console/página ou verificação reprovada.
 * Uso: node game/tools/music/browser_test.js [--quick]  (--quick pula a espera do loop)
 */
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const A = require(path.join(__dirname, '../../js/audio.js'));
const R = require(path.join(__dirname, 'render.js'));

const QUICK = process.argv.includes('--quick');
const url = 'file://' + path.join(__dirname, 'test.html');
const fails = [], logs = [];
const check = (ok, msg) => { (ok ? logs : fails).push((ok ? 'ok   ' : 'FALHA ') + msg); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function nodeEnvelope(id, total) {
  const isSfx = id.startsWith('sfx:');
  const placed = [];
  let c;
  if (isSfx) { c = A.compileSfx(id.slice(4)); c.events.forEach(e => placed.push([e, e.t])); }
  else {
    c = A.compileSong(id);
    if (c.once) c.events.forEach(e => placed.push([e, e.t]));
    else {
      c.events.forEach(e => { if (!e.wrap) placed.push([e, e.t]); });
      c.events.forEach(e => { if (e.t >= c.loopStart - 1e-9 && e.t + c.loopLen < total) placed.push([e, e.t + c.loopLen]); });
    }
  }
  const buf = new Float32Array(Math.ceil(total * R.SR));
  placed.forEach(([e, t]) => { if (t < total) R.renderEvent(e, t, buf); });
  const g = A.LEVELS.master * (isSfx ? A.LEVELS.sfx : A.LEVELS.music), win = Math.round(R.SR * 0.05), env = [];
  let peak = 0;
  for (let i = 0; i < buf.length; i += win) {
    let s = 0; const n = Math.min(win, buf.length - i);
    for (let j = 0; j < n; j++) { const v = buf[i + j] * g; s += v * v; peak = Math.max(peak, Math.abs(v)); }
    env.push(Math.sqrt(s / n));
  }
  return { env, peak };
}
function corr(a, b) {
  const n = Math.min(a.length, b.length);
  let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; } ma /= n; mb /= n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) { const x = a[i] - ma, y = b[i] - mb; num += x * y; da += x * x; db += y * y; }
  return num / Math.sqrt(da * db || 1);
}

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  const consoleErrors = [], consoleWarns = [];
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); if (m.type() === 'warning') consoleWarns.push(m.text()); });
  page.on('pageerror', e => consoleErrors.push('pageerror: ' + e.message));
  await page.goto(url);
  const dbg = () => page.evaluate(() => AudioSys._debug());

  // ---------- antes do init ----------
  await page.evaluate(() => { AudioSys.playMusic('title'); AudioSys.sfx('hit'); AudioSys.setMusicVolume(0.8); });
  let d = await dbg();
  check(!d.ready && d.current === null, 'antes do init: nada toca e nada quebra (música fica pendente)');

  // ---------- init ----------
  await page.evaluate(() => { AudioSys.init(); AudioSys.init(); });
  await sleep(1200);
  d = await dbg();
  check(d.ready && d.state === 'running', `init() idempotente, contexto "${d.state}"`);
  check(d.current === 'title' && d.rms > 0.003, `música pendente "title" começou após init (rms ${d.rms.toFixed(4)})`);

  // ---------- mesma música não reinicia ----------
  const base0 = d.base;
  await page.evaluate(() => AudioSys.playMusic('title'));
  await sleep(150);
  d = await dbg();
  check(d.current === 'title' && Math.abs(d.base - base0) < 1e-9, 'playMusic da mesma faixa não reinicia');

  // ---------- cada música ----------
  await page.evaluate(() => AudioSys.stopMusic(0));
  await sleep(200);
  for (const id of A.MUSIC_IDS) {
    if (id === 'fanfare') continue;
    const before = (await dbg()).scheduled;
    await page.evaluate(i => AudioSys.playMusic(i, { fade: 0.3 }), id);
    await sleep(1600);
    d = await dbg();
    check(d.current === id && d.scheduled > before && d.rms > 0.002, `playMusic("${id}") toca (rms ${d.rms.toFixed(4)}, +${d.scheduled - before} nós)`);
  }

  // ---------- fanfarra devolve a música anterior ----------
  await page.evaluate(() => AudioSys.playMusic('village', { fade: 0 }));
  await sleep(1500);
  await page.evaluate(() => AudioSys.playMusic('fanfare'));
  await sleep(300);
  d = await dbg();
  check(d.current === 'fanfare' && d.returnTo === 'village', 'fanfarra interrompe a vila e guarda o retorno');
  await sleep(3800);
  d = await dbg();
  check(d.current === 'village' && d.rms > 0.002, `depois da fanfarra a vila volta sozinha (rms ${d.rms.toFixed(4)})`);
  // playMusic de outra faixa durante a fanfarra muda o retorno
  await page.evaluate(() => { AudioSys.playMusic('fanfare'); });
  await sleep(200);
  await page.evaluate(() => { AudioSys.playMusic('forest'); });
  await sleep(4000);
  d = await dbg();
  check(d.current === 'forest', 'playMusic durante a fanfarra vira a música de retorno');

  // ---------- jingles "uma vez" terminam ----------
  await page.evaluate(() => AudioSys.playMusic('gameover', { fade: 0.2 }));
  await sleep(9500);
  d = await dbg();
  check(d.current === null && d.rms < 0.001, `gameover toca uma vez e termina (rms ${d.rms.toFixed(5)})`);

  // ---------- cada SFX ----------
  let sfxOk = 0;
  for (const id of A.SFX_IDS) {
    await page.evaluate(i => AudioSys.sfx(i), id);
    await sleep(id === 'text' || id === 'menu_move' ? 25 : 60);
    const r = (await dbg()).rms;
    if (r > 0.0005) sfxOk++; else fails.push(`FALHA sfx("${id}") sem som (rms ${r})`);
    await sleep(250);
  }
  check(sfxOk === A.SFX_IDS.length, `${sfxOk}/${A.SFX_IDS.length} SFX produziram som`);
  // rajada de "text" (blip de diálogo) não acumula
  await page.evaluate(async () => { for (let i = 0; i < 40; i++) { AudioSys.sfx('text'); await new Promise(r => setTimeout(r, 30)); } });

  // ---------- mute / volume / stop ----------
  await page.evaluate(() => AudioSys.playMusic('ruins', { fade: 0 }));
  await sleep(800);
  const m1 = await page.evaluate(() => AudioSys.toggleMute());
  await sleep(300);
  d = await dbg();
  check(m1 === true && d.muted && d.rms < 0.0005, `toggleMute() silencia (rms ${d.rms.toFixed(5)})`);
  const m2 = await page.evaluate(() => AudioSys.toggleMute());
  await sleep(300);
  d = await dbg();
  check(m2 === false && !(await page.evaluate(() => AudioSys.isMuted())) && d.rms > 0.002, 'toggleMute() de novo devolve o som');
  await page.evaluate(() => AudioSys.setMusicVolume(0));
  await sleep(300);
  d = await dbg();
  check(d.rms < 0.0005, 'setMusicVolume(0) zera a música');
  await page.evaluate(() => { AudioSys.setMusicVolume(0.8); AudioSys.setSfxVolume(0.5); });
  await page.evaluate(() => AudioSys.stopMusic(0.3));
  await sleep(800);
  d = await dbg();
  check(d.current === null && d.rms < 0.0005, 'stopMusic(0.3) silencia');
  await page.evaluate(() => { AudioSys.playMusic('nao_existe'); AudioSys.sfx('nao_existe'); AudioSys.playMusic(null); });

  // ---------- emenda real do loop ----------
  if (!QUICK) {
    const shortest = A.MUSIC_IDS.filter(i => !A.compileSong(i).once).sort((a, b) => A.compileSong(a).loopLen - A.compileSong(b).loopLen)[0];
    const L = A.compileSong(shortest).loopLen, E = A.compileSong(shortest).loopEnd; // E = instante da emenda
    await page.evaluate(i => AudioSys.playMusic(i, { fade: 0 }), shortest);
    const t0 = (await dbg()).time;
    await sleep((E - 2) * 1000);
    let minR = 1, cur = true, last = 0;
    while ((last = (await dbg()).time) < t0 + E + 3) {
      d = await dbg(); minR = Math.min(minR, d.rms); cur = cur && d.current === shortest;
      await sleep(100);
    }
    check(cur && minR > 0.002 && last - t0 > E + 0.5, `loop de "${shortest}" (${L.toFixed(1)} s, emenda em ${E.toFixed(1)} s) passou da emenda sem silêncio (amostrado até ${(last - t0).toFixed(1)} s, rms mínimo ${minR.toFixed(4)})`);
    await page.evaluate(() => AudioSys.stopMusic(0));
  }

  // ---------- Web Audio (OfflineAudioContext) x render do Node ----------
  const cmp = [];
  for (const id of A.MUSIC_IDS.concat(['sfx:boss_roar', 'sfx:ember', 'sfx:sword'])) {
    const w = await page.evaluate(i => AudioSys._renderOffline(i, 4), id);
    const n = nodeEnvelope(id, w.length);
    const c = corr(w.env, n.env);
    const lvl = 20 * Math.log10(w.peak / n.peak);
    let seamMin = 1;
    if (!w.once) { const k = Math.round(w.loopEnd / 0.05); for (let i = k - 10; i < k + 10; i++) seamMin = Math.min(seamMin, w.env[i]); }
    cmp.push(`${id}: correlação ${c.toFixed(3)}, pico web ${(20 * Math.log10(w.peak)).toFixed(2)} dBFS (Δ ${lvl.toFixed(2)} dB vs Node)` + (w.once ? '' : `, rms mín. na emenda ${seamMin.toFixed(4)}`));
    if (!(c > 0.97)) fails.push(`FALHA ${id}: envelope Web Audio difere do Node (corr ${c.toFixed(3)})`);
    if (!(w.peak < 1)) fails.push(`FALHA ${id}: clipping no Web Audio (${w.peak})`);
    if (!w.once && !(seamMin > 0.002)) fails.push(`FALHA ${id}: queda na emenda do loop (${seamMin})`);
  }

  // ---------- sem AudioContext ----------
  const page2 = await browser.newPage();
  const errs2 = [];
  page2.on('console', m => { if (m.type() === 'error') errs2.push(m.text()); });
  page2.on('pageerror', e => errs2.push(e.message));
  await page2.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext; window.AudioContext = undefined; window.webkitAudioContext = undefined; });
  await page2.goto(url);
  const r2 = await page2.evaluate(() => {
    AudioSys.init(); AudioSys.playMusic('title'); AudioSys.sfx('hit'); AudioSys.playMusic('fanfare');
    AudioSys.setMusicVolume(0.3); AudioSys.setSfxVolume(0.3); const m = AudioSys.toggleMute(); AudioSys.stopMusic(1);
    return { d: AudioSys._debug(), m: m, im: AudioSys.isMuted() };
  });
  check(r2.d.failed && !r2.d.ready && errs2.length === 0 && r2.m === true && r2.im === true, 'sem AudioContext: no-op silencioso, sem erros');

  await browser.close();
  check(consoleErrors.length === 0, `console sem erros (${consoleErrors.length})` + (consoleErrors.length ? ': ' + consoleErrors.join(' | ') : ''));
  const expectedWarns = consoleWarns.filter(w => /nao_existe/.test(w)).length;
  check(consoleWarns.length === expectedWarns, `avisos de console só os esperados (ids inexistentes): ${consoleWarns.join(' | ')}`);

  console.log(logs.join('\n'));
  console.log('\nWeb Audio x Node:\n  ' + cmp.join('\n  '));
  if (fails.length) { console.log('\n' + fails.join('\n')); process.exit(1); }
  console.log('\nOK: todos os testes no navegador passaram.');
})().catch(e => { console.error(e); process.exit(1); });
