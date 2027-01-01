import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
  type SkinnedMesh,
} from "three";
import type { Jogador } from "../sim/jogador";
import { amortecer, aproximar, limitar, mistura, suave } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { Marionete, Pose, criarCorpo } from "./corpo";
import { pintar } from "./escultura";
import { Fio } from "./linha";
import { materialSolido } from "./material";
import { Capa, Corda, type Capsula } from "./pano";
import { PIPA, PipaVisual } from "./pipa";

/** Cores dos laços da rabiola, na ordem em que os retalhos chegam. */
const TECIDOS = [
  "#f7ecd4", "#e9b44c", "#5f8fbd", "#ef8f6b", "#8fb58a", "#f3c5cf", "#2f8f83",
  "#f2d479", "#b9789b", "#f0e2c4", "#6fb7c9", "#d9776b",
];

const LACOS = 40;

/** Laço de pano: duas asas e um nó. */
export const geometriaLaco = (): BufferGeometry => {
  const p: number[] = [];
  const ix: number[] = [];
  for (const s of [1, -1]) {
    const b = p.length / 3;
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      const w = 0.013 + 0.045 * Math.sin(t * 1.9);
      const z = 0.022 * Math.sin(t * Math.PI);
      const x = s * t * 0.115;
      p.push(x, w, z, x, 0, -z * 0.7, x, -w, z);
      if (i < 4) {
        for (let k = 0; k < 2; k++) {
          const a = b + i * 3 + k;
          ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
        }
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return pintar(g, "#ffffff", [0, 0, 0, 0.8]);
};

const v = new Vector3();
const w = new Vector3();
const ar = new Vector3();
const cima = new Vector3(0, 1, 0);
/** Pipa aberta: quase deitada sobre o vento. */
const deitada = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.95);
const q1 = new Quaternion();
const m1 = new Matrix4();
const um = new Vector3();

export class TieVisual {
  readonly grupo = new Group();
  readonly pipa: PipaVisual;
  private readonly corpo = new Group();
  private readonly malha: SkinnedMesh;
  private readonly marionete: Marionete;
  private readonly pose = new Pose();
  private readonly alvo = new Pose();
  private readonly capa = new Capa();
  private readonly rabiola = new Corda(LACOS + 4, 0.16);
  private readonly fio: Fio;
  private readonly lacos: InstancedMesh;
  private readonly tinta: InstancedBufferAttribute;
  private readonly brilhoLaco = new Float32Array(LACOS);
  private readonly cordinhas: Fio[];
  private readonly capsulas: Capsula[] = [
    { a: new Vector3(), b: new Vector3(), r: 0.115 },
    { a: new Vector3(), b: new Vector3(), r: 0.16 },
  ];
  private aberta = 0;
  private velAberta = 0;
  private arfa = 0;
  private rola = 0;
  private assobio = 0;
  private relogio = 0;
  /** Mostra a pipa: some antes de Tiê pegar na mesa. */
  temPipa = true;
  /** Mão esticada para cima, segurando a linha na despedida. */
  private segura = 0;
  /** Segundos até a próxima piscada; negativo durante ela. */
  private pisca = 2;
  /** Olhos fechados de propósito. */
  private fechados = 0;

  constructor(pipa: string, fina: boolean) {
    this.malha = criarCorpo(fina);
    this.marionete = new Marionete(this.malha);
    this.corpo.add(this.malha);
    this.pipa = new PipaVisual(pipa);
    this.fio = new Fio(LACOS + 4, { cor: "#f0e2c4", largura: 0.014 });
    this.cordinhas = [0, 1].map(
      () => new Fio(2, { cor: "#f0e2c4", largura: 0.008 }),
    );
    const g = geometriaLaco();
    this.tinta = new InstancedBufferAttribute(new Float32Array(LACOS * 4), 4);
    g.setAttribute("aTinta", this.tinta);
    this.lacos = new InstancedMesh(
      g,
      materialSolido({
        tie: true,
        instancias: true,
        dupla: true,
        base: "emite = vSorte;",
      }),
      LACOS,
    );
    this.lacos.frustumCulled = false;
    this.lacos.castShadow = true;
    const c = new Color();
    for (let i = 0; i < LACOS; i++) {
      c.set(TECIDOS[i % TECIDOS.length]);
      this.tinta.setXYZW(i, c.r, c.g, c.b, 0);
    }
    this.grupo.add(
      this.corpo,
      this.pipa.grupo,
      this.capa.malha,
      this.fio.malha,
      this.lacos,
      ...this.cordinhas.map((f) => f.malha),
    );
  }

  assobiar(): void {
    this.assobio = 0.7;
  }

  /** Mão que segura a linha, no mundo. */
  mao(out: Vector3): Vector3 {
    return this.onde("maoD", 0, -0.03, 0.03, out);
  }

  /** Posição do osso no mundo. */
  private onde(osso: Parameters<Marionete["osso"]>[0], x: number, y: number, z: number, out: Vector3): Vector3 {
    return out.set(x, y, z).applyMatrix4(this.marionete.osso(osso).matrixWorld);
  }

  quadro(dt: number, pos: Vector3, yaw: number, m: Mundo): void {
    const j = m.jogador;
    this.relogio += dt;
    this.assobio = Math.max(0, this.assobio - dt);
    this.segura = aproximar(this.segura, m.sinais.mao ?? 0, dt / 0.6);
    this.fechados = aproximar(this.fechados, m.sinais.olhos ?? 0, dt / 1.1);
    this.definirAlvo(j, m);
    const rapido = j.estado === "chao" ? 18 : 11;
    this.pose.seguir(this.alvo, rapido, dt);

    this.corpo.position.copy(pos);
    this.inclinar(dt, j, yaw);
    this.marionete.aplicar(this.pose);
    this.piscar(dt);
    this.corpo.updateMatrixWorld(true);

    this.moverPipa(dt, j);
    this.moverPanos(dt, j, m, pos);
    this.moverLacos(dt, j);
  }

  private piscar(dt: number): void {
    this.pisca -= dt;
    if (this.pisca < -0.17) this.pisca = 1.8 + 3.6 * Math.random();
    const k = Math.max(this.fechados, this.pisca < 0 ? Math.sin((-this.pisca / 0.17) * Math.PI) : 0);
    this.marionete.osso("olhos").scale.y = 1 - 0.9 * k;
    this.marionete.osso("brilho").scale.y = Math.max(0, 1 - 2 * k);
  }

  /** Corpo inteiro: ângulo da ladeira, do mergulho e da curva. */
  private inclinar(dt: number, j: Jogador, yaw: number): void {
    let arfa = 0;
    let rola = 0;
    if (j.estado === "escorregando") {
      // Acompanha a ladeira para a frente e para o lado.
      const n = j.normalChao;
      const f = Math.sin(yaw) * n.x + Math.cos(yaw) * n.z;
      const l = Math.cos(yaw) * n.x - Math.sin(yaw) * n.z;
      arfa = Math.asin(limitar(f, -0.9, 0.9)) * 0.85;
      rola = -Math.asin(limitar(l, -0.9, 0.9)) * 0.7 - j.inclina * 0.42;
    } else if (j.mergulhando) {
      arfa = limitar(Math.atan2(-j.vel.y, Math.max(4, j.velH)) + 0.45, 0, 2.2);
      rola = -j.inclina * 0.5;
    } else if (j.estado === "planando") {
      arfa = 0.2 + limitar((j.velH - 10) / 40, 0, 0.42) - limitar(j.vel.y / 40, -0.3, 0.35);
      rola = -j.inclina * 0.62;
    } else if (j.estado === "puxao") {
      arfa = 0.75;
    } else if (j.estado === "montado") {
      rola = -j.inclina * 0.6;
    } else if (j.estado === "trilho") {
      arfa = Math.atan2(-j.vel.y, Math.max(1, j.velH)) * 0.8;
    }
    this.arfa = amortecer(this.arfa, arfa, j.mergulhando ? 7 : 9, dt);
    this.rola = amortecer(this.rola, rola, 8, dt);
    this.corpo.rotation.set(this.arfa, yaw, this.rola, "YXZ");
    // Gira em volta da cintura quando está no ar, dos pés quando está no chão.
    if (!j.noChao && j.estado !== "trilho" && j.estado !== "montado") {
      v.set(0, 0.6, 0).applyEuler(this.corpo.rotation);
      this.corpo.position.y += 0.6;
      this.corpo.position.sub(v);
    }
  }

  private definirAlvo(j: Jogador, m: Mundo): void {
    const a = this.alvo;
    const t = this.relogio;
    a.quadril.set(0, 0.58, 0);
    a.giroQuadril.set(0, 0, 0);
    a.giroColuna.set(0, 0, 0);
    a.giroCabeca.set(0, 0, 0);
    a.pontas.set(0, 0, 0);
    a.cotovelo.set(0.25, -0.35, -1);

    switch (j.estado) {
      case "chao":
        this.poseChao(a, j, t);
        break;
      case "escorregando":
        this.poseOnda(a, j, t, 1);
        break;
      case "trilho":
        this.poseOnda(a, j, t, 0.35);
        break;
      case "montado":
        a.quadril.set(0, 0.24, -0.06);
        a.giroQuadril.set(0.35, 0, 0);
        a.giroColuna.set(0.3, 0, j.inclina * 0.3);
        a.giroCabeca.set(-0.55, -j.inclina * 0.4, 0);
        a.peE.set(0.13, 0.05, -0.2);
        a.peD.set(-0.13, 0.05, -0.2);
        a.pontas.set(1.1, 1.1, 0.2);
        a.maoE.set(0.17, 0.12, 0.3);
        a.maoD.set(-0.17, 0.12, 0.3);
        break;
      case "planando": {
        const f = limitar(j.velH / 30, 0.2, 1);
        const b = Math.sin(t * 2.6) * 0.03;
        a.quadril.set(0, 0.6, -0.04);
        a.giroQuadril.set(0.12 + f * 0.25, 0, 0);
        a.giroColuna.set(-0.15 - f * 0.12, 0, 0);
        a.giroCabeca.set(-0.18 - f * 0.3, j.inclina * 0.35, 0);
        a.maoE.set(0.15, 1.27, 0.13);
        a.maoD.set(-0.15, 1.27, 0.13);
        a.cotovelo.set(0.8, -0.4, 0.2);
        a.peE.set(0.07, 0.1 + b, -0.12 - f * 0.22);
        a.peD.set(-0.06, 0.05 - b, -0.2 - f * 0.26);
        a.pontas.set(0.8, 1.0, 0);
        break;
      }
      case "puxao":
        a.maoD.set(-0.04, 1.4, 0.2);
        a.maoE.set(0.26, 0.6, -0.16);
        a.peE.set(0.08, 0.12, -0.2);
        a.peD.set(-0.07, 0.05, -0.28);
        a.pontas.set(0.9, 0.9, 0);
        a.giroCabeca.set(-0.6, 0, 0);
        break;
      case "ar":
        this.poseAr(a, j, t);
        break;
    }

    const puxa = m.nos.some((n) => n.puxando >= 0);
    if (puxa && j.estado !== "planando") {
      // Corda por cima do ombro.
      a.maoE.set(0.03, 0.84, 0.17);
      a.maoD.set(-0.07, 0.79, 0.19);
      a.giroColuna.x += 0.32;
      a.giroCabeca.x -= 0.2;
    }
    if (this.assobio > 0 && !puxa) {
      const k = suave(0, 0.12, this.assobio);
      a.maoD.lerp(v.set(-0.035, 0.985, 0.15), k);
      a.giroCabeca.x -= 0.28 * k;
      a.cotovelo.set(0.7, -0.6, 0.2);
    }
    if (this.segura > 0) {
      a.maoD.lerp(v.set(-0.27, 1.2, 0.13), this.segura);
      a.giroCabeca.x -= 0.45 * this.segura;
    }
  }

  private poseChao(a: Pose, j: Jogador, t: number): void {
    const k = limitar(j.velH / 8.6, 0, 1.25);
    const f = j.passada * Math.PI * 2;
    const s = Math.sin(f);
    const c = Math.cos(f);
    const anda = suave(0.04, 0.2, k);
    const corre = suave(0.35, 0.95, k);
    const passo = mistura(0.13, 0.36, corre) * anda;
    const sobe = mistura(0.07, 0.24, corre) * anda;
    const pe = (fase: number, out: Vector3, x: number): number => {
      const ss = Math.sin(fase);
      const cc = Math.cos(fase + 0.55);
      out.set(x, 0.065 + Math.max(0, cc) * sobe, ss * passo - 0.03 * corre);
      return anda * (ss < 0 ? -ss * mistura(0.4, 1.15, corre) * (cc > -0.3 ? 1 : 0.25) : -ss * 0.35);
    };
    a.pontas.x = pe(f, a.peE, mistura(0.066, 0.045, corre));
    a.pontas.y = pe(f + Math.PI, a.peD, mistura(-0.066, -0.045, corre));
    const salto = 0.5 - 0.5 * Math.cos(2 * f);
    a.quadril.y = 0.575 - 0.045 * corre + (0.012 + 0.05 * corre) * salto * anda;
    a.giroQuadril.set(0.06 * corre, -0.2 * s * corre, 0.05 * c * anda);
    a.giroColuna.set(
      0.05 + 0.24 * corre + 0.012 * Math.sin(t * 1.7),
      0.42 * s * mistura(0.35, 1, corre) * anda,
      -0.05 * c * anda,
    );
    a.giroCabeca.set(-0.18 * corre, -0.2 * s * corre, 0);
    const braco = mistura(0.12, 0.27, corre) * anda;
    a.maoE.set(
      mistura(0.2, 0.19, corre),
      mistura(0.6, 0.74, corre) + Math.max(0, -s) * 0.12 * corre,
      mistura(0.05, 0.1, corre) - s * braco,
    );
    a.maoD.set(
      -a.maoE.x,
      mistura(0.6, 0.74, corre) + Math.max(0, s) * 0.12 * corre,
      mistura(0.05, 0.1, corre) + s * braco,
    );
    if (anda < 0.5) {
      // Parada: respira e olha em volta.
      const o = Math.sin(t * 0.37) * Math.sin(t * 0.23 + 1);
      a.giroCabeca.y += o * 0.5 * (1 - anda * 2);
      a.giroCabeca.x += 0.06 * Math.sin(t * 0.5) * (1 - anda * 2);
      a.quadril.y += 0.004 * Math.sin(t * 1.7);
      a.quadril.x = 0.01 * Math.sin(t * 0.6);
    }
  }

  /** De lado, como quem surfa. `forca` é quanto abaixa. */
  private poseOnda(a: Pose, j: Jogador, t: number, forca: number): void {
    const v0 = limitar(j.velH / 26, 0, 1);
    const bal = Math.sin(t * 3.1) * 0.03 + Math.sin(t * 5.3) * 0.015;
    const baixo = mistura(0.5, 0.36 - 0.05 * v0, forca);
    const c = j.inclina;
    a.quadril.set(0, baixo, -0.02);
    a.giroQuadril.set(0, 1.05, 0);
    a.giroColuna.set(0.28 * forca, -0.62, -0.22 * forca * v0 + c * 0.25);
    a.giroCabeca.set(-0.12, -0.42 + c * 0.3, 0);
    a.peE.set(0.03, 0.055, 0.25);
    a.peD.set(-0.02, 0.055, -0.22);
    a.pontas.set(0, 0, 0.1);
    a.maoE.set(0.26 - c * 0.08, baixo + 0.34 + bal + c * 0.2, 0.36);
    a.maoD.set(-0.24 - c * 0.08, baixo + 0.4 - bal - c * 0.22, -0.34);
    a.cotovelo.set(0.2, -0.8, -0.3);
  }

  private poseAr(a: Pose, j: Jogador, t: number): void {
    if (j.mergulhando) {
      a.maoE.set(0.17, 0.5, -0.1);
      a.maoD.set(-0.17, 0.5, -0.1);
      a.peE.set(0.05, 0.0, -0.05);
      a.peD.set(-0.05, -0.0, -0.09);
      a.pontas.set(1.2, 1.2, 0);
      a.giroCabeca.set(-0.85, 0, 0);
      a.cotovelo.set(1, 0.2, -0.4);
      return;
    }
    const sobe = suave(-4, 6, j.vel.y);
    const b = Math.sin(t * 13) * 0.025 * (1 - sobe);
    a.quadril.y = 0.6;
    a.giroColuna.x = mistura(0.12, -0.1, sobe);
    a.giroCabeca.x = mistura(0.18, -0.2, sobe);
    a.maoE.set(mistura(0.37, 0.27, sobe), mistura(1.04, 1.0, sobe) + b, mistura(-0.03, 0.1, sobe));
    a.maoD.set(mistura(-0.37, -0.27, sobe), mistura(1.04, 0.92, sobe) - b, mistura(-0.03, 0.02, sobe));
    a.cotovelo.set(0.5, -1, -0.4);
    a.peE.set(0.07, mistura(0.13, 0.33, sobe), mistura(0.1, 0.15, sobe));
    a.peD.set(-0.07, mistura(0.09, 0.03, sobe), mistura(-0.12, -0.15, sobe));
    a.pontas.set(mistura(0.3, 0.1, sobe), mistura(0.4, 0.9, sobe), 0);
  }

  private moverPipa(dt: number, j: Jogador): void {
    // Mola com um pouco de exagero: a pipa abre estalando.
    const quer = j.estado === "planando" ? 1 : 0;
    this.velAberta += ((quer - this.aberta) * 190 - this.velAberta * 17) * dt;
    this.aberta = limitar(this.aberta + this.velAberta * dt, -0.05, 1.18);
    const k = limitar(this.aberta, 0, 1);
    const g = this.pipa.grupo;
    g.visible = this.temPipa;
    const peito = this.marionete.osso("peito").matrixWorld;
    // Nas costas, em diagonal.
    v.set(0, 0.01, -0.25).applyMatrix4(peito);
    // Aberta, acima das mãos.
    this.onde("maoE", 0, 0, 0, um);
    this.onde("maoD", 0, 0, 0, w);
    um.add(w).multiplyScalar(0.5);
    w.set(0, 0.52, 0.1).applyQuaternion(this.corpo.quaternion).add(um);
    g.position.lerpVectors(v, w, k);
    q1.setFromRotationMatrix(peito);
    g.quaternion.copy(q1);
    q1.setFromAxisAngle(cima, Math.PI);
    g.quaternion.multiply(q1);
    // Deitada sobre o vento quando aberta.
    q1.copy(this.corpo.quaternion);
    q1.multiply(deitada);
    g.quaternion.slerp(q1, k);
    const e = mistura(0.4, 1.35, Math.max(0, this.aberta));
    g.scale.setScalar(e);
    this.pipa.treme.value = amortecer(
      this.pipa.treme.value,
      j.estado === "planando" ? limitar(j.velH / 22, 0.3, 1.4) : 0.1,
      6,
      dt,
    );
    g.updateMatrixWorld(true);
    for (let i = 0; i < 2; i++) {
      const f = this.cordinhas[i];
      f.malha.visible = this.temPipa && k > 0.4;
      if (!f.malha.visible) continue;
      this.onde(i ? "maoD" : "maoE", i ? -0.02 : 0.02, -0.02, 0, v);
      w.set((i ? -1 : 1) * PIPA.meia * 0.62, PIPA.cruz, -0.05).applyMatrix4(g.matrixWorld);
      f.definir([v, w]);
    }
  }

  private moverPanos(dt: number, j: Jogador, m: Mundo, pos: Vector3): void {
    // Ar visto por Tiê: vento do mundo menos a velocidade dela.
    const t = this.relogio;
    const brisa = m.vento * 2.4;
    ar.set(
      Math.sin(t * 0.7) * brisa * 0.6 - j.vel.x,
      Math.sin(t * 1.3) * brisa * 0.25 - j.vel.y * 0.85,
      Math.cos(t * 0.5) * brisa - j.vel.z,
    );
    if (j.estado === "puxao" || j.estado === "montado") ar.multiplyScalar(0.8);
    ar.clampLength(0, 26);

    const peito = this.marionete.osso("peito").matrixWorld;
    const an = this.capa.ancoras;
    for (let i = 0; i < an.length; i++) {
      const u = (i / (an.length - 1)) * 2 - 1;
      an[i].set(u * 0.135, 0.092 - 0.02 * u * u, -0.07 + 0.075 * u * u).applyMatrix4(peito);
    }
    const [c0, c1] = this.capsulas;
    this.onde("coluna", 0, 0, 0.01, c0.a);
    this.onde("peito", 0, 0.05, 0.01, c0.b);
    this.onde("quadril", 0, -0.14, 0, c1.a);
    this.onde("quadril", 0, 0.0, 0, c1.b);
    const solo = Math.max(m.terreno.altura(pos.x, pos.z), j.noChao ? pos.y : -999);
    this.capa.passo(dt, ar, this.capsulas, solo);

    const pipa = this.pipa.grupo;
    v.set(0, PIPA.baixo, -0.02).applyMatrix4(pipa.matrixWorld);
    this.rabiola.usados = limitar(4 + j.fitasMax, 3, LACOS + 3);
    const agua = m.terreno.agua ?? -9999;
    this.rabiola.passo(dt, v, ar, (x, z) =>
      Math.max(m.terreno.altura(x, z), agua),
    );
    this.fio.malha.visible = this.temPipa && j.fitasMax > 0;
    this.lacos.visible = this.fio.malha.visible;
    this.fio.definir(this.rabiola.nos, this.rabiola.usados);
  }

  private moverLacos(dt: number, j: Jogador): void {
    const n = Math.min(j.fitasMax, LACOS);
    this.lacos.count = n;
    const nos = this.rabiola.nos;
    for (let i = 0; i < n; i++) {
      const acesa = i < j.fitas ? 1 : 0;
      const b = (this.brilhoLaco[i] = amortecer(this.brilhoLaco[i], acesa, 9, dt));
      const p = nos[i + 2];
      v.copy(nos[Math.min(i + 3, nos.length - 1)]).sub(nos[i + 1]).normalize();
      // O laço fica atravessado no fio.
      w.set(-v.z, 0, v.x);
      if (w.lengthSq() < 0.01) w.set(1, 0, 0);
      w.normalize();
      um.crossVectors(v, w).normalize();
      m1.makeBasis(w, v, um);
      const e = mistura(0.55, 1.12, b);
      m1.scale(ar.set(e, e, e)).setPosition(p);
      this.lacos.setMatrixAt(i, m1);
      this.tinta.setW(i, 0.015 + 0.13 * b);
    }
    this.lacos.instanceMatrix.needsUpdate = true;
    this.tinta.needsUpdate = true;
  }

  recomecar(): void {
    this.capa.recomecar();
    this.pose.copiar(this.alvo);
  }
}
