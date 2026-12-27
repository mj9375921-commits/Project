// Pintura completa de um navio com o lápis já armado: do bordo de lá até o casco de cá.
import { TAU, limitar, fixo } from '../util.js';
import { faixaDoCasco, convesDoCasco, bordaInterna, pontoDoCasco, linhaDagua } from './forma.js';
import { ordenar } from './modelos.js';
import { algarismo } from '../letras.js';

export function pintarNavio(k, n, { fundo = 0, nome = '', nu = false } = {}) {
  const { est, e, g } = n, x = k.ctx, borda = est.borda, S = k.lado;
  const topo = (s) => s.D + s.cast + borda, chao = () => fundo;
  bordaInterna(k, est, e.casco, borda);
  convesDoCasco(k, est, e.convesPrincipal ?? e.conves, 0, 1, 0);
  for (const p of ordenar(k, n.partes)) p.d(k);
  haste(k, n);

  const vf = g.cal + g.passo * 1.7;
  faixaDoCasco(k, est, e.casco, chao, topo);
  if (vf > fundo) faixaDoCasco(k, est, e.fundo, chao, () => vf, { escurece: 0.04 });
  if (k.d > 0.9 && vf > fundo) faixaDoCasco(k, est, '#fff3e2', () => vf, () => vf + 0.42);
  const fh = g.D * 0.075;
  if (!nu) faixaDoCasco(k, est, e.faixa, (s) => s.D - fh * 1.9, (s) => s.D - fh * 0.8);
  if (n.pneus) for (let i = 0; i < 9; i++) { const p = pontoDoCasco(est, 0.1 + i * 0.1, g.D); disco(k, p.l, p.D - 0.6, S * (p.b + 0.1), 0.95, k.tinta('#2a2232', 0.35)); }
  if (n.vigias && k.d > 0.9) {
    const cor = k.tema.janelas > 0.3 ? k.tema.tomLuz(0.9) : k.tinta('#1f2b40', 0.3);
    x.beginPath();
    for (let f = 0; f < n.vigias; f++) for (let u = 0.1; u < 0.86; u += 0.0185) { const v = g.D - 3.4 - f * 2.1; if (v < k.agua + 0.6) continue; const p = pontoDoCasco(est, u, v), r = 0.33; k.p(p.l, v, S * (p.b + 0.05)); x.moveTo(k.X + r * k.k, k.Y); x.arc(k.X, k.Y, Math.max(0.5, r * k.k), 0, TAU); }
    x.fillStyle = cor; x.fill();
  }
  if (n.ferrugem && k.d > 0.8) {
    x.beginPath();
    for (let i = 0; i < 11; i++) { const u = 0.1 + fixo(i + 60) * 0.76, p = pontoDoCasco(est, u, g.D), h = 1.6 + fixo(i + 90) * 4, w = 0.35 + fixo(i + 30) * 0.9, t = S * (p.b + 0.05), v = p.D - 1.8; k.m(p.l - w, v, t); k.n(p.l + w, v, t); k.n(p.l + w * 0.3, v - h, t); k.n(p.l - w * 0.2, v - h * 0.8, t); x.closePath(); }
    x.fillStyle = k.tinta('#9a5638', 0.45); x.globalAlpha = 0.6; x.fill(); x.globalAlpha = 1;
  }
  escovem(k, n);
  if (n.tipo !== 'veleiro' || k.d > 1) { calado(k, n, 0.84); calado(k, n, 0.115); }
  if (n.numero) numero(k, n);
  if (nome && !n.numero && k.k * 1.7 > 5) letreiro(k, n, nome);
  // Filete de luz na borda.
  if (k.d > 0.7) {
    x.beginPath(); let ini = true;
    for (const s of est) { const p = pontoDoCasco(est, s.u, topo(s)); ini ? k.m(p.l, topo(s), S * p.b) : k.n(p.l, topo(s), S * p.b); ini = false; }
    x.strokeStyle = k.tinta('#fff4e2', 0.75); x.lineWidth = Math.max(0.6, 0.22 * k.k); x.lineJoin = 'round'; x.stroke();
  }
}

function disco(k, l, v, t, r, cor) { const x = k.ctx, q = k.p(l, v, t) * k.e; x.beginPath(); x.ellipse(k.X, k.Y, Math.max(0.4, r * q * Math.abs(k.c)), r * q, 0, 0, TAU); x.fillStyle = cor; x.fill(); }

function haste(k, n) { const h = n.pau; k.tracos([[h.l, h.v0, 0, h.l - h.cai, h.v1, 0]], 0.34, k.cor('#e8c79a', 0, 0.4, k.lado), 0.9); }

function escovem(k, n) {
  if (k.d < 1.1) return;
  const g = n.g, v = g.D * 0.86, p = pontoDoCasco(n.est, 0.925, v), t = k.lado * (p.b + 0.08), c = k.tinta('#2a2232', 0.3), r = g.D * 0.055;
  disco(k, p.l, v + (p.D - g.D) * 0.6, t, r, c);
  const y = v + (p.D - g.D) * 0.6;
  k.tracos([[p.l, y, t, p.l, y - r * 2.6, t], [p.l - r * 1.3, y - r * 1.9, t, p.l + r * 1.3, y - r * 1.9, t]], r * 0.5, c, 0.7);
}

/** Régua pintada no casco: a água encosta na marca que corresponde ao calado. */
function calado(k, n, u) {
  const { g, est, e } = n, S = k.lado, x = k.ctx, larg = Math.max(1.5, g.L * 0.021), alt = Math.max(g.passo * 0.3, 0.8 / k.k), cor = k.tinta(e.marca, 0.92);
  if (g.passo * k.k < 1.5) return;
  x.fillStyle = cor;
  const plano = (v) => { const p = pontoDoCasco(est, u, v); return [p.l, S * (p.b + 0.06)]; };
  for (let m = 0; m <= 6; m++) {
    const v = g.cal + g.passo * m; if (v < k.agua - 0.2 || v > g.D + 0.6) continue;
    const [l, t] = plano(v), c = m % 2 ? larg : larg * 0.62;
    x.beginPath(); k.m(l, v, t); k.n(l - S * -c, v, t); k.n(l - S * -c, v + alt, t); k.n(l, v + alt, t); x.closePath(); x.fill();
    if (m % 2 && g.passo * 1.5 * k.k > 4.4) {
      const h = g.passo * 1.45; algarismo(x, m, (a, b) => { k.p(l + S * (larg * 1.35 + a * h * 0.62), v + b * h, t); return [k.X, k.Y]; }, Math.max(0.9, h * 0.17 * k.k), cor);
    }
  }
}

function numero(k, n) {
  const { g, est } = n, S = k.lado, h = 3.2, cor = k.tinta('#fff6e8', 0.9), v = g.D * 0.62, d = [3, 1 + Math.floor(fixo(n.bandeira?.charCodeAt?.(0) ?? 3) * 8)], ini = S > 0 ? 0.66 : 0.76;
  if (h * k.k < 4 || v < k.agua) return;
  const p = pontoDoCasco(est, ini, v);
  d.forEach((a, i) => algarismo(k.ctx, a, (px, py) => { k.p(p.l + S * (i * 2.7 + px * 2), v + py * h, S * (p.b + 0.1)); return [k.X, k.Y]; }, Math.max(1, 0.55 * k.k), cor));
}

function letreiro(k, n, nome) {
  const { g, est, e } = n, S = k.lado, x = k.ctx, h = g.D * 0.15, v = g.D * 0.7, p = pontoDoCasco(est, S < 0 ? 0.755 : 0.57, v), t = S * (p.b + 0.06);
  if (v - 0.4 < k.agua) return;
  k.p(p.l, v, t); const X = k.X, Y = k.Y; k.p(p.l + S, v, t); const ax = k.X - X, ay = k.Y - Y; k.p(p.l, v + 1, t); const bx = k.X - X, by = k.Y - Y;
  x.save(); x.transform(ax, ay, -bx, -by, X, Y);
  x.font = `600 ${h * 1.25}px "Barlow Condensed", "Arial Narrow", sans-serif`; x.textBaseline = 'alphabetic'; x.fillStyle = k.tinta(e.marca, 0.85);
  x.fillText(String(nome).toUpperCase().slice(0, 18), 0, 0, g.L * 0.19); x.restore();
}

export { linhaDagua, limitar };
