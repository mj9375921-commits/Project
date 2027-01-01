import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  type Texture,
} from "three";

const LADO = 512;
let feita: Texture | null = null;

/** Renda de crochê que se repete sem emenda. Serve de espuma para o mar. */
export const texturaRenda = (): Texture => {
  if (feita) return feita;
  const tela = document.createElement("canvas");
  tela.width = tela.height = LADO;
  const c = tela.getContext("2d")!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, LADO, LADO);
  c.lineCap = "round";
  const anel = (x: number, y: number, r: number, larg: number, tom: number): void => {
    c.strokeStyle = `rgb(${tom},${tom},${tom})`;
    c.lineWidth = larg;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.stroke();
  };
  const passo = LADO / 2;
  const flor = (x: number, y: number, r: number): void => {
    anel(x, y, r * 0.16, r * 0.1, 255);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      c.save();
      c.translate(x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46);
      c.rotate(a);
      c.strokeStyle = "#e8e8e8";
      c.lineWidth = r * 0.065;
      c.beginPath();
      c.ellipse(0, 0, r * 0.24, r * 0.13, 0, 0, 7);
      c.stroke();
      c.restore();
    }
    anel(x, y, r * 0.78, r * 0.055, 215);
    // Beirada de argolinhas.
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      anel(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.095, r * 0.045, 190);
    }
  };
  // Malha fina por trás das flores.
  for (let i = -LADO; i < LADO * 2; i += LADO / 16) {
    c.strokeStyle = "rgb(105,105,105)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i + LADO, LADO);
    c.moveTo(i, LADO);
    c.lineTo(i + LADO, 0);
    c.stroke();
  }
  for (let j = -1; j < 4; j++) {
    for (let i = -1; i < 4; i++) {
      const x = i * passo;
      const y = j * passo;
      c.fillStyle = "#000";
      for (const [fx, fy, r] of [[0, 0, 88], [passo / 2, passo / 2, 74]]) {
        c.beginPath();
        c.arc(x + fx, y + fy, r, 0, 7);
        c.fill();
        flor(x + fx, y + fy, r);
      }
    }
  }
  const t = new CanvasTexture(tela);
  t.colorSpace = NoColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = 8;
  feita = t;
  return t;
};
