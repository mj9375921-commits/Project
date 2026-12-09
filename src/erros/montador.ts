// Peças reutilizáveis para montar a linha do tempo de qualquer vídeo do canal.
// Cada vídeo escreve o seu roteiro de cenas usando criarMontador().
import { Chess, Square } from "chess.js";
import { listaDeLances, Partida } from "./partidas";

export const FPS = 30;
export const fr = (s: number) => Math.round(s * FPS);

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
// simbolo "??" = erro (vermelho), "!!" = lance genial (verde)
export type Erro = { from: number; casa: Square; some?: number; simbolo?: "??" | "!!" };
export type Aval = { from: number; branco: number; rotulo: string };
export type Seta = { from: number; ate: number; de: Square; para: Square; cor: string };
export type Titulo = { from: number; texto: string; cor: string };
export type Faixa = { from: number; ate: number; texto: string; sub?: string; estilo: "mate" | "ouro" };

export type CenaPartida = {
  tipo: "partida";
  numero?: number; // "#N" no selo e no cartão (top 3)
  carta?: { rotulo: string; grande: string }; // cartão de abertura da cena, se não for top 3
  semCarta?: boolean; // cena que continua outra (ex.: "voltando a fita"), sem cartão
  partida: Partida;
  from: number;
  dur: number;
  cartaAte: number; // até quando aparece o cartão (relativo à cena)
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
  loop?: boolean; // vídeo em loop: música sem fade no fim
};

export const posicaoDe = (c: Chess): Posicao =>
  c
    .board()
    .flat()
    .filter((p): p is NonNullable<typeof p> => p !== null)
    .map((p) => ({ tipo: p.type, cor: p.color, casa: p.square }));

// Posição de uma partida depois de `ply` meios-lances.
export const jogoAte = (p: Partida, ply: number) => {
  const c = new Chess();
  for (const san of listaDeLances(p).slice(0, ply)) c.move(san);
  return c;
};

// Força da barra (0 = pretas ganham, 1 = brancas ganham)
const forca = (peoes: number) => Math.min(0.96, Math.max(0.04, 1 / (1 + Math.exp(-0.55 * peoes))));

export type Ctx = {
  fala: (id: string, depois?: number) => void;
  pausa: (s: number) => void;
  som: (arquivo: string, volume?: number, offset?: number) => void;
  fimDaCarta: () => void;
  lance: (em?: number, durS?: number, comSom?: boolean) => void;
  erro: (meme: string | null, volumeMeme?: number, simbolo?: "??" | "!!") => void;
  aval: (peoes: number | "brancasMate" | "pretasMate", rotulo: string, em?: number) => void;
  seta: (de: Square, para: Square, cor: string, durS: number, em?: number) => void;
  titulo: (texto: string, cor: string, em?: number) => void;
  faixa: (texto: string, estilo: Faixa["estilo"], durS: number, sub?: string) => void;
  tremor: () => void;
  apagaErros: () => void;
  silencioMusica: (durS: number) => void;
};

// textos: id -> legenda; dur: id -> segundos; pastaVoz: pasta dentro de public/ com <id>.wav
export const criarMontador = (textos: Record<string, string>, dur: Record<string, number>, pastaVoz = "voz") => {
  let t = 0; // cursor em segundos
  const sons: Som[] = [];
  const falas: Fala[] = [];
  const cenas: Cena[] = [];
  const silenciosMusica: [number, number][] = [];

  const som = (arquivo: string, volume = 1, offset = 0) => sons.push({ arquivo, from: fr(t + offset), volume });
  const fala = (id: string, depois = 0.15) => {
    falas.push({ id, texto: textos[id], from: fr(t), dur: fr(dur[id]) });
    som(`${pastaVoz}/${id}.wav`, 1);
    t += dur[id] + depois;
  };
  const pausa = (s: number) => {
    t += s;
  };

  type Opcoes = { numero?: number; carta?: CenaPartida["carta"]; semCarta?: boolean };
  const cenaPartida = (opcoes: Opcoes, partida: Partida, roteiroCena: (c: Ctx) => void) => {
    const inicio = fr(t);
    const lancesSan = listaDeLances(partida);
    const jogo = jogoAte(partida, partida.plyInicial);
    let ply = partida.plyInicial;
    const cena: CenaPartida = {
      tipo: "partida",
      numero: opcoes.numero,
      carta: opcoes.carta,
      semCarta: opcoes.semCarta,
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
      lance: (em = 0, durS = 0.4, comSom = true) => {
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
        if (comSom) som("sfx/peca.wav", 0.9, em + durS * 0.85);
        // um selo some quando outro lance passa pela mesma casa
        for (const e of cena.erros)
          if (e.some === undefined && (e.casa === m.from || e.casa === m.to)) e.some = rel(em);
      },
      erro: (meme, volumeMeme = 0.75, simbolo = "??") => {
        const ultimo = cena.lances[cena.lances.length - 1];
        cena.erros.push({ from: rel(), casa: ultimo.para, simbolo });
        cena.tremores.push(rel());
        som("sfx/carimbo.wav", 0.8);
        if (meme) som(meme, volumeMeme, 0.05);
      },
      aval: (peoes, rotulo, em = 0) => {
        const branco = peoes === "brancasMate" ? 1 : peoes === "pretasMate" ? 0 : forca(peoes);
        cena.avals.push({ from: rel(em), branco, rotulo });
      },
      seta: (de, para, cor, durS, em = 0) => {
        cena.setas.push({ from: rel(em), ate: rel(em + durS), de, para, cor });
      },
      titulo: (texto, cor, em = 0) => {
        cena.titulos.push({ from: rel(em), texto, cor });
      },
      faixa: (texto, estilo, durS, sub) => {
        cena.faixas.push({ from: rel(), ate: rel(durS), texto, sub, estilo });
      },
      tremor: () => cena.tremores.push(rel()),
      // tira os selos "??"/"!!" que ainda estão na tela
      apagaErros: () => {
        for (const e of cena.erros) if (e.some === undefined) e.some = rel();
      },
      silencioMusica: (durS) => silenciosMusica.push([fr(t), fr(t + durS)]),
    };
    som("sfx/whoosh.wav", 0.7);
    roteiroCena(ctx);
    cena.dur = fr(t) - inicio;
    cenas.push(cena);
  };

  return {
    agora: () => t,
    fala,
    pausa,
    som,
    cenaPartida,
    cenas,
    sons,
    falas,
    fim: (): Linha => ({ total: fr(t), cenas, sons, falas, silenciosMusica }),
  };
};
