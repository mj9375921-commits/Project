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
  type WebGLRenderer,
} from "three";
import type { Mundo } from "../sim/mundo";
import { criarAgua } from "./agua";
import { U, criarRuido } from "./base";
import { carregarNuvens, criarCeu } from "./ceu";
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
    this.mundo3d.add(this.tie.grupo);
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

  /** Atualiza o que se move. `tie` e `yaw` já vêm interpolados. */
  quadro(dt: number, tie: Vector3, yaw: number): void {
    const m = this.m;
    this.tie.quadro(dt, tie, yaw, m);
    U.uTempo.value = m.tempo;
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
  }
}
