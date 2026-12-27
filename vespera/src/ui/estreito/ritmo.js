// O compasso de uma tela: esperas e animações que podem ser puladas com um toque e que morrem junto com a tela.
import { movimentoReduzido } from '../base/dom.js';

export function criarRitmo() {
  let pulado = false;
  let morto = false;
  const esperas = new Set();
  const animacoes = new Set();

  const soltar = (e) => { clearTimeout(e.relogio); esperas.delete(e); if (!morto) e.pronto(); };

  return {
    /** Espera que o toque encurta. Depois de `largar`, nunca mais resolve: nada age sobre tela morta. */
    esperar(ms) {
      return new Promise((pronto) => {
        if (morto) return;
        if (pulado) { pronto(); return; }
        const e = { pronto };
        e.relogio = setTimeout(() => soltar(e), ms);
        esperas.add(e);
      });
    },
    /** Espera algo de fora (cena, tutorial). Se a tela morrer no meio, a continuação não roda. */
    junto: (promessa) => new Promise((pronto) => { Promise.resolve(promessa).then((v) => { if (!morto) pronto(v); }); }),
    /** Enfeite: nunca comanda a sequência. Com menos movimento, só o esmaecer sobrevive. */
    animar(el, quadros, opcoes) {
      if (morto) return;
      const calmo = movimentoReduzido();
      if (calmo && !quadros.some((q) => 'opacity' in q)) return;
      const a = calmo
        ? el.animate([{ opacity: quadros[0].opacity ?? 1 }, { opacity: quadros.at(-1).opacity ?? 1 }], { fill: opcoes.fill, duration: Math.min(80, opcoes.duration) })
        : el.animate(quadros, opcoes);
      animacoes.add(a);
      a.onfinish = () => animacoes.delete(a);
      if (pulado) a.finish();
    },
    comecar() { pulado = false; },
    pular() {
      pulado = true;
      [...animacoes].forEach((a) => a.finish());
      [...esperas].forEach(soltar);
    },
    largar() {
      morto = true;
      esperas.forEach((e) => clearTimeout(e.relogio));
      esperas.clear();
    },
  };
}
