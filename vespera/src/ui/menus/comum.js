// Nomes e pequenas peças de papel que várias telas daqui dividem.
import { h, svg } from '../base/dom.js';
import { icone } from '../../arte/icones.js';
import { brasao } from '../../arte/brasoes.js';

export const NOME_FAC = { tal: 'Talássia', bor: 'União Boreal', mer: 'Meridiana', liv: 'Nações Livres', sem: 'Sem-Bandeira', ves: 'Véspera' };
export const NOME_BEM = { energia: 'Energia', comida: 'Comida', industria: 'Indústria', armas: 'Armas' };
export const SITUACAO = {
  abastecida: { texto: 'abastecida', icone: 'certo', tom: 'bom' },
  apertada: { texto: 'apertada', icone: 'alerta', tom: 'medio' },
  falta: { texto: 'em falta', icone: 'errado', tom: 'ruim' },
};
export const CLIMA = {
  limpo: { texto: 'Céu limpo', icone: 'sol' }, nublado: { texto: 'Nublado', icone: 'nublado' }, nevoa: { texto: 'Névoa', icone: 'nevoa' },
  chuva: { texto: 'Chuva', icone: 'chuva' }, tempestade: { texto: 'Tempestade', icone: 'tempestade' },
};
export const ROMANO = { 1: 'I', 2: 'II', 3: 'III' };
export const NOME_ATO = { 1: 'Maré', 2: 'Ressaca', 3: 'Véspera' };

/** Brasão pequeno, com a cor da facção pronta em --fac e --fac-c. */
export const escudo = (fac, classe = '') => h('span', { classe: `escudo ${classe}`.trim(), dados: { fac } }, svg(brasao(fac), 'escudo-svg'));

/** Necessidade de uma potência: ícone do bem, nome e situação por ícone e palavra. */
export function necessidade({ bem, situacao }) {
  const s = SITUACAO[situacao] ?? SITUACAO.abastecida;
  return h('span', { classe: `necessidade ${s.tom}` }, svg(icone(bem)), h('span', { classe: 'nec-bem' }, NOME_BEM[bem]), h('span', { classe: 'nec-situacao' }, svg(icone(s.icone)), s.texto));
}

/** Marca de carimbo. Com `bate`, cai sobre o papel com um pequeno rebote. */
export const carimbo = (texto, { classe = '', bate = false } = {}) => h('span', { classe: `marca-carimbo ${bate ? 'bate' : ''} ${classe}`.trim(), 'aria-hidden': 'true' }, texto);

export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
