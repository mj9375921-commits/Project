// Efeitos do porto, sintetizados por modelos físicos simples: corpos que ressoam ao golpe, ruído esculpido,
// bolhas, sopro em buzina e salas. Cada receita é uma função geradora que devolve o controle (yield) entre
// camadas, para a página continuar lisa enquanto os sons são preparados em memória.

const TAU = Math.PI * 2;
export const CHEIA = 48000;
export const MEIA = 24000; // basta para sons escuros e gasta metade da memória

export const dB = (v) => 10 ** (v / 20);
export const semitons = (n) => 2 ** (n / 12);
export const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ───────────── Bancada: ferramentas de síntese ───────────── */

/** Sorteio com semente (mulberry32), para cada variação nascer sempre igual e poder ser medida. */
export function acaso(semente) {
  let s = semente >>> 0;
  const q = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  q.entre = (a, b) => a + (b - a) * q();
  q.vario = (x) => 1 + (q() * 2 - 1) * x;
  return q;
}

/** Dois canais e uma taxa. */
export class Fita {
  constructor(duracao, sr) {
    this.sr = sr;
    this.n = Math.ceil(duracao * sr);
    this.esq = new Float32Array(this.n);
    this.dir = new Float32Array(this.n);
  }

  somar(mono, em = 0, ganho = 1, pan = 0) {
    const i0 = Math.round(em * this.sr);
    const [ge, gd] = lados(pan);
    const fim = Math.min(mono.length, this.n - i0);
    for (let i = Math.max(0, -i0); i < fim; i++) {
      this.esq[i0 + i] += mono[i] * ganho * ge;
      this.dir[i0 + i] += mono[i] * ganho * gd;
    }
  }
}

function lados(pan) {
  const a = (limitar(pan, -1, 1) + 1) * Math.PI / 4;
  return [Math.cos(a) * Math.SQRT2, Math.sin(a) * Math.SQRT2];
}

/** Percorre trechos [[s, valor], …] escrevendo uma reta entre as âncoras já transformadas por `ida`. */
function trechos(pontos, n, sr, ida, volta) {
  const saida = new Float32Array(n);
  let i = 0;
  for (let k = 0; k < pontos.length - 1 && i < n; k++) {
    const fim = Math.min(n, Math.ceil(pontos[k + 1][0] * sr));
    const v0 = ida(pontos[k][1]), v1 = ida(pontos[k + 1][1]);
    const passos = Math.max(1, (pontos[k + 1][0] - pontos[k][0]) * sr);
    volta(saida, i, fim, v0, v1, passos, i - pontos[k][0] * sr);
    i = Math.max(i, fim);
  }
  return i < n ? saida.fill(pontos[pontos.length - 1][1], i) : saida;
}

/** Nível ao longo do tempo, com curva quadrática (soa natural em decaimentos). */
export const nivelar = (pontos, n, sr) => trechos(pontos, n, sr, Math.sqrt, (s, de, ate, v0, v1, passos, ja) => {
  const d = (v1 - v0) / passos;
  let v = v0 + d * ja;
  for (let i = de; i < ate; i++) { s[i] = v * v; v += d; }
});

/** Frequência ao longo do tempo, interpolada em oitavas. Aceita um número fixo. */
export const caminho = (pontos, n, sr) => (typeof pontos === 'number' ? new Float32Array(n).fill(pontos) : trechos(pontos, n, sr, Math.log, (s, de, ate, v0, v1, passos, ja) => {
  const razao = Math.exp((v1 - v0) / passos);
  let v = Math.exp(v0 + (v1 - v0) * ja / passos);
  for (let i = de; i < ate; i++) { s[i] = v; v *= razao; }
}));

const SENOS = new Float32Array(4098).map((_, i) => Math.sin(TAU * i / 4096));
/** Seno de uma fase em voltas (0 a 1), por tabela. */
function seno(fase) {
  const x = (fase - Math.floor(fase)) * 4096, i = x | 0;
  return SENOS[i] + (SENOS[i + 1] - SENOS[i]) * (x - i);
}

/** Filtro de estado variável (TPT), estável com frequência em movimento. Altera `x` no lugar, inteiro ou por trecho. */
export function filtrar(x, sr, tipo, freq, q = 0.7, { de = 0, ate = x.length, memoria = null } = {}) {
  const movel = typeof freq !== 'number';
  const k = 1 / q;
  let e1 = memoria?.[0] ?? 0, e2 = memoria?.[1] ?? 0, a1 = 0, a2 = 0, a3 = 0;
  const afinar = (f) => {
    const g = Math.tan(Math.PI * Math.min(f, sr * 0.46) / sr);
    a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2;
  };
  afinar(movel ? freq[de] : freq);
  const alta = tipo === 'alta', baixa = tipo === 'baixa';
  for (let i = de; i < ate; i++) {
    if (movel && (i & 31) === 0) afinar(freq[i]);
    const v0 = x[i];
    const v3 = v0 - e2;
    const v1 = a1 * e1 + a2 * v3;
    const v2 = e2 + a2 * e1 + a3 * v3;
    e1 = 2 * v1 - e1;
    e2 = 2 * v2 - e2;
    x[i] = baixa ? v2 : alta ? v0 - k * v1 - v2 : k * v1;
  }
  if (memoria) { memoria[0] = e1; memoria[1] = e2; }
  return x;
}

/** O mesmo filtro, aos pedaços: para sons de vários segundos. */
export function* filtrarAosPoucos(x, sr, tipo, freq, q) {
  const memoria = [0, 0];
  for (let de = 0; de < x.length; de += 32768) { filtrar(x, sr, tipo, freq, q, { de, ate: Math.min(x.length, de + 32768), memoria }); yield; }
}

/** Realce ou corte em sino (RBJ). Altera `x` no lugar. */
export function realcar(x, sr, freq, ganhoDb, q = 1) {
  const A = 10 ** (ganhoDb / 40);
  const w = TAU * freq / sr;
  const al = Math.sin(w) / (2 * q);
  const a0 = 1 + al / A;
  const b0 = (1 + al * A) / a0, b1 = (-2 * Math.cos(w)) / a0, b2 = (1 - al * A) / a0, a2 = (1 - al / A) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    const y = b0 * v + b1 * x1 + b2 * x2 - b1 * y1 - a2 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y;
    x[i] = y;
  }
  return x;
}

export function ruido(n, q) {
  const x = new Float32Array(n);
  let s = (q() * 4294967296) | 0;
  for (let i = 0; i < n; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) | 0;
    x[i] = s * 4.656612873077393e-10;
  }
  return x;
}

/**
 * Golpeia um corpo. `modos` = [[Hz, decaimento em s, amplitude, lado], …].
 * `contato` é quanto tempo o martelo encosta: longo (borracha, feltro) abafa os agudos; curto (ferro) os acende.
 */
export function golpear(fita, em, modos, { forca = 1, contato = 0.001, pan = 0, largura = 0.3, afina = 1, dura = 1 } = {}) {
  const { sr, esq, dir } = fita;
  const i0 = Math.round(em * sr);
  if (i0 < 0 || i0 >= fita.n) return;
  const nc = Math.max(3, Math.round(contato * sr));
  const pulso = new Float32Array(nc);
  let area = 0;
  for (let i = 0; i < nc; i++) area += pulso[i] = 0.5 - 0.5 * Math.cos(TAU * (i + 1) / (nc + 1));
  for (let m = 0; m < modos.length; m++) {
    const [hz, tau, amp, lado = 0] = modos[m];
    const f = hz * afina;
    if (f > sr * 0.45) continue;
    const w = TAU * f / sr;
    const r = Math.exp(-1 / (tau * dura * sr));
    const c1 = 2 * r * Math.cos(w), c2 = -r * r;
    const g = amp * forca * Math.sin(w) / area;
    const [ge, gd] = lados(pan + lado * largura);
    const fim = Math.min(fita.n - i0, nc + Math.ceil(tau * dura * sr * 9.2));
    let y1 = 0, y2 = 0;
    for (let i = 0; i < fim; i++) {
      const y = c1 * y1 + c2 * y2 + (i < nc ? g * pulso[i] : 0);
      y2 = y1; y1 = y;
      esq[i0 + i] += y * ge;
      dir[i0 + i] += y * gd;
    }
  }
}

/** Madeira: a perda por ciclo é quase constante, então o agudo morre muito antes do grave. */
export function madeira(q, base, { modos = 9, perda = 0.045, queda = 0.75 } = {}) {
  const razoes = [1, 1.57, 2.16, 2.83, 3.71, 4.9, 6.4, 8.6, 11.3, 14.9, 19.2];
  return razoes.slice(0, modos).map((r, i) => {
    const f = base * r * q.vario(0.035);
    return [f, 1 / (Math.PI * f * perda * q.vario(0.2)), queda ** i * q.entre(0.7, 1), q.entre(-1, 1)];
  });
}

/** Ferro grosso: modos tortos, próximos, que duram parecido. */
export function ferro(q, base, { modos = 12, tau = 0.07, queda = 0.88 } = {}) {
  const razoes = [1, 1.62, 2.31, 2.77, 3.58, 4.21, 5.39, 6.12, 7.7, 9.03, 11.4, 13.6, 16.8, 20.3];
  return razoes.slice(0, modos).map((r, i) => {
    const f = base * r * q.vario(0.05);
    return [f, tau * q.entre(0.6, 1.25) / (1 + i * 0.16), queda ** i * q.entre(0.55, 1), q.entre(-1, 1)];
  });
}

/** Sino: hum, prima, terça menor, quinta, nominal e parciais altas, cada uma com seu par levemente desafinado. */
export function sino(f, { dura = 1, brilho = 1 } = {}) {
  const parciais = [[0.5, 2.2, 0.5], [1, 1.25, 1], [1.188, 1.3, 0.55], [1.51, 0.6, 0.3], [2, 0.85, 0.8], [2.52, 0.4, 0.3], [3.01, 0.34, 0.32], [4.12, 0.2, 0.22], [5.4, 0.12, 0.13]];
  return parciais.flatMap(([r, t, a], i) => {
    const amp = a * (i > 3 ? brilho : 1);
    return [[f * r, t * dura, amp * 0.62, -0.6], [f * r * 1.0017, t * dura * 0.93, amp * 0.38, 0.6]];
  });
}

/** Lâmina de celesta: fundamental redonda, parciais de barra que somem depressa. */
export function lamina(f, { dura = 1, brilho = 1 } = {}) {
  return [[f, 0.62 * dura, 1, -0.15], [f * 1.0022, 0.55 * dura, 0.35, 0.4], [f * 2.0, 0.3 * dura, 0.12, 0.2], [f * 2.756, 0.11 * dura, 0.2 * brilho, -0.4], [f * 5.404, 0.035 * dura, 0.1 * brilho, 0.5]];
}

/** Ruído esculpido por nível e filtro. `largura` 0 é um ponto; 1 é um lado independente do outro. */
export function chiado(fita, em, q, { nivel, tipo = 'banda', freq = 1000, res = 0.8, ganho = 1, pan = 0, largura = 0.6 }) {
  const { sr } = fita;
  const i0 = Math.round(em * sr);
  const n = Math.min(Math.ceil(nivel[nivel.length - 1][0] * sr), fita.n - i0);
  if (n <= 0) return;
  const env = nivelar(nivel, n, sr);
  const passo = typeof freq === 'number' ? freq : caminho(freq, n, sr);
  const meio = ruido(n, q), lado = ruido(n, q);
  const a = Math.cos(largura * Math.PI / 4), b = Math.sin(largura * Math.PI / 4);
  const e = new Float32Array(n), d = new Float32Array(n);
  for (let i = 0; i < n; i++) { e[i] = meio[i] * a + lado[i] * b; d[i] = meio[i] * a - lado[i] * b; }
  filtrar(e, sr, tipo, passo, res);
  filtrar(d, sr, tipo, passo, res);
  const [ge, gd] = lados(pan);
  for (let i = 0; i < n; i++) {
    fita.esq[i0 + i] += e[i] * env[i] * ganho * ge;
    fita.dir[i0 + i] += d[i] * env[i] * ganho * gd;
  }
}

/** Estalidos: chuva de pequenas dobras. É o que faz papel soar papel e fritura de rádio soar rádio. */
export function estalidos(fita, em, q, { nivel, ritmo = 600, freq = [1200, 5200], tau = 0.0012, ganho = 1, pan = 0, largura = 0.7 }) {
  const { sr, esq, dir } = fita;
  const dur = nivel[nivel.length - 1][0];
  const total = Math.round(dur * ritmo);
  const env = nivelar(nivel, 256, 256 / dur);
  for (let k = 0; k < total; k++) {
    const x = q();
    const i0 = Math.round((em + x * dur) * sr);
    const f = freq[0] * (freq[1] / freq[0]) ** q();
    const t = tau * q.entre(0.5, 1.8);
    const g = env[Math.min(255, (x * 256) | 0)] * ganho * q() ** 2.6 * (q() < 0.5 ? -1 : 1);
    const w = TAU * f / sr, r = Math.exp(-1 / (t * sr));
    const c1 = 2 * r * Math.cos(w), c2 = -r * r;
    const [ge, gd] = lados(pan + (q() * 2 - 1) * largura);
    const fim = Math.min(Math.ceil(t * sr * 7), fita.n - i0);
    let y1 = 0, y2 = 0;
    for (let i = 0; i < fim; i++) {
      const y = c1 * y1 + c2 * y2 + (i < 3 ? g * 0.4 : 0);
      y2 = y1; y1 = y;
      esq[i0 + i] += y * ge;
      dir[i0 + i] += y * gd;
    }
  }
}

/** Bolha de ar na água: um assobio que sobe enquanto morre (van den Doel, 2005). */
export function bolha(fita, em, f, { ganho = 1, pan = 0, subida = 0.1 } = {}) {
  const { sr, esq, dir } = fita;
  const i0 = Math.round(em * sr);
  const raio = 3 / f;
  const d = 0.13 / raio + 0.0072 * raio ** -1.5;
  const n = Math.min(Math.ceil(7.5 / d * sr), fita.n - i0);
  if (i0 < 0 || n <= 0) return;
  const [ge, gd] = lados(pan);
  const cai = Math.exp(-d / sr);
  const ataque = Math.max(4, Math.round(sr * 0.0006));
  let a = ganho, fase = 0;
  for (let i = 0; i < n; i++) {
    fase += TAU * f * (1 + subida * d * i / sr) / sr;
    const y = Math.sin(fase) * a * (i < ataque ? i / ataque : 1);
    a *= cai;
    esq[i0 + i] += y * ge;
    dir[i0 + i] += y * gd;
  }
}

/** Baque: o peso que chega ao chão, com o tom caindo um pouco e um calor de saturação para existir em caixinha de celular. */
export function baque(fita, em, { de, ate, queda = 0.01, dura = 0.05, ganho = 1, calor = 1.5, pan = 0 }) {
  const { sr } = fita;
  const n = Math.min(Math.ceil(dura * 8.5 * sr), fita.n - Math.round(em * sr));
  if (n <= 0) return;
  const x = new Float32Array(n);
  const norma = 1 / Math.tanh(calor);
  let fase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    fase += TAU * (ate + (de - ate) * Math.exp(-t / queda)) / sr;
    x[i] = Math.tanh(Math.sin(fase) * calor * Math.exp(-t / dura)) * norma * Math.min(1, t / 0.0012);
  }
  fita.somar(x, em, ganho, pan);
}

/** Corneta a ar: série fechada de harmônicos (`brilho` é a razão entre um harmônico e o seguinte), com sopro e membrana irregular. */
export function corneta(n, sr, q, { f, brilho, nivel, tremor = 0.004, ar = 0.02, aspereza = 0, sub = 0 }) {
  const x = new Float32Array(n);
  const tom = caminho(f, n, sr), cor = nivelar(brilho, n, sr), env = nivelar(nivel, n, sr);
  let fase = q() * 0.2, desvio = 0, alvo = 0, bafo = 0, treme = 0;
  let s = (q() * 4294967296) | 0;
  const lento = 1 - Math.exp(-TAU * 5 / sr);
  for (let i = 0; i < n; i++) {
    if (i % 1024 === 0) alvo = q() * 2 - 1;
    desvio += (alvo - desvio) * lento;
    s = (Math.imul(s, 1664525) + 1013904223) | 0;
    const r = s * 4.656612873077393e-10;
    treme += (r - treme) * 0.02;
    fase += tom[i] * (1 + desvio * tremor + treme * aspereza) / sr;
    if (fase >= 2) fase -= 2;
    const b = cor[i] < 0.97 ? cor[i] : 0.97;
    const pulso = 1 / (1 - 2 * b * seno(fase + 0.25) + b * b);
    let y = seno(fase) * (1 - b * b) * pulso;
    if (sub) y *= 1 - sub * (0.5 - 0.5 * seno(fase * 0.5 + 0.25));
    bafo += (r - bafo) * 0.35;
    y += bafo * ar * (0.35 + 0.65 * (1 - b) * (1 - b) * pulso);
    x[i] = y * env[i] * (1 + desvio * 0.06);
  }
  return x;
}

/** Salas: linhas de atraso realimentadas (FDN de oito) com paredes que comem agudo, e primeiras reflexões. */
export const SALAS = {
  gabinete: { t60: 0.34, agudo: 0.45, tamanho: 0.85, corte: 5200, primeiras: [[0.0061, 0.5, -0.7], [0.0098, 0.42, 0.8], [0.0147, 0.3, -0.3], [0.0212, 0.24, 0.5]] },
  plenario: { t60: 1.5, agudo: 0.42, tamanho: 2.7, corte: 4200, primeiras: [[0.017, 0.42, 0.7], [0.029, 0.4, -0.8], [0.043, 0.3, 0.3], [0.061, 0.26, -0.4]] },
  porto: { t60: 2.3, agudo: 0.28, tamanho: 4.1, corte: 1900, primeiras: [[0.031, 0.3, -0.5], [0.052, 0.24, 0.6]] },
  porao: { t60: 0.95, agudo: 0.35, tamanho: 1.7, corte: 2400, primeiras: [[0.011, 0.5, 0.6], [0.019, 0.45, -0.7], [0.031, 0.35, 0.2]] },
};

const LINHAS = [0.0071, 0.0089, 0.0113, 0.0137, 0.0173, 0.0199, 0.0239, 0.0293];
const SINAL_E = [1, -1, 1, 1, -1, 1, -1, -1];
const SINAL_D = [1, 1, -1, 1, 1, -1, -1, 1];

export function* ecoar(fita, sala, mistura) {
  const { sr, n, esq, dir } = fita;
  const { t60, agudo, tamanho, corte, primeiras } = sala;
  const tam = LINHAS.map((l) => Math.max(8, Math.round(l * tamanho * sr)));
  const linhas = tam.map((l) => new Float32Array(l));
  const pos = new Int32Array(8);
  const perdas = tam.map((l) => 10 ** (-3 * l / (sr * t60)));
  // Amortecimento de cada linha para que os agudos (5 kHz) durem `agudo` vezes o tempo dos graves.
  const c = Math.cos(TAU * Math.min(5000, sr * 0.4) / sr);
  const macios = tam.map((l) => {
    const R = 10 ** (-6 * l / (sr * t60) * (1 / agudo - 1));
    const b = 1 - R * c;
    return (b - Math.sqrt(Math.max(0, b * b - (1 - R) * (1 - R)))) / (1 - R);
  });
  const estado = new Float32Array(8);
  const atraso = new Float32Array(Math.ceil(0.12 * sr));
  const toques = primeiras.map(([t, g, p]) => [Math.round(t * sr), ...lados(p).map((v) => v * g)]);
  const abafa = 1 - Math.exp(-TAU * corte / sr);
  let entra = 0, pa = 0;
  const v = new Float32Array(8);
  const seg = 8000;
  for (let ini = 0; ini < n; ini += seg) {
    const fim = Math.min(n, ini + seg);
    for (let i = ini; i < fim; i++) {
      entra += ((esq[i] + dir[i]) * 0.5 - entra) * abafa;
      atraso[pa] = entra;
      let e = 0, d = 0;
      for (let k = 0; k < toques.length; k++) {
        const t = toques[k];
        let j = pa - t[0]; if (j < 0) j += atraso.length;
        const a = atraso[j];
        e += a * t[1]; d += a * t[2];
      }
      if (++pa === atraso.length) pa = 0;
      let soma = 0;
      for (let k = 0; k < 8; k++) {
        const x = linhas[k][pos[k]];
        estado[k] = x + (estado[k] - x) * macios[k];
        v[k] = estado[k];
        soma += estado[k];
        e += estado[k] * SINAL_E[k] * 0.4;
        d += estado[k] * SINAL_D[k] * 0.4;
      }
      soma *= 0.25;
      for (let k = 0; k < 8; k++) {
        linhas[k][pos[k]] = (v[k] - soma) * perdas[k] + entra * 0.5;
        if (++pos[k] === tam[k]) pos[k] = 0;
      }
      esq[i] += e * mistura;
      dir[i] += d * mistura;
    }
    yield;
  }
}

/** Eco nas pedras do outro lado do Estreito: repetições separadas, cada vez mais abafadas. */
export function* responder(fita, ecos) {
  const { sr, n, esq, dir } = fita;
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) mono[i] = (esq[i] + dir[i]) * 0.5;
  yield;
  for (const [t, ganho, pan, corte] of ecos) {
    fita.somar(filtrar(mono.slice(0, Math.max(1, n - Math.round(t * sr))), sr, 'baixa', corte, 0.6), t, ganho, pan);
    yield;
  }
}

/** Acabamento: tira o que o ouvido não ouve (contínua e subgrave), fecha as pontas e acerta o pico. */
export function* acabar(fita, picoDb, { graves = 28, entrada = 0.0008, saida = 0.03, aperto = 0 } = {}) {
  const { sr, n } = fita;
  let pico = 1e-9;
  const nent = Math.max(2, Math.round(entrada * sr)), nsai = Math.min(n, Math.round(saida * sr));
  for (const x of [fita.esq, fita.dir]) {
    filtrar(x, sr, 'alta', graves, 0.707);
    yield;
    for (let i = 0; i < nent; i++) x[i] *= i / nent;
    for (let i = 0; i < nsai; i++) x[n - 1 - i] *= (i / nsai) ** 2;
    for (let i = 0; i < n; i++) { const a = x[i] < 0 ? -x[i] : x[i]; if (a > pico) pico = a; }
  }
  const g = dB(picoDb) / pico;
  // `aperto` arredonda o pico do golpe e deixa subir o corpo: mais peso sem passar do teto.
  const a = aperto / pico, volta = aperto ? dB(picoDb) / Math.tanh(aperto) : 0;
  for (const x of [fita.esq, fita.dir]) for (let i = 0; i < n; i++) x[i] = aperto ? Math.tanh(x[i] * a) * volta : x[i] * g;
}

/* ───────────── Peças que se repetem nas receitas ───────────── */

/** Um elo da Corrente bate na pedra e o seguinte bate nele. */
function elo(f, q, t, { forca = 1, base = 250, pan = 0, tau = 0.075 }) {
  golpear(f, t, ferro(q, base * q.vario(0.06), { modos: 12, tau }), { forca, contato: 0.0007, pan });
  golpear(f, t + q.entre(0.024, 0.036), ferro(q, base * 1.37 * q.vario(0.06), { modos: 9, tau: tau * 0.6 }), { forca: forca * 0.5, contato: 0.0005, pan: pan + 0.12 });
  chiado(f, t, q, { nivel: [[0, 0], [0.002, 1], [0.03, 0]], freq: 2100, res: 1.1, ganho: forca * 0.16, pan });
}

/** Algo pesado entra na água: pancada, lençol de respingo e bolhas subindo. */
function* mergulhar(f, q, t, { forca = 1, bolhas = 60, dur = 0.75, pan = 0 }) {
  baque(f, t, { de: 150, ate: 66, queda: 0.03, dura: 0.07, ganho: forca * 0.5, pan });
  chiado(f, t, q, { nivel: [[0, 0], [0.025, 1], [0.12, 0.45], [dur, 0]], tipo: 'baixa', freq: [[0, 2600], [0.1, 1500], [dur, 480]], res: 0.7, ganho: forca * 0.55, pan, largura: 0.9 });
  chiado(f, t + 0.02, q, { nivel: [[0, 0], [0.05, 1], [dur * 0.8, 0]], freq: 3400, res: 0.6, ganho: forca * 0.16, pan, largura: 1 });
  yield;
  for (let k = 0; k < bolhas; k++) {
    const quando = t + 0.03 + dur * 0.95 * q() ** 1.7;
    bolha(f, quando, 260 * 7 ** (q() ** 1.4), { ganho: forca * 0.34 * q() ** 2, pan: pan + q.entre(-0.6, 0.6), subida: q.entre(0.02, 0.18) });
  }
  yield;
}

/** Gemido de atrito: uma peça agarra e solta em outra dezenas de vezes por segundo. */
function ranger(f, em, q, { dur, ritmo, modos, forca = 1, pan = 0 }) {
  const passos = 200;
  const taxa = caminho(ritmo, passos, passos / dur);
  let t = 0;
  while (t < dur) {
    const x = t / dur;
    const g = Math.sin(Math.PI * x) ** 0.7 * q.entre(0.5, 1);
    golpear(f, em + t, modos, { forca: forca * g, contato: 0.0005, pan, afina: q.vario(0.02), largura: 0.2 });
    t += q.vario(0.16) / taxa[Math.min(passos - 1, (x * passos) | 0)];
  }
}

/** Notas de buzina com corpo de metal, eco na outra margem e porto em volta. */
function* buzinar(f, q, notas, { corpo, teto, ecos, porto = 0.22, tremor, ar, aspereza, sub }) {
  for (const { em, dur, tom, pan = 0, ganho = 1, brilho = 0.82, ataque = 0.09, solta = 0.16, subida = 0.035, cai = 0.05 } of notas) {
    const n = Math.ceil(dur * f.sr);
    const x = corneta(n, f.sr, q, {
      f: [[0, tom * (1 - subida)], [ataque * 0.9, tom], [dur - solta, tom], [dur, tom * (1 - cai)]],
      brilho: [[0, brilho * 0.45], [ataque * 1.4, brilho], [dur - solta, brilho * 0.97], [dur, brilho * 0.4]],
      nivel: [[0, 0], [ataque, 0.9], [Math.min(dur - solta, ataque * 3), 1], [dur - solta, 0.9], [dur, 0]],
      tremor, ar, aspereza, sub,
    });
    yield;
    for (const [hz, g, r] of corpo) realcar(x, f.sr, hz, g, r);
    filtrar(x, f.sr, 'baixa', teto, 0.6);
    f.somar(x, em, ganho, pan);
    yield;
  }
  yield* responder(f, ecos);
  yield* ecoar(f, SALAS.porto, porto);
}

const GONGOS = [[1010, -0.35], [1272, 0.35]];
const gongo = (hz, dura = 1) => [[hz, 0.34 * dura, 1, 0], [hz * 1.004, 0.3 * dura, 0.4, 0.3], [hz * 2.52, 0.13 * dura, 0.5, -0.3], [hz * 4.55, 0.05 * dura, 0.3, 0.4], [hz * 6.9, 0.02 * dura, 0.07, 0]];

/** Alavanca de latão do telégrafo: desce com um estalo, sobe com outro mais surdo. */
function alavanca(f, q, t, forca, sobe) {
  const a = (sobe ? 0.78 : 1) * q.vario(0.025);
  golpear(f, t, [[1320, 0.013, 1, -0.2], [2210, 0.009, 0.7, 0.3], [3480, 0.006, 0.4, -0.1], [5050, 0.003, 0.2, 0.2], [415, 0.012, 0.9, -0.1], [690, 0.01, 0.7, 0.2]], { forca: forca * (sobe ? 0.55 : 1), contato: 0.00045, afina: a });
}

const LAR = 146.83; // ré: tônica em que os sons afinados se apoiam
// O Tema da Corrente: sexta que salta e meio-tom que resolve. Em menor é pergunta; em maior, vitória.
const TEMA = [0, 8, 7];
const TEMA_MAIOR = [0, 9, 7, 12];

/* ───────────── Receitas ───────────── */

const RECEITAS = {
  toque: { dur: 0.085, pico: -15, variantes: 4, *fazer(f, q) {
    golpear(f, 0.001, [[360, 0.009, 0.8, -0.2], [790, 0.006, 0.9, 0.3], [1480, 0.004, 0.8, 0], [2600, 0.0022, 0.5, 0.1]], { contato: 0.0006, afina: q.vario(0.05) });
    chiado(f, 0, q, { nivel: [[0, 0], [0.0015, 0.5], [0.014, 0]], freq: 2600, res: 0.6, ganho: 0.3 });
  } },

  confirma: { dur: 0.22, pico: -11, variantes: 3, *fazer(f, q) {
    golpear(f, 0.001, madeira(q, 290, { modos: 6 }), { contato: 0.0018, forca: 0.55, pan: -0.15 });
    golpear(f, 0.056, madeira(q, 560, { modos: 6, perda: 0.03 }), { contato: 0.0008, pan: 0.1 });
    golpear(f, 0.056, [[2093, 0.032, 0.16, 0.2], [3340, 0.018, 0.07, -0.2]], { contato: 0.0006 });
    yield* ecoar(f, SALAS.gabinete, 0.12);
  } },

  cancela: { dur: 0.26, pico: -11, variantes: 3, *fazer(f, q) {
    golpear(f, 0.001, madeira(q, 480, { modos: 7 }), { contato: 0.0006, forca: 0.8, pan: 0.12 });
    chiado(f, 0.012, q, { nivel: [[0, 0], [0.03, 0.5], [0.07, 0]], freq: [[0, 2400], [0.07, 1300]], res: 0.7, ganho: 0.12 });
    golpear(f, 0.082, madeira(q, 262, { modos: 8, perda: 0.045, queda: 0.85 }), { contato: 0.0009, pan: -0.12 });
    yield* ecoar(f, SALAS.gabinete, 0.12);
  } },

  papel: { dur: 0.36, pico: -12, variantes: 4, *fazer(f, q) {
    const d = q.entre(0.2, 0.26);
    estalidos(f, 0, q, { nivel: [[0, 0], [0.03, 0.6], [d * 0.45, 1], [d * 0.7, 0.35], [d, 0]], ritmo: 1500, freq: [1200, 5600], tau: 0.0009 });
    chiado(f, 0, q, { nivel: [[0, 0], [d * 0.4, 1], [d, 0]], freq: [[0, 1500], [d * 0.5, 2700], [d, 1700]], res: 0.5, ganho: 0.14, largura: 0.8 });
    golpear(f, d * 0.82, madeira(q, 230, { modos: 4 }), { contato: 0.005, forca: 0.35 });
    yield* ecoar(f, SALAS.gabinete, 0.1);
  } },

  pagina: { dur: 0.56, pico: -11, variantes: 3, *fazer(f, q) {
    const d = q.entre(0.32, 0.38);
    estalidos(f, 0, q, { nivel: [[0, 0], [0.02, 0.5], [0.06, 0.2], [d * 0.6, 1], [d, 0.1], [d + 0.03, 0]], ritmo: 1100, freq: [900, 4800], tau: 0.0011, pan: 0.1 });
    chiado(f, 0.03, q, { nivel: [[0, 0], [d * 0.55, 1], [d, 0]], freq: [[0, 500], [d * 0.6, 1900], [d, 900]], res: 0.6, ganho: 0.3, largura: 0.9 });
    yield;
    chiado(f, d, q, { nivel: [[0, 0], [0.003, 1], [0.05, 0]], tipo: 'baixa', freq: 1500, res: 0.6, ganho: 0.4, pan: -0.25 });
    golpear(f, d, madeira(q, 170, { modos: 4 }), { contato: 0.006, forca: 0.5, pan: -0.25 });
    yield* ecoar(f, SALAS.gabinete, 0.12);
  } },

  carimbo: { fim: { aperto: 2 }, dur: 0.52, pico: -5, variantes: 7, *fazer(f, q) {
    const t = 0.03;
    const mao = q.vario(0.05);
    chiado(f, 0, q, { nivel: [[0, 0], [t * 0.85, 1], [t, 0]], freq: [[0, 380], [t, 1500]], res: 0.8, ganho: 0.12, largura: 0.4 });
    baque(f, t, { de: 190 * mao, ate: 104 * mao, queda: 0.008, dura: 0.036, ganho: 0.72, calor: 2.4 });
    golpear(f, t, madeira(q, 212 * mao, { modos: 10, perda: 0.045, queda: 0.84 }), { contato: 0.0013, forca: 1, largura: 0.5 });
    golpear(f, t + 0.0012, [[540, 0.008, 1.1, 0.1], [1080, 0.004, 0.8, -0.1]], { contato: 0.0009, afina: mao });
    chiado(f, t - 0.0004, q, { nivel: [[0, 0], [0.0007, 1], [0.006, 0.22], [0.028, 0]], freq: 2100, res: 0.4, ganho: 1.9, largura: 0.75 });
    golpear(f, t + 0.0006, [[1340, 0.01, 0.8, -0.3], [2170, 0.007, 0.6, 0.3], [3420, 0.004, 0.36, 0]], { contato: 0.0003, afina: q.vario(0.05) });
    yield;
    for (let k = 0; k < 5; k++) golpear(f, t + q.entre(0.018, 0.09), [[q.entre(2300, 2900), 0.012, 1, 0.8], [q.entre(3700, 4600), 0.008, 0.6, 0.6]], { contato: 0.0004, forca: 0.02 * q.entre(0.4, 1.2) });
    const solta = t + q.entre(0.128, 0.156);
    estalidos(f, solta, q, { nivel: [[0, 0], [0.004, 1], [0.018, 0]], ritmo: 900, freq: [1500, 3800], tau: 0.0012, ganho: 0.4 });
    golpear(f, solta + 0.012, [[720, 0.008, 1, 0.2], [1490, 0.004, 0.5, -0.2]], { contato: 0.0007, forca: 0.17, afina: q.vario(0.06) });
    yield* ecoar(f, SALAS.gabinete, 0.17);
  } },

  carimbo_barrar: { fim: { aperto: 2.2 }, dur: 0.42, pico: -4.5, variantes: 5, *fazer(f, q) {
    const t = 0.03;
    const mao = q.vario(0.04);
    chiado(f, 0, q, { nivel: [[0, 0], [t * 0.85, 1], [t, 0]], freq: [[0, 260], [t, 900]], res: 0.8, ganho: 0.12, largura: 0.4 });
    baque(f, t, { de: 128 * mao, ate: 61 * mao, queda: 0.012, dura: 0.048, ganho: 0.7, calor: 3 });
    golpear(f, t, madeira(q, 134 * mao, { modos: 10, perda: 0.07, queda: 0.84 }), { contato: 0.0016, forca: 1.1, largura: 0.5 });
    golpear(f, t + 0.0005, [[610, 0.009, 1.1, -0.2], [1020, 0.006, 0.8, 0.2], [1750, 0.003, 0.4, 0]], { contato: 0.0005, afina: q.vario(0.04) });
    chiado(f, t - 0.0004, q, { nivel: [[0, 0], [0.0007, 1], [0.005, 0.2], [0.018, 0]], tipo: 'baixa', freq: 2600, res: 0.6, ganho: 1.1, largura: 0.7 });
    yield;
    golpear(f, t + q.entre(0.15, 0.17), madeira(q, 200, { modos: 4, perda: 0.08 }), { contato: 0.003, forca: 0.07 });
    yield* ecoar(f, SALAS.gabinete, 0.07);
  } },

  corrente_desce: { fim: { aperto: 1.4 }, dur: 2.9, pico: -8, variantes: 2, taxa: MEIA, abaixa: 0.6, *fazer(f, q) {
    golpear(f, 0.01, ferro(q, 168, { modos: 11, tau: 0.1 }), { contato: 0.0011, forca: 1.1 });
    baque(f, 0.01, { de: 125, ate: 60, queda: 0.02, dura: 0.08, ganho: 0.8 });
    golpear(f, 0.072, ferro(q, 262, { modos: 9, tau: 0.05 }), { contato: 0.0006, forca: 0.45, pan: 0.2 });
    yield;
    let t = 0.2, k = 0;
    while (t < 1.36) {
      const p = (t - 0.2) / 1.16;
      const forca = 0.42 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.18 + 0.75 * p));
      elo(f, q, t, { forca: forca * (k % 2 ? 0.72 : 1), base: (k % 2 ? 292 : 246) * (1 - 0.08 * p), pan: 0.34 * Math.sin(k * 0.9), tau: 0.07 });
      t += (0.152 - 0.078 * Math.min(1, p * 1.7)) * q.vario(0.09);
      if (++k % 3 === 0) yield;
    }
    chiado(f, 0.16, q, { nivel: [[0, 0], [0.5, 1], [1.05, 1], [1.5, 0]], tipo: 'baixa', freq: 190, res: 0.9, ganho: 1.1, largura: 0.5 });
    yield* mergulhar(f, q, 1.24, { forca: 0.85, bolhas: 90, dur: 1.15 });
    yield* responder(f, [[0.41, 0.14, 0.6, 1500], [0.78, 0.07, -0.6, 900]]);
    yield* ecoar(f, SALAS.porto, 0.13);
  } },

  corrente_sobe: { fim: { aperto: 1.6 }, dur: 2.8, pico: -7, variantes: 2, taxa: MEIA, abaixa: 0.6, *fazer(f, q) {
    const fim = 1.74;
    const motor = corneta(Math.ceil(1.86 * f.sr), f.sr, q, { f: [[0, 41], [0.35, 52], [fim, 57], [1.86, 38]], brilho: [[0, 0.5], [0.3, 0.86], [1.86, 0.6]], nivel: [[0, 0], [0.25, 0.7], [fim - 0.1, 1], [1.86, 0]], tremor: 0.012, ar: 0.05, aspereza: 0.02, sub: 0.35 });
    filtrar(motor, f.sr, 'baixa', 420, 0.7);
    f.somar(motor, 0, 0.3, -0.1);
    yield;
    for (let k = 0; k < 14; k++) bolha(f, q.entre(0.02, 0.9), 320 * 5 ** q(), { ganho: 0.12 * q(), pan: q.entre(-0.7, 0.7) });
    chiado(f, 0.02, q, { nivel: [[0, 0], [0.12, 1], [1.1, 0]], freq: [[0, 900], [1.1, 1800]], res: 0.5, ganho: 0.2, largura: 1 });
    let t = 0.09, k = 0;
    while (t < fim - 0.09) {
      const p = t / fim;
      golpear(f, t, ferro(q, 455 * (1 + 0.05 * p), { modos: 8, tau: 0.032 }), { forca: 0.42 + 0.2 * p, contato: 0.0005, pan: -0.25 });
      elo(f, q, t + 0.02, { forca: (k % 2 ? 0.3 : 0.5) * (0.8 + 0.4 * p), base: k % 2 ? 262 : 222, pan: 0.25, tau: 0.065 });
      t += 0.163 * q.vario(0.035);
      if (++k % 3 === 0) yield;
    }
    golpear(f, fim, ferro(q, 128, { modos: 12, tau: 0.13 }), { forca: 1.25, contato: 0.0013 });
    baque(f, fim, { de: 118, ate: 50, queda: 0.022, dura: 0.11, ganho: 1.15, calor: 2 });
    golpear(f, fim + 0.085, ferro(q, 205, { modos: 10, tau: 0.08 }), { forca: 0.55, contato: 0.0007, pan: 0.2 });
    yield;
    for (let j = 0; j < 7; j++) bolha(f, fim + 0.18 + 0.85 * q(), q.entre(850, 2100), { ganho: 0.1 * q.entre(0.3, 1), pan: q.entre(-0.7, 0.7), subida: 0.2 });
    yield* responder(f, [[0.41, 0.14, -0.6, 1500], [0.78, 0.07, 0.6, 900]]);
    yield* ecoar(f, SALAS.porto, 0.13);
  } },

  buzina_tal: { afinado: true, dur: 4.4, pico: -11, variantes: 1, taxa: MEIA, abaixa: 0.5, *fazer(f, q) {
    const a = LAR, b = LAR * 1.4983;
    yield* buzinar(f, q, [
      { em: 0, dur: 1.05, tom: a * 0.9985, pan: -0.2, ataque: 0.13, solta: 0.2 },
      { em: 0.01, dur: 1.05, tom: a * 1.0025, pan: 0.2, ataque: 0.13, solta: 0.2, ganho: 0.6 },
      { em: 0.86, dur: 1.75, tom: b * 0.999, pan: 0.15, ataque: 0.15, solta: 0.34 },
      { em: 0.87, dur: 1.75, tom: b * 1.0022, pan: -0.25, ataque: 0.15, solta: 0.34, ganho: 0.55 },
      { em: 0.9, dur: 1.7, tom: a, pan: 0, ataque: 0.2, solta: 0.34, ganho: 0.6 },
    ], { corpo: [[330, 5, 0.9], [760, 4, 1.1], [1500, -4, 1]], teto: 2300, ecos: [[0.46, 0.2, 0.7, 1300], [0.93, 0.11, -0.7, 800], [1.52, 0.06, 0.5, 520]], tremor: 0.003, ar: 0.015 });
  } },

  buzina_bor: { afinado: true, dur: 5, pico: -9, variantes: 1, taxa: MEIA, abaixa: 0.45, *fazer(f, q) {
    const a = LAR / 2;
    yield* buzinar(f, q, [
      { em: 0, dur: 2.75, tom: a, pan: -0.15, ataque: 0.26, solta: 0.42, subida: 0.05, cai: 0.13, brilho: 0.9 },
      { em: 0.02, dur: 2.7, tom: a * 1.011, pan: 0.2, ataque: 0.3, solta: 0.42, subida: 0.05, cai: 0.13, brilho: 0.89, ganho: 0.75 },
    ], { corpo: [[290, 6, 1], [620, 6, 1.2], [1100, 3, 1.2]], teto: 1500, ecos: [[0.52, 0.22, -0.7, 900], [1.06, 0.13, 0.7, 560], [1.7, 0.07, -0.5, 380]], tremor: 0.005, ar: 0.02, aspereza: 0.006, sub: 0.12 });
  } },

  buzina_mer: { afinado: true, dur: 2.9, pico: -13, variantes: 1, taxa: MEIA, abaixa: 0.55, *fazer(f, q) {
    const n = [3, 7, 10].map((g) => LAR * 2 * semitons(g)); // fá, lá, dó
    yield* buzinar(f, q, [
      { em: 0, dur: 0.21, tom: n[0], pan: -0.25, ataque: 0.028, solta: 0.06, brilho: 0.8 },
      { em: 0.18, dur: 0.21, tom: n[1], pan: 0, ataque: 0.028, solta: 0.06, brilho: 0.8 },
      { em: 0.36, dur: 0.92, tom: n[2], pan: 0.25, ataque: 0.03, solta: 0.16, brilho: 0.81 },
      { em: 0.37, dur: 0.9, tom: n[2] * 1.004, pan: -0.1, ataque: 0.04, solta: 0.16, brilho: 0.76, ganho: 0.45 },
    ], { corpo: [[620, 4, 1], [1180, 4, 1.2]], teto: 2600, ecos: [[0.38, 0.18, 0.7, 1900], [0.77, 0.09, -0.7, 1100], [1.24, 0.045, 0.5, 700]], tremor: 0.003, ar: 0.012 });
  } },

  buzina_liv: { afinado: true, dur: 2.6, pico: -12, variantes: 2, taxa: MEIA, abaixa: 0.6, *fazer(f, q) {
    const a = LAR * semitons(8);
    yield* buzinar(f, q, [
      { em: 0, dur: 0.24, tom: a * 0.985, pan: -0.1, ataque: 0.04, solta: 0.09, subida: 0.11, cai: 0.07, brilho: 0.72 },
      { em: 0.33, dur: 0.78, tom: a, pan: 0.08, ataque: 0.05, solta: 0.24, subida: 0.13, cai: 0.16, brilho: 0.74 },
    ], { corpo: [[480, 5, 1.3], [1020, 6, 1.6], [2000, -3, 1]], teto: 2700, ecos: [[0.36, 0.13, -0.6, 1500], [0.74, 0.06, 0.6, 900]], porto: 0.16, tremor: 0.016, ar: 0.16, aspereza: 0.11, sub: 0.62 });
  } },

  buzina_sem: { afinado: true, dur: 2.4, pico: -13, variantes: 2, taxa: MEIA, abaixa: 0.7, *fazer(f, q) {
    const a = LAR * semitons(3);
    yield* buzinar(f, q, [
      { em: 0, dur: 0.44, tom: a, pan: 0.1, ataque: 0.09, solta: 0.022, subida: 0.06, cai: 0.1, brilho: 0.8 },
    ], { corpo: [[300, 5, 1], [820, 4, 1.4]], teto: 1500, ecos: [[0.55, 0.16, -0.7, 800], [1.08, 0.08, 0.7, 520]], porto: 0.2, tremor: 0.009, ar: 0.07, aspereza: 0.03, sub: 0.2 });
    chiado(f, 0.45, q, { nivel: [[0, 0], [0.01, 0.6], [0.05, 0.25], [0.16, 0]], freq: [[0, 1500], [0.16, 700]], res: 0.7, ganho: 0.12 });
  } },

  moeda: { dur: 0.75, pico: -14, variantes: 4, *fazer(f, q) {
    moedaCai(f, q, 0.002, { hz: 2320 * q.vario(0.04), forca: 1, quiques: 4, vao: q.entre(0.085, 0.105) });
    yield* ecoar(f, SALAS.gabinete, 0.14);
  } },

  moedas: { dur: 1.15, pico: -10, variantes: 3, *fazer(f, q) {
    for (let k = 0; k < 15; k++) {
      const t = 0.01 + 0.55 * (k / 15) ** 1.25 + q.entre(0, 0.03);
      moedaCai(f, q, t, { hz: q.entre(1950, 3000), forca: q.entre(0.35, 0.9) * (1 - 0.35 * k / 15), quiques: 2, vao: q.entre(0.04, 0.07), pan: q.entre(-0.45, 0.45), dura: 0.55 });
      if (k % 4 === 3) yield;
    }
    chiado(f, 0.6, q, { nivel: [[0, 0], [0.08, 1], [0.15, 0]], freq: 700, res: 0.7, ganho: 0.12 });
    golpear(f, 0.75, madeira(q, 165, { modos: 9, perda: 0.05 }), { contato: 0.002, forca: 1.1 });
    baque(f, 0.75, { de: 160, ate: 92, dura: 0.03, ganho: 0.5 });
    for (let k = 0; k < 5; k++) golpear(f, 0.752 + q() * 0.05, [[q.entre(2000, 3000), 0.05, 0.12, q.entre(-1, 1)], [q.entre(4500, 6500), 0.02, 0.05, q.entre(-1, 1)]], { contato: 0.0004 });
    yield* ecoar(f, SALAS.gabinete, 0.16);
  } },

  inspecao: { fim: { aperto: 1.4 }, dur: 1.9, pico: -8, variantes: 2, *fazer(f, q) {
    for (const [t, g] of [[0.01, 0.55], [0.3, 0.7]]) {
      golpear(f, t, ferro(q, 128 * q.vario(0.06), { modos: 8, tau: 0.06, queda: 0.7 }), { contato: 0.006, forca: g, pan: -0.2 });
      chiado(f, t + 0.03, q, { nivel: [[0, 0], [0.01, 1], [0.05, 0]], freq: 2400, res: 0.6, ganho: 0.07 * g, pan: -0.2 });
    }
    yield;
    golpear(f, 0.56, ferro(q, 610, { modos: 9, tau: 0.045 }), { contato: 0.0004, forca: 0.6, pan: 0.15 });
    golpear(f, 0.615, ferro(q, 430, { modos: 9, tau: 0.05 }), { contato: 0.0006, forca: 0.5, pan: 0.15 });
    yield;
    ranger(f, 0.68, q, { dur: 0.42, ritmo: [[0, 62], [0.28, 118], [0.42, 88]], modos: [[560, 0.008, 1, 0], [1130, 0.006, 0.8, 0.2], [1740, 0.004, 0.45, -0.2]], forca: 0.17, pan: 0.15 });
    yield;
    golpear(f, 1.14, ferro(q, 104, { modos: 12, tau: 0.12, queda: 0.9 }), { contato: 0.0012, forca: 0.8 });
    baque(f, 1.14, { de: 115, ate: 66, dura: 0.07, ganho: 0.4, calor: 2.4 });
    yield* ecoar(f, SALAS.porao, 0.3);
  } },

  apito: { afinado: true, dur: 1.75, pico: -21, variantes: 1, *fazer(f, q) {
    const d = 1.12, n = Math.ceil(d * f.sr), sr = f.sr;
    const tom = caminho([[0, 1500], [0.05, 1690], [0.3, 1700], [0.37, 2260], [0.78, 2280], [0.88, 1720], [1.04, 1690], [d, 1420]], n, sr);
    const nivel = nivelar([[0, 0], [0.04, 0.55], [0.3, 0.6], [0.4, 1], [0.76, 0.95], [0.9, 0.5], [1.02, 0.42], [d, 0]], n, sr);
    const x = new Float32Array(n), sopro = filtrar(ruido(n, q), sr, 'banda', tom, 9);
    let fase = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const gorjeio = Math.sin(TAU * 23 * t) * (t > 0.37 && t < 0.8 ? 1 : 0.35);
      fase += TAU * tom[i] * (1 + 0.006 * gorjeio + sopro[i] * 0.004) / sr;
      x[i] = (Math.sin(fase) + 0.07 * Math.sin(2 * fase) + sopro[i] * 0.28) * nivel[i] * (1 + 0.1 * gorjeio);
    }
    f.somar(x, 0, 1, 0.25);
    yield;
    yield* responder(f, [[0.34, 0.1, -0.7, 1900]]);
    yield* ecoar(f, SALAS.porto, 0.3);
  } },

  radio_abre: { dur: 0.75, pico: -11, variantes: 2, *fazer(f, q) {
    golpear(f, 0.002, [[760, 0.007, 1, 0], [1580, 0.004, 0.7, 0.2], [2650, 0.0025, 0.35, -0.2]], { contato: 0.0007, forca: 0.9 });
    chiado(f, 0.02, q, { nivel: [[0, 0], [0.012, 1], [0.13, 0.75], [0.24, 0.3], [0.5, 0.12], [0.66, 0]], freq: [[0, 1250], [0.12, 1900], [0.3, 1350]], res: 0.55, ganho: 0.8, largura: 0.15 });
    estalidos(f, 0.03, q, { nivel: [[0, 0.7], [0.2, 1], [0.55, 0]], ritmo: 190, freq: [700, 2600], tau: 0.0016, ganho: 0.6, largura: 0.1 });
    yield;
    const n = Math.ceil(0.3 * f.sr), x = new Float32Array(n);
    const tom = caminho([[0, 2100], [0.1, 640], [0.17, 900], [0.3, 520]], n, f.sr), nivel = nivelar([[0, 0], [0.03, 1], [0.16, 0.6], [0.3, 0]], n, f.sr);
    let fase = 0;
    for (let i = 0; i < n; i++) { fase += TAU * tom[i] / f.sr; x[i] = Math.sin(fase) * nivel[i]; }
    f.somar(x, 0.05, 0.17);
    for (const c of [f.esq, f.dir]) { filtrar(c, f.sr, 'alta', 330, 0.7); realcar(c, f.sr, 1150, 5, 1.2); filtrar(c, f.sr, 'baixa', 3000, 0.7); }
    yield* ecoar(f, SALAS.gabinete, 0.08);
  } },

  radio_fecha: { dur: 0.4, pico: -10, variantes: 2, *fazer(f, q) {
    chiado(f, 0, q, { nivel: [[0, 0], [0.008, 0.8], [0.09, 0.6], [0.098, 0]], freq: 1500, res: 0.55, ganho: 0.75, largura: 0.15 });
    golpear(f, 0.098, [[690, 0.008, 1, 0], [1420, 0.005, 0.7, 0.2], [2400, 0.0025, 0.3, -0.2]], { contato: 0.0007 });
    golpear(f, 0.13, [[430, 0.012, 1, 0], [900, 0.006, 0.4, 0.2]], { contato: 0.0012, forca: 0.45 });
    for (const c of [f.esq, f.dir]) { filtrar(c, f.sr, 'alta', 260, 0.7); filtrar(c, f.sr, 'baixa', 3200, 0.7); }
    yield* ecoar(f, SALAS.gabinete, 0.1);
  } },

  telefone: { afinado: true, dur: 2.1, pico: -14, variantes: 1, abaixa: 0.6, *fazer(f, q) {
    for (const ini of [0.005, 0.68]) {
      for (let k = 0; k * 0.0245 < 0.47; k++) {
        const [hz, pan] = GONGOS[k % 2];
        const t = ini + k * 0.0245 * q.vario(0.01);
        golpear(f, t, gongo(hz, k > 17 ? 1 : 0.3), { forca: (k < 3 ? 0.6 + k * 0.13 : 1) * q.entre(0.8, 1) * 0.3, contato: 0.0006, pan });
        golpear(f, t, [[395, 0.007, 1, 0], [810, 0.004, 0.6, 0]], { forca: 0.16, contato: 0.0007 });
        if (k % 6 === 5) yield;
      }
    }
    yield* ecoar(f, SALAS.gabinete, 0.16);
  } },

  telefone_desliga: { dur: 0.7, pico: -8, variantes: 2, *fazer(f, q) {
    const baquelite = [[430, 0.012, 1, -0.1], [780, 0.009, 0.8, 0.2], [1390, 0.006, 0.55, -0.2], [2350, 0.003, 0.28, 0.1]];
    baque(f, 0.004, { de: 210, ate: 140, dura: 0.016, ganho: 0.45 });
    golpear(f, 0.004, baquelite, { contato: 0.0004, forca: 1.3, afina: q.vario(0.03) });
    golpear(f, 0.064, baquelite, { contato: 0.0005, forca: 0.95, afina: 0.84 * q.vario(0.03), pan: 0.2 });
    baque(f, 0.064, { de: 180, ate: 118, dura: 0.018, ganho: 0.4 });
    golpear(f, 0.066, gongo(GONGOS[0][0], 0.9), { contato: 0.0012, forca: 0.09, pan: -0.3 });
    golpear(f, 0.068, gongo(GONGOS[1][0], 0.9), { contato: 0.0012, forca: 0.06, pan: 0.3 });
    yield* ecoar(f, SALAS.gabinete, 0.14);
  } },

  alerta: { taxa: MEIA, afinado: true, dur: 1.9, pico: -16, variantes: 1, abaixa: 0.65, *fazer(f, q) {
    const s = sino(LAR * 6, { dura: 0.62, brilho: 0.8 });
    golpear(f, 0.002, s, { contato: 0.0011, forca: 0.8 });
    yield;
    golpear(f, 0.212, s, { contato: 0.001, forca: 1, afina: q.vario(0.001) });
    golpear(f, 0.002, [[330, 0.012, 0.25, 0]], { contato: 0.002 });
    yield* ecoar(f, SALAS.porto, 0.12);
  } },

  infracao: { dur: 1.35, pico: -8, variantes: 2, abaixa: 0.6, *fazer(f, q) {
    // Morse, dito de mau humor: três pontos e um traço, a letra V de Véspera.
    const u = 0.052;
    let t = 0.004;
    for (const [marca, g] of [[1, 0.75], [1, 0.8], [1, 0.85], [3, 1.15]]) {
      alavanca(f, q, t, g, false);
      alavanca(f, q, t + marca * u, g, true);
      t += (marca + 1) * u;
    }
    yield;
    baque(f, 0.316, { de: 190, ate: 120, dura: 0.025, ganho: 0.5 });
    estalidos(f, t - 0.02, q, { nivel: [[0, 0], [0.02, 1], [0.16, 0.4], [0.2, 0]], ritmo: 700, freq: [1200, 4200], ganho: 0.35 });
    golpear(f, t + 0.1, gongo(1174.7, 1.1), { contato: 0.0007, forca: 0.42, pan: 0.25 });
    yield* ecoar(f, SALAS.gabinete, 0.2);
  } },

  sucesso: { taxa: MEIA, afinado: true, dur: 1.5, pico: -16, variantes: 1, *fazer(f, q) {
    [3, 7, 10].forEach((g, i) => golpear(f, 0.004 + i * 0.085, lamina(LAR * 4 * semitons(g), { dura: 0.75 }), { contato: 0.001, forca: 0.7 + i * 0.15, pan: -0.25 + i * 0.25 }));
    golpear(f, 0.002, madeira(q, 300, { modos: 5 }), { contato: 0.002, forca: 0.3 });
    yield* ecoar(f, SALAS.gabinete, 0.22);
  } },

  descoberta: { taxa: MEIA, afinado: true, dur: 3.2, pico: -15, variantes: 1, abaixa: 0.5, *fazer(f, q) {
    chiado(f, 0, q, { nivel: [[0, 0], [0.26, 1], [0.36, 0]], freq: [[0, 2600], [0.3, 5200]], res: 0.8, ganho: 0.07, largura: 1 });
    TEMA.forEach((g, i) => {
      const hz = LAR * 4 * semitons(g), t = 0.2 + i * 0.27;
      golpear(f, t, lamina(hz, { dura: 1.3 }), { contato: 0.0011, forca: 0.8 + i * 0.1, pan: -0.35 + i * 0.35 });
      golpear(f, t + 0.012, lamina(hz * 2, { dura: 0.9, brilho: 0.6 }), { contato: 0.001, forca: 0.22, pan: 0.4 - i * 0.35 });
    });
    yield;
    for (let k = 0; k < 9; k++) golpear(f, 0.95 + k * 0.115, lamina(LAR * 8 * semitons(TEMA[2] + (k % 2 ? 5 : 0)), { dura: 0.6, brilho: 0.5 }), { contato: 0.0013, forca: 0.17 * (1 - k / 10), pan: k % 2 ? 0.55 : -0.55 });
    yield* ecoar(f, SALAS.plenario, 0.3);
  } },

  martelo: { fim: { aperto: 1.6 }, dur: 2.3, pico: -5, variantes: 2, abaixa: 0.5, *fazer(f, q) {
    for (const [t, g] of [[0.004, 0.78], [0.36, 1]]) {
      golpear(f, t, madeira(q, 590, { modos: 9, perda: 0.024, queda: 0.86 }), { contato: 0.0003, forca: g * 1.3 });
      golpear(f, t, madeira(q, 150, { modos: 9, perda: 0.045 }), { contato: 0.0014, forca: g * 0.7 });
      baque(f, t, { de: 170, ate: 98, dura: 0.03, ganho: g * 0.36 });
      yield;
    }
    yield* ecoar(f, SALAS.plenario, 0.3);
  } },

  voto_sim: { afinado: true, dur: 1.2, pico: -15, variantes: 3, *fazer(f, q) {
    votar(f, q, [LAR * 4, LAR * 4 * semitons(5)], { contato: 0.0009, metal: 0.4, dura: 0.55 });
    yield* ecoar(f, SALAS.plenario, 0.2);
  } },

  voto_nao: { afinado: true, dur: 1.2, pico: -8, variantes: 3, *fazer(f, q) {
    votar(f, q, [LAR * 2, LAR * 2 * semitons(-4)], { contato: 0.0012, metal: 0, dura: 0.28 });
    golpear(f, 0.13, madeira(q, 190, { modos: 8, perda: 0.06, queda: 0.85 }), { contato: 0.001, forca: 0.5 });
    baque(f, 0.13, { de: 150, ate: 92, dura: 0.03, ganho: 0.3 });
    yield* ecoar(f, SALAS.plenario, 0.2);
  } },

  obra: { fim: { aperto: 1.6 }, dur: 1.9, pico: -6, variantes: 2, *fazer(f, q) {
    [[0.004, 0.75, 2050], [0.225, 0.85, 2380], [0.435, 1, 2790]].forEach(([t, g, hz]) => {
      golpear(f, t, [[hz, 0.022, 0.5, 0.2], [hz * 1.62, 0.012, 0.3, -0.2], [hz * 2.4, 0.007, 0.14, 0.1]], { contato: 0.0004, forca: g });
      golpear(f, t, madeira(q, 205, { modos: 9, perda: 0.04 }), { contato: 0.0012, forca: g * 1.1 });
    });
    yield;
    ranger(f, 0.68, q, { dur: 0.32, ritmo: [[0, 48], [0.32, 92]], modos: [[690, 0.007, 1, 0], [1270, 0.005, 0.6, 0]], forca: 0.12, pan: -0.3 });
    baque(f, 1.05, { de: 120, ate: 64, dura: 0.05, ganho: 0.6, calor: 2.6 });
    golpear(f, 1.05, madeira(q, 165, { modos: 10, perda: 0.06, queda: 0.86 }), { contato: 0.0012, forca: 1.1 });
    chiado(f, 1.05, q, { nivel: [[0, 0], [0.004, 1], [0.09, 0.25], [0.28, 0]], tipo: 'baixa', freq: [[0, 2400], [0.28, 900]], res: 0.6, ganho: 0.6, largura: 0.8 });
    yield* ecoar(f, SALAS.porto, 0.1);
  } },

  trovao: { fim: { graves: 42 }, dur: 6.2, pico: -7, variantes: 2, taxa: MEIA, abaixa: 0.6, *fazer(f, q) {
    yield* trovejar(f, q);
  } },

  lampada: { dur: 0.85, pico: -10, variantes: 2, *fazer(f, q) {
    const n = Math.ceil(0.16 * f.sr), x = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / f.sr; x[i] = (Math.sin(TAU * 120 * t) + 0.6 * Math.sin(TAU * 240 * t) + 0.3 * Math.sin(TAU * 360 * t)) * Math.min(1, t / 0.05) * Math.min(1, (0.16 - t) / 0.04); }
    f.somar(x, 0, 0.04);
    golpear(f, 0.05, [[1740, 0.006, 0.7, 0.1], [2890, 0.004, 0.5, -0.1], [4300, 0.003, 0.25, 0.1], [560, 0.008, 0.6, 0]], { contato: 0.0005, forca: 0.6, afina: q.vario(0.03) });
    golpear(f, 0.145, [[1180, 0.008, 0.8, -0.1], [2040, 0.005, 0.5, 0.1], [380, 0.014, 1, 0], [215, 0.02, 0.7, 0]], { contato: 0.0007, forca: 1, afina: q.vario(0.03) });
    golpear(f, 0.36, [[3350, 0.05, 1, 0.3], [5230, 0.02, 0.4, 0.3]], { contato: 0.0004, forca: 0.035 });
    golpear(f, 0.55, [[2870, 0.05, 1, 0.3], [4630, 0.02, 0.4, 0.3]], { contato: 0.0004, forca: 0.022 });
    yield* ecoar(f, SALAS.gabinete, 0.16);
  } },

  conquista: { taxa: MEIA, afinado: true, dur: 3.8, pico: -11, variantes: 1, abaixa: 0.4, *fazer(f, q) {
    const nota = function* (t, d, g, forca) {
      for (const [v, p, a] of [[g, -0.3, 1], [g - 12, 0.3, 0.7], [g, 0.35, 0.5]]) {
        const n = Math.ceil(d * f.sr);
        const x = corneta(n, f.sr, q, { f: [[0, LAR * 2 * semitons(v) * 0.985], [0.05, LAR * 2 * semitons(v) * (p > 0.3 ? 1.003 : 1)], [d, LAR * 2 * semitons(v)]], brilho: [[0, 0.3], [0.08, 0.72], [d * 0.7, 0.62], [d, 0.3]], nivel: [[0, 0], [0.045, 1], [d * 0.55, 0.62], [d, 0]], tremor: 0.003, ar: 0.01 });
        filtrar(x, f.sr, 'baixa', 3000, 0.6);
        f.somar(x, t, forca * a * 0.3, p);
        yield;
      }
    };
    const [um, dois, tres, alto] = TEMA_MAIOR;
    yield* nota(0.02, 0.2, um, 0.8);
    yield* nota(0.19, 0.34, dois, 0.95);
    yield* nota(0.49, 0.22, tres, 0.85);
    yield* nota(0.68, 1.5, alto, 1);
    yield* nota(0.68, 1.5, tres, 0.6);
    golpear(f, 0.68, sino(LAR * 4, { dura: 0.9 }), { contato: 0.001, forca: 0.34 });
    [[0.02, um], [0.19, dois], [0.49, tres], [0.68, alto]].forEach(([t, g], i) => golpear(f, t, lamina(LAR * 4 * semitons(g)), { contato: 0.001, forca: 0.26, pan: 0.3 - i * 0.2 }));
    yield* ecoar(f, SALAS.plenario, 0.3);
  } },

  suspense: { afinado: true, dur: 4.6, pico: -11, variantes: 1, taxa: MEIA, abaixa: 0.35, *fazer(f, q) {
    const d = 3.5, n = Math.ceil(d * f.sr);
    for (const [g, p, a] of [[0, -0.5, 1], [0.12, 0.5, 0.8], [6, 0.2, 0.55], [13, -0.3, 0.4]]) {
      const hz = LAR / 2 * semitons(g);
      const x = corneta(n, f.sr, q, { f: [[0, hz], [d * 0.8, hz * 1.004], [d, hz * 0.985]], brilho: [[0, 0.35], [d * 0.72, 0.84], [d, 0.4]], nivel: [[0, 0], [d * 0.72, 1], [d, 0]], tremor: 0.007, ar: 0.05 });
      realcar(x, f.sr, 420, 8, 0.8);
      realcar(x, f.sr, 950, 5, 1);
      filtrar(x, f.sr, 'baixa', 1900, 0.6);
      f.somar(x, 0, 0.4 * a, p);
      yield;
    }
    for (const t of [0.35, 0.62, 1.75, 2.02]) baque(f, t, { de: 82, ate: 52, queda: 0.03, dura: 0.09, ganho: t % 1 < 0.5 ? 0.55 : 0.36, calor: 3 });
    yield;
    chiado(f, 0.4, q, { nivel: [[0, 0], [2.2, 1], [2.55, 0]], freq: [[0, 700], [2.2, 2600]], res: 1.6, ganho: 0.3, largura: 1 });
    yield* ecoar(f, SALAS.plenario, 0.32);
  } },
};

function moedaCai(f, q, em, { hz, forca, quiques, vao, pan = 0, dura = 1 }) {
  let t = em, g = forca, passo = vao;
  for (let k = 0; k <= quiques; k++) {
    const vivo = dura * (k === quiques ? 1 : 0.55);
    golpear(f, t, [[hz, 0.085 * vivo, 1, -0.3], [hz * 1.006, 0.08 * vivo, 0.5, 0.3], [hz * 1.73, 0.03 * vivo, 0.25, 0], [hz * 2.33, 0.055 * vivo, 0.55, 0.4], [hz * 3.9, 0.025 * vivo, 0.25, -0.4]], { forca: g, contato: 0.0004, pan, afina: 1 });
    golpear(f, t, [[390, 0.009, 0.7, 0], [820, 0.005, 0.4, 0]], { forca: g, contato: 0.0009, pan, afina: q.vario(0.04) });
    t += passo; passo *= 0.62; g *= 0.58;
  }
}

/** Voto à antiga: uma esfera cai na urna e rola. Clara e subindo é sim; surda e descendo é não. */
function votar(f, q, [a, b], { contato, metal, dura }) {
  const bola = (hz) => [[hz, 0.16 * dura, 1, 0], [hz * 2.71, 0.05 * dura, 0.3, 0.3], [hz * 3.93, 0.09 * dura, metal, -0.3], [hz * 5.2, 0.05 * dura, metal * 0.6, 0.4]];
  golpear(f, 0.004, bola(a), { contato, forca: 0.8, pan: -0.15 });
  golpear(f, 0.13, bola(b), { contato, forca: 1, pan: 0.12 });
  let t = 0.27, passo = 0.055, g = 0.16;
  for (let k = 0; k < 7; k++) { golpear(f, t, bola(b * q.vario(0.01)), { contato: contato * 1.2, forca: g, pan: 0.12 + k * 0.05 }); t += passo; passo *= 0.8; g *= 0.72; }
}

/** Trovão: cada trecho tortuoso do raio solta uma onda em N, que chega conforme a distância (Ribner e Roy, 1982). */
function* trovejar(f, q) {
  const { sr } = f;
  const x = new Float32Array(f.n);
  let px = 850, py = 0, pz = 0, az = q() * TAU, el = 1.15;
  const trechos = [];
  for (let k = 0; k < 900; k++) {
    az += q.entre(-0.5, 0.5); el += q.entre(-0.32, 0.32) + (0.55 - el) * 0.02;
    const passo = 7;
    px += Math.cos(el) * Math.cos(az) * passo; py += Math.cos(el) * Math.sin(az) * passo; pz += Math.sin(el) * passo;
    trechos.push([Math.hypot(px, py, pz), q()]);
  }
  const perto = Math.min(...trechos.map((t) => t[0]));
  for (const [r, sorte] of trechos) {
    const i0 = Math.round(((r - perto) / 640 + 0.01) * sr);
    const m = Math.round((0.004 + 0.007 * sorte + (r - perto) * 0.0000045) * sr);
    const a = (perto / r) ** 1.4 * (0.25 + sorte);
    for (let i = 0; i < m && i0 + i < x.length; i++) x[i0 + i] += a * (1 - 2 * i / m) * Math.sin(Math.PI * i / m) ** 0.5;
  }
  yield;
  filtrar(x, sr, 'baixa', caminho([[0, 5200], [0.3, 2400], [1.3, 900], [4, 260]], x.length, sr), 0.6);
  realcar(x, sr, 480, 11, 0.5);
  for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 1.1);
  yield;
  f.somar(x, 0, 0.8, -0.15);
  f.somar(filtrar(x.slice(), sr, 'baixa', 700, 0.6), 0.043, 0.55, 0.5);
  yield* responder(f, [[0.62, 0.35, 0.7, 420], [1.31, 0.22, -0.7, 260]]);
  yield* ecoar(f, SALAS.porto, 0.35);
}

export const NOMES_SFX = Object.keys(RECEITAS);
export const receita = (nome) => RECEITAS[nome];

/** Prepara uma variação e devolve a fita pronta. É geradora: quem chama decide o ritmo. */
export function* preparar(nome, variante = 0) {
  const r = RECEITAS[nome];
  let semente = 7 + variante * 7919;
  for (let i = 0; i < nome.length; i++) semente = Math.imul(semente ^ nome.charCodeAt(i), 16777619);
  const fita = new Fita(r.dur, r.taxa ?? CHEIA);
  yield* r.fazer(fita, acaso(semente));
  yield* acabar(fita, r.pico, r.fim);
  return fita;
}

/* ───────────── Oficina: trabalho em fatias ───────────── */

const relogio = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Fila que executa geradoras aos poucos: cada fatia cabe folgada num quadro de 60 Hz. */
export function criarOficina({ fatia = 5, folga = 14 } = {}) {
  const fila = [];
  let marcado = false;

  const concluir = (tarefa, valor) => {
    tarefa.pronta = true;
    const i = fila.indexOf(tarefa);
    if (i >= 0) fila.splice(i, 1);
    try { tarefa.aoTerminar?.(valor); } catch { /* um som a menos, nunca um jogo a menos */ }
  };
  const avancar = (tarefa) => {
    try {
      const passo = tarefa.gen.next();
      if (passo.done) concluir(tarefa, passo.value);
    } catch { concluir(tarefa, null); }
  };
  const trabalhar = (prazo) => {
    marcado = false;
    const t0 = relogio();
    const limite = prazo?.timeRemaining && !prazo.didTimeout ? limitar(prazo.timeRemaining() - 1, 2, 10) : fatia;
    while (fila.length && relogio() - t0 < limite) avancar(fila[0]);
    marcar();
  };
  function marcar() {
    if (marcado || !fila.length) return;
    marcado = true;
    if (typeof requestIdleCallback === 'function') requestIdleCallback(trabalhar, { timeout: 40 });
    else setTimeout(trabalhar, folga);
  }

  return {
    /** Põe uma geradora na fila; prioridade menor sai antes. */
    pedir(gen, prioridade = 5, aoTerminar) {
      const tarefa = { gen, prioridade, aoTerminar, pronta: false };
      const i = fila.findIndex((t) => t.prioridade > prioridade);
      if (i < 0) fila.push(tarefa); else fila.splice(i, 0, tarefa);
      marcar();
      return tarefa;
    },
    /** Muda a tarefa de lugar na fila, se isso a adiantar. */
    priorizar(tarefa, prioridade) {
      const i = fila.indexOf(tarefa);
      if (i < 0 || tarefa.prioridade <= prioridade) return;
      fila.splice(i, 1);
      tarefa.prioridade = prioridade;
      const j = fila.findIndex((t) => t.prioridade > prioridade);
      if (j < 0) fila.push(tarefa); else fila.splice(j, 0, tarefa);
    },
    /** Termina agora, sem esperar a vez. Só para trabalho curto. */
    concluirJa(tarefa) { while (!tarefa.pronta) avancar(tarefa); },
    get pendentes() { return fila.length; },
  };
}

/* ───────────── Tocador ───────────── */

const MAX_VOZES = 12;
const REPETICAO_MS = 40;
const VALE_ATE_MS = 320; // um som que atrasou mais que isto já não pertence ao gesto que o pediu

/** Ordem de preparo: primeiro o que a pessoa ouve no primeiro minuto. */
const ORDEM = ['toque', 'confirma', 'cancela', 'papel', 'pagina', 'carimbo', 'carimbo_barrar', 'moeda', 'moedas', 'corrente_desce', 'corrente_sobe', 'infracao', 'sucesso', 'descoberta'];

export function criarEfeitos({ ctx, saida, oficina, aoTocar }) {
  const prontos = new Map();
  const tarefas = new Map();
  const ultimos = new Map();
  const esperando = new Map();
  const ativos = new Set();

  const guardar = (nome, fita) => {
    if (!fita) return;
    const buffer = ctx.createBuffer(2, fita.n, fita.sr);
    buffer.getChannelData(0).set(fita.esq);
    buffer.getChannelData(1).set(fita.dir);
    const lista = prontos.get(nome) ?? [];
    lista.push(buffer);
    prontos.set(nome, lista);
    const pedido = esperando.get(nome);
    if (pedido) {
      esperando.delete(nome);
      if (relogio() - pedido.quando < VALE_ATE_MS) soar(nome, pedido);
    }
  };

  const encomendar = (nome, variante, prioridade) => {
    const chave = `${nome}#${variante}`;
    if (!tarefas.has(chave)) tarefas.set(chave, oficina.pedir(preparar(nome, variante), prioridade, (fita) => guardar(nome, fita)));
    return tarefas.get(chave);
  };

  function soar(nome, { volume, tom }) {
    const lista = prontos.get(nome);
    const r = RECEITAS[nome];
    if (ativos.size >= MAX_VOZES) calar([...ativos].reduce((a, b) => (a.fim < b.fim ? a : b)));
    const usado = ultimos.get(nome)?.variante ?? -1;
    let variante = Math.floor(Math.random() * lista.length);
    if (lista.length > 1 && variante === usado) variante = (variante + 1) % lista.length;
    const vario = r.afinado ? 0 : 0.025;
    const taxa = semitons(limitar(tom, -12, 12)) * (1 + (Math.random() * 2 - 1) * vario);
    const fonte = ctx.createBufferSource();
    const ganho = ctx.createGain();
    fonte.buffer = lista[variante];
    fonte.playbackRate.value = taxa;
    ganho.gain.value = volume * (r.afinado ? 1 : 1 - Math.random() * 0.1);
    fonte.connect(ganho).connect(saida);
    const dura = fonte.buffer.duration / taxa;
    const voz = { fonte, ganho, fim: ctx.currentTime + dura };
    fonte.onended = () => { fonte.disconnect(); ganho.disconnect(); ativos.delete(voz); };
    ativos.add(voz);
    ultimos.set(nome, { quando: relogio(), variante });
    fonte.start();
    if (r.abaixa) aoTocar?.(r.abaixa, dura * 0.7);
  }

  function calar(voz) {
    ativos.delete(voz);
    const t = ctx.currentTime;
    voz.ganho.gain.setTargetAtTime(0, t, 0.006);
    voz.fonte.stop(t + 0.045);
  }

  return {
    tocar(nome, { volume = 1, tom = 0 } = {}) {
      if (!RECEITAS[nome]) return;
      const agora = relogio();
      if (agora - (ultimos.get(nome)?.quando ?? -1e9) < REPETICAO_MS) return;
      const pedido = { volume: limitar(Number(volume) || 0, 0, 1.15), tom: Number(tom) || 0, quando: agora };
      if (!pedido.volume) return;
      if (prontos.has(nome)) { soar(nome, pedido); return; }
      esperando.set(nome, pedido);
      const tarefa = encomendar(nome, 0, 0);
      if (RECEITAS[nome].dur < 0.4) oficina.concluirJa(tarefa); else oficina.priorizar(tarefa, 0);
    },
    /** Prepara tudo: primeiro uma versão de cada, depois as variações. */
    aquecer() {
      const nomes = [...ORDEM, ...NOMES_SFX.filter((n) => !ORDEM.includes(n))];
      nomes.forEach((n, i) => encomendar(n, 0, i < 7 ? 1 : 3));
      nomes.forEach((n) => { for (let v = 1; v < RECEITAS[n].variantes; v++) encomendar(n, v, n.startsWith('carimbo') || n === 'toque' ? 2 : 6); });
    },
    silenciar() { [...ativos].forEach(calar); },
    get ativos() { return ativos.size; },
  };
}
