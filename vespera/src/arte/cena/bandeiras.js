// Bandeiras em tela pré-pintada, tremulando em fatias verticais.
import { TAU, novaTela } from './util.js';
import { FACCOES } from './navios/tintas.js';

const L = 96, A = 64, prontas = new Map();
const estrela = (x, cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; i ? x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q) : x.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); };

const DESENHO = {
  tal(x) { // tridente sobre onda
    x.fillStyle = '#14688c'; x.fillRect(0, 0, L, A); x.fillStyle = '#fff3e2'; x.beginPath(); x.moveTo(0, 50); for (let i = 0; i < 4; i++) x.bezierCurveTo(i * 24 + 8, 42, i * 24 + 16, 42, i * 24 + 24, 50); x.lineTo(L, A); x.lineTo(0, A); x.fill();
    x.strokeStyle = '#fff3e2'; x.lineWidth = 5; x.beginPath(); x.moveTo(48, 7); x.lineTo(48, 42); x.moveTo(33, 9); x.quadraticCurveTo(33, 25, 48, 25); x.quadraticCurveTo(63, 25, 63, 9); x.stroke();
  },
  bor(x) { // floco
    x.fillStyle = '#b32634'; x.fillRect(0, 0, L, A); x.fillStyle = '#fff3e2'; x.fillRect(0, 0, 14, A); x.strokeStyle = '#fff3e2'; x.lineWidth = 5; x.beginPath();
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a); x.moveTo(55 - c * 22, 32 - s * 22); x.lineTo(55 + c * 22, 32 + s * 22); } x.stroke(); x.beginPath(); x.arc(55, 32, 7, 0, TAU); x.fill();
  },
  mer(x) { // sol e engrenagem
    x.fillStyle = '#e0a12e'; x.fillRect(0, 0, L, A); x.fillStyle = '#5a3315'; x.save(); x.translate(48, 32); for (let i = 0; i < 10; i++) { x.rotate(TAU / 10); x.fillRect(-3.6, -25, 7.2, 12); } x.beginPath(); x.arc(0, 0, 17, 0, TAU); x.fill(); x.fillStyle = '#fff3e2'; x.beginPath(); x.arc(0, 0, 9, 0, TAU); x.fill(); x.restore();
  },
  liv(x) { x.fillStyle = '#3b7136'; x.fillRect(0, 0, L, A); x.fillStyle = '#fff3e2'; x.fillRect(0, 48, L, 7); for (let i = 0; i < 5; i++) estrela(x, 16 + i * 16, 29 - Math.sin((i / 4) * Math.PI) * 12, 8); },
  sem(x) { x.fillStyle = '#4b4453'; x.fillRect(0, 0, L, A); x.strokeStyle = '#d8cfe0'; x.lineWidth = 6; x.beginPath(); x.arc(48, 32, 16, 0, TAU); x.stroke(); },
  ves(x) { // farol com facho e corrente
    x.fillStyle = '#6b3d92'; x.fillRect(0, 0, L, A); x.fillStyle = '#ffb36b'; x.beginPath(); x.moveTo(48, 17); x.lineTo(96, 4); x.lineTo(96, 30); x.closePath(); x.moveTo(48, 17); x.lineTo(0, 4); x.lineTo(0, 30); x.fill();
    x.fillStyle = '#fff3e2'; x.beginPath(); x.moveTo(43, 22); x.lineTo(53, 22); x.lineTo(56, 46); x.lineTo(40, 46); x.fill(); x.fillRect(44, 11, 8, 9); x.strokeStyle = '#fff3e2'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 6; i++) { x.moveTo(17 + i * 16, 54); x.ellipse(9 + i * 16, 54, 8, 4.4, 0, 0, TAU); } x.stroke();
  },
};

export function pano(id) {
  const c = DESENHO[id] ? id : 'sem';
  if (!prontas.has(c)) { const t = novaTela(L, A); DESENHO[c](t.getContext('2d')); prontas.set(c, t); }
  return prontas.get(c);
}

/** Tremula a partir do mastro em (x, y do alto). `lado` = 1 voa para a direita. */
export function tremular(ctx, id, x, y, w, h, tempo, lado = 1, sombra = 0, onda = 1) {
  const p = pano(id), n = Math.max(5, Math.min(48, Math.round(w / 2.4))), sw = L / n, dw = w / n;
  for (let i = 0; i < n; i++) {
    const x0 = Math.round((lado > 0 ? x + i * dw : x - (i + 1) * dw) * 2) / 2, x1 = Math.round((lado > 0 ? x + (i + 1) * dw : x - i * dw) * 2) / 2, u = (i + 0.5) / n, f = u * 5.4 - tempo * 5.2, dy = Math.sin(f) * h * 0.11 * u ** 0.7 * onda + u * h * 0.07 * onda;
    ctx.drawImage(p, i * sw, 0, sw, A, x0, y + dy, x1 - x0, h);
    const s = Math.cos(f) * 0.2 * onda + sombra; if (Math.abs(s) > 0.02) { ctx.fillStyle = s > 0 ? `rgba(30,14,44,${Math.min(0.75, s).toFixed(3)})` : `rgba(255,240,214,${Math.min(0.5, -s).toFixed(3)})`; ctx.fillRect(x0, y + dy, x1 - x0, h); }
  }
}
export const corDaFaccao = (id) => (FACCOES[id] ?? FACCOES.sem).cor;
