import {
  AdditiveBlending,
  Camera,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NoBlending,
  OrthographicCamera,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type Color,
  type Texture,
  type WebGLRenderer,
} from "three";
import { triangulo } from "./ceu";
import type { Tema } from "./temas";

const VERTICE = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const alvo = (w: number, h: number, samples = 0): WebGLRenderTarget =>
  new WebGLRenderTarget(w, h, {
    type: HalfFloatType,
    format: RGBAFormat,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: samples >= 0,
    samples: Math.max(0, samples),
  });

const passe = (
  fragmento: string,
  uniforms: Record<string, { value: unknown }>,
  soma = false,
): ShaderMaterial =>
  new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: `precision highp float;\nvarying vec2 vUv;\n${fragmento}`,
    uniforms,
    depthTest: false,
    depthWrite: false,
    transparent: soma,
    blending: soma ? AdditiveBlending : NoBlending,
  });

/** Brilho, raios de sol, curva de filme e cor de cada capítulo. */
export class Pos {
  private cena: WebGLRenderTarget;
  private niveis: WebGLRenderTarget[] = [];
  private raios: WebGLRenderTarget;
  private readonly tela = new Scene();
  private readonly olho = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly malha: Mesh;
  private readonly baixa: ShaderMaterial;
  private readonly sobe: ShaderMaterial;
  private readonly feixe: ShaderMaterial;
  private readonly fim: ShaderMaterial;
  private readonly solTela = new Vector3();
  private largura = 0;
  private altura = 0;
  /** 0 a 1: borrão de velocidade nas bordas. */
  velocidade = 0;
  escuro = 0;
  /** A tela se apaga para o branco (1) ou para o preto (0). */
  branco = 0;
  clarao = 0;

  constructor(
    private readonly r: WebGLRenderer,
    amostras: number,
  ) {
    this.cena = alvo(4, 4, amostras);
    this.raios = alvo(4, 4, -1);
    this.baixa = passe(
      /* glsl */ `
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uCorte;
void main() {
  vec3 c = texture2D(uTex, vUv).rgb * 4.0;
  c += texture2D(uTex, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  c += texture2D(uTex, vUv + uTexel * vec2(-1.0, 1.0)).rgb;
  c += texture2D(uTex, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  c += texture2D(uTex, vUv + uTexel * vec2(-1.0, -1.0)).rgb;
  c *= 0.125;
  if (uCorte > 0.0) {
    c = min(c, vec3(24.0));
    float l = max(c.r, max(c.g, c.b));
    c *= smoothstep(uCorte, uCorte + 1.1, l);
  }
  gl_FragColor = vec4(c, 1.0);
}`,
      {
        uTex: { value: null },
        uTexel: { value: new Vector2() },
        uCorte: { value: 0 },
      },
    );
    this.sobe = passe(
      /* glsl */ `
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uPeso;
void main() {
  vec3 c = texture2D(uTex, vUv + uTexel * vec2(-2.0, 0.0)).rgb;
  c += texture2D(uTex, vUv + uTexel * vec2(2.0, 0.0)).rgb;
  c += texture2D(uTex, vUv + uTexel * vec2(0.0, 2.0)).rgb;
  c += texture2D(uTex, vUv + uTexel * vec2(0.0, -2.0)).rgb;
  c += texture2D(uTex, vUv + uTexel * vec2(1.0, 1.0)).rgb * 2.0;
  c += texture2D(uTex, vUv + uTexel * vec2(-1.0, 1.0)).rgb * 2.0;
  c += texture2D(uTex, vUv + uTexel * vec2(1.0, -1.0)).rgb * 2.0;
  c += texture2D(uTex, vUv + uTexel * vec2(-1.0, -1.0)).rgb * 2.0;
  gl_FragColor = vec4(c / 12.0 * uPeso, 1.0);
}`,
      {
        uTex: { value: null },
        uTexel: { value: new Vector2() },
        uPeso: { value: 1 },
      },
      true,
    );
    this.feixe = passe(
      /* glsl */ `
uniform sampler2D uTex;
uniform vec2 uSolTela;
uniform float uForca, uAspecto;
void main() {
  vec2 d = (uSolTela - vUv) / 22.0;
  d *= min(1.0, 0.75 / max(length((uSolTela - vUv) * vec2(uAspecto, 1.0)), 0.001));
  float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec2 p = vUv + d * g;
  vec3 s = vec3(0.0);
  float peso = 1.0;
  for (int i = 0; i < 22; i++) {
    vec4 t = texture2D(uTex, p);
    s += min(t.rgb, vec3(3.0)) * (1.0 - clamp(t.a, 0.0, 1.0)) * peso;
    peso *= 0.955;
    p += d;
  }
  float perto = exp(-2.6 * length((uSolTela - vUv) * vec2(uAspecto, 1.0)));
  gl_FragColor = vec4(s / 14.0 * uForca * (0.15 + 0.85 * perto), 1.0);
}`,
      {
        uTex: { value: null },
        uSolTela: { value: new Vector2() },
        uForca: { value: 0 },
        uAspecto: { value: 1 },
      },
    );
    this.fim = passe(
      /* glsl */ `
uniform sampler2D uCena, uBrilhoTex, uRaiosTex;
uniform float uExposicao, uContraste, uSaturacao, uBrilho, uTempoGrao;
uniform float uVelocidade, uEscuro, uBranco, uClarao, uAspecto;
uniform vec3 uTomSombra, uTomLuz;

// Curva de Uchimura: meio-tom fiel, ombro macio nas luzes.
vec3 filme(vec3 x) {
  const float P = 1.0, a = 1.0, m = 0.22, l = 0.4, c = 1.28, b = 0.0;
  float l0 = ((P - m) * l) / a;
  float S0 = m + l0;
  float S1 = m + a * l0;
  float C2 = (a * P) / (P - S1);
  float CP = -C2 / P;
  vec3 w0 = 1.0 - smoothstep(0.0, m, x);
  vec3 w2 = step(m + l0, x);
  vec3 w1 = 1.0 - w0 - w2;
  vec3 T = m * pow(x / m, vec3(c)) + b;
  vec3 L = m + a * (x - m);
  vec3 S = P - (P - S1) * exp(CP * (x - S0));
  return T * w0 + L * w1 + S * w2;
}

void main() {
  vec2 meio = vUv - 0.5;
  vec3 c = texture2D(uCena, vUv).rgb;
  if (uVelocidade > 0.01) {
    float k = uVelocidade * dot(meio, meio) * 0.16;
    c = c * 0.4;
    c += texture2D(uCena, vUv - meio * k).rgb * 0.25;
    c += texture2D(uCena, vUv - meio * k * 2.0).rgb * 0.2;
    c += texture2D(uCena, vUv - meio * k * 3.0).rgb * 0.15;
  }
  c += texture2D(uBrilhoTex, vUv).rgb * uBrilho;
  c += texture2D(uRaiosTex, vUv).rgb;
  c *= uExposicao;
  vec2 q = meio * vec2(mix(1.0, uAspecto, 0.35), 1.0);
  c *= 1.0 - 0.42 * smoothstep(0.16, 0.95, dot(q, q) * 1.7);
  c += uClarao;

  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = max(mix(vec3(l), c, uSaturacao), 0.0);
  c *= mix(uTomSombra, uTomLuz, smoothstep(0.02, 0.75, l));
  c = 0.18 * pow(c / 0.18, vec3(uContraste));
  c = filme(c);
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  float g = fract(sin(dot(gl_FragCoord.xy + uTempoGrao, vec2(12.9898, 78.233))) * 43758.5453);
  c += (g - 0.5) * (0.018 + 0.012 * (1.0 - min(l, 1.0)));
  gl_FragColor = vec4(mix(c, vec3(1.0, 0.97, 0.92) * uBranco, uEscuro), 1.0);
}`,
      {
        uCena: { value: null },
        uBrilhoTex: { value: null },
        uRaiosTex: { value: null },
        uExposicao: { value: 1 },
        uContraste: { value: 1 },
        uSaturacao: { value: 1 },
        uBrilho: { value: 0.5 },
        uTempoGrao: { value: 0 },
        uVelocidade: { value: 0 },
        uEscuro: { value: 0 },
        uBranco: { value: 0 },
        uClarao: { value: 0 },
        uAspecto: { value: 1 },
        uTomSombra: { value: null },
        uTomLuz: { value: null },
      },
    );
    this.malha = new Mesh(triangulo(), this.fim);
    this.malha.frustumCulled = false;
    this.tela.add(this.malha);
  }

  tamanho(w: number, h: number): void {
    if (w === this.largura && h === this.altura) return;
    this.largura = w;
    this.altura = h;
    this.cena.setSize(w, h);
    for (const n of this.niveis) n.dispose();
    this.niveis = [];
    let a = w;
    let b = h;
    for (let i = 0; i < 6 && Math.min(a, b) > 12; i++) {
      a = Math.max(1, a >> 1);
      b = Math.max(1, b >> 1);
      this.niveis.push(alvo(a, b, -1));
    }
    this.raios.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
  }

  private rodar(m: ShaderMaterial, destino: WebGLRenderTarget | null): void {
    this.malha.material = m;
    this.r.setRenderTarget(destino);
    this.r.render(this.tela, this.olho);
  }

  private texel(m: ShaderMaterial, t: WebGLRenderTarget): void {
    m.uniforms.uTex.value = t.texture;
    (m.uniforms.uTexel.value as Vector2).set(1 / t.width, 1 / t.height);
  }

  render(mundo: Scene, camera: Camera, tema: Tema, sol: Vector3, tempo: number): void {
    const r = this.r;
    r.autoClear = false;
    r.setRenderTarget(this.cena);
    r.clear(true, true, false);
    r.render(mundo, camera);

    // Brilho: desce apagando, sobe somando.
    let origem = this.cena;
    this.niveis.forEach((n, i) => {
      this.texel(this.baixa, origem);
      this.baixa.uniforms.uCorte.value = i === 0 ? 0.85 : 0;
      this.rodar(this.baixa, n);
      origem = n;
    });
    for (let i = this.niveis.length - 1; i > 0; i--) {
      this.texel(this.sobe, this.niveis[i]);
      this.sobe.uniforms.uPeso.value = 0.85;
      this.rodar(this.sobe, this.niveis[i - 1]);
    }

    // Raios: só com o sol na frente da câmera.
    const p = this.solTela.copy(camera.position).addScaledVector(sol, 900).project(camera);
    const naFrente = p.z < 1 ? Math.max(0, 1 - Math.max(0, Math.hypot(p.x, p.y) - 0.9) / 0.9) : 0;
    const f = this.feixe.uniforms;
    f.uForca.value = tema.raios * naFrente;
    if (f.uForca.value > 0.002) {
      f.uTex.value = this.cena.texture;
      (f.uSolTela.value as Vector2).set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5);
      f.uAspecto.value = this.largura / this.altura;
      this.rodar(this.feixe, this.raios);
    } else {
      r.setRenderTarget(this.raios);
      r.setClearColor(0x000000, 0);
      r.clear(true, false, false);
    }

    const u = this.fim.uniforms;
    u.uCena.value = this.cena.texture as Texture;
    u.uBrilhoTex.value = this.niveis[0]?.texture;
    u.uRaiosTex.value = this.raios.texture;
    u.uExposicao.value = tema.exposicao;
    u.uContraste.value = tema.contraste;
    u.uSaturacao.value = tema.saturacao;
    u.uBrilho.value = tema.brilho / Math.max(1, this.niveis.length);
    u.uTempoGrao.value = (tempo * 60) % 97;
    u.uVelocidade.value = this.velocidade;
    u.uEscuro.value = this.escuro;
    u.uBranco.value = this.branco;
    u.uClarao.value = this.clarao;
    u.uAspecto.value = this.largura / this.altura;
    u.uTomSombra.value = tema.tomSombra as Color;
    u.uTomLuz.value = tema.tomLuz as Color;
    this.rodar(this.fim, null);
  }

  liberar(): void {
    this.cena.dispose();
    this.raios.dispose();
    for (const n of this.niveis) n.dispose();
    for (const m of [this.baixa, this.sobe, this.feixe, this.fim]) m.dispose();
    this.malha.geometry.dispose();
  }
}
