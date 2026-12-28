'use strict';
// Imagens 320x180: título (farol apagado no penhasco, à noite) e final (farol aceso ao amanhecer).
// Camadas de longe para perto; céu e mar em faixas com dither só nas fronteiras; luz vem da lua/sol à esquerda.
const L = require('./lib');

const W = 320, H = 180, HZ = 118; // linha do horizonte

// gerador pseudoaleatório determinístico (para posicionar estrelas e ondas, nunca para textura pixel a pixel)
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

const THEMES = {
  night: {
    sky: ['ink0', 'ink1', 'ink2', 'ink3', 'st1'], sea: ['ink0', 'ink1', 'ink2', 'teal1'],
    wave: 'teal2', waveHi: 'teal3', glint: ['st3', 'sand2'],
    rock: ['ink0', 'ink1', 'ink2', 'ink3'], rim: 'st1', grass: ['grn0', 'grn1'],
    wall: ['ink2', 'ink3'], roof: ['brn0', 'red1'], win: ['yel', 'org'],
    tower: { a: 'st2', aD: 'st1', b: 'red1', bD: 'brn1' }, glass: 'ink1', lit: false,
  },
  dawn: {
    sky: ['pur1', 'pur2', 'red2', 'red3', 'org', 'yel'], sea: ['brn1', 'brn2', 'brn3', 'org'],
    wave: 'brn4', waveHi: 'sand1', glint: ['yel', 'wht'],
    rock: ['brn0', 'brn1', 'brn2', 'brn3'], rim: 'org', grass: ['grn1', 'grn2'],
    wall: ['st3', 'st4'], roof: ['red1', 'red2'], win: ['sand2', 'yel'],
    tower: { a: 'st4', aD: 'st3', b: 'red2', bD: 'red1' }, glass: 'wht', lit: true,
  },
};

function sky(img, th) {
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    const v = Math.pow(y / HZ, 1.25);
    img.set(x, y, L.band(v, th.sky, x, y, 0.05));
  }
}
function halo(img, cx, cy, rings) {
  // anéis concêntricos em torno da lua/sol, com dither só na borda de cada anel
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    for (let i = rings.length - 1; i >= 0; i--) {
      const [r, c] = rings[i];
      if (d < r - 1 || (d < r && (x + y) % 2 === 0)) { img.set(x, y, c); break; }
    }
  }
}
function disc(img, cx, cy, r, ramp, clipY) {
  const M = L.mask(W, H); L.mEllipse(M, cx, cy, r, r);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!L.mget(M, x, y) || (clipY !== undefined && y >= clipY)) continue;
    const v = 1 - Math.hypot(x + 0.5 - (cx - r * 0.35), y + 0.5 - (cy - r * 0.35)) / (r * 1.7);
    img.set(x, y, L.band(v, ramp, x, y, 0.08));
  }
}
function stars(img) {
  const R = rng(7);
  for (let i = 0; i < 110; i++) {
    const x = Math.floor(R() * W), y = Math.floor(Math.pow(R(), 1.6) * (HZ - 20));
    if (Math.hypot(x - 64, y - 36) < 26) continue;
    const big = R() < 0.1;
    if (img.name(x, y) !== 'ink0' && img.name(x, y) !== 'ink1' && img.name(x, y) !== 'ink2') continue;
    if (big) { img.set(x, y, 'wht'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) img.set(x + dx, y + dy, 'st2'); }
    else img.set(x, y, R() < 0.5 ? 'st2' : 'st3');
  }
}
function sea(img, th, gx) {
  for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) {
    const v = 1 - (y - HZ) / (H - HZ);
    img.set(x, y, L.band(Math.pow(v, 1.6), th.sea, x, y, 0.06));
  }
  // linhas de onda: mais curtas e próximas perto do horizonte (perspectiva)
  const R = rng(3);
  for (let y = HZ + 2; y < H; y += 2 + Math.floor((y - HZ) / 14)) {
    const len = 2 + Math.floor((y - HZ) / 8);
    for (let k = 0; k < 9 + (y - HZ) / 6; k++) {
      const x = Math.floor(R() * W);
      for (let i = 0; i < len; i++) img.set(x + i, y, y - HZ < 25 ? th.wave : th.waveHi);
    }
  }
  // reflexo da lua/sol em traços quebrados
  for (let y = HZ + 1; y < H; y += 2) {
    const w = 2 + Math.floor((y - HZ) / 10);
    const off = Math.round(Math.sin(y * 0.9) * 2);
    for (let i = -w; i <= w; i++) {
      if ((i * 3 + y) % 7 < 2) continue;
      img.set(gx + off + i, y, Math.abs(i) <= w * 0.3 && y < HZ + 40 ? th.glint[1] : th.glint[0]);
    }
  }
}
// penhasco: planalto alto à direita (farol) e terraço baixo (vila)
const CLIFF = [[134, 180], [138, 150], [146, 140], [160, 133], [200, 131], [222, 126], [236, 104], [246, 92], [262, 88], [320, 87], [320, 180]];
function cliff(img, th) {
  const M = L.mask(W, H); L.mPoly(M, CLIFF);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!L.mget(M, x, y)) continue;
    // estratos horizontais + leve escurecimento para baixo
    const v = 0.75 - (y - 88) / 140 - ((y % 9 === 0) ? 0.18 : 0);
    img.set(x, y, L.band(v, th.rock, x, y, 0.06));
  }
  // luz de borda do lado esquerdo (lua/sol)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!L.mget(M, x, y)) continue;
    if (!L.mget(M, x - 1, y) || !L.mget(M, x - 2, y)) img.set(x, y, th.rim);
  }
  // relva no topo
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    if (!L.mget(M, x, y)) continue;
    if (!L.mget(M, x, y - 1)) { img.set(x, y, th.grass[1]); img.set(x, y + 1, th.grass[0]); if (x % 7 === 0) img.set(x, y - 1, th.grass[0]); }
    if (!L.mget(M, x, y - 1)) break;
  }
  // fendas verticais (estrutura)
  for (const [x0, y0, x1, y1] of [[150, 145, 148, 170], [176, 136, 179, 160], [214, 133, 211, 176], [255, 96, 258, 130], [290, 92, 287, 140], [305, 120, 308, 175]])
    L.line(img, x0, y0, x1, y1, th.rock[0]);
}
function house(img, th, x, by, w, h, lit) {
  // parede
  img.rect(x, by - h, w, h, th.wall[0]); img.rect(x, by - h, 2, h, th.wall[1]);
  // telhado (triângulo)
  for (let k = 0; k <= Math.ceil(w / 2) + 1; k++) {
    const y = by - h - k;
    img.rect(x - 1 + k, y, w + 2 - 2 * k, 1, k === 0 ? th.roof[0] : th.roof[1]);
    img.set(x - 1 + k, y, th.roof[0]);
  }
  // janelas
  const cs = lit ? th.win : [th.wall[0], th.wall[0]];
  img.rect(x + 3, by - h + 2, 2, 2, cs[0]); img.set(x + 4, by - h + 3, cs[1]);
  if (w > 9) { img.rect(x + w - 4, by - h + 2, 2, 2, cs[0]); }
  img.rect(x + Math.floor(w / 2), by - 3, 2, 3, th.roof[0]);
}
function village(img, th) {
  house(img, th, 160, 133, 10, 6, true);
  house(img, th, 174, 132, 8, 5, false);
  house(img, th, 186, 132, 12, 7, true);
  house(img, th, 203, 131, 9, 6, true);
  house(img, th, 152, 140, 7, 4, false);
  // barcos na praia
  for (const [bx, by] of [[118, 142], [126, 146]]) { img.rect(bx, by, 7, 1, th.rock[2]); img.rect(bx + 1, by + 1, 5, 1, th.rock[1]); img.set(bx + 3, by - 3, th.rock[2]); img.set(bx + 3, by - 2, th.rock[2]); img.set(bx + 3, by - 1, th.rock[2]); }
}
function lighthouse(img, th) {
  const cx = 276, base = 88, top = 38;
  for (let y = top; y < base; y++) {
    const t = (y - top) / (base - top);
    const hw = 5 + t * 3.5;
    const stripe = Math.floor((y - top) / 8) % 2 === 0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const lit = x < cx - hw * 0.2;
      const c = stripe ? (lit ? th.tower.b : th.tower.bD) : (lit ? th.tower.a : th.tower.aD);
      img.set(x, y, x === Math.round(cx - hw) ? th.rock[0] : x === Math.round(cx + hw) ? th.rock[0] : c);
    }
  }
  // porta e janelinha
  img.rect(cx - 1, base - 6, 3, 6, th.rock[0]); img.rect(cx, 58, 2, 3, th.rock[0]);
  if (th.lit) img.rect(cx, 58, 2, 3, 'yel');
  // galeria
  img.rect(cx - 8, top - 2, 17, 2, th.rock[1]); img.rect(cx - 8, top - 2, 17, 1, th.rock[2]);
  for (let x = cx - 8; x <= cx + 8; x += 2) img.set(x, top - 3, th.rock[1]);
  img.rect(cx - 8, top - 4, 17, 1, th.rock[1]);
  // sala da lanterna
  img.rect(cx - 5, top - 13, 11, 9, th.glass);
  for (const x of [cx - 5, cx, cx + 5]) img.rect(x, top - 13, 1, 9, th.rock[1]);
  if (!th.lit) { img.set(cx + 2, top - 7, 'red1'); img.set(cx + 2, top - 6, 'red2'); } // a chama apagada: só uma brasa
  else { img.rect(cx - 3, top - 11, 7, 5, 'wht'); img.rect(cx - 2, top - 6, 5, 2, 'yel'); }
  // cúpula
  for (let k = 0; k < 5; k++) img.rect(cx - 6 + k, top - 14 - k, 13 - 2 * k, 1, k ? th.tower.bD : th.rock[0]);
  img.set(cx, top - 20, th.rock[1]); img.set(cx, top - 21, th.rock[1]);
}
function beams(img) {
  // dois fachos de luz estreitos: miolo chapado, dither só na borda do facho
  const ox = 276, oy = 30;
  for (const [dir, len] of [[-1, 170], [1, 44]]) {
    for (let x = 0; x < W; x++) {
      const dx = (x - ox) * dir;
      if (dx < 7 || dx > len) continue;
      const spread = 1.5 + dx * 0.045;
      const fade = dx > len * 0.7 ? (dx - len * 0.7) / (len * 0.3) : 0;
      for (let y = Math.floor(oy - spread); y <= Math.ceil(oy + spread); y++) {
        const k = Math.abs(y + 0.5 - oy) / spread;
        if (k > 1) continue;
        if (k < 0.45 && fade === 0) img.set(x, y, 'sand2');
        else if (k < 0.45 && (x + y) % 2 === 0) img.set(x, y, 'sand2');
        else if (fade === 0 && (x + y) % 2 === 0) img.set(x, y, 'yel');
      }
    }
  }
}
function seaRocks(img, th) {
  for (const [x, y, w, h] of [[22, 150, 18, 9], [48, 158, 10, 6], [96, 140, 12, 5]]) {
    const M = L.mask(W, H); L.mEllipse(M, x + w / 2, y + h, w / 2, h);
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (L.mget(M, xx, yy)) img.set(xx, yy, xx < x + w * 0.35 ? th.rock[2] : th.rock[1]);
    for (let xx = x - 1; xx <= x + w; xx += 2) img.set(xx, y + h, th.waveHi);
  }
}
function birds(img, c) {
  for (const [x, y] of [[120, 52], [132, 47], [141, 55], [210, 40]]) { img.set(x, y, c); img.set(x + 1, y + 1, c); img.set(x + 2, y, c); img.set(x - 1, y - 1, c); img.set(x + 3, y - 1, c); }
}
function clouds(img, list, top, bot) {
  for (const [x, y, w] of list) {
    img.rect(x, y, w, 2, top); img.rect(x + 4, y - 1, w - 10, 1, top); img.rect(x + 2, y + 2, w - 4, 1, bot);
  }
}

function buildTitle() {
  const th = THEMES.night;
  const img = new L.Img(W, H);
  sky(img, th);
  halo(img, 64, 36, [[24, 'ink2'], [17, 'ink3']]);
  stars(img);
  disc(img, 64, 36, 11, ['st2', 'st3', 'st4', 'sand2']);
  for (const [x, y] of [[60, 33], [61, 33], [67, 39], [62, 41]]) img.set(x, y, 'st2');
  clouds(img, [[150, 70, 40], [20, 92, 36], [230, 64, 30]], 'ink3', 'ink2');
  sea(img, th, 64);
  seaRocks(img, th);
  cliff(img, th);
  village(img, th);
  lighthouse(img, th);
  // Pipo: um pontinho de luz verde perto da vila
  img.set(214, 120, 'grn5'); img.set(213, 120, 'grn3'); img.set(215, 120, 'grn3'); img.set(214, 119, 'grn3'); img.set(214, 121, 'grn3');
  return img;
}
function buildEnding() {
  const th = THEMES.dawn;
  const img = new L.Img(W, H);
  sky(img, th);
  halo(img, 70, HZ, [[34, 'org'], [24, 'yel']]);
  disc(img, 70, HZ + 2, 13, ['org', 'yel', 'wht'], HZ);
  clouds(img, [[140, 60, 46], [20, 80, 40], [220, 50, 34], [100, 96, 30]], 'red3', 'pur2');
  birds(img, 'pur1');
  beams(img);
  sea(img, th, 70);
  seaRocks(img, th);
  cliff(img, th);
  village(img, th);
  lighthouse(img, th);
  return img;
}

module.exports = { buildTitle, buildEnding };
