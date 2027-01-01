import { expect, test } from "vitest";
import { TRECHOS, type Trecho } from "../src/audio/partitura";

const todos: [string, Trecho][] = Object.entries(TRECHOS);

/** Alcance em que cada instrumento gravado ainda soa natural. */
const ALCANCE: Record<string, [number, number]> = {
  violao: [36, 81],
  flauta: [57, 93],
  violoncelo: [34, 74],
  harpa: [38, 93],
  baixo: [26, 54],
  harmonio: [36, 79],
  violino: [54, 88],
  clarinete: [50, 82],
};

test.each(todos)("%s cabe no trecho e nos instrumentos", (_, t) => {
  const total = t.acordes.length * t.tempos;
  for (const p of t.partes) {
    expect(p.notas.length).toBeGreaterThan(0);
    for (const n of p.notas) {
      expect(n.t).toBeGreaterThanOrEqual(0);
      expect(n.t).toBeLessThan(total);
      const a = ALCANCE[p.inst];
      if (a) {
        expect(n.m, `${p.inst} no tempo ${n.t}`).toBeGreaterThanOrEqual(a[0]);
        expect(n.m, `${p.inst} no tempo ${n.t}`).toBeLessThanOrEqual(a[1]);
      }
    }
  }
});

test.each(todos)("%s não choca melodia com acorde", (nome, t) => {
  // Nota longa um semitom acima de uma nota do acorde soa errada, a não ser que
  // desça logo para essa nota: é o suspiro do tema em tom menor.
  const erros: string[] = [];
  for (const p of t.partes) {
    for (const [i, n] of p.notas.entries()) {
      if (p.notas[i + 1]?.m === n.m - 1) continue;
      if (n.d < 1 || ["zabumba", "triangulo", "ganza", "surdo"].includes(p.inst)) continue;
      const c = t.acordes[Math.floor(n.t / t.tempos)];
      const classes = new Set(c.map((m) => m % 12));
      const k = ((n.m % 12) + 12) % 12;
      if (!classes.has(k) && classes.has((k + 11) % 12)) {
        erros.push(`${p.inst} compasso ${Math.floor(n.t / t.tempos) + 1} nota ${n.m}`);
      }
    }
  }
  expect(erros, nome).toEqual([]);
});
