import type { Partida } from "../../erros/partidas";

// Mate de Légal (armadilha clássica do século 18, com o nome de Kermeur de Légal).
// Conferido: lances legais no chess.js; Stockfish: depois de 4...g6, 5.Nxe5! funciona (+2.5);
// 5...Bxd1?? permite mate em 2 (6.Bxf7+ Ke7 7.Nd5#); o certo era 5...dxe5 (só perde um peão).
export const LEGAL: Partida = {
  id: "legal",
  lances: "1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 g6 5.Nxe5 Bxd1 6.Bxf7+ Ke7 7.Nd5#",
  brancas: { nome: "Você", tag: "brancas" },
  pretas: { nome: "Seu amigo", tag: "pretas" },
  evento: "ARMADILHA DE LÉGAL · SÉCULO 18",
  confronto: "MATE EM 7 LANCES",
  plyInicial: 0,
};

// Mesma partida, parada antes do erro 5...Bxd1?? (pra mostrar o lance certo)
export const LEGAL_CERTO: Partida = { ...LEGAL, plyInicial: 9 };
