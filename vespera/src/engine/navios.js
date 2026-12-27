// Gerador de navios. Todo navio nasce honesto e coerente; cada mentira altera só o que a pista dela mostra.
import {
  APERTO, CHANCE_PASSE, CHANCE_SEGUNDA_MENTIRA, CHANCE_SUBORNO, CHANCE_URGENTE, DIAS, DIA_DA_MENTIRA, DIA_GUERRA, DIA_PASSE, DIA_SEGUNDA_MENTIRA, DIA_URGENTE,
  FAIXA_BAIXA, FAIXA_BAIXA_EVIDENTE, FAIXA_HONESTA, MENTIROSOS, NAVIOS_DE_GUERRA, NAVIOS_POR_DIA, PESO_DA_CLASSE, PESO_DA_MENTIRA, QUANTIDADES,
  TRIPULACAO, TRIPULACAO_MAXIMA, RUA,
} from './numeros.js';
import { BENS, EXPORTA, NECESSIDADES, POTENCIAS, PREFIXO } from './vocabulario.js';
import { embaralhar, entre, escolher, inteiro, pesado, sorte, tirar } from './rng.js';
import { valorMercado } from './economia.js';
import { avaliarComSorte } from './condicoes.js';
import { conteudo } from './conteudo.js';

const TIPO_DO_BEM = { comida: 'graneleiro', energia: 'petroleiro', industria: 'conteineres' };
const TIPO_DA_CLASSE = { passageiros: 'passageiros', pesca: 'pesqueiro', pesquisa: 'pesquisa', guerra: 'guerra' };
const CARGA_DA_CLASSE = { passageiros: 'passageiros', pesca: 'pescado', pesquisa: 'pesquisa', guerra: 'militar' };
const VALOR_DA_CLASSE = { passageiros: [70, 150], pesca: [30, 60], pesquisa: [30, 70], guerra: [0, 0] };
const PINTURA = {
  tal: ['#14688c', '#1d4f7a', '#2f7f8f'], bor: ['#b32634', '#7d2a35', '#8c4a3a'], mer: ['#b5801a', '#8f5f00', '#a8703a'],
  liv: ['#3b7136', '#5b8c5a', '#2f6b5e'], sem: ['#4b4453', '#5d5560', '#3a3542'],
};
const outras = (itens, ...fora) => itens.filter((x) => !fora.includes(x));

const novoRegistro = (e, faccao) => `${PREFIXO[faccao]}-${inteiro(e, 1000, 9999)}`;
const lastroDoClima = (e) => (e.clima === 'tempestade' ? 1 : 0);
const sortearTripulacao = (e, tipo) => inteiro(e, ...TRIPULACAO[tipo]);
/** Falas, nomes e cargas saem de um baralho, para não repetir cedo. */
const sortearTexto = (e, grupo, chave) => tirar(e, `${grupo}.${chave}`, conteudo()[grupo][chave]) ?? '';

function sortearCapitao(e, bandeira) {
  const c = tirar(e, `CAPITAES.${bandeira}`, conteudo().CAPITAES[bandeira]);
  return typeof c === 'string' ? { nome: c, retrato: `cap_${bandeira}${inteiro(e, 1, 2)}` } : { nome: c.nome, retrato: c.retrato };
}

/** Escolhe quem vende o quê para quem; estoque baixo (preço alto) atrai navio. `previsto` já conta o que vem na fila de hoje. */
function sortearRota(e, previsto, aceita = () => true) {
  const rotas = POTENCIAS.flatMap((origem) => POTENCIAS
    .filter((destino) => destino !== origem && NECESSIDADES[destino].includes(EXPORTA[origem]))
    .map((destino) => ({ origem, destino, carga: EXPORTA[origem] }))).filter(aceita);
  return pesado(e, rotas, ({ destino, carga }) => (11 - previsto[destino][carga]) ** 2);
}

function sortearQuantidade(e) {
  return pesado(e, QUANTIDADES[e.ato], ([, peso]) => peso)[0];
}

function rotaDaClasse(e, classe, previsto, bandeira) {
  if (classe === 'comercio') return sortearRota(e, previsto, bandeira ? (r) => r.origem === bandeira : undefined);
  if (classe === 'livre') return { ...sortearRota(e, previsto), origem: 'liv' };
  if (classe === 'pesca') return { origem: bandeira ?? (sorte(e, 0.6) ? 'liv' : escolher(e, POTENCIAS)), destino: 'ves' };
  const origem = bandeira ?? escolher(e, classe === 'guerra' ? POTENCIAS : [...POTENCIAS, 'liv']);
  const destinos = classe === 'passageiros' ? [...POTENCIAS, 'liv', 'ves'] : [...POTENCIAS, 'liv'];
  return { origem, destino: escolher(e, outras(destinos, origem)) };
}

/** Navio honesto de uma classe: papéis, calado, valor e tripulação batem entre si. */
function navioHonesto(e, classe, previsto, bandeira) {
  const rota = rotaDaClasse(e, classe, previsto, bandeira);
  const carga = rota.carga ?? CARGA_DA_CLASSE[classe];
  const comercial = BENS.includes(carga);
  const qtd = comercial ? Math.min(sortearQuantidade(e), classe === 'livre' ? 2 : 3) : 1;
  const tipo = comercial ? (classe === 'livre' ? 'cargueiro' : TIPO_DO_BEM[carga]) : TIPO_DA_CLASSE[classe];
  const n = {
    classe, tipo, bandeira: rota.origem, origem: rota.origem, destino: rota.destino, carga, qtd,
    valor: comercial ? Math.round(valorMercado(e, carga, qtd) * entre(e, ...FAIXA_HONESTA)) : inteiro(e, ...VALOR_DA_CLASSE[classe]),
    calado: qtd, transponder: true, tripulacao: sortearTripulacao(e, tipo), passe: null, antenas: 0,
    mentiras: [], conteudo: null, armas: 0, pessoas: 0, qtdReal: qtd,
  };
  n.bandeiraReal = n.bandeira;
  n.registro = novoRegistro(e, n.bandeira);
  return n;
}

/** Tira uma parte da carga declarada e põe outra coisa no lugar: o peso não muda, então não há pista no calado. */
function trocarCarga(e, n, conteudoNovo) {
  if (BENS.includes(n.carga) && n.qtd < 2) {
    n.valor = Math.round((n.valor / n.qtd) * 2);
    n.qtd = 2;
    n.calado = 2;
  }
  n.conteudo = conteudoNovo;
  if (conteudoNovo === 'nada') { n.qtdReal = n.qtd; return; }
  const parte = conteudoNovo === 'armas' && n.qtd === 3 && sorte(e, 0.4) ? 2 : 1;
  n.qtdReal = Math.max(0, n.qtd - parte);
  if (conteudoNovo === 'armas') n.armas = parte;
  else n.pessoas = inteiro(e, 6, 28);
}

const sortearConteudo = (e, pesos) => pesado(e, Object.entries(pesos), ([, p]) => p)[0];

const MENTIR = {
  bandeira_falsa(e, n) {
    n.bandeiraReal = escolher(e, outras([...POTENCIAS, 'liv'], n.bandeira));
    n.registro = novoRegistro(e, n.bandeiraReal);
    n.conteudo ??= 'nada';
  },
  carga_oculta(e, n, { evidente, conteudo: qual }) {
    const c = qual ?? sortearConteudo(e, e.dia < 4 ? { armas: 60, mercadoria: 40 } : { armas: 50, mercadoria: 32, pessoas: 18 });
    const extra = c === 'pessoas' ? inteiro(e, 1, 2) : evidente ? inteiro(e, 2, 3) : pesado(e, [[1, 30], [2, 42], [3, 28]], ([, p]) => p)[0];
    n.calado = n.qtd + extra;
    n.conteudo = c;
    if (c === 'armas') n.armas = extra;
    if (c === 'mercadoria') n.qtdReal = n.qtd + extra;
    if (c === 'pessoas') n.pessoas = extra * inteiro(e, 8, 16);
  },
  origem_absurda(e, n) {
    const { destino } = n;
    const donos = POTENCIAS.filter((p) => p !== destino && NECESSIDADES[destino].some((b) => b !== EXPORTA[p]));
    n.origem = escolher(e, donos);
    n.carga = escolher(e, NECESSIDADES[destino].filter((b) => b !== EXPORTA[n.origem]));
    n.tipo = TIPO_DO_BEM[n.carga];
    n.tripulacao = sortearTripulacao(e, n.tipo);
    n.bandeira = n.origem;
    n.bandeiraReal = n.origem;
    n.registro = novoRegistro(e, n.bandeira);
    n.valor = Math.round(valorMercado(e, n.carga, n.qtd) * entre(e, ...FAIXA_HONESTA));
    n.conteudo = sorte(e, 0.5) ? 'mercadoria' : 'nada';
  },
  valor_baixo(e, n, { evidente }) {
    n.valor = Math.round(valorMercado(e, n.carga, n.qtd) * entre(e, ...(evidente ? FAIXA_BAIXA_EVIDENTE : FAIXA_BAIXA)));
    n.conteudo ??= 'nada';
  },
  apagado(e, n) {
    n.transponder = false;
    if (n.conteudo) return;
    trocarCarga(e, n, BENS.includes(n.carga) ? sortearConteudo(e, { nada: 40, armas: 38, pessoas: 22 }) : 'nada');
  },
  espiao(e, n, { evidente }) {
    n.tripulacao = Math.round(TRIPULACAO_MAXIMA[n.tipo] * entre(e, ...(evidente ? [2.6, 3.6] : [1.5, 3])));
    n.antenas = 3;
    n.conteudo ??= 'nada';
  },
  sem_pista(e, n) { trocarCarga(e, n, sortearConteudo(e, { armas: 65, pessoas: 35 })); },
};

const CLASSE_DA_MENTIRA = {
  espiao: (e) => escolher(e, ['pesca', 'pesca', 'pesquisa']),
  bandeira_falsa: (e) => (e.dia > 1 && sorte(e, 0.2) ? 'passageiros' : 'comercio'),
  apagado: (e) => (sorte(e, 0.2) ? 'pesca' : 'comercio'),
};

function navioMentiroso(e, { mentira, evidente }, previsto) {
  const classe = CLASSE_DA_MENTIRA[mentira]?.(e) ?? (sorte(e, 0.15) && mentira !== 'origem_absurda' ? 'livre' : 'comercio');
  const n = navioHonesto(e, classe, previsto, mentira === 'espiao' ? escolher(e, POTENCIAS) : undefined);
  MENTIR[mentira](e, n, { evidente });
  n.mentiras.push(mentira);
  if (!evidente && mentira !== 'sem_pista' && e.dia >= DIA_SEGUNDA_MENTIRA && sorte(e, CHANCE_SEGUNDA_MENTIRA)) segundaMentira(e, n);
  if (['armas', 'mercadoria'].includes(n.conteudo) && sorte(e, CHANCE_SUBORNO)) n.suborno = inteiro(e, 5, 15) * 10;
  return n;
}

/** Uma segunda mentira só entra se não desfizer a pista nem o conteúdo da primeira. */
function segundaMentira(e, n) {
  const cabem = ['bandeira_falsa', 'apagado'];
  if (BENS.includes(n.carga)) cabem.push('valor_baixo');
  const nova = escolher(e, outras(cabem, ...n.mentiras));
  MENTIR[nova](e, n, {});
  n.mentiras.push(nova);
}

function sortearFala(e, n) {
  const falas = conteudo().FALAS_CAPITAO;
  const [mentira] = n.mentiras;
  if (n.passe) return sortearTexto(e, 'FALAS_CAPITAO', n.passe === 'urgente' ? 'urgente' : 'passe');
  if (mentira && falas[mentira]?.length) return sortearTexto(e, 'FALAS_CAPITAO', mentira);
  const daClasse = { guerra: 'guerra', pesca: 'pesca', passageiros: 'passageiros' }[n.classe];
  if (daClasse) return sortearTexto(e, 'FALAS_CAPITAO', daClasse);
  const daFaccao = falas.faccao?.[n.bandeira];
  if (daFaccao?.length && sorte(e, 0.4)) return tirar(e, `FALAS_CAPITAO.faccao.${n.bandeira}`, daFaccao);
  return sortearTexto(e, 'FALAS_CAPITAO', 'honesto');
}

function sortearPasse(e, n) {
  if (n.classe === 'guerra') return null;
  const faltando = NECESSIDADES[n.destino]?.includes(n.carga) && e.estoque[n.destino][n.carga] < APERTO;
  if (e.dia >= DIA_URGENTE && faltando && sorte(e, CHANCE_URGENTE)) return 'urgente';
  if (e.dia >= DIA_PASSE && POTENCIAS.includes(n.bandeira) && sorte(e, CHANCE_PASSE)) return 'diplomatico';
  return null;
}

/** Fecha a ficha no formato guardado em `turno.fila`. */
function registrarNavio(e, n, proprio = {}) {
  if (!proprio.especial) n.passe = sortearPasse(e, n);
  e.contador += 1;
  return {
    id: `n${e.contador}`, nome: proprio.nome ?? sortearTexto(e, 'NOMES', n.bandeira), tipo: n.tipo, bandeira: n.bandeira, registro: n.registro,
    origem: n.origem, destino: n.destino, carga: n.carga, cargaTexto: proprio.cargaTexto ?? sortearTexto(e, 'CARGAS_TEXTO', n.carga),
    qtd: n.qtd, valor: n.valor, calado: n.calado + lastroDoClima(e), transponder: n.transponder, tripulacao: n.tripulacao,
    capitao: proprio.capitao ?? sortearCapitao(e, n.bandeira), fala: proprio.fala ?? sortearFala(e, n), passe: n.passe,
    visual: { cor: escolher(e, PINTURA[n.bandeira]), chamineTorta: false, antenas: n.antenas, ...proprio.visual },
    mentiras: n.mentiras, real: { bandeira: n.bandeiraReal, qtd: n.qtdReal, conteudo: n.conteudo, armas: n.armas, pessoas: n.pessoas }, suborno: n.suborno ?? 0,
    especial: proprio.especial ?? null, sussurro: false, revelado: false, acusado: false, achados: [],
  };
}

const CARGA_DO_TIPO = {
  petroleiro: 'energia', graneleiro: 'comida', conteineres: 'industria', pesqueiro: 'pescado', guerra: 'militar', passageiros: 'passageiros',
  pesquisa: 'pesquisa', rebocador: 'lastro', veleiro: 'passageiros',
};
const TIPO_DA_CARGA = { ...TIPO_DO_BEM, pescado: 'pesqueiro', militar: 'guerra', passageiros: 'passageiros', pesquisa: 'pesquisa', lastro: 'cargueiro' };
const CLASSE_DO_TIPO = { guerra: 'guerra', pesqueiro: 'pesca', passageiros: 'passageiros', pesquisa: 'pesquisa' };

/** Navio de roteiro: vale o que `base` diz; o que ela cala é gerado de forma coerente com as mentiras declaradas. */
function navioEspecial(e, id) {
  const { base = {}, mentiras = [], real = {} } = conteudo().NAVIOS_ESPECIAIS[id];
  const mente = (m) => mentiras.includes(m);
  const bandeira = base.bandeira ?? escolher(e, POTENCIAS);
  const origem = base.origem ?? (bandeira === 'sem' ? 'liv' : bandeira);
  const carga = base.carga ?? CARGA_DO_TIPO[base.tipo] ?? EXPORTA[origem] ?? escolher(e, BENS);
  const comercial = BENS.includes(carga);
  const tipo = base.tipo ?? TIPO_DA_CARGA[carga];
  const interessados = POTENCIAS.filter((p) => p !== origem && (!comercial || NECESSIDADES[p].includes(carga)));
  const destino = base.destino ?? escolher(e, interessados.length ? interessados : outras(POTENCIAS, origem));
  const qtd = base.qtd ?? (comercial ? sortearQuantidade(e) : carga === 'lastro' ? 0 : 1);
  const bandeiraReal = real.bandeira ?? (mente('bandeira_falsa') ? escolher(e, outras([...POTENCIAS, 'liv'], bandeira)) : bandeira);
  const calado = base.calado ?? qtd + (mente('carga_oculta') ? 2 : 0);
  const conteudoReal = real.conteudo ?? (mentiras.length ? 'nada' : null);
  const faixa = mente('valor_baixo') ? FAIXA_BAIXA_EVIDENTE : FAIXA_HONESTA;
  const n = {
    classe: CLASSE_DO_TIPO[tipo] ?? 'comercio', tipo, bandeira, origem, destino, carga, qtd, calado, bandeiraReal,
    registro: base.registro ?? novoRegistro(e, mente('bandeira_falsa') ? bandeiraReal : bandeira),
    valor: base.valor ?? (comercial ? Math.round(valorMercado(e, carga, qtd) * entre(e, ...faixa)) : inteiro(e, ...(VALOR_DA_CLASSE[CLASSE_DO_TIPO[tipo]] ?? [0, 0]))),
    transponder: base.transponder ?? !mente('apagado'),
    tripulacao: base.tripulacao ?? (mente('espiao') ? TRIPULACAO_MAXIMA[tipo] * 3 : sortearTripulacao(e, tipo)),
    passe: base.passe ?? null, antenas: mente('espiao') ? 3 : 0, mentiras: [...mentiras], conteudo: conteudoReal,
    qtdReal: real.qtd ?? qtd, suborno: real.suborno ?? 0,
    armas: real.armas ?? (conteudoReal === 'armas' ? Math.max(1, calado - qtd) : 0),
    pessoas: real.pessoas ?? (conteudoReal === 'pessoas' ? 12 : 0),
  };
  return registrarNavio(e, n, { ...base, especial: id });
}

/** Navios especiais com hora marcada para hoje. Quem não pode vir ainda espera dentro da própria janela. */
function chamarEspeciais(e) {
  const vencidos = e.agenda.filter((a) => a.navio && a.dia <= e.dia);
  e.agenda = e.agenda.filter((a) => !vencidos.includes(a));
  return vencidos.filter((a) => {
    const esp = conteudo().NAVIOS_ESPECIAIS[a.navio];
    if (!esp || a.navio in e.vistos.navios) return false;
    if (avaliarComSorte(esp.quando, e)) return true;
    if (e.dia < (esp.janela?.[1] ?? 0)) e.agenda.push({ ...a, dia: e.dia + 1 });
    return false;
  }).map((a) => a.navio);
}

function sortearMentiras(e, quantas) {
  const nova = Object.keys(DIA_DA_MENTIRA).find((m) => DIA_DA_MENTIRA[m] === e.dia && m !== 'sem_pista');
  const receitas = nova ? [{ mentira: nova, evidente: true }] : [];
  while (receitas.length < quantas) {
    const conhecidas = Object.keys(DIA_DA_MENTIRA).filter((m) => DIA_DA_MENTIRA[m] < e.dia || (m === 'sem_pista' && DIA_DA_MENTIRA[m] === e.dia));
    const livres = conhecidas.filter((m) => m !== 'sem_pista' || !receitas.some((x) => x.mentira === m));
    receitas.push({ mentira: pesado(e, livres, (m) => PESO_DA_MENTIRA[m] / (1 + 2 * receitas.filter((x) => x.mentira === m).length)) });
  }
  return receitas;
}

const temRegra = (e, id) => e.regras.some((x) => x.id === id);

function sortearGuerra(e) {
  if (e.dia < DIA_GUERRA) return [];
  // No dia em que a regra nasce, a mesma bandeira manda dois: o segundo é a lição.
  if (e.dia === DIA_GUERRA) { const pot = escolher(e, POTENCIAS); return [{ classe: 'guerra', pot }, { classe: 'guerra', pot }]; }
  const [min, max] = NAVIOS_DE_GUERRA[e.ato];
  const extra = temRegra(e, 'sem_limite') ? 1 : temRegra(e, 'tonelagem') ? -1 : 0;
  const quantos = Math.max(temRegra(e, 'tonelagem') ? 0 : 1, inteiro(e, min, max) + extra);
  return Array.from({ length: quantos }, () => ({ classe: 'guerra', pot: pesado(e, POTENCIAS, (p) => 11 - e.arsenal[p]) }));
}

const sortearHonesto = (e) => ({ classe: pesado(e, Object.keys(PESO_DA_CLASSE), (c) => PESO_DA_CLASSE[c]) });

const DIA_1 = [{ classe: 'comercio' }, { classe: 'comercio' }, { mentira: 'bandeira_falsa', evidente: true }, { classe: 'comercio' }, { classe: 'livre' }];

/** Decide o que passa hoje e em que ordem. A lição do dia fica entre o 2º e o 4º lugar; os especiais, entre o 2º e o 6º. */
function planejar(e, especiais) {
  if (e.dia === 1) return DIA_1;
  const vagas = Math.max(3, NAVIOS_POR_DIA[e.dia - 1] - especiais.length);
  const receitas = [...sortearMentiras(e, Math.min(vagas - 1, inteiro(e, ...MENTIROSOS[e.ato]))), ...sortearGuerra(e)].slice(0, vagas);
  while (receitas.length < vagas) receitas.push(sortearHonesto(e));

  const total = vagas + especiais.length;
  const lugares = Array(total).fill(null);
  const licoes = receitas.filter((x) => x.evidente);
  if (e.dia === DIA_GUERRA) licoes.push(receitas.find((x) => x.classe === 'guerra'));
  const sentar = (receita, de, ate) => {
    const vagos = [];
    for (let i = de; i <= Math.min(ate, total - 1); i++) if (!lugares[i]) vagos.push(i);
    lugares[vagos.length ? escolher(e, vagos) : lugares.indexOf(null)] = receita;
  };
  licoes.forEach((x) => sentar(x, 1, 3));
  especiais.forEach((id) => sentar({ especial: id }, 1, 5));
  const resto = embaralhar(e, receitas.filter((x) => !licoes.includes(x)));
  for (let i = 0; i < total; i++) lugares[i] ??= resto.shift();
  return lugares;
}

function marcarSussurros(e, fila) {
  const mentirosos = fila.filter((n) => n.mentiras.length && !n.especial);
  // Primeiro os que não têm pista: é para eles que o sussurro vale dinheiro.
  const ordem = embaralhar(e, mentirosos).sort((a, b) => Number(b.mentiras.includes('sem_pista')) - Number(a.mentiras.includes('sem_pista')));
  ordem.slice(0, RUA.sussurro.navios).forEach((n) => { n.sussurro = true; });
}

export function gerarFila(e) {
  const previsto = structuredClone(e.estoque);
  const especiais = chamarEspeciais(e);
  const fila = planejar(e, especiais).map((receita) => {
    if (receita.especial) return navioEspecial(e, receita.especial);
    const n = receita.mentira ? navioMentiroso(e, receita, previsto) : navioHonesto(e, receita.classe, previsto, receita.pot);
    if (previsto[n.destino]?.[n.carga] !== undefined) previsto[n.destino][n.carga] = Math.min(10, previsto[n.destino][n.carga] + n.qtd);
    return registrarNavio(e, n);
  });
  if (e.amanha.sussurro) marcarSussurros(e, fila);
  return fila;
}

/** Ao criar a partida, marca na agenda os especiais que têm dia ou janela. */
export function agendarEspeciais(e) {
  for (const [navio, { dia, janela }] of Object.entries(conteudo().NAVIOS_ESPECIAIS)) {
    if (dia) e.agenda.push({ dia, navio });
    else if (janela) e.agenda.push({ dia: Math.min(DIAS, inteiro(e, janela[0], janela[1])), navio });
  }
}
