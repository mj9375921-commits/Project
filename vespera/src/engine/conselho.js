// O Conselho (dias 7 e 14) e a Conferência (dia 21).
import { CARTA, JOGADAS } from './numeros.js';
import { CARTAS } from './vocabulario.js';
import { avaliar } from './condicoes.js';
import { conteudo } from './conteudo.js';
import { necessidades, situacaoEstoque } from './economia.js';
import { aplicar, avisar, lembrar, mudar, porRegra, temObra, terminar } from './mudancas.js';
import { verFalas } from './cenas.js';
import { escolher } from './rng.js';
import { texto } from './texto.js';

const FINAL = 'conferencia';
/** Usado quando o conteúdo não traz `exige` (GDD 5.7). */
const EXIGE = {
  liga: { min: { paginas: 4 } }, mar_fechado: { flag: 'cargas_do_canal' }, porto_livre: { min: { 'rel.sem': 65 } },
  protetorado_tal: { min: { 'rel.tal': 70 } }, protetorado_bor: { min: { 'rel.bor': 70 } }, protetorado_mer: { min: { 'rel.mer': 70 } },
};
const BLOQUEIO = {
  liga: 'Exige 4 páginas do Protocolo.', mar_fechado: 'Você ainda não sabe como.', porto_livre: 'Exige relação 65 com os Sem-Bandeira.',
  protetorado_tal: 'Exige relação 70 com Talássia.', protetorado_bor: 'Exige relação 70 com a União Boreal.', protetorado_mer: 'Exige relação 70 com a Meridiana.',
};
const limitar = (v) => Math.max(-3, Math.min(3, Math.round(v))) + 0;
const sinalDo = (lado) => (lado === 'nao' ? -1 : 1);
const delegado = (id) => conteudo().DELEGADOS.find((d) => d.id === id);
/** Véspera vota conforme o Povo; os outros, conforme a relação com a facção deles. */
const simpatia = (e, d) => (d.pot === 'ves' ? e.povo : e.rel[d.pot] ?? 50);

export function abrirConselho(e, id, r) {
  const final = id === FINAL;
  const jogadas = JOGADAS[final ? 'conferencia' : 'conselho'] + (temObra(e, 'arquivo') ? 1 : 0);
  e.conselho = { id, final, lado: null, jogadas, jogadasMax: jogadas, posicoes: {}, tocados: [], projeto: null, argumento: null };
  posicionar(e);
  lembrar(e, r, { tonelagem: 'equilibrio', forca_paz: 'neutralidade' }[id]);
}

const pautaDe = (c) => (c.final ? conteudo().PROJETOS[c.projeto] : conteudo().RESOLUCOES[c.id]);

/** Posição inicial = viés + ajustes do roteiro + (relação − 50) / 25 puxando para o lado que você defende, entre −3 e +3. Cartas somam depois. */
function posicionar(e) {
  const c = e.conselho;
  const pauta = pautaDe(c);
  for (const d of conteudo().DELEGADOS) {
    const ajuste = (pauta?.ajustes ?? []).filter((a) => a.delegado === d.id && avaliar(a.quando, e)).reduce((s, a) => s + a.soma, 0);
    const puxao = c.lado ? (sinalDo(c.lado) * (simpatia(e, d) - 50)) / 25 : 0;
    const discurso = c.argumento ? pontosDoDiscurso(e, c.argumento, d.id) : 0;
    c.posicoes[d.id] = limitar((pauta?.vies?.[d.id] ?? 0) + ajuste + puxao + discurso);
  }
}

const OUVINTES = {
  medo: ['coral', 'cardume', 'salina', 'ves', 'bor'],
  interesse: ['vidro', 'mer', 'salina', 'tal', 'bor'],
  principio: ['pomar', 'coral', 'cardume', 'ves', 'vidro'],
};
/** Quanto cada discurso rende agora, de 0 a 3. */
const FORCA = {
  medo: (e) => (e.tensao >= 75 ? 3 : e.tensao >= 55 ? 2 : e.tensao >= 40 ? 1 : 0),
  interesse: (e) => {
    const cheias = necessidades.filter(({ pot, bem }) => situacaoEstoque(e.estoque[pot][bem]) === 'abastecida').length;
    return cheias === 6 ? 3 : cheias >= 5 ? 2 : cheias >= 3 ? 1 : 0;
  },
  principio: (e) => {
    const base = e.povo >= 70 ? 3 : e.povo >= 55 ? 2 : e.povo >= 40 ? 1 : 0;
    return Math.max(0, base - (e.estat.infracoes > 15 ? 1 : 0));
  },
};
/** Força 0 afasta dois ouvintes; 1 convence dois; 2 convence todos os cinco; 3 convence todos, e os dois primeiros em dobro. */
function pontosDoDiscurso(e, id, delegadoId) {
  const lugar = OUVINTES[id].indexOf(delegadoId);
  const forca = FORCA[id](e);
  if (lugar < 0) return 0;
  if (forca === 0) return lugar < 2 ? -1 : 0;
  if (forca === 1) return lugar < 2 ? 1 : 0;
  return 1 + (forca === 3 && lugar < 2 ? 1 : 0);
}

const valorDaCarta = (e, d, carta) => (carta === 'favor' && d.pot === 'liv' ? CARTA.favor.livres : CARTA[carta].base)
  + (d.gosta === carta ? CARTA.preferida : 0) + (carta === 'segredo' && temObra(e, 'arquivo') ? 1 : 0);

function avanco(e, d, carta) {
  const { lado, posicoes } = e.conselho;
  const cheio = valorDaCarta(e, d, carta);
  return lado ? Math.max(0, Math.min(cheio, 3 - sinalDo(lado) * posicoes[d.id])) : cheio;
}

const votoDe = (posicao) => (posicao > 0 ? 'sim' : posicao < 0 ? 'nao' : 'neutro');
function placar(c) {
  const conta = { sim: 0, nao: 0, neutro: 0 };
  Object.values(c.posicoes).forEach((p) => { conta[votoDe(p)] += 1; });
  return conta;
}

const quantas = (e, carta) => (carta === 'ouro' ? Math.max(0, Math.floor(e.tesouro / CARTA.ouro.florins)) : e.cartas[carta]);
const DETALHE = {
  favor: 'Move 1 ponto; 2 entre as Nações Livres.', segredo: `Move 2 pontos; relação −${-CARTA.segredo.rel} com o chantageado.`,
  ouro: `Custa ${CARTA.ouro.florins} florins. Move 1 ponto; 2 em quem gosta de ouro.`, promessa: `Move 2 pontos. Em ${CARTA.promessa.dias} dias a relação cai ${-CARTA.promessa.rel}, a menos que esteja em ${CARTA.promessa.perdoa}.`,
};
const NOME_CARTA = { favor: 'Favor', segredo: 'Segredo', ouro: 'Ouro', promessa: 'Promessa' };

const destravado = (e, id) => avaliar(conteudo().PROJETOS[id].exige ?? EXIGE[id], e);
function verProjetos(e) {
  return Object.entries(conteudo().PROJETOS).map(([id, p]) => {
    const disponivel = destravado(e, id);
    return { id, titulo: texto(p.titulo, e), texto: texto(p.texto, e), disponivel, motivo: disponivel ? '' : texto(p.bloqueio, e) || BLOQUEIO[id] || 'Ainda não.' };
  });
}

export function verPassoConselho(e) {
  const c = e.conselho;
  const pauta = pautaDe(c);
  const podeJogar = Boolean(c.lado) && c.jogadas > 0 && (!c.final || Boolean(c.argumento));
  const visao = {
    tipo: 'conselho', id: c.id, final: c.final, titulo: texto(c.final ? 'A Conferência de Véspera' : pauta.titulo, e),
    texto: texto(c.final ? 'O tratado vence à meia-noite. Que futuro você vai defender?' : pauta.texto, e),
    lado: c.lado, jogadas: c.jogadas, jogadasMax: c.jogadasMax,
    delegados: conteudo().DELEGADOS.map((d) => ({
      id: d.id, nome: d.nome, pais: d.pais, retrato: d.retrato, frase: texto(d.frase, e), posicao: c.posicoes[d.id], gosta: d.gosta, tocado: c.tocados.includes(d.id),
      move: Object.fromEntries(CARTAS.map((carta) => [carta, avanco(e, d, carta)])),
    })),
    cartas: CARTAS.map((id) => ({ id, rotulo: NOME_CARTA[id], qtd: quantas(e, id), disponivel: podeJogar && quantas(e, id) > 0, detalhe: DETALHE[id] })),
    placar: placar(c),
  };
  if (!c.final) return visao;
  return {
    ...visao, projetos: verProjetos(e), projeto: c.projeto,
    argumentos: conteudo().ARGUMENTOS.map((a) => ({ id: a.id, titulo: a.titulo, texto: texto(a.texto, e), forca: FORCA[a.id](e) })), argumento: c.argumento,
  };
}

const jaJogou = (c) => c.tocados.length > 0;

const ACOES = {
  projeto(e, { id }) {
    const c = e.conselho;
    if (!c.final) return 'Hoje a pauta já está escrita.';
    if (!Object.hasOwn(conteudo().PROJETOS, id)) return 'Esse projeto não existe.';
    if (c.argumento && c.projeto !== 'mar_fechado') return 'O discurso já foi feito.';
    if (!destravado(e, id)) return verProjetos(e).find((p) => p.id === id).motivo;
    const fechar = id === 'mar_fechado';
    // Fechar o canal não depende de votos: pula o discurso e espera só o gesto final.
    Object.assign(c, { projeto: id, lado: 'sim', argumento: fechar ? 'principio' : null, jogadas: fechar ? 0 : c.jogadasMax });
    posicionar(e);
    return '';
  },
  argumento(e, { id }, r) {
    const c = e.conselho;
    if (!c.projeto) return 'Primeiro, escolha o projeto.';
    if (c.argumento) return 'O discurso já foi feito.';
    const argumento = conteudo().ARGUMENTOS.find((a) => a.id === id);
    if (!argumento) return 'Esse discurso não existe.';
    c.argumento = id;
    posicionar(e);
    const forte = FORCA[id](e) >= 2;
    avisar(r, forte ? 'bom' : 'ruim', argumento.titulo, texto(forte ? argumento.forte : argumento.fraco, e));
    return '';
  },
  lado(e, { lado }) {
    const c = e.conselho;
    if (c.final || !['sim', 'nao'].includes(lado)) return 'Escolha um lado que exista.';
    if (jaJogou(c)) return 'Depois da primeira carta, não se muda de lado.';
    c.lado = lado;
    posicionar(e);
    return '';
  },
  carta(e, { carta, delegado: id }) {
    const c = e.conselho;
    const d = delegado(id);
    if (!CARTAS.includes(carta) || !d) return 'Essa jogada não existe.';
    if (!c.lado || (c.final && !c.argumento)) return c.final ? 'Primeiro, o discurso.' : 'Primeiro, escolha um lado.';
    if (c.jogadas < 1) return 'Acabaram as jogadas: agora é votar.';
    if (quantas(e, carta) < 1) return carta === 'ouro' ? 'Faltam florins.' : `Você não tem carta ${NOME_CARTA[carta]}.`;
    const pontos = avanco(e, d, carta);
    if (!pontos) return `${d.nome} já não pode concordar mais.`;
    c.posicoes[id] = limitar(c.posicoes[id] + sinalDo(c.lado) * pontos);
    c.jogadas -= 1;
    if (!c.tocados.includes(id)) c.tocados.push(id);
    if (carta === 'ouro') mudar(e, 'tesouro', -CARTA.ouro.florins); else mudar(e, `cartas.${carta}`, -1);
    if (carta === 'segredo') mudar(e, d.pot === 'ves' ? 'povo' : `rel.${d.pot}`, CARTA.segredo.rel);
    if (carta === 'promessa') e.compromissos.push({ faccao: d.pot, dia: e.dia + CARTA.promessa.dias });
    return '';
  },
  votar(e, _, r) {
    const c = e.conselho;
    if (!c.lado || (c.final && !c.argumento)) return c.final ? 'Ainda falta o discurso.' : 'Primeiro, escolha um lado.';
    e.pendentes.shift();
    e.conselho = null;
    if (c.projeto === 'mar_fechado') { r.aprovado = true; terminar(e, 'mar_fechado'); return ''; }
    const { sim, nao } = placar(c);
    r.aprovado = sim > nao;
    r.votos = conteudo().DELEGADOS.map(({ id }) => {
      const voto = votoDe(c.posicoes[id]);
      const falas = conteudo().FALAS_VOTO[id]?.[voto] ?? [];
      return { delegado: id, voto, fala: falas.length ? texto(escolher(e, falas), e) : '' };
    });
    if (c.final) { terminar(e, r.aprovado ? c.projeto : 'partilha'); return ''; }
    e.flags[`${c.id}_votada`] = true;
    if (c.id === 'tonelagem') porRegra(e, { id: r.aprovado ? 'tonelagem' : 'sem_limite' });
    const { efeitos, falas } = conteudo().RESOLUCOES[c.id][r.aprovado ? 'sim' : 'nao'] ?? {};
    aplicar(e, efeitos, r);
    r.falas.push(...verFalas(e, falas));
    return '';
  },
};

export function agirNoConselho(e, acao, r) {
  return ACOES[acao.tipo] ? ACOES[acao.tipo](e, acao, r) : 'Isso não se faz no plenário.';
}
