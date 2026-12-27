// O mapa no meio do dia: consulta livre, sem mexer em nada.
import { h } from '../base/dom.js';
import { visaoMundo } from '../../engine/index.js';
import { painelMapa } from '../gabinete/mapa.js';
import { trocarNoLugar } from './comum.js';

export const titulo = 'Mapa dos três mares';
export const larga = true;

export function montar(ctx) {
  const visao = visaoMundo(ctx.jogo);
  const local = {};
  const caixa = h('div', {});
  const redesenhar = () => trocarNoLugar(caixa, painelMapa(ctx, visao, { local, redesenhar }));
  redesenhar();
  return { conteudo: caixa };
}
