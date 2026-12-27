// Tempo que passa na frente de tudo: bancos de névoa, chuva e o relâmpago discreto.
import { TAU, entre, fixo, limitar, novaTela } from './util.js';
import { css, mistura } from './cor.js';
import { estrato } from './ceu.js';

export function pintarNevoa(ctx, q, t, tempo, atras) {
  const u = q.s0, faixas = atras ? [[0.02, 9, 0.5, 5], [0.45, 12, 0.36, -4]] : [[1.02, 15, 0.42, 6], [1.62, 20, 0.34, -8]], dy = q.yn - q.yh;
  for (const [p, h, a, v] of faixas) {
    ctx.fillStyle = css(mistura(t.neblina, '#fff6ea', 0.35), a); ctx.beginPath();
    for (let i = 0; i < 5; i++) { const w = u * (90 + 70 * fixo(i + p * 100)), volta = q.W + w * 1.4, x = (((i / 5) * volta + tempo * v * (0.6 + 0.12 * i) + fixo(i * 3) * 80) % volta + volta) % volta - w * 0.7; estrato(ctx, x, q.yh + dy * p + (fixo(i + 31) - 0.5) * h * u * 0.7, w, h * u * (0.45 + 0.45 * fixo(i + 71))); }
    ctx.fill();
  }
}

export function pintarChuva(ctx, q, t, tempo, forte) {
  const incl = forte ? 0.42 : 0.12, k = Math.max(0.8, Math.min(1.8, q.H / 700)), n = Math.round(limitar((q.W * q.H) / (forte ? 5200 : 8000), 50, forte ? 230 : 150));
  for (const [per, comp, larg, a, vel] of [[0, 15, 0.7, 0.26, 620], [1, 26, 1.1, 0.3, 880]]) {
    ctx.strokeStyle = css('#e4eef0', a * (t.noturno ? 0.6 : 1)); ctx.lineWidth = larg * k; ctx.lineCap = 'butt'; ctx.beginPath();
    for (let i = per; i < n; i += 2) { const c = comp * k * (0.7 + 0.6 * fixo(i)), y = ((fixo(i + 900) * 1000 + tempo * vel * (0.85 + 0.3 * fixo(i + 300))) * k) % (q.H + c * 2) - c, x = fixo(i + 5000 + Math.floor((fixo(i + 900) * 1000 + tempo * vel * (0.85 + 0.3 * fixo(i + 300))) * k / (q.H + c * 2)) * 17) * (q.W + q.H * incl) - y * incl; ctx.moveTo(x, y); ctx.lineTo(x - c * incl, y + c); }
    ctx.stroke();
  }
}

export function pintarRelampago(ctx, q, t, tempo) {
  const p = 9.5, u = tempo % p, n = Math.floor(tempo / p); if (u > 0.36) return;
  const f = u < 0.07 ? 1 : 0.55 * (1 - (u - 0.07) / 0.29), x0 = q.F.x + q.F.w * (0.38 + 0.3 * fixo(n)), y0 = q.yh * 0.16;
  ctx.fillStyle = css('#cfe0ea', 0.07 * f); ctx.fillRect(0, 0, q.W, q.yh);
  ctx.strokeStyle = css('#f2f3ea', 0.75 * f); ctx.lineWidth = Math.max(1, q.s0 * 0.34); ctx.lineJoin = 'miter'; ctx.beginPath(); ctx.moveTo(x0, y0); let x = x0; for (let i = 1; i <= 6; i++) { x += (fixo(n * 9 + i) - 0.5) * q.F.w * 0.07; ctx.lineTo(x, entre(y0, q.yh, i / 6)); } ctx.stroke();
}

/** Grão de papel para as telas estáticas. */
let grao = null;
export function granular(ctx, w, h, forca = 0.05) {
  if (!grao) { grao = novaTela(192, 192); const x = grao.getContext('2d'), d = x.createImageData(192, 192); for (let i = 0; i < 192 * 192; i++) { const v = fixo(i * 3 + 1) < 0.5 ? 0 : 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = fixo(i + 7) * 255; } x.putImageData(d, 0, 0); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = forca; ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = ctx.createPattern(grao, 'repeat'); ctx.fillRect(0, 0, w, h); ctx.restore();
}
export { TAU };
