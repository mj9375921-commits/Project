// Partidas reais, lance a lance (notação SAN). Conferidas com chess.js
// (todos os lances são legais) e com o Stockfish (avaliações abaixo).

export type Jogador = { nome: string; tag: string };

export type Partida = {
  id: "carlsen" | "ding" | "kramnik";
  lances: string;
  brancas: Jogador;
  pretas: Jogador;
  evento: string; // linha pequena acima do título
  confronto: string; // título grande inicial
  // Índice do meio-lance (ply) mostrado no começo da cena.
  plyInicial: number;
};

export const PARTIDAS: Record<Partida["id"], Partida> = {
  // Carlsen x Anand, Mundial 2014 (Sóchi), partida 6.
  // 26.Kd2?? (avaliação +0.3 -> -2.7, 26...Nxe5! ganhava) 26...a4?? (volta a +0.5)
  carlsen: {
    id: "carlsen",
    lances:
      "1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 a6 5.c4 Nf6 6.Nc3 Bb4 7.Qd3 Nc6 8.Nxc6 dxc6 9.Qxd8+ Kxd8 10.e5 Nd7 11.Bf4 Bxc3+ 12.bxc3 Kc7 13.h4 b6 14.h5 h6 15.O-O-O Bb7 16.Rd3 c5 17.Rg3 Rag8 18.Bd3 Nf8 19.Be3 g6 20.hxg6 Nxg6 21.Rh5 Bc6 22.Bc2 Kb7 23.Rg4 a5 24.Bd1 Rd8 25.Bc2 Rdg8 26.Kd2 a4 27.Ke2 a3 28.f3 Rd8 29.Ke1 Rd7 30.Bc1 Ra8 31.Ke2 Ba4 32.Be4+ Bc6 33.Bxg6 fxg6 34.Rxg6 Ba4 35.Rxe6 Rd1 36.Bxa3 Ra1 37.Ke3 Bc2 38.Re7+",
    brancas: { nome: "Magnus Carlsen", tag: "campeão mundial" },
    pretas: { nome: "Viswanathan Anand", tag: "ex-campeão mundial" },
    evento: "MUNDIAL 2014 · SÓCHI · PARTIDA 6",
    confronto: "CARLSEN x ANAND",
    plyInicial: 50,
  },
  // Ding Liren x Gukesh, Mundial 2024 (Singapura), partida 14.
  // 55.Rf2?? (avaliação 0.0 -> -6.1). Gukesh venceu e virou campeão com 18 anos.
  ding: {
    id: "ding",
    lances:
      "1.Nf3 d5 2.g3 c5 3.Bg2 Nc6 4.d4 e6 5.O-O cxd4 6.Nxd4 Nge7 7.c4 Nxd4 8.Qxd4 Nc6 9.Qd1 d4 10.e3 Bc5 11.exd4 Bxd4 12.Nc3 O-O 13.Nb5 Bb6 14.b3 a6 15.Nc3 Bd4 16.Bb2 e5 17.Qd2 Be6 18.Nd5 b5 19.cxb5 axb5 20.Nf4 exf4 21.Bxc6 Bxb2 22.Qxb2 Rb8 23.Rfd1 Qb6 24.Bf3 fxg3 25.hxg3 b4 26.a4 bxa3 27.Rxa3 g6 28.Qd4 Qb5 29.b4 Qxb4 30.Qxb4 Rxb4 31.Ra8 Rxa8 32.Bxa8 g5 33.Bd5 Bf5 34.Rc1 Kg7 35.Rc7 Bg6 36.Rc4 Rb1+ 37.Kg2 Re1 38.Rb4 h5 39.Ra4 Re5 40.Bf3 Kh6 41.Kg1 Re6 42.Rc4 g4 43.Bd5 Rd6 44.Bb7 Kg5 45.f3 f5 46.fxg4 hxg4 47.Rb4 Bf7 48.Kf2 Rd2+ 49.Kg1 Kf6 50.Rb6+ Kg5 51.Rb4 Be6 52.Ra4 Rb2 53.Ba8 Kf6 54.Rf4 Ke5 55.Rf2 Rxf2 56.Kxf2 Bd5 57.Bxd5 Kxd5 58.Ke3 Ke5",
    brancas: { nome: "Ding Liren", tag: "campeão mundial" },
    pretas: { nome: "Gukesh D.", tag: "18 anos" },
    evento: "MUNDIAL 2024 · SINGAPURA · ÚLTIMA PARTIDA",
    confronto: "DING x GUKESH",
    plyInicial: 108,
  },
  // Deep Fritz x Kramnik, Bonn 2006, partida 2.
  // 34...Qe3?? (avaliação 0.0 -> mate em 1) 35.Qh7#
  kramnik: {
    id: "kramnik",
    lances:
      "1.d4 d5 2.c4 dxc4 3.e4 b5 4.a4 c6 5.Nc3 b4 6.Na2 Nf6 7.e5 Nd5 8.Bxc4 e6 9.Nf3 a5 10.Bg5 Qb6 11.Nc1 Ba6 12.Qe2 h6 13.Be3 Bxc4 14.Qxc4 Nd7 15.Nb3 Be7 16.Rc1 O-O 17.O-O Rfc8 18.Qe2 c5 19.Nfd2 Qc6 20.Qh5 Qxa4 21.Nxc5 Nxc5 22.dxc5 Nxe3 23.fxe3 Bxc5 24.Qxf7+ Kh8 25.Qf3 Rf8 26.Qe4 Qd7 27.Nb3 Bb6 28.Rfd1 Qf7 29.Rf1 Qa7 30.Rxf8+ Rxf8 31.Nd4 a4 32.Nxe6 Bxe3+ 33.Kh1 Bxc1 34.Nxf8 Qe3 35.Qh7#",
    brancas: { nome: "Deep Fritz", tag: "computador" },
    pretas: { nome: "Vladimir Kramnik", tag: "campeão mundial" },
    evento: "BONN 2006 · HUMANO x MÁQUINA",
    confronto: "KRAMNIK x FRITZ",
    plyInicial: 67,
  },
};

export const listaDeLances = (p: Partida) =>
  p.lances
    .split(/\s+/)
    .map((t) => t.replace(/^\d+\./, ""))
    .filter(Boolean);
