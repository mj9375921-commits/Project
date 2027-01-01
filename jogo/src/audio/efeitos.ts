import type { Camera, Vector3 } from "three";
import type { Piso } from "../sim/colisao";
import { limitar, suave } from "../sim/matematica";
import type { Evento, Mundo } from "../sim/mundo";
import { hz, type Motor } from "./motor";

/** Ruído contínuo com filtro: vento, areia, mar. */
class Laco {
  private readonly filtro: BiquadFilterNode;
  private readonly ganho: GainNode;

  constructor(
    private readonly m: Motor,
    fonte: AudioBuffer,
    tipo: BiquadFilterType,
    hzInicial: number,
    q: number,
    eco = 0,
  ) {
    const f = m.ctx.createBufferSource();
    f.buffer = fonte;
    f.loop = true;
    this.filtro = m.ctx.createBiquadFilter();
    this.filtro.type = tipo;
    this.filtro.frequency.value = hzInicial;
    this.filtro.Q.value = q;
    this.ganho = m.ctx.createGain();
    this.ganho.gain.value = 0;
    f.connect(this.filtro).connect(this.ganho);
    m.ligar(this.ganho, m.efeitos, 0, eco);
    f.start(0, Math.random() * 2);
  }

  por(ganho: number, freq?: number, rapidez = 0.09): void {
    const t = this.m.agora;
    this.ganho.gain.setTargetAtTime(ganho, t, rapidez);
    if (freq !== undefined) this.filtro.frequency.setTargetAtTime(freq, t, rapidez);
  }
}

/** Som de fundo de cada capítulo: quanto de mar, grilo, brisa e vazio. */
const FUNDO: Record<number, [mar: number, grilo: number, brisa: number, oco: number]> = {
  0: [0, 0, 0.05, 0],
  1: [0, 0, 0.05, 0],
  2: [0.1, 0, 0.03, 0],
  3: [0, 0.018, 0.02, 0],
  4: [0, 0.045, 0.025, 0.03],
  5: [0, 0, 0, 0.1],
  6: [0, 0, 0.07, 0],
  7: [0.06, 0, 0.04, 0],
};

/** O assobio de Tiê sai na tonalidade do capítulo, em semitons a partir de ré. */
const TOM: Record<number, number> = { 1: 0, 2: -7, 3: -5, 4: 2, 5: 0, 6: 0, 7: 0 };

const DESLIZE: Record<Piso, [hz: number, ganho: number]> = {
  areia: [1500, 0.16],
  agua: [1100, 0.24],
  madeira: [700, 0.16],
  pedra: [900, 0.15],
  pano: [520, 0.14],
  folha: [2300, 0.13],
  nuvem: [620, 0.12],
};

export class Efeitos {
  private readonly ar: Laco;
  private readonly fio: Laco;
  private readonly pano: Laco;
  private readonly chao: Laco;
  private readonly trilho: Laco;
  private readonly mar: Laco;
  private readonly brisa: Laco;
  private readonly oco: Laco;
  private readonly grilos: GainNode;
  private capitulo = 1;
  private degrau = 0;
  private readonly dir = { x: 0, z: 1 };
  private readonly ouvido = { x: 0, y: 0, z: 0 };

  constructor(private readonly motor: Motor) {
    const m = motor;
    this.ar = new Laco(m, m.rosa, "bandpass", 500, 0.6);
    this.fio = new Laco(m, m.branco, "bandpass", 1200, 14, 0.3);
    this.pano = new Laco(m, m.branco, "bandpass", 800, 0.9);
    this.chao = new Laco(m, m.branco, "bandpass", 1400, 0.6);
    this.trilho = new Laco(m, m.branco, "bandpass", 2600, 7, 0.15);
    this.mar = new Laco(m, m.rosa, "lowpass", 800, 0.3, 0.2);
    this.brisa = new Laco(m, m.rosa, "lowpass", 420, 0.3, 0.2);
    this.oco = new Laco(m, m.rosa, "lowpass", 110, 0.5, 0.3);

    const g = m.ctx.createGain();
    g.gain.value = 0;
    const f = m.ctx.createBufferSource();
    f.buffer = this.criarGrilos();
    f.loop = true;
    f.connect(g);
    m.ligar(g, m.efeitos, 0.2, 0.3);
    f.start();
    this.grilos = g;
  }

  private criarGrilos(): AudioBuffer {
    const t = this.motor.ctx.sampleRate;
    const b = this.motor.ctx.createBuffer(1, t * 5, t);
    const d = b.getChannelData(0);
    const bicho = (freq: number, cada: number, pulsos: number, ini: number, f: number) => {
      for (let s = ini; s < 4.7; s += cada) {
        for (let p = 0; p < pulsos; p++) {
          const a = Math.floor((s + p * 0.042) * t);
          const n = Math.floor(0.026 * t);
          for (let i = 0; i < n; i++) {
            d[a + i] += Math.sin((2 * Math.PI * freq * i) / t) * Math.sin((Math.PI * i) / n) ** 2 * f;
          }
        }
      }
    };
    bicho(4350, 0.83, 3, 0.1, 0.5);
    bicho(3900, 1.21, 4, 0.5, 0.35);
    bicho(4850, 1.66, 5, 0.9, 0.22);
    return b;
  }

  entrar(capitulo: number): void {
    this.capitulo = capitulo;
  }

  // ------------------------------------------------------------ contínuos

  quadro(m: Mundo, cam: Camera): void {
    const e = cam.matrixWorld.elements;
    this.dir.x = e[0];
    this.dir.z = e[2];
    this.ouvido.x = e[12];
    this.ouvido.y = e[13];
    this.ouvido.z = e[14];

    const j = m.jogador;
    const v = j.vel.length();
    const noAr = j.estado === "ar" || j.estado === "planando" || j.estado === "montado";
    const corre = suave(5, 38, v);
    const vento = corre * (noAr ? 0.5 : 0.26) + j.naCorrente * 0.16;
    this.ar.por(vento, 320 + 950 * corre);
    this.fio.por(suave(18, 40, v) * 0.1, 760 + v * 21);
    const treme = 0.55 + 0.45 * Math.sin(m.tempo * (19 + v * 0.5)) * Math.sin(m.tempo * 7.3);
    this.pano.por(j.estado === "planando" ? (0.05 + 0.1 * corre) * treme : 0, 620 + 900 * corre, 0.03);
    const desliza = j.estado === "escorregando" ? suave(1, 24, j.velH) : 0;
    const [f, g] = DESLIZE[j.molhado ? "agua" : j.piso];
    this.chao.por(desliza * g, f * (0.7 + 0.7 * desliza));
    this.trilho.por(j.estado === "trilho" ? 0.3 : 0, 1700 + v * 62);

    const [mar, grilo, brisa, oco] = FUNDO[this.capitulo];
    const vivo = 0.35 + 0.65 * m.vento;
    const onda = 0.5 + 0.5 * Math.sin(m.tempo * 0.8) * Math.sin(m.tempo * 0.31 + 1);
    this.mar.por(mar * vivo * (0.5 + onda), 420 + 700 * onda, 0.4);
    this.brisa.por(brisa * m.vento * (0.6 + 0.4 * Math.sin(m.tempo * 0.43)), undefined, 0.5);
    this.oco.por(oco, undefined, 0.5);
    this.grilos.gain.setTargetAtTime(grilo, this.motor.agora, 0.5);
  }

  /** Lado no estéreo e volume de um som no mundo. */
  private lugar(p: Vector3): { lado: number; perto: number } {
    const x = p.x - this.ouvido.x;
    const y = p.y - this.ouvido.y;
    const z = p.z - this.ouvido.z;
    const d = Math.hypot(x, y, z) || 1;
    return {
      lado: limitar(((x * this.dir.x + z * this.dir.z) / d) * 0.8, -0.8, 0.8),
      perto: 1 / (1 + Math.max(0, d - 8) / 26),
    };
  }

  // -------------------------------------------------------------- pontuais

  private passo(piso: Piso, f: number): void {
    const m = this.motor;
    const t = m.agora;
    const r = 0.9 + Math.random() * 0.2;
    switch (piso) {
      case "areia":
        m.sopro(t, 0.1, { forca: 0.17 * f, de: 1100 * r, ate: 480, q: 0.8 });
        m.sopro(t + 0.02, 0.05, { forca: 0.045 * f, de: 4200 * r, q: 0.9 });
        break;
      case "agua":
        m.sopro(t, 0.2, { forca: 0.17 * f, de: 1900 * r, ate: 620, q: 0.9 });
        m.tom(t + 0.02, 0.07, { forca: 0.06 * f, de: 420 * r, ate: 980 * r });
        break;
      case "madeira":
        m.tom(t, 0.09, { forca: 0.22 * f, de: 205 * r, ate: 120 });
        m.sopro(t, 0.03, { forca: 0.07 * f, de: 1700 * r, q: 1.4 });
        break;
      case "pedra":
        m.tom(t, 0.05, { forca: 0.13 * f, de: 270 * r, ate: 170 });
        m.sopro(t, 0.035, { forca: 0.1 * f, de: 2500 * r, q: 1.2 });
        break;
      case "pano":
      case "nuvem":
        m.sopro(t, 0.13, { forca: 0.15 * f, de: 560 * r, ate: 260, q: 0.6 });
        break;
      case "folha":
        m.sopro(t, 0.09, { forca: 0.1 * f, de: 3100 * r, ate: 1500, q: 0.7 });
        m.tom(t, 0.06, { forca: 0.1 * f, de: 150 * r, ate: 90 });
        break;
    }
  }

  private arpejo(notas: number[], cada: number, forca: number, lado = 0): void {
    const { motor } = this;
    const g = motor.ctx.createGain();
    motor.ligar(g, motor.efeitos, lado, 0.5);
    notas.forEach((n, i) => {
      motor.nota("harpa", n, motor.agora + i * cada, 1.6, g, { forca: forca * (1 - 0.3 * (i / notas.length)) });
    });
  }

  private corda(nota: number, atraso: number, forca: number, dur = 0.9): void {
    const { motor } = this;
    const g = motor.ctx.createGain();
    motor.ligar(g, motor.efeitos, 0, 0.25);
    motor.nota("violao", nota, motor.agora + atraso, dur, g, { forca });
  }

  /** Notas do acorde em ordem, subindo a partir de `base`. */
  private escada(acorde: number[], base: number, quantas: number): number[] {
    const classes = [...new Set(acorde.map((n) => n % 12))].sort((a, b) => a - b);
    const r: number[] = [];
    for (let n = base; r.length < quantas; n++) if (classes.includes(n % 12)) r.push(n);
    return r;
  }

  private assobio(grave: boolean, notas: number, atraso = 0, lado = 0): void {
    const tom = TOM[this.capitulo] ?? 0;
    // Tiê pergunta: quinta, terça, sexta, quinta, segunda. O Vô responde:
    // terça, quinta, oitava.
    const frase: [number, number][] = grave
      ? ([[66, 0.34], [69, 0.34], [74, 0.95]] as [number, number][]).slice(0, notas)
      : [[81, 0.17], [78, 0.1], [83, 0.24], [81, 0.15], [76, 0.44]];
    this.motor.assobio(
      this.motor.agora + 0.01 + atraso,
      frase.map(([n, d]) => [n + tom, d]),
      { forca: grave ? 0.12 : 0.1, grave, eco: grave ? 1 : 0.55, lado },
    );
  }

  private sino(nota: number, forca: number): void {
    const t = this.motor.agora;
    for (const [k, f, d] of [[0.5, 0.5, 4], [1, 1, 3], [1.19, 0.5, 2.2], [1.5, 0.3, 1.6], [2, 0.5, 1.4], [2.74, 0.25, 0.8]]) {
      this.motor.tom(t, d, { forca: forca * f, de: hz(nota) * k, eco: 0.5 });
    }
  }

  private fogos(lado: number, perto: number): void {
    const m = this.motor;
    const t = m.agora;
    m.sopro(t, 0.16, { forca: 0.5 * perto, de: 900, ate: 120, tipo: "lowpass", lado, eco: 0.7 });
    m.tom(t, 0.4, { forca: 0.4 * perto, de: 95, ate: 38, lado, eco: 0.4 });
    for (let i = 0; i < 14; i++) {
      m.sopro(t + 0.25 + Math.random() * 1.1, 0.03, { forca: 0.09 * perto * Math.random(), de: 3000 + Math.random() * 4000, q: 3, lado });
    }
  }

  evento(e: Evento, acorde: number[]): void {
    const m = this.motor;
    const t = m.agora;
    switch (e.tipo) {
      case "passo":
        this.passo(e.piso, e.forca);
        break;
      case "pulo":
        m.sopro(t, 0.17, { forca: 0.1, de: 600, ate: 1700, q: 0.7, ataque: 0.02 });
        break;
      case "borda":
        m.sopro(t, 0.2, { forca: 0.09, de: 500, ate: 1100, q: 0.7, ataque: 0.03 });
        m.tom(t, 0.08, { forca: 0.12, de: 170, ate: 110 });
        break;
      case "pouso":
        this.passo(e.piso, 0.8 + e.forca);
        m.tom(t, 0.16, { forca: 0.3 * e.forca, de: 130, ate: 52 });
        m.sopro(t, 0.24, { forca: 0.13 * e.forca, de: 700, ate: 260, q: 0.6 });
        break;
      case "escorrega":
        m.sopro(t, 0.28, { forca: 0.08, de: 800, ate: 1500, q: 0.7, ataque: 0.05 });
        break;
      case "deslizePerfeito": {
        const [a, b] = this.escada(acorde, 79, 2);
        this.arpejo([a, b], 0.07, 0.3);
        m.sopro(t, 0.4, { forca: 0.12, de: 900, ate: 3400, q: 0.8, ataque: 0.04 });
        break;
      }
      case "abrirPipa":
        m.sopro(t, 0.13, { forca: 0.3, de: 2000, ate: 480, q: 0.7 });
        m.tom(t, 0.11, { forca: 0.24, de: 175, ate: 84 });
        m.sopro(t + 0.06, 0.1, { forca: 0.12, de: 1500, ate: 800, q: 0.9 });
        break;
      case "fecharPipa":
        m.sopro(t, 0.13, { forca: 0.1, de: 1000, ate: 320, q: 0.8 });
        break;
      case "mergulho":
        m.sopro(t, 0.5, { forca: 0.1, de: 2400, ate: 620, q: 0.8, ataque: 0.06 });
        break;
      case "rajada": {
        m.sopro(t, 0.42, { forca: 0.3, de: 420, ate: 2700, q: 0.7, ataque: 0.03, eco: 0.15 });
        m.sopro(t, 0.12, { forca: 0.18, de: 1800, ate: 700, q: 0.8 });
        // Cada fita que sobra sobe um degrau do acorde.
        const d = this.escada(acorde, 67, 8);
        this.arpejo([d[Math.max(0, 7 - e.resta)]], 0, 0.32);
        break;
      }
      case "batida":
        m.tom(t, 0.14, { forca: 0.3, de: 150, ate: 60 });
        m.sopro(t, 0.12, { forca: 0.16, de: 600, ate: 260 });
        break;
      case "quique":
        m.tom(t, 0.34, { forca: 0.3, de: 118, ate: 390 });
        m.tom(t, 0.16, { forca: 0.28, de: 96, ate: 60 });
        m.sopro(t, 0.3, { forca: 0.1, de: 500, ate: 1900, ataque: 0.03 });
        break;
      case "trilho":
        m.tom(t, 0.12, { forca: 0.06, de: e.entrou ? 820 : 1500, ate: e.entrou ? 1620 : 760, onda: "triangle", eco: 0.2 });
        m.sopro(t, 0.1, { forca: 0.14, de: 3400, q: 3 });
        break;
      case "monta":
        m.tom(t, 0.2, { forca: 0.28, de: 150, ate: 70 });
        m.sopro(t, 0.3, { forca: 0.14, de: 700, ate: 300 });
        this.canto(0.3, 0);
        break;
      case "corte":
        m.sopro(t, 0.1, { forca: 0.4, de: 6200, ate: 2400, q: 2.5 });
        m.tom(t, 0.14, { forca: 0.07, de: 2300, ate: 640, onda: "sawtooth" });
        this.corda(47, 0.03, 0.5, 0.15);
        break;
      case "cortanteViu": {
        const { lado, perto } = this.lugar(e.pos);
        m.tom(t, 0.55, { forca: 0.13 * perto, de: 82, ate: 131, onda: "sawtooth", ataque: 0.12, lado, eco: 0.3 });
        m.sopro(t, 0.5, { forca: 0.14 * perto, de: 2600, ate: 4200, q: 9, ataque: 0.1, lado });
        break;
      }
      case "puxao":
        // Tô aqui: dois puxõezinhos na linha.
        this.corda(50, 0, 0.75, 0.3);
        this.corda(57, 0.24, 0.8, 1.2);
        m.tom(t, 0.12, { forca: 0.1, de: 190, ate: 240 });
        m.tom(t + 0.24, 0.16, { forca: 0.1, de: 240, ate: 320 });
        break;
      case "assobio":
        this.assobio(false, 5);
        break;
      case "resposta": {
        const { lado } = this.lugar(e.pos);
        this.assobio(true, e.notas, 0, lado);
        break;
      }
      case "acordou": {
        const { lado, perto } = this.lugar(e.pos);
        m.sopro(t, 1.5, { forca: 0.2 * perto, de: 260, ate: 1500, q: 0.7, ataque: 0.5, lado, eco: 0.5 });
        this.arpejo(this.escada(acorde, 62, 4), 0.09, 0.3, lado);
        break;
      }
      case "fita": {
        // Sobe a escada do acorde enquanto a sequência não quebra.
        this.degrau = e.seguida === 1 ? 0 : this.degrau + 1;
        const d = this.escada(acorde, 69, 9);
        const i = this.degrau % 16;
        this.arpejo([d[i < 9 ? i : 16 - i]], 0, 0.42);
        m.sopro(t, 0.07, { forca: 0.05, de: 5200, q: 1.4 });
        break;
      }
      case "lanterna":
        // Cada lanterna entra um degrau acima da anterior.
        this.arpejo(this.escada(acorde, 57 + e.quantas * 3, 6), 0.1, 0.44);
        m.sopro(t, 0.9, { forca: 0.2, de: 300, ate: 1500, q: 0.6, ataque: 0.1, eco: 0.5 });
        break;
      case "fogo": {
        const { lado, perto } = this.lugar(e.pos);
        this.fogos(lado, perto);
        break;
      }
      case "retalho":
        this.arpejo(this.escada(acorde, 62, 9), 0.075, 0.42);
        m.sopro(t, 0.5, { forca: 0.1, de: 700, ate: 2300, ataque: 0.1, eco: 0.4 });
        break;
      case "pipaPerdida":
        this.arpejo([...this.escada(acorde, 69, 6), ...this.escada(acorde, 81, 2)], 0.06, 0.4);
        m.sopro(t, 0.14, { forca: 0.24, de: 1900, ate: 520 });
        m.sopro(t + 0.16, 0.14, { forca: 0.18, de: 2100, ate: 620 });
        break;
      case "noPega":
        this.corda(38, 0, 0.7, 1.2);
        m.tom(t, 0.5, { forca: 0.09, de: 150, ate: 330, onda: "triangle", ataque: 0.05 });
        break;
      case "noPonta":
        [69, 64, 57, 52, 45].forEach((n, i) => this.corda(n, i * 0.035, 0.6, 0.8));
        m.tom(t, 0.7, { forca: 0.55, de: 120, ate: 38 });
        m.sopro(t, 0.9, { forca: 0.3, de: 3000, ate: 300, q: 0.7, eco: 0.5 });
        break;
      case "noDesfeito":
        m.tom(t, 1.6, { forca: 0.6, de: 70, ate: 32, ataque: 0.02 });
        m.sopro(t, 3.2, { forca: 0.24, de: 180, ate: 3600, q: 0.5, ataque: 0.9, eco: 0.6 });
        this.arpejo(this.escada(acorde, 50, 18), 0.07, 0.44);
        break;
      case "vida":
        m.sopro(t, 2.2, { forca: e.raio > 200 ? 0.2 : 0.1, de: 320, ate: 2200, q: 0.5, ataque: 0.5, eco: 0.5 });
        break;
      case "titulo":
        this.arpejo(this.escada(acorde, 50, 12), 0.11, 0.34);
        break;
      case "tremor":
        m.tom(t, 1.2, { forca: 0.5 * e.forca, de: 58, ate: 30, ataque: 0.05 });
        m.sopro(t, 1.4, { forca: 0.24 * e.forca, de: 190, ate: 70, tipo: "lowpass", ataque: 0.08, eco: 0.3 });
        break;
      case "som":
        this.som(e.nome, e.pos);
        break;
      default:
    }
  }

  /** Canto de arraia: dois deslizes longos, quase de baleia. */
  private canto(forca: number, lado: number): void {
    const m = this.motor;
    const t = m.agora;
    m.tom(t, 1.3, { forca: 0.3 * forca, de: 196, ate: 294, ataque: 0.3, lado, eco: 1 });
    m.tom(t + 0.9, 1.9, { forca: 0.26 * forca, de: 294, ate: 220, ataque: 0.4, lado, eco: 1 });
    m.tom(t + 0.05, 1.3, { forca: 0.07 * forca, de: 589, ate: 880, ataque: 0.3, lado, eco: 1 });
  }

  private som(nome: string, pos?: Vector3): void {
    const m = this.motor;
    const t = m.agora;
    const { lado, perto } = pos ? this.lugar(pos) : { lado: 0, perto: 1 };
    switch (nome) {
      case "pipaNaMao":
        for (let i = 0; i < 5; i++) {
          m.sopro(t + i * 0.11 + Math.random() * 0.04, 0.09, { forca: 0.13, de: 2600 + Math.random() * 1600, ate: 1200, q: 0.9 });
        }
        this.corda(62, 0.5, 0.3);
        this.corda(69, 0.62, 0.3);
        break;
      case "linha":
        // A linha estica pela casa inteira.
        [50, 57, 62, 66, 69, 74].forEach((n, i) => this.corda(n, i * 0.13, 0.36, 1.6));
        m.tom(t, 1.5, { forca: 0.05, de: 220, ate: 880, onda: "triangle", ataque: 0.5, eco: 0.6 });
        break;
      case "raia":
        this.canto(perto, lado);
        break;
      case "luz":
        m.sopro(t, 0.28, { forca: 0.24 * perto, de: 3600, ate: 900, q: 0.8, ataque: 0.03, lado });
        m.tom(t + 0.05, 1.2, { forca: 0.14 * perto, de: hz(81), lado, eco: 0.7 });
        m.tom(t + 0.16, 1.2, { forca: 0.11 * perto, de: hz(88), lado, eco: 0.7 });
        break;
      case "sino":
        this.sino(57, 0.26);
        break;
      case "foguete":
        m.sopro(t, 0.9, { forca: 0.08 * perto, de: 1500, ate: 3800, q: 11, ataque: 0.2, lado, eco: 0.3 });
        break;
      case "aperta":
        this.corda(38, 0, 0.5, 0.5);
        m.tom(t, 0.5, { forca: 0.16, de: 62, ate: 88, onda: "triangle", ataque: 0.08 });
        m.sopro(t, 0.35, { forca: 0.1, de: 340, ate: 700, q: 4, ataque: 0.1 });
        break;
      case "afrouxa":
        this.corda(62, 0, 0.3, 1);
        m.sopro(t, 0.8, { forca: 0.07, de: 1200, ate: 420, ataque: 0.2, eco: 0.5 });
        break;
      case "apaga":
        m.tom(t, 0.5, { forca: 0.06, de: 880, ate: 330, eco: 0.7 });
        m.sopro(t, 0.4, { forca: 0.09, de: 1500, ate: 260, ataque: 0.02, eco: 0.4 });
        break;
      case "solta":
        m.sopro(t, 3, { forca: 0.2, de: 400, ate: 2600, q: 0.5, ataque: 1, eco: 0.8 });
        [62, 69, 74, 78, 81].forEach((n, i) => this.corda(n, i * 0.16, 0.34, 2.4));
        break;
      case "cortina":
        m.sopro(t, 1.8, { forca: 0.22, de: 240, ate: 900, q: 0.5, ataque: 0.7, eco: 0.3 });
        m.sopro(t + 0.7, 0.3, { forca: 0.1, de: 700, ate: 400, q: 0.7, ataque: 0.06 });
        break;
      case "sapo":
        m.tom(t, 0.12, { forca: 0.06 * perto, de: 190, ate: 260, onda: "sawtooth", lado, eco: 0.4 });
        m.tom(t + 0.17, 0.16, { forca: 0.06 * perto, de: 200, ate: 150, onda: "sawtooth", lado, eco: 0.4 });
        break;
      default:
        throw new Error(`Som sem desenho: ${nome}`);
    }
  }

  /** Sons dos menus. */
  tocar(nome: string): void {
    const m = this.motor;
    const t = m.agora;
    if (nome === "costura") {
      m.sopro(t, 0.03, { forca: 0.12, de: 2400, q: 2 });
      m.sopro(t + 0.07, 0.03, { forca: 0.09, de: 3000, q: 2 });
      this.corda(69, 0.02, 0.32, 0.5);
    } else {
      this.corda(nome === "volta" ? 57 : 62, 0, 0.34, 0.35);
    }
  }
}
