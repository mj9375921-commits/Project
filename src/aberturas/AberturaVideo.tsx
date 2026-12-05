import { Chess } from "chess.js";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Abertura, Passo, Seta } from "./dados";

// O tabuleiro e os textos são gerados a partir dos dados da abertura (dados.ts),
// por isso esta parte é programática: para mudar um vídeo, edite dados.ts.

const FONTE = "DejaVu Sans, sans-serif";
const CASA_CLARA = "#eeeed2";
const CASA_ESCURA = "#769656";
const FUNDO = "#16181d";
const DESTAQUE = "#f5c542";

const TAB = 960; // tamanho do tabuleiro em px
const CASA = TAB / 8;
const TAB_X = 60;
const TAB_Y = 300;

const GLIFOS: Record<string, string> = {
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};

type Peca = { type: string; color: "w" | "b" };
type Pos = Record<string, Peca>;
type Movimento = { de: string; para: string };

type Lance = {
  passo: Passo;
  cor: "w" | "b";
  numero: number;
  antes: Pos;
  movs: Movimento[];
  capturada: string | null;
  xeque: boolean;
};

const posicao = (jogo: Chess): Pos => {
  const p: Pos = {};
  for (const linha of jogo.board()) {
    for (const c of linha) {
      if (c) p[c.square] = { type: c.type, color: c.color };
    }
  }
  return p;
};

export const prepararLances = (ab: Abertura) => {
  const jogo = new Chess();
  const lances: Lance[] = ab.passos.map((passo, i) => {
    const antes = posicao(jogo);
    const m = jogo.move(passo.san);
    const movs: Movimento[] = [{ de: m.from, para: m.to }];
    const fila = m.color === "w" ? "1" : "8";
    if (m.flags.includes("k")) movs.push({ de: "h" + fila, para: "f" + fila });
    if (m.flags.includes("q")) movs.push({ de: "a" + fila, para: "d" + fila });
    let capturada: string | null = null;
    if (m.flags.includes("e")) capturada = m.to[0] + m.from[1];
    else if (m.captured) capturada = m.to;
    return {
      passo,
      cor: m.color,
      numero: Math.floor(i / 2) + 1,
      antes,
      movs,
      capturada,
      xeque: jogo.inCheck(),
    };
  });
  return { lances, final: posicao(jogo) };
};

// Duração (em segundos) de cada parte do vídeo
const DUR_TITULO = 4.5;
const durPasso = (p: Passo) => 2.6 + p.texto.length * 0.045;
const durObjetivos = (ab: Abertura) => 3 + ab.objetivos.length * 1.6 + 3;

export const duracaoTotal = (ab: Abertura, fps: number) =>
  Math.round(DUR_TITULO * fps) +
  ab.passos.reduce((s, p) => s + Math.round(durPasso(p) * fps), 0) +
  Math.round(durObjetivos(ab) * fps);

// ---------- Tabuleiro ----------

const xy = (sq: string, virado: boolean) => {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  const col = virado ? 7 - f : f;
  const lin = virado ? r : 7 - r;
  return { x: col * CASA, y: lin * CASA };
};

const PecaView: React.FC<{ peca: Peca; x: number; y: number; opacidade?: number }> = ({
  peca,
  x,
  y,
  opacidade = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: CASA,
      height: CASA,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONTE,
      fontSize: CASA * 0.86,
      lineHeight: 1,
      paddingBottom: CASA * 0.06,
      boxSizing: "border-box",
      color: peca.color === "w" ? "#ffffff" : "#111111",
      WebkitTextStroke: peca.color === "w" ? "5px #111" : "3px #111",
      paintOrder: "stroke fill",
      opacity: opacidade,
      filter: "drop-shadow(0 4px 3px rgba(0,0,0,0.35))",
    }}
  >
    {GLIFOS[peca.type] + "︎"}
  </div>
);

const Setas: React.FC<{ setas: Seta[]; virado: boolean; progresso: number }> = ({
  setas,
  virado,
  progresso,
}) => (
  <svg width={TAB} height={TAB} style={{ position: "absolute", left: 0, top: 0 }}>
    <defs>
      <marker id="ponta" markerWidth="3" markerHeight="3" refX="1.2" refY="1.5" orient="auto">
        <path d="M0,0 L3,1.5 L0,3 Z" fill="rgba(255,140,0,0.9)" />
      </marker>
    </defs>
    {setas.map(([a, b], i) => {
      const p1 = xy(a, virado);
      const p2 = xy(b, virado);
      const x1 = p1.x + CASA / 2;
      const y1 = p1.y + CASA / 2;
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      const fim = Math.max(0, len - CASA * 0.32) * progresso;
      return (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x1 + (dx / len) * fim}
          y2={y1 + (dy / len) * fim}
          stroke="rgba(255,140,0,0.85)"
          strokeWidth={CASA * 0.16}
          strokeLinecap="round"
          markerEnd={progresso > 0.05 ? "url(#ponta)" : undefined}
        />
      );
    })}
  </svg>
);

const Tabuleiro: React.FC<{
  pos: Pos;
  virado: boolean;
  movs?: Movimento[];
  capturada?: string | null;
  t?: number; // 0..1 progresso do movimento
  setas?: Seta[];
  progressoSetas?: number;
  marcas?: string[];
  pulso?: number;
}> = ({ pos, virado, movs = [], capturada = null, t = 1, setas = [], progressoSetas = 0, marcas = [], pulso = 0 }) => {
  const casas = [];
  for (let f = 0; f < 8; f++) {
    for (let r = 0; r < 8; r++) {
      const sq = String.fromCharCode(97 + f) + (r + 1);
      const { x, y } = xy(sq, virado);
      const escura = (f + r) % 2 === 0;
      const ultimo = movs.length > 0 && (sq === movs[0].de || sq === movs[0].para);
      casas.push(
        <div
          key={sq}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: CASA,
            height: CASA,
            backgroundColor: escura ? CASA_ESCURA : CASA_CLARA,
          }}
        >
          {ultimo ? (
            <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(255,230,0,0.45)" }} />
          ) : null}
          {marcas.includes(sq) ? (
            <div
              style={{
                position: "absolute",
                inset: 6,
                borderRadius: "50%",
                border: `8px solid rgba(220,30,30,${0.55 + 0.35 * pulso})`,
                boxSizing: "border-box",
              }}
            />
          ) : null}
          {/* coordenadas na borda */}
          {(virado ? r === 7 : r === 0) ? (
            <div
              style={{
                position: "absolute",
                right: 6,
                bottom: 2,
                fontFamily: FONTE,
                fontWeight: 700,
                fontSize: 26,
                color: escura ? CASA_CLARA : CASA_ESCURA,
              }}
            >
              {String.fromCharCode(97 + f)}
            </div>
          ) : null}
          {(virado ? f === 7 : f === 0) ? (
            <div
              style={{
                position: "absolute",
                left: 6,
                top: 2,
                fontFamily: FONTE,
                fontWeight: 700,
                fontSize: 26,
                color: escura ? CASA_CLARA : CASA_ESCURA,
              }}
            >
              {r + 1}
            </div>
          ) : null}
        </div>,
      );
    }
  }

  const pecas = Object.entries(pos).map(([sq, peca]) => {
    const mov = movs.find((m) => m.de === sq);
    let { x, y } = xy(sq, virado);
    let op = 1;
    if (mov) {
      const destino = xy(mov.para, virado);
      x = x + (destino.x - x) * t;
      y = y + (destino.y - y) * t;
    } else if (sq === capturada) {
      op = 1 - t;
    }
    return { sq, peca, x, y, op, movendo: Boolean(mov) };
  });
  // a peça que se move fica por cima
  pecas.sort((a, b) => Number(a.movendo) - Number(b.movendo));

  return (
    <div
      style={{
        position: "absolute",
        left: TAB_X,
        top: TAB_Y,
        width: TAB,
        height: TAB,
        borderRadius: 12,
        overflow: "hidden",
        boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
      }}
    >
      {casas}
      {pecas.map((p) => (
        <PecaView key={p.sq} peca={p.peca} x={p.x} y={p.y} opacidade={p.op} />
      ))}
      <Setas setas={setas} virado={virado} progresso={progressoSetas} />
    </div>
  );
};

// ---------- Cabeçalho ----------

const Cabecalho: React.FC<{ nome: string; voce: "w" | "b" }> = ({ nome, voce }) => (
  <div
    style={{
      position: "absolute",
      top: 90,
      left: 80,
      right: 80,
      display: "flex",
      flexDirection: "column",
      gap: 14,
      fontFamily: FONTE,
    }}
  >
    <div style={{ fontSize: nome.length > 20 ? 50 : 62, fontWeight: 700, color: "#fff", lineHeight: 1.1, whiteSpace: "nowrap" }}>{nome}</div>
    <div style={{ fontSize: 36, color: "#aab", display: "flex", alignItems: "center", gap: 14 }}>
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: 6,
          backgroundColor: voce === "w" ? "#fff" : "#111",
          border: "3px solid #889",
        }}
      />
      Você joga de {voce === "w" ? "BRANCAS" : "PRETAS"}
    </div>
  </div>
);

// ---------- Cenas ----------

const CenaTitulo: React.FC<{ ab: Abertura }> = ({ ab }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const jogo = new Chess();
  return (
    <AbsoluteFill style={{ backgroundColor: FUNDO }}>
      <Cabecalho nome={ab.nome} voce={ab.voce} />
      <div style={{ opacity: interpolate(frame, [0, 0.6 * fps], [0, 1], { extrapolateRight: "clamp" }) }}>
        <Tabuleiro pos={posicao(jogo)} virado={ab.voce === "b"} />
      </div>
      <div
        style={{
          position: "absolute",
          top: TAB_Y + TAB + 70,
          left: 80,
          right: 80,
          fontFamily: FONTE,
          opacity: interpolate(frame, [0.6 * fps, 1.3 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [0.6 * fps, 1.3 * fps], ["0px 40px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <div style={{ fontSize: 40, color: DESTAQUE, fontWeight: 700, marginBottom: 20 }}>
          PRA QUEM TÁ NO 200–500
        </div>
        <div style={{ fontSize: 50, color: "#fff", lineHeight: 1.3 }}>{ab.porque}</div>
      </div>
    </AbsoluteFill>
  );
};

const CenaLance: React.FC<{ ab: Abertura; lance: Lance; indice: number; total: number }> = ({
  ab,
  lance,
  indice,
  total,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame, [0.15 * fps, 0.75 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0, 0.2, 1),
  });
  const seu = lance.cor === ab.voce;
  const rotulo = `${lance.numero}${lance.cor === "w" ? "." : "..."} ${lance.passo.san}${lance.xeque ? "+" : ""}`;
  return (
    <AbsoluteFill style={{ backgroundColor: FUNDO }}>
      <Cabecalho nome={ab.nome} voce={ab.voce} />
      <Tabuleiro
        pos={lance.antes}
        virado={ab.voce === "b"}
        movs={lance.movs}
        capturada={lance.capturada}
        t={t}
        setas={lance.passo.setas}
        progressoSetas={interpolate(frame, [0.9 * fps, 1.4 * fps], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        })}
        marcas={frame > 0.9 * fps ? lance.passo.marcas : []}
        pulso={(Math.sin((frame / fps) * Math.PI * 2) + 1) / 2}
      />
      <div style={{ position: "absolute", top: TAB_Y + TAB + 50, left: 80, right: 80, fontFamily: FONTE }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 22 }}>
          <div
            style={{
              fontSize: 84,
              fontWeight: 700,
              color: "#fff",
              scale: interpolate(frame, [0, 0.4 * fps], [0.6, 1], {
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
                output: "perceptual-scale",
              }),
            }}
          >
            {rotulo}
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 700,
              padding: "10px 20px",
              borderRadius: 12,
              backgroundColor: seu ? DESTAQUE : "#3a3d46",
              color: seu ? "#111" : "#ccd",
            }}
          >
            {seu ? "SUA JOGADA" : "ADVERSÁRIO"}
          </div>
        </div>
        <div
          style={{
            fontSize: 48,
            color: seu ? "#fff" : "#c9cbd3",
            lineHeight: 1.3,
            opacity: interpolate(frame, [0.5 * fps, 1 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {lance.passo.texto}
        </div>
      </div>
      {/* barra de progresso */}
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          bottom: 100,
          height: 12,
          borderRadius: 6,
          backgroundColor: "#2c2f38",
        }}
      >
        <div
          style={{
            width: `${((indice + 1) / total) * 100}%`,
            height: "100%",
            borderRadius: 6,
            backgroundColor: DESTAQUE,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const CenaObjetivos: React.FC<{ ab: Abertura }> = ({ ab }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const aparece = (inicio: number) => ({
    opacity: interpolate(frame, [inicio * fps, (inicio + 0.5) * fps], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    translate: interpolate(frame, [inicio * fps, (inicio + 0.5) * fps], ["40px 0px", "0px 0px"], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    }),
  });
  return (
    <AbsoluteFill style={{ backgroundColor: FUNDO, fontFamily: FONTE, padding: "160px 80px" }}>
      <div style={{ fontSize: 40, color: DESTAQUE, fontWeight: 700 }}>{ab.nome.toUpperCase()}</div>
      <div style={{ fontSize: 92, color: "#fff", fontWeight: 700, margin: "16px 0 70px" }}>Objetivos</div>
      {ab.objetivos.map((o, i) => (
        <div
          key={i}
          style={{ display: "flex", gap: 30, alignItems: "flex-start", marginBottom: 54, ...aparece(0.6 + i * 1.6) }}
        >
          <div
            style={{
              flexShrink: 0,
              width: 76,
              height: 76,
              borderRadius: 38,
              backgroundColor: DESTAQUE,
              color: "#111",
              fontSize: 44,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {i + 1}
          </div>
          <div style={{ fontSize: 52, color: "#fff", lineHeight: 1.25, paddingTop: 6 }}>{o}</div>
        </div>
      ))}
      <div
        style={{
          marginTop: 40,
          padding: 36,
          borderRadius: 20,
          backgroundColor: "#262a33",
          borderLeft: `10px solid ${DESTAQUE}`,
          ...aparece(0.6 + ab.objetivos.length * 1.6),
        }}
      >
        <div style={{ fontSize: 36, color: DESTAQUE, fontWeight: 700, marginBottom: 12 }}>DICA</div>
        <div style={{ fontSize: 46, color: "#fff", lineHeight: 1.3 }}>{ab.dica}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Vídeo completo ----------

export const AberturaVideo: React.FC<{ abertura: Abertura }> = ({ abertura }) => {
  const { fps } = useVideoConfig();
  const { lances } = prepararLances(abertura);
  let inicio = Math.round(DUR_TITULO * fps);
  const cenas = lances.map((lance, i) => {
    const dur = Math.round(durPasso(lance.passo) * fps);
    const el = (
      <Sequence key={i} from={inicio} durationInFrames={dur} name={`${lance.numero}. ${lance.passo.san}`}>
        <CenaLance ab={abertura} lance={lance} indice={i} total={lances.length} />
      </Sequence>
    );
    inicio += dur;
    return el;
  });
  return (
    <AbsoluteFill style={{ backgroundColor: FUNDO }}>
      <Sequence durationInFrames={Math.round(DUR_TITULO * fps)} name="Título">
        <CenaTitulo ab={abertura} />
      </Sequence>
      {cenas}
      <Sequence from={inicio} durationInFrames={Math.round(durObjetivos(abertura) * fps)} name="Objetivos">
        <CenaObjetivos ab={abertura} />
      </Sequence>
    </AbsoluteFill>
  );
};
