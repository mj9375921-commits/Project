import { h, svg } from '../base/dom.js';
import { florins } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { NOME_BEM, plural } from '../menus/comum.js';
import { linhaAcao } from './pecas.js';
import { precosDoDia } from './mapa.js';

export const titulo = 'Armazém';
const ICONE = { vender: 'florim', doar: 'favor', distribuir: 'povo', destruir: 'errado' };
const SOM = { vender: 'moedas', doar: 'confirma', distribuir: 'sucesso', destruir: 'obra' };

export function desenhar(ctx, p, { fazer }) {
  const { capacidade, ocupado, itens } = p.armazem;
  const guardados = itens.flatMap((i) => Array(i.qtd).fill(i.bem));
  const vagas = Array.from({ length: Math.max(capacidade, guardados.length) }, (_, i) => guardados[i]);
  const temAlgo = itens.filter((i) => i.qtd > 0);
  const { precos } = p.mapa;

  return [
    h('div', { classe: 'arm-prateleira', 'aria-hidden': 'true' }, vagas.map((bem) => h('span', { classe: bem ? 'arm-caixa cheia' : 'arm-caixa' }, bem && svg(icone(bem))))),
    h('p', { classe: 'arm-conta' }, h('strong', {}, `${ocupado} de ${capacidade}`), ' lugares ocupados'),
    temAlgo.length
      ? temAlgo.map((i) => h('section', { classe: 'arm-bem' },
        h('h3', {}, svg(icone(i.bem)), h('span', {}, NOME_BEM[i.bem]), h('span', { classe: 'arm-qtd' }, plural(i.qtd, 'unidade', 'unidades')), precos[i.bem] && h('span', { classe: 'arm-preco' }, 'mercado ', florins(precos[i.bem]))),
        i.acoes.map((a) => linhaAcao({ ...a, icone: ICONE[a.acao.op], t: ['armazem', a.acao.op, i.bem, a.acao.pot].filter(Boolean).join('-'), aoTocar: () => fazer({ tipo: 'armazem', ...a.acao }, { som: SOM[a.acao.op] }) }))))
      : [h('p', { classe: 'gab-vazio' }, 'Prateleiras vazias. Compre a carga de um navio, ou apreenda o que vier escondido, e ela dorme aqui.'), precosDoDia(precos)],
  ];
}
