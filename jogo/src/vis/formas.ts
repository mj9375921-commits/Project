import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Euler,
  LatheGeometry,
  Matrix4,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  BufferAttribute,
} from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";
import { limitar, ruido, sorteio, suave } from "../sim/matematica";
import { MEDIDAS, type TipoObjeto } from "../sim/objetos";
import {
  FOSCO,
  elipse,
  esculpir,
  pintar,
  tirar,
  unir,
  type Mat,
} from "./escultura";
import { geometriaPipa } from "./pipa";

/** Pintado de branco puro: recebe a cor de cada instância. */
export const TINTA = "#ffffff";
const METAL: Mat = [0.6, 0.92, 0, 0];
const PANO: Mat = [0, 0, 0, 0.8];
const MADEIRA: Mat = [0.12, 0, 0, 0];

type V3 = [number, number, number];

export const mover = (
  g: BufferGeometry,
  p: V3,
  giro: V3 = [0, 0, 0],
  esc: V3 | number = 1,
): BufferGeometry => {
  const e = typeof esc === "number" ? new Vector3(esc, esc, esc) : new Vector3(...esc);
  return g.applyMatrix4(
    new Matrix4().compose(
      new Vector3(...p),
      new Quaternion().setFromEuler(new Euler(...giro)),
      e,
    ),
  );
};

export const juntar = (gs: BufferGeometry[]): BufferGeometry =>
  mergeGeometries(
    gs.map((g) => {
      g.deleteAttribute("uv");
      return g.index ? g : mergeVertices(g);
    }),
  );

export const torno = (perfil: [number, number][], lados: number): BufferGeometry =>
  new LatheGeometry(
    perfil.map(([r, y]) => new Vector2(r, y)),
    lados,
  );

export const tubo = (
  pontos: Vector3[],
  raio: number,
  passos: number,
  lados = 8,
  fechado = false,
): BufferGeometry =>
  new TubeGeometry(new CatmullRomCurve3(pontos, fechado), passos, raio, lados, fechado);

const c = new Color();
/** Cor com manchas suaves, para nada parecer plástico. */
export const manchada =
  (hex: string, forca = 0.12, escala = 1.3) =>
  (p: Vector3): Color => {
    const r = ruido(p.x * escala + p.y * 0.7, p.z * escala + p.y * escala, 3);
    return c.set(hex).multiplyScalar(1 + r * forca);
  };

const agulha = (): BufferGeometry => {
  const m = MEDIDAS.agulha;
  const corpo = elipse([0, m.olho, 0], [m.olhoLargura + 0.75, m.olhoAltura + 2.6, 0.85]);
  const olho = sulco(m.olhoLargura * 0.72, m.olhoAltura - 0.5, m.olho);
  const topo = esculpir(
    (x, y, z) => {
      const haste = Math.hypot(x, z) - m.raio * suave(-6, 22, y) - 0.02;
      const d = unir(corpo(x, y, z), Math.max(haste, y - m.olho + 4), 1.4);
      return tirar(d, olho(x, y), 0.35);
    },
    new Vector3(-2.8, 24, -1.3),
    new Vector3(2.8, 41, 1.3),
    0.24,
  );
  const perfil: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const y = -4 + (i / 10) * 28.6;
    perfil.push([m.raio * suave(-6, 22, y) + 0.02, y]);
  }
  return juntar([
    pintar(topo, "#d5d9e0", METAL),
    pintar(torno(perfil, 14), "#d5d9e0", METAL),
  ]);
};

/** Furo comprido, na direção z. */
const sulco =
  (l: number, a: number, yc: number) =>
  (x: number, y: number): number =>
    Math.hypot(x, Math.max(0, Math.abs(y - yc) - a)) - l;

const botao = (): BufferGeometry => {
  const { raio, espessura } = MEDIDAS.botao;
  const furos: [number, number][] = [
    [0.55, 0.55],
    [-0.55, 0.55],
    [0.55, -0.55],
    [-0.55, -0.55],
  ];
  const g = esculpir(
    (x, y, z) => {
      const r = Math.hypot(x, z);
      const yy = y - espessura / 2;
      const borda = Math.hypot(Math.max(0, r - raio + 0.3), Math.max(0, Math.abs(yy) - 0.06)) - 0.29;
      let d = borda;
      // Prato fundo no meio.
      d = tirar(d, Math.hypot(r * 0.22, yy - 0.52) - 0.42, 0.12);
      for (const [fx, fz] of furos) d = tirar(d, Math.hypot(x - fx, z - fz) - 0.26, 0.08);
      return d;
    },
    new Vector3(-raio - 0.1, -0.1, -raio - 0.1),
    new Vector3(raio + 0.1, espessura + 0.15, raio + 0.1),
    0.13,
  );
  const fio = (a: [number, number], b: [number, number]): BufferGeometry =>
    pintar(
      tubo(
        [
          new Vector3(a[0], 0.1, a[1]),
          new Vector3(a[0] * 0.7 + b[0] * 0.3, 0.62, a[1] * 0.7 + b[1] * 0.3),
          new Vector3(a[0] * 0.3 + b[0] * 0.7, 0.62, a[1] * 0.3 + b[1] * 0.7),
          new Vector3(b[0], 0.1, b[1]),
        ],
        0.11,
        10,
        6,
      ),
      "#f0e2c4",
    );
  return juntar([
    pintar(g, TINTA, [0.55, 0, 0, 0.1]),
    fio(furos[0], furos[3]),
    fio(furos[1], furos[2]),
  ]);
};

const carretel = (): BufferGeometry => {
  const m = MEDIDAS.carretel;
  const aba = (y: number): BufferGeometry =>
    pintar(
      torno(
        [
          [0, y],
          [m.raio - 0.25, y],
          [m.raio, y + 0.22],
          [m.raio, y + m.aba - 0.22],
          [m.raio - 0.25, y + m.aba],
          [1.1, y + m.aba],
          [1, y + m.aba - 0.3],
          [0, y + m.aba - 0.3],
        ],
        36,
      ),
      (p) => {
        const r = Math.hypot(p.x, p.z);
        return c
          .set("#c79a62")
          .multiplyScalar(0.92 + 0.1 * Math.sin(r * 7 + ruido(p.x, p.z, 2) * 3) + (r < 1.2 ? -0.5 : 0));
      },
      MADEIRA,
    );
  const perfil: [number, number][] = [];
  const voltas = 24;
  const alto = m.altura - 2 * m.aba;
  for (let i = 0; i <= voltas * 4; i++) {
    const t = i / (voltas * 4);
    const barriga = 0.35 * Math.sin(t * Math.PI);
    perfil.push([
      m.alma - 0.32 + barriga + 0.13 * Math.abs(Math.sin(t * voltas * Math.PI)),
      m.aba + t * alto,
    ]);
  }
  return juntar([
    aba(0),
    aba(m.altura - m.aba),
    pintar(torno(perfil, 26), TINTA, [0.12, 0, 0, 0.1]),
  ]);
};

const dedal = (): BufferGeometry => {
  const m = MEDIDAS.dedal;
  const g = esculpir(
    (x, y, z) => {
      const r = Math.hypot(x, z);
      const largo = m.raio - 0.09 * y - 0.05;
      const alto = m.altura - 1.1;
      let d = y > alto ? Math.hypot(r, (y - alto) * (largo / 1.1)) - largo : r - largo;
      d = Math.max(d, -y);
      d = unir(d, Math.hypot(Math.max(0, r - m.raio + 0.12), (y - 0.3) * 0.9) - 0.26, 0.1);
      // Covinhas em fileiras.
      if (y > 1.3 && r > 1) {
        const linha = Math.round((y - 1.6) / 0.62);
        const cy = 1.6 + linha * 0.62;
        const n = 26;
        const a = (Math.atan2(x, z) / (Math.PI * 2)) * n + (linha % 2) * 0.5;
        const da = ((a - Math.round(a)) / n) * Math.PI * 2 * r;
        d = tirar(d, Math.hypot(da, y - cy, r - largo - 0.05) - 0.2, 0.05);
      }
      return d * 0.8;
    },
    new Vector3(-m.raio - 0.3, -0.2, -m.raio - 0.3),
    new Vector3(m.raio + 0.3, m.altura + 0.3, m.raio + 0.3),
    0.17,
  );
  return pintar(g, "#cfd2d8", [0.5, 0.85, 0, 0]);
};

const alfinete = (): BufferGeometry => {
  const m = MEDIDAS.alfinete;
  return juntar([
    pintar(
      mover(new CylinderGeometry(m.raio, m.raio * 0.8, m.altura + 1, 8), [0, m.altura / 2 - 0.5, 0]),
      "#d5d9e0",
      METAL,
    ),
    pintar(
      mover(new SphereGeometry(m.cabeca, 22, 16), [0, m.altura, 0]),
      TINTA,
      [1, 0, 0, 0.35],
    ),
  ]);
};

const seguranca = (): BufferGeometry => {
  const p: Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = (i / 24) * Math.PI;
    p.push(new Vector3(Math.cos(t) * 11, Math.sin(t) * 12 - (i === 0 || i === 24 ? 3 : 0), 0));
  }
  const mola: Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 5;
    mola.push(new Vector3(-10.6 + Math.cos(t) * 1.5, 1.6 + Math.sin(t) * 1.5, (i / 40 - 0.5) * 2));
  }
  return juntar([
    pintar(tubo(p, 0.55, 60, 10), "#d9c07a", METAL),
    pintar(tubo(mola, 0.4, 60, 8), "#d9c07a", METAL),
    pintar(
      mover(new SphereGeometry(1, 18, 12), [10.9, 2.4, 0], [0, 0, -0.1], [1.5, 3.4, 1.3]),
      "#d9c07a",
      METAL,
    ),
  ]);
};

/** Pipa no chão: metade da cor da instância, metade cru. */
const pipaCaida = (): BufferGeometry => {
  const g = geometriaPipa();
  const cru = new Color("#f4ead2");
  const cor = g.getAttribute("cor") as BufferAttribute;
  const uv = g.getAttribute("aUv") as BufferAttribute;
  for (let i = 0; i < cor.count; i++) {
    const x = uv.getX(i);
    const y = uv.getY(i);
    if (x > 0.5 !== y > 0.706) cor.setXYZ(i, cru.r, cru.g, cru.b);
  }
  g.deleteAttribute("aUv");
  const r = sorteio(4);
  const p: Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    p.push(new Vector3((r() - 0.5) * 0.4, -0.74 - i * 0.24, 0.02 + r() * 0.05));
  }
  const partes = [g, pintar(tubo(p, 0.012, 30, 4), "#efe3cb")];
  for (let i = 1; i < 10; i += 1) {
    const laco = new BoxGeometry(0.2, 0.09, 0.015);
    partes.push(
      pintar(mover(laco, [p[i].x, p[i].y, p[i].z], [0, 0, (r() - 0.5) * 1.6]), i % 2 ? TINTA : "#f4ead2", PANO),
    );
  }
  return juntar(partes);
};

const varal = (): BufferGeometry => {
  const partes: BufferGeometry[] = [];
  for (const x of [-3.4, 3.4]) {
    partes.push(
      pintar(mover(new CylinderGeometry(0.06, 0.08, 2.7, 8), [x, 1.2, 0]), manchada("#8d6a48"), MADEIRA),
    );
  }
  const corda = (x: number): number => 2.42 - 0.24 * (1 - (x / 3.4) ** 2);
  const p: Vector3[] = [];
  for (let i = 0; i <= 12; i++) {
    const x = -3.4 + (i / 12) * 6.8;
    p.push(new Vector3(x, corda(x), 0));
  }
  partes.push(pintar(tubo(p, 0.014, 24, 5), "#e9dcc0"));
  const pecas: [number, number, number, string][] = [
    [-2.1, 1.7, 1.55, "#fbf6ea"],
    [0.1, 1.9, 1.7, "#f6efe0"],
    [2.2, 1.2, 1.1, "#8fb8d6"],
  ];
  for (const [x, l, a, cor] of pecas) {
    const nx = 10;
    const ny = 10;
    const g = new BoxGeometry(l, a, 0.012, nx, ny, 1);
    const pos = g.getAttribute("position") as BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i);
      const v = 0.5 - pos.getY(i) / a;
      pos.setZ(i, pos.getZ(i) + Math.sin(u * 5.5 + x) * 0.05 * (0.3 + v));
      pos.setY(i, corda(x + u) - v * a);
    }
    mover(g, [x, 0, 0]);
    g.computeVertexNormals();
    partes.push(pintar(g, cor, PANO, (q) => 0.42 * limitar((2.3 - q.y) / 1.5, 0, 1) ** 1.3));
  }
  return juntar(partes);
};

const mesa = (): BufferGeometry => {
  const p: BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    p.push(
      pintar(
        mover(new BoxGeometry(2.6, 0.07, 0.28), [0, 0.96, -0.45 + i * 0.3], [0, 0, 0]),
        manchada("#a97c52", 0.25, 2),
        MADEIRA,
      ),
    );
  }
  for (const x of [-1.15, 1.15]) {
    for (const z of [-0.45, 0.45]) {
      p.push(pintar(mover(new BoxGeometry(0.1, 0.95, 0.1), [x, 0.47, z]), manchada("#8d6543"), MADEIRA));
    }
  }
  // Coisas de quem faz pipa: varetas, carretel, tesoura e papel.
  for (let i = 0; i < 5; i++) {
    p.push(
      pintar(
        mover(new CylinderGeometry(0.012, 0.012, 1.1, 5), [-0.55 + i * 0.03, 1.01, -0.3 + i * 0.035], [0, 0.1 * i, Math.PI / 2]),
        "#d8b273",
      ),
    );
  }
  p.push(
    pintar(mover(new CylinderGeometry(0.075, 0.075, 0.14, 14), [0.95, 1.07, -0.3]), "#c81e2b", [0.1, 0, 0, 0]),
    pintar(mover(new CylinderGeometry(0.095, 0.095, 0.02, 14), [0.95, 1.0, -0.3]), "#c79a62", MADEIRA),
    pintar(mover(new CylinderGeometry(0.095, 0.095, 0.02, 14), [0.95, 1.15, -0.3]), "#c79a62", MADEIRA),
    pintar(mover(new BoxGeometry(0.4, 0.006, 0.32), [0.72, 1.0, 0.24], [0, 0.4, 0]), "#e9b44c", PANO),
    pintar(mover(new BoxGeometry(0.36, 0.006, 0.3), [0.66, 1.007, 0.2], [0, -0.2, 0]), "#f4ead2", PANO),
  );
  return juntar(p);
};

const casa = (): BufferGeometry => {
  const p: BufferGeometry[] = [];
  const cal = manchada("#f3ecdd", 0.07, 0.9);
  const azul = "#4d86a8";
  const L = 3.2;
  const F = 2.4;
  const A = 2.7;
  // Paredes, com porta aberta na frente (+z).
  const parede = (g: BufferGeometry, pos: V3, giro: V3 = [0, 0, 0]) =>
    p.push(pintar(mover(g, pos, giro), cal));
  parede(new BoxGeometry(L * 2, A, 0.22), [0, A / 2, -F]);
  parede(new BoxGeometry(0.22, A, F * 2), [-L, A / 2, 0]);
  parede(new BoxGeometry(0.22, A, F * 2), [L, A / 2, 0]);
  parede(new BoxGeometry(L - 0.55, A, 0.22), [-L + (L - 0.55) / 2, A / 2, F]);
  parede(new BoxGeometry(L - 0.55, A, 0.22), [L - (L - 0.55) / 2, A / 2, F]);
  parede(new BoxGeometry(1.1, 0.55, 0.22), [0, A - 0.27, F]);
  // Faixa azul no pé da parede.
  for (const s of [-1, 1]) {
    p.push(
      pintar(mover(new BoxGeometry(L - 0.52, 0.55, 0.05), [s * (L - (L - 0.55) / 2), 0.3, F + 0.12]), azul),
      pintar(mover(new BoxGeometry(0.05, 0.55, F * 2 + 0.2), [s * (L + 0.12), 0.3, 0]), azul),
    );
  }
  // Oitões e telhado de duas águas.
  const alto = 1.35;
  for (const x of [-L, L]) {
    const g = new BufferGeometry();
    const d = 0.11;
    const v = [
      [x - d, A, -F], [x - d, A, F], [x - d, A + alto, 0],
      [x + d, A, F], [x + d, A, -F], [x + d, A + alto, 0],
    ].flat();
    g.setAttribute("position", new BufferAttribute(new Float32Array(v), 3));
    g.setIndex([0, 1, 2, 3, 4, 5]);
    g.computeVertexNormals();
    p.push(pintar(g, cal));
  }
  const incl = Math.atan2(alto + 0.12, F + 0.55);
  const comp = Math.hypot(alto + 0.12, F + 0.55);
  const r = sorteio(12);
  for (const s of [-1, 1]) {
    // Forro por baixo das telhas.
    p.push(
      pintar(
        mover(
          new BoxGeometry(2 * L + 0.9, 0.06, comp),
          [0, A + alto / 2 + 0.06, (s * (F + 0.55)) / 2],
          [s * incl, 0, 0],
        ),
        "#8a4a33",
      ),
    );
    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 6; j++) {
        const g = new CylinderGeometry(0.17, 0.2, comp / 6 + 0.12, 7, 1, true, -Math.PI / 2, Math.PI);
        // Telha de barro: meio cano deitado na água do telhado.
        const x = -L - 0.42 + (i / 23) * (2 * L + 0.84);
        const t = (j + 0.5) / 6;
        const tom = 0.82 + r() * 0.36;
        mover(g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
        const m = new Matrix4()
          .makeRotationY(s > 0 ? 0 : Math.PI)
          .multiply(new Matrix4().makeTranslation(x * s, A + alto + 0.08 - Math.sin(incl) * comp * t + 0.02 * r(), Math.cos(incl) * comp * t))
          .multiply(new Matrix4().makeRotationX(incl));
        g.applyMatrix4(m);
        p.push(pintar(g, () => c.set("#b9653f").multiplyScalar(tom), [0.05, 0, 0, 0]));
      }
    }
  }
  p.push(pintar(mover(new CylinderGeometry(0.2, 0.2, 2 * L + 1, 8), [0, A + alto + 0.12, 0], [0, 0, Math.PI / 2]), "#a5573a"));
  // Porta azul encostada para fora e interior escuro e morno.
  p.push(
    pintar(mover(new BoxGeometry(0.06, 2.1, 1.02), [-0.56, 1.07, F + 0.55], [0, -0.25, 0]), azul, MADEIRA),
    pintar(mover(new BoxGeometry(2 * L - 0.3, 0.06, 2 * F - 0.3), [0, 0.1, 0]), "#8a6242"),
    pintar(mover(new BoxGeometry(2 * L - 0.4, A - 0.1, 0.05), [0, A / 2, -F + 0.2]), "#7d6a58"),
  );
  // Janelas com veneziana.
  for (const s of [-1, 1]) {
    const x = s * 2.0;
    p.push(
      pintar(mover(new BoxGeometry(0.95, 1.0, 0.06), [x, 1.6, F + 0.1]), "#2c3a4a", [0.6, 0, 0, 0]),
      pintar(mover(new BoxGeometry(1.12, 0.09, 0.2), [x, 1.06, F + 0.16]), azul, MADEIRA),
      pintar(mover(new BoxGeometry(1.12, 0.09, 0.12), [x, 2.14, F + 0.14]), azul, MADEIRA),
    );
    for (const k of [-1, 1]) {
      p.push(pintar(mover(new BoxGeometry(0.5, 1.02, 0.05), [x + k * 0.74, 1.6, F + 0.17], [0, k * -0.35, 0]), azul, MADEIRA));
      for (let i = 0; i < 6; i++) {
        p.push(pintar(mover(new BoxGeometry(0.4, 0.04, 0.09), [x + k * 0.74, 1.2 + i * 0.155, F + 0.19], [0, k * -0.35, 0]), "#3f7392", MADEIRA));
      }
    }
  }
  // Alpendre: piso e degrau.
  p.push(
    pintar(mover(new BoxGeometry(6.8, 0.26, 2.4), [0, 0.15, 3.5]), manchada("#cdbb9d", 0.1)),
    pintar(mover(new BoxGeometry(1.7, 0.16, 0.5), [0, 0.06, 4.9]), manchada("#c0ad8d", 0.1)),
  );
  // Vasos com flor.
  for (const x of [-2.9, 2.95]) {
    p.push(pintar(mover(torno([[0, 0], [0.2, 0], [0.27, 0.36], [0.31, 0.38], [0.31, 0.44], [0.24, 0.44]], 14), [x, 0.28, 4.2]), "#b9653f"));
    for (let i = 0; i < 14; i++) {
      const a = r() * 6.3;
      const h = 0.35 + r() * 0.35;
      p.push(
        pintar(mover(new SphereGeometry(0.1, 7, 5), [x + Math.cos(a) * 0.17, 0.6 + h * 0.6, 4.2 + Math.sin(a) * 0.17], [0, 0, 0], [1, 0.7, 1]), i % 3 ? "#5f8f4e" : "#f2c14e", [0, 0, 0, 0.5], 0.03),
      );
    }
  }
  return juntar(p);
};

const palmeira = (): BufferGeometry => {
  const p: BufferGeometry[] = [];
  const pontos: Vector3[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    pontos.push(new Vector3(0.5 * t * t, -0.6 + 7.1 * t, 0));
  }
  const tronco = tubo(pontos, 0.17, 28, 9);
  const pos = tronco.getAttribute("position") as BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = limitar((y + 0.6) / 7.1, 0, 1);
    const k = 1.35 - 0.55 * t + 0.07 * Math.sin(y * 13);
    const cx = 0.5 * t * t;
    pos.setX(i, cx + (pos.getX(i) - cx) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  tronco.computeVertexNormals();
  p.push(pintar(tronco, (q) => c.set("#a78a68").multiplyScalar(0.82 + 0.2 * Math.sin(q.y * 13)), MADEIRA));
  const r = sorteio(3);
  const verde = new Color("#6f9a45");
  const claro = new Color("#b7c765");
  for (let f = 0; f < 13; f++) {
    const a = (f / 13) * Math.PI * 2 + r() * 0.3;
    const sobe = 0.75 - (f % 3) * 0.42;
    const comp = 3.1 + r() * 0.7;
    const v: number[] = [];
    const ix: number[] = [];
    const n = 26;
    const nerv = (d: number): number => d * sobe - 0.21 * d * d;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const d = comp * t;
      const larg = 0.85 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.16)) + 0.08;
      // Folíolo fino, caído, um de cada lado da nervura.
      for (const s of [-1, 1]) {
        const b = v.length / 3;
        const ponta = d + 0.34 + 0.2 * r();
        v.push(d - 0.05, nerv(d), 0, d + 0.1, nerv(d + 0.1), 0);
        v.push(ponta, nerv(ponta) - larg * (0.42 + 0.25 * r()), s * larg);
        ix.push(b, b + 1, b + 2);
      }
    }
    // Nervura.
    for (let i = 0; i <= 6; i++) {
      const d = (comp * i) / 6;
      const b = v.length / 3;
      const e = 0.035 * (1 - i / 7);
      v.push(d, nerv(d) + e, 0, d, nerv(d) - e, e, d, nerv(d) - e, -e);
      if (i < 6) {
        for (let k = 0; k < 3; k++) {
          const k1 = (k + 1) % 3;
          ix.push(b + k, b + k1, b + 3 + k, b + k1, b + 3 + k1, b + 3 + k);
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(v), 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    pintar(g, (q) => c.copy(verde).lerp(claro, limitar(q.x / 4, 0, 1) * 0.8), [0.12, 0, 0, 0.85], (q) => 0.07 * Math.max(0, q.x) ** 1.3 * 0.6);
    mover(g, [0.5, 6.45, 0], [0, a, 0]);
    p.push(g);
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26;
    p.push(pintar(mover(new SphereGeometry(0.16, 9, 7), [0.5 + Math.cos(a) * 0.22, 6.25, Math.sin(a) * 0.22]), "#7a5a34", [0.2, 0, 0, 0]));
  }
  return juntar(p);
};

/** Alfineteiro: tomate de pano com gomos. */
const tambor = (): BufferGeometry => {
  const { raio, altura } = MEDIDAS.tambor;
  const g = new SphereGeometry(1, 40, 22);
  const pos = g.getAttribute("position") as BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const a = Math.atan2(x, z);
    const gomo = 1 - 0.09 * (1 - Math.abs(Math.sin(a * 4))) ** 2;
    const chato = Math.sign(y) * Math.abs(y) ** 0.72;
    const fundo = 0.16 * Math.exp(-(x * x + z * z) * 7) * Math.sign(y);
    pos.setXYZ(i, x * raio * 1.06 * gomo, altura * (0.5 + 0.5 * chato - fundo), z * raio * 1.06 * gomo);
  }
  g.computeVertexNormals();
  const p = [pintar(g, TINTA, [0.03, 0, 0, 0.25])];
  p.push(pintar(mover(new TorusGeometry(0.2, 0.08, 8, 16), [0, altura - 0.12, 0], [Math.PI / 2, 0, 0]), "#f0e2c4"));
  const r = sorteio(8);
  for (let i = 0; i < 6; i++) {
    const a = r() * 6.28;
    const d = 0.45 + r() * 0.5;
    p.push(
      pintar(mover(new CylinderGeometry(0.012, 0.012, 0.5, 5), [Math.cos(a) * d, altura + 0.1, Math.sin(a) * d], [r() * 0.5, 0, r() * 0.5]), "#d5d9e0", METAL),
      pintar(mover(new SphereGeometry(0.06, 9, 7), [Math.cos(a) * d + 0.04, altura + 0.36, Math.sin(a) * d]), ["#f2c230", "#f4efe2", "#1d6fb8"][i % 3], [1, 0, 0, 0.2]),
    );
  }
  return juntar(p);
};

const FORMAS: Partial<Record<TipoObjeto, () => BufferGeometry>> = {
  agulha,
  botao,
  carretel,
  dedal,
  alfinete,
  seguranca,
  pipaCaida,
  varal,
  casa,
  mesa,
  palmeira,
  tambor,
};

export const formaDe = (tipo: TipoObjeto): BufferGeometry | null =>
  FORMAS[tipo]?.() ?? null;

export { FOSCO, METAL, PANO, MADEIRA };
