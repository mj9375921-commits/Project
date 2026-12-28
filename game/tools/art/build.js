'use strict';
// Gera TODA a arte do jogo: node game/tools/art/build.js
// Saídas: game/assets/*.png, game/js/art.js e as folhas de revisão em game/tools/art/preview/.
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const F = require('./font');
const PNG = require('./png');
const { Preview } = require('./preview');
const C = require('./chars');
const CR = require('./creatures');
const O = require('./objects');
const { buildBoss } = require('./boss');
const { buildPortraits } = require('./portraits');
const { buildTiles } = require('./tiles');
const SC = require('./scenes');

const GAME = path.resolve(__dirname, '..', '..');
const ASSETS = path.join(GAME, 'assets');
const PREV = path.join(__dirname, 'preview');
fs.mkdirSync(ASSETS, { recursive: true });
fs.mkdirSync(PREV, { recursive: true });

// ---------- montagem das folhas ----------
const SPRITES = {}; // nome -> { src, w, h, cols, anims, _frames }
function addSprite(name, anims, cols, aliases) {
  const frames = [];
  const out = {};
  for (const k of Object.keys(anims)) {
    const list = Array.isArray(anims[k]) ? anims[k] : anims[k].f;
    const idx = list.map((img) => {
      // reaproveita quadros idênticos dentro da mesma folha
      const j = frames.findIndex((f) => f.equals(img));
      if (j >= 0) return j;
      frames.push(img); return frames.length - 1;
    });
    out[k] = { f: idx, fps: (anims[k].fps) || defaultFps(k, list.length) };
  }
  for (const a in aliases || {}) out[a] = Object.assign({}, out[aliases[a]]);
  const w = frames[0].w, h = frames[0].h;
  cols = Math.min(cols, frames.length);
  for (const f of frames) if (f.w !== w || f.h !== h) throw new Error(name + ': quadros de tamanhos diferentes');
  SPRITES[name] = { src: 'assets/' + name + '.png', w, h, cols, anims: out, _frames: frames, _raw: anims };
}
function defaultFps(k, n) {
  if (n <= 1) return 1;
  if (/^walk|^hop|^fly/.test(k)) return 8;
  if (/^attack|^slash/.test(k)) return 16;
  if (/^idle_down$/.test(k)) return 1.5;
  if (/teleport|death/.test(k)) return 8;
  if (/^cast|^shoot|^charge|^burn|^open|^warn|^fire|^poof|^spark|^lit/.test(k)) return 10;
  return 6;
}

// heroína
const hero = C.buildHero();
addSprite('hero', {
  idle_down: hero.idle_down, idle_up: hero.idle_up, idle_right: hero.idle_right,
  walk_down: hero.walk_down, walk_up: hero.walk_up, walk_right: hero.walk_right,
  attack_down: hero.attack_down, attack_up: hero.attack_up, attack_right: hero.attack_right,
  hurt: hero.hurt, item_get: hero.item_get,
}, 4);
addSprite('pipo', { idle: { f: CR.buildPipo().idle, fps: 6 } }, 4);
const NPC_IDS = ['tereza', 'bento', 'mira', 'juca', 'nino', 'vesper_human', 'villager_a', 'villager_b'];
const npcs = {};
for (const id of NPC_IDS) { npcs[id] = C.buildNPC(id); addSprite(id, npcs[id], 4); }
// inimigos
addSprite('slime', CR.buildSlime(), 4);
addSprite('bat', CR.buildBat(), 4);
addSprite('crab', CR.buildCrab(), 4);
addSprite('scarab', CR.buildScarab(), 4);
addSprite('wisp', CR.buildWisp(), 4);
addSprite('shade', CR.buildShade(), 4);
// chefe
const boss = buildBoss();
addSprite('vesper_boss', {
  idle: { f: boss.idle, fps: 5 }, cast: { f: boss.cast, fps: 6 }, hurt: { f: boss.hurt, fps: 10 },
  teleport: { f: boss.teleport, fps: 10 }, shielded: { f: boss.shielded, fps: 6 }, death: { f: boss.death, fps: 8 },
}, 4);
// objetos
addSprite('chest', O.buildChest(), 4);
addSprite('block', O.buildBlock(), 4);
addSprite('plate', O.buildPlate(), 4);
addSprite('brazier', O.buildBrazier(), 4);
addSprite('bramble', O.buildBramble(), 4);
addSprite('door', O.buildDoor(), 4);
addSprite('gate', O.buildGate(), 4);
addSprite('seal', O.buildSeal(), 4);
addSprite('save_crystal', { idle: { f: O.buildSaveCrystal().idle, fps: 5 } }, 4);
addSprite('heart_container', { idle: { f: O.buildHeartContainer().idle, fps: 2 } }, 4);
const emb = O.buildEmbers();
for (const k of ['ember_green', 'ember_blue', 'ember_gold']) addSprite(k, { idle: { f: emb[k].idle, fps: 8 } }, 4);
addSprite('key', O.buildKey(), 4);
addSprite('potion', O.buildPotion(), 4);
addSprite('sign', O.buildSign(), 4);
addSprite('orb', O.buildOrb(), 4);
addSprite('lighthouse_lens', { idle: { f: O.buildLens().idle, fps: 4 } }, 4);
// projéteis
addSprite('shadow_orb', { idle: { f: O.buildShadowOrb().idle, fps: 8 } }, 4);
addSprite('light_bolt', { idle: { f: O.buildLightBolt().idle, fps: 12 } }, 4);
// efeitos
addSprite('slash', O.buildSlash(), 3);
addSprite('poof', { idle: { f: O.buildPoof().idle, fps: 12 } }, 5, { poof: 'idle' });
addSprite('spark', { idle: { f: O.buildSpark().idle, fps: 15 } }, 3, { spark: 'idle' });
const beam = O.buildBeam();
addSprite('beam', { warn: { f: beam.warn, fps: 8 }, fire: { f: beam.fire, fps: 12 } }, 3);
// interface
const ui = O.buildUI();
const uiAnims = {};
for (const k of ['heart_full', 'heart_half', 'heart_empty', 'key', 'ember_green', 'ember_blue', 'ember_gold', 'potion', 'lantern', 'sword']) uiAnims[k] = [ui[k]];
addSprite('ui', uiAnims, 8);
// retratos
const por = buildPortraits();
const porAnims = {};
for (const k of Object.keys(por)) porAnims[k] = [por[k]];
addSprite('portraits', porAnims, 3);

// ---------- tiles ----------
const T = buildTiles();
const TILE_COLS = 8;
const tilesImg = L.sheet(T.list, TILE_COLS);

// ---------- gravação ----------
for (const name of Object.keys(SPRITES)) {
  const s = SPRITES[name];
  L.savePNG(L.sheet(s._frames, s.cols), path.join(GAME, s.src));
}
L.savePNG(tilesImg, path.join(ASSETS, 'tiles.png'));
const fontPNG = F.buildFontRGBA();
fs.writeFileSync(path.join(ASSETS, 'font.png'), PNG.encode(fontPNG.w, fontPNG.h, fontPNG.rgba));
const title = SC.buildTitle(), ending = SC.buildEnding();
L.savePNG(title, path.join(ASSETS, 'title.png'));
L.savePNG(ending, path.join(ASSETS, 'ending.png'));

// ---------- art.js ----------
const ART = {
  tiles: { src: 'assets/tiles.png', size: 16, cols: TILE_COLS, defs: T.defs },
  sprites: {},
  font: { src: 'assets/font.png', cw: F.CW, ch: F.CH, cols: F.COLS, chars: F.CHARS },
  images: { title: 'assets/title.png', ending: 'assets/ending.png' },
};
for (const name of Object.keys(SPRITES)) {
  const s = SPRITES[name];
  ART.sprites[name] = { src: s.src, w: s.w, h: s.h, cols: s.cols, anims: s.anims };
}
function fmt(o) {
  // JSON legível com arrays numéricos numa linha só
  return JSON.stringify(o, null, 2)
    .replace(/\[\s+([\d,\s]+?)\s+\]/g, (m, inner) => '[' + inner.replace(/\s+/g, ' ').replace(/ ,/g, ',') + ']')
    .replace(/\{\s+("(?:f|anim)": \[[^\]]*\],)\s+("fps": [\d.]+)\s+\}/g, '{ $1 $2 }')
    // só ASCII no arquivo (funciona mesmo se a página não declarar UTF-8)
    .replace(/[\u0080-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}
const header = '// GERADO por game/tools/art/build.js - nao edite a mao (rode: node game/tools/art/build.js)\n' +
  '// Indice de quadro i -> coluna i % cols, linha floor(i / cols). Animacoes *_right sao espelhadas pelo motor.\n';
fs.writeFileSync(path.join(GAME, 'js', 'art.js'), header + 'window.ART = ' + fmt(ART) + ';\n');

// ---------- prévias de revisão ----------
function anims(name) { const s = SPRITES[name]; const o = {}; for (const k in s.anims) o[k] = s.anims[k].f.map((i) => s._frames[i]); return o; }
function pvSprite(pv, name, filter) { const a = anims(name); for (const k in a) if (!filter || filter(k)) pv.row(name + ' ' + k, a[k]); }

let pv = new Preview('LIA (hero) - 4x e 1x sobre grama, gruta e areia');
pvSprite(pv, 'hero'); pv.save(path.join(PREV, 'hero.png'));
pv = new Preview('PIPO (8x8)', { scale: 8 }); pvSprite(pv, 'pipo'); pv.save(path.join(PREV, 'pipo.png'));
for (const grp of [['tereza', 'bento', 'mira', 'juca'], ['nino', 'vesper_human', 'villager_a', 'villager_b']]) {
  pv = new Preview('NPCs: ' + grp.join(', '));
  for (const id of grp) {
    const a = anims(id);
    pv.row(id + ': idle_down(2) idle_up idle_right', [...a.idle_down, ...a.idle_up, ...a.idle_right]);
    pv.row(id + ': walk_down / walk_up', [...a.walk_down, ...a.walk_up]);
    pv.row(id + ': walk_right', a.walk_right);
  }
  pv.save(path.join(PREV, 'npcs_' + grp[0] + '.png'));
}
pv = new Preview('Inimigos'); for (const n of ['slime', 'bat', 'crab', 'scarab', 'wisp', 'shade']) pvSprite(pv, n); pv.save(path.join(PREV, 'enemies.png'));
pv = new Preview('Chefe vesper_boss (48x48) - 3x', { scale: 3, bgs: ['st1', 'ink3', 'ink1'] }); pvSprite(pv, 'vesper_boss'); pv.save(path.join(PREV, 'boss.png'));
pv = new Preview('Objetos');
for (const n of ['chest', 'block', 'plate', 'brazier', 'bramble', 'door', 'gate', 'seal', 'save_crystal', 'heart_container', 'ember_green', 'ember_blue', 'ember_gold', 'key', 'potion', 'sign', 'orb']) pvSprite(pv, n);
pv.save(path.join(PREV, 'objects.png'));
pv = new Preview('Lente do farol (32x32)', { scale: 4 }); pvSprite(pv, 'lighthouse_lens'); pv.save(path.join(PREV, 'lens.png'));
pv = new Preview('Efeitos e projéteis', { scale: 6 });
for (const n of ['shadow_orb', 'light_bolt', 'spark']) pvSprite(pv, n, (k) => k === 'idle');
pvSprite(pv, 'slash'); pvSprite(pv, 'poof', (k) => k === 'idle'); pvSprite(pv, 'beam');
pv.save(path.join(PREV, 'fx.png'));
pv = new Preview('UI 8x8', { scale: 8 }); pv.row('ui: ' + Object.keys(uiAnims).join(' '), Object.values(uiAnims).map((a) => a[0])); pv.save(path.join(PREV, 'ui.png'));
pv = new Preview('Retratos 32x32', { scale: 5, bgs: ['ink1'] });
const pk = Object.keys(porAnims);
pv.row(pk.slice(0, 5).join(' '), pk.slice(0, 5).map((k) => porAnims[k][0])); pv.row(pk.slice(5).join(' '), pk.slice(5).map((k) => porAnims[k][0]));
pv.save(path.join(PREV, 'portraits.png'));

// tiles: cada tile repetido 3x3 (procura emendas) + folha inteira
{
  const names = Object.keys(T.defs);
  const cols = 6, cw = 3 * 16 * 3 + 8, ch = 3 * 16 * 3 + 14;
  const img = new L.Img(cols * cw, Math.ceil(names.length / cols) * ch, 'ink1');
  names.forEach((n, i) => {
    const d = T.defs[n]; const fr = Array.isArray(d) ? d : d.anim;
    const ox = (i % cols) * cw, oy = Math.floor(i / cols) * ch;
    F.drawText(img, ox + 2, oy + 2, n + (Array.isArray(d) ? ' x' + fr.length : ' anim ' + fr.length), 'st4');
    const blk = new L.Img(48, 48);
    for (let ty = 0; ty < 3; ty++) for (let tx = 0; tx < 3; tx++) L.blit(blk, T.list[fr[(tx + ty * 2) % fr.length]], tx * 16, ty * 16);
    L.blit(img, L.scale(blk, 3), ox + 2, oy + 11);
  });
  L.savePNG(img, path.join(PREV, 'tiles_3x3.png'));
  L.savePNG(L.scale(tilesImg, 4), path.join(PREV, 'tiles_sheet.png'));
}
// fonte: folha ampliada + frase de teste
{
  const img = new L.Img(330, 130, 'ink2');
  F.drawText(img, 4, 4, 'Fonte 6x8 - todos os glifos:', 'yel');
  const chars = [...F.CHARS];
  for (let i = 0; i < chars.length; i += 40) F.drawText(img, 4, 16 + (i / 40) * 10, chars.slice(i, i + 40).join(''), 'wht');
  F.drawText(img, 4, 60, 'Vó Tereza: "Lia, a chama Lumen se apagou…', 'wht');
  F.drawText(img, 4, 70, 'São três brasas — verde, azul e dourada."', 'wht');
  F.drawText(img, 4, 80, 'AÇÃO! Você ganhou ♥ x3. Pegue a poção (C).', 'wht');
  F.drawText(img, 4, 90, 'ÁÀÂÃÉÊÍÓÔÕÚÇ áàâãéêíóôõúç {gjpqy} [0-9]', 'wht');
  F.drawText(img, 4, 104, 'Pipo: Olá! Eu sou o Pipo, o vagalume.', 'grn5', 'ink0');
  L.savePNG(L.scale(img, 3), path.join(PREV, 'font.png'));
}
{
  const img = new L.Img(320, 364, 'ink1');
  L.blit(img, title, 0, 0); L.blit(img, ending, 0, 184);
  L.savePNG(L.scale(img, 2), path.join(PREV, 'title_ending.png'));
}

// ---------- cena de teste: tiles + personagens juntos ----------
const LEGEND = {
  '.': 'grass', ',': 'grass_flowers', d: 'forest_floor', '=': 'path', s: 'sand', T: 'tree', b: 'bush', r: 'rock', F: 'fence',
  '~': 'water', B: 'bridge', H: 'house_wall', R: 'roof', W: 'house_window', D: 'house_door', w: 'shallow_water',
  o: 'wood_floor', O: 'wood_wall', q: 'shelf', C: 'cave_floor', c: 'cave_wall', P: 'ruin_floor', p: 'ruin_wall',
  K: 'tower_floor', k: 'tower_wall', S: 'stairs', x: 'void', _: 'carpet', m: 'mushrooms', g: 'grave', l: 'lava_crack', u: 'cliff',
};
function tileFrame(name, x, y, t) {
  const d = T.defs[name];
  if (Array.isArray(d)) return T.list[d[(x * 7 + y * 13) % d.length]];
  return T.list[d.anim[t % d.anim.length]];
}
function scene(t) {
  const img = new L.Img(320, 180, 'ink0');
  const panels = [
    ['RRRR', 'HWDH', '.,..', '..=.', 'gT=.', ',.=,', 'F.=b', 'ss=s', 'ssBw', 'swBw', 'ww~~', '~~~~'],
    ['TTTT', 'TddT', 'dmdd', 'ddd.', 'Tdbd', 'dddd', 'dd=d', 'TdTd', 'dddd', 'bd,d', 'TTdd', 'TTTT'],
    ['cccc', 'cCCc', 'CCCC', 'CrCC', 'CCCC', 'CwwC', 'CCCC', 'cCCc', 'CCCx', 'CCxx', 'cCCc', 'cccc'],
    ['pppp', 'pPPp', 'PPPP', 'PPsP', 'ssss', 'sPPs', 'PPPP', 'pPPp', 'PPlP', 'ssss', 'PPPP', 'pppp'],
    ['kkkk', 'kKKk', 'K__K', 'K__K', 'KSKK', 'KKKK', 'KllK', 'KKKK', 'xKKx', 'oOqO', 'oooo', 'kkkk'],
  ];
  panels.forEach((rows, p) => rows.forEach((r, ty) => [...r].forEach((ch, tx) => {
    L.blit(img, tileFrame(LEGEND[ch], tx + p * 4, ty, t), p * 64 + tx * 16, ty * 16);
  })));
  const put = (name, anim, tx, ty, i, flip) => {
    const s = SPRITES[name]; const fr = s._frames[s.anims[anim].f[(i || 0) % s.anims[anim].f.length]];
    const x = tx * 16 + 8 - Math.floor(fr.w / 2), y = ty * 16 + 16 - fr.h;
    L.blit(img, fr, x, y, { flip });
  };
  put('tereza', 'idle_down', 0, 2, t); put('hero', 'walk_down', 1, 3, t); put('mira', 'walk_right', 3, 4, t, true);
  put('chest', 'closed', 3, 2); put('sign', 'idle', 0, 5); put('crab', 'walk', 1, 8, t); put('villager_b', 'idle_down', 3, 3, t);
  put('juca', 'idle_down', 5, 3, t); put('slime', 'hop', 6, 5, t); put('bramble', 'idle', 7, 6); put('ember_green', 'idle', 5, 8, t);
  put('pipo', 'idle', 6, 7, t); put('nino', 'walk_right', 4, 9, t);
  put('bat', 'fly', 9, 2, t); put('wisp', 'float', 10, 4, t); put('orb', 'on', 9, 6, t); put('save_crystal', 'idle', 10, 6, t);
  put('ember_blue', 'idle', 8, 7, t); put('hero', 'attack_right', 9, 7, t);
  put('scarab', 'walk', 13, 2, t); put('seal', 'closed', 13, 0); put('brazier', 'lit', 12, 5, t); put('block', 'idle', 14, 5);
  put('plate', 'up', 15, 6); put('ember_gold', 'idle', 13, 9, t); put('bento', 'idle_down', 15, 8, t);
  put('shade', 'walk_down', 16, 5, t); put('vesper_boss', 'idle', 18, 4, t); put('gate', 'closed', 17, 1); put('door', 'locked', 18, 0);
  put('vesper_human', 'idle_down', 19, 7, t); put('heart_container', 'idle', 16, 10, t);
  return img;
}
{
  const s0 = scene(0);
  L.savePNG(s0, path.join(PREV, 'scene_test_1x.png'));
  const strip = new L.Img(320, 180 * 2 + 4, 'ink1');
  L.blit(strip, s0, 0, 0); L.blit(strip, scene(1), 0, 184);
  L.savePNG(L.scale(strip, 3), path.join(PREV, 'scene_test.png'));
}

const nSprites = Object.keys(SPRITES).length;
console.log('arte gerada: ' + nSprites + ' sprites, ' + T.list.length + ' tiles, ' + [...F.CHARS].length + ' glifos, 2 imagens.');
