// Conversas: uma fala por vez, palavra por palavra, no ritmo de quem lê. Serve ao passo `evento` e a quem chamar `mostrarFalas`.
import { h, svg, limpar, movimentoReduzido } from './base/dom.js';
import { botao, botaoIcone } from './base/componentes.js';
import { icone } from '../arte/icones.js';
import { brasao } from '../arte/brasoes.js';
import { fundo } from '../arte/fundos.js';
import { retrato } from '../arte/retratos/index.js';
import { PERSONAGENS } from '../content/personagens.js';
import { texto as resolver } from '../engine/index.js';
import { NOME_BEM, NOME_FAC } from './menus/comum.js';

const RITMO = { normal: 1, rapida: 0.4, instantanea: 0 };
const PAUSA = [[/[.!?…]["”)]?$/, 260], [/[,;:]["”)]?$/, 110]];
const PALAVRA = 62;
const GUARDA = 260; // as escolhas ignoram o toque que ainda era de "seguir"
const ABRE = { radio: 'radio_abre', telefone: 'telefone' };
const FECHA = { radio: 'radio_fecha', telefone: 'telefone_desliga' };

const NOME_CARTA = { favor: 'carta Favor', segredo: 'carta Segredo', promessa: 'carta Promessa' };
/** O que a escolha mexe: desenho e nome de cada chave da previsão. */
function efeito(chave) {
  const [raiz, a, b] = chave.split('.');
  if (raiz === 'rel') return { desenho: brasao(a), nome: NOME_FAC[a], fac: a };
  if (raiz === 'cartas') return { desenho: icone(a), nome: NOME_CARTA[a] };
  if (raiz === 'estoque') return { desenho: icone(b), nome: `${NOME_BEM[b]} para ${NOME_FAC[a]}`, fac: a };
  if (raiz === 'armazem') return { desenho: icone(a), nome: `${NOME_BEM[a]} no armazém` };
  if (raiz === 'arsenal') return { desenho: icone('armas'), nome: `arsenal de ${NOME_FAC[a]}`, fac: a };
  return { tesouro: { desenho: icone('florim'), nome: 'florins' }, povo: { desenho: icone('povo'), nome: 'Povo' }, tensao: { desenho: icone('tensao'), nome: 'Tensão' }, horas: { desenho: icone('hora'), nome: 'horas' } }[raiz] ?? null;
}

function criarConversa(ctx, { lugar = 'gabinete', capitao = null, sobreCena = false, crise = false, retraido = false }) {
  let vivo = true;
  let calar = null;
  let relogio = 0;
  let passar = null;      // o que o próximo toque faz
  let ultimo = {};
  const lados = { esq: h('div', { classe: 'dlg-retrato esq', 'aria-hidden': 'true' }), dir: h('div', { classe: 'dlg-retrato dir', 'aria-hidden': 'true' }) };
  const placa = h('header', { classe: 'dlg-placa' });
  const linha = h('p', { classe: 'dlg-texto rola', 'aria-hidden': 'true' });
  const ouvido = h('p', { classe: 'so-leitor', 'aria-live': 'polite' });
  const seguir = botaoIcone({ icone: 'seta', rotulo: 'Seguir', classe: 'dlg-seguir', aoTocar: (ev) => { ev.stopPropagation(); avancar(); } });
  const saltar = botao({ texto: 'Pular conversa', tipo: 'noite', t: 'pular-falas', aoTocar: () => { pulou = true; avancar(); if (passar) avancar(); } });
  saltar.classList.add('dlg-pular');
  const papel = h('div', { classe: 'dlg-papel papel' }, crise && h('p', { classe: 'dlg-crise' }, svg(icone('alerta')), 'Crise'), placa, linha, ouvido, seguir);
  const escolhas = h('div', { classe: 'dlg-escolhas rola', role: 'group', 'aria-label': 'Escolhas' });
  const el = h('section', { classe: `dialogo ${sobreCena ? 'sobre-cena' : ''} ${retraido ? 'retraido' : ''}`, 'aria-label': 'Conversa', dados: { lugar }, aoClick: (ev) => { if (!ev.target.closest('button')) avancar(); } },
    !sobreCena && h('div', { classe: 'dlg-fundo', 'aria-hidden': 'true' }, svg(fundo(lugar), 'dlg-fundo-svg')),
    h('div', { classe: 'dlg-palco' }, lados.esq, lados.dir), saltar, h('div', { classe: 'dlg-mesa' }, papel, escolhas));
  let pulou = false;
  seguir.dataset.foco = '';

  function quemE(f) {
    if (f.quem === 'voce') return { nome: ctx.jogo?.nome || 'Você', cargo: resolver('{Guardião|Guardiã} do Estreito', ctx.jogo), fac: 'ves', rosto: `voce_${ctx.jogo?.genero ?? 'f'}`, lado: 'dir' };
    if (f.quem === 'capitao') return { nome: capitao?.nome ?? 'Voz no rádio', cargo: 'No comando do navio', fac: capitao?.retrato?.slice(4, 7) ?? 'sem', rosto: capitao?.retrato ?? 'cap_sem1', lado: 'esq' };
    const x = PERSONAGENS[f.quem];
    return { nome: x?.nome ?? 'Véspera', cargo: x?.cargo ?? '', fac: x?.faccao ?? 'ves', rosto: f.quem, lado: 'esq' };
  }

  function porRetrato(quem, humor) {
    const chave = `${quem.rosto}/${humor}`;
    const lado = lados[quem.lado];
    lados.esq.classList.toggle('calado', quem.lado !== 'esq');
    lados.dir.classList.toggle('calado', quem.lado !== 'dir');
    if (lado.dataset.chave === chave) return;
    const mesmoRosto = ultimo[quem.lado] === quem.rosto;
    ultimo[quem.lado] = quem.rosto;
    lado.dataset.chave = chave;
    lado.dataset.fac = quem.fac;
    const novo = svg(retrato(quem.rosto, humor), 'dlg-rosto');
    const velhos = [...lado.children];
    lado.append(novo);
    const calmo = movimentoReduzido();
    novo.animate(mesmoRosto || calmo ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${quem.lado === 'esq' ? -26 : 26}px)` }, { opacity: 1, transform: 'none' }], { duration: calmo ? 80 : mesmoRosto ? 150 : 240, easing: 'ease-out' }).onfinish = () => velhos.forEach((v) => v.remove());
  }

  function mostrarTexto(texto, aoFim) {
    const palavras = texto.split(' ');
    const partes = palavras.map((w) => h('span', { classe: 'dlg-palavra' }, w));
    limpar(linha, partes.flatMap((s, i) => (i ? [' ', s] : [s])));
    const fator = RITMO[ctx.ajustes.ler('velocidade')] ?? 1;
    let i = 0;
    const completar = () => {
      clearTimeout(relogio);
      partes.forEach((s) => s.classList.add('dita'));
      calar?.();
      calar = null;
      el.classList.remove('falando');
      passar = null;
      aoFim();
    };
    if (!fator || pulou) { completar(); return; }
    el.classList.add('falando');
    passar = completar;
    const uma = () => {
      partes[i].classList.add('dita');
      const pausa = PAUSA.find(([forma]) => forma.test(palavras[i]))?.[1] ?? 0;
      i += 1;
      relogio = setTimeout(i < partes.length ? uma : completar, (PALAVRA + pausa) * fator);
    };
    uma();
  }

  /** Mostra uma fala; resolve quando a pessoa pede a próxima (ou assim que o texto termina, se `esperar` for falso). */
  function dizer(f, esperar) {
    return new Promise((pronto) => {
      if (!vivo) return;
      const narrador = f.quem === 'narrador';
      const quem = quemE(f);
      el.classList.toggle('narrador', narrador);
      if (narrador) { lados.esq.classList.add('calado'); lados.dir.classList.add('calado'); limpar(placa); } else {
        porRetrato(quem, f.humor ?? 'neutro');
        placa.dataset.fac = quem.fac;
        papel.dataset.lado = quem.lado;
        limpar(placa, svg(brasao(quem.fac), 'dlg-brasao'), h('span', {}, h('strong', {}, quem.nome), h('span', { classe: 'dlg-cargo' }, quem.cargo)));
      }
      ouvido.textContent = narrador ? f.texto : `${quem.nome}: ${f.texto}`;
      if (!pulou && !narrador) calar = ctx.audio.voz(f.quem === 'capitao' ? quem.rosto : f.quem, f.texto, { humor: f.humor, lugar }) ?? null;
      mostrarTexto(f.texto, () => {
        if (!esperar || pulou) { pronto(); return; }
        el.classList.add('espera');
        passar = () => { passar = null; el.classList.remove('espera'); pronto(); };
      });
    });
  }

  function avancar() {
    if (!vivo || !passar) return;
    if (el.classList.contains('espera')) ctx.audio.sfx('toque', { volume: 0.35 });
    passar();
  }

  function tecla(ev) {
    const camada = document.getElementById('camada');
    const aberta = camada.lastElementChild;
    if (aberta && aberta !== el) return;
    if (ev.key === ' ' || ev.key === 'Enter') {
      const alvo = document.activeElement;
      if (!passar && el.contains(alvo) && alvo.closest('.dlg-escolhas')) { if (ev.repeat) ev.preventDefault(); return; }
      if (alvo === saltar && !ev.repeat) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (!ev.repeat) avancar();
    } else if (/^[1-9]$/.test(ev.key)) escolhas.querySelectorAll('.botao')[Number(ev.key) - 1]?.click();
    else if (ev.key === 'Tab' && aberta === el) {
      const itens = [...el.querySelectorAll('button')].filter((b) => b.offsetParent);
      const i = itens.indexOf(document.activeElement);
      const j = i + (ev.shiftKey ? -1 : 1);
      if (i < 0 || j < 0 || j >= itens.length) { ev.preventDefault(); itens.at(ev.shiftKey ? -1 : 0)?.focus(); }
    }
  }
  addEventListener('keydown', tecla, true);

  return {
    el,
    async falar(falas, { prenderUltima = true } = {}) {
      pulou = false;
      saltar.hidden = falas.length < 2;
      for (const [i, f] of falas.entries()) {
        const ultima = i === falas.length - 1;
        if (ultima) { saltar.hidden = true; }
        await dizer(f, !ultima || prenderUltima);
        // Pular leva até a última fala, que ainda espera a pessoa.
        if (ultima && prenderUltima && pulou) { pulou = false; el.classList.add('espera'); await new Promise((r) => { passar = () => { passar = null; el.classList.remove('espera'); r(); }; }); }
      }
    },
    /** Resolve com a escolha tocada. */
    escolher(lista) {
      return new Promise((pronto) => {
        const desde = performance.now();
        const historia = ctx.jogo.dificuldade === 'historia';
        let feito = false;
        el.classList.add('escolhendo');
        limpar(escolhas, lista.map((x, i) => {
          const previstos = x.previsao.map((v) => ({ ...v, ...efeito(v.chave) })).filter((v) => v.nome);
          const b = botao({ texto: x.texto, t: `escolha-${x.indice}`, desativado: !x.disponivel, motivo: x.motivo, detalhe: x.disponivel ? null : x.motivo, atalho: i + 1, largo: true, aoTocar: () => {
            if (feito || performance.now() - desde < GUARDA) return;
            feito = true;
            b.classList.add('escolhida');
            pronto(x);
          } });
          b.classList.add('dlg-escolha');
          b.style.setProperty('--ordem', i);
          if (previstos.length) b.append(h('span', { classe: 'dlg-previsao' }, h('span', { classe: 'so-leitor' }, `Mexe com: ${previstos.map((v) => v.nome + (historia ? { 1: ' (sobe)', '-1': ' (cai)', 0: ' (incerto)' }[v.sinal] : '')).join(', ')}`),
            previstos.map((v) => h('span', { classe: 'dlg-efeito', dados: { fac: v.fac }, 'aria-hidden': 'true', title: v.nome }, svg(v.desenho), historia && (v.sinal ? svg(icone(v.sinal > 0 ? 'mais' : 'menos'), `ico dlg-sinal ${(v.sinal > 0) === (v.chave !== 'tensao') ? 'bom' : 'ruim'}`) : h('span', { classe: 'dlg-sinal' }, '?'))))));
          return b;
        }));
        if (el.contains(document.activeElement)) { escolhas.tabIndex = -1; escolhas.focus({ preventScroll: true }); }
      });
    },
    recolher() { el.classList.remove('escolhendo'); escolhas.replaceChildren(); seguir.focus({ preventScroll: true }); },
    destruir() {
      vivo = false;
      clearTimeout(relogio);
      calar?.();
      removeEventListener('keydown', tecla, true);
    },
  };
}

export function montar(ctx, p) {
  const doTurno = p.momento === 'turno';
  const conversa = criarConversa(ctx, { lugar: p.lugar, capitao: p.capitao, sobreCena: doTurno, crise: p.classe === 'crise' });
  const { el } = conversa;
  let vivo = true;

  async function correr() {
    if (ABRE[p.lugar]) ctx.audio.sfx(ABRE[p.lugar], { volume: 0.6 });
    if (p.classe === 'crise') ctx.audio.sfx('suspense', { volume: 0.7 });
    await conversa.falar(p.falas, { prenderUltima: false });
    if (!vivo) return;
    const x = await conversa.escolher(p.escolhas);
    if (!vivo) return;
    ctx.audio.sfx('confirma');
    const r = ctx.agir({ tipo: 'escolha', indice: x.indice });
    if (!r.ok) { conversa.recolher(); correrDeNovo(); return; }
    el.classList.add('fala-em-curso');
    await new Promise((pronto) => { setTimeout(pronto, movimentoReduzido() ? 0 : 180); });
    if (!vivo) return;
    if (r.falas.length) { conversa.recolher(); await conversa.falar(r.falas); }
    if (!vivo) return;
    if (FECHA[p.lugar]) ctx.audio.sfx(FECHA[p.lugar], { volume: 0.6 });
    ctx.avancar();
  }
  // O motor recusou a escolha (não deveria acontecer): oferece as mesmas de novo.
  function correrDeNovo() { p = { ...p, falas: p.falas.slice(-1) }; correr(); }

  return {
    el,
    aoEntrar() {
      if (doTurno) ctx.cena.enquadrar({ topo: 0, direita: 0, baixo: Math.round(innerHeight * 0.4), esquerda: 0 });
      correr();
    },
    destruir() { vivo = false; conversa.destruir(); },
  };
}

/**
 * Mostra falas por cima da tela atual, com o mesmo diálogo dos eventos. Resolve quando a pessoa passa da última.
 * A promessa tem `fechar()`, para quem precisar tirar a camada antes da hora.
 */
export function mostrarFalas(ctx, falas = [], { lugar = 'gabinete', navio = null } = {}) {
  let fechar = () => {};
  const promessa = !falas.length ? Promise.resolve() : new Promise((pronto) => {
    const antes = document.activeElement;
    const tela = document.querySelector('#app > .tela:not(.sai)');
    const conversa = criarConversa(ctx, { lugar, capitao: navio?.capitao, sobreCena: lugar === 'mar', retraido: true });
    conversa.el.classList.add('fala-em-curso', 'sobreposto');
    conversa.el.setAttribute('role', 'dialog');
    conversa.el.setAttribute('aria-modal', 'true');
    // Se a tela de onde veio sair do palco, a conversa vai junto.
    const vigia = new MutationObserver(() => { if (tela && (!tela.isConnected || tela.classList.contains('sai'))) fechar(); });
    if (tela) { vigia.observe(tela.parentElement, { childList: true }); vigia.observe(tela, { attributes: true, attributeFilter: ['class'] }); }
    let aberta = true;
    fechar = () => {
      if (!aberta) return;
      aberta = false;
      vigia.disconnect();
      conversa.destruir();
      conversa.el.remove();
      if (antes?.isConnected) antes.focus({ preventScroll: true });
      pronto();
    };
    document.getElementById('camada').append(conversa.el);
    conversa.el.querySelector('[data-foco]').focus({ preventScroll: true });
    conversa.falar(falas).then(() => fechar());
  });
  promessa.fechar = () => fechar();
  return promessa;
}
