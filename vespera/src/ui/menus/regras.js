import { h, svg } from '../base/dom.js';
import { icone } from '../../arte/icones.js';
import { ordensDoDia } from '../../engine/index.js';

export const titulo = 'Ordens do dia';

export function montar(ctx) {
  return {
    conteudo: [
      h('p', { classe: 'men-intro' }, 'Consultar não gasta hora. Pode abrir quantas vezes quiser.'),
      h('ul', { classe: 'reg-lista' }, ordensDoDia(ctx.jogo).map((o) => h('li', { classe: o.nova ? 'nova' : '' }, svg(icone('certo')), h('div', {}, h('strong', {}, o.titulo, o.nova && h('span', { classe: 'reg-nova' }, 'nova')), h('p', {}, o.texto))))),
    ],
  };
}
