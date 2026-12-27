// O longe: costas das três potências e as frotas cinzentas que a tensão traz ao horizonte.
import { TAU, entre, limitar, degrau, fixo, inverso } from './util.js';
import { css, mistura } from './cor.js';
import { FACCOES } from './navios/tintas.js';
import { fabricar, caladoEmUnidades } from './navios/modelos.js';
import { pintarNavio } from './navios/pintura.js';
import { Lapis } from './navios/forma.js';

export function pintarCostas(ctx, q, t) {
  const u = Math.max(q.s0 * 0.42, q.F.w / 900), y = q.yh + 0.5, x0 = q.F.x, w = q.F.w;
  const forma = (pts, cor) => { ctx.fillStyle = cor; ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, y - b * u) : ctx.moveTo(a, y - b * u))); ctx.closePath(); ctx.fill(); };
  const ar = (id, k, i = 0.3) => css(mistura(mistura(t.neblina, t.corCeu(0.8), 0.35), t.rgb(FACCOES[id].casco[0], i), k * (1 - t.bruma * 0.85)));
  // União Boreal: serra nevada, a mais distante, ao centro
  const cx = x0 + w * 0.56, m = [[-74, 0], [-60, 7], [-50, 12], [-41, 9], [-28, 21], [-19, 15], [-6, 31], [3, 20], [13, 26], [24, 13], [36, 17], [48, 7], [66, 3], [78, 0]].map(([a, b]) => [cx + a * u, b]);
  forma(m, ar('bor', 0.42));
  for (const [i, a] of [[4, 6], [6, 8.5], [8, 6.5], [10, 4.5]]) { const p = m[i], e = m[i - 1], d = m[i + 1], f = (v, k) => [entre(p[0], v[0], k), entre(p[1], v[1], k)], ke = a / Math.max(1, p[1] - e[1]), kd = a / Math.max(1, p[1] - d[1]); forma([p, f(d, limitar(kd)), [p[0] + 1.6 * u, p[1] - a * 0.6], [p[0] - 0.4 * u, p[1] - a * 0.95], [p[0] - 2 * u, p[1] - a * 0.55], f(e, limitar(ke))], css(mistura(t.neblina, t.rgb('#fff6ee', 0.8), 0.55 - t.bruma * 0.4))); }
  // Talássia: costa baixa, torres do porto, ponte e domos
  const tx = x0 + w * 0.335; const ta = ar('tal', 0.5);
  forma([[tx - 60 * u, 0], [tx - 60 * u, 9], [tx - 30 * u, 7], [tx + 4 * u, 5], [tx + 26 * u, 2], [tx + 34 * u, 0]], ta);
  ctx.fillStyle = ta; for (const [a, l, h] of [[-12, 3, 17], [-7, 2, 23], [-3.6, 4, 12], [3, 2.4, 15], [9, 5, 8], [16, 1.6, 12]]) ctx.fillRect(tx + a * u, y - h * u, l * u, h * u); ctx.beginPath(); ctx.arc(tx + 11.5 * u, y - 8 * u, 3 * u, Math.PI, 0); ctx.fill();
  // Meridiana: chaminés e arranha-céus
  const mx = x0 + w * 0.715, me = ar('mer', 0.52); forma([[mx - 40 * u, 0], [mx - 30 * u, 3], [mx - 8 * u, 5], [mx + 60 * u, 9], [mx + 60 * u, 0]], me);
  ctx.fillStyle = me; for (const [a, l, h] of [[-24, 2, 13], [-20, 2, 16], [-16, 6, 7], [-7, 4, 20], [-2, 5, 28], [4, 4, 22], [9, 6, 15]]) ctx.fillRect(mx + a * u, y - h * u, l * u, h * u); ctx.fillRect(mx + 0.1 * u, y - 33 * u, 0.8 * u, 6 * u);
  if (t.janelas > 0.2) { const l = [[tx, '#8fd8ff'], [cx, '#ff9aa0'], [mx, '#ffd37d']]; for (let i = 0; i < 27; i++) { const [px, c] = l[i % 3]; ctx.fillStyle = css(c, t.janelas * 0.8 * (1 - t.bruma)); ctx.fillRect(px + (fixo(i) - 0.5) * 46 * u, y - (1 + fixo(i + 50) * (i % 3 === 1 ? 5 : 9)) * u, Math.max(0.8, 0.45 * u), Math.max(0.8, 0.45 * u)); } }
}

const lapis = new Lapis(), moldes = new Map();
const molde = (tipo, b) => { const c = tipo + b; if (!moldes.has(c)) moldes.set(c, fabricar(tipo, b, { cor: 0, chamineTorta: tipo === 'fantasma' })); return moldes.get(c); };

export function pintarAoLonge(ctx, q, t, tipo, bandeira, xTela, fracao, giro, longe, espelho = true) {
  const z = q.zn / fracao, n = molde(tipo, bandeira), agua = caladoEmUnidades(tipo, 2), y = q.agua(z);
  if (espelho) { ctx.fillStyle = css(mistura(t.mar, t.sombraCor, 0.4), 0.4 * (1 - longe * 0.6)); const l = n.g.L * q.s0 * fracao * Math.abs(Math.cos(giro)) * 0.9; for (let i = 0; i < 3; i++) ctx.fillRect(xTela - l * (0.46 - i * 0.07), y + (0.5 + i * 2.1) * q.s0 * fracao * 1.3, l * (0.92 - i * 0.16), Math.max(0.6, 1.1 * q.s0 * fracao)); }
  lapis.armar(ctx, { cx: xTela, yh: q.yh, f: q.f, Hc: q.Hc }, { x: 0, z, giro, agua }, t, { nitido: false, longe, detalhe: 0.8 });
  pintarNavio(lapis, n, { fundo: agua });
}

export const quantosDeGuerra = (m) => (m.ato >= 3 ? 3 + Math.round(7 * degrau(20, 90, m.tensao)) : Math.round(6 * inverso(48, 95, m.tensao)));

export function pintarFrota(ctx, q, t, mundo) {
  const n = quantosDeGuerra(mundo), x0 = q.F.x + q.F.w * 0.33, w = q.F.w * 0.4, p = ['tal', 'bor', 'mer'];
  for (let i = 0; i < n; i++) { const k = (i * 0.618 + 0.13) % 1; pintarAoLonge(ctx, q, { ...t, face: (c, ...r) => t.tom('#5b5566', Math.min(0.5, t.incide(r[0], r[1], r[2])), 0.3 + t.bruma * 0.4), tom: (c, i2) => t.tom('#5b5566', Math.min(0.5, i2), 0.3 + t.bruma * 0.4) }, 'guerra', p[i % 3], x0 + w * k, 0.05 + 0.035 * fixo(i + 4), fixo(i + 9) < 0.5 ? 3.3 : -0.16, 0.4, false); }
}

/** Fila: os navios que esperam a vez, pequenos mas com silhueta e cor de bandeira. */
export function pintarFila(ctx, q, t, fila) {
  const vagas = [[0.5, 0.2], [0.62, 0.155], [0.41, 0.145], [0.56, 0.112], [0.68, 0.105], [0.47, 0.095], [0.37, 0.1], [0.6, 0.085]];
  const l = fila.slice(0, vagas.length).map((n, i) => ({ ...n, i, x: q.F.x + q.F.w * vagas[i][0], f: vagas[i][1] })).sort((a, b) => a.f - b.f);
  for (const n of l) pintarAoLonge(ctx, q, t, n.tipo, n.bandeira, n.x, n.f, Math.PI + (fixo(n.i + 3) - 0.3) * 0.9, 0.12 + t.bruma * 0.75);
}

export function pintarClaroes(ctx, q, t, mundo, tempo) {
  if (mundo.ato < 3 || mundo.tensao < 30) return;
  for (let i = 0; i < 3; i++) { const p = 5.5 + i * 2.3, u = (tempo + i * 3.1) % p; if (u > 0.9) continue; const n = Math.floor((tempo + i * 3.1) / p), a = Math.sin(Math.PI * Math.min(1, u / 0.9)) * 0.3 * inverso(20, 80, mundo.tensao), x = q.F.x + q.F.w * (0.36 + 0.34 * fixo(n * 7 + i)); for (const [r, f] of [[15, 0.4], [8, 0.8]]) { ctx.fillStyle = css('#ffb27a', a * f); ctx.beginPath(); ctx.arc(x, q.yh, r * q.s0 * 0.42, Math.PI, TAU); ctx.fill(); } }
}
