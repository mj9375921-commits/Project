import { LIMIAR } from './numeros.js';
import { POTENCIAS } from './vocabulario.js';

const cai = (limiar) => ({ critica: (v) => v <= limiar, fatal: (v) => v <= 0, beira: 1 });

/** As seis formas de perder antes da última noite. `beira` é onde a barra segura até a cena de crise ser mostrada. */
export const CRISES = [
  { chave: 'tensao', fim: 'guerra', critica: (v) => v >= LIMIAR.tensao, fatal: (v) => v >= 100, beira: 99, aviso: 'A Tensão passou de 85. Em 100, começa a guerra.' },
  { chave: 'povo', fim: 'revolta', ...cai(LIMIAR.povo), aviso: 'O povo está no limite. Se o apoio chegar a zero, a Torre cai.' },
  ...POTENCIAS.map((p) => ({ chave: `rel.${p}`, fim: `ocupacao_${p}`, ...cai(LIMIAR.rel), pot: p })),
  { chave: 'tesouro', fim: 'falencia', critica: (v) => v < 0, fatal: () => false, aviso: 'O cofre está no vermelho. Três noites seguidas assim e a Torre fecha as portas.' },
];
const PORCHAVE = Object.fromEntries(CRISES.map((c) => [c.chave, c]));

/** Valor em que a barra segura enquanto a crise dela não foi mostrada, ou `null` se já pode ir até o fim. */
export function beira(e, chave) {
  const crise = PORCHAVE[chave];
  return crise?.beira !== undefined && !e.crises[chave]?.mostrada ? crise.beira : null;
}

/** Descobre de qual barra uma cena de crise trata, lendo o próprio `quando` dela. */
export function barraDaCrise(ev) {
  const { min = {}, max = {} } = ev.quando ?? {};
  if ('tensao' in min) return 'tensao';
  return CRISES.map((c) => c.chave).find((chave) => chave in max) ?? null;
}
