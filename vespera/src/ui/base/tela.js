import { movimentoReduzido } from './dom.js';

/**
 * Palco: mostra uma tela por vez dentro de `raiz`.
 * Um módulo de tela exporta montar(ctx, dados) → { el, atualizar?(dados), aoEntrar?(), destruir?() }.
 * Se a próxima tela é a mesma e sabe se atualizar, ela é reaproveitada.
 */
export function criarPalco(raiz, ctx) {
  let atual = null;

  function mostrar(nome, modulo, dados) {
    if (atual?.nome === nome && atual.tela.atualizar) {
      atual.tela.atualizar(dados);
      return atual.tela;
    }
    const velha = atual;
    const tela = modulo.montar(ctx, dados);
    tela.el.classList.add('tela');
    tela.el.dataset.tela = nome;
    if (!tela.el.hasAttribute('tabindex')) tela.el.tabIndex = -1;
    if (velha) retirar(velha.tela); else raiz.replaceChildren();
    raiz.append(tela.el);
    atual = { nome, tela };
    (tela.el.querySelector('[data-foco]') ?? tela.el).focus({ preventScroll: true });
    tela.aoEntrar?.();
    return tela;
  }

  function retirar(tela) {
    try { tela.destruir?.(); } finally {
      tela.el.inert = true;
      tela.el.classList.add('sai');
      setTimeout(() => tela.el.remove(), movimentoReduzido() ? 90 : 150);
    }
  }

  return { mostrar, get nome() { return atual?.nome ?? null; }, get tela() { return atual?.tela ?? null; } };
}
