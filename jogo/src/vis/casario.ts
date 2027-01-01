import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  type ShaderMaterial,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Curva, sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { pintar } from "./escultura";
import { texturaEstampas } from "./estampas";
import { materialSolido } from "./material";
import { METAL, juntar, mover } from "./pecas";

const m1 = new Matrix4();
const c = new Color();

/**
 * Casa de pano em uma caixa de lado 1. O shader lê o tamanho real na escala e
 * desenha portas, janelas e costuras em metros. A mureta passa de y = 1: o que
 * sobra não estica junto com a casa.
 */
const geometriaCasa = (): BufferGeometry => {
  const corpo = new BoxGeometry(1, 1, 1);
  corpo.setIndex(Array.from(corpo.index!.array).filter((_, i) => Math.floor(i / 6) !== 3));
  const p = [pintar(mover(corpo, [0, 0.5, 0]), "#ffffff")];
  const l = 0.032;
  for (const [x, z, larg, prof] of [
    [0, 0.5 - l / 2, 1, l],
    [0, -0.5 + l / 2, 1, l],
    [0.5 - l / 2, 0, l, 1 - 2 * l],
    [-0.5 + l / 2, 0, l, 1 - 2 * l],
  ]) {
    const g = new BoxGeometry(larg, 0.32, prof);
    g.setIndex(Array.from(g.index!.array).filter((_, i) => Math.floor(i / 6) !== 3));
    p.push(pintar(mover(g, [x, 1.16, z]), "#ffffff"));
  }
  return juntar(p);
};

const materialCasa = (): ShaderMaterial =>
  materialSolido({
    instancias: true,
    uniforms: { uEstampas: { value: texturaEstampas() } },
    declaraVertice: "flat varying vec3 vMedida, vFace, vTan;",
    vertice: /* glsl */ `
  vMedida = vec3(length(m3[0]), length(m3[1]), length(m3[2]));
  p.y += max(position.y - 1.0, 0.0) * (1.0 - vMedida.y);
  vFace = normal;
  vTan = normalize(m3 * (abs(normal.z) > 0.5 ? vec3(sign(normal.z), 0.0, 0.0) : vec3(0.0, 0.0, -sign(normal.x))));`,
    declara: /* glsl */ `
precision highp sampler2DArray;
uniform sampler2DArray uEstampas;
flat varying vec3 vMedida, vFace, vTan;
float dado(float a, float b) {
  return fract(sin(a * 127.1 + b * 311.7 + vSorte * 919.3) * 43758.5453);
}
vec3 corDoPano(float k) {
  return k < 0.16 ? vec3(0.79, 0.68, 0.48) : k < 0.3 ? vec3(0.07, 0.19, 0.36) : k < 0.44 ? vec3(0.03, 0.27, 0.23)
    : k < 0.58 ? vec3(0.78, 0.36, 0.07) : k < 0.72 ? vec3(0.62, 0.22, 0.18) : k < 0.86 ? vec3(0.3, 0.16, 0.34) : vec3(0.85, 0.78, 0.66);
}
float beirada(float d) {
  float w = fwidth(d);
  return 1.0 - smoothstep(-w, w, d);
}
/** Linha tracejada a \`d\` metros de uma borda, \`s\` metros ao longo dela. */
float ponto(float d, float s) {
  float w = max(fwidth(d), 0.001);
  float fino = 1.0 - smoothstep(0.018, 0.018 + w, abs(d));
  return fino * smoothstep(0.3, 0.38, abs(fract(s * 2.6) - 0.5) * 2.0) / (1.0 + w * 22.0);
}
float caixa2(vec2 p, vec2 m) {
  vec2 q = abs(p) - m;
  return max(q.x, q.y);
}`,
    base: /* glsl */ `
  vec3 P = vLocal * vMedida;
  if (vLocal.y > 1.0) P.y = vMedida.y + vLocal.y - 1.0;
  float motivo = floor(dado(1.0, 2.0) * 7.99);
  vec3 claro = mix(vec3(0.86, 0.76, 0.58), vec3(0.9, 0.87, 0.8), dado(3.0, 1.0));
  vec3 outro = corDoPano(dado(2.0, 7.0));
  float trama = texture(uRuido, (vPos.xz + vPos.y) * 0.9).a;
  float aceso = vidaEm(vPos).x;
  if (vFace.y > 0.5) {
    // Laje: acolchoado em losango, com a barra virada.
    vec2 b = vMedida.xz * 0.5 - abs(P.xz);
    float beira = min(b.x, b.y);
    vec2 q = vec2(P.x + P.z, P.x - P.z) * 0.62;
    vec2 f = abs(fract(q) - 0.5);
    float vinco = smoothstep(0.5, 0.36, max(f.x, f.y));
    float e = texture(uEstampas, vec3(P.xz * 0.34, motivo)).r;
    alb = mix(mix(alb, claro, 0.3), claro, e * 0.55) * (0.62 + 0.38 * vinco);
    n.xz += (fract(q) - 0.5) * mat2(0.3, 0.3, 0.3, -0.3) * (1.0 - vinco);
    n = normalize(n);
    alb = mix(alb, outro, beirada(beira - 0.42) * (1.0 - step(1.0, vLocal.y)));
    alb = mix(alb, claro, ponto(beira - 0.5, P.x + P.z));
  } else {
    bool frente = abs(vFace.z) > 0.5;
    float larg = frente ? vMedida.x : vMedida.z;
    float u = frente ? P.x * sign(vFace.z) : -P.z * sign(vFace.x);
    float v = P.y - 0.75;
    float topo = vMedida.y - P.y;
    vec4 e = texture(uEstampas, vec3(vec2(u, v) * 0.36, motivo));
    alb = mix(alb, claro, e.r * 0.82);
    alb = mix(alb, outro, e.g * 0.9);
    // Barrado de outra fazenda embaixo, com a emenda costurada.
    float barra = 0.95 + 0.25 * dado(5.0, 1.0);
    alb = mix(alb, outro * (0.8 + 0.5 * texture(uEstampas, vec3(vec2(u, v) * 0.6, 3.0)).r), beirada(v - barra));
    alb = mix(alb, claro, ponto(v - barra - 0.09, u));
    float quina = larg * 0.5 - abs(u);
    alb = mix(alb, claro, max(ponto(quina - 0.2, v), ponto(topo - 0.24, u) * step(0.0, topo)));
    // Cheia como almofada: a parede vira nas quinas.
    n += vTan * sign(u) * pow(1.0 - min(quina / 0.7, 1.0), 2.0) * 0.8;
    n.y += pow(1.0 - clamp(topo / 0.6, 0.0, 1.0), 2.0) * 0.7;
    n = normalize(n);

    float vaos = max(1.0, floor((larg - 0.7) / 2.3));
    float cel = (larg - 0.7) / vaos;
    float cu = (u + larg * 0.5 - 0.35) / cel;
    float i = floor(cu);
    float andar = floor(v / 2.95);
    vec2 q = vec2((fract(cu) - 0.5) * cel, v - andar * 2.95 - 1.55);
    float id = i + andar * 7.0 + (frente ? 0.0 : 31.0) + sign(vFace.x + vFace.z) * 13.0;
    bool cabe = cu > 0.0 && cu < vaos && andar >= 0.0 && andar * 2.95 + 3.35 < vMedida.y;
    bool porta = vFace.z > 0.5 && andar < 0.5 && i == floor(vaos * 0.5);
    if (cabe && (porta || dado(id, 4.0) < 0.84)) {
      vec2 meia = porta ? vec2(0.5, 1.05) : vec2(0.46, 0.56);
      if (porta) q.y += 0.48;
      float d = caixa2(q, meia);
      vec3 moldura = dado(6.0, 2.0) < 0.5 ? claro : outro;
      // Folhas de madeira abertas dos lados.
      if (!porta && dado(id, 9.0) < 0.55) {
        float f = caixa2(vec2(abs(q.x) - 0.74, q.y), vec2(0.2, 0.56));
        alb = mix(alb, moldura * (0.72 + 0.28 * step(0.4, fract(q.y * 7.0))), beirada(f));
      }
      alb = mix(alb, moldura, beirada(d - 0.11));
      alb = mix(alb, claro, ponto(d - 0.17, q.x + q.y));
      float dentro = beirada(d);
      float h = dado(id, 5.0);
      float luzinha = smoothstep(0.42 + 0.5 * h, 0.5 + 0.5 * h, aceso) * step(dado(id, 8.0), porta ? 0.5 : 0.88);
      // O cômodo fica atrás do vão: a cortina e a sombra andam com a câmera.
      float fundo = 0.3 / max(dot(V, n), 0.25);
      vec2 s = q - vec2(dot(V, vTan), V.y) * fundo;
      float dobra = 0.82 + 0.18 * sin(s.x * 34.0 + sin(s.y * 5.0));
      float abre = 0.1 + 0.34 * dado(id, 6.0) + 0.1 * s.y;
      float cortina = smoothstep(abre, abre + 0.03, abs(s.x)) * step(dado(id, 7.0), 0.7);
      vec3 tom = mix(vec3(1.0, 0.47, 0.13), vec3(1.0, 0.72, 0.34), dado(id, 3.0));
      vec3 quarto = tom * (0.62 + 0.5 * smoothstep(0.9, -0.5, length(s - vec2(0.0, 0.5)))) * mix(vec3(1.0), moldura * 1.5 * dobra, cortina * 0.7);
      // Gente, gato e vaso contra a luz.
      float quem = dado(id, 11.0);
      float vulto = 1.0;
      if (quem < 0.24) {
        float x = s.x - 0.1 * sin(uTempo * 0.6 + id);
        vulto = min(length(vec2(x, s.y - 0.02)) - 0.13, max(length(vec2(x * 0.72, s.y + 0.62)) - 0.38, -s.y - 1.2));
      } else if (quem < 0.34) {
        vec2 g = s + vec2(0.15, 0.42);
        vulto = min(length(g * vec2(1.0, 0.72)) - 0.13, length(g - vec2(0.02, 0.2)) - 0.085);
        vulto = min(vulto, caixa2(vec2(abs(g.x - 0.02) - 0.055, g.y - 0.29), vec2(0.022, 0.045)));
      } else if (quem < 0.48) {
        vec2 g = s + vec2(-0.12, 0.46);
        vulto = min(caixa2(g, vec2(0.1, 0.1)), length((g - vec2(0.0, 0.24)) * vec2(1.0, 0.7)) - 0.13 - 0.03 * sin(atan(g.x, g.y - 0.24) * 7.0));
      }
      quarto *= mix(1.0, 0.16, beirada(vulto) * (1.0 - cortina * 0.6));
      if (porta) quarto = mix(moldura * 0.5, quarto, beirada(caixa2(q - vec2(0.0, 0.5), vec2(0.3, 0.32))));
      float cruz = 1.0 - beirada(0.022 - min(abs(q.x), abs(q.y - 0.02) + (porta ? 1.0 : 0.0)));
      quarto *= mix(0.25, 1.0, cruz);
      vec3 vidro = vec3(0.03, 0.045, 0.09) + uCeuMeio * 0.12 * smoothstep(-0.6, 0.6, q.y);
      alb = mix(alb, mix(porta ? moldura * 0.5 : vidro, quarto, luzinha), dentro);
      emite = dentro * luzinha * (porta ? 0.3 : 0.52);
      brilho = dentro * 0.5;
      // A luz escapa e lambe a parede em volta.
      float lambe = (1.0 - dentro) * luzinha * exp(-max(d, 0.0) * 3.0);
      alb = mix(alb, alb * vec3(1.2, 0.6, 0.24) + vec3(0.05, 0.02, 0.0), lambe);
      emite += lambe * 0.2;
      // Parapeito.
      float peitoril = caixa2(q + vec2(0.0, 0.66), vec2(0.62, 0.055));
      if (!porta) alb = mix(alb, claro, beirada(peitoril));
    }
  }
  alb *= 0.88 + 0.24 * trama;`,
  });

// ------------------------------------------------------------- em cima da laje

const tanque = (): BufferGeometry =>
  juntar([
    pintar(mover(new CylinderGeometry(0.62, 0.52, 0.9, 10, 1, true), [0, 0.95, 0]), "#3d7fb8", [0.25, 0, 0, 0]),
    pintar(mover(new CylinderGeometry(0.66, 0.66, 0.12, 10), [0, 1.44, 0]), "#2f6799", [0.25, 0, 0, 0]),
    ...[[0.4, 0.4], [-0.4, 0.4], [0.4, -0.4], [-0.4, -0.4]].map(([x, z]) =>
      pintar(mover(new CylinderGeometry(0.05, 0.05, 0.55, 4, 1, true), [x, 0.27, z]), "#8a5f3c"),
    ),
  ]);

/** Antena de televisão feita de alfinetes. */
const antena = (): BufferGeometry => {
  const pino = (raio: number, comp: number): BufferGeometry => new CylinderGeometry(raio, raio, comp, 4, 1, true);
  const p = [
    pintar(mover(pino(0.028, 2.7), [0, 1.35, 0]), "#c9cdd6", METAL),
    pintar(mover(pino(0.016, 1.3), [0, 2.6, 0], [0, 0, Math.PI / 2]), "#c9cdd6", METAL),
    pintar(mover(new SphereGeometry(0.07, 6, 4), [0, 2.74, 0]), "#e9b44c", [0.8, 0, 0, 0.2]),
  ];
  for (let i = 0; i < 5; i++) {
    p.push(pintar(mover(pino(0.014, 0.95 - i * 0.11), [0.5 - i * 0.24, 2.6, 0], [Math.PI / 2, 0, 0]), "#c9cdd6", METAL));
  }
  return juntar(p);
};

const VASOS = ["#d9776b", "#e9b44c", "#5fa8b8", "#b98fc0", "#f2e3c2"];
const vaso = (cor: string): BufferGeometry => {
  const p = [pintar(mover(new CylinderGeometry(0.26, 0.19, 0.4, 8, 1, true), [0, 0.2, 0]), cor)];
  const r = sorteio(4);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.28 + r();
    const alto = 0.55 + r() * 0.5;
    p.push(
      pintar(
        mover(new ConeGeometry(0.09, alto, 3, 1, true), [Math.cos(a) * 0.17, 0.38 + alto * 0.42, Math.sin(a) * 0.17], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]),
        i % 3 ? "#3f7d4b" : "#7aa05a",
        [0, 0, 0, 0.4],
        0.03,
      ),
    );
    if (i % 3 === 0) {
      p.push(
        pintar(mover(new SphereGeometry(0.1, 5, 4), [Math.cos(a) * 0.34, 0.45 + alto * 0.8, Math.sin(a) * 0.34]), "#ef8fb0", [0, 0, 0, 0.5], 0.03),
      );
    }
  }
  return juntar(p);
};

/** Rua de fita métrica, colada no chão. */
const fitaMetrica = (m: Mundo, rua: [number, number][], material: ShaderMaterial): Mesh => {
  const curva = new Curva(rua.map(([x, z]) => new Vector3(x, 0, z)), 1);
  const col = 6;
  const meia = 2.1;
  const pos: number[] = [];
  const uv: number[] = [];
  const ix: number[] = [];
  const p = new Vector3();
  const t = new Vector3();
  const n = Math.ceil(curva.total);
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * curva.total;
    curva.ponto(s, p);
    curva.tangente(s, t);
    for (let k = 0; k <= col; k++) {
      const l = ((k / col) * 2 - 1) * meia;
      const x = p.x - t.z * l;
      const z = p.z + t.x * l;
      pos.push(x, m.terreno.altura(x, z) + 0.07, z);
      uv.push(s / 20, k / col);
      if (i < n && k < col) {
        const a = i * (col + 1) + k;
        ix.push(a, a + 1, a + col + 1, a + 1, a + col + 2, a + col + 1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("aUv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return new Mesh(pintar(g, "#ffffff", [0.12, 0, 0, 0]), material);
};

const materialFita = (): ShaderMaterial => {
  const tela = document.createElement("canvas");
  tela.width = 2048;
  tela.height = 256;
  const q = tela.getContext("2d")!;
  q.fillStyle = "#f0c445";
  q.fillRect(0, 0, 2048, 256);
  q.fillStyle = "#2a2320";
  q.fillRect(0, 7, 2048, 5);
  q.fillRect(0, 244, 2048, 5);
  for (let i = 0; i < 80; i++) {
    const alto = i % 8 === 0 ? 92 : i % 4 === 0 ? 60 : 34;
    q.fillRect(i * 25.6, 12, i % 8 === 0 ? 5 : 3, alto);
    q.fillRect(i * 25.6, 244 - alto * 0.55, 3, alto * 0.55);
  }
  q.font = "700 92px Alegreya, Georgia, serif";
  q.textAlign = "left";
  for (let i = 0; i < 10; i++) q.fillText(String(i + 1), i * 204.8 + 16, 176);
  const mapa = new CanvasTexture(tela);
  mapa.colorSpace = SRGBColorSpace;
  mapa.wrapS = RepeatWrapping;
  mapa.anisotropy = 8;
  return materialSolido({
    uniforms: { uFita: { value: mapa } },
    declaraVertice: "attribute vec2 aUv; varying vec2 vUv;",
    vertice: "vUv = aUv;",
    declara: "varying vec2 vUv; uniform sampler2D uFita;",
    base: /* glsl */ `
  alb = texture(uFita, vUv).rgb;
  vec4 gasta = texture(uRuido, vPos.xz * 0.045);
  alb *= 0.72 + 0.5 * gasta.g;
  alb = mix(alb, vec3(0.5, 0.36, 0.2), smoothstep(0.66, 0.9, gasta.r) * 0.5);`,
  });
};

const LONGE = 130;
const centro = new Vector3();

/** As casas do morro, o que há em cima delas e as ruas. */
export class Casario {
  readonly grupo = new Group();
  /** Enfeites por região: de longe ninguém vê, então nem desenha. */
  private readonly enfeites: Mesh[] = [];

  constructor(m: Mundo, ruas: [number, number][][]) {
    const casas = m.objetos.filter((o) => o.tipo === "sobrado");
    const regioes = <T>(lista: T[], lado: number, pos: (t: T) => Vector3): T[][] => {
      const montes = new Map<string, T[]>();
      for (const i of lista) {
        const p = pos(i);
        const k = `${Math.floor(p.x / lado)}|${Math.floor(p.z / lado)}`;
        montes.set(k, [...(montes.get(k) ?? []), i]);
      }
      return [...montes.values()];
    };
    const forma = geometriaCasa();
    const pano = materialCasa();
    for (const monte of regioes(casas, 150, (o) => o.pos)) {
      const g = forma.clone();
      const tinta = new InstancedBufferAttribute(new Float32Array(monte.length * 4), 4);
      g.setAttribute("aTinta", tinta);
      const malha = new InstancedMesh(g, pano, monte.length);
      monte.forEach((o, i) => {
        malha.setMatrixAt(i, m1.compose(o.pos, o.rot, o.esc));
        c.set(o.cor);
        tinta.setXYZW(i, c.r, c.g, c.b, o.sorte);
      });
      malha.castShadow = true;
      malha.computeBoundingSphere();
      this.grupo.add(malha);
    }

    const r = sorteio(909);
    const canto = () => (r() < 0.5 ? r() * 0.12 : 1 - r() * 0.12) - 0.5;
    const solido = materialSolido();
    const moldes: [BufferGeometry, number][] = [[tanque(), 0.24], [antena(), 0.26], ...VASOS.map((v): [BufferGeometry, number] => [vaso(v), 0.1])];
    for (const monte of regioes(casas, 75, (o) => o.pos)) {
      const partes: BufferGeometry[] = [];
      for (const o of monte) {
        for (const [molde, chance] of moldes) {
          if (r() > chance) continue;
          const esc = 0.9 + r() * 0.35;
          const p = new Vector3(canto() * (o.esc.x - 2.2), o.esc.y, canto() * (o.esc.z - 2.2)).applyQuaternion(o.rot).add(o.pos);
          partes.push(molde.clone().applyMatrix4(m1.makeRotationY(r() * 6.28).scale(centro.setScalar(esc)).setPosition(p)));
        }
      }
      if (partes.length === 0) continue;
      const malha = new Mesh(mergeGeometries(partes), solido);
      malha.castShadow = true;
      malha.geometry.computeBoundingSphere();
      this.enfeites.push(malha);
    }
    const fita = materialFita();
    this.grupo.add(...this.enfeites, ...ruas.map((rua) => fitaMetrica(m, rua, fita)));
  }

  quadro(_dt: number, _m: Mundo, camera: Vector3): void {
    for (const e of this.enfeites) {
      const b = e.geometry.boundingSphere!;
      e.visible = b.center.distanceTo(camera) - b.radius < LONGE;
    }
  }
}
