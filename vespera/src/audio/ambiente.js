// O porto ao fundo. Cada camada é um laço longo, de duração diferente das outras, que nasce na primeira vez em que é
// pedida; por cima passam acontecimentos sorteados (gaivota, sino, motor) e uma deriva lenta que apaga qualquer repetição.
import { MEIA, SALAS, Fita, acaso, acabar, baque, bolha, chiado, corneta, ecoar, estalidos, filtrar, filtrarAosPoucos, golpear, limitar, ruido, sino } from './sfx.js';
import { sintetizar } from './vozes.js';

const GRAVE = 12000; // taxa das camadas escuras: mar distante, vento e cidade não passam de 3 kHz
const TAU = Math.PI * 2;

/* ───────────── Laços ───────────── */

/** O que sobra depois do fim volta para o começo: acontecimentos inteiros emendam sem costura. */
function dobrar(fita, dur) {
  const n = Math.round(dur * fita.sr), curta = new Fita(dur, fita.sr);
  for (const c of ['esq', 'dir']) for (let i = 0; i < fita.n; i++) curta[c][i % n] += fita[c][i];
  return curta;
}

/** Ruído contínuo filtrado cujo fim se funde ao começo em potência constante. */
function* manto(fita, q, { filtros, ganho = 1, forma }) {
  const { n, sr } = fita, funde = Math.round(sr * 1.5);
  for (const c of [fita.esq, fita.dir]) {
    const x = ruido(n + funde, q);
    yield;
    for (const [tipo, f, r] of filtros) yield* filtrarAosPoucos(x, sr, tipo, f, r);
    for (let i = 0; i < n; i++) {
      let v = x[i];
      if (i < funde) { const p = i / funde * Math.PI / 2; v = v * Math.sin(p) + x[n + i] * Math.cos(p); }
      c[i] += v * ganho * forma(i / n);
      if (i % 24000 === 23999) yield;
    }
    yield;
  }
}

/** Ondulação sem costura: senoides que cabem inteiras no laço. */
function ondular(q, ciclos, fundo) {
  const s = ciclos.map((c) => [c, q() * TAU]);
  return (x) => { let v = 0; for (const [c, f] of s) v += Math.sin(TAU * c * x + f); return fundo + (1 - fundo) * (0.5 + 0.5 * v / s.length) ** 1.6; };
}

const LACOS = {
  /** Ondas quebrando longe: sobem depressa, arrastam devagar, e a crista traz o brilho. */
  arrebentacao: { dur: 23, sr: GRAVE, pico: -9, *fazer(f, q) {
    const ondas = [0, 0.27, 0.46, 0.74].map((x) => [x + q.entre(0, 0.05), q.entre(0.6, 1)]);
    const crista = (x) => {
      let v = 0;
      for (const [em, g] of ondas) { const t = ((x - em + 1) % 1) * 23; if (t < 7.5) v += g * (t < 1.9 ? Math.sin(t / 1.9 * Math.PI / 2) ** 2 : Math.exp(-(t - 1.9) / 1.7) * Math.min(1, (7.5 - t) / 1.5)); }
      return Math.min(1.2, v);
    };
    yield* manto(f, q, { filtros: [['baixa', 280, 0.6], ['alta', 75, 0.7]], ganho: 1.5, forma: (x) => 0.28 + 0.72 * crista(x) });
    yield* manto(f, q, { filtros: [['baixa', 950, 0.5], ['alta', 220, 0.6]], ganho: 0.75, forma: (x) => 0.05 + 0.95 * crista(x) ** 1.7 });
    yield* manto(f, q, { filtros: [['banda', 2300, 0.5]], ganho: 0.22, forma: (x) => crista(x) ** 2.6 });
  } },
  /** Marola no cais: a água lambe a pedra, engole ar e devolve em bolhas. */
  marola: { dur: 17, cauda: 2, sr: MEIA, pico: -10, *fazer(f, q) {
    let t = 0.2;
    while (t < 17) {
      const pan = q.entre(-0.7, 0.7), g = q.entre(0.35, 1), dur = q.entre(0.5, 1.2);
      chiado(f, t, q, { nivel: [[0, 0], [dur * 0.35, 1], [dur, 0]], freq: [[0, 420], [dur * 0.4, 980], [dur, 380]], res: 0.7, ganho: 0.2 * g, pan, largura: 0.8 });
      const n = 6 + Math.round(16 * g);
      for (let k = 0; k < n; k++) bolha(f, t + dur * (0.15 + 0.95 * q()), 250 * 6 ** q(), { ganho: 0.3 * g * q() ** 2, pan: limitar(pan + q.entre(-0.4, 0.4), -1, 1), subida: q.entre(0.02, 0.15) });
      t += q.entre(0.55, 1.9);
      yield;
    }
  } },
  brisa: { dur: 19, sr: GRAVE, pico: -10, *fazer(f, q) {
    yield* manto(f, q, { filtros: [['baixa', 380, 0.5], ['alta', 70, 0.7]], ganho: 1.4, forma: ondular(q, [2, 3, 7], 0.3) });
    yield* manto(f, q, { filtros: [['banda', 720, 0.7]], ganho: 0.3, forma: ondular(q, [3, 5, 8], 0.08) });
  } },
  /** Vento forte que assobia nos cabos: a ressonância passeia e volta ao ponto de partida. */
  vendaval: { dur: 13, sr: GRAVE, pico: -9, *fazer(f, q) {
    yield* manto(f, q, { filtros: [['baixa', 620, 0.5], ['alta', 60, 0.7]], ganho: 1.3, forma: ondular(q, [2, 3, 5], 0.4) });
    for (const [base, ganho] of [[410, 0.5], [730, 0.28]]) {
      const total = f.n + Math.round(f.sr * 1.5), passeio = new Float32Array(total), curva = ondular(q, [1, 3, 4], 0);
      for (let i = 0; i < total; i++) passeio[i] = base * 2 ** (curva((i / f.n) % 1) * 0.8 - 0.4);
      yield* manto(f, q, { filtros: [['banda', passeio, 7]], ganho, forma: ondular(q, [2, 5, 7], 0.05) });
    }
  } },
  chuva: { dur: 11, cauda: 0.4, sr: MEIA, pico: -10, *fazer(f, q) {
    const seca = new Fita(11, f.sr);
    yield* manto(seca, q, { filtros: [['alta', 700, 0.5], ['baixa', 4600, 0.5]], ganho: 0.5, forma: ondular(q, [2, 5, 9], 0.75) });
    f.esq.set(seca.esq); f.dir.set(seca.dir);
    for (let k = 0; k < 11; k++) {
      estalidos(f, k, q, { nivel: [[0, 1], [1, 1]], ritmo: 170, freq: [900, 4200], tau: 0.0015, ganho: 0.75, largura: 1 });
      for (let j = 0; j < 9; j++) bolha(f, k + q(), q.entre(700, 2600), { ganho: 0.16 * q() ** 2, pan: q.entre(-1, 1), subida: 0.15 });
      yield;
    }
  } },
  /** Burburinho: gente demais falando longe demais, com as mesmas gargantas do elenco. */
  cidade: { dur: 21, cauda: 5, sr: GRAVE, pico: -11, *fazer(f, q) {
    const gente = ['baltazar', 'cardume', 'cap_liv1', 'pomar', 'cap_tal1', 'mirta', 'cap_bor2', 'cap_mer1'];
    const ditos = ['Olha o peixe, olha o peixe fresco!', 'Mas quem foi que mandou descarregar aqui?', 'Eu já disse, amanhã não tem navio nenhum.', 'Boa tarde, a senhora viu o preço do pão?', 'Puxa essa corda, puxa, mais um pouco!'];
    for (let k = 0; k < 22; k++) {
      const x = yield* sintetizar(gente[k % gente.length], ditos[k % ditos.length], { semente: 90 + k });
      filtrar(x, 24000, 'baixa', 820, 0.6);
      const y = new Float32Array(x.length >> 1);
      for (let i = 0; i < y.length; i++) y[i] = (x[2 * i] + x[2 * i + 1]) * 0.5;
      f.somar(y, (k + q()) / 22 * 21, q.entre(0.35, 1), q.entre(-0.9, 0.9));
      yield;
    }
    yield* ecoar(f, { ...SALAS.porto, t60: 1.3 }, 0.6);
    const manta = new Fita(21, f.sr);
    yield* manto(manta, q, { filtros: [['baixa', 240, 0.6], ['alta', 60, 0.7]], ganho: 0.35, forma: ondular(q, [2, 3], 0.7) });
    f.somar(manta.esq, 0, 0.5, -0.8); f.somar(manta.dir, 0, 0.5, 0.8);
  } },
};

/* ───────────── Acontecimentos ───────────── */

function* gritar(f, q, notas) {
  for (const [em, dur, hz, sobe, g] of notas) {
    const x = corneta(Math.ceil(dur * f.sr), f.sr, q, { f: [[0, hz * 0.8], [dur * 0.28, hz * sobe], [dur, hz * 0.72]], brilho: [[0, 0.3], [dur * 0.3, 0.6], [dur, 0.25]], nivel: [[0, 0], [dur * 0.2, 1], [dur * 0.6, 0.7], [dur, 0]], tremor: 0.01, ar: 0.1, aspereza: 0.05 });
    filtrar(x, f.sr, 'baixa', 2400, 0.6);
    f.somar(x, em, g);
    yield;
  }
  yield* ecoar(f, SALAS.porto, 0.5);
}

const CENAS = {
  gaivota_0: { dur: 2.6, sr: MEIA, *fazer(f, q) { yield* gritar(f, q, [[0, 0.5, 1050, 1.32, 1], [0.62, 0.42, 980, 1.3, 0.7]]); } },
  gaivota_1: { dur: 2.8, sr: MEIA, *fazer(f, q) { yield* gritar(f, q, [0, 1, 2, 3, 4, 5].map((k) => [k * 0.19, 0.16, 1120 - k * 34, 1.24, 0.65 + 0.35 * Math.sin((k + 1) / 7 * Math.PI)])); } },
  gaivota_2: { dur: 2.4, sr: MEIA, *fazer(f, q) { yield* gritar(f, q, [[0, 0.72, 900, 1.45, 1]]); } },
  gaivota_3: { dur: 2.4, sr: MEIA, *fazer(f, q) { yield* gritar(f, q, [[0, 0.17, 1000, 1.2, 0.6], [0.22, 0.17, 1030, 1.2, 0.8], [0.46, 0.55, 1010, 1.36, 1]]); } },
  /** O sino das horas canônicas, do outro lado da cidade: duas batidas em ré. */
  sino: { dur: 6.5, sr: GRAVE, *fazer(f, q) {
    for (const t of [0.01, 1.9]) golpear(f, t, sino(293.66, { dura: 1.5, brilho: 0.4 }), { contato: 0.004, forca: q.entre(0.85, 1) });
    for (const c of [f.esq, f.dir]) filtrar(c, f.sr, 'baixa', 900, 0.6);
    yield;
    yield* ecoar(f, SALAS.porto, 0.6);
  } },
  /** Um barquinho a diesel cruza a barra: chega, passa e some. */
  motor: { dur: 12, sr: GRAVE, *fazer(f, q) {
    let t = 0.1, k = 0;
    while (t < 11.2) {
      const x = t / 11.4, g = Math.sin(Math.PI * x) ** 2;
      golpear(f, t, [[78, 0.028, 1, 0], [156, 0.018, 0.7, 0.2], [310, 0.012, 0.9, -0.2], [640, 0.007, 0.6, 0.1]], { forca: g * q.entre(0.75, 1), contato: 0.0022, pan: -0.7 + 1.4 * x, afina: q.vario(0.02) });
      if (k % 2 === 0) baque(f, t, { de: 90, ate: 66, dura: 0.02, ganho: g * 0.3, pan: -0.7 + 1.4 * x });
      t += 0.118 * (1 + 0.05 * Math.sin(x * 5)) * q.vario(0.05);
      if (++k % 12 === 0) yield;
    }
    yield* ecoar(f, SALAS.porto, 0.35);
  } },
};

/** Prepara uma camada ou acontecimento; geradora, para caber em fatias. */
export function* prepararAmbiente(nome) {
  const r = LACOS[nome] ?? CENAS[nome];
  let h = 31;
  for (let i = 0; i < nome.length; i++) h = Math.imul(h ^ nome.charCodeAt(i), 16777619);
  const fita = new Fita(r.dur + (r.cauda ?? 0), r.sr);
  yield* r.fazer(fita, acaso(h));
  if (!LACOS[nome]) { yield* acabar(fita, -9, { entrada: 0.004, saida: 0.3 }); return fita; }
  if (r.cauda) for (const c of [fita.esq, fita.dir]) yield* filtrarAosPoucos(c, fita.sr, 'alta', 90, 0.7);
  const laco = r.cauda ? dobrar(fita, r.dur) : fita;
  yield;
  let pico = 1e-9;
  for (const c of [laco.esq, laco.dir]) for (let i = 0; i < laco.n; i++) pico = Math.max(pico, Math.abs(c[i]));
  const g = 10 ** (r.pico / 20) / pico;
  for (const c of [laco.esq, laco.dir]) for (let i = 0; i < laco.n; i++) c[i] *= g;
  return laco;
}
export const NOMES_AMBIENTE = [...Object.keys(LACOS), ...Object.keys(CENAS)];

/* ───────────── Regência ───────────── */

/** Quanto de cada laço para cada pedido de 0 a 1. */
const MISTURA = {
  arrebentacao: (a) => 0.34 * a.mar ** 1.4,
  marola: (a) => 0.3 * a.mar,
  brisa: (a) => 0.42 * Math.min(1, a.vento * 1.5),
  vendaval: (a) => 0.5 * limitar((a.vento - 0.3) / 0.7, 0, 1) ** 1.3,
  chuva: (a) => 0.42 * a.chuva ** 1.3,
  cidade: (a) => 0.42 * a.cidade,
};

export function criarAmbiente({ ctx, saida, oficina }) {
  const alvo = { mar: 0, vento: 0, chuva: 0, gaivotas: 0, cidade: 0 };
  const buffers = new Map(), pedidos = new Map(), camadas = new Map(), soltos = new Set();
  let batida = 0, vivo = true;
  const proximo = { gaivota: 6, sino: 40, motor: 25 };
  const entre = (a, b) => a + (b - a) * Math.random();

  const pedir = (nome, prioridade = 2) => {
    if (buffers.has(nome)) return;
    if (pedidos.has(nome)) { if (prioridade < 5) oficina.priorizar(pedidos.get(nome), prioridade); return; }
    pedidos.set(nome, oficina.pedir(prepararAmbiente(nome), prioridade, (fita) => {
      if (!fita || !vivo) return;
      const b = ctx.createBuffer(2, fita.n, fita.sr);
      b.getChannelData(0).set(fita.esq);
      b.getChannelData(1).set(fita.dir);
      buffers.set(nome, b);
      if (MISTURA[nome]) ajustar(nome);
    }));
  };

  function ajustar(nome, tau = 1.1) {
    const quanto = MISTURA[nome](alvo);
    let c = camadas.get(nome);
    if (!c) {
      if (quanto < 0.002) return;
      if (!buffers.has(nome)) { pedir(nome); return; }
      const fonte = ctx.createBufferSource(), ganho = ctx.createGain();
      fonte.buffer = buffers.get(nome);
      fonte.loop = true;
      ganho.gain.value = 0;
      fonte.connect(ganho).connect(saida);
      fonte.start(0, Math.random() * fonte.buffer.duration);
      c = { fonte, ganho, vazio: 0 };
      camadas.set(nome, c);
    }
    const t = ctx.currentTime;
    c.ganho.gain.cancelScheduledValues(t);
    c.ganho.gain.setTargetAtTime(quanto, t, tau);
  }

  function acontecer(nome, volume, pan) {
    if (!buffers.has(nome)) { pedir(nome); return; }
    const fonte = ctx.createBufferSource(), ganho = ctx.createGain();
    const lado = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    fonte.buffer = buffers.get(nome);
    ganho.gain.value = volume;
    if (nome !== 'sino') fonte.playbackRate.value = entre(0.93, 1.05);
    if (lado) { lado.pan.value = pan; fonte.connect(ganho).connect(lado).connect(saida); } else fonte.connect(ganho).connect(saida);
    soltos.add(fonte);
    fonte.onended = () => { soltos.delete(fonte); fonte.disconnect(); ganho.disconnect(); lado?.disconnect(); };
    fonte.start();
  }

  /** Uma vez por segundo de som: deriva das camadas, sorteios, e desligar o que já sumiu. */
  function reger() {
    if (!vivo) return;
    batida = setTimeout(reger, 1000);
    if (ctx.state !== 'running') return;
    try {
      for (const [nome, c] of camadas) {
        const quanto = MISTURA[nome](alvo);
        if (quanto < 0.002) {
          if (++c.vazio > 8) { camadas.delete(nome); c.fonte.stop(); c.fonte.disconnect(); c.ganho.disconnect(); }
        } else {
          c.vazio = 0;
          if (Math.random() < 0.13) c.ganho.gain.setTargetAtTime(quanto * entre(0.72, 1.12), ctx.currentTime, 2.4);
        }
      }
      if (alvo.gaivotas > 0.02 && (proximo.gaivota -= 1) <= 0) { acontecer(`gaivota_${Math.floor(Math.random() * 4)}`, entre(0.05, 0.13) * (0.5 + 0.5 * alvo.gaivotas), entre(-0.8, 0.8)); proximo.gaivota = entre(4, 14) / (0.25 + alvo.gaivotas); }
      if (alvo.cidade > 0.05 && (proximo.sino -= 1) <= 0) { acontecer('sino', 0.05 + 0.1 * alvo.cidade, 0.5); proximo.sino = entre(80, 150); }
      if ((alvo.cidade > 0.05 || alvo.mar > 0.4) && (proximo.motor -= 1) <= 0) { acontecer('motor', 0.1 + 0.08 * alvo.mar, 0); proximo.motor = entre(60, 120); }
    } catch { /* uma gaivota a menos */ }
  }
  batida = setTimeout(reger, 1000);
  NOMES_AMBIENTE.forEach((nome) => pedir(nome, 5)); // para a tempestade já encontrar a chuva pronta

  return {
    definir(novo) {
      Object.assign(alvo, novo);
      for (const nome of Object.keys(MISTURA)) ajustar(nome);
    },
    encerrar() {
      vivo = false;
      clearTimeout(batida);
      for (const c of camadas.values()) { try { c.fonte.stop(); } catch { /* já parou */ } }
      for (const f of soltos) { try { f.stop(); } catch { /* já parou */ } }
    },
  };
}
