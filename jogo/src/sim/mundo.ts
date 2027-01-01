import { Vector3 } from "three";
import { duracaoFala, type IdFala } from "../dados/roteiro";
import { Colisores, type Piso } from "./colisao";
import type {
  Corrente,
  Cortante,
  Lanterna,
  Montaria,
  No,
  Orelha,
  PipaDoVo,
  PipaPerdida,
  Raia,
  Retalho,
  Teia,
  Termica,
  Trilho,
} from "./entidades";
import { Jogador, type Entrada } from "./jogador";
import { Curva, amortecer, aproximar, limitar, suave } from "./matematica";
import type { Objeto } from "./objetos";
import { colisoresDe } from "./objetos";
import { Terreno, type FuncaoAltura } from "./terreno";

export type Dica =
  | "mover"
  | "camera"
  | "pular"
  | "escorregar"
  | "planar"
  | "rajada"
  | "mergulhar"
  | "assobiar"
  | "no"
  | "montar"
  | "raia"
  | "pontas"
  | "afastar"
  | "enrolar"
  | "puxar"
  | "segurar"
  | "acender"
  | "orelhas"
  | "afrouxar";

export type Evento =
  | { tipo: "passo"; forca: number; piso: Piso }
  | { tipo: "pulo" }
  | { tipo: "pouso"; forca: number; piso: Piso; pos: Vector3 }
  | { tipo: "escorrega" }
  | { tipo: "deslizePerfeito"; pos: Vector3 }
  | { tipo: "abrirPipa" }
  | { tipo: "fecharPipa" }
  | { tipo: "mergulho" }
  | { tipo: "rajada"; pos: Vector3; resta: number }
  | { tipo: "batida"; forca: number }
  | { tipo: "borda" }
  | { tipo: "quique"; pos: Vector3 }
  | { tipo: "trilho"; entrou: boolean }
  | { tipo: "monta"; pos: Vector3 }
  | { tipo: "corte"; pos: Vector3 }
  | { tipo: "cortanteViu"; pos: Vector3 }
  | { tipo: "lanterna"; pos: Vector3; quantas: number }
  | { tipo: "fogo"; pos: Vector3; cor: number }
  | { tipo: "puxao" }
  | { tipo: "assobio"; pos: Vector3 }
  | { tipo: "resposta"; pos: Vector3; notas: number }
  | { tipo: "acordou"; pos: Vector3 }
  | { tipo: "fita"; pos: Vector3; seguida: number; total: number }
  | { tipo: "retalho"; id: string; pos: Vector3; oculto: boolean }
  | { tipo: "pipaPerdida"; id: string; pos: Vector3 }
  | { tipo: "noPega"; pos: Vector3 }
  | { tipo: "noPonta"; pos: Vector3; resta: number }
  | { tipo: "noDesfeito"; pos: Vector3 }
  | { tipo: "vida"; pos: Vector3; raio: number }
  | { tipo: "fala"; id: IdFala }
  | { tipo: "titulo" }
  | { tipo: "dica"; id: Dica }
  | { tipo: "semDica" }
  | { tipo: "musica"; clima: Clima }
  | { tipo: "som"; nome: string; pos?: Vector3 }
  | { tipo: "clarao"; forca: number }
  | { tipo: "tremor"; forca: number }
  | { tipo: "voz" }
  | { tipo: "etapa"; indice: number }
  | { tipo: "fim" };

/** Estado de espírito da música. O compositor escolhe as camadas. */
export type Clima =
  | "silencio"
  | "parado"
  | "caminho"
  | "voo"
  | "no"
  | "festa"
  | "luto"
  | "vazio"
  | "resposta"
  | "despedida"
  | "final";

export type Roteiro = Generator<number | (() => boolean), void, void>;

export interface Etapa {
  id: string;
  inicio: Vector3;
  yaw: number;
  /** Deixa o mundo como se esta etapa já tivesse acontecido. */
  feita?(m: Mundo): void;
  roteiro(m: Mundo): Roteiro;
}

export interface Nivel {
  id: string;
  numero: number;
  nome: string;
  largura: number;
  comprimento: number;
  celula: number;
  agua: number | null;
  piso: Piso;
  atrito: number;
  fitasInicio: number;
  /** Traçado da linha vermelha. */
  caminho: Vector3[];
  /** Distância máxima do caminho antes de a linha puxar Tiê de volta. */
  limite: number;
  /** Onde Tiê fica atrás do menu de título, e de onde a câmera olha. */
  vitrine: {
    pos: [x: number, z: number];
    yaw: number;
    angulo: number;
    distancia: number;
    altura: number;
  };
  altura(): FuncaoAltura;
  /** Onde o chão é de outro tipo (areia no mar, rua no morro), de 0 a 1. */
  mascara?: { piso: Piso; em(x: number, z: number): number };
  /** Água parada que reflete os objetos: altura e círculos [x, z, raio]. */
  espelho?: { altura: number; areas: [number, number, number][] };
  /** Linhas das ondas que pararam quebrando, com a força de cada ponto. */
  cristas?(m: Mundo): { sentido: number; pontos: { p: Vector3; forca: number }[] }[];
  montar(m: Mundo): void;
  etapas(m: Mundo): Etapa[];
}

export interface Vida {
  pos: Vector3;
  raio: number;
  alvo: number;
  vel: number;
}

/** Tomada de câmera dirigida pelo roteiro. */
export interface Tomada {
  de: Vector3;
  ate: Vector3;
  olhaDe: Vector3;
  olhaAte: Vector3;
  fov: number;
  dur: number;
  t: number;
}

export interface Pulso {
  pos: Vector3;
  t: number;
}

/** Luz que o assobio deixa na mata: até onde vai, com que pressa, quanto dura. */
export const ACESO = { alcance: 48, vel: 34, dura: 7.5 } as const;

/** Quantas ondas de vida cabem ao mesmo tempo no desenho. */
export const VIDAS = 6;

const v = new Vector3();
const w = new Vector3();

export class Mundo {
  readonly terreno: Terreno;
  readonly colisores = new Colisores();
  readonly jogador = new Jogador();
  readonly caminho: Curva;

  readonly objetos: Objeto[] = [];
  readonly correntes: Corrente[] = [];
  readonly termicas: Termica[] = [];
  readonly trilhos: Trilho[] = [];
  readonly nos: No[] = [];
  readonly raias: Raia[] = [];
  /** A pipa branca do avô, no capítulo em que ele voa junto. */
  vo: PipaDoVo | null = null;
  readonly cortantes: Cortante[] = [];
  readonly lanternas: Lanterna[] = [];
  readonly orelhas: Orelha[] = [];
  readonly teias: Teia[] = [];
  readonly retalhos: Retalho[] = [];
  readonly pipas: PipaPerdida[] = [];
  readonly fitas: Vector3[] = [];
  readonly fitaPega: boolean[] = [];
  readonly vidas: Vida[] = [];
  readonly pulsos: Pulso[] = [];

  eventos: Evento[] = [];
  tempo = 0;
  fitasPegas = 0;
  assobios = 0;
  /** O botão de pular está apertado, mesmo com Tiê parada por uma cena. */
  segurando = false;
  /** Quanto o vento sopra no mundo todo: 0 parado, 1 vivo. */
  vento = 0;
  ventoAlvo = 0;
  /** Tela apagada: 0 aberta, 1 preta. */
  escuro = 0;
  escuroAlvo = 0;
  tomada: Tomada | null = null;
  readonly atritoEscorrega: number;
  /** Desenho muda conforme o roteiro (luzes da cidade, mata acesa...). */
  readonly sinais: Record<string, number> = {};
  etapaAtual = 0;
  terminou = false;
  /** Para onde a história aponta agora. Ganha brilho no desenho. */
  objetivo: Vector3 | null = null;
  /** Área em que Tiê fica até o roteiro liberar. */
  cerca: { centro: Vector3; raio: number } | null = null;

  private etapas: Etapa[] = [];
  /** O que já estava vivo quando o jogo salvo começa. */
  private vidasDoComeco: Vida[] = [];
  private roteiro: Roteiro | null = null;
  private espera: number | (() => boolean) = 0;
  private seguida = 0;
  private relogioFita = 0;
  private relogioSeguro = 0;
  private relogioFogos = 0;
  readonly seguro = new Vector3();

  constructor(readonly nivel: Nivel) {
    this.terreno = new Terreno(
      nivel.largura,
      nivel.comprimento,
      nivel.celula,
      nivel.altura(),
      nivel.agua,
    );
    this.caminho = new Curva(nivel.caminho, 3);
    this.atritoEscorrega = nivel.atrito;
  }

  get montarias(): readonly Montaria[] {
    return this.raias;
  }

  /** Chamado depois que o terreno terminou de ser gerado. */
  montar(etapa: number, coletados: ReadonlySet<string>, bonus: number): void {
    this.nivel.montar(this);
    for (const o of this.objetos) {
      for (const f of colisoresDe(o)) this.colisores.adicionar(f);
    }
    for (const o of this.orelhas) this.colisores.adicionar(o.forma);
    const j = this.jogador;
    j.fitasMax = this.nivel.fitasInicio + bonus;
    j.planarLiberado = this.nivel.numero > 1;
    for (const r of this.retalhos) {
      if (r.oculto && coletados.has(r.id)) r.pego = true;
    }
    for (const p of this.pipas) {
      if (coletados.has(p.id)) p.pega = true;
    }
    this.etapas = this.nivel.etapas(this);
    const inicio = limitar(etapa, 0, this.etapas.length - 1);
    for (let i = 0; i < inicio; i++) this.etapas[i].feita?.(this);
    for (const vi of this.vidas) vi.raio = vi.alvo;
    this.vidasDoComeco = [...this.vidas];
    j.fitas = j.fitasMax;
    this.comecarEtapa(inicio, true);
  }

  private comecarEtapa(i: number, posicionar: boolean): void {
    const e = this.etapas[i];
    this.etapaAtual = i;
    if (posicionar) {
      v.copy(e.inicio);
      v.y = Math.max(v.y, this.terreno.altura(v.x, v.z));
      this.jogador.colocar(v, e.yaw);
      this.seguro.copy(v);
    }
    this.roteiro = e.roteiro(this);
    this.espera = 0;
  }

  /** Volta ao começo da etapa atual. */
  reiniciarEtapa(): void {
    this.vento = this.ventoAlvo = 0;
    this.eventos = [];
    this.vidas.splice(0, this.vidas.length, ...this.vidasDoComeco);
    this.comecarEtapa(this.etapaAtual, true);
  }

  emitir(e: Evento): void {
    this.eventos.push(e);
  }

  // ---------------------------------------------------- ajuda aos roteiros

  /** Mostra uma fala e devolve quanto tempo ela fica na tela. */
  fala(id: IdFala): number {
    this.emitir({ tipo: "fala", id });
    return duracaoFala(id);
  }

  dica(id: Dica): void {
    this.emitir({ tipo: "dica", id });
  }

  semDica(): void {
    this.emitir({ tipo: "semDica" });
  }

  musica(clima: Clima): void {
    this.emitir({ tipo: "musica", clima });
  }

  perto(p: Vector3, raio: number): boolean {
    return this.jogador.pos.distanceToSquared(p) < raio * raio;
  }

  /** Distância percorrida na linha vermelha. */
  progresso(): number {
    const p = this.jogador.pos;
    return this.caminho.maisPerto(p.x, p.y, p.z, 0.3);
  }

  reviver(pos: Vector3, raio: number, vel = 26): void {
    if (this.vidas.length >= VIDAS) this.vidas.splice(0, 1);
    this.vidas.push({ pos: pos.clone(), raio: 0, alvo: raio, vel });
    this.emitir({ tipo: "vida", pos: pos.clone(), raio });
  }

  filmar(
    de: Vector3,
    ate: Vector3,
    olhaDe: Vector3,
    olhaAte: Vector3,
    dur: number,
    fov = 50,
  ): void {
    this.tomada = {
      de: de.clone(),
      ate: ate.clone(),
      olhaDe: olhaDe.clone(),
      olhaAte: olhaAte.clone(),
      fov,
      dur,
      t: 0,
    };
  }

  cortarCena(): void {
    this.tomada = null;
    this.jogador.travado = false;
    this.jogador.guia = null;
  }

  pisoEm(x: number, z: number): Piso {
    const k = this.nivel.mascara;
    return k && k.em(x, z) > 0.5 ? k.piso : this.nivel.piso;
  }

  /** Altura do chão com objetos, para posicionar coisas. */
  chao(x: number, z: number): number {
    return Math.max(
      this.terreno.altura(x, z),
      this.terreno.agua ?? -Infinity,
    );
  }

  noChao(x: number, z: number, acima = 0): Vector3 {
    return new Vector3(x, this.chao(x, z) + acima, z);
  }

  // ------------------------------------------------------------ mecânicas

  assobiar(pos: Vector3): void {
    this.assobios++;
    this.pulsos.push({ pos: pos.clone(), t: 0 });
    if (this.pulsos.length > 3) this.pulsos.shift();
    this.emitir({ tipo: "assobio", pos: pos.clone() });
    const alcance = 60;
    for (const c of this.correntes) {
      if (!c.dormindo || c.trancada) continue;
      const s = c.curva.maisPerto(pos.x, pos.y, pos.z);
      if (c.curva.ponto(s, v).distanceTo(pos) < alcance) {
        c.dormindo = false;
        this.emitir({ tipo: "acordou", pos: v.clone() });
      }
    }
    for (const t of this.termicas) {
      if (t.dormindo && !t.trancada && t.base.distanceTo(pos) < alcance) {
        t.dormindo = false;
        this.emitir({ tipo: "acordou", pos: t.base.clone() });
      }
    }
    for (const r of this.raias) {
      if (r.estado === "dormindo" && !r.trancada && r.pos.distanceTo(pos) < alcance) {
        r.acordar();
        this.emitir({ tipo: "acordou", pos: r.pos.clone() });
      }
    }
    this.vo?.ouvir();
    for (const c of this.cortantes) {
      if (c.pos.distanceTo(pos) < 24 * Math.max(1, c.escala * 0.7)) {
        c.atordoar(c.escala > 1.5 ? 1.2 : 3.5);
      }
    }
  }

  /** A luz do último assobio ainda está neste lugar? */
  acesoEm(p: Vector3): boolean {
    return this.pulsos.some((q) => {
      const d = q.pos.distanceTo(p);
      return d < ACESO.alcance && d < q.t * ACESO.vel && q.t < ACESO.dura;
    });
  }

  /**
   * Força do vento no jogador. Escreve em `out` a velocidade desejada e
   * devolve o peso de 0 a 1.
   */
  ventoEm(p: Vector3, out: Vector3): number {
    let melhor = 0;
    for (const c of this.correntes) {
      if (c.acordada < 0.05) continue;
      const s = c.curva.maisPerto(p.x, p.y, p.z);
      c.curva.ponto(s, v);
      const d = v.distanceTo(p);
      if (d > c.raio) continue;
      const k = c.acordada * (1 - suave(c.raio * 0.6, c.raio, d));
      if (k > melhor) {
        melhor = k;
        c.curva.tangente(s, out).multiplyScalar(c.forca);
        out.addScaledVector(v.sub(p), 1.3);
      }
    }
    for (const t of this.termicas) {
      if (t.acordada < 0.05) continue;
      const dx = t.base.x - p.x;
      const dz = t.base.z - p.z;
      const h = (p.y - t.base.y) / t.altura;
      if (h < -0.05 || h > 1) continue;
      const d = Math.hypot(dx, dz);
      if (d > t.raio) continue;
      const k = t.acordada * (1 - suave(t.raio * 0.7, t.raio, d));
      if (k > melhor) {
        melhor = k;
        const jv = this.jogador.vel;
        out.set(
          jv.x * 0.94 + dx * 0.35,
          t.forca * (1 - suave(0.8, 1, h)),
          jv.z * 0.94 + dz * 0.35,
        );
      }
    }
    return melhor;
  }

  // ----------------------------------------------------------------- passo

  passo(dt: number, entrada: Entrada): void {
    this.tempo += dt;
    this.vento = amortecer(this.vento, this.ventoAlvo, 0.5, dt);
    this.escuro = aproximar(this.escuro, this.escuroAlvo, dt / 1.4);
    this.segurando = entrada.pular;
    if (this.tomada) this.tomada.t = Math.min(this.tomada.dur, this.tomada.t + dt);
    this.passoRoteiro(dt);

    for (const vi of this.vidas) {
      vi.raio = Math.min(vi.alvo, vi.raio + vi.vel * dt);
      if (vi.alvo > 400) vi.vel = Math.min(120, vi.vel + 14 * dt);
    }
    for (const p of this.pulsos) p.t += dt;
    for (const c of this.correntes) {
      c.acordada = amortecer(c.acordada, c.dormindo ? 0 : 1, 1.4, dt);
    }
    for (const t of this.termicas) {
      t.acordada = amortecer(t.acordada, t.dormindo ? 0 : 1, 1.4, dt);
    }
    for (const o of this.orelhas) {
      const acesa = this.acesoEm(o.pos) || this.vento > 0.5;
      o.aberta = aproximar(o.aberta, acesa ? 1 : 0, dt * (acesa ? 3.4 : 1.4));
      o.forma.ativo = o.aberta > 0.4;
    }
    for (const r of this.raias) r.passo(dt, this);
    this.vo?.passo(dt, this);
    this.jogador.passo(dt, entrada, this);
    for (const t of this.teias) this.passoTeia(t, dt);
    for (const c of this.cortantes) c.passo(dt, this);
    for (const n of this.nos) n.passo(dt, this);
    this.coletar(dt);
    this.proteger(dt);
    if (this.sinais.fogos) this.soltarFogos(dt);
  }

  private passoTeia(t: Teia, dt: number): void {
    if (t.rota >= 0) {
      t.rota += dt;
      return;
    }
    // No plano da teia: x para o lado, y para cima, z atravessa.
    const j = this.jogador;
    v.copy(j.pos).sub(t.pos);
    v.y += 0.9;
    const z = v.x * Math.sin(t.yaw) + v.z * Math.cos(t.yaw);
    const x = v.x * Math.cos(t.yaw) - v.z * Math.sin(t.yaw);
    if (Math.abs(z) > 0.9 || (x / 4) ** 2 + (v.y / 3.4) ** 2 > t.esc ** 2) return;
    t.rota = 0;
    if (j.fitas > 0) j.fitas--;
    j.vel.multiplyScalar(0.6);
    this.emitir({ tipo: "corte", pos: j.pos.clone() });
  }

  /** Fogos à frente de Tiê, na altura em que a câmera olha. */
  private soltarFogos(dt: number): void {
    this.relogioFogos -= dt;
    if (this.relogioFogos > 0) return;
    this.relogioFogos = 0.28 + Math.random() * 0.75;
    const j = this.jogador;
    const a = Math.atan2(j.vel.x, j.vel.z) + (Math.random() - 0.5) * 2;
    const longe = 70 + Math.random() * 80;
    this.emitir({
      tipo: "fogo",
      pos: new Vector3(j.pos.x + Math.sin(a) * longe, j.pos.y + longe * (0.04 + 0.2 * Math.random()), j.pos.z + Math.cos(a) * longe),
      cor: Math.floor(Math.random() * 6),
    });
  }

  private passoRoteiro(dt: number): void {
    // Um passo pode avançar várias instruções, mas nunca para sempre.
    for (let i = 0; i < 64 && this.roteiro; i++) {
      if (typeof this.espera === "number") {
        this.espera -= dt;
        if (this.espera > 0) return;
        dt = 0;
      } else if (!this.espera()) {
        return;
      }
      const r = this.roteiro.next();
      if (!r.done) {
        this.espera = r.value;
        continue;
      }
      const proxima = this.etapaAtual + 1;
      if (proxima < this.etapas.length) {
        this.emitir({ tipo: "etapa", indice: proxima });
        this.comecarEtapa(proxima, false);
      } else {
        this.roteiro = null;
        this.terminou = true;
        this.emitir({ tipo: "fim" });
      }
    }
  }

  /** Acende a lanterna: as janelas em volta voltam, e a música ganha corpo. */
  acender(l: Lanterna): void {
    if (l.acesa) return;
    l.acesa = true;
    const quantas = (this.sinais.camadas ?? 0) + 1;
    this.sinais.camadas = quantas;
    this.reviver(l.casa, l.raio, 30);
    this.emitir({ tipo: "lanterna", pos: l.casa.clone(), quantas });
  }

  private coletar(dt: number): void {
    const p = v.copy(this.jogador.pos);
    p.y += 0.9;
    // Em cima da arraia as coisas passam depressa: o braço fica mais comprido.
    const longe = this.jogador.estado === "montado" ? 3 : 1;
    this.relogioFita += dt;
    if (this.relogioFita > 1.6) this.seguida = 0;
    for (let i = 0; i < this.fitas.length; i++) {
      if (this.fitaPega[i] || this.fitas[i].distanceToSquared(p) > 7.3 * longe) {
        continue;
      }
      this.fitaPega[i] = true;
      this.fitasPegas++;
      this.seguida++;
      this.relogioFita = 0;
      const j = this.jogador;
      if (j.fitas < j.fitasMax) j.fitas++;
      this.emitir({
        tipo: "fita",
        pos: this.fitas[i],
        seguida: this.seguida,
        total: this.fitasPegas,
      });
    }
    for (const r of this.retalhos) {
      if (r.pego || !r.visivel || r.pos.distanceToSquared(p) > 6.8 * longe) continue;
      this.pegarRetalho(r);
    }
    for (const l of this.lanternas) {
      if (!l.acesa && l.casa.distanceToSquared(p) < 14) this.acender(l);
      else if (l.acesa) l.voo = amortecer(l.voo, 1, 0.55, dt);
    }
    for (const q of this.pipas) {
      if (q.pega || q.pos.distanceToSquared(p) > 6.8 * longe) continue;
      q.pega = true;
      this.emitir({ tipo: "pipaPerdida", id: q.id, pos: q.pos.clone() });
    }
  }

  private pegarRetalho(r: Retalho): void {
    r.pego = true;
    const j = this.jogador;
    j.fitasMax++;
    j.fitas = j.fitasMax;
    this.emitir({
      tipo: "retalho",
      id: r.id,
      pos: r.pos.clone(),
      oculto: r.oculto,
    });
  }

  /** Marca um retalho do caminho como pego, ao continuar um jogo salvo. */
  darRetalho(id: string): void {
    const r = this.retalhos.find((q) => q.id === id);
    if (!r || r.pego) return;
    r.pego = true;
    this.jogador.fitasMax++;
  }

  pegou(id: string): boolean {
    return this.retalhos.some((r) => r.id === id && r.pego);
  }

  private proteger(dt: number): void {
    const j = this.jogador;
    if (j.estado === "puxao") return;
    const p = j.pos;
    const s = this.caminho.maisPerto(p.x, p.y, p.z, 0);
    this.caminho.ponto(s, w);
    const longe = Math.hypot(w.x - p.x, w.z - p.z);
    const fundo = this.terreno.altura(p.x, p.z) - 25;
    if (this.cerca) {
      const c = this.cerca;
      const dx = p.x - c.centro.x;
      const dz = p.z - c.centro.z;
      const d = Math.hypot(dx, dz);
      if (d > c.raio) {
        p.x = c.centro.x + (dx / d) * c.raio;
        p.z = c.centro.z + (dz / d) * c.raio;
        const fora = (j.vel.x * dx + j.vel.z * dz) / d;
        if (fora > 0) {
          j.vel.x -= (dx / d) * fora;
          j.vel.z -= (dz / d) * fora;
        }
      }
    }
    if (longe > this.nivel.limite || p.y < fundo) {
      this.resgatar();
      return;
    }
    this.relogioSeguro += dt;
    if (
      this.relogioSeguro > 0.4 &&
      j.estado === "chao" &&
      !j.molhado &&
      j.tempoNoChao > 0.3 &&
      j.normalChao.y > 0.85 &&
      longe < this.nivel.limite * 0.8
    ) {
      this.relogioSeguro = 0;
      this.seguro.copy(p);
    }
  }

  resgatar(): void {
    for (const n of this.nos) n.largar();
    this.emitir({ tipo: "puxao" });
    this.jogador.puxarPara(this.seguro);
  }
}
