import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { ruido, sorteio } from "../sim/matematica";
import { MEDIDAS } from "../sim/objetos";
import { pintar } from "./escultura";
import { MADEIRA, METAL, TINTA, juntar, manchada, mover, torno, tubo } from "./pecas";

const c = new Color();

/** Raiz em arco, com musgo em cima e um fio de luz enrolado. */
export const raiz = (): BufferGeometry => {
  const eixo = (a: number, sobe = 0): Vector3 =>
    new Vector3(-Math.cos(a) * (9 + sobe * 0.6), Math.sin(a) * (3.4 + sobe) - 0.75, 0.5 * Math.sin(a * 3));
  const pontos: Vector3[] = [];
  for (let i = 0; i <= 14; i++) pontos.push(eixo(-0.34 + (i / 14) * (Math.PI + 0.68)));
  const g = tubo(pontos, 0.9, 34, 12);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const k = 1 + 0.16 * ruido(p.getX(i) * 0.6, p.getY(i) * 0.9 + p.getZ(i), 8);
    p.setZ(i, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  const fio: Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI;
    const q = eixo(a);
    const v = a * 7;
    fio.push(new Vector3(q.x - Math.cos(a) * Math.cos(v) * 0.98, q.y + Math.sin(a) * Math.cos(v) * 0.98, q.z + Math.sin(v) * 1.02));
  }
  return juntar([
    pintar(g, (q, n) => c.set(n.y > 0.45 ? "#33513a" : "#54424c").multiplyScalar(0.85 + 0.3 * ruido(q.x, q.z * 2 + q.y, 5))),
    pintar(tubo(fio, 0.075, 110, 5), "#4fe0b4", [0, 0, 0.3, 0]),
  ]);
};

/** Cogumelo que é almofada de alfinete: gomos de veludo e botões. */
export const cogumelo = (): BufferGeometry => {
  const m = MEDIDAS.cogumelo;
  const h = m.altura;
  const gomos = 10;
  const chapeu = torno(
    [
      [0.02, h * 1.02],
      [0.5, h * 1.0],
      [1.15, h * 0.99],
      [1.8, h * 0.945],
      [2.3, h * 0.86],
      [2.58, h * 0.74],
      [2.5, h * 0.66],
      [2.2, h * 0.65],
    ],
    40,
  );
  const p = chapeu.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getZ(i));
    const a = Math.atan2(p.getX(i), p.getZ(i));
    const vinco = Math.abs(Math.sin(a * gomos * 0.5)) ** 0.5;
    const e = 1 + (vinco - 0.75) * 0.1 * Math.min(1, r);
    p.setXYZ(i, p.getX(i) * e, p.getY(i) - (1 - vinco) * 0.16 * Math.min(1, r), p.getZ(i) * e);
  }
  chapeu.computeVertexNormals();
  const partes = [
    pintar(chapeu, TINTA, [0.06, 0, 0, 0.25]),
    // Lâminas por baixo: é delas que sai a luz.
    pintar(
      torno([[2.3, h * 0.655], [1.5, h * 0.72], [0.5, h * 0.76]], 64),
      (q) => c.set("#7ff5d4").multiplyScalar(Math.round((Math.atan2(q.x, q.z) / Math.PI) * 32) % 2 ? 1 : 0.18),
      [0, 0, 0.16, 0],
    ),
    pintar(
      torno([[0.72, -0.4], [0.58, 0.2], [0.44, h * 0.4], [0.5, h * 0.72]], 12),
      manchada("#e8d8c0", 0.2),
      [0, 0, 0, 0.3],
    ),
    pintar(mover(new CylinderGeometry(0.34, 0.38, 0.12, 14), [0, h * 1.03, 0]), "#f2e3c2", MADEIRA),
  ];
  const r = sorteio(12);
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5 * r()) / 6) * Math.PI * 2;
    const d = 1.3 + 0.35 * r();
    partes.push(
      pintar(
        mover(new SphereGeometry(0.2 + 0.1 * r(), 10, 6), [Math.sin(a) * d, h * 0.985 - (d - 1.15) * 0.1, Math.cos(a) * d], [0, 0, 0], [1, 0.4, 1]),
        "#fff0c8",
        [0.2, 0, 0.1, 0],
      ),
    );
  }
  return juntar(partes);
};

/** A gaveta onde o Vô guardou a linha. */
export const gaveta = (): BufferGeometry => {
  const madeira = (q: Vector3): Color =>
    c.set("#8a5a3a").multiplyScalar(0.86 + 0.16 * Math.sin(q.y * 9 + q.x * 0.7 + 2.5 * ruido(q.x * 0.4, q.y * 2 + q.z, 4)));
  const caixa = (l: number, a: number, p: number, x: number, y: number, z: number, nx = 6, ny = 2) =>
    pintar(mover(new BoxGeometry(l, a, p, nx, ny, 1), [x, y, z]), madeira, MADEIRA);
  const partes = [
    caixa(10, 0.5, 8, 0, 0.3, 0),
    caixa(0.55, 2.6, 8, -5.1, 1.5, 0),
    caixa(0.55, 2.6, 8, 5.1, 1.5, 0),
    caixa(10.8, 2.6, 0.5, 0, 1.5, 4),
    // Frente com moldura e puxador de latão.
    caixa(11, 3.9, 0.6, 0, 1.75, -4.3, 40, 26),
    caixa(10.3, 0.26, 0.3, 0, 3.36, -4.7),
    caixa(10.3, 0.26, 0.3, 0, 0.16, -4.7),
    caixa(0.26, 3.4, 0.3, -5.05, 1.76, -4.7),
    caixa(0.26, 3.4, 0.3, 5.05, 1.76, -4.7),
    pintar(mover(torno([[0, 0.14], [0.75, 0.12], [1.05, 0.04], [1.1, -0.1]], 28), [0, 1.8, -4.6], [-Math.PI / 2, 0, 0]), "#e0b060", METAL),
    pintar(mover(new CylinderGeometry(0.4, 0.6, 0.7, 20), [0, 1.8, -4.9], [Math.PI / 2, 0, 0]), "#e0b060", METAL),
    pintar(mover(new SphereGeometry(0.75, 22, 16), [0, 1.8, -5.6]), "#e0b060", METAL),
    // Forro de papel florido.
    pintar(mover(new BoxGeometry(9.6, 0.06, 7.6), [0, 0.6, 0]), "#e9d9c0"),
  ];
  // Flores entalhadas na frente, uma de cada lado do puxador.
  for (const x of [-3, 3]) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      partes.push(
        pintar(mover(new SphereGeometry(0.52, 12, 8), [x + Math.cos(a) * 0.62, 1.78 + Math.sin(a) * 0.62, -4.6], [0, 0, a], [1, 0.46, 0.34]), "#b07a4c", MADEIRA),
      );
    }
    partes.push(pintar(mover(new SphereGeometry(0.3, 14, 10), [x, 1.78, -4.68], [0, 0, 0], [1, 1, 0.5]), "#e0b060", METAL));
    for (const s of [-1, 1]) {
      partes.push(
        pintar(mover(new SphereGeometry(0.62, 12, 8), [x + s * 1.35, 1.78 - 0.55, -4.6], [0, 0, s * 0.5], [1, 0.3, 0.24]), "#a06c42", MADEIRA),
        pintar(mover(new SphereGeometry(0.62, 12, 8), [x + s * 1.35, 1.78 + 0.55, -4.6], [0, 0, -s * 0.5], [1, 0.3, 0.24]), "#a06c42", MADEIRA),
      );
    }
  }
  const r = sorteio(33);
  for (let i = 0; i < 26; i++) {
    const x = -4.4 + 8.8 * r();
    const z = -3.4 + 6.8 * r();
    partes.push(pintar(mover(new CylinderGeometry(0.16, 0.16, 0.05, 8), [x, 0.65, z]), r() < 0.5 ? "#d98a8f" : "#7fae9a"));
  }
  // Carretéis, botões e o dedal dela.
  const carretel = (x: number, z: number, cor: string, deitado: boolean) => {
    const giro: [number, number, number] = deitado ? [Math.PI / 2, 0, 0.5] : [0, 0, 0];
    const y = deitado ? 1.35 : 0.65;
    const corpo = juntar([
      pintar(torno([[0, 0], [0.75, 0], [0.75, 0.24], [0.45, 0.32]], 20), "#c79a62", MADEIRA),
      pintar(torno([[0.45, 0.32], [0.62, 0.42], [0.62, 1.4], [0.45, 1.5]], 20), cor, [0.1, 0, 0, 0.1]),
      pintar(torno([[0.45, 1.5], [0.75, 1.58], [0.75, 1.82], [0, 1.82]], 20), "#c79a62", MADEIRA),
    ]);
    partes.push(mover(corpo, [x, y, z], giro));
  };
  carretel(-3.6, 2.2, "#3b8ea5", false);
  carretel(3.7, 2.4, "#e9b44c", false);
  carretel(3.4, -1.9, "#7a9a5a", true);
  for (const [x, z, cor] of [[-3.4, -1.6, "#c9566b"], [-2.3, 2.9, "#f2e3c2"], [2.1, 3, "#5fa8b8"]] as const) {
    partes.push(pintar(mover(new TorusGeometry(0.42, 0.13, 8, 22), [x, 0.78, z], [Math.PI / 2, 0, 0]), cor, [0.5, 0, 0, 0]));
    partes.push(pintar(mover(new CylinderGeometry(0.4, 0.4, 0.14, 20), [x, 0.74, z]), cor, [0.5, 0, 0, 0]));
  }
  return juntar(partes);
};
