// Tensa. Suspense em ré frígio: o tema não passa da primeira célula, e o relógio de madeira conta.
export const TENSA = {
  tom: 'Ré frígio', compasso: 4, andamento: 66, rubato: 0, volume: 1.80, retoma: true,
  laco: ['P', 'Q', 'P', 'R'],
  secoes: {
    P: {
      harmonia: 'Dm | Ebmaj7/D | Dm | Gm6/D | G#dim7/D | C#dim7/D | Em7b5/D | A7b9',
      linhas: {
        celula: 'p r:4 | r:3 D4:1 | Bb4:2 A4:2 | r:3 D4:1 | B4:2 G#4:2 | r:3 C#4:1 | G4:2 E4:2 | C#4:4',
        pedal: 'mp D2:1.5 D2:2.5 | D2:1.5 D2:2.5 | D2:1.5 D2:2.5 | D2:1.5 D2:2.5 | D2:1.5 D2:2.5 | D2:1.5 D2:2.5 | D2:1.5 D2:2.5 | A1:1.5 A1:2.5',
      },
      vestes: [
        ['vibrafone: celula', 'contrabaixo: pedal', 'cordas: ~almofada v55', 'bateria: ~relogio v70', 'bateria: ~passos_lentos'],
        ['clarinete: celula v85', 'contrabaixo: pedal', 'cordas: ~almofada v55', 'bateria: ~relogio v70'],
      ],
    },
    Q: {
      harmonia: 'Dm | Bbm6/Db | Dm9/A | Ebm6 | Dm | Bbm6 | Gm6 | A7b9',
      linhas: {
        cobra: 'p F4:4 | Db4:4 | D4:2 F4:2 | < Gb4:4 | mp F4:4 | Db4:4 | p D4:2 Bb3:2 | C#4:4',
        pedal: 'mp D2:1.5 D2:2.5 | Db2:1.5 Db2:2.5 | A1:1.5 A1:2.5 | Eb2:1.5 Eb2:2.5 | D2:1.5 D2:2.5 | Bb1:1.5 Bb1:2.5 | G1:1.5 G1:2.5 | A1:1.5 A1:2.5',
      },
      vestes: [
        ['clarinete: cobra v90', 'contrabaixo: pedal', 'cordas: ~almofada v55', 'bateria: ~relogio v60'],
        ['cordas: cobra', 'contrabaixo: pedal', 'acordeao: ~almofada v45', 'bateria: ~relogio v60'],
      ],
    },
    R: {
      harmonia: 'Dm | Dm | Ebmaj7/D | Ebmaj7/D | Dm | Dm | Em7b5/D | C#dim7',
      linhas: {
        elos: 'p r:2 F5:2 | r:4 | r:2 G5:2 | r:4 | r:2 A5:2 | r:4 | r:2 Bb5:2 | r:2 G5:2',
        pedal: 'mp D2:1.5 D2:2.5 | D2:4 | D2:1.5 D2:2.5 | D2:4 | D2:1.5 D2:2.5 | D2:4 | D2:1.5 D2:2.5 | C#2:4',
      },
      vestes: [
        ['vibrafone: elos', 'contrabaixo: pedal', 'cordas: ~almofada v50', 'bateria: ~passos_lentos'],
        ['violao: elos -12', 'contrabaixo: pedal', 'cordas: ~almofada v50', 'bateria: ~relogio v55'],
      ],
    },
  },
};
