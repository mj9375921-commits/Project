// Vigia: casario em encosta, cais, igreja com relógio e as obras que o jogador constrói.
// Unidades do mundo na distância da cidade; origem na ponta do cais, rente à água; altura positiva para cima.
import { sorteador, entre, limitar, degrau, fixo, TAU } from './util.js';
import { css, mistura } from './cor.js';
import { palavra, larguraPalavra } from './letras.js';

const PAREDES = ['#fbe9cf', '#fff6e6', '#f3cf92', '#f2b79c', '#e39a74', '#fbe9cf', '#f7dcc0', '#d9e0d4', '#f6e3b6'];
const TELHADOS = ['#c9573f', '#b54a3c', '#d46a48', '#c25a45'];
const MATO = '#3f7a56', MATO2 = '#2c5e4b', CIPRESTE = '#1f4d43', PEDRA = '#cdb491';

export const morro = (d) => 6 + 114 * degrau(16, 128, d) + 54 * degrau(125, 340, d);
const beira = (y) => { let a = 0, b = 420; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (morro(m) < y) a = m; else b = m; } return b; };

export function pintarCidade(ctx, q, t, mundo) {
  const s = q.sCidade, obras = mundo.obras, H = q.Hc, vx = (q.cx - q.xCidade) / s, vy = q.Hc; // ponto de fuga
  const larg = q.xCidade / s + 24, det = s, r = sorteador(2121);
  const lit = limitar(t.janelas * entre(0.35, 1.12, degrau(8, 45, mundo.povo)));
  const longe = 0.05 + t.bruma * 0.32;
  const F = (c, x = 0) => t.face(c, 0, 0.05, -1, longe + x), L = (c, x = 0) => t.face(c, 1, 0.02, -0.12, longe + x), T = (c, x = 0) => t.face(c, 0, 0.94, -0.34, longe + x);
  const luz = t.tomLuz(1), vidro = t.tom('#5a5674', 0.35, longe);
  const D = (x, y, k = 0.075) => [x + (vx - x) * k, y + (vy - y) * k];
  const pol = (pts, cor) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, -y) : ctx.moveTo(x, -y))); ctx.closePath(); ctx.fillStyle = cor; ctx.fill(); ctx.strokeStyle = cor; ctx.lineWidth = 0.35 / s * 1.2; ctx.stroke(); };
  const ret = (x, y, w, h, cor) => { ctx.fillStyle = cor; ctx.fillRect(x, -y - h, w, h); };
  const janela = (x, y, w, h, i) => ret(x, y, w, h, fixo(i) < lit ? luz : vidro);

  // Caixa de casa: frente, lado do canal e cobertura.
  function caixa(x, w, y, h, cor, { teto = null, fundoK = 0.075, telha = 3.2, x2 = 0 } = {}) {
    const [bx, by] = D(x + w, y, fundoK), [cx, cy] = D(x + w, y + h, fundoK), [dx, dy] = D(x, y + h, fundoK);
    if (y + h < H) pol([[x, y + h], [x + w, y + h], [cx, cy], [dx, dy]], T(teto ?? '#efdcc0', x2));
    pol([[x + w, y], [bx, by], [cx, cy], [x + w, y + h]], L(cor, x2));
    pol([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], F(cor, x2));
    if (teto) { // água do telhado voltada para nós
      const [ex, ey] = D(x, y + h, fundoK * 0.5), [fx, fy] = D(x + w, y + h, fundoK * 0.5);
      pol([[x - 0.5, y + h - 0.2], [x + w + 0.5, y + h - 0.2], [fx, fy + telha], [ex + 0.6, ey + telha]], T(teto, x2));
      pol([[x + w + 0.5, y + h - 0.2], [cx + 0.4, cy - 0.2], [fx, fy + telha]], L(teto, x2));
    } else if (y + h >= H) ret(x, y + h - 0.7, w, 0.7, T('#fff6e6', x2));
  }
  function casa(x, w, y, h, i) {
    const cor = PAREDES[Math.floor(fixo(i * 17) * PAREDES.length)], tipo = fixo(i * 23), xx = y * 0.0009;
    caixa(x, w, y, h, cor, { teto: tipo < 0.62 ? TELHADOS[i % 4] : null, x2: xx });
    if (det > 0.7) {
      const col = Math.max(1, Math.round(w / 4.6)), and = Math.max(1, Math.floor((h - 2) / 5.4));
      for (let a = 0; a < and; a++) for (let c = 0; c < col; c++) {
        if (fixo(i * 31 + a * 7 + c * 3) < 0.2) continue;
        const wx = x + (w * (c + 0.5)) / col - 0.85, wy = y + h - 4.6 - a * 5.4;
        janela(wx, wy, 1.7, 2.7, i * 71 + a * 13 + c * 5);
        if (det > 2 && fixo(i + a * 3) < 0.5) { ret(wx - 0.9, wy, 0.75, 2.7, F(i % 2 ? '#3f7f86' : '#7c9a5c', xx)); ret(wx + 1.85, wy, 0.75, 2.7, F(i % 2 ? '#3f7f86' : '#7c9a5c', xx)); }
      }
      // janelas da face lateral, em perspectiva
      for (let a = 0; a < and; a++) if (fixo(i * 41 + a) < 0.6) { const [px, py] = D(x + w, y + h - 4.6 - a * 5.4, 0.033), [ox, oy] = D(x + w, y + h - 4.6 - a * 5.4, 0.05); pol([[px, py], [ox, oy], [ox, oy + 2.6], [px, py + 2.6]], fixo(i * 43 + a) < lit ? luz : t.tom('#4a4666', 0.2, longe)); }
    }
  }
  const cipreste = (x, y, h) => { const w = h * 0.2; ctx.beginPath(); ctx.moveTo(x, -y - h); ctx.bezierCurveTo(x + w * 1.1, -y - h * 0.5, x + w, -y - h * 0.1, x, -y); ctx.bezierCurveTo(x - w, -y - h * 0.1, x - w * 1.1, -y - h * 0.5, x, -y - h); ctx.fillStyle = t.tom(CIPRESTE, 0.25, longe); ctx.fill(); ctx.beginPath(); const k = t.dir[0] > 0 ? 1 : -1; ctx.moveTo(x, -y - h); ctx.bezierCurveTo(x + k * w * 1.1, -y - h * 0.5, x + k * w, -y - h * 0.1, x, -y); ctx.fillStyle = t.tom(MATO2, 0.75, longe); ctx.fill(); };
  const copa = (x, y, a) => { ctx.fillStyle = t.tom(MATO2, 0.2, longe); ctx.beginPath(); ctx.ellipse(x, -y - a * 0.5, a, a * 0.62, 0, 0, TAU); ctx.fill(); ctx.fillStyle = t.tom(MATO, 0.8, longe); ctx.beginPath(); ctx.ellipse(x + t.dir[0] * a * 0.22, -y - a * 0.68, a * 0.72, a * 0.4, 0, 0, TAU); ctx.fill(); };

  ctx.save(); ctx.translate(q.xCidade, q.yCidade); ctx.scale(s, s); ctx.lineJoin = 'round';

  // Corpo do morro
  ctx.beginPath(); ctx.moveTo(-larg - 6, 0);
  for (let d = larg + 6; d >= 8; d -= 4) ctx.lineTo(-d, -morro(d) + 1.5);
  ctx.lineTo(-8, 0); ctx.closePath(); ctx.fillStyle = t.tom(MATO, 0.45, longe); ctx.fill();

  const itens = [];
  for (let y = 172, fila = 0; y >= 17; y -= 11.6, fila++) {
    let d = beira(y) + 1.5 + 3 * r(), i = 0;
    while (d < larg + 8) {
      const w = entre(8.5, 15.5, r()), h = entre(11.5, 19.5, r()), k = r(), sem = fila * 61 + i * 7 + 11;
      if (k < 0.12) { const x = -d - 3.4, a = entre(12, 19, r()), yy = y; itens.push([yy, () => { cipreste(x, yy - 3, a); if (k < 0.07) cipreste(x - 3.6, yy - 3, a * 0.76); }]); d += 7; }
      else if (k < 0.18) { const x = -d - 5, yy = y; itens.push([yy, () => copa(x, yy, 6)]); d += 10; }
      else { const x = -d - w, yy = y + (r() - 0.5) * 3; itens.push([yy, () => casa(x, w, yy - 4, h + 4, sem)]); d += w + (k > 0.9 ? 2.2 : 0.25); }
      i++;
    }
  }
  // Escadaria em ziguezague
  itens.push([31, () => { const p = [[-34, 9], [-62, 27], [-53, 33], [-78, 55], [-72, 62], [-95, 84]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c, d] = p[i + 1]; pol([[a, b], [a + 3.6, b], [c + 3.6, d], [c, d]], F('#f4e3c4')); if (det > 1.6) { ctx.beginPath(); for (let j = 1; j < 9; j++) { const u = j / 9; ctx.moveTo(entre(a, c, u), -entre(b, d, u)); ctx.lineTo(entre(a, c, u) + 3.6, -entre(b, d, u)); } ctx.strokeStyle = t.tom('#8c6f78', 0.3, longe); ctx.lineWidth = 0.35; ctx.stroke(); } } }]);
  itens.push([84, igreja], [168, palacio]);
  if (obras.has('arquivo')) itens.push([56, arquivo]);
  if (obras.has('hospital')) itens.push([40, hospital]);
  if (obras.has('escola')) itens.push([26, escola]);
  if (obras.has('escuta')) itens.push([66, escuta]);
  itens.sort((a, b) => b[0] - a[0]);
  for (const it of itens) it[1]();
  if (det > 0.9) varais();
  if (mundo.povo < 34) protestos();
  cais();
  ctx.restore();

  function igreja() {
    const x = -104, y = 82, cor = '#fff3dd';
    caixa(x, 19, y, 14, cor, { teto: TELHADOS[0], telha: 5.5 });
    ret(x + 8, y, 3, 5.4, t.tom('#6b3f3a', 0.3, longe)); ctx.beginPath(); ctx.arc(x + 9.5, -y - 10, 1.9, 0, TAU); ctx.fillStyle = t.noturno > 0.4 || lit > 0.3 ? luz : vidro; ctx.fill();
    caixa(x + 20, 7.6, y - 4, 35, cor, { x2: 0 });
    const tx = x + 23.8;
    ctx.fillStyle = t.tom('#4a3450', 0.2, longe); ctx.beginPath(); ctx.arc(tx, -y - 25.4, 1.7, Math.PI, 0); ctx.rect(tx - 1.7, -y - 25.4, 3.4, 3.4); ctx.fill();
    // Relógio: acompanha a hora do turno.
    ctx.fillStyle = t.noturno > 0.4 || t.janelas > 0.45 ? luz : F('#fffaf0'); ctx.beginPath(); ctx.arc(tx, -y - 16.4, 2.7, 0, TAU); ctx.fill();
    const ang = mundo.hora * TAU * 0.8 + 0.6; ctx.strokeStyle = t.tom('#2a1730', 0.2); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(tx + Math.sin(ang) * 2, -y - 16.4 - Math.cos(ang) * 2); ctx.lineTo(tx, -y - 16.4); ctx.lineTo(tx + Math.sin(ang * 12) * 1.4, -y - 16.4 - Math.cos(ang * 12) * 1.4); ctx.stroke();
    // Cúpula de cobre
    ctx.fillStyle = t.tom('#4f9a8c', 0.25, longe); ctx.beginPath(); ctx.moveTo(tx - 4.2, -y - 31); ctx.bezierCurveTo(tx - 4.2, -y - 37, tx - 1, -y - 38, tx, -y - 42.5); ctx.bezierCurveTo(tx + 1, -y - 38, tx + 4.2, -y - 37, tx + 4.2, -y - 31); ctx.fill();
    const k = t.dir[0] > 0 ? 1 : -1; ctx.fillStyle = t.tom('#7cc2b0', 0.85, longe); ctx.beginPath(); ctx.moveTo(tx, -y - 31); ctx.lineTo(tx + k * 4.2, -y - 31); ctx.bezierCurveTo(tx + k * 4.2, -y - 37, tx + k, -y - 38, tx, -y - 42.5); ctx.fill();
  }
  function palacio() {
    const x = -300, y = 146;
    caixa(x, 64, y, 20, '#fff0d8', { teto: null }); for (let i = 0; i < 9; i++) janela(x + 3.5 + i * 7, y + 6, 2.8, 8, 900 + i);
    caixa(x + 22, 20, y + 20, 8, '#fff6e6'); ctx.fillStyle = t.tom('#4f9a8c', 0.3, longe); ctx.beginPath(); ctx.ellipse(x + 32, -y - 28, 10, 12, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = t.tom('#7cc2b0', 0.85, longe); ctx.beginPath(); const k = t.dir[0] > 0 ? 1 : -1; ctx.ellipse(x + 32 + k * 3.4, -y - 28, 6.4, 11.4, 0, Math.PI, 0); ctx.fill(); ret(x + 31.5, y + 39, 1, 9, F('#e8c79a'));
  }
  function arquivo() {
    const x = -110, y = 54; caixa(x, 24, y, 12, '#fff6e6'); pol([[x - 1, y + 12], [x + 25, y + 12], [x + 12, y + 18]], F('#f3dcb4'));
    ret(x + 1, y + 1, 22, 9.6, t.janelas > 0.1 || t.noturno ? luz : t.tom('#8a6a58', 0.4, longe)); for (let i = 0; i < 6; i++) ret(x + 0.6 + i * 4.2, y, 1.8, 11.6, F('#fff6e6')); ret(x - 1.6, y - 1, 27, 1.4, T('#fff6e6'));
  }
  function hospital() {
    const x = -88, y = 38; caixa(x, 23, y, 17, '#fffaf0'); for (let a = 0; a < 2; a++) for (let c = 0; c < 6; c++) if (c !== 2 && c !== 3) janela(x + 1.8 + c * 3.5, y + 3 + a * 6.4, 1.9, 3.4, 700 + a * 9 + c * 4);
    ret(x + 8, y + 5.4, 7, 7, t.tom('#b83b5e', 0.8, longe)); ret(x + 10.6, y + 6.4, 1.8, 5, F('#fffaf0')); ret(x + 9, y + 8, 5, 1.8, F('#fffaf0')); ret(x + 9.8, y, 3.4, 4, t.tomLuz(1));
  }
  function escola() {
    const x = -62, y = 24; caixa(x, 20, y, 10.5, '#f6d27e', { teto: '#2f7f86', telha: 4 }); for (let c = 0; c < 4; c++) janela(x + 1.8 + c * 4.7, y + 3.4, 2.7, 4, 740 + c);
    ret(x + 16, y + 11, 0.7, 13, F('#e8c79a')); bandeirolas(x + 16.4, y + 23, x + 0.6, y + 14, 8); bandeirolas(x + 16.4, y + 23, x + 27, y + 11, 6);
  }
  function escuta() {
    const x = -70, y = 74; caixa(x - 5, 11, y - 10, 14, '#e9dccb');
    ctx.save(); ctx.translate(x, -y - 11.5); ctx.rotate(-0.62); ctx.fillStyle = t.tom('#fbf3e6', 0.3, longe); ctx.beginPath(); ctx.ellipse(0, 0, 8.2, 3.9, 0, 0, TAU); ctx.fill(); ctx.fillStyle = t.tom('#fffaf0', 0.95, longe); ctx.beginPath(); ctx.ellipse(0, -0.8, 7.6, 3, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = t.tom('#6a4c68', 0.3, longe); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-5, -1.6); ctx.lineTo(0, -8); ctx.lineTo(5, -1.6); ctx.stroke(); ctx.restore(); ret(x - 0.8, y + 4, 1.6, 6, F('#6a4c68'));
  }
  function varais() {
    const cores = ['#fff6e6', '#e2674a', '#5cb0c4', '#f7c65c', '#fff6e6', '#8fbf7f'];
    for (const [x0, y0, x1, y1] of [[-48, 33, -36, 31], [-76, 58, -63, 60], [-92, 46, -80, 44]]) {
      ctx.strokeStyle = t.tom('#fff6e6', 0.7, longe); ctx.lineWidth = 0.22; ctx.beginPath(); ctx.moveTo(x0, -y0); ctx.quadraticCurveTo((x0 + x1) / 2, -(y0 + y1) / 2 + 1.6, x1, -y1); ctx.stroke();
      for (let i = 0; i < 5; i++) { const u = (i + 0.7) / 5.6, x = entre(x0, x1, u); ret(x, entre(y0, y1, u) - 3.4 - 1.2 * Math.sin(Math.PI * u), 1.7, 2.4, F(cores[(i + (x0 | 0) * -1) % 6])); }
    }
  }
  function bandeirolas(x0, y0, x1, y1, n) {
    const cores = ['#ff7a5c', '#ffd37d', '#5cc2ea', '#fff3e2', '#8fd184', '#cfa2f0'], P = (u) => [entre(x0, x1, u), entre(y0, y1, u) - 3 * Math.sin(Math.PI * u) * Math.min(1, Math.abs(x1 - x0) / 20)];
    ctx.strokeStyle = t.tom('#fff6e6', 0.6, longe); ctx.lineWidth = 0.22; ctx.beginPath(); for (let i = 0; i <= 10; i++) { const [x, y] = P(i / 10); i ? ctx.lineTo(x, -y) : ctx.moveTo(x, -y); } ctx.stroke();
    for (let i = 0; i < n; i++) { const [x, y] = P((i + 0.5) / n); pol([[x - 0.9, y], [x + 0.9, y], [x + 0.9, y - 2.5], [x, y - 1.7], [x - 0.9, y - 2.5]], t.tom(cores[i % 6], Math.max(0.5, t.incide(0, 0, -1)), longe * 0.6)); }
  }
  function protestos() {
    for (const [txt, x, y, h, cor] of [['BASTA', -58, 45, 5.2, '#fff6e6'], ['PÃO', -86, 72, 5, '#ffd37d'], ['PÃO', -33, 26, 4.2, '#fff6e6']]) {
      const w = larguraPalavra(txt, h) + 3; ctx.save(); ctx.translate(x, -y); ctx.rotate(-0.05); ret(0, 0, w, h + 2.6, t.tom(cor, Math.max(0.55, t.incide(0, 0, -1)), longe * 0.5)); palavra(ctx, txt, 1.5, -1.3, h, t.tom('#a5233a', 0.7), 0.19); ctx.restore();
    }
  }
  function cais() {
    const topo = 6.4;
    pol([[-larg - 6, topo], [0, topo], D(0, topo, 0.12), [-larg - 6, topo + 5]], T('#f0dcb8'));
    pol([[0, 0], D(0, 0, 0.12), D(0, topo, 0.12), [0, topo]], L(PEDRA)); pol([[-larg - 6, 0], [0, 0], [0, topo], [-larg - 6, topo]], F(PEDRA));
    ret(-larg - 6, topo - 1, larg + 6, 1, T('#fff0d2'));
    for (let x = -10, i = 0; x > -larg; x -= 13, i++) { ctx.fillStyle = t.tom('#5a4058', 0.1, longe); ctx.beginPath(); ctx.arc(x, -2.6, 2.9, Math.PI, 0); ctx.rect(x - 2.9, -2.6, 5.8, 2.6); ctx.fill(); }
    const y = topo + 0.6;
    // Sobrados do porto
    for (let d = 100, i = 0; d < larg + 10; i++) { const w = 9 + 4 * fixo(i + 5), h = 15 + 7 * fixo(i + 8); casa(-d - w, w, y, h, 500 + i); d += w + 0.2; }
    armazem(-73, 25, 12.5, '#e7b98a', 0); if (obras.has('armazem2')) armazem(-100, 26, 14.5, '#d98f6a', 1); else { casa(-86, 11, y, 17, 611); casa(-98.4, 12, y, 14, 612); }
    if (obras.has('refeitorio')) { caixa(-31, 10.5, y, 7.4, '#fff0d8', { teto: '#e2674a', telha: 2.6 }); for (let i = 0; i < 5; i++) pol([[-31 + i * 2.1, y + 4.8], [-28.9 + i * 2.1, y + 4.8], [-28.7 + i * 2.2, y + 2.9], [-31.2 + i * 2.2, y + 2.9]], t.tom(i % 2 ? '#fff6e6' : '#b83b5e', 0.75, longe)); ret(-30, y + 0.2, 8, 2.5, luz); ret(-23, y + 8, 1.6, 5, F('#b54a3c')); }
    guindaste(-12, y, '#e2674a', 1); guindaste(-39, y, '#7b4a80', -1);
    if (obras.has('linha_direta')) { for (const x of [-19, -47, -76]) { ret(x, y, 0.8, 21, t.tom('#5b3a48', 0.35, longe)); ret(x - 2.4, y + 18, 5.6, 0.7, t.tom('#5b3a48', 0.35, longe)); } ctx.strokeStyle = t.tom('#2a1730', 0.2, longe); ctx.lineWidth = 0.3; ctx.beginPath(); for (const dx of [-2, 2.8]) { ctx.moveTo(-larg, -y - 27); ctx.quadraticCurveTo(-92, -y - 20, -76 + dx, -y - 18.4); ctx.quadraticCurveTo(-61, -y - 14, -47 + dx, -y - 18.4); ctx.quadraticCurveTo(-33, -y - 14, -19 + dx, -y - 18.4); } ctx.stroke(); }
    if (obras.has('holofotes')) for (const x of [-4, -44]) { ret(x, y, 0.9, 25, t.tom('#4a3450', 0.4, longe)); ret(x - 2.6, y + 23.6, 6, 3.2, t.tom('#4a3450', 0.4, longe)); for (let i = 0; i < 3; i++) { ctx.fillStyle = css(mistura('#fff6d8', '#ffffff', 0.4)); ctx.beginPath(); ctx.arc(x - 1.4 + i * 1.9, -y - 25.2, 0.95, 0, TAU); ctx.fill(); } }
    for (const x of [-7.5, -26, -56, -84, -112]) { ret(x, y, 0.5, 6, t.tom('#4a3450', 0.3, longe)); ctx.fillStyle = t.janelas > 0.15 ? luz : F('#fff6e6'); ctx.beginPath(); ctx.arc(x + 0.25, -y - 6.6, 0.95, 0, TAU); ctx.fill(); }
    // Gente
    const n = Math.round(entre(3, 46, degrau(25, 92, mundo.povo))), roupa = ['#e2674a', '#fff3e2', '#2f7f86', '#f7c65c', '#6b3d92', '#b83b5e'];
    for (let i = 0; i < n; i++) { const x = -2 - fixo(i * 3 + 7) * Math.min(larg, 108), a = 2.7 + fixo(i) * 0.6; ret(x, topo + 0.1 + fixo(i + 2) * 1.6, 1.05, a, F(roupa[i % 6])); ctx.fillStyle = F('#c98a68'); ctx.beginPath(); ctx.arc(x + 0.5, -topo - 0.4 - fixo(i + 2) * 1.6 - a, 0.62, 0, TAU); ctx.fill(); }
    if (mundo.povo >= 66) { bandeirolas(-7, y + 15, -27, y + 13, 9); bandeirolas(-27, y + 13, -57, y + 17, 13); bandeirolas(-57, y + 17, -84, y + 16, 12); if (mundo.povo >= 82) { bandeirolas(-40, 36, -72, 44, 13); bandeirolas(-72, 44, -98, 66, 12); } }
  }
  function armazem(x, w, h, cor, arco) {
    const y = 7; caixa(x, w, y, h, cor, { teto: null });
    if (arco) { ctx.fillStyle = T('#c7604a'); ctx.beginPath(); ctx.ellipse(x + w / 2, -y - h, w / 2 + 0.6, 5.4, 0, Math.PI, 0); ctx.fill(); } else for (let i = 0; i < 4; i++) { const a = x + (i * w) / 4; pol([[a, y + h - 0.2], [a + w / 4, y + h - 0.2], [a + w / 4, y + h + 4]], T('#b5553f')); }
    for (let i = 0; i < 3; i++) { ret(x + 2 + (i * (w - 1)) / 3, y, 5, 7, t.tom('#7a4a44', 0.3, longe)); ret(x + 2 + (i * (w - 1)) / 3, y + 8.6, 5, 1.3, fixo(i + 60 + arco) < lit + 0.1 ? luz : vidro); }
  }
  function guindaste(x, y, cor, lado) {
    const c = F(cor), c2 = t.tom(cor, 0.15, longe); ctx.lineCap = 'round';
    pol([[x - 4, y], [x - 2.8, y], [x - 1.4, y + 13], [x - 2.6, y + 13]], c2); pol([[x + 4, y], [x + 2.8, y], [x + 1.4, y + 13], [x + 2.6, y + 13]], c); ret(x - 3.4, y + 5.6, 6.8, 1, c);
    ret(x - 3, y + 13, 6.4, 5.4, c); ret(x + 0.6, y + 14.6, 2, 2.2, luz);
    ctx.strokeStyle = c; ctx.lineWidth = 1.25; ctx.beginPath(); ctx.moveTo(x, -y - 17.6); ctx.lineTo(x + lado * 15, -y - 33); ctx.stroke();
    ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(x - lado * 3, -y - 18.4); ctx.lineTo(x - lado * 1, -y - 26); ctx.lineTo(x + lado * 15, -y - 33); ctx.lineTo(x + lado * 15, -y - 19); ctx.stroke(); ret(x + lado * 15 - 1.6, y + 15.8, 3.2, 3.2, F('#f0c072'));
  }
}
