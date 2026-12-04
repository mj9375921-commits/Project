import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { AberturaComp, CenaPartidaComp, FinalComp, Fundo } from "./Cenas";
import { Legendas } from "./Legendas";
import type { Linha } from "./montador";
import { Trilha } from "./Trilha";
import "./estilo";

export type Faixas = "tudo" | "voz" | "fundo";

// Monta qualquer vídeo vertical do canal a partir da sua linha do tempo.
export const VideoDoCanal: React.FC<{ linha: Linha; faixas: Faixas }> = ({ linha, faixas }) => (
  <AbsoluteFill>
    <Fundo />
    {linha.cenas.map((c, i) => (
      <Sequence
        key={i}
        name={c.tipo === "partida" ? `${c.numero ? `#${c.numero} ` : ""}${c.partida.confronto}` : c.tipo}
        from={c.from}
        durationInFrames={c.dur}
      >
        {c.tipo === "abertura" ? <AberturaComp cena={c} /> : c.tipo === "partida" ? <CenaPartidaComp cena={c} /> : <FinalComp cena={c} />}
      </Sequence>
    ))}
    <Legendas falas={linha.falas} />
    <Trilha linha={linha} voz={faixas !== "fundo"} fundo={faixas !== "voz"} />
  </AbsoluteFill>
);
