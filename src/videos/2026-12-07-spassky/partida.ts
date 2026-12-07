import type { Partida } from "../../erros/partidas";

// Spassky x Fischer, Reykjavik 1972, partida 1. Lances legais no chess.js.
// Stockfish (prof. 20): antes de 29...Bxh2 +0.04; depois +0.23; após 35.Kxg3 (bispo perdido) +0.22 — segue empatado.
export const SPASSKY_FISCHER: Partida = {
  id: "spassky-fischer-1",
  lances:
    "1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.Nc3 Bb4 5.e3 O-O 6.Bd3 c5 7.O-O Nc6 8.a3 Ba5 9.Ne2 dxc4 10.Bxc4 Bb6 11.dxc5 Qxd1 12.Rxd1 Bxc5 13.b4 Be7 14.Bb2 Bd7 15.Rac1 Rfd8 16.Ned4 Nxd4 17.Nxd4 Ba4 18.Bb3 Bxb3 19.Nxb3 Rxd1+ 20.Rxd1 Rc8 21.Kf1 Kf8 22.Ke2 Ne4 23.Rc1 Rxc1 24.Bxc1 f6 25.Na5 Nd6 26.Kd3 Bd8 27.Nc4 Bc7 28.Nxd6 Bxd6 29.b5 Bxh2 30.g3 h5 31.Ke2 h4 32.Kf3 Ke7 33.Kg2 hxg3 34.fxg3 Bxg3 35.Kxg3",
  brancas: { nome: "Boris Spassky", tag: "campeão mundial" },
  pretas: { nome: "Bobby Fischer", tag: "desafiante" },
  evento: "REYKJAVIK 1972 · PARTIDA 1",
  confronto: "SPASSKY x FISCHER",
  plyInicial: 57, // antes de 29...Bxh2
};
