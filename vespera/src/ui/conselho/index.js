// Conselho (dias 7 e 14) e Conferência (dia 21): nove delegados, cartas e votação.
import { h, svg, limpar } from '../base/dom.js';
import { botao, botaoIcone, dica, florins } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { retrato } from '../../arte/retratos/index.js';
import { fundo } from '../../arte/fundos.js';
import { RESOLUCOES } from '../../content/conselho.js';
import { mostrarFalas } from '../dialogo.js';
import { plural, pontos, trocarNoLugar } from '../menus/comum.js';
import { apurar } from './votacao.js';
import { arrastarCarta } from './arrastar.js';

export const NOME_CURTO = { tal: 'Talássia', bor: 'Boreal', mer: 'Meridiana', ves: 'Véspera', cardume: 'Cardume', salina: 'Salina', pomar: 'Pomar', vidro: 'Vidro', coral: 'Coral' };
/** Quem senta nas cadeiras das potências e da ilha, se o conteúdo não disser. */
const CADEIRA = { tal: 'cassandra', bor: 'anatol', mer: 'zaira', ves: 'otavio' };
export const rostoDe = (d) => d.retrato ?? CADEIRA[d.id] ?? d.id;
const NOME_CARTA = { favor: 'Favor', segredo: 'Segredo', ouro: 'Ouro', promessa: 'Promessa' };
const FORCA = ['fraco hoje', 'morno hoje', 'forte hoje', 'fortíssimo hoje'];

const lugarDe = (n) => (n > 0 ? `Sim ${n}` : n < 0 ? `Não ${-n}` : 'Indeciso');
const lugarPorExtenso = (n) => (n === 0 ? 'indeciso' : `${n > 0 ? 'a favor' : 'contra'}, força ${Math.abs(n)} de 3`);

/** Régua de −3 a +3: a barra cresce do meio para o lado do voto; o contorno mostra onde ela iria parar. */
function regua(posicao, destino) {
  const casa = (i) => (posicao < 0 ? i >= posicao && i < 0 : i > 0 && i <= posicao);
  return h('span', { classe: 'cons-regua', 'aria-hidden': 'true' }, [-3, -2, -1, 0, 1, 2, 3].map((i) => h('i', { classe: [i === 0 ? 'meio' : i < 0 ? 'nao' : 'sim', casa(i) && 'cheia', destino === i && destino !== posicao && 'destino'].filter(Boolean).join(' ') })));
}

export function montar(ctx, inicial) {
  let p = inicial;
  let carta = null;
  let trocando = false; // voltou a escolher lado ou projeto
  let ocupado = false;
  let viva = true;
  let conversa = null;
  let votacao = null;

  const placar = h('div', { classe: 'cons-placar', role: 'status', dados: { tut: 'placar' } });
  const plenario = h('div', { classe: 'cons-plenario', dados: { tut: 'delegados' } });
  const painel = h('div', { classe: 'cons-painel rola', dados: { tut: 'cartas' } });
  const corpo = h('div', { classe: 'cons-corpo' }, plenario, painel);
  const el = h('section', { classe: 'cons', 'aria-label': p.titulo },
    h('div', { classe: 'cons-fundo', 'aria-hidden': 'true' }, svg(fundo('conselho'), 'cons-desenho')),
    h('header', { classe: 'cons-topo' }, botaoIcone({ icone: 'pausa', rotulo: 'Pausa', t: 'pausa', aoTocar: () => ctx.abrirMenu('pausa') }), h('h1', {}, p.titulo), placar), corpo);

  const etapa = () => {
    if (p.final && (!p.projeto || trocando)) return 'projeto';
    if (p.final && !p.argumento) return 'argumento';
    if (!p.lado || trocando) return 'lado';
    return 'cartas';
  };
  const sinal = () => (p.lado === 'nao' ? -1 : 1);
  const jaJogou = () => p.delegados.some((d) => d.tocado);

  function mandar(acao, som) {
    if (ocupado) return null;
    const r = ctx.agir(acao);
    if (!r.ok) return null;
    if (som) ctx.audio.sfx(som);
    trocando = false;
    ctx.avancar();
    return r;
  }

  function escolherCarta(id) {
    carta = carta === id ? null : id;
    ctx.audio.sfx(carta ? 'papel' : 'cancela');
    desenhar();
  }

  function jogar(id, cartaUsada = carta) {
    const d = p.delegados.find((x) => x.id === id);
    if (!d || !cartaUsada || ocupado) return;
    if (!d.move[cartaUsada]) { dica(assento(id), `${NOME_CURTO[id]} já está todo do seu lado. Guarde a carta.`); return; }
    carta = null;
    if (mandar({ tipo: 'carta', carta: cartaUsada, delegado: id }, cartaUsada === 'ouro' ? 'moedas' : 'confirma')) {
      ctx.vibrar(20);
      assento(id)?.classList.add('mexeu');
    } else desenhar();
  }

  const assento = (id) => plenario.querySelector(`[data-t="delegado-${id}"]`);

  function delegado(d) {
    const passo = carta ? d.move[carta] : 0;
    const destino = carta ? Math.max(-3, Math.min(3, d.posicao + sinal() * passo)) : d.posicao;
    const favoravel = d.posicao * sinal();
    const humor = !p.lado ? 'neutro' : favoravel > 1 ? 'feliz' : favoravel < -1 ? 'bravo' : favoravel < 0 ? 'serio' : 'neutro';
    return h('button', {
      type: 'button', classe: ['cons-delegado', d.tocado && 'tocado', carta && (passo ? 'alvo' : 'parado')].filter(Boolean).join(' '), dados: { t: `delegado-${d.id}` },
      'aria-label': `${d.nome}, ${d.pais}: ${lugarPorExtenso(d.posicao)}. Prefere ${NOME_CARTA[d.gosta]}.${carta ? ` Com ${NOME_CARTA[carta]}, ${passo ? `iria para: ${lugarPorExtenso(destino)}` : 'não se move mais'}.` : ''}`,
      aoClick: (ev) => (carta ? jogar(d.id) : dica(ev.currentTarget, `${d.nome}, ${d.pais}. ${d.frase ? `“${d.frase}” ` : ''}Cede mais com a carta ${NOME_CARTA[d.gosta]}.`)),
    },
    h('span', { classe: 'cons-foto' }, svg(retrato(rostoDe(d), humor), 'cons-retrato')),
    h('span', { classe: 'cons-gosta', 'aria-hidden': 'true' }, svg(icone(d.gosta))),
    carta && h('span', { classe: 'cons-passo', 'aria-hidden': 'true' }, passo ? `+${passo}` : '0'),
    h('span', { classe: 'cons-nome' }, NOME_CURTO[d.id] ?? d.pais), regua(d.posicao, destino),
    h('span', { classe: `cons-lugar ${destino > 0 ? 'sim' : destino < 0 ? 'nao' : ''}` }, lugarDe(destino)));
  }

  function desenharPlacar() {
    const { sim, nao, neutro } = p.placar;
    const parte = (nome, n, desenho, classe) => h('span', { classe }, svg(icone(desenho)), h('span', {}, nome), h('strong', {}, String(n)));
    limpar(placar, h('span', { classe: 'so-leitor' }, 'Se votassem agora:'), parte('Sim', sim, 'voto_sim', 'sim'), parte('Não', nao, 'voto_nao', 'nao'), parte('Indecisos', neutro, 'voto_neutro', ''));
  }

  const ETAPAS = {
    lado() {
      const r = RESOLUCOES[p.id];
      const lado = (id, texto) => h('button', { type: 'button', classe: `cons-lado ${id}`, dados: { t: `lado-${id}` }, aoClick: () => mandar({ tipo: 'lado', lado: id }, 'carimbo') },
        svg(icone(`voto_${id}`), 'cons-lado-icone'), h('strong', {}, texto), r?.[id]?.resumo && h('span', {}, r[id].resumo));
      return [
        h('div', { classe: 'cons-pauta papel' }, h('h2', {}, 'A proposta'), h('p', {}, p.texto)),
        h('h2', { classe: 'cons-pergunta' }, 'Que lado você defende?'),
        h('div', { classe: 'cons-lados' }, lado('sim', 'Defender o Sim'), lado('nao', 'Defender o Não')),
        h('p', { classe: 'cons-nota' }, 'Você não vota: convence. Quem gosta de você já começa mais perto do seu lado.'),
      ];
    },
    projeto() {
      return [
        h('p', { classe: 'cons-pergunta' }, p.texto),
        h('div', { classe: 'cons-lista' }, p.projetos.map((x) => {
          const b = h('button', { type: 'button', classe: 'cons-projeto papel', 'aria-disabled': x.disponivel ? null : 'true', 'aria-pressed': p.projeto === x.id ? 'true' : null, dados: { t: `projeto-${x.id}` }, aoClick: () => (x.disponivel ? mandar({ tipo: 'projeto', id: x.id }, 'pagina') : dica(b, x.motivo)) },
            x.disponivel ? h('strong', {}, x.titulo) : h('strong', { classe: 'fechado' }, svg(icone('cadeado')), 'Uma proposta que ainda não é sua'),
            h('span', {}, x.disponivel ? x.texto : x.motivo));
          return b;
        })),
      ];
    },
    argumento() {
      const projeto = p.projetos.find((x) => x.id === p.projeto);
      return [
        h('div', { classe: 'cons-escolhido' }, h('span', {}, 'Seu projeto: ', h('strong', {}, projeto.titulo)), botao({ texto: 'Trocar', tipo: 'noite', t: 'trocar', aoTocar: () => { trocando = true; ctx.audio.sfx('pagina'); desenhar(); } })),
        h('h2', { classe: 'cons-pergunta' }, 'Com que discurso você abre?'),
        h('div', { classe: 'cons-lista' }, p.argumentos.map((a) => h('button', { type: 'button', classe: 'cons-projeto papel', dados: { t: `argumento-${a.id}` }, aoClick: () => mandar({ tipo: 'argumento', id: a.id }, 'martelo') },
          h('strong', {}, a.titulo, h('span', { classe: 'cons-forca' }, pontos(a.forca, 3), FORCA[a.forca])), h('span', {}, a.texto)))),
        h('p', { classe: 'cons-nota' }, 'O discurso só pega se o mundo der razão a ele. Um discurso fraco afasta gente.'),
      ];
    },
    cartas() {
      const escolhida = p.cartas.find((c) => c.id === carta);
      const fechar = p.projeto === 'mar_fechado';
      const semCarta = p.cartas.every((c) => !c.disponivel);
      const oque = fechar ? 'Não há mais o que votar. As cargas estão no fundo do canal, e a chave está na sua mão.'
        : escolhida ? `${escolhida.detalhe} Agora toque num delegado.`
          : p.jogadas < 1 ? 'Acabaram as jogadas. É hora de votar.'
            : semCarta ? 'Você não tem mais cartas para jogar. É hora de votar.' : 'Toque numa carta e depois no delegado que você quer convencer.';
      const lista = h('div', { classe: 'cons-cartas', role: 'group', 'aria-label': 'Suas cartas' }, p.cartas.map((c) => {
        const b = h('button', { type: 'button', classe: 'cons-carta papel', 'aria-pressed': String(c.id === carta), 'aria-disabled': c.disponivel ? null : 'true', dados: { t: `carta-${c.id}` }, 'aria-label': `${c.rotulo}, ${plural(c.qtd, 'carta', 'cartas')}. ${c.detalhe}`, aoClick: () => (c.disponivel ? escolherCarta(c.id) : dica(b, p.jogadas < 1 ? 'Acabaram as jogadas.' : c.id === 'ouro' ? 'Faltam florins: cada carta custa 60.' : `Você não tem carta ${c.rotulo}. ${COMO[c.id]}`)) },
          h('span', { classe: 'cons-carta-qtd' }, `${c.qtd}`), svg(icone(c.id), 'cons-carta-icone'), h('strong', {}, c.rotulo), c.id === 'ouro' && florins(60));
        return b;
      }));
      return [
        h('div', { classe: 'cons-escolhido' },
          h('span', {}, p.final ? ['Projeto: ', h('strong', {}, p.projetos.find((x) => x.id === p.projeto)?.titulo)] : ['Você defende o ', h('strong', {}, p.lado === 'sim' ? 'Sim' : 'Não')]),
          (fechar || (!p.final && !jaJogou())) && botao({ texto: 'Trocar', tipo: 'noite', t: 'trocar', aoTocar: () => { trocando = true; carta = null; ctx.audio.sfx('pagina'); desenhar(); } })),
        h('p', { classe: 'cons-guia', 'aria-live': 'polite' }, oque), !fechar && lista,
        h('div', { classe: 'cons-pe' },
          !fechar && h('span', { classe: 'cons-jogadas', 'aria-label': `${plural(p.jogadas, 'jogada', 'jogadas')} de ${p.jogadasMax ?? p.jogadas}` }, pontos(p.jogadas, Math.max(p.jogadasMax ?? 0, p.jogadas)), h('span', {}, p.jogadas === 1 ? '1 jogada' : `${p.jogadas} jogadas`)),
          botao({ texto: fechar ? 'Fechar o mar' : 'Votar', icone: fechar ? 'barrar' : 'voto_sim', tipo: fechar ? 'barrar' : 'principal', t: 'votar', aoTocar: votar })),
      ];
    },
  };

  let etapaAnterior = '';
  function desenhar() {
    const agora = etapa();
    if (agora !== 'cartas') carta = null;
    el.dataset.etapa = agora;
    el.classList.toggle('escolhendo', Boolean(carta));
    desenharPlacar();
    trocarNoLugar(plenario, agora === 'projeto' ? p.delegados.map((d) => h('span', { classe: 'cons-foto' }, svg(retrato(rostoDe(d)), 'cons-retrato'))) : p.delegados.map(delegado));
    if (agora !== etapaAnterior) { limpar(painel, ETAPAS[agora]()); painel.scrollTop = 0; } else trocarNoLugar(painel, ETAPAS[agora]());
    if (etapaAnterior && agora !== etapaAnterior) ctx.tutorial.gatilho('conselho', p);
    etapaAnterior = agora;
  }

  async function votar() {
    if (ocupado) return;
    const antes = p;
    const r = ctx.agir({ tipo: 'votar' });
    if (!r.ok) return;
    ocupado = true;
    carta = null;
    if (r.votos) {
      votacao = apurar(ctx, { p: antes, r, nomes: NOME_CURTO, rosto: rostoDe, el });
      await votacao.fim;
      if (!viva) return;
    } else ctx.audio.sfx('corrente_sobe');
    if (r.falas?.length) {
      conversa = mostrarFalas(ctx, r.falas, { lugar: 'conselho' });
      await conversa;
      if (!viva) return;
    }
    ctx.avancar();
  }

  const soltar = arrastarCarta(painel, {
    podePegar: (id) => !ocupado && p.cartas.find((c) => c.id === id)?.disponivel,
    aoPegar: (id) => { carta = id; el.classList.add('escolhendo'); trocarNoLugar(plenario, p.delegados.map(delegado)); },
    aoSoltar: (id, alvo) => { if (alvo) jogar(alvo, id); else { carta = null; desenhar(); } },
  });
  const teclas = (ev) => {
    if (ocupado || document.getElementById('camada').childElementCount) return;
    if (ev.key === 'Escape' && carta) { ev.stopImmediatePropagation(); escolherCarta(carta); }
  };
  addEventListener('keydown', teclas, true);

  desenhar();
  return {
    el,
    atualizar(novo) { p = novo; ocupado = false; votacao?.sair(); votacao = null; el.querySelector('h1').textContent = p.titulo; desenhar(); },
    aoEntrar() { ctx.tutorial.gatilho('conselho', p); },
    destruir() { viva = false; removeEventListener('keydown', teclas, true); soltar(); conversa?.fechar?.(); votacao?.sair(); },
  };
}

const COMO = {
  favor: 'Favores vêm de quem você ajuda.',
  segredo: 'Segredos vêm do telefone e dos porões.',
  promessa: 'Promessas se fazem ao telefone.',
};
