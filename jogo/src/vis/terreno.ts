import {
  BufferAttribute,
  BufferGeometry,
  Group,
  HalfFloatType,
  DataTexture,
  DataUtils,
  LinearFilter,
  Mesh,
  RedFormat,
  Sphere,
  Vector3,
  Vector4,
  type ShaderMaterial,
} from "three";
import { NOVELO } from "../niveis/no";
import { limitar, suave } from "../sim/matematica";
import { diagonalPrincipal, type Terreno } from "../sim/terreno";
import { criarMaterial } from "./base";
import { texturaBordado } from "./bordado";
import { texturaEstampas } from "./estampas";
import { texturaAlgodao } from "./nuvem";
import { texturaRenda } from "./renda";
import type { Tema } from "./temas";
import { FRAGMENTO_TERRENO } from "./terreno.glsl";

const BLOCO = 64;
const PASSOS = [1, 2, 4, 8];

interface Bloco {
  malha: Mesh;
  indices: BufferAttribute[];
  centro: Vector3;
  meio: Vector3;
  nivel: number;
}

type Mascara = ((x: number, z: number) => number) | undefined;

/**
 * O que não muda durante o capítulo: sombra do relevo, cantos escuros, cristas
 * e o tipo de chão.
 */
function* assarLuz(t: Terreno, sol: Vector3, mascara: Mascara): Generator<number, Uint8Array> {
  const { nx, nz, celula, alturas } = t;
  const luz = new Uint8Array(nx * nz * 4);
  const hz = Math.hypot(sol.x, sol.z) || 1e-4;
  const sobe = sol.y / hz;
  const dx = sol.x / hz / celula;
  const dz = sol.z / hz / celula;
  let alto = -Infinity;
  for (let i = 0; i < alturas.length; i++) alto = Math.max(alto, alturas[i]);

  const borrar = (raio: number): Float32Array => {
    const a = new Float32Array(nx * nz);
    const b = new Float32Array(nx * nz);
    const l = 2 * raio + 1;
    for (let j = 0; j < nz; j++) {
      let s = 0;
      const o = j * nx;
      for (let i = -raio; i <= raio; i++) s += alturas[o + limitar(i, 0, nx - 1)];
      for (let i = 0; i < nx; i++) {
        a[o + i] = s / l;
        s += alturas[o + Math.min(nx - 1, i + raio + 1)];
        s -= alturas[o + Math.max(0, i - raio)];
      }
    }
    for (let i = 0; i < nx; i++) {
      let s = 0;
      for (let j = -raio; j <= raio; j++) s += a[limitar(j, 0, nz - 1) * nx + i];
      for (let j = 0; j < nz; j++) {
        b[j * nx + i] = s / l;
        s += a[Math.min(nz - 1, j + raio + 1) * nx + i];
        s -= a[Math.max(0, j - raio) * nx + i];
      }
    }
    return b;
  };
  const perto = borrar(3);
  yield 0.1;
  const longe = borrar(11);
  const media = borrar(30);
  yield 0.2;

  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      const h0 = alturas[k] + 0.25;
      let v = 1;
      let d = 2.2;
      while (d < 420) {
        const precisa = h0 + d * sobe;
        if (precisa > alto) break;
        const x = i + dx * d;
        const z = j + dz * d;
        const a = Math.floor(x);
        const b = Math.floor(z);
        if (a < 0 || b < 0 || a >= nx - 1 || b >= nz - 1) break;
        const u = x - a;
        const w = z - b;
        const q = b * nx + a;
        const h =
          (alturas[q] * (1 - u) + alturas[q + 1] * u) * (1 - w) +
          (alturas[q + nx] * (1 - u) + alturas[q + nx + 1] * u) * w;
        v = Math.min(v, 0.5 + (precisa - h) / (d * 0.1 + 0.25));
        if (v <= 0) {
          v = 0;
          break;
        }
        d *= 1.17;
      }
      const ao =
        1 -
        limitar((perto[k] - alturas[k]) * 0.16, 0, 0.3) -
        limitar((longe[k] - alturas[k]) * 0.05, 0, 0.35) +
        limitar((alturas[k] - longe[k]) * 0.012, 0, 0.1);
      luz[k * 4] = suave(0, 1, v) * 255;
      luz[k * 4 + 1] = limitar(ao, 0, 1.1) * 230;
      // Crista: pontuda e acima do que há em volta.
      luz[k * 4 + 2] =
        limitar((alturas[k] - longe[k]) * 0.13 + (alturas[k] - media[k]) * 0.045, 0, 1) * 255;
      if (mascara) {
        luz[k * 4 + 3] = mascara(i * celula - t.meiaX, j * celula - t.meiaZ) * 255;
      }
    }
    if (j % 24 === 23) yield 0.2 + (0.8 * j) / nz;
  }
  return luz;
}

const VERTICE = /* glsl */ `
attribute vec2 aNormal;
attribute vec4 aLuz;
varying vec3 vPos, vNor;
varying vec4 vLuz;
void main() {
  vNor = vec3(aNormal.x, sqrt(max(1.0 - dot(aNormal, aNormal), 0.0001)), aNormal.y);
  vLuz = aLuz;
  vLuz.g *= 255.0 / 230.0;
  vec4 p = modelMatrix * vec4(position, 1.0);
  vPos = p.xyz;
  gl_Position = projectionMatrix * viewMatrix * p;
}`;

export class TerrenoVisual {
  readonly grupo = new Group();
  readonly material: ShaderMaterial;
  alturas: DataTexture | null = null;
  private readonly blocos: Bloco[] = [];

  constructor(
    private readonly t: Terreno,
    tema: Tema,
    private readonly mascara: Mascara,
  ) {
    this.material = criarMaterial({
      defines: { [`TIPO_${tema.terreno.toUpperCase()}`]: 1 },
      uniforms: {
        uClara: { value: tema.chao[0] },
        uEscura: { value: tema.chao[1] },
        uDetalhe: { value: tema.chao[2] },
        uAgua: { value: t.agua ?? -9999 },
        ...(tema.mar && {
          uRaso: { value: tema.mar.raso },
          uFundo: { value: tema.mar.fundo },
          uRenda: { value: texturaRenda() },
        }),
        ...((tema.terreno === "morro" || tema.terreno === "cinza") && { uEstampas: { value: texturaEstampas() } }),
        ...(tema.terreno === "cinza" && { uNovelo: { value: new Vector4(...NOVELO.pos, NOVELO.raio) } }),
        ...(tema.terreno === "mata" && { uBordado: { value: texturaBordado() } }),
        ...(tema.terreno === "nuvem" && { uAlgodao: { value: texturaAlgodao() } }),
      },
      vertexShader: VERTICE,
      fragmentShader: FRAGMENTO_TERRENO,
    });
  }

  *construir(sol: Vector3): Generator<number> {
    const t = this.t;
    const assar = assarLuz(t, sol, this.mascara);
    let r = assar.next();
    while (!r.done) {
      yield r.value * 0.6;
      r = assar.next();
    }
    const luz = r.value;
    const cx = Math.ceil((t.nx - 1) / BLOCO);
    const cz = Math.ceil((t.nz - 1) / BLOCO);
    for (let j = 0; j < cz; j++) {
      for (let i = 0; i < cx; i++) this.criarBloco(i, j, luz);
      yield 0.6 + (0.3 * (j + 1)) / cz;
    }
    this.criarEntorno(sol);
    if (t.agua !== null) this.criarAlturas();
    yield 1;
  }

  private criarBloco(ci: number, cj: number, luz: Uint8Array): void {
    const t = this.t;
    const i0 = ci * BLOCO;
    const j0 = cj * BLOCO;
    const w = Math.min(BLOCO, t.nx - 1 - i0);
    const h = Math.min(BLOCO, t.nz - 1 - j0);
    const larg = w + 1;
    const total = larg * (h + 1);
    const saia = 2 * (w + 1) + 2 * (h + 1);
    const pos = new Float32Array((total + saia) * 3);
    const nor = new Int16Array((total + saia) * 2);
    const lz = new Uint8Array((total + saia) * 4);
    const n = new Vector3();
    let min = Infinity;
    let max = -Infinity;
    const por = (k: number, i: number, j: number, desce: number): void => {
      const g = (j0 + j) * t.nx + i0 + i;
      const y = t.alturas[g];
      pos[k * 3] = (i0 + i) * t.celula - t.meiaX;
      pos[k * 3 + 1] = y - desce;
      pos[k * 3 + 2] = (j0 + j) * t.celula - t.meiaZ;
      const e = t.celula;
      const x = pos[k * 3];
      const z = pos[k * 3 + 2];
      const gi = i0 + i;
      const gj = j0 + j;
      const a = t.alturas;
      const borda = gi === 0 || gj === 0 || gi === t.nx - 1 || gj === t.nz - 1;
      const esq = borda ? t.altura(x - e, z) : a[g - 1];
      const dir = borda ? t.altura(x + e, z) : a[g + 1];
      const tras = borda ? t.altura(x, z - e) : a[g - t.nx];
      const frente = borda ? t.altura(x, z + e) : a[g + t.nx];
      n.set(esq - dir, 2 * e, tras - frente).normalize();
      nor[k * 2] = n.x * 32767;
      nor[k * 2 + 1] = n.z * 32767;
      lz.set(luz.subarray(g * 4, g * 4 + 4), k * 4);
      min = Math.min(min, y);
      max = Math.max(max, y);
    };
    for (let j = 0; j <= h; j++) {
      for (let i = 0; i <= w; i++) por(j * larg + i, i, j, 0);
    }
    // Saia: tapa as frestas entre blocos de detalhe diferente.
    const s0 = total;
    const s1 = s0 + larg;
    const s2 = s1 + larg;
    const s3 = s2 + h + 1;
    const desce = 2.5;
    for (let i = 0; i <= w; i++) {
      por(s0 + i, i, 0, desce);
      por(s1 + i, i, h, desce);
    }
    for (let j = 0; j <= h; j++) {
      por(s2 + j, 0, j, desce);
      por(s3 + j, w, j, desce);
    }

    const indices = PASSOS.map((p) => {
      const ix: number[] = [];
      const y = (k: number): number => pos[k * 3 + 1];
      for (let j = 0; j < h; j += p) {
        for (let i = 0; i < w; i += p) {
          const a = j * larg + i;
          const b = a + p;
          const c = a + p * larg;
          const d = c + p;
          if (diagonalPrincipal(y(a), y(b), y(c), y(d))) {
            ix.push(a, c, d, a, d, b);
          } else {
            ix.push(a, c, b, b, c, d);
          }
        }
      }
      for (let i = 0; i < w; i += p) {
        ix.push(i, i + p, s0 + i, i + p, s0 + i + p, s0 + i);
        const b = h * larg + i;
        ix.push(b, s1 + i, b + p, b + p, s1 + i, s1 + i + p);
      }
      for (let j = 0; j < h; j += p) {
        const a = j * larg;
        ix.push(a, s2 + j, a + p * larg, a + p * larg, s2 + j, s2 + j + p);
        const b = a + w;
        ix.push(b, b + p * larg, s3 + j, b + p * larg, s3 + j + p, s3 + j);
      }
      return new BufferAttribute(new Uint16Array(ix), 1);
    });

    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("aNormal", new BufferAttribute(nor, 2, true));
    g.setAttribute("aLuz", new BufferAttribute(lz, 4, true));
    g.setIndex(indices[3]);
    const centro = new Vector3(
      (i0 + w / 2) * t.celula - t.meiaX,
      (min + max) / 2,
      (j0 + h / 2) * t.celula - t.meiaZ,
    );
    const meio = new Vector3(
      (w * t.celula) / 2,
      (max - min) / 2 + 3,
      (h * t.celula) / 2,
    );
    g.boundingSphere = new Sphere(centro, meio.length());
    const malha = new Mesh(g, this.material);
    malha.matrixAutoUpdate = false;
    this.grupo.add(malha);
    this.blocos.push({ malha, indices, centro, meio, nivel: 3 });
  }

  /** Terreno grosso em volta, até o horizonte. */
  private criarEntorno(sol: Vector3): void {
    const t = this.t;
    const hz = Math.hypot(sol.x, sol.z) || 1e-4;
    const sombraEm = (x: number, y: number, z: number): number => {
      let v = 1;
      for (let d = 12; d < 260 && v > 0; d *= 1.5) {
        const h = t.altura(x + (sol.x / hz) * d, z + (sol.z / hz) * d);
        v = Math.min(v, 0.5 + (y + (d * sol.y) / hz - h) / (d * 0.14 + 1));
      }
      return suave(0, 1, v);
    };
    const cel = 30;
    const longe = 1500;
    const nx = Math.ceil((t.meiaX + longe) / cel);
    const nz = Math.ceil((t.meiaZ + longe) / cel);
    const larg = 2 * nx + 1;
    const alt = 2 * nz + 1;
    const pos = new Float32Array(larg * alt * 3);
    const nor = new Int16Array(larg * alt * 2);
    const lz = new Uint8Array(larg * alt * 4);
    const n = new Vector3();
    const dentro = (x: number, z: number, folga: number): boolean =>
      Math.abs(x) < t.meiaX - folga && Math.abs(z) < t.meiaZ - folga;
    for (let j = 0; j < alt; j++) {
      for (let i = 0; i < larg; i++) {
        const k = j * larg + i;
        const x = (i - nx) * cel;
        const z = (j - nz) * cel;
        pos[k * 3] = x;
        pos[k * 3 + 2] = z;
        lz[k * 4 + 1] = 230;
        if (this.mascara) lz[k * 4 + 3] = this.mascara(x, z) * 255;
        if (dentro(x, z, 2 * cel)) continue;
        const e = 6;
        const y = t.funcao(x, z);
        lz[k * 4] = 255 * sombraEm(x, y, z);
        pos[k * 3 + 1] = dentro(x, z, 0) ? y - 8 : y;
        n.set(
          t.funcao(x - e, z) - t.funcao(x + e, z),
          2 * e,
          t.funcao(x, z - e) - t.funcao(x, z + e),
        ).normalize();
        nor[k * 2] = n.x * 32767;
        nor[k * 2 + 1] = n.z * 32767;
      }
    }
    const ix: number[] = [];
    for (let j = 0; j < alt - 1; j++) {
      for (let i = 0; i < larg - 1; i++) {
        const x = (i - nx + 0.5) * cel;
        const z = (j - nz + 0.5) * cel;
        if (dentro(x, z, cel)) continue;
        const a = j * larg + i;
        ix.push(a, a + larg, a + larg + 1, a, a + larg + 1, a + 1);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("aNormal", new BufferAttribute(nor, 2, true));
    g.setAttribute("aLuz", new BufferAttribute(lz, 4, true));
    g.setIndex(ix);
    const malha = new Mesh(g, this.material);
    malha.frustumCulled = false;
    malha.matrixAutoUpdate = false;
    this.grupo.add(malha);
  }

  private criarAlturas(): void {
    const t = this.t;
    const d = new Uint16Array(t.nx * t.nz);
    for (let i = 0; i < d.length; i++) {
      d[i] = DataUtils.toHalfFloat(limitar(t.alturas[i], -500, 500));
    }
    const tx = new DataTexture(d, t.nx, t.nz, RedFormat, HalfFloatType);
    tx.minFilter = LinearFilter;
    tx.magFilter = LinearFilter;
    tx.needsUpdate = true;
    this.alturas = tx;
  }

  /** Escolhe o detalhe de cada bloco pela distância. */
  atualizar(camera: Vector3, detalhe: number): void {
    for (const b of this.blocos) {
      const dx = Math.max(0, Math.abs(camera.x - b.centro.x) - b.meio.x);
      const dy = Math.max(0, Math.abs(camera.y - b.centro.y) - b.meio.y);
      const dz = Math.max(0, Math.abs(camera.z - b.centro.z) - b.meio.z);
      const d = Math.hypot(dx, dy, dz) / detalhe;
      const nivel = d < 95 ? 0 : d < 230 ? 1 : d < 470 ? 2 : 3;
      if (nivel === b.nivel) continue;
      b.nivel = nivel;
      b.malha.geometry.setIndex(b.indices[nivel]);
    }
  }

  liberar(): void {
    for (const c of this.grupo.children) (c as Mesh).geometry.dispose();
    this.material.dispose();
    this.alturas?.dispose();
  }
}
