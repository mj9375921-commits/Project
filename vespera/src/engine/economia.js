import { APERTO, CUSTEIO, DIFICULDADES, FALTA, PRECO_BASE } from './numeros.js';
import { BENS, COMPRADORAS, NECESSIDADES, POTENCIAS } from './vocabulario.js';

/** Preço pelo estoque médio das duas compradoras: cheio, barato; vazio, caro. */
export function precoAoVivo(e, bem) {
  const [a, b] = COMPRADORAS[bem];
  const media = (e.estoque[a][bem] + e.estoque[b][bem]) / 2;
  return Math.round(PRECO_BASE[bem] * (1.6 - 0.1 * media));
}
export const precosAoVivo = (e) => Object.fromEntries(BENS.map((b) => [b, precoAoVivo(e, b)]));

/** Durante o turno vale o preço da manhã, para o valor declarado poder ser conferido com calma. */
export const precoMercado = (e, bem) => e.turno?.precos?.[bem] ?? precoAoVivo(e, bem);
export const valorMercado = (e, bem, qtd = 1) => precoMercado(e, bem) * qtd;

export const situacaoEstoque = (estoque) => (estoque <= FALTA ? 'falta' : estoque < APERTO ? 'apertada' : 'abastecida');
export const precisa = (pot, bem) => Boolean(NECESSIDADES[pot]?.includes(bem));
export const necessidades = POTENCIAS.flatMap((pot) => NECESSIDADES[pot].map((bem) => ({ pot, bem })));
export const emFalta = (e) => necessidades.filter(({ pot, bem }) => e.estoque[pot][bem] <= FALTA);
export const custeio = (e) => Math.round(CUSTEIO[e.ato] * DIFICULDADES[e.dificuldade].custeio);
