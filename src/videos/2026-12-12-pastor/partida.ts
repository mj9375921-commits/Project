import type { Partida } from "../../erros/partidas";

// Mate do pastor (armadilha clássica de iniciante). Lances legais no chess.js.
// Stockfish: depois de 3...Nf6?? as brancas têm mate em 1; a defesa é 3...g6 (melhor lance).
export const PASTOR: Partida = {
  id: "mate-do-pastor",
  lances: "1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qxf7#",
  brancas: { nome: "Seu amigo", tag: "brancas" },
  pretas: { nome: "Você", tag: "pretas" },
  evento: "MATE DO PASTOR",
  confronto: "4 LANCES",
  plyInicial: 0,
};

// Mesma partida parada antes do erro 3...Nf6, pra mostrar a defesa
export const PASTOR_DEFESA: Partida = { ...PASTOR, plyInicial: 5 };
