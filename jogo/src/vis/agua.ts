import { Mesh, PlaneGeometry, Vector4, type Texture } from "three";
import type { Terreno } from "../sim/terreno";
import { criarMaterial } from "./base";
import type { Tema } from "./temas";

/** Superfície da água parada: espelho sem vento, viva quando ele volta. */
export const criarAgua = (
  t: Terreno,
  tema: Tema,
  alturas: Texture,
): Mesh | null => {
  if (t.agua === null || !tema.agua) return null;
  const g = new PlaneGeometry(4200, 4200);
  g.rotateX(-Math.PI / 2);
  const m = criarMaterial({
    transparent: true,
    uniforms: {
      uAlturas: { value: alturas },
      uArea: { value: new Vector4(t.meiaX, t.meiaZ, t.nx, t.nz) },
      uAgua: { value: t.agua },
      uRaso: { value: tema.agua.raso },
      uFundo: { value: tema.agua.fundo },
      uTurva: { value: tema.agua.turva },
    },
    vertexShader: /* glsl */ `
varying vec3 vPos;
void main() {
  vec4 p = modelMatrix * vec4(position, 1.0);
  vPos = p.xyz;
  gl_Position = projectionMatrix * viewMatrix * p;
}`,
    fragmentShader: /* glsl */ `
uniform sampler2D uAlturas;
uniform vec4 uArea;
uniform vec3 uRaso, uFundo;
uniform float uAgua, uTurva;
varying vec3 vPos;
void main() {
  vec3 V = cameraPosition - vPos;
  float dist = length(V);
  V /= dist;
  vec2 q = vPos.xz;
  vec2 uv = ((q + uArea.xy) / (2.0 * uArea.xy) * (uArea.zw - 1.0) + 0.5) / uArea.zw;
  float funda = uAgua - texture(uAlturas, uv).r;
  if (funda < -0.12) discard;
  vec2 vida = vidaEm(vPos);
  float viva = uVento * vida.x;

  float t = uTempo;
  vec2 a = texture(uRuido, q * 0.045 + t * vec2(0.012, 0.02)).rg - 0.5;
  vec2 b = texture(uRuido, q * 0.16 - t * vec2(0.03, 0.018)).ga - 0.5;
  vec2 c = texture(uRuido, q * 0.52 + t * vec2(0.05, -0.04)).ga - 0.5;
  float longe = 1.0 - smoothstep(20.0, 190.0, dist);
  vec2 onda = (a * 0.05 + b * 0.07 * longe + c * 0.05 * longe) * mix(0.16, 1.0, viva);
  // O pulso do assobio enruga a água.
  float p = pulsoEm(vPos);
  onda += normalize(q - uTie.xz + 0.001) * p * 0.12;
  // Rodinhas em volta de Tiê.
  float r = distance(q, uTie.xz);
  float anel = sin(r * 9.0 - t * 9.0) * exp(-r * 0.75) * step(abs(uTie.y - uAgua), 1.2);
  onda += normalize(q - uTie.xz + 0.001) * anel * 0.09;
  vec3 n = normalize(vec3(onda.x, 1.0, onda.y));

  vec3 R = reflect(-V, n);
  R.y = abs(R.y);
  vec3 refl = espelhoEm(vPos, n, ceuCompleto(normalize(R + vec3(0.0, 0.02, 0.0)), 1.0));
  float f = 0.02 + 0.98 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
  f = min(f, 0.9);
  float sombra = dist < uSombraRaio * 1.6 ? sombraEm(vPos, vec3(0.0, 1.0, 0.0)) : 1.0;

  float d = max(funda, 0.0) / max(V.y, 0.28);
  float opaca = 1.0 - exp(-d * uTurva);
  vec3 corpo = mix(uRaso, uFundo, 1.0 - exp(-funda * 0.42));
  corpo *= uCorSol * 0.34 * mix(0.55, 1.0, sombra) + uCorAmb * 0.55;

  float brilho = pow(max(dot(R, uSol), 0.0), 420.0) * 9.0 + pow(max(dot(R, uSol), 0.0), 60.0) * 0.22;
  // Beirinha clara onde a água encosta na areia.
  float beira = smoothstep(0.10, 0.0, abs(funda - 0.03 - 0.02 * sin(t * 1.3 + a.x * 30.0) * viva));

  float alfa = mix(opaca, 1.0, f);
  vec3 cor = mix(corpo * opaca, refl, f) / max(alfa, 0.001);
  cor += uCorSol * brilho * sombra;
  cor = mix(cor, uCorSol * 0.42 + uCorAmb * 0.4, beira * 0.55);
  alfa = max(alfa, beira * 0.5);
  cor = viver(cor, vPos);
  gl_FragColor = vec4(nevoa(cor, vPos), clamp(alfa, 0.0, 1.0) * smoothstep(-0.12, 0.0, funda));
}`,
  });
  const malha = new Mesh(g, m);
  malha.position.y = t.agua;
  malha.frustumCulled = false;
  malha.renderOrder = 10;
  return malha;
};
