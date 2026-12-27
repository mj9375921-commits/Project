// Abertura: quadros de cartaz com legenda curta. Toque, deslize ou tecla avança.
import { h, svg, limpar } from '../base/dom.js';
import { botao } from '../base/componentes.js';
import { quadroIntro } from '../../arte/fundos.js';
import { INTRO } from '../../content/intro.js';
import { texto } from '../../engine/index.js';

export function montar(ctx) {
  let atual = -1;
  let acabou = false;
  const imagens = INTRO.map((q) => h('div', { classe: 'abe-quadro', 'aria-hidden': 'true' }, svg(quadroIntro(q.cena), 'abe-desenho')));
  const pontos = INTRO.map(() => h('li', {}));
  const legenda = h('div', { classe: 'abe-legenda', 'aria-live': 'polite' });
  const seguir = botao({ texto: 'Seguir', icone: 'seta', tipo: 'principal', t: 'seguir', aoTocar: () => ir(1) });
  seguir.dataset.foco = '';
  const pular = h('button', { type: 'button', classe: 'abe-pular', dados: { t: 'pular-intro' }, aoClick: terminar }, 'Pular');

  function terminar() {
    if (acabou) return;
    acabou = true;
    ctx.audio.sfx('confirma');
    ctx.agir({ tipo: 'seguir' });
    ctx.avancar();
  }

  function ir(passo) {
    const novo = Math.max(0, atual + passo);
    if (novo >= INTRO.length) { terminar(); return; }
    if (novo === atual) return;
    if (atual >= 0) ctx.audio.sfx('pagina');
    atual = novo;
    const q = INTRO[atual];
    imagens.forEach((im, i) => im.classList.toggle('vista', i === atual));
    pontos.forEach((p, i) => { p.classList.toggle('feito', i <= atual); });
    limpar(legenda, h('div', { classe: 'abe-texto' }, h('h1', {}, texto(q.titulo, ctx.jogo)), h('p', {}, texto(q.texto, ctx.jogo))));
    if (atual === INTRO.length - 1) { seguir.querySelector('.rotulo > span').textContent = 'Assumir o posto'; pular.style.visibility = 'hidden'; }
    else { seguir.querySelector('.rotulo > span').textContent = 'Seguir'; pular.style.visibility = ''; }
  }

  // Deslizar para os lados ou tocar na imagem
  let inicio = null;
  const palco = h('div', {
    classe: 'abe-palco',
    aoPointerdown: (ev) => { inicio = { x: ev.clientX, y: ev.clientY }; },
    aoPointerup: (ev) => {
      if (!inicio) return;
      const dx = ev.clientX - inicio.x;
      const dy = ev.clientY - inicio.y;
      inicio = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) ir(dx < 0 ? 1 : -1);
      else if (Math.hypot(dx, dy) < 12) ir(1);
    },
    aoPointercancel: () => { inicio = null; },
  }, imagens);

  const teclas = (ev) => {
    if (document.getElementById('camada').childElementCount) return;
    if (ev.key === 'ArrowRight') ir(1);
    else if (ev.key === 'ArrowLeft') ir(-1);
    else if (ev.key === 'Escape') terminar();
    else if ((ev.key === ' ' || ev.key === 'Enter') && !ev.target.closest?.('button')) { ev.preventDefault(); ir(1); }
  };
  addEventListener('keydown', teclas);

  const el = h('section', { classe: 'abe', 'aria-label': 'Abertura' }, palco, pular,
    h('div', { classe: 'abe-pe' }, legenda, h('div', { classe: 'abe-controles' }, h('ol', { classe: 'abe-pontos', 'aria-hidden': 'true' }, pontos), seguir)));
  if (INTRO.length) ir(1);
  return { el, aoEntrar() { if (!INTRO.length) terminar(); }, destruir() { removeEventListener('keydown', teclas); } };
}
