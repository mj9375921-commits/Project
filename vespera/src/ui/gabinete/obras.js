import { h, svg, espera, movimentoReduzido } from '../base/dom.js';
import { botao, florins } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { carimbo } from '../menus/comum.js';
import { avisoDaFolha } from './pecas.js';

const AREAS = { Porto: 'ancora', Torre: 'farol', Cidade: 'rua', Diplomacia: 'telefone', Defesa: 'militar' };
export const titulo = 'Obras';

export function desenhar(ctx, p, { fazer }) {
  const grupos = new Map();
  p.obras.forEach((o) => { if (!grupos.has(o.area)) grupos.set(o.area, []); grupos.get(o.area).push(o); });
  const jaFez = ctx.jogo.noite?.obra;

  const cartao = (o) => {
    const el = h('li', { classe: `obra ${o.feita ? 'feita' : o.disponivel ? 'livre' : ''}`.trim() },
      h('div', { classe: 'obra-texto' }, h('h4', {}, o.nome), h('p', {}, o.texto)),
      o.feita
        ? carimbo('Pronta', { classe: 'obra-selo' })
        : h('div', { classe: 'obra-acao' }, h('span', { classe: 'obra-custo' }, florins(o.custo)),
          botao({ texto: 'Construir', tipo: 'inspecionar', t: `obra-${o.id}`, desativado: !o.disponivel, motivo: o.motivo, rotuloLeitor: `Construir ${o.nome}, ${o.custo} florins`, aoTocar: () => fazer({ tipo: 'obra', id: o.id }, { som: 'obra', efeito: () => erguer(el) }) })),
      o.feita ? h('span', { classe: 'so-leitor' }, 'Pronta') : !o.disponivel && !jaFez && h('p', { classe: 'gab-motivo' }, svg(icone('cadeado')), o.motivo));
    return el;
  };
  async function erguer(el) {
    ctx.vibrar([20, 60, 30]);
    el.append(carimbo('Pronta', { bate: true, classe: 'obra-selo' }));
    el.classList.add('feita');
    await espera(movimentoReduzido() ? 200 : 700);
  }

  return [
    jaFez ? avisoDaFolha('A obra desta noite já foi. Amanhã tem mais.') : h('p', { classe: 'gab-intro' }, 'Uma obra por noite. Fica pronta na hora e dura até o fim.'),
    [...grupos].map(([area, obras]) => h('section', { classe: 'obra-area' }, h('h3', {}, svg(icone(AREAS[area] ?? 'obras')), area), h('ul', {}, obras.map(cartao)))),
  ];
}
