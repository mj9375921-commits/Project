import { h, svg, limpar, movimentoReduzido } from './dom.js';
import { icone } from '../../arte/icones.js';

/**
 * Botão padrão. `desativado` mantém o botão focável e explica o motivo ao toque.
 * tipo: '' | 'principal' | 'noite' | 'fantasma' | 'liberar' | 'barrar' | 'inspecionar' | 'comprar' | 'multar' | 'apreender'
 */
export function botao({ texto, icone: nome, tipo = '', detalhe, aoTocar, desativado = false, motivo = '', atalho, t, tut, largo = false, rotuloLeitor }) {
  const el = h('button', {
    type: 'button',
    classe: `botao ${tipo} ${largo ? 'largo' : ''}`.trim(),
    'aria-disabled': desativado ? 'true' : null,
    'aria-label': rotuloLeitor,
    dados: { t, tut },
    aoClick(ev) {
      if (el.getAttribute('aria-disabled') === 'true') { if (motivo) dica(el, motivo); return; }
      aoTocar?.(ev);
    },
  },
  nome && svg(icone(nome)),
  h('span', { classe: 'rotulo' }, h('span', {}, texto), detalhe && h('span', { classe: 'detalhe' }, detalhe)),
  atalho && h('kbd', { classe: 'atalho', 'aria-hidden': 'true' }, atalho));
  return el;
}

export function botaoIcone({ icone: nome, rotulo, aoTocar, t, tut, classe = '' }) {
  return h('button', { type: 'button', classe: `botao-icone ${classe}`.trim(), 'aria-label': rotulo, title: rotulo, dados: { t, tut }, aoClick: aoTocar }, svg(icone(nome), 'ico-cheio'));
}

/** Barra de 0 a 100 com valor animado. Devolve o elemento com `.valor(n)`. */
export function barra({ rotulo, icone: desenho, valor = 0, cor }) {
  const nivel = h('span', { classe: 'nivel', estilo: { '--cor': cor } });
  const el = h('div', { classe: 'barra', role: 'meter', 'aria-label': rotulo, 'aria-valuemin': 0, 'aria-valuemax': 100 }, desenho && svg(desenho), h('span', { classe: 'trilho' }, nivel));
  el.valor = (n) => {
    const v = Math.max(0, Math.min(100, n));
    el.setAttribute('aria-valuenow', Math.round(v));
    nivel.style.transform = `scaleX(${v / 100})`;
  };
  el.valor(valor);
  return el;
}

/** Número que corre até o novo valor. */
export function contador(inicial, formatar = (n) => String(Math.round(n))) {
  const el = h('span', { classe: 't-dado' }, formatar(inicial));
  let atual = inicial;
  let quadro = 0;
  el.valor = (alvo) => {
    cancelAnimationFrame(quadro);
    if (movimentoReduzido() || document.hidden) { atual = alvo; el.textContent = formatar(alvo); return; }
    const de = atual;
    const t0 = performance.now();
    const passo = (agora) => {
      const p = Math.min(1, (agora - t0) / 450);
      atual = de + (alvo - de) * (1 - (1 - p) ** 3);
      el.textContent = formatar(p === 1 ? alvo : atual);
      if (p < 1) quadro = requestAnimationFrame(passo); else atual = alvo;
    };
    quadro = requestAnimationFrame(passo);
  };
  return el;
}

const FOCAVEIS = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** Painel sobreposto (celular: sobe de baixo; computador: janela). Devolve { el, corpo, fechar }. */
export function folha({ titulo, conteudo, rodape, aoFechar, escura = false, larga = false, fechavel = true, t, classe = '' }) {
  const antes = document.activeElement;
  const id = `folha-${Math.floor(performance.now())}-${document.querySelectorAll('.folha').length}`;
  const corpo = h('div', { classe: 'corpo rola' }, conteudo);
  const janela = h('section', { classe: `folha ${escura ? 'escura' : ''} ${larga ? 'larga' : ''} ${classe}`, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id, tabindex: '-1', dados: { t } },
    h('header', {}, h('h2', { id }, titulo), fechavel && botaoIcone({ icone: 'fechar', rotulo: 'Fechar', t: 'fechar', aoTocar: () => fechar() })),
    corpo,
    rodape && h('footer', {}, rodape));
  const cortina = h('div', { classe: 'cortina', aoClick: (ev) => { if (fechavel && ev.target === cortina) fechar(); } }, janela);

  const teclas = (ev) => {
    if (cortina !== document.getElementById('camada').lastElementChild) return;
    if (ev.key === 'Escape' && fechavel) { ev.stopImmediatePropagation(); fechar(); return; }
    if (ev.key !== 'Tab') return;
    const itens = [...janela.querySelectorAll(FOCAVEIS)].filter((x) => x.offsetParent !== null);
    if (!itens.length) { ev.preventDefault(); return; }
    const primeiro = itens[0];
    const ultimo = itens.at(-1);
    if (ev.shiftKey && (document.activeElement === primeiro || document.activeElement === janela)) { ev.preventDefault(); ultimo.focus(); }
    else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primeiro.focus(); }
  };

  let aberta = true;
  function fechar() {
    if (!aberta) return;
    aberta = false;
    removeEventListener('keydown', teclas, true);
    cortina.classList.add('sai');
    setTimeout(() => cortina.remove(), 150);
    if (antes?.isConnected) antes.focus({ preventScroll: true });
    aoFechar?.();
  }

  addEventListener('keydown', teclas, true);
  document.getElementById('camada').append(cortina);
  janela.focus({ preventScroll: true });
  return { el: janela, corpo, fechar, trocar: (...novo) => limpar(corpo, ...novo) };
}

/** Pergunta com duas saídas. Resolve true ou false. */
export function confirmar({ titulo, texto, sim = 'Sim', nao = 'Cancelar', perigo = false }) {
  return new Promise((resolve) => {
    let resposta = false;
    const f = folha({
      titulo,
      conteudo: h('p', {}, texto),
      aoFechar: () => resolve(resposta),
      t: 'confirmar',
      rodape: [
        botao({ texto: nao, tipo: 'noite', t: 'confirmar-nao', aoTocar: () => f.fechar() }),
        botao({ texto: sim, tipo: perigo ? 'barrar' : 'principal', t: 'confirmar-sim', aoTocar: () => { resposta = true; f.fechar(); } }),
      ],
    });
  });
}

/** Balão curto preso a um elemento. Some ao próximo toque ou em alguns segundos. */
export function dica(alvo, texto) {
  document.querySelector('.dica')?.remove();
  const el = h('div', { classe: 'dica papel', role: 'tooltip' }, texto);
  document.body.append(el);
  const r = alvo.getBoundingClientRect();
  const c = el.getBoundingClientRect();
  const x = Math.max(8, Math.min(innerWidth - c.width - 8, r.left + r.width / 2 - c.width / 2));
  const acima = r.top - c.height - 10;
  el.style.left = `${x}px`;
  el.style.top = `${acima > 8 ? acima : Math.min(innerHeight - c.height - 8, r.bottom + 10)}px`;
  const some = () => { el.remove(); removeEventListener('pointerdown', some, true); removeEventListener('keydown', some, true); clearTimeout(relogio); };
  const relogio = setTimeout(some, 5000);
  setTimeout(() => { addEventListener('pointerdown', some, true); addEventListener('keydown', some, true); }, 0);
}

const ICONE_AVISO = { infracao: 'alerta', bom: 'certo', ruim: 'errado', info: 'ajuda', premio: 'conquista' };

/** Tira de telegrama. Fica o tempo de ler e some; toque dispensa. */
export function aviso({ tipo = 'info', titulo, texto = '', icone: nome }) {
  const caixa = document.getElementById('avisos');
  // No máximo dois na tela (um só em tela baixa ou letra grande). Um prêmio nunca empurra uma infração para fora.
  const letra = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const limite = innerHeight < 720 || letra > 18 ? 1 : 2;
  const vivos = [...caixa.children].filter((x) => !x.classList.contains('sai'));
  while (vivos.length >= limite) { const x = vivos.find((v) => v.classList.contains('premio')) ?? vivos[0]; x.remove(); vivos.splice(vivos.indexOf(x), 1); }
  let relogio = 0;
  const some = () => { clearTimeout(relogio); el.classList.add('sai'); setTimeout(() => el.remove(), 170); };
  const el = h('button', { type: 'button', classe: `aviso papel ${tipo}`, dados: { t: 'aviso' }, aoClick: some },
    svg(icone(nome ?? ICONE_AVISO[tipo] ?? 'ajuda')), h('strong', {}, titulo), texto && h('span', {}, texto));
  caixa.append(el);
  relogio = setTimeout(some, tipo === 'premio' ? 2400 : 2200 + (titulo.length + texto.length) * 38);
  return some;
}

const FORMATO = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
export const numero = (n) => FORMATO.format(Math.round(n));
export const comSinal = (n) => (n > 0 ? `+${numero(n)}` : n < 0 ? `−${numero(-n)}` : '0');

/** Valor em florins com o ícone da moeda. */
export function florins(n, { sinal = false } = {}) {
  return h('span', { classe: 'florins' }, svg(icone('florim')), h('span', { classe: 'so-leitor' }, 'florins '), sinal ? comSinal(n) : numero(n));
}
