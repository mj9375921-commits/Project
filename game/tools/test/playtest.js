// Bot de integração: carrega o jogo real no Chromium, segue tools/walkthrough.json, derrota o chefe e chega aos créditos.
// Uso: node game/tools/test/playtest.js [--shots]   (screenshots em game/tools/test/out/)
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const SHOTS = process.argv.includes('--shots');
const steps = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/walkthrough.json'), 'utf8'));
const fail = []; const note = (...a) => console.log(...a);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const logs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + path.join(ROOT, 'index.html'));
  await page.waitForFunction(() => window.LUMEN && LUMEN.G.mode === 'title', null, { timeout: 15000 });
  const press = async (k, ms = 50) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); await page.waitForTimeout(40); };
  const st = () => page.evaluate(() => { const G = LUMEN.G, S = LUMEN.S; return { mode: G.mode, map: G.map && G.map.id, busy: !!(G.script || G.dialog || G.transition), dialog: !!G.dialog, choice: !!(G.dialog && G.dialog.choice), hp: G.hero && G.hero.hp, inv: S && S.inv, boss: G.boss ? { hp: G.boss.hp, phase: G.boss.phase, active: G.boss.active } : null }; });
  if (SHOTS) await page.screenshot({ path: path.join(OUT, '00_title.png') });
  await press('KeyZ'); await page.waitForTimeout(400); await press('KeyZ'); await page.waitForTimeout(400);
  const settle = async (choose) => {
    for (let i = 0; i < 400; i++) {
      const s = await st();
      if (s.mode !== 'play') return s;
      if (!s.busy) { await page.waitForTimeout(100); const s2 = await st(); if (!s2.busy) return s2; continue; }
      if (s.choice && choose != null) {
        const ready = await page.evaluate(() => { const d = LUMEN.G.dialog; const pg = d.pages[d.p]; return d.p === d.pages.length - 1 && d.shown >= pg.lines.reduce((a, l) => a + [...l].length, 0); });
        if (ready) { await page.evaluate(n => { LUMEN.G.dialog.sel = n; }, choose); choose = null; }
      }
      await press('KeyZ', 30); await page.waitForTimeout(60);
    }
    fail.push('script/dialog não terminou'); return st();
  };
  await settle(0);
  const seenMaps = new Set();
  const shoot = async (tag) => { if (!SHOTS) return; const m = (await st()).map; if (seenMaps.has(m + tag)) return; seenMaps.add(m + tag); await page.screenshot({ path: path.join(OUT, String(seenMaps.size).padStart(2, '0') + '_' + m + tag + '.png') }); };
  await shoot('');
  for (let i = 0; i < steps.length; i++) {
    const sp = steps[i]; const s0 = await st();
    if (s0.mode !== 'play') { fail.push(`passo ${i}: modo ${s0.mode}`); break; }
    if (s0.map !== sp.map) { fail.push(`passo ${i} (${sp.do} ${sp.map} ${sp.x},${sp.y}): heroína está em ${s0.map}`); break; }
    const r = await page.evaluate((sp) => {
      const G = LUMEN.G, TS = 16, h = G.hero;
      const types = { talk: ['npc'], open: ['chest'], pickup: ['item'], trigger: ['trigger'], warp: ['warp'], door: ['door'], light: ['brazier'], burn: ['bramble'], orb: ['orb'], push: ['block'], plate: ['plate'], save: ['save'] }[sp.do];
      if (!types) return { err: 'ação desconhecida ' + sp.do };
      const inside = (e) => { const w = e.def.w || 1, hh = e.def.h || 1; return sp.x >= e.tx && sp.x < e.tx + w && sp.y >= e.ty && sp.y < e.ty + hh; };
      const e = G.ents.find(e => types.includes(e.type) && e.visible && !e.gone && (e.tx === sp.x && e.ty === sp.y || (['trigger', 'warp'].includes(e.type) && inside(e))));
      if (!e) return { err: 'entidade ' + types + ' não encontrada/visível em ' + sp.x + ',' + sp.y };
      const free = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= G.map.w || ty >= G.map.h) return false; const c = G.map.rows[ty][tx]; if ('TbrF~HRWOqcpkxglu'.includes(c)) return false; const b = { x: tx * TS + 3, y: ty * TS + 6, w: 10, h: 8 }; return !G.ents.some(o => o !== e && o.visible && !o.gone && ['npc', 'sign', 'chest', 'block', 'brazier', 'orb', 'gate', 'door', 'bramble', 'save', 'seal', 'decor'].includes(o.type) && (o.type !== 'decor' || o.def.solid) && (o.type !== 'seal' || !o.opening) && b.x < o.tx * TS + 16 && b.x + b.w > o.tx * TS && b.y < o.ty * TS + 16 && b.y + b.h > o.ty * TS); };
      const place = (tx, ty, dir) => { h.x = tx * TS + 8; h.y = ty * TS + 8; h.dir = dir; h.kb = null; G.warpLock = !['warp'].includes(sp.do); for (const en of G.ents) if (en.type === 'enemy') en.gone = true; };
      if (['pickup', 'trigger', 'warp', 'plate'].includes(sp.do)) { place(sp.x, sp.y, h.dir); return { ok: 1, key: null }; }
      if (sp.do === 'push') {
        const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[sp.dir];
        if (!free(e.tx - dx, e.ty - dy)) return { err: 'sem espaço para empurrar' };
        place(e.tx - dx, e.ty - dy, sp.dir); return { ok: 1, key: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[sp.dir], hold: true };
      }
      const keyFor = () => sp.beam ? 'KeyX' : ['light', 'burn'].includes(sp.do) ? 'KeyX' : sp.do === 'orb' ? (LUMEN.S.inv.ember_blue ? 'KeyX' : 'KeyZ') : 'KeyZ';
      if (sp.from) { place(sp.from[0], sp.from[1], sp.face || h.dir); return { ok: 1, key: keyFor() }; }
      const opts = [[0, 1, 'up'], [0, -1, 'down'], [-1, 0, 'right'], [1, 0, 'left']];
      for (const [dx, dy, dir] of opts) if (free(e.tx + dx, e.ty + dy)) {
        place(e.tx + dx, e.ty + dy, dir);
        const key = ['light', 'burn'].includes(sp.do) ? 'KeyX' : sp.do === 'orb' ? (G.ents && LUMEN.S.inv.ember_blue ? 'KeyX' : 'KeyZ') : 'KeyZ';
        return { ok: 1, key };
      }
      return { err: 'nenhum tile adjacente livre' };
    }, sp);
    if (r.err) { fail.push(`passo ${i} (${sp.do} ${sp.map} ${sp.x},${sp.y}): ${r.err}`); break; }
    await page.waitForTimeout(80);
    if (r.hold) {
      const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[sp.dir];
      for (let k = 0; k < (sp.n || 1); k++) {
        const bx = sp.x + dx * k, by = sp.y + dy * k;
        const ok = await page.evaluate(([bx, by, dx, dy, dir]) => { const G = LUMEN.G, h = G.hero; const b = G.ents.find(e => e.type === 'block' && e.tx === bx && e.ty === by); if (!b) return false; h.x = (bx - dx) * 16 + 8; h.y = (by - dy) * 16 + 8; h.dir = dir; h.kb = null; return true; }, [bx, by, dx, dy, sp.dir]);
        if (!ok) { fail.push(`passo ${i}: bloco não está em ${bx},${by} no empurrão ${k + 1}`); break; }
        await page.waitForTimeout(80); await settle();
        await page.evaluate(([bx, by, dx, dy, dir]) => { const h = LUMEN.G.hero; h.x = (bx - dx) * 16 + 8; h.y = (by - dy) * 16 + 8; h.dir = dir; for (const en of LUMEN.G.ents) if (en.type === 'enemy') en.gone = true; }, [bx, by, dx, dy, sp.dir]);
        await page.keyboard.down(r.key); await page.waitForTimeout(450); await page.keyboard.up(r.key); await page.waitForTimeout(320);
        const moved = await page.evaluate(([x, y]) => LUMEN.G.ents.some(e => e.type === 'block' && e.tx === x && e.ty === y), [bx + dx, by + dy]);
        if (!moved) { fail.push(`passo ${i}: bloco não se moveu de ${bx},${by} para ${sp.dir}`); break; }
      }
      if (fail.length) break;
    }
    else if (r.key) await press(r.key);
    else await page.waitForTimeout(150);
    const s1 = await settle(sp.choose);
    if (s1.mode !== 'play') { if (s1.mode === 'gameover') fail.push(`passo ${i}: game over`); }
    await shoot('');
  }
  // boss
  let s = await settle();
  note('após detonado:', JSON.stringify(s));
  if (!s.boss || !s.boss.active) fail.push('chefe não começou depois do detonado');
  else {
    let shotTaken = false;
    for (let k = 0; k < 3000; k++) {
      const r = await page.evaluate(() => {
        const G = LUMEN.G; if (G.mode !== 'play') return 'mode:' + G.mode; G.hero.invT = 5; G.hero.hp = LUMEN.S.hearts * 2;
        const b = G.boss; if (!b) return (G.script || G.dialog) ? 'script' : 'noboss';
        if (G.dialog || G.script) return 'script';
        if (b.phase === 3 && b.stunT <= 0) { const br = G.ents.find(e => e.type === 'brazier' && e.group === 'boss_lights' && !e.lit); if (br) { G.hero.x = br.x; G.hero.y = br.y + 16; G.hero.dir = 'up'; if (G.map.rows[br.ty + 1][br.tx] === 'k') { G.hero.y = br.y - 16; G.hero.dir = 'down'; } return 'lantern'; } }
        G.hero.x = b.x; G.hero.y = b.y + 14; G.hero.dir = 'up';
        return b.shield ? 'bolt' : 'attack';
      });
      if (r === 'attack' || r === 'script' || r === 'noboss') await press('KeyZ', 30);
      else if (r === 'bolt' || r === 'lantern') await press('KeyX', 30);
      else if (r.startsWith('mode:')) { note('fim da luta ->', r); break; }
      if (SHOTS && !shotTaken && k === 150) { shotTaken = true; await page.screenshot({ path: path.join(OUT, '90_boss.png') }); }
    }
    const fin = await st();
    if (fin.mode !== 'credits') fail.push('não chegou aos créditos (modo ' + fin.mode + ')');
    else { await page.waitForTimeout(3000); if (SHOTS) await page.screenshot({ path: path.join(OUT, '99_credits.png') }); }
  }
  const uniq = [...new Set(logs)];
  if (uniq.length) { note('\nCONSOLE (' + uniq.length + '):'); uniq.slice(0, 60).forEach(l => note('  ' + l)); }
  note('\nresultado:', fail.length ? 'FALHOU' : 'OK', '| passos:', steps.length);
  fail.forEach(f => note('  - ' + f));
  await browser.close();
  process.exit(fail.length || uniq.some(l => /PAGEERROR|error:|\[lumen\]/.test(l)) ? 1 : 0);
})();
