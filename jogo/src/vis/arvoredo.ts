import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  Frustum,
  Group,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Sphere,
  Vector3,
  type PerspectiveCamera,
} from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { ruido, sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { MEDIDAS } from "../sim/objetos";
import { BORDADO, texturaBordado } from "./bordado";
import { pintar } from "./escultura";
import { materialSolido } from "./material";
import { texturaAlgodao } from "./nuvem";
import { juntar, mover, tubo } from "./pecas";

const A = MEDIDAS.arvore;
const c = new Color();

/** Raio do tronco da samaúma: liso em cima, com sapopemas no pé. */
const raioEm = (a: number, y: number): number => {
  const aba = Math.abs(Math.cos(a * 2.5 + 0.4 * Math.sin(a))) ** 7;
  const pe = Math.max(y, 0);
  return (
    A.raio * 0.74 * (1 - 0.3 * (pe / A.altura)) +
    aba * 3.9 * Math.exp(-pe / 3.1) +
    0.8 * Math.exp(-pe / 1.4) +
    0.14 * Math.sin(a * 9 + y * 0.2)
  );
};

const tronco = (lados: number, alturas: number[]): BufferGeometry => {
  const g = new CylinderGeometry(1, 1, 1, lados, alturas.length - 1, true);
  const p = g.getAttribute("position");
  const linha = lados + 1;
  for (let j = 0; j < alturas.length; j++) {
    for (let i = 0; i <= lados; i++) {
      const a = (i / lados) * Math.PI * 2;
      const y = alturas[alturas.length - 1 - j];
      const r = raioEm(a, y);
      p.setXYZ(j * linha + i, Math.sin(a) * r, y, Math.cos(a) * r);
    }
  }
  const s = mergeVertices(g.deleteAttribute("uv").deleteAttribute("normal"));
  s.computeVertexNormals();
  return s;
};

/** Galhos que abrem em leque e seguram os pompons. */
const galhos = (quantos: number, lados: number): BufferGeometry[] =>
  Array.from({ length: quantos }, (_, i) => {
    const a = ((i + 0.5) / quantos) * Math.PI * 2;
    const d = A.copa * 0.62;
    const ponto = (t: number) => new Vector3(Math.sin(a) * d * t, A.altura - 10 + 10.5 * Math.sqrt(t), Math.cos(a) * d * t);
    return pintar(tubo([0, 0.25, 0.6, 1].map(ponto), 0.62, 5, lados), "#54424c");
  });

/** Copa de pompons achatados, larga como guarda-chuva. */
const copa = (bolas: number, detalhe: number): BufferGeometry[] => {
  const r = sorteio(58);
  return Array.from({ length: bolas }, (_, i) => {
    const a = (i / (bolas - 1)) * Math.PI * 2 + r() * 0.5;
    const centro = i === 0;
    // Um anel de dentro, mais alto, e um de fora, mais baixo.
    const fora = i % 2 === 0;
    const d = centro ? 0 : A.copa * (fora ? 0.86 : 0.5);
    const raio = A.copa * (centro ? 0.62 : fora ? 0.42 + 0.1 * r() : 0.5);
    const g = mergeVertices(new IcosahedronGeometry(1, detalhe).deleteAttribute("uv").deleteAttribute("normal"));
    const p = g.getAttribute("position");
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k);
      const y = p.getY(k);
      const z = p.getZ(k);
      const e = 1 + 0.16 * ruido(x * 2.2 + i * 7, z * 2.2 + y * 1.6, 12);
      p.setXYZ(k, x * e, y * e, z * e);
    }
    mover(g, [Math.sin(a) * d, A.altura + (centro ? 3.4 : fora ? -1.4 + 1.4 * r() : 1.2), Math.cos(a) * d], [0, a, 0], [raio, raio * 0.5, raio]);
    g.computeVertexNormals();
    return pintar(g, (q) => c.set("#24594e").multiplyScalar(0.7 + 0.5 * ((q.y - A.altura + 4) / 9)), [0, 0, 0, 0.35]);
  });
};

const casca = (lados: number, alturas: number[]): BufferGeometry => pintar(tronco(lados, alturas), "#54424c");
const ANEIS = [-3, 0, 0.9, 2, 3.4, 5.2, 8, 12, 18, 26, 36, A.altura];

/** De perto, de médio, de longe, e a gigante, que tem forma só dela. */
const NIVEIS: { ate: number; forma: () => BufferGeometry }[] = [
  { ate: 46, forma: () => juntar([casca(40, ANEIS), ...galhos(6, 6), ...copa(11, 2)]) },
  { ate: 112, forma: () => juntar([casca(20, [-3, 0, 1.6, 3.6, 7, 16, A.altura]), ...galhos(5, 4), ...copa(9, 1)]) },
  { ate: 330, forma: () => juntar([casca(8, [-3, 3, A.altura]), ...copa(5, 1)]) },
  { ate: 0, forma: () => juntar([casca(80, ANEIS), ...galhos(8, 10), ...copa(13, 3)]) },
];
const GIGANTE = 3;

/** Todas as árvores do capítulo, cada uma com o detalhe que a distância pede. */
export class Arvoredo {
  readonly grupo = new Group();
  private readonly malhas: InstancedMesh[];
  private readonly matrizes: Matrix4[];
  private readonly sortes: number[];
  private readonly esferas: Sphere[];
  private readonly corte = new Frustum();
  private readonly aux = new Matrix4();

  constructor(
    m: Mundo,
    /** As árvores têm bordado que acende com o assobio. */
    private readonly acende: boolean,
  ) {
    const lista = m.objetos.filter((o) => o.tipo === "arvore");
    this.matrizes = lista.map((o) => new Matrix4().compose(o.pos, o.rot, o.esc));
    this.sortes = lista.map((o) => o.sorte);
    this.esferas = lista.map(
      (o) => new Sphere(new Vector3(0, A.altura * 0.55 * o.esc.y, 0).add(o.pos), A.altura * 0.64 * o.esc.y),
    );
    const material = materialSolido({
      instancias: true,
      uniforms: { uBordado: { value: texturaBordado() }, ...(!acende && { uAlgodao: { value: texturaAlgodao() } }) },
      declara: BORDADO + (acende ? "" : "uniform mediump sampler3D uAlgodao;"),
      base: /* glsl */ `
  float aceso = ${acende ? "acesoEm(vPos)" : "0.0"};
  vec3 acende = vec3(0.0);
  float giro = atan(vLocal.x, vLocal.z);
  if (vMat.w < 0.1) {
    // Tronco: cordões de tecido com trepadeiras bordadas.
    float fio = giro * 26.0 + 1.6 * sin(vLocal.y * 0.35 + vSorte * 20.0);
    alb *= 0.72 + 0.34 * abs(sin(fio)) + 0.35 * (texture(uRuido, vec2(giro * 0.5, vLocal.y * 0.05)).g - 0.5);
    alb = mix(alb, vec3(0.07, 0.12, 0.07), smoothstep(7.0, -1.0, vLocal.y + 5.0 * texture(uRuido, vec2(giro * 0.3, vSorte)).r) * 0.8);
    vec2 uv = vec2(giro / 3.14159265 + vSorte * 7.0, vLocal.y / 9.5);
    acende = bordar(alb, uv, aceso, smoothstep(0.0, 1.6, vLocal.y) * (1.0 - smoothstep(26.0, 42.0, vLocal.y)));
  } else {
    // Copa em cima da câmera desmancha, para não tapar Tiê.
    if (dist < 4.0 + 16.0 * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453)) discard;
    // Copa de lã, com flores que abrem quando a luz chega.
${
      acende
        ? ""
        : `
    // De dia se vê cada tufo de folhas.
    vec4 tufo = texture(uAlgodao, vPos / 24.0);
    vec4 folha = texture(uAlgodao, vPos.zxy / 7.0);
    n = normalize(n - (tufo.rgb - 0.5) * 1.5 - (folha.gbr - 0.5) * 1.3);
    alb *= vec3(3.3, 2.5, 1.0) * mix(0.4, 1.25, tufo.a) * mix(0.55, 1.2, folha.a);
    // Contorno de folhas, não de polígono.
    if (dot(normalize(vNor), V) < 0.5 * folha.a - 0.06) discard;`
    }
    vec4 la = texture(uRuido, vLocal.xz * 0.11 + vLocal.y * vec2(0.09, 0.06) + vSorte * 3.0);
    alb *= 0.55 + 0.9 * la.g;
    n = normalize(n + (vec3(la.a, la.g, la.r) - 0.5) * 0.7);
    vec2 q = vLocal.xz * 0.62 + vSorte * 40.0;
    vec2 k = floor(q);
    float h = fract(sin(dot(k, vec2(127.1, 311.7))) * 43758.5453);
    vec2 f = fract(q) - 0.5 - (vec2(fract(h * 17.0), fract(h * 31.0)) - 0.5) * 0.6;
    float flor = smoothstep(0.2, 0.06, length(f)) * step(0.62, h) * smoothstep(0.0, 0.5, n.y);
    vec3 corFlor = mix(vec3(1.0, 0.36, 0.6), vec3(1.0, 0.74, 0.3), step(0.8, h));
    alb = mix(alb, corFlor * ${acende ? "0.4" : "0.9"}, flor);
    acende = corFlor * flor * aceso * 0.9;
  }
  emite = 0.0;`,
      brilho: "cor += acende;",
    });
    this.malhas = NIVEIS.map(({ forma }, i) => {
      const g = forma();
      g.setAttribute("aTinta", new InstancedBufferAttribute(new Float32Array(lista.length * 4), 4));
      const malha = new InstancedMesh(g, material, lista.length);
      malha.frustumCulled = false;
      malha.castShadow = i !== 2;
      this.grupo.add(malha);
      return malha;
    });
  }

  quadro(_dt: number, _m: Mundo, camera: PerspectiveCamera): void {
    this.corte.setFromProjectionMatrix(this.aux.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const quantos = NIVEIS.map(() => 0);
    for (let i = 0; i < this.esferas.length; i++) {
      const e = this.esferas[i];
      const d = Math.hypot(e.center.x - camera.position.x, e.center.z - camera.position.z);
      const perto = NIVEIS.findIndex((k) => d * A.altura * 0.64 < k.ate * e.radius);
      // Vista de cima e de dia, a copa precisa do contorno mais redondo.
      const n = e.radius > A.altura || (!this.acende && perto === 0) ? GIGANTE : perto;
      // As de perto ficam mesmo fora da tela: a sombra delas aparece.
      if (n < 0 || (n === 2 && !this.corte.intersectsSphere(e))) continue;
      const malha = this.malhas[n];
      const k = quantos[n]++;
      malha.setMatrixAt(k, this.matrizes[i]);
      (malha.geometry.getAttribute("aTinta") as InstancedBufferAttribute).setXYZW(k, 1, 1, 1, this.sortes[i]);
    }
    this.malhas.forEach((malha, n) => {
      malha.count = quantos[n];
      malha.visible = quantos[n] > 0;
      malha.instanceMatrix.needsUpdate = true;
      malha.geometry.getAttribute("aTinta").needsUpdate = true;
    });
  }
}
