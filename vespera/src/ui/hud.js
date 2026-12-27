// Barra superior: o painel da Torre. Os números que mudam saem voando do lugar do toque até o medidor.
import { h, svg, limpar, movimentoReduzido } from './base/dom.js';
import { barra, botaoIcone, comSinal, contador, dica, numero } from './base/componentes.js';
import { icone } from '../arte/icones.js';
import { brasao } from '../arte/brasoes.js';
import { NOME_FAC, plural } from './menus/comum.js';

const DIAS = 21;
const VOO = 460;
const POUCAS_HORAS = 2;
const LIDO = (v) => Math.round(v);

const FATO_REL = (pot) => (v) => `${NOME_FAC[pot]}: ${LIDO(v)} de 100. Sobe quando os navios dela passam e recebem ajuda, cai quando você barra, multa ou ofende. Em 0, ela ocupa o Estreito.`;
const MEDIDORES = [
  { chave: 'povo', nome: 'Povo', desenho: () => icone('povo'), cor: 'var(--mar-300)', tut: 'povo', perigo: (v) => v <= 20,
    fato: (v) => `Povo: ${LIDO(v)} de 100, o apoio da cidade. Sobe com pão, festa e obras, cai com comida cara e cofre vazio. Em 0, há revolta.` },
  { chave: 'tensao', nome: 'Tensão', desenho: () => icone('tensao'), cor: 'var(--coral)', tut: 'tensao', perigo: (v) => v >= 75, inverso: true,
    fato: (v) => `Tensão: ${LIDO(v)} de 100, o risco de guerra. Sobe toda noite e com armas que passam, cai com apreensões e bons telefonemas. Em 100, é guerra.` },
  ...['tal', 'bor', 'mer'].map((pot) => ({ chave: `rel.${pot}`, nome: NOME_FAC[pot], desenho: () => brasao(pot), cor: `var(--${pot}-c)`, fac: pot, perigo: (v) => v <= 20, fato: FATO_REL(pot) })),
];
const valorDe = (e, chave) => (chave.startsWith('rel.') ? e.rel[chave.slice(4)] : e[chave]);

export function criarHud(ctx) {
  let estado = null;
  let turno = null;
  let toque = null;
  const pecas = {};

  const marcaDia = h('span', { classe: 'hud-dia-n' });
  const marcaFaltam = h('span', { classe: 'hud-faltam' });
  const dia = h('button', { type: 'button', classe: 'hud-item hud-dia', aoClick: () => dica(dia, estado.dia < DIAS
    ? `Dia ${estado.dia} de ${DIAS}. O tratado que mantém o Estreito neutro vence à meia-noite do dia ${DIAS}.`
    : 'Último dia. O tratado vence hoje, à meia-noite.') }, marcaDia, marcaFaltam);

  const pontos = h('span', { classe: 'hud-pontos', 'aria-hidden': 'true' });
  const horasEmNumero = h('span', { classe: 'hud-horas-n', 'aria-hidden': 'true' });
  const horas = h('button', { type: 'button', classe: 'hud-item hud-horas', dados: { tut: 'horas' }, aoClick: () => dica(horas,
    `${turno.horas === 1 ? 'Resta' : 'Restam'} ${plural(turno.horas, 'hora', 'horas')} hoje. Cada navio resolvido gasta 1, e inspecionar gasta mais 1. Ninguém tem pressa: o relógio só anda quando você decide.`) }, svg(icone('hora')), pontos, horasEmNumero);

  const cofre = contador(0, (n) => numero(n));
  const tesouro = h('button', { type: 'button', classe: 'hud-item hud-tesouro', dados: { tut: 'tesouro' }, aoClick: () => dica(tesouro,
    `Tesouro: ${numero(estado.tesouro)} florins. Entra com pedágio e multas, sai toda noite com as contas da Torre. Três noites no vermelho e a Torre fecha.`) }, svg(icone('florim')), cofre);
  pecas.tesouro = { el: tesouro, atual: 0, por(v) { cofre.valor(v); tesouro.classList.toggle('perigo', v < 0); tesouro.setAttribute('aria-label', `Tesouro: ${numero(v)} florins`); } };

  function criarMedidor(m) {
    const n = contador(0);
    const nivel = barra({ rotulo: m.nome, cor: m.cor });
    nivel.setAttribute('aria-hidden', 'true');
    const el = h('button', { type: 'button', classe: 'hud-item hud-medidor', dados: { fac: m.fac, tut: m.tut }, aoClick: () => dica(el, m.fato(pecas[m.chave].atual)) },
      svg(m.desenho(), 'ico hud-ico'), h('span', { classe: 'hud-nome', 'aria-hidden': 'true' }, m.nome), n, svg(icone('alerta'), 'ico hud-alerta'), nivel);
    pecas[m.chave] = { el, atual: 0, inverso: m.inverso, por(v) {
      const mal = m.perigo(v);
      n.valor(v);
      nivel.valor(v);
      el.classList.toggle('perigo', mal);
      el.setAttribute('aria-label', `${m.nome}: ${LIDO(v)} de 100${mal ? ', em perigo' : ''}`);
    } };
    return el;
  }
  const [povo, tensao, ...relacoes] = MEDIDORES.map(criarMedidor);

  const medidores = h('div', { classe: 'hud-medidores' }, povo, tensao, h('div', { classe: 'hud-relacoes', dados: { tut: 'relacoes' } }, relacoes));
  const dentro = h('div', { classe: 'hud-dentro' }, dia, horas, tesouro, medidores,
    botaoIcone({ icone: 'pausa', rotulo: 'Pausa', t: 'pausa', classe: 'hud-pausa', aoTocar: () => { ctx.audio.sfx('toque'); ctx.abrirMenu('pausa'); } }));
  const ar = h('div', { classe: 'hud-ar', 'aria-hidden': 'true' });
  const el = h('header', { classe: 'hud', 'aria-label': 'Situação de Véspera' }, dentro, ar);

  const medir = () => document.documentElement.style.setProperty('--hud', `${el.hidden ? 0 : Math.round(dentro.getBoundingClientRect().height)}px`);
  if (typeof ResizeObserver === 'function') new ResizeObserver(medir).observe(dentro);

  // Sem origem combinada, os números partem de onde a pessoa tocou.
  addEventListener('pointerdown', (ev) => { toque = { x: ev.clientX, y: ev.clientY, quando: performance.now() }; }, { capture: true, passive: true });
  addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || el.hidden || ev.defaultPrevented || document.getElementById('camada').childElementCount) return;
    ctx.abrirMenu('pausa');
  });

  function marcarHoras(p) {
    turno = p?.tipo === 'navio' ? p : estado.turno;
    const mostra = Boolean(turno) && (p?.tipo === 'navio' || p?.momento === 'turno');
    horas.hidden = !mostra;
    if (!mostra) return;
    const { horas: restam, horasMax } = turno;
    horas.classList.toggle('poucas', restam <= POUCAS_HORAS);
    horas.setAttribute('aria-label', `Horas: ${restam === 1 ? 'resta' : 'restam'} ${restam} de ${horasMax}`);
    if (pontos.childElementCount !== horasMax) limpar(pontos, Array.from({ length: horasMax }, () => h('i')));
    horasEmNumero.textContent = String(restam);
    pontos.classList.toggle('muitos', horasMax > 9);
    [...pontos.children].forEach((x, i) => x.classList.toggle('apagada', i >= restam));
  }

  function voar(peca, { de, para }, partida, atraso) {
    const soma = Math.round(para) - Math.round(de);
    if (!soma) { peca.por(para); return; }
    const bom = (soma > 0) !== Boolean(peca.inverso);
    const ficha = h('span', { classe: `hud-voo ${bom ? 'bom' : 'ruim'}` }, svg(icone(soma > 0 ? 'mais' : 'menos')), comSinal(soma).slice(1));
    ar.append(ficha);
    const r = peca.el.getBoundingClientRect();
    const meia = ficha.offsetWidth / 2;
    // Em duas linhas, embaixo do Tesouro estão outros medidores: ali o número pousa à esquerda dele.
    const deLado = peca === pecas.tesouro && medidores.getBoundingClientRect().top >= r.bottom - 6
      && (horas.hidden || horas.getBoundingClientRect().right <= r.left - 2 * meia);
    const x = deLado ? r.left - 2 * meia - 2 : Math.max(4, Math.min(innerWidth - 2 * meia - 4, r.left + r.width / 2 - meia));
    const y = deLado ? r.top + (r.height - ficha.offsetHeight) / 2 : dentro.getBoundingClientRect().bottom + 9;
    const pousar = () => {
      if (peca.destino !== para) return;
      peca.destino = undefined;
      peca.por(para);
      if (!movimentoReduzido()) peca.el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    };
    peca.destino = para;
    const parado = `translate(${x}px, ${y}px)`;
    const longe = partida && !movimentoReduzido();
    const quadros = longe
      ? [{ transform: `translate(${partida.x - meia}px, ${partida.y}px) scale(.7)`, opacity: 0, easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: `translate(${(partida.x - meia + x) / 2}px, ${(partida.y + y) / 2}px) scale(1.25)`, opacity: 1, offset: .16 }, { transform: parado, opacity: 1, offset: .32 }, { transform: parado, opacity: 1, offset: .82 }, { transform: `translate(${x}px, ${y - 8}px)`, opacity: 0 }]
      : [{ transform: parado, opacity: 0 }, { transform: parado, opacity: 1, offset: .08 }, { transform: parado, opacity: 1, offset: .85 }, { transform: parado, opacity: 0 }];
    ficha.animate(quadros, { duration: VOO / .32, delay: atraso, fill: 'both' }).onfinish = () => ficha.remove();
    setTimeout(pousar, (longe ? VOO : 0) + atraso);
  }

  return {
    el,
    atualizar(e, p) {
      estado = e;
      marcaDia.textContent = `Dia ${e.dia}`;
      const faltam = DIAS - e.dia;
      marcaFaltam.textContent = faltam > 1 ? `faltam ${faltam}` : faltam === 1 ? 'falta 1' : 'o último';
      marcarHoras(p);
      for (const [chave, peca] of Object.entries(pecas)) {
        const v = valorDe(e, chave);
        peca.atual = v;
        if (peca.destino !== v) { peca.destino = undefined; peca.por(v); }
      }
    },
    mudar(deltas) {
      if (el.hidden) return;
      const partida = toque && performance.now() - toque.quando < 1500 ? toque : null;
      let ordem = 0;
      for (const d of deltas) {
        const peca = pecas[d.chave];
        if (!peca) continue;
        peca.atual = d.para;
        voar(peca, d, partida, 90 + 70 * ordem++);
      }
    },
    /** A próxima leva de números parte do meio deste elemento, e não do dedo. */
    partirDe(origem) {
      const r = origem.getBoundingClientRect();
      toque = { x: r.left + r.width / 2, y: r.top + r.height / 2, quando: performance.now() };
    },
    mostrar(sim) {
      el.hidden = !sim;
      if (!sim) ar.replaceChildren();
      medir();
    },
  };
}
