// Torreões e a Corrente: o primeiro plano da imagem. Unidades do mundo na distância da Corrente.
import { TAU, entre, limitar, fixo, degrau } from './util.js';
import { css, mistura } from './cor.js';
import { palavra, larguraPalavra } from './letras.js';

export const RAIO = 7.6;
const ALTO = 25, BOCA = 11.5;

export function lugarDasTorres(q) {
  const s = q.sCorrente, rec = q.F.w * (q.modo === 'final' ? 0.1 : entre(0.008, 0.08, q.largo));
  return { s, y: q.yc, esq: q.F.x + rec, dir: q.F.x + q.F.w - rec };
}

export function pintarTorres(ctx, q, t, mundo) {
  const l = lugarDasTorres(q);
  for (const lado of [-1, 1]) { ctx.save(); ctx.translate(lado < 0 ? l.esq : l.dir, l.y); ctx.scale(l.s, l.s); base(ctx, q, t, mundo, lado, l); torre(ctx, t, mundo, lado, l.s, l.esq / l.s); ctx.restore(); }
}

function base(ctx, q, t, mundo, lado, l) {
  const pol = (pts, c) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * lado, -y) : ctx.moveTo(x * lado, -y))); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); };
  const fim = 20 + (lado < 0 ? l.esq : q.W - l.dir) / l.s, fundo = (q.H - l.y) / l.s + 4, F = (c, nx = 0.1) => t.face(c, nx * lado, 0.1, -0.95);
  if (lado < 0) { // molhe de pedra
    pol([[fim, 5.4], [-8.4, 5.4], [-4, 9], [fim, 10.4]], t.face('#e8d2ac', 0, 1, -0.1)); pol([[fim, -fundo], [-9.2, -fundo], [-9.2, -1.4], [-8.4, 5.4], [fim, 5.4]], F('#a98f86')); pol([[fim, 4.1], [-8.6, 4.1], [-8.4, 5.4], [fim, 5.4]], t.face('#f0dcb8', 0, 0.7, -0.7));
    ctx.strokeStyle = t.tom('#6b5064', 0.1); ctx.lineWidth = 0.28; ctx.beginPath(); for (let i = 0; i < Math.min(40, fundo / 3.6); i++) { const y = 1.2 - i * 3.6; ctx.moveTo(-fim, -y); ctx.lineTo(8.8, -y); for (let x = -6 + (i % 2) * 3.4; x < fim; x += 6.8) { ctx.moveTo(-x, -y); ctx.lineTo(-x, -y + 3.6); } } ctx.stroke();
    pol([[fim, -fundo], [-9.2, -fundo], [-9.2, -2.2], [fim, -2.2]], css(t.marPerto, 0.35));
    if (mundo.povo > 45) for (let i = 0; i < Math.round(mundo.povo / 16); i++) gente(ctx, F, -(11.5 + i * 3.4 + fixo(i) * 2.2), -7.4 - fixo(i + 3) * 0.9, i);
  } else { // rochas
    const p = [[-13, 0], [-11, 4.6], [-6, 6], [2, 8.4], [9, 6.8], [17, 11.6], [26, 10], [fim, 15]], b = fundo;
    pol([[-15, -b], [-14, -3], ...p, [fim, -b]], t.face('#8f6558', 0.4, 0.2, -0.9)); pol([[-14, -3], [-13, 0], [-11, 4.6], [-6, 6], [-8, -2], [-10, -b], [-15, -b]], t.face('#c08468', 0.85, 0.3, -0.4));
    pol([[2, 8.4], [9, 6.8], [6, -1], [8, -b], [-1, -b], [0, 0]], t.face('#b77a60', 0.5, 0.35, -0.75)); pol([[17, 11.6], [26, 10], [24, 1], [28, -b], [15, -b], [14, 2]], t.face('#b77a60', 0.6, 0.35, -0.7)); pol([[-6, 6], [2, 8.4], [9, 6.8], [1, 5]], t.face('#d49a78', 0, 1, -0.1));
  }
}

// Gente à beira do molhe: saia ou calça, casaco e chapéu, de costas para nós.
function gente(ctx, F, x, y, i) {
  const saia = i % 3 === 1, casaco = F(['#e2674a', '#2f7f86', '#fff3e2', '#f7c65c', '#b83b5e'][i % 5]), perna = F(saia ? '#b83b5e' : '#4a3560'), a = 0.92 + 0.16 * fixo(i + 11);
  ctx.save(); ctx.translate(x, y); ctx.scale(a * 0.82, a * 0.82); ctx.fillStyle = perna; ctx.beginPath();
  if (saia) { ctx.moveTo(-0.5, -2.6); ctx.lineTo(0.5, -2.6); ctx.lineTo(1.05, -0.7); ctx.lineTo(-1.05, -0.7); } else { ctx.moveTo(-0.62, -2.6); ctx.lineTo(0.62, -2.6); ctx.lineTo(0.6, 0); ctx.lineTo(0.14, 0); ctx.lineTo(0, -1.9); ctx.lineTo(-0.14, 0); ctx.lineTo(-0.6, 0); } ctx.fill();
  if (saia) { ctx.fillStyle = F('#c98a68'); ctx.fillRect(-0.5, -0.75, 0.3, 0.75); ctx.fillRect(0.2, -0.75, 0.3, 0.75); }
  ctx.fillStyle = casaco; ctx.beginPath(); ctx.moveTo(-0.7, -2.4); ctx.lineTo(-0.95, -4.3); ctx.quadraticCurveTo(-0.9, -5, 0, -5); ctx.quadraticCurveTo(0.9, -5, 0.95, -4.3); ctx.lineTo(0.7, -2.4); ctx.fill();
  ctx.fillStyle = F(i % 2 ? '#5a3a4c' : '#c98a68'); ctx.beginPath(); ctx.arc(0, -5.55, 0.56, 0, TAU); ctx.fill();
  if (i % 2 === 0) { ctx.fillStyle = F('#f0dcb8', -0.2); ctx.fillRect(-0.95, -5.95, 1.9, 0.26); ctx.fillRect(-0.52, -6.5, 1.04, 0.6); }
  ctx.restore();
}

function torre(ctx, t, mundo, lado, s, beira) {
  const R = RAIO, N = 7, luz = t.tomLuz(1);
  const cil = (r0, r1, y0, y1, tinta) => { for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + (i * Math.PI) / N, b = a + Math.PI / N + 0.02, m = (a + b) / 2, c = Math.round(t.incide(Math.sin(m), 0.05, -Math.cos(m)) * 5) / 5; ctx.fillStyle = t.tom(tinta, c); ctx.beginPath(); ctx.moveTo(Math.sin(a) * r0, -y0 + Math.cos(a) * r0 * 0.24); ctx.lineTo(Math.sin(b) * r0, -y0 + Math.cos(b) * r0 * 0.24); ctx.lineTo(Math.sin(b) * r1, -y1 + Math.cos(b) * r1 * 0.24); ctx.lineTo(Math.sin(a) * r1, -y1 + Math.cos(a) * r1 * 0.24); ctx.closePath(); ctx.fill(); } };
  const tampo = (r, y, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -y, r, r * 0.24, 0, 0, TAU); ctx.fill(); };
  cil(R * 1.12, R * 1.04, 3, 6.5, '#b59c84'); cil(R, R * 0.94, 6, ALTO - 4.4, '#e6cfa8');
  ctx.strokeStyle = t.tom('#8f7078', 0.2); ctx.lineWidth = 0.24; ctx.beginPath(); for (let i = 1; i < 5; i++) { const y = 6 + i * 3.1; ctx.moveTo(-R * 0.96, -y); ctx.quadraticCurveTo(0, -y + R * 0.46, R * 0.96, -y); } ctx.stroke();
  // Boca de bronze por onde a Corrente sai
  const bx = -lado * R * 0.66; ctx.fillStyle = t.tom('#a8743c', 0.7); ctx.beginPath(); ctx.ellipse(bx, -BOCA, 2.3, 3.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = t.tom('#2a1730', 0.1); ctx.beginPath(); ctx.ellipse(bx - lado * 0.3, -BOCA, 1.4, 2.4, 0, 0, TAU); ctx.fill();
  for (const [x, y] of [[lado * 1.6, 16.4], [lado * 4.6, 12.6]]) { ctx.fillStyle = t.janelas > 0.12 ? luz : t.tom('#4a3450', 0.2); ctx.beginPath(); ctx.arc(x, -y - 1.6, 0.8, Math.PI, 0); ctx.rect(x - 0.8, -y - 1.6, 1.6, 2.4); ctx.fill(); }
  cil(R * 0.94, R * 1.2, ALTO - 4.6, ALTO - 2.6, '#c9ad8c'); cil(R * 1.2, R * 1.2, ALTO - 2.7, ALTO, '#eed8b2');
  tampo(R * 1.2, ALTO, t.face('#cdb491', 0, 1, 0));
  if (lado < 0) { // câmara do Guardião, com cúpula de cobre
    cil(R * 0.78, R * 0.74, ALTO + 0.4, ALTO + 6, '#fbeed6'); ctx.fillStyle = t.janelas > 0.1 ? luz : t.tom('#4a5a78', 0.35); for (const x of [-3.9, -1.2, 1.5]) ctx.fillRect(x, -ALTO - 3.5, 2, 3);
    const cop = (c, i, a, b) => { ctx.fillStyle = t.tom(c, i); ctx.beginPath(); ctx.moveTo(a * R * 0.92, -ALTO - 5.6 + (a && b ? 1 : 1)); ctx.quadraticCurveTo(a * R * 0.86, -ALTO - 12, 0, -ALTO - 14.6); ctx.quadraticCurveTo(b * R * 0.86, -ALTO - 12, b * R * 0.92, -ALTO - 4.6); ctx.quadraticCurveTo((a + b) * R * 0.46, -ALTO - 3.2, a * R * 0.92, -ALTO - 4.6); ctx.fill(); };
    cop('#4f9a8c', 0.2, -1, 1); const k = t.dir[0] > 0 ? 1 : -1; cop('#7cc2b0', 0.85, k * 0.2, k);
  } else for (let i = 0; i < 7; i++) { const a = -1.35 + i * 0.45, x = Math.sin(a) * R * 1.12, y = ALTO - Math.cos(a) * R * 0.24; ctx.fillStyle = t.face('#eed8b2', Math.sin(a), 0.1, -Math.cos(a)); ctx.fillRect(x - 1.05, -y - 2.4, 2.1, 2.7); }
  if (lado > 0) { ctx.strokeStyle = t.tom('#6a4c68', 0.4); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(0, -ALTO); ctx.lineTo(0, -ALTO - 7); ctx.stroke(); ctx.fillStyle = t.janelas > 0.1 ? '#ffd37d' : t.tom('#ff7a5c', 0.8); ctx.beginPath(); ctx.arc(0, -ALTO - 7.6, 1.2, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = t.tom('#e8c79a', 0.6); ctx.lineWidth = 0.62; ctx.lineCap = 'round'; if (lado < 0) { ctx.beginPath(); ctx.moveTo(0, -ALTO - 14); ctx.lineTo(0, -mastroTopo()); ctx.stroke(); }
  if (mundo.obras.has('regua') && lado < 0) { // régua luminosa de calado
    const x = -0.1; ctx.fillStyle = t.tom('#2a1730', 0.35); ctx.fillRect(x - 0.6, -20.4, 4.4, 19); for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#ff7a5c' : '#fff3d2'; ctx.fillRect(x, -19.8 + i * 2, i % 2 ? 2 : 3.2, 1.15); } ctx.fillStyle = '#8ff0c8'; ctx.beginPath(); ctx.moveTo(x + 3.7, -4.6); ctx.lineTo(x + 5.8, -5.8); ctx.lineTo(x + 5.8, -3.4); ctx.fill();
  }
  if (mundo.placa && lado < 0) { // falência: torre arrendada
    const txt = 'ARRENDADA', h = 2.7, w = larguraPalavra(txt, h, 0.22), y = 18; ctx.translate(Math.max(0, w / 2 + 2.6 - beira), 0); ctx.fillStyle = '#b83b5e'; ctx.fillRect(-w / 2 - 1.6, -y - 1.5, w + 3.2, h + 3); ctx.strokeStyle = '#ffd37d'; ctx.lineWidth = 0.5; ctx.strokeRect(-w / 2 - 1, -y - 0.9, w + 2, h + 1.8); palavra(ctx, txt, -w / 2, -y + h, h, '#fff3e2', 0.17, 0.22);
  }
}
const mastroTopo = () => ALTO + 24;
export const mastroDaTorre = (q) => { const l = lugarDasTorres(q); return { x: l.esq, y: l.y - mastroTopo() * l.s, s: l.s }; };

function elo(ctx, x, y, ang, s, deFrente, c) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  if (deFrente) {
    const anel = (dx, dy, a, b, e) => { ctx.beginPath(); ctx.roundRect(-a + dx, -b + dy, 2 * a, 2 * b, b); ctx.roundRect(-a + e + dx, -b + e + dy, 2 * (a - e), 2 * (b - e), b - e); };
    ctx.fillStyle = c.sombra; anel(0, 0, 3.7, 2.35, 1.25); ctx.fill('evenodd'); ctx.fillStyle = c.meio; anel(-c.lado * 0.12, -0.2, 3.5, 2.1, 0.86); ctx.fill('evenodd');
    ctx.strokeStyle = c.luz; ctx.lineWidth = 0.34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-1.6, -2.02); ctx.lineTo(1.6, -2.02); ctx.stroke();
  } else { ctx.fillStyle = c.sombra; ctx.beginPath(); ctx.roundRect(-3.7, -0.86, 7.4, 1.72, 0.86); ctx.fill(); ctx.fillStyle = c.meio; ctx.beginPath(); ctx.roundRect(-3.6, -0.8, 7.2, 1.05, 0.52); ctx.fill(); ctx.fillStyle = c.luz; ctx.fillRect(-2.6, -0.66, 5.2, 0.32); }
  ctx.restore();
}

/** aberta: 0 erguida, 1 no fundo. treme: vibração da catenária, em unidades. */
export function pintarCorrente(ctx, q, t, aberta, treme = 0) {
  const l = lugarDasTorres(q), s = l.s, x0 = l.esq + RAIO * 0.7 * s, x1 = l.dir - RAIO * 0.7 * s, vao = (x1 - x0) / s, y1 = BOCA;
  const flecha = entre(Math.min(8.2, vao * 0.1), 62, aberta) + treme, n = 90;
  const h = (u) => y1 - flecha * (1 - (2 * u - 1) ** 2), px = (u) => x0 + (x1 - x0) * u, py = (u) => l.y - h(u) * s;
  const c = { sombra: t.tom('#3a2a3e', 0.25), meio: t.tom('#7d6470', 0.55), luz: t.tom('#ffd9a8', 0.8), lado: Math.sign(t.dir[0]) };
  // Percorre a curva em passos iguais de comprimento, um elo a cada 5,6 unidades.
  const passo = 5.35; let acc = passo * 0.35, i = 0, ax = px(0), ay = py(0); const elos = [];
  for (let k = 1; k <= n; k++) { const bx = px(k / n), by = py(k / n), d = Math.hypot(bx - ax, by - ay) / s; while (acc <= d) { const f = acc / d; elos.push([ax + (bx - ax) * f, ay + (by - ay) * f, Math.atan2(by - ay, bx - ax), i++]); acc += passo; } acc -= d; ax = bx; ay = by; }
  ctx.save();
  if (aberta > 0.02) { ctx.beginPath(); ctx.rect(0, 0, q.W, l.y); ctx.clip(); }
  for (const e of elos) if (e[3] % 2 && e[1] < l.y + 4 * s) elo(ctx, e[0], e[1], e[2], s, false, c);
  for (const e of elos) if (!(e[3] % 2) && e[1] < l.y + 4 * s) elo(ctx, e[0], e[1], e[2], s, true, c);
  ctx.restore();
  if (aberta > 0.02 && y1 - flecha < 0) { // onde o ferro entra na água
    const r = Math.sqrt(1 - y1 / flecha), cor = css(t.espuma, 0.65);
    for (const u of [0.5 - r / 2, 0.5 + r / 2]) { ctx.strokeStyle = cor; ctx.lineWidth = Math.max(1, 0.3 * s); ctx.beginPath(); ctx.ellipse(px(u), l.y, 4.4 * s, 1 * s, 0, 0, TAU); ctx.stroke(); }
  }
}

/** Reflexo tracejado da Corrente erguida. */
export function pintarReflexoCorrente(ctx, q, t, aberta) {
  if (aberta > 0.5) return; const l = lugarDasTorres(q), s = l.s, x0 = l.esq + RAIO * s, x1 = l.dir - RAIO * s; ctx.fillStyle = css(mistura(t.marEscuro, t.sombraCor, 0.5), 0.4 * (1 - aberta * 2)); ctx.beginPath();
  for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26, y = l.y + (2.4 + 5 * (2 * u - 1) ** 2 + fixo(i) * 1.4) * s; ctx.rect(x0 + (x1 - x0) * u - 1.7 * s, y, (2.2 + fixo(i + 9) * 2) * s, 0.55 * s); } ctx.fill();
}
export { degrau, limitar, ALTO };
