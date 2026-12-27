import { h } from '../base/dom.js';
import { avisoDaFolha, custoVela, linhaAcao, motivoComum } from './pecas.js';

export const titulo = 'A rua';
const ICONE = { festa: 'musica', sussurro: 'som', hora_extra: 'hora' };
const SOM = { festa: 'sucesso', sussurro: 'suspense', hora_extra: 'moedas' };

export function desenhar(ctx, p, { fazer }) {
  const geral = motivoComum(p.rua);
  return [
    h('p', { classe: 'gab-intro' }, 'Lá embaixo a cidade ainda está acordada. É gente sua.'), geral && avisoDaFolha(geral),
    p.rua.map((r) => linhaAcao({ ...r, motivo: geral ? '' : r.motivo, icone: ICONE[r.id], t: `rua-${r.id}`, custo: custoVela(), aoTocar: () => fazer({ tipo: 'rua', id: r.id }, { som: SOM[r.id] }) })),
  ];
}
