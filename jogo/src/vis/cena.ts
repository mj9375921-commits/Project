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
import { aproximar, mistura, suave } from "../sim/matematica";
import { RUAS } from "../niveis/retalhos";
import { ACESO, type Mundo } from "../sim/mundo";
import { criarAgua } from "./agua";
import { Arvoredo } from "./arvoredo";
import { U, criarRuido } from "./base";
import { criarBastidores } from "./bastidores";
import { Casario } from "./casario";
import { carregarNuvens, criarCeu } from "./ceu";
import {
  CorrentesVisuais,
  Fitas,
  NoVisual,
  PipasPerdidas,
  Retalhos,
} from "./entidades";
import { Espelho, REFLETE } from "./espelho";
import { FarolVisual } from "./farol";
import { Fio } from "./linha";
import { MaquinaVisual } from "./maquina";
import { ACENDE, MataVisual, criarDossel } from "./mata";
import { PipasCaidas, Objetos } from "./objetos";
import { NoveloVisual } from "./novelo";
import { criarCristas } from "./ondas";
import { Efeitos } from "./particulas";
import { Pos } from "./pos";
import { Raias } from "./raias";
import type { Luz, Tema } from "./temas";
import { TerrenoVisual } from "./terreno";
import { SoproVisual } from "./sopro";
import { TieVisual } from "./tie";
import { CortantesVisuais, LanternasVisuais, criarFiosDeLuz } from "./vila";

export interface Qualidade {
  /** Amostras de suavização de bordas. */
  amostras: number;
  sombra: number;
  raioSombra: number;
  /** Multiplica as distâncias de detalhe do terreno. */
  detalhe: number;
  /** Fração das partículas. */
  particulas: number;
  /** Água parada espelha os objetos. */
  espelho: boolean;
}

interface Parte {
  /** `atraso` é quanto o desenho está atrás da simulação, em segundos. */
  quadro(dt: number, m: Mundo, camera: Vector3, atraso: number): void;
}

/** Parte que escolhe o que desenhar pelo que a câmera enxerga. */
interface ParteDaVista {
  quadro(dt: number, m: Mundo, camera: PerspectiveCamera): void;
}

const LUZES: [keyof Luz, { value: Color }][] = [
  ["corSol", U.uCorSol],
  ["corAmb", U.uCorAmb],
  ["corChao", U.uCorChao],
  ["ceuAlto", U.uCeuAlto],
  ["ceuMeio", U.uCeuMeio],
  ["ceuBaixo", U.uCeuBaixo],
  ["halo", U.uCorHalo],
  ["nuvemLuz", U.uNuvemLuz],
  ["nuvemSombra", U.uNuvemSombra],
  ["disco", U.uDisco],
];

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
  private readonly daVista: ParteDaVista[] = [];
  private readonly nos: NoVisual[] = [];
  private readonly raias: Raias;
  private readonly espelho: Espelho | null;
  private mudanca = 0;
  private readonly antes = new Vector3();
  private readonly camVel = new Vector3();

  constructor(
    private readonly r: WebGLRenderer,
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
    this.terreno = new TerrenoVisual(m.terreno, tema, m.nivel.mascara?.em);
    this.aplicarTema(az);
    this.criarSombra();
    this.tie = new TieVisual(pipa, q.detalhe >= 1);
    this.efeitos = new Efeitos(m, tema, q.particulas);
    this.linha = this.criarLinha();
    const fitas = new Fitas(m);
    const retalhos = new Retalhos(m);
    const pipas = new PipasPerdidas(m);
    const caidas = new PipasCaidas(m);
    const objetos = new Objetos(m, { mata: ACENDE, cinza: "emite *= vidaEm(vPos).x;" }[tema.terreno as string]);
    this.daVista.push(caidas, objetos);
    const correntes = new CorrentesVisuais(m);
    this.raias = new Raias(m, this.efeitos.estouros);
    const farol = new FarolVisual(m);
    const lanternas = new LanternasVisuais(m);
    const cortantes = new CortantesVisuais(m);
    this.partes.push(fitas, retalhos, pipas, correntes, this.raias, farol, lanternas, cortantes);
    this.nos = m.nos.map((n) => new NoVisual(n, tema.no[0], tema.no[1]));
    const solidos = [
      this.tie.grupo,
      this.linha.malha,
      pipas.grupo,
      caidas.grupo,
      this.raias.grupo,
      objetos.grupo,
      ...this.nos.map((n) => n.grupo),
    ];
    this.mundo3d.add(this.efeitos.grupo, fitas.malha, retalhos.grupo, correntes.grupo, farol.grupo, ...solidos);
    this.mundo3d.add(lanternas.grupo, cortantes.grupo, criarFiosDeLuz(m));
    if (tema.terreno === "morro") {
      const casario = new Casario(m, RUAS);
      const maquina = new MaquinaVisual(m.objetos.find((o) => o.tipo === "maquina")!.pos);
      this.partes.push(casario, maquina);
      this.mundo3d.add(casario.grupo, maquina.grupo, maquina.fios);
    }
    if (m.objetos.some((o) => o.tipo === "arvore")) {
      const arvoredo = new Arvoredo(m, tema.terreno === "mata");
      this.daVista.push(arvoredo);
      this.mundo3d.add(arvoredo.grupo);
    }
    if (tema.terreno === "mata") {
      const mata = new MataVisual(m, Math.min(1, q.detalhe));
      this.daVista.push(mata);
      this.mundo3d.add(mata.grupo, criarDossel(m));
    }
    if (tema.terreno === "cinza") {
      const novelo = new NoveloVisual(m, this.sol, Math.min(1, q.detalhe), [this.tie.grupo, this.nos[0].grupo]);
      this.daVista.push(novelo);
      this.mundo3d.add(novelo.grupo, criarBastidores(m, q.detalhe));
    }
    if (tema.terreno === "nuvem") {
      const sopro = new SoproVisual(m, this.tie, q.detalhe);
      this.daVista.push(sopro);
      this.mundo3d.add(sopro.grupo);
    }
    const cristas = criarCristas(m);
    if (cristas) this.mundo3d.add(cristas);
    const e = m.nivel.espelho;
    this.espelho = e && q.espelho ? new Espelho(e) : null;
    for (const s of solidos) s.traverse((o) => o.layers.enable(REFLETE));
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
    for (const l of U.uLuzPos.value) l.w = 0;
    U.uSol.value.copy(this.sol);
    U.uCeuGiro.value = azimute;
    U.uCorMorta.value.copy(t.morta);
    U.uVidaBase.value = t.vida;
    U.uResto.value.set(...(t.resto ?? [0.45, 0]));
    U.uNevoa.value.set(...t.nevoa);
    this.iluminar(0);
  }

  /** Mistura a luz do começo com a de depois. `k` vai de 0 a 1. */
  private iluminar(k: number): void {
    const a = this.tema;
    const b = a.depois ?? a;
    for (const [nome, u] of LUZES) u.value.lerpColors(a[nome], b[nome], k);
    U.uEstrelas.value = mistura(a.estrelas, b.estrelas, k);
    U.uNevoa.value.x = mistura(a.nevoa[0], a.depois?.nevoa ?? a.nevoa[0], k);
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
  async aquecer(): Promise<void> {
    await this.r.compileAsync(this.mundo3d, this.camera);
  }

  /** Atualiza o que se move. `tie` e `yaw` já vêm interpolados. */
  quadro(dt: number, tie: Vector3, yaw: number, atraso: number): void {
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
    const ate = (m.sinais.linhaAte ?? m.caminho.total) / m.caminho.total;
    this.linha.malha.geometry.setDrawRange(0, Math.round(ate * (this.linha.maximo - 1)) * 6);
    for (const p of this.partes) p.quadro(dt, m, camera, atraso);
    for (const p of this.daVista) p.quadro(dt, m, this.camera);
    for (const n of this.nos) n.quadro(m.tempo);
    this.efeitos.quadro(dt, tie, this.camVel);
    U.uVento.value = m.vento;
    this.pos.branco = m.sinais.claro ?? 0;
    const depois = m.sinais.depois ?? 0;
    if (this.mudanca !== depois) {
      this.mudanca = aproximar(this.mudanca, depois, dt / 6);
      this.iluminar(suave(0, 1, this.mudanca));
    }
    U.uTie.value.copy(tie);
    U.uVidas.value.forEach((u, i) => {
      const v = m.vidas[i];
      if (!v) {
        u.w = -1;
        return;
      }
      u.set(v.pos.x, v.pos.y, v.pos.z, v.raio);
      U.uVidaAnel.value[i] = 1 - Math.min(1, v.raio / v.alvo) ** 3;
    });
    for (let i = 0; i < 3; i++) {
      const p = m.pulsos[i];
      if (p && p.t < 2.4) {
        U.uPulsos.value[i].set(p.pos.x, p.pos.y, p.pos.z, 1 + p.t * 34);
        U.uPulsoForca.value.setComponent(i, Math.max(0, 1 - p.t / 2.2));
      } else {
        U.uPulsos.value[i].w = -1;
      }
      const t = p?.t ?? ACESO.dura;
      if (p) U.uAcende.value[i].set(p.pos.x, p.pos.y, p.pos.z, Math.min(ACESO.alcance, t * ACESO.vel));
      U.uAcendeForca.value.setComponent(i, suave(ACESO.dura, ACESO.dura * 0.66, t));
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

  tamanho(w: number, h: number): void {
    this.pos.tamanho(w, h);
    this.espelho?.tamanho(w, h);
  }

  desenhar(): void {
    this.espelho?.quadro(this.r, this.mundo3d, this.camera);
    this.pos.render(this.mundo3d, this.camera, this.tema, this.sol, this.m.tempo);
  }

  liberar(): void {
    this.terreno.liberar();
    this.espelho?.liberar();
    this.raias.liberar();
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
