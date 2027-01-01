import { BORDADO } from "./bordado";
import { COR_NUVEM } from "./nuvem";

/** Chão de todos os capítulos. Cada TIPO_ liga só o que o lugar precisa. */
export const FRAGMENTO_TERRENO = /* glsl */ `
uniform vec3 uClara, uEscura, uDetalhe;
uniform vec4 uNovelo;
uniform float uAgua;
varying vec3 vPos, vNor;
varying vec4 vLuz;
/** O que brilha sozinho no chão. Entra depois de tirar a cor do que está parado. */
vec3 luzPropria = vec3(0.0);

/** Areia seca, molhada e debaixo d'água. \`umida\` de 0 a 1 soma à conta da água. */
vec3 corAreia(vec3 V, float dist, vec3 liso, float umida) {
  vec3 n = liso;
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
  float molhada = max(umida, 1.0 - smoothstep(uAgua + 0.15, uAgua + 1.1, vPos.y + (m2.g - 0.5) * 0.7));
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

  return cor + alb * luzesPontuais(vPos, n);
}

#ifdef TIPO_MAR
uniform vec3 uRaso, uFundo;
uniform sampler2D uRenda;

/** Onda parada no ar: vidro grosso, espuma de renda, sol passando na crista. */
vec3 corMar(vec3 V, float dist, vec3 liso) {
  vec2 q = vPos.xz;
  float viva = uVento * vidaEm(vPos).x;
  float crista = vLuz.b;
  float empina = 1.0 - liso.y;
  float calmo = smoothstep(0.02, 0.0, empina);

  // Estrias que sobem a parede da onda, como fios esticados.
  float torto = texture(uRuido, q * 0.006).r * 1.4;
  vec4 e1 = texture(uRuido, vec2(q.x * 0.071 + torto, q.y * 0.006 + vPos.y * 0.008));
  vec4 e2 = texture(uRuido, vec2(q.x * 0.23 + torto * 2.0, q.y * 0.017 - vPos.y * 0.02));
  float t = uTempo;
  float longe = 1.0 - smoothstep(25.0, 210.0, dist);
  vec2 parado = (texture(uRuido, q * 0.05).rg - 0.5) * 0.05 + (texture(uRuido, q * 0.17).ga - 0.5) * 0.08 * longe;
  vec2 anda = (texture(uRuido, q * 0.045 + t * vec2(0.012, 0.02)).rg - 0.5) * 0.07
    + (texture(uRuido, q * 0.16 - t * vec2(0.03, 0.018)).ga - 0.5) * 0.11 * longe;
  vec2 onda = mix(parado * mix(1.0, 0.16, calmo), anda, viva);
  onda.x += ((e1.g - 0.5) * 0.34 + (e2.a - 0.5) * 0.22 * longe) * smoothstep(0.0, 0.22, empina);
  float pulso = pulsoEm(vPos);
  vec2 deTie = q - uTie.xz;
  float r = length(deTie) + 0.001;
  onda += deTie / r * (pulso * 0.1 + sin(r * 9.0 - t * 9.0) * exp(-r * 0.75) * 0.07 * step(abs(uTie.y - vPos.y), 1.2) * calmo);
  vec3 n = normalize(liso + vec3(onda.x, 0.0, onda.y));

  vec3 R = reflect(-V, n);
  float baixo = smoothstep(0.1, -0.35, R.y);
  R.y = abs(R.y);
  vec3 refl = ceuCompleto(normalize(R + vec3(0.0, 0.015, 0.0)), 1.0);
  float f = 0.02 + 0.98 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
  // Parede de onda reflete outra onda, não o céu.
  refl = mix(refl, uFundo * uCorAmb * 1.4, baixo * 0.8);
  refl = espelhoEm(vPos, n, refl);

  float sombra = vLuz.r;
  if (dist < uSombraRaio * 1.6) sombra *= sombraEm(vPos, liso);
  float contra = pow(max(dot(-V, uSol), 0.0), 2.5);
  float ndl = max(dot(n, uSol), 0.0);
  vec3 corpo = uFundo * (uCorSol * (0.1 + 0.6 * ndl) * mix(0.4, 1.0, sombra) + uCorAmb * 0.75 * vLuz.g);
  // Onde a onda afina a luz atravessa e ela acende por dentro.
  float fina = smoothstep(0.0, 0.85, crista + (e1.r - 0.5) * 0.3);
  vec3 vidro = uRaso * dot(uCorSol, vec3(0.3, 0.5, 0.2));
  corpo += vidro * fina * (0.34 + 1.5 * contra) * (0.55 + 0.9 * e2.g);
  corpo += uRaso * uCorAmb * (0.2 + 0.4 * fina) * vLuz.g;

  vec3 cor = mix(corpo, refl, min(f, 0.92));
  float esp = max(dot(R, uSol), 0.0);
  cor += uCorSol * (pow(esp, 480.0) * 11.0 + pow(esp, 70.0) * 0.35) * sombra;
  float fa = texture(uRuido, q * 0.9 + V.xz * 0.12).b * texture(uRuido, q * 1.31 - V.xy * 0.09).b;
  cor += uCorSol * smoothstep(0.66, 0.9, fa) * pow(esp, 9.0) * sombra * (1.0 - smoothstep(20.0, 120.0, dist)) * 2.4;

  // Renda: densa na crista, esgarçando parede abaixo.
  float cobre = smoothstep(0.3, 0.85, crista + (e1.g - 0.5) * 0.7 + (e2.r - 0.5) * 0.25);
  float vai = viva * t;
  vec2 rq = q + vec2(torto * 1.5, 0.0);
  float renda = texture(uRenda, rq * 0.155 + vec2(0.0, vai * 0.02)).r;
  renda = mix(renda, texture(uRenda, rq * 0.052).r, smoothstep(30.0, 110.0, dist) * 0.6);
  float corte = mix(0.86, 0.1, cobre);
  float esp1 = smoothstep(corte, corte + 0.22 + 0.3 * smoothstep(40.0, 200.0, dist), renda) * smoothstep(0.02, 0.16, cobre);
  esp1 = max(esp1, smoothstep(0.86, 1.0, cobre) * 0.75);
  // De longe os furos da renda somem: sobra o branco médio.
  esp1 = mix(esp1, cobre * 0.62, smoothstep(45.0, 150.0, dist));
  float dif = clamp(dot(liso, uSol) * 0.6 + 0.4, 0.0, 1.0);
  vec3 corEspuma = vec3(0.96, 0.95, 0.98) * (uCorSol * dif * mix(0.35, 1.0, sombra) * 0.85 + uCorAmb * 0.95 * vLuz.g);
  corEspuma += uCorSol * contra * 0.3;
  cor = mix(cor, corEspuma, esp1 * 0.92);

  return cor + uRaso * luzesPontuais(vPos, n) * 0.5;
}
#endif

#if defined(TIPO_MORRO) || defined(TIPO_CINZA)
precision highp sampler2DArray;
uniform sampler2DArray uEstampas;

float acasoDe(vec2 c, float s) {
  return fract(sin(dot(c, vec2(127.1, 311.7)) + s * 74.7) * 43758.5453);
}
vec3 corColcha(float k) {
  return k < 0.2 ? vec3(0.2, 0.25, 0.1) : k < 0.36 ? vec3(0.42, 0.19, 0.11) : k < 0.52 ? vec3(0.5, 0.33, 0.11)
    : k < 0.7 ? vec3(0.09, 0.16, 0.3) : k < 0.84 ? vec3(0.1, 0.27, 0.23) : vec3(0.56, 0.47, 0.34);
}

/** O morro é uma colcha: quadrados de chita acolchoados e costurados à mão. */
vec3 corMorro(vec3 V, float dist, vec3 liso) {
  vec2 q = vPos.xz;
  vec4 m1 = texture(uRuido, q * 0.0041);
  vec4 m3 = texture(uRuido, q * 0.21);
  vec2 g = q + (texture(uRuido, q * 0.011).rg - 0.5) * 5.0;
  float lado = 5.4;
  vec2 c = floor(g / lado);
  // Parte dos quadrados foi feita de quatro retalhos menores.
  if (acasoDe(c, 1.0) < 0.34) {
    lado *= 0.5;
    c = floor(g / lado) + 500.0;
  }
  vec2 f = fract(g / lado) - 0.5;
  vec2 b = (0.5 - abs(f)) * lado;
  float beira = min(b.x, b.y);
  vec2 fora = b.x < b.y ? vec2(sign(f.x), 0.0) : vec2(0.0, sign(f.y));
  float perto = 1.0 - smoothstep(40.0, 150.0, dist);

  vec3 pano = corColcha(acasoDe(c, 2.0));
  vec3 linha = mix(corColcha(acasoDe(c, 3.0)), vec3(0.72, 0.62, 0.46), 0.55);
  float camada = floor(acasoDe(c, 4.0) * 7.99);
  vec2 gira = acasoDe(c, 5.0) < 0.5 ? g : vec2(g.y, -g.x);
  vec3 e = texture(uEstampas, vec3(gira * 0.3, camada)).rgb;
  vec3 alb = mix(mix(pano, linha, e.r * 0.72), pano * 0.55, e.g * 0.7);
  // De longe os quadrados viram uma cor só, senão o horizonte ferve.
  alb = mix(alb, mix(vec3(0.17, 0.16, 0.15), vec3(0.25, 0.19, 0.14), m1.r), smoothstep(190.0, 620.0, dist));
  alb *= 0.78 + 0.3 * m3.a + 0.24 * (m1.g - 0.5);

  // Cada retalho é fofo no meio e afunda na costura.
  float vinco = 1.0 - smoothstep(0.0, 0.62, beira);
  vec3 n = liso;
  n.xz += fora * vinco * 0.55 * perto;
  n.xz += (vec2(m3.g, m3.r) - 0.5) * 0.12 * perto;
  n = normalize(n);
  alb *= mix(1.0, 0.5, pow(vinco, 3.0) * perto);
  float w = max(fwidth(beira), 0.002);
  float corre = b.x < b.y ? g.y : g.x;
  float pontos = (1.0 - smoothstep(0.035, 0.035 + w, abs(beira - 0.2))) * smoothstep(0.28, 0.4, abs(fract(corre * 1.9) - 0.5) * 2.0);
  alb = mix(alb, vec3(0.86, 0.79, 0.64), pontos * (1.0 - smoothstep(14.0, 50.0, dist)) * 0.85);

  float sombra = vLuz.r;
  if (dist < uSombraRaio * 1.6) sombra *= sombraEm(vPos, liso);
  float dif = smoothstep(-0.2, 1.0, dot(n, uSol));
  vec3 raspa = mix(vec3(1.15, 0.88, 0.72), vec3(1.0), smoothstep(0.0, 0.5, dif));
  vec3 amb = mix(uCorChao, uCorAmb, n.y * 0.5 + 0.5) * vLuz.g;
  vec3 cor = alb * (uCorSol * dif * raspa * sombra + amb + luzesPontuais(vPos, n));
  // Pelinho do tecido contra a luz.
  float raso = pow(1.0 - max(dot(n, V), 0.0), 4.0);
  cor += (uCorSol * 0.3 * sombra + uCeuMeio * 0.2) * raso * (alb + 0.06);
  return cor;
}
#endif

#ifdef TIPO_CINZA
/** Cinza fina, com fios que correm de toda parte para o novelo. */
vec3 corCinza(vec3 V, float dist, vec3 liso) {
  vec2 q = vPos.xz;
  vec4 m1 = texture(uRuido, q * 0.0047);
  vec4 m2 = texture(uRuido, q * 0.034);
  vec4 m3 = texture(uRuido, q * 0.23);
  float perto = 1.0 - smoothstep(8.0, 46.0, dist);
  vec3 n = normalize(liso + vec3(m2.g - 0.5, 0.0, m2.r - 0.5) * 0.3 + vec3(m3.g - 0.5, 0.0, m3.a - 0.5) * 0.3 * perto);
  vec3 alb = mix(uClara, uEscura, smoothstep(0.3, 0.75, m1.g + (m2.r - 0.5) * 0.4)) * (0.86 + 0.3 * m3.g);

  vec2 c = q - uNovelo.xz;
  float r = length(c);
  float a = atan(c.x, c.y) + (texture(uRuido, q * 0.0016).r - 0.5) * 0.14;
  float ponto = length(fwidth(q));
  // O número de fios dobra a cada vez que a distância dobra.
  float oitava = log2(max(r, 30.0) / 60.0);
  float parte = fract(oitava);
  vec2 lado = vec2(c.y, -c.x) / r;
  float fios = 0.0;
  for (int i = 0; i < 2; i++) {
    float o = floor(oitava) + float(i);
    float voltas = 140.0 * exp2(o);
    float x = a * voltas / 6.2831853;
    float qual = fract(sin(mod(floor(x), voltas) * 12.9898 + o * 7.0) * 43758.5453);
    float larg = (0.02 + 0.08 * qual * qual) * (i == 0 ? 1.0 - parte : parte);
    if (qual < 0.3 || larg < 0.002) continue;
    float torto = (texture(uRuido, vec2(qual * 7.0, r * 0.006)).g - 0.5) * 0.6;
    float d = (fract(x) - 0.5 + torto) * 6.2831853 * r / voltas;
    float cobre = (1.0 - smoothstep(larg, larg + max(ponto, 0.012), abs(d))) * min(1.0, larg * 2.0 / max(ponto, 0.01));
    alb *= 1.0 - 0.4 * exp(-max(abs(d) - larg, 0.0) / 0.07) * perto;
    if (cobre > fios) {
      fios = cobre;
      float k = clamp(d / larg, -1.0, 1.0);
      float torce = 0.75 + 0.5 * abs(sin(r * 9.0 + k * 1.3)) * perto;
      n = normalize(mix(n, vec3(lado.x * k, sqrt(1.0 - k * k) + 0.1, lado.y * k), cobre));
      alb = mix(alb, uDetalhe * torce, cobre * (1.0 - smoothstep(120.0, 420.0, dist) * 0.6));
    }
  }

  // O novelo tapa o sol: uma sombra redonda e mole no chão.
  vec3 ate = uNovelo.xyz - vPos;
  float s = dot(ate, uSol);
  float eclipse = s > 0.0 ? smoothstep(uNovelo.w * 0.72, uNovelo.w * 1.2, length(ate - uSol * s)) : 1.0;
  eclipse = mix(eclipse, 1.0, uVento);
  float sombra = vLuz.r * eclipse;
  if (dist < uSombraRaio * 1.6) sombra *= sombraEm(vPos, liso);
  float dif = smoothstep(-0.1, 0.9, dot(n, uSol));
  vec3 amb = mix(uCorChao, uCorAmb, n.y * 0.5 + 0.5) * vLuz.g * mix(0.8, 1.0, eclipse);
  vec3 cor = alb * (uCorSol * dif * 1.5 * sombra + amb + luzesPontuais(vPos, n));
  float rasante = pow(1.0 - max(dot(liso, V), 0.0), 4.0);
  cor += uCorSol * alb * rasante * pow(max(dot(-V, uSol) * 0.5 + 0.5, 0.0), 3.0) * 0.4 * (0.3 + 0.7 * sombra);
  return mix(vec3(dot(cor, vec3(0.3, 0.55, 0.15))), cor, 0.16);
}
#endif

#ifdef TIPO_MATA
${BORDADO}

/** Folha caída em cada casa da grade: devolve 1 dentro dela e a nervura em y. */
vec3 folhaCaida(vec2 q) {
  vec2 k = floor(q);
  vec4 h = fract(sin(vec4(dot(k, vec2(127.1, 311.7)), dot(k, vec2(269.5, 183.3)), dot(k, vec2(419.2, 371.9)), dot(k, vec2(97.3, 157.1)))) * 43758.5453);
  vec2 f = fract(q) - 0.5 - (h.xy - 0.5) * 0.36;
  float a = h.z * 6.2831853;
  f = mat2(cos(a), sin(a), -sin(a), cos(a)) * f;
  // Duas circunferências que se cruzam dão a forma da folha.
  float d = length(vec2(abs(f.x) + 0.2, f.y)) - 0.36;
  float w = fwidth(d) + 0.004;
  return vec3(smoothstep(w, -w, d) * step(0.42, h.w), smoothstep(0.018, 0.004, abs(f.x)), h.w);
}

/** Musgo de feltro com folhas caídas e canteiros bordados. */
vec3 corMata(vec3 V, float dist, vec3 liso, float cetim) {
  // Na parede do barranco o desenho sobe por ela, em vez de esticar.
  vec3 pende = abs(liso);
  vec2 q = pende.y > 0.62 ? vPos.xz : pende.z > pende.x ? vPos.xy : vPos.zy;
  vec4 m1 = texture(uRuido, q * 0.0061);
  vec4 m2 = texture(uRuido, q * 0.043);
  vec4 m3 = texture(uRuido, q * 0.27);
  float perto = 1.0 - smoothstep(18.0, 70.0, dist);
  float aceso = acesoEm(vPos);

  vec3 alb = mix(uEscura, uClara, smoothstep(0.3, 0.75, m2.r * 0.6 + m1.g * 0.5));
  alb = mix(alb, uDetalhe * 0.6, smoothstep(0.5, 0.8, m1.r) * 0.5);
  alb *= 0.62 + 0.5 * m3.a + 0.4 * (m3.g - 0.5) * perto;
  vec3 n = liso;
  n.xz += (vec2(m3.g, m3.a) - 0.5) * 0.4 * perto + (vec2(m2.g, m2.r) - 0.5) * 0.35;

  if (perto > 0.0) {
    vec3 f1 = folhaCaida(q * 0.72 + m2.r * 0.6);
    vec3 f2 = folhaCaida(q * 1.1 + 31.7);
    vec3 f = f1.x > 0.5 ? f1 : f2;
    vec3 corF = f.z > 0.82 ? vec3(0.3, 0.1, 0.07) : f.z > 0.62 ? vec3(0.36, 0.22, 0.07) : vec3(0.17, 0.17, 0.07);
    float cobre = f.x * perto * (1.0 - cetim) * smoothstep(0.25, 0.55, m2.g + 0.1);
    alb = mix(alb, corF * (0.7 + 0.5 * m3.g), cobre);
    alb = mix(alb, corF * 1.9, cobre * f.y * 0.6);
  }
  float canteiro = smoothstep(0.38, 0.56, m1.a * 0.35 + m2.g * 0.5 + m1.g * 0.25) * (1.0 - cetim);
  vec3 luzinha = bordar(alb, q / 11.5, aceso, canteiro * (1.0 - smoothstep(90.0, 220.0, dist)));

  // O igarapé é uma fita de cetim estendida no leito.
  float veio = 0.0;
  if (cetim > 0.0) {
    float dobra = sin(q.x * 0.9 + q.y * 0.35 + m2.r * 9.0) * 0.5 + sin(q.y * 0.8 - q.x * 0.5 + m1.g * 24.0) * 0.5;
    vec3 seda = mix(vec3(0.02, 0.1, 0.17), vec3(0.05, 0.27, 0.34), 0.5 + 0.5 * dobra);
    alb = mix(alb, seda, cetim);
    n = normalize(mix(n, liso + vec3(cos(q.x * 0.9 + m2.r * 9.0), 0.0, sin(q.y * 0.8 + m1.g * 24.0)) * 0.16, cetim));
    // Linhas de bordado correm pela fita, como água.
    float corre = m2.r * 7.0 + m1.g * 26.0 + (q.x + q.y * 0.4) * 0.55;
    float larg = max(fwidth(corre) * 1.3, 0.05);
    veio = smoothstep(larg, 0.0, abs(fract(corre) - 0.5) - 0.02) * (0.5 + 0.5 * sin(q.y * 0.5 + uTempo * 2.2 + m2.r * 12.0));
    veio *= cetim * (1.0 - smoothstep(60.0, 190.0, dist));
  }
  n = normalize(n);

  // A copa fecha quase todo o céu: a lua entra por buracos.
  float buraco = smoothstep(0.44, 0.62, texture(uRuido, q * 0.0125 + vPos.y * 0.006).r);
  float sombra = vLuz.r * mix(0.22, 1.0, buraco);
  if (dist < uSombraRaio * 1.6) sombra *= sombraEm(vPos, liso);
  float dif = smoothstep(-0.15, 1.0, dot(n, uSol));
  vec3 amb = mix(uCorChao, uCorAmb, n.y * 0.5 + 0.5) * vLuz.g;
  vec3 cor = alb * (uCorSol * dif * sombra * 1.5 + amb + luzesPontuais(vPos, n));
  float raso = pow(1.0 - max(dot(n, V), 0.0), 4.0);
  cor += (uCorSol * 0.24 * sombra + uCeuMeio * 0.3) * raso * (alb + 0.03);
  if (cetim > 0.0) {
    vec3 R = reflect(-V, n);
    cor += cetim * (ceuCor(vec3(R.x, abs(R.y), R.z)) * (0.06 + 0.5 * raso) + uCorSol * pow(max(dot(R, uSol), 0.0), 18.0) * 0.7 * sombra);
  }
  luzPropria = luzinha + veio * vec3(0.1, 0.75, 0.85) * (0.18 + 0.9 * aceso);
  return cor;
}
#endif

#ifdef TIPO_NUVEM
${COR_NUVEM}
#endif

void main() {
  vec3 V = cameraPosition - vPos;
  float dist = length(V);
  V /= dist;
  vec3 liso = normalize(vNor);
#ifdef TIPO_MATA
  vec3 cor = corMata(V, dist, liso, smoothstep(0.35, 0.6, vLuz.a + (texture(uRuido, vPos.xz * 0.09).g - 0.5) * 0.3));
#endif
#ifdef TIPO_AREIA
  vec3 cor = corAreia(V, dist, liso, 0.0);
#endif
#ifdef TIPO_NUVEM
  float sol = vLuz.r;
  if (dist < uSombraRaio * 1.6) sol *= mix(0.45, 1.0, sombraEm(vPos, liso));
  vec3 cor = corNuvem(vPos, liso, V, dist, uClara, sol, vLuz.g);
#endif
#ifdef TIPO_CINZA
  // A colcha estava debaixo da cinza, e aparece onde o vento volta.
  float viva = vidaEm(vPos).x;
  viva = smoothstep(0.3, 0.7, viva + (texture(uRuido, vPos.xz * 0.06).g - 0.5) * 0.7 * viva * (1.0 - viva) * 4.0);
  vec3 cor = vec3(0.0);
  if (viva < 1.0) cor = corCinza(V, dist, liso);
  if (viva > 0.0) cor = mix(cor, corMorro(V, dist, liso), viva);
#endif
#ifdef TIPO_MORRO
  // Embaixo, a colcha acaba na areia da praia.
  float praia = smoothstep(3.1, 2.7, vPos.y + (texture(uRuido, vPos.xz * 0.05).r - 0.5) * 2.4) * step(300.0, vPos.z);
  vec3 cor = praia < 1.0 ? corMorro(V, dist, liso) : vec3(0.0);
  if (praia > 0.0) cor = mix(cor, corAreia(V, dist, liso, 0.0), praia);
#endif
#ifdef TIPO_MAR
  float k = vLuz.a + (texture(uRuido, vPos.xz * 0.07).g - 0.5) * 0.45 * step(0.01, vLuz.a) * step(vLuz.a, 0.99);
  float seca = smoothstep(0.42, 0.58, k);
  vec3 cor = vec3(0.0);
  if (seca < 1.0) cor = corMar(V, dist, liso);
  if (seca > 0.0) cor = mix(cor, corAreia(V, dist, liso, 1.0 - smoothstep(0.6, 0.95, k)), seca);
  // Linha de renda onde o mar encosta na areia.
  cor = mix(cor, uCorSol * 0.55 + uCorAmb * 0.8, smoothstep(0.07, 0.0, abs(k - 0.5)) * 0.8);
#endif
  cor = viver(cor, vPos) + luzPropria;
  gl_FragColor = vec4(nevoa(cor, vPos), 1.0);
}
`;
