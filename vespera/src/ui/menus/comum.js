// Nomes e pequenas peças de papel que várias telas daqui dividem.
import { h, svg, limpar } from '../base/dom.js';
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

/** Clipe de metal que prende uma folha à outra. */
export const clipe = () => svg('<svg viewBox="0 0 30 64" aria-hidden="true"><path d="M9 50V15a6 6 0 0 1 12 0v36a9.5 9.5 0 0 1-19 0V19" fill="none" stroke="#2a1730" stroke-opacity=".25" stroke-width="3.6" stroke-linecap="round" transform="translate(1.5 2)"/><path d="M9 50V15a6 6 0 0 1 12 0v36a9.5 9.5 0 0 1-19 0V19" transform="translate(1 0)" fill="none" stroke="#7f6b85" stroke-width="3.6" stroke-linecap="round"/><path d="M9.2 48V15a5.2 5.2 0 0 1 6-5" transform="translate(.4 -.6)" fill="none" stroke="#d9cbd6" stroke-width="1.2" stroke-linecap="round"/></svg>', 'clipe');

/** Troca o conteúdo de um elemento sem perder a rolagem nem o botão em foco. */
export function trocarNoLugar(el, ...novo) {
  const rolagem = el.scrollTop;
  const focado = el.contains(document.activeElement) ? document.activeElement.dataset.t : null;
  limpar(el, ...novo);
  el.scrollTop = rolagem;
  if (focado) (el.querySelector(`[data-t="${focado}"]`) ?? el.closest('[tabindex]'))?.focus({ preventScroll: true });
}

/** Pontos de 0 a 10: quantidade que se lê sem depender de cor. */
export const pontos = (n, max = 10) => h('span', { classe: 'pontos', 'aria-hidden': 'true' }, Array.from({ length: max }, (_, i) => h('i', { classe: i < n ? 'cheio' : '' })));
