// Enquadramento: transforma tamanho de tela e margens da interface numa câmera sobre o Estreito.
// Mundo: x para a direita, y para cima, z para longe de quem olha; 100 unidades = um navio grande.
import { limitar, entre, degrau, numero } from './util.js';

export const LONGE_CIDADE = 0.42;   // fração da escala do navio
export const LONGE_PENHASCO = 0.37;

export function limparMargens(m, W, H) {
  const l = { topo: Math.max(0, numero(m?.topo)), direita: Math.max(0, numero(m?.direita)), baixo: Math.max(0, numero(m?.baixo)), esquerda: Math.max(0, numero(m?.esquerda)) };
  // A interface nunca pode espremer a cena a nada: sobra ao menos um terço de cada lado.
  const lados = l.esquerda + l.direita, alturas = l.topo + l.baixo;
  if (lados > W * 0.66) { const k = (W * 0.66) / lados; l.esquerda *= k; l.direita *= k; }
  if (alturas > H * 0.62) { const k = (H * 0.62) / alturas; l.topo *= k; l.baixo *= k; }
  return l;
}

export function montarQuadro(W, H, margens, modo = 'jogo') {
  const m = limparMargens(margens, W, H);
  const F = { x: m.esquerda, y: m.topo, w: Math.max(40, W - m.esquerda - m.direita), h: Math.max(40, H - m.topo - m.baixo) };
  const a = F.w / F.h, largo = degrau(0.95, 1.8, a), baixinho = 1 - degrau(230, 420, F.h);
  let kh = entre(0.375, 0.425, largo) - 0.045 * baixinho, passo = 0.29;
  if (modo === 'titulo') { kh = entre(0.6, 0.6, largo); passo = 0.2; }
  if (modo === 'final') { kh = entre(0.45, 0.46, largo); passo = 0.26; }

  const alvo = Math.min(F.w * entre(0.66, 0.47, largo), F.h * 0.95);
  const s0 = alvo / 100;
  const yh = F.y + F.h * kh;
  const dy = limitar(passo * F.h, 33 * s0, 48 * s0);
  const yn = yh + dy, Hc = dy / s0, f = 4.8 * dy, zn = f / s0;
  const yc = Math.min(yn + Math.min(F.h * 0.215, 30 * s0), F.y + F.h * 0.93);
  const zc = (f * Hc) / (yc - yh);
  const cx = F.x + F.w / 2;

  const q = {
    W, H, F, m, a, largo, modo, yh, yn, yc, cx, s0, Hc, f, zn, zc, camx: 0, camy: 0,
    escala: (z) => f / z,
    agua: (z) => yh + (Hc * f) / z,
    px: (x, z) => cx + (x - q.camx) * (f / z),
    py: (y, z) => yh + (Hc - y) * (f / z),
    zDe: (yTela) => (f * Hc) / Math.max(0.5, yTela - yh),
    xDe: (xTela, z) => (xTela - cx) * (z / f),
  };
  q.zCidade = zn / LONGE_CIDADE; q.sCidade = s0 * LONGE_CIDADE; q.yCidade = yh + dy * LONGE_CIDADE;
  q.zPenhasco = zn / LONGE_PENHASCO; q.sPenhasco = s0 * LONGE_PENHASCO; q.yPenhasco = yh + dy * LONGE_PENHASCO;
  q.xCidade = F.x + F.w * entre(0.335, 0.33, largo);
  q.xPenhasco = F.x + F.w * entre(0.745, 0.735, largo);
  q.sCorrente = f / zc;
  return q;
}
