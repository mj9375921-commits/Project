// Dois gráficos pequenos do histórico, na mesma escala de 0 a 100: a ilha e as potências.
import { h, svg, limpar } from '../base/dom.js';

const PAINEIS = [
  { titulo: 'A ilha e o mundo', series: [{ chave: 'povo', nome: 'Povo', cor: '#0e8a68', traco: '' }, { chave: 'tensao', nome: 'Tensão', cor: '#c4472b', traco: '7 4' }] },
  { titulo: 'Relações', series: [{ chave: 'tal', nome: 'Talássia', cor: '#0f76ad', traco: '' }, { chave: 'bor', nome: 'Boreal', cor: '#a3142a', traco: '7 4' }, { chave: 'mer', nome: 'Meridiana', cor: '#b98200', traco: '1.5 4.5' }] },
];
const ALTURA = 150;
const ENTRE = 19;

/** Afasta rótulos que cairiam um sobre o outro, sem sair do quadro. */
export function separar(alturas, minimo = ENTRE, maximo = ALTURA) {
  const ordem = alturas.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  ordem.forEach((x, k) => { if (k) x.y = Math.max(x.y, ordem[k - 1].y + minimo); });
  const sobra = (ordem.at(-1)?.y ?? 0) - maximo;
  if (sobra > 0) for (let k = ordem.length - 1; k >= 0; k--) ordem[k].y = Math.min(ordem[k].y, k === ordem.length - 1 ? maximo : ordem[k + 1].y - minimo);
  const saida = [];
  ordem.forEach((x) => { saida[x.i] = x.y; });
  return saida;
}

const amostra = (s) => svg(`<svg viewBox="0 0 26 8" aria-hidden="true"><path d="M2 4H24" fill="none" stroke="${s.cor}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${s.traco}"/></svg>`, 'gra-amostra');

function painel({ titulo, series }, dados) {
  const n = dados.length - 1;
  const x = (i) => (n ? (i / n) * 100 : 0);
  const y = (v) => ALTURA - (Math.max(0, Math.min(100, v)) / 100) * ALTURA;
  const linha = (s) => dados.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)} ${y(d[s.chave]).toFixed(1)}`).join('');
  const grade = [0, 50, 100].map((v) => `<path d="M0 ${y(v)}H100" stroke="#e4cdb4" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('');
  const desenho = svg(`<svg viewBox="0 0 100 ${ALTURA}" preserveAspectRatio="none" aria-hidden="true">${grade}${series.map((s) => `<path d="${linha(s)}" fill="none" stroke="${s.cor}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${s.traco}" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`, 'gra-desenho');

  const ultimo = dados.at(-1);
  const alvo = series.map((s) => y(ultimo[s.chave]));
  const lugar = separar(alvo);
  const guias = svg(`<svg viewBox="0 0 14 ${ALTURA}" preserveAspectRatio="none" aria-hidden="true">${series.map((s, i) => `<path d="M0 ${alvo[i]}L14 ${lugar[i]}" stroke="#6a4c68" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`, 'gra-guias');
  const nomes = h('div', { classe: 'gra-nomes' }, series.map((s, i) => h('span', { estilo: { top: `${lugar[i]}px` } }, amostra(s), s.nome, h('strong', {}, String(Math.round(ultimo[s.chave]))))));

  const mira = h('span', { classe: 'gra-mira', hidden: true });
  const balao = h('span', { classe: 'gra-balao', hidden: true });
  let atual = n;
  function mostrar(i) {
    atual = Math.max(0, Math.min(n, i));
    const d = dados[atual];
    mira.hidden = balao.hidden = false;
    mira.style.left = `${x(atual)}%`;
    balao.style.left = `${x(atual)}%`;
    balao.style.transform = `translateX(${-x(atual)}%)`;
    limpar(balao, h('strong', {}, d.dia ? `Dia ${d.dia}` : 'Início'), series.map((s) => h('span', {}, amostra(s), `${s.nome} ${Math.round(d[s.chave])}`)));
  }
  const esconder = () => { mira.hidden = balao.hidden = true; };
  const quadro = h('div', {
    classe: 'gra-quadro', tabindex: '0', role: 'img',
    'aria-label': `${titulo}, do dia ${dados[0].dia} ao ${ultimo.dia}. ${series.map((s) => `${s.nome}: de ${Math.round(dados[0][s.chave])} para ${Math.round(ultimo[s.chave])}`).join('. ')}.`,
    aoPointermove: (ev) => { const c = quadro.getBoundingClientRect(); mostrar(Math.round(((ev.clientX - c.left) / c.width) * n)); },
    aoPointerdown: (ev) => { const c = quadro.getBoundingClientRect(); mostrar(Math.round(((ev.clientX - c.left) / c.width) * n)); },
    aoPointerleave: esconder, aoFocus: () => mostrar(atual), aoBlur: esconder,
    aoKeydown: (ev) => { const passo = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (passo) { ev.preventDefault(); mostrar(atual + passo); } },
  }, desenho, mira, balao);
  return h('figure', { classe: 'gra' }, h('figcaption', {}, titulo), h('div', { classe: 'gra-corpo' }, h('div', { classe: 'gra-escala', 'aria-hidden': 'true' }, [100, 50, 0].map((v) => h('span', {}, String(v)))), quadro, guias, nomes),
    h('div', { classe: 'gra-dias', 'aria-hidden': 'true' }, h('span', {}, dados[0].dia ? `dia ${dados[0].dia}` : 'início'), h('span', {}, `dia ${ultimo.dia}`)));
}

export function graficoDaPartida(historico) {
  if (historico.length < 2) return null;
  const series = PAINEIS.flatMap((p) => p.series);
  return h('div', { classe: 'gra-tudo' }, PAINEIS.map((p) => painel(p, historico)),
    h('details', { classe: 'gra-tabela' }, h('summary', {}, 'Ver os números'),
      h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Dia'), series.map((s) => h('th', { scope: 'col' }, s.nome)))),
        h('tbody', {}, historico.map((d) => h('tr', {}, h('th', { scope: 'row' }, String(d.dia)), series.map((s) => h('td', {}, String(Math.round(d[s.chave])))))))) ));
}
