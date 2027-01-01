import {
  HalfFloatType,
  LinearFilter,
  Matrix4,
  PerspectiveCamera,
  Plane,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  type Scene,
  type WebGLRenderer,
} from "three";
import { suave } from "../sim/matematica";
import type { Nivel } from "../sim/mundo";
import { U } from "./base";

/** Camada do que aparece refletido na água. */
export const REFLETE = 1;

const MEIO = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
const frente = new Vector3();
const alvo = new Vector3();
const plano = new Plane();
const corte = new Vector4();
const q = new Vector4();

/** Desenha os objetos de cabeça para baixo, para a água parada espelhar. */
export class Espelho {
  private readonly tela: WebGLRenderTarget;
  private readonly olho = new PerspectiveCamera();
  /** O mapa de sombra só existe depois do primeiro quadro. */
  private pronto = false;

  constructor(private readonly dados: NonNullable<Nivel["espelho"]>) {
    this.tela = new WebGLRenderTarget(4, 4, {
      type: HalfFloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
    });
    this.olho.layers.set(REFLETE);
    U.uEspelho.value = this.tela.texture;
    U.uEspelhoAltura.value.set(dados.altura, 0);
  }

  tamanho(w: number, h: number): void {
    this.tela.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
  }

  quadro(r: WebGLRenderer, mundo: Scene, camera: PerspectiveCamera): void {
    const y = this.dados.altura;
    const c = camera.position;
    let forca = 0;
    for (const [x, z, raio] of this.dados.areas) {
      forca = Math.max(forca, 1 - suave(raio, raio * 1.5, Math.hypot(c.x - x, c.z - z)));
    }
    forca *= 1 - suave(45, 70, c.y - y);
    U.uEspelhoAltura.value.y = forca;
    if (forca < 0.01 || c.y < y + 0.05) return;
    if (!this.pronto) {
      this.pronto = true;
      U.uEspelhoAltura.value.y = 0;
      return;
    }

    const o = this.olho;
    camera.getWorldDirection(frente);
    o.position.set(c.x, 2 * y - c.y, c.z);
    alvo.set(c.x + frente.x, 2 * y - c.y - frente.y, c.z + frente.z);
    o.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    o.up.y *= -1;
    o.lookAt(alvo);
    o.near = camera.near;
    o.far = camera.far;
    o.projectionMatrix.copy(camera.projectionMatrix);
    o.updateMatrixWorld();
    U.uEspelhoMatriz.value.copy(MEIO).multiply(o.projectionMatrix).multiply(o.matrixWorldInverse);

    // Plano próximo inclinado na altura da água: nada do fundo aparece.
    plano.setComponents(0, 1, 0, -y).applyMatrix4(o.matrixWorldInverse);
    corte.set(plano.normal.x, plano.normal.y, plano.normal.z, plano.constant);
    const m = o.projectionMatrix.elements;
    q.set((Math.sign(corte.x) + m[8]) / m[0], (Math.sign(corte.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]);
    corte.multiplyScalar(2 / corte.dot(q));
    m[2] = corte.x;
    m[6] = corte.y;
    m[10] = corte.z + 1;
    m[14] = corte.w;
    o.projectionMatrixInverse.copy(o.projectionMatrix).invert();

    r.setRenderTarget(this.tela);
    r.setClearColor(0x000000, 0);
    r.clear(true, true, false);
    U.uEspelho.value = null;
    r.render(mundo, o);
    U.uEspelho.value = this.tela.texture;
  }

  liberar(): void {
    this.tela.dispose();
    U.uEspelho.value = null;
    U.uEspelhoAltura.value.set(0, 0);
  }
}
