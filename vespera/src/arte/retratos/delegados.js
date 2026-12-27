import { forma, formas, pincel, pinceladas, bola, linha, grupo } from './tracos.js';
import { raios, campo } from './cartaz.js';
import { rosto, cabeca, pescoco, ombros, lapelas, golaAlta, PELES, HUMORES, bigode, bocaBarba } from './rosto.js';

const V = { a: '#23502c', b: '#3b7136', c: '#5f9c4e', d: '#8fd184', e: '#cdeeb0' };

// Ilhas Cardume: pescadora de braços cruzados, macacão de galochas.
export function cardume(h) {
  const P = PELES.oliva, peixe = (x, y) => `M${x} ${y}q9-8 20 0l6-5v10l-6-5q-11 8-20 0z`;
  let d = ''; for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) d += peixe(-14 + i * 46 + (j % 2) * 22, 14 + j * 32);
  return campo(V.b) + `<path d="${d}" fill="${V.c}"/>` + bola(100, 96, 70, V.d)
    + ombros('#fff3e2', '#cfb0b8', '#ffffff', 1.02) + `<path d="M30 203q18 8 36 10M170 203q-18 8-36 10" stroke="#2c5c86" stroke-width="6.4" fill="none"/>` + pescoco(P, 27)
    + forma('70,166* 65,180 80,199 100,206 120,199 135,180 130,164* 118,190 100,197 82,190', '#2c5c86') + forma('130,164* 135,180 120,199 100,206* 100,197* 118,190', '#1c3a5e')
    // macacão de borracha: peitilho, alças e reflexo molhado
    + formas(['44,184* 61,179* 84,212* 66,216*', '62,201* 138,201* 150,262* 50,262*'], '#ff9a3c') + formas(['156,184* 134,216* 116,212* 139,179*', '108,201* 138,201* 150,262* 108,262*'], '#cf6226')
    + `<path d="M61 204.8h78" stroke="#8a3f24" stroke-width="2"/>` + pincel('69,213 64,234 62,256', [0, 5, 0], '#ffd9a0') + pincel('50,186 58,196 68,209', [0, 2.6, 0], '#ffd9a0') + bola(73, 208, 4.6, '#fff3e2') + bola(127, 208, 4.6, '#e0c4bc')
    + '<g transform="translate(0 -8)">' + forma('180,226* 197,240 196,256 150,256 96,246 70,240* 74,226* 100,228 150,232 172,224', '#cfb0b8')
    + forma('20,226* 2,240 6,256 50,260 110,250 140,240* 134,226* 104,230 60,236 32,226', '#fff3e2') + pinceladas([['8,238 40,248 90,242', [0, 6, 0]]], '#2c5c86') + forma('58,250 100,242 136,238* 140,240* 112,251 62,260', '#dfc6c8')
    + forma('132,225* 146,220 160,222 168,230 160,240 146,243 137,241*', P.base) + pinceladas([['150,223 154,231 152,240', [0, 1.6, 0]], ['159,225 161,231 158,238', [0, 1.6, 0]]], P.sombra) + '</g>'
    + cabeca(forma('136,80* 156,96 150,120 158,142 148,150* 134,130', '#3a2430')
      + rosto({ base: 'esq', pele: 'oliva', larg: 1.08, mand: 1.14, nariz: 1.15, idade: 2, iris: ['#3d2a20', '#8f6436'], sobr: '#3a2430', esp: 4.8, li: 3.6, ls: 2 }, h)
      + forma('60,82* 74,68 100,60 126,66 142,84* 138,60 100,50 66,60', '#4a2f38')
      + forma('54,80* 50,54 66,28 98,16 130,24 150,50 148,84* 128,62 100,55 74,62', '#e2574b') + forma('110,17* 130,24 150,50 148,84* 128,62 112,56* 126,40', '#9c2f52')
      + forma('146,76* 164,82 172,98* 156,96 146,88', '#9c2f52') + pincel('57,68 60,48 76,30 98,21', [0, 4.6, 4, 0], '#ffa08a')
      + `<path d="M70 50h.1M84 36h.1M88 52h.1M102 28h.1M106 44h.1M124 36h.1M128 54h.1M140 56h.1" stroke="#ffe0c0" stroke-width="5" stroke-linecap="round"/>`, h);
}

// Ducado de Salina: medalhas demais, punhos de menos.
export function salina(h) {
  const P = PELES.clara, B = { luz: '#ffffff', base: '#e6dde4', sombra: '#ab9bb2', funda: '#75637f' };
  let med = '';
  [[52, 212, '#e2574b'], [64, 216, '#2c7f86'], [76, 220, '#ffc93f'], [44, 230, '#8a5aa8'], [57, 234, '#ffb36b'], [70, 238, '#b83b5e']].forEach(([x, y, c]) => { med += `<path d="M${x - 3.6} ${y - 10}h7.2v9h-7.2z" fill="${c}"/>` + bola(x, y + 2, 5, '#a8690f') + bola(x - .6, y + 1.4, 3.8, '#ffd877'); });
  return campo(V.a) + raios(100, 100, 16, '#2e6034') + `<path d="M-20 196l34-58 34 58zM150 196l40-76 46 76z" fill="#e8f2e0"/><path d="M14 138l34 58H24zM190 120l46 76h-34z" fill="#a9c6b0"/>` + bola(100, 92, 68, V.c) + bola(100, 92, 56, V.d)
    + ombros('#fbf3e4', '#c9b3c0', '#ffffff', .94) + pescoco(P, 19)
    + golaAlta('#3b7136', '#23502c', V.d) + `<path d="M66 192q34 26 68 0" stroke="#ffd877" stroke-width="2.6" fill="none"/>`
    + forma('128,186* 144,190* 92,262* 70,262*', '#8a5aa8') + forma('134,187.6* 138,188.8* 82,262* 78,262*', '#ffd877') + med
    + `<path d="M18 200h30M20 205h26" stroke="#d98d1c" stroke-width="4"/><path d="M20 208v8M27 208v9M34 208v8M41 208v9" stroke="#ffc93f" stroke-width="2.6" stroke-linecap="round"/>`
    // mão na lapela, punho puído
    + forma('204,262* 206,226* 176,222* 158,236* 166,262*', '#c9b3c0') + forma('160,238* 172,224* 164,214* 150,226*', '#fffaf0') + `<path d="M150 226l-6-3M153 223l-5-5M157 219l-4-7M161 216l-1-7M164 215l3-6M155 230l-8 2" stroke="#fffaf0" stroke-width="1.5" stroke-linecap="round"/>`
    + forma('152,226* 162,216* 152,206 140,204 128,208 130,213 122,214 124,220 132,221 130,227 140,230', P.base) + pinceladas([['131,213 139,214 145,218', [0, 1.6, 0]], ['132,221 139,221 144,224', [0, 1.6, 0]]], P.sombra)
    + cabeca(rosto({ pele: 'clara', larg: .86, mand: .84, alto: 1.05, nariz: .9, idade: 2, iris: ['#4f6b8c', '#a3c0da'], sobr: B.sombra, esp: 3.4, abre: .92,
      barba: W => forma(W('88,150* 100,147 112,150* 110,166 100,184* 90,166'), B.base) + forma(W('100,147* 112,150* 110,166 100,184*'), B.sombra), bocaDe: bocaBarba(bigode(B, -3, 9)) }, h)
      + `<circle cx="119" cy="99" r="12.4" fill="#fff" opacity=".22"/><circle cx="119" cy="99" r="12.4" fill="none" stroke="#c98a1c" stroke-width="2.4"/><path d="M130 105q10 34-4 82" fill="none" stroke="#ffd877" stroke-width="1.4"/>`
      + forma('62,100* 52,92 54,70 62,46 82,28 108,26 130,38 143,62 146,88 138,100* 136,80 128,62 104,52* 84,58 68,72', B.base) + forma('108,26* 130,38 143,62 146,88 138,100* 136,80 128,62 104,52* 122,44', B.sombra)
      + pinceladas([['58,84 62,58 78,38 100,31', [0, 4.6, 4.6, 0]], ['80,54 92,43 110,40', [0, 2.6, 0]]], B.luz) + pincel('72,62 84,46 102,36', [0, 1.8, 0], B.sombra), h);
}

// República de Pomar: agrônoma de chapéu de palha e lápis.
export function pomar(h) {
  const P = PELES.negra;
  let f = ''; for (const [x, y] of [[8, 150], [34, 142], [166, 142], [192, 150], [20, 172], [180, 172]]) f += `<path d="M${x - 1.6} ${y}h3.2v22h-3.2z" fill="#5a3b2a"/>` + bola(x, y, 13, V.b) + bola(x - 4, y - 4, 6, V.c) + `<path d="M${x - 5} ${y + 4}h.1M${x + 5} ${y - 2}h.1M${x + 1} ${y + 7}h.1" stroke="#ff7a5c" stroke-width="4.4" stroke-linecap="round"/>`;
  return campo('#ffe08a') + raios(100, 120, 18, '#ffc93f', { gira: 3 }) + `<path d="M-30 156q60-22 130-14t130 14v110H-30z" fill="${V.d}"/>` + f
    + ombros('#fff3e2', '#cdb0b4', '#ffffff', .9) + pescoco(P, 22) + forma('74,174* 60,186* 78,212* 100,204* 122,212* 140,186* 126,174* 100,198*', '#ffffff') + forma('100,204* 122,212* 140,186* 126,174* 100,198*', '#d8bccb')
    + forma('58,262* 62,222* 138,222* 142,262*', '#3b7136') + forma('104,222* 138,222* 142,262* 104,262*', V.a) + formas(['50,184* 62,182* 74,226* 62,228*'], '#3b7136') + formas(['150,184* 138,182* 126,226* 138,228*'], V.a) + bola(68, 224, 4, '#ffd877') + bola(132, 224, 4, '#c98a1c')
    + cabeca(forma('66,70* 52,90 46,116 52,140 66,148* 72,120', '#2b1626') + pinceladas([['58,94 52,116 57,138', [0, 3.4, 0]]], '#6a3a3e')
      + rosto({ base: 'dir', pele: 'negra', larg: .98, nariz: 1.2, idade: 0, iris: ['#3a2018', '#8a5a30'], sobr: '#2b1626', esp: 3.8, ls: 3.2, li: 5.2, cilio: 2.8, incl: 2, orelhas: false }, h)
      + `<path d="M76 114h.1M81 118h.1M86 114.6h.1M97 112h.1M121 113h.1M125 116h.1" stroke="${P.sombra}" stroke-width="1.8" stroke-linecap="round"/>`
      + '<g transform="translate(0 -7)">' + forma('62,68* 62,42 78,22 104,16 128,24 140,46 142,66*', '#f7cf6a') + forma('110,16.6* 128,24 140,46 142,66* 118,64* 126,42', '#c9862c') + pincel('68,60 70,42 82,28 100,22', [0, 4.6, 4, 0], '#fff0b8')
      + forma('60,58* 100,50 143,56* 144,68* 100,63 60,71*', '#e2574b') + forma('118,51.6* 143,56* 144,68* 118,63.8*', '#9c2f52')
      + forma('100,62 150,60 194,72 206,84* 182,88 146,80 100,76 58,81 20,90 -4,86* 12,74 52,62', '#f7cf6a') + forma('128,60 150,60 194,72 206,84* 182,88 146,80 122,77.4*', '#c9862c')
      + pinceladas([['4,84 40,72 92,67', [0, 3, 0]]], '#fff0b8') + pinceladas([['20,84 56,75 98,71', [0, 1.4, 0]]], '#c9862c') + pinceladas([['122,70 158,72 188,82', [0, 1.6, 0]]], '#8f5a1c')
      + `<g transform="rotate(-24 84 58)"><path d="M58 54h42v5.4h-42z" fill="#2f93c4"/><path d="M58 56.8h42v2.6h-42z" fill="#14688c"/><path d="M58 54l-9 2.7 9 2.7z" fill="#f7e3c8"/><path d="M100 54h5v5.4h-5z" fill="#ff7a5c"/></g></g>`, h);
}

// Cantão de Vidro: o banqueiro cujos olhos ninguém viu.
export function vidro(h) {
  const P = PELES.rosada, y = { neutro: 0, feliz: -1.6, serio: 1, bravo: 2.4, triste: 1.6, surpreso: -2 }[h];
  const refl = { neutro: 'M64 104l12-15h7l-14 18zM109 104l12-15h7l-14 18z', feliz: 'M66 103q10-13 22-3l-3 5q-8-6-15 2zM111 103q10-13 22-3l-3 5q-8-6-15 2z', bravo: 'M64 92l26 9-3 7-22-8zM136 92l-26 9 3 7 22-8z', serio: 'M64 97h26v5h-26zM110 97h26v5h-26z', triste: 'M64 105l24-9 2 6-22 8zM136 105l-24-9-2 6 22 8z', surpreso: 'M77 90a9 9 0 1 0 .1 0zM123 90a9 9 0 1 0 .1 0z' }[h];
  return campo('#1d4630') + formas(['-20,-20* 70,-20* 10,120*', '100,-20* 220,-20* 160,70*', '220,40* 220,200* 150,110*', '-20,60* 40,150* -20,230*'], '#2e6a48') + formas(['70,-20* 100,-20* 60,60* 20,100*', '160,70* 220,-10* 220,40* 150,110*', '-20,120* 14,112* 50,200* 0,240*'], '#7fbf98') + formas(['30,-20* 60,-20* -20,80* -20,40*', '200,96* 220,110* 220,240* 170,190*'], '#c9ecd2')
    + ombros('#5c6672', '#343b48', '#c9d4dc', .96) + pescoco(P, 23) + forma('74,174* 100,200* 126,172* 134,196 110,262* 90,262* 66,196', '#fffaf0') + forma('101,201* 126,172* 134,196 110,262* 100,262*', '#c9c0cf') + lapelas('#7a8694', '#454d5c')
    + formas(['100,206* 80,196* 78,216*'], V.c) + formas(['100,206* 120,196* 122,216*'], V.b) + bola(100, 206, 5, V.a) + `<path d="M34 222l22-5 3 12z" fill="#fffaf0"/>`
    + cabeca(rosto({ pele: 'rosada', larg: .96, mand: .9, alto: 1.02, nariz: 1, idade: 2, sobr: '#6f5c68', esp: 3.4, semOlhos: true, labios: 0, ls: 1.4, li: 3 }, h)
      + forma('58,72* 62,44 84,28 112,28 136,42 143,72* 128,58 100,52 74,58', P.base) + forma('112,28* 136,42 143,72* 130,60* 130,44', P.sombra) + forma('70,56 80,40 98,36 100,46 84,56', P.luz) + pincel('84,40 92,37 98,38', [0, 2.4, 0], '#ffffff')
      + forma('60,68* 52,74 51,96 57,104* 61,88', '#a8949c') + forma('141,68* 149,74 150,96 144,104* 139,88', '#6f5c68') + pincel('56,76 53.6,88 56,99', [0, 2, 0], '#e2d4d8')
      + grupo(`<path d="M61 99a16.4 14.6 0 1 0 32.8 0a16.4 14.6 0 1 0-32.8 0zM106.2 99a16.4 14.6 0 1 0 32.8 0a16.4 14.6 0 1 0-32.8 0z" fill="#bfe8d4" stroke="#2a2330" stroke-width="3"/><path d="M93.8 97q6-4 12.4 0M61 96l-7-2M139 96l7-2" fill="none" stroke="#2a2330" stroke-width="2.6"/><path d="M63 104a14.6 12.8 0 0 0 28.6 0zM108.2 104a14.6 12.8 0 0 0 28.6 0z" fill="#7fbf98"/><path d="${refl}" fill="#fff"/>`, `translate(0 ${y})`), h);
}

// Atol de Coral: a linha d'água já chegou aos ombros.
export function coral(h) {
  const P = PELES.parda;
  return campo('#ffc27d') + bola(148, 60, 34, '#fff0c8') + `<path d="M-30 128q18-12 36 0t36 0 36 0 36 0 36 0 36 0 36 0v140H-30z" fill="${V.c}"/><path d="M-30 146q18-12 36 0t36 0 36 0 36 0 36 0 36 0 36 0v120H-30z" fill="#2f7d5c"/><path d="M-30 168q18-12 36 0t36 0 36 0 36 0 36 0 36 0 36 0v100H-30z" fill="#1c5a4e"/>`
    + `<path d="M26 128q-4-34 6-62" stroke="#5a3b2a" stroke-width="5" fill="none"/><path d="M32 66q-22-14-34 4 18-6 34-4zm0 0q-14-26-34-20 22 6 34 20zm0 0q6-26 28-22-20 6-28 22zm0 0q22-10 30 10-14-10-30-10z" fill="${V.a}"/>`
    + ombros('#8fd184', '#3b7136', '#e6f8d8', .88) + pescoco(P, 21)
    + forma('70,172* 48,182 40,206 44,262* 92,262* 88,204', '#ff8a3c') + forma('130,170* 152,182 160,206 156,262* 108,262* 112,204', '#c94f2c') + forma('70,172* 52,182 46,204 52,220 66,200', '#ffb877')
    + `<path d="M41 226h51M108 226h50" stroke="#fff3e2" stroke-width="8"/><path d="M42 248h50M108 248h48" stroke="#5a2233" stroke-width="7"/><path d="M88 226h24M88 248h24" stroke="#5a2233" stroke-width="4"/><path d="M95 242h11v12h-11z" fill="#fff3e2"/>`
    + `<path d="M58 178q-6 20 4 28" fill="none" stroke="#fff3e2" stroke-width="2.6"/>` + bola(64, 208, 4.6, '#ffd060')
    + cabeca(rosto({ base: 'esq', pele: 'parda', larg: .97, mand: .98, nariz: 1.12, idade: 0, iris: ['#38211c', '#8a5a34'], sobr: '#2b1828', esp: 4.6, ls: 2.8, li: 4.8, cilio: 2.4 }, h)
      + `<path d="M61 82a9 9 0 0 1-5-14 10 10 0 0 1 4-16 11 11 0 0 1 12-15 12 12 0 0 1 17-10 13 13 0 0 1 20-1 12 12 0 0 1 18 7 12 12 0 0 1 13 14 11 11 0 0 1 5 17 10 10 0 0 1-2 16l-5 12-4-14a9 9 0 0 1-8-12 10 10 0 0 1-14-6 10 10 0 0 1-15 2 10 10 0 0 1-15 4 9 9 0 0 1-11 7z" fill="#3a2030"/>`
      + `<path d="M127 33a12 12 0 0 1 13 14 11 11 0 0 1 5 17 10 10 0 0 1-2 16l-5 12-4-14a9 9 0 0 1-8-12l-7-9q12-8 8-24z" fill="#231322"/>`
      + pinceladas([['62,62 60,50 70,44', [0, 4, 0]], ['74,42 76,31 88,30', [0, 4, 0]], ['82,52 88,42 98,44', [0, 4, 0]], ['98,34 106,25 116,30', [0, 4, 0]], ['108,48 116,40 124,46', [0, 3.6, 0]]], '#e8a24a')
      + bola(140, 114, 2.4, '#fff3e2'), h);
}
