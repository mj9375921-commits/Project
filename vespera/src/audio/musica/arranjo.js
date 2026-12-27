// Do papel ao som: transforma uma seção da partitura em eventos com hora, altura e força.
// Função pura (recebe o sorteio), usada pelo maestro e pelo verificador de harmonia.
import { lerLinha, lerHarmonia, abrirAcorde } from './notacao.js';
import { LEVADAS } from './levadas.js';

const REGIAO = { violao: [50, 67], acordeao: [53, 70], cordas: [48, 66], vibrafone: [57, 76], bandolim: [57, 74], contrabaixo: [28, 45] };
const PECA = { T: 'tambor', S: 'surdo', V: 'varre', t: 'toque', M: 'madeira', C: 'caixeta', G: 'ganza', F: 'elo' };
const DOBRA = { tambor: 1, surdo: 0.8, varre: 0.62, toque: 0.5, madeira: 0.6, caixeta: 0.55, ganza: 0.42, elo: 0.4 };

/** Baixo do acorde na região do instrumento, o mais perto possível do anterior. */
function notaDoBaixo(classe, [grave, agudo], perto) {
  let melhor = null;
  for (let m = grave; m <= agudo; m++) if (m % 12 === classe && (melhor === null || Math.abs(m - perto) < Math.abs(melhor - perto))) melhor = m;
  return melhor;
}

/**
 * Lê uma linha de veste, por exemplo "clarinete: melodia -12 v80":
 *   nome = linha da seção · ~nome = levada · +12/-12 = transposição · v80 = volume em % · ?60 = chance de aparecer em %
 */
export function lerVeste(texto) {
  const [inst, resto] = texto.split(':').map((s) => s.trim());
  const [nome, ...opcoes] = resto.split(/\s+/);
  const parte = { inst, nome: nome.replace('~', ''), levada: nome[0] === '~', sobe: 0, volume: 1, chance: 1 };
  for (const o of opcoes) {
    if (/^[+-]\d+$/.test(o)) parte.sobe = Number(o);
    else if (o[0] === 'v') parte.volume = Number(o.slice(1)) / 100;
    else if (o[0] === '?') parte.chance = Number(o.slice(1)) / 100;
  }
  return parte;
}

export function instrumentosDa(faixa, nomeSecao) {
  const usados = new Set();
  for (const veste of faixa.secoes[nomeSecao].vestes) for (const p of veste) usados.add(lerVeste(p).inst);
  return [...usados];
}

export function arranjar(faixa, nomeSecao, indiceVeste, sorteio) {
  const secao = faixa.secoes[nomeSecao];
  const compassos = [].concat(faixa.compasso);
  const { acordes, dur } = lerHarmonia(secao.harmonia, compassos);
  const partes = secao.vestes[indiceVeste].map(lerVeste).filter((p) => p.chance === 1 || sorteio() < p.chance);
  const eventos = [];
  const linhas = {};
  let anacruse = 0;
  const ler = (nome) => (linhas[nome] ??= lerLinha(secao.linhas[nome], compassos));

  // Com quem o acompanhamento não pode brigar: tudo que canta nesta veste.
  const canto = [];
  for (const p of partes) {
    if (p.levada) continue;
    const l = ler(p.nome);
    anacruse = Math.max(anacruse, l.anacruse);
    if (p.inst !== 'contrabaixo') for (const n of l.notas) canto.push({ t: n.t, fim: n.t + n.dur, midi: n.midi + p.sobe });
  }
  const arranha = (a, b) => { const d = Math.abs(a - b); return d === 1 || d === 13; };
  const choca = (midi, t, fim) => canto.some((c) => c.t < fim - 0.01 && c.fim > t + 0.01 && (arranha(c.midi, midi) || c.midi - midi === 25))
    || acompanha.some((c) => Math.min(c.fim, fim) - Math.max(c.t, t) > 0.55 && arranha(c.midi, midi));
  const acompanha = []; // o que os outros acompanhamentos já puseram no papel

  for (const p of partes) {
    if (!p.levada) {
      const { notas } = ler(p.nome);
      notas.forEach((n, i) => {
        const antes = notas[i - 1];
        eventos.push({
          t: n.t, dur: n.curta ? n.dur * 0.45 : n.dur, midi: n.midi + p.sobe, vel: n.vel * p.volume, inst: p.inst, canta: true,
          ligada: !!antes && !antes.curta && Math.abs(antes.t + antes.dur - n.t) < 0.01,
          desliza: n.desliza && antes ? Math.sign(n.midi - antes.midi) : 0, tremulo: n.tremulo,
        });
      });
      continue;
    }
    const levada = LEVADAS[p.nome];
    const forcaLevada = (levada.vol ?? 1) * p.volume * 0.53;
    const regiao = REGIAO[p.inst];
    const regiaoBaixo = p.inst === 'violao' ? [38, 50] : [28, 43];
    let aberto = null, deQuem = null, barra = 0, inicio = 0, baixoAntes = p.inst === 'violao' ? 43 : 35;
    while (inicio < dur - 1e-6) {
      const tamanho = compassos[barra % compassos.length];
      const grade = levada.grades[barra % levada.grades.length].split(/\s+/);
      for (let k = 0; k < grade.length; k++) {
        const t = inicio + k * levada.passo;
        if (t > inicio + tamanho - 1e-6) break;
        const simbolo = grade[k].replace('!', '');
        // Acordes que caem no meio de um passo longo (almofada) também precisam soar.
        const acordesAqui = levada.inteiro ? acordes.filter((a) => a.t >= inicio - 1e-6 && a.t < inicio + tamanho - 1e-6) : [acordes.findLast((a) => a.t <= t + 1e-6)];
        if (simbolo === '.') continue;
        const acento = grade[k].includes('!') ? 1.2 : k === 0 ? 1.06 : 0.9;
        if (p.inst === 'bateria') {
          const peca = PECA[simbolo];
          eventos.push({ t, dur: 0.5, midi: peca, vel: forcaLevada * acento * DOBRA[peca] * 1.4, inst: 'bateria' });
          continue;
        }
        for (const acorde of acordesAqui) {
          const ini = levada.inteiro ? acorde.t : t;
          const fimAcorde = acorde.t + acorde.dur;
          const fim = levada.curto ? ini + levada.curto : fimAcorde;
          if (/^[bBon]$/.test(simbolo)) {
            if (p.inst !== 'violao' && p.inst !== 'contrabaixo') continue; // grade emprestada por um instrumento agudo
            const base = notaDoBaixo(acorde.baixo, regiaoBaixo, (baixoAntes + (regiaoBaixo[0] + regiaoBaixo[1]) / 2) / 2);
            let midi = base;
            if (simbolo === 'B') {
              const quinta = acorde.classes.find((c) => [6, 7].includes((c - acorde.raiz + 12) % 12)) ?? acorde.baixo;
              midi = notaDoBaixo(quinta === acorde.baixo ? acorde.raiz : quinta, regiaoBaixo, base - 2);
            } else if (simbolo === 'o') midi = base + 12;
            else if (simbolo === 'n') {
              const proximo = acordes.find((a) => a.t >= fimAcorde - 1e-6) ?? acordes[0];
              const alvo = notaDoBaixo(proximo.baixo, regiaoBaixo, base);
              if (alvo === base) continue;
              midi = alvo + (alvo > base ? -1 : 1); // chega por semitom, como a baixaria do violão de sete cordas
              if (midi < regiaoBaixo[0]) midi = alvo + 1;
            } else baixoAntes = base;
            // a próxima nota de baixo cala esta
            const seco = levada.curto && !levada.baixoSolto;
            let ate = seco ? fim : fimAcorde;
            if (!seco) for (let j = k + 1; j < grade.length; j++) if (/^[bBon]!?$/.test(grade[j])) { ate = Math.min(ate, inicio + j * levada.passo); break; }
            if (!(p.inst === 'violao' && choca(midi, ini, ini + 0.5))) eventos.push({ t: ini, dur: Math.max(0.2, ate - ini), midi, vel: forcaLevada * acento * 1.06, inst: p.inst, baixo: true });
            continue;
          }
          if (deQuem !== acorde) { aberto = abrirAcorde(acorde, regiao, aberto); deQuem = acorde; }
          let ordem = 0;
          for (const voz of simbolo) {
            const midi = aberto[Number(voz) - 1];
            if (midi === undefined || choca(midi + p.sobe, ini, levada.inteiro ? fim : Math.min(fim, ini + 2))) continue;
            let ate = fim;
            if (!levada.curto && !levada.inteiro) for (let j = k + 1; j < grade.length; j++) if (grade[j].includes(voz)) { ate = Math.min(ate, inicio + j * levada.passo); break; }
            const cheio = simbolo.length > 1 ? 0.82 : 0.95;
            acompanha.push({ t: ini, fim: ate, midi: midi + p.sobe });
            eventos.push({ t: ini, dur: ate - ini, midi: midi + p.sobe, vel: forcaLevada * acento * cheio * (0.94 + 0.12 * (ordem / 3)), inst: p.inst, ordem: ordem++, longa: !!levada.inteiro });
          }
        }
      }
      inicio += tamanho;
      barra++;
    }
  }
  if (faixa.tenso !== 0) tensionar(eventos, acordes, compassos, dur);
  eventos.sort((a, b) => a.t - b.t);
  return { eventos, acordes, dur, anacruse, partes };
}

/**
 * Camada de tensão, escrita sobre a harmonia de qualquer faixa. Entra aos poucos:
 * 1 coração no tambor · 2 baixo pulsando · 3 sexta menor do acorde nas cordas (a nota do tema) · 4 relógio de madeira.
 */
function tensionar(eventos, acordes, compassos, dur) {
  for (let ini = 0, i = 0; ini < dur - 1e-6; ini += compassos[i % compassos.length], i++) {
    const tam = compassos[i % compassos.length];
    const em = (t) => acordes.findLast((a) => a.t <= t + 1e-6);
    for (const [d, v] of [[0, 0.7], [0.5, 0.45]]) eventos.push({ t: ini + d, dur: 0.5, midi: 'tambor', vel: v, inst: 'bateria', camada: 1 });
    if (tam >= 4) eventos.push({ t: ini + 2.5, dur: 0.5, midi: 'surdo', vel: 0.42, inst: 'bateria', camada: 1 });
    for (let t = 0; t < tam - 1e-6; t += 0.5) {
      const a = em(ini + t);
      eventos.push({ t: ini + t, dur: 0.4, midi: notaDoBaixo(a.baixo, [28, 40], 33), vel: t % 1 ? 0.4 : 0.52, inst: 'contrabaixo', camada: 2 });
      if (t % 1 === 0) eventos.push({ t: ini + t, dur: 0.3, midi: t % 2 ? 'caixeta' : 'madeira', vel: 0.34, inst: 'bateria', camada: 4 });
    }
    const a = em(ini);
    if (i % 2 === 1) eventos.push({ t: ini, dur: tam, midi: notaDoBaixo((a.raiz + 8) % 12, [48, 60], 54), vel: 0.4, inst: 'cordas', camada: 3, longa: true });
  }
}
