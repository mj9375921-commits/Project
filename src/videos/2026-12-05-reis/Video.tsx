import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Fundo, Selo } from "../../erros/Cenas";
import { CORES, FONTE_TEXTO, FONTE_TITULO } from "../../erros/estilo";
import { Legendas } from "../../erros/Legendas";
import { Trilha } from "../../erros/Trilha";
import type { Faixas } from "../../erros/VideoDoCanal";
import { Reinado, REINADOS, REIS } from "./linha";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ANO_INI = 1886;
const ANO_FIM = 2026;

// Linha do tempo 1886–2026 com os reinados já mostrados (apagados) e o atual (aceso)
const LinhaDoTempo: React.FC<{ atual: Reinado; frame: number }> = ({ atual, frame }) => {
  const L = 900;
  const x = (ano: number) => ((ano - ANO_INI) / (ANO_FIM - ANO_INI)) * L;
  const anteriores = REINADOS.filter((r) => r.rank !== 0 && r.rank > atual.rank && atual.rank !== 0);
  const cresce = interpolate(frame, [8, 32], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cor = atual.rank === 0 ? CORES.verde : CORES.ambar;
  return (
    <div style={{ position: "absolute", top: 1150, left: 90, width: L }}>
      <div style={{ position: "relative", height: 34, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.1)" }}>
        {anteriores.flatMap((r) =>
          r.periodos.map(([a, b], i) => (
            <div key={`${r.rank}-${i}`} style={{ position: "absolute", left: x(a), width: x(b) - x(a), top: 0, bottom: 0, backgroundColor: "rgba(255,184,0,0.3)" }} />
          )),
        )}
        {atual.periodos.map(([a, b], i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x(a),
              width: (x(b) - x(a)) * cresce,
              top: -6,
              bottom: -6,
              borderRadius: 6,
              backgroundColor: cor,
              boxShadow: `0 0 24px ${cor}`,
            }}
          />
        ))}
      </div>
      <div style={{ position: "relative", height: 50, marginTop: 10 }}>
        {[1900, 1950, 2000].map((ano) => (
          <div key={ano} style={{ position: "absolute", left: x(ano) - 40, width: 80, textAlign: "center", fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 30, color: CORES.textoSuave }}>
            {ano}
          </div>
        ))}
      </div>
      <div style={{ textAlign: "center", fontFamily: FONTE_TEXTO, fontWeight: 900, fontSize: 40, color: "#fff", marginTop: 6 }}>
        {atual.periodos.map(([a, b]) => `${a}–${b}`).join("  ·  ")}
      </div>
    </div>
  );
};

const CenaReinado: React.FC<{ r: Reinado }> = ({ r }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 3, fps, config: { damping: 11, stiffness: 170 } });
  const nome = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 140 } });
  const conta = Math.round(interpolate(frame, [10, 34], [0, r.anos], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const selo = spring({ frame: frame - 40, fps, config: { damping: 10, stiffness: 160 } });
  const mencao = r.rank === 0;
  return (
    <AbsoluteFill>
      <Selo numero={mencao ? undefined : r.rank} />
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 32, letterSpacing: 3, color: mencao ? CORES.verde : CORES.ambar }}>
        {mencao ? "MENÇÃO HONROSA" : "MAIS TEMPO COM A COROA"}
      </div>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontSize: mencao ? 200 : 330,
            lineHeight: 1,
            color: mencao ? CORES.verde : CORES.ambar,
            textShadow: `12px 12px 0 ${CORES.vermelho}`,
            scale: String(interpolate(pop, [0, 1], [2, 1])),
            opacity: interpolate(pop, [0, 0.3], [0, 1], clamp),
            height: 340,
            display: "flex",
            alignItems: "center",
          }}
        >
          {mencao ? "★" : `#${r.rank}`}
        </div>
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontSize: r.nome.length > 15 ? 92 : 104,
            color: "#fff",
            marginTop: 10,
            opacity: interpolate(nome, [0, 0.4], [0, 1], clamp),
            translate: `0px ${interpolate(nome, [0, 1], [40, 0])}px`,
          }}
        >
          {r.nome}
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 4 }}>
          <div style={{ fontFamily: FONTE_TITULO, fontSize: 190, lineHeight: 1, color: "#fff" }}>{conta}</div>
          <div style={{ fontFamily: FONTE_TITULO, fontSize: 80, color: CORES.textoSuave }}>ANOS</div>
        </div>
        <div
          style={{
            marginTop: 14,
            backgroundColor: mencao ? CORES.verde : CORES.vermelho,
            color: "#fff",
            fontFamily: FONTE_TITULO,
            fontSize: 54,
            padding: "4px 28px 8px",
            borderRadius: 12,
            scale: String(interpolate(selo, [0, 1], [1.8, 1])),
            opacity: interpolate(selo, [0, 0.3], [0, 1], clamp),
          }}
        >
          {r.selo}
        </div>
      </div>
      <LinhaDoTempo atual={r} frame={frame} />
    </AbsoluteFill>
  );
};

const Abertura: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const b = spring({ frame: frame - 6, fps, config: { damping: 12, stiffness: 150 } });
  return (
    <AbsoluteFill>
      <Selo />
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ backgroundColor: CORES.ambar, color: "#1a0d00", fontFamily: FONTE_TITULO, fontSize: 46, padding: "4px 26px 8px", borderRadius: 999 }}>
          MUNDIAL 2026 · GENEBRA
        </div>
      </div>
      <div style={{ position: "absolute", top: 360, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Img
          src={staticFile("pecas/wk.svg")}
          style={{ width: 400, height: 400, filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))", scale: String(interpolate(a, [0, 1], [0.4, 1])) }}
        />
      </div>
      <div style={{ position: "absolute", top: 800, left: 60, right: 60, textAlign: "center", fontFamily: FONTE_TITULO, lineHeight: 1.02, opacity: interpolate(b, [0, 0.3], [0, 1], clamp), scale: String(interpolate(b, [0, 1], [1.4, 1])) }}>
        <div style={{ fontSize: 120, color: "#fff" }}>QUEM SEGUROU</div>
        <div style={{ fontSize: 150, color: CORES.ambar }}>A COROA</div>
        <div style={{ fontSize: 120, color: "#fff" }}>POR MAIS TEMPO?</div>
      </div>
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lista = [...REINADOS].filter((r) => r.rank !== 0).sort((x, y) => x.rank - y.rank);
  return (
    <AbsoluteFill>
      <Selo />
      <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", fontFamily: FONTE_TITULO, fontSize: 112, lineHeight: 1.05 }}>
        <div style={{ color: "#fff" }}>QUEM LEVA</div>
        <div style={{ color: CORES.ambar }}>ESSE MUNDIAL?</div>
      </div>
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24, fontFamily: FONTE_TITULO, fontSize: 64 }}>
        <span style={{ color: "#fff" }}>GUKESH</span>
        <span style={{ color: CORES.vermelho }}>x</span>
        <span style={{ color: "#fff" }}>SINDAROV</span>
      </div>
      <div style={{ position: "absolute", top: 680, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 22 }}>
        {lista.map((r, i) => {
          const s = spring({ frame: frame - 4 - i * 4, fps, config: { damping: 15, stiffness: 140 } });
          return (
            <div key={r.rank} style={{ display: "flex", alignItems: "center", gap: 20, opacity: interpolate(s, [0, 0.3], [0, 1], clamp) }}>
              <div style={{ width: 70, fontFamily: FONTE_TITULO, fontSize: 60, color: CORES.ambar }}>#{r.rank}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 900, fontSize: 34, color: "#fff" }}>{r.nome}</div>
                <div style={{ height: 26, width: `${(r.anos / 27) * 100 * s}%`, backgroundColor: CORES.ambar, borderRadius: 6, marginTop: 6 }} />
              </div>
              <div style={{ width: 120, textAlign: "right", fontFamily: FONTE_TITULO, fontSize: 56, color: "#fff" }}>{r.anos}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const VideoReis: React.FC<{ faixas: Faixas }> = ({ faixas }) => (
  <AbsoluteFill>
    <Fundo />
    <Sequence name="Abertura" from={REIS.abertura.from} durationInFrames={REIS.abertura.dur}>
      <Abertura />
    </Sequence>
    {REIS.reinados.map((r) => (
      <Sequence key={r.rank} name={r.nome} from={r.from} durationInFrames={r.dur}>
        <CenaReinado r={r} />
      </Sequence>
    ))}
    <Sequence name="Final" from={REIS.final.from} durationInFrames={REIS.final.dur}>
      <Final />
    </Sequence>
    <Legendas falas={REIS.linha.falas} />
    <Trilha linha={REIS.linha} voz={faixas !== "fundo"} fundo={faixas !== "voz"} />
  </AbsoluteFill>
);
