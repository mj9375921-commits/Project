// Relatório: uma folha do livro-caixa da Torre sobre a cidade à noite. As contas se somam na frente da pessoa.
import { h, svg, movimentoReduzido } from './base/dom.js';
import { botao, comSinal, contador, numero } from './base/componentes.js';
import { icone } from '../arte/icones.js';
import { NOME_BEM, NOME_FAC, SITUACAO, escudo, plural } from './menus/comum.js';

const RITMO = 330;

export function montar(ctx, passo) {
  const { dia, linhas, saldo, tesouro, mundo, notas, estat } = passo;
  const comMenos = (n) => (Math.round(n) < 0 ? `−${numero(-n)}` : numero(n));
  const soma = contador(0, comSinal);
  const cofre = contador(tesouro - saldo, comMenos);
  const relogios = [];
  let pronto = false;
  let saiu = false;

  const itens = linhas.map((l) => h('tr', { classe: `raz-linha ${l.valor < 0 ? 'sai' : l.valor > 0 ? 'entra' : ''}` }, h('th', { scope: 'row' }, l.rotulo), h('td', {}, comSinal(l.valor))));
  const total = h('tr', { classe: 'raz-soma' }, h('th', { scope: 'row' }, 'Saldo do dia'), h('td', {}, soma));
  const cofreLinha = h('p', { classe: `raz-cofre ${tesouro < 0 ? 'vermelho' : ''}` }, h('span', {}, svg(icone('florim')), 'No cofre'), h('strong', {}, cofre));

  const porPotencia = new Map();
  mundo.forEach((m) => { if (!porPotencia.has(m.pot)) porPotencia.set(m.pot, []); porPotencia.get(m.pot).push(m); });
  const movimento = ({ de, para }) => (para > de ? ['mais', 'subiu', 'sobe'] : para < de ? ['menos', 'caiu', 'desce'] : null);
  const estoque = (m) => {
    const s = SITUACAO[m.situacao] ?? SITUACAO.abastecida;
    const mov = movimento(m);
    return h('li', { classe: `raz-bem ${s.tom}` },
      svg(icone(m.bem)), h('span', { classe: 'raz-bem-nome' }, NOME_BEM[m.bem]),
      h('span', { classe: 'raz-bem-qtd' }, mov ? `${m.de} para ${m.para}` : `segue em ${m.para}`),
      h('span', { classe: 'raz-bem-situacao' }, svg(icone(s.icone)), s.texto));
  };
  const blocoMundo = porPotencia.size > 0 && h('section', { classe: 'raz-mundo' }, h('h2', {}, 'O mundo esta noite'), h('p', { classe: 'raz-ajuda' }, 'Reservas de 0 a 10. Toda noite cada potência gasta 1 de cada.'),
    h('div', { classe: 'raz-potencias' }, [...porPotencia].map(([pot, lista]) => h('section', { classe: 'raz-pot', dados: { fac: pot } }, h('h3', {}, escudo(pot), NOME_FAC[pot]), h('ul', {}, lista.map(estoque))))));

  const conta = (n, um, varios, nome, tom = '') => h('li', { classe: tom }, svg(icone(nome)), h('strong', {}, String(n)), h('span', {}, n === 1 ? um : varios));
  const papel = h('article', { classe: 'raz papel' },
    h('header', { classe: 'raz-cabeca' }, h('h1', {}, 'Livro-caixa'), h('p', {}, `Dia ${dia}`)),
    h('ul', { classe: 'raz-estat', 'aria-label': `${plural(estat.navios, 'navio', 'navios')}, ${plural(estat.acertos, 'mentira descoberta', 'mentiras descobertas')}, ${plural(estat.infracoes, 'infração', 'infrações')}` },
      conta(estat.navios, 'navio', 'navios', 'ancora'), conta(estat.acertos, 'mentira achada', 'mentiras achadas', 'inspecionar', 'bom'), conta(estat.infracoes, 'infração', 'infrações', 'alerta', estat.infracoes ? 'ruim' : '')),
    h('table', { classe: 'raz-contas' }, h('caption', { classe: 'so-leitor' }, 'Contas do dia, em florins'), h('tbody', {}, itens, total)),
    cofreLinha,
    notas.length > 0 && h('ul', { classe: 'raz-notas' }, notas.map((n) => h('li', {}, n))),
    blocoMundo);

  function mostrarTudo() {
    pronto = true;
    relogios.splice(0).forEach(clearTimeout);
    itens.forEach((i) => i.classList.add('posta'));
    total.classList.add('posta');
    cofreLinha.classList.add('posta');
    soma.valor(saldo);
    cofre.valor(tesouro);
  }

  function somar() {
    if (movimentoReduzido()) { mostrarTudo(); return; }
    let parcial = 0;
    total.classList.add('posta');
    linhas.forEach((l, i) => relogios.push(setTimeout(() => {
      itens[i].classList.add('posta');
      parcial += l.valor;
      soma.valor(parcial);
      ctx.audio.sfx(l.valor >= 0 ? 'moeda' : 'papel', { volume: 0.7 });
    }, 260 + i * RITMO)));
    relogios.push(setTimeout(() => { mostrarTudo(); ctx.audio.sfx(saldo >= 0 ? 'moedas' : 'carimbo', { volume: 0.8 }); }, 380 + linhas.length * RITMO));
  }

  function seguir() {
    if (saiu) return;
    saiu = true;
    ctx.audio.sfx('pagina');
    if (ctx.agir({ tipo: 'seguir' }).ok) ctx.avancar(); else saiu = false;
  }

  const botaoSeguir = botao({ texto: 'Fechar o livro', icone: 'lua', tipo: 'principal', t: 'seguir', aoTocar: seguir });
  botaoSeguir.dataset.foco = '';
  const el = h('section', { classe: 'relatorio', 'aria-label': `Relatório do dia ${dia}`, aoPointerdown: () => { if (!pronto) mostrarTudo(); } },
    h('div', { classe: 'manha-rola rola' }, papel), h('footer', { classe: 'pe-tela' }, botaoSeguir));

  return {
    el,
    aoEntrar() { ctx.audio.sfx('papel'); ctx.cena.enquadrar({ topo: 0, direita: 0, baixo: 0, esquerda: 0 }); somar(); },
    destruir() { relogios.forEach(clearTimeout); },
  };
}
