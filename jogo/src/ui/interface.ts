import { FALAS, PIPAS, RETALHOS, duracaoFala, tempoLinha, type IdFala } from "../dados/roteiro";
import type { Meio } from "../jogo/entrada";
import type { Salvo } from "../jogo/salvo";
import type { Dica, Evento } from "../sim/mundo";
import { pintarPipa } from "../vis/pipa";
import { ICONES, TITULO } from "./icones";
import { CAPITULOS, DICAS } from "./textos";

export type Tela = "titulo" | "capitulos" | "caixa" | "ajustes" | "creditos" | "pausa" | "apagar" | "fim";

export interface Acoes {
  jogar(): void;
  capitulo(n: number): void;
  pausar(): void;
  continuar(): void;
  voltarPonto(): void;
  sair(): void;
  ajustou(): void;
  recomecar(): void;
  escolherPipa(id: string): void;
  som(nome: string): void;
}

const el = (raiz: HTMLElement, seletor: string): HTMLElement => raiz.querySelector<HTMLElement>(seletor)!;

/** Estampas da colcha, uma por capítulo. */
const ESTAMPAS: [fundo: string, desenho: string][] = [
  ["#efe2c8", '<path d="M0 14q10-9 20 0t20 0M0 30q10-9 20 0t20 0" stroke="#c9a46e" stroke-width="2.4" fill="none"/>'],
  ["#c96a5d", '<path d="M0 20a10 10 0 0 1 20 0a10 10 0 0 1 20 0M-10 40a10 10 0 0 1 20 0a10 10 0 0 1 20 0a10 10 0 0 1 20 0" stroke="#ffd9b8" stroke-width="2.2" fill="none"/>'],
  ["#274a78", '<path d="M0 6h40M6 6l6 13 6-13M24 6l6 13 6-13" stroke="#f2c230" stroke-width="2" fill="#f2c230"/><path d="M4 26h40M10 26l6 11 6-11" stroke="#e98a6b" stroke-width="2" fill="#e98a6b"/>'],
  ["#1d4a43", '<path d="M10 34C4 24 8 12 20 6c4 12 0 22-10 28zm0 0C14 24 16 16 20 6" stroke="#7fd6a8" stroke-width="2" fill="none"/>'],
  ["#8d8a86", '<path d="M8 20c0-12 22-12 22 0s-22 12-16 0 20-4 14 8-22 2-20-8" stroke="#33302f" stroke-width="2.2" fill="none"/>'],
  ["#f0b65c", '<path d="M6 28h24a7 7 0 0 0 0-14 10 10 0 0 0-19-2 8 8 0 0 0-5 16z" stroke="#fff6df" stroke-width="2.4" fill="none"/>'],
];

const estampa = (n: number): string => {
  const [fundo, desenho] = ESTAMPAS[n - 1];
  return `<svg class="estampa" aria-hidden="true"><defs><pattern id="e${n}" width="40" height="40" patternUnits="userSpaceOnUse">${desenho}</pattern></defs><rect width="100%" height="100%" fill="${fundo}"/><rect width="100%" height="100%" fill="url(#e${n})"/></svg>`;
};

const CORES_RETALHO: Record<string, string> = { len: "#efe2c8", mar: "#e08a78", ret: "#3f6da3", mat: "#3b7a66" };

/** Toda a interface é HTML por cima do quadro 3D. */
export class Interface {
  private pilha: Tela[] = [];
  private readonly telas: HTMLElement;
  private readonly carga: HTMLElement;
  private readonly hud: HTMLElement;
  private readonly legenda: HTMLElement;
  private readonly dicaEl: HTMLElement;
  private readonly cartao: HTMLElement;
  private readonly achado: HTMLElement;
  readonly toque: HTMLElement;

  private fala: { id: IdFala; t: number; linha: number; proxima: number } | null = null;
  private fila: IdFala[] = [];
  private dica: Dica | null = null;
  private cartaoTempo = 0;
  private achadoTempo = 0;
  private controleAntes = "";
  private porTeclas = false;

  constructor(
    raiz: HTMLElement,
    private readonly salvo: Salvo,
    private readonly fazer: Acoes,
    private meio: Meio,
  ) {
    raiz.innerHTML = `
<div class="hud" hidden>
  <div class="toque"></div>
  <p class="dica" aria-live="polite"></p>
  <div class="cartao" aria-live="polite"></div>
  <p class="achado" aria-live="polite"></p>
  <p class="legenda" aria-live="polite"></p>
  <button type="button" class="redondo pausar" data-fazer="pausar" aria-label="Pausar">${ICONES.pausa}</button>
</div>
<div class="telas"></div>
<div class="carga"><div><svg viewBox="0 0 320 60" aria-hidden="true"><path class="trilho-carga" d="M4 34C60 4 92 60 150 34s92-20 166 0"/><path class="linha-carga" pathLength="1" d="M4 34C60 4 92 60 150 34s92-20 166 0"/></svg><p role="status">Enfiando a linha na agulha</p></div></div>`;
    this.telas = el(raiz, ".telas");
    this.carga = el(raiz, ".carga");
    this.hud = el(raiz, ".hud");
    this.legenda = el(raiz, ".legenda");
    this.dicaEl = el(raiz, ".dica");
    this.cartao = el(raiz, ".cartao");
    this.achado = el(raiz, ".achado");
    this.toque = el(raiz, ".toque");
    this.definirMeio(meio);
    this.tamanhoLegenda();

    raiz.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-ir],[data-fazer],[data-cap],[data-ret],[data-pipa]");
      if (b) this.clicou(b.dataset);
    });
    raiz.addEventListener("input", (e) => this.mudou(e.target as HTMLInputElement));
    addEventListener("pointerdown", () => (this.porTeclas = false), { capture: true });
    addEventListener("keydown", (e) => {
      this.porTeclas = true;
      if (this.aberta && e.code === "Escape") {
        e.preventDefault();
        this.voltar();
      } else if (this.aberta && (e.code === "ArrowDown" || e.code === "ArrowUp")) {
        if ((e.target as HTMLElement).matches?.("input[type=range],select")) return;
        e.preventDefault();
        this.andarFoco(e.code === "ArrowDown" ? 1 : -1);
      }
    });
  }

  get aberta(): Tela | null {
    return this.pilha[this.pilha.length - 1] ?? null;
  }

  // ------------------------------------------------------------- telas

  abrir(t: Tela): void {
    this.pilha.push(t);
    this.desenhar();
  }

  /** Troca tudo por uma tela só, ou fecha todas. */
  trocar(t: Tela | null): void {
    this.pilha = t ? [t] : [];
    this.desenhar();
  }

  voltar(): void {
    const t = this.aberta;
    if (t === "pausa") this.fazer.continuar();
    else if (this.pilha.length > 1) {
      this.fazer.som("volta");
      this.pilha.pop();
      this.desenhar();
    }
  }

  private desenhar(): void {
    const t = this.aberta;
    this.hud.hidden = t !== null;
    this.telas.dataset.tela = t ?? "";
    this.telas.innerHTML = t ? this.html(t) : "";
    if (!t) return;
    if (t === "caixa") this.pintarPipas();
    // Com teclado ou controle, o foco já cai no primeiro comando.
    if (this.porTeclas) {
      this.telas.querySelector<HTMLElement>("[data-foco], button, input")?.focus({ preventScroll: true });
    }
  }

  private html(t: Tela): string {
    const s = this.salvo;
    const a = s.ajustes;
    const voltar = `<button type="button" class="voltar" data-fazer="voltar">${ICONES.voltar}<span>Voltar</span></button>`;
    switch (t) {
      case "titulo": {
        const meio = s.capitulo > 1 || s.etapa > 0;
        const cap = CAPITULOS[s.capitulo - 1];
        return `<section class="titulo"><h1>${TITULO}</h1><p class="subtitulo">O vento parou. Tiê foi buscar.</p>
<nav aria-label="Menu principal"><button type="button" class="menu principal" data-fazer="jogar" data-foco>${meio ? "Continuar" : "Começar"}</button>${meio && cap ? `<span class="onde">${cap.numero}. ${cap.nome}</span>` : ""}
${s.aberto > 1 ? '<button type="button" class="menu" data-ir="capitulos">Capítulos</button>' : ""}
<button type="button" class="menu" data-ir="caixa">Caixa de costura</button>
<button type="button" class="menu" data-ir="ajustes">Ajustes</button>
<button type="button" class="menu" data-ir="creditos">Créditos</button></nav></section>`;
      }
      case "capitulos":
        return `<section class="etiqueta larga"><header>${voltar}<h2>Capítulos</h2></header><div class="colcha">${CAPITULOS.map(
          (c) => {
            const aberto = c.numero <= s.aberto;
            const tem = s.coletados.filter((id) => RETALHOS[id] && id.startsWith(["len", "mar", "ret", "mat"][c.numero - 1] ?? "-")).length;
            const conta = c.numero <= 4 ? `${tem} de 5 retalhos` : s.terminados.includes(c.numero) ? "terminado" : "aberto";
            return `<button type="button" class="quadro${s.terminados.includes(c.numero) ? " costurado" : ""}" data-cap="${c.numero}" ${aberto ? "" : "disabled"}>${aberto ? estampa(c.numero) : ""}<span class="nome"><b>${c.numero}. ${aberto ? c.nome : "Ainda não"}</b><small>${aberto ? conta : "continue a história"}</small></span></button>`;
          },
        ).join("")}</div></section>`;
      case "caixa": {
        const r = Object.entries(RETALHOS);
        const tem = r.filter(([id]) => s.coletados.includes(id)).length;
        const pipas = Object.entries(PIPAS);
        const temP = pipas.filter(([id]) => id === "remendo" || s.coletados.includes(id)).length;
        return `<section class="etiqueta larga"><header>${voltar}<h2>Caixa de costura</h2></header>
<h3>Retalhos <small>${tem} de ${r.length}</small></h3>
<div class="retalhos">${r
          .map(([id, v]) => {
            const ok = s.coletados.includes(id);
            return `<button type="button" class="pano${ok ? "" : " falta"}" style="--cor:${CORES_RETALHO[id.slice(0, 3)]}" data-ret="${id}" ${ok ? "" : "disabled"} aria-label="${ok ? v.nome : "Retalho ainda não encontrado"}"></button>`;
          })
          .join("")}</div>
<p class="lembranca" aria-live="polite">${tem ? "Toque em um retalho para lembrar." : "Os retalhos que Tiê encontra ficam guardados aqui."}</p>
<h3>Pipas <small>${temP} de ${pipas.length}</small></h3>
<div class="pipas">${pipas
          .map(([id, v]) => {
            const ok = id === "remendo" || s.coletados.includes(id);
            return `<button type="button" class="pipa${s.pipa === id ? " usando" : ""}" data-pipa="${id}" ${ok ? "" : "disabled"} aria-pressed="${s.pipa === id}"><canvas width="160" height="200" data-desenho="${ok ? id : ""}"></canvas><span>${ok ? v.nome : "?"}</span></button>`;
          })
          .join("")}</div>
<p class="sobre-pipa" aria-live="polite">${PIPAS[s.pipa].nome}: ${PIPAS[s.pipa].onde}</p></section>`;
      }
      case "ajustes": {
        const faixa = (nome: string, rotulo: string, v: number, min = 0, max = 1) =>
          `<label class="faixa"><span>${rotulo}</span><input type="range" name="${nome}" min="${min}" max="${max}" step="0.05" value="${v}"></label>`;
        const liga = (nome: string, rotulo: string, v: boolean) =>
          `<label class="liga"><span>${rotulo}</span><input type="checkbox" role="switch" name="${nome}" ${v ? "checked" : ""}><i aria-hidden="true"></i></label>`;
        const escolhe = (nome: string, rotulo: string, v: string, op: [string, string][]) =>
          `<label class="escolhe"><span>${rotulo}</span><select name="${nome}">${op.map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
        return `<section class="etiqueta"><header>${voltar}<h2>Ajustes</h2></header>
<h3>Som</h3>${faixa("musica", "Música", a.musica)}${faixa("efeitos", "Efeitos", a.efeitos)}
<h3>Controles</h3>${faixa("sensibilidade", "Velocidade da câmera", a.sensibilidade, 0.3, 2.5)}${liga("inverteY", "Inverter câmera na vertical", a.inverteY)}${liga("vibra", "Vibrar", a.vibra)}
<h3>Imagem</h3>${escolhe("qualidade", "Qualidade", a.qualidade, [["auto", "Automática"], ["alta", "Alta"], ["media", "Média"], ["baixa", "Baixa"]])}${escolhe("legenda", "Tamanho do texto", String(a.legenda), [["0", "Normal"], ["1", "Grande"], ["2", "Enorme"]])}${liga("menosMovimento", "Menos movimento de câmera", a.menosMovimento)}
${this.pilha.includes("pausa") ? "" : '<h3>Progresso</h3><button type="button" class="menu" data-ir="apagar">Apagar tudo e começar de novo</button>'}</section>`;
      }
      case "apagar":
        return `<section class="etiqueta"><header><h2>Apagar o progresso?</h2></header><p>Capítulos, retalhos e pipas voltam para o começo. Os ajustes ficam.</p>
<div class="lado-a-lado"><button type="button" class="menu" data-fazer="voltar" data-foco>Não apagar</button><button type="button" class="menu" data-fazer="recomecar">Apagar</button></div></section>`;
      case "pausa":
        return `<section class="etiqueta pausa"><header><h2>Pausa</h2></header>
<button type="button" class="menu principal" data-fazer="continuar" data-foco>Continuar</button>
<button type="button" class="menu" data-fazer="ponto">Voltar para o último lugar seguro</button>
<button type="button" class="menu" data-ir="caixa">Caixa de costura</button>
<button type="button" class="menu" data-ir="ajustes">Ajustes</button>
<button type="button" class="menu" data-fazer="sair">Sair para o título</button></section>`;
      case "creditos":
        return `<section class="etiqueta"><header>${voltar}<h2>Créditos</h2></header>${CREDITOS}</section>`;
      case "fim":
        return `<section class="fim"><div class="rolo"><h1>${TITULO}</h1>${CREDITOS}<p class="dedicatoria">Para todos os avós que viraram vento.</p></div><button type="button" class="menu" data-fazer="sair">Voltar ao título</button></section>`;
    }
  }

  private pintarPipas(): void {
    for (const c of this.telas.querySelectorAll("canvas")) {
      const id = c.dataset.desenho!;
      const g = c.getContext("2d")!;
      const losango = () => {
        g.beginPath();
        g.moveTo(80, 8);
        g.lineTo(152, 66);
        g.lineTo(80, 190);
        g.lineTo(8, 66);
        g.closePath();
      };
      losango();
      if (!id) {
        g.setLineDash([7, 6]);
        g.lineWidth = 2;
        g.strokeStyle = "#565049";
        g.stroke();
        continue;
      }
      g.save();
      g.clip();
      g.translate(-11, 8);
      g.scale(182 / 512, 182 / 512);
      pintarPipa(g, id);
      g.restore();
      losango();
      g.lineWidth = 3;
      g.strokeStyle = "#1d2430";
      g.stroke();
    }
  }

  private clicou(d: DOMStringMap): void {
    if (d.ir) {
      this.fazer.som("toque");
      this.abrir(d.ir as Tela);
    } else if (d.cap) {
      this.fazer.som("costura");
      this.fazer.capitulo(Number(d.cap));
    } else if (d.ret) {
      this.fazer.som("toque");
      const r = RETALHOS[d.ret];
      el(this.telas, ".lembranca").innerHTML = `<b>${r.nome}</b><br>${FALAS[r.fala].join("<br>")}`;
    } else if (d.pipa) {
      this.fazer.som("costura");
      this.fazer.escolherPipa(d.pipa);
      const b = this.telas.querySelectorAll<HTMLElement>("[data-pipa]");
      for (const x of b) {
        x.classList.toggle("usando", x.dataset.pipa === d.pipa);
        x.setAttribute("aria-pressed", String(x.dataset.pipa === d.pipa));
      }
      const p = PIPAS[d.pipa];
      el(this.telas, ".sobre-pipa").textContent = `${p.nome}: ${p.onde}`;
    } else {
      const f = this.fazer;
      const mapa: Record<string, () => void> = {
        jogar: () => f.jogar(),
        pausar: () => f.pausar(),
        continuar: () => f.continuar(),
        voltar: () => this.voltar(),
        ponto: () => f.voltarPonto(),
        sair: () => f.sair(),
        recomecar: () => f.recomecar(),
      };
      f.som("toque");
      mapa[d.fazer!]?.();
    }
  }

  private mudou(i: HTMLInputElement): void {
    const a = this.salvo.ajustes as unknown as Record<string, unknown>;
    if (!(i.name in a)) return;
    a[i.name] = i.type === "checkbox" ? i.checked : i.name === "qualidade" ? i.value : Number(i.value);
    this.tamanhoLegenda();
    this.fazer.ajustou();
  }

  private tamanhoLegenda(): void {
    this.hud.dataset.legenda = String(this.salvo.ajustes.legenda);
  }

  private andarFoco(d: number): void {
    const l = [...this.telas.querySelectorAll<HTMLElement>("button:not(:disabled),input,select")];
    const i = l.indexOf(document.activeElement as HTMLElement);
    l[(i + d + l.length) % l.length]?.focus();
  }

  /** Controle nos menus: direcional anda, A aceita, B volta. */
  controle(): void {
    if (!this.aberta) {
      this.controleAntes = "x";
      return;
    }
    let agora = "";
    for (const g of navigator.getGamepads?.() ?? []) {
      if (!g?.connected) continue;
      const y = g.axes[1] ?? 0;
      const x = g.axes[0] ?? 0;
      if (g.buttons[12]?.pressed || g.buttons[14]?.pressed || y < -0.6 || x < -0.6) agora = "-";
      else if (g.buttons[13]?.pressed || g.buttons[15]?.pressed || y > 0.6 || x > 0.6) agora = "+";
      else if (g.buttons[0]?.pressed) agora = "a";
      else if (g.buttons[1]?.pressed || g.buttons[9]?.pressed) agora = "b";
      break;
    }
    if (agora !== this.controleAntes) {
      this.controleAntes = agora;
      if (agora) this.porTeclas = true;
      if (agora === "+" || agora === "-") this.andarFoco(agora === "+" ? 1 : -1);
      if (agora === "a") (document.activeElement as HTMLElement | null)?.click();
      if (agora === "b") this.voltar();
    }
  }

  // ------------------------------------------------------------- carga

  /** 0 a 1 mostra a linha andando. null esconde. */
  carregando(k: number | null): void {
    this.carga.classList.toggle("pronta", k === null);
    if (k !== null) this.carga.style.setProperty("--k", String(k));
  }

  // --------------------------------------------------------------- jogo

  definirMeio(m: Meio): void {
    this.meio = m;
    this.hud.dataset.meio = m;
    if (this.dica) this.mostrarDica(this.dica);
  }

  limparJogo(): void {
    this.fala = null;
    this.fila = [];
    this.legenda.textContent = "";
    this.esconderDica();
    this.cartao.textContent = "";
    this.achado.textContent = "";
    this.cartaoTempo = this.achadoTempo = 0;
  }

  evento(e: Evento): void {
    switch (e.tipo) {
      case "fala":
        if (this.fala && this.fala.t < duracaoFala(this.fala.id) - 0.4) this.fila.push(e.id);
        else this.comecarFala(e.id);
        break;
      case "dica":
        this.mostrarDica(e.id);
        break;
      case "semDica":
        this.esconderDica();
        break;
      case "retalho":
        this.mostrarAchado(`Retalho: <b>${RETALHOS[e.id].nome}</b>`);
        if (e.oculto) this.evento({ tipo: "fala", id: RETALHOS[e.id].fala });
        break;
      case "pipaPerdida":
        this.mostrarAchado(`Pipa: <b>${PIPAS[e.id].nome}</b><br>${PIPAS[e.id].onde}`);
        break;
      default:
    }
  }

  cartaz(html: string, tempo: number): void {
    this.cartao.innerHTML = html;
    this.cartao.classList.add("mostra");
    this.cartaoTempo = tempo;
  }

  private mostrarAchado(html: string): void {
    this.achado.innerHTML = html;
    this.achado.classList.add("mostra");
    this.achadoTempo = 5;
  }

  private mostrarDica(d: Dica): void {
    this.dica = d;
    this.dicaEl.innerHTML = DICAS[d][this.meio].replace(/\{([^}]+)\}/g, (_, k: string) =>
      k in ICONES ? `<span class="tecla icone">${ICONES[k as keyof typeof ICONES]}</span>` : `<kbd class="tecla">${k}</kbd>`,
    );
    this.dicaEl.classList.add("mostra");
  }

  private esconderDica(): void {
    this.dica = null;
    this.dicaEl.classList.remove("mostra");
  }

  private comecarFala(id: IdFala): void {
    this.fala = { id, t: 0, linha: 0, proxima: 0 };
    this.legenda.innerHTML = FALAS[id].map((l) => `<span>${l}</span>`).join("");
  }

  /** Tempo do jogo: para junto com a pausa. */
  quadro(dt: number): void {
    const f = this.fala;
    if (f) {
      f.t += dt;
      const linhas: readonly string[] = FALAS[f.id];
      if (f.linha < linhas.length && f.t >= f.proxima) {
        this.legenda.children[f.linha]?.classList.add("mostra");
        f.proxima += tempoLinha(linhas[f.linha]);
        f.linha++;
      }
      const fim = duracaoFala(f.id) + 0.5;
      if (f.t > fim || (this.fila.length > 0 && f.t > fim - 0.9)) {
        this.fala = null;
        const q = this.fila.shift();
        if (q) this.comecarFala(q);
        else for (const s of this.legenda.children) s.classList.remove("mostra");
      }
    }
    if (this.cartaoTempo > 0 && (this.cartaoTempo -= dt) <= 0) this.cartao.classList.remove("mostra");
    if (this.achadoTempo > 0 && (this.achadoTempo -= dt) <= 0) this.achado.classList.remove("mostra");
  }
}

const CREDITOS = `
<h3>Jogo</h3><p>História, mundo, música e código feitos por Claude, da Anthropic, para quem pediu o melhor jogo possível.</p>
<h3>Voz do Vô Bento</h3><p>Uma frase, feita com ElevenLabs.</p>
<h3>Instrumentos</h3><p>Violão, flauta, violoncelo, harpa, contrabaixo, harmônio, violino e clarinete vêm do projeto tonejs-instruments (github.com/Makefully-Studios/tonejs-instruments), licença CC BY 3.0. As notas foram cortadas e convertidas.</p>
<h3>Ferramentas</h3><p>three.js, licença MIT. Letras Alegreya e Alegreya Sans, da Huerta Tipográfica, licença SIL OFL 1.1.</p>`;
