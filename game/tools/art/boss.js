'use strict';
// Chefe: Vesper transformado em sombra (48x48), feito de formas + faixas de sombreamento.
const L = require('./lib');

const N = 48;
const BODY = ['ink0', 'ink1', 'pur1', 'pur2'];

function ease(t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); }

// p: { bob, hl:[x,y], hr:[x,y], sway, eyes:'normal'|'bright'|'squint'|'wide', crownLift, flash }
function body(p) {
  const img = new L.Img(N, N);
  const b = p.bob || 0;
  const M = L.mask(N, N);
  L.mEllipse(M, 24, 13 + b, 7.2, 7);                       // cabeça (capuz)
  L.mEllipse(M, 24, 24 + b, 11.5, 6.5);                    // ombros
  const sw = p.sway || 0;
  L.mPoly(M, [[13, 24 + b], [35, 24 + b], [31, 36 + b], [26 + sw, 45], [22 + sw, 45], [17, 36 + b]]);
  // línguas de fumaça na base (balançam com a fase)
  for (const [dx, dy, r] of [[-6, 38, 2.6], [6, 37, 2.6], [0, 41, 2.4]]) L.mEllipse(M, 24 + dx + sw * 0.6, dy + b + Math.abs(sw) * 0.3, r, r);
  // braços de fumaça até as mãos
  for (const [sx, hand] of [[15, p.hl], [33, p.hr]]) L.mCapsule(M, sx, 25 + b, hand[0], hand[1] - 1, 1.8);
  L.mSmooth(M, 2);
  // sombreamento: luz de cima-esquerda, faixas largas, dither só na borda
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!L.mget(M, x, y)) continue;
    const v = 1 - Math.hypot(x + 0.5 - 15, (y + 0.5 - (6 + b)) * 0.8) / 36;
    img.set(x, y, L.band(v, BODY, x, y, 0.08));
  }
  // luz de borda à esquerda/em cima (roxo claro)
  const rim = img.clone();
  img.forEach((x, y, v) => {
    if (v < 0) return;
    if (!img.opaque(x - 1, y) || !img.opaque(x, y - 1)) if (y < 34) rim.set(x, y, 'pur3');
  });
  // mãos de fumaça com garras
  for (const [hx, hy, dir] of [[p.hl[0], p.hl[1], -1], [p.hr[0], p.hr[1], 1]]) {
    const H = L.mask(N, N); L.mEllipse(H, hx, hy, 3.2, 2.8);
    rim.forEach((x, y) => { if (L.mget(H, x, y)) rim.set(x, y, x < hx - 1 ? 'pur2' : y > hy + 1 ? 'ink1' : 'pur1'); });
    for (let k = -1; k <= 1; k++) {
      const fx = Math.round(hx + k * 2), fy = Math.round(hy + 2);
      L.line(rim, fx, fy, fx + dir * (k === 0 ? 0 : 1) + k, fy + 3, k < 0 ? 'pur2' : 'pur1');
    }
    rim.set(Math.round(hx - 1), Math.round(hy - 1), 'pur3');
  }
  // rosto: vazio escuro com olhos dourados
  const F = L.mask(N, N); L.mEllipse(F, 24, 15 + b, 4.8, 3.6);
  rim.forEach((x, y) => { if (L.mget(F, x, y)) rim.set(x, y, 'ink0'); });
  const ey = 14 + b;
  const eye = (x, d) => {
    if (p.eyes === 'squint') { rim.set(x, ey + 1, 'org'); rim.set(x + d, ey + 1, 'org'); return; }
    rim.set(x, ey, 'yel'); rim.set(x + d, ey, 'yel'); rim.set(x + d, ey + 1, 'org');
    if (p.eyes === 'bright' || p.eyes === 'wide') rim.set(x, ey, 'wht');
    if (p.eyes === 'wide') { rim.set(x, ey - 1, 'yel'); rim.set(x + d, ey - 1, 'yel'); }
  };
  eye(21, -1); eye(26, 1);
  // coroa de cacos de vidro do farol
  const cl = p.crownLift || 0;
  const shards = [[16, 5], [19.5, 8], [24, 11], [28.5, 8], [32, 5]];
  shards.forEach(([sx, h], i) => {
    const baseY = 8 + b - cl + Math.abs(i - 2) * 1.2;
    const S = L.mask(N, N);
    L.mPoly(S, [[sx - 1.6, baseY + 1], [sx + 1.6, baseY + 1], [sx + (i - 2) * 0.6, baseY - h]]);
    rim.forEach((x, y) => {
      if (!L.mget(S, x, y)) return;
      rim.set(x, y, x + 0.5 < sx + (i - 2) * 0.3 ? 'blu3' : 'teal3');
    });
    let top = null;
    for (let y = 0; y < N && !top; y++) for (let x = 0; x < N; x++) if (L.mget(S, x, y)) { top = [x, y]; break; }
    if (top) rim.set(top[0], top[1], 'wht');
  });
  let o = L.outline(rim, { colors: { dark: 'ink0', light: 'ink1' } });
  if (p.flash) o = L.recolor(o, { ink0: 'st1', ink1: 'st2', pur1: 'st3', pur2: 'st4', pur3: 'wht', teal3: 'st4', blu3: 'wht' });
  return o;
}

const BASE = { bob: 0, hl: [8, 29], hr: [40, 29], sway: 0, eyes: 'normal' };
function pose(o) { return Object.assign({}, BASE, o); }

function idleFrames() {
  return [0, 1, 2, 3].map((t) => {
    const e = ease(t / 2); // 0 .. 1 .. 0 (com t=3 volta)
    const k = [0, 0.5, 1, 0.5][t];
    return body(pose({
      bob: -Math.round(k), hl: [8, 29 + Math.round(e * 1)], hr: [40, 30 - Math.round(e * 1)],
      sway: [0, 1, 0, -1][t],
    }));
  });
}

function orb(img, cx, cy, r) {
  if (r <= 0) return;
  const M = L.mask(N, N); L.mEllipse(M, cx, cy, r, r);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!L.mget(M, x, y)) continue;
    const v = 1 - Math.hypot(x + 0.5 - cx + r * 0.3, y + 0.5 - cy + r * 0.3) / (r * 1.6);
    img.set(x, y, L.band(v, ['ink1', 'pur2', 'pur3', 'wht'], x, y, 0.1));
  }
}
function castFrames() {
  const steps = [0, 0.4, 0.8, 1];
  return steps.map((s, i) => {
    const hy = Math.round(29 - s * 15), hx = Math.round(8 + s * 6);
    const f = body(pose({ bob: -Math.round(s), hl: [hx, hy], hr: [48 - hx, hy], eyes: i >= 2 ? 'bright' : 'normal', sway: i % 2 ? 1 : -1 }));
    orb(f, 24, 4.5, [0, 1.6, 2.8, 4][i]);
    if (i === 3) for (const [x, y] of [[17, 3], [31, 3], [24, 0], [19, 9], [29, 9]]) if (!f.opaque(x, y)) f.set(x, y, 'pur3');
    return f;
  });
}
function hurtFrames() {
  return [body(pose({ flash: true, eyes: 'wide' })), L.shift(body(pose({ eyes: 'squint', bob: 1, hl: [7, 27], hr: [41, 27] })), 1, 0)];
}

// dissolve: tudo abaixo de "cut" vira fumaça pontilhada e some
function dissolve(img, cut, puffs) {
  const o = img.clone();
  o.forEach((x, y, v) => {
    if (v < 0) return;
    if (y > cut + 2) o.set(x, y, null);
    else if (y > cut && (x + y) % 2) o.set(x, y, null);
    else if (y > cut - 2 && (x + y) % 4 === 0) o.set(x, y, 'pur3');
  });
  for (const [cx, cy, r] of puffs) {
    const M = L.mask(N, N); L.mEllipse(M, cx, cy, r, r);
    o.forEach((x, y) => {
      if (!L.mget(M, x, y)) return;
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
      if (d > 0.7 && (x + y) % 2) return;
      o.set(x, y, d < 0.5 ? 'pur2' : 'pur1');
    });
  }
  return o;
}
function teleportFrames() {
  const base = body(pose({ sway: 0 }));
  return [
    dissolve(base, 48, [[14, 40, 3], [34, 41, 3]]),
    dissolve(base, 36, [[12, 38, 4], [36, 37, 4], [24, 42, 3.5]]),
    dissolve(base, 26, [[10, 30, 4.5], [38, 29, 4.5], [24, 34, 5]]),
    dissolve(base, 16, [[14, 22, 5], [34, 21, 5], [24, 27, 5.5]]),
    dissolve(new L.Img(N, N), 0, [[16, 14, 4.5], [32, 13, 4.5], [24, 19, 5], [24, 6, 3.5]]),
    dissolve(new L.Img(N, N), 0, [[18, 8, 2.5], [30, 7, 2.5], [24, 13, 2.2]]),
  ];
}

// escudo de cristal escuro (octógono facetado), brilho percorre as faces
function shieldFrames() {
  const idle = idleFrames();
  return idle.map((f, t) => {
    const o = f.clone();
    const cx = 24, cy = 24, R = 22.5;
    const pts = [];
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
    for (let k = 0; k < 8; k++) {
      const a = pts[k], bb = pts[(k + 1) % 8];
      const lit = k === (t * 2 + 4) % 8 || k === (t * 2 + 5) % 8;
      const seg = L.linePoints(a[0] - 0.5, a[1] - 0.5, bb[0] - 0.5, bb[1] - 0.5);
      // face superior-esquerda (k = 4,5) mais clara: luz de cima-esquerda
      const base = k === 4 || k === 5 ? 'st3' : k === 0 || k === 1 ? 'pur1' : 'pur2';
      for (const [x, y] of seg) {
        o.set(x, y, lit ? 'wht' : base);
        const ix = x + Math.sign(cx - x), iy = y + Math.sign(cy - y);
        if (!o.opaque(ix, iy) || o.name(ix, iy) === 'pur2') o.set(ix, iy, 'pur1');
      }
      // vértices brilhantes
      o.set(Math.round(a[0] - 0.5), Math.round(a[1] - 0.5), lit ? 'wht' : 'blu3');
    }
    // facetas internas finas (linhas do cristal), longe do rosto
    for (const [x0, y0, x1, y1] of [[6, 18, 11, 9], [42, 18, 37, 9], [7, 33, 12, 40], [41, 33, 36, 40]]) L.line(o, x0, y0, x1, y1, 'pur2');
    return o;
  });
}

function cracks(img, n) {
  const o = img.clone();
  const lines = [[[24, 18], [22, 23], [25, 28], [23, 34]], [[24, 22], [18, 25], [14, 24]], [[25, 25], [31, 27], [34, 24]], [[23, 30], [19, 36]], [[25, 31], [29, 37]]];
  for (let i = 0; i < Math.min(n, lines.length); i++) {
    const pts = [];
    for (let k = 0; k < lines[i].length - 1; k++) pts.push(...L.linePoints(lines[i][k][0], lines[i][k][1], lines[i][k + 1][0], lines[i][k + 1][1]));
    for (const [x, y] of pts) if (o.opaque(x, y)) o.set(x, y, n > 3 ? 'wht' : 'yel');
    if (n > 2) for (const [x, y] of pts) for (const [dx, dy] of [[1, 0], [0, 1]]) if (o.opaque(x + dx, y + dy) && o.name(x + dx, y + dy) !== 'wht' && o.name(x + dx, y + dy) !== 'yel') o.set(x + dx, y + dy, 'org');
  }
  return o;
}
function burst(stage) {
  const o = new L.Img(N, N);
  const rays = 12;
  for (let k = 0; k < rays; k++) {
    const a = k * Math.PI * 2 / rays + 0.13;
    const r0 = 4 + stage * 5, r1 = r0 + (stage < 2 ? 8 : 4);
    if (stage >= 3 && k % 2) continue;
    L.line(o, 24 + Math.cos(a) * r0, 24 + Math.sin(a) * r0, 24 + Math.cos(a) * r1, 24 + Math.sin(a) * r1, stage < 2 ? 'yel' : 'org');
  }
  // fragmentos de vidro e sombra voando
  const frags = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.3], [0, 1.3], [-1.3, 0], [1.3, 0]];
  frags.forEach(([dx, dy], i) => {
    if (stage >= 3 && i % 2) return;
    const d = 6 + stage * 6;
    const x = Math.round(24 + dx * d), y = Math.round(24 + dy * d);
    const c = i % 3 === 0 ? 'blu3' : i % 3 === 1 ? 'pur2' : 'teal3';
    o.set(x, y, c); o.set(x + 1, y, c); if (stage < 2) { o.set(x, y + 1, c === 'blu3' ? 'wht' : 'pur1'); }
  });
  if (stage < 1) { const M = L.mask(N, N); L.mEllipse(M, 24, 24, 8, 8); o.forEach((x, y) => { if (L.mget(M, x, y)) o.set(x, y, Math.hypot(x + 0.5 - 24, y + 0.5 - 24) < 5 ? 'wht' : 'yel'); }); }
  if (stage === 1) { const M = L.mask(N, N); L.mEllipse(M, 24, 24, 5, 5); o.forEach((x, y) => { if (L.mget(M, x, y) && (x + y) % 2) o.set(x, y, 'st4'); }); }
  return o;
}
function deathFrames() {
  const still = body(pose({ eyes: 'wide' }));
  return [
    body(pose({ flash: true, eyes: 'wide' })),
    cracks(still, 2),
    cracks(body(pose({ eyes: 'wide', bob: -1, hl: [6, 24], hr: [42, 24] })), 3),
    cracks(body(pose({ eyes: 'wide', bob: -2, hl: [5, 21], hr: [43, 21], crownLift: 2 })), 5),
    burst(0), burst(1), burst(2), burst(3),
  ];
}

function buildBoss() {
  return {
    idle: idleFrames(), cast: castFrames(), hurt: hurtFrames(), teleport: teleportFrames(),
    shielded: shieldFrames(), death: deathFrames(),
  };
}

module.exports = { buildBoss };
