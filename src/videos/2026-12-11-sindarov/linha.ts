// Short notícia: "O campeão mais jovem da história perdeu a coroa" (Mundial 2026), com loop.
// Fontes: ESPN e Wikipedia (World Chess Championship 2026); FIDE (partida 12, aniversário).
import { criarMontador, fr, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import roteiro from "./roteiro.json";

export type Bloco = { id: string; from: number; dur: number };

const montar = () => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>, "voz/sindarov");
  const blocos: Bloco[] = [];
  const bloco = (id: string, depois: number, sons: () => void = () => {}) => {
    const from = fr(m.agora());
    sons();
    m.fala(id, depois);
    blocos.push({ id, from, dur: fr(m.agora()) - from });
  };
  bloco("h1", 0.3, () => m.som("sfx/boom.wav", 0.5));
  bloco("c1", 0.3, () => m.som("sfx/whoosh.wav", 0.6));
  bloco("c2", 0.4, () => m.som("sfx/carimbo.wav", 0.6, 0.3));
  bloco("c3", 0.5, () => m.som("sfx/riser.wav", 0.4, 0.5));
  bloco("c4", 0.8, () => {
    m.som("sfx/boom.wav", 0.55, 0.1);
    m.som("sfx/fahhh.wav", 0.55, 0.25);
  });
  bloco("o1", 0); // sem pausa: emenda no começo
  const linha: Linha = { ...m.fim(), loop: true };
  return { linha, blocos };
};

export const SINDAROV = montar();
