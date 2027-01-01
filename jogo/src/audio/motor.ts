import notas from "./notas.json";

export type Instrumento = keyof typeof notas;
export const INSTRUMENTOS = Object.keys(notas) as Instrumento[];

/** Lê um arquivo de public/som. Funciona antes do primeiro toque na tela. */
export const carregarArquivo = async (nome: string): Promise<AudioBuffer> => {
  const r = await fetch(`${import.meta.env.BASE_URL}som/${nome}.mp3`);
  if (!r.ok) throw new Error(`Falta o som ${nome}`);
  return new OfflineAudioContext(1, 1, 44100).decodeAudioData(await r.arrayBuffer());
};

export const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

interface OpcoesNota {
  forca?: number;
  ataque?: number;
  solta?: number;
}

interface OpcoesSom {
  forca: number;
  de: number;
  ate?: number;
  ataque?: number;
  lado?: number;
  eco?: number;
}

/** Canal com volume próprio e um caminho separado para a sala. */
interface Canal {
  seco: GainNode;
  eco: GainNode;
}

/** Mesa de som: canais, sala (eco) e os geradores básicos. */
export class Motor {
  readonly musica: Canal;
  readonly efeitos: Canal;
  readonly branco: AudioBuffer;
  readonly rosa: AudioBuffer;
  readonly amostras = new Map<Instrumento, AudioBuffer>();
  /** Atraso que o decodificador deste navegador põe no MP3, em segundos. */
  private readonly atraso = new Map<Instrumento, number>();
  private readonly saida: GainNode;

  constructor(readonly ctx: BaseAudioContext) {
    const c = ctx;
    const limite = c.createDynamicsCompressor();
    limite.threshold.value = -9;
    limite.knee.value = 8;
    limite.ratio.value = 8;
    limite.attack.value = 0.004;
    limite.release.value = 0.18;
    this.saida = c.createGain();
    this.saida.connect(limite).connect(c.destination);

    this.branco = this.criarRuido(false);
    this.rosa = this.criarRuido(true);
    // Sala feita na hora: ruído que some devagar, mais escuro no fim.
    const sala = c.createConvolver();
    sala.buffer = this.criarSala(2.8);
    sala.connect(this.saida);
    const canal = (): Canal => {
      const seco = c.createGain();
      const eco = c.createGain();
      seco.connect(this.saida);
      eco.connect(sala);
      return { seco, eco };
    };
    this.musica = canal();
    this.efeitos = canal();
  }

  volumes(musica: number, efeitos: number): void {
    for (const [canal, v] of [
      [this.musica, musica],
      [this.efeitos, efeitos],
    ] as const) {
      canal.seco.gain.setTargetAtTime(v, this.agora, 0.05);
      canal.eco.gain.setTargetAtTime(v, this.agora, 0.05);
    }
  }

  guardar(i: Instrumento, b: AudioBuffer): void {
    const d = b.getChannelData(0);
    let k = 0;
    while (k < b.sampleRate * 0.2 && Math.abs(d[k]) < 0.02) k++;
    this.atraso.set(i, k / b.sampleRate - notas[i].ini);
    this.amostras.set(i, b);
  }

  get agora(): number {
    return this.ctx.currentTime;
  }

  calar(sim: boolean): void {
    this.saida.gain.setTargetAtTime(sim ? 0 : 1, this.agora, 0.08);
  }

  private criarRuido(rosa: boolean): AudioBuffer {
    const n = Math.floor(this.ctx.sampleRate * 3);
    const b = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = b.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (rosa) {
        b0 = 0.99765 * b0 + w * 0.099046;
        b1 = 0.963 * b1 + w * 0.2965164;
        b2 = 0.57 * b2 + w * 1.0526913;
        d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
      } else d[i] = w;
    }
    // Emenda o fim no começo para o laço não estalar.
    const m = 4000;
    for (let i = 0; i < m; i++) d[i] = d[i] * (i / m) + d[n - m + i] * (1 - i / m);
    return b;
  }

  private criarSala(dur: number): AudioBuffer {
    const t = this.ctx.sampleRate;
    const n = Math.floor(t * dur);
    const b = this.ctx.createBuffer(2, n, t);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const s = i / n;
        const k = 0.55 - 0.47 * Math.sqrt(s);
        lp += ((Math.random() * 2 - 1) - lp) * k;
        d[i] = lp * Math.exp(-5.2 * s) * Math.min(1, i / 400) * 0.42;
      }
      for (let r = 0; r < 7; r++) {
        const i = Math.floor(t * (0.011 + 0.013 * r + 0.006 * Math.random()));
        d[i] += (Math.random() < 0.5 ? -1 : 1) * 0.28 * (1 - r / 8);
      }
    }
    return b;
  }

  /** Toca uma nota gravada, afinada para a altura pedida. */
  nota(
    i: Instrumento,
    midi: number,
    quando: number,
    dur: number,
    destino: AudioNode,
    o: OpcoesNota = {},
  ): void {
    const b = this.amostras.get(i);
    if (!b) return;
    const mapa = notas[i];
    let k = 0;
    for (let n = 1; n < mapa.notas.length; n++) {
      if (Math.abs(mapa.notas[n] - midi) < Math.abs(mapa.notas[k] - midi)) k = n;
    }
    const c = this.ctx;
    const f = c.createBufferSource();
    f.buffer = b;
    const passo = 2 ** ((midi - mapa.notas[k] - mapa.desvio[k]) / 12);
    f.playbackRate.value = passo;
    const g = c.createGain();
    const { forca = 0.7, ataque = 0.004, solta = 0.25 } = o;
    const cabe = (mapa.vaga - 0.16) / passo;
    const fim = Math.min(dur + solta, cabe);
    const segura = Math.max(ataque, fim - solta);
    g.gain.setValueAtTime(0, quando);
    g.gain.linearRampToValueAtTime(forca, quando + ataque);
    g.gain.setValueAtTime(forca, quando + segura);
    g.gain.linearRampToValueAtTime(0, quando + fim);
    f.connect(g).connect(destino);
    const ini = k * mapa.vaga + 0.046 + (this.atraso.get(i) ?? 0);
    f.start(quando, ini, fim * passo + 0.05);
  }

  /** Rajada de ruído com filtro que anda. */
  sopro(
    quando: number,
    dur: number,
    o: OpcoesSom & { q?: number; tipo?: BiquadFilterType },
  ): void {
    const c = this.ctx;
    const f = c.createBufferSource();
    f.buffer = this.branco;
    const q = c.createBiquadFilter();
    q.type = o.tipo ?? "bandpass";
    q.Q.value = o.q ?? 1;
    q.frequency.setValueAtTime(o.de, quando);
    q.frequency.exponentialRampToValueAtTime(o.ate ?? o.de, quando + dur);
    // Filtro estreito deixa passar pouco ruído: compensa para `forca` valer igual.
    const faixa = q.type === "lowpass" ? o.de : o.de / (o.q ?? 1);
    const forca = o.forca * Math.min(3, Math.sqrt(11000 / faixa));
    f.connect(q).connect(this.envelope(quando, dur, { ...o, forca }));
    f.start(quando, Math.random() * 2);
    f.stop(quando + dur + 0.02);
  }

  /** Tom simples com altura que anda. */
  tom(quando: number, dur: number, o: OpcoesSom & { onda?: OscillatorType }): void {
    const f = this.ctx.createOscillator();
    f.type = o.onda ?? "sine";
    f.frequency.setValueAtTime(o.de, quando);
    f.frequency.exponentialRampToValueAtTime(o.ate ?? o.de, quando + dur);
    f.connect(this.envelope(quando, dur, o));
    f.start(quando);
    f.stop(quando + dur + 0.02);
  }

  private envelope(quando: number, dur: number, o: OpcoesSom): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, quando);
    g.gain.linearRampToValueAtTime(o.forca, quando + (o.ataque ?? 0.004));
    g.gain.exponentialRampToValueAtTime(0.0004, quando + dur);
    this.ligar(g, this.efeitos, o.lado, o.eco);
    return g;
  }

  /** Liga um som ao canal, com lugar no estéreo e um tanto de sala. */
  ligar(no: AudioNode, canal: Canal, lado = 0, eco = 0): void {
    let n = no;
    if (lado !== 0) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, lado));
      n = n.connect(p);
    }
    n.connect(canal.seco);
    if (eco > 0) {
      const e = this.ctx.createGain();
      e.gain.value = eco;
      n.connect(e).connect(canal.eco);
    }
  }

  /** Assobio: um seno com ar em volta, deslizando de nota em nota. */
  assobio(
    quando: number,
    melodia: [midi: number, dur: number][],
    o: { forca?: number; lado?: number; eco?: number; grave?: boolean } = {},
  ): void {
    const c = this.ctx;
    const { forca = 0.16, lado = 0, eco = 0.6, grave = false } = o;
    const f = c.createOscillator();
    const ar = c.createBufferSource();
    ar.buffer = this.branco;
    ar.loop = true;
    const filtro = c.createBiquadFilter();
    filtro.type = "bandpass";
    filtro.Q.value = 9;
    const g = c.createGain();
    const gAr = c.createGain();
    gAr.gain.value = grave ? 1.5 : 1.1;
    const vib = c.createOscillator();
    vib.frequency.value = grave ? 4.6 : 5.6;
    const gVib = c.createGain();
    vib.connect(gVib);
    gVib.connect(f.detune);
    f.connect(g);
    ar.connect(filtro).connect(gAr).connect(g);
    g.gain.setValueAtTime(0, quando);
    let t = quando;
    melodia.forEach(([m, d], i) => {
      const h = hz(m);
      if (i === 0) {
        // O sopro entra por baixo da nota.
        f.frequency.setValueAtTime(h * 0.94, t);
        filtro.frequency.setValueAtTime(h * 0.94, t);
      }
      f.frequency.setTargetAtTime(h, t, 0.018);
      filtro.frequency.setTargetAtTime(h, t, 0.018);
      g.gain.setTargetAtTime(forca, t, 0.02);
      g.gain.setTargetAtTime(forca * 0.55, t + d * 0.72, 0.03);
      gVib.gain.setValueAtTime(0, t);
      gVib.gain.linearRampToValueAtTime(d > 0.3 ? 26 : 8, t + d);
      t += d;
    });
    g.gain.setTargetAtTime(0, t - 0.04, 0.07);
    this.ligar(g, this.efeitos, lado, eco);
    for (const n of [f, ar, vib]) {
      n.start(quando);
      n.stop(t + 0.6);
    }
  }
}
