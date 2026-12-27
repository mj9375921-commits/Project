// Manhã: a primeira página de O Farol, com as Ordens do dia presas por um clipe.
import { h, svg } from './base/dom.js';
import { botao } from './base/componentes.js';
import { icone } from '../arte/icones.js';
import { CLIMA, NOME_ATO, ROMANO, carimbo, clipe } from './menus/comum.js';

export function montar(ctx, passo) {
  const { dia, ato, faltam, clima, jornal, ordens } = passo;
  const tempo = CLIMA[clima] ?? CLIMA.limpo;
  let saiu = false;

  function subir() {
    if (saiu) return;
    saiu = true;
    ctx.audio.sfx('pagina');
    if (ctx.agir({ tipo: 'seguir' }).ok) ctx.avancar(); else saiu = false;
  }

  const folha = h('article', { classe: 'jor papel' },
    h('header', { classe: 'jor-cabeca' },
      h('p', { classe: 'jor-orelha' }, h('strong', {}, `Dia ${dia}`), h('span', {}, faltam > 0 ? `${faltam === 1 ? 'falta' : 'faltam'} ${faltam}` : 'o último')),
      h('h1', { classe: 'jor-nome' }, 'O Farol'),
      h('p', { classe: 'jor-orelha direita' }, svg(icone(tempo.icone), 'jor-tempo'), h('span', {}, tempo.texto))),
    h('p', { classe: 'jor-faixa' }, h('span', {}, 'Vigia, Véspera'), h('span', {}, `Ato ${ROMANO[ato]}: ${NOME_ATO[ato]}`), h('span', {}, 'Meio florim')),
    h('h2', { classe: 'jor-manchete' }, jornal.manchete.titulo),
    h('p', { classe: 'jor-linha' }, jornal.manchete.linha),
    h('div', { classe: 'jor-notas' }, jornal.notas.map((n) => h('section', {}, h('h3', {}, n.titulo), h('p', {}, n.linha)))));

  // As novas primeiro: é o que muda hoje.
  const arrumadas = [...ordens].sort((a, b) => Number(b.nova) - Number(a.nova));
  const pedido = h('aside', { classe: 'ord papel amarela', dados: { tut: 'regras' }, 'aria-label': 'Ordens do dia' }, clipe(),
    h('h2', {}, 'Ordens do dia'),
    h('ul', {}, arrumadas.map((o) => h('li', { classe: o.nova ? 'nova' : '' }, o.nova && carimbo('Nova'), h('strong', {}, o.titulo, o.nova && h('span', { classe: 'so-leitor' }, ' (nova)')), h('span', {}, o.texto)))));

  const botaoSubir = botao({ texto: 'Subir à torre', icone: 'farol', tipo: 'principal', t: 'seguir', aoTocar: subir });
  botaoSubir.dataset.foco = '';
  const el = h('section', { classe: 'manha', 'aria-label': `Manhã do dia ${dia}` }, h('div', { classe: 'manha-rola rola' }, h('div', { classe: 'manha-mesa' }, folha, pedido)), h('footer', { classe: 'pe-tela' }, botaoSubir));

  return {
    el,
    aoEntrar() {
      ctx.audio.sfx('papel');
      ctx.cena.enquadrar({ topo: 0, direita: 0, baixo: 0, esquerda: 0 });
      ctx.tutorial.gatilho('manha', passo);
    },
  };
}
