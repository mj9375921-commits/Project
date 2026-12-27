import { POTENCIAS, lista } from './vocabulario.js';
import { acaso } from './rng.js';

/** Lê um caminho do contrato: `tesouro`, `rel.tal`, `estoque.bor.comida`, `paginas` (quantidade)… */
export function valorDe(e, caminho) {
  if (caminho === 'paginas') return e.paginas.length;
  let v = e;
  for (const parte of caminho.split('.')) v = v?.[parte];
  return typeof v === 'number' ? v : 0;
}

/** Potência com a pior (sinal -1) ou a melhor (1) relação; empate segue a ordem tal, bor, mer. */
export const extremoRel = (e, sinal) => POTENCIAS.reduce((a, b) => (sinal * e.rel[b] > sinal * e.rel[a] ? b : a));

const todos = (v, teste) => lista(v).every(teste);
const algum = (v, teste) => lista(v).some(teste);

const TESTES = {
  dia: (v, e) => algum(v, (d) => d === e.dia),
  diaMin: (v, e) => e.dia >= v,
  diaMax: (v, e) => e.dia <= v,
  ato: (v, e) => algum(v, (a) => a === e.ato),
  flag: (v, e) => todos(v, (f) => Boolean(e.flags[f])),
  semFlag: (v, e) => todos(v, (f) => !e.flags[f]),
  menorRel: (v, e) => extremoRel(e, -1) === v,
  maiorRel: (v, e) => extremoRel(e, 1) === v,
  min: (v, e) => Object.entries(v).every(([c, n]) => valorDe(e, c) >= n),
  max: (v, e) => Object.entries(v).every(([c, n]) => valorDe(e, c) <= n),
  obra: (v, e) => todos(v, (o) => e.obras.includes(o)),
  semObra: (v, e) => todos(v, (o) => !e.obras.includes(o)),
  viu: (v, e) => todos(v, (id) => id in e.vistos.eventos),
  naoViu: (v, e) => todos(v, (id) => !(id in e.vistos.eventos)),
  clima: (v, e) => algum(v, (c) => c === e.clima),
  dificuldade: (v, e) => algum(v, (d) => d === e.dificuldade),
  ou: (v, e) => v.some((c) => avaliar(c, e)),
  // `chance` só conta quando o motor sorteia a cena (veja `avaliarComSorte`); numa leitura pura, passa.
  chance: () => true,
};
export const CHAVES_DE_CONDICAO = Object.keys(TESTES);

/** Condição do contrato (seção 5). Pura: pode ser usada pela tela. */
export function avaliar(cond, e) {
  if (!cond) return true;
  return Object.entries(cond).every(([chave, v]) => (TESTES[chave] ? TESTES[chave](v, e) : false));
}

/** Igual a `avaliar`, mas sorteia `chance`. Só o motor usa, dentro de uma ação. */
export function avaliarComSorte(cond, e) {
  return avaliar(cond, e) && (cond?.chance === undefined || acaso(e) < cond.chance);
}
