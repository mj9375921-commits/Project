// A apuração: um voto por vez, com uma pausa antes do que decide.
import { h, svg, limpar, movimentoReduzido } from '../base/dom.js';
import { botao } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { retrato } from '../../arte/retratos/index.js';
import { RESOLUCOES } from '../../content/conselho.js';
import { carimbo } from '../menus/comum.js';

const VOTO = { sim: 'Sim', nao: 'Não', neutro: 'Abstenção' };

/** Intercala os lados para o resultado ficar em aberto o maior tempo possível. */
export function ordemDramatica(votos) {
  const de = (v) => votos.filter((x) => x.voto === v);
  const [menor, maior] = [de('sim'), de('nao')].sort((a, b) => a.length - b.length);
  const abstencoes = de('neutro');
  const ordem = [];
  while (menor.length) ordem.push(maior.shift(), menor.shift());
  ordem.splice(Math.min(2, ordem.length), 0, ...abstencoes);
  return [...ordem, ...maior].filter(Boolean);
}

/** Índice do voto que torna o resultado irreversível. Empate rejeita. */
export function votoDecisivo(ordem) {
  let sim = 0;
  let nao = 0;
  for (let i = 0; i < ordem.length; i++) {
    if (ordem[i].voto === 'sim') sim += 1;
    if (ordem[i].voto === 'nao') nao += 1;
    const resta = ordem.length - i - 1;
    if (sim > nao + resta || nao >= sim + resta) return i;
  }
  return ordem.length - 1;
}

export function apurar(ctx, { p, r, nomes, el }) {
  const ordem = ordemDramatica(r.votos);
  const decisivo = votoDecisivo(ordem);
  const conta = { sim: 0, nao: 0, neutro: 0 };
  const quem = Object.fromEntries(p.delegados.map((d) => [d.id, d]));
  let i = -1;
  let relogio = 0;
  let pronto;
  let acabou = false;
  const fim = new Promise((ok) => { pronto = ok; });

  const numeros = Object.fromEntries(['sim', 'nao', 'neutro'].map((v) => [v, h('strong', {}, '0')]));
  const urna = (v, nome) => h('div', { classe: `vot-urna ${v}` }, svg(icone(`voto_${v}`), 'vot-icone'), numeros[v], h('span', {}, nome));
  const palco = h('div', { classe: 'vot-palco', 'aria-live': 'polite' });
  const fila = h('ol', { classe: 'vot-fila', 'aria-hidden': 'true' }, ordem.map((v) => h('li', { dados: { quem: v.delegado } }, svg(retrato(quem[v.delegado].retrato ?? v.delegado), 'vot-mini'))));
  const caixa = h('div', { classe: 'vot', role: 'dialog', 'aria-label': 'Votação', tabindex: '-1', aoClick: () => adiantar() },
    h('div', { classe: 'vot-urnas' }, urna('sim', 'Sim'), urna('nao', 'Não'), urna('neutro', 'Abstenções')), palco, fila);

  const calmo = movimentoReduzido();
  const depois = (ms, f) => { clearTimeout(relogio); relogio = setTimeout(f, calmo ? ms * 0.6 : ms); };

  function mostrarVoto() {
    const v = ordem[i];
    const d = quem[v.delegado];
    conta[v.voto] += 1;
    numeros[v.voto].textContent = String(conta[v.voto]);
    ctx.audio.sfx(v.voto === 'sim' ? 'voto_sim' : v.voto === 'nao' ? 'voto_nao' : 'papel');
    if (i === decisivo) ctx.vibrar(40);
    const li = fila.children[i];
    li.classList.add(v.voto);
    li.append(svg(icone(`voto_${v.voto}`), 'vot-marca'));
    limpar(palco, h('div', { classe: 'vot-quem' }, h('div', { classe: 'vot-foto' }, svg(retrato(d.retrato ?? d.id, v.voto === 'sim' ? 'feliz' : v.voto === 'nao' ? 'serio' : 'neutro'), 'cons-retrato')),
      h('div', {}, h('p', { classe: 'vot-nome' }, nomes[d.id] ?? d.pais), carimbo(VOTO[v.voto], { bate: true, classe: `vot-selo ${v.voto}` }), v.fala && h('p', { classe: 'vot-fala' }, v.fala))));
    depois(v.fala ? 1700 : 1000, proximo);
  }

  function proximo() {
    i += 1;
    if (i >= ordem.length) { resultado(); return; }
    if (i === decisivo) {
      const d = quem[ordem[i].delegado];
      ctx.audio.sfx('suspense');
      limpar(palco, h('div', { classe: 'vot-suspense' }, h('div', { classe: 'vot-foto' }, svg(retrato(d.retrato ?? d.id, 'serio'), 'cons-retrato')), h('p', {}, 'O voto que decide'), h('strong', {}, nomes[d.id] ?? d.pais)));
      depois(1900, mostrarVoto);
    } else mostrarVoto();
  }

  function resultado() {
    if (acabou) return;
    acabou = true;
    clearTimeout(relogio);
    ctx.audio.sfx('martelo');
    ctx.vibrar([30, 40, 60]);
    const lado = r.aprovado ? 'sim' : 'nao';
    const venceu = (p.lado ?? 'sim') === lado;
    const titulo = p.final ? p.projetos.find((x) => x.id === p.projeto)?.titulo : p.titulo;
    const resumo = p.final ? (r.aprovado ? 'O mundo assinou embaixo.' : 'O plenário virou as costas ao seu projeto.') : RESOLUCOES[p.id]?.[lado]?.resumo;
    limpar(palco, h('div', { classe: 'vot-final' }, h('p', { classe: 'vot-titulo' }, titulo), h('h2', {}, r.aprovado ? 'Aprovado' : 'Rejeitado'),
      h('p', { classe: 'vot-conta' }, `${conta.sim} a favor, ${conta.nao} contra`, conta.sim === conta.nao && '. Empate rejeita.'), resumo && h('p', {}, resumo), h('p', { classe: 'vot-lado' }, venceu ? 'O seu lado venceu.' : 'O seu lado perdeu.')),
    botao({ texto: 'Continuar', tipo: 'principal', t: 'seguir', aoTocar: () => { ctx.audio.sfx('confirma'); pronto(); } }));
    palco.querySelector('[data-t="seguir"]').focus({ preventScroll: true });
  }

  /** Um toque apressa, mas nunca pula o voto que decide sem mostrá-lo. */
  function adiantar() { if (!acabou && i >= 0) { clearTimeout(relogio); if (palco.querySelector('.vot-suspense')) mostrarVoto(); else proximo(); } }
  const teclas = (ev) => {
    if (acabou || document.getElementById('camada').childElementCount || ![' ', 'Enter'].includes(ev.key)) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    adiantar();
  };
  addEventListener('keydown', teclas, true);

  el.classList.add('votando');
  el.querySelector('.cons-corpo').inert = true;
  el.append(caixa);
  caixa.focus({ preventScroll: true });
  depois(700, proximo);

  return {
    fim,
    sair() { clearTimeout(relogio); removeEventListener('keydown', teclas, true); caixa.remove(); el.classList.remove('votando'); el.querySelector('.cons-corpo').inert = false; },
  };
}
