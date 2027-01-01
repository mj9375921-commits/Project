import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  type Texture,
} from "three";
import { sorteio } from "../sim/matematica";

const LADO = 1024;
type Tela = CanvasRenderingContext2D;
type Cor = "#ff0000" | "#00ff00";
const HASTE: Cor = "#ff0000";
const FLOR: Cor = "#00ff00";

const ponto = (c: Tela, cor: Cor, larg: number, x0: number, y0: number, x1: number, y1: number): void => {
  c.strokeStyle = cor;
  c.lineWidth = larg;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
};

/** Ponto atrás: traços curtos ao longo de uma curva. */
const alinhavo = (c: Tela, larg: number, curva: (t: number) => [number, number], passos: number): void => {
  for (let i = 0; i < passos; i++) {
    ponto(c, HASTE, larg, ...curva(i / passos), ...curva((i + 0.72) / passos));
  }
};

/** Folha em ponto cheio: linhas inclinadas que saem da nervura. */
const folha = (c: Tela, x: number, y: number, a: number, comp: number, larg: number): void => {
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const n = Math.round(comp / 5.4);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const w = larg * Math.sin(Math.PI * t ** 0.8);
    for (const s of [-1, 1]) {
      const bx = x + ux * comp * t;
      const by = y + uy * comp * t;
      ponto(c, HASTE, 3.4, bx - uy * 2.5 * s, by + ux * 2.5 * s, bx + ux * w * 0.55 - uy * w * s, by + uy * w * 0.55 + ux * w * s);
    }
  }
};

/** Flor em ponto cheio, com nozinhos no miolo. */
const flor = (c: Tela, x: number, y: number, r: number, petalas: number, giro: number): void => {
  const n = Math.round(r * 1.1);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const fora = r * (0.42 + 0.58 * Math.abs(Math.cos((a - giro) * petalas * 0.5)) ** 0.6);
    ponto(c, FLOR, 3.6, x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(a) * fora, y + Math.sin(a) * fora);
  }
  c.fillStyle = HASTE;
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * Math.PI * 2;
    const d = i === 6 ? 0 : r * 0.14;
    c.beginPath();
    c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.06 + 1, 0, 7);
    c.fill();
  }
};

/** Caracol da ponta de trepadeira. */
const caracol = (c: Tela, x: number, y: number, a: number, r: number, lado: number): void =>
  alinhavo(
    c,
    4,
    (t) => {
      const g = a + lado * t * 7.5;
      const q = r * (1 - t * 0.86);
      const cx = x + Math.cos(a) * r;
      const cy = y + Math.sin(a) * r;
      return [cx - Math.cos(g) * q, cy - Math.sin(g) * q];
    },
    Math.round(r / 2.6),
  );

const desenhar = (c: Tela): void => {
  const r = sorteio(909);
  // Três trepadeiras sobem a peça inteira e emendam em cima.
  for (let v = 0; v < 3; v++) {
    const x0 = (v + 0.5) * (LADO / 3);
    const amp = 62 + r() * 30;
    const fase = r() * 6.28;
    const curva = (t: number): [number, number] => [
      x0 + Math.sin(t * Math.PI * 2 + fase) * amp + Math.sin(t * Math.PI * 4 + fase * 2) * 22,
      LADO * (1 - t),
    ];
    alinhavo(c, 6.5, curva, 54);
    const n = 11;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.3 * r()) / n;
      const [x, y] = curva(t);
      const [x1, y1] = curva(t + 0.01);
      const sobe = Math.atan2(y1 - y, x1 - x);
      const lado = i % 2 ? 1 : -1;
      const a = sobe + lado * (0.75 + 0.3 * r());
      const tipo = r();
      if (tipo < 0.55) folha(c, x, y, a, 84 + r() * 46, 20 + r() * 9);
      else if (tipo < 0.78) {
        const d = 62 + r() * 24;
        ponto(c, HASTE, 4.5, x, y, x + Math.cos(a) * d * 0.5, y + Math.sin(a) * d * 0.5);
        flor(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 30 + r() * 15, 5 + Math.floor(r() * 3), r() * 6);
      } else caracol(c, x, y, a, 26 + r() * 15, lado);
    }
  }
  // Pontinhos soltos, como sementes.
  for (let i = 0; i < 90; i++) {
    c.fillStyle = r() < 0.4 ? FLOR : HASTE;
    c.beginPath();
    c.arc(r() * LADO, r() * LADO, 2.4 + r() * 2.6, 0, 7);
    c.fill();
  }
};

let feita: Texture | null = null;
/**
 * Bordado que se repete sem emenda. Vermelho é haste e folha, verde é flor.
 * Os mipmaps mais altos servem de brilho em volta da linha.
 */
export const texturaBordado = (): Texture => {
  if (feita) return feita;
  const tela = document.createElement("canvas");
  tela.width = tela.height = LADO;
  const c = tela.getContext("2d")!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, LADO, LADO);
  c.lineCap = "round";
  c.globalCompositeOperation = "lighten";
  for (const x of [-LADO, 0, LADO]) {
    for (const y of [-LADO, 0, LADO]) {
      c.save();
      c.translate(x, y);
      desenhar(c);
      c.restore();
    }
  }
  const t = new CanvasTexture(tela);
  t.colorSpace = NoColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = 4;
  feita = t;
  return t;
};

/** Cor e brilho do bordado em `uv`. Espera `uBordado` e `acesoEm`. */
export const BORDADO = /* glsl */ `
uniform sampler2D uBordado;
/** Mistura a linha em \`alb\` e devolve a luz que ela solta. */
vec3 bordar(inout vec3 alb, vec2 uv, float aceso, float quanto) {
  // Em volta do tronco a conta dá a volta e pula um número inteiro: desconta.
  vec2 gx = dFdx(uv), gy = dFdy(uv);
  gx -= floor(gx + 0.5);
  gy -= floor(gy + 0.5);
  vec2 b = textureGrad(uBordado, uv, gx, gy).rg * quanto;
  vec2 halo = textureLod(uBordado, uv, 4.6).rg * quanto;
  alb = mix(alb, vec3(0.1, 0.22, 0.2), b.r * 0.55);
  alb = mix(alb, vec3(0.26, 0.15, 0.22), b.g * 0.55);
  vec3 haste = vec3(0.05, 0.85, 0.62), flor = vec3(1.0, 0.34, 0.62);
  return aceso * (haste * (b.r * 1.25 + halo.r * 0.34) + flor * (b.g * 1.25 + halo.g * 0.4));
}
`;
