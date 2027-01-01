import {
  Color,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  RepeatWrapping,
  RGBAFormat,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector3,
  Vector4,
  type IUniform,
  type ShaderMaterialParameters,
} from "three";
import { sorteio } from "../sim/matematica";
import { VIDAS } from "../sim/mundo";

/**
 * Uniformes que o mundo inteiro divide. Os materiais guardam a referência, não
 * uma cópia: mudar aqui muda tudo.
 */
export const U = {
  uTempo: { value: 0 },
  uSol: { value: new Vector3(0, 1, 0) },
  uCorSol: { value: new Color(1, 1, 1) },
  uCorAmb: { value: new Color(0.4, 0.5, 0.7) },
  uCorChao: { value: new Color(0.3, 0.25, 0.2) },
  uCeuAlto: { value: new Color() },
  uCeuMeio: { value: new Color() },
  uCeuBaixo: { value: new Color() },
  uCorHalo: { value: new Color() },
  uNuvemLuz: { value: new Color() },
  uNuvemSombra: { value: new Color() },
  uDisco: { value: new Color() },
  uEstrelas: { value: 0 },
  uNuvens: { value: null as Texture | null },
  /** Azimute do sol no mundo, somado ao giro lento das nuvens. */
  uCeuGiro: { value: 0 },
  /** x densidade, y altura onde rareia, z base, w máximo. */
  uNevoa: { value: new Vector4(0.0016, 60, 0, 1) },
  /** Esferas de vida: centro e raio. */
  uVidas: { value: Array.from({ length: VIDAS }, () => new Vector4(0, 0, 0, -1)) },
  uVidaAnel: { value: new Float32Array(VIDAS) },
  uVidaBase: { value: 1 },
  uCorMorta: { value: new Color(1, 1, 1) },
  /** x: cor que sobra onde não há vento. y: 1 se Tiê nunca perde a dela. */
  uResto: { value: new Vector2(0.45, 0) },
  /** Ondas do assobio: centro e raio. Raio negativo desliga. */
  uPulsos: { value: [0, 1, 2].map(() => new Vector4(0, 0, 0, -1)) },
  uPulsoForca: { value: new Vector3() },
  uCorPulso: { value: new Color(0.5, 0.9, 1) },
  /** Luz que o assobio deixa na mata: centro, raio da frente e força. */
  uAcende: { value: [0, 1, 2].map(() => new Vector4()) },
  uAcendeForca: { value: new Vector3() },
  uVento: { value: 0 },
  uTie: { value: new Vector3() },
  uRuido: { value: null as Texture | null },
  uSombraMapa: { value: null as Texture | null },
  uSombraMatriz: { value: new Matrix4() },
  uSombraRaio: { value: 60 },
  /** Reflexo dos objetos na água parada: altura do espelho e força. */
  uEspelho: { value: null as Texture | null },
  uEspelhoMatriz: { value: new Matrix4() },
  uEspelhoAltura: { value: new Vector2(0, 0) },
  /** Luzes pontuais: posição e alcance. */
  uLuzPos: { value: [0, 1, 2, 3].map(() => new Vector4(0, 0, 0, 0)) },
  uLuzCor: { value: [0, 1, 2, 3].map(() => new Color(0, 0, 0)) },
};

/** Declarações e funções que todo shader do mundo recebe. */
export const COMUM = /* glsl */ `
precision highp float;
precision highp sampler2DShadow;
uniform float uTempo;
uniform vec3 uSol, uCorSol, uCorAmb, uCorChao;
uniform vec3 uCeuAlto, uCeuMeio, uCeuBaixo, uCorHalo, uNuvemLuz, uNuvemSombra;
uniform sampler2D uNuvens, uRuido;
uniform float uCeuGiro;
uniform vec4 uNevoa;
uniform vec4 uVidas[${VIDAS}];
uniform float uVidaAnel[${VIDAS}];
uniform float uVidaBase;
uniform vec3 uCorMorta;
uniform vec2 uResto;
uniform vec4 uPulsos[3];
uniform vec3 uPulsoForca, uCorPulso;
uniform vec4 uAcende[3];
uniform vec3 uAcendeForca;
uniform float uVento;
uniform vec3 uTie;

/** 0 sem vento, 1 vivo. Em y, o clarão da frente que avança. */
vec2 vidaEm(vec3 p) {
  float v = uVidaBase;
  float anel = 0.0;
  for (int i = 0; i < ${VIDAS}; i++) {
    float r = uVidas[i].w;
    if (r <= 0.0) continue;
    float d = distance(p, uVidas[i].xyz);
    v = max(v, 1.0 - smoothstep(r * 0.82 - 3.0, r, d));
    float x = (d - r * 0.94) / (2.0 + r * 0.035);
    anel += uVidaAnel[i] * exp(-x * x);
  }
  return vec2(v, anel);
}

/** Na mata: acende um tempo com o assobio e para sempre quando o vento volta. */
float acesoEm(vec3 p) {
  float s = (vidaEm(p).x - uVidaBase) / max(1.0 - uVidaBase, 0.01);
  for (int i = 0; i < 3; i++) {
    float d = distance(p, uAcende[i].xyz);
    s = max(s, uAcendeForca[i] * smoothstep(0.0, 3.0, uAcende[i].w - d));
  }
  // Perto de Tiê sempre sobra um resto de luz.
  return max(s, 0.3 * (1.0 - smoothstep(2.0, 11.0, distance(p, uTie))));
}
`;

export const LUZ = /* glsl */ `
#define PI 3.14159265359
uniform sampler2DShadow uSombraMapa;
uniform mat4 uSombraMatriz;
uniform float uSombraRaio;
uniform vec4 uLuzPos[4];
uniform vec3 uLuzCor[4];
uniform sampler2D uEspelho;
uniform mat4 uEspelhoMatriz;
uniform vec2 uEspelhoAltura;

vec3 ceuCor(vec3 d) {
  float h = max(d.y, 0.0);
  float a = 1.0 - exp(-h * 5.2);
  float b = smoothstep(0.12, 0.95, h);
  vec3 c = mix(uCeuBaixo, uCeuMeio, a);
  c = mix(c, uCeuAlto, b);
  float s = max(dot(d, uSol), 0.0);
  return c + uCorHalo * (0.3 * pow(s, 5.0) + 0.55 * pow(s, 40.0));
}

/** Cor já multiplicada pela opacidade. \`borra\` é o nível do mipmap. */
vec4 nuvensEm(vec3 d, float borra) {
  float az = atan(d.x, d.z) - uCeuGiro;
  float el = asin(clamp(d.y, -1.0, 1.0));
  vec2 uv = vec2(az / (2.0 * PI) + 0.5, (el + 0.104719755) / 1.675516082);
  vec3 t = textureLod(uNuvens, uv, borra).rgb;
  t *= t;
  vec3 c = uNuvemLuz * t.r * 2.0 + uNuvemSombra * t.g;
  // Perto do horizonte a nuvem se perde no ar.
  float ar = exp(-max(d.y, 0.0) * 13.0) * 0.8;
  c = mix(c, ceuCor(d) * t.b, ar);
  return vec4(c, t.b) * smoothstep(-0.02, 0.012, d.y);
}

vec3 ceuCompleto(vec3 d, float borra) {
  vec4 n = nuvensEm(d, borra);
  return ceuCor(d) * (1.0 - n.a) + n.rgb;
}

/** Troca o céu pelo que está de pé na água, só onde ela é plana. */
vec3 espelhoEm(vec3 p, vec3 n, vec3 ceu) {
  float k = uEspelhoAltura.y * (1.0 - smoothstep(0.25, 1.1, abs(p.y - uEspelhoAltura.x)));
  if (k < 0.01) return ceu;
  vec4 e = uEspelhoMatriz * vec4(p.x, uEspelhoAltura.x, p.z, 1.0);
  vec2 uv = e.xy / e.w + n.xz * vec2(0.5, 0.9) * 0.35;
  vec4 c = texture(uEspelho, uv);
  return mix(ceu, c.rgb / max(c.a, 0.001), c.a * k);
}

vec3 nevoa(vec3 cor, vec3 p) {
  vec3 v = p - cameraPosition;
  float d = length(v);
  vec3 dir = v / max(d, 0.001);
  float baixo = exp(-max(p.y - uNevoa.z, 0.0) / uNevoa.y);
  float f = 1.0 - exp(-pow(d * uNevoa.x * mix(0.55, 1.0, baixo), 1.35));
  vec3 longe = ceuCor(normalize(vec3(dir.x, max(dir.y, 0.0) * 0.5 + 0.015, dir.z)));
  return mix(cor, longe, min(f, uNevoa.w));
}

float pulsoEm(vec3 p) {
  float s = 0.0;
  for (int i = 0; i < 3; i++) {
    float r = uPulsos[i].w;
    if (r <= 0.0) continue;
    float x = distance(p, uPulsos[i].xyz) - r;
    s += uPulsoForca[i] * exp(-x * x * (x > 0.0 ? 0.35 : 0.02));
  }
  return s;
}

/** Tira a cor do que ainda está parado e soma o clarão da vida e do assobio. */
vec3 viver(vec3 cor, vec3 p) {
  vec2 v = vidaEm(p);
  float l = dot(cor, vec3(0.3, 0.55, 0.15));
  cor = mix(mix(vec3(l), cor, uResto.x) * uCorMorta, cor, v.x);
  cor += uCorSol * v.y * vec3(1.0, 0.72, 0.42) * 0.9 * (0.25 + l);
  cor += uCorPulso * pulsoEm(p) * (0.18 + 0.5 * l);
  return cor;
}

float sombraEm(vec3 p, vec3 n) {
  vec3 q = p + n * 0.05;
  vec4 s = uSombraMatriz * vec4(q, 1.0);
  vec3 c = s.xyz / s.w;
  vec2 b = abs(c.xy - 0.5) * 2.0;
  float borda = max(b.x, b.y);
  if (borda > 1.0 || c.z > 1.0) return 1.0;
  c.z -= 0.00016;
  float t = 1.0 / float(textureSize(uSombraMapa, 0).x);
  float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  vec2 r = vec2(cos(g), sin(g)) * t * 1.35;
  vec2 k = vec2(-r.y, r.x);
  float v = texture(uSombraMapa, vec3(c.xy + r, c.z));
  v += texture(uSombraMapa, vec3(c.xy - r, c.z));
  v += texture(uSombraMapa, vec3(c.xy + k * 0.55, c.z));
  v += texture(uSombraMapa, vec3(c.xy - k * 0.55, c.z));
  return mix(v * 0.25, 1.0, smoothstep(0.82, 1.0, borda));
}

vec3 luzesPontuais(vec3 p, vec3 n) {
  vec3 s = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float alc = uLuzPos[i].w;
    if (alc <= 0.0) continue;
    vec3 v = uLuzPos[i].xyz - p;
    float d2 = dot(v, v);
    float k = max(1.0 - d2 / (alc * alc), 0.0);
    k *= k;
    s += uLuzCor[i] * k * (0.35 + 0.65 * max(dot(n, v / sqrt(d2 + 0.01)), 0.0)) / (1.0 + d2 * 0.06);
  }
  return s;
}
`;

/** Cria um material do mundo. Os uniformes próprios se somam aos comuns. */
export const criarMaterial = (
  p: ShaderMaterialParameters & { uniforms?: Record<string, IUniform> },
): ShaderMaterial =>
  new ShaderMaterial({
    ...p,
    uniforms: { ...U, ...p.uniforms },
    vertexShader: COMUM + p.vertexShader,
    fragmentShader: COMUM + LUZ + p.fragmentShader,
  });

/**
 * Textura de ruído que se repete sem emenda: R manchas largas, G manchas
 * finas, B grão, A fibras.
 */
export const criarRuido = (lado = 256): DataTexture => {
  const r = sorteio(20270102);
  const canal = (celulas: number, oitavas: number): Float32Array => {
    const out = new Float32Array(lado * lado);
    let amp = 1;
    let soma = 0;
    let n = celulas;
    for (let o = 0; o < oitavas; o++) {
      const g = new Float32Array(n * n);
      for (let i = 0; i < g.length; i++) g[i] = r();
      for (let y = 0; y < lado; y++) {
        const fy = (y / lado) * n;
        const j = Math.floor(fy);
        const v = fy - j;
        const sv = v * v * v * (v * (v * 6 - 15) + 10);
        const j1 = (j + 1) % n;
        for (let x = 0; x < lado; x++) {
          const fx = (x / lado) * n;
          const i = Math.floor(fx);
          const u = fx - i;
          const su = u * u * u * (u * (u * 6 - 15) + 10);
          const i1 = (i + 1) % n;
          const a = g[j * n + i] * (1 - su) + g[j * n + i1] * su;
          const b = g[j1 * n + i] * (1 - su) + g[j1 * n + i1] * su;
          out[y * lado + x] += (a * (1 - sv) + b * sv) * amp;
        }
      }
      soma += amp;
      amp *= 0.55;
      n *= 2;
    }
    let min = 9;
    let max = -9;
    for (let i = 0; i < out.length; i++) {
      out[i] /= soma;
      min = Math.min(min, out[i]);
      max = Math.max(max, out[i]);
    }
    for (let i = 0; i < out.length; i++) out[i] = (out[i] - min) / (max - min);
    return out;
  };
  const largo = canal(4, 5);
  const fino = canal(16, 4);
  const fibra = canal(64, 2);
  const px = new Uint8Array(lado * lado * 4);
  for (let i = 0; i < lado * lado; i++) {
    px[i * 4] = largo[i] * 255;
    px[i * 4 + 1] = fino[i] * 255;
    px[i * 4 + 2] = r() * 255;
    px[i * 4 + 3] = fibra[i] * 255;
  }
  const t = new DataTexture(px, lado, lado, RGBAFormat);
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};
