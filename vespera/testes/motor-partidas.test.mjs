import test from 'node:test';
import assert from 'node:assert/strict';
import { validarSalvo, passo } from '../src/engine/index.js';
import { usarConteudo } from '../src/engine/conteudo.js';
import { aoAcaso, clonar, jogar, partida, sorteador } from './apoio-motor.mjs';

const na = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
function conferirFaixas(e) {
  assert.ok(na(e.povo, 0, 100) && na(e.tensao, 0, 100) && Number.isInteger(e.tesouro));
  Object.values(e.rel).forEach((v) => assert.ok(na(v, 0, 100)));
  Object.values(e.estoque).flatMap((x) => Object.values(x)).forEach((v) => assert.ok(na(v, 0, 10)));
  Object.values(e.arsenal).forEach((v) => assert.ok(na(v, 0, 10)));
  Object.values(e.armazem).forEach((v) => assert.ok(na(v, 0, 6)));
  Object.values(e.cartas).forEach((v) => assert.ok(na(v, 0, 9)));
}

/** Só o que sobrevive a uma ida e volta por JSON: nada de undefined, NaN ou zero negativo. */
function sobrevive(v) {
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return true;
  if (typeof v === 'number') return Number.isFinite(v) && !Object.is(v, -0);
  return typeof v === 'object' && Object.values(v).every(sobrevive);
}

const LIXO = /NaN|undefined|\[object|\{[^"}]*\|/;
function maratona(quantas, base) {
  for (let i = 0; i < quantas; i++) {
    const dificuldade = ['historia', 'diplomata', 'vespera'][i % 3];
    const e = partida(base + i, { dificuldade, genero: i % 2 ? 'f' : 'm' });
    jogar(e, aoAcaso(sorteador(base + i)), undefined, (estado, r) => {
      conferirFaixas(estado);
      if (!sobrevive(estado)) assert.deepEqual(clonar(estado), estado);
      if (i % 25 === 0) { const cru = JSON.stringify(estado); assert.equal(JSON.stringify(validarSalvo(JSON.parse(cru))), cru); }
      const visto = JSON.stringify([passo(estado), r]);
      const lixo = visto.search(LIXO);
      if (lixo >= 0) assert.fail(`texto com sobra: ${visto.slice(Math.max(0, lixo - 60), lixo + 60)}`);
    });
    assert.ok(e.fim && e.historico.length);
  }
}

test('300 partidas aleatórias com o conteúdo real', () => maratona(300, 5000));
test('60 partidas aleatórias sem conteúdo nenhum', () => { usarConteudo({}); try { maratona(60, 9000); } finally { usarConteudo(); } });

test('salvar e recarregar a cada passo não muda o destino', () => {
  for (const seed of [41, 42, 43]) {
    const direta = jogar(partida(seed), aoAcaso(sorteador(seed)));
    let e = partida(seed);
    const rnd = sorteador(seed);
    while (passo(e).tipo !== 'fim') {
      let andou = false;
      jogar(e, aoAcaso(rnd), () => { if (andou) return true; andou = true; return false; });
      e = validarSalvo(clonar(e));
    }
    assert.deepEqual(e, direta);
  }
});
