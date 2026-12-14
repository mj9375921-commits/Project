import type { Partida } from "../../erros/partidas";

// Paul Morphy x Duque de Brunswick e Conde Isouard, Paris 1858 — a "Partida da Ópera".
// Conferido: 33 lances legais no chess.js, termina em 17.Rd8#.
// Stockfish: na posição antes de 16.Qb8+ são mate em 2, e Qb8+ é o melhor lance.
export const OPERA: Partida = {
  id: "partida-da-opera",
  lances:
    "1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8#",
  brancas: { nome: "Paul Morphy", tag: "brancas jogam" },
  pretas: { nome: "Duque e Conde", tag: "pretas" },
  evento: "VOCÊ ACHARIA?",
  confronto: "MATE EM 2",
  plyInicial: 30, // antes de 16.Qb8+
};
