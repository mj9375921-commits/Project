import { h, svg } from '../base/dom.js';
import { icone } from '../../arte/icones.js';
import { CONQUISTAS } from '../../content/conquistas.js';

export const titulo = 'Conquistas';
export const larga = true;

export function montar(ctx) {
  const ganhas = { ...ctx.perfil.conquistas, ...Object.fromEntries((ctx.jogo?.conquistas ?? []).map((id) => [id, true])) };
  const tem = (c) => Boolean(ganhas[c.id]);
  const ordem = [...CONQUISTAS.filter(tem), ...CONQUISTAS.filter((c) => !tem(c))];
  return {
    conteudo: [
      h('p', { classe: 'men-conta' }, `${CONQUISTAS.filter(tem).length} de ${CONQUISTAS.length}`),
      h('ul', { classe: 'con-lista' }, ordem.map((c) => {
        const oculta = c.secreta && !tem(c);
        return h('li', { classe: tem(c) ? 'ganha' : '' }, svg(icone(tem(c) ? 'conquista' : 'cadeado'), 'con-icone'), h('div', {}, h('strong', {}, oculta ? 'Conquista secreta' : c.titulo), h('p', {}, oculta ? 'Só contamos depois.' : c.texto), h('span', { classe: 'so-leitor' }, tem(c) ? 'Conquistada' : 'Ainda não')));
      })),
    ],
  };
}
