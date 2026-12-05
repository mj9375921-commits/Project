import React from "react";
import { Audio } from "@remotion/media";
import { staticFile } from "remotion";
import type { Linha } from "./linhaDoTempo";

const rampa = (f: number, ini: number, fim: number, borda: number) =>
  Math.min(1, Math.max(0, (f - (ini - borda)) / borda)) * Math.min(1, Math.max(0, (fim + borda - f) / borda));

// Todo o áudio: narração, efeitos e música (que abaixa sob a voz e some nas pausas dramáticas).
export const Trilha: React.FC<{ linha: Linha; voz?: boolean; fundo?: boolean }> = ({ linha, voz = true, fundo = true }) => {
  const volumeMusica = (f: number) => {
    let abaixa = 0;
    for (const fala of linha.falas) abaixa = Math.max(abaixa, rampa(f, fala.from, fala.from + fala.dur, 6));
    let silencio = 0;
    for (const [a, b] of linha.silenciosMusica) silencio = Math.max(silencio, rampa(f, a, b, 3));
    const saida = linha.loop ? 1 : Math.min(1, Math.max(0, (linha.total - f) / 45));
    return 0.2 * (1 - 0.55 * abaixa) * (1 - silencio) * saida;
  };
  return (
    <>
      {fundo ? <Audio name="Música" src={staticFile("musica/fundo.wav")} loop volume={volumeMusica} /> : null}
      {linha.sons
        .filter((s) => (s.arquivo.startsWith("voz/") ? voz : fundo))
        .map((s, i) => (
          <Audio key={i} name={s.arquivo} from={s.from} src={staticFile(s.arquivo)} volume={s.volume} />
        ))}
    </>
  );
};
