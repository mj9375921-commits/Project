// Desfecho: a paisagem fala primeiro; depois sobe o último relatório.
import { h, svg } from './base/dom.js';
import { botao, botaoIcone, dica, folha, numero } from './base/componentes.js';
import { icone } from '../arte/icones.js';
import { FINAIS, EPILOGOS_GERAIS } from '../content/finais.js';
import { avaliar, texto } from '../engine/index.js';
import { abrirNova } from './menus/nova.js';
import { carimbo, plural } from './menus/comum.js';
import { graficoDaPartida } from './menus/grafico.js';

const SELO = { vitoria: 'Dever cumprido', amargo: 'Meia-noite', derrota: 'Torre perdida' };
const SOZINHA = 2600;

/** Três números que esta partida tem e outras não: os que mais fogem do comum. */
function curiosidades(e) {
  const s = e.estat;
  return [
    ['florins de pedágio', s.florinsPedagio, 1500], ['resgates no mar', s.resgates, 1], ['telefonemas à noite', s.ligacoes, 8],
    ['obras de pé', s.obras, 4], ['infrações', s.infracoes, 12], ['subornos aceitos', s.subornos, 1], ['cargas compradas', s.comprados, 8],
    ['capitães que desistiram', s.desistiram, 3], ['navios barrados', s.barrados, 14], ['inspeções', s.inspecionados, 26],
  ].filter(([, n]) => n > 0).sort((a, b) => b[1] / b[2] - a[1] / a[2]).slice(0, 3);
}

export function montar(ctx, p) {
  const e = ctx.jogo;
  const final = FINAIS[p.id] ?? { titulo: 'Fim', subtitulo: '', tipo: 'amargo', texto: [], epilogos: [] };
  const t = (s) => texto(s ?? '', e);
  const epilogos = [...(final.epilogos ?? []), ...EPILOGOS_GERAIS].filter((x) => avaliar(x.quando, e));
  const vistos = Object.keys(FINAIS).filter((id) => ctx.perfil.finais[id] || id === p.id).length;
  const total = Object.keys(FINAIS).length;
  const extras = curiosidades(e);
  const contas = [['navios', e.estat.navios], ['mentiras descobertas', e.estat.acusacoesCertas + e.estat.acertos], ['páginas do Protocolo', `${e.paginas.length} de 5`]];
  const conta = ([nome, n]) => h('li', {}, h('strong', {}, typeof n === 'number' ? numero(n) : n), h('span', {}, nome));

  const resumo = [`VÉSPERA: ${t(final.titulo)}`, t(final.subtitulo), `Dia ${p.dia} de 21. ${plural(e.estat.navios, 'navio', 'navios')}, ${plural(contas[1][1], 'mentira descoberta', 'mentiras descobertas')}, ${e.paginas.length} de 5 páginas do Protocolo.`,
    `Povo ${Math.round(e.povo)}, Tensão ${Math.round(e.tensao)}.`, `Finais descobertos: ${vistos} de ${total}.`].filter(Boolean).join('\n');
  async function copiar() {
    ctx.audio.sfx('papel');
    try {
      await navigator.clipboard.writeText(resumo);
      dica(copia, 'Resumo copiado. Cole onde quiser.');
    } catch {
      // Sem permissão de cópia: mostra o texto já selecionado para a pessoa copiar.
      const area = h('textarea', { classe: 'fim-copia', readonly: true, rows: '7', 'aria-label': 'Resumo da partida' });
      area.value = resumo;
      folha({ titulo: 'Copiar resumo', conteudo: [h('p', {}, 'Selecione e copie o texto abaixo.'), area] });
      area.focus();
      area.select();
    }
  }
  const copia = botao({ texto: 'Copiar resumo', icone: 'compartilhar', t: 'copiar', aoTocar: copiar });

  const papel = h('article', { classe: `fim-papel papel ${final.tipo}`, tabindex: '-1' },
    h('div', { classe: 'fim-rola rola' },
      h('header', {}, h('p', { classe: 'fim-dia' }, `Relatório final, dia ${p.dia}`), h('h1', {}, t(final.titulo)), final.subtitulo && h('p', { classe: 'fim-sub' }, t(final.subtitulo)), carimbo(SELO[final.tipo] ?? SELO.amargo, { classe: 'fim-selo' })),
      h('div', { classe: 'fim-texto' }, final.texto.map((x) => h('p', {}, t(x)))),
      epilogos.length > 0 && h('section', { classe: 'fim-epilogos' }, h('h2', {}, 'E depois'), h('ul', {}, epilogos.map((x) => h('li', {}, t(x.texto))))),
      h('section', { classe: 'fim-contas' }, h('h2', {}, 'A sua vigia em números'), h('ul', {}, contas.map(conta), extras.map(conta))),
      graficoDaPartida(e.historico),
      h('p', { classe: 'fim-vistos' }, svg(icone('conquista')), h('span', {}, `Finais descobertos: ${vistos} de ${total}.`), botao({ texto: 'Ver a galeria', t: 'fim-galeria', aoTocar: () => ctx.abrirMenu('finais') }))),
    h('footer', { classe: 'fim-pe' }, botao({ texto: 'Nova partida', tipo: 'principal', t: 'nova', aoTocar: () => abrirNova(ctx) }), copia, botao({ texto: 'Voltar ao título', t: 'fim-titulo', aoTocar: () => { ctx.audio.sfx('cancela'); ctx.encerrar(); } })));

  const olhar = botaoIcone({ icone: 'farol', rotulo: 'Ver a paisagem', t: 'paisagem', classe: 'fim-olhar', aoTocar: () => { esconder(); } });
  const el = h('section', { classe: 'fim', 'aria-label': 'Desfecho', aoClick: (ev) => { if (!subiu && ev.target.closest('.fim-olhar') === null) subir(); } }, h('p', { classe: 'fim-dica' }, 'Toque para ler o relatório'));
  let subiu = false;
  let relogio = 0;
  function subir() {
    if (subiu) return;
    subiu = true;
    clearTimeout(relogio);
    el.classList.add('lendo');
    el.append(papel, olhar);
    ctx.audio.sfx('papel');
    papel.focus({ preventScroll: true });
  }
  function esconder() {
    subiu = false;
    el.classList.remove('lendo');
    el.classList.add('olhando');
    papel.remove();
    olhar.remove();
  }
  const teclas = (ev) => {
    if (subiu || document.getElementById('camada').childElementCount || !['Enter', ' ', 'Escape'].includes(ev.key)) return;
    ev.preventDefault();
    subir();
  };
  addEventListener('keydown', teclas);
  return {
    el,
    aoEntrar() { relogio = setTimeout(subir, SOZINHA); },
    destruir() { clearTimeout(relogio); removeEventListener('keydown', teclas); },
  };
}
