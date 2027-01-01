import type { Dica } from "../sim/mundo";
import type { Meio } from "../jogo/entrada";

/** Entre chaves: tecla, botão do controle ou desenho do botão na tela. */
export const DICAS: Record<Dica, Record<Meio, string>> = {
  mover: {
    teclado: "{W}{A}{S}{D} para andar",
    toque: "Arraste do lado esquerdo para andar",
    controle: "Alavanca esquerda para andar",
  },
  camera: {
    teclado: "Mexa o mouse para olhar em volta",
    toque: "Arraste do lado direito para olhar em volta",
    controle: "Alavanca direita para olhar em volta",
  },
  pular: {
    teclado: "{Espaço} pula",
    toque: "{pular} pula",
    controle: "{A} pula",
  },
  escorregar: {
    teclado: "Segure {Shift} na descida para escorregar",
    toque: "Segure {escorregar} na descida para escorregar",
    controle: "Segure {RT} na descida para escorregar",
  },
  planar: {
    teclado: "No ar, segure {Espaço} para planar",
    toque: "No ar, segure {pular} para planar",
    controle: "No ar, segure {A} para planar",
  },
  rajada: {
    teclado: "No ar, aperte {Espaço} de novo. Cada fita vale uma rajada.",
    toque: "No ar, toque em {pular} de novo. Cada fita vale uma rajada.",
    controle: "No ar, aperte {A} de novo. Cada fita vale uma rajada.",
  },
  mergulhar: {
    teclado: "No ar, segure {Shift} para mergulhar e ganhar velocidade",
    toque: "No ar, segure {escorregar} para mergulhar e ganhar velocidade",
    controle: "No ar, segure {RT} para mergulhar e ganhar velocidade",
  },
  assobiar: {
    teclado: "{E} assobia",
    toque: "{assobiar} assobia",
    controle: "{Y} assobia",
  },
  no: {
    teclado: "Pegue uma ponta vermelha e corra para longe do nó",
    toque: "Pegue uma ponta vermelha e corra para longe do nó",
    controle: "Pegue uma ponta vermelha e corra para longe do nó",
  },
  raia: {
    teclado: "Incline com {A}{D}. {Espaço} salta da arraia.",
    toque: "Incline com a alavanca. {pular} salta da arraia.",
    controle: "Incline com a alavanca. {A} salta da arraia.",
  },
  puxar: {
    teclado: "Segure {Espaço} para puxar",
    toque: "Segure {pular} para puxar",
    controle: "Segure {A} para puxar",
  },
  segurar: {
    teclado: "Segure {Espaço}",
    toque: "Segure {pular}",
    controle: "Segure {A}",
  },
};

export const CAPITULOS = [
  { numero: 1, nome: "Lençóis" },
  { numero: 2, nome: "Maré" },
  { numero: 3, nome: "Retalhos" },
  { numero: 4, nome: "Mata" },
  { numero: 5, nome: "Nó" },
  { numero: 6, nome: "Sopro" },
] as const;
