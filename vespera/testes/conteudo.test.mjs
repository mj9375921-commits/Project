import test from 'node:test';
import assert from 'node:assert/strict';
import { REAL, validar } from '../ferramentas/validar.mjs';

test('todo o conteúdo respeita o contrato', () => assert.deepEqual(validar().erros, []));

test('o validador enxerga os erros que promete', () => {
  const evento = (extra) => ({ id: 'x', momento: 'manha', quando: { dia: 1 }, lugar: 'gabinete', falas: [{ quem: 'iris', humor: 'serio', texto: 'Oi.' }], ...extra });
  const novos = (pacote) => { const antes = new Set(validar().erros); return validar({ ...REAL, ...pacote }).erros.filter((x) => !antes.has(x)).join('\n'); };
  const com = (extra) => novos({ EVENTOS_AVULSOS: [...REAL.EVENTOS_AVULSOS, evento({ id: 'x_teste', ...extra })] });
  assert.equal(com({}), '');
  assert.match(com({ lugar: 'praia' }), /lugar desconhecido/);
  assert.match(com({ quando: { luas: 2 } }), /condição desconhecida/);
  assert.match(com({ quando: { flag: 'nunca_ligada' } }), /ninguém liga/);
  assert.match(com({ falas: [{ quem: 'iris', texto: 'x'.repeat(221) }] }), /limite 220/);
  assert.match(com({ falas: [{ quem: 'iris', texto: 'Olá, {senhor|senhora|gente}' }] }), /duas formas/);
  assert.match(com({ falas: [{ quem: 'iris', texto: 'Olá {' }] }), /sobra de chave/);
  assert.match(com({ falas: [{ quem: 'iris', texto: 'Olá \u2192' }] }), /fora do alfabeto/);
  assert.match(com({ escolhas: [{ texto: 'a', efeitos: { ouro: 3 } }] }), /efeito desconhecido/);
  assert.match(com({ escolhas: [{ texto: 'a' }, { texto: 'a' }] }), /mesmo texto/);
  assert.match(com({ escolhas: [{ texto: 'a', proximo: 'nada' }] }), /não existe/);
  assert.match(com({ escolhas: [{ texto: 'a', quando: { chance: 0.5 } }] }), /chance não vale/);
});
