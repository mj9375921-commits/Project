import { Quaternion, Vector3 } from "three";
import { caixa, type Forma } from "./colisao";
import { Curva, amortecer, difAngulo, limitar } from "./matematica";
import type { Mundo } from "./mundo";

const a = new Vector3();
const b = new Vector3();

// ------------------------------------------------------------------ trilhos

export interface Trilho {
  curva: Curva;
  ativo: boolean;
  centro: Vector3;
  alcance2: number;
}

/** Fio esticado entre pontos, com a barriga que todo fio faz. */
export const criarTrilho = (pontos: Vector3[], barriga = 0): Trilho => {
  const ps: Vector3[] = [];
  for (let i = 0; i < pontos.length - 1; i++) {
    const de = pontos[i];
    const ate = pontos[i + 1];
    const cai = barriga * (de.distanceTo(ate) / 30);
    for (let k = 0; k < 6; k++) {
      const t = k / 6;
      const p = new Vector3().lerpVectors(de, ate, t);
      p.y -= 4 * cai * t * (1 - t);
      ps.push(p);
    }
  }
  ps.push(pontos[pontos.length - 1].clone());
  const curva = new Curva(ps, 1.5);
  const centro = curva.ponto(curva.total / 2, new Vector3());
  let r = 0;
  for (let i = 0; i < curva.n; i++) {
    r = Math.max(r, curva.amostra(i, a).distanceTo(centro));
  }
  return { curva, ativo: true, centro, alcance2: (r + 3) ** 2 };
};

// -------------------------------------------------------------------- vento

export interface Corrente {
  curva: Curva;
  raio: number;
  /** Velocidade que a corrente dá, em m/s. */
  forca: number;
  dormindo: boolean;
  /** 0 parada, 1 soprando. */
  acordada: number;
  /** O assobio não acorda: espera o roteiro. */
  trancada?: boolean;
}

export interface Termica {
  base: Vector3;
  altura: number;
  raio: number;
  forca: number;
  dormindo: boolean;
  acordada: number;
  trancada?: boolean;
}

// ------------------------------------------------------------ orelhas-de-pau

/** Cogumelo de tronco: vira degrau enquanto a luz do assobio está nele. */
export interface Orelha {
  pos: Vector3;
  /** Para onde ele cresce, para longe do tronco. */
  yaw: number;
  esc: number;
  aberta: number;
  forma: Forma;
}

export const criarOrelha = (pos: Vector3, yaw: number, esc: number): Orelha => ({
  pos: pos.clone(),
  yaw,
  esc,
  aberta: 0,
  forma: caixa(
    new Vector3(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(1.5 * esc).add(pos).setY(pos.y - 0.25),
    new Vector3(1.9 * esc, 0.25, 1.6 * esc),
    new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw),
    { piso: "folha", ativo: false },
  ),
});

// ------------------------------------------------------------------- teias

/** Teia de linha preta. Encostar leva uma fita, e a teia se rompe. */
export interface Teia {
  pos: Vector3;
  yaw: number;
  esc: number;
  /** Segundos desde que rompeu, ou -1 se está inteira. */
  rota: number;
}

// ---------------------------------------------------------------- lanternas

/** Pipa com uma lanterna pendurada. Acende quando Tiê encosta, e sobe. */
export interface Lanterna {
  casa: Vector3;
  acesa: boolean;
  /** Até onde a luz dela chega. */
  raio: number;
  /** 0 no chão, 1 no alto da linha. */
  voo: number;
}

// --------------------------------------------------------------------- nós

export interface Ponta {
  /** Onde a ponta fica quando ninguém segura. */
  casa: Vector3;
  pos: Vector3;
  solta: boolean;
}

/** Emaranhado de linha. Desfaz quando todas as pontas são puxadas. */
export class No {
  readonly pontas: Ponta[];
  /** Índice da ponta na mão de Tiê, ou -1. */
  puxando = -1;
  /** 0 a 1: quanto a ponta atual já esticou. */
  estica = 0;
  /** 0 a 1: quanto do nó já se desfez, para o desenho. */
  desfaz = 0;
  desfeito = false;
  ativo = true;
  /** Nó que aperta quando é puxado. Só se desfaz afrouxando. */
  aperta = false;
  /** A ponta não sai da mão. */
  preso = false;
  /** Quantas vezes já apertou. */
  apertos = 0;
  /** 0 a 1: quanto já afrouxou. */
  folga = 0;

  constructor(
    readonly pos: Vector3,
    readonly raio: number,
    pontas: Vector3[],
    /** Distância do nó em que a ponta se solta. */
    readonly alcance: number,
    /** De quão longe Tiê alcança uma ponta. */
    readonly pega = 3,
  ) {
    this.pontas = pontas.map((p) => ({
      casa: p.clone(),
      pos: p.clone(),
      solta: false,
    }));
  }

  get restam(): number {
    return this.pontas.filter((p) => !p.solta).length;
  }

  passo(dt: number, m: Mundo): void {
    const alvo = this.aperta ? this.folga : 1 - this.restam / this.pontas.length;
    this.desfaz = amortecer(
      this.desfaz,
      this.desfeito ? 1 : alvo * 0.8,
      this.desfeito ? 1.6 : 2.5,
      dt,
    );
    if (!this.ativo || this.desfeito) return;
    const j = m.jogador;
    if (this.puxando >= 0) {
      const ponta = this.pontas[this.puxando];
      ponta.pos.copy(j.pos);
      ponta.pos.y += 1;
      const d0 = ponta.casa.distanceTo(this.pos);
      const d = j.pos.distanceTo(this.pos);
      this.estica = limitar((d - d0) / Math.max(1, this.alcance - d0), 0, 1);
      if (this.aperta && this.estica > 0.5) this.apertar(m);
      else if (this.estica >= 1) this.soltarPonta(m);
      return;
    }
    this.estica = 0;
    if (j.travado || j.estado === "puxao") return;
    for (let i = 0; i < this.pontas.length; i++) {
      const p = this.pontas[i];
      if (p.solta) continue;
      p.pos.lerp(p.casa, 1 - Math.exp(-3 * dt));
      a.copy(j.pos);
      a.y += 0.9;
      if (a.distanceToSquared(p.casa) < this.pega ** 2) {
        this.puxando = i;
        m.emitir({ tipo: "noPega", pos: p.casa.clone() });
        return;
      }
    }
  }

  /** A linha volta para o nó e arranca a ponta da mão. */
  private apertar(m: Mundo): void {
    const j = m.jogador;
    this.apertos++;
    if (!this.preso) this.largar();
    j.vel.addScaledVector(a.copy(this.pos).sub(j.pos).setY(0).normalize(), 9);
    m.emitir({ tipo: "som", nome: "aperta" });
    m.emitir({ tipo: "tremor", forca: 0.35 });
  }

  /** Afrouxa uma parte. Quando a folga chega a 1, o nó se desfaz. */
  afrouxar(m: Mundo, quanto: number): void {
    this.folga = Math.min(1, this.folga + quanto);
    if (this.folga < 0.999) return;
    this.desfazerJa();
    this.desfaz = 0.8;
    m.emitir({ tipo: "noDesfeito", pos: this.pos.clone() });
  }

  private soltarPonta(m: Mundo): void {
    const j = m.jogador;
    this.pontas[this.puxando].solta = true;
    this.puxando = -1;
    // A linha solta de uma vez e empurra Tiê para longe do nó.
    a.copy(j.pos).sub(this.pos).setY(0).normalize();
    j.vel.addScaledVector(a, 7);
    j.fitas = j.fitasMax;
    const resta = this.restam;
    m.emitir({ tipo: "noPonta", pos: j.pos.clone(), resta });
    if (resta === 0) {
      this.desfeito = true;
      m.emitir({ tipo: "noDesfeito", pos: this.pos.clone() });
    }
  }

  largar(): void {
    this.puxando = -1;
    this.estica = 0;
  }

  desfazerJa(): void {
    for (const p of this.pontas) p.solta = true;
    this.puxando = -1;
    this.desfeito = true;
    this.desfaz = 1;
  }
}

// ---------------------------------------------------------------- montarias

export interface Montaria {
  pos: Vector3;
  vel: Vector3;
  yaw: number;
  rolagem: number;
  raio: number;
  aceita: boolean;
  deixaDescer: boolean;
  inclinar(x: number, z: number): void;
  assento(out: Vector3): Vector3;
}

export type EstadoRaia = "dormindo" | "vindo" | "esperando" | "voando" | "livre";

/** A pipa do avô: vai na frente, espera Tiê e ri quando ela assobia. */
export class PipaDoVo {
  readonly pos = new Vector3();
  readonly vel = new Vector3();
  /** Distância percorrida na rota. */
  s = 0;
  /** Cambalhota de riso: 1 no começo, 0 no fim. */
  ri = 0;
  /** Puxão na linha: a pipa mergulha um pouco e volta. */
  puxa = 0;
  /** Parada no ar, na hora da despedida. */
  parada: Vector3 | null = null;
  /** Para onde vai depois de solta. */
  rumo: Vector3 | null = null;
  private tempo = 0;
  private responde = 0;
  private readonly antes = new Vector3();

  constructor(
    readonly rota: Curva,
    /** Quantos metros na frente de Tiê. */
    private readonly folga: number,
  ) {}

  /** Coloca a pipa no lugar certo da rota para quem começa em `pos`. */
  alcancar(pos: Vector3): void {
    this.s = Math.min(this.rota.total, this.rota.maisPerto(pos.x, pos.y, pos.z, 0.3) + this.folga);
    this.rota.ponto(this.s, this.pos);
  }

  ouvir(): void {
    if (this.responde <= 0 && !this.parada && !this.rumo) this.responde = 0.8;
  }

  rir(): void {
    this.ri = 1;
  }

  passo(dt: number, m: Mundo): void {
    const j = m.jogador;
    this.tempo += dt;
    if (this.responde > 0) {
      this.responde -= dt;
      if (this.responde <= 0) {
        this.rir();
        m.emitir({ tipo: "resposta", pos: this.pos.clone(), notas: 2 });
      }
    }
    this.ri = Math.max(0, this.ri - dt / 1.5);
    this.puxa = Math.max(0, this.puxa - dt / 0.35);
    this.antes.copy(this.pos);
    const t = this.tempo;

    if (this.rumo) {
      a.copy(this.rumo).sub(this.pos);
      const d = a.length() || 1;
      this.vel.lerp(a.multiplyScalar(26 / d), 1 - Math.exp(-0.5 * dt));
      this.pos.addScaledVector(this.vel, dt);
      this.pos.x += Math.cos(t * 1.1) * 3 * dt;
      return;
    }

    const meu = this.rota.maisPerto(j.pos.x, j.pos.y, j.pos.z, 0.3);
    this.rota.tangente(meu, a);
    const falta = meu + this.folga - this.s;
    const vel = limitar(Math.max(0, j.vel.dot(a)) + falta * 0.9, 0, 48);
    this.s = Math.min(this.rota.total, this.s + vel * dt);
    if (this.parada) b.copy(this.parada);
    else this.rota.ponto(this.s, b);
    this.rota.tangente(this.s, a);
    // Devagar, desenha um oito no ar.
    const larga = this.parada ? 1.6 : 2 + 3 * (1 - limitar(vel / 20, 0, 1));
    const lado = (this.parada ? 0 : 6.5) + Math.sin(t * 0.8) * larga;
    b.x -= a.z * lado;
    b.z += a.x * lado;
    b.y += Math.sin(t * 1.6) * larga * 0.45 - Math.sin(this.puxa * Math.PI) * 2.6;
    if (this.ri > 0) {
      const g = (1 - this.ri) * Math.PI * 2;
      b.y += (1 - Math.cos(g)) * 3.4;
      b.addScaledVector(a, Math.sin(g) * 3.4);
    }
    this.pos.lerp(b, 1 - Math.exp(-5 * dt));
    this.vel.copy(this.pos).sub(this.antes).divideScalar(Math.max(dt, 1e-4));
  }
}

/** Arraia: metade bicho, metade pipa. */
export class Raia implements Montaria {
  readonly pos = new Vector3();
  readonly vel = new Vector3();
  yaw = 0;
  rolagem = 0;
  arfagem = 0;
  estado: EstadoRaia = "dormindo";
  /** Distância percorrida na rota. */
  s = 0;
  /** Batida de asa, em voltas. */
  asa = Math.random();
  deixaDescer = false;
  chegou = false;
  velocidade = 0;
  /** Só enfeita: acorda e sai voando, sem esperar ninguém. */
  cenario = false;
  /** O assobio não acorda: espera o roteiro. */
  trancada = false;

  private readonly desvio = new Vector3();
  private readonly querDesvio = new Vector3();
  private readonly antes = new Vector3();
  private tempo = Math.random() * 10;

  constructor(
    public rota: Curva,
    /** Envergadura em metros. */
    readonly tamanho: number,
    private readonly cruzeiro: number,
    readonly folga: number,
    private readonly volta = false,
  ) {
    rota.ponto(0, this.pos);
    rota.tangente(0, a);
    this.yaw = Math.atan2(a.x, a.z);
    this.antes.copy(this.pos);
  }

  get raio(): number {
    return this.tamanho * 0.42 + 1.2;
  }

  get aceita(): boolean {
    return this.estado === "esperando" || this.estado === "voando";
  }

  acordar(): void {
    if (this.estado === "dormindo") this.estado = this.cenario ? "livre" : "vindo";
  }

  /** Troca o caminho sem dar salto: a rota nova começa onde a arraia está. */
  seguir(pontos: Vector3[]): void {
    a.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    this.rota = new Curva([this.pos.clone(), this.pos.clone().addScaledVector(a, 24), ...pontos]);
    this.s = 0;
    this.chegou = false;
  }

  /** A arraia escuta o corpo de Tiê: inclinar muda o caminho. */
  inclinar(x: number, z: number): void {
    const dir = x * Math.cos(this.yaw) - z * Math.sin(this.yaw);
    const frente = x * Math.sin(this.yaw) + z * Math.cos(this.yaw);
    this.querDesvio.set(
      limitar(-dir, -1, 1) * this.folga,
      limitar(-frente, -1, 1) * this.folga * 0.45,
      0,
    );
  }

  assento(out: Vector3): Vector3 {
    return out
      .copy(this.pos)
      .setY(this.pos.y + this.tamanho * 0.035 + 0.25);
  }

  passo(dt: number, m: Mundo): void {
    this.tempo += dt;
    const levando = m.jogador.montaria === this;
    let alvoVel = 0;
    let flutua = 0;
    switch (this.estado) {
      case "dormindo":
        break;
      case "vindo":
        flutua = 1.6;
        if (this.pos.distanceTo(this.base(a, flutua)) < 0.5) {
          this.estado = "esperando";
        }
        break;
      case "esperando":
        flutua = 1.6 + Math.sin(this.tempo * 1.3) * 0.25;
        if (levando) this.estado = "voando";
        break;
      case "voando":
        flutua = 1.6;
        alvoVel = this.cruzeiro;
        if (!levando && !this.volta) alvoVel = this.cruzeiro * 0.75;
        break;
      case "livre":
        flutua = 1.6;
        alvoVel = this.cruzeiro * 0.8;
        break;
    }
    this.velocidade = amortecer(this.velocidade, alvoVel, 0.9, dt);
    this.s += this.velocidade * dt;
    if (this.s >= this.rota.total) {
      if (this.volta || this.estado === "livre") this.s -= this.rota.total;
      else {
        this.s = this.rota.total;
        this.chegou = true;
      }
    }
    if (!levando) this.querDesvio.set(0, 0, 0);
    this.desvio.lerp(this.querDesvio, 1 - Math.exp(-1.8 * dt));

    this.antes.copy(this.pos);
    this.rota.tangente(this.s, b);
    const yawAlvo = Math.atan2(b.x, b.z);
    const giro = difAngulo(this.yaw, yawAlvo);
    this.yaw += giro * (1 - Math.exp(-3.5 * dt));
    this.base(a, flutua);
    // Desvio lateral no plano da rota.
    a.x += -Math.cos(yawAlvo) * this.desvio.x;
    a.z += Math.sin(yawAlvo) * this.desvio.x;
    a.y += this.desvio.y;
    const pressa = this.estado === "vindo" ? 1.1 : this.estado === "dormindo" ? 0 : 6;
    if (pressa > 0) this.pos.lerp(a, 1 - Math.exp(-pressa * dt));
    this.vel.copy(this.pos).sub(this.antes).divideScalar(Math.max(dt, 1e-4));
    this.rolagem = amortecer(
      this.rolagem,
      limitar(giro * 2.2 + (this.querDesvio.x - this.desvio.x) * -0.06, -0.8, 0.8),
      2.5,
      dt,
    );
    this.arfagem = amortecer(this.arfagem, limitar(b.y, -0.6, 0.6), 2, dt);
    const ritmo =
      this.estado === "dormindo"
        ? 0
        : 0.34 + limitar(b.y, -0.2, 0.8) * 0.5 + this.velocidade * 0.006;
    this.asa += ritmo * dt;
  }

  private base(out: Vector3, sobe: number): Vector3 {
    this.rota.ponto(this.s, out);
    out.y += sobe;
    return out;
  }
}

// ----------------------------------------------------------- pipas com cerol

export type EstadoCortante = "patrulha" | "caca" | "foge" | "tonta" | "presa";

/** Pipa preta com cerol na linha: persegue a rabiola de Tiê. */
export class Cortante {
  readonly pos: Vector3;
  readonly vel = new Vector3();
  estado: EstadoCortante = "patrulha";
  yaw = 0;
  /** Caminho em volta da torre: atrás de Tiê, a pipa enrola a própria linha. */
  rota: Curva | null = null;
  /** Distância que já enrolou. */
  s = 0;
  private relogio = 0;
  private readonly fase = Math.random() * Math.PI * 2;

  constructor(
    readonly casa: Vector3,
    readonly ronda: number,
    public alcance: number,
    readonly rapidez: number,
    /** Tamanho em relação à pipa comum. */
    readonly escala = 1,
  ) {
    this.pos = casa.clone();
    this.pos.x += ronda;
  }

  /** A linha acabou: fica presa em `lugar`. */
  prender(lugar: Vector3): void {
    this.casa.copy(lugar);
    this.estado = "presa";
  }

  atordoar(tempo: number): void {
    if (this.estado === "presa") return;
    this.estado = "tonta";
    this.relogio = tempo;
  }

  passo(dt: number, m: Mundo): void {
    if (this.estado === "presa") {
      this.pos.lerp(this.casa, 1 - Math.exp(-5 * dt));
      return;
    }
    this.relogio -= dt;
    const j = m.jogador;
    a.copy(j.pos);
    a.y += 1.4;
    const d = a.distanceTo(this.pos);
    const foraDeCasa = this.pos.distanceTo(this.casa);
    const podeCacar = !j.travado && j.estado !== "puxao";

    if (this.estado === "patrulha" && d < this.alcance && podeCacar) {
      this.estado = "caca";
      m.emitir({ tipo: "cortanteViu", pos: this.pos.clone() });
    } else if (
      this.estado === "caca" &&
      (d > this.alcance * 1.6 || foraDeCasa > this.alcance * 2.6 || !podeCacar)
    ) {
      this.estado = "patrulha";
    } else if (
      (this.estado === "foge" || this.estado === "tonta") &&
      this.relogio <= 0
    ) {
      this.estado = "patrulha";
    }

    switch (this.estado) {
      case "patrulha": {
        const t = m.tempo * 0.5 + this.fase;
        b.set(
          this.casa.x + Math.cos(t) * this.ronda,
          this.casa.y + Math.sin(t * 1.7) * 3,
          this.casa.z + Math.sin(t) * this.ronda,
        ).sub(this.pos);
        this.vel.lerp(
          b.multiplyScalar(0.8).clampLength(0, 11),
          1 - Math.exp(-1.6 * dt),
        );
        break;
      }
      case "caca": {
        if (this.rota) {
          const tie = this.rota.maisPerto(a.x, a.y, a.z, 2);
          if (tie > this.s) this.s = Math.min(tie, this.s + this.rapidez * dt);
          this.rota.ponto(this.s, b).sub(this.pos).multiplyScalar(3);
          this.vel.lerp(b.clampLength(0, this.rapidez * 1.6), 1 - Math.exp(-6 * dt));
        } else {
          b.copy(a).addScaledVector(j.vel, 0.28).sub(this.pos);
          b.normalize().multiplyScalar(this.rapidez);
          this.vel.lerp(b, 1 - Math.exp(-1.9 * dt));
        }
        if (d < 1.6 * this.escala + 0.4 && j.cortar(m, this.pos)) {
          this.estado = "foge";
          this.relogio = 3.2;
        }
        break;
      }
      case "foge":
        b.copy(this.pos).sub(a).normalize().multiplyScalar(13);
        b.y = 7;
        this.vel.lerp(b, 1 - Math.exp(-2.4 * dt));
        break;
      case "tonta":
        this.vel.multiplyScalar(Math.exp(-1.6 * dt));
        this.vel.y -= 3 * dt;
        break;
    }
    this.pos.addScaledVector(this.vel, dt);
    const chao = m.terreno.altura(this.pos.x, this.pos.z) + 2.4;
    if (this.pos.y < chao) this.pos.y = chao;
    if (this.vel.x ** 2 + this.vel.z ** 2 > 1) {
      this.yaw = Math.atan2(this.vel.x, this.vel.z);
    }
  }
}

// -------------------------------------------------------------- coletáveis

export interface Retalho {
  id: string;
  pos: Vector3;
  /** Fora do caminho principal. */
  oculto: boolean;
  pego: boolean;
  visivel: boolean;
}

export interface PipaPerdida {
  id: string;
  pos: Vector3;
  pega: boolean;
}
