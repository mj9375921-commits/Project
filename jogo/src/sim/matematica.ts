import { CatmullRomCurve3, Vector3 } from "three";

export const limitar = (v: number, a: number, b: number): number =>
  v < a ? a : v > b ? b : v;

export const mistura = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

/** Transição suave de 0 a 1 entre a e b. */
export const suave = (a: number, b: number, v: number): number => {
  const t = limitar((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Aproxima `a` de `b` sem depender do tamanho do passo de tempo. */
export const amortecer = (
  a: number,
  b: number,
  taxa: number,
  dt: number,
): number => b + (a - b) * Math.exp(-taxa * dt);

export const aproximar = (a: number, b: number, passo: number): number =>
  a < b ? Math.min(a + passo, b) : Math.max(a - passo, b);

/** Diferença entre ângulos no intervalo de -π a π. */
export const difAngulo = (de: number, para: number): number => {
  let d = (para - de) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};

/** Gerador com semente: o mesmo capítulo sai igual em todo aparelho. */
export const sorteio = (semente: number): (() => number) => {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const hash = (x: number, y: number, s: number): number => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + s) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};

const grad = (h: number, x: number, y: number): number => {
  const u = h & 4 ? y : x;
  const v = h & 4 ? x : y;
  return (h & 1 ? -u : u) + (h & 2 ? -0.5 * v : 0.5 * v);
};

/** Ruído de gradiente, de -1 a 1. */
export const ruido = (x: number, y: number, semente = 0): number => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
  const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const a = grad(hash(xi, yi, semente), xf, yf);
  const b = grad(hash(xi + 1, yi, semente), xf - 1, yf);
  const c = grad(hash(xi, yi + 1, semente), xf, yf - 1);
  const d = grad(hash(xi + 1, yi + 1, semente), xf - 1, yf - 1);
  return (a + (b - a) * u + (c + (d - c) * u - (a + (b - a) * u)) * v) * 1.3;
};

export const fbm = (
  x: number,
  y: number,
  oitavas: number,
  semente = 0,
): number => {
  let soma = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < oitavas; i++) {
    soma += amp * ruido(x * f, y * f, semente + i * 101);
    amp *= 0.5;
    f *= 2.03;
  }
  return soma;
};

/** Curva suave com posição por distância percorrida. */
export class Curva {
  readonly total: number;
  private readonly p: Float32Array;
  private readonly s: Float32Array;
  readonly n: number;

  constructor(pontos: Vector3[], passo = 2, fechada = false) {
    const c = new CatmullRomCurve3(pontos, fechada, "centripetal");
    const bruto = c.getPoints(
      Math.max(16, Math.ceil(c.getLength() / (passo * 0.25))),
    );
    let soma = 0;
    const acum = [0];
    for (let i = 1; i < bruto.length; i++) {
      soma += bruto[i].distanceTo(bruto[i - 1]);
      acum.push(soma);
    }
    this.total = soma;
    this.n = Math.max(2, Math.ceil(soma / passo) + 1);
    this.p = new Float32Array(this.n * 3);
    this.s = new Float32Array(this.n);
    let j = 0;
    for (let i = 0; i < this.n; i++) {
      const alvo = (soma * i) / (this.n - 1);
      while (j < bruto.length - 2 && acum[j + 1] < alvo) j++;
      const t = (alvo - acum[j]) / Math.max(1e-6, acum[j + 1] - acum[j]);
      const a = bruto[j];
      const b = bruto[j + 1];
      this.p[i * 3] = mistura(a.x, b.x, t);
      this.p[i * 3 + 1] = mistura(a.y, b.y, t);
      this.p[i * 3 + 2] = mistura(a.z, b.z, t);
      this.s[i] = alvo;
    }
  }

  ponto(s: number, out: Vector3): Vector3 {
    const f = limitar(s / this.total, 0, 1) * (this.n - 1);
    const i = Math.min(Math.floor(f), this.n - 2);
    const t = f - i;
    const p = this.p;
    const k = i * 3;
    return out.set(
      mistura(p[k], p[k + 3], t),
      mistura(p[k + 1], p[k + 4], t),
      mistura(p[k + 2], p[k + 5], t),
    );
  }

  tangente(s: number, out: Vector3): Vector3 {
    const f = limitar(s / this.total, 0, 1) * (this.n - 1);
    const t = f - Math.floor(f);
    const i = Math.min(Math.floor(f), this.n - 2);
    const p = this.p;
    // Média entre segmentos vizinhos: a direção não dá saltos.
    const a = Math.max(0, i - 1) * 3;
    const b = i * 3;
    const c = (i + 1) * 3;
    const d = Math.min(this.n - 1, i + 2) * 3;
    const x = mistura(p[c] - p[a], p[d] - p[b], t);
    const y = mistura(p[c + 1] - p[a + 1], p[d + 1] - p[b + 1], t);
    const z = mistura(p[c + 2] - p[a + 2], p[d + 2] - p[b + 2], t);
    return out.set(x, y, z).normalize();
  }

  /** Distância percorrida do ponto da curva mais perto de (x, y, z). */
  maisPerto(x: number, y: number, z: number, pesoY = 1): number {
    const p = this.p;
    let melhor = Infinity;
    let s = 0;
    for (let i = 0; i < this.n - 1; i++) {
      const k = i * 3;
      const ax = p[k];
      const ay = p[k + 1];
      const az = p[k + 2];
      const dx = p[k + 3] - ax;
      const dy = (p[k + 4] - ay) * pesoY;
      const dz = p[k + 5] - az;
      const qx = x - ax;
      const qy = (y - ay) * pesoY;
      const qz = z - az;
      const t = limitar(
        (qx * dx + qy * dy + qz * dz) / (dx * dx + dy * dy + dz * dz + 1e-9),
        0,
        1,
      );
      const ex = qx - dx * t;
      const ey = qy - dy * t;
      const ez = qz - dz * t;
      const d2 = ex * ex + ey * ey + ez * ez;
      if (d2 < melhor) {
        melhor = d2;
        s = mistura(this.s[i], this.s[i + 1], t);
      }
    }
    return s;
  }

  /** Acesso direto aos pontos da amostragem, para desenhar e esculpir. */
  amostra(i: number, out: Vector3): Vector3 {
    const k = i * 3;
    return out.set(this.p[k], this.p[k + 1], this.p[k + 2]);
  }
}
