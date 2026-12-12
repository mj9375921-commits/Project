// Short "O mate que pega todo iniciante" (mate do pastor), com loop e a defesa no fim.
import { criarMontador, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { PASTOR, PASTOR_DEFESA } from "./partida";
import roteiro from "./roteiro.json";

const montar = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>, "voz/pastor");

  m.cenaPartida({ carta: { rotulo: "O MATE QUE PEGA TODO MUNDO", grande: "4" } }, PASTOR, (c) => {
    c.som("sfx/boom.wav", 0.5);
    c.fala("h1", 0.15);
    c.fimDaCarta();
    c.aval(0, "0.0");
    // 1.e4 e5 2.Bc4 Nc6
    for (let i = 0; i < 4; i++) c.lance(0.3 + i * 0.5, 0.3);
    c.titulo("O ALVO: F7", "#FFB800", 1.2);
    c.seta("c4", "f7", "#FFB800", 3.0, 1.6);
    c.fala("c1", 0.3);
    // 3.Qh5
    c.lance(0.4, 0.35);
    c.titulo("DOIS ATACANDO F7", "#FF3B30", 0.5);
    c.seta("h5", "f7", "#FF3B30", 3.2, 0.9);
    c.som("sfx/riser.wav", 0.4, 0.4);
    c.fala("c2", 0.3);
    // 3...Nf6??
    c.lance(0.3, 0.35);
    c.pausa(0.7);
    c.erro(null);
    c.aval("brancasMate", "M1");
    c.titulo("NÃO VIU!", "#FF3B30");
    c.fala("c3", 0.2);
    // 4.Qxf7#
    c.apagaErros();
    c.lance(0.2, 0.35);
    c.pausa(0.3);
    c.silencioMusica(1.4);
    c.tremor();
    c.som("sfx/boom.wav", 0.55);
    c.som("sfx/fahhh.wav", 0.7, 0.1);
    c.aval("brancasMate", "1-0");
    c.faixa("MATE DO PASTOR", "mate", 2.6, "em 4 lances");
    c.titulo("MATE EM 4", "#FF3B30");
    c.fala("c4", 1.6);
  });

  // Volta a fita: a defesa 3...g6
  m.cenaPartida({ semCarta: true }, PASTOR_DEFESA, (c) => {
    c.som("sfx/arranhao.wav", 0.7);
    c.aval(0.1, "0.0");
    c.titulo("COMO DEFENDER", "#22C55E");
    c.seta("g7", "g6", "#22C55E", 4.0, 0.3);
    c.fala("c5", 0.4);
    c.titulo("JÁ CAIU NESSA?", "#FFB800");
    c.fala("o1", 0); // sem pausa: emenda no começo
  });

  return { ...m.fim(), loop: true };
};

export const LINHA_PASTOR = montar();
