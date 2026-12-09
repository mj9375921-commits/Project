import type { Partida } from "../../erros/partidas";

// Mate do louco: o xeque-mate mais rápido possível (1.f3 e5 2.g4 Qh4#).
// Stockfish: depois de 2.g4 as pretas têm mate em 1.
export const LOUCO: Partida = {
  id: "mate-do-louco",
  lances: "1.f3 e5 2.g4 Qh4#",
  brancas: { nome: "Seu amigo", tag: "brancas" },
  pretas: { nome: "Você", tag: "pretas" },
  evento: "MATE DO LOUCO",
  confronto: "2 LANCES",
  plyInicial: 0,
};
