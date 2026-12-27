import test from 'node:test';
import assert from 'node:assert/strict';
import { agir, avaliar, novoJogo, ordensDoDia, passo, texto, validarSalvo, visaoMundo } from '../src/engine/index.js';
import { usarConteudo } from '../src/engine/conteudo.js';
import { aplicar, mudar, resultadoVazio } from '../src/engine/mudancas.js';
import { CUSTEIO, DESGASTE, TENSAO_DIARIA } from '../src/engine/numeros.js';
import { precoAoVivo } from '../src/engine/economia.js';
import { acoesPossiveis, ate, clonar, jogar, manso, partida, sorteador, aoAcaso } from './apoio-motor.mjs';

const fala = (t) => ({ quem: 'iris', humor: 'neutro', texto: t });
const cena = (id, extra) => ({ id, momento: 'manha', quando: {}, lugar: 'gabinete', falas: [fala(id)], ...extra });
/** Roda o teste com um pacote de conteúdo próprio e devolve o real no fim. */
const com = (pacote, corpo) => () => { usarConteudo(pacote); try { corpo(); } finally { usarConteudo(); } };
const vazio = {};
const seguir = (e) => agir(e, { tipo: 'seguir' });

test('o mesmo começo e as mesmas ações dão a mesma partida', () => {
  const jogo = () => { const rnd = sorteador(5); return jogar(partida(99), aoAcaso(rnd)); };
  assert.deepEqual(jogo(), jogo());
  assert.notDeepEqual(partida(1).turno ?? partida(1).agenda, partida(2).turno ?? partida(2).agenda);
});

test('opções de nova partida: dificuldade, gênero, nome e lixo', com(vazio, () => {
  assert.equal(novoJogo({ seed: 1, dificuldade: 'historia' }).tesouro, 300);
  assert.equal(novoJogo({ seed: 1, dificuldade: 'vespera' }).tesouro, 150);
  assert.equal(novoJogo().dificuldade, 'diplomata');
  assert.equal(novoJogo({ seed: 1, dificuldade: 'toString' }).dificuldade, 'diplomata');
  assert.equal(novoJogo({ seed: 1, nome: `  ${'a'.repeat(99)}` }).nome.length, 24);
  assert.equal(novoJogo({ seed: 1, pularTutorial: true }).tutorial.pular, true);
}));

test('texto resolve gênero, nome, dia e contagem', () => {
  const e = { genero: 'f', nome: '', dia: 20 };
  assert.equal(texto('{o novo Guardião|a nova Guardiã}, {nome}', e), 'a nova Guardiã, Guardiã');
  assert.equal(texto('{nome}: dia {dia}, faltam {faltam}. {navio}', { ...e, genero: 'm', nome: 'Ana' }, { navio: 'Elisa' }), 'Ana: dia 20, faltam 1. Elisa');
});

test('condições do contrato', com(vazio, () => {
  const e = partida(3);
  Object.assign(e, { dia: 8, ato: 2, clima: 'chuva', paginas: [1, 3], obras: ['regua'] });
  e.flags.x = true;
  e.vistos.eventos.a = 2;
  e.rel = { ...e.rel, tal: 40, bor: 40, mer: 70 };
  const vale = (q) => avaliar(q, e);
  assert.ok(vale(undefined) && vale({ dia: 8 }) && vale({ diaMin: 8, diaMax: 8 }) && vale({ ato: [2, 3] }) && vale({ flag: 'x', semFlag: ['y', 'z'] }));
  assert.ok(vale({ menorRel: 'tal' }) && !vale({ menorRel: 'bor' }) && vale({ maiorRel: 'mer' }), 'empate segue tal, bor, mer');
  assert.ok(vale({ min: { paginas: 2, 'rel.mer': 70 }, max: { 'estoque.bor.comida': 6 } }) && !vale({ min: { paginas: 3 } }));
  assert.ok(vale({ obra: 'regua', semObra: 'radar', viu: 'a', naoViu: 'b', clima: ['chuva', 'nevoa'], dificuldade: 'diplomata' }));
  assert.ok(vale({ ou: [{ dia: 1 }, { flag: 'x' }] }) && !vale({ ou: [{ dia: 1 }] }) && !vale({ inventada: 1 }));
}));

test('dificuldade, hospital e bateria pesam só nas perdas e na Tensão; a fração não se perde', com(vazio, () => {
  const e = novoJogo({ seed: 1, dificuldade: 'historia' });
  mudar(e, 'tensao', 5);
  assert.equal(e.tensao, 18);
  mudar(e, 'tensao', -5);
  assert.equal(e.tensao, 13);
  mudar(e, 'rel.tal', 4); assert.equal(e.rel.tal, 54);
  mudar(e, 'rel.tal', -4); assert.equal(e.rel.tal, 51);
  const d = partida(1);
  d.obras = ['hospital', 'bateria'];
  mudar(d, 'povo', -4); assert.equal(d.povo, 58);
  for (let i = 0; i < 4; i++) mudar(d, 'rel.bor', -1);
  assert.equal(d.rel.bor, 47);
}));

test('faixas: estoque, arsenal, armazém e caminhos que não existem', com(vazio, () => {
  const e = partida(1);
  mudar(e, 'estoque.tal.energia', 99); assert.equal(e.estoque.tal.energia, 10);
  mudar(e, 'arsenal.bor', -9); assert.equal(e.arsenal.bor, 0);
  mudar(e, 'armazem.comida', 9); assert.equal(e.armazem.comida, 3);
  mudar(e, 'armazem.armas', 1); assert.equal(e.armazem.armas, 0, 'capacidade é do armazém inteiro');
  mudar(e, 'rel.ves', 5); mudar(e, 'estoque.tal.comida', 1);
  assert.equal(e.rel.ves, undefined); assert.equal(e.estoque.tal.comida, undefined);
}));

test('preço segue a fórmula do GDD', com(vazio, () => {
  const e = partida(1);
  assert.equal(precoAoVivo(e, 'comida'), 80);
  e.estoque.bor.comida = 0; e.estoque.mer.comida = 0;
  assert.equal(precoAoVivo(e, 'comida'), 128);
}));

test('efeitos especiais: página, regra com prazo, agenda, marcas', com(vazio, () => {
  const e = ate(partida(4), 2, 'manha');
  const r = resultadoVazio();
  aplicar(e, { flag: ['a', 'b'], pagina: 4, regra: { id: 'embargo', pot: 'bor', dias: 2 }, agenda: [{ evento: 'z', em: 2 }] }, r);
  aplicar(e, { tiraFlag: 'a', pagina: 4 }, r);
  assert.deepEqual([e.flags.a, e.flags.b, e.paginas], [undefined, true, [4]]);
  assert.equal(r.avisos.length, 1);
  assert.deepEqual(e.regras.find((x) => x.id === 'embargo'), { id: 'embargo', ate: 3, desde: 2, pot: 'bor' });
  assert.deepEqual(e.agenda.at(-1), { dia: 4, evento: 'z' });
  assert.ok(ordensDoDia(e).some((o) => o.titulo === 'Embargo: União Boreal'));
  const depois = ate(e, 4, 'manha');
  assert.ok(!depois.regras.some((x) => x.id === 'embargo'));
}));

test('fluxo do dia e painéis que se abrem aos poucos', com(vazio, () => {
  const e = partida(8);
  const vistos = [];
  jogar(e, manso, (p) => { const k = `${e.dia}:${p.tipo}`; if (vistos.at(-1) !== k) vistos.push(k); return e.dia === 3; });
  assert.deepEqual(vistos.slice(0, 9), ['1:intro', '1:manha', '1:navio', '1:relatorio', '1:gabinete', '2:manha', '2:navio', '2:relatorio', '2:gabinete']);
  const aberto = (dia) => Object.entries(passo(ate(partida(8), dia, 'gabinete')).liberado).filter(([, v]) => v).map(([k]) => k).sort();
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((d) => aberto(d).length), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(aberto(2), ['obras']);
}));

test('Conselho nos dias 7 e 14 depois do gabinete; no 21, Conferência sem gabinete', com(vazio, () => {
  for (const dia of [7, 14, 21]) {
    const e = partida(12, { dificuldade: 'historia' });
    const tipos = [];
    // Mantém o mundo em pé: aqui só interessa a ordem.
    jogar(e, manso, (p) => { e.tesouro = Math.max(e.tesouro, 500); e.tensao = 20; e.povo = 60; for (const f of ['tal', 'bor', 'mer']) e.rel[f] = 60; if (e.dia === dia && tipos.at(-1) !== p.tipo) tipos.push(p.tipo); return e.dia > dia; });
    assert.deepEqual(tipos.slice(-3), dia === 21 ? ['navio', 'relatorio', 'conselho'] : ['relatorio', 'gabinete', 'conselho']);
  }
}));

test('eventos: história por prioridade, uma por vez, até duas; avulso só sem história de manhã', com({
  EVENTOS_HISTORIA: [cena('b', { prioridade: 5 }), cena('a', { prioridade: 9 }), cena('c', { prioridade: 1 }), cena('d', { prioridade: 8, quando: { viu: 'a' } })],
  EVENTOS_AVULSOS: [cena('avulso')],
}, () => {
  const e = partida(1);
  const ids = [];
  jogar(e, manso, (p) => { if (p.tipo === 'evento' && e.dia === 1) ids.push(p.id); return p.tipo === 'manha'; });
  assert.deepEqual(ids, ['a', 'd']);
  jogar(e, manso, (p) => { if (p.tipo === 'evento' && e.dia === 2) ids.push(p.id); return p.tipo === 'manha' && e.dia === 2; });
  assert.deepEqual(ids, ['a', 'd', 'b', 'c']);
  assert.equal(passo(e).tipo, 'manha');
}));

const ESCOLHAS = cena('x', {
  quando: { dia: 1 },
  falas: [fala('sempre'), { ...fala('nunca'), quando: { dia: 9 } }],
  escolhas: [
    { texto: 'some', quando: { dia: 9 } }, { texto: 'cara', efeitos: { tesouro: -9999 } }, { texto: 'trancada', requer: { min: { 'cartas.segredo': 1 } } },
    { texto: 'explica', requer: { flag: 'n' }, motivo: 'Porque não.' },
    { texto: 'boa', efeitos: { tesouro: 10, 'rel.tal': -2, flag: 'foi' }, aposta: { chance: 0.5, sucesso: { efeitos: { povo: 5 } }, falha: { efeitos: { povo: -5 } } }, resposta: [fala('ok'), { ...fala('depois'), quando: { flag: 'foi' } }], proximo: 'y' },
  ],
});
test('escolhas: some, tranca com motivo, mantém o índice, prevê, aposta e chama a próxima', com({ EVENTOS_HISTORIA: [ESCOLHAS, cena('y', { momento: 'chamado' })] }, () => {
  const e = partida(1);
  seguir(e);
  const p = passo(e);
  assert.deepEqual(p.falas.map((f) => f.texto), ['sempre']);
  assert.deepEqual([p.momento, p.classe], ['manha', 'historia']);
  assert.deepEqual(p.escolhas.map((x) => [x.indice, x.disponivel]), [[1, false], [2, false], [3, false], [4, true]]);
  assert.deepEqual(p.escolhas.map((x) => x.motivo), ['Faltam florins: custa 9999.', 'Exige 1 carta Segredo.', 'Porque não.', '']);
  assert.deepEqual(p.escolhas[3].previsao, [{ chave: 'tesouro', sinal: 1 }, { chave: 'rel.tal', sinal: -1 }, { chave: 'povo', sinal: 0 }]);
  const r = agir(e, { tipo: 'escolha', indice: 4 });
  assert.deepEqual(r.falas.map((f) => f.texto), ['ok', 'depois']);
  assert.deepEqual(r.deltas.map((d) => d.chave).sort(), ['povo', 'rel.tal', 'tesouro']);
  assert.equal(passo(e).id, 'y');
  assert.deepEqual(passo(e).escolhas, [{ indice: 0, texto: 'Continuar', disponivel: true, motivo: '', previsao: [] }]);
}));

test('se todas as escolhas travam, resta Continuar', com({ EVENTOS_HISTORIA: [cena('x', { quando: { dia: 1 }, escolhas: [{ texto: 'não dá', requer: { flag: 'n' } }] })] }, () => {
  const e = partida(1);
  seguir(e);
  assert.deepEqual(passo(e).escolhas.map((x) => [x.texto, x.indice, x.disponivel]), [['não dá', 0, false], ['Continuar', 1, true]]);
  assert.ok(agir(e, { tipo: 'escolha', indice: 1 }).ok);
  assert.equal(passo(e).tipo, 'manha');
}));

test('agenda: chamado aparece de manhã; evento de noite, de noite; quando falso cai em silêncio', com({
  EVENTOS_HISTORIA: [cena('x', { quando: { dia: 1 }, escolhas: [{ texto: 'vai', efeitos: { agenda: [{ evento: 'c', em: 1 }, { evento: 'n', em: 1 }, { evento: 'f', em: 1 }] } }] }),
    cena('c', { momento: 'chamado' }), cena('n', { momento: 'noite', quando: { flag: 'nunca' } }), cena('f', { momento: 'chamado', quando: { dia: 9 } })],
}, () => {
  const e = ate(partida(1), 2, 'evento');
  assert.deepEqual([e.dia, passo(e).id, passo(e).momento], [2, 'c', 'manha']);
  ate(e, 3, 'manha');
  assert.deepEqual(e.agenda.filter((a) => a.evento), []);
  assert.ok(!('f' in e.vistos.eventos) && !('n' in e.vistos.eventos));
}));

test('cena de noite destravada pelo voto aparece depois do Conselho, na mesma noite', com({ EVENTOS_HISTORIA: [cena('pos', { momento: 'noite', quando: { dia: 7, flag: 'tonelagem_votada' } })] }, () => {
  const e = ate(partida(3), 7, 'conselho');
  agir(e, { tipo: 'lado', lado: 'sim' });
  const r = agir(e, { tipo: 'votar' });
  assert.equal(r.votos.length, 9);
  assert.equal(typeof r.aprovado, 'boolean');
  assert.deepEqual([e.dia, passo(e).id], [7, 'pos']);
  assert.ok(e.regras.some((x) => x.id === (r.aprovado ? 'tonelagem' : 'sem_limite')));
}));

const CRISE = cena('crise_t', { momento: ['manha', 'noite'], quando: { min: { tensao: 85 } }, escolhas: [{ texto: 'pior', efeitos: { tensao: 50 } }, { texto: 'melhor', efeitos: { tensao: -30 } }] });
test('crise: o valor segura em 99, a cena entra na frente, e só depois a derrota vale', com({ EVENTOS_CRISE: [CRISE] }, () => {
  const prepara = () => { const e = ate(partida(2), 2, 'gabinete'); e.tensao = 84; e.obras = []; mudar(e, 'tensao', 60); return e; };
  let e = prepara();
  assert.equal(e.tensao, 99);
  agir(e, { tipo: 'dormir' });
  assert.deepEqual([passo(e).id, passo(e).classe, e.tensao, e.fim], ['crise_t', 'crise', 99, null]);
  const pior = clonar(e);
  agir(e, { tipo: 'escolha', indice: 1 });
  assert.equal(e.tensao, 69 + TENSAO_DIARIA[1], 'a noite vira logo depois');
  assert.equal(e.fim, null);
  agir(pior, { tipo: 'escolha', indice: 0 });
  assert.deepEqual(passo(pior), { tipo: 'fim', id: 'guerra', dia: 2 });
  assert.equal(agir(pior, { tipo: 'seguir' }).ok, false);
}));

test('crise sem cena vira aviso, e então a derrota vale', com(vazio, () => {
  for (const [chave, fim] of [['povo', 'revolta'], ['rel.tal', 'ocupacao_tal'], ['rel.bor', 'ocupacao_bor'], ['rel.mer', 'ocupacao_mer']]) {
    const e = ate(partida(2), 2, 'gabinete');
    mudar(e, chave, -500);
    const r = agir(e, { tipo: 'dormir' });
    assert.equal(e.fim, null, 'avisar e derrotar na mesma jogada, nunca');
    assert.ok(r.avisos.some((a) => a.titulo === 'À beira do abismo'), chave);
    const andar = () => { const todas = acoesPossiveis(passo(e)); agir(e, todas.find((x) => x.acao === 'barrar') ?? todas[0]); };
    andar();
    assert.equal(e.fim, null, 'há uma jogada inteira para reagir');
    mudar(e, chave, -500);
    andar();
    assert.equal(passo(e).id, fim);
    assert.ok(e.flags[`fim_${fim}`]);
  }
}));

test('falência só na terceira noite seguida no vermelho', com(vazio, () => {
  const e = ate(partida(2), 2, 'gabinete');
  const noites = [];
  for (let i = 0; i < 3; i++) { e.tesouro = -500; agir(e, { tipo: 'dormir' }); noites.push(e.fim?.id ?? e.vermelho); if (!e.fim) ate(e, e.dia, 'gabinete'); }
  assert.deepEqual(noites, [1, 2, 'falencia']);
}));

test('virada: consumo ao pôr do sol, custeio, tarifa, falta e dívida', com(vazio, () => {
  const e = ate(partida(6), 5, 'gabinete');
  Object.assign(e, { tesouro: 1000, povo: 50, tensao: 30, restos: {} });
  Object.keys(e.estoque).forEach((p) => Object.keys(e.estoque[p]).forEach((b) => { e.estoque[p][b] = 6; }));
  e.arsenal = { tal: 3, bor: 3, mer: 3 };
  e.rel = { tal: 50, bor: 50, mer: 50, liv: 50, sem: 35 };
  const tarifas = { ...e.tarifa };
  e.tarifa = { ...tarifas, tal: 5, bor: 20 };
  e.estoque.mer.comida = 1;
  e.dividas = [{ pot: 'mer', valor: 240, dia: 5 }];
  agir(e, { tipo: 'dormir' });
  assert.equal(e.tesouro, 1000 - 240 - CUSTEIO[1]);
  assert.deepEqual([e.rel.tal, e.rel.bor, e.rel.mer], [51, 48, 47].map((v) => v - DESGASTE.rel[1]));
  assert.equal(e.dividas.length, 0);
  assert.ok(e.tensao > 31);
}));

test('calote quando não há como pagar', com(vazio, () => {
  const e = ate(partida(6), 5, 'gabinete');
  Object.assign(e, { tesouro: 100, dividas: [{ pot: 'bor', valor: 260, dia: 5 }] });
  const antes = e.rel.bor;
  agir(e, { tipo: 'dormir' });
  assert.ok(e.rel.bor <= antes - 14 && e.flags.calote && e.tesouro === 100 - CUSTEIO[1]);
}));

test('gabinete: telefone, obras, armazém, rua e tarifa', com(vazio, () => {
  const e = ate(partida(6), 6, 'gabinete');
  Object.assign(e, { tesouro: 1000, tensao: 40, povo: 50, armazem: { energia: 0, comida: 2, industria: 0, armas: 1 }, restos: {} });
  e.rel = { tal: 50, bor: 50, mer: 50, liv: 50, sem: 35 };
  e.estoque.bor.comida = 1;
  const faz = (acao) => agir(e, acao);
  assert.ok(faz({ tipo: 'ligar', pot: 'tal', assunto: 'cortesia' }).ok);
  assert.equal(e.rel.tal, 54);
  assert.match(faz({ tipo: 'ligar', pot: 'tal', assunto: 'acalmar' }).erro, /já ligou/);
  assert.ok(faz({ tipo: 'ligar', pot: 'mer', assunto: 'credito' }).ok);
  assert.deepEqual([e.tesouro, e.dividas[0]], [1200, { pot: 'mer', valor: 240, dia: 11 }]);
  assert.match(faz({ tipo: 'rua', id: 'festa' }).erro, /ações/);
  assert.ok(faz({ tipo: 'obra', id: 'regua' }).ok);
  assert.match(faz({ tipo: 'obra', id: 'escuta' }).erro, /Uma obra/);
  assert.ok(faz({ tipo: 'armazem', op: 'doar', bem: 'comida', pot: 'bor' }).ok);
  assert.deepEqual([e.rel.bor, e.estoque.bor.comida, e.armazem.comida], [57, 2, 1]);
  assert.ok(faz({ tipo: 'armazem', op: 'distribuir', bem: 'comida' }).ok);
  assert.equal(e.povo, 54);
  assert.ok(faz({ tipo: 'armazem', op: 'destruir', bem: 'armas' }).ok);
  assert.equal(e.tensao, 38);
  assert.equal(faz({ tipo: 'armazem', op: 'vender', bem: 'comida', pot: 'tal' }).ok, false);
  assert.ok(faz({ tipo: 'tarifa', pot: 'bor', valor: 5 }).ok);
  assert.equal(faz({ tipo: 'tarifa', pot: 'bor', valor: 7 }).ok, false);
}));

test('promessa: cumprida rende, quebrada custa', com(vazio, () => {
  const prometer = () => { const e = ate(partida(6), 5, 'gabinete'); e.rel.tal = 50; agir(e, { tipo: 'ligar', pot: 'tal', assunto: 'promessa' }); return e; };
  const boa = prometer();
  jogar(boa, (p, acoes) => (p.tipo === 'navio' ? acoes.find((a) => a.acao === 'liberar') : acoes[0]), () => boa.dia > 7);
  assert.ok(boa.flags.promessa_cumprida && boa.promessas.length === 0);
  const ma = prometer();
  jogar(ma, (p, acoes) => (p.tipo === 'navio' ? acoes.find((a) => a.acao === (p.navio.bandeira === 'tal' ? 'barrar' : 'liberar')) : acoes[0]), () => ma.flags.promessa_quebrada || ma.dia > 7);
  assert.ok(ma.flags.promessa_quebrada);
}));

test('cartas do Conselho movem para o lado escolhido, com preferência e limite', com(vazio, () => {
  const e = ate(partida(3), 7, 'conselho');
  Object.assign(e, { tesouro: 600, cartas: { favor: 2, segredo: 1, promessa: 1 } });
  assert.equal(agir(e, { tipo: 'carta', carta: 'favor', delegado: 'coral' }).ok, false);
  agir(e, { tipo: 'lado', lado: 'nao' });
  const de = (id) => passo(e).delegados.find((d) => d.id === id);
  const antes = de('coral').posicao;
  assert.equal(de('coral').move.favor, Math.min(3, 3 + antes));
  agir(e, { tipo: 'carta', carta: 'favor', delegado: 'coral' });
  assert.equal(de('coral').posicao, Math.max(-3, antes - 3));
  assert.equal(agir(e, { tipo: 'lado', lado: 'sim' }).ok, false);
  const rel = e.rel.tal;
  agir(e, { tipo: 'carta', carta: 'segredo', delegado: 'mer' });
  assert.equal(e.rel.tal, rel);
  agir(e, { tipo: 'carta', carta: 'promessa', delegado: 'bor' });
  assert.deepEqual(e.compromissos, [{ faccao: 'bor', dia: 11 }]);
  assert.equal(passo(e).jogadas, 1);
}));

test('Conferência: projetos trancados, troca antes do discurso e mar fechado sem votos', com(vazio, () => {
  const e = partida(3);
  jogar(e, manso, (p) => { Object.assign(e, { tesouro: 500, tensao: 30, povo: 60 }); e.rel = { tal: 50, bor: 50, mer: 50, liv: 50, sem: 35 }; return p.final === true; });
  assert.deepEqual(passo(e).projetos.filter((p) => p.disponivel).map((p) => p.id), ['neutralidade']);
  assert.equal(agir(e, { tipo: 'projeto', id: 'liga' }).ok, false);
  e.paginas = [1, 2, 3, 4]; e.flags.cargas_do_canal = true;
  const fechado = clonar(e);
  assert.ok(agir(e, { tipo: 'projeto', id: 'liga' }).ok && agir(e, { tipo: 'projeto', id: 'neutralidade' }).ok);
  assert.equal(agir(e, { tipo: 'votar' }).ok, false);
  assert.ok(agir(e, { tipo: 'argumento', id: 'principio' }).ok);
  assert.equal(agir(e, { tipo: 'projeto', id: 'liga' }).ok, false);
  const r = agir(e, { tipo: 'votar' });
  assert.equal(passo(e).id, r.aprovado ? 'neutralidade' : 'partilha');
  agir(fechado, { tipo: 'projeto', id: 'mar_fechado' });
  assert.equal(passo(fechado).jogadas, 0);
  assert.deepEqual([agir(fechado, { tipo: 'votar' }).votos, passo(fechado).id], [null, 'mar_fechado']);
}));

test('conquistas: por condição, por efeito e pelo final', com({
  CONQUISTAS: [{ id: 'rica', quando: { min: { tesouro: 900 } } }, { id: 'dada' }, { id: 'caiu', quando: { flag: 'fim_revolta' } }],
  EVENTOS_HISTORIA: [cena('x', { quando: { dia: 1 }, escolhas: [{ texto: 'a', efeitos: { conquista: 'dada', tesouro: 900 } }] })],
}, () => {
  const e = partida(1);
  seguir(e);
  assert.deepEqual(agir(e, { tipo: 'escolha', indice: 0 }).conquistas.sort(), ['dada', 'rica']);
  e.crises.povo = { mostrada: true, dentro: true }; e.povo = 0;
  assert.deepEqual(seguir(e).conquistas, ['caiu']);
}));

test('ação inválida não muda nada, em nenhum passo', () => {
  const rnd = sorteador(3);
  const e = partida(21);
  const ruins = [undefined, null, 5, {}, { tipo: 'xadrez' }, { tipo: 'escolha', indice: 99 }, { tipo: 'navio', acao: 'afundar' }, { tipo: 'navio', acao: 'acusar', campo: 'nome' },
    { tipo: 'chamar', indice: 40 }, { tipo: 'ligar', pot: 'ves', assunto: 'oi' }, { tipo: 'obra', id: 'piscina' }, { tipo: 'armazem', op: 'comer', bem: 'comida' }, { tipo: 'tarifa', pot: 'sem', valor: 3 },
    { tipo: 'rua', id: 'x' }, { tipo: 'projeto', id: 'toString' }, { tipo: 'argumento', id: 'x' }, { tipo: 'lado', lado: 'talvez' }, { tipo: 'carta', carta: 'x', delegado: 'y' }];
  jogar(e, aoAcaso(rnd), (p) => {
    const antes = JSON.stringify(e);
    for (const acao of ruins) {
      const r = agir(e, acao);
      assert.equal(r.ok, false, `${p.tipo} aceitou ${JSON.stringify(acao)}`);
      assert.ok(r.erro.length > 3);
    }
    assert.equal(JSON.stringify(e), antes);
    return false;
  });
});

test('ação tutorial vale em qualquer passo e não sorteia', () => {
  const e = partida(2);
  const { rng } = e;
  const r = agir(e, { tipo: 'tutorial', id: 'ficha' });
  assert.deepEqual([r.ok, r.deltas, r.avisos, r.conquistas, r.almanaque, e.rng, e.tutorial.visto.ficha], [true, [], [], [], [], rng, true]);
  agir(e, { tipo: 'tutorial', pular: true });
  assert.equal(e.tutorial.pular, true);
});

test('validarSalvo recusa com calma o que não é partida e completa o que falta', () => {
  const e = ate(partida(2), 3, 'navio');
  for (const lixo of [null, undefined, 5, 'oi', [], {}, { versao: 1 }, { ...e, versao: 2 }, { ...e, dia: 99 }, { ...e, rel: null }, { ...e, tesouro: 'muito' }, { ...e, pendentes: [] }, { ...e, pendentes: [{ tipo: 'nada' }] }, { ...e, turno: null }]) {
    assert.equal(validarSalvo(lixo), null);
  }
  const antigo = clonar(e);
  delete antigo.compromissos;
  assert.deepEqual(validarSalvo(antigo), e);
  const orfao = ate(partida(2), 2, 'manha');
  orfao.pendentes.unshift({ tipo: 'evento', id: 'cena_apagada', momento: 'manha' });
  assert.equal(passo(validarSalvo(clonar(orfao))).tipo, 'manha');
});

test('passo e consultas são puras em toda a partida', () => {
  const e = partida(31);
  jogar(e, aoAcaso(sorteador(8)), (p) => {
    const antes = JSON.stringify(e);
    assert.deepEqual(passo(e), p);
    visaoMundo(e); ordensDoDia(e);
    assert.equal(JSON.stringify(e), antes);
    return false;
  });
});
