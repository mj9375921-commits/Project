import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Mesh,
  Vector3,
} from "three";
import { limitar, mistura } from "../sim/matematica";
import { materialSolido } from "./material";

export interface Capsula {
  a: Vector3;
  b: Vector3;
  r: number;
}

const d = new Vector3();
const q = new Vector3();

/** Empurra o ponto para fora da cápsula. */
const sair = (p: Vector3, c: Capsula): void => {
  d.copy(c.b).sub(c.a);
  const t = limitar(q.copy(p).sub(c.a).dot(d) / d.lengthSq(), 0, 1);
  q.copy(c.a).addScaledVector(d, t);
  d.copy(p).sub(q);
  const l = d.length();
  if (l < c.r && l > 1e-5) p.addScaledVector(d, (c.r - l) / l);
};

const COLUNAS = 9;
const LINHAS = 11;
const COMPRIMENTO = 0.66;

/** Capa de Tiê: tecido de verdade, preso nos ombros. */
export class Capa {
  readonly malha: Mesh;
  readonly ancoras = Array.from({ length: COLUNAS }, () => new Vector3());
  private readonly p: Vector3[] = [];
  private readonly antes: Vector3[] = [];
  private readonly liga: [number, number, number, number][] = [];
  private readonly pos: BufferAttribute;
  private resto = 0;
  private tempo = 0;

  constructor() {
    const larg = (l: number): number =>
      mistura(0.3, 0.74, (l / (LINHAS - 1)) ** 0.85);
    for (let i = 0; i < COLUNAS * LINHAS; i++) {
      this.p.push(new Vector3());
      this.antes.push(new Vector3());
    }
    const passo = COMPRIMENTO / (LINHAS - 1);
    const id = (l: number, c: number): number => l * COLUNAS + c;
    const une = (a: number, b: number, dist: number, forca: number): void => {
      this.liga.push([a, b, dist, forca]);
    };
    for (let l = 0; l < LINHAS; l++) {
      const dc = larg(l) / (COLUNAS - 1);
      for (let c = 0; c < COLUNAS; c++) {
        if (l > 0) une(id(l - 1, c), id(l, c), passo, 1);
        if (l > 0 && c < COLUNAS - 1) une(id(l, c), id(l, c + 1), dc, 0.8);
        if (l > 1) une(id(l - 2, c), id(l, c), passo * 2, 0.25);
        if (l > 0 && c < COLUNAS - 1) {
          const dg = Math.hypot(passo, dc);
          une(id(l - 1, c), id(l, c + 1), dg, 0.35);
          une(id(l - 1, c + 1), id(l, c), dg, 0.35);
        }
      }
    }
    const g = new BufferGeometry();
    this.pos = new BufferAttribute(new Float32Array(this.p.length * 3), 3);
    this.pos.setUsage(DynamicDrawUsage);
    g.setAttribute("position", this.pos);
    const cor = new Float32Array(this.p.length * 3);
    const mat = new Uint8Array(this.p.length * 4);
    const vermelho = new Color("#c81e2b");
    const barra = new Color("#8f1420");
    const c = new Color();
    const uv = new Float32Array(this.p.length * 2);
    for (let l = 0; l < LINHAS; l++) {
      for (let k = 0; k < COLUNAS; k++) {
        const i = id(l, k);
        c.copy(vermelho).lerp(barra, l === LINHAS - 1 ? 0.55 : 0);
        cor.set([c.r, c.g, c.b], i * 3);
        mat.set([6, 0, 4, 190], i * 4);
        uv.set([k / (COLUNAS - 1), l / (LINHAS - 1)], i * 2);
      }
    }
    g.setAttribute("cor", new BufferAttribute(cor, 3));
    g.setAttribute("aMat", new BufferAttribute(mat, 4, true));
    g.setAttribute("aUv", new BufferAttribute(uv, 2));
    g.setAttribute(
      "normal",
      new BufferAttribute(new Float32Array(this.p.length * 3), 3),
    );
    const ix: number[] = [];
    for (let l = 0; l < LINHAS - 1; l++) {
      for (let k = 0; k < COLUNAS - 1; k++) {
        const a = id(l, k);
        ix.push(a, a + COLUNAS, a + 1, a + 1, a + COLUNAS, a + COLUNAS + 1);
      }
    }
    g.setIndex(ix);
    this.malha = new Mesh(
      g,
      materialSolido({
        tie: true,
        dupla: true,
        declaraVertice: "attribute vec2 aUv; varying vec2 vUv;",
        vertice: "vUv = aUv;",
        declara: "varying vec2 vUv;",
        // Pesponto claro perto da barra.
        base: /* glsl */ `
  vec2 b = min(vUv, 1.0 - vUv) * vec2(0.74, 0.66);
  float linha = min(b.x, 0.66 * (1.0 - vUv.y));
  float ponto = step(0.45, fract((b.x < 0.66 * (1.0 - vUv.y) ? vUv.y * 0.66 : vUv.x * 0.74) * 26.0));
  alb = mix(alb, vec3(0.9, 0.62, 0.42), smoothstep(0.008, 0.004, abs(linha - 0.028)) * ponto * 0.8);`,
      }),
    );
    this.malha.castShadow = true;
    this.malha.frustumCulled = false;
  }

  /** Recomeça a capa pendurada, depois de um salto de posição. */
  recomecar(): void {
    for (let i = 0; i < this.p.length; i++) {
      const l = Math.floor(i / COLUNAS);
      this.p[i].copy(this.ancoras[i % COLUNAS]);
      this.p[i].y -= (l * COMPRIMENTO) / (LINHAS - 1);
      this.antes[i].copy(this.p[i]);
    }
  }

  passo(dt: number, ar: Vector3, corpo: Capsula[], solo: number): void {
    if (this.p[0].distanceToSquared(this.ancoras[0]) > 9) this.recomecar();
    this.resto = Math.min(this.resto + dt, 0.05);
    const h = 1 / 60;
    while (this.resto >= h) {
      this.resto -= h;
      this.tempo += h;
      this.simular(h, ar, corpo, solo);
    }
    this.desenhar();
  }

  private simular(h: number, ar: Vector3, corpo: Capsula[], solo: number): void {
    const forca = ar.length();
    for (let i = COLUNAS; i < this.p.length; i++) {
      const p = this.p[i];
      const a = this.antes[i];
      const l = Math.floor(i / COLUNAS) / (LINHAS - 1);
      const c = (i % COLUNAS) / (COLUNAS - 1);
      const vx = (p.x - a.x) / h;
      const vy = (p.y - a.y) / h;
      const vz = (p.z - a.z) / h;
      a.copy(p);
      const onda =
        Math.sin(this.tempo * (7 + forca * 0.35) - l * 6 + c * 2.4) *
        Math.min(9, 0.3 + forca * 0.55) *
        l;
      const k = 2.6;
      const ax = (ar.x - vx) * k;
      const ay = -9.8 + (ar.y - vy) * k * 0.75 + onda;
      const az = (ar.z - vz) * k;
      // A onda bate de lado em relação ao vento.
      const lx = forca > 0.3 ? -ar.z / forca : 0;
      const lz = forca > 0.3 ? ar.x / forca : 0;
      p.x += vx * h * 0.985 + (ax + lx * onda * 0.7) * h * h;
      p.y += vy * h * 0.985 + ay * h * h;
      p.z += vz * h * 0.985 + (az + lz * onda * 0.7) * h * h;
    }
    for (let i = 0; i < COLUNAS; i++) {
      this.p[i].copy(this.ancoras[i]);
      this.antes[i].copy(this.ancoras[i]);
    }
    for (let it = 0; it < 5; it++) {
      for (const [a, b, dist, f] of this.liga) {
        const pa = this.p[a];
        const pb = this.p[b];
        d.copy(pb).sub(pa);
        const l = d.length() || 1e-4;
        const dif = ((l - dist) / l) * f;
        if (a < COLUNAS) pb.addScaledVector(d, -dif);
        else {
          pa.addScaledVector(d, dif * 0.5);
          pb.addScaledVector(d, -dif * 0.5);
        }
      }
      if (it % 2 === 0) {
        for (let i = COLUNAS; i < this.p.length; i++) {
          for (const c of corpo) sair(this.p[i], c);
          if (this.p[i].y < solo + 0.02) this.p[i].y = solo + 0.02;
        }
      }
    }
  }

  private desenhar(): void {
    for (let i = 0; i < this.p.length; i++) {
      this.pos.setXYZ(i, this.p[i].x, this.p[i].y, this.p[i].z);
    }
    this.pos.needsUpdate = true;
    this.malha.geometry.computeVertexNormals();
  }
}

/** Corda que segue uma ponta presa: a rabiola. */
export class Corda {
  readonly nos: Vector3[];
  private readonly antes: Vector3[];
  private resto = 0;
  private tempo = 0;
  usados: number;

  constructor(
    maximo: number,
    readonly passoNo: number,
  ) {
    this.nos = Array.from({ length: maximo }, () => new Vector3());
    this.antes = Array.from({ length: maximo }, () => new Vector3());
    this.usados = maximo;
  }

  recomecar(ponta: Vector3): void {
    this.nos.forEach((p, i) => {
      p.copy(ponta);
      p.y -= i * this.passoNo * 0.5;
      this.antes[i].copy(p);
    });
  }

  passo(
    dt: number,
    ponta: Vector3,
    ar: Vector3,
    solo: (x: number, z: number) => number,
  ): void {
    if (this.nos[0].distanceToSquared(ponta) > 25) this.recomecar(ponta);
    this.resto = Math.min(this.resto + dt, 0.05);
    const h = 1 / 60;
    while (this.resto >= h) {
      this.resto -= h;
      this.tempo += h;
      this.simular(h, ponta, ar, solo);
    }
    this.nos[0].copy(ponta);
  }

  private simular(
    h: number,
    ponta: Vector3,
    ar: Vector3,
    solo: (x: number, z: number) => number,
  ): void {
    const n = this.usados;
    const forca = ar.length();
    const lx = forca > 0.3 ? -ar.z / forca : 0;
    const lz = forca > 0.3 ? ar.x / forca : 0;
    for (let i = 1; i < n; i++) {
      const p = this.nos[i];
      const a = this.antes[i];
      const vx = (p.x - a.x) / h;
      const vy = (p.y - a.y) / h;
      const vz = (p.z - a.z) / h;
      a.copy(p);
      const s = i * this.passoNo;
      const onda =
        Math.sin(this.tempo * (3 + forca * 0.42) - s * 2.1) *
        Math.min(16, forca * 0.95) *
        Math.min(1, s * 0.5);
      const cima =
        Math.cos(this.tempo * (2.3 + forca * 0.3) - s * 1.6) *
        Math.min(9, forca * 0.5) *
        Math.min(1, s * 0.5);
      const k = 2.1;
      p.x += vx * h * 0.99 + ((ar.x - vx) * k + lx * onda) * h * h;
      p.y += vy * h * 0.99 + (-5.5 + (ar.y - vy) * k + cima) * h * h;
      p.z += vz * h * 0.99 + ((ar.z - vz) * k + lz * onda) * h * h;
      const y = solo(p.x, p.z) + 0.05;
      if (p.y < y) {
        p.y = a.y = y;
        // Areia segura: a rabiola arrasta.
        a.x += (p.x - a.x) * 0.25;
        a.z += (p.z - a.z) * 0.25;
      }
    }
    this.nos[0].copy(ponta);
    this.antes[0].copy(ponta);
    for (let it = 0; it < 12; it++) {
      for (let i = 1; i < n; i++) {
        const pa = this.nos[i - 1];
        const pb = this.nos[i];
        d.copy(pb).sub(pa);
        const l = d.length() || 1e-4;
        const dif = (l - this.passoNo) / l;
        if (i === 1) pb.addScaledVector(d, -dif);
        else {
          pa.addScaledVector(d, dif * 0.45);
          pb.addScaledVector(d, -dif * 0.55);
        }
      }
    }
  }
}
