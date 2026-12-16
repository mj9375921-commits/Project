// Short "Quanto vale cada peça?" (formato iniciante), com loop.
import { criarMontador, fr, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import roteiro from "./roteiro.json";

export type Bloco = { id: string; from: number; dur: number };

const montar = () => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>, "voz/valores");
  const blocos: Bloco[] = [];
  const bloco = (id: string, depois: number, sons: () => void = () => {}) => {
    const from = fr(m.agora());
    sons();
    m.fala(id, depois);
    blocos.push({ id, from, dur: fr(m.agora()) - from });
  };
  bloco("h1", 0.35, () => m.som("sfx/boom.wav", 0.5));
  bloco("c1", 0.35, () => m.som("sfx/peca.wav", 0.8));
  bloco("c2", 0.35, () => m.som("sfx/peca.wav", 0.8));
  bloco("c3", 0.35, () => m.som("sfx/peca.wav", 0.8));
  bloco("c4", 0.5, () => {
    m.som("sfx/peca.wav", 0.8);
    m.som("sfx/riser.wav", 0.35, 0.3);
  });
  bloco("c5", 0.5, () => m.som("sfx/carimbo.wav", 0.6));
  bloco("o1", 0, () => m.som("sfx/fahhh.wav", 0.5, 0.2)); // sem pausa: emenda no começo
  const linha: Linha = { ...m.fim(), loop: true };
  return { linha, blocos };
};

export const VALORES = montar();
