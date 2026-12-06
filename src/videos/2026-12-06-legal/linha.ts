// Short "A armadilha que entrega a dama de propósito" (mate de Légal), com loop.
import { criarMontador, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { LEGAL, LEGAL_CERTO } from "./partida";
import roteiro from "./roteiro.json";

const montar = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const d = duracoes as Record<string, number>;
  const m = criarMontador(textos, d, "voz/legal");

  m.cenaPartida({ carta: { rotulo: "A ARMADILHA QUE GANHA EM", grande: "7" } }, LEGAL, (c) => {
    c.som("sfx/boom.wav", 0.5);
    c.fala("h1", 0.15);
    c.fimDaCarta();
    // 1.e4 e5 2.Nf3 d6 3.Bc4 durante a fala
    for (let i = 0; i < 5; i++) c.lance(0.25 + i * 0.5, 0.3);
    c.titulo("O COMEÇO", "#FFFFFF");
    c.fala("c1", 0.4);
    // 3...Bg4 4.Nc3 g6
    for (let i = 0; i < 3; i++) c.lance(0.2 + i * 0.6, 0.3);
    c.titulo("CAVALO PRESO?", "#FFFFFF", 0.3);
    c.seta("g4", "d1", "#FF3B30", 2.6, 0.6);
    c.fala("c2", 0.1);
    // 5.Nxe5!
    c.som("sfx/riser.wav", 0.4, -0.5);
    c.lance(0.5, 0.35);
    c.titulo("A DAMA FICOU DE GRAÇA!", "#FFB800", 0.5);
    c.aval(2.5, "+2.5", 0.9);
    c.fala("c3", 0.2);
    // 5...Bxd1??
    c.lance(0, 0.4);
    c.pausa(0.45);
    c.erro("sfx/aiaiai.wav", 0.65);
    c.aval("brancasMate", "M2");
    c.titulo("COMEU A DAMA?!", "#FF3B30");
    c.pausa(0.4);
    c.fala("c4", 0.3);
    // 6.Bxf7+ Ke7
    c.lance(0.3, 0.35);
    c.lance(1.6, 0.35);
    c.titulo("XEQUE!", "#FF3B30", 0.3);
    c.fala("c5", 0.1);
    // 7.Nd5#
    c.lance(0.4, 0.35);
    c.fala("c6", 0.0);
    c.pausa(0.15);
    c.silencioMusica(1.4);
    c.tremor();
    c.som("sfx/boom.wav", 0.55);
    c.som("sfx/fahhh.wav", 0.7, 0.1);
    c.aval("brancasMate", "1-0");
    c.faixa("XEQUE-MATE", "mate", 2.6, "em 7 lances");
    c.titulo("MATE EM 7", "#FF3B30");
    c.pausa(2.0);
  });

  // "Voltando a fita": o lance certo era 5...dxe5
  m.cenaPartida({ semCarta: true }, LEGAL_CERTO, (c) => {
    c.som("sfx/arranhao.wav", 0.7);
    c.aval(2.5, "+2.5");
    c.titulo("O CERTO ERA ISSO", "#22C55E");
    c.seta("d6", "e5", "#22C55E", 4.5, 0.2);
    c.fala("c7", 0.35);
    c.titulo("MANDA PRO AMIGO", "#FFB800");
    c.fala("o1", 0); // sem pausa: emenda no começo
  });

  return { ...m.fim(), loop: true };
};

export const LINHA_LEGAL = montar();
