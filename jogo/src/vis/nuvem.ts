import {
  Data3DTexture,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  Vector3,
  type BufferAttribute,
  type BufferGeometry,
  type PerspectiveCamera,
} from "three";
import { sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { criarMaterial } from "./base";
import { esculpir, unir } from "./escultura";

let algodao3d: Data3DTexture | null = null;

/** Gomos de algodão que se repetem nos três eixos: inclinação em RGB, miolo em A. */
export const texturaAlgodao = (): Data3DTexture => {
  if (algodao3d) return algodao3d;
  const lado = 48;
  const alt = new Float32Array(lado ** 3);
  const r = sorteio(4242);
  for (const [casas, peso] of [[5, 0.72], [11, 0.28]]) {
    const pts = Array.from({ length: casas ** 3 }, () => [r(), r(), r(), 0.8 + 0.5 * r()]);
    for (let z = 0, o = 0; z < lado; z++) {
      const w = (z / lado) * casas;
      for (let y = 0; y < lado; y++) {
        const v = (y / lado) * casas;
        for (let x = 0; x < lado; x++, o++) {
          const u = (x / lado) * casas;
          const i0 = Math.floor(u);
          const j0 = Math.floor(v);
          const k0 = Math.floor(w);
          // Mínimo suave: os gomos encostam sem deixar risco.
          let soma = 0;
          for (let k = k0 - 1; k <= k0 + 1; k++) {
            for (let j = j0 - 1; j <= j0 + 1; j++) {
              for (let i = i0 - 1; i <= i0 + 1; i++) {
                const p = pts[(((k + casas) % casas) * casas + ((j + casas) % casas)) * casas + ((i + casas) % casas)];
                const d2 = ((u - i - p[0]) ** 2 + (v - j - p[1]) ** 2 + (w - k - p[2]) ** 2) * p[3];
                if (d2 < 2) soma += Math.exp(-9 * d2);
              }
            }
          }
          alt[o] += peso * Math.max(0, 1 + Math.log(soma + 1e-4) / 7);
        }
      }
    }
  }
  const px = new Uint8Array(lado ** 3 * 4);
  const em = (x: number, y: number, z: number): number =>
    alt[(((z + lado) % lado) * lado + ((y + lado) % lado)) * lado + ((x + lado) % lado)];
  const byte = (x: number): number => Math.round(255 * Math.min(1, Math.max(0, x)));
  for (let z = 0, o = 0; z < lado; z++) {
    for (let y = 0; y < lado; y++) {
      for (let x = 0; x < lado; x++, o += 4) {
        px[o] = byte(0.5 + (em(x + 1, y, z) - em(x - 1, y, z)) * 1.7);
        px[o + 1] = byte(0.5 + (em(x, y + 1, z) - em(x, y - 1, z)) * 1.7);
        px[o + 2] = byte(0.5 + (em(x, y, z + 1) - em(x, y, z - 1)) * 1.7);
        px[o + 3] = byte(em(x, y, z));
      }
    }
  }
  algodao3d = new Data3DTexture(px, lado, lado, lado);
  algodao3d.wrapS = algodao3d.wrapT = algodao3d.wrapR = RepeatWrapping;
  algodao3d.magFilter = LinearFilter;
  algodao3d.minFilter = LinearMipmapLinearFilter;
  algodao3d.generateMipmaps = true;
  algodao3d.needsUpdate = true;
  return algodao3d;
};

/** Luz em algodão grosso: entra, espalha e acende a beirada do outro lado. */
export const COR_NUVEM = /* glsl */ `
uniform mediump sampler3D uAlgodao;
vec3 corNuvem(vec3 p, vec3 liso, vec3 V, float dist, vec3 tom, float sol, float aberto) {
  vec3 q = p + uTempo * vec3(0.25, 0.0, 0.7);
  float medio = 1.0 - smoothstep(120.0, 520.0, dist);
  float perto = 1.0 - smoothstep(20.0, 90.0, dist);
  vec4 a = texture(uAlgodao, q / 128.0);
  vec4 b = texture(uAlgodao, q.zxy / 47.0);
  vec4 c = texture(uAlgodao, q.yzx / 15.0);
  vec3 incl = (a.rgb - 0.5) * 1.5 + (b.gbr - 0.5) * 1.5 * medio + (c.brg - 0.5) * 1.0 * perto;
  vec3 n = normalize(liso - incl);
  float vinco = mix(0.66, 1.08, smoothstep(0.1, 0.85, a.a)) * mix(1.0, mix(0.72, 1.1, smoothstep(0.1, 0.9, b.a)), medio);
  vinco *= mix(1.0, mix(0.84, 1.08, c.a), perto);
  float dif = smoothstep(-0.55, 0.95, dot(n, uSol)) * sol;
  vec3 cor = tom * (uCorSol * dif + mix(uCorChao, uCorAmb, n.y * 0.5 + 0.5) * mix(0.5, 1.0, aberto) * vinco);
  // Contra o sol, o que é fino acende por dentro.
  float contra = pow(max(dot(-V, uSol), 0.0), 2.5);
  float fina = pow(1.0 - max(dot(n, V), 0.0), 2.0);
  cor += uCorSol * tom * contra * (0.08 + 0.8 * fina) * (0.3 + 0.7 * sol) * aberto * vinco;
  // Silhueta de algodão, sem corte seco contra o céu.
  float beira = pow(1.0 - max(dot(liso, V), 0.0), 4.0);
  return mix(cor, ceuCor(-V), beira * 0.55 * smoothstep(12.0, 90.0, dist));
}
`;

const bola = (x: number, y: number, z: number, r: number) => [x, y, z, r] as const;

/** Junta bolas em uma nuvem só. A base fica chata. */
const algodao = (bolas: (readonly [number, number, number, number])[], passo: number): BufferGeometry => {
  const min = new Vector3(1e9, 1e9, 1e9);
  const max = min.clone().negate();
  for (const [x, y, z, r] of bolas) {
    min.min(new Vector3(x - r, y - r, z - r));
    max.max(new Vector3(x + r, y + r, z + r));
  }
  const g = esculpir(
    (x, y, z) => {
      let d = 1e9;
      for (const [a, b, c, r] of bolas) d = unir(d, Math.hypot(x - a, y - b, z - c) - r, 0.9);
      return d;
    },
    min.subScalar(passo * 2),
    max.addScalar(passo * 2),
    passo,
  );
  g.computeVertexNormals();
  return g;
};

const arco = (): BufferGeometry => {
  const r = sorteio(31);
  const bolas = [];
  for (let i = 0; i <= 18; i++) {
    const g = (i / 18) * Math.PI * 1.2 - 0.3;
    const grossa = 4.6 + 2.6 * Math.abs(Math.cos(g)) + 1.4 * r();
    bolas.push(bola(Math.cos(g) * 25, Math.sin(g) * 22, (r() - 0.5) * 4, grossa));
    for (let k = 0; k < 6; k++) {
      const a = r() * 6.28;
      const fora = grossa * (0.75 + 0.35 * r());
      const d = 25 + Math.cos(a) * fora;
      bolas.push(bola(Math.cos(g) * d, Math.sin(g) * (d - 3), Math.sin(a) * fora + (r() - 0.5) * 3, 1.5 + 2.3 * r()));
    }
  }
  return algodao(bolas, 1.15);
};

const torre = (semente: number): BufferGeometry => {
  const r = sorteio(semente);
  const bolas = [];
  for (let i = 0; i < 30; i++) {
    const k = i / 29;
    const largura = 24 * (1 - k * 0.74);
    const a = r() * 6.28;
    const d = largura * Math.sqrt(r()) * 0.85;
    const raio = 6 + 8 * (1 - k) + 3 * r();
    bolas.push(bola(Math.cos(a) * d, k * 60, Math.sin(a) * d, raio));
    for (let n = 0; n < 4; n++) {
      const g = r() * 6.28;
      const sobe = r() * 0.9;
      const w = Math.sqrt(1 - sobe * sobe) * raio * 0.92;
      bolas.push(bola(Math.cos(a) * d + Math.cos(g) * w, k * 60 + sobe * raio * 0.92, Math.sin(a) * d + Math.sin(g) * w, raio * (0.3 + 0.22 * r())));
    }
  }
  return algodao(bolas, 1.9);
};

const ARCOS: [x: number, y: number, z: number, esc: number][] = [
  [-62, 76, 850, 1],
  [-90, 40, 715, 0.8],
  [50, 58, 262, 0.95],
  [-108, 50, 90, 1.1],
  [74, 40, -478, 0.9],
  [-84, 78, -704, 1],
];

const criarMaterialNuvem = (): ReturnType<typeof criarMaterial> =>
  criarMaterial({
    side: DoubleSide,
    uniforms: { uAlgodao: { value: texturaAlgodao() }, uTom: { value: new Vector3(1, 0.97, 0.94) } },
    vertexShader: /* glsl */ `
varying vec3 vPos, vNor;
varying float vAlto;
void main() {
  mat4 mm = modelMatrix * instanceMatrix;
  vec4 w = mm * vec4(position, 1.0);
  vPos = w.xyz;
  vNor = mat3(mm) * normal;
  vAlto = clamp(position.y / 30.0, 0.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: /* glsl */ `
uniform vec3 uTom;
varying vec3 vPos, vNor;
varying float vAlto;
${COR_NUVEM}
void main() {
  vec3 V = cameraPosition - vPos;
  float dist = length(V);
  // Quem entra na nuvem vê a nuvem se desmanchar.
  float grao = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  V /= dist;
  vec3 liso = normalize(vNor) * (gl_FrontFacing ? 1.0 : -1.0);
  // A beirada é de fiapo: some aos poucos, não corta. Por trás dela há mais nuvem.
  float fiapo = texture(uAlgodao, vPos.zxy / 11.0).a * 0.5;
  float cheia = gl_FrontFacing ? smoothstep(0.02, 0.3 + fiapo, dot(liso, V)) : smoothstep(0.1, 0.5, dot(liso, V));
  if (grao > smoothstep(5.0, 26.0, dist) * cheia) discard;
  vec3 cor = corNuvem(vPos, liso, V, dist, uTom, 1.0, 0.72 + 0.28 * vAlto);
  gl_FragColor = vec4(nevoa(viver(cor, vPos), vPos), 1.0);
}`,
  });

/** Arcos por onde a linha passa e torres que fecham o horizonte. */
export const criarNuvensDePe = (m: Mundo): Group => {
  const grupo = new Group();
  const material = criarMaterialNuvem();
  const mm = new Matrix4();
  const giro = new Quaternion();
  const cima = new Vector3(0, 1, 0);
  const t = new Vector3();
  const por = (g: BufferGeometry, lugares: { pos: Vector3; yaw: number; esc: number }[]): void => {
    const malha = new InstancedMesh(g, material, lugares.length);
    lugares.forEach((l, i) => {
      malha.setMatrixAt(i, mm.compose(l.pos, giro.setFromAxisAngle(cima, l.yaw), new Vector3(l.esc, l.esc, l.esc)));
    });
    malha.computeBoundingSphere();
    grupo.add(malha);
  };
  por(
    arco(),
    ARCOS.map(([x, y, z, esc]) => {
      const s = m.caminho.maisPerto(x, y, z, 1);
      const pos = m.caminho.ponto(s, new Vector3());
      m.caminho.tangente(s, t);
      pos.y -= 9 * esc;
      return { pos, yaw: Math.atan2(t.x, t.z), esc };
    }),
  );
  const r = sorteio(515);
  const torres: { pos: Vector3; yaw: number; esc: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const s = ((i + r()) / 26) * m.caminho.total;
    const p = m.caminho.ponto(s, new Vector3());
    m.caminho.tangente(s, t).setY(0).normalize();
    const esc = 0.8 + 1.1 * r();
    const lado = (i % 2 ? 1 : -1) * (86 + 58 * esc + 120 * r());
    // Nada de torre na frente do sol, no fim.
    if (p.z < -560 && Math.abs(lado) < 190) continue;
    torres.push({
      pos: m.noChao(p.x - t.z * lado, p.z + t.x * lado, -14),
      yaw: r() * 6.28,
      esc,
    });
  }
  por(torre(7), torres.filter((_, i) => i % 2 === 0));
  por(torre(23), torres.filter((_, i) => i % 2 === 1));
  return grupo;
};

const CAIXA = new Vector3(300, 70, 300);

/** Véus de névoa que passam pela câmera e dão velocidade ao voo. */
export class Veus {
  readonly malha: InstancedMesh;
  private readonly lugar: InstancedBufferAttribute;
  private readonly altura: Float32Array;

  constructor(quantos: number) {
    const r = sorteio(99);
    const g = new PlaneGeometry(1, 1);
    this.lugar = new InstancedBufferAttribute(new Float32Array(quantos * 4), 4);
    this.altura = new Float32Array(quantos);
    for (let i = 0; i < quantos; i++) {
      this.lugar.setXYZW(i, r() * CAIXA.x, 0, r() * CAIXA.z, 16 + 26 * r());
      this.altura[i] = 5 + CAIXA.y * r() ** 1.8;
    }
    g.setAttribute("aLugar", this.lugar);
    this.malha = new InstancedMesh(
      g,
      criarMaterial({
        transparent: true,
        depthWrite: false,
        premultipliedAlpha: true,
        vertexShader: /* glsl */ `
attribute vec4 aLugar;
varying vec2 vUv;
varying vec3 vPos;
varying float vSorte, vForca;
void main() {
  vec3 d = cameraPosition - aLugar.xyz;
  float l = length(d);
  vec3 z = d / l;
  vec3 x = normalize(vec3(z.z, 0.0, -z.x));
  vec3 y = cross(z, x);
  vUv = uv;
  vSorte = fract(aLugar.w * 7.31);
  vForca = smoothstep(7.0, 34.0, l) * (1.0 - smoothstep(105.0, 145.0, l));
  vPos = aLugar.xyz + (x * position.x * 1.7 + y * position.y) * aLugar.w;
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}`,
        fragmentShader: /* glsl */ `
varying vec2 vUv;
varying vec3 vPos;
varying float vSorte, vForca;
void main() {
  vec2 q = vUv - 0.5;
  float r = length(q) * 2.0;
  vec2 o = vec2(vSorte * 3.0, uTempo * 0.006);
  float f = texture(uRuido, vUv * 0.5 + o).r * 0.7 + texture(uRuido, vUv * 1.3 - o).g * 0.5;
  float a = smoothstep(0.34, 0.95, f * (1.0 - r * r) * 1.25) * vForca * 0.42;
  if (a < 0.004) discard;
  vec3 V = normalize(cameraPosition - vPos);
  float contra = pow(max(dot(-V, uSol), 0.0), 3.0);
  vec3 cor = uNuvemLuz * (0.5 + 0.5 * vUv.y) + uCorAmb * 0.25 + uCorSol * contra * 0.5;
  gl_FragColor = vec4(nevoa(cor, vPos) * a, a);
}`,
      }),
      quantos,
    );
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 6;
  }

  /** Mantém os véus em volta da câmera: o que fica para trás volta na frente. */
  quadro(m: Mundo, camera: PerspectiveCamera): void {
    const c = camera.position;
    const l = this.lugar;
    const volta = (x: number, centro: number, lado: number): number =>
      x - Math.floor((x - centro) / lado + 0.5) * lado;
    let mudou = false;
    for (let i = 0; i < l.count; i++) {
      const x = volta(l.getX(i), c.x, CAIXA.x);
      const z = volta(l.getZ(i), c.z, CAIXA.z);
      if (x === l.getX(i) && z === l.getZ(i) && l.getY(i) !== 0) continue;
      l.setXYZ(i, x, m.chao(x, z) + this.altura[i] + l.getW(i) * 0.3, z);
      mudou = true;
    }
    if (mudou) (l as BufferAttribute).needsUpdate = true;
  }
}
