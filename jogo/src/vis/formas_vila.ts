import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { MEDIDAS } from "../sim/objetos";
import { pintar } from "./escultura";
import { MADEIRA, METAL, PANO, TINTA, juntar, manchada, mover, tubo } from "./pecas";

const c = new Color();

/** Toldo listrado esticado em quatro lápis: quem cai nele pula. */
export const toldo = (): BufferGeometry => {
  const nx = 24;
  const nz = 8;
  const pano = (linhas: number, ponto: (u: number, v: number) => [number, number, number]): BufferGeometry => {
    const pos: number[] = [];
    const ix: number[] = [];
    for (let j = 0; j <= linhas; j++) {
      for (let i = 0; i <= nx; i++) {
        pos.push(...ponto(i / nx, j / linhas));
        if (i < nx && j < linhas) {
          const a = j * (nx + 1) + i;
          ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  };
  const cru = new Color("#f6ecd6");
  const branco = new Color(TINTA);
  const listra = (p: Vector3): Color => c.copy(Math.floor((p.x + 20.01) / 0.5) % 2 ? cru : branco);
  const funda = (u: number, v: number): number => -0.3 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
  const partes = [
    pintar(pano(nz, (u, v) => [(u - 0.5) * 4.1, 0.12 + funda(u, v), (v - 0.5) * 2.7]), listra, PANO),
  ];
  for (const s of [-1, 1]) {
    partes.push(
      pintar(
        pano(2, (u, v) => [(u - 0.5) * 4.1, 0.12 - v * (0.26 + 0.14 * Math.abs(Math.sin(u * Math.PI * 8))), s * (1.35 + v * 0.05)]),
        listra,
        PANO,
        (p) => 0.05 * (0.12 - p.y),
      ),
    );
  }
  const lapis = ["#e9b44c", "#3b6ea5", "#8fb56a", "#d9776b"];
  [[-2, -1.3], [2, -1.3], [-2, 1.3], [2, 1.3]].forEach(([x, z], i) => {
    partes.push(
      pintar(mover(new CylinderGeometry(0.1, 0.1, 3.4, 6), [x, -1.5, z]), lapis[i], [0.3, 0, 0, 0]),
      pintar(mover(new CylinderGeometry(0.02, 0.1, 0.3, 6), [x, 0.35, z]), "#e3c08e", MADEIRA),
    );
  });
  return juntar(partes);
};

/** Poste de pregador de roupa: duas pernas de madeira e a mola. */
export const poste = (): BufferGeometry => {
  const h = MEDIDAS.poste.altura;
  const pau = manchada("#c79a62", 0.2, 1.4);
  const partes: BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    partes.push(
      pintar(
        tubo(
          [new Vector3(s * 0.3, -1, 0), new Vector3(s * 0.14, h * 0.45, 0), new Vector3(s * 0.1, h * 0.8, 0), new Vector3(s * 0.22, h + 0.1, 0)],
          0.11,
          8,
          5,
        ),
        pau,
        MADEIRA,
      ),
    );
  }
  for (let i = 0; i < 3; i++) {
    partes.push(pintar(mover(new TorusGeometry(0.24, 0.035, 4, 10), [0, h * 0.78 + i * 0.08, 0], [Math.PI / 2, 0, 0]), "#c9cdd6", METAL));
  }
  return juntar(partes);
};

/** Varal de bandeirinhas de São João, de ponta a ponta da rua. */
export const bandeirinhas = (): BufferGeometry => {
  const meia = 6.6;
  const corda = (x: number): number => -1.1 * (1 - (x / meia) ** 2);
  const ps = Array.from({ length: 9 }, (_, i) => {
    const x = (i / 4 - 1) * meia;
    return new Vector3(x, corda(x), 0);
  });
  const partes = [pintar(tubo(ps, 0.02, 16, 3), "#efe3cb")];
  const cores = ["#e9b44c", "#d9776b", "#5fa8b8", "#8fb56a", "#f6ecd6", "#b98fc0", "#e4772e", "#3b6ea5"];
  const n = 19;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * 2 * (meia - 0.2);
    const y = corda(x);
    const l = 0.23;
    const a = 0.62;
    const g = new BufferGeometry();
    g.setAttribute(
      "position",
      new BufferAttribute(
        new Float32Array([-l, 0, 0, l, 0, 0, l, -a, 0, 0, -a * 0.66, 0, -l, -a, 0].map((v, k) => v + (k % 3 === 0 ? x : k % 3 === 1 ? y : 0))),
        3,
      ),
    );
    g.setIndex([0, 4, 3, 0, 3, 1, 1, 3, 2]);
    g.computeVertexNormals();
    partes.push(pintar(g, cores[i % cores.length], PANO, (p) => 0.16 * Math.max(0, y - p.y)));
  }
  for (const s of [-1, 1]) {
    partes.push(pintar(mover(new SphereGeometry(0.09, 6, 4), [s * meia, 0, 0]), "#e9b44c", [0.6, 0, 0, 0]));
  }
  return juntar(partes);
};
