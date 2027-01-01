import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Mesh,
  Vector3,
  type ShaderMaterial,
} from "three";
import { criarMaterial } from "./base";

/** Metros por ponto da tela a um metro da câmera. O jogo atualiza ao mudar a janela. */
export const PONTO = { value: 0.001 };

export interface OpcoesLinha {
  cor: string | Color;
  largura: number;
  emite?: number;
  /** Largura mínima na tela, em pontos. */
  minimo?: number;
  /** Pulsos de luz que correm pela linha. */
  pulsa?: boolean;
  /** Barriga de vento, em metros. */
  balanca?: number;
}

const t = new Vector3();

/** Fio redondo que sempre encara a câmera. Serve para a linha e as cordas. */
export class Fio {
  readonly malha: Mesh;
  readonly material: ShaderMaterial;
  private readonly pos: Float32Array;
  private readonly dir: Float32Array;
  private readonly aS: Float32Array;

  constructor(
    readonly maximo: number,
    o: OpcoesLinha,
    /** Pontos de cada fio, quando a malha guarda vários separados. */
    private readonly pedaco = maximo,
  ) {
    const n = maximo * 2;
    this.pos = new Float32Array(n * 3);
    this.dir = new Float32Array(n * 3);
    this.aS = new Float32Array(n);
    const lado = new Float32Array(n);
    const ix: number[] = [];
    for (let i = 0; i < maximo; i++) {
      lado[i * 2] = -1;
      lado[i * 2 + 1] = 1;
      if ((i + 1) % pedaco) {
        const a = i * 2;
        ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new BufferGeometry();
    const atr = (a: Float32Array, k: number) => {
      const b = new BufferAttribute(a, k);
      b.setUsage(DynamicDrawUsage);
      return b;
    };
    g.setAttribute("position", atr(this.pos, 3));
    g.setAttribute("aDir", atr(this.dir, 3));
    g.setAttribute("aS", atr(this.aS, 1));
    g.setAttribute("aLado", new BufferAttribute(lado, 1));
    g.setIndex(ix);
    this.material = criarMaterial({
      side: DoubleSide,
      defines: o.pulsa ? { PULSA: 1 } : {},
      uniforms: {
        uCor: { value: new Color(o.cor) },
        uLargura: { value: o.largura },
        uEmite: { value: o.emite ?? 0 },
        uMinimo: { value: o.minimo ?? 1.3 },
        uBalanca: { value: o.balanca ?? 0 },
        uVisivel: { value: 1 },
        uPulso: { value: 0 },
        uPonto: PONTO,
      },
      vertexShader: /* glsl */ `
attribute vec3 aDir;
attribute float aS, aLado;
uniform float uLargura, uMinimo, uBalanca, uPonto;
varying vec3 vPos, vLado, vV;
varying float vS, vL, vFina;
void main() {
  vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
  if (uBalanca > 0.0) {
    float v = 0.25 + uVento;
    p.y += sin(aS * 0.21 + uTempo * 0.8 * v) * uBalanca * 0.5;
    p.x += sin(aS * 0.13 + uTempo * 0.6 * v + 2.0) * uBalanca;
    p.z += cos(aS * 0.16 + uTempo * 0.7 * v) * uBalanca;
  }
  vec3 V = cameraPosition - p;
  float d = length(V);
  vV = V / d;
  vec3 lado = normalize(cross(mat3(modelMatrix) * aDir, vV) + vec3(1e-5));
  // Bem perto da câmera o fio afina, para não tapar a tela.
  float w = max(uLargura * smoothstep(0.3, 3.4, d), d * uPonto * uMinimo);
  vFina = uLargura / w;
  p += lado * aLado * w * 0.5;
  vPos = p;
  vLado = lado;
  vL = aLado;
  vS = aS;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,
      fragmentShader: /* glsl */ `
uniform vec3 uCor;
uniform float uEmite, uVisivel, uPulso;
varying vec3 vPos, vLado, vV;
varying float vS, vL, vFina;
void main() {
  if (uVisivel < 0.999 && fract(vS * 0.37) > uVisivel) discard;
  vec3 n = normalize(vLado * vL + vV * sqrt(max(1.0 - vL * vL, 0.0)));
  float torce = 0.82 + 0.18 * sin(vS * 90.0 + vL * 2.2);
  torce = mix(1.0, torce, smoothstep(0.4, 1.0, vFina));
  float sombra = sombraEm(vPos, n);
  float dif = smoothstep(-0.4, 1.0, dot(n, uSol));
  vec3 cor = uCor * torce * (uCorSol * dif * sombra + mix(uCorChao, uCorAmb, n.y * 0.5 + 0.5));
  float e = uEmite;
#ifdef PULSA
  // Os puxões do avô viajam pela linha: de dois em dois.
  float f = fract(vS / 64.0 - uTempo * 0.42);
  float a = exp(-pow((f - 0.5) * 26.0, 2.0)) + exp(-pow((f - 0.62) * 26.0, 2.0));
  e *= 1.0 + 5.0 * a;
#endif
  e += uPulso;
  cor += uCor * e;
  gl_FragColor = vec4(nevoa(cor, vPos), 1.0);
}`,
    });
    this.malha = new Mesh(g, this.material);
    this.malha.frustumCulled = false;
  }

  /** Copia os pontos para a placa. `quantos` pode ser menor que o máximo. */
  definir(pontos: readonly Vector3[], quantos = pontos.length): void {
    const n = Math.min(quantos, this.maximo);
    let s = 0;
    for (let i = 0; i < n; i++) {
      const p = pontos[i];
      const comeca = i % this.pedaco === 0;
      const acaba = (i + 1) % this.pedaco === 0 || i === n - 1;
      t.copy(pontos[acaba ? i : i + 1]).sub(pontos[comeca ? i : i - 1]);
      if (!comeca) s += p.distanceTo(pontos[i - 1]);
      const l = t.length() || 1;
      for (let k = 0; k < 2; k++) {
        const o = (i * 2 + k) * 3;
        this.pos[o] = p.x;
        this.pos[o + 1] = p.y;
        this.pos[o + 2] = p.z;
        this.dir[o] = t.x / l;
        this.dir[o + 1] = t.y / l;
        this.dir[o + 2] = t.z / l;
        this.aS[i * 2 + k] = s;
      }
    }
    const g = this.malha.geometry;
    g.setDrawRange(0, (n - Math.ceil(n / this.pedaco)) * 6);
    g.getAttribute("position").needsUpdate = true;
    g.getAttribute("aDir").needsUpdate = true;
    g.getAttribute("aS").needsUpdate = true;
  }
}
