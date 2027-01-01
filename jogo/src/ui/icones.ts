/** Desenhos de traço único, como bordado. Herdam a cor do texto. */
const svg = (d: string, extra = ""): string =>
  `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d}${extra}</svg>`;

export const ICONES = {
  pular: svg(
    '<path d="M24 5 37 19 24 35 11 19Z"/><path d="M24 5v30M11 19h26"/><path d="M24 35c3 3-4 5 0 8"/>',
  ),
  escorregar: svg('<path d="M4 15c9 0 13 4 18 11s11 12 22 12"/><path d="M15 9c5 1 9 4 12 9M33 27l6 1-1-6"/>'),
  assobiar: svg('<path d="M8 24h9c4 0 6-3 6-6s-3-5-6-4"/><path d="M8 31h20c4 0 7 3 6 7s-7 4-8 0"/><path d="M29 24h8c4 0 6-3 5-7s-7-4-8 0"/>'),
  pausa: svg('<path d="M17 12v24M31 12v24"/>'),
  voltar: svg('<path d="M28 11 15 24l13 13"/>'),
  cadeado: svg('<path d="M14 22h20v17H14zM18 22v-5a6 6 0 0 1 12 0v5"/>'),
  certo: svg('<path d="M11 25l9 9 17-20"/>'),
  arraste: svg('<circle cx="24" cy="24" r="15"/><path d="M24 15v18M15 24h18"/>'),
} as const;

/** O título do jogo: a palavra inteira é uma linha só. */
export const TITULO = `<svg class="titulo-linha" viewBox="-60 10 720 240" role="img" aria-label="Sopro">
<path pathLength="1" d="M-58 176C-20 172 34 150 64 92C67 85 73 82 74 90C76 108 104 112 102 134C100 155 68 160 52 145C72 164 112 158 130 128C140 104 156 80 180 84C150 78 130 98 132 122C134 146 158 156 176 149C196 141 206 120 198 100C194 89 184 83 176 86C182 104 210 106 232 88C240 82 248 80 249 88C251 130 244 190 237 236C244 190 250 134 264 106C274 84 302 78 310 100C318 126 298 152 274 151C264 151 256 147 252 140C268 158 316 152 338 116C344 104 348 90 352 82C356 94 372 97 387 91C378 108 371 126 375 138C380 153 404 150 420 128C430 104 446 80 470 84C440 78 420 98 422 122C424 146 448 156 466 149C486 141 496 120 488 100C484 89 474 83 466 86C474 106 506 106 532 84C566 54 590 44 622 42"/>
<g class="titulo-pipa"><path d="M634 14l16 22-22 26-14-24z"/><path d="M634 14l-6 48M614 38l36-2"/></g>
</svg>`;
