import { Vector3 } from "three";
import { Curva, fbm, limitar, mistura, ruido, suave } from "../sim/matematica";
import type { Etapa, Mundo, Nivel, Roteiro } from "../sim/mundo";
import { No } from "../sim/entidades";
import { MEDIDAS, objeto } from "../sim/objetos";
import { Leito, type FuncaoAltura } from "../sim/terreno";
import {
  agulhaNoCaminho,
  espalhar,
  fitasEmArco,
  fitasNoTrecho,
  pipaPerdida,
  retalho,
  tracar,
} from "./ajuda";

const CASA = new Vector3(0, 56, 540);
const MESA = new Vector3(-9, 56, 527);
const CRATERA = { x: 0, z: -468, raio: 72, fundo: 5, borda: 38 };
/** Carretel de onde Tiê plana pela primeira vez. */
const TORRE = { x: 62, z: -70, y: 5, esc: 1.75 };
const TOPO = TORRE.y + MEDIDAS.carretel.altura * TORRE.esc;

/**
 * Duna: sobe devagar do lado do vento e despenca do outro. A crista fica viva
 * porque as duas curvas se encontram em ângulo.
 */
const trem = (u: number, crista: number): number => {
  const f = u - Math.floor(u);
  return f < crista
    ? (f / crista) ** 1.35
    : ((1 - f) / (1 - crista)) ** 1.12;
};

const criarAltura = (): FuncaoAltura => {
  const pista = new Leito(
    [
      { x: 0, z: 552, y: 56, largura: 22 },
      { x: -4, z: 516, y: 57, largura: 18 },
      { x: -18, z: 474, y: 65, largura: 13 },
      { x: -12, z: 440, y: 74.5, largura: 13 },
      { x: 4, z: 410, y: 66, largura: 15 },
      { x: 34, z: 366, y: 55, largura: 16 },
      { x: 55, z: 330, y: 47.5, largura: 16 },
      { x: 57, z: 308, y: 47.2, largura: 16 },
      { x: 52, z: 284, y: 39.5, largura: 16 },
      { x: 26, z: 240, y: 29.5, largura: 17 },
      { x: -8, z: 204, y: 22, largura: 17 },
      { x: -28, z: 176, y: 18.4, largura: 16 },
      { x: -34, z: 156, y: 17.2, largura: 16 },
      { x: -36, z: 130, y: 9, largura: 16 },
      { x: -32, z: 108, y: 9.4, largura: 15 },
    ],
    26,
    5.5,
  );
  const degraus = new Leito(
    [
      { x: -30, z: 34, y: 3, largura: 18 },
      { x: -6, z: 8, y: 4, largura: 15 },
      { x: 24, z: -16, y: 6.5, largura: 14 },
      { x: 42, z: -36, y: 8, largura: 13 },
    ],
    30,
    2,
  );
  const subida = new Leito(
    [
      { x: 28, z: -196, y: 7, largura: 16 },
      { x: 2, z: -222, y: 15, largura: 14 },
      { x: -34, z: -244, y: 17, largura: 13 },
      { x: -66, z: -274, y: 24, largura: 13 },
    ],
    30,
    2.5,
  );

  return (x, z) => {
    const wx = x + 34 * ruido(x * 0.0061, z * 0.0061, 11);
    const wz =
      z +
      44 * ruido(x * 0.0056 + 7, z * 0.0048, 13) +
      9 * ruido(x * 0.021, z * 0.021, 14);
    const u = -wz / 112;
    const amp =
      12.5 *
      limitar(
        0.62 + 0.8 * ruido(wx * 0.0095, Math.floor(u) * 3.7, 15),
        0.12,
        1.3,
      );
    const u2 = (-wz * 0.86 + wx * 0.5) / 43;
    let h =
      amp * trem(u, 0.8) +
      2.6 *
        trem(u2, 0.76) *
        (0.4 + 0.6 * suave(-0.3, 0.4, ruido(x * 0.012, z * 0.012, 16)));

    // O mundo desce da casa até as lagoas e sobe de novo na serra de areia.
    const planalto = 55 * suave(60, 520, z);
    // Crista sinuosa, mais alta onde o caminho cruza.
    const curvaSerra = z + 363 + 0.1 * x + 34 * ruido(x * 0.0085, 3.1, 18);
    const altoSerra =
      mistura(27, 46, Math.exp(-(((x + 50) / 90) ** 2))) +
      17 * ruido(x * 0.014, 8.4, 19);
    const serra =
      altoSerra *
        Math.exp(-((curvaSerra / (curvaSerra > 0 ? 40 : 24)) ** 2)) +
      8 * suave(-140, -290, z);
    h += planalto + serra - 2.2 + 3.2 * fbm(x * 0.006, z * 0.006, 2, 17);

    h = pista.esculpir(x, z, h);
    h = degraus.esculpir(x, z, h);
    h = subida.esculpir(x, z, h);

    // Lagoas no caminho.
    const borda = 1 + 0.16 * ruido(x * 0.03, z * 0.03, 21);
    const lagoa = (
      cx: number,
      cz: number,
      rx: number,
      rz: number,
      f: number,
    ): void => {
      const d = Math.hypot((x - cx) / rx, (z - cz) / rz) / borda;
      if (d < 1.35) h = mistura(-f, h, suave(0.7, 1.35, d));
    };
    lagoa(-32, 72, 48, 26, 2.6);
    lagoa(44, -132, 80, 40, 3.4);
    lagoa(-118, 40, 40, 30, 3);
    lagoa(150, 40, 46, 60, 3);

    // Base da torre e clareira da casa.
    h = mistura(
      TORRE.y,
      h,
      suave(9, 24, Math.hypot(x - TORRE.x, z - TORRE.z)),
    );
    h = mistura(CASA.y, h, suave(16, 40, Math.hypot(x - CASA.x, z - CASA.z)));

    // Cratera do nó: uma concha de areia para pegar embalo.
    const dc = Math.hypot(x - CRATERA.x, z - CRATERA.z);
    if (dc < CRATERA.raio + 60) {
      const concha =
        CRATERA.fundo +
        (CRATERA.borda - CRATERA.fundo) *
          Math.min(1.12, dc / CRATERA.raio) ** 2.1;
      h = mistura(concha, h, suave(CRATERA.raio, CRATERA.raio + 60, dc));
    }
    return h;
  };
};

/** Botões que levam ao dedal, e o dedal que joga Tiê no alto da torre. */
const BOTOES: [x: number, z: number, y: number, cor: string][] = [
  [45, -43, 9.4, "#efe3cb"],
  [51.5, -47, 11.2, "#3b6ea5"],
  [54, -54, 13, "#d99a3d"],
];
const ALMOFADA = { x: 49.5, z: -60, y: 13.4 };

export const criarLencois = (): Nivel => {
  const altura = criarAltura();
  const caminho = tracar(altura, [
    [0, 536],
    [-4, 516],
    [-18, 474],
    [-12, 441],
    [4, 410],
    [34, 366],
    [55, 330],
    [57, 308],
    [52, 284],
    [26, 240],
    [-8, 204],
    [-28, 176],
    [-34, 156],
    [-36, 130],
    [-32, 108],
    [-31, 82, 11],
    [-31, 52, 5],
    [-28, 34],
    [-6, 8],
    [24, -16],
    [38, -33],
    [45, -43, 11],
    [51.5, -47, 12.8],
    [54, -54, 14.6],
    [50, -59.5, 16.5],
    [52, -62, 23],
    [58, -67, TOPO + 2.2],
    [64, -80, TOPO + 1.4],
    [56, -118, 20],
    [40, -166, 14],
    [28, -196],
    [2, -222],
    [-34, -244],
    [-66, -273],
    [-72, -292, 33],
    [-62, -330, 66],
    [-40, -373, 74],
    [-14, -412, 56],
    [0, -440, 24],
    [0, -468, 16],
    [0, -469, 60],
    [0, -470, 130],
  ]);

  return {
    id: "lencois",
    numero: 1,
    nome: "Lençóis",
    largura: 660,
    comprimento: 1200,
    celula: 1.5,
    agua: 0,
    piso: "areia",
    atrito: 1,
    fitasInicio: 0,
    caminho,
    limite: 175,
    vitrine: {
      pos: [-11, 437],
      yaw: 2.7,
      angulo: -0.75,
      distancia: 5.2,
      altura: 1.1,
    },
    altura: () => altura,
    montar,
    etapas,
  };
};

const montar = (m: Mundo): void => {
  const poe = (...o: Parameters<typeof objeto>) => m.objetos.push(objeto(...o));
  const c = m.caminho;
  const em = (x: number, z: number) => c.maisPerto(x, 0, z, 0);

  // A casa, a oficina e as pipas caídas.
  poe("casa", m.noChao(CASA.x, CASA.z), { yaw: Math.PI });
  poe("mesa", m.noChao(MESA.x, MESA.z), { yaw: 0.6 });
  poe("varal", m.noChao(13, 531), { yaw: 0.35 });
  poe("varal", m.noChao(18, 540), { yaw: 0.2, sorte: 0.5 });
  poe("palmeira", m.noChao(-12, 546), { yaw: 1.1, incZ: 0.12, esc: 1.15 });
  poe("palmeira", m.noChao(10, 551), { yaw: 4, incX: -0.1 });
  poe("palmeira", m.noChao(-17, 538), { yaw: 2.6, incZ: 0.2, esc: 0.9 });

  // A linha passa pelo olho das agulhas do caminho.
  agulhaNoCaminho(m, em(46, 270), 5, 2.4);
  agulhaNoCaminho(m, em(-32, 96), 5.5, 2.4);
  agulhaNoCaminho(m, em(-62, -330), 0, 2.6);
  // As outras são marcos no horizonte.
  const marco = (x: number, z: number, yaw: number, inc: number, esc: number) =>
    poe("agulha", m.noChao(x, z, -4), { yaw, incZ: inc, esc });
  marco(-118, 380, 1.2, -0.28, 1.5);
  marco(128, 190, 0.4, 0.22, 1.9);
  marco(-140, 90, 2, 0.12, 1.4);
  marco(158, -90, 0.9, -0.16, 1.7);
  marco(-124, -160, 0.2, 0.3, 1.3);
  marco(104, -358, 1.6, -0.2, 1.8);

  for (const [x, z, y, cor] of BOTOES) {
    poe("botao", new Vector3(x, y - 0.7, z), { cor, yaw: x, esc: 1 });
  }
  poe("dedal", new Vector3(ALMOFADA.x, ALMOFADA.y - 9.4, ALMOFADA.z), {
    esc: new Vector3(0.62, 1.68, 0.62),
    cor: "#b9bcc4",
  });
  poe("tambor", new Vector3(ALMOFADA.x, ALMOFADA.y, ALMOFADA.z), {
    esc: new Vector3(1.35, 1.3, 1.35),
    cor: "#2f8f83",
  });
  poe("carretel", new Vector3(TORRE.x, TORRE.y, TORRE.z), {
    esc: TORRE.esc,
    cor: "#c9a06a",
    yaw: 0.4,
  });
  poe("carretel", m.noChao(-104, 250, -2), {
    esc: 2.4,
    incX: 0.2,
    cor: "#3b6ea5",
  });
  poe("carretel", m.noChao(100, 40, 5), {
    esc: 1.6,
    incX: Math.PI / 2,
    yaw: 0.8,
    cor: "#d99a3d",
  });
  poe("dedal", m.noChao(-78, -76, -1), { esc: 1.8, incX: 0.15, cor: "#b9bcc4" });
  poe("seguranca", m.noChao(-16, -233, -1), { yaw: 1.0, cor: "#c8ccd2" });
  poe("seguranca", m.noChao(128, -210, -2), {
    yaw: 0.3,
    esc: 1.4,
    cor: "#c8ccd2",
  });

  espalhar(m, "pipaCaida", 46, 5, (_, __, y) => y > 0.4, {
    perto: 5,
    longe: 90,
    escMin: 0.8,
    escMax: 1.5,
    inclina: 0.7,
    cores: ["#e4772e", "#2f9e5b", "#f2c230", "#1d6fb8", "#f4efe2", "#ef7b9a"],
  });
  espalhar(m, "alfinete", 16, 9, (_, __, y) => y > 1, {
    perto: 20,
    longe: 120,
    escMin: 0.7,
    escMax: 1.6,
    afunda: 2,
    inclina: 0.5,
    cores: ["#f2c230", "#2f9e5b", "#f4efe2", "#1d6fb8"],
  });
  espalhar(m, "palmeira", 26, 12, (_, __, y) => y > 0.3 && y < 3, {
    perto: 14,
    longe: 130,
    escMin: 0.8,
    escMax: 1.4,
    inclina: 0.3,
  });

  // Vento.
  m.correntes.push({
    curva: new Curva(
      [
        new Vector3(-66, 26, -275),
        new Vector3(-73, 34, -294),
        new Vector3(-62, 66, -330),
        new Vector3(-40, 76, -373),
        new Vector3(-14, 64, -406),
        new Vector3(4, 46, -432),
      ],
      3,
    ),
    raio: 9,
    forca: 25,
    dormindo: true,
    acordada: 0,
  });
  // Longe do alcance do assobio: só o roteiro acorda esta.
  m.termicas.push({
    base: new Vector3(CRATERA.x, -999, CRATERA.z),
    altura: 160,
    raio: 20,
    forca: 17,
    dormindo: true,
    acordada: 0,
  });

  // Memórias.
  retalho(m, "len_lencol", m.noChao(-28, 32, 1.6));
  retalho(m, "len_mao", m.noChao(2, -222, 1.6));
  retalho(m, "len_codigo", m.noChao(-52, -260, 1.6));
  retalho(m, "len_oculto1", m.noChao(-78, -76, 10.6), true);
  retalho(m, "len_oculto2", m.noChao(100, 40, 12.6), true);
  pipaPerdida(m, "papagaio", m.noChao(-104, 250, 26));
  pipaPerdida(m, "pandorga", m.noChao(128, -210, 16));

  // Fitas.
  fitasNoTrecho(m, c, em(-8, 500), em(-13, 450), 5, { chao: 1.1 });
  fitasNoTrecho(m, c, em(6, 405), em(46, 346), 9, {
    ziguezague: 6,
    ondas: 1,
    chao: 1.1,
  });
  fitasEmArco(m, new Vector3(57, 49, 304), new Vector3(48, 40, 276), 1.2, 5);
  fitasNoTrecho(m, c, em(28, 243), em(-22, 188), 10, {
    ziguezague: 6,
    ondas: 1,
    chao: 1.1,
  });
  fitasEmArco(m, new Vector3(-32, 13, 98), new Vector3(-31, 6, 52), 2.5, 7);
  fitasNoTrecho(m, c, em(-14, 16), em(34, -28), 6, { chao: 1.1 });
  fitasNoTrecho(m, c, em(63, -90), em(36, -174), 9);
  fitasNoTrecho(m, c, em(20, -202), em(-60, -268), 8, { chao: 1.1 });
  const vento = m.correntes[0].curva;
  fitasNoTrecho(m, vento, 14, vento.total - 8, 16, {
    ziguezague: 2.5,
    ondas: 3,
  });

  const r = 27;
  m.nos.push(
    new No(
      new Vector3(CRATERA.x, CRATERA.fundo + 11, CRATERA.z),
      8,
      [0.4, 2.5, 4.6].map((a) =>
        m.noChao(
          CRATERA.x + Math.cos(a) * r,
          CRATERA.z + Math.sin(a) * r,
          1.1,
        ),
      ),
      56,
    ),
  );
};

const etapas = (m: Mundo): Etapa[] => {
  const j = m.jogador;
  const no = m.nos[0];
  return [
    {
      id: "casa",
      inicio: new Vector3(0, 57, 534.5),
      yaw: Math.PI,
      *roteiro(): Roteiro {
        j.travado = true;
        m.escuro = 1;
        m.escuroAlvo = 1;
        m.cerca = { centro: new Vector3(0, 0, 530), raio: 34 };
        m.sinais.pipa = m.sinais.linha = 0;
        m.musica("silencio");
        yield 0.8;
        yield m.fala("pro1");
        m.filmar(
          new Vector3(34, 62, 503),
          new Vector3(12, 59, 514),
          new Vector3(8, 57, 531),
          new Vector3(0, 57.4, 534),
          11,
          42,
        );
        m.escuroAlvo = 0;
        yield 2.4;
        yield m.fala("pro2");
        m.cortarCena();
        m.objetivo = MESA;
        m.dica("mover");
        yield () => m.perto(MESA, 11);
        m.fala("pro3");
        yield () => m.perto(MESA, 3.4);
        m.semDica();
        m.objetivo = null;
        j.travado = true;
        m.filmar(
          new Vector3(MESA.x + 5, MESA.y + 2.6, MESA.z - 4.5),
          new Vector3(MESA.x + 3.4, MESA.y + 2, MESA.z - 4),
          new Vector3(MESA.x, MESA.y + 1.1, MESA.z),
          new Vector3(MESA.x, MESA.y + 1.3, MESA.z),
          9,
          40,
        );
        yield 1;
        m.sinais.pipa = 1;
        m.emitir({ tipo: "som", nome: "pipaNaMao" });
        yield m.fala("pro4");
        m.sinais.linha = 1;
        m.filmar(
          new Vector3(4, 61, 547),
          new Vector3(2, 63, 538),
          new Vector3(-6, 57, 512),
          new Vector3(-14, 73, 446),
          9,
          46,
        );
        m.emitir({ tipo: "som", nome: "linha" });
        m.musica("parado");
        yield m.fala("pro5");
        m.cerca = null;
        m.cortarCena();
      },
    },
    {
      id: "duna",
      inicio: new Vector3(-6, 57, 512),
      yaw: Math.PI,
      feita: () => {
        m.sinais.pipa = 1;
        m.sinais.linha = 1;
      },
      *roteiro(): Roteiro {
        m.sinais.pipa = 1;
        m.sinais.linha = 1;
        m.musica("parado");
        yield () => j.pos.z < 488;
        m.dica("pular");
        yield () => j.pos.z < 452;
        m.semDica();
        yield () => j.pos.z < 443;
        m.emitir({ tipo: "titulo" });
        m.musica("caminho");
        yield 1.2;
        m.dica("escorregar");
        yield () => j.estado === "escorregando" && j.velH > 14;
        yield 1.5;
        m.semDica();
        yield () => j.pos.z < 250;
        m.fala("len_agulha");
        yield () => j.pos.z < 56;
      },
    },
    {
      id: "lagoa",
      inicio: new Vector3(-30, 4, 44),
      yaw: Math.PI,
      feita: () => {
        m.darRetalho("len_lencol");
        j.planarLiberado = true;
      },
      *roteiro(): Roteiro {
        m.musica("caminho");
        yield () => m.pegou("len_lencol");
        j.planarLiberado = true;
        m.reviver(j.pos, 60);
        yield m.fala("len_lencol");
        yield () => j.pos.y > TOPO - 1.5;
        m.dica("planar");
        yield () => j.pos.z < -178;
        m.semDica();
      },
    },
    {
      id: "subida",
      inicio: new Vector3(28, 9, -194),
      yaw: Math.PI,
      feita: () => {
        m.darRetalho("len_mao");
        m.darRetalho("len_codigo");
      },
      *roteiro(): Roteiro {
        const pe = new Vector3(-66, 25, -274);
        m.musica("caminho");
        yield () => m.pegou("len_mao");
        m.reviver(j.pos, 60);
        m.fala("len_mao");
        yield 4;
        m.dica("rajada");
        yield () => m.pegou("len_codigo");
        m.semDica();
        m.reviver(j.pos, 60);
        yield m.fala("len_codigo");
        yield () => m.perto(pe, 13) || j.pos.z < -292;
        m.fala("len_assobio");
        yield 2;
        m.dica("assobiar");
        yield () => !m.correntes[0].dormindo || j.pos.z < -368;
        m.semDica();
        m.musica("voo");
        yield () => j.pos.z < -368;
      },
    },
    {
      id: "no",
      inicio: new Vector3(4, 40, -400),
      yaw: Math.PI,
      feita: () => no.desfazerJa(),
      *roteiro(): Roteiro {
        yield () => m.perto(no.pos, 75);
        m.musica("no");
        m.fala("len_no");
        yield 3;
        m.dica("no");
        yield () => no.restam < 3;
        m.semDica();
        yield () => no.desfeito;
        j.fitas = j.fitasMax;
        m.ventoAlvo = 1;
        m.reviver(no.pos, 1200, 30);
        m.emitir({ tipo: "tremor", forca: 0.8 });
        m.musica("voo");
        yield 1.6;
        const t = m.termicas[0];
        t.base.y = CRATERA.fundo - 2;
        t.dormindo = false;
        m.fala("len_fim");
        yield () => j.pos.y > 104;
        yield 2;
      },
    },
  ];
};
