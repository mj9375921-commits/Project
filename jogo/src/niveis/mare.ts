import { Vector3 } from "three";
import { Curva, fbm, mistura, ruido, suave } from "../sim/matematica";
import type { Etapa, Mundo, Nivel, Roteiro } from "../sim/mundo";
import { No, Raia } from "../sim/entidades";
import { objeto } from "../sim/objetos";
import { Leito, type FuncaoAltura } from "../sim/terreno";
import {
  agulhaNoCaminho,
  espalhar,
  fitasEmArco,
  fitasNoTrecho,
  pipaPerdida,
  retalho,
  tracar,
  type PontoCaminho,
} from "./ajuda";

const FAROL = { x: 0, z: -430 };
const CALMA = { x: 4, z: 96 };

/** Voo na primeira arraia, por dentro das ondas paradas. */
const VOO: PontoCaminho[] = [
  [6, 66, 0.35],
  [0, 30, 2.6],
  [-28, -18, 6],
  [-46, -72, 11],
  [-14, -124, 18],
  [38, -166, 29],
  [58, -214, 20],
  [24, -262, 8],
  [-14, -310, 6],
  [-2, -352, 5],
  [3, -386, 4.2],
];

/** Onda parada: crista afiada, vale largo, frente mais íngreme que as costas. */
const COMPRIMENTO = 104;
const CRISTA = 0.62;
/** Onde começa a contagem das ondas do lado de lá da calma. */
const FUNDO = 420;
const onda = (u: number): number => {
  const f = u - Math.floor(u);
  // `f` cresce no rumo de -z.
  const t = f < CRISTA ? (f / CRISTA) * 0.5 : 0.5 + ((f - CRISTA) / (1 - CRISTA)) * 0.5;
  const redonda = (0.5 - 0.5 * Math.cos(t * Math.PI * 2)) ** 1.6;
  const bico = (1 - Math.abs(2 * t - 1)) ** 2.1;
  return 0.62 * redonda + 0.38 * bico;
};

/** As linhas de crista serpenteiam. */
const torto = (x: number, z: number): number =>
  17 * ruido(x * 0.0085, z * 0.004, 31) + 6 * ruido(x * 0.024, 1.7, 32);

const criarAltura = (): FuncaoAltura => {
  const garganta = new Leito(
    VOO.map(([x, z, y]) => ({ x, z, y: Math.max(0, (y ?? 0) - 9), largura: 17 })),
    34,
    3,
  );
  const descida = new Leito(
    [
      { x: 0, z: 520, y: 37, largura: 20 },
      { x: 0, z: 486, y: 35, largura: 22 },
      { x: 2, z: 460, y: 33, largura: 24 },
    ],
    40,
    1,
  );
  return (x, z) => {
    // Até a calma as ondas quebram para longe; depois dela, para cima de Tiê.
    const vira = suave(45, -25, z);
    const w = z + torto(x, z);
    const u = (462 - w) / COMPRIMENTO;
    const perfil = mistura(onda(u), onda((w + FUNDO) / COMPRIMENTO), vira);
    // O mar desce em degraus da praia até a calma e incha de novo depois dela.
    const base = 30 * suave(175, 450, z);
    const bravo = suave(20, -70, z) * suave(-368, -300, z);
    const forte = mistura(15, 34, bravo) * (0.78 + 0.5 * ruido(x * 0.011, Math.floor(u) * 2.3, 33));
    // Longe daqui o mar parou liso: o horizonte é uma linha só.
    const fora = Math.hypot(Math.max(0, Math.abs(x) - 330), Math.max(0, Math.abs(z) - 600));
    const some = 1 - suave(40, 520, fora);
    let h = (base + forte * perfil) * some + 0.55 * fbm(x * 0.05, z * 0.05, 2, 34);
    h = descida.esculpir(x, z, h);
    h = garganta.esculpir(x, z, h);
    // Calma: espelho liso onde as arraias dormem.
    const dc = Math.hypot(x - CALMA.x, (z - CALMA.z) * 1.15);
    h = mistura(0, h, suave(62, 104, dc));
    // Em volta do farol o mar também parou liso, com um recife no meio.
    const df = Math.hypot(x - FAROL.x, z - FAROL.z);
    h = mistura(0, h, suave(112, 178, df));
    const recife = 2.6 + 0.7 * fbm(x * 0.09, z * 0.09, 2, 35);
    h = mistura(recife, h, suave(17, 30, df + 4 * ruido(x * 0.06, z * 0.06, 36)));
    return h;
  };
};

const cristas: Nivel["cristas"] = (m) => {
  const linhas = [];
  for (let k = 0; k < 8; k++) {
    // As quatro primeiras quebram para -z, as outras para +z.
    const sentido = k < 4 ? -1 : 1;
    const centro = k < 4 ? 462 - COMPRIMENTO * (k + CRISTA) : COMPRIMENTO * (k - 4 + CRISTA) - FUNDO;
    const pontos = [];
    for (let x = -300; x <= 300; x += 2.5) {
      let z = centro;
      for (let i = 0; i < 4; i++) z = centro - torto(x, z);
      const y = m.terreno.altura(x, z);
      const p = m.caminho.ponto(m.caminho.maisPerto(x, 0, z, 0), new Vector3());
      const fundo = m.terreno.altura(x, z + sentido * COMPRIMENTO * 0.3);
      pontos.push({
        p: new Vector3(x, y, z),
        // Abre onde passa a linha vermelha.
        forca: suave(5, 15, y - fundo) * suave(11, 30, Math.hypot(p.x - x, p.z - z)),
      });
    }
    linhas.push({ sentido, pontos });
  }
  return linhas;
};

/** Areia na praia da chegada e no recife do farol. */
const areia = (x: number, z: number): number => {
  const r = ruido(x * 0.05, z * 0.05, 36) * 7;
  const praia = suave(474, 488, z + r);
  const recife = suave(25, 19, Math.hypot(x - FAROL.x, z - FAROL.z) + r * 0.5);
  return Math.max(praia, recife);
};

/** Volta da arraia gigante: quatro mergulhos no farol, cada um mais alto. */
const PONTAS = 4;
const criarVolta = (): { rota: Curva; pontas: Vector3[] } => {
  const ps: Vector3[] = [];
  const pontas: Vector3[] = [];
  const lobos = PONTAS + 1;
  const em = (k: number, r: number, y: number): Vector3 => {
    const a = Math.PI / 2 + (k / lobos) * Math.PI * 2;
    return new Vector3(FAROL.x + Math.cos(a) * r, y, FAROL.z + Math.sin(a) * r);
  };
  const alto = [3, 12, 22, 33, 44];
  for (let k = 0; k < lobos; k++) {
    const y = alto[k];
    const proximo = k === lobos - 1 ? 3 : alto[k + 1];
    ps.push(em(k, 34, y), em(k + 0.34, 52, mistura(y, proximo, 0.2) + 3), em(k + 0.62, 74, mistura(y, proximo, 0.6) + 2));
    if (k > 0) pontas.push(em(k, 30.5, y + 2.4));
  }
  ps.push(ps[0].clone());
  return { rota: new Curva(ps, 2), pontas };
};

export const criarMare = (): Nivel => {
  const altura = criarAltura();
  return {
    id: "mare",
    numero: 2,
    nome: "Maré",
    largura: 636,
    comprimento: 1176,
    celula: 1.5,
    agua: null,
    piso: "agua",
    atrito: 0.62,
    fitasInicio: 3,
    caminho: tracar(altura, [
      [0, 512],
      [0, 486],
      [3, 440],
      [-4, 398],
      [-16, 340],
      [-6, 290],
      [10, 236],
      [12, 180],
      [6, 130],
      ...VOO,
      [6, -404, 5],
      [14, -424, 10],
      [2, -444, 18],
      [-14, -430, 27],
      [0, -416, 37],
      [13, -430, 48],
      [0, -442, 58],
      [-4, -520, 72],
      [0, -700, 96],
    ]),
    limite: 175,
    vitrine: {
      pos: [-2, 402],
      yaw: 2.6,
      angulo: -0.55,
      distancia: 5.4,
      altura: 1,
    },
    altura: () => altura,
    cristas,
    mascara: { piso: "areia", em: areia },
    espelho: {
      altura: 0,
      areas: [
        [CALMA.x, CALMA.z, 95],
        [FAROL.x, FAROL.z, 160],
      ],
    },
    montar,
    etapas,
  };
};

const montar = (m: Mundo): void => {
  const poe = (...o: Parameters<typeof objeto>) => m.objetos.push(objeto(...o));
  const c = m.caminho;
  const em = (x: number, z: number) => c.maisPerto(x, 0, z, 0);

  // Barcos parados no alto e no meio das ondas.
  const barco = (x: number, z: number, yaw: number, incX: number, incZ: number, cor: string) =>
    poe("jangada", m.noChao(x, z, -0.25), { yaw, incX, incZ, cor });
  barco(-9, 402, 2.5, -0.1, 0.12, "#f2e3c2");
  barco(54, 452, 0.6, 0.06, -0.2, "#e9b44c");
  barco(-68, 344, 1.9, 0.3, 0.05, "#7fc4bd");
  barco(74, 284, 2.8, -0.28, 0.1, "#f2e3c2");
  barco(-58, 214, 0.9, 0.22, -0.12, "#e4772e");
  barco(64, 92, 1.3, 0, 0, "#f2e3c2");
  barco(-92, -40, 2.2, 0.3, 0.2, "#7fc4bd");
  barco(96, -190, 0.5, -0.3, 0.1, "#e9b44c");
  barco(44, -392, 0.9, 0, 0.05, "#f2e3c2");

  // Casas de palafita na beira da calma.
  for (const [x, z, yaw, cor] of [
    [-46, 128, 2.2, "#d9776b"],
    [-62, 96, 1.6, "#5fa8b8"],
    [58, 132, -2.3, "#e9b44c"],
    [74, 60, -1.2, "#8fb56a"],
    [-52, 58, 0.9, "#b98fc0"],
  ] as const) {
    poe("palafita", m.noChao(x, z), { yaw, cor });
  }
  // Botões boiando: degraus até o telhado da primeira palafita.
  poe("botao", new Vector3(-30, 0.1, 118), { cor: "#efe3cb", yaw: 0.4, esc: 0.9 });
  poe("botao", new Vector3(-37, 1.7, 124), { cor: "#3b6ea5", yaw: 1.4, esc: 0.62 });
  poe("tambor", new Vector3(-39, 0, 117), { cor: "#2f8f83", esc: 1.1 });
  for (const [x, z, cor, esc] of [
    [24, 118, "#d99a3d", 1.1],
    [36, 76, "#c9ccd6", 0.8],
    [-20, 70, "#d9776b", 1.2],
    [14, 140, "#3b6ea5", 0.7],
  ] as const) {
    poe("botao", new Vector3(x, -0.28, z), { cor, yaw: x, esc });
  }

  agulhaNoCaminho(m, em(8, 226), 4, 2.3);
  agulhaNoCaminho(m, em(-46, -72), 0, 2.6);
  const marco = (x: number, z: number, yaw: number, inc: number, esc: number) =>
    poe("agulha", m.noChao(x, z, -5), { yaw, incZ: inc, esc });
  marco(-122, 410, 0.9, 0.25, 1.5);
  marco(130, 360, 1.9, -0.2, 1.8);
  marco(-128, 150, 0.3, -0.3, 1.6);
  marco(142, -60, 1.2, 0.18, 2);
  marco(-130, -250, 2.3, 0.22, 1.7);
  poe("seguranca", m.noChao(-16, -124, -2), { yaw: 0.9, esc: 2.1, cor: "#c8ccd2" });
  poe("seguranca", m.noChao(22, -264, -2), { yaw: -0.5, esc: 1.9, cor: "#d9c08a" });
  poe("carretel", m.noChao(-108, 268, -3), { esc: 2.2, incX: 0.28, cor: "#d9776b" });
  poe("carretel", m.noChao(112, 158, -2.5), { esc: 1.7, incX: Math.PI / 2, yaw: 0.5, cor: "#3b6ea5" });
  poe("dedal", m.noChao(118, 232, -1.5), { esc: 1.7, incZ: 0.3, cor: "#b9bcc4" });

  poe("farol", new Vector3(FAROL.x, 1.2, FAROL.z));
  espalhar(
    m,
    "pedra",
    34,
    21,
    (x, z) => {
      const d = Math.hypot(x - FAROL.x, z - FAROL.z);
      return d > 15 && d < 40 && z < FAROL.z + 18;
    },
    { perto: 2, longe: 40, escMin: 0.9, escMax: 2.8, afunda: 0.4, inclina: 0.8, cores: ["#6f6a78", "#827b86", "#5e5b6b"] },
  );
  espalhar(m, "pipaCaida", 30, 23, (_, z) => z < 470, {
    perto: 7,
    longe: 90,
    escMin: 0.9,
    escMax: 1.6,
    inclina: 0.5,
    cores: ["#e4772e", "#2f9e5b", "#f2c230", "#1d6fb8", "#f4efe2", "#ef7b9a"],
  });
  espalhar(m, "alfinete", 14, 29, (_, z) => z < 440 && z > -350, {
    perto: 24,
    longe: 120,
    escMin: 0.8,
    escMax: 1.7,
    afunda: 2,
    inclina: 0.6,
    cores: ["#f2c230", "#2f9e5b", "#f4efe2", "#ef7b9a"],
  });
  for (const [x, z] of [[-18, 500], [22, 506], [-30, 514], [34, 494], [12, 522]] as const) {
    poe("palmeira", m.noChao(x, z), { yaw: x * 1.7, incZ: 0.2 * Math.sin(x), esc: 1 + 0.2 * Math.sin(z) });
  }

  // A que leva Tiê, três que só enfeitam, e a gigante, que espera no fundo.
  m.raias.push(new Raia(new Curva(VOO.map(([x, z, y]) => new Vector3(x, y, z)), 2), 7, 19, 6));
  const roda = (x: number, z: number, r: number, y: number, tam: number, s: number): void => {
    const ps = Array.from({ length: 9 }, (_, i) => {
      const a = ((i % 8) / 8) * Math.PI * 2;
      return new Vector3(x + Math.cos(a) * r, i % 8 === 0 ? 0.4 : y + 5 * Math.sin(a * 2), z + Math.sin(a) * r * 0.8);
    });
    const raia = new Raia(new Curva(ps, 3), tam, 11 + s * 3, 0, true);
    raia.cenario = true;
    m.raias.push(raia);
  };
  roda(-10, 82, 30, 16, 3.6, 0.2);
  roda(-4, 104, 38, 24, 4.4, 0.7);
  roda(4, 88, 24, 30, 3, 1);
  const { rota, pontas } = criarVolta();
  const gigante = new Raia(rota, 17, 23, 7, true);
  gigante.pos.y = -300;
  m.raias.push(gigante);
  m.nos.push(new No(new Vector3(FAROL.x, 30, FAROL.z), 11, pontas, 66, 7));

  retalho(m, "mar_vela", m.noChao(-6, 399, 1.6));
  const meio = c.ponto(em(38, -166), new Vector3());
  retalho(m, "mar_luzia", meio.setY(meio.y + 2.6));
  retalho(m, "mar_casorio", m.noChao(7, -411, 1.7));
  retalho(m, "mar_oculto1", m.noChao(118, 232, 12.6), true);
  retalho(m, "mar_oculto2", new Vector3(-46.8, 9.8, 126.8), true);
  pipaPerdida(m, "arraia", m.noChao(74, 284, 9));
  pipaPerdida(m, "raia", m.noChao(112, 158, 9));

  fitasNoTrecho(m, c, em(2, 452), em(-4, 408), 5, { chao: 1.1 });
  fitasNoTrecho(m, c, em(-8, 384), em(-16, 340), 8, { chao: 1.1, ziguezague: 5 });
  fitasEmArco(m, m.noChao(-10, 306, 3), m.noChao(-4, 262, 7), 7, 7);
  fitasNoTrecho(m, c, em(4, 254), em(12, 190), 9, { chao: 1.1, ziguezague: 6 });
  fitasNoTrecho(m, c, em(10, 150), em(6, 84), 7, { chao: 1.1 });
  const voo = m.raias[0].rota;
  const p = new Vector3();
  const t = new Vector3();
  // Fileiras para os lados: inclinar a arraia rende mais fitas.
  for (const [s0, lado] of [[40, 4], [110, -4], [190, 4], [270, -4], [335, 3.5]] as const) {
    for (let i = 0; i < 6; i++) {
      const s = s0 + i * 7;
      voo.ponto(s, p);
      voo.tangente(s, t);
      const l = Math.hypot(t.x, t.z);
      const d = lado * Math.sin((i / 5) * Math.PI);
      m.fitas.push(new Vector3(p.x - (t.z / l) * d, p.y + 2.6, p.z + (t.x / l) * d));
      m.fitaPega.push(false);
    }
  }
};

const etapas = (m: Mundo): Etapa[] => {
  const j = m.jogador;
  const no = m.nos[0];
  const arraia = m.raias[0];
  const gigante = m.raias[4];
  const acordar = () => {
    for (const r of m.raias.slice(0, 4)) r.acordar();
  };
  return [
    {
      id: "praia",
      inicio: m.noChao(0, 510),
      yaw: Math.PI,
      *roteiro(): Roteiro {
        j.travado = true;
        m.escuro = 1;
        m.escuroAlvo = 0;
        m.musica("parado");
        m.filmar(
          new Vector3(46, 62, 470),
          new Vector3(20, 48, 492),
          new Vector3(-20, 20, 330),
          new Vector3(0, 36, 500),
          8,
          44,
        );
        yield 1.4;
        m.emitir({ tipo: "titulo" });
        yield 2.4;
        yield m.fala("mar_chega");
        m.cortarCena();
        yield () => j.pos.z < 470;
        m.musica("caminho");
        yield () => j.pos.z < 455;
        m.dica("escorregar");
        yield () => m.pegou("mar_vela") || j.pos.z < 340;
        m.semDica();
        if (m.pegou("mar_vela")) m.reviver(j.pos, 70);
        m.fala("mar_vela");
        yield () => j.pos.z < 318;
        m.dica("mergulhar");
        yield () => j.mergulhando || j.pos.z < 200;
        yield 1.2;
        m.semDica();
        yield () => j.pos.z < 150;
      },
    },
    {
      id: "arraias",
      inicio: m.noChao(8, 142),
      yaw: Math.PI,
      feita: () => m.darRetalho("mar_vela"),
      *roteiro(): Roteiro {
        m.musica("parado");
        yield () => m.perto(arraia.pos, 44);
        m.fala("mar_arraia");
        m.emitir({ tipo: "som", nome: "raia", pos: arraia.pos.clone() });
        yield 2.5;
        m.dica("assobiar");
        yield () => arraia.estado !== "dormindo";
        acordar();
        m.reviver(arraia.pos, 78, 20);
        m.semDica();
        m.musica("caminho");
        m.objetivo = arraia.pos;
        yield 1.6;
        m.dica("montar");
        yield () => j.montaria === arraia;
        m.objetivo = null;
        m.musica("voo");
        m.dica("raia");
        yield 6;
        m.semDica();
        yield () => m.pegou("mar_luzia") || arraia.s > 260;
        if (m.pegou("mar_luzia")) m.fala("mar_luzia");
        yield () => arraia.chegou;
        j.desmontar();
        j.vel.set(0, 9, -11);
        arraia.estado = "livre";
        arraia.seguir([
          new Vector3(60, 30, -400),
          new Vector3(110, 50, -300),
          new Vector3(40, 46, -230),
        ]);
      },
    },
    {
      id: "farol",
      inicio: m.noChao(2, -402),
      yaw: Math.PI,
      feita: () => {
        m.darRetalho("mar_luzia");
        m.darRetalho("mar_casorio");
      },
      *roteiro(): Roteiro {
        acordar();
        m.musica("parado");
        yield 1;
        yield () => m.pegou("mar_casorio");
        m.reviver(j.pos, 34);
        yield m.fala("mar_casorio");
        m.fala("mar_no");
        m.musica("no");
        yield 2.4;
        // A gigante rompe o mar bem na frente de Tiê.
        j.travado = true;
        gigante.rota.ponto(0, gigante.pos);
        m.filmar(
          new Vector3(FAROL.x + 26, 9, FAROL.z + 62),
          new Vector3(FAROL.x + 20, 12, FAROL.z + 66),
          new Vector3(gigante.pos.x, 0, gigante.pos.z),
          new Vector3(gigante.pos.x, 7, gigante.pos.z),
          5.5,
          52,
        );
        gigante.pos.y = -32;
        yield 0.9;
        gigante.estado = "vindo";
        m.emitir({ tipo: "tremor", forca: 1 });
        m.emitir({ tipo: "som", nome: "raia", pos: gigante.pos.clone() });
        yield 4.6;
        m.cortarCena();
        m.objetivo = gigante.pos;
        m.dica("montar");
        yield () => j.montaria === gigante;
        m.objetivo = null;
        m.dica("pontas");
        yield () => no.restam < PONTAS;
        m.semDica();
        yield () => no.desfeito;
        j.fitas = j.fitasMax;
        m.ventoAlvo = 1;
        m.reviver(no.pos, 1400, 34);
        m.emitir({ tipo: "tremor", forca: 0.8 });
        m.musica("voo");
        // O farol acende e a noite cai.
        gigante.seguir([
          new Vector3(70, 46, -500),
          new Vector3(10, 62, -590),
          new Vector3(-20, 84, -720),
          new Vector3(0, 110, -900),
        ]);
        yield 1.2;
        m.sinais.farol = 1;
        m.sinais.depois = 1;
        m.emitir({ tipo: "som", nome: "luz" });
        yield 1.6;
        yield m.fala("mar_fim");
        yield () => gigante.s > 230;
        m.escuroAlvo = 1;
        yield 2.2;
      },
    },
  ];
};
