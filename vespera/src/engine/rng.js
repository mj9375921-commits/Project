// Acaso com semente guardada no estado (mulberry32): mesma semente e mesmas ações, mesma partida.
export function acaso(e) {
  e.rng = (e.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(e.rng ^ (e.rng >>> 15), 1 | e.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const inteiro = (e, min, max) => min + Math.floor(acaso(e) * (max - min + 1));
export const entre = (e, min, max) => min + acaso(e) * (max - min);
export const sorte = (e, probabilidade) => acaso(e) < probabilidade;
export const escolher = (e, itens) => itens[Math.floor(acaso(e) * itens.length)];

export function pesado(e, itens, peso) {
  const total = itens.reduce((soma, x) => soma + peso(x), 0);
  if (total <= 0) return itens.length ? escolher(e, itens) : undefined;
  let alvo = acaso(e) * total;
  for (const x of itens) {
    alvo -= peso(x);
    if (alvo < 0) return x;
  }
  return itens[itens.length - 1];
}

export function embaralhar(e, itens) {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(acaso(e) * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/** Tira um item como de um baralho: ninguém repete enquanto houver carta. O monte fica no estado. */
export function tirar(e, chave, itens) {
  if (!itens?.length) return undefined;
  let monte = (e.baralhos[chave] ?? []).filter((i) => i < itens.length);
  if (!monte.length) monte = embaralhar(e, itens.map((_, i) => i));
  const i = monte.pop();
  e.baralhos[chave] = monte;
  return itens[i];
}
