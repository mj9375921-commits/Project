import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CORES, FONTE_TEXTO, FONTE_TITULO } from "./estilo";
import type { Aval, CenaAbertura, CenaFinal, CenaPartida, Faixa, Titulo } from "./linhaDoTempo";
import { Tabuleiro } from "./Tabuleiro";
import type { Jogador } from "./partidas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Fundo ----------
export const Fundo: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 90% 55% at 50% 38%, ${CORES.fundoBrilho} 0%, ${CORES.fundo} 70%)`,
    }}
  >
    <AbsoluteFill
      style={{
        opacity: 0.07,
        backgroundImage:
          "repeating-linear-gradient(45deg, #fff 0px, #fff 2px, transparent 2px, transparent 28px)",
      }}
    />
  </AbsoluteFill>
);

// Tremida + clarão vermelho nos momentos de erro
export const tremidaEm = (frame: number, momentos: number[]) => {
  let x = 0;
  let y = 0;
  let flash = 0;
  for (const m of momentos) {
    const d = frame - m;
    if (d < 0 || d > 22) continue;
    const amp = 26 * Math.exp(-d / 5);
    x += amp * Math.sin(d * 2.7);
    y += amp * 0.6 * Math.cos(d * 3.3);
    flash = Math.max(flash, 0.5 * Math.exp(-d / 4));
  }
  return { x, y, flash };
};

// ---------- Selo do topo ----------
export const Selo: React.FC<{ numero?: number }> = ({ numero }) => (
  <div style={{ position: "absolute", top: 100, left: 90, right: 90, display: "flex", justifyContent: "space-between" }}>
    <div
      style={{
        backgroundColor: CORES.vermelho,
        color: "#fff",
        fontFamily: FONTE_TITULO,
        fontSize: 40,
        padding: "6px 22px 8px",
        borderRadius: 10,
        letterSpacing: 1,
        rotate: "-2deg",
      }}
    >
      ENTREGOU A DAMA
    </div>
    {numero ? (
      <div
        style={{
          backgroundColor: CORES.ambar,
          color: "#1a0d00",
          fontFamily: FONTE_TITULO,
          fontSize: 44,
          padding: "2px 22px 6px",
          borderRadius: 10,
        }}
      >
        #{numero}
      </div>
    ) : null}
  </div>
);

// ---------- Título grande que troca nos momentos-chave ----------
const TituloGrande: React.FC<{ titulos: Titulo[]; frame: number; evento: string }> = ({ titulos, frame, evento }) => {
  const { fps } = useVideoConfig();
  const atual = [...titulos].reverse().find((t) => frame >= t.from) ?? titulos[0];
  const pop = spring({ frame: frame - atual.from, fps, config: { damping: 12, stiffness: 200 } });
  const tamanho = Math.min(118, 900 / (atual.texto.length * 0.5));
  return (
    <div style={{ position: "absolute", top: 190, left: 80, right: 80, textAlign: "center" }}>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 30, color: CORES.ambar, letterSpacing: 2 }}>
        {evento}
      </div>
      <div
        style={{
          marginTop: 8,
          height: 140,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONTE_TITULO,
          fontSize: tamanho,
          lineHeight: 1,
          color: atual.cor,
          textShadow: "0 8px 30px rgba(0,0,0,0.6)",
          scale: String(interpolate(pop, [0, 1], [1.35, 1])),
          opacity: interpolate(pop, [0, 0.4], [0, 1], clamp),
        }}
      >
        {atual.texto}
      </div>
    </div>
  );
};

// ---------- Barra de avaliação ----------
export const BarraAvaliacao: React.FC<{ avals: Aval[]; frame: number; altura: number }> = ({ avals, frame, altura }) => {
  const { fps } = useVideoConfig();
  const idx = avals.reduce((acc, a, i) => (frame >= a.from ? i : acc), -1);
  // antes da primeira avaliação: barra neutra, sem número
  const atual = idx < 0 ? { from: 0, branco: 0.5, rotulo: "" } : avals[idx];
  const anterior = idx > 0 ? avals[idx - 1] : { ...atual, branco: 0.5 };
  const s = idx < 0 ? 1 : spring({ frame: frame - atual.from, fps, config: { damping: 15, stiffness: 120 } });
  const branco = anterior.branco + (atual.branco - anterior.branco) * s;
  const brancasNaFrente = atual.branco >= 0.5;
  return (
    <div style={{ position: "relative", width: 36, height: altura, borderRadius: 8, overflow: "hidden", backgroundColor: "#1d1d1d", boxShadow: "0 0 0 3px rgba(255,255,255,0.12)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${branco * 100}%`, backgroundColor: "#F4F4F4" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 2, backgroundColor: "rgba(255,80,60,0.8)" }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          [brancasNaFrente ? "bottom" : "top"]: 10,
          textAlign: "center",
          fontFamily: FONTE_TEXTO,
          fontWeight: 900,
          fontSize: 16,
          color: brancasNaFrente ? "#111" : "#fff",
        }}
      >
        {atual.rotulo}
      </div>
    </div>
  );
};

// ---------- Placa do jogador ----------
export const Placa: React.FC<{ jogador: Jogador; cor: "w" | "b" }> = ({ jogador, cor }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, height: 56 }}>
    <div
      style={{
        width: 30,
        height: 30,
        borderRadius: 6,
        backgroundColor: cor === "w" ? "#F4F4F4" : "#111",
        boxShadow: "0 0 0 3px rgba(255,255,255,0.35)",
      }}
    />
    <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 38, color: "#fff" }}>{jogador.nome}</div>
    <div
      style={{
        fontFamily: FONTE_TEXTO,
        fontWeight: 800,
        fontSize: 24,
        color: CORES.ambar,
        border: `2px solid ${CORES.ambar}`,
        borderRadius: 999,
        padding: "3px 14px",
      }}
    >
      {jogador.tag}
    </div>
  </div>
);

// ---------- Faixas (XEQUE-MATE / campeão) ----------
export const FaixaComp: React.FC<{ faixa: Faixa; frame: number }> = ({ faixa, frame }) => {
  const { fps } = useVideoConfig();
  if (frame < faixa.from || frame >= faixa.ate) return null;
  const pop = spring({ frame: frame - faixa.from, fps, config: { damping: 11, stiffness: 160 } });
  const saida = interpolate(frame, [faixa.ate - 6, faixa.ate], [1, 0], clamp);
  const mate = faixa.estilo === "mate";
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", zIndex: 10, opacity: saida }}>
      <div
        style={{
          width: 1300,
          padding: "26px 0 32px",
          backgroundColor: mate ? CORES.vermelho : CORES.ambar,
          color: mate ? "#fff" : "#1a0d00",
          textAlign: "center",
          rotate: "-3deg",
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
          scale: String(interpolate(pop, [0, 1], [2.2, 1])),
          opacity: interpolate(pop, [0, 0.3], [0, 1], clamp),
        }}
      >
        <div style={{ fontFamily: FONTE_TITULO, fontSize: mate ? 170 : 128, lineHeight: 1 }}>{faixa.texto}</div>
        {faixa.sub ? (
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 38, marginTop: 10 }}>{faixa.sub}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Cartão "#N" de abertura de cada erro ----------
const Cartao: React.FC<{ cena: CenaPartida; frame: number }> = ({ cena, frame }) => {
  const { fps } = useVideoConfig();
  const entrada = spring({ frame, fps, config: { damping: 13, stiffness: 140 } });
  const saida = interpolate(frame, [cena.cartaAte - 2, cena.cartaAte + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (saida >= 1 || cena.semCarta) return null;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        translate: `${-1200 * saida}px 0px`,
        opacity: 1 - saida * 0.6,
        zIndex: 8,
      }}
    >
      <div
        style={{
          fontFamily: FONTE_TEXTO,
          fontWeight: 900,
          fontSize: Math.min(48, 1250 / ((cena.carta?.rotulo ?? "ERRO").length * 0.62)),
          color: CORES.textoSuave,
          letterSpacing: 8,
          textAlign: "center",
          padding: "0 70px",
        }}
      >
        {cena.carta?.rotulo ?? "ERRO"}
      </div>
      <div
        style={{
          fontFamily: FONTE_TITULO,
          fontSize: 560,
          lineHeight: 1,
          color: CORES.ambar,
          textShadow: `14px 14px 0 ${CORES.vermelho}`,
          scale: String(interpolate(entrada, [0, 1], [0.4, 1])),
          rotate: `${interpolate(entrada, [0, 1], [-10, 0])}deg`,
        }}
      >
        {cena.carta?.grande ?? `#${cena.numero}`}
      </div>
      <div style={{ fontFamily: FONTE_TITULO, fontSize: 104, color: "#fff", marginTop: 20 }}>{cena.partida.confronto}</div>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 32, color: CORES.ambar, marginTop: 14, letterSpacing: 2 }}>
        {cena.partida.evento}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Cena de uma partida ----------
const TAB = 840;
export const CenaPartidaComp: React.FC<{ cena: CenaPartida }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { x, y, flash } = tremidaEm(frame, cena.tremores);
  const entra = interpolate(frame, [cena.cartaAte, cena.cartaAte + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ translate: `${x}px ${y}px` }}>
        <Selo numero={cena.numero} />
        <AbsoluteFill style={{ opacity: entra, translate: `${(1 - entra) * 500}px 0px` }}>
          <TituloGrande titulos={cena.titulos} frame={frame} evento={cena.partida.evento} />
          <div style={{ position: "absolute", top: 380, left: 144 }}>
            <Placa jogador={cena.partida.pretas} cor="b" />
          </div>
          <div style={{ position: "absolute", top: 450, left: 94, display: "flex", gap: 14 }}>
            <BarraAvaliacao avals={cena.avals} frame={frame} altura={TAB} />
            <Tabuleiro
              frame={frame}
              tamanho={TAB}
              posicaoInicial={cena.posicaoInicial}
              lances={cena.lances}
              erros={cena.erros}
              setas={cena.setas}
            />
          </div>
          <div style={{ position: "absolute", top: 450 + TAB + 14, left: 144 }}>
            <Placa jogador={cena.partida.brancas} cor="w" />
          </div>
          {cena.faixas.map((f, i) => (
            <FaixaComp key={i} faixa={f} frame={frame} />
          ))}
        </AbsoluteFill>
        <Cartao cena={cena} frame={frame} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: flash,
          background: `radial-gradient(ellipse at center, transparent 35%, ${CORES.vermelho} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Abertura ----------
export const AberturaComp: React.FC<{ cena: CenaAbertura }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { x, y, flash } = tremidaEm(frame, [0, cena.mate]);
  const t1 = spring({ frame, fps, config: { damping: 10, stiffness: 160 } });
  const t2 = spring({ frame: frame - 6, fps, config: { damping: 10, stiffness: 160 } });
  const nomes = ["CARLSEN", "DING", "KRAMNIK"];
  const mate = spring({ frame: frame - cena.mate, fps, config: { damping: 9, stiffness: 170 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ translate: `${x}px ${y}px` }}>
        <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center" }}>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontSize: 300,
              lineHeight: 0.95,
              color: "#fff",
              scale: String(interpolate(t1, [0, 1], [1.8, 1])),
              opacity: interpolate(t1, [0, 0.3], [0, 1], clamp),
            }}
          >
            ERROS
          </div>
          <div
            style={{
              display: "inline-block",
              fontFamily: FONTE_TITULO,
              fontSize: 150,
              lineHeight: 1.05,
              color: "#fff",
              backgroundColor: CORES.vermelho,
              padding: "0 30px 10px",
              rotate: "-3deg",
              scale: String(interpolate(t2, [0, 1], [1.8, 1])),
              opacity: interpolate(t2, [0, 0.3], [0, 1], clamp),
            }}
          >
            1 EM 1 MILHÃO
          </div>
        </div>
        <div style={{ position: "absolute", top: 870, left: 60, right: 60, display: "flex", justifyContent: "space-between" }}>
          {cena.miniaturas.map((pos, i) => {
            const s = spring({ frame: frame - cena.minis[i], fps, config: { damping: 12, stiffness: 170 } });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  scale: String(interpolate(s, [0, 1], [0.5, 1])),
                  opacity: interpolate(s, [0, 0.3], [0, 1], clamp),
                  rotate: `${[-4, 2, -2][i]}deg`,
                }}
              >
                <Tabuleiro
                  frame={frame}
                  tamanho={300}
                  posicaoInicial={pos}
                  erros={[{ from: cena.minis[i] + 5, casa: cena.erros[i] }]}
                  coordenadas={false}
                />
                <div style={{ fontFamily: FONTE_TITULO, fontSize: 46, color: CORES.ambar }}>{nomes[i]}</div>
              </div>
            );
          })}
        </div>
        {frame >= cena.mate ? (
          <div
            style={{
              position: "absolute",
              top: 1262,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                fontFamily: FONTE_TITULO,
                fontSize: 120,
                color: CORES.vermelho,
                border: `10px solid ${CORES.vermelho}`,
                borderRadius: 18,
                padding: "0 34px 8px",
                rotate: "-6deg",
                scale: String(interpolate(mate, [0, 1], [2.5, 1])),
                opacity: interpolate(mate, [0, 0.3], [0, 1], clamp),
                backgroundColor: "rgba(13,9,8,0.85)",
              }}
            >
              MATE EM 1?!
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
      <AbsoluteFill
        style={{ opacity: flash * 0.8, background: `radial-gradient(ellipse at center, transparent 35%, ${CORES.vermelho} 100%)` }}
      />
    </AbsoluteFill>
  );
};

// ---------- Final ----------
const CARTAS = [
  { n: 3, titulo: "CARLSEN x ANAND", sub: "o erro duplo", cor: CORES.verde },
  { n: 2, titulo: "DING x GUKESH", sub: "perdeu o título mundial", cor: CORES.ambar },
  { n: 1, titulo: "KRAMNIK x FRITZ", sub: "mate em 1 contra a máquina", cor: CORES.vermelho },
];
export const FinalComp: React.FC<{ cena: CenaFinal }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
  const cta = spring({ frame: frame - 40, fps, config: { damping: 10, stiffness: 150 } });
  return (
    <AbsoluteFill>
      <Selo />
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONTE_TITULO,
          fontSize: 150,
          lineHeight: 1,
          scale: String(interpolate(t, [0, 1], [1.5, 1])),
          opacity: interpolate(t, [0, 0.3], [0, 1], clamp),
        }}
      >
        <span style={{ color: "#fff" }}>QUAL DOEU </span>
        <span style={{ color: CORES.ambar }}>MAIS?</span>
      </div>
      <div style={{ position: "absolute", top: 470, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 34 }}>
        {CARTAS.map((c, i) => {
          const s = spring({ frame: frame - cena.cartas[i], fps, config: { damping: 14, stiffness: 150 } });
          return (
            <div
              key={c.n}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 34,
                padding: "26px 34px",
                borderRadius: 22,
                backgroundColor: "rgba(255,255,255,0.06)",
                border: `4px solid ${c.cor}`,
                translate: `${interpolate(s, [0, 1], [900, 0])}px 0px`,
                opacity: interpolate(s, [0, 0.3], [0, 1], clamp),
              }}
            >
              <div style={{ fontFamily: FONTE_TITULO, fontSize: 130, lineHeight: 1, color: c.cor, width: 110, textAlign: "center" }}>
                {c.n}
              </div>
              <div>
                <div style={{ fontFamily: FONTE_TITULO, fontSize: 66, color: "#fff", lineHeight: 1.1 }}>{c.titulo}</div>
                <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 800, fontSize: 36, color: CORES.textoSuave }}>{c.sub}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1210, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            backgroundColor: CORES.ambar,
            color: "#1a0d00",
            fontFamily: FONTE_TITULO,
            fontSize: 72,
            padding: "8px 44px 14px",
            borderRadius: 999,
            scale: String(interpolate(cta, [0, 1], [0.3, 1])),
            opacity: interpolate(cta, [0, 0.3], [0, 1], clamp),
          }}
        >
          COMENTA AÍ
          <svg width="56" height="56" viewBox="0 0 24 24">
            <path d="M12 3v15m0 0l-6-6m6 6l6-6" stroke="#1a0d00" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
