import { BufferAttribute, BufferGeometry, Mesh } from "three";
import type { Mundo } from "../sim/mundo";
import { pintar } from "./escultura";
import { materialSolido } from "./material";
import { texturaRenda } from "./renda";

/** Corte da crista: recuo, altura e quanto do pano já passou. */
const PERFIL = [
  [1.6, -0.15],
  [0.5, 0.25],
  [-0.9, 0.75],
  [-2.4, 0.85],
  [-3.7, 0.3],
  [-4.5, -0.8],
  [-4.8, -2],
  [-4.6, -3.1],
];

/** A beira das ondas que pararam quebrando: renda de crochê no ar. */
export const criarCristas = (m: Mundo): Mesh | null => {
  const linhas = m.nivel.cristas?.(m);
  if (!linhas) return null;
  const pos: number[] = [];
  const uv: number[] = [];
  const ix: number[] = [];
  const n = PERFIL.length;
  for (const { sentido, pontos } of linhas) {
    pontos.forEach(({ p, forca }, i) => {
      const b = pos.length / 3;
      const k = forca * (0.85 + 0.35 * Math.sin(p.x * 0.11) * Math.sin(p.x * 0.047 + 2));
      const antes = pontos[i - 1];
      PERFIL.forEach(([dz, dy], j) => {
        pos.push(p.x, p.y + dy * k, p.z - dz * k * sentido);
        uv.push(p.x, j / (n - 1));
        if (!antes || (forca < 0.03 && antes.forca < 0.03) || j === n - 1) return;
        const a = b - n + j;
        ix.push(a, b + j, a + 1, b + j, b + j + 1, a + 1);
      });
    });
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("aUv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  pintar(g, "#ffffff", [0.05, 0, 0, 1]);
  const balanca = g.getAttribute("aBalanca") as BufferAttribute;
  for (let i = 0; i < balanca.count; i++) balanca.setX(i, 0.28 * uv[i * 2 + 1] ** 2);
  const malha = new Mesh(
    g,
    materialSolido({
      dupla: true,
      uniforms: { uRenda: { value: texturaRenda() } },
      declaraVertice: "attribute vec2 aUv; varying vec2 vUv;",
      vertice: "vUv = aUv;",
      declara: "varying vec2 vUv; uniform sampler2D uRenda;",
      base: /* glsl */ `
  // Bicos de crochê na ponta, trama fechada perto da onda.
  float bico = 0.86 + 0.14 * abs(sin(vUv.x * 1.1));
  float trama = texture(uRenda, vec2(vUv.x * 0.155, vUv.y * 1.05)).r;
  float falha = texture(uRuido, vec2(vUv.x * 0.021, vUv.y * 0.3)).g;
  float corte = mix(0.02, 0.3, smoothstep(0.1, 0.5, vUv.y)) + smoothstep(0.55, 0.8, falha) * vUv.y;
  if (vUv.y > bico || trama < corte) discard;
  alb = mix(vec3(0.62, 0.9, 0.88), vec3(1.0), smoothstep(0.0, 0.45, vUv.y));`,
    }),
  );
  malha.castShadow = true;
  malha.frustumCulled = false;
  return malha;
};
