// A cena do Estreito. Porta única: criarCena e miniaturaNavio (contrato, seção 8).
import { limitar, entre, degrau, suave, saida, saidaSuave, vaivem, entrada, novaTela, numero, TAU, fixo } from './util.js';
import { css, mistura } from './cor.js';
import { criarTema } from './paleta.js';
import { montarQuadro } from './camera.js';
import { pintarCeu, pintarEstrelas, pintarSol, pintarLua, semearNuvens, pintarNuvens, lugarDoAstro } from './ceu.js';
import { pintarMar, semearRiscos, pintarRiscos, semearTrilha, pintarTrilha, risco } from './mar.js';
import { pintarCostas, pintarFrota, pintarFila, pintarClaroes, pintarAoLonge } from './costas.js';
import { pintarCidade } from './cidade.js';
import { pintarPenhasco, pintarFacho, topoDoRadar } from './penhasco.js';
import { pintarTorres, pintarCorrente, pintarReflexoCorrente, lugarDasTorres, mastroDaTorre, RAIO } from './corrente.js';
import { pintarNevoa, pintarChuva, pintarRelampago, granular } from './clima.js';
import { NavioVivo, gaivotas, GIRO_PARADO } from './navios/vivo.js';
import { tremular } from './bandeiras.js';
import { COMPOSICOES } from './finais.js';
import { miniaturaNavio } from './miniatura.js';

export { miniaturaNavio };

const G = Math.PI / 180, MAX_PIXELS = 5.4e6;
const DURACAO = { chegar: 1500, passa: 1500, volta: 1500, inspeciona: 1500, compra: 1600, apreende: 1600, multa: 1700 };
const LANCHA = { tipo: 'rebocador', bandeira: 'ves', visual: { cor: 3 }, calado: 2, escala: 0.46 };
const REBOCADOR = { tipo: 'rebocador', bandeira: 'ves', visual: { cor: 0 }, calado: 2, escala: 0.8 };

export function criarCena(canvas, { reduzirMovimento = false } = {}) {
  const tela = canvas?.getContext?.('2d', { alpha: false });
  if (!tela) return cenaMuda();

  let W = 0, H = 0, dpr = 1, q = null, reduz = !!reduzirMovimento, vivo = true, ligado = false, quadroPedido = 0;
  let margens = {}, tipoModo = 'jogo', idFinal = null, tempo = 40, ultimo = 0, sujo = true;
  const estado = { hora: 0.1, noite: false, clima: 'limpo', ato: 1, tensao: 15, povo: 60, obras: [], relacoes: null };
  let fila = [], tema = null, mundo = null, assinatura = '', comp = null, dadosFinal = null;
  let camadas = null, novas = null, etapas = [], pad = 14;
  let fundo = null, fundoVelho = null, torresVelhas = null, mescla = 1, chaveFundo = '';
  let foto = null, fotoAlfa = 0;
  let nuvens = [], riscos = [], trilha = null, luzesCais = [];
  let navio = null, indo = null, atracado = null, lancha = null, rebocador = null, barcoTitulo = null;
  let animacao = null, aberta = 0, alvoAberta = 0, treme = 0, respingo = 9, lampejo = 0;
  let tetoDpr = 2, lentos = 0, contados = 0, olhar = 0, alvoOlhar = 0, desligar = [];

  // ---------- mundo e tema ----------
  function lerMundo() {
    const c = comp?.cenario ?? {}, titulo = tipoModo === 'titulo', noturna = tipoModo === 'noite';
    const m = titulo ? { hora: 0.93, noite: false, clima: 'limpo', ato: 1, tensao: 0, povo: 60, obras: [] } : { ...estado, ...(noturna ? { noite: true } : null), ...c };
    m.obras = new Set(tipoModo === 'final' || !titulo ? estado.obras : []); if (tipoModo === 'final') { m.clima = c.clima ?? 'limpo'; m.ato = c.ato ?? 1; m.noite = !!c.noite; }
    return m;
  }
  function assinar(m) {
    return [W, H, dpr, JSON.stringify(margens), tipoModo, idFinal, Math.round(m.hora * 40), m.noite, m.clima, m.ato >= 3, Math.round(m.tensao / 8), Math.round(m.povo / 8), [...m.obras].sort().join(), JSON.stringify(tipoModo === 'jogo' ? fila : 0)].join('|');
  }

  function novaCamada(x, y, w, h) {
    x = Math.floor(x * dpr) / dpr; y = Math.floor(y * dpr) / dpr;
    const c = novaTela(Math.max(1, w * dpr), Math.max(1, h * dpr)), ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, -x * dpr, -y * dpr);
    return { c, ctx, x, y, w: c.width / dpr, h: c.height / dpr };
  }

  function prepararEtapas(m) {
    const t = criarTema({ hora: m.hora, noite: m.noite, clima: m.clima, ato: m.ato, chave: m.chave, tinta: m.tinta });
    if (tipoModo === 'titulo') { t.sol = { ...t.sol, x: 0.5, alt: 0.12 }; t.janelas = 0.5; }
    if (m.apagada) t.janelas = 0;
    const n = { tema: t, mundo: m }, Q = q;
    return { n, passos: [
      () => { const c = novaCamada(-pad, 0, W + 2 * pad, Q.yh + 2); pintarCeuNo(c.ctx, Q, t); granular(c.ctx, c.c.width, c.c.height, 0.028); n.ceu = c; },
      () => { const c = novaCamada(-pad, Q.yh * 0.25, W + 2 * pad, Q.yh * 0.75 + (Q.yn - Q.yh) * 0.5); pintarCostas(c.ctx, Q, t); if (tipoModo !== 'titulo') pintarFrota(c.ctx, Q, t, m); if (tipoModo === 'jogo') pintarFila(c.ctx, Q, t, fila); n.costas = c; },
      () => { const c = novaCamada(-pad, 0, Q.xCidade + 30 * Q.sCidade + pad, Q.yCidade + 2); pintarCidade(c.ctx, Q, t, m); rebocadoresNoCais(c.ctx, Q, t, m); granular(c.ctx, c.c.width, c.c.height, 0.028); n.cidade = c; },
      () => { const x = Q.xPenhasco - 24 * Q.sPenhasco, c = novaCamada(x, 0, W - x + pad, Q.yPenhasco + 2); pintarPenhasco(c.ctx, Q, t, m); granular(c.ctx, c.c.width, c.c.height, 0.028); n.penhasco = c; },
      () => { const c = novaCamada(-pad, Q.yh, W + 2 * pad, H - Q.yh); pintarMar(c.ctx, Q, t); espelhar(c.ctx, n.cidade, Q.yCidade, Q.sCidade); espelhar(c.ctx, n.penhasco, Q.yPenhasco, Q.sPenhasco); granular(c.ctx, c.c.width, c.c.height, 0.026); n.mar = c; },
      () => { const l = lugarDasTorres(Q), c = novaCamada(-pad, l.y - 54 * l.s, W + 2 * pad, H - l.y + 54 * l.s); pintarTorres(c.ctx, Q, t, m); granular(c.ctx, c.c.width, c.c.height, 0.028); n.torres = c; },
      () => { n.extra = null; n.dados = comp?.preparar?.(Q) ?? null; if (comp?.fixo) { const c = novaCamada(-pad, 0, W + 2 * pad, H); comp.fixo(c.ctx, Q, t, n.dados, velaColorida(Q, t)); n.extra = c; } },
    ] };
  }
  const pintarCeuNo = (ctx, Q, t) => { ctx.save(); ctx.translate(-pad, 0); const L = { ...Q, W: W + 2 * pad, F: { ...Q.F, x: Q.F.x + pad } }; pintarCeu(ctx, L, t); pintarEstrelas(ctx, L, t); pintarSol(ctx, L, t); pintarLua(ctx, L, t); ctx.restore(); };
  const velaColorida = (Q, t) => (ctx, x, f, cor, giro) => { const v = new NavioVivo({ tipo: 'veleiro', bandeira: 'sem', calado: 2 }, { vela: cor, vela2: mistura(cor, '#fff3e2', 0.55) }); v.por(x, f, giro); v.desenhar(ctx, Q, t, 3, { dpr, reduz: true, parado: true }); };

  function rebocadoresNoCais(ctx, Q, t, m) {
    const n = m.obras.has('rebocador') ? 2 : 1; for (let i = 0; i < n; i++) pintarAoLonge(ctx, Q, t, 'rebocador', 'ves', Q.xCidade - (24 + i * 34) * Q.sCidade, 0.424, Math.PI, 0.04, false);
  }

  // Reflexo da terra no mar: a própria imagem, virada, em faixas cada vez mais ralas.
  function espelhar(ctx, cam, y0, s) {
    const alt = Math.min(cam.h - 1, 150 * s), r = 0.36, passo = Math.max(2, 1.5 * s), n = Math.floor((alt * r) / passo);
    for (let i = 0; i < n; i++) { const u = i / n, sy = y0 - cam.y - (i + 1) * (passo / r); if (sy < 0) break; ctx.save(); ctx.globalAlpha = 0.42 * (1 - u) * (i % 3 === 2 ? 0.45 : 1); ctx.translate(cam.x + (fixo(i + 5) - 0.5) * s * (1 + 7 * u), y0 + (i + 1) * passo); ctx.scale(1, -1); ctx.drawImage(cam.c, 0, sy * dpr, cam.c.width, (passo / r) * dpr, 0, 0, cam.w, passo * 0.86); ctx.restore(); }
  }

  function adotar(n, suavemente) {
    if (suavemente && camadas && fundo) { fundoVelho = copiar(fundo, fundoVelho); torresVelhas = camadas.torres; mescla = 0; } else { mescla = 1; torresVelhas = null; }
    camadas = n; tema = n.tema; mundo = n.mundo; dadosFinal = n.dados; chaveFundo = ''; sujo = true;
    semear(); alvoAberta = numero(mundo.aberta, animacao?.abre ? alvoAberta : 0); if (!animacao && mescla === 1) aberta = Math.min(1, alvoAberta);
  }
  function semear() {
    nuvens = semearNuvens(q, tema); riscos = semearRiscos(q, Math.round(limitar(W * H / 5200, 70, 150)));
    const a = lugarDoAstro(q, tema.sol ?? tema.lua), baixo = tema.sol ? 1 - limitar(tema.sol.alt / 0.7) : 0.55;
    trilha = a && tema.astroForca > 0.3 ? { l: semearTrilha(q, a.x, entre(0.55, 1, baixo)), cor: mistura((tema.sol ?? tema.lua).halo, tema.mar, tema.sol ? 0.1 : 0.2), alfa: entre(0.34, 0.85, baixo) * tema.astroForca } : null;
    luzesCais = [];
    if (tema.janelas > 0.18) for (const d of [7.5, 26, 40, 56, 71, 84, 98, 112]) { const x = q.xCidade - d * q.sCidade; if (x > -5) for (let i = 0; i < 8; i++) luzesCais.push({ x: x + (fixo(d * 3 + i) - 0.5) * 2 * q.sCidade, y: q.yCidade + (1.5 + i * 3 + fixo(i + d)) * q.sCidade, w: (3.6 + 2 * fixo(d + i * 7)) * q.sCidade * (1 - i * 0.05), h: 0.95 * q.sCidade, fase: d + i, vel: 1.2 + fixo(i + d * 5) }); }
  }
  const copiar = (de, para) => { if (!para || para.width !== de.width || para.height !== de.height) para = novaTela(de.width, de.height); para.getContext('2d').drawImage(de, 0, 0); return para; };

  function refazerJa() { if (!q) return; const m = lerMundo(); assinatura = assinar(m); const e = prepararEtapas(m); e.passos.forEach((f) => f()); etapas = []; novas = null; adotar(e.n, false); }
  function pedir(suavemente = true) {
    if (!q) return; const m = lerMundo(), a = assinar(m); sujo = true; if (a === assinatura) return; assinatura = a;
    if (!camadas || !suavemente || !ligado) { refazerJa(); return; }
    const e = prepararEtapas(m); novas = e.n; etapas = e.passos;
  }

  function fotografar() { if (!q || !ligado || !camadas) return; foto = copiar(canvas, foto); fotoAlfa = 1; }

  // ---------- composição ----------
  const desvio = (s) => Math.round(-olhar * s * dpr) / dpr;
  function comporFundo() {
    const passoNuvem = reduz ? 0 : Math.floor(tempo * 2.5), dc = desvio(q.sCidade), dp = desvio(q.sPenhasco), dl = desvio(q.s0 * 0.1), ch = `${passoNuvem}|${dc}|${dp}|${dl}`;
    if (ch === chaveFundo) return; chaveFundo = ch;
    if (!fundo || fundo.width !== canvas.width || fundo.height !== canvas.height) fundo = novaTela(canvas.width, canvas.height);
    const x = fundo.getContext('2d', { alpha: false }), por = (c, d) => x.drawImage(c.c, c.x + d, c.y, c.w, c.h); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    por(camadas.ceu, 0); pintarNuvens(x, q, tema, nuvens, reduz ? 0 : passoNuvem / 2.5); por(camadas.mar, 0); por(camadas.costas, dl); por(camadas.cidade, dc); por(camadas.penhasco, dp); if (camadas.extra) por(camadas.extra, 0);
  }

  function pintar() {
    const x = tela; x.setTransform(dpr, 0, 0, dpr, 0, 0); comporFundo();
    if (mescla < 1 && fundoVelho) { x.drawImage(fundoVelho, 0, 0, W, H); x.globalAlpha = suave(mescla); x.drawImage(fundo, 0, 0, W, H); x.globalAlpha = 1; } else x.drawImage(fundo, 0, 0, W, H);
    const t = tema, tq = reduz ? 40 : tempo, dn = desvio(q.s0), agito = t.clima === 'tempestade' ? 1.9 : mundo.parada ? 0.35 : 1;
    if (!reduz) pintarClaroes(x, q, t, mundo, tempo);
    if (t.clima === 'tempestade' && !reduz) pintarRelampago(x, q, t, tempo);
    if (mundo.obras.has('radar')) girarRadar(x, tq);
    pintarRiscos(x, q, t, riscos, tq, agito);
    if (trilha) pintarTrilha(x, trilha.l, trilha.cor, trilha.alfa, tq);
    if (luzesCais.length) pintarTrilha(x, luzesCais, '#ffcf78', 0.62 * limitar(t.janelas * 1.4) * (mundo.povo < 10 ? 0.4 : 1), tq);
    if (t.clima === 'tempestade' || t.clima === 'chuva') vagas(x, t, tq, t.clima === 'tempestade' ? 1 : 0.4);
    if (t.clima === 'nevoa') pintarNevoa(x, q, t, tq, true);
    if (mundo.obras.has('refeitorio')) vapor(x, t, tq);
    const forcaFarol = t.noturno > 0.4 ? 1 : t.clima === 'nevoa' || t.clima === 'tempestade' ? 0.75 : limitar((t.janelas - 0.3) * 2); if (!mundo.apagada) pintarFacho(x, q, t, reduz ? 2.1 : tempo, forcaFarol);
    if (tipoModo !== 'final' && t.clima !== 'tempestade' && t.noturno < 0.5) gaivotas(x, t, tq, q.xCidade + 16 * q.s0, q.yCidade - 20 * q.s0, 19 * q.s0, 4, q.s0 * 0.55);
    comp?.vivo?.(x, q, t, tq, dadosFinal, reduz);

    if (barcoTitulo && tipoModo === 'titulo') { const volta = W + 170 * q.s0, u = reduz ? W * 0.5 + 75 * q.s0 : (tempo * 7.5 * q.s0 / 3 + W * 0.34) % volta; barcoTitulo.por(W + 85 * q.s0 - u, 0.8, Math.PI + 0.03); barcoTitulo.vel = 0.25; barcoTitulo.desenhar(x, q, t, tq, { dpr, reduz, parado: true }); }
    const op = { dpr, reduz, desvio: dn }, atores = [];
    if (tipoModo === 'jogo') { if (atracado) atores.push([atracado, true]); if (indo) atores.push([indo, true]); if (navio) atores.push([navio, !navio.movendo]); if (rebocador) atores.push([rebocador, false]); if (lancha) atores.push([lancha, !animacao]); }
    atores.sort((a, b) => a[0].fr - b[0].fr);
    let penhascoFeito = false;
    const penhascoNaFrente = () => { if (!penhascoFeito) { x.drawImage(camadas.penhasco.c, camadas.penhasco.x + desvio(q.sPenhasco), camadas.penhasco.y, camadas.penhasco.w, camadas.penhasco.h); penhascoFeito = true; } };
    let atras = false;
    for (const [n, parado] of atores) { if (n.fr < 0.44 && n.movendo) atras = true; else if (atras) { penhascoNaFrente(); atras = false; } if (n.alfa > 0.01) n.desenhar(x, q, t, tq, { ...op, parado }); if (n === navio) efeitosNoNavio(x, t, dn); }
    if (atras) penhascoNaFrente();
    if (navio?.modelo.tipo === 'pesqueiro' && t.noturno < 0.5 && navio.alfa > 0.5 && tipoModo === 'jogo') gaivotas(x, t, tq, navio.xTela + dn + 8 * q.s0 * navio.fr, q.agua(q.zn / navio.fr) - 27 * q.s0 * navio.fr, 22 * q.s0 * navio.fr, 8, q.s0 * navio.fr);
    if (t.clima === 'nevoa') pintarNevoa(x, q, t, tq, false);

    // Primeiro plano
    const df = desvio(q.sCorrente); x.save(); x.translate(df, 0);
    if (mundo.aberta !== 2) { pintarReflexoCorrente(x, q, t, aberta); pintarCorrente(x, q, t, limitar(aberta), reduz ? 0 : treme + 0.09 * Math.sin(tempo * 0.9)); if (respingo < 0.9 && !reduz) respingar(x, t); }
    if (mescla < 1 && torresVelhas) { x.drawImage(torresVelhas.c, torresVelhas.x, torresVelhas.y, torresVelhas.w, torresVelhas.h); x.globalAlpha = suave(mescla); }
    const tr = camadas.torres; x.drawImage(tr.c, tr.x, tr.y, tr.w, tr.h); x.globalAlpha = 1;
    bandeiraDaTorre(x, t, tq);
    x.restore();
    if (tipoModo === 'final' && comp?.frente) comp.frente(x, q, t, tq, dadosFinal, reduz);
    if (t.clima === 'chuva' || t.clima === 'tempestade') { if (!reduz) pintarChuva(x, q, t, tempo, t.clima === 'tempestade'); else pintarChuva(x, q, t, 3, t.clima === 'tempestade'); }
    if (fotoAlfa > 0.01 && foto) { x.globalAlpha = suave(fotoAlfa); x.drawImage(foto, 0, 0, W, H); x.globalAlpha = 1; }
  }

  function bandeiraDaTorre(x, t, tq) {
    const m = mastroDaTorre(q), s = m.s, w = (mundo.grande ? 25 : 10.5) * s, sombra = 0.04 + 0.34 * t.noturno;
    if (mundo.tres) { ['tal', 'bor', 'mer'].forEach((id, i) => tremular(x, id, m.x, m.y + i * 7.4 * s, 12 * s, 6.8 * s, reduz ? 1 : tq + i, 1, sombra)); return; }
    tremular(x, mundo.bandeira ?? 'ves', m.x, m.y + 0.6 * s, w, w * 0.64, reduz ? 1 : tq * 0.86, 1, sombra);
  }
  function girarRadar(x, tq) { const p = topoDoRadar(q), s = q.sPenhasco, c = Math.cos(tq * 1.6), w = 8.5 * s * Math.max(0.1, Math.abs(c)); x.fillStyle = tema.tom('#fff3e2', 0.55 + 0.35 * c, 0.1); x.beginPath(); x.moveTo(p.x - w, p.y - 1 * s); x.quadraticCurveTo(p.x, p.y + (1.4 * c + 0.4) * s, p.x + w, p.y - 1 * s); x.lineTo(p.x + w, p.y - 4.4 * s); x.quadraticCurveTo(p.x, p.y + (1.4 * c - 3) * s, p.x - w, p.y - 4.4 * s); x.fill(); x.fillRect(p.x - 0.5 * s, p.y - 2 * s, s, 3 * s); }
  function vapor(x, t, tq) { const s = q.sCidade, X = q.xCidade - 22.2 * s, Y = q.yCidade - 20.6 * s; x.fillStyle = css(mistura(t.rgb('#fffaf0', 0.8), t.corCeu(0.7), 0.25), 0.62); x.beginPath(); for (let i = 0; i < 6; i++) { const u = (tq * 0.16 + i / 6) % 1, r = s * (0.8 + 3.2 * u) * Math.min(1, (1 - u) * 2.4), px = X + s * (u * 9 + Math.sin(i * 2 + u * 6)), py = Y - s * u * 14; x.moveTo(px + r, py); x.arc(px, py, Math.max(0, r), 0, TAU); } x.fill(); }
  function vagas(x, t, tq, f) {
    for (let j = 0; j < 7; j++) { const e = 0.3 + j * 0.24, y = q.yh + (q.yn - q.yh) * e, s = q.s0 * e, passo = 30 * s, a = 2.7 * s * f, n = Math.ceil(W / passo) + 3, d = (tq * 6.5 * s * (0.8 + 0.1 * j) + j * 37) % passo; if (y > H + a) break;
      x.fillStyle = css(j % 2 ? t.marEscuro : mistura(t.mar, t.marClaro, 0.24), 0.85); x.beginPath(); for (let i = -1; i < n; i++) { const X = i * passo + d, k = 0.6 + 0.6 * fixo(i * 7 + j * 31 - Math.floor((tq * 6.5 * s * (0.8 + 0.1 * j) + j * 37) / passo) * 7); x.moveTo(X - passo * 0.56, y + a * 0.5); x.quadraticCurveTo(X - passo * 0.05, y - a * 0.2 * k, X + passo * 0.12, y - a * k); x.quadraticCurveTo(X + passo * 0.2, y + a * 0.1, X + passo * 0.52, y + a * 0.5); x.quadraticCurveTo(X, y + a * 1.1, X - passo * 0.56, y + a * 0.5); } x.fill();
      x.fillStyle = css(t.espuma, 0.7 * f); x.beginPath(); for (let i = -1; i < n; i++) { const X = i * passo + d, k = 0.6 + 0.6 * fixo(i * 7 + j * 31 - Math.floor((tq * 6.5 * s * (0.8 + 0.1 * j) + j * 37) / passo) * 7); if (k < 0.8) continue; risco(x, X + passo * 0.05, y - a * k * 0.82, 8 * s, 1.1 * s); } x.fill(); }
  }
  function respingar(x, t) {
    const l = lugarDasTorres(q), s = l.s, u = respingo / 0.9, meio = (l.esq + l.dir) / 2, meiaVao = (l.dir - l.esq) / 2 - RAIO * s; x.fillStyle = css(t.espuma, 0.95 * (1 - u)); x.beginPath();
    for (let i = 0; i < 30; i++) { const k = fixo(i) * 2 - 1, X = meio + k * meiaVao * 0.75, v = (9 + 13 * fixo(i + 40)) * s, y = l.y - (v * u * 2.2 - 24 * s * u * u), r = s * (0.5 + 0.9 * fixo(i + 80)) * (1 - u * 0.5); if (y < l.y) { x.moveTo(X + r, y); x.arc(X + (fixo(i + 9) - 0.5) * 9 * s * u, y, r, 0, TAU); } } for (let i = 0; i < 9; i++) risco(x, meio + (i - 4) * meiaVao * 0.19, l.y + fixo(i) * s, s * (7 + 12 * u), s * 1.2 * (1 - u * 0.6)); x.fill();
  }

  function efeitosNoNavio(x, t, dn) {
    if (!navio) return; const a = animacao;
    if (a?.tipo === 'inspeciona' && lancha) { // holofote varrendo o costado
      const u = limitar((a.k - 0.28) / 0.66); if (u > 0 && u < 1) {
        const v = entre(0.1, 0.92, 0.5 - 0.5 * Math.cos(u * Math.PI * 1.55) * 1), p = navio.costado(q, t, limitar(v, 0.08, 0.93), dn), s = q.s0 * navio.fr, y = p.y - 7 * s, ox = lancha.xTela + dn, oy = q.agua(q.zn / lancha.fr) - 7.6 * s * 0.8, f = Math.sin(Math.PI * Math.min(1, u * 1.04)) ** 0.4;
        x.fillStyle = css('#fff1c4', 0.26 * f); x.beginPath(); x.moveTo(ox, oy); x.lineTo(p.x - 9 * s, y - 2 * s); x.lineTo(p.x + 9 * s, y + 2 * s); x.closePath(); x.fill(); x.fillStyle = css('#fff6d8', 0.42 * f); x.beginPath(); x.ellipse(p.x, y, 9.6 * s, 7.2 * s, 0, 0, TAU); x.fill();
      }
    }
    if (a?.tipo === 'multa' && lancha && a.k > 0.22 && a.k < 0.5) { const u = (a.k - 0.22) / 0.28, p = navio.costado(q, t, 0.55, dn), s = q.s0, X = entre(lancha.xTela + dn, p.x, suave(u)), Y = entre(q.agua(q.zn / lancha.fr) - 9 * s, p.y - 15 * s, suave(u)) - Math.sin(Math.PI * u) * 8 * s; x.save(); x.translate(X, Y); x.rotate(Math.sin(u * 9) * 0.3); x.fillStyle = '#fff6e2'; x.fillRect(-2.6 * s, -3.4 * s, 5.2 * s, 6.8 * s); x.fillStyle = '#c22b37'; x.fillRect(-1.8 * s, -2.4 * s, 3.6 * s, 0.9 * s); x.fillRect(-1.8 * s, -0.7 * s, 3.6 * s, 0.5 * s); x.fillRect(-1.8 * s, 0.6 * s, 2.6 * s, 0.5 * s); x.restore(); }
    if (rebocador && a && (a.tipo === 'compra' || a.tipo === 'apreende')) {
      const p = navio.costado(q, t, 0.97, dn), s = q.s0 * navio.fr, rx = rebocador.xTela + dn - 6 * s, ry = q.agua(q.zn / rebocador.fr) - 7 * s; if (a.k > 0.3) { x.strokeStyle = tema.tom('#f4e0bb', 0.7); x.lineWidth = Math.max(1, 0.45 * s); x.beginPath(); x.moveTo(rx, ry); x.quadraticCurveTo((rx + p.x) / 2, (ry + p.y - 8 * s) / 2 + 3 * s, p.x, p.y - 9 * s); x.stroke(); }
      if (a.tipo === 'apreende' && !reduz) { const X = rebocador.xTela + dn, Y = q.agua(q.zn / rebocador.fr) - 21 * s, g = tempo * 7, c = Math.cos(g); x.fillStyle = css('#ff3b3b', 0.2); x.beginPath(); for (const d of [1, -1]) { x.moveTo(X, Y); x.lineTo(X + d * c * 44 * s, Y - 7 * s); x.lineTo(X + d * c * 44 * s, Y + 7 * s); x.closePath(); } x.fill(); x.fillStyle = css('#ff5a4a', 0.35); x.beginPath(); x.arc(X, Y, 4.6 * s, 0, TAU); x.fill(); x.fillStyle = '#ffd0c0'; x.beginPath(); x.arc(X, Y, 1.4 * s, 0, TAU); x.fill(); }
    }
  }

  // ---------- roteiros ----------
  const parar = (n) => { n.por(q.cx, 1, GIRO_PARADO); n.vel = 0; n.movendo = false; n.alfa = 1; };
  const atrasDoPenhasco = () => q.xPenhasco + 46 * q.sPenhasco;
  const ROTEIROS = {
    chegar: { mover(k) { const u = saida(k) * 0.6 + suave(k) * 0.4, f = entre(0.34, 1, u ** 1.25); navio.movendo = true; navio.por(entre(atrasDoPenhasco(), q.cx, saidaSuave(k) * 0.55 + suave(k) * 0.45), f, entre(226 * G, GIRO_PARADO, vaivem(limitar(k * 1.02)))); navio.vel = (1 - k) ** 0.8 * 0.9; navio.alfa = degrau(0, 0.08, k); }, fim() { parar(navio); } },
    passa: { mover(k) { alvoAberta = 1; andar(k, 0); }, fim() { navio = null; alvoAberta = numero(mundo?.aberta, 0); } },
    volta: { mover(k) { navio.movendo = true; const g = entre(196 * G, 64 * G, suave(limitar(k / 0.72))), u = degrau(0.1, 1, k) * 0.7 + entrada(k) * 0.3; navio.por(entre(q.cx, atrasDoPenhasco(), degrau(0.3, 1, k) ** 1.2), entre(1, 0.33, u ** 0.9), g); navio.vel = Math.sin(Math.PI * limitar(k * 1.1)) * 0.75 + 0.1; navio.alfa = 1 - degrau(0.93, 1, k); }, fim() { navio = null; } },
    inspeciona: { comeco() { lancha = novoBarco(LANCHA); }, mover(k) { const s = q.s0, u = saida(limitar(k / 0.34)); lancha.por(entre(q.cx - 95 * s, q.cx - 16 * s, u), entre(0.8, 1.2, u), Math.PI * 2 - 0.12); lancha.vel = 0.8 * (1 - u); lancha.alfa = degrau(0, 0.08, k); }, fim() { lancha.por(q.cx - 16 * q.s0, 1.2, Math.PI * 2 - 0.12); lancha.vel = 0; lancha.alfa = 1; } },
    compra: rebocar(), apreende: rebocar(),
    multa: { comeco() { lancha = novoBarco(LANCHA); }, mover(k) { const s = q.s0, u = saida(limitar(k / 0.22)), v = entrada(limitar((k - 0.45) / 0.4)); lancha.por(entre(q.cx - 90 * s, q.cx - 12 * s, u) - v * 110 * s, entre(0.8, 1.18, u) - 0.3 * v, u < 1 || k < 0.45 ? Math.PI * 2 - 0.12 : Math.PI + 0.1); lancha.vel = k < 0.45 ? 0.8 * (1 - u) : v; lancha.alfa = 1 - degrau(0.8, 0.95, k); if (k > 0.42) { alvoAberta = 1; andar((k - 0.42) / 0.58, 0); } }, fim() { lancha = null; navio = null; alvoAberta = numero(mundo?.aberta, 0); } },
  };
  // Vira a proa para nós, cruza a linha da Corrente e some por baixo da torre.
  function andar(k) { navio.movendo = true; const g = entre(196 * G, 268 * G, suave(limitar((k - 0.06) / 0.62))), e = entrada(limitar((k - 0.12) / 0.88)); navio.por(q.cx - q.F.w * 0.05 * Math.sin(Math.PI * limitar(k * 1.1)), 1 / entre(1, 0.09, e * 0.55 + 0.45 * limitar((k - 0.12) / 0.88) ** 1.9), g); navio.vel = degrau(0.05, 0.5, k); }
  function rebocar() {
    return { comeco() { rebocador = novoBarco(REBOCADOR); }, mover(k) {
      const s = q.s0, u = saida(limitar(k / 0.3)), v = degrau(0.3, 1, k), f = entre(1, 0.5, v), x = entre(q.cx, q.xCidade * 0.52, v); navio.movendo = v > 0; navio.por(x, f, entre(196 * G, 181 * G, v)); navio.vel = v > 0 ? 0.35 * Math.sin(Math.PI * v) : 0;
      rebocador.por(entre(-30 * s, x - navio.modelo.g.L * navio.escala * 0.27 * s * f, u), f * 1.13, Math.PI + 0.1); rebocador.vel = 0.5; rebocador.alfa = 1 - degrau(0.93, 1, k);
    }, fim() { navio.por(q.xCidade * 0.52, 0.5, 181 * G); navio.vel = 0; navio.movendo = false; atracado = navio; atracado.some = 3.2; navio = null; rebocador = null; } };
  }
  const novoBarco = (v) => new NavioVivo(v);

  function animarRoteiro(tipo) {
    concluir(); const r = ROTEIROS[tipo];
    return new Promise((resolver) => {
      animacao = { tipo, r, k: 0, dur: reduz ? 80 : DURACAO[tipo], resolver, prazo: 0, abre: tipo === 'passa' || tipo === 'multa' }; r.comeco?.();
      if (!q || !ligado || document.hidden || !camadas) { concluir(); return; }
      if (reduz) { concluir(); return; }
      animacao.prazo = setTimeout(concluir, DURACAO[tipo] + 2600); // garante o fim mesmo se o navegador congelar os quadros
      r.mover(0);
    });
  }
  function concluir() {
    const a = animacao; if (!a) return; clearTimeout(a.prazo);
    try { if (q) a.r.fim(); } catch { navio = null; } animacao = null; sujo = true; a.resolver();
  }

  // ---------- laço ----------
  function avancar(dt) {
    tempo += dt; if (mescla < 1) { mescla = Math.min(1, mescla + dt / (reduz ? 0.08 : 1.1)); if (mescla >= 1) torresVelhas = null; }
    if (fotoAlfa > 0) fotoAlfa = Math.max(0, fotoAlfa - dt / (reduz ? 0.08 : 0.6));
    if (animacao) { animacao.k = Math.min(1, animacao.k + (dt * 1000) / animacao.dur); if (animacao.k >= 1) concluir(); else animacao.r.mover(animacao.k); }
    const alvo = Math.min(1, alvoAberta), antes = aberta, v = alvo > aberta ? 2.9 : 1.5; aberta += limitar(alvo - aberta, -v * dt, v * dt); if (antes < 0.16 && aberta >= 0.16 && !reduz) respingo = 0; respingo += dt;
    if (antes > 0.001 && aberta <= 0.001) lampejo = 1; lampejo = Math.max(0, lampejo - dt * 1.4); treme = Math.sin(tempo * 19) * 0.55 * lampejo * lampejo;
    if (reduz) { aberta = alvo; treme = 0; }
    if (lancha && !animacao) { if (!navio) lancha = null; }
    if (atracado) { atracado.some -= dt; atracado.alfa = limitar(atracado.some / 0.5); if (atracado.some <= 0) atracado = null; }
    if (indo) { indo.alfa -= dt / 0.4; if (indo.alfa <= 0) indo = null; }
    const deriva = reduz ? 0 : Math.sin(tempo * 0.16) * 0.8; olhar += ((reduz ? 0 : alvoOlhar) + deriva - olhar) * Math.min(1, dt * 2.4);
    if (etapas.length) { etapas.shift()(); if (!etapas.length) { const n = novas; novas = null; adotar(n, true); } }
  }
  function laco(agora) {
    if (!ligado) return; quadroPedido = requestAnimationFrame(laco); const dt = limitar((agora - ultimo) / 1000, 0, 0.1); ultimo = agora; if (!q || !camadas) return;
    const parado = reduz && !animacao && mescla >= 1 && fotoAlfa <= 0 && !etapas.length && !sujo && !atracado && Math.abs(alvoAberta - aberta) < 0.01;
    if (parado) return; sujo = false; avancar(dt); pintar(); vigiar(dt);
  }
  // Aparelho que não acompanha: menos pixels, mesma pintura. No máximo dois degraus.
  function vigiar(dt) {
    if (animacao || etapas.length || mescla < 1) return; contados++; if (dt > 0.04) lentos++; // 30 por segundo é economia de bateria, não lentidão
    if (contados < 120) return;
    const mal = lentos > 70; contados = lentos = 0; if (mal && dpr > 1.2) { tetoDpr = Math.max(1.2, dpr * 0.78); cena.redimensionar(); }
  }
  const religar = () => { if (ligado && !document.hidden) { cancelAnimationFrame(quadroPedido); ultimo = performance.now(); quadroPedido = requestAnimationFrame(laco); } };
  const aoSumir = () => { if (document.hidden) { concluir(); cancelAnimationFrame(quadroPedido); } else religar(); };
  const aoMover = (ev) => { if (ev.pointerType === 'mouse' && W) alvoOlhar = (ev.clientX / Math.max(1, innerWidth) - 0.5) * 3; };
  document.addEventListener('visibilitychange', aoSumir); addEventListener('pointermove', aoMover, { passive: true });
  desligar = [() => document.removeEventListener('visibilitychange', aoSumir), () => removeEventListener('pointermove', aoMover)];

  function medir() {
    const w = canvas.clientWidth || 0, h = canvas.clientHeight || 0; if (w < 8 || h < 8) { q = null; return false; }
    let d = Math.min(tetoDpr, globalThis.devicePixelRatio || 1); d = Math.min(d, Math.sqrt(MAX_PIXELS / (w * h))); d = Math.max(0.5, d);
    W = w; H = h; dpr = d; const cw = Math.round(w * d), ch = Math.round(h * d); if (canvas.width !== cw) canvas.width = cw; if (canvas.height !== ch) canvas.height = ch;
    enquadrarJa(); return true;
  }
  function enquadrarJa() { q = montarQuadro(W, H, margens, tipoModo); pad = Math.ceil(2.6 * q.sCorrente) + 4; if (navio && !animacao) parar(navio); if (lancha && !animacao) ROTEIROS.inspeciona.fim(); if (atracado) atracado.por(q.xCidade * 0.52, 0.5, 181 * G); if (tipoModo === 'titulo') barcoTitulo ??= new NavioVivo({ tipo: 'fantasma', bandeira: 'ves', calado: 3, visual: { chamineTorta: true } }); }

  medir();

  const cena = {
    definir(d = {}) {
      if (!vivo || !d) return; for (const k of ['hora', 'ato', 'tensao', 'povo']) if (k in d) estado[k] = numero(d[k], estado[k]);
      if ('noite' in d) estado.noite = !!d.noite; if ('clima' in d) estado.clima = d.clima || 'limpo'; if (Array.isArray(d.obras)) estado.obras = d.obras.slice(); if ('relacoes' in d) estado.relacoes = d.relacoes;
      if ('reduzirMovimento' in d) { reduz = !!d.reduzirMovimento; sujo = true; } pedir();
    },
    fila(l) { if (!vivo) return; fila = (Array.isArray(l) ? l : []).filter(Boolean).map((n) => ({ bandeira: n.bandeira, tipo: n.tipo })); pedir(); },
    chegar(v) {
      if (!vivo) return Promise.resolve(); concluir(); if (navio) { indo = navio; indo.movendo = false; } if (atracado) atracado.some = Math.min(atracado.some, 0.5); lancha = null; navio = new NavioVivo(v ?? {}); alvoAberta = 0; if (q) parar(navio); return animarRoteiro('chegar');
    },
    animar(tipo) { if (!vivo || !navio || !ROTEIROS[tipo] || tipo === 'chegar') { concluir(); return Promise.resolve(); } concluir(); if (!navio) return Promise.resolve(); if (tipo !== 'inspeciona' || lancha) lancha = null; return animarRoteiro(tipo); },
    pular() { concluir(); },
    modo(m, { final = null } = {}) {
      if (!vivo) return; const novo = ['jogo', 'titulo', 'noite', 'final'].includes(m) ? m : 'jogo'; if (novo === tipoModo && (novo !== 'final' || final === idFinal)) return;
      concluir(); fotografar(); tipoModo = novo; idFinal = novo === 'final' ? final : null; comp = novo === 'final' ? COMPOSICOES[final] ?? COMPOSICOES.neutralidade : null; if (novo !== 'jogo') { navio = null; lancha = null; atracado = null; indo = null; }
      if (medirSeFaltar()) { enquadrarJa(); refazerJa(); }
    },
    enquadrar(m = {}) {
      if (!vivo) return; const l = { topo: Math.round(numero(m?.topo)), direita: Math.round(numero(m?.direita)), baixo: Math.round(numero(m?.baixo)), esquerda: Math.round(numero(m?.esquerda)) };
      if (JSON.stringify(l) === JSON.stringify(margens)) return; margens = l; if (medirSeFaltar()) { const tinha = !!camadas; if (tinha && !animacao) fotografar(); enquadrarJa(); refazerJa(); }
    },
    iniciar() { if (!vivo || ligado) return; ligado = true; if (medirSeFaltar() && !camadas) refazerJa(); sujo = true; religar(); },
    parar() { concluir(); ligado = false; cancelAnimationFrame(quadroPedido); },
    redimensionar() { if (!vivo) return; const w = W, h = H, d = dpr; if (!medir()) return; if (w !== W || h !== H || d !== dpr || !camadas) { fotoAlfa = 0; mescla = 1; refazerJa(); if (ligado) pintar(); } },
    destruir() { if (!vivo) return; cena.parar(); vivo = false; desligar.forEach((f) => f()); camadas = novas = fundo = fundoVelho = torresVelhas = foto = navio = lancha = rebocador = barcoTitulo = null; etapas = []; },
    // Só para a bancada de testes: avança o relógio e pinta sem esperar o laço.
    _quadro(dt = 0) { if (!q) return; if (!camadas) refazerJa(); while (etapas.length) avancar(0); avancar(dt); pintar(); },
    _aguas: () => (navio && q ? { x: navio.xTela, y: q.yn, q } : null),
  };
  const medirSeFaltar = () => (q ? true : medir());
  return cena;
}

function cenaMuda() {
  const nada = () => {}, pronto = () => Promise.resolve();
  return { definir: nada, fila: nada, chegar: pronto, animar: pronto, pular: nada, modo: nada, enquadrar: nada, iniciar: nada, parar: nada, redimensionar: nada, destruir: nada };
}
