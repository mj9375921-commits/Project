// A ficha do navio: papel de alfândega. Só desenha; quem decide é index.js.
import { h, svg } from '../base/dom.js';
import { florins } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { bandeira, brasao } from '../../arte/brasoes.js';
import { NOME_BEM, NOME_FAC, plural } from '../menus/comum.js';

const NOME_TIPO = {
  cargueiro: 'Cargueiro', petroleiro: 'Petroleiro', graneleiro: 'Graneleiro', conteineres: 'Porta-contêineres', pesqueiro: 'Pesqueiro',
  guerra: 'Navio de guerra', passageiros: 'Navio de passageiros', pesquisa: 'Navio de pesquisa', rebocador: 'Rebocador', veleiro: 'Veleiro',
  fantasma: 'Cargueiro',
};
export const nomeDoTipo = (tipo) => NOME_TIPO[tipo] ?? 'Navio';
const CURTO = { ...NOME_FAC, bor: 'Boreal' };
const PASSE = { diplomatico: ['promessa', 'Passe diplomático'], urgente: ['alerta', 'Carga urgente'] };
const CONTEUDO = { armas: 'armas', mercadoria: 'armazem', pessoas: 'passageiros' };
const TEM_PRECO = ['energia', 'comida', 'industria'];
const MARCAS = 5;

const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function via({ tipo, bandeira: b, especial }) {
  if (b === 'sem' || especial) return 'amarela';
  return { guerra: 'azul', passageiros: 'rosa', pesqueiro: 'verde', pesquisa: 'verde' }[tipo] ?? '';
}

/** Marcas que se contam de relance: caixotes da carga, ou graus da régua do calado. */
function marcas(quantas, classe) {
  return h('span', { classe: `marcas ${classe}`, 'aria-hidden': 'true' }, Array.from({ length: Math.max(MARCAS, quantas) }, (_, i) => h('i', { classe: i < quantas ? 'cheia' : '' })));
}

const faccao = (fac) => h('span', { classe: 'fac', dados: { fac } }, svg(brasao(fac)), CURTO[fac]);

function camposDe(p) {
  const n = p.navio;
  const temPreco = TEM_PRECO.includes(n.carga);
  const lista = [
    { id: 'bandeira', desenho: svg(bandeira(n.bandeira), 'campo-bandeira'), rotulo: 'Bandeira', valor: NOME_FAC[n.bandeira] },
    { id: 'registro', icone: 'registro', rotulo: 'Registro', valor: n.registro },
    { id: 'rota', icone: 'rota', rotulo: 'Rota', largo: true, valor: h('span', { classe: 'rota' }, faccao(n.origem), svg(icone('seta')), h('span', { classe: 'so-leitor' }, ' para '), faccao(n.destino)), nota: falta(p.necessidade) },
    { id: 'carga', icone: n.carga, rotulo: temPreco ? `Carga: ${NOME_BEM[n.carga]}` : 'Carga', largo: true, valor: maiuscula(n.cargaTexto), lado: h('span', { classe: 'conta' }, marcas(n.qtd, 'caixotes'), h('b', {}, n.qtd)) },
    { id: 'valor', icone: 'valor', rotulo: 'Valor declarado', valor: florins(n.valor), nota: temPreco && n.campos.includes('valor') && h('span', { classe: 'nota' }, `Preço do dia: ${Math.round(p.mercado[n.carga])} por unidade`) },
  ];
  if (n.calado != null) lista.push({ id: 'calado', icone: 'calado', rotulo: 'Calado', valor: h('span', { classe: 'conta' }, h('b', {}, n.calado), marcas(n.calado, 'regua')), nota: p.clima === 'tempestade' && h('span', { classe: 'nota' }, 'Tempestade: 1 a mais é normal') });
  if (n.transponder != null) lista.push({ id: 'transponder', icone: 'transponder', rotulo: 'Transponder', valor: h('span', { classe: n.transponder ? '' : 'mudo' }, n.transponder ? 'Ligado' : 'Desligado') });
  if (n.tripulacao != null) lista.push({ id: 'tripulacao', icone: 'tripulacao', rotulo: 'Tripulação', valor: plural(n.tripulacao, 'pessoa', 'pessoas') });
  return lista;
}

function falta(precisa) {
  if (!precisa || precisa.situacao === 'abastecida') return null;
  const semNada = precisa.situacao === 'falta';
  return h('span', { classe: `nota falta ${semNada ? 'grave' : ''}` }, svg(icone(precisa.bem)), `${CURTO[precisa.pot]} está ${semNada ? 'em falta de' : 'com pouca'} ${NOME_BEM[precisa.bem]}`);
}

/** O que a inspeção ou a acusação achou. */
function laudo(n) {
  const grave = n.achados.some((a) => a.grave);
  return h('section', { classe: `laudo ${grave ? 'grave' : 'limpo'}`, 'aria-label': 'Laudo' },
    h('h2', {}, 'Laudo', h('span', { classe: 'laudo-selo' }, grave ? 'Irregular' : 'Em ordem')),
    h('ul', {}, n.achados.map((a) => h('li', {}, svg(icone(a.campo ? 'errado' : CONTEUDO[n.conteudo] ?? (a.grave ? 'alerta' : 'certo'))), h('span', {}, a.texto))),
      n.suborno > 0 && h('li', { classe: 'suborno' }, svg(icone('ouro')), h('span', {}, 'O capitão oferece ', florins(n.suborno), ' pelo seu silêncio.'))));
}

/** aoTocarCampo(campo, elemento): só para campos que podem ser acusados agora. */
export function criarFicha(p, aoTocarCampo) {
  const n = p.navio;
  const alertaDe = (campo) => n.alertas.filter((a) => a.campo === campo);
  const mentiu = (campo) => n.achados.some((a) => a.campo === campo);
  const aviso = (a) => h('span', { classe: 'nota marca-alerta' }, svg(icone('alerta')), a.texto);

  const campos = camposDe(p).map((c) => {
    const acusavel = p.acusavel && n.campos.includes(c.id);
    const el = h(acusavel ? 'button' : 'div', {
      type: acusavel && 'button', 'aria-haspopup': acusavel && 'dialog', title: acusavel && 'Tocar para acusar',
      classe: ['campo', c.largo && 'largo', acusavel && 'acusavel', alertaDe(c.id).length && 'marcado', mentiu(c.id) && 'mentiu'].filter(Boolean).join(' '),
      dados: { t: `campo-${c.id}`, tut: c.id }, aoClick: acusavel && (() => aoTocarCampo(c.id, el)),
    },
    c.desenho ?? svg(icone(c.icone), 'ico campo-ico'),
    h('span', { classe: 'campo-corpo' }, h('span', { classe: 'campo-rotulo' }, c.rotulo), h('span', { classe: 'campo-valor' }, c.valor), c.nota, alertaDe(c.id).map(aviso)),
    c.lado);
    return el;
  });
  // Com número ímpar de meias colunas, a última ocupa a linha toda.
  const meias = campos.filter((c) => !c.classList.contains('largo'));
  if (meias.length % 2) meias.at(-1).classList.add('largo');

  const passe = PASSE[n.passe];
  return h('article', { classe: `ficha papel ${via(n)}`.trim(), tabindex: '-1', dados: { tut: 'ficha', foco: '', fac: n.bandeira }, 'aria-label': `Ficha: ${n.nome}, ${nomeDoTipo(n.tipo).toLowerCase()}, bandeira ${NOME_FAC[n.bandeira]}` },
    h('header', { classe: 'ficha-topo' }, svg(brasao(n.bandeira), 'ficha-brasao'),
      h('div', {}, h('h1', {}, n.nome), h('p', {}, nomeDoTipo(n.tipo), passe && h('span', { classe: 'passe' }, svg(icone(passe[0])), passe[1])))),
    h('div', { classe: 'ficha-corpo rola' },
      n.revelado && laudo(n),
      alertaDe(null).map(aviso),
      h('div', { classe: 'campos' }, campos)));
}
