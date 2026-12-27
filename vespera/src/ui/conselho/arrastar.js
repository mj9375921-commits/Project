// Arrastar uma carta até um delegado. Um toque sem movimento continua sendo só um toque.
const FOLGA = 10;

export function arrastarCarta(painel, { podePegar, aoPegar, aoSoltar }) {
  let pega = null; // { id, el, x, y, copia, alvo }

  const sobre = (ev) => document.elementsFromPoint(ev.clientX, ev.clientY).map((x) => x.closest?.('[data-t^="delegado-"]')).find(Boolean) ?? null;
  const marcar = (alvo) => {
    if (pega.alvo === alvo) return;
    pega.alvo?.classList.remove('mira');
    alvo?.classList.add('mira');
    pega.alvo = alvo;
  };

  function descer(ev) {
    const el = ev.target.closest('[data-t^="carta-"]');
    if (!el || ev.button || pega) return;
    const id = el.dataset.t.slice(6);
    if (podePegar(id)) pega = { id, el, dedo: ev.pointerId, x: ev.clientX, y: ev.clientY, copia: null, alvo: null };
  }
  function mover(ev) {
    if (!pega || ev.pointerId !== pega.dedo) return;
    const dx = ev.clientX - pega.x;
    const dy = ev.clientY - pega.y;
    if (!pega.copia) {
      if (Math.hypot(dx, dy) < FOLGA) return;
      const caixa = pega.el.getBoundingClientRect();
      pega.copia = pega.el.cloneNode(true);
      delete pega.copia.dataset.t;
      pega.copia.classList.add('voando');
      pega.copia.setAttribute('aria-hidden', 'true');
      Object.assign(pega.copia.style, { left: `${caixa.left}px`, top: `${caixa.top}px`, width: `${caixa.width}px`, height: `${caixa.height}px` });
      document.body.append(pega.copia);
      aoPegar(pega.id);
    }
    pega.copia.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-8, Math.min(8, dx / 14))}deg) scale(.86)`;
    marcar(sobre(ev));
  }
  function terminar(ev, soltou) {
    if (!pega || ev.pointerId !== pega.dedo) return;
    const { id, copia } = pega;
    const alvo = soltou && copia ? sobre(ev) : null;
    if (copia) {
      marcar(null);
      copia.remove();
      // O clique que o navegador manda depois de soltar não pode escolher a carta de novo.
      const engolir = (c) => { c.stopPropagation(); c.preventDefault(); };
      addEventListener('click', engolir, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', engolir, true), 0);
    }
    pega = null;
    if (copia) aoSoltar(id, alvo?.dataset.t.slice(9) ?? null);
  }
  const subir = (ev) => terminar(ev, true);
  const cancelar = (ev) => terminar(ev, false);

  painel.addEventListener('pointerdown', descer);
  addEventListener('pointermove', mover);
  addEventListener('pointerup', subir);
  addEventListener('pointercancel', cancelar);
  return () => {
    pega?.copia?.remove();
    pega = null;
    removeEventListener('pointermove', mover);
    removeEventListener('pointerup', subir);
    removeEventListener('pointercancel', cancelar);
  };
}
