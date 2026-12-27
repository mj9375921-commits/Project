import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPORTA, POTENCIAS, agir, passo, situacaoEstoque, valorMercado } from '../src/engine/index.js';
import { usarConteudo, conteudo } from '../src/engine/conteudo.js';
import { gerarFila } from '../src/engine/navios.js';
import { DIA_DA_MENTIRA, NAVIOS_POR_DIA, TRIPULACAO_MAXIMA } from '../src/engine/numeros.js';
import { CAMPO_DA_MENTIRA } from '../src/engine/vocabulario.js';
import { ate, clonar, jogar, manso, partida, suspeitos } from './apoio-motor.mjs';

const BENS = ['energia', 'comida', 'industria'];
/** Filas de muitos dias e sementes, sem passar pela partida. */
function* filas() {
  for (let seed = 1; seed <= 60; seed++) {
    for (let dia = 1; dia <= 21; dia++) {
      const e = partida(seed * 1000 + dia);
      Object.assign(e, { dia, ato: dia <= 7 ? 1 : dia <= 14 ? 2 : 3, agenda: [], clima: seed % 5 === 0 && dia > 8 ? 'tempestade' : 'limpo' });
      POTENCIAS.forEach((p) => Object.keys(e.estoque[p]).forEach((b, i) => { e.estoque[p][b] = (seed + dia * (i + 1)) % 11; }));
      yield { e, dia, fila: gerarFila(e) };
    }
  }
}
const visao = (e, n) => ({ navio: n, mercado: Object.fromEntries(BENS.map((b) => [b, valorMercado(e, b)])), clima: e.clima });

test('toda pista à vista prova uma mentira, e toda mentira com campo tem pista à vista', () => {
  for (const { e, dia, fila } of filas()) {
    for (const n of fila) {
      const esperados = n.mentiras.map((m) => CAMPO_DA_MENTIRA[m]).filter(Boolean).sort();
      assert.deepEqual(suspeitos(visao(e, n)).sort(), esperados, `dia ${dia}: ${JSON.stringify(n)}`);
      n.mentiras.forEach((m) => assert.ok(dia >= DIA_DA_MENTIRA[m], `${m} no dia ${dia}`));
      assert.equal(n.real.conteudo === null, n.mentiras.length === 0);
      assert.equal(n.real.armas > 0, n.real.conteudo === 'armas');
      assert.equal(n.real.pessoas > 0, n.real.conteudo === 'pessoas');
      assert.ok(n.origem !== n.destino && n.valor >= 0 && n.nome && n.fala && n.cargaTexto && n.capitao.nome);
      if (!n.mentiras.includes('carga_oculta')) assert.ok(n.real.qtd + n.real.armas <= Math.max(n.qtd, 1), 'peso escondido precisa aparecer no casco');
      if (POTENCIAS.includes(n.origem) && BENS.includes(n.carga) && !n.mentiras.includes('origem_absurda')) assert.equal(n.carga, EXPORTA[n.origem]);
      if (!n.mentiras.includes('espiao')) assert.ok(n.tripulacao <= TRIPULACAO_MAXIMA[n.tipo]);
    }
  }
});

test('quantidade por dia, irregulares, lição do dia e sem_pista', () => {
  for (const { dia, fila } of filas()) {
    assert.equal(fila.length, NAVIOS_POR_DIA[dia - 1]);
    const mentirosos = fila.filter((n) => n.mentiras.length);
    const [min, max] = dia === 1 ? [1, 1] : dia <= 7 ? [2, 3] : dia <= 14 ? [3, 3] : [3, 4];
    assert.ok(mentirosos.length >= min && mentirosos.length <= max, `dia ${dia}: ${mentirosos.length}`);
    assert.ok(fila.filter((n) => n.mentiras.includes('sem_pista')).length <= 1);
    const nova = Object.keys(DIA_DA_MENTIRA).find((m) => DIA_DA_MENTIRA[m] === dia && m !== 'sem_pista');
    if (nova) assert.ok(fila.slice(1, 4).some((n) => n.mentiras[0] === nova), `lição ${nova} no dia ${dia}`);
    if (dia === 1) assert.deepEqual(fila.map((n) => n.mentiras[0] ?? null), [null, null, 'bandeira_falsa', null, null]);
    if (dia === 5) assert.equal(new Set(fila.filter((n) => n.tipo === 'guerra').map((n) => n.bandeira)).size, 1);
    if (dia < 5) assert.ok(fila.every((n) => n.tipo !== 'guerra'));
  }
});

test('preço alto atrai navio', () => {
  let comida = 0;
  let total = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const e = partida(seed);
    Object.assign(e, { dia: 4, agenda: [] });
    e.estoque = { tal: { energia: 9, industria: 9 }, bor: { comida: 0, industria: 9 }, mer: { energia: 9, comida: 9 } };
    for (const n of gerarFila(e)) if (BENS.includes(n.carga) && n.origem !== 'liv') { total += 1; if (n.carga === 'comida' && n.destino === 'bor') comida += 1; }
  }
  assert.ok(comida / total > 0.45, `${comida} de ${total}`);
});

test('a verdade não vaza antes de revelada, nem na ficha nem na fila', () => {
  for (const seed of [5, 6, 7]) {
    const e = partida(seed);
    jogar(e, manso, (p) => {
      if (p.tipo !== 'navio') return false;
      const { navio: n } = p;
      const cru = JSON.stringify(p);
      for (const palavra of ['mentiras', '"real"', 'pessoas"', 'evidente']) if (!n.revelado) assert.ok(!cru.includes(palavra), palavra);
      if (!n.revelado) assert.deepEqual([n.conteudo, n.suborno, n.achados], [null, 0, []]);
      const alheia = clonar(e);
      // Trocar só a verdade, mantendo o que está à vista, não pode mudar o que a tela recebe.
      const atual = alheia.turno.atual;
      if (!n.revelado && atual.mentiras.length && !e.obras.length) {
        atual.real = { ...atual.real, conteudo: 'nada', armas: 0, pessoas: 0 };
        atual.suborno = 0;
        assert.deepEqual(passo(alheia), p);
      }
      return false;
    });
  }
});

/** Partida parada num navio escolhido, para medir uma decisão de cada vez. */
function diante(dia, dados = {}, ajustes = {}) {
  usarConteudo({});
  const e = ate(partida(11), dia, 'navio');
  usarConteudo();
  Object.assign(e, { tesouro: 1000, tensao: 30, povo: 50, restos: {}, clima: 'limpo', promessas: [], ...ajustes });
  e.rel = { tal: 50, bor: 50, mer: 50, liv: 50, sem: 35, ...ajustes.rel };
  e.estoque = { tal: { energia: 6, industria: 6 }, bor: { comida: 6, industria: 6 }, mer: { energia: 6, comida: 6 } };
  e.turno.precos = { comida: 80, energia: 100, industria: 120 };
  e.turno.horas = 6;
  e.turno.eventosTurno = 1;
  e.turno.atual = {
    id: 't', nome: 'Teste', tipo: 'graneleiro', bandeira: 'tal', registro: 'TAL-1000', origem: 'tal', destino: 'bor', carga: 'comida', cargaTexto: 'trigo', qtd: 2, valor: 160,
    calado: 2, transponder: true, tripulacao: 20, capitao: { nome: 'X', retrato: 'cap_tal1' }, fala: 'Oi', passe: null, visual: { cor: '#000000', chamineTorta: false, antenas: 0 },
    mentiras: [], suborno: 0, especial: null, sussurro: false, revelado: false, acusado: false, achados: [], ...dados,
    real: { bandeira: 'tal', qtd: 2, conteudo: null, armas: 0, pessoas: 0, ...dados.real },
  };
  return e;
}
const faz = (e, acao, campo) => { const r = agir(e, { tipo: 'navio', acao, campo }); assert.ok(r.ok, r.erro); return r; };
const armado = { mentiras: ['carga_oculta'], calado: 4, real: { conteudo: 'armas', armas: 2 } };
const falso = { mentiras: ['bandeira_falsa'], registro: 'BOR-1000', real: { bandeira: 'bor', conteudo: 'nada' } };

test('liberar honesto: pedágio, estoque, relações e acerto', () => {
  const e = diante(4);
  e.estoque.bor.comida = 3;
  const r = faz(e, 'liberar');
  assert.deepEqual([e.tesouro, e.estoque.bor.comida, e.rel.tal, e.rel.bor, e.hoje.infracoes], [1016, 5, 51, 51, 0]);
  assert.equal(r.animacao, 'passa');
  assert.equal(e.turno.horas, 5);
});

test('liberar armas sem saber: Tensão, arsenal, rivais e infração', () => {
  const e = diante(4, armado);
  const r = faz(e, 'liberar');
  assert.deepEqual([e.tensao, e.arsenal.bor, e.rel.tal, e.rel.mer], [34, 4, 48, 48]);
  assert.equal(r.avisos.filter((a) => a.tipo === 'infracao').length, 1);
  assert.match(r.avisos[0].texto, /O casco marca 4/);
});

test('no dia 1 a infração é só aviso, e não dá para acusar', () => {
  const e = diante(1, falso);
  assert.equal(passo(e).acusavel, false);
  assert.equal(agir(e, { tipo: 'navio', acao: 'acusar', campo: 'registro' }).ok, false);
  assert.deepEqual(passo(e).opcoes.map((o) => o.acao), ['liberar', 'barrar']);
  const r = faz(e, 'liberar');
  assert.deepEqual([e.tesouro, e.tensao, r.avisos[0].tipo], [1016, 30, 'infracao']);
});

test('barrar: justo quase não custa; injusto ofende os dois lados', () => {
  const justo = diante(4, armado);
  faz(justo, 'barrar');
  assert.deepEqual([justo.rel.tal, justo.tensao, justo.rel.bor], [49, 29, 50]);
  const injusto = diante(4);
  injusto.estoque.bor.comida = 2;
  faz(injusto, 'barrar');
  assert.deepEqual([injusto.rel.tal, injusto.rel.bor, injusto.estoque.bor.comida], [46, 48, 2]);
});

test('inspecionar gasta uma hora, revela, e Sala de Escuta dá uma de graça', () => {
  const e = diante(4, armado);
  const r = faz(e, 'inspecionar');
  assert.deepEqual([e.turno.horas, r.navio.revelado, r.navio.conteudo, r.navio.achados[0].campo], [5, true, 'armas', 'calado']);
  assert.deepEqual(passo(e).opcoes.map((o) => [o.acao, o.disponivel]), [['liberar', true], ['multar', false], ['apreender', true], ['barrar', true]]);
  const honesto = diante(4);
  honesto.turno.inspGratis = 1;
  faz(honesto, 'inspecionar');
  assert.deepEqual([honesto.turno.horas, honesto.turno.inspGratis, honesto.rel.tal], [6, 0, 49]);
  const tarde = diante(4);
  tarde.turno.horas = 1;
  assert.equal(agir(tarde, { tipo: 'navio', acao: 'inspecionar' }).ok, false);
});

test('acusar: certo revela de graça; errado ofende e não repete', () => {
  const certo = diante(4, falso);
  faz(certo, 'acusar', 'registro');
  assert.deepEqual([certo.turno.horas, passo(certo).navio.revelado], [6, true]);
  const errado = diante(4);
  const antes = certo.estat.acusacoesCertas;
  faz(errado, 'acusar', 'calado');
  assert.equal(errado.estat.acusacoesCertas, antes - 1);
  assert.deepEqual([errado.rel.tal, passo(errado).acusavel, passo(errado).navio.revelado], [48, false, false]);
  assert.equal(agir(errado, { tipo: 'navio', acao: 'acusar', campo: 'registro' }).ok, false);
});

test('multar, apreender, comprar e acolher', () => {
  const multa = diante(4, falso);
  faz(multa, 'acusar', 'registro');
  faz(multa, 'multar');
  assert.deepEqual([multa.tesouro, multa.rel.bor, multa.rel.tal, multa.estoque.bor.comida], [1048, 48, 50, 8]);
  const armas = diante(4, armado);
  faz(armas, 'inspecionar'); faz(armas, 'apreender');
  assert.deepEqual([armas.armazem.armas, armas.tensao, armas.rel.tal, armas.estoque.bor.comida], [2, 28, 44, 8]);
  const barato = diante(4, { mentiras: ['valor_baixo'], valor: 60, real: { conteudo: 'nada' } });
  faz(barato, 'comprar');
  assert.deepEqual([barato.tesouro, barato.armazem.comida, barato.rel.tal], [940, 2, 47]);
  const gente = diante(9, { mentiras: ['sem_pista'], real: { conteudo: 'pessoas', pessoas: 14, qtd: 1 } });
  faz(gente, 'inspecionar');
  assert.equal(passo(gente).opcoes.find((o) => o.acao === 'apreender').rotulo, 'Acolher');
  faz(gente, 'apreender');
  assert.deepEqual([gente.povo, gente.cartas.favor, gente.estat.resgates, gente.flags.refugiados_acolhidos], [53, 1, 1, true]);
});

test('suborno: aceitar paga e marca', () => {
  const e = diante(4, { ...armado, suborno: 90 });
  assert.equal(passo(e).navio.suborno, 0);
  faz(e, 'inspecionar');
  assert.equal(passo(e).navio.suborno, 90);
  faz(e, 'liberar');
  assert.deepEqual([e.flags.suborno_aceito, e.estat.subornos, e.hoje.caixa.subornos], [true, 1, 90]);
});

test('guerra: o segundo do dia é infração; tonelagem e sem_limite mudam a conta', () => {
  const guerra = { tipo: 'guerra', carga: 'militar', qtd: 1, calado: 1, valor: 0, tripulacao: 200, real: { qtd: 1 } };
  const caso = (regra, passaram) => { const e = diante(6, guerra); if (regra) e.regras.push({ id: regra, ate: null }); e.turno.guerraHoje = { tal: 0, bor: 0, mer: 0, ...passaram }; faz(e, 'liberar'); return [e.hoje.infracoes > 0, e.tensao, e.arsenal.tal - partida(1).arsenal.tal > 0]; };
  assert.equal(caso(null, {})[0], false);
  assert.deepEqual(caso(null, { tal: 1 }).slice(0, 2), [true, 34]);
  assert.equal(caso(null, { bor: 1 })[0], false);
  assert.equal(caso('tonelagem', { bor: 1 })[0], true);
  assert.equal(caso('sem_limite', { tal: 2 })[0], false);
});

test('embargo: barrar é cumprir ordem, liberar é infração', () => {
  const e = diante(9, { bandeira: 'bor', origem: 'bor', registro: 'BOR-1', carga: 'energia', destino: 'tal', real: { bandeira: 'bor' } });
  e.regras.push({ id: 'embargo', pot: 'bor', ate: 12, desde: 8 });
  const f = clonar(e);
  faz(e, 'liberar');
  assert.ok(e.hoje.infracoes === 1 && e.tensao === 33);
  faz(f, 'barrar');
  assert.ok(f.rel.bor === 48 && f.estat.acertos > 0);
});

test('chamar troca o navio da vez e devolve o outro para a fila', () => {
  const e = diante(4);
  const antes = [e.turno.atual.id, ...e.turno.fila.map((n) => n.id)];
  const alvo = e.turno.fila[1].id;
  assert.ok(agir(e, { tipo: 'chamar', indice: 1 }).ok);
  assert.equal(e.turno.atual.id, alvo);
  assert.equal(e.turno.fila[0].id, antes[0]);
  assert.deepEqual([e.turno.atual.id, ...e.turno.fila.map((n) => n.id)].sort(), antes.sort());
  assert.equal(agir(diante(3), { tipo: 'chamar', indice: 0 }).ok, false);
});

test('campos aparecem aos poucos', () => {
  const campos = (dia) => passo(diante(dia)).navio.campos;
  assert.deepEqual([1, 2, 3, 4, 6, 8].map((d) => campos(d).length), [0, 2, 3, 4, 5, 6]);
  const n = passo(diante(1)).navio;
  assert.deepEqual([n.calado, n.transponder, n.tripulacao, n.registro], [null, null, null, 'TAL-1000']);
});

test('régua, radar, sussurro e dificuldade História geram alertas', () => {
  const alertas = (obras, extra = {}, ajustes = {}) => passo(diante(9, { ...armado, ...extra }, { obras, ...ajustes })).navio.alertas.map((a) => a.campo);
  assert.deepEqual(alertas([]), []);
  assert.deepEqual(alertas(['regua', 'radar']), ['calado', null]);
  assert.deepEqual(alertas([], { sussurro: true }), [null]);
  assert.deepEqual(alertas([], {}, { dificuldade: 'historia' }), ['calado']);
});

test('pôr do sol: quem fica na fila se ofende e todos consomem', () => {
  const e = diante(4);
  e.turno.horas = 1;
  const fila = e.turno.fila.map((n) => n.bandeira);
  const estoque = clonar(e.estoque);
  faz(e, 'liberar');
  assert.equal(passo(e).tipo, 'relatorio');
  assert.equal(e.hoje.desistiram, fila.length);
  assert.equal(e.estoque.tal.energia, estoque.tal.energia - 1);
  assert.equal(passo(e).mundo.length, 6);
  assert.equal(passo(e).linhas.reduce((s, l) => s + l.valor, 0), passo(e).saldo);
  assert.equal(situacaoEstoque(1), 'falta');
});

const ESPECIAL = {
  dia: 3, base: { nome: 'Elisa', tipo: 'fantasma', bandeira: 'bor', carga: 'lastro', visual: { chamineTorta: true } }, mentiras: ['bandeira_falsa'], real: { conteudo: 'nada' },
  ao: { liberar: { semPadrao: true, efeitos: { flag: 'passou' } }, acusar: { texto: 'Um óculos esquecido.', efeitos: { flag: 'visto' }, falas: [{ quem: 'capitao', texto: 'Sou {navio}.' }], evento: 'cena' } },
};
test('navio especial: dia certo, coerente, com efeitos, falas, achado e cena próprios', () => {
  usarConteudo({ NAVIOS_ESPECIAIS: { elisa: ESPECIAL }, EVENTOS_HISTORIA: [{ id: 'cena', momento: 'chamado', lugar: 'doca', falas: [{ quem: 'narrador', texto: '{navio}!' }] }] });
  try {
    const achar = (seed) => jogar(partida(seed), manso, (p) => p.tipo === 'navio' && p.navio.especial === 'elisa');
    const e = achar(3);
    assert.equal(e.dia, 3);
    assert.ok(e.turno.feitos.length >= 1 && e.turno.feitos.length <= 5);
    const n = passo(e).navio;
    assert.ok(!n.registro.startsWith('BOR') && n.visual.chamineTorta && n.qtd === 0 && n.calado === 0);
    const passar = clonar(e);
    const rel = clonar(passar.rel);
    faz(passar, 'liberar');
    assert.deepEqual([passar.flags.passou, passar.hoje.infracoes, passar.rel], [true, e.hoje.infracoes, rel]);
    const r = faz(e, 'acusar', 'registro');
    assert.deepEqual([r.falas[0].texto, r.navio.achados[0].texto, e.flags.visto], ['Sou Elisa.', 'Um óculos esquecido.', true]);
    assert.deepEqual([passo(e).tipo, passo(e).falas[0].texto, passo(e).momento, passo(e).capitao !== null], ['evento', 'Elisa!', 'turno', true]);
    agir(e, { tipo: 'escolha', indice: 0 });
    assert.equal(passo(e).navio.especial, 'elisa');
    const volta = achar(4);
    volta.turno.horas = 1;
    agir(volta, { tipo: 'chamar', indice: 0 });
    // No dia 3 ainda não se chama navio: o especial resolve-se ou espera a sua vez.
    assert.equal(passo(volta).navio.especial, 'elisa');
  } finally { usarConteudo(); }
});

test('especial que ficou na fila volta no dia seguinte', () => {
  usarConteudo({ NAVIOS_ESPECIAIS: { elisa: { ...ESPECIAL, dia: 4 } } });
  try {
    const e = jogar(partida(9), manso, (p) => p.tipo === 'navio' && p.navio.especial === 'elisa');
    if (e.turno.fila.length) agir(e, { tipo: 'chamar', indice: 0 });
    e.turno.horas = 1;
    faz(e, 'liberar');
    assert.ok(e.agenda.some((a) => a.navio === 'elisa' && a.dia === 5));
  } finally { usarConteudo(); }
});

test('sussurro marca só mentirosos', () => {
  for (let seed = 1; seed < 30; seed++) {
    const e = partida(seed);
    Object.assign(e, { dia: 10, ato: 2, agenda: [], amanha: { horas: 0, sussurro: true } });
    const marcados = gerarFila(e).filter((n) => n.sussurro);
    assert.equal(marcados.length, 2);
    assert.ok(marcados.every((n) => n.mentiras.length));
  }
});

test('conteúdo real de navios especiais gera fichas coerentes', () => {
  for (const id of Object.keys(conteudo().NAVIOS_ESPECIAIS)) {
    for (const clima of ['limpo', 'tempestade']) {
      const e = partida(77);
      Object.assign(e, { dia: 15, ato: 3, agenda: [{ dia: 15, navio: id }], clima });
      conteudo().NAVIOS_ESPECIAIS[id].quando = undefined;
      const n = gerarFila(e).find((x) => x.especial === id);
      const v = { ...visao(e, n), navio: n };
      // Mentira de carga que não é mercadoria (um cassino em navio de guerra) está no texto, não na tabela.
      const esperados = n.mentiras.filter((m) => m !== 'origem_absurda' || BENS.includes(n.carga)).map((m) => CAMPO_DA_MENTIRA[m]).filter(Boolean).sort();
      assert.deepEqual(suspeitos(v).sort(), esperados, `${id} (${clima})`);
    }
  }
});
