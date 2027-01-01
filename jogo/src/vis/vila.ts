import {
  BufferGeometry,
  Color,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  Quaternion,
  SphereGeometry,
  Vector3,
  type ShaderMaterial,
} from "three";
import { amortecer, limitar, suave } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { MEDIDAS } from "../sim/objetos";
import { U } from "./base";
import { pintar } from "./escultura";
import { criarHalo } from "./farol";
import { Fio } from "./linha";
import { materialSolido } from "./material";
import { juntar, torno } from "./pecas";
import { PipaVisual } from "./pipa";

/** Mais longe que isto só se vê o brilho. */
const LONGE = 190;

const a = new Vector3();
const b = new Vector3();
const c = new Color();
const m1 = new Matrix4();
const q = new Quaternion();
const um = new Vector3(1, 1, 1);

/** Balão de papel de seda com a vela dentro. */
const balao = (): BufferGeometry => {
  const seda = ["#ffb13d", "#ff7a3c", "#ffd873", "#f2603f"].map((h) => new Color(h));
  const g = torno(
    [[0.16, -0.62], [0.2, -0.56], [0.5, -0.2], [0.58, 0.1], [0.44, 0.42], [0.18, 0.62], [0.02, 0.66]],
    16,
  );
  return juntar([
    pintar(g, (p) => c.copy(seda[Math.floor((Math.atan2(p.x, p.z) / 6.2832 + 0.5) * 7.99) % 4]), [0, 0, 0, 1]),
    pintar(torno([[0.15, -0.7], [0.21, -0.7], [0.21, -0.6], [0.15, -0.6]], 12), "#6b4a2f"),
  ]);
};

const PIPAS_DA_LUZ = ["papagaio", "pandorga", "raia", "arraia", "remendo"];

/** Pipas que levam lanternas. Acesas, sobem e clareiam o telhado. */
export class LanternasVisuais {
  readonly grupo = new Group();
  private readonly itens: { pipa: PipaVisual; balao: Mesh; halo: Mesh; fio: Fio; luz: number }[];
  private readonly pontos = Array.from({ length: 14 }, () => new Vector3());

  constructor(private readonly m: Mundo) {
    this.itens = m.lanternas.map((_, i) => {
      const pipa = new PipaVisual(PIPAS_DA_LUZ[i]);
      pipa.grupo.scale.setScalar(1.9);
      const lampada = new Mesh(
        balao(),
        materialSolido({
          uniforms: { uAcesa: { value: 0 } },
          declara: "uniform float uAcesa;",
          base: "emite = uAcesa * (0.13 + 0.2 * smoothstep(0.5, -0.5, vLocal.y)) * (0.92 + 0.08 * sin(uTempo * 11.0 + sin(uTempo * 7.0) * 2.0));",
        }),
      );
      lampada.scale.setScalar(1.15);
      const halo = criarHalo(new Color("#ffab4a"), 7);
      const fio = new Fio(14, { cor: "#f3ead6", largura: 0.03, minimo: 1 });
      this.grupo.add(pipa.grupo, lampada, halo, fio.malha);
      return { pipa, balao: lampada, halo, fio, luz: 0 };
    });
  }

  quadro(dt: number, m: Mundo, camera: Vector3): void {
    const t = m.tempo;
    this.m.lanternas.forEach((l, i) => {
      const o = this.itens[i];
      o.luz = amortecer(o.luz, l.acesa ? 1 : 0, 3, dt);
      const s = suave(0, 1, l.voo);
      // Apagada, balança rente ao chão; acesa, sobe até esticar a linha.
      a.copy(l.casa);
      a.y += 0.5 + s * 15 + Math.sin(t * 1.3 + i) * (0.1 + 0.5 * s);
      a.x += Math.sin(t * 0.55 + i * 2) * 1.6 * s;
      a.z -= s * (5 + Math.cos(t * 0.4 + i) * 1.2);
      const g = o.pipa.grupo;
      g.position.copy(a);
      g.rotation.set(-0.5 - 0.1 * Math.sin(t * 1.1 + i), 0.25 * Math.sin(t * 0.6 + i), 0.16 * Math.sin(t * 0.9 + i));
      o.pipa.treme.value = s * 0.6;
      o.balao.position.set(a.x + Math.sin(t * 1.7 + i) * 0.12, a.y - 2.5 + s * 0.2 + (1 - s) * 1.1, a.z + 0.3 + (1 - s) * 0.9);
      const u = (o.balao.material as ShaderMaterial).uniforms;
      // Uma brasa pulsa para chamar quem ainda não acendeu.
      const brasa = 0.1 + 0.07 * Math.sin(t * 2.6 + i);
      u.uAcesa.value = brasa + o.luz * (1 - brasa);
      o.halo.position.copy(o.balao.position);
      const h = (o.halo.material as ShaderMaterial).uniforms;
      h.uForca.value = 0.14 + o.luz * (0.25 + 0.6 * s);
      // Rente ao chão o brilho fica menor, para o chão não cortar a roda de luz.
      h.uTam.value = 3 + 5 * s;
      g.visible = o.fio.malha.visible = a.distanceTo(camera) < LONGE;
      if (!g.visible) return;
      b.copy(l.casa).setY(l.casa.y - 1.3);
      this.pontos.forEach((p, k) => {
        const x = k / 13;
        p.lerpVectors(b, a, x);
        p.y -= Math.sin(x * Math.PI) * (0.3 + 1.1 * s);
      });
      o.fio.definir(this.pontos);
    });
    // Três luzes de verdade vão para as lanternas acesas mais perto da câmera.
    const perto = this.itens
      .filter((o) => o.luz > 0.01)
      .sort((x, y) => x.balao.position.distanceToSquared(camera) - y.balao.position.distanceToSquared(camera));
    for (let i = 0; i < 2; i++) {
      const o = perto[i];
      const slot = U.uLuzPos.value[1 + i];
      if (!o) {
        slot.w = 0;
        continue;
      }
      slot.set(o.balao.position.x, o.balao.position.y, o.balao.position.z, 34);
      U.uLuzCor.value[1 + i].set("#ffa64d").multiplyScalar(2.6 * o.luz);
    }
  }
}

const ELOS = 18;

/** Pipas pretas com cerol: corpo, rabiola e a linha que corta. */
export class CortantesVisuais {
  readonly grupo = new Group();
  private readonly itens: { pipa: PipaVisual; olho: Mesh; fio: Fio; rabo: Fio; elos: Vector3[]; raiva: number }[];
  private readonly pontos = Array.from({ length: 24 }, () => new Vector3());
  private readonly carretel = new Vector3();

  constructor(private readonly m: Mundo) {
    const maquina = m.objetos.find((o) => o.tipo === "maquina");
    const k = MEDIDAS.maquina.carretel;
    if (maquina) this.carretel.set(k.x, k.y + k.altura / 2, 0).add(maquina.pos);
    this.itens = m.cortantes.map((o) => {
      const pipa = new PipaVisual("morcego");
      pipa.grupo.scale.setScalar(1.7 * o.escala);
      const olho = criarHalo(new Color("#ff2a2a"), 2.6 * o.escala);
      const fio = new Fio(24, { cor: "#cfd6e6", largura: 0.025 * o.escala, minimo: 1, emite: 0.12 });
      const rabo = new Fio(ELOS, { cor: "#121118", largura: 0.1 * o.escala, minimo: 1.6 });
      this.grupo.add(pipa.grupo, olho, fio.malha, rabo.malha);
      const elos = Array.from({ length: ELOS }, () => o.pos.clone());
      return { pipa, olho, fio, rabo, elos, raiva: 0 };
    });
  }

  quadro(dt: number, m: Mundo, camera: Vector3): void {
    const t = m.tempo;
    this.m.cortantes.forEach((k, i) => {
      const o = this.itens[i];
      const chefe = k.escala > 1.5;
      // A pipa gigante que se soltou do cerol vai embora.
      const livre = chefe && m.nos[0]?.desfeito;
      const some = chefe ? livre && (m.sinais.fogos ?? 0) > 0 : k.pos.distanceTo(camera) > LONGE;
      const g = o.pipa.grupo;
      g.visible = o.olho.visible = o.fio.malha.visible = o.rabo.malha.visible = !some;
      if (some) return;
      const caca = k.estado === "caca";
      o.raiva = amortecer(o.raiva, caca ? 1 : 0, 5, dt);
      a.copy(k.pos);
      if (k.estado === "presa") a.y += Math.sin(t * 2.2) * 0.3;
      g.position.copy(a);
      const vel = limitar(k.vel.length() / 14, 0, 1);
      g.rotation.set(-0.45 - 0.5 * vel, k.yaw + Math.PI, 0.25 * Math.sin(t * 3 + i) + (k.estado === "tonta" ? t * 7 : 0), "YXZ");
      o.pipa.treme.value = 0.4 + 0.6 * o.raiva;
      o.olho.position.copy(a);
      (o.olho.material as ShaderMaterial).uniforms.uForca.value = o.raiva * (0.5 + 0.2 * Math.sin(t * 17));
      // Linha de vidro: da pipa até a mão que ninguém vê, ou até o carretel.
      if (chefe) b.copy(this.carretel);
      else b.set(k.casa.x, m.chao(k.casa.x, k.casa.z) + 3, k.casa.z);
      const barriga = chefe && k.rota ? 0.4 : 2.2;
      this.pontos.forEach((p, n) => {
        const x = n / 23;
        p.lerpVectors(b, a, x);
        p.y -= Math.sin(x * Math.PI) * barriga;
      });
      o.fio.malha.visible = !livre;
      o.fio.definir(this.pontos);
      // Rabiola: cada elo persegue o anterior.
      const passo = 0.3 * k.escala;
      b.set(0, -0.8, 0).multiplyScalar(1.7 * k.escala).applyQuaternion(g.quaternion).add(a);
      o.elos[0].copy(b);
      for (let n = 1; n < ELOS; n++) {
        const e = o.elos[n];
        e.y -= 2.4 * dt;
        e.x += Math.sin(t * 6 - n * 0.7) * 0.5 * dt;
        b.copy(e).sub(o.elos[n - 1]);
        const d = b.length();
        if (d > passo) e.copy(o.elos[n - 1]).addScaledVector(b, passo / d);
      }
      o.rabo.definir(o.elos);
    });
  }
}

const VAO = 5.5;

/** Fios por onde Tiê desliza, com uma gambiarra de lâmpadas pendurada. */
export const criarFiosDeLuz = (m: Mundo): Group => {
  const grupo = new Group();
  const lugares: Vector3[] = [];
  for (const { curva } of m.trilhos) {
    const n = Math.ceil(curva.total / 1.6);
    const pontos = Array.from({ length: n }, (_, i) => curva.ponto((i / (n - 1)) * curva.total, new Vector3()));
    const fio = new Fio(n, { cor: "#d9c49a", largura: 0.1, minimo: 1.6, emite: 0.05 });
    fio.definir(pontos);
    grupo.add(fio.malha);
    for (let s = VAO / 2; s < curva.total; s += VAO) lugares.push(curva.ponto(s, new Vector3()));
  }
  if (lugares.length === 0) return grupo;
  const g = pintar(new SphereGeometry(0.2, 8, 6).scale(1, 1.25, 1).translate(0, -0.42, 0), "#ffffff", [0.6, 0, 0, 0]);
  const tinta = new InstancedBufferAttribute(new Float32Array(lugares.length * 4), 4);
  g.setAttribute("aTinta", tinta);
  const lampadas = new InstancedMesh(
    g,
    materialSolido({
      instancias: true,
      base: "emite = (0.03 + 0.75 * smoothstep(0.4, 0.9, vidaEm(vPos).x)) * (0.85 + 0.15 * sin(uTempo * 2.0 + vSorte * 40.0));",
    }),
    lugares.length,
  );
  const cores = ["#ffb347", "#ff6f5e", "#7fd6c8", "#ffe08a", "#a9b8ff"];
  lugares.forEach((p, i) => {
    lampadas.setMatrixAt(i, m1.compose(p, q.identity(), um));
    c.set(cores[i % cores.length]);
    tinta.setXYZW(i, c.r, c.g, c.b, i / lugares.length);
  });
  lampadas.frustumCulled = false;
  grupo.add(lampadas);
  return grupo;
};
