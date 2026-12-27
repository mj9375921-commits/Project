import { TEMA_ABERTO } from '../tema.js';

// Vitória. Ré maior: a sexta vira maior e a corrente, em vez de cair no fim, sobe até o ré.
export const VITORIA = {
  tom: 'Ré maior', compasso: 3, andamento: 104, rubato: 0.03, volume: 1.20, tenso: 0,
  laco: ['A', 'B', 'A2', 'C', 'B', 'A2'],
  secoes: {
    A: {
      harmonia: 'D6 | A7/E | Gmaj7 | D6/F# | Bm7 | Em9 | A7sus4:1 A7:2 | Dadd9',
      linhas: {
        melodia: 'mf ' + TEMA_ABERTO,
        contracanto: 'mp F#3:2 A3:1 | G3:1 A3:1 C#4:1 | B3:2 D4:1 | D4:2 A3:1 | D4:1 F#4:2 | G4:2 D4:1 | D4:1 C#4:2 | D4:1 F#4:2',
        sino: 'mp D4:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | D4:3',
      },
      vestes: [
        ['acordeao: melodia', 'cordas: contracanto', 'violao: ~valsa_cheia', 'contrabaixo: ~valsa_baixo', 'bateria: ~escova_valsa', 'bateria: ~tambor_valsa', 'sino: sino'],
        ['clarinete: melodia', 'violao: ~valsa', 'contrabaixo: ~valsa_baixo', 'cordas: ~almofada v45', 'bateria: ~escova_valsa v70'],
      ],
    },
    B: {
      harmonia: 'Gmaj7 | A7/G | F#m7 | Bm7 | Em7 | A7 | D6 | D6/F#',
      linhas: {
        melodia: 'mp B4:2 D5:1 | C#5:2 A4:1 | A4:1.5 C#5:.5 E5:1 | D5:2 B4:1 | G4:1 B4:1 D5:1 | C#5:1.5 B4:.5 G4:1 | F#4:2 A4:1 | D5:2',
      },
      vestes: [
        ['clarinete: melodia', 'violao: ~valsa', 'contrabaixo: ~valsa_baixo', 'cordas: ~almofada v45', 'bateria: ~escova_valsa v80'],
        ['bandolim: melodia', 'violao: ~valsa', 'contrabaixo: ~valsa_baixo', 'vibrafone: ~valsa_dedilhada v45', 'bateria: ~escova_valsa v80'],
      ],
    },
    A2: {
      harmonia: 'D6 | A7/E | Gmaj7 | D6/F# | Bm7 | Em9 | A7sus4:1 A7:2 | Dadd9',
      linhas: {
        melodia: 'f ' + TEMA_ABERTO,
        brilho: 'mp D5:1 | B5:1.5* A5:.5 F#5:1 | G5:2* E5:1 | C#6:1.5* B5:.5 G5:1 | A5:2* F#5:1 | D6:1.5* C#6:.5 A5:1 | B5:1.5* A5:.5 F#5:1 | G5:1 B5:1 C#6:1 | D6:2*',
        contracanto: 'mf F#3:2 A3:1 | G3:1 A3:1 C#4:1 | B3:2 D4:1 | D4:2 A3:1 | D4:1 F#4:2 | G4:2 D4:1 | D4:1 C#4:2 | D4:1 F#4:2',
        sino: 'mp D4:3 | r:3 | r:3 | r:3 | D4:3 | r:3 | r:3 | D4:3',
      },
      vestes: [['clarinete: melodia', 'acordeao: melodia v80', 'bandolim: brilho v75', 'cordas: contracanto', 'violao: ~valsa_cheia', 'contrabaixo: ~valsa_baixo', 'bateria: ~escova_valsa', 'bateria: ~tambor_valsa', 'sino: sino']],
    },
    C: {
      // Um aceno à sombra (sol menor) e a luz de volta.
      harmonia: 'Gmaj7 | Gm6 | D6/F# | B7b9 | Em9 | A7 | Dadd9 | Dadd9',
      linhas: { melodia: 'mp B4:3 | Bb4:2 G4:1 | A4:2 F#4:1 | D#5:2 C5:1 | B4:1.5 G4:.5 F#4:1 | C#5:1 B4:1 E4:1 | p D4:3 | r:2' },
      vestes: [
        ['vibrafone: melodia', 'violao: ~valsa_dedilhada', 'contrabaixo: ~valsa_baixo', 'cordas: ~almofada v50'],
        ['acordeao: melodia v85', 'violao: ~valsa_dedilhada', 'contrabaixo: ~valsa_baixo', 'cordas: ~almofada v45'],
      ],
    },
  },
};

// Derrota. O tema quebrado: cada içada para no meio, e a queda (dó sustenido) fica sem o ré que a segurava.
export const DERROTA = {
  tom: 'Ré menor', compasso: 4, andamento: 58, rubato: 0.05, preguica: 0.02, volume: 1.91, sala: 1.4, tenso: 0,
  laco: ['A', 'A2'],
  secoes: {
    A: {
      harmonia: 'Bbmaj7/D | Dm9 | A7/C# | Am7/C | G7/B | Bm7b5 | Bbmaj7 | Gm9',
      linhas: {
        melodia: 'mp D4:1 | Bb4:3 r:1 | r:2 A4:2 | r:3 E4:1 | C5:3 r:1 | r:4 | r:3 F4:1 | D5:2 C5:2 | p r:4',
        baixo: 'p D2:4 | D2:4 | C#2:4 | C2:4 | B1:4 | B1:4 | Bb1:4 | G1:4',
        sino: 'p D4:4 | r:4 | r:4 | r:4 | D4:4 | r:4 | r:4 | r:4',
      },
      vestes: [
        ['cordas: melodia -12', 'violao: ~noite v80', 'contrabaixo: baixo', 'sino: sino'],
        ['clarinete: melodia -12 v90', 'cordas: ~almofada v45', 'contrabaixo: baixo', 'sino: sino'],
      ],
    },
    A2: {
      harmonia: 'Gm6/Bb | Em7b5 | Em7b5 | A7b9 | Dm | Dm | Bbm6/Db | Dm',
      linhas: {
        melodia: 'mp r:1 Bb4:2 A4:1 | G4:4 | r:2 Bb4:2 | p C#4:4 | r:4 | r:3 D4:1 | Bb3:4 | r:3',
        baixo: 'p Bb1:4 | E2:4 | E2:4 | A1:4 | D2:4 | D2:4 | Db2:4 | D2:4',
        sino: 'p r:4 | r:4 | r:4 | r:4 | D4:4 | r:4 | r:4 | r:4',
      },
      vestes: [
        ['violao: melodia v125', 'cordas: ~almofada v50', 'contrabaixo: baixo', 'sino: sino'],
        ['clarinete: melodia v85', 'violao: ~noite v80', 'cordas: ~almofada v40', 'contrabaixo: baixo', 'sino: sino'],
      ],
    },
  },
};

// Agridoce. Valsa em que maior e menor se revezam a cada par de compassos, e o acorde final não tem terça.
export const AGRIDOCE = {
  tom: 'Ré maior e menor', compasso: 3, andamento: 84, rubato: 0.045, volume: 1.58, tenso: 0,
  laco: ['A', 'B', 'A', 'C'],
  secoes: {
    A: {
      harmonia: 'Dmaj7 | A7/C# | C9 | Fmaj7 | Bm7 | Gm9 | Em7:1 A7:2 | Dsus2',
      linhas: {
        melodia: 'mp D4:1 | B4:1.5~ A4:.5 F#4:1 | G4:2 E4:1 | C5:1.5 Bb4:.5 G4:1 | A4:2 F4:1 | mf D5:1.5 C#5:.5 A4:1 | Bb4:1.5 A4:.5 F4:1 | mp G4:1 B4:1 C#4:1 | D4:2',
        contracanto: 'p F#3:3 | E3:1 G3:1 A3:1 | Bb3:2 G3:1 | A3:1 C4:2 | D4:2 A3:1 | Bb3:2 A3:1 | G3:3 | A3:3',
      },
      vestes: [
        ['vibrafone: melodia', 'violao: ~valsa', 'cordas: contracanto', 'contrabaixo: ~valsa_baixo v85'],
        ['clarinete: melodia', 'violao: ~valsa', 'cordas: contracanto', 'contrabaixo: ~valsa_baixo v85', 'bateria: ~escova_valsa v55'],
        ['acordeao: melodia v90', 'violao: ~valsa', 'cordas: contracanto', 'contrabaixo: ~valsa_baixo v85', 'bateria: ~escova_valsa v55'],
      ],
    },
    B: {
      // A mesma frase duas vezes seguidas, com uma única nota trocada: fá sustenido, fá; si, si bemol.
      harmonia: 'Dmaj7 | Dm9 | G6 | Gm6 | D6/F# | Fmaj7 | Em7 | A7b9',
      linhas: { melodia: 'mp C#5:2 A4:1 | C5:2 A4:1 | B4:2 D5:1 | Bb4:2 G4:1 | A4:1 F#4:2 | A4:1 F4:2 | E4:1 G4:1 B4:1 | Bb4:2' },
      vestes: [
        ['clarinete: melodia', 'violao: ~valsa_dedilhada', 'contrabaixo: ~valsa_baixo v85', 'cordas: ~almofada v40'],
        ['violao: melodia v125', 'violao: ~valsa_dedilhada v65', 'contrabaixo: ~valsa_baixo v85', 'cordas: ~almofada v45'],
      ],
    },
    C: {
      harmonia: 'Dadd9 | Dmadd9 | Gmaj7 | Gm6 | Dadd9 | Dmadd9 | A7sus4 | A7b9',
      linhas: { eco: 'p r:1 A4:1 F#4:1 | r:1 A4:1 F4:1 | r:1 D5:1 B4:1 | r:1 D5:1 Bb4:1 | r:1 F#5:1 D5:1 | r:1 F5:1 D5:1 | E5:2 D5:1 | C#5:2' },
      vestes: [
        ['vibrafone: eco', 'violao: ~valsa_dedilhada v85', 'cordas: ~almofada v45', 'contrabaixo: ~valsa_baixo v75'],
        ['bandolim: eco v80', 'violao: ~valsa_dedilhada v85', 'cordas: ~almofada v45'],
      ],
    },
  },
};
