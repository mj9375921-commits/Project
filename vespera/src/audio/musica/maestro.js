// O maestro: marca o tempo, reparte as vozes, cruza as faixas e dosa a tensão.
import { criarBanco } from './banco.js';
import { arranjar, instrumentosDa } from './arranjo.js';
import { sala } from './sintese/percutidas.js';
import { PARTITURAS } from './partituras/index.js';

const ANTECEDENCIA = 0.25;      // segundos agendados à frente
const ANTECEDENCIA_OCULTA = 1.6; // com a aba escondida o temporizador só bate uma vez por segundo
const MAX_VOZES = 21; // mais as que estão se calando: nunca passa de 28
const CAMADAS = [null, [0.18, 0.5], [0.32, 0.7], [0.5, 0.85], [0.66, 0.95]]; // em que tensão cada camada nasce e chega ao máximo

// vol: equilíbrio da orquestra · corte: brilho (Hz) com força média · ataque/solta: constantes de tempo
const ORQUESTRA = {
  violao: { vol: 0.8, pan: -0.22, sala: 0.24, corte: 5400, solta: 0.07 },
  bandolim: { vol: 0.62, pan: 0.28, sala: 0.3, corte: 7200, solta: 0.06 },
  contrabaixo: { vol: 0.9, pan: 0.04, sala: 0.1, corte: 1900, solta: 0.05, mono: true },
  vibrafone: { vol: 0.62, pan: 0.32, sala: 0.42, corte: 5200, solta: 0.28, tremor: [4.3, 0.13] },
  sino: { vol: 0.42, pan: -0.45, sala: 0.95, corte: 2200, solta: 1.2 },
  clarinete: { vol: 0.74, pan: 0.1, sala: 0.36, corte: 4000, ataque: 0.028, solta: 0.05, mono: true, vibrato: [5.1, 0.0042], sopro: true },
  acordeao: { vol: 0.58, pan: -0.12, sala: 0.3, corte: 3900, ataque: 0.022, solta: 0.055, sopro: true },
  cordas: { vol: 0.62, pan: 0.18, sala: 0.46, corte: 3000, ataque: 0.1, solta: 0.2, sopro: true },
  bateria: { vol: 0.62, pan: 0.05, sala: 0.22, solta: 0.05 },
};

const suave = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

/**
 * opcoes (só para medições): manual = sem temporizador, quem chama usa pulso(); sorteio; aoTocar(nota).
 */
export function criarMaestro(ctx, saida, opcoes = {}) {
  const sorteio = opcoes.sorteio ?? Math.random;
  const banco = criarBanco(ctx);
  const execucoes = new Set(); // a atual e as que ainda estão se despedindo
  const vozes = [];
  const lembranca = {}; // onde cada faixa parou, para não recomeçar sempre pela introdução
  let atual = null, pedido = 0, nomePedido = null, relogio = 0, nivelTensao = 0;

  // Mesa: soma → proteção de pico → saída. A sala entra pela soma.
  const soma = ctx.createGain();
  const protecao = ctx.createWaveShaper();
  protecao.curve = curvaDeProtecao();
  soma.connect(protecao);
  protecao.connect(saida);
  const entradaSala = ctx.createGain();
  const convolucao = ctx.createConvolver();
  convolucao.normalize = false;
  convolucao.connect(soma);
  let salaPronta = null;

  /** Reta até −3 dB; dali para cima dobra e nunca passa de −1 dBFS. Em uso normal não altera nada. */
  function curvaDeProtecao() {
    const n = 4097, c = new Float32Array(n), joelho = 0.7, teto = 0.885;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1, m = Math.abs(x);
      c[i] = m <= joelho ? x : Math.sign(x) * (joelho + (teto - joelho) * Math.tanh((m - joelho) / (teto - joelho)));
    }
    return c;
  }

  function prepararSala() {
    return (salaPronta ??= new Promise((pronto) => {
      const g = sala(ctx.sampleRate);
      const andar = () => {
        const r = g.next();
        if (!r.done) { setTimeout(andar, 0); return; }
        const b = ctx.createBuffer(2, r.value[0].length, ctx.sampleRate);
        r.value.forEach((h, i) => b.getChannelData(i).set(h));
        convolucao.buffer = b;
        entradaSala.connect(convolucao);
        pronto();
      };
      setTimeout(andar, 0);
    }));
  }

  function criarExecucao(nome) {
    const faixa = PARTITURAS[nome];
    const seco = ctx.createGain(), molhado = ctx.createGain();
    seco.gain.value = 0;
    molhado.gain.value = 0;
    seco.connect(soma);
    molhado.connect(entradaSala);
    const forma = [...(faixa.entrada ?? []), ...faixa.laco];
    const guardada = lembranca[nome];
    let passo = 0;
    if (faixa.retoma && guardada) passo = guardada.passo + 1;
    return {
      nome, faixa, seco, molhado, canais: {}, eventos: [], cabeca: 0, base: 0, gerado: 0, tempos: [], fimDaVida: Infinity, comecou: false,
      forma, passo, vestes: guardada?.vestes ?? {}, volume: 0,
    };
  }

  function secaoDe(ex, passo) {
    const intro = ex.faixa.entrada?.length ?? 0;
    return passo < ex.forma.length ? ex.forma[passo] : ex.forma[intro + ((passo - intro) % ex.faixa.laco.length)];
  }

  function vesteDe(ex, nome) {
    const total = ex.faixa.secoes[nome].vestes.length;
    const ultima = ex.vestes[nome] ?? -1;
    // Na primeira vez a veste é a primeira (a mais bem pensada para apresentar); depois sorteia, sem repetir a última.
    let v = ultima < 0 ? 0 : Math.floor(sorteio() * total);
    if (total > 1 && v === ultima) v = (v + 1) % total;
    return v;
  }

  /** Escreve a próxima seção na fila de eventos, com rubato, ginga e a mão humana. */
  function gerarSecao(ex) {
    const nome = secaoDe(ex, ex.passo);
    const veste = vesteDe(ex, nome);
    ex.vestes[nome] = veste;
    const { faixa } = ex;
    const { eventos, dur, anacruse } = arranjar(faixa, nome, veste, sorteio);
    if (!ex.comecou) { ex.gerado = (anacruse * 60) / faixa.andamento; ex.comecou = true; }

    const seg = 60 / faixa.andamento;
    const rub = faixa.rubato ?? 0;
    const frase = Math.min(dur, 8 * [].concat(faixa.compasso)[0]);
    const mapa = [0]; // tempo decorrido a cada meio tempo
    const RES = 0.5;
    for (let b = 0; b < dur - 1e-6; b += RES) {
      const u = (b % frase) / frase;
      const pressa = 1 + rub * (Math.sin(Math.PI * u) * 1.3 - 0.75) - (u > 0.88 ? rub * 1.2 * ((u - 0.88) / 0.12) : 0);
      mapa.push(mapa[mapa.length - 1] + (RES * seg) / pressa);
    }
    const hora = (b) => {
      if (b <= 0) return b * seg;
      const i = Math.min(mapa.length - 2, Math.floor(b / RES));
      return mapa[i] + (mapa[i + 1] - mapa[i]) * (b / RES - i);
    };
    const inicio = ex.gerado;
    const ginga = faixa.ginga;
    const novos = eventos.map((e) => {
      let b = e.t;
      if (ginga && Math.abs(((b / ginga.passo) % 2) - 1) < 0.01) b += ginga.passo * ginga.quanto;
      const solto = e.canta ? 0.009 : e.inst === 'bateria' ? 0.004 : 0.006;
      const erro = (sorteio() + sorteio() - 1) * solto + (e.canta ? faixa.preguica ?? 0 : 0);
      const t0 = hora(b), t1 = hora(e.t + e.dur);
      return {
        ...e, t: inicio + t0 + erro + (e.ordem ?? 0) * (e.longa ? 0.03 : 0.011), dur: Math.max(0.05, t1 - t0),
        vel: Math.min(1.1, e.vel * (0.93 + 0.14 * sorteio())),
      };
    });
    ex.eventos = ex.eventos.slice(ex.cabeca).concat(novos).sort((a, b) => a.t - b.t);
    ex.cabeca = 0;
    for (let b = 0; b < dur; b++) ex.tempos.push(inicio + hora(b));
    ex.gerado = inicio + mapa[mapa.length - 1];
    lembranca[ex.nome] = { passo: ex.passo % (ex.forma.length * 1000), vestes: ex.vestes };
    ex.passo++;
  }

  function canalDe(ex, inst, camada) {
    const chave = inst + (camada || '');
    if (ex.canais[chave]) return ex.canais[chave];
    const o = ORQUESTRA[inst];
    const entrada = ctx.createGain();
    const envio = ctx.createGain();
    const ajuste = ex.faixa.mesa?.[inst] ?? 1;
    entrada.gain.value = camada ? 0 : o.vol * ajuste;
    envio.gain.value = o.sala * (ex.faixa.sala ?? 1);
    const canal = { entrada, camada, cheio: o.vol * 0.75, nivel: camada ? 0 : 1, osciladores: [] };
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = o.pan;
      entrada.connect(pan);
      pan.connect(ex.seco);
    } else entrada.connect(ex.seco);
    entrada.connect(envio);
    envio.connect(ex.molhado);
    if (o.tremor) { // o motor do vibrafone gira igual para todas as lâminas
      const osc = ctx.createOscillator(), prof = ctx.createGain();
      osc.frequency.value = o.tremor[0];
      prof.gain.value = o.vol * ajuste * o.tremor[1];
      osc.connect(prof);
      prof.connect(entrada.gain);
      osc.start();
      canal.osciladores.push(osc);
    }
    if (o.vibrato) {
      canal.vibrato = ctx.createOscillator();
      canal.vibrato.frequency.value = o.vibrato[0];
      canal.vibrato.start();
      canal.osciladores.push(canal.vibrato);
    }
    if (camada) ajustarCamada(canal);
    return (ex.canais[chave] = canal);
  }

  function ajustarCamada(canal) {
    const n = suave(...CAMADAS[canal.camada], nivelTensao);
    if (n === canal.nivel) return;
    canal.nivel = n;
    canal.entrada.gain.setTargetAtTime(n * canal.cheio, ctx.currentTime, 0.9);
  }

  function calar(voz, t, tau) {
    if (voz.fim <= t) return;
    voz.env.cancelScheduledValues(t);
    voz.env.setTargetAtTime(0, t, tau);
    voz.fim = t + tau * 7;
    try { voz.fonte.stop(voz.fim); } catch { /* já parou */ }
  }

  function tocarNota(ex, e, t) {
    const o = ORQUESTRA[e.inst];
    const canal = canalDe(ex, e.inst, e.camada);
    if (e.camada && canal.nivel < 0.02) return;
    if (e.tremulo && e.dur > 0.2) { // trêmulo de palheta: a nota longa vira golpes alternados
      const golpes = Math.max(2, Math.round(e.dur / 0.088));
      for (let i = 0; i < golpes; i++) {
        const u = i / golpes;
        tocarNota(ex, { ...e, tremulo: false, ligada: false, dur: (e.dur / golpes) * 1.5, vel: e.vel * (0.62 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.1)) + (i % 2 ? -0.07 : 0)) }, t + u * e.dur + sorteio() * 0.005);
      }
      return;
    }
    if (opcoes.filtro && !opcoes.filtro(e)) return;
    const am = banco.amostra(e.inst, e.midi);
    if (!am) return; // instrumento ainda sendo construído: a música segue sem ele

    for (let i = vozes.length - 1; i >= 0; i--) if (vozes[i].fim <= ctx.currentTime) vozes.splice(i, 1);
    if (o.mono) for (const v of vozes) if (v.canal === canal && v.inicio < t) calar(v, t, e.ligada ? 0.03 : 0.018);
    const soando = vozes.filter((v) => v.fim > t && !v.calada);
    if (soando.length >= MAX_VOZES) { // cala a mais antiga que já deixou o seu recado
      const vitima = soando.reduce((a, b) => (b.inicio < a.inicio ? b : a));
      vitima.calada = true;
      calar(vitima, Math.max(ctx.currentTime, t - 0.08), 0.012);
    }

    const fonte = ctx.createBufferSource();
    fonte.buffer = am.buffer;
    const taxa = typeof e.midi === 'string' ? 1 : 2 ** ((e.midi - am.raiz) / 12);
    if (e.desliza) {
      fonte.playbackRate.setValueAtTime(taxa * 2 ** ((-e.desliza * 0.9) / 12), t);
      fonte.playbackRate.setTargetAtTime(taxa, t + 0.01, 0.04);
    } else fonte.playbackRate.setValueAtTime(taxa, t);
    if (am.laco) { fonte.loop = true; fonte.loopStart = am.laco[0]; fonte.loopEnd = am.laco[1]; }

    const ganho = ctx.createGain();
    const env = ganho.gain;
    const nivel = am.ganho * e.vel ** 1.5;
    const extras = [];
    let ponta = fonte;
    const fim = t + e.dur;
    let desde = 0;
    if (o.corte) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.Q.value = 0.5;
      const claridade = typeof e.midi === 'number' ? 1 + Math.max(0, e.midi - 60) * 0.018 : 1;
      const corte = Math.min(ctx.sampleRate * 0.42, o.corte * claridade * 2 ** ((e.vel - 0.62) * 2.6));
      f.frequency.setValueAtTime(corte, t);
      fonte.connect(f);
      ponta = f;
      extras.push(f);
      if (o.sopro && e.dur > 0.9 && !e.longa) { // a frase respira: o som abre no meio da nota e recolhe no fim
        f.frequency.setValueAtTime(corte * 0.8, t);
        f.frequency.setTargetAtTime(corte * 1.12, t + 0.05, e.dur * 0.22);
        f.frequency.setTargetAtTime(corte * 0.8, t + e.dur * 0.6, e.dur * 0.25);
      }
    }
    let solta = o.solta;
    if (o.sopro) {
      const ataque = e.ligada ? o.ataque * 0.7 : e.longa ? o.ataque * 3 : o.ataque;
      if (e.ligada) desde = Math.min(0.06, am.laco[0] * 0.45);
      env.setValueAtTime(0, t);
      if (e.dur > 0.9) {
        env.setTargetAtTime(nivel, t, ataque + 0.03);
        env.setTargetAtTime(nivel * 0.74, t + e.dur * 0.62, e.dur * 0.3);
      } else env.setTargetAtTime(nivel, t, ataque);
      if (e.longa) solta *= 1.6;
    } else env.setValueAtTime(nivel, t);
    env.setTargetAtTime(0, fim, solta);
    const natural = am.laco ? Infinity : t + (am.buffer.duration - desde) / taxa;
    const morre = Math.min(fim + solta * 7, natural);

    if (canal.vibrato && e.dur > 0.55) {
      const prof = ctx.createGain();
      prof.gain.setValueAtTime(0, t);
      prof.gain.setTargetAtTime(taxa * o.vibrato[1], t + 0.28, 0.25);
      canal.vibrato.connect(prof);
      prof.connect(fonte.playbackRate);
      extras.push(prof);
    }
    ponta.connect(ganho);
    ganho.connect(canal.entrada);
    fonte.start(t, desde);
    fonte.stop(morre);
    fonte.onended = () => {
      fonte.disconnect();
      ganho.disconnect();
      for (const x of extras) { try { canal.vibrato?.disconnect(x); } catch { /* não estava ligado */ } x.disconnect(); }
    };
    const voz = { fonte, env, canal, inicio: t, fim: morre };
    vozes.push(voz);
    opcoes.aoTocar?.({ faixa: ex.nome, inst: e.inst, midi: e.midi, t, dur: e.dur, vel: e.vel, camada: e.camada ?? 0, vozes: vozes.filter((v) => v.inicio <= t && v.fim > t).length });
  }

  function encerrar(ex) {
    execucoes.delete(ex);
    ex.seco.disconnect();
    ex.molhado.disconnect();
    for (const c of Object.values(ex.canais)) for (const osc of c.osciladores) { try { osc.stop(); } catch { /* já parou */ } osc.disconnect(); }
  }

  function pulso() {
    const agora = ctx.currentTime;
    const oculta = !opcoes.manual && typeof document !== 'undefined' && document.hidden;
    const ate = agora + (oculta ? ANTECEDENCIA_OCULTA : ANTECEDENCIA);
    for (const ex of [...execucoes]) {
      if (agora > ex.fimDaVida) { encerrar(ex); continue; }
      if (ex.gerado + ex.base < ate + 6) gerarSecao(ex);
      for (const c of Object.values(ex.canais)) if (c.camada) ajustarCamada(c);
      const proximo = ex.eventos[ex.cabeca];
      // O temporizador dormiu: em vez de disparar o atrasado, a linha do tempo anda para a frente.
      if (proximo && proximo.t + ex.base < agora - 0.12) ex.base += agora + 0.06 - (proximo.t + ex.base);
      while (ex.cabeca < ex.eventos.length && ex.eventos[ex.cabeca].t + ex.base < ate) {
        const e = ex.eventos[ex.cabeca++];
        const t = Math.max(agora + 0.005, e.t + ex.base);
        if (t < ex.fimDaVida) tocarNota(ex, e, t);
      }
      while (ex.tempos.length && ex.tempos[0] + ex.base < agora) ex.tempos.shift();
    }
    if (!execucoes.size) desligarRelogio();
  }

  const pulsoSeguro = () => { try { pulso(); } catch (erro) { opcoes.aoErrar?.(erro); } };
  function ligarRelogio() { if (!relogio && !opcoes.manual) relogio = setInterval(pulsoSeguro, 60); }
  function desligarRelogio() { if (relogio) clearInterval(relogio); relogio = 0; }

  function volume(ex, alvo, t, tau) {
    for (const g of [ex.seco.gain, ex.molhado.gain]) {
      g.cancelScheduledValues(t);
      g.setTargetAtTime(alvo * ex.faixa.volume, t, Math.max(0.01, tau));
    }
  }

  function despedir(ex, t, fade) {
    volume(ex, 0, t, fade / 4);
    ex.fimDaVida = t + fade * 1.6 + 0.1;
  }

  /** Próximo tempo forte da faixa que toca, para a troca cair na pulsação. */
  function proximoTempo(ex, desde, limite) {
    const t = ex?.tempos.map((x) => x + ex.base).find((x) => x >= desde);
    return t !== undefined && t - desde < limite ? t : desde;
  }

  async function tocar(nome, { fade = 1.5 } = {}) {
    if (!PARTITURAS[nome]) return;
    if (nomePedido === nome) return;
    nomePedido = nome;
    const meu = ++pedido;
    const volta = [...execucoes].find((ex) => ex.nome === nome);
    if (volta) { // ainda estava saindo: volta do mesmo ponto
      if (atual && atual !== volta) despedir(atual, ctx.currentTime, fade);
      volta.fimDaVida = Infinity;
      volume(volta, 1, ctx.currentTime, fade / 5);
      atual = volta;
      return;
    }
    const ex = criarExecucao(nome);
    prepararSala();
    await banco.preparar(instrumentosDa(ex.faixa, secaoDe(ex, ex.passo)));
    if (meu !== pedido) return; // mudaram de ideia enquanto os instrumentos ficavam prontos
    // O resto da faixa se apronta enquanto a primeira seção toca.
    banco.preparar([...new Set(ex.forma.flatMap((s) => instrumentosDa(ex.faixa, s)))]);
    const agora = ctx.currentTime;
    const entra = atual ? proximoTempo(atual, agora + 0.1, Math.min(0.7, fade * 0.5)) : agora + 0.12;
    if (atual) despedir(atual, agora, fade);
    ex.base = entra;
    volume(ex, 1, agora, Math.min(0.3, fade / 6));
    execucoes.add(ex);
    atual = ex;
    ligarRelogio();
    pulsoSeguro();
  }

  function parar({ fade = 1.5 } = {}) {
    pedido++;
    nomePedido = null;
    if (atual) despedir(atual, ctx.currentTime, Math.max(0.05, fade));
    atual = null;
  }

  return {
    tocar: (nome, o) => tocar(nome, o).catch((erro) => { opcoes.aoErrar?.(erro); }),
    parar,
    tensao(v) { nivelTensao = Math.min(1, Math.max(0, Number(v) || 0)); },
    preparar: () => Promise.all([banco.preparar(), prepararSala()]).then(() => {}),
    pulso,
    banco,
    vozes: () => vozes.filter((v) => v.inicio <= ctx.currentTime && v.fim > ctx.currentTime).length,
    execucoes: () => execucoes.size,
  };
}
