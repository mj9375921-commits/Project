// Do relógio e do tempo para tintas: um "tema" responde de que cor fica cada face sob a luz do momento.
import { limitar, entre, inverso } from './util.js';
import { rgb, css, mistura, misturaOk, vezes, apagar, paraOk, deOk } from './cor.js';

const N = 9; // amostras verticais do céu

const CHAVES = [
  { h: 0, ceu: ['#5b3f78', '#d9718a', '#ffc79a'], mar: '#1a4a63', luzMul: '#ffe0cc', luzCor: '#ffab8a', luzMix: 0.2, sombraMul: '#8f7cc0', sombraCor: '#4a3a7e', sombraMix: 0.34,
    dir: [0.88, 0.32, -0.3], sol: { x: 0.63, alt: 0.13, cor: '#fff1d2', halo: '#ffd9a8' }, janelas: 0.22 },
  { h: 0.17, ceu: ['#4b6fa3', '#b7b3c0', '#ffdcae'], mar: '#1d6679', luzMul: '#fff0dc', luzCor: '#ffd9ae', luzMix: 0.1, sombraMul: '#93a0d4', sombraCor: '#4a5a96', sombraMix: 0.28,
    dir: [0.66, 0.62, -0.42], sol: { x: 0.6, alt: 0.5, cor: '#fff8e2', halo: '#ffeccb' }, janelas: 0.02 },
  { h: 0.35, ceu: ['#3f8fae', '#8fcfc8', '#ffe9c0'], mar: '#1f8089', luzMul: '#fffaf0', luzCor: '#fff0cf', luzMix: 0.06, sombraMul: '#9fb0dc', sombraCor: '#4d6aa0', sombraMix: 0.24,
    dir: [0.28, 0.86, -0.46], sol: { x: 0.55, alt: 0.74, cor: '#fffbee', halo: '#fff5dc' }, janelas: 0 },
  { h: 0.54, ceu: ['#3b83a8', '#a6d0be', '#ffe6b2'], mar: '#1e7880', luzMul: '#fff6e2', luzCor: '#ffe7b5', luzMix: 0.08, sombraMul: '#a09dcc', sombraCor: '#56609a', sombraMix: 0.25,
    dir: [-0.3, 0.82, -0.48], sol: { x: 0.48, alt: 0.66, cor: '#fffaea', halo: '#fff0cc' }, janelas: 0 },
  { h: 0.7, ceu: ['#33668f', '#f0a26a', '#ffe0a6'], mar: '#1b6670', luzMul: '#ffecc6', luzCor: '#ffcb7e', luzMix: 0.14, sombraMul: '#9a82b4', sombraCor: '#5a4785', sombraMix: 0.28,
    dir: [-0.7, 0.56, -0.44], sol: { x: 0.44, alt: 0.44, cor: '#fff6d6', halo: '#ffe6ae' }, janelas: 0.03 },
  { h: 0.82, ceu: ['#37437a', '#cf6568', '#ff9d62', '#ffd998'], mar: '#195060', luzMul: '#ffd9a8', luzCor: '#ffa765', luzMix: 0.2, sombraMul: '#8769a0', sombraCor: '#4c3470', sombraMix: 0.34,
    dir: [-0.84, 0.36, -0.4], sol: { x: 0.42, alt: 0.22, cor: '#fff0c4', halo: '#ffd38c' }, janelas: 0.2 },
  { h: 0.92, ceu: ['#3a1f4d', '#b83b5e', '#ff8a57', '#ffd08a'], mar: '#173a52', luzMul: '#ffc09a', luzCor: '#ff8450', luzMix: 0.26, sombraMul: '#77548f', sombraCor: '#3a2150', sombraMix: 0.44,
    dir: [-0.9, 0.24, -0.36], sol: { x: 0.41, alt: 0.07, cor: '#ffeebb', halo: '#ffc277' }, janelas: 0.5 },
  { h: 1, ceu: ['#2c173e', '#8f2c58', '#ee6a4c', '#ffb473'], mar: '#143049', luzMul: '#f7a487', luzCor: '#ef6a4c', luzMix: 0.3, sombraMul: '#664781', sombraCor: '#321a47', sombraMix: 0.5,
    dir: [-0.92, 0.16, -0.32], sol: { x: 0.405, alt: 0.005, cor: '#ffdf9f', halo: '#ff9d5f' }, janelas: 0.68 },
];

export const CHAVE_NOITE = { ceu: ['#1a0f24', '#2f1a45', '#5a2f63'], mar: '#0c1f33', luzMul: '#8a86cc', luzCor: '#8d88d6', luzMix: 0.2, sombraMul: '#473a78', sombraCor: '#1b1030', sombraMix: 0.55,
  dir: [0.5, 0.62, -0.5], sol: null, lua: { x: 0.6, alt: 0.62, cor: '#fff1d8', halo: '#b79fd6' }, janelas: 0.72, noite: 1 };

function amostrar(ceu) {
  const pts = ceu.map(rgb), r = [];
  for (let i = 0; i < N; i++) {
    const p = (i / (N - 1)) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(p));
    r.push(misturaOk(pts[k], pts[k + 1], p - k));
  }
  return r;
}

function preparar(ch) {
  if (!ch.amostras) ch.amostras = amostrar(ch.ceu);
  return ch;
}

function mesclar(a, b, t) {
  preparar(a); preparar(b);
  const m = (k) => misturaOk(a[k], b[k], t);
  const astro = (x, y) => (x && y ? { x: entre(x.x, y.x, t), alt: entre(x.alt, y.alt, t), cor: mistura(x.cor, y.cor, t), halo: mistura(x.halo, y.halo, t) } : t < 0.5 ? x : y);
  return {
    amostras: a.amostras.map((c, i) => misturaOk(c, b.amostras[i], t)), mar: m('mar'), luzMul: m('luzMul'), luzCor: m('luzCor'), luzMix: entre(a.luzMix, b.luzMix, t),
    sombraMul: m('sombraMul'), sombraCor: m('sombraCor'), sombraMix: entre(a.sombraMix, b.sombraMix, t), dir: a.dir.map((v, i) => entre(v, b.dir[i], t)),
    sol: astro(a.sol, b.sol), lua: null, janelas: entre(a.janelas, b.janelas, t), noite: 0,
  };
}

function chaveDaHora(h) {
  let i = 0;
  while (i < CHAVES.length - 2 && h > CHAVES[i + 1].h) i++;
  return mesclar(CHAVES[i], CHAVES[i + 1], inverso(CHAVES[i].h, CHAVES[i + 1].h, h));
}

// direta: quanto resta de luz com direção; claro: multiplicador geral; seco: saturação perdida; bruma: quanto o longe se dissolve.
const CLIMAS = {
  limpo: { direta: 1, claro: 1, seco: 0, bruma: 0.12, astro: 1 },
  nublado: { direta: 0.5, claro: 0.95, seco: 0.24, bruma: 0.2, astro: 0.55 },
  nevoa: { direta: 0.32, claro: 1.0, seco: 0.36, bruma: 0.56, astro: 0.5 },
  chuva: { direta: 0.3, claro: 0.84, seco: 0.38, bruma: 0.34, astro: 0 },
  tempestade: { direta: 0.24, claro: 0.72, seco: 0.45, bruma: 0.3, astro: 0 },
};

/**
 * Tema do momento. `chave` permite que um final traga a própria paleta.
 */
export function criarTema({ hora = 0.35, noite = false, clima = 'limpo', ato = 1, chave = null, tinta = null } = {}) {
  const w = CLIMAS[clima] ? clima : 'limpo', cl = CLIMAS[w];
  let h = limitar(hora);
  const vermelho = ato >= 3 ? 1 : 0;
  if (vermelho) h = limitar(h + 0.17 * h * (0.4 + h));
  const base = chave ? { ...preparar({ ...chave }), noite: chave.noite ?? 0 } : noite ? { ...preparar({ ...CHAVE_NOITE }), noite: 1 } : chaveDaHora(h);

  const lavar = (c) => (cl.seco || cl.claro !== 1 ? apagar(c, cl.seco, cl.claro) : rgb(c));
  let ceu = base.amostras.map((c) => rgb(c));
  if (vermelho && !chave) ceu = ceu.map((c, i) => misturaOk(c, noite ? '#7a1f3a' : '#d02a3c', (noite ? 0.13 : 0.17) * Math.sin(Math.PI * (0.18 + 0.72 * i / (N - 1)))));
  if (tinta) ceu = ceu.map((c) => misturaOk(c, tinta.cor, tinta.q));
  ceu = ceu.map(lavar);
  if (w === 'nublado' || w === 'chuva' || w === 'tempestade') {
    // Céu encoberto: o alto e o baixo se aproximam.
    const media = ceu[Math.floor(N * 0.55)], q = w === 'nublado' ? 0.34 : 0.42;
    ceu = ceu.map((c) => misturaOk(c, media, q));
  }
  if (!base.noite && (w === 'tempestade' || w === 'chuva')) ceu = ceu.map((c, i) => misturaOk(c, ['#33444f', '#71868c'][w === 'chuva' ? 1 : 0], (w === 'tempestade' ? 0.62 : 0.5) * (1 - 0.38 * i / (N - 1))));
  if (w === 'nevoa') { const m = ceu[Math.floor(N * 0.72)]; ceu = ceu.map((c) => misturaOk(c, m, 0.62)); }

  const corCeu = (t) => {
    const p = limitar(t) * (N - 1), k = Math.min(N - 2, Math.floor(p));
    return mistura(ceu[k], ceu[k + 1], p - k);
  };
  const horizonte = ceu[N - 1];
  let mar = lavar(base.mar);
  if (w === 'tempestade') mar = misturaOk(mar, '#2c4650', base.noite ? 0.2 : 0.5);
  if (w === 'chuva') mar = misturaOk(mar, '#33525c', base.noite ? 0.15 : 0.35);
  if (w === 'nevoa') mar = misturaOk(mar, ceu[N - 2], 0.3);

  const neblina = mistura(ceu[N - 2], horizonte, 0.55);
  const luzMul = lavar(base.luzMul), luzCor = lavar(base.luzCor), sombraMul = lavar(base.sombraMul), sombraCor = lavar(base.sombraCor);
  const d = base.dir, dn = Math.hypot(d[0], d[1], d[2]), dir = d.map((v) => v / dn);
  const direta = cl.direta, claroGeral = w === 'tempestade' ? 0.86 : w === 'chuva' ? 0.93 : 1;
  const guardadas = new Map();

  const tema = {
    hora: h, noite: !!noite, clima: w, ato, ceu, corCeu, horizonte, neblina, dir, direta, bruma: cl.bruma, astroForca: cl.astro,
    noturno: base.noite, sol: base.sol, lua: base.lua ?? null,
    janelas: limitar(base.janelas + (w === 'chuva' ? 0.18 : w === 'tempestade' ? 0.32 : w === 'nevoa' ? 0.2 : 0)),
    mar, marLonge: misturaOk(mar, horizonte, base.noite ? 0.34 : 0.46), marPerto: misturaOk(apagar(mar, 0, 0.8), '#1c1030', base.noite ? 0.12 : 0.1),
    marClaro: misturaOk(mar, mistura(horizonte, ceu[N - 3], 0.35), base.noite ? 0.3 : 0.42), marEscuro: apagar(mar, 0, 0.82),
    luzCor, sombraCor, lampada: '#ffd37d', espuma: misturaOk('#fff6e8', horizonte, base.noite ? 0.5 : 0.22),

    // Intensidade de luz (0 a 1) numa face com esta normal; x para a direita, y para cima, z para o fundo.
    incide(nx, ny, nz) {
      const i = Math.max(0, nx * dir[0] + ny * dir[1] + nz * dir[2]);
      return limitar(i * 1.12 * direta + (1 - direta) * (0.42 + 0.3 * ny));
    },
    // Cor (rgb) de uma tinta sob a intensidade dada, com `longe` de bruma.
    rgb(tinta, intensidade, longe = 0) {
      const s = mistura(vezes(tinta, sombraMul), sombraCor, base.sombraMix);
      const l = mistura(vezes(tinta, luzMul), luzCor, base.luzMix * direta);
      let c = mistura(s, l, intensidade ** 0.85);
      if (claroGeral !== 1) c = c.map((v) => v * claroGeral);
      return longe > 0 ? mistura(c, neblina, longe) : c;
    },
    tom(tinta, intensidade, longe = 0) {
      const i = Math.round(limitar(intensidade) * 24), n = Math.round(limitar(longe) * 40);
      const chaveCor = `${typeof tinta === 'string' ? tinta : tinta.map((v) => v | 0).join()}|${i}|${n}`;
      let c = guardadas.get(chaveCor);
      if (!c) { c = css(tema.rgb(tinta, i / 24, n / 40)); guardadas.set(chaveCor, c); }
      return c;
    },
    face(tinta, nx, ny, nz, longe = 0) { return tema.tom(tinta, tema.incide(nx, ny, nz), longe); },
    // Luz de lâmpada vista de longe: só depende do quanto já escureceu.
    tomLuz(forca = 1) { return css(mistura(tema.rgb('#ffe2a0', 0.9), '#ffd37d', limitar(forca * (0.35 + tema.janelas)))); },
  };
  return tema;
}

export { paraOk, deOk };
