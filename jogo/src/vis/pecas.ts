import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Euler,
  LatheGeometry,
  Matrix4,
  Quaternion,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";
import { ruido } from "../sim/matematica";
import { grao, type Mat } from "./escultura";

/** Pintado de branco puro: recebe a cor de cada instância. */
export const TINTA = "#ffffff";
export const METAL: Mat = [0.6, 0.92, 0, 0];
export const PANO: Mat = [0, 0, 0, 0.8];
export const MADEIRA: Mat = [0.12, 0, 0, 0];

export type V3 = [number, number, number];

export const mover = (
  g: BufferGeometry,
  p: V3,
  giro: V3 = [0, 0, 0],
  esc: V3 | number = 1,
): BufferGeometry => {
  const e = typeof esc === "number" ? new Vector3(esc, esc, esc) : new Vector3(...esc);
  return g.applyMatrix4(
    new Matrix4().compose(
      new Vector3(...p),
      new Quaternion().setFromEuler(new Euler(...giro)),
      e,
    ),
  );
};

export const juntar = (gs: BufferGeometry[]): BufferGeometry =>
  mergeGeometries(
    gs.map((g) => {
      g.deleteAttribute("uv");
      return g.index ? g : mergeVertices(g);
    }),
  );

export const torno = (perfil: [number, number][], lados: number): BufferGeometry =>
  new LatheGeometry(
    perfil.map(([r, y]) => new Vector2(r, y)),
    Math.ceil(lados / grao),
  );

export const tubo = (
  pontos: Vector3[],
  raio: number,
  passos: number,
  lados = 8,
  fechado = false,
): BufferGeometry =>
  new TubeGeometry(new CatmullRomCurve3(pontos, fechado), Math.ceil(passos / grao), raio, Math.max(4, Math.ceil(lados / grao)), fechado);

const c = new Color();
/** Cor com manchas suaves, para nada parecer plástico. */
export const manchada =
  (hex: string, forca = 0.12, escala = 1.3) =>
  (p: Vector3): Color => {
    const r = ruido(p.x * escala + p.y * 0.7, p.z * escala + p.y * escala, 3);
    return c.set(hex).multiplyScalar(1 + r * forca);
  };
