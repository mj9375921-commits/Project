// Vídeo longo "O dia em que a máquina venceu o homem" (Kasparov x Deep Blue), 1920x1080.
// Fontes: Wikipedia "Deep Blue versus Garry Kasparov"; IBM History "Deep Blue".
import { CenaPartida, criarMontador, fr, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import { JOGO2, JOGO6 } from "./partidas";
import roteiro from "./roteiro.json";

type Base = { from: number; dur: number };
export type CenaLonga =
  | (Base & { tipo: "capitulo"; numero: number; titulo: string })
  | (Base & { tipo: "fato"; rotulo: string; grande: string; sub?: string; cor?: string; contar?: number })
  | (Base & { tipo: "placar"; titulo: string; esquerda: string; direita: string; pe: string; pd: string; resultados?: { r: string; at: number }[] })
  | (Base & { tipo: "final" })
  | { tipo: "partida"; cena: CenaPartida };

type SemTempo<T> = T extends unknown ? Omit<T, "from" | "dur"> : never;
type Bloco = SemTempo<Extract<CenaLonga, { from: number }>>;

const montar = () => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const d = duracoes as Record<string, number>;
  const m = criarMontador(textos, d, "voz/deepblue");
  const cenas: CenaLonga[] = [];
  const bloco = (c: Bloco, falas: string[], antes = 0.3, depois = 0.5) => {
    const from = fr(m.agora());
    m.pausa(antes);
    falas.forEach((f, i) => m.fala(f, i === falas.length - 1 ? depois : 0.3));
    cenas.push({ ...c, from, dur: fr(m.agora()) - from } as CenaLonga);
  };
  const capitulo = (numero: number, titulo: string, fala: string) => {
    m.som("sfx/whoosh.wav", 0.6);
    m.som("sfx/carimbo.wav", 0.5, 0.35);
    bloco({ tipo: "capitulo", numero, titulo }, [fala], 0.5, 0.8);
  };

  // Abertura: começa no clímax
  m.som("sfx/riser.wav", 0.35);
  bloco({ tipo: "fato", rotulo: "NOVA YORK · 11 DE MAIO DE 1997", grande: "KASPAROV x DEEP BLUE" }, ["a1", "a2"], 0.4, 0.4);
  m.som("sfx/boom.wav", 0.5, 0.05);
  bloco({ tipo: "fato", rotulo: "O CAMPEÃO MUNDIAL", grande: "PERDEU PRA UMA MÁQUINA", cor: "#FF3B30" }, ["a3"], 0.1, 0.6);
  bloco({ tipo: "fato", rotulo: "O MISTÉRIO", grande: "POR QUE ELE DESISTIU?", sub: "de uma partida que ainda tinha salvação", cor: "#FFB800" }, ["a4"], 0.2, 1.0);

  capitulo(1, "O MELHOR DO MUNDO", "b1");
  bloco({ tipo: "fato", rotulo: "GARRY KASPAROV", grande: "CAMPEÃO AOS 22", sub: "1985 – 2000 · 15 anos no topo" }, ["b2", "b2b"]);
  bloco({ tipo: "fato", rotulo: "IBM", grande: "DEEP BLUE", sub: "32 processadores · feito só pra jogar xadrez", cor: "#4DA3FF" }, ["b3"]);
  bloco({ tipo: "fato", rotulo: "FORÇA BRUTA", grande: "200.000.000", sub: "posições por segundo", contar: 200000000, cor: "#4DA3FF" }, ["b4", "b4b", "b4c"], 0.3, 0.8);

  capitulo(2, "O PRIMEIRO ROUND", "c1");
  m.som("sfx/boom.wav", 0.45, 2.2);
  bloco({ tipo: "fato", rotulo: "FILADÉLFIA · 1996 · PARTIDA 1", grande: "DEEP BLUE VENCE", sub: "a primeira vez que um campeão mundial perde pra um computador com tempo de torneio", cor: "#4DA3FF" }, ["c2", "c3", "c3b"]);
  bloco({ tipo: "placar", titulo: "MATCH DE 1996", esquerda: "KASPAROV", direita: "DEEP BLUE", pe: "4", pd: "2" }, ["c4", "c4b", "c5"], 0.3, 0.8);

  capitulo(3, "A REVANCHE", "d1");
  bloco({ tipo: "fato", rotulo: "NOVA YORK · 1997 · PARTIDA 1", grande: "KASPAROV VENCE", sub: "parecia que a história ia se repetir" }, ["d2", "d2b"]);

  // Partida 2: a desistência
  m.cenaPartida({ semCarta: true }, JOGO2, (c) => {
    c.fimDaCarta();
    c.aval(4.9, "+4.9");
    c.titulo("PARTIDA 2", "#FFFFFF");
    for (let i = 0; i < 5; i++) c.lance(0.8 + i * 0.75, 0.35);
    c.aval(5.7, "+5.7", 3.0);
    c.fala("d3", 0.6);
    c.pausa(Math.max(0, 0.8 + 5 * 0.75 - d.d3 - 0.6));
    c.som("sfx/carimbo.wav", 0.7);
    c.tremor();
    c.faixa("DESISTIU", "mate", 2.6, "Kasparov abandona a partida");
    c.titulo("KASPAROV DESISTE", "#FF3B30");
    c.fala("d4", 1.2);
    c.som("sfx/arranhao.wav", 0.6);
    c.silencioMusica(0.8);
    c.pausa(0.4);
    c.seta("b6", "e3", "#22C55E", 7.5, 0.6);
    c.aval(1.0, "+1.0", 1.5);
    c.titulo("DAMA EM E3: TINHA DEFESA!", "#22C55E");
    c.fala("d5", 0.4);
    c.fala("d6", 0.8);
  });
  const p2 = m.cenas[m.cenas.length - 1] as CenaPartida;
  cenas.push({ tipo: "partida", cena: p2 });

  {
    const from = fr(m.agora());
    m.pausa(0.3);
    const t0 = m.agora();
    m.fala("d7", 0.3);
    m.fala("d7b", 0.9);
    const at = (s: number) => fr(t0 + s) - from;
    cenas.push({
      tipo: "placar", from, dur: fr(m.agora()) - from, titulo: "REVANCHE · 1997", esquerda: "KASPAROV", direita: "DEEP BLUE", pe: "2½", pd: "2½",
      resultados: [
        { r: "K", at: 0 }, { r: "DB", at: 0 }, { r: "=", at: at(0.6) }, { r: "=", at: at(1.2) }, { r: "=", at: at(1.8) }, { r: "?", at: at(d.d7 - 0.4) },
      ],
    });
  }

  capitulo(4, "A ÚLTIMA PARTIDA", "e1");
  m.cenaPartida({ semCarta: true }, JOGO6, (c) => {
    c.fimDaCarta();
    c.aval(0.4, "+0.4");
    c.titulo("DEFESA CARO-KANN", "#FFFFFF");
    // 7.N1f3 h6?
    c.lance(1.0, 0.35);
    c.lance(2.6, 0.4);
    c.fala("e2", 0.2);
    c.erro(null);
    c.aval(1.5, "+1.5");
    c.titulo("PEÃO EM H6?", "#FF3B30");
    c.fala("e3", 0.4);
    // 8.Nxe6!
    c.seta("g5", "e6", "#FFB800", 1.6);
    c.lance(1.2, 0.4);
    c.som("sfx/boom.wav", 0.45, 1.6);
    c.titulo("CAVALO TOMA E6!", "#FFB800", 1.2);
    c.fala("e4", 0.3);
    // 8...Qe7 9.O-O fxe6 10.Bg6+ Kd8
    for (let i = 0; i < 5; i++) c.lance(0.5 + i * 1.1, 0.35);
    c.aval(2.1, "+2.1", 4.0);
    c.titulo("O REI PRESO NO MEIO", "#FF3B30", 3.5);
    c.fala("e4b", 0.3);
    // 11.Bf4 ... 19.c4 (17 lances), mais rápido
    for (let i = 0; i < 17; i++) c.lance(0.3 + i * 0.42, 0.25, i % 2 === 0);
    c.fala("e4c", 0.3);
    c.pausa(Math.max(0, 0.3 + 17 * 0.42 - d.e4c - 0.3));
    c.tremor();
    c.som("sfx/boom.wav", 0.55);
    c.som("sfx/fahhh.wav", 0.6, 0.1);
    c.silencioMusica(1.5);
    c.aval("brancasMate", "1-0");
    c.faixa("DEEP BLUE VENCE", "mate", 5.5, "3½ x 2½ · 19 lances");
    c.titulo("19 LANCES", "#FF3B30");
    c.fala("e5", 1.0);
  });
  cenas.push({ tipo: "partida", cena: m.cenas[m.cenas.length - 1] as CenaPartida });

  capitulo(5, "DEPOIS", "f1");
  bloco({ tipo: "fato", rotulo: "11 DE MAIO DE 1997", grande: "MÁQUINA 1 x 0 HUMANO", sub: "o primeiro match perdido por um campeão mundial pra um computador", cor: "#4DA3FF" }, ["f2"]);
  bloco({ tipo: "fato", rotulo: "SMITHSONIAN · WASHINGTON", grande: "APOSENTADO", sub: "o Deep Blue nunca mais jogou" }, ["f3"]);
  bloco({ tipo: "fato", rotulo: "HOJE", grande: "SEU CELULAR > DEEP BLUE", sub: "os programas viraram professores dos grandes mestres", cor: "#22C55E" }, ["f4", "f4b"]);
  bloco({ tipo: "fato", rotulo: "O MISTÉRIO", grande: "POR QUE ELE DESISTIU?", sub: "a máquina convenceu o campeão de que estava tudo perdido", cor: "#FFB800" }, ["f4c"], 0.3, 0.8);
  {
    const from = fr(m.agora());
    m.pausa(0.2);
    m.fala("f5", 0.4);
    m.fala("f6", 1.5);
    cenas.push({ tipo: "final", from, dur: fr(m.agora()) - from });
  }

  const linha: Linha = m.fim();
  return { linha, cenas };
};

export const DEEPBLUE = montar();
