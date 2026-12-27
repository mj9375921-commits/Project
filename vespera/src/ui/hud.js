import { h, limpar } from './base/dom.js';
export function criarHud() {
  const el = h('header', { classe: 'hud', estilo: { padding: '12px', background: 'rgb(36 18 43 / .8)' } });
  return {
    el,
    atualizar(e) { limpar(el, `Dia ${e.dia} · ${e.tesouro} florins · Povo ${Math.round(e.povo)} · Tensão ${Math.round(e.tensao)} · tal ${Math.round(e.rel.tal)} bor ${Math.round(e.rel.bor)} mer ${Math.round(e.rel.mer)}`); },
    mudar() {},
    mostrar(sim) { el.hidden = !sim; },
  };
}
