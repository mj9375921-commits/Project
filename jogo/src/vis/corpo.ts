import {
  Bone,
  BufferAttribute,
  Color,
  Matrix4,
  Quaternion,
  Skeleton,
  SkinnedMesh,
  Uint16BufferAttribute,
  Vector3,
  type BufferGeometry,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { limitar, sorteio, suave } from "../sim/matematica";
import {
  elipse,
  esculpir,
  membro,
  pintar,
  tirar,
  unir,
  type Campo,
  type Mat,
} from "./escultura";
import { materialSolido } from "./material";

/** Esqueleto de Tiê na pose de origem: braços a 45 graus, olhando para +z. */
const OSSOS = [
  ["quadril", -1, 0, 0.58, 0],
  ["coluna", 0, 0, 0.69, 0],
  ["peito", 1, 0, 0.8, 0],
  ["cabeca", 2, 0, 0.95, 0],
  ["bracoE", 2, 0.1, 0.865, 0],
  ["antebracoE", 4, 0.21, 0.755, 0],
  ["maoE", 5, 0.312, 0.653, 0],
  ["bracoD", 2, -0.1, 0.865, 0],
  ["antebracoD", 7, -0.21, 0.755, 0],
  ["maoD", 8, -0.312, 0.653, 0],
  ["coxaE", 0, 0.06, 0.55, 0],
  ["canelaE", 10, 0.06, 0.31, 0],
  ["peE", 11, 0.06, 0.065, 0],
  ["coxaD", 0, -0.06, 0.55, 0],
  ["canelaD", 13, -0.06, 0.31, 0],
  ["peD", 14, -0.06, 0.065, 0],
  // Achatam para piscar.
  ["olhos", 3, 0, 1.058, 0.1],
  ["brilho", 3, 0, 1.077, 0.1],
] as const;

export type Osso = (typeof OSSOS)[number][0];
export const INDICE = Object.fromEntries(
  OSSOS.map((o, i) => [o[0], i]),
) as Record<Osso, number>;
const bind = (i: number): Vector3 =>
  new Vector3(OSSOS[i][2], OSSOS[i][3], OSSOS[i][4]);

const PELE = new Color("#b97a50");
const CORADO = new Color("#d9765a");
const CABELO = new Color("#2b1810");
const CACHO = new Color("#5a3420");
const JEANS = new Color("#587a9c");
const JEANS_CLARO = new Color("#8dabc6");
const CAMISA = "#f0e2c4";
const LINHA = "#c81e2b";

interface Peca {
  campo: Campo;
  min: [number, number, number];
  max: [number, number, number];
  passo: number;
  cor: string | ((p: Vector3, n: Vector3) => Color);
  mat: Mat;
  /** Ossos que movem a peça, ou uma função de pesos própria. */
  ossos: Osso[] | ((p: Vector3) => [number, number][]);
}

const espelhar = (f: Campo): Campo => (x, y, z) => f(Math.abs(x), y, z);

const pecas = (fina: boolean): Peca[] => {
  const k = fina ? 1 : 1.35;
  const cabeca: Campo = (() => {
    const cranio = elipse([0, 1.075, 0], [0.118, 0.13, 0.118]);
    const queixo = elipse([0, 1.012, 0.024], [0.082, 0.062, 0.082]);
    const bochecha = elipse([0.05, 1.032, 0.066], [0.04, 0.033, 0.034]);
    const nariz = elipse([0, 1.05, 0.12], [0.017, 0.013, 0.016]);
    const orelha = elipse([0.12, 1.055, -0.004], [0.013, 0.029, 0.021]);
    const pescoco = membro([0, 0.88, -0.006], [0, 0.99, 0], 0.037, 0.036);
    return (x, y, z) => {
      const a = Math.abs(x);
      let d = unir(cranio(x, y, z), queixo(x, y, z), 0.05);
      d = unir(d, bochecha(a, y, z), 0.035);
      d = unir(d, nariz(x, y, z), 0.018);
      d = unir(d, orelha(a, y, z), 0.012);
      return unir(d, pescoco(x, y, z), 0.03);
    };
  })();

  // Cabelo: uma nuvem de cachos.
  const r = sorteio(9);
  const bolas: [number, number, number, number][] = [];
  const n = 96;
  for (let i = 0; i < n; i++) {
    const t = Math.acos(1 - (2 * (i + 0.5)) / n);
    const f = Math.PI * (1 + Math.sqrt(5)) * i;
    const x = Math.sin(t) * Math.cos(f);
    const z = Math.sin(t) * Math.sin(f);
    const y = Math.cos(t);
    if (y < -0.62) continue;
    if (z > 0.52 && y < 0.42) continue;
    const s = 0.9 + r() * 0.2;
    bolas.push([
      x * 0.158 * s,
      1.135 + y * 0.142 * s,
      -0.034 + z * 0.15 * s,
      0.04 + r() * 0.016,
    ]);
  }
  const massa = elipse([0, 1.13, -0.034], [0.15, 0.137, 0.142]);
  const rosto = elipse([0, 1.035, 0.13], [0.098, 0.098, 0.088]);
  const cabelo: Campo = (x, y, z) => {
    let d = massa(x, y, z);
    for (const b of bolas) {
      const dx = x - b[0];
      const dy = y - b[1];
      const dz = z - b[2];
      const q = dx * dx + dy * dy + dz * dz;
      const alc = b[3] + 0.03;
      if (q < alc * alc) d = unir(d, Math.sqrt(q) - b[3], 0.012);
    }
    return tirar(d, rosto(x, y, z), 0.02);
  };

  const saia: Campo = (x, y, z) => {
    const t = limitar((0.86 - y) / 0.45, 0, 1);
    const a = Math.atan2(x, z);
    const pregas = Math.sin(a * 9) * 0.009 * suave(0.3, 1, t);
    const raio =
      0.082 - 0.012 * Math.sin(Math.PI * limitar(t * 2.2, 0, 1)) +
      0.088 * suave(0.3, 1, t) * (0.6 + 0.4 * t) +
      pregas;
    const d = Math.hypot(x, z * 1.22) - raio;
    return Math.max(d * 0.86, 0.405 + 0.006 * Math.sin(a * 9) - y, y - 0.845);
  };
  const tronco = (() => {
    const a = membro([0, 0.68, 0], [0, 0.83, 0], 0.072, 0.078);
    const ombro = membro([0.05, 0.852, 0], [0.12, 0.845, 0], 0.045, 0.05);
    const manga = membro([0.115, 0.85, 0], [0.172, 0.793, 0], 0.046, 0.053);
    return espelhar((x, y, z) => {
      const d = unir(a(x, y, z * 1.12), ombro(x, y, z), 0.03);
      return unir(d, manga(x, y, z), 0.02);
    });
  })();
  const braco: Campo = (() => {
    const a = membro([0.12, 0.845, 0], [0.21, 0.755, 0], 0.03, 0.026);
    const b = membro([0.21, 0.755, 0], [0.306, 0.659, 0], 0.026, 0.019);
    const mao = elipse([0.33, 0.634, 0.004], [0.03, 0.032, 0.019]);
    const dedao = membro([0.318, 0.652, 0.012], [0.337, 0.642, 0.034], 0.011, 0.009);
    return espelhar((x, y, z) => {
      let d = unir(a(x, y, z), b(x, y, z), 0.012);
      d = unir(d, mao(x, y, z), 0.016);
      return unir(d, dedao(x, y, z), 0.01);
    });
  })();
  const perna: Campo = (() => {
    const a = membro([0.058, 0.56, 0], [0.06, 0.31, 0.004], 0.056, 0.037);
    const b = membro([0.06, 0.31, 0.002], [0.06, 0.08, -0.006], 0.037, 0.026);
    const panturrilha = elipse([0.061, 0.225, -0.014], [0.034, 0.07, 0.032]);
    const pe = elipse([0.063, 0.03, 0.036], [0.035, 0.03, 0.075]);
    const calcanhar = elipse([0.06, 0.034, -0.016], [0.028, 0.033, 0.03]);
    return espelhar((x, y, z) => {
      let d = unir(a(x, y, z), b(x, y, z), 0.02);
      d = unir(d, panturrilha(x, y, z), 0.02);
      d = unir(d, pe(x, y, z), 0.03);
      return Math.max(unir(d, calcanhar(x, y, z), 0.02), -y);
    });
  })();
  const alca = espelhar(
    ((): Campo => {
      const a = membro([0.05, 0.82, 0.088], [0.062, 0.895, 0.03], 0.013, 0.013);
      const b = membro([0.062, 0.895, 0.03], [0.055, 0.88, -0.055], 0.013, 0.013);
      const c = membro([0.055, 0.88, -0.055], [0.045, 0.8, -0.083], 0.013, 0.013);
      return (x, y, z) => Math.min(a(x, y, z), b(x, y, z), c(x, y, z));
    })(),
  );
  const lenco: Campo = (x, y, z) => {
    const q = Math.hypot(x, z * 1.1) - 0.064;
    const v = Math.atan2(x, z);
    const dy = y - 0.902 - 0.012 * Math.cos(v) - 0.004 * Math.sin(v * 5);
    const anel = Math.hypot(q, dy * 0.8) - 0.026 - 0.004 * Math.sin(v * 7 + 1);
    const no = Math.hypot(x - 0.02, (y - 0.888) * 1.1, z - 0.086) - 0.024;
    return unir(anel, no, 0.015);
  };

  const c = new Color();
  return [
    {
      campo: cabeca,
      min: [-0.15, 0.87, -0.14],
      max: [0.15, 1.22, 0.16],
      passo: 0.0095 * k,
      cor: (p) => {
        const b = Math.hypot(Math.abs(p.x) - 0.062, (p.y - 1.03) * 1.2, p.z - 0.085);
        c.copy(PELE).lerp(CORADO, 0.5 * (1 - suave(0.015, 0.05, b)));
        const labio = Math.hypot(p.x * 0.8, (p.y - 1.0) * 2.6, (p.z - 0.105) * 0.8);
        return c.lerp(CORADO, 0.6 * (1 - suave(0.012, 0.026, labio)));
      },
      mat: [0.1, 0, 0, 0.25],
      ossos: ["peito", "cabeca"],
    },
    {
      campo: cabelo,
      min: [-0.25, 0.94, -0.3],
      max: [0.25, 1.37, 0.19],
      passo: 0.013 * k,
      cor: (p, nn) => {
        const f = Math.hypot(p.x / 0.2, (p.y - 1.135) / 0.185, (p.z + 0.034) / 0.19);
        return c.copy(CABELO).lerp(CACHO, suave(0.86, 1.08, f) * (0.5 + 0.5 * nn.y));
      },
      mat: [0.05, 0, 0, 0.35],
      ossos: ["cabeca"],
    },
    {
      campo: tronco,
      min: [-0.26, 0.6, -0.12],
      max: [0.26, 0.93, 0.12],
      passo: 0.012 * k,
      cor: CAMISA,
      mat: [0, 0, 0, 0.3],
      ossos: ["coluna", "peito", "bracoE", "bracoD"],
    },
    {
      campo: saia,
      min: [-0.21, 0.38, -0.18],
      max: [0.21, 0.87, 0.18],
      passo: 0.0125 * k,
      cor: (p, nn) => {
        const barra = p.y < 0.437 ? 1 : 0;
        return c
          .copy(JEANS)
          .lerp(JEANS_CLARO, barra * 0.8 + 0.12 * nn.y)
          .multiplyScalar(nn.y < -0.7 ? 0.35 : 1);
      },
      mat: [0, 0, 0, 0.2],
      ossos: (p) => {
        const baixo = suave(0.6, 0.42, p.y) * 0.72;
        const e = suave(-0.07, 0.07, p.x);
        const alto = suave(0.62, 0.72, p.y);
        const topo = suave(0.73, 0.82, p.y);
        return [
          [INDICE.quadril, (1 - baixo) * (1 - alto)],
          [INDICE.coxaE, baixo * e],
          [INDICE.coxaD, baixo * (1 - e)],
          [INDICE.coluna, alto * (1 - topo) + topo * 0.0001],
          [INDICE.peito, topo],
        ];
      },
    },
    {
      campo: alca,
      min: [-0.1, 0.77, -0.11],
      max: [0.1, 0.93, 0.12],
      passo: 0.0095 * k,
      cor: "#587a9c",
      mat: [0, 0, 0, 0],
      ossos: ["peito"],
    },
    {
      campo: braco,
      min: [-0.38, 0.58, -0.05],
      max: [0.38, 0.9, 0.06],
      passo: 0.0095 * k,
      cor: () => PELE,
      mat: [0.1, 0, 0, 0.25],
      ossos: ["bracoE", "antebracoE", "maoE", "bracoD", "antebracoD", "maoD"],
    },
    {
      campo: perna,
      min: [-0.13, -0.01, -0.08],
      max: [0.13, 0.6, 0.13],
      passo: 0.0115 * k,
      cor: () => PELE,
      mat: [0.1, 0, 0, 0.25],
      ossos: ["coxaE", "canelaE", "peE", "coxaD", "canelaD", "peD"],
    },
    {
      campo: lenco,
      min: [-0.11, 0.84, -0.11],
      max: [0.11, 0.96, 0.13],
      passo: 0.0105 * k,
      cor: LINHA,
      mat: [0.05, 0, 0.02, 0.6],
      ossos: ["peito"],
    },
    // Rosto: olhos, brilho, sobrancelhas, boca e botões da jardineira.
    ...rosto4(),
  ];
};

const rosto4 = (): Peca[] => {
  const simples = (
    campo: Campo,
    c: [number, number, number],
    raio: number,
    cor: string,
    mat: Mat,
    osso: Osso,
  ): Peca => ({
    campo,
    min: [c[0] - raio, c[1] - raio, c[2] - raio],
    max: [c[0] + raio, c[1] + raio, c[2] + raio],
    passo: raio / 7,
    cor,
    mat,
    ossos: [osso],
  });
  // Sorriso pequeno, de quem está prestando atenção.
  const boca: Campo = (x, y, z) =>
    Math.hypot(
      Math.max(0, Math.abs(x) - 0.017),
      y - 0.995 - 9 * x * x,
      z - 0.1075 + 4 * x * x,
    ) - 0.0032;
  const lista: Peca[] = [
    simples(boca, [0, 0.997, 0.106], 0.024, "#5d2418", [0, 0, 0, 0], "cabeca"),
  ];
  for (const s of [1, -1]) {
    const x = 0.043 * s;
    lista.push(
      simples(
        elipse([x, 1.064, 0.1035], [0.021, 0.03, 0.0135]),
        [x, 1.064, 0.1035],
        0.036,
        "#160c08",
        [1, 0, 0, 0],
        "olhos",
      ),
      simples(
        elipse([x + 0.007, 1.077, 0.1155], [0.0066, 0.0078, 0.0045]),
        [x + 0.007, 1.077, 0.1155],
        0.011,
        "#ffffff",
        [0, 0, 0.12, 0],
        "brilho",
      ),
      simples(
        membro(
          [0.026 * s, 1.118, 0.111],
          [0.064 * s, 1.114, 0.096],
          0.0045,
          0.0035,
        ),
        [0.045 * s, 1.113, 0.104],
        0.026,
        "#23130c",
        [0, 0, 0, 0],
        "cabeca",
      ),
      simples(
        elipse([0.05 * s, 0.818, 0.1], [0.011, 0.011, 0.006]),
        [0.05 * s, 0.818, 0.1],
        0.016,
        "#e9b44c",
        [0.6, 0, 0, 0],
        "peito",
      ),
    );
  }
  return lista;
};

const pesar = (g: BufferGeometry, ossos: Peca["ossos"]): void => {
  const p = g.getAttribute("position");
  const si = new Uint16Array(p.count * 4);
  const sw = new Float32Array(p.count * 4);
  const v = new Vector3();
  const q = new Vector3();
  const segmentos =
    typeof ossos === "function"
      ? []
      : ossos.map((o) => {
          const i = INDICE[o];
          const filho = OSSOS.findIndex((f) => f[1] === i && f[0] !== "bracoE" && f[0] !== "bracoD" && f[0] !== "olhos" && f[0] !== "brilho");
          const de = bind(i);
          const ate =
            filho >= 0
              ? bind(filho)
              : o === "cabeca"
                ? de.clone().setY(1.2)
                : o.startsWith("pe")
                  ? de.clone().add(new Vector3(0, -0.03, 0.09))
                  : de.clone().multiply(new Vector3(1.12, 0.94, 1));
          return { i, de, eixo: ate.sub(de) };
        });
  for (let k = 0; k < p.count; k++) {
    v.fromBufferAttribute(p, k);
    let ws: [number, number][];
    if (typeof ossos === "function") ws = ossos(v);
    else {
      const ds = segmentos.map((s) => {
        q.copy(v).sub(s.de);
        const t = limitar(q.dot(s.eixo) / s.eixo.lengthSq(), 0, 1);
        return q.addScaledVector(s.eixo, -t).length();
      });
      const menor = Math.min(...ds);
      ws = segmentos.map((s, i) => [
        s.i,
        Math.max(0, 1 - (ds[i] - menor) / 0.04) ** 2,
      ]);
    }
    ws.sort((a, b) => b[1] - a[1]);
    const soma = ws.slice(0, 4).reduce((s, w) => s + w[1], 0) || 1;
    for (let j = 0; j < 4; j++) {
      si[k * 4 + j] = ws[j]?.[0] ?? 0;
      sw[k * 4 + j] = (ws[j]?.[1] ?? 0) / soma;
    }
  }
  g.setAttribute("skinIndex", new Uint16BufferAttribute(si, 4));
  g.setAttribute("skinWeight", new BufferAttribute(sw, 4));
};

export const criarCorpo = (fina: boolean): SkinnedMesh => {
  const geos = pecas(fina).map((p) => {
    const g = esculpir(
      p.campo,
      new Vector3(...p.min),
      new Vector3(...p.max),
      p.passo,
    );
    pintar(g, p.cor, p.mat);
    pesar(g, p.ossos);
    return g;
  });
  const g = mergeGeometries(geos);
  const ossos = OSSOS.map(() => new Bone());
  OSSOS.forEach((o, i) => {
    const p = bind(i);
    if (o[1] >= 0) {
      p.sub(bind(o[1]));
      ossos[o[1]].add(ossos[i]);
    }
    ossos[i].position.copy(p);
  });
  const malha = new SkinnedMesh(g, materialSolido({ tie: true }));
  malha.add(ossos[0]);
  malha.updateMatrixWorld(true);
  malha.bind(new Skeleton(ossos));
  malha.castShadow = true;
  malha.frustumCulled = false;
  return malha;
};

// ------------------------------------------------------------------- pose

/** Pose completa no espaço do corpo. Mãos e pés são alvos; o resto dobra. */
export class Pose {
  readonly quadril = new Vector3(0, 0.58, 0);
  readonly giroQuadril = new Vector3();
  readonly giroColuna = new Vector3();
  readonly giroCabeca = new Vector3();
  readonly maoE = new Vector3(0.19, 0.6, 0.04);
  readonly maoD = new Vector3(-0.19, 0.6, 0.04);
  readonly peE = new Vector3(0.065, 0.065, 0);
  readonly peD = new Vector3(-0.065, 0.065, 0);
  /** Inclinação da ponta do pé. */
  readonly pontas = new Vector3();
  /** Para onde o cotovelo aponta. */
  readonly cotovelo = new Vector3(0.25, -0.35, -1);

  private partes(): Vector3[] {
    return [
      this.quadril,
      this.giroQuadril,
      this.giroColuna,
      this.giroCabeca,
      this.maoE,
      this.maoD,
      this.peE,
      this.peD,
      this.pontas,
      this.cotovelo,
    ];
  }
  private readonly lista = this.partes();

  seguir(alvo: Pose, taxa: number, dt: number): void {
    const k = 1 - Math.exp(-taxa * dt);
    for (let i = 0; i < this.lista.length; i++) {
      this.lista[i].lerp(alvo.lista[i], k);
    }
  }

  copiar(o: Pose): void {
    for (let i = 0; i < this.lista.length; i++) this.lista[i].copy(o.lista[i]);
  }
}

const mA = new Matrix4();
const mB = new Matrix4();
const e1 = new Vector3();
const e2 = new Vector3();
const e3 = new Vector3();
const raiz = new Vector3();
const dobra = new Vector3();
const alvo = new Vector3();
const eixo = new Vector3();
const polo = new Vector3();
const qPai = new Quaternion();
const qMundo = new Quaternion();
const qLocal = new Quaternion();
const qInv = new Quaternion();

/** Gira a base de origem (direção d0, dobra p0) para a base pedida. */
const girar = (
  d0: Vector3,
  p0: Vector3,
  d1: Vector3,
  p1: Vector3,
  out: Quaternion,
): Quaternion => {
  const base = (m: Matrix4, d: Vector3, p: Vector3): void => {
    e1.copy(d).normalize();
    e2.copy(p).addScaledVector(e1, -p.dot(e1)).normalize();
    e3.crossVectors(e1, e2);
    m.makeBasis(e1, e2, e3);
  };
  base(mA, d0, p0);
  base(mB, d1, p1);
  return out.setFromRotationMatrix(mB.multiply(mA.transpose()));
};

interface Membro {
  a: Bone;
  b: Bone;
  c: Bone;
  l1: number;
  l2: number;
  d1: Vector3;
  d2: Vector3;
  p0: Vector3;
}

/** Aplica uma pose no esqueleto, dobrando cotovelos e joelhos sozinho. */
export class Marionete {
  private readonly ossos: Bone[];
  private readonly membros: Membro[];

  constructor(readonly malha: SkinnedMesh) {
    this.ossos = malha.skeleton.bones;
    const m = (a: Osso, b: Osso, c: Osso, p0: Vector3): Membro => {
      const A = bind(INDICE[a]);
      const B = bind(INDICE[b]);
      const C = bind(INDICE[c]);
      return {
        a: this.ossos[INDICE[a]],
        b: this.ossos[INDICE[b]],
        c: this.ossos[INDICE[c]],
        l1: A.distanceTo(B),
        l2: B.distanceTo(C),
        d1: B.clone().sub(A).normalize(),
        d2: C.clone().sub(B).normalize(),
        p0,
      };
    };
    this.membros = [
      m("bracoE", "antebracoE", "maoE", new Vector3(0, 0, -1)),
      m("bracoD", "antebracoD", "maoD", new Vector3(0, 0, -1)),
      m("coxaE", "canelaE", "peE", new Vector3(0, 0, 1)),
      m("coxaD", "canelaD", "peD", new Vector3(0, 0, 1)),
    ];
  }

  osso(o: Osso): Bone {
    return this.ossos[INDICE[o]];
  }

  aplicar(p: Pose): void {
    const o = this.ossos;
    o[0].position.copy(p.quadril);
    o[0].rotation.set(p.giroQuadril.x, p.giroQuadril.y, p.giroQuadril.z, "YXZ");
    const c = p.giroColuna;
    o[1].rotation.set(c.x * 0.45, c.y * 0.45, c.z * 0.45, "YXZ");
    o[2].rotation.set(c.x * 0.55, c.y * 0.55, c.z * 0.55, "YXZ");
    o[3].rotation.set(p.giroCabeca.x, p.giroCabeca.y, p.giroCabeca.z, "YXZ");
    for (let i = 0; i < 4; i++) o[i].updateMatrix();

    const lados = [p.maoE, p.maoD, p.peE, p.peD];
    for (let i = 0; i < 4; i++) {
      const m = this.membros[i];
      // Raiz e giro do pai no espaço do corpo.
      const pai = m.a.parent as Bone;
      mA.copy(o[0].matrix);
      if (pai === o[2]) mA.multiply(o[1].matrix).multiply(o[2].matrix);
      raiz.copy(m.a.position).applyMatrix4(mA);
      qPai.setFromRotationMatrix(mA);

      alvo.copy(lados[i]).sub(raiz);
      const d = limitar(alvo.length(), 0.05, (m.l1 + m.l2) * 0.998);
      eixo.copy(alvo).normalize();
      if (i < 2) {
        polo.copy(p.cotovelo);
        if (i === 1) polo.x *= -1;
      } else {
        polo.set(i === 2 ? 0.12 : -0.12, 0.1, 1);
        // O joelho aponta para onde o quadril aponta.
        polo.applyQuaternion(qPai);
      }
      polo.addScaledVector(eixo, -polo.dot(eixo)).normalize();
      const x = (m.l1 * m.l1 - m.l2 * m.l2 + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(0, m.l1 * m.l1 - x * x));
      dobra.copy(eixo).multiplyScalar(x).addScaledVector(polo, h);

      girar(m.d1, m.p0, dobra, polo, qMundo);
      qInv.copy(qPai).invert();
      m.a.quaternion.copy(qInv).multiply(qMundo);
      qInv.copy(qMundo).invert();
      alvo.copy(eixo).multiplyScalar(d).sub(dobra);
      girar(m.d2, m.p0, alvo, polo, qLocal);
      m.b.quaternion.copy(qInv).multiply(qLocal);
      if (i >= 2) {
        // Pé alinhado com o corpo, mais a ponta pedida pela pose.
        qInv.copy(qLocal).invert();
        const pe = i === 2 ? p.pontas.x : p.pontas.y;
        qMundo.setFromAxisAngle(e1.set(1, 0, 0), pe);
        qPai.copy(o[0].quaternion);
        // Só o giro em torno do eixo vertical passa do quadril para o pé.
        const y = Math.atan2(
          2 * (qPai.w * qPai.y + qPai.x * qPai.z),
          1 - 2 * (qPai.y * qPai.y + qPai.x * qPai.x),
        );
        qPai.setFromAxisAngle(e1.set(0, 1, 0), y + p.pontas.z * (i === 2 ? 1 : -1));
        m.c.quaternion.copy(qInv).multiply(qPai).multiply(qMundo);
      }
    }
  }
}
