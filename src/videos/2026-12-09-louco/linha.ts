// Short "O mate mais rápido que existe" (mate do louco), com loop.
import { criarMontador, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { LOUCO } from "./partida";
import roteiro from "./roteiro.json";

const montar = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>, "voz/louco");

  m.cenaPartida({ carta: { rotulo: "O MATE MAIS RÁPIDO", grande: "2" } }, LOUCO, (c) => {
    c.som("sfx/boom.wav", 0.5);
    c.fala("h1", 0.15);
    c.fimDaCarta();
    c.titulo("LANCE 1", "#FFFFFF");
    c.aval(0, "0.0");
    // 1.f3 e5
    c.lance(1.0, 0.35);
    c.lance(2.6, 0.35);
    c.aval(-0.7, "−0.7", 1.3);
    c.fala("c1", 0.3);
    // 2.g4??
    c.titulo("LANCE 2", "#FFFFFF");
    c.lance(1.6, 0.35);
    c.fala("c2", 0.1);
    c.erro("sfx/bruh.wav", 0.7);
    c.aval("pretasMate", "M1");
    c.titulo("PEÃO EM G4??", "#FF3B30");
    c.pausa(0.9);
    // 2...Qh4#
    c.apagaErros();
    c.lance(0.3, 0.4);
    c.fala("c3", 0.0);
    c.pausa(0.1);
    c.silencioMusica(1.4);
    c.tremor();
    c.som("sfx/boom.wav", 0.55);
    c.som("sfx/fahhh.wav", 0.7, 0.1);
    c.aval("pretasMate", "0-1");
    c.faixa("XEQUE-MATE", "mate", 2.4, "em 2 lances");
    c.titulo("MATE EM 2", "#FF3B30");
    c.pausa(2.0);
    c.seta("h4", "e1", "#FF3B30", 4.0);
    c.titulo("SEM SAÍDA", "#FFB800");
    c.fala("c4", 0.4);
    c.titulo("JÁ TOMOU ESSE?", "#FFB800");
    c.fala("o1", 0); // sem pausa: emenda no começo
  });

  return { ...m.fim(), loop: true };
};

export const LINHA_LOUCO = montar();
