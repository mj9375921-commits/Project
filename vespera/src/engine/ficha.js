// O que a tela pode saber de um navio. A verdade (`mentiras`, `real`) só sai daqui depois de `revelado`.
import { ACOLHER, DIAS, DIA_CHAMAR, DIA_COMPRAR, DIA_DO_CAMPO, DIA_INSPECIONAR, DIFICULDADES, MULTA, TRIPULACAO_MAXIMA, VALOR_DA_ARMA } from './numeros.js';
import { BENS, CAMPO_DA_MENTIRA, CAMPOS, EXPORTA, NOME_BEM, NOME_TIPO, PREFIXO, falar, florins, maiuscula, plural } from './vocabulario.js';
import { precisa, precoMercado, situacaoEstoque, valorMercado } from './economia.js';
import { espaco, temObra } from './mudancas.js';
import { texto } from './texto.js';

export const camposEnsinados = (e) => CAMPOS.filter((c) => e.dia >= DIA_DO_CAMPO[c]);
export const caladoNormal = (e, n) => n.qtd + (e.clima === 'tempestade' ? 1 : 0);
export const pedagio = (e, n) => Math.round((n.valor * (e.tarifa[n.bandeira] ?? 10)) / 100);
export const valorReal = (e, n) => (BENS.includes(n.carga) ? valorMercado(e, n.carga, n.real.qtd) : n.valor) + n.real.armas * VALOR_DA_ARMA;
export const multaDevida = (e, n) => Math.round(Math.min(MULTA.max, Math.max(MULTA.min, valorReal(e, n) * MULTA.fracao)));
export const promessaAtiva = (e, pot) => e.promessas.find((p) => p.pot === pot && !p.quebrada && e.dia <= p.ate);

const temRegra = (e, id) => e.regras.some((x) => x.id === id && e.dia >= (x.desde ?? 0));

/** Navio de guerra além do permitido hoje. Depende do que já passou, não do que o navio esconde. */
export function excessoDeGuerra(e, n) {
  if (n.tipo !== 'guerra' || temRegra(e, 'sem_limite')) return false;
  const { guerraHoje } = e.turno;
  if (temRegra(e, 'tonelagem')) return Object.values(guerraHoje).some((x) => x > 0);
  return (guerraHoje[n.bandeira] ?? 0) > 0;
}

export function sobEmbargo(e, n) {
  return e.regras.some((x) => x.id === 'embargo' && e.dia >= (x.desde ?? 0)
    && (!x.pot || n.bandeira === x.pot || n.origem === x.pot) && (!x.bem || n.carga === x.bem));
}

/** Tudo que está errado com o navio: as mentiras dele e as ordens do dia que ele fere. */
export const culpas = (e, n) => [...n.mentiras, ...(excessoDeGuerra(e, n) ? ['excesso_guerra'] : []), ...(sobEmbargo(e, n) ? ['embargo'] : [])];

const EXPLICAR = {
  bandeira_falsa: (e, n) => {
    const dono = Object.keys(PREFIXO).find((f) => n.registro.startsWith(PREFIXO[f]));
    return `A bandeira é ${falar(n.bandeira, 'de')}, mas o registro ${n.registro} é ${falar(dono ?? n.real.bandeira, 'de')}.`;
  },
  carga_oculta: (e, n) => `O casco marca ${n.calado}. Pela carga declarada, devia marcar ${caladoNormal(e, n)}.`,
  origem_absurda: (e, n) => (BENS.includes(n.carga)
    ? `${maiuscula(falar(n.origem, 'o'))} não vende ${NOME_BEM[n.carga]}: vende ${NOME_BEM[EXPORTA[n.origem]] ?? 'outra coisa'}.` : 'A carga não combina com a origem.'),
  valor_baixo: (e, n) => `A carga vale perto de ${florins(BENS.includes(n.carga) ? valorMercado(e, n.carga, n.qtd) : n.valor * 2)}. Declararam ${n.valor}.`,
  apagado: () => 'O transponder estava desligado.',
  espiao: (e, n) => `${n.tripulacao} pessoas a bordo. ${maiuscula(NOME_TIPO[n.tipo])} leva no máximo ${TRIPULACAO_MAXIMA[n.tipo]}.`,
  sem_pista: () => 'Por fora, nada denunciava. Só abrindo os porões.',
  excesso_guerra: (e, n) => (temRegra(e, 'tonelagem') ? 'O Conselho só permite 1 navio de guerra por dia.' : `Já passou hoje um navio de guerra ${falar(n.bandeira, 'de')}.`),
  embargo: () => 'O navio está sob embargo.',
};
export const explicar = (e, n, culpa) => EXPLICAR[culpa](e, n);
export const campoDa = (culpa) => CAMPO_DA_MENTIRA[culpa] ?? null;

/** Mentiras cuja pista já foi ensinada e está à vista na ficha. */
export const pistas = (e, n) => n.mentiras.filter((m) => CAMPO_DA_MENTIRA[m] && e.dia >= DIA_DO_CAMPO[CAMPO_DA_MENTIRA[m]]);

function alertas(e, n) {
  if (n.revelado) return [];
  const avisos = [];
  const sobra = n.calado - caladoNormal(e, n);
  const por = (campo, texto) => avisos.push({ campo, texto });
  if (temObra(e, 'regua') && sobra > 0 && e.dia >= DIA_DO_CAMPO.calado) por('calado', `A régua apita: ${plural(sobra, 'marca', 'marcas')} acima do normal.`);
  if (temObra(e, 'radar') && n.real.armas > 0) por(null, 'Eco metálico no radar.');
  if (n.sussurro) por(null, 'Sussurro do cais: este aqui mente.');
  if (DIFICULDADES[e.dificuldade].destaque && e.dia > 1) {
    for (const m of pistas(e, n)) if (!avisos.some((a) => a.campo === CAMPO_DA_MENTIRA[m])) por(CAMPO_DA_MENTIRA[m], 'Olhe este campo com calma.');
  }
  return avisos;
}

/** NavioVisao do contrato (seção 6). Campo ainda não ensinado sai como `null`. */
export function verNavio(e, n) {
  const campos = camposEnsinados(e);
  const seEnsinado = (campo) => (campos.includes(campo) ? n[campo] : null);
  return {
    id: n.id, nome: n.nome, tipo: n.tipo, bandeira: n.bandeira, registro: n.registro, origem: n.origem, destino: n.destino,
    carga: n.carga, cargaTexto: n.cargaTexto, qtd: n.qtd, valor: n.valor,
    calado: seEnsinado('calado'), transponder: seEnsinado('transponder'), tripulacao: seEnsinado('tripulacao'),
    capitao: { ...n.capitao }, fala: texto(n.fala, e, { navio: n.nome }), passe: n.passe, campos, visual: { ...n.visual }, alertas: alertas(e, n),
    revelado: n.revelado, achados: n.revelado ? n.achados.map((a) => ({ ...a, texto: texto(a.texto, e, { navio: n.nome }) })) : [], conteudo: n.revelado ? n.real.conteudo : null,
    suborno: n.revelado ? n.suborno : 0, especial: n.especial,
  };
}

const precoDoPaoAlto = (e) => precoMercado(e, 'comida') > ACOLHER.precoDoPao;

/** O que se pode apreender depois de revelado, com o rótulo do botão. */
function apreensao(e, n) {
  const { conteudo, armas, qtd } = n.real;
  if (conteudo === 'pessoas') return { rotulo: 'Acolher', detalhe: `Abrigo para ${n.real.pessoas}. ${precoDoPaoAlto(e) ? 'O pão está caro: o Povo reclama' : 'O Povo aprova'}` };
  if (conteudo === 'armas') return { rotulo: 'Apreender', detalhe: `${plural(armas, 'caixa de armas', 'caixas de armas')}. Tensão cai, relação cai mais` };
  if (n.mentiras.includes('espiao')) return { rotulo: 'Deter os espiões', detalhe: 'Rende 1 carta Segredo e uma inimizade' };
  if (conteudo === 'mercadoria') return { rotulo: 'Apreender', detalhe: `${Math.max(qtd - n.qtd, 0) || qtd} de ${NOME_BEM[n.carga]} para o armazém` };
  return null;
}

function motivoCompra(e, n) {
  if (!BENS.includes(n.carga) || n.qtd < 1) return 'Não há carga à venda.';
  if (e.tesouro < n.valor) return 'Faltam florins.';
  if (espaco(e) < n.qtd) return `O armazém não tem espaço para ${n.qtd}.`;
  return '';
}

export function opcoesDoNavio(e, n) {
  const { horas, inspGratis } = e.turno;
  const promessa = promessaAtiva(e, n.bandeira);
  const quebra = (detalhe) => (promessa ? 'Quebra a sua promessa' : detalhe);
  const errado = n.revelado && n.mentiras.length > 0;
  const taxa = pedagio(e, n);
  const opcao = (acao, rotulo, detalhe, motivo = '') => ({ acao, rotulo, detalhe, disponivel: !motivo, motivo });
  const ordem = excessoDeGuerra(e, n) || sobEmbargo(e, n);

  if (errado) {
    const { conteudo } = n.real;
    const espiao = n.mentiras.includes('espiao');
    const alvo = apreensao(e, n);
    const semMulta = conteudo === 'armas' ? 'Arma não paga multa.' : conteudo === 'pessoas' ? 'Gente não paga multa.' : espiao ? 'Espião não paga multa.' : '';
    return [
      opcao('liberar', conteudo === 'pessoas' ? 'Deixar seguir' : 'Liberar assim mesmo', n.suborno ? `Aceitar ${florins(n.suborno)} e olhar para o lado` : `Pedágio de ${florins(taxa)}`),
      opcao('multar', 'Multar', quebra(`Passa e paga ${florins(multaDevida(e, n))}`), semMulta),
      opcao('apreender', alvo?.rotulo ?? 'Apreender', quebra(alvo?.detalhe ?? ''), alvo ? '' : 'Não há o que apreender.'),
      opcao('barrar', 'Barrar', quebra('O navio volta')),
    ];
  }
  const opcoes = [opcao('liberar', 'Liberar', ordem ? explicar(e, n, excessoDeGuerra(e, n) ? 'excesso_guerra' : 'embargo') : taxa ? `Pedágio de ${florins(taxa)}` : 'Não paga pedágio')];
  if (e.dia >= DIA_INSPECIONAR && !n.revelado) {
    opcoes.push(opcao('inspecionar', 'Inspecionar', quebra(inspGratis ? 'De graça, pela Sala de Escuta' : 'Gasta 1 hora a mais'), inspGratis || horas >= 2 ? '' : 'Não dá mais tempo hoje.'));
  }
  if (e.dia >= DIA_COMPRAR) {
    const motivo = motivoCompra(e, n);
    opcoes.push(opcao('comprar', 'Comprar a carga', motivo ? '' : quebra(`${n.qtd} de ${NOME_BEM[n.carga]} por ${florins(n.valor)}`), motivo));
  }
  opcoes.push(opcao('barrar', 'Barrar', quebra('O navio volta')));
  return opcoes;
}

export const podeAcusar = (e, n) => e.dia >= DIA_DO_CAMPO.registro && !n.revelado && !n.acusado;
export const podeChamar = (e) => e.dia >= DIA_CHAMAR && e.dia <= DIAS && e.turno.fila.length > 0;

export function verPassoNavio(e) {
  const { atual: n, fila, horas, horasMax, clima, precos } = e.turno;
  const pede = precisa(n.destino, n.carga);
  return {
    tipo: 'navio', navio: verNavio(e, n), opcoes: opcoesDoNavio(e, n), acusavel: podeAcusar(e, n), horas, horasMax, restantes: fila.length,
    fila: fila.map(({ bandeira, tipo, sussurro, passe }) => ({ bandeira, tipo, sussurro, passe })), podeChamar: podeChamar(e),
    necessidade: pede ? { pot: n.destino, bem: n.carga, situacao: situacaoEstoque(e.estoque[n.destino][n.carga]) } : null,
    mercado: { ...precos }, clima,
  };
}
