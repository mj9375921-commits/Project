// Robôs que jogam partidas inteiras para medir o equilíbrio.
//   node ferramentas/robos.mjs [partidas] [estratégia ou dificuldade ...] [--curvas]
//   node ferramentas/robos.mjs --finais [tentativas]           procura os 14 finais
// Os robôs de estratégia só usam o que a tela mostra. Os de final espiam os efeitos do roteiro, como quem leu um detonado.
import { fileURLToPath } from 'node:url';
import { agir, passo } from '../src/engine/index.js';
import { eventoPorId } from '../src/engine/conteudo.js';
import { FINAIS_IDS, NECESSIDADES, POTENCIAS } from '../src/engine/vocabulario.js';
import { acoesPossiveis, clonar, jogar, partida, sorteador, suspeitos } from '../testes/apoio-motor.mjs';

const ALVO_OBRAS = ['refeitorio', 'holofotes', 'escuta', 'armazem2', 'regua', 'linha_direta', 'escola', 'rebocador', 'arquivo', 'bateria', 'hospital', 'radar'];
/** Barra quase metade da fila, gasta à toa, irrita o Povo e dorme cedo: existe para atravessar as crises. */
const DESLEIXO = { cena: (x) => -(x.efeitos?.povo ?? 0) * 3 - (x.efeitos?.tesouro ?? 0) / 20, navio: (p, pode) => (p.navio.nome.length % 2 && pode('barrar') ? navio('barrar') : null) };

const PERFIS = {
  atento: { ve: 0.92, acerta: 0.8, noite: 0.95, compra: true, inspeciona: true, chama: true, reserva: 170 },
  casual: { ve: 0.65, acerta: 0.6, noite: 0.6, compra: true, inspeciona: true, reserva: 130 },
  apressado: { ve: 0.1, acerta: 0.5, noite: 0.15, compra: false, inspeciona: false, reserva: 0 },
  desleixado: { ve: 0.3, acerta: 0.5, noite: 0.3, compra: false, inspeciona: false, reserva: 0, objetivo: DESLEIXO },
  ganancioso: { ve: 0.8, acerta: 0.5, noite: 0.4, compra: true, inspeciona: true, reserva: 60, suborno: true, tarifa: 20 },
};

const navio = (acao, campo) => (campo ? { tipo: 'navio', acao, campo } : { tipo: 'navio', acao });
const comMenos = (obj, chaves) => chaves.reduce((a, b) => (obj[b] < obj[a] ? b : a));
const contar = (itens) => itens.reduce((m, x) => ({ ...m, [x]: (m[x] ?? 0) + 1 }), {});
const media = (itens) => (itens.length ? itens.reduce((a, b) => a + b, 0) / itens.length : 0);

/** Quanto cada barra faz falta agora: o peso de um sinal na escolha de uma cena. */
function peso(e, chave) {
  if (chave === 'tesouro') return e.tesouro < 150 ? 2.2 : 0.8;
  if (chave === 'povo') return e.povo < 35 ? 2.5 : 1;
  if (chave === 'tensao') return e.tensao > 55 ? -2.8 : -1.2;
  if (chave.startsWith('rel.')) { const v = e.rel[chave.slice(4)] ?? 50; return v < 30 ? 2.2 : 0.9; }
  if (chave.startsWith('arsenal')) return -0.4;
  return 0.6;
}

/** Joga no lugar de uma pessoa. `querer(chave, efeitos)` deixa os robôs de final puxarem a escolha para o que buscam. */
export function jogador(perfil, rnd, objetivo = perfil.objetivo ?? null) {
  const percebe = new Map();
  const viu = (n, campo) => {
    const k = `${n.id}.${campo}`;
    if (!percebe.has(k)) percebe.set(k, rnd() < perfil.ve);
    return percebe.get(k);
  };

  function cena(p, acoes, e) {
    const livres = p.escolhas.filter((x) => x.disponivel);
    const bruto = eventoPorId(p.id)?.ev.escolhas ?? [];
    const notas = livres.map((x) => ({ x, nota: x.previsao.reduce((s, { chave, sinal }) => s + sinal * peso(e, chave), 0) + rnd() + (objetivo?.cena?.(bruto[x.indice] ?? {}, e, p) ?? 0) }));
    const melhor = notas.reduce((a, b) => (b.nota > a.nota ? b : a)).x;
    const escolhida = objetivo || rnd() < perfil.acerta ? melhor : livres[Math.floor(rnd() * livres.length)];
    return { tipo: 'escolha', indice: escolhida.indice };
  }

  /** Vale a pena passar à frente quem leva o que está acabando. */
  const urgencia = (e, n) => (NECESSIDADES[n.destino]?.includes(n.carga) ? Math.max(0, 5 - e.estoque[n.destino][n.carga]) : 0);

  function estreito(p, acoes, e) {
    const { navio: n } = p;
    const pode = (acao) => p.opcoes.some((o) => o.acao === acao && o.disponivel);
    const primeira = (...lista) => navio(lista.find(pode));
    const especial = objetivo?.navio?.(p, pode, e);
    if (especial) return especial;
    if (n.revelado) {
      if (!n.achados.some((a) => a.grave) && !n.conteudo) return primeira('liberar', 'barrar');
      if (perfil.suborno && n.suborno) return primeira('liberar');
      if (n.conteudo === 'armas' || n.conteudo === 'pessoas') return primeira('apreender', 'barrar');
      if (n.achados.some((a) => a.campo === 'tripulacao')) return primeira('apreender', 'multar', 'barrar');
      if (n.achados.some((a) => a.campo === 'valor') && perfil.compra && n.valor < e.tesouro) return primeira('comprar', 'multar', 'barrar');
      return primeira('multar', 'apreender', 'barrar', 'liberar');
    }
    if (perfil.chama && p.podeChamar) {
      const indice = p.fila.reduce((m, x, i) => (urgencia(e, x) > urgencia(e, p.fila[m]) ? i : m), 0);
      if (p.fila[indice] && urgencia(e, p.fila[indice]) > urgencia(e, n) + 1) return { tipo: 'chamar', indice };
    }
    const pistas = suspeitos(p).filter((c) => viu(n, c));
    const barato = pistas.length === 1 && pistas[0] === 'valor';
    if (barato && perfil.compra && pode('comprar') && n.valor + 60 < e.tesouro && p.horas > 0) return navio('comprar');
    const acusavel = pistas.find((c) => n.campos.includes(c));
    if (acusavel && p.acusavel) return navio('acusar', acusavel);
    if (pistas.length) return primeira('inspecionar', 'barrar');
    const regra = (id) => e.regras.find((x) => x.id === id && e.dia >= (x.desde ?? 0));
    const guerra = n.tipo === 'guerra' && !regra('sem_limite') && (regra('tonelagem') ? Object.values(e.turno.guerraHoje).some((x) => x > 0) : e.turno.guerraHoje[n.bandeira] > 0);
    const embargo = regra('embargo')?.pot === n.bandeira;
    if ((guerra || embargo) && viu(n, 'regra')) return navio('barrar');
    const avisado = n.alertas.some((a) => a.campo === null);
    const sobraHora = e.dia >= 9 && p.horas > p.fila.length + 1 && n.tipo !== 'guerra' && !n.passe && !e.promessas.some((x) => x.pot === n.bandeira);
    if (perfil.inspeciona && pode('inspecionar') && viu(n, 'faro') && (avisado || sobraHora)) return navio('inspecionar');
    return navio('liberar');
  }

  /** Uma coisa de cada vez, até não haver mais o que valha a pena. */
  function noite(p, acoes, e) {
    const achar = (f) => acoes.find(f);
    const dado = objetivo?.noite?.(p, achar, e);
    if (dado) return dado;
    if (perfil.tarifa) { const t = achar((a) => a.tipo === 'tarifa' && a.valor === perfil.tarifa); if (t) return t; }
    if (rnd() > perfil.noite) return { tipo: 'dormir' };
    const fraca = comMenos(e.rel, POTENCIAS);
    const ligar = (pot, assunto) => achar((a) => a.tipo === 'ligar' && a.pot === pot && a.assunto === assunto);
    const armazem = (op, bem, pot) => achar((a) => a.tipo === 'armazem' && a.op === op && a.bem === bem && (!pot || a.pot === pot));
    const arma = e.tensao > 35 ? armazem('destruir', 'armas') : armazem('vender', 'armas', comMenos(e.arsenal, POTENCIAS));
    if (arma) return arma;
    for (const bem of ['energia', 'comida', 'industria']) {
      if (e.povo < 35 && armazem('distribuir', bem)) return armazem('distribuir', bem);
      const clientes = POTENCIAS.filter((x) => NECESSIDADES[x].includes(bem)).sort((a, b) => e.estoque[a][bem] - e.estoque[b][bem]);
      const troca = (e.rel[clientes[0]] < 28 && e.tesouro > 100 && armazem('doar', bem, clientes[0])) || armazem('vender', bem, clientes[0]);
      if (troca) return troca;
    }
    if (e.tesouro < 90 && e.dia < 19 && ligar(comMenos(e.rel, POTENCIAS.map((x) => x)), 'credito') && !e.dividas.length) return ligar('mer', 'credito') ?? ligar(fraca, 'credito');
    if (e.rel[fraca] < 24 && ligar(fraca, 'cortesia')) return ligar(fraca, 'cortesia');
    const calmo = POTENCIAS.map((x) => ligar(x, 'acalmar')).find(Boolean);
    if (e.tensao > 40 && calmo && e.dia - (e.ultimas.acalmar ?? -9) >= 3) return calmo;
    const festa = achar((a) => a.tipo === 'rua' && a.id === 'festa');
    if (e.povo < 40 && e.tesouro > 160 && festa) return festa;
    const obra = ALVO_OBRAS.map((id) => achar((a) => a.tipo === 'obra' && a.id === id)).find(Boolean);
    const falta = e.dividas.reduce((s, d) => s + d.valor, 0);
    if (obra && e.tesouro - p.obras.find((o) => o.id === obra.id).custo > perfil.reserva + falta) return obra;
    if (ligar(fraca, 'cortesia')) return ligar(fraca, 'cortesia');
    const tarifa = e.rel[fraca] < 30 && achar((a) => a.tipo === 'tarifa' && a.pot === fraca && a.valor === 5);
    if (tarifa) return tarifa;
    return { tipo: 'dormir' };
  }

  function conselho(p, acoes, e) {
    if (p.final && !p.projeto) return projeto(p, e);
    if (p.final && !p.argumento) return { tipo: 'argumento', id: p.argumentos.reduce((a, b) => ((objetivo?.semCartas ? b.forca < a.forca : b.forca > a.forca) ? b : a)).id };
    if (!p.lado) return { tipo: 'lado', lado: objetivo?.lado?.(p) ?? (rnd() < 0.5 ? 'sim' : 'nao') };
    if (objetivo?.semCartas) return { tipo: 'votar' };
    const s = p.lado === 'nao' ? -1 : 1;
    if (p.placar[s > 0 ? 'sim' : 'nao'] > p.placar[s > 0 ? 'nao' : 'sim'] + 1 || rnd() > perfil.acerta + 0.1) return { tipo: 'votar' };
    // Quem está mais perto de mudar de voto vem primeiro.
    const ganho = (a) => {
      const de = s * p.delegados.find((d) => d.id === a.delegado).posicao;
      const para = de + p.delegados.find((d) => d.id === a.delegado).move[a.carta];
      return (Math.sign(para) - Math.sign(de)) * 10 - Math.abs(de) - (a.carta === 'segredo' ? 0.5 : 0);
    };
    const cartas = acoes.filter((a) => a.tipo === 'carta').sort((a, b) => ganho(b) - ganho(a));
    return cartas.length && ganho(cartas[0]) > 5 ? cartas[0] : { tipo: 'votar' };
  }

  /** Lê o placar de cada projeto antes de falar, como a tela permite. */
  function projeto(p, e) {
    const livres = p.projetos.filter((x) => x.disponivel && x.id !== 'mar_fechado');
    if (objetivo?.projeto) return { tipo: 'projeto', id: livres.concat(p.projetos.filter((x) => x.disponivel)).find((x) => x.id === objetivo.projeto)?.id ?? 'neutralidade' };
    const nota = ({ id }) => { const c = clonar(e); agir(c, { tipo: 'projeto', id }); return passo(c).delegados.reduce((s, d) => s + Math.sign(d.posicao), 0) + rnd(); };
    return { tipo: 'projeto', id: livres.map((x) => [x.id, nota(x)]).reduce((a, b) => (b[1] > a[1] ? b : a))[0] };
  }

  const POR_TIPO = { evento: cena, navio: estreito, gabinete: noite, conselho };
  return (p, acoes, e) => (POR_TIPO[p.tipo] ? POR_TIPO[p.tipo](p, acoes, e) : acoes[0]);
}

const aleatorio = (rnd) => (_, acoes) => acoes[Math.floor(rnd() * acoes.length)];
const decisor = (nome, rnd) => (nome === 'aleatorio' ? aleatorio(rnd) : jogador(PERFIS[nome], rnd));
const DERROTAS = ['guerra', 'falencia', 'revolta', 'ocupacao_tal', 'ocupacao_bor', 'ocupacao_mer'];

export function medir(nome, dificuldade, quantas, base = 1) {
  const jogos = [];
  for (let i = 0; i < quantas; i++) {
    const obras = {};
    const falta = [];
    const e = jogar(partida(base + i, { dificuldade }), decisor(nome, sorteador(base * 7 + i)), undefined, (estado, r, acao) => { if (acao.tipo === 'obra') obras[acao.id] = estado.dia; if (acao.tipo === 'dormir') falta.push(Math.min(...POTENCIAS.flatMap((p) => Object.values(estado.estoque[p])))); });
    jogos.push({ cenas: Object.keys(e.vistos.eventos), fim: e.fim, historico: e.historico, cartas: e.cartas, paginas: e.paginas.length, obras: Object.keys(obras).length, estat: e.estat, falta });
  }
  const chegou = jogos.filter((j) => !DERROTAS.includes(j.fim.id));
  const perdeu = jogos.filter((j) => DERROTAS.includes(j.fim.id));
  return {
    nome, dificuldade, quantas, jogos, chegada: chegou.length / quantas, vitoria: chegou.filter((j) => j.fim.id !== 'partilha').length / quantas,
    diaDaDerrota: media(perdeu.map((j) => j.fim.dia)), finais: contar(jogos.map((j) => j.fim.id)), maiorCausa: Math.max(0, ...Object.values(contar(perdeu.map((j) => j.fim.id)))) / (perdeu.length || 1),
    antesDoDia6: perdeu.filter((j) => j.fim.dia < 6).length,
  };
}

const pct = (x) => `${Math.round(x * 100)}%`.padStart(4);
function mostrar(m, curvas) {
  const finais = Object.entries(m.finais).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ');
  console.log(`${m.nome.padEnd(10)} chega ${pct(m.chegada)}  vence ${pct(m.vitoria)}  derrota no dia ${m.diaDaDerrota.toFixed(1)} (antes do 6: ${m.antesDoDia6})  maior causa ${pct(m.maiorCausa)}\n  ${finais}`);
  const crises = Object.entries(contar(m.jogos.flatMap((j) => j.cenas.filter((id) => eventoPorId(id)?.classe === 'crise')))).map(([k, v]) => `${k} ${v}`).join(', ');
  if (m.nome === 'desleixado') console.log(`  crises vistas: ${crises}`);
  if (!curvas) return;
  const dias = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21];
  for (const k of ['tesouro', 'povo', 'tensao', 'tal', 'bor', 'mer']) console.log(`  ${k.padEnd(8)}${dias.map((d) => String(Math.round(media(m.jogos.flatMap((j) => j.historico.filter((h) => h.dia === d).map((h) => h[k]))))).padStart(6)).join('')}`);
  const fim = (f) => media(m.jogos.map(f)).toFixed(1);
  console.log(`  no fim: favor ${fim((j) => j.cartas.favor)} segredo ${fim((j) => j.cartas.segredo)} promessa ${fim((j) => j.cartas.promessa)} páginas ${fim((j) => j.paginas)} obras ${fim((j) => j.obras)} multados ${fim((j) => j.estat.multados)} comprados ${fim((j) => j.estat.comprados)} infrações ${fim((j) => j.estat.infracoes)}`);
}

/** Um plano por final: o que perseguir nas cenas, nos navios e nas noites. */
const PAGINAS = (x) => (x.efeitos?.pagina ? 40 : 0) + (JSON.stringify(x).includes('"pagina"') ? 15 : 0);
const favorecer = (caminho) => (x) => (x.efeitos?.[caminho] ?? 0) * 2;
const amigo = (pot) => ({
  projeto: `protetorado_${pot}`, cena: favorecer(`rel.${pot}`),
  noite: (p, achar, e) => (e.rel[pot] < 78 && e.rel[pot] <= Math.min(...POTENCIAS.filter((x) => x !== pot).map((x) => e.rel[x])) + 35 ? achar((a) => a.tipo === 'ligar' && a.pot === pot && a.assunto === 'cortesia') : null) || achar((a) => a.tipo === 'tarifa' && a.pot === pot && a.valor === 5),
});
const odiar = (pot) => ({
  navio: (p, pode, e) => (p.navio.bandeira === pot && pode('barrar') ? navio('barrar') : null), cena: (x) => -(x.efeitos?.[`rel.${pot}`] ?? 0) * 3, noite: () => ({ tipo: 'dormir' }),
});
const PLANOS = {
  neutralidade: { projeto: 'neutralidade' },
  liga: { projeto: 'liga', cena: PAGINAS },
  porto_livre: {
    projeto: 'porto_livre', cena: (x) => (x.efeitos?.['rel.sem'] ?? 0) * 4 + PAGINAS(x) / 8,
    navio: (p, pode) => (p.navio.especial?.startsWith('mirta') || p.navio.bandeira === 'sem' ? navio('liberar') : null),
  },
  mar_fechado: { projeto: 'mar_fechado', cena: (x) => (JSON.stringify(x).includes('cargas_do_canal') ? 60 : 0) + PAGINAS(x) },
  partilha: { projeto: 'neutralidade', semCartas: true },
  protetorado_tal: amigo('tal'), protetorado_bor: amigo('bor'), protetorado_mer: amigo('mer'),
  ocupacao_tal: odiar('tal'), ocupacao_bor: odiar('bor'), ocupacao_mer: odiar('mer'),
  guerra: { cena: favorecer('tensao'), navio: (p, pode) => (pode('liberar') ? navio('liberar') : null), noite: (p, achar) => achar((a) => a.tipo === 'armazem' && a.op === 'vender' && a.bem === 'armas') || { tipo: 'dormir' } },
  revolta: { cena: (x) => -(x.efeitos?.povo ?? 0) * 3, noite: (p, achar) => achar((a) => a.tipo === 'rua' && a.id === 'hora_extra') },
  falencia: { cena: (x) => -(x.efeitos?.tesouro ?? 0) / 10, noite: (p, achar) => achar((a) => a.tipo === 'obra') || { tipo: 'dormir' } },
};

export function procurarFinais(tentativas) {
  const placar = {};
  for (const id of FINAIS_IDS) {
    let achou = 0;
    for (let i = 0; i < tentativas; i++) {
      const dificuldade = DERROTAS.includes(id) || id === 'partilha' ? 'diplomata' : ['historia', 'diplomata'][i % 2];
      const e = jogar(partida(9000 + i, { dificuldade }), jogador({ ...PERFIS.atento, ...(id === 'partilha' ? { acerta: 0 } : {}) }, sorteador(400 + i), PLANOS[id]));
      if (e.fim.id === id) achou += 1;
    }
    placar[id] = achou;
  }
  return placar;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const quantas = Number(args.find((a) => /^\d+$/.test(a))) || 200;
  if (args.includes('--finais')) {
    const placar = procurarFinais(quantas);
    Object.entries(placar).forEach(([id, n]) => console.log(`${id.padEnd(16)} ${n} de ${quantas}`));
    process.exitCode = Object.values(placar).every(Boolean) ? 0 : 1;
  } else {
    const niveis = ['historia', 'diplomata', 'vespera'].filter((d) => args.includes(d));
    const nomes = args.filter((a) => a in PERFIS || a === 'aleatorio');
    for (const dificuldade of niveis.length ? niveis : ['historia', 'diplomata', 'vespera']) {
      console.log(`\n${dificuldade.toUpperCase()} (${quantas} partidas por robô)`);
      for (const nome of nomes.length ? nomes : ['atento', 'casual', 'ganancioso', 'apressado', 'desleixado', 'aleatorio']) mostrar(medir(nome, dificuldade, quantas), args.includes('--curvas'));
    }
  }
}
