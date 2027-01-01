import { Color } from "three";

export type TipoTerreno = "areia" | "mar" | "morro" | "mata" | "cinza" | "nuvem";

/** Cor em sRGB com intensidade, convertida para luz linear. */
const cor = (hex: string, forca = 1): Color =>
  new Color(hex).multiplyScalar(forca);

/** Cores da luz e do céu. */
export interface Luz {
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
}

export interface Tema extends Luz {
  /** Arquivo do panorama de nuvens. */
  ceu: string;
  /** Azimute e altura do sol, em graus. Azimute 0 olha para +z. */
  sol: [azimute: number, altura: number];
  tamanhoDisco: number;
  estrelas: number;
  nevoa: [densidade: number, altura: number, base: number, maximo: number];
  terreno: TipoTerreno;
  /** Cores do chão: clara, escura e detalhe. */
  chao: [Color, Color, Color];
  agua: { raso: Color; fundo: Color; turva: number } | null;
  /** Mar sólido: cor da crista acesa e do fundo. */
  mar?: { raso: Color; fundo: Color };
  /** Luz de depois que `sinais.depois` liga, como a noite que cai no farol. */
  depois?: Luz & { estrelas: number; nevoa?: number };
  /** Quanto de cor e movimento existe antes de o vento voltar. */
  vida: number;
  morta: Color;
  /** Cor que sobra sem vento, e 1 se Tiê nunca perde a dela. */
  resto?: [cor: number, tie: number];
  exposicao: number;
  contraste: number;
  saturacao: number;
  tomSombra: Color;
  tomLuz: Color;
  brilho: number;
  raios: number;
  /** `pisca` 0 é pó, 1 é vaga-lume. */
  poeira: {
    cor: Color;
    quantidade: number;
    tamanho: number;
    sobe: number;
    pisca: number;
  };
  /** Cores do emaranhado: fio principal e fios de trás. */
  no: [string, string];
  /** Cor do pó que Tiê levanta. */
  po: Color;
  /** 0 marca funda como na areia, 1 marca clara como espuma. */
  rastroClaro: number;
}

export const TEMAS: Record<string, Tema> = {
  lencois: {
    ceu: "lencois",
    sol: [-122, 34],
    corSol: cor("#ffe9c8", 1.3),
    corAmb: cor("#8db4ee", 0.6),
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
    chao: [cor("#ecdfc9"), cor("#dcc39d"), cor("#b9946a")],
    agua: { raso: cor("#4fd6c4"), fundo: cor("#0f6f8c"), turva: 0.55 },
    vida: 0.45,
    morta: cor("#f4f1f6", 0.98),
    exposicao: 0.86,
    contraste: 1.06,
    saturacao: 1.12,
    tomSombra: cor("#eef0ff"),
    tomLuz: cor("#fffaf0"),
    brilho: 0.45,
    raios: 0.25,
    poeira: { cor: cor("#fff0d0", 1.3), quantidade: 260, tamanho: 0.03, sobe: 0.15, pisca: 0 },
    no: ["#c9242f", "#3b2530"],
    po: cor("#f3e4cb"),
    rastroClaro: 0,
  },
  mare: {
    ceu: "mare",
    sol: [157, 7],
    corSol: cor("#ffa76b", 1.5),
    corAmb: cor("#9a93d8", 0.62),
    corChao: cor("#5b7f9a", 0.3),
    ceuAlto: cor("#4b5db0", 0.8),
    ceuMeio: cor("#b98ac0", 0.86),
    ceuBaixo: cor("#ffc39a", 1.02),
    halo: cor("#ff9a58", 0.95),
    nuvemLuz: cor("#ffcaa2", 1.25),
    nuvemSombra: cor("#a583b8", 0.92),
    disco: cor("#ffd9a0", 20),
    tamanhoDisco: 0.9989,
    estrelas: 0,
    nevoa: [0.00155, 60, 0, 0.94],
    terreno: "mar",
    chao: [cor("#e9cfb0"), cor("#d3a985"), cor("#a87b62")],
    agua: null,
    mar: { raso: cor("#35cdb4", 0.9), fundo: cor("#12507a", 0.9) },
    depois: {
      corSol: cor("#8fa4ff", 0.34),
      corAmb: cor("#4a5fc0", 0.42),
      corChao: cor("#25406a", 0.2),
      ceuAlto: cor("#0d1740", 0.55),
      ceuMeio: cor("#2c3a86", 0.5),
      ceuBaixo: cor("#8a5f9c", 0.6),
      halo: cor("#d9698a", 0.5),
      nuvemLuz: cor("#a679b4", 0.6),
      nuvemSombra: cor("#3a3f7c", 0.5),
      disco: cor("#ff9a70", 0.6),
      estrelas: 0.8,
    },
    vida: 0.6,
    morta: cor("#e9e4f4", 0.95),
    exposicao: 0.92,
    contraste: 1.06,
    saturacao: 1.12,
    tomSombra: cor("#eceaff"),
    tomLuz: cor("#fff6ec"),
    brilho: 0.6,
    raios: 0.4,
    poeira: { cor: cor("#ffd9b0", 1.2), quantidade: 200, tamanho: 0.028, sobe: 0.1, pisca: 0 },
    no: ["#c9242f", "#2f2a44"],
    po: cor("#eef8ff"),
    rastroClaro: 1,
  },
  retalhos: {
    ceu: "retalhos",
    sol: [32, 8],
    corSol: cor("#ff9d6e", 1.05),
    corAmb: cor("#7088e0", 0.6),
    corChao: cor("#6d5378", 0.34),
    ceuAlto: cor("#1a2f7c", 0.72),
    ceuMeio: cor("#4f73c8", 0.76),
    ceuBaixo: cor("#eda48e", 0.84),
    halo: cor("#ff8a5c", 0.85),
    nuvemLuz: cor("#ffb09c", 1.05),
    nuvemSombra: cor("#5f68b8", 0.72),
    disco: cor("#ffd09c", 14),
    tamanhoDisco: 0.9989,
    estrelas: 0.2,
    nevoa: [0.0013, 110, 0, 0.93],
    terreno: "morro",
    chao: [cor("#e4cba8"), cor("#cfa57c"), cor("#a87b5a")],
    agua: { raso: cor("#3f9fb4", 0.85), fundo: cor("#123e70", 0.85), turva: 0.55 },
    depois: {
      corSol: cor("#9db2ff", 0.3),
      corAmb: cor("#4459b4", 0.42),
      corChao: cor("#7a4a3a", 0.26),
      ceuAlto: cor("#070d2c", 0.6),
      ceuMeio: cor("#18265e", 0.55),
      ceuBaixo: cor("#4a4a8c", 0.55),
      halo: cor("#7d5a92", 0.4),
      nuvemLuz: cor("#7f76b4", 0.5),
      nuvemSombra: cor("#252b62", 0.45),
      disco: cor("#ffb070", 0),
      estrelas: 1,
    },
    vida: 0.34,
    morta: cor("#d9dcf2", 0.9),
    exposicao: 1,
    contraste: 1.08,
    saturacao: 1.14,
    tomSombra: cor("#e8eaff"),
    tomLuz: cor("#fff4e6"),
    brilho: 0.75,
    raios: 0.3,
    poeira: { cor: cor("#ffcf9a", 1.1), quantidade: 180, tamanho: 0.026, sobe: 0.18, pisca: 0.3 },
    no: ["#c9242f", "#17161f"],
    po: cor("#d8b694"),
    rastroClaro: 0,
  },
  mata: {
    ceu: "mata",
    sol: [206, 46],
    corSol: cor("#b4dcff", 0.86),
    corAmb: cor("#4f9fc0", 0.72),
    corChao: cor("#3a7f78", 0.5),
    ceuAlto: cor("#06122c", 0.62),
    ceuMeio: cor("#123a55", 0.62),
    ceuBaixo: cor("#2a6f74", 0.6),
    halo: cor("#8fe0e0", 0.28),
    nuvemLuz: cor("#8fc4d8", 0.42),
    nuvemSombra: cor("#1f4460", 0.42),
    disco: cor("#eaf6ff", 5),
    tamanhoDisco: 0.99962,
    estrelas: 1,
    nevoa: [0.0052, 46, 0, 0.95],
    terreno: "mata",
    chao: [cor("#5f8050"), cor("#2f4f48"), cor("#8a6440")],
    agua: null,
    depois: {
      corSol: cor("#c8e8ff", 1),
      corAmb: cor("#5fb4c8", 0.84),
      corChao: cor("#4a9f8c", 0.6),
      ceuAlto: cor("#081838", 0.7),
      ceuMeio: cor("#1a4c70", 0.7),
      ceuBaixo: cor("#3f9a94", 0.66),
      halo: cor("#a8f0e8", 0.34),
      nuvemLuz: cor("#a8dce8", 0.6),
      nuvemSombra: cor("#2a5878", 0.5),
      disco: cor("#f2faff", 6),
      estrelas: 1.7,
      nevoa: 0.0028,
    },
    vida: 0.5,
    morta: cor("#cfe2ea", 0.85),
    exposicao: 1.12,
    contraste: 1.08,
    saturacao: 1.16,
    tomSombra: cor("#e4f2ff"),
    tomLuz: cor("#f6fff6"),
    brilho: 0.95,
    raios: 0.3,
    poeira: { cor: cor("#ffd774", 2.2), quantidade: 300, tamanho: 0.034, sobe: 0.06, pisca: 1 },
    no: ["#c9242f", "#1b1a22"],
    po: cor("#5d7a5c"),
    rastroClaro: 0,
  },
  no: {
    ceu: "sopro",
    sol: [180, 15],
    corSol: cor("#fff0d8", 1.1),
    corAmb: cor("#c4bfb8", 0.72),
    corChao: cor("#8c8782", 0.5),
    ceuAlto: cor("#8a898c", 0.72),
    ceuMeio: cor("#b8b3ad", 0.8),
    ceuBaixo: cor("#d6cfc4", 0.9),
    halo: cor("#fff1d6", 0.55),
    nuvemLuz: cor("#cfc9c0", 0.5),
    nuvemSombra: cor("#b4afaa", 0.72),
    disco: cor("#fff8ea", 3),
    tamanhoDisco: 0.9988,
    estrelas: 0,
    nevoa: [0.0034, 70, 0, 0.93],
    terreno: "cinza",
    chao: [cor("#c9c1b4"), cor("#8f8880"), cor("#17151b")],
    agua: null,
    depois: {
      corSol: cor("#ffd6a0", 1.9),
      corAmb: cor("#a9b6e0", 0.8),
      corChao: cor("#c08a70", 0.5),
      ceuAlto: cor("#3f6cb8", 0.8),
      ceuMeio: cor("#c9b6cc", 0.9),
      ceuBaixo: cor("#ffcb9a", 1),
      halo: cor("#ffd08a", 0.9),
      nuvemLuz: cor("#ffe2c0", 0.95),
      nuvemSombra: cor("#8f8fc0", 0.8),
      disco: cor("#fff4dc", 12),
      estrelas: 0,
      nevoa: 0.0017,
    },
    vida: 0,
    morta: cor("#f4efe6", 0.96),
    resto: [0.05, 1],
    exposicao: 1,
    contraste: 1.06,
    saturacao: 1.1,
    tomSombra: cor("#eef0ff"),
    tomLuz: cor("#fff8ec"),
    brilho: 0.7,
    raios: 0.7,
    poeira: { cor: cor("#d8d2c8", 0.5), quantidade: 420, tamanho: 0.05, sobe: -0.34, pisca: 0 },
    no: ["#d31f2c", "#5a0f18"],
    po: cor("#b8b1a6"),
    rastroClaro: 0,
  },
  sopro: {
    ceu: "sopro",
    sol: [180, 11],
    corSol: cor("#ffc58c", 1.55),
    corAmb: cor("#93a7ec", 0.7),
    corChao: cor("#dfa79e", 0.42),
    ceuAlto: cor("#2f63bd", 0.85),
    ceuMeio: cor("#a7b6e4", 0.92),
    ceuBaixo: cor("#ffd0a2", 1.02),
    halo: cor("#ffc172", 0.62),
    nuvemLuz: cor("#ffe0bb", 1.15),
    nuvemSombra: cor("#a796cc", 0.92),
    disco: cor("#fff0cc", 22),
    tamanhoDisco: 0.9989,
    estrelas: 0,
    nevoa: [0.0013, 90, 0, 0.94],
    terreno: "nuvem",
    chao: [cor("#fff4ea"), cor("#fff4ea"), cor("#fff4ea")],
    agua: null,
    vida: 1,
    morta: cor("#ffffff"),
    exposicao: 0.92,
    contraste: 1.05,
    saturacao: 1.1,
    tomSombra: cor("#eef0ff"),
    tomLuz: cor("#fff8ec"),
    brilho: 0.65,
    raios: 0.34,
    poeira: { cor: cor("#ffe6bd", 1.3), quantidade: 260, tamanho: 0.03, sobe: 0.2, pisca: 0 },
    no: ["#c9242f", "#2f2a44"],
    po: cor("#fff3e6"),
    rastroClaro: 1,
  },
};
