// Relatório do pôr do sol, contas da madrugada e a virada para o dia seguinte.
import {
  ARSENAL_DESIGUAL, CARTA, DESGASTE, DIAS, EM_FALTA, ESCOLA, NOITES_NO_VERMELHO, POVO_NOITE, REGRAS_DO_DIA, TARIFAS, TELEFONE, TENSAO_DIARIA, atoDoDia,
} from './numeros.js';
import { NOME_BEM, POTENCIAS, comSinal, falar, florins, plural } from './vocabulario.js';
import { custeio, emFalta, necessidades, precoAoVivo, situacaoEstoque } from './economia.js';
import { avisar, lembrar, mudar, porRegra, temObra, terminar } from './mudancas.js';
import { marcadorDeCenas } from './cenas.js';
import { hojeEmBranco } from './estreito.js';
import { sortearClima } from './manha.js';

const LINHAS = { pedagio: 'Pedágios', multas: 'Multas', subornos: 'Envelopes', compras: 'Compras', infracoes: 'Infrações' };

export function verPassoRelatorio(e) {
  const { hoje } = e;
  const linhas = Object.entries(LINHAS).filter(([k]) => hoje.caixa[k]).map(([k, rotulo]) => ({ rotulo, valor: hoje.caixa[k] }));
  const saldo = hoje.saldo;
  const resto = saldo - linhas.reduce((s, l) => s + l.valor, 0);
  if (resto) linhas.push({ rotulo: 'Acontecimentos', valor: resto });
  const notas = [];
  if (hoje.desistiram) notas.push(`${plural(hoje.desistiram, 'navio cansou', 'navios cansaram')} de esperar e ${hoje.desistiram === 1 ? 'foi' : 'foram'} embora.`);
  for (const pot of POTENCIAS) {
    const bens = emFalta(e).filter((x) => x.pot === pot).map((x) => NOME_BEM[x.bem]);
    if (bens.length) notas.push(`Falta ${bens.join(' e ')} ${falar(pot, 'em')}.`);
  }
  if (e.dia < DIAS) notas.push(`O custeio da Torre leva ${florins(custeio(e))} esta noite.`);
  if (e.dia < DIAS) notas.push(`A espera cansa: esta noite, Povo ${comSinal(-DESGASTE.povo[e.ato])}, relações ${comSinal(-Math.round(DESGASTE.rel[e.ato]))} e Tensão ${comSinal(TENSAO_DIARIA[e.ato])}, ou perto disso.`);
  return {
    tipo: 'relatorio', dia: e.dia, linhas, saldo, tesouro: hoje.cofre,
    mundo: necessidades.map(({ pot, bem }) => {
      const para = hoje.estoqueFim[pot][bem];
      return { pot, bem, de: hoje.estoque[pot][bem], para, situacao: situacaoEstoque(para) };
    }),
    notas, estat: { navios: hoje.navios, acertos: hoje.acertos, infracoes: hoje.infracoes },
  };
}

export function fecharRelatorio(e) {
  e.hoje.saldo = e.tesouro - e.hoje.tesouro;
  e.hoje.cofre = e.tesouro;
  e.hoje.estoqueFim = structuredClone(e.estoque);
}

function pagarDividas(e, r) {
  const vencidas = e.dividas.filter((d) => d.dia <= e.dia);
  e.dividas = e.dividas.filter((d) => d.dia > e.dia);
  for (const { pot, valor } of vencidas) {
    if (e.tesouro >= valor) {
      mudar(e, 'tesouro', -valor);
      avisar(r, 'info', 'Dívida paga', `${florins(valor)} ${falar(pot, 'a')}. Sem abraço.`);
    } else {
      e.flags.calote = true;
      mudar(e, `rel.${pot}`, TELEFONE.credito.calote.rel);
      mudar(e, 'tensao', TELEFONE.credito.calote.tensao);
      avisar(r, 'ruim', 'Calote', `Não havia ${florins(valor)} no cofre. ${falar(pot)} vai se lembrar.`);
    }
  }
}

function cobrarFaltas(e, r) {
  for (const { pot, bem } of emFalta(e)) {
    mudar(e, `rel.${pot}`, EM_FALTA.rel);
    mudar(e, 'tensao', EM_FALTA.tensao);
    avisar(r, 'ruim', `Falta ${NOME_BEM[bem]} ${falar(pot, 'em')}`, 'A relação cai, a Tensão sobe, e a culpa é sua. Oficialmente.');
  }
}

function respirarTensao(e) {
  const niveis = POTENCIAS.map((p) => e.arsenal[p]);
  const diferenca = Math.max(...niveis) - Math.min(...niveis);
  const corrida = ARSENAL_DESIGUAL.find(([minimo]) => diferenca >= minimo)?.[1] ?? 0;
  mudar(e, 'tensao', Math.max(0, TENSAO_DIARIA[e.ato] + corrida - (temObra(e, 'bateria') ? 1 : 0)));
}

/** Quanto mais alto o apoio, mais ele escorre: ninguém fica em 100 sem trabalho. */
function desgastar(e) {
  const perder = (chave, v, base) => mudar(e, chave, -base - Math.max(0, v - DESGASTE.conforto) * DESGASTE.folga);
  perder('povo', e.povo, DESGASTE.povo[e.ato]);
  POTENCIAS.forEach((p) => perder(`rel.${p}`, e.rel[p], DESGASTE.rel[e.ato]));
}

function ouvirPovo(e) {
  if (temObra(e, 'refeitorio')) mudar(e, 'povo', POVO_NOITE.refeitorio);
  if (precoAoVivo(e, 'comida') > POVO_NOITE.precoAlto) mudar(e, 'povo', POVO_NOITE.caro);
  if (e.tesouro < 0) mudar(e, 'povo', POVO_NOITE.vermelho);
}

function cumprirPalavra(e, r) {
  for (const p of e.promessas.filter((x) => x.ate <= e.dia && !x.quebrada)) {
    e.flags.promessa_cumprida = true;
    mudar(e, `rel.${p.pot}`, TELEFONE.promessa.cumpriu);
    avisar(r, 'bom', 'Promessa cumprida', `Você manteve a palavra ${falar(p.pot, 'com')}. Repararam.`);
  }
  e.promessas = e.promessas.filter((x) => x.ate > e.dia && !x.quebrada);
  for (const { faccao } of e.compromissos.filter((c) => c.dia <= e.dia)) {
    const chave = faccao === 'ves' ? 'povo' : `rel.${faccao}`;
    const atual = faccao === 'ves' ? e.povo : e.rel[faccao];
    if (atual >= CARTA.promessa.perdoa) continue;
    mudar(e, chave, CARTA.promessa.rel);
    avisar(r, 'ruim', 'Cobraram a promessa', `O que você prometeu no Conselho ${falar(faccao, 'a')} não veio. Ficou o rancor.`);
  }
  e.compromissos = e.compromissos.filter((c) => c.dia > e.dia);
}

function lucrarComEscola(e) {
  if (!temObra(e, 'escola')) return;
  mudar(e, 'rel.liv', ESCOLA.rel);
  if ((e.dia - e.ultimas.escola) % ESCOLA.favorACada === 0 && e.dia > e.ultimas.escola) mudar(e, 'cartas.favor', 1);
}

export const registrarHistorico = (e) => {
  e.historico = [...e.historico.filter((h) => h.dia !== e.dia), { dia: e.dia, tesouro: e.tesouro, povo: e.povo, tensao: e.tensao, tal: e.rel.tal, bor: e.rel.bor, mer: e.rel.mer }];
};

/** Tudo que acontece enquanto a Torre dorme. */
export function virarNoite(e, r) {
  pagarDividas(e, r);
  mudar(e, 'tesouro', -custeio(e));
  cobrarFaltas(e, r);
  respirarTensao(e);
  for (const [faccao, taxa] of Object.entries(e.tarifa)) mudar(e, `rel.${faccao}`, TARIFAS[taxa] ?? 0);
  desgastar(e);
  ouvirPovo(e);
  lucrarComEscola(e);
  cumprirPalavra(e, r);
  e.regras = e.regras.filter((x) => x.ate === null || x.ate > e.dia);
  e.vermelho = e.tesouro < 0 ? e.vermelho + 1 : 0;
  if (e.tesouro < 0) avisar(r, 'ruim', 'Cofre no vermelho', `${e.vermelho}ª noite seguida. Na ${NOITES_NO_VERMELHO}ª, a Torre fecha.`);
  registrarHistorico(e);
  if (e.vermelho >= NOITES_NO_VERMELHO) { terminar(e, 'falencia'); return; }
  e.dia += 1;
  iniciarDia(e, r);
}

const NOITE_DO_CONSELHO = { 7: 'tonelagem', 14: 'forca_paz' };

function roteiroDoDia(e) {
  const cenas = marcadorDeCenas;
  const passos = [cenas('manha'), { tipo: 'manha' }, { tipo: 'navio' }, { tipo: 'relatorio' }, cenas('noite')];
  if (e.dia === DIAS) return [...passos, { tipo: 'conselho', id: 'conferencia' }];
  const votacao = NOITE_DO_CONSELHO[e.dia];
  // Depois do voto, procura de novo cenas de noite: as que comentam o resultado só passam a valer agora.
  return [...passos, { tipo: 'gabinete' }, ...(votacao ? [{ tipo: 'conselho', id: votacao }, { ...cenas('noite'), avulso: true }] : []), { tipo: 'virada' }];
}

export function iniciarDia(e, r) {
  e.ato = atoDoDia(e.dia);
  for (const id of REGRAS_DO_DIA[e.dia] ?? []) porRegra(e, { id });
  e.hoje = hojeEmBranco(e);
  e.jornal = null;
  e.clima = sortearClima(e);
  e.pendentes = [...e.pendentes, ...roteiroDoDia(e)];
  lembrar(e, r, { 2: 'passagem', 8: ['mare_liberum', 'malaca'], 15: 'suez' }[e.dia]);
}
