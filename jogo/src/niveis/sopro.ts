import { Vector3 } from "three";
import { PipaDoVo, Raia } from "../sim/entidades";
import { Curva, mistura, ruido, sorteio, suave } from "../sim/matematica";
import type { Etapa, Mundo, Nivel, Roteiro } from "../sim/mundo";
import { objeto } from "../sim/objetos";
import { Leito, type FuncaoAltura, type PontoLeito } from "../sim/terreno";
import { agulhaNoCaminho, espalhar, fitasEmArco, fitasNoTrecho } from "./ajuda";

const INICIO = new Vector3(0, 62, 1000);
/** A última nuvem: uma torre com o alto plano, de frente para o sol. */
export const TOPO = new Vector3(0, 96, -890);
const RAIO_TOPO = 25;
/** Onde a pipa do Vô espera parada. */
const DESPEDIDA = new Vector3(3, TOPO.y + 12, TOPO.z - 19);

/** Rio de nuvem por onde se surfa: x, z, altura e meia largura. */
const RIO: PontoLeito[] = [
  [0, 1090, 66, 46],
  [0, 1000, 60, 36],
  [-12, 930, 55, 34],
  [-60, 850, 38, 32],
  [-96, 760, 20, 34],
  [-70, 660, 11, 40],
  [20, 560, 13, 40],
  [96, 450, 10, 40],
  [100, 340, 13, 42],
  [20, 230, 10, 40],
  [-90, 130, 12, 44],
  [-130, 0, 8, 52],
  [-70, -130, 11, 44],
  [50, -230, 9, 40],
  [118, -350, 11, 40],
  [72, -480, 14, 42],
  [0, -590, 18, 46],
  [-10, -660, 22, 40],
].map(([x, z, y, largura]) => ({ x, z, y, largura }));

/** Cúpulas encostadas umas nas outras: o desenho de toda nuvem gorda. */
const cupulas = (x: number, z: number, passo: number, semente: number): number => {
  const i0 = Math.floor(x / passo);
  const k0 = Math.floor(z / passo);
  let alto = 0;
  for (let i = i0 - 1; i <= i0 + 1; i++) {
    for (let k = k0 - 1; k <= k0 + 1; k++) {
      const r = sorteio(Math.imul(i, 7919) ^ Math.imul(k, 104729) ^ semente);
      const cx = (i + 0.2 + 0.6 * r()) * passo;
      const cz = (k + 0.2 + 0.6 * r()) * passo;
      const raio = passo * (0.66 + 0.3 * r());
      const d2 = ((x - cx) ** 2 + (z - cz) ** 2) / (raio * raio);
      if (d2 >= 1) continue;
      const b = Math.sqrt(1 - d2) * (0.5 + 0.5 * r());
      const junta = Math.max(0, 0.22 - Math.abs(alto - b));
      alto = Math.max(alto, b) + (junta * junta) / 0.88;
    }
  }
  return alto;
};

const criarAltura = (): FuncaoAltura => {
  const rio = new Leito(RIO, 46, 5);
  return (x, z) => {
    const fundo = mistura(8, 56, suave(740, 1000, z)) + 6 * ruido(x * 0.006, z * 0.006, 91);
    const grande = cupulas(x, z, 150, 11);
    const media = cupulas(x, z, 58, 12);
    const pequena = cupulas(x, z, 23, 13);
    let h = fundo + 44 * grande + 13 * media + 4.5 * pequena;
    h = rio.esculpir(x, z, h);
    // Cristas atravessadas, para pular de uma para a outra.
    h += 3.6 * Math.sin(z * 0.105 + 1.4 * ruido(x * 0.02, z * 0.01, 92)) * suave(880, 800, z) + 1.4 * media + 0.9 * pequena;
    const d = Math.hypot(x - TOPO.x, z - TOPO.z);
    const torre = TOPO.y - 78 * suave(RAIO_TOPO, 104, d) + 5 * media * suave(RAIO_TOPO, 60, d);
    return mistura(Math.max(h * suave(40, 150, d), torre), h, suave(104, 150, d));
  };
};

/** Por onde se voa: x, altura, z. A linha do avô passa aqui. */
const VOO: [x: number, y: number, z: number][] = [
  [0, 64, 1000],
  [0, 86, 980],
  [-5, 105, 952],
  [-24, 100, 908],
  [-62, 76, 850],
  [-96, 50, 770],
  [-74, 30, 668],
  [18, 27, 560],
  [92, 30, 460],
  [108, 44, 360],
  [50, 58, 262],
  [-40, 62, 180],
  [-108, 50, 90],
  [-132, 44, -4],
  [-76, 40, -128],
  [44, 36, -228],
  [114, 38, -346],
  [74, 40, -478],
  [4, 42, -588],
  [-62, 62, -660],
  [-104, 92, -744],
  [-78, 122, -836],
  [-22, 128, -884],
  [4, 112, -900],
  [0, 98, -892],
];

const vetores = (ps: [number, number, number][]): Vector3[] => ps.map(([x, y, z]) => new Vector3(x, y, z));

export const criarSopro = (): Nivel => {
  const h = criarAltura();
  return {
    id: "sopro",
    numero: 6,
    nome: "Sopro",
    largura: 960,
    comprimento: 2208,
    celula: 3,
    agua: null,
    piso: "nuvem",
    atrito: 0.55,
    fitasInicio: 15,
    caminho: vetores(VOO),
    limite: 250,
    vitrine: { pos: [0, 1000], yaw: 0.3, angulo: 2.7, distancia: 5.6, altura: 1.3 },
    altura: () => h,
    montar,
    etapas,
  };
};

const montar = (m: Mundo): void => {
  const poe = (...o: Parameters<typeof objeto>) => m.objetos.push(objeto(...o));
  const r = sorteio(606);
  const c = m.caminho;
  const em = (x: number, y: number, z: number) => c.maisPerto(x, y, z, 1);

  m.termicas.push({ base: new Vector3(0, 52, 990), altura: 52, raio: 14, forca: 19, dormindo: false, acordada: 1 });
  const rio = (i: number, k: number, forca: number, raio = 7): void => {
    m.correntes.push({ curva: new Curva(vetores(VOO.slice(i, k + 1)), 2), raio, forca, dormindo: false, acordada: 1 });
  };
  rio(0, 6, 25, 9);
  rio(8, 12, 24);
  rio(18, 24, 26);
  m.termicas.push({ base: m.noChao(-132, -6), altura: 74, raio: 11, forca: 13, dormindo: false, acordada: 1 });
  m.termicas.push({ base: m.noChao(4, -600), altura: 60, raio: 12, forca: 14, dormindo: false, acordada: 1 });

  // As agulhas da Vó costuram o céu: a linha passa no olho delas.
  for (const [x, y, z, esc] of [[-62, 76, 850, 2.1], [92, 30, 460, 1.7], [-76, 40, -128, 1.8], [-104, 92, -744, 2.4]]) {
    agulhaNoCaminho(m, em(x, y, z), 0, esc);
  }

  // Lençóis: varais do tamanho de um barco, dos dois lados do vento.
  for (let i = 0; i < 9; i++) {
    const s = mistura(em(92, 30, 460), em(-40, 62, 180), (i + 0.5) / 9);
    const p = c.ponto(s, new Vector3());
    const t = c.tangente(s, new Vector3());
    const lado = (i % 2 ? 1 : -1) * (20 + 9 * r());
    poe("varal", m.noChao(p.x - t.z * lado, p.z + t.x * lado, -1.5), {
      yaw: Math.atan2(t.x, t.z) + (r() - 0.5) * 0.9 + Math.PI / 2,
      esc: 4.4 + 1.6 * r(),
      sorte: r(),
    });
  }

  // Todas as pipas que um dia caíram.
  for (let i = 0; i < 84; i++) {
    const s = mistura(em(-40, 62, 180), em(44, 36, -228), (i + r()) / 84);
    const p = c.ponto(s, new Vector3());
    const t = c.tangente(s, new Vector3());
    const lado = (i % 2 ? 1 : -1) * (11 + 72 * r() ** 1.6);
    poe("pipaCaida", m.noChao(p.x - t.z * lado, p.z + t.x * lado, -2), {
      yaw: r() * 6.28,
      esc: 1.6 + 1.9 * r(),
      sorte: r(),
    });
  }

  // Copas de samaúma que furam a nuvem: dão para pular de uma na outra.
  for (const [x, z, sobra, esc] of [
    [-34, -176, 7, 1.3],
    [22, -214, 9, 1.5],
    [78, -290, 8, 1.4],
    [126, -362, 11, 1.7],
    [92, -440, 9, 1.4],
    [40, -520, 10, 1.5],
    [-46, -262, 12, 1.5],
    [170, -270, 14, 1.8],
    [30, -396, 10, 1.6],
    [158, -500, 13, 1.7],
    [-30, -470, 15, 1.9],
  ]) {
    poe("arvore", m.noChao(x, z, sobra - 46 * esc), { esc, yaw: r() * 6.28, sorte: r() });
  }
  espalhar(m, "alfinete", 24, 61, (_x, z) => z < 900 && z > -700, {
    perto: 15,
    longe: 60,
    escMin: 1.1,
    escMax: 2.2,
    afunda: 4,
    inclina: 0.5,
  });
  espalhar(m, "botao", 16, 62, (_x, z) => z < 900 && z > -700, {
    perto: 16,
    longe: 74,
    escMin: 1,
    escMax: 2.6,
    afunda: 0.35,
    inclina: 0.9,
    cores: ["#e9b44c", "#3b8ea5", "#f2e3c2", "#c9566b", "#4f8f5b"],
  });

  fitasNoTrecho(m, c, 40, em(-96, 50, 770), 16, { ziguezague: 3, ondas: 2 });
  fitasNoTrecho(m, c, em(-74, 30, 668), em(92, 30, 460) - 24, 14, { ziguezague: 9, ondas: 2, chao: 2.2 });
  fitasNoTrecho(m, c, em(92, 30, 460), em(-108, 50, 90), 18, { ziguezague: 4, ondas: 3 });
  for (const [a, b] of [[[-34, -176], [22, -214]], [[22, -214], [78, -290]], [[78, -290], [126, -362]], [[126, -362], [92, -440]], [[92, -440], [40, -520]]]) {
    fitasEmArco(m, m.noChao(a[0], a[1], 15), m.noChao(b[0], b[1], 15), 8, 6);
  }
  fitasNoTrecho(m, c, em(4, 42, -588) + 20, em(-22, 128, -884), 16, { ziguezague: 3, ondas: 3 });

  // As arraias saltam da nuvem como golfinhos.
  const salta = (cx: number, cz: number, rx: number, rz: number, giro: number, tamanho: number, cruzeiro: number): void => {
    const ps: Vector3[] = [];
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * Math.PI * 2 * giro + 0.4;
      const x = cx + Math.cos(g) * rx;
      const z = cz + Math.sin(g) * rz;
      ps.push(m.noChao(x, z, i % 3 === 0 ? 20 : i % 3 === 1 ? 9 : -5));
    }
    ps.push(ps[0].clone());
    const a = new Raia(new Curva(ps, 2), tamanho, cruzeiro, 9, true);
    a.cenario = true;
    a.acordar();
    m.raias.push(a);
  };
  salta(-70, 700, 46, 110, 1, 9, 21);
  salta(70, 420, 60, 150, -1, 7, 23);
  salta(-130, 20, 64, 120, 1, 6, 22);
  salta(60, -560, 74, 120, -1, 12, 22);

  m.vo = new PipaDoVo(new Curva(vetores(VOO.map(([x, y, z]) => [x, y + 6, z])), 3), 30);
};

const etapas = (m: Mundo): Etapa[] => {
  const j = m.jogador;
  const vo = m.vo!;
  const passou = (z: number) => () => j.pos.z < z;

  /** Todo vento voltou. A linha agora vai da mão de Tiê até a pipa dele. */
  const voar = (camadas: number): void => {
    j.sopro = 1;
    m.vento = m.ventoAlvo = 1;
    m.sinais.linha = 0;
    m.sinais.camadas = camadas;
    vo.alcancar(j.pos);
  };

  /** Espera o botão ficar apertado por `seg` segundos sem parar. */
  const segurar = (seg: number) => {
    let t = 0;
    let avisou = false;
    return (): boolean => {
      m.sinais.mao = m.segurando ? 1 : 0;
      if (m.segurando) {
        t += 1 / 60;
        if (avisou) m.semDica();
        avisou = false;
      } else {
        t = 0;
        if (!avisou) m.dica("segurar");
        avisou = true;
      }
      return t > seg;
    };
  };

  const voando = (id: string, [x, y, z]: [number, number, number], camadas: number, roteiro: () => Roteiro): Etapa => ({
    id,
    inicio: new Vector3(x, y, z),
    yaw: Math.PI,
    *roteiro(): Roteiro {
      voar(camadas);
      m.musica("voo");
      yield* roteiro();
    },
  });

  return [
    {
      id: "aurora",
      inicio: INICIO.clone(),
      yaw: Math.PI,
      feita: () => m.reviver(INICIO, 4000, 4000),
      *roteiro(): Roteiro {
        voar(2);
        m.reviver(INICIO, 4000, 70);
        // Sai do branco da nuvem para o sol.
        m.sinais.claro = 1;
        m.escuro = 1;
        m.escuroAlvo = 0;
        m.musica("voo");
        m.filmar(
          new Vector3(4, 61, 1012),
          new Vector3(2, 92, 972),
          new Vector3(0, 66, 992),
          new Vector3(-5, 101, 948),
          3.4,
          54,
        );
        yield 1.5;
        m.emitir({ tipo: "titulo" });
        yield 1.9;
        m.cortarCena();
        yield passou(890);
        m.fala("sop_voa");
        yield 2.3;
        vo.rir();
        m.emitir({ tipo: "resposta", pos: vo.pos.clone(), notas: 3 });
        yield passou(478);
      },
    },
    voando("varais", [92, 34, 462], 3, function* () {
      yield passou(150);
    }),
    voando("pipas", [-66, 62, 150], 4, function* () {
      yield passou(70);
      m.fala("sop_rabiola");
      yield passou(-132);
    }),
    voando("copas", [-66, 44, -138], 5, function* () {
      yield passou(-560);
    }),
    voando("subida", [18, 46, -566], 6, function* () {
      yield passou(-760);
      vo.parada = DESPEDIDA.clone();
      yield () => j.noChao && m.perto(TOPO, RAIO_TOPO);
    }),
    {
      id: "soltar",
      inicio: TOPO.clone().add(new Vector3(0, 0, 12)),
      yaw: Math.PI,
      *roteiro(): Roteiro {
        voar(6);
        vo.parada ??= DESPEDIDA.clone();
        m.musica("despedida");
        j.travado = true;
        j.guia = TOPO.clone();
        m.filmar(
          TOPO.clone().add(new Vector3(6, 1.3, 15)),
          TOPO.clone().add(new Vector3(3.4, 0.9, 9.4)),
          TOPO.clone().add(new Vector3(0, 6, -12)),
          TOPO.clone().add(new Vector3(0.6, 5.4, -12)),
          11,
          50,
        );
        yield () => Math.hypot(j.pos.x - TOPO.x, j.pos.z - TOPO.z) < 1;
        yield 1.2;
        m.sinais.segura = 1;
        yield segurar(3.2);
        for (let i = 0; i < 2; i++) {
          vo.puxa = 1;
          m.emitir({ tipo: "som", nome: "linha" });
          yield 0.42;
        }
        m.emitir({ tipo: "puxao" });
        m.fala("sop_puxoes");
        yield segurar(4.4);
        // De frente, de perto: é com ela que ele fala.
        m.filmar(
          TOPO.clone().add(new Vector3(1.45, 1.3, -3.1)),
          TOPO.clone().add(new Vector3(0.95, 1.22, -2.3)),
          TOPO.clone().add(new Vector3(-0.06, 1.14, 0)),
          TOPO.clone().add(new Vector3(-0.05, 1.18, 0)),
          10,
          36,
        );
        yield 0.9;
        m.emitir({ tipo: "voz" });
        m.fala("sop_voz");
        m.sinais.segura = 0;
        yield 1.6;
        // O jogo espera o tempo que for.
        let t = 0;
        yield () => {
          if (++t === 60 * 2.6) m.sinais.olhos = 1;
          if (t === 60 * 22) m.fala("sop_sempressa");
          return !m.segurando;
        };
        m.sinais.solta = 1;
        m.sinais.olhos = 0;
        // Vai para dentro do sol.
        vo.rumo = TOPO.clone().add(new Vector3(-16, 205, -980));
        m.emitir({ tipo: "som", nome: "solta" });
        m.musica("final");
        m.filmar(
          TOPO.clone().add(new Vector3(3.4, 0.9, 9.4)),
          TOPO.clone().add(new Vector3(2, 0.7, 11.5)),
          TOPO.clone().add(new Vector3(0.6, 5.4, -12)),
          TOPO.clone().add(new Vector3(-0.5, 5, -14)),
          13,
          50,
        );
        yield 3.2;
        m.sinais.mao = 0;
        yield 2.6;
        vo.rir();
        m.emitir({ tipo: "resposta", pos: vo.pos.clone(), notas: 2 });
        yield 7.4;
        m.sinais.claro = 1;
        m.escuroAlvo = 1;
        yield 2.4;
      },
    },
  ];
};
