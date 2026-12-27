// Balbucio dos personagens: um pequeno trato vocal sintético (glote, formantes, nariz e sopro) que lê do texto
// o ritmo, as vogais, a tônica e a pontuação, mas borra o resto. Dá para ouvir quem fala e como, nunca o quê.
import { acaso, limitar, semitons, dB } from './sfx.js';

export const TAXA_VOZ = 24000;
const BLOCO = 48; // 2 ms: passo em que o trato muda de forma
const TETO = 4.6; // segundos: mais que isto deixa de ser voz e vira ruído de fundo

/* ───────────── Do texto às sílabas ───────────── */

const VOGAL = /[aeiouáàâãéêíóôõúü]/;
const FRENTE = /[eiéêí]/;
const ATONAS = new Set('o a os as um uma uns umas de do da dos das em no na nos nas que e se me te lhe com por para pra ou mas ao aos seu sua meu minha num numa pelo pela'.split(' '));
const CLASSE = { p: 'p', t: 't', c: 'k', k: 'k', q: 'k', b: 'b', d: 'd', g: 'g', ğ: 'g', f: 'f', v: 'v', s: 's', z: 'z', ç: 's', x: 'x', j: 'j', m: 'm', n: 'n', l: 'l', r: 'r', w: 'w' };
const LIMPA = { á: 'a', à: 'a', â: 'a', ã: 'a', ê: 'e', í: 'i', ô: 'o', õ: 'o', ú: 'u', ü: 'u' }; // é e ó seguem abertos

/** Separa uma palavra em sílabas: consoante de ataque, vogal, semivogal, nasalidade e tônica. */
export function silabar(palavra) {
  const p = palavra.toLowerCase().replace(/[^a-záàâãéêíóôõúüç]/g, '').replace(/([qg])u(?=[aeoiáâãéêíó])/g, (_, c) => (c === 'q' ? 'k' : 'ğ'));
  const saida = [];
  let ataque = '';
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (!VOGAL.test(c)) { ataque += c; continue; }
    let semi = '', nasal = c === 'ã' || c === 'õ';
    const prox = p[i + 1] ?? '';
    if (nasal && (prox === 'o' || prox === 'e')) { semi = prox === 'o' ? 'u' : 'i'; i++; }
    else if ((prox === 'i' || prox === 'u') && !'iu'.includes(c) && p[i + 2] !== 'n') { semi = prox; i++; }
    if (/[mn]/.test(p[i + 1] ?? '') && !VOGAL.test(p[i + 2] ?? '') && p[i + 2] !== 'h') nasal = true;
    const duas = ataque.slice(-2), uma = ataque.slice(-1);
    const solta = /[pbtdcgfv][rl]$/.test(ataque);
    let classe = CLASSE[solta ? duas[0] : uma] ?? '';
    if (duas === 'nh' || duas === 'lh') classe = duas;
    else if (duas === 'ch') classe = 'x';
    else if (duas === 'rr' || (ataque === 'r' && !saida.length)) classe = 'h';
    else if (uma === 'c' && FRENTE.test(c)) classe = 's';
    else if (uma === 'g' && FRENTE.test(c)) classe = 'j';
    else if (ataque === 's' && saida.length) classe = 'z';
    saida.push({ classe, vogal: LIMPA[c] ?? c, semi, nasal, tonica: false, acento: /[áâéêíóôú]/.test(c) ? 2 : nasal && semi ? 1 : 0 });
    ataque = '';
  }
  if (!saida.length) return saida;
  const grafico = saida.findIndex((s) => s.acento === 2);
  let t = grafico;
  if (t < 0 && saida.length === 1) t = ATONAS.has(p) ? -1 : 0;
  else if (t < 0) t = /(?:[aeo]s?|[ae]m|ens)$/.test(p) && !saida[saida.length - 1].acento ? saida.length - 2 : saida.length - 1;
  if (t >= 0) saida[t].tonica = true;
  const fim = saida[saida.length - 1];
  if (!fim.tonica && !fim.nasal) fim.vogal = { o: 'u', e: 'i' }[fim.vogal] ?? fim.vogal; // “tempo” soa “tempu”
  return saida;
}

/** Frases com sílabas e o sinal que as fecha: ',' '.' '?' '!' ou '…'. */
export function partir(texto) {
  const frases = [];
  const ler = (s) => (s.includes('?') ? '?' : s.includes('!') ? '!' : /…|\.\./.test(s) ? '…' : s.includes('.') ? '.' : ',');
  for (const m of String(texto ?? '').matchAll(/([^.,;:!?…—–()“”"\n]+)([.,;:!?…—–()“”"\s]*)/g)) {
    const silabas = m[1].trim().split(/[\s-]+/).flatMap((p) => silabar(p).map((s, i) => ({ ...s, comeco: i === 0 })));
    if (silabas.length) frases.push({ silabas, fim: ler(m[2] || '.') });
  }
  if (frases.length && frases[frases.length - 1].fim === ',') frases[frases.length - 1].fim = '.';
  return frases;
}

/* ───────────── Elenco ───────────── */

// f0: altura (Hz) · faixa: extensão da melodia (semitons) · trato: escala dos formantes (menor = garganta maior)
// vel: sílabas por segundo · liga: 0 picado, 1 emendado · sopro, rouco, nariz: 0 a 1 · brilho: corte (Hz)
// jeito: desenho da frase · cauda: semitons a mais no fim · arrasta: sílabas finais mais longas
const BASE = { f0: 150, faixa: 5, trato: 1, vel: 6, liga: 0.4, sopro: 0.12, rouco: 0.05, nariz: 0, brilho: 3200, jeito: 'arco', cauda: 0, arrasta: 0, ataque: 1, ganho: 0 };
const ELENCO = {
  iris: { f0: 186, faixa: 3, trato: 1.12, vel: 6.1, liga: 0.12, sopro: 0.07, rouco: 0.1, brilho: 2900, jeito: 'reta', cauda: -1.5 },
  nina: { f0: 318, faixa: 9, trato: 1.34, vel: 7.6, liga: 0.2, sopro: 0.1, rouco: 0, brilho: 4600, jeito: 'saltos', cauda: 1.5 },
  baltazar: { f0: 94, faixa: 7, trato: 0.9, vel: 5, liga: 0.45, sopro: 0.08, rouco: 0.18, brilho: 2700, jeito: 'onda', ataque: 1.25, ganho: 1.5 },
  anatol: { f0: 80, faixa: 3.2, trato: 0.91, vel: 4.1, liga: 0.8, sopro: 0.2, rouco: 0.08, brilho: 1900, jeito: 'queda', cauda: -2, arrasta: 0.5 },
  cassandra: { f0: 204, faixa: 5, trato: 1.14, vel: 5.5, liga: 0.72, sopro: 0.26, rouco: 0, brilho: 2700, jeito: 'arco', ataque: 0.7 },
  zaira: { f0: 232, faixa: 7, trato: 1.2, vel: 6.6, liga: 0.42, sopro: 0.09, rouco: 0, brilho: 4400, jeito: 'onda', cauda: 5 },
  mirta: { f0: 158, faixa: 5, trato: 1.06, vel: 4.7, liga: 0.85, sopro: 0.22, rouco: 0.55, brilho: 2600, jeito: 'onda', arrasta: 0.7, cauda: -1 },
  otavio: { f0: 144, faixa: 6, trato: 1.0, vel: 8, liga: 0.5, sopro: 0.08, rouco: 0.03, nariz: 0.8, brilho: 3300, jeito: 'serrote', cauda: 1 },
  lia: { f0: 214, faixa: 4.5, trato: 1.15, vel: 7.7, liga: 0.15, sopro: 0.08, rouco: 0.04, brilho: 3700, jeito: 'queda', ataque: 1.15 },
  elias: { f0: 102, faixa: 3, trato: 0.97, vel: 4.7, liga: 0.65, sopro: 0.85, rouco: 0.04, brilho: 2300, jeito: 'arco', cauda: -1, arrasta: 0.3, ganho: -3 },
  cardume: { f0: 188, faixa: 5, trato: 1.08, vel: 6, liga: 0.35, sopro: 0.1, rouco: 0.28, brilho: 3000, jeito: 'onda' },
  salina: { f0: 130, faixa: 8, trato: 0.98, vel: 5, liga: 0.6, sopro: 0.1, rouco: 0.02, nariz: 0.35, brilho: 3000, jeito: 'arco', arrasta: 0.6, cauda: 1 },
  pomar: { f0: 224, faixa: 6.5, trato: 1.17, vel: 6.2, liga: 0.55, sopro: 0.2, brilho: 3400, jeito: 'onda', cauda: 1.5 },
  vidro: { f0: 118, faixa: 0.8, trato: 1.08, vel: 5.4, liga: 0.05, sopro: 0.03, rouco: 0, brilho: 3600, jeito: 'reta' },
  coral: { f0: 246, faixa: 6, trato: 1.2, vel: 6.8, liga: 0.4, sopro: 0.24, rouco: 0, brilho: 3700, jeito: 'saltos', cauda: 2 },
  voce_m: { f0: 126, faixa: 4, trato: 1.0, vel: 6, liga: 0.4, sopro: 0.2, brilho: 2500, ganho: -2 },
  voce_f: { f0: 202, faixa: 4, trato: 1.14, vel: 6, liga: 0.4, sopro: 0.2, brilho: 2700, ganho: -2 },
  narrador: { pena: true, vel: 6.5, brilho: 6000, ganho: -5 },
};
const CAPITAES = {
  tal: { f0: 118, faixa: 4.5, trato: 0.97, vel: 5.8, liga: 0.35, sopro: 0.07, rouco: 0.06, brilho: 3000, jeito: 'arco' },
  bor: { f0: 86, faixa: 3.5, trato: 0.92, vel: 4.8, liga: 0.5, sopro: 0.12, rouco: 0.25, brilho: 2200, jeito: 'queda', cauda: -1 },
  mer: { f0: 138, faixa: 6.5, trato: 1.03, vel: 7, liga: 0.35, sopro: 0.07, rouco: 0.02, brilho: 3600, jeito: 'serrote', cauda: 2 },
  liv: { f0: 152, faixa: 6.5, trato: 1.02, vel: 6.2, liga: 0.45, sopro: 0.14, rouco: 0.15, brilho: 3100, jeito: 'onda', cauda: 1 },
  sem: { f0: 112, faixa: 3.5, trato: 0.98, vel: 5.2, liga: 0.7, sopro: 0.4, rouco: 0.5, brilho: 2200, jeito: 'reta', cauda: -1 },
};
const HUMORES = {
  neutro: {},
  feliz: { tom: 1.6, faixa: 1.35, vel: 1.08, brilho: 1.15, cauda: 1 },
  serio: { tom: -0.8, faixa: 0.7, vel: 0.92, brilho: 0.92, cauda: -0.5 },
  bravo: { tom: 1, faixa: 1.3, vel: 1.13, brilho: 1.3, liga: 0.5, ataque: 1.5, rouco: 0.12, ganho: 2, cauda: -2 },
  triste: { tom: -1.5, faixa: 0.6, vel: 0.76, brilho: 0.75, liga: 1.4, sopro: 0.15, ganho: -2, cauda: -2 },
  surpreso: { tom: 3, faixa: 1.55, vel: 1.05, brilho: 1.15, sopro: 0.05, cauda: 2.5 },
};

function perfil(id, humor) {
  const nome = String(id ?? '');
  const cap = /^cap_(tal|bor|mer|liv|sem)(\d?)/.exec(nome);
  let v = ELENCO[nome] ?? (nome === 'voce' ? ELENCO.voce_m : null);
  if (cap) {
    v = CAPITAES[cap[1]];
    if (cap[2] === '2') v = { ...v, f0: v.f0 * 1.52, trato: v.trato * 1.13, vel: v.vel * 1.05 };
  }
  if (!v) { // desconhecido (ou 'capitao'): sempre a mesma voz para o mesmo nome
    let h = 7;
    for (let i = 0; i < nome.length; i++) h = Math.imul(h ^ nome.charCodeAt(i), 16777619);
    const q = acaso(h);
    v = { f0: q.entre(98, 200), trato: q.entre(0.95, 1.12), vel: q.entre(5.2, 6.8), rouco: q.entre(0, 0.25) };
  }
  const h = HUMORES[humor] ?? HUMORES.neutro;
  const c = { ...BASE, ...v };
  return {
    ...c,
    f0: c.f0 * semitons(h.tom ?? 0), faixa: c.faixa * (h.faixa ?? 1), vel: c.vel * (h.vel ?? 1), brilho: c.brilho * (h.brilho ?? 1),
    liga: limitar(c.liga * (h.liga ?? 1), 0, 0.95), ataque: c.ataque * (h.ataque ?? 1), ganho: c.ganho + (h.ganho ?? 0),
    rouco: Math.min(0.7, c.rouco + (h.rouco ?? 0)), sopro: Math.min(0.95, c.sopro + (h.sopro ?? 0)), cauda: c.cauda + (h.cauda ?? 0),
    triste: humor === 'triste', surpreso: humor === 'surpreso',
  };
}

/* ───────────── Partitura: do texto aos gestos da boca ───────────── */

// Formantes das vogais orais do português (voz masculina de referência, Hz).
const FORMA = { a: [690, 1290, 2520], é: [540, 1800, 2520], e: [410, 2030, 2620], i: [290, 2230, 2980], ó: [570, 930, 2480], o: [415, 870, 2450], u: [315, 760, 2380] };
// Consoante: [duração, voz, ruído, Hz do ruído, F2 de partida, nariz]
const BOCA = {
  '': [0.012, 0.25, 0, 0, 0, 0], p: [0.05, 0, 0.12, 900, 900, 0], t: [0.048, 0, 0.16, 3300, 1750, 0], k: [0.052, 0, 0.16, 1700, 1500, 0],
  b: [0.04, 0.22, 0.03, 700, 850, 0], d: [0.036, 0.24, 0.04, 2600, 1700, 0], g: [0.04, 0.22, 0.04, 1500, 1500, 0],
  f: [0.055, 0, 0.13, 2400, 950, 0], v: [0.042, 0.3, 0.05, 2200, 950, 0], s: [0.058, 0, 0.2, 4300, 1700, 0], z: [0.042, 0.3, 0.08, 4100, 1700, 0],
  x: [0.058, 0, 0.21, 2600, 1900, 0], j: [0.045, 0.32, 0.09, 2500, 1900, 0], h: [0.045, 0.1, 0.16, 1200, 1300, 0],
  m: [0.05, 0.5, 0, 0, 950, 1], n: [0.045, 0.5, 0, 0, 1700, 1], nh: [0.055, 0.5, 0, 0, 2100, 1],
  l: [0.034, 0.5, 0, 0, 1350, 0], lh: [0.045, 0.45, 0, 0, 2050, 0], r: [0.022, 0.25, 0, 0, 1550, 0], w: [0.035, 0.45, 0, 0, 750, 0],
};
const PAUSA = { ',': 0.13, '.': 0.24, '?': 0.24, '!': 0.24, '…': 0.36 };

/** Desenho da melodia dentro da frase (x de 0 a 1), em frações da faixa da voz. */
function desenho(jeito, x, k, q) {
  if (jeito === 'reta') return 0.12 - 0.3 * x;
  if (jeito === 'queda') return 0.5 - 0.95 * x;
  if (jeito === 'saltos') return (k % 2 ? 0.34 : -0.26) + 0.12 * x + q.entre(-0.14, 0.14);
  if (jeito === 'onda') return 0.34 * Math.sin(1.1 + 5.2 * x) - 0.12 * x;
  if (jeito === 'serrote') return [0.3, -0.05, -0.3][k % 3] - 0.15 * x;
  return 0.42 * Math.sin(Math.PI * Math.min(1, x * 1.15)) - 0.32 * x;
}

/** Escolhe quantas sílabas cabem no tempo de leitura e transforma cada uma em gestos. */
export function escrever(texto, voz, q) {
  const letras = String(texto ?? '').length;
  const teto = Math.max(0.3, Math.min(0.5 + letras * 0.042, 0.35 + letras / 17, TETO));
  const frases = partir(texto);
  const passo = 1 / voz.vel;
  let natural = 0;
  for (const f of frases) natural += f.silabas.length * passo + PAUSA[f.fim];
  const guarda = limitar(teto / Math.max(natural, 0.01), 0.6, 1); // texto longo: engole parte das átonas
  const lista = [];
  let gasto = 0, credito = 1;
  for (const f of frases) {
    if (gasto > teto * 0.8 && lista.length) break;
    const cabe = [];
    for (const s of f.silabas) {
      credito += guarda;
      if (!s.tonica && !s.comeco && credito < 1) continue;
      credito = Math.min(1, credito - 1);
      if (gasto + passo * 1.4 > teto && (cabe.length || lista.length)) break;
      cabe.push(s);
      gasto += passo * (s.tonica ? 1.18 : 0.9);
    }
    if (!cabe.length) break;
    lista.push({ silabas: cabe, fim: f.fim });
    gasto += PAUSA[f.fim];
  }
  if (lista.length) lista[lista.length - 1].fim = frases[frases.length - 1].fim;

  const gestos = [];
  const escala = Math.min(1.25, passo / 0.16);
  const F = (v) => FORMA[v].map((f) => f * voz.trato);
  lista.forEach((frase, nf) => {
    const { silabas, fim } = frase;
    const n = silabas.length;
    const ultTonica = Math.max(0, silabas.map((s) => s.tonica).lastIndexOf(true));
    const derradeira = nf === lista.length - 1;
    const animo = 1 - 0.06 * nf;
    silabas.forEach((s, k) => {
      const x = n > 1 ? k / (n - 1) : 0.5;
      const cadencia = k >= ultTonica && k >= n - 3;
      let tom = voz.faixa * animo * desenho(voz.jeito, x, k, q) + voz.faixa * 0.05 * q.entre(-1, 1);
      if (s.tonica) tom += voz.faixa * q.entre(0.2, 0.34);
      let desliza = s.tonica ? -0.08 * voz.faixa : -0.12 * voz.faixa;
      if (cadencia) {
        const alcance = Math.max(2.4, voz.faixa);
        if (fim === '?') { tom += alcance * (0.35 + 0.35 * (k - ultTonica)); desliza = alcance * 0.55; }
        else if (fim === '!') { tom += alcance * (k === ultTonica ? 0.4 : -0.2); desliza = -alcance * 0.4; }
        else if (fim === '…') { tom -= alcance * 0.15; desliza = -alcance * 0.12; }
        else if (fim === ',') { tom += alcance * 0.14; desliza = alcance * 0.1; }
        else { tom -= alcance * 0.28; desliza = -alcance * 0.3; }
        if (k === n - 1 && derradeira && fim !== '?') { tom += voz.cauda * 0.4; desliza += voz.cauda * 0.6; }
      }
      if (voz.surpreso && k === 0 && nf === 0) { tom += 2; desliza = 3; }
      if (voz.triste) desliza -= 0.8;
      const [dc, vc, ruido, hz, f2, nariz] = BOCA[s.classe] ?? BOCA[''];
      const alvo = F(s.vogal);
      let dura = passo * (s.tonica ? 1.2 : 0.88) * q.vario(0.09 + voz.arrasta * 0.12);
      if (k === n - 1) dura *= 1.22 + voz.arrasta * 0.6 + (fim === '…' ? 0.45 : 0);
      const c = Math.min(dc * escala, dura * 0.45);
      const forca = (s.tonica ? 1 : 0.72) * q.entre(0.88, 1.06) * (k === n - 1 && !s.tonica ? 0.75 : 1);
      if (voz.pena) {
        gestos.push({ d: dura * 0.62, voz: 0, sopro: 0, ruido: 0.7 * forca, hz: q.entre(2300, 4300), F: alvo, nariz: 0, tom: 0 });
        gestos.push({ d: dura * 0.38, voz: 0, sopro: 0, ruido: 0.05, hz: 3000, F: alvo, nariz: 0, tom: 0 });
        return;
      }
      const lugar = [290 * voz.trato, (f2 || alvo[1] / voz.trato) * voz.trato, alvo[2]];
      const surda = !vc && ruido;
      if (surda && 'ptk'.includes(s.classe)) gestos.push({ d: c * 0.66, voz: 0, sopro: 0, ruido: 0, hz, F: lugar, nariz: 0, tom });
      gestos.push({ d: surda && 'ptk'.includes(s.classe) ? c * 0.34 : c, voz: vc * forca, sopro: surda ? 0.12 : 0, ruido: ruido * forca * voz.ataque, hz, F: lugar, nariz: Math.max(nariz, voz.nariz * 0.6), tom });
      const resto = dura - c, nas = s.nasal ? 0.85 : voz.nariz;
      const solta = Math.min(0.03, resto * 0.25);
      gestos.push({ d: resto * 0.52, voz: forca, sopro: 1, ruido: 0, hz: 0, F: alvo, nariz: nas, tom });
      gestos.push({ d: resto * 0.48 - solta, voz: forca * 0.88, sopro: 1, ruido: 0, hz: 0, F: s.semi ? F(s.semi) : alvo, nariz: nas, tom: tom + desliza });
      gestos.push({ d: solta, voz: forca * 0.8 * voz.liga, sopro: voz.liga, ruido: 0, hz: 0, F: s.semi ? F(s.semi) : alvo, nariz: nas, tom: tom + desliza });
    });
    const ult = gestos[gestos.length - 1];
    gestos.push({ ...ult, d: (derradeira ? 0.09 : PAUSA[fim] * q.vario(0.15)), voz: 0, sopro: 0, ruido: 0 });
  });
  return gestos;
}

/* ───────────── O trato vocal ───────────── */

/** Devolve uma função que entrega o próximo pedaço de som, ou null quando a fala acabou. */
function cantarolar(gestos, voz, q, calibre = 1) {
  const sr = TAXA_VOZ;
  const kF = 1 - Math.exp(-2 / 15), kA = 1 - Math.exp(-2 / 7), kT = 1 - Math.exp(-2 / 26);
  const abre = voz.sopro > 0.5 ? 0.8 : 0.62;
  const tilt = 1 - Math.exp(-2 * Math.PI * 4200 * voz.ataque / sr);
  const suave = 1 - Math.exp(-2 * Math.PI * Math.min(voz.brilho * 1.3, 10000) / sr);
  const corpo = 1 - Math.exp(-2 * Math.PI * 800 / sr);
  const graves = 2 * Math.PI * (voz.f0 > 150 ? 95 : 55) / sr;
  const presenca = voz.f0 < 135 ? 3.6 : 2.1;
  const nivel = dB(voz.ganho) * calibre;
  const fHz = [0, 0, 0, Math.min(3550 * voz.trato, 8000)];
  const bw = [75, 95, 140, 240];
  const A = new Float64Array(4), B = new Float64Array(4), C = new Float64Array(4), y1 = new Float64Array(4), y2 = new Float64Array(4);
  let ig = 0, resta = 0, g = null, av = 0, ah = 0, af = 0, tom = 0, nariz = 0, hz = 2000;
  let fase = 0, tremor = 1, brilhoCiclo = 1, par = 0, inclina = 0, saiu = 0, saiu2 = 0, s1 = 0, s2 = 0, nx1 = 0, nx2 = 0, ny1 = 0, ny2 = 0, dc = 0, dc2 = 0, peito = 0, primeiro = true, vib = q() * 6;
  let rnd = (q() * 4294967296) | 0;

  return (blocos) => {
    if (ig >= gestos.length && resta <= 0) return null;
    const x = new Float32Array(blocos * BLOCO);
    let n = 0;
    for (let b = 0; b < blocos; b++) {
      while (resta <= 0) {
        if (ig >= gestos.length) return x.subarray(0, n);
        g = gestos[ig++];
        resta += g.d * sr / BLOCO;
        if (g.hz) hz = g.hz;
        if (primeiro) { primeiro = false; tom = g.tom; for (let k = 0; k < 3; k++) fHz[k] = g.F[k]; }
      }
      resta -= 1;
      for (let k = 0; k < 3; k++) fHz[k] += (g.F[k] - fHz[k]) * kF;
      tom += (g.tom - tom) * kT;
      nariz += (g.nariz - nariz) * kF;
      const av0 = av, ah0 = ah, af0 = af;
      av += (g.voz * (1 - 0.9 * voz.sopro) - av) * kA;
      ah += (g.sopro * g.voz * voz.sopro - ah) * kA;
      af += (g.ruido - af) * kA * 1.6;
      vib += 0.066;
      const f0 = voz.f0 * semitons(tom + 0.12 * Math.sin(vib));
      for (let k = 0; k < 4; k++) {
        const larg = bw[k] * (k === 0 ? 1 + nariz * 1.1 + voz.sopro : 1);
        C[k] = -Math.exp(-2 * Math.PI * larg / sr);
        B[k] = 2 * Math.exp(-Math.PI * larg / sr) * Math.cos(2 * Math.PI * Math.min(fHz[k], 10500) / sr);
        A[k] = 1 - B[k] - C[k];
      }
      // Nariz: um polo fixo e um zero que se afasta dele quanto mais fanha a voz.
      const fp = 285 * voz.trato, fz = fp * (1 + 1.25 * nariz);
      const rp = Math.exp(-Math.PI * 100 / sr), pc = -rp * rp, pb = 2 * rp * Math.cos(2 * Math.PI * fp / sr), pa = 1 - pb - pc;
      const zb = 2 * rp * Math.cos(2 * Math.PI * fz / sr), za = 1 / (1 - zb - pc), claro = 1 + 3 * nariz;
      const gs = Math.tan(Math.PI * hz / sr), kq = 0.7, ga = 1 / (1 + gs * (gs + kq)), gb = gs * ga, gc = gs * gb;
      const dv = (av - av0) / BLOCO, dh = (ah - ah0) / BLOCO, dfr = (af - af0) / BLOCO;
      let a = av0, h = ah0, fr = af0;
      const oq = abre;
      for (let i = 0; i < BLOCO; i++) {
        a += dv; h += dh; fr += dfr;
        const dp = f0 * tremor / sr;
        fase += dp;
        if (fase >= 1) {
          fase -= 1;
          par ^= 1;
          rnd = (Math.imul(rnd, 1664525) + 1013904223) | 0;
          const r = rnd * 4.656612873077393e-10;
          tremor = 1 + r * (0.006 + 0.05 * voz.rouco);
          brilhoCiclo = 1 - (par ? 0.55 * voz.rouco : 0) - Math.abs(r) * (0.04 + 0.25 * voz.rouco);
        }
        rnd = (Math.imul(rnd, 1664525) + 1013904223) | 0;
        const r = rnd * 4.656612873077393e-10;
        let glote = 0;
        if (fase < oq) { const u = fase / oq; glote = u * (2 - 3 * u); }
        const antes = (oq - fase) / dp;
        if (antes > 0 && antes < 1) glote += 0.5 * (1 - antes) * (1 - antes);
        else if (antes <= 0 && antes > -1) glote -= 0.5 * (1 + antes) * (1 + antes);
        inclina += (glote * brilhoCiclo - inclina) * tilt;
        let v = inclina * a + r * h * (fase < oq ? 0.5 : 0.24);
        const nz = (v - zb * nx1 - pc * nx2) * za * claro;
        nx2 = nx1; nx1 = v;
        v = pa * nz + pb * ny1 + pc * ny2;
        ny2 = ny1; ny1 = v;
        for (let k = 0; k < 4; k++) { v = A[k] * v + B[k] * y1[k] + C[k] * y2[k]; y2[k] = y1[k]; y1[k] = v; }
        const v3 = r - s2, b1 = ga * s1 + gb * v3, b2 = s2 + gb * s1 + gc * v3;
        s1 = 2 * b1 - s1; s2 = 2 * b2 - s2;
        peito += (v - peito) * corpo;
        v += (v - peito) * presenca + b1 * kq * fr * 0.55; // presença: é o que faz a voz existir em caixinha de celular
        saiu += (v - saiu) * suave;
        saiu2 += (saiu - saiu2) * suave;
        dc += (saiu2 - dc) * graves;
        v = (saiu2 - dc) * nivel;
        dc2 += (v - dc2) * graves;
        x[n++] = 0.32 * Math.tanh((v - dc2) / 0.32); // harmônico que cruza um formante não pode saltar
      }
    }
    return x;
  };
}

const calibres = new Map();
/** Gargantas diferentes soam mais ou menos fortes: cada voz canta uma amostra muda e é trazida ao mesmo nível. */
function calibrar(id) {
  if (!calibres.has(id)) {
    const voz = perfil(id, 'neutro'), q = acaso(5);
    const x = cantarolar(escrever('A barca vermelha segue.', voz, q), voz, q, 0.01)(420);
    let soma = 0, n = 0;
    for (let i = 0; i < x.length; i++) { const v = x[i] * x[i]; if (v > 1e-11) { soma += v; n++; } }
    calibres.set(id, 0.00085 * dB(voz.ganho) / Math.sqrt(soma / Math.max(1, n) || 1));
  }
  return calibres.get(id);
}

/** Fala inteira num só pedaço de memória, aos poucos: é a multidão da cidade, e serve para medir. */
export function* sintetizar(id, texto, { humor = 'neutro', semente = 1 } = {}) {
  const q = acaso(semente), voz = perfil(id, humor);
  const proximo = cantarolar(escrever(texto, voz, q), voz, q, calibrar(id));
  const partes = [];
  for (let p = proximo(120); p; p = proximo(120)) { partes.push(p); yield; }
  const x = new Float32Array(partes.reduce((s, p) => s + p.length, 0));
  let i = 0;
  for (const p of partes) { x.set(p, i); i += p.length; }
  return x;
}

/* ───────────── Quem põe a voz no ar ───────────── */

const EMENDA = 192; // 8 ms de sobreposição entre pedaços, para a junção nunca estalar
const PEDACO = 110; // blocos por pedaço: 0,22 s
const DIANTEIRA = 0.6;

export function criarVozes({ ctx, saida, aoFalar, aoCalar }) {
  let atual = null;
  let impulso = null;

  const bi = (tipo, f, q = 0.7, g = 0) => { const n = ctx.createBiquadFilter(); n.type = tipo; n.frequency.value = f; n.Q.value = q; n.gain.value = g; return n; };

  /** Liga a fala à sala em que ela acontece; devolve os nós a soltar no fim. */
  function ambientar(ganho, lugar) {
    if (lugar === 'radio' || lugar === 'telefone') {
      const nos = lugar === 'radio' ? [bi('highpass', 420), bi('peaking', 1300, 1, 5), bi('lowpass', 2700)] : [bi('highpass', 330), bi('peaking', 950, 0.9, 3), bi('lowpass', 3200)];
      nos.reduce((de, para) => { de.connect(para); return para; }, ganho).connect(saida);
      return nos;
    }
    ganho.connect(saida);
    if (lugar !== 'conselho' && lugar !== 'palacio') return [];
    if (!impulso) {
      const n = Math.round(ctx.sampleRate * 0.9), q = acaso(21);
      impulso = ctx.createBuffer(2, n, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = impulso.getChannelData(c); let m = 0; for (let i = 0; i < n; i++) { const t = i / n; m += ((q() * 2 - 1) - m) * (0.5 - 0.38 * t); d[i] = m * Math.exp(-6 * t) * Math.min(1, i / 400); } }
    }
    const sala = ctx.createConvolver(), molhado = ctx.createGain();
    sala.buffer = impulso;
    molhado.gain.value = 0.35;
    ganho.connect(sala).connect(molhado).connect(saida);
    return [sala, molhado];
  }

  function falar(id, texto, { humor = 'neutro', lugar } = {}) {
    atual?.();
    const q = acaso((Math.random() * 4294967296) >>> 0), voz = perfil(id, humor);
    const gestos = escrever(texto, voz, q);
    if (!gestos.length) return null;
    const proximo = cantarolar(gestos, voz, q, calibrar(id));
    const duracao = gestos.reduce((s, g) => s + g.d, 0);
    const ganho = ctx.createGain();
    const sala = ambientar(ganho, lugar);
    const fontes = new Set();
    let hora = ctx.currentTime + 0.03, rabo = null, timer = 0, acabou = false, morta = false;

    const limpar = () => { ganho.disconnect(); sala.forEach((n) => n.disconnect()); };
    const encaixar = (x, ultimo) => {
      const n0 = rabo ? EMENDA : 0;
      const buffer = ctx.createBuffer(1, n0 + x.length, TAXA_VOZ), d = buffer.getChannelData(0);
      if (rabo) for (let i = 0; i < EMENDA; i++) d[i] = rabo[i] * (i / EMENDA);
      d.set(x, n0);
      rabo = ultimo ? null : x.slice(-EMENDA);
      if (!ultimo) for (let i = 0; i < EMENDA; i++) d[d.length - EMENDA + i] *= 1 - i / EMENDA;
      const fonte = ctx.createBufferSource();
      fonte.buffer = buffer;
      fonte.connect(ganho);
      fontes.add(fonte);
      fonte.onended = () => { fonte.disconnect(); fontes.delete(fonte); if (acabou && !fontes.size) { limpar(); if (atual === calar) atual = null; } };
      if (hora < ctx.currentTime + 0.01) hora = ctx.currentTime + 0.03; // a página engasgou: vira uma pausa de fala
      fonte.start(Math.max(ctx.currentTime, hora - n0 / TAXA_VOZ));
      hora += x.length / TAXA_VOZ;
    };
    let guardado = proximo(PEDACO);
    const alimentar = () => {
      try {
        while (!morta && !acabou && hora - ctx.currentTime < DIANTEIRA) {
          const depois = proximo(PEDACO);
          acabou = !depois || !depois.length;
          encaixar(guardado, acabou);
          guardado = depois;
        }
      } catch { acabou = true; }
      if (!morta && !acabou) timer = setTimeout(alimentar, 90);
    };
    function calar() {
      if (morta) return;
      morta = true;
      clearTimeout(timer);
      if (atual === calar) atual = null;
      const t = ctx.currentTime;
      if (!fontes.size) { limpar(); return; }
      acabou = true;
      ganho.gain.setTargetAtTime(0, t, 0.009);
      for (const f of fontes) f.stop(t + 0.07);
      aoCalar?.();
    }
    atual = calar;
    alimentar();
    aoFalar?.(duracao);
    return calar;
  }

  return { falar, calar: () => atual?.() };
}
