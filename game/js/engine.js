/* A Chama de Lumen — motor do jogo (Canvas 2D, sem bibliotecas). */
(function () {
'use strict';

const W = 320, H = 180, TS = 16;
const ART = window.ART || {}, STORY = window.STORY || {}, MAPS = window.MAPS || {};
const AU = window.AudioSys || { init(){}, playMusic(){}, stopMusic(){}, sfx(){}, toggleMute(){ return false; }, isMuted(){ return false; } };
const SAVE_KEY = 'lumen_save_v1';

const SOLID = new Set(['T','b','r','F','~','H','R','W','O','q','c','p','k','x','g','l','u']);
const TILE_NAMES = { '.':'grass', ',':'grass_flowers', 'd':'forest_floor', '=':'path', 's':'sand', 'T':'tree', 'b':'bush',
  'r':'rock', 'F':'fence', '~':'water', 'B':'bridge', 'H':'house_wall', 'R':'roof', 'W':'house_window', 'D':'house_door',
  'w':'shallow_water', 'o':'wood_floor', 'O':'wood_wall', 'q':'shelf', 'C':'cave_floor', 'c':'cave_wall', 'P':'ruin_floor',
  'p':'ruin_wall', 'K':'tower_floor', 'k':'tower_wall', 'S':'stairs', 'x':'void', '_':'carpet', 'm':'mushrooms', 'g':'grave',
  'l':'lava_crack', 'u':'cliff' };
const DIRS = { down:[0,1], up:[0,-1], left:[-1,0], right:[1,0] };
const PATH_DIR = { U:'up', D:'down', L:'left', R:'right' };

// ---------- util ----------
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const warned = new Set();
function warnOnce(msg) { if (!warned.has(msg)) { warned.add(msg); console.warn('[lumen] ' + msg); } }
function hash2(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return (h ^ (h >>> 16)) >>> 0; }
function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

// ---------- canvas ----------
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
function resize() {
  const s = Math.max(1, Math.floor(Math.min(window.innerWidth / W, window.innerHeight / H)));
  canvas.style.width = (W * s) + 'px'; canvas.style.height = (H * s) + 'px';
}
window.addEventListener('resize', resize); resize();

// ---------- input ----------
const KEYMAP = { ArrowUp:'up', KeyW:'up', ArrowDown:'down', KeyS:'down', ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right',
  KeyZ:'a', KeyJ:'a', Space:'a', KeyX:'b', KeyK:'b', KeyC:'c', KeyL:'c', Enter:'start', Escape:'start', KeyM:'mute' };
const keys = {}, pressed = {};
function keyDown(k) { if (!keys[k]) pressed[k] = true; keys[k] = true; audioUnlock(); }
function keyUp(k) { keys[k] = false; }
window.addEventListener('keydown', e => { const k = KEYMAP[e.code]; if (k) { e.preventDefault(); if (!e.repeat) keyDown(k); } });
window.addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) { e.preventDefault(); keyUp(k); } });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
let audioReady = false;
function audioUnlock() { if (!audioReady) { audioReady = true; try { AU.init(); } catch (e) { console.warn(e); } } }
canvas.addEventListener('pointerdown', () => { audioUnlock(); canvas.focus(); });
function consume(k) { if (pressed[k]) { pressed[k] = false; return true; } return false; }
function clearPressed() { for (const k in pressed) pressed[k] = false; }
// touch
(function setupTouch() {
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  const root = document.getElementById('touch');
  if (!isTouch || !root) return;
  root.classList.add('on');
  const active = new Map();
  root.querySelectorAll('.tb').forEach(el => {
    const k = el.dataset.k;
    const down = e => { e.preventDefault(); el.classList.add('down'); active.set(e.pointerId, { el, k }); keyDown(k); };
    const up = e => { const a = active.get(e.pointerId); if (a) { a.el.classList.remove('down'); keyUp(a.k); active.delete(e.pointerId); } };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
  });
})();

// ---------- assets ----------
const IMG = {};
function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (IMG[src]) return Promise.resolve(IMG[src]);
  return new Promise(res => {
    const im = new Image();
    im.onload = () => { IMG[src] = im; res(im); };
    im.onerror = () => { warnOnce('imagem não carregou: ' + src); res(null); };
    im.src = src;
  });
}
const tinted = {};
function loadAll() {
  const list = [];
  if (ART.tiles) list.push(ART.tiles.src);
  for (const id in (ART.sprites || {})) list.push(ART.sprites[id].src);
  if (ART.font) list.push(ART.font.src);
  for (const id in (ART.images || {})) list.push(ART.images[id]);
  return Promise.all(list.map(loadImage)).then(() => {
    const fim = ART.font && IMG[ART.font.src];
    if (fim) for (const [name, col] of Object.entries(FONT_COLORS)) {
      const c = document.createElement('canvas'); c.width = fim.width; c.height = fim.height;
      const g = c.getContext('2d'); g.drawImage(fim, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
      tinted[name] = c;
    }
  });
}

// ---------- drawing ----------
function sprAnim(id, anim) {
  const s = ART.sprites && ART.sprites[id];
  if (!s) { warnOnce('sprite ausente: ' + id); return null; }
  const a = s.anims && s.anims[anim];
  if (!a) { warnOnce('anim ausente: ' + id + '.' + anim); return null; }
  return { s, a };
}
function hasAnim(id, anim) { const s = ART.sprites && ART.sprites[id]; return !!(s && s.anims && s.anims[anim]); }
// draws frame with bottom-center at (bx, by) in screen coords
function drawSprite(id, anim, t, bx, by, opt) {
  const sa = sprAnim(id, anim); if (!sa) return;
  const { s, a } = sa; const im = IMG[s.src]; if (!im) return;
  opt = opt || {};
  let fi;
  if (opt.frame != null) fi = a.f[Math.min(opt.frame, a.f.length - 1)];
  else { const n = a.f.length; let k = Math.floor(t * (a.fps || 6)); k = (a.loop === false || opt.once) ? Math.min(k, n - 1) : k % n; fi = a.f[k]; }
  const cols = s.cols || Math.max(1, Math.floor(im.width / s.w));
  const sx = (fi % cols) * s.w, sy = Math.floor(fi / cols) * s.h;
  const dx = Math.round(bx - s.w / 2), dy = Math.round(by - s.h);
  if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
  if (opt.flip) { ctx.save(); ctx.translate(dx + s.w, dy); ctx.scale(-1, 1); ctx.drawImage(im, sx, sy, s.w, s.h, 0, 0, s.w, s.h); ctx.restore(); }
  else ctx.drawImage(im, sx, sy, s.w, s.h, dx, dy, s.w, s.h);
  if (opt.alpha != null) ctx.globalAlpha = 1;
}
function animLen(id, anim) { const sa = sprAnim(id, anim); return sa ? sa.a.f.length / (sa.a.fps || 6) : 0.5; }

const FONT_COLORS = { white:'#ffffff', yellow:'#ffd86b', gray:'#9a92b8', dark:'#2a2440', red:'#ff7a7a', cyan:'#8ef0ff' };
function textW(str, scale) { return [...str].length * (ART.font ? ART.font.cw : 6) * (scale || 1); }
function drawText(str, x, y, color, scale) {
  scale = scale || 1; const f = ART.font; const im = tinted[color || 'white'];
  if (!f || !im) { ctx.fillStyle = FONT_COLORS[color || 'white']; ctx.font = (8 * scale) + 'px monospace'; ctx.textBaseline = 'top'; ctx.fillText(str, x, y); return; }
  let cx = x;
  for (const ch of str) {
    let i = f.chars.indexOf(ch); if (i < 0) { i = f.chars.indexOf('?'); }
    if (i >= 0 && ch !== ' ') {
      const sx = (i % f.cols) * f.cw, sy = Math.floor(i / f.cols) * f.ch;
      ctx.drawImage(im, sx, sy, f.cw, f.ch, Math.round(cx), Math.round(y), f.cw * scale, f.ch * scale);
    }
    cx += f.cw * scale;
  }
}
function drawTextShadow(str, x, y, color, scale) { drawText(str, x + (scale || 1), y + (scale || 1), 'dark', scale); drawText(str, x, y, color, scale); }
function drawTextCenter(str, y, color, scale) { drawTextShadow(str, Math.round((W - textW(str, scale)) / 2), y, color, scale); }
function wrap(text, maxChars) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const cand = line ? line + ' ' + word : word;
      if ([...cand].length > maxChars && line) { out.push(line); line = word; } else line = cand;
    }
    out.push(line);
  }
  return out;
}
function panel(x, y, w, h) {
  ctx.fillStyle = '#14102a'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e8dcb5'; ctx.fillRect(x + 1, y, w - 2, 1); ctx.fillRect(x + 1, y + h - 1, w - 2, 1); ctx.fillRect(x, y + 1, 1, h - 2); ctx.fillRect(x + w - 1, y + 1, 1, h - 2);
  ctx.fillStyle = '#5b4c86'; ctx.fillRect(x + 2, y + 2, w - 4, 1); ctx.fillRect(x + 2, y + 2, 1, h - 4);
}

// ---------- state ----------
const G = { mode: 'loading', t: 0, map: null, ents: [], hero: null, cam: { x: 0, y: 0 }, camTarget: null,
  fade: 0, fadeTarget: 0, fadeSpeed: 3, flashT: 0, shakeT: 0, banner: null, dialog: null, script: null,
  fx: [], shots: [], pickups: [], boss: null, beams: [], titleSel: 0, pauseSel: 0, goSel: 0, credits: null, msgCooldown: 0,
  warpLock: true, lastAreaName: null, darkOverride: false, toast: null };
let S = null; // persistent save state

function newSave() {
  const st = STORY.START || { map: Object.keys(MAPS)[0], x: 2, y: 2, dir: 'down' };
  return { map: st.map, x: st.x, y: st.y, dir: st.dir || 'down', hearts: 3, hp: 6, inv: {}, keys: {}, flags: {}, done: {}, solved: {}, started: false };
}
function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function readSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s && s.map && MAPS[s.map] ? s : null; } catch (e) { return null; } }
function hasFlag(f) { return !!(S && S.flags[f]); }
function condOk(c) {
  if (!c) return true;
  const req = c.req == null ? [] : (Array.isArray(c.req) ? c.req : [c.req]);
  const not = c.not == null ? [] : (Array.isArray(c.not) ? c.not : [c.not]);
  return req.every(f => hasFlag(f) || (S.inv[f] > 0)) && not.every(f => !(hasFlag(f) || (S.inv[f] > 0)));
}
function checkpoint() {
  const h = G.hero;
  S.map = G.map.id; S.x = Math.floor(h.x / TS); S.y = Math.floor(h.y / TS); S.dir = h.dir; S.hp = h.hp; S.started = true;
  writeSave();
}

// ---------- map ----------
function tileAt(tx, ty) { const m = G.map; if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return 'x'; return m.rows[ty][tx]; }
function tileSolid(tx, ty) { return SOLID.has(tileAt(tx, ty)); }

const TILE_ENTS = new Set(['sign','chest','block','plate','brazier','orb','gate','door','bramble','seal','save','decor','item']);
function makeEnt(d) {
  const e = { def: d, type: d.type, id: d.id, tx: d.x, ty: d.y, x: d.x * TS + 8, y: d.y * TS + 8, t: Math.random() * 3, visible: true, gone: false };
  switch (d.type) {
    case 'npc': Object.assign(e, { sprite: d.sprite, dir: d.dir || 'down', homeX: d.x, homeY: d.y, wanderT: rnd(1, 3), tween: null }); break;
    case 'chest': e.open = !!S.done[d.id]; break;
    case 'item': if (S.done[d.id]) e.gone = true; break;
    case 'door': case 'bramble': if (S.done[d.id]) e.gone = true; break;
    case 'brazier': e.lit = false; break;
    case 'orb': e.on = false; break;
    case 'plate': e.down = false; break;
    case 'block': e.tween = null; break;
    case 'enemy': initEnemy(e, d.kind); break;
  }
  if (d.type === 'gate' || d.type === 'brazier' || d.type === 'orb' || d.type === 'plate') e.group = d.group;
  return e;
}
function loadMap(id, tx, ty, dir, opts) {
  const m = MAPS[id];
  if (!m) { console.error('mapa inexistente', id); return; }
  opts = opts || {};
  const rows = m.tiles.map(r => [...r]);
  G.map = { id, def: m, rows, w: rows[0].length, h: rows.length, dark: !!m.dark, dungeon: m.dungeon || null, name: m.name || id };
  G.ents = (m.entities || []).map(makeEnt);
  G.fx = []; G.shots = []; G.pickups = []; G.beams = []; G.boss = null; G.darkOverride = false;
  // groups already solved
  for (const e of G.ents) {
    if (e.group && S.solved[id + ':' + e.group]) {
      if (e.type === 'brazier') e.lit = true; if (e.type === 'orb') e.on = true; if (e.type === 'plate') e.down = true; if (e.type === 'gate') e.gone = true;
    }
    if (e.type === 'block' && e.def.group && S.solved[id + ':' + e.def.group]) e.parked = true;
    if (e.type === 'boss') { if (hasFlag('boss_defeated')) e.gone = true; else G.boss = makeBoss(e); }
  }
  const h = G.hero;
  h.x = tx * TS + 8; h.y = ty * TS + 8; h.dir = dir || h.dir || 'down'; h.state = 'idle'; h.kb = null; h.tween = null; h.hidden = false;
  G.warpLock = true; // must step off arrival tile before warps trigger
  refreshVisibility();
  snapCamera();
  if (G.pipo) { G.pipo.x = h.x; G.pipo.y = h.y - 14; }
  if (m.music !== undefined && !opts.keepMusic) { if (m.music) AU.playMusic(m.music); else AU.stopMusic(1); }
  const name = m.name || null;
  if (name && name !== G.lastAreaName && !opts.noBanner) G.banner = { text: name, sub: '', t: 0, dur: 2.6, small: true };
  G.lastAreaName = name;
  if (opts.save !== false) checkpoint();
  if (!opts.noEnter && m.enter) { const en = m.enter.find(condOk); if (en) runScript(en.script); }
}
function refreshVisibility() {
  for (const e of G.ents) {
    const d = e.def; let v = true;
    if (d.showIf && !hasFlag(d.showIf)) v = false;
    if (d.hideIf && hasFlag(d.hideIf)) v = false;
    if (e.forceHidden) v = false; if (e.forceShown) v = true;
    e.visible = v;
    if (e.type === 'gate' && d.flag && hasFlag(d.flag)) e.gone = true;
    if (e.type === 'seal' && d.flag && hasFlag(d.flag) && !e.gone && !e.opening) { e.opening = true; e.openT = 0; }
  }
}
function active(e) { return e.visible && !e.gone; }

// ---------- collision ----------
function entSolid(e) {
  if (!active(e)) return false;
  switch (e.type) {
    case 'npc': case 'sign': case 'chest': case 'block': case 'brazier': case 'orb': case 'gate': case 'door': case 'bramble': case 'save': return true;
    case 'seal': return !e.opening;
    case 'decor': return !!e.def.solid;
    default: return false;
  }
}
function entBox(e) {
  if (e.type === 'npc') return { x: e.x - 6, y: e.y - 4, w: 12, h: 11 };
  if (e.type === 'block' && e.tween) return { x: e.x - 8, y: e.y - 8, w: 16, h: 16 };
  if (e.type === 'decor' && ART.sprites && ART.sprites[e.def.sprite] && ART.sprites[e.def.sprite].w > 16) {
    const s = ART.sprites[e.def.sprite]; return { x: e.x - s.w / 2 + 2, y: e.y - 8, w: s.w - 4, h: 16 };
  }
  return { x: e.tx * TS, y: e.ty * TS, w: TS, h: TS };
}
function heroBox(x, y) { return { x: x - 5, y: y - 2, w: 10, h: 8 }; }
function boxHitsTiles(b) {
  const x0 = Math.floor(b.x / TS), x1 = Math.floor((b.x + b.w - 0.01) / TS), y0 = Math.floor(b.y / TS), y1 = Math.floor((b.y + b.h - 0.01) / TS);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (tileSolid(tx, ty)) return true;
  return false;
}
function boxHitsEnts(b, except) {
  for (const e of G.ents) if (e !== except && entSolid(e) && overlap(b, entBox(e))) return e;
  return null;
}
function blocked(b, except, ignoreEnts) { return boxHitsTiles(b) || (!ignoreEnts && boxHitsEnts(b, except)); }
// moves an object with box function; returns {hitX, hitY, ent}
function moveObj(o, dx, dy, boxFn, except, assist) {
  const res = { hitX: false, hitY: false, ent: null };
  if (dx) {
    const b = boxFn(o.x + dx, o.y);
    if (!blocked(b, except)) o.x += dx;
    else {
      res.hitX = true; res.ent = boxHitsEnts(b, except);
      if (assist && !dy) for (let k = 1; k <= 6; k++) {
        if (!blocked(boxFn(o.x + dx, o.y - k), except) && !blocked(boxFn(o.x, o.y - 1), except)) { o.y -= Math.min(1, Math.abs(dx)); break; }
        if (!blocked(boxFn(o.x + dx, o.y + k), except) && !blocked(boxFn(o.x, o.y + 1), except)) { o.y += Math.min(1, Math.abs(dx)); break; }
      }
    }
  }
  if (dy) {
    const b = boxFn(o.x, o.y + dy);
    if (!blocked(b, except)) o.y += dy;
    else {
      res.hitY = true; res.ent = res.ent || boxHitsEnts(b, except);
      if (assist && !dx) for (let k = 1; k <= 6; k++) {
        if (!blocked(boxFn(o.x - k, o.y + dy), except) && !blocked(boxFn(o.x - 1, o.y), except)) { o.x -= Math.min(1, Math.abs(dy)); break; }
        if (!blocked(boxFn(o.x + k, o.y + dy), except) && !blocked(boxFn(o.x + 1, o.y), except)) { o.x += Math.min(1, Math.abs(dy)); break; }
      }
    }
  }
  return res;
}

// ---------- hero ----------
function makeHero() { return { x: 0, y: 0, dir: 'down', state: 'idle', t: 0, hp: 6, invT: 0, kb: null, atkT: 0, swing: 0, pushT: 0, pushEnt: null, boltCd: 0, hidden: false, tween: null, emote: null }; }
function maxHp() { return S.hearts * 2; }
function heroFront(reach) {
  const [dx, dy] = DIRS[G.hero.dir]; const h = G.hero; reach = reach || 12;
  return { x: h.x + dx * reach, y: h.y + 2 + dy * reach };
}
function entAtPoint(px, py, pred) {
  let best = null, bd = 1e9;
  for (const e of G.ents) {
    if (!active(e) || (pred && !pred(e))) continue;
    const b = entBox(e); const g = 2;
    if (px >= b.x - g && px <= b.x + b.w + g && py >= b.y - g && py <= b.y + b.h + g) {
      const d = dist(px, py, b.x + b.w / 2, b.y + b.h / 2); if (d < bd) { bd = d; best = e; }
    }
  }
  return best;
}
function say(text, cb) { openDialog([{ who: null, text }], cb); }
function hurtHero(dmg, fromX, fromY) {
  const h = G.hero;
  if (h.invT > 0 || G.script || G.mode !== 'play') return;
  h.hp = Math.max(0, h.hp - dmg); h.invT = 1.0; AU.sfx('hurt'); G.shakeT = Math.max(G.shakeT, 0.15);
  const a = Math.atan2(h.y - fromY, h.x - fromX); h.kb = { vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, t: 0.16 };
  if (h.hp <= 0) gameOver();
}
function heroAttackBox() {
  const h = G.hero;
  switch (h.dir) {
    case 'down': return { x: h.x - 8, y: h.y + 2, w: 16, h: 14 };
    case 'up': return { x: h.x - 8, y: h.y - 16, w: 16, h: 14 };
    case 'right': return { x: h.x + 2, y: h.y - 8, w: 14, h: 16 };
    default: return { x: h.x - 16, y: h.y - 8, w: 14, h: 16 };
  }
}
function updateHero(dt) {
  const h = G.hero; h.t += dt;
  if (h.invT > 0) h.invT -= dt;
  if (h.boltCd > 0) h.boltCd -= dt;
  if (h.kb) { moveObj(h, h.kb.vx * dt, 0, heroBox); moveObj(h, 0, h.kb.vy * dt, heroBox); h.kb.t -= dt; if (h.kb.t <= 0) h.kb = null; return; }
  if (h.state === 'attack') {
    h.atkT += dt;
    const ab = heroAttackBox();
    if (h.atkT > 0.04 && h.atkT < 0.2) swordHits(ab);
    if (h.atkT >= 0.26) h.state = 'idle';
    return;
  }
  // input
  let ix = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), iy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  if (consume('start')) { openPause(); return; }
  if (consume('a')) { if (interact()) return; if (S.inv.sword) { startAttack(); return; } }
  if (consume('b')) { lantern(); }
  if (consume('c')) { usePotion(); }
  if (ix || iy) {
    if (ix && iy) { if (!((h.dir === 'left' && ix < 0) || (h.dir === 'right' && ix > 0) || (h.dir === 'up' && iy < 0) || (h.dir === 'down' && iy > 0))) h.dir = ix > 0 ? 'right' : 'left'; }
    else h.dir = ix > 0 ? 'right' : ix < 0 ? 'left' : iy > 0 ? 'down' : 'up';
    const sp = 80 * dt * (ix && iy ? 0.7071 : 1);
    const r = moveObj(h, ix * sp, iy * sp, heroBox, null, true);
    h.state = 'walk';
    // pushing blocks / bumping doors
    const single = !(ix && iy);
    if (single && (r.hitX || r.hitY) && r.ent && r.ent.type === 'block') {
      if (h.pushEnt !== r.ent) { h.pushEnt = r.ent; h.pushT = 0; }
      h.pushT += dt; if (h.pushT > 0.3) { tryPush(r.ent, h.dir); h.pushT = 0; }
    } else { h.pushT = 0; h.pushEnt = null; }
    if (r.ent && r.ent.type === 'door') tryDoor(r.ent);
  } else { h.state = 'idle'; h.pushT = 0; }
  // world interactions by position
  checkWarps(); checkTriggers(); checkItems();
}
function startAttack() { const h = G.hero; h.state = 'attack'; h.atkT = 0; h.swing++; AU.sfx('sword'); }
function interact() {
  const f = heroFront(12);
  const e = entAtPoint(f.x, f.y, x => ['npc','sign','chest','save','door','seal','brazier','bramble','gate','orb'].includes(x.type));
  if (!e) return false;
  const h = G.hero;
  switch (e.type) {
    case 'npc': {
      const opp = { up:'down', down:'up', left:'right', right:'left' }; e.dir = opp[h.dir]; e.tween = null;
      const tk = (e.def.talk || []).find(condOk);
      if (tk) runScript(tk.script, e); return true;
    }
    case 'sign': AU.sfx('menu_select'); openDialog([{ who: null, text: e.def.text }]); return true;
    case 'chest':
      if (e.open) { return false; }
      e.open = true; S.done[e.def.id] = true; AU.sfx('chest');
      giveItem(e.def.item, e.def.n || 1, () => { if (e.def.script) runScript(e.def.script); });
      return true;
    case 'save': S.hp = maxHp(); h.hp = maxHp(); checkpoint(); AU.sfx('save'); G.fx.push({ kind: 'flashring', x: e.x, y: e.y, t: 0 }); say('A luz do cristal te envolve. Vida restaurada e progresso salvo.'); return true;
    case 'door': tryDoor(e, true); return true;
    case 'seal': say('Um selo em forma de sol bloqueia a passagem. Ele parece esperar por uma luz dourada.'); return true;
    case 'brazier': if (!e.lit) { if (S.inv.lantern) say('Um braseiro apagado. Use a lanterna (X) para acendê-lo.'); else say('Um braseiro apagado. Seria bom ter uma chama...'); return true; } return false;
    case 'bramble': say(S.inv.ember_green ? 'Espinhos secos. A lanterna (X) daria conta disso.' : 'Espinhos duros como ferro. Só um fogo de verdade queimaria isso.'); return true;
    case 'gate': say('Uma grade pesada. Deve haver um mecanismo por perto.'); return true;
    case 'orb': if (!e.on && S.inv.sword) return false; return false;
  }
  return false;
}
function tryDoor(e, explicit) {
  if (G.msgCooldown > 0 && !explicit) return;
  const dg = G.map.dungeon || 'global';
  if ((S.keys[dg] || 0) > 0) {
    S.keys[dg]--; S.done[e.def.id] = true; e.gone = true; AU.sfx('door'); G.fx.push({ kind: 'poof', x: e.x, y: e.y + 8, t: 0 });
  } else { G.msgCooldown = 1.2; AU.sfx('error'); say('Está trancada. Precisa de uma chave.'); }
}
function tryPush(b, dir) {
  if (b.parked) return;
  const [dx, dy] = DIRS[dir]; const nx = b.tx + dx, ny = b.ty + dy;
  if (tileSolid(nx, ny)) return;
  const nb = { x: nx * TS, y: ny * TS, w: TS, h: TS };
  if (boxHitsEnts(nb, b)) return;
  for (const e of G.ents) if (e.type === 'enemy' && active(e) && overlap(nb, enemyBox(e))) return;
  for (const e of G.ents) if (e.type === 'warp' && overlap(nb, { x: e.tx * TS, y: e.ty * TS, w: (e.def.w || 1) * TS, h: (e.def.h || 1) * TS })) return;
  b.tween = { fx: b.x, fy: b.y, tx: nx * TS + 8, ty: ny * TS + 8, t: 0 }; b.tx = nx; b.ty = ny; AU.sfx('push');
}
function lantern() {
  if (!S.inv.lantern) return;
  const f = heroFront(12);
  const e = entAtPoint(f.x, f.y, x => (x.type === 'brazier' && !x.lit) || x.type === 'bramble');
  if (e && e.type === 'brazier') { lightBrazier(e); return; }
  if (e && e.type === 'bramble') {
    if (S.inv.ember_green) { AU.sfx('fire'); e.burning = 0; S.done[e.def.id] = true; }
    else { AU.sfx('error'); say('A chama da lanterna é fraca demais para esses espinhos.'); }
    return;
  }
  if (S.inv.ember_blue) {
    const h = G.hero; if (h.boltCd > 0) return; h.boltCd = 0.45;
    const [dx, dy] = DIRS[h.dir];
    G.shots.push({ kind: 'light_bolt', x: h.x + dx * 8, y: h.y - 4 + dy * 8, vx: dx * 190, vy: dy * 190, t: 0, friendly: true });
    AU.sfx('bolt');
  } else { AU.sfx('lantern'); G.fx.push({ kind: 'glow', x: G.hero.x, y: G.hero.y, t: 0 }); }
}
function lightBrazier(e) { if (e.lit) return; e.lit = true; AU.sfx('fire'); G.fx.push({ kind: 'spark', x: e.x, y: e.y - 8, t: 0 }); }
function usePotion() {
  const h = G.hero;
  if (!(S.inv.potion > 0)) { AU.sfx('error'); return; }
  if (h.hp >= maxHp()) { say('Você já está com a vida cheia.'); return; }
  S.inv.potion--; h.hp = Math.min(maxHp(), h.hp + 6); AU.sfx('heart');
}
function checkWarps() {
  const h = G.hero; let inAny = false;
  for (const e of G.ents) {
    if (e.type !== 'warp' || !active(e)) continue;
    const r = { x: e.tx * TS, y: e.ty * TS, w: (e.def.w || 1) * TS, h: (e.def.h || 1) * TS };
    if (h.x >= r.x && h.x < r.x + r.w && h.y >= r.y && h.y < r.y + r.h) {
      inAny = true;
      if (!G.warpLock && !(G.boss && G.boss.active)) { doWarp(e.def.to, e.def.tx, e.def.ty, e.def.dir); return; }
    }
  }
  if (!inAny) G.warpLock = false;
}
function doWarp(to, tx, ty, dir) {
  if (!MAPS[to]) { console.error('warp para mapa inexistente', to); return; }
  G.transition = { to, tx, ty, dir, phase: 'out' }; G.fadeTarget = 1; G.fadeSpeed = 5;
}
function checkTriggers() {
  if (G.script) return;
  const h = G.hero;
  for (const e of G.ents) {
    if (e.type !== 'trigger' || !active(e)) continue;
    const d = e.def; if (d.once && hasFlag(d.once)) continue;
    const r = { x: e.tx * TS, y: e.ty * TS, w: (d.w || 1) * TS, h: (d.h || 1) * TS };
    if (h.x >= r.x && h.x < r.x + r.w && h.y >= r.y && h.y < r.y + r.h) {
      if (d.once) S.flags[d.once] = true;
      runScript(d.script); return;
    }
  }
}
function checkItems() {
  const hb = heroBox(G.hero.x, G.hero.y);
  for (const e of G.ents) {
    if (e.type !== 'item' || !active(e)) continue;
    if (overlap(hb, { x: e.tx * TS + 2, y: e.ty * TS + 2, w: 12, h: 12 })) {
      e.gone = true; S.done[e.def.id] = true;
      giveItem(e.def.item, e.def.n || 1, () => { if (e.def.script) runScript(e.def.script); });
      return;
    }
  }
  for (const p of G.pickups) {
    if (p.gone) continue;
    if (overlap(hb, { x: p.x - 4, y: p.y - 4, w: 8, h: 8 })) { p.gone = true; G.hero.hp = Math.min(maxHp(), G.hero.hp + 2); AU.sfx('heart'); }
  }
}
const ITEM_SPRITE = { heart_container: ['heart_container', 'idle'], ember_green: ['ember_green', 'idle'], ember_blue: ['ember_blue', 'idle'],
  ember_gold: ['ember_gold', 'idle'], key: ['key', 'idle'], potion: ['potion', 'idle'], lantern: ['ui', 'lantern'], sword: ['ui', 'sword'] };
function itemName(item) { const it = STORY.ITEMS && STORY.ITEMS[item]; return it && it.name ? it.name : item; }
function giveItem(item, n, cb) {
  n = n || 1; const h = G.hero;
  let extra = '';
  if (item === 'key') { const dg = G.map.dungeon || 'global'; S.keys[dg] = (S.keys[dg] || 0) + n; }
  else if (item === 'heart_container') { S.hearts += n; h.hp = maxHp(); }
  else if (item === 'potion') { const before = S.inv.potion || 0; S.inv.potion = Math.min(3, before + n); if (before >= 3) extra = ' (Sua bolsa já está cheia: no máximo 3.)'; }
  else S.inv[item] = (S.inv[item] || 0) + n;
  const it = (STORY.ITEMS && STORY.ITEMS[item]) || {};
  const big = !['key', 'potion'].includes(item);
  h.state = 'item_get'; h.itemShow = item; h.t = 0;
  AU.sfx(item === 'key' ? 'key' : item.startsWith('ember') ? 'ember' : 'pickup');
  if (big) AU.playMusic('fanfare');
  const text = 'Você conseguiu: ' + (it.name || item) + (n > 1 ? ' x' + n : '') + '!' + (it.desc ? '\n' + it.desc : '') + extra;
  openDialog([{ who: null, text }], () => { h.state = 'idle'; h.itemShow = null; if (cb) cb(); });
}

// ---------- puzzles ----------
function updatePuzzles(dt) {
  const h = G.hero;
  for (const e of G.ents) {
    if (e.type === 'block' && e.tween) {
      e.tween.t += dt / 0.22; const k = Math.min(1, e.tween.t);
      e.x = e.tween.fx + (e.tween.tx - e.tween.fx) * k; e.y = e.tween.fy + (e.tween.ty - e.tween.fy) * k;
      if (k >= 1) e.tween = null;
    }
    if (e.type === 'bramble' && e.burning != null) { e.burning += dt; if (e.burning > 0.6) { e.gone = true; G.fx.push({ kind: 'poof', x: e.x, y: e.y + 8, t: 0 }); } }
    if (e.type === 'seal' && e.opening && !e.gone) { e.openT += dt; if (e.openT > 0.9) e.gone = true; }
  }
  const groups = {};
  for (const e of G.ents) {
    if (!e.group || !active(e) && e.type !== 'gate') continue;
    const g = groups[e.group] || (groups[e.group] = { els: [], gates: [] });
    if (e.type === 'gate') { if (!e.gone) g.gates.push(e); continue; }
    if (e.type === 'plate') {
      const was = e.down;
      e.down = S.solved[G.map.id + ':' + e.group] || G.ents.some(b => b.type === 'block' && active(b) && !b.tween && b.tx === e.tx && b.ty === e.ty) ||
        (Math.floor(h.x / TS) === e.tx && Math.floor(h.y / TS) === e.ty);
      if (e.down && !was) AU.sfx('plate');
    }
    g.els.push(e);
  }
  for (const name in groups) {
    const g = groups[name]; const key = G.map.id + ':' + name;
    if (S.solved[key] || !g.els.length) continue;
    const ok = g.els.every(e => (e.type === 'plate' && e.down) || (e.type === 'brazier' && e.lit) || (e.type === 'orb' && e.on));
    if (ok && name === 'boss_lights') continue; // used by the boss fight
    if (ok) {
      S.solved[key] = true; S.flags['g_' + name] = true;
      for (const gt of g.gates) { gt.gone = true; G.fx.push({ kind: 'poof', x: gt.x, y: gt.y + 8, t: 0 }); }
      for (const b of G.ents) if (b.type === 'block' && b.def.group === name) b.parked = true;
      if (g.gates.length) { AU.sfx('door'); G.shakeT = 0.2; }
      refreshVisibility();
    }
  }
}

// ---------- enemies ----------
const ENEMY = {
  slime:  { hp: 2, dmg: 1, anim: 'idle' },
  bat:    { hp: 1, dmg: 1, anim: 'fly' },
  crab:   { hp: 3, dmg: 2, anim: 'walk' },
  scarab: { hp: 2, dmg: 2, anim: 'walk' },
  wisp:   { hp: 2, dmg: 1, anim: 'float' },
  shade:  { hp: 4, dmg: 2, anim: 'walk_down' },
};
function initEnemy(e, kind) {
  const k = ENEMY[kind] || ENEMY.slime; if (!ENEMY[kind]) warnOnce('inimigo desconhecido: ' + kind);
  Object.assign(e, { kind: ENEMY[kind] ? kind : 'slime', hp: k.hp, dmg: k.dmg, anim: k.anim, vx: 0, vy: 0, ai: 0, aiT: rnd(0.3, 1.5), invT: 0, kb: null, lastSwing: -1, dir: 'down', hx: e.x, hy: e.y, flip: false, phase: 0 });
}
function enemyBox(e) { return { x: e.x - 6, y: e.y - 5, w: 12, h: 11 }; }
function enemyMove(e, dx, dy) { return moveObj(e, dx, dy, (x, y) => ({ x: x - 6, y: y - 3, w: 12, h: 9 }), e); }
function damageEnemy(e, dmg, fromX, fromY) {
  if (e.invT > 0) return;
  e.hp -= dmg; e.invT = 0.3; AU.sfx('hit');
  const a = Math.atan2(e.y - fromY, e.x - fromX); e.kb = { vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, t: 0.14 };
  G.fx.push({ kind: 'spark', x: e.x, y: e.y - 6, t: 0 });
  if (e.hp <= 0) {
    e.gone = true; AU.sfx('enemy_die'); G.fx.push({ kind: 'poof', x: e.x, y: e.y + 8, t: 0 });
    if (Math.random() < 0.3 && G.hero.hp < maxHp()) G.pickups.push({ x: e.x, y: e.y, t: 0, gone: false });
  }
}
function swordHits(ab) {
  const h = G.hero;
  for (const e of G.ents) {
    if (!active(e)) continue;
    if (e.type === 'enemy' && e.lastSwing !== h.swing && overlap(ab, enemyBox(e))) { e.lastSwing = h.swing; damageEnemy(e, 1, h.x, h.y); }
    else if (e.type === 'orb' && !e.on && overlap(ab, entBox(e))) { e.on = true; AU.sfx('plate'); G.fx.push({ kind: 'spark', x: e.x, y: e.y - 8, t: 0 }); }
  }
  if (G.boss && G.boss.active) bossSwordHit(ab);
}
function updateEnemy(e, dt) {
  const h = G.hero; e.t += dt; if (e.invT > 0) e.invT -= dt;
  if (e.kb) { enemyMove(e, e.kb.vx * dt, e.kb.vy * dt); e.kb.t -= dt; if (e.kb.t <= 0) e.kb = null; return; }
  const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1;
  e.aiT -= dt;
  switch (e.kind) {
    case 'slime': {
      if (e.ai === 1) { const r = enemyMove(e, e.vx * dt, e.vy * dt); if (r.hitX) e.vx = 0; if (r.hitY) e.vy = 0; if (e.aiT <= 0) { e.ai = 0; e.aiT = rnd(0.7, 1.3); e.anim = 'idle'; } }
      else if (e.aiT <= 0) {
        e.ai = 1; e.aiT = 0.4; e.anim = 'hop'; e.t = 0;
        const a = d < 96 ? Math.atan2(dy, dx) + rnd(-0.4, 0.4) : rnd(0, Math.PI * 2); e.vx = Math.cos(a) * 50; e.vy = Math.sin(a) * 50;
      }
      break;
    }
    case 'bat': {
      e.phase += dt;
      let tx = Math.sin(e.phase * 1.7) * 40, ty = Math.cos(e.phase * 2.3) * 30;
      if (d < 80) { tx = dx / d * 55 + Math.sin(e.phase * 6) * 25; ty = dy / d * 55 + Math.cos(e.phase * 5) * 25; }
      e.vx += (tx - e.vx) * Math.min(1, dt * 3); e.vy += (ty - e.vy) * Math.min(1, dt * 3);
      const r = enemyMove(e, e.vx * dt, e.vy * dt); if (r.hitX) e.vx *= -1; if (r.hitY) e.vy *= -1;
      break;
    }
    case 'crab': {
      if (!e.vx) e.vx = Math.random() < 0.5 ? -25 : 25;
      const fast = Math.abs(dy) < 12 && Math.abs(dx) < 80; const sp = fast ? 55 : 25;
      const sx = Math.sign(fast ? dx : e.vx) || 1; e.vx = sx * sp;
      const r = enemyMove(e, e.vx * dt, 0); if (r.hitX) e.vx = -e.vx;
      if (e.aiT <= 0 && !fast) { e.aiT = rnd(1.5, 3); e.vx = -e.vx; }
      e.flip = e.vx < 0;
      break;
    }
    case 'scarab': {
      if (e.ai === 1) { // charging
        const r = enemyMove(e, e.vx * dt, e.vy * dt);
        if (r.hitX || r.hitY || e.aiT <= 0) { e.ai = 2; e.aiT = 0.7; e.anim = 'walk'; }
      } else if (e.ai === 2) { if (e.aiT <= 0) { e.ai = 0; e.aiT = rnd(0.5, 1.2); } }
      else {
        const aligned = (Math.abs(dx) < 8 && Math.abs(dy) < 112) || (Math.abs(dy) < 8 && Math.abs(dx) < 112);
        if (aligned && e.aiT <= 0.8) { e.ai = 1; e.aiT = 1.4; e.anim = 'charge'; const ax = Math.abs(dx) > Math.abs(dy); e.vx = ax ? Math.sign(dx) * 115 : 0; e.vy = ax ? 0 : Math.sign(dy) * 115; }
        else {
          if (e.aiT <= 0) { e.aiT = rnd(0.8, 1.6); const a = Math.floor(Math.random() * 4); e.vx = [30, -30, 0, 0][a]; e.vy = [0, 0, 30, -30][a]; }
          const r = enemyMove(e, e.vx * dt, e.vy * dt); if (r.hitX) e.vx = -e.vx; if (r.hitY) e.vy = -e.vy;
        }
      }
      if (e.vx) e.flip = e.vx < 0;
      break;
    }
    case 'wisp': {
      e.phase += dt;
      const want = d < 56 ? -1 : d > 90 ? 1 : 0;
      e.vx = dx / d * 28 * want + Math.cos(e.phase * 1.3) * 14; e.vy = dy / d * 28 * want + Math.sin(e.phase * 1.1) * 14;
      enemyMove(e, e.vx * dt, e.vy * dt);
      if (e.aiT <= 0 && d < 140) {
        e.aiT = rnd(2.2, 3.0); e.anim = 'shoot'; e.t = 0;
        G.shots.push({ kind: 'shadow_orb', x: e.x, y: e.y - 6, vx: dx / d * 62, vy: dy / d * 62, t: 0, dmg: 2 });
      }
      if (e.anim === 'shoot' && e.t > 0.4) e.anim = 'float';
      break;
    }
    case 'shade': {
      if (e.ai === 0) { // walk toward
        if (d < 128) { e.vx = dx / d * 36; e.vy = dy / d * 36; } else if (e.aiT <= 0) { e.aiT = rnd(1, 2); const a = rnd(0, 6.28); e.vx = Math.cos(a) * 18; e.vy = Math.sin(a) * 18; }
        enemyMove(e, e.vx * dt, e.vy * dt);
        if (e.aiT <= 0 && d < 128) { e.ai = 1; e.aiT = 0.5; }
      } else if (e.aiT <= 0) { e.ai = 0; e.aiT = 2; }
      e.dir = Math.abs(e.vx) > Math.abs(e.vy) ? (e.vx < 0 ? 'left' : 'right') : (e.vy < 0 ? 'up' : 'down');
      e.anim = e.ai === 1 ? 'idle_down' : 'walk_' + (e.dir === 'left' ? 'right' : e.dir); e.flip = e.dir === 'left';
      break;
    }
  }
  if (overlap(heroBox(h.x, h.y), enemyBox(e))) hurtHero(e.dmg, e.x, e.y);
}

// ---------- shots & fx ----------
function updateShots(dt) {
  const h = G.hero;
  for (const s of G.shots) {
    if (s.gone) continue;
    s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.t > 4 || tileSolid(Math.floor(s.x / TS), Math.floor((s.y + 4) / TS)) && !['w', '~', 'x'].includes(tileAt(Math.floor(s.x / TS), Math.floor((s.y + 4) / TS)))) { s.gone = true; G.fx.push({ kind: 'spark', x: s.x, y: s.y, t: 0 }); continue; }
    const sb = { x: s.x - 3, y: s.y - 3, w: 6, h: 6 };
    if (s.friendly) {
      for (const e of G.ents) {
        if (!active(e)) continue;
        if (e.type === 'enemy' && overlap(sb, enemyBox(e))) { damageEnemy(e, 1, s.x - s.vx, s.y - s.vy); s.gone = true; break; }
        if (e.type === 'orb' && overlap(sb, entBox(e))) { if (!e.on) { e.on = true; AU.sfx('plate'); } s.gone = true; G.fx.push({ kind: 'spark', x: e.x, y: e.y - 8, t: 0 }); break; }
        if (e.type === 'brazier' && overlap(sb, entBox(e))) { lightBrazier(e); s.gone = true; break; }
        if (entSolid(e) && e.type !== 'npc' && overlap(sb, entBox(e))) { s.gone = true; G.fx.push({ kind: 'spark', x: s.x, y: s.y, t: 0 }); break; }
      }
      if (!s.gone && G.boss && G.boss.active) bossBoltHit(s, sb);
    } else if (overlap(heroBox(h.x, h.y), sb)) { hurtHero(s.dmg || 2, s.x - s.vx, s.y - s.vy); s.gone = true; }
  }
  G.shots = G.shots.filter(s => !s.gone);
  for (const f of G.fx) f.t += dt;
  G.fx = G.fx.filter(f => f.t < 1.2);
  for (const p of G.pickups) { p.t += dt; if (p.t > 10) p.gone = true; }
  G.pickups = G.pickups.filter(p => !p.gone);
}

// ---------- boss: Vesper ----------
function makeBoss(e) {
  return { ent: e, x: e.x, y: e.y, hp: 24, maxHp: 24, phase: 1, active: false, state: 'idle', st: 0, anim: 'idle', at: 0,
    hitsThisCycle: 0, invT: 0, lastSwing: -1, shield: false, stunT: 0, visible: true, alpha: 1, dying: false, deathT: 0, cyc: 0 };
}
const BOSS_SPOTS = [[5, 4], [14, 4], [10, 6], [5, 8], [14, 8], [10, 8], [7, 5], [13, 6]];
function bossBox(b) { return { x: b.x - 14, y: b.y - 34, w: 28, h: 40 }; }
function bossContactBox(b) { return { x: b.x - 9, y: b.y - 24, w: 18, h: 24 }; }
function bossSetAnim(b, a) { if (b.anim !== a) { b.anim = a; b.at = 0; } }
function bossStart() {
  const b = G.boss; if (!b) { warnOnce('boss_start sem chefe no mapa'); return; }
  b.active = true; b.state = 'cast'; b.st = 0; AU.playMusic('boss'); AU.sfx('boss_roar'); G.shakeT = 0.5;
  G.bossBar = 0;
}
function bossTeleport(b) {
  b.state = 'tp_out'; b.st = 0; bossSetAnim(b, 'teleport'); AU.sfx('boss_teleport');
}
function bossBraziers() { return G.ents.filter(e => e.type === 'brazier' && e.group === 'boss_lights' && active(e)); }
function bossFireRing(b, n, speed, off) {
  for (let i = 0; i < n; i++) { const a = off + i * Math.PI * 2 / n; G.shots.push({ kind: 'shadow_orb', x: b.x, y: b.y - 18, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, t: 0, dmg: 2 }); }
}
function bossAimed(b, n, spread, speed) {
  const a0 = Math.atan2(G.hero.y - (b.y - 18), G.hero.x - b.x);
  for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * spread; G.shots.push({ kind: 'shadow_orb', x: b.x, y: b.y - 18, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, t: 0, dmg: 2 }); }
}
function bossBeams(b) {
  const hc = Math.floor(G.hero.x / TS); const cols = new Set([hc]);
  while (cols.size < 3 + (b.phase === 2 ? 1 : 0)) cols.add(1 + Math.floor(Math.random() * (G.map.w - 2)));
  for (const c of cols) G.beams.push({ col: c, t: 0 });
  AU.sfx('beam_warn');
}
function bossDamage(b, n) {
  if (b.invT > 0 || b.dying) return;
  b.hp -= n; b.invT = 0.25; b.hitsThisCycle++; AU.sfx('boss_hit'); G.fx.push({ kind: 'spark', x: b.x, y: b.y - 20, t: 0 }); G.shakeT = Math.max(G.shakeT, 0.1);
  if (b.hp <= 0) { b.hp = 0; b.dying = true; b.deathT = 0; bossSetAnim(b, 'death'); AU.sfx('explosion'); AU.stopMusic(1.5); G.shots = []; G.beams = []; G.darkOverride = false;
    for (const e of G.ents) if (e.type === 'enemy') { e.gone = true; G.fx.push({ kind: 'poof', x: e.x, y: e.y + 8, t: 0 }); }
    return; }
  if (b.phase === 1 && b.hp <= 16) { bossPhase(b, 2); return; }
  if (b.phase === 2 && b.hp <= 8) { bossPhase(b, 3); return; }
  if (b.phase === 1 && b.hitsThisCycle >= 3) bossTeleport(b);
}
function bossPhase(b, p) {
  b.phase = p; b.hitsThisCycle = 0; b.stunT = 0; AU.sfx('boss_roar'); G.shakeT = 0.8; G.flashT = 0.3; G.shots = [];
  if (p === 2) { b.shield = true; bossTeleport(b); }
  if (p === 3) { b.shield = false; G.darkOverride = true; for (const e of bossBraziers()) e.lit = false; b.state = 'p3'; b.st = 0; bossSetAnim(b, 'idle');
    G.toast = { text: 'A escuridão engoliu a sala! Acenda os 4 braseiros!', t: 0 }; }
}
function bossVulnerable(b) {
  if (b.dying) return false;
  if (b.phase === 1) return b.state === 'idle' || b.state === 'cast';
  if (b.phase === 2) return !b.shield;
  return b.stunT > 0;
}
function bossSwordHit(ab) {
  const b = G.boss, h = G.hero; if (b.lastSwing === h.swing || !b.visible || b.state === 'tp_out' || b.state === 'tp_in') return;
  if (!overlap(ab, bossBox(b))) return;
  b.lastSwing = h.swing;
  if (bossVulnerable(b)) bossDamage(b, 1);
  else { AU.sfx('error'); G.fx.push({ kind: 'spark', x: (ab.x + ab.w / 2), y: ab.y + ab.h / 2, t: 0 }); const a = Math.atan2(h.y - b.y, h.x - b.x); h.kb = { vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, t: 0.12 }; }
}
function bossBoltHit(s, sb) {
  const b = G.boss; if (!b.visible || b.dying || !overlap(sb, bossBox(b))) return;
  s.gone = true; G.fx.push({ kind: 'spark', x: s.x, y: s.y, t: 0 });
  if (b.phase === 2 && b.shield) {
    if (S.inv.ember_gold) { b.shield = false; b.stunT = 4.5; b.state = 'stun'; b.st = 0; bossSetAnim(b, 'hurt'); AU.sfx('explosion'); G.flashT = 0.15; b.hitsThisCycle = 0; }
    else AU.sfx('error');
  } else AU.sfx('error');
}
function updateBoss(dt) {
  const b = G.boss; if (!b) return;
  b.at += dt; if (b.invT > 0) b.invT -= dt;
  if (!b.active) return;
  const h = G.hero;
  G.bossBar = Math.min(1, (G.bossBar || 0) + dt * 0.8);
  if (b.dying) {
    b.deathT += dt; if (Math.random() < dt * 8) G.fx.push({ kind: 'poof', x: b.x + rnd(-16, 16), y: b.y + rnd(-30, 4), t: 0 });
    G.shakeT = Math.max(G.shakeT, 0.05);
    if (b.deathT > 3.2) { b.active = false; b.ent.gone = true; G.boss = null; S.flags.boss_defeated = true; G.flashT = 0.6; refreshVisibility(); writeSave(); runScript('boss_defeated'); }
    return;
  }
  b.st += dt;
  // beams
  for (const bm of G.beams) {
    bm.t += dt;
    if (bm.t > 1.0 && !bm.fired) { bm.fired = true; AU.sfx('beam'); G.shakeT = Math.max(G.shakeT, 0.1); }
    if (bm.t > 1.0 && bm.t < 1.6 && Math.abs(h.x - (bm.col * TS + 8)) < 9) hurtHero(3, bm.col * TS + 8, h.y - 1);
  }
  G.beams = G.beams.filter(bm => bm.t < 1.7);
  if (b.state === 'tp_out') {
    b.alpha = Math.max(0, 1 - b.st / 0.6);
    if (b.st > 0.6) {
      let spot; for (let k = 0; k < 10; k++) { spot = BOSS_SPOTS[Math.floor(Math.random() * BOSS_SPOTS.length)]; if (dist(spot[0] * TS + 8, spot[1] * TS + 8, h.x, h.y) > 56) break; }
      b.x = spot[0] * TS + 8; b.y = spot[1] * TS + 8; b.state = 'tp_in'; b.st = 0; b.hitsThisCycle = 0;
    }
    return;
  }
  if (b.state === 'tp_in') { b.alpha = Math.min(1, b.st / 0.5); if (b.st > 0.5) { b.alpha = 1; b.state = 'cast'; b.st = 0; bossSetAnim(b, 'cast'); } return; }
  if (b.phase === 1) {
    if (b.state === 'cast' && b.st > 0.8) { b.cyc++; if (b.cyc % 2) bossFireRing(b, 10, 62, b.cyc * 0.3); else bossAimed(b, 3, 0.28, 85); b.state = 'idle'; b.st = 0; bossSetAnim(b, 'idle'); }
    else if (b.state === 'idle' && b.st > 2.2) bossTeleport(b);
  } else if (b.phase === 2) {
    if (b.state === 'stun') { b.stunT -= dt; if (b.stunT <= 0 || b.hitsThisCycle >= 5) { b.shield = true; b.stunT = 0; bossTeleport(b); } }
    else if (b.state === 'cast' && b.st > 0.7) {
      b.cyc++;
      if (b.cyc % 3 === 1) bossBeams(b);
      else if (b.cyc % 3 === 2) bossFireRing(b, 12, 58, b.cyc * 0.2);
      else { const n = G.ents.filter(e => e.type === 'enemy' && active(e)).length; if (n < 3) for (let i = 0; i < 2; i++) { const e = makeEnt({ type: 'enemy', kind: 'wisp', x: 3 + Math.floor(Math.random() * 14), y: 3 + Math.floor(Math.random() * 6) }); G.ents.push(e); G.fx.push({ kind: 'poof', x: e.x, y: e.y + 8, t: 0 }); } else bossAimed(b, 5, 0.22, 80); }
      b.state = 'idle'; b.st = 0; bossSetAnim(b, 'shielded');
    } else if (b.state === 'idle' && b.st > 2.4) bossTeleport(b);
    if (b.shield && b.state === 'idle') bossSetAnim(b, 'shielded');
  } else { // phase 3: darkness
    const br = bossBraziers();
    if (b.stunT > 0) {
      b.stunT -= dt; bossSetAnim(b, 'hurt');
      if (b.stunT <= 0 || b.hitsThisCycle >= 5) {
        b.stunT = 0; b.hitsThisCycle = 0; AU.sfx('boss_roar');
        const lit = br.filter(e => e.lit); lit.sort(() => Math.random() - 0.5); for (const e of lit.slice(0, 2)) { e.lit = false; G.fx.push({ kind: 'poof', x: e.x, y: e.y, t: 0 }); }
        if (!br.length) b.stunT = 0;
        bossSetAnim(b, 'idle'); b.st = 0;
      }
    } else {
      const d = dist(h.x, h.y, b.x, b.y) || 1;
      const nb = { x: b.x + (h.x - b.x) / d * 22 * dt, y: b.y + (h.y - b.y) / d * 22 * dt };
      if (nb.x > 40 && nb.x < G.map.w * TS - 40) b.x = nb.x; if (nb.y > 56 && nb.y < G.map.h * TS - 24) b.y = nb.y;
      if (b.st > 1.9) { b.st = 0; b.cyc++; if (b.cyc % 3 === 0) bossFireRing(b, 8, 55, b.cyc); else bossAimed(b, 3, 0.3, 75); bossSetAnim(b, 'cast'); }
      if (b.anim === 'cast' && b.at > 0.5) bossSetAnim(b, 'idle');
      if (br.length && br.every(e => e.lit)) { b.stunT = 6; b.hitsThisCycle = 0; AU.sfx('boss_hit'); G.flashT = 0.2; G.shots = []; }
      if (!br.length && b.st > 1.8 && Math.random() < 0.01) b.stunT = 4; // safety if map has no braziers
    }
    b.alpha = b.stunT > 0 ? 1 : 0.35;
  }
  if (!b.dying && b.alpha > 0.5 && overlap(heroBox(h.x, h.y), bossContactBox(b))) hurtHero(2, b.x, b.y - 10);
}

// ---------- dialog ----------
function charOf(who) {
  const C = STORY.CHARACTERS || {};
  if (!who) return null;
  if (C[who]) return C[who];
  const e = G.ents.find(x => x.id === who);
  if (e && e.sprite && C[e.sprite]) return C[e.sprite];
  if (e && e.sprite && e.sprite.startsWith('villager')) return C.villager || { name: 'Aldeão', portrait: 'villager' };
  return { name: who, portrait: null };
}
function openDialog(entries, cb, choice) {
  const pages = [];
  for (const en of entries) {
    const ch = charOf(en.who);
    const portrait = ch && ch.portrait && hasAnim('portraits', ch.portrait) ? ch.portrait : null;
    const lines = wrap(en.text || '', portrait ? 42 : 49);
    for (let i = 0; i < lines.length; i += 3) pages.push({ name: ch ? ch.name : null, portrait, lines: lines.slice(i, i + 3) });
  }
  if (!pages.length) pages.push({ name: null, portrait: null, lines: [''] });
  G.dialog = { pages, p: 0, shown: 0, cb, choice: choice || null, sel: 0, blip: 0 };
  clearPressed();
}
function updateDialog(dt) {
  const d = G.dialog; const pg = d.pages[d.p];
  const total = pg.lines.reduce((a, l) => a + [...l].length, 0);
  if (d.shown < total) {
    const before = Math.floor(d.shown); d.shown = Math.min(total, d.shown + dt * 48);
    if (Math.floor(d.shown / 3) !== Math.floor(before / 3)) AU.sfx('text');
    if (consume('a') || consume('b')) d.shown = total;
    return;
  }
  const last = d.p === d.pages.length - 1;
  if (last && d.choice) {
    if (consume('up')) { d.sel = (d.sel + d.choice.length - 1) % d.choice.length; AU.sfx('menu_move'); }
    if (consume('down')) { d.sel = (d.sel + 1) % d.choice.length; AU.sfx('menu_move'); }
    if (consume('a')) { AU.sfx('menu_select'); const opt = d.choice[d.sel]; G.dialog = null; if (d.cb) d.cb(opt); }
    return;
  }
  if (consume('a') || consume('b')) {
    if (!last) { d.p++; d.shown = 0; }
    else { G.dialog = null; clearPressed(); if (d.cb) d.cb(); }
  }
}
function drawDialog() {
  const d = G.dialog; if (!d) return;
  const pg = d.pages[d.p];
  const bx = 4, by = 124, bw = 312, bh = 52;
  panel(bx, by, bw, bh);
  let tx = bx + 8;
  if (pg.portrait) { ctx.fillStyle = '#241c44'; ctx.fillRect(bx + 6, by + 10, 34, 34); drawSprite('portraits', pg.portrait, 0, bx + 23, by + 43); tx = bx + 46; }
  if (pg.name) { const nw = textW(pg.name) + 8; panel(bx + 6, by - 9, nw, 12); drawText(pg.name, bx + 10, by - 7, 'yellow'); }
  let left = Math.floor(d.shown);
  pg.lines.forEach((l, i) => { const chars = [...l]; const vis = chars.slice(0, Math.max(0, left)).join(''); left -= chars.length; drawText(vis, tx, by + 9 + i * 12, 'white'); });
  const total = pg.lines.reduce((a, l) => a + [...l].length, 0);
  const last = d.p === d.pages.length - 1;
  if (d.shown >= total && last && d.choice) {
    const cw = Math.max(...d.choice.map(o => textW(o.text))) + 22, ch = d.choice.length * 12 + 8;
    const cx = bx + bw - cw - 4, cy = by - ch - 2;
    panel(cx, cy, cw, ch);
    d.choice.forEach((o, i) => { drawText((i === d.sel ? '>' : ' ') + ' ' + o.text, cx + 6, cy + 5 + i * 12, i === d.sel ? 'yellow' : 'white'); });
  } else if (d.shown >= total && Math.floor(G.t * 3) % 2) drawText('v', bx + bw - 12, by + bh - 11, 'yellow');
}

// ---------- scripts ----------
const KNOWN_OPS = new Set(['say','choice','move','face','wait','emote','sfx','music','flag','give','take','fade','warp','shake','flash','camera','hide','show','if','heal','save','banner','boss_start','credits']);
function runScript(id, npc) {
  const ops = STORY.SCRIPTS && STORY.SCRIPTS[id];
  if (!ops) { console.error('script inexistente: ' + id); return; }
  pushOps(ops, npc);
}
function pushOps(ops, npc) {
  if (!G.script) G.script = { stack: [], cur: null };
  G.script.stack.push({ ops, i: 0, npc: npc || null });
}
function findWho(who) {
  if (who === 'hero') return G.hero;
  if (who === 'pipo') return G.pipo;
  return G.ents.find(e => e.id === who && e.type === 'npc') || G.ents.find(e => e.id === who) || null;
}
function stepScript(dt) {
  const sc = G.script;
  for (let guard = 0; guard < 200; guard++) {
    if (G.dialog || G.transition) return;
    if (sc.cur) { if (!sc.cur(dt)) return; sc.cur = null; dt = 0; }
    const fr = sc.stack[sc.stack.length - 1];
    if (!fr) { G.script = null; refreshVisibility(); clearPressed(); return; }
    if (fr.i >= fr.ops.length) { sc.stack.pop(); continue; }
    const op = fr.ops[fr.i++];
    try { sc.cur = startOp(op, fr); } catch (e) { console.error('erro no op', op, e); sc.cur = null; }
    if (G.script !== sc) return;
  }
}
function waitFor(sec) { let t = 0; return dt => (t += dt) >= sec; }
function startOp(op, fr) {
  if (!KNOWN_OPS.has(op.op)) { warnOnce('op desconhecido: ' + op.op); return null; }
  switch (op.op) {
    case 'say': { let done = false; openDialog([{ who: op.who, text: op.text }], () => { done = true; }); return () => done; }
    case 'choice': {
      let done = false;
      openDialog([{ who: op.who, text: op.text }], opt => { done = true; if (opt && opt.script) runScript(opt.script); }, op.options || []);
      return () => done;
    }
    case 'move': {
      const e = findWho(op.who); if (!e || e === G.pipo) return null;
      const steps = [...(op.path || '')].map(c => PATH_DIR[c]).filter(Boolean);
      let k = 0, tw = null; const sp = e === G.hero ? 80 : 60;
      return dt => {
        if (!tw) {
          if (k >= steps.length) { if (e !== G.hero) { e.tx = Math.floor(e.x / TS); e.ty = Math.floor(e.y / TS); e.moving = false; } else e.state = 'idle'; return true; }
          const dir = steps[k++]; const [dx, dy] = DIRS[dir]; e.dir = dir;
          tw = { fx: e.x, fy: e.y, tx: e.x + dx * TS, ty: e.y + dy * TS, t: 0 };
        }
        tw.t += dt * sp / TS; const q = Math.min(1, tw.t);
        e.x = tw.fx + (tw.tx - tw.fx) * q; e.y = tw.fy + (tw.ty - tw.fy) * q;
        if (e === G.hero) e.state = 'walk'; else e.moving = true;
        if (q >= 1) tw = null;
        return false;
      };
    }
    case 'face': { const e = findWho(op.who); if (e) e.dir = op.dir; return null; }
    case 'wait': return waitFor(op.t || 0.5);
    case 'emote': { const e = findWho(op.who); if (e) e.emote = { e: op.e || '!', t: 0 }; return waitFor(0.7); }
    case 'sfx': AU.sfx(op.id); return null;
    case 'music': if (op.id) AU.playMusic(op.id); else AU.stopMusic(1); return null;
    case 'flag': if (op.set) S.flags[op.set] = true; if (op.clear) delete S.flags[op.clear]; refreshVisibility(); return null;
    case 'give': { let done = false; giveItem(op.item, op.n || 1, () => { done = true; }); return () => done; }
    case 'take': {
      const n = op.n || 1;
      if (op.item === 'key') { const dg = G.map.dungeon || 'global'; S.keys[dg] = Math.max(0, (S.keys[dg] || 0) - n); }
      else if (op.item === 'heart_container') S.hearts = Math.max(1, S.hearts - n);
      else S.inv[op.item] = Math.max(0, (S.inv[op.item] || 0) - n);
      return null;
    }
    case 'fade': { G.fadeTarget = op.out ? 1 : 0; G.fadeSpeed = 1 / Math.max(0.05, op.t || 0.6); return () => Math.abs(G.fade - G.fadeTarget) < 0.001; }
    case 'warp': loadMap(op.map, op.x, op.y, op.dir, { noEnter: true }); return null;
    case 'shake': G.shakeT = op.t || 0.5; return null;
    case 'flash': G.flashT = 0.3; return null;
    case 'camera': {
      if (op.reset) { G.camTarget = null; G.camEase = true; return waitFor(0.5); }
      G.camTarget = { x: op.x * TS + 8, y: op.y * TS + 8 }; G.camEase = true;
      return dt => { const t = camGoal(); return Math.abs(G.cam.x - t.x) < 1 && Math.abs(G.cam.y - t.y) < 1; };
    }
    case 'hide': { const e = findWho(op.who); if (e === G.hero || e === G.pipo) e.hidden = true; else if (e) { e.forceHidden = true; e.forceShown = false; refreshVisibility(); } return null; }
    case 'show': { const e = findWho(op.who); if (e === G.hero || e === G.pipo) e.hidden = false; else if (e) { e.forceHidden = false; e.forceShown = true; refreshVisibility(); } return null; }
    case 'if': {
      const ok = hasFlag(op.flag) || (S.inv[op.flag] > 0);
      const br = ok ? op.then : op.else;
      if (br && br.length) G.script.stack.push({ ops: br, i: 0, npc: fr.npc });
      return null;
    }
    case 'heal': G.hero.hp = maxHp(); return null;
    case 'save': S.hp = G.hero.hp; checkpoint(); return null;
    case 'banner': G.banner = { text: op.text || '', sub: op.sub || '', t: 0, dur: 3.2 }; return waitFor(2.6);
    case 'boss_start': bossStart(); return null;
    case 'credits': startCredits(); return null;
  }
  return null;
}

// ---------- npcs ----------
function updateNpcs(dt, allowWander) {
  for (const e of G.ents) {
    if (e.type !== 'npc') continue;
    e.t += dt; if (e.emote) { e.emote.t += dt; if (e.emote.t > 1.0) e.emote = null; }
    if (!allowWander || !e.def.wander || !active(e)) continue;
    if (e.tween) {
      e.tween.t += dt * 2.5; const q = Math.min(1, e.tween.t);
      e.x = e.tween.fx + (e.tween.tx - e.tween.fx) * q; e.y = e.tween.fy + (e.tween.ty - e.tween.fy) * q; e.moving = true;
      if (q >= 1) { e.tween = null; e.moving = false; }
      continue;
    }
    e.wanderT -= dt;
    if (e.wanderT <= 0) {
      e.wanderT = rnd(1.5, 4);
      const dirs = ['up', 'down', 'left', 'right']; const dir = dirs[Math.floor(Math.random() * 4)]; const [dx, dy] = DIRS[dir];
      const nx = e.tx + dx, ny = e.ty + dy; e.dir = dir;
      if (Math.abs(nx - e.homeX) > 2 || Math.abs(ny - e.homeY) > 2 || tileSolid(nx, ny)) continue;
      const nb = { x: nx * TS + 2, y: ny * TS + 4, w: 12, h: 11 };
      if (boxHitsEnts(nb, e) || overlap(nb, heroBox(G.hero.x, G.hero.y))) continue;
      if (G.ents.some(w => (w.type === 'warp' || w.type === 'trigger') && nx >= w.tx && nx < w.tx + (w.def.w || 1) && ny >= w.ty && ny < w.ty + (w.def.h || 1))) continue;
      e.tween = { fx: e.x, fy: e.y, tx: nx * TS + 8, ty: ny * TS + 8, t: 0 }; e.tx = nx; e.ty = ny;
    }
  }
}
function updatePipo(dt) {
  const p = G.pipo, h = G.hero; p.t += dt; if (p.emote) { p.emote.t += dt; if (p.emote.t > 1) p.emote = null; }
  const [dx, dy] = DIRS[h.dir];
  const tx = h.x - dx * 10 + Math.sin(p.t * 2) * 4, ty = h.y - 18 - dy * 4 + Math.sin(p.t * 3.1) * 3;
  p.x += (tx - p.x) * Math.min(1, dt * 4); p.y += (ty - p.y) * Math.min(1, dt * 4);
}

// ---------- camera ----------
function camGoal() {
  const m = G.map; const f = G.camTarget || G.hero;
  let x = f.x - W / 2, y = f.y - H / 2 - 4;
  const mw = m.w * TS, mh = m.h * TS;
  x = mw <= W ? (mw - W) / 2 : clamp(x, 0, mw - W);
  y = mh <= H ? (mh - H) / 2 : clamp(y, 0, mh - H);
  return { x, y };
}
function snapCamera() { const g = camGoal(); G.cam.x = g.x; G.cam.y = g.y; }
function updateCamera(dt) {
  const g = camGoal();
  if (G.camEase) { const k = Math.min(1, dt * 4); G.cam.x += (g.x - G.cam.x) * k; G.cam.y += (g.y - G.cam.y) * k; if (Math.abs(g.x - G.cam.x) < 0.5 && Math.abs(g.y - G.cam.y) < 0.5) { G.cam.x = g.x; G.cam.y = g.y; if (!G.camTarget) G.camEase = false; } }
  else { G.cam.x = g.x; G.cam.y = g.y; }
}

// ---------- rendering ----------
let CX = 0, CY = 0;
function drawTile(ch, tx, ty, sx, sy) {
  const name = TILE_NAMES[ch]; const T = ART.tiles; if (!T) return;
  const def = T.defs && T.defs[name]; const im = IMG[T.src];
  if (!def || !im) { warnOnce('tile ausente: ' + name); ctx.fillStyle = '#f0f'; ctx.fillRect(sx, sy, TS, TS); return; }
  let idx;
  if (Array.isArray(def)) idx = def[hash2(tx, ty) % def.length];
  else if (def.anim) { const n = def.anim.length; idx = def.anim[(Math.floor(G.t * (def.fps || 3)) + (hash2(tx, ty) % 2)) % n]; }
  else idx = def;
  const cols = T.cols || Math.floor(im.width / T.size);
  ctx.drawImage(im, (idx % cols) * T.size, Math.floor(idx / cols) * T.size, T.size, T.size, sx, sy, TS, TS);
}
function drawMap() {
  const m = G.map; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const x0 = Math.max(0, Math.floor(CX / TS)), y0 = Math.max(0, Math.floor(CY / TS));
  const x1 = Math.min(m.w - 1, Math.floor((CX + W) / TS)), y1 = Math.min(m.h - 1, Math.floor((CY + H) / TS));
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) drawTile(m.rows[ty][tx], tx, ty, tx * TS - CX, ty * TS - CY);
}
function sx(x) { return Math.round(x - CX); } function sy(y) { return Math.round(y - CY); }
function dirAnim(base, dir) { return base + '_' + (dir === 'left' ? 'right' : dir); }
function drawHero() {
  const h = G.hero; if (h.hidden) return;
  if (h.invT > 0 && Math.floor(G.t * 20) % 2 && !G.script) return;
  const flip = h.dir === 'left';
  const bx = sx(h.x), by = sy(h.y + 8);
  if (h.state === 'item_get') {
    drawSprite('hero', 'item_get', 0, bx, by);
    const is = ITEM_SPRITE[h.itemShow]; if (is) drawSprite(is[0], is[1], G.t, bx, by - 14);
    return;
  }
  if (h.kb && hasAnim('hero', 'hurt')) { drawSprite('hero', 'hurt', 0, bx, by, { flip }); return; }
  if (h.state === 'attack') {
    const fr = Math.min(2, Math.floor(h.atkT / 0.26 * 3));
    drawSprite('hero', dirAnim('attack', h.dir), 0, bx, by, { flip, frame: fr });
    const [dx, dy] = DIRS[h.dir];
    if (h.atkT < 0.22) drawSprite('slash', dirAnim('slash', h.dir), 0, bx + dx * 13, by + dy * 12 + (dy < 0 ? -2 : 0), { flip, frame: fr });
    return;
  }
  drawSprite('hero', dirAnim(h.state === 'walk' ? 'walk' : 'idle', h.dir), h.t, bx, by, { flip });
}
function drawEnt(e) {
  const bx = sx(e.x), by = sy(e.y + 8);
  switch (e.type) {
    case 'npc': {
      const base = e.moving ? 'walk' : 'idle'; let a = dirAnim(base, e.dir);
      if (!hasAnim(e.sprite, a)) a = hasAnim(e.sprite, 'idle_down') ? 'idle_down' : a;
      drawSprite(e.sprite, a, e.t, bx, by, { flip: e.dir === 'left' }); break;
    }
    case 'chest': drawSprite('chest', e.open ? 'open' : 'closed', 0, bx, by); break;
    case 'block': drawSprite('block', 'idle', 0, bx, by); break;
    case 'brazier': drawSprite('brazier', e.lit ? 'lit' : 'unlit', G.t + e.t, bx, by); break;
    case 'bramble': if (e.burning != null) drawSprite('bramble', 'burn', e.burning, bx, by, { once: true }); else drawSprite('bramble', 'idle', 0, bx, by); break;
    case 'door': drawSprite('door', 'locked', 0, bx, by); break;
    case 'gate': drawSprite('gate', 'closed', 0, bx, by); break;
    case 'seal': if (e.opening) drawSprite('seal', 'open', e.openT, bx, by, { once: true }); else drawSprite('seal', 'closed', 0, bx, by); break;
    case 'save': drawSprite('save_crystal', 'idle', G.t, bx, by); break;
    case 'sign': drawSprite('sign', 'idle', 0, bx, by); break;
    case 'orb': drawSprite('orb', e.on ? 'on' : 'off', G.t, bx, by); break;
    case 'decor': drawSprite(e.def.sprite, e.def.anim || 'idle', G.t + e.t, bx, by); break;
    case 'item': { const is = ITEM_SPRITE[e.def.item] || ['key', 'idle']; drawSprite(is[0], is[1], G.t, bx, by - 2 + Math.round(Math.sin(G.t * 3 + e.t) * 1.5)); break; }
    case 'enemy': if (e.invT > 0 && Math.floor(G.t * 24) % 2) break; drawSprite(e.kind, e.anim, e.t, bx, by, { flip: e.flip }); break;
  }
}
function drawEmote(o, x, y) {
  if (!o.emote) return; const t = o.emote.t; const up = Math.min(1, t * 6);
  const txt = o.emote.e; const w = textW(txt) + 6; const bx = Math.round(x - w / 2), by = Math.round(y - 12 - up * 3);
  panel(bx, by, w, 12); drawText(txt, bx + 3, by + 2, txt === '♥' ? 'red' : 'yellow');
}
function drawWorld() {
  drawMap();
  // flat things
  for (const e of G.ents) if (active(e) && e.type === 'plate') drawSprite('plate', e.down ? 'down' : 'up', 0, sx(e.x), sy(e.y + 8));
  const list = [];
  for (const e of G.ents) if (active(e) && !['plate', 'warp', 'trigger', 'boss'].includes(e.type)) list.push({ y: e.y + (e.type === 'decor' ? 0 : 0), f: () => drawEnt(e) });
  list.push({ y: G.hero.y + 0.1, f: drawHero });
  const b = G.boss;
  const bossOver = b && b.phase === 3 && b.stunT <= 0 && !b.dying && b.active;
  if (b && !bossOver) list.push({ y: b.y, f: () => drawBoss(b) });
  for (const p of G.pickups) list.push({ y: p.y, f: () => { if (p.t < 7 || Math.floor(G.t * 8) % 2) drawSprite('ui', 'heart_full', 0, sx(p.x), sy(p.y + 4)); } });
  list.sort((a, c) => a.y - c.y); for (const it of list) it.f();
  for (const bm of G.beams) {
    const anim = bm.t > 1.0 ? 'fire' : 'warn'; if (anim === 'warn' && Math.floor(bm.t * 10) % 2) continue;
    for (let ty = 1; ty < G.map.h - 1; ty++) drawSprite('beam', anim, bm.t, sx(bm.col * TS + 8), sy(ty * TS + 16));
  }
  for (const s of G.shots) drawSprite(s.kind, 'idle', s.t, sx(s.x), sy(s.y + 4));
  for (const f of G.fx) {
    if (f.kind === 'poof') { if (f.t < 0.5) drawSprite('poof', 'idle', 0, sx(f.x), sy(f.y), { frame: Math.floor(f.t / 0.1) }); }
    else if (f.kind === 'spark') { if (f.t < 0.3) drawSprite('spark', 'idle', 0, sx(f.x), sy(f.y + 4), { frame: Math.floor(f.t / 0.1) }); }
    else if (f.kind === 'flashring' && f.t < 0.6) { const r = Math.round(4 + f.t * 40); ctx.strokeStyle = 'rgba(190,240,255,' + (1 - f.t / 0.6).toFixed(2) + ')'; ctx.lineWidth = 1; ctx.strokeRect(sx(f.x) - r + 0.5, sy(f.y) - r + 0.5, r * 2, r * 2); }
  }
  if (G.pipo && hasFlag('pipo_joined') && !G.pipo.hidden) drawSprite('pipo', 'idle', G.pipo.t, sx(G.pipo.x), sy(G.pipo.y + 4));
  if (isDark()) drawDarkness();
  if (bossOver) drawBoss(b);
  for (const e of G.ents) if (e.emote && active(e)) drawEmote(e, sx(e.x), sy(e.y - 10));
  if (G.hero.emote) drawEmote(G.hero, sx(G.hero.x), sy(G.hero.y - 10));
  if (G.pipo && G.pipo.emote) drawEmote(G.pipo, sx(G.pipo.x), sy(G.pipo.y - 4));
}
function drawBoss(b) {
  if (!b.visible) return;
  const anim = b.dying ? 'death' : b.anim;
  if (b.invT > 0 && Math.floor(G.t * 24) % 2) return;
  drawSprite('vesper_boss', anim, b.at, sx(b.x), sy(b.y + 8), { alpha: b.alpha, once: anim === 'death' || anim === 'teleport' });
}
function isDark() { return G.map.dark || G.darkOverride; }

// darkness: banded light with dither only at band edges
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
let darkImg = null, darkLv = null, darkCanvas = null;
function drawDarkness() {
  if (!darkImg) { darkCanvas = document.createElement('canvas'); darkCanvas.width = W; darkCanvas.height = H; darkImg = darkCanvas.getContext('2d').createImageData(W, H); darkLv = new Float32Array(W * H); }
  darkLv.fill(0);
  const lights = [];
  const fl = Math.floor(G.t * 8) % 2;
  const h = G.hero;
  lights.push([h.x, h.y - 4, (S.inv.ember_blue ? 62 : S.inv.lantern ? 48 : 24) + fl]);
  if (G.pipo && hasFlag('pipo_joined')) lights.push([G.pipo.x, G.pipo.y, 16]);
  for (const e of G.ents) {
    if (!active(e)) continue;
    if (e.type === 'brazier' && e.lit) lights.push([e.x, e.y - 4, 46 + fl]);
    else if (e.type === 'save') lights.push([e.x, e.y - 4, 30]);
    else if (e.type === 'item' && /^ember|heart/.test(e.def.item)) lights.push([e.x, e.y, 24]);
    else if (e.type === 'orb' && e.on) lights.push([e.x, e.y - 4, 26]);
    else if (e.type === 'decor' && e.def.sprite === 'lighthouse_lens') lights.push([e.x, e.y - 8, 28]);
  }
  for (const s of G.shots) lights.push([s.x, s.y, s.friendly ? 26 : 14]);
  for (const f of G.fx) if (f.kind === 'glow' && f.t < 0.6) lights.push([f.x, f.y - 4, 70 * (1 - f.t / 0.6) + 20]);
  for (const bm of G.beams) if (bm.t > 1.0) for (let ty = 1; ty < G.map.h - 1; ty += 2) lights.push([bm.col * TS + 8, ty * TS + 8, 22]);
  // glowing tiles in view
  const x0 = Math.max(0, Math.floor(CX / TS)), y0 = Math.max(0, Math.floor(CY / TS)), x1 = Math.min(G.map.w - 1, Math.floor((CX + W) / TS)), y1 = Math.min(G.map.h - 1, Math.floor((CY + H) / TS));
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (G.map.rows[ty][tx] === 'l') lights.push([tx * TS + 8, ty * TS + 8, 18]);
  for (const [lx, ly, r] of lights) {
    const cx = lx - CX, cy = ly - CY;
    const ax = Math.max(0, Math.floor(cx - r)), bx = Math.min(W - 1, Math.ceil(cx + r)), ay = Math.max(0, Math.floor(cy - r)), by = Math.min(H - 1, Math.ceil(cy + r));
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const d = Math.hypot(x - cx, y - cy); if (d >= r) continue;
      const v = 1 - d / r; const i = y * W + x; if (v > darkLv[i]) darkLv[i] = v;
    }
  }
  const A = [238, 185, 110, 0]; const px = darkImg.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; const b = BAYER[(y & 3) * 4 + (x & 3)];
    let lv = Math.floor(darkLv[i] * 3.6 + (b - 0.5) * 0.45); lv = lv < 0 ? 0 : lv > 3 ? 3 : lv;
    const o = i * 4; px[o] = 8; px[o + 1] = 6; px[o + 2] = 22; px[o + 3] = A[lv];
  }
  darkCanvas.getContext('2d').putImageData(darkImg, 0, 0);
  ctx.drawImage(darkCanvas, 0, 0);
}

function uiIcon(name, x, y) { drawSprite('ui', name, 0, x + 4, y + 8); }
function drawHUD() {
  const h = G.hero, n = S.hearts;
  for (let i = 0; i < n; i++) { const v = h.hp - i * 2; uiIcon(v >= 2 ? 'heart_full' : v === 1 ? 'heart_half' : 'heart_empty', 4 + (i % 10) * 9, 4 + Math.floor(i / 10) * 9); }
  let x = W - 12;
  for (const em of ['ember_gold', 'ember_blue', 'ember_green']) { if (S.inv[em]) { uiIcon(em, x, 4); x -= 10; } }
  if (S.inv.potion) { x -= 12; uiIcon('potion', x, 4); drawTextShadow('' + S.inv.potion, x + 9, 4, 'white'); x -= 8; }
  const dg = G.map.dungeon;
  if (dg && (S.keys[dg] || 0) > 0) { x -= 14; uiIcon('key', x, 4); drawTextShadow('' + S.keys[dg], x + 9, 4, 'white'); }
  const b = G.boss;
  if (b && b.active) {
    const bw = 120, bx = (W - bw) / 2, by = 168; const fill = Math.round((bw - 2) * (b.hp / b.maxHp) * (G.bossBar || 0));
    drawTextShadow('VESPER', bx, by - 10, 'red');
    ctx.fillStyle = '#14102a'; ctx.fillRect(bx - 1, by - 1, bw + 2, 7); ctx.fillStyle = '#3a2350'; ctx.fillRect(bx, by, bw, 5);
    ctx.fillStyle = '#c03a6a'; ctx.fillRect(bx + 1, by + 1, fill, 3); ctx.fillStyle = '#ff7aa0'; ctx.fillRect(bx + 1, by + 1, fill, 1);
  }
  if (G.toast) { const a = G.toast.t < 3.5; if (a) { const w = textW(G.toast.text) + 10; panel((W - w) / 2, 20, w, 14); drawText(G.toast.text, (W - w) / 2 + 5, 23, 'yellow'); } }
}
function drawBanner() {
  const bn = G.banner; if (!bn) return;
  const t = bn.t, dur = bn.dur; const a = t < 0.4 ? t / 0.4 : t > dur - 0.6 ? Math.max(0, (dur - t) / 0.6) : 1;
  ctx.globalAlpha = a;
  if (bn.small) { const w = textW(bn.text) + 20; ctx.fillStyle = 'rgba(10,8,24,0.75)'; ctx.fillRect((W - w) / 2, 26, w, 16); drawTextCenter(bn.text, 30, 'yellow'); }
  else { ctx.fillStyle = 'rgba(10,8,24,0.7)'; ctx.fillRect(0, 60, W, 50); drawTextCenter(bn.text, 68, 'yellow', 2); if (bn.sub) drawTextCenter(bn.sub, 92, 'white'); }
  ctx.globalAlpha = 1;
}
function drawOverlays() {
  if (G.flashT > 0) { ctx.fillStyle = 'rgba(255,255,240,' + Math.min(1, G.flashT * 3).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
  if (G.fade > 0) { ctx.fillStyle = 'rgba(6,4,14,' + G.fade.toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
}

// ---------- menus ----------
function openPause() { G.mode = 'pause'; G.pauseSel = 0; AU.sfx('menu_select'); clearPressed(); }
function pauseOptions() { return ['Continuar', 'Som: ' + (AU.isMuted() ? 'desligado' : 'ligado'), 'Voltar ao título']; }
function updatePause() {
  const n = 3;
  if (consume('up')) { G.pauseSel = (G.pauseSel + n - 1) % n; AU.sfx('menu_move'); }
  if (consume('down')) { G.pauseSel = (G.pauseSel + 1) % n; AU.sfx('menu_move'); }
  if (consume('start')) { G.mode = 'play'; clearPressed(); return; }
  if (consume('a')) {
    AU.sfx('menu_select');
    if (G.pauseSel === 0) { G.mode = 'play'; clearPressed(); }
    else if (G.pauseSel === 1) AU.toggleMute();
    else { S.hp = G.hero.hp; writeSave(); toTitle(); }
  }
}
function drawPause() {
  ctx.fillStyle = 'rgba(8,6,20,0.82)'; ctx.fillRect(0, 0, W, H);
  drawTextCenter('PAUSA', 10, 'yellow', 2);
  panel(10, 32, 190, 140);
  drawText('Inventário', 18, 38, 'yellow');
  const items = ['sword', 'lantern', 'ember_green', 'ember_blue', 'ember_gold', 'potion'];
  let y = 52;
  for (const it of items) {
    if (!(S.inv[it] > 0)) continue;
    const ic = { sword: 'sword', lantern: 'lantern', potion: 'potion' }[it] || it;
    uiIcon(ic, 18, y); drawText(itemName(it) + (it === 'potion' ? ' x' + S.inv.potion : ''), 30, y, 'white'); y += 12;
  }
  if (y === 52) drawText('(vazio)', 18, y, 'gray');
  drawText('Corações: ' + S.hearts, 18, 150, 'white');
  const dg = G.map.dungeon; if (dg) drawText('Chaves: ' + (S.keys[dg] || 0), 110, 150, 'white');
  panel(206, 32, 104, 64);
  pauseOptions().forEach((o, i) => drawText((i === G.pauseSel ? '>' : ' ') + o, 210, 40 + i * 14, i === G.pauseSel ? 'yellow' : 'white'));
  panel(206, 100, 104, 72);
  ['Setas: mover', 'Z: atacar/falar', 'X: lanterna', 'C: poção', 'Enter: pausa', 'M: mudo'].forEach((l, i) => drawText(l, 211, 105 + i * 11, 'gray'));
}
function toTitle() { G.mode = 'title'; G.titleSel = 0; G.script = null; G.dialog = null; G.fade = 0; G.fadeTarget = 0; G.transition = null; AU.playMusic('title'); clearPressed(); }
function titleOptions() { return readSave() && readSave().started ? ['Continuar', 'Novo jogo'] : ['Novo jogo']; }
function updateTitle() {
  const opts = titleOptions();
  if (G.t - (G.unlockT || 0) < 0.25) { clearPressed(); return; }
  if (consume('up')) { G.titleSel = (G.titleSel + opts.length - 1) % opts.length; AU.sfx('menu_move'); }
  if (consume('down')) { G.titleSel = (G.titleSel + 1) % opts.length; AU.sfx('menu_move'); }
  if (consume('a') || consume('start')) {
    AU.sfx('menu_select');
    if (opts[G.titleSel] === 'Continuar') continueGame(); else newGame();
  }
}
function drawTitle() {
  const im = ART.images && IMG[ART.images.title];
  if (im) ctx.drawImage(im, 0, 0, W, H); else { ctx.fillStyle = '#0b0a14'; ctx.fillRect(0, 0, W, H); }
  drawTextCenter('A CHAMA DE LUMEN', 22, 'yellow', 2);
  drawTextCenter('uma aventura em Vila Orvalho', 44, 'white');
  const opts = titleOptions();
  const w = 110, x = (W - w) / 2, y = 118; panel(x, y, w, opts.length * 14 + 8);
  opts.forEach((o, i) => drawText((i === G.titleSel ? '> ' : '  ') + o, x + 12, y + 6 + i * 14, i === G.titleSel ? 'yellow' : 'white'));
  if (!audioReady && Math.floor(G.t * 2) % 2) drawTextCenter('Pressione Z para começar', 164, 'gray');
}
function newGame() {
  S = newSave(); G.hero = makeHero(); G.hero.hp = maxHp(); G.pipo = { x: 0, y: 0, t: 0, hidden: false, emote: null }; G.lastAreaName = null;
  const st = STORY.START || {};
  G.mode = 'play'; G.fade = 1; G.fadeTarget = 0; G.fadeSpeed = 1.2;
  loadMap(S.map, S.x, S.y, S.dir, { noEnter: !!st.script });
  if (st.script) runScript(st.script);
}
function continueGame() {
  S = readSave() || newSave(); G.hero = makeHero(); G.hero.hp = maxHp(); G.pipo = { x: 0, y: 0, t: 0, hidden: false, emote: null }; G.lastAreaName = null;
  G.mode = 'play'; G.fade = 1; G.fadeTarget = 0; G.fadeSpeed = 1.5;
  loadMap(S.map, S.x, S.y, S.dir);
}
function gameOver() {
  G.mode = 'gameover'; G.goT = 0; G.goSel = 0; G.script = null; G.dialog = null; AU.playMusic('gameover'); clearPressed();
}
function updateGameOver(dt) {
  G.goT += dt; if (G.goT < 1.2) return;
  if (consume('up') || consume('down')) { G.goSel = 1 - G.goSel; AU.sfx('menu_move'); }
  if (consume('a') || consume('start')) { AU.sfx('menu_select'); if (G.goSel === 0) continueGame(); else toTitle(); }
}
function drawGameOver() {
  ctx.fillStyle = 'rgba(6,4,14,' + Math.min(0.9, G.goT).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H);
  if (G.goT < 0.8) return;
  drawTextCenter('A chama se apagou...', 60, 'red', 2);
  drawTextCenter('Mas Pipo ainda brilha. Tente de novo!', 84, 'white');
  ['Continuar', 'Voltar ao título'].forEach((o, i) => drawTextCenter((i === G.goSel ? '> ' : '  ') + o + '  ', 112 + i * 14, i === G.goSel ? 'yellow' : 'white'));
}
function startCredits() {
  S.flags.completed = true; writeSave();
  G.script = null; G.dialog = null; G.mode = 'credits'; G.credits = { t: 0, lines: STORY.CREDITS || ['Fim'] }; G.fade = 0; G.fadeTarget = 0;
  AU.playMusic('ending'); clearPressed();
}
function updateCredits(dt) {
  const c = G.credits; c.t += dt * (keys.a ? 4 : 1);
  const endY = H + c.lines.length * 14 - c.t * 12;
  if (endY < 40 && consume('start')) toTitle();
  if (endY < -10 && (consume('a') || consume('start'))) toTitle();
}
function drawCredits() {
  const c = G.credits; const im = ART.images && IMG[ART.images.ending];
  if (im) ctx.drawImage(im, 0, 0, W, H); else { ctx.fillStyle = '#20140c'; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = 'rgba(8,6,20,0.45)'; ctx.fillRect(0, 0, W, H);
  const y0 = H - c.t * 12; let last = 0;
  c.lines.forEach((l, i) => { const y = y0 + i * 14; last = y; if (y > -10 && y < H) drawTextCenter(l, y, i === 0 ? 'yellow' : 'white'); });
  if (last < 40) { drawTextCenter('FIM', 70, 'yellow', 2); drawTextCenter('Obrigado por jogar!', 96, 'white'); if (Math.floor(G.t * 2) % 2) drawTextCenter('Pressione Z', 150, 'gray'); }
}

// ---------- main loop ----------
function update(dt) {
  G.t += dt;
  if (G.flashT > 0) G.flashT -= dt; if (G.shakeT > 0) G.shakeT -= dt; if (G.msgCooldown > 0) G.msgCooldown -= dt;
  if (G.fade !== G.fadeTarget) { const s = G.fadeSpeed * dt; G.fade = G.fade < G.fadeTarget ? Math.min(G.fadeTarget, G.fade + s) : Math.max(G.fadeTarget, G.fade - s); }
  if (consume('mute')) AU.toggleMute();
  if (G.mode === 'title') { updateTitle(); return; }
  if (G.mode === 'pause') { updatePause(); return; }
  if (G.mode === 'gameover') { updateGameOver(dt); return; }
  if (G.mode === 'credits') { updateCredits(dt); return; }
  if (G.mode !== 'play') return;
  if (G.banner) { G.banner.t += dt; if (G.banner.t > G.banner.dur) G.banner = null; }
  if (G.toast) { G.toast.t += dt; if (G.toast.t > 3.5) G.toast = null; }
  if (G.transition) {
    const tr = G.transition;
    if (tr.phase === 'out' && G.fade >= 1) { loadMap(tr.to, tr.tx, tr.ty, tr.dir); tr.phase = 'in'; G.fadeTarget = 0; G.fadeSpeed = 5; }
    else if (tr.phase === 'in' && G.fade <= 0) G.transition = null;
    if (G.transition) { updateCamera(dt); return; }
  }
  updatePipo(dt);
  if (G.hero.emote) { G.hero.emote.t += dt; if (G.hero.emote.t > 1.0) G.hero.emote = null; }
  if (G.dialog) { updateDialog(dt); updateNpcs(dt, false); updateCamera(dt); return; }
  if (G.script) { stepScript(dt); updateNpcs(dt, false); updatePuzzles(dt); updateCamera(dt); G.hero.t += dt; return; }
  updateHero(dt);
  if (G.mode !== 'play') return;
  for (const e of G.ents) if (e.type === 'enemy' && active(e)) updateEnemy(e, dt);
  updateBoss(dt);
  updateShots(dt);
  updatePuzzles(dt);
  updateNpcs(dt, true);
  updateCamera(dt);
}
function render() {
  ctx.imageSmoothingEnabled = false;
  if (G.mode === 'loading') { ctx.fillStyle = '#0b0a14'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#cfc6e8'; ctx.font = '8px monospace'; ctx.fillText('Carregando...', 130, 90); return; }
  if (G.mode === 'title') { drawTitle(); drawOverlays(); return; }
  if (G.mode === 'credits') { drawCredits(); return; }
  const sh = G.shakeT > 0 ? 2 : 0;
  CX = Math.round(G.cam.x + (sh ? rnd(-sh, sh) : 0)); CY = Math.round(G.cam.y + (sh ? rnd(-sh, sh) : 0));
  drawWorld();
  drawHUD();
  drawBanner();
  drawDialog();
  drawOverlays();
  if (G.mode === 'pause') drawPause();
  if (G.mode === 'gameover') drawGameOver();
}
let last = 0, acc = 0;
function frame(ts) {
  const now = ts / 1000; let dt = last ? now - last : 0; last = now; if (dt > 0.25) dt = 0.25;
  acc += dt; const STEP = 1 / 60; let n = 0;
  while (acc >= STEP && n < 5) { update(STEP); acc -= STEP; n++; }
  if (n === 5) acc = 0;
  render();
  requestAnimationFrame(frame);
}
// audio helpers: remember current music to start it after the first user gesture
(function wrapAudio() {
  const pm = AU.playMusic.bind(AU);
  AU.playMusic = function (id, o) { if (id !== 'fanfare' && id !== 'gameover') G.curMusic = id; try { pm(id, o); } catch (e) { console.warn(e); } };
  const sf = AU.sfx.bind(AU); AU.sfx = function (id) { try { sf(id); } catch (e) { console.warn(e); } };
  const sm = AU.stopMusic.bind(AU); AU.stopMusic = function (f) { G.curMusic = null; try { sm(f); } catch (e) { console.warn(e); } };
})();
const _unlock = audioUnlock;
audioUnlock = function () { const first = !audioReady; _unlock(); if (first) { G.unlockT = G.t; if (G.mode === 'title') AU.playMusic('title'); else if (G.curMusic) AU.playMusic(G.curMusic); } };

// debug/test hooks
window.LUMEN = { G, get S() { return S; }, loadMap, runScript, giveItem, newGame, continueGame, MAPS, STORY };

// keep progress across republishes of the hosted page
try { const hot = window.claude && window.claude.hot; if (hot) { hot.snapshot(() => ({ save: S })); if (hot.ready) hot.ready(d => { if (d && d.save && d.save.map && MAPS[d.save.map] && !readSave()) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(d.save)); } catch (e) {} } }); } } catch (e) {}

loadAll().then(() => { G.hero = makeHero(); G.pipo = { x: 0, y: 0, t: 0, hidden: false, emote: null }; toTitle(); });
requestAnimationFrame(frame);
})();
