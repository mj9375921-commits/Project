import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Fundo, Selo } from "../../erros/Cenas";
import { CORES, FONTE_TEXTO, FONTE_TITULO } from "../../erros/estilo";
import { Legendas } from "../../erros/Legendas";
import { Trilha } from "../../erros/Trilha";
import type { Faixas } from "../../erros/VideoDoCanal";
import { SINDAROV } from "./linha";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const usePop = (atraso = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atraso, fps, config: { damping: 12, stiffness: 160 } });
};

const Etiqueta: React.FC<{ texto: string; cor?: string }> = ({ texto, cor = CORES.ambar }) => (
  <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ backgroundColor: cor, color: "#1a0d00", fontFamily: FONTE_TITULO, fontSize: 46, padding: "4px 26px 8px", borderRadius: 999 }}>{texto}</div>
  </div>
);

const Grande: React.FC<{ linhas: { t: string; cor?: string; tam?: number }[]; top?: number; atraso?: number }> = ({ linhas, top = 820, atraso = 4 }) => {
  const p = usePop(atraso);
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: FONTE_TITULO, lineHeight: 1.04, opacity: interpolate(p, [0, 0.3], [0, 1], clamp), scale: String(interpolate(p, [0, 1], [1.4, 1])) }}>
      {linhas.map((l, i) => (
        <div key={i} style={{ fontSize: l.tam ?? 130, color: l.cor ?? "#fff" }}>
          {l.t}
        </div>
      ))}
    </div>
  );
};

const Rei: React.FC<{ arquivo: string; cai?: boolean }> = ({ arquivo, cai }) => {
  const frame = useCurrentFrame();
  const p = usePop(0);
  const queda = cai ? interpolate(frame, [20, 40], [0, 1], clamp) : 0;
  return (
    <div style={{ position: "absolute", top: 360, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <Img
        src={staticFile(`pecas/${arquivo}.svg`)}
        style={{
          width: 400,
          height: 400,
          scale: String(interpolate(p, [0, 1], [0.4, 1])),
          translate: `0px ${queda * 60}px`,
          opacity: 1 - queda * 0.65,
          filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))",
        }}
      />
    </div>
  );
};

const Placar: React.FC = () => {
  const a = usePop(2);
  const b = usePop(14);
  return (
    <>
      <div style={{ position: "absolute", top: 380, left: 60, right: 60, display: "flex", justifyContent: "center", alignItems: "center", gap: 40, fontFamily: FONTE_TITULO, opacity: interpolate(a, [0, 0.3], [0, 1], clamp) }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 62, color: CORES.ambar }}>SINDAROV</div>
          <div style={{ fontSize: 230, color: "#fff", lineHeight: 1 }}>7½</div>
        </div>
        <div style={{ fontSize: 110, color: CORES.vermelho }}>x</div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 62, color: CORES.textoSuave }}>GUKESH</div>
          <div style={{ fontSize: 230, color: CORES.textoSuave, lineHeight: 1 }}>5½</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 870, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 960, padding: "26px 0 32px", backgroundColor: CORES.ambar, color: "#1a0d00", textAlign: "center", rotate: "-2deg", opacity: interpolate(b, [0, 0.3], [0, 1], clamp), scale: String(interpolate(b, [0, 1], [2, 1])) }}>
          <div style={{ fontFamily: FONTE_TITULO, fontSize: 104, lineHeight: 1 }}>NOVO CAMPEÃO</div>
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 900, fontSize: 34, marginTop: 10 }}>Javokhir Sindarov · 21 anos · Uzbequistão</div>
        </div>
      </div>
    </>
  );
};

const CENAS: Record<string, React.ReactNode> = {
  h1: (
    <>
      <Etiqueta texto="MUNDIAL 2026 · ACABOU" cor={CORES.vermelho} />
      <Rei arquivo="wk" cai />
      <Grande linhas={[{ t: "O MAIS JOVEM" }, { t: "PERDEU A COROA", cor: CORES.vermelho }]} />
    </>
  ),
  c1: (
    <>
      <Etiqueta texto="GENEBRA · 2026" />
      <Grande top={420} linhas={[{ t: "GUKESH", tam: 160 }, { t: "campeão aos 18", tam: 60, cor: CORES.textoSuave }, { t: "x", tam: 120, cor: CORES.vermelho }, { t: "SINDAROV", tam: 160, cor: CORES.ambar }, { t: "Uzbequistão", tam: 60, cor: CORES.textoSuave }]} />
    </>
  ),
  c2: (
    <>
      <Etiqueta texto="PARTIDA 12" />
      <Grande top={520} linhas={[{ t: "SINDAROV", tam: 150, cor: CORES.ambar }, { t: "VENCE", tam: 150 }, { t: "no dia do aniversário", tam: 64, cor: CORES.textoSuave }]} />
    </>
  ),
  c3: (
    <>
      <Etiqueta texto="PARTIDA 13" />
      <Grande top={520} linhas={[{ t: "BASTAVA", tam: 150 }, { t: "UM EMPATE", tam: 150, cor: CORES.ambar }, { t: "½ – ½", tam: 120, cor: CORES.textoSuave }]} />
    </>
  ),
  c4: <Placar />,
  o1: (
    <>
      <Etiqueta texto="ENTREGOU A DAMA" cor={CORES.vermelho} />
      <Rei arquivo="bk" />
      <Grande linhas={[{ t: "QUEM TIRA" }, { t: "A COROA DELE?", cor: CORES.ambar }]} />
    </>
  ),
};

export const VideoSindarov: React.FC<{ faixas: Faixas }> = ({ faixas }) => (
  <AbsoluteFill>
    <Fundo />
    <Selo />
    {SINDAROV.blocos.map((b) => (
      <Sequence key={b.id} name={b.id} from={b.from} durationInFrames={b.dur}>
        <AbsoluteFill>{CENAS[b.id]}</AbsoluteFill>
      </Sequence>
    ))}
    <Legendas falas={SINDAROV.linha.falas} />
    <Trilha linha={SINDAROV.linha} voz={faixas !== "fundo"} fundo={faixas !== "voz"} />
  </AbsoluteFill>
);
