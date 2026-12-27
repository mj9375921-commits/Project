// Nova partida: a pessoa preenche e assina o próprio crachá da Torre da Corrente.
import { h, svg, espera, movimentoReduzido } from '../base/dom.js';
import { botao, folha, confirmar } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { retrato } from '../../arte/retratos/index.js';
import { ler, gravar } from '../base/memoria.js';
import { ROMANO, escudo, carimbo } from './comum.js';

const POSTOS = [{ id: 'm', cargo: 'Guardião', rosto: 'voce_m' }, { id: 'f', cargo: 'Guardiã', rosto: 'voce_f' }];
const MARES = [
  { id: 'historia', nome: 'História', icone: 'sol', texto: 'Mar calmo. Mais dinheiro, mais horas e as pistas em destaque.' },
  { id: 'diplomata', nome: 'Diplomata', icone: 'nublado', texto: 'O jogo como foi pensado. Toda decisão pesa.' },
  { id: 'vespera', nome: 'Véspera', icone: 'tempestade', texto: 'Mar grosso. Pouco dinheiro e um mundo de pavio curto.' },
];

export function abrirNova(ctx) {
  // Quem já jogou encontra as escolhas da última vez.
  const antes = { genero: 'f', dificuldade: 'diplomata', nome: '', semDicas: false, ...ler('cracha', {}) };

  const opcao = (grupo, valor, marcado, t, ...dentro) => h('label', { classe: `cra-opcao ${grupo}`, dados: { t } },
    h('input', { type: 'radio', classe: 'so-leitor', name: `cra-${grupo}`, value: valor, checked: marcado, aoChange: () => ctx.audio.sfx('toque') }),
    h('span', { classe: 'cra-cartao' }, dentro, h('span', { classe: 'cra-visto', 'aria-hidden': 'true' }, svg(icone('certo')))));

  const nome = h('input', {
    type: 'text', id: 'cra-nome', maxlength: 14, value: antes.nome, autocomplete: 'off', autocapitalize: 'words', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', placeholder: 'Pode ficar em branco',
    aoKeydown: (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); nome.blur(); } },
  });
  const semDicas = h('input', { type: 'checkbox', role: 'switch', classe: 'so-leitor', checked: antes.semDicas, aoChange: () => ctx.audio.sfx('toque') });
  const fotos = h('fieldset', { classe: 'cra-grupo cra-fotos' }, h('legend', {}, 'Quem assume o posto?'),
    POSTOS.map((p) => opcao('genero', p.id, p.id === antes.genero, `genero-${p.id}`, svg(retrato(p.rosto, 'neutro'), 'cra-foto'), h('span', { classe: 'cra-cargo' }, p.cargo))));
  const mares = h('fieldset', { classe: 'cra-grupo cra-mares' }, h('legend', {}, 'Como você quer o mar?'),
    MARES.map((m) => opcao('dificuldade', m.id, m.id === antes.dificuldade, `dificuldade-${m.id}`, svg(icone(m.icone), 'cra-mar'), h('span', { classe: 'cra-mar-nome' }, m.nome), h('span', { classe: 'cra-mar-texto' }, m.texto))));

  const salvo = ctx.temSalvo() && !ctx.salvo().fim ? ctx.salvo() : null;
  const cartao = h('form', { classe: 'cra', aoSubmit: (ev) => ev.preventDefault() },
    h('div', { classe: 'cra-topo' }, h('span', { classe: 'cra-furo', 'aria-hidden': 'true' }), escudo('ves', 'grande'), h('p', {}, h('strong', {}, 'República de Véspera'), h('span', {}, 'Torre da Corrente, posto de Vigia'))),
    fotos,
    h('div', { classe: 'cra-grupo cra-nome' }, h('label', { for: 'cra-nome' }, 'Nome no crachá ', h('span', {}, '(opcional)')), nome),
    mares,
    h('label', { classe: 'chave', dados: { t: 'sem-dicas' } }, semDicas, h('span', { classe: 'chave-trilho', 'aria-hidden': 'true' }), h('span', { classe: 'chave-texto' }, 'Já sei jogar', h('span', {}, 'Começa sem as dicas da Íris'))),
    salvo && h('p', { classe: 'cra-aviso' }, svg(icone('alerta')), h('span', {}, `Há uma partida guardada no dia ${salvo.dia}, Ato ${ROMANO[salvo.ato]}. Assinar um crachá novo apaga a antiga.`)));

  let assinando = false;
  async function assinar() {
    if (assinando) return;
    nome.blur();
    const valor = (grupo) => cartao.querySelector(`input[name="cra-${grupo}"]:checked`).value;
    // Pergunta agora, e não ao abrir: a partida pode ter chegado de outro aparelho com a folha já aberta.
    if (ctx.temSalvo() && !ctx.salvo().fim) {
      const { dia } = ctx.salvo();
      if (!(await confirmar({ titulo: 'Trocar de crachá?', texto: `Sua partida do dia ${dia} será apagada e uma nova começa do zero. Conquistas, finais e Almanaque continuam seus.`, sim: 'Assinar o novo', nao: 'Manter a antiga', perigo: true }))) return;
    }
    if (assinando) return;
    assinando = true;
    const escolhas = { genero: valor('genero'), dificuldade: valor('dificuldade'), nome: nome.value.trim().slice(0, 14) };
    gravar('cracha', { ...escolhas, semDicas: semDicas.checked });
    f.corpo.scrollTo({ top: 0 });
    cartao.append(carimbo('Em serviço', { bate: true, classe: 'cra-carimbo' }));
    ctx.audio.sfx('carimbo');
    ctx.vibrar(30);
    await espera(movimentoReduzido() ? 250 : 750);
    f.fechar();
    ctx.novo({ ...escolhas, pularTutorial: semDicas.checked });
  }

  const f = folha({ titulo: 'Seu crachá', classe: 'folha-cracha', t: 'nova-partida', conteudo: cartao, aoFechar: soltarTeclado, rodape: botao({ texto: 'Assinar o crachá', icone: 'certo', tipo: 'principal', t: 'comecar', aoTocar: assinar }) });

  // Teclado do celular: a folha encolhe para o que sobrou da tela, em vez de ficar escondida atrás dele.
  const visor = window.visualViewport;
  function ajustarAoTeclado() {
    const coberto = Math.max(0, innerHeight - visor.height - visor.offsetTop);
    f.el.style.marginBottom = coberto > 80 ? `${coberto}px` : '';
    f.el.style.maxHeight = coberto > 80 ? `${visor.height - 8}px` : '';
    if (coberto > 80 && document.activeElement === nome) nome.scrollIntoView({ block: 'center' });
  }
  function soltarTeclado() {
    visor?.removeEventListener('resize', ajustarAoTeclado);
    scrollTo(0, 0);
  }
  visor?.addEventListener('resize', ajustarAoTeclado);
  return f;
}
