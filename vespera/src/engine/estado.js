import { DIFICULDADES, INICIO } from './numeros.js';
import { NECESSIDADES, POTENCIAS } from './vocabulario.js';

export const VERSAO = 1;
const porPotencia = (valor) => Object.fromEntries(POTENCIAS.map((p) => [p, valor]));

export function estadoInicial({ seed = 1, dificuldade, genero, nome, pularTutorial = false } = {}) {
  const semente = Number.isFinite(Number(seed)) ? Number(seed) >>> 0 : 1;
  const nivel = Object.hasOwn(DIFICULDADES, dificuldade ?? '') ? dificuldade : 'diplomata';
  return {
    versao: VERSAO, seed: semente, rng: semente, dificuldade: nivel, genero: genero === 'f' ? 'f' : 'm',
    nome: String(nome ?? '').trim().slice(0, 24), dia: 1, ato: 1, pendentes: [],
    tesouro: DIFICULDADES[nivel].florins, povo: INICIO.povo, tensao: INICIO.tensao, rel: { ...INICIO.rel },
    estoque: Object.fromEntries(POTENCIAS.map((p) => [p, Object.fromEntries(NECESSIDADES[p].map((b) => [b, INICIO.estoque]))])),
    arsenal: porPotencia(INICIO.arsenal), tarifa: { ...porPotencia(INICIO.tarifa), liv: INICIO.tarifa },
    armazem: { energia: 0, comida: 0, industria: 0, armas: 0 }, obras: [], cartas: { favor: 0, segredo: 0, promessa: INICIO.promessas },
    paginas: [], flags: {}, regras: [], agenda: [], vistos: { eventos: {}, navios: {}, noticias: {}, almanaque: {} },
    dividas: [], promessas: [], turno: null, noite: null, conselho: null, hoje: {}, historico: [],
    estat: {
      navios: 0, liberados: 0, barrados: 0, inspecionados: 0, comprados: 0, multados: 0, apreendidos: 0, acusacoesCertas: 0, acusacoesErradas: 0,
      infracoes: 0, acertos: 0, subornos: 0, florinsPedagio: 0, florinsLucro: 0, desistiram: 0, ligacoes: 0, obras: 0, resgates: 0,
    },
    conquistas: [], tutorial: { visto: {}, pular: Boolean(pularTutorial) }, fim: null,
    // Uso interno do motor
    clima: 'limpo', jornal: null, noticias: [], compromissos: [], ultimas: {}, amanha: { horas: 0, sussurro: false }, vermelho: 0, contador: 0,
    baralhos: {}, restos: {}, crises: {},
  };
}

/** Confere se `dado` tem a mesma forma de `modelo`: mesmos tipos, números de verdade, nenhuma chave faltando. */
function mesmaForma(modelo, dado) {
  if (modelo === null) return true;
  if (typeof modelo === 'number') return Number.isFinite(dado);
  if (typeof modelo !== 'object') return typeof dado === typeof modelo;
  if (Array.isArray(modelo)) return Array.isArray(dado);
  return dado !== null && typeof dado === 'object' && !Array.isArray(dado) && Object.keys(modelo).every((k) => mesmaForma(modelo[k], dado[k]));
}

/** Copia e completa um estado salvo. Campo que ainda não existia quando a partida foi salva recebe o valor inicial. */
export function recuperar(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.versao !== VERSAO) return null;
  const modelo = estadoInicial({ dificuldade: obj.dificuldade });
  const e = { ...modelo, ...structuredClone(obj) };
  const valido = mesmaForma(modelo, e) && Object.hasOwn(DIFICULDADES, e.dificuldade) && Number.isInteger(e.dia) && e.dia >= 1 && e.dia <= 21 && e.pendentes.length > 0;
  return valido ? e : null;
}
