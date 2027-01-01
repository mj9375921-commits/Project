import type { Comandos } from "../jogo/entrada";
import { ICONES } from "./icones";

const RAIO = 56;

/** Alavanca que nasce onde o dedo encosta, câmera de arrastar e três botões. */
export const criarToque = (raiz: HTMLElement, c: Comandos): void => {
  raiz.innerHTML = `
<div class="zona zona-andar"><div class="alavanca" hidden><i></i></div></div>
<div class="zona zona-olhar"></div>
<div class="botoes-toque">
  <button type="button" class="redondo assobiar" data-a="assobiar" aria-label="Assobiar">${ICONES.assobiar}</button>
  <button type="button" class="redondo escorregar" data-a="escorregar" aria-label="Escorregar ou mergulhar">${ICONES.escorregar}</button>
  <button type="button" class="redondo pular" data-a="pular" aria-label="Pular ou planar">${ICONES.pular}</button>
</div>`;
  const andar = raiz.querySelector<HTMLElement>(".zona-andar")!;
  const base = raiz.querySelector<HTMLElement>(".alavanca")!;
  const pino = base.querySelector<HTMLElement>("i")!;
  let dedo = -1;
  let ox = 0;
  let oy = 0;
  const mexer = (e: PointerEvent) => {
    let dx = e.clientX - ox;
    let dy = e.clientY - oy;
    const l = Math.hypot(dx, dy);
    if (l > RAIO) {
      // A base segue o dedo que passou do limite.
      ox += (dx / l) * (l - RAIO);
      oy += (dy / l) * (l - RAIO);
      dx *= RAIO / l;
      dy *= RAIO / l;
      base.style.translate = `${ox}px ${oy}px`;
    }
    pino.style.translate = `${dx}px ${dy}px`;
    const k = Math.min(1, Math.max(0, Math.hypot(dx, dy) / RAIO - 0.12) / 0.7);
    const g = Math.hypot(dx, dy) || 1;
    c.mover((dx / g) * k, (-dy / g) * k);
  };
  const largar = (e: PointerEvent) => {
    if (e.pointerId !== dedo) return;
    dedo = -1;
    base.hidden = true;
    c.mover(0, 0);
  };
  andar.addEventListener("pointerdown", (e) => {
    if (dedo !== -1) return;
    dedo = e.pointerId;
    andar.setPointerCapture(dedo);
    ox = e.clientX;
    oy = e.clientY;
    base.hidden = false;
    base.style.translate = `${ox}px ${oy}px`;
    mexer(e);
  });
  andar.addEventListener("pointermove", (e) => {
    if (e.pointerId === dedo) mexer(e);
  });
  andar.addEventListener("pointerup", largar);
  andar.addEventListener("pointercancel", largar);

  const olhar = raiz.querySelector<HTMLElement>(".zona-olhar")!;
  let olho = -1;
  let ax = 0;
  let ay = 0;
  olhar.addEventListener("pointerdown", (e) => {
    if (olho !== -1) return;
    olho = e.pointerId;
    olhar.setPointerCapture(olho);
    ax = e.clientX;
    ay = e.clientY;
  });
  olhar.addEventListener("pointermove", (e) => {
    if (e.pointerId !== olho) return;
    c.arrastar(e.clientX - ax, e.clientY - ay);
    ax = e.clientX;
    ay = e.clientY;
  });
  const fim = (e: PointerEvent) => {
    if (e.pointerId === olho) olho = -1;
  };
  olhar.addEventListener("pointerup", fim);
  olhar.addEventListener("pointercancel", fim);

  for (const b of raiz.querySelectorAll<HTMLButtonElement>("button[data-a]")) {
    const a = b.dataset.a as "pular" | "escorregar" | "assobiar";
    const solta = () => {
      b.classList.remove("apertado");
      c.apertar(a, false);
    };
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      b.classList.add("apertado");
      c.apertar(a, true);
    });
    b.addEventListener("pointerup", solta);
    b.addEventListener("pointercancel", solta);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  }
};
