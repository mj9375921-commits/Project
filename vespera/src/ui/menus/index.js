// Folhas sobrepostas: abrirMenu(ctx, 'pausa' | 'ajustes' | 'almanaque' | 'conquistas' | 'finais' | 'ajuda' | 'creditos' | 'mapa' | 'regras')
import { folha } from '../base/componentes.js';
import * as pausa from './pausa.js';
import * as ajustes from './ajustes.js';
import * as almanaque from './almanaque.js';
import * as conquistas from './conquistas.js';
import * as finais from './finais.js';
import * as ajuda from './ajuda.js';
import * as creditos from './creditos.js';
import * as mapa from './mundo.js';
import * as regras from './regras.js';

const MENUS = { pausa, ajustes, almanaque, conquistas, finais, ajuda, creditos, mapa, regras };

export function abrirMenu(ctx, nome) {
  const menu = MENUS[nome];
  // Dois toques seguidos no mesmo botão não empilham a mesma folha.
  if (!menu || document.querySelector(`#camada [data-t="folha-${nome}"]`)) return null;
  ctx.audio.sfx('papel');
  const limpezas = [];
  const feita = {};
  const { conteudo, rodape } = menu.montar(ctx, { fechar: () => feita.folha.fechar(), aoFechar: (fn) => limpezas.push(fn), corpo: () => feita.folha.corpo });
  feita.folha = folha({ titulo: menu.titulo, conteudo, rodape, larga: menu.larga, classe: `folha-menu folha-${nome}`, t: `folha-${nome}`, aoFechar: () => limpezas.forEach((fn) => fn()) });
  return feita.folha;
}
