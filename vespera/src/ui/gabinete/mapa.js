// Mapa do mundo: serve à folha do gabinete (com pedágios) e ao menu Mapa no meio do dia (só leitura).
import { h, svg } from '../base/dom.js';
import { barra, florins } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { mapa } from '../../arte/mapa.js';
import { EXPORTA } from '../../engine/index.js';
import { NOME_BEM, NOME_FAC, escudo, necessidade, pontos } from '../menus/comum.js';

export const titulo = 'Mapa dos três mares';
const TARIFAS = [
  { valor: 5, nome: 'Baixo', texto: 'Agrada: relação +1 por dia' },
  { valor: 10, nome: 'Justo', texto: 'Ninguém reclama' },
  { valor: 20, nome: 'Alto', texto: 'Irrita: relação −2 por dia' },
];
const ABAS = ['tal', 'bor', 'mer', 'liv'];

const dado = (rotulo, ...valor) => h('div', { classe: 'map-dado' }, h('dt', {}, rotulo), h('dd', {}, valor));
export const precosDoDia = (precos) => h('div', { classe: 'map-precos' }, h('h4', {}, 'Preço de hoje, por unidade'), Object.entries(precos).map(([bem, preco]) => h('span', {}, svg(icone(bem)), h('span', {}, NOME_BEM[bem]), florins(preco))));

export function painelMapa(ctx, visao, { local, redesenhar, aoTarifar }) {
  local.pot ??= visao.potencias.find((x) => x.necessidades.some((n) => n.situacao === 'falta'))?.id ?? 'tal';
  const escolher = (pot) => { if (!ABAS.includes(pot) || pot === local.pot) return; local.pot = pot; ctx.audio.sfx('toque'); redesenhar(); };
  const { pot } = local;
  const potencia = visao.potencias.find((x) => x.id === pot);
  const { relacao, tarifa } = potencia ?? visao.livres;
  const b = barra({ rotulo: 'Relação', valor: relacao, cor: 'var(--fac)' });

  const carta = svg(mapa(visao), 'map-carta');
  carta.addEventListener('click', (ev) => escolher(ev.target.closest('[data-pot]')?.dataset.pot));

  const detalhe = h('section', { classe: 'map-detalhe', dados: { fac: pot } },
    h('h3', {}, escudo(pot), NOME_FAC[pot]),
    h('dl', {},
      dado('Relação', h('strong', {}, `${potencia ? `${potencia.rotuloRelacao}, ` : ''}${Math.round(relacao)}`), b),
      potencia
        ? [
          dado('Precisa de', potencia.necessidades.map((n) => h('span', { classe: 'map-necessidade' }, necessidade(n), h('span', { classe: 'map-reserva' }, pontos(n.estoque), h('span', {}, `${n.estoque} de 10`))))),
          dado('Vende', h('span', { classe: 'map-bem' }, svg(icone(EXPORTA[pot])), NOME_BEM[EXPORTA[pot]])),
          dado('Arsenal', h('span', { classe: 'map-reserva' }, svg(icone('militar')), pontos(potencia.arsenal), h('span', {}, `${potencia.arsenal} de 10`))),
        ]
        : dado('Quem são', h('span', {}, 'Cinco países pequenos. Votam no Conselho e lembram de quem os tratou bem.'))),
    aoTarifar
      ? h('div', { classe: 'map-tarifas', role: 'group', 'aria-label': `Pedágio: ${NOME_FAC[pot]}` }, h('h4', {}, 'Pedágio cobrado'),
        TARIFAS.map((x) => h('button', { type: 'button', classe: 'map-tarifa', 'aria-pressed': String(x.valor === tarifa), dados: { t: `tarifa-${pot}-${x.valor}` }, aoClick: () => { if (x.valor !== tarifa) aoTarifar(pot, x.valor); } },
          h('strong', {}, `${x.valor}%`), h('span', { classe: 'map-tarifa-nome' }, x.nome), h('span', { classe: 'map-tarifa-texto' }, x.texto))))
      : h('p', { classe: 'map-tarifa-atual' }, `Pedágio cobrado: ${tarifa}%. Quem manda nisso é você, à noite, no gabinete.`));

  return h('div', { classe: 'map' },
    h('div', { classe: 'map-lado' }, carta, precosDoDia(visao.precos)),
    h('div', { classe: 'map-lado' },
      h('div', { classe: 'map-abas', role: 'group', 'aria-label': 'Escolher potência' }, ABAS.map((id) => h('button', { type: 'button', classe: 'map-aba', 'aria-pressed': String(id === pot), dados: { fac: id, t: `mapa-${id}` }, aoClick: () => escolher(id) }, escudo(id), h('span', {}, { bor: 'Boreal', liv: 'Livres' }[id] ?? NOME_FAC[id])))),
      detalhe));
}

export const desenhar = (ctx, p, { local, redesenhar, fazer }) => [painelMapa(ctx, p.mapa, { local, redesenhar, aoTarifar: (pot, valor) => fazer({ tipo: 'tarifa', pot, valor }, { som: 'carimbo' }) })];
