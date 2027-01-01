import { NoToneMapping, Vector3, WebGLRenderer } from "three";
import { Som } from "../audio/som";
import { NIVEIS } from "../niveis/indice";
import { difAngulo, suave } from "../sim/matematica";
import { Mundo, type Evento } from "../sim/mundo";
import { Robo } from "../sim/robo";
import { Interface } from "../ui/interface";
import { TITULO } from "../ui/icones";
import { CAPITULOS } from "../ui/textos";
import { criarToque } from "../ui/toque";
import { Cena, type Qualidade } from "../vis/cena";
import { PONTO } from "../vis/linha";
import { TEMAS } from "../vis/temas";
import { CameraJogo } from "./camera";
import { Comandos } from "./entrada";
import { carregar, recomecar, salvar } from "./salvo";

const PASSO = 1 / 60;
const EPILOGO = 7;

type Nivel3 = "alta" | "media" | "baixa";

const QUALIDADES: Record<Nivel3, Qualidade & { dpr: number }> = {
  alta: { amostras: 4, sombra: 2048, raioSombra: 70, detalhe: 1, particulas: 1, espelho: true, dpr: 2 },
  media: { amostras: 4, sombra: 1536, raioSombra: 55, detalhe: 0.75, particulas: 0.7, espelho: true, dpr: 1.6 },
  baixa: { amostras: 0, sombra: 1024, raioSombra: 42, detalhe: 0.5, particulas: 0.4, espelho: false, dpr: 1 },
};

const proximoQuadro = () => new Promise<void>((f) => requestAnimationFrame(() => f()));

type Modo = "carga" | "titulo" | "jogo" | "pausa" | "fim";

export class Jogo {
  readonly salvo = carregar();
  readonly comandos: Comandos;
  readonly ui: Interface;
  readonly som = new Som();
  mundo!: Mundo;
  cena!: Cena;
  camera!: CameraJogo;
  modo: Modo = "carga";
  /** Joga sozinho. Serve aos testes no navegador. */
  robo: Robo | null = null;

  private readonly r: WebGLRenderer;
  private capituloAtual = 0;
  private acumulado = 0;
  private antes = 0;
  private readonly posAntes = new Vector3();
  private yawAntes = 0;
  private readonly pos = new Vector3();
  private escala = 1;
  private subidas = 0;
  private lentos = 0;
  private folgados = 0;
  private giroTitulo = 0;

  constructor(
    private readonly tela: HTMLCanvasElement,
    raiz: HTMLElement,
  ) {
    this.r = new WebGLRenderer({
      canvas: tela,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.r.toneMapping = NoToneMapping;
    this.r.info.autoReset = false;
    this.comandos = new Comandos(tela);
    this.ui = new Interface(
      raiz,
      this.salvo,
      {
        jogar: () => this.comecar(),
        capitulo: (n) => void this.irPara(n, 0),
        pausar: () => this.pausar(),
        continuar: () => this.continuar(),
        voltarPonto: () => {
          this.mundo.resgatar();
          this.continuar();
        },
        sair: () => void this.titulo(),
        ajustou: () => this.ajustar(true),
        recomecar: () => {
          recomecar(this.salvo);
          void this.titulo();
        },
        escolherPipa: (id) => {
          this.salvo.pipa = id;
          salvar(this.salvo);
          this.cena.tie.pipa.trocar(id);
        },
        som: (n) => this.som.tocar(n),
      },
      this.comandos.meio,
    );
    criarToque(this.ui.toque, this.comandos);
    this.comandos.aoTrocarMeio = (m) => this.ui.definirMeio(m);
    this.comandos.aoPausar = () => this.pausar();
    this.ajustar(false);

    addEventListener("resize", () => this.redimensionar());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.pausar();
        this.som.pausar(true);
      } else if (this.modo !== "pausa") this.som.pausar(false);
    });
    addEventListener("pointerdown", () => this.som.iniciar(), { capture: true });
    addEventListener("keydown", () => this.som.iniciar(), { capture: true });
    // A placa de vídeo pode tirar a tela do jogo: remonta o capítulo.
    tela.addEventListener("webglcontextlost", (e) => e.preventDefault());
    tela.addEventListener("webglcontextrestored", () => {
      void this.irPara(this.capituloAtual, this.mundo.etapaAtual);
    });
    requestAnimationFrame((t) => this.quadro(t));
  }

  // ------------------------------------------------------------ estados

  async titulo(): Promise<void> {
    const n = Math.min(this.salvo.capitulo, CAPITULOS.length);
    this.comandos.ativo = false;
    this.comandos.soltarMouse();
    await this.montar(n, n === this.salvo.capitulo ? this.salvo.etapa : 0);
    const v = this.mundo.nivel.vitrine;
    const j = this.mundo.jogador;
    j.colocar(this.mundo.noChao(v.pos[0], v.pos[1]), v.yaw);
    j.estado = "chao";
    this.mundo.vento = this.mundo.ventoAlvo = 1;
    this.mundo.vidas.push({ pos: j.pos.clone(), raio: 3000, alvo: 3000, vel: 0 });
    this.posAntes.copy(j.pos);
    this.yawAntes = j.yaw;
    this.giroTitulo = 0;
    this.ui.limparJogo();
    this.ui.trocar("titulo");
    this.som.capitulo(0);
    this.modo = "titulo";
    this.ui.carregando(null);
  }

  /** Sai do título. O capítulo já está carregado atrás do menu. */
  private comecar(): void {
    this.telaCheia();
    this.mundo.reiniciarEtapa();
    this.entrar();
  }

  async irPara(capitulo: number, etapa: number): Promise<void> {
    this.telaCheia();
    this.ui.trocar(null);
    await this.montar(capitulo, etapa);
    this.salvo.capitulo = capitulo;
    this.salvo.etapa = etapa;
    this.salvo.aberto = Math.max(this.salvo.aberto, Math.min(capitulo, CAPITULOS.length));
    salvar(this.salvo);
    this.entrar();
    this.ui.carregando(null);
  }

  private entrar(): void {
    const m = this.mundo;
    m.escuro = 1;
    this.acumulado = 0;
    this.posAntes.copy(m.jogador.pos);
    this.yawAntes = m.jogador.yaw;
    this.cena.tie.recomecar();
    this.camera.recomecar(m);
    this.comandos.limpar();
    this.comandos.ativo = true;
    this.ui.limparJogo();
    this.ui.trocar(null);
    this.som.capitulo(m.nivel.numero);
    this.modo = "jogo";
  }

  private telaCheia(): void {
    if (!matchMedia("(pointer: coarse)").matches || document.fullscreenElement) return;
    try {
      void Promise.resolve(document.documentElement.requestFullscreen?.()).catch(() => {});
    } catch {
      /* sem tela cheia neste aparelho */
    }
  }

  pausar(): void {
    if (this.modo !== "jogo") return;
    this.modo = "pausa";
    this.comandos.ativo = false;
    this.comandos.limpar();
    this.comandos.soltarMouse();
    this.som.pausar(true);
    this.ui.trocar("pausa");
  }

  private continuar(): void {
    this.ui.trocar(null);
    this.som.pausar(false);
    this.comandos.ativo = true;
    this.modo = "jogo";
    this.antes = performance.now();
  }

  // -------------------------------------------------------------- carga

  private async montar(numero: number, etapa: number): Promise<void> {
    this.modo = "carga";
    this.ui.carregando(0);
    await proximoQuadro();
    this.cena?.liberar();
    const nivel = NIVEIS[numero - 1]();
    const m = new Mundo(nivel);
    let relogio = performance.now();
    for (const k of m.terreno.gerar()) {
      if (performance.now() - relogio > 14) {
        this.ui.carregando(k * 0.3);
        await proximoQuadro();
        relogio = performance.now();
      }
    }
    const coletados = new Set(this.salvo.coletados);
    const bonus = this.salvo.coletados.filter((id) => id.includes("oculto")).length;
    m.montar(etapa, coletados, bonus);
    this.mundo = m;
    this.cena = new Cena(this.r, m, TEMAS[nivel.id], this.qualidade(), this.salvo.pipa);
    await this.cena.preparar((k) => this.ui.carregando(0.3 + k * 0.6));
    this.camera = new CameraJogo(this.cena.camera);
    this.capituloAtual = numero;
    this.ajustar(false);
    this.redimensionar();
    await this.cena.aquecer();
    this.ui.carregando(1);
    this.robo = this.robo ? new Robo(m) : null;
  }

  private qualidade(): Qualidade & { dpr: number } {
    const q = this.salvo.ajustes.qualidade;
    if (q !== "auto") return QUALIDADES[q];
    const gl = this.r.getContext();
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const placa = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
    if (/swiftshader|llvmpipe|software/i.test(placa) || mem <= 3) return QUALIDADES.baixa;
    return matchMedia("(pointer: coarse)").matches ? QUALIDADES.media : QUALIDADES.alta;
  }

  private ajustar(gravar: boolean): void {
    const a = this.salvo.ajustes;
    this.comandos.sensibilidade = a.sensibilidade;
    this.comandos.inverteY = a.inverteY;
    this.som.volumes(a.musica, a.efeitos);
    if (this.camera) {
      this.camera.reduzida = a.menosMovimento;
      this.camera.paciencia = this.comandos.meio === "toque" ? 0.7 : 1.3;
    }
    if (gravar) {
      salvar(this.salvo);
      this.escala = 1;
      this.redimensionar();
    }
  }

  private redimensionar(): void {
    if (!this.cena) return;
    const q = this.qualidade();
    const d = Math.min(devicePixelRatio || 1, q.dpr) * this.escala;
    const w = Math.max(2, Math.round(innerWidth * d));
    const h = Math.max(2, Math.round(innerHeight * d));
    this.r.setPixelRatio(1);
    this.r.setSize(w, h, false);
    this.cena.tamanho(w, h);
    this.cena.camera.aspect = w / h;
    this.cena.camera.updateProjectionMatrix();
    if (this.modo === "pausa") this.desenhar(0);
  }

  // --------------------------------------------------------------- laço

  private quadro(t: number): void {
    requestAnimationFrame((q) => this.quadro(q));
    const real = (t - this.antes) / 1000;
    const dt = Math.min(Math.max(real, 0), 0.1);
    this.antes = t;
    this.ui.controle();
    if (this.modo === "titulo") this.quadroTitulo(dt);
    else if (this.modo === "jogo") {
      this.jogar(dt);
      this.desenhar(dt);
      this.ui.quadro(dt);
      this.adaptar(real);
    } else if (this.modo === "fim") this.quadroTitulo(dt);
    else return;
    this.som.quadro(this.mundo, this.cena.camera, this.modo === "jogo");
  }

  private jogar(dt: number): void {
    const m = this.mundo;
    const [ox, oy] = this.comandos.olhar(dt);
    this.camera.olhar(ox, oy);
    this.acumulado += dt;
    while (this.acumulado >= PASSO && this.modo === "jogo") {
      this.acumulado -= PASSO;
      this.passo(m);
    }
  }

  private passo(m: Mundo): void {
    const j = m.jogador;
    this.posAntes.copy(j.pos);
    this.yawAntes = j.yaw;
    const e = this.robo ? this.robo.passo(PASSO) : this.comandos.ler(this.camera.yaw);
    m.passo(PASSO, e);
    this.comandos.consumir();
    const eventos = m.eventos;
    m.eventos = [];
    for (const ev of eventos) {
      this.ui.evento(ev);
      this.som.evento(ev);
      this.cena.efeitos.evento(ev);
      this.camera.evento(ev);
      this.evento(ev);
    }
  }

  /** Roda a simulação sem desenhar. Serve aos testes no navegador. */
  adiantar(segundos: number): void {
    this.robo ??= new Robo(this.mundo);
    for (let i = 0; i < segundos * 60 && this.modo === "jogo"; i++) {
      this.passo(this.mundo);
      this.ui.quadro(PASSO);
    }
    this.posAntes.copy(this.mundo.jogador.pos);
  }

  private evento(e: Evento): void {
    const s = this.salvo;
    switch (e.tipo) {
      case "assobio":
        this.cena.tie.assobiar();
        break;
      case "etapa":
        s.etapa = e.indice;
        salvar(s);
        break;
      case "retalho":
      case "pipaPerdida":
        if (!s.coletados.includes(e.id)) s.coletados.push(e.id);
        salvar(s);
        break;
      case "titulo": {
        const c = CAPITULOS[this.mundo.nivel.numero - 1];
        if (!c) break;
        // O nome do jogo só aparece quando Tiê vê as dunas pela primeira vez.
        this.ui.cartaz(
          c.numero === 1 ? `${TITULO}<small>1. ${c.nome}</small>` : `<small>${c.numero}</small><b>${c.nome}</b>`,
          5.5,
        );
        break;
      }
      case "puxao":
        this.vibrar([30, 90, 30]);
        break;
      case "noPonta":
      case "noDesfeito":
        this.vibrar([60]);
        break;
      case "fim":
        void this.terminar();
        break;
      default:
    }
  }

  private vibrar(p: number[]): void {
    if (this.salvo.ajustes.vibra) navigator.vibrate?.(p);
  }

  private async terminar(): Promise<void> {
    const s = this.salvo;
    const n = this.capituloAtual;
    if (!s.terminados.includes(n)) s.terminados.push(n);
    if (n >= EPILOGO) {
      // História completa: o título volta a mostrar o último capítulo.
      s.capitulo = 1;
      s.etapa = 0;
      salvar(s);
      this.comandos.ativo = false;
      this.comandos.soltarMouse();
      this.modo = "fim";
      this.ui.trocar("fim");
      return;
    }
    await this.irPara(n + 1, 0);
  }

  // ------------------------------------------------------------ desenho

  private desenhar(dt: number): void {
    const m = this.mundo;
    const j = m.jogador;
    const c = this.cena;
    const k = this.acumulado / PASSO;
    if (this.posAntes.distanceToSquared(j.pos) > 25) this.posAntes.copy(j.pos);
    this.pos.lerpVectors(this.posAntes, j.pos, k);
    const yaw = this.yawAntes + difAngulo(this.yawAntes, j.yaw) * k;
    this.camera.quadro(dt, m, this.pos);
    PONTO.value = (2 * Math.tan((c.camera.fov * Math.PI) / 360)) / this.tela.height;
    c.pos.escuro = suave(0, 1, m.escuro);
    c.pos.velocidade = this.salvo.ajustes.menosMovimento ? 0 : 0.8 * suave(19, 38, j.vel.length());
    c.quadro(dt, this.pos, yaw, (1 - k) * PASSO);
    this.r.info.reset();
    c.desenhar();
  }

  /** Atrás do menu: Tiê parada na vitrine do capítulo, câmera girando devagar. */
  private quadroTitulo(dt: number): void {
    const m = this.mundo;
    const c = this.cena;
    const j = m.jogador;
    const v = m.nivel.vitrine;
    m.tempo += dt;
    m.escuro = Math.max(0, m.escuro - dt);
    this.giroTitulo += dt * (this.salvo.ajustes.menosMovimento ? 0 : 1);
    const retrato = c.camera.aspect < 1;
    const a = v.angulo + Math.sin(this.giroTitulo * 0.09) * 0.16;
    const d = v.distancia * (retrato ? 1.5 : 1);
    const alvo = this.pos.copy(j.pos);
    c.camera.position.set(alvo.x + Math.sin(a) * d, alvo.y + v.altura, alvo.z + Math.cos(a) * d);
    const chao = m.chao(c.camera.position.x, c.camera.position.z) + 0.5;
    c.camera.position.y = Math.max(c.camera.position.y, chao);
    // Tiê fica à direita do menu; em pé, no terço de cima.
    const lado = retrato ? 0 : d * 0.3;
    c.camera.lookAt(alvo.x - Math.cos(a) * lado, alvo.y + (retrato ? 0.2 : 1.3), alvo.z + Math.sin(a) * lado);
    if (c.camera.fov !== 46) {
      c.camera.fov = 46;
      c.camera.updateProjectionMatrix();
    }
    c.camera.updateMatrixWorld();
    PONTO.value = (2 * Math.tan((46 * Math.PI) / 360)) / this.tela.height;
    c.pos.escuro = suave(0, 1, m.escuro);
    c.pos.velocidade = 0;
    c.quadro(dt, alvo, j.yaw, 0);
    this.r.info.reset();
    c.desenhar();
  }

  /** Baixa a resolução quando o aparelho não acompanha e sobe se sobrar. */
  private adaptar(real: number): void {
    if (real > 0.25) return;
    if (real > 1 / 48) this.lentos++;
    else this.folgados++;
    if (this.lentos + this.folgados < 50) return;
    const lento = this.lentos > 22;
    const livre = this.lentos <= 1;
    this.lentos = this.folgados = 0;
    if (lento && this.escala > 0.5) {
      this.escala = Math.max(0.5, this.escala * 0.86);
      this.redimensionar();
    } else if (livre && this.escala < 1 && this.subidas < 3) {
      this.subidas++;
      this.escala = Math.min(1, this.escala * 1.1);
      this.redimensionar();
    }
  }

  /** Números para os testes de desempenho. */
  get conta(): { chamadas: number; triangulos: number } {
    const i = this.r.info.render;
    return { chamadas: i.calls, triangulos: i.triangles };
  }
}
