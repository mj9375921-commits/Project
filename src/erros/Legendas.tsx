import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CORES, FONTE_TEXTO } from "./estilo";
import type { Fala } from "./linhaDoTempo";

// Legenda estilo karaokê: a palavra falada no momento fica em âmbar.
// O tempo de cada palavra é estimado pelo tamanho dela dentro da fala.
type Posicao = { top: number; left: number; right: number; height: number; fontSize: number };
const VERTICAL: Posicao = { top: 1440, left: 80, right: 80, height: 260, fontSize: 62 };

export const Legendas: React.FC<{ falas: Fala[]; posicao?: Posicao }> = ({ falas, posicao = VERTICAL }) => {
  const frame = useCurrentFrame();
  const i = falas.findIndex((f, k) => {
    const fim = Math.min(falas[k + 1]?.from ?? Infinity, f.from + f.dur + 18);
    return frame >= f.from && frame < fim;
  });
  if (i < 0) return null;
  const fala = falas[i];
  const palavras = fala.texto.split(" ");
  const pesos = palavras.map((p) => p.replace(/[^\p{L}\p{N}]/gu, "").length + 2 + (/[.,!?…]$/.test(p) ? 4 : 0));
  const total = pesos.reduce((a, b) => a + b, 0);
  const progresso = ((frame - fala.from) / fala.dur) * total;
  let acum = 0;
  const atual = pesos.findIndex((p) => (acum += p) > progresso);
  const entrada = interpolate(frame - fala.from, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: posicao.top,
        left: posicao.left,
        right: posicao.right,
        height: posicao.height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          textAlign: "center",
          fontFamily: FONTE_TEXTO,
          fontWeight: 900,
          fontSize: posicao.fontSize,
          lineHeight: 1.18,
          color: "#fff",
          opacity: entrada,
          translate: `0px ${(1 - entrada) * 20}px`,
          paintOrder: "stroke fill",
          WebkitTextStroke: "12px #000",
        }}
      >
        {palavras.map((p, k) => (
          <span key={k} style={{ color: k === atual ? CORES.ambar : "#fff" }}>
            {p}
            {k < palavras.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};
