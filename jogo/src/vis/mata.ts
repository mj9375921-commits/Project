import {
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  PlaneGeometry,
  Quaternion,
  Vector3,
  type PerspectiveCamera,
} from "three";
import { limitar, ruido, sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { U } from "./base";
import { pintar } from "./escultura";
import { materialSolido } from "./material";
import { juntar, mover, torno } from "./pecas";

const CIMA = new Vector3(0, 1, 0);
const c = new Color();
const m1 = new Matrix4();
const q1 = new Quaternion();
const q2 = new Quaternion();
const p = new Vector3();
const e = new Vector3();

/**
 * Samambaia da janela da Vó Luzia, gigante: oito folhas em arco, cada uma com
 * pares de folíolos recortados.
 */
const samambaia = (): BufferGeometry => {
  const r = sorteio(21);
  const pos: number[] = [];
  const cor: number[] = [];
  const mat: number[] = [];
  const bal: number[] = [];
  const nor: number[] = [];
  const tri = (ps: Vector3[], n: Vector3, cs: Color[], brilhos: number[]) =>
    ps.forEach((v, i) => {
      pos.push(v.x, v.y, v.z);
      nor.push(n.x, n.y, n.z);
      cor.push(cs[i].r, cs[i].g, cs[i].b);
      mat.push(0, 0, brilhos[i], 0.6);
      bal.push(0.06 * v.length() ** 1.3);
    });
  const escura = new Color("#1d4a3c");
  const clara = new Color("#4f9a6c");
  const ponta = new Color("#7fe8c0");
  for (let f = 0; f < 8; f++) {
    const a = ((f + 0.4 * r()) / 8) * Math.PI * 2;
    const comp = 2.5 + r() * 0.9;
    const sobe = 1.5 + r() * 0.8;
    const fora = new Vector3(Math.sin(a), 0, Math.cos(a));
    const lado = new Vector3(fora.z, 0, -fora.x);
    const eixo = (t: number) =>
      fora.clone().multiplyScalar(comp * (t * 0.5 + t * t * 0.5)).addScaledVector(CIMA, sobe * (2.1 * t - 1.75 * t * t));
    const n = 18;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const o = eixo(t);
      const t0 = eixo(t - 0.44 / n);
      const t1 = eixo(t + 0.44 / n);
      const largura = 0.78 * Math.sin(Math.PI * (0.12 + 0.86 * t) ** 0.8) + 0.06;
      const corre = t1.clone().sub(t0).normalize();
      const normal = lado.clone().cross(corre).normalize();
      if (normal.y < 0) normal.negate();
      const base = escura.clone().lerp(clara, t);
      for (const s of [-1, 1]) {
        const bico = o.clone().addScaledVector(lado, largura * s).addScaledVector(corre, largura * 0.55).addScaledVector(CIMA, -0.16 * largura);
        const inclinada = normal.clone().addScaledVector(lado, -0.35 * s).normalize();
        tri(s > 0 ? [t0, t1, bico] : [t1, t0, bico], inclinada, [base, base, ponta], [0.03, 0.03, 0.3]);
      }
    }
    // Nervura.
    for (let i = 0; i < 6; i++) {
      const b0 = eixo(i / 6);
      const b1 = eixo((i + 1) / 6);
      const w = 0.045 * (1 - i / 7);
      const s0 = b0.clone().addScaledVector(lado, w);
      const s1 = b0.clone().addScaledVector(lado, -w);
      const s2 = b1.clone().addScaledVector(lado, w * 0.8);
      const s3 = b1.clone().addScaledVector(lado, -w * 0.8);
      for (const k of [[s0, s2, s1], [s1, s2, s3]]) {
        for (const v of k) v.y += 0.02;
        tri(k.map((v) => v.clone()), CIMA, [ponta, ponta, ponta], [0.2, 0.2, 0.2]);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("cor", new Float32BufferAttribute(cor, 3));
  g.setAttribute("aMat", new Float32BufferAttribute(mat, 4));
  g.setAttribute("aBalanca", new Float32BufferAttribute(bal, 1));
  return g;
};

/** Orelha-de-pau: meia-lua em faixas, com a beirada acesa. */
const orelha = (): BufferGeometry => {
  const faixas: [number, number, string, number][] = [
    [0.02, 0.0, "#5a3a34", 0],
    [0.6, 0.03, "#8a4a38", 0],
    [0.95, 0.045, "#c06a3c", 0.01],
    [1.3, 0.05, "#a8503c", 0],
    [1.62, 0.045, "#d98a4a", 0.02],
    [1.92, 0.02, "#e8b070", 0.02],
    [2.02, 0.0, "#6ff0cc", 0.2],
    [2.1, -0.06, "#6ff0cc", 0.2],
    [1.95, -0.2, "#3fae92", 0.08],
    [1.2, -0.42, "#a08468", 0.02],
    [0.02, -0.7, "#6a4e40", 0],
  ];
  const g = torno(faixas.map(([r, y]): [number, number] => [r, y]), 30);
  const pos = g.getAttribute("position");
  const linha = faixas.length;
  for (let i = 0; i < pos.count; i++) {
    // Achata atrás, onde encosta no tronco, e ondula a beirada.
    const a = Math.atan2(pos.getX(i), pos.getZ(i));
    const d = Math.hypot(pos.getX(i), pos.getZ(i));
    const z = pos.getZ(i) * 1.25 + 1.05;
    pos.setXYZ(i, pos.getX(i) * 1.02, pos.getY(i) + 0.05 * Math.sin(a * 7) * d * 0.5, z);
  }
  g.computeVertexNormals();
  let k = 0;
  const pintada = pintar(g, () => c.set(faixas[k++ % linha][2]), [0.05, 0, 0, 0.3]);
  const aMat = pintada.getAttribute("aMat");
  for (let i = 0; i < aMat.count; i++) aMat.setZ(i, faixas[i % linha][3]);
  return juntar([pintada]);
};

const instanciada = (g: BufferGeometry, material: InstancedMesh["material"], n: number): InstancedMesh => {
  const t = new InstancedBufferAttribute(new Float32Array(n * 4).fill(1), 4);
  t.setUsage(DynamicDrawUsage);
  g.setAttribute("aTinta", t);
  return new InstancedMesh(g, material, n);
};

/** O que brilha na mata só brilha quando a luz do assobio chega. */
export const ACENDE = "emite *= acesoEm(vPos);";
/**
 * Mar de copas visto de cima, até o horizonte. Só tem frente: de dentro da mata
 * ele não existe. Abre um buraco na clareira, por onde Tiê sobe.
 */
export const criarDossel = (m: Mundo): Mesh => {
  const g = new PlaneGeometry(1900, 1700, 76, 68);
  g.rotateX(-Math.PI / 2).translate(0, 0, -940);
  const v = g.getAttribute("position");
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i);
    const z = v.getZ(i);
    v.setY(i, m.terreno.altura(limitar(x, -230, 230), Math.max(z, -545)) + 36 + 6 * ruido(x * 0.01, z * 0.01, 71));
  }
  g.computeVertexNormals();
  const gaveta = m.objetos.find((o) => o.tipo === "gaveta")!.pos;
  const malha = new Mesh(
    pintar(g, "#24594e", [0, 0, 0, 0.2]),
    materialSolido({
      uniforms: { uBuraco: { value: gaveta } },
      declara: /* glsl */ `
uniform vec3 uBuraco;
vec3 corDaFlor = vec3(0.0);`,
      base: /* glsl */ `
  if (distance(vPos.xz, uBuraco.xz) < 54.0) discard;
  // Cada casa da grade tem um pompom fora do centro.
  vec2 q = vPos.xz / 15.0;
  vec2 casa = floor(q);
  float menor = 9.0;
  vec2 fora = vec2(0.0);
  float sorte = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    vec2 k = casa + vec2(float(i), float(j));
    float h = fract(sin(dot(k, vec2(127.1, 311.7))) * 43758.5453);
    vec2 d = q - k - 0.5 - (vec2(h, fract(h * 37.0)) - 0.5) * 0.7;
    float l = dot(d, d) * (1.0 + 0.5 * fract(h * 71.0));
    if (l < menor) {
      menor = l;
      fora = d;
      sorte = h;
    }
  }
  vec4 la = texture(uRuido, vPos.xz * 0.05);
  float longe = smoothstep(260.0, 700.0, dist);
  n = normalize(vec3(fora.x * 1.5, sqrt(max(1.0 - menor * 1.3, 0.05)), fora.y * 1.5) + (vec3(la.a, 0.5, la.g) - 0.5) * 0.7);
  n = normalize(mix(n, vec3(0.0, 1.0, 0.0), longe * 0.6));
  alb *= (0.5 + 0.8 * la.g) * mix(1.0 - smoothstep(0.1, 0.62, menor) * 0.85, 0.6, longe) * (0.8 + 0.4 * sorte);
  // Um ipê florido aqui e ali, rosa ou amarelo.
  float ipe = step(0.93, fract(sorte * 53.0));
  vec3 florada = mix(vec3(0.86, 0.2, 0.44), vec3(0.95, 0.62, 0.1), step(0.5, fract(sorte * 19.0)));
  alb = mix(alb, florada * (0.45 + 0.9 * la.g) * (1.0 - smoothstep(0.1, 0.62, menor) * 0.8), ipe);
  vec2 f = vPos.xz * 0.42;
  vec2 k = floor(f);
  float h = fract(sin(dot(k, vec2(269.5, 183.3))) * 43758.5453);
  f = fract(f) - 0.5 - (vec2(fract(h * 17.0), fract(h * 31.0)) - 0.5) * 0.6;
  float flor = smoothstep(0.22, 0.07, length(f)) * step(0.66, h) * (1.0 - smoothstep(0.2, 0.5, menor));
  flor = mix(flor, 0.05, smoothstep(150.0, 420.0, dist));
  corDaFlor = mix(vec3(1.0, 0.36, 0.6), vec3(1.0, 0.74, 0.3), step(0.84, h)) * flor * acesoEm(vPos) + florada * ipe * 0.16;`,
      brilho: "cor += corDaFlor * 0.9;",
    }),
  );
  return malha;
};

/** Lado de cada canteiro e até onde ele aparece. */
const CANTEIRO = 48;
const LONGE = 105;

/** O que só existe na mata: samambaias, degraus de cogumelo e teias. */
export class MataVisual {
  readonly grupo = new Group();
  private readonly canteiros: { malha: InstancedMesh; centro: Vector3 }[] = [];
  private readonly orelhas: InstancedMesh;
  private readonly teias: InstancedMesh;

  constructor(
    private readonly m: Mundo,
    densidade: number,
  ) {
    this.plantar(densidade);
    this.orelhas = instanciada(
      orelha(),
      materialSolido({ instancias: true, base: "emite *= 0.35 + vSorte + 0.3 * sin(uTempo * 9.0) * vSorte * step(vSorte, 0.9);" }),
      m.orelhas.length,
    );
    this.orelhas.castShadow = true;
    this.orelhas.frustumCulled = false;
    this.teias = this.tecer();
    this.grupo.add(this.orelhas, this.teias);
  }

  private plantar(densidade: number): void {
    const { m } = this;
    const r = sorteio(515);
    const montes = new Map<string, Matrix4[]>();
    const trilha = m.caminho;
    const mascara = m.nivel.mascara!.em;
    const gaveta = m.objetos.find((o) => o.tipo === "gaveta")!.pos;
    const quantas = Math.round(1500 * densidade);
    for (let i = 0; i < quantas; i++) {
      const s = r() * trilha.total;
      trilha.ponto(s, p);
      if (p.z < -420) continue;
      const a = r() * 6.28;
      const d = 3 + 40 * r() ** 1.5;
      const x = p.x + Math.cos(a) * d;
      const z = p.z + Math.sin(a) * d;
      const chao = m.chao(x, z);
      if (mascara(x, z) > 0 || gaveta.distanceTo(e.set(x, gaveta.y, z)) < 21) continue;
      trilha.ponto(trilha.maisPerto(x, chao + 1, z, 1), p);
      const perto = Math.hypot(p.x - x, p.z - z);
      const esc = 0.55 + 0.95 * r() * limitar(perto / 9, 0.3, 1);
      if (perto < 1.4 + esc * 1.5) continue;
      if (Math.abs(m.chao(x + 1.5, z) - m.chao(x - 1.5, z)) + Math.abs(m.chao(x, z + 1.5) - m.chao(x, z - 1.5)) > 4) continue;
      const k = `${Math.floor(x / CANTEIRO)}|${Math.floor(z / CANTEIRO)}`;
      const l = montes.get(k) ?? [];
      montes.set(k, l);
      q1.setFromUnitVectors(CIMA, m.terreno.normal(x, z, e)).multiply(q2.setFromAxisAngle(CIMA, r() * 6.28));
      l.push(new Matrix4().compose(new Vector3(x, chao - 0.05, z), q1.clone(), new Vector3(esc, esc * (0.85 + 0.4 * r()), esc)));
    }
    const forma = samambaia();
    const material = materialSolido({ instancias: true, dupla: true, base: ACENDE });
    for (const lista of montes.values()) {
      const malha = instanciada(forma.clone(), material, lista.length);
      lista.forEach((q, i) => malha.setMatrixAt(i, q));
      malha.computeBoundingSphere();
      this.canteiros.push({ malha, centro: malha.boundingSphere!.center });
      this.grupo.add(malha);
    }
  }

  /** Teias de crochê preto, tecidas no shader. */
  private tecer(): InstancedMesh {
    const g = pintar(mover(new PlaneGeometry(8.2, 7), [0, 0, 0]), "#0d0c12", [0.3, 0, 0, 0]);
    const malha = instanciada(
      g,
      materialSolido({
        instancias: true,
        dupla: true,
        base: /* glsl */ `
  vec2 q = vLocal.xy / vec2(4.0, 3.4);
  float r = length(q);
  float a = atan(q.y, q.x);
  // vSorte conta os segundos depois de romper: o buraco abre do meio.
  float some = max(vSorte, 0.0) * 1.9;
  // De um raio ao outro o fio cede para dentro, como em toda teia.
  float vao = abs(fract(a / 6.2831853 * 13.0) - 0.5) * 2.0;
  float raios = vao / 26.0 * 6.2831853 * r * 3.6;
  float cede = 1.0 - 0.11 * (1.0 - (1.0 - vao) * (1.0 - vao));
  float volta = r / cede * 8.5;
  float aneis = abs(fract(volta) - 0.5) / 8.5 * 3.6;
  // Bicos de crochê na beirada.
  float bico = 0.9 + 0.08 * (1.0 - vao * vao);
  float babado = abs(r - bico) * 3.6;
  float w = max(fwidth(volta) / 8.5 * 3.6, 0.004);
  float fio = min(min(raios - 0.022, aneis - 0.018), babado - 0.05);
  if (r > bico + 0.02 || fio > w || r < some) discard;
  float gota = smoothstep(0.13, 0.04, length(vec2(raios, aneis)));
  float aceso = acesoEm(vPos);
  alb = mix(vec3(0.07, 0.07, 0.1), vec3(0.5, 0.85, 0.95), gota * 0.5);
  emite = (0.06 + gota * 0.5) * aceso;`,
      }),
      this.m.teias.length,
    );
    malha.castShadow = false;
    malha.frustumCulled = false;
    this.m.teias.forEach((t, i) => {
      e.setScalar(t.esc);
      malha.setMatrixAt(i, m1.compose(t.pos, q1.setFromAxisAngle(CIMA, t.yaw), e));
    });
    return malha;
  }

  quadro(_dt: number, m: Mundo, camera: PerspectiveCamera): void {
    // A pipa de Tiê ilumina em volta, e mais quando o assobio passa.
    const f = U.uAcendeForca.value;
    const aceso = Math.max(f.x, f.y, f.z, (m.sinais.depois ?? 0) * 0.7);
    p.copy(m.jogador.pos);
    U.uLuzPos.value[1].set(p.x, p.y + 3.2, p.z, 34);
    U.uLuzCor.value[1].set("#7ff0dc").multiplyScalar(0.7 + 1.5 * aceso);
    // No fundo da gaveta ficou uma luz quente, a única da mata.
    const no = m.nos[0];
    U.uLuzPos.value[2].set(no.pos.x, no.pos.y - 5.4, no.pos.z + 7.5, 30);
    U.uLuzCor.value[2].set("#ffae5e").multiplyScalar(2.6 + 2.4 * no.desfaz);
    for (const k of this.canteiros) k.malha.visible = k.centro.distanceTo(camera.position) < LONGE;
    const tinta = this.orelhas.geometry.getAttribute("aTinta") as InstancedBufferAttribute;
    m.orelhas.forEach((o, i) => {
      // Fechada, ela fica dobrada para cima, encostada no tronco.
      const a = o.aberta * o.aberta * (3 - 2 * o.aberta);
      q1.setFromAxisAngle(CIMA, o.yaw).multiply(q2.setFromAxisAngle(e.set(1, 0, 0), -1.25 * (1 - a)));
      e.set(0.5 + 0.5 * a, 1, 0.34 + 0.66 * a).multiplyScalar(o.esc);
      this.orelhas.setMatrixAt(i, m1.compose(o.pos, q1, e));
      tinta.setW(i, a);
    });
    this.orelhas.instanceMatrix.needsUpdate = true;
    tinta.needsUpdate = true;
    const rota = this.teias.geometry.getAttribute("aTinta") as InstancedBufferAttribute;
    m.teias.forEach((t, i) => rota.setW(i, t.rota));
    rota.needsUpdate = true;
  }
}
