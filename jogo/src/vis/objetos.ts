import {
  Color,
  Frustum,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Sphere,
  Vector3,
  type PerspectiveCamera,
} from "three";
import { amortecer, sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import type { Objeto, TipoObjeto } from "../sim/objetos";
import { maisLeve } from "./escultura";
import { formaDe } from "./formas";
import { Fio } from "./linha";
import { materialSolido } from "./material";

const m1 = new Matrix4();
const c = new Color();
const DUPLOS: TipoObjeto[] = ["palmeira", "varal", "jangada", "palafita", "toldo", "bandeirinhas"];

/** O que a câmera vê, mais o reflexo na água. */
class Vista {
  private readonly corte = new Frustum();
  private readonly virada = new Sphere();

  olhar(camera: PerspectiveCamera): void {
    this.corte.setFromProjectionMatrix(m1.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  }

  ve(e: Sphere, espelho: number | undefined): boolean {
    if (this.corte.intersectsSphere(e)) return true;
    if (espelho === undefined) return false;
    this.virada.copy(e).center.y = 2 * espelho - e.center.y;
    return this.corte.intersectsSphere(this.virada);
  }
}

/** Objetos do mesmo tipo. A malha 0 é para perto; a 1, com menos triângulos, para longe. */
interface Bando {
  objetos: Objeto[];
  matrizes: Matrix4[];
  esferas: Sphere[];
  malhas: InstancedMesh[];
  /** Malha de cada objeto no quadro anterior; 2 quando não aparece. */
  onde: Uint8Array;
}

/** Objetos parados do capítulo. Desenha só os que a câmera vê. */
export class Objetos {
  readonly grupo = new Group();
  private readonly bandos: Bando[] = [];
  private readonly vista = new Vista();

  /** `base` muda a cor de todos antes da luz. */
  constructor(
    private readonly m: Mundo,
    base = "",
  ) {
    const porTipo = new Map<TipoObjeto, Objeto[]>();
    for (const o of m.objetos) porTipo.set(o.tipo, [...(porTipo.get(o.tipo) ?? []), o]);
    porTipo.delete("pipaCaida");
    const material = materialSolido({ instancias: true, base });
    const materialDuplo = materialSolido({ instancias: true, dupla: true, base });
    for (const [tipo, objetos] of porTipo) {
      const g = formaDe(tipo);
      if (!g) continue;
      g.computeBoundingSphere();
      const matrizes = objetos.map((o) => new Matrix4().compose(o.pos, o.rot, o.esc));
      const malhas = [g, maisLeve(2, () => formaDe(tipo)!)].map((forma, i) => {
        forma.setAttribute("aTinta", new InstancedBufferAttribute(new Float32Array(objetos.length * 4), 4));
        const malha = new InstancedMesh(forma, DUPLOS.includes(tipo) ? materialDuplo : material, objetos.length);
        malha.frustumCulled = false;
        malha.castShadow = i === 0;
        this.grupo.add(malha);
        return malha;
      });
      this.bandos.push({
        objetos,
        matrizes,
        esferas: matrizes.map((mm) => g.boundingSphere!.clone().applyMatrix4(mm)),
        malhas,
        onde: new Uint8Array(objetos.length).fill(3),
      });
    }
  }

  quadro(_dt: number, _m: Mundo, camera: PerspectiveCamera): void {
    this.vista.olhar(camera);
    const espelho = this.m.nivel.espelho?.altura;
    for (const b of this.bandos) {
      let mudou = false;
      b.esferas.forEach((e, i) => {
        const d = e.center.distanceTo(camera.position);
        // De perto fica mesmo fora da tela: a sombra dele aparece.
        const n = d < 45 + 2 * e.radius ? 0 : e.radius > 0.0016 * d && this.vista.ve(e, espelho) ? 1 : 2;
        if (n !== b.onde[i]) mudou = true;
        b.onde[i] = n;
      });
      if (!mudou) continue;
      b.malhas.forEach((malha, n) => {
        const tinta = malha.geometry.getAttribute("aTinta") as InstancedBufferAttribute;
        let k = 0;
        b.objetos.forEach((o, i) => {
          if (b.onde[i] !== n) return;
          malha.setMatrixAt(k, b.matrizes[i]);
          c.set(o.cor);
          tinta.setXYZW(k++, c.r, c.g, c.b, o.sorte);
        });
        malha.count = k;
        malha.visible = k > 0;
        malha.instanceMatrix.needsUpdate = true;
        tinta.needsUpdate = true;
      });
    }
  }
}

interface PipaViva {
  o: Objeto;
  /** 0 caída, 1 no alto. */
  voo: number;
  quer: boolean;
  alto: number;
  fase: number;
  espera: number;
}

const p = new Vector3();
const e = new Vector3();
const q = new Quaternion();
const q2 = new Quaternion();
const q3 = new Quaternion();
const eixo = new Vector3();
const esfera = new Sphere();

/** Nós do fio de cada pipa. */
const NOS = 8;

/** Pipas caídas na areia. Sobem quando o vento chega nelas. */
export class PipasCaidas {
  readonly grupo = new Group();
  private readonly pipas: PipaViva[];
  private readonly malha: InstancedMesh | null = null;
  private readonly fios: Fio | null = null;
  private readonly pontos: Vector3[] = [];
  private readonly vista = new Vista();

  constructor(private readonly m: Mundo) {
    const r = sorteio(77);
    this.pipas = m.objetos
      .filter((o) => o.tipo === "pipaCaida")
      .map((o) => ({
        o,
        voo: 0,
        quer: false,
        alto: 16 + r() * 30,
        fase: r() * 6.28,
        espera: r() * 2.2,
      }));
    const n = this.pipas.length;
    if (n === 0) return;
    const g = formaDe("pipaCaida")!;
    g.setAttribute("aTinta", new InstancedBufferAttribute(new Float32Array(n * 4), 4));
    this.malha = new InstancedMesh(
      g,
      materialSolido({ instancias: true, dupla: true }),
      n,
    );
    this.malha.castShadow = true;
    this.malha.frustumCulled = false;
    this.grupo.add(this.malha);
    this.fios = new Fio(n * NOS, { cor: "#f3ead6", largura: 0.02, minimo: 0.8 }, NOS);
    this.pontos = Array.from({ length: n * NOS }, () => new Vector3());
    this.grupo.add(this.fios.malha);
  }

  quadro(dt: number, m: Mundo, camera: PerspectiveCamera): void {
    const { malha, fios } = this;
    if (!malha || !fios) return;
    this.vista.olhar(camera);
    const tinta = malha.geometry.getAttribute("aTinta") as InstancedBufferAttribute;
    const t = m.tempo;
    let quantas = 0;
    let usados = 0;
    for (const v of this.pipas) {
      const o = v.o;
      if (!v.quer) {
        v.quer = m.vidas.some((k) => k.pos.distanceTo(o.pos) < k.raio - 3);
      } else if (v.espera > 0) v.espera -= dt;
      else v.voo = amortecer(v.voo, 1, 0.42, dt);
      const s = v.voo;
      const h = o.esc.x;
      // No chão, deitada de costas; no ar, de frente para o vento.
      p.copy(o.pos);
      p.y += 0.12 + s * v.alto;
      p.x += Math.sin(t * 0.5 + v.fase) * 3.2 * s + s * 5;
      p.z += Math.cos(t * 0.41 + v.fase * 2) * 2.4 * s + s * v.alto * 0.55;
      const esc = h * (1.15 + s * 0.9);
      // A esfera cobre a pipa e o fio inteiro.
      esfera.center.lerpVectors(o.pos, p, 0.5);
      esfera.radius = o.pos.distanceTo(p) / 2 + esc * 1.2;
      const longe = p.distanceTo(camera.position);
      if (longe > 40 && (longe > 620 || !this.vista.ve(esfera, this.m.nivel.espelho?.altura))) continue;
      q.copy(o.rot).multiply(q2.setFromAxisAngle(eixo.set(1, 0, 0), -Math.PI / 2 + 0.16));
      q2.setFromAxisAngle(eixo.set(0, 1, 0), 0.3 * Math.sin(t * 0.7 + v.fase));
      q2.multiply(q3.setFromAxisAngle(eixo.set(1, 0, 0), -0.55 + 0.12 * Math.sin(t * 1.3 + v.fase)));
      q2.multiply(q3.setFromAxisAngle(eixo.set(0, 0, 1), 0.28 * Math.sin(t * 0.9 + v.fase)));
      q.slerp(q2, Math.min(1, s * 1.4));
      c.set(o.cor);
      tinta.setXYZW(quantas, c.r, c.g, c.b, o.sorte);
      malha.setMatrixAt(quantas++, m1.compose(p, q, e.set(esc, esc, esc)));
      if (s < 0.05 || longe > 250) continue;
      for (let k = 0; k < NOS; k++) {
        const u = k / (NOS - 1);
        const no = this.pontos[usados++].lerpVectors(o.pos, p, u);
        no.y -= Math.sin(u * Math.PI) * v.alto * 0.12 * s;
      }
    }
    fios.definir(this.pontos, usados);
    malha.count = quantas;
    malha.instanceMatrix.needsUpdate = true;
    tinta.needsUpdate = true;
  }
}
