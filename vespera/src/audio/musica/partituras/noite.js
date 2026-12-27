// Noite no gabinete. Ré menor, quase sozinho. O tema desmontado: cada célula espera a outra no escuro.
export const NOITE = {
  tom: 'Ré menor', compasso: 4, andamento: 63, rubato: 0.05, preguica: 0.015, volume: 2.00, retoma: true, sala: 1.25, tenso: 1,
  laco: ['A', 'A2', 'B', 'C'],
  secoes: {
    A: {
      harmonia: 'Bbmaj7/D | Dm9 | A7sus4 | Am7 | Gm9 | Bm7b5 | Bbmaj7 | Gm9',
      linhas: { melodia: 'mp D4:1 | Bb4:3 r:1 | A4:1.5 F4:2.5 | r:3 E4:1 | C5:3 r:1 | Bb4:1.5 G4:2.5 | r:3 F4:1 | D5:2 C5:1 A4:1 | p Bb4:1.5 A4:.5 F4:2' },
      vestes: [
        ['violao: melodia v130', 'violao: ~noite v75'],
        ['vibrafone: melodia', 'violao: ~noite v80'],
        ['clarinete: melodia v80', 'violao: ~noite v80', 'cordas: ~almofada v35'],
      ],
    },
    A2: {
      harmonia: 'Gm9 | Em7b5 | A7b9 | Dmadd9 | Gm6/Bb | Dm9/A | A7sus4:2 A7b9:2 | Dmadd9',
      linhas: { melodia: 'mp r:4 | G4:2 Bb4:2 | C#4:3 r:1 | D4:3 D4:1 | Bb4:3 r:1 | A4:1.5 G4:.5 F4:2 | p E4:2 C#4:2 | D4:3' },
      vestes: [
        ['violao: melodia v130', 'violao: ~noite v75', 'cordas: ~almofada v40'],
        ['vibrafone: melodia', 'violao: ~noite v80', 'cordas: ~almofada v40'],
      ],
    },
    B: {
      // A lâmpada acesa: ré maior por alguns compassos, e o si bemol voltando para lembrar.
      harmonia: 'Dmaj7 | Gmaj7 | Em9 | A7sus4 | Gm6 | Dmaj7/F# | Em7b5:2 A7b9:2 | Dadd9',
      linhas: { melodia: 'mp A4:1 | F#4:2 E4:1 D4:1 | B4:3 A4:1 | G4:2 F#4:1 E4:1 | A4:3 D4:1 | Bb4:2 A4:1 G4:1 | F#4:3 D4:1 | p G4:2 Bb4:1 C#4:1 | D4:4' },
      vestes: [
        ['clarinete: melodia v85', 'violao: ~noite', 'contrabaixo: ~baixo_longo v70'],
        ['violao: melodia v130', 'violao: ~noite v75', 'cordas: ~almofada v40', 'contrabaixo: ~baixo_longo v70'],
      ],
    },
    C: {
      harmonia: 'Bbmaj7 | Am7 | Gm9 | Dm9 | Bbmaj7 | Gm6 | A7sus4 | A7b9',
      linhas: { gotas: 'p r:2 D5:2 | r:2 C5:2 | r:2 Bb4:1 A4:1 | r:4 | r:2 D4:1 Bb4:1 | A4:4 | r:2 D5:2 | C#5:3' },
      vestes: [
        ['vibrafone: gotas', 'violao: ~noite', 'cordas: ~almofada v40'],
        ['vibrafone: gotas', 'violao: ~gotas', 'contrabaixo: ~baixo_longo v70'],
      ],
    },
  },
};
