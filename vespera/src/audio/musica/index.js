// Trilha de VÉSPERA: composta em notas (partituras/), tocada por instrumentos calculados (sintese/). Sem arquivos.
import { criarMaestro } from './maestro.js';

const nada = () => {};
const MUDO = { tocar: nada, parar: nada, tensao: nada, preparar: () => Promise.resolve() };

export function criarMusica(ctx, saida) {
  if (!ctx || !saida) return MUDO;
  try {
    const m = criarMaestro(ctx, saida);
    const proteger = (f) => (...a) => { try { return f(...a); } catch { return undefined; } }; // áudio nunca derruba o jogo
    return { tocar: proteger((nome, o) => { m.tocar(nome, o); }), parar: proteger((o) => m.parar(o)), tensao: proteger(m.tensao), preparar: () => m.preparar().catch(nada) };
  } catch {
    return MUDO;
  }
}
