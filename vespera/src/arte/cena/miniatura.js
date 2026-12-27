// Silhueta em SVG de 64 por 32, desenhada pelos mesmos modelos da cena.
import { criarTema } from './paleta.js';
import { Lapis } from './navios/forma.js';
import { fabricar, caladoEmUnidades, TIPOS } from './navios/modelos.js';
import { pintarNavio } from './navios/pintura.js';
import { FACCOES } from './navios/tintas.js';

const n1 = (v) => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
const hex = (c) => { const m = /(\d+)\D+(\d+)\D+(\d+)/.exec(c); return m ? '#' + [1, 2, 3].map((i) => Math.min(255, +m[i]).toString(16).padStart(2, '0')).join('') : c; };

// Finge ser um contexto 2D e guarda caminhos SVG; formas invisíveis neste tamanho são descartadas.
class Tinteiro {
  constructor() { this.saida = []; this.d = ''; this.fillStyle = '#000'; this.strokeStyle = '#000'; this.lineWidth = 1; this.globalAlpha = 1; this.zerar(); }
  zerar() { this.a = 1e9; this.b = -1e9; this.c = 1e9; this.e = -1e9; }
  ponto(x, y) { this.a = Math.min(this.a, x); this.b = Math.max(this.b, x); this.c = Math.min(this.c, y); this.e = Math.max(this.e, y); }
  beginPath() { this.d = ''; this.zerar(); }
  moveTo(x, y) { this.d += `M${n1(x)} ${n1(y)}`; this.ponto(x, y); }
  lineTo(x, y) { this.d += `L${n1(x)} ${n1(y)}`; this.ponto(x, y); }
  closePath() { this.d += 'z'; }
  arc(x, y, r) { this.ellipse(x, y, r, r); }
  ellipse(x, y, a, b) { a = Math.max(a, 0.1); b = Math.max(b, 0.1); this.d += `M${n1(x - a)} ${n1(y)}a${n1(a)} ${n1(b)} 0 1 0 ${n1(2 * a)} 0a${n1(a)} ${n1(b)} 0 1 0 ${n1(-2 * a)} 0`; this.ponto(x - a, y - b); this.ponto(x + a, y + b); }
  juntar(cor, extra = '') { const u = this.saida[this.saida.length - 1], ch = cor + extra; if (u && u[0] === ch) u[1] += this.d; else this.saida.push([ch, this.d, cor, extra]); }
  fill() { const w = this.b - this.a, h = this.e - this.c; if (w * h < 0.5 || Math.max(w, h) < 1) return; this.juntar(hex(this.fillStyle)); }
  stroke() { if (this.b - this.a + this.e - this.c < 2.5 || this.lineWidth < 0.3) return; this.juntar(hex(this.strokeStyle), n1(Math.max(0.6, this.lineWidth))); }
  save() {} restore() {} clip() { } transform() {} fillText() {} rect() {}
  svg() { return this.saida.map(([, d, cor, l]) => (l === '' ? `<path fill="${cor}" d="${d}"/>` : `<path fill="none" stroke="${cor}" stroke-width="${l}" stroke-linecap="round" d="${d}"/>`)).join(''); }
}

const guardadas = new Map(); let tema = null;
export function miniaturaNavio(tipo, bandeira) {
  const t = TIPOS.includes(tipo) ? tipo : 'cargueiro', b = FACCOES[bandeira] ? bandeira : 'sem', ch = `${t}|${b}`;
  if (!guardadas.has(ch)) {
    tema ??= criarTema({ hora: 0.3 });
    // A fila não entrega o fantasma: a miniatura mostra a chaminé reta.
    const n = fabricar(t, b, { cor: 0 }), agua = caladoEmUnidades(t, 2), ate = n.g.L * (t === 'veleiro' ? 1.35 : 1.12), s = Math.min(60 / ate, 28.5 / (n.topo - agua + 0.5)), x = new Tinteiro(), z = 1e5, f = s * z, Hc = z * 0.05;
    const k = new Lapis().armar(x, { cx: t === 'veleiro' ? 35.5 : 32, yh: 30 - Hc * s, f, Hc }, { x: 0, z, giro: Math.PI, agua }, tema, { nitido: false, detalhe: 0.5 });
    k.poli = function (pts, cor) { x.beginPath(); pts.forEach((p, i) => (i ? this.n(...p) : this.m(...p))); x.closePath(); this.encher(cor); };
    pintarNavio(k, n, { fundo: agua });
    guardadas.set(ch, `<svg viewBox="0 0 64 32" aria-hidden="true">${x.svg()}</svg>`);
  }
  return guardadas.get(ch);
}
