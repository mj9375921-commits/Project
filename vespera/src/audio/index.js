// Mesa de som. Nada aqui pode quebrar o jogo: sem Web Audio, ou com falha em qualquer nó, cada chamada vira silêncio.
import { criarMusica } from './musica/index.js';
import { criarEfeitos, criarOficina, limitar } from './sfx.js';
import { criarVozes } from './vozes.js';
import { criarAmbiente } from './ambiente.js';

const nada = () => {};
const RECENTE_MS = 400;

const pedido = {
  musica: undefined, tensao: 0, ambiente: { mar: 0, vento: 0, chuva: 0, gaivotas: 0, cidade: 0 },
  volumes: { geral: 1, musica: 1, efeitos: 1, vozes: 1 }, mudo: false,
};
const pausas = { jogo: false, pagina: false };
const oficina = criarOficina();
let mesa = null;
let tocado = false; // já houve um toque da pessoa: só depois dele um contexto pode nascer
let vigiando = false;
let falhas = 0;
let presoDesde = 0;
let espera = 0;
let atrasados = []; // efeitos pedidos no mesmo toque que acordou o contexto

const agora = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const calmo = (promessa) => { promessa?.catch?.(nada); };
const curva = (v) => v ** 1.5; // meio curso do controle soa como metade
const REFORCO = 1.41; // +3 dB antes do limitador: alto-falante de celular agradece
const parado = () => pausas.jogo || pausas.pagina || pedido.mudo;

/** Curva do aparador: reta até -2,5 dBFS, depois dobra macia e nunca passa de -0,3. */
function curvaAparadora() {
  const c = new Float32Array(4097);
  for (let i = 0; i < c.length; i++) {
    const v = (i / 2048 - 1) * 2, a = Math.abs(v);
    c[i] = a <= 0.75 ? v : Math.sign(v) * (0.75 + 0.215 * Math.tanh((a - 0.75) / 0.215));
  }
  return c;
}

/** Monta os barramentos em qualquer contexto; também serve a um OfflineAudioContext, para medir. */
export function montarMesa(ctx) {
  const no = (valor, destino) => { const g = ctx.createGain(); g.gain.value = valor; if (destino) g.connect(destino); return g; };
  const fim = no(0, ctx.destination);
  const aparador = ctx.createWaveShaper();
  aparador.curve = curvaAparadora();
  aparador.connect(fim);
  const folga = no(0.5, aparador);
  // O compressor do navegador soma um ganho de compensação de fábrica; `volta` o desfaz.
  const volta = no(10 ** (-3.4 / 20), folga);
  const limitador = ctx.createDynamicsCompressor();
  limitador.threshold.value = -8;
  limitador.knee.value = 6;
  limitador.ratio.value = 12;
  limitador.attack.value = 0.003;
  limitador.release.value = 0.2;
  limitador.connect(volta);
  const geral = no(1, limitador);

  const abafar = (param) => {
    let ate = 0, fundo = 1;
    return {
      baixar(quanto, dura) {
        const t = ctx.currentTime;
        fundo = t >= ate ? quanto : Math.min(fundo, quanto);
        ate = Math.max(ate, t + dura);
        param.cancelScheduledValues(t);
        param.setTargetAtTime(fundo, t, 0.06);
        param.setTargetAtTime(1, ate, 0.4);
      },
      soltar() {
        const t = ctx.currentTime;
        if (t >= ate) return;
        ate = t;
        param.cancelScheduledValues(t);
        param.setTargetAtTime(1, t, 0.3);
      },
    };
  };

  const musicaFala = no(1, geral), musicaEfeito = no(1, musicaFala);
  const ambienteFala = no(1, geral), ambienteEfeito = no(1, ambienteFala);
  const canais = { musica: no(1, musicaEfeito), ambiente: no(1, ambienteEfeito), efeitos: no(1, geral), vozes: no(1, geral) };
  const fala = [abafar(musicaFala.gain), abafar(ambienteFala.gain)];
  const grande = [abafar(musicaEfeito.gain), abafar(ambienteEfeito.gain)];

  return {
    ctx, canais, fim,
    volumes({ geral: g, musica, efeitos, vozes }, tau = 0.03) {
      const t = ctx.currentTime;
      const ir = (n, v, reforco = 1) => { const g = curva(v) * reforco; n.gain.cancelScheduledValues(t); if (tau) n.gain.setTargetAtTime(g, t, tau); else n.gain.setValueAtTime(g, t); };
      ir(geral, g, REFORCO); ir(canais.musica, musica); ir(canais.efeitos, efeitos); ir(canais.ambiente, efeitos); ir(canais.vozes, vozes);
    },
    abrir(sim, tau = 0.05) {
      const t = ctx.currentTime;
      fim.gain.cancelScheduledValues(t);
      fim.gain.setTargetAtTime(sim ? 1 : 0, t, tau);
    },
    aoFalar(dura) { fala[0].baixar(0.6, dura); fala[1].baixar(0.7, dura); },
    aoCalar() { fala.forEach((a) => a.soltar()); },
    aoEfeito(quanto, dura) { grande[0].baixar(quanto, dura); grande[1].baixar(Math.sqrt(quanto), dura); },
  };
}

function tentar(fabrica, reserva) {
  try { return fabrica() ?? reserva; } catch { return reserva; }
}

function nascer() {
  const Contexto = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!Contexto || falhas > 4) return;
  let ctx = null;
  try {
    ctx = new Contexto({ latencyHint: 'interactive' });
    const m = montarMesa(ctx);
    m.volumes(pedido.volumes, 0);
    m.musica = tentar(() => criarMusica(ctx, m.canais.musica), {});
    m.efeitos = tentar(() => criarEfeitos({ ctx, saida: m.canais.efeitos, oficina, aoTocar: m.aoEfeito }), null);
    m.vozes = tentar(() => criarVozes({ ctx, saida: m.canais.vozes, aoFalar: m.aoFalar, aoCalar: m.aoCalar }), null);
    m.ambiente = tentar(() => criarAmbiente({ ctx, saida: m.canais.ambiente, oficina }), null);
    mesa = m;
  } catch {
    falhas++;
    calmo(tentar(() => ctx?.close()));
    return;
  }
  ctx.onstatechange = () => { if (mesa?.ctx === ctx && ctx.state === 'running') aoCorrer(); };
  // Um sopro mudo dentro do toque: é o que destrava o áudio no iOS.
  tentar(() => { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(); });
  tentar(() => mesa.abrir(true, 0.08));
  tentar(() => mesa.efeitos?.aquecer());
  tentar(() => calmo(mesa.musica.preparar?.()));
  tentar(() => mesa.musica.tensao?.(pedido.tensao));
  tentar(() => { if (pedido.musica) mesa.musica.tocar?.(pedido.musica.nome, { fade: pedido.musica.fade }); });
  tentar(() => mesa.ambiente?.definir(pedido.ambiente));
  vigiarPagina();
}

function morrer() {
  const velha = mesa;
  mesa = null;
  presoDesde = 0;
  if (!velha) return;
  tentar(() => velha.musica.parar?.({ fade: 0 }));
  tentar(() => velha.ambiente?.encerrar());
  velha.ctx.onstatechange = null;
  if (velha.ctx.state !== 'closed') calmo(tentar(() => velha.ctx.close()));
}

function aoCorrer() {
  presoDesde = 0;
  const lista = atrasados;
  atrasados = [];
  const t = agora();
  for (const { nome, opcoes, quando } of lista) if (t - quando < RECENTE_MS) tentar(() => mesa.efeitos?.tocar(nome, opcoes));
}

/** Faz o contexto correr, venha ele de `suspended` ou do `interrupted` do iOS. */
function acordar() {
  if (!mesa || parado()) return;
  const { ctx } = mesa;
  if (ctx.state === 'running') { presoDesde = 0; return; }
  if (ctx.state === 'closed') { morrer(); nascer(); return; }
  calmo(tentar(() => ctx.resume()));
}

function aplicarPausa() {
  clearTimeout(espera);
  if (!mesa) return;
  const { ctx } = mesa;
  if (parado()) {
    mesa.abrir(false, 0.03);
    tentar(() => mesa.vozes?.calar());
    espera = setTimeout(() => { if (parado() && mesa?.ctx === ctx && ctx.state === 'running') calmo(tentar(() => ctx.suspend())); }, 170);
  } else {
    acordar();
    mesa?.abrir(true, 0.09);
  }
}

function vigiarPagina() {
  if (vigiando || typeof document === 'undefined') return;
  vigiando = true;
  const ver = (some) => () => { pausas.pagina = some ?? Boolean(document.hidden); tentar(aplicarPausa); };
  document.addEventListener('visibilitychange', ver());
  window.addEventListener('pagehide', ver(true));
  window.addEventListener('pageshow', ver());
}

/** Toda porta pública passa por aqui: erro vira silêncio. */
const porta = (fn, padrao) => (...args) => { try { return fn(...args) ?? padrao; } catch { return padrao; } };
const fracao = (v, atual) => (typeof v === 'number' && Number.isFinite(v) ? limitar(v, 0, 1) : atual);

export const audio = {
  /** Chamar em qualquer toque. Cria, destrava ou recupera o áudio; repetir não custa nada. */
  iniciar: porta(() => {
    tocado = true;
    if (pedido.mudo) return;
    if (!mesa) { nascer(); acordar(); return; }
    if (parado() || mesa.ctx.state === 'running') return;
    // Safari às vezes nunca mais solta um contexto interrompido: depois de insistir, troca por um novo.
    const t = agora();
    if (!presoDesde) presoDesde = t;
    if (t - presoDesde > 4000 && falhas < 4) { falhas++; morrer(); nascer(); }
    acordar();
  }),

  musica: porta((nome, { fade = 1.5 } = {}) => {
    const novo = nome ?? null;
    if ((pedido.musica?.nome ?? null) === novo && pedido.musica !== undefined) return;
    pedido.musica = { nome: novo, fade };
    if (!mesa) return;
    if (novo) mesa.musica.tocar?.(novo, { fade }); else mesa.musica.parar?.({ fade });
  }),

  tensao: porta((v) => {
    const novo = fracao(v, pedido.tensao);
    if (Math.abs(novo - pedido.tensao) < 0.004) return;
    pedido.tensao = novo;
    mesa?.musica.tensao?.(novo);
  }),

  /** `volume` multiplica; `tom` é em semitons (negativo desce). */
  sfx: porta((nome, opcoes) => {
    if (!mesa || parado()) return;
    if (mesa.ctx.state === 'running') mesa.efeitos?.tocar(nome, opcoes ?? {});
    else if (atrasados.length < 3) atrasados.push({ nome, opcoes: opcoes ?? {}, quando: agora() });
    else atrasados = [...atrasados.slice(1), { nome, opcoes: opcoes ?? {}, quando: agora() }];
  }),

  /** Devolve a função que cala. `lugar` é opcional: 'radio', 'telefone' e 'conselho' mudam a sala da voz. */
  voz: porta((id, texto, opcoes) => {
    if (!mesa || parado() || mesa.ctx.state !== 'running' || !pedido.volumes.vozes) return nada;
    const calar = mesa.vozes?.falar(id, texto, opcoes ?? {});
    return calar ? porta(calar) : nada;
  }, nada),

  /** Só as camadas citadas mudam. `null` silencia todas. */
  ambiente: porta((alvo) => {
    for (const c of Object.keys(pedido.ambiente)) pedido.ambiente[c] = alvo ? fracao(alvo[c], pedido.ambiente[c]) : 0;
    mesa?.ambiente?.definir(pedido.ambiente);
  }),

  volumes: porta((v) => {
    for (const c of Object.keys(pedido.volumes)) pedido.volumes[c] = fracao(v?.[c], pedido.volumes[c]);
    mesa?.volumes(pedido.volumes);
  }),

  mudo: porta((sim) => {
    const novo = Boolean(sim);
    if (novo === pedido.mudo) return;
    pedido.mudo = novo;
    if (!novo && tocado && !mesa) { nascer(); acordar(); return; }
    aplicarPausa();
  }),

  pausar: porta(() => { pausas.jogo = true; aplicarPausa(); }),
  retomar: porta(() => { pausas.jogo = false; aplicarPausa(); }),
};
