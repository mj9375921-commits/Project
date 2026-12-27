// Levadas: o desenho rítmico do acompanhamento, uma grade por compasso (as grades se revezam).
//   b baixo do acorde · B a quinta abaixo ou acima · o oitava do baixo · n aproximação do próximo baixo
//   1 2 3 4 vozes do acorde, do grave ao agudo · . silêncio ou deixa soar · ! depois do símbolo: acento
// `curto` corta a nota (em tempos); sem ele, soa até a mesma voz tocar de novo ou o acorde mudar.
// Na bateria: T tambor, S surdo, V varre, t toque, M madeira, C caixeta, G ganzá, F elo de ferro.
export const LEVADAS = {
  // valsa
  valsa: { passo: 0.5, grades: ['b . 234 . 23 .', 'b . 234 . 3 4', 'b . 234 . 23 .', 'b 1 2 3 4 3'] },
  valsa_dedilhada: { passo: 0.5, grades: ['b 1 2 3 4 3', 'b 2 3 4 3 2'] },
  valsa_baixo: { passo: 1, grades: ['b . .', 'b . n'] },
  valsa_cheia: { passo: 0.5, grades: ['b! . 1234 . 234 .', 'b . 1234 . 234 1'] },
  escova_valsa: { passo: 0.5, grades: ['V . t . t .', 'V . t . t t'], vol: 0.8 },
  tambor_valsa: { passo: 1, grades: ['T . .', '. . .'], vol: 0.7 },
  // morna
  morna: { passo: 0.5, grades: ['b . 123 4 B 123 . 23', 'b . 123 . B 234 3 1'] },
  morna_dedilhada: { passo: 0.5, grades: ['b 1 2 3 4 3 2 3', 'b 2 3 4 B 3 4 2'] },
  morna_baixo: { passo: 0.5, grades: ['b . . B . . b .', 'b . . . B . . n'] },
  escova_morna: { passo: 0.5, grades: ['V . t . V . t t', 'V . t . V t t .'], vol: 0.75 },
  // noite e conversa
  noite: { passo: 0.5, grades: ['b . 2 . 3 . 4 .', 'b . . 2 . 3 . .'] },
  gotas: { passo: 0.5, grades: ['b . 2 3 . 4 . .', 'b . . 3 . 2 4 .'] },
  almofada: { passo: 4, grades: ['123'], inteiro: true },
  almofada_alta: { passo: 4, grades: ['234'], inteiro: true },
  baixo_longo: { passo: 4, grades: ['b'], inteiro: true },
  // choro, em 2/4
  choro: { passo: 0.25, grades: ['b . 234 234 . 234 B 234', 'b . 234 . 234 234 n .'], curto: 0.28, baixoSolto: true },
  choro_baixo: { passo: 0.25, grades: ['b . . B b . B .', 'b . . b B . n .'] },
  ganza: { passo: 0.25, grades: ['G! G G G! G G G! G'], vol: 0.42 },
  choro_madeira: { passo: 0.25, grades: ['. . . C . . C .', 'C . . C . . . .'], vol: 0.4 },
  // tango
  tango: { passo: 0.5, grades: ['b! . . b! . . B! n'], curto: 0.45 },
  tango_acorde: { passo: 0.5, grades: ['1234! . . 234! . . 234! .', '1234! . . 234! . 234 234! .'], curto: 0.3 },
  tango_violao: { passo: 0.5, grades: ['b 2 3 b 2 3 B 4'], curto: 0.5 },
  tango_bateria: { passo: 0.5, grades: ['T! . t S . t S! t', 'T! . t S . t S! C'], vol: 0.8 },
  relogio: { passo: 1, grades: ['M C M C'], vol: 0.4 },
  // marcha torta: 4/4 e 3/4 se revezando
  marcha: { passo: 1, grades: ['. 234 . 234', '. 234 234'], curto: 0.35 },
  marcha_baixo: { passo: 1, grades: ['b . B .', 'b . n'], curto: 0.7 },
  marcha_bateria: { passo: 0.5, grades: ['T! . t . S . t t', 'T! . t . t C'], vol: 0.8 },
  marcha_madeira: { passo: 1, grades: ['M . M .', 'M . C'], vol: 0.45 },
  // desfechos
  passos_lentos: { passo: 1, grades: ['T . . .', '. . . .'], vol: 0.6 },
};
