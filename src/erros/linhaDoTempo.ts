// Monta a linha do tempo inteira do vídeo a partir do roteiro.
// Tudo é calculado a partir da duração real de cada fala (src/duracoes-voz.json),
// então se a narração mudar, o vídeo se ajusta sozinho.
import { Chess, Square } from "chess.js";
import duracoes from "../duracoes-voz.json";
import roteiro from "../roteiro.json";
import { listaDeLances, PARTIDAS, Partida } from "./partidas";

export const FPS = 30;
const fr = (s: number) => Math.round(s * FPS);

export type Peca = { tipo: string; cor: "w" | "b"; casa: Square };
export type Posicao = Peca[];

export type Som = { arquivo: string; from: number; volume: number };
export type Fala = { id: string; texto: string; from: number; dur: number };
export type Lance = {
  from: number;
  dur: number;
  de: Square;
  para: Square;
  antes: Posicao;
  depois: Posicao;
  captura: boolean;
};
export type Erro = { from: number; casa: Square; some?: number };
export type Aval = { from: number; branco: number; rotulo: string };
export type Seta = { from: number; ate: number; de: Square; para: Square; cor: string };
export type Titulo = { from: number; texto: string; cor: string };
export type Faixa = { from: number; ate: number; texto: string; sub?: string; estilo: "mate" | "ouro" };

export type CenaPartida = {
  tipo: "partida";
  numero: number;
  partida: Partida;
  from: number;
  dur: number;
  cartaAte: number; // até quando aparece o cartão "#N" (relativo à cena)
  posicaoInicial: Posicao;
  lances: Lance[];
  erros: Erro[];
  avals: Aval[];
  setas: Seta[];
  titulos: Titulo[];
  faixas: Faixa[];
  tremores: number[];
};
export type CenaAbertura = { tipo: "abertura"; from: number; dur: number; minis: number[]; mate: number; miniaturas: Posicao[]; erros: Square[] };
export type CenaFinal = { tipo: "final"; from: number; dur: number; cartas: number[] };
export type Cena = CenaAbertura | CenaPartida | CenaFinal;

export type Linha = {
  total: number;
  cenas: Cena[];
  sons: Som[];
  falas: Fala[];
  silenciosMusica: [number, number][];
};

const posicaoDe = (c: Chess): Posicao =>
  c
    .board()
    .flat()
    .filter((p): p is NonNullable<typeof p> => p !== null)
    .map((p) => ({ tipo: p.type, cor: p.color, casa: p.square }));

// Posição de uma partida depois de `ply` meios-lances.
const jogoAte = (p: Partida, ply: number) => {
  const c = new Chess();
  for (const san of listaDeLances(p).slice(0, ply)) c.move(san);
  return c;
};

// Força da barra (0 = pretas ganham, 1 = brancas ganham)
const forca = (peoes: number) => Math.min(0.96, Math.max(0.04, 1 / (1 + Math.exp(-0.55 * peoes))));

export const montarLinhaDoTempo = (): Linha => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const dur = duracoes as Record<string, number>;
  let t = 0; // cursor em segundos
  const sons: Som[] = [];
  const falas: Fala[] = [];
  const cenas: Cena[] = [];
  const silenciosMusica: [number, number][] = [];

  const som = (arquivo: string, volume = 1, offset = 0) =>
    sons.push({ arquivo, from: fr(t + offset), volume });
  const fala = (id: string, depois = 0.15) => {
    falas.push({ id, texto: textos[id], from: fr(t), dur: fr(dur[id]) });
    som(`voz/${id}.wav`, 1);
    t += dur[id] + depois;
  };
  const pausa = (s: number) => {
    t += s;
  };

  // ---------- ABERTURA ----------
  {
    const inicio = fr(t);
    const miniaturas = [
      posicaoDe(jogoAte(PARTIDAS.carlsen, 51)),
      posicaoDe(jogoAte(PARTIDAS.ding, 109)),
      posicaoDe(jogoAte(PARTIDAS.kramnik, 69)),
    ];
    som("sfx/boom.wav", 0.6);
    pausa(0.3);
    const minis = [0.35, 0.95, 1.55].map((o) => fr(t + o) - inicio);
    minis.forEach((m) => sons.push({ arquivo: "sfx/carimbo.wav", from: inicio + m, volume: 0.45 }));
    fala("h1", 0.1);
    fala("h2", 0);
    const mate = fr(t - 0.45) - inicio;
    sons.push({ arquivo: "sfx/boom.wav", from: inicio + mate, volume: 0.6 });
    pausa(0.7);
    cenas.push({ tipo: "abertura", from: inicio, dur: fr(t) - inicio, minis, mate, miniaturas, erros: ["d2", "f2", "e3"] });
  }

  // ---------- CENAS DE PARTIDA ----------
  const cenaPartida = (numero: number, partida: Partida, roteiroCena: (c: Ctx) => void) => {
    const inicio = fr(t);
    const lancesSan = listaDeLances(partida);
    const jogo = jogoAte(partida, partida.plyInicial);
    let ply = partida.plyInicial;
    const cena: CenaPartida = {
      tipo: "partida",
      numero,
      partida,
      from: inicio,
      dur: 0,
      cartaAte: 0,
      posicaoInicial: posicaoDe(jogo),
      lances: [],
      erros: [],
      avals: [],
      setas: [],
      titulos: [{ from: 0, texto: partida.confronto, cor: "#FFFFFF" }],
      faixas: [],
      tremores: [],
    };
    const rel = (s = 0) => fr(t + s) - inicio;
    const ctx: Ctx = {
      fala,
      pausa,
      som,
      fimDaCarta: () => {
        cena.cartaAte = rel();
      },
      // agenda um lance começando `em` segundos à frente, sem mover o cursor
      lance: (em = 0, durS = 0.4) => {
        const antes = posicaoDe(jogo);
        const m = jogo.move(lancesSan[ply++]);
        cena.lances.push({
          from: rel(em),
          dur: fr(durS),
          de: m.from,
          para: m.to,
          antes,
          depois: posicaoDe(jogo),
          captura: Boolean(m.captured),
        });
        som("sfx/peca.wav", 0.9, em + durS * 0.85);
        // um "??" some quando outro lance passa pela mesma casa
        for (const e of cena.erros)
          if (e.some === undefined && (e.casa === m.from || e.casa === m.to)) e.some = rel(em);
      },
      erro: (meme: string | null, volumeMeme = 0.75) => {
        const ultimo = cena.lances[cena.lances.length - 1];
        cena.erros.push({ from: rel(), casa: ultimo.para });
        cena.tremores.push(rel());
        som("sfx/carimbo.wav", 0.8);
        if (meme) som(meme, volumeMeme, 0.05);
      },
      aval: (peoes: number | "brancasMate" | "pretasMate", rotulo: string, em = 0) => {
        const branco = peoes === "brancasMate" ? 1 : peoes === "pretasMate" ? 0 : forca(peoes);
        cena.avals.push({ from: rel(em), branco, rotulo });
      },
      seta: (de: Square, para: Square, cor: string, durS: number) => {
        cena.setas.push({ from: rel(), ate: rel(durS), de, para, cor });
      },
      titulo: (texto: string, cor: string, em = 0) => {
        cena.titulos.push({ from: rel(em), texto, cor });
      },
      faixa: (texto: string, estilo: Faixa["estilo"], durS: number, sub?: string) => {
        cena.faixas.push({ from: rel(), ate: rel(durS), texto, sub, estilo });
      },
      tremor: () => cena.tremores.push(rel()),
      silencioMusica: (durS: number) => silenciosMusica.push([fr(t), fr(t + durS)]),
    };
    som("sfx/whoosh.wav", 0.7);
    roteiroCena(ctx);
    cena.dur = fr(t) - inicio;
    cenas.push(cena);
  };

  // #3 — Carlsen x Anand
  cenaPartida(3, PARTIDAS.carlsen, (c) => {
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
    c.pausa(1.25);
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
  cenaPartida(2, PARTIDAS.ding, (c) => {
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
    c.pausa(1.25);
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
  cenaPartida(1, PARTIDAS.kramnik, (c) => {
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
    c.pausa(1.6);
    c.fala("k5", 0.7);
  });

  // ---------- FINAL ----------
  {
    const inicio = fr(t);
    som("sfx/whoosh.wav", 0.7);
    pausa(0.1);
    const cartas = [0.1, 0.35, 0.6].map((o) => fr(o + 0.1));
    fala("o1", 0.15);
    fala("o2", 1.4);
    cenas.push({ tipo: "final", from: inicio, dur: fr(t) - inicio, cartas });
  }

  return { total: fr(t), cenas, sons, falas, silenciosMusica };
};

type Ctx = {
  fala: (id: string, depois?: number) => void;
  pausa: (s: number) => void;
  som: (arquivo: string, volume?: number, offset?: number) => void;
  fimDaCarta: () => void;
  lance: (em?: number, durS?: number) => void;
  erro: (meme: string | null, volumeMeme?: number) => void;
  aval: (peoes: number | "brancasMate" | "pretasMate", rotulo: string, em?: number) => void;
  seta: (de: Square, para: Square, cor: string, durS: number) => void;
  titulo: (texto: string, cor: string, em?: number) => void;
  faixa: (texto: string, estilo: Faixa["estilo"], durS: number, sub?: string) => void;
  tremor: () => void;
  silencioMusica: (durS: number) => void;
};

export const LINHA = montarLinhaDoTempo();
