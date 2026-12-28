'use strict';
// Paleta única do jogo "A Chama de Lumen" (40 cores).
// Cada rampa vai do escuro (puxando para azul/roxo) ao claro (puxando para amarelo/laranja),
// com saturação maior no meio. Nenhuma rampa muda só a luminosidade.

const COLORS = {
  // cinzas frios -> quentes (pedra, noite, contorno)
  ink0: '#0c0a18', ink1: '#1a1730', ink2: '#29284a', ink3: '#3b4066',
  st1: '#545e86', st2: '#7886a6', st3: '#a9b5c5', st4: '#dcdccf', wht: '#fffbe8',
  // azul-petróleo (mar, capa da Lia)
  teal1: '#163f4e', teal2: '#1d6470', teal3: '#2f8f8a', teal4: '#5fbaa2', teal5: '#a8e2bc',
  // verdes (grama, bosque)
  grn0: '#142c2c', grn1: '#1d4838', grn2: '#2c6a3a', grn3: '#52953a', grn4: '#8fbf4c', grn5: '#cfe27a',
  // marrons -> areia (madeira, couro, terra, arenito)
  brn0: '#2c1828', brn1: '#4b2830', brn2: '#773e33', brn3: '#a5623b', brn4: '#cc8f4e',
  sand1: '#e2b66a', sand2: '#f3dc9a',
  // vermelho -> fogo (xale, telhado, corações, chama)
  red1: '#7a2137', red2: '#b5373a', red3: '#e2643c', org: '#f2983c', yel: '#ffd256',
  // pele
  skin1: '#c47a5a', skin2: '#eab087',
  // roxo (Vesper, sombra)
  pur1: '#422a63', pur2: '#6a4192', pur3: '#9a6bc0',
  // azul (brasa azul, cristal, vidro)
  blu1: '#2b5596', blu2: '#4d97dc', blu3: '#9fdaf2',
};

const NAMES = Object.keys(COLORS);

// Rampas (escuro -> claro). Uma cor pode aparecer em mais de uma rampa.
const RAMPS = {
  gray: ['ink0', 'ink1', 'ink2', 'ink3', 'st1', 'st2', 'st3', 'st4', 'wht'],
  teal: ['ink1', 'teal1', 'teal2', 'teal3', 'teal4', 'teal5'],
  green: ['grn0', 'grn1', 'grn2', 'grn3', 'grn4', 'grn5'],
  brown: ['brn0', 'brn1', 'brn2', 'brn3', 'brn4', 'sand1', 'sand2', 'wht'],
  fire: ['brn0', 'red1', 'red2', 'red3', 'org', 'yel', 'wht'],
  skin: ['brn1', 'brn2', 'skin1', 'skin2', 'sand2'],
  purple: ['ink0', 'ink1', 'pur1', 'pur2', 'pur3', 'wht'],
  blue: ['ink1', 'ink3', 'blu1', 'blu2', 'blu3', 'wht'],
};

// Rampa "principal" de cada cor (usada pelo contorno seletivo) e cores de contorno.
const PRIMARY = {};
for (const n of RAMPS.gray) PRIMARY[n] = 'gray';
for (const n of ['teal1', 'teal2', 'teal3', 'teal4', 'teal5']) PRIMARY[n] = 'teal';
for (const n of RAMPS.green) PRIMARY[n] = 'green';
for (const n of ['brn0', 'brn1', 'brn2', 'brn3', 'brn4', 'sand1', 'sand2']) PRIMARY[n] = 'brown';
for (const n of ['red1', 'red2', 'red3', 'org', 'yel']) PRIMARY[n] = 'fire';
for (const n of ['skin1', 'skin2']) PRIMARY[n] = 'skin';
for (const n of ['pur1', 'pur2', 'pur3']) PRIMARY[n] = 'purple';
for (const n of ['blu1', 'blu2', 'blu3']) PRIMARY[n] = 'blue';

// contorno: lado da sombra (baixo/direita) e lado da luz (cima/esquerda)
const OUTLINE = {
  gray: { dark: 'ink0', light: 'ink2' },
  teal: { dark: 'ink1', light: 'teal1' },
  green: { dark: 'grn0', light: 'grn1' },
  brown: { dark: 'brn0', light: 'brn1' },
  fire: { dark: 'brn0', light: 'red1' },
  skin: { dark: 'brn1', light: 'brn2' },
  purple: { dark: 'ink0', light: 'ink1' },
  blue: { dark: 'ink1', light: 'ink3' },
};

const INDEX = {};
NAMES.forEach((n, i) => { INDEX[n] = i; });

function hexToRgb(h) {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}
const RGB = NAMES.map((n) => hexToRgb(COLORS[n]));

function idx(name) {
  if (typeof name === 'number') return name;
  if (name === null || name === undefined) return -1;
  const i = INDEX[name];
  if (i === undefined) throw new Error('cor fora da paleta: ' + name);
  return i;
}
function nameOf(i) { return NAMES[i]; }
// passo na rampa (positivo = mais claro); fica no limite da rampa
function step(name, n, rampName) {
  const r = RAMPS[rampName || PRIMARY[name]];
  let i = r.indexOf(name);
  if (i < 0) throw new Error('cor ' + name + ' não está na rampa ' + rampName);
  i = Math.max(0, Math.min(r.length - 1, i + n));
  return r[i];
}

module.exports = { COLORS, NAMES, RAMPS, PRIMARY, OUTLINE, RGB, idx, nameOf, step };
