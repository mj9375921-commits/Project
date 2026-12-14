// Short "Você acharia?" — Partida da Ópera (Morphy, 1858): mate em 2 entregando a dama. Com loop.
import { criarMontador, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { OPERA } from "./partida";
import roteiro from "./roteiro.json";

const montar = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>, "voz/opera");

  m.cenaPartida({ semCarta: true }, OPERA, (c) => {
    c.fimDaCarta();
    c.titulo("BRANCAS: MATE EM 2", "#FFFFFF");
    c.aval("brancasMate", "M2");
    c.fala("h1", 0.2);
    ["3", "2", "1"].forEach((n, i) => {
      c.titulo(n, i === 2 ? "#FF3B30" : "#FFB800", i * 0.9);
      c.som("sfx/carimbo.wav", 0.45, i * 0.9);
    });
    c.pausa(2.8);
    c.som("sfx/whoosh.wav", 0.6);
    c.titulo("RESPOSTA:", "#22C55E");
    // 16.Qb8+!!
    c.lance(0.2, 0.4);
    c.pausa(0.65);
    c.erro("sfx/boom.wav", 0.45, "!!");
    c.titulo("ENTREGOU A DAMA!", "#22C55E");
    // 16...Nxb8
    c.lance(Math.max(0.6, (duracoes as Record<string, number>).c1 - 0.5), 0.4);
    c.fala("c1", 0.5);
    // 17.Rd8#
    c.apagaErros();
    c.lance(0.3, 0.4);
    c.fala("c2", 0.0);
    c.pausa(0.2);
    c.silencioMusica(1.4);
    c.tremor();
    c.som("sfx/boom.wav", 0.55);
    c.som("sfx/fahhh.wav", 0.7, 0.1);
    c.aval("brancasMate", "1-0");
    c.faixa("XEQUE-MATE", "mate", 2.6, "em 2 lances");
    c.titulo("MATE EM 2", "#FF3B30");
    c.pausa(2.1);
    c.titulo("A PARTIDA DA ÓPERA", "#FFB800");
    c.fala("c3", 0.35);
    c.titulo("ACERTOU?", "#FFB800");
    c.fala("o1", 0); // sem pausa: emenda no começo
  });

  return { ...m.fim(), loop: true };
};

export const LINHA_OPERA = montar();
