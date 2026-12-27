// Violão, bandolim e contrabaixo: guia de onda (Karplus-Strong estendido).
// O corpo do instrumento entra na excitação ("síntese comutada"): o pulso do dedo já passa pela madeira
// antes de correr na corda, e a caixa responde de graça, sem um banco de filtros por nota.
import { TAU, hz, sorteador, curva, passaBaixa, passaAlta, aparar } from './comum.js';

/** Resposta curta da caixa: soma de modos [frequência, Q, ganho] mais um caminho direto. */
export function criarCaixa(sr, { modos, densos, dur, dedo, chiado, semente }) {
  const sorteio = sorteador(semente);
  const todos = modos.slice();
  // Acima dos primeiros modos a madeira tem ressonâncias demais para medir uma a uma: sorteadas, mas sempre as mesmas.
  for (let f = densos.de; f < densos.ate; f += densos.passo * (0.6 + 0.8 * sorteio())) {
    const queda = (densos.de / f) ** densos.queda;
    todos.push([f, densos.q * (0.7 + 0.6 * sorteio()), densos.ganho * queda * (0.5 + sorteio())]);
  }
  const n = Math.floor(dur * sr);
  const h = new Float32Array(n);
  h[0] = 1;
  for (const [f, q, ganho] of todos) {
    const alfa = (Math.PI * f) / q;
    const r = Math.exp(-alfa / sr);
    const w = (TAU * f) / sr;
    // Todos os modos entram em cosseno e com o mesmo sinal, como na mobilidade de uma estrutura passiva:
    // assim a caixa tem picos, mas nunca um buraco que engula a fundamental de alguma nota.
    const a = ((2 * alfa) / sr) * ganho;
    const c = 2 * r * Math.cos(w);
    const r2 = r * r;
    let y1 = a;
    let y2 = (a * Math.cos(w)) / r;
    const fim = Math.min(n, Math.ceil((sr * 9) / alfa));
    for (let i = 0; i < fim; i++) {
      h[i] += y1;
      const y = c * y1 - r2 * y2;
      y2 = y1;
      y1 = y;
    }
  }
  passaBaixa(h, dedo, sr);
  passaBaixa(h, dedo * 1.6, sr);

  // O raspar da pele ou da palheta na corda, também através da caixa.
  const m = Math.floor(chiado.dur * sr);
  const r = new Float32Array(n);
  const grao = new Float32Array(m);
  for (let i = 0; i < m; i++) grao[i] = (sorteio() * 2 - 1) * (1 - i / m) ** 2;
  passaBaixa(grao, chiado.agudo, sr);
  passaAlta(grao, chiado.grave, sr);
  const curto = Math.min(n - m, Math.floor(0.03 * sr));
  for (let i = 0; i < m; i++) {
    const g = grao[i];
    for (let j = 0; j < curto; j++) r[i + j] += g * h[j];
  }
  const soma = new Float32Array(n);
  let s = 0;
  for (let i = 0; i < n; i++) soma[i] = s += h[i];
  return { soma, chiado: r, n };
}

/** Perda por volta na corda: um polo que cumpre dois tempos de queda, o da fundamental e o do agudo. */
function perdas(f0, sr, t60, fAgudo, t60Agudo) {
  const w0 = (TAU * f0) / sr;
  const wa = (TAU * Math.min(fAgudo, sr * 0.4)) / sr;
  const g0 = 10 ** (-3 / (f0 * t60));
  const ga = 10 ** (-3 / (f0 * t60Agudo));
  const alvo = (ga / g0) ** 2;
  let lo = 0, hi = 0.98;
  for (let i = 0; i < 50; i++) {
    const a = (lo + hi) / 2;
    const razao = (1 - 2 * a * Math.cos(w0) + a * a) / (1 - 2 * a * Math.cos(wa) + a * a);
    if (razao > alvo) lo = a; else hi = a;
  }
  const a = (lo + hi) / 2;
  const g = Math.min(0.99999, (g0 * Math.sqrt(1 - 2 * a * Math.cos(w0) + a * a)) / (1 - a));
  return { a, b: g * (1 - a), atraso: Math.atan2(a * Math.sin(w0), 1 - a * Math.cos(w0)) / w0 };
}

/** Uma corda dedilhada, somada em `saida`. Gerador: devolve o controle de tempos em tempos. */
function* corda(saida, sr, caixa, { f0, t60, fAgudo, t60Agudo, beta, chiado, ganho, atraso = 0 }) {
  const { a, b, atraso: atrasoFiltro } = perdas(f0, sr, t60, fAgudo, t60Agudo);
  const periodo = sr / f0;
  const w0 = TAU / periodo;
  const inteiro = Math.floor(periodo - atrasoFiltro - 0.3);
  const fracao = periodo - atrasoFiltro - inteiro;
  // Passa-tudo que completa a fração de amostra que falta: a afinação exata mora aqui.
  const c = Math.sin(((1 - fracao) * w0) / 2) / Math.sin(((1 + fracao) * w0) / 2);

  // Força no cavalete de uma corda puxada num ponto: onda retangular de largura beta.
  const { soma, chiado: raspa, n: m } = caixa;
  const largura = beta * periodo;
  const k1 = 1 / (1 - beta);
  const k2 = beta / (1 - beta);
  const ate = Math.min(saida.length, Math.floor(m + periodo + 2));
  const lerSoma = (p) => {
    if (p <= 0) return 0;
    const i = Math.floor(p);
    if (i >= m - 1) return soma[m - 1];
    return soma[i] + (soma[i + 1] - soma[i]) * (p - i);
  };

  const linha = new Float32Array(inteiro);
  let i = 0, baixa = 0, ax = 0, ay = 0;
  const n = saida.length;
  for (let k = atraso; k < n; k++) {
    baixa = b * linha[i] + a * baixa;
    const y = c * baixa + ax - c * ay;
    ax = baixa;
    ay = y;
    const q = k - atraso;
    let v = y;
    if (q < ate) v += lerSoma(q) - k1 * lerSoma(q - largura) + k2 * lerSoma(q - periodo) + (q < m ? chiado * raspa[q] : 0);
    linha[i] = v;
    if (++i === inteiro) i = 0;
    saida[k] += ganho * v;
    if ((k & 32767) === 32767) yield;
  }
}

export const VIOLAO = {
  sr: 32000, semente: 11,
  caixa: {
    modos: [[99, 15, 1.5], [193, 20, 1.9], [231, 24, 1.1], [283, 26, 0.9], [371, 28, 1.05], [423, 30, 0.8], [508, 30, 0.85], [602, 32, 0.7]],
    densos: { de: 690, ate: 5200, passo: 105, q: 34, ganho: 0.75, queda: 0.45 },
    dur: 0.24, dedo: 3300, chiado: { dur: 0.006, grave: 500, agudo: 4200 },
  },
};
export const BANDOLIM = {
  sr: 44100, semente: 23,
  caixa: {
    modos: [[212, 12, 0.9], [415, 18, 1.5], [548, 20, 1.2], [742, 20, 1.1], [931, 22, 0.9]],
    densos: { de: 1080, ate: 7500, passo: 170, q: 30, ganho: 0.85, queda: 0.3 },
    dur: 0.12, dedo: 6200, chiado: { dur: 0.0025, grave: 1500, agudo: 9000 },
  },
};
export const CONTRABAIXO = {
  sr: 22050, semente: 37,
  caixa: {
    modos: [[61, 9, 0.9], [99, 13, 1.5], [147, 14, 1.1], [205, 16, 1.2], [288, 18, 0.9], [395, 18, 0.8]],
    densos: { de: 500, ate: 2600, passo: 110, q: 20, ganho: 0.55, queda: 0.8 },
    dur: 0.34, dedo: 1250, chiado: { dur: 0.012, grave: 150, agudo: 1500 },
  },
};

const caixas = new Map();
function caixaDe(receita) {
  if (!caixas.has(receita)) caixas.set(receita, criarCaixa(receita.sr, { ...receita.caixa, semente: receita.semente }));
  return caixas.get(receita);
}
/** Depois do preparo as caixas não servem mais para nada. */
export function esquecerCaixas() {
  caixas.clear();
}

export function* violao(midi) {
  const { sr } = VIOLAO;
  const caixa = caixaDe(VIOLAO);
  yield;
  const s = sorteador(1000 + midi);
  const f0 = hz(midi);
  const dur = curva([[38, 4.3], [50, 3.9], [62, 3.2], [74, 2.3], [80, 1.9]], midi);
  const x = new Float32Array(Math.floor(dur * sr));
  const t60 = curva([[38, 6.2], [50, 5], [62, 3.7], [74, 2.3], [80, 1.7]], midi);
  const t60Agudo = curva([[38, 0.85], [54, 0.75], [57, 0.5], [80, 0.42]], midi);
  const beta = 0.2 + 0.06 * s();
  // Duas polarizações da corda: uma cai depressa, a outra fica cantando e bate de leve com a primeira.
  yield* corda(x, sr, caixa, { f0: f0 * 2 ** (-0.35 / 1200), t60: t60 * 0.62, fAgudo: 2600, t60Agudo, beta, chiado: 0.55, ganho: 0.72 });
  yield* corda(x, sr, caixa, { f0: f0 * 2 ** (0.75 / 1200), t60: t60 * 1.25, fAgudo: 2600, t60Agudo: t60Agudo * 0.8, beta: beta * 0.92, chiado: 0, ganho: 0.36 });
  passaAlta(x, 45, sr);
  aparar(x, 8, Math.floor(x.length * 0.3));
  return { sr, dados: x, medir: [0, 0.45] };
}

export function* bandolim(midi) {
  const { sr } = BANDOLIM;
  const caixa = caixaDe(BANDOLIM);
  yield;
  const s = sorteador(2000 + midi);
  const f0 = hz(midi);
  const dur = curva([[55, 2.3], [67, 1.9], [79, 1.4], [88, 1.05]], midi);
  const x = new Float32Array(Math.floor(dur * sr));
  const t60 = curva([[55, 2.7], [67, 2.1], [79, 1.4], [88, 0.95]], midi);
  const t60Agudo = curva([[55, 0.62], [79, 0.42], [88, 0.36]], midi);
  const beta = 0.13 + 0.03 * s();
  // Par de cordas em uníssono imperfeito: a palheta alcança a segunda um nada depois.
  const meio = 0.7 + 0.5 * s();
  yield* corda(x, sr, caixa, { f0: f0 * 2 ** (-meio / 1200), t60, fAgudo: 4500, t60Agudo, beta, chiado: 0.9, ganho: 0.62 });
  yield* corda(x, sr, caixa, { f0: f0 * 2 ** (meio / 1200), t60: t60 * 1.1, fAgudo: 4500, t60Agudo, beta: beta * 1.05, chiado: 0.5, ganho: 0.4, atraso: Math.floor(0.0013 * sr) });
  passaAlta(x, 110, sr);
  aparar(x, 5, Math.floor(x.length * 0.3));
  return { sr, dados: x, medir: [0, 0.3] };
}

export function* contrabaixo(midi) {
  const { sr } = CONTRABAIXO;
  const caixa = caixaDe(CONTRABAIXO);
  yield;
  const s = sorteador(3000 + midi);
  const f0 = hz(midi);
  const dur = curva([[28, 3.1], [40, 2.6], [54, 1.9]], midi);
  const x = new Float32Array(Math.floor(dur * sr));
  const t60 = curva([[28, 4], [40, 3], [54, 1.9]], midi);
  const beta = 0.17 + 0.04 * s();
  yield* corda(x, sr, caixa, { f0: f0 * 2 ** (-0.4 / 1200), t60: t60 * 0.7, fAgudo: 900, t60Agudo: 0.5, beta, chiado: 0.5, ganho: 0.75 });
  yield* corda(x, sr, caixa, { f0: f0 * 2 ** (0.9 / 1200), t60: t60 * 1.2, fAgudo: 900, t60Agudo: 0.42, beta: beta * 0.9, chiado: 0, ganho: 0.35 });
  passaAlta(passaAlta(x, 48, sr), 40, sr); // o subgrave só gasta volume: caixinha nenhuma o toca
  aparar(x, 24, Math.floor(x.length * 0.3));
  return { sr, dados: x, medir: [0, 0.45] };
}
