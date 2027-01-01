import { Color, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, Vector3, type PerspectiveCamera } from "three";
import { limitar, sorteio, suave } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { maisLeve } from "./escultura";
import { formaDe } from "./formas";
import { Fio } from "./linha";
import { materialSolido } from "./material";
import { Veus, criarNuvensDePe } from "./nuvem";
import { PipaVisual } from "./pipa";
import { geometriaLaco, type TieVisual } from "./tie";

const ESCALA = 4.4;
const ELOS = 34;
const PASSO = 0.56;
const LACOS = 11;
const LINHA = 44;
const BARCOS = 9;
/** Trecho do céu por onde a frota navega. */
const FROTA = { de: 930, ate: 380 };

const a = new Vector3();
const b = new Vector3();
const e = new Vector3();
const q = new Quaternion();
const q2 = new Quaternion();
const m1 = new Matrix4();
const cima = new Vector3(0, 1, 0);

/** O voo final: a pipa de lençol do avô, a linha até a mão de Tiê e os barcos no céu. */
export class SoproVisual {
  readonly grupo = new Group();
  private readonly pipa = new PipaVisual("lencol");
  private readonly rabo: Fio;
  private readonly lacos: InstancedMesh;
  private readonly elos = Array.from({ length: ELOS }, () => new Vector3());
  private readonly linha: Fio;
  private readonly pontos = Array.from({ length: LINHA }, () => new Vector3());
  private readonly barcos: InstancedMesh;
  private readonly lugares: { lado: number; z: number; vel: number; esc: number }[] = [];
  private readonly veus: Veus;
  private yaw = Math.PI;
  private arfa = 0;
  /** Distância entre dois pontos da linha esticada. */
  private trecho = 0;

  constructor(
    m: Mundo,
    private readonly tie: TieVisual,
    detalhe: number,
  ) {
    this.pipa.grupo.scale.setScalar(ESCALA);
    this.rabo = new Fio(ELOS, { cor: "#f2e8d4", largura: 0.07, minimo: 1.2 });
    const g = geometriaLaco();
    const tinta = new InstancedBufferAttribute(new Float32Array(LACOS * 4), 4);
    const c = new Color();
    for (let i = 0; i < LACOS; i++) {
      c.set(i % 3 === 1 ? "#8fb8d6" : i % 3 === 2 ? "#c81e2b" : "#fdfbf5");
      tinta.setXYZW(i, c.r, c.g, c.b, 0);
    }
    g.setAttribute("aTinta", tinta);
    this.lacos = new InstancedMesh(g, materialSolido({ instancias: true, dupla: true }), LACOS);
    this.lacos.frustumCulled = false;
    this.linha = new Fio(LINHA, { cor: "#d31f2c", largura: 0.014, minimo: 2.1, emite: 0.55, pulsa: true });
    for (const p of this.elos) p.copy(m.vo!.pos);

    const r = sorteio(70);
    const casco = maisLeve(2, () => formaDe("jangada")!);
    const cores = new InstancedBufferAttribute(new Float32Array(BARCOS * 4), 4);
    ["#fdfbf5", "#f4d9a6", "#e7b7a0", "#cfe0ea"].forEach((cor, i, l) => {
      c.set(cor);
      for (let k = i; k < BARCOS; k += l.length) cores.setXYZW(k, c.r, c.g, c.b, r());
    });
    casco.setAttribute("aTinta", cores);
    this.barcos = new InstancedMesh(casco, materialSolido({ instancias: true, dupla: true }), BARCOS);
    this.barcos.frustumCulled = false;
    this.barcos.castShadow = true;
    for (let i = 0; i < BARCOS; i++) {
      this.lugares.push({
        lado: (i % 2 ? 1 : -1) * (26 + 48 * r()),
        z: FROTA.de - ((i + 0.3 * r()) / BARCOS) * (FROTA.de - FROTA.ate),
        vel: 9 + 4 * r(),
        esc: 2.1 + 1.3 * r(),
      });
    }

    this.veus = new Veus(Math.round(64 * Math.min(1, detalhe)));
    this.grupo.add(
      this.pipa.grupo,
      this.rabo.malha,
      this.lacos,
      this.linha.malha,
      this.barcos,
      criarNuvensDePe(m),
      this.veus.malha,
    );
  }

  quadro(dt: number, m: Mundo, camera: PerspectiveCamera): void {
    this.moverPipa(dt, m);
    this.moverLinha(dt, m);
    this.moverBarcos(dt, m);
    this.veus.quadro(m, camera);
  }

  private moverPipa(dt: number, m: Mundo): void {
    const vo = m.vo!;
    const t = m.tempo;
    const g = this.pipa.grupo;
    const vel = Math.hypot(vo.vel.x, vo.vel.z);
    // Parada ou indo embora, encara Tiê; no voo, mostra as costas para quem segue.
    if (vo.parada) this.yaw = giro(this.yaw, 0, 2 * dt);
    else if (vel > 2) this.yaw = giro(this.yaw, Math.atan2(vo.vel.x, vo.vel.z) + Math.PI, 3 * dt);
    this.arfa += (-0.35 - 0.55 * limitar(vo.parada ? 0 : vel / 26, 0, 1) - this.arfa) * Math.min(1, 3 * dt);
    g.position.copy(vo.pos);
    const risada = vo.ri > 0 ? Math.sin(vo.ri * 40) * 0.32 * vo.ri : 0;
    g.rotation.set(
      this.arfa - (vo.ri > 0 ? (1 - vo.ri) * Math.PI * 2 : 0),
      this.yaw,
      0.2 * Math.sin(t * 1.3) + risada,
      "YXZ",
    );
    this.pipa.treme.value = 0.35 + 0.65 * Math.max(vo.ri, vo.puxa);

    // Rabiola: cada elo persegue o anterior e o vento empurra para trás.
    a.set(0, -0.76 * ESCALA, 0).applyEuler(g.rotation).add(vo.pos);
    this.elos[0].copy(a);
    for (let i = 1; i < ELOS; i++) {
      const p = this.elos[i];
      p.y -= 2.2 * dt;
      p.z += 5 * dt;
      p.x += Math.sin(t * 3.1 - i * 0.42) * 2.2 * dt;
      p.y += Math.cos(t * 2.3 - i * 0.36) * 1.3 * dt;
      b.subVectors(p, this.elos[i - 1]);
      const d = b.length();
      if (d > PASSO) p.copy(this.elos[i - 1]).addScaledVector(b, PASSO / d);
    }
    this.rabo.definir(this.elos);
    for (let i = 0; i < LACOS; i++) {
      const k = 2 + i * 3;
      a.subVectors(this.elos[k], this.elos[k - 1]).normalize();
      q.setFromUnitVectors(cima, a);
      q2.setFromAxisAngle(cima, 0.5 * Math.sin(t * 2 + i) + i);
      e.setScalar(7.5 - i * 0.28);
      this.lacos.setMatrixAt(i, m1.compose(this.elos[k], q.multiply(q2), e));
    }
    this.lacos.instanceMatrix.needsUpdate = true;
  }

  /** Da mão de Tiê até a pipa. Depois de solta, a pipa puxa a linha para o céu. */
  private moverLinha(dt: number, m: Mundo): void {
    const t = m.tempo;
    const fim = this.pontos[LINHA - 1].copy(m.vo!.pos);
    if (m.sinais.solta) {
      for (let i = LINHA - 2; i >= 0; i--) {
        const p = this.pontos[i];
        p.y -= 0.7 * dt;
        p.x += Math.sin(t * 1.7 + i * 0.3) * 0.9 * dt;
        b.subVectors(p, this.pontos[i + 1]);
        const d = b.length();
        if (d > this.trecho) p.copy(this.pontos[i + 1]).addScaledVector(b, this.trecho / d);
      }
    } else {
      this.tie.mao(a);
      const longe = a.distanceTo(fim);
      const barriga = (m.sinais.mao ? 0.03 : 0.08) * longe;
      for (let i = 0; i < LINHA - 1; i++) {
        const k = i / (LINHA - 1);
        const arco = Math.sin(k * Math.PI);
        const p = this.pontos[i].lerpVectors(a, fim, k);
        p.x += arco * Math.sin(t * 1.4 + k * 5) * 0.022 * longe;
        p.y = Math.max(p.y + arco * (Math.sin(t * 2.1 + k * 7) * 0.012 * longe - barriga), m.chao(p.x, p.z) + 0.15);
      }
      this.trecho = (longe * 1.02) / (LINHA - 1);
    }
    this.linha.definir(this.pontos);
  }

  private moverBarcos(dt: number, m: Mundo): void {
    this.lugares.forEach((l, i) => {
      l.z -= l.vel * dt;
      if (l.z < FROTA.ate) l.z += FROTA.de - FROTA.ate;
      const s = m.caminho.maisPerto(-40, 0, l.z, 0);
      m.caminho.ponto(s, a);
      const x = a.x + l.lado;
      const proa = m.chao(x, l.z - 7);
      const popa = m.chao(x, l.z + 7);
      // Some no começo e no fim do trecho, mergulhando na nuvem.
      const fora = 1 - suave(0, 50, l.z - FROTA.ate) * suave(0, 50, FROTA.de - l.z);
      a.set(x, (proa + popa) / 2 - 0.6 - fora * 16 + Math.sin(m.tempo * 1.1 + i) * 0.4, l.z);
      q.setFromAxisAngle(cima, Math.PI + 0.1 * Math.sin(m.tempo * 0.4 + i));
      q.multiply(q2.setFromAxisAngle(e.set(1, 0, 0), limitar(Math.atan2(popa - proa, 14), -0.5, 0.5)));
      q.multiply(q2.setFromAxisAngle(e.set(0, 0, 1), 0.08 * Math.sin(m.tempo * 0.9 + i * 2)));
      this.barcos.setMatrixAt(i, m1.compose(a, q, e.setScalar(l.esc)));
    });
    this.barcos.instanceMatrix.needsUpdate = true;
  }
}

const giro = (de: number, para: number, passo: number): number => {
  const d = Math.atan2(Math.sin(para - de), Math.cos(para - de));
  return de + limitar(d, -passo, passo);
};
