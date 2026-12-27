// Tudo que altera números do estado passa por aqui: faixas, dificuldade, obras e a trava das crises.
import { ARMAZEM, DIFICULDADES } from './numeros.js';
import { BENS, FACCOES, NECESSIDADES, POTENCIAS, lista } from './vocabulario.js';
import { valorDe } from './condicoes.js';
import { beira } from './crises.js';
import { conteudo } from './conteudo.js';

export const temObra = (e, id) => e.obras.includes(id);
export const capacidade = (e) => (temObra(e, 'armazem2') ? ARMAZEM.ampliada : ARMAZEM.capacidade);
export const ocupado = (e) => Object.values(e.armazem).reduce((a, b) => a + b, 0);
export const espaco = (e) => Math.max(0, capacidade(e) - ocupado(e));

export const resultadoVazio = () => ({
  ok: true, erro: '', deltas: [], falas: [], avisos: [], navio: null, animacao: null, votos: null, aprovado: null, conquistas: [], almanaque: [],
});
export const avisar = (r, tipo, titulo, texto = '') => r.avisos.push({ tipo, titulo, texto });

const ehBarra = (chave) => chave === 'povo' || chave === 'tensao' || chave.startsWith('rel.');

function faixa(e, chave, atual) {
  const [raiz] = chave.split('.');
  if (raiz === 'tesouro') return [-Infinity, Infinity];
  if (raiz === 'tensao') return [0, beira(e, chave) ?? 100];
  if (raiz === 'povo' || raiz === 'rel') return [beira(e, chave) ?? 0, 100];
  if (raiz === 'estoque' || raiz === 'arsenal') return [0, 10];
  if (raiz === 'armazem') return [0, atual + espaco(e)];
  if (raiz === 'cartas') return [0, 9];
  return [0, Infinity];
}

/** Dificuldade, hospital e bateria só pesam nas perdas de povo e relação e nos ganhos de tensão. */
function pesar(e, chave, delta) {
  const dif = DIFICULDADES[e.dificuldade];
  if (chave === 'tensao') return delta > 0 ? delta * dif.tensao : delta;
  if (delta >= 0 || !ehBarra(chave)) return delta;
  if (chave === 'povo') return delta * dif.perdas * (temObra(e, 'hospital') ? 0.5 : 1);
  return delta * dif.perdas * (temObra(e, 'bateria') ? 0.75 : 1);
}

/** Objeto e chave final de um caminho, ou null se ele não existe no estado (relação de Véspera consigo mesma, por exemplo). */
function alvoDe(e, chave) {
  const partes = chave.split('.');
  const ultima = partes.pop();
  const dono = partes.reduce((o, p) => o?.[p], e);
  return typeof dono?.[ultima] === 'number' ? { dono, ultima } : null;
}

/** Soma `delta` ao caminho, dentro da faixa. As barras são inteiras; a fração fica guardada em `restos` para não se perder. */
export function mudar(e, chave, delta) {
  const alvo = alvoDe(e, chave);
  if (!delta || !alvo) return;
  const atual = valorDe(e, chave);
  const [min, max] = faixa(e, chave, atual);
  const total = atual + pesar(e, chave, delta) + (e.restos[chave] ?? 0);
  const redondo = Math.round(total);
  const novo = Math.min(max, Math.max(min, redondo)) + 0; // o + 0 evita o zero negativo, que não sobrevive ao JSON
  alvo.dono[alvo.ultima] = novo;
  delete e.restos[chave];
  const resto = Math.round((total - novo) * 1000) / 1000;
  if (ehBarra(chave) && resto && novo === redondo) e.restos[chave] = resto;
}

export function lembrar(e, r, ids) {
  for (const id of lista(ids)) {
    if (e.vistos.almanaque[id] || !conteudo().verbetes.has(id)) continue;
    e.vistos.almanaque[id] = e.dia;
    r.almanaque.push(id);
  }
}

export function premiar(e, r, id) {
  if (e.conquistas.includes(id) || !conteudo().CONQUISTAS.some((c) => c.id === id)) return;
  e.conquistas.push(id);
  r.conquistas.push(id);
}

export function terminar(e, id) {
  if (e.fim) return;
  e.fim = { id, dia: e.dia };
  e.flags[`fim_${id}`] = true;
}

export const mesmaRegra = (a, b) => a.id === b.id && a.pot === b.pot && a.bem === b.bem;

/** Regra criada depois do pôr do sol começa a valer no dia seguinte; `dias` conta só dias de Estreito aberto. */
export function porRegra(e, { id, pot, bem, dias }) {
  const desde = e.hoje.fechado ? e.dia + 1 : e.dia;
  const nova = { id, ate: dias ? desde + dias - 1 : null, desde };
  if (pot) nova.pot = pot;
  if (bem) nova.bem = bem;
  e.regras = [...e.regras.filter((x) => !mesmaRegra(x, nova)), nova];
}

const ESPECIAIS = {
  flag: (e, v) => lista(v).forEach((f) => { e.flags[f] = true; }),
  tiraFlag: (e, v) => lista(v).forEach((f) => { delete e.flags[f]; }),
  pagina: (e, v, r) => {
    if (e.paginas.includes(v)) return;
    e.paginas = [...e.paginas, v].sort((a, b) => a - b);
    avisar(r, 'bom', 'Protocolo Crepúsculo', `Página ${v} encontrada. Você tem ${e.paginas.length} de 5.`);
  },
  agenda: (e, v) => lista(v).forEach(({ evento, navio, em = 0 }) => e.agenda.push(navio ? { dia: e.dia + em, navio } : { dia: e.dia + em, evento })),
  regra: (e, v) => lista(v).forEach((x) => porRegra(e, x)),
  tiraRegra: (e, v) => { e.regras = e.regras.filter((x) => !lista(v).includes(x.id)); },
  almanaque: (e, v, r) => lembrar(e, r, v),
  conquista: (e, v, r) => lista(v).forEach((id) => premiar(e, r, id)),
  noticia: (e, v) => lista(v).forEach((id) => e.noticias.push(id)),
  horas: (e, v) => { if (e.turno) e.turno.horas = Math.max(0, e.turno.horas + v); },
  fim: (e, v) => terminar(e, v),
};
export const EFEITOS_ESPECIAIS = Object.keys(ESPECIAIS);

/** Aplica um objeto de efeitos do contrato (seção 5). */
export function aplicar(e, efeitos, r) {
  for (const [chave, v] of Object.entries(efeitos ?? {})) {
    if (ESPECIAIS[chave]) ESPECIAIS[chave](e, v, r);
    else mudar(e, chave, v);
  }
}

const CAMINHOS = [
  'tesouro', 'povo', 'tensao', ...FACCOES.map((f) => `rel.${f}`),
  ...POTENCIAS.flatMap((p) => NECESSIDADES[p].map((b) => `estoque.${p}.${b}`)), ...POTENCIAS.map((p) => `arsenal.${p}`),
  ...[...BENS, 'armas'].map((b) => `armazem.${b}`), 'cartas.favor', 'cartas.segredo', 'cartas.promessa', 'paginas',
];
export const fotografar = (e) => CAMINHOS.map((c) => valorDe(e, c));
/** Compara duas fotografias e devolve só o que mudou de verdade. */
export const comparar = (antes, depois) => CAMINHOS
  .map((chave, i) => ({ chave, de: antes[i], para: depois[i] }))
  .filter((d) => d.de !== d.para);
