// Acordeão, clarinete e cordas de arco: ondas de laço perfeito.
// Toda voz completa um número inteiro de ciclos no laço, então a nota longa nunca estala nem "respira" errado.
import { TAU, hz, sorteador, cicloDeOnda, ruidoCircular, curva } from './comum.js';

const BLOCO = 32;

/**
 * vozes: [{ passo, ganho, oitava, vibrato, giro }]. `passo` = ciclos a mais (ou a menos) por laço em relação à nota;
 * `vibrato` em cents, `giro` em voltas por laço. Devolve ataque + laço.
 */
function* sustentar({ sr, f0, ataque, laco, vozes, macia, cheia, subida, ruido, semente }) {
  const s = sorteador(semente);
  const media = vozes.reduce((a, v) => a + v.passo, 0) / vozes.length;
  const ciclos = Math.round((f0 * laco) / 1);
  // O laço é escolhido para que a média das vozes caia exatamente na nota.
  const L = Math.round(((ciclos + media) * sr) / f0);
  const A = Math.floor(ataque * sr / BLOCO) * BLOCO;
  const n = A + L + 8;
  const x = new Float32Array(n);
  const mistura = new Float32Array(A + 1);
  const forma = new Float32Array(A + 1);
  for (let i = 0; i <= A; i++) {
    const u = i / A;
    forma[i] = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, u / subida));
    mistura[i] = u * u * (3 - 2 * u);
  }
  for (const v of vozes) {
    const total = (ciclos + v.passo) * (v.oitava || 1);
    const fase = s();
    const prof = v.vibrato ? (total * v.vibrato * 0.000578) / (TAU * v.giro) : 0;
    const f1 = s() * TAU, f2 = s() * TAU;
    const onda = 1 + Math.floor(s() * 3);
    const em = (i) => {
      const u = (i - A) / L;
      return fase + total * u + (prof ? prof * Math.sin(TAU * v.giro * u + f1) : 0) + 0.03 * Math.sin(TAU * onda * u + f2);
    };
    let p0 = em(0);
    for (let i = 0; i < n; i += BLOCO) {
      const p1 = em(i + BLOCO);
      const d = (p1 - p0) / BLOCO;
      let p = p0 - Math.floor(p0);
      const g = v.ganho * (1 + 0.07 * Math.sin((TAU * onda * (i - A)) / L + f1));
      const ate = Math.min(n, i + BLOCO);
      for (let k = i; k < ate; k++) {
        const q = p * 2048;
        const j = q | 0;
        const r = q - j;
        const c = cheia[j] + (cheia[j + 1] - cheia[j]) * r;
        if (k < A) {
          const m = macia[j] + (macia[j + 1] - macia[j]) * r;
          x[k] += g * forma[k] * (m + (c - m) * mistura[k]);
        } else x[k] += g * c;
        p += d;
        if (p >= 1) p -= 1;
      }
      p0 = p1;
      if ((i & 16383) === 0) yield;
    }
  }
  if (ruido) {
    const r = ruidoCircular(L, s, ruido.grave, ruido.agudo, sr);
    yield;
    for (let i = 0; i < n; i++) {
      const j = (((i - A) % L) + L) % L;
      x[i] += ruido.ganho * r[j] * (i < A ? forma[i] * (1 + 1.2 * (1 - i / A)) : 1);
    }
  }
  return { sr, dados: x, laco: [A / sr, (A + L) / sr], medir: [ataque, ataque + Math.min(0.6, L / sr)] };
}

const fasesDe = (s, n) => Array.from({ length: n + 1 }, () => s());
const sino = (f, centro, largura) => Math.exp(-(Math.log2(f / centro) ** 2) / (2 * largura * largura));

export function* acordeao(midi) {
  const sr = 32000, f0 = hz(midi), s = sorteador(4000 + midi);
  const nh = Math.min(48, Math.floor(9500 / f0));
  const cheia = [0], macia = [0];
  for (let h = 1; h <= nh; h++) {
    const f = f0 * h;
    const a = (h ** -0.8 / (1 + (f / 2300) ** 2)) * (0.75 + 0.5 * s()) * (1 + 0.6 * sino(f, 950, 0.5));
    cheia.push(a);
    macia.push(a / (1 + (f / 1100) ** 2));
  }
  const fases = fasesDe(s, nh);
  const laco = curva([[45, 1.9], [80, 1.5]], midi);
  const batida = curva([[45, 0.9], [60, 1.7], [80, 2.8]], midi); // tremor entre as palhetas, em Hz
  const passo = Math.max(1, Math.round((batida * laco) / 1));
  return yield* sustentar({
    sr, f0, ataque: curva([[45, 0.17], [80, 0.1]], midi), laco, subida: 0.75, semente: 4100 + midi,
    macia: cicloDeOnda(macia, fases), cheia: cicloDeOnda(cheia, fases),
    vozes: [{ passo: 0, ganho: 0.62 }, { passo, ganho: 0.42 }],
    ruido: { grave: 600, agudo: 3200, ganho: 0.02 },
  });
}

export function* clarinete(midi) {
  const sr = 32000, f0 = hz(midi), s = sorteador(5000 + midi);
  const nh = Math.min(30, Math.floor(8500 / f0));
  const par0 = curva([[60, 0.05], [70, 0.12], [80, 0.3]], midi);
  const cheia = [0], macia = [0];
  for (let h = 1; h <= nh; h++) {
    const f = f0 * h;
    const env = h ** -0.95 / (1 + (f / 1750) ** 3);
    const par = Math.min(1, par0 + (f / 3200) ** 2);
    const a = env * (h % 2 ? 1 : par) * (0.85 + 0.3 * s());
    cheia.push(a);
    macia.push(a / (1 + (f / 700) ** 2));
  }
  const fases = fasesDe(s, nh);
  return yield* sustentar({
    sr, f0, ataque: 0.13, laco: 1.7, subida: 0.55, semente: 5100 + midi,
    macia: cicloDeOnda(macia, fases), cheia: cicloDeOnda(cheia, fases),
    vozes: [{ passo: 0, ganho: 1, vibrato: 2.5, giro: 3 }],
    ruido: { grave: 900, agudo: 3800, ganho: 0.022 },
  });
}

export function* cordas(midi) {
  const sr = 24000, f0 = hz(midi), s = sorteador(6000 + midi);
  const nh = Math.min(60, Math.floor(7500 / f0));
  const cheia = [0], macia = [0];
  for (let h = 1; h <= nh; h++) {
    const f = f0 * h;
    const corpo = 0.55 + 0.8 * sino(f, 230, 0.35) + 0.7 * sino(f, 480, 0.3) + 0.35 * sino(f, 1000, 0.3) + 0.45 * sino(f, 2100, 0.35);
    const a = ((1 / h) * corpo * (0.8 + 0.4 * s())) / (1 + (f / 2800) ** 2);
    cheia.push(a);
    macia.push(a / (1 + (f / 800) ** 2));
  }
  const fases = fasesDe(s, nh);
  const laco = 3.1;
  const cent = f0 * 0.000578 * laco; // ciclos por laço que valem um cent
  const naipe = [-7, -3, 2, 6, 0].map((c) => ({
    passo: Math.round((c + 2 * s()) * cent), ganho: 0.4 + 0.15 * s(), vibrato: 7 + 6 * s(), giro: 15 + Math.floor(4 * s()),
  }));
  return yield* sustentar({
    sr, f0, ataque: 0.3, laco, subida: 0.85, semente: 6100 + midi,
    macia: cicloDeOnda(macia, fases), cheia: cicloDeOnda(cheia, fases), vozes: naipe,
    ruido: { grave: 500, agudo: 2600, ganho: 0.03 },
  });
}
