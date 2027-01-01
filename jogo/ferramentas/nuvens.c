/*
 * Assa as nuvens de cada capítulo em um panorama.
 *
 *   gcc -O3 -march=native -ffast-math -fopenmp nuvens.c -o /tmp/nuvens -lm
 *   /tmp/nuvens lencois 2048 saida.ppm
 *
 * O sol fica no meio do panorama (u = 0,5). Linhas: do alto do céu (v = 0) até
 * 6 graus abaixo do horizonte. Canais, com raiz quadrada para não formar
 * faixas: R luz direta do sol, G luz do céu, B opacidade. R e G já vêm
 * multiplicados pela opacidade.
 */
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define PI 3.14159265358979f
typedef struct { float x, y, z; } V;
static V vec(float x, float y, float z) { V r = {x, y, z}; return r; }
static V soma(V a, V b) { return vec(a.x + b.x, a.y + b.y, a.z + b.z); }
static V menos(V a, V b) { return vec(a.x - b.x, a.y - b.y, a.z - b.z); }
static V vezes(V a, float k) { return vec(a.x * k, a.y * k, a.z * k); }
static float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static float comp(V a) { return sqrtf(dot(a, a)); }
static float lim(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static float suave(float a, float b, float x) {
  float t = lim((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

static uint32_t mistura3(int x, int y, int z) {
  uint32_t h = (uint32_t)x * 0x8da6b343u ^ (uint32_t)y * 0xd8163841u ^
               (uint32_t)z * 0xcb1ab31fu;
  h ^= h >> 15; h *= 0x2c1b3c6du; h ^= h >> 12; h *= 0x297a2d39u; h ^= h >> 15;
  return h;
}
static float acaso(int x, int y, int z) {
  return (mistura3(x, y, z) & 0xffffff) / 16777216.0f;
}

/* 1 perto do centro das células, 0 longe: bolotas de couve-flor. */
static float bolota(V p) {
  int ix = (int)floorf(p.x), iy = (int)floorf(p.y), iz = (int)floorf(p.z);
  float fx = p.x - ix, fy = p.y - iy, fz = p.z - iz, m = 9;
  for (int k = -1; k <= 1; k++)
    for (int j = -1; j <= 1; j++)
      for (int i = -1; i <= 1; i++) {
        uint32_t h = mistura3(ix + i, iy + j, iz + k);
        float dx = i + ((h & 1023) / 1023.0f) - fx;
        float dy = j + (((h >> 10) & 1023) / 1023.0f) - fy;
        float dz = k + (((h >> 20) & 1023) / 1023.0f) - fz;
        float d = dx * dx + dy * dy + dz * dz;
        if (d < m) m = d;
      }
  return 1 - lim(sqrtf(m), 0, 1);
}
static float ruido(V p) {
  int ix = (int)floorf(p.x), iy = (int)floorf(p.y), iz = (int)floorf(p.z);
  float fx = p.x - ix, fy = p.y - iy, fz = p.z - iz;
  float u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy),
        w = fz * fz * (3 - 2 * fz), r = 0;
  for (int k = 0; k < 2; k++)
    for (int j = 0; j < 2; j++)
      for (int i = 0; i < 2; i++)
        r += acaso(ix + i, iy + j, iz + k) * (i ? u : 1 - u) *
             (j ? v : 1 - v) * (k ? w : 1 - w);
  return r;
}
static float fbm(V p, int n) {
  float a = 0.5f, s = 0;
  for (int i = 0; i < n; i++) {
    s += a * ruido(p);
    p = soma(vezes(p, 2.03f), vec(17.3f, 9.1f, 5.7f));
    a *= 0.5f;
  }
  return s;
}

/* ------------------------------------------------------------ cúmulos */
typedef struct { V c; float r; } Bola;
typedef struct {
  V centro; float raio; float base; float escala; float dens;
  int n; Bola b[90];
} Nuvem;
static Nuvem nuvens[160];
static int total = 0;
static unsigned semente = 1;
static float rnd(void) {
  semente = semente * 1664525u + 1013904223u;
  return (semente >> 8) / 16777216.0f;
}
static float entre(float a, float b) { return a + (b - a) * rnd(); }

/* Nuvem de base reta e topo em torres. az em graus a partir do sol, em km. */
static void nuvem(float az, float dist, float base, float larg, float alt,
                  int torres, float dens) {
  Nuvem *q = &nuvens[total++];
  float a = az * PI / 180;
  V c = vec(sinf(a) * dist, base, cosf(a) * dist);
  V lado = vec(cosf(a), 0, -sinf(a)), fundo = vec(sinf(a), 0, cosf(a));
  q->n = 0; q->base = base; q->dens = dens;
  q->escala = alt * 0.5f + larg * 0.14f;
  int tapete = 20 + (int)(larg / alt * 6);
  if (tapete > 46) tapete = 46;
  for (int i = 0; i < tapete; i++) {
    float t = (i + 0.5f) / tapete * 2 - 1;
    float r = (alt * entre(0.15f, 0.22f) + larg * 0.05f) * (1.12f - 0.5f * fabsf(t));
    V p = soma(c, vezes(lado, t * larg * 0.5f + entre(-0.05f, 0.05f) * larg));
    p = soma(p, vezes(fundo, entre(-0.24f, 0.24f) * larg));
    p.y += r * entre(0.25f, 0.8f);
    q->b[q->n++] = (Bola){p, r};
  }
  for (int k = 0; k < torres; k++) {
    float t = torres == 1 ? entre(-0.15f, 0.15f)
                          : ((k + 0.5f) / torres * 2 - 1) * 0.62f +
                                entre(-0.1f, 0.1f);
    float h = alt * (1.02f - 0.6f * fabsf(t)) * entre(0.62f, 1.0f);
    float x = t * larg * 0.5f, z = entre(-0.12f, 0.12f) * larg, y = 0;
    float r = alt * entre(0.22f, 0.29f);
    while (y < h - r && q->n < 90) {
      V p = soma(c, vezes(lado, x));
      p = soma(p, vezes(fundo, z));
      p.y += y + r * 0.6f;
      q->b[q->n++] = (Bola){p, r};
      y += r * entre(0.5f, 0.8f);
      x += entre(-0.5f, 0.5f) * r;
      z += entre(-0.5f, 0.5f) * r;
      r *= entre(0.82f, 0.99f);
    }
  }
  V m = vec(0, 0, 0);
  for (int i = 0; i < q->n; i++) m = soma(m, q->b[i].c);
  q->centro = vezes(m, 1.0f / q->n);
  q->raio = 0;
  for (int i = 0; i < q->n; i++) {
    float d = comp(menos(q->b[i].c, q->centro)) + q->b[i].r * 1.5f;
    if (d > q->raio) q->raio = d;
  }
}

static int detalhe = 4;
static float dens(const Nuvem *q, V p, int oitavas) {
  float s = -9;
  float d2 = 0;
  for (int i = 0; i < q->n; i++) {
    V d = menos(p, q->b[i].c);
    d2 = dot(d, d);
    float alc = q->b[i].r * 1.6f;
    if (d2 > alc * alc) continue;
    float k = (q->b[i].r - sqrtf(d2)) / q->escala;
    /* União macia, para as bolas não aparecerem uma a uma. */
    float h = lim(0.5f + 0.5f * (k - s) / 0.05f, 0, 1);
    s = s < -8 ? k : s + (k - s) * h + 0.05f * h * (1 - h);
  }
  if (s < -0.2f) return 0;
  float f = 4.2f / q->escala, amp = 0.145f;
  V w = vezes(p, f);
  V ond = vec(ruido(vezes(p, f * 1.7f)), ruido(soma(vezes(p, f * 1.7f), vec(9, 3, 1))), 0.5f);
  w = soma(w, vezes(ond, 0.5f));
  for (int i = 0; i < oitavas; i++) {
    s += (bolota(w) - 0.52f) * amp;
    w = soma(vezes(w, 2.17f), vec(3.1f, 7.7f, 1.3f));
    amp *= 0.52f;
  }
  float chao = (p.y - q->base) / q->escala;
  float b = chao + 0.045f * (ruido(vezes(p, f * 2.5f)) - 0.5f) * 2;
  if (b < s) s = b;
  return suave(0.0f, 0.075f, s) * q->dens;
}

static V sol;
static float hg(float c, float g) {
  float d = 1 + g * g - 2 * g * c;
  return (1 - g * g) / (d * sqrtf(d)) * 0.25f;
}

static float sombra(const Nuvem *q, V p) {
  float passo = q->escala * 0.045f, t = passo * 0.5f, soma_ = 0;
  for (int i = 0; i < 9; i++) {
    soma_ += dens(q, soma(p, vezes(sol, t)), i < 4 ? 3 : 1) * passo;
    t += passo;
    passo *= 1.45f;
    t += passo * 0.2f;
  }
  return soma_;
}

typedef struct { float a, b; int i; } Trecho;
static int menorA(const void *x, const void *y) {
  float a = ((const Trecho *)x)->a, b = ((const Trecho *)y)->a;
  return a < b ? -1 : a > b;
}

/* --------------------------------------------------------------- véus */
static float cirro = 0, cirroEsc = 1, cirroRisco = 4, cirroGira = 0.5f;
static float veu(V d) {
  if (cirro <= 0 || d.y < 0.015f) return 0;
  float k = 9.0f / (d.y + 0.045f);
  float x = d.x * k, z = d.z * k;
  float c = cosf(cirroGira), s = sinf(cirroGira);
  float u = (x * c - z * s) * 0.055f * cirroEsc;
  float v = (x * s + z * c) * 0.055f * cirroEsc * cirroRisco;
  V p = vec(u, v, 3.7f);
  float w1 = fbm(vezes(p, 0.9f), 4), w2 = fbm(soma(vezes(p, 0.9f), vec(5, 2, 8)), 4);
  V q = soma(p, vec(2.6f * w1, 2.9f * w2, 0));
  float cob = suave(0.42f, 0.7f, fbm(vec(u * 0.55f, v * 0.25f, 9.1f), 4));
  float f = fbm(vezes(q, 2.2f), 7);
  return lim(suave(0.4f, 0.86f, f) * cob * 1.6f, 0, 1) * cirro *
         suave(0.015f, 0.11f, d.y);
}

static void marchar(V d, float *R, float *G, float *A) {
  Trecho ts[160];
  int nt = 0;
  for (int i = 0; i < total; i++) {
    float b = dot(d, nuvens[i].centro);
    float c = dot(nuvens[i].centro, nuvens[i].centro) - nuvens[i].raio * nuvens[i].raio;
    float disc = b * b - c;
    if (disc <= 0) continue;
    disc = sqrtf(disc);
    if (b + disc <= 0) continue;
    ts[nt++] = (Trecho){fmaxf(b - disc, 0), b + disc, i};
  }
  qsort(ts, nt, sizeof(Trecho), menorA);
  float T = 1, r = 0, g = 0;
  float cs = dot(d, sol);
  for (int k = 0; k < nt && T > 0.01f; k++) {
    const Nuvem *q = &nuvens[ts[k].i];
    float passo = q->escala * 0.05f;
    float t = ts[k].a;
    while (t < ts[k].b && T > 0.01f) {
      V p = vezes(d, t);
      float den = dens(q, p, detalhe);
      if (den <= 0.001f) {
        t += passo * 1.1f;
        continue;
      }
      float fino = passo * 0.45f;
      float tau = sombra(q, p), l = 0, at = 1, ab = 1, gg = 1;
      for (int o = 0; o < 4; o++) {
        float fase = hg(cs, 0.72f * gg) * 0.45f + hg(cs, -0.22f * gg) * 0.55f;
        l += ab * fase * expf(-tau * at);
        at *= 0.34f; ab *= 0.62f; gg *= 0.6f;
      }
      float alto = lim((p.y - q->base) / (q->escala * 1.7f), 0, 1);
      float cima = expf(-0.55f * (dens(q, soma(p, vec(0, q->escala * 0.09f, 0)), 2) +
                                  dens(q, soma(p, vec(0, q->escala * 0.25f, 0)), 1)) *
                        q->escala * 0.14f);
      float amb = (0.34f + 0.66f * alto) * (0.35f + 0.65f * cima);
      float dT = expf(-den * fino);
      r += T * (1 - dT) * l * 3.1f;
      g += T * (1 - dT) * amb;
      T *= dT;
      t += fino;
    }
  }
  float v = veu(d);
  if (v > 0) {
    float fase = 0.42f + 1.5f * powf(lim(cs * 0.5f + 0.5f, 0, 1), 7);
    r += T * v * fase; g += T * v * 0.85f; T *= 1 - v;
  }
  *A = 1 - T;
  *R = r; *G = g;
}

static float solAlt = 32;
static void cena(const char *nome) {
  if (!strcmp(nome, "lencois")) {
    /* Manhã: muralhas brancas longe, poucas ilhas no alto. */
    semente = 77; solAlt = 34;
    for (int i = 0; i < 24; i++)
      nuvem(i * 15 + entre(-5, 5), entre(20, 26), 0.8f, entre(6, 11),
            entre(1.6f, 3.4f), 3 + (int)(rnd() * 3), 14);
    float az[] = {-150, 158, 118, -112, -66, 74, -24, 34, 176};
    float al[] = {7.2f, 5.4f, 6.4f, 4.6f, 5.8f, 4.2f, 2.8f, 3.4f, 3.2f};
    for (int i = 0; i < 9; i++)
      nuvem(az[i], entre(14, 18), 1.0f, al[i] * entre(1.0f, 1.5f), al[i],
            3 + (int)(rnd() * 3), 15);
    float a2[] = {52, -88, 140, -132, 8, 100, -44};
    for (int i = 0; i < 7; i++)
      nuvem(a2[i] + entre(-6, 6), entre(5.5f, 8), 1.6f, entre(2.4f, 4),
            entre(0.8f, 1.4f), 3, 17);
    cirro = 0.5f; cirroEsc = 0.9f; cirroRisco = 3.2f; cirroGira = 0.7f;
  } else if (!strcmp(nome, "mare")) {
    /* Fim de tarde: torres acesas de lado e véus compridos. */
    semente = 41; solAlt = 7;
    float az[] = {-38, 44, -78, 84, 128, -122, 170, -158, 14, -14};
    float al[] = {6.6f, 5.0f, 7.6f, 6.4f, 8.2f, 6.6f, 5.6f, 7.4f, 1.6f, 1.3f};
    for (int i = 0; i < 10; i++)
      nuvem(az[i], entre(15, 20), 0.7f, al[i] * entre(1.0f, 1.5f) + 1.5f, al[i],
            2 + (int)(rnd() * 3), 13);
    for (int i = 0; i < 20; i++)
      nuvem(i * 18 + entre(-7, 7), entre(18, 25), 0.9f, entre(5, 10),
            entre(0.7f, 1.7f), 3, 14);
    for (int i = 0; i < 8; i++)
      nuvem(i * 45 + entre(-16, 16), entre(6, 9), 1.5f, entre(2.6f, 5),
            entre(0.4f, 0.7f), 3, 15);
    cirro = 0.9f; cirroEsc = 0.62f; cirroRisco = 4.6f; cirroGira = 0.32f;
  } else if (!strcmp(nome, "retalhos")) {
    /* Hora azul: faixas baixas no poente. */
    semente = 19; solAlt = 3;
    for (int i = 0; i < 20; i++)
      nuvem(i * 18 + entre(-6, 6), entre(16, 24), 1.0f, entre(8, 15),
            entre(0.9f, 2.6f), 4, 12);
    for (int i = 0; i < 9; i++)
      nuvem(i * 40 + entre(-14, 14), entre(6, 9), 1.9f, entre(2.6f, 5),
            entre(0.4f, 0.8f), 3, 14);
    cirro = 0.6f; cirroEsc = 0.5f; cirroRisco = 5.5f; cirroGira = 0.15f;
  } else if (!strcmp(nome, "mata")) {
    /* Noite de lua: nuvens ralas. */
    semente = 5; solAlt = 46;
    for (int i = 0; i < 12; i++)
      nuvem(i * 30 + entre(-9, 9), entre(14, 20), 0.9f, entre(6, 10),
            entre(1.4f, 3.4f), 3, 10);
    for (int i = 0; i < 6; i++)
      nuvem(i * 60 + entre(-20, 20), entre(5, 8), 1.9f, entre(1.8f, 3.4f),
            entre(0.4f, 0.8f), 3, 11);
    cirro = 0.3f; cirroEsc = 0.6f; cirroRisco = 3; cirroGira = 1.1f;
  } else if (!strcmp(nome, "sopro")) {
    /* Acima das nuvens, no amanhecer. */
    semente = 23; solAlt = 9;
    float az[] = {-30, 36, -66, 74, 112, -102, 150, -146, 180};
    float al[] = {3.4f, 5.4f, 7.2f, 6.0f, 8.0f, 8.6f, 6.2f, 7.4f, 5.2f};
    for (int i = 0; i < 9; i++)
      nuvem(az[i] + entre(-3, 3), entre(14, 19), -1.4f,
            al[i] * entre(1.0f, 1.4f) + 2, al[i] + 1, 3 + (int)(rnd() * 3), 13);
    for (int i = 0; i < 26; i++)
      nuvem(i * 13.8f + entre(-5, 5), entre(21, 27), -1.6f, entre(8, 13),
            entre(2.0f, 3.0f), 5, 13);
    cirro = 0.95f; cirroEsc = 0.75f; cirroRisco = 3.8f; cirroGira = 0.5f;
  } else {
    fprintf(stderr, "cena desconhecida: %s\n", nome);
    exit(1);
  }
}

int main(int argc, char **argv) {
  if (argc < 4) return 1;
  cena(argv[1]);
  int L = atoi(argv[2]);
  const float grau = PI / 180, baixo = -6 * grau;
  int H = (int)(L * (PI / 2 - baixo) / (2 * PI) + 0.5f);
  sol = vec(0, sinf(solAlt * grau), cosf(solAlt * grau));
  uint8_t *img = malloc(L * H * 3);
#pragma omp parallel for schedule(dynamic, 2)
  for (int j = 0; j < H; j++)
    for (int i = 0; i < L; i++) {
      float r = 0, g = 0, a = 0;
      for (int s = 0; s < 2; s++) {
        float u = (i + 0.25f + 0.5f * s) / L, v = (j + 0.25f + 0.5f * s) / H;
        float el = PI / 2 + (baixo - PI / 2) * v, az = (u - 0.5f) * 2 * PI;
        V d = vec(sinf(az) * cosf(el), sinf(el), cosf(az) * cosf(el));
        float R, G, A;
        marchar(d, &R, &G, &A);
        r += R * 0.5f; g += G * 0.5f; a += A * 0.5f;
      }
      uint8_t *p = img + (j * L + i) * 3;
      p[0] = (uint8_t)(sqrtf(lim(r / 2.0f, 0, 1)) * 255 + 0.5f);
      p[1] = (uint8_t)(sqrtf(lim(g, 0, 1)) * 255 + 0.5f);
      p[2] = (uint8_t)(sqrtf(lim(a, 0, 1)) * 255 + 0.5f);
    }
  FILE *f = fopen(argv[3], "wb");
  fprintf(f, "P6\n%d %d\n255\n", L, H);
  fwrite(img, 1, L * H * 3, f);
  fclose(f);
  return 0;
}
