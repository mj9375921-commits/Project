// Céu: tinta em degradê, sol ou lua com halos chapados, estrelas e nuvens de base reta.
import { TAU, sorteador, entre, limitar, fixo } from './util.js';
import { css, mistura, misturaOk, brilho } from './cor.js';

export function pintarCeu(ctx, q, t) {
  const base = q.yh + 2, g = ctx.createLinearGradient(0, 0, 0, base), n = t.ceu.length;
  t.ceu.forEach((c, i) => g.addColorStop(i / (n - 1), css(c)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, q.W, base);
}

export function lugarDoAstro(q, a) {
  if (!a) return null;
  const alto = q.yh - q.F.y;
  return { x: q.F.x + q.F.w * a.x, y: q.yh - alto * a.alt, r: Math.max(9, Math.min(q.F.w, q.F.h * 1.4) * 0.052) };
}

export function pintarSol(ctx, q, t) {
  const s = t.sol, p = lugarDoAstro(q, s);
  if (!p || t.astroForca <= 0) return;
  const baixo = 1 - limitar(s.alt / 0.5), r = p.r * entre(0.82, 1.35, baixo), f = t.astroForca;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, q.W, q.yh + 0.5); ctx.clip();
  for (const [k, a] of [[7.4, 0.07], [4.9, 0.1], [3.05, 0.15], [1.85, 0.24]]) {
    ctx.fillStyle = css(s.halo, a * f * entre(0.75, 1.15, baixo));
    ctx.beginPath(); ctx.arc(p.x, p.y, r * k, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = css(s.cor, f < 1 ? 0.7 : 1);
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
  ctx.restore();
}

export function pintarLua(ctx, q, t) {
  const l = t.lua, p = lugarDoAstro(q, l);
  if (!p || t.astroForca <= 0.1) return;
  const r = p.r * 1.02;
  for (const [k, a] of [[5.2, 0.05], [3.2, 0.08], [1.9, 0.13]]) {
    ctx.fillStyle = css(l.halo, a * t.astroForca);
    ctx.beginPath(); ctx.arc(p.x, p.y, r * k, 0, TAU); ctx.fill();
  }
  ctx.save();
  ctx.fillStyle = css(l.cor); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); ctx.clip();
  ctx.fillStyle = css(mistura(l.cor, t.ceu[3], 0.24));
  for (const [x, y, k] of [[-0.34, -0.2, 0.34], [0.12, 0.3, 0.26], [0.42, -0.36, 0.2], [-0.24, 0.52, 0.16]]) { ctx.beginPath(); ctx.arc(p.x + x * r, p.y + y * r, r * k, 0, TAU); ctx.fill(); }
  ctx.restore();
}

export function pintarEstrelas(ctx, q, t) {
  if (t.noturno < 0.4 || t.clima === 'tempestade' || t.clima === 'chuva') return;
  const r = sorteador(77), n = Math.round(limitar((q.W * q.yh) / 2600, 40, 260)), f = t.clima === 'limpo' ? 1 : 0.35;
  for (let i = 0; i < n; i++) {
    const x = r() * q.W, y = r() ** 1.25 * q.yh * 0.94, g = r(), alto = 1 - y / q.yh;
    ctx.fillStyle = css(g > 0.8 ? '#ffe2b8' : '#efe2ff', f * entre(0.25, 0.95, g) * entre(0.3, 1, alto));
    const d = entre(0.45, 1.25, g ** 3);
    if (g > 0.965) {
      const l = 3.4; // estrela de quatro pontas, como em cartaz
      ctx.beginPath(); ctx.moveTo(x, y - l); ctx.quadraticCurveTo(x, y, x + l, y); ctx.quadraticCurveTo(x, y, x, y + l); ctx.quadraticCurveTo(x, y, x - l, y); ctx.quadraticCurveTo(x, y, x, y - l); ctx.fill();
    } else { ctx.beginPath(); ctx.arc(x, y, d, 0, TAU); ctx.fill(); }
  }
}

// Uma nuvem: bojos de alturas diferentes sobre base reta. Pinta a luz e recorta a sombra por deslocamento.
function caminhoNuvem(ctx, x, y, w, h, s) {
  ctx.beginPath();
  const n = Math.max(3, Math.round(w / h * 1.5));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, meio = Math.sin(Math.PI * u) ** 0.7, r = h * (0.32 + 0.5 * meio * (0.62 + 0.38 * fixo(s + i * 3)));
    const cx = x - w / 2 + w * u + (fixo(s + i * 5) - 0.5) * h * 0.3;
    ctx.moveTo(cx + r, y - r * 0.42);
    ctx.arc(cx, y - r * 0.42, r, 0, TAU);
  }
}

export function nuvem(ctx, x, y, w, h, s, luz, corpo, lado) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x - w, y - h * 2, w * 2, h * 2); ctx.clip();
  ctx.fillStyle = luz; caminhoNuvem(ctx, x, y, w, h, s); ctx.fill();
  ctx.clip();
  ctx.translate(-lado * h * 0.16, h * 0.2);
  ctx.fillStyle = corpo; caminhoNuvem(ctx, x, y, w, h, s); ctx.fill();
  ctx.restore();
}

// Faixa fina de estrato: fuso alongado.
export function estrato(ctx, x, y, w, h) {
  ctx.moveTo(x - w / 2, y);
  ctx.bezierCurveTo(x - w * 0.3, y - h, x + w * 0.18, y - h * 0.9, x + w / 2, y);
  ctx.bezierCurveTo(x + w * 0.2, y + h * 0.32, x - w * 0.26, y + h * 0.34, x - w / 2, y);
  ctx.closePath();
}

const PLANOS = {
  limpo: { cumulos: 4, estratos: 7, teto: 0 }, nublado: { cumulos: 8, estratos: 8, teto: 2 }, nevoa: { cumulos: 0, estratos: 6, teto: 0 },
  chuva: { cumulos: 4, estratos: 5, teto: 3 }, tempestade: { cumulos: 4, estratos: 4, teto: 4 },
};

/** Lista de nuvens do momento, em frações da tela; cada uma anda com o vento no seu passo. */
export function semearNuvens(q, t, s = 5) {
  const r = sorteador(s * 101 + 17), p = PLANOS[t.clima] ?? PLANOS.limpo, alto = q.yh, k = Math.max(0.55, Math.min(2.2, q.F.h / 520));
  const l = [];
  for (let i = 0; i < p.teto; i++) for (let j = 0; j < 3; j++) l.push({ tipo: 'teto', x: (j + r() * 0.8) / 3, y: alto * (0.02 + 0.13 * i + 0.06 * r()), w: q.W * entre(0.5, 0.8, r()), h: alto * entre(0.16, 0.24, r()), s: 900 + i * 31 + j * 7, v: 0.6 + 0.25 * i, prof: i / p.teto });
  const n = Math.round(p.cumulos * Math.max(1, q.W / 900));
  for (let i = 0; i < n; i++) { const d = r(); l.push({ tipo: 'cumulo', x: (i + 0.2 + 0.6 * r()) / n, y: alto * entre(0.32, 0.86, 1 - d * d), w: entre(52, 150, d) * k, h: entre(12, 30, d) * k, s: 40 + i * 13, v: entre(0.35, 1.1, d), prof: 1 - d }); }
  const e = Math.round(p.estratos * Math.max(1, q.W / 900));
  for (let i = 0; i < e; i++) { const d = r(); l.push({ tipo: 'estrato', x: (i + r()) / e, y: alto * entre(0.12, 0.95, (i * 0.618 + 0.3 * r()) % 1), w: entre(80, 260, d) * k, h: entre(2.2, 6, r()) * k, s: i, v: entre(0.3, 0.8, d), prof: 1 - d }); }
  return l.sort((a, b) => b.prof - a.prof);
}

export function pintarNuvens(ctx, q, t, lista, tempo) {
  const lado = t.sol ? (lugarDoAstro(q, t.sol).x > q.W / 2 ? 1 : -1) : 1;
  for (const n of lista) {
    const volta = q.W + n.w * 1.6, x = (((n.x * q.W + tempo * n.v * 2.1) % volta) + volta) % volta - n.w * 0.8;
    const ceu = t.corCeu(limitar(n.y / q.yh));
    if (n.tipo === 'estrato') {
      const quente = t.sol ? t.sol.halo : t.lua ? t.lua.halo : t.horizonte;
      ctx.fillStyle = css(mistura(ceu, t.noturno > 0.5 ? misturaOk(ceu, '#8a5c9a', 0.8) : quente, t.noturno > 0.5 ? 0.34 : 0.55), 0.8);
      ctx.beginPath(); estrato(ctx, x, n.y, n.w, n.h); ctx.fill();
      continue;
    }
    const longe = n.tipo === 'teto' ? 0.1 : entre(0.12, 0.5, n.prof);
    let luz = t.rgb('#fff6ea', t.noturno > 0.5 ? 0.62 : 0.94), corpo = t.rgb('#f1e4ea', t.noturno > 0.5 ? 0.12 : 0.42);
    if (n.tipo === 'teto') { luz = brilho(mistura(ceu, luz, 0.24), 1.02); corpo = brilho(mistura(ceu, t.sombraCor, t.clima === 'tempestade' ? 0.46 : 0.28), 0.94); }
    nuvem(ctx, x, n.y, n.w, n.h, n.s, css(mistura(luz, ceu, longe)), css(mistura(corpo, ceu, longe + 0.12)), lado);
  }
}
