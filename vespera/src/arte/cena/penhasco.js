// O penhasco do farol: pilares de rocha em luz e sombra, mata no topo, farol, radar e bateria.
// Origem na ponta esquerda, rente à água; x para a direita, altura positiva para cima.
import { TAU, entre, fixo, limitar, degrau } from './util.js';
import { css } from './cor.js';

const PERFIL = [[0, 5], [3, 19], [8, 30], [11, 47], [17, 60], [23, 66], [62, 67], [72, 74], [88, 88], [112, 97], [140, 118], [190, 128], [260, 152], [420, 176], [900, 200]];
const altura = (x) => { for (let i = 1; i < PERFIL.length; i++) if (x <= PERFIL[i][0]) { const [a, b] = PERFIL[i - 1], [c, d] = PERFIL[i]; return entre(b, d, (x - a) / (c - a)); } return 200; };
export const FAROL = { x: 36, base: 66, alto: 45 };

export function pintarPenhasco(ctx, q, t, mundo) {
  const s = q.sPenhasco, larg = (q.W - q.xPenhasco) / s + 20, longe = 0.05 + t.bruma * 0.36, obras = mundo.obras;
  const pol = (pts, cor) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, -y) : ctx.moveTo(x, -y))); ctx.closePath(); ctx.fillStyle = cor; ctx.fill(); ctx.strokeStyle = cor; ctx.lineWidth = 0.4 / s; ctx.stroke(); };
  const ret = (x, y, w, h, cor) => { ctx.fillStyle = cor; ctx.fillRect(x, -y - h, w, h); };
  const luz = t.tomLuz(1);
  ctx.save(); ctx.translate(q.xPenhasco, q.yPenhasco); ctx.scale(s, s);

  // Pilares: cada aresta desce em ziguezague; as faces alternam entre o canal e quem olha.
  const xs = [0]; while (xs[xs.length - 1] < larg) xs.push(xs[xs.length - 1] + entre(6, 15, fixo(xs.length * 5 + 3)) * (xs.length % 2 ? 0.7 : 1.15));
  const NV = 5, aresta = xs.map((x, i) => { const p = [], h = altura(x); for (let j = 0; j <= NV; j++) { const u = j / NV; p.push([x + (i ? (fixo(i * 11 + j) - 0.5) * 7 * (1 - u * 0.3) - (1 - u) * 5 * (i % 2 ? 1 : 0.2) : (1 - u) * 0 + (j ? PERFIL[1][0] * u * 0.4 : 0)), h * u]); } return p; });
  // Silhueta de fundo
  const sil = [[-2, 0]]; for (const [x, y] of PERFIL) if (x < larg + 30) sil.push([x, y]); sil.push([larg + 30, altura(larg)], [larg + 30, 0]); pol(sil, t.face('#c98662', -0.2, 0.1, -0.9, longe));
  for (let i = 0; i < xs.length - 1; i++) {
    const a = aresta[i], b = aresta[i + 1], canal = i % 2 === 0;
    for (let j = 0; j < NV; j++) {
      const v = fixo(i * 13 + j * 7), nx = canal ? -0.82 : 0.42, tinta = v > 0.72 ? '#dc9d72' : v > 0.3 ? '#cf8c66' : '#bd7a5c';
      let topoA = a[j + 1], topoB = b[j + 1]; if (j === NV - 1) { topoA = [topoA[0], altura(topoA[0])]; topoB = [topoB[0], altura(topoB[0])]; }
      pol([a[j], b[j], topoB, topoA], t.face(tinta, nx, 0.12 + v * 0.16, canal ? -0.5 : -0.86, longe));
    }
    // Sombra recortada sob a saliência
    if (i % 3 === 1) { const j = 2 + (i % 2), p = a[j], r = b[j]; pol([p, r, [r[0] - 1, r[1] - 7], [p[0] + (r[0] - p[0]) * 0.4, p[1] - 4]], t.tom('#8d5757', 0.06, longe)); }
  }
  // Pedras na água
  for (const [x, w, h] of [[-6, 7, 3.4], [4, 11, 5.4], [18, 13, 4.2], [-13, 4.4, 1.8], [40, 14, 5], [66, 12, 4]]) { pol([[x - w / 2, 0], [x - w * 0.3, h * 0.8], [x + w * 0.05, h], [x + w * 0.34, h * 0.6], [x + w / 2, 0]], t.face('#b77a60', 0.3, 0.3, -0.8, longe)); pol([[x - w / 2, 0], [x - w * 0.3, h * 0.8], [x + w * 0.05, h], [x - w * 0.06, 0]], t.face('#c98a68', -0.75, 0.4, -0.5, longe)); }

  // Mata no alto
  const copa = (x, y, a) => { ctx.fillStyle = t.tom('#2c5e4b', 0.18, longe); ctx.beginPath(); ctx.ellipse(x, -y, a, a * 0.56, 0, 0, TAU); ctx.fill(); ctx.fillStyle = t.tom('#4c8a5a', 0.85, longe); ctx.beginPath(); ctx.ellipse(x + t.dir[0] * a * 0.2, -y - a * 0.16, a * 0.74, a * 0.36, 0, 0, TAU); ctx.fill(); };
  ctx.fillStyle = t.tom('#3f7a56', 0.7, longe); ctx.beginPath(); ctx.moveTo(18, -60);
  for (let x = 18; x < larg + 12; x += 6) ctx.lineTo(x, -altura(x) - 1.2 - fixo(x | 0) * 1.4);
  for (let x = larg + 12, i = 0; x > 18; x -= 9, i++) ctx.lineTo(x, -altura(x) + 2 + fixo(i + 40) * 6); ctx.closePath(); ctx.fill();
  for (let x = 76, i = 0; x < larg; x += entre(9, 19, fixo(i + 7)), i++) { // pinheiros de copa larga
    if (obras.has('radar') && x > 66 && x < 86) continue;
    const y = altura(x), a = entre(7, 11.5, fixo(i + 21)), h = entre(9, 17, fixo(i + 33)); ctx.strokeStyle = t.tom('#6b4140', 0.3, longe); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x, -y + 1); ctx.quadraticCurveTo(x + 1, -y - h * 0.6, x - 2, -y - h); ctx.stroke(); copa(x - 2, y + h + 2, a);
  }

  // Trilha até a água
  ctx.strokeStyle = t.tom('#f4dcb8', 0.8, longe); ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.beginPath(); [[44, 66], [33, 53], [50, 41], [36, 28], [54, 15], [47, 3]].forEach(([x, y], i) => (i ? ctx.lineTo(x, -y) : ctx.moveTo(x, -y))); ctx.stroke();

  // Casa do faroleiro
  const cx = 47; ret(cx, 66, 15, 8, t.face('#fff6e6', 0, 0, -1, longe)); pol([[cx, 66], [cx - 3, 67], [cx - 3, 74.4], [cx, 74]], t.face('#fff6e6', -1, 0, -0.1, longe));
  pol([[cx - 3.6, 74], [cx + 15.8, 73.6], [cx + 13, 79], [cx, 79]], t.face('#c9573f', 0, 0.9, -0.4, longe)); ret(cx + 10, 78, 2, 4, t.face('#e39a74', 0, 0, -1, longe));
  for (const w of [2.4, 9.6]) ret(cx + w, 69, 2.4, 3, t.janelas > 0.12 ? luz : t.tom('#5a5674', 0.35, longe)); ret(cx + 6, 66, 2, 4.6, t.tom('#6b3d92', 0.5, longe));

  farol(ctx, t, longe, luz);

  if (obras.has('radar')) { // torre treliçada; a antena gira no laço
    const x = 76, y = altura(76) - 1; ctx.strokeStyle = t.tom('#e2674a', 0.6, longe); ctx.lineWidth = 0.95; ctx.beginPath(); ctx.moveTo(x - 4, -y); ctx.lineTo(x - 1.2, -y - 21); ctx.moveTo(x + 4, -y); ctx.lineTo(x + 1.2, -y - 21); for (let i = 0; i < 5; i++) { const a = 4 - i * 0.56, b = 4 - (i + 1) * 0.56, sg = i % 2 ? 1 : -1; ctx.moveTo(x + sg * a, -y - i * 4.2); ctx.lineTo(x - sg * b, -y - (i + 1) * 4.2); } ctx.stroke(); ret(x - 2.6, y + 21, 5.2, 1.6, t.tom('#4a3450', 0.4, longe));
  }
  if (obras.has('bateria')) {
    const x = 62, y = 36; pol([[x - 4, y], [x + 30, y], [x + 28, y + 11], [x, y + 12]], t.face('#b9a99c', 0, 0.05, -1, longe)); pol([[x - 4, y], [x - 9, y + 1], [x - 5, y + 11], [x, y + 12]], t.face('#b9a99c', -1, 0.05, -0.1, longe)); pol([[x - 5.6, y + 11], [x + 29, y + 10.4], [x + 26, y + 14], [x + 1, y + 14.6]], t.face('#d9cbb8', 0, 1, 0, longe));
    ctx.strokeStyle = t.tom('#3f3648', 0.45, longe); ctx.lineWidth = 1.9; ctx.lineCap = 'round'; for (const g of [4, 15]) { ret(x + g - 1.6, y + 4, 6.5, 3.6, t.tom('#3a2a40', 0.1, longe)); ctx.beginPath(); ctx.moveTo(x + g + 2, -y - 6); ctx.lineTo(x + g - 10.5, -y - 8.6); ctx.stroke(); }
  }
  ctx.restore();
}

function farol(ctx, t, longe, luz) {
  const { x, base, alto } = FAROL, r0 = 5.3, r1 = 3.5, N = 6;
  const faixa = (u0, u1, tinta) => { for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + (i * Math.PI) / N, b = a + Math.PI / N, m = (a + b) / 2, r = (u) => entre(r0, r1, u), c = t.tom(tinta, Math.round(t.incide(Math.sin(m), 0.05, -Math.cos(m)) * 6) / 6, longe); ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * r(u0), -base - alto * u0); ctx.lineTo(x + Math.sin(b) * r(u0) + 0.08, -base - alto * u0); ctx.lineTo(x + Math.sin(b) * r(u1) + 0.08, -base - alto * u1); ctx.lineTo(x + Math.sin(a) * r(u1), -base - alto * u1); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); } };
  ctx.fillStyle = t.face('#cdb491', 0, 0.3, -0.9, longe); ctx.fillRect(x - 7, -base - 2.4, 14, 3);
  faixa(0.04, 0.8, '#fff8ea'); faixa(0.2, 0.37, '#c9435a'); faixa(0.54, 0.7, '#c9435a');
  ctx.fillStyle = t.janelas > 0.2 ? luz : t.tom('#5a5674', 0.3, longe); ctx.fillRect(x - 0.7, -base - alto * 0.47, 1.4, 2.6); ctx.fillRect(x - 0.7, -base - alto * 0.14, 1.4, 2.6);
  const y = base + alto * 0.8; ctx.fillStyle = t.tom('#4a3450', 0.4, longe); ctx.fillRect(x - 5.4, -y - 1.1, 10.8, 1.3); ctx.fillStyle = luzDaLanterna(t, luz); ctx.fillRect(x - 2.7, -y - 6.6, 5.4, 5.6);
  ctx.strokeStyle = t.tom('#4a3450', 0.4, longe); ctx.lineWidth = 0.45; ctx.beginPath(); for (const d of [-2.7, 0, 2.7]) { ctx.moveTo(x + d, -y - 1); ctx.lineTo(x + d, -y - 6.6); } for (const d of [-5.2, -3.9, 3.9, 5.2]) { ctx.moveTo(x + d, -y - 1); ctx.lineTo(x + d, -y - 3.2); } ctx.moveTo(x - 5.3, -y - 3.2); ctx.lineTo(x + 5.3, -y - 3.2); ctx.stroke();
  ctx.fillStyle = t.face('#c9435a', 0, 0.5, -0.8, longe); ctx.beginPath(); ctx.moveTo(x - 3.7, -y - 6.5); ctx.quadraticCurveTo(x - 2.8, -y - 10.4, x, -y - 11.6); ctx.quadraticCurveTo(x + 2.8, -y - 10.4, x + 3.7, -y - 6.5); ctx.fill(); ctx.fillRect(x - 0.3, -y - 14, 0.6, 3);
}
const luzDaLanterna = (t, luz) => (t.janelas > 0.1 || t.clima !== 'limpo' ? luz : t.tom('#a8d4d0', 0.8));

export const lanterna = (q) => ({ x: q.xPenhasco + FAROL.x * q.sPenhasco, y: q.yPenhasco - (FAROL.base + FAROL.alto * 0.8 + 3.8) * q.sPenhasco });
export const topoDoRadar = (q) => ({ x: q.xPenhasco + 76 * q.sPenhasco, y: q.yPenhasco - (altura(76) + 22.4) * q.sPenhasco });

/** Facho: dois braços opostos girando num plano; ao apontar para nós, a lanterna estoura. */
export function pintarFacho(ctx, q, t, tempo, forca) {
  if (forca <= 0.02) return;
  const p = lanterna(q), a = tempo * 0.62, comp = Math.max(q.W * 0.55, q.F.w * 0.85), nev = t.clima === 'nevoa' || t.clima === 'chuva' ? 1.35 : 1;
  for (const m of [0, Math.PI]) {
    const c = Math.cos(a + m), s = Math.sin(a + m), abre = entre(0.05, 0.11, limitar(0.5 - s * 0.5)), x1 = p.x + c * comp, d = -s * comp * 0.11, w = Math.abs(c) * comp * abre + comp * 0.03 * limitar(-s);
    for (const [k, f] of [[1, 0.09], [0.55, 0.1]]) { ctx.fillStyle = css('#ffe9b8', f * forca * nev * degrau(0, 0.22, Math.abs(c))); ctx.beginPath(); ctx.moveTo(p.x, p.y - 1); ctx.lineTo(x1, p.y + d - w * k); ctx.lineTo(x1, p.y + d + w * k); ctx.lineTo(p.x, p.y + 1); ctx.closePath(); ctx.fill(); }
  }
  const frente = Math.max(0, Math.abs(Math.sin(a))) ** 14, r = q.sPenhasco * (4.5 + 7 * frente);
  ctx.fillStyle = css('#ffe9b8', 0.2 * forca); ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.7, 0, TAU); ctx.fill(); ctx.fillStyle = css('#fff6d8', 0.55 * forca); ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.62, 0, TAU); ctx.fill();
}
