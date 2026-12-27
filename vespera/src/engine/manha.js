// Clima, ordens do dia, jornal e a abertura do turno.
import { DIAS, DIA_DE_TEMPO_RUIM, DIA_TEMPESTADE_CERTA, DIFICULDADES, PESO_DO_CLIMA } from './numeros.js';
import { falar, NOME_BEM } from './vocabulario.js';
import { avaliar } from './condicoes.js';
import { conteudo } from './conteudo.js';
import { precosAoVivo } from './economia.js';
import { temObra } from './mudancas.js';
import { gerarFila } from './navios.js';
import { pesado } from './rng.js';
import { texto } from './texto.js';

export function sortearClima(e) {
  const pesos = { ...PESO_DO_CLIMA[e.ato] };
  if (e.dia < DIA_DE_TEMPO_RUIM) { delete pesos.nevoa; delete pesos.tempestade; }
  const clima = e.dia === DIA_TEMPESTADE_CERTA && !e.ultimas.tempestade ? 'tempestade' : pesado(e, Object.keys(pesos), (c) => pesos[c]);
  if (clima === 'tempestade') e.ultimas.tempestade = e.dia;
  return clima;
}

const valida = (e, x) => e.dia >= (x.desde ?? 0) && (x.ate === null || e.dia <= x.ate);

export function ordensDoDia(e) {
  const regras = conteudo().REGRAS;
  const doClima = regras[e.clima] ? [{ id: e.clima, desde: e.dia, ate: e.dia }] : [];
  const promessas = e.promessas.filter((p) => !p.quebrada && e.dia <= p.ate).map((p) => ({ id: 'promessa', pot: p.pot, desde: p.desde, ate: p.ate }));
  return [...doClima, ...promessas, ...e.regras].filter((x) => valida(e, x)).map((x) => {
    const alvo = [x.pot && falar(x.pot), x.bem && NOME_BEM[x.bem]].filter(Boolean).join(', ');
    const { titulo = x.id, texto: corpo = '' } = regras[x.id] ?? {};
    return { id: x.id, titulo: alvo ? `${titulo}: ${alvo}` : titulo, texto: texto(corpo, e), nova: x.desde === e.dia };
  }).sort((a, b) => Number(b.nova) - Number(a.nova));
}

/** Notícia pedida por efeito sai na frente; o resto é sorteado por peso, inéditas primeiro. */
function sortearNoticias(e, tipo, quantas) {
  const todas = conteudo().NOTICIAS.filter((n) => (n.tipo ?? 'nota') === tipo);
  const pedidas = todas.filter((n) => e.noticias.includes(n.id) && avaliar(n.quando, e));
  const saida = pedidas.slice(0, quantas);
  const sortear = (itens) => {
    let resto = itens.filter((n) => !saida.includes(n) && n.peso !== 0 && avaliar(n.quando, e));
    while (saida.length < quantas && resto.length) {
      const n = pesado(e, resto, (x) => x.peso ?? 1);
      saida.push(n);
      resto = resto.filter((x) => x !== n);
    }
  };
  sortear(todas.filter((n) => !(n.id in e.vistos.noticias)));
  sortear(todas.filter((n) => n.repete));
  saida.forEach((n) => { e.vistos.noticias[n.id] = e.dia; });
  return saida.map((n) => n.id);
}

function fecharJornal(e) {
  const manchete = sortearNoticias(e, 'manchete', 1)[0] ?? null;
  const notas = sortearNoticias(e, 'nota', 2);
  e.noticias = [];
  return { manchete, notas };
}

/** Prepara o dia assim que as cenas da manhã terminam: elas ainda podem mudar regras, agenda e estoques. */
export function abrirTurno(e) {
  e.jornal = fecharJornal(e);
  const extras = ['holofotes', 'rebocador'].filter((id) => temObra(e, id)).length + e.amanha.horas - (e.clima === 'nevoa' ? 1 : 0);
  const horas = DIFICULDADES[e.dificuldade].horas + extras;
  e.turno = {
    horas, horasMax: horas, inspGratis: temObra(e, 'escuta') ? 1 : 0, fila: [], atual: null, clima: e.clima, precos: precosAoVivo(e),
    feitos: [], guerraHoje: { tal: 0, bor: 0, mer: 0 }, eventosTurno: 0,
  };
  e.turno.fila = gerarFila(e);
  e.amanha = { horas: 0, sussurro: false };
}

function verNoticia(e, id) {
  const n = conteudo().NOTICIAS.find((x) => x.id === id);
  return { titulo: texto(n?.titulo ?? 'O Farol', e), linha: texto(n?.linha ?? '', e) };
}

export function verPassoManha(e) {
  const novidades = e.tutorial.pular ? [] : conteudo().TUTORIAL.filter((t) => t.gatilho === 'manha' && !e.tutorial.visto[t.id] && avaliar(t.quando, e));
  return {
    tipo: 'manha', dia: e.dia, ato: e.ato, faltam: DIAS - e.dia, clima: e.clima,
    jornal: { manchete: verNoticia(e, e.jornal.manchete), notas: e.jornal.notas.map((id) => verNoticia(e, id)) },
    ordens: ordensDoDia(e), novidades: novidades.map((t) => t.id),
  };
}
