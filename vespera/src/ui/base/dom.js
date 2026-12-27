// Criação de elementos sem innerHTML: texto sempre entra como texto.
export function h(tag, props = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [chave, valor] of Object.entries(props ?? {})) {
    if (valor == null || valor === false) continue;
    if (chave === 'classe') el.className = valor;
    else if (chave === 'estilo') for (const [k, v] of Object.entries(valor)) k.startsWith('--') ? el.style.setProperty(k, v) : (el.style[k] = v);
    else if (chave === 'dados') for (const [k, v] of Object.entries(valor)) { if (v != null && v !== false) el.dataset[k] = v; }
    else if (chave.startsWith('ao') && typeof valor === 'function') el.addEventListener(chave.slice(2).toLowerCase(), valor);
    else el.setAttribute(chave, valor === true ? '' : valor);
  }
  junta(el, filhos);
  return el;
}

function junta(el, filhos) {
  for (const filho of filhos) {
    if (filho == null || filho === false) continue;
    if (Array.isArray(filho)) junta(el, filho);
    else el.append(filho instanceof Node ? filho : String(filho));
  }
}

// Só para desenhos do próprio jogo (src/arte), nunca para texto de quem joga.
export function svg(desenho, classe = 'ico') {
  const el = document.createElement('span');
  el.className = classe;
  el.innerHTML = desenho;
  return el;
}

export function limpar(el, ...filhos) {
  el.replaceChildren();
  junta(el, filhos);
  return el;
}

export const espera = (ms) => new Promise((r) => setTimeout(r, ms));

export function movimentoReduzido() {
  return document.documentElement.dataset.movimento === 'menos';
}
