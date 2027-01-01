import {
  AdditiveBlending,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  PlaneGeometry,
  Vector3,
  type ShaderMaterial,
} from "three";
import { amortecer } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { MEDIDAS } from "../sim/objetos";
import { U, criarMaterial } from "./base";

/** Halo redondo que sempre encara a câmera. */
export const criarHalo = (cor: Color, tamanho: number): Mesh => {
  const malha = new Mesh(
    new PlaneGeometry(2, 2),
    criarMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uCor: { value: cor }, uForca: { value: 0 }, uTam: { value: tamanho } },
      vertexShader: /* glsl */ `
uniform float uTam;
varying vec2 vQ;
void main() {
  vQ = position.xy;
  vec4 c = viewMatrix * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  c.xy += position.xy * uTam;
  c.xyz *= 1.0 - min(0.35, uTam * 0.4 / max(-c.z, 0.01));
  gl_Position = projectionMatrix * c;
}`,
      fragmentShader: /* glsl */ `
uniform vec3 uCor;
uniform float uForca;
varying vec2 vQ;
void main() {
  float d = length(vQ);
  float a = exp(-d * d * 26.0) * 2.2 + exp(-d * 5.5) * 0.5;
  gl_FragColor = vec4(uCor * a * uForca * smoothstep(1.0, 0.75, d), 1.0);
}`,
    }),
  );
  malha.frustumCulled = false;
  malha.renderOrder = 24;
  return malha;
};

/** A lâmpada do farol e os dois fachos que varrem o mar. */
export class FarolVisual {
  readonly grupo = new Group();
  private readonly halo: Mesh;
  private readonly fachos: Mesh;
  private aceso = 0;
  private readonly luz = new Vector3();

  constructor(m: Mundo) {
    const o = m.objetos.find((k) => k.tipo === "farol");
    const cor = new Color("#ffdf9a");
    this.halo = criarHalo(cor, 26);
    const g = new CylinderGeometry(10, 0.9, 260, 28, 1, true);
    g.rotateX(Math.PI / 2);
    g.translate(0, 0, 131);
    const g2 = g.clone().rotateY(Math.PI);
    this.fachos = new Mesh(
      g,
      criarMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: AdditiveBlending,
        uniforms: { uCor: { value: cor }, uForca: { value: 0 } },
        vertexShader: /* glsl */ `
varying vec3 vPos, vNor;
varying float vZ;
void main() {
  vZ = abs(position.z) / 260.0;
  vPos = (modelMatrix * vec4(position, 1.0)).xyz;
  vNor = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}`,
        fragmentShader: /* glsl */ `
uniform vec3 uCor;
uniform float uForca;
varying vec3 vPos, vNor;
varying float vZ;
void main() {
  vec3 V = normalize(cameraPosition - vPos);
  float beira = pow(abs(dot(normalize(vNor), V)), 1.6);
  float po = 0.65 + 0.7 * texture(uRuido, vPos.xz * 0.012 + uTempo * 0.01).r;
  gl_FragColor = vec4(uCor * beira * po * pow(1.0 - vZ, 1.8) * uForca * 0.5, 1.0);
}`,
      }),
    );
    const outro = new Mesh(g2, this.fachos.material);
    this.fachos.add(outro);
    this.fachos.frustumCulled = outro.frustumCulled = false;
    this.fachos.renderOrder = outro.renderOrder = 20;
    this.grupo.add(this.halo, this.fachos);
    this.grupo.visible = false;
    if (!o) return;
    this.luz.copy(o.pos).setY(o.pos.y + MEDIDAS.farol.altura + 2.4);
    this.halo.position.copy(this.luz);
    this.fachos.position.copy(this.luz);
  }

  quadro(dt: number, m: Mundo): void {
    this.aceso = amortecer(this.aceso, m.sinais.farol ?? 0, 1.1, dt);
    this.grupo.visible = this.aceso > 0.01;
    if (!this.grupo.visible) return;
    this.fachos.rotation.y = m.tempo * 0.5;
    (this.halo.material as ShaderMaterial).uniforms.uForca.value = this.aceso * 2.4;
    (this.fachos.material as ShaderMaterial).uniforms.uForca.value = this.aceso;
    U.uLuzPos.value[0].set(this.luz.x, this.luz.y, this.luz.z, 90);
    U.uLuzCor.value[0].set("#ffcf86").multiplyScalar(14 * this.aceso);
  }
}
