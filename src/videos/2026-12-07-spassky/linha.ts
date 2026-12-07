// Short "O erro mais famoso do xadrez… que não era erro" (Spassky x Fischer 1972), com loop.
import { criarMontador, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { SPASSKY_FISCHER } from "./partida";
import roteiro from "./roteiro.json";

const montar = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>, "voz/spassky");

  m.cenaPartida({ carta: { rotulo: "O ERRO MAIS FAMOSO", grande: "??" } }, SPASSKY_FISCHER, (c) => {
    c.som("sfx/boom.wav", 0.5);
    c.fala("h1", 0.15);
    c.fala("c1", 0.15);
    c.fimDaCarta();
    c.aval(0, "0.0");
    c.titulo("GUERRA FRIA", "#FFFFFF");
    // 29...Bxh2
    c.fala("c2", 0.0);
    c.lance(0, 0.4);
    c.pausa(0.45);
    c.erro("sfx/aiaiai.wav", 0.55);
    c.titulo("O MUNDO: ERRO!", "#FF3B30");
    // 30.g3 h5 31.Ke2 h4 32.Kf3 Ke7 33.Kg2 hxg3 34.fxg3 Bxg3 35.Kxg3 (o bispo cai)
    for (let i = 0; i < 11; i++) c.lance(0.3 + i * 0.5, 0.3);
    c.fala("c3", 0.2);
    c.pausa(Math.max(0, 0.3 + 11 * 0.5 - (duracoes as Record<string, number>).c3 - 0.2));
    c.som("sfx/arranhao.wav", 0.7);
    c.silencioMusica(0.8);
    c.pausa(0.5);
    c.aval(0.2, "+0.2");
    c.titulo("STOCKFISH: EMPATE", "#22C55E");
    c.faixa("CONTINUA EMPATE", "ouro", 3.2, "segundo o Stockfish");
    c.fala("c4", 0.3);
    c.titulo("E O TÍTULO?", "#FFB800");
    c.fala("c5", 0.3);
    c.titulo("ERRO OU NÃO?", "#FFB800");
    c.fala("o1", 0); // sem pausa: emenda no começo
  });

  return { ...m.fim(), loop: true };
};

export const LINHA_SPASSKY = montar();
