// Confere todo o conteúdo contra docs/CONTRATO.md: node ferramentas/validar.mjs [--calado]
// Sai com código 1 se houver erro. Avisos não derrubam.
import { fileURLToPath } from 'node:url';
import { EVENTOS_HISTORIA } from '../src/content/eventos/historia.js';
import { EVENTOS_AVULSOS } from '../src/content/eventos/avulsos.js';
import { EVENTOS_CRISE } from '../src/content/eventos/crises.js';
import * as navios from '../src/content/navios.js';
import { NOTICIAS } from '../src/content/noticias.js';
import { TELEFONE } from '../src/content/telefone.js';
import { CONQUISTAS } from '../src/content/conquistas.js';
import * as conselho from '../src/content/conselho.js';
import { ALMANAQUE } from '../src/content/almanaque.js';
import { TUTORIAL } from '../src/content/tutorial.js';
import { INTRO } from '../src/content/intro.js';
import { OBRAS } from '../src/content/obras.js';
import { REGRAS } from '../src/content/regras.js';
import { FINAIS, EPILOGOS_GERAIS } from '../src/content/finais.js';
import { PERSONAGENS } from '../src/content/personagens.js';
import {
  BENS, CAMPO_DA_MENTIRA, CARTAS, CLIMAS, DELEGADOS_IDS, EXPORTA, FACCOES, FINAIS_IDS, MENTIRAS, NECESSIDADES, POTENCIAS, PREFIXO, TIPOS_NAVIO, lista,
} from '../src/engine/vocabulario.js';
import { CHAVES_DE_CONDICAO } from '../src/engine/condicoes.js';
import { EFEITOS_ESPECIAIS } from '../src/engine/mudancas.js';
import { CRISES, barraDaCrise } from '../src/engine/crises.js';
import { DIAS, DIA_DA_MENTIRA, DIFICULDADES, FAIXA_BAIXA, PRECO_BASE, REGRAS_DO_DIA, TRIPULACAO_MAXIMA } from '../src/engine/numeros.js';

export const REAL = {
  EVENTOS_HISTORIA, EVENTOS_AVULSOS, EVENTOS_CRISE, ...navios, NOTICIAS, TELEFONE, CONQUISTAS, ...conselho, ALMANAQUE, TUTORIAL, INTRO, OBRAS, REGRAS, FINAIS,
  EPILOGOS_GERAIS, PERSONAGENS,
};

const PESSOAS = ['iris', 'elias', 'nina', 'otavio', 'lia', 'baltazar', 'cassandra', 'anatol', 'zaira', 'mirta', 'cardume', 'salina', 'pomar', 'vidro', 'coral'];
const QUEM = [...PESSOAS, 'voce', 'narrador', 'capitao'];
const HUMORES = ['neutro', 'feliz', 'serio', 'bravo', 'triste', 'surpreso'];
const LUGARES = ['gabinete', 'doca', 'radio', 'telefone', 'farol', 'palacio', 'conselho', 'mar', 'noite'];
const MOMENTOS = ['manha', 'turno', 'noite', 'chamado'];
const GATILHOS = 'navio_chegou apos_decisao manha noite obras mapa armazem telefone rua conselho revelado'.split(' ');
const ALVOS = 'ficha bandeira registro rota carga calado valor transponder tripulacao liberar inspecionar barrar comprar horas tesouro povo tensao relacoes fila regras telefone mapa obras armazem rua dormir delegados cartas placar'.split(' ');
const RETRATOS = [...PESSOAS, 'narrador', ...FACCOES.flatMap((f) => [`cap_${f}1`, `cap_${f}2`])];
const CONTEUDOS = ['armas', 'mercadoria', 'pessoas', 'nada'];
const ACOES_NAVIO = ['liberar', 'barrar', 'inspecionar', 'acusar', 'comprar', 'multar', 'apreender', 'acolher'];
const CARGAS = [...BENS, 'lastro', 'pescado', 'passageiros', 'pesquisa', 'militar'];
const FALAS_NAVIO = ['honesto', ...MENTIRAS, 'guerra', 'pesca', 'passageiros', 'suborno', 'passe', 'urgente'];
const REACOES = ['liberado', 'barrado', 'inspecionado', 'comprado', 'multado', 'apreendido', 'acusado_certo', 'acusado_errado', 'chamado'];
const OBRAS_IDS = 'holofotes rebocador armazem2 regua radar escuta refeitorio hospital escola linha_direta arquivo bateria'.split(' ');
const PROJETOS_IDS = ['neutralidade', 'liga', 'protetorado_tal', 'protetorado_bor', 'protetorado_mer', 'porto_livre', 'mar_fechado'];
const REGRAS_IDS = [...new Set([...Object.values(REGRAS_DO_DIA).flat(), 'tempestade', 'nevoa', 'embargo', 'tonelagem', 'sem_limite', 'promessa'])];
const ESTAT = 'navios liberados barrados inspecionados comprados multados apreendidos acusacoesCertas acusacoesErradas infracoes acertos subornos florinsPedagio florinsLucro desistiram ligacoes obras resgates'.split(' ');
const MARCAS_DO_MOTOR = ['suborno_aceito', 'espiao_passou', 'promessa_cumprida', 'promessa_quebrada', 'calote', 'refugiados_acolhidos', 'tonelagem_votada', 'forca_paz_votada', ...FINAIS_IDS.map((f) => `fim_${f}`)];
const VERBETES_DO_MOTOR = 'pedagio corrente compra calado bandeira frota_fantasma montreux navio_espiao telefone arrendamento equilibrio neutralidade graos ormuz conteiner seguro bloqueio mare_liberum passagem malaca suez'.split(' ');
const CAMINHOS = new Set([
  'tesouro', 'povo', 'tensao', 'dia', 'paginas', ...FACCOES.map((f) => `rel.${f}`), ...POTENCIAS.flatMap((p) => NECESSIDADES[p].map((b) => `estoque.${p}.${b}`)),
  ...POTENCIAS.map((p) => `arsenal.${p}`), ...[...BENS, 'armas'].map((b) => `armazem.${b}`), 'cartas.favor', 'cartas.segredo', 'cartas.promessa', ...ESTAT.map((k) => `estat.${k}`),
]);
const TOKENS = ['nome', 'dia', 'faltam', 'navio'];
const FORA_DO_ALFABETO = /[^\n\x20-\x7e\u00a0-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u2212]/u;

export function validar(c = REAL) {
  const erros = [];
  const avisos = [];
  const erro = (onde, msg) => erros.push(`${onde}: ${msg}`);
  const aviso = (onde, msg) => avisos.push(`${onde}: ${msg}`);
  const dentro = (onde, nome, v, permitidos) => { if (!permitidos.includes(v)) erro(onde, `${nome} desconhecido: ${JSON.stringify(v)}`); };

  const eventos = [['historia.js', c.EVENTOS_HISTORIA], ['avulsos.js', c.EVENTOS_AVULSOS], ['crises.js', c.EVENTOS_CRISE]].flatMap(([arq, evs]) => evs.map((ev) => ({ arq, ev })));
  const idsEventos = new Set(eventos.map(({ ev }) => ev.id));
  const idsNavios = new Set(Object.keys(c.NAVIOS_ESPECIAIS));
  const idsNoticias = new Set(c.NOTICIAS.map((n) => n.id));
  const idsAlmanaque = new Set(c.ALMANAQUE.map((v) => v.id));
  const idsConquistas = new Set(c.CONQUISTAS.map((v) => v.id));
  const marcasLidas = new Map();
  const marcasLigadas = new Set(MARCAS_DO_MOTOR);
  const chamados = new Set();
  const verbetes = new Set(VERBETES_DO_MOTOR);
  const premiadas = new Set();
  const noticiasPedidas = new Set();

  function texto(onde, s, max = Infinity) {
    if (typeof s !== 'string' || !s.trim()) { erro(onde, 'texto vazio'); return; }
    const versoes = [0, 1].map((g) => s.replace(/\{([^{}]*)\}/g, (tudo, miolo) => {
      if (!miolo.includes('|')) { if (!TOKENS.includes(miolo)) erro(onde, `marca desconhecida ${tudo}`); return miolo === 'nome' ? 'Maria Antônia' : miolo; }
      const partes = miolo.split('|');
      if (partes.length !== 2) erro(onde, `marca de gênero precisa de duas formas: ${tudo}`);
      return partes[g] ?? '';
    }));
    if (/[{}]/.test(versoes[0])) erro(onde, 'sobra de chave { ou }');
    const estranho = s.match(FORA_DO_ALFABETO);
    if (estranho) erro(onde, `caractere fora do alfabeto permitido: U+${estranho[0].codePointAt(0).toString(16)}`);
    if (s.includes('"')) aviso(onde, 'aspas retas: use “ ”');
    if (/ {2}/.test(s) || s !== s.trim()) aviso(onde, 'espaço sobrando');
    const maior = Math.max(...versoes.map((v) => v.length));
    if (maior > max) erro(onde, `${maior} caracteres (limite ${max})`);
  }
  const textos = (onde, itens, minimo = 1) => {
    if (!Array.isArray(itens) || itens.length < minimo) { erro(onde, `lista precisa de ao menos ${minimo}`); return; }
    itens.forEach((t, i) => texto(`${onde}[${i}]`, t, 220));
  };
  function unicos(onde, ids) {
    const vistos = new Set();
    for (const id of ids) { if (!id) erro(onde, 'item sem id'); if (vistos.has(id)) erro(onde, `id repetido: ${id}`); vistos.add(id); }
  }
  const marca = (onde, f) => { if (!marcasLidas.has(f)) marcasLidas.set(f, onde); };

  function condicao(onde, q, { sorteia = false } = {}) {
    if (q === undefined || q === null) return;
    for (const [k, v] of Object.entries(q)) {
      if (!CHAVES_DE_CONDICAO.includes(k)) { erro(onde, `condição desconhecida: ${k}`); continue; }
      if (k === 'chance') { if (!sorteia) erro(onde, 'chance não vale aqui: passo(e) não sorteia'); if (!(v > 0 && v <= 1)) erro(onde, `chance fora de 0 a 1: ${v}`); }
      if (k === 'min' || k === 'max') for (const [caminho, n] of Object.entries(v)) { if (!CAMINHOS.has(caminho)) erro(onde, `caminho desconhecido: ${caminho}`); if (!Number.isFinite(n)) erro(onde, `número inválido em ${caminho}`); }
      if (k === 'flag' || k === 'semFlag') lista(v).forEach((f) => marca(onde, f));
      if (k === 'menorRel' || k === 'maiorRel') dentro(onde, k, v, POTENCIAS);
      if (k === 'obra' || k === 'semObra') lista(v).forEach((o) => dentro(onde, 'obra', o, OBRAS_IDS));
      if (k === 'viu' || k === 'naoViu') lista(v).forEach((id) => { if (!idsEventos.has(id)) erro(onde, `${k} cita evento que não existe: ${id}`); });
      if (k === 'clima') lista(v).forEach((x) => dentro(onde, 'clima', x, CLIMAS));
      if (k === 'dificuldade') lista(v).forEach((x) => dentro(onde, 'dificuldade', x, Object.keys(DIFICULDADES)));
      if (['dia', 'diaMin', 'diaMax'].includes(k)) lista(v).forEach((d) => { if (!Number.isInteger(d) || d < 1 || d > DIAS) erro(onde, `${k} inválido: ${d}`); });
      if (k === 'ato') lista(v).forEach((a) => dentro(onde, 'ato', a, [1, 2, 3]));
      if (k === 'ou') { if (!Array.isArray(v) || !v.length) erro(onde, 'ou precisa de uma lista'); else v.forEach((x) => condicao(onde, x)); }
    }
  }

  const evento = (onde, id) => { chamados.add(id); if (!idsEventos.has(id)) erro(onde, `chama evento que não existe: ${id}`); };
  function efeitos(onde, ef, { turno = false } = {}) {
    for (const [k, v] of Object.entries(ef ?? {})) {
      if (!EFEITOS_ESPECIAIS.includes(k)) {
        if (!CAMINHOS.has(k) || k === 'dia' || k === 'paginas') erro(onde, `efeito desconhecido: ${k}`);
        else if (!Number.isFinite(v)) erro(onde, `valor inválido em ${k}: ${v}`);
        continue;
      }
      if (k === 'flag') lista(v).forEach((f) => marcasLigadas.add(f));
      if (k === 'pagina') dentro(onde, 'página', v, [1, 2, 3, 4, 5]);
      if (k === 'agenda') lista(v).forEach((a) => {
        if (!Number.isInteger(a.em) || a.em < 0) erro(onde, `agenda sem "em" válido: ${JSON.stringify(a)}`);
        if (a.evento) evento(onde, a.evento);
        else if (a.navio) { chamados.add(a.navio); if (!idsNavios.has(a.navio)) erro(onde, `agenda navio que não existe: ${a.navio}`); } else erro(onde, 'agenda sem evento nem navio');
      });
      if (k === 'regra') lista(v).forEach((x) => { if (!c.REGRAS[x.id]) erro(onde, `regra sem texto: ${x.id}`); if (x.pot) dentro(onde, 'potência', x.pot, POTENCIAS); if (x.bem) dentro(onde, 'bem', x.bem, BENS); });
      if (k === 'almanaque') lista(v).forEach((id) => { verbetes.add(id); if (!idsAlmanaque.has(id)) erro(onde, `verbete que não existe: ${id}`); });
      if (k === 'conquista') lista(v).forEach((id) => { premiadas.add(id); if (!idsConquistas.has(id)) erro(onde, `conquista que não existe: ${id}`); });
      if (k === 'noticia') lista(v).forEach((id) => { noticiasPedidas.add(id); if (!idsNoticias.has(id)) erro(onde, `notícia que não existe: ${id}`); });
      if (k === 'fim') dentro(onde, 'final', v, FINAIS_IDS);
      if (k === 'horas' && !turno) erro(onde, 'horas só vale em evento de turno');
    }
  }

  function falas(onde, fs, max) {
    if ((fs ?? []).filter((f) => !f.quando).length > max) erro(onde, `mais de ${max} falas`);
    (fs ?? []).forEach((f, i) => {
      const aqui = `${onde} fala ${i + 1}`;
      dentro(aqui, 'personagem', f.quem, QUEM);
      if (f.humor !== undefined) dentro(aqui, 'humor', f.humor, HUMORES);
      texto(aqui, f.texto, 220);
      condicao(aqui, f.quando);
    });
  }

  unicos('eventos', eventos.map(({ ev }) => ev.id));
  const custa = (ef) => Object.entries(ef ?? {}).some(([k, v]) => v < 0 && (k === 'tesouro' || k.startsWith('cartas.') || k.startsWith('armazem.')));
  for (const { arq, ev } of eventos) {
    const onde = `${arq} ${ev.id}`;
    const momentos = lista(ev.momento);
    if (!momentos.length) erro(onde, 'sem momento');
    momentos.forEach((m) => dentro(onde, 'momento', m, MOMENTOS));
    dentro(onde, 'lugar', ev.lugar, LUGARES);
    condicao(onde, ev.quando, { sorteia: true });
    if (!ev.falas?.length) erro(onde, 'sem falas');
    else if (ev.falas.every((f) => f.quando)) aviso(onde, 'todas as falas têm quando: confira se sempre sobra uma');
    falas(onde, ev.falas, 5);
    const escolhas = ev.escolhas ?? [];
    const titulos = escolhas.filter((x) => !x.quando).map((x) => x.texto);
    if (new Set(titulos).size !== titulos.length) erro(onde, 'duas escolhas com o mesmo texto');
    if (escolhas.length > 5) aviso(onde, `${escolhas.length} escolhas`);
    if (escolhas.length && escolhas.every((x) => x.requer || x.quando || custa(x.efeitos))) aviso(onde, 'nenhuma escolha é livre: se todas travarem, entra “Continuar”');
    const turno = momentos.includes('turno') || momentos.includes('chamado');
    escolhas.forEach((x, i) => {
      const aqui = `${onde} escolha ${i + 1}`;
      texto(aqui, x.texto, 70);
      if (x.motivo !== undefined) texto(`${aqui} motivo`, x.motivo, 70);
      condicao(aqui, x.quando);
      condicao(aqui, x.requer);
      efeitos(aqui, x.efeitos, { turno });
      falas(`${aqui} resposta`, x.resposta, 3);
      if (x.proximo) evento(aqui, x.proximo);
      if (!x.aposta) return;
      if (!(x.aposta.chance > 0 && x.aposta.chance < 1)) erro(aqui, `chance da aposta: ${x.aposta.chance}`);
      for (const lado of ['sucesso', 'falha']) {
        if (!x.aposta[lado]) erro(aqui, `aposta sem ${lado}`);
        efeitos(`${aqui} ${lado}`, x.aposta[lado]?.efeitos, { turno });
        falas(`${aqui} ${lado}`, x.aposta[lado]?.resposta, 3);
      }
    });
  }
  for (const crise of CRISES) {
    const cenas = c.EVENTOS_CRISE.filter((ev) => barraDaCrise(ev) === crise.chave);
    if (!cenas.length) erro('crises.js', `nenhuma cena para a crise de ${crise.chave}`);
    else if (!cenas.some((ev) => Object.keys(ev.quando).length === 1 && Object.keys(Object.values(ev.quando)[0]).length === 1)) aviso('crises.js', `nenhuma cena de ${crise.chave} vale sempre que a barra cruza o limiar`);
  }
  c.EVENTOS_CRISE.filter((ev) => !Object.keys(ev.quando ?? {}).length).forEach((ev) => erro(`crises.js ${ev.id}`, 'crise sem quando'));
  for (let dia = 1; dia <= DIAS; dia++) for (const m of ['manha', 'noite', 'turno']) {
    const certas = c.EVENTOS_HISTORIA.filter((ev) => lista(ev.momento).includes(m) && ev.quando?.dia === dia && Object.keys(ev.quando).length === 1);
    if (certas.length > (m === 'turno' ? 1 : 2)) erro('historia.js', `dia ${dia}, ${m}: ${certas.length} cenas certas no mesmo momento (${certas.map((x) => x.id).join(', ')})`);
  }

  for (const f of FACCOES) {
    textos(`navios.js NOMES.${f}`, c.NOMES[f], 3);
    if (!c.CAPITAES[f]?.length) erro(`navios.js CAPITAES.${f}`, 'lista vazia');
    (c.CAPITAES[f] ?? []).forEach((x, i) => {
      const aqui = `navios.js CAPITAES.${f}[${i}]`;
      texto(aqui, x.nome ?? x, 40);
      if (x.nome) dentro(aqui, 'retrato', x.retrato, RETRATOS);
    });
  }
  const nomes = FACCOES.flatMap((f) => c.NOMES[f] ?? []);
  if (new Set(nomes).size !== nomes.length) aviso('navios.js NOMES', 'nome de navio repetido');
  FALAS_NAVIO.forEach((k) => textos(`navios.js FALAS_CAPITAO.${k}`, c.FALAS_CAPITAO[k]));
  REACOES.forEach((k) => textos(`navios.js reacao.${k}`, c.FALAS_CAPITAO.reacao?.[k]));
  Object.entries(c.FALAS_CAPITAO.faccao ?? {}).forEach(([f, fs]) => { dentro('navios.js faccao', 'facção', f, FACCOES); textos(`navios.js faccao.${f}`, fs); });
  CARGAS.forEach((k) => textos(`navios.js CARGAS_TEXTO.${k}`, c.CARGAS_TEXTO[k]));
  [...CONTEUDOS, 'espiao', 'limpo'].forEach((k) => textos(`navios.js ACHADOS.${k}`, c.ACHADOS[k]));

  function navioEspecial(onde, { dia, janela, quando, base = {}, mentiras = [], real = {}, ao = {} }) {
    condicao(onde, quando, { sorteia: true });
    if (dia !== undefined && !(dia >= 2 && dia <= DIAS)) erro(onde, `dia inválido: ${dia}`);
    if (janela && !(janela[0] >= 2 && janela[0] <= janela[1] && janela[1] <= DIAS)) erro(onde, `janela inválida: ${janela}`);
    if (base.nome) texto(`${onde} nome`, base.nome, 40); else aviso(onde, 'sem nome próprio');
    if (base.fala) texto(`${onde} fala`, base.fala, 220);
    if (base.cargaTexto) texto(`${onde} cargaTexto`, base.cargaTexto, 60);
    if (base.tipo) dentro(onde, 'tipo', base.tipo, TIPOS_NAVIO);
    if (base.bandeira) dentro(onde, 'bandeira', base.bandeira, FACCOES);
    if (base.carga) dentro(onde, 'carga', base.carga, CARGAS);
    for (const k of ['origem', 'destino']) if (base[k]) dentro(onde, k, base[k], [...FACCOES, 'ves']);
    if (base.passe) dentro(onde, 'passe', base.passe, ['diplomatico', 'urgente']);
    if (base.capitao?.retrato) dentro(onde, 'retrato', base.capitao.retrato, RETRATOS);
    mentiras.forEach((m) => dentro(onde, 'mentira', m, MENTIRAS));
    if (real.conteudo) dentro(onde, 'conteúdo', real.conteudo, CONTEUDOS);
    if (real.conteudo && !mentiras.length) erro(onde, 'esconde alguma coisa mas não declara mentira');
    const primeiro = dia ?? janela?.[0] ?? DIAS;
    mentiras.forEach((m) => { if (primeiro < DIA_DA_MENTIRA[m]) erro(onde, `mentira ${m} antes de ser ensinada (dia ${DIA_DA_MENTIRA[m]})`); });
    const mente = (m) => mentiras.includes(m);
    const pista = (m, visivel, campo) => { if (visivel !== mente(m)) erro(onde, visivel ? `${campo} mostra ${m}, mas a mentira não está declarada` : `declara ${m}, mas ${campo} não mostra`); };
    if (base.registro && base.bandeira) pista('bandeira_falsa', !base.registro.startsWith(PREFIXO[base.bandeira]), 'registro');
    if (base.calado !== undefined && base.qtd !== undefined) pista('carga_oculta', base.calado > base.qtd, 'calado');
    if (base.transponder !== undefined) pista('apagado', !base.transponder, 'transponder');
    if (base.tripulacao !== undefined && base.tipo) pista('espiao', base.tripulacao > TRIPULACAO_MAXIMA[base.tipo], 'tripulação');
    if (base.origem && BENS.includes(base.carga)) pista('origem_absurda', POTENCIAS.includes(base.origem) && EXPORTA[base.origem] !== base.carga, 'carga');
    if (base.valor !== undefined && BENS.includes(base.carga) && base.qtd) {
      // O preço de mercado vai de 0,6 a 1,6 da base; valor fixo precisa parecer baixo em todos eles.
      const teto = PRECO_BASE[base.carga] * base.qtd * 0.6 * FAIXA_BAIXA[1];
      if (!mente('valor_baixo')) erro(onde, 'valor fixo em carga honesta: omita, o motor calcula pelo preço do dia');
      else if (base.valor > teto) erro(onde, `valor ${base.valor} pode não parecer baixo: use até ${Math.floor(teto)} ou omita`);
    }
    for (const [k, r] of Object.entries(ao)) {
      const aqui = `${onde} ao.${k}`;
      dentro(aqui, 'ação', k, ACOES_NAVIO);
      if (r.texto) texto(aqui, r.texto, 220);
      efeitos(aqui, r.efeitos, { turno: true });
      falas(aqui, r.falas, 3);
      if (r.evento) evento(aqui, r.evento);
    }
    if (ao.acusar && !mentiras.some((m) => CAMPO_DA_MENTIRA[m])) aviso(`${onde} ao.acusar`, 'nunca roda: nenhuma mentira tem campo');
  }
  for (const [id, x] of Object.entries(c.NAVIOS_ESPECIAIS)) navioEspecial(`navios.js ${id}`, x);

  unicos('noticias.js', c.NOTICIAS.map((n) => n.id));
  for (const n of c.NOTICIAS) {
    const onde = `noticias.js ${n.id}`;
    texto(`${onde} título`, n.titulo, 64);
    texto(`${onde} linha`, n.linha, 130);
    dentro(onde, 'tipo', n.tipo, ['manchete', 'nota']);
    condicao(onde, n.quando);
    if (n.peso !== undefined && !(n.peso >= 0)) erro(onde, `peso inválido: ${n.peso}`);
  }

  for (const p of POTENCIAS) {
    const t = c.TELEFONE[p];
    if (!t) { erro(`telefone.js ${p}`, 'ausente'); continue; }
    ['frio', 'morno', 'quente'].forEach((k) => textos(`telefone.js ${p}.atende.${k}`, t.atende?.[k]));
    for (const k of ['cortesia', 'acalmar', 'credito', 'segredo', 'promessa']) {
      if (Array.isArray(t[k])) textos(`telefone.js ${p}.${k}`, t[k]); else textos(`telefone.js ${p}.${k}.sim`, t[k]?.sim);
      if (t[k]?.nao) textos(`telefone.js ${p}.${k}.nao`, t[k].nao);
    }
  }

  const naoVazios = {
    'conselho.js DELEGADOS': c.DELEGADOS, 'conselho.js ARGUMENTOS': c.ARGUMENTOS, 'noticias.js': c.NOTICIAS, 'intro.js': c.INTRO, 'tutorial.js': c.TUTORIAL,
    'almanaque.js': c.ALMANAQUE, 'conquistas.js': c.CONQUISTAS, 'historia.js': c.EVENTOS_HISTORIA, 'avulsos.js': c.EVENTOS_AVULSOS, 'finais.js EPILOGOS_GERAIS': c.EPILOGOS_GERAIS,
  };
  Object.entries(naoVazios).forEach(([onde, x]) => { if (!x.length) erro(onde, 'ainda vazio'); });

  if (c.DELEGADOS.length && c.DELEGADOS.map((d) => d.id).join() !== DELEGADOS_IDS.join()) erro('conselho.js DELEGADOS', `ids devem ser, nesta ordem: ${DELEGADOS_IDS.join(' ')}`);
  for (const d of c.DELEGADOS) {
    const onde = `conselho.js ${d.id}`;
    dentro(onde, 'gosta', d.gosta, CARTAS);
    dentro(onde, 'retrato', d.retrato, RETRATOS);
    dentro(onde, 'pot', d.pot, [...POTENCIAS, 'liv', 'ves']);
    texto(`${onde} nome`, d.nome, 40);
    texto(`${onde} país`, d.pais, 40);
    texto(`${onde} frase`, d.frase, 220);
    for (const v of ['sim', 'nao', 'neutro']) textos(`conselho.js FALAS_VOTO.${d.id}.${v}`, c.FALAS_VOTO[d.id]?.[v]);
  }
  function pauta(onde, p, completa) {
    texto(`${onde} título`, p.titulo, 64);
    texto(`${onde} texto`, p.texto, 400);
    if (completa) DELEGADOS_IDS.forEach((d) => { if (!(Math.abs(p.vies?.[d]) <= 3)) erro(onde, `viés ausente ou fora de -3 a 3: ${d}`); });
    (p.ajustes ?? []).forEach((a) => {
      dentro(onde, 'delegado do ajuste', a.delegado, DELEGADOS_IDS);
      condicao(`${onde} ajuste`, a.quando);
      if (!Number.isFinite(a.soma)) erro(onde, 'ajuste sem soma');
    });
  }
  for (const [id, dia] of [['tonelagem', 7], ['forca_paz', 14]]) {
    const r = c.RESOLUCOES[id];
    if (!r) { erro('conselho.js RESOLUCOES', `falta ${id}`); continue; }
    if (r.dia !== dia) erro(`conselho.js ${id}`, `dia devia ser ${dia}`);
    pauta(`conselho.js ${id}`, r, true);
    for (const lado of ['sim', 'nao']) { efeitos(`conselho.js ${id}.${lado}`, r[lado]?.efeitos); falas(`conselho.js ${id}.${lado}`, r[lado]?.falas, 3); }
  }
  for (const id of PROJETOS_IDS) {
    const p = c.PROJETOS[id];
    if (!p) { erro('conselho.js PROJETOS', `falta ${id}`); continue; }
    pauta(`conselho.js ${id}`, p, id !== 'mar_fechado');
    condicao(`conselho.js ${id} exige`, p.exige);
    if (p.bloqueio) texto(`conselho.js ${id} bloqueio`, p.bloqueio, 120);
  }
  for (const id of ['medo', 'interesse', 'principio']) {
    const a = c.ARGUMENTOS.find((x) => x.id === id);
    if (!a) erro('conselho.js ARGUMENTOS', `falta ${id}`);
    else ['titulo', 'texto', 'forte', 'fraco'].forEach((k) => texto(`conselho.js ${id}.${k}`, a[k], 260));
  }

  for (const id of FINAIS_IDS) {
    const f = c.FINAIS[id];
    if (!f) { erro('finais.js', `falta ${id}`); continue; }
    const onde = `finais.js ${id}`;
    dentro(onde, 'tipo', f.tipo, ['derrota', 'vitoria', 'amargo']);
    texto(`${onde} título`, f.titulo, 64);
    texto(`${onde} subtítulo`, f.subtitulo, 140);
    if (!f.texto?.length) erro(onde, 'sem texto');
    (f.texto ?? []).forEach((t, i) => texto(`${onde} parágrafo ${i + 1}`, t));
    (f.epilogos ?? []).forEach((x, i) => { texto(`${onde} epílogo ${i + 1}`, x.texto); condicao(`${onde} epílogo ${i + 1}`, x.quando); });
  }
  c.EPILOGOS_GERAIS.forEach((x, i) => { texto(`finais.js geral ${i + 1}`, x.texto); condicao(`finais.js geral ${i + 1}`, x.quando); });

  unicos('conquistas.js', c.CONQUISTAS.map((x) => x.id));
  c.CONQUISTAS.forEach((x) => {
    const onde = `conquistas.js ${x.id}`;
    texto(`${onde} título`, x.titulo, 64);
    texto(`${onde} texto`, x.texto, 160);
    condicao(onde, x.quando);
    if (!Object.keys(x.quando ?? {}).length && !premiadas.has(x.id)) erro(onde, 'sem quando e nenhum efeito a entrega');
  });

  unicos('almanaque.js', c.ALMANAQUE.map((x) => x.id));
  c.ALMANAQUE.forEach((x) => {
    const onde = `almanaque.js ${x.id}`;
    ['titulo', 'local', 'texto', 'jogo'].forEach((k) => texto(`${onde}.${k}`, x[k]));
    if (!x.fontes?.length) erro(onde, 'sem fontes');
    if (!verbetes.has(x.id)) erro(onde, 'ninguém destrava este verbete');
  });
  VERBETES_DO_MOTOR.forEach((id) => { if (!idsAlmanaque.has(id)) erro('almanaque.js', `falta o verbete ${id}, que o motor destrava`); });

  unicos('tutorial.js', c.TUTORIAL.map((x) => x.id));
  c.TUTORIAL.forEach((t) => {
    const onde = `tutorial.js ${t.id}`;
    dentro(onde, 'gatilho', t.gatilho, GATILHOS);
    dentro(onde, 'alvo', t.alvo, ALVOS);
    texto(onde, t.texto, 220);
    condicao(onde, t.quando);
  });
  c.INTRO.forEach((q) => {
    const onde = `intro.js ${q.id}`;
    dentro(onde, 'cena', q.cena, ['mares', 'triangulo', 'tratado', 'torre', 'cracha']);
    texto(`${onde} título`, q.titulo, 64);
    texto(onde, q.texto);
  });
  PESSOAS.forEach((id) => {
    const p = c.PERSONAGENS[id];
    if (!p) { erro('personagens.js', `falta ${id}`); return; }
    texto(`personagens.js ${id} nome`, p.nome, 40);
    texto(`personagens.js ${id} cargo`, p.cargo, 80);
  });
  OBRAS_IDS.forEach((id) => { if (!c.OBRAS.some((o) => o.id === id)) erro('obras.js', `falta ${id}`); });
  c.OBRAS.forEach((o) => { texto(`obras.js ${o.id}`, o.texto, 140); if (o.exige) dentro(`obras.js ${o.id}`, 'exige', o.exige, OBRAS_IDS); });
  REGRAS_IDS.forEach((id) => { if (!c.REGRAS[id]) erro('regras.js', `falta ${id}`); });
  Object.entries(c.REGRAS).forEach(([id, x]) => { texto(`regras.js ${id} título`, x.titulo, 64); texto(`regras.js ${id}`, x.texto, 220); });

  for (const [f, onde] of marcasLidas) if (!marcasLigadas.has(f)) erro(onde, `lê a marca ${f}, que ninguém liga`);
  for (const f of marcasLigadas) if (!marcasLidas.has(f) && !MARCAS_DO_MOTOR.includes(f)) aviso('marcas', `${f} é ligada e nunca lida`);
  eventos.filter(({ ev }) => lista(ev.momento).every((m) => m === 'chamado') && !chamados.has(ev.id)).forEach(({ arq, ev }) => erro(`${arq} ${ev.id}`, 'é chamado, mas ninguém o chama'));
  Object.entries(c.NAVIOS_ESPECIAIS).forEach(([id, x]) => { if (!x.dia && !x.janela && !chamados.has(id)) erro(`navios.js ${id}`, 'sem dia nem janela, e ninguém o agenda'); });
  c.NOTICIAS.filter((n) => n.peso === 0 && !noticiasPedidas.has(n.id)).forEach((n) => erro(`noticias.js ${n.id}`, 'peso 0 e nenhum efeito a pede'));
  return { erros, avisos };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { erros, avisos } = validar();
  if (avisos.length && !process.argv.includes('--calado')) console.log(`Avisos (${avisos.length}):\n${avisos.map((x) => `  ${x}`).join('\n')}\n`);
  if (erros.length) console.log(`Erros (${erros.length}):\n${erros.map((x) => `  ${x}`).join('\n')}`);
  console.log(erros.length ? `\n${erros.length} erros, ${avisos.length} avisos.` : `Conteúdo em ordem. ${avisos.length} avisos.`);
  process.exitCode = erros.length ? 1 : 0;
}
