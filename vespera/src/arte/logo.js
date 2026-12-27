// Logotipo de VÉSPERA. Letras em curvas, extraídas da Limelight (licença OFL, em src/estilo/fontes), para não depender do carregamento da fonte.
const LETRA = {
  V: 'M47.4 -57Q49.1 -57 49.1 -55.3Q49.1 -54.4 48.5 -53.3Q48 -52.2 47.7 -51.4L26 2.2L-0.4 -56.6H21.5L34.2 -26.7L43.1 -49Q44.6 -52.6 45 -54.2Q45.4 -55.8 46 -56.4Q46.5 -57 47.4 -57Z',
  E: 'M42.2 -3.4Q44.2 -3.4 44.2 -1.8Q44.2 -1.1 43.3 -0.6Q42.4 -0 40.3 -0H6.4V-56.6Q22.2 -56.6 37.9 -56.6L41.2 -56.7Q44.2 -56.7 44.2 -55Q44.2 -54.3 43.7 -53.7Q43.2 -53.1 42.6 -53.1Q41.5 -53.1 40.4 -53.4Q38.6 -53.7 35.6 -53.7H26.8V-41.5H34.1Q34.1 -41.5 39 -41.7Q39.9 -41.7 40.5 -41.3Q41.1 -40.9 41.1 -40.1Q41.1 -38.4 38.9 -38.4L37.2 -38.5Q35.8 -38.6 35 -38.6H26.8V-2.9H35.6Q38.6 -2.9 39.8 -3.2Q41.3 -3.4 42.2 -3.4Z',
  S: 'M7.1 -2.9Q5.7 -3.7 4.7 -4.6Q3.6 -5.4 3.6 -6.4Q3.6 -8.4 5.3 -8.4Q6.4 -8.4 7.7 -7.2Q9 -6 10.6 -5.1Q12.3 -4.2 14.2 -3.5Q18.2 -2.2 21.5 -2.2Q24.9 -2.2 26.7 -2.6Q28.5 -3.1 29.8 -3.8Q32.4 -5.5 32.4 -8Q32.4 -10.4 30.1 -12.8Q28.2 -14.8 24.7 -17.7L17.8 -23Q7.6 -31 5.7 -37.5Q5.1 -39.8 5.1 -42.6Q5.1 -45.4 6.3 -48.1Q7.6 -50.8 10.1 -52.9Q15.4 -57.3 24.6 -57.3Q29.2 -57.3 33 -55.9Q36.7 -54.6 38 -53.5Q39.4 -52.4 39.4 -51.5Q39.4 -49.7 37.9 -49.7Q37 -49.7 36 -50.6Q35 -51.4 33.8 -52.1Q32.6 -52.8 31 -53.3Q27.6 -54.4 24.4 -54.4Q18.4 -54.4 18.4 -50.5Q18.4 -48.8 19.5 -47.4Q21.4 -45 27 -40.5Q32.6 -35.9 36 -32.5Q39.4 -29.1 41.1 -26.4Q43.9 -22.1 43.9 -17.5Q43.9 -12.9 42.3 -9.7Q40.7 -6.4 37.8 -4.1Q31.6 0.8 22.5 0.8Q13.4 0.8 7.1 -2.9Z',
  P: 'M33.6 -16.6 37.1 -16.4Q44.9 -16.4 49.9 -21.6Q55 -26.7 55.3 -34.9Q55.7 -47.6 43.1 -52Q38.4 -53.7 30.8 -53.7H27.5V-0H7.1V-56.6H22.4Q34.8 -56.6 37.4 -56.2Q39.9 -55.9 42.7 -55.3Q45.5 -54.8 48.7 -52.9Q51.9 -51 54.2 -48.4Q58.7 -43.1 58.5 -36Q58.3 -26.9 53.2 -20.9Q48 -14.8 39 -13.4Q36.3 -13 34.8 -13Q31.2 -13 31.2 -15Q31.2 -15.7 31.8 -16.1Q32.5 -16.6 33.6 -16.6Z',
  R: 'M34 -19.4 37.3 -19.2Q44.4 -19.2 49.3 -24.1Q54.2 -29 54.2 -36.3Q54.2 -45.9 45.8 -50.6Q41.1 -53.1 35.8 -53.5Q33.6 -53.7 31.7 -53.7H29Q28.1 -53.7 27.5 -53.7V-0H7.1V-56.6Q16.4 -56.6 22.2 -56.6Q28 -56.6 29.8 -56.6Q31.6 -56.5 32.9 -56.5Q34.3 -56.4 35.5 -56.3Q37.3 -56.2 40.5 -55.6Q43.7 -55 46.9 -53.3Q50 -51.6 52.3 -49.1Q57.2 -43.8 57.2 -36.6Q57.2 -29.4 52.7 -23.8Q48 -18.2 40.2 -16.6Q43.9 -5 49.7 -2.8Q51.4 -2.1 53.2 -2.1L56.4 -2.9Q57.8 -2.9 57.8 -1.4Q57.8 0.8 52.9 0.8Q49.3 0.8 46.3 -1.2Q41.6 -4 38.3 -12.1L37.2 -15Q36.9 -15.6 36.7 -15.8Q36.4 -16 35.9 -16Q35.4 -16 35 -15.9L34 -15.8Q32.4 -15.8 31.8 -16.4Q31.2 -17 31.2 -17.7Q31.2 -19.4 34 -19.4Z',
  A: 'M17.1 -7.1Q9.8 -7.1 7.1 -7.2L5.9 -4.5Q5.4 -3.3 5 -2Q4 0.4 2.4 0.4Q1.6 0.4 1.2 -0Q0.7 -0.5 0.7 -1Q0.7 -1.9 1.4 -3Q2.6 -4.7 3.8 -7.4Q0.4 -7.7 0.4 -9.4Q0.4 -11.1 2.3 -11.1Q3.5 -11.1 5.1 -10.7L25.1 -59.2L52.4 -0H31.6L28.3 -7.1ZM8.4 -10.4Q12.2 -10 15.2 -10H27L17 -31.6Z',
};
const LINHA = [['V', 0.0], ['E', 44.4], ['S', 90.6], ['P', 137.0], ['E', 194.1], ['R', 239.6], ['A', 295.2]];

const n = (v) => +v.toFixed(1);
const palavra = LINHA.map(([c, x]) => `<path transform="translate(${x} 0)" d="${LETRA[c]}"/>`).join('');

// Corrente em catenária: elos de frente e de perfil alternados, girados conforme a curva.
function corrente(x0, x1, y, barriga, qtd, tam) {
  const pt = (k) => [x0 + (x1 - x0) * k, y + barriga * 4 * k * (1 - k)];
  let s = '';
  for (let i = 0; i < qtd; i++) {
    const k = (i + 0.5) / qtd, [px, py] = pt(k), [ax, ay] = pt(k - 0.01), [bx, by] = pt(k + 0.01);
    const giro = Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
    s += i % 2
      ? `<path transform="translate(${n(px)} ${n(py)}) rotate(${n(giro)})" d="M${n(-tam * 0.62)} 0H${n(tam * 0.62)}"/>`
      : `<ellipse transform="translate(${n(px)} ${n(py)}) rotate(${n(giro)})" rx="${n(tam * 0.78)}" ry="${n(tam * 0.5)}"/>`;
  }
  return s;
}

/** Logotipo. O acento do É é um facho de farol que sobe para a direita. `compacto`: sem o vão da corrente, para larguras até uns 260 px. */
export function logo({ compacto = false } = {}) {
  const alto = compacto ? 112 : 137;
  // [facho, miolo do facho, lanterna]
  const luz = '<path fill="#ff8a57" d="M66 23L226 1v17L72 28z"/><path fill="#ffd08a" d="M66 23L226 5v7L71 27z"/><path fill="#ffe9c0" d="M62 30l3-9 5-3 5 3 2 9z"/>';
  const elos = compacto ? corrente(-1, 352, 99, 0, 19, 15) : corrente(-3, 354, 97, 24, 27, 11.2);
  const traco = (cor, w) => `<g fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round">${elos}</g>`;
  return `<svg viewBox="-13 -4 377 ${alto}" role="img" aria-label="Véspera" focusable="false">`
    + `<g transform="translate(0 4)">${traco('#24122b', compacto ? 6 : 4.6)}</g>${traco('#24122b', 6.4)}<g fill="#24122b"><g transform="translate(3 93)">${palavra}</g><path d="M69 26L229 4v17L75 31z"/></g>`
    + `${traco('#ffc98a', compacto ? 4 : 3.2)}${luz}<g transform="translate(0 89)" fill="#fff3e2">${palavra}</g></svg>`;
}
