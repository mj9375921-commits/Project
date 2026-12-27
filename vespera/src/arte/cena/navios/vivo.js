// Um navio na água: quadro guardado quando parado, pintura direta quando manobra; reflexo, esteira, fumaça, luzes e bandeira.
import { TAU, entre, limitar, novaTela, fixo } from '../util.js';
import { css, mistura } from '../cor.js';
import { Lapis, linhaDagua, pontoDoCasco } from './forma.js';
import { fabricar, caladoEmUnidades } from './modelos.js';
import { pintarNavio } from './pintura.js';
import { tremular } from '../bandeiras.js';
import { risco } from '../mar.js';
import { granular } from '../clima.js';

const PORTE = { pesqueiro: 1.32, rebocador: 1.4, pesquisa: 1.12, veleiro: 1.04 };
export const GIRO_PARADO = (196 * Math.PI) / 180;

export class NavioVivo {
  constructor(visao = {}, extra = null) {
    this.visao = visao; this.modelo = fabricar(visao.tipo, visao.bandeira, visao.visual ?? {}, extra);
    this.agua = caladoEmUnidades(this.modelo.tipo, Number(visao.calado) || 0); this.escala = (PORTE[this.modelo.tipo] ?? 1) * (visao.escala ?? 1);
    this.fr = 1; this.tela = null; this.giro = GIRO_PARADO; this.alfa = 1; this.vel = 0; this.lapis = new Lapis(); this.quadro = null; this.rastro = []; this.fase = fixo((visao.nome ?? 'x').length * 7 + 3) * 6;
  }

  /** Posição por tela: xTela em px CSS e fração da escala do navio parado. */
  por(xTela, fr, giro) { this.xTela = xTela; this.fr = fr; this.giro = giro; }

  armar(ctx, q, t, cx, x, z, bal, nitido) {
    return this.lapis.armar(ctx, { cx, yh: q.yh, f: q.f, Hc: q.Hc }, { x, z, giro: this.giro, agua: this.agua, escala: this.escala, arfa: bal.arfa, cabeceio: bal.cab, jogo: bal.jogo }, t, { nitido, detalhe: nitido ? 1.25 : 0.72 });
  }

  balanco(q, t, tempo, reduz) {
    if (reduz) return { arfa: 0, cab: 0, jogo: 0 };
    const f = t.clima === 'tempestade' ? 5 : t.clima === 'chuva' ? 1.7 : 1, w = f > 3 ? 1.5 : 0.95;
    return { arfa: 0.16 * f * Math.sin(tempo * w + this.fase), cab: 0.0022 * f * Math.sin(tempo * w * 0.8 + this.fase + 1), jogo: 0.012 * f * Math.sin(tempo * w * 0.63 + this.fase) };
  }

  guardar(q, t, dpr) {
    const s = q.s0 * this.fr, L = this.modelo.g.L * this.escala, chave = `${this.fr.toFixed(4)}|${this.giro.toFixed(4)}|${q.s0.toFixed(3)}|${q.yh}|${dpr}`;
    if (this.quadro && this.quadro.chave === chave && this.quadro.tema === t) return this.quadro;
    const z = q.zn / this.fr, yAgua = q.agua(z), mg = 8, w = L * s * (Math.abs(Math.cos(this.giro)) * 1.12 + 0.24) + mg * 2, cima = this.modelo.topo * this.escala * s * 1.1 + mg, baixo = 12 * this.escala * s;
    const tela = novaTela(w * dpr, (cima + baixo) * dpr), x = tela.getContext('2d'), top = yAgua - cima;
    x.setTransform(dpr, 0, 0, dpr, 0, -top * dpr);
    const k = this.armar(x, q, t, w / 2, 0, z, { arfa: 0, cab: 0, jogo: 0 }, true);
    pintarNavio(k, this.modelo, { fundo: Math.max(0, this.agua - 3.4), nome: this.visao.nome });
    granular(x, tela.width, tela.height, 0.022);
    const linha = linhaDagua(k, this.modelo.est);
    // Reflexo: espelha acompanhando a inclinação da linha d'água.
    const n = linha.length, xa = linha[0], ya = linha[1], xb = linha[n - 2], yb = linha[n - 1], m = Math.abs(xb - xa) > 2 ? (yb - ya) / (xb - xa) : 0, y0 = ya - m * xa, r = 0.62, hr = cima * r;
    const refl = novaTela(w * dpr, hr * dpr), rx = refl.getContext('2d'), topR = Math.min(ya, yb) - 1;
    rx.setTransform(dpr, 0, 0, dpr, 0, -topR * dpr); rx.beginPath(); rx.moveTo(-9, m * -9 + y0); rx.lineTo(w + 9, m * (w + 9) + y0); rx.lineTo(w + 9, topR + hr + 99); rx.lineTo(-9, topR + hr + 99); rx.clip();
    rx.transform(1, (1 + r) * m, 0, -r, 0, (1 + r) * y0); rx.drawImage(tela, 0, top, tela.width / dpr, tela.height / dpr);
    rx.setTransform(1, 0, 0, 1, 0, 0); rx.globalCompositeOperation = 'source-atop'; rx.fillStyle = css(mistura(t.mar, t.marPerto, 0.4), t.noturno ? 0.66 : 0.5); rx.fillRect(0, 0, refl.width, refl.height);
    this.quadro = { chave, tema: t, tela, w, top, h: tela.height / dpr, linha, refl, topR, hr, yAgua, meio: w / 2 };
    return this.quadro;
  }

  desenhar(ctx, q, t, tempo, { dpr = 1, reduz = false, parado = false, desvio = 0 } = {}) {
    const z = q.zn / this.fr, X = this.xTela + desvio, bal = this.balanco(q, t, tempo, reduz), s = q.s0 * this.fr * this.escala;
    ctx.save(); ctx.globalAlpha = this.alfa;
    let linha, dx = 0;
    if (parado) {
      const g = this.guardar(q, t, dpr); dx = X - g.meio; linha = g.linha;
      this.reflexo(ctx, g, dx, tempo, reduz, s);
      // Recorte na linha d'água: o casco sobe e desce atrás das ondinhas.
      ctx.save(); ctx.beginPath(); const n = linha.length; const esq = linha[0] < linha[n - 2];
      ctx.moveTo(dx - 40, g.top - 60); ctx.lineTo(dx - 40, esq ? linha[1] : linha[n - 1]);
      for (let i = 0; i < n; i += 2) { const j = esq ? i : n - 2 - i; ctx.lineTo(dx + linha[j], linha[j + 1] + (reduz ? 0 : Math.sin(linha[j] * 0.21 + tempo * 1.7) * 0.05 * s)); }
      ctx.lineTo(dx + g.w + 40, esq ? linha[n - 1] : linha[1]); ctx.lineTo(dx + g.w + 40, g.top - 60); ctx.closePath(); ctx.clip();
      ctx.translate(X, g.yAgua - bal.arfa * s); if (bal.cab) ctx.rotate(-bal.cab * Math.cos(this.giro)); ctx.drawImage(g.tela, -g.meio, g.top - g.yAgua, g.w, g.h); ctx.restore();
      this.armar(ctx, q, t, X, 0, z, bal, false);
    } else {
      const k = this.armar(ctx, q, t, X, 0, z, bal, false); linha = linhaDagua(k, this.modelo.est); this.sombraNaAgua(ctx, t, linha, s);
      pintarNavio(k, this.modelo, { fundo: this.agua, nome: this.visao.nome });
    }
    this.espuma(ctx, t, linha, dx, s, tempo);
    this.fumaca(ctx, t, tempo, s, reduz); this.luzes(ctx, t, s, tempo);
    this.hastear(ctx, t, tempo, s, reduz);
    ctx.restore();
  }

  reflexo(ctx, g, dx, tempo, reduz, s) {
    const r = g.refl, e = r.width / g.w, passo = Math.max(2.2, s * 0.95), n = Math.ceil(g.hr / passo);
    for (let i = 0; i < n; i++) {
      const u = i / n, h = passo * (0.86 - 0.42 * u), off = reduz ? (fixo(i) - 0.5) * s * u * 2 : Math.sin(i * 1.7 + tempo * 1.5) * s * (0.15 + 1.1 * u);
      const sy = i * passo * e; if (sy + h * e > r.height) break;
      ctx.globalAlpha = this.alfa * (0.78 - 0.66 * u) * (i % 4 === 3 ? 0.55 : 1); ctx.drawImage(r, 0, sy, r.width, h * e, dx + off, g.topR + i * passo, g.w, h);
    }
    ctx.globalAlpha = this.alfa;
  }

  sombraNaAgua(ctx, t, l, s) {
    const n = l.length; ctx.fillStyle = css(mistura(t.marEscuro, this.modelo.e.casco, 0.35), 0.5); ctx.beginPath();
    for (let i = 0; i < n; i += 2) (i ? ctx.lineTo : ctx.moveTo).call(ctx, l[i], l[i + 1] - 1); for (let i = n - 2; i >= 0; i -= 2) ctx.lineTo(l[i] + Math.sin(i * 1.3) * s * 0.8, l[i + 1] + s * (5 + 2 * Math.sin(i * 2.1))); ctx.closePath(); ctx.fill();
  }

  espuma(ctx, t, l, dx, s, tempo) {
    const n = l.length, v = this.vel; ctx.strokeStyle = css(t.espuma, 0.5 + 0.4 * v); ctx.lineWidth = Math.max(0.8, s * (0.22 + 0.7 * v)); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i < n; i += 2) { const y = l[i + 1] + (0.12 + Math.sin(l[i] * 0.3 + tempo * 1.8) * 0.12) * s; i ? ctx.lineTo(dx + l[i], y) : ctx.moveTo(dx + l[i], y); } ctx.stroke();
    if (v > 0.04) { // bigode de proa
      const px = dx + l[n - 2], py = l[n - 1], sg = Math.cos(this.giro) < 0 ? 1 : -1; ctx.fillStyle = css(t.espuma, 0.9 * Math.min(1, v * 1.6)); ctx.beginPath();
      for (let i = 0; i < 5; i++) risco(ctx, px + sg * s * (1.5 + i * 4.6) * Math.max(0.3, Math.abs(Math.cos(this.giro))), py + s * (0.5 + i * 0.9), s * (9 - i * 0.7) * v ** 0.5, s * (1.5 - i * 0.2)); ctx.fill();
    }
  }

  fumaca(ctx, t, tempo, s, reduz) {
    if (this.alfa < 0.5) return; const N = 13, corpo = mistura(t.rgb('#8d7f8e', 0.35), t.corCeu(0.55), 0.35), luz = mistura(t.rgb('#d9c8c4', 0.85), t.corCeu(0.55), 0.3);
    for (const f of this.modelo.funis.slice(0, 2)) {
      this.lapis.p(f.l, f.v, f.t ?? 0); const X = this.lapis.X, Y = this.lapis.Y;
      for (const [cor, a, d] of [[corpo, 0.5, 0], [luz, 0.42, 1]]) { ctx.fillStyle = css(cor, a); ctx.beginPath();
        for (let i = 0; i < N; i++) { const u = ((reduz ? 3 : tempo) * 0.17 + i / N) % 1, r = s * (0.7 + 4 * u) * Math.min(1, (1 - u) * 2.6) * (d ? 0.62 : 1); if (r < 0.3) continue; const px = X + s * (u * 17 + u * u * 15 + Math.sin(i * 2.3 + u * 5) * 0.7) + (d ? t.dir[0] * r * 0.4 : 0), py = Y - s * (0.6 + u * 10 + Math.sin(i * 1.7) * u * 1.6) - (d ? r * 0.4 : 0); ctx.moveTo(px + r, py); ctx.ellipse(px, py, r, r * 0.72, 0, 0, TAU); } ctx.fill(); }
    }
  }

  luzes(ctx, t, s, tempo) {
    if (t.janelas < 0.3) return; const k = this.lapis, m = this.modelo, S = k.lado, f = limitar((t.janelas - 0.2) * 2), l = [];
    const [al, av] = m.antena; l.push([al, av - 1.6, S * m.g.B * 1.02, S < 0 ? '#ff4a4a' : '#4dff9a', 1]); // vermelha a bombordo, verde a boreste
    if (m.tipo !== 'fantasma') for (const [ml, mv] of m.mastros.slice(0, 2)) l.push([ml, mv * 0.97, 0, '#fff3d2', 0.8]); l.push([m.pau.l, m.pau.v0 + 1.4, 0, '#fff3d2', 0.6]);
    for (const [a, v, b, cor, tam] of l) { k.p(a, v, b); for (const [r, o] of [[3.4, 0.16], [1.9, 0.3], [0.75, 1]]) { ctx.fillStyle = css(cor, o * f); ctx.beginPath(); ctx.arc(k.X, k.Y, Math.max(r < 1 ? 1 : 0, r * s * tam), 0, TAU); ctx.fill(); } }
  }

  hastear(ctx, t, tempo, s, reduz) {
    const h = this.modelo.pau, k = this.lapis; k.p(h.l - h.cai, h.v1, 0); const w = 9.6 * s / this.escala * Math.min(1.1, this.escala), a = w * 0.66;
    if (w > 4) tremular(ctx, this.visao.bandeira, k.X, k.Y, w, a, reduz ? 1 : tempo + this.fase, 1, 0.04 + 0.42 * t.noturno + (1 - t.incide(0, 0, -1)) * 0.2);
  }

  /** Ponto do costado visível em pixels, para lanchas e holofotes. u: 0 popa, 1 proa. */
  costado(q, t, u, desvio = 0) {
    this.armar(null, q, t, this.xTela + desvio, 0, q.zn / this.fr, { arfa: 0, cab: 0, jogo: 0 }, false);
    const p = pontoDoCasco(this.modelo.est, u, this.agua); this.lapis.p(p.l, this.agua, this.lapis.lado * p.b); return { x: this.lapis.X, y: this.lapis.Y };
  }
}

export function gaivotas(ctx, t, tempo, x, y, raio, n, s) {
  ctx.fillStyle = t.tom('#fffaf0', Math.max(0.5, 0.9 - t.noturno)); ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const v = 0.22 + 0.16 * fixo(i + 3), a = tempo * v * (i % 2 ? 1 : -1) + i * 2.4, r = raio * (0.55 + 0.6 * fixo(i + 11)), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.32 - fixo(i + 5) * raio * 0.4, e = s * (1.5 + 0.8 * fixo(i)), b = Math.sin(tempo * (4 + 2 * fixo(i)) + i) * (Math.sin(tempo * 0.7 + i * 2) > -0.2 ? 0.7 : 0.1);
    ctx.moveTo(px, py); ctx.quadraticCurveTo(px - e * 0.8, py - e * (0.5 + b * 0.6), px - e * 1.9, py - e * b); ctx.quadraticCurveTo(px - e * 0.8, py - e * (0.12 + b * 0.5), px, py + e * 0.36); ctx.quadraticCurveTo(px + e * 0.8, py - e * (0.12 + b * 0.5), px + e * 1.9, py - e * b); ctx.quadraticCurveTo(px + e * 0.8, py - e * (0.5 + b * 0.6), px, py);
  }
  ctx.fill();
}
export { entre };
