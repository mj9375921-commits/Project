// Linha do tempo do vídeo "Erros 1 em 1 milhão" (composição ErrosXadrez).
// Tudo é calculado a partir da duração real de cada fala (src/duracoes-voz.json),
// então se a narração mudar, o vídeo se ajusta sozinho.
import duracoes from "../duracoes-voz.json";
import roteiro from "../roteiro.json";
import { criarMontador, fr, jogoAte, Linha, posicaoDe } from "./montador";
import { PARTIDAS } from "./partidas";

export * from "./montador";

export const montarLinhaDoTempo = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>);
  const { fala, pausa, som, sons, cenas } = m;

  // ---------- ABERTURA ----------
  {
    const inicio = fr(m.agora());
    const miniaturas = [
      posicaoDe(jogoAte(PARTIDAS.carlsen, 51)),
      posicaoDe(jogoAte(PARTIDAS.ding, 109)),
      posicaoDe(jogoAte(PARTIDAS.kramnik, 69)),
    ];
    som("sfx/boom.wav", 0.6);
    pausa(0.3);
    const minis = [0.35, 0.95, 1.55].map((o) => fr(m.agora() + o) - inicio);
    minis.forEach((m) => sons.push({ arquivo: "sfx/carimbo.wav", from: inicio + m, volume: 0.45 }));
    fala("h1", 0.1);
    fala("h2", 0);
    const mate = fr(m.agora() - 0.45) - inicio;
    sons.push({ arquivo: "sfx/boom.wav", from: inicio + mate, volume: 0.6 });
    pausa(0.7);
    cenas.push({ tipo: "abertura", from: inicio, dur: fr(m.agora()) - inicio, minis, mate, miniaturas, erros: ["d2", "f2", "e3"] });
  }

  // #3 — Carlsen x Anand
  m.cenaPartida({ numero: 3 }, PARTIDAS.carlsen, (c) => {
    c.pausa(0.15);
    c.fala("c1", 0.2);
    c.fimDaCarta();
    c.aval(0.3, "+0.3");
    c.fala("c2", 0.1);
    c.lance(0, 0.4);
    c.pausa(0.45);
    c.erro("sfx/fahhh.wav");
    c.aval(-2.7, "−2.7");
    c.titulo("ERROU FEIO!", "#FF3B30");
    c.pausa(1.7);
    c.seta("g6", "e5", "#22C55E", 3.4);
    c.titulo("CAVALO TOMA E5!", "#22C55E");
    c.fala("c3", 0.3);
    c.titulo("E O ANAND...", "#FFFFFF");
    c.fala("c4", 0.05);
    c.som("sfx/arranhao.wav", 0.9);
    c.silencioMusica(1.05);
    c.pausa(0.55);
    c.lance(0, 0.35);
    c.pausa(0.35);
    c.erro(null);
    c.aval(0.5, "+0.5");
    c.titulo("NÃO VIU!", "#FF3B30");
    c.fala("c5", 0.05);
    c.som("sfx/aiaiai.wav", 0.8);
    c.pausa(1.25);
    c.titulo("ERRO DUPLO", "#FFB800");
    c.fala("c6", 0.55);
  });

  // #2 — Ding x Gukesh
  m.cenaPartida({ numero: 2 }, PARTIDAS.ding, (c) => {
    c.pausa(0.15);
    c.fala("d1", 0.2);
    c.fimDaCarta();
    c.aval(0, "0.0");
    c.fala("d2", 0.15);
    c.titulo("TORRE EM F2?", "#FFFFFF");
    c.fala("d3", 0.1);
    c.lance(0, 0.4);
    c.pausa(0.45);
    c.erro("sfx/fahhh.wav");
    c.aval(-6.1, "−6.1");
    c.titulo("PERDEU TUDO!", "#FF3B30");
    c.pausa(1.7);
    // 55...Rxf2 56.Kxf2 Bd5 57.Bxd5 Kxd5 58.Ke3 Ke5 enquanto fala
    for (let i = 0; i < 7; i++) c.lance(0.1 + i * 0.36, 0.28);
    c.titulo("FINAL DE PEÕES PERDIDO", "#FFB800", 0.1);
    c.fala("d4", 0.25);
    c.som("sfx/trombone.wav", 0.55);
    c.pausa(0.9);
    c.faixa("GUKESH CAMPEÃO", "ouro", 3.4, "18 anos · o mais jovem da história");
    c.titulo("GUKESH CAMPEÃO MUNDIAL", "#FFB800");
    c.fala("d5", 0.6);
  });

  // #1 — Fritz x Kramnik
  m.cenaPartida({ numero: 1 }, PARTIDAS.kramnik, (c) => {
    c.pausa(0.15);
    c.fala("k1", 0.35);
    c.fimDaCarta();
    c.aval(0, "0.0");
    c.fala("k2", 0.15);
    c.titulo("DAMA EM E3?", "#FFFFFF", 1.2);
    c.fala("k3", 0.1);
    c.lance(0, 0.4);
    c.pausa(0.45);
    c.erro(null);
    c.som("sfx/riser.wav", 0.6);
    c.aval("brancasMate", "M1");
    c.titulo("ERRO FATAL", "#FF3B30");
    c.pausa(0.35);
    c.seta("e4", "h7", "#FF3B30", 1.9);
    c.fala("k4", 0.4);
    c.lance(0, 0.3);
    c.pausa(0.3);
    c.silencioMusica(1.6);
    c.tremor();
    c.som("sfx/boom.wav", 0.55);
    c.som("sfx/fahhh.wav", 0.7, 0.1);
    c.aval("brancasMate", "1-0");
    c.faixa("XEQUE-MATE", "mate", 3.6);
    c.titulo("MATE EM 1", "#FF3B30");
    c.pausa(1.9);
    c.fala("k5", 0.7);
  });

  // ---------- FINAL ----------
  {
    const inicio = fr(m.agora());
    som("sfx/whoosh.wav", 0.7);
    pausa(0.1);
    const cartas = [0.1, 0.35, 0.6].map((o) => fr(o + 0.1));
    fala("o1", 0.15);
    fala("o2", 1.4);
    cenas.push({ tipo: "final", from: inicio, dur: fr(m.agora()) - inicio, cartas });
  }

  void sons;
  return m.fim();
};

export const LINHA = montarLinhaDoTempo();
