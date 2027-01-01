import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  SkinnedMesh,
  Vector3,
  type Object3D,
  type PerspectiveCamera,
} from "three";
import { BASTIDORES, CORACAO, NOVELO } from "../niveis/no";
import { aproximar, sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { MEDIDAS } from "../sim/objetos";
import { materialSolido } from "./material";

/** Cores que os fios ganham quando o nó se desfaz. */
const CORES = ["#c81e2b", "#e9b44c", "#3b8ea5", "#f2e3c2", "#2f8f83", "#e4772e", "#8f5fb0", "#c9566b", "#4f7f3a"];

const p = new Vector3();
const q = new Vector3();
const t = new Vector3();
const u = new Vector3();
const v = new Vector3();
const c = new Color();

/** Junta muitos tubos em uma malha só. */
class Tubos {
  private readonly pos: number[] = [];
  private readonly nor: number[] = [];
  private readonly cor: number[] = [];
  private readonly fio: number[] = [];
  private readonly tan: number[] = [];
  private readonly eixo: number[] = [];
  private readonly ix: number[] = [];

  /** `eixo` é a volta que o fio dá ao se soltar; `sorte` separa um do outro. */
  tubo(pontos: Vector3[], raio: number, lados: number, fechado: boolean, cor: string, eixo: Vector3, sorte: number): void {
    const n = pontos.length;
    const base = this.pos.length / 3;
    const voltas = fechado ? n + 1 : n;
    c.set(cor);
    u.set(0, 0, 0);
    let s = 0;
    for (let i = 0; i < voltas; i++) {
      const a = pontos[i % n];
      const antes = fechado ? pontos[(i - 1 + n) % n] : pontos[Math.max(0, i - 1)];
      const depois = fechado ? pontos[(i + 1) % n] : pontos[Math.min(n - 1, i + 1)];
      t.subVectors(depois, antes).normalize();
      if (i === 0) u.set(0.3, 1, 0.2);
      // O lado segue o anterior, para o tubo não torcer.
      u.addScaledVector(t, -u.dot(t)).normalize();
      v.crossVectors(t, u);
      if (i > 0) s += a.distanceTo(antes);
      for (let k = 0; k <= lados; k++) {
        const g = (k / lados) * Math.PI * 2;
        q.copy(u).multiplyScalar(Math.cos(g)).addScaledVector(v, Math.sin(g));
        this.pos.push(a.x + q.x * raio, a.y + q.y * raio, a.z + q.z * raio);
        this.nor.push(q.x, q.y, q.z);
        this.cor.push(c.r, c.g, c.b);
        this.fio.push(s / raio, g, raio, sorte);
        this.tan.push(t.x, t.y, t.z);
        this.eixo.push(eixo.x, eixo.y, eixo.z);
        if (i < voltas - 1 && k < lados) {
          const o = base + i * (lados + 1) + k;
          this.ix.push(o, o + 1, o + lados + 1, o + 1, o + lados + 2, o + lados + 1);
        }
      }
    }
  }

  geometria(): BufferGeometry {
    const g = new BufferGeometry();
    const por = (nome: string, lista: number[], k: number) =>
      g.setAttribute(nome, new BufferAttribute(new Float32Array(lista), k));
    por("position", this.pos, 3);
    por("normal", this.nor, 3);
    por("cor", this.cor, 3);
    por("aFio", this.fio, 4);
    por("aTan", this.tan, 3);
    por("aEixo", this.eixo, 3);
    const n = this.pos.length / 3;
    g.setAttribute("aMat", new BufferAttribute(new Uint8Array(n * 4), 4, true));
    g.setAttribute("aBalanca", new BufferAttribute(new Float32Array(n), 1));
    g.setIndex(this.ix);
    return g;
  }
}

const noGlobo = (az: number, alt: number, r: number): Vector3 =>
  new Vector3(Math.sin(az) * Math.cos(alt), Math.sin(alt), Math.cos(az) * Math.cos(alt)).multiplyScalar(r).add(NOVELO.pos);

/** Fio que cai entre dois pontos, com a barriga que todo fio faz. */
const caido = (de: Vector3, ate: Vector3, barriga: number, passos: number): Vector3[] =>
  Array.from({ length: passos + 1 }, (_, i) => {
    const k = i / passos;
    const a = new Vector3().lerpVectors(de, ate, k);
    a.y -= 4 * barriga * k * (1 - k);
    return a;
  });

const criarFios = (m: Mundo, sol: Vector3, detalhe: number): BufferGeometry => {
  const r = sorteio(77);
  const tubos = new Tubos();
  const { pos: centro, raio: R } = NOVELO;
  const cor = () => CORES[Math.floor(r() * CORES.length)];

  // Nenhum fio tapa a entrada do vento nem a janela por onde o sol aparece.
  const entrada = m.correntes[0].curva;
  const livre: Vector3[] = [];
  for (let s = 0; s < entrada.total; s += 3) livre.push(entrada.ponto(s, new Vector3()));
  for (let d = 0; d < 70; d += 3) livre.push(CORACAO.clone().setY(CORACAO.y + 2).addScaledVector(sol, d));
  const afasta = (a: Vector3): Vector3 => {
    for (const l of livre) {
      const d = a.distanceTo(l);
      if (d < 9) a.addScaledVector(p.subVectors(a, l).divideScalar(d || 1), 9 - d);
    }
    return a;
  };

  const passos = Math.round(84 * detalhe);
  const lados = detalhe > 0.8 ? 9 : 6;
  for (let i = 0; i < 42; i++) {
    const eixo = new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    const a = new Vector3(eixo.y, -eixo.x, 0.3).cross(eixo).normalize();
    const b = new Vector3().crossVectors(eixo, a);
    const raio = R * (i < 26 ? 0.84 + 0.18 * r() : 0.6 + 0.2 * r());
    const lat = (r() - 0.5) * 1.5;
    const f = [r(), r(), r(), r()].map((x) => x * 6.28);
    const volta = Array.from({ length: passos }, (_, k) => {
      const g = (k / passos) * Math.PI * 2;
      const l = lat + 0.3 * Math.sin(2 * g + f[0]) + 0.16 * Math.sin(3 * g + f[1]);
      const d = raio * (1 + 0.06 * Math.sin(2 * g + f[2]) + 0.05 * Math.sin(5 * g + f[3]));
      return afasta(
        new Vector3()
          .addScaledVector(a, Math.cos(g) * Math.cos(l) * d)
          .addScaledVector(b, Math.sin(g) * Math.cos(l) * d)
          .addScaledVector(eixo, Math.sin(l) * d)
          .add(centro),
      );
    });
    tubos.tubo(volta, 1.3 + 1.7 * r() * r(), lados, true, cor(), eixo, r());
  }

  // Fios esticados até o chão: tudo na planície está amarrado no novelo.
  for (let i = 0; i < 30; i++) {
    const az = (i / 30) * Math.PI * 2 + (r() - 0.5) * 0.16;
    const longe = 92 + r() * 150;
    const x = centro.x + Math.sin(az) * longe;
    const z = centro.z + Math.cos(az) * longe;
    if (Math.abs(x) < 17 && z > 0) continue;
    const de = noGlobo(az + (r() - 0.5) * 0.9, -0.2 + r() * 0.9, R * 0.93);
    const ate = m.noChao(x, z, -1);
    tubos.tubo(caido(de, ate, 5 + longe * 0.07 * r(), 26), 0.34 + 0.5 * r(), 6, false, cor(), new Vector3(Math.sin(az), 0, Math.cos(az)), r());
  }

  // Cada bastidor pende do novelo por três fios.
  const aro = MEDIDAS.bastidor.raio;
  for (const b of BASTIDORES) {
    const az = Math.atan2(b.x - centro.x, b.z - centro.z);
    for (const [lado, sobe] of [[-0.5, 0.55], [0.5, 0.6], [0, 0.95]]) {
      const de = noGlobo(az + lado * 1.3, Math.min(1.25, Math.asin(Math.max(-0.6, Math.min(0.9, (b.y - centro.y) / R))) + sobe), R * 0.96);
      const g = az + Math.PI + lado * 2.6;
      const ate = new Vector3(Math.sin(g) * aro, 0.1, Math.cos(g) * aro).add(b);
      tubos.tubo(caido(de, ate, 1.5, 14), 0.2, 5, false, cor(), new Vector3(0, 1, 0), r());
    }
  }
  for (let i = 0; i < 9; i++) {
    const az = (i / 9) * Math.PI * 2 + 0.35;
    const g = new Vector3(Math.sin(az), 0, Math.cos(az));
    const ate = CORACAO.clone().addScaledVector(g, aro * 1.9);
    const de = CORACAO.clone().addScaledVector(g, 33).setY(CORACAO.y + 20 + 9 * r());
    tubos.tubo(caido(de, ate, 1, 10).map(afasta), 0.22, 5, false, cor(), new Vector3(0, 1, 0), r());
  }
  return tubos.geometria();
};

/** A outra Tiê: o mesmo corpo, no espelho que passa pelo meio do coração. */
class Gemea {
  readonly grupo = new Group();
  private readonly pares: [Mesh, Mesh][] = [];
  private readonly espelho = new Matrix4().makeScale(1, 1, -1).setPosition(0, 0, 2 * CORACAO.z);

  constructor(originais: Object3D[]) {
    for (const o of originais) {
      o.traverse((x) => {
        const de = x as Mesh;
        if (!de.isMesh) return;
        const copia = this.copiar(de);
        copia.matrixAutoUpdate = copia.matrixWorldAutoUpdate = copia.frustumCulled = false;
        copia.renderOrder = de.renderOrder;
        copia.castShadow = de.castShadow;
        this.pares.push([de, copia]);
        this.grupo.add(copia);
      });
    }
    this.grupo.matrixWorldAutoUpdate = false;
  }

  private copiar(de: Mesh): Mesh {
    if (de instanceof SkinnedMesh) {
      const s = new SkinnedMesh(de.geometry, de.material);
      // Solta do esqueleto: a posição do osso passa inteira pelo espelho.
      s.bindMode = "detached";
      s.bind(de.skeleton, de.bindMatrix);
      return s;
    }
    if (de instanceof InstancedMesh) {
      const i = new InstancedMesh(de.geometry, de.material, 0);
      i.instanceMatrix = de.instanceMatrix;
      return i;
    }
    return new Mesh(de.geometry, de.material);
  }

  quadro(mostra: boolean): void {
    this.grupo.visible = mostra;
    if (!mostra) return;
    for (const [de, copia] of this.pares) {
      let aparece = de.visible;
      for (let pai = de.parent; pai; pai = pai.parent) aparece &&= pai.visible;
      copia.visible = aparece;
      de.updateWorldMatrix(true, false);
      copia.matrixWorld.multiplyMatrices(this.espelho, de instanceof SkinnedMesh ? de.bindMatrix : de.matrixWorld);
      if (de instanceof InstancedMesh) (copia as InstancedMesh).count = de.count;
    }
  }
}

/** O nó gigante, os fios que amarram a planície nele e a outra Tiê lá dentro. */
export class NoveloVisual {
  readonly grupo = new Group();
  private readonly abre = { value: 0 };
  private readonly gemea: Gemea;

  constructor(m: Mundo, sol: Vector3, detalhe: number, refletidos: Object3D[]) {
    const malha = new Mesh(
      criarFios(m, sol, detalhe),
      materialSolido({
        uniforms: { uAbre: this.abre, uCentro: { value: NOVELO.pos } },
        declaraVertice: /* glsl */ `
attribute vec4 aFio;
attribute vec3 aTan, aEixo;
uniform float uAbre;
uniform vec3 uCentro;
varying vec4 vFio;
varying vec3 vTan;`,
        vertice: /* glsl */ `
  vFio = aFio;
  vTan = aTan;
  if (uAbre > 0.0) {
    // Cada fio gira, afina e vai embora para o céu.
    float k = uAbre * uAbre * (3.0 - 2.0 * uAbre);
    vec3 r = p - n * aFio.z * 0.86 * k - uCentro;
    float g = k * (1.1 + 1.6 * aFio.w) * (aFio.w > 0.5 ? 1.0 : -1.0) + uTempo * 0.05 * k;
    float cg = cos(g), sg = sin(g);
    r = r * cg + cross(aEixo, r) * sg + aEixo * dot(aEixo, r) * (1.0 - cg);
    r *= 1.0 + k * (1.1 + 2.4 * aFio.w);
    r.y += k * (30.0 + 90.0 * aFio.w);
    p = uCentro + r;
    n = n * cg + cross(aEixo, n) * sg + aEixo * dot(aEixo, n) * (1.0 - cg);
    vTan = vTan * cg + cross(aEixo, vTan) * sg + aEixo * dot(aEixo, vTan) * (1.0 - cg);
  }`,
        declara: /* glsl */ `
varying vec4 vFio;
varying vec3 vTan;`,
        base: /* glsl */ `
  float viva = vidaEm(vPos).x;
  // Três pernas torcidas, e nelas os fiapos.
  float torce = vFio.y * 3.0 + vFio.x * 1.5;
  float perna = abs(sin(torce * 0.5));
  float perto = 1.0 - smoothstep(30.0, 190.0, dist);
  n = normalize(n + vTan * cos(torce * 0.5) * sign(sin(torce * 0.5)) * 0.6 * perto);
  float fiapo = sin(vFio.y * 26.0 + vFio.x * 15.0) * (1.0 - smoothstep(10.0, 60.0, dist));
  vec3 preto = vec3(0.021, 0.019, 0.026) * (1.0 + 0.9 * vFio.w);
  alb = mix(preto, vCor * 0.8, viva) * (0.42 + 0.7 * pow(perna, 0.6)) * (1.0 + 0.22 * fiapo);
  brilho = 0.1;`,
      }),
    );
    malha.frustumCulled = false;
    this.gemea = new Gemea(refletidos);
    this.grupo.add(malha, this.gemea.grupo);
  }

  quadro(dt: number, m: Mundo, _camera: PerspectiveCamera): void {
    this.abre.value = aproximar(this.abre.value, m.sinais.abre ?? 0, dt / 7);
    this.gemea.quadro((m.sinais.espelho ?? 0) > 0);
  }
}
