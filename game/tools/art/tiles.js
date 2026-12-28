'use strict';
// Tiles 16x16 (opacos). Chão com baixo contraste; sólidos com mais contraste e sombra embaixo.
// Toda textura vem de estrutura (tufos, tábuas, tijolos, rachaduras), nunca de ruído aleatório.
const L = require('./lib');
const { domeShade } = require('./creatures');

const S = 16;
const tile = (c) => new L.Img(S, S, c);
const W = (v) => ((v % S) + S) % S; // envolve (tiles sem emenda)
function px(img, x, y, c) { img.set(W(x), W(y), c); }

// ---------- chão ----------
function tuft(img, x, y, c) { px(img, x, y, c); px(img, x + 2, y, c); px(img, x + 1, y + 1, c); }
function grass(v) {
  const t = tile('grn2');
  const sets = [
    [[2, 3], [10, 1], [6, 8], [13, 11], [1, 13]],
    [[4, 2], [12, 6], [2, 10], [9, 13]],
    [[7, 4], [11, 12]],
  ];
  for (const [x, y] of sets[v]) tuft(t, x, y, 'grn3');
  // pequenos pontos escuros na base dos tufos (sombra), só um passo abaixo
  for (const [x, y] of sets[v]) px(t, x + 1, y + 2, 'grn1');
  return t;
}
function flower(t, x, y, petal, center) {
  px(t, x, y - 1, petal); px(t, x - 1, y, petal); px(t, x + 1, y, petal); px(t, x, y + 1, petal);
  px(t, x, y, center); px(t, x + 1, y + 1, 'grn1');
}
function grassFlowers(v) {
  const t = grass(v === 0 ? 1 : 2);
  if (v === 0) { flower(t, 4, 5, 'st4', 'yel'); flower(t, 11, 11, 'red3', 'yel'); }
  else { flower(t, 11, 3, 'yel', 'org'); flower(t, 3, 10, 'st4', 'yel'); flower(t, 9, 13, 'st4', 'yel'); }
  return t;
}
function leaf(t, x, y, c, d) { px(t, x, y, c); px(t, x + 1, y, c); px(t, x + 1, y - 1, c); px(t, x, y + 1, d); }
function forestFloor(v) {
  const t = tile('grn1');
  const a = v ? [[3, 4], [11, 9], [6, 13]] : [[2, 2], [9, 5], [13, 12], [4, 11]];
  a.forEach(([x, y], i) => leaf(t, x, y, i % 2 ? 'brn1' : 'grn2', 'grn0'));
  // graveto
  if (v) L.line(t, 9, 2, 12, 3, 'brn1'); else L.line(t, 6, 8, 8, 9, 'brn1');
  return t;
}
function pebble(t, x, y, top, bot) { px(t, x, y, top); px(t, x + 1, y, top); px(t, x, y + 1, bot); px(t, x + 1, y + 1, bot); }
function path(v) {
  const t = tile('brn3');
  const a = v ? [[3, 3], [11, 7], [6, 12]] : [[10, 2], [2, 8], [12, 12], [7, 6]];
  for (const [x, y] of a) { px(t, x, y, 'brn4'); px(t, x + 1, y, 'brn4'); px(t, x, y + 1, 'brn2'); px(t, x + 1, y + 1, 'brn2'); }
  // marcas finas de terra
  if (v) { px(t, 13, 2, 'brn2'); px(t, 14, 2, 'brn2'); px(t, 1, 13, 'brn2'); px(t, 2, 13, 'brn2'); }
  else { px(t, 5, 13, 'brn2'); px(t, 6, 13, 'brn2'); }
  return t;
}
function sand(v) {
  const t = tile('sand1');
  for (const base of [4, 11]) for (let x = 0; x < S; x++) {
    const y = base + Math.round(Math.sin((x / S) * Math.PI * 2 + (v ? 2 : 0)) * 1);
    px(t, x, y, 'sand2'); px(t, x, y + 1, 'brn4');
  }
  if (v) { px(t, 6, 8, 'st4'); px(t, 7, 8, 'st4'); px(t, 7, 7, 'wht'); px(t, 6, 9, 'brn4'); px(t, 7, 9, 'brn4'); }
  return t;
}

// ---------- natureza sólida ----------
function treeTile(v) {
  const t = tile('grn2');
  // sombra no chão (embaixo)
  t.rect(0, 11, 16, 5, 'grn1');
  t.rect(2, 13, 12, 3, 'grn0');
  if (v < 2) {
    // tronco
    t.rect(6, 10, 4, 5, 'brn2'); t.rect(6, 10, 1, 5, 'brn3'); t.rect(9, 10, 1, 5, 'brn1');
    px(t, 5, 14, 'brn1'); px(t, 10, 14, 'brn1');
    // copa feita de tufos sobrepostos, cada um com luz de cima-esquerda
    const clumps = v === 0
      ? [[8, 9, 6, 3.4], [4.5, 7, 3.6, 3.4], [11.5, 7, 3.6, 3.4], [8, 4.5, 5, 4.2]]
      : [[8, 9.5, 6.4, 3], [4.2, 6.5, 3.6, 3.6], [11.8, 6.5, 3.6, 3.6], [6.5, 3.8, 3.6, 3.4], [10, 3.8, 3.4, 3.2]];
    const ramp = ['grn1', 'grn2', 'grn3', 'grn4'];
    const all = L.mask(S, S);
    for (const [cx, cy, rx, ry] of clumps) {
      const M = L.mask(S, S); L.mEllipse(M, cx, cy, rx, ry);
      domeShade(t, M, ramp, cx, cy, rx, ry, 0.1);
      L.mEllipse(all, cx, cy, rx, ry);
    }
    // contorno escuro só na borda de baixo/direita da copa
    const c = t.clone();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (L.mget(all, x, y)) continue;
      if (L.mget(all, x - 1, y) || L.mget(all, x, y - 1)) c.set(x, y, 'grn0');
    }
    // pontinhos de luz nas folhas (estrutura de folhagem)
    for (const [x, y] of v === 0 ? [[5, 4], [7, 2], [3, 7]] : [[5, 3], [3, 6], [9, 2]]) c.set(x, y, 'grn5');
    return c;
  }
  // pinheiro (camadas triangulares)
  t.rect(7, 12, 2, 3, 'brn2'); px(t, 7, 12, 'brn3');
  const layers = [[8, 1, 3, 5], [8, 4, 5, 8], [8, 7, 7, 12]];
  for (const [cx, top, hw, bot] of layers) {
    for (let y = top; y <= bot; y++) {
      const w = Math.round(hw * (y - top + 1) / (bot - top + 1));
      for (let x = cx - w; x < cx + w; x++) {
        let c = x < cx - w + 2 ? 'grn3' : x >= cx + w - 2 ? 'grn1' : 'grn2';
        if (y === bot) c = 'grn1';
        if (y === top && x === cx - 1) c = 'grn4';
        t.set(x, y, c);
      }
    }
    px(t, cx - Math.round(hw * 0.6), bot - 1, 'grn4');
  }
  return t;
}
function bush() {
  const t = tile('grn2');
  t.rect(2, 12, 12, 3, 'grn1');
  const ramp = ['grn1', 'grn2', 'grn3', 'grn4'];
  const parts = [[8, 9.5, 6, 3.6], [5, 7, 3.6, 3.4], [11, 7, 3.6, 3.4], [8, 5.5, 3.6, 3.2]];
  const all = L.mask(S, S);
  for (const [cx, cy, rx, ry] of parts) { const M = L.mask(S, S); L.mEllipse(M, cx, cy, rx, ry); domeShade(t, M, ramp, cx, cy, rx, ry, 0.1); L.mEllipse(all, cx, cy, rx, ry); }
  const c = t.clone();
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (L.mget(all, x, y)) continue;
    if (L.mget(all, x - 1, y) || L.mget(all, x, y - 1) || L.mget(all, x + 1, y) || L.mget(all, x, y + 1)) c.set(x, y, L.mget(all, x, y - 1) || L.mget(all, x - 1, y) ? 'grn0' : 'grn1');
  }
  c.set(5, 5, 'grn5'); c.set(9, 4, 'grn5'); c.set(4, 9, 'red3'); c.set(11, 9, 'red3'); c.set(8, 7, 'red3');
  return c;
}
function rock(v) {
  const t = tile('grn2');
  const ramp = ['ink3', 'st1', 'st2', 'st3'];
  const parts = v ? [[5.5, 9, 4, 3.6], [11.5, 10.5, 3.4, 3]] : [[8, 8.5, 6.2, 5.2]];
  for (const [cx, cy, rx, ry] of parts) {
    t.rect(Math.round(cx - rx + 1), Math.round(cy + ry - 1), Math.round(rx * 2), 2, 'grn1');
  }
  const all = L.mask(S, S);
  for (const [cx, cy, rx, ry] of parts) { const M = L.mask(S, S); L.mEllipse(M, cx, cy, rx, ry); domeShade(t, M, ramp, cx, cy, rx, ry, 0.1); L.mEllipse(all, cx, cy, rx, ry); }
  const c = t.clone();
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (L.mget(all, x, y)) continue;
    if (L.mget(all, x - 1, y) || L.mget(all, x, y - 1) || L.mget(all, x + 1, y) || L.mget(all, x, y + 1)) c.set(x, y, 'ink2');
  }
  // rachadura
  if (!v) { L.polyline(c, [[9, 4], [8, 6], [9, 8], [8, 10]], 'ink3'); c.set(5, 5, 'st4'); }
  else { L.polyline(c, [[6, 7], [5, 9]], 'ink3'); c.set(4, 7, 'st4'); c.set(10, 9, 'st4'); }
  return c;
}
function fence() {
  const t = grass(2);
  for (const y of [5, 10]) { t.rect(0, y, 16, 2, 'brn3'); t.rect(0, y, 16, 1, 'brn4'); t.rect(0, y + 2, 16, 1, 'grn1'); }
  for (const x of [3, 11]) {
    t.rect(x, 2, 3, 12, 'brn3'); t.rect(x, 2, 1, 12, 'brn4'); t.rect(x + 2, 2, 1, 12, 'brn2');
    t.rect(x, 1, 3, 1, 'brn2'); t.set(x, 1, 'brn4');
    t.rect(x, 14, 3, 1, 'brn1'); t.rect(x + 3, 13, 1, 2, 'grn1');
  }
  return t;
}

// ---------- água ----------
function water(f) {
  const t = tile('teal2');
  // ondulação de fundo (faixas escuras curvas, fixas)
  for (const base of [3, 11]) for (let x = 0; x < S; x++) {
    const y = base + Math.round(Math.sin((x / S) * Math.PI * 2) * 1.2);
    px(t, x, y, 'teal1');
  }
  // cristas de onda que crescem e encolhem
  const crest = [[2, 6], [10, 14]];
  const len = [[3, 2], [4, 3], [2, 4]][f];
  crest.forEach(([x, y], i) => {
    const n = len[i];
    const sx = x + (f === 2 ? 1 : 0) * (i ? -1 : 1);
    for (let k = 0; k < n; k++) px(t, sx + k, y, 'teal3');
    px(t, sx + 1, y - 1, n >= 3 ? 'teal4' : 'teal3');
  });
  // brilho
  const sp = [[13, 2], [6, 10], [9, 3]][f];
  px(t, sp[0], sp[1], 'teal4');
  return t;
}
function shallow(f) {
  const t = tile('teal3');
  // pedrinhas do fundo
  for (const [x, y] of [[3, 3], [12, 9]]) { px(t, x, y, 'teal4'); px(t, x + 1, y, 'teal4'); px(t, x, y + 1, 'teal2'); px(t, x + 1, y + 1, 'teal2'); }
  // reflexos ondulando
  for (const base of [6, 13]) {
    for (let x = 0; x < S; x++) {
      const y = base + Math.round(Math.sin(((x + f * 5) / S) * Math.PI * 2) * 1);
      if ((x + f) % 8 < 4) px(t, x, y, 'teal4');
    }
  }
  const sp = [[8, 2], [2, 10], [13, 4]][f];
  px(t, sp[0], sp[1], 'teal5');
  return t;
}
function bridge() {
  const t = tile('brn3');
  for (let y = 0; y < S; y += 4) {
    t.rect(0, y, 16, 1, 'brn4');
    t.rect(0, y + 3, 16, 1, 'brn1');
    const j = (y / 4) % 2 ? 4 : 11;
    t.set(j, y + 1, 'brn2'); t.set(j, y + 2, 'brn2');
    t.set(1, y + 1, 'brn1'); t.set(14, y + 1, 'brn1');
  }
  t.rect(0, 0, 1, 16, 'brn2'); t.rect(15, 0, 1, 16, 'brn1');
  return t;
}

// ---------- casas ----------
function houseWall(v) {
  const t = tile('st4');
  for (let y = 0; y < S; y += 4) {
    t.rect(0, y + 3, 16, 1, 'st3');
    const off = (y / 4) % 2 ? 0 : 8;
    t.set(W(off + 3), y, 'st3'); t.set(W(off + 3), y + 1, 'st3'); t.set(W(off + 3), y + 2, 'st3');
    t.set(W(off + 4), y, 'wht');
  }
  if (v) { t.rect(8, 4, 3, 3, 'st3'); t.set(8, 4, 'wht'); t.set(13, 9, 'st3'); t.set(14, 10, 'st3'); }
  return t;
}
function roof() {
  // telha colonial: canais verticais (convexo claro à esquerda, escuro à direita) e sobreposição a cada 8px
  const t = tile('red2');
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = x % 4;
    let c = k === 0 ? 'red3' : k === 3 ? 'red1' : 'red2';
    const yy = (y + (Math.floor(x / 4) % 2 ? 4 : 0)) % 8;
    if (yy === 7) c = k === 3 ? 'brn1' : 'red1';
    if (yy === 0 && k < 3) c = k === 0 ? 'org' : 'red3';
    t.set(x, y, c);
  }
  return t;
}
function houseWindow() {
  const t = houseWall(0);
  t.rect(3, 3, 10, 10, 'brn2'); t.rect(3, 3, 10, 1, 'brn3'); t.rect(3, 3, 1, 10, 'brn3');
  t.rect(4, 4, 8, 8, 'yel');
  t.rect(4, 8, 8, 4, 'org'); t.rect(4, 4, 3, 3, 'wht');
  t.rect(7, 4, 2, 8, 'brn2'); t.rect(4, 7, 8, 2, 'brn2');
  t.set(7, 4, 'brn3');
  t.rect(2, 13, 12, 2, 'st3'); t.rect(2, 13, 12, 1, 'wht'); t.rect(2, 15, 12, 1, 'st2');
  return t;
}
function houseDoor() {
  const t = houseWall(0);
  t.rect(3, 2, 10, 14, 'brn1');
  t.rect(4, 3, 8, 13, 'brn3');
  t.set(4, 3, 'brn1'); t.set(11, 3, 'brn1');
  for (const x of [6, 9]) t.rect(x, 4, 1, 12, 'brn2');
  t.rect(4, 4, 1, 12, 'brn4');
  t.rect(4, 9, 8, 1, 'brn2');
  t.set(10, 10, 'yel'); t.set(10, 11, 'sand1');
  t.rect(3, 15, 10, 1, 'brn0');
  return t;
}

// ---------- interiores ----------
function woodFloor(v) {
  const t = tile('brn3');
  for (let y = 0; y < S; y += 4) {
    t.rect(0, y + 3, 16, 1, 'brn2');
    const j = W((y / 4) % 2 ? 5 + v * 4 : 13 - v * 3);
    t.set(j, y, 'brn2'); t.set(j, y + 1, 'brn2'); t.set(j, y + 2, 'brn2');
    t.set(W(j + 1), y, 'brn4');
  }
  return t;
}
function woodWall() {
  const t = tile('brn2');
  for (const x of [0, 4, 8, 12]) { t.rect(x, 0, 1, 16, 'brn1'); t.rect(x + 1, 0, 1, 16, 'brn3'); }
  t.rect(0, 0, 16, 2, 'brn1'); t.rect(0, 1, 16, 1, 'brn0');
  t.rect(0, 13, 16, 3, 'brn1'); t.rect(0, 13, 16, 1, 'brn3'); t.rect(0, 15, 16, 1, 'brn0');
  return t;
}
function shelf(v) {
  const t = woodWall();
  for (const y of [7, 13]) { t.rect(0, y, 16, 1, 'brn4'); t.rect(0, y + 1, 16, 1, 'brn1'); }
  const books = v ? ['red2', 'blu2', 'sand1', 'grn3', 'red3', 'pur2'] : ['grn3', 'red2', 'red2', 'blu1', 'sand1'];
  let x = 1;
  books.forEach((c, i) => {
    const h = 4 + ((i * 3) % 2);
    t.rect(x, 7 - h, 2, h, c); t.set(x, 7 - h, 'st4');
    x += 2 + (i === 2 ? 1 : 0);
  });
  // potes na prateleira de baixo
  for (const [jx, c] of v ? [[2, 'teal4'], [9, 'sand1']] : [[3, 'red3'], [10, 'teal4']]) {
    t.rect(jx, 10, 4, 3, c); t.rect(jx + 1, 9, 2, 1, 'brn3'); t.set(jx, 10, 'wht'); t.rect(jx + 3, 10, 1, 3, 'ink3');
  }
  return t;
}
function carpet() {
  const t = tile('red1');
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.abs(W(x + 4) % 8 - 3.5) + Math.abs(W(y + 4) % 8 - 3.5);
    if (d > 5.5) t.set(x, y, 'red2');
  }
  for (const [x, y] of [[3, 3], [11, 11], [3, 11], [11, 3]]) t.set(x, y, 'yel');
  for (const [x, y] of [[7, 7]]) { t.set(x, y, 'sand1'); t.set(x + 1, y + 1, 'sand1'); }
  return t;
}

// ---------- gruta ----------
function caveFloor(v) {
  const t = tile('ink3');
  const a = v ? [[4, 4], [12, 11]] : [[10, 3], [3, 9], [12, 13]];
  for (const [x, y] of a) pebble(t, x, y, 'st1', 'ink2');
  if (v) L.polyline(t, [[7, 9], [9, 10], [10, 13]], 'ink2');
  else L.polyline(t, [[6, 2], [7, 4], [6, 6]], 'ink2');
  return t;
}
function rockFace(t, cuts, ramp) {
  // blocos de rocha separados por rachaduras; cada bloco com topo claro e base escura
  const [dark, base, light, hi] = ramp;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const yy = y % 8;
    t.set(x, y, yy === 0 ? light : yy >= 6 ? dark : base);
    if (yy === 0 && x % 8 < 3) t.set(x, y, hi);
  }
  for (const [x0, y0, x1, y1] of cuts) L.line(t, x0, y0, x1, y1, 'ink2');
}
function caveWall(v) {
  const t = tile('st1');
  rockFace(t, v ? [[5, 0, 4, 7], [12, 8, 11, 15], [0, 7, 15, 7], [0, 15, 15, 15]] : [[10, 0, 11, 7], [3, 8, 4, 15], [0, 7, 15, 7], [0, 15, 15, 15]], ['ink3', 'st1', 'st2', 'st3']);
  if (v) { // cristal azul
    t.set(8, 10, 'blu2'); t.set(8, 11, 'blu2'); t.set(9, 9, 'blu3'); t.set(9, 10, 'blu3'); t.set(9, 11, 'blu2'); t.set(10, 11, 'blu1'); t.set(10, 10, 'blu1'); t.set(9, 8, 'wht');
  }
  return t;
}

// ---------- ruínas ----------
function ruinFloor(v) {
  const t = tile('brn4');
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (x % 8 === 7 || y % 8 === 7) t.set(x, y, 'brn3');
    else if (x % 8 === 0 || y % 8 === 0) t.set(x, y, 'sand1');
  }
  if (v) { L.polyline(t, [[2, 2], [4, 4], [4, 6]], 'brn3'); t.set(11, 11, 'brn3'); t.set(12, 12, 'brn3'); }
  else { t.set(12, 3, 'brn3'); t.set(13, 4, 'brn3'); }
  return t;
}
function ruinWall(v) {
  const t = tile('brn4');
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const row = Math.floor(y / 8), xo = W(x + (row % 2 ? 8 : 0));
    const yy = y % 8, xx = xo % 16;
    let c = 'brn4';
    if (yy === 0 || xx === 0) c = 'sand1';
    if (yy === 7 || xx === 15) c = 'brn2';
    if (yy === 6 && xx !== 15) c = 'brn3';
    t.set(x, y, c);
  }
  if (v) { // glifo do sol entalhado
    L.polyline(t, [[6, 2], [9, 2]], 'brn2'); L.polyline(t, [[5, 3], [5, 4]], 'brn2'); L.polyline(t, [[10, 3], [10, 4]], 'brn2');
    L.polyline(t, [[6, 5], [9, 5]], 'brn2'); t.set(7, 3, 'brn3'); t.set(8, 4, 'sand1');
    t.set(3, 3, 'brn2'); t.set(12, 3, 'brn2'); t.set(7, 0, 'brn3');
  }
  return t;
}

// ---------- farol ----------
function towerFloor(v) {
  const t = tile('st1');
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const row = Math.floor(y / 8), xo = W(x + (row % 2 ? 4 : 0));
    if (y % 8 === 7 || xo % 8 === 7) t.set(x, y, 'ink3');
    else if (y % 8 === 0 || xo % 8 === 0) t.set(x, y, 'st2');
  }
  if (v) { t.set(3, 3, 'ink3'); t.set(4, 4, 'ink3'); t.set(11, 12, 'ink3'); }
  return t;
}
function towerWall(v) {
  const t = tile('st2');
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const row = Math.floor(y / 4), xo = W(x + (row % 2 ? 4 : 0));
    if (y % 4 === 3 || xo % 8 === 7) t.set(x, y, 'ink3');
    else if (y % 4 === 0) t.set(x, y, 'st3');
  }
  t.rect(0, 14, 16, 2, 'ink3'); t.rect(0, 15, 16, 1, 'ink2');
  if (v) { // seteira com céu noturno
    t.rect(6, 3, 4, 9, 'ink2'); t.rect(7, 4, 2, 7, 'ink1'); t.set(7, 5, 'blu1'); t.set(8, 8, 'st3');
    t.rect(6, 3, 4, 1, 'st1'); t.rect(5, 12, 6, 1, 'st3');
  }
  return t;
}
function stairs() {
  const t = tile('st1');
  for (let i = 0; i < 4; i++) {
    const y = i * 4;
    t.rect(0, y, 16, 2, 'st3'); t.rect(0, y, 16, 1, 'st4');
    t.rect(0, y + 2, 16, 1, 'st1'); t.rect(0, y + 3, 16, 1, 'ink3');
    t.set(0, y, 'st3'); t.set(15, y + 1, 'st2');
  }
  t.rect(0, 0, 1, 16, 'ink3'); t.rect(15, 0, 1, 16, 'ink2');
  return t;
}
function voidTile() {
  const t = tile('ink0');
  t.set(4, 5, 'ink1'); t.set(11, 12, 'ink1');
  return t;
}
function mushrooms() {
  const t = forestFloor(1);
  const shroom = (x, y, r) => {
    t.rect(x, y, 2, 3, 'st3'); t.set(x, y, 'st4');
    t.rect(x + 2, y + 2, 1, 1, 'grn0');
    const M = L.mask(S, S); L.mEllipse(M, x + 1, y - 0.2, r, r * 0.75);
    for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) if (yy > y) L.mset(M, xx, yy, 0);
    domeShade(t, M, ['red1', 'red2', 'red3', 'org'], x + 1, y, r, r * 0.75, 0.1);
    t.set(x, y - 1, 'st4');
  };
  shroom(3, 8, 3); shroom(10, 11, 2.6); shroom(10, 4, 2);
  return t;
}
function grave() {
  const t = grass(2);
  t.rect(3, 13, 11, 2, 'grn1');
  const M = L.mask(S, S); L.mEllipse(M, 8, 6, 4.5, 4.5);
  for (let y = 6; y <= 13; y++) for (let x = 4; x <= 11; x++) L.mset(M, x, y, 1);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L.mget(M, x, y)) t.set(x, y, x < 6 ? 'st3' : x > 9 ? 'st1' : 'st2');
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!L.mget(M, x, y) && (L.mget(M, x - 1, y) || L.mget(M, x, y - 1) || L.mget(M, x + 1, y))) t.set(x, y, 'ink2');
  t.rect(7, 4, 2, 6, 'ink3'); t.rect(5, 6, 6, 2, 'ink3'); t.set(7, 4, 'st1');
  t.set(5, 3, 'st4');
  t.rect(4, 13, 8, 1, 'ink3');
  flower(t, 13, 10, 'st4', 'yel');
  return t;
}
function lavaCrack(f) {
  const t = tile('ink2');
  for (const [x, y] of [[3, 3], [11, 10]]) pebble(t, x, y, 'ink3', 'ink1');
  const lv = [['red1', 'red2', 'red3'], ['red2', 'red3', 'org'], ['red3', 'org', 'yel'], ['red2', 'red3', 'org']][f];
  const cracks = [[[0, 7], [4, 6], [7, 8], [10, 7], [15, 8]], [[7, 8], [8, 11], [7, 15]], [[10, 7], [12, 3], [12, 0]]];
  // halo -> borda -> núcleo
  for (const c of cracks) {
    const pts = [];
    for (let i = 0; i < c.length - 1; i++) pts.push(...L.linePoints(c[i][0], c[i][1], c[i + 1][0], c[i + 1][1]));
    for (const [x, y] of pts) for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (t.name(W(x + dx), W(y + dy)) === 'ink2') px(t, x + dx, y + dy, lv[0]);
  }
  for (const c of cracks) L.polyline(t, c, lv[1]);
  for (const c of cracks) { const m = c[1]; px(t, m[0], m[1], lv[2]); }
  px(t, 7, 8, lv[2]);
  return t;
}
function cliff(v) {
  const t = tile('st1');
  rockFace(t, v ? [[4, 0, 5, 7], [11, 8, 12, 15]] : [[11, 0, 10, 7], [5, 8, 4, 15]], ['ink3', 'brn2', 'brn3', 'brn4']);
  for (let x = 0; x < S; x++) { t.set(x, 7, 'brn1'); t.set(x, 15, 'brn1'); }
  if (!v) { t.set(13, 3, 'brn1'); t.set(2, 11, 'brn1'); } else { t.set(9, 4, 'brn1'); t.set(14, 12, 'brn1'); }
  return t;
}

// ---------- registro ----------
function buildTiles() {
  const list = [];
  const defs = {};
  const add = (name, imgs, anim) => {
    const idx = imgs.map((im) => { list.push(im); return list.length - 1; });
    defs[name] = anim ? { anim: idx, fps: anim } : idx;
  };
  add('grass', [grass(0), grass(1), grass(2)]);
  add('grass_flowers', [grassFlowers(0), grassFlowers(1)]);
  add('forest_floor', [forestFloor(0), forestFloor(1)]);
  add('path', [path(0), path(1)]);
  add('sand', [sand(0), sand(1)]);
  add('tree', [treeTile(0), treeTile(1), treeTile(2)]);
  add('bush', [bush()]);
  add('rock', [rock(0), rock(1)]);
  add('fence', [fence()]);
  add('water', [water(0), water(1), water(2)], 3);
  add('bridge', [bridge()]);
  add('house_wall', [houseWall(0), houseWall(1)]);
  add('roof', [roof()]);
  add('house_window', [houseWindow()]);
  add('house_door', [houseDoor()]);
  add('shallow_water', [shallow(0), shallow(1), shallow(2)], 3);
  add('wood_floor', [woodFloor(0), woodFloor(1)]);
  add('wood_wall', [woodWall()]);
  add('shelf', [shelf(0), shelf(1)]);
  add('cave_floor', [caveFloor(0), caveFloor(1)]);
  add('cave_wall', [caveWall(0), caveWall(1)]);
  add('ruin_floor', [ruinFloor(0), ruinFloor(1)]);
  add('ruin_wall', [ruinWall(0), ruinWall(1)]);
  add('tower_floor', [towerFloor(0), towerFloor(1)]);
  add('tower_wall', [towerWall(0), towerWall(1)]);
  add('stairs', [stairs()]);
  add('void', [voidTile()]);
  add('carpet', [carpet()]);
  add('mushrooms', [mushrooms()]);
  add('grave', [grave()]);
  add('lava_crack', [lavaCrack(0), lavaCrack(1), lavaCrack(2), lavaCrack(3)], 4);
  add('cliff', [cliff(0), cliff(1)]);
  // garantia: todo tile é opaco
  list.forEach((im, i) => { if (im.count() !== S * S) throw new Error('tile ' + i + ' tem pixel transparente'); });
  return { list, defs };
}

module.exports = { buildTiles };
