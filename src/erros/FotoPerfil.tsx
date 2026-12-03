import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CORES, FONTE_TITULO } from "./estilo";

// Foto de perfil do canal (1080x1080). Tudo importante fica dentro do
// círculo central, porque as redes cortam a foto em círculo.
export type PropsFoto = { variante: "rei" | "interrogacao" | "texto" };

const Fundo: React.FC = () => (
  <AbsoluteFill
    style={{ background: `radial-gradient(circle at 50% 45%, ${CORES.fundoBrilho} 0%, ${CORES.fundo} 72%)` }}
  />
);

const Badge: React.FC<{ tamanho: number; style?: React.CSSProperties }> = ({ tamanho, style }) => (
  <div
    style={{
      position: "absolute",
      width: tamanho,
      height: tamanho,
      borderRadius: "50%",
      backgroundColor: CORES.vermelho,
      border: `${tamanho * 0.07}px solid #fff`,
      color: "#fff",
      fontFamily: FONTE_TITULO,
      fontSize: tamanho * 0.56,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      rotate: "-10deg",
      boxShadow: "0 18px 50px rgba(0,0,0,0.55)",
      ...style,
    }}
  >
    ??
  </div>
);

export const FotoPerfil: React.FC<PropsFoto> = ({ variante }) => {
  if (variante === "rei")
    return (
      <AbsoluteFill>
        <Fundo />
        {/* casa do tabuleiro atrás do rei */}
        <div
          style={{
            position: "absolute",
            left: 240,
            top: 240,
            width: 600,
            height: 600,
            borderRadius: 60,
            background: `linear-gradient(135deg, ${CORES.casaClara} 0 50%, ${CORES.casaEscura} 50% 100%)`,
            rotate: "-8deg",
            boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
          }}
        />
        <Img
          src={staticFile("pecas/bk.svg")}
          style={{ position: "absolute", left: 215, top: 250, width: 620, height: 620, rotate: "-14deg", filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }}
        />
        <Badge tamanho={270} style={{ left: 650, top: 175 }} />
      </AbsoluteFill>
    );

  if (variante === "interrogacao")
    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <AbsoluteFill style={{ backgroundColor: CORES.vermelho }} />
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontSize: 640,
            lineHeight: 1,
            color: "#fff",
            rotate: "-8deg",
            textShadow: `22px 22px 0 ${CORES.fundo}`,
            marginTop: -40,
          }}
        >
          ??
        </div>
        <Img
          src={staticFile("pecas/wk.svg")}
          style={{ position: "absolute", left: 640, top: 600, width: 260, height: 260, rotate: "30deg", filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.5))" }}
        />
      </AbsoluteFill>
    );

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Fundo />
      <div style={{ textAlign: "center", rotate: "-4deg", marginTop: 110 }}>
        <div style={{ fontFamily: FONTE_TITULO, fontSize: 250, lineHeight: 0.95, color: "#fff" }}>ERROS</div>
        <div
          style={{
            display: "inline-block",
            fontFamily: FONTE_TITULO,
            fontSize: 118,
            lineHeight: 1.1,
            color: "#fff",
            backgroundColor: CORES.vermelho,
            padding: "0 26px 8px",
            marginTop: 10,
          }}
        >
          1 EM 1 MILHÃO
        </div>
      </div>
      <Badge tamanho={200} style={{ left: 440, top: 170 }} />
    </AbsoluteFill>
  );
};
