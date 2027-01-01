import { Color } from "three";

export type TipoTerreno = "areia" | "mar" | "morro" | "mata" | "cinza" | "nuvem";

/** Cor em sRGB com intensidade, convertida para luz linear. */
const cor = (hex: string, forca = 1): Color =>
  new Color(hex).multiplyScalar(forca);

export interface Tema {
  /** Arquivo do panorama de nuvens. */
  ceu: string;
  /** Azimute e altura do sol, em graus. Azimute 0 olha para +z. */
  sol: [azimute: number, altura: number];
  corSol: Color;
  corAmb: Color;
  corChao: Color;
  ceuAlto: Color;
  ceuMeio: Color;
  ceuBaixo: Color;
  halo: Color;
  nuvemLuz: Color;
  nuvemSombra: Color;
  disco: Color;
  tamanhoDisco: number;
  estrelas: number;
  nevoa: [densidade: number, altura: number, base: number, maximo: number];
  terreno: TipoTerreno;
  /** Cores do chão: clara, escura e detalhe. */
  chao: [Color, Color, Color];
  agua: { raso: Color; fundo: Color; turva: number } | null;
  morta: Color;
  exposicao: number;
  contraste: number;
  saturacao: number;
  tomSombra: Color;
  tomLuz: Color;
  brilho: number;
  raios: number;
  poeira: { cor: Color; quantidade: number; tamanho: number; sobe: number };
}

export const TEMAS = {
  lencois: {
    ceu: "lencois",
    sol: [-122, 34],
    corSol: cor("#ffeccf", 1.42),
    corAmb: cor("#8db4ee", 0.56),
    corChao: cor("#e8cba6", 0.26),
    ceuAlto: cor("#2f6fc4", 0.95),
    ceuMeio: cor("#7fb9e6", 1.0),
    ceuBaixo: cor("#dcecf0", 1.02),
    halo: cor("#ffe6bd", 0.55),
    nuvemLuz: cor("#fff3e4", 1.25),
    nuvemSombra: cor("#a4c4f0", 0.98),
    disco: cor("#fff4dc", 22),
    tamanhoDisco: 0.9993,
    estrelas: 0,
    nevoa: [0.00135, 70, 0, 0.94],
    terreno: "areia",
    chao: [cor("#f5ebdc"), cor("#ead6b8"), cor("#d2b48a")],
    agua: { raso: cor("#4fd6c4"), fundo: cor("#0f6f8c"), turva: 0.55 },
    morta: cor("#f4f1f6", 0.98),
    exposicao: 0.9,
    contraste: 1.06,
    saturacao: 1.12,
    tomSombra: cor("#eef0ff"),
    tomLuz: cor("#fffaf0"),
    brilho: 0.45,
    raios: 0.25,
    poeira: { cor: cor("#fff0d0", 1.3), quantidade: 260, tamanho: 0.05, sobe: 0.15 },
  },
} satisfies Record<string, Tema>;
