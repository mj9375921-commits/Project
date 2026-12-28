'use strict';
// Retratos 32x32 para os diálogos. Construídos por formas (elipses/polígonos) com sombreamento em faixas
// (luz de cima-esquerda) e detalhes de rosto colocados à mão.
const L = require('./lib');
const { domeShade } = require('./creatures');

const P = 32;
const SKIN = ['brn2', 'skin1', 'skin2', 'sand2'];
const PALE = ['st2', 'st3', 'st4', 'wht'];

function mk() { return L.mask(P, P); }
function fill(img, M, ramp, cx, cy, rx, ry) { domeShade(img, M, ramp, cx, cy, rx, ry, 0.08); }
function paint(img, M, c) { img.forEach((x, y) => { if (L.mget(M, x, y)) img.set(x, y, c); }); }
function clipAbove(M, yMax) { for (let y = yMax; y < P; y++) for (let x = 0; x < P; x++) L.mset(M, x, y, 0); return M; }
function clipBelow(M, yMin) { for (let y = 0; y < yMin; y++) for (let x = 0; x < P; x++) L.mset(M, x, y, 0); return M; }
function union(...ms) { const o = mk(); for (const m of ms) for (let i = 0; i < o.m.length; i++) if (m.m[i]) o.m[i] = 1; return o; }

function background(img, c1, c2) {
  img.rect(0, 0, P, P, c1);
  img.rect(0, 0, P, 11, c2);
  for (let x = 0; x < P; x += 2) img.set(x, 11, c2); // dither só na fronteira das faixas
  // moldura
  for (let i = 0; i < P; i++) { img.set(i, 0, 'ink0'); img.set(i, P - 1, 'ink0'); img.set(0, i, 'ink0'); img.set(P - 1, i, 'ink0'); }
}
// ombros/roupa
function torso(img, ramp, opts) {
  const M = mk(); L.mEllipse(M, 16, 33, (opts && opts.w) || 12.5, 9.5);
  fill(img, M, ramp, 16, 30, 13, 9);
  return M;
}
function neck(img, ramp) { img.rect(13, 21, 6, 5, ramp[1]); img.rect(13, 21, 6, 1, ramp[0]); img.set(18, 22, ramp[0]); img.set(18, 23, ramp[0]); }
function head(img, ramp, o) {
  o = o || {};
  const M = mk();
  L.mEllipse(M, 16, o.cy || 14, o.rx || 7.2, o.ry || 8.2);
  // queixo levemente mais estreito
  L.mPoly(M, [[10, 17], [22, 17], [19, 22.5], [13, 22.5]]);
  fill(img, M, ramp, 16, o.cy || 14, 8, 8.5);
  // orelhas
  for (const [x, c] of [[8, ramp[2]], [23, ramp[1]]]) { img.set(x, 14, c); img.set(x, 15, c); img.set(x, 16, ramp[1]); }
  return M;
}
// rosto: olhos, sobrancelhas, nariz, boca
function face(img, f) {
  const ey = f.ey || 15;
  for (const ex of [11, 19]) {
    img.rect(ex, ey, 2, 2, f.eye || 'ink1');
    if (f.iris) { img.set(ex + 1, ey + 1, f.iris); }
    if (!f.noShine) img.set(ex, ey, f.shine || 'wht');
  }
  if (f.brow) { L.line(img, 10, ey - 2, 13, ey - 2 - (f.browTilt || 0), f.brow); L.line(img, 18, ey - 2 - (f.browTilt || 0), 21, ey - 2, f.brow); }
  img.set(16, ey + 2, f.nose || 'skin1'); img.set(16, ey + 3, f.nose || 'skin1');
  if (f.mouth !== false) {
    const my = ey + 5;
    if (f.smile) { img.set(14, my, f.mouthC || 'brn2'); img.rect(15, my + 1, 3, 1, f.mouthC || 'brn2'); img.set(18, my, f.mouthC || 'brn2'); }
    else img.rect(15, my, 3, 1, f.mouthC || 'brn2');
  }
  if (f.blush) { img.set(10, ey + 3, f.blush); img.set(21, ey + 3, f.blush); }
  if (f.freckles) for (const [x, y] of [[11, ey + 3], [13, ey + 3], [19, ey + 3], [21, ey + 3]]) img.set(x, y, f.freckles);
}
function strands(img, M, lines, c) {
  for (const l of lines) for (let i = 0; i < l.length - 1; i++) for (const [x, y] of L.linePoints(l[i][0], l[i][1], l[i + 1][0], l[i + 1][1])) if (L.mget(M, x, y)) img.set(x, y, c);
}
function frameOutline(img, keepBg) {
  // contorno escuro em volta da figura (sem tocar a moldura)
  const o = img.clone();
  img.forEach((x, y, v) => {
    if (x === 0 || y === 0 || x === P - 1 || y === P - 1) return;
    if (keepBg.includes(img.name(x, y))) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = img.name(x + dx, y + dy);
        if (n && !keepBg.includes(n) && n !== 'ink0') { o.set(x, y, 'ink0'); break; }
      }
    }
  });
  return o;
}

// ---------------- personagens ----------------
const BUILD = {};

BUILD.hero = () => {
  const img = new L.Img(P, P); background(img, 'ink2', 'ink3');
  const HAIR = ['red1', 'red2', 'red3', 'org'];
  // cabelo de trás (bob) atrás do rosto
  const back = mk(); L.mEllipse(back, 16, 13, 9.5, 9); clipAbove(back, 23);
  fill(img, back, HAIR, 14, 10, 10, 10);
  torso(img, ['teal1', 'teal2', 'teal3', 'teal4']);
  img.rect(14, 25, 4, 3, 'st4'); img.rect(14, 25, 1, 3, 'wht'); // camisa
  img.rect(15, 26, 2, 2, 'sand1'); img.set(15, 26, 'yel');       // broche de latão
  neck(img, SKIN);
  head(img, SKIN);
  // franja
  const fr = mk(); L.mEllipse(fr, 16, 10, 8.6, 5.5); clipAbove(fr, 12);
  L.mPoly(fr, [[8, 10], [12, 10], [10, 14]]); L.mPoly(fr, [[12, 10], [17, 10], [14, 13]]); L.mPoly(fr, [[17, 10], [24, 10], [22, 15]]);
  fill(img, fr, HAIR, 13, 6, 9, 7);
  strands(img, fr, [[[12, 6], [11, 10]], [[17, 5], [18, 10]]], 'red2');
  // mechas laterais
  for (const [x0, x1] of [[7, 9], [22, 24]]) for (let y = 12; y < 22; y++) for (let x = x0; x <= x1; x++) if (L.mget(back, x, y)) img.set(x, y, x < 16 ? (y < 17 ? 'red3' : 'red2') : 'red2');
  face(img, { eye: 'ink1', iris: 'teal2', brow: 'red2', nose: 'skin1', smile: true, freckles: 'skin1' });
  return frameOutline(img, ['ink2', 'ink3']);
};

BUILD.pipo = () => {
  const img = new L.Img(P, P); background(img, 'ink1', 'ink2');
  // halo em anéis
  for (const [r, c] of [[13, 'grn0'], [11, 'grn1'], [9, 'grn2']]) {
    const M = mk(); L.mEllipse(M, 16, 17, r, r);
    img.forEach((x, y) => { if (L.mget(M, x, y) && ((r === 13 && (x + y) % 2) || r < 13)) img.set(x, y, c); });
  }
  // asas
  for (const s of [-1, 1]) {
    const M = mk(); L.mEllipse(M, 16 + s * 7, 8, 4.2, 3.2);
    fill(img, M, ['st2', 'blu3', 'st4', 'wht'], 16 + s * 7, 8, 4.2, 3.2);
    L.line(img, 16 + s * 3, 10, 16 + s * 9, 6, 'st2');
  }
  const B = mk(); L.mEllipse(B, 16, 17, 7, 7);
  fill(img, B, ['grn3', 'grn4', 'grn5', 'yel', 'wht'], 16, 17, 7, 7);
  // antenas
  L.line(img, 14, 10, 12, 5, 'grn4'); L.line(img, 18, 10, 20, 5, 'grn4'); img.set(12, 4, 'yel'); img.set(20, 4, 'yel');
  // rosto fofo
  img.rect(12, 16, 2, 3, 'ink1'); img.rect(18, 16, 2, 3, 'ink1'); img.set(12, 16, 'wht'); img.set(18, 16, 'wht');
  img.set(15, 21, 'grn2'); img.set(16, 22, 'grn2'); img.set(17, 21, 'grn2');
  img.set(10, 20, 'org'); img.set(22, 20, 'org');
  return img;
};

BUILD.tereza = () => {
  const img = new L.Img(P, P); background(img, 'ink2', 'ink3');
  const HAIR = ['st1', 'st2', 'st3', 'st4'];
  const bun = mk(); L.mEllipse(bun, 16, 4.5, 4.2, 3.2); fill(img, bun, HAIR, 16, 4.5, 4.2, 3.2);
  torso(img, ['ink3', 'st1', 'st2', 'st3']);
  // xale vermelho
  const sh = mk(); L.mEllipse(sh, 16, 31, 14, 7.5); L.mPoly(sh, [[6, 26], [26, 26], [16, 32]]); clipBelow(sh, 24);
  fill(img, sh, ['red1', 'red2', 'red3', 'org'], 12, 26, 14, 7);
  L.line(img, 10, 27, 16, 31, 'red1'); L.line(img, 22, 27, 16, 31, 'red1');
  neck(img, SKIN);
  head(img, SKIN, { ry: 8 });
  const hr = mk(); L.mEllipse(hr, 16, 10, 8.5, 5.5); clipAbove(hr, 12);
  for (let y = 10; y < 17; y++) { L.mset(hr, 8, y, 1); L.mset(hr, 23, y, 1); }
  fill(img, hr, HAIR, 13, 6, 9, 6);
  strands(img, hr, [[[10, 9], [13, 6], [16, 7]], [[16, 7], [19, 6], [22, 9]]], 'st2');
  face(img, { eye: 'ink1', noShine: false, shine: 'st3', brow: 'st2', nose: 'skin1', smile: true, mouthC: 'brn2' });
  // rugas e óculos de leitura
  img.set(9, 17, 'skin1'); img.set(22, 17, 'skin1');
  L.line(img, 10, 14, 13, 14, 'sand1'); L.line(img, 18, 14, 21, 14, 'sand1'); img.set(10, 15, 'sand1'); img.set(13, 15, 'sand1'); img.set(18, 15, 'sand1'); img.set(21, 15, 'sand1');
  img.set(14, 14, 'sand1'); img.set(15, 14, 'sand1'); img.set(16, 14, 'sand1'); img.set(17, 14, 'sand1');
  return frameOutline(img, ['ink2', 'ink3']);
};

BUILD.bento = () => {
  const img = new L.Img(P, P); background(img, 'ink2', 'ink3');
  torso(img, ['ink3', 'st1', 'st2', 'st3'], { w: 15 });
  // avental de couro e alças
  const ap = mk(); L.mPoly(ap, [[10, 25], [22, 25], [24, 32], [8, 32]]); fill(img, ap, ['brn1', 'brn2', 'brn3', 'brn4'], 12, 25, 10, 6);
  L.line(img, 10, 25, 7, 31, 'brn1'); L.line(img, 22, 25, 25, 31, 'brn1');
  neck(img, SKIN);
  head(img, SKIN, { rx: 8, cy: 13.5 });
  // barba preta grande
  const bd = mk(); L.mEllipse(bd, 16, 20, 8.6, 6.5); clipBelow(bd, 17);
  L.mPoly(bd, [[9, 17], [23, 17], [21, 27], [11, 27]]);
  fill(img, bd, ['ink0', 'ink1', 'ink2', 'ink3'], 13, 17, 9, 8);
  strands(img, bd, [[[13, 20], [13, 25]], [[17, 21], [18, 26]]], 'ink1');
  // bigode e boca
  img.rect(13, 18, 6, 1, 'ink1'); img.rect(15, 19, 3, 1, 'red1');
  face(img, { eye: 'ink0', brow: 'ink1', browTilt: 0, nose: 'skin1', mouth: false });
  img.rect(10, 12, 4, 2, 'ink1'); img.rect(18, 12, 4, 2, 'ink1');
  // brilho da careca
  img.set(12, 7, 'sand2'); img.set(13, 7, 'wht'); img.set(12, 8, 'sand2');
  return frameOutline(img, ['ink2', 'ink3']);
};

BUILD.mira = () => {
  const img = new L.Img(P, P); background(img, 'ink2', 'ink3');
  torso(img, ['teal2', 'teal3', 'teal4', 'teal5']);
  // macacão amarelo (peito e alças)
  img.rect(12, 26, 8, 6, 'yel'); img.rect(18, 26, 2, 6, 'org'); img.rect(12, 26, 8, 1, 'wht');
  img.rect(11, 24, 2, 3, 'yel'); img.rect(19, 24, 2, 3, 'org'); img.set(12, 27, 'brn2'); img.set(19, 27, 'brn2');
  neck(img, SKIN);
  // tranças
  for (const x of [7, 23]) {
    for (let y = 16; y < 27; y++) img.set(x, y, (y % 3 === 0) ? 'brn1' : 'brn2'), img.set(x + 1, y, (y % 3 === 1) ? 'brn1' : 'brn3');
    img.rect(x, 27, 2, 1, 'red2');
  }
  head(img, SKIN, { cy: 15 });
  const hr = mk(); L.mEllipse(hr, 16, 12, 8.2, 4); clipAbove(hr, 14);
  fill(img, hr, ['brn1', 'brn2', 'brn3', 'brn4'], 12, 10, 9, 5);
  // chapéu de palha
  const brim = mk(); L.mEllipse(brim, 16, 10, 15, 3.2);
  fill(img, brim, ['brn4', 'sand1', 'sand2', 'wht'], 12, 9, 15, 3);
  const crown = mk(); L.mEllipse(crown, 16, 6, 6.5, 4.5); clipAbove(crown, 9);
  fill(img, crown, ['brn4', 'sand1', 'sand2', 'wht'], 14, 4, 7, 5);
  img.rect(10, 8, 12, 1, 'red2'); img.rect(10, 8, 3, 1, 'red3');
  strands(img, brim, [[[3, 10], [8, 11]], [[24, 11], [29, 10]]], 'brn4');
  face(img, { ey: 16, eye: 'ink1', iris: 'brn2', brow: 'brn2', nose: 'skin1', smile: true, freckles: 'skin1', blush: 'red3' });
  return frameOutline(img, ['ink2', 'ink3']);
};

BUILD.juca = () => {
  const img = new L.Img(P, P); background(img, 'ink2', 'ink3');
  const GR = ['grn0', 'grn1', 'grn2', 'grn3', 'grn4'];
  // capuz e manto
  const hood = mk(); L.mEllipse(hood, 16, 14, 11.5, 12); L.mEllipse(hood, 16, 33, 15, 10);
  fill(img, hood, GR, 12, 8, 14, 14);
  // abertura do capuz (sombra)
  const op = mk(); L.mEllipse(op, 16, 16, 7.5, 8.5); paint(img, op, 'grn0');
  head(img, ['brn1', 'brn2', 'skin1', 'skin2'], { cy: 16, rx: 6.2, ry: 7 });
  // barba longa grisalha
  const bd = mk(); L.mEllipse(bd, 16, 23, 6.5, 6); L.mPoly(bd, [[10, 21], [22, 21], [16, 32]]); clipBelow(bd, 19);
  fill(img, bd, ['st1', 'st2', 'st3', 'st4'], 13, 20, 7, 8);
  strands(img, bd, [[[14, 22], [14, 28]], [[18, 22], [17, 29]]], 'st2');
  img.rect(13, 19, 6, 1, 'st3');
  face(img, { ey: 15, eye: 'ink0', shine: 'yel', brow: 'st3', browTilt: -1, nose: 'brn2', mouth: false });
  // cogumelo do cajado no canto
  const cap = mk(); L.mEllipse(cap, 27, 6, 4, 3); clipAbove(cap, 7);
  fill(img, cap, ['red1', 'red2', 'red3', 'org'], 27, 6, 4, 3);
  img.set(26, 4, 'st4'); img.set(28, 5, 'st4'); img.rect(26, 7, 2, 4, 'st3');
  return frameOutline(img, ['ink2', 'ink3']);
};

BUILD.nino = () => {
  const img = new L.Img(P, P); background(img, 'ink2', 'ink3');
  const T = torso(img, ['st2', 'st3', 'st4', 'wht']);
  img.forEach((x, y) => { if (L.mget(T, x, y) && (y - 25) % 3 === 0) img.set(x, y, x < 16 ? 'blu2' : 'blu1'); });
  neck(img, SKIN);
  head(img, SKIN, { cy: 15, ry: 7.8 });
  const HAIR = ['brn1', 'brn2', 'brn3', 'brn4'];
  const hr = mk(); L.mEllipse(hr, 16, 11, 9, 6); clipAbove(hr, 13);
  for (const [x, y] of [[9, 3], [14, 1], [19, 2], [24, 5]]) L.mPoly(hr, [[x - 2, y + 5], [x + 2, y + 5], [x, y]]);
  L.mPoly(hr, [[8, 11], [12, 11], [9, 15]]); L.mPoly(hr, [[20, 11], [24, 11], [23, 15]]);
  fill(img, hr, HAIR, 12, 6, 10, 8);
  strands(img, hr, [[[12, 6], [13, 11]], [[18, 5], [17, 10]]], 'brn2');
  face(img, { ey: 16, eye: 'ink1', iris: 'brn2', brow: 'brn2', nose: 'skin1', smile: true, blush: 'red3', freckles: 'skin1' });
  return frameOutline(img, ['ink2', 'ink3']);
};

BUILD.vesper = () => {
  const img = new L.Img(P, P); background(img, 'ink1', 'ink2');
  const HAIR = ['ink3', 'st1', 'st2', 'st3'];
  const back = mk(); L.mEllipse(back, 16, 14, 10, 10); L.mPoly(back, [[6, 14], [26, 14], [27, 27], [5, 27]]);
  fill(img, back, HAIR, 12, 8, 12, 12);
  torso(img, ['ink1', 'pur1', 'pur2', 'pur3'], { w: 13 });
  // gola alta
  const col = mk(); L.mPoly(col, [[8, 22], [12, 20], [13, 27], [9, 28]]); L.mPoly(col, [[24, 22], [20, 20], [19, 27], [23, 28]]);
  fill(img, col, ['ink1', 'pur1', 'pur2', 'pur3'], 10, 20, 8, 6);
  img.rect(14, 24, 4, 4, 'ink2'); img.set(15, 25, 'yel');
  neck(img, PALE);
  head(img, PALE, { rx: 6.8 });
  const fr = mk(); L.mEllipse(fr, 16, 9, 8.5, 5); clipAbove(fr, 11);
  L.mPoly(fr, [[8, 9], [15, 9], [9, 16]]); L.mPoly(fr, [[16, 9], [24, 9], [23, 17]]);
  fill(img, fr, HAIR, 12, 5, 9, 6);
  strands(img, fr, [[[11, 7], [9, 13]], [[19, 6], [22, 13]]], 'st1');
  face(img, { eye: 'ink1', iris: 'yel', shine: 'yel', brow: 'st1', browTilt: 1, nose: 'st3', mouthC: 'st2' });
  img.set(11, 15, 'yel'); img.set(12, 16, 'org'); img.set(19, 15, 'yel'); img.set(20, 16, 'org');
  img.set(11, 18, 'st3'); img.set(20, 18, 'st3'); // olheiras
  return frameOutline(img, ['ink1', 'ink2']);
};

BUILD.villager = () => {
  const img = new L.Img(P, P); background(img, 'ink2', 'ink3');
  torso(img, ['grn1', 'grn2', 'grn3', 'grn4']);
  img.rect(13, 25, 6, 1, 'brn2'); img.rect(15, 25, 2, 4, 'st4');
  neck(img, SKIN);
  head(img, SKIN);
  const HAIR = ['brn1', 'brn2', 'brn3', 'brn4'];
  const hr = mk(); L.mEllipse(hr, 16, 10, 8.8, 5.5); clipAbove(hr, 12);
  L.mPoly(hr, [[8, 10], [11, 10], [8, 17]]); L.mPoly(hr, [[21, 10], [24, 10], [24, 17]]);
  fill(img, hr, HAIR, 12, 6, 9, 7);
  strands(img, hr, [[[11, 7], [14, 10]], [[16, 6], [19, 10]]], 'brn2');
  face(img, { eye: 'ink1', brow: 'brn2', nose: 'skin1', smile: true });
  return frameOutline(img, ['ink2', 'ink3']);
};

function buildPortraits() {
  const out = {};
  for (const k of ['hero', 'pipo', 'tereza', 'bento', 'mira', 'juca', 'nino', 'vesper', 'villager']) out[k] = BUILD[k]();
  return out;
}
module.exports = { buildPortraits };
