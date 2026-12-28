'use strict';
// Confere a arte contra o contrato (SPEC.md seção 2 e 3): node game/tools/art/check.js
// Sai com código 1 se encontrar qualquer erro.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const PNG = require('./png');
const PAL = require('./palette');

const GAME = path.resolve(__dirname, '..', '..');
const errors = [];
const warns = [];
const err = (m) => errors.push(m);

// ---------- requisitos (copiados do SPEC, independentes do build) ----------
const TILE_NAMES = ['grass', 'grass_flowers', 'forest_floor', 'path', 'sand', 'tree', 'bush', 'rock', 'fence', 'water',
  'bridge', 'house_wall', 'roof', 'house_window', 'house_door', 'shallow_water', 'wood_floor', 'wood_wall', 'shelf',
  'cave_floor', 'cave_wall', 'ruin_floor', 'ruin_wall', 'tower_floor', 'tower_wall', 'stairs', 'void', 'carpet',
  'mushrooms', 'grave', 'lava_crack', 'cliff'];
const ANIMATED_TILES = ['water', 'shallow_water', 'lava_crack'];
// [nome, w, h, { anim: nº de quadros (número exato ou [mín, máx]) }]
const NPC = { idle_down: 2, idle_up: 1, idle_right: 1, walk_down: [2, 4], walk_up: [2, 4], walk_right: [2, 4] };
const REQ = [
  ['hero', 16, 16, { idle_down: 1, idle_up: 1, idle_right: 1, walk_down: 4, walk_up: 4, walk_right: 4, attack_down: 3, attack_up: 3, attack_right: 3, hurt: 1, item_get: 1 }],
  ['pipo', 8, 8, { idle: 4 }],
  ...['tereza', 'bento', 'mira', 'juca', 'nino', 'vesper_human', 'villager_a', 'villager_b'].map((n) => [n, 16, 16, NPC]),
  ['slime', 16, 16, { idle: 2, hop: 4 }],
  ['bat', 16, 16, { fly: 4 }],
  ['crab', 16, 16, { walk: 4 }],
  ['scarab', 16, 16, { walk: 2, charge: 2 }],
  ['wisp', 16, 16, { float: 4, shoot: 2 }],
  ['shade', 16, 16, { walk_down: 4, walk_up: 4, walk_right: 4, idle_down: 1 }],
  ['vesper_boss', 48, 48, { idle: 4, cast: 4, hurt: 2, teleport: 6, shielded: 4, death: 8 }],
  ['chest', 16, 16, { closed: 1, open: 1 }],
  ['block', 16, 16, { idle: 1 }],
  ['plate', 16, 16, { up: 1, down: 1 }],
  ['brazier', 16, 16, { unlit: 1, lit: 4 }],
  ['bramble', 16, 16, { idle: 1, burn: 4 }],
  ['door', 16, 16, { locked: 1 }],
  ['gate', 16, 16, { closed: 1 }],
  ['seal', 16, 16, { closed: 1, open: 4 }],
  ['save_crystal', 16, 16, { idle: 4 }],
  ['heart_container', 16, 16, { idle: 2 }],
  ['ember_green', 16, 16, { idle: 4 }],
  ['ember_blue', 16, 16, { idle: 4 }],
  ['ember_gold', 16, 16, { idle: 4 }],
  ['key', 16, 16, { idle: 1 }],
  ['potion', 16, 16, { idle: 1 }],
  ['sign', 16, 16, { idle: 1 }],
  ['orb', 16, 16, { off: 1, on: 2 }],
  ['lighthouse_lens', 32, 32, { idle: 4 }],
  ['shadow_orb', 8, 8, { idle: 2 }],
  ['light_bolt', 8, 8, { idle: 2 }],
  ['slash', 16, 16, { slash_down: 3, slash_up: 3, slash_right: 3 }],
  ['poof', 16, 16, { idle: 5 }],
  ['spark', 8, 8, { idle: 3 }],
  ['beam', 16, 16, { warn: 2, fire: 3 }],
  ['ui', 8, 8, Object.fromEntries(['heart_full', 'heart_half', 'heart_empty', 'key', 'ember_green', 'ember_blue', 'ember_gold', 'potion', 'lantern', 'sword'].map((k) => [k, 1]))],
  ['portraits', 32, 32, Object.fromEntries(['hero', 'pipo', 'tereza', 'bento', 'mira', 'juca', 'nino', 'vesper', 'villager'].map((k) => [k, 1]))],
];
let REQUIRED_GLYPHS = '';
for (let c = 32; c <= 126; c++) REQUIRED_GLYPHS += String.fromCharCode(c);
REQUIRED_GLYPHS += 'ÁÀÂÃÉÊÍÓÔÕÚÇáàâãéêíóôõúç…—♥';

// ---------- carrega art.js como o navegador faria ----------
const artFile = path.join(GAME, 'js', 'art.js');
if (!fs.existsSync(artFile)) { console.error('FALTA game/js/art.js'); process.exit(1); }
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(artFile, 'utf8'), ctx, { filename: 'art.js' });
const ART = ctx.window.ART;
if (!ART) { console.error('art.js não define window.ART'); process.exit(1); }

const pngCache = {};
function loadPNG(src) {
  if (pngCache[src] !== undefined) return pngCache[src];
  const f = path.join(GAME, src);
  if (!fs.existsSync(f)) { err('PNG não existe: ' + src); return (pngCache[src] = null); }
  try { return (pngCache[src] = PNG.decode(fs.readFileSync(f))); } catch (e) { err('PNG inválido ' + src + ': ' + e.message); return (pngCache[src] = null); }
}
function frameStats(img, w, h, cols, i) {
  const fx = (i % cols) * w, fy = Math.floor(i / cols) * h;
  let opaque = 0, partial = 0;
  for (let y = fy; y < fy + h; y++) for (let x = fx; x < fx + w; x++) {
    const a = img.rgba[(y * img.w + x) * 4 + 3];
    if (a === 255) opaque++; else if (a !== 0) partial++;
  }
  return { opaque, partial };
}
const palSet = new Set(PAL.RGB.map((c) => c.join(',')));
function checkPalette(img, src) {
  let bad = 0;
  for (let p = 0; p < img.w * img.h; p++) {
    if (img.rgba[p * 4 + 3] === 0) continue;
    const k = img.rgba[p * 4] + ',' + img.rgba[p * 4 + 1] + ',' + img.rgba[p * 4 + 2];
    if (!palSet.has(k)) bad++;
  }
  if (bad) err(src + ': ' + bad + ' pixels fora da paleta');
}
const isInt = (v) => Number.isInteger(v) && v >= 0;

// ---------- paleta ----------
if (PAL.NAMES.length < 32 || PAL.NAMES.length > 40) err('paleta deve ter 32–40 cores (tem ' + PAL.NAMES.length + ')');

// ---------- tiles ----------
const TL = ART.tiles;
if (!TL) err('ART.tiles ausente');
else {
  if (TL.size !== 16) err('tiles.size deve ser 16');
  const img = loadPNG(TL.src);
  if (img) {
    if (img.w !== TL.cols * 16) err(`tiles.png: largura ${img.w} != cols(${TL.cols})*16`);
    if (img.h % 16) err('tiles.png: altura não é múltipla de 16');
    checkPalette(img, TL.src);
    const cap = (img.w / 16) * Math.floor(img.h / 16);
    for (const name of TILE_NAMES) {
      const d = TL.defs[name];
      if (d === undefined) { err('tile ausente: ' + name); continue; }
      const anim = !Array.isArray(d);
      if (ANIMATED_TILES.includes(name) !== anim) err(`tile ${name}: ${anim ? 'não deveria' : 'deveria'} ser animado`);
      const list = anim ? d.anim : d;
      if (!Array.isArray(list) || !list.length) { err('tile ' + name + ' sem quadros'); continue; }
      if (anim && !(d.fps > 0)) err('tile ' + name + ' sem fps');
      if (anim && list.length < 2) err('tile animado ' + name + ' com menos de 2 quadros');
      for (const i of list) {
        if (!isInt(i) || i >= cap) { err(`tile ${name}: índice ${i} fora da folha (${cap})`); continue; }
        const s = frameStats(img, 16, 16, TL.cols, i);
        if (s.opaque !== 256) err(`tile ${name} [${i}] não é totalmente opaco (${s.opaque}/256)`);
      }
    }
    for (const k of Object.keys(TL.defs)) if (!TILE_NAMES.includes(k)) warns.push('tile extra não usado pela legenda: ' + k);
  }
}

// ---------- sprites ----------
const SP = ART.sprites || {};
for (const [name, w, h, anims] of REQ) {
  const s = SP[name];
  if (!s) { err('sprite ausente: ' + name); continue; }
  if (s.w !== w || s.h !== h) err(`${name}: tamanho ${s.w}x${s.h}, esperado ${w}x${h}`);
  if (!isInt(s.cols) || s.cols < 1) { err(name + ': cols inválido'); continue; }
  const img = loadPNG(s.src);
  if (!img) continue;
  checkPalette(img, s.src);
  if (img.w !== s.cols * s.w) err(`${name}: largura do PNG ${img.w} != cols(${s.cols})*w(${s.w})`);
  if (img.h % s.h) err(`${name}: altura do PNG ${img.h} não é múltipla de h(${s.h})`);
  const cap = Math.floor(img.w / s.w) * Math.floor(img.h / s.h);
  for (const [an, need] of Object.entries(anims)) {
    const a = s.anims && s.anims[an];
    if (!a) { err(`${name}: animação ausente: ${an}`); continue; }
    const n = a.f && a.f.length;
    const ok = Array.isArray(need) ? n >= need[0] && n <= need[1] : n === need;
    if (!ok) err(`${name}.${an}: ${n} quadros, esperado ${Array.isArray(need) ? need.join('–') : need}`);
    if (!(a.fps > 0)) err(`${name}.${an}: fps inválido`);
    for (const i of a.f || []) {
      if (!isInt(i) || i >= cap) { err(`${name}.${an}: índice ${i} fora da folha (${cap} quadros)`); continue; }
      const st = frameStats(img, s.w, s.h, s.cols, i);
      if (st.opaque === 0) err(`${name}.${an}: quadro ${i} vazio`);
      if (st.partial) err(`${name}.${an}: quadro ${i} tem alfa parcial`);
    }
  }
  for (const an of Object.keys(s.anims || {})) if (/_left$/.test(an)) err(`${name}: não desenhe ${an} (o motor espelha *_right)`);
}

// ---------- fonte ----------
const FN = ART.font;
if (!FN) err('ART.font ausente');
else {
  if (FN.cw !== 6 || FN.ch !== 8) err('fonte deve ser 6x8');
  const chars = [...(FN.chars || '')];
  for (const ch of REQUIRED_GLYPHS) if (!chars.includes(ch)) err('glifo ausente na fonte: ' + JSON.stringify(ch));
  if (new Set(chars).size !== chars.length) err('fonte tem glifos repetidos');
  const img = loadPNG(FN.src);
  if (img) {
    if (img.w !== FN.cols * FN.cw) err(`font.png: largura ${img.w} != cols*cw`);
    if (img.h < Math.ceil(chars.length / FN.cols) * FN.ch) err('font.png: altura não comporta todos os glifos');
    let nonWhite = 0;
    for (let p = 0; p < img.w * img.h; p++) {
      const a = img.rgba[p * 4 + 3];
      if (a === 0) continue;
      if (a !== 255 || img.rgba[p * 4] !== 255 || img.rgba[p * 4 + 1] !== 255 || img.rgba[p * 4 + 2] !== 255) nonWhite++;
    }
    if (nonWhite) err('font.png: ' + nonWhite + ' pixels que não são #fff opaco');
    chars.forEach((ch, i) => {
      const st = frameStats(img, FN.cw, FN.ch, FN.cols, i);
      if (ch !== ' ' && st.opaque === 0) err('glifo vazio: ' + JSON.stringify(ch));
      if (ch === ' ' && st.opaque !== 0) err('espaço não está vazio');
      // respiro: última coluna de cada célula vazia
      const fx = (i % FN.cols) * FN.cw + 5, fy = Math.floor(i / FN.cols) * FN.ch;
      for (let y = fy; y < fy + FN.ch; y++) if (img.rgba[(y * img.w + fx) * 4 + 3]) { err('glifo ' + JSON.stringify(ch) + ' invade a coluna de respiro'); break; }
    });
  }
}

// ---------- imagens ----------
for (const k of ['title', 'ending']) {
  const src = ART.images && ART.images[k];
  if (!src) { err('imagem ausente: ' + k); continue; }
  const img = loadPNG(src);
  if (!img) continue;
  if (img.w !== 320 || img.h !== 180) err(`${k}: ${img.w}x${img.h}, esperado 320x180`);
  checkPalette(img, src);
  let op = 0; for (let p = 0; p < img.w * img.h; p++) if (img.rgba[p * 4 + 3] === 255) op++;
  if (op !== img.w * img.h) err(k + ': imagem deveria ser totalmente opaca');
}

// ---------- relatório ----------
const nS = Object.keys(SP).length;
const nA = Object.values(SP).reduce((n, s) => n + Object.keys(s.anims || {}).length, 0);
for (const w of warns) console.log('aviso: ' + w);
if (errors.length) {
  console.log('FALHOU: ' + errors.length + ' erro(s)');
  for (const e of errors) console.log('  - ' + e);
  process.exit(1);
}
console.log(`OK: ${TILE_NAMES.length} tiles, ${nS} sprites (${nA} animações), ${[...ART.font.chars].length} glifos, 2 imagens, paleta de ${PAL.NAMES.length} cores — nenhum erro.`);
