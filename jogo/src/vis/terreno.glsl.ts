/** Chão de todos os capítulos. Cada TIPO_ liga só o que o lugar precisa. */
export const FRAGMENTO_TERRENO = /* glsl */ `
uniform vec3 uClara, uEscura, uDetalhe;
uniform float uAgua;
varying vec3 vPos, vNor;
varying vec4 vLuz;

#ifdef TIPO_AREIA
void main() {
  vec3 V = cameraPosition - vPos;
  float dist = length(V);
  V /= dist;
  vec3 n = normalize(vNor);
  vec3 liso = n;
  vec2 q = vPos.xz;
  vec2 vida = vidaEm(vPos);

  vec4 m1 = texture(uRuido, q * 0.0041);
  vec4 m2 = texture(uRuido, q * 0.031);
  vec4 m3 = texture(uRuido, q * 0.21);

  // Marcas do vento na areia: duas famílias que se cruzam e se perdem longe.
  vec2 d1 = vec2(0.34, 0.94);
  float o1 = dot(q, d1) * 8.2 + m2.r * 17.0 + m1.r * 30.0;
  float larg = fwidth(o1);
  float a0 = (1.0 - smoothstep(0.7, 2.4, larg)) * (0.07 + 0.15 * smoothstep(0.3, 0.7, m2.g));
  float a1 = a0 * mix(0.45, 1.0, smoothstep(0.7, 0.93, n.y));
  float crista = sin(o1) + 0.35 * sin(o1 * 2.0 + 0.7);
  n.xz -= d1 * cos(o1) * a1;
  // Ondulação suave, para ladeira grande não parecer lisa.
  vec4 m4 = texture(uRuido, q.yx * 0.017 + 0.3);
  n.xz += (vec2(m2.g, m4.g) - 0.5) * 0.2 + (vec2(m4.r, m2.r) - 0.5) * 0.12;
  // Grão visto de perto.
  float perto = 1.0 - smoothstep(6.0, 34.0, dist);
  n.xz += (vec2(m3.g, m3.a) - 0.5) * 0.16 * perto;
  n = normalize(n);

  float ndl = dot(n, uSol);
  float sombra = vLuz.r;
  float molhada = 1.0 - smoothstep(uAgua + 0.15, uAgua + 1.1, vPos.y + (m2.g - 0.5) * 0.7);
  if (dist < uSombraRaio * 1.6) sombra *= sombraEm(vPos, liso);

  vec3 alb = mix(uClara, uEscura, smoothstep(0.25, 0.8, m1.g) * 0.6 + (m2.r - 0.5) * 0.5 + (m3.g - 0.5) * 0.3 * perto);
  alb = mix(alb, uDetalhe, (0.5 - 0.5 * crista) * a0 * 2.4);
  alb = mix(alb, alb * vec3(0.63, 0.66, 0.7), molhada * 0.75);

  // Terminador quente: a luz raspa na areia e fica dourada antes de sumir.
  float dif = clamp(ndl * 1.04 + 0.04, 0.0, 1.0);
  dif *= 0.72 + 0.28 * dif;
  vec3 raspa = mix(vec3(1.18, 0.86, 0.62), vec3(1.0), smoothstep(0.0, 0.5, dif));
  vec3 luz = uCorSol * dif * raspa * mix(vec3(0.0), vec3(1.0), sombra);
  float oa = vLuz.g;
  vec3 amb = mix(uCorChao, uCorAmb, n.y * 0.5 + 0.5) * oa;
  amb += uCorChao * (1.0 - liso.y) * 0.9 * oa;
  vec3 cor = alb * (luz + amb);

  // Beirada das dunas contra a luz.
  float rasante = pow(1.0 - max(dot(liso, V), 0.0), 4.0);
  float contra = pow(max(dot(-V, uSol) * 0.5 + 0.5, 0.0), 3.0);
  cor += uCorSol * alb * rasante * contra * 0.55 * (0.35 + 0.65 * sombra);
  cor += uCeuBaixo * rasante * 0.12;

  // Faíscas de quartzo.
  float f1 = texture(uRuido, q * 0.9 + V.xz * 0.09).b;
  float f2 = texture(uRuido, q * 1.31 - V.xy * 0.07).b;
  float faisca = smoothstep(0.80, 0.97, f1 * f2 + 0.16) * (1.0 - smoothstep(14.0, 60.0, dist));
  cor += uCorSol * faisca * sombra * smoothstep(0.0, 0.4, ndl) * 1.5;
  // Areia molhada espelha o céu.
  vec3 R = reflect(-V, normalize(mix(liso, vec3(0.0, 1.0, 0.0), 0.6)));
  float fres = 0.03 + 0.6 * pow(1.0 - max(dot(liso, V), 0.0), 5.0);
  cor = mix(cor, ceuCor(vec3(R.x, abs(R.y), R.z)), molhada * fres);

  // Areia correndo no vento, só onde ele voltou.
  float sopra = uVento * vida.x;
  if (sopra > 0.01 && dist < 160.0) {
    vec2 w = mat2(0.94, 0.34, -0.34, 0.94) * q;
    float fio = texture(uRuido, vec2(w.x * 0.05, w.y * 0.011 + uTempo * 0.17)).g;
    fio *= texture(uRuido, vec2(w.x * 0.013 + 0.4, w.y * 0.006 + uTempo * 0.08)).r;
    cor += (uCorSol * 0.34 * sombra + uCorAmb * 0.2) * alb * smoothstep(0.34, 0.62, fio) * sopra * (1.0 - molhada);
  }

  // Luz dançando no fundo das lagoas.
  float funda = uAgua - vPos.y;
  if (funda > 0.02) {
    vec2 c = q * 0.16;
    float t = uTempo * (0.02 + 0.05 * sopra);
    float k1 = texture(uRuido, c + vec2(t, -t * 0.7)).g;
    float k2 = texture(uRuido, c * 1.3 - vec2(t * 0.8, t * 0.5)).g;
    float rede = pow(1.0 - abs(k1 - k2) * 2.2, 12.0);
    cor += uCorSol * alb * rede * 0.55 * sombra * smoothstep(0.02, 0.8, funda) * exp(-funda * 0.35);
  }

  cor += alb * luzesPontuais(vPos, n);
  cor = viver(cor, vPos);
  gl_FragColor = vec4(nevoa(cor, vPos), 1.0);
}
#endif
`;
