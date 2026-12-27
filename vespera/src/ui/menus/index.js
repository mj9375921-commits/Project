// Folhas sobrepostas: abrirMenu(ctx, 'pausa' | 'ajustes' | 'almanaque' | 'conquistas' | 'finais' | 'ajuda' | 'creditos' | 'mapa' | 'regras')
import { folha } from '../base/componentes.js';
export function abrirMenu(ctx, nome) {
  return folha({ titulo: nome, conteudo: 'Em construção.' });
}
