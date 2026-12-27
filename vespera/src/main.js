import { novoJogo, passo, agir as agirNoMotor, validarSalvo } from './engine/index.js';
import { FINAIS } from './content/finais.js';
import { CONQUISTAS } from './content/conquistas.js';
import { ALMANAQUE } from './content/almanaque.js';
import { criarCena } from './arte/cena/index.js';
import { audio } from './audio/index.js';
import { ajustes, aplicar, vibrar } from './ui/base/ajustes.js';
import { ler, gravar, apagar } from './ui/base/memoria.js';
import * as nuvem from './ui/base/nuvem.js';
import { aviso, confirmar } from './ui/base/componentes.js';
import { h, limpar } from './ui/base/dom.js';
import { criarPalco } from './ui/base/tela.js';
import { criarHud } from './ui/hud.js';
import { criarTutorial } from './ui/tutorial.js';
import { abrirMenu } from './ui/menus/index.js';
import * as telaTitulo from './ui/menus/titulo.js';
import * as telaIntro from './ui/menus/intro.js';
import * as telaDialogo from './ui/dialogo.js';
import * as telaManha from './ui/manha.js';
import * as telaEstreito from './ui/estreito/index.js';
import * as telaRelatorio from './ui/relatorio.js';
import * as telaGabinete from './ui/gabinete/index.js';
import * as telaConselho from './ui/conselho/index.js';
import * as telaFim from './ui/fim.js';

const TELAS = { intro: telaIntro, evento: telaDialogo, manha: telaManha, navio: telaEstreito, relatorio: telaRelatorio, gabinete: telaGabinete, conselho: telaConselho, fim: telaFim };
const MUSICA_DO_ATO = { 1: 'mare', 2: 'ressaca', 3: 'vespera' };
const MUSICA_DO_FIM = { vitoria: 'vitoria', derrota: 'derrota', amargo: 'agridoce' };
const PERFIL_VAZIO = { partidas: 0, finais: {}, conquistas: {}, almanaque: {} };

let jogo = null;
let passoAtual = null;
let perfil = { ...PERFIL_VAZIO, ...ler('perfil', {}) };

const cena = criarCena(document.getElementById('cena'), { reduzirMovimento: ajustes.menosMovimento() });

const ctx = {
  audio, cena, ajustes, vibrar,
  avisar: aviso,
  get jogo() { return jogo; },
  get passo() { return passoAtual; },
  get perfil() { return perfil; },
  get hud() { return hud; },
  get tutorial() { return tutorial; },
  temSalvo: () => Boolean(validarSalvo(ler('jogo'))),
  salvo: () => validarSalvo(ler('jogo')),
  abrirMenu: (nome) => abrirMenu(ctx, nome),

  novo(opcoes) {
    jogo = novoJogo({ seed: semente(), ...opcoes });
    perfil = { ...perfil, partidas: perfil.partidas + 1 };
    gravar('perfil', perfil);
    salvar();
    avancar();
  },
  continuar() {
    jogo = validarSalvo(ler('jogo'));
    if (jogo) avancar(); else titulo();
  },
  agir(acao) {
    const resultado = agirNoMotor(jogo, acao);
    if (!resultado.ok) {
      audio.sfx('cancela');
      if (resultado.erro) aviso({ tipo: 'info', titulo: resultado.erro });
      return resultado;
    }
    salvar();
    hud.mudar(resultado.deltas);
    audio.tensao(jogo.tensao / 100);
    resultado.avisos.forEach((a) => {
      aviso(a);
      if (a.tipo === 'infracao') { audio.sfx('infracao'); vibrar([30, 40, 30]); }
    });
    guardarNoPerfil(resultado);
    return resultado;
  },
  avancar,
  titulo,
  async abandonar() {
    if (await confirmar({ titulo: 'Abandonar a partida?', texto: 'O progresso desta partida será apagado. Conquistas, finais e Almanaque continuam guardados.', sim: 'Abandonar', perigo: true })) ctx.encerrar();
  },
  encerrar() {
    apagar('jogo');
    gravar('quando', Date.now());
    jogo = null;
    titulo();
  },
};

const palco = criarPalco(document.getElementById('app'), ctx);
const hud = criarHud(ctx);
const tutorial = criarTutorial(ctx);
document.getElementById('topo').append(hud.el);
hud.mostrar(false);

function semente() {
  try { return crypto.getRandomValues(new Uint32Array(1))[0]; } catch { return Date.now() >>> 0; }
}

/** `quando` marca o último avanço de verdade: é ele que decide qual aparelho tem a partida mais nova. */
function salvar() {
  gravar('jogo', jogo);
  gravar('quando', Date.now());
}

let naConta = 0;
function salvarNaConta() {
  const quando = ler('quando', 0);
  if (quando <= naConta) return;
  naConta = quando;
  nuvem.subir({ jogo: ler('jogo'), perfil, quando });
}

function juntarPerfis(a, b) {
  const finais = { ...a.finais };
  for (const [id, vezes] of Object.entries(b.finais)) finais[id] = Math.max(finais[id] ?? 0, vezes);
  return { partidas: Math.max(a.partidas, b.partidas), finais, conquistas: { ...a.conquistas, ...b.conquistas }, almanaque: { ...a.almanaque, ...b.almanaque } };
}

/** O que veio de outro aparelho: o perfil se soma; a partida mais recente vence, se nenhuma estiver em curso aqui. */
function receberDaConta(guardado) {
  naConta = guardado.quando;
  perfil = juntarPerfis(perfil, { ...PERFIL_VAZIO, ...guardado.perfil });
  gravar('perfil', perfil);
  if (jogo || guardado.quando <= ler('quando', 0)) { salvarNaConta(); return; }
  const partida = validarSalvo(guardado.jogo);
  if (partida) gravar('jogo', partida); else apagar('jogo');
  gravar('quando', guardado.quando);
  if (palco.nome === 'titulo') titulo();
}

/** De volta a esta aba: se a partida andou em outro aparelho, larga a daqui e oferece a mais nova. */
async function conferirConta() {
  const guardado = await nuvem.buscar();
  if (!guardado || guardado.quando <= ler('quando', 0)) return;
  if (jogo) aviso({ tipo: 'info', titulo: 'Partida atualizada', texto: 'Você jogou em outro aparelho. Continue de onde parou lá.' });
  jogo = null;
  receberDaConta(guardado);
  titulo();
}

function guardarNoPerfil({ conquistas = [], almanaque = [] }) {
  const novas = conquistas.filter((id) => !perfil.conquistas[id]);
  const verbetes = almanaque.filter((id) => !perfil.almanaque[id]);
  if (!novas.length && !verbetes.length) return;
  novas.forEach((id) => {
    perfil.conquistas[id] = true;
    const c = CONQUISTAS.find((x) => x.id === id);
    if (c) aviso({ tipo: 'premio', titulo: c.titulo, texto: c.texto, icone: 'conquista' });
  });
  verbetes.forEach((id) => {
    perfil.almanaque[id] = true;
    const v = ALMANAQUE.find((x) => x.id === id);
    if (v) aviso({ tipo: 'premio', titulo: 'Novo no Almanaque', texto: v.titulo, icone: 'almanaque' });
  });
  audio.sfx('conquista');
  gravar('perfil', perfil);
}

function titulo() {
  passoAtual = null;
  tutorial.parar();
  hud.mostrar(false);
  mostrarCena(true);
  cena.modo('titulo');
  salvarNaConta();
  audio.musica('titulo');
  audio.ambiente({ mar: 0.5, vento: 0.15, gaivotas: 0.15, chuva: 0, cidade: 0 });
  palco.mostrar('titulo', telaTitulo);
}

function avancar() {
  tutorial.parar();
  passoAtual = passo(jogo);
  if (passoAtual.tipo === 'fim') registrarFim(passoAtual.id);
  prepararCena(passoAtual);
  prepararSom(passoAtual);
  hud.mostrar(!['intro', 'conselho', 'fim'].includes(passoAtual.tipo));
  hud.atualizar(jogo, passoAtual);
  if (passoAtual.tipo !== 'navio') salvarNaConta();
  palco.mostrar(passoAtual.tipo, TELAS[passoAtual.tipo], passoAtual);
}

function registrarFim(id) {
  if (jogo.flags.fimRegistrado) return;
  jogo.flags.fimRegistrado = true;
  perfil.finais[id] = (perfil.finais[id] ?? 0) + 1;
  gravar('perfil', perfil);
  salvar();
}

function mostrarCena(sim) {
  document.getElementById('cena').hidden = !sim;
  if (sim) cena.iniciar(); else cena.parar();
}

/** Estado do mundo que a paisagem mostra. */
export function aparencia(e, p) {
  const t = e.turno;
  return {
    hora: p.tipo === 'manha' || !t ? 0 : Math.min(1, 1 - t.horas / t.horasMax),
    clima: t?.clima ?? p.clima ?? 'limpo',
    ato: e.ato, tensao: e.tensao, povo: e.povo, obras: e.obras, relacoes: e.rel, noite: false,
  };
}

function prepararCena(p) {
  const noMar = p.tipo === 'manha' || p.tipo === 'navio' || (p.tipo === 'evento' && p.momento === 'turno');
  if (noMar) {
    mostrarCena(true);
    cena.modo('jogo');
    cena.definir(aparencia(jogo, p));
  } else if (p.tipo === 'relatorio') {
    mostrarCena(true);
    cena.modo('noite');
    cena.definir({ ...aparencia(jogo, p), noite: true });
  } else if (p.tipo === 'fim') {
    mostrarCena(true);
    cena.modo('final', { final: p.id });
  } else mostrarCena(false);
}

function prepararSom(p) {
  audio.tensao(jogo.tensao / 100);
  const doAto = MUSICA_DO_ATO[jogo.ato];
  if (p.tipo === 'intro') audio.musica('titulo');
  else if (p.tipo === 'fim') audio.musica(MUSICA_DO_FIM[FINAIS[p.id]?.tipo] ?? 'agridoce');
  else if (p.tipo === 'conselho') audio.musica('conselho');
  else if (p.tipo === 'evento' && p.classe === 'crise') audio.musica('tensa');
  else if (p.tipo === 'evento' && p.momento === 'manha') audio.musica('conversa');
  else if (p.tipo === 'relatorio' || p.tipo === 'gabinete' || (p.tipo === 'evento' && p.momento === 'noite')) audio.musica('noite');
  else audio.musica(doAto);

  const clima = jogo.turno?.clima;
  const noMar = p.tipo === 'manha' || p.tipo === 'navio' || (p.tipo === 'evento' && p.momento === 'turno');
  audio.ambiente(noMar
    ? { mar: 0.7, vento: { tempestade: 0.9, nevoa: 0.35, chuva: 0.4 }[clima] ?? 0.2, chuva: { tempestade: 1, chuva: 0.6 }[clima] ?? 0, gaivotas: clima === 'limpo' ? 0.5 : 0.1, cidade: 0.15 }
    : { mar: 0.2, vento: 0.1, chuva: clima === 'tempestade' ? 0.3 : 0, gaivotas: 0, cidade: 0.35 });
}

function aplicarAjustes(v) {
  audio.volumes({ geral: v.geral, musica: v.musica, efeitos: v.efeitos, vozes: v.vozes });
  audio.mudo(v.mudo);
}
ajustes.aoMudar(aplicarAjustes);
aplicar();

for (const tipo of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(tipo, () => audio.iniciar(), { capture: true, passive: true });
const guardarAoSair = () => { if (jogo) gravar('jogo', jogo); salvarNaConta(); };
addEventListener('pagehide', guardarAoSair);
document.addEventListener('visibilitychange', () => { if (document.hidden) { guardarAoSair(); audio.pausar(); } else { audio.retomar(); conferirConta(); } });

let ajuste = 0;
addEventListener('resize', () => { cancelAnimationFrame(ajuste); ajuste = requestAnimationFrame(() => cena.redimensionar()); });

// Uma falha numa tela não pode custar a partida: ela já está salva; oferece voltar.
function acudir(erro) {
  console.error(erro);
  if (document.querySelector('[data-tela="socorro"]')) return;
  const el = h('section', { classe: 'tela', role: 'alert', dados: { tela: 'socorro' }, estilo: { placeContent: 'center', alignItems: 'center', gap: '16px', padding: '24px', textAlign: 'center', background: 'var(--noite-900)', zIndex: 40 } },
    h('h1', { classe: 't-titulo' }, 'Um elo da Corrente se soltou'),
    h('p', {}, 'Sua partida está salva. Volte ao título e continue de onde parou.'),
    h('button', { type: 'button', classe: 'botao principal', aoClick: () => { el.remove(); document.getElementById('camada').replaceChildren(); titulo(); } }, 'Voltar ao título'));
  document.getElementById('app').append(el);
}
// Avisos do navegador sem erro de código (ResizeObserver, áudio bloqueado, promessa abortada) não são falha do jogo.
addEventListener('error', (ev) => { if (ev.error) acudir(ev.error); });
addEventListener('unhandledrejection', (ev) => { if (!['AbortError', 'NotAllowedError', 'InvalidStateError'].includes(ev.reason?.name)) acudir(ev.reason); });

// Leitura para os testes automáticos; não muda nada.
window.vespera = { get jogo() { return jogo; }, get passo() { return passoAtual; }, get tela() { return palco.nome; } };

// Quando a página publicada ganha versão nova com o jogo aberto, retoma do mesmo ponto.
const quente = window.claude?.hot;
quente?.snapshot?.(() => ({ jogo }));
const comecar = (dados) => {
  limpar(document.getElementById('app'));
  const retomado = validarSalvo(dados?.jogo);
  if (retomado) { jogo = retomado; salvar(); avancar(); } else titulo();
};
if (quente?.ready) quente.ready(comecar); else comecar(quente?.data ?? {});
nuvem.ligar().then((guardado) => { if (guardado) receberDaConta(guardado); else salvarNaConta(); });
