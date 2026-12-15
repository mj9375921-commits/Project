// Short "Entregou a dama pra matar com dois bispos" (Partida Sempre-Viva, 1852), com loop.
import { criarMontador, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { SEMPRE_VIVA } from "./partida";
import roteiro from "./roteiro.json";

const montar = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const d = duracoes as Record<string, number>;
  const m = criarMontador(textos, d, "voz/sempreviva");

  m.cenaPartida({ carta: { rotulo: "ENTREGOU A DAMA PRA MATAR COM DOIS BISPOS", grande: "!!" } }, SEMPRE_VIVA, (c) => {
    c.som("sfx/boom.wav", 0.5);
    c.fala("h1", 0.15);
    c.fala("c1", 0.2);
    c.fimDaCarta();
    c.aval(0, "0.0");
    // 19...Qxf3 (as pretas pegam o cavalo e ameaçam mate)
    c.titulo("PRETAS AMEAÇAM MATE", "#FFFFFF");
    c.lance(0.3, 0.4);
    c.pausa(0.8);
    c.erro(null);
    c.aval(5.7, "+5.7");
    c.titulo("MAS…", "#FFB800");
    c.fala("c2", 0.2);
    // 20.Rxe7+ Nxe7
    c.apagaErros();
    c.titulo("TORRE TOMA E7!", "#FFB800");
    c.lance(0.2, 0.4);
    c.lance(1.7, 0.4);
    c.fala("c3", 0.3);
    // 21.Qxd7+!!
    c.som("sfx/riser.wav", 0.4);
    c.aval("brancasMate", "M4");
    c.titulo("A DAMA DE GRAÇA!", "#22C55E", 0.5);
    c.lance(0.7, 0.4);
    c.fala("c4", 0.2);
    c.erro("sfx/boom.wav", 0.45, "!!");
    c.pausa(0.9);
    // 21...Kxd7 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7#
    c.apagaErros();
    for (let i = 0; i < 5; i++) c.lance(0.2 + i * 0.75, 0.35);
    c.titulo("OS DOIS BISPOS", "#FF3B30", 1.2);
    c.fala("c5", 0.2);
    c.pausa(Math.max(0, 0.2 + 5 * 0.75 - d.c5 - 0.2));
    c.silencioMusica(1.4);
    c.tremor();
    c.som("sfx/boom.wav", 0.55);
    c.som("sfx/fahhh.wav", 0.7, 0.1);
    c.aval("brancasMate", "1-0");
    c.faixa("XEQUE-MATE", "mate", 2.8, "com os dois bispos");
    c.titulo("MATE COM DOIS BISPOS", "#FF3B30");
    c.pausa(2.2);
    c.titulo("A PARTIDA SEMPRE-VIVA", "#FFB800");
    c.fala("c6", 0.35);
    c.titulo("VOCÊ VERIA ESSE MATE?", "#FFB800");
    c.fala("o1", 0); // sem pausa: emenda no começo
  });

  return { ...m.fim(), loop: true };
};

export const LINHA_SEMPREVIVA = montar();
