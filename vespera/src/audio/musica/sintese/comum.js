// Ferramentas de som usadas por todos os instrumentos. JS puro: não toca em AudioContext.

export const TAU = Math.PI * 2;
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** Sorteio com semente (mulberry32): as amostras saem idênticas em toda máquina. */
export function sorteador(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Interpola numa curva de pontos [[x, y], …] em ordem crescente de x. */
export function curva(pontos, x) {
  if (x <= pontos[0][0]) return pontos[0][1];
  for (let i = 1; i < pontos.length; i++) {
    const [x1, y1] = pontos[i];
    if (x <= x1) {
      const [x0, y0] = pontos[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return pontos[pontos.length - 1][1];
}

/** Passa-baixa de um polo, no lugar. */
export function passaBaixa(x, corte, sr) {
  const k = 1 - Math.exp((-TAU * corte) / sr);
  let y = 0;
  for (let i = 0; i < x.length; i++) x[i] = y += k * (x[i] - y);
  return x;
}

/** Passa-alta de um polo, no lugar. */
export function passaAlta(x, corte, sr) {
  const k = 1 - Math.exp((-TAU * corte) / sr);
  let y = 0;
  for (let i = 0; i < x.length; i++) {
    y += k * (x[i] - y);
    x[i] -= y;
  }
  return x;
}

/** Entrada e saída suaves para a amostra nunca começar ou acabar com degrau. */
export function aparar(x, entrada, saida) {
  const n = x.length;
  for (let i = 0; i < entrada; i++) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / entrada);
  for (let i = 0; i < saida; i++) x[n - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / saida);
  return x;
}

/**
 * Força aparente de um trecho: RMS depois de tirar o grave, como o ouvido faz.
 * Serve para que todas as notas de um instrumento, e todos os instrumentos, partam do mesmo volume.
 */
export function forca(x, sr, inicio, fim) {
  const k = 1 - Math.exp((-TAU * 170) / sr);
  let y = 0, soma = 0;
  const a = Math.max(0, Math.floor(inicio * sr));
  const b = Math.min(x.length, Math.floor(fim * sr));
  for (let i = 0; i < b; i++) {
    y += k * (x[i] - y);
    if (i >= a) soma += (x[i] - y) ** 2 + 0.06 * x[i] * x[i];
  }
  return Math.sqrt(soma / Math.max(1, b - a));
}

const N = 2048;
const SENO = new Float32Array(N + 1);
for (let i = 0; i <= N; i++) SENO[i] = Math.sin((TAU * i) / N);

/** Um ciclo de onda a partir das amplitudes dos harmônicos (índice 1 = fundamental). */
export function cicloDeOnda(amplitudes, fases) {
  const t = new Float32Array(N + 1);
  for (let h = 1; h < amplitudes.length; h++) {
    const a = amplitudes[h];
    if (!a) continue;
    let p = Math.floor((fases ? fases[h] : 0) * N) & (N - 1);
    for (let i = 0; i < N; i++) {
      t[i] += a * SENO[p];
      p = (p + h) & (N - 1);
    }
  }
  t[N] = t[0];
  return t;
}

/** Ruído de laço perfeito: filtrado em círculo, o fim emenda no começo. */
export function ruidoCircular(n, sorteio, grave, agudo, sr) {
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = sorteio() * 2 - 1;
  const kb = 1 - Math.exp((-TAU * agudo) / sr);
  const ka = 1 - Math.exp((-TAU * grave) / sr);
  let b1 = 0, b2 = 0, a1 = 0;
  const y = new Float32Array(n);
  for (let volta = 0; volta < 2; volta++) {
    for (let i = 0; i < n; i++) {
      b1 += kb * (x[i] - b1);
      b2 += kb * (b1 - b2);
      a1 += ka * (b2 - a1);
      if (volta) y[i] = b2 - a1;
    }
  }
  return y;
}
