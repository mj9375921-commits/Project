// Banco de amostras: calcula os instrumentos em fatias curtas, para a página não travar.
import { violao, bandolim, contrabaixo, esquecerCaixas } from './sintese/pulsadas.js';
import { acordeao, clarinete, cordas } from './sintese/sustentadas.js';
import { vibrafone, sinoDeCais, bateria, DURACAO } from './sintese/percutidas.js';
import { forca } from './sintese/comum.js';

// Alturas amostradas: nenhuma nota anda mais de três semitons a partir da vizinha.
export const AMOSTRAS = {
  violao: { gerar: violao, notas: [38, 42, 46, 50, 54, 58, 62, 66, 70, 74, 78] },
  vibrafone: { gerar: vibrafone, notas: [55, 60, 65, 70, 75, 80, 85] },
  clarinete: { gerar: clarinete, notas: [52, 57, 62, 67, 72, 77, 82] },
  contrabaixo: { gerar: contrabaixo, notas: [29, 34, 39, 44, 49, 54] },
  cordas: { gerar: cordas, notas: [38, 44, 50, 56, 62, 68, 74] },
  acordeao: { gerar: acordeao, notas: [45, 50, 55, 60, 65, 70, 75, 80] },
  bandolim: { gerar: bandolim, notas: [57, 62, 67, 72, 77, 82, 87] },
  sino: { gerar: sinoDeCais, notas: [62] },
  bateria: { gerar: bateria, notas: Object.keys(DURACAO) },
};

const FORCA_ALVO = 0.1;

/** Dobra com suavidade só a ponta do ataque, como faz a fita: menos pico, mesmo corpo. */
function arredondarAtaque(x, teto) {
  const joelho = teto * 0.6, folga = teto - joelho;
  for (let i = 0; i < x.length; i++) {
    const m = Math.abs(x[i]);
    if (m > joelho) x[i] = Math.sign(x[i]) * (joelho + folga * Math.tanh((m - joelho) / folga));
  }
}

const agora = () => (typeof performance === 'undefined' ? Date.now() : performance.now());

export function criarBanco(ctx) {
  const prontas = {}; // instrumento → Map(nota → amostra)
  const fila = [];
  const esperas = [];
  let corrente = null, relogio = 0, gasto = 0;

  for (const [nome, { gerar, notas }] of Object.entries(AMOSTRAS)) {
    prontas[nome] = new Map();
    for (const nota of notas) fila.push({ nome, nota, gerar });
  }
  const faltam = (nome) => corrente?.nome === nome || fila.some((f) => f.nome === nome);

  function guardar({ nome, nota }, r) {
    const f = forca(r.dados, r.sr, ...r.medir);
    arredondarAtaque(r.dados, f * (nome === 'bateria' ? 4.2 : 3.4));
    const buffer = ctx.createBuffer(1, r.dados.length, r.sr);
    buffer.getChannelData(0).set(r.dados);
    prontas[nome].set(nota, { buffer, raiz: nota, laco: r.laco ?? null, ganho: FORCA_ALVO / f });
  }

  function avisar() {
    for (let i = esperas.length - 1; i >= 0; i--) {
      if (esperas[i].nomes.some(faltam)) continue;
      esperas.splice(i, 1)[0].pronto();
    }
  }

  function fatia(limite) {
    const inicio = agora();
    while (agora() - inicio < limite) {
      if (!corrente) {
        const tarefa = fila.shift();
        if (!tarefa) break;
        corrente = { ...tarefa, passo: tarefa.gerar(tarefa.nota) };
      }
      try {
        const r = corrente.passo.next();
        if (r.done) { guardar(corrente, r.value); corrente = null; }
      } catch {
        corrente = null; // uma amostra perdida não cala a trilha: a vizinha cobre
      }
      if (!corrente) avisar();
    }
    gasto += agora() - inicio;
  }

  function andar() {
    relogio = 0;
    // Em segundo plano o temporizador quase para; aí vale trabalhar mais por vez.
    fatia(typeof document !== 'undefined' && document.hidden ? 60 : 7);
    if (fila.length || corrente) relogio = setTimeout(andar, 0);
    else esquecerCaixas();
  }

  return {
    /** Resolve quando os instrumentos pedidos (ou todos) estiverem calculados; os pedidos passam à frente. */
    preparar(nomes = Object.keys(AMOSTRAS)) {
      return new Promise((pronto) => {
        if (!nomes.some(faltam)) { pronto(); return; }
        const ordem = (f) => (nomes.includes(f.nome) ? nomes.indexOf(f.nome) : 99);
        if (nomes.length < Object.keys(AMOSTRAS).length) fila.sort((a, b) => ordem(a) - ordem(b));
        esperas.push({ nomes, pronto });
        if (!relogio) relogio = setTimeout(andar, 0);
      });
    },
    amostra(nome, nota) {
      const notas = prontas[nome];
      if (!notas) return null;
      if (typeof nota === 'string') return notas.get(nota) ?? null;
      let melhor = null;
      for (const a of notas.values()) if (!melhor || Math.abs(a.raiz - nota) < Math.abs(melhor.raiz - nota)) melhor = a;
      return melhor;
    },
    gasto: () => gasto,
    memoria: () => Object.values(prontas).reduce((s, m) => s + [...m.values()].reduce((t, a) => t + a.buffer.length * 4, 0), 0),
  };
}
