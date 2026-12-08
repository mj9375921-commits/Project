import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BarraAvaliacao, FaixaComp, Fundo, Placa, tremidaEm } from "../../erros/Cenas";
import { CORES, FONTE_TEXTO, FONTE_TITULO } from "../../erros/estilo";
import { Legendas } from "../../erros/Legendas";
import type { CenaPartida } from "../../erros/montador";
import { Tabuleiro } from "../../erros/Tabuleiro";
import { Trilha } from "../../erros/Trilha";
import type { Faixas } from "../../erros/VideoDoCanal";
import { CenaLonga, DEEPBLUE } from "./linha";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LEG_CENTRO = { top: 860, left: 200, right: 200, height: 170, fontSize: 50 };
const LEG_DIREITA = { top: 760, left: 1030, right: 90, height: 260, fontSize: 46 };

// Selo do canal (versão horizontal)
const SeloH: React.FC = () => (
  <div style={{ position: "absolute", top: 50, left: 70, backgroundColor: CORES.vermelho, color: "#fff", fontFamily: FONTE_TITULO, fontSize: 34, padding: "4px 18px 6px", borderRadius: 8 }}>
    ENTREGOU A DAMA
  </div>
);

const entrada = (frame: number, fps: number, atraso = 0) => spring({ frame: frame - atraso, fps, config: { damping: 13, stiffness: 150 } });

const Capitulo: React.FC<{ numero: number; titulo: string }> = ({ numero, titulo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = entrada(frame, fps);
  const b = entrada(frame, fps, 6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 900, fontSize: 44, letterSpacing: 10, color: CORES.ambar, opacity: interpolate(a, [0, 0.4], [0, 1], clamp) }}>
        CAPÍTULO {numero}
      </div>
      <div style={{ width: interpolate(a, [0, 1], [0, 500]), height: 8, backgroundColor: CORES.vermelho, margin: "22px 0", borderRadius: 4 }} />
      <div style={{ fontFamily: FONTE_TITULO, fontSize: 170, color: "#fff", lineHeight: 1, opacity: interpolate(b, [0, 0.3], [0, 1], clamp), scale: String(interpolate(b, [0, 1], [1.3, 1])) }}>
        {titulo}
      </div>
    </AbsoluteFill>
  );
};

const formatar = (n: number) => Math.round(n).toLocaleString("pt-BR");

const Fato: React.FC<{ c: Extract<CenaLonga, { tipo: "fato" }> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = entrada(frame, fps);
  const b = entrada(frame, fps, 8);
  const s = entrada(frame, fps, 22);
  const grande = c.contar
    ? formatar(interpolate(frame, [8, 60], [0, c.contar], { ...clamp, easing: Easing.out(Easing.cubic) }))
    : c.grande;
  const tamanho = Math.min(200, 1700 / (c.grande.length * 0.5));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 160 }}>
      <SeloH />
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 40, letterSpacing: 6, color: CORES.textoSuave, opacity: interpolate(a, [0, 0.4], [0, 1], clamp) }}>
        {c.rotulo}
      </div>
      <div
        style={{
          fontFamily: FONTE_TITULO,
          fontSize: tamanho,
          lineHeight: 1.05,
          color: c.cor ?? "#fff",
          marginTop: 18,
          textAlign: "center",
          textShadow: "0 10px 40px rgba(0,0,0,0.6)",
          opacity: interpolate(b, [0, 0.3], [0, 1], clamp),
          scale: String(interpolate(b, [0, 1], [1.25, 1])),
        }}
      >
        {grande}
      </div>
      {c.sub ? (
        <div style={{ maxWidth: 1400, textAlign: "center", fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 44, color: "#fff", marginTop: 26, opacity: interpolate(s, [0, 0.4], [0, 1], clamp) }}>
          {c.sub}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Placar: React.FC<{ c: Extract<CenaLonga, { tipo: "placar" }> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = entrada(frame, fps);
  const lado = (nome: string, pontos: string, cor: string, i: number) => {
    const s = entrada(frame, fps, 6 + i * 5);
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 560, opacity: interpolate(s, [0, 0.3], [0, 1], clamp) }}>
        <div style={{ fontFamily: FONTE_TITULO, fontSize: 80, color: cor }}>{nome}</div>
        <div style={{ fontFamily: FONTE_TITULO, fontSize: 260, lineHeight: 1, color: "#fff", scale: String(interpolate(s, [0, 1], [1.4, 1])) }}>{pontos}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 130 }}>
      <SeloH />
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 900, fontSize: 44, letterSpacing: 8, color: CORES.ambar, opacity: interpolate(a, [0, 0.4], [0, 1], clamp) }}>{c.titulo}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 40, marginTop: 30 }}>
        {lado(c.esquerda, c.pe, "#fff", 0)}
        <div style={{ fontFamily: FONTE_TITULO, fontSize: 120, color: CORES.vermelho }}>x</div>
        {lado(c.direita, c.pd, "#4DA3FF", 1)}
      </div>
      {c.resultados ? (
        <div style={{ display: "flex", gap: 26, marginTop: 30 }}>
          {c.resultados.map((r, i) => {
            const s = entrada(frame, fps, r.at);
            const cor = r.r === "K" ? "#fff" : r.r === "DB" ? "#4DA3FF" : r.r === "?" ? CORES.ambar : "rgba(255,255,255,0.4)";
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: interpolate(s, [0, 0.3], [0, 1], clamp), scale: String(interpolate(s, [0, 1], [1.5, 1])) }}>
                <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 26, color: CORES.textoSuave }}>PARTIDA {i + 1}</div>
                <div style={{ width: 150, height: 110, borderRadius: 16, border: `5px solid ${cor}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTE_TITULO, fontSize: 56, color: cor }}>
                  {r.r === "K" ? "KASP." : r.r === "DB" ? "D.BLUE" : r.r === "=" ? "½ ½" : "?"}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const TAB = 800;
const PartidaH: React.FC<{ cena: CenaPartida }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { x, y, flash } = tremidaEm(frame, cena.tremores);
  const atual = [...cena.titulos].reverse().find((t) => frame >= t.from) ?? cena.titulos[0];
  const pop = spring({ frame: frame - atual.from, fps, config: { damping: 12, stiffness: 200 } });
  const entra = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ translate: `${x}px ${y}px`, opacity: entra }}>
        <SeloH />
        <div style={{ position: "absolute", top: 140, left: 110, display: "flex", gap: 14 }}>
          <BarraAvaliacao avals={cena.avals} frame={frame} altura={TAB} />
          <Tabuleiro frame={frame} tamanho={TAB} posicaoInicial={cena.posicaoInicial} lances={cena.lances} erros={cena.erros} setas={cena.setas} />
        </div>
        <div style={{ position: "absolute", top: 150, left: 1030, right: 90 }}>
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 32, letterSpacing: 3, color: CORES.ambar }}>{cena.partida.evento}</div>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontSize: Math.min(96, 1500 / (atual.texto.length * 0.9)),
              lineHeight: 1.05,
              color: atual.cor,
              marginTop: 14,
              minHeight: 210,
              scale: String(interpolate(pop, [0, 1], [1.2, 1])),
              transformOrigin: "left center",
              opacity: interpolate(pop, [0, 0.4], [0, 1], clamp),
            }}
          >
            {atual.texto}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 30 }}>
            <Placa jogador={cena.partida.brancas} cor="w" />
            <Placa jogador={cena.partida.pretas} cor="b" />
          </div>
        </div>
        {cena.faixas.map((f, i) => (
          <FaixaComp key={i} faixa={f} frame={frame} />
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", opacity: flash, background: `radial-gradient(ellipse at center, transparent 40%, ${CORES.vermelho} 100%)` }} />
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = entrada(frame, fps);
  const b = entrada(frame, fps, Math.round(5.5 * fps));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 160 }}>
      <SeloH />
      <div style={{ display: "flex", alignItems: "center", gap: 60, opacity: interpolate(a, [0, 0.3], [0, 1], clamp) }}>
        <Img src={staticFile("pecas/wk.svg")} style={{ width: 260, height: 260 }} />
        <div style={{ fontFamily: FONTE_TITULO, fontSize: 150, color: CORES.vermelho }}>x</div>
        <div style={{ fontFamily: FONTE_TITULO, fontSize: 150, color: "#4DA3FF" }}>IA</div>
      </div>
      <div style={{ fontFamily: FONTE_TITULO, fontSize: 130, color: "#fff", marginTop: 10 }}>HUMANO OU MÁQUINA?</div>
      <div
        style={{
          marginTop: 30,
          backgroundColor: CORES.vermelho,
          color: "#fff",
          fontFamily: FONTE_TITULO,
          fontSize: 70,
          padding: "8px 46px 14px",
          borderRadius: 999,
          opacity: interpolate(b, [0, 0.3], [0, 1], clamp),
          scale: String(interpolate(b, [0, 1], [0.4, 1])),
        }}
      >
        SE INSCREVE NO ENTREGOU A DAMA
      </div>
    </AbsoluteFill>
  );
};

export const VideoDeepBlue: React.FC<{ faixas: Faixas }> = ({ faixas }) => {
  const frame = useCurrentFrame();
  const naPartida = DEEPBLUE.cenas.some((c) => c.tipo === "partida" && frame >= c.cena.from && frame < c.cena.from + c.cena.dur);
  return (
    <AbsoluteFill>
      <Fundo />
      {DEEPBLUE.cenas.map((c, i) => {
        if (c.tipo === "partida")
          return (
            <Sequence key={i} name={c.cena.partida.evento} from={c.cena.from} durationInFrames={c.cena.dur}>
              <PartidaH cena={c.cena} />
            </Sequence>
          );
        return (
          <Sequence key={i} name={c.tipo === "capitulo" ? `Capítulo ${c.numero}` : c.tipo} from={c.from} durationInFrames={c.dur}>
            {c.tipo === "capitulo" ? <Capitulo numero={c.numero} titulo={c.titulo} /> : c.tipo === "fato" ? <Fato c={c} /> : c.tipo === "placar" ? <Placar c={c} /> : <Final />}
          </Sequence>
        );
      })}
      <Legendas falas={DEEPBLUE.linha.falas} posicao={naPartida ? LEG_DIREITA : LEG_CENTRO} />
      <Trilha linha={DEEPBLUE.linha} voz={faixas !== "fundo"} fundo={faixas !== "voz"} />
    </AbsoluteFill>
  );
};
