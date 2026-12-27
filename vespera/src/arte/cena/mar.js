// Mar: base em degradê com riscos fixos, riscos vivos que crescem e somem, e a trilha do sol ou da lua.
import { sorteador, entre, limitar, TAU } from './util.js';
import { css, mistura, misturaOk } from './cor.js';

export function corDoMar(q, t, y) {
  const k = limitar((y - q.yh) / Math.max(1, q.H - q.yh));
  const meio = 0.3;
  return k < meio ? misturaOk(t.marLonge, t.mar, (k / meio) ** 0.7) : misturaOk(t.mar, t.marPerto, (k - meio) / (1 - meio));
}

// Um risco de água: fuso achatado, a pincelada básica do mar.
export function risco(ctx, x, y, w, h) {
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x - w * 0.22, y - h / 2);
  ctx.lineTo(x + w * 0.3, y - h * 0.42);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w * 0.24, y + h / 2);
  ctx.lineTo(x - w * 0.3, y + h * 0.4);
  ctx.closePath();
}

export function pintarMar(ctx, q, t) {
  const topo = q.yh, alto = q.H - topo, g = ctx.createLinearGradient(0, topo, 0, q.H);
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, css(corDoMar(q, t, topo + (alto * i) / 8)));
  ctx.fillStyle = g; ctx.fillRect(0, topo, q.W, alto + 1);
  // Linha do horizonte: um fio claro separa céu e água.
  ctx.fillStyle = css(mistura(t.marLonge, t.horizonte, 0.5), 0.75); ctx.fillRect(0, topo, q.W, Math.max(1, q.F.h * 0.0032));
  const r = sorteador(4242), n = Math.round(limitar((q.W * alto) / 1500, 70, 620));
  for (const [cor, a, parte] of [[t.marClaro, 0.3, 0.5], [t.marEscuro, 0.5, 1]]) {
    ctx.fillStyle = css(cor, a); ctx.beginPath();
    for (let i = 0; i < n * 0.5; i++) {
      const k = r() ** 1.7, y = topo + 3 + alto * k, e = (y - topo) / Math.max(1, q.yn - topo);
      risco(ctx, r() * q.W, y, (10 + 46 * r()) * (0.25 + e) * q.s0 * 0.42, Math.max(0.6, 1.5 * e * q.s0 * 0.42 * (0.6 + parte * r())));
    }
    ctx.fill();
  }
}

/** Riscos vivos: posições fixas com semente; a largura respira com o tempo. */
export function semearRiscos(q, n = 110) {
  const r = sorteador(919), l = [];
  for (let i = 0; i < n; i++) {
    const k = ((i + r()) / n) ** 1.55, y = q.yh + 4 + (q.H - q.yh) * k, e = (y - q.yh) / Math.max(1, q.yn - q.yh);
    l.push({ x: r() * q.W, y, w: (12 + 40 * r()) * (0.22 + e) * q.s0 * 0.46, h: Math.max(0.7, 1.35 * e * q.s0 * 0.42), fase: r() * TAU, vel: entre(0.5, 1.15, r()), deriva: entre(1.2, 4, r()) * (0.3 + e), claro: r() < 0.6 });
  }
  return l;
}

export function pintarRiscos(ctx, q, t, lista, tempo, agito = 1) {
  for (const claro of [false, true]) {
    ctx.fillStyle = css(claro ? t.marClaro : t.marEscuro, claro ? 0.5 : 0.55);
    ctx.beginPath();
    for (const s of lista) {
      if (s.claro !== claro) continue;
      const v = Math.sin(tempo * s.vel * agito + s.fase);
      if (v <= 0.06) continue;
      const volta = q.W + s.w * 2, x = ((s.x + tempo * s.deriva) % volta + volta) % volta - s.w;
      risco(ctx, x, s.y, s.w * v, s.h * (0.6 + 0.4 * v));
    }
    ctx.fill();
  }
}

/** Trilha de luz sob o sol ou a lua: riscos que se alargam perto de quem olha. */
export function semearTrilha(q, x, forca = 1, ate = q.H) {
  const r = sorteador(333), l = [], alto = ate - q.yh, n = Math.round(limitar(alto / 3.4, 26, 90));
  for (let i = 0; i < n; i++) {
    const k = (i + 0.4 * r()) / n, y = q.yh + 1.5 + alto * k ** 1.32, e = (y - q.yh) / Math.max(1, q.yn - q.yh);
    const larg = (7 + 22 * e ** 0.8) * q.s0 * 0.5, h = Math.max(0.8, (0.55 + 1.5 * e) * q.s0 * 0.4);
    l.push({ x: x + (r() - 0.5) * larg * 1.25, y, w: larg * entre(0.45, 1.5, r()) * forca, h, fase: r() * TAU, vel: entre(0.7, 1.7, r()) });
    if (r() < 0.5) l.push({ x: x + (r() - 0.5) * larg * 3, y: y + h * 0.4, w: larg * entre(0.2, 0.55, r()) * forca, h: h * 0.7, fase: r() * TAU, vel: entre(0.9, 2, r()) });
  }
  return l;
}

export function pintarTrilha(ctx, lista, cor, alfa, tempo) {
  ctx.fillStyle = css(cor, alfa); ctx.beginPath();
  for (const s of lista) {
    const v = 0.62 + 0.38 * Math.sin(tempo * s.vel + s.fase);
    risco(ctx, s.x + Math.sin(tempo * 0.5 * s.vel + s.fase) * s.w * 0.06, s.y, s.w * v, s.h);
  }
  ctx.fill();
}
