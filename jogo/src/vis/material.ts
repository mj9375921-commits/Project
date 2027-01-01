import { DoubleSide, FrontSide, type IUniform, type ShaderMaterial } from "three";
import { criarMaterial } from "./base";

interface Opcoes {
  /** Parte de Tiê: em lugar sem cor nenhuma, a dela continua. */
  tie?: boolean;
  /** Cor por instância multiplica as partes pintadas de branco puro. */
  instancias?: boolean;
  dupla?: boolean;
  /** Código extra no vértice, depois de `p` e `n` no espaço do mundo. */
  vertice?: string;
  declaraVertice?: string;
  /** Código extra na cor de base, antes da luz. */
  base?: string;
  /** Código extra em `cor`, depois da luz: o que brilha sozinho. */
  brilho?: string;
  declara?: string;
  uniforms?: Record<string, IUniform>;
  transparente?: boolean;
}

/** Material de tudo que é sólido e não é chão. */
export const materialSolido = (o: Opcoes = {}): ShaderMaterial =>
  criarMaterial({
    side: o.dupla ? DoubleSide : FrontSide,
    transparent: o.transparente ?? false,
    defines: o.instancias ? { POR_INSTANCIA: 1 } : {},
    uniforms: o.uniforms,
    vertexShader: /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 cor;
attribute vec4 aMat;
attribute float aBalanca;
#ifdef POR_INSTANCIA
attribute vec4 aTinta;
flat varying float vSorte;
#endif
varying vec3 vPos, vNor, vCor, vLocal;
varying vec4 vMat;
${o.declaraVertice ?? ""}
void main() {
  vec3 objectNormal = normal;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  vec3 transformed = position;
  #include <skinning_vertex>
  mat4 mm = modelMatrix;
  #ifdef USE_INSTANCING
  mm = modelMatrix * instanceMatrix;
  #endif
  vLocal = position;
  vCor = cor;
  vMat = aMat;
  #ifdef POR_INSTANCIA
  float branca = step(2.98, cor.r + cor.g + cor.b);
  vCor *= mix(vec3(1.0), aTinta.rgb, branca);
  vSorte = aTinta.a;
  #endif
  vec3 p = (mm * vec4(transformed, 1.0)).xyz;
  // Inversa transposta da escala, para objetos esticados.
  mat3 m3 = mat3(mm);
  vec3 n = m3 * (objectNormal / vec3(dot(m3[0], m3[0]), dot(m3[1], m3[1]), dot(m3[2], m3[2])));
  n = normalize(n);
  if (aBalanca > 0.0) {
    // Folha e pano só se mexem depois que o vento volta ali.
    vec2 vd = vidaEm(p);
    float sopro = min(1.0, uVento * vd.x + vd.y * 0.6) * aBalanca;
    float f = uTempo * 1.9 + dot(p.xz, vec2(0.21, 0.17));
    p += vec3(sin(f) + 0.4 * sin(f * 2.7), 0.25 * sin(f * 1.7), cos(f * 0.8) * 1.2 + 0.5) * sopro;
  }
  ${o.vertice ?? ""}
  vPos = p;
  vNor = n;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,
    fragmentShader: /* glsl */ `
varying vec3 vPos, vNor, vCor, vLocal;
varying vec4 vMat;
#ifdef POR_INSTANCIA
flat varying float vSorte;
#endif
${o.declara ?? ""}
void main() {
  vec3 V = cameraPosition - vPos;
  float dist = length(V);
  V /= dist;
  vec3 n = normalize(vNor);
  #ifdef DOUBLE_SIDED
  n *= gl_FrontFacing ? 1.0 : -1.0;
  #endif
  vec3 alb = vCor;
  float alfa = 1.0;
  float brilho = vMat.x, metal = vMat.y, emite = vMat.z, passa = vMat.w;
  ${o.base ?? ""}
  float sombra = dist < uSombraRaio * 1.7 ? sombraEm(vPos, n) : 1.0;
  float ndl = dot(n, uSol);
  float dif = smoothstep(-0.22, 1.0, ndl);
  vec3 raspa = mix(vec3(1.12, 0.9, 0.76), vec3(1.0), smoothstep(0.0, 0.5, dif));
  vec3 luz = uCorSol * dif * raspa * sombra;
  luz += uCorSol * passa * sombra * (0.55 * max(-ndl, 0.0) + 0.7 * pow(max(dot(-V, uSol), 0.0), 3.0));
  vec3 amb = mix(uCorChao, uCorAmb, n.y * 0.5 + 0.5);
  vec3 lampadas = luzesPontuais(vPos, n);
  vec3 cor = alb * (luz + amb + lampadas);

  vec3 R = reflect(-V, n);
  float fres = pow(1.0 - max(dot(n, V), 0.0), 4.0);
  if (metal > 0.01) {
    vec3 ceu = R.y > 0.0 ? ceuCompleto(R, 5.0) : mix(uCeuBaixo, uCorChao * 2.4, smoothstep(0.0, -0.35, R.y));
    vec3 m = alb * (ceu * 1.05 + lampadas * 0.8) + ceu * fres * 0.4;
    m += uCorSol * pow(max(dot(R, uSol), 0.0), 90.0) * 5.0 * sombra;
    cor = mix(cor, m, metal);
  }
  cor += uCorSol * brilho * sombra * (pow(max(dot(R, uSol), 0.0), 26.0) * 0.7 + 0.05 * fres);
  // Contorno de luz: destaca a silhueta contra o fundo.
  float contra = 0.35 + 0.65 * pow(max(dot(-V, uSol) * 0.5 + 0.5, 0.0), 2.0);
  cor += (uCeuMeio * 0.22 + uCorSol * 0.42 * contra * sombra) * fres * (alb + 0.12) * (1.0 - metal);
  ${o.tie ? "cor = mix(viver(cor, vPos), cor, uResto.y * (1.0 - smoothstep(2.6, 4.2, distance(vPos, uTie))));" : "cor = viver(cor, vPos);"}
  cor += alb * emite * 4.0;
  ${o.brilho ?? ""}
  gl_FragColor = vec4(nevoa(cor, vPos), alfa);
}`,
  });
