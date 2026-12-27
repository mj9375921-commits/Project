// Uma composição para cada desfecho. `cenario` descreve o mundo; `fixo` pinta uma vez; `vivo` pinta a cada quadro.
import { TAU, entre, fixo, limitar, degrau, sorteador, ruido } from './util.js';
import { css, mistura } from './cor.js';
import { FACCOES } from './navios/tintas.js';
import { pintarAoLonge } from './costas.js';
import { risco } from './mar.js';
import { gaivotas } from './navios/vivo.js';
import { lugarDasTorres, RAIO, ALTO } from './corrente.js';
import { pano } from './bandeiras.js';
import { CHAVE_NOITE } from './paleta.js';

const VERMELHA = { ceu: ['#26101c', '#6d1426', '#c93328', '#ff8a4a'], mar: '#3a1626', luzMul: '#f0907a', luzCor: '#e8533a', luzMix: 0.34, sombraMul: '#5c3350', sombraCor: '#24101f', sombraMix: 0.6, dir: [-0.5, 0.2, -0.4], sol: { x: 0.47, alt: 0.02, cor: '#ffb45e', halo: '#ff6a3a' }, janelas: 0, noite: 0 };
const FESTA = { ...CHAVE_NOITE, luzMul: '#e0bcc8', luzCor: '#d99aa8', sombraMul: '#8a6aa0', sombraMix: 0.4, ceu: ['#1b1030', '#3a2058', '#7a3f72', '#d9785f'], mar: '#14243f', lua: { x: 0.57, alt: 0.72, cor: '#fff1d8', halo: '#c9a7dd' }, janelas: 1 };
const LUA_LIGA = { ...CHAVE_NOITE, ceu: ['#150d26', '#2b1a4a', '#5c3568', '#b0646a'], mar: '#0e2038', lua: { x: 0.56, alt: 0.66, cor: '#fff3da', halo: '#c4a3dc' }, janelas: 1 };

const luz3 = (ctx, x, y, r, cor, a = 1) => { for (const [k, o] of [[1, 0.16], [0.55, 0.3], [0.22, 1]]) { ctx.fillStyle = css(k < 0.3 ? mistura(cor, '#ffffff', 0.55) : cor, o * a); ctx.beginPath(); ctx.arc(x, y, r * k, 0, TAU); ctx.fill(); } };

// ---------- Liga: o rio de lanternas ----------
const PANOS = ['#fff3e2', '#ff9d6b', '#8fd184', '#5cc2ea', '#ffc44d', '#e88aa6'];
function barquinhos(q) {
  const r = sorteador(808), l = [], n = 300, raiz = 0.6180339;
  for (let i = 0; i < n; i++) {
    const k = (i / n) ** 1.45, y = q.yh + 3 + (q.H * 0.985 - q.yh) * k, e = Math.max(0.045, ((y - q.yh) / (q.yn - q.yh))), z = q.zn / e;
    const meio = q.cx + Math.sin(k * 5.2 + 0.7) * q.F.w * 0.1 * (1 - k * 0.8), larg = q.F.w * entre(0.035, 0.44, k ** 0.62), v = (((i * raiz) % 1) * 2 - 1) * (0.86 + 0.3 * r());
    l.push({ x: meio + v * larg, y, z, s: q.s0 * (0.74 * e ** 0.8 + 0.03), i, vela: r() < 0.3, cor: PANOS[Math.floor(r() * PANOS.length)], lado: r() < 0.5 ? 1 : -1, luz: r() < 0.72 ? '#ffc765' : r() < 0.5 ? '#ff9a5c' : '#ffe9b0' });
  }
  return l;
}
function barquinho(ctx, t, b, x, y, brilho) {
  const s = b.s, c = t.tom(b.i % 3 ? '#7a4a44' : FACCOES.liv.casco[0], 0.55);
  if (s > 0.5) { // reflexo da lanterna em riscos
    ctx.fillStyle = css(b.luz, 0.5 * brilho); ctx.beginPath(); for (let i = 0; i < 5; i++) risco(ctx, x + Math.sin(i * 2.2 + b.i) * s * 0.7, y + s * (1.3 + i * 1.5), s * (3.8 - i * 0.55) * brilho, s * 0.6); ctx.fill();
  }
  if (b.vela && s > 0.6) { ctx.fillStyle = css(mistura(t.rgb(b.cor, 0.7), b.luz, 0.35)); ctx.beginPath(); ctx.moveTo(x + b.lado * s * 0.4, y - s * 10); ctx.quadraticCurveTo(x + b.lado * s * 4.6, y - s * 5, x + b.lado * s * 4, y - s * 1.8); ctx.lineTo(x + b.lado * s * 0.4, y - s * 1.6); ctx.fill(); ctx.fillStyle = t.tom('#7a4a44', 0.3); ctx.fillRect(x, y - s * 10.4, Math.max(0.5, s * 0.3), s * 9.6); }
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - s * 4.2, y - s * 1.6); ctx.quadraticCurveTo(x, y - s * 0.7, x + s * 4.2, y - s * 1.7); ctx.quadraticCurveTo(x + s * 3, y + s * 0.5, x, y + s * 0.5); ctx.quadraticCurveTo(x - s * 3, y + s * 0.5, x - s * 4.2, y - s * 1.6); ctx.fill();
  if (s > 1.1) { // quem rema e quem segura a luz
    ctx.fillStyle = t.tom('#3a2348', 0.3); for (const d of [-1.7, 1.2]) { ctx.beginPath(); ctx.ellipse(x + d * s, y - s * 2, s * 0.62, s * 1.15, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x + d * s, y - s * 3.5, s * 0.5, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = css(b.luz, 0.75); ctx.lineWidth = s * 0.22; ctx.beginPath(); ctx.moveTo(x - s * 3.9, y - s * 1.45); ctx.quadraticCurveTo(x, y - s * 0.55, x + s * 3.9, y - s * 1.55); ctx.stroke();
  }
  luz3(ctx, x - b.lado * s * 2.7, y - s * (s > 1.1 ? 4 : 2), Math.max(1.8, s * 4.3) * (0.85 + 0.15 * brilho), b.luz, brilho * 0.82);
}

// ---------- peças comuns ----------
const navios = (l) => (ctx, q, t) => { for (const [tipo, b, x, f, g, esp] of l.map((n) => (typeof n === 'function' ? n(q) : n))) pintarAoLonge(ctx, q, t, tipo, b, q.F.x + q.F.w * x, f, g ?? Math.PI + 0.2, 0.06 + 0.2 * (1 - limitar(f)), esp !== false); };

function estandartes(id) { // panos compridos, do alto dos torreões até perto da água
  return (ctx, q, t) => {
    const l = lugarDasTorres(q), s = l.s, w = RAIO * 1.36, h = 19, p = pano(id);
    for (const x of [l.esq, l.dir]) {
      ctx.save(); ctx.translate(x, l.y - (ALTO - 0.8) * s); ctx.scale(s, s); ctx.fillStyle = FACCOES[id].cor === '#8f5f00' ? '#e0a12e' : FACCOES[id].cor; ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.quadraticCurveTo(0, 2.6, w / 2, 0); ctx.lineTo(w / 2, h); ctx.lineTo(0, h - 2.6); ctx.lineTo(-w / 2, h); ctx.closePath(); ctx.fill(); ctx.save(); ctx.clip();
      ctx.drawImage(p, id === 'bor' ? 26 : 16, 0, 64, 64, -w / 2, 3.4, w, w); ctx.fillStyle = 'rgba(36,14,46,.24)'; ctx.fillRect(t.dir[0] > 0 ? -w / 2 : w * 0.14, 0, w * 0.36, h); ctx.restore(); ctx.restore();
    }
  };
}

function lanternas(ctx, q, t, tempo, l, cores) { // cordão de lanternas entre os torreões
  const s = l.s, x0 = l.esq + RAIO * s, x1 = l.dir - RAIO * s;
  for (const [y0, f, n, dp] of [[24, 9, 13, 0], [17, 10, 11, 2]]) {
    const P = (u) => [entre(x0, x1, u), l.y - (y0 - f * 4 * u * (1 - u)) * s]; ctx.strokeStyle = t.tom('#2a1730', 0.2); ctx.lineWidth = Math.max(0.8, 0.22 * s); ctx.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = P(i / 20); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    for (let i = 0; i < n; i++) { const [x, y] = P((i + 0.5) / n), c = cores[(i + dp) % cores.length], a = 0.85 + 0.15 * Math.sin(tempo * 1.7 + i * 2); luz3(ctx, x, y + 1.9 * s, 5 * s, c, 0.7 * a); ctx.fillStyle = css(mistura(c, '#ffffff', 0.25)); ctx.beginPath(); ctx.ellipse(x, y + 1.9 * s, 1.35 * s, 1.75 * s, 0, 0, TAU); ctx.fill(); }
  }
}

function pedras(ctx, q, t) { // o canal entulhado de lado a lado
  const r = sorteador(55), s = q.s0, x0 = q.xCidade - 8 * s, x1 = q.xPenhasco + 14 * s;
  for (let fila = 0; fila < 4; fila++) {
    const y = q.yh + (q.yn - q.yh) * (0.44 + fila * 0.15), e = 0.44 + fila * 0.15, n = 9 - fila;
    for (let i = 0; i <= n; i++) {
      const u = (i + (fila % 2) * 0.5) / n, x = entre(x0, x1, u) + (r() - 0.5) * 6 * s, w = s * e * entre(19, 36, r()), h = w * entre(0.42, 0.8, r()) * (1.25 - 0.5 * Math.sin(Math.PI * limitar(u)));
      const p = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([a, b], j) => (j ? ctx.lineTo(x + a * w, y - b * h) : ctx.moveTo(x + a * w, y - b * h))); ctx.closePath(); ctx.fill(); }, k = (r() - 0.5) * 0.14;
      ctx.fillStyle = css(t.marEscuro, 0.5); ctx.beginPath(); ctx.ellipse(x, y + 1, w * 0.62, h * 0.18, 0, 0, TAU); ctx.fill();
      p([[-0.52, -0.05], [-0.42, 0.5], [-0.12 + k, 0.98], [0.2 + k, 0.9], [0.44, 0.46], [0.54, -0.05]], t.face('#b77a60', 0.2, 0.2, -0.9, 0.12)); p([[-0.52, -0.05], [-0.42, 0.5], [-0.12 + k, 0.98], [-0.05, 0.4], [-0.14, -0.05]], t.face('#cf8c66', -0.85, 0.3, -0.4, 0.12)); p([[-0.12 + k, 0.98], [0.2 + k, 0.9], [0.44, 0.46], [0.16, 0.6], [-0.05, 0.66]], t.face('#dda37c', 0.3, 0.9, -0.2, 0.12));
    }
  }
}

function boias(ctx, q, t, tempo, reduz) {
  const cores = ['#2f86b2', '#c23645', '#e0a12e'], fuga = q.cx, larg = q.F.w * 0.27;
  for (let c = 0; c < 3; c++) for (let i = 13; i >= 0; i--) {
    const u = (i / 13) ** 1.0, e = entre(1.72, 0.09, u ** 0.55), y = q.yh + (q.yn - q.yh) * e, x = fuga + (c - 1) * larg * e, s = q.s0 * e, dy = reduz ? 0 : Math.sin(tempo * 1.3 + i + c * 2) * s * 0.25;
    ctx.fillStyle = css(t.marEscuro, 0.5); ctx.beginPath(); risco(ctx, x, y + s * 0.9, s * 7, s * 1.1); ctx.fill(); ctx.fillStyle = css(cores[c], 0.35); ctx.beginPath(); risco(ctx, x, y + s * 2.4, s * 4, s * 0.8); risco(ctx, x + s * 0.5, y + s * 3.9, s * 2.6, s * 0.7); ctx.fill();
    ctx.fillStyle = t.tom(cores[c], 0.35); ctx.beginPath(); ctx.moveTo(x - s * 2.1, y + dy); ctx.lineTo(x - s * 1, y - s * 5 + dy); ctx.lineTo(x + s * 1, y - s * 5 + dy); ctx.lineTo(x + s * 2.1, y + dy); ctx.quadraticCurveTo(x, y + s * 0.9 + dy, x - s * 2.1, y + dy); ctx.fill();
    ctx.fillStyle = t.tom(cores[c], 0.95); ctx.beginPath(); ctx.moveTo(x - s * 2.1, y + dy); ctx.lineTo(x - s * 1, y - s * 5 + dy); ctx.lineTo(x - s * 0.1, y - s * 5 + dy); ctx.lineTo(x - s * 0.4, y + s * 0.4 + dy); ctx.fill(); ctx.fillStyle = t.tom('#fff6e6', 0.8); ctx.fillRect(x - s * 1.4, y - s * 3.2 + dy, s * 2.8, s * 0.9); ctx.beginPath(); ctx.arc(x, y - s * 5.8 + dy, s * 0.8, 0, TAU); ctx.fill();
  }
}

function colunasDeFumaca(ctx, q, t, tempo) {
  const u = q.s0 * 0.5;
  for (const [x, h, v] of [[0.4, 60, 1], [0.52, 84, 2], [0.63, 52, 3], [0.7, 70, 4]]) {
    const X = q.F.x + q.F.w * x; luz3(ctx, X, q.yh - 1, 9 * u, '#ff7a3a', 0.6 + 0.2 * ruido(tempo * 1.4, v));
    for (const [c, a, d] of [['#2a1220', 0.85, 0], ['#7a2a2c', 0.5, 1]]) { ctx.fillStyle = css(c, a); ctx.beginPath(); for (let i = 0; i < 15; i++) { const k = ((i + tempo * 0.12) % 15) / 15, r = u * (2.2 + 11 * k) * (d ? 0.6 : 1), px = X + u * (k * k * 34 + Math.sin(i * 1.9 + v) * 2.4 * (0.4 + k)) - (d ? r * 0.45 : 0), py = q.yh - u * h * k + (d ? r * 0.1 : 0); ctx.moveTo(px + r, py); ctx.arc(px, py, r * (k > 0.86 ? (1 - k) / 0.14 : 1), 0, TAU); } ctx.fill(); }
  }
  ctx.fillStyle = css(t.mar); ctx.fillRect(q.F.x + q.F.w * 0.33, q.yh, q.F.w * 0.42, Math.max(1, u * 0.6));
}

function tochas(q) {
  const r = sorteador(91), l = [], s = q.sCidade;
  for (let i = 0; i < 74; i++) l.push({ x: q.xCidade - r() * Math.min(118 * s, q.xCidade), y: q.yCidade - (7 + r() * 4) * s, s: s * entre(1.25, 1.7, r()), i });
  const e = [[-34, 9], [-62, 27], [-53, 33], [-78, 55], [-72, 62], [-95, 84]]; for (let i = 0; i < 24; i++) { const k = (i / 24) * 5, j = Math.floor(k), u = k - j; l.push({ x: q.xCidade + (entre(e[j][0], e[j + 1][0], u) + 1.8) * s, y: q.yCidade - (entre(e[j][1], e[j + 1][1], u) + 1) * s, s: s * 1.2, i: i + 70 }); }
  const t = lugarDasTorres(q); for (let i = 0; i < 9; i++) l.push({ x: t.esq - (10 + i * 5.5) * t.s, y: t.y - 8.4 * t.s, s: t.s * 0.92, i: i + 100, perto: true });
  return l;
}
function tocha(ctx, t, b, tempo) {
  const { x, y, s, i } = b, f = 0.8 + 0.2 * Math.sin(tempo * 9 + i * 3) + 0.12 * Math.sin(tempo * 15 + i); ctx.fillStyle = t.tom('#2a1730', 0.1); ctx.beginPath(); ctx.ellipse(x, y - s * 1.7, s * 0.85, s * 1.8, 0, 0, TAU); ctx.arc(x, y - s * 4, s * 0.72, 0, TAU); ctx.fill(); ctx.fillRect(x + s * 0.9, y - s * 6.2, s * 0.34, s * 3.4);
  const X = x + s * 1.05, Y = y - s * 6.4; ctx.fillStyle = css('#ff8a3a', 0.13); ctx.beginPath(); ctx.arc(X, Y - s, s * 5.4 * f, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff7a2e'; ctx.beginPath(); ctx.moveTo(X - s * 0.9, Y); ctx.quadraticCurveTo(X - s * 1.1, Y - s * 1.4, X + s * 0.2, Y - s * 3.2 * f); ctx.quadraticCurveTo(X + s * 1.2, Y - s * 1.2, X + s * 0.9, Y); ctx.fill(); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.ellipse(X, Y - s * 0.6, s * 0.42, s * 0.9 * f, 0, 0, TAU); ctx.fill();
}

const protetorado = (p) => ({ cenario: { hora: 0.66, aberta: 1, povo: 40, tensao: 10, bandeira: p, grande: true, tinta: { cor: FACCOES[p].casco[0], q: 0.16 } }, fixo: navios([['passageiros', p, 0.57, 0.36, Math.PI + 0.35], ['guerra', p, 0.45, 0.17], ['cargueiro', p, 0.66, 0.14]]), frente: estandartes(p) });
const ocupacao = (p) => ({ cenario: { hora: 0.04, clima: 'nublado', aberta: 1, povo: 12, tensao: 60, bandeira: p, grande: true, tinta: { cor: '#6d6478', q: 0.3 } }, fixo: navios([['guerra', p, 0.62, 0.3, Math.PI + 0.3], ['guerra', p, 0.42, 0.24, Math.PI + 0.3], ['guerra', p, 0.5, 0.92, Math.PI + 0.34]]), frente: estandartes(p) });

export const COMPOSICOES = {
  neutralidade: { cenario: { hora: 0.03, aberta: 1, povo: 78, tensao: 0 }, fixo: navios([['cargueiro', 'tal', 0.6, 0.42, Math.PI + 0.3], ['graneleiro', 'mer', 0.47, 0.22, 0.2], ['petroleiro', 'bor', 0.66, 0.17, Math.PI + 0.2], ['veleiro', 'liv', 0.4, 0.4, 0.3]]), vivo(ctx, q, t, tempo) { gaivotas(ctx, t, tempo, q.cx, q.yh + 4 * q.s0, 26 * q.s0, 9, q.s0 * 0.8); } },
  liga: {
    cenario: { noite: true, chave: LUA_LIGA, aberta: 1, povo: 100, tensao: 0 },
    preparar: (q) => ({ l: barquinhos(q) }),
    fixo(ctx, q, t, d) { const n = d.l.length; for (const b of d.l) if (b.i < n - 46) barquinho(ctx, t, b, b.x, b.y, 0.9); },
    vivo(ctx, q, t, tempo, d, reduz) { const n = d.l.length; if (!reduz) for (let i = 0; i < 70; i++) { const b = d.l[(i * 7) % (n - 46)], a = Math.max(0, Math.sin(tempo * 1.4 + i * 2.1)); luz3(ctx, b.x - b.lado * b.s * 2.7, b.y - b.s * (b.s > 1.1 ? 4 : 2), Math.max(1.8, b.s * 5.6), b.luz, a * 0.55); }
      for (const b of d.l) if (b.i >= n - 46) barquinho(ctx, t, b, b.x + (reduz ? 0 : Math.sin(tempo * 0.4 + b.i) * b.s), b.y + (reduz ? 0 : Math.sin(tempo * 1.2 + b.i * 1.7) * b.s * 0.28), 0.9 + (reduz ? 0 : 0.1 * Math.sin(tempo * 3 + b.i))); },
  },
  protetorado_tal: protetorado('tal'), protetorado_bor: protetorado('bor'), protetorado_mer: protetorado('mer'),
  porto_livre: {
    cenario: { noite: true, chave: FESTA, aberta: 1, povo: 92, tensao: 8, bandeira: 'sem' },
    preparar: () => ({ v: [[0.44, 0.17, '#5cc2ea', 0.2], [0.63, 0.2, '#ffc44d', 3.4], [0.53, 0.26, '#e2674a', 0.3], [0.7, 0.34, '#cfa2f0', 3.3], [0.36, 0.42, '#8fd184', 0.25], [0.57, 0.62, '#ff7a5c', 3.45]] }),
    fixo(ctx, q, t, d, pintarVela) { for (const [x, f, c, g] of d.v) pintarVela(ctx, q.F.x + q.F.w * x, f, c, g); },
    frente(ctx, q, t, tempo) { lanternas(ctx, q, t, tempo, lugarDasTorres(q), ['#ff7a5c', '#ffc44d', '#5cc2ea', '#8fd184', '#cfa2f0', '#ff9ab0']); },
  },
  mar_fechado: { cenario: { hora: 0.09, clima: 'nublado', aberta: 2, povo: 50, tensao: 0, parada: true, tinta: { cor: '#c9a7a0', q: 0.22 } }, fixo: pedras, vivo(ctx, q, t, tempo) { gaivotas(ctx, t, tempo, q.cx, q.yn - 16 * q.s0, 34 * q.s0, 15, q.s0); } },
  partilha: { cenario: { hora: 0.42, clima: 'nublado', aberta: 1, povo: 26, tensao: 30, bandeira: 'tal', tres: true }, fixo: navios([['guerra', 'tal', 0.37, 0.4, Math.PI + 0.9], ['guerra', 'bor', 0.52, 0.24, Math.PI + 1.1], ['guerra', 'mer', 0.67, 0.36, Math.PI + 2]]), vivo(ctx, q, t, tempo, d, reduz) { boias(ctx, q, t, tempo, reduz); } },
  guerra: { cenario: { hora: 0.95, chave: VERMELHA, aberta: 0, povo: 5, tensao: 100, ato: 3, apagada: true }, vivo: colunasDeFumaca },
  falencia: {
    cenario: { noite: true, aberta: 0, povo: 36, tensao: 20, bandeira: 'mer', placa: true },
    vivo(ctx, q, t, tempo) { // letreiros e lâmpadas de comércio
      const s = q.sCidade, X = q.xCidade, Y = q.yCidade; for (const [x, y, w, h, c] of [[-34, 27, 22, 7, '#ff5c8a'], [-68, 50, 26, 8, '#ffc44d'], [-96, 26, 20, 7, '#5cc2ea'], [-22, 13, 14, 5, '#8fd184']]) { const a = 0.86 + 0.14 * Math.sin(tempo * 2 + x); ctx.fillStyle = css(c, 0.16 * a); ctx.fillRect(X + (x - 2) * s, Y - (y + h + 2) * s, (w + 4) * s, (h + 4) * s); ctx.fillStyle = css('#2a1238', 0.94); ctx.fillRect(X + x * s, Y - (y + h) * s, w * s, h * s); ctx.strokeStyle = css(c, a); ctx.lineWidth = Math.max(1, 0.8 * s); ctx.strokeRect(X + x * s, Y - (y + h) * s, w * s, h * s); ctx.fillStyle = css(mistura(c, '#ffffff', 0.4), a); for (let i = 0; i < 4; i++) ctx.fillRect(X + (x + 2.4 + (i * (w - 4)) / 4) * s, Y - (y + h * 0.7) * s, ((w - 4) / 4 - 1.3) * s, h * 0.4 * s); ctx.fillStyle = css(c, 0.4 * a); ctx.beginPath(); for (let i = 0; i < 5; i++) risco(ctx, X + (x + w / 2) * s + Math.sin(tempo + i * 2) * s, Y + (4 + i * 4) * s, w * 0.8 * s * (1 - i * 0.12), 1.3 * s); ctx.fill(); }
    },
    frente(ctx, q, t, tempo) { const l = lugarDasTorres(q), cs = ['#ffd37d', '#ff5c8a', '#5cc2ea']; for (const x of [l.esq, l.dir]) for (const y of [ALTO, 6.4]) for (let i = 0; i < 9; i++) { const a = -1.4 + i * 0.35; luz3(ctx, x + Math.sin(a) * RAIO * 1.2 * l.s, l.y - (y - Math.cos(a) * RAIO * 0.28) * l.s, 2.2 * l.s, cs[(i + Math.floor(tempo * 1.4)) % 3], 0.9); } },
  },
  revolta: { cenario: { noite: true, aberta: 0, povo: 2, tensao: 40, multidao: true }, preparar: (q) => ({ l: tochas(q) }), vivo(ctx, q, t, tempo, d) { for (const [r, a] of [[64, 0.06], [40, 0.08], [22, 0.1]]) { ctx.fillStyle = css('#ff7a2e', a); ctx.beginPath(); ctx.ellipse(q.xCidade - 52 * q.sCidade, q.yCidade - 10 * q.sCidade, r * 1.5 * q.sCidade, r * 0.8 * q.sCidade, 0, Math.PI, TAU); ctx.fill(); } ctx.fillStyle = css('#ff8a3a', 0.34); ctx.beginPath(); for (let i = 0; i < 26; i++) risco(ctx, q.xCidade - fixo(i) * 110 * q.sCidade, q.yCidade + (2 + fixo(i + 9) * 24) * q.sCidade, (5 + 9 * fixo(i + 4)) * q.sCidade * (0.8 + 0.2 * Math.sin(tempo * 3 + i)), 1.1 * q.sCidade); ctx.fill(); for (const b of d.l) if (!b.perto) tocha(ctx, t, b, tempo); }, frente(ctx, q, t, tempo, d) { for (const b of d.l) if (b.perto && b.x > -20) tocha(ctx, t, b, tempo); } },
  ocupacao_tal: ocupacao('tal'), ocupacao_bor: ocupacao('bor'), ocupacao_mer: ocupacao('mer'),
};
