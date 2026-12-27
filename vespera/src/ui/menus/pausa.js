import { h, svg } from '../base/dom.js';
import { icone } from '../../arte/icones.js';
import { ROMANO } from './comum.js';

export const titulo = 'Pausa';

export function montar(ctx, { fechar, aoFechar }) {
  const item = (nome, rotulo, desenho, aoTocar, classe = '') => h('button', { type: 'button', classe: `pau-item ${classe}`.trim(), dados: { t: `menu-${nome}` }, aoClick: aoTocar }, svg(icone(desenho)), h('span', {}, rotulo));
  const abrir = (nome) => () => ctx.abrirMenu(nome);
  const e = ctx.jogo;
  const cheia = document.fullscreenEnabled && item('tela', '', 'tela_cheia', async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { /* o navegador recusou: segue como está */ }
  });
  if (cheia) {
    const escrever = () => { cheia.lastElementChild.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; };
    document.addEventListener('fullscreenchange', escrever);
    aoFechar(() => document.removeEventListener('fullscreenchange', escrever));
    escrever();
  }
  return {
    conteudo: [
      e && h('p', { classe: 'pau-onde' }, `Dia ${e.dia}, Ato ${ROMANO[e.ato] ?? e.ato}. A partida se guarda sozinha a cada decisão.`),
      item('continuar', 'Continuar', 'seta', () => { ctx.audio.sfx('confirma'); fechar(); }, 'principal'),
      h('div', { classe: 'pau-grade' },
        item('regras', 'Ordens do dia', 'regras', abrir('regras')), e?.dia >= 3 && item('mapa', 'Mapa', 'mapa', abrir('mapa')),
        item('ajuda', 'Como jogar', 'ajuda', abrir('ajuda')), item('ajustes', 'Ajustes', 'ajustes', abrir('ajustes')),
        item('almanaque', 'Almanaque', 'almanaque', abrir('almanaque')), item('conquistas', 'Conquistas', 'conquista', abrir('conquistas')), cheia),
      h('div', { classe: 'pau-saida' },
        item('sair', 'Sair para o título', 'seta_esquerda', () => { fechar(); ctx.titulo(); }),
        item('abandonar', 'Abandonar a partida', 'errado', async () => { await ctx.abandonar(); if (!ctx.jogo) fechar(); }, 'perigo')),
    ],
  };
}
