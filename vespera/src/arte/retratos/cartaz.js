// Fundos de cartaz: campo chapado, raios, discos e faixas. Tudo passa da borda para aceitar qualquer corte.
export const campo = cor => `<path d="M-30-30h260v300h-260z" fill="${cor}"/>`;

// Raios de sol: um círculo de traço muito grosso e tracejado vira cunhas perfeitas em 120 bytes.
export function raios(cx, cy, n, cor, { gira = 0, fatia = .5, r = 135 } = {}) {
  const passo = 2 * Math.PI * r / n;
  const q = v => +v.toFixed(2);
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${cor}" stroke-width="${2 * r}" stroke-dasharray="${q(passo * fatia)} ${q(passo * (1 - fatia))}"${gira ? ` transform="rotate(${gira} ${cx} ${cy})"` : ''}/>`;
}
