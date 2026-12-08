import type { Partida } from "../../erros/partidas";

const DEEP_BLUE = { nome: "Deep Blue", tag: "IBM" };
const KASPAROV = { nome: "Garry Kasparov", tag: "campeão mundial" };

// Deep Blue x Kasparov, Nova York 1997, partida 2 (Kasparov desistiu após 45.Ra6).
// Conferido: lances legais no chess.js. Stockfish: antes de 45.Ra6 +5.7; depois +1.0 com a defesa 45...Qe3
// (ou seja, não estava perdida). NÃO afirmar "empate garantido".
export const JOGO2: Partida = {
  id: "deepblue-1997-2",
  lances:
    "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 h6 10.d4 Re8 11.Nbd2 Bf8 12.Nf1 Bd7 13.Ng3 Na5 14.Bc2 c5 15.b3 Nc6 16.d5 Ne7 17.Be3 Ng6 18.Qd2 Nh7 19.a4 Nh4 20.Nxh4 Qxh4 21.Qe2 Qd8 22.b4 Qc7 23.Rec1 c4 24.Ra3 Rec8 25.Rca1 Qd8 26.f4 Nf6 27.fxe5 dxe5 28.Qf1 Ne8 29.Qf2 Nd6 30.Bb6 Qe8 31.R3a2 Be7 32.Bc5 Bf8 33.Nf5 Bxf5 34.exf5 f6 35.Bxd6 Bxd6 36.axb5 axb5 37.Be4 Rxa2 38.Qxa2 Qd7 39.Qa7 Rc7 40.Qb6 Rb7 41.Ra8+ Kf7 42.Qa6 Qc7 43.Qc6 Qb6+ 44.Kf1 Rb8 45.Ra6",
  brancas: DEEP_BLUE,
  pretas: KASPAROV,
  evento: "NOVA YORK 1997 · PARTIDA 2",
  confronto: "DEEP BLUE x KASPAROV",
  plyInicial: 84, // antes de 43.Qc6
};

// Deep Blue x Kasparov, Nova York 1997, partida 6 (11/05/1997). Caro-Kann, 7...h6 (+0.4 -> +1.5), 8.Nxe6; 19.c4 1-0.
export const JOGO6: Partida = {
  id: "deepblue-1997-6",
  lances:
    "1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Ng5 Ngf6 6.Bd3 e6 7.N1f3 h6 8.Nxe6 Qe7 9.O-O fxe6 10.Bg6+ Kd8 11.Bf4 b5 12.a4 Bb7 13.Re1 Nd5 14.Bg3 Kc8 15.axb5 cxb5 16.Qd3 Bc6 17.Bf5 exf5 18.Rxe7 Bxe7 19.c4",
  brancas: DEEP_BLUE,
  pretas: KASPAROV,
  evento: "NOVA YORK 1997 · PARTIDA 6",
  confronto: "A ÚLTIMA PARTIDA",
  plyInicial: 12, // antes de 7.N1f3
};
