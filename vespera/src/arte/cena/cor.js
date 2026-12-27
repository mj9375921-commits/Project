// Cor como [r, g, b] de 0 a 255. As misturas longas passam por OKLab para não sujar o meio do caminho.
import { limitar } from './util.js';

const lidas = new Map();
export function rgb(hex) {
  if (typeof hex !== 'string') return hex;
  let c = lidas.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    lidas.set(hex, c);
  }
  return c;
}

export const css = (c, a = 1) => {
  const [r, g, b] = rgb(c);
  return a >= 1 ? `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})` : `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${Math.max(0, a).toFixed(3)})`;
};

export function mistura(a, b, t) {
  a = rgb(a); b = rgb(b);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function vezes(a, b) {
  a = rgb(a); b = rgb(b);
  return [Math.min(255, a[0] * b[0] / 255), Math.min(255, a[1] * b[1] / 255), Math.min(255, a[2] * b[2] / 255)];
}

export function brilho(c, f) {
  c = rgb(c);
  return [Math.min(255, c[0] * f), Math.min(255, c[1] * f), Math.min(255, c[2] * f)];
}

const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const gama = (v) => 255 * limitar(v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

export function paraOk(c) {
  const [r, g, b] = rgb(c).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

export function deOk([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [gama(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gama(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gama(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
}

export function misturaOk(a, b, t) {
  const x = paraOk(a), y = paraOk(b);
  return deOk([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
}

// Tira saturação (q de 0 a 1) e multiplica a claridade (f).
export function apagar(c, q, f = 1) {
  const [L, a, b] = paraOk(c);
  return deOk([L * f, a * (1 - q), b * (1 - q)]);
}

export const claridade = (c) => paraOk(c)[0];
