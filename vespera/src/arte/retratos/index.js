// Porta dos retratos: retrato(id, humor) devolve um cartaz em SVG (200 por 240), sem ids nem dependências.
import { iris } from './iris.js';
import { elias } from './elias.js';
import { nina } from './nina.js';
import { otavio } from './otavio.js';
import { lia } from './lia.js';
import { baltazar } from './baltazar.js';
import { cassandra } from './cassandra.js';
import { anatol } from './anatol.js';
import { zaira } from './zaira.js';
import { mirta } from './mirta.js';
import * as delegados from './delegados.js';
import { CAPITAES } from './capitaes.js';
import { voce, narrador } from './especiais.js';

const DESENHOS = { iris, elias, nina, otavio, lia, baltazar, cassandra, anatol, zaira, mirta, ...delegados, ...CAPITAES, voce_m: h => voce('m', h), voce_f: h => voce('f', h), narrador };
const HUMORES = ['neutro', 'feliz', 'serio', 'bravo', 'triste', 'surpreso'];

export const RETRATOS = [
  'iris', 'elias', 'nina', 'otavio', 'lia', 'baltazar', 'cassandra', 'anatol', 'zaira', 'mirta',
  'cardume', 'salina', 'pomar', 'vidro', 'coral',
  'cap_tal1', 'cap_tal2', 'cap_bor1', 'cap_bor2', 'cap_mer1', 'cap_mer2', 'cap_liv1', 'cap_liv2', 'cap_sem1', 'cap_sem2',
  'voce_m', 'voce_f', 'narrador',
];

const prontos = new Map();
export function retrato(id, humor = 'neutro') {
  const quem = Object.hasOwn(DESENHOS, id) ? id : 'cap_liv1';
  const h = HUMORES.includes(humor) ? humor : 'neutro';
  const chave = `${quem} ${h}`;
  let s = prontos.get(chave);
  if (!s) {
    s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${DESENHOS[quem](h)}</svg>`;
    prontos.set(chave, s);
  }
  return s;
}
