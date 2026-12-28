'use strict';
// Biblioteca de desenho própria: imagens indexadas na paleta do jogo.
const fs = require('fs');
const path = require('path');
const PAL = require('./palette');
const PNG = require('./png');

const T = -1; // transparente

class Img {
  constructor(w, h, fill) {
    this.w = w; this.h = h;
    this.px = new Int16Array(w * h).fill(fill === undefined ? T : PAL.idx(fill));
  }
  inb(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) { return this.inb(x, y) ? this.px[y * this.w + x] : T; }
  name(x, y) { const v = this.get(x, y); return v < 0 ? null : PAL.NAMES[v]; }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!this.inb(x, y)) return;
    this.px[y * this.w + x] = c === null || c === undefined ? T : PAL.idx(c);
  }
  clone() { const o = new Img(this.w, this.h); o.px.set(this.px); return o; }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); return this; }
  forEach(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) fn(x, y, this.px[y * this.w + x]); }
  opaque(x, y) { return this.get(x, y) >= 0; }
  count() { let n = 0; for (const v of this.px) if (v >= 0) n++; return n; }
  equals(o) { if (o.w !== this.w || o.h !== this.h) return false; for (let i = 0; i < this.px.length; i++) if (o.px[i] !== this.px[i]) return false; return true; }
}

// Mapa de caracteres -> imagem. map: { char: 'nomeDaCor' }. '.' e ' ' = transparente.
function fromRows(rows, map, label) {
  const h = rows.length, w = rows[0].length;
  const img = new Img(w, h);
  rows.forEach((r, y) => {
    if (r.length !== w) throw new Error(`${label || 'sprite'}: linha ${y} tem ${r.length} colunas (esperado ${w}): "${r}"`);
    for (let x = 0; x < w; x++) {
      const ch = r[x];
      if (ch === '.' || ch === ' ') continue;
      const c = map[ch];
      if (c === undefined) throw new Error(`${label || 'sprite'}: caractere '${ch}' sem cor (linha ${y})`);
      img.set(x, y, c);
    }
  });
  return img;
}

function blit(dst, src, dx, dy, opts) {
  opts = opts || {};
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const sx = opts.flip ? src.w - 1 - x : x;
    const v = src.px[y * src.w + sx];
    if (v < 0) continue;
    if (opts.under && dst.opaque(dx + x, dy + y)) continue;
    dst.set(dx + x, dy + y, opts.color !== undefined ? opts.color : v);
  }
  return dst;
}

function flipX(img) { const o = new Img(img.w, img.h); blit(o, img, 0, 0, { flip: true }); return o; }
function shift(img, dx, dy) { const o = new Img(img.w, img.h); blit(o, img, dx, dy); return o; }
function recolor(img, map) {
  const o = img.clone();
  const m = {};
  for (const k in map) m[PAL.idx(k)] = map[k] === null ? T : PAL.idx(map[k]);
  for (let i = 0; i < o.px.length; i++) if (o.px[i] in m) o.px[i] = m[o.px[i]];
  return o;
}

// Contorno seletivo por fora da silhueta (vizinhança 4).
// Lado da luz (cima/esquerda) usa a cor de contorno clara da rampa; os outros lados usam a escura.
function outline(img, opts) {
  opts = opts || {};
  const src = img.clone();
  const o = img.clone();
  const dirs = [[0, 1, 'light'], [1, 0, 'light'], [0, -1, 'dark'], [-1, 0, 'dark']];
  // [dx,dy] = onde está o pixel do objeto em relação ao pixel de contorno
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    if (src.get(x, y) >= 0) continue;
    let pick = null, side = null;
    for (const [dx, dy, s] of dirs) {
      const v = src.get(x + dx, y + dy);
      if (v < 0) continue;
      const nm = PAL.NAMES[v];
      if (opts.skip && opts.skip.includes(nm)) continue;
      // a sombra (dark) tem prioridade quando o pixel encosta em vários lados
      if (pick === null || (s === 'dark' && side === 'light')) { pick = nm; side = s; }
    }
    if (pick === null) continue;
    if (opts.allDark) side = 'dark';
    const ramp = (opts.rampOf && opts.rampOf[pick]) || PAL.PRIMARY[pick];
    const oc = opts.colors && side in opts.colors ? opts.colors[side] : PAL.OUTLINE[ramp][side];
    if (oc) o.set(x, y, oc);
  }
  return o;
}

// pontos de uma linha pixel-perfect (sem "L" nos degraus)
function linePoints(x0, y0, x1, y1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const pts = [];
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  for (;;) {
    pts.push([x, y]);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
  return pixelPerfect(pts);
}
function pixelPerfect(pts) {
  if (pts.length < 3) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = out[out.length - 1], b = pts[i], c = pts[i + 1];
    if ((a[0] === b[0] || a[1] === b[1]) && (c[0] === b[0] || c[1] === b[1]) && a[0] !== c[0] && a[1] !== c[1]) continue;
    out.push(b);
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function line(img, x0, y0, x1, y1, c) { for (const [x, y] of linePoints(x0, y0, x1, y1)) img.set(x, y, c); }
function polyline(img, pts, c) {
  let all = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const seg = linePoints(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    all = all.concat(i ? seg.slice(1) : seg);
  }
  for (const [x, y] of pixelPerfect(all)) img.set(x, y, c);
}

// ---------- máscaras ----------
function mask(w, h) { return { w, h, m: new Uint8Array(w * h) }; }
function mget(M, x, y) { return x >= 0 && y >= 0 && x < M.w && y < M.h ? M.m[y * M.w + x] : 0; }
function mset(M, x, y, v) { if (x >= 0 && y >= 0 && x < M.w && y < M.h) M.m[y * M.w + x] = v; }
function mEllipse(M, cx, cy, rx, ry, v) {
  v = v === undefined ? 1 : v;
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
    if (dx * dx + dy * dy <= 1) mset(M, x, y, v);
  }
  return M;
}
function mPoly(M, pts, v) {
  v = v === undefined ? 1 : v;
  let y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
    const yc = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) mset(M, x, y, v);
  }
  return M;
}
function mCapsule(M, x0, y0, x1, y1, r, v) {
  v = v === undefined ? 1 : v;
  for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.max(y0, y1) + r + 1; y++)
    for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.max(x0, x1) + r + 1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const vx = x1 - x0, vy = y1 - y0, L = vx * vx + vy * vy;
      let t = L ? ((px - x0) * vx + (py - y0) * vy) / L : 0;
      t = Math.max(0, Math.min(1, t));
      const qx = x0 + t * vx - px, qy = y0 + t * vy - py;
      if (qx * qx + qy * qy <= r * r) mset(M, x, y, v);
    }
  return M;
}
// remove protuberâncias de 1px (pixel com só 1 vizinho) e tapa buracos de 1px
function mSmooth(M, passes) {
  for (let p = 0; p < (passes || 1); p++) {
    const c = new Uint8Array(M.m);
    for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) {
      const n = (c[y * M.w + x - 1] && x > 0 ? 1 : 0) + (x < M.w - 1 && c[y * M.w + x + 1] ? 1 : 0) +
        (y > 0 && c[(y - 1) * M.w + x] ? 1 : 0) + (y < M.h - 1 && c[(y + 1) * M.w + x] ? 1 : 0);
      if (c[y * M.w + x] && n <= 1) M.m[y * M.w + x] = 0;
      if (!c[y * M.w + x] && n >= 3) M.m[y * M.w + x] = 1;
    }
  }
  return M;
}

// ---------- faixas com dither só na borda ----------
// v em [0,1] -> cor da rampa (lista de nomes). Dither xadrez numa faixa estreita (largura bw) em cada fronteira.
function band(v, ramp, x, y, bw) {
  bw = bw === undefined ? 0.12 : bw;
  const n = ramp.length;
  const t = Math.max(0, Math.min(0.99999, v)) * n;
  let i = Math.floor(t);
  const f = t - i;
  if (f > 1 - bw && i < n - 1 && ((x + y) & 1)) i++;
  else if (f < bw && i > 0 && ((x + y) & 1) === 0) i--;
  return ramp[i];
}

// ---------- saída ----------
function toRGBA(img) {
  const out = new Uint8Array(img.w * img.h * 4);
  for (let i = 0; i < img.px.length; i++) {
    const v = img.px[i];
    if (v < 0) continue;
    const c = PAL.RGB[v];
    out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = 255;
  }
  return out;
}
function savePNG(img, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, PNG.encode(img.w, img.h, toRGBA(img)));
}
function scale(img, k) {
  const o = new Img(img.w * k, img.h * k);
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.px[y * o.w + x] = img.px[Math.floor(y / k) * img.w + Math.floor(x / k)];
  return o;
}
function sheet(frames, cols) {
  const w = frames[0].w, h = frames[0].h;
  const rows = Math.ceil(frames.length / cols);
  const o = new Img(w * cols, h * rows);
  frames.forEach((f, i) => {
    if (f.w !== w || f.h !== h) throw new Error('frame de tamanho diferente');
    blit(o, f, (i % cols) * w, Math.floor(i / cols) * h);
  });
  return o;
}

// ---------- verificações ----------
// pixels opacos sem nenhum vizinho opaco (4-vizinhança)
function isolated(img) {
  const out = [];
  img.forEach((x, y, v) => {
    if (v < 0) return;
    if (img.opaque(x - 1, y) || img.opaque(x + 1, y) || img.opaque(x, y - 1) || img.opaque(x, y + 1)) return;
    out.push([x, y]);
  });
  return out;
}

module.exports = {
  Img, T, fromRows, blit, flipX, shift, recolor, outline, linePoints, pixelPerfect, line, polyline,
  mask, mget, mset, mEllipse, mPoly, mCapsule, mSmooth, band, toRGBA, savePNG, scale, sheet, isolated,
};
