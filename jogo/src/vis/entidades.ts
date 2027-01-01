import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  Quaternion,
  Vector3,
  type ShaderMaterial,
} from "three";
import type { No } from "../sim/entidades";
import { amortecer, limitar, sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { criarMaterial } from "./base";
import { pintar } from "./escultura";
import { Fio } from "./linha";
import { materialSolido } from "./material";
import { PipaVisual } from "./pipa";
import { geometriaLaco } from "./tie";

const m1 = new Matrix4();
const p = new Vector3();
const e = new Vector3();
const q = new Quaternion();
const q2 = new Quaternion();
const y = new Vector3(0, 1, 0);
const z = new Vector3(0, 0, 1);
const c = new Color();

const CORES_FITA = ["#ffd45e", "#ffe9b8", "#7fd6c8", "#ffb07a", "#a9d3ff"];

/** Fitas soltas no caminho. Somem com um estalo quando Tiê passa. */
export class Fitas {
  readonly malha: InstancedMesh;
  private readonly some: Float32Array;

  constructor(private readonly m: Mundo) {
    const n = Math.max(1, m.fitas.length);
    const g = geometriaLaco();
    const tinta = new InstancedBufferAttribute(new Float32Array(n * 4), 4);
    g.setAttribute("aTinta", tinta);
    for (let i = 0; i < n; i++) {
      c.set(CORES_FITA[i % CORES_FITA.length]);
      tinta.setXYZW(i, c.r, c.g, c.b, 0.17);
    }
    this.malha = new InstancedMesh(
      g,
      materialSolido({ instancias: true, dupla: true, base: "emite = vSorte;" }),
      n,
    );
    this.malha.count = m.fitas.length;
    this.malha.frustumCulled = false;
    this.some = new Float32Array(n).fill(1);
  }

  quadro(dt: number): void {
    const t = this.m.tempo;
    this.m.fitas.forEach((f, i) => {
      const pega = this.m.fitaPega[i];
      this.some[i] = amortecer(this.some[i], pega ? 0 : 1, pega ? 16 : 5, dt);
      const s = this.some[i];
      p.copy(f);
      p.y += Math.sin(t * 1.6 + i * 0.7) * 0.12 + (1 - s) * 0.8;
      q.setFromAxisAngle(y, t * 1.1 + i * 0.6 + (1 - s) * 9);
      q2.setFromAxisAngle(z, Math.sin(t * 1.2 + i) * 0.22);
      e.setScalar(s < 0.02 ? 0.0001 : 3.1 * s);
      this.malha.setMatrixAt(i, m1.compose(p, q.multiply(q2), e));
    });
    this.malha.instanceMatrix.needsUpdate = true;
  }
}

/** Facho de luz vertical que mostra de longe onde há uma memória. */
const criarFacho = (cor: string, altura: number, raio: number): Mesh => {
  const g = new CylinderGeometry(raio, raio, altura, 20, 1, true);
  g.translate(0, altura / 2, 0);
  const m = criarMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    uniforms: { uCor: { value: new Color(cor) }, uForca: { value: 1 } },
    vertexShader: /* glsl */ `
varying vec3 vPos, vNor;
varying float vH;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPos = w.xyz;
  vNor = mat3(modelMatrix) * normal;
  vH = uv.y;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: /* glsl */ `
uniform vec3 uCor;
uniform float uForca;
varying vec3 vPos, vNor;
varying float vH;
void main() {
  vec3 V = normalize(cameraPosition - vPos);
  float beira = pow(abs(dot(normalize(vNor), normalize(vec3(V.x, 0.0, V.z)))), 2.0);
  float fio = 0.7 + 0.3 * texture(uRuido, vec2(vPos.x * 0.3 + vPos.z * 0.3, vPos.y * 0.03 - uTempo * 0.06)).g;
  float perto = smoothstep(1.5, 9.0, distance(cameraPosition, vPos));
  gl_FragColor = vec4(uCor * beira * fio * pow(1.0 - vH, 1.7) * uForca * perto * 0.5, 1.0);
}`,
  });
  const malha = new Mesh(g, m);
  malha.renderOrder = 20;
  return malha;
};

const TECIDO_RETALHO = [
  ["#f7f1e3", "#c9b48b"],
  ["#8db6d8", "#f7f1e3"],
  ["#587a9c", "#e9b44c"],
  ["#f3c5cf", "#d9776b"],
  ["#e9d9bc", "#8a6242"],
];

/** Retalho de memória: um pano que ondula no ar com uma estampa simples. */
export class Retalhos {
  readonly grupo = new Group();
  private readonly itens: { malha: Mesh; facho: Mesh; some: number }[] = [];

  constructor(private readonly m: Mundo) {
    m.retalhos.forEach((r, i) => {
      const [a, b] = TECIDO_RETALHO[i % TECIDO_RETALHO.length];
      const g = new BufferGeometry();
      const n = 10;
      const pos: number[] = [];
      const uv: number[] = [];
      const ix: number[] = [];
      for (let j = 0; j <= n; j++) {
        for (let k = 0; k <= n; k++) {
          pos.push((k / n - 0.5) * 0.9, (0.5 - j / n) * 0.9, 0);
          uv.push(k / n, j / n);
          if (j < n && k < n) {
            const o = j * (n + 1) + k;
            ix.push(o, o + n + 1, o + 1, o + 1, o + n + 1, o + n + 2);
          }
        }
      }
      g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
      g.setAttribute("aUv", new BufferAttribute(new Float32Array(uv), 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      pintar(g, a, [0, 0, 0.05, 0.9]);
      const malha = new Mesh(
        g,
        materialSolido({
          dupla: true,
          uniforms: { uB: { value: new Color(b) }, uTipo: { value: i % 3 } },
          declaraVertice: "attribute vec2 aUv; varying vec2 vUv;",
          vertice: /* glsl */ `
  vUv = aUv;
  float o = sin(aUv.x * 5.0 + aUv.y * 3.0 - uTempo * 3.2);
  p += n * o * 0.07;
  n = normalize(n - (mm * vec4(1.0, 0.0, 0.0, 0.0)).xyz * cos(aUv.x * 5.0 + aUv.y * 3.0 - uTempo * 3.2) * 0.45);`,
          declara: "varying vec2 vUv; uniform vec3 uB; uniform float uTipo;",
          base: /* glsl */ `
  // Borda picotada, como tecido cortado com tesoura de zigue-zague.
  vec2 d = min(vUv, 1.0 - vUv);
  float dente = 0.02 * abs(fract((d.x < d.y ? vUv.y : vUv.x) * 14.0) - 0.5) * 2.0;
  if (min(d.x, d.y) < dente) discard;
  float f = uTipo < 0.5 ? step(0.5, fract((vUv.x + vUv.y) * 6.0))
    : uTipo < 1.5 ? step(length(fract(vUv * 6.0) - 0.5), 0.24)
    : step(0.78, max(fract(vUv.x * 7.0), fract(vUv.y * 7.0)));
  alb = mix(alb, uB, f * 0.85);`,
        }),
      );
      malha.castShadow = true;
      const facho = criarFacho(r.oculto ? "#9fd8ff" : "#ffe2a0", r.oculto ? 14 : 46, r.oculto ? 0.5 : 0.9);
      facho.position.copy(r.pos).setY(r.pos.y - 1.4);
      this.grupo.add(malha, facho);
      this.itens.push({ malha, facho, some: 1 });
    });
  }

  quadro(dt: number): void {
    const t = this.m.tempo;
    this.m.retalhos.forEach((r, i) => {
      const o = this.itens[i];
      const quer = r.visivel && !r.pego ? 1 : 0;
      o.some = amortecer(o.some, quer, quer ? 3 : 7, dt);
      const s = o.some;
      o.malha.visible = o.facho.visible = s > 0.01;
      if (!o.malha.visible) return;
      o.malha.position.copy(r.pos);
      o.malha.position.y += 0.15 + Math.sin(t * 1.3 + i) * 0.14 + (1 - s) * 2.4;
      o.malha.rotation.set(0.1, t * 0.7 + i + (1 - s) * 8, Math.sin(t) * 0.12);
      o.malha.scale.setScalar(Math.max(0.001, s) * (r.oculto ? 1 : 1.25));
      (o.facho.material as ShaderMaterial).uniforms.uForca.value = s;
    });
  }
}

export class PipasPerdidas {
  readonly grupo = new Group();
  private readonly itens: { v: PipaVisual; facho: Mesh; some: number }[] = [];

  constructor(private readonly m: Mundo) {
    for (const k of m.pipas) {
      const v = new PipaVisual(k.id);
      const facho = criarFacho("#c9ffb0", 14, 0.55);
      facho.position.copy(k.pos).setY(k.pos.y - 1.4);
      this.grupo.add(v.grupo, facho);
      this.itens.push({ v, facho, some: k.pega ? 0 : 1 });
    }
  }

  quadro(dt: number): void {
    const t = this.m.tempo;
    this.m.pipas.forEach((k, i) => {
      const o = this.itens[i];
      o.some = amortecer(o.some, k.pega ? 0 : 1, 6, dt);
      const s = o.some;
      o.v.grupo.visible = o.facho.visible = s > 0.01;
      if (!o.v.grupo.visible) return;
      o.v.grupo.position.copy(k.pos);
      o.v.grupo.position.y += 0.4 + Math.sin(t * 1.1 + i * 2) * 0.2 + (1 - s) * 5;
      o.v.grupo.rotation.set(0, t * 0.9 + (1 - s) * 7, 0.18 * Math.sin(t * 0.8));
      o.v.grupo.scale.setScalar(Math.max(0.001, s) * 1.15);
      (o.facho.material as ShaderMaterial).uniforms.uForca.value = s;
    });
  }
}

/** Emaranhado gigante. Abre quando as pontas são puxadas. */
export class NoVisual {
  readonly grupo = new Group();
  private readonly malha: Mesh;
  private readonly material: ShaderMaterial;
  private readonly fios: Fio[];
  private readonly argolas: Mesh[];
  private readonly pontos = Array.from({ length: 26 }, () => new Vector3());

  constructor(
    private readonly no: No,
    cor: string,
    escura: string,
  ) {
    const r = sorteio(31);
    const voltas = 9;
    const passos = 150;
    const lados = 7;
    const pos: number[] = [];
    const nor: number[] = [];
    const eixoFio: number[] = [];
    const tom: number[] = [];
    const ix: number[] = [];
    const a = new Vector3();
    const b = new Vector3();
    const t = new Vector3();
    const n1 = new Vector3();
    const n2 = new Vector3();
    for (let v = 0; v < voltas; v++) {
      const f1 = 2 + Math.floor(r() * 3);
      const f2 = 3 + Math.floor(r() * 3);
      const o1 = r() * 6.28;
      const o2 = r() * 6.28;
      const gira = new Quaternion().setFromAxisAngle(
        new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
        r() * 6.28,
      );
      const curva = (s: number, out: Vector3): Vector3 => {
        const u = s * Math.PI * 2;
        const raio = 0.62 + 0.3 * Math.sin(f2 * u + o2);
        return out
          .set(
            Math.cos(f1 * u + o1) * raio,
            Math.sin(f2 * u) * 0.62,
            Math.sin(f1 * u + o1) * raio,
          )
          .applyQuaternion(gira);
      };
      const grosso = 0.045 + r() * 0.03;
      const base = pos.length / 3;
      for (let i = 0; i <= passos; i++) {
        curva(i / passos, a);
        curva((i + 1) / passos, b);
        t.copy(b).sub(a).normalize();
        n1.set(0.31, 0.86, 0.4).cross(t).normalize();
        n2.crossVectors(t, n1);
        for (let k = 0; k <= lados; k++) {
          const g = (k / lados) * Math.PI * 2;
          const nx = n1.x * Math.cos(g) + n2.x * Math.sin(g);
          const ny = n1.y * Math.cos(g) + n2.y * Math.sin(g);
          const nz = n1.z * Math.cos(g) + n2.z * Math.sin(g);
          pos.push(a.x + nx * grosso, a.y + ny * grosso, a.z + nz * grosso);
          nor.push(nx, ny, nz);
          eixoFio.push(a.x, a.y, a.z, i / passos + v * 0.37);
          tom.push(v % 3 === 0 ? 1 : r() * 0.25);
          if (i < passos && k < lados) {
            const o = base + i * (lados + 1) + k;
            ix.push(o, o + lados + 1, o + 1, o + 1, o + lados + 1, o + lados + 2);
          }
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute("aEixo", new BufferAttribute(new Float32Array(eixoFio), 4));
    g.setAttribute("aTom", new BufferAttribute(new Float32Array(tom), 1));
    g.setIndex(ix);
    pintar(g, "#ffffff", [0.08, 0, 0, 0.25]);
    this.material = materialSolido({
      uniforms: {
        uAbre: { value: 0 },
        uTensao: { value: 0 },
        uC1: { value: new Color(cor) },
        uC2: { value: new Color(escura) },
      },
      declaraVertice: /* glsl */ `
attribute vec4 aEixo;
attribute float aTom;
uniform float uAbre, uTensao;
varying float vS, vTom;`,
      vertice: /* glsl */ `
  vS = aEixo.w;
  vTom = aTom;
  // Ao abrir, cada volta se afasta do centro e afina até sumir.
  float raioNo = length((mm * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
  vec3 eixoW = (mm * vec4(aEixo.xyz, 1.0)).xyz;
  vec3 fora = normalize(eixoW - mm[3].xyz + 0.001);
  float abre = uAbre * uAbre;
  float gira = abre * 5.0 * (0.4 + fract(aEixo.w * 7.3));
  float tremor = sin(uTempo * 27.0 + aEixo.w * 40.0) * 0.012 * uTensao * raioNo;
  vec3 solto = eixoW + fora * (abre * raioNo * (2.5 + 3.0 * fract(aEixo.w * 3.7)) + tremor);
  solto.y += abre * raioNo * 2.2 * fract(aEixo.w * 5.1);
  vec2 rel = solto.xz - mm[3].xz;
  float cg = cos(gira), sg = sin(gira);
  solto.xz = mm[3].xz + mat2(cg, -sg, sg, cg) * rel;
  p = solto + (p - eixoW) * (1.0 - smoothstep(0.35, 0.95, uAbre)) * (1.0 - 0.18 * uTensao);`,
      declara: /* glsl */ `
uniform vec3 uC1, uC2;
uniform float uTensao;
varying float vS, vTom;`,
      base: /* glsl */ `
  alb = mix(uC2, uC1, vTom) * (0.78 + 0.22 * sin(vS * 900.0));
  emite = (0.02 + uTensao * 0.09 * (0.5 + 0.5 * sin(vS * 50.0 - uTempo * 14.0))) * vTom;`,
    });
    this.malha = new Mesh(g, this.material);
    this.malha.position.copy(no.pos);
    this.malha.castShadow = true;
    this.malha.frustumCulled = false;
    this.grupo.add(this.malha);
    this.fios = no.pontas.map(
      () => new Fio(26, { cor: "#ff3b46", largura: no.preso ? 0.045 : 0.13, emite: 0.55, minimo: 2 }),
    );
    // Uma argola de linha marca onde segurar.
    this.argolas = no.pontas.map(() => {
      const f = criarFacho("#ff8f8f", 9, 0.8);
      return f;
    });
    this.grupo.add(...this.fios.map((f) => f.malha), ...this.argolas);
  }

  quadro(t: number): void {
    const no = this.no;
    const u = this.material.uniforms;
    u.uAbre.value = no.desfeito ? no.desfaz : no.desfaz * 0.22;
    u.uTensao.value = no.puxando >= 0 ? 0.25 + no.estica * 0.75 : 0;
    // O nó que só afrouxa está à vista desde longe, mesmo antes da vez dele.
    this.grupo.visible = (no.ativo || no.aperta) && no.desfaz < 0.985;
    if (!this.grupo.visible) return;
    this.malha.scale.setScalar(no.raio * (1 - 0.07 * Math.min(2, no.apertos)) * (1 + 0.3 * no.folga));
    no.pontas.forEach((k, i) => {
      const f = this.fios[i];
      f.malha.visible = no.ativo && !k.solta;
      this.argolas[i].visible = f.malha.visible && no.puxando !== i;
      if (!f.malha.visible) return;
      const puxada = no.puxando === i;
      const folga = puxada ? (1 - no.estica) * (no.preso ? 0.6 : 2.5) : 4.5;
      e.copy(k.pos).sub(no.pos).normalize();
      p.copy(no.pos).addScaledVector(e, no.raio * 0.62);
      for (let s = 0; s < 26; s++) {
        const x = s / 25;
        const v = this.pontos[s];
        v.lerpVectors(p, k.pos, x);
        v.y -= Math.sin(x * Math.PI) * folga;
        if (puxada) v.y += Math.sin(t * 40 + s) * 0.06 * no.estica;
      }
      f.definir(this.pontos);
      f.material.uniforms.uPulso.value = puxada
        ? no.estica * 2.5
        : 0.35 + 0.35 * Math.sin(t * 3 + i);
      this.argolas[i].position.copy(k.pos).setY(k.pos.y - 1);
    });
  }
}

/** Riscos de vento que correm por uma corrente de ar. */
export class CorrentesVisuais {
  readonly grupo = new Group();
  private readonly itens: { u: { value: number }; qual: () => number }[] = [];
  private readonly termicas: { malha: Mesh; base: Vector3 }[] = [];

  constructor(m: Mundo) {
    const r = sorteio(5);
    const t = new Vector3();
    const a = new Vector3();
    const l = new Vector3();
    const risco = (
      curva: (s: number, out: Vector3) => Vector3,
      passos: number,
      pos: number[],
      dados: number[],
      ix: number[],
      fase: number,
    ): void => {
      const b = pos.length / 3;
      for (let i = 0; i <= passos; i++) {
        curva(i / passos, p);
        curva(Math.min(1, (i + 1) / passos), a);
        curva(Math.max(0, (i - 1) / passos), t);
        t.subVectors(a, t).normalize();
        for (const s of [-1, 1]) {
          pos.push(p.x, p.y, p.z);
          dados.push(t.x, t.y, t.z, s * (1 + i / passos + fase * 10));
        }
        if (i < passos) {
          const o = b + i * 2;
          ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
        }
      }
    };
    const criar = (pos: number[], dados: number[], ix: number[], qual: () => number): void => {
      const g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
      g.setAttribute("aDados", new BufferAttribute(new Float32Array(dados), 4));
      g.setIndex(ix);
      const u = { value: 0 };
      const mat = criarMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        uniforms: { uForca: u },
        vertexShader: /* glsl */ `
attribute vec4 aDados;
varying vec3 vPos;
varying float vL, vS, vFase;
void main() {
  vec3 w = (modelMatrix * vec4(position, 1.0)).xyz;
  float k = abs(aDados.w) - 1.0;
  vFase = floor(k / 10.0 * 10.0 + 0.0001);
  vS = fract(k);
  vL = sign(aDados.w);
  vec3 V = normalize(cameraPosition - w);
  float larg = 0.05 + 0.10 * sin(vS * 3.14159);
  w += normalize(cross(aDados.xyz, V)) * vL * larg;
  vPos = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,
        fragmentShader: /* glsl */ `
uniform float uForca;
varying vec3 vPos;
varying float vL, vS, vFase;
void main() {
  float f = fract(vS * 1.6 - uTempo * 0.62 + vFase * 0.377);
  float cauda = smoothstep(0.0, 0.32, f) * smoothstep(0.42, 0.36, f);
  float pontas = smoothstep(0.0, 0.08, vS) * smoothstep(1.0, 0.92, vS);
  float perto = smoothstep(3.0, 11.0, distance(cameraPosition, vPos));
  float a = cauda * pontas * (1.0 - vL * vL * 0.7) * uForca * perto * 0.75;
  if (a < 0.004) discard;
  gl_FragColor = vec4(nevoa(uCorSol * 0.75 + uCorAmb * 0.9, vPos), a);
}`,
      });
      const malha = new Mesh(g, mat);
      malha.frustumCulled = false;
      malha.renderOrder = 21;
      this.grupo.add(malha);
      this.itens.push({ u, qual });
    };

    for (const k of m.correntes) {
      const pos: number[] = [];
      const dados: number[] = [];
      const ix: number[] = [];
      const n = Math.round(limitar(k.curva.total / 5, 16, 46));
      for (let i = 0; i < n; i++) {
        const comp = 26 / k.curva.total;
        const s0 = r() * (1 - comp);
        const g0 = r() * 6.28;
        const raio = k.raio * Math.sqrt(r()) * 0.85;
        const torce = (r() - 0.5) * 1.6;
        risco(
          (s, out) => {
            const d = (s0 + s * comp) * k.curva.total;
            k.curva.ponto(d, out);
            k.curva.tangente(d, t);
            l.set(-t.z, 0, t.x).normalize();
            const g = g0 + torce * s;
            out.addScaledVector(l, Math.cos(g) * raio);
            out.y += Math.sin(g) * raio;
            return out;
          },
          14,
          pos,
          dados,
          ix,
          i,
        );
      }
      criar(pos, dados, ix, () => k.acordada);
    }
    for (const k of m.termicas) {
      const pos: number[] = [];
      const dados: number[] = [];
      const ix: number[] = [];
      for (let i = 0; i < 34; i++) {
        const h0 = r() * 0.8 * k.altura;
        const g0 = r() * 6.28;
        const raio = k.raio * (0.25 + 0.7 * r());
        risco(
          (s, out) =>
            out.set(
              Math.cos(g0 + s * 1.1) * raio,
              h0 + s * k.altura * 0.2,
              Math.sin(g0 + s * 1.1) * raio,
            ),
          12,
          pos,
          dados,
          ix,
          i,
        );
      }
      criar(pos, dados, ix, () => k.acordada);
      const malha = this.grupo.children[this.grupo.children.length - 1];
      // A base pode mudar de lugar durante o roteiro.
      this.termicas.push({ malha: malha as Mesh, base: k.base });
    }
  }

  quadro(): void {
    for (const i of this.itens) i.u.value = i.qual();
    for (const t of this.termicas) t.malha.position.copy(t.base);
    this.grupo.children.forEach((f, i) => {
      f.visible = this.itens[i].u.value > 0.02;
    });
  }
}

