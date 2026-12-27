// Os onze navios. Cada um precisa ser reconhecido só pela silhueta.
import { fixo } from '../util.js';
import { mistura } from '../cor.js';
import { lavrarCasco, pontoDoCasco, faixaDoCasco, convesDoCasco, bordaInterna } from './forma.js';
import { tintasDoNavio } from './tintas.js';

const P = (l, t, d) => ({ l, t, d });

const CASCOS = {
  cargueiro: { L: 90, B: 6.8, D: 13.4, cal: 2.5, passo: 1.6, proa: { lanc: 4.6, salto: 3, inicio: 0.7, fino: 2.1 }, popa: { lanc: 5, salto: 1.6, fim: 0.24, cheio: 0.52, redonda: true }, castelos: [{ de: 0.84, ate: 1, h: 2.7 }, { de: 0, ate: 0.14, h: 2.5 }] },
  petroleiro: { L: 106, B: 8.2, D: 13, cal: 2.4, passo: 1.6, proa: { lanc: 5, salto: 2.2, inicio: 0.76, fino: 2.5 }, popa: { lanc: 4.4, salto: 1.2, fim: 0.2, cheio: 0.55, redonda: true }, castelos: [{ de: 0.87, ate: 1, h: 2.5 }, { de: 0, ate: 0.3, h: 2.8 }] },
  graneleiro: { L: 102, B: 8.2, D: 14, cal: 2.6, passo: 1.65, proa: { lanc: 4, salto: 1.6, inicio: 0.8, fino: 2.6 }, popa: { lanc: 3, salto: 0.8, fim: 0.16, cheio: 0.7 }, castelos: [{ de: 0.925, ate: 1, h: 2.4 }] },
  conteineres: { L: 108, B: 8.2, D: 14.4, cal: 2.7, passo: 1.7, proa: { lanc: 9, salto: 3.4, inicio: 0.66, fino: 1.9 }, popa: { lanc: 3, salto: 0.6, fim: 0.14, cheio: 0.82 }, castelos: [{ de: 0.9, ate: 1, h: 2.2 }] },
  pesqueiro: { L: 46, B: 5.4, D: 7.8, cal: 1.9, passo: 0.88, proa: { lanc: 4.6, salto: 5, inicio: 0.58, fino: 2 }, popa: { lanc: 1.8, salto: 1.2, fim: 0.22, cheio: 0.62 }, borda: 1.3 },
  guerra: { L: 100, B: 5.4, D: 10.4, cal: 2.4, passo: 1.12, proa: { lanc: 9, salto: 4.4, inicio: 0.54, fino: 1.8 }, popa: { lanc: 2.2, salto: 0.2, fim: 0.2, cheio: 0.62 }, castelos: [{ de: 0.52, ate: 1, h: 2.4 }], borda: 0.35 },
  passageiros: { L: 114, B: 7.4, D: 14.6, cal: 3, passo: 1.45, proa: { lanc: 8, salto: 4.4, inicio: 0.62, fino: 2 }, popa: { lanc: 6.5, salto: 2, fim: 0.26, cheio: 0.4, redonda: true }, castelos: [], borda: 0.8 },
  pesquisa: { L: 70, B: 6.4, D: 10, cal: 2.2, passo: 1.12, proa: { lanc: 6, salto: 3.4, inicio: 0.62, fino: 2 }, popa: { lanc: 1.2, salto: 0, fim: 0.14, cheio: 0.86 }, castelos: [{ de: 0.58, ate: 1, h: 2.6 }] },
  rebocador: { L: 38, B: 6, D: 6.8, cal: 1.7, passo: 0.74, proa: { lanc: 2.4, salto: 4, inicio: 0.6, fino: 2.4 }, popa: { lanc: 2.6, salto: 0.9, fim: 0.3, cheio: 0.5, redonda: true }, borda: 1.4 },
  veleiro: { L: 62, B: 5, D: 8.2, cal: 1.9, passo: 0.94, proa: { lanc: 8.5, salto: 3.4, inicio: 0.52, fino: 1.8, curva: 1.7 }, popa: { lanc: 7, salto: 2.2, fim: 0.3, cheio: 0.4 }, borda: 1 },
  fantasma: { L: 82, B: 6.4, D: 12.2, cal: 2.4, passo: 1.45, proa: { lanc: 0.8, salto: 3.6, inicio: 0.7, fino: 2.2 }, popa: { lanc: 7.5, salto: 2.4, fim: 0.28, cheio: 0.34, redonda: true }, castelos: [{ de: 0.86, ate: 1, h: 2 }] },
};

export const TIPOS = Object.keys(CASCOS);
export const caladoEmUnidades = (tipo, marcas) => { const g = CASCOS[tipo] ?? CASCOS.cargueiro; return g.cal + g.passo * Math.max(0, Math.min(6, marcas)); };

// ---------- peças ----------
const caixa = (c, ti, tt, ...jan) => (k) => { k.caixa(c, ti, tt); for (const j of jan) k.janelas(c, j); };
const escotilha = (l, comp, b, v, e, h = 1.5) => P(l, 0, (k) => { k.caixa({ l0: l - comp / 2, l1: l + comp / 2, v0: v, v1: v + h, b }, e.detalheEscotilha ?? e.escuro, e.lona ?? '#d8c3a0'); });

function mastro(l, v0, v1, e, { t = 0, larg = 0.62, cruz = 0, cor = e.detalhe, cai = 0 } = {}) {
  return P(l, t, (k) => {
    const c = k.cor(cor, -0.5, 0.2, k.lado * 0.8);
    k.tracos([[l, v0, t, l - cai, v1, t]], larg, c, 0.9);
    if (cruz) k.tracos([[l - cai * 0.7, v0 + (v1 - v0) * 0.7, t - cruz, l - cai * 0.7, v0 + (v1 - v0) * 0.7, t + cruz]], larg * 0.7, c, 0.8);
  });
}

// Pau de carga: do pé do mastro até a ponta, com o cabo que o segura.
function paus(l, v0, alto, alcances, e, t = 1.6) {
  return P(l, 0, (k) => {
    const c = k.cor(e.detalhe, 0.2, 0.4, k.lado), s = [], f = [];
    for (const [dl, dv] of alcances) for (const tt of [-t, t]) { s.push([l, v0 + 1.2, tt * 0.5, l + dl, v0 + dv, tt]); f.push([l, v0 + alto * 0.94, 0, l + dl, v0 + dv, tt]); }
    if (k.d > 1.1) k.tracos(f, 0.07, k.tinta(e.escuro, 0.35), 0.5);
    k.tracos(s, 0.46, c, 0.8);
  });
}

function bote(l, v, t, e, comp = 5) {
  return P(l, t, (k) => {
    if (comp * k.k < 3 || Math.sign(t) !== k.lado) return;
    const x = k.ctx, m = comp / 2, s = t + k.lado * 0.8;
    x.beginPath(); k.m(l - m, v + 1.5, s); k.n(l + m, v + 1.5, s); k.n(l + m * 0.72, v + 0.35, s); k.n(l + m * 0.4, v, s); k.n(l - m * 0.45, v, s); k.n(l - m * 0.8, v + 0.4, s); x.closePath(); k.encher(k.cor('#fff6ea', 0, 0.2, k.lado));
    x.beginPath(); k.m(l - m, v + 1.5, s); k.n(l + m, v + 1.5, s); k.n(l + m * 0.8, v + 2.15, s - k.lado * 0.8); k.n(l - m * 0.8, v + 2.15, s - k.lado * 0.8); x.closePath(); k.encher(k.cor('#f0793f', 0, 0.7, k.lado * 0.6));
  });
}

function chamine(l, v0, v1, r, e, { rt = r * 0.8, cai = 1.4, faixas = null, corpo = e.chamine, afina = 0.94 } = {}) {
  const fs = faixas ?? [[0.52, 0.76, e.chamine2], [0.88, 1, e.boca]];
  return P(l, 0, (k) => k.cilindro({ l, v0, v1, rl: r, rt, dl: -cai, afina }, corpo, fs, e.boca));
}

function pau(est, e, u = 0.004, alto = 7.2) { // mastro da bandeira, na popa
  const p = pontoDoCasco(est, u, est.D), v = p.D + p.cast + est.borda;
  return { l: p.l + 0.5, v0: v - 0.6, v1: v + alto, cai: 1.6 };
}

// ---------- modelos ----------
const M = {
  cargueiro(e, g) {
    const D = g.D, b = 6.2; e.lona = mistura('#e8d6b4', e.super, 0.3);
    return {
      partes: [
        ...[-30, -15.5, 16.5, 30].map((l) => escotilha(l, 8.4, 3.8, D, e, 1.7)),
        mastro(-22.6, D, D + 21, e, { cruz: 2.6, larg: 0.8 }), mastro(23.4, D, D + 21, e, { cruz: 2.6, larg: 0.8 }),
        paus(-22.6, D, 21, [[-10, 13.5], [9.5, 12.5]], e), paus(23.4, D, 21, [[-9.5, 12.5], [10, 13.5]], e),
        P(0, 0, (k) => {
          const A = { l0: -9.5, l1: 9.5, v0: D, v1: D + 3.4, b }, B2 = { l0: -8, l1: 8.4, v0: D + 3.4, v1: D + 6.6, b: b * 0.94 }, C = { l0: 1.6, l1: 8.2, v0: D + 6.6, v1: D + 9.6, b: b * 0.9 }, T = { l0: 1.8, l1: 7.6, v0: D + 9.6, v1: D + 10.3, b: b * 0.98 };
          caixa(A, e.super, e.conves, { v: D + 1.3, h: 0.95, passo: 2.3, larg: 0.95, sem: 3 })(k);
          caixa(B2, e.super, e.conves, { v: D + 4.6, h: 1, passo: 2, larg: 1, sem: 5 }, { v: D + 4.6, h: 1, passo: 2, larg: 1, face: 'frente', sem: 6 })(k);
          const cor = [chamine(-3.4, D + 6.6, D + 17.4, 2.5, e, { cai: 1 })], casa = P(5, 0, (q) => { caixa(C, mistura(e.super, e.madeira, 0.25), e.conves, { v: D + 7.9, h: 1.2, passo: 1.5, larg: 1.15, margem: 0.4, acesas: 0.9, sem: 7 }, { v: D + 7.9, h: 1.2, passo: 1.6, larg: 1.2, margem: 0.4, face: 'frente', acesas: 0.9, sem: 8 })(q); q.caixa(T, e.super, e.super); });
          for (const p of ordenar(k, [...cor, casa])) p.d(k);
        }),
        bote(-7, D + 6.8, -5.4, e), bote(-7, D + 6.8, 5.4, e),
      ], funis: [{ l: -4.4, v: D + 17.4 }], mastros: [[23.4, D + 21], [-22.6, D + 21]], antena: [5, D + 10.3], topo: D + 22,
    };
  },

  petroleiro(e, g) {
    const D = g.D, V = D + 2.8, conves = mistura('#a85c47', e.casco, 0.22); e.convesPrincipal = conves;
    return {
      partes: [
        P(6, 0, (k) => { // passarela e tubulação ao longo do convés
          const c = k.cor('#f0d3a4', 0, 0.7, k.lado), s = [], y = D + 3;
          for (let l = -20; l <= 38; l += 5.2) s.push([l, D, 0, l, y, 0]);
          k.tracos([[-22, D + 0.5, -2.6, 40, D + 0.5, -2.6], [-22, D + 0.5, 2.6, 40, D + 0.5, 2.6], [-22, D + 0.5, 1.5, 40, D + 0.5, 1.5]], 0.5, k.cor(e.detalhe, 0, 0.8, k.lado), 0.6);
          k.tracos(s, 0.3, k.tinta(e.escuro, 0.4), 0.5);
          k.linha([[-23, y, 0], [41, y, 0]], 0.62, c, 0.9);
        }),
        ...[-12, 26, 35].flatMap((l) => [P(l, 0, (k) => k.caixa({ l0: l - 1, l1: l + 1, v0: D, v1: D + 1.2, b: 1, t: -4.6 }, e.detalhe, '#e7c890')), P(l, 4.6, (k) => k.caixa({ l0: l - 1, l1: l + 1, v0: D, v1: D + 1.2, b: 1, t: 4.6 }, e.detalhe, '#e7c890'))]),
        P(-7, 0, (k) => { // colunas de carga, no meio
          const c = k.cor(e.detalhe, 0.2, 0.4, k.lado);
          k.tracos([[-7, D, -3, -7, D + 10, -3], [-7, D, 3, -7, D + 10, 3], [-7, D + 9.6, -3.4, -7, D + 9.6, 3.4]], 0.6, c, 0.9);
          k.tracos([[-7, D + 1.4, -3, -15, D + 7.6, -3.2], [-7, D + 1.4, 3, 1, D + 7.6, 3.2]], 0.42, c, 0.8);
          k.caixa({ l0: -9, l1: -5, v0: D, v1: D + 1.6, b: 5.6 }, '#8d6f62', '#caa983');
        }),
        P(11, 0, (k) => { // ponte de comando, um pouco à frente do meio
          const A = { l0: 5.6, l1: 16.4, v0: D + 1.2, v1: D + 4.4, b: 7 }, B2 = { l0: 6.4, l1: 15.8, v0: D + 4.4, v1: D + 7.4, b: 6.6 }, C = { l0: 8.6, l1: 15.4, v0: D + 7.4, v1: D + 10.4, b: 6 };
          k.caixa({ l0: 7, l1: 15, v0: D, v1: D + 1.4, b: 5 }, e.escuro);
          caixa(A, e.super, e.conves, { v: D + 2.4, h: 1, passo: 2, larg: 1, sem: 11 })(k); caixa(B2, e.super, e.conves, { v: D + 5.5, h: 1, passo: 2, larg: 1, sem: 12 }, { v: D + 5.5, h: 1, passo: 2, larg: 1, face: 'frente', sem: 13 })(k);
          caixa(C, e.super, e.super, { v: D + 8.6, h: 1.2, passo: 1.5, larg: 1.2, margem: 0.4, acesas: 0.9, sem: 14 }, { v: D + 8.6, h: 1.2, passo: 1.5, larg: 1.2, margem: 0.4, face: 'frente', acesas: 0.9, sem: 15 })(k);
          k.tracos([[10, D + 10.4, 0, 9.4, D + 19, 0], [9.6, D + 16, -1.6, 9.6, D + 16, 1.6]], 0.5, k.cor(e.detalhe, 0, 0.3, k.lado), 0.9);
        }),
        P(-37, 0, (k) => {
          const A = { l0: -47, l1: -26, v0: V, v1: V + 3.4, b: 6.8 }, B2 = { l0: -45, l1: -28.5, v0: V + 3.4, v1: V + 6.4, b: 6.2 };
          caixa(A, e.super, e.conves, { v: V + 1.2, h: 1, passo: 2.1, larg: 1, sem: 21 }, { v: V + 1.2, h: 1, passo: 2.1, larg: 1, face: 'frente', sem: 25 })(k);
          caixa(B2, e.super, e.conves, { v: V + 4.5, h: 1, passo: 2.1, larg: 1, sem: 22 }, { v: V + 4.5, h: 1, passo: 2.1, larg: 1, face: 'frente', sem: 26 })(k);
          chamine(-38, V + 6.4, V + 17, 3.1, e, { rt: 2.3, cai: 2 }).d(k);
        }),
        bote(-32, V + 6.6, -5.6, e), bote(-32, V + 6.6, 5.6, e),
        mastro(41.5, D + 2.5, D + 14, e, { cruz: 1.6 }),
      ], funis: [{ l: -40, v: V + 17 }], mastros: [[9.4, D + 19], [41.5, D + 14]], antena: [12, D + 10.4], topo: D + 21,
    };
  },

  graneleiro(e, g) {
    const D = g.D, tampas = [-27.6, -15.8, -4, 7.8, 19.6, 31.4], tampa = mistura('#d9a45f', e.casco, 0.18);
    e.lona = mistura(tampa, '#fff0d0', 0.3); e.detalheEscotilha = tampa;
    return {
      partes: [
        ...tampas.map((l) => escotilha(l, 9.4, 6, D, e, 2.6)),
        ...[-21.7, -9.9, 1.9, 13.7, 25.5].filter((_, i) => i !== 2).map((l) => P(l, 0, (k) => { // guindastes de convés
          const c = mistura('#f4dfb0', e.super, 0.4);
          k.cilindro({ l, v0: D, v1: D + 9.6, rl: 1.15 }, c);
          k.caixa({ l0: l - 1.7, l1: l + 1.7, v0: D + 9.6, v1: D + 12.6, b: 1.5 }, c, c);
          k.tracos([[l + 1.2, D + 10.4, 0, l + 11.4, D + 15.4, 0]], 0.75, k.cor(e.faixa === '#fff3e2' ? e.detalhe : e.faixa, 0, 0.4, k.lado), 1);
          k.tracos([[l, D + 12.8, 0, l + 11.4, D + 15.4, 0], [l + 11.4, D + 15.4, 0, l + 11.4, D + 9, 0]], 0.1, k.tinta(e.escuro, 0.35), 0.5);
        })),
        P(-41, 0, (k) => {
          const A = { l0: -47, l1: -35, v0: D, v1: D + 12.6, b: 7.2 }, C = { l0: -44.4, l1: -35.2, v0: D + 12.6, v1: D + 15.8, b: 6.4 }, asa = { l0: -39.4, l1: -35.6, v0: D + 12.4, v1: D + 13.5, b: 8.7 };
          caixa(A, e.super, e.conves, ...[1.4, 4.4, 7.4, 10.2].flatMap((v, i) => [{ v: D + v, h: 1, passo: 2, larg: 1, sem: 31 + i }, { v: D + v, h: 1, passo: 2, larg: 1, face: 'frente', sem: 41 + i }]))(k);
          k.caixa(asa, e.super, e.super);
          caixa(C, e.super, e.super, { v: D + 13.8, h: 1.2, passo: 1.4, larg: 1.2, margem: 0.4, acesas: 0.9, sem: 36 }, { v: D + 13.8, h: 1.2, passo: 1.4, larg: 1.2, margem: 0.4, face: 'frente', acesas: 0.9, sem: 37 })(k);
          k.tracos([[-40, D + 15.8, 0, -40.4, D + 22, 0], [-40.2, D + 19.6, -1.8, -40.2, D + 19.6, 1.8]], 0.5, k.cor(e.detalhe, 0, 0.3, k.lado), 0.9);
        }),
        chamine(-47.6, D, D + 16.4, 2, e, { rt: 2.6, cai: 0.4, faixas: [[0.62, 0.8, e.chamine2], [0.92, 1, e.boca]] }),
        mastro(44, D + 2, D + 11, e, { cruz: 1.2 }),
      ], funis: [{ l: -48, v: D + 16.4 }], mastros: [[-40.4, D + 22], [44, D + 11]], antena: [-39, D + 15.8], topo: D + 23,
    };
  },

  conteineres(e, g) {
    const D = g.D, cores = [mistura(e.cor, '#ffffff', 0.12), '#e2674a', '#2c7f86', '#f0c072', mistura(e.cor, '#2a1730', 0.25), '#f4e6cf', '#8a4a72', mistura(e.clara, '#ffffff', 0.1)];
    const pilha = (l0, l1, n, s) => P((l0 + l1) / 2, 0, (k) => {
      const h = 2.75, v0 = D + 1, b = 7.4, S = k.lado, x = k.ctx;
      const cor = (i, j) => cores[Math.floor(fixo(s * 97 + i * 13 + j * 29) * cores.length)];
      k.caixa({ l0, l1, v0: D, v1: v0, b: 7 }, e.escuro);
      k.caixa({ l0, l1, v0, v1: v0 + n * h, b }, cor(0, 1), cor(9, 2));
      for (let i = 0; i < n; i++) {
        const y0 = v0 + i * h, y1 = y0 + h - 0.14, m = (l0 + l1) / 2;
        for (const [a, c, j] of [[l0, m - 0.12, 0], [m + 0.12, l1, 1]]) k.poli([[a, y0, S * b], [c, y0, S * b], [c, y1, S * b], [a, y1, S * b]], k.cor(cor(i, j), 0, 0.05, S));
        const f = k.frente ? l1 : l0, nl = k.frente ? 0.97 : -0.97;
        if (Math.abs(k.s) > 0.1) for (let q = 0; q < 5; q++) { const t0 = -b + (q * 2 * b) / 5, t1 = t0 + (2 * b) / 5 - 0.12; k.poli([[f, y0, t0], [f, y0, t1], [f, y1, t1], [f, y1, t0]], k.cor(cor(i, q + 3), nl, 0.1, 0)); }
      }
      if (k.d > 2.2) { x.beginPath(); for (let i = 0; i < n; i++) for (let a = l0 + 0.7; a < l1; a += 1.15) { k.m(a, v0 + i * h + 0.4, S * (b + 0.02)); k.n(a, v0 + i * h + h - 0.55, S * (b + 0.02)); } x.strokeStyle = 'rgba(42,23,48,.16)'; x.lineWidth = Math.max(0.5, 0.16 * k.k); x.stroke(); }
    });
    return {
      partes: [
        pilha(-51, -42, 3, 1), pilha(-23.6, -13.4, 6, 2), pilha(-12.6, -2.4, 6, 3), pilha(-1.6, 8.6, 5, 4), pilha(9.4, 19.6, 6, 5), pilha(20.4, 30.6, 5, 6), pilha(31.4, 40, 3, 7),
        P(-29.6, 0, (k) => {
          const A = { l0: -34, l1: -26, v0: D, v1: D + 18, b: 7 }, C = { l0: -33, l1: -26.4, v0: D + 18, v1: D + 21.2, b: 6 }, asa = { l0: -29.6, l1: -26.2, v0: D + 17.8, v1: D + 19, b: 8.8 };
          caixa(A, e.super, e.conves, ...[1.6, 4.6, 7.6, 10.6, 13.6].flatMap((v, i) => [{ v: D + v, h: 1, passo: 1.9, larg: 0.95, sem: 51 + i }, { v: D + v, h: 1, passo: 1.9, larg: 0.95, face: 'frente', sem: 61 + i }]))(k);
          k.caixa(asa, e.super, e.super);
          caixa(C, e.super, e.super, { v: D + 19.2, h: 1.2, passo: 1.4, larg: 1.2, margem: 0.4, acesas: 0.9, sem: 57 }, { v: D + 19.2, h: 1.2, passo: 1.4, larg: 1.2, margem: 0.4, face: 'frente', acesas: 0.9, sem: 58 })(k);
          k.tracos([[-30, D + 21.2, 0, -30.4, D + 27, 0], [-30.2, D + 25, -2, -30.2, D + 25, 2]], 0.5, k.cor(e.detalhe, 0, 0.3, k.lado), 0.9);
        }),
        chamine(-38, D, D + 17.6, 2.7, e, { rt: 3.6, cai: 0.6, faixas: [[0.6, 0.8, e.chamine2], [0.92, 1, e.boca]] }),
        mastro(48, D + 3, D + 12, e, { cruz: 1.2 }),
      ], funis: [{ l: -38.6, v: D + 17.6 }], mastros: [[-30.4, D + 27], [48, D + 12]], antena: [-29.4, D + 21.2], topo: D + 28,
    };
  },

  pesqueiro(e, g) {
    const D = g.D;
    return {
      partes: [
        P(-1, 0, (k) => {
          const A = { l0: -6.4, l1: 5, v0: D, v1: D + 3.8, b: 3.9 }, C = { l0: -3.4, l1: 4.2, v0: D + 3.8, v1: D + 7.4, b: 3.4, r1: 0.6 }, T = { l0: -4.2, l1: 5, v0: D + 7.4, v1: D + 8, b: 4 };
          caixa(A, e.super, e.conves, { v: D + 1.7, h: 1.1, passo: 2.6, larg: 1.1, sem: 71 })(k);
          chamine(-5, D + 3.8, D + 9, 0.95, e, { rt: 0.95, cai: 0.3 }).d(k);
          caixa(C, e.super, e.super, { v: D + 5.2, h: 1.4, passo: 1.75, larg: 1.35, margem: 0.4, acesas: 1, sem: 72 }, { v: D + 5.2, h: 1.4, passo: 1.7, larg: 1.35, margem: 0.3, face: 'frente', acesas: 1, sem: 73 })(k);
          k.caixa(T, e.casco, e.chamine);
          k.tracos([[0.6, D + 8, 0, 0.6, D + 12.4, 0]], 0.3, k.cor(e.detalhe, 0, 0.3, k.lado), 0.8);
        }),
        mastro(10.4, D + 0.6, D + 18, e, { larg: 0.62, cor: e.madeira }),
        P(10.2, 0, (k) => { // pau de carga e rede que pende
          const c = k.cor(e.madeira, 0, 0.5, k.lado);
          k.tracos([[10.4, D + 3, 0, 20, D + 13.6, 0], [10.4, D + 2.6, 0, 2.6, D + 14.2, 0]], 0.46, c, 0.8);
          k.tracos([[10.4, D + 17.6, 0, 20, D + 13.6, 0], [10.4, D + 17.6, 0, 2.6, D + 14.2, 0], [10.4, D + 17.6, 0, 23.6, D + 6, 0], [10.4, D + 17.6, 0, -16.4, D + 10.6, 0]], 0.1, k.tinta(e.escuro, 0.4), 0.55);
        }),
        P(-16.6, 0, (k) => { // pórtico da popa e tambor da rede
          const c = k.cor(e.detalhe, -0.4, 0.3, k.lado);
          k.tracos([[-17.4, D + 0.6, -4, -16.6, D + 10.6, -3.2], [-17.4, D + 0.6, 4, -16.6, D + 10.6, 3.2], [-16.6, D + 10.6, -3.6, -16.6, D + 10.6, 3.6]], 0.72, c, 1);
          k.caixa({ l0: -14.6, l1: -10.4, v0: D, v1: D + 2.9, b: 3 }, '#e0633f', '#f08a56');
          k.poli([[-16.6, D + 10.4, k.lado * 2.8], [-15.4, D + 5.4, k.lado * 3], [-12.8, D + 3, k.lado * 3], [-14.6, D + 3.4, k.lado * 3]], k.tinta('#e88a55', 0.55));
        }),
        P(15, 3.4, (k) => { for (const [l, v, c] of [[14.4, 1.4, '#ffb347'], [16, 1.7, '#ff7a5c'], [15.2, 2.6, '#ffd37d']]) k.esfera(l, D + v + 1.2, k.lado * 2.4, 0.85, c); }),
      ], funis: [{ l: -5.3, v: D + 9 }], mastros: [[10.4, D + 18]], antena: [1, D + 8], topo: D + 19,
    };
  },

  guerra(e, g) {
    const D = g.D, V = D + 2.4;
    const torre = (l, v, s) => P(l, 0, (k) => {
      const f = Math.sign(s);
      if (!((f > 0) === k.frente)) for (const t of [-0.9, 0.9]) k.tracos([[l + f * 2, v + 1.7, t, l + f * 9, v + 2.9, t]], 0.5, k.cor(e.detalhe, 0, 0.6, k.lado), 0.9);
      k.caixa({ l0: l - 2.9, l1: l + 2.9, v0: v, v1: v + 2.7, b: 2.6, r0: f > 0 ? 0.4 : 1.6, r1: f > 0 ? 1.6 : 0.4, b1: 2 }, e.super, mistura(e.super, '#ffffff', 0.12));
      if ((f > 0) === k.frente) for (const t of [-0.9, 0.9]) k.tracos([[l + f * 2, v + 1.7, t, l + f * 9, v + 2.9, t]], 0.5, k.cor(e.detalhe, 0, 0.6, k.lado), 0.9);
    });
    return {
      partes: [
        torre(33, V, 1), P(24.6, 0, (k) => k.caixa({ l0: 21.6, l1: 27.4, v0: V, v1: V + 2.6, b: 3.2 }, e.super)), torre(24.6, V + 2.6, 1), torre(-36, D, -1), P(-27, 0, (k) => k.caixa({ l0: -31, l1: -19, v0: D, v1: D + 3, b: 3.6 }, e.super)), torre(-27.4, D + 3, -1),
        P(12, 0, (k) => {
          const A = { l0: 4.6, l1: 19.6, v0: V, v1: V + 3.4, b: 4.6 }, B2 = { l0: 7, l1: 18, v0: V + 3.4, v1: V + 7, b: 4, r1: 0.8 }, C = { l0: 9, l1: 16.8, v0: V + 7, v1: V + 10, b: 3.4, r1: 0.7 }, T = { l0: 8.6, l1: 16.6, v0: V + 10, v1: V + 10.7, b: 3.8 };
          caixa(A, e.super, e.conves, { v: V + 1.4, h: 0.8, passo: 2.4, larg: 0.8, sem: 81 })(k); k.caixa(B2, e.super, e.conves);
          caixa(C, e.super, e.super, { v: V + 8.2, h: 1, passo: 1.4, larg: 1.2, margem: 0.3, acesas: 0.7, sem: 82 }, { v: V + 8.2, h: 1, passo: 1.4, larg: 1.2, margem: 0.3, face: 'frente', acesas: 0.7, sem: 83 })(k); k.caixa(T, e.super, e.super);
        }),
        P(5, 0, (k) => { // mastro em tripé com antena de radar
          const c = k.cor(e.detalhe, 0, 0.35, k.lado);
          k.tracos([[5.4, V + 3, 0, 4.4, V + 22, 0], [1.6, V + 3, -1.8, 4.6, V + 15, 0], [1.6, V + 3, 1.8, 4.6, V + 15, 0], [4.6, V + 17.4, -2.8, 4.6, V + 17.4, 2.8]], 0.55, c, 0.9);
          k.caixa({ l0: 2.6, l1: 6.6, v0: V + 13.6, v1: V + 14.5, b: 1.3 }, e.detalhe);
          k.poli([[2.2, V + 19.4, 0], [6.8, V + 19.4, 0], [6.2, V + 21, 0], [2.8, V + 21, 0]], c);
        }),
        chamine(-2.8, D, D + 14.6, 2.6, e, { rt: 1.9, cai: 1.9, corpo: e.super, faixas: [[0.6, 0.76, e.faixa], [0.86, 1, e.boca]] }), chamine(-14, D, D + 13.4, 2.4, e, { rt: 1.8, cai: 1.9, corpo: e.super, faixas: [[0.6, 0.76, e.faixa], [0.86, 1, e.boca]] }),
        P(-8.4, 0, (k) => k.caixa({ l0: -10.8, l1: -5.8, v0: D, v1: D + 2.2, b: 3 }, e.detalhe)),
        mastro(-20, D + 3, D + 16, e, { cruz: 2 }),
      ], funis: [{ l: -4.7, v: D + 14.6 }, { l: -15.9, v: D + 13.4 }], mastros: [[4.4, V + 22], [-20, D + 16]], antena: [-22, D + 3], topo: V + 23, numero: true,
    };
  },

  passageiros(e, g) {
    const D = g.D, b = 7;
    const niveis = [[-41, 33, 0, 3, b], [-38, 30, 3, 6, b * 0.97], [-34, 27, 6, 9, b * 0.94], [-28, 24, 9, 11.4, b * 0.86]];
    return {
      partes: [
        P(-4, 0, (k) => {
          niveis.forEach(([l0, l1, v0, v1, bb], i) => {
            const c = { l0, l1, v0: D + v0, v1: D + v1, b: bb, r1: 1 }, jan = i === 1 ? { v: D + v0 + 0.7, h: 1.6, passo: 2.7, larg: 2.1, margem: 1, acesas: 0.9, sem: 90 } : { v: D + v0 + 1.05, h: 0.95, passo: 1.9, larg: 0.95, margem: 1.2, acesas: 0.8, sem: 91 + i };
            caixa(c, e.super, i > 1 ? e.conves : e.super, jan, { ...jan, face: 'frente', sem: 96 + i })(k);
          });
          const C = { l0: 18, l1: 25.6, v0: D + 11.4, v1: D + 14.2, b: b * 0.92, r1: 0.8 };
          caixa(C, e.super, e.super, { v: D + 12.5, h: 1.1, passo: 1.4, larg: 1.2, margem: 0.4, acesas: 0.9, sem: 101 }, { v: D + 12.5, h: 1.1, passo: 1.4, larg: 1.2, margem: 0.4, face: 'frente', acesas: 0.9, sem: 102 })(k);
          const itens = [[10.5, 0], [-4.5, 0], [-19.5, 0]].map(([l]) => chamine(l, D + 11.2, D + 25.4, 3.2, e, { rt: 2.1, cai: 3, corpo: e.cor === '#8f5f00' ? '#dd9d2b' : e.casco === '#dfe9e8' ? e.cor : mistura(e.cor, e.clara, 0.18), faixas: [[0.6, 0.72, '#fff3e2'], [0.84, 1, '#241a2c']] }));
          for (const p of ordenar(k, itens)) p.d(k);
        }),
        ...[-30, -23, -16, -9, -2, 5, 12].flatMap((l) => [bote(l, D + 9.4, -6.3, e, 5.4), bote(l, D + 9.4, 6.3, e, 5.4)]),
        mastro(38, D, D + 25, e, { cruz: 2, cai: 1.4, larg: 0.7 }), mastro(-37, D + 6, D + 23, e, { cruz: 1.6, cai: 1.4, larg: 0.6 }),
        P(0, 0, (k) => k.tracos([[36.6, D + 25, 0, 54, D + 5, 0], [36.6, D + 25, 0, -38.4, D + 23, 0], [-38.4, D + 23, 0, -54, D + 3, 0]], 0.09, k.tinta(e.escuro, 0.5), 0.5)),
      ], funis: [{ l: 7.5, v: D + 25.4 }, { l: -7.5, v: D + 25.4 }, { l: -22.5, v: D + 25.4 }], mastros: [[36.6, D + 25], [-38.4, D + 23]], antena: [21, D + 14.2], topo: D + 27, vigias: 2,
    };
  },

  pesquisa(e, g) {
    const D = g.D, V = D + 2.6, amarelo = '#f7b733';
    return {
      partes: [
        P(14, 0, (k) => {
          const A = { l0: 1, l1: 22, v0: V, v1: V + 3.2, b: 5.8, r1: 0.6 }, B2 = { l0: 4, l1: 20.6, v0: V + 3.2, v1: V + 6.2, b: 5.4, r1: 0.8 }, C = { l0: 9, l1: 19.6, v0: V + 6.2, v1: V + 9.6, b: 5.8, r1: 1.4, r0: 0.6 };
          caixa(A, e.super, e.super, { v: V + 1.2, h: 1, passo: 2, larg: 1, sem: 111 }, { v: V + 1.2, h: 1, passo: 2, larg: 1, face: 'frente', sem: 112 })(k); caixa(B2, e.super, e.super, { v: V + 4.2, h: 1, passo: 2, larg: 1, sem: 113 }, { v: V + 4.2, h: 1, passo: 2, larg: 1, face: 'frente', sem: 114 })(k);
          caixa(C, e.super, e.super, { v: V + 7.3, h: 1.4, passo: 1.5, larg: 1.35, margem: 0.5, acesas: 1, sem: 115 }, { v: V + 7.3, h: 1.4, passo: 1.5, larg: 1.35, margem: 0.4, face: 'frente', acesas: 1, sem: 116 })(k);
          k.tracos([[13, V + 9.6, 0, 12.6, V + 20, 0], [12.8, V + 15, -2.6, 12.8, V + 15, 2.6], [12.7, V + 17.6, -1.6, 12.7, V + 17.6, 1.6]], 0.5, k.cor(e.detalhe, 0, 0.3, k.lado), 0.9);
          k.esfera(6.6, V + 9.4, 0, 3, '#fdf6ea'); k.esfera(17, V + 11, 0, 1.5, '#fdf6ea');
        }),
        chamine(-2.4, D, D + 10.6, 1.7, e, { rt: 2.6, cai: 0.5 }),
        P(-14, 0, (k) => { // guindaste de laboratório
          const c = k.cor(amarelo, 0, 0.4, k.lado);
          k.cilindro({ l: -11, t: k.lado * 2.6, v0: D, v1: D + 5.6, rl: 0.9 }, amarelo); k.tracos([[-11, D + 5.4, k.lado * 2.6, -21, D + 9.6, k.lado * 1.6]], 0.75, c, 1);
          k.caixa({ l0: -9.4, l1: -5, v0: D, v1: D + 2.8, b: 3, t: -k.lado * 1.6 }, mistura(e.cor, '#ffffff', 0.25));
        }),
        P(-25, 0, (k) => { // minissubmarino amarelo
          k.esfera(-23, D + 2.2, 0, 1.75, amarelo); k.esfera(-25.2, D + 2.2, 0, 1.75, amarelo); k.caixa({ l0: -25.4, l1: -22.8, v0: D + 0.5, v1: D + 3.8, b: 1.6 }, amarelo); k.esfera(-22, D + 2.3, k.lado * 0.4, 0.9, '#5a8f9c');
          k.caixa({ l0: -24.8, l1: -23.2, v0: D + 3.8, v1: D + 4.9, b: 0.8 }, '#e2674a');
        }),
        P(-32.4, 0, (k) => { // pórtico em A na popa
          const c = k.cor(e.faixa === '#fff3e2' ? e.detalhe : e.faixa, 0, 0.35, k.lado);
          k.tracos([[-31, D, -4.8, -35, D + 11.4, -3.8], [-31, D, 4.8, -35, D + 11.4, 3.8], [-35, D + 11.4, -4.2, -35, D + 11.4, 4.2]], 0.95, c, 1.1);
          k.tracos([[-35, D + 11.2, 0, -35, D + 6.4, 0]], 0.12, k.tinta(e.escuro, 0.4), 0.5);
        }),
      ], funis: [{ l: -2.9, v: D + 10.6 }], mastros: [[12.6, V + 20]], antena: [2, V + 3.2], topo: V + 21,
    };
  },

  rebocador(e, g) {
    const D = g.D;
    return {
      partes: [
        P(2, 0, (k) => {
          const A = { l0: -7, l1: 9.4, v0: D, v1: D + 3.6, b: 4, r1: 0.4 }, C = { l0: 0.6, l1: 8, v0: D + 3.6, v1: D + 7.8, b: 3.3, r1: 0.7 }, T = { l0: -0.2, l1: 8.6, v0: D + 7.8, v1: D + 8.5, b: 3.9 };
          caixa(A, e.super, e.conves, { v: D + 1.5, h: 1.1, passo: 2.6, larg: 1.1, sem: 121 })(k);
          chamine(-3.6, D + 3.6, D + 10.6, 1.8, e, { rt: 1.6, cai: 0.4 }).d(k);
          caixa(C, e.super, e.super, { v: D + 5.4, h: 1.5, passo: 1.75, larg: 1.45, margem: 0.4, acesas: 1, sem: 122 }, { v: D + 5.4, h: 1.5, passo: 1.6, larg: 1.35, margem: 0.3, face: 'frente', acesas: 1, sem: 123 })(k);
          k.caixa(T, e.casco, e.chamine);
          k.tracos([[2.6, D + 8.5, 0, 2, D + 15.4, 0], [2.3, D + 12.4, -1.6, 2.3, D + 12.4, 1.6]], 0.42, k.cor(e.detalhe, 0, 0.3, k.lado), 0.9);
        }),
        P(-11, 0, (k) => { k.cilindro({ l: -10.4, v0: D, v1: D + 1.8, rl: 1.6 }, e.detalhe); k.tracos([[-13.4, D, -1.4, -13.4, D + 3, -1.4], [-13.4, D, 1.4, -13.4, D + 3, 1.4], [-13.4, D + 2.4, -2, -13.4, D + 2.4, 2]], 0.6, k.cor(e.escuro, 0, 0.4, k.lado), 0.9); }),
      ], funis: [{ l: -4, v: D + 10.6 }], mastros: [[2, D + 15.4]], antena: [4, D + 8.5], topo: D + 17, pneus: true,
    };
  },

  veleiro(e, g) {
    const D = g.D, pano = e.vela ?? '#fbeed6', pano2 = e.vela2 ?? mistura(e.cor, e.clara, 0.3), mast = [[17, 42], [-1.5, 46], [-19.5, 39]];
    const vela = (pts, cor, i = 0.72) => (k) => { // pano enfunado: metade clara, metade em sombra
      const x = k.ctx; x.beginPath();
      pts.forEach(([l, v, t], j) => (j ? k.n(l, v, t) : k.m(l, v, t))); x.closePath(); k.encher(k.tinta(cor, i));
    };
    const latina = (l, alto) => P(l - 7, 0.6, (k) => {
      const bo = k.lado * -2.6, pe = D + 5, xL = l - 0.8;
      vela([[xL, pe, 0], [xL, D + alto * 0.7, 0], [l - 9.6, D + alto * 0.9, bo], [l - 12.6, D + alto * 0.52, bo * 1.3], [l - 14.4, pe + 0.6, bo]], pano, 0.86)(k);
      vela([[l - 5.4, pe + 0.2, bo * 0.4], [l - 5.8, D + alto * 0.795, bo * 0.6], [l - 9.6, D + alto * 0.9, bo], [l - 12.6, D + alto * 0.52, bo * 1.3], [l - 14.4, pe + 0.6, bo]], pano, 0.6)(k);
      k.tracos([[l, pe - 0.6, 0, l - 15, pe, bo], [l, D + alto * 0.68, 0, l - 10, D + alto * 0.915, bo]], 0.5, k.cor(e.madeira, 0, 0.4, k.lado), 0.8);
      vela([[xL, D + alto * 0.74, 0], [xL, D + alto * 0.99, 0], [l - 8.6, D + alto * 0.9, bo * 0.9]], pano2, 0.8)(k);
    });
    return {
      partes: [
        P(33, 0, (k) => k.tracos([[25, D + 3.6, 0, 47, D + 9.6, 0]], 0.75, k.cor(e.madeira, 0, 0.5, k.lado), 1)),
        ...mast.map(([l, a]) => mastro(l, D, D + a, e, { cor: e.madeira, larg: 0.72, cai: 0.8 })), ...mast.map(([l, a]) => latina(l, a)),
        P(30, 0, (k) => {
          const ap = (a, b, cv, cor) => { vela([[a, D + 7.6 + (a - 30) * 0.22, 0], [16.6, D + cv, 0], [b, D + 7.4, k.lado * -1.6]], cor, 0.88)(k); vela([[(a + b) / 2, D + 7.8, k.lado * -0.8], [16.6, D + cv, 0], [b, D + 7.4, k.lado * -1.6]], cor, 0.62)(k); };
          ap(46, 34, 40, pano); ap(38, 26.5, 36, pano); ap(31, 19.5, 31, pano2);
        }),
        P(-8, 0, (k) => caixa({ l0: -12, l1: -5, v0: D, v1: D + 2.2, b: 2.6 }, e.madeira, '#d9b98d', { v: D + 0.8, h: 0.8, passo: 2, larg: 0.9, sem: 131 })(k)),
      ], funis: [], mastros: mast.map(([l, a]) => [l - 0.8, D + a]), antena: [-8, D + 2.2], topo: D + 47,
    };
  },

  fantasma(e, g, visual) {
    const D = g.D; e.lona = '#9b8c80';
    const torta = !!visual?.chamineTorta;
    return {
      partes: [
        ...[-25, 14, 27].map((l) => escotilha(l, 7.4, 3.4, D, e, 1.4)),
        mastro(20.6, D, D + 22, e, { cruz: 2, larg: 0.7, cai: 1.2 }), mastro(-17.6, D, D + 20, e, { cruz: 2, larg: 0.7, cai: 1.2 }),
        paus(20.6, D, 22, [[-8.4, 14.5]], e), paus(-17.6, D, 20, [[-9, 13]], e),
        P(1, 0, (k) => {
          const A = { l0: -11, l1: 8, v0: D, v1: D + 3.2, b: 5.8 }, B2 = { l0: 0.6, l1: 7.6, v0: D + 3.2, v1: D + 6.2, b: 5.2 }, C = { l0: 1.4, l1: 6.6, v0: D + 6.2, v1: D + 9.4, b: 4.4 };
          caixa(A, e.super, e.conves, { v: D + 1.2, h: 0.95, passo: 2.7, larg: 0.9, acesas: 0, sem: 141 })(k);
          if (k.tema.janelas > 0.1) { const v = D + 1.2; k.poli([[-9.6, v, k.lado * 5.85], [-8.6, v, k.lado * 5.85], [-8.6, v + 1, k.lado * 5.85], [-9.6, v + 1, k.lado * 5.85]], k.tema.tomLuz(1)); }
          const casa = P(4, 0, (q) => { caixa(B2, e.super, e.conves, { v: D + 4.2, h: 0.9, passo: 2.2, larg: 0.9, acesas: 0, sem: 142 })(q); caixa(C, mistura(e.super, e.madeira, 0.4), e.super, { v: D + 7.4, h: 1.2, passo: 1.5, larg: 1.1, margem: 0.4, acesas: 0.25, sem: 143 }, { v: D + 7.4, h: 1.2, passo: 1.5, larg: 1.1, margem: 0.3, face: 'frente', acesas: 0.25, sem: 144 })(q); });
          // Chaminé alta e fina. Torta: a metade de cima cai para a popa e para um bordo.
          const cano = P(-4.6, 0, (q) => {
            const f = [[0.3, 0.62, e.chamine2]], base = D + 3.2, meio = base + 8.4, topo = base + 17.4;
            if (torta) { q.cilindro({ l: -4.6, v0: base, v1: meio, rl: 1.75, rt: 1.6, dl: -0.4 }, e.chamine); q.cilindro({ l: -4.95, v0: meio - 0.35, v1: topo - 0.7, rl: 1.72, rt: 1.55, dl: -3.7, dt: 0.6 }, e.chamine, [[0.2, 0.5, e.chamine2], [0.84, 1, e.boca]], e.boca); }
            else q.cilindro({ l: -4.6, v0: base, v1: topo, rl: 1.75, rt: 1.6, dl: -0.9 }, e.chamine, [[0.58, 0.72, f[0][2]], [0.92, 1, e.boca]], e.boca);
          });
          for (const p of ordenar(k, [cano, casa])) p.d(k);
        }),
        bote(-9, D + 3.4, -4.8, e, 4.4), bote(-9, D + 3.4, 4.8, e, 4.4),
      ], funis: [{ l: torta ? -8.7 : -5.5, v: D + 19.9, t: torta ? 0.6 : 0 }], mastros: [[19.4, D + 22], [-18.8, D + 20]], antena: [4, D + 9.4], topo: D + 23, ferrugem: true,
    };
  },
};

export function ordenar(k, partes) { return partes.map((p) => [k.fundura(p.l, p.t), p]).sort((a, b) => b[0] - a[0]).map((x) => x[1]); }

/** Monta um navio pronto para pintar. */
export function fabricar(tipo, bandeira, visual = {}, extra = null) {
  const id = CASCOS[tipo] ? tipo : 'cargueiro', g = CASCOS[id], e = { ...tintasDoNavio(bandeira, id, visual?.cor ?? 0), ...extra };
  const est = lavrarCasco(g), m = M[id](e, g, visual), partes = m.partes.slice();
  for (const c of g.castelos ?? []) {
    const l = -g.L / 2 + g.L * (c.de + c.ate) / 2, u = c.ate >= 1 ? c.de : c.ate, quebra = pontoDoCasco(est, u, g.D);
    partes.push(P(c.ate >= 1 ? l - 1 : l + 1, 0, (k) => {
      const visivel = c.ate >= 1 ? !k.frente : k.frente;
      if (visivel) k.poli([[quebra.l, quebra.D, -quebra.b], [quebra.l, quebra.D, quebra.b], [quebra.l, quebra.D + c.h, quebra.b], [quebra.l, quebra.D + c.h, -quebra.b]], k.cor(e.super, c.ate >= 1 ? -0.97 : 0.97, 0.1, 0));
      convesDoCasco(k, est, e.conves, c.de, c.ate, c.h);
    }));
  }
  if (visual?.antenas) partes.push(antenasDemais(m.antena, e));
  return { tipo: id, bandeira, g, est, e, partes, funis: m.funis, mastros: m.mastros, antena: m.antena, topo: m.topo, vigias: m.vigias || 0, pneus: m.pneus, numero: m.numero, ferrugem: m.ferrugem, pau: pau(est, e, 0.004, id === 'pesqueiro' || id === 'rebocador' ? 5.6 : 7.6), visual };
}

// Antenas demais para o ofício: hastes, quadro, espinha de peixe e um prato pequeno.
function antenasDemais([l, v], e) {
  return P(l, 0.2, (k) => {
    const c = k.tinta(k.tema.noturno > 0.4 ? '#e9d9ee' : '#2f2438', 0.62), s = [], q = [];
    for (const [dl, a, t] of [[-4.2, 11, -1.6], [-2.4, 14.5, 1.2], [0.2, 10, -0.6], [2.2, 13, 1.6], [4, 9, -1.2], [5.4, 11.5, 0.8]]) s.push([l + dl, v - 0.4, t, l + dl + 0.2, v + a, t]);
    for (let i = 0; i < 4; i++) q.push([l - 2.4 - 2.6 + i * 0.35, v + 8.2 + i * 1.55, 1.2, l - 2.4 + 2.6 - i * 0.35, v + 8.2 + i * 1.55, 1.2]);
    q.push([l + 2.2 - 1.9, v + 9.5, 1.6, l + 2.2, v + 12, 1.6], [l + 2.2, v + 12, 1.6, l + 2.2 + 1.9, v + 9.5, 1.6], [l + 2.2 + 1.9, v + 9.5, 1.6, l + 2.2, v + 7, 1.6], [l + 2.2, v + 7, 1.6, l + 2.2 - 1.9, v + 9.5, 1.6]);
    k.tracos(s, 0.26, c, 0.75); k.tracos(q, 0.2, c, 0.65);
    k.esfera(l + 4, v + 2.6, k.lado * 1.4, 1.5, '#e9e2ea');
  });
}

export { CASCOS, faixaDoCasco, bordaInterna, convesDoCasco, pontoDoCasco };
