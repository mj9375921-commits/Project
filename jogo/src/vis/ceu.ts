import {
  BufferAttribute,
  BufferGeometry,
  LessEqualDepth,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  NoColorSpace,
  RepeatWrapping,
  TextureLoader,
  type Texture,
} from "three";
import { U, criarMaterial } from "./base";
import type { Tema } from "./temas";

/** Um triângulo que cobre a tela inteira. */
export const triangulo = (): BufferGeometry => {
  const g = new BufferGeometry();
  g.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
  );
  return g;
};

export const carregarNuvens = async (nome: string): Promise<Texture> => {
  const t = await new TextureLoader().loadAsync(
    `${import.meta.env.BASE_URL}ceu/${nome}.webp`,
  );
  t.colorSpace = NoColorSpace;
  t.wrapS = RepeatWrapping;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  return t;
};

export const criarCeu = (tema: Tema): Mesh => {
  const m = criarMaterial({
    defines: tema.estrelas > 0 || tema.depois ? { ESTRELAS: 1 } : {},
    uniforms: {
      uDisco: U.uDisco,
      uTamanhoDisco: { value: tema.tamanhoDisco },
      uEstrelas: U.uEstrelas,
    },
    vertexShader: /* glsl */ `
varying vec3 vDir;
void main() {
  mat4 inv = inverse(projectionMatrix * mat4(mat3(viewMatrix)));
  vec4 p = inv * vec4(position.xy, 1.0, 1.0);
  vDir = p.xyz / p.w;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform vec3 uDisco;
uniform float uTamanhoDisco, uEstrelas;
varying vec3 vDir;

#ifdef ESTRELAS
float acaso(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
vec3 estrelas(vec3 d) {
  vec3 s = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float esc = i == 0 ? 92.0 : 170.0;
    vec3 p = d * esc;
    vec3 c = floor(p);
    float h = acaso(c + float(i) * 57.0);
    if (h > 0.968) {
      vec3 o = vec3(acaso(c + 11.0), acaso(c + 23.0), acaso(c + 37.0)) * 0.6 + 0.2;
      float r = length(p - c - o);
      float g = acaso(c + 5.0);
      float pisca = 0.75 + 0.25 * sin(uTempo * (1.5 + g * 3.0) + h * 900.0);
      float b = pow(g, 4.0) * 5.0 + 0.35;
      s += mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.86, 0.68), acaso(c + 3.0)) * b * pisca
        * smoothstep(0.17, 0.0, r);
    }
  }
  // Via Láctea: uma faixa torta feita das mesmas manchas do resto do jogo.
  // Ela sobe do horizonte para onde a história anda, que é -z.
  vec3 polo = normalize(vec3(0.88, 0.4, 0.16));
  float f = dot(d, polo);
  vec2 uv = vec2(atan(dot(d, normalize(cross(polo, vec3(0.0, 1.0, 0.0)))), d.y) * 0.32, f * 0.55);
  float m = textureLod(uRuido, uv, 0.0).r;
  float g = textureLod(uRuido, uv * 3.1 + 0.3, 0.0).g;
  float e = textureLod(uRuido, uv * 1.7 + 0.61, 0.0).r;
  float faixa = exp(-f * f * 17.0);
  float nucleo = exp(-f * f * 70.0);
  float po = smoothstep(0.42, 0.72, e * 0.7 + g * 0.3) * nucleo;
  vec3 via = mix(vec3(0.16, 0.22, 0.44), vec3(0.75, 0.6, 0.62), nucleo * m) * faixa * (0.25 + 1.1 * m * m + 0.5 * g * g);
  return s + via * (1.0 - po * 0.8) * 0.5;
}
#endif

void main() {
  vec3 d = normalize(vDir);
  vec3 c = ceuCor(d);
#ifdef ESTRELAS
  c += estrelas(d) * uEstrelas * smoothstep(-0.02, 0.25, d.y);
#endif
  float s = dot(d, uSol);
  float borda = (1.0 - uTamanhoDisco) * 0.25;
  c += uDisco * smoothstep(uTamanhoDisco - borda, uTamanhoDisco + borda, s);
  vec4 n = nuvensEm(d, 0.0);
  c = c * (1.0 - n.a) + n.rgb;
  // A cor do céu também espera o vento.
  float l = dot(c, vec3(0.3, 0.55, 0.15));
  c = mix(mix(vec3(l), c, 0.62), c, max(uVento, uVidaBase));
  gl_FragColor = vec4(c, 0.0);
}`,
    depthWrite: false,
    depthFunc: LessEqualDepth,
  });
  const malha = new Mesh(triangulo(), m);
  malha.frustumCulled = false;
  // Depois do que é sólido: só pinta onde sobrou céu.
  malha.renderOrder = 5;
  return malha;
};
