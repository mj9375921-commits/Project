import type { Instrumento } from "./motor";

/**
 * A música do jogo, escrita à mão. Cada trecho tem acordes, um por compasso, e
 * partes. Uma parte é melodia ("A4:1.5 F#4:.5 | ..."), desenho sobre o acorde
 * ("0.3.4.5." em dezesseis avos) ou cama de notas longas.
 */
export interface NotaEscrita {
  /** Em tempos, contados do começo do trecho. */
  t: number;
  d: number;
  m: number;
  f: number;
}

/** Quando a parte aparece. O compositor ouve o jogo, não o contrário. */
export type Quando = "sempre" | "andando" | "rapido" | "voando" | "sinal";

export interface Parte {
  inst: Instrumento | "zabumba" | "triangulo" | "ganza" | "surdo";
  notas: NotaEscrita[];
  forca: number;
  quando: Quando;
  /** Volume que sobra quando a parte deveria estar calada. */
  minimo: number;
  lado: number;
  eco: number;
  ataque: number;
  solta: number;
  /** Para "sinal": a partir de quanto do sinal `camadas` a parte entra. */
  nivel: number;
}

export interface Trecho {
  bpm: number;
  /** Tempos por compasso. */
  tempos: number;
  acordes: number[][];
  partes: Parte[];
  /** Não repete: cala no fim. */
  uma?: boolean;
}

const NOMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export const nota = (n: string): number => {
  const nome = n.slice(0, -1).replace("Bb", "A#").replace("Eb", "D#");
  return NOMES.indexOf(nome) + 12 * (Number(n.slice(-1)) + 1);
};

/** Abertura de cada acorde no violão, do grave para o agudo. */
const ACORDES: Record<string, string> = {
  D: "D2 A2 D3 A3 D4 F#4",
  "D/F#": "F#2 D3 A3 D4 F#4 A4",
  Dmaj9: "D2 A2 F#3 C#4 E4 A4",
  D7: "D2 A2 D3 C4 F#4 A4",
  D7sus4: "D2 A2 D3 C4 G4 A4",
  Em: "E2 B2 E3 G3 B3 E4",
  Em7: "E2 B2 E3 G3 D4 E4",
  Em9: "E2 B2 G3 D4 F#4 B4",
  "E/B": "B2 E3 G3 B3 E4 G4",
  E7sus4: "E2 B2 E3 A3 D4 E4",
  F: "F2 C3 F3 A3 C4 F4",
  "F#m7": "F#2 C#3 E3 A3 C#4 E4",
  "F#7": "F#2 C#3 E3 A#3 C#4 F#4",
  G: "G2 D3 G3 B3 D4 G4",
  "G/B": "B2 D3 G3 B3 D4 G4",
  Gmaj7: "G2 D3 F#3 B3 D4 F#4",
  A: "A2 E3 A3 C#4 E4 A4",
  A7: "A2 E3 G3 C#4 E4 A4",
  A7sus4: "A2 E3 G3 D4 E4 A4",
  Am: "A2 E3 A3 C4 E4 A4",
  Am7: "A2 E3 G3 C4 E4 G4",
  Bm: "B2 F#3 B3 D4 F#4 B4",
  Bm7: "B2 F#3 A3 D4 F#4 A4",
  B7: "B2 F#3 A3 D#4 F#4 B4",
  B7sus4: "B2 F#3 A3 E4 F#4 B4",
  C: "C3 G3 C4 E4 G4 C5",
  Cmaj7: "C3 G3 B3 E4 G4 B4",
  Dm: "D2 A2 D3 A3 D4 F4",
  D5: "D2 A2 D3 A3 D4 A4",
};

const acordes = (s: string): number[][] =>
  s.split(/\s+/).map((n) => {
    const a = ACORDES[n];
    if (!a) throw new Error(`Acorde sem abertura: ${n}`);
    return a.split(" ").map(nota);
  });

/** Lê uma melodia e confere se cada compasso fecha. */
const melodia = (s: string, tempos: number, sobe = 0): NotaEscrita[] => {
  const r: NotaEscrita[] = [];
  s.split("|").forEach((compasso, i) => {
    let t = i * tempos;
    for (const p of compasso.trim().split(/\s+/)) {
      const [n, d = "1"] = p.split(":");
      if (n !== "-") r.push({ t, d: Number(d), m: nota(n) + sobe, f: 1 });
      t += Number(d);
    }
    if (Math.abs(t - (i + 1) * tempos) > 1e-6) {
      throw new Error(`Compasso ${i + 1} não fecha: ${compasso}`);
    }
  });
  return r;
};

/**
 * Desenho em dezesseis avos sobre as vozes do acorde: 0 é o baixo, 5 a mais
 * aguda, ponto é silêncio. O primeiro toque do compasso sai um pouco mais forte.
 */
const desenho = (
  cs: number[][],
  tempos: number,
  padroes: string[],
  sobe = 0,
  dura = 2,
): NotaEscrita[] =>
  cs.flatMap((c, i) => {
    const p = padroes[i % padroes.length];
    if (p.length !== tempos * 4) throw new Error(`Desenho não fecha: ${p}`);
    return [...p].flatMap((ch, k) =>
      ch === "."
        ? []
        : [
            {
              t: i * tempos + k / 4,
              d: dura,
              m: c[Number(ch)] + sobe,
              f: k === 0 ? 1 : k % 4 === 0 ? 0.84 : 0.72,
            },
          ],
    );
  });

/** Cama: notas longas que andam o mínimo de um acorde para o outro. */
const cama = (
  cs: number[][],
  tempos: number,
  centro: number,
  vozes: number,
): NotaEscrita[] => {
  let antes = Array.from({ length: vozes }, (_, i) => centro + (i - (vozes - 1) / 2) * 5);
  return cs.flatMap((c, i) => {
    const classes = new Set(c.map((m) => m % 12));
    const usadas = new Set<number>();
    antes = antes.map((a) => {
      let melhor = a;
      let d = 99;
      for (let m = a - 7; m <= a + 7; m++) {
        const alvo = Math.round(m);
        if (!classes.has(((alvo % 12) + 12) % 12) || usadas.has(alvo)) continue;
        const custo = Math.abs(alvo - a) + 0.12 * Math.abs(alvo - centro);
        if (custo < d) {
          d = custo;
          melhor = alvo;
        }
      }
      usadas.add(melhor);
      return melhor;
    });
    return antes.map((m) => ({ t: i * tempos, d: tempos, m, f: 1 }));
  });
};

/** Batida: x forte, o fraca, ponto silêncio. Repete até o fim do trecho. */
const batida = (compassos: number, tempos: number, padrao: string, m = 60): NotaEscrita[] =>
  Array.from({ length: compassos }, (_, i) =>
    [...padrao].flatMap((ch, k) =>
      ch === "."
        ? []
        : [
            {
              t: i * tempos + (k * tempos) / padrao.length,
              d: 0.25,
              m: ch === "X" ? m + 1 : m,
              f: ch === "o" ? 0.5 : 1,
            },
          ],
    ),
  ).flat();

const parte = (
  inst: Parte["inst"],
  notas: NotaEscrita[],
  forca: number,
  quando: Quando = "sempre",
  o: Partial<Parte> = {},
): Parte => ({
  inst,
  notas,
  forca,
  quando,
  minimo: 0,
  lado: 0,
  eco: 0.3,
  ataque: 0.005,
  solta: 0.3,
  nivel: 0,
  ...o,
});

const ARCO = { ataque: 0.12, solta: 0.45 };
const SOPRO = { ataque: 0.03, solta: 0.25 };

// ---------------------------------------------------------------- melodias

/** O assobio do Vô abre o tema: quinta, terça, sexta, quinta, segunda. */
const TEMA =
  "A4:1.5 F#4:.5 B4 A4 | E4:3 - | B4:1.5 G4:.5 D5 B4 | F#4:3 - | " +
  "G4 A4:.5 B4:1.5 E5 | D5:1.5 B4:.5 A4:2 | D5:1.5 C#5:.5 B4 F#4 | E4:3 - | " +
  "A4:1.5 F#4:.5 B4 A4 | G4:.5 A4:.5 B4 D5:2 | E5:1.5 D5:.5 B4 D5 | A4:3 - | " +
  "B4 D5 E5 G5 | F#5:1.5 E5:.5 C#5:2 | D5 B4 G4 B4 | A4 G4 E4:2";
const TEMA_ACORDES =
  "D Em7 G D/F# Em7 A7sus4 Bm7 A7sus4 D Em7 G D/F# G F#m7 Em7 A7sus4";
const TEMA_CELLO =
  "F#3:2 A3:2 | G3:3 B3 | B3:2 G3:2 | A3:3 F#3 | G3:2 E3:2 | D3:2 E3:2 | " +
  "F#3:3 B2 | E3:2 D3:2 | F#3:2 A3:2 | G3:4 | B3:2 D4:2 | A3:4 | " +
  "G3:2 B3:2 | A3:2 C#4:2 | B3:2 G3:2 | E3:4";

/** O voo: a mesma ideia, aberta para cima. */
const VOO =
  "D5:2 E5 F#5 | E5:3 C#5 | A5:2 F#5 E5 | D5:3 B4 | B4 D5 G5:2 | F#5:3 D5 | " +
  "E5 F#5 G5 B5 | A5:3 E5 | D5:2 E5 F#5 | E5:2 A5:2 | C#6:2 B5 A5 | F#5:3 D5 | " +
  "G5:1.5 F#5:.5 E5:2 | A5:1.5 F#5:.5 E5:2 | D5 E5 F#5 G5 | A5:3 E5";
const VOO_ACORDES =
  "G A7 F#m7 Bm7 G D/F# Em7 A7sus4 G A7 F#m7 Bm7 Em7 F#m7 G A7sus4";
const VOO_CELLO =
  "B2:2 D3:2 | C#3:3 E3 | A3:2 C#3:2 | B2:3 D3 | G3:2 D3:2 | A3:3 F#3 | " +
  "E3:2 G3:2 | A3:2 G3:2 | B3:2 G3:2 | C#4:2 A3:2 | C#4:3 A3 | B3:3 F#3 | " +
  "G3:2 B3:2 | A3:2 F#3:2 | B3:2 G3:2 | A3:4";

/** O mesmo tema, menor e devagar: o ano sem pipas. */
const LUTO =
  "B3:1.5 G3:.5 C4 B3 | F#3:3 - | C4:1.5 A3:.5 E4 C4 | G3:3 - | " +
  "A3 B3:.5 C4:1.5 E4 | D4:1.5 C4:.5 B3:2 | C4 B3 A3 G3 | F#3:4";
const LUTO_ACORDES = "Em D/F# Am7 Em Am7 G Am7 B7sus4";

// ----------------------------------------------------------------- trechos

const lencoisParado = ((): Trecho => {
  const cs = acordes("Dmaj9 Gmaj7 Dmaj9 Gmaj7 Bm7 Gmaj7 Em9 A7sus4");
  return {
    bpm: 76,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("violao", desenho(cs, 4, ["0...2...4.......", "0...2...3...5..."], 0, 3.5), 0.42, "sempre", { eco: 0.5 }),
      parte("violoncelo", melodia("- -:3 | - -:3 | F#3:4 | G3:4 | F#3:4 | D3:4 | E3:4 | E3:2 D3:2", 4), 0.16, "sempre", { ...ARCO, eco: 0.5, lado: -0.3 }),
      parte("harpa", melodia("- -:3 | -:2 B4 F#5 | - -:3 | -:3 D5 | - -:3 | -:2 A4 D5 | - -:3 | -:2 E5:2", 4), 0.2, "sempre", { eco: 0.7, lado: 0.35 }),
    ],
  };
})();

const lencoisCaminho = ((): Trecho => {
  const cs = acordes(TEMA_ACORDES);
  return {
    bpm: 92,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("violao", desenho(cs, 4, ["0.3.4.35.4.1.3.4", "0.3.4.35.4.3.5.4"], 0, 1.6), 0.46, "sempre", { lado: -0.15, eco: 0.22 }),
      parte("baixo", desenho(cs, 4, ["0.....0.1......."], -12, 1.4), 0.3, "andando", { eco: 0.12, ataque: 0.03 }),
      parte("violoncelo", melodia(TEMA_CELLO, 4), 0.3, "andando", { ...ARCO, lado: -0.35, eco: 0.35 }),
      parte("flauta", melodia(TEMA, 4), 0.34, "andando", { ...SOPRO, lado: 0.25, eco: 0.5, minimo: 0.2 }),
      parte("harpa", desenho(cs, 4, ["..3...4...5...4.", "..4...5...3...5."], 12, 1.5), 0.17, "rapido", { lado: 0.5, eco: 0.5 }),
      parte("ganza", batida(16, 4, "xoxoxoxoxoxoxoxo"), 0.1, "rapido", { lado: 0.3, eco: 0.05 }),
      parte("surdo", batida(16, 4, "x.....o.x......."), 0.3, "rapido", { eco: 0.1 }),
    ],
  };
})();

const vooEm = (bpm: number, cheio: boolean): Trecho => {
  const cs = acordes(VOO_ACORDES);
  return {
    bpm,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("violao", desenho(cs, 4, ["0.2.3.4.5.4.3.2."], 0, 1.6), 0.4, "sempre", { lado: -0.2, eco: 0.25 }),
      parte("harpa", desenho(cs, 4, ["0123454321234543"], 12, 1), 0.2, "sempre", { lado: 0.45, eco: 0.45 }),
      parte("baixo", desenho(cs, 4, ["0.......1......."], -12, 2), 0.34, "sempre", { ataque: 0.05, eco: 0.15 }),
      parte("violoncelo", melodia(VOO_CELLO, 4), 0.36, "sempre", { ...ARCO, lado: -0.35, eco: 0.35 }),
      parte("violino", cama(cs, 4, 69, 2), 0.13, "sempre", { ataque: 0.35, solta: 0.6, lado: -0.1, eco: 0.5 }),
      parte("flauta", melodia(VOO, 4), 0.4, "sempre", { ...SOPRO, lado: 0.2, eco: 0.55 }),
      parte("violino", melodia(VOO, 4, -12), cheio ? 0.34 : 0.2, "voando", { ataque: 0.08, solta: 0.4, lado: 0.1, eco: 0.5, minimo: 0.3 }),
      parte("surdo", batida(16, 4, "x...o...x...o.o."), 0.34, "rapido", { eco: 0.15 }),
      parte("ganza", batida(16, 4, "xoxoxoxoxoxoxoxo"), 0.11, "rapido", { lado: 0.3, eco: 0.05 }),
    ],
  };
};

const noDe = (nomes: string, canto: string, bpm: number, tempos: number): Trecho => {
  const cs = acordes(nomes);
  const n = cs.length;
  const pulso = tempos === 3 ? "0.0.0.1.0.1." : "0.0.0.1.0.0.1.0.";
  return {
    bpm,
    tempos,
    acordes: cs,
    partes: [
      parte("baixo", desenho(cs, tempos, [pulso], -12, 0.3), 0.46, "sempre", { eco: 0.15, ataque: 0.01, solta: 0.12 }),
      parte("violao", desenho(cs, tempos, [tempos === 3 ? "..3..4..3.4." : "..3..4..3..4..3."], 0, 0.5), 0.36, "sempre", { lado: 0.25, eco: 0.3 }),
      parte("violoncelo", cama(cs, tempos, 50, 2), 0.24, "sempre", { ...ARCO, lado: -0.3, eco: 0.4 }),
      parte("clarinete", melodia(canto, tempos), 0.26, "andando", { ...SOPRO, lado: 0.2, eco: 0.5, minimo: 0.35 }),
      parte("surdo", batida(n, tempos, tempos === 3 ? "x..o..x.o.o." : "x..x..o.x..x..oo"), 0.42, "sempre", { eco: 0.2 }),
      parte("violino", cama(cs, tempos, 74, 2), 0.1, "rapido", { ataque: 0.2, solta: 0.4, lado: 0.4, eco: 0.5 }),
    ],
  };
};

const mareParado = ((): Trecho => {
  const cs = acordes("Cmaj7 G/B Am7 D7sus4 Cmaj7 G/B Am7 D7sus4");
  return {
    bpm: 84,
    tempos: 3,
    acordes: cs,
    partes: [
      parte("harpa", desenho(cs, 3, ["0...2...4...", "0...3...5..."], 0, 3), 0.34, "sempre", { eco: 0.7, lado: 0.2 }),
      parte("violoncelo", cama(cs, 3, 50, 1), 0.2, "sempre", { ...ARCO, eco: 0.5, lado: -0.3 }),
      parte("harpa", melodia("- - B5 | -:3 | - E5 G5 | -:3 | - - D6 | -:3 | - C5 E5 | -:3", 3), 0.15, "sempre", { eco: 0.8, lado: 0.5 }),
    ],
  };
})();

const mareCaminho = ((): Trecho => {
  const cs = acordes(
    "G Cmaj7 Am7 Am7 Em7 Bm7 D7sus4 D7 G Cmaj7 Am7 Am7 Cmaj7 Bm7 Am7 D7sus4",
  );
  const canto =
    "D5:2 B4 | E5:2 D5 | A4:3 | - C5 B4 | G4:2 B4 | F#4:2 D4 | A4:3 | -:3 | " +
    "D5:2 B4 | E5:2 G5 | E5:2 C5 | A4:3 | G4 B4 E5 | D5:2 F#4 | C5:1.5 B4:.5 A4 | A4:3";
  return {
    bpm: 126,
    tempos: 3,
    acordes: cs,
    partes: [
      parte("harpa", desenho(cs, 3, ["0.2.3.4.5.4.", "0.3.4.5.4.3."], 0, 2), 0.34, "sempre", { lado: 0.3, eco: 0.45 }),
      parte("violao", desenho(cs, 3, ["0...3...4..."], 0, 1.5), 0.36, "andando", { lado: -0.2, eco: 0.25, minimo: 0.3 }),
      parte("baixo", desenho(cs, 3, ["0..........."], -12, 2.4), 0.32, "andando", { ataque: 0.05, eco: 0.15 }),
      parte("clarinete", melodia(canto, 3), 0.34, "andando", { ...SOPRO, lado: -0.1, eco: 0.5, minimo: 0.2 }),
      parte("violoncelo", cama(cs, 3, 52, 2), 0.2, "andando", { ...ARCO, lado: -0.4, eco: 0.4, minimo: 0.4 }),
      parte("violino", cama(cs, 3, 72, 2), 0.11, "rapido", { ataque: 0.3, solta: 0.5, lado: 0.4, eco: 0.5 }),
      parte("ganza", batida(16, 3, "xooxoo"), 0.09, "rapido", { lado: 0.3, eco: 0.05 }),
    ],
  };
})();

const mareVoo = ((): Trecho => {
  const cs = acordes(
    "Cmaj7 Cmaj7 D D Bm7 Bm7 Em7 Em7 Am7 Am7 G/B G/B Cmaj7 Cmaj7 D7sus4 D7sus4",
  );
  const canto =
    "G5:2 B5 | A5 G5 E5 | F#5:3 | - D5 F#5 | A5:2 F#5 | D5:2 F#5 | G5:3 | E5:2 B4 | " +
    "C5 E5 A5 | G5:2 E5 | D5:3 | - B4 D5 | E5:2 G5 | B5:2 G5 | A5:3 | D5:3";
  return {
    bpm: 144,
    tempos: 3,
    acordes: cs,
    partes: [
      parte("harpa", desenho(cs, 3, ["012345432345", "023454323454"], 12, 1), 0.2, "sempre", { lado: 0.45, eco: 0.5 }),
      parte("violao", desenho(cs, 3, ["0.3.4.5.4.3."], 0, 1.2), 0.38, "sempre", { lado: -0.25, eco: 0.25 }),
      parte("baixo", desenho(cs, 3, ["0.......1..."], -12, 1.6), 0.36, "sempre", { ataque: 0.04, eco: 0.15 }),
      parte("violino", melodia(canto, 3), 0.3, "sempre", { ataque: 0.06, solta: 0.35, lado: 0.1, eco: 0.5 }),
      parte("flauta", melodia(canto, 3), 0.28, "voando", { ...SOPRO, lado: 0.25, eco: 0.5, minimo: 0.5 }),
      parte("violoncelo", cama(cs, 3, 50, 2), 0.26, "sempre", { ...ARCO, lado: -0.35, eco: 0.35 }),
      parte("surdo", batida(16, 3, "x...o.x...o."), 0.34, "rapido", { eco: 0.15, minimo: 0.5 }),
      parte("ganza", batida(16, 3, "xooxoo"), 0.1, "sempre", { lado: 0.3, eco: 0.05 }),
    ],
  };
})();

const baiao = (festa: boolean): Trecho => {
  const cs = acordes("A A Em7 Em7 G D Em7 A A A Em7 Em7 G D E7sus4 A");
  const canto =
    "E5:.75 C#5:.25 E5:.5 F#5:.5 E5 C#5:.5 A4:.5 | B4:1.5 C#5:.5 A4:2 | " +
    "G4:.75 B4:.25 D5:.5 E5:.5 D5 B4 | G4:.5 B4:1.5 E4:2 | " +
    "B4:.75 D5:.25 B4:.5 G4:.5 A4:.5 B4:.5 D5 | A4:1.5 F#4:.5 A4:2 | " +
    "G4:.75 F#4:.25 G4:.5 B4:.5 A4:.5 G4:.5 E4 | A4:3 - | " +
    "E5:.75 C#5:.25 E5:.5 F#5:.5 E5 C#5:.5 A4:.5 | B4:.5 C#5:.5 E5:1 A4:2 | " +
    "D5:.75 B4:.25 D5:.5 E5:.5 G5 E5 | D5:1.5 B4:.5 E5:2 | " +
    "D5:.75 B4:.25 G4:.5 B4:.5 D5 G5 | F#5:1.5 E5:.5 D5 A4 | " +
    "B4:.75 A4:.25 B4:.5 D5:.5 E5 B4 | A4:3 -";
  const n = cs.length;
  const nivel = (v: number): Partial<Parte> => (festa ? {} : { nivel: v });
  const q: Quando = festa ? "sempre" : "sinal";
  return {
    bpm: festa ? 116 : 104,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("violao", desenho(cs, 4, ["0.34.3430.34.343"], 0, 0.7), 0.4, "sempre", { lado: -0.3, eco: 0.15 }),
      parte("baixo", desenho(cs, 4, ["0..0..1.0..0..1."], -12, 0.55), 0.44, q, { ataque: 0.01, solta: 0.15, eco: 0.06, ...nivel(1) }),
      parte("triangulo", batida(n, 4, "xxXxxxXxxxXxxxXx"), 0.16, q, { lado: 0.45, eco: 0.12, ...nivel(2) }),
      parte("zabumba", batida(n, 4, "x..x..X.x..x..X."), 0.55, q, { eco: 0.12, ...nivel(3) }),
      parte("harmonio", melodia(canto, 4), 0.42, q, { ataque: 0.02, solta: 0.12, lado: 0.15, eco: 0.25, ...nivel(4) }),
      parte("harmonio", desenho(cs, 4, ["..3...3...3...3.", "..4...4...4...4."], 0, 0.28), 0.17, q, { ataque: 0.01, solta: 0.1, lado: -0.1, eco: 0.15, ...nivel(4) }),
      parte("flauta", melodia(canto, 4, 12), 0.15, q, { ...SOPRO, lado: -0.25, eco: 0.3, ...nivel(5) }),
      parte("violino", cama(cs, 4, 74, 2), 0.09, q, { ataque: 0.2, solta: 0.4, lado: 0.4, eco: 0.4, ...nivel(5) }),
    ],
  };
};

const retalhosParado = ((): Trecho => {
  const cs = acordes("A Em7 G D A Em7 G D");
  return {
    bpm: 80,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("harmonio", cama(cs, 4, 60, 2), 0.16, "sempre", { ataque: 0.5, solta: 0.9, eco: 0.5 }),
      parte("violao", desenho(cs, 4, ["0.....3...4.....", "0.....4...5....."], 0, 3), 0.36, "sempre", { eco: 0.45, lado: -0.2 }),
      parte("triangulo", batida(8, 4, "x.......X......."), 0.05, "sempre", { lado: 0.6, eco: 0.9 }),
    ],
  };
})();

const mataLuto = ((): Trecho => {
  const cs = acordes(LUTO_ACORDES);
  return {
    bpm: 62,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("violoncelo", melodia(LUTO, 4), 0.42, "sempre", { ...ARCO, eco: 0.6, lado: -0.1 }),
      parte("harmonio", cama(cs, 4, 55, 2), 0.13, "sempre", { ataque: 0.6, solta: 1, eco: 0.5, lado: 0.2 }),
      parte("violao", desenho(cs, 4, ["0.......3.......", "0...3...4......."], 0, 3.5), 0.28, "sempre", { eco: 0.5, lado: 0.3 }),
    ],
  };
})();

const mataCaminho = ((): Trecho => {
  const cs = acordes("Em9 Cmaj7 Em9 Cmaj7 Am7 G/B Cmaj7 B7sus4");
  return {
    bpm: 72,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("harpa", desenho(cs, 4, ["0...2...3...5...", "0...3.4.5...4..."], 0, 3), 0.32, "sempre", { eco: 0.65, lado: 0.25 }),
      parte("harmonio", cama(cs, 4, 52, 2), 0.12, "sempre", { ataque: 0.7, solta: 1, eco: 0.5, lado: -0.2 }),
      parte("clarinete", melodia("-:2 B4:1.5 G4:.5 | C5 B4 F#4:2 | -:4 | -:2 G4 B4 | C5:1.5 A4:.5 E5 C5 | B4:3 D5 | G4 B4 C5 E5 | F#4:4", 4), 0.28, "andando", { ...SOPRO, eco: 0.6, minimo: 0.3 }),
      parte("violoncelo", melodia("E3:4 | G3:2 E3:2 | B3:4 | C4:2 G3:2 | A3:4 | B3:2 G3:2 | E3:4 | F#3:4", 4), 0.24, "andando", { ...ARCO, eco: 0.5, lado: -0.35, minimo: 0.4 }),
      parte("violao", desenho(cs, 4, ["..3...4...3...4."], 0, 0.9), 0.26, "rapido", { eco: 0.3, lado: -0.4 }),
      parte("surdo", batida(8, 4, "x.......o......."), 0.26, "rapido", { eco: 0.4 }),
    ],
  };
})();

/** "Vento": o tema volta a ser maior, em sol. */
const mataVoo = ((): Trecho => {
  const cs = acordes("G Am7 Cmaj7 G/B Am7 D7sus4 Em7 D7sus4");
  const canto = TEMA.split("|").slice(0, 8).join("|");
  return {
    bpm: 84,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("flauta", melodia(canto, 4, 5), 0.36, "sempre", { ...SOPRO, eco: 0.6, lado: 0.2 }),
      parte("harpa", desenho(cs, 4, ["0.2.3.4.5.4.3.2."], 0, 2), 0.34, "sempre", { eco: 0.5, lado: 0.35 }),
      parte("violao", desenho(cs, 4, ["0.3.4.35.4.1.3.4"], 0, 1.6), 0.36, "sempre", { eco: 0.25, lado: -0.25 }),
      parte("violoncelo", cama(cs, 4, 52, 2), 0.24, "sempre", { ...ARCO, eco: 0.4, lado: -0.35 }),
      parte("violino", cama(cs, 4, 70, 2), 0.12, "sempre", { ataque: 0.4, solta: 0.6, eco: 0.5, lado: 0.1 }),
      parte("baixo", desenho(cs, 4, ["0.......1......."], -12, 2), 0.28, "sempre", { ataque: 0.05, eco: 0.15 }),
    ],
  };
})();

/** Quase nada: uma corda solta, às vezes, e a nota que falta. */
const noVazio = ((): Trecho => {
  const cs = acordes("D5 D5 D5 D5 D5 D5 D5 D5");
  return {
    bpm: 50,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("harmonio", [0, 4, 8, 12, 16, 20, 24, 28].map((t) => ({ t, d: 4, m: 38, f: 1 })), 0.1, "sempre", { ataque: 1.4, solta: 1.2, eco: 0.6 }),
      parte("violao", melodia("A4:1.5 F#4:.5 B4 A4 | E4:4 | -:4 | -:4 | -:4 | -:2 A4:2 | E4:4 | -:4", 4), 0.2, "sempre", { eco: 1, solta: 1 }),
    ],
  };
})();

const noResposta = ((): Trecho => {
  const cs = acordes("D Gmaj7 D/F# Em7 D Gmaj7 Bm7 A7sus4");
  return {
    bpm: 66,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("harmonio", cama(cs, 4, 57, 2), 0.15, "sempre", { ataque: 0.6, solta: 1, eco: 0.5 }),
      parte("violao", desenho(cs, 4, ["0...3...4...3...", "0...3...5...4..."], 0, 2.5), 0.36, "sinal", { eco: 0.4, lado: -0.2, nivel: 1 }),
      parte("violoncelo", cama(cs, 4, 50, 1), 0.28, "sinal", { ...ARCO, eco: 0.45, lado: -0.35, nivel: 2 }),
      parte("harpa", desenho(cs, 4, ["..3...4...5...4."], 12, 2), 0.2, "sinal", { eco: 0.6, lado: 0.4, nivel: 3 }),
      parte("violino", cama(cs, 4, 69, 2), 0.13, "sinal", { ataque: 0.4, solta: 0.6, eco: 0.5, lado: 0.1, nivel: 4 }),
      parte("flauta", melodia("-:2 F#4 A4 | D5:4 | -:4 | -:2 E4 G4 | -:2 F#4 A4 | D5:3 B4 | F#5:4 | E5:4", 4), 0.28, "sinal", { ...SOPRO, eco: 0.6, lado: 0.2, nivel: 5 }),
    ],
  };
})();

const soproCaminho = ((): Trecho => {
  const a = vooEm(96, true);
  const b = lencoisCaminho;
  // O tema e o voo se encontram: dezesseis compassos de cada.
  const desloca = (p: Parte): Parte => ({
    ...p,
    quando: p.quando === "andando" ? "sempre" : p.quando,
    notas: p.notas.map((n) => ({ ...n, t: n.t + 64 })),
  });
  const cs = acordes(TEMA_ACORDES);
  return {
    bpm: 96,
    tempos: 4,
    acordes: [...a.acordes, ...b.acordes],
    partes: [
      ...a.partes,
      ...b.partes.map(desloca),
      desloca(parte("violino", melodia(TEMA, 4), 0.26, "sempre", { ataque: 0.08, solta: 0.4, lado: 0.1, eco: 0.5 })),
      desloca(parte("violino", cama(cs, 4, 76, 2), 0.1, "sempre", { ataque: 0.35, solta: 0.6, lado: -0.2, eco: 0.5 })),
    ],
  };
})();

const despedida = ((): Trecho => {
  const cs = acordes("D Em7 G D/F# Em7 A7sus4 Gmaj7 A7sus4");
  return {
    bpm: 60,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("violao", desenho(cs, 4, ["0...3...4...3...", "0...3...5...4..."], 0, 3), 0.4, "sempre", { eco: 0.45, lado: -0.15 }),
      parte("harpa", melodia("A4:1.5 F#4:.5 B4 A4 | E4:4 | B4:1.5 G4:.5 D5 B4 | F#4:4 | -:4 | -:4 | -:4 | -:4", 4), 0.24, "sempre", { eco: 0.7, lado: 0.3 }),
      parte("violoncelo", cama(cs, 4, 50, 1), 0.18, "sempre", { ...ARCO, eco: 0.5, lado: -0.3 }),
    ],
  };
})();

/** O tema inteiro, e enfim a nota que faltava: terça, quinta, oitava. */
const final = ((): Trecho => {
  const cs = acordes(
    "D Em7 G D/F# Em7 A7sus4 Bm7 G D Em7 G D/F# G A7sus4 D D",
  );
  const canto =
    "A4:1.5 F#4:.5 B4 A4 | E4:3 - | B4:1.5 G4:.5 D5 B4 | F#4:3 - | " +
    "G4 A4:.5 B4:1.5 E5 | D5:1.5 B4:.5 A4:2 | D5:1.5 C#5:.5 B4 F#4 | G4:3 - | " +
    "A4:1.5 F#4:.5 B4 A4 | G4:.5 A4:.5 B4 D5:2 | E5:1.5 D5:.5 B4 D5 | A4:3 - | " +
    "B4 D5 E5 G5 | E5:2 D5 E5 | F#4:1 A4:1 D5:2 | D5:4";
  return {
    bpm: 80,
    tempos: 4,
    acordes: cs,
    partes: [
      parte("violao", desenho(cs, 4, ["0.3.4.35.4.1.3.4", "0.3.4.35.4.3.5.4"], 0, 1.8), 0.44, "sempre", { lado: -0.15, eco: 0.3 }),
      parte("violoncelo", melodia("F#3:2 A3:2 | G3:3 B3 | B3:2 G3:2 | A3:3 F#3 | G3:2 E3:2 | D3:2 E3:2 | F#3:3 B2 | G3:4 | F#3:2 A3:2 | G3:4 | B3:2 D4:2 | A3:4 | G3:2 B3:2 | A3:2 G3:2 | F#3:4 | D3:4", 4), 0.32, "sempre", { ...ARCO, lado: -0.35, eco: 0.4 }),
      parte("flauta", melodia(canto, 4), 0.32, "sempre", { ...SOPRO, lado: 0.2, eco: 0.55 }),
      parte("violino", cama(cs, 4, 69, 2), 0.13, "sempre", { ataque: 0.4, solta: 0.7, lado: 0.1, eco: 0.5 }),
      parte("harpa", desenho(cs, 4, ["..3...4...5...4."], 12, 2), 0.18, "sempre", { lado: 0.45, eco: 0.5 }),
      parte("baixo", desenho(cs, 4, ["0.......1......."], -12, 2), 0.28, "sempre", { ataque: 0.05, eco: 0.15 }),
    ],
  };
})();

const NO_RE = "F#4:1.5 D4:.5 G4 F#4 | C#4:3 - | -:4 | B3 D4 G4 B4 | G4:1.5 E4:.5 B4 G4 | F#4:3 - | A#4:2 G4 F#4 | E4:2 C#4:2";
const NO_MI = "B4 G4 C5 | B4:3 | G4 E4 A4 | G4:3 | E4 A4 C5 | E5:2 C5 | D#5:2 B4 | F#4:3";
const NO_LA = "B4:.75 G4:.25 B4:.5 C5:.5 B4 E4 | G4:1.5 F#4:.5 E4:2 | C5:.75 A4:.25 C5:.5 E5:.5 F5 C5 | B4:3 - | B4:.75 G4:.25 B4:.5 C5:.5 B4 E5 | D5:1.5 B4:.5 G4:2 | C5:.5 B4:.5 A4 F4 A4 | E4:3 -";

export const TRECHOS = {
  lencoisParado,
  lencoisCaminho,
  lencoisVoo: vooEm(100, false),
  lencoisNo: noDe("Bm Bm G G Em7 Em7 F#7 F#7", NO_RE, 112, 4),
  mareParado,
  mareCaminho,
  mareVoo,
  mareNo: noDe("Em Em C C Am Am B7 B7", NO_MI, 138, 3),
  retalhosParado,
  retalhosCaminho: baiao(false),
  retalhosFesta: baiao(true),
  retalhosNo: noDe("Em Em F Em Em G F Em", NO_LA, 120, 4),
  mataLuto,
  mataCaminho,
  mataVoo,
  noVazio,
  noResposta,
  soproCaminho,
  despedida,
  final,
} satisfies Record<string, Trecho>;

export type IdTrecho = keyof typeof TRECHOS;
