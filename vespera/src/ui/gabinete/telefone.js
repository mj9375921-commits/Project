import { h, svg } from '../base/dom.js';
import { barra } from '../base/componentes.js';
import { retrato } from '../../arte/retratos/index.js';
import { PERSONAGENS } from '../../content/personagens.js';
import { NOME_FAC, escudo } from '../menus/comum.js';
import { avisoDaFolha, custoVela, linhaAcao, motivoComum } from './pecas.js';

const EMBAIXADOR = { tal: 'cassandra', bor: 'anatol', mer: 'zaira' };
const ICONE = { cortesia: 'favor', acalmar: 'tensao', credito: 'florim', segredo: 'segredo', promessa: 'promessa' };
const humor = (relacao) => (relacao >= 65 ? 'feliz' : relacao >= 40 ? 'neutro' : relacao >= 15 ? 'serio' : 'bravo');

export const titulo = 'Telefone';

export function desenhar(ctx, p, { local, redesenhar, fazer }) {
  const escolher = (pot) => { if (local.pot === pot) return; local.pot = pot; ctx.audio.sfx('toque'); redesenhar(); };
  const gente = p.mapa.potencias.map(({ id, relacao, rotuloRelacao }) => {
    const b = barra({ rotulo: 'Relação', valor: relacao, cor: 'var(--fac)' });
    return h('button', { type: 'button', classe: 'tel-pessoa', 'aria-pressed': String(local.pot === id), dados: { fac: id, t: `ligar-${id}` }, aoClick: () => escolher(id) },
      h('span', { classe: 'tel-foto' }, svg(retrato(EMBAIXADOR[id], humor(relacao)), 'tel-retrato')),
      h('span', { classe: 'tel-nome' }, escudo(id), h('span', {}, NOME_FAC[id])), b, h('span', { classe: 'tel-relacao' }, `${rotuloRelacao}, ${Math.round(relacao)}`));
  });

  const assuntos = local.pot && p.telefone[local.pot];
  const geral = assuntos ? motivoComum(assuntos) : '';
  const pessoa = local.pot && PERSONAGENS[EMBAIXADOR[local.pot]];
  return [
    h('div', { classe: 'tel-gente', role: 'group', 'aria-label': 'Para quem ligar' }, gente),
    assuntos
      ? h('section', { classe: 'tel-assuntos', dados: { fac: local.pot } },
        h('h3', {}, `Ligar para ${pessoa?.nome ?? NOME_FAC[local.pot]}`), geral && avisoDaFolha(geral),
        assuntos.map((a) => linhaAcao({ ...a, motivo: geral ? '' : a.motivo, icone: ICONE[a.assunto], t: `assunto-${a.assunto}`, custo: custoVela(), aoTocar: () => fazer({ tipo: 'ligar', pot: local.pot, assunto: a.assunto }, { som: 'telefone', depois: () => ctx.audio.sfx('telefone_desliga') }) })))
      : h('p', { classe: 'gab-vazio' }, 'Escolha quem vai atender. Uma ligação por potência a cada noite.'),
  ];
}
