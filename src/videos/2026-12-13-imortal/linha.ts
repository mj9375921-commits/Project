// Short "Entregou as duas torres e a dama" (Partida Imortal, 1851), com loop.
import { criarMontador, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { IMORTAL } from "./partida";
import roteiro from "./roteiro.json";

const montar = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const d = duracoes as Record<string, number>;
  const m = criarMontador(textos, d, "voz/imortal");

  m.cenaPartida({ carta: { rotulo: "ENTREGOU AS DUAS TORRES E A DAMA", grande: "!!" } }, IMORTAL, (c) => {
    c.som("sfx/boom.wav", 0.5);
    c.fala("h1", 0.15);
    c.fala("c1", 0.2);
    c.fimDaCarta();
    c.aval(0, "0.0");
    // 18.Bd6!! Bxg1
    c.titulo("BISPO EM D6", "#FFB800");
    c.lance(0.3, 0.4);
    c.lance(1.7, 0.4);
    c.fala("c2", 0.2);
    c.titulo("COMEU A 1ª TORRE", "#FF3B30");
    c.pausa(0.5);
    // 19.e5 Qxa1+
    c.lance(0.2, 0.35);
    c.lance(1.4, 0.4);
    c.fala("c3", 0.3);
    c.titulo("E A 2ª TORRE!", "#FF3B30");
    c.aval(3.0, "+3.0");
    c.pausa(0.8);
    // 20.Ke2 Na6 21.Nxg7+ Kd8
    for (let i = 0; i < 4; i++) c.lance(0.2 + i * 0.6, 0.3);
    c.pausa(2.6);
    c.aval("brancasMate", "M3");
    // 22.Qf6+!!
    c.som("sfx/riser.wav", 0.4);
    c.titulo("A DAMA DE GRAÇA!", "#22C55E", 0.6);
    c.lance(0.8, 0.4);
    c.fala("c4", 0.3);
    c.erro("sfx/boom.wav", 0.45, "!!");
    c.pausa(0.9);
    // 22...Nxf6 23.Be7#
    c.apagaErros();
    c.lance(0, 0.35);
    c.lance(1.5, 0.4);
    c.fala("c5", 0.2);
    c.pausa(0.3);
    c.silencioMusica(1.4);
    c.tremor();
    c.som("sfx/boom.wav", 0.55);
    c.som("sfx/fahhh.wav", 0.7, 0.1);
    c.aval("brancasMate", "1-0");
    c.faixa("XEQUE-MATE", "mate", 2.8, "com dois bispos e um cavalo");
    c.titulo("MATE COM AS PEÇAS MENORES", "#FF3B30");
    c.pausa(2.2);
    c.titulo("A PARTIDA IMORTAL", "#FFB800");
    c.fala("c6", 0.35);
    c.titulo("VOCÊ FARIA ISSO?", "#FFB800");
    c.fala("o1", 0); // sem pausa: emenda no começo
  });

  return { ...m.fim(), loop: true };
};

export const LINHA_IMORTAL = montar();
