'use strict';
// Lia (heroína) e NPCs humanos.
const L = require('./lib');
const { makeHumanoid } = require('./humanoid');

// ---------------- LIA ----------------
const HERO_MAP = {
  H: 'red3', o: 'org', d: 'red2',          // cabelo ruivo
  s: 'skin2', k: 'skin1', e: 'ink1',       // pele, olhos
  T: 'teal2', t: 'teal3', U: 'teal1',      // capa azul-petróleo
  w: 'st4', W: 'st3',                      // camisa clara
  b: 'brn1', y: 'sand1', Y: 'yel',         // cinto, latão, brilho da lanterna
};
const HERO = {
  name: 'hero', map: HERO_MAP, legTop: 11,
  down: [
    '................',
    '................',
    '.....HoHHHd.....',
    '....HooHHHHd....',
    '....HoHHHHHd....',
    '....HHHHHHHd....',
    '....Hsessekd....',
    '....Hsessekd....',
    '....dksssskd....',
    '....tTTyTTTU....',
    '...tTTwwwwWTU...',
    '..ytTbbbybbTU...',
    '..YtTwwwwwWTU...',
    '................',
    '................',
    '................',
  ],
  up: [
    '................',
    '................',
    '.....HoHHHd.....',
    '....HooHHHHd....',
    '....HoHHHHHd....',
    '....HHHHHHHd....',
    '....HHHHHHdd....',
    '....dHHHHddd....',
    '.....dkkkkd.....',
    '....tTTTTTTU....',
    '...tTTTTTTTTU...',
    '...tTTTUTTTTUy..',
    '...UTTTUTTTUUY..',
    '................',
    '................',
    '................',
  ],
  right: [
    '................',
    '................',
    '.....HoHHHd.....',
    '....HooHHHHH....',
    '....HoHHHHHHH...',
    '....HHHHHHHHd...',
    '....dHkssses....',
    '....dHksssess...',
    '....dHkssssk....',
    '.....tTTwwk.....',
    '....tTTTwwwW....',
    '....tTTTbbyb....',
    '....UTTTwwYW....',
    '................',
    '................',
    '................',
  ],
  legs: {
    down: [{ x: 5, w: 2, c: 'ink3', foot: 'brn2' }, { x: 9, w: 2, c: 'ink2', foot: 'brn1' }],
    up: [{ x: 5, w: 2, c: 'ink3', foot: 'brn2' }, { x: 9, w: 2, c: 'ink2', foot: 'brn1' }],
    side: { near: { c: 'ink3', foot: 'brn2' }, far: { c: 'ink2', foot: 'brn1' }, x: 7 },
  },
};

// lâmina curta: lista de pontos da lâmina (do cabo para a ponta), guarda e mão
function blade(img, from, to, guard, hand) {
  const pts = L.linePoints(from[0], from[1], to[0], to[1]);
  pts.forEach(([x, y], i) => img.set(x, y, i === pts.length - 1 ? 'wht' : 'st4'));
  for (const g of guard) img.set(g[0], g[1], 'sand1');
  if (hand) img.set(hand[0], hand[1], 'skin2');
}

function buildHero() {
  const h = makeHumanoid(HERO);
  const F = h._front, S = h._side;
  const out = {
    idle_down: h.idle_down, idle_up: h.idle_up, idle_right: h.idle_right,
    walk_down: h.walk_down, walk_up: h.walk_up, walk_right: h.walk_right,
  };
  // ataque: preparação -> golpe -> extensão (corpo acompanha 1px, com pausa no fim)
  out.attack_down = [
    F('down', -1, [14, 14], (img, b) => blade(img, [12, 8 + b], [12, 4 + b], [[11, 9 + b], [13, 9 + b]], [12, 10 + b])),
    F('down', 0, [14, 14], (img, b) => blade(img, [12, 12], [14, 14], [[12, 11], [11, 12]], [11, 11])),
    F('down', 1, [14, 14], (img, b) => blade(img, [7, 13], [7, 15], [[6, 12], [8, 12]], [7, 11])),
  ];
  out.attack_up = [
    F('up', 0, [14, 14], (img) => blade(img, [12, 11], [12, 14], [[11, 10], [13, 10]], [12, 9])),
    F('up', 0, [14, 14], (img) => blade(img, [12, 7], [14, 5], [[11, 7], [12, 8]], [11, 8])),
    F('up', -1, [14, 14], (img, b) => blade(img, [11, 4 + b], [11, 1 + b], [[10, 5 + b], [12, 5 + b]], [11, 6 + b])),
  ];
  out.attack_right = [
    S('idle', 0, (img) => blade(img, [5, 8], [3, 5], [[5, 9], [6, 8]], [6, 9])),
    S('idle', 0, (img) => blade(img, [11, 7], [14, 4], [[10, 7], [11, 8]], [10, 8])),
    S('idle', 0, (img) => { blade(img, [12, 10], [15, 10], [[12, 9], [12, 11]], [11, 10]); }),
  ];
  // ataque para a direita: o corpo avança 1px no último quadro
  out.attack_right[2] = L.shift(out.attack_right[2], 0, 0);

  const HURT = HERO.down.slice();
  HURT[6] = '....Hsssssskd....'.slice(0, 16);
  HURT[6] = '....Hssssskd....';
  HURT[7] = '....Heesseekd....'.slice(0, 16);
  HURT[7] = '....Heessekd....';
  HURT[8] = '....dksseskd....';
  const hurtDef = Object.assign({}, HERO, { name: 'hero_hurt', down: HURT });
  const hh = makeHumanoid(hurtDef);
  out.hurt = [hh._front('down', -1, [14, 14], (img, b) => {
    img.set(2, 9 + b, 'skin2'); img.set(13, 9 + b, 'skin2');
    img.set(2, 10 + b, 'teal3'); img.set(13, 10 + b, 'teal1');
  })];

  const GET = HERO.down.slice();
  GET[1] = '...s........k...';
  GET[2] = '..sk.HoHHHd.sk..';
  GET[3] = '..skHooHHHHdsk..';
  GET[4] = '..skHoHHHHHdsk..';
  GET[5] = '..skHHHHHHHdsk..';
  GET[6] = '..tTHsessekdTU..';
  GET[7] = '..tTHsessekdTU..';
  GET[8] = '..tTdkseeskdTU..';
  GET[9] = '..ttTTTyTTTTUU..';
  const getDef = Object.assign({}, HERO, { name: 'hero_get', down: GET });
  out.item_get = [makeHumanoid(getDef)._front('down', 0, [14, 14])];
  return out;
}

// ---------------- NPCs ----------------
const E16 = '................';
function rows(list) { // completa até 16 linhas
  const r = list.slice();
  while (r.length < 16) r.push(E16);
  return r;
}
const LEGS = (cN, cF, fN, fF, xl, xr, sx) => ({
  down: [{ x: xl, w: 2, c: cN, foot: fN }, { x: xr, w: 2, c: cF, foot: fF }],
  up: [{ x: xl, w: 2, c: cN, foot: fN }, { x: xr, w: 2, c: cF, foot: fF }],
  side: { near: { c: cN, foot: fN }, far: { c: cF, foot: fF }, x: sx },
});

const NPCS = {};

NPCS.tereza = {
  map: { g: 'st4', G: 'st3', q: 'st2', s: 'skin2', k: 'skin1', e: 'ink1',
    r: 'red3', R: 'red2', X: 'red1', D: 'st1', d: 'ink3', 1: 'st2', b: 'brn3', C: 'brn2' },
  legTop: 13, legs: LEGS('brn2', 'brn1', 'brn2', 'brn1', 5, 9, 8),
  down: rows([E16, E16,
    '......gGGq......',
    '.....gGGGGq.....',
    '....gGGGGGGq....',
    '....Gssssssq....',
    '....Gsessesq....',
    '....qksssskq....',
    '.....kssssk.....',
    '..bbrRRRRRRX....',
    '..srRRRRRRRRX...',
    '..C1DrRRRRXDd...',
    '..C1DDDRXDDDd...',
    '..C1DDDDDDDDd...',
    '..C.............']),
  up: rows([E16, E16,
    '......gGGq......',
    '.....gGGGGq.....',
    '....gGGGGGGq....',
    '....GGGGGGGq....',
    '....GGGGGGqq....',
    '....qGGGGGqq....',
    '.....kkkkkk.....',
    '....rRRRRRRXbb..',
    '...rRRRRRRRRXs..',
    '...1rRRRRRRXdC..',
    '...1DRRRRRXDdC..',
    '...1DDDRXDDDdC..',
    '.............C..']),
  right: rows([E16, E16,
    '.....gGq........',
    '....gGGGGGq.....',
    '....GGGGGGss....',
    '....GGqksses....',
    '....GGqksssss...',
    '.....qqksssk....',
    '......kkkk......',
    '.....rRRRRRXbb..',
    '....rRRRRRRRXs..',
    '....1DrRRRXDdC..',
    '....1DDRXDDDdC..',
    '....1DDDDDDDdC..',
    '.............C..']),
};

NPCS.bento = {
  map: { a: 'ink3', A: 'ink2', b: 'ink1', s: 'skin2', k: 'skin1', l: 'sand2', e: 'ink0',
    w: 'st2', W: 'st1', v: 'ink3', P: 'brn3', p: 'brn2' },
  legTop: 12, legs: LEGS('brn1', 'brn0', 'ink2', 'ink1', 5, 9, 7),
  down: rows([E16, E16,
    '.....sllssk.....',
    '....slsssssk....',
    '....sssssssk....',
    '....sbbssbbk....',
    '....ssessesk....',
    '....kAAssAAk....',
    '....aAAAAAAb....',
    '..wWWaAAAAbWWv..',
    '.swWWPaAAbPWWvk.',
    '.skWPPPPPPPpWkk.',
    '.kk.PPPPPPPp.kk.']),
  up: rows([E16, E16,
    '.....sllssk.....',
    '....slsssssk....',
    '....sssssssk....',
    '....kssssskk....',
    '....aAAAAAAb....',
    '.....kssssk.....',
    '...wwWWWWWWvv...',
    '..wWpWWWWWWpWv..',
    '.swWWpWWWWpWWvk.',
    '.skWWWppppWWWkk.',
    '.kk.WWWWWWWv.kk.']),
  right: rows([E16, E16,
    '.....sllss......',
    '....slsssss.....',
    '....ssssssss....',
    '....skssssbb....',
    '....aAksssess...',
    '....aAkAAAAAA...',
    '....bAAAAAAAA...',
    '...wWWWAAAAAb...',
    '...wWWskPPPPv...',
    '...wWWskPPPPp...',
    '....WWkkPPPPp...']),
};

NPCS.mira = {
  map: { y: 'sand2', Y: 'sand1', h: 'brn4', z: 'red2', N: 'brn2', n: 'brn1',
    s: 'skin2', k: 'skin1', e: 'ink1', w: 'teal4', W: 'teal3', O: 'yel', Q: 'org' },
  legTop: 12, legs: LEGS('yel', 'org', 'brn2', 'brn1', 5, 9, 7),
  down: rows([E16, E16, E16,
    '......yYYh......',
    '.....zzzzzz.....',
    '..yyYYYYYYYYhh..',
    '....NssssskN....',
    '....NsessekN....',
    '...nNksssskNn...',
    '...nwwOwwOWWn...',
    '...swOOOOOOWs...',
    '...kOOOOOOOQk...',
    '....OOOQQOOQ....']),
  up: rows([E16, E16, E16,
    '......yYYh......',
    '.....zzzzzz.....',
    '..yyYYYYYYYYhh..',
    '....NNNNNNNn....',
    '....NNNNNNnn....',
    '...nNNNNNNnnn...',
    '...nwwOwwOWWn...',
    '...swwOWWOWWs...',
    '...kOOOOOOOQk...',
    '....OOOQQOOQ....']),
  right: rows([E16, E16, E16,
    '.....yYYh.......',
    '.....zzzzz......',
    '..yyYYYYYYYYhh..',
    '....nNNkssss....',
    '....nNNksesss...',
    '...nnNNksssk....',
    '...n.wwOwwW.....',
    '.....wOOskO.....',
    '.....OOOskQ.....',
    '.....OOOOOQ.....']),
};

NPCS.juca = {
  map: { m: 'grn3', M: 'grn2', V: 'grn1', X: 'grn0', b: 'st4', B: 'st3', q: 'st2', o: 'brn4', O: 'brn3',
    k: 'skin1', e: 'ink0', s: 'skin2', C: 'brn2', r: 'red3', R: 'red2', Z: 'red1', w: 'st4' },
  legTop: 13, legs: LEGS('brn2', 'brn1', 'brn2', 'brn1', 5, 9, 7),
  down: rows([
    '..rZ............',
    '.rwRZ.mMMV......',
    '..C..mMMMMV.....',
    '..C.mMMMMMMV....',
    '..C.mMXXXXMV....',
    '..C.mMekkeMV....',
    '..C.mMbBBqMV....',
    '..smMbBBBBqMV...',
    '..CmMMbBBqMMV...',
    '..CmMMMbqMMMV...',
    '..CmoOOOOOOOV...',
    '..CmMMVMOMVMV...',
    '..CmMMVMMMVMV...',
    '..CVVVVVVVVVV...',
    '..C.............']),
  up: rows([
    '............rZ..',
    '......mMMV.rwRZ.',
    '.....mMMMMV..C..',
    '....mMMMMMMV.C..',
    '....mMMMMMMV.C..',
    '....mMMMMMMV.C..',
    '....mMMVMMMV.C..',
    '...mMMMVMMMMVs..',
    '...mMMMVMMMMVC..',
    '...mMMMVMMMMVC..',
    '...moOOOOOOOVC..',
    '...mMMVMOMVMVC..',
    '...mMMVMMMVMVC..',
    '...VVVVVVVVVVC..',
    '.............C..']),
  right: rows([
    '............rZ..',
    '......mMMV.rwRZ.',
    '.....mMMMMM..C..',
    '....mMMMMMMM.C..',
    '....mMMMMXXX.C..',
    '....mMMMXkek.C..',
    '....mMMMXbBBqC..',
    '...mMMMMbBBBBs..',
    '...mMMMMMbBBqC..',
    '...mMMMMMMbqVC..',
    '...moOOOOOOOVC..',
    '...mMMVMMMVMVC..',
    '...mMMVMMMVMVC..',
    '...VVVVVVVVVVC..',
    '.............C..']),
};

NPCS.nino = {
  map: { n: 'brn3', N: 'brn2', b: 'brn1', s: 'skin2', k: 'skin1', e: 'ink1',
    w: 'st4', W: 'st3', v: 'blu2', V: 'blu1', P: 'ink3', p: 'ink2' },
  legTop: 12, legs: LEGS('skin2', 'skin1', 'red2', 'red1', 5, 9, 7),
  down: rows([E16, E16, E16, E16,
    '.....nnNNNb.....',
    '....nNNNNNNb....',
    '....NNsNNsNb....',
    '....Nsessesb....',
    '.....kssssk.....',
    '....wwwwwwwW....',
    '...svvvvvvvVs...',
    '...kwwwwwwwWk...',
    '....PPPPPPPp....']),
  up: rows([E16, E16, E16, E16,
    '.....nnNNNb.....',
    '....nNNNNNNb....',
    '....NNNNNNNb....',
    '....NNNNNNbb....',
    '.....kkkkkk.....',
    '....wwwwwwwW....',
    '...svvvvvvvVs...',
    '...kwwwwwwwWk...',
    '....PPPPPPPp....']),
  right: rows([E16, E16, E16, E16,
    '.....nnNNN......',
    '....nNNNNNNN....',
    '....NNNNNNsN....',
    '....NNkssess....',
    '.....bksssk.....',
    '.....wwwwwW.....',
    '.....vvsvvV.....',
    '.....wwkwwW.....',
    '.....PPPPPp.....']),
};

NPCS.vesper_human = {
  map: { g: 'st3', G: 'st2', q: 'st1', s: 'st4', k: 'st3', y: 'yel',
    c: 'pur3', C: 'pur2', V: 'pur1', D: 'ink2', d: 'ink3' },
  legTop: 12, legs: LEGS('ink3', 'ink2', 'ink2', 'ink1', 5, 9, 8),
  down: rows([E16,
    '.....gGGGGq.....',
    '....gGGGGGGq....',
    '....gGGGGGGq....',
    '....Gssssskq....',
    '....Gsyssykq....',
    '....qGksskGq....',
    '...cCqGkkGqCV...',
    '...cCCDDDDCCV...',
    '..cCCCDddDCCCV..',
    '..cCCVDDDDVCCV..',
    '..cCCVDDDDVCCV..',
    '..VCCVDDDDVCVV..']),
  up: rows([E16,
    '.....gGGGGq.....',
    '....gGGGGGGq....',
    '....GGGGGGGq....',
    '....GGGGGGqq....',
    '....GGGGGGqq....',
    '....qGGGGGqq....',
    '...cCqqGGqqCV...',
    '...cCCCCCCCCV...',
    '..cCCCCCCCCCCV..',
    '..cCCCVCCCCCCV..',
    '..cCCCVCCCVCCV..',
    '..VCCCVCCCVCVV..']),
  right: rows([E16,
    '.....gGGGG......',
    '....gGGGGGGG....',
    '....GGGGGGGG....',
    '....GGGqksss....',
    '....GGGqksyss...',
    '....qGGqkssk....',
    '....cqqCCCCV....',
    '...cCCCCDDdV....',
    '..cCCCCCDDdV....',
    '..cCCCCVDDdV....',
    '..cCCCCVDDdV....',
    '..VCCCCVDDdV....']),
};

NPCS.villager_a = {
  map: { n: 'brn3', N: 'brn2', b: 'brn1', s: 'skin2', k: 'skin1', e: 'ink1',
    g: 'grn4', G: 'grn3', V: 'grn2', z: 'brn1' },
  legTop: 12, legs: LEGS('brn2', 'brn1', 'ink2', 'ink1', 5, 9, 7),
  down: rows([E16, E16,
    '.....nNNNNb.....',
    '....nNNNNNNb....',
    '....NNNNNNNb....',
    '....Nssssssb....',
    '....Nsessesb....',
    '....bksssskb....',
    '.....kssssk.....',
    '....gGGGGGGV....',
    '...sgGGGGGGVs...',
    '...kzzzzzzzzk...',
    '....gGGGGGGV....']),
  up: rows([E16, E16,
    '.....nNNNNb.....',
    '....nNNNNNNb....',
    '....NNNNNNNb....',
    '....NNNNNNNb....',
    '....NNNNNNbb....',
    '....bNNNNNbb....',
    '.....kkkkkk.....',
    '....gGGGGGGV....',
    '...sgGGGGGGVs...',
    '...kzzzzzzzzk...',
    '....gGGGGGGV....']),
  right: rows([E16, E16,
    '.....nNNNN......',
    '....nNNNNNN.....',
    '....NNNNNNNN....',
    '....NNNkssss....',
    '....NNNksses....',
    '....bNNksssss...',
    '.....bNksssk....',
    '.....gGGGGV.....',
    '.....gGskGV.....',
    '.....zzkzzz.....',
    '.....gGGGGV.....']),
};

NPCS.villager_b = {
  map: { r: 'red3', R: 'red2', X: 'red1', A: 'ink2', a: 'ink3', s: 'skin2', k: 'skin1', e: 'ink1',
    b: 'blu3', B: 'blu2', P: 'blu1', w: 'st4', W: 'st3' },
  legTop: 13, legs: LEGS('brn2', 'brn1', 'brn2', 'brn1', 5, 9, 7),
  down: rows([E16, E16,
    '.....rRRRRX.....',
    '....rRRRRRRX....',
    '....RRRRRRRX....',
    '....Assssssa....',
    '....Asessesa....',
    '....aksssska....',
    '.....kssssk.....',
    '....bBBBBBBP....',
    '...sbBwwwwBPs...',
    '...kbBwwwwBPk...',
    '...bBBWWWWBPP...',
    '...bBBBBBBBPP...']),
  up: rows([E16, E16,
    '.....rRRRRX.....',
    '....rRRRRRRX....',
    '....RRRRRRRX....',
    '....RRRRRRXX....',
    '....AAARRAAA....',
    '....aAAAAAAa....',
    '.....kkkkkk.....',
    '....bBBBBBBP....',
    '...sbBBBBBBPs...',
    '...kbBWWWWBPk...',
    '...bBBBBBBBPP...',
    '...bBBBBBBBPP...']),
  right: rows([E16, E16,
    '.....rRRRRX.....',
    '....rRRRRRRX....',
    '....RRRRRRRR....',
    '....AAAkssss....',
    '....AAAksses....',
    '....aAAksssss...',
    '.....aAksssk....',
    '.....bBBBBP.....',
    '.....bBskwW.....',
    '.....bBkwwW.....',
    '....bBBBWWWP....',
    '....bBBBBBBP....']),
};

function buildNPC(id) {
  const def = Object.assign({ name: id }, NPCS[id]);
  const h = makeHumanoid(def);
  return {
    idle_down: [h.idle_down[0], h.idle_down_breath],
    idle_up: h.idle_up, idle_right: h.idle_right,
    walk_down: h.walk_down, walk_up: h.walk_up, walk_right: h.walk_right,
  };
}

module.exports = { buildHero, buildNPC, NPCS, HERO };

