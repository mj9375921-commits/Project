#!/usr/bin/env node
// =====================================================================================
// A Chama de Lumen — validador de dados de história e fases (sem dependências).
// Uso:  node game/tools/validate.js        (sai com código 1 se houver ERRO)
//
// 1. Carrega js/data/story.js e js/data/maps.js num sandbox `vm` (com `window`).
// 2. Confere tudo contra o vocabulário do SPEC (tiles, sprites, anims, músicas, SFX, itens, ops).
// 3. Simula a progressão de verdade: BFS em todos os mapas, warps, conversas com warp (barco),
//    portas x chaves por dungeon, grades por grupo/flag, espinheiros, selo, linha de visão do raio
//    de luz, e um resolvedor de Sokoban real para os grupos de placas. Prova que dá para ir do START
//    até a arena com lanterna, espada e as 3 brasas, e que todo baú/item/porta/grupo é alcançável.
// 4. Minimiza a rota e grava tools/walkthrough.json (detonado para o bot do motor).
// 5. Imprime a estimativa de tempo por área.
// =====================================================================================
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

// ------------------------------------------------------------------ carregar dados
// argumentos opcionais (para testes): node validate.js <story.js> <maps.js>  — não grava o detonado
const ARGS = process.argv.slice(2);
const FILES = ARGS.length === 2 ? ARGS.map((f) => path.resolve(f)) : ['js/data/story.js', 'js/data/maps.js'].map((f) => path.join(ROOT, f));
const WRITE_WALK = ARGS.length !== 2;
const sandbox = { window: {}, console };
vm.createContext(sandbox);
for (const file of FILES) {
  const f = path.relative(ROOT, file);
  try { vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file }); }
  catch (e) { console.error('ERRO FATAL ao carregar ' + f + ': ' + e.message); process.exit(1); }
}
const STORY = sandbox.window.STORY;
const MAPS = sandbox.window.MAPS;
if (!STORY || !MAPS) { console.error('ERRO FATAL: window.STORY ou window.MAPS ausente'); process.exit(1); }

// ------------------------------------------------------------------ vocabulário do SPEC
const TILES = { '.': 0, ',': 0, d: 0, '=': 0, s: 0, T: 1, b: 1, r: 1, F: 1, '~': 1, B: 0, H: 1, R: 1, W: 1, D: 0, w: 0,
  o: 0, O: 1, q: 1, C: 0, c: 1, P: 0, p: 1, K: 0, k: 1, S: 0, x: 1, _: 0, m: 0, g: 1, l: 1, u: 1 };
const isSolidTile = (ch) => TILES[ch] === 1;
const SHOT_PASS = new Set(['w', '~', 'x']);     // o raio de luz passa por cima de água e abismo (engine.js)
const NPC_ANIMS = ['idle_down', 'idle_up', 'idle_right', 'walk_down', 'walk_up', 'walk_right'];
const SPRITES = {
  hero: ['idle_down', 'idle_up', 'idle_right', 'walk_down', 'walk_up', 'walk_right', 'attack_down', 'attack_up', 'attack_right', 'hurt', 'item_get'],
  pipo: ['idle'],
  tereza: NPC_ANIMS, bento: NPC_ANIMS, mira: NPC_ANIMS, juca: NPC_ANIMS, nino: NPC_ANIMS, vesper_human: NPC_ANIMS,
  villager_a: NPC_ANIMS, villager_b: NPC_ANIMS,
  slime: ['idle', 'hop'], bat: ['fly'], crab: ['walk'], scarab: ['walk', 'charge'], wisp: ['float', 'shoot'],
  shade: ['walk_down', 'walk_up', 'walk_right', 'idle_down'],
  vesper_boss: ['idle', 'cast', 'hurt', 'teleport', 'shielded', 'death'],
  chest: ['closed', 'open'], block: ['idle'], plate: ['up', 'down'], brazier: ['unlit', 'lit'], bramble: ['idle', 'burn'],
  door: ['locked'], gate: ['closed'], seal: ['closed', 'open'], save_crystal: ['idle'], heart_container: ['idle'],
  ember_green: ['idle'], ember_blue: ['idle'], ember_gold: ['idle'], key: ['idle'], potion: ['idle'], sign: ['idle'],
  orb: ['off', 'on'], lighthouse_lens: ['idle'], shadow_orb: ['idle'], light_bolt: ['idle'],
  slash: ['slash_down', 'slash_up', 'slash_right'], beam: ['warn', 'fire'],
  ui: ['heart_full', 'heart_half', 'heart_empty', 'key', 'ember_green', 'ember_blue', 'ember_gold', 'potion', 'lantern', 'sword'],
  portraits: ['hero', 'pipo', 'tereza', 'bento', 'mira', 'juca', 'nino', 'vesper', 'villager'],
};
const NPC_SPRITES = new Set(['tereza', 'bento', 'mira', 'juca', 'nino', 'vesper_human', 'villager_a', 'villager_b']);
const MUSIC = new Set(['title', 'village', 'forest', 'cave', 'ruins', 'tower', 'boss', 'sad', 'ending', 'gameover', 'fanfare']);
const SFX = new Set('sword hit hurt enemy_die pickup heart key door chest text menu_move menu_select push plate fire ember boss_roar boss_hit boss_teleport beam_warn beam explosion save error lantern bolt'.split(' '));
const ITEM_IDS = ['lantern', 'sword', 'potion', 'key', 'heart_container', 'ember_green', 'ember_blue', 'ember_gold'];
const ENEMIES = new Set(['slime', 'bat', 'crab', 'scarab', 'wisp', 'shade']);
const OPS = new Set(['say', 'choice', 'move', 'face', 'wait', 'emote', 'sfx', 'music', 'flag', 'give', 'take', 'fade', 'warp', 'shake',
  'flash', 'camera', 'hide', 'show', 'if', 'heal', 'save', 'banner', 'boss_start', 'credits']);
const EMOTES = new Set(['!', '?', '...', '♥']);
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const PATH_DIR = { U: 'up', D: 'down', L: 'left', R: 'right' };
const ENT_TYPES = new Set(['npc', 'sign', 'chest', 'item', 'enemy', 'block', 'plate', 'brazier', 'orb', 'gate', 'door', 'bramble',
  'seal', 'warp', 'trigger', 'save', 'decor', 'boss']);
const SOLID_ENT = new Set(['npc', 'sign', 'chest', 'block', 'brazier', 'orb', 'gate', 'door', 'bramble', 'save', 'seal']);
const ON_TILE_ENT = new Set(['npc', 'sign', 'chest', 'item', 'enemy', 'block', 'plate', 'brazier', 'orb', 'gate', 'door', 'bramble',
  'seal', 'save', 'decor', 'boss']);
const ENGINE_FLAGS = new Set(['boss_defeated']);    // flags que o motor seta sozinho
const FONT = new Set([...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)), ...'ÁÀÂÃÉÊÍÓÔÕÚÇáàâãéêíóôõúç…—♥', '\n']);
const MAX_SAY = 150;
const ONE_WAY_MAPS = new Set(['lighthouse_top']);   // arena: sem volta (decisão registrada em story.js)
const BOSS_MAP = 'lighthouse_top';

// áreas para a estimativa de tempo
const AREAS = [
  ['Prólogo — Vila Orvalho', ['tereza_house', 'village', 'bento_forge']],
  ['Bosque dos Sussurros', ['forest', 'forest_shrine']],
  ['Gruta do Eco', ['cave_1', 'cave_2']],
  ['Ruínas de Solara', ['ruins_outer', 'ruins_temple']],
  ['Farol Antigo', ['lighthouse_1', 'lighthouse_2']],
  ['Chefe — Topo do Farol', ['lighthouse_top']],
];
const AREA_OF = {};
for (const [a, ms] of AREAS) for (const m of ms) AREA_OF[m] = a;

// ------------------------------------------------------------------ utilidades
const SCRIPTS = STORY.SCRIPTS || {};
const CHARS = STORY.CHARACTERS || {};
const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const kxy = (x, y) => x + ',' + y;
function checkText(where, s, max) {
  if (typeof s !== 'string' || !s.length) { err(where + ': texto vazio ou não-string'); return; }
  for (const ch of s) if (!FONT.has(ch)) err(where + ': caractere fora da fonte "' + ch + '" (U+' + ch.codePointAt(0).toString(16) + ')');
  if (max && [...s].length > max) err(where + ': texto com ' + [...s].length + ' caracteres (máx ' + max + '): "' + s.slice(0, 40) + '..."');
}

// ------------------------------------------------------------------ mapas: estrutura
const M = {};       // mapId -> { id, def, w, h, rows, ents, byTile }
const allNpcIds = new Set();
const uniqueIds = {};
let bossCount = 0;
let bossMapId = null;
for (const id of Object.keys(MAPS)) {
  const def = MAPS[id];
  const where = 'mapa ' + id;
  if (!Array.isArray(def.tiles) || !def.tiles.length) { err(where + ': sem tiles'); continue; }
  const w = def.tiles[0].length, h = def.tiles.length;
  def.tiles.forEach((row, y) => {
    if (typeof row !== 'string') { err(where + ' linha ' + y + ': não é string'); return; }
    if (row.length !== w) err(where + ' linha ' + y + ': comprimento ' + row.length + ' (esperado ' + w + ')');
    for (let x = 0; x < row.length; x++) if (!(row[x] in TILES)) err(where + ' (' + x + ',' + y + '): caractere de tile inválido "' + row[x] + '"');
  });
  if (def.music !== null && !MUSIC.has(def.music)) err(where + ': música inválida ' + def.music);
  if (def.dungeon !== null && def.dungeon !== undefined && typeof def.dungeon !== 'string') err(where + ': dungeon inválido');
  if (def.dark !== undefined && typeof def.dark !== 'boolean') err(where + ': dark deve ser boolean');
  if (typeof def.name !== 'string') err(where + ': sem name'); else checkText(where + ' name', def.name, 40);
  const ents = (def.entities || []).map((d, i) => ({ d, i, map: id }));
  const byTile = new Map();
  const tileAt = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 'x' : def.tiles[y][x]);
  M[id] = { id, def, w, h, ents, byTile, tileAt, dungeon: def.dungeon || 'global' };
  const npcIds = new Set();
  for (const e of ents) {
    const d = e.d; const ew = 'mapa ' + id + ' entidade #' + e.i + ' (' + d.type + (d.id ? ' ' + d.id : '') + ' @' + d.x + ',' + d.y + ')';
    e.where = ew;
    if (!ENT_TYPES.has(d.type)) { err(ew + ': tipo desconhecido'); continue; }
    if (!Number.isInteger(d.x) || !Number.isInteger(d.y)) { err(ew + ': x/y devem ser inteiros'); continue; }
    const ww = d.type === 'warp' || d.type === 'trigger' ? (d.w || 1) : 1;
    const hh = d.type === 'warp' || d.type === 'trigger' ? (d.h || 1) : 1;
    if (d.x < 0 || d.y < 0 || d.x + ww > w || d.y + hh > h) { err(ew + ': fora do mapa'); continue; }
    e.tiles = [];
    for (let yy = d.y; yy < d.y + hh; yy++) for (let xx = d.x; xx < d.x + ww; xx++) {
      e.tiles.push([xx, yy]);
      const k = kxy(xx, yy); if (!byTile.has(k)) byTile.set(k, []); byTile.get(k).push(e);
      if ((ON_TILE_ENT.has(d.type) || d.type === 'warp') && isSolidTile(tileAt(xx, yy)))
        err(ew + ': está sobre tile sólido "' + tileAt(xx, yy) + '"');
    }
    for (const f of ['showIf', 'hideIf']) if (d[f] !== undefined && typeof d[f] !== 'string') err(ew + ': ' + f + ' deve ser string');
    if (['chest', 'item', 'door', 'bramble', 'seal'].includes(d.type)) {
      if (typeof d.id !== 'string' || !d.id) err(ew + ': precisa de id');
      else if (uniqueIds[d.id]) err(ew + ': id "' + d.id + '" repetido (já usado em ' + uniqueIds[d.id] + ')');
      else uniqueIds[d.id] = id;
    }
    switch (d.type) {
      case 'npc':
        if (!d.id) err(ew + ': npc sem id');
        if (npcIds.has(d.id)) err(ew + ': id de npc repetido no mapa');
        npcIds.add(d.id); allNpcIds.add(d.id);
        if (!NPC_SPRITES.has(d.sprite)) err(ew + ': sprite de npc inválido ' + d.sprite);
        if (!(d.dir in DIRS)) err(ew + ': dir inválida');
        if (d.wander) warn(ew + ': wander:true pode bloquear passagens');
        if (!Array.isArray(d.talk)) err(ew + ': talk deve ser array');
        else {
          d.talk.forEach((t, j) => {
            if (!SCRIPTS[t.script]) err(ew + ' talk[' + j + ']: script inexistente ' + t.script);
            for (const f of ['req', 'not']) if (t[f] !== undefined && !Array.isArray(t[f])) err(ew + ' talk[' + j + ']: ' + f + ' deve ser array');
          });
          if (d.talk.length && (d.talk[d.talk.length - 1].req || d.talk[d.talk.length - 1].not))
            err(ew + ': o último item de talk deve ser incondicional (senão o npc pode ficar mudo)');
        }
        if (!CHARS[d.id]) warn(ew + ': id de npc sem entrada em CHARACTERS (nome cairá no padrão do motor)');
        break;
      case 'sign': checkText(ew + ' text', d.text, MAX_SAY); break;
      case 'chest': case 'item':
        if (!ITEM_IDS.includes(d.item)) err(ew + ': item inválido ' + d.item);
        if (d.script && !SCRIPTS[d.script]) err(ew + ': script inexistente ' + d.script);
        break;
      case 'enemy': if (!ENEMIES.has(d.kind)) err(ew + ': kind inválido ' + d.kind); break;
      case 'plate': case 'brazier': case 'orb': if (typeof d.group !== 'string') err(ew + ': precisa de group'); break;
      case 'gate': if (!d.group === !d.flag) err(ew + ': gate precisa de group OU flag'); break;
      case 'seal': if (typeof d.flag !== 'string') err(ew + ': seal precisa de flag'); break;
      case 'warp':
        if (!MAPS[d.to]) err(ew + ': warp para mapa inexistente ' + d.to);
        if (!(d.dir in DIRS)) err(ew + ': warp sem dir válida');
        break;
      case 'trigger':
        if (!SCRIPTS[d.script]) err(ew + ': script inexistente ' + d.script);
        if (d.once !== undefined && typeof d.once !== 'string') err(ew + ': once deve ser string');
        break;
      case 'decor':
        if (!SPRITES[d.sprite]) err(ew + ': sprite inválido ' + d.sprite);
        else if (!SPRITES[d.sprite].includes(d.anim)) err(ew + ': anim inválida ' + d.anim + ' para ' + d.sprite);
        break;
      case 'boss': bossCount++; bossMapId = id; break;
    }
  }
  // duas entidades sólidas no mesmo tile
  for (const [k, list] of byTile) {
    const solids = list.filter((e) => SOLID_ENT.has(e.d.type) || (e.d.type === 'decor' && e.d.solid));
    if (solids.length > 1) err('mapa ' + id + ' (' + k + '): mais de uma entidade sólida no mesmo tile: ' + solids.map((e) => e.d.type).join(', '));
    const warps = list.filter((e) => e.d.type === 'warp');
    if (warps.length && list.some((e) => SOLID_ENT.has(e.d.type) || e.d.type === 'item' || e.d.type === 'block'))
      err('mapa ' + id + ' (' + k + '): warp em cima de entidade sólida/item');
    if (warps.length > 1) err('mapa ' + id + ' (' + k + '): dois warps no mesmo tile');
  }
  for (const en of arr(def.enter)) {
    if (!SCRIPTS[en.script]) err('mapa ' + id + ': enter com script inexistente ' + en.script);
    for (const f of ['req', 'not']) if (en[f] !== undefined && !Array.isArray(en[f])) err('mapa ' + id + ': enter.' + f + ' deve ser array');
  }
}
function warpAt(mid, x, y) { const l = M[mid].byTile.get(kxy(x, y)); return l ? l.find((e) => e.d.type === 'warp') : null; }
function solidEntAt(mid, x, y) { const l = M[mid].byTile.get(kxy(x, y)); return l ? l.find((e) => SOLID_ENT.has(e.d.type) || (e.d.type === 'decor' && e.d.solid)) : null; }
function checkDest(where, mid, x, y) {
  if (!M[mid]) return err(where + ': mapa inexistente ' + mid);
  const m = M[mid];
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= m.w || y >= m.h) return err(where + ': destino fora do mapa ' + mid + ' (' + x + ',' + y + ')');
  if (isSolidTile(m.tileAt(x, y))) err(where + ': destino em tile sólido "' + m.tileAt(x, y) + '" em ' + mid + ' (' + x + ',' + y + ')');
  if (warpAt(mid, x, y)) err(where + ': destino em cima de outro warp em ' + mid + ' (' + x + ',' + y + ')');
  const s = solidEntAt(mid, x, y); if (s) err(where + ': destino em cima de entidade sólida (' + s.d.type + ') em ' + mid + ' (' + x + ',' + y + ')');
}
// warps: destino e volta
const warpPairs = new Set();
for (const m of Object.values(M)) for (const e of m.ents) if (e.d.type === 'warp' && M[e.d.to]) {
  checkDest(e.where, e.d.to, e.d.tx, e.d.ty); warpPairs.add(m.id + '>' + e.d.to);
}
// START
const START = STORY.START || {};
checkDest('STORY.START', START.map, START.x, START.y);
if (!(START.dir in DIRS)) err('STORY.START: dir inválida');
if (START.script && !SCRIPTS[START.script]) err('STORY.START: script inexistente ' + START.script);

// ------------------------------------------------------------------ STORY: estrutura
for (const [k, c] of Object.entries(CHARS)) {
  if (typeof c.name !== 'string') err('CHARACTERS.' + k + ': sem name'); else checkText('CHARACTERS.' + k + '.name', c.name, 20);
  if (c.portrait !== null && !SPRITES.portraits.includes(c.portrait)) err('CHARACTERS.' + k + ': retrato inválido ' + c.portrait);
}
for (const need of ['hero', 'pipo']) if (!CHARS[need]) err('CHARACTERS sem ' + need);
const ITEMS = STORY.ITEMS || {};
for (const id of ITEM_IDS) {
  const it = ITEMS[id];
  if (!it) { err('ITEMS sem ' + id); continue; }
  checkText('ITEMS.' + id + '.name', it.name, 30); checkText('ITEMS.' + id + '.desc', it.desc, 100);
  if (!SPRITES.ui.includes(it.icon)) err('ITEMS.' + id + ': icon inválido ' + it.icon);
}
for (const id of Object.keys(ITEMS)) if (!ITEM_IDS.includes(id)) err('ITEMS.' + id + ': item fora do SPEC');
if (!Array.isArray(STORY.CREDITS) || STORY.CREDITS.length < 10) err('CREDITS ausente ou curto');
else STORY.CREDITS.forEach((l, i) => { if (l !== '') checkText('CREDITS[' + i + ']', l, 50); });
if (!STORY.CREDITS || !STORY.CREDITS.some((l) => /Arte, Música, História e Código: Claude/.test(l))) err('CREDITS sem a linha da equipe');
for (const k of Object.keys(STORY.AREA_NAMES || {})) { if (!MAPS[k]) err('AREA_NAMES.' + k + ': mapa inexistente'); else checkText('AREA_NAMES.' + k, STORY.AREA_NAMES[k], 40); }
if (!SCRIPTS.boss_defeated) err('SCRIPTS.boss_defeated ausente');

// flags setadas / usadas
const flagsSet = new Set(ENGINE_FLAGS);
const flagsUsed = new Map();
const useFlag = (f, where) => { if (!flagsUsed.has(f)) flagsUsed.set(f, where); };
function walkOps(ops, fn, where) {
  if (!Array.isArray(ops)) { err(where + ': lista de ops inválida'); return; }
  ops.forEach((op, i) => {
    fn(op, where + '[' + i + ']');
    if (op && op.op === 'if') { walkOps(op.then || [], fn, where + '[' + i + '].then'); walkOps(op.else || [], fn, where + '[' + i + '].else'); }
  });
}
for (const [sid, ops] of Object.entries(SCRIPTS)) {
  walkOps(ops, (op, w) => {
    if (!op || !OPS.has(op.op)) { err('script ' + w + ': op inválido ' + (op && op.op)); return; }
    const W = 'script ' + sid + ' ' + w + ' (' + op.op + ')';
    const whoOk = (who) => who === null || who === 'hero' || who === 'pipo' || CHARS[who] || allNpcIds.has(who);
    switch (op.op) {
      case 'say': if (!whoOk(op.who)) err(W + ': who inválido ' + op.who); checkText(W, op.text, MAX_SAY); break;
      case 'choice':
        if (!whoOk(op.who)) err(W + ': who inválido ' + op.who); checkText(W, op.text, MAX_SAY);
        if (!Array.isArray(op.options) || op.options.length < 2) err(W + ': choice precisa de 2+ opções');
        else op.options.forEach((o, j) => { checkText(W + ' opção ' + j, o.text, 16); if (!SCRIPTS[o.script]) err(W + ': opção ' + j + ' com script inexistente ' + o.script); });
        break;
      case 'move': if (typeof op.path !== 'string' || !/^[UDLR]+$/.test(op.path)) err(W + ': path inválido'); if (op.who === 'pipo') err(W + ': move não funciona com pipo'); break;
      case 'face': if (!(op.dir in DIRS)) err(W + ': dir inválida'); break;
      case 'wait': if (typeof op.t !== 'number') err(W + ': t numérico'); break;
      case 'emote': if (!EMOTES.has(op.e)) err(W + ': emote inválido ' + op.e); break;
      case 'sfx': if (!SFX.has(op.id)) err(W + ': SFX inválido ' + op.id); break;
      case 'music': if (op.id !== null && !MUSIC.has(op.id)) err(W + ': música inválida ' + op.id); break;
      case 'flag': if (!op.set === !op.clear) err(W + ': use set OU clear'); if (op.set) flagsSet.add(op.set); break;
      case 'give': case 'take': if (!ITEM_IDS.includes(op.item)) err(W + ': item inválido ' + op.item); break;
      case 'fade': if (typeof op.out !== 'boolean') err(W + ': out boolean'); break;
      case 'warp': checkDest(W, op.map, op.x, op.y); if (!(op.dir in DIRS)) err(W + ': dir inválida'); break;
      case 'camera': if (!op.reset && (!Number.isInteger(op.x) || !Number.isInteger(op.y))) err(W + ': camera precisa de x,y ou reset'); break;
      case 'if': if (typeof op.flag !== 'string') err(W + ': if sem flag'); else useFlag(op.flag, W); break;
      case 'banner': checkText(W, op.text, 30); if (op.sub) checkText(W + ' sub', op.sub, 40); break;
    }
  }, sid);
}
for (const m of Object.values(M)) {
  for (const e of m.ents) {
    const d = e.d;
    if (d.showIf) useFlag(d.showIf, e.where); if (d.hideIf) useFlag(d.hideIf, e.where);
    if ((d.type === 'gate' || d.type === 'seal') && d.flag) useFlag(d.flag, e.where);
    if (d.type === 'trigger' && d.once) flagsSet.add(d.once);
    if (d.type === 'npc') for (const t of d.talk || []) for (const f of [...arr(t.req), ...arr(t.not)]) useFlag(f, e.where + ' talk');
  }
  for (const en of arr(m.def.enter)) for (const f of [...arr(en.req), ...arr(en.not)]) useFlag(f, 'mapa ' + m.id + ' enter');
}
for (const [f, w] of flagsUsed) if (!flagsSet.has(f) && !ITEM_IDS.includes(f) && !/^g_/.test(f)) err(w + ': flag "' + f + '" nunca é setada');

// grupos e grades
for (const m of Object.values(M)) {
  const groups = {};
  for (const e of m.ents) if (['plate', 'brazier', 'orb', 'gate', 'block'].includes(e.d.type) && e.d.group) {
    (groups[e.d.group] = groups[e.d.group] || { plate: [], brazier: [], orb: [], gate: [], block: [] })[e.d.type].push(e);
  }
  for (const [g, G] of Object.entries(groups)) {
    const els = G.plate.length + G.brazier.length + G.orb.length;
    if (!els) err('mapa ' + m.id + ': grupo "' + g + '" sem placas/braseiros/orbs');
    if (G.block.length && !G.plate.length) err('mapa ' + m.id + ': pedras do grupo "' + g + '" sem placas');
    if (!G.gate.length && !(m.id === BOSS_MAP && g === 'boss_lights')) warn('mapa ' + m.id + ': grupo "' + g + '" não abre nenhuma grade');
    if (G.plate.length > G.block.length + 1) err('mapa ' + m.id + ': grupo "' + g + '" tem ' + G.plate.length + ' placas e só ' + G.block.length + ' pedras (+ heroína)');
  }
}

// contexto de mapa de cada script (para move/face/emote/hide/show)
const scriptCtx = new Map();   // sid -> Set(mapId)
const addCtx = (sid, mid) => { if (!SCRIPTS[sid]) return; if (!scriptCtx.has(sid)) scriptCtx.set(sid, new Set()); scriptCtx.get(sid).add(mid); };
if (START.script) addCtx(START.script, START.map);
if (bossMapId) addCtx('boss_defeated', bossMapId);
for (const m of Object.values(M)) {
  for (const e of m.ents) {
    const d = e.d;
    if (d.type === 'npc') for (const t of d.talk || []) addCtx(t.script, m.id);
    if ((d.type === 'trigger' || d.type === 'chest' || d.type === 'item') && d.script) addCtx(d.script, m.id);
  }
  for (const en of arr(m.def.enter)) addCtx(en.script, m.id);
}
const usedScripts = new Set();
function checkActors(sid, mapId, npcPos, pipoOk, depth) {
  if (depth > 20) return mapId;
  usedScripts.add(sid);
  let cur = mapId;
  const run = (ops) => {
    for (const op of ops) {
      if (op.op === 'flag' && op.set === 'pipo_joined') pipoOk.v = true;
      if (op.op === 'warp') { cur = op.map; npcPos = initialNpcPos(cur); }
      if (['move', 'face', 'emote', 'hide', 'show'].includes(op.op)) {
        const W = 'script ' + sid + ' (' + op.op + ' ' + op.who + ') no mapa ' + cur;
        if (op.who === 'pipo') { if (!pipoOk.v && sid === START.script) err(W + ': Pipo ainda não entrou (falta flag pipo_joined antes)'); }
        else if (op.who !== 'hero' && !npcPos[op.who]) err(W + ': não existe npc "' + op.who + '" nesse mapa');
        if (op.op === 'move' && npcPos[op.who]) {
          const p = npcPos[op.who];
          for (const c of op.path) {
            const [dx, dy] = DIRS[PATH_DIR[c]]; p.x += dx; p.y += dy;
            const mm = M[cur];
            if (isSolidTile(mm.tileAt(p.x, p.y))) err(W + ': caminho passa por tile sólido em ' + p.x + ',' + p.y);
            const s = solidEntAt(cur, p.x, p.y); if (s && !(s.d.type === 'npc' && s.d.id === op.who)) err(W + ': caminho atravessa ' + s.d.type + ' em ' + p.x + ',' + p.y);
            if (warpAt(cur, p.x, p.y)) err(W + ': caminho pisa num warp em ' + p.x + ',' + p.y);
            if (cur === START.map && p.x === START.x && p.y === START.y) err(W + ': caminho atravessa a heroína no START');
          }
        }
      }
      if (op.op === 'choice') for (const o of op.options || []) if (SCRIPTS[o.script]) cur = checkActors(o.script, cur, npcPos, pipoOk, depth + 1);
      if (op.op === 'if') { run(op.then || []); run(op.else || []); }
    }
  };
  run(SCRIPTS[sid] || []);
  return cur;
}
function initialNpcPos(mid) {
  const o = {}; if (!M[mid]) return o;
  for (const e of M[mid].ents) if (e.d.type === 'npc') o[e.d.id] = { x: e.d.x, y: e.d.y };
  return o;
}
for (const [sid, maps] of scriptCtx) for (const mid of maps) checkActors(sid, mid, initialNpcPos(mid), { v: sid !== START.script }, 0);
for (const sid of Object.keys(SCRIPTS)) if (!usedScripts.has(sid)) warn('script "' + sid + '" nunca é usado');

// script warps também precisam de volta
for (const [sid, maps] of scriptCtx) for (const mid of maps) {
  let cur = mid;
  walkOps(SCRIPTS[sid], (op) => { if (op.op === 'warp') { warpPairs.add(cur + '>' + op.map); cur = op.map; } if (op.op === 'choice') for (const o of op.options) walkOps(SCRIPTS[o.script] || [], (op2) => { if (op2.op === 'warp') { warpPairs.add(cur + '>' + op2.map); } }, o.script); }, sid);
}
for (const p of warpPairs) {
  const [a, b] = p.split('>');
  if (a === b) continue;
  if (!warpPairs.has(b + '>' + a) && !ONE_WAY_MAPS.has(b)) err('saída ' + a + ' → ' + b + ' não tem volta ' + b + ' → ' + a);
}

// chefe e arena
if (bossCount !== 1) err('o jogo precisa de exatamente 1 entidade boss (achei ' + bossCount + ')');
(function arena() {
  const m = M[BOSS_MAP];
  if (!m) return err('mapa ' + BOSS_MAP + ' ausente');
  if (bossMapId !== BOSS_MAP) err('o boss precisa estar em ' + BOSS_MAP);
  if (m.w !== 20 || m.h !== 12) err(BOSS_MAP + ': precisa ter 20x12 (tem ' + m.w + 'x' + m.h + ')');
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const edge = x === 0 || y === 0 || x === m.w - 1 || y === m.h - 1;
    if (m.tileAt(x, y) !== (edge ? 'k' : 'K')) err(BOSS_MAP + ' (' + x + ',' + y + '): esperado ' + (edge ? 'k' : 'K'));
  }
  if (m.def.music !== 'tower') err(BOSS_MAP + ': music deve ser tower');
  const has = (f) => m.ents.some((e) => f(e.d));
  if (!has((d) => d.type === 'boss' && d.x === 10 && d.y === 4)) err(BOSS_MAP + ': boss deve estar em (10,4)');
  if (!has((d) => d.type === 'decor' && d.sprite === 'lighthouse_lens' && d.anim === 'idle' && d.x === 10 && d.y === 2 && d.solid === true)) err(BOSS_MAP + ': falta a lente em (10,2)');
  for (const [x, y] of [[1, 1], [18, 1], [1, 10], [18, 10]]) if (!has((d) => d.type === 'brazier' && d.group === 'boss_lights' && d.x === x && d.y === y)) err(BOSS_MAP + ': falta braseiro boss_lights em ' + x + ',' + y);
  const tr = m.ents.filter((e) => e.d.type === 'trigger');
  if (!tr.length) err(BOSS_MAP + ': falta o trigger de entrada');
  for (const t of tr) {
    const ops = SCRIPTS[t.d.script] || [];
    if (!ops.length || ops[ops.length - 1].op !== 'boss_start') err(BOSS_MAP + ': o script do trigger deve terminar com boss_start');
    const says = ops.filter((o) => o.op === 'say').length; if (says > 4) err(BOSS_MAP + ': diálogo de entrada com ' + says + ' falas (máx 4, ele repete ao morrer)');
  }
  const d = SCRIPTS.boss_defeated || [];
  if (!d.length || d[d.length - 1].op !== 'credits') err('boss_defeated deve terminar com credits');
  if (!has((dd) => dd.type === 'npc' && dd.id === 'vesper' && dd.showIf === 'boss_defeated')) warn(BOSS_MAP + ': sem npc vesper humano para a cena final');
  const arrival = []; for (const mm of Object.values(M)) for (const e of mm.ents) if (e.d.type === 'warp' && e.d.to === BOSS_MAP) arrival.push([e.d.tx, e.d.ty]);
  for (const [x, y] of arrival) if (!tr.some((t) => t.tiles.some(([a, b]) => a === x && b === y))) warn(BOSS_MAP + ': chegada (' + x + ',' + y + ') fora do trigger; o diálogo só roda quando ela andar até ele');
})();

// =====================================================================================
//  SIMULAÇÃO DE PROGRESSÃO
// =====================================================================================
function newState() {
  return { flags: new Set(), inv: {}, keys: {}, done: new Set(), solved: new Set(), blockFinal: {}, pos: null, boss: false, says: 0 };
}
function cloneState(s) {
  return { flags: new Set(s.flags), inv: { ...s.inv }, keys: { ...s.keys }, done: new Set(s.done), solved: new Set(s.solved),
    blockFinal: { ...s.blockFinal }, pos: s.pos && { ...s.pos }, boss: s.boss, says: s.says };
}
const has = (st, f) => st.flags.has(f) || (st.inv[f] || 0) > 0;
const condOk = (st, c) => arr(c.req).every((f) => has(st, f)) && arr(c.not).every((f) => !has(st, f));
function visible(st, e) {
  const d = e.d;
  if (d.showIf && !st.flags.has(d.showIf)) return false;
  if (d.hideIf && st.flags.has(d.hideIf)) return false;
  return true;
}
function gone(st, e) {
  const d = e.d;
  switch (d.type) {
    case 'item': case 'door': case 'bramble': return st.done.has(d.id);
    case 'gate': return d.flag ? st.flags.has(d.flag) : st.solved.has(e.map + ':' + d.group);
    case 'seal': return st.flags.has(d.flag);
    default: return false;
  }
}
const active = (st, e) => visible(st, e) && !gone(st, e);
function entSolidNow(st, e) {
  if (!active(st, e)) return false;
  if (e.d.type === 'decor') return !!e.d.solid;
  return SOLID_ENT.has(e.d.type);
}
// tiles sólidos extras: pedras (posição inicial sempre; final também quando o grupo foi resolvido)
function solidGrid(st, mid, opts) {
  const m = M[mid]; const g = new Uint8Array(m.w * m.h);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (isSolidTile(m.tileAt(x, y))) g[y * m.w + x] = 1;
  for (const e of m.ents) {
    if (opts && opts.ignoreBlocksOf && e.d.type === 'block' && e.d.group === opts.ignoreBlocksOf) continue;
    if (entSolidNow(st, e)) g[e.d.y * m.w + e.d.x] = 1;
  }
  for (const [key, list] of Object.entries(st.blockFinal)) if (key.startsWith(mid + ':')) for (const [x, y] of list) g[y * m.w + x] = 1;
  return g;
}
function warpGrid(st, mid) {
  const m = M[mid]; const g = new Array(m.w * m.h).fill(null);
  for (const e of m.ents) if (e.d.type === 'warp' && e.tiles && M[e.d.to] && active(st, e)) for (const [x, y] of e.tiles) g[y * m.w + x] = e;
  return g;
}

// ---- execução de scripts (efeitos) ----
function execScript(st, sid, ctx, depth) {
  const ops = SCRIPTS[sid]; if (!ops || depth > 20) return;
  ctx.ran.push(sid);
  const run = (list) => {
    for (const op of list) {
      switch (op.op) {
        case 'say': ctx.says++; break;
        case 'choice': {
          ctx.says++;
          const idx = ctx.policy.length ? ctx.policy.shift() : 0;
          ctx.chose.push(idx);
          const o = op.options[Math.min(idx, op.options.length - 1)];
          execScript(st, o.script, ctx, depth + 1);
          break;
        }
        case 'flag': if (op.set) st.flags.add(op.set); if (op.clear) st.flags.delete(op.clear); break;
        case 'give': giveItem(st, op.item, op.n || 1, ctx); break;
        case 'take': {
          const n = op.n || 1;
          if (op.item === 'key') { const dg = M[ctx.map].dungeon; st.keys[dg] = Math.max(0, (st.keys[dg] || 0) - n); }
          else st.inv[op.item] = Math.max(0, (st.inv[op.item] || 0) - n);
          break;
        }
        case 'warp': if (!M[op.map]) break; st.pos = { map: op.map, x: op.x, y: op.y }; ctx.map = op.map; ctx.warped = true; break;
        case 'if': run(has(st, op.flag) ? (op.then || []) : (op.else || [])); break;
        case 'boss_start': st.boss = true; ctx.bossStart = true; break;
        case 'banner': ctx.banners++; break;
        case 'credits': ctx.credits = true; break;
      }
    }
  };
  run(ops);
}
function giveItem(st, item, n, ctx) {
  if (item === 'key') { const dg = M[ctx.map].dungeon; st.keys[dg] = (st.keys[dg] || 0) + n; ctx.keysGot = (ctx.keysGot || 0) + n; }
  else if (item === 'potion') st.inv.potion = Math.min(3, (st.inv.potion || 0) + n);
  else st.inv[item] = (st.inv[item] || 0) + n;
  ctx.gives.push(item); ctx.says++;
}
function newCtx(map, policy) { return { map, policy: (policy || []).slice(), chose: [], ran: [], says: 0, gives: [], banners: 0, warped: false, bossStart: false }; }
const sig = (st) => JSON.stringify([[...st.flags].sort(), st.inv, st.keys, st.pos]);

// enter do mapa (só em warps "de pisar")
function runEnter(st, mid, log) {
  const en = arr(M[mid].def.enter).find((c) => condOk(st, c));
  if (!en) return;
  const ctx = newCtx(mid); execScript(st, en.script, ctx, 0);
  if (log) log.push({ kind: 'enter', map: mid, script: en.script, ctx });
}
// trigger no tile atual
function fireTriggersAt(st, log, steps) {
  const p = st.pos; const m = M[p.map];
  const list = m.byTile.get(kxy(p.x, p.y)) || [];
  for (const e of list) {
    if (e.d.type !== 'trigger' || !active(st, e)) continue;
    if (e.d.once && st.flags.has(e.d.once)) continue;
    if (e.d.once) st.flags.add(e.d.once);
    const ctx = newCtx(p.map); execScript(st, e.d.script, ctx, 0);
    if (log) log.push({ kind: 'trigger', map: p.map, script: e.d.script, ctx, auto: true });
    if (steps) steps.push({ map: p.map, x: p.x, y: p.y, do: 'trigger', script: e.d.script });
    return;
  }
}

// ---- conversas que teleportam (barco) ----
function talkEntry(st, e) { return (e.d.talk || []).find((t) => condOk(st, t)); }
function scriptHasChoice(sid, depth) {
  return (SCRIPTS[sid] || []).some((op) => op.op === 'choice' || (op.op === 'if' && false));
}
function talkOutcomes(st, mid, e) {
  const t = talkEntry(st, e); if (!t) return [];
  const nChoices = (SCRIPTS[t.script] || []).filter((o) => o.op === 'choice').map((o) => o.options.length);
  const policies = nChoices.length ? Array.from({ length: nChoices[0] }, (_, i) => [i]) : [[]];
  const out = [];
  for (const pol of policies) {
    const s2 = cloneState(st); s2.pos = { map: mid, x: -1, y: -1 };
    const ctx = newCtx(mid, pol); execScript(s2, t.script, ctx, 0);
    out.push({ script: t.script, choose: pol.length ? pol[0] : undefined, ctx, st: s2, warped: ctx.warped,
      changed: sig({ ...s2, pos: ctx.warped ? s2.pos : null }) !== sig({ ...st, pos: null }) });
  }
  return out;
}

// ---- BFS no mundo inteiro a partir da posição atual ----
function worldBFS(st) {
  const grids = {}; const wgrids = {}; const talkEdges = {};
  const prepare = (mid) => {
    if (grids[mid]) return;
    grids[mid] = solidGrid(st, mid); wgrids[mid] = warpGrid(st, mid);
    const edges = new Map();
    for (const e of M[mid].ents) {
      if (e.d.type !== 'npc' || !active(st, e)) continue;
      for (const oc of talkOutcomes(st, mid, e)) {
        if (!oc.warped) continue;
        for (const [dn, [dx, dy]] of Object.entries(DIRS)) {
          const sx = e.d.x - dx, sy = e.d.y - dy;
          const k = kxy(sx, sy);
          if (!edges.has(k)) edges.set(k, []);
          edges.get(k).push({ npc: e, oc, face: dn });
        }
        break;
      }
    }
    talkEdges[mid] = edges;
  };
  const dist = new Map(); const prev = new Map();
  const startK = st.pos.map + '|' + st.pos.x + '|' + st.pos.y;
  const q = [[st.pos.map, st.pos.x, st.pos.y]]; dist.set(startK, 0);
  for (let qi = 0; qi < q.length; qi++) {
    const [mid, x, y] = q[qi]; prepare(mid);
    const m = M[mid]; const k0 = mid + '|' + x + '|' + y; const d0 = dist.get(k0);
    const push = (m2, x2, y2, cost, via) => {
      const k = m2 + '|' + x2 + '|' + y2; if (dist.has(k)) return;
      dist.set(k, d0 + cost); prev.set(k, { from: k0, via }); q.push([m2, x2, y2]);
    };
    const wp = wgrids[mid][y * m.w + x];
    if (wp && qi > 0) { push(wp.d.to, wp.d.tx, wp.d.ty, 1, { warp: wp, x, y }); continue; }
    for (const [dx, dy] of Object.values(DIRS)) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) continue;
      if (grids[mid][ny * m.w + nx]) continue;
      push(mid, nx, ny, 1, null);
    }
    const te = talkEdges[mid].get(kxy(x, y));
    if (te) for (const t of te) push(t.oc.st.pos.map, t.oc.st.pos.x, t.oc.st.pos.y, 8, { talk: t, x, y, map: mid });
  }
  return { dist, prev, grids, wgrids };
}
const nodeK = (m, x, y) => m + '|' + x + '|' + y;

// ---- linha de visão do raio de luz ----
function beamHits(st, mid, sx, sy, dir, target) {
  const m = M[mid]; const [dx, dy] = DIRS[dir];
  for (let k = 1; k <= 20; k++) {
    const x = sx + dx * k, y = sy + dy * k;
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) return false;
    const ents = (m.byTile.get(kxy(x, y)) || []).filter((e) => entSolidNow(st, e) && e.d.type !== 'npc');
    if (ents.includes(target)) return true;
    if (ents.length) return false;
    const ch = m.tileAt(x, y);
    if (isSolidTile(ch) && !SHOT_PASS.has(ch)) return false;
  }
  return false;
}
// lugares de onde dá para agir sobre uma entidade
function standSpots(st, e, how) {
  const out = [];
  if (how === 'on') { for (const [x, y] of e.tiles) out.push({ x, y, face: null }); return out; }
  for (const [dn, [dx, dy]] of Object.entries(DIRS)) out.push({ x: e.d.x - dx, y: e.d.y - dy, face: dn, adj: true });
  if (how === 'beam') {
    const m = M[e.map];
    for (const [dn, [dx, dy]] of Object.entries(DIRS)) for (let k = 2; k <= 20; k++) {
      const x = e.d.x - dx * k, y = e.d.y - dy * k;
      if (x < 0 || y < 0 || x >= m.w || y >= m.h) break;
      if (beamHits(st, e.map, x, y, dn, e)) out.push({ x, y, face: dn, beam: true });
    }
  }
  return out;
}
function bestSpot(bfs, mid, spots) {
  let best = null;
  for (const s of spots) { const d = bfs.dist.get(nodeK(mid, s.x, s.y)); if (d !== undefined && (!best || d < best.d)) best = { ...s, d }; }
  return best;
}

// ---- Sokoban para grupos de placas ----
const sokoCache = new Map();
function solvePlates(st, mid, group, startTiles) {
  const m = M[mid];
  const plates = m.ents.filter((e) => e.d.type === 'plate' && e.d.group === group && active(st, e)).map((e) => e.d.y * m.w + e.d.x);
  const blocks0 = m.ents.filter((e) => e.d.type === 'block' && e.d.group === group && active(st, e)).map((e) => e.d.y * m.w + e.d.x);
  const ungrouped = m.ents.filter((e) => e.d.type === 'block' && !e.d.group);
  if (ungrouped.length) warn('mapa ' + mid + ': pedra sem group (não fica estacionada depois de resolver)');
  const base = solidGrid(st, mid, { ignoreBlocksOf: group });
  const wg = warpGrid(st, mid);
  const W = m.w, N = m.w * m.h;
  const free = (i, blocks) => !base[i] && !wg[i] && !blocks.includes(i);
  const cacheKey = mid + ':' + group + ':' + Buffer.from(base).toString('base64') + ':' + startTiles.slice(0, 1).join(',');
  if (sokoCache.has(cacheKey)) return sokoCache.get(cacheKey);
  const region = (hero, blocks) => {
    const seen = new Uint8Array(N); const q = [hero]; seen[hero] = 1; let mn = hero;
    for (let qi = 0; qi < q.length; qi++) {
      const i = q[qi]; if (i < mn) mn = i;
      const x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of Object.values(DIRS)) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= m.h) continue;
        const j = ny * W + nx; if (seen[j] || !free(j, blocks)) continue; seen[j] = 1; q.push(j);
      }
    }
    return { seen, mn };
  };
  const goal = (blocks, reg) => {
    const unc = plates.filter((p) => !blocks.includes(p));
    if (unc.length === 0) return { ok: true, stand: null };
    if (unc.length === 1 && reg.seen[unc[0]]) return { ok: true, stand: unc[0] };
    return { ok: false };
  };
  let result = null;
  for (const t of startTiles) {
    const hero = t.y * W + t.x;
    if (!free(hero, blocks0)) continue;
    const r0 = region(hero, blocks0);
    const key0 = blocks0.slice().sort((a, b) => a - b).join(',') + '|' + r0.mn;
    const seenS = new Map([[key0, null]]);
    const q = [{ blocks: blocks0.slice(), hero, reg: r0, key: key0 }];
    let found = null;
    for (let qi = 0; qi < q.length && qi < 400000; qi++) {
      const s = q[qi];
      const g = goal(s.blocks, s.reg);
      if (g.ok) { found = { s, stand: g.stand }; break; }
      for (let bi = 0; bi < s.blocks.length; bi++) {
        const b = s.blocks[bi]; const bx = b % W, by = (b / W) | 0;
        for (const [dn, [dx, dy]] of Object.entries(DIRS)) {
          const hx = bx - dx, hy = by - dy, tx = bx + dx, ty = by + dy;
          if (hx < 0 || hy < 0 || hx >= W || hy >= m.h || tx < 0 || ty < 0 || tx >= W || ty >= m.h) continue;
          const hi = hy * W + hx, ti = ty * W + tx;
          if (!s.reg.seen[hi] || !free(ti, s.blocks)) continue;
          const nb = s.blocks.slice(); nb[bi] = ti;
          const reg = region(b, nb);
          const key = nb.slice().sort((a, c) => a - c).join(',') + '|' + reg.mn;
          if (seenS.has(key)) continue;
          seenS.set(key, { prevKey: s.key, push: { bi, from: b, dir: dn, stand: hi } });
          q.push({ blocks: nb, hero: b, reg, key });
        }
      }
    }
    if (found) {
      const pushes = []; let k = found.s.key;
      while (seenS.get(k)) { const it = seenS.get(k); pushes.unshift(it.push); k = it.prevKey; }
      // agrupa empurrões seguidos do mesmo bloco na mesma direção
      const merged = [];
      for (const p of pushes) {
        const last = merged[merged.length - 1];
        const fx = p.from % W, fy = (p.from / W) | 0;
        if (last && last.bi === p.bi && last.dir === p.dir && last.cur === p.from) { last.n++; last.cur = p.from + DIRS[p.dir][1] * W + DIRS[p.dir][0]; }
        else merged.push({ bi: p.bi, dir: p.dir, n: 1, x: fx, y: fy, sx: p.stand % W, sy: (p.stand / W) | 0, cur: p.from + DIRS[p.dir][1] * W + DIRS[p.dir][0] });
      }
      result = { ok: true, pushes: merged, nPush: pushes.length, final: found.s.blocks.map((i) => [i % W, (i / W) | 0]),
        stand: found.stand === null ? null : [found.stand % W, (found.stand / W) | 0] };
      break;
    }
  }
  if (!result) result = { ok: false };
  sokoCache.set(cacheKey, result);
  return result;
}

// ---- ações candidatas ----
function groupsOf(mid) {
  const g = {};
  for (const e of M[mid].ents) if (['plate', 'brazier', 'orb'].includes(e.d.type)) (g[e.d.group] = g[e.d.group] || []).push(e);
  return g;
}
function planGroup(st, bfs, mid, group, els) {
  // braseiros e orbs: alcançáveis agora; placas: Sokoban a partir da região alcançável
  const steps = []; let bestD = Infinity; let pos = null;
  for (const e of els) {
    if (!active(st, e)) continue;
    if (e.d.type === 'plate') continue;
    let spots = [];
    const canBeam = has(st, 'ember_blue');
    if (e.d.type === 'brazier' && has(st, 'lantern')) spots = standSpots(st, e, canBeam ? 'beam' : 'adj');
    else if (e.d.type === 'brazier' && canBeam) spots = standSpots(st, e, 'beam').filter((s) => s.beam || s.adj);
    if (e.d.type === 'orb') spots = standSpots(st, e, canBeam ? 'beam' : 'adj').filter((s) => s.beam || (s.adj && (has(st, 'sword') || canBeam)));
    const sp = bestSpot(bfs, mid, spots);
    if (!sp) return null;
    bestD = Math.min(bestD, sp.d);
    steps.push({ map: mid, x: e.d.x, y: e.d.y, do: e.d.type === 'brazier' ? 'light' : 'orb', from: [sp.x, sp.y], face: sp.face, beam: !!sp.beam || undefined });
    pos = { map: mid, x: sp.x, y: sp.y };
  }
  const plates = els.filter((e) => e.d.type === 'plate' && active(st, e));
  let soko = null;
  if (plates.length) {
    const starts = [];
    for (let y = 0; y < M[mid].h; y++) for (let x = 0; x < M[mid].w; x++) { const d = bfs.dist.get(nodeK(mid, x, y)); if (d !== undefined) starts.push({ x, y, d }); }
    starts.sort((a, b) => a.d - b.d);
    // uma região por componente: o Sokoban trata cada ponto de partida
    soko = solvePlates(st, mid, group, starts.slice(0, 1).concat(starts.filter((s, i) => i > 0 && i % 25 === 0)));
    if (!soko.ok) return null;
    bestD = Math.min(bestD, starts.length ? starts[0].d : Infinity);
    for (const p of soko.pushes) { steps.push({ map: mid, x: p.x, y: p.y, do: 'push', dir: p.dir, n: p.n, from: [p.sx, p.sy], face: p.dir }); }
    if (soko.stand) { steps.push({ map: mid, x: soko.stand[0], y: soko.stand[1], do: 'plate' }); pos = { map: mid, x: soko.stand[0], y: soko.stand[1] }; }
    else if (soko.pushes.length) { const lp = soko.pushes[soko.pushes.length - 1]; pos = { map: mid, x: lp.x + DIRS[lp.dir][0] * (lp.n - 1), y: lp.y + DIRS[lp.dir][1] * (lp.n - 1) }; }
  }
  if (!steps.length) return null;
  return { steps, d: bestD, pos, soko };
}
function candidates(st, bfs, opts) {
  const out = [];
  for (const mid of Object.keys(M)) {
    const m = M[mid];
    let anyReach = false;
    for (const k of bfs.dist.keys()) if (k.startsWith(mid + '|')) { anyReach = true; break; }
    if (!anyReach) continue;
    for (const e of m.ents) {
      const d = e.d;
      if (!active(st, e)) continue;
      let spots = null, act = null;
      switch (d.type) {
        case 'chest': if (!st.done.has(d.id)) { spots = standSpots(st, e, 'adj'); act = { do: 'open', id: 'chest:' + d.id }; } break;
        case 'item': if (!st.done.has(d.id)) { spots = standSpots(st, e, 'on'); act = { do: 'pickup', id: 'item:' + d.id }; } break;
        case 'door': if ((st.keys[m.dungeon] || 0) > 0) { spots = standSpots(st, e, 'adj'); act = { do: 'door', id: 'door:' + d.id }; } break;
        case 'bramble': if (has(st, 'ember_green') && has(st, 'lantern')) { spots = standSpots(st, e, 'adj'); act = { do: 'burn', id: 'bramble:' + d.id }; } break;
        case 'trigger':
          if (!(d.once && st.flags.has(d.once))) {
            if (opts && opts.noBoss && mid === BOSS_MAP) break;
            spots = standSpots(st, e, 'on'); act = { do: 'trigger', id: 'trigger:' + mid + '#' + e.i };
          }
          break;
        case 'npc': {
          const ocs = talkOutcomes(st, mid, e);
          const useful = ocs.find((o) => o.changed && !o.warped);
          if (useful) { spots = standSpots(st, e, 'adj'); act = { do: 'talk', id: 'talk:' + mid + ':' + d.id, choose: useful.choose }; }
          break;
        }
      }
      if (!spots) continue;
      const sp = bestSpot(bfs, mid, spots);
      if (sp) out.push({ ...act, e, map: mid, spot: sp, d: sp.d });
    }
    for (const [g, els] of Object.entries(groupsOf(mid))) {
      if (st.solved.has(mid + ':' + g) || (mid === BOSS_MAP && g === 'boss_lights')) continue;
      const pl = planGroup(st, bfs, mid, g, els);
      if (pl) out.push({ do: 'group', id: 'group:' + mid + ':' + g, map: mid, group: g, plan: pl, d: pl.d, els });
    }
  }
  return out;
}

// ---- viajar até um tile (gera passos de warp/conversa) ----
function travel(st, bfs, mid, x, y, steps, log) {
  const k = nodeK(mid, x, y);
  if (!bfs.dist.has(k)) return false;
  const chain = [];
  for (let c = k; bfs.prev.has(c); c = bfs.prev.get(c).from) chain.unshift({ to: c, ...bfs.prev.get(c) });
  let walked = 0; let segMap = st.pos.map;
  for (const c of chain) {
    if (!c.via) { walked++; continue; }
    log.push({ kind: 'walk', map: segMap, tiles: walked }); walked = 0;
    if (c.via.warp) {
      const w = c.via.warp;
      steps.push({ map: w.map, x: c.via.x, y: c.via.y, do: 'warp', to: w.d.to });
      st.pos = { map: w.d.to, x: w.d.tx, y: w.d.ty };
      runEnter(st, w.d.to, log);
      fireTriggersAt(st, log, steps);
    } else if (c.via.talk) {
      const t = c.via.talk;
      const ctx = newCtx(c.via.map, t.oc.choose !== undefined ? [t.oc.choose] : []);
      execScript(st, t.oc.script, ctx, 0);
      log.push({ kind: 'talk', map: c.via.map, script: t.oc.script, ctx });
      const s = { map: c.via.map, x: t.npc.d.x, y: t.npc.d.y, do: 'talk', from: [c.via.x, c.via.y], face: t.face };
      if (t.oc.choose !== undefined) s.choose = t.oc.choose;
      steps.push(s);
      fireTriggersAt(st, log, steps);
    }
    segMap = st.pos.map;
  }
  log.push({ kind: 'walk', map: segMap, tiles: walked });
  st.pos = { map: mid, x, y };
  return true;
}

// ---- executar uma ação ----
function perform(st, a, steps, log) {
  const m = M[a.map];
  if (a.do === 'group') {
    const pl = a.plan;
    for (const s of pl.steps) steps.push(s);
    st.solved.add(a.map + ':' + a.group); st.flags.add('g_' + a.group);
    if (pl.soko && pl.soko.final) st.blockFinal[a.map + ':' + a.group] = pl.soko.final;
    log.push({ kind: 'group', map: a.map, group: a.group, pushes: pl.soko ? pl.soko.nPush : 0, els: a.els.length, plates: a.els.filter((e) => e.d.type === 'plate').length });
    if (pl.pos) { st.pos = pl.pos; }
    return;
  }
  const e = a.e; const d = e.d;
  const step = { map: a.map, x: d.x, y: d.y, do: a.do };
  if (a.spot.face) { step.from = [a.spot.x, a.spot.y]; step.face = a.spot.face; }
  if (a.do === 'trigger') { step.x = a.spot.x; step.y = a.spot.y; }
  const ctx = newCtx(a.map, a.choose !== undefined ? [a.choose] : []);
  switch (a.do) {
    case 'open': st.done.add(d.id); giveItem(st, d.item, d.n || 1, ctx); if (d.script) execScript(st, d.script, ctx, 0); break;
    case 'pickup': st.done.add(d.id); giveItem(st, d.item, d.n || 1, ctx); if (d.script) execScript(st, d.script, ctx, 0); break;
    case 'door': st.keys[m.dungeon]--; st.done.add(d.id); break;
    case 'burn': st.done.add(d.id); break;
    case 'trigger': if (d.once) st.flags.add(d.once); execScript(st, d.script, ctx, 0); step.script = d.script; break;
    case 'talk': { const t = talkEntry(st, e); execScript(st, t.script, ctx, 0); step.script = t.script; if (a.choose !== undefined && ctx.chose.length) step.choose = a.choose; break; }
  }
  steps.push(step);
  log.push({ kind: a.do, map: a.map, ctx, id: a.id });
  if (!ctx.warped) fireTriggersAt(st, log, steps);
}

// ---- partida ----
function startGame() {
  const st = newState();
  st.pos = { map: START.map, x: START.x, y: START.y };
  const log = []; const steps = [];
  if (START.script) { const ctx = newCtx(START.map); execScript(st, START.script, ctx, 0); log.push({ kind: 'start', map: START.map, script: START.script, ctx }); }
  return { st, log, steps };
}
const PRIORITY = { pickup: 0, open: 1, talk: 2, trigger: 3, door: 4, burn: 5, group: 6 };
function goalReached(st) { return st.boss && ['lantern', 'sword', 'ember_green', 'ember_blue', 'ember_gold'].every((i) => has(st, i)); }

// FASE 1: jogador "completista" (faz tudo o que for útil, sempre o mais perto primeiro)
function fullRun() {
  const { st, log, steps } = startGame();
  const order = [];
  const keyWarn = new Set();
  for (let iter = 0; iter < 500; iter++) {
    const bfs = worldBFS(st);
    // ordem de chaves: duas portas alcançáveis com chave de menos?
    const doors = {};
    for (const mid of Object.keys(M)) for (const e of M[mid].ents) if (e.d.type === 'door' && active(st, e)) {
      if (bestSpot(bfs, mid, standSpots(st, e, 'adj'))) (doors[M[mid].dungeon] = doors[M[mid].dungeon] || []).push(e.d.id);
    }
    for (const [dg, list] of Object.entries(doors)) if ((st.keys[dg] || 0) > 0 && list.length > (st.keys[dg] || 0)) keyWarn.add(dg + ': portas ' + list.join(', ') + ' alcançáveis ao mesmo tempo com só ' + st.keys[dg] + ' chave(s)');
    let cs = candidates(st, bfs, { noBoss: true });
    let bossPhase = false;
    if (!cs.length) { cs = candidates(st, bfs, {}); bossPhase = true; }
    if (!cs.length) break;
    cs.sort((a, b) => a.d - b.d || PRIORITY[a.do] - PRIORITY[b.do]);
    const a = cs[0];
    const tgt = a.do === 'group' ? null : a.spot;
    if (tgt) travel(st, bfs, a.map, tgt.x, tgt.y, steps, log);
    else {
      // vai até o ponto de partida mais próximo do grupo
      const first = a.plan.steps[0]; const fx = first.from ? first.from[0] : first.x, fy = first.from ? first.from[1] : first.y;
      if (!travel(st, bfs, a.map, fx, fy, steps, log)) {
        let best = null; for (const k of bfs.dist.keys()) if (k.startsWith(a.map + '|')) { const dd = bfs.dist.get(k); if (!best || dd < best[1]) best = [k, dd]; }
        const [, bx, by] = best[0].split('|'); travel(st, bfs, a.map, +bx, +by, steps, log);
      }
    }
    if (!(a.do === 'trigger' && a.e.d.once && st.flags.has(a.e.d.once))) perform(st, a, steps, log);
    order.push(a.id);
    if (st.boss) break;
  }
  for (const w of keyWarn) err('ordem de chaves pode travar o jogo — ' + w);
  return { st, log, steps, order };
}

// FASE 2: repetir uma sequência fixa de ações (para minimizar o detonado)
function replay(order) {
  const { st, log, steps } = startGame();
  for (const id of order) {
    const bfs = worldBFS(st);
    const cs = candidates(st, bfs, {});
    const a = cs.filter((c) => c.id === id).sort((x, y) => x.d - y.d)[0];
    if (!a) return null;
    if (a.do === 'group') {
      const first = a.plan.steps[0]; const fx = first.from ? first.from[0] : first.x, fy = first.from ? first.from[1] : first.y;
      if (!travel(st, bfs, a.map, fx, fy, steps, log)) return null;
    } else travel(st, bfs, a.map, a.spot.x, a.spot.y, steps, log);
    if (!(a.do === 'trigger' && a.e.d.once && st.flags.has(a.e.d.once))) perform(st, a, steps, log);
    if (st.boss) break;
  }
  return goalReached(st) ? { st, log, steps } : null;
}

let full;
try { full = fullRun(); }
catch (e) { err('simulação de progressão abortada (corrija os erros acima): ' + e.message); full = { st: newState(), log: [], steps: [], order: [] }; full.st.pos = { map: START.map, x: START.x, y: START.y }; }
const FS = full.st;
// ---------- relatório de alcançabilidade ----------
const visitedMaps = new Set([START.map]);
for (const s of full.steps) { visitedMaps.add(s.map); if (s.to) visitedMaps.add(s.to); }
for (const l of full.log) if (l.map) visitedMaps.add(l.map);
for (const mid of Object.keys(M)) if (!visitedMaps.has(mid)) err('mapa inalcançável: ' + mid);
for (const m of Object.values(M)) for (const e of m.ents) {
  const d = e.d;
  if ((d.type === 'chest' || d.type === 'item') && !FS.done.has(d.id)) err('inalcançável: ' + d.type + ' ' + d.id + ' (' + d.item + ') em ' + m.id);
  if ((d.type === 'door' || d.type === 'bramble') && !FS.done.has(d.id)) err('nunca aberto: ' + d.type + ' ' + d.id + ' em ' + m.id);
  if (d.type === 'trigger' && d.once && !FS.flags.has(d.once)) err('trigger nunca disparado: ' + m.id + ' #' + e.i + ' (' + d.script + ')');
  if (['plate', 'brazier', 'orb'].includes(d.type) && !(m.id === BOSS_MAP && d.group === 'boss_lights') && !FS.solved.has(m.id + ':' + d.group))
    err('grupo nunca resolvido: ' + m.id + ':' + d.group);
}
for (const [dg, n] of Object.entries(FS.keys)) if (n > 0) warn('dungeon ' + dg + ': sobraram ' + n + ' chave(s)');
if (!goalReached(FS)) {
  const miss = ['lantern', 'sword', 'ember_green', 'ember_blue', 'ember_gold'].filter((i) => !has(FS, i));
  err('PROGRESSÃO: não deu para chegar à arena com tudo. Faltou: ' + (miss.join(', ') || '(chegar ao trigger da arena)'));
}
// chaves por dungeon (contagem estática)
const keyCount = {}, doorCount = {};
for (const m of Object.values(M)) for (const e of m.ents) {
  if ((e.d.type === 'chest' || e.d.type === 'item') && e.d.item === 'key') keyCount[m.dungeon] = (keyCount[m.dungeon] || 0) + 1;
  if (e.d.type === 'door') doorCount[m.dungeon] = (doorCount[m.dungeon] || 0) + 1;
}
for (const l of full.log) if (l.ctx && l.ctx.keysGot && l.kind !== 'open' && l.kind !== 'pickup') keyCount[M[l.map].dungeon] = (keyCount[M[l.map].dungeon] || 0) + l.ctx.keysGot;
for (const dg of Object.keys(doorCount)) if ((keyCount[dg] || 0) < doorCount[dg]) err('dungeon ' + dg + ': ' + doorCount[dg] + ' portas e só ' + (keyCount[dg] || 0) + ' chaves');

// ---------- detonado mínimo ----------
let walk = null;
if (goalReached(FS)) {
  let order = full.order.slice();
  const bossId = order[order.length - 1];
  let base = order.slice(0, -1);
  let r = null;
  try {
    for (let i = base.length - 1; i >= 0; i--) {
      const tryOrder = base.slice(0, i).concat(base.slice(i + 1));
      if (replay(tryOrder.concat([bossId]))) base = tryOrder;
    }
    r = replay(base.concat([bossId]));
  } catch (e) { err('falha na minimização do detonado: ' + e.message); }
  if (!r) err('falha ao reproduzir o detonado mínimo'); else walk = r;
}
if (walk) {
  const last = walk.steps[walk.steps.length - 1];
  if (!(last.do === 'trigger' && last.map === BOSS_MAP)) err('o detonado não termina no trigger da arena');
  const out = walk.steps.map((s) => { const o = {}; for (const k of ['map', 'x', 'y', 'do', 'dir', 'n', 'choose', 'from', 'face', 'beam', 'to', 'script']) if (s[k] !== undefined) o[k] = s[k]; return o; });
  if (WRITE_WALK) fs.writeFileSync(path.join(__dirname, 'walkthrough.json'), JSON.stringify(out, null, 1) + '\n');
}

// =====================================================================================
//  ESTIMATIVA DE TEMPO (jogador de primeira viagem)
// =====================================================================================
const SPEED = 5;            // tiles/s (SPEC)
const EXPLORE = 2.2;        // fator de exploração/backtracking sobre o caminho ótimo
const SAY_S = 3;            // segundos por fala
const ENEMY_S = { slime: 5, bat: 4, crab: 8, scarab: 7, wisp: 7, shade: 10 };
const RESPAWN = 1.3;        // inimigos renascem ao recarregar o mapa
const BOSS_FIGHT_S = 200;   // luta contra o Vesper (24 de vida, 3 fases)
const time = {}; const add = (a, k, v) => { time[a] = time[a] || { walk: 0, talk: 0, fight: 0, puzzle: 0 }; time[a][k] += v; };
for (const l of full.log) {
  const area = AREA_OF[l.map] || '?';
  if (l.kind === 'walk') add(area, 'walk', l.tiles / SPEED * EXPLORE);
  if (l.ctx) add(area, 'talk', (l.ctx.says + l.ctx.banners) * SAY_S);
  if (l.kind === 'group') add(area, 'puzzle', l.plates ? 30 + l.pushes * 4 + l.els * 4 : 20 + l.els * 6);
  if (l.kind === 'door') add(area, 'puzzle', 3);
}
// conversas opcionais (npcs falam coisas novas a cada etapa; o jogador lê ~60%) e placas
const progressScripts = new Set(full.log.filter((l) => l.ctx).flatMap((l) => l.ctx.ran));
for (const m of Object.values(M)) {
  const area = AREA_OF[m.id];
  for (const e of m.ents) {
    if (e.d.type === 'enemy') add(area, 'fight', (ENEMY_S[e.d.kind] || 6) * RESPAWN);
    if (e.d.type === 'sign') add(area, 'talk', SAY_S);
    if (e.d.type === 'npc') for (const t of e.d.talk || []) if (!progressScripts.has(t.script)) {
      const n = (SCRIPTS[t.script] || []).filter((o) => o.op === 'say' || o.op === 'choice').length;
      add(area, 'talk', n * SAY_S * 0.6);
    }
  }
}
add(AREA_OF[BOSS_MAP], 'fight', BOSS_FIGHT_S);
if (SCRIPTS.boss_defeated) add(AREA_OF[BOSS_MAP], 'talk', SCRIPTS.boss_defeated.filter((o) => o.op === 'say').length * SAY_S);

// =====================================================================================
//  RELATÓRIO
// =====================================================================================
const fmt = (s) => { const m = Math.floor(s / 60), r = Math.round(s % 60); return m + 'min' + String(r).padStart(2, '0') + 's'; };
console.log('A Chama de Lumen — validate.js');
console.log('mapas: ' + Object.keys(M).length + ' · scripts: ' + Object.keys(SCRIPTS).length + ' · falas: ' +
  Object.values(SCRIPTS).reduce((a, ops) => { let n = 0; walkOps(ops, (o) => { if (o.op === 'say' || o.op === 'choice') n++; }, ''); return a + n; }, 0));
console.log('\nESTIMATIVA DE TEMPO POR ÁREA (andar×' + EXPLORE + ' · ' + SAY_S + 's/fala · combates · puzzles)');
let total = 0;
for (const [a] of AREAS) {
  const t = time[a] || { walk: 0, talk: 0, fight: 0, puzzle: 0 };
  const s = t.walk + t.talk + t.fight + t.puzzle; total += s;
  console.log('  ' + a.padEnd(26) + fmt(s).padStart(9) + '   (andar ' + fmt(t.walk) + ', diálogo ' + fmt(t.talk) + ', combate ' + fmt(t.fight) + ', puzzles ' + fmt(t.puzzle) + ')');
}
console.log('  ' + 'TOTAL'.padEnd(26) + fmt(total).padStart(9));
if (total < 35 * 60 || total > 45 * 60) warn('tempo total estimado fora de 35–45 min: ' + fmt(total));
console.log('\nPROGRESSÃO: ' + (goalReached(FS) ? 'OK — START → lanterna, espada, 3 brasas, selo e arena' : 'FALHOU'));
console.log('  ações na partida completa: ' + full.order.length + ' · passos no detonado mínimo: ' + (walk ? walk.steps.length : 0) +
  (walk ? ' (gravado em tools/walkthrough.json)' : ''));
console.log('  corações máximos ao final: ' + (3 + (FS.inv.heart_container || 0)) + ' · chaves por dungeon: ' +
  Object.keys(doorCount).map((dg) => dg + ' ' + (keyCount[dg] || 0) + '/' + doorCount[dg]).join(', '));
if (warnings.length) { console.log('\nAVISOS (' + warnings.length + '):'); for (const w of warnings) console.log('  - ' + w); }
if (errors.length) { console.log('\nERROS (' + errors.length + '):'); for (const e of errors) console.log('  ✗ ' + e); process.exit(1); }
console.log('\nOK: nenhum erro.');
