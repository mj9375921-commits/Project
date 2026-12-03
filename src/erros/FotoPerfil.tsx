import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CORES } from "./estilo";

// Foto de perfil do canal (1080x1080): só uma peça de xadrez, tudo reto e
// centralizado (as redes cortam a foto em círculo).
export type PropsFoto = { variante: "dama" | "rei" | "cavalo" | "tabuleiro" };

const Peca: React.FC<{ arquivo: string; tamanho: number; sombra?: string }> = ({ arquivo, tamanho, sombra }) => (
  <Img
    src={staticFile(`pecas/${arquivo}.svg`)}
    style={{ width: tamanho, height: tamanho, filter: sombra ?? "drop-shadow(0 24px 30px rgba(0,0,0,0.45))" }}
  />
);

export const FotoPerfil: React.FC<PropsFoto> = ({ variante }) => {
  // "Entregou a Dama": a dama branca no anel âmbar
  if (variante === "dama")
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(circle at 50% 40%, #D0784A 0%, ${CORES.casaEscura} 45%, #6E3520 100%)`,
        }}
      >
        <div
          style={{
            width: 800,
            height: 800,
            borderRadius: "50%",
            border: `20px solid ${CORES.ambar}`,
            backgroundColor: "rgba(13,9,8,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Peca arquivo="wq" tamanho={640} />
        </div>
      </AbsoluteFill>
    );

  if (variante === "rei")
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(circle at 50% 40%, #D0784A 0%, ${CORES.casaEscura} 45%, #6E3520 100%)`,
        }}
      >
        <Peca arquivo="wk" tamanho={760} />
      </AbsoluteFill>
    );

  if (variante === "cavalo")
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(circle at 50% 42%, ${CORES.fundoBrilho} 0%, ${CORES.fundo} 70%)`,
        }}
      >
        <div
          style={{
            width: 740,
            height: 740,
            borderRadius: "50%",
            border: `18px solid ${CORES.ambar}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Peca arquivo="wn" tamanho={600} />
        </div>
      </AbsoluteFill>
    );

  // Tabuleiro 4x4 de fundo com o rei no centro
  const casas = [];
  for (let l = 0; l < 4; l++)
    for (let c = 0; c < 4; c++)
      casas.push(
        <div
          key={`${l}${c}`}
          style={{
            position: "absolute",
            left: c * 270,
            top: l * 270,
            width: 270,
            height: 270,
            backgroundColor: (l + c) % 2 === 0 ? CORES.casaClara : CORES.casaEscura,
          }}
        />,
      );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      {casas}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 30%, rgba(13,9,8,0.55) 75%)" }} />
      <Peca arquivo="bk" tamanho={720} sombra="drop-shadow(0 0 14px rgba(255,255,255,0.9)) drop-shadow(0 30px 40px rgba(0,0,0,0.5))" />
    </AbsoluteFill>
  );
};
