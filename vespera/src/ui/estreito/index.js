// A tela do Estreito: navio, ficha, decisão. É aqui que a pessoa passa a maior parte da partida.
import { h, svg, limpar } from '../base/dom.js';
import { botao, botaoIcone, dica } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { retrato } from '../../arte/retratos/index.js';
import { miniaturaNavio } from '../../arte/cena/index.js';
import { ordensDoDia } from '../../engine/index.js';
import { NOME_FAC, clipe, plural } from '../menus/comum.js';
import { mostrarFalas } from '../dialogo.js';
import { criarFicha, nomeDoTipo } from './ficha.js';
import { criarRitmo } from './ritmo.js';

// Lugar fixo de cada ação, para a mão decorar: ferramentas em cima, veredictos embaixo (barrar à esquerda, liberar à direita).
const LUGAR = { inspecionar: 1, multar: 1, comprar: 2, apreender: 2, barrar: 3, liberar: 4 };
const CARIMBO = { liberar: 'LIBERADO', barrar: 'BARRADO', comprar: 'COMPRADO', multar: 'MULTADO', apreender: 'APREENDIDO' };
const CARIMBO_DO_ROTULO = { Acolher: 'ACOLHIDOS', 'Deter os espiões': 'DETIDOS' };
const SAIDA = {
  passa: { x: '115%', y: '-6%', giro: 9 }, multa: { x: '115%', y: '-6%', giro: 9 }, volta: { x: '-115%', y: '-6%', giro: -9 },
  compra: { x: '0%', y: '110%', giro: -3 }, apreende: { x: '0%', y: '110%', giro: 3 },
};
const SOM = {
  passa: ['carimbo', 'corrente_desce', 'moedas'], multa: ['carimbo', 'corrente_desce', 'moedas'], volta: ['carimbo_barrar', 'corrente_sobe'],
  compra: ['carimbo', 'moedas'], apreende: ['carimbo_barrar', 'apito'],
};
const PERGUNTA = {
  registro: 'O registro não bate com a bandeira?', calado: 'O casco está fundo demais para essa carga?', carga: 'Esse país não vende essa carga?',
  valor: 'O valor está baixo demais?', transponder: 'Navegando com o transponder desligado?', tripulacao: 'É gente demais para esse navio?',
};
const DIA_DO_MAPA = 3;
const GUARDA = 300;    // depois que a ficha entra, quanto tempo ela ainda ignora o toque que era da anterior
const PULAVEL = 280;   // o carimbo sempre termina de bater antes de o toque encurtar o resto

export function montar(ctx, inicial) {
  let p = inicial;
  let livre = false;
  let livreDesde = 0;
  let pulavelDesde = Infinity;
  let engolirSolta = false;
  let ficha = null;
  let balao = null;
  let avisouHoras = 0;
  let falaDaChegada = null;
  const ritmo = criarRitmo();
  const som = (nome, opcoes) => ctx.audio.sfx(nome, opcoes);

  // ---- peças fixas
  const fila = h('div', { classe: 'fila', role: 'group', dados: { tut: 'fila' } });
  const mapa = botaoIcone({ icone: 'mapa', rotulo: 'Mapa', tut: 'mapa', aoTocar: () => ctx.abrirMenu('mapa') });
  const regras = botaoIcone({ icone: 'regras', rotulo: 'Ordens do dia', tut: 'regras', classe: 'abre-ordens', aoTocar: () => ctx.abrirMenu('regras') });
  const faixa = h('div', { classe: 'faixa' }, fila, h('div', { classe: 'faixa-botoes' }, regras, mapa));
  const vista = h('div', { classe: 'vista', 'aria-hidden': 'true' });
  const fala = h('p', { classe: 'capitao-fala' });
  const nomeCapitao = h('strong', {});
  const foto = h('div', { classe: 'capitao-foto', 'aria-hidden': 'true' });
  const capitao = h('div', { classe: 'capitao' }, h('div', { classe: 'capitao-balao', role: 'status' }, nomeCapitao, fala), h('div', { classe: 'capitao-retrato' }, foto, clipe()));
  const mesa = h('div', { classe: 'mesa' });
  const acoes = h('div', { classe: 'acoes', role: 'group', 'aria-label': 'Decisão' });
  const ordens = h('aside', { classe: 'ordens papel amarela', 'aria-label': 'Ordens do dia', dados: { tut: 'regras' } });
  const anuncio = h('p', { classe: 'so-leitor', 'aria-live': 'polite' });
  const el = h('section', { classe: 'estreito', 'aria-label': 'O Estreito' }, ordens, faixa, vista, capitao, mesa, acoes, anuncio);

  // ---- desenho
  function falar(texto, humor = 'neutro') {
    limpar(foto, svg(retrato(p.navio.capitao.retrato, humor), 'retrato'));
    nomeCapitao.textContent = p.navio.capitao.nome;
    fala.textContent = /^[“"(]/.test(texto) ? texto : `“${texto}”`;
  }

  function porFicha() {
    ficha?.remove();
    ficha = criarFicha(p, perguntar);
    mesa.append(ficha);
  }

  function porAcoes() {
    const lista = [...p.opcoes].sort((a, b) => (LUGAR[a.acao] ?? 2) - (LUGAR[b.acao] ?? 2));
    acoes.dataset.quantas = lista.length;
    limpar(acoes, lista.map((o) => {
      const b = botao({
        texto: o.rotulo, icone: o.acao, tipo: o.acao, detalhe: o.disponivel ? o.detalhe : o.motivo, atalho: LUGAR[o.acao], t: `acao-${o.acao}`, tut: o.acao,
        desativado: !o.disponivel, motivo: o.motivo, aoTocar: () => decidir(o),
      });
      if (o.rotulo === 'Acolher') b.querySelector('.ico').replaceWith(svg(icone('favor')));
      return b;
    }));
  }

  function porFila() {
    const itens = p.fila.map((n, i) => {
      const b = h('button', {
        type: 'button', classe: `fila-navio ${n.sussurro ? 'sussurro' : ''}`, dados: { fac: n.bandeira, t: `fila-${i}` },
        'aria-label': `${i + 1}º da fila: ${nomeDoTipo(n.tipo).toLowerCase()}, bandeira ${NOME_FAC[n.bandeira]}${n.sussurro ? ', o cais diz que mente' : ''}${p.podeChamar ? '. Chamar agora' : ''}`,
        aoClick: () => (p.podeChamar ? chamar(i) : dica(b, `${nomeDoTipo(n.tipo)}, bandeira ${NOME_FAC[n.bandeira]}. A partir do dia 4 você poderá chamar um navio fora da vez.`)),
      }, svg(miniaturaNavio(n.tipo, n.bandeira), 'fila-desenho'), n.sussurro && svg(icone('alerta'), 'ico fila-marca'));
      return b;
    });
    fila.setAttribute('aria-label', `Fila: ${plural(p.restantes, 'navio', 'navios')}`);
    limpar(fila, itens.length ? itens : h('span', { classe: 'fila-vazia' }, 'Este é o último da fila'));
    fila.scrollLeft = 0;
  }

  function porOrdens() {
    mapa.hidden = ctx.jogo.dia < DIA_DO_MAPA;
    const lista = [...ordensDoDia(ctx.jogo)].sort((a, b) => Number(b.nova) - Number(a.nova));
    limpar(ordens, clipe(), h('h2', {}, 'Ordens do dia'), h('ul', { classe: 'rola' }, lista.map((o) => h('li', { classe: o.nova ? 'nova' : '' }, h('strong', {}, o.titulo, o.nova && h('em', {}, 'Nova')), h('span', {}, o.texto)))));
  }

  // A cena mostra o navio no que sobra entre a barra, o papel e as colunas.
  let quadro = 0;
  function enquadrar() {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => {
      const r = vista.getBoundingClientRect();
      if (r.height) ctx.cena.enquadrar({ topo: Math.round(r.top), direita: Math.round(innerWidth - r.right), baixo: Math.round(innerHeight - r.bottom), esquerda: Math.round(r.left) });
    });
  }
  const olheiro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { enquadrar(); fecharPergunta(); }) : null;
  olheiro?.observe(vista);

  // ---- ritmo da mão
  function destravar() {
    livre = true;
    livreDesde = performance.now() + GUARDA;
    el.classList.remove('fala-em-curso');
  }
  function travar() {
    livre = false;
    pulavelDesde = performance.now() + PULAVEL;
    ritmo.comecar();
    el.classList.add('fala-em-curso');
    fecharPergunta();
  }
  const aceita = () => livre && performance.now() >= livreDesde;
  function pular() {
    if (livre || performance.now() < pulavelDesde) return;
    ritmo.pular();
    ctx.cena.pular();
  }

  // ---- chegada
  async function receber() {
    porFicha();
    porAcoes();
    porFila();
    const primeira = falaDaChegada ?? { humor: 'neutro', texto: p.navio.fala };
    falaDaChegada = null;
    falar(primeira.texto, primeira.humor);
    ctx.cena.fila(p.fila);
    ctx.cena.chegar(p.navio);
    ritmo.comecar();
    som('papel');
    if (p.navio.bandeira !== 'ves') som(`buzina_${p.navio.bandeira}`, { volume: 0.5 });
    ritmo.animar(ficha, [{ transform: 'translateY(46px) rotate(-1.6deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    ritmo.animar(capitao, [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, delay: 90, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (!document.getElementById('camada').childElementCount && document.activeElement !== ficha) ficha.focus({ preventScroll: true });
    destravar();
    avisarHoras();
    // Junto com a ficha: se a dica viesse depois, roubaria o toque de quem já ia decidir.
    if (livre) ctx.tutorial.gatilho(temCulpa() ? 'revelado' : 'navio_chegou', p);
  }

  const temCulpa = () => p.navio.revelado && p.opcoes.some((o) => o.acao === 'multar');

  function avisarHoras() {
    if (p.horas > 2 || !p.restantes || avisouHoras === ctx.jogo.dia) return;
    avisouHoras = ctx.jogo.dia;
    som('alerta', { volume: 0.5 });
    ctx.avisar({ tipo: 'info', titulo: p.horas === 1 ? 'Resta 1 hora de luz' : `Restam ${p.horas} horas de luz`, texto: 'Quem ainda estiver na fila ao pôr do sol vai embora ofendido.' });
  }

  // ---- decisão
  const vozDoCapitao = (r) => r.falas.filter((f) => f.quem === 'capitao');

  /** Reação do capitão no balão; cena com outras pessoas, ou conversa mais longa, vai para o diálogo. */
  async function ouvir(r) {
    const outras = r.falas.some((f) => f.quem !== 'capitao');
    const dele = vozDoCapitao(r);
    if (!outras && dele.length) {
      falar(dele.map((f) => f.texto).join(' '), dele.at(-1).humor);
      ritmo.animar(capitao, [{ transform: 'scale(.96)' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 220 });
      return;
    }
    if (outras) await ritmo.junto(mostrarFalas(ctx, r.falas, { lugar: 'mar', navio: p.navio }));
  }

  function carimbar(texto, cor) {
    const marca = h('div', { classe: 'carimbo-grande', 'aria-hidden': 'true', estilo: { '--cor': `var(--${cor})` } }, h('span', {}, texto), h('small', {}, `Torre da Corrente, dia ${ctx.jogo.dia}`));
    const raios = h('div', { classe: 'carimbo-raios', 'aria-hidden': 'true', estilo: { '--cor': `var(--${cor})` } });
    ficha.append(raios, marca);
    ritmo.animar(marca, [
      { transform: 'translate(-50%,-50%) scale(2.1) rotate(-3deg)', opacity: .2, easing: 'cubic-bezier(.6,0,1,.6)' },
      { transform: 'translate(-50%,-50%) scale(.93) rotate(-10deg)', opacity: 1, offset: .27 },
      { transform: 'translate(-50%,-50%) scale(1.05) rotate(-9deg)', opacity: 1, offset: .62 },
      { transform: 'translate(-50%,-50%) scale(1) rotate(-9deg)', opacity: 1 }], { duration: 260 });
    ritmo.animar(raios, [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(.85)', opacity: .8, offset: .3 }, { transform: 'translate(-50%,-50%) scale(1.25)', opacity: 0 }], { duration: 380, delay: 50, fill: 'both' });
    ritmo.animar(ficha, [{ transform: 'none' }, { transform: 'translateY(5px) rotate(.7deg)', offset: .3 }, { transform: 'translateY(-2px) rotate(-.3deg)', offset: .65 }, { transform: 'none' }], { duration: 280, delay: 60 });
  }

  function contar(o, r) {
    const partes = r.deltas.filter((d) => ['tesouro', 'povo', 'tensao'].includes(d.chave)).map((d) => `${{ tesouro: 'Tesouro', povo: 'Povo', tensao: 'Tensão' }[d.chave]}: ${Math.round(d.para)}.`);
    anuncio.textContent = `${p.navio.nome}: ${o.rotulo}. ${partes.join(' ')}`;
  }

  async function decidir(o) {
    if (!aceita()) return;
    ctx.hud.partirDe?.(ficha);
    const r = ctx.agir({ tipo: 'navio', acao: o.acao });
    if (!r.ok) return;
    travar();
    contar(o, r);
    if (o.acao === 'inspecionar') await inspecionar(r); else await despachar(o, r);
    ctx.avancar();
  }

  async function despachar(o, r) {
    const tipo = r.animacao;
    carimbar(CARIMBO_DO_ROTULO[o.rotulo] ?? CARIMBO[o.acao] ?? 'VISTO', o.acao);
    ctx.vibrar(tipo === 'volta' ? [28, 30, 18] : 28);
    const [bate, corrente, moeda] = SOM[tipo] ?? ['carimbo'];
    som(bate);
    const andar = ctx.cena.animar(tipo);
    await ritmo.esperar(170);
    if (corrente) som(corrente, { volume: 0.7 });
    if (moeda && r.deltas.some((d) => d.chave === 'tesouro' && d.para > d.de)) som(moeda, { volume: 0.7 });
    await ouvir(r);
    await ritmo.esperar(560);
    const { x, y, giro } = SAIDA[tipo] ?? SAIDA.passa;
    ritmo.animar(ficha, [{ transform: 'none', opacity: 1 }, { transform: `translate(${x}, ${y}) rotate(${giro}deg)`, opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' });
    await ritmo.junto(Promise.race([andar, ritmo.esperar(620)]));
    await ritmo.esperar(260);
    await ritmo.junto(ctx.tutorial.gatilho('apos_decisao', p));
  }

  async function inspecionar(r) {
    const facho = h('div', { classe: 'varredura', 'aria-hidden': 'true' }, h('i'));
    ficha.append(facho);
    som('inspecao');
    ctx.vibrar(12);
    ctx.cena.animar('inspeciona');
    ritmo.animar(facho.firstChild, [{ transform: 'translateX(-60%)', opacity: 1 }, { transform: 'translateX(160%)', opacity: 1 }], { duration: 620, easing: 'ease-in-out', fill: 'both' });
    await ritmo.esperar(560);
    await revelar(r);
  }

  /** O laudo surge no próprio papel. O navio continua ali: só as ações vão mudar. */
  async function revelar(r) {
    p = { ...p, navio: r.navio, acusavel: false };
    porFicha();
    const grave = r.navio.achados.some((a) => a.grave);
    som(grave ? 'descoberta' : 'sucesso', { volume: 0.8 });
    const nota = ficha.querySelector('.laudo');
    ritmo.animar(nota, [{ transform: 'translateY(-10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
    ritmo.animar(nota.querySelector('.laudo-selo'), [{ transform: 'scale(2) rotate(-4deg)', opacity: 0 }, { transform: 'scale(.94) rotate(-4deg)', opacity: 1, offset: .6 }, { transform: 'rotate(-4deg)', opacity: 1 }], { duration: 240, delay: 160, fill: 'backwards' });
    anuncio.textContent = `Laudo: ${r.navio.achados.map((a) => a.texto).join(' ')}`;
    await ouvir(r);
    await ritmo.esperar(320);
  }

  function chamar(indice) {
    if (!aceita()) return;
    const r = ctx.agir({ tipo: 'chamar', indice });
    if (!r.ok) return;
    travar();
    falaDaChegada = vozDoCapitao(r)[0] ?? null;
    som('radio_abre');
    ritmo.animar(ficha, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-60%) rotate(-5deg)', opacity: 0 }], { duration: 160, fill: 'forwards' });
    ritmo.esperar(170).then(() => ctx.avancar());
  }

  // ---- acusação
  function fecharPergunta(devolver) {
    if (!balao) return;
    balao.el.remove();
    balao.alvo.classList.remove('em-questao');
    if (devolver) balao.alvo.focus({ preventScroll: true });
    balao = null;
  }

  function perguntar(campo, alvo) {
    if (!aceita()) return;
    const era = balao?.alvo;
    if (era === alvo && performance.now() - balao.desde < 400) return; // segundo toque nervoso no mesmo campo
    fecharPergunta();
    if (era === alvo) return;
    som('toque');
    const desde = performance.now();
    const acusarJa = botao({ texto: 'Acusar', icone: 'acusar', tipo: 'barrar', t: 'acusar-sim', aoTocar: () => { if (performance.now() - desde > 120) acusar(campo); } });
    const b = h('div', { classe: 'acusacao papel', role: 'dialog', 'aria-label': 'Acusar o capitão' }, h('p', {}, PERGUNTA[campo]), h('p', { classe: 'acusacao-risco' }, 'Se errar, o capitão se ofende.'),
      h('div', { classe: 'acusacao-botoes' }, botao({ texto: 'Deixar', t: 'acusar-nao', aoTocar: () => fecharPergunta(true) }), acusarJa));
    el.append(b);
    balao = { el: b, alvo, desde };
    alvo.classList.add('em-questao');
    const palco = el.getBoundingClientRect();
    const r = alvo.getBoundingClientRect();
    const c = b.getBoundingClientRect();
    const acima = r.top - palco.top - b.offsetHeight - 10;
    const abaixo = r.bottom - palco.top + 10;
    const emCima = acima > 8;
    const x = Math.max(8, Math.min(palco.width - b.offsetWidth - 8, r.left - palco.left + r.width / 2 - c.width / 2));
    b.style.left = `${x}px`;
    b.style.top = `${emCima ? acima : Math.min(abaixo, palco.height - b.offsetHeight - 8)}px`;
    b.style.setProperty('--ponta', `${r.left - palco.left + Math.min(r.width / 2, 60) - x}px`);
    b.classList.add(emCima ? 'acima' : 'abaixo');
    acusarJa.focus({ preventScroll: true });
  }

  async function acusar(campo) {
    if (!aceita()) return;
    ctx.hud.partirDe?.(ficha);
    const r = ctx.agir({ tipo: 'navio', acao: 'acusar', campo });
    if (!r.ok) { fecharPergunta(true); return; }
    travar();
    if (r.navio.revelado) {
      carimbar('MENTIRA', 'barrar');
      ctx.vibrar([20, 40, 40]);
      som('carimbo_barrar');
      await ritmo.esperar(520);
      await revelar(r);
    } else {
      som('cancela');
      ctx.vibrar(60);
      ritmo.animar(capitao, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 320 });
      await ouvir(r);
      await ritmo.esperar(380);
    }
    ctx.avancar();
  }

  // ---- entrada
  el.addEventListener('click', (ev) => {
    if (livre) { if (balao && !balao.el.contains(ev.target) && !balao.alvo.contains(ev.target)) fecharPergunta(); return; }
    ev.stopPropagation();
    ev.preventDefault();
    pular();
  }, true);

  function tecla(ev) {
    if (document.getElementById('camada').childElementCount || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const seguir = ev.key === ' ' || ev.key === 'Enter';
    if (!livre || ev.repeat) {
      if (!seguir) return;
      ev.preventDefault();
      engolirSolta = true;
      if (!ev.repeat) pular();
      return;
    }
    if (ev.key === 'Escape' && balao) { ev.preventDefault(); fecharPergunta(true); return; }
    if (/^[1-4]$/.test(ev.key)) {
      const o = p.opcoes.find((x) => LUGAR[x.acao] === Number(ev.key));
      if (o) { ev.preventDefault(); acoes.querySelector(`[data-t="acao-${o.acao}"]`).click(); }
    } else if (ev.key.toLowerCase() === 'r') ctx.abrirMenu('regras');
    else if (ev.key.toLowerCase() === 'm' && !mapa.hidden) ctx.abrirMenu('mapa');
  }
  // O Firefox aciona o botão focado na soltura do espaço, mesmo com a descida cancelada.
  const solta = (ev) => { if (engolirSolta && (ev.key === ' ' || ev.key === 'Enter')) { engolirSolta = false; ev.preventDefault(); } };
  addEventListener('keydown', tecla);
  addEventListener('keyup', solta);

  porOrdens();

  return {
    el,
    aoEntrar() { receber(); enquadrar(); },
    atualizar(novo) {
      const mesmo = novo.navio.id === p.navio.id;
      p = novo;
      if (!mesmo) { receber(); return; }
      porFicha();
      porAcoes();
      porFila();
      if (!el.contains(document.activeElement)) ficha.focus({ preventScroll: true });
      destravar();
      avisarHoras();
      if (temCulpa()) ctx.tutorial.gatilho('revelado', p);
    },
    destruir() {
      ritmo.largar();
      olheiro?.disconnect();
      cancelAnimationFrame(quadro);
      removeEventListener('keydown', tecla);
      removeEventListener('keyup', solta);
    },
  };
}
