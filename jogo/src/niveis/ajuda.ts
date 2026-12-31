import { Vector3 } from "three";
import { Curva, sorteio } from "../sim/matematica";
import type { Mundo } from "../sim/mundo";
import { MEDIDAS, objeto, type TipoObjeto } from "../sim/objetos";
import type { FuncaoAltura } from "../sim/terreno";
import type { PipaPerdida, Retalho } from "../sim/entidades";

/** Ponto do traçado: colado no chão (sem y) ou solto no ar (com y). */
export type PontoCaminho = [x: number, z: number, y?: number];

export const tracar = (h: FuncaoAltura, pontos: PontoCaminho[]): Vector3[] =>
  pontos.map(([x, z, y]) => new Vector3(x, y ?? h(x, z) + 1.3, z));

/** Fitas ao longo de um trecho do caminho, a uma altura do chão ou da curva. */
export const fitasNoTrecho = (
  m: Mundo,
  curva: Curva,
  s0: number,
  s1: number,
  quantas: number,
  opcoes: { ziguezague?: number; ondas?: number; chao?: number } = {},
): void => {
  const p = new Vector3();
  const t = new Vector3();
  for (let i = 0; i < quantas; i++) {
    const k = quantas === 1 ? 0.5 : i / (quantas - 1);
    const s = s0 + (s1 - s0) * k;
    curva.ponto(s, p);
    curva.tangente(s, t);
    const lado =
      Math.sin(k * Math.PI * 2 * (opcoes.ondas ?? 1)) *
      (opcoes.ziguezague ?? 0);
    const q = new Vector3(p.x - t.z * lado, p.y, p.z + t.x * lado);
    if (opcoes.chao !== undefined) q.y = m.chao(q.x, q.z) + opcoes.chao;
    fita(m, q);
  }
};

export const fita = (m: Mundo, p: Vector3): void => {
  m.fitas.push(p);
  m.fitaPega.push(false);
};

/** Fitas em arco entre dois pontos, no desenho de um pulo. */
export const fitasEmArco = (
  m: Mundo,
  de: Vector3,
  ate: Vector3,
  altura: number,
  quantas: number,
): void => {
  for (let i = 0; i < quantas; i++) {
    const t = quantas === 1 ? 0.5 : i / (quantas - 1);
    const p = new Vector3().lerpVectors(de, ate, t);
    p.y += Math.sin(Math.PI * t) * altura;
    fita(m, p);
  }
};

/** Agulha com o olho no ponto `s` do caminho, `acima` metros mais alto. */
export const agulhaNoCaminho = (
  m: Mundo,
  s: number,
  acima: number,
  esc: number,
): void => {
  const p = m.caminho.ponto(s, new Vector3());
  const t = m.caminho.tangente(s, new Vector3());
  p.y += acima - MEDIDAS.agulha.olho * esc;
  m.objetos.push(objeto("agulha", p, { yaw: Math.atan2(t.x, t.z), esc }));
};

export const retalho = (
  m: Mundo,
  id: string,
  pos: Vector3,
  oculto = false,
): Retalho => {
  const r = { id, pos: pos.clone(), oculto, pego: false, visivel: true };
  m.retalhos.push(r);
  return r;
};

export const pipaPerdida = (m: Mundo, id: string, pos: Vector3): PipaPerdida => {
  const p = { id, pos: pos.clone(), pega: false };
  m.pipas.push(p);
  return p;
};

/** Espalha objetos dentro de um anel do caminho, sem cobrir a pista. */
export const espalhar = (
  m: Mundo,
  tipo: TipoObjeto,
  quantos: number,
  semente: number,
  aceita: (x: number, z: number, y: number) => boolean,
  opcoes: {
    perto: number;
    longe: number;
    escMin: number;
    escMax: number;
    cores?: string[];
    afunda?: number;
    inclina?: number;
  },
): void => {
  const r = sorteio(semente);
  const p = new Vector3();
  const t = new Vector3();
  let postos = 0;
  for (let i = 0; i < quantos * 12 && postos < quantos; i++) {
    const s = r() * m.caminho.total;
    m.caminho.ponto(s, p);
    m.caminho.tangente(s, t);
    const lado =
      (opcoes.perto + (opcoes.longe - opcoes.perto) * r()) *
      (r() < 0.5 ? -1 : 1);
    const x = p.x - t.z * lado + (r() - 0.5) * 20;
    const z = p.z + t.x * lado + (r() - 0.5) * 20;
    const sc = m.caminho.maisPerto(x, 0, z, 0);
    m.caminho.ponto(sc, p);
    if (Math.hypot(p.x - x, p.z - z) < opcoes.perto) continue;
    const y = m.terreno.altura(x, z);
    if (!aceita(x, z, y)) continue;
    const esc = opcoes.escMin + (opcoes.escMax - opcoes.escMin) * r();
    const cores = opcoes.cores ?? ["#ffffff"];
    const inc = opcoes.inclina ?? 0;
    m.objetos.push(
      objeto(tipo, new Vector3(x, y - (opcoes.afunda ?? 0) * esc, z), {
        yaw: r() * Math.PI * 2,
        incX: (r() - 0.5) * inc,
        incZ: (r() - 0.5) * inc,
        esc,
        cor: cores[Math.floor(r() * cores.length)],
        sorte: r(),
      }),
    );
    postos++;
  }
};
