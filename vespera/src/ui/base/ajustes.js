import { ler, gravar } from './memoria.js';

const PADRAO = { geral: 0.9, musica: 0.7, efeitos: 0.9, vozes: 0.6, mudo: false, texto: 'normal', velocidade: 'normal', menosMovimento: null, vibrar: true };
const ouvintes = new Set();
const sistemaPede = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
let valores = { ...PADRAO, ...ler('ajustes', {}) };

export const ajustes = {
  ler: (chave) => valores[chave],
  todos: () => ({ ...valores }),
  mudar(novos) {
    valores = { ...valores, ...novos };
    gravar('ajustes', valores);
    aplicar();
  },
  aoMudar(fn) {
    ouvintes.add(fn);
    return () => ouvintes.delete(fn);
  },
  menosMovimento: () => valores.menosMovimento ?? Boolean(sistemaPede?.matches),
};

export function aplicar() {
  const raiz = document.documentElement;
  raiz.dataset.texto = valores.texto;
  raiz.dataset.movimento = ajustes.menosMovimento() ? 'menos' : 'normal';
  ouvintes.forEach((fn) => fn(valores));
}

sistemaPede?.addEventListener?.('change', aplicar);

export function vibrar(padrao) {
  if (!valores.vibrar) return;
  try { navigator.vibrate?.(padrao); } catch { /* aparelho sem vibração */ }
}
