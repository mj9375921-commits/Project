import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  Group,
  LatheGeometry,
  Mesh,
  NoColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  type ShaderMaterial,
} from "three";
import { Curva, amortecer, suave } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { MEDIDAS } from "../sim/objetos";
import { U } from "./base";
import { elipse, esculpir, pintar, unir, type Campo } from "./escultura";
import { texturaEstampas } from "./estampas";
import { Fio } from "./linha";
import { materialSolido } from "./material";
import { MADEIRA, METAL, juntar, manchada, mover, torno, tubo } from "./pecas";

const M = MEDIDAS.maquina;

const almofada = (c: [number, number, number], m: readonly number[], raio: number): Campo => {
  const [hx, hy, hz] = m.map((v) => v - raio);
  return (x, y, z) => {
    const qx = Math.abs(x - c[0]) - hx;
    const qy = Math.abs(y - c[1]) - hy;
    const qz = Math.abs(z - c[2]) - hz;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - raio;
  };
};

/** Corpo de ferro: mesa, coluna, braço com cintura fina e cabeça. */
const corpo = (): BufferGeometry => {
  const mesa = almofada([0, M.mesa[1], 0], M.mesa, 0.75);
  const coluna = almofada([M.coluna.x, 3.2 + M.coluna.meia[1], 0], M.coluna.meia, 2.4);
  const cabeca = almofada([M.cabeca.x, M.cabeca.y, 0], M.cabeca.meia, 2.1);
  const junta = elipse([M.roda.x - 2.6, M.roda.y, 0], [2.6, 3, 3]);
  return esculpir(
    (x, y, z) => {
      const t = suave(-9, 9, x);
      const fino = 2.9 - 0.75 * Math.sin(Math.PI * suave(-12, 10, x));
      const braco = almofada([0, M.braco.y + 0.2 * t, 0], [M.braco.meia[0], fino, fino + 0.35], 2.1)(x, y, z);
      let d = unir(braco, coluna(x, y, z), 3.4);
      d = unir(d, cabeca(x, y, z), 1.6);
      d = unir(d, junta(x, y, z), 1.2);
      return unir(d, mesa(x, y, z), 2.6);
    },
    new Vector3(-18.6, -0.7, -8.6),
    new Vector3(18.6, 22, 8.6),
    0.62,
  );
};

/** Ouro velho pintado à mão: filetes, flores e o nome da dona. */
const pintura = (): CanvasTexture => {
  const tela = document.createElement("canvas");
  tela.width = 2048;
  tela.height = 1152;
  const c = tela.getContext("2d")!;
  // 56 pontos por metro; x vai de -18,3 a 18,3 e y de 0 a 20,5.
  const px = (x: number): number => (x + 18.28) * 56;
  const py = (y: number): number => (20.57 - y) * 56;
  c.fillStyle = "#000";
  c.fillRect(0, 0, 2048, 1152);
  c.strokeStyle = c.fillStyle = "#fff";
  const filete = (x0: number, y0: number, x1: number, y1: number, r: number): void => {
    for (const [folga, larg] of [[0, 9], [0.42, 3]]) {
      c.lineWidth = larg;
      c.beginPath();
      c.roundRect(px(x0 + folga), py(y1 - folga), (x1 - x0 - 2 * folga) * 56, (y1 - y0 - 2 * folga) * 56, r * 56);
      c.stroke();
    }
  };
  filete(-15.6, 0.7, 15.6, 2.55, 0.5);
  filete(-8.4, 15.4, 12.9, 19.3, 1.2);
  filete(-14.5, 8.2, -10.5, 18.4, 1);
  filete(8.1, 4.8, 12.9, 13.6, 1.2);
  const flor = (x: number, y: number, r: number): void => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      c.beginPath();
      c.ellipse(px(x) + Math.cos(a) * r * 30, py(y) + Math.sin(a) * r * 30, r * 21, r * 12, a, 0, 7);
      c.fill();
    }
    c.beginPath();
    c.arc(px(x), py(y), r * 7, 0, 7);
    c.fill();
  };
  const ramo = (x: number, y: number, lx: number, ly: number): void => {
    c.lineWidth = 6;
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const o = Math.sin(t * Math.PI * 3) * 0.55 * (1 - t * 0.4);
      const X = x + lx * t + (ly ? o : 0);
      const Y = y + ly * t + (lx ? o : 0);
      c.lineTo(px(X), py(Y));
      if (i % 5 === 3) {
        c.save();
        c.translate(px(X), py(Y));
        c.rotate(i + (ly ? 1.5 : 0));
        c.fillRect(0, -7, 34, 14);
        c.restore();
      }
    }
    c.stroke();
  };
  flor(-6.3, 17.3, 1.35);
  flor(10.8, 17.3, 1.35);
  ramo(-4.9, 17.3, 2.4, 0);
  ramo(9.4, 17.3, -2.4, 0);
  flor(-12.5, 16.4, 1.2);
  ramo(-12.5, 14.9, 0, -5.6);
  flor(10.5, 11.4, 1.5);
  ramo(10.5, 9.6, 0, -4);
  for (let i = 0; i < 9; i++) flor(-13.6 + i * 3.4, 1.62, 0.62);
  c.font = "italic 700 190px Alegreya, Georgia, serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText("Luzia", px(2.25), py(17.3));
  const t = new CanvasTexture(tela);
  t.colorSpace = NoColorSpace;
  t.anisotropy = 8;
  return t;
};

const roda = (): BufferGeometry => {
  const r = M.roda.raio;
  const p = [
    pintar(new TorusGeometry(r - 0.55, 0.55, 12, 44), "#14141b", [0.9, 0.55, 0, 0]),
    pintar(new TorusGeometry(r - 0.5, 0.16, 6, 44).translate(0, 0, 0.5), "#d9a94a", METAL),
    pintar(new CylinderGeometry(1.25, 1.25, 1.5, 20).rotateX(Math.PI / 2), "#d5d9e0", METAL),
  ];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ponto = (d: number, torto: number): Vector3 => new Vector3(Math.cos(a + torto) * d, Math.sin(a + torto) * d, 0);
    p.push(pintar(tubo([ponto(0.9, 0), ponto(2.6, 0.16), ponto(r - 0.7, 0)], 0.3, 8, 7), "#14141b", [0.9, 0.55, 0, 0]));
  }
  // O pegador mostra a roda girando.
  p.push(pintar(mover(new CylinderGeometry(0.34, 0.42, 1.8, 10), [0, r - 0.55, 1.1], [Math.PI / 2, 0, 0]), "#c79a62", MADEIRA));
  return juntar(p).rotateY(Math.PI / 2);
};

const agulha = (): BufferGeometry =>
  juntar([
    pintar(mover(new CylinderGeometry(0.5, 0.5, 4.4, 14), [0, 5, 0]), "#d5d9e0", METAL),
    pintar(mover(new CylinderGeometry(0.72, 0.72, 0.9, 14), [0, 3.1, 0]), "#d9a94a", METAL),
    pintar(
      torno([[0.02, -1.2], [0.2, 0], [0.24, 1], [0.24, 3]], 10),
      "#e6e9ef",
      METAL,
    ),
  ]);

const calcador = (): BufferGeometry =>
  juntar([
    pintar(mover(new CylinderGeometry(0.34, 0.34, 4.6, 10), [0.9, 5.6, -0.6]), "#d5d9e0", METAL),
    pintar(mover(new CylinderGeometry(1.5, 1.5, 0.28, 22), [0, 3.5, 0]), "#d5d9e0", METAL),
    pintar(mover(new CylinderGeometry(1.9, 1.9, 0.12, 24), [0, 3.24, 0]), "#d5d9e0", METAL),
  ]);

/** Carretel de pé: abas de madeira. A linha é outra peça, porque engorda. */
const madeiraDoCarretel = (): BufferGeometry => {
  const k = M.carretel;
  const p = [pintar(new CylinderGeometry(1.5, 1.5, k.altura, 16).translate(0, k.altura / 2, 0), "#8d6543", MADEIRA)];
  for (const y of [0, k.altura - 1.2]) {
    p.push(
      pintar(
        torno([[0, y], [k.raio - 0.3, y], [k.raio, y + 0.3], [k.raio, y + 0.9], [k.raio - 0.3, y + 1.2], [0, y + 1.2]], 32),
        manchada("#c79a62", 0.2),
        MADEIRA,
      ),
    );
  }
  return juntar(p);
};

/** A colcha sai debaixo da agulha e escorre até o chão. */
const colcha = (): BufferGeometry => {
  const perfil = new Curva(
    [[-7.9, 3.35], [3, 3.34], [7.6, 3.3], [9, 2], [10.5, 0.5], [13.5, 0.14], [22, 0.12]].map(([z, y]) => new Vector3(0, y, z)),
    0.6,
  );
  const col = 10;
  const pos: number[] = [];
  const uv: number[] = [];
  const ix: number[] = [];
  const p = new Vector3();
  const n = perfil.n - 1;
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * perfil.total;
    perfil.ponto(s, p);
    for (let k = 0; k <= col; k++) {
      const u = k / col - 0.5;
      pos.push(u * 7, p.y + 0.06 * Math.sin(s * 1.9 + k) * suave(8, 16, s), p.z);
      uv.push(u * 7, s);
      if (i < n && k < col) {
        const a = i * (col + 1) + k;
        ix.push(a, a + col + 1, a + 1, a + 1, a + col + 1, a + col + 2);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("aUv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return pintar(g, "#ffffff", [0, 0, 0, 0.4]);
};

/** A máquina de costura da Vó Luzia. Dorme até o nó se desfazer. */
export class MaquinaVisual {
  readonly grupo = new Group();
  private readonly roda: Mesh;
  private readonly agulha: Mesh;
  private readonly carretel = new Group();
  private readonly linhaDoCarretel: Mesh;
  private readonly fio: Fio;
  private readonly pontos: Vector3[];
  private readonly corpo: ShaderMaterial;
  private readonly corre = { value: 0 };
  private gira = 0;
  private ligada = 0;

  constructor(private readonly lugar: Vector3) {
    this.corpo = materialSolido({
      uniforms: { uPintura: { value: pintura() }, uLigada: { value: 0 } },
      declara: "uniform sampler2D uPintura; uniform float uLigada;",
      base: /* glsl */ `
  // Esmalte preto com filete de ouro na frente e atrás.
  float lado = smoothstep(0.55, 0.8, abs(vNor.z));
  float ouro = texture(uPintura, vec2(vLocal.x * sign(vNor.z) / 36.57 + 0.5, vLocal.y / 20.57)).r * lado;
  // Filete que corre na quina da mesa.
  ouro = max(ouro, smoothstep(0.09, 0.05, abs(length(max(abs(vLocal.xz) - vec2(15.2, 5.7), 0.0)) - 0.9)) * step(0.8, vNor.y) * step(vLocal.y, 3.6));
  float gasto = texture(uRuido, vLocal.xy * 0.13 + vLocal.z * 0.07).g;
  ouro *= smoothstep(0.16, 0.34, gasto);
  alb = mix(vec3(0.011, 0.012, 0.02), vec3(0.78, 0.5, 0.17), ouro);
  metal = mix(0.85, 0.72, ouro);
  brilho = 1.0;
  emite = ouro * uLigada * (0.34 + 0.12 * sin(uTempo * 3.0 + vLocal.x * 0.6));
  // Chapa cromada na ponta da cabeça.
  float chapa = step(vLocal.x, -14.6) * smoothstep(0.7, 0.9, -vNor.x) * step(7.6, vLocal.y) * step(vLocal.y, 18.6);
  alb = mix(alb, vec3(0.62, 0.64, 0.7), chapa);`,
    });
    const solido = materialSolido();
    const peca = (g: BufferGeometry, material = solido): Mesh => {
      const malha = new Mesh(g, material);
      malha.castShadow = true;
      return malha;
    };
    this.roda = peca(roda());
    this.roda.position.set(M.roda.x + 0.9, M.roda.y, 0);
    this.agulha = peca(agulha());
    this.agulha.position.set(M.agulha.x, M.agulha.y, 0);
    const pe = peca(calcador());
    pe.position.x = M.agulha.x;
    const pano = new Mesh(
      colcha(),
      materialSolido({
        dupla: true,
        uniforms: { uEstampas: { value: texturaEstampas() }, uCorre: this.corre },
        declaraVertice: "attribute vec2 aUv; varying vec2 vUv;",
        vertice: "vUv = aUv;",
        declara: /* glsl */ `
precision highp sampler2DArray;
uniform sampler2DArray uEstampas;
uniform float uCorre;
varying vec2 vUv;
float dado(vec2 c, float s) { return fract(sin(dot(c, vec2(127.1, 311.7)) + s * 74.7) * 43758.5453); }
vec3 tom(float k) {
  return k < 0.2 ? vec3(0.79, 0.3, 0.13) : k < 0.4 ? vec3(0.82, 0.52, 0.1) : k < 0.6 ? vec3(0.06, 0.27, 0.42) : k < 0.8 ? vec3(0.1, 0.38, 0.3) : vec3(0.82, 0.73, 0.56);
}`,
        base: /* glsl */ `
  vec2 g = vec2(vUv.x, vUv.y - uCorre) / 1.75;
  vec2 c = floor(g);
  vec2 b = 0.5 - abs(fract(g) - 0.5);
  float beira = min(b.x, b.y) * 1.75;
  vec3 e = texture(uEstampas, vec3(g * 0.7, floor(dado(c, 4.0) * 7.99))).rgb;
  alb = mix(mix(tom(dado(c, 2.0)), tom(dado(c, 3.0)) * 0.6 + 0.3, e.r * 0.75), vec3(0.85, 0.78, 0.62), e.g * 0.5);
  alb *= mix(0.55, 1.0, smoothstep(0.0, 0.2, beira));
  alb = mix(alb, vec3(0.9, 0.84, 0.7), smoothstep(0.05, 0.03, abs(beira - 0.16)) * step(0.35, fract((b.x < b.y ? g.y : g.x) * 5.0)));`,
      }),
    );
    pano.position.x = M.agulha.x;
    const k = M.carretel;
    this.carretel.position.set(k.x, k.y, 0);
    this.linhaDoCarretel = peca(
      new LatheGeometry(
        Array.from({ length: 49 }, (_, i) => new Vector2(1 + 0.03 * Math.cos(i * Math.PI), 1.25 + (i / 48) * (k.altura - 2.5))),
        28,
      ),
      materialSolido({
        declara: "",
        base: "alb = vec3(0.02, 0.02, 0.028) * (0.7 + 0.6 * step(0.5, fract(vLocal.y * 2.2 + atan(vLocal.x, vLocal.z) * 0.16))); brilho = 0.9;",
      }),
    );
    pintar(this.linhaDoCarretel.geometry as BufferGeometry, "#15151c");
    this.carretel.add(peca(madeiraDoCarretel()), this.linhaDoCarretel);
    this.grupo.add(peca(corpo(), this.corpo), this.roda, this.agulha, pe, pano, this.carretel);
    this.grupo.position.copy(lugar);
    // A linha vermelha: do carretel às guias do braço, e dali à agulha.
    this.pontos = [
      [k.x - 1.5, k.y + 6, 3.4],
      [-3, 22.6, 2],
      [-9.5, 20.9, 1.4],
      [M.cabeca.x, 19.4, 3.9],
      [M.cabeca.x, 10, 4],
      [M.cabeca.x, 7.4, 1.2],
      [M.agulha.x, 5, 0.3],
    ].map(([x, y, z]) => new Vector3(x, y, z).add(lugar));
    this.fio = new Fio(40, { cor: "#ff2f3c", largura: 0.16, emite: 0.6, minimo: 2, pulsa: true });
    this.fio.malha.visible = false;
  }

  get fios(): Mesh {
    return this.fio.malha;
  }

  quadro(dt: number, m: Mundo): void {
    const liga = m.sinais.maquina ?? 0;
    this.ligada = amortecer(this.ligada, liga, 0.9, dt);
    const ritmo = this.ligada * 5.2;
    this.gira += ritmo * dt;
    this.roda.rotation.x = -this.gira;
    const desce = Math.sin(this.gira * 2) * 1.5 * suave(0, 0.3, this.ligada);
    this.agulha.position.y = M.agulha.y + 1.3 + desce;
    this.corre.value += ritmo * 0.28 * dt;
    this.corpo.uniforms.uLigada.value = this.ligada;
    this.carretel.rotation.y = this.gira * 0.6;
    // A linha preta da pipa engorda o carretel a cada volta.
    const chefe = m.cortantes[m.cortantes.length - 1];
    const voltas = chefe.rota ? chefe.s / chefe.rota.total : 0;
    const gordo = m.nos[0].desfeito ? 1.6 : 1.6 + 2.7 * voltas;
    this.linhaDoCarretel.scale.set(gordo, 1, gordo);
    this.fio.malha.visible = m.nos[0].desfeito;
    if (this.fio.malha.visible) {
      this.pontos[6].y = this.lugar.y + this.agulha.position.y + 0.6;
      this.fio.definir(this.curva());
      U.uLuzPos.value[3].set(this.lugar.x + M.agulha.x, this.lugar.y + 9, this.lugar.z + 8, 70);
      U.uLuzCor.value[3].set("#ffb45c").multiplyScalar(12 * this.ligada);
    }
  }

  /** Reta entre guias, com mais pontos perto das curvas. */
  private curva(): Vector3[] {
    const fora: Vector3[] = [];
    for (let i = 0; i < 39; i++) {
      const t = (i / 39) * (this.pontos.length - 1);
      const k = Math.floor(t);
      fora.push(new Vector3().lerpVectors(this.pontos[k], this.pontos[k + 1], t - k));
    }
    fora.push(this.pontos[this.pontos.length - 1].clone());
    return fora;
  }
}
