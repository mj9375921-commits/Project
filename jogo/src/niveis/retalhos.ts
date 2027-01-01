import { Vector3 } from "three";
import { Curva, mistura, ruido, sorteio, suave } from "../sim/matematica";
import type { Etapa, Mundo, Nivel, Roteiro } from "../sim/mundo";
import { Cortante, No, criarTrilho, type Lanterna } from "../sim/entidades";
import { MEDIDAS, objeto } from "../sim/objetos";
import { Leito, type FuncaoAltura } from "../sim/terreno";
import {
  fita,
  fitasEmArco,
  fitasNoTrecho,
  pipaPerdida,
  retalho,
  tracar,
  type PontoCaminho,
} from "./ajuda";

const LARGO = { x: -20, z: 184, y: 31, raio: 13 };
const ALTO = { x: 0, z: -180, y: 108, raio: 46 };

/** Altura do morro de frente para o mar, em degraus. */
const PERFIL: [z: number, y: number][] = [
  [900, -30],
  [430, -9],
  [350, 0.6],
  [322, 3],
  [250, 16],
  [184, 31],
  [96, 50],
  [30, 54],
  [-34, 68],
  [-92, 86],
  [-136, 107],
  [-224, 108],
  [-268, 92],
  [-350, 56],
  [-440, 34],
  [-560, 24],
  [-900, 18],
];
const encosta = (z: number): number => {
  const i = Math.max(1, PERFIL.findIndex(([q]) => z >= q));
  const [z0, y0] = PERFIL[i - 1];
  const [z1, y1] = PERFIL[i];
  return mistura(y0, y1, suave(z0, z1, z));
};

/** A rua sobe em zigue-zague. É uma fita métrica. */
const RUA: [x: number, z: number][] = [
  [0, 342],
  [3, 318],
  [16, 286],
  [6, 258],
  [-22, 238],
  [-38, 214],
  [-20, 186],
  [12, 170],
  [44, 152],
  [66, 128],
  [60, 100],
];
const RUA_ALTA: [x: number, z: number][] = [
  [-78, 20],
  [-84, -12],
  [-60, -44],
  [-22, -58],
  [18, -40],
  [52, -62],
  [56, -98],
  [30, -128],
  [6, -150],
];

export const RUAS = [RUA, RUA_ALTA];

const grota = (x: number): number => 60 + 13 * Math.sin(x * 0.014);

const criarAltura = (): FuncaoAltura => {
  const natural = (x: number, z: number): number => {
    const torto = x + 22 * ruido(z * 0.008, 3.1, 41);
    const lado = suave(112, 310, Math.abs(torto));
    let h = encosta(z + 16 * ruido(x * 0.01, z * 0.006, 42) * suave(0, 60, Math.abs(x)));
    if (h > 3) h = 3 + (h - 3) * mistura(1, 0.24 + 0.16 * ruido(x * 0.006, z * 0.006, 43), lado);
    h += 3 * ruido(x * 0.02, z * 0.02, 44) * suave(0, 30, h);
    const d = Math.abs(z - grota(x)) + 4 * ruido(x * 0.05, z * 0.05, 45);
    const funda = (1 - suave(9, 31, d)) * (1 - suave(170, 260, Math.abs(x)));
    return mistura(h, 24 + 0.05 * Math.abs(x), funda);
  };
  const largos = (x: number, z: number, h: number): number => {
    let y = h;
    for (const c of [LARGO, ALTO]) {
      y = mistura(c.y, y, suave(c.raio, c.raio * 1.5 + 6, Math.hypot(x - c.x, z - c.z)));
    }
    return y;
  };
  const plano = (x: number, z: number) => largos(x, z, natural(x, z));
  const ruas = RUAS.map(
    (r) => new Leito(r.map(([x, z]) => ({ x, z, y: plano(x, z), largura: 4.6 })), 9, 0.15),
  );
  return (x, z) => largos(x, z, ruas.reduce((h, r) => r.esculpir(x, z, h), natural(x, z)));
};

/** Lajes do caminho: quanto cada uma fica acima do chão no meio dela. */
type Laje = [x: number, z: number, alto: number, lado?: number];
const LAJES_A: Laje[] = [
  [-30, 161, 4.6],
  [-20, 150, 4.6],
  [-8, 140, 4.6],
  [5, 132, 4.8, 9],
  [18, 122, 5],
  [28, 109, 6.4],
  [34, 95, 10.5, 9],
];
const LAJES_B: Laje[] = [
  [-62, 6, 6.5, 10],
  [-52, -7, 5.4],
  [-40, -18, 5.2],
  [-27, -28, 5],
  [-13, -36, 5, 9],
  [1, -45, 5.2],
  [14, -56, 5.4],
  [24, -69, 5.6],
  [28, -84, 6],
  [22, -99, 9.5, 9],
];

/** Volta em torno da máquina: três giros, do chão ao carretel. */
const GIROS = 3;
const criarHelice = (): Curva => {
  const ps: Vector3[] = [];
  const n = GIROS * 10;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = Math.PI / 2 + t * GIROS * Math.PI * 2;
    const r = mistura(25, 18, suave(0, 0.9, t));
    ps.push(new Vector3(ALTO.x + Math.cos(a) * r, ALTO.y + mistura(3, 33, t), ALTO.z + Math.sin(a) * r));
  }
  return new Curva(ps, 2);
};

const COR_CASA = ["#d9776b", "#e9b44c", "#5fa8b8", "#8fb56a", "#b98fc0", "#f2e3c2", "#e4772e", "#3b6ea5", "#c9566b", "#2f8f83"];

export const criarRetalhos = (): Nivel => {
  const h = criarAltura();
  const topo = ([x, z, alto]: Laje): PontoCaminho => [x, z, h(x, z) + alto + 1.3];
  const helice = criarHelice();
  const volta: PontoCaminho[] = [];
  for (let i = 0; i <= GIROS * 8; i++) {
    const p = helice.ponto((i / (GIROS * 8)) * helice.total, new Vector3());
    volta.push([p.x, p.z, p.y]);
  }
  const fios = criarFios(h);
  const noFio = (c: Curva): PontoCaminho[] =>
    [0.08, 0.35, 0.65, 0.95].map((k) => {
      const p = c.ponto(k * c.total, new Vector3());
      return [p.x, p.z, p.y + 0.6];
    });
  return {
    id: "retalhos",
    numero: 3,
    nome: "Retalhos",
    largura: 480,
    comprimento: 1104,
    celula: 1.5,
    agua: 0,
    piso: "pano",
    atrito: 1,
    fitasInicio: 6,
    caminho: tracar(h, [
      [0, 342],
      [3, 318],
      [16, 286],
      [6, 258],
      [-22, 238],
      [-38, 214],
      [-22, 188],
      [-27, 173],
      ...LAJES_A.map(topo),
      ...noFio(fios[0].curva),
      ...noFio(fios[1].curva),
      ...LAJES_B.map(topo),
      ...corrida(h),
      [14, -138, ALTO.y + 1.6],
      [2, -146, ALTO.y + 1.6],
      ...volta,
      [6, -136, 139],
      [40, -150, 132],
      [44, -200, 122],
      [14, -232, 113],
      ...noFio(fios[2].curva),
    ]),
    limite: 175,
    vitrine: {
      pos: [-20, 186],
      yaw: 0.5,
      angulo: 2.5,
      distancia: 5.4,
      altura: 1.5,
    },
    altura: () => h,
    montar: (m) => montar(m, h, helice, fios),
    etapas: (m) => etapas(m, helice),
  };
};

/** Do último telhado ao largo de cima. Dorme até Tiê assobiar. */
const corrida = (h: FuncaoAltura): PontoCaminho[] => {
  const [x, z, alto] = LAJES_B[LAJES_B.length - 1];
  const y = h(x, z) + alto;
  return [
    [x + 3, z - 6, y + 2.4],
    [x + 12, z - 16, y + 10],
    [x + 8, z - 27, ALTO.y + 9],
    [x - 3, z - 36, ALTO.y + 4.5],
  ];
};

/** Fios de luz: dois cruzam a grota, um desce o morro até a mata. */
const criarFios = (h: FuncaoAltura) => {
  const [x0, z0, a0] = LAJES_A[LAJES_A.length - 1];
  const de = new Vector3(x0 - 1.5, h(x0, z0) + a0 + 2.1, z0 - 3.5);
  const [x1, z1, a1] = LAJES_B[0];
  const ate = new Vector3(x1 + 2.5, h(x1, z1) + a1 + 1.7, z1 + 3.5);
  const meio = new Vector3(-8, mistura(de.y, ate.y, 0.48) + 0.5, 50);
  const solta = new Vector3(-12, meio.y - 2.4, 46.5);
  return [
    criarTrilho([de, new Vector3(16, mistura(de.y, meio.y, 0.45), 68), meio], 0.9),
    criarTrilho([solta, new Vector3(-38, mistura(solta.y, ate.y, 0.5), 27), ate], 0.9),
    criarTrilho(
      [
        new Vector3(8, ALTO.y + 4.5, -226),
        new Vector3(0, 96, -282),
        new Vector3(-12, 76, -340),
        new Vector3(-6, 58, -400),
        new Vector3(4, 43, -462),
        new Vector3(0, 33, -520),
      ],
      1.6,
    ),
  ];
};

const montar = (m: Mundo, h: FuncaoAltura, helice: Curva, fios: ReturnType<typeof criarFios>): void => {
  const poe = (...o: Parameters<typeof objeto>) => m.objetos.push(objeto(...o));
  const c = m.caminho;
  const em = (x: number, z: number) => c.maisPerto(x, 0, z, 0);
  const r = sorteio(303);
  const casas: { x: number; z: number; r: number }[] = [];
  const casa = (x: number, z: number, topo: number, larg: number, prof: number, yaw: number, cor?: string) => {
    let fundo = topo;
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) fundo = Math.min(fundo, h(x + (dx * larg) / 2, z + (dz * prof) / 2));
    fundo -= 0.6;
    poe("sobrado", new Vector3(x, fundo, z), {
      yaw,
      esc: new Vector3(larg, topo - fundo, prof),
      cor: cor ?? COR_CASA[Math.floor(r() * COR_CASA.length)],
      sorte: r(),
    });
    casas.push({ x, z, r: Math.hypot(larg, prof) * 0.44 });
  };
  const laje = ([x, z, alto, lado = 8.4]: Laje, i: number) => casa(x, z, h(x, z) + alto, lado, lado - 0.8, 0.12 * Math.sin(i * 2.3));
  LAJES_A.forEach(laje);
  LAJES_B.forEach(laje);
  const topoDe = ([x, z, alto]: Laje, dx = 0, acima = 0, dz = 0) => new Vector3(x + dx, h(x, z) + alto + acima, z + dz);

  // O resto do morro: fileiras de casas que olham para o mar.
  const ruas = RUAS.map((q) => new Curva(q.map(([x, z]) => new Vector3(x, 0, z)), 3));
  const p = new Vector3();
  const longeDaRua = (x: number, z: number) =>
    Math.min(...ruas.map((q) => q.ponto(q.maisPerto(x, 0, z, 0), p).distanceTo(new Vector3(x, 0, z))));
  for (let z = 306; z > -236; z -= 11.5) {
    for (let x = -168; x <= 168; x += 11) {
      const cx = x + (r() - 0.5) * 4;
      const cz = z + (r() - 0.5) * 3.4;
      const larg = 6.6 + r() * 2.6;
      const prof = 6.4 + r() * 1.8;
      const chance = 0.94 - 0.5 * suave(95, 170, Math.abs(cx));
      const sorte = r();
      const andares = r() < 0.3 + 0.2 * suave(40, 120, Math.abs(cx)) ? 6.6 : 3.9;
      if (sorte > chance) continue;
      if (Math.abs(cz - grota(cx)) < 33 && Math.abs(cx) < 200) continue;
      if (Math.hypot(cx - LARGO.x, cz - LARGO.z) < LARGO.raio + 5) continue;
      if (Math.hypot(cx - ALTO.x, cz - ALTO.z) < ALTO.raio + 6) continue;
      const rua = longeDaRua(cx, cz);
      if (rua < 4.4 + larg / 2) continue;
      const raio = Math.hypot(larg, prof) * 0.44;
      if (casas.some((q) => Math.hypot(q.x - cx, q.z - cz) < q.r + raio + 0.5)) continue;
      // Nada tapa a corrida do último telhado até o largo.
      if (cz < -96 && cz > -142 && Math.abs(cx - 28) < 16) continue;
      const chao = h(cx, cz);
      if (chao < 2.5) continue;
      const giro = Math.atan2(h(cx - 4, cz) - h(cx + 4, cz), 8 * 0.32) * 0.5;
      casa(cx, cz, chao + andares + r() * 0.8, larg, prof, giro + (r() - 0.5) * 0.16);
    }
  }

  // Toldos: pulam como cama elástica até o telhado.
  const toldo = (x: number, z: number, yaw: number, acima = 1.9, cor = "#c81e2b") =>
    poe("toldo", m.noChao(x, z, acima), { yaw, incX: 0.16, cor });
  toldo(9.5, 283, 1.2, 1.9, "#e9b44c");
  toldo(-16, 244, 0.4, 1.9, "#2f8f83");
  toldo(-31, 222, 1, 1.9, "#e4772e");
  toldo(38, 149, -0.6, 1.9, "#3b6ea5");
  poe("tambor", m.noChao(-27.5, 172), { cor: "#c9566b", esc: 1.1 });
  poe("tambor", topoDe(LAJES_A[5], 1.5, 0, -2.2), { cor: "#2f8f83", esc: 0.8 });
  poe("tambor", topoDe(LAJES_B[4], 1, 0, -1.5), { cor: "#e9b44c", esc: 0.62 });
  poe("tambor", topoDe(LAJES_B[8], -1, 0, -2), { cor: "#c9566b", esc: 0.8 });
  // Caixa d'água, varais e bandeirinhas.
  for (const [l, dx, dz] of [[LAJES_A[2], -2.6, 2], [LAJES_A[4], 2.8, 1.5], [LAJES_B[2], -2.6, 1.8], [LAJES_B[6], 2.7, 1.6]] as const) {
    poe("dedal", topoDe(l, dx, -0.1, dz), { esc: 0.34, cor: "#8fb6cf" });
  }
  poe("varal", topoDe(LAJES_A[3], 0, 0, 2.6), { yaw: 0.1, esc: 0.8 });
  poe("varal", topoDe(LAJES_B[0], -1, 0, -2.8), { yaw: -0.3, esc: 0.8 });
  const varal = (x: number, z: number, yaw: number, acima: number, esc = 1) =>
    poe("bandeirinhas", m.noChao(x, z, acima), { yaw, esc, sorte: r() });
  varal(4, 314, 0.1, 6.4);
  varal(15, 292, 0.5, 6.4);
  varal(9, 262, -0.6, 6.4);
  varal(-14, 242, -0.5, 6.4);
  varal(-36, 216, 0.3, 6.4);
  for (let i = 0; i < 5; i++) varal(LARGO.x + Math.sin(i * 1.26) * 5, LARGO.z + Math.cos(i * 1.26) * 5, i * 1.26, 6.8, 1.2);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    varal(ALTO.x + Math.cos(a) * 40, ALTO.z + Math.sin(a) * 40, -a + Math.PI / 2, 7.4, 1.7);
    poe("poste", m.noChao(ALTO.x + Math.cos(a + 0.26) * 41, ALTO.z + Math.sin(a + 0.26) * 41), { yaw: a });
  }
  // A máquina da Vó Luzia, no alto de tudo.
  poe("maquina", new Vector3(ALTO.x, ALTO.y, ALTO.z));
  const marco = (x: number, z: number, yaw: number, inc: number, esc: number) =>
    poe("agulha", m.noChao(x, z, -5), { yaw, incZ: inc, esc });
  marco(-150, 262, 0.7, 0.2, 1.3);
  marco(158, 190, 1.4, -0.24, 1.5);
  marco(-170, -60, 0.4, -0.18, 1.6);
  poe("carretel", m.noChao(112, 268, -1), { esc: 1.1, incX: 0.16, cor: "#c81e2b" });
  poe("carretel", m.noChao(-128, 118, -1), { esc: 1.3, incZ: 0.2, cor: "#e9b44c" });
  poe("seguranca", m.noChao(70, 70, -3), { yaw: 1.5, esc: 1.5, cor: "#c8ccd2" });
  // O farol do capítulo passado ainda roda lá no mar.
  poe("farol", new Vector3(230, -6, 1150));
  for (let i = 0; i < 70; i++) {
    const x = (r() - 0.5) * 420;
    const z = -400 - r() * 150;
    if (Math.abs(x) < 14) continue;
    poe("arvore", m.noChao(x, z, -1), { yaw: r() * 6.28, esc: 0.5 + r() * 0.35, sorte: r() });
  }

  m.trilhos.push(...fios);
  for (const f of fios) {
    for (const s of f === fios[2] ? [0, 57, 118, 181, 244] : [f.curva.total * (f === fios[0] ? 1 : 0.5)]) {
      const q = f.curva.ponto(s, new Vector3());
      const chao = h(q.x, q.z);
      poe("poste", new Vector3(q.x + 0.9, chao, q.z), { esc: new Vector3(1, (q.y - chao + 0.7) / MEDIDAS.poste.altura, 1) });
    }
  }

  const acende = (casaDela: Vector3, raio: number): Lanterna => {
    const l = { casa: casaDela, acesa: false, raio, voo: 0 };
    m.lanternas.push(l);
    return l;
  };
  acende(m.noChao(LARGO.x - 1, LARGO.z + 1, 1.3), 92);
  acende(topoDe(LAJES_A[6], 0.5, 1.3, 1), 96);
  acende(topoDe(LAJES_B[0], 0, 1.3, 0), 100);
  acende(topoDe(LAJES_B[9], 0, 1.3, 0.6), 104);
  acende(new Vector3(13, ALTO.y + 1.3, -141), 130);

  const sobe = new Curva([topoDe(LAJES_B[9], 1, 1, -2), ...corrida(h).map(([x, z, y]) => new Vector3(x, y, z)), new Vector3(14, ALTO.y + 2.4, -140)], 2);
  const nova = { raio: 5, acordada: 0, dormindo: true };
  m.correntes.push({ ...nova, curva: sobe, forca: 17 });
  m.correntes.push({ ...nova, curva: helice, forca: 16.5, raio: 5.5, trancada: true });
  // Volta da vitória: o morro aceso inteiro passa embaixo de Tiê.
  const festa = new Curva(
    [
      [0, 138, -148],
      [-34, 131, -108],
      [-30, 124, -54],
      [26, 119, -28],
      [82, 117, -62],
      [84, 118, -124],
      [48, 117.5, -174],
      [16, 115, -212],
      [8, 113.4, -230],
    ].map(([x, y, z]) => new Vector3(x, y, z)),
    2,
  );
  m.correntes.push({ ...nova, curva: festa, forca: 20, raio: 8, trancada: true });
  // Quem cai na grota sobe de volta com o bafo do fogão.
  m.termicas.push({
    base: new Vector3(-16, h(-16, grota(-16)), grota(-16)),
    altura: 46,
    raio: 15,
    forca: 13,
    dormindo: false,
    acordada: 1,
  });

  const ronda = (l: Laje, raio: number) => m.cortantes.push(new Cortante(topoDe(l, 0, 9), raio, 19, 9.6));
  ronda(LAJES_B[3], 9);
  ronda(LAJES_B[6], 8);
  ronda([-34, 92, 12], 12);
  m.cortantes.push(new Cortante(new Vector3(ALTO.x, ALTO.y + 46, ALTO.z), 17, 0, 14, 3.4));
  const k = MEDIDAS.maquina.carretel;
  const no = new No(
    new Vector3(ALTO.x + k.x, ALTO.y + k.y + k.altura / 2, ALTO.z),
    6.2,
    [helice.ponto(helice.total, new Vector3()).add(new Vector3(3, 1.4, 4))],
    58,
    4.5,
  );
  no.ativo = false;
  m.nos.push(no);

  retalho(m, "ret_colcha", topoDe(LAJES_A[3], 0, 1.7));
  retalho(m, "ret_lanterna", fios[0].curva.ponto(fios[0].curva.total * 0.55, new Vector3()).add(new Vector3(0, 1, 0)));
  retalho(m, "ret_laje", topoDe(LAJES_B[4], 0, 1.7, 1));
  retalho(m, "ret_oculto1", m.noChao(112, 268, MEDIDAS.carretel.altura * 1.1 + 1), true);
  retalho(m, "ret_oculto2", new Vector3(70, h(70, 70) + 17.5, 70), true);
  pipaPerdida(m, "quadrado", m.noChao(-128, 118, MEDIDAS.carretel.altura * 1.3 + 1.4));
  pipaPerdida(m, "cafifa", m.noChao(-58, grota(-58), 2));

  fitasNoTrecho(m, c, em(2, 322), em(8, 262), 9, { chao: 1.1, ziguezague: 1.6 });
  fitasNoTrecho(m, c, em(-20, 239), em(-34, 206), 6, { chao: 1.1 });
  fitasEmArco(m, m.noChao(9.5, 283, 3.4), m.noChao(9.5, 283, 7.6), 0, 3);
  for (let i = 0; i < LAJES_A.length - 1; i++) {
    fitasEmArco(m, topoDe(LAJES_A[i], 0, 1.2), topoDe(LAJES_A[i + 1], 0, 1.2), 1.4, 3);
  }
  for (let i = 0; i < LAJES_B.length - 1; i++) {
    fitasEmArco(m, topoDe(LAJES_B[i], 0, 1.2), topoDe(LAJES_B[i + 1], 0, 1.2), 1.4, 3);
  }
  for (const f of fios) {
    for (let s = 12; s < f.curva.total - 6; s += f === fios[2] ? 14 : 8) {
      fita(m, f.curva.ponto(s, new Vector3()).add(new Vector3(0, 1.1, 0)));
    }
  }
  for (const [curva, passo] of [[helice, 15], [festa, 13]] as const) {
    for (let s = 10; s < curva.total - 6; s += passo) {
      const q = curva.ponto(s, new Vector3());
      q.y += 1.6 * Math.sin(s * 0.11);
      fita(m, q);
    }
  }
};

const etapas = (m: Mundo, helice: Curva): Etapa[] => {
  const j = m.jogador;
  const no = m.nos[0];
  const chefe = m.cortantes[m.cortantes.length - 1];
  const [sobe, volta, festa] = m.correntes;
  const [x1, z1] = LAJES_A[6];
  const [x2, z2] = LAJES_B[0];
  const [x3, z3] = LAJES_B[9];
  /** A noite cai um pouco a cada lanterna. */
  const anoitece = (i: number) => (m.sinais.depois = (i + 1) * 0.13);
  /** Espera a lanterna. Se Tiê passar reto, ela acende sozinha. */
  const lanterna = function* (i: number, passou: () => boolean): Roteiro {
    const l = m.lanternas[i];
    yield () => l.acesa || passou();
    m.acender(l);
    anoitece(i);
    m.objetivo = null;
  };
  const jaAcesa = (i: number) => () => {
    const l = m.lanternas[i];
    m.acender(l);
    anoitece(i);
    l.voo = 1;
  };
  m.sinais.farol = 1;
  return [
    {
      id: "ladeira",
      inicio: m.noChao(0, 340),
      yaw: Math.PI,
      feita: jaAcesa(0),
      *roteiro(): Roteiro {
        j.travado = true;
        m.escuro = 1;
        m.escuroAlvo = 0;
        m.musica("parado");
        m.filmar(
          new Vector3(-58, 9, 420),
          new Vector3(-26, 16, 392),
          new Vector3(10, 70, 60),
          new Vector3(4, 40, 200),
          9,
          46,
        );
        yield 1.4;
        m.emitir({ tipo: "titulo" });
        yield 2.6;
        yield m.fala("ret_chega");
        m.cortarCena();
        yield () => j.pos.z < 262;
        m.musica("caminho");
        yield () => j.pos.z < 226;
        m.objetivo = m.lanternas[0].casa;
        yield* lanterna(0, () => j.pos.z < 168);
        yield 1;
      },
    },
    {
      id: "lajes",
      inicio: m.noChao(LARGO.x, LARGO.z - 3),
      yaw: Math.PI,
      feita: () => {
        m.darRetalho("ret_colcha");
        jaAcesa(1)();
      },
      *roteiro(): Roteiro {
        m.musica("caminho");
        yield () => m.pegou("ret_colcha") || j.pos.z < 116;
        if (m.pegou("ret_colcha")) m.fala("ret_colcha");
        yield () => m.perto(m.lanternas[1].casa, 24) || j.pos.z < 84;
        m.objetivo = m.lanternas[1].casa;
        yield* lanterna(1, () => j.pos.z < 84);
      },
    },
    {
      id: "fios",
      inicio: new Vector3(x1, m.nivel.altura()(x1, z1) + LAJES_A[6][2] + 0.1, z1 + 1),
      yaw: Math.PI,
      feita: () => {
        m.darRetalho("ret_lanterna");
        jaAcesa(2)();
      },
      *roteiro(): Roteiro {
        m.musica("caminho");
        yield () => m.pegou("ret_lanterna") || m.perto(m.lanternas[2].casa, 22);
        if (m.pegou("ret_lanterna")) m.fala("ret_lanterna");
        yield () => m.perto(m.lanternas[2].casa, 22) || j.pos.z < -10;
        m.objetivo = m.lanternas[2].casa;
        yield* lanterna(2, () => j.pos.z < -10);
      },
    },
    {
      id: "cerol",
      inicio: new Vector3(x2, m.nivel.altura()(x2, z2) + LAJES_B[0][2] + 0.1, z2),
      yaw: Math.PI - 0.6,
      feita: () => {
        m.darRetalho("ret_laje");
        jaAcesa(3)();
      },
      *roteiro(): Roteiro {
        m.musica("caminho");
        yield () => j.pos.z < -16;
        m.fala("ret_cerol");
        yield 2;
        m.dica("afastar");
        yield () => m.pegou("ret_laje") || j.pos.z < -60;
        m.semDica();
        if (m.pegou("ret_laje")) m.fala("ret_laje");
        yield () => m.perto(m.lanternas[3].casa, 22) || j.pos.z < -112;
        m.objetivo = m.lanternas[3].casa;
        yield* lanterna(3, () => j.pos.z < -112);
      },
    },
    {
      id: "maquina",
      inicio: new Vector3(x3, m.nivel.altura()(x3, z3) + LAJES_B[9][2] + 0.1, z3 + 1),
      yaw: Math.PI,
      *roteiro(): Roteiro {
        m.musica("caminho");
        yield 1;
        if (sobe.dormindo) m.dica("assobiar");
        yield () => !sobe.dormindo || j.pos.z < -124;
        m.semDica();
        sobe.dormindo = false;
        yield () => m.perto(m.lanternas[4].casa, 20) || j.pos.z < -146;
        m.objetivo = m.lanternas[4].casa;
        yield* lanterna(4, () => j.pos.z < -146);
        yield 1.2;
        // A pipa do cerol desce para cima de quem acendeu a luz.
        j.travado = true;
        m.musica("no");
        m.emitir({ tipo: "cortanteViu", pos: chefe.pos.clone() });
        m.filmar(
          new Vector3(-30, ALTO.y + 5, -128),
          new Vector3(-22, ALTO.y + 4, -124),
          new Vector3(ALTO.x, ALTO.y + 46, ALTO.z),
          new Vector3(ALTO.x + 2, ALTO.y + 24, ALTO.z),
          4.4,
          56,
        );
        yield 4.2;
        m.cortarCena();
        volta.dormindo = false;
        chefe.rota = helice;
        chefe.alcance = 260;
        // O brilho mostra onde entrar no vento e depois anda na frente de Tiê.
        const frente = (m.objetivo = new Vector3());
        m.dica("enrolar");
        const subiu = (s: number) => () => {
          const onde = helice.maisPerto(j.pos.x, j.pos.y, j.pos.z, 2);
          helice.ponto(onde + (j.naCorrente > 0.2 ? 24 : 4), frente);
          return onde > s;
        };
        yield subiu(90);
        m.semDica();
        yield subiu(helice.total - 16);
        // A linha acabou: a pipa fica pendurada no carretel.
        const k = MEDIDAS.maquina.carretel;
        chefe.s = helice.total;
        chefe.prender(new Vector3(ALTO.x + k.x - k.raio - 1, ALTO.y + k.y + 7, ALTO.z + 2));
        m.emitir({ tipo: "som", nome: "aperta" });
        m.emitir({ tipo: "tremor", forca: 0.5 });
        m.fala("ret_torre");
        no.ativo = true;
        m.objetivo = no.pontas[0].casa;
        m.dica("no");
        yield () => no.puxando >= 0 || no.desfeito;
        m.objetivo = null;
        yield () => no.desfeito;
        m.semDica();
        j.fitas = j.fitasMax;
        m.ventoAlvo = 1;
        m.emitir({ tipo: "tremor", forca: 0.8 });
        m.emitir({ tipo: "pipaPerdida", id: "morcego", pos: chefe.pos.clone() });
        volta.dormindo = sobe.dormindo = true;
        // A linha passa na agulha, a roda gira, e o morro inteiro acende.
        j.travado = true;
        m.filmar(
          new Vector3(-34, ALTO.y + 9, -132),
          new Vector3(-20, ALTO.y + 14, -118),
          new Vector3(-6, ALTO.y + 9, ALTO.z),
          new Vector3(4, ALTO.y + 17, ALTO.z),
          6,
          58,
        );
        m.sinais.maquina = 1;
        m.musica("festa");
        yield 1.1;
        m.reviver(new Vector3(ALTO.x, ALTO.y, ALTO.z), 1400, 36);
        m.sinais.depois = 1;
        m.emitir({ tipo: "som", nome: "luz" });
        yield 1.5;
        m.emitir({ tipo: "som", nome: "foguete" });
        yield 0.9;
        m.sinais.fogos = 1;
        yield 2;
        festa.dormindo = false;
        festa.acordada = 1;
        festa.curva.ponto(3, j.pos);
        j.colocar(j.pos, 0);
        festa.curva.tangente(3, j.vel).multiplyScalar(festa.forca);
        m.cortarCena();
        yield 1.2;
        m.fala("ret_fim");
        yield () => j.pos.z < -262 && j.pos.y < ALTO.y + 12;
        yield () => j.pos.z < -452;
        m.escuroAlvo = 1;
        yield 2;
      },
    },
  ];
};
