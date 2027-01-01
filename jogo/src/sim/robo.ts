import { Vector3 } from "three";
import { semEntrada, type Entrada } from "./jogador";
import { difAngulo } from "./matematica";
import type { Mundo } from "./mundo";

/**
 * Robô que joga pelo caminho principal. Os testes usam o robô para provar que
 * todo capítulo pode ser terminado só com os comandos do jogador.
 */
export class Robo {
  private s = 0;
  private parado = 0;
  private relogio = 0;
  private assobiaEm = 0;
  private pulaAte = 0;
  private soltaAte = 0;
  private presoEm = 0;
  private readonly alvo = new Vector3();
  private readonly aux = new Vector3();
  private readonly ultimo = new Vector3();

  constructor(private readonly m: Mundo) {
    this.s = m.progresso();
  }

  passo(dt: number): Entrada {
    const e = semEntrada();
    const m = this.m;
    const j = m.jogador;
    this.relogio += dt;
    if (j.travado) return this.cena(e);

    const p = j.pos;
    const s = m.caminho.maisPerto(p.x, p.y, p.z, 0.35);
    // Só avança: laços no caminho não fazem o robô voltar.
    if (s > this.s && s < this.s + 70) this.s = s;
    if (this.relogio > this.presoEm + 6) {
      if (this.ultimo.distanceTo(p) < 3) this.s = s;
      this.ultimo.copy(p);
      this.presoEm = this.relogio;
    }

    const ate = m.sinais.linhaAte ?? m.caminho.total;
    this.s = Math.min(this.s, ate);
    m.caminho.ponto(Math.min(ate, this.s + 9 + j.velH * 0.55), this.alvo);
    // Subida a pique: um degrau de cada vez.
    if (this.alvo.y - p.y > 3) m.caminho.ponto(Math.min(ate, this.s + 4.5), this.alvo);
    let empurra = 1;

    const no = m.nos.find((q) => q.ativo && !q.desfeito);
    if (m.objetivo) this.alvo.copy(m.objetivo);
    if (m.sinais.assobie) {
      // O roteiro pede calma: parado, um assobio de cada vez.
      e.assobiar = this.relogio % 2.4 < 0.1;
      return e;
    }
    // A linha acaba aqui: espera a história.
    if (!no && !m.objetivo && ate < m.caminho.total && this.s > ate - 8) return e;
    const r = m.retalhos.find(
      (q) => !q.pego && q.visivel && !q.oculto && q.pos.distanceTo(p) < 34,
    );
    if (r) this.alvo.copy(r.pos);

    // Já apertou uma vez: para de puxar e espera a linha ceder.
    if (no?.preso && no.apertos > 0) return e;
    if (no && j.estado !== "montado" && (no.preso || (no.pega <= 3 && no.pos.distanceTo(p) < no.alcance * 1.7))) {
      if (no.puxando >= 0) {
        this.alvo
          .copy(p)
          .sub(no.pos)
          .setY(0)
          .normalize()
          .multiplyScalar(30)
          .add(p);
      } else {
        const ponta = no.pontas
          .filter((q) => !q.solta)
          .sort((a, b) => a.casa.distanceTo(p) - b.casa.distanceTo(p))[0];
        if (ponta) this.alvo.copy(ponta.casa);
      }
    }

    if (j.estado === "montado") {
      // Inclina para a ponta mais perto; sem ponta, deixa a arraia levar.
      if (no && no.puxando < 0) {
        const perto = no.pontas.find((q) => !q.solta && q.casa.distanceTo(p) < 45);
        if (!perto) return e;
        this.alvo.copy(perto.casa);
      } else return e;
    }

    // Dentro da corrente, deixa o vento levar.
    const ponta = no?.pontas.some((q) => !q.solta && q.casa.distanceTo(p) < 12);
    if (j.naCorrente > 0.3 && !(no && (no.puxando >= 0 || ponta))) {
      e.pular = true;
      return e;
    }

    const dx = this.alvo.x - p.x;
    const dz = this.alvo.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.3) {
      e.x = (dx / d) * empurra;
      e.z = (dz / d) * empurra;
    }

    const rumo = Math.atan2(dx, dz);
    const alinhado =
      j.velH < 2 ||
      Math.abs(difAngulo(Math.atan2(j.vel.x, j.vel.z), rumo)) < 1.2;
    const frente = this.aux.set(p.x + (e.x || 0) * 5, 0, p.z + (e.z || 0) * 5);
    const desce = m.terreno.altura(frente.x, frente.z) - p.y;

    if (j.noChao) {
      e.escorregar = alinhado && (desce < -0.9 || (j.velH > 13 && desce < 1.2));
      this.parado = j.velH < 1.5 ? this.parado + dt : 0;
      const alto = this.alvo.y - p.y > 2.4 && d < 12;
      if ((this.parado > 0.35 || alto) && this.relogio > this.soltaAte) {
        this.pulaAte = this.relogio + 0.55;
        this.soltaAte = this.relogio + 0.9;
        this.parado = 0;
      }
      // Água funda ou buraco à frente: pula.
      if (desce < -6 && j.velH > 5 && this.relogio > this.soltaAte) {
        this.pulaAte = this.relogio + 0.4;
        this.soltaAte = this.relogio + 0.8;
      }
      e.pular = this.relogio < this.pulaAte;
    } else if (j.estado === "ar" || j.estado === "planando") {
      const precisa = this.alvo.y - p.y;
      if (precisa < -16 && d < 26 && !j.naCorrente) {
        e.pular = false;
      } else {
        e.pular = true;
        // Solta e aperta de novo para dar uma rajada.
        const caindo = j.vel.y < 0.5;
        if (caindo && precisa > 1 && j.fitas > 0 && this.relogio > this.soltaAte) {
          this.soltaAte = this.relogio + 0.5;
          e.pular = false;
        }
      }
    }

    const dormindo =
      m.correntes.some(
        (c) =>
          c.dormindo &&
          c.curva
            .ponto(c.curva.maisPerto(p.x, p.y, p.z), this.aux)
            .distanceTo(p) < 50,
      ) ||
      m.termicas.some((t) => t.dormindo && !t.trancada && t.base.distanceTo(p) < 50) ||
      m.orelhas.some((o) => o.aberta < 0.9 && o.pos.distanceTo(p) < 26) ||
      m.raias.some((q) => q.estado === "dormindo" && !q.trancada && q.pos.distanceTo(p) < 50);
    if (dormindo && this.relogio > this.assobiaEm) {
      this.assobiaEm = this.relogio + 2.5;
      e.assobiar = true;
    }
    return e;
  }

  /** Cenas de segurar e soltar: o robô faz o que a tela pede. */
  private cena(e: Entrada): Entrada {
    const pede = this.m.sinais.segura ?? 0;
    e.pular = pede > 0;
    return e;
  }
}
