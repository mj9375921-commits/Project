import type { Partida } from "../../erros/partidas";

// Edward Lasker x George Thomas, Londres 1912 (partida amistosa).
// Conferido: todos os lances legais no chess.js; Stockfish: depois de 10...Qe7 as brancas
// têm mate forçado; 11.Qxh7+!! Kxh7 e mate em 7, terminando em 18.Kd2#.
export const LASKER_THOMAS: Partida = {
  id: "lasker-thomas",
  lances:
    "1.d4 e6 2.Nf3 f5 3.Nc3 Nf6 4.Bg5 Be7 5.Bxf6 Bxf6 6.e4 fxe4 7.Nxe4 b6 8.Ne5 O-O 9.Bd3 Bb7 10.Qh5 Qe7 11.Qxh7+ Kxh7 12.Nxf6+ Kh6 13.Neg4+ Kg5 14.h4+ Kf4 15.g3+ Kf3 16.Be2+ Kg2 17.Rh2+ Kg1 18.Kd2#",
  brancas: { nome: "Edward Lasker", tag: "mestre alemão" },
  pretas: { nome: "George Thomas", tag: "campeão de badminton" },
  evento: "LONDRES · 1912",
  confronto: "LASKER x THOMAS",
  plyInicial: 20, // antes de 11.Qxh7+
};
