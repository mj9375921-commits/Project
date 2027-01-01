import {
  DataArrayTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  RGBAFormat,
} from "three";

const LADO = 256;
type Tela = CanvasRenderingContext2D;

/** Repete o desenho nas bordas, para a estampa não ter emenda. */
const semEmenda = (c: Tela, desenho: () => void): void => {
  for (const x of [-LADO, 0, LADO]) {
    for (const y of [-LADO, 0, LADO]) {
      c.save();
      c.translate(x, y);
      desenho();
      c.restore();
    }
  }
};

const disco = (c: Tela, x: number, y: number, r: number, cor: string): void => {
  c.fillStyle = cor;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
};

const R = "#ff0000";
const G = "#00ff00";

/** Flor de chita: pétalas no canal R, miolo e folhas no G. */
const flor = (c: Tela, x: number, y: number, r: number, petalas: number, giro: number): void => {
  for (const a of [0.6, 2.9, 4.6]) {
    c.fillStyle = "#00a000";
    c.beginPath();
    c.ellipse(x + Math.cos(a + giro) * r * 1.35, y + Math.sin(a + giro) * r * 1.35, r * 0.55, r * 0.22, a + giro, 0, 7);
    c.fill();
  }
  for (let i = 0; i < petalas; i++) {
    const a = giro + (i / petalas) * Math.PI * 2;
    disco(c, x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.46, R);
  }
  disco(c, x, y, r * 0.3, G);
};

/** Cada camada é um tecido. Os canais R e G dizem onde vai cada cor. */
const DESENHOS: ((c: Tela) => void)[] = [
  // 0 liso
  () => {},
  // 1 listras
  (c) => {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = R;
      c.fillRect(i * 64 + 8, 0, 24, LADO);
      c.fillStyle = G;
      c.fillRect(i * 64 + 46, 0, 5, LADO);
    }
  },
  // 2 poá
  (c) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) disco(c, i * 64 + (j % 2) * 32 + 16, j * 64 + 32, 13, R);
  },
  // 3 xadrez
  (c) => {
    c.globalCompositeOperation = "lighter";
    c.fillStyle = "#800000";
    for (let i = 0; i < 4; i++) {
      c.fillRect(i * 64, 0, 32, LADO);
      c.fillRect(0, i * 64, LADO, 32);
    }
  },
  // 4 chita de flor grande
  (c) =>
    semEmenda(c, () => {
      flor(c, 66, 72, 42, 6, 0.3);
      flor(c, 196, 190, 46, 7, 1.1);
      flor(c, 190, 52, 22, 5, 0.7);
      flor(c, 62, 198, 24, 5, 2);
    }),
  // 5 florzinha
  (c) =>
    semEmenda(c, () => {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) flor(c, i * 64 + (j % 2) * 32 + 16, j * 64 + 32, 12, 5, i + j * 2);
    }),
  // 6 zigue-zague
  (c) => {
    c.strokeStyle = R;
    c.lineWidth = 15;
    for (let j = -1; j < 6; j++) {
      c.beginPath();
      for (let i = -1; i < 10; i++) c.lineTo(i * 32, j * 64 + (i % 2 ? 28 : 0));
      c.stroke();
    }
  },
  // 7 estrela de ladrilho
  (c) => {
    for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        c.fillStyle = i % 2 ? R : G;
        c.beginPath();
        c.moveTo(x + 64, y + 64);
        c.lineTo(x + 64 + Math.cos(a - 0.38) * 34, y + 64 + Math.sin(a - 0.38) * 34);
        c.lineTo(x + 64 + Math.cos(a) * 58, y + 64 + Math.sin(a) * 58);
        c.lineTo(x + 64 + Math.cos(a + 0.38) * 34, y + 64 + Math.sin(a + 0.38) * 34);
        c.fill();
      }
    }
  },
];

let feita: DataArrayTexture | null = null;

/** Tecidos da Vó Luzia em uma textura de camadas, usados no morro todo. */
export const texturaEstampas = (): DataArrayTexture => {
  if (feita) return feita;
  const tela = document.createElement("canvas");
  tela.width = tela.height = LADO;
  const c = tela.getContext("2d", { willReadFrequently: true })!;
  const px = new Uint8Array(LADO * LADO * 4 * DESENHOS.length);
  DESENHOS.forEach((d, i) => {
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "#000";
    c.fillRect(0, 0, LADO, LADO);
    d(c);
    px.set(c.getImageData(0, 0, LADO, LADO).data, LADO * LADO * 4 * i);
  });
  const t = new DataArrayTexture(px, LADO, LADO, DESENHOS.length);
  t.format = RGBAFormat;
  t.colorSpace = NoColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  feita = t;
  return t;
};
