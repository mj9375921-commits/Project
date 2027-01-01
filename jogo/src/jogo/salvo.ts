export interface Ajustes {
  /** De 0 a 1. */
  musica: number;
  efeitos: number;
  sensibilidade: number;
  inverteY: boolean;
  /** Tamanho da narração: 0 normal, 1 grande, 2 enorme. */
  legenda: number;
  qualidade: "auto" | "alta" | "media" | "baixa";
  menosMovimento: boolean;
  vibra: boolean;
}

export interface Salvo {
  /** Capítulo e etapa em que o jogador parou. */
  capitulo: number;
  etapa: number;
  /** Maior capítulo já liberado. */
  aberto: number;
  terminados: number[];
  coletados: string[];
  pipa: string;
  ajustes: Ajustes;
}

const CHAVE = "sopro.v1";

const novo = (): Salvo => ({
  capitulo: 1,
  etapa: 0,
  aberto: 1,
  terminados: [],
  coletados: [],
  pipa: "remendo",
  ajustes: {
    musica: 0.8,
    efeitos: 0.9,
    sensibilidade: 1,
    inverteY: false,
    legenda: 0,
    qualidade: "auto",
    menosMovimento: matchMedia("(prefers-reduced-motion: reduce)").matches,
    vibra: true,
  },
});

/** O navegador pode negar o armazenamento. O jogo segue sem salvar. */
export const carregar = (): Salvo => {
  const base = novo();
  try {
    const t = localStorage.getItem(CHAVE);
    if (!t) return base;
    const s = JSON.parse(t) as Partial<Salvo>;
    return { ...base, ...s, ajustes: { ...base.ajustes, ...s.ajustes } };
  } catch {
    return base;
  }
};

export const salvar = (s: Salvo): void => {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(s));
  } catch {
    /* segue sem salvar */
  }
};

/** Apaga o progresso e mantém os ajustes. */
export const recomecar = (s: Salvo): void => {
  const a = s.ajustes;
  Object.assign(s, novo());
  s.ajustes = a;
  salvar(s);
};
