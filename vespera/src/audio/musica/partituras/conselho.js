// Conselho. Marcha torta em Sol menor: compassos de 4 e de 3 se revezam, como uma cerimônia com uma perna mais curta.
export const CONSELHO = {
  tom: 'Sol menor', compasso: [4, 3], andamento: 104, rubato: 0, volume: 1.72,
  laco: ['A', 'A2', 'B', 'A', 'C', 'B'],
  secoes: {
    A: {
      harmonia: "Gm | D7/F# | F7 | C7/E | Ebmaj7 | Cm7 | Am7b5:2 D7b9:2 | Gm",
      linhas: { melodia: "mf G4:1' | Eb5:1.5^ D5:.5 Bb4:1' r:1 | C5:2 A4:1' | F5:1.5^ Eb5:.5 C5:1' r:1 | D5:2 Bb4:1' | G5:1.5^ F5:.5 D5:1' r:1 | Eb5:1.5 D5:.5 Bb4:1' | C5:1' Eb5:1' F#4:1' A4:1' | G4:2" },
      vestes: [
        ['clarinete: melodia', 'acordeao: ~marcha', 'contrabaixo: ~marcha_baixo', 'bateria: ~marcha_bateria v80'],
        ['bandolim: melodia', 'acordeao: ~marcha', 'contrabaixo: ~marcha_baixo', 'bateria: ~marcha_madeira', 'bateria: ~marcha_bateria v60'],
      ],
    },
    A2: {
      harmonia: "Gm | D7/F# | F7 | C7/E | Ebmaj7 | Cm7 | Am7b5:2 D7b9:2 | Gm",
      linhas: {
        melodia: "f G4:1' | Eb5:1.5^ D5:.5 Bb4:1' r:1 | C5:2 A4:1' | F5:1.5^ Eb5:.5 C5:1' r:1 | D5:2 Bb4:1' | G5:1.5^ F5:.5 D5:1' r:1 | Eb5:1.5 D5:.5 Bb4:1' | C5:1' Eb5:1' F#4:1' A4:1' | G4:2",
        zombaria: "mp r:3 G4:.5' Bb4:.5' | r:3 | r:3 A4:.5' C5:.5' | r:3 | r:3 Bb4:.5' D5:.5' | r:3 | r:4 | Bb3:.5' D4:.5' G4:1'",
      },
      vestes: [
        ['acordeao: melodia', 'clarinete: zombaria', 'violao: ~marcha', 'contrabaixo: ~marcha_baixo', 'bateria: ~marcha_bateria', 'bateria: ~marcha_madeira'],
        ['clarinete: melodia', 'bandolim: zombaria', 'acordeao: ~marcha', 'contrabaixo: ~marcha_baixo', 'bateria: ~marcha_bateria', 'bateria: ~marcha_madeira'],
      ],
    },
    B: {
      // O debate: um fala, o outro responde torto. Ninguém cede uma quinta.
      harmonia: 'Cm7 | F7 | Bbmaj7 | Ebmaj7 | Am7b5 | D7b9 | Gm | D7b9',
      linhas: {
        orador: 'mf Eb5:1 D5:.5 C5:.5 G4:2 | r:3 | D5:1 C5:.5 Bb4:.5 F4:2 | r:3 | C5:1 Bb4:.5 A4:.5 Eb4:2 | r:3 | Bb4:1 A4:.5 G4:.5 D4:2 | r:2',
        aparte: "mf r:4 | C5:1 A4:.5 Eb4:1.5 | r:4 | Bb4:1 G4:.5 D4:1.5 | r:4 | A4:1 F#4:.5 C4:1.5 | r:4 | A4:1' C5:1'",
      },
      vestes: [
        ['clarinete: orador', 'bandolim: aparte', 'acordeao: ~marcha v85', 'contrabaixo: ~marcha_baixo', 'bateria: ~marcha_bateria v75'],
        ['acordeao: orador', 'clarinete: aparte', 'violao: ~marcha', 'contrabaixo: ~marcha_baixo', 'bateria: ~marcha_bateria v75'],
      ],
    },
    C: {
      // Contagem de votos: todos olham para a mesa.
      harmonia: 'Gm | D7/F# | F7 | C7/E | Ebmaj7 | D7b9 | Gm | D7b9',
      linhas: { votos: 'p r:1 Bb4:1 G4:2 | r:1 A4:1 C5:1 | r:1 A4:1 F4:2 | r:1 G4:1 Bb4:1 | r:1 G4:1 D4:2 | r:1 F#4:1 A4:1 | r:1 G4:3 | r:2' },
      vestes: [
        ['vibrafone: votos', 'contrabaixo: ~marcha_baixo v80', 'violao: ~marcha v70', 'bateria: ~marcha_madeira'],
        ['violao: votos v115', 'contrabaixo: ~marcha_baixo v80', 'cordas: ~almofada v40', 'bateria: ~marcha_madeira'],
      ],
    },
  },
};
