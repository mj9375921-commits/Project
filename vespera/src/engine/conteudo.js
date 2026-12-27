// Porta única do motor para o conteúdo. `usarConteudo(pacote)` troca tudo por um pacote de teste; sem argumento, volta ao real.
import { EVENTOS_HISTORIA } from '../content/eventos/historia.js';
import { EVENTOS_AVULSOS } from '../content/eventos/avulsos.js';
import { EVENTOS_CRISE } from '../content/eventos/crises.js';
import { NOMES, CAPITAES, FALAS_CAPITAO, CARGAS_TEXTO, ACHADOS, NAVIOS_ESPECIAIS } from '../content/navios.js';
import { NOTICIAS } from '../content/noticias.js';
import { TELEFONE } from '../content/telefone.js';
import { CONQUISTAS } from '../content/conquistas.js';
import { DELEGADOS, RESOLUCOES, PROJETOS, ARGUMENTOS, FALAS_VOTO } from '../content/conselho.js';
import { ALMANAQUE } from '../content/almanaque.js';
import { TUTORIAL } from '../content/tutorial.js';
import { INTRO } from '../content/intro.js';
import { OBRAS } from '../content/obras.js';
import { REGRAS } from '../content/regras.js';
import * as padroes from './padroes.js';

const REAL = {
  EVENTOS_HISTORIA, EVENTOS_AVULSOS, EVENTOS_CRISE, NOMES, CAPITAES, FALAS_CAPITAO, CARGAS_TEXTO, ACHADOS, NAVIOS_ESPECIAIS, NOTICIAS, TELEFONE,
  CONQUISTAS, DELEGADOS, RESOLUCOES, PROJETOS, ARGUMENTOS, FALAS_VOTO, ALMANAQUE, TUTORIAL, INTRO, OBRAS, REGRAS,
};
const VAZIO = Object.fromEntries(Object.entries(REAL).map(([chave, v]) => [chave, Array.isArray(v) ? [] : {}]));

const preenchida = (x) => Array.isArray(x) && x.length > 0;
/** Une um dicionário de listas à reserva: lista vazia ou ausente usa a da reserva. */
const comReserva = (dado, reserva) => ({ ...dado, ...Object.fromEntries(Object.entries(reserva).filter(([k]) => !preenchida(dado?.[k]))) });

function montar(pacote) {
  const c = { ...VAZIO, OBRAS, REGRAS, ...pacote };
  c.NOMES = comReserva(c.NOMES, padroes.NOMES);
  c.CAPITAES = comReserva(c.CAPITAES, padroes.CAPITAES);
  c.FALAS_CAPITAO = comReserva(c.FALAS_CAPITAO, padroes.FALAS_CAPITAO);
  c.CARGAS_TEXTO = comReserva(c.CARGAS_TEXTO, padroes.CARGAS_TEXTO);
  c.ACHADOS = comReserva(c.ACHADOS, padroes.ACHADOS);
  if (!c.NOTICIAS.length) c.NOTICIAS = padroes.NOTICIAS;
  if (!c.DELEGADOS.length) c.DELEGADOS = padroes.DELEGADOS;
  if (!c.ARGUMENTOS.length) c.ARGUMENTOS = padroes.ARGUMENTOS;
  c.RESOLUCOES = { ...padroes.RESOLUCOES, ...c.RESOLUCOES };
  c.PROJETOS = { ...padroes.PROJETOS, ...c.PROJETOS };

  const eventos = new Map();
  const juntar = (itens, classe) => itens.forEach((ev) => eventos.set(ev.id, { classe, ev }));
  juntar(c.EVENTOS_AVULSOS, 'avulso');
  juntar(c.EVENTOS_CRISE, 'crise');
  juntar(c.EVENTOS_HISTORIA, 'historia');
  c.eventos = eventos;
  c.verbetes = new Set(c.ALMANAQUE.map((v) => v.id));
  return c;
}

let atual = montar(REAL);
export const conteudo = () => atual;
export function usarConteudo(pacote) { atual = montar(pacote ?? REAL); }
export const eventoPorId = (id) => atual.eventos.get(id);
