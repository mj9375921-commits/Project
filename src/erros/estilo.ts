import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Identidade visual: fundo escuro quente, vermelho + âmbar, tabuleiro terracota.
export const CORES = {
  fundo: "#0D0908",
  fundoBrilho: "#3A140C",
  vermelho: "#FF3B30",
  ambar: "#FFB800",
  verde: "#22C55E",
  texto: "#FFFFFF",
  textoSuave: "rgba(255,255,255,0.72)",
  casaClara: "#F1E4CC",
  casaEscura: "#B9693F",
  lance: "rgba(255, 196, 0, 0.42)",
  erroCasa: "rgba(255, 40, 30, 0.55)",
};

export const FONTE_TITULO = "Anton";
export const FONTE_TEXTO = "Inter";

loadFont({ family: "Anton", url: staticFile("fontes/anton-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: "Inter", url: staticFile("fontes/inter-latin-600-normal.woff2"), weight: "600" });
loadFont({ family: "Inter", url: staticFile("fontes/inter-latin-800-normal.woff2"), weight: "800" });
loadFont({ family: "Inter", url: staticFile("fontes/inter-latin-900-normal.woff2"), weight: "900" });
