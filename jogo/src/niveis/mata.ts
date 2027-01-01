import { Vector3 } from "three";
import { Curva, mistura, ruido, sorteio, suave } from "../sim/matematica";
import type { Etapa, Mundo, Nivel, Roteiro } from "../sim/mundo";
import { No, criarOrelha } from "../sim/entidades";
import { MEDIDAS, objeto } from "../sim/objetos";
import { Leito, type FuncaoAltura, type PontoLeito } from "../sim/terreno";
import {
  espalhar,
  fita,
  fitasEmArco,
  fitasNoTrecho,
  pipaPerdida,
  retalho,
  tracar,
  type PontoCaminho,
} from "./ajuda";

/** Igarapé de cetim: desce escorregando do barranco até o fundo da mata. */
const IGARAPE: [x: number, z: number, y: number][] = [
  [0, 146, 60.5],
  [2, 128, 57],
  [16, 104, 51],
  [34, 78, 45],
  [30, 46, 38.5],
  [2, 22, 32],
  [-30, 0, 26],
  [-38, -34, 19.5],
  [-12, -62, 13.5],
  [14, -86, 8.5],
  [12, -112, 5],
];
const CALHA = 5.5;

/** Altura da mata ao longo do caminho, sem o igarapé. */
const PERFIL: [z: number, y: number][] = [
  [900, 60],
  [430, 46],
  [380, 35],
  [330, 31],
  [250, 28],
  [178.5, 27],
  [171, 62],
  ...IGARAPE.slice(0, -1).map(([, z, y]): [number, number] => [z, y + CALHA]),
  [-118, 7],
  [-150, 4],
  [-200, 3],
  [-260, 3],
  [-340, 4],
  [-420, 14],
  [-560, 26],
  [-900, 40],
];
const encosta = (z: number): number => {
  const i = Math.max(1, PERFIL.findIndex(([q]) => z >= q));
  const [z0, y0] = PERFIL[i - 1];
  const [z1, y1] = PERFIL[i];
  return mistura(y0, y1, suave(z0, z1, z));
};

/** Tronco que serve de escada até o alto do barranco. */
const ESCADA = { x: -8, z: 187, esc: 1.7 };
const DEGRAUS = 11;
/** Clareira da samaúma, onde o Vô guardou a linha. */
const CLAREIRA = { x: 0, z: -318, y: 3, raio: 44 };
const SAMAUMA = { x: 0, z: -344, esc: 2.6 };

const criarAltura = (): FuncaoAltura => {
  const natural = (x: number, z: number): number => {
    const lado = suave(34, 190, Math.abs(x + 16 * ruido(z * 0.01, 2.3, 61)));
    let h = encosta(z + 5 * ruido(x * 0.03, z * 0.004, 62) * suave(8, 40, Math.abs(x)));
    h += lado * (9 + 12 * ruido(x * 0.008, z * 0.008, 63));
    h += 1.3 * ruido(x * 0.035, z * 0.035, 64) + 0.5 * ruido(x * 0.11, z * 0.11, 65);
    return h;
  };
  const igarape = new Leito(
    IGARAPE.map(([x, z, y]): PontoLeito => ({ x, z, y, largura: 8 })),
    7,
    CALHA,
  );
  return (x, z) => {
    const h = igarape.esculpir(x, z, natural(x, z));
    const d = Math.hypot(x - CLAREIRA.x, z - CLAREIRA.z);
    return mistura(CLAREIRA.y + 0.4 * ruido(x * 0.06, z * 0.06, 66), h, suave(CLAREIRA.raio, CLAREIRA.raio + 26, d));
  };
};

/** Volta do vento por fora da samaúma, do chão até acima da copa. */
const criarSubida = (): Curva => {
  const ps = [new Vector3(0, 6, -300)];
  const n = 30;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = Math.PI * 0.16 + t * 3 * Math.PI * 2;
    const r = mistura(24, 41, suave(0.35, 1, t));
    ps.push(new Vector3(SAMAUMA.x + Math.sin(a) * r, mistura(9, 148, t), SAMAUMA.z + Math.cos(a) * r));
  }
  return new Curva(ps, 2);
};

/** Corredor entre as teias. */
const CORREDOR: [x: number, y: number, z: number][] = [
  [10, 5, -117],
  [16, 13, -136],
  [2, 19, -158],
  [-20, 18, -178],
  [-22, 15, -200],
  [0, 18, -220],
  [16, 15, -240],
  [8, 8, -262],
];

const degrau = (h: FuncaoAltura, i: number): { pos: Vector3; yaw: number } => {
  const yaw = Math.PI / 2 - i * 0.645;
  const raio = MEDIDAS.arvore.raio * 0.74 * ESCADA.esc;
  return {
    yaw,
    pos: new Vector3(
      ESCADA.x + Math.sin(yaw) * raio,
      h(ESCADA.x, ESCADA.z + 12) + 15 + i * 2.15,
      ESCADA.z + Math.cos(yaw) * raio,
    ),
  };
};

export const criarMata = (): Nivel => {
  const h = criarAltura();
  const subida = criarSubida();
  const volta: PontoCaminho[] = [];
  for (let s = 0; s <= subida.total; s += subida.total / 26) {
    const p = subida.ponto(s, new Vector3());
    volta.push([p.x, p.z, p.y]);
  }
  const degraus: PontoCaminho[] = [];
  for (let i = 0; i < DEGRAUS; i++) {
    const { pos, yaw } = degrau(h, i);
    degraus.push([pos.x + Math.sin(yaw) * 2.6, pos.z + Math.cos(yaw) * 2.6, pos.y + 1.2]);
  }
  return {
    id: "mata",
    numero: 4,
    nome: "Mata",
    largura: 480,
    comprimento: 1104,
    celula: 1.5,
    agua: null,
    piso: "folha",
    atrito: 1,
    fitasInicio: 9,
    caminho: tracar(h, [
      [4, 372],
      [-4, 346],
      [-20, 318],
      [-18, 290],
      [8, 268],
      [26, 244],
      [22, 222],
      [13, 207],
      [13, 204, h(13, 204) + 5],
      [4, 190, h(4, 190) + 10],
      ...degraus,
      [0, 172, 64.5],
      [0, 160, 65.5],
      ...IGARAPE.map(([x, z, y]): PontoCaminho => [x, z, y + 1.3]),
      ...CORREDOR.map(([x, y, z]): PontoCaminho => [x, z, y]),
      [6, -280],
      ...volta,
      [8, -408, 138],
      [0, -456, 124],
      [0, -520, 104],
    ]),
    limite: 130,
    vitrine: { pos: [-20, 316], yaw: 0.4, angulo: 2.6, distancia: 5.4, altura: 1.4 },
    altura: () => h,
    mascara: { piso: "pano", em: (x, z) => faixaDoIgarape(x, z) },
    montar: (m) => montar(m, h, subida),
    etapas: (m) => etapas(m, subida),
  };
};

/** 1 no meio do igarapé, 0 fora dele. */
const faixaDoIgarape = (() => {
  const eixo = new Curva(IGARAPE.map(([x, z]) => new Vector3(x, 0, z)), 3);
  const p = new Vector3();
  const q = new Vector3();
  return (x: number, z: number): number => {
    if (z > 152 || z < -124) return 0;
    q.set(x, 0, z);
    return 1 - suave(7.5, 9, eixo.ponto(eixo.maisPerto(x, 0, z, 0), p).distanceTo(q));
  };
})();

const montar = (m: Mundo, h: FuncaoAltura, subida: Curva): void => {
  const poe = (...o: Parameters<typeof objeto>) => m.objetos.push(objeto(...o));
  const c = m.caminho;
  const em = (x: number, z: number) => c.maisPerto(x, 0, z, 0);
  const r = sorteio(404);
  const p = new Vector3();

  poe("arvore", m.noChao(ESCADA.x, ESCADA.z, -1), { esc: ESCADA.esc, yaw: 0.4, sorte: 0.3 });
  poe("arvore", m.noChao(SAMAUMA.x, SAMAUMA.z, -2), { esc: SAMAUMA.esc, yaw: 0.5, sorte: 0.8 });
  const troncos = [
    { x: ESCADA.x, z: ESCADA.z, r: 16 },
    { x: SAMAUMA.x, z: SAMAUMA.z, r: 24 },
  ];
  for (let i = 0; i < 2600 && troncos.length < 330; i++) {
    const x = (r() - 0.5) * 380;
    const z = 430 - r() * 960;
    const esc = 0.62 + r() * r() * 0.7;
    const raio = 6.4 * esc;
    // Árvore só nasce longe da trilha, da clareira e das outras.
    c.ponto(c.maisPerto(x, 0, z, 0), p);
    const trilha = Math.hypot(p.x - x, p.z - z);
    if (trilha < 6 + raio || (z < 150 && z > -124 && trilha < 15 + raio)) continue;
    if (Math.hypot(x - CLAREIRA.x, z - CLAREIRA.z) < CLAREIRA.raio + 4) continue;
    if (z < 180 && z > 166) continue;
    if (troncos.some((q) => Math.hypot(q.x - x, q.z - z) < q.r + raio)) continue;
    troncos.push({ x, z, r: raio });
    poe("arvore", m.noChao(x, z, -1), { yaw: r() * 6.28, incX: (r() - 0.5) * 0.1, incZ: (r() - 0.5) * 0.1, esc, sorte: r() });
  }

  // Cogumelos que quicam: dois levam até o primeiro degrau.
  const CORES = ["#c9566b", "#e4772e", "#8f5fb0", "#3b8ea5", "#d9a441"];
  poe("cogumelo", m.noChao(13, 204), { esc: 1.1, cor: CORES[0] });
  poe("cogumelo", m.noChao(4.5, 191), { esc: new Vector3(1.35, 3.2, 1.35), cor: CORES[2] });
  const outros: [number, number, number, number][] = [
    [-24, 306, 0.9, 1],
    [-12, 284, 1.2, 3],
    [32, 236, 1.1, 1],
    [38, 228, 1.5, 4],
    [-12, -66, 0.1, 0],
    [30, -300, 1.3, 2],
    [-32, -304, 1.6, 0],
    [-26, -350, 1.1, 3],
    [-44, -186, 2, 4],
  ];
  for (const [x, z, esc, cor] of outros) poe("cogumelo", m.noChao(x, z), { esc, cor: CORES[cor], yaw: x });
  poe("cogumelo", m.noChao(48, 232), { esc: new Vector3(1.6, 3.6, 1.6), cor: CORES[2] });
  espalhar(m, "cogumelo", 60, 41, (x, z) => faixaDoIgarape(x, z) < 0.01 && Math.abs(z - 174) > 10, {
    perto: 5,
    longe: 46,
    escMin: 0.18,
    escMax: 0.75,
    cores: CORES,
    inclina: 0.24,
  });

  for (let i = 0; i < DEGRAUS; i++) {
    const { pos, yaw } = degrau(h, i);
    m.orelhas.push(criarOrelha(pos, yaw, 1));
  }

  // Raízes em arco sobre a trilha.
  const raiz = (x: number, z: number, yaw: number, esc: number, sorte = r()) =>
    poe("raiz", m.noChao(x, z, -0.2), { yaw, esc, sorte });
  raiz(-19, 300, 0.1, 1.2);
  raiz(17, 256, 0.8, 1.35);
  raiz(-62, 262, 0.5, 1.9);
  raiz(-25, -322, 1.2, 1.5);
  raiz(25, -326, -1.1, 1.6);
  raiz(36, -336, 0.3, 1.9);
  poe("gaveta", m.noChao(0, CLAREIRA.z + 2, 0), { esc: 1.5, yaw: Math.PI });

  // Coisas da caixa de costura perdidas entre as folhas.
  poe("botao", m.noChao(-9, 330, -0.1), { esc: 0.8, incX: 0.1, cor: "#e9b44c" });
  poe("botao", m.noChao(2, 276, -0.1), { esc: 1, incZ: -0.14, cor: "#3b8ea5" });
  poe("botao", m.noChao(27, 250, -0.1), { esc: 0.9, incX: -0.1, cor: "#f2e3c2" });
  poe("dedal", m.noChao(-34, 288, -0.4), { esc: 0.8, incZ: 0.3 });
  poe("carretel", m.noChao(46, 268, -1), { esc: 0.9, incX: 0.18, cor: "#2f8f83" });
  poe("agulha", m.noChao(-46, -296, -3), { yaw: 0.9, incZ: 0.26, esc: 0.9 });
  poe("seguranca", m.noChao(-58, -232, -2), { yaw: 0.7, esc: 1.2, cor: "#c8ccd2" });

  // Teias de linha preta: cada uma deixa passar de um lado.
  const corredor = new Curva(CORREDOR.map(([x, y, z]) => new Vector3(x, y, z)), 2);
  const t = new Vector3();
  for (let i = 0; i < 6; i++) {
    const s = 30 + i * 23;
    corredor.ponto(s, p);
    corredor.tangente(s, t);
    const lado = i % 2 ? 1 : -1;
    const fora = 4.6 * lado;
    m.teias.push({
      pos: new Vector3(p.x - t.z * fora, p.y + 0.6, p.z + t.x * fora),
      yaw: Math.atan2(t.x, t.z),
      esc: 1.15,
      rota: -1,
    });
  }
  const nova = { raio: 6, acordada: 0, dormindo: true };
  m.correntes.push({ ...nova, curva: corredor, forca: 15.5 });
  m.correntes.push({ ...nova, curva: subida, forca: 21, raio: 6.5, trancada: true });

  const no = new No(new Vector3(0, h(0, CLAREIRA.z) + 7.4, CLAREIRA.z + 1), 4.8, [m.noChao(5, CLAREIRA.z + 13, 1.2)], 44);
  no.ativo = false;
  no.aperta = true;
  m.nos.push(no);

  const fim = degrau(h, DEGRAUS - 1).pos;
  retalho(m, "mat_gaveta", new Vector3(0, h(0, 160) + 1.5, 160));
  retalho(m, "mat_choro", new Vector3(13, h(13, -98) + 1.9, -98));
  retalho(m, "mat_nasci", new Vector3(0, h(0, CLAREIRA.z) + 2, CLAREIRA.z + 10.5)).visivel = false;
  retalho(m, "mat_oculto1", m.noChao(-62, 262, 3.4 * 1.9 + 1.6), true);
  retalho(m, "mat_oculto2", m.noChao(-44, -186, MEDIDAS.cogumelo.altura * 2 + 1.4), true);
  pipaPerdida(m, "curica", m.noChao(48, 232, MEDIDAS.cogumelo.altura * 3.6 + 1.6));
  pipaPerdida(m, "pepeta", m.noChao(36, -336, 3.4 * 1.9 + 1.6));

  fitasNoTrecho(m, c, em(-4, 340), em(20, 250), 12, { chao: 1.1, ziguezague: 1.4, ondas: 2 });
  fitasEmArco(m, m.noChao(13, 204, 4), m.noChao(5, 192, 10.5), 2.6, 4);
  fitasEmArco(m, m.noChao(4.5, 191, 10), new Vector3(0, degrau(h, 0).pos.y + 1.4, ESCADA.z), 1.6, 3);
  for (let i = 1; i < DEGRAUS; i += 2) {
    const { pos, yaw } = degrau(h, i);
    fita(m, pos.clone().add(new Vector3(Math.sin(yaw) * 2, 1.2, Math.cos(yaw) * 2)));
  }
  fitasEmArco(m, fim.clone().add(new Vector3(2, 1.6, -2)), m.noChao(0, 166, 1.4), 1.4, 4);
  fitasNoTrecho(m, c, em(2, 134), em(12, -108), 34, { chao: 1, ziguezague: 3.4, ondas: 5 });
  for (const [curva, passo, sobe] of [[corredor, 11, 0], [subida, 17, 0]] as const) {
    for (let s = 14; s < curva.total - 8; s += passo) {
      const q = curva.ponto(s, new Vector3());
      q.y += sobe;
      fita(m, q);
    }
  }
  for (let i = 0; i < 9; i++) fita(m, new Vector3(6 * Math.sin(i * 0.9), 139 - i * 4.4, -396 - i * 12));
};

const etapas = (m: Mundo, subida: Curva): Etapa[] => {
  const j = m.jogador;
  const no = m.nos[0];
  const [corredor, sobe] = m.correntes;
  const nasci = m.retalhos.find((q) => q.id === "mat_nasci")!;
  // A linha acaba no nó da gaveta até ele se desfazer.
  m.sinais.linhaAte = m.caminho.maisPerto(6, no.pos.y, -286, 3);
  return [
    {
      id: "beira",
      inicio: m.noChao(2, 366),
      yaw: Math.PI,
      *roteiro(): Roteiro {
        j.travado = true;
        m.escuro = 1;
        m.escuroAlvo = 0;
        m.musica("luto");
        m.filmar(
          new Vector3(26, 82, 408),
          new Vector3(8, 56, 392),
          new Vector3(-10, 60, 250),
          new Vector3(-8, 40, 300),
          8.5,
          50,
        );
        yield 1.2;
        m.emitir({ tipo: "titulo" });
        yield 2.6;
        yield m.fala("mat_chega");
        m.cortarCena();
        const antes = m.assobios;
        yield 1.4;
        m.dica("acender");
        yield () => m.assobios > antes || j.pos.z < 300;
        yield 0.6;
        m.semDica();
        m.musica("caminho");
        yield () => j.pos.z < 282;
        m.fala("mat_ano");
        yield () => j.pos.z < 214;
      },
    },
    {
      id: "escada",
      inicio: m.noChao(20, 216),
      yaw: Math.PI,
      feita: () => m.darRetalho("mat_gaveta"),
      *roteiro(): Roteiro {
        m.musica("caminho");
        const topo = m.orelhas[DEGRAUS - 1].pos.y;
        const passou = () => j.pos.z < 168 && j.pos.y > topo - 6;
        yield () => m.perto(m.orelhas[0].pos, 20) || passou();
        m.dica("orelhas");
        yield () => j.pos.y > m.orelhas[3].pos.y || passou();
        m.semDica();
        yield passou;
        yield () => m.pegou("mat_gaveta") || j.pos.z < 138;
        if (m.pegou("mat_gaveta")) m.fala("mat_gaveta");
      },
    },
    {
      id: "igarape",
      inicio: m.noChao(0, 152),
      yaw: Math.PI,
      feita: () => m.darRetalho("mat_choro"),
      *roteiro(): Roteiro {
        m.musica("caminho");
        yield () => j.pos.z < 118;
        m.musica("voo");
        yield () => m.pegou("mat_choro") || j.pos.z < -112;
        if (m.pegou("mat_choro")) m.fala("mat_choro");
        yield () => j.pos.z < -100;
      },
    },
    {
      id: "teias",
      inicio: m.noChao(12, -104),
      yaw: Math.PI,
      *roteiro(): Roteiro {
        m.musica("caminho");
        if (corredor.dormindo) m.dica("assobiar");
        yield () => !corredor.dormindo || j.pos.z < -140;
        m.semDica();
        yield () => j.pos.z < -252;
      },
    },
    {
      id: "gaveta",
      inicio: m.noChao(8, -262),
      yaw: Math.PI,
      *roteiro(): Roteiro {
        m.musica("luto");
        yield () => j.noChao && j.pos.z < -262;
        j.travado = true;
        m.filmar(
          new Vector3(28, 12, CLAREIRA.z + 40),
          new Vector3(11, 7.5, CLAREIRA.z + 23),
          new Vector3(0, 46, SAMAUMA.z),
          new Vector3(0, 8.5, CLAREIRA.z),
          6,
          54,
        );
        yield 5.4;
        m.cortarCena();
        no.ativo = true;
        m.objetivo = no.pontas[0].casa;
        // Puxar só aperta. Quem já assobia, acerta de primeira.
        const antes = m.assobios;
        const calma = () => m.perto(no.pos, 36) && no.puxando < 0 && j.velH < 3;
        yield () => no.apertos > 0 || (m.assobios > antes && calma());
        no.ativo = false;
        no.largar();
        m.objetivo = null;
        yield 0.8;
        yield m.fala("mat_afrouxa");
        m.dica("afrouxar");
        m.sinais.assobie = 1;
        for (let i = 0; i < 3; i++) {
          const ja = m.assobios;
          yield () => m.assobios > ja && calma();
          m.semDica();
          yield 0.5;
          no.afrouxar(m, 1 / 3);
          m.emitir({ tipo: "som", nome: "afrouxa" });
          m.reviver(no.pos, 20 + i * 14, 18);
          yield 1.1;
        }
        m.sinais.assobie = 0;
        yield 1;
        nasci.visivel = true;
        m.objetivo = nasci.pos;
        yield () => nasci.pego;
        m.objetivo = null;
        yield m.fala("mat_nasci");
        // O vento volta pela raiz e sobe pelo tronco.
        m.ventoAlvo = 1;
        m.sinais.depois = 1;
        m.musica("voo");
        m.reviver(no.pos, 1500, 30);
        m.emitir({ tipo: "som", nome: "luz" });
        m.emitir({ tipo: "tremor", forca: 0.5 });
        j.fitas = j.fitasMax;
        sobe.dormindo = false;
        m.sinais.linhaAte = m.caminho.total;
        m.objetivo = subida.ponto(6, new Vector3());
        yield () => j.naCorrente > 0.3;
        m.objetivo = null;
        yield () => j.pos.y > 86;
        m.fala("mat_palavra");
        yield () => j.pos.y > 138 || j.pos.z < -400;
        yield () => j.pos.z < -470;
        m.escuroAlvo = 1;
        yield 2;
      },
    },
  ];
};
