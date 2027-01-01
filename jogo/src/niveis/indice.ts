import type { Nivel } from "../sim/mundo";
import { criarLencois } from "./lencois";
import { criarMare } from "./mare";

/** Capítulos na ordem da história. O sétimo é o epílogo. */
export const NIVEIS: (() => Nivel)[] = [criarLencois, criarMare];
