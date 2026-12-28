'use strict';
// Objetos, projéteis, efeitos e ícones de interface.
const L = require('./lib');
const { domeShade } = require('./creatures');

const FIRE = ['red1', 'red2', 'red3', 'org', 'yel', 'wht'];

// chama: base larga e calma, ponta fina que balança (t = fase 0..3 de um ciclo de 4)
function flame(img, cx, baseY, h, w, t, ramp, opts) {
  opts = opts || {};
  ramp = ramp || FIRE;
  for (let y = Math.floor(baseY - h); y <= baseY + 1; y++) for (let x = Math.floor(cx - w - 2); x <= cx + w + 2; x++) {
    const px = x + 0.5, py = y + 0.5;
    const hy = (baseY + 0.5 - py) / h; // 0 na base, 1 na ponta
    if (hy < -0.25 || hy > 1) continue;
    const sway = Math.sin((t / 4) * Math.PI * 2 + hy * 2.6) * (opts.sway || 1.2) * Math.max(0, hy);
    const lick = 1 + 0.18 * Math.sin((t / 4) * Math.PI * 2 * 2 + hy * 5);
    let wd = w * (hy < 0 ? Math.sqrt(1 - (hy / 0.25) ** 2) : (1 - hy) ** 0.8) * lick;
    const dx = Math.abs(px - cx - sway);
    if (dx > wd) continue;
    const v = (1 - dx / Math.max(0.5, wd)) * 0.55 + (1 - Math.abs(hy - 0.15)) * 0.45;
    img.set(x, y, L.band(Math.min(0.999, v * (opts.hot || 1)), ramp, x, y, 0.1));
  }
}
function cleanMask(img) {
  const M = L.mask(img.w, img.h);
  img.forEach((x, y, v) => { if (v >= 0) L.mset(M, x, y, 1); });
  L.mSmooth(M);
  img.forEach((x, y, v) => { if (v >= 0 && !L.mget(M, x, y)) img.set(x, y, null); });
  return img;
}

// ---------------- BAÚ ----------------
const CHEST_MAP = { w: 'brn4', W: 'brn3', D: 'brn2', d: 'brn1', B: 'sand1', b: 'brn4', Y: 'yel', k: 'ink1', K: 'brn0' };
const CHEST_FRONT = [
  '.BWWWWDWWDWWWWb.',
  '.WWWWWDkYDWWWWD.',
  '.wWWWWDYYDWWWWD.',
  '.wWWWWDWWDWWWWD.',
  '.BDDDDDDDDDDDDb.',
];
function buildChest() {
  const closed = L.fromRows([
    '................',
    '................',
    '................',
    '...wwwwwwwwww...',
    '..wWWWWBBWWWWD..',
    '.wWWWWWBBWWWWWD.',
    '.wWWWWWBBWWWWWD.',
    '.BBBBBBBBBBBBBb.',
    '.DDDDDDYYDDDDDd.',
    ...CHEST_FRONT,
    '................',
    '................',
  ], CHEST_MAP, 'chest.closed');
  const open = L.fromRows([
    '................',
    '................',
    '...dDDDDDDDDd...',
    '..dDDDDDDDDDDd..',
    '..BDDDDDDDDDDb..',
    '..BBBBBBBBBBBb..',
    '.DKKKKKKKKKKKKD.',
    '.DKKYKKKKKKYKKD.',
    '.BBBBBBBBBBBBBb.',
    ...CHEST_FRONT,
    '................',
    '................',
  ], CHEST_MAP, 'chest.open');
  return { closed: [L.outline(closed)], open: [L.outline(open)] };
}

// ---------------- BLOCO EMPURRÁVEL ----------------
function buildBlock() {
  const img = new L.Img(16, 16);
  img.rect(1, 1, 14, 10, 'st2');           // topo
  img.rect(1, 1, 14, 1, 'st3'); img.rect(1, 1, 1, 10, 'st3');
  img.rect(14, 2, 1, 9, 'st1');
  img.rect(1, 11, 14, 4, 'st1');           // face da frente
  img.rect(1, 14, 14, 1, 'ink3');
  img.rect(14, 11, 1, 4, 'ink3');
  // runa entalhada no topo (losango) e juntas na frente
  L.polyline(img, [[8, 3], [11, 6], [8, 9], [5, 6], [8, 3]], 'st1');
  img.set(8, 6, 'st3');
  for (const x of [5, 10]) img.set(x, 12, 'ink3'), img.set(x, 13, 'ink3');
  return { idle: [L.outline(img, { allDark: true })] };
}

// ---------------- PLACA DE PRESSÃO ----------------
function buildPlate() {
  const up = new L.Img(16, 16, null);
  up.rect(2, 3, 12, 9, 'st2');
  up.rect(2, 3, 12, 1, 'st3'); up.rect(2, 3, 1, 9, 'st3');
  up.rect(2, 12, 12, 2, 'ink3'); up.rect(13, 4, 1, 8, 'st1');
  up.rect(5, 6, 6, 3, 'st1'); up.rect(6, 7, 4, 1, 'st3');
  const down = new L.Img(16, 16, null);
  down.rect(2, 4, 12, 10, 'st1');
  down.rect(2, 4, 12, 1, 'ink3'); down.rect(2, 4, 1, 10, 'ink3');
  down.rect(5, 7, 6, 4, 'ink3'); down.rect(6, 8, 4, 2, 'teal4'); down.rect(7, 8, 2, 1, 'teal5');
  return { up: [L.outline(up, { allDark: true })], down: [L.outline(down, { allDark: true })] };
}

// ---------------- BRASEIRO ----------------
function brazierBase(img) {
  // pé
  img.rect(7, 11, 2, 3, 'ink3'); img.set(7, 11, 'st1');
  img.rect(5, 13, 6, 2, 'ink3'); img.rect(5, 13, 6, 1, 'st1');
  // tigela
  const M = L.mask(16, 16);
  L.mEllipse(M, 8, 8, 5, 3.2);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) L.mset(M, x, y, 0);
  domeShade(img, M, ['ink2', 'ink3', 'st1', 'st2'], 8, 8, 5, 3.2, 0.1);
  img.rect(3, 7, 10, 1, 'st2'); img.set(3, 7, 'st3'); img.set(12, 7, 'st1');
}
function buildBrazier() {
  const unlit = new L.Img(16, 16);
  brazierBase(unlit);
  unlit.rect(5, 6, 6, 1, 'ink1'); unlit.set(6, 6, 'brn1'); unlit.set(9, 6, 'brn1');
  const lit = [0, 1, 2, 3].map((t) => {
    const img = new L.Img(16, 16);
    flame(img, 8, 6, 7 + (t % 2), 3.2, t);
    cleanMask(img);
    brazierBase(img);
    img.rect(5, 7, 6, 1, 'org'); img.set(4, 7, 'st2');
    return L.outline(img);
  });
  return { unlit: [L.outline(unlit)], lit };
}

// ---------------- ESPINHEIRO ----------------
const BRAMBLE_MAP = { V: 'brn2', v: 'brn3', d: 'brn1', g: 'grn2', G: 'grn1', l: 'grn3', t: 'sand2' };
const BRAMBLE = [
  '................',
  '................',
  '.....t....t.....',
  '...lgV...dVg....',
  '..tgGdV.dVGgt...',
  '...GVvdVvdGlg...',
  '..lgdVvVVdvVGt..',
  '.tGVvdVdVvdVVG..',
  '..gVdvVGgVvdVdg.',
  '.lGdVVvdVdVvGVt.',
  '..tVvdVvVdVVdG..',
  '..gGVdVdvVdVGg..',
  '...GdVvVdVvdG...',
  '....dVd.dVd.....',
  '................',
  '................',
];
function buildBramble() {
  const base = L.fromRows(BRAMBLE, BRAMBLE_MAP, 'bramble');
  const idle = L.outline(base);
  const burnt = L.recolor(base, { brn2: 'brn1', brn3: 'brn2', grn2: 'brn1', grn1: 'brn0', grn3: 'brn2', sand2: 'red2' });
  const ash = L.recolor(base, { brn2: 'ink2', brn3: 'ink3', brn1: 'ink1', grn2: 'ink2', grn1: 'ink1', grn3: 'red2', sand2: 'org' });
  const frames = [];
  // 0: chamas pequenas na base
  let f = L.outline(base).clone();
  const f0 = new L.Img(16, 16); flame(f0, 5, 13, 4, 1.6, 0); flame(f0, 11, 13, 3, 1.4, 2); cleanMask(f0);
  L.blit(f, f0, 0, 0); frames.push(f);
  // 1: fogo toma o arbusto
  f = L.outline(burnt);
  const f1 = new L.Img(16, 16); flame(f1, 6, 13, 9, 3, 1); flame(f1, 11, 13, 7, 2.4, 3); cleanMask(f1);
  L.blit(f, L.outline(f1), 0, 0); frames.push(f);
  // 2: chama grande sobre o que restou
  f = L.outline(ash);
  const f2 = new L.Img(16, 16); flame(f2, 8, 13, 12, 4.5, 2); cleanMask(f2);
  L.blit(f, L.outline(f2), 0, 0); frames.push(f);
  // 3: cinzas e brasas no chão
  f = new L.Img(16, 16);
  f.rect(4, 12, 8, 2, 'ink2'); f.rect(5, 11, 6, 1, 'ink3'); f.set(6, 12, 'red2'); f.set(9, 12, 'org'); f.set(7, 11, 'red2');
  f.set(8, 7, 'org'); f.set(5, 9, 'red3'); f.set(11, 8, 'red3');
  frames.push(L.outline(f, { skip: ['org', 'red3'] }));
  return { idle: [idle], burn: frames };
}

// ---------------- PORTA TRANCADA ----------------
function buildDoor() {
  const img = new L.Img(16, 16, 'ink3');
  img.rect(0, 0, 16, 2, 'st1'); img.rect(0, 0, 2, 16, 'st1'); img.rect(14, 0, 2, 16, 'ink2');
  img.rect(0, 0, 16, 1, 'st2'); img.rect(0, 0, 1, 16, 'st2');
  img.rect(2, 2, 12, 14, 'brn2');
  for (const x of [2, 6, 10]) img.rect(x, 2, 1, 14, 'brn3');
  for (const x of [5, 9, 13]) img.rect(x, 2, 1, 14, 'brn1');
  for (const y of [4, 12]) { img.rect(2, y, 12, 1, 'ink2'); img.rect(2, y - 1, 12, 1, 'st1'); }
  // cadeado de latão
  img.rect(6, 7, 4, 4, 'sand1'); img.rect(6, 7, 4, 1, 'yel'); img.rect(9, 8, 1, 3, 'brn4');
  img.set(7, 6, 'st2'); img.set(8, 6, 'st2'); img.set(6, 6, null); img.set(6, 5, 'st2'); img.set(9, 5, 'st1');
  img.rect(7, 5, 2, 1, 'st2');
  img.set(7, 8, 'ink1'); img.set(7, 9, 'ink1');
  img.set(6, 5, 'st2'); img.set(6, 6, 'st2'); img.set(9, 6, 'st1');
  return { locked: [img] };
}

// ---------------- GRADE ----------------
function buildGate() {
  const img = new L.Img(16, 16);
  img.rect(0, 0, 16, 3, 'ink3'); img.rect(0, 0, 16, 1, 'st1'); img.rect(0, 2, 16, 1, 'ink2');
  for (const x of [1, 5, 9, 13]) {
    img.rect(x, 3, 2, 12, 'st1'); img.rect(x, 3, 1, 12, 'st2'); img.set(x + 1, 14, 'ink2');
    img.set(x, 15, 'st2'); img.set(x + 1, 15, 'st1');
  }
  for (const y of [6, 11]) { img.rect(1, y, 14, 1, 'st1'); img.rect(1, y + 1, 14, 1, 'ink2'); }
  for (const x of [1, 5, 9, 13]) { img.set(x, 6, 'st3'); }
  return { closed: [L.outline(img, { allDark: true })] };
}

// ---------------- SELO SOLAR ----------------
function sunDisk(img, glow, rays) {
  const cx = 8, cy = 8;
  // pedra do selo
  img.rect(1, 1, 14, 14, 'brn3'); img.rect(1, 1, 14, 1, 'brn4'); img.rect(1, 1, 1, 14, 'brn4');
  img.rect(1, 14, 14, 1, 'brn2'); img.rect(14, 1, 1, 14, 'brn2');
  img.rect(2, 2, 12, 12, 'brn2'); img.rect(3, 3, 10, 10, 'brn3');
  // raios
  const rc = glow ? 'yel' : 'sand1';
  const R = rays || 6;
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4;
    L.line(img, Math.round(cx - 0.5 + Math.cos(a) * 3.4), Math.round(cy - 0.5 + Math.sin(a) * 3.4),
      Math.round(cx - 0.5 + Math.cos(a) * R), Math.round(cy - 0.5 + Math.sin(a) * R), rc);
  }
  const M = L.mask(16, 16);
  L.mEllipse(M, cx, cy, 3.2, 3.2);
  domeShade(img, M, glow ? ['org', 'yel', 'wht'] : ['brn4', 'sand1', 'yel'], cx, cy, 3.2, 3.2, 0.1);
  img.set(7, 7, glow ? 'wht' : 'sand2');
}
function buildSeal() {
  const closed = new L.Img(16, 16); sunDisk(closed, false, 5);
  const open = [];
  let f = new L.Img(16, 16); sunDisk(f, true, 6); open.push(f);
  f = new L.Img(16, 16); sunDisk(f, true, 7);
  for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) f.set(x, y, 'yel');
  open.push(f);
  // racha ao meio, luz atravessa
  f = new L.Img(16, 16); sunDisk(f, true, 7);
  for (let y = 0; y < 16; y++) { f.set(7, y, 'wht'); f.set(8, y, 'yel'); }
  open.push(f);
  // aberto: só restos dourados nas bordas
  f = new L.Img(16, 16);
  f.rect(1, 1, 4, 14, 'brn3'); f.rect(11, 1, 4, 14, 'brn3');
  f.rect(1, 1, 4, 1, 'brn4'); f.rect(11, 1, 4, 1, 'brn4'); f.rect(1, 14, 4, 1, 'brn2'); f.rect(11, 14, 4, 1, 'brn2');
  f.rect(4, 2, 1, 12, 'sand1'); f.rect(11, 2, 1, 12, 'yel');
  open.push(f);
  return { closed: [L.outline(closed, { allDark: true })], open: open.map((o) => L.outline(o, { allDark: true })) };
}

// ---------------- CRISTAL DE SALVAR ----------------
function crystalFrame(t) {
  const img = new L.Img(16, 16);
  const bob = [0, -1, -1, 0][t];
  const top = 1 + bob, mid = 6 + bob, bot = 12 + bob;
  // losango facetado: faces da esquerda claras, da direita escuras
  const poly = [[8, top], [12.5, mid], [8, bot + 0.5], [3.5, mid]];
  const M = L.mask(16, 16); L.mPoly(M, poly);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (!L.mget(M, x, y)) continue;
    const left = x < 8, upper = y < mid;
    let c = left ? (upper ? 'teal5' : 'teal4') : (upper ? 'teal3' : 'teal2');
    if (x === 8 || x === 7 && !upper) c = upper ? 'teal4' : 'teal3';
    img.set(x, y, c);
  }
  // brilho que percorre a face
  const sx = [5, 6, 7, 6][t], sy = mid - 2 + [0, 1, 0, -1][t];
  img.set(sx, sy, 'wht');
  if (t === 2) { img.set(sx, sy - 1, 'wht'); }
  const o = L.outline(img);
  // sombra no chão
  for (let x = 5; x <= 10; x++) o.set(x, 15, t === 1 || t === 2 ? (x > 5 && x < 10 ? 'ink2' : null) : 'ink2');
  // faísca orbitando
  const sp = [[2, 3], [13, 4], [13, 10], [2, 9]][t];
  o.set(sp[0], sp[1], 'teal5');
  return o;
}
function buildSaveCrystal() { return { idle: [0, 1, 2, 3].map(crystalFrame) }; }

// ---------------- CORAÇÃO (CONTÊINER) ----------------
function heartShape(img, cx, cy, s, ramp) {
  const M = L.mask(img.w, img.h);
  L.mEllipse(M, cx - s * 0.5, cy - s * 0.15, s * 0.58, s * 0.55);
  L.mEllipse(M, cx + s * 0.5, cy - s * 0.15, s * 0.58, s * 0.55);
  L.mPoly(M, [[cx - s * 1.05, cy], [cx + s * 1.05, cy], [cx, cy + s * 1.1]]);
  L.mSmooth(M);
  domeShade(img, M, ramp, cx - s * 0.3, cy - s * 0.2, s * 1.1, s * 1.1, 0.1);
  return M;
}
function buildHeartContainer() {
  const fr = (t) => {
    const img = new L.Img(16, 16);
    heartShape(img, 8, 7, 5.6, ['red1', 'red2', 'red3', 'org']);
    img.set(4, 5, 'wht'); img.set(5, 4, 'wht');
    if (t === 1) { img.set(10, 3, 'wht'); img.set(11, 9, 'yel'); }
    const o = L.outline(img);
    if (t === 1) { o.set(13, 2, 'yel'); o.set(14, 1, 'wht'); o.set(12, 1, 'yel'); o.set(14, 3, 'yel'); o.set(13, 1, null); }
    return o;
  };
  return { idle: [fr(0), fr(1)] };
}

// ---------------- BRASAS ----------------
const EMBER_RAMPS = {
  green: ['grn1', 'grn2', 'grn3', 'grn4', 'grn5', 'wht'],
  blue: ['ink3', 'blu1', 'blu2', 'blu3', 'wht'],
  gold: ['brn2', 'red3', 'org', 'yel', 'wht'],
};
function emberFrame(ramp, t) {
  const img = new L.Img(16, 16);
  const bob = [0, -1, -1, 0][t];
  // língua de fogo em cima de um núcleo redondo
  flame(img, 8, 9 + bob, 8, 2.6, t, ramp, { sway: 1.1 });
  const M = L.mask(16, 16); L.mEllipse(M, 8, 10 + bob, 3.6, 3.6);
  domeShade(img, M, ramp.slice(1), 8, 10 + bob, 3.6, 3.6, 0.1);
  img.set(7, 9 + bob, 'wht'); img.set(7, 10 + bob, 'wht'); img.set(8, 9 + bob, 'wht');
  cleanMask(img);
  const o = L.outline(img, { colors: { dark: ramp[0], light: ramp[0] } });
  const sp = [[3, 9], [4, 4], [12, 5], [12, 10]][t];
  o.set(sp[0], sp[1] + bob, ramp[ramp.length - 2]);
  return o;
}
function buildEmbers() {
  const out = {};
  for (const k of ['green', 'blue', 'gold']) out['ember_' + k] = { idle: [0, 1, 2, 3].map((t) => emberFrame(EMBER_RAMPS[k], t)) };
  return out;
}

// ---------------- CHAVE, POÇÃO, PLACA ----------------
function buildKey() {
  const img = L.fromRows([
    '................',
    '................',
    '................',
    '................',
    '..YYyy..........',
    '.Yy..yb.........',
    '.Y....bYYyyyybb.',
    '.y....bbbbbbbbb.',
    '.yb..bb.....b.b.',
    '..bbbb......b...',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { Y: 'yel', y: 'sand1', b: 'brn4' }, 'key');
  return { idle: [L.outline(img)] };
}
function buildPotion() {
  const img = L.fromRows([
    '................',
    '................',
    '......bbBb......',
    '......dbbd......',
    '.......gg.......',
    '.......wg.......',
    '.....gwggg......',
    '....grRRRRg.....',
    '...gwrRRRRRg....',
    '...grrRRRRXg....',
    '...grRRRRRXg....',
    '...gRRRRRXXg....',
    '....gRRXXXg.....',
    '.....ggggg......',
    '................',
    '................',
  ], { b: 'brn3', B: 'brn4', d: 'brn2', g: 'st3', w: 'wht', r: 'red3', R: 'red2', X: 'red1' }, 'potion');
  return { idle: [L.outline(img, { colors: { dark: 'ink2', light: 'ink3' } })] };
}
function buildSign() {
  const img = L.fromRows([
    '................',
    '................',
    '..wwwwwwwwwwww..',
    '..wWWWWWWWWWWD..',
    '..wWddWdddWWWD..',
    '..wWWWWWWWWWWD..',
    '..wDDDDDDDDDDD..',
    '..wWWWWWWWWWWD..',
    '..wWdddWddWWWD..',
    '..DDDDDDDDDDDD..',
    '.......vD.......',
    '.......vD.......',
    '.......vD.......',
    '.......vD.......',
    '......GvDG......',
    '................',
  ], { w: 'brn4', W: 'brn3', D: 'brn2', d: 'brn1', v: 'brn3', G: 'grn3' }, 'sign');
  return { idle: [L.outline(img)] };
}

// ---------------- ORBE ----------------
function orbFrame(on, t) {
  const img = new L.Img(16, 16);
  // pedestal
  img.rect(5, 11, 6, 1, 'st2'); img.rect(6, 12, 4, 2, 'st1'); img.rect(4, 14, 8, 1, 'ink3');
  img.set(5, 11, 'st3'); img.set(6, 12, 'st2');
  const M = L.mask(16, 16); L.mEllipse(M, 8, 7, 4.2, 4.2);
  domeShade(img, M, on ? ['blu1', 'blu2', 'blu3', 'wht'] : ['ink2', 'ink3', 'st1', 'st2'], 8, 7, 4.2, 4.2, 0.1);
  img.set(6, 5, on ? 'wht' : 'st3');
  const o = L.outline(img, { allDark: true });
  if (on) {
    const pts = t ? [[8, 0], [1, 7], [14, 7], [3, 2], [12, 2]] : [[8, 1], [2, 7], [13, 7], [2, 1], [13, 1]];
    for (const [x, y] of pts) if (!o.opaque(x, y)) o.set(x, y, 'blu3');
  }
  return o;
}
function buildOrb() { return { off: [orbFrame(false)], on: [orbFrame(true, 0), orbFrame(true, 1)] }; }

// ---------------- LENTE DO FAROL (32x32) ----------------
function lensFrame(t) {
  const img = new L.Img(32, 32);
  // base e tampa de latão
  img.rect(7, 27, 18, 3, 'brn3'); img.rect(7, 27, 18, 1, 'sand1'); img.rect(7, 29, 18, 1, 'brn2');
  img.rect(9, 2, 14, 2, 'brn3'); img.rect(9, 2, 14, 1, 'sand1');
  img.rect(13, 0, 6, 2, 'brn2'); img.rect(13, 0, 6, 1, 'brn4');
  // corpo de vidro em anéis (prismas)
  const M = L.mask(32, 32);
  L.mPoly(M, [[9, 4], [23, 4], [26, 10], [26, 21], [23, 27], [9, 27], [6, 21], [6, 10]]);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (!L.mget(M, x, y)) continue;
    const ring = Math.floor((y - 4) / 3);
    const col = (x - 6) / 20; // 0..1
    // faixa brilhante que gira (desloca na horizontal a cada quadro)
    const shine = (col * 4 + t) % 4;
    let c = ring % 2 ? 'teal3' : 'teal4';
    if (shine < 0.7) c = ring % 2 ? 'teal5' : 'st4';
    if (col > 0.82) c = ring % 2 ? 'teal2' : 'teal3';
    if ((y - 4) % 3 === 2) c = 'teal2';
    img.set(x, y, c);
  }
  // olho central (painel de touro) com a chama
  const C = L.mask(32, 32); L.mEllipse(C, 16, 15.5, 5.5, 6);
  domeShade(img, C, ['org', 'yel', 'wht'], 16, 15.5, 5.5, 6, 0.1);
  L.polyline(img, [[16, 10], [21, 15], [16, 21], [11, 15], [16, 10]], 'sand1');
  img.rect(15, 14, 2, 3, 'wht');
  const o = L.outline(img, { colors: { dark: 'ink1', light: 'ink2' } });
  // reflexos que giram ao redor
  const g = [[4, 8], [27, 12], [27, 20], [4, 22]][t];
  o.set(g[0], g[1], 'wht');
  return o;
}
function buildLens() { return { idle: [0, 1, 2, 3].map(lensFrame) }; }

// ---------------- PROJÉTEIS 8x8 ----------------
function buildShadowOrb() {
  const fr = (t) => {
    const img = new L.Img(8, 8);
    const M = L.mask(8, 8); L.mEllipse(M, 4, 4, 3.2, 3.2);
    domeShade(img, M, ['ink0', 'ink1', 'pur1', 'pur2'], 4, 4, 3.2, 3.2, 0.1);
    const sw = t ? [[2, 2], [5, 5], [5, 2]] : [[2, 5], [5, 2], [2, 2]];
    img.set(sw[0][0], sw[0][1], 'pur3'); img.set(sw[1][0], sw[1][1], 'pur2');
    return L.outline(img, { colors: { dark: 'pur1', light: 'pur2' } });
  };
  return { idle: [fr(0), fr(1)] };
}
function buildLightBolt() {
  const a = L.fromRows(['...o....', '...y....', '..yWy...', 'oyWWWyo.', '..yWy...', '...y....', '...o....', '........'],
    { o: 'org', y: 'yel', W: 'wht' }, 'bolt0');
  const b = L.fromRows(['........', '.o...o..', '..yWy...', '..WWW...', '..yWy...', '.o...o..', '........', '........'],
    { o: 'org', y: 'yel', W: 'wht' }, 'bolt1');
  return { idle: [a, b] };
}

// ---------------- EFEITOS ----------------
// arco de golpe: centro (cx,cy), raio r, ângulos em graus, espessura th, intensidade 0..1
function arc(img, cx, cy, r, a0, a1, th, fade) {
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    const d = Math.hypot(dx, dy);
    let a = Math.atan2(dy, dx) * 180 / Math.PI;
    if (a < a0 - 180) a += 360;
    if (a < a0 || a > a1) continue;
    const u = (a - a0) / (a1 - a0); // 0..1 ao longo do arco
    const w = th * Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
    const k = d - r;
    if (k > 0.6 || k < -w) continue;
    if (fade && ((x + y) & 1)) continue;
    img.set(x, y, k > -1.3 ? 'wht' : 'blu3');
  }
}
function buildSlash() {
  const mk = (cx, cy, base, frames) => frames.map(([s, e, th, fade]) => {
    const img = new L.Img(16, 16); arc(img, cx, cy, 8.5, base + s, base + e, th, fade); return img;
  });
  const seq = [[-80, -10, 2.2, false], [-80, 80, 3.2, false], [10, 80, 2.2, true]];
  return {
    slash_right: mk(2, 8, 0, seq),
    slash_down: mk(8, 2, 90, seq),
    slash_up: mk(8, 14, -90, seq.map(([s, e, th, f]) => [-e, -s, th, f])),
  };
}
function buildPoof() {
  const P = [
    [[8, 9, 2.5]],
    [[6, 9, 3], [10, 8, 3], [8, 11, 2.5]],
    [[5, 8, 3.5], [11, 8, 3.5], [8, 11, 3.5], [8, 5, 3]],
    [[4, 7, 3.5], [12, 7, 3.5], [8, 12, 3.2], [8, 4, 3]],
    [[3, 6, 2.2], [13, 6, 2.2], [8, 13, 2], [8, 3, 2]],
  ];
  return {
    idle: P.map((blobs, i) => {
      const img = new L.Img(16, 16);
      for (const [cx, cy, r] of blobs) {
        const M = L.mask(16, 16); L.mEllipse(M, cx, cy, r, r * 0.9);
        domeShade(img, M, ['st1', 'st2', 'st3', 'st4'], cx, cy, r, r, 0.1);
      }
      if (i >= 2) { // buracos que crescem: a fumaça se desfaz
        const hole = L.mask(16, 16); L.mEllipse(hole, 8, 8, i === 2 ? 1.5 : i === 3 ? 3 : 4.5, i === 2 ? 1.5 : i === 3 ? 3 : 4.5);
        img.forEach((x, y) => { if (L.mget(hole, x, y)) img.set(x, y, null); });
      }
      if (i === 4) img.forEach((x, y, v) => { if (v >= 0 && (x + y) & 1) img.set(x, y, null); });
      return i < 4 ? L.outline(img, { colors: { dark: 'ink3', light: 'st1' } }) : img;
    }),
  };
}
function buildSpark() {
  const m = { W: 'wht', y: 'yel', o: 'org' };
  return {
    idle: [
      L.fromRows(['........', '........', '...y....', '..yWy...', '...y....', '........', '........', '........'], m, 's0'),
      L.fromRows(['...y....', '...W....', '.o.W.o..', 'yWWWWWy.', '.o.W.o..', '...W....', '...y....', '........'], m, 's1'),
      L.fromRows(['o.....o.', '........', '...y....', '..y.y...', '...y....', '........', 'o.....o.', '........'], m, 's2'),
    ],
  };
}
function buildBeam() {
  const warn = [0, 1].map((t) => {
    const img = new L.Img(16, 16);
    for (let y = 0; y < 16; y++) {
      const on = ((y + t * 2) % 4) < 2;
      if (on) { img.set(7, y, 'pur3'); img.set(8, y, 'pur2'); }
      if ((y + t * 2) % 8 === 0) { img.set(3, y, 'pur2'); img.set(12, y, 'pur2'); }
    }
    return img;
  });
  const fire = [0, 1, 2].map((t) => {
    const img = new L.Img(16, 16);
    for (let y = 0; y < 16; y++) {
      const ph = 2 * Math.PI * (y + t * 5) / 16;
      const w = 5.2 + Math.sin(ph) * 0.9;
      for (let x = 0; x < 16; x++) {
        const d = Math.abs(x + 0.5 - 8);
        if (d > w) continue;
        const v = 1 - d / w;
        img.set(x, y, L.band(v, ['pur1', 'pur2', 'pur3', 'st4', 'wht'], x, y, 0.1));
      }
    }
    return img;
  });
  return { warn, fire };
}

// ---------------- ÍCONES 8x8 ----------------
function icon(rows, map) { return L.fromRows(rows, map, 'icon'); }
function buildUI() {
  const H = { d: 'brn0', w: 'wht', r: 'red3', R: 'red2', E: 'ink2', e: 'ink3' };
  const o = {};
  o.heart_full = icon(['........', '.dd.dd..', 'dwrdrRd.', 'drrRRRd.', '.drRRd..', '..dRd...', '...d....', '........'], H);
  o.heart_half = icon(['........', '.dd.dd..', 'dwrdeEd.', 'drrREEd.', '.drREd..', '..dRd...', '...d....', '........'], H);
  o.heart_empty = icon(['........', '.dd.dd..', 'deEdeEd.', 'dEEEEEd.', '.dEEEd..', '..dEd...', '...d....', '........'], H);
  const K = { Y: 'yel', y: 'sand1', b: 'brn4', d: 'brn0' };
  o.key = L.outline(icon(['........', '........', '.YYy....', '.Y.yyyy.', '.yyyb.b.', '........', '........', '........'], K), { allDark: true });
  const fl = (r) => ({ d: r[0], c: r[1], C: r[2], W: r[3] });
  const emb = ['...d....', '..dcd...', '.dcCcd..', '.dCWCd..', 'dcCWWCd.', 'dCWWWCd.', '.dCCCd..', '..ddd...'];
  o.ember_green = icon(emb, fl(['grn1', 'grn3', 'grn4', 'grn5']));
  o.ember_blue = icon(emb, fl(['ink1', 'blu1', 'blu2', 'blu3']));
  o.ember_gold = icon(emb, fl(['brn1', 'red3', 'org', 'yel']));
  o.potion = icon(['..dbd...', '..dgd...', '.dgwgd..', 'dgrRRgd.', 'dgRRRgd.', 'dgRRXgd.', '.dgggd..', '..ddd...'],
    { d: 'ink1', b: 'brn3', g: 'st3', w: 'wht', r: 'red3', R: 'red2', X: 'red1' });
  o.lantern = icon(['..ddd...', '.d.y.d..', '.dyyyd..', 'dbYWYbd.', 'dbYWYbd.', 'dbyYybd.', '.dbbbd..', '..ddd...'],
    { d: 'brn0', y: 'sand1', b: 'brn3', Y: 'yel', W: 'wht' });
  o.sword = icon(['......dd', '.....dwd', '....dwsd', '.d.dwsd.', '.dydsd..', '..dyd...', '.dbdyd..', '.dd..dd.'],
    { d: 'ink1', w: 'wht', s: 'st3', y: 'sand1', b: 'brn3' });
  return o;
}

module.exports = {
  buildChest, buildBlock, buildPlate, buildBrazier, buildBramble, buildDoor, buildGate, buildSeal,
  buildSaveCrystal, buildHeartContainer, buildEmbers, buildKey, buildPotion, buildSign, buildOrb, buildLens,
  buildShadowOrb, buildLightBolt, buildSlash, buildPoof, buildSpark, buildBeam, buildUI, flame, cleanMask, heartShape, FIRE,
};
