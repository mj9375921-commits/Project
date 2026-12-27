// Maré. Morna em Fá maior: o tema quase sem mudar uma nota, mas sobre a harmonia do relativo maior, e sem pressa.
const HARMONIA = 'Bbmaj7 | Am7 | Gm9:2 C9:2 | Fmaj7 | Dm9 | Gm9 | C7sus4:2 C7b9:2 | F6';
const CANTO = 'mp D4:1 | Bb4:2.5 A4:.5 F4:1 | G4:3 E4:1 | C5:2 Bb4:1 G4:1 | A4:3 F4:1 | D5:2.5 C5:.5 A4:1 | Bb4:2 A4:1 F4:1 | G4:1.5 Bb4:1 E4:1.5 | F4:3';
const TENOR = 'p F3:4 | E3:2 G3:2 | F3:2 E3:2 | E3:2 C3:1 D3:1 | F3:3 E3:1 | D3:2 F3:2 | F3:2 E3:2 | D3:2 C3:2';

export const MARE = {
  tom: 'Fá maior', compasso: 4, andamento: 76, rubato: 0.022, preguica: 0.022, ginga: { passo: 0.5, quanto: 0.07 }, volume: 1.51, retoma: true,
  entrada: ['intro'], laco: ['A', 'A2', 'B', 'A', 'C', 'D', 'B', 'A2'],
  secoes: {
    intro: {
      harmonia: 'Bbmaj7 | Am7 | Gm9 | C7sus4',
      linhas: { gotas: 'p r:1 F5:1 D5:2 | r:1 E5:1 C5:2 | r:1 D5:1 Bb4:2 | r:1 G4:2' },
      vestes: [['violao: ~morna', 'vibrafone: gotas', 'contrabaixo: ~morna_baixo v80']],
    },
    A: {
      harmonia: HARMONIA,
      linhas: { melodia: CANTO, tenor: TENOR },
      vestes: [
        ['clarinete: melodia', 'violao: ~morna', 'contrabaixo: ~morna_baixo', 'bateria: ~escova_morna v70'],
        ['vibrafone: melodia', 'violao: ~morna_dedilhada', 'contrabaixo: ~morna_baixo', 'cordas: tenor v70', 'bateria: ~escova_morna v60'],
        ['violao: melodia v125', 'violao: ~morna_dedilhada v65', 'contrabaixo: ~morna_baixo', 'cordas: tenor v60'],
        ['acordeao: melodia v85', 'violao: ~morna', 'contrabaixo: ~morna_baixo', 'bateria: ~escova_morna v70'],
      ],
    },
    A2: {
      // Fecha em ré menor: uma nuvem passa.
      harmonia: 'Bbmaj7 | Am7 | Gm9:2 C9:2 | Fmaj7 | Dm9 | Gm9 | Em7b5:2 A7b9:2 | Dm9',
      linhas: {
        melodia: 'mp D4:1 | Bb4:2.5 A4:.5 F4:1 | G4:3 E4:1 | C5:2 Bb4:1 G4:1 | A4:3 F4:1 | mf D5:2.5 C5:.5 A4:1 | Bb4:2 A4:1 F4:1 | mp G4:1.5 Bb4:1 C#4:1.5 | D4:3',
        tenor: 'p F3:4 | E3:2 G3:2 | F3:2 E3:2 | E3:2 C3:1 D3:1 | F3:3 E3:1 | D3:2 F3:2 | G3:4 | F3:2 A3:2',
      },
      vestes: [
        ['clarinete: melodia', 'violao: ~morna', 'contrabaixo: ~morna_baixo', 'cordas: tenor v75', 'bateria: ~escova_morna v75'],
        ['bandolim: melodia', 'violao: ~morna', 'contrabaixo: ~morna_baixo', 'acordeao: tenor +12 v55', 'bateria: ~escova_morna v75'],
        ['vibrafone: melodia', 'violao: ~morna', 'contrabaixo: ~morna_baixo', 'acordeao: tenor v60', 'bateria: ~escova_morna v60'],
      ],
    },
    B: {
      harmonia: 'Fmaj7 | D7b9/F# | Gm9 | C9 | Fmaj7/A | Bbmaj7:2 Bbm6:2 | C7sus4:2 C7:2 | F6',
      linhas: {
        melodia: 'mp C5:1.5 A4:1.5 F4:.5 G4:.5 | A4:3 r:.5 A4:.5 | Bb4:1.5 G4:1.5 E4:.5 F4:.5 | G4:3 r:1 | mf A4:1.5 F4:1.5 D4:.5 E4:.5 | F4:2 Bb4:2 | mp A4:1.5 G4:1.5 E4:1 | F4:3 r:1',
        resposta: 'p r:4 | r:2 C5:1 Eb5:1 | r:4 | r:1 E5:1 D5:1 Bb4:1 | r:4 | r:4 | r:4 | r:1 A4:1 C5:1 D5:1',
      },
      vestes: [
        ['acordeao: melodia v85', 'vibrafone: resposta', 'violao: ~morna', 'contrabaixo: ~morna_baixo', 'bateria: ~escova_morna v75'],
        ['clarinete: melodia', 'bandolim: resposta v80', 'violao: ~morna', 'contrabaixo: ~morna_baixo', 'bateria: ~escova_morna v75'],
        ['violao: melodia v125', 'vibrafone: resposta', 'violao: ~morna_dedilhada v60', 'contrabaixo: ~morna_baixo', 'cordas: ~almofada v40'],
      ],
    },
    C: {
      // Maré baixa: o tema no fundo do canal, em ré menor, com a corrente cromática no baixo.
      harmonia: 'Dm9 | A7/C# | C9 | G9/B | Bbmaj7 | Gm9 | Em7b5:2 A7b9:2 | Dm9',
      linhas: {
        melodia: 'mp D3:1 | Bb3:2.5 A3:.5 F3:1 | G3:3 E3:1 | C4:2.5 Bb3:.5 G3:1 | A3:3 F3:1 | D4:2.5 C4:.5 A3:1 | Bb3:2 A3:1 F3:1 | G3:1.5 Bb3:1 C#4:1.5 | D4:3',
        gotas: 'p r:4 | r:2 C#5:2 | r:4 | r:2 B4:2 | r:4 | r:2 D5:2 | r:4 | r:1 E5:1 F5:2',
      },
      vestes: [
        ['clarinete: melodia', 'violao: ~morna_dedilhada v80', 'vibrafone: gotas', 'contrabaixo: ~baixo_longo v90'],
        ['cordas: melodia', 'violao: ~morna_dedilhada v80', 'vibrafone: gotas', 'contrabaixo: ~baixo_longo v90'],
      ],
    },
    D: {
      // Respiro: ninguém canta, só elos caindo.
      harmonia: 'Bbmaj7 | Am7 | Gm9 | Fmaj7 | Ebmaj7 | Dm9 | C7sus4 | C7b9',
      linhas: { gotas: 'p r:1 F5:1 D5:2 | r:1 E5:1 C5:2 | r:1 D5:1 Bb4:2 | r:1 C5:1 A4:2 | r:1 Bb4:1 G4:2 | r:1 A4:1 F4:2 | r:1 G4:1 F4:2 | E4:3 r:1' },
      vestes: [
        ['vibrafone: gotas', 'violao: ~morna', 'contrabaixo: ~morna_baixo', 'cordas: ~almofada v45'],
        ['bandolim: gotas v75', 'violao: ~morna_dedilhada', 'contrabaixo: ~morna_baixo', 'bateria: ~escova_morna v55'],
      ],
    },
  },
};
