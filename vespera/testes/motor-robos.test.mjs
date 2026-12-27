import test from 'node:test';
import assert from 'node:assert/strict';
import { medir, procurarFinais } from '../ferramentas/robos.mjs';
import { conteudo } from '../src/engine/conteudo.js';

test('os 14 finais são alcançáveis', () => {
  const placar = procurarFinais(20);
  assert.equal(Object.keys(placar).length, 14);
  assert.deepEqual(Object.entries(placar).filter(([, n]) => !n), []);
});

test('o desleixado atravessa as crises de Povo, Tesouro, relações e escassez', () => {
  const vistas = new Set(medir('desleixado', 'diplomata', 40).jogos.flatMap((j) => j.cenas));
  const faltam = conteudo().EVENTOS_CRISE.map((ev) => ev.id).filter((id) => !id.startsWith('crise_tensao') && !vistas.has(id));
  assert.deepEqual(faltam, []);
});
