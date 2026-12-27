// Robô que joga Véspera pela interface de verdade, num navegador, e acusa o que um jogador notaria:
// erro no console, tela travada, botão coberto ou fora da tela, texto cortado, alvo de toque pequeno.
//
// node ferramentas/jogar.mjs [--partidas=1] [--tela=390x844] [--entrada=toque|teclado] [--dias=21]
//   [--dificuldade=historia|diplomata|vespera] [--dicas] [--texto=normal|grande|enorme] [--calma]
//   [--semente=1] [--fotos=pasta] [--arquivo=vespera.html]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch {
  console.error('Este robô precisa do Playwright (npm i -g playwright && npx playwright install chromium).');
  process.exit(1);
}

const opcoes = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v = true] = a.replace(/^--/, '').split('='); return [k, v]; }));
const [largura, altura] = String(opcoes.tela ?? '390x844').split('x').map(Number);
const teclado = opcoes.entrada === 'teclado';
const diasMax = Number(opcoes.dias ?? 21);
const partidas = Number(opcoes.partidas ?? 1);
const sementeBase = Number(opcoes.semente ?? 1);
const fotos = opcoes.fotos && resolve(String(opcoes.fotos));
if (fotos) await mkdir(fotos, { recursive: true });

function sorteador(s) {
  let a = s >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

let servidor = null;
let endereco;
if (opcoes.arquivo) endereco = pathToFileURL(resolve(String(opcoes.arquivo))).href;
else {
  const porta = 5400 + (process.pid % 500);
  servidor = spawn(process.execPath, [fileURLToPath(new URL('./servir.mjs', import.meta.url)), String(porta)], { stdio: 'ignore' });
  endereco = `http://127.0.0.1:${porta}/`;
  await new Promise((r) => setTimeout(r, 500));
}

const navegador = await chromium.launch();
const relatorio = [];
try { await Promise.all(Array.from({ length: partidas }, (_, i) => jogar(sementeBase + i))); } finally { await navegador.close(); servidor?.kill(); }

const falhas = relatorio.flatMap((r) => r.problemas.map((p) => `[semente ${r.semente}] ${p}`));
for (const r of relatorio) console.log(`semente ${r.semente}: ${r.passos} passos, até o dia ${r.dia}, final ${r.final ?? '(interrompida)'}, telas: ${[...r.telas].join(' ')}`);
if (falhas.length) { console.log(`\n${falhas.length} problema(s):\n- ${[...new Set(falhas)].join('\n- ')}`); process.exitCode = 1; } else console.log('Nenhum problema.');

async function jogar(semente) {
  const rnd = sorteador(semente * 7919);
  const escolher = (lista) => lista[Math.floor(rnd() * lista.length)];
  const r = { semente, passos: 0, dia: 0, final: null, telas: new Set(), problemas: [] };
  relatorio.push(r);
  const contexto = await navegador.newContext({ viewport: { width: largura, height: altura }, hasTouch: !teclado, locale: 'pt-BR' });
  const pagina = await contexto.newPage();
  pagina.setDefaultTimeout(4000);
  let onde = 'início';
  const anotar = (texto) => r.problemas.push(`${onde}: ${texto}`);
  pagina.on('console', (m) => { if (['error', 'warning'].includes(m.type())) anotar(`console: ${m.text()}`); });
  pagina.on('pageerror', (e) => anotar(`erro de código: ${e.message}\n${String(e.stack).split('\n').slice(1, 4).join('\n')}`));
  await pagina.addInitScript(({ s, ajustes }) => {
    localStorage.setItem('vespera.ajustes', localStorage.getItem('vespera.ajustes') ?? JSON.stringify(ajustes));
    // semente fixa, para poder repetir a mesma partida
    const original = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (v) => { if (v instanceof Uint32Array && v.length === 1) { v[0] = s; return v; } return original(v); };
  }, { s: semente, ajustes: { texto: opcoes.texto ?? 'normal', velocidade: opcoes.calma ? 'normal' : 'instantanea', menosMovimento: opcoes.calma ? null : true } });

  const alvo = (t) => pagina.locator(`[data-t="${t}"]:visible`).last();
  const existe = async (t) => (await pagina.locator(`[data-t="${t}"]:visible`).count()) > 0;
  const acionar = async (t) => {
    // Como uma pessoa: com uma dica da Íris aberta, primeiro fecha a dica.
    if (t !== 'dica-ok' && t !== 'sem-dicas-tutorial' && await existe('dica-ok')) { await acionar('dica-ok'); await pagina.waitForTimeout(150); }
    const el = alvo(t);
    if (teclado) { await el.focus(); await pagina.keyboard.press('Enter'); } else await el.tap();
  };
  const ler = () => pagina.evaluate(() => {
    const e = window.vespera.jogo;
    return { tela: window.vespera.tela, passo: window.vespera.passo, dia: e?.dia ?? 0, marca: e ? `${JSON.stringify({ ...e, tutorial: 0 })}` : 'titulo' };
  });
  const foto = async (nome) => { if (fotos) await pagina.screenshot({ path: `${fotos}/${semente}-${nome}.png` }); };

  async function conferir(nome) {
    const achados = await pagina.evaluate(() => {
      const saida = [];
      const L = innerWidth;
      const A = innerHeight;
      if (document.scrollingElement.scrollWidth > L + 1) saida.push(`rolagem horizontal da página (${document.scrollingElement.scrollWidth} > ${L})`);
      const nome = (el) => el.dataset?.t || el.getAttribute('aria-label') || el.textContent.trim().slice(0, 30) || el.className;
      const vivo = (el) => { const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05 && !el.closest('.sai,[inert],[hidden]'); };
      const camada = document.getElementById('camada').lastElementChild;
      const raiz = camada ?? document.body;
      for (const el of raiz.querySelectorAll('button, a[href], input, select')) {
        if (!vivo(el) || el.closest('.aviso, .dica') || el.classList.contains('so-leitor')) continue;
        const c = el.getBoundingClientRect();
        if (!c.width || !c.height) continue;
        // Dentro de uma faixa que rola de lado (a fila de navios), sair da tela é o esperado.
        const rola = (x) => { for (let p = x.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return true; return false; };
        if ((c.left < -1 || c.right > L + 1) && !rola(el)) saida.push(`“${nome(el)}” sai da tela na horizontal`);
        const rolavel = el.closest('.rola, .corpo');
        if (!rolavel && (c.top < -1 || c.bottom > A + 1)) saida.push(`“${nome(el)}” sai da tela na vertical`);
        if (el.tagName !== 'A' && el.type !== 'range' && (c.width < 43.5 || c.height < 43.5)) saida.push(`“${nome(el)}” tem alvo de ${Math.round(c.width)}×${Math.round(c.height)}`);
      }
      for (const el of raiz.querySelectorAll('h1, h2, h3, h4, p, span, strong, button, li, dd, dt, td, th')) {
        if (!vivo(el) || !el.textContent.trim() || el.classList.contains('so-leitor') || el.closest('.so-leitor, svg')) continue;
        const s = getComputedStyle(el);
        if (['hidden', 'clip'].includes(s.overflowX) && el.scrollWidth > el.clientWidth + 1 && s.textOverflow !== 'ellipsis') saida.push(`texto cortado: “${el.textContent.trim().slice(0, 50)}”`);
        if (s.textOverflow === 'ellipsis' && s.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1) saida.push(`texto com reticências: “${el.textContent.trim().slice(0, 50)}”`);
        if (el.childElementCount === 0) { const c = el.getBoundingClientRect(); if (c.width && (c.left < -2 || c.right > L + 2)) saida.push(`texto fora da tela: “${el.textContent.trim().slice(0, 50)}”`); }
      }
      if (/\b(undefined|NaN|\[object)|\{(nome|dia|navio|faltam)\}|\{[^{}|]{1,30}\|[^{}|]{1,30}\}/.test(raiz.innerText)) saida.push(`texto quebrado: “${raiz.innerText.match(/.{0,30}(undefined|NaN|\[object|\{[^}]*\}).{0,30}/)?.[0]}”`);
      return [...new Set(saida)];
    });
    achados.forEach((a) => anotar(`[${nome}] ${a}`));
  }

  const vistos = new Set();
  async function olhar(nome) {
    if (vistos.has(nome)) return;
    vistos.add(nome);
    r.telas.add(nome);
    await pagina.waitForTimeout(opcoes.calma ? 900 : 260);
    await conferir(nome);
    await foto(nome);
  }

  /** Espera o jogo andar; enquanto não anda, faz o que uma pessoa faria: tocar para seguir, fechar dica, confirmar. */
  async function ateMudar(marca) {
    for (let i = 0; i < 250; i++) {
      const agora = await ler();
      if (agora.marca !== marca && !(await pagina.locator('.fala-em-curso').count())) return true;
      if (await existe('dica-ok')) await acionar('dica-ok').catch(() => {});
      else if (await existe('confirmar-sim')) await acionar('confirmar-sim').catch(() => {});
      else if (i > 1) await pagina.keyboard.press('Space');
      await pagina.waitForTimeout(40);
    }
    return false;
  }

  const PESO = { liberar: 6, inspecionar: 3, barrar: 1.2, comprar: 1, multar: 3, apreender: 2, aceitar: 1 };
  const escolherAcao = (ops) => {
    const livres = ops.filter((o) => o.disponivel);
    let x = rnd() * livres.reduce((s, o) => s + (PESO[o.acao] ?? 1), 0);
    return livres.find((o) => (x -= PESO[o.acao] ?? 1) <= 0) ?? livres[0];
  };

  const TELAS = {
    async intro() { await acionar((await existe('pular-intro')) && r.passos % 2 ? 'pular-intro' : 'seguir'); },
    async manha() { await olhar('manha'); await acionar('seguir'); },
    async relatorio() { await olhar('relatorio'); await acionar('seguir'); },
    async evento(p) {
      await olhar(`evento-${p.momento}`);
      for (let i = 0; i < 60 && !(await pagina.locator('[data-t^="escolha-"]:visible').count()); i++) { await pagina.keyboard.press('Space'); await pagina.waitForTimeout(40); }
      await olhar(`escolhas-${p.classe}`);
      const livres = p.escolhas.filter((x) => x.disponivel);
      await acionar(`escolha-${escolher(livres).indice}`);
    },
    async navio(p) {
      await olhar(`navio-dia${p.navio.campos.length}`);
      if (p.navio.revelado) await olhar('navio-revelado');
      if (p.acusavel && rnd() < 0.12) {
        const campo = escolher(p.navio.campos);
        if (await existe(`campo-${campo}`)) { await acionar(`campo-${campo}`); await pagina.waitForTimeout(60); if (await existe('acusar-sim')) { await olhar('acusar'); await acionar('acusar-sim'); return; } }
      }
      if (p.fila.length && r.dia >= 4 && rnd() < 0.06 && await existe('fila-0')) {
        for (let i = 0; i < 3 && await existe('aviso'); i++) { await alvo('aviso').click().catch(() => {}); await pagina.waitForTimeout(200); }
        await acionar('fila-0');
        return;
      }
      await acionar(`acao-${escolherAcao(p.opcoes).acao}`);
    },
    async gabinete(p) {
      await olhar('gabinete');
      const abertos = Object.keys(p.liberado).filter((k) => p.liberado[k]);
      if (p.acoes > 0 && abertos.length && rnd() < 0.8) {
        const objeto = escolher(abertos);
        await acionar(`objeto-${objeto}`);
        await pagina.waitForTimeout(120);
        await olhar(`folha-${objeto}`);
        const prefixo = { telefone: 'ligar-', mapa: 'tarifa-', obras: 'obra-', armazem: 'armazem-', rua: 'rua-' }[objeto];
        const itens = pagina.locator(`.folha [data-t^="${prefixo}"]:visible:not([aria-disabled="true"]):not([disabled])`);
        const n = await itens.count();
        const antes = (await ler()).marca;
        if (n) {
          const item = itens.nth(Math.floor(rnd() * n));
          if (await existe('dica-ok')) { await acionar('dica-ok'); await pagina.waitForTimeout(150); }
          if (teclado) { await item.focus(); await pagina.keyboard.press('Enter'); } else await item.tap();
          await pagina.waitForTimeout(120);
          if (objeto === 'telefone') {
            const assuntos = pagina.locator('[data-t^="assunto-"]:visible:not([aria-disabled="true"])');
            const q = await assuntos.count();
            await olhar('telefone-assuntos');
            if (await existe('dica-ok')) { await acionar('dica-ok'); await pagina.waitForTimeout(150); }
            if (q) { await assuntos.nth(Math.floor(rnd() * q)).click(); await pagina.waitForTimeout(80); }
          }
          for (let i = 0; i < 20 && await pagina.locator('.fala-em-curso').count(); i++) { await pagina.keyboard.press('Space'); await pagina.waitForTimeout(50); }
        }
        for (let i = 0; i < 4 && await existe('fechar'); i++) { await acionar('fechar'); await pagina.waitForTimeout(220); }
        if ((await ler()).marca !== antes) return 'livre';
      }
      await acionar('dormir');
    },
    async conselho(p) {
      await olhar(`conselho-${p.final ? 'final' : 'comum'}`);
      if (p.projetos && !p.projeto) { await acionar(`projeto-${escolher(p.projetos.filter((x) => x.disponivel !== false)).id}`); return; }
      if (p.argumentos && !p.argumento) { await olhar('conselho-argumento'); await acionar(`argumento-${escolher(p.argumentos).id}`); return; }
      if (!p.final && !p.lado) { await acionar(rnd() < 0.5 ? 'lado-sim' : 'lado-nao'); return; }
      await olhar(`conselho-cartas-${p.final ? 'final' : 'comum'}`);
      const cartas = p.cartas.filter((c) => c.disponivel);
      const livres = p.delegados.filter((d) => !d.tocado);
      // Só pares em que a carta mexe com o delegado: os outros o jogo recusa, com razão.
      const pares = cartas.flatMap((c) => livres.filter((d) => d.move?.[c.id]).map((d) => [c, d]));
      if (p.jogadas > 0 && pares.length && rnd() < 0.9) {
        const [c, d] = escolher(pares);
        await acionar(`carta-${c.id}`);
        await pagina.waitForTimeout(60);
        await acionar(`delegado-${d.id}`);
        return;
      }
      await acionar('votar');
    },
  };

  try {
    await pagina.goto(endereco);
    await pagina.waitForFunction(() => window.vespera?.tela === 'titulo', null, { timeout: 8000 });
    await olhar('titulo');
    await acionar('nova');
    await pagina.waitForTimeout(250);
    await olhar('nova-partida');
    await acionar(`genero-${rnd() < 0.5 ? 'm' : 'f'}`);
    await acionar(`dificuldade-${opcoes.dificuldade ?? 'diplomata'}`);
    if (!opcoes.dicas) { if (teclado) { await pagina.locator('[data-t="sem-dicas"] input').focus(); await pagina.keyboard.press('Space'); } else await acionar('sem-dicas'); }
    await acionar('comecar');
    await pagina.waitForFunction(() => window.vespera.passo, null, { timeout: 6000 });

    for (r.passos = 0; r.passos < 1500; r.passos++) {
      const { tela, passo, dia, marca } = await ler();
      if (tela === 'titulo') break;
      r.dia = dia;
      onde = `dia ${dia}, ${passo.tipo}${passo.id ? ` ${passo.id}` : ''}${passo.navio ? ` ${passo.navio.nome}` : ''}`;
      if (passo.tipo === 'fim') {
        r.final = passo.id;
        await pagina.waitForTimeout(400);
        for (let i = 0; i < 40 && !(await existe('fim-titulo')); i++) { await pagina.keyboard.press('Space'); await pagina.waitForTimeout(80); }
        await olhar(`fim-${passo.id}`);
        await acionar('fim-titulo');
        await pagina.waitForFunction(() => window.vespera.tela === 'titulo', null, { timeout: 4000 });
        break;
      }
      if (dia > diasMax) break;
      if (opcoes.dicas) for (let i = 0; i < 8 && await existe('dica-ok'); i++) { await olhar('dica'); await acionar('dica-ok'); await pagina.waitForTimeout(80); }
      const livre = await TELAS[passo.tipo](passo);
      if (livre !== 'livre' && !(await ateMudar(marca))) {
        anotar('a tela travou: a ação foi feita e o jogo não andou');
        await foto('travou');
        break;
      }
    }
  } catch (erro) {
    anotar(`o robô não conseguiu seguir: ${erro.message.split('\n').slice(0, 6).join(' ')}`);
    const raio = await pagina.evaluate(() => {
      const b = [...document.querySelectorAll('[data-t="fechar"]')].pop(); if (!b) return 'sem botão fechar';
      const r = b.getBoundingClientRect(); const em = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const inertes = [...document.querySelectorAll('[inert]')].map((x) => x.id || x.className).join(', ');
      return `inertes: [${inertes}] · por cima do fechar: ${em?.outerHTML.slice(0, 120)}`;
    }).catch(() => '');
    if (raio) anotar(`raio-x: ${raio}`);
    await foto('parou').catch(() => {});
  } finally { await contexto.close(); }
}
