import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { AberturaComp, CenaPartidaComp, FinalComp, Fundo } from "./Cenas";
import { Legendas } from "./Legendas";
import { LINHA } from "./linhaDoTempo";
import { Trilha } from "./Trilha";
import "./estilo";

export type PropsErros = { faixas: "tudo" | "voz" | "fundo" };

export const ErrosUmEmUmMilhao: React.FC<PropsErros> = ({ faixas }) => (
  <AbsoluteFill>
    <Fundo />
    {LINHA.cenas.map((c, i) => (
      <Sequence key={i} name={c.tipo === "partida" ? `#${c.numero} ${c.partida.confronto}` : c.tipo} from={c.from} durationInFrames={c.dur}>
        {c.tipo === "abertura" ? <AberturaComp cena={c} /> : c.tipo === "partida" ? <CenaPartidaComp cena={c} /> : <FinalComp cena={c} />}
      </Sequence>
    ))}
    <Legendas falas={LINHA.falas} />
    <Trilha linha={LINHA} voz={faixas !== "fundo"} fundo={faixas !== "voz"} />
  </AbsoluteFill>
);
