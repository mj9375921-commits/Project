// Linha do tempo do short "Ele entregou a dama e o rei atravessou o tabuleiro".
import type { Square } from "chess.js";
import { criarMontador, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { LASKER_THOMAS } from "./partida";
import roteiro from "./roteiro.json";

const montar = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>, "voz/lasker");

  m.cenaPartida({ carta: { rotulo: "ELE ENTREGOU A DAMA", grande: "!!" } }, LASKER_THOMAS, (c) => {
    c.som("sfx/boom.wav", 0.55);
    c.pausa(0.15);
    c.fala("h1", 0.2);
    c.fala("c1", 0.2);
    c.fimDaCarta();
    c.titulo("LANCE 11", "#FFFFFF", 0.3);
    c.fala("c2", 0.05);
    // 11.Qxh7+!!
    c.lance(0, 0.45);
    c.pausa(0.5);
    c.erro("sfx/boom.wav", 0.5, "!!");
    c.titulo("ENTREGOU A DAMA!", "#22C55E");
    c.pausa(0.8);
    // 11...Kxh7
    c.lance(0.9, 0.4);
    c.fala("c3", 0.1);
    c.aval("brancasMate", "M7");
    c.som("sfx/riser.wav", 0.5);
    c.titulo("MATE FORÇADO", "#FFB800");
    c.fala("c4", 0.15);
    // A caçada: 12.Nxf6+ Kh6 13.Neg4+ Kg5 14.h4+ Kf4 15.g3+ Kf3 16.Be2+ Kg2 17.Rh2+ Kg1
    const passosDoRei: [Square, Square][] = [
      ["h7", "h6"], ["h6", "g5"], ["g5", "f4"], ["f4", "f3"], ["f3", "g2"], ["g2", "g1"],
    ];
    c.titulo("CAÇA AO REI", "#FF3B30");
    for (let i = 0; i < 12; i++) {
      c.lance(i * 0.55, 0.3);
      if (i % 2 === 1) c.seta(passosDoRei[(i - 1) / 2][0], passosDoRei[(i - 1) / 2][1], "#FF3B30", 0.7, i * 0.55);
    }
    c.som("sfx/aiaiai.wav", 0.55, 3.4);
    c.fala("c5", 0.2);
    c.fala("c6", 0.1);
    c.titulo("O REI FOI PARAR EM G1!", "#FFB800");
    c.fala("c7", 0.35);
    c.titulo("E O MATE?", "#FFFFFF");
    c.fala("c8", 0.05);
    // 18.Kd2#
    c.lance(0, 0.4);
    c.pausa(0.4);
    c.silencioMusica(1.6);
    c.tremor();
    c.som("sfx/boom.wav", 0.55);
    c.som("sfx/fahhh.wav", 0.7, 0.1);
    c.aval("brancasMate", "1-0");
    c.faixa("XEQUE-MATE", "mate", 3.2, "com o próprio rei");
    c.titulo("MATE COM O REI", "#FF3B30");
    c.pausa(1.9);
    c.titulo("VOCÊ TERIA CORAGEM?", "#FFB800");
    c.fala("o1", 1.3);
  });

  return m.fim();
};

export const LINHA_LASKER = montar();
