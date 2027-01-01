import "@fontsource/alegreya/latin-500-italic.css";
import "@fontsource/alegreya/latin-700.css";
import "@fontsource/alegreya-sans/latin-500.css";
import "@fontsource/alegreya-sans/latin-700.css";
import "./ui/estilo.css";
import { Jogo } from "./jogo/jogo";

const tela = document.querySelector<HTMLCanvasElement>("#tela")!;
const ui = document.querySelector<HTMLElement>("#ui")!;

try {
  const jogo = new Jogo(tela, ui);
  Object.assign(window, { sopro: jogo });
  // ?cap=3&etapa=1 abre direto em um ponto da história. Serve aos testes.
  const q = new URLSearchParams(location.search);
  const cap = Number(q.get("cap"));
  if (cap > 0) await jogo.irPara(cap, Number(q.get("etapa")));
  else await jogo.titulo();
} catch (e) {
  console.error(e);
  ui.innerHTML =
    '<section class="etiqueta sem-3d"><h1>Este aparelho não conseguiu abrir o jogo</h1><p>O jogo precisa de WebGL 2. Atualize o navegador ou abra o link em outro aparelho.</p></section>';
}
