import {
  Color,
  DepthTexture,
  DirectionalLight,
  LessEqualCompare,
  LinearFilter,
  MathUtils,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  UnsignedIntType,
  Vector3,
  WebGLRenderTarget,
  type InstancedMesh,
  type Material,
  type Mesh,
  type WebGLRenderer,
} from "three";
import type { Mundo } from "../sim/mundo";
import { criarAgua } from "./agua";
import { U, criarRuido } from "./base";
import { carregarNuvens, criarCeu } from "./ceu";
import {
  CorrentesVisuais,
  Fitas,
  NoVisual,
  PipasPerdidas,
  Retalhos,
} from "./entidades";
import { Fio } from "./linha";
import { PipasCaidas, criarObjetos } from "./objetos";
import { Efeitos } from "./particulas";
import { Pos } from "./pos";
import type { Tema } from "./temas";
import { TerrenoVisual } from "./terreno";
import { TieVisual } from "./tie";

export interface Qualidade {
  /** Amostras de suavização de bordas. */
  amostras: number;
  sombra: number;
  raioSombra: number;
  /** Multiplica as distâncias de detalhe do terreno. */
  detalhe: number;
  /** Fração das partículas. */
  particulas: number;
}

interface Parte {
  quadro(dt: number, m: Mundo, camera: Vector3): void;
}

/** Junta tudo que se vê em um capítulo. */
export class Cena {
  readonly mundo3d = new Scene();
  readonly camera = new PerspectiveCamera(58, 1, 0.2, 5200);
  readonly pos: Pos;
  readonly sol = new Vector3();
  private readonly luz = new DirectionalLight();
  private readonly terreno: TerrenoVisual;
  private readonly alvoLuz = new Vector3();
  readonly tie: TieVisual;
  readonly efeitos: Efeitos;
  private readonly linha: Fio;
  private readonly partes: Parte[] = [];
  private readonly nos: NoVisual[] = [];
  private readonly antes = new Vector3();
  private readonly camVel = new Vector3();

  constructor(
    r: WebGLRenderer,
    readonly m: Mundo,
    readonly tema: Tema,
    private readonly q: Qualidade,
    pipa: string,
  ) {
    r.shadowMap.enabled = true;
    r.shadowMap.type = PCFShadowMap;
    this.pos = new Pos(r, q.amostras);
    const az = MathUtils.degToRad(tema.sol[0]);
    const alt = MathUtils.degToRad(tema.sol[1]);
    this.sol.set(
      Math.sin(az) * Math.cos(alt),
      Math.sin(alt),
      Math.cos(az) * Math.cos(alt),
    );
    this.terreno = new TerrenoVisual(m.terreno, tema);
    this.aplicarTema(az);
    this.criarSombra();
    this.tie = new TieVisual(pipa, q.detalhe >= 1);
    this.efeitos = new Efeitos(m, tema, q.particulas);
    this.linha = this.criarLinha();
    const fitas = new Fitas(m);
    const retalhos = new Retalhos(m);
    const pipas = new PipasPerdidas(m);
    const caidas = new PipasCaidas(m);
    const correntes = new CorrentesVisuais(m);
    this.partes.push(fitas, retalhos, pipas, caidas, correntes);
    this.nos = m.nos.map((n) => new NoVisual(n, tema.no[0], tema.no[1]));
    this.mundo3d.add(
      this.tie.grupo,
      this.efeitos.grupo,
      this.linha.malha,
      fitas.malha,
      retalhos.grupo,
      pipas.grupo,
      caidas.grupo,
      correntes.grupo,
      criarObjetos(m),
      ...this.nos.map((n) => n.grupo),
    );
  }

  /** A linha do avô, do quarto até o fim do capítulo. */
  private criarLinha(): Fio {
    const c = this.m.caminho;
    const n = Math.ceil(c.total / 2.2);
    const pontos = Array.from({ length: n }, (_, i) => {
      const p = c.ponto((i / (n - 1)) * c.total, new Vector3());
      p.y = Math.max(p.y, this.m.chao(p.x, p.z) + 0.55);
      return p;
    });
    const f = new Fio(n, {
      cor: "#d31f2c",
      largura: 0.042,
      minimo: 1.8,
      emite: 0.5,
      pulsa: true,
      balanca: 0.14,
    });
    f.definir(pontos);
    return f;
  }

  private aplicarTema(azimute: number): void {
    const t = this.tema;
    U.uSol.value.copy(this.sol);
    U.uCeuGiro.value = azimute;
    const pares: [{ value: Color }, Color][] = [
      [U.uCorSol, t.corSol],
      [U.uCorAmb, t.corAmb],
      [U.uCorChao, t.corChao],
      [U.uCeuAlto, t.ceuAlto],
      [U.uCeuMeio, t.ceuMeio],
      [U.uCeuBaixo, t.ceuBaixo],
      [U.uCorHalo, t.halo],
      [U.uNuvemLuz, t.nuvemLuz],
      [U.uNuvemSombra, t.nuvemSombra],
      [U.uCorMorta, t.morta],
    ];
    for (const [u, c] of pares) u.value.copy(c);
    U.uNevoa.value.set(...t.nevoa);
  }

  private criarSombra(): void {
    const { sombra: lado, raioSombra: raio } = this.q;
    const s = this.luz.shadow;
    this.luz.castShadow = true;
    s.mapSize.set(lado, lado);
    const c = s.camera;
    c.left = c.bottom = -raio;
    c.right = c.top = raio;
    c.near = 1;
    c.far = 420;
    c.updateProjectionMatrix();
    const d = new DepthTexture(lado, lado, UnsignedIntType);
    d.compareFunction = LessEqualCompare;
    d.minFilter = LinearFilter;
    d.magFilter = LinearFilter;
    s.map = new WebGLRenderTarget(lado, lado, { depthTexture: d });
    U.uSombraMapa.value = d;
    U.uSombraMatriz.value = s.matrix;
    U.uSombraRaio.value = raio;
    this.mundo3d.add(this.luz, this.luz.target);
  }

  async preparar(progresso: (k: number) => void): Promise<void> {
    U.uRuido.value ??= criarRuido();
    U.uNuvens.value?.dispose();
    U.uNuvens.value = await carregarNuvens(this.tema.ceu);
    for (const k of this.terreno.construir(this.sol)) {
      progresso(k);
      await new Promise((f) => setTimeout(f));
    }
    this.mundo3d.add(this.terreno.grupo, criarCeu(this.tema));
    if (this.terreno.alturas) {
      const agua = criarAgua(this.m.terreno, this.tema, this.terreno.alturas);
      if (agua) this.mundo3d.add(agua);
    }
  }

  /** Compila os shaders antes do primeiro quadro, para não travar depois. */
  async aquecer(r: WebGLRenderer): Promise<void> {
    await r.compileAsync(this.mundo3d, this.camera);
  }

  /** Atualiza o que se move. `tie` e `yaw` já vêm interpolados. */
  quadro(dt: number, tie: Vector3, yaw: number): void {
    const m = this.m;
    const camera = this.camera.position;
    if (dt > 0) {
      this.camVel.copy(camera).sub(this.antes).divideScalar(dt).clampLength(0, 45);
      this.antes.copy(camera);
    }
    U.uTempo.value = m.tempo;
    this.tie.temPipa = (m.sinais.pipa ?? 1) > 0;
    this.tie.quadro(dt, tie, yaw, m);
    this.linha.malha.visible = (m.sinais.linha ?? 1) > 0;
    for (const p of this.partes) p.quadro(dt, m, camera);
    for (const n of this.nos) n.quadro(m.tempo);
    this.efeitos.quadro(dt, tie, this.camVel);
    U.uVento.value = m.vento;
    U.uTie.value.copy(tie);
    m.vidas.forEach((v, i) => {
      U.uVidas.value[i].set(v.pos.x, v.pos.y, v.pos.z, v.raio);
      U.uVidaAnel.value.setComponent(i, 1 - Math.min(1, v.raio / v.alvo) ** 3);
    });
    for (let i = 0; i < 3; i++) {
      const p = m.pulsos[i];
      if (p && p.t < 2.4) {
        U.uPulsos.value[i].set(p.pos.x, p.pos.y, p.pos.z, 1 + p.t * 34);
        U.uPulsoForca.value.setComponent(i, Math.max(0, 1 - p.t / 2.2));
      } else {
        U.uPulsos.value[i].w = -1;
      }
    }

    // A sombra acompanha Tiê, em passos do tamanho de um ponto do mapa.
    const passo = (2 * this.q.raioSombra) / this.q.sombra;
    const a = this.alvoLuz.copy(tie);
    a.x = Math.round(a.x / passo / 8) * passo * 8;
    a.y = Math.round(a.y / passo / 8) * passo * 8;
    a.z = Math.round(a.z / passo / 8) * passo * 8;
    this.luz.target.position.copy(a);
    this.luz.position.copy(a).addScaledVector(this.sol, 210);
    this.terreno.atualizar(this.camera.position, this.q.detalhe);
  }

  desenhar(): void {
    this.pos.render(this.mundo3d, this.camera, this.tema, this.sol, this.m.tempo);
  }

  liberar(): void {
    this.terreno.liberar();
    this.luz.shadow.map?.dispose();
    this.pos.liberar();
    this.mundo3d.traverse((o) => {
      const malha = o as Mesh;
      if (!malha.isMesh) return;
      malha.geometry.dispose();
      (malha.material as Material).dispose();
      (o as InstancedMesh).dispose?.();
    });
  }
}
