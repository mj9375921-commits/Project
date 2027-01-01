import { limitar } from "../sim/matematica";
import type { Entrada } from "../sim/jogador";

export type Meio = "teclado" | "toque" | "controle";

type Acao = "pular" | "escorregar" | "assobiar";

const TECLAS: Record<string, Acao | "cima" | "baixo" | "esquerda" | "direita"> = {
  KeyW: "cima",
  ArrowUp: "cima",
  KeyS: "baixo",
  ArrowDown: "baixo",
  KeyA: "esquerda",
  ArrowLeft: "esquerda",
  KeyD: "direita",
  ArrowRight: "direita",
  Space: "pular",
  ShiftLeft: "escorregar",
  ShiftRight: "escorregar",
  KeyC: "escorregar",
  KeyE: "assobiar",
  KeyF: "assobiar",
  KeyQ: "assobiar",
};

const ACOES: Acao[] = ["pular", "escorregar", "assobiar"];

/** Junta teclado, mouse, controle e toque em um comando só. */
export class Comandos {
  /** Último meio usado: as dicas mudam de desenho com ele. */
  meio: Meio = matchMedia("(pointer: coarse)").matches ? "toque" : "teclado";
  sensibilidade = 1;
  inverteY = false;
  aoPausar: () => void = () => {};
  aoTrocarMeio: (m: Meio) => void = () => {};
  /** Só captura o mouse e as teclas durante o jogo. */
  ativo = false;

  private readonly teclas = new Set<string>();
  /** Toque curto entre dois quadros também conta. */
  private readonly batida: Record<Acao, boolean> = {
    pular: false,
    escorregar: false,
    assobiar: false,
  };
  private readonly dedo: Record<Acao, boolean> = { ...this.batida };
  private readonly alavanca = { x: 0, y: 0 };
  private olhaX = 0;
  private olhaY = 0;
  private arrasta: number | null = null;
  private antesPausa = false;

  constructor(private readonly tela: HTMLElement) {
    addEventListener("keydown", (e) => {
      if (!this.ativo) return;
      if (e.code === "Escape" || e.code === "KeyP") {
        if (!e.repeat) this.aoPausar();
        return;
      }
      const a = TECLAS[e.code];
      if (!a) return;
      e.preventDefault();
      this.trocar("teclado");
      this.teclas.add(e.code);
      if (!e.repeat && ACOES.includes(a as Acao)) this.batida[a as Acao] = true;
    });
    addEventListener("keyup", (e) => this.teclas.delete(e.code));
    addEventListener("blur", () => this.limpar());

    tela.addEventListener("pointerdown", (e) => {
      if (!this.ativo || e.pointerType === "touch") return;
      this.trocar("teclado");
      this.arrasta = e.pointerId;
      // Dentro de uma página embutida a captura pode ser negada: arrastar
      // com o botão apertado continua funcionando.
      try {
        void Promise.resolve(tela.requestPointerLock()).catch(() => {});
      } catch {
        /* sem captura */
      }
    });
    addEventListener("pointerup", (e) => {
      if (e.pointerId === this.arrasta) this.arrasta = null;
    });
    addEventListener("pointermove", (e) => {
      if (!this.ativo || e.pointerType === "touch") return;
      if (document.pointerLockElement !== tela && this.arrasta === null) return;
      this.olhaX += limitar(e.movementX, -200, 200) * 0.0024;
      this.olhaY += limitar(e.movementY, -200, 200) * 0.0021;
    });
    document.addEventListener("pointerlockchange", () => {
      // Sair da captura com Esc é o pedido de pausa.
      if (!document.pointerLockElement && this.ativo) this.aoPausar();
    });
  }

  soltarMouse(): void {
    if (document.pointerLockElement === this.tela) document.exitPointerLock();
  }

  private trocar(m: Meio): void {
    if (this.meio === m) return;
    this.meio = m;
    this.aoTrocarMeio(m);
  }

  limpar(): void {
    this.teclas.clear();
    this.arrasta = null;
    this.alavanca.x = this.alavanca.y = 0;
    for (const a of ACOES) this.batida[a] = this.dedo[a] = false;
  }

  // ------------------------------------------------ chamados pelo toque

  mover(x: number, y: number): void {
    this.trocar("toque");
    this.alavanca.x = x;
    this.alavanca.y = y;
  }

  apertar(a: Acao, sim: boolean): void {
    this.trocar("toque");
    this.dedo[a] = sim;
    if (sim) this.batida[a] = true;
  }

  arrastar(dx: number, dy: number): void {
    this.trocar("toque");
    this.olhaX += dx * 0.0062;
    this.olhaY += dy * 0.0048;
  }

  // ------------------------------------------------------------- leitura

  private tecla(a: string): boolean {
    for (const t of this.teclas) if (TECLAS[t] === a) return true;
    return false;
  }

  /** Quanto a câmera gira neste quadro, em radianos. */
  olhar(dt: number): [number, number] {
    const c = this.controle();
    if (c) {
      const curva = (v: number) => Math.sign(v) * Math.max(0, Math.abs(v) - 0.14) ** 1.6 * 1.35;
      const gx = curva(c.axes[2] ?? 0);
      const gy = curva(c.axes[3] ?? 0);
      if (gx || gy) this.trocar("controle");
      this.olhaX += gx * 2.9 * dt;
      this.olhaY += gy * 2.0 * dt;
    }
    const s = this.sensibilidade;
    const r: [number, number] = [this.olhaX * s, this.olhaY * s * (this.inverteY ? -1 : 1)];
    this.olhaX = this.olhaY = 0;
    return r;
  }

  private controle(): Gamepad | null {
    for (const g of navigator.getGamepads?.() ?? []) {
      if (g?.connected && g.axes.length >= 2) return g;
    }
    return null;
  }

  /** Traduz os comandos para o mundo, a partir do ângulo da câmera. */
  ler(yaw: number): Entrada {
    let x = (this.tecla("direita") ? 1 : 0) - (this.tecla("esquerda") ? 1 : 0);
    let y = (this.tecla("cima") ? 1 : 0) - (this.tecla("baixo") ? 1 : 0);
    const c = this.controle();
    const botao = (i: number) => (c?.buttons[i]?.value ?? 0) > 0.35;
    if (c) {
      const gx = c.axes[0];
      const gy = -c.axes[1];
      const l = Math.hypot(gx, gy);
      if (l > 0.18) {
        this.trocar("controle");
        const k = Math.min(1, (l - 0.18) / 0.72) / l;
        x += gx * k;
        y += gy * k;
      }
      if (c.buttons.some((b) => b.pressed)) this.trocar("controle");
      const pausa = botao(9);
      if (pausa && !this.antesPausa && this.ativo) this.aoPausar();
      this.antesPausa = pausa;
    }
    x += this.alavanca.x;
    y += this.alavanca.y;
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    const s = Math.sin(yaw);
    const k = Math.cos(yaw);
    return {
      x: s * y - k * x,
      z: k * y + s * x,
      pular: this.tecla("pular") || this.dedo.pular || this.batida.pular || botao(0),
      escorregar:
        this.tecla("escorregar") || this.dedo.escorregar || this.batida.escorregar || botao(7) || botao(2) || botao(5),
      assobiar: this.tecla("assobiar") || this.dedo.assobiar || this.batida.assobiar || botao(3) || botao(1),
    };
  }

  /** Depois de um passo da simulação, o toque curto já foi visto. */
  consumir(): void {
    for (const a of ACOES) this.batida[a] = false;
  }
}
