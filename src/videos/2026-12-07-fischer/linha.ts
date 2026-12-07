// Short "Um menino de 13 anos deixou a dama ser comida" (Partida do Século), com loop.
import { criarMontador, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { BYRNE_FISCHER } from "./partida";
import roteiro from "./roteiro.json";

const montar = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>, "voz/fischer");

  m.cenaPartida({ carta: { rotulo: "UM MENINO DE", grande: "13" } }, BYRNE_FISCHER, (c) => {
    c.som("sfx/riser.wav", 0.4);
    c.fala("h1", 0.2);
    c.fala("c1", 0.2);
    c.fimDaCarta();
    c.aval(-2.9, "−2.9");
    c.titulo("DAMA ATACADA", "#FFFFFF");
    c.seta("c5", "b6", "#FF3B30", 3.0, 0.4);
    c.fala("c2", 0.05);
    // 17...Be6!!
    c.titulo("BISPO EM E6?!", "#FFB800");
    c.fala("c3", 0.05);
    c.lance(0, 0.4);
    c.pausa(0.45);
    c.erro("sfx/boom.wav", 0.5, "!!");
    c.titulo("DEIXOU A DAMA!", "#22C55E");
    c.pausa(0.9);
    // 18.Bxb6
    c.lance(0.6, 0.4);
    c.fala("c4", 0.1);
    // 18...Bxc4+ ... 23...axb6 (o "moinho")
    c.titulo("O SHOW", "#FFB800");
    for (let i = 0; i < 11; i++) c.lance(i * 0.42, 0.25);
    c.aval(-7, "−7.0", 0.5);
    c.som("sfx/aiaiai.wav", 0.45, 3.6);
    c.fala("c5", 0.1);
    c.pausa(Math.max(0, 11 * 0.42 - (duracoes as Record<string, number>).c5 - 0.1));
    // 24.Qb4 ... 41.Kc1 em velocidade (sem clique em cada lance)
    c.titulo("20 LANCES DEPOIS…", "#FFFFFF");
    for (let i = 0; i < 35; i++) c.lance(i * 0.11, 0.1, i % 5 === 0);
    c.fala("c6", 0.0);
    c.pausa(Math.max(0, 35 * 0.11 - (duracoes as Record<string, number>).c6 + 0.15));
    // 41...Rc2#
    c.lance(0, 0.35);
    c.pausa(0.35);
    c.silencioMusica(1.5);
    c.tremor();
    c.som("sfx/boom.wav", 0.55);
    c.som("sfx/fahhh.wav", 0.7, 0.1);
    c.aval("pretasMate", "0-1");
    c.faixa("XEQUE-MATE", "mate", 3.0, "aos 13 anos");
    c.titulo("MATE AOS 13 ANOS", "#FF3B30");
    c.fala("c7", 0.9);
    c.titulo("A PARTIDA DO SÉCULO", "#FFB800");
    c.fala("o1", 0.2);
    c.fala("o2", 0); // sem pausa: emenda no começo
  });

  return { ...m.fim(), loop: true };
};

export const LINHA_FISCHER = montar();
