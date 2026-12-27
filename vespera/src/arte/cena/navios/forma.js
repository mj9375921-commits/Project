// Estaleiro: volumes simples em 3D, projetados e pintados em tons chapados.
// Eixos do navio: l ao longo do casco (proa positiva), v para cima a partir da quilha, t para boreste.
import { TAU, limitar, entre, degrau, fixo } from '../util.js';
import { mistura } from '../cor.js';

const ARCO = 8; // segmentos da meia-volta visível de um cilindro

export class Lapis {
  constructor() { this.X = 0; this.Y = 0; this.zmin = 9; this.nitido = true; this.longe = 0; }

  /** cam: { cx, yh, f, Hc, camx }; pose: { x, z, giro, agua, arfa, cabeceio, jogo, escala } */
  armar(ctx, cam, pose, tema, { nitido = true, longe = 0, detalhe = 1 } = {}) {
    this.ctx = ctx; this.tema = tema; this.nitido = nitido; this.longe = longe;
    this.cx = cam.cx; this.yh = cam.yh; this.f = cam.f; this.Hc = cam.Hc; this.camx = cam.camx || 0;
    this.x0 = pose.x; this.z0 = pose.z; this.e = pose.escala || 1;
    this.c = Math.cos(pose.giro); this.s = Math.sin(pose.giro);
    this.agua = pose.agua || 0; this.arfa = pose.arfa || 0; this.sp = pose.cabeceio || 0; this.sr = pose.jogo || 0;
    this.k = (this.f / Math.max(this.zmin, this.z0)) * this.e;      // pixels por unidade no centro
    this.d = this.k * detalhe;                                       // régua para decidir o que vale desenhar
    this.lado = this.s * (this.camx - this.x0) + this.c * this.z0 > 0 ? 1 : -1; // bordo voltado para quem olha
    this.frente = this.c * (this.camx - this.x0) - this.s * this.z0 > 0;         // vê-se a face de proa?
    return this;
  }

  p(l, v, t) {
    const e = this.e, y = (v - this.agua + l * this.sp + t * this.sr) * e + this.arfa;
    let z = this.z0 + (l * this.s - t * this.c) * e;
    if (z < this.zmin) z = this.zmin;
    const k = this.f / z;
    this.X = this.cx + (this.x0 + (l * this.c + t * this.s) * e - this.camx) * k;
    this.Y = this.yh + (this.Hc - y) * k;
    return k;
  }
  m(l, v, t) { this.p(l, v, t); this.ctx.moveTo(this.X, this.Y); }
  n(l, v, t) { this.p(l, v, t); this.ctx.lineTo(this.X, this.Y); }
  fundura(l, t) { return l * this.s - t * this.c; }

  /** Cor de uma face com normal dada nos eixos do navio. */
  cor(tinta, nl, nv, nt) {
    return this.tema.face(tinta, nl * this.c + nt * this.s, nv, nl * this.s - nt * this.c, this.longe);
  }
  tinta(cor, i) { return this.tema.tom(cor, i, this.longe); }
  encher(cor) {
    const x = this.ctx; x.fillStyle = cor; x.fill();
    if (this.nitido) { x.strokeStyle = cor; x.lineWidth = 0.55; x.lineJoin = 'round'; x.stroke(); }
  }
  /** Polígono livre: pontos [l, v, t]. */
  poli(pts, cor) {
    this.ctx.beginPath();
    for (let i = 0; i < pts.length; i++) i ? this.n(pts[i][0], pts[i][1], pts[i][2]) : this.m(pts[i][0], pts[i][1], pts[i][2]);
    this.ctx.closePath(); this.encher(cor);
  }
  /** Traços: lista de segmentos [l, v, t, l, v, t] com a mesma largura (em unidades) e cor. */
  tracos(segs, larg, cor, minimo = 0.7) {
    const x = this.ctx; x.beginPath();
    for (const s of segs) { this.m(s[0], s[1], s[2]); this.n(s[3], s[4], s[5]); }
    x.strokeStyle = cor; x.lineWidth = Math.max(minimo, larg * this.k); x.lineCap = 'round'; x.stroke();
  }
  linha(pts, larg, cor, minimo = 0.7) {
    const x = this.ctx; x.beginPath();
    for (let i = 0; i < pts.length; i++) i ? this.n(pts[i][0], pts[i][1], pts[i][2]) : this.m(pts[i][0], pts[i][1], pts[i][2]);
    x.strokeStyle = cor; x.lineWidth = Math.max(minimo, larg * this.k); x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke();
  }

  /** Caixa: { l0, l1, v0, v1, b, t, b1, r0, r1 }. b = meia largura; r0/r1 = quanto o topo recua atrás e na frente. */
  caixa(c, tinta, tintaTopo = tinta) {
    const { l0, l1, v0, v1, b, t = 0, b1 = b, r0 = 0, r1 = 0 } = c, S = this.lado, x = this.ctx;
    const topoVisivel = (v1 - this.agua) * this.e < this.Hc;
    if (topoVisivel) {
      x.beginPath(); this.m(l0 + r0, v1, t - b1); this.n(l1 - r1, v1, t - b1); this.n(l1 - r1, v1, t + b1); this.n(l0 + r0, v1, t + b1); x.closePath();
      this.encher(this.cor(tintaTopo, 0, 1, 0));
    }
    x.beginPath();
    if (this.frente) { this.m(l1, v0, t - b); this.n(l1, v0, t + b); this.n(l1 - r1, v1, t + b1); this.n(l1 - r1, v1, t - b1); x.closePath(); this.encher(this.cor(tinta, 0.97, 0.1, 0)); }
    else { this.m(l0, v0, t - b); this.n(l0, v0, t + b); this.n(l0 + r0, v1, t + b1); this.n(l0 + r0, v1, t - b1); x.closePath(); this.encher(this.cor(tinta, -0.97, 0.1, 0)); }
    x.beginPath(); this.m(l0, v0, t + S * b); this.n(l1, v0, t + S * b); this.n(l1 - r1, v1, t + S * b1); this.n(l0 + r0, v1, t + S * b1); x.closePath();
    this.encher(this.cor(tinta, 0, 0.05, S));
  }

  /** Fileira de janelas numa caixa. face: 'lado' ou 'frente'. passo e larg em unidades. */
  janelas(c, { v, h, passo = 2, larg = 1.1, margem = 0.8, face = 'lado', acesas = 0.5, sem = 1, vidro = '#3a4660' }) {
    const { l0, l1, b, t = 0 } = c, S = this.lado;
    if (h * this.k < 0.75) return;
    const naFrente = face === 'frente';
    if (naFrente && Math.abs(this.s) < 0.12) return;
    const a0 = naFrente ? t - b + margem : l0 + margem, a1 = naFrente ? t + b - margem : l1 - margem, n = Math.max(1, Math.round((a1 - a0) / passo));
    const cl = this.frente ? l1 + 0.03 : l0 - 0.03, larga = passo * this.k < 2.1;
    const brilha = this.tema.janelas, x = this.ctx;
    const quad = (p0, p1) => { if (naFrente) { this.m(cl, v, p0); this.n(cl, v, p1); this.n(cl, v + h, p1); this.n(cl, v + h, p0); } else { const s = t + S * (b + 0.03); this.m(p0, v, s); this.n(p1, v, s); this.n(p1, v + h, s); this.n(p0, v + h, s); } x.closePath(); };
    for (const luz of [false, true]) {
      if (luz && brilha < 0.12) continue;
      x.beginPath(); let algum = false;
      if (larga) { const q = brilha * acesas > 0.3; if (q === luz) { quad(a0, a1); algum = true; } }
      else for (let i = 0; i < n; i++) {
        const acesa = brilha >= 0.12 && fixo(sem * 131 + i * 7 + (naFrente ? 400 : 0)) < brilha * acesas * 1.35;
        if (acesa !== luz) continue;
        const m = a0 + ((i + 0.5) * (a1 - a0)) / n; quad(m - larg / 2, m + larg / 2); algum = true;
      }
      if (algum) { x.fillStyle = luz ? this.tema.tomLuz(0.94) : this.tinta(vidro, 0.3); x.fill(); }
    }
  }

  /** Cilindro de pé, com inclinação: { l, t, v0, v1, rl, rt, dl, dt }. faixas: [[de, ate, tinta]] em fração da altura. */
  cilindro(c, tinta, faixas = null, boca = null) {
    const { l, t = 0, v0, v1, rl, rt = rl, dl = 0, dt = 0, afina = 1 } = c, x = this.ctx;
    const larg = (r, u) => Math.hypot(rl * this.c, rt * this.s) * r * (1 - (1 - afina) * u);
    const prof = (r, u) => Math.hypot(rl * this.s, rt * this.c) * r * (1 - (1 - afina) * u);
    const corpo = (a, b, ti) => {
      // Para cada passo do arco visível, tom pela normal; tons iguais viram um polígono só.
      let ini = 0, atual = null;
      const tomDe = (i) => { const f = ((i + 0.5) / ARCO - 0.5) * Math.PI; return Math.round(this.tema.incide(Math.sin(f), 0.08, -Math.cos(f)) * 5) / 5; };
      const lado = (i, u) => {
        const f = (i / ARCO - 0.5) * Math.PI, v = v0 + (v1 - v0) * u, k = this.p(l + dl * u, v, t + dt * u) * this.e;
        const inc = limitar((this.Hc - (v - this.agua) * this.e) / Math.max(20, this.z0), -0.5, 0.6);
        return [this.X + Math.sin(f) * larg(1, u) * k, this.Y + Math.cos(f) * prof(1, u) * inc * k];
      };
      const fecha = (i0, i1, i) => {
        x.beginPath();
        for (let j = i0; j <= i1; j++) { const [px, py] = lado(j, a); j === i0 ? x.moveTo(px, py) : x.lineTo(px, py); }
        for (let j = i1; j >= i0; j--) { const [px, py] = lado(j, b); x.lineTo(px, py); }
        x.closePath(); this.encher(this.tinta(ti, i));
      };
      for (let i = 0; i < ARCO; i++) { const v = tomDe(i); if (atual === null) atual = v; if (v !== atual) { fecha(ini, i, atual); ini = i; atual = v; } }
      fecha(ini, ARCO, atual);
    };
    corpo(0, 1, tinta);
    if (faixas) for (const [a, b, ti] of faixas) corpo(a, b, ti);
    if ((v1 - this.agua) * this.e < this.Hc) {
      const k = this.p(l + dl, v1, t + dt) * this.e, inc = (this.Hc - (v1 - this.agua) * this.e) / Math.max(20, this.z0);
      x.beginPath(); x.ellipse(this.X, this.Y, Math.max(0.1, larg(1, 1) * k), Math.max(0.1, prof(1, 1) * inc * k), 0, 0, TAU);
      this.encher(boca ? this.tinta(boca, 0.1) : this.cor(tinta, 0, 1, 0));
    }
  }

  esfera(l, v, t, r, tinta) {
    const x = this.ctx, k = this.p(l, v, t) * this.e, X = this.X, Y = this.Y, d = this.tema.dir;
    x.beginPath(); x.arc(X, Y, r * k, 0, TAU); this.encher(this.tinta(tinta, 0.22));
    x.save(); x.beginPath(); x.arc(X, Y, r * k, 0, TAU); x.clip();
    x.beginPath(); x.arc(X + d[0] * r * k * 0.34, Y - d[1] * r * k * 0.34, r * k * 0.86, 0, TAU); x.fillStyle = this.tinta(tinta, 0.9); x.fill(); x.restore();
  }
}

/** Prepara as seções do casco uma única vez por navio. */
export function lavrarCasco(g) {
  const { L, B, D, proa, popa, castelos = [], borda = 1 } = g, us = [0, 0.012, 0.035, 0.07, 0.12, 0.19, 0.3, 0.5, 0.64, 0.72, 0.79, 0.85, 0.9, 0.94, 0.97, 0.99, 1];
  for (const c of castelos) { if (c.de > 0) us.push(c.de - 1e-4, c.de); if (c.ate < 1) us.push(c.ate, c.ate + 1e-4); }
  us.sort((a, b) => a - b);
  const est = us.map((u) => {
    const pr = limitar((u - proa.inicio) / (1 - proa.inicio)), po = limitar((popa.fim - u) / popa.fim);
    const bC = B * Math.min(1 - pr ** proa.fino, Math.max(popa.cheio, 1) === 1 ? 1 : popa.cheio + (1 - popa.cheio) * (1 - po ** 2.4) ** 0.5) * (popa.redonda ? Math.max(0.0, 1 - Math.max(0, (0.05 - u) / 0.05) ** 2.6) ** 0.5 : 1);
    const prA = limitar((u - proa.inicio + 0.12) / (1.12 - proa.inicio)), poA = limitar((popa.fim + 0.06 - u) / (popa.fim + 0.06));
    const bA = B * 0.97 * Math.min(1 - prA ** (proa.fino * 0.86), (popa.cheioAgua ?? popa.cheio * 0.6) + (1 - (popa.cheioAgua ?? popa.cheio * 0.6)) * (1 - poA ** 2.2) ** 0.6);
    const topo = D + proa.salto * limitar((u - 0.52) / 0.48) ** 2 + popa.salto * limitar((0.34 - u) / 0.34) ** 2;
    let cast = 0; for (const c of castelos) if (u >= c.de && u <= c.ate) cast = Math.max(cast, c.h);
    return { u, lC: -L / 2 + L * u, lA: -L / 2 + L * u - proa.lanc * degrau(0.62, 1, u) + popa.lanc * (1 - degrau(0, 0.2, u)), bC: Math.max(0.02, bC), bA: Math.max(0.015, bA), D: topo, cast };
  });
  est.B = B; est.D = D; est.L = L; est.borda = borda; est.curva = proa.curva ?? 1;
  return est;
}

const lDe = (s, v, curva) => { const w = Math.max(0, v / s.D); return s.lA + (s.lC - s.lA) * (w <= 1 ? w ** curva : 1 + (w - 1) * 0.8); };
const bDe = (s, v) => { const w = Math.max(0, v / s.D); return s.bA + (s.bC - s.bA) * (w <= 1 ? w ** 0.75 : 1 + (w - 1) * 0.4); };

export function pontoDoCasco(est, u, v) {
  let i = 0; while (i < est.length - 2 && est[i + 1].u < u) i++;
  const a = est[i], b = est[i + 1], t = limitar((u - a.u) / (b.u - a.u || 1));
  return { l: entre(lDe(a, v, est.curva), lDe(b, v, est.curva), t), b: entre(bDe(a, v), bDe(b, v), t), D: entre(a.D, b.D, t), cast: t < 0.5 ? a.cast : b.cast };
}

/** Uma faixa de tinta do casco, entre duas alturas (funções da seção), nos trechos voltados para quem olha. */
export function faixaDoCasco(k, est, tinta, baixo, alto, { escurece = 0 } = {}) {
  const x = k.ctx;
  for (const S of [-k.lado, k.lado]) {
    let ini = -1, tom = 0;
    const fechar = (fim) => {
      if (ini < 0) return;
      x.beginPath();
      for (let i = ini; i <= fim; i++) { const v = baixo(est[i]), l = lDe(est[i], v, est.curva), b = S * bDe(est[i], v); i === ini ? k.m(l, v, b) : k.n(l, v, b); }
      for (let i = fim; i >= ini; i--) { const v = Math.max(baixo(est[i]), alto(est[i])); k.n(lDe(est[i], v, est.curva), v, S * bDe(est[i], v)); }
      x.closePath(); k.encher(k.tinta(tinta, tom)); ini = -1;
    };
    for (let i = 0; i < est.length - 1; i++) {
      const a = est[i], b = est[i + 1], dl = b.lC - a.lC;
      if (dl < 0.02) { if (a.cast !== b.cast) fechar(i); continue; }
      const va = (alto(a) + baixo(a)) / 2, vb = (alto(b) + baixo(b)) / 2;
      const ax = lDe(a, va, est.curva), bx = lDe(b, vb, est.curva), at = bDe(a, va), bt = bDe(b, vb);
      let nl = -(bt - at), nt = S * (bx - ax); const n = Math.hypot(nl, nt) || 1; nl /= n; nt /= n;
      const wx = nl * k.c + nt * k.s, wz = nl * k.s - nt * k.c, mx = k.x0 + ((ax + bx) / 2 * k.c + S * (at + bt) / 2 * k.s) * k.e, mz = k.z0 + ((ax + bx) / 2 * k.s - S * (at + bt) / 2 * k.c) * k.e;
      const visto = wx * (k.camx - mx) - wz * mz > 0;
      if (!visto) { fechar(i); continue; }
      const boleio = limitar((b.bC - b.bA) / est.B) * 0.5;
      const i0 = Math.max(0, Math.round((k.tema.incide(wx, 0.06 - boleio, wz) - escurece) * 5) / 5);
      if (ini >= 0 && i0 !== tom) fechar(i);
      if (ini < 0) { ini = i; tom = i0; }
    }
    fechar(est.length - 1);
  }
}

/** Linha d'água do bordo visível, da popa à proa, em pixels: [x, y, x, y…]. */
export function linhaDagua(k, est, v = k.agua) {
  const r = [];
  for (const s of est) { k.p(lDe(s, v, est.curva), v, k.lado * bDe(s, v)); r.push(k.X, k.Y); }
  return r;
}

export function convesDoCasco(k, est, tinta, de, ate, altura) {
  const x = k.ctx; let ini = true; x.beginPath();
  const dentro = est.filter((s) => s.u >= de - 1e-6 && s.u <= ate + 1e-6);
  for (const s of dentro) { const v = s.D + altura; ini ? k.m(lDe(s, v, est.curva), v, bDe(s, v)) : k.n(lDe(s, v, est.curva), v, bDe(s, v)); ini = false; }
  for (let i = dentro.length - 1; i >= 0; i--) { const s = dentro[i], v = s.D + altura; k.n(lDe(s, v, est.curva), v, -bDe(s, v)); }
  x.closePath(); k.encher(k.cor(tinta, 0, 1, 0));
}

/** Face interna da borda-falsa do bordo oposto: dá espessura ao casco visto de cima. */
export function bordaInterna(k, est, tinta, borda) {
  const x = k.ctx, S = -k.lado; x.beginPath(); let ini = true;
  for (const s of est) { const v = s.D + s.cast + borda; ini ? k.m(lDe(s, v, est.curva), v, S * bDe(s, v)) : k.n(lDe(s, v, est.curva), v, S * bDe(s, v)); ini = false; }
  for (let i = est.length - 1; i >= 0; i--) { const s = est[i], v = s.D + s.cast - 0.1; k.n(lDe(s, v, est.curva), v, S * bDe(s, v)); }
  x.closePath(); k.encher(k.cor(tinta, 0, 0.1, k.lado));
}

export { entre, mistura };
