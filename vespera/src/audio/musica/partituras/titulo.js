import { TEMA, TEMA_HARMONIA } from '../tema.js';

// Valsa da Corrente. Ré menor, seção B em Fá maior. Introdução · A A' B A'' coda.
export const TITULO = {
  tom: 'Ré menor', compasso: 3, andamento: 92, rubato: 0.04, volume: 1.36,
  entrada: ['intro'], laco: ['A', 'A2', 'B', 'A3', 'coda'],
  secoes: {
    intro: {
      harmonia: 'Dmadd9 | Bbmaj7/D | Gm6/D | A7b9',
      linhas: {
        eco: 'p r:2 D4:1 | Bb4:2 A4:1 | G4:2 E4:1 | r:3',
        sino: 'p D4:3 | r:3 | r:3 | r:3',
      },
      vestes: [['vibrafone: eco', 'violao: ~valsa_dedilhada v85', 'sino: sino']],
    },
    A: {
      harmonia: TEMA_HARMONIA,
      linhas: { melodia: 'mp ' + TEMA },
      vestes: [
        ['clarinete: melodia', 'violao: ~valsa'],
        ['violao: melodia v130', 'violao: ~valsa_dedilhada v70', 'cordas: ~almofada v45'],
        ['vibrafone: melodia', 'violao: ~valsa', 'contrabaixo: ~valsa_baixo v80'],
      ],
    },
    A2: {
      harmonia: TEMA_HARMONIA,
      linhas: {
        melodia: 'mf ' + TEMA,
        // Sobe do Fá3 ao Fá4 enquanto o baixo desce; anda quando a melodia para.
        contracanto: 'mp F3:3 | E3:1 G3:.5 Bb3:.5 A3:1 | Bb3:2 A3:1 | G3:1 A3:.5 B3:.5 D4:1 | < F4:2 E4:1 | mf D4:2 C4:1 | Bb3:1 G3:2 | mp F3:1 A3:.5 D4:.5 F4:1',
        baixo: 'mp D2:3 | C#2:3 | C2:3 | B1:3 | Bb1:2 A1:1 | G1:3 | E1:1 A1:2 | D2:3',
      },
      vestes: [
        ['acordeao: melodia', 'cordas: contracanto', 'violao: ~valsa', 'contrabaixo: baixo', 'bateria: ~escova_valsa v70'],
        ['bandolim: melodia', 'clarinete: contracanto v85', 'violao: ~valsa', 'contrabaixo: baixo', 'bateria: ~escova_valsa v60'],
      ],
    },
    B: {
      // O cromatismo que estava no baixo vai para a melodia: mi, mi bemol, ré, ré bemol, dó.
      harmonia: 'Fmaj7 | F#dim7 | Gm9 | C7b9 | Am7 | D7b9 | Gm7:1 C7:2 | F6 | Fmaj7 | Cm7:1 F7:2 | Bbmaj7 | Bbm6 | F6/A | Bm7b5:1 E7:2 | A7sus4:2 A7:1 | A7',
      linhas: {
        melodia: 'mp A4:1 C5:1 E5:1 | Eb5:2 C5:1 | D5:1.5 C5:.5 Bb4:1 | Db5:2 Bb4:1 | C5:1.5 B4:.5 A4:1 | F#4:1 A4:1 Eb5:1 | D5:1 Bb4:1 E4:1 | F4:3 | < A4:1 C5:1 E5:1 | Eb5:2 C5:1 | D5:1.5 C5:.5 A4:1 | Db5:2 Bb4:1 | f C5:1 F5:1^ E5:1 | D5:1.5 C5:.5 B4:1 | mf D5:2 C#5:1 | mp A4:2',
        resposta: 'p r:3 | r:1 C4:.5 A3:.5 F#3:1 | r:3 | r:1 G3:.5 Bb3:.5 E4:1 | r:3 | r:3 | r:3 | r:1 C4:.5 D4:.5 F4:1 | r:3 | r:1 A3:.5 C4:.5 Eb4:1 | r:3 | r:1 F3:.5 G3:.5 Db4:1 | A3:3 | G#3:3 | G3:3 | E3:1 G3:.5 Bb3:.5 C#4:1',
      },
      vestes: [
        ['bandolim: melodia', 'cordas: resposta', 'violao: ~valsa', 'contrabaixo: ~valsa_baixo', 'bateria: ~escova_valsa v70'],
        ['clarinete: melodia', 'vibrafone: resposta +12', 'violao: ~valsa', 'contrabaixo: ~valsa_baixo', 'cordas: ~almofada v40'],
      ],
    },
    A3: {
      // Cadência de engano no oitavo compasso: o tema quase acaba, toma fôlego uma oitava acima e só então fecha.
      harmonia: 'Dm9 | A7/C# | C7 | G7/B | Bbmaj7 | Gm9 | Em7b5:1 A7b9:2 | Bbmaj7 | Gm9 | Em7b5:1 A7b9:2 | Dmadd9 | Dmadd9',
      linhas: {
        melodia: 'mf D4:1 | f Bb4:1.5~ A4:.5 F4:1 | G4:2 E4:1 | C5:1.5 Bb4:.5 G4:1 | A4:2 F4:1 | D5:1.5^ C5:.5 A4:1 | Bb4:1.5 A4:.5 F4:1 | G4:1 Bb4:1 C#4:1 | < D4:1 D5:1 C5:1 | mf Bb4:1.5 A4:.5 F4:1 | mp G4:1 Bb4:1 C#4:1 | p D4:3 | r:2',
        brilho: 'mp D5:1 | Bb5:1.5* A5:.5 F5:1 | G5:2* E5:1 | C6:1.5* Bb5:.5 G5:1 | A5:2* F5:1 | D6:1.5* C6:.5 A5:1 | Bb5:1.5* A5:.5 F5:1 | G5:1 Bb5:1 C#5:1 | D5:3* | r:3 | r:3 | r:3 | r:2',
        contracanto: 'mp F3:3 | E3:1 G3:.5 Bb3:.5 A3:1 | Bb3:2 A3:1 | G3:1 A3:.5 B3:.5 D4:1 | F4:2 E4:1 | D4:2 C4:1 | Bb3:1 G3:2 | F3:2 A3:1 | D4:2 C4:1 | Bb3:1 G3:2 | p F3:3 | r:3',
        baixo: 'mf D2:3 | C#2:3 | C2:3 | B1:3 | Bb1:2 A1:1 | G1:3 | E1:1 A1:2 | Bb1:3 | G1:3 | mp E1:1 A1:2 | D2:3 | D2:3',
        sino: 'p r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | D4:3 | r:3',
      },
      vestes: [
        ['clarinete: melodia', 'bandolim: brilho v75', 'cordas: contracanto', 'violao: ~valsa_cheia', 'contrabaixo: baixo', 'bateria: ~escova_valsa', 'bateria: ~tambor_valsa', 'sino: sino'],
        ['acordeao: melodia', 'bandolim: brilho v70', 'cordas: contracanto', 'violao: ~valsa_cheia', 'contrabaixo: baixo', 'bateria: ~escova_valsa', 'bateria: ~tambor_valsa', 'sino: sino'],
      ],
    },
    coda: {
      harmonia: 'Dmadd9 | Bbmaj7/D | Gm6/D | Dadd9 | Gm6/D | Bbmaj7 | A7sus4 | A7b9',
      linhas: {
        eco: 'p r:2 D4:1 | Bb4:2 A4:1 | G4:2 E4:1 | F#4:3 | r:2 D4:1 | D5:2 C5:1 | A4:2 G4:1 | E4:2',
      },
      vestes: [
        ['vibrafone: eco', 'violao: ~valsa_dedilhada v85', 'cordas: ~almofada v45', 'contrabaixo: ~valsa_baixo v70'],
        ['clarinete: eco', 'violao: ~valsa_dedilhada v85', 'cordas: ~almofada v45'],
      ],
    },
  },
};
