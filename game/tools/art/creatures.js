'use strict';
// Inimigos e Pipo.
const L = require('./lib');
const { makeHumanoid } = require('./humanoid');

const E16 = '................';
function rows(list, n) { const r = list.slice(); while (r.length < (n || 16)) r.push(E16.slice(0, list[0].length)); return r; }

// sombreamento de volume (domo) com luz de cima-esquerda, em faixas
function domeShade(img, M, ramp, cx, cy, rx, ry, bw) {
  const lx = cx - rx * 0.45, ly = cy - ry * 0.5;
  const R = Math.max(rx, ry) * 1.75;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    if (!L.mget(M, x, y)) continue;
    const d = Math.hypot((x + 0.5 - lx) / (rx / Math.max(rx, ry)), (y + 0.5 - ly) / (ry / Math.max(rx, ry)));
    img.set(x, y, L.band(1 - d / R, ramp, x, y, bw));
  }
}

// ---------------- SLIME ----------------
function slimeFrame(rx, ry, lift) {
  const img = new L.Img(16, 16);
  const by = 14 - lift, cx = 8, cy = by - ry + 1;
  const M = L.mask(16, 16);
  L.mEllipse(M, cx, cy + ry * 0.25, rx, ry);
  for (let y = by + 1; y < 16; y++) for (let x = 0; x < 16; x++) L.mset(M, x, y, 0);
  L.mSmooth(M);
  domeShade(img, M, ['teal1', 'teal2', 'teal3', 'teal4'], cx, cy + ry * 0.25, rx, ry, 0.1);
  // base mais escura (contato com o chão)
  for (let x = 0; x < 16; x++) if (L.mget(M, x, by) && img.name(x, by) !== 'teal1') img.set(x, by, 'teal2');
  // olhos
  const ey = Math.round(cy + ry * 0.25 - 0.5);
  img.set(cx - 2, ey, 'ink1'); img.set(cx - 2, ey + 1, 'ink1');
  img.set(cx + 1, ey, 'ink1'); img.set(cx + 1, ey + 1, 'ink1');
  // brilho
  const hx = Math.round(cx - rx * 0.55), hy = Math.round(cy - ry * 0.35 + 1);
  img.set(hx, hy, 'teal5'); img.set(hx + 1, hy - 1, 'teal5');
  let o = L.outline(img);
  if (lift > 0) { // sombra no chão
    for (let x = cx - 3; x <= cx + 2; x++) if (!o.opaque(x, 15)) o.set(x, 15, 'ink2');
  }
  return o;
}
function buildSlime() {
  return {
    idle: [slimeFrame(6, 5.5, 0), slimeFrame(6.5, 5, 0)],
    hop: [slimeFrame(7, 4.5, 0), slimeFrame(5, 6.5, 2), slimeFrame(5.5, 6, 4), slimeFrame(6, 5.5, 1)],
  };
}

// ---------------- MORCEGO ----------------
const BAT_MAP = { B: 'ink3', b: 'ink2', d: 'ink1', W: 'pur1', w: 'pur2', R: 'red3', f: 'st4' };
const BAT = {
  up: rows([E16,
    '.w............w.',
    '.Ww..........wW.',
    '.WWw........wWW.',
    '..WWw.B..B.wWW..',
    '..WWWwBBBBwWWW..',
    '...WWbRbbRbWW...',
    '....WbbbbbbW....',
    '.....bfbbfb.....',
    '......bbbb......',
    '.......dd.......']),
  mid: rows([E16, E16, E16, E16,
    '......B..B......',
    '......BBBB......',
    '.wwwwbRbbRbwwww.',
    'wWWWWbbbbbbWWWWw',
    '.WWW.bfbbfb.WWW.',
    '..W...bbbb...W..',
    '.......dd.......']),
  down: rows([E16, E16, E16, E16, E16,
    '......B..B......',
    '......BBBB......',
    '.....bRbbRb.....',
    '....wbbbbbbw....',
    '...wWbfbbfbWw...',
    '..wWW.bbbb.WWw..',
    '.wWWW..dd..WWWw.',
    '.WWW........WWW.',
    '.W............W.']),
};
function buildBat() {
  const f = (k, dy) => L.outline(L.shift(L.fromRows(BAT[k], BAT_MAP, 'bat.' + k), 0, dy));
  return { fly: [f('up', 1), f('mid', 0), f('down', -1), f('mid', 0)] };
}

// ---------------- CARANGUEJO ----------------
function crabFrame(legPhase, clawDy) {
  const img = new L.Img(16, 16);
  const ramp = ['red1', 'red2', 'red3', 'org'];
  // pernas (3 de cada lado), alternando
  for (let i = 0; i < 3; i++) {
    const up = (i + legPhase) % 2 === 0 ? 0 : 1;
    const y = 10 + i;
    L.line(img, 4, y, 2, y + 1 + up, 'red1');
    L.line(img, 11, y, 13, y + 1 + up, 'red1');
  }
  // braços e garras
  for (const side of [-1, 1]) {
    const cx = side < 0 ? 3 : 13, cy = 5 + clawDy;
    L.line(img, side < 0 ? 4 : 11, 9, side < 0 ? 3 : 12, cy + 2, 'red2');
    const C = L.mask(16, 16);
    L.mEllipse(C, cx, cy, 2, 2);
    domeShade(img, C, ramp, cx, cy, 2, 2, 0.1);
    // abertura da pinça (para cima, entre os dedos)
    img.set(side < 0 ? 3 : 12, cy - 2, null);
    img.set(side < 0 ? 3 : 12, cy - 1, 'red1');
  }
  // corpo
  const M = L.mask(16, 16);
  L.mEllipse(M, 8, 10.5, 4.8, 3.2);
  domeShade(img, M, ramp, 8, 10.5, 4.8, 3.2, 0.12);
  // olhos em hastes
  for (const ex of [6, 9]) { img.set(ex, 7, 'red2'); img.set(ex, 6, 'wht'); img.set(ex, 5, 'ink1'); }
  img.set(7, 12, 'red1'); img.set(8, 12, 'red1');
  return L.outline(img);
}
function buildCrab() {
  return { walk: [crabFrame(0, 0), crabFrame(1, 1), crabFrame(0, 1), crabFrame(1, 0)] };
}

// ---------------- ESCARAVELHO ----------------
function scarabFrame(legPhase, charge) {
  const img = new L.Img(16, 16);
  // pernas
  for (let i = 0; i < 3; i++) {
    const y = 5 + i * 3;
    const k = (i + legPhase) % 2 ? 1 : -1;
    L.line(img, 3, y, 1, y + k, 'ink2');
    L.line(img, 12, y, 14, y + k, 'ink2');
  }
  // cabeça e mandíbulas (para baixo)
  img.rect(6, 12, 4, 2, 'brn1');
  img.set(6, 12, 'brn2');
  const open = charge ? 1 : 0;
  img.set(5 - open, 14, 'brn2'); img.set(5 - open, 13, 'brn2');
  img.set(10 + open, 14, 'brn2'); img.set(10 + open, 13, 'brn2');
  img.set(7, 13, charge ? 'red3' : 'yel'); img.set(8, 13, charge ? 'red3' : 'yel');
  // carapaça
  const M = L.mask(16, 16);
  L.mEllipse(M, 8, 7.5, 5, 5.2);
  const ramp = charge ? ['brn2', 'brn3', 'red3', 'org', 'yel'] : ['brn2', 'brn3', 'brn4', 'sand1', 'sand2'];
  domeShade(img, M, ramp, 8, 7.5, 5, 5.2, 0.1);
  // sutura central (e abertura quando investe)
  for (let y = 3; y <= 12; y++) if (L.mget(M, 7, y)) {
    img.set(7, y, charge ? 'ink1' : 'brn2');
    if (charge && y > 4) img.set(8, y, 'teal3');
  }
  // linha do pronoto
  for (let x = 4; x <= 11; x++) if (L.mget(M, x, 5)) img.set(x, 5, 'brn2');
  img.set(7, 5, 'brn2');
  const o = L.outline(img);
  if (charge) { // linhas de poeira atrás (em cima)
    o.set(5, 0, 'st3'); o.set(5, 1, 'st3'); o.set(10, 0, 'st3'); o.set(10, 1, 'st3');
  }
  return o;
}
function buildScarab() {
  return {
    walk: [scarabFrame(0, false), scarabFrame(1, false)],
    charge: [scarabFrame(0, true), scarabFrame(1, true)],
  };
}

// ---------------- FOGO-FÁTUO ----------------
function wispFrame(t, dy, shoot) {
  const img = new L.Img(16, 16);
  const ramp = ['blu1', 'blu2', 'blu3', 'wht'];
  const cx = 8, cy = 10 + dy, r = shoot ? 4.6 : 4.2;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const px = x + 0.5, py = y + 0.5;
    let v;
    if (py >= cy) v = 1 - Math.hypot(px - cx, py - cy) / r;
    else {
      // chama afinando para cima, ponta balança com t
      const h = (cy - py) / (cy - 1);
      const sway = Math.sin(t * Math.PI / 2 + h * 2.2) * 1.4 * h;
      const wdt = r * (1 - h) * (1 - h * 0.15);
      v = 1 - Math.abs(px - cx - sway) / Math.max(0.01, wdt);
      v = Math.min(v, 1 - h * 1.02);
    }
    if (v <= 0) continue;
    const core = 1 - Math.hypot(px - cx + 0.6, py - cy + 0.6) / (r * 1.1);
    img.set(x, y, L.band(Math.max(0.12, core * 0.85 + v * 0.35), ramp, x, y, 0.1));
  }
  const M = L.mask(16, 16);
  img.forEach((x, y, v) => { if (v >= 0) L.mset(M, x, y, 1); });
  L.mSmooth(M);
  img.forEach((x, y, v) => { if (v >= 0 && !L.mget(M, x, y)) img.set(x, y, null); });
  // olhos
  const ey = Math.round(cy - 1);
  img.set(cx - 2, ey, 'ink1'); img.set(cx + 1, ey, 'ink1');
  img.set(cx - 2, ey + 1, 'ink1'); img.set(cx + 1, ey + 1, 'ink1');
  if (shoot) { img.set(cx - 1, ey + 3, 'ink1'); img.set(cx, ey + 3, 'ink1'); }
  return L.outline(img, { colors: { dark: 'ink1', light: 'blu1' } });
}
function buildWisp() {
  return {
    float: [wispFrame(0, 0), wispFrame(1, -1), wispFrame(2, -1), wispFrame(3, 0)],
    shoot: [wispFrame(0, 0, true), wispFrame(2, 0, true)],
  };
}

// ---------------- CAVALEIRO DE SOMBRA ----------------
const SHADE = {
  name: 'shade',
  map: { h: 'st1', a: 'ink3', A: 'ink2', X: 'ink1', y: 'yel', p: 'pur2', P: 'pur1', c: 'pur3' },
  legTop: 12,
  legs: {
    down: [{ x: 5, w: 2, c: 'ink2', foot: 'ink3' }, { x: 9, w: 2, c: 'ink1', foot: 'ink2' }],
    up: [{ x: 5, w: 2, c: 'ink2', foot: 'ink3' }, { x: 9, w: 2, c: 'ink1', foot: 'ink2' }],
    side: { near: { c: 'ink2', foot: 'ink3' }, far: { c: 'ink1', foot: 'ink2' }, x: 7 },
  },
  down: rows([
    E16,
    '.......hX.......',
    '.....hhaAX......',
    '....haAAAAAX....',
    '....haAAAAAX....',
    '....aXyXXyXX....',
    '....aAAAAAAX....',
    '.....XAAAAX.....',
    '..hhaXcppPXAXX..',
    '..haAXpPPPXAAX..',
    '...aXApPPPAXX...',
    '...XAApPPPAAX...',
    '....AAXPPXAX....']),
  up: rows([
    E16,
    '.......hX.......',
    '.....hhaAX......',
    '....haAAAAAX....',
    '....haAAAAAX....',
    '....aAAAAAAX....',
    '....aAAAAAAX....',
    '.....XAAAAX.....',
    '..hhacppppPAXX..',
    '..haAcpppPPAAX..',
    '...aXcpppPPXX...',
    '...XAcppPPPAX...',
    '....AcpPPPPX....']),
  right: rows([
    E16,
    '......hX........',
    '.....haAX.......',
    '....haAAAAX.....',
    '....haAAAAAX....',
    '....aAAAXyXX....',
    '....aAAAAAAX....',
    '.....XAAAAX.....',
    '...hcpaAAXX.....',
    '...cpPaAAAX.....',
    '...cpPXAAX......',
    '...cpPAAAX......',
    '...cPPAAXX......']),
};
function buildShade() {
  const h = makeHumanoid(SHADE);
  return {
    idle_down: h.idle_down, walk_down: h.walk_down, walk_up: h.walk_up, walk_right: h.walk_right,
  };
}

// ---------------- PIPO (8x8) ----------------
const PIPO_MAP = { b: 'blu3', B: 'st4', g: 'grn4', y: 'grn5', Y: 'yel', W: 'wht', e: 'ink2', G: 'grn3' };
const PIPO = [
  ['........', '.b....b.', '.bb..bb.', '..gyyg..', '.gyWWyg.', '.geWWeg.', '..gyyg..', '........'],
  ['........', '........', 'bb....bb', '.bgyygb.', '.gyWWyg.', '.geWWeg.', '..gyyg..', '........'],
  ['........', '.b....b.', '.bb..bb.', '..yYYy..', 'GyYWWYyG', '.yeWWey.', '..yYYy..', '...GG...'],
  ['........', '........', 'bb....bb', '.bgyygb.', '.gyWWyg.', '.geWWeg.', '..gyyg..', '........'],
];
function buildPipo() {
  return { idle: PIPO.map((r, i) => L.outline(L.fromRows(r, PIPO_MAP, 'pipo' + i), { colors: { dark: 'grn1', light: null }, skip: ['grn3'] })) };
}

module.exports = { buildSlime, buildBat, buildCrab, buildScarab, buildWisp, buildShade, buildPipo, domeShade };
