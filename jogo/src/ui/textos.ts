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
  montar: {
    teclado: "Suba na arraia",
    toque: "Suba na arraia",
    controle: "Suba na arraia",
  },
  raia: {
    teclado: "{A}{D} inclina a arraia, {W}{S} desce e sobe",
    toque: "Arraste do lado esquerdo para inclinar a arraia",
    controle: "Alavanca esquerda para inclinar a arraia",
  },
  pontas: {
    teclado: "Incline a arraia até as pontas vermelhas",
    toque: "Incline a arraia até as pontas vermelhas",
    controle: "Incline a arraia até as pontas vermelhas",
  },
  afastar: {
    teclado: "O assobio {E} espanta pipa com cerol",
    toque: "O assobio {assobiar} espanta pipa com cerol",
    controle: "O assobio {Y} espanta pipa com cerol",
  },
  enrolar: {
    teclado: "Dê voltas na máquina: a pipa vem atrás e se enrola",
    toque: "Dê voltas na máquina: a pipa vem atrás e se enrola",
    controle: "Dê voltas na máquina: a pipa vem atrás e se enrola",
  },
  puxar: {
    teclado: "Corra para longe e puxe a linha",
    toque: "Corra para longe e puxe a linha",
    controle: "Corra para longe e puxe a linha",
  },
  acender: {
    teclado: "O assobio {E} acende a mata",
    toque: "O assobio {assobiar} acende a mata",
    controle: "O assobio {Y} acende a mata",
  },
  orelhas: {
    teclado: "Com a luz do assobio {E} o tronco ganha degraus",
    toque: "Com a luz do assobio {assobiar} o tronco ganha degraus",
    controle: "Com a luz do assobio {Y} o tronco ganha degraus",
  },
  afrouxar: {
    teclado: "Fique perto do nó, sem puxar, e assobie {E}",
    toque: "Fique perto do nó, sem puxar, e assobie {assobiar}",
    controle: "Fique perto do nó, sem puxar, e assobie {Y}",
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
