import { Mundo, type Evento, type Nivel } from "../src/sim/mundo";
import { Robo } from "../src/sim/robo";

export const criarMundo = (nivel: Nivel, etapa = 0, bonus = 0): Mundo => {
  const m = new Mundo(nivel);
  for (const _ of m.terreno.gerar());
  m.montar(etapa, new Set(), bonus);
  return m;
};

export interface Relato {
  terminou: boolean;
  tempo: number;
  velMax: number;
  puxoes: number;
  eventos: Record<string, number>;
  etapas: { indice: number; t: number }[];
  linhas: string[];
}

/** Joga o capítulo com o robô, em tempo simulado. */
export const jogar = (
  m: Mundo,
  limite: number,
  aCada?: { s: number; faz: (m: Mundo) => string },
): Relato => {
  const robo = new Robo(m);
  const dt = 1 / 60;
  const r: Relato = {
    terminou: false,
    tempo: 0,
    velMax: 0,
    puxoes: 0,
    eventos: {},
    etapas: [],
    linhas: [],
  };
  let prox = 0;
  while (r.tempo < limite && !m.terminou) {
    m.passo(dt, robo.passo(dt));
    r.tempo += dt;
    r.velMax = Math.max(r.velMax, m.jogador.vel.length());
    const lote: Evento[] = m.eventos;
    m.eventos = [];
    for (const e of lote) {
      r.eventos[e.tipo] = (r.eventos[e.tipo] ?? 0) + 1;
      if (e.tipo === "etapa") r.etapas.push({ indice: e.indice, t: r.tempo });
      if (e.tipo === "puxao") r.puxoes++;
    }
    const p = m.jogador.pos;
    if (![p.x, p.y, p.z, m.jogador.vel.y].every(Number.isFinite)) {
      throw new Error(`Posição inválida aos ${r.tempo.toFixed(2)} s`);
    }
    if (aCada && r.tempo >= prox) {
      prox += aCada.s;
      r.linhas.push(aCada.faz(m));
    }
  }
  r.terminou = m.terminou;
  return r;
};
