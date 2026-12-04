import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import type { Square } from "chess.js";
import type { Erro, Lance, Posicao, Seta } from "./linhaDoTempo";
import { CORES, FONTE_TITULO } from "./estilo";

const coluna = (c: Square) => c.charCodeAt(0) - 97;
const linha = (c: Square) => 8 - Number(c[1]);

type Props = {
  frame: number;
  tamanho: number;
  posicaoInicial: Posicao;
  lances?: Lance[];
  erros?: Erro[];
  setas?: Seta[];
  coordenadas?: boolean;
};

// Desenha o tabuleiro no estado do quadro `frame` (relativo à cena):
// lances já feitos, lance em andamento (peça deslizando), "??" e setas.
export const Tabuleiro: React.FC<Props> = ({
  frame,
  tamanho,
  posicaoInicial,
  lances = [],
  erros = [],
  setas = [],
  coordenadas = true,
}) => {
  const { fps } = useVideoConfig();
  const casa = tamanho / 8;

  const feitos = lances.filter((l) => frame >= l.from + l.dur);
  const emAndamento = lances.find((l) => frame >= l.from && frame < l.from + l.dur);
  const ultimo = emAndamento ?? feitos[feitos.length - 1];
  const base = emAndamento ? emAndamento.antes : (feitos[feitos.length - 1]?.depois ?? posicaoInicial);
  const progresso = emAndamento
    ? interpolate(frame, [emAndamento.from, emAndamento.from + emAndamento.dur], [0, 1], {
        easing: Easing.bezier(0.45, 0, 0.2, 1),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const posXY = (c: Square) => ({ x: coluna(c) * casa, y: linha(c) * casa });

  const quadrados = [];
  for (let l = 0; l < 8; l++)
    for (let c = 0; c < 8; c++) {
      const clara = (l + c) % 2 === 0;
      quadrados.push(
        <div
          key={`${l}${c}`}
          style={{
            position: "absolute",
            left: c * casa,
            top: l * casa,
            width: casa,
            height: casa,
            backgroundColor: clara ? CORES.casaClara : CORES.casaEscura,
          }}
        />,
      );
    }

  const destaque = (c: Square, cor: string, chave: string, opacidade = 1) => {
    const { x, y } = posXY(c);
    return (
      <div
        key={chave}
        style={{ position: "absolute", left: x, top: y, width: casa, height: casa, backgroundColor: cor, opacity: opacidade }}
      />
    );
  };

  const errosVisiveis = erros.filter((e) => frame >= e.from && (e.some === undefined || frame < e.some));

  const pecas = base.map((p) => {
    let { x, y } = posXY(p.casa);
    let opacidade = 1;
    let z = 1;
    if (emAndamento && p.casa === emAndamento.de) {
      const a = posXY(emAndamento.de);
      const b = posXY(emAndamento.para);
      x = a.x + (b.x - a.x) * progresso;
      y = a.y + (b.y - a.y) * progresso;
      z = 3;
    } else if (emAndamento && p.casa === emAndamento.para) {
      opacidade = 1 - progresso; // peça capturada some
    }
    return (
      <Img
        key={`${p.cor}${p.tipo}${p.casa}`}
        src={staticFile(`pecas/${p.cor}${p.tipo}.svg`)}
        style={{ position: "absolute", left: x, top: y, width: casa, height: casa, opacity: opacidade, zIndex: z }}
      />
    );
  });

  return (
    <div
      style={{
        position: "relative",
        width: tamanho,
        height: tamanho,
        borderRadius: 10,
        overflow: "hidden",
        boxShadow: "0 30px 80px rgba(0,0,0,0.55), 0 0 0 6px rgba(255,255,255,0.06)",
      }}
    >
      {quadrados}
      {ultimo ? [destaque(ultimo.de, CORES.lance, "ld"), destaque(ultimo.para, CORES.lance, "lp")] : null}
      {errosVisiveis.map((e, i) =>
        destaque(e.casa, e.simbolo === "!!" ? "rgba(34, 197, 94, 0.5)" : CORES.erroCasa, `ec${i}`, interpolate(frame - e.from, [0, 4], [0, 1], { extrapolateRight: "clamp" })),
      )}
      {coordenadas ? <Coordenadas casa={casa} /> : null}
      {pecas}
      <svg width={tamanho} height={tamanho} style={{ position: "absolute", left: 0, top: 0, zIndex: 4 }}>
        {setas
          .filter((s) => frame >= s.from && frame < s.ate)
          .map((s, i) => (
            <SetaSvg key={i} seta={s} frame={frame} casa={casa} />
          ))}
      </svg>
      {errosVisiveis.map((e, i) => {
        const { x, y } = posXY(e.casa);
        const pop = spring({ frame: frame - e.from, fps, config: { damping: 9, stiffness: 180 } });
        return (
          <div
            key={`b${i}`}
            style={{
              position: "absolute",
              left: x + (x >= casa * 6.5 ? -casa * 0.2 : casa * 0.52),
              top: y + (y < casa * 0.5 ? casa * 0.05 : -casa * 0.2),
              width: casa * 0.68,
              height: casa * 0.68,
              borderRadius: "50%",
              backgroundColor: e.simbolo === "!!" ? CORES.verde : CORES.vermelho,
              border: `${casa * 0.05}px solid #fff`,
              color: "#fff",
              fontFamily: FONTE_TITULO,
              fontSize: casa * 0.42,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 5,
              boxShadow: "0 6px 18px rgba(0,0,0,0.45)",
              scale: String(interpolate(pop, [0, 1], [2.4, 1])),
              opacity: interpolate(frame - e.from, [0, 3], [0, 1], { extrapolateRight: "clamp" }),
              rotate: "-10deg",
            }}
          >
            {e.simbolo ?? "??"}
          </div>
        );
      })}
    </div>
  );
};

const Coordenadas: React.FC<{ casa: number }> = ({ casa }) => {
  const estilo = (clara: boolean): React.CSSProperties => ({
    position: "absolute",
    fontFamily: "Inter",
    fontWeight: 800,
    fontSize: casa * 0.17,
    color: clara ? CORES.casaEscura : CORES.casaClara,
    zIndex: 2,
  });
  return (
    <>
      {"abcdefgh".split("").map((l, i) => (
        <div key={l} style={{ ...estilo(i % 2 === 0), left: i * casa + casa * 0.8, top: 7 * casa + casa * 0.74 }}>
          {l}
        </div>
      ))}
      {[8, 7, 6, 5, 4, 3, 2, 1].map((n, i) => (
        <div key={n} style={{ ...estilo(i % 2 === 1), left: casa * 0.06, top: i * casa + casa * 0.04 }}>
          {n}
        </div>
      ))}
    </>
  );
};

const SetaSvg: React.FC<{ seta: Seta; frame: number; casa: number }> = ({ seta, frame, casa }) => {
  const centro = (c: Square) => ({ x: coluna(c) * casa + casa / 2, y: linha(c) * casa + casa / 2 });
  const a = centro(seta.de);
  const b = centro(seta.para);
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const comp = Math.hypot(b.x - a.x, b.y - a.y) - casa * 0.32;
  const desenho = interpolate(frame - seta.from, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const fim = interpolate(frame, [seta.ate - 5, seta.ate], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const L = comp * desenho;
  const ponta = casa * 0.42;
  const larg = casa * 0.2;
  return (
    <g transform={`translate(${a.x} ${a.y}) rotate(${(ang * 180) / Math.PI})`} opacity={0.88 * fim}>
      <rect x={0} y={-larg / 2} width={Math.max(0, L - ponta * 0.6)} height={larg} rx={larg / 2} fill={seta.cor} />
      {desenho > 0.3 ? (
        <polygon points={`${L},0 ${L - ponta},${-ponta * 0.62} ${L - ponta},${ponta * 0.62}`} fill={seta.cor} />
      ) : null}
    </g>
  );
};
