// Capa do jogo: a paisagem ao fundo, o nome no alto e o menu na zona do polegar.
import { h, svg, limpar } from '../base/dom.js';
import { botao } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { logo } from '../../arte/logo.js';
import { ALMANAQUE } from '../../content/almanaque.js';
import { CONQUISTAS } from '../../content/conquistas.js';
import { FINAIS } from '../../content/finais.js';
import { ROMANO } from './comum.js';
import { abrirNova } from './nova.js';

export function montar(ctx) {
  const acoes = h('div', { classe: 'tit-acoes' });
  const vias = h('div', { classe: 'tit-vias' });
  let nova = null;

  const via = (nome, rotulo, cor, contagem) => h('button', { type: 'button', classe: `tit-via ${cor}`, dados: { t: `menu-${nome}` }, aoClick: () => abrir(nome) },
    svg(icone(nome === 'finais' ? 'pagina' : nome === 'conquistas' ? 'conquista' : nome)), h('span', { classe: 'tit-via-nome' }, rotulo), h('span', { classe: 'tit-via-conta' }, contagem));
  const miudo = (nome, rotulo) => h('button', { type: 'button', classe: 'tit-miudo', dados: { t: `menu-${nome}` }, aoClick: () => abrir(nome) }, rotulo);

  function abrir(nome) {
    ctx.audio.sfx('papel');
    ctx.abrirMenu(nome);
  }

  function desenhar() {
    const salvo = ctx.temSalvo() ? ctx.salvo() : null;
    const { almanaque, conquistas, finais } = ctx.perfil;
    const achados = (lista, vistos) => `${lista.filter((x) => vistos[x]).length} de ${lista.length}`;
    limpar(acoes,
      salvo && botao({ texto: 'Continuar', detalhe: `Dia ${salvo.dia}, Ato ${ROMANO[salvo.ato]}`, tipo: 'principal', t: 'continuar', largo: true, aoTocar: () => { ctx.audio.sfx('confirma'); ctx.continuar(); } }),
      botao({ texto: 'Nova partida', tipo: salvo ? 'noite' : 'principal', t: 'nova', largo: true, aoTocar: () => { ctx.audio.sfx('papel'); nova = abrirNova(ctx); } }));
    limpar(vias,
      via('almanaque', 'Almanaque', 'azul', achados(ALMANAQUE.map((x) => x.id), almanaque)),
      via('conquistas', 'Conquistas', 'amarela', achados(CONQUISTAS.map((x) => x.id), conquistas)),
      via('finais', 'Finais', 'rosa', achados(Object.keys(FINAIS), finais)),
      via('ajustes', 'Ajustes', 'verde', 'Som e letra'));
  }
  desenhar();

  const capa = h('div', { classe: 'tit-capa' }, h('h1', { classe: 'tit-logo' }, svg(logo(), 'tit-logo-svg')), h('p', { classe: 'tit-lema' }, h('span', {}, 'Três impérios. Um estreito.'), ' ', h('span', {}, 'Vinte e uma noites.')));
  const menu = h('nav', { classe: 'tit-menu', 'aria-label': 'Menu principal' }, acoes, vias, h('div', { classe: 'tit-miudos' }, miudo('ajuda', 'Como jogar'), miudo('creditos', 'Créditos'), h('claude-share', {}), h('claude-comment', {})));
  const el = h('section', { classe: 'tit', 'aria-label': 'Véspera' }, capa, menu);

  // A paisagem compõe o quadro no espaço que o texto deixa livre.
  const enquadrar = () => {
    const c = capa.getBoundingClientRect();
    const m = menu.getBoundingClientRect();
    const coluna = m.left < 160 && m.right < innerWidth * 0.6;
    ctx.cena.enquadrar(coluna ? { topo: 0, direita: 0, baixo: 0, esquerda: Math.round(m.right) } : { topo: Math.round(c.bottom), direita: 0, baixo: Math.round(innerHeight - m.top), esquerda: 0 });
  };
  const mira = new ResizeObserver(enquadrar);

  return {
    el,
    atualizar: desenhar,
    aoEntrar() { mira.observe(menu); mira.observe(document.documentElement); enquadrar(); },
    destruir() { mira.disconnect(); nova?.fechar(); },
  };
}
