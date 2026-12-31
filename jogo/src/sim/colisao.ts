import { Quaternion, Vector3 } from "three";
import { limitar } from "./matematica";

export type Piso = "areia" | "agua" | "madeira" | "pedra" | "pano" | "folha" | "nuvem";

interface Comum {
  piso: Piso;
  /** Velocidade para cima ao cair em cima. Zero se não quica. */
  quica: number;
  /** Encostar corta uma fita da rabiola. */
  corta: boolean;
  /** Desligado temporariamente pelo roteiro. */
  ativo: boolean;
}

export type Forma = Comum &
  (
    | { tipo: "caixa"; c: Vector3; m: Vector3; q: Quaternion; qi: Quaternion }
    | { tipo: "cilindro"; c: Vector3; r: number; h: number }
    | { tipo: "esfera"; c: Vector3; r: number }
    | { tipo: "capsula"; a: Vector3; b: Vector3; r: number }
  );

const comum = (extra?: Partial<Comum>): Comum => ({
  piso: "madeira",
  quica: 0,
  corta: false,
  ativo: true,
  ...extra,
});

/** Caixa: centro, meias medidas e rotação. */
export const caixa = (
  c: Vector3,
  m: Vector3,
  q = new Quaternion(),
  extra?: Partial<Comum>,
): Forma => ({
  tipo: "caixa",
  c: c.clone(),
  m: m.clone(),
  q: q.clone(),
  qi: q.clone().invert(),
  ...comum(extra),
});

/** Cilindro em pé: `c` é o centro da base. */
export const cilindro = (
  c: Vector3,
  r: number,
  h: number,
  extra?: Partial<Comum>,
): Forma => ({ tipo: "cilindro", c: c.clone(), r, h, ...comum(extra) });

export const esfera = (
  c: Vector3,
  r: number,
  extra?: Partial<Comum>,
): Forma => ({ tipo: "esfera", c: c.clone(), r, ...comum(extra) });

export const capsula = (
  a: Vector3,
  b: Vector3,
  r: number,
  extra?: Partial<Comum>,
): Forma => ({
  tipo: "capsula",
  a: a.clone(),
  b: b.clone(),
  r,
  ...comum(extra),
});

const l = new Vector3();
const o = new Vector3();
const dir = new Vector3();
const RO = [0, 0, 0];
const RD = [0, 0, 0];
const RM = [0, 0, 0];

/**
 * Esfera contra forma. Devolve quanto a esfera entrou (≤ 0 se não encosta) e
 * escreve em `normal` a direção para sair.
 */
export const contato = (
  f: Forma,
  p: Vector3,
  raio: number,
  normal: Vector3,
): number => {
  switch (f.tipo) {
    case "caixa": {
      l.copy(p).sub(f.c).applyQuaternion(f.qi);
      const { x: mx, y: my, z: mz } = f.m;
      const dentro =
        Math.abs(l.x) < mx && Math.abs(l.y) < my && Math.abs(l.z) < mz;
      if (dentro) {
        const fx = mx - Math.abs(l.x);
        const fy = my - Math.abs(l.y);
        const fz = mz - Math.abs(l.z);
        const m = Math.min(fx, fy, fz);
        if (m === fx) normal.set(Math.sign(l.x) || 1, 0, 0);
        else if (m === fy) normal.set(0, Math.sign(l.y) || 1, 0);
        else normal.set(0, 0, Math.sign(l.z) || 1);
        normal.applyQuaternion(f.q);
        return m + raio;
      }
      o.set(
        limitar(l.x, -mx, mx),
        limitar(l.y, -my, my),
        limitar(l.z, -mz, mz),
      );
      normal.copy(l).sub(o);
      const d = normal.length();
      if (d >= raio) return 0;
      normal.divideScalar(d || 1).applyQuaternion(f.q);
      return raio - d;
    }
    case "cilindro": {
      const dx = p.x - f.c.x;
      const dz = p.z - f.c.z;
      const dr = Math.hypot(dx, dz);
      const y = p.y - f.c.y;
      if (dr < f.r && y > 0 && y < f.h) {
        const lado = f.r - dr;
        const cima = f.h - y;
        if (cima < lado) normal.set(0, 1, 0);
        else normal.set(dx / (dr || 1), 0, dz / (dr || 1));
        return Math.min(lado, cima) + raio;
      }
      const k = dr > f.r ? f.r / dr : 1;
      o.set(dx * k, limitar(y, 0, f.h), dz * k);
      normal.set(dx - o.x, y - o.y, dz - o.z);
      const d = normal.length();
      if (d >= raio) return 0;
      normal.divideScalar(d || 1);
      return raio - d;
    }
    case "esfera": {
      normal.copy(p).sub(f.c);
      const d = normal.length();
      if (d >= raio + f.r) return 0;
      normal.divideScalar(d || 1);
      return raio + f.r - d;
    }
    case "capsula": {
      dir.copy(f.b).sub(f.a);
      const t = limitar(
        l.copy(p).sub(f.a).dot(dir) / (dir.lengthSq() || 1),
        0,
        1,
      );
      normal.copy(p).sub(f.a).addScaledVector(dir, -t);
      const d = normal.length();
      if (d >= raio + f.r) return 0;
      normal.divideScalar(d || 1);
      return raio + f.r - d;
    }
  }
};

/**
 * Altura do topo da forma na vertical (x, z), se ficar abaixo de `yMax`.
 * Devolve -Infinity se a vertical não passa pela forma.
 */
export const topo = (
  f: Forma,
  x: number,
  z: number,
  yMax: number,
  normal: Vector3,
): number => {
  switch (f.tipo) {
    case "caixa": {
      // Raio vertical no espaço da caixa.
      l.set(x, yMax, z).sub(f.c).applyQuaternion(f.qi);
      dir.set(0, -1, 0).applyQuaternion(f.qi);
      let t0 = 0;
      let t1 = Infinity;
      let eixo = -1;
      l.toArray(RO);
      dir.toArray(RD);
      f.m.toArray(RM);
      for (let i = 0; i < 3; i++) {
        if (Math.abs(RD[i]) < 1e-6) {
          if (Math.abs(RO[i]) > RM[i]) return -Infinity;
          continue;
        }
        const a = (-RM[i] - RO[i]) / RD[i];
        const b = (RM[i] - RO[i]) / RD[i];
        const entra = Math.min(a, b);
        if (entra > t0) {
          t0 = entra;
          eixo = i;
        }
        t1 = Math.min(t1, Math.max(a, b));
        if (t0 > t1) return -Infinity;
      }
      if (eixo < 0) return -Infinity;
      normal
        .set(
          eixo === 0 ? -Math.sign(RD[0]) : 0,
          eixo === 1 ? -Math.sign(RD[1]) : 0,
          eixo === 2 ? -Math.sign(RD[2]) : 0,
        )
        .applyQuaternion(f.q);
      return yMax - t0;
    }
    case "cilindro": {
      const y = f.c.y + f.h;
      if (y > yMax || Math.hypot(x - f.c.x, z - f.c.z) > f.r) return -Infinity;
      normal.set(0, 1, 0);
      return y;
    }
    case "esfera": {
      const d2 = (x - f.c.x) ** 2 + (z - f.c.z) ** 2;
      if (d2 >= f.r * f.r) return -Infinity;
      const y = f.c.y + Math.sqrt(f.r * f.r - d2);
      if (y > yMax) return -Infinity;
      normal.set(x - f.c.x, y - f.c.y, z - f.c.z).normalize();
      return y;
    }
    case "capsula":
      return -Infinity;
  }
};

const GRADE = 12;
const chave = (i: number, j: number): number => i * 65536 + j;

/** Formas fixas do cenário, separadas em uma grade para busca rápida. */
export class Colisores {
  private readonly celulas = new Map<number, Forma[]>();
  private static readonly vazio: Forma[] = [];

  adicionar(f: Forma): Forma {
    let x0: number, x1: number, z0: number, z1: number;
    if (f.tipo === "caixa") {
      const r = f.m.length();
      [x0, x1, z0, z1] = [f.c.x - r, f.c.x + r, f.c.z - r, f.c.z + r];
    } else if (f.tipo === "capsula") {
      x0 = Math.min(f.a.x, f.b.x) - f.r;
      x1 = Math.max(f.a.x, f.b.x) + f.r;
      z0 = Math.min(f.a.z, f.b.z) - f.r;
      z1 = Math.max(f.a.z, f.b.z) + f.r;
    } else {
      [x0, x1, z0, z1] = [f.c.x - f.r, f.c.x + f.r, f.c.z - f.r, f.c.z + f.r];
    }
    const folga = 1.6;
    const i0 = Math.floor((x0 - folga) / GRADE);
    const i1 = Math.floor((x1 + folga) / GRADE);
    const j0 = Math.floor((z0 - folga) / GRADE);
    const j1 = Math.floor((z1 + folga) / GRADE);
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const k = chave(i, j);
        const lista = this.celulas.get(k);
        if (lista) lista.push(f);
        else this.celulas.set(k, [f]);
      }
    }
    return f;
  }

  perto(x: number, z: number): Forma[] {
    return (
      this.celulas.get(chave(Math.floor(x / GRADE), Math.floor(z / GRADE))) ??
      Colisores.vazio
    );
  }

  /** Raio livre de `a` a `b`? Usado pela câmera. Devolve a fração livre. */
  livre(a: Vector3, b: Vector3, raio: number): number {
    const passos = Math.max(2, Math.ceil(a.distanceTo(b) / 0.6));
    const p = new Vector3();
    const n = new Vector3();
    for (let i = 1; i <= passos; i++) {
      p.lerpVectors(a, b, i / passos);
      for (const f of this.perto(p.x, p.z)) {
        if (f.ativo && contato(f, p, raio, n) > 0) return (i - 1) / passos;
      }
    }
    return 1;
  }
}
