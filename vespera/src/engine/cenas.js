// Cenas: escolha, exibição e resposta dos eventos, mais as crises que avisam antes da derrota.
import { CHANCE_AVULSO, DIAS, MAX_HISTORIA_POR_MOMENTO } from './numeros.js';
import { NOME_BEM, falar, lista } from './vocabulario.js';
import { avaliar, avaliarComSorte, valorDe } from './condicoes.js';
import { CRISES, barraDaCrise } from './crises.js';
import { conteudo, eventoPorId } from './conteudo.js';
import { EFEITOS_ESPECIAIS, aplicar, avisar, terminar } from './mudancas.js';
import { pesado, sorte } from './rng.js';
import { texto } from './texto.js';

const DESCANSO_DA_REPETICAO = 4;
const CONTINUAR = 'Continuar';

/** 'manha' antes do jornal, 'turno' com navios por vir, 'noite' depois. Lido da própria fila. */
function momentoAtual(e) {
  const tem = (tipo) => e.pendentes.some((p) => p.tipo === tipo);
  return tem('manha') ? 'manha' : tem('navio') ? 'turno' : 'noite';
}

const podeAparecer = (e, ev) => !(ev.id in e.vistos.eventos) || (ev.repete && e.dia - e.vistos.eventos[ev.id] >= DESCANSO_DA_REPETICAO);
const ehDoMomento = (ev, momento) => lista(ev.momento).includes(momento);

/** `navio` é o navio que puxou a cena ({ nome, capitao }), se houver. */
export function chamarCena(e, id, navio = null) {
  if (!eventoPorId(id)) return;
  const passo = { tipo: 'evento', id, momento: momentoAtual(e) };
  e.pendentes.unshift(navio ? { ...passo, navio: navio.nome, capitao: navio.capitao } : passo);
}

function daAgenda(e, momento) {
  for (const a of e.agenda.filter((x) => x.evento && x.dia <= e.dia)) {
    const achado = eventoPorId(a.evento);
    const quando = achado && (ehDoMomento(achado.ev, 'chamado') ? 'manha' : lista(achado.ev.momento)[0]);
    if (achado && quando !== momento) continue;
    e.agenda = e.agenda.filter((x) => x !== a);
    if (achado && avaliarComSorte(achado.ev.quando, e)) return a.evento;
  }
  return null;
}

function daHistoria(e, marcador) {
  const valem = conteudo().EVENTOS_HISTORIA
    .filter((ev) => ehDoMomento(ev, marcador.momento) && podeAparecer(e, ev) && !marcador.negadas.includes(ev.id) && avaliar(ev.quando, e))
    .sort((a, b) => (b.prioridade ?? 0) - (a.prioridade ?? 0));
  for (const ev of valem) {
    if (avaliarComSorte(ev.quando, e)) return ev.id;
    marcador.negadas.push(ev.id);
  }
  return null;
}

/** Escassez e outras crises sem barra: no máximo uma por dia, no lugar do avulso. */
function daEscassez(e, momento) {
  if (e.ultimas.escassez === e.dia) return null;
  const cena = conteudo().EVENTOS_CRISE
    .filter((ev) => !barraDaCrise(ev) && ehDoMomento(ev, momento) && podeAparecer(e, ev) && avaliarComSorte(ev.quando, e))
    .sort((a, b) => (b.prioridade ?? 0) - (a.prioridade ?? 0))[0];
  if (cena) e.ultimas.escassez = e.dia;
  return cena?.id ?? null;
}

function avulso(e, momento) {
  if (!sorte(e, CHANCE_AVULSO[momento])) return null;
  const valem = conteudo().EVENTOS_AVULSOS.filter((ev) => ehDoMomento(ev, momento) && podeAparecer(e, ev) && avaliarComSorte(ev.quando, e));
  return pesado(e, valem, (ev) => ev.peso ?? 1)?.id ?? null;
}

export const marcadorDeCenas = (momento) => ({ tipo: 'cenas', momento, historia: 0, avulso: false, negadas: [] });

/** Uma cena por vez, reavaliando tudo depois de cada resposta: agenda, história (até 2) e, por fim, uma escassez ou um avulso. */
export function proximaCena(e, m) {
  let id = daAgenda(e, m.momento);
  if (!id && m.historia < MAX_HISTORIA_POR_MOMENTO) {
    id = daHistoria(e, m);
    if (id) m.historia += 1;
  }
  if (!id && !m.avulso) {
    m.avulso = true;
    id = daEscassez(e, m.momento) ?? (m.historia === 0 ? avulso(e, m.momento) : null);
  }
  if (id) chamarCena(e, id);
  return Boolean(id);
}

/** No meio do turno: no máximo uma cena por dia. */
export function cenaDoTurno(e) {
  const id = daAgenda(e, 'turno') ?? daHistoria(e, marcadorDeCenas('turno')) ?? avulso(e, 'turno');
  if (id) chamarCena(e, id);
}

/** Uma cena na fila cai se deixou de valer por causa do que veio antes dela. */
export function cenaAindaVale(e, p) {
  const achado = eventoPorId(p.id);
  return Boolean(achado) && avaliar(achado.ev.quando, e);
}

const NOME_DO_CAMINHO = { tesouro: 'florins', povo: 'apoio do Povo', tensao: 'Tensão', paginas: 'páginas do Protocolo' };
function nomeDe(caminho, qtd) {
  const [raiz, a, b] = caminho.split('.');
  if (raiz === 'rel') return `de relação ${falar(a, 'com')}`;
  if (raiz === 'cartas') return `carta ${{ favor: 'Favor', segredo: 'Segredo', promessa: 'Promessa' }[a]}`;
  if (raiz === 'armazem') return `de ${NOME_BEM[a]} no armazém`;
  if (raiz === 'estoque') return `de ${NOME_BEM[b]} ${falar(a, 'em')}`;
  if (raiz === 'arsenal') return `no arsenal ${falar(a, 'de')}`;
  return caminho === 'tesouro' && qtd === 1 ? 'florim' : NOME_DO_CAMINHO[caminho] ?? '';
}

function motivoDoRequisito(requer) {
  const [min] = Object.entries(requer.min ?? {});
  if (min) return `Exige ${min[1]} ${nomeDe(min[0], min[1])}.`;
  const obra = conteudo().OBRAS.find((o) => o.id === lista(requer.obra)[0]);
  if (obra) return `Exige a obra ${obra.nome}.`;
  return 'Não é possível agora.';
}

/** O que a escolha gasta precisa existir, mesmo que o roteiro tenha esquecido o `requer`. */
function faltaPara(e, efeitos = {}) {
  for (const [caminho, v] of Object.entries(efeitos)) {
    const gasta = v < 0 && (caminho === 'tesouro' || caminho.startsWith('cartas.') || caminho.startsWith('armazem.'));
    if (gasta && valorDe(e, caminho) < -v) return caminho === 'tesouro' ? `Faltam florins: custa ${-v}.` : `Exige ${-v} ${nomeDe(caminho, -v)}.`;
  }
  return '';
}

function preverEscolha({ efeitos, aposta }) {
  const sinais = new Map();
  const somar = (ef, certo) => {
    for (const [chave, v] of Object.entries(ef ?? {})) {
      if (typeof v !== 'number' || (EFEITOS_ESPECIAIS.includes(chave) && chave !== 'horas')) continue;
      const sinal = certo ? Math.sign(v) : 0;
      sinais.set(chave, sinais.has(chave) && sinais.get(chave) !== sinal ? 0 : sinal);
    }
  };
  somar(efeitos, true);
  somar(aposta?.sucesso?.efeitos, false);
  somar(aposta?.falha?.efeitos, false);
  return [...sinais].map(([chave, sinal]) => ({ chave, sinal }));
}

export const verFalas = (e, falas, ctx) => (falas ?? [])
  .filter((f) => avaliar(f.quando, e))
  .map((f) => ({ quem: f.quem, humor: f.humor ?? 'neutro', texto: texto(f.texto, e, ctx) }));

function verEscolhas(e, ev, ctx) {
  const vistas = (ev.escolhas ?? []).map((x, indice) => ({ x, indice })).filter(({ x }) => avaliar(x.quando, e)).map(({ x, indice }) => {
    const motivo = !avaliar(x.requer, e) ? texto(x.motivo, e, ctx) || motivoDoRequisito(x.requer) : faltaPara(e, x.efeitos);
    return { indice, texto: texto(x.texto, e, ctx), disponivel: !motivo, motivo, previsao: preverEscolha(x) };
  });
  if (!vistas.some((x) => x.disponivel)) vistas.push({ indice: (ev.escolhas ?? []).length, texto: CONTINUAR, disponivel: true, motivo: '', previsao: [] });
  return vistas;
}

export function verPassoEvento(e, p) {
  const { ev, classe } = eventoPorId(p.id);
  const ctx = { navio: p.navio ?? e.turno?.atual?.nome };
  return {
    tipo: 'evento', id: p.id, momento: p.momento, classe, lugar: ev.lugar ?? 'gabinete', capitao: p.capitao ?? null,
    falas: verFalas(e, ev.falas, ctx), escolhas: verEscolhas(e, ev, ctx),
  };
}

export function responderEvento(e, acao, r) {
  const p = e.pendentes[0];
  const { ev, classe } = eventoPorId(p.id);
  const ctx = { navio: p.navio ?? e.turno?.atual?.nome };
  const escolha = acao.tipo === 'escolha' && verEscolhas(e, ev, ctx).find((x) => x.indice === acao.indice);
  if (!escolha) return 'Esta escolha não existe.';
  if (!escolha.disponivel) return escolha.motivo;

  e.pendentes.shift();
  e.vistos.eventos[p.id] = e.dia;
  const barra = classe === 'crise' && (p.barra ?? barraDaCrise(ev));
  // A última chance já foi dada: a partir daqui a barra pode chegar ao fim, inclusive por esta escolha.
  if (barra) e.crises[barra] = { ...e.crises[barra], mostrada: true };
  const bruta = ev.escolhas?.[acao.indice];
  if (!bruta) return '';
  const seguir = (parte) => {
    aplicar(e, parte?.efeitos, r);
    r.falas.push(...verFalas(e, parte?.resposta, ctx));
  };
  seguir(bruta);
  if (bruta.aposta) seguir(sorte(e, bruta.aposta.chance) ? bruta.aposta.sucesso : bruta.aposta.falha);
  if (bruta.proximo) chamarCena(e, bruta.proximo, p.navio ? { nome: p.navio, capitao: p.capitao } : null);
  return '';
}

/** O aviso sem cena só passa a valer na ação seguinte: ninguém perde na mesma jogada em que foi avisado. */
export function confirmarAvisos(e) {
  for (const [chave, { avisada, ...crise }] of Object.entries(e.crises)) if (avisada) e.crises[chave] = { ...crise, mostrada: true };
}

/**
 * Vigia as barras depois de cada ação. Ao entrar na zona de crise, chama a cena correspondente; se não houver cena nova, avisa.
 * Só depois disso o valor extremo encerra a partida.
 */
export function vigiarCrises(e, r) {
  if (e.fim) return;
  for (const crise of CRISES) {
    const v = valorDe(e, crise.chave);
    const antes = e.crises[crise.chave] ?? { mostrada: false, dentro: false };
    if (crise.fatal(v) && antes.mostrada) { terminar(e, crise.fim); return; }
    if (!crise.critica(v)) { if (antes.dentro) e.crises[crise.chave] = { ...antes, dentro: false }; continue; }
    if (antes.dentro) continue;
    e.crises[crise.chave] = { ...antes, dentro: true };
    const cena = conteudo().EVENTOS_CRISE
      .filter((ev) => barraDaCrise(ev) === crise.chave && podeAparecer(e, ev) && avaliar(ev.quando, e))
      .sort((a, b) => (b.prioridade ?? 0) - (a.prioridade ?? 0))[0];
    const naConferencia = e.dia === DIAS && e.pendentes[0]?.tipo === 'conselho';
    if (cena && !naConferencia) {
      const passo = { tipo: 'evento', id: cena.id, momento: momentoAtual(e), barra: crise.chave };
      e.pendentes.splice(e.pendentes[0]?.tipo === 'conselho' ? 1 : 0, 0, passo);
    } else {
      e.crises[crise.chave].avisada = true;
      avisar(r, 'ruim', 'À beira do abismo', crise.aviso ?? `A relação ${falar(crise.pot, 'com')} está por um fio. Se chegar a zero, os navios deles não vão pedir licença.`);
    }
  }
}
