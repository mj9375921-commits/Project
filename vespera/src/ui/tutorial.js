// As dicas da Íris: uma por vez, com o assunto iluminado e o resto da tela em penumbra.
import { h, svg } from './base/dom.js';
import { botao } from './base/componentes.js';
import { retrato } from '../arte/retratos/index.js';
import { avaliar, texto } from '../engine/index.js';
import { TUTORIAL } from '../content/tutorial.js';

const FOLGA = 6;
const VAO = 14;

function acharAlvo(nome) {
  const visiveis = [...document.querySelectorAll(`[data-tut="${nome}"]`)].filter((x) => {
    const r = x.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !x.closest('.sai, [inert]') && getComputedStyle(x).visibility !== 'hidden';
  });
  return visiveis.at(-1) ?? null;
}

export function criarTutorial(ctx) {
  let atual = null;
  let vez = 0;
  let corrente = Promise.resolve();

  function mostrar(d) {
    return new Promise((pronto) => {
      const alvo = acharAlvo(d.alvo);
      alvo?.scrollIntoView({ block: 'nearest' });
      const antes = document.activeElement;
      const foco = h('div', { classe: 'tut-foco', 'aria-hidden': 'true' });
      const id = `tut-${d.id}`;
      let pronta = false;
      const fechar = (acao) => {
        if (!atual || !pronta) return;
        if (acao) { ctx.audio.sfx('toque'); ctx.agir({ tipo: 'tutorial', ...acao }); }
        encerrar();
      };
      const ok = botao({ texto: 'Entendi', tipo: 'principal', t: 'dica-ok', aoTocar: () => fechar({ id: d.id }) });
      const balao = h('div', { classe: 'tut-balao papel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id },
        h('div', { classe: 'tut-iris', 'aria-hidden': 'true' }, svg(retrato('iris', 'neutro'), 'tut-rosto')),
        h('div', { classe: 'tut-fala' }, h('strong', {}, 'Íris'), h('p', { id }, texto(d.texto, ctx.jogo))),
        h('div', { classe: 'tut-botoes' }, h('button', { type: 'button', classe: 'tut-pular', dados: { t: 'dica-pular' }, aoClick: () => fechar({ pular: true, id: d.id }) }, 'Pular dicas'), ok));
      const el = h('div', { classe: 'tut' }, foco, balao);

      function arrumar() {
        const r = alvo?.isConnected ? alvo.getBoundingClientRect() : null;
        foco.hidden = !r;
        el.classList.toggle('sem-alvo', !r);
        balao.style.maxHeight = '';
        balao.dataset.ponta = '';
        const L = innerWidth;
        const A = innerHeight;
        const largura = balao.offsetWidth;
        let altura = balao.offsetHeight;
        const prender = (v, tamanho, limite) => Math.max(8, Math.min(limite - tamanho - 8, v));
        let x = (L - largura) / 2;
        let y = (A - altura) / 2;
        if (r) {
          const topo = Math.max(3, r.top - FOLGA);
          const esq = Math.max(3, r.left - FOLGA);
          const caixa = { topo, esq, base: Math.min(A - 3, r.bottom + FOLGA), dir: Math.min(L - 3, r.right + FOLGA) };
          Object.assign(foco.style, { transform: `translate(${caixa.esq}px, ${caixa.topo}px)`, width: `${caixa.dir - caixa.esq}px`, height: `${caixa.base - caixa.topo}px` });
          const espaco = { baixo: A - caixa.base - VAO - 8, cima: caixa.topo - VAO - 8, esquerda: caixa.esq - VAO - 8, direita: L - caixa.dir - VAO - 8 };
          x = prender(r.left + r.width / 2 - largura / 2, largura, L);
          const lado = altura <= espaco.baixo ? 'baixo' : altura <= espaco.cima ? 'cima' : largura <= espaco.esquerda ? 'esquerda' : largura <= espaco.direita ? 'direita' : espaco.cima >= espaco.baixo ? 'cima' : 'baixo';
          if (lado === 'baixo' || lado === 'cima') {
            if (altura > espaco[lado]) { altura = Math.max(150, espaco[lado]); balao.style.maxHeight = `${altura}px`; }
            y = lado === 'baixo' ? caixa.base + VAO : caixa.topo - VAO - altura;
            balao.style.setProperty('--ponta', `${Math.max(18, Math.min(largura - 18, r.left + r.width / 2 - x))}px`);
          } else {
            x = lado === 'esquerda' ? caixa.esq - VAO - largura : caixa.dir + VAO;
            y = prender(r.top + r.height / 2 - altura / 2, altura, A);
            balao.style.setProperty('--ponta', `${Math.max(18, Math.min(altura - 18, r.top + r.height / 2 - y))}px`);
          }
          y = prender(y, altura, A);
          balao.dataset.ponta = lado;
        }
        balao.style.left = `${Math.round(x)}px`;
        balao.style.top = `${Math.round(y)}px`;
      }

      function tecla(ev) {
        if (document.getElementById('camada').lastElementChild !== el) return;
        if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); fechar({ id: d.id }); return; }
        if ((ev.key === ' ' || ev.key === 'Enter') && ev.repeat) { ev.preventDefault(); return; }
        if (ev.key !== 'Tab') return;
        ev.preventDefault();
        const itens = [...balao.querySelectorAll('button')];
        itens[(itens.indexOf(document.activeElement) + 1) % itens.length].focus();
      }

      function encerrar() {
        if (!atual) return;
        atual = null;
        removeEventListener('keydown', tecla, true);
        removeEventListener('resize', arrumar);
        relogios.forEach(clearTimeout);
        cancelAnimationFrame(quadro);
        el.remove();
        atras.forEach((x) => { x.inert = false; });
        if (antes?.isConnected) antes.focus({ preventScroll: true });
        pronto();
      }
      // Com a dica aberta, nem teclado nem leitor de tela alcançam o que está atrás dela.
      const atras = [document.getElementById('app'), document.getElementById('topo'), ...document.getElementById('camada').children].filter((x) => x && !x.inert);
      atras.forEach((x) => { x.inert = true; });
      atual = { encerrar };
      document.getElementById('camada').append(el);
      arrumar();
      // O alvo costuma estar terminando de entrar: a luz o acompanha até ele parar.
      const relogios = [setTimeout(() => { pronta = true; }, 150), setTimeout(arrumar, 700)];
      const inicio = performance.now();
      let quadro = requestAnimationFrame(function seguir(t) {
        arrumar();
        if (t - inicio < 500) quadro = requestAnimationFrame(seguir);
      });
      addEventListener('keydown', tecla, true);
      addEventListener('resize', arrumar);
      ok.focus({ preventScroll: true });
    });
  }

  return {
    /** Mostra, em sequência, as dicas deste gatilho que valem agora. Resolve quando a última se fecha. */
    gatilho(nome) {
      const minha = vez;
      corrente = corrente.then(async () => {
        for (const d of TUTORIAL.filter((x) => x.gatilho === nome)) {
          const e = ctx.jogo;
          if (minha !== vez || !e || e.tutorial.pular) return;
          if (!e.tutorial.visto[d.id] && avaliar(d.quando, e)) await mostrar(d);
        }
      });
      return corrente;
    },
    /** Fecha a dica aberta sem dá-la como vista e esquece as que estavam na fila. */
    parar() {
      vez += 1;
      atual?.encerrar();
    },
  };
}
