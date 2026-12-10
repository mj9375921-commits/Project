import type { Partida } from "../../erros/partidas";

// Richard Réti x Savielly Tartakower, Viena 1910. Lances legais no chess.js.
// Stockfish: depois de 8...Nxe4 as brancas têm mate em 3 começando com 9.Qd8+!! (melhor lance).
export const RETI: Partida = {
  id: "reti-tartakower",
  lances: "1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Qd3 e5 6.dxe5 Qa5+ 7.Bd2 Qxe5 8.O-O-O Nxe4 9.Qd8+ Kxd8 10.Bg5+ Kc7 11.Bd8#",
  brancas: { nome: "Richard Réti", tag: "brancas jogam" },
  pretas: { nome: "Savielly Tartakower", tag: "pretas" },
  evento: "VOCÊ ACHARIA?",
  confronto: "MATE EM 3",
  plyInicial: 16, // antes de 9.Qd8+
};
