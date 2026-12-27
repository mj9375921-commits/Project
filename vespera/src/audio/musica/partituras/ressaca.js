// Ressaca. Choro em Sol menor, 2/4: o tema em semicolcheias, cercado de cromatismos, sem conseguir parar quieto.
const COMECO = 'mf D4:.25 F#4:.25 G4:.25 | Eb5:.5^ D5:.25 C#5:.25 D5:.25 Bb4:.5 B4:.25 | C5:.75 Bb4:.25 A4:.25 F#4:.25 G4:.25 A4:.25 | F5:.5^ Eb5:.25 D5:.25 Eb5:.25 C5:.5 C#5:.25 | D5:.75 C5:.25 Bb4:.25 G4:.25 A4:.25 Bb4:.25 | G5:.5^ F5:.25 E5:.25 F5:.25 D5:.25 Bb4:.25 D5:.25';
const B_COMECO = 'mp F4:.25 A4:.25 Bb4:.25 | D5:.75 C5:.25 Bb4:.5 F4:.5 | D5:.75 F5:.25 Eb5:.25 D5:.25 B4:.5 | C5:.75 Eb5:.25 G5:.5 Eb5:.5 | D5:.25 C5:.5 A4:.25 F4:.5 r:.5';

export const RESSACA = {
  tom: 'Sol menor', compasso: 2, andamento: 78, rubato: 0.015, ginga: { passo: 0.25, quanto: 0.1 }, volume: 1.17, retoma: true,
  entrada: ['intro'], laco: ['A', 'A2', 'B', 'B2', 'A', 'C', 'A2'],
  secoes: {
    intro: {
      harmonia: 'Gm | Gm | D7/F# | D7b9',
      linhas: { baixaria: 'mf G2:.5 Bb2:.25 D3:.25 G3:.25 F3:.25 Eb3:.25 D3:.25 | G2:.5 Bb2:.25 A2:.25 G2:1 | F#2:.5 A2:.25 C3:.25 D3:.25 C3:.25 Bb2:.25 A2:.25 | D3:1.25' },
      vestes: [['violao: baixaria v110', 'bateria: ~ganza']],
    },
    A: {
      harmonia: 'Gm | D7/F# | F7 | C7/E | Ebmaj7 | Cm7 | Am7b5:1 D7b9:1 | Gm6',
      linhas: {
        melodia: COMECO + ' | Eb5:.5 D5:.25 C#5:.25 D5:.25 Bb4:.5 B4:.25 | C5:.5 Eb5:.5 F#4:.5 A4:.25 F#4:.25 | G4:1.25',
        sustos: 'p r:2 | r:1 D4:1 | r:2 | r:1 E4:1 | r:2 | r:1 G4:1 | r:2 | r:.5 Bb3:.25 D4:.25 G4:1',
      },
      vestes: [
        ['bandolim: melodia', 'violao: ~choro', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza'],
        ['clarinete: melodia', 'violao: ~choro', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza', 'bateria: ~choro_madeira'],
        ['bandolim: melodia', 'clarinete: sustos', 'violao: ~choro', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza'],
      ],
    },
    A2: {
      harmonia: 'Gm | D7/F# | F7 | C7/E | Ebmaj7 | Cm6 | D7b9 | Gm6',
      linhas: {
        melodia: COMECO + ' | C5:.25 D5:.25 Eb5:.25 D5:.25 C5:.25 Bb4:.25 A4:.25 G4:.25 | F#4:.25 A4:.25 C5:.25 Eb5:.25 D5:.25 C5:.25 A4:.25 F#4:.25 | G4:1.25',
        fundo: 'p Bb3:2 | A3:2 | A3:2 | G3:2 | G3:2 | G3:2 | F#3:2 | G3:2',
      },
      vestes: [
        ['bandolim: melodia', 'violao: ~choro', 'cordas: fundo', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza', 'bateria: ~choro_madeira'],
        ['clarinete: melodia', 'violao: ~choro', 'acordeao: ~choro v45', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza'],
      ],
    },
    B: {
      harmonia: 'Bbmaj7 | G7/B | Cm7 | F7 | Dm7 | G7b9 | Cm7:1 F7:1 | Bb6',
      linhas: { melodia: B_COMECO + ' | A4:.75 D5:.25 F5:.5 D5:.5 | Ab4:.75 B4:.25 D5:.5 F5:.5 | Eb5:.5 C5:.25 G4:.25 A4:.25 C5:.25 Eb5:.5 | D5:1.25' },
      vestes: [
        ['clarinete: melodia', 'violao: ~choro', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza'],
        ['acordeao: melodia', 'violao: ~choro', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza'],
      ],
    },
    B2: {
      harmonia: 'Bbmaj7 | G7/B | Cm7 | F7 | Ebmaj7 | Cm6 | D7b9 | Gm6',
      linhas: { melodia: B_COMECO + ' | mf G5:.75 F5:.25 D5:.5 Bb4:.5 | Eb5:.75 D5:.25 C5:.5 A4:.5 | F#4:.25 A4:.25 C5:.25 Eb5:.25 D5:.5 C5:.5 | Bb4:.5 G4:.75' },
      vestes: [
        ['clarinete: melodia', 'vibrafone: ~choro v40', 'violao: ~choro', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza', 'bateria: ~choro_madeira'],
        ['bandolim: melodia', 'violao: ~choro', 'cordas: ~almofada_alta v40', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza'],
      ],
    },
    C: {
      // O tema inteiro em notas largas por cima da mesma inquietação.
      harmonia: 'Gm9 | Gm9 | D7/F# | D7/F# | F9 | F9 | C7/E | C7/E | Ebmaj7 | Ebmaj7 | Cm7 | Cm7 | Am7b5 | D7b9 | Gm6 | Gm6',
      linhas: { melodia: 'mp G4:.5 | Eb5:1.5 D5:.5 | Bb4:2 | C5:2 | r:1.5 A4:.5 | F5:1.5 Eb5:.5 | C5:2 | D5:2 | r:1.5 Bb4:.5 | mf G5:1.5 F5:.5 | D5:2 | Eb5:1.5 D5:.5 | Bb4:2 | C5:1 Eb5:1 | F#4:2 | mp G4:2 | r:1.25' },
      vestes: [
        ['clarinete: melodia', 'cordas: melodia -12 v70', 'violao: ~choro v85', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza v80'],
        ['acordeao: melodia', 'cordas: melodia -12 v60', 'violao: ~choro v85', 'contrabaixo: ~choro_baixo', 'bateria: ~ganza v80'],
      ],
    },
  },
};
