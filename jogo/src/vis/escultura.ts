import { BufferAttribute, BufferGeometry, Color, Vector3 } from "three";
import { limitar } from "../sim/matematica";

/** Distância até a superfície: negativa por dentro. */
export type Campo = (x: number, y: number, z: number) => number;

/** Une dois volumes com uma emenda macia de largura k. */
export const unir = (a: number, b: number, k: number): number => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

export const tirar = (a: number, b: number, k: number): number =>
  -unir(-a, b, k);

/** Cápsula que afina de ra para rb. */
export const membro = (
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  ra: number,
  rb: number,
): Campo => {
  const bx = b[0] - a[0];
  const by = b[1] - a[1];
  const bz = b[2] - a[2];
  const l2 = bx * bx + by * by + bz * bz;
  return (x, y, z) => {
    const px = x - a[0];
    const py = y - a[1];
    const pz = z - a[2];
    const t = limitar((px * bx + py * by + pz * bz) / l2, 0, 1);
    return (
      Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t)
    );
  };
};

export const elipse = (
  c: readonly [number, number, number],
  r: readonly [number, number, number],
): Campo => {
  const menor = Math.min(...r);
  return (x, y, z) => {
    const px = (x - c[0]) / r[0];
    const py = (y - c[1]) / r[1];
    const pz = (z - c[2]) / r[2];
    const k0 = Math.hypot(px, py, pz);
    if (k0 < 1e-5) return -menor;
    const k1 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
    return (k0 * (k0 - 1)) / k1;
  };
};

const ARESTAS = [
  [0, 1], [2, 3], [4, 5], [6, 7],
  [0, 2], [1, 3], [4, 6], [5, 7],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

/** Tamanho dos triângulos das peças, em relação ao normal. */
export let grao = 1;

/** Faz a peça com triângulos `k` vezes maiores, para ver de longe. */
export const maisLeve = <T>(k: number, peca: () => T): T => {
  grao = k;
  const g = peca();
  grao = 1;
  return g;
};

/** Transforma um volume em malha lisa (surface nets). */
export const esculpir = (
  campo: Campo,
  min: Vector3,
  max: Vector3,
  lado: number,
): BufferGeometry => {
  const passo = lado * grao;
  const nx = Math.ceil((max.x - min.x) / passo) + 2;
  const ny = Math.ceil((max.y - min.y) / passo) + 2;
  const nz = Math.ceil((max.z - min.z) / passo) + 2;
  const d = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) {
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        d[(k * ny + j) * nx + i] = campo(
          min.x + i * passo,
          min.y + j * passo,
          min.z + k * passo,
        );
      }
    }
  }
  const qual = new Int32Array(nx * ny * nz).fill(-1);
  const pos: number[] = [];
  const ix: number[] = [];
  const c = new Float32Array(8);
  const camada = nx * ny;
  for (let k = 0; k < nz - 1; k++) {
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const o = k * camada + j * nx + i;
        let dentro = 0;
        for (let q = 0; q < 8; q++) {
          c[q] = d[o + (q & 1) + ((q >> 1) & 1) * nx + ((q >> 2) & 1) * camada];
          if (c[q] < 0) dentro++;
        }
        if (dentro === 0 || dentro === 8) continue;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let n = 0;
        for (const [a, b] of ARESTAS) {
          if (c[a] < 0 === c[b] < 0) continue;
          const t = c[a] / (c[a] - c[b]);
          sx += (a & 1) + ((b & 1) - (a & 1)) * t;
          sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t;
          n++;
        }
        qual[o] = pos.length / 3;
        pos.push(
          min.x + (i + sx / n) * passo,
          min.y + (j + sy / n) * passo,
          min.z + (k + sz / n) * passo,
        );
      }
    }
  }
  const quad = (a: number, b: number, e: number, f: number, vira: boolean) => {
    if (a < 0 || b < 0 || e < 0 || f < 0) return;
    if (vira) ix.push(a, b, e, a, e, f);
    else ix.push(a, e, b, a, f, e);
  };
  for (let k = 1; k < nz - 1; k++) {
    for (let j = 1; j < ny - 1; j++) {
      for (let i = 1; i < nx - 1; i++) {
        const o = k * camada + j * nx + i;
        const s = d[o] < 0;
        if (s !== d[o + 1] < 0) {
          quad(qual[o - nx - camada], qual[o - camada], qual[o], qual[o - nx], s);
        }
        if (s !== d[o + nx] < 0) {
          quad(qual[o - 1 - camada], qual[o - 1], qual[o], qual[o - camada], s);
        }
        if (s !== d[o + camada] < 0) {
          quad(qual[o - 1 - nx], qual[o - nx], qual[o], qual[o - 1], s);
        }
      }
    }
  }
  const nor = new Float32Array(pos.length);
  const e = passo * 0.6;
  for (let v = 0; v < pos.length; v += 3) {
    const [x, y, z] = [pos[v], pos[v + 1], pos[v + 2]];
    const gx = campo(x + e, y, z) - campo(x - e, y, z);
    const gy = campo(x, y + e, z) - campo(x, y - e, z);
    const gz = campo(x, y, z + e) - campo(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1;
    nor[v] = gx / l;
    nor[v + 1] = gy / l;
    nor[v + 2] = gz / l;
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(nor, 3));
  g.setIndex(ix);
  return g;
};

/** Como a luz reage ao material: brilho, metal, emissão e translucidez. */
export type Mat = [brilho: number, metal: number, emissao: number, luz: number];

export const FOSCO: Mat = [0, 0, 0, 0];

type Pintura = string | ((p: Vector3, n: Vector3) => Color);

/**
 * Pinta a peça inteira e marca o material. Aceita cor por vértice. `balanca`
 * diz quanto cada ponto se mexe com o vento, em metros.
 */
export const pintar = (
  g: BufferGeometry,
  cor: Pintura,
  mat: Mat = FOSCO,
  balanca: number | ((p: Vector3) => number) = 0,
): BufferGeometry => {
  const p = g.getAttribute("position");
  const n = g.getAttribute("normal");
  const cs = new Float32Array(p.count * 3);
  const ms = new Uint8Array(p.count * 4);
  const bs = new Float32Array(p.count);
  const fixa = typeof cor === "string" ? new Color(cor) : null;
  const a = new Vector3();
  const b = new Vector3();
  for (let i = 0; i < p.count; i++) {
    const c =
      fixa ??
      (cor as (p: Vector3, n: Vector3) => Color)(
        a.fromBufferAttribute(p, i),
        b.fromBufferAttribute(n, i),
      );
    cs[i * 3] = c.r;
    cs[i * 3 + 1] = c.g;
    cs[i * 3 + 2] = c.b;
    for (let k = 0; k < 4; k++) ms[i * 4 + k] = limitar(mat[k], 0, 1) * 255;
    bs[i] =
      typeof balanca === "number"
        ? balanca
        : balanca(a.fromBufferAttribute(p, i));
  }
  g.setAttribute("cor", new BufferAttribute(cs, 3));
  g.setAttribute("aMat", new BufferAttribute(ms, 4, true));
  g.setAttribute("aBalanca", new BufferAttribute(bs, 1));
  g.deleteAttribute("uv");
  return g;
};
