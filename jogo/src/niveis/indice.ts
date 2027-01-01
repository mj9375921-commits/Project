import type { Nivel } from "../sim/mundo";
import { TEMAS, type Tema } from "../vis/temas";
import { criarLencois } from "./lencois";

export const criarNivel = (numero: number): { nivel: Nivel; tema: Tema } => {
  switch (numero) {
    default:
      return { nivel: criarLencois(), tema: TEMAS.lencois };
  }
};
