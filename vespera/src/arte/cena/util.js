// Números, ruído com semente e curvas de tempo. Nada aqui usa Math.random.
export const TAU = Math.PI * 2;
export const limitar = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const entre = (a, b, t) => a + (b - a) * t;
export const inverso = (a, b, v) => limitar((v - a) / (b - a || 1e-9));
export const degrau = (a, b, v) => { const t = inverso(a, b, v); return t * t * (3 - 2 * t); };
export const numero = (v, padrao = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : padrao);

export function sorteador(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function semente(texto) {
  let h = 2166136261;
  for (const c of String(texto)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Valor pseudoaleatório fixo para um inteiro: igual em todo quadro.
export function fixo(n) {
  let t = (n * 374761393 + 668265263) | 0;
  t = Math.imul(t ^ (t >>> 13), 1274126177);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}

export function ruido(x, s = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return entre(fixo(i + s * 7919), fixo(i + 1 + s * 7919), u) * 2 - 1;
}

export const saida = (t) => 1 - (1 - t) ** 3;
export const entrada = (t) => t * t * t;
export const vaivem = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const suave = (t) => t * t * (3 - 2 * t);
export const saidaSuave = (t) => 1 - (1 - t) ** 2;

export function novaTela(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}
