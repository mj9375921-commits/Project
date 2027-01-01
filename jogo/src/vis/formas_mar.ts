import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { limitar, ruido, sorteio } from "../sim/matematica";
import { MEDIDAS } from "../sim/objetos";
import { pintar } from "./escultura";
import { MADEIRA, METAL, PANO, TINTA, juntar, manchada, mover, torno, tubo } from "./pecas";

const c = new Color();

/** Triângulos soltos com a mesma cor dos dois lados. */
const chapa = (v: number[], ix: number[]): BufferGeometry => {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(v), 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
};

/** Jangada cearense: paus roliços, banco, mastro e vela em bico. */
export const jangada = (): BufferGeometry => {
  const p: BufferGeometry[] = [];
  const pau = manchada("#a97a4e", 0.25, 1.6);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.52;
    const comp = 7.4 - Math.abs(i - 2.5) * 0.35;
    const g = new CylinderGeometry(0.25, 0.22, comp, 9, 8);
    g.rotateX(Math.PI / 2);
    const pos = g.getAttribute("position") as BufferAttribute;
    for (let k = 0; k < pos.count; k++) {
      const z = pos.getZ(k);
      // A proa e a popa sobem um pouco.
      pos.setY(k, pos.getY(k) + 0.36 + 0.055 * (Math.abs(z) / 1.4) ** 2);
    }
    g.computeVertexNormals();
    p.push(pintar(mover(g, [x, 0, 0]), pau, MADEIRA));
  }
  for (const z of [-2.3, 0.9, 2.5]) {
    p.push(pintar(mover(new CylinderGeometry(0.07, 0.07, 3, 7), [0, 0.68, z], [0, 0, Math.PI / 2]), "#8a5f3c", MADEIRA));
  }
  // Banco e forquilha.
  p.push(pintar(mover(new BoxGeometry(2.3, 0.09, 0.5), [0, 1.22, -1.7]), manchada("#b98a58"), MADEIRA));
  for (const x of [-0.95, 0.95]) {
    p.push(pintar(mover(new CylinderGeometry(0.05, 0.05, 0.62, 6), [x, 0.92, -1.7]), "#8a5f3c", MADEIRA));
  }
  p.push(pintar(mover(new CylinderGeometry(0.1, 0.12, 0.34, 12), [0.55, 0.78, -2.6]), "#c9a36b", MADEIRA));
  const mastro: Vector3[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    mastro.push(new Vector3(0, 0.5 + 7.2 * t, 0.9 - 0.75 * t * t));
  }
  p.push(pintar(tubo(mastro, 0.085, 20, 8), "#9c7046", MADEIRA));
  // Vela: um lado no mastro, a ponta puxada para trás pela retranca.
  const n = 12;
  const v: number[] = [];
  const ix: number[] = [];
  for (let j = 0; j <= n; j++) {
    const t = j / n;
    const mz = 0.9 - 0.75 * t * t;
    const larg = 4.5 * (1 - t) ** 0.82;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const barriga = Math.sin(u * Math.PI) * 0.55 * (1 - t) ** 0.6;
      v.push(barriga + 0.06, 1.05 + 6.55 * t + u * 0.55 * (1 - t), mz - 0.06 - u * larg);
      if (i < n && j < n) {
        const a = j * (n + 1) + i;
        ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
      }
    }
  }
  const cru = new Color("#f5ecd8");
  const branco = new Color(TINTA);
  const vela = pintar(
    chapa(v, ix),
    (q) => (q.y > 2.5 && q.y < 3.7 ? branco : cru),
    PANO,
    (q) => 0.12 * limitar((0.7 - q.z) / 3, 0, 1),
  );
  p.push(vela);
  p.push(
    pintar(tubo([new Vector3(0.05, 1.02, 0.85), new Vector3(0.1, 1.3, -1.4), new Vector3(0, 1.62, -3.75)], 0.05, 10, 6), "#9c7046", MADEIRA),
    pintar(tubo([new Vector3(0, 1.6, -3.7), new Vector3(0.1, 1, -3.3), new Vector3(0.3, 0.7, -3)], 0.018, 8, 4), "#e9dcc0"),
  );
  return juntar(p);
};

/** Casa de palafita: pernas finas, tábuas pintadas e palha em cima. */
export const palafita = (): BufferGeometry => {
  const p: BufferGeometry[] = [];
  const r = sorteio(61);
  const velha = manchada("#8c6b50", 0.3, 1.4);
  for (const x of [-3.6, 0, 3.6]) {
    for (const z of [-3.6, 0, 3.6]) {
      const torta = (r() - 0.5) * 0.05;
      p.push(pintar(mover(new CylinderGeometry(0.15, 0.2, 9, 8), [x, 0.4, z], [torta, 0, -torta]), velha, MADEIRA));
    }
  }
  for (const s of [-1, 1]) {
    p.push(
      pintar(mover(new CylinderGeometry(0.07, 0.07, 8.3, 6), [0, 2.9, s * 3.6], [0, 0, Math.PI / 2 + s * 0.42]), velha, MADEIRA),
      pintar(mover(new CylinderGeometry(0.07, 0.07, 8.3, 6), [s * 3.6, 2.9, 0], [Math.PI / 2 + s * 0.42, 0, 0]), velha, MADEIRA),
    );
  }
  for (let i = 0; i < 20; i++) {
    const z = -3.9 + (i / 19) * 7.8;
    const tom = 0.86 + 0.28 * r();
    p.push(pintar(mover(new BoxGeometry(8 + r() * 0.25, 0.1, 0.36), [0, 5.05, z]), () => c.set("#a88462").multiplyScalar(tom), MADEIRA));
  }
  p.push(pintar(mover(new BoxGeometry(7.9, 0.2, 7.8), [0, 4.86, 0]), "#6f553f", MADEIRA));
  // Paredes de tábua em pé, cada uma com um tom.
  const branco = new Color(TINTA);
  const tabua = (x: number, z: number, giro: number, alt: number, y0: number): void => {
    p.push(
      pintar(mover(new BoxGeometry(0.42, alt, 0.08), [x, y0 + alt / 2, z], [0, giro, 0]), () => branco, MADEIRA),
    );
  };
  const base = 5.1;
  const alto = 2.75;
  for (let i = 0; i < 12; i++) {
    const x = -2.38 + i * 0.433;
    tabua(x, -3.3, 0, alto, base);
    if (i < 5 || i > 7) tabua(x, 0.6, 0, alto, base);
    else tabua(x, 0.6, 0, 0.6, base + 2.15);
  }
  for (let i = 0; i < 9; i++) {
    const z = -3.1 + i * 0.433;
    for (const s of [-1, 1]) {
      const janela = i >= 3 && i <= 5;
      if (!janela) tabua(s * 2.6, z, Math.PI / 2, alto, base);
      else {
        tabua(s * 2.6, z, Math.PI / 2, 0.95, base);
        tabua(s * 2.6, z, Math.PI / 2, 0.6, base + 2.15);
      }
    }
  }
  // Interior com uma luz morna.
  p.push(
    pintar(mover(new BoxGeometry(4.9, 2.6, 3.6), [0, base + 1.32, -1.35]), "#5b3b2c"),
    pintar(mover(new SphereGeometry(0.16, 10, 8), [0, 7.2, 0.85]), "#ffd08a", [0, 0, 0.75, 0]),
  );
  for (const s of [-1, 1]) {
    p.push(pintar(mover(new BoxGeometry(0.02, 1.15, 1.25), [s * 2.56, base + 1.55, -1.37]), "#ffc27a", [0, 0, 0.16, 0]));
    for (const k of [-1, 1]) {
      p.push(pintar(mover(new BoxGeometry(0.05, 1.2, 0.62), [s * 2.95, base + 1.55, -1.37 + k * 0.95], [0, s * k * 0.9, 0]), "#f4ead2", MADEIRA));
    }
  }
  // Telhado de palha em camadas, com franja.
  const cumeeira = base + alto + 1.55;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const v: number[] = [];
      const ix: number[] = [];
      const n = 34;
      const t0 = k / 4;
      const t1 = (k + 1.25) / 4;
      for (let i = 0; i <= n; i++) {
        const x = -3.5 + (i / n) * 7;
        const franja = 0.16 * r() + (i % 2) * 0.1;
        const y = (t: number): number => cumeeira - 2.25 * t + 0.1 * Math.sin(x * 2 + k);
        const z = (t: number): number => -1.35 + s * (0.02 + 3.2 * t);
        v.push(x, y(t0) + 0.05, z(t0), x, y(t1) + 0.14 - franja * 0.5, z(t1) + s * franja * 0.7);
        if (i < n) {
          const a = i * 2;
          if (s > 0) ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
          else ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
      }
      p.push(
        pintar(
          chapa(v, ix),
          (q) => c.set("#c9a25e").multiplyScalar(0.72 + 0.3 * ((q.y * 9 + q.x * 13) % 1) ** 2 + 0.12 * k),
          [0.05, 0, 0, 0.35],
          0.03,
        ),
      );
    }
    // Oitão.
    p.push(pintar(chapa([s * 2.6, base + alto, -3.35, s * 2.6, base + alto, 0.65, s * 2.6, cumeeira - 0.1, -1.35], s > 0 ? [0, 2, 1] : [0, 1, 2]), () => branco, MADEIRA));
  }
  p.push(pintar(mover(new CylinderGeometry(0.2, 0.2, 7.2, 8), [0, cumeeira + 0.02, -1.35], [0, 0, Math.PI / 2]), "#a5834a"));
  // Rede de dormir no alpendre e corrimão.
  const rede: Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    rede.push(new Vector3(-3.3 + 2.9 * t, 6.9 - 1.1 * Math.sin(t * Math.PI), 2.6));
  }
  const v: number[] = [];
  const ix: number[] = [];
  rede.forEach((q, i) => {
    const l = 0.12 + 0.5 * Math.sin((i / 10) * Math.PI);
    for (let k = 0; k <= 4; k++) {
      const u = k / 2 - 1;
      v.push(q.x, q.y + 0.3 * u * u * l, q.z + u * l);
      if (i < 10 && k < 4) {
        const a = i * 5 + k;
        ix.push(a, a + 1, a + 5, a + 1, a + 6, a + 5);
      }
    }
  });
  p.push(pintar(chapa(v, ix), (q) => c.set(Math.sin(q.z * 26) > 0 ? "#f4ead2" : "#e9b44c"), PANO, 0.04));
  for (const [x, z] of [[-3.6, 3.7], [-3.6, 1.1], [3.6, 3.7], [3.6, 1.1], [0, 3.7], [1.8, 3.7]]) {
    p.push(pintar(mover(new CylinderGeometry(0.06, 0.06, x < -3 ? 2.2 : 1.05, 6), [x, x < -3 ? 6.2 : 5.6, z]), velha, MADEIRA));
  }
  p.push(
    pintar(mover(new CylinderGeometry(0.05, 0.05, 3.7, 6), [1.8, 6.1, 3.7], [0, 0, Math.PI / 2]), velha, MADEIRA),
    pintar(mover(new CylinderGeometry(0.05, 0.05, 2.6, 6), [3.6, 6.1, 2.4], [Math.PI / 2, 0, 0]), velha, MADEIRA),
  );
  // Escada até a água.
  for (const x of [-2.5, -1.7]) {
    p.push(pintar(mover(new CylinderGeometry(0.05, 0.05, 6.4, 6), [x, 2.1, 4.35], [-0.12, 0, 0]), velha, MADEIRA));
  }
  for (let i = 0; i < 11; i++) {
    p.push(pintar(mover(new CylinderGeometry(0.035, 0.035, 0.85, 5), [-2.1, -0.6 + i * 0.52, 4.68 - i * 0.063], [0, 0, Math.PI / 2]), velha, MADEIRA));
  }
  return juntar(p);
};

/** Farol feito de carretéis empilhados, com um dedal por telhado. */
export const farol = (): BufferGeometry => {
  const m = MEDIDAS.farol;
  const p: BufferGeometry[] = [];
  const madeira = (q: Vector3): Color =>
    c.set("#c79a62").multiplyScalar(0.9 + 0.12 * Math.sin(Math.hypot(q.x, q.z) * 5 + ruido(q.x, q.z, 2) * 3));
  const disco = (y: number, raio: number, a: number): void => {
    p.push(
      pintar(
        torno([[0, y], [raio - 0.3, y], [raio, y + 0.3], [raio, y + a - 0.3], [raio - 0.3, y + a], [0, y + a]], 48),
        madeira,
        MADEIRA,
      ),
    );
  };
  const fio = (y0: number, y1: number, r0: number, r1: number, cor: string): void => {
    const perfil: [number, number][] = [];
    const voltas = Math.round((y1 - y0) / 0.42);
    for (let i = 0; i <= voltas * 3; i++) {
      const t = i / (voltas * 3);
      perfil.push([r0 + (r1 - r0) * t + 0.16 * Math.abs(Math.sin(t * voltas * Math.PI)), y0 + (y1 - y0) * t]);
    }
    p.push(pintar(torno(perfil, 32), cor, [0.1, 0, 0, 0.12]));
  };
  // Base de pedra e três carretéis, cada um mais fino.
  disco(-2, m.raio, 6);
  const alma = m.raio * 0.56;
  fio(4, 20, alma, alma * 0.94, "#f6efe0");
  disco(20, alma * 1.24, 1.5);
  fio(21.5, 37, alma * 0.94, alma * 0.88, "#1f6f78");
  disco(37, alma * 1.2, 1.5);
  fio(38.5, m.altura - 3, alma * 0.88, alma * 0.8, "#f6efe0");
  disco(m.altura - 3, m.raio * 0.94, 1.4);
  // Porta e janelinhas.
  p.push(pintar(mover(new BoxGeometry(2, 3.4, 0.4), [0, 5.7, alma + 0.12]), "#4d86a8", MADEIRA));
  for (const [y, a] of [[14, 0.5], [30, 2.4], [45, 4.2]]) {
    p.push(
      pintar(mover(new CylinderGeometry(0.75, 0.75, 0.5, 16), [Math.sin(a) * alma, y, Math.cos(a) * alma], [Math.PI / 2, 0, -a]), "#ffcf86", [0.2, 0, 0.12, 0]),
      pintar(mover(new TorusGeometry(0.8, 0.14, 8, 20), [Math.sin(a) * (alma + 0.24), y, Math.cos(a) * (alma + 0.24)], [0, a, 0]), "#c79a62", MADEIRA),
    );
  }
  // Sala da luz: alfinetes seguram o dedal.
  const topo = m.altura - 1.6;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    p.push(
      pintar(mover(new CylinderGeometry(0.13, 0.13, 7.6, 7), [Math.cos(a) * 4.3, topo + 3.6, Math.sin(a) * 4.3]), "#d5d9e0", METAL),
      pintar(mover(new CylinderGeometry(0.07, 0.07, 1.4, 6), [Math.cos(a) * 7.9, topo + 0.6, Math.sin(a) * 7.9]), "#d5d9e0", METAL),
      pintar(mover(new SphereGeometry(0.3, 10, 8), [Math.cos(a) * 7.9, topo + 1.4, Math.sin(a) * 7.9]), "#f2c230", [1, 0, 0, 0.2]),
    );
  }
  p.push(
    pintar(mover(new TorusGeometry(7.9, 0.07, 6, 48), [0, topo + 1.2, 0], [Math.PI / 2, 0, 0]), "#d5d9e0", METAL),
    pintar(mover(new CylinderGeometry(1.1, 1.5, 2, 20), [0, topo + 1, 0]), "#8a6242", MADEIRA),
  );
  const cupula: [number, number][] = [[5.2, 0], [5.3, 0.25], [5.1, 0.5]];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    cupula.push([4.95 * Math.cos(a) ** 0.8, 0.5 + 4.3 * Math.sin(a)]);
  }
  p.push(
    pintar(
      mover(torno(cupula, 40), [0, topo + 7.2, 0]),
      (q) => c.set("#cfd2d8").multiplyScalar(0.84 + 0.16 * Math.sign(Math.sin(q.y * 9) * Math.sin(Math.atan2(q.x, q.z) * 22))),
      [0.5, 0.85, 0, 0],
    ),
    pintar(mover(new CylinderGeometry(0.1, 0.14, 4, 8), [0, topo + 13.6, 0]), "#d5d9e0", METAL),
    pintar(mover(new ConeGeometry(0.9, 1.6, 4), [0.9, topo + 14.8, 0], [0, 0, -Math.PI / 2]), "#e9b44c", PANO, 0.05),
  );
  return juntar(p);
};

/** Pedra gasta pelo mar, com faces largas. */
export const pedra = (): BufferGeometry => {
  const g = new IcosahedronGeometry(1, 3);
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  const m = mergeVertices(g);
  const pos = m.getAttribute("position") as BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const k = 0.92 + 0.3 * ruido(x * 1.4 + 3, z * 1.4 + y * 1.1, 5) + 0.1 * ruido(x * 4, z * 4 + y * 3, 6);
    pos.setXYZ(i, x * k * 1.05, y * k * (y < 0 ? 0.7 : 0.86), z * k);
  }
  m.computeVertexNormals();
  return juntar([pintar(m, TINTA, [0.25, 0, 0, 0])]);
};
