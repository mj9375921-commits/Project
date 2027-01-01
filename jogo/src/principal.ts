import { NoToneMapping, Vector3, WebGLRenderer } from "three";
import { criarLencois } from "./niveis/lencois";
import { Mundo } from "./sim/mundo";
import { Cena } from "./vis/cena";
import { PONTO } from "./vis/linha";
import { TEMAS } from "./vis/temas";

const canvas = document.querySelector<HTMLCanvasElement>("#tela")!;
document.body.style.margin = "0";
document.body.style.overflow = "hidden";
const r = new WebGLRenderer({ canvas, antialias: false, alpha: false });
r.toneMapping = NoToneMapping;
const q = new URLSearchParams(location.search);
const m = new Mundo(criarLencois());
for (const _ of m.terreno.gerar());
m.montar(Number(q.get("etapa") ?? 0), new Set(), 0);
const cena = new Cena(r, m, TEMAS.lencois, {
  amostras: 4,
  sombra: 2048,
  raioSombra: 60,
  detalhe: 1,
}, "remendo");
await cena.preparar(() => {});
const w = innerWidth;
const h = innerHeight;
r.setPixelRatio(1);
r.setSize(w, h);
cena.pos.tamanho(w, h);
cena.camera.aspect = w / h;
cena.camera.updateProjectionMatrix();
PONTO.value = (2 * Math.tan((58 * Math.PI) / 360)) / h;
const ver = (px: number, py: number, pz: number, ax: number, ay: number, az: number, tempo = 0) => {
  m.tempo = tempo;
  cena.camera.position.set(px, m.terreno.altura(px, pz) + py, pz);
  cena.camera.lookAt(ax, ay, az);
  cena.camera.updateMatrixWorld();
  cena.quadro(0.016, m.jogador.pos, m.jogador.yaw);
  cena.desenhar();
};
/** Tiê parada num estado, vista de `giro` graus a `dist` metros. */
const posar = (campos: object, giro: number, dist: number, altura = 1, tempo = 1.2) => {
  const j = m.jogador;
  Object.assign(j, { estado: "chao", mergulhando: false, inclina: 0, fitasMax: 8, fitas: 5 }, campos);
  j.pos.set(0, m.terreno.altura(0, 520) + ("alto" in campos ? 3 : 0), 520);
  j.yaw = 0;
  cena.tie.recomecar();
  for (let t = 0; t < tempo; t += 1 / 60) {
    m.tempo += 1 / 60;
    if (j.estado === "chao") j.passada += j.velH / 60 / 2.6;
    cena.quadro(1 / 60, j.pos, j.yaw);
  }
  const g = (giro * Math.PI) / 180;
  cena.camera.position.set(j.pos.x + Math.sin(g) * dist, j.pos.y + altura, j.pos.z + Math.cos(g) * dist);
  cena.camera.fov = 40;
  cena.camera.updateProjectionMatrix();
  cena.camera.lookAt(j.pos.x, j.pos.y + 0.75, j.pos.z);
  cena.camera.updateMatrixWorld();
  cena.quadro(1e-4, j.pos, j.yaw);
  cena.desenhar();
};
/** Vários retratos em uma imagem só. */
const folha = (lista: [object, number, number, number?, number?][], colunas: number) => {
  const t = document.createElement("canvas");
  t.width = w * colunas;
  t.height = h * Math.ceil(lista.length / colunas);
  t.id = "folha";
  const c = t.getContext("2d")!;
  lista.forEach((l, i) => {
    posar(...l);
    c.drawImage(canvas, (i % colunas) * w, Math.floor(i / colunas) * h);
  });
  t.style.cssText = "position:fixed;inset:0;z-index:9;width:100vw;height:auto";
  document.body.append(t);
};
Object.assign(window, { ver, posar, folha, m, cena, r, Vector3, pronto: true });
