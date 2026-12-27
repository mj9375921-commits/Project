// Porta do motor: `passo` mostra, `agir` muda. Ver docs/CONTRATO.md, seção 6.
import { BENS, EXPORTA, NECESSIDADES, POTENCIAS } from './vocabulario.js';
import { avaliar } from './condicoes.js';
import { conteudo } from './conteudo.js';
import { precoMercado, situacaoEstoque, valorMercado } from './economia.js';
import { comparar, fotografar, lembrar, premiar, resultadoVazio } from './mudancas.js';
import { estadoInicial, recuperar } from './estado.js';
import { agendarEspeciais } from './navios.js';
import { confirmarAvisos, cenaAindaVale, cenaDoTurno, proximaCena, responderEvento, verPassoEvento, vigiarCrises } from './cenas.js';
import { abrirTurno, ordensDoDia, verPassoManha } from './manha.js';
import { agirNoEstreito, fecharTurno, trazerNavio } from './estreito.js';
import { verPassoNavio } from './ficha.js';
import { fecharRelatorio, iniciarDia, registrarHistorico, verPassoRelatorio, virarNoite } from './noite.js';
import { abrirGabinete, agirNoGabinete, verPassoGabinete, visaoMundo } from './gabinete.js';
import { abrirConselho, agirNoConselho, verPassoConselho } from './conselho.js';
import { texto } from './texto.js';

/**
 * Prepara o passo da frente da fila. Devolve true se ele já pode ser mostrado; false se saiu da fila ou pôs outro na frente.
 * `cenas` e `virada` são marcadores: nunca chegam à tela.
 */
const PREPARAR = {
  intro: () => true,
  fim: () => true,
  cenas(e, p) {
    if (!proximaCena(e, p)) e.pendentes.shift();
    return false;
  },
  evento(e, p) {
    if (cenaAindaVale(e, p)) return true;
    e.pendentes.shift();
    if (p.barra) e.crises[p.barra] = { ...e.crises[p.barra], dentro: false };
    return false;
  },
  manha(e) {
    if (!e.turno) abrirTurno(e);
    return true;
  },
  navio(e, p, r) {
    const { turno } = e;
    if (!turno.atual && e.dia > 1 && !turno.eventosTurno && turno.feitos.length >= e.hoje.cenaApos && turno.fila.length && turno.horas > 0) {
      turno.eventosTurno = 1;
      cenaDoTurno(e);
      if (e.pendentes[0] !== p) return false;
    }
    if (trazerNavio(e)) return true;
    fecharTurno(e, r);
    e.pendentes.shift();
    return false;
  },
  relatorio(e) {
    if (e.hoje.saldo === undefined) fecharRelatorio(e);
    return true;
  },
  gabinete(e) {
    if (!e.noite) abrirGabinete(e);
    return true;
  },
  conselho(e, p, r) {
    if (!e.conselho) abrirConselho(e, p.id, r);
    return true;
  },
  virada(e, p, r) {
    e.pendentes.shift();
    virarNoite(e, r);
    return false;
  },
};

function encerrar(e) {
  registrarHistorico(e);
  e.pendentes = [{ tipo: 'fim' }];
}

const VERBETE_DA_TENSAO = { seguro: 50, bloqueio: 75 };

/** Anda com a fila até haver algo para mostrar, vigiando as crises a cada mudança. */
function assentar(e, r) {
  for (let voltas = 0; voltas < 200; voltas++) {
    vigiarCrises(e, r);
    if (e.fim) { encerrar(e); return; }
    const frente = e.pendentes[0];
    if (PREPARAR[frente.tipo](e, frente, r) && e.pendentes[0] === frente) return;
  }
  throw new Error('A fila de passos não assentou.');
}

function lembrarDaTensao(e, r) {
  for (const [verbete, nivel] of Object.entries(VERBETE_DA_TENSAO)) if (e.tensao >= nivel) lembrar(e, r, verbete);
}

function conferirConquistas(e, r) {
  for (const c of conteudo().CONQUISTAS) if (c.quando && !e.conquistas.includes(c.id) && avaliar(c.quando, e)) premiar(e, r, c.id);
}

export function novoJogo(opcoes) {
  const e = estadoInicial(opcoes);
  const r = resultadoVazio();
  e.pendentes = [{ tipo: 'intro' }];
  agendarEspeciais(e);
  iniciarDia(e, r);
  assentar(e, r);
  return e;
}

const VER = {
  intro: () => ({ tipo: 'intro' }), evento: verPassoEvento, manha: verPassoManha, navio: verPassoNavio, relatorio: verPassoRelatorio,
  gabinete: verPassoGabinete, conselho: verPassoConselho, fim: (e) => ({ tipo: 'fim', id: e.fim.id, dia: e.fim.dia }),
};

/** O que mostrar agora. Pura: não muda o estado nem sorteia. */
export function passo(e) {
  const p = e.pendentes[0];
  return VER[p.tipo](e, p);
}

function seguir(e, acao) {
  if (acao.tipo !== 'seguir') return 'Só dá para seguir em frente.';
  e.pendentes.shift();
  return '';
}

const AGIR = {
  intro: seguir, manha: seguir, relatorio: seguir, evento: responderEvento, navio: agirNoEstreito, gabinete: agirNoGabinete, conselho: agirNoConselho,
  fim: () => 'A partida terminou.',
};

function agirNoTutorial(e, acao) {
  if (acao.pular) e.tutorial.pular = true;
  if (acao.id) e.tutorial.visto[String(acao.id)] = true;
}

/** Executa uma ação. Se ela não for possível, devolve `ok: false` e não toca no estado. */
export function agir(e, acao) {
  const r = resultadoVazio();
  if (acao?.tipo === 'tutorial') { agirNoTutorial(e, acao); return r; }
  const antes = fotografar(e);
  const erro = acao && typeof acao === 'object' ? AGIR[e.pendentes[0].tipo](e, acao, r) : 'Ação vazia.';
  if (erro) return { ...resultadoVazio(), ok: false, erro };
  confirmarAvisos(e);
  assentar(e, r);
  lembrarDaTensao(e, r);
  conferirConquistas(e, r);
  r.deltas = comparar(antes, fotografar(e));
  return r;
}

/** Recebe qualquer coisa que tenha vindo do armazenamento e devolve um estado pronto para jogar, ou null. */
export function validarSalvo(obj) {
  try {
    const e = recuperar(obj);
    if (!e) return null;
    // Cena que não existe mais nesta versão do conteúdo sai da fila sem derrubar a partida.
    if (e.pendentes[0].tipo === 'evento' || e.pendentes[0].tipo === 'cenas') assentar(e, resultadoVazio());
    passo(e);
    return e;
  } catch {
    return null;
  }
}

export { NECESSIDADES, EXPORTA, POTENCIAS, BENS, precoMercado, valorMercado, situacaoEstoque, texto, avaliar, visaoMundo, ordensDoDia };
