import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CustomBlending,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  Vector3,
  Vector4,
  type ShaderMaterial,
} from "three";
import { amortecer, limitar, sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { U, criarMaterial } from "./base";
import type { Tema } from "./temas";

const quadrado = (g: InstancedBufferGeometry): void => {
  g.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
};

/** Formas de partícula. O número vai para o shader. */
export const Tipo = { nuvem: 0, grao: 1, pano: 2, luz: 3 } as const;

const MAX = 900;

/** Estouros curtos: areia, espuma, faíscas, pedaços de pano. */
export class Estouros {
  readonly malha: Mesh;
  private readonly atributos: InstancedBufferAttribute[] = [];
  private proxima = 0;
  private sujoDe = MAX;
  private sujoAte = -1;
  private agora = 0;
  private readonly r = sorteio(99);

  constructor(nivelAgua: number) {
    const g = new InstancedBufferGeometry();
    quadrado(g);
    g.instanceCount = MAX;
    for (let i = 0; i < 4; i++) {
      const a = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
      a.setUsage(DynamicDrawUsage);
      this.atributos.push(a);
      g.setAttribute(["aPos", "aVel", "aCor", "aMais"][i], a);
    }
    for (let i = 0; i < MAX; i++) this.atributos[3].setX(i, -99);
    this.malha = new Mesh(
      g,
      criarMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        uniforms: { uNivel: { value: nivelAgua } },
        vertexShader: /* glsl */ `
attribute vec4 aPos;   // posição, tamanho
attribute vec4 aVel;   // velocidade, gravidade
attribute vec4 aCor;   // cor, brilho próprio
attribute vec4 aMais;  // nascimento, vida, tipo, sorte
uniform float uNivel;
varying vec2 vQ;
varying vec4 vCor;
varying float vT, vTipo, vSorte, vAcima;
varying vec3 vPos;
void main() {
  float idade = uTempo - aMais.x;
  float t = idade / aMais.y;
  vT = t;
  vTipo = aMais.z;
  vSorte = aMais.w;
  vCor = aCor;
  vQ = position.xy;
  if (t < 0.0 || t > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float freio = vTipo < 0.5 ? 2.6 : vTipo < 1.5 ? 0.9 : 2.0;
  float anda = (1.0 - exp(-freio * idade)) / freio;
  vec3 p = aPos.xyz + aVel.xyz * anda;
  p.y -= 0.5 * aVel.w * idade * idade;
  vec3 v = aVel.xyz * exp(-freio * idade) - vec3(0.0, aVel.w * idade, 0.0);
  p += vec3(0.6, 0.15, 0.9) * uVento * idade * idade * (vTipo < 0.5 ? 1.2 : 0.3);
  vec3 dir = mat3(viewMatrix) * v;
  vec4 c = viewMatrix * vec4(p, 1.0);
  float tam = aPos.w;
  vec2 q = position.xy;
  if (vTipo < 0.5) {
    tam *= 0.45 + 1.9 * sqrt(t);
    float g = vSorte * 6.28 + t * (vSorte - 0.5) * 2.0;
    q = mat2(cos(g), -sin(g), sin(g), cos(g)) * q;
  } else if (vTipo < 1.5 || vTipo > 2.5) {
    // Grão e faísca esticam na direção em que voam.
    float vel = length(dir.xy);
    vec2 d = vel > 0.01 ? dir.xy / vel : vec2(1.0, 0.0);
    float estica = vTipo < 1.5 ? 1.0 + min(vel * 0.16, 5.0) : 1.0 + min(vel * 0.1, 2.0);
    q = d * q.x * estica + vec2(-d.y, d.x) * q.y;
    tam *= 1.0 - t * t * 0.7;
  } else {
    // Pano: gira em torno de si, mostrando frente e verso.
    float g = vSorte * 6.28 + uTempo * (3.0 + 5.0 * vSorte);
    q.x *= cos(g);
    q = mat2(cos(g * 0.6), -sin(g * 0.6), sin(g * 0.6), cos(g * 0.6)) * q;
    tam *= smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.75, 1.0, t));
  }
  c.xy += q * tam;
  vPos = p;
  // Altura deste canto sobre a água, para a nuvem não ser cortada por ela.
  vAcima = (p.y - uNivel + (viewMatrix[1][0] * q.x + viewMatrix[1][1] * q.y) * tam) / tam;
  gl_Position = projectionMatrix * c;
}`,
        fragmentShader: /* glsl */ `
varying vec2 vQ;
varying vec4 vCor;
varying float vT, vTipo, vSorte, vAcima;
varying vec3 vPos;
void main() {
  float d = length(vQ);
  vec3 luz = uCorSol * 0.62 + uCorAmb * 0.85;
  vec3 cor = vCor.rgb * luz;
  float a;
  if (vTipo < 0.5) {
    float m = texture2D(uRuido, vQ * 0.16 + vSorte * 7.0).g;
    a = smoothstep(1.0, 0.1, d + (m - 0.5) * 0.9) * (1.0 - vT) * (1.0 - vT) * smoothstep(0.0, 0.06, vT);
    a *= 0.5 * smoothstep(0.4, 2.2, distance(cameraPosition, vPos)) * smoothstep(0.0, 0.6, vAcima);
  } else if (vTipo < 1.5) {
    a = smoothstep(1.0, 0.35, d) * (1.0 - vT * vT);
  } else if (vTipo < 2.5) {
    if (abs(vQ.x) > 0.92 || abs(vQ.y) > 0.92) discard;
    a = 1.0;
  } else {
    a = exp(-d * d * 4.5) * (1.0 - vT);
  }
  if (a < 0.004) discard;
  cor += vCor.rgb * vCor.a * 4.0;
  cor = nevoa(cor, vPos);
  // Luz soma, o resto cobre.
  float cobre = vTipo > 2.5 ? 0.0 : 1.0;
  gl_FragColor = vec4(cor * a, a * cobre);
}`,
      }),
    );
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 22;
  }

  soltar(
    tipo: number,
    p: Vector3,
    vel: Vector3,
    vida: number,
    tam: number,
    cor: Color,
    brilho = 0,
    grav = 0,
  ): void {
    const i = this.proxima;
    this.proxima = (i + 1) % MAX;
    const [a, b, c, d] = this.atributos;
    a.setXYZW(i, p.x, p.y, p.z, tam);
    b.setXYZW(i, vel.x, vel.y, vel.z, grav);
    c.setXYZW(i, cor.r, cor.g, cor.b, brilho);
    d.setXYZW(i, this.agora, vida, tipo, this.r());
    this.sujoDe = Math.min(this.sujoDe, i);
    this.sujoAte = Math.max(this.sujoAte, i);
  }

  /** Estouro em volta de um ponto. */
  estourar(
    tipo: number,
    p: Vector3,
    quantos: number,
    forca: number,
    sobe: number,
    o: { vida: number; tam: number; cor: Color; brilho?: number; grav?: number; espalha?: number },
  ): void {
    const r = this.r;
    for (let i = 0; i < quantos; i++) {
      const a = r() * Math.PI * 2;
      const k = Math.sqrt(r()) * forca;
      const e = o.espalha ?? 0.2;
      pp.set(p.x + (r() - 0.5) * e, p.y + r() * e * 0.5, p.z + (r() - 0.5) * e);
      vv.set(Math.cos(a) * k, sobe * (0.35 + 0.9 * r()), Math.sin(a) * k);
      this.soltar(tipo, pp, vv, o.vida * (0.6 + 0.7 * r()), o.tam * (0.6 + 0.8 * r()), o.cor, o.brilho, o.grav);
    }
  }

  quadro(tempo: number): void {
    this.agora = tempo;
    if (this.sujoAte < 0) return;
    for (const a of this.atributos) {
      a.clearUpdateRanges();
      a.addUpdateRange(this.sujoDe * 4, (this.sujoAte - this.sujoDe + 1) * 4);
      a.needsUpdate = true;
    }
    this.sujoDe = MAX;
    this.sujoAte = -1;
  }
}

const pp = new Vector3();
const vv = new Vector3();

/** Pó no ar em volta da câmera. Com velocidade, vira risco de vento. */
export class Poeira {
  readonly malha: Mesh;
  private readonly deriva = new Vector3();
  private readonly ar = new Vector3();
  private readonly sobe: number;

  constructor(tema: Tema, fracao: number) {
    const n = Math.round(tema.poeira.quantidade * fracao);
    const g = new InstancedBufferGeometry();
    quadrado(g);
    const base = new Float32Array(n * 4);
    const r = sorteio(41);
    for (let i = 0; i < base.length; i++) base[i] = r();
    g.setAttribute("aBase", new InstancedBufferAttribute(base, 4));
    g.instanceCount = n;
    this.malha = new Mesh(
      g,
      criarMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        uniforms: {
          uDeriva: { value: this.deriva },
          uAr: { value: this.ar },
          uCor: { value: tema.poeira.cor },
          uTam: { value: tema.poeira.tamanho },
          uPisca: { value: tema.poeira.pisca },
        },
        vertexShader: /* glsl */ `
attribute vec4 aBase;
uniform vec3 uDeriva, uAr;
uniform float uTam, uPisca;
varying vec2 vQ;
varying float vA;
varying vec3 vPos;
void main() {
  const float L = 44.0;
  vec3 b = aBase.xyz * L + uDeriva * (0.7 + 0.6 * aBase.w);
  b += vec3(sin(uTempo * 0.7 + aBase.w * 40.0), sin(uTempo * 0.5 + aBase.w * 70.0) * 0.6, cos(uTempo * 0.6 + aBase.w * 50.0)) * 0.7;
  vec3 p = cameraPosition + mod(b - cameraPosition, L) - L * 0.5;
  vec4 c = viewMatrix * vec4(p, 1.0);
  // Pó vira risco com a velocidade. Vaga-lume continua ponto.
  vec3 d = mat3(viewMatrix) * uAr * 0.022 * (1.0 - uPisca);
  float comp = length(d.xy);
  vec2 dir = comp > 1e-4 ? d.xy / comp : vec2(1.0, 0.0);
  float tam = uTam * (0.4 + aBase.w);
  float fino = tam / (tam + comp * 0.6);
  vec2 q = dir * position.x * (tam + comp) + vec2(-dir.y, dir.x) * position.y * tam * mix(0.55, 1.0, fino);
  c.xy += q;
  vQ = position.xy;
  vPos = p;
  float dist = -c.z;
  float pisca = mix(1.0, pow(max(sin(uTempo * (0.8 + aBase.w * 1.7) + aBase.w * 90.0), 0.0), 3.0), uPisca);
  vA = smoothstep(0.6, 3.0, dist) * (1.0 - smoothstep(14.0, 22.0, dist)) * pisca * mix(0.35, 1.0, fino);
  gl_Position = projectionMatrix * c;
}`,
        fragmentShader: /* glsl */ `
uniform vec3 uCor;
uniform float uPisca;
varying vec2 vQ;
varying float vA;
varying vec3 vPos;
void main() {
  float a = vA * exp(-dot(vQ, vQ) * 3.6);
  if (a < 0.006) discard;
  gl_FragColor = vec4(uCor * a * (0.6 + 2.4 * uPisca), a * 0.3 * (1.0 - uPisca));
}`,
      }),
    );
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 23;
    this.sobe = tema.poeira.sobe;
  }

  /** `vel` é a velocidade da câmera. */
  quadro(dt: number, vento: number, vel: Vector3): void {
    const t = U.uTempo.value;
    vv.set(1.2 + Math.sin(t * 0.3), 0, 2.6).multiplyScalar(vento * 1.5);
    vv.y = this.sobe;
    this.deriva.addScaledVector(vv, dt);
    vv.sub(vel);
    const k = 1 - Math.exp(-8 * dt);
    this.ar.lerp(vv, k);
  }
}

const SEG = 130;
const COL = 5;

/** Marca que o escorregão deixa no chão. */
export class Rastro {
  readonly malha: Mesh;
  private readonly pos = new Float32Array(SEG * COL * 3);
  private readonly dados = new Float32Array(SEG * COL * 4);
  private cabeca = 0;
  private resta = 0;
  private readonly ultimo = new Vector3(1e9, 0, 0);
  private aberto = false;

  constructor(cor: Color, brilho: number) {
    const g = new BufferGeometry();
    const ix: number[] = [];
    for (let i = 0; i < SEG; i++) {
      const a = i * COL;
      const b = ((i + 1) % SEG) * COL;
      for (let c = 0; c < COL - 1; c++) {
        ix.push(a + c, a + c + 1, b + c, a + c + 1, b + c + 1, b + c);
      }
      for (let c = 0; c < COL; c++) this.dados[(a + c) * 4 + 1] = -99;
    }
    const p = new BufferAttribute(this.pos, 3);
    const d = new BufferAttribute(this.dados, 4);
    p.setUsage(DynamicDrawUsage);
    d.setUsage(DynamicDrawUsage);
    g.setAttribute("position", p);
    g.setAttribute("aDados", d);
    g.setIndex(ix);
    const mat: ShaderMaterial = criarMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
      uniforms: { uCor: { value: cor }, uClaro: { value: brilho } },
      vertexShader: /* glsl */ `
attribute vec4 aDados; // través -1..1, nascimento, força, comprimento
varying vec3 vPos;
varying vec4 vD;
void main() {
  vPos = position;
  vD = aDados;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`,
      fragmentShader: /* glsl */ `
uniform vec3 uCor;
uniform float uClaro;
varying vec3 vPos;
varying vec4 vD;
void main() {
  float idade = uTempo - vD.y;
  float a = vD.z * (1.0 - smoothstep(1.2, 7.0, idade)) * smoothstep(0.0, 0.1, idade);
  if (a < 0.01) discard;
  float x = vD.x;
  float ruga = texture(uRuido, vec2(x * 0.3, vD.w * 0.11)).g - 0.5;
  float fundo = smoothstep(0.75, 0.2, abs(x + ruga * 0.5));
  float borda = exp(-pow((abs(x + ruga * 0.3) - 0.74) * 6.0, 2.0));
  vec3 luz = uCorSol * 0.8 + uCorAmb * 0.9;
  vec3 cor = uCor * luz * mix(0.62, 1.18, borda);
  float alfa = a * max(fundo * mix(0.34, 0.75, uClaro), borda * 0.6);
  cor = mix(cor, uCor * luz * 1.25, uClaro);
  gl_FragColor = vec4(nevoa(viver(cor, vPos), vPos), alfa * smoothstep(1.0, 0.86, abs(x)));
}`,
    });
    this.malha = new Mesh(g, mat);
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 5;
  }

  /** Chame a cada passo. `forca` zero interrompe a marca. */
  quadro(m: Mundo, p: Vector3, vel: Vector3, forca: number): void {
    if (forca <= 0) {
      if (this.aberto) this.novo(m, p, vel, 0);
      this.aberto = false;
      return;
    }
    const d = this.ultimo.distanceTo(p);
    if (!this.aberto) this.novo(m, p, vel, 0);
    else if (d > 0.5) {
      this.resta += d;
      this.novo(m, p, vel, forca);
    }
    this.aberto = true;
  }

  private novo(m: Mundo, p: Vector3, vel: Vector3, forca: number): void {
    const t = m.terreno;
    const h = Math.hypot(vel.x, vel.z) || 1;
    const lx = vel.z / h;
    const lz = -vel.x / h;
    const larg = 0.34 + 0.24 * limitar(h / 24, 0, 1);
    const i = this.cabeca;
    for (let c = 0; c < COL; c++) {
      const u = (c / (COL - 1)) * 2 - 1;
      const k = i * COL + c;
      const x = p.x + lx * u * larg;
      const z = p.z + lz * u * larg;
      this.pos[k * 3] = x;
      this.pos[k * 3 + 1] = Math.max(t.altura(x, z), t.agua ?? -1e9) + 0.025;
      this.pos[k * 3 + 2] = z;
      this.dados[k * 4] = u;
      this.dados[k * 4 + 1] = m.tempo;
      this.dados[k * 4 + 2] = forca;
      this.dados[k * 4 + 3] = this.resta;
      // O trecho seguinte do anel ainda guarda a marca velha: apaga.
      const s = (((i + 1) % SEG) * COL + c) * 4;
      this.dados[s + 1] = -99;
    }
    this.cabeca = (i + 1) % SEG;
    this.ultimo.copy(p);
    const g = this.malha.geometry;
    g.getAttribute("position").needsUpdate = true;
    g.getAttribute("aDados").needsUpdate = true;
  }
}

const cima = new Vector3();
const lado = new Vector3();
const ponto = new Vector3();
const FOGOS = ["#ffb03a", "#ff5a4a", "#58d6ff", "#8dff8a", "#ff86c8", "#ffe9a8"].map((h) => new Color(h));

/** Liga os acontecimentos da simulação às partículas. */
export class Efeitos {
  readonly grupo = new Group();
  readonly estouros: Estouros;
  private readonly poeira: Poeira;
  private readonly rastro: Rastro;
  private readonly r = sorteio(7);
  private conta = 0;
  private forca = 0;
  private readonly chao: Color;
  /** Lugar do último fogo e quanto do clarão dele ainda resta. */
  private readonly clarao = new Vector4();
  private readonly corClarao = new Color();
  private readonly espuma = new Color("#eafcff");
  private readonly ouro = new Color("#ffd98a");
  private readonly pano = ["#f7ecd4", "#e9b44c", "#5f8fbd", "#ef8f6b", "#8fb58a", "#f3c5cf"].map(
    (c) => new Color(c),
  );

  constructor(
    private readonly m: Mundo,
    tema: Tema,
    private readonly fracao: number,
  ) {
    this.estouros = new Estouros(m.nivel.espelho?.altura ?? m.nivel.agua ?? -1e6);
    this.chao = tema.po;
    this.poeira = new Poeira(tema, fracao);
    this.rastro = new Rastro(tema.po, tema.rastroClaro);
    this.grupo.add(this.rastro.malha, this.estouros.malha, this.poeira.malha);
  }

  quadro(dt: number, tie: Vector3, camVel: Vector3): void {
    const m = this.m;
    const j = m.jogador;
    this.estouros.quadro(m.tempo);
    this.poeira.quadro(dt, m.vento, camVel);
    if (this.clarao.w > 0) {
      // O fogo clareia os telhados embaixo dele.
      this.clarao.w = Math.max(0, this.clarao.w - dt * 1.5);
      U.uLuzPos.value[0].set(this.clarao.x, this.clarao.y, this.clarao.z, this.clarao.w > 0 ? 190 : 0);
      U.uLuzCor.value[0].copy(this.corClarao).multiplyScalar(130 * this.clarao.w ** 2);
    }

    const desliza = j.estado === "escorregando" && j.velH > 3;
    const noTerreno = desliza && Math.abs(tie.y - m.chao(tie.x, tie.z)) < 0.25;
    this.forca = amortecer(this.forca, noTerreno ? limitar(j.velH / 14, 0.25, 1) : 0, 10, dt);
    this.rastro.quadro(m, tie, j.vel, noTerreno ? this.forca : 0);
    if (desliza) this.jatoDeAreia(dt, tie);
    else if (j.estado === "chao" && j.velH > 6) {
      this.conta += dt * 9 * this.fracao;
      while (this.conta > 1) {
        this.conta--;
        ponto.set(tie.x, tie.y + 0.05, tie.z);
        this.estouros.estourar(Tipo.nuvem, ponto, 1, 0.5, 0.5, { vida: 0.7, tam: 0.13, cor: this.cor() });
      }
    }
  }

  private cor(): Color {
    return this.m.jogador.molhado ? this.espuma : this.chao;
  }

  private jatoDeAreia(dt: number, tie: Vector3): void {
    const j = this.m.jogador;
    const r = this.r;
    const k = limitar(j.velH / 24, 0, 1.3);
    const curva = Math.abs(j.inclina);
    this.conta += dt * (30 + 90 * k) * (0.6 + curva) * this.fracao;
    lado.set(j.vel.z, 0, -j.vel.x).normalize();
    while (this.conta > 1) {
      this.conta--;
      // O jato sai por fora da curva.
      const s = r() < 0.5 + 0.5 * Math.sign(j.inclina) * Math.min(1, curva * 1.6) ? -1 : 1;
      const f = (1.2 + 3.4 * k * r()) * (0.5 + curva);
      cima.copy(lado).multiplyScalar(s * f);
      cima.addScaledVector(j.vel, 0.28 + 0.2 * r());
      cima.y += 1 + (1.5 + 3 * k) * r() * (0.55 + curva);
      ponto.copy(tie).addScaledVector(lado, s * 0.16).addScaledVector(j.vel, -0.012 * r());
      ponto.y += 0.06;
      if (r() < 0.6) {
        this.estouros.soltar(Tipo.grao, ponto, cima, 0.35 + 0.45 * r(), 0.012 + 0.018 * r(), this.cor(), 0.02, 12);
      } else {
        cima.multiplyScalar(0.7);
        this.estouros.soltar(Tipo.nuvem, ponto, cima, 0.5 + 0.7 * r(), 0.14 + 0.24 * k * r(), this.cor());
      }
    }
  }

  /** Flor de fogo: uma casca redonda que abre, pende e se apaga. */
  private fogo(pos: Vector3, cor: number): void {
    const r = this.r;
    const n = Math.round(95 * this.fracao);
    const tom = FOGOS[cor];
    const miolo = FOGOS[(cor + 2) % FOGOS.length];
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n;
      const a = i * 2.39996;
      const k = Math.sqrt(1 - y * y);
      const dentro = i % 4 === 0;
      const f = dentro ? 17 : 32 + r() * 4;
      cima.set(Math.cos(a) * k * f, y * f, Math.sin(a) * k * f);
      this.estouros.soltar(Tipo.luz, pos, cima, 1.5 + r() * 0.9, 0.5 + r() * 0.4, dentro ? miolo : tom, 1.5, 5);
    }
    this.clarao.set(pos.x, pos.y, pos.z, 1);
    this.corClarao.copy(tom);
  }

  /** Reage a um acontecimento do mundo. */
  evento(e: Mundo["eventos"][number]): void {
    const s = this.estouros;
    const f = this.fracao;
    const q = (n: number) => Math.max(2, Math.round(n * f));
    const j = this.m.jogador;
    const c = this.cor();
    switch (e.tipo) {
      case "pulo":
        s.estourar(Tipo.nuvem, j.pos, q(6), 1.6, 0.6, { vida: 0.7, tam: 0.2, cor: c });
        break;
      case "pouso": {
        const k = limitar(e.forca / 22, 0.15, 1);
        s.estourar(Tipo.nuvem, e.pos, q(6 + 14 * k), 2 + 4 * k, 0.9 * k, { vida: 1, tam: 0.2 + 0.3 * k, cor: c });
        s.estourar(Tipo.grao, e.pos, q(20 * k), 3.5 * k, 4 * k, { vida: 0.6, tam: 0.022, cor: c, grav: 12 });
        break;
      }
      case "deslizePerfeito":
        s.estourar(Tipo.luz, e.pos, q(14), 4, 3, { vida: 0.6, tam: 0.09, cor: this.ouro, brilho: 0.7, grav: 6 });
        break;
      case "quique":
        for (const cor of this.pano) {
          s.estourar(Tipo.pano, e.pos, q(3), 4, 5, { vida: 1.1, tam: 0.07, cor, grav: 7 });
        }
        break;
      case "rajada":
        s.estourar(Tipo.nuvem, e.pos, q(12), 3.5, -1.5, { vida: 0.8, tam: 0.4, cor: this.espuma });
        s.estourar(Tipo.pano, e.pos, q(2), 2, -1, { vida: 1.3, tam: 0.06, cor: this.pano[e.resta % 6], grav: 4 });
        break;
      case "fita":
        s.estourar(Tipo.luz, e.pos, q(9), 3, 3, { vida: 0.6, tam: 0.1, cor: this.ouro, brilho: 0.9, grav: 3 });
        break;
      case "retalho":
      case "pipaPerdida":
        for (const cor of this.pano) {
          s.estourar(Tipo.pano, e.pos, q(6), 4.5, 5.5, { vida: 2.2, tam: 0.08, cor, grav: 4 });
        }
        s.estourar(Tipo.luz, e.pos, q(24), 5, 4, { vida: 1.1, tam: 0.12, cor: this.ouro, brilho: 1.2, grav: 2 });
        break;
      case "corte":
        s.estourar(Tipo.pano, e.pos, q(7), 3, 3, { vida: 1.4, tam: 0.07, cor: this.pano[0], grav: 6 });
        s.estourar(Tipo.luz, e.pos, q(8), 5, 3, { vida: 0.35, tam: 0.06, cor: this.espuma, brilho: 1, grav: 4 });
        break;
      case "noPonta":
      case "noDesfeito": {
        const n = e.tipo === "noDesfeito" ? 60 : 18;
        ponto.copy(e.pos).setY(e.pos.y + 1);
        s.estourar(Tipo.luz, ponto, q(n), 9, 9, {
          vida: 1.3, tam: 0.16, cor: new Color("#ff6a70"), brilho: 1.1, grav: 5, espalha: 2,
        });
        break;
      }
      case "trilho":
        if (e.entrou) s.estourar(Tipo.luz, j.pos, q(8), 2, 2, { vida: 0.4, tam: 0.06, cor: this.ouro, brilho: 1, grav: 8 });
        break;
      case "lanterna":
        s.estourar(Tipo.luz, e.pos, q(46), 7, 9, { vida: 1.6, tam: 0.085, cor: this.ouro, brilho: 0.8, grav: 3, espalha: 1 });
        break;
      case "fogo":
        this.fogo(e.pos, e.cor);
        break;
      case "acordou":
        s.estourar(Tipo.luz, e.pos, q(30), 5, 6, { vida: 1.4, tam: 0.14, cor: this.espuma, brilho: 0.6, espalha: 5 });
        break;
      default:
    }
  }
}
