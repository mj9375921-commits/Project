import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  Quaternion,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  type ShaderMaterial,
  type Texture,
} from "three";
import { amortecer, limitar } from "../sim/matematica";
import type { Raia } from "../sim/entidades";
import type { Mundo } from "../sim/mundo";
import { pintar } from "./escultura";
import { Fio } from "./linha";
import { materialSolido } from "./material";
import { Tipo, type Estouros } from "./particulas";
import { MADEIRA, juntar, mover, tubo } from "./pecas";
import { estampa, pesponto } from "./pipa";
import { geometriaLaco } from "./tie";

/** Contorno da asa visto de cima. `a` vai de 0 no meio a 1 na ponta. */
const frente = (a: number): number => 0.27 - 0.06 * a - 0.35 * a * a;
const tras = (a: number): number => -0.3 + 0.42 * a * (1 - 0.62 * a);

type Paleta = [fundo: string, pano1: string, pano2: string, creme: string];

const PALETAS: Paleta[] = [
  ["#2c3f7a", "#e9805c", "#4aa3a8", "#f6ead0"],
  ["#1f6f78", "#f2c46a", "#7fc4bd", "#f6ead0"],
  ["#6b4a86", "#f0a2b0", "#b79ad0", "#f6ead0"],
  ["#b56a3a", "#f2c46a", "#8fb56a", "#f6ead0"],
  ["#22285a", "#5f78c8", "#c7a4dc", "#fdf3dc"],
];

/** Pano da arraia: costas em retalhos na metade esquerda, barriga na direita. */
const pintarRaia = ([fundo, pano1, pano2, creme]: Paleta, lado0: number): Texture => {
  const L = 1024;
  const tela = document.createElement("canvas");
  tela.width = lado0 * 2;
  tela.height = lado0;
  const c = tela.getContext("2d")!;
  c.scale(lado0 / L, lado0 / L);
  const px = (x: number): number => (x + 0.5) * L;
  const py = (z: number): number => (1 - (z + 0.34) / 0.64) * L;
  c.save();
  c.beginPath();
  c.rect(0, 0, L, L);
  c.clip();
  c.fillStyle = fundo;
  c.fillRect(0, 0, L, L);
  // Retalhos em losango, espelhados nas duas asas.
  const cores: [number, string, string][] = [
    [1, pano1, creme],
    [2, pano2, creme],
    [4, creme, pano1],
    [3, fundo, pano2],
    [2, pano1, fundo],
    [1, creme, pano2],
  ];
  const lado = 128;
  for (let j = -1; j < 9; j++) {
    for (let i = 0; i < 5; i++) {
      const [t, f, g] = cores[(i * 2 + j * 3 + 12) % cores.length];
      for (const s of [-1, 1]) {
        const cx = L / 2 + s * (150 + i * lado * 0.92 + (j % 2) * lado * 0.46);
        const cy = j * lado * 0.98 + 40;
        const pts: [number, number][] = [
          [cx, cy - lado], [cx + s * lado * 0.46, cy], [cx, cy + lado], [cx - s * lado * 0.46, cy],
        ];
        c.save();
        c.beginPath();
        pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.closePath();
        c.clip();
        estampa(c, t, cx - lado, cy - lado, lado * 2, lado * 2, f, g);
        c.restore();
        pesponto(c, [...pts, pts[0]], creme);
      }
    }
  }
  // Dorso liso com pintas, como nas arraias de verdade.
  c.fillStyle = fundo;
  c.beginPath();
  c.ellipse(L / 2, L * 0.48, 128, L * 0.47, 0, 0, 7);
  c.fill();
  c.strokeStyle = creme;
  c.lineWidth = 4;
  c.setLineDash([12, 9]);
  c.beginPath();
  c.ellipse(L / 2, L * 0.48, 116, L * 0.455, 0, 0, 7);
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = creme;
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399963;
    const r = Math.sqrt(i / 46);
    c.beginPath();
    c.arc(L / 2 + Math.cos(a) * r * 92, L * 0.5 + Math.sin(a) * r * L * 0.37, 7 - r * 3, 0, 7);
    c.fill();
  }
  // Viés creme em toda a beirada.
  const beira = (larg: number, cor: string, tracejado: boolean, dentro: number): void => {
    c.strokeStyle = cor;
    c.lineWidth = larg;
    c.setLineDash(tracejado ? [13, 9] : []);
    for (const f of [frente, tras]) {
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const x = i / 30 - 1;
        const a = Math.abs(x);
        const meio = (frente(a) + tras(a)) / 2;
        const z = f(a) + (meio - f(a)) * dentro;
        const X = px(x * 0.5 * (1 - dentro * 0.1));
        if (i) c.lineTo(X, py(z));
        else c.moveTo(X, py(z));
      }
      c.stroke();
    }
    c.setLineDash([]);
  };
  beira(64, creme, false, 0);
  beira(4, pano1, true, 0.12);
  c.restore();
  // Barriga crua, com costuras em leque e guelras.
  c.save();
  c.translate(L, 0);
  c.fillStyle = creme;
  c.fillRect(0, 0, L, L);
  c.globalAlpha = 0.35;
  for (let i = -6; i <= 6; i++) pesponto(c, [[L / 2, L * 0.16], [L / 2 + i * 84, L]], pano2);
  c.globalAlpha = 1;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      c.strokeStyle = pano1;
      c.lineWidth = 6;
      c.beginPath();
      c.arc(L / 2 + s * (70 - i * 7), L * (0.3 + i * 0.045), 30, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6);
      c.stroke();
    }
  }
  c.restore();
  const t = new CanvasTexture(tela);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

const BRANCO = "#ffffff";

const corpo = (): BufferGeometry => {
  const nx = 44;
  const nz = 12;
  const pos: number[] = [];
  const uv: number[] = [];
  const ix: number[] = [];
  for (const lado of [1, -1]) {
    const b = pos.length / 3;
    for (let i = 0; i <= nx; i++) {
      const x = (i / nx) * 2 - 1;
      const a = Math.abs(x);
      const grosso = 0.052 * (1 - a) ** 1.25 + 0.0035;
      for (let k = 0; k <= nz; k++) {
        const v = k / nz;
        const z = tras(a) + (frente(a) - tras(a)) * v;
        const perfil = Math.sin(Math.PI * v ** 0.72) ** 0.7;
        const h = grosso * perfil * (lado > 0 ? 1 : 0.62);
        pos.push(x * 0.5, lado * h, z);
        uv.push((x * 0.5 + 0.5) / 2 + (lado > 0 ? 0 : 0.5), (z + 0.34) / 0.64);
        if (i < nx && k < nz) {
          const o = b + i * (nz + 1) + k;
          const d = o + nz + 1;
          if (lado > 0) ix.push(o, o + 1, d, o + 1, d + 1, d);
          else ix.push(o, d, o + 1, o + 1, d, d + 1);
        }
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("aUv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return pintar(g, BRANCO, [0.1, 0, 0, 0.55]);
};

/** Varetas, olhos de botão e as duas abas da cabeça. */
const enfeites = (creme: string, fundo: string): BufferGeometry => {
  const p: BufferGeometry[] = [];
  const cruz: Vector3[] = [];
  for (let i = 0; i <= 12; i++) {
    const x = (i / 12) * 1.5 - 0.75;
    cruz.push(new Vector3(x * 0.5, -0.03 * (1 - Math.abs(x)) ** 1.2 - 0.006, 0.05 - 0.12 * x * x));
  }
  p.push(
    pintar(tubo(cruz, 0.0045, 24, 6), "#c79a5b", MADEIRA),
    pintar(tubo([new Vector3(0, -0.02, 0.27), new Vector3(0, -0.036, 0), new Vector3(0, -0.004, -0.33)], 0.005, 12, 6), "#c79a5b", MADEIRA),
  );
  for (const s of [-1, 1]) {
    // Aba da boca: pano fino que se enrola para dentro.
    const v: number[] = [];
    const ix: number[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const larg = 0.03 * (1 - 0.55 * t * t);
      const x = s * (0.07 + 0.012 * Math.sin(t * 2.4) - 0.03 * t * t);
      const z = 0.235 + 0.1 * t;
      const y = 0.012 - 0.03 * t * t;
      v.push(x, y + larg * 0.5, z, x + s * 0.01, y, z + 0.003, x, y - larg * 0.5, z);
      if (i < 8) {
        for (let k = 0; k < 2; k++) {
          const a = i * 3 + k;
          ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
        }
      }
    }
    const aba = new BufferGeometry();
    aba.setAttribute("position", new BufferAttribute(new Float32Array(v), 3));
    aba.setIndex(ix);
    aba.computeVertexNormals();
    p.push(
      pintar(aba, (q) => cor.set(q.z > 0.318 ? creme : fundo), [0.05, 0, 0, 0.5]),
      pintar(mover(new CylinderGeometry(0.017, 0.017, 0.007, 18), [s * 0.071, 0.031, 0.19], [0, 0, -s * 0.75]), "#1d2430", [1, 0, 0, 0]),
      pintar(mover(new TorusGeometry(0.017, 0.0038, 6, 20), [s * 0.0735, 0.0335, 0.19], [Math.PI / 2, s * 0.75, 0, ]), creme, [0.6, 0, 0, 0]),
    );
  }
  return juntar(p);
};

const BATE = {
  declaraVertice: "attribute vec2 aUv; varying vec2 vUv; uniform float uAsa, uBate;",
  vertice: /* glsl */ `
  vUv = aUv;
  float aa = abs(position.x) * 2.0;
  float fase = uAsa * 6.2831853 - aa * 1.25;
  float ergue = pow(aa, 1.7) * (sin(fase) * 0.13 + 0.035) * uBate - pow(aa, 2.0) * 0.02 * (1.0 - uBate);
  float incl = (1.7 * pow(aa, 0.7) * (sin(fase) * 0.13 + 0.035) - pow(aa, 1.7) * cos(fase) * 0.16) * uBate * 2.0;
  p += mm[1].xyz * ergue - mm[0].xyz * sign(position.x) * ergue * ergue * 1.6;
  n = normalize(n - normalize(mm[0].xyz) * sign(position.x) * incl * sign(dot(n, mm[1].xyz)));`,
};

const ELOS = 24;
const LACOS = 9;
const m1 = new Matrix4();
const q = new Quaternion();
const q2 = new Quaternion();
const eu = new Euler();
const p = new Vector3();
const e = new Vector3();
const base = new Vector3();
const cor = new Color();
const z = new Vector3(0, 0, 1);

interface Bicho {
  r: Raia;
  grupo: Group;
  asa: { value: number };
  bate: { value: number };
  cauda: Vector3[];
  fio: Fio;
  antesY: number;
}

/** Arraias costuradas de retalhos, com rabiola no lugar do ferrão. */
export class Raias {
  readonly grupo = new Group();
  private readonly bichos: Bicho[] = [];
  private readonly lacos: InstancedMesh;
  private readonly espuma = new Color("#f4fbff");

  constructor(
    m: Mundo,
    private readonly estouros: Estouros,
  ) {
    const g = corpo();
    const n = m.raias.length * LACOS;
    const laco = geometriaLaco();
    const tinta = new InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 4), 4);
    laco.setAttribute("aTinta", tinta);
    this.lacos = new InstancedMesh(laco, materialSolido({ instancias: true, dupla: true }), Math.max(1, n));
    this.lacos.count = n;
    this.lacos.frustumCulled = false;
    this.lacos.castShadow = true;
    this.grupo.add(this.lacos);
    m.raias.forEach((r, i) => {
      const paleta = PALETAS[i % PALETAS.length];
      const asa = { value: 0 };
      const bate = { value: 0 };
      const pano = new Mesh(
        g,
        materialSolido({
          dupla: true,
          uniforms: { uMapa: { value: pintarRaia(paleta, r.tamanho > 10 ? 1024 : 512) }, uAsa: asa, uBate: bate },
          ...BATE,
          declara: "varying vec2 vUv; uniform sampler2D uMapa;",
          base: "alb = texture2D(uMapa, vUv).rgb;",
        }),
      );
      const fixos = new Mesh(enfeites(paleta[3], paleta[0]), materialSolido({ dupla: true }));
      pano.castShadow = true;
      pano.frustumCulled = fixos.frustumCulled = false;
      const grupo = new Group();
      grupo.add(pano, fixos);
      grupo.scale.setScalar(r.tamanho);
      const fio = new Fio(ELOS, { cor: paleta[3], largura: 0.012 * r.tamanho, minimo: 1 });
      this.grupo.add(grupo, fio.malha);
      for (let k = 0; k < LACOS; k++) {
        cor.set(paleta[1 + (k % 3)]);
        tinta.setXYZW(i * LACOS + k, cor.r, cor.g, cor.b, 0);
      }
      const cauda = Array.from({ length: ELOS }, (_, k) =>
        new Vector3(0, 0, -0.3 - k * 0.07).multiplyScalar(r.tamanho).applyAxisAngle(new Vector3(0, 1, 0), r.yaw).add(r.pos),
      );
      this.bichos.push({ r, grupo, asa, bate, cauda, fio, antesY: r.pos.y });
    });
  }

  quadro(dt: number, m: Mundo, _camera: Vector3, atraso: number): void {
    const agua = m.nivel.espelho?.altura ?? -1e9;
    this.bichos.forEach((b, i) => {
      const r = b.r;
      const t = r.tamanho;
      b.grupo.visible = b.fio.malha.visible = r.pos.y > agua - 40;
      b.bate.value = amortecer(b.bate.value, r.estado === "dormindo" ? 0 : 1, 1.5, dt);
      b.asa.value = r.asa;
      b.grupo.position.copy(r.pos).addScaledVector(r.vel, -atraso);
      b.grupo.quaternion.setFromEuler(eu.set(-r.arfagem * 0.8, r.yaw, r.rolagem, "YXZ"));

      // Cada elo segue o da frente, com o peso do pano.
      const elo = t * 0.072;
      const c = b.cauda;
      c[0].set(0, 0, -0.3 * t).applyQuaternion(b.grupo.quaternion).add(b.grupo.position);
      for (let k = 1; k < ELOS; k++) {
        p.copy(c[k]);
        if (r.estado !== "dormindo") p.y -= 0.5 * dt * (k / ELOS) * 2;
        p.x += Math.sin(m.tempo * 1.7 + k * 0.45 + i) * 0.1 * dt * t * 0.3;
        if (p.y < agua + 0.06 && c[0].y > agua - 2) p.y = agua + 0.06;
        e.subVectors(p, c[k - 1]);
        const d = e.length() || 1;
        c[k].copy(c[k - 1]).addScaledVector(e, elo / d);
      }
      b.fio.definir(c);
      for (let k = 0; k < LACOS; k++) {
        const j = 3 + Math.round((k / (LACOS - 1)) * (ELOS - 5));
        e.subVectors(c[j - 1], c[j + 1]).normalize();
        q.setFromUnitVectors(z, e);
        q2.setFromAxisAngle(z, k * 1.3 + Math.sin(m.tempo * 2 + k) * 0.4);
        const esc = t * (0.9 - 0.035 * k) * 0.55;
        this.lacos.setMatrixAt(i * LACOS + k, m1.compose(c[j], q.multiply(q2), base.setScalar(b.grupo.visible ? esc : 0.0001)));
      }

      // Rompeu a superfície: o mar inteiro levanta.
      if (b.antesY < agua && r.pos.y >= agua) this.romper(r.pos, agua, t);
      b.antesY = r.pos.y;
      if (r.velocidade > 8 && r.pos.y < agua + t * 0.35 && Math.random() < dt * 40) {
        p.copy(b.grupo.position).setY(agua + 0.1);
        this.estouros.estourar(Tipo.nuvem, p, 2, t * 0.3, 1.6, { vida: 1, tam: t * 0.07, cor: this.espuma, espalha: t * 0.5 });
      }
    });
    this.lacos.instanceMatrix.needsUpdate = true;
  }

  private romper(pos: Vector3, agua: number, t: number): void {
    const c = this.espuma;
    p.copy(pos).setY(agua);
    this.estouros.estourar(Tipo.nuvem, p, 70, t * 0.9, t * 0.75, { vida: 2.6, tam: t * 0.16, cor: c, grav: 9, espalha: t * 0.5 });
    this.estouros.estourar(Tipo.grao, p, 190, t * 0.8, t * 1.15, { vida: 2.2, tam: limitar(t * 0.007, 0.03, 0.16), cor: c, brilho: 0.04, grav: 13, espalha: t * 0.6 });
  }

  liberar(): void {
    for (const b of this.bichos) {
      const pano = b.grupo.children[0] as Mesh;
      ((pano.material as ShaderMaterial).uniforms.uMapa.value as Texture).dispose();
    }
  }
}
