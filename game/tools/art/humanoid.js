'use strict';
// Gerador de personagens humanoides 16x16 a partir de mapas de caracteres do tronco/cabeça.
// As pernas são desenhadas por código (para o ciclo de andar alternar os pés corretamente)
// e o contorno seletivo é aplicado no fim.
const L = require('./lib');

// Ciclo de andar de 4 quadros: contato E, passagem (corpo 1px acima), contato D, passagem.
// down/up: pernas verticais; "bottom" = última linha do pé (13 = pé levantado).
const WALK_DOWN = [
  { bob: 0, feet: [14, 13] },
  { bob: -1, feet: [14, 14] },
  { bob: 0, feet: [13, 14] },
  { bob: -1, feet: [14, 14] },
];

function drawLegsFront(img, legs, feet, top) {
  legs.forEach((lg, i) => {
    for (let y = top; y <= feet[i]; y++) for (let x = lg.x; x < lg.x + lg.w; x++)
      img.set(x, y, y === feet[i] ? lg.foot : lg.c);
  });
}

// perfil (virado para a direita): near = perna do lado de cá (clara), far = de lá (escura)
// pose: 'stride' (passo largo), 'pass' (pernas juntas, um pé levantado)
function drawLegsSide(img, spec, frame, top) {
  const { near, far, x } = spec; // x = coluna da perna "parada"
  const leg = (lg, lx, bottom, toe) => {
    for (let y = top; y <= bottom; y++) for (let i = 0; i < 2; i++) img.set(lx + i, y, y === bottom ? lg.foot : lg.c);
    if (toe) img.set(lx + 2, bottom, lg.foot);
  };
  if (frame === 0) { leg(far, x - 2, 14, false); leg(near, x + 2, 14, true); }
  if (frame === 1) { leg(far, x, 14, true); leg(near, x - 1, 13, false); }
  if (frame === 2) { leg(near, x - 2, 14, false); leg(far, x + 2, 14, true); }
  if (frame === 3) { leg(near, x, 14, true); leg(far, x - 1, 13, false); }
  if (frame === 'idle') { leg(far, x - 1, 14, false); leg(near, x, 14, true); }
}

// def = { map, down:[rows], up:[rows], right:[rows], legs:{ down:[{x,w,c,foot}...], up:..., side:{near,far,x} }, legTop }
function makeHumanoid(def) {
  const body = {};
  for (const d of ['down', 'up', 'right']) body[d] = L.fromRows(def[d], def.map, def.name + '.' + d);
  const legTop = def.legTop || 11;
  const fin = (img) => (def.noOutline ? img : L.outline(img, def.outlineOpts));

  function frontFrame(dir, bob, feet, extra) {
    const img = new L.Img(16, 16);
    drawLegsFront(img, def.legs[dir], feet, legTop + bob);
    L.blit(img, body[dir], 0, bob);
    if (extra) extra(img, bob);
    return fin(img);
  }
  function sideFrame(frame, bob, extra) {
    const img = new L.Img(16, 16);
    drawLegsSide(img, def.legs.side, frame, legTop + bob);
    L.blit(img, body.right, 0, bob);
    if (extra) extra(img, bob);
    return fin(img);
  }
  const ex = def.extra || {};
  const out = {
    idle_down: [frontFrame('down', 0, [14, 14], ex.down)],
    idle_up: [frontFrame('up', 0, [14, 14], ex.up)],
    idle_right: [sideFrame('idle', 0, ex.right)],
    walk_down: WALK_DOWN.map((f) => frontFrame('down', f.bob, f.feet, ex.down)),
    walk_up: WALK_DOWN.map((f) => frontFrame('up', f.bob, f.feet, ex.up)),
    walk_right: [0, 1, 2, 3].map((i) => sideFrame(i, i % 2 ? -1 : 0, ex.right)),
  };
  // respiração: 2º quadro com o tronco 1px abaixo (pernas encolhem, pés não saem do lugar)
  out.idle_down_breath = frontFrame('down', 1, [14, 14], ex.down);
  out._front = frontFrame; out._side = sideFrame; out._body = body;
  return out;
}

module.exports = { makeHumanoid, drawLegsFront, drawLegsSide, WALK_DOWN };
