// As decisões sobre cada navio e o fim do turno.
import { APERTO, ACOLHER, CONSUMO, DIAS, EFEITO, INFRACAO, TELEFONE } from './numeros.js';
import { NOME_BEM, POTENCIAS, falar, florins, maiuscula, plural } from './vocabulario.js';
import { emFalta, necessidades, precisa, precoMercado, valorMercado } from './economia.js';
import { aplicar, avisar, espaco, lembrar, mudar } from './mudancas.js';
import { campoDa, culpas, explicar, multaDevida, opcoesDoNavio, pedagio, podeAcusar, podeChamar, camposEnsinados, promessaAtiva, verNavio } from './ficha.js';
import { chamarCena, verFalas } from './cenas.js';
import { conteudo } from './conteudo.js';
import { inteiro, tirar } from './rng.js';

const REACAO = {
  liberar: ['liberado', 'feliz'], barrar: ['barrado', 'bravo'], inspecionar: ['inspecionado', 'serio'], comprar: ['comprado', 'neutro'],
  multar: ['multado', 'bravo'], apreender: ['apreendido', 'bravo'], acusar: ['acusado_certo', 'surpreso'], errar: ['acusado_errado', 'bravo'], chamar: ['chamado', 'feliz'],
};
const VERBETE_DA_ACUSACAO = { calado: 'calado', registro: 'bandeira', transponder: 'frota_fantasma' };
const VERBETE_DA_FALTA = { comida: 'graos', energia: 'ormuz', industria: 'conteiner' };

/** Relações, tensão e multas padrão, que um navio de roteiro pode dispensar com `semPadrao`. */
const semPadrao = (n, acao) => Boolean(reacaoEspecial(n, acao)?.semPadrao);
const acolhendo = (n, acao) => acao === 'apreender' && n.real.conteudo === 'pessoas';
function reacaoEspecial(n, acao) {
  const ao = conteudo().NAVIOS_ESPECIAIS[n.especial]?.ao;
  return (acolhendo(n, acao) && ao?.acolher) || ao?.[acao];
}

function anotar(e, chave, valor) {
  if (!valor) return;
  mudar(e, 'tesouro', valor);
  e.hoje.caixa[chave] = (e.hoje.caixa[chave] ?? 0) + valor;
}

function falarCapitao(e, n, r, acao) {
  if (acolhendo(n, acao)) return;
  const [chave, humor] = REACAO[acao];
  const fala = tirar(e, `reacao.${chave}`, conteudo().FALAS_CAPITAO.reacao?.[chave]);
  if (fala) r.falas.push(...verFalas(e, [{ quem: 'capitao', humor, texto: fala }], { navio: n.nome }));
}

/** Soma o que o navio de roteiro acrescenta à ação: efeitos, falas no lugar da reação comum e uma cena logo em seguida. */
function reagir(e, n, r, acao) {
  const ao = reacaoEspecial(n, acao);
  if (!ao) { falarCapitao(e, n, r, acao); return; }
  aplicar(e, ao.efeitos, r);
  if (ao.falas?.length) r.falas.push(...verFalas(e, ao.falas, { navio: n.nome }));
  else falarCapitao(e, n, r, acao);
  if (ao.texto) {
    if (acao === 'inspecionar' || acao === 'acusar') n.achados.unshift({ campo: null, texto: verFalas(e, [{ texto: ao.texto }], { navio: n.nome })[0].texto, grave: false });
    else avisar(r, 'info', n.nome, verFalas(e, [{ texto: ao.texto }], { navio: n.nome })[0].texto);
  }
  if (ao.evento) chamarCena(e, ao.evento, { navio: n.nome, capitao: n.capitao });
}

function acertar(e, n) {
  if (n.contado) return;
  n.contado = true;
  e.estat.acertos += 1;
  e.hoje.acertos += 1;
}

function quebrarPromessa(e, n, r) {
  const p = promessaAtiva(e, n.bandeira);
  if (!p) return;
  p.quebrada = true;
  e.flags.promessa_quebrada = true;
  mudar(e, `rel.${p.pot}`, TELEFONE.promessa.quebrou);
  avisar(r, 'ruim', 'Promessa quebrada', `Você tinha dado sua palavra ${falar(p.pot, 'a')}.`);
}

function revelar(e, n, r) {
  n.revelado = true;
  const achar = (chave) => tirar(e, `ACHADOS.${chave}`, conteudo().ACHADOS[chave]);
  const por = (campo, texto, grave) => { if (texto) n.achados.push({ campo, texto, grave }); };
  n.mentiras.forEach((m) => por(campoDa(m), explicar(e, n, m), true));
  if (!n.mentiras.length) por(null, achar('limpo'), false);
  else if (n.mentiras.includes('espiao')) por(null, achar('espiao'), true);
  else if (n.real.conteudo) por(null, achar(n.real.conteudo), n.real.conteudo === 'armas');
  if (n.mentiras.includes('espiao')) lembrar(e, r, 'navio_espiao');
  const suborno = n.suborno && tirar(e, 'FALAS_CAPITAO.suborno', conteudo().FALAS_CAPITAO.suborno);
  if (suborno) r.falas.push(...verFalas(e, [{ quem: 'capitao', humor: 'neutro', texto: suborno }], { navio: n.nome }));
}

const destinoAperta = (e, n) => precisa(n.destino, n.carga) && e.estoque[n.destino][n.carga] < APERTO;
const mudarRel = (e, faccao, delta) => mudar(e, `rel.${faccao}`, delta);

function entregar(e, n, qtd) {
  if (precisa(n.destino, n.carga)) mudar(e, `estoque.${n.destino}.${n.carga}`, qtd);
}

function cobrarPedagio(e, n, r) {
  const taxa = pedagio(e, n);
  if (!taxa) return;
  anotar(e, 'pedagio', taxa);
  e.estat.florinsPedagio += taxa;
  lembrar(e, r, 'pedagio');
}

function passarArmas(e, n) {
  mudar(e, 'tensao', EFEITO.armas.tensao);
  if (!POTENCIAS.includes(n.destino)) return;
  mudar(e, `arsenal.${n.destino}`, 1);
  POTENCIAS.filter((p) => p !== n.destino).forEach((p) => mudarRel(e, p, EFEITO.armas.outras));
}

/** O preço de deixar passar o que não devia. No primeiro dia é só aviso: a pessoa ainda está aprendendo. */
function punir(e, n, r, erros) {
  const sabia = n.revelado;
  e.estat.infracoes += 1;
  e.hoje.infracoes += 1;
  const motivos = erros.map((c) => explicar(e, n, c)).join(' ');
  if (e.dia === 1) { avisar(r, 'infracao', 'Passou um mentiroso', `${motivos} Hoje é só aviso; amanhã já custa.`); return; }
  let multa = 0;
  for (const c of erros) {
    if (c === 'excesso_guerra') { mudar(e, 'tensao', EFEITO.guerraExcesso); continue; }
    if (c === 'embargo') {
      multa -= EFEITO.embargo.tesouro;
      mudar(e, 'tensao', EFEITO.embargo.tensao);
      POTENCIAS.filter((p) => p !== n.bandeira).forEach((p) => mudarRel(e, p, EFEITO.embargo.outras));
      continue;
    }
    const { tesouro = 0, ...resto } = INFRACAO[c];
    multa -= tesouro;
    aplicar(e, resto, r);
    if (c === 'espiao') e.flags.espiao_passou = true;
  }
  anotar(e, 'infracoes', -multa);
  const { conteudo: dentro } = n.real;
  if (dentro === 'armas') passarArmas(e, n);
  const levava = { armas: ' Levava armas.', pessoas: ' Levava gente escondida.' }[dentro] ?? '';
  avisar(r, 'infracao', sabia ? 'Você deixou passar' : 'Infração', `${motivos}${sabia ? '' : levava}${multa ? ` Multa de ${florins(multa)}.` : ''}`);
}

function liberar(e, n, r) {
  const erros = culpas(e, n).filter((c) => c !== 'valor_baixo');
  const aperta = destinoAperta(e, n);
  const gente = n.revelado && n.real.conteudo === 'pessoas';
  cobrarPedagio(e, n, r);
  entregar(e, n, n.real.qtd);
  e.estat.liberados += 1;
  if (n.tipo === 'guerra') e.turno.guerraHoje[n.bandeira] = (e.turno.guerraHoje[n.bandeira] ?? 0) + 1;
  if (semPadrao(n, 'liberar')) return;
  if (n.tipo === 'guerra') mudar(e, `arsenal.${n.bandeira}`, 1);
  if (n.revelado && n.mentiras.length) {
    if (n.suborno) {
      anotar(e, 'subornos', n.suborno);
      e.estat.subornos += 1;
      e.flags.suborno_aceito = true;
    }
    mudarRel(e, n.real.bandeira, EFEITO.vistaGrossa);
  }
  if (gente) {
    mudarRel(e, n.origem, -1);
    avisar(r, 'info', 'Seguiram viagem', `${maiuscula(plural(n.real.pessoas, 'pessoa', 'pessoas'))} que ninguém viu. Nem você.`);
    return;
  }
  if (erros.length) { punir(e, n, r, erros); return; }
  mudarRel(e, n.bandeira, n.tipo === 'guerra' ? EFEITO.guerraLiberado : EFEITO.honesto.flag);
  if (aperta) mudarRel(e, n.destino, EFEITO.honesto.destino + (n.passe === 'urgente' ? EFEITO.urgente.liberar : 0));
  if (n.mentiras.length) avisar(r, 'ruim', 'Pedágio perdido', explicar(e, n, 'valor_baixo'));
  else acertar(e, n);
}

function barrar(e, n, r) {
  e.estat.barrados += 1;
  if (semPadrao(n, 'barrar')) return;
  const erros = culpas(e, n);
  if (erros.length) {
    mudarRel(e, n.bandeira, erros.includes('embargo') ? EFEITO.embargo.barrar : EFEITO.barrarIrregular);
    if (n.real.conteudo === 'armas') mudar(e, 'tensao', EFEITO.barrarArmas);
    acertar(e, n);
    if (!n.revelado) avisar(r, 'bom', 'Barrado com razão', erros.map((c) => explicar(e, n, c)).join(' '));
    return;
  }
  const passe = n.passe === 'diplomatico' ? EFEITO.passe.barrar : 0;
  mudarRel(e, n.bandeira, (n.tipo === 'guerra' ? EFEITO.guerraBarrado : EFEITO.barrarHonesto.flag) + passe);
  if (destinoAperta(e, n) && n.destino !== n.bandeira) mudarRel(e, n.destino, EFEITO.barrarHonesto.destino + (n.passe === 'urgente' ? EFEITO.urgente.barrar : 0));
  avisar(r, 'ruim', 'Estava tudo em ordem', `O capitão volta para casa com uma história sobre você. ${maiuscula(falar(n.bandeira, 'o'))} não ${n.bandeira === 'liv' || n.bandeira === 'sem' ? 'gostaram' : 'gostou'}.`);
}

function comprar(e, n, r) {
  const barato = n.mentiras.includes('valor_baixo');
  anotar(e, 'compras', -n.valor);
  const cabe = Math.min(espaco(e), n.real.qtd);
  mudar(e, `armazem.${n.carga}`, cabe);
  mudar(e, 'armazem.armas', Math.min(espaco(e), n.real.armas));
  e.estat.comprados += 1;
  e.estat.florinsLucro -= n.valor;
  lembrar(e, r, 'compra');
  if (n.mentiras.length || !culpas(e, n).length) acertar(e, n);
  if (!semPadrao(n, 'comprar')) mudarRel(e, n.bandeira, barato ? EFEITO.comprarBarato : EFEITO.comprar);
  const surpresa = n.real.armas ? ' Entre os caixotes havia armas.' : n.real.conteudo === 'pessoas' ? ' Entre os caixotes havia gente: seguiu para o abrigo do porto.' : '';
  avisar(r, barato ? 'bom' : 'info', barato ? 'Bom negócio' : 'Carga comprada',
    `${cabe} de ${NOME_BEM[n.carga]} no armazém por ${florins(n.valor)}${barato ? `. Vale perto de ${valorMercado(e, n.carga, n.real.qtd)}` : ''}.${surpresa}`);
}

function multar(e, n) {
  const valor = multaDevida(e, n);
  anotar(e, 'multas', valor);
  entregar(e, n, n.real.qtd);
  e.estat.multados += 1;
  acertar(e, n);
  if (!semPadrao(n, 'multar')) mudarRel(e, n.real.bandeira, EFEITO.multar);
}

function apreender(e, n, r) {
  acertar(e, n);
  if (acolhendo(n, 'apreender')) { acolher(e, n, r); return; }
  const { conteudo: dentro, armas, qtd } = n.real;
  const padrao = !semPadrao(n, 'apreender');
  e.estat.apreendidos += 1;
  if (padrao) mudarRel(e, n.real.bandeira, EFEITO.apreender);
  if (dentro === 'armas') {
    const cabem = Math.min(espaco(e), armas);
    mudar(e, 'armazem.armas', cabem);
    if (padrao) mudar(e, 'tensao', EFEITO.apreenderArmas);
    entregar(e, n, qtd);
    avisar(r, 'bom', 'Armas apreendidas', cabem < armas ? 'O armazém encheu: o resto foi para o fundo do canal.' : `${maiuscula(plural(armas, 'caixa', 'caixas'))} no armazém. O resto da carga segue viagem.`);
  } else if (n.mentiras.includes('espiao')) {
    mudar(e, 'cartas.segredo', 1);
    avisar(r, 'bom', 'Espiões detidos', 'Eles sabiam muita coisa. Agora você sabe também: 1 carta Segredo.');
  } else {
    const alvo = Math.max(qtd - n.qtd, 0) || qtd;
    const cabem = Math.min(espaco(e), alvo);
    mudar(e, `armazem.${n.carga}`, cabem);
    entregar(e, n, qtd - alvo);
    avisar(r, 'bom', 'Carga apreendida', cabem ? `${cabem} de ${NOME_BEM[n.carga]} no armazém.` : 'O armazém está cheio: a carga foi doada ao cais.');
  }
}

function acolher(e, n, r) {
  e.estat.resgates += 1;
  e.flags.refugiados_acolhidos = true;
  entregar(e, n, n.real.qtd);
  if (semPadrao(n, 'apreender')) return;
  const caro = precoMercado(e, 'comida') > ACOLHER.precoDoPao;
  mudar(e, 'povo', caro ? ACOLHER.povoSemPao : ACOLHER.povoComPao);
  mudarRel(e, n.origem, ACOLHER.origem);
  mudar(e, 'cartas.favor', 1);
  avisar(r, caro ? 'info' : 'bom', 'Acolhidos', `${plural(n.real.pessoas, 'pessoa dorme', 'pessoas dormem')} em Vigia esta noite. ${caro ? 'O pão está caro, e o cais resmunga.' : 'O cais arranjou cobertores.'} Você ganhou 1 carta Favor.`);
}

const DECIDIR = { liberar, barrar, comprar, multar, apreender };
const ANIMACAO = { liberar: 'passa', barrar: 'volta', comprar: 'compra', multar: 'multa', apreender: 'apreende' };
const QUEBRA_PROMESSA = ['inspecionar', 'barrar', 'comprar', 'multar', 'apreender'];

function decidir(e, n, acao, r) {
  if (n.mentiras.includes('espiao')) lembrar(e, r, 'navio_espiao');
  if (n.tipo === 'guerra') lembrar(e, r, 'montreux');
  if (QUEBRA_PROMESSA.includes(acao)) quebrarPromessa(e, n, r);
  const { turno } = e;
  turno.horas = Math.max(0, turno.horas - 1);
  turno.atual = null;
  e.estat.navios += 1;
  e.hoje.navios += 1;
  if (n.especial) e.vistos.navios[n.especial] = e.dia;
  lembrar(e, r, 'corrente');
  const infracoes = e.hoje.infracoes;
  DECIDIR[acao](e, n, r);
  r.animacao = ANIMACAO[acao];
  turno.feitos.push({ id: n.id, nome: n.nome, tipo: n.tipo, bandeira: n.bandeira, decisao: acao, certo: Boolean(n.contado), infracao: e.hoje.infracoes > infracoes });
  reagir(e, n, r, acao);
}

function inspecionar(e, n, r) {
  const { turno } = e;
  quebrarPromessa(e, n, r);
  if (turno.inspGratis) turno.inspGratis -= 1; else turno.horas -= 1;
  e.estat.inspecionados += 1;
  revelar(e, n, r);
  if (n.mentiras.length) acertar(e, n);
  else if (!semPadrao(n, 'inspecionar')) mudarRel(e, n.bandeira, EFEITO.inspecionarHonesto + (n.passe === 'diplomatico' ? EFEITO.passe.inspecionar : 0));
  r.animacao = 'inspeciona';
  reagir(e, n, r, 'inspecionar');
  r.navio = verNavio(e, n);
}

function acusar(e, n, campo, r) {
  if (n.mentiras.some((m) => campoDa(m) === campo)) {
    e.estat.acusacoesCertas += 1;
    acertar(e, n);
    revelar(e, n, r);
    lembrar(e, r, VERBETE_DA_ACUSACAO[campo]);
    avisar(r, 'bom', 'Na mosca', n.mentiras.filter((m) => campoDa(m) === campo).map((m) => explicar(e, n, m)).join(' '));
    reagir(e, n, r, 'acusar');
  } else {
    n.acusado = true;
    e.estat.acusacoesErradas += 1;
    mudarRel(e, n.bandeira, EFEITO.acusarErrado);
    avisar(r, 'ruim', 'Acusação errada', 'Esse campo está em ordem. O capitão se ofendeu e não aceita outra acusação.');
    falarCapitao(e, n, r, 'errar');
  }
  r.navio = verNavio(e, n);
}

export function agirNoEstreito(e, acao, r) {
  const { atual: n, fila } = e.turno;
  if (acao.tipo === 'chamar') {
    if (!podeChamar(e)) return 'Ainda não dá para chamar outro navio.';
    if (!Number.isInteger(acao.indice) || !fila[acao.indice]) return 'Esse navio não está na fila.';
    const [chamado] = fila.splice(acao.indice, 1);
    fila.unshift(n);
    e.turno.atual = chamado;
    falarCapitao(e, chamado, r, 'chamar');
    return '';
  }
  if (acao.tipo !== 'navio') return 'Há um navio esperando a sua decisão.';
  if (acao.acao === 'acusar') {
    if (!podeAcusar(e, n)) return e.dia < 2 ? 'Acusar fica para amanhã.' : 'Não é mais possível acusar este navio.';
    if (!camposEnsinados(e).includes(acao.campo)) return 'Esse campo não pode ser acusado.';
    acusar(e, n, acao.campo, r);
    return '';
  }
  const opcao = opcoesDoNavio(e, n).find((o) => o.acao === acao.acao);
  if (!opcao) return 'Isso não é possível com este navio.';
  if (!opcao.disponivel) return opcao.motivo;
  if (acao.acao === 'inspecionar') inspecionar(e, n, r); else decidir(e, n, acao.acao, r);
  return '';
}

/** Traz o próximo navio. Devolve false quando o turno acabou. */
export function trazerNavio(e) {
  const { turno } = e;
  if (turno.atual) return true;
  if (turno.horas <= 0 || !turno.fila.length) return false;
  turno.atual = turno.fila.shift();
  return true;
}

export const hojeEmBranco = (e) => ({
  tesouro: e.tesouro, estoque: structuredClone(e.estoque), caixa: {}, navios: 0, acertos: 0, infracoes: 0, desistiram: 0, fechado: false,
  cenaApos: inteiro(e, 2, 4),
});

/** Pôr do sol: quem ficou na fila vai embora, e as potências consomem um dia de estoque. */
export function fecharTurno(e, r) {
  for (const n of [e.turno.atual, ...e.turno.fila].filter(Boolean)) {
    if (n.especial) { if (e.dia < DIAS) e.agenda.push({ dia: e.dia + 1, navio: n.especial }); continue; }
    e.estat.desistiram += 1;
    e.hoje.desistiram += 1;
    mudarRel(e, n.bandeira, n.tipo === 'guerra' ? EFEITO.filaGuerra : EFEITO.fila);
  }
  for (const { pot, bem } of necessidades) mudar(e, `estoque.${pot}.${bem}`, -CONSUMO);
  emFalta(e).forEach(({ bem }) => lembrar(e, r, VERBETE_DA_FALTA[bem]));
  e.turno = null;
  e.hoje.fechado = true;
}
