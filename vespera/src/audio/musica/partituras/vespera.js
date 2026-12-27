// Véspera. Tango em Ré menor. A célula do tema tem três notas, e três notas cabem no 3+3+2: o tema vira relógio.
const HARMONIA = 'Dm9 | A7/C# | C7 | G7/B | Bbmaj7 | Gm9 | Em7b5:1.5 A7b9:2.5 | Dm9';
const CANTO = 'mf D4:1 | Bb4:1.5^ A4:1.5 F4:1 | G4:3 E4:1 | C5:1.5^ Bb4:1.5 G4:1 | A4:3 F4:1 | f D5:1.5^ C5:1.5 A4:1 | Bb4:1.5 A4:1.5 F4:1 | G4:1.5 Bb4:1.5 C#4:1 | D4:3';

export const VESPERA = {
  tom: 'Ré menor', compasso: 4, andamento: 116, rubato: 0, volume: 1.08, retoma: true,
  entrada: ['intro'], laco: ['A', 'A2', 'B', 'C', 'A2', 'B'],
  secoes: {
    intro: {
      harmonia: 'Dm | Dm | Dm | A7b9',
      linhas: { sino: 'p D4:4 | r:4 | r:4 | r:4' },
      vestes: [['contrabaixo: ~tango', 'bateria: ~relogio', 'sino: sino', 'violao: ~tango_violao v80']],
    },
    A: {
      harmonia: HARMONIA,
      linhas: { melodia: CANTO },
      vestes: [
        ['clarinete: melodia', 'contrabaixo: ~tango', 'violao: ~tango_violao', 'acordeao: ~tango_acorde v60', 'bateria: ~relogio'],
        ['cordas: melodia', 'contrabaixo: ~tango', 'violao: ~tango_violao', 'bateria: ~tango_bateria v80'],
      ],
    },
    A2: {
      harmonia: HARMONIA,
      linhas: {
        melodia: CANTO,
        contra: 'mf r:1 F3:1.5 D3:1.5 | E3:1.5 G3:1.5 A3:1 | r:1 Bb3:1.5 A3:1.5 | G3:1.5 B3:1.5 D4:1 | F4:3 E4:1 | D4:3 C4:1 | Bb3:1.5 G3:2.5 | F3:3',
      },
      vestes: [
        ['acordeao: melodia', 'clarinete: melodia v70', 'cordas: contra', 'contrabaixo: ~tango', 'violao: ~tango_violao', 'bateria: ~tango_bateria'],
        ['clarinete: melodia', 'bandolim: melodia +12 v60', 'cordas: contra', 'contrabaixo: ~tango', 'acordeao: ~tango_acorde v65', 'bateria: ~tango_bateria'],
      ],
    },
    B: {
      harmonia: 'Gm9 | Gm9 | A7b9 | A7b9 | Bbmaj7 | C9 | C#dim7 | A7b9',
      linhas: {
        melodia: 'mf D5:1.5 C5:1.5 Bb4:1 | A4:1.5 Bb4:2.5 | E4:1.5 G4:1.5 Bb4:1 | A4:4 | < D5:1.5 C5:1.5 A4:1 | E5:1.5 D5:1.5 Bb4:1 | G4:1.5 Bb4:1.5 C#5:1 | f E5:3',
        sobe: 'mp Bb3:4 | D4:4 | C#4:4 | E4:4 | D4:4 | E4:4 | E4:4 | G4:3',
      },
      vestes: [
        ['clarinete: melodia', 'cordas: sobe', 'contrabaixo: ~tango', 'acordeao: ~tango_acorde v70', 'violao: ~tango_violao', 'bateria: ~tango_bateria'],
        ['acordeao: melodia', 'cordas: sobe', 'contrabaixo: ~tango', 'violao: ~tango_violao', 'bandolim: ~tango_acorde v45', 'bateria: ~tango_bateria'],
      ],
    },
    C: {
      // O silêncio antes do prazo.
      harmonia: 'Dm | Dm | Bbmaj7/D | Dm | Gm6/D | Gm6/D | C#dim7/D | A7b9',
      linhas: {
        celula: 'p r:4 | r:3 D4:1 | Bb4:1.5 A4:2.5 | r:3 D4:1 | Bb4:1.5 G4:2.5 | r:3 E4:1 | Bb4:1.5 G4:1.5 C#4:1 | E4:3',
        sino: 'p D4:4 | r:4 | r:4 | r:4 | D4:4 | r:4 | r:4 | r:4',
      },
      vestes: [
        ['vibrafone: celula', 'contrabaixo: ~tango v85', 'bateria: ~relogio', 'cordas: ~almofada v40', 'sino: sino'],
        ['violao: celula v120', 'contrabaixo: ~tango v85', 'bateria: ~relogio', 'cordas: ~almofada v40', 'sino: sino'],
      ],
    },
  },
};
