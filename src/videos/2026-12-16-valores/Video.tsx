import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Fundo, Selo } from "../../erros/Cenas";
import { CORES, FONTE_TEXTO, FONTE_TITULO } from "../../erros/estilo";
import { Legendas } from "../../erros/Legendas";
import { Trilha } from "../../erros/Trilha";
import type { Faixas } from "../../erros/VideoDoCanal";
import { VALORES } from "./linha";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const usePop = (atraso = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atraso, fps, config: { damping: 12, stiffness: 160 } });
};

// Peça grande com o valor contando na tela
const Peca: React.FC<{ arquivos: string[]; valor: string; nome: string; cor?: string }> = ({ arquivos, valor, nome, cor = CORES.ambar }) => {
  const frame = useCurrentFrame();
  const p = usePop(0);
  const v = usePop(8);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260 }}>
      <div style={{ display: "flex", gap: 30, opacity: interpolate(p, [0, 0.3], [0, 1], clamp), scale: String(interpolate(p, [0, 1], [0.5, 1])) }}>
        {arquivos.map((a) => (
          <Img key={a} src={staticFile(`pecas/${a}.svg`)} style={{ width: arquivos.length > 1 ? 300 : 400, height: arquivos.length > 1 ? 300 : 400, filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }} />
        ))}
      </div>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 900, fontSize: 44, letterSpacing: 6, color: CORES.textoSuave, marginTop: 30 }}>{nome}</div>
      <div
        style={{
          fontFamily: FONTE_TITULO,
          fontSize: 260,
          lineHeight: 1,
          color: cor,
          opacity: interpolate(v, [0, 0.3], [0, 1], clamp),
          scale: String(interpolate(v, [0, 1], [2, 1])),
          textShadow: `10px 10px 0 ${CORES.vermelho}`,
        }}
      >
        {valor}
      </div>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 900, fontSize: 40, color: "#fff", opacity: interpolate(frame, [14, 22], [0, 1], clamp) }}>
        {valor === "∞" ? "" : "PONTOS"}
      </div>
    </AbsoluteFill>
  );
};

const Abertura: React.FC = () => {
  const a = usePop(0);
  const b = usePop(8);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 240 }}>
      <Img src={staticFile("pecas/wq.svg")} style={{ width: 420, height: 420, scale: String(interpolate(a, [0, 1], [0.4, 1])) }} />
      <div style={{ textAlign: "center", marginTop: 20, opacity: interpolate(b, [0, 0.3], [0, 1], clamp), scale: String(interpolate(b, [0, 1], [1.3, 1])) }}>
        <div style={{ fontFamily: FONTE_TITULO, fontSize: 150, color: "#fff", lineHeight: 1 }}>QUANTO VALE</div>
        <div style={{ fontFamily: FONTE_TITULO, fontSize: 150, color: CORES.ambar, lineHeight: 1 }}>CADA PEÇA?</div>
      </div>
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const linhas = [
    { p: "wp", n: "PEÃO", v: "1" },
    { p: "wn", n: "CAVALO", v: "3" },
    { p: "wb", n: "BISPO", v: "3" },
    { p: "wr", n: "TORRE", v: "5" },
    { p: "wq", n: "DAMA", v: "9" },
  ];
  const cta = spring({ frame: frame - 30, fps, config: { damping: 11, stiffness: 150 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
      <div style={{ fontFamily: FONTE_TITULO, fontSize: 96, color: "#fff" }}>O RESUMO</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 30 }}>
        {linhas.map((l, i) => {
          const s = spring({ frame: frame - 4 - i * 4, fps, config: { damping: 14, stiffness: 150 } });
          return (
            <div key={l.n} style={{ display: "flex", alignItems: "center", gap: 26, opacity: interpolate(s, [0, 0.3], [0, 1], clamp), translate: `${interpolate(s, [0, 1], [500, 0])}px 0px` }}>
              <Img src={staticFile(`pecas/${l.p}.svg`)} style={{ width: 110, height: 110 }} />
              <div style={{ width: 300, fontFamily: FONTE_TEXTO, fontWeight: 900, fontSize: 48, color: "#fff" }}>{l.n}</div>
              <div style={{ width: 120, textAlign: "right", fontFamily: FONTE_TITULO, fontSize: 96, color: CORES.ambar }}>{l.v}</div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 40,
          backgroundColor: CORES.vermelho,
          color: "#fff",
          fontFamily: FONTE_TITULO,
          fontSize: 64,
          padding: "8px 40px 14px",
          borderRadius: 999,
          opacity: interpolate(cta, [0, 0.3], [0, 1], clamp),
          scale: String(interpolate(cta, [0, 1], [0.4, 1])),
        }}
      >
        XEQUE-MATE VALE TUDO
      </div>
    </AbsoluteFill>
  );
};

const CENAS: Record<string, React.ReactNode> = {
  h1: <Abertura />,
  c1: <Peca arquivos={["wp"]} nome="PEÃO" valor="1" />,
  c2: <Peca arquivos={["wn", "wb"]} nome="CAVALO E BISPO" valor="3" />,
  c3: <Peca arquivos={["wr"]} nome="TORRE" valor="5" />,
  c4: <Peca arquivos={["wq"]} nome="DAMA" valor="9" />,
  c5: <Peca arquivos={["wk"]} nome="REI" valor="∞" cor={CORES.vermelho} />,
  o1: <Final />,
};

export const VideoValores: React.FC<{ faixas: Faixas }> = ({ faixas }) => (
  <AbsoluteFill>
    <Fundo />
    <Selo />
    {VALORES.blocos.map((b) => (
      <Sequence key={b.id} name={b.id} from={b.from} durationInFrames={b.dur}>
        <AbsoluteFill>{CENAS[b.id]}</AbsoluteFill>
      </Sequence>
    ))}
    <Legendas falas={VALORES.linha.falas} />
    <Trilha linha={VALORES.linha} voz={faixas !== "fundo"} fundo={faixas !== "voz"} />
  </AbsoluteFill>
);
