import {
  Color,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
  type BufferGeometry,
} from "three";
import { amortecer, sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import type { Objeto, TipoObjeto } from "../sim/objetos";
import { formaDe } from "./formas";
import { Fio } from "./linha";
import { materialSolido } from "./material";

const LADO = 220;
const m1 = new Matrix4();
const c = new Color();

/**
 * Desenha os objetos do capítulo em grupos por tipo e por região. `base` muda a
 * cor de todos antes da luz.
 */
export const criarObjetos = (m: Mundo, base = ""): Group => {
  const grupo = new Group();
  const formas = new Map<TipoObjeto, BufferGeometry | null>();
  const montes = new Map<string, Objeto[]>();
  for (const o of m.objetos) {
    if (o.tipo === "pipaCaida") continue;
    const k = `${o.tipo}|${Math.floor(o.pos.x / LADO)}|${Math.floor(o.pos.z / LADO)}`;
    const l = montes.get(k);
    if (l) l.push(o);
    else montes.set(k, [o]);
  }
  const material = materialSolido({ instancias: true, base });
  const materialDuplo = materialSolido({ instancias: true, dupla: true, base });
  const DUPLOS: TipoObjeto[] = ["palmeira", "varal", "jangada", "palafita", "toldo", "bandeirinhas"];
  for (const lista of montes.values()) {
    const tipo = lista[0].tipo;
    if (!formas.has(tipo)) formas.set(tipo, formaDe(tipo));
    const base = formas.get(tipo);
    if (!base) continue;
    // Cada grupo tem as próprias tintas, mas divide os vértices.
    const g = base.clone();
    const tinta = new InstancedBufferAttribute(
      new Float32Array(lista.length * 4),
      4,
    );
    g.setAttribute("aTinta", tinta);
    const malha = new InstancedMesh(
      g,
      DUPLOS.includes(tipo) ? materialDuplo : material,
      lista.length,
    );
    lista.forEach((o, i) => {
      malha.setMatrixAt(i, m1.compose(o.pos, o.rot, o.esc));
      c.set(o.cor);
      tinta.setXYZW(i, c.r, c.g, c.b, o.sorte);
    });
    malha.castShadow = true;
    malha.computeBoundingSphere();
    grupo.add(malha);
  }
  return grupo;
};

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

/** Pipas caídas na areia. Sobem quando o vento chega nelas. */
export class PipasCaidas {
  readonly grupo = new Group();
  private readonly pipas: PipaViva[];
  private readonly malha: InstancedMesh | null = null;
  private readonly fios: Fio[] = [];

  constructor(m: Mundo) {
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
    const tinta = new InstancedBufferAttribute(new Float32Array(n * 4), 4);
    g.setAttribute("aTinta", tinta);
    this.malha = new InstancedMesh(
      g,
      materialSolido({ instancias: true, dupla: true }),
      n,
    );
    this.pipas.forEach((v, i) => {
      c.set(v.o.cor);
      tinta.setXYZW(i, c.r, c.g, c.b, v.o.sorte);
    });
    this.malha.castShadow = true;
    this.malha.frustumCulled = false;
    this.grupo.add(this.malha);
    for (let i = 0; i < n; i++) {
      const f = new Fio(8, { cor: "#f3ead6", largura: 0.02, minimo: 0.8 });
      f.malha.visible = false;
      this.fios.push(f);
      this.grupo.add(f.malha);
    }
  }

  quadro(dt: number, m: Mundo, camera: Vector3): void {
    if (!this.malha) return;
    const t = m.tempo;
    const pontos = this.pontos;
    this.pipas.forEach((v, i) => {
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
      q.copy(o.rot).multiply(q2.setFromAxisAngle(eixo.set(1, 0, 0), -Math.PI / 2 + 0.16));
      q2.setFromAxisAngle(eixo.set(0, 1, 0), 0.3 * Math.sin(t * 0.7 + v.fase));
      q2.multiply(q3.setFromAxisAngle(eixo.set(1, 0, 0), -0.55 + 0.12 * Math.sin(t * 1.3 + v.fase)));
      q2.multiply(q3.setFromAxisAngle(eixo.set(0, 0, 1), 0.28 * Math.sin(t * 0.9 + v.fase)));
      q.slerp(q2, Math.min(1, s * 1.4));
      const esc = h * (1.15 + s * 0.9);
      this.malha!.setMatrixAt(i, m1.compose(p, q, e.set(esc, esc, esc)));
      const f = this.fios[i];
      f.malha.visible = s > 0.05 && p.distanceToSquared(camera) < 250 * 250;
      if (f.malha.visible) {
        for (let k = 0; k < 8; k++) {
          const u = k / 7;
          pontos[k].lerpVectors(o.pos, p, u);
          pontos[k].y -= Math.sin(u * Math.PI) * v.alto * 0.12 * s;
        }
        f.definir(pontos);
      }
    });
    this.malha.instanceMatrix.needsUpdate = true;
  }

  private readonly pontos = Array.from({ length: 8 }, () => new Vector3());
}
