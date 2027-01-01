import type { Camera } from "three";
import type { Clima, Evento, Mundo } from "../sim/mundo";
import { Efeitos } from "./efeitos";
import { INSTRUMENTOS, Motor, carregarArquivo } from "./motor";
import type { IdTrecho } from "./partitura";
import { Trilha } from "./trilha";

type Mapa = Partial<Record<Clima, IdTrecho | null>>;

/** Que trecho toca em cada clima, capítulo por capítulo. */
const CLIMAS: Record<number, Mapa> = {
  1: { parado: "lencoisParado", caminho: "lencoisCaminho", voo: "lencoisVoo", no: "lencoisNo" },
  2: { parado: "mareParado", caminho: "mareCaminho", voo: "mareVoo", no: "mareNo" },
  3: { parado: "retalhosParado", caminho: "retalhosCaminho", no: "retalhosNo", festa: "retalhosFesta" },
  4: { luto: "mataLuto", caminho: "mataCaminho", voo: "mataVoo" },
  5: { vazio: "noVazio", resposta: "noResposta" },
  6: { voo: "soproCaminho", despedida: "despedida", final: "final" },
  7: { parado: "lencoisParado", caminho: "lencoisCaminho", voo: "lencoisVoo", despedida: "despedida", final: "final" },
};

export class Som {
  private motor: Motor | null = null;
  private trilha: Trilha | null = null;
  private efeitos: Efeitos | null = null;
  private voz: AudioBuffer | null = null;
  private readonly volume = { musica: 0.8, efeitos: 0.9 };
  private numero = 0;
  private clima: Clima = "silencio";
  private readonly arquivos = new Map<string, Promise<AudioBuffer | null>>();

  constructor() {
    // Os arquivos descem antes do primeiro toque; o som só liga depois dele.
    for (const i of INSTRUMENTOS) {
      this.arquivos.set(i, carregarArquivo(i).catch(() => null));
    }
  }

  /** O navegador só deixa tocar som depois de um toque ou de uma tecla. */
  iniciar(): void {
    if (this.motor) {
      const c = this.motor.ctx as AudioContext;
      if (c.state !== "running") void c.resume().catch(() => {});
      return;
    }
    let ctx: AudioContext;
    try {
      ctx = new AudioContext({ latencyHint: "interactive" });
    } catch {
      return;
    }
    const motor = new Motor(ctx);
    this.motor = motor;
    this.trilha = new Trilha(motor);
    this.efeitos = new Efeitos(motor);
    this.volumes(this.volume.musica, this.volume.efeitos);
    for (const i of INSTRUMENTOS) {
      void this.arquivos.get(i)!.then((b) => b && motor.guardar(i, b));
    }
    void ctx.resume().catch(() => {});
    this.capitulo(this.numero);
    this.seguirClima();
  }

  volumes(musica: number, efeitos: number): void {
    this.volume.musica = musica;
    this.volume.efeitos = efeitos;
    // Metade do controle soa como metade do volume.
    this.motor?.volumes(musica ** 2 * 0.95, efeitos ** 2);
  }

  pausar(sim: boolean): void {
    this.motor?.calar(sim);
  }

  tocar(nome: string): void {
    this.motor?.calar(false);
    this.efeitos?.tocar(nome);
  }

  /** Zero é a tela de título. */
  capitulo(n: number): void {
    this.numero = n;
    this.clima = "silencio";
    this.efeitos?.entrar(n);
    this.trilha?.tocar(n === 0 ? "despedida" : null, true);
  }

  private seguirClima(): void {
    if (this.numero === 0) return;
    const id = CLIMAS[this.numero]?.[this.clima] ?? null;
    this.trilha?.tocar(id, this.clima === "festa" || this.clima === "no");
  }

  evento(e: Evento): void {
    if (e.tipo === "musica") {
      this.clima = e.clima;
      this.seguirClima();
      return;
    }
    if (!this.efeitos || !this.trilha) return;
    if (e.tipo === "voz") this.falar();
    else this.efeitos.evento(e, this.trilha.acorde());
  }

  /** A única voz do jogo. A música abaixa para ouvir. */
  private falar(): void {
    const m = this.motor;
    if (!m || !this.voz) return;
    const t = m.agora;
    const f = m.ctx.createBufferSource();
    f.buffer = this.voz;
    const g = m.ctx.createGain();
    g.gain.value = 1.15;
    f.connect(g);
    m.ligar(g, m.efeitos, 0, 0.16);
    f.start(t + 0.3);
    const alvo = this.volume.musica ** 2 * 0.95;
    m.musica.seco.gain.setTargetAtTime(alvo * 0.35, t, 0.3);
    m.musica.seco.gain.setTargetAtTime(alvo, t + 0.3 + this.voz.duration, 1.2);
  }

  quadro(m: Mundo, cam: Camera, jogando: boolean): void {
    if (!this.motor || !this.trilha || !this.efeitos) return;
    const j = m.jogador;
    this.trilha.quadro({
      vel: jogando ? j.vel.length() : 5,
      voando: j.estado === "planando" || j.estado === "montado" || j.naCorrente > 0.3,
      camadas: m.sinais.camadas ?? 0,
    });
    this.efeitos.quadro(m, cam);
  }
}
