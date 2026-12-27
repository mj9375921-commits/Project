// Conversa. Leito para diálogo: grave e médio, pouca nota, nada que dispute atenção com a leitura.
export const CONVERSA = {
  tom: 'Fá maior e Ré menor', compasso: 4, andamento: 72, rubato: 0.02, volume: 2.02, retoma: true,
  laco: ['X', 'Y', 'X', 'Z'],
  secoes: {
    X: {
      harmonia: 'Fmaj7 | Dm9 | Bbmaj7 | C7sus4 | Am7 | Dm9 | Gm9 | C9',
      linhas: { gotas: 'pp r:1 C5:3 | r:1 A4:3 | r:1 D5:1 A4:2 | r:1 G4:3 | r:1 E4:3 | r:1 F4:1 A4:2 | r:1 Bb4:3 | r:2 E4:2' },
      vestes: [
        ['vibrafone: gotas', 'violao: ~gotas', 'contrabaixo: ~baixo_longo v75'],
        ['violao: ~gotas', 'cordas: ~almofada v45', 'contrabaixo: ~baixo_longo v75'],
        ['vibrafone: gotas', 'violao: ~morna_dedilhada v70', 'cordas: ~almofada v35'],
      ],
    },
    Y: {
      harmonia: 'Dm9 | Dm9/C | Bbmaj7 | Bbmaj7 | Gm9 | Am7 | Bbmaj7 | C7sus4',
      linhas: { eco: 'pp r:4 | r:3 D4:1 | Bb4:2 A4:2 | F4:4 | r:3 E4:1 | C5:2 G4:2 | D5:2 A4:2 | G4:3' },
      vestes: [
        ['vibrafone: eco', 'violao: ~gotas', 'cordas: ~almofada v40', 'contrabaixo: ~baixo_longo v75'],
        ['clarinete: eco v75', 'violao: ~gotas', 'contrabaixo: ~baixo_longo v75'],
      ],
    },
    Z: {
      harmonia: 'Bbmaj7 | Bbm6 | Am7 | D7b9 | Gm9 | C9 | Fmaj7 | Fmaj7',
      linhas: { eco: 'pp r:1 D4:3 | r:1 Db4:3 | r:1 C4:3 | r:1 F#4:3 | r:1 F4:1 Bb4:2 | r:1 G4:3 | r:1 A4:3 | r:4' },
      vestes: [
        ['vibrafone: eco', 'violao: ~gotas', 'cordas: ~almofada v40', 'contrabaixo: ~baixo_longo v75'],
        ['violao: ~gotas', 'acordeao: ~almofada v38', 'contrabaixo: ~baixo_longo v75'],
      ],
    },
  },
};
