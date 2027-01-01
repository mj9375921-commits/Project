import {
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  SRGBColorSpace,
  TorusGeometry,
} from "three";
import { sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { MEDIDAS } from "../sim/objetos";
import { pintar } from "./escultura";
import { materialSolido } from "./material";
import { MADEIRA, METAL, PANO, juntar, mover } from "./pecas";

const LADO = 1024;
const MEIO = LADO / 2;
type Tela = CanvasRenderingContext2D;
type Traco = (c: Tela) => void;
const r = sorteio(808);

const clarear = (cor: string, k: number): string => {
  const n = parseInt(cor.slice(1), 16);
  const f = (s: number) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k)));
  return `rgb(${f(16)},${f(8)},${f(0)})`;
};

/** Ponto cheio: a forma preenchida com linhas bem juntas, na direção `a`. */
const cheio = (c: Tela, forma: Traco, cor: string, a = 0.5): void => {
  c.save();
  c.beginPath();
  forma(c);
  c.clip();
  c.translate(MEIO, MEIO);
  c.rotate(a);
  c.fillStyle = clarear(cor, 0.72);
  c.fillRect(-LADO, -LADO, LADO * 2, LADO * 2);
  c.lineWidth = 3.1;
  for (let y = -LADO * 0.75; y < LADO * 0.75; y += 4) {
    for (let x = -LADO * 0.75 + r() * 40; x < LADO * 0.75; x += 46) {
      c.strokeStyle = clarear(cor, 0.9 + 0.22 * r());
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 44, y + 1);
      c.stroke();
    }
  }
  c.restore();
};

/** Ponto atrás por cima de um traço. */
const alinhavo = (c: Tela, traco: Traco, cor: string, larg = 6, ponto = 15): void => {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.setLineDash([ponto, larg * 1.5]);
  c.beginPath();
  traco(c);
  c.strokeStyle = clarear(cor, 0.6);
  c.lineWidth = larg + 2;
  c.stroke();
  c.beginPath();
  traco(c);
  c.strokeStyle = cor;
  c.lineWidth = larg;
  c.stroke();
  c.restore();
};

const bordada = (c: Tela, forma: Traco, cor: string, a?: number, contorno = clarear(cor, 0.5)): void => {
  cheio(c, forma, cor, a);
  alinhavo(c, forma, contorno, 4, 10);
};

const roda = (x: number, y: number, raio: number): Traco => (c) => c.arc(x, y, raio, 0, Math.PI * 2);
const poli =
  (...ps: [number, number][]): Traco =>
  (c) => {
    ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
  };
/** Faixa de morro, duna ou onda que vai até embaixo. */
const faixa =
  (y: number, alto: number, voltas: number, fase: number): Traco =>
  (c) => {
    c.moveTo(0, LADO);
    for (let x = 0; x <= LADO; x += 16) c.lineTo(x, y + alto * Math.sin((x / LADO) * Math.PI * 2 * voltas + fase));
    c.lineTo(LADO, LADO);
    c.closePath();
  };
const pipa = (c: Tela, x: number, y: number, l: number, a: number, cores: [string, string]): void => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.translate(-MEIO, -MEIO);
  bordada(c, poli([MEIO, MEIO - l], [MEIO + l * 0.72, MEIO], [MEIO, MEIO + l], [MEIO - l * 0.72, MEIO]), cores[0], 0.8);
  cheio(c, poli([MEIO, MEIO - l], [MEIO + l * 0.72, MEIO], [MEIO, MEIO]), cores[1], -0.6);
  c.restore();
};

const DESENHOS: ((c: Tela) => void)[] = [
  // Lençóis: dunas, lagoa e a primeira pipa.
  (c) => {
    cheio(c, roda(MEIO, MEIO, 520), "#bfe0ea", 0.05);
    bordada(c, roda(300, 290, 88), "#f2c230", 0.9);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      alinhavo(c, (q) => (q.moveTo(300 + Math.cos(a) * 112, 290 + Math.sin(a) * 112), q.lineTo(300 + Math.cos(a) * 156, 290 + Math.sin(a) * 156)), "#f2c230", 8, 20);
    }
    bordada(c, faixa(560, 46, 1.1, 2.2), "#f3ead6", -0.35);
    bordada(c, (q) => q.ellipse(660, 690, 190, 42, 0.05, 0, Math.PI * 2), "#35a7b4", 0);
    bordada(c, faixa(740, 58, 0.9, 0.4), "#e6d5b2", 0.3);
    bordada(c, (q) => q.ellipse(330, 850, 170, 36, -0.05, 0, Math.PI * 2), "#2b8f9f", 0);
    bordada(c, faixa(900, 34, 1.2, 3.4), "#d8c39a", -0.2);
    pipa(c, 690, 300, 104, 0.4, ["#c81e2b", "#f6ebd6"]);
    alinhavo(c, (q) => (q.moveTo(652, 396), q.bezierCurveTo(600, 520, 760, 560, 560, 800)), "#c81e2b", 6);
  },
  // Maré: ondas de renda, o farol e a arraia.
  (c) => {
    cheio(c, roda(MEIO, MEIO, 520), "#f0a184", 0.05);
    bordada(c, roda(MEIO, 470, 150), "#f7cf6b", 0);
    bordada(c, poli([760, 520], [780, 210], [840, 210], [860, 520]), "#f6ebd6", 1.5);
    for (const y of [260, 350, 440]) cheio(c, poli([770, y + 40], [775, y], [845, y], [850, y + 40]), "#c9566b", 0.2);
    ["#7a5fa8", "#4a6fae", "#2f8fa5", "#2b7a86"].forEach((cor, i) => {
      const y = 520 + i * 110;
      bordada(c, faixa(y, 26, 3 + i * 0.4, i * 1.7), cor, 0.16 * (i % 2 ? 1 : -1));
      for (let x = 30; x < LADO; x += 62) alinhavo(c, (q) => q.arc(x + (i % 2) * 31, y + 34, 26, Math.PI, 0), "#f6f1ea", 5, 9);
    });
    bordada(c, poli([300, 640], [460, 730], [330, 820], [190, 730]), "#f6ebd6", 0.7);
    cheio(c, poli([300, 640], [460, 730], [320, 730]), "#1d3f8f", -0.5);
    alinhavo(c, (q) => (q.moveTo(330, 820), q.bezierCurveTo(360, 880, 300, 910, 340, 980)), "#1d3f8f", 7);
  },
  // Retalhos: o morro, as bandeirinhas e a noite de festa.
  (c) => {
    cheio(c, roda(MEIO, MEIO, 520), "#26386e", 0.05);
    for (let i = 0; i < 46; i++) bordada(c, roda(80 + r() * 860, 60 + r() * 330, 5 + 5 * r()), "#f7e3a0", 0);
    const cores = ["#d9772b", "#3b8ea5", "#c9566b", "#e9b44c", "#4f8f5b", "#8f5fb0", "#e8d9b8"];
    for (let linha = 0; linha < 4; linha++) {
      const l = 118 + linha * 12;
      for (let i = -1; i < 10; i++) {
        const x = i * l + (linha % 2) * 60 + r() * 14;
        const y = 440 + linha * 130 + 46 * Math.cos(((x - 380) / LADO) * 5);
        const cor = cores[Math.floor(r() * cores.length)];
        bordada(c, poli([x, y], [x + l * 0.86, y], [x + l * 0.86, y + 190], [x, y + 190]), cor, r());
        bordada(c, poli([x - 8, y + 4], [x + l * 0.43, y - 52], [x + l * 0.94, y + 4]), "#a8492c", 0.1);
        bordada(c, poli([x + 30, y + 40], [x + 62, y + 40], [x + 62, y + 82], [x + 30, y + 82]), "#ffe08a", 1.5);
      }
    }
    for (const y of [250, 360]) {
      alinhavo(c, (q) => (q.moveTo(40, y), q.quadraticCurveTo(MEIO, y + 110, 990, y)), "#f6ebd6", 5);
      for (let i = 1; i < 15; i++) {
        const k = i / 15;
        const x = 40 + 950 * k;
        const yy = y + 220 * k * (1 - k);
        cheio(c, poli([x - 20, yy], [x + 20, yy], [x + 20, yy + 48], [x, yy + 32], [x - 20, yy + 48]), cores[i % 7], 1.5);
      }
    }
  },
  // Mata: samaúmas, lua e cogumelos.
  (c) => {
    cheio(c, roda(MEIO, MEIO, 520), "#123a46", 0.05);
    bordada(c, roda(690, 230, 82), "#eef4e0", 0.4);
    for (const [x, y, k] of [[180, 400, 0.8], [860, 430, 0.9], [420, 330, 1.25]] as const) {
      bordada(c, poli([x - 22 * k, y], [x + 22 * k, y], [x + 54 * k, 900], [x - 54 * k, 900]), "#5c4a52", 1.5);
      for (const [dx, dy, raio] of [[-90, 20, 84], [90, 24, 84], [0, -24, 112]]) {
        bordada(c, (q) => q.ellipse(x + dx * k, y + dy * k, raio * k * 1.1, raio * k * 0.66, 0, 0, Math.PI * 2), "#2f8f6a", 0.3 + dx * 0.01);
      }
    }
    bordada(c, faixa(830, 26, 1.4, 1), "#1f5a48", 0.2);
    for (const [x, y, k, cor] of [[300, 850, 1, "#c9566b"], [620, 880, 1.3, "#8f5fb0"], [740, 850, 0.8, "#e4772e"]] as const) {
      bordada(c, poli([x - 14 * k, y], [x + 14 * k, y], [x + 20 * k, y + 74 * k], [x - 20 * k, y + 74 * k]), "#f2e3c2", 1.5);
      bordada(c, (q) => (q.arc(x, y, 62 * k, Math.PI, 0), q.closePath()), cor, 0.1);
      for (const d of [-32, 0, 32]) cheio(c, roda(x + d * k, y - 24 * k + Math.abs(d) * 0.3, 9 * k), "#fff6df", 0);
    }
    for (let i = 0; i < 9; i++) {
      const x = 70 + i * 112;
      alinhavo(c, (q) => (q.moveTo(x, 1000), q.quadraticCurveTo(x + 20, 940, x + 66, 920)), "#7fe0b8", 6);
      for (let k = 1; k < 6; k++) alinhavo(c, (q) => (q.moveTo(x + k * 11, 1000 - k * 16), q.lineTo(x + k * 11 - 18, 968 - k * 16)), "#7fe0b8", 5, 9);
    }
  },
  // O coração do nó: pano de enxoval com uma palavra só.
  (c) => {
    c.fillStyle = "#c81e2b";
    c.font = "italic 500 190px Alegreya, Georgia, serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("vento", MEIO, MEIO - 190);
    c.globalCompositeOperation = "source-atop";
    c.lineWidth = 1.6;
    for (let x = -LADO; x < LADO; x += 6) {
      c.strokeStyle = x % 12 ? "#a31622" : "#e0404a";
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 420, LADO);
      c.stroke();
    }
    c.globalCompositeOperation = "source-over";
    alinhavo(c, roda(MEIO, MEIO, 452), "#c81e2b", 5, 22);
    alinhavo(c, roda(MEIO, MEIO, 430), "#d98a8f", 4, 12);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.39;
      for (const d of [-0.1, 0, 0.1]) cheio(c, roda(MEIO + Math.cos(a + d) * 398, MEIO + Math.sin(a + d) * 398, d ? 11 : 16), "#c81e2b", a);
    }
  },
];

/** Linho com o desenho bordado. */
const bordar = (i: number, lado: number): CanvasTexture => {
  const tela = document.createElement("canvas");
  tela.width = tela.height = LADO;
  const c = tela.getContext("2d")!;
  DESENHOS[i](c);
  const fundo = document.createElement("canvas");
  fundo.width = fundo.height = lado;
  const f = fundo.getContext("2d")!;
  f.fillStyle = "#eee7da";
  f.fillRect(0, 0, lado, lado);
  f.globalAlpha = 0.16;
  for (let x = 0; x < lado; x += 3) {
    f.fillStyle = x % 2 ? "#c9b48b" : "#fffaf0";
    f.fillRect(x, 0, 1, lado);
    f.fillRect(0, x, lado, 1);
  }
  f.globalAlpha = 1;
  const margem = lado * 0.07;
  f.save();
  f.beginPath();
  f.arc(lado / 2, lado / 2, lado * 0.435, 0, Math.PI * 2);
  f.clip();
  f.drawImage(tela, margem, margem, lado - margem * 2, lado - margem * 2);
  f.restore();
  const t = new CanvasTexture(fundo);
  t.colorSpace = SRGBColorSpace;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = 8;
  return t;
};

const aro = () => {
  const { raio } = MEDIDAS.bastidor;
  const madeira = "#b07f4a";
  const anel = (R: number, e: number, y: number, cor: string) =>
    pintar(mover(new TorusGeometry(R, e, 8, 72), [0, y, 0], [Math.PI / 2, 0, 0], [1, 1, 1.5]), cor, MADEIRA);
  const orelha = (z: number) => pintar(mover(new BoxGeometry(1.1, 1, 0.24), [raio + 0.95, -0.3, z]), madeira, MADEIRA);
  return juntar([
    anel(raio - 0.05, 0.2, -0.28, "#8f6538"),
    anel(raio + 0.36, 0.24, -0.26, madeira),
    orelha(0.42),
    orelha(-0.42),
    pintar(mover(new CylinderGeometry(0.15, 0.15, 2.1, 10), [raio + 1, -0.3, 0], [Math.PI / 2, 0, 0]), "#d9b56a", METAL),
    pintar(mover(new CylinderGeometry(0.42, 0.42, 0.36, 12), [raio + 1, -0.3, 1.15], [Math.PI / 2, 0, 0]), "#d9b56a", METAL),
  ]);
};

/** Bastidores de bordado: o aro é um só, o pano de cada um tem o próprio desenho. */
export const criarBastidores = (m: Mundo, detalhe: number): Group => {
  const grupo = new Group();
  const lista = m.objetos.filter((o) => o.tipo === "bastidor");
  const coracao = lista.length - 1;
  const g = aro();
  g.setAttribute("aTinta", new InstancedBufferAttribute(new Float32Array(lista.length * 4).fill(1), 4));
  const aros = new InstancedMesh(g, materialSolido({ instancias: true }), lista.length);
  aros.castShadow = true;
  lista.forEach((o, i) => {
    const mm = new Matrix4().compose(o.pos, o.rot, o.esc);
    aros.setMatrixAt(i, mm);
    const pano = new CircleGeometry(MEDIDAS.bastidor.raio, 48).rotateX(-Math.PI / 2);
    const malha = new Mesh(
      pintar(pano, "#ffffff", PANO),
      materialSolido({
        dupla: true,
        // No coração, o bordado só tem cor em volta de Tiê.
        tie: i === coracao,
        uniforms: { uPano: { value: bordar(i, detalhe > 0.8 ? 1024 : 512) } },
        declara: "uniform sampler2D uPano;",
        base: /* glsl */ `
  vec2 uv = vLocal.xz / ${(MEDIDAS.bastidor.raio * 2).toFixed(1)} + 0.5;
  alb = texture(uPano, vec2(uv.x, 1.0 - uv.y)).rgb;
  ${i === coracao ? "" : "// Sem vento, a cinza cobre o bordado.\n  alb = mix(vec3(0.3 + 0.6 * dot(alb, vec3(0.3, 0.55, 0.15))), alb, vidaEm(vPos).x);"}
  // O relevo do bordado sai da própria cor.
  float perto = 1.0 - smoothstep(12.0, 60.0, dist);
  float l = dot(alb, vec3(0.4, 0.5, 0.1));
  n = normalize(n + vec3(dFdx(l), 0.0, dFdy(l)) * 1.6 * perto);`,
      }),
    );
    malha.applyMatrix4(mm);
    malha.castShadow = true;
    grupo.add(malha);
  });
  aros.computeBoundingSphere();
  grupo.add(aros);
  return grupo;
};
