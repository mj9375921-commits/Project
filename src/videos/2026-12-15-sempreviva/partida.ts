import type { Partida } from "../../erros/partidas";

// Adolf Anderssen x Jean Dufresne, Berlim 1852 — a "Partida Sempre-Viva" (Evergreen Game).
// Conferido: 47 lances legais no chess.js, termina em 24.Bxe7#.
// Stockfish: 19...Qxf3 perde (0.00 -> +5.7); depois de 20...Nxe7, 21.Qxd7+!! é mate em 4.
export const SEMPRE_VIVA: Partida = {
  id: "sempre-viva",
  lances:
    "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O d3 8.Qb3 Qf6 9.e5 Qg6 10.Re1 Nge7 11.Ba3 b5 12.Qxb5 Rb8 13.Qa4 Bb6 14.Nbd2 Bb7 15.Ne4 Qf5 16.Bxd3 Qh5 17.Nf6+ gxf6 18.exf6 Rg8 19.Rad1 Qxf3 20.Rxe7+ Nxe7 21.Qxd7+ Kxd7 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7#",
  brancas: { nome: "Adolf Anderssen", tag: "brancas" },
  pretas: { nome: "Jean Dufresne", tag: "pretas" },
  evento: "BERLIM · 1852",
  confronto: "A PARTIDA SEMPRE-VIVA",
  plyInicial: 37, // antes de 19...Qxf3
};
