// A noite no gabinete: telefone, obras, armazém, tarifas e a rua.
import { ACOES_POR_NOITE, ARMAZEM, DIA_DO_PAINEL, RUA, TARIFAS, TELEFONE } from './numeros.js';
import { BENS, EMBAIXADOR, NECESSIDADES, NOME_BEM, POTENCIAS, comSinal, falar, florins } from './vocabulario.js';
import { custeio, precisa, precoMercado, precosAoVivo, situacaoEstoque } from './economia.js';
import { avisar, capacidade, espaco, lembrar, mudar, ocupado, temObra } from './mudancas.js';
import { verFalas } from './cenas.js';
import { conteudo } from './conteudo.js';
import { tirar } from './rng.js';
import { texto } from './texto.js';

const RELACOES = [[13, 'Por um fio'], [30, 'Hostil'], [45, 'Fria'], [60, 'Cordial'], [75, 'Amistosa'], [101, 'Aliada']];
export const rotuloRelacao = (v) => RELACOES.find(([limite]) => v < limite)[1];

export const visaoMundo = (e) => ({
  potencias: POTENCIAS.map((id) => ({
    id, relacao: e.rel[id], rotuloRelacao: rotuloRelacao(e.rel[id]), arsenal: e.arsenal[id], tarifa: e.tarifa[id],
    necessidades: NECESSIDADES[id].map((bem) => ({ bem, estoque: e.estoque[id][bem], situacao: situacaoEstoque(e.estoque[id][bem]) })),
  })),
  precos: precosAoVivo(e), livres: { relacao: e.rel.liv, tarifa: e.tarifa.liv }, sem: { relacao: e.rel.sem }, tensao: e.tensao,
});

export function abrirGabinete(e) {
  const acoes = ACOES_POR_NOITE + (temObra(e, 'linha_direta') ? 1 : 0);
  e.noite = { acoes, acoesMax: acoes, ligou: {}, obra: false, festa: false, sussurro: false, extra: false, distribuiu: 0 };
}

const aberto = (e, painel) => e.dia >= DIA_DO_PAINEL[painel];
const passou = (e, chave) => e.dia - (e.ultimas[chave] ?? -99);
const semAcao = (e) => (e.noite.acoes < 1 ? 'Já é tarde: acabaram as ações desta noite.' : '');
const item = (extra, rotulo, detalhe, motivo) => ({ ...extra, rotulo, detalhe, disponivel: !motivo, motivo: motivo || '' });
const rivais = (pot) => POTENCIAS.filter((p) => p !== pot);
/** A rival que se ofende quando você compra um segredo: a que gosta mais de você, porque esperava lealdade. */
const rivalOfendida = (e, pot) => rivais(pot).reduce((a, b) => (e.rel[b] > e.rel[a] ? b : a));

const ganhoCortesia = (e, pot) => (passou(e, `cortesia.${pot}`) < TELEFONE.cortesia.dias ? TELEFONE.cortesia.repetida : TELEFONE.cortesia.primeira);
const ganhoCalma = (e) => (passou(e, 'acalmar') < TELEFONE.acalmar.dias ? TELEFONE.acalmar.repetida : TELEFONE.acalmar.tensao);

function telefone(e, pot) {
  const { credito, promessa, acalmar, segredo } = TELEFONE;
  const travado = semAcao(e) || (e.noite.ligou[pot] ? 'Você já ligou para lá hoje.' : '');
  const frio = e.rel[pot] < acalmar.exige ? `Exige relação ${acalmar.exige}.` : '';
  return [
    item({ assunto: 'cortesia' }, 'Cortesia', `Relação ${comSinal(ganhoCortesia(e, pot))}`, travado),
    item({ assunto: 'acalmar' }, 'Acalmar os ânimos', `Tensão ${comSinal(ganhoCalma(e))}`, travado || frio),
    item({ assunto: 'credito' }, 'Pedir crédito', `${comSinal(credito.florins)} florins agora; devolver ${credito.devolver[pot]} em ${credito.prazo} dias`,
      travado || (e.dividas.some((d) => d.pot === pot) ? 'Pague o que já deve.' : '')),
    item({ assunto: 'segredo' }, 'Comprar um segredo', `Ganha 1 carta Segredo; relação ${comSinal(segredo.rival)} ${falar(rivalOfendida(e, pot), 'com')}`, travado),
    item({ assunto: 'promessa' }, 'Prometer passagem', `Por ${promessa.dias} dias, nada de inspecionar nem barrar. Cumpriu: ${comSinal(promessa.cumpriu)}; quebrou: ${comSinal(promessa.quebrou)}`,
      travado || (e.promessas.some((p) => p.pot === pot) ? 'Já existe uma promessa em curso.' : '')),
  ];
}

const LIGAR = {
  cortesia(e, pot) { mudar(e, `rel.${pot}`, ganhoCortesia(e, pot)); e.ultimas[`cortesia.${pot}`] = e.dia; },
  acalmar(e) { mudar(e, 'tensao', ganhoCalma(e)); e.ultimas.acalmar = e.dia; },
  credito(e, pot, r) {
    const { florins: valor, devolver, prazo } = TELEFONE.credito;
    mudar(e, 'tesouro', valor);
    e.dividas.push({ pot, valor: devolver[pot], dia: e.dia + prazo });
    lembrar(e, r, 'arrendamento');
  },
  segredo(e, pot) {
    mudar(e, 'cartas.segredo', 1);
    mudar(e, `rel.${rivalOfendida(e, pot)}`, TELEFONE.segredo.rival);
    mudar(e, 'tensao', TELEFONE.segredo.tensao);
  },
  promessa(e, pot) { e.promessas.push({ pot, desde: e.dia + 1, ate: e.dia + TELEFONE.promessa.dias, quebrada: false }); },
};

function ligar(e, { pot, assunto }, r) {
  if (!POTENCIAS.includes(pot)) return 'Esse número não atende.';
  const opcao = telefone(e, pot).find((x) => x.assunto === assunto);
  if (!opcao) return 'Esse assunto não existe.';
  if (!opcao.disponivel) return opcao.motivo;
  const falas = conteudo().TELEFONE[pot] ?? {};
  const animo = e.rel[pot] < 35 ? 'frio' : e.rel[pot] < 65 ? 'morno' : 'quente';
  const humor = { frio: 'serio', morno: 'neutro', quente: 'feliz' }[animo];
  const dizer = (chave, linhas) => { const t = tirar(e, `TELEFONE.${pot}.${chave}`, linhas); if (t) r.falas.push(...verFalas(e, [{ quem: EMBAIXADOR[pot], humor, texto: t }])); };
  const repetida = (assunto === 'cortesia' && ganhoCortesia(e, pot) < TELEFONE.cortesia.primeira) || (assunto === 'acalmar' && ganhoCalma(e) > TELEFONE.acalmar.tensao);
  dizer(`atende.${animo}`, falas.atende?.[animo]);
  const resposta = falas[assunto];
  if (Array.isArray(resposta)) dizer(assunto, resposta);
  else if (resposta) dizer(`${assunto}.${repetida ? 'nao' : 'sim'}`, resposta[repetida ? 'nao' : 'sim'] ?? resposta.sim);
  LIGAR[assunto](e, pot, r);
  e.noite.acoes -= 1;
  e.noite.ligou[pot] = true;
  e.estat.ligacoes += 1;
  lembrar(e, r, 'telefone');
  return '';
}

function verObras(e) {
  const { OBRAS } = conteudo();
  return OBRAS.map((o) => {
    const feita = temObra(e, o.id);
    const falta = o.exige && !temObra(e, o.exige) ? `Exige ${OBRAS.find((x) => x.id === o.exige)?.nome}.` : '';
    const motivo = feita ? 'Pronta.' : falta || (e.noite.obra ? 'Uma obra por noite.' : e.tesouro < o.custo ? `Faltam ${florins(o.custo - e.tesouro)}.` : '');
    return { id: o.id, nome: o.nome, area: o.area, custo: o.custo, exige: o.exige ?? null, texto: texto(o.texto, e), feita, disponivel: !motivo, motivo };
  });
}

function construir(e, { id }, r) {
  const obra = verObras(e).find((o) => o.id === id);
  if (!obra) return 'Essa obra não existe.';
  if (!obra.disponivel) return obra.motivo;
  mudar(e, 'tesouro', -obra.custo);
  e.obras.push(id);
  e.noite.obra = true;
  e.estat.obras += 1;
  if (id === 'escola') e.ultimas.escola = e.dia;
  if (id === 'linha_direta') { e.noite.acoes += 1; e.noite.acoesMax += 1; }
  avisar(r, 'bom', 'Obra pronta', obra.nome);
  return '';
}

const precoDeVenda = (e, bem) => Math.round(precoMercado(e, bem) * (ARMAZEM.venda + (temObra(e, 'armazem2') ? ARMAZEM.bonus : 0)));
const ganhoDoacao = (e, pot, bem) => (situacaoEstoque(e.estoque[pot][bem]) === 'falta' ? ARMAZEM.doarEmFalta : ARMAZEM.doar);

function acoesDoBem(e, bem) {
  const vazio = e.armazem[bem] < 1 ? 'Nada guardado.' : '';
  if (bem === 'armas') {
    const { destruirTensao, destruirPovo, preco, rel, tensao } = ARMAZEM.armas;
    return [
      item({ acao: { op: 'destruir', bem } }, 'Destruir', `Tensão ${comSinal(destruirTensao)}, Povo ${comSinal(destruirPovo)}`, vazio),
      ...POTENCIAS.map((pot) => item({ acao: { op: 'vender', bem, pot } }, `Vender ${falar(pot, 'a')}`, `${comSinal(preco)} florins, relação ${comSinal(rel)}, Tensão ${comSinal(tensao)}`, vazio)),
    ];
  }
  const clientes = POTENCIAS.filter((p) => precisa(p, bem));
  const cheio = (pot) => (e.estoque[pot][bem] >= 10 ? 'Eles não têm onde guardar.' : '');
  const lista = clientes.flatMap((pot) => [
    item({ acao: { op: 'vender', bem, pot } }, `Vender ${falar(pot, 'a')}`, `${comSinal(precoDeVenda(e, bem))} florins, relação ${comSinal(ARMAZEM.vender)}`, vazio || cheio(pot)),
    item({ acao: { op: 'doar', bem, pot } }, `Doar ${falar(pot, 'a')}`, `Relação ${comSinal(ganhoDoacao(e, pot, bem))}`, vazio || cheio(pot)),
  ]);
  if (bem === 'comida') lista.push(item({ acao: { op: 'distribuir', bem } }, 'Distribuir ao povo', `Povo ${comSinal(ARMAZEM.distribuir)}`, vazio || (e.noite.distribuiu >= ARMAZEM.distribuirPorNoite ? 'O povo já jantou.' : '')));
  return lista;
}

const verArmazem = (e) => ({ capacidade: capacidade(e), ocupado: ocupado(e), livre: espaco(e), itens: [...BENS, 'armas'].map((bem) => ({ bem, qtd: e.armazem[bem], acoes: acoesDoBem(e, bem) })) });

function mexerNoArmazem(e, { op, bem, pot }) {
  if (!(bem in e.armazem)) return 'Isso não se guarda aqui.';
  const opcao = acoesDoBem(e, bem).find(({ acao }) => acao.op === op && acao.pot === pot);
  if (!opcao) return 'Isso não é possível.';
  if (!opcao.disponivel) return opcao.motivo;
  const armas = ARMAZEM.armas;
  const vender = (preco) => { mudar(e, 'tesouro', preco); e.estat.florinsLucro += preco; };
  if (op === 'destruir') { mudar(e, 'tensao', armas.destruirTensao); mudar(e, 'povo', armas.destruirPovo); }
  else if (bem === 'armas') { vender(armas.preco); mudar(e, `arsenal.${pot}`, 1); mudar(e, `rel.${pot}`, armas.rel); mudar(e, 'tensao', armas.tensao); }
  else if (op === 'distribuir') { mudar(e, 'povo', ARMAZEM.distribuir); e.noite.distribuiu += 1; }
  else {
    if (op === 'vender') vender(precoDeVenda(e, bem));
    mudar(e, `rel.${pot}`, op === 'vender' ? ARMAZEM.vender : ganhoDoacao(e, pot, bem));
    mudar(e, `estoque.${pot}.${bem}`, 1);
  }
  mudar(e, `armazem.${bem}`, -1);
  return '';
}

function verRua(e) {
  const { festa, sussurro, hora_extra: extra } = RUA;
  const caro = (x) => (e.tesouro < -x.florins ? 'Faltam florins.' : '');
  return [
    item({ id: 'festa' }, 'Dar uma festa no cais', `${-festa.florins} florins, Povo ${comSinal(festa.povo)}`, semAcao(e) || (passou(e, 'festa') < festa.dias ? 'O cais ainda está de ressaca.' : caro(festa))),
    item({ id: 'sussurro' }, 'Ouvir os sussurros', `${-sussurro.florins} florins: marca até ${sussurro.navios} mentirosos de amanhã`, semAcao(e) || (e.noite.sussurro ? 'Já ouviu tudo que havia hoje.' : caro(sussurro))),
    item({ id: 'hora_extra' }, 'Pagar hora extra', `${-extra.florins} florins, Povo ${comSinal(extra.povo)}: 1 hora a mais amanhã`, semAcao(e) || (e.noite.extra ? 'Os estivadores já toparam.' : caro(extra))),
  ];
}

function sairNaRua(e, { id }) {
  const opcao = verRua(e).find((x) => x.id === id);
  if (!opcao) return 'Isso não existe na rua.';
  if (!opcao.disponivel) return opcao.motivo;
  mudar(e, 'tesouro', RUA[id].florins);
  if (RUA[id].povo) mudar(e, 'povo', RUA[id].povo);
  if (id === 'festa') { e.noite.festa = true; e.ultimas.festa = e.dia; }
  if (id === 'sussurro') { e.noite.sussurro = true; e.amanha.sussurro = true; }
  if (id === 'hora_extra') { e.noite.extra = true; e.amanha.horas += RUA.hora_extra.horas; }
  e.noite.acoes -= 1;
  return '';
}

function mudarTarifa(e, { pot, valor }) {
  if (!Object.hasOwn(e.tarifa, pot) || !Object.hasOwn(TARIFAS, valor)) return 'Essa tarifa não existe.';
  if (e.tarifa[pot] === valor) return 'A tarifa já é essa.';
  e.tarifa[pot] = Number(valor);
  return '';
}

const ACOES = {
  ligar: ['telefone', ligar, 'O telefone ainda não foi instalado.'], obra: ['obras', construir, 'As obras começam amanhã.'],
  armazem: ['armazem', mexerNoArmazem, 'A chave do armazém ainda não apareceu.'], tarifa: ['mapa', mudarTarifa, 'As tarifas ainda não estão nas suas mãos.'],
  rua: ['rua', sairNaRua, 'Hoje Íris não deixa você sair.'],
};

export function agirNoGabinete(e, acao, r) {
  if (acao.tipo === 'dormir') { e.noite = null; e.pendentes.shift(); return ''; }
  const [painel, fazer, fechado] = ACOES[acao.tipo] ?? [];
  if (!fazer) return 'Isso não se faz no gabinete.';
  return aberto(e, painel) ? fazer(e, acao, r) : fechado;
}

export function verPassoGabinete(e) {
  return {
    tipo: 'gabinete', acoes: e.noite.acoes, acoesMax: e.noite.acoesMax,
    liberado: Object.fromEntries(Object.keys(DIA_DO_PAINEL).map((p) => [p, aberto(e, p)])), destrava: { ...DIA_DO_PAINEL },
    telefone: Object.fromEntries(POTENCIAS.map((p) => [p, telefone(e, p)])), obras: verObras(e), armazem: verArmazem(e), rua: verRua(e),
    mapa: visaoMundo(e), tarifas: Object.keys(TARIFAS).map(Number),
    previsao: { custeio: custeio(e), dividas: e.dividas.map((d) => ({ ...d })) },
  };
}
