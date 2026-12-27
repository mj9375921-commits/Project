// O gabinete à noite: uma mesa com cinco objetos e a luminária que encerra o dia.
import { h, svg, espera, movimentoReduzido } from '../base/dom.js';
import { confirmar, dica, folha, numero } from '../base/componentes.js';
import { ler, gravar } from '../base/memoria.js';
import { icone } from '../../arte/icones.js';
import { fundoGabinete } from '../../arte/fundos.js';
import { mostrarFalas } from '../dialogo.js';
import { NOME_FAC, plural, trocarNoLugar } from '../menus/comum.js';
import { OBJETOS, vela } from './objetos.js';
import * as telefone from './telefone.js';
import * as mapa from './mapa.js';
import * as obras from './obras.js';
import * as armazem from './armazem.js';
import * as rua from './rua.js';

const FOLHAS = { telefone, mapa, obras, armazem, rua };
/** Pedaço da folha que a dica ilumina: pequeno, para o cartão caber ao lado. */
const FOCO = { telefone: '.tel-gente', mapa: '.map-abas', obras: '.obra-area li', armazem: '.arm-prateleira', rua: '.gab-linha' };
const NOMES = { telefone: 'Telefone', mapa: 'Mapa', obras: 'Obras', armazem: 'Armazém', rua: 'A rua' };

export function montar(ctx, inicial) {
  let p = inicial;
  let aberta = null; // { nome, folha, local }
  let ocupado = false;
  let conversa = null;
  let viva = true;

  const velas = h('div', { classe: 'gab-velas' });
  const bilhete = h('div', { classe: 'gab-bilhete papel' });
  const mesa = h('div', { classe: 'gab-mesa' });
  const el = h('section', { classe: 'gab', 'aria-label': 'Gabinete, noite' },
    h('div', { classe: 'gab-fundo', 'aria-hidden': 'true' }, svg(fundoGabinete({ luminaria: false }), 'gab-desenho')),
    h('div', { classe: 'gab-rola rola' }, h('div', { classe: 'gab-parede' }, bilhete, velas), mesa),
    h('div', { classe: 'gab-escuro', 'aria-hidden': 'true' }));

  const gastaVela = () => p.liberado.telefone || p.liberado.rua;

  function resumo(nome) {
    if (!p.liberado[nome]) return `Abre no dia ${p.destrava[nome]}`;
    if (nome === 'telefone') return 'Falar com as potências';
    if (nome === 'mapa') return 'Reservas e pedágios';
    if (nome === 'rua') return 'Festa, boatos, hora extra';
    if (nome === 'armazem') return p.armazem.ocupado ? `${p.armazem.ocupado} de ${p.armazem.capacidade} lugares` : 'Vazio';
    if (ctx.jogo.noite?.obra) return 'A de hoje já foi';
    const n = p.obras.filter((o) => o.disponivel).length;
    return n ? `${plural(n, 'cabe', 'cabem')} no bolso` : 'Nenhuma cabe no bolso';
  }

  function objeto(nome) {
    const livre = p.liberado[nome];
    const b = h('button', { type: 'button', classe: `gab-objeto ${nome} ${livre ? '' : 'fechado'}`.trim(), 'aria-disabled': livre ? null : 'true', dados: { t: `objeto-${nome}`, tut: nome }, aoClick: () => (livre ? abrir(nome) : dica(b, `Isto ainda não é da sua alçada. Abre na noite do dia ${p.destrava[nome]}.`)) },
      svg(OBJETOS[nome], 'gab-figura'),
      h('span', { classe: 'gab-etiqueta papel' }, h('strong', {}, !livre && svg(icone('cadeado')), NOMES[nome]), h('span', {}, resumo(nome))));
    return b;
  }

  function desenharMesa() {
    velas.hidden = !gastaVela();
    trocarNoLugar(velas, h('button', { type: 'button', classe: 'gab-castical', 'aria-label': `${plural(p.acoes, 'ação', 'ações')} de ${p.acoesMax} nesta noite`, dados: { t: 'velas' }, aoClick: (ev) => dica(ev.currentTarget, 'Cada vela é uma ação. Telefonema e saída à rua queimam uma. Obras, armazém e pedágios não gastam vela.') },
      h('span', { classe: 'gab-chamas' }, Array.from({ length: p.acoesMax }, (_, i) => svg(vela(i < p.acoes), 'gab-vela'))),
      h('span', { classe: 'gab-velas-texto' }, p.acoes ? plural(p.acoes, 'ação', 'ações') : 'Sem ações')));

    const { custeio, dividas } = p.previsao;
    const { dia, tesouro } = ctx.jogo;
    const hoje = dividas.filter((d) => d.dia <= dia).reduce((s, d) => s + d.valor, 0);
    const sobra = Math.round(tesouro - custeio - hoje);
    const conta = (rotulo, valor, tom = '') => h('li', { classe: tom }, h('span', {}, rotulo), h('strong', {}, valor));
    trocarNoLugar(bilhete, h('h2', {}, 'Contas da madrugada'), h('ul', {}, conta('Custeio da Torre', `−${numero(custeio)}`),
      dividas.map((d) => (d.dia <= dia ? conta(`Dívida: ${NOME_FAC[d.pot]}`, `−${numero(d.valor)}`, 'vence') : conta(`${NOME_FAC[d.pot]}: ${numero(d.valor)}`, d.dia - dia === 1 ? 'vence amanhã' : `em ${d.dia - dia} dias`, 'depois'))),
      conta('Amanhece com', sobra < 0 ? `−${numero(-sobra)}` : numero(sobra), sobra < 0 ? 'soma vermelho' : 'soma')));

    trocarNoLugar(mesa, Object.keys(FOLHAS).map(objeto),
      h('button', { type: 'button', classe: 'gab-objeto lampada', dados: { t: 'dormir', tut: 'dormir' }, aoClick: dormir }, svg(OBJETOS.lampada, 'gab-figura'), h('span', { classe: 'gab-etiqueta coral' }, h('strong', {}, 'Apagar a luz'), h('span', {}, 'Encerra o dia'))));
  }

  const conteudo = () => FOLHAS[aberta.nome].desenhar(ctx, p, { local: aberta.local, fazer, redesenhar: redesenharFolha });
  function focoDaDica() { const alvo = aberta.folha.corpo.querySelector(FOCO[aberta.nome]); if (alvo) alvo.dataset.tut = aberta.nome; }
  function redesenharFolha() { if (aberta) { trocarNoLugar(aberta.folha.corpo, conteudo()); focoDaDica(); } }

  function abrir(nome) {
    if (ocupado || aberta) return;
    ctx.audio.sfx('papel');
    aberta = { nome, local: {} };
    aberta.folha = folha({
      titulo: FOLHAS[nome].titulo, conteudo: conteudo(), larga: nome === 'mapa' || nome === 'obras', classe: `folha-gab folha-${nome}`, t: `folha-${nome}`,
      aoFechar: () => { aberta = null; if (viva) { desenharMesa(); mesa.querySelector(`[data-t="objeto-${nome}"]`)?.focus({ preventScroll: true }); } },
    });
    // A dica da folha aponta para dentro dela, não para o objeto que ficou embaixo.
    delete mesa.querySelector(`[data-tut="${nome}"]`)?.dataset.tut;
    focoDaDica();
    ctx.tutorial.gatilho(nome, p);
  }

  /** Faz a ação, mostra o efeito e a conversa, e só então pede o próximo passo. A folha segue aberta. */
  async function fazer(acao, { som, efeito, depois } = {}) {
    if (ocupado) return;
    ocupado = true;
    try {
      const r = ctx.agir(acao);
      if (!r.ok) return;
      if (som) ctx.audio.sfx(som);
      await efeito?.();
      if (!viva) return;
      conversa = mostrarFalas(ctx, r.falas, { lugar: acao.tipo === 'ligar' ? 'telefone' : 'noite' });
      await conversa;
      conversa = null;
      if (!viva) return;
      depois?.();
      ctx.avancar();
    } finally { ocupado = false; }
  }

  async function dormir() {
    if (ocupado || aberta) return;
    ocupado = true;
    // Pergunta uma vez por partida; depois disso a pessoa já sabe.
    if (p.acoes > 0 && gastaVela() && ler('luz') !== ctx.jogo.seed) {
      gravar('luz', ctx.jogo.seed);
      const vai = await confirmar({ titulo: 'Já vai dormir?', texto: `Ainda há ${plural(p.acoes, 'vela acesa', 'velas acesas')}: dá para telefonar ou descer à rua. O que sobra de uma noite não passa para a outra.`, sim: 'Apagar a luz', nao: 'Ficar mais um pouco' });
      if (!viva || !vai) { ocupado = false; return; }
    }
    ctx.audio.sfx('lampada');
    el.classList.add('apagada');
    await espera(movimentoReduzido() ? 60 : 480);
    if (!viva) return;
    ocupado = false;
    if (ctx.agir({ tipo: 'dormir' }).ok) ctx.avancar(); else el.classList.remove('apagada');
  }

  desenharMesa();
  return {
    el,
    atualizar(novo) { p = novo; el.classList.remove('apagada'); desenharMesa(); redesenharFolha(); },
    aoEntrar() { ctx.tutorial.gatilho('noite', p); },
    destruir() { viva = false; conversa?.fechar?.(); aberta?.folha.fechar(); },
  };
}
