import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  SRGBColorSpace,
  Vector3,
  type Texture,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PIPAS } from "../dados/roteiro";
import { sorteio } from "../sim/matematica";
import { pintar } from "./escultura";
import { materialSolido } from "./material";

export const PIPA = { alto: 0.62, baixo: -0.74, meia: 0.55, cruz: 0.24 };

export type Tela = CanvasRenderingContext2D;

/** Estampas de tecido: as mesmas da colcha da Vó Luzia. */
export const estampa = (
  c: Tela,
  tipo: number,
  x: number,
  y: number,
  l: number,
  a: number,
  fundo: string,
  frente: string,
): void => {
  c.fillStyle = fundo;
  c.fillRect(x, y, l, a);
  c.fillStyle = frente;
  c.strokeStyle = frente;
  if (tipo === 1) {
    for (let i = -a; i < l; i += 22) {
      c.beginPath();
      c.moveTo(x + i, y + a);
      c.lineTo(x + i + a, y);
      c.lineTo(x + i + a + 9, y);
      c.lineTo(x + i + 9, y + a);
      c.fill();
    }
  } else if (tipo === 2) {
    for (let j = 0; j < a; j += 26) {
      for (let i = 0; i < l; i += 26) {
        c.beginPath();
        c.arc(x + i + ((j / 26) % 2) * 13 + 6, y + j + 9, 5, 0, 7);
        c.fill();
      }
    }
  } else if (tipo === 3) {
    c.lineWidth = 5;
    for (let i = 6; i < Math.max(l, a); i += 24) {
      c.strokeRect(x + i, y - 4, 0, a + 8);
      c.strokeRect(x - 4, y + i, l + 8, 0);
    }
  } else if (tipo === 4) {
    for (let j = 12; j < a + 20; j += 46) {
      for (let i = 12; i < l + 20; i += 46) {
        const cx = x + i + ((j / 46) % 2 > 0.5 ? 23 : 0);
        for (let p = 0; p < 5; p++) {
          const g = (p / 5) * Math.PI * 2;
          c.beginPath();
          c.arc(cx + Math.cos(g) * 8, y + j + Math.sin(g) * 8, 6.5, 0, 7);
          c.fill();
        }
        c.fillStyle = fundo;
        c.beginPath();
        c.arc(cx, y + j, 4.5, 0, 7);
        c.fill();
        c.fillStyle = frente;
      }
    }
  }
};

export const pesponto = (c: Tela, pontos: [number, number][], cor: string): void => {
  c.strokeStyle = cor;
  c.lineWidth = 3.5;
  c.setLineDash([11, 8]);
  c.beginPath();
  pontos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  c.setLineDash([]);
};

/** Pinta o pano de uma pipa em um quadrado de 512 pontos. */
export const pintarPipa = (c: Tela, id: string): void => {
  const L = 512;
  const [a, b, d] = PIPAS[id].cores;
  const r = sorteio(id.length * 131 + id.charCodeAt(1));
  c.save();
  if (id === "remendo") {
    const cor: [number, string, string][] = [
      [0, a, a],
      [1, "#e9d9bc", "#5f8fbd"],
      [2, d, "#f6ebd6"],
      [4, "#f6ebd6", b],
      [3, "#8fb58a", "#f6ebd6"],
      [0, "#d9776b", "#d9776b"],
      [2, "#35608f", "#f6ebd6"],
      [1, "#f6ebd6", d],
      [4, "#2f6f6a", "#e9d9bc"],
    ];
    const xs = [0, 178, 330, L];
    const ys = [0, 150, 318, L];
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 3; i++) {
        const [t, f, g] = cor[j * 3 + i];
        const x = xs[i];
        const y = ys[j];
        const l = xs[i + 1] - x;
        const h = ys[j + 1] - y;
        c.save();
        c.beginPath();
        c.rect(x, y, l, h);
        c.clip();
        estampa(c, t, x, y, l, h, f, g);
        c.restore();
      }
    }
    for (const x of [178, 330]) pesponto(c, [[x + 7, 0], [x + 7, L]], "#fffdf6");
    for (const y of [150, 318]) pesponto(c, [[0, y + 7], [L, y + 7]], "#fffdf6");
  } else {
    estampa(c, 0, 0, 0, L, L, a, a);
    const tipo = ["papagaio", "pandorga", "arraia", "raia", "quadrado", "cafifa", "curica", "pepeta", "morcego", "lencol"].indexOf(id);
    c.fillStyle = b;
    if (tipo === 0 || tipo === 5) {
      c.fillRect(0, 0, 256, 512);
      c.fillStyle = d;
      c.beginPath();
      c.moveTo(256, 60);
      c.lineTo(400, 236);
      c.lineTo(256, 420);
      c.lineTo(112, 236);
      c.fill();
    } else if (tipo === 1 || tipo === 7) {
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 2 ? b : d;
        c.beginPath();
        c.moveTo(256, 512);
        c.lineTo(-60 + i * 110, 0);
        c.lineTo(0 + i * 110, 0);
        c.fill();
      }
    } else if (tipo === 2 || tipo === 3) {
      c.beginPath();
      c.arc(256, 200, 120, 0, 7);
      c.fill();
      c.fillStyle = d;
      for (const x of [206, 306]) {
        c.beginPath();
        c.arc(x, 180, 26, 0, 7);
        c.fill();
      }
      c.fillRect(0, 330, 512, 34);
      c.fillRect(0, 390, 512, 18);
    } else if (tipo === 4) {
      c.fillRect(0, 0, 512, 200);
      c.fillStyle = d;
      c.fillRect(226, 0, 60, 512);
    } else if (tipo === 6) {
      for (let j = 0; j < 7; j++) {
        c.fillStyle = j % 2 ? b : d;
        c.beginPath();
        c.moveTo(256, 20 + j * 78);
        c.lineTo(512, 90 + j * 78);
        c.lineTo(512, 124 + j * 78);
        c.lineTo(256, 54 + j * 78);
        c.lineTo(0, 124 + j * 78);
        c.lineTo(0, 90 + j * 78);
        c.fill();
      }
    } else if (tipo === 8) {
      c.globalAlpha = 0.35;
      for (let i = 0; i < 40; i++) {
        c.beginPath();
        c.arc(r() * 512, r() * 512, 1.5 + r() * 3, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      c.fillStyle = d;
      c.beginPath();
      c.moveTo(256, 150);
      c.quadraticCurveTo(360, 90, 470, 210);
      c.quadraticCurveTo(380, 200, 340, 260);
      c.quadraticCurveTo(296, 220, 256, 290);
      c.quadraticCurveTo(216, 220, 172, 260);
      c.quadraticCurveTo(132, 200, 42, 210);
      c.quadraticCurveTo(152, 90, 256, 150);
      c.fill();
    } else {
      // O lençol: pano liso com uma barra bordada.
      for (let i = 0; i < 3; i++) c.fillRect(0, 60 + i * 150, 512, 5);
      c.fillStyle = d;
      for (let i = 0; i < 12; i++) {
        c.beginPath();
        c.arc(20 + i * 44, 238, 9, 0, 7);
        c.fill();
      }
    }
  }
  // Trama do tecido.
  c.globalAlpha = 0.05;
  c.fillStyle = "#000";
  for (let i = 0; i < L; i += 4) {
    c.fillRect(i, 0, 1, L);
    c.fillRect(0, i, L, 1);
  }
  c.restore();
};

const texturas = new Map<string, Texture>();
export const texturaPipa = (id: string): Texture => {
  let t = texturas.get(id);
  if (!t) {
    const tela = document.createElement("canvas");
    tela.width = tela.height = 512;
    pintarPipa(tela.getContext("2d")!, id);
    t = new CanvasTexture(tela);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    texturas.set(id, t);
  }
  return t;
};

/** Pano em losango, arqueado para trás pelas varetas. */
export const geometriaPipa = (): BufferGeometry => {
  const { alto, baixo, meia, cruz } = PIPA;
  const lin = 14;
  const col = 10;
  const pos: number[] = [];
  const uv: number[] = [];
  const ix: number[] = [];
  for (let l = 0; l <= lin; l++) {
    const y = alto + ((baixo - alto) * l) / lin;
    const w =
      y > cruz
        ? (meia * (alto - y)) / (alto - cruz)
        : (meia * (y - baixo)) / (cruz - baixo);
    for (let c = 0; c <= col; c++) {
      const x = w * ((c / col) * 2 - 1);
      const z = -0.13 * (x / meia) ** 2 - 0.03 * Math.cos((y / alto) * 1.4);
      pos.push(x, y, z);
      uv.push(x / (2 * meia) + 0.5, (y - baixo) / (alto - baixo));
      if (l < lin && c < col) {
        const a = l * (col + 1) + c;
        ix.push(a, a + col + 1, a + 1, a + 1, a + col + 1, a + col + 2);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("aUv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  pintar(g, "#ffffff", [0.04, 0, 0, 0.95]);
  return g;
};

const geometriaVaretas = (): BufferGeometry => {
  const { alto, baixo, meia, cruz } = PIPA;
  const partes: BufferGeometry[] = [];
  const vareta = (a: Vector3, b: Vector3): void => {
    const g = new CylinderGeometry(0.011, 0.011, a.distanceTo(b), 6);
    g.rotateX(Math.PI / 2);
    const m = new Group();
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.lookAt(b);
    m.updateMatrix();
    partes.push(g.applyMatrix4(m.matrix));
  };
  vareta(new Vector3(0, alto + 0.02, -0.02), new Vector3(0, baixo - 0.02, -0.02));
  const p: Vector3[] = [];
  for (let i = 0; i <= 8; i++) {
    const x = meia * ((i / 8) * 2 - 1) * 1.02;
    p.push(new Vector3(x, cruz, -0.13 * (x / meia) ** 2 - 0.045));
  }
  for (let i = 0; i < 8; i++) vareta(p[i], p[i + 1]);
  return pintar(mergeGeometries(partes), "#c79a5b", [0.25, 0, 0, 0]);
};

export class PipaVisual {
  readonly grupo = new Group();
  private readonly pano: Mesh;
  /** 0 calma, 1 tremendo no vento. */
  readonly treme = { value: 0 };

  constructor(id: string) {
    this.pano = new Mesh(
      geometriaPipa(),
      materialSolido({
        tie: true,
        dupla: true,
        uniforms: { uMapa: { value: texturaPipa(id) }, uTreme: this.treme },
        declaraVertice:
          "attribute vec2 aUv; varying vec2 vUv; uniform float uTreme;",
        vertice: /* glsl */ `
  vUv = aUv;
  float beira = abs(aUv.x - 0.5) * 2.0;
  p += n * sin(uTempo * 23.0 + aUv.x * 11.0 + aUv.y * 8.0) * 0.022 * uTreme * (0.25 + beira);`,
        declara: "varying vec2 vUv; uniform sampler2D uMapa;",
        base: "alb = texture2D(uMapa, vUv).rgb;",
      }),
    );
    const varetas = new Mesh(geometriaVaretas(), materialSolido({ tie: true }));
    this.pano.castShadow = true;
    this.pano.frustumCulled = false;
    varetas.frustumCulled = false;
    this.grupo.add(this.pano, varetas);
  }

  trocar(id: string): void {
    const m = this.pano.material as ReturnType<typeof materialSolido>;
    m.uniforms.uMapa.value = texturaPipa(id);
  }
}

export const corDoPano = (id: string): Color => new Color(PIPAS[id].cores[0]);
