// Apoio dos testes do motor e dos robôs: jogadores automáticos que só enxergam o passo, como uma pessoa.
import { agir, novoJogo, passo } from '../src/engine/index.js';

/** Sorteio próprio dos jogadores, separado do acaso da partida. */
export function sorteador(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clonar = (x) => JSON.parse(JSON.stringify(x));
const livres = (itens) => itens.filter((x) => x.disponivel);

/** Todas as ações que a tela permitiria agora. */
export function acoesPossiveis(p) {
  switch (p.tipo) {
    case 'evento': return livres(p.escolhas).map((x) => ({ tipo: 'escolha', indice: x.indice }));
    case 'navio': return [
      ...livres(p.opcoes).map((o) => ({ tipo: 'navio', acao: o.acao })),
      ...(p.acusavel ? p.navio.campos.map((campo) => ({ tipo: 'navio', acao: 'acusar', campo })) : []),
      ...(p.podeChamar ? p.fila.map((_, indice) => ({ tipo: 'chamar', indice })) : []),
    ];
    case 'gabinete': return [
      { tipo: 'dormir' },
      ...(p.liberado.telefone ? Object.entries(p.telefone).flatMap(([pot, itens]) => livres(itens).map((x) => ({ tipo: 'ligar', pot, assunto: x.assunto }))) : []),
      ...(p.liberado.obras ? livres(p.obras).map((o) => ({ tipo: 'obra', id: o.id })) : []),
      ...(p.liberado.armazem ? p.armazem.itens.flatMap((i) => livres(i.acoes).map((a) => ({ tipo: 'armazem', ...a.acao }))) : []),
      ...(p.liberado.rua ? livres(p.rua).map((x) => ({ tipo: 'rua', id: x.id })) : []),
      ...(p.liberado.mapa ? p.mapa.potencias.flatMap(({ id, tarifa }) => p.tarifas.filter((t) => t !== tarifa).map((valor) => ({ tipo: 'tarifa', pot: id, valor }))) : []),
    ];
    case 'conselho': {
      if (p.final && !p.projeto) return livres(p.projetos).map((x) => ({ tipo: 'projeto', id: x.id }));
      if (p.final && !p.argumento) return p.argumentos.map((x) => ({ tipo: 'argumento', id: x.id }));
      if (!p.lado) return [{ tipo: 'lado', lado: 'sim' }, { tipo: 'lado', lado: 'nao' }];
      return [{ tipo: 'votar' }, ...livres(p.cartas).flatMap((c) => p.delegados.filter((d) => d.move[c.id] > 0).map((d) => ({ tipo: 'carta', carta: c.id, delegado: d.id })))];
    }
    case 'fim': return [];
    default: return [{ tipo: 'seguir' }];
  }
}

/** Joga com `decidir(passo, acoes, e)` até o fim ou até `parar(passo, e)`. */
export function jogar(e, decidir, parar = () => false, aCada = () => {}) {
  for (let n = 0; n < 8000; n++) {
    const p = passo(e);
    if (p.tipo === 'fim' || parar(p, e)) return e;
    const acao = decidir(p, acoesPossiveis(p), e);
    const r = agir(e, acao);
    if (!r.ok) throw new Error(`Ação oferecida e recusada: ${JSON.stringify(acao)}: ${r.erro}`);
    aCada(e, r, acao, p);
  }
  throw new Error('A partida não termina.');
}

const PREFIXO = { tal: 'TAL', bor: 'BOR', mer: 'MER', liv: 'LIV', sem: 'SEM' };
const EXPORTA = { tal: 'comida', bor: 'energia', mer: 'industria' };
const MAX_GENTE = { pesqueiro: 12, veleiro: 12, rebocador: 12, pesquisa: 40, passageiros: 60, guerra: 300 };
/** Campos cuja pista está à vista, lendo só o que a pessoa vê e as regras das Ordens do dia. */
export function suspeitos({ navio: n, mercado, clima }) {
  const comercial = n.carga in mercado;
  return [
    !n.registro.startsWith(PREFIXO[n.bandeira]) && 'registro',
    n.calado !== null && n.calado > n.qtd + (clima === 'tempestade' ? 1 : 0) && 'calado',
    comercial && EXPORTA[n.origem] && EXPORTA[n.origem] !== n.carga && 'carga',
    comercial && n.valor < 0.75 * mercado[n.carga] * n.qtd && 'valor',
    n.transponder === false && 'transponder',
    n.tripulacao !== null && n.tripulacao > (MAX_GENTE[n.tipo] ?? 30) && 'tripulacao',
  ].filter(Boolean);
}

/** Conduta mansa para atravessar os dias nos testes: acusa a pista, libera o honesto, dorme cedo. */
export function manso(p, acoes) {
  if (p.tipo !== 'navio') return acoes[0];
  const { navio: n } = p;
  const [pista] = suspeitos(p).filter((c) => n.campos.includes(c));
  if (pista && p.acusavel) return { tipo: 'navio', acao: 'acusar', campo: pista };
  const quer = n.revelado && n.conteudo ? ['multar', 'apreender', 'barrar'] : suspeitos(p).length ? ['barrar'] : ['liberar'];
  return acoes.find((a) => a.tipo === 'navio' && quer.includes(a.acao));
}

export const partida = (seed, extra = {}) => novoJogo({ seed, dificuldade: 'diplomata', ...extra });
/** Leva a partida até o primeiro passo do tipo pedido no dia pedido (ou até o fim, se ele não vier). */
export const ate = (e, dia, tipo) => jogar(e, manso, (p) => e.dia >= dia && p.tipo === tipo);
export const aoAcaso = (rnd) => (_, acoes) => acoes[Math.floor(rnd() * acoes.length)];
