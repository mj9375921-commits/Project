import { Vector3 } from "three";
import { Curva, limitar, mistura, suave } from "./matematica";

export type FuncaoAltura = (x: number, z: number) => number;

/**
 * Cada quadrado da grade é cortado ao longo da crista, para as dunas não
 * ficarem serrilhadas. Verdadeiro quando o corte vai de (0,0) a (1,1).
 */
export const diagonalPrincipal = (
  h00: number,
  h10: number,
  h01: number,
  h11: number,
): boolean => Math.abs(h00 - h11) <= Math.abs(h10 - h01);

/** Grade de alturas centrada na origem: `largura` em x, `comprimento` em z. */
export class Terreno {
  readonly nx: number;
  readonly nz: number;
  readonly meiaX: number;
  readonly meiaZ: number;
  readonly alturas: Float32Array;

  constructor(
    largura: number,
    comprimento: number,
    readonly celula: number,
    readonly funcao: FuncaoAltura,
    /** Altura da superfície da água, ou null se o capítulo não tem água. */
    readonly agua: number | null = null,
  ) {
    this.nx = Math.round(largura / celula) + 1;
    this.nz = Math.round(comprimento / celula) + 1;
    this.meiaX = ((this.nx - 1) * celula) / 2;
    this.meiaZ = ((this.nz - 1) * celula) / 2;
    this.alturas = new Float32Array(this.nx * this.nz);
  }

  /** Calcula a grade em fatias. Cada passo devolve o progresso de 0 a 1. */
  *gerar(): Generator<number> {
    const { nx, nz, celula, meiaX, meiaZ, alturas, funcao } = this;
    for (let j = 0; j < nz; j++) {
      const z = j * celula - meiaZ;
      for (let i = 0; i < nx; i++) {
        alturas[j * nx + i] = funcao(i * celula - meiaX, z);
      }
      if (j % 8 === 7) yield (j + 1) / nz;
    }
  }

  altura(x: number, z: number): number {
    const fx = (x + this.meiaX) / this.celula;
    const fz = (z + this.meiaZ) / this.celula;
    const n = this.nx;
    if (fx < 0 || fz < 0 || fx >= n - 1 || fz >= this.nz - 1) {
      return this.funcao(x, z);
    }
    const i = Math.floor(fx);
    const j = Math.floor(fz);
    const u = fx - i;
    const v = fz - j;
    const k = j * n + i;
    const a = this.alturas;
    const h00 = a[k];
    const h10 = a[k + 1];
    const h01 = a[k + n];
    const h11 = a[k + n + 1];
    // Mesma diagonal dos triângulos desenhados: o pé encosta no chão visível.
    if (diagonalPrincipal(h00, h10, h01, h11)) {
      return u > v
        ? h00 + (h10 - h00) * u + (h11 - h10) * v
        : h00 + (h11 - h01) * u + (h01 - h00) * v;
    }
    return u + v < 1
      ? h00 + (h10 - h00) * u + (h01 - h00) * v
      : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
  }

  normal(x: number, z: number, out: Vector3): Vector3 {
    const e = this.celula;
    const dx = this.altura(x - e, z) - this.altura(x + e, z);
    const dz = this.altura(x, z - e) - this.altura(x, z + e);
    return out.set(dx, 2 * e, dz).normalize();
  }
}

/** Um ponto do leito: posição, altura e meia largura da pista. */
export interface PontoLeito {
  x: number;
  z: number;
  y: number;
  largura: number;
}

/**
 * Pista esculpida no terreno. Guarda a curva em uma grade grossa para achar o
 * trecho mais perto sem percorrer a curva inteira em cada vértice.
 */
export class Leito {
  private readonly celulas = new Map<number, number[]>();
  private readonly seg: Float32Array;
  private readonly alcance: number;
  private static readonly GRADE = 24;

  constructor(
    pontos: PontoLeito[],
    private readonly borda: number,
    /** Quanto a lateral da pista sobe, em metros por meia largura. */
    private readonly calha: number,
  ) {
    const eixo = new Curva(
      pontos.map((p) => new Vector3(p.x, p.y, p.z)),
      3,
    );
    const larg = new Curva(
      pontos.map((p) => new Vector3(p.x, p.largura, p.z)),
      3,
    );
    const n = eixo.n;
    this.seg = new Float32Array(n * 4);
    const v = new Vector3();
    let maxL = 0;
    for (let i = 0; i < n; i++) {
      eixo.amostra(i, v);
      const s = larg.maisPerto(v.x, 0, v.z, 0);
      this.seg[i * 4] = v.x;
      this.seg[i * 4 + 1] = v.y;
      this.seg[i * 4 + 2] = v.z;
      larg.ponto(s, v);
      this.seg[i * 4 + 3] = Math.max(1, v.y);
      maxL = Math.max(maxL, v.y);
    }
    this.alcance = maxL + borda;
    const g = Leito.GRADE;
    const raio = Math.ceil((this.alcance + g) / g);
    for (let i = 0; i < n - 1; i++) {
      const cx = Math.floor(this.seg[i * 4] / g);
      const cz = Math.floor(this.seg[i * 4 + 2] / g);
      for (let a = -raio; a <= raio; a++) {
        for (let b = -raio; b <= raio; b++) {
          const chave = (cx + a) * 65536 + (cz + b);
          const lista = this.celulas.get(chave);
          if (lista) lista.push(i);
          else this.celulas.set(chave, [i]);
        }
      }
    }
  }

  /** Mistura a pista na altura natural `h`. */
  esculpir(x: number, z: number, h: number): number {
    const g = Leito.GRADE;
    const lista = this.celulas.get(
      Math.floor(x / g) * 65536 + Math.floor(z / g),
    );
    if (!lista) return h;
    const seg = this.seg;
    let melhor = Infinity;
    let y = 0;
    let larg = 1;
    for (const i of lista) {
      const k = i * 4;
      const dx = seg[k + 4] - seg[k];
      const dz = seg[k + 6] - seg[k + 2];
      const t = limitar(
        ((x - seg[k]) * dx + (z - seg[k + 2]) * dz) /
          (dx * dx + dz * dz + 1e-9),
        0,
        1,
      );
      const ex = x - seg[k] - dx * t;
      const ez = z - seg[k + 2] - dz * t;
      const d2 = ex * ex + ez * ez;
      if (d2 < melhor) {
        melhor = d2;
        y = mistura(seg[k + 1], seg[k + 5], t);
        larg = mistura(seg[k + 3], seg[k + 7], t);
      }
    }
    const d = Math.sqrt(melhor);
    if (d > larg + this.borda) return h;
    const r = d / larg;
    const alvo = y + this.calha * r * r;
    return mistura(alvo, h, suave(larg * 0.75, larg + this.borda, d));
  }
}
