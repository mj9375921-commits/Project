// Top 5: quem segurou a coroa de campeão mundial por mais tempo.
// Fontes: Wikipedia "List of World Chess Championships" e "World Chess Championship".
import { criarMontador, fr, Linha } from "../../erros/montador";
import duracoes from "./duracoes-voz.json";
import roteiro from "./roteiro.json";

export type Reinado = {
  rank: number; // 0 = menção honrosa
  nome: string;
  anos: number;
  periodos: [number, number][];
  selo: string; // frase curta na tela
  from: number;
  dur: number;
};

export const REINADOS: Omit<Reinado, "from" | "dur">[] = [
  { rank: 5, nome: "ANATOLY KARPOV", anos: 10, periodos: [[1975, 1985]], selo: "GANHOU SEM JOGAR" },
  { rank: 4, nome: "MIKHAIL BOTVINNIK", anos: 13, periodos: [[1948, 1957], [1958, 1960], [1961, 1963]], selo: "PERDEU 2x E VOLTOU 2x" },
  { rank: 3, nome: "GARRY KASPAROV", anos: 15, periodos: [[1985, 2000]], selo: "CAMPEÃO AOS 22" },
  { rank: 2, nome: "ALEXANDER ALEKHINE", anos: 17, periodos: [[1927, 1935], [1937, 1946]], selo: "MORREU CAMPEÃO" },
  { rank: 1, nome: "EMANUEL LASKER", anos: 27, periodos: [[1894, 1921]], selo: "RECORDE ATÉ HOJE" },
  { rank: 0, nome: "MAGNUS CARLSEN", anos: 10, periodos: [[2013, 2023]], selo: "NUNCA PERDEU UM MATCH" },
];

const montar = () => {
  const textos = Object.fromEntries(roteiro.map((r) => [r.id, r.fala]));
  const m = criarMontador(textos, duracoes as Record<string, number>, "voz/reis");

  // Abertura (o loop emenda o fim "…vai descobrir que…" com "…ficar no trono…")
  const abertura = { from: 0, dur: 0 };
  m.som("sfx/boom.wav", 0.5);
  m.fala("h1", 0.1);
  m.fala("h2", 0.25);
  abertura.dur = fr(m.agora());

  const ids = ["n5", "n4", "n3", "n2", "n1", "m1"];
  const reinados: Reinado[] = [];
  REINADOS.forEach((r, i) => {
    const from = fr(m.agora());
    if (r.rank === 1) m.som("sfx/riser.wav", 0.45, -1.2);
    m.som("sfx/whoosh.wav", 0.6);
    m.som(r.rank === 1 ? "sfx/boom.wav" : "sfx/carimbo.wav", r.rank === 1 ? 0.6 : 0.6, 0.12);
    if (r.rank === 5) m.som("sfx/bruh.wav", 0.8, (duracoes as Record<string, number>).n5 + 0.05);
    m.fala(ids[i], r.rank === 5 ? 1.0 : 0.35);
    reinados.push({ ...r, from, dur: fr(m.agora()) - from });
  });

  const final = { from: fr(m.agora()), dur: 0 };
  m.som("sfx/whoosh.wav", 0.6);
  m.fala("o1", 0.2);
  m.fala("o2", 0); // sem pausa: emenda no começo
  final.dur = fr(m.agora()) - final.from;

  const linha: Linha = { ...m.fim(), loop: true };
  return { linha, abertura, reinados, final };
};

export const REIS = montar();
