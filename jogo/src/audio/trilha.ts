import type { Motor } from "./motor";
import { TRECHOS, type IdTrecho, type Parte, type Trecho } from "./partitura";

/** O que a música escuta do jogo. */
export interface Escuta {
  /** Velocidade em m/s. */
  vel: number;
  voando: boolean;
  /** Camadas liberadas pela história (lanternas acesas, respostas...). */
  camadas: number;
}

interface Camada {
  parte: Parte;
  ganho: GainNode;
  /** Próxima nota a marcar e quantas voltas o trecho já deu. */
  i: number;
  volta: number;
  alvo: number;
}

interface Tocando {
  id: IdTrecho;
  trecho: Trecho;
  inicio: number;
  total: number;
  camadas: Camada[];
}

/** Notas são marcadas com esta folga, em segundos. */
const FOLGA = 0.4;

const presenca = (p: Parte, e: Escuta): number => {
  const sobra = (v: number): number => p.minimo + (1 - p.minimo) * Math.min(1, Math.max(0, v));
  switch (p.quando) {
    case "sempre":
      return 1;
    case "andando":
      return sobra((e.vel - 1.5) / 4);
    case "rapido":
      return sobra((e.vel - 9) / 8);
    case "voando":
      return sobra(e.voando ? 1 : 0);
    case "sinal":
      return sobra(e.camadas - p.nivel + 1);
  }
};

/** Toca os trechos da partitura, emendando um no outro no compasso certo. */
export class Trilha {
  private atual: Tocando | null = null;
  private ajusteEm = 0;

  constructor(private readonly motor: Motor) {}

  get id(): IdTrecho | null {
    return this.atual?.id ?? null;
  }

  tocar(id: IdTrecho | null, ja = false): void {
    const agora = this.motor.agora;
    const a = this.atual;
    if (a?.id === id) return;
    let quando = agora + 0.06;
    if (a) {
      const compasso = (60 / a.trecho.bpm) * a.trecho.tempos;
      const passou = (agora - a.inicio) / compasso;
      // Espera o compasso virar, sem deixar a história esperando demais.
      if (!ja && id && passou > 0) {
        const vira = a.inicio + Math.ceil(passou + 0.05) * compasso;
        if (vira - agora < 2.6) quando = vira;
      }
      const some = id ? 0.22 : 1.1;
      for (const c of a.camadas) {
        c.ganho.gain.cancelScheduledValues(quando);
        c.ganho.gain.setTargetAtTime(0, quando, some);
        setTimeout(() => c.ganho.disconnect(), (quando - agora + some * 7) * 1000);
      }
    }
    if (!id) {
      this.atual = null;
      return;
    }
    const trecho: Trecho = TRECHOS[id];
    this.atual = {
      id,
      trecho,
      inicio: quando,
      total: trecho.acordes.length * trecho.tempos,
      camadas: trecho.partes.map((parte) => {
        const ganho = this.motor.ctx.createGain();
        ganho.gain.value = 0;
        this.motor.ligar(ganho, this.motor.musica, parte.lado, parte.eco);
        return { parte, ganho, i: 0, volta: 0, alvo: -1 };
      }),
    };
    this.ajusteEm = 0;
  }

  /** Notas do acorde que soa agora, em ordem, para as fitas cantarem junto. */
  acorde(): number[] {
    const a = this.atual;
    if (!a) return [62, 66, 69, 74];
    const t = ((this.motor.agora - a.inicio) * a.trecho.bpm) / 60 / a.trecho.tempos;
    const n = a.trecho.acordes.length;
    return a.trecho.acordes[((Math.floor(t) % n) + n) % n];
  }

  quadro(e: Escuta): void {
    const a = this.atual;
    if (!a) return;
    const agora = this.motor.agora;
    if (agora > this.ajusteEm) {
      this.ajusteEm = agora + 0.2;
      for (const c of a.camadas) {
        const alvo = presenca(c.parte, e) * c.parte.forca;
        if (Math.abs(alvo - c.alvo) < 0.004) continue;
        // Entra depressa, sai devagar.
        c.ganho.gain.setTargetAtTime(alvo, Math.max(agora, a.inicio - 0.05), c.alvo < 0 ? 0.02 : alvo > c.alvo ? 0.5 : 1.3);
        c.alvo = alvo;
      }
    }
    const batida = 60 / a.trecho.bpm;
    for (const c of a.camadas) {
      const { notas } = c.parte;
      while (notas.length > 0) {
        const n = notas[c.i];
        const t = a.inicio + (n.t + c.volta * a.total) * batida;
        if (t > agora + FOLGA) break;
        // Aba que ficou parada: pula o que passou em vez de tocar tudo junto.
        if (t > agora - 0.08) this.soar(c, n.m, n.f, Math.max(agora, t), n.d * batida);
        if (++c.i >= notas.length) {
          c.i = 0;
          c.volta++;
        }
      }
    }
  }

  private soar(c: Camada, m: number, f: number, t: number, d: number): void {
    const p = c.parte;
    // Ninguém toca igual duas vezes.
    const quando = t + Math.random() * 0.009;
    const forca = f * (0.93 + Math.random() * 0.14);
    switch (p.inst) {
      case "zabumba":
        // Par: couro de baixo. Ímpar: o bacalhau estalando em cima.
        if (m % 2 === 0) this.couro(quando, 92, 50, 0.26, forca, c.ganho);
        else this.estalo(quando, 1900, 0.05, forca * 0.32, c.ganho);
        break;
      case "surdo":
        this.couro(quando, 78, 44, 0.42, forca, c.ganho);
        break;
      case "ganza":
        this.estalo(quando, 7200, 0.055, forca, c.ganho);
        break;
      case "triangulo":
        this.ferro(quando, m % 2 === 0 ? 0.05 : 0.42, forca * (m % 2 === 0 ? 0.5 : 1), c.ganho);
        break;
      default:
        this.motor.nota(p.inst, m, quando, d, c.ganho, {
          forca,
          ataque: p.ataque,
          solta: p.solta,
        });
    }
  }

  private couro(t: number, de: number, ate: number, dur: number, f: number, saida: AudioNode): void {
    const c = this.motor.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(de * 1.7, t);
    o.frequency.exponentialRampToValueAtTime(de, t + 0.03);
    o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(f, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(saida);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private estalo(t: number, hz: number, dur: number, f: number, saida: AudioNode): void {
    const c = this.motor.ctx;
    const s = c.createBufferSource();
    s.buffer = this.motor.branco;
    const q = c.createBiquadFilter();
    q.type = "bandpass";
    q.frequency.value = hz;
    q.Q.value = 1.1;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(f, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(q).connect(g).connect(saida);
    s.start(t, Math.random() * 2, dur + 0.02);
  }

  private ferro(t: number, dur: number, f: number, saida: AudioNode): void {
    const c = this.motor.ctx;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(f * 0.34, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    g.connect(saida);
    for (const hz of [3980, 6130, 8270]) {
      const o = c.createOscillator();
      o.frequency.value = hz;
      o.connect(g);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
  }
}
