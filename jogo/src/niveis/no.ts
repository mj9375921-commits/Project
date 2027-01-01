import { Vector3 } from "three";
import { Curva, ruido, sorteio, suave } from "../sim/matematica";
import type { Etapa, Mundo, Nivel, Roteiro } from "../sim/mundo";
import { No, Raia, criarTrilho } from "../sim/entidades";
import { esfera, type Forma } from "../sim/colisao";
import { objeto } from "../sim/objetos";
import type { FuncaoAltura } from "../sim/terreno";
import { espalhar, tracar, type PontoCaminho } from "./ajuda";

/** O nó: uma bola de linha do tamanho de um morro, oca no meio. */
export const NOVELO = { pos: new Vector3(0, 95, -60), raio: 58, oco: 23 };
/** Chão dentro do novelo, onde a linha acaba. */
export const CORACAO = new Vector3(0, 88, -60);

/** Bastidores de bordado em volta do novelo. Cada um guarda um lugar da história. */
export const BASTIDORES = [
  new Vector3(66, 32, -12),
  new Vector3(66, 60, -108),
  new Vector3(-36, 84, -134),
  new Vector3(-82, 97, -46),
];
const RAIO = 9;

/** Onde Tiê chama sem ninguém responder. */
const CHAMADO = { x: 0, z: 44 };
const INICIO = { x: 0, z: 268 };

const criarAltura = (): FuncaoAltura => (x, z) => {
  const d = Math.hypot(x - NOVELO.pos.x, z - NOVELO.pos.z);
  const trilha = suave(4, 30, Math.abs(x));
  let h = 2.6 * ruido(x * 0.012, z * 0.012, 81) + 0.7 * ruido(x * 0.05, z * 0.05, 82) * trilha;
  // O peso do novelo afunda o chão em volta dele.
  h -= 9 * (1 - suave(10, 92, d));
  return h + 26 * suave(150, 236, Math.abs(x)) + 22 * suave(300, 380, Math.abs(z));
};

/** Vento que sai do último bastidor, contorna o novelo e entra nele. */
const ENTRADA: [number, number, number][] = [
  [-80, 99, -45],
  [-72, 110, -12],
  [-44, 119, 16],
  [-10, 117, 24],
  [7, 107, 2],
  [3, 97, -28],
  [0, 91.5, -47],
];

/** Fio que desce rodeando o novelo até o bastidor da mata. */
const FIO: [number, number, number][] = [
  [-44, 117, -142],
  [-66, 111, -128],
  [-83, 106, -102],
  [-87, 102, -74],
  [-83, 99.6, -52],
];

const VOO_DA_RAIA: [number, number, number][] = [
  [72, 61, -116],
  [80, 66, -142],
  [66, 78, -172],
  [30, 88, -184],
  [-8, 92, -170],
  [-30, 92, -148],
  [-36, 91, -134],
];

export const criarNo = (): Nivel => {
  const h = criarAltura();
  const alto = ([x, y, z]: [number, number, number]): PontoCaminho => [x, z, y];
  const [b1, b2, b3, b4] = BASTIDORES;
  // Ninguém atravessa o novelo antes da hora.
  const casca = esfera(NOVELO.pos, NOVELO.raio * 0.86, { piso: "pano" });
  return {
    id: "no",
    numero: 5,
    nome: "Nó",
    largura: 480,
    comprimento: 768,
    celula: 1.5,
    agua: null,
    piso: "areia",
    atrito: 1,
    fitasInicio: 12,
    caminho: tracar(h, [
      [INICIO.x, INICIO.z],
      [-7, 228],
      [8, 186],
      [-5, 146],
      [4, 108],
      [0, 72],
      [CHAMADO.x, CHAMADO.z],
      [1, CHAMADO.z - 2, 14],
      [3, CHAMADO.z - 4, 40],
      [12, 34, 49],
      [40, 14, 42],
      [b1.x - 4, b1.z + 4, b1.y + 1],
      [b1.x, b1.z - 5, b1.y + 3],
      [b1.x, b1.z - 7, b1.y + 38],
      [b1.x + 2, b1.z - 24, b1.y + 42],
      [b2.x + 2, b2.z + 30, b2.y + 9],
      [b2.x, b2.z, b2.y + 1],
      ...VOO_DA_RAIA.map(alto),
      [b3.x, b3.z, b3.y + 1],
      [b3.x - 5, b3.z - 2, b3.y + 4],
      [b3.x - 5, b3.z - 3, b3.y + 32],
      ...FIO.map(alto),
      [b4.x, b4.z, b4.y + 1],
      ...ENTRADA.slice(1).map(alto),
      [CORACAO.x, CORACAO.z + 7, CORACAO.y + 1],
      [CORACAO.x, CORACAO.z, CORACAO.y + 1],
    ]),
    limite: 150,
    vitrine: { pos: [-6, 222], yaw: 0.3, angulo: 2.7, distancia: 5.6, altura: 1.3 },
    altura: () => h,
    montar: (m) => montar(m, casca),
    etapas: (m) => etapas(m, casca),
  };
};

const montar = (m: Mundo, casca: Forma): void => {
  const poe = (...o: Parameters<typeof objeto>) => m.objetos.push(objeto(...o));
  const r = sorteio(505);
  BASTIDORES.forEach((b, i) => poe("bastidor", b, { sorte: i / 8 }));
  poe("bastidor", CORACAO, { sorte: 0.9, esc: new Vector3(1.9, 1, 1.9) });

  // Em cima de cada bastidor, um pedaço do lugar que ele guarda.
  const [b1, b2, b3, b4] = BASTIDORES;
  const sobre = (b: Vector3, x: number, z: number, y = 0) => b.clone().add(new Vector3(x, y, z));
  poe("varal", sobre(b1, -3.5, 5.6), { yaw: 0.3, esc: 0.8 });
  poe("botao", sobre(b1, 5.4, 3.4, -0.1), { esc: 0.6, cor: "#3b8ea5", incX: 0.1 });
  poe("jangada", sobre(b2, -5, 2), { yaw: 0.5, esc: 0.8 });
  poe("alfinete", sobre(b2, -6.6, -4, -1), { esc: 0.45, cor: "#ef7b9a", incZ: 0.2 });
  poe("tambor", sobre(b3, 4.6, 4.2), { esc: 0.9, cor: "#e4772e" });
  poe("poste", sobre(b3, 6.4, -3.6), { esc: 0.8 });
  poe("cogumelo", sobre(b4, -5.6, 3.6), { esc: 0.9, cor: "#8f5fb0" });
  poe("cogumelo", sobre(b4, -3.4, -6.2), { esc: 0.6, cor: "#c9566b" });
  poe("cogumelo", sobre(b4, 6.4, -3), { esc: 0.5, cor: "#3b8ea5" });

  // Restos dos outros capítulos, meio enterrados na cinza.
  const resto = (tipo: Parameters<typeof objeto>[0], x: number, z: number, afunda: number, o: Parameters<typeof objeto>[2] = {}) =>
    poe(tipo, m.noChao(x, z, -afunda), { yaw: x * 0.13 + z * 0.07, ...o });
  resto("casa", -38, 236, 1.1, { incZ: 0.16, esc: 1.1 });
  resto("varal", 22, 240, 0.3);
  resto("mesa", -17, 226, 0.3, { incX: 0.2 });
  resto("jangada", 21, 204, 0.5, { incZ: 0.34, esc: 1.4 });
  resto("palmeira", 34, 214, 0.8, { incZ: 0.3, esc: 1.4 });
  resto("palmeira", -44, 200, 0.8, { incX: 0.34, esc: 1.7 });
  resto("farol", -96, 120, 9);
  resto("agulha", 46, 158, 9, { incZ: -0.42, incX: 0.16 });
  resto("carretel", -33, 166, 2.6, { incX: 0.3, esc: 1.1, cor: "#7a6a58" });
  resto("poste", -15, 148, 0.5, { incZ: 0.24 });
  resto("poste", 19, 136, 0.5, { incZ: -0.3, incX: 0.1 });
  resto("tambor", 13, 128, 0.5, { incZ: 0.3 });
  resto("dedal", 36, 120, 1.6, { incZ: 0.4, esc: 1.2 });
  resto("arvore", 84, 96, 3, { esc: 1.1, sorte: 0.3 });
  resto("arvore", -72, 196, 3, { esc: 0.9, sorte: 0.6 });
  resto("raiz", -24, 104, 0.6, { esc: 1.2 });
  resto("cogumelo", 20, 92, 0.4, { esc: 1.1, incZ: 0.2 });
  resto("gaveta", -40, 78, 1.2, { incZ: 0.18, incX: -0.12, esc: 1.2 });
  resto("seguranca", 62, 236, 2, { esc: 1.3 });
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2;
    const d = 92 + r() * 130;
    const x = Math.sin(a) * d;
    const z = NOVELO.pos.z + Math.cos(a) * d;
    if (Math.abs(x) < 7 && z > 30) continue;
    resto("pipaCaida", x, z, -0.1, { yaw: r() * 6.28, incX: (r() - 0.5) * 0.6, incZ: (r() - 0.5) * 0.6, esc: 1.1 + r() * 1.3, sorte: r() });
  }
  espalhar(m, "botao", 30, 51, () => true, { perto: 6, longe: 90, escMin: 0.12, escMax: 0.7, afunda: 0.1, inclina: 0.7 });
  espalhar(m, "alfinete", 26, 52, () => true, { perto: 9, longe: 110, escMin: 0.6, escMax: 1.5, afunda: 2, inclina: 0.6 });

  m.colisores.adicionar(casca);

  const sobe = (base: Vector3, altura: number, raio = 5.5, forca = 14): void => {
    m.termicas.push({ base, altura, raio, forca, dormindo: true, acordada: 0, trancada: true });
  };
  sobe(m.noChao(CHAMADO.x, CHAMADO.z - 3), 54, 6.5);
  sobe(sobre(b1, 0, -5), 46);
  sobe(sobre(b3, -5, -2), 38);
  sobe(CORACAO, 150, 9, 22);

  const raia = new Raia(new Curva(VOO_DA_RAIA.map(([x, y, z]) => new Vector3(x, y, z)), 2), 7, 17, 0);
  raia.trancada = true;
  m.raias.push(raia);
  m.trilhos.push(criarTrilho(FIO.map(([x, y, z]) => new Vector3(x, y, z))));
  m.correntes.push({
    curva: new Curva(ENTRADA.map(([x, y, z]) => new Vector3(x, y, z)), 2),
    raio: 6.5,
    forca: 15,
    dormindo: true,
    acordada: 0,
    trancada: true,
  });

  // O último nó é pequeno: cabe entre duas mãos.
  const mao = CORACAO.clone().add(new Vector3(0, 1.1, 6));
  const no = new No(CORACAO.clone().add(new Vector3(0, 1.35, 0)), 0.8, [mao], 15, 99);
  no.ativo = false;
  no.aperta = true;
  no.preso = true;
  m.nos.push(no);
};

const etapas = (m: Mundo, casca: Forma): Etapa[] => {
  const j = m.jogador;
  const [subida1, subida2, subida3, saida] = m.termicas;
  const raia = m.raias[0];
  const entrada = m.correntes[0];
  const no = m.nos[0];

  /** O Vô responde, uma nota a mais de cada vez, e uma lembrança ganha cor. */
  const responder = (n: number, de: Vector3, abre: () => void): void => {
    m.sinais.assobie = 0;
    m.emitir({ tipo: "resposta", pos: de, notas: n });
    lembrar(n, abre);
  };
  const lembrar = (n: number, abre: () => void): void => {
    j.semVento = false;
    // Cada resposta acende mais uma fita.
    j.teto = n;
    m.sinais.camadas = n;
    m.reviver(n === 1 ? m.noChao(CHAMADO.x, CHAMADO.z) : BASTIDORES[n - 2], 30, 16);
    abre();
  };
  const acorda = (t: { dormindo: boolean }) => () => {
    t.dormindo = false;
  };

  /** Espera um assobio, com calma. Depois de um tempo, lembra qual é o botão. */
  function* chamar(): Roteiro {
    const ja = m.assobios;
    let t = 0;
    yield () => {
      if (++t === 420) m.dica("assobiar");
      return m.assobios > ja;
    };
    m.semDica();
  }

  /** Em cima do bastidor `i`. Quem cai volta pela linha. */
  const chegou = (i: number) => () => {
    const b = BASTIDORES[i];
    m.objetivo = raia.estado === "esperando" ? raia.pos : j.pos.y > b.y - 2 ? b : null;
    if (raia.chegou && j.montaria === raia) {
      j.desmontar();
      j.vel.multiplyScalar(0.3);
    }
    if (i > 0 && j.pos.y < BASTIDORES[i - 1].y - 12 && j.estado !== "puxao") m.resgatar();
    if (!j.noChao || !m.perto(b, RAIO + 1) || Math.abs(j.pos.y - b.y) > 1.5) return false;
    m.objetivo = null;
    return true;
  };

  const noBastidor = (i: number, id: string, abre: () => void): Etapa => ({
    id,
    inicio: BASTIDORES[i].clone(),
    yaw: Math.atan2(BASTIDORES[i].x - NOVELO.pos.x, BASTIDORES[i].z - NOVELO.pos.z) + Math.PI / 2,
    feita: () => lembrar(i + 2, abre),
    *roteiro(): Roteiro {
      m.musica("resposta");
      m.seguro.copy(BASTIDORES[i]);
      m.sinais.assobie = 1;
      yield 0.6;
      yield* chamar();
      yield 0.9;
      responder(i + 2, NOVELO.pos, abre);
      yield i < 3 ? chegou(i + 1) : () => m.perto(CORACAO, 16) && j.pos.y > CORACAO.y - 2;
    },
  });

  return [
    {
      id: "cinza",
      inicio: m.noChao(INICIO.x, INICIO.z),
      yaw: Math.PI,
      *roteiro(): Roteiro {
        j.semVento = true;
        j.teto = 0;
        j.travado = true;
        m.escuro = 1;
        m.escuroAlvo = 0;
        m.musica("vazio");
        const olha = NOVELO.pos.clone();
        m.filmar(
          new Vector3(46, 40, 352),
          new Vector3(6, 9, 292),
          olha.clone().setY(70),
          olha.clone().setY(58),
          9,
          46,
        );
        yield 1.6;
        m.emitir({ tipo: "titulo" });
        yield 4.4;
        yield m.fala("no_chega");
        m.cortarCena();
        // A rabiola apaga no caminho, uma fita de cada vez.
        const total = j.fitas;
        for (let i = 0; i < total; i++) {
          const z = 238 - (i / total) * 128;
          yield () => j.pos.z < z;
          j.fitas--;
          m.emitir({ tipo: "som", nome: "apaga" });
          if (i === 2) m.fala("no_perde");
        }
        yield () => j.pos.z < CHAMADO.z + 22;
      },
    },
    {
      id: "chamado",
      inicio: m.noChao(CHAMADO.x, CHAMADO.z + 20),
      yaw: Math.PI,
      feita: () => lembrar(1, acorda(subida1)),
      *roteiro(): Roteiro {
        j.semVento = true;
        j.teto = j.fitas = 0;
        m.musica("vazio");
        m.sinais.linhaAte = m.caminho.maisPerto(CHAMADO.x, 1, CHAMADO.z, 3);
        m.dica("assobiar");
        m.sinais.assobie = 1;
        for (const fala of ["no_assobiei", "no_denovo"] as const) {
          yield* chamar();
          yield 2.8;
          yield m.fala(fala);
        }
        yield 1.4;
        yield m.fala("no_chamei");
        yield 1.6;
        yield m.fala("no_vento");
        yield* chamar();
        yield 1.5;
        // Alguém termina o assobio.
        responder(1, NOVELO.pos, acorda(subida1));
        m.emitir({ tipo: "tremor", forca: 0.2 });
        m.sinais.linhaAte = m.caminho.total;
        m.musica("resposta");
        yield chegou(0);
      },
    },
    noBastidor(0, "lencois", acorda(subida2)),
    noBastidor(1, "mare", () => {
      raia.trancada = false;
      raia.acordar();
    }),
    noBastidor(2, "retalhos", acorda(subida3)),
    noBastidor(3, "mata", () => {
      entrada.dormindo = false;
      casca.ativo = false;
    }),
    {
      id: "nucleo",
      inicio: CORACAO.clone().add(new Vector3(0, 0, 9)),
      yaw: Math.PI,
      *roteiro(): Roteiro {
        m.musica("vazio");
        yield () => j.noChao && m.perto(CORACAO, 16);
        entrada.dormindo = true;
        m.cerca = { centro: CORACAO, raio: 15 };
        m.sinais.espelho = 1;
        j.travado = true;
        j.guia = CORACAO.clone().add(new Vector3(0, 0, 6));
        m.filmar(
          CORACAO.clone().add(new Vector3(15, 3.4, 10)),
          CORACAO.clone().add(new Vector3(9.5, 1.5, 1.2)),
          CORACAO.clone().add(new Vector3(0, 1.4, 4)),
          CORACAO.clone().add(new Vector3(0, 1.2, 0)),
          9,
          48,
        );
        yield 2.4;
        yield m.fala("no_mao");
        yield 1;
        m.cortarCena();
        no.ativo = true;
        m.dica("puxar");
        yield* afrouxar();
        // Uma mão encontra a outra, e as duas são a mesma.
        m.semDica();
        j.travado = true;
        j.guia = CORACAO.clone().add(new Vector3(0, 0, 0.5));
        m.filmar(
          CORACAO.clone().add(new Vector3(5.2, 1.7, 1.6)),
          CORACAO.clone().add(new Vector3(3.4, 1.35, 0)),
          CORACAO.clone().add(new Vector3(0, 1.1, 0.6)),
          CORACAO.clone().add(new Vector3(0, 1.1, 0)),
          6,
          42,
        );
        yield 3;
        yield m.fala("no_nos");
        // O vento volta inteiro, e o novelo se abre.
        m.emitir({ tipo: "clarao", forca: 0.9 });
        m.emitir({ tipo: "som", nome: "luz" });
        m.emitir({ tipo: "tremor", forca: 0.6 });
        m.sinais.espelho = 0;
        m.sinais.abre = 1;
        m.sinais.depois = 1;
        m.sinais.camadas = 6;
        m.ventoAlvo = 1;
        m.musica("resposta");
        m.reviver(CORACAO, 1600, 34);
        j.teto = Infinity;
        j.fitas = j.fitasMax;
        m.filmar(
          new Vector3(70, 52, 118),
          new Vector3(92, 84, 150),
          NOVELO.pos.clone(),
          NOVELO.pos.clone().setY(112),
          6,
          58,
        );
        yield 5.6;
        m.cortarCena();
        m.cerca = null;
        saida.dormindo = false;
        m.objetivo = CORACAO.clone().add(new Vector3(0, 60, 0));
        yield () => j.pos.y > CORACAO.y + 96;
        m.objetivo = null;
        m.escuroAlvo = 1;
        yield 2;
      },
    },
  ];

  /** Puxar aperta. Quem para de puxar sente a linha ceder. */
  function* afrouxar(): Roteiro {
    let apertos = 0;
    let t = 0;
    let avisou = false;
    yield () => {
      t += 1 / 60;
      const d = Math.hypot(j.pos.x - CORACAO.x, j.pos.z - CORACAO.z);
      if (no.apertos > apertos) {
        apertos = no.apertos;
        m.semDica();
        if (apertos === 1) m.fala("no_puxa");
      }
      if (!avisou && (apertos > 2 || (apertos > 0 && t > 25))) {
        avisou = true;
        m.fala("no_dica");
      }
      // Quem já aprendeu na mata vai direto até a outra mão.
      const perto = d < 2.6;
      if (no.estica < 0.04 && (perto || (apertos > 0 && j.velH < 1))) {
        no.afrouxar(m, (perto ? 0.5 : 0.24) / 60);
      }
      return no.desfeito;
    };
  }
};
