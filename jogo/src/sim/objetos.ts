import { Euler, Quaternion, Vector3 } from "three";
import { caixa, capsula, cilindro, esfera, type Forma } from "./colisao";

/**
 * Objetos do cenário. O capítulo só diz o tipo e o lugar. Aqui mora o corpo
 * sólido de cada um; o desenho fica em vis/objetos.ts.
 */
export type TipoObjeto =
  | "agulha"
  | "botao"
  | "carretel"
  | "dedal"
  | "alfinete"
  | "seguranca"
  | "pipaCaida"
  | "varal"
  | "casa"
  | "mesa"
  | "palmeira"
  | "jangada"
  | "palafita"
  | "farol"
  | "sobrado"
  | "toldo"
  | "tambor"
  | "poste"
  | "bandeirinhas"
  | "maquina"
  | "arvore"
  | "raiz"
  | "cogumelo"
  | "gaveta"
  | "bastidor"
  | "pedra"
  | "nuvemArco"
  | "ilha"
  | "portao";

export interface Objeto {
  tipo: TipoObjeto;
  pos: Vector3;
  rot: Quaternion;
  esc: Vector3;
  cor: string;
  /** Variação do desenho, de 0 a 1. */
  sorte: number;
}

export const objeto = (
  tipo: TipoObjeto,
  pos: Vector3,
  opcoes: {
    yaw?: number;
    incX?: number;
    incZ?: number;
    esc?: number | Vector3;
    cor?: string;
    sorte?: number;
  } = {},
): Objeto => {
  const { yaw = 0, incX = 0, incZ = 0, esc = 1, cor = "#ffffff", sorte = 0 } =
    opcoes;
  return {
    tipo,
    pos: pos.clone(),
    rot: new Quaternion().setFromEuler(new Euler(incX, yaw, incZ, "YXZ")),
    esc: typeof esc === "number" ? new Vector3(esc, esc, esc) : esc.clone(),
    cor,
    sorte,
  };
};

const em = (o: Objeto, x: number, y: number, z: number): Vector3 =>
  new Vector3(x, y, z).multiply(o.esc).applyQuaternion(o.rot).add(o.pos);

const meia = (o: Objeto, x: number, y: number, z: number): Vector3 =>
  new Vector3(x, y, z).multiply(o.esc);

/** Medidas usadas também pelo desenho, em metros com escala 1. */
export const MEDIDAS = {
  agulha: { altura: 40, raio: 0.9, olho: 33.5, olhoAltura: 4.2, olhoLargura: 1.6 },
  botao: { raio: 3, espessura: 0.7 },
  carretel: { raio: 5, alma: 3.2, altura: 11, aba: 1.2 },
  dedal: { raio: 3.4, altura: 5.6 },
  alfinete: { altura: 13, raio: 0.22, cabeca: 1.1 },
  farol: { raio: 9, altura: 58 },
  arvore: { raio: 3.6, altura: 46, copa: 13.5 },
  cogumelo: { chapeu: 2.6, altura: 2.4 },
  /** Aro de madeira com pano esticado. A altura do objeto é a do pano. */
  bastidor: { raio: 9, altura: 0.7 },
  tambor: { raio: 1.5, altura: 1.5 },
  poste: { altura: 7.6 },
  /** Máquina de costura: mesa, coluna, braço e cabeça, com o carretel em cima. */
  maquina: {
    mesa: [17, 1.6, 7.5],
    coluna: { x: 10.5, meia: [4, 8, 3.6] },
    braco: { y: 17.4, meia: [14.5, 2.9, 3.3] },
    cabeca: { x: -12.5, y: 13.2, meia: [2.9, 6.6, 3.5] },
    roda: { x: 16.2, y: 17.2, raio: 5.4 },
    agulha: { x: -12.5, y: 3.4 },
    carretel: { x: 3, y: 20.3, raio: 5, altura: 11 },
  },
} as const;

export const colisoresDe = (o: Objeto): Forma[] => {
  const e = o.esc;
  switch (o.tipo) {
    case "agulha": {
      const m = MEDIDAS.agulha;
      // Duas hastes no olho: Tiê passa pelo meio.
      const r = m.raio * e.x;
      const l = m.olhoLargura;
      return [
        capsula(em(o, 0, -4, 0), em(o, 0, m.olho - m.olhoAltura, 0), r, {
          piso: "pedra",
        }),
        capsula(
          em(o, -l, m.olho - m.olhoAltura + 1, 0),
          em(o, -l, m.olho + m.olhoAltura - 1, 0),
          r * 0.55,
          { piso: "pedra" },
        ),
        capsula(
          em(o, l, m.olho - m.olhoAltura + 1, 0),
          em(o, l, m.olho + m.olhoAltura - 1, 0),
          r * 0.55,
          { piso: "pedra" },
        ),
      ];
    }
    case "botao": {
      const m = MEDIDAS.botao;
      return [
        caixa(
          em(o, 0, m.espessura / 2, 0),
          meia(o, m.raio * 0.84, m.espessura / 2, m.raio * 0.84),
          o.rot,
          { piso: "madeira" },
        ),
      ];
    }
    case "carretel": {
      const m = MEDIDAS.carretel;
      if (Math.abs(o.rot.x) + Math.abs(o.rot.z) > 0.05) {
        // Deitado: vira uma ponte redonda.
        return [
          capsula(
            em(o, 0, m.alma * 0.4, 0),
            em(o, 0, m.altura - m.alma * 0.4, 0),
            m.alma * e.x,
            { piso: "madeira" },
          ),
          caixa(
            em(o, 0, m.altura / 2, 0),
            meia(o, m.alma * 0.72, m.altura / 2, m.alma * 0.72),
            o.rot,
          ),
          caixa(em(o, 0, m.aba / 2, 0), meia(o, m.raio * 0.8, m.aba / 2, m.raio * 0.8), o.rot),
          caixa(
            em(o, 0, m.altura - m.aba / 2, 0),
            meia(o, m.raio * 0.8, m.aba / 2, m.raio * 0.8),
            o.rot,
          ),
        ];
      }
      return [
        cilindro(o.pos, m.raio * e.x, m.aba * e.y),
        cilindro(o.pos, m.alma * e.x, m.altura * e.y),
        cilindro(em(o, 0, m.altura - m.aba, 0), m.raio * e.x, m.aba * e.y),
      ];
    }
    case "dedal": {
      const m = MEDIDAS.dedal;
      return [cilindro(o.pos, m.raio * e.x, m.altura * e.y, { piso: "pedra" })];
    }
    case "alfinete": {
      const m = MEDIDAS.alfinete;
      return [
        capsula(em(o, 0, -1, 0), em(o, 0, m.altura, 0), m.raio * e.x, {
          piso: "pedra",
        }),
        esfera(em(o, 0, m.altura, 0), m.cabeca * e.x, { piso: "pedra" }),
      ];
    }
    case "seguranca": {
      // Alfinete de segurança: um arco para passar por baixo ou por cima.
      const fs: Forma[] = [];
      const p: Vector3[] = [];
      for (let i = 0; i <= 8; i++) {
        const t = (i / 8) * Math.PI;
        p.push(em(o, Math.cos(t) * 11, Math.sin(t) * 12, 0));
      }
      for (let i = 0; i < 8; i++) {
        fs.push(capsula(p[i], p[i + 1], 0.75 * e.x, { piso: "pedra" }));
      }
      return fs;
    }
    case "casa":
      return [
        caixa(em(o, 0, 1.5, 0), meia(o, 3.4, 1.7, 2.6), o.rot),
        caixa(em(o, 0, 0.12, 3.5), meia(o, 3.4, 0.16, 1.2), o.rot),
      ];
    case "mesa":
      return [caixa(em(o, 0, 0.5, 0), meia(o, 1.3, 0.5, 0.6), o.rot)];
    case "palmeira":
      return [capsula(em(o, 0, -0.5, 0), em(o, 0, 6.5, 0), 0.22 * e.x)];
    case "jangada":
      return [
        caixa(em(o, 0, 0.35, 0), meia(o, 1.5, 0.35, 3.6), o.rot),
        capsula(em(o, 0, 0.5, 0.9), em(o, 0, 7.4, 0.9), 0.14 * e.x),
      ];
    case "palafita":
      return [
        caixa(em(o, 0, 4.9, 0), meia(o, 4, 0.2, 4), o.rot),
        caixa(em(o, 0, 6.5, -1.4), meia(o, 2.6, 1.5, 2), o.rot),
        capsula(em(o, 3.6, -3, 3.6), em(o, 3.6, 4.7, 3.6), 0.2),
        capsula(em(o, -3.6, -3, 3.6), em(o, -3.6, 4.7, 3.6), 0.2),
        capsula(em(o, 3.6, -3, -3.6), em(o, 3.6, 4.7, -3.6), 0.2),
        capsula(em(o, -3.6, -3, -3.6), em(o, -3.6, 4.7, -3.6), 0.2),
      ];
    case "farol": {
      const m = MEDIDAS.farol;
      return [
        cilindro(o.pos, m.raio * e.x, 4 * e.y, { piso: "pedra" }),
        cilindro(em(o, 0, 0, 0), m.raio * 0.62 * e.x, m.altura * e.y, {
          piso: "pedra",
        }),
        cilindro(em(o, 0, m.altura - 3, 0), m.raio * e.x, 1.4 * e.y, {
          piso: "pedra",
        }),
      ];
    }
    case "toldo":
      return [
        caixa(em(o, 0, 0, 0), meia(o, 2, 0.12, 1.3), o.rot, {
          piso: "pano",
          quica: 16.5,
        }),
      ];
    case "tambor": {
      const m = MEDIDAS.tambor;
      return [
        cilindro(o.pos, m.raio * e.x, m.altura * e.y, {
          piso: "pano",
          quica: 18 * Math.sqrt(e.y),
        }),
      ];
    }
    case "poste":
      return [capsula(em(o, 0, -0.5, 0), em(o, 0, MEDIDAS.poste.altura, 0), 0.16)];
    case "sobrado":
      // A escala é o tamanho da casa em metros.
      return [
        caixa(em(o, 0, 0.5, 0), meia(o, 0.5, 0.5, 0.5), o.rot, { piso: "pedra" }),
      ];
    case "maquina": {
      const m = MEDIDAS.maquina;
      const ferro = { piso: "pedra" } as const;
      const bloco = (x: number, y: number, q: readonly [number, number, number]) =>
        caixa(em(o, x, y, 0), meia(o, ...q), o.rot, ferro);
      const k = m.carretel;
      return [
        bloco(0, m.mesa[1], m.mesa),
        bloco(m.coluna.x, 3.2 + m.coluna.meia[1], m.coluna.meia),
        bloco(0, m.braco.y, m.braco.meia),
        bloco(m.cabeca.x, m.cabeca.y, m.cabeca.meia),
        bloco(m.roda.x, m.roda.y, [0.9, m.roda.raio * 0.8, m.roda.raio * 0.8]),
        cilindro(em(o, k.x, k.y, 0), k.raio * e.x, 1.2 * e.y, ferro),
        cilindro(em(o, k.x, k.y, 0), k.raio * 0.72 * e.x, k.altura * e.y, ferro),
        cilindro(em(o, k.x, k.y + k.altura - 1.2, 0), k.raio * e.x, 1.2 * e.y, ferro),
      ];
    }
    case "arvore": {
      const m = MEDIDAS.arvore;
      return [
        capsula(em(o, 0, -3, 0), em(o, 0, m.altura, 0), m.raio * 0.74 * e.x),
        // Cair na copa é cair num pompom.
        esfera(em(o, 0, m.altura + 1, 0), m.copa * 0.62 * e.x, { piso: "folha", quica: 15 }),
      ];
    }
    case "raiz": {
      // Arco de raiz: dá para andar em cima.
      const fs: Forma[] = [];
      for (let i = 0; i < 6; i++) {
        const a0 = (i / 6) * Math.PI;
        const a1 = ((i + 1) / 6) * Math.PI;
        const p0 = em(o, Math.cos(a0) * -9, Math.sin(a0) * 3.4 - 0.6, 0);
        const p1 = em(o, Math.cos(a1) * -9, Math.sin(a1) * 3.4 - 0.6, 0);
        const meio = p0.clone().add(p1).multiplyScalar(0.5);
        const d = p1.clone().sub(p0);
        const q = new Quaternion().setFromUnitVectors(
          new Vector3(1, 0, 0),
          d.clone().normalize(),
        );
        fs.push(
          caixa(
            meio,
            new Vector3(d.length() / 2 + 0.2, 0.75 * e.y, 0.95 * e.z),
            q,
          ),
        );
      }
      return fs;
    }
    case "cogumelo": {
      const m = MEDIDAS.cogumelo;
      return [
        cilindro(o.pos, 0.55 * e.x, m.altura * 0.8 * e.y, { piso: "folha" }),
        cilindro(
          em(o, 0, m.altura * 0.78, 0),
          m.chapeu * 0.92 * e.x,
          m.altura * 0.22 * e.y,
          { piso: "folha", quica: 15 + 5 * e.x },
        ),
      ];
    }
    case "gaveta":
      return [
        caixa(em(o, 0, 0.3, 0), meia(o, 5, 0.3, 4), o.rot),
        caixa(em(o, 0, 1.6, -4.2), meia(o, 5.4, 1.9, 0.3), o.rot),
        caixa(em(o, 5.1, 1.3, 0), meia(o, 0.3, 1.3, 4), o.rot),
        caixa(em(o, -5.1, 1.3, 0), meia(o, 0.3, 1.3, 4), o.rot),
      ];
    case "bastidor": {
      const m = MEDIDAS.bastidor;
      return [cilindro(em(o, 0, -m.altura, 0), m.raio * e.x, m.altura, { piso: "pano" })];
    }
    case "pedra":
      return [esfera(em(o, 0, 0.2, 0), 1 * e.x * 0.95, { piso: "pedra" })];
    case "ilha":
      return [
        cilindro(em(o, 0, -2.2, 0), 5 * e.x, 2.2 * e.y, { piso: "pedra" }),
      ];
    case "pipaCaida":
    case "varal":
    case "bandeirinhas":
    case "nuvemArco":
    case "portao":
      return [];
  }
};
