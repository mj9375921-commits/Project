import { MathUtils, Matrix4, Quaternion, Vector3, type PerspectiveCamera } from "three";
import { amortecer, difAngulo, limitar, mistura, suave } from "../sim/matematica";
import type { Evento, Mundo } from "../sim/mundo";

const alvo = new Vector3();
const ponta = new Vector3();
const meio = new Vector3();
const olho = new Vector3();
const cima = new Vector3(0, 1, 0);
const m1 = new Matrix4();
const q1 = new Quaternion();

/** Câmera em terceira pessoa. Segue sozinha e obedece quando pedem. */
export class CameraJogo {
  /** Para onde a câmera olha. Os comandos usam este ângulo. */
  yaw = Math.PI;
  reduzida = false;
  /** Segundos sem toque na câmera até ela voltar a se alinhar. */
  paciencia = 1.3;
  private pitch = 0.2;
  private sobe = 0;
  private dist = 6;
  private fov = 58;
  private parada = 9;
  private tremor = 0;
  private rola = 0;
  private tempo = 0;
  /** 0 jogo, 1 cena dirigida. */
  private peso = 0;
  private readonly foco = new Vector3();
  private readonly posJogo = new Vector3();
  private readonly girJogo = new Quaternion();
  private readonly posCena = new Vector3();
  private readonly girCena = new Quaternion();
  private fovCena = 50;

  constructor(private readonly camera: PerspectiveCamera) {}

  recomecar(m: Mundo): void {
    const j = m.jogador;
    this.yaw = j.yaw;
    this.pitch = 0.2;
    this.sobe = 0;
    this.dist = 6;
    this.parada = 9;
    this.peso = m.tomada ? 1 : 0;
    this.foco.copy(j.pos).setY(j.pos.y + 1.25);
  }

  evento(e: Evento): void {
    if (e.tipo === "tremor") this.tremor = Math.max(this.tremor, e.forca);
    if (e.tipo === "pouso" && e.forca > 14) this.tremor = Math.max(this.tremor, 0.14);
    if (e.tipo === "noPonta") this.tremor = Math.max(this.tremor, 0.35);
  }

  olhar(dx: number, dy: number): void {
    if (dx === 0 && dy === 0) return;
    this.yaw -= dx;
    this.pitch = limitar(this.pitch + dy, -0.75, 1.25);
    this.parada = 0;
  }

  quadro(dt: number, m: Mundo, tie: Vector3): void {
    const c = this.camera;
    const j = m.jogador;
    this.tempo += dt;
    this.parada += dt;
    const retrato = c.aspect < 1;
    const vel = j.vel.length();

    // Alinha com o movimento depois que ninguém mexe nela.
    const solta = suave(this.paciencia, this.paciencia + 0.8, this.parada);
    const puxada = m.nos.find((n) => n.puxando >= 0);
    if (solta > 0 && j.velH > 2.5 && !j.travado) {
      const d = difAngulo(this.yaw, Math.atan2(j.vel.x, j.vel.z));
      const deCostas = 1 - 0.9 * suave(2.1, 2.8, Math.abs(d));
      const ritmo = limitar(j.velH / 15, 0.3, 1) * 2.1 * deCostas * solta;
      this.yaw += d * (1 - Math.exp(-ritmo * dt));
    }
    let quer = retrato ? 0.28 : 0.2;
    if (j.noChao) {
      const n = j.normalChao;
      const desce = Math.sin(this.yaw) * n.x + Math.cos(this.yaw) * n.z;
      quer += limitar(desce, -0.4, 0.6) * 0.62;
    } else {
      quer += limitar(-j.vel.y / 34, -0.14, 0.42);
    }
    if (solta > 0) {
      this.pitch = amortecer(this.pitch, quer, 1.5 * solta * limitar(vel / 6, 0.15, 1), dt);
    }

    // Foco: gruda em Tiê no plano, com folga na vertical.
    const alto = 1.25;
    alvo.copy(tie).setY(tie.y + alto);
    if (!this.reduzida) alvo.addScaledVector(j.vel, 0.05);
    if (puxada) {
      alvo.lerp(meio.copy(puxada.pos), 0.16);
      if (puxada.preso) {
        // Por cima do ombro, para ver quem segura a outra ponta.
        alvo.x -= Math.cos(this.yaw) * 1.5;
        alvo.z += Math.sin(this.yaw) * 1.5;
      }
    }
    const salto = alvo.distanceToSquared(this.foco) > 900;
    const kh = salto ? 1 : 1 - Math.exp(-14 * dt);
    const kv = salto ? 1 : 1 - Math.exp(-(j.noChao ? 9 : 12) * dt);
    this.foco.x += (alvo.x - this.foco.x) * kh;
    this.foco.z += (alvo.z - this.foco.z) * kh;
    this.foco.y += (alvo.y - this.foco.y) * kv;

    let longe = 5.4;
    if (j.estado === "escorregando") longe = 6.4;
    else if (j.estado === "planando") longe = 7.4;
    else if (j.estado === "montado") longe = 13 + (j.montaria?.raio ?? 2) * 0.7;
    else if (j.estado === "puxao") longe = 10;
    if (puxada) longe = puxada.preso ? 5.6 : 9;
    longe += 2.4 * suave(8, 34, vel);
    if (retrato) longe *= 1.18;

    // Chão no caminho do braço: sobe em vez de encostar em Tiê.
    let extra = 0;
    for (let i = 0; i < 9; i++) {
      this.braco(this.pitch + extra, longe, ponta);
      let livre = true;
      for (const t of [0.4, 0.7, 1]) {
        meio.lerpVectors(this.foco, ponta, t);
        if (meio.y < m.chao(meio.x, meio.z) + 0.35 + 0.3 * t) {
          livre = false;
          break;
        }
      }
      if (livre) break;
      extra += 0.1;
    }
    this.sobe = amortecer(this.sobe, extra, extra > this.sobe ? 12 : 2.2, dt);
    const pitch = Math.min(1.45, this.pitch + this.sobe);
    this.braco(pitch, longe, ponta);
    const k = m.colisores.livre(this.foco, ponta, 0.3);
    const cabe = Math.max(1.5, longe * k);
    this.dist = cabe < this.dist ? amortecer(this.dist, cabe, 16, dt) : amortecer(this.dist, cabe, 2.6, dt);
    this.braco(pitch, this.dist, this.posJogo);
    const chao = m.chao(this.posJogo.x, this.posJogo.z) + 0.4;
    if (this.posJogo.y < chao) this.posJogo.y = chao;

    m1.lookAt(this.posJogo, this.foco, cima);
    this.girJogo.setFromRotationMatrix(m1);
    const inclina = j.estado === "planando" || j.estado === "escorregando" ? -j.inclina * 0.06 : 0;
    this.rola = amortecer(this.rola, this.reduzida ? 0 : inclina, 3, dt);
    this.girJogo.multiply(q1.setFromAxisAngle(olho.set(0, 0, 1), this.rola));

    const base = retrato ? 72 : 58;
    const abre = this.reduzida ? 0 : (retrato ? 8 : 15) * suave(10, 36, vel);
    this.fov = amortecer(this.fov, base + abre, 2.6, dt);

    this.misturarCena(dt, m, retrato);

    if (this.tremor > 0.001 && !this.reduzida) {
      const t = this.tempo * 31;
      const a = this.tremor * this.tremor * 0.5;
      c.position.x += Math.sin(t * 1.3) * a;
      c.position.y += Math.sin(t * 1.7 + 1) * a;
      c.position.z += Math.sin(t * 1.1 + 2) * a;
    }
    this.tremor = Math.max(0, this.tremor - dt * 0.9);
    c.updateMatrixWorld();
  }

  private misturarCena(dt: number, m: Mundo, retrato: boolean): void {
    const c = this.camera;
    const t = m.tomada;
    if (t) {
      const k = suave(0, 1, t.t / t.dur);
      this.posCena.lerpVectors(t.de, t.ate, k);
      const chao = m.chao(this.posCena.x, this.posCena.z) + 0.5;
      if (this.posCena.y < chao) this.posCena.y = chao;
      olho.lerpVectors(t.olhaDe, t.olhaAte, k);
      m1.lookAt(this.posCena, olho, cima);
      this.girCena.setFromRotationMatrix(m1);
      // Em pé, o quadro é estreito: abre para caber a mesma largura.
      this.fovCena = retrato
        ? limitar(
            MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(t.fov) / 2) * 1.55)),
            t.fov,
            92,
          )
        : t.fov;
    }
    const quer = t ? 1 : 0;
    if (m.escuro > 0.97) this.peso = quer;
    const passo = dt / 1.5;
    this.peso = this.peso < quer ? Math.min(quer, this.peso + passo) : Math.max(quer, this.peso - passo);
    const p = suave(0, 1, this.peso);
    c.position.lerpVectors(this.posJogo, this.posCena, p);
    c.quaternion.slerpQuaternions(this.girJogo, this.girCena, p);
    const fov = mistura(this.fov, this.fovCena, p);
    if (Math.abs(fov - c.fov) > 0.01) {
      c.fov = fov;
      c.updateProjectionMatrix();
    }
  }

  private braco(pitch: number, d: number, out: Vector3): void {
    const h = Math.cos(pitch) * d;
    out.set(
      this.foco.x - Math.sin(this.yaw) * h,
      this.foco.y + Math.sin(pitch) * d,
      this.foco.z - Math.cos(this.yaw) * h,
    );
  }
}
