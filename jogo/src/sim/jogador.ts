import { Vector3 } from "three";
import type { Forma, Piso } from "./colisao";
import { contato, topo } from "./colisao";
import {
  amortecer,
  aproximar,
  difAngulo,
  limitar,
  mistura,
  suave,
} from "./matematica";
import type { Mundo } from "./mundo";
import type { Montaria, Trilho } from "./entidades";

/** Comandos de um passo. x e z já estão no espaço do mundo, módulo de 0 a 1. */
export interface Entrada {
  x: number;
  z: number;
  pular: boolean;
  escorregar: boolean;
  assobiar: boolean;
}

export const semEntrada = (): Entrada => ({
  x: 0,
  z: 0,
  pular: false,
  escorregar: false,
  assobiar: false,
});

export type Estado =
  | "chao"
  | "escorregando"
  | "ar"
  | "planando"
  | "trilho"
  | "montado"
  | "puxao";

const G_SUBINDO = 21;
const G_CAINDO = 29;
const G_MERGULHO = 36;
const PULO = 10.2;
const CORRER = 8.6;
const DEGRAU = 0.55;
const RAIO = 0.36;
const CRUZEIRO = 14.5;
const DESCIDA = 1.9;
/** O mesmo, com o vento do mundo inteiro a favor. */
const CRUZEIRO_SOPRO = 23;
const DESCIDA_SOPRO = 0.5;
const VEL_MAX = 42;

const n = new Vector3();
const v1 = new Vector3();
const v2 = new Vector3();
const p1 = new Vector3();

export class Jogador {
  readonly pos = new Vector3();
  readonly vel = new Vector3();
  estado: Estado = "chao";
  /** Para onde o corpo aponta. */
  yaw = 0;
  /** Inclinação lateral na curva, de -1 a 1. */
  inclina = 0;
  /** Fase da passada, em voltas. */
  passada = 0;

  readonly normalChao = new Vector3(0, 1, 0);
  piso: Piso = "areia";
  molhado = false;
  tempoNoAr = 0;
  tempoNoChao = 0;
  mergulhando = false;
  /** Dentro de uma corrente de ar neste passo. */
  naCorrente = 0;

  planarLiberado = false;
  fitasMax = 0;
  /** Quantas fitas o vento do lugar consegue acender. */
  teto = Infinity;
  fitas = 0;
  /** O roteiro pode desligar a pipa (capítulo sem vento). */
  semVento = false;
  /** Quanto o vento do mundo ajuda o voo, de 0 a 1. */
  sopro = 0;
  /** Reduz a corrida em trechos pesados. */
  peso = 1;

  /** Comandos trancados por uma cena. */
  travado = false;
  /** Durante uma cena, caminha até aqui. */
  guia: Vector3 | null = null;

  trilho: Trilho | null = null;
  trilhoS = 0;
  trilhoDir = 1;
  trilhoVel = 0;
  montaria: Montaria | null = null;
  readonly lugarMontado = new Vector3();

  private antesPular = false;
  private antesAssobiar = false;
  private bufferPulo = 9;
  private soltouPulo = true;
  private desdeChao = 0;
  private recarga = 0;
  private esperaTrilho = 0;
  private esperaMonta = 0;
  private esperaAssobio = 0;
  private esperaBorda = 0;
  private esperaCorte = 0;
  /** Subindo de um quique: a altura não depende do botão. */
  private quicou = false;
  private readonly puxaDe = new Vector3();
  private readonly puxaPara = new Vector3();
  private puxaT = 0;

  get velH(): number {
    return Math.hypot(this.vel.x, this.vel.z);
  }

  get noChao(): boolean {
    return this.estado === "chao" || this.estado === "escorregando";
  }

  colocar(pos: Vector3, yaw: number): void {
    this.pos.copy(pos);
    this.vel.set(0, 0, 0);
    this.yaw = yaw;
    this.estado = "ar";
    this.trilho = null;
    this.montaria = null;
    this.inclina = 0;
    this.mergulhando = false;
    this.tempoNoAr = 0;
  }

  /** Fitas da rabiola cheia, com o vento que há. */
  get cheia(): number {
    return Math.min(this.fitasMax, this.teto);
  }

  /** A linha do avô puxa Tiê de volta para um lugar seguro. */
  puxarPara(destino: Vector3): void {
    if (this.estado === "puxao") return;
    this.puxaDe.copy(this.pos);
    this.puxaPara.copy(destino);
    this.puxaT = 0;
    this.estado = "puxao";
    this.trilho = null;
    this.montaria = null;
    this.vel.set(0, 0, 0);
  }

  /** Um fio com cerol encostou na rabiola. */
  cortar(m: Mundo, de: Vector3): boolean {
    if (this.esperaCorte > 0 || this.estado === "puxao" || this.travado) {
      return false;
    }
    this.esperaCorte = 1.4;
    if (this.fitas > 0) this.fitas--;
    v1.copy(this.pos).sub(de).setY(0);
    if (v1.lengthSq() < 0.01) v1.set(0, 0, 1);
    v1.normalize();
    this.vel.addScaledVector(v1, 7);
    this.vel.y = Math.max(this.vel.y, 5);
    if (this.noChao || this.estado === "trilho") this.irParaAr();
    m.emitir({ tipo: "corte", pos: this.pos.clone() });
    return true;
  }

  passo(dt: number, bruta: Entrada, m: Mundo): void {
    const e = this.filtrar(bruta);
    const apertouPulo = e.pular && !this.antesPular;
    const apertouAssobio = e.assobiar && !this.antesAssobiar;
    this.antesPular = e.pular;
    this.antesAssobiar = e.assobiar;
    if (!e.pular) this.soltouPulo = true;

    this.bufferPulo = apertouPulo ? 0 : this.bufferPulo + dt;
    this.esperaTrilho -= dt;
    this.esperaMonta -= dt;
    this.esperaAssobio -= dt;
    this.esperaBorda -= dt;
    this.esperaCorte -= dt;

    if (apertouAssobio && this.esperaAssobio <= 0 && this.estado !== "puxao") {
      this.esperaAssobio = 0.75;
      m.assobiar(this.pos);
    }

    this.naCorrente = 0;
    switch (this.estado) {
      case "puxao":
        this.passoPuxao(dt, m);
        break;
      case "trilho":
        this.passoTrilho(dt, e, m);
        break;
      case "montado":
        this.passoMontado(dt, e, m);
        break;
      default: {
        const partes = Math.max(
          1,
          Math.ceil((this.vel.length() * dt) / 0.32),
        );
        for (let i = 0; i < partes; i++) this.passoLivre(dt / partes, e, m);
      }
    }

    const seguro =
      this.noChao || this.naCorrente > 0.3 || this.estado === "trilho";
    if (seguro || this.estado === "montado" || this.sopro > 0) {
      this.recarga += dt;
      const cada = this.noChao ? 0.1 : seguro ? 0.22 : 0.8;
      if (this.recarga >= cada) {
        this.recarga = 0;
        if (this.fitas < this.cheia) this.fitas++;
      }
    } else {
      this.recarga = 0;
    }
  }

  private filtrar(b: Entrada): Entrada {
    if (!this.travado) return b;
    const e = semEntrada();
    if (this.guia) {
      const dx = this.guia.x - this.pos.x;
      const dz = this.guia.z - this.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.4) {
        const forca = 0.42;
        e.x = (dx / d) * forca;
        e.z = (dz / d) * forca;
      }
    }
    return e;
  }

  private passoLivre(dt: number, e: Entrada, m: Mundo): void {
    if (this.noChao) this.passoChao(dt, e, m);
    else this.passoAr(dt, e, m);
  }

  // ------------------------------------------------------------------ chão

  private chaoSuporte(
    m: Mundo,
    x: number,
    z: number,
    yMax: number,
    normal: Vector3,
  ): { y: number; forma: Forma | null; molhado: boolean } {
    const t = m.terreno;
    let y = t.altura(x, z);
    let forma: Forma | null = null;
    let molhado = false;
    if (t.agua !== null && y < t.agua - 0.04) {
      // Rápido, Tiê desliza na superfície. Devagar, anda no raso.
      const fundo = mistura(
        0.42,
        0.05,
        this.estado === "escorregando" ? suave(6, 13, this.velH) : 0,
      );
      if (y < t.agua - fundo) {
        y = t.agua - fundo;
        normal.set(0, 1, 0);
      } else {
        t.normal(x, z, normal);
      }
      molhado = true;
    } else {
      t.normal(x, z, normal);
    }
    for (const f of m.colisores.perto(x, z)) {
      if (!f.ativo) continue;
      const h = topo(f, x, z, yMax, v2);
      if (h > y && v2.y > 0.5) {
        y = h;
        forma = f;
        molhado = false;
        normal.copy(v2);
      }
    }
    return { y, forma, molhado };
  }

  private passoChao(dt: number, e: Entrada, m: Mundo): void {
    this.tempoNoChao += dt;
    this.desdeChao = 0;
    const forca = Math.hypot(e.x, e.z);
    const ingreme = this.normalChao.y < 0.66;
    const quer = e.escorregar || ingreme;

    if (quer && this.estado === "chao") {
      this.estado = "escorregando";
      // Entra no escorregão com um pequeno impulso, para responder na hora.
      if (forca > 0.1 && this.velH < 7) {
        this.vel.x += (e.x / forca) * 3;
        this.vel.z += (e.z / forca) * 3;
      }
      m.emitir({ tipo: "escorrega" });
    } else if (!quer && this.estado === "escorregando") {
      this.estado = "chao";
    }

    if (this.bufferPulo < 0.13 && !this.travado) {
      this.pular(m);
      return;
    }

    if (this.esperaMonta <= 0 && this.tentarMontar(m)) return;
    // Vento que sobe tira Tiê do chão.
    const voa = this.planarLiberado && !this.semVento && !this.travado;
    if (voa && m.ventoEm(this.pos, v1) > 0.35 && v1.y > 1.5) {
      this.vel.y = 6;
      this.irParaAr();
      return;
    }
    if (this.estado === "escorregando") this.escorregar(dt, e, forca, m);
    else this.correr(dt, e, forca, m);
  }

  private correr(dt: number, e: Entrada, forca: number, m: Mundo): void {
    const v = this.vel;
    const s = this.velH;
    if (forca > 0.05) {
      const dx = e.x / forca;
      const dz = e.z / forca;
      const subida = -(dx * this.normalChao.x + dz * this.normalChao.z);
      const max =
        CORRER *
        this.peso *
        Math.min(1, forca) *
        (1 - limitar(subida, -0.35, 0.7) * 0.55) *
        (this.molhado ? 0.72 : 1);
      if (s <= max + 0.6) {
        const ax = dx * max - v.x;
        const az = dz * max - v.z;
        const d = Math.hypot(ax, az);
        const passo = Math.min(1, (54 * dt) / (d || 1));
        v.x += ax * passo;
        v.z += az * passo;
      } else {
        // Chegou veloz: conserva o embalo e obedece a direção.
        const rumo = Math.atan2(v.x, v.z);
        const novo =
          rumo +
          limitar(difAngulo(rumo, Math.atan2(dx, dz)), -5.5 * dt, 5.5 * dt);
        const sn = aproximar(s, max, (this.molhado ? 26 : 13) * dt);
        v.x = Math.sin(novo) * sn;
        v.z = Math.cos(novo) * sn;
      }
      this.yaw += limitar(
        difAngulo(this.yaw, Math.atan2(v.x, v.z)),
        -14 * dt,
        14 * dt,
      );
    } else {
      const sn = Math.max(0, s - (s > CORRER + 1 ? 20 : 44) * dt);
      const k = s > 0 ? sn / s : 0;
      v.x *= k;
      v.z *= k;
    }
    this.inclina = amortecer(this.inclina, 0, 8, dt);

    const yAntes = this.pos.y;
    this.pos.x += v.x * dt;
    this.pos.z += v.z * dt;
    const parede = this.sairDasParedes(m);
    if (parede && this.tentarBorda(e, forca, m)) return;

    const c = this.chaoSuporte(
      m,
      this.pos.x,
      this.pos.z,
      this.pos.y + DEGRAU,
      n,
    );
    const queda = this.pos.y - c.y;
    if (queda > 0.3 + this.velH * dt * 1.4) {
      this.irParaAr();
      return;
    }
    this.pos.y = c.y;
    v.y = limitar((this.pos.y - yAntes) / dt, -20, 12);
    this.registrarChao(c.forma, c.molhado, m);

    const sp = this.velH;
    if (sp > 0.6) {
      const antes = this.passada;
      this.passada += (sp * dt) / mistura(1.7, 2.7, limitar(sp / CORRER, 0, 1));
      if (Math.floor(antes * 2) !== Math.floor(this.passada * 2)) {
        m.emitir({
          tipo: "passo",
          forca: limitar(sp / CORRER, 0.3, 1),
          piso: this.molhado ? "agua" : this.piso,
        });
      }
    }
  }

  private escorregar(dt: number, e: Entrada, forca: number, m: Mundo): void {
    const v = this.vel;
    v.y -= G_SUBINDO * dt;

    const s0 = v.length();
    const liso = m.atritoEscorrega * (this.molhado ? 2.6 : 1);
    const arrasto = (0.055 * s0 + 0.0032 * s0 * s0 + 0.25) * liso;
    if (s0 > 0.01) v.multiplyScalar(Math.max(0, 1 - (arrasto * dt) / s0));

    const s = this.velH;
    if (forca > 0.1) {
      const dx = e.x / forca;
      const dz = e.z / forca;
      if (s < 8.5) {
        v.x += dx * 13 * forca * dt;
        v.z += dz * 13 * forca * dt;
      }
      if (s > 1) {
        const rumo = Math.atan2(v.x, v.z);
        const d = difAngulo(rumo, Math.atan2(dx, dz));
        const taxa = mistura(3.6, 1.55, suave(6, 34, s)) * forca;
        const giro = limitar(d, -taxa * dt, taxa * dt);
        const cos = Math.cos(giro);
        const sen = Math.sin(giro);
        const vx = v.x * cos + v.z * sen;
        v.z = v.z * cos - v.x * sen;
        v.x = vx;
        this.inclina = amortecer(
          this.inclina,
          limitar(d * 1.1, -1, 1) * suave(3, 14, s),
          7,
          dt,
        );
        // Contra a direção do movimento: freia.
        if (Math.abs(d) > 2) v.multiplyScalar(1 - 1.6 * dt);
      }
    } else {
      this.inclina = amortecer(this.inclina, 0, 5, dt);
    }

    this.pos.addScaledVector(v, dt);
    const parede = this.sairDasParedes(m);
    if (parede > 9) m.emitir({ tipo: "batida", forca: parede });

    const c = this.chaoSuporte(
      m,
      this.pos.x,
      this.pos.z,
      this.pos.y + DEGRAU,
      n,
    );
    const vaoSobre = this.pos.y - c.y;
    const vn = v.dot(n);
    if (vaoSobre <= 0.001) {
      this.pos.y = c.y;
      if (vn < 0) v.addScaledVector(n, -vn);
    } else if (vaoSobre < 0.16 && vn < 1.2) {
      this.pos.y = c.y;
      v.addScaledVector(n, -vn);
    } else {
      this.irParaAr();
      return;
    }
    this.registrarChao(c.forma, c.molhado, m);
    if (this.velH > 0.8) {
      this.yaw += limitar(
        difAngulo(this.yaw, Math.atan2(v.x, v.z)),
        -9 * dt,
        9 * dt,
      );
    }
  }

  private registrarChao(f: Forma | null, molhado: boolean, m: Mundo): void {
    this.normalChao.copy(n);
    this.molhado = molhado;
    this.piso = f ? f.piso : m.pisoEm(this.pos.x, this.pos.z);
    if (f && f.quica > 0) this.quicar(f.quica, m);
  }

  private quicar(forca: number, m: Mundo): void {
    this.vel.y = forca;
    this.irParaAr();
    this.quicou = true;
    this.fitas = this.cheia;
    m.emitir({ tipo: "quique", pos: this.pos.clone() });
  }

  private pular(m: Mundo): void {
    const v = this.vel;
    const embalo = this.estado === "escorregando" ? Math.max(0, v.y) : 0;
    v.y = PULO * mistura(1, this.peso, 0.6) + embalo * 0.85;
    this.bufferPulo = 9;
    this.soltouPulo = false;
    this.irParaAr();
    this.desdeChao = 9;
    m.emitir({ tipo: "pulo" });
  }

  private irParaAr(): void {
    this.estado = "ar";
    this.tempoNoAr = 0;
    this.tempoNoChao = 0;
    this.mergulhando = false;
    this.molhado = false;
    this.quicou = false;
  }

  // -------------------------------------------------------------------- ar

  private passoAr(dt: number, e: Entrada, m: Mundo): void {
    const v = this.vel;
    this.tempoNoAr += dt;
    this.desdeChao += dt;
    const forca = Math.hypot(e.x, e.z);

    if (this.bufferPulo < 0.05) {
      if (this.desdeChao < 0.13) {
        this.pular(m);
      } else if (this.fitas > 0 && !this.semVento) {
        this.rajada(e, forca, m);
      }
    }

    const podePlanar = this.planarLiberado && !this.semVento;
    const corrente = m.ventoEm(this.pos, v1);
    this.naCorrente = Math.max(this.naCorrente, corrente);
    const querPlanar =
      podePlanar &&
      !e.escorregar &&
      ((e.pular && (v.y < 1.5 || this.soltouPulo)) || corrente > 0.25) &&
      this.tempoNoAr > 0.1;

    if (querPlanar && this.estado !== "planando") {
      this.estado = "planando";
      m.emitir({ tipo: "abrirPipa" });
    } else if (!querPlanar && this.estado === "planando") {
      this.estado = "ar";
      m.emitir({ tipo: "fecharPipa" });
    }
    const mergulhava = this.mergulhando;
    this.mergulhando = e.escorregar && this.tempoNoAr > 0.12;
    if (this.mergulhando && !mergulhava) m.emitir({ tipo: "mergulho" });

    if (this.estado === "planando") this.planar(dt, e, forca);
    else this.cair(dt, e, forca);

    if (corrente > 0) {
      // v1 é a velocidade que a corrente quer dar.
      const k = 1 - Math.exp(-3.2 * corrente * dt);
      v.lerp(v1, k);
      if (forca > 0.1) {
        v.x += e.x * 16 * dt;
        v.z += e.z * 16 * dt;
      }
    }
    if (v.y < -VEL_MAX) v.y = -VEL_MAX;

    const yAntes = this.pos.y;
    this.pos.addScaledVector(v, dt);
    const parede = this.sairDasParedes(m);
    if (parede > 9) m.emitir({ tipo: "batida", forca: parede });
    if (parede && this.tentarBorda(e, forca, m)) return;

    if (this.velH > 1.2) {
      this.yaw += limitar(
        difAngulo(this.yaw, Math.atan2(v.x, v.z)),
        -10 * dt,
        10 * dt,
      );
    }

    if (this.esperaTrilho <= 0 && v.y < 5 && this.agarrarTrilho(m)) return;
    if (this.esperaMonta <= 0 && this.tentarMontar(m)) return;

    const c = this.chaoSuporte(
      m,
      this.pos.x,
      this.pos.z,
      Math.max(yAntes, this.pos.y) + 0.22,
      n,
    );
    if (this.pos.y <= c.y) {
      const vn = v.dot(n);
      this.pos.y = c.y;
      if (vn < 0.5) this.pousar(c.forma, c.molhado, -vn, e, m);
    }
  }

  private cair(dt: number, e: Entrada, forca: number): void {
    const v = this.vel;
    const g = this.mergulhando
      ? G_MERGULHO
      : v.y > 0 && (e.pular || this.quicou)
        ? G_SUBINDO
        : v.y > 0
          ? G_CAINDO * 1.25
          : G_CAINDO;
    v.y -= g * dt;
    const s = this.velH;
    if (forca > 0.05) {
      const dx = e.x / forca;
      const dz = e.z / forca;
      const max = CORRER * this.peso * Math.min(1, forca);
      if (s <= max + 0.5) {
        const ax = dx * max - v.x;
        const az = dz * max - v.z;
        const d = Math.hypot(ax, az);
        const passo = Math.min(1, (24 * dt) / (d || 1));
        v.x += ax * passo;
        v.z += az * passo;
      } else {
        this.virar(dt, dx, dz, this.mergulhando ? 1.7 : 2.4);
      }
    }
    if (this.mergulhando && s > 1) {
      // A altura perdida vira velocidade, com 80% de rendimento.
      const ganho = (9.4 * 0.8 * Math.max(0, -v.y)) / Math.max(s, 9);
      const sn = Math.min(VEL_MAX - 2, s + ganho * dt);
      v.x *= sn / s;
      v.z *= sn / s;
    }
    if (!this.mergulhando) this.inclina = amortecer(this.inclina, 0, 5, dt);
  }

  private virar(dt: number, dx: number, dz: number, taxa: number): void {
    const v = this.vel;
    const s = this.velH;
    const rumo = Math.atan2(v.x, v.z);
    const d = difAngulo(rumo, Math.atan2(dx, dz));
    const novo = rumo + limitar(d, -taxa * dt, taxa * dt);
    const sn = Math.abs(d) > 2 ? Math.max(0, s - 12 * dt) : s;
    v.x = Math.sin(novo) * sn;
    v.z = Math.cos(novo) * sn;
    this.inclina = amortecer(this.inclina, limitar(d * 1.2, -1, 1), 5, dt);
  }

  private planar(dt: number, e: Entrada, forca: number): void {
    const v = this.vel;
    let s = this.velH;
    if (s < 0.5) {
      v.x += Math.sin(this.yaw) * 0.6;
      v.z += Math.cos(this.yaw) * 0.6;
      s = this.velH;
    }
    if (forca > 0.1) {
      this.virar(
        dt,
        e.x / forca,
        e.z / forca,
        mistura(3, 1.8, limitar((s - 10) / 25, 0, 1)) * forca,
      );
      s = Math.max(0.1, this.velH);
    } else {
      this.inclina = amortecer(this.inclina, 0, 3, dt);
    }
    const cruzeiro = mistura(CRUZEIRO, CRUZEIRO_SOPRO, this.sopro);
    const descida = mistura(DESCIDA, DESCIDA_SOPRO, this.sopro);
    const sobra = s - cruzeiro;
    const alvo =
      -descida + (sobra > 0 ? Math.min(sobra * 0.85, 15) : sobra * 0.1);
    v.y = amortecer(v.y, alvo, v.y < alvo ? 4.4 : 1.9, dt);
    // Subir gasta a velocidade que sobra: o mergulho volta como altura.
    const gasto =
      sobra > 0
        ? ((Math.max(0, v.y + descida) * 9.4) / Math.max(s, 9)) * dt
        : 0;
    const sn = amortecer(
      Math.max(s - gasto, Math.min(s, cruzeiro)),
      cruzeiro,
      sobra > 0 ? 0.1 : 1.1,
      dt,
    );
    v.x *= sn / s;
    v.z *= sn / s;
  }

  private rajada(e: Entrada, forca: number, m: Mundo): void {
    const v = this.vel;
    this.fitas--;
    this.bufferPulo = 9;
    this.soltouPulo = true;
    v.y = Math.max(v.y * 0.35, 0) + 12.5;
    const rx = forca > 0.1 ? e.x / forca : Math.sin(this.yaw);
    const rz = forca > 0.1 ? e.z / forca : Math.cos(this.yaw);
    const s = this.velH;
    if (s < 24) {
      v.x += rx * 4.5;
      v.z += rz * 4.5;
    }
    m.emitir({ tipo: "rajada", pos: this.pos.clone(), resta: this.fitas });
  }

  private pousar(
    f: Forma | null,
    molhado: boolean,
    impacto: number,
    e: Entrada,
    m: Mundo,
  ): void {
    const v = this.vel;
    if (this.estado === "planando") m.emitir({ tipo: "fecharPipa" });
    this.normalChao.copy(n);
    this.molhado = molhado;
    this.piso = f ? f.piso : m.pisoEm(this.pos.x, this.pos.z);
    if (f && f.quica > 0) {
      this.quicar(f.quica, m);
      return;
    }
    const antes = v.length();
    v.addScaledVector(n, impacto);
    if (e.escorregar) {
      const depois = v.length();
      if (depois > 1) {
        v.multiplyScalar((depois + (antes - depois) * 0.15) / depois);
      }
      this.estado = "escorregando";
      // Pousou no embalo da descida: recompensa pequena e som próprio.
      if (n.y < 0.97 && depois > 12 && impacto < antes * 0.45) {
        v.multiplyScalar(1.06);
        m.emitir({ tipo: "deslizePerfeito", pos: this.pos.clone() });
      }
    } else {
      this.estado = "chao";
    }
    this.tempoNoChao = 0;
    this.mergulhando = false;
    m.emitir({
      tipo: "pouso",
      forca: limitar(impacto / 22, 0, 1.4),
      piso: molhado ? "agua" : this.piso,
      pos: this.pos.clone(),
    });
  }

  // --------------------------------------------------------------- paredes

  /** Empurra Tiê para fora das paredes. Devolve a força do choque. */
  private sairDasParedes(m: Mundo): number {
    let choque = 0;
    const formas = m.colisores.perto(this.pos.x, this.pos.z);
    if (formas.length === 0) return 0;
    for (let k = 0; k < 2; k++) {
      const y = this.pos.y + (k === 0 ? 0.94 : 1.3);
      for (const f of formas) {
        if (!f.ativo) continue;
        p1.set(this.pos.x, y, this.pos.z);
        const fundo = contato(f, p1, RAIO, n);
        if (fundo <= 0) continue;
        if (n.y > 0.7) continue;
        const h = Math.hypot(n.x, n.z);
        if (h < 0.05) {
          // Bateu a cabeça.
          if (n.y < 0 && this.vel.y > 0) this.vel.y = 0;
          continue;
        }
        const nx = n.x / h;
        const nz = n.z / h;
        this.pos.x += nx * fundo;
        this.pos.z += nz * fundo;
        const vn = this.vel.x * nx + this.vel.z * nz;
        if (vn < 0) {
          this.vel.x -= nx * vn;
          this.vel.z -= nz * vn;
          if (-vn > choque) {
            choque = -vn;
            this.normalParede.set(nx, 0, nz);
          }
        }
      }
    }
    return choque;
  }

  private readonly normalParede = new Vector3();

  /** Muretas e beirais: Tiê sobe sozinha se empurrar contra eles. */
  private tentarBorda(e: Entrada, forca: number, m: Mundo): boolean {
    if (forca < 0.3 || this.esperaBorda > 0) return false;
    const w = this.normalParede;
    if (e.x * w.x + e.z * w.z > -0.45 * forca) return false;
    const x = this.pos.x - w.x * 0.75;
    const z = this.pos.z - w.z * 0.75;
    let alvo = -Infinity;
    for (const f of m.colisores.perto(x, z)) {
      if (!f.ativo) continue;
      const h = topo(f, x, z, this.pos.y + 1.75, v2);
      if (h > alvo && v2.y > 0.6) alvo = h;
    }
    const sobe = alvo - this.pos.y;
    if (sobe < 0.4 || sobe > 1.7) return false;
    this.vel.set(-w.x * 4.2, Math.sqrt(2 * G_CAINDO * (sobe + 0.32)), -w.z * 4.2);
    this.irParaAr();
    this.desdeChao = 9;
    this.esperaBorda = 0.45;
    m.emitir({ tipo: "borda" });
    return true;
  }

  // --------------------------------------------------------------- trilhos

  private agarrarTrilho(m: Mundo): boolean {
    for (const t of m.trilhos) {
      if (!t.ativo || this.pos.distanceToSquared(t.centro) > t.alcance2) {
        continue;
      }
      const s = t.curva.maisPerto(this.pos.x, this.pos.y, this.pos.z);
      t.curva.ponto(s, p1);
      const dy = this.pos.y - p1.y;
      const dh = Math.hypot(this.pos.x - p1.x, this.pos.z - p1.z);
      if (dh > 1.25 || dy > 1 || dy < -0.9) continue;
      if (s < 0.6 || s > t.curva.total - 0.6) continue;
      t.curva.tangente(s, v2);
      const ao = this.vel.dot(v2);
      this.trilho = t;
      this.trilhoS = s;
      const olhar = Math.sin(this.yaw) * v2.x + Math.cos(this.yaw) * v2.z;
      this.trilhoDir = (Math.abs(ao) > 1 ? ao : olhar) >= 0 ? 1 : -1;
      this.trilhoVel = Math.max(Math.abs(ao), 11);
      if (this.estado === "planando") m.emitir({ tipo: "fecharPipa" });
      this.estado = "trilho";
      this.mergulhando = false;
      m.emitir({ tipo: "trilho", entrou: true });
      return true;
    }
    return false;
  }

  private passoTrilho(dt: number, e: Entrada, m: Mundo): void {
    const t = this.trilho;
    if (!t) {
      this.irParaAr();
      return;
    }
    t.curva.tangente(this.trilhoS, v1).multiplyScalar(this.trilhoDir);
    const apressa = e.escorregar ? 6 : 1.5;
    this.trilhoVel += (-v1.y * 17 + apressa - this.trilhoVel * 0.09) * dt;
    this.trilhoVel = limitar(this.trilhoVel, 8, 32);
    this.trilhoS += this.trilhoDir * this.trilhoVel * dt;
    const fim = this.trilhoS <= 0.2 || this.trilhoS >= t.curva.total - 0.2;
    t.curva.ponto(this.trilhoS, this.pos);
    this.vel.copy(v1).multiplyScalar(this.trilhoVel);
    this.yaw += limitar(
      difAngulo(this.yaw, Math.atan2(v1.x, v1.z)),
      -12 * dt,
      12 * dt,
    );
    this.inclina = amortecer(this.inclina, 0, 6, dt);
    if (fim || this.bufferPulo < 0.13) {
      const pulou = this.bufferPulo < 0.13;
      this.bufferPulo = 9;
      this.vel.y = Math.max(this.vel.y, 0) + (pulou ? PULO : 5.5);
      this.soltouPulo = false;
      this.trilho = null;
      this.esperaTrilho = pulou ? 0.4 : 0.7;
      this.irParaAr();
      this.desdeChao = 9;
      m.emitir({ tipo: "trilho", entrou: false });
      if (pulou) m.emitir({ tipo: "pulo" });
    }
  }

  // -------------------------------------------------------------- montaria

  private tentarMontar(m: Mundo): boolean {
    for (const r of m.montarias) {
      if (!r.aceita) continue;
      p1.copy(this.pos).sub(r.pos);
      if (p1.lengthSq() > (r.raio + 4) ** 2) continue;
      const dh = Math.hypot(p1.x, p1.z);
      const baixo = this.noChao ? -3 : -1.6;
      if (dh > r.raio || p1.y < baixo || p1.y > 2.6 || this.vel.y > 6) continue;
      if (this.estado === "planando") m.emitir({ tipo: "fecharPipa" });
      this.montaria = r;
      this.estado = "montado";
      this.mergulhando = false;
      this.lugarMontado.set(0, 0, 0);
      m.emitir({ tipo: "monta", pos: this.pos.clone() });
      return true;
    }
    return false;
  }

  private passoMontado(dt: number, e: Entrada, m: Mundo): void {
    const r = this.montaria;
    if (!r) {
      this.irParaAr();
      return;
    }
    r.inclinar(e.x, e.z);
    v1.copy(this.pos);
    r.assento(p1);
    this.pos.lerp(p1, 1 - Math.exp(-14 * dt));
    this.vel.copy(r.vel);
    this.yaw += limitar(difAngulo(this.yaw, r.yaw), -6 * dt, 6 * dt);
    this.inclina = amortecer(this.inclina, r.rolagem, 6, dt);
    if (this.bufferPulo < 0.13 && r.deixaDescer) {
      this.bufferPulo = 9;
      this.soltouPulo = false;
      this.montaria = null;
      this.vel.y = Math.max(this.vel.y, 0) + PULO * 1.15;
      this.esperaMonta = 1;
      this.irParaAr();
      this.desdeChao = 9;
      m.emitir({ tipo: "pulo" });
    }
  }

  desmontar(): void {
    if (this.estado !== "montado") return;
    this.montaria = null;
    this.vel.y = Math.max(this.vel.y, 0) + PULO;
    this.esperaMonta = 4;
    this.irParaAr();
    this.desdeChao = 9;
  }

  // ---------------------------------------------------------------- puxão

  private passoPuxao(dt: number, m: Mundo): void {
    const dist = this.puxaDe.distanceTo(this.puxaPara);
    this.puxaT += dt / limitar(dist / 40, 1.1, 2.2);
    const t = limitar(this.puxaT, 0, 1);
    const k = t * t * (3 - 2 * t);
    this.pos.lerpVectors(this.puxaDe, this.puxaPara, k);
    this.pos.y += Math.sin(Math.PI * k) * Math.min(12, 3 + dist * 0.12);
    if (t >= 1) {
      this.vel.set(0, 0, 0);
      this.irParaAr();
      this.fitas = this.cheia;
      m.emitir({
        tipo: "pouso",
        forca: 0.3,
        piso: this.piso,
        pos: this.pos.clone(),
      });
    }
  }
}
