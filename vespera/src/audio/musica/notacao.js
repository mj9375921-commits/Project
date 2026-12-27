// Leitura das partituras.
//
// LINHA   "mp D4:1 | Bb4:1.5 A4:.5 F4:1 | r:3"
//   nota:duração em tempos · r = pausa · D3+F3 = notas juntas · | = barra (compasso inicial incompleto é anacruse)
//   sinais depois da duração: ' curta  ^ acento  ~ desliza até a nota  * trêmulo
//   dinâmica: pp p mp mf f ff, e < que cresce (ou diminui) até a próxima dinâmica
// CIFRAS  "Dm9 | A7/C# | Em7b5:1 A7b9:2" (sem duração, o acorde enche o compasso)

const CLASSE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const DINAMICA = { pp: 0.34, p: 0.46, mp: 0.58, mf: 0.7, f: 0.83, ff: 0.95 };

export function altura(nome) {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(nome);
  if (!m) throw new Error(`nota ilegível: ${nome}`);
  return CLASSE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (Number(m[3]) + 1);
}

/** compassos: lista de durações que se repete (3 em valsa; 4 e 3 na marcha torta). */
export function lerLinha(texto, compassos) {
  const barras = texto.trim().split('|').map((b) => b.trim().split(/\s+/).filter(Boolean));
  const medir = (b) => b.reduce((s, k) => s + (k.includes(':') ? parseFloat(k.split(':')[1]) : 0), 0);
  const primeira = medir(barras[0]);
  const anacruse = primeira < compassos[0] - 1e-6 ? primeira : 0;
  let t = -anacruse, nivel = DINAMICA.mf, rampa = -1;
  const notas = [];
  const erros = [];
  barras.forEach((barra, i) => {
    const esperado = compassos[(anacruse ? i - 1 : i) % compassos.length];
    const tem = medir(barra);
    // Só a última barra pode ficar curta: ela cede lugar à anacruse da seção seguinte.
    if (!(i === 0 && anacruse) && Math.abs(tem - esperado) > 1e-6 && !(i === barras.length - 1 && tem < esperado)) erros.push(`compasso ${i + 1}: ${tem} em vez de ${esperado}`);
    for (const k of barra) {
      if (k in DINAMICA) {
        const novo = DINAMICA[k];
        if (rampa >= 0) for (let j = rampa; j < notas.length; j++) notas[j].vel = nivel + ((novo - nivel) * (j - rampa)) / (notas.length - rampa);
        rampa = -1;
        nivel = novo;
        continue;
      }
      if (k === '<') { rampa = notas.length; continue; }
      const [quem, resto] = k.split(':');
      const dur = parseFloat(resto);
      const sinais = resto.replace(/[\d./]/g, '');
      if (quem !== 'r') for (const nome of quem.split('+')) {
        notas.push({ t, dur, midi: altura(nome), vel: nivel * (sinais.includes('^') ? 1.18 : 1), curta: sinais.includes("'"), desliza: sinais.includes('~'), tremulo: sinais.includes('*') });
      }
      t += dur;
    }
  });
  return { notas, anacruse, fim: t, erros };
}

const QUALIDADE = {
  '': [0, 4, 7], m: [0, 3, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 7: [0, 4, 10, 7], m7: [0, 3, 10, 7], maj7: [0, 4, 11, 7],
  9: [0, 4, 10, 2, 7], m9: [0, 3, 10, 2, 7], maj9: [0, 4, 11, 2, 7], '7b9': [0, 4, 10, 1, 7], m7b5: [0, 3, 10, 6], dim7: [0, 3, 6, 9],
  '7sus4': [0, 5, 10, 7], sus2: [0, 2, 7], add9: [0, 4, 2, 7], madd9: [0, 3, 2, 7],
};

/** Acorde: raiz, baixo e classes de altura, das mais importantes para as dispensáveis. */
export function lerAcorde(cifra) {
  const m = /^([A-G](?:#|b)?)([^/]*)(?:\/([A-G](?:#|b)?))?$/.exec(cifra);
  if (!m || !(m[2] in QUALIDADE)) throw new Error(`cifra ilegível: ${cifra}`);
  const raiz = altura(m[1] + '4') % 12;
  return { cifra, raiz, baixo: m[3] ? altura(m[3] + '4') % 12 : raiz, classes: QUALIDADE[m[2]].map((g) => (raiz + g) % 12) };
}

export function lerHarmonia(texto, compassos) {
  const acordes = [];
  let t = 0;
  texto.trim().split('|').forEach((barra, i) => {
    const total = compassos[i % compassos.length];
    const itens = barra.trim().split(/\s+/);
    let soma = 0;
    for (const item of itens) {
      const [cifra, d] = item.split(':');
      const dur = d ? parseFloat(d) : total / itens.length;
      acordes.push({ t: t + soma, dur, ...lerAcorde(cifra) });
      soma += dur;
    }
    if (Math.abs(soma - total) > 1e-6) throw new Error(`harmonia: compasso ${i + 1} soma ${soma}`);
    t += total;
  });
  return { acordes, dur: t };
}

/**
 * Distribui o acorde em quatro vozes na região pedida, andando o mínimo a partir da posição anterior.
 * É daqui que vem a condução de vozes dos acompanhamentos.
 */
export function abrirAcorde(acorde, [grave, agudo], anterior) {
  const essenciais = acorde.classes.slice(1, 3);
  const candidatas = [];
  for (let m = grave; m <= agudo; m++) if (acorde.classes.includes(m % 12)) candidatas.push(m);
  let melhor = null, custoMelhor = Infinity;
  const v = [0, 0, 0, 0];
  const n = candidatas.length;
  for (let a = 0; a < n - 3; a++) for (let b = a + 1; b < n - 2; b++) for (let c = b + 1; c < n - 1; c++) for (let d = c + 1; d < n; d++) {
    v[0] = candidatas[a]; v[1] = candidatas[b]; v[2] = candidatas[c]; v[3] = candidatas[d];
    let custo = 0;
    for (const e of essenciais) if (!v.some((x) => x % 12 === e)) custo += 14;
    custo += (4 - new Set(v.map((x) => x % 12)).size) * 4;
    for (let i = 0; i < 3; i++) {
      const salto = v[i + 1] - v[i];
      if (salto === 1) custo += v[i] < 58 ? 12 : 6;
      else if (salto === 2 && v[i] < 54) custo += 6;
      else if (salto > 9) custo += 5;
    }
    for (let i = 0; i < 2; i++) for (let j = i + 2; j < 4; j++) if (v[j] - v[i] === 13) custo += 16; // nona menor arranha
    if (v[3] - v[0] > 17) custo += 6;
    if (anterior) for (let i = 0; i < 4; i++) custo += Math.abs(v[i] - anterior[i]) * 0.9;
    else custo += Math.abs((v[0] + v[3]) / 2 - (grave + agudo) / 2) * 0.6;
    if (custo < custoMelhor) { custoMelhor = custo; melhor = v.slice(); }
  }
  return melhor ?? candidatas.slice(0, 4);
}
