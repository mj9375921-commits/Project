// Vibrafone, sino, tambores, vassourinhas e madeira: soma de modos que se apagam, mais ruído moldado.
import { TAU, hz, sorteador, curva, passaBaixa, passaAlta, aparar } from './comum.js';

/** Soma um modo amortecido: seno que nasce em zero e cai 60 dB em t60 segundos. */
function modo(x, sr, f, t60, ganho, fase = 0) {
  if (f > sr * 0.45) return;
  const r = 10 ** (-3 / (t60 * sr));
  const w = (TAU * f) / sr;
  const c = 2 * r * Math.cos(w), r2 = r * r;
  let y1 = ganho * Math.sin(fase), y2 = (ganho * Math.sin(fase - w)) / r;
  const n = Math.min(x.length, Math.ceil(t60 * sr * 1.7));
  for (let i = 0; i < n; i++) {
    x[i] += y1;
    const y = c * y1 - r2 * y2;
    y2 = y1;
    y1 = y;
  }
}

function sopro(n, s, sr, grave, agudo) {
  const r = new Float32Array(n);
  for (let i = 0; i < n; i++) r[i] = s() * 2 - 1;
  passaBaixa(passaBaixa(r, agudo, sr), agudo * 1.3, sr);
  return passaAlta(r, grave, sr);
}

export function* vibrafone(midi) {
  const sr = 32000, f0 = hz(midi), s = sorteador(7000 + midi);
  const dur = curva([[55, 3.9], [70, 3.4], [85, 2.6]], midi);
  const x = new Float32Array(Math.floor(dur * sr));
  modo(x, sr, f0, curva([[55, 7], [85, 3.2]], midi), 1);
  yield;
  modo(x, sr, f0 * 3.984, curva([[55, 1.5], [85, 0.6]], midi), curva([[55, 0.2], [85, 0.09]], midi));
  modo(x, sr, f0 * 9.71, 0.16, 0.045);
  const m = Math.floor(0.012 * sr);
  const baque = sopro(m, s, sr, 150, 900);
  for (let i = 0; i < m; i++) x[i] += 0.35 * baque[i] * (1 - i / m) ** 2;
  aparar(x, Math.floor(0.0022 * sr), Math.floor(x.length * 0.35));
  return { sr, dados: x, medir: [0, 0.6] };
}

export function* sinoDeCais(midi) {
  const sr = 22050, f0 = hz(midi);
  const x = new Float32Array(6 * sr);
  for (const [r, t60, g] of [[0.5, 9, 0.5], [0.5012, 8, 0.25], [1, 6, 0.75], [1.0018, 5, 0.3], [1.2, 5, 0.5], [1.5, 3, 0.22], [2, 3.4, 0.6], [2.51, 1.8, 0.16], [3.01, 1.4, 0.2], [4.17, 0.9, 0.12], [5.43, 0.5, 0.08]]) {
    modo(x, sr, f0 * r, t60, g);
    yield;
  }
  passaBaixa(x, 2600, sr);
  aparar(x, 40, Math.floor(x.length * 0.4));
  return { sr, dados: x, medir: [0, 0.8] };
}

const SR = 32000;
const PECAS = {
  tambor(x, s) {
    let fase = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / SR;
      fase += (TAU * (57 + 34 * Math.exp(-t / 0.028))) / SR;
      x[i] = Math.sin(fase) * Math.exp(-t / 0.2) + 0.35 * Math.sin(fase * 1.59) * Math.exp(-t / 0.075) + 0.22 * Math.sin(fase * 2.3) * Math.exp(-t / 0.045);
    }
    const b = sopro(Math.floor(0.02 * SR), s, SR, 60, 700);
    for (let i = 0; i < b.length; i++) x[i] += 0.9 * b[i] * (1 - i / b.length) ** 2;
  },
  surdo(x, s) {
    let fase = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / SR;
      fase += (TAU * (104 + 26 * Math.exp(-t / 0.03))) / SR;
      x[i] = Math.sin(fase) * Math.exp(-t / 0.11) + 0.4 * Math.sin(fase * 1.59) * Math.exp(-t / 0.05) + 0.2 * Math.sin(fase * 2.14) * Math.exp(-t / 0.03);
    }
    const b = sopro(Math.floor(0.012 * SR), s, SR, 200, 1800);
    for (let i = 0; i < b.length; i++) x[i] += 0.6 * b[i] * (1 - i / b.length) ** 2;
  },
  varre(x, s) {
    const r = sopro(x.length, s, SR, 1400, 5200);
    for (let i = 0; i < x.length; i++) {
      const u = i / x.length;
      x[i] = r[i] * Math.sin(Math.PI * u ** 0.6) ** 1.5 * (0.85 + 0.15 * Math.sin(TAU * 21 * u));
    }
  },
  toque(x, s) {
    const r = sopro(x.length, s, SR, 900, 5600);
    for (let i = 0; i < x.length; i++) x[i] = r[i] * (Math.exp(-i / SR / 0.022) + 0.25 * Math.exp(-i / SR / 0.07));
    modo(x, SR, 188, 0.16, 0.12);
    modo(x, SR, 331, 0.1, 0.08);
  },
  madeira(x) {
    modo(x, SR, 890, 0.1, 1);
    modo(x, SR, 2130, 0.05, 0.35);
    modo(x, SR, 3380, 0.025, 0.12);
  },
  caixeta(x) {
    modo(x, SR, 1190, 0.075, 1);
    modo(x, SR, 2790, 0.04, 0.3);
  },
  ganza(x, s) {
    const r = sopro(x.length, s, SR, 4200, 8200);
    for (let i = 0; i < x.length; i++) {
      const t = i / SR;
      x[i] = r[i] * (1 - Math.exp(-t / 0.007)) * Math.exp(-t / 0.024);
    }
  },
  elo(x) { // um elo de ferro batendo em outro, longe
    for (const [f, t, g] of [[1370, 0.55, 0.5], [2216, 0.4, 0.6], [3105, 0.3, 0.4], [4390, 0.2, 0.25], [741, 0.3, 0.25]]) modo(x, SR, f, t, g);
  },
};
export const DURACAO = { tambor: 1, surdo: 0.55, varre: 0.36, toque: 0.24, madeira: 0.14, caixeta: 0.11, ganza: 0.12, elo: 0.75 };

export function* bateria(peca) {
  const x = new Float32Array(Math.floor(DURACAO[peca] * SR));
  PECAS[peca](x, sorteador(8000 + peca.length * 31 + peca.charCodeAt(0)));
  aparar(x, 12, Math.floor(x.length * 0.25));
  return { sr: SR, dados: x, medir: [0, Math.min(0.12, DURACAO[peca])] };
}

/** Sala de pedra: reflexões soltas e depois uma cauda em que o agudo morre antes do grave. */
export function* sala(sr) {
  const n = Math.floor(2.3 * sr);
  const lados = [];
  for (let lado = 0; lado < 2; lado++) {
    const s = sorteador(9001 + lado * 77);
    const h = new Float32Array(n);
    const k1 = 1 - Math.exp((-TAU * 450) / sr), k2 = 1 - Math.exp((-TAU * 2600) / sr), k3 = 1 - Math.exp((-TAU * 7500) / sr);
    const q1 = 10 ** (-3 / (2.2 * sr)), q2 = 10 ** (-3 / (1.8 * sr)), q3 = 10 ** (-3 / (0.75 * sr));
    let a = 0, b = 0, c = 0, e1 = 0.75, e2 = 1, e3 = 0.8;
    const pre = Math.floor(0.016 * sr);
    for (let i = pre; i < n; i++) {
      const w = s() * 2 - 1;
      c += k3 * (w - c);
      a += k1 * (c - a);
      b += k2 * (c - b);
      h[i] = (a * e1 + (b - a) * e2 + (c - b) * e3) * (1 - Math.exp(-(i - pre) / (0.02 * sr)));
      e1 *= q1; e2 *= q2; e3 *= q3;
      if ((i & 32767) === 0) yield;
    }
    for (let k = 0; k < 13; k++) {
      const t = 0.011 + 0.068 * ((k + s()) / 13);
      const i = Math.floor(t * sr);
      const g = (0.9 * (s() < 0.5 ? -1 : 1) * 0.012) / (t + 0.01);
      h[i] += g; h[i + 1] += g * 0.7; h[i + 2] += g * 0.3;
    }
    passaAlta(passaAlta(h, 170, sr), 110, sr);
    aparar(h, 0, Math.floor(0.3 * sr));
    let e = 0;
    for (let i = 0; i < n; i++) e += h[i] * h[i];
    const g = 1 / Math.sqrt(e);
    for (let i = 0; i < n; i++) h[i] *= g;
    lados.push(h);
    yield;
  }
  return lados;
}
