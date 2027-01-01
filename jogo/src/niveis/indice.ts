import type { Nivel } from "../sim/mundo";
import { criarLencois } from "./lencois";
import { criarMare } from "./mare";
import { criarMata } from "./mata";
import { criarNo } from "./no";
import { criarRetalhos } from "./retalhos";
import { criarSopro } from "./sopro";

/** Capítulos na ordem da história. O sétimo é o epílogo. */
export const NIVEIS: (() => Nivel)[] = [criarLencois, criarMare, criarRetalhos, criarMata, criarNo, criarSopro];
