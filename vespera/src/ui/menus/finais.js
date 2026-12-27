import { h, svg } from '../base/dom.js';
import { icone } from '../../arte/icones.js';
import { FINAIS } from '../../content/finais.js';
import { escudo } from './comum.js';

export const titulo = 'Finais';
export const larga = true;
const DESENHO = { guerra: 'militar', falencia: 'florim', revolta: 'povo', neutralidade: 'certo', liga: 'farol', porto_livre: 'ancora', mar_fechado: 'barrar', partilha: 'errado' };
const TIPO = { vitoria: 'Vitória', amargo: 'Amargo', derrota: 'Derrota' };
const emblema = (id) => {
  const pot = /_(tal|bor|mer)$/.exec(id)?.[1];
  return pot ? escudo(pot, 'fin-emblema') : svg(icone(DESENHO[id] ?? 'farol'), 'fin-emblema');
};

export function montar(ctx) {
  const ids = Object.keys(FINAIS);
  const visto = (id) => ctx.perfil.finais[id] ?? 0;
  return {
    conteudo: [
      h('p', { classe: 'men-conta' }, `${ids.filter(visto).length} de ${ids.length} descobertos`),
      h('ul', { classe: 'fin-grade' }, ids.map((id) => {
        const f = FINAIS[id];
        const vezes = visto(id);
        return h('li', { classe: `fin-cartao ${vezes ? f.tipo : 'fechado'}` }, h('div', { classe: 'fin-quadro' }, emblema(id)),
          h('div', { classe: 'fin-texto' }, vezes
            ? [h('strong', {}, f.titulo), h('p', {}, f.subtitulo), h('span', { classe: 'fin-tipo' }, `${TIPO[f.tipo] ?? ''}${vezes > 1 ? `, ${vezes} vezes` : ''}`)]
            : [h('strong', {}, 'Ainda não aconteceu'), h('p', {}, f.pista ?? 'Continue jogando.')]));
      })),
    ],
  };
}
