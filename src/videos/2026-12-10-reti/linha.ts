// Short "Você acharia?" — Réti x Tartakower 1910 (mate em 3 entregando a dama), com loop.
import { criarMontador, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { RETI } from "./partida";
import roteiro from "./roteiro.json";

const montar = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>, "voz/reti");

  m.cenaPartida({ semCarta: true }, RETI, (c) => {
    c.fimDaCarta();
    c.titulo("BRANCAS: MATE EM 3", "#FFFFFF");
    c.fala("h1", 0.2);
    // contagem regressiva
    ["3", "2", "1"].forEach((n, i) => {
      c.titulo(n, i === 2 ? "#FF3B30" : "#FFB800", i * 0.9);
      c.som("sfx/carimbo.wav", 0.45, i * 0.9);
    });
    c.pausa(2.8);
    c.som("sfx/whoosh.wav", 0.6);
    c.titulo("RESPOSTA:", "#22C55E");
    // 9.Qd8+!!
    c.lance(0.2, 0.4);
    c.pausa(0.65);
    c.erro("sfx/boom.wav", 0.45, "!!");
    c.titulo("ENTREGOU A DAMA!", "#22C55E");
    // 9...Kxd8 no fim da frase
    c.lance(Math.max(0.6, (duracoes as Record<string, number>).c1 - 0.5), 0.4);
    c.fala("c1", 0.5);
    // 10.Bg5+ (xeque duplo) Kc7
    c.lance(0.4, 0.35);
    c.titulo("XEQUE DUPLO!", "#FFB800", 0.4);
    c.lance(2.0, 0.35);
    c.fala("c2", 0.0);
    // 11.Bd8#
    c.lance(0.5, 0.35);
    c.fala("c3", 0.0);
    c.pausa(0.1);
    c.silencioMusica(1.4);
    c.tremor();
    c.som("sfx/fahhh.wav", 0.7, 0.05);
    c.aval("brancasMate", "1-0");
    c.faixa("XEQUE-MATE", "mate", 2.6, "em 3 lances");
    c.titulo("MATE EM 3", "#FF3B30");
    c.pausa(2.0);
    c.titulo("RÉTI x TARTAKOWER · 1910", "#FFB800");
    c.fala("c4", 0.3);
    c.titulo("ACERTOU?", "#FFB800");
    c.fala("o1", 0); // sem pausa: emenda no começo
  });

  return { ...m.fim(), loop: true };
};

export const LINHA_RETI = montar();
