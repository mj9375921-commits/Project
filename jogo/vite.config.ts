import { defineConfig } from "vite";

export default defineConfig({
  // Caminho relativo: o build abre em qualquer pasta ou subendereço.
  base: "./",
  build: {
    target: "es2022",
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1200,
  },
});
