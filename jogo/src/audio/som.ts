import type { Evento, Mundo } from "../sim/mundo";

export class Som {
  volumes(_: number, __: number): void {}
  iniciar(): void {}
  pausar(_: boolean): void {}
  tocar(_: string): void {}
  evento(_: Evento, __: Mundo): void {}
  quadro(_: number, __: Mundo): void {}
  capitulo(_: number): void {}
}
