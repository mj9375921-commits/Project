import { forma, formas, pincel, pinceladas, bola, linha } from './tracos.js';
import { raios, campo } from './cartaz.js';
import { rosto, cabeca, pescoco, ombros, lapelas, golaAlta, PELES, barbaCheia, bigode, bocaBarba } from './rosto.js';

const branco = { luz: '#ffffff', base: '#e4dde4', sombra: '#a898b2', funda: '#6f5f7e' };
const louro = { luz: '#f3c882', base: '#c98f4e', sombra: '#8f5a3a', funda: '#5f3630' };
const preto = { luz: '#7a5a6a', base: '#3a2432', sombra: '#241524', funda: '#160c18' };

// Fundos por facção: o mesmo lugar, outro ângulo.
const FUNDO = {
  tal: n => campo('#14688c') + (n ? raios(100, 96, 14, '#1f7ba3', { gira: 8 }) : '') + bola(100, 96, 74, '#3aa3d0') + `<path d="M-30 178q20-14 40 0t40 0 40 0 40 0 40 0 40 0v90H-30z" fill="#0c3e5c"/><path d="M-30 ${n ? 160 : 168}q20-14 40 0t40 0 40 0 40 0 40 0 40 0" stroke="#9fdcf2" stroke-width="3" fill="none"/>`,
  bor: n => campo('#a32031') + bola(n ? 140 : 60, 84, 70, '#d23c48') + `<path d="${n ? 'M-20 190l50-90 36 60 24-34 50 64zM110 190l50-70 60 70z' : 'M-20 190l44-60 30 40 50-90 46 80 30-40 50 70z'}" fill="#7a1530"/>` + `<path d="M24 24h.1M66 14h.1M148 30h.1M182 60h.1M16 76h.1M176 118h.1M22 122h.1M120 12h.1M190 20h.1" stroke="#fff" stroke-width="5.6" stroke-linecap="round"/>`,
  mer: n => campo('#8a4d10') + raios(100, n ? 96 : 200, 22, '#b06c18', { r: 150 }) + `<circle cx="100" cy="96" r="76" fill="none" stroke="#f0a92c" stroke-width="14" stroke-dasharray="14.9 9"/>` + bola(100, 96, 72, '#f0a92c'),
  liv: n => campo('#3b7136') + (n ? raios(100, 220, 16, '#4b8642', { r: 160 }) : '') + bola(100, 96, 72, '#6fb263') + formas([[-72, 0], [-54, 1], [0, 2], [54, 3], [72, 4]].map(([, i]) => { const a = (-162 + i * 36) * Math.PI / 180, cx = 100 + 88 * Math.cos(a), cy = 100 + 88 * Math.sin(a); return Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 3.4 : 8, b = k * Math.PI / 5 - Math.PI / 2; return [cx + r * Math.cos(b), cy + r * Math.sin(b), true]; }); }), '#e6f8d8'),
  sem: n => campo('#38313f') + bola(100, 96, 80, '#57505f') + `<circle cx="100" cy="96" r="80" fill="none" stroke="#b9b0c4" stroke-width="9"${n ? ' stroke-dasharray="70 14"' : ''}/><path d="M-30 186h260v80h-260z" fill="#231f2b"/>`,
};

// Quepe de marinha mercante.
const quepe = (copa, som, luz, faixa, ouro, selo = '') =>
  forma('58,72* 42,56 46,34 70,20 102,16 132,21 154,36 158,56 142,72*', copa) + forma('108,16* 132,21 154,36 158,56 142,72* 110,66* 124,40', som) + pincel('48,56 50,38 72,25 98,21', [0, 4.6, 4.6, 0], luz)
  + forma('58,58* 80,53 100,51.6 120,53 142,58* 143,73* 120,68 100,66 80,68 57,73*', faixa) + `<path d="M59 66.6q41-14 82 0" stroke="${ouro}" stroke-width="2.6" fill="none"/>`
  + forma('56,72* 80,66 100,64.6 120,66 144,72* 136,83 118,85.6 100,83.4 82,85.6 64,83', '#24192c') + pincel('64,78 82,72 104,71', [0, 2.6, 0], '#7a6a86') + bola(100, 50, 8, ouro) + bola(98.6, 48.6, 3.4, '#fff8e0') + selo;
// Chapéu de pele com abas.
const ushanka = (F, pano, somb) => forma('54,72* 50,44 66,22 100,14 134,22 150,44 146,72* 100,60', pano) + forma('108,14.6* 134,22 150,44 146,72* 114,62* 128,40', somb)
  + formas(['56,64* 40,70 36,96 42,120 54,130* 62,110 64,84'], F.base) + formas(['144,64* 160,70 164,96 158,120 146,130* 138,110 136,84'], F.sombra)
  + forma('44,66 46,48 70,40 100,37 130,40 154,48 156,66 148,78 122,72 100,70 78,72 52,78', F.base) + forma('116,38 130,40 154,48 156,66 148,78 122,72 108,70.4*', F.sombra)
  + pinceladas([['50,62 56,50 78,45', [0, 5, 0]], ['74,64 84,53 100,49', [0, 4, 0]], ['44,82 42,100 49,120', [0, 4, 0]]], F.luz) + pinceladas([['112,64 120,54 134,52', [0, 3.4, 0]], ['136,68 146,60 150,54', [0, 3, 0]]], F.funda);
const gorroLa = (a, b, c, d) => forma('56,66* 52,42 68,20 100,11 132,20 148,42 144,66*', a) + forma('110,12* 132,20 148,42 144,66* 116,62* 126,38', b) + pincel('60,56 60,40 74,24 96,17', [0, 4.6, 4.6, 0], c)
  + forma('52,58* 78,51 100,49.4 122,51 148,58* 149,77* 122,70 100,68 78,70 51,77*', c) + forma('116,50.6* 148,58* 149,77* 116,69*', a) + `<path d="M61 56.6v17M71 54v17M81 52.4v17M91 51.6v17M101 51.2v17M111 51.6v17" stroke="${a}" stroke-width="2"/><path d="M121 52.4v17M131 54.4v17M140 56.8v17" stroke="${b}" stroke-width="2"/>` + (d || '');
const botoes = c => bola(88, 234, 3.4, c) + bola(114, 234, 3.4, c);
const camisa = (a, b) => forma('76,174* 100,200* 126,172* 132,196 108,262* 92,262* 68,196', a) + forma('101,200* 126,172* 132,196 108,262* 100,262*', b);
const divisas = c => `<path d="M12 206l22-10M14 213l22-10" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`;

export const CAPITAES = {
  // Talássia: veterano de barba branca; oficial ruiva que lê as regras em voz alta
  cap_tal1: h => FUNDO.tal(0) + ombros('#1d4f78', '#0f3050', '#9fdcf2', 1.04) + pescoco(PELES.retinta, 27) + camisa('#fffaf0', '#c4bccc') + forma('94,200* 106,200* 110,262* 90,262*', '#14283f') + lapelas('#2d6c9a', '#173e62') + divisas('#ffd060')
    + cabeca(rosto({ pele: 'retinta', larg: 1.03, mand: 1.04, nariz: 1.22, idade: 2, iris: ['#2a1614', '#7a4a30'], sobr: branco.sombra, esp: 5, barba: barbaCheia(branco), bocaDe: bocaBarba(bigode(branco)) }, h)
      + formas(['54,66* 51,86 55,104* 62,88'], branco.base) + formas(['146,66* 149,86 145,104* 138,88'], branco.sombra) + quepe('#fffaf0', '#b9c4d6', '#ffffff', '#173e62', '#ffd060'), h),
  cap_tal2: h => FUNDO.tal(1) + ombros('#1d4f78', '#0f3050', '#9fdcf2', .9) + pescoco(PELES.clara, 20) + golaAlta('#fffaf0', '#b9c4d6', '#ffffff') + formas(['70,196* 100,216* 72,262* 56,262* 50,206*'], '#2d6c9a') + formas(['130,196* 100,216* 128,262* 144,262* 150,206*'], '#173e62') + divisas('#ffd060')
    + cabeca(forma('138,70* 154,84 158,108 150,128 140,120* 134,92', '#8f3526') + bola(152, 124, 15, '#a8402a') + pinceladas([['142,122 150,114 160,118', [0, 3, 0]]], '#e0764a')
      + rosto({ base: 'esq', pele: 'clara', larg: .97, nariz: .92, idade: 0, iris: ['#2f6d6a', '#8fd0b8'], sobr: '#8f3526', esp: 3.6, cilio: 2.8, ls: 2.8, li: 4.4 }, h)
      + `<path d="M68 112h.1M73 116h.1M78 112.4h.1M107 113h.1M112 117h.1M117 112h.1" stroke="#dc8f70" stroke-width="1.9" stroke-linecap="round"/>`
      + forma('62,92* 56,76 60,62* 86,62 72,72', '#c95a36') + forma('142,94* 148,78 142,60* 118,62 136,72', '#8f3526') + quepe('#2d6c9a', '#173e62', '#8fd0ee', '#fffaf0', '#ffd060'), h),

  // Boreal: urso louro de poucas palavras; comandante grisalha que já atravessou gelo pior
  cap_bor1: h => FUNDO.bor(0) + ombros('#6d6274', '#423849', '#e6dde4', 1.06) + pescoco(PELES.rosada, 28) + golaAlta('#8f1f33', '#5a1228', '#ff9a94') + formas(['60,186* 90,218* 84,262* 52,262* 38,206*'], '#8a7f90') + formas(['140,186* 110,218* 116,262* 148,262* 162,206*'], '#544a5c') + botoes('#ffd8a0')
    + cabeca(rosto({ pele: 'rosada', larg: 1.05, mand: 1.08, nariz: 1.15, idade: 1, iris: ['#3f6d8c', '#a3d0e6'], sobr: louro.sombra, esp: 6, orelhas: false, barba: barbaCheia(louro, 6), bocaDe: bocaBarba(bigode(louro, 3)) }, h)
      + ushanka({ luz: '#a89aa6', base: '#6f6070', sombra: '#463a4a', funda: '#2c2330' }, '#a82a3c', '#6c1430') + formas(['100,46* 103,54* 111,54* 105,59* 107,67* 100,62* 93,67* 95,59* 89,54* 97,54*'], '#ffd060'), h),
  cap_bor2: h => FUNDO.bor(1) + ombros('#8f1f33', '#5a1228', '#ff9a94', .95) + pescoco(PELES.trigo, 22) + golaAlta('#5d5262', '#392f40', '#b9aebc') + pincel('100,218 100,240 100,262', [1.6, 1.6, 1.6], '#4a0f24') + botoes('#ffd8a0') + divisas('#ffd8a0')
    + cabeca(forma('70,70* 50,86 48,116 56,140 70,144* 72,110', branco.sombra) + pincel('56,92 52,114 58,136', [0, 4, 0], branco.luz)
      + rosto({ base: 'dir', pele: 'trigo', larg: 1.02, mand: 1.06, nariz: 1, idade: 2, iris: ['#33241f', '#7d5a3c'], sobr: '#6f5f7e', esp: 3.8, ls: 2.2, li: 3.6, incl: 2.4, abre: .88, orelhas: false }, h)
      + forma('68,86* 74,72 92,64* 66,60', branco.base) + ushanka({ luz: '#b98a6a', base: '#7a4d42', sombra: '#4d2a30', funda: '#331a24' }, '#5d5262', '#392f40') + bola(100, 55, 6, '#e2574b') + bola(98.6, 53.6, 2.4, '#ffc0b0'), h),

  // Meridiana: bigode de gerente; capitã que fecha negócio antes de atracar
  cap_mer1: h => FUNDO.mer(0) + ombros('#f0dcb4', '#b98f6a', '#ffffff', .96) + pescoco(PELES.oliva, 24) + camisa('#7a1f4a', '#4f1238') + lapelas('#fff3d6', '#cfa87c') + divisas('#c98a1c')
    + cabeca(rosto({ pele: 'oliva', larg: .95, mand: .94, nariz: 1, idade: 1, iris: ['#3a2a14', '#8f6a2c'], sobr: preto.base, esp: 4.6, bocaDe: (W, H, P) => bocaBarba(bigode(preto, -3, 3))(W, H, P) }, h)
      + formas(['57,64* 54,84 58,102* 63,86'], preto.base) + formas(['143,64* 146,84 142,102* 137,86'], preto.sombra) + quepe('#ffd060', '#c98a1c', '#fff3c4', '#5a3410', '#fff0b8'), h),
  cap_mer2: h => FUNDO.mer(1) + ombros('#c9781c', '#8a4a10', '#ffe08a', .9) + pescoco(PELES.negra, 20) + golaAlta('#ffd060', '#c98a1c', '#fff8d8') + pincel('100,218 100,240 100,262', [1.6, 1.6, 1.6], '#6a3408') + botoes('#fff0b8')
    + cabeca(rosto({ base: 'dir', pele: 'negra', larg: .97, nariz: 1.18, idade: 0, iris: ['#32190f', '#8a5228'], sobr: preto.sombra, esp: 3.8, ls: 3.4, li: 5.4, cilio: 3, incl: 2.4 }, h)
      + `<circle cx="58" cy="124" r="6.4" fill="none" stroke="#ffd060" stroke-width="2.8"/>`
      // turbante
      + forma('62,82* 50,58 58,32 84,14 116,14 142,30 150,58 140,80* 124,62 104,56 82,62', '#e2574b') + forma('116,14* 142,30 150,58 140,80* 124,62 110,57* 128,40', '#9c2f52')
      + forma('60,72 76,50 104,30 134,22* 144,34* 118,46 92,62 70,82', '#ffc93f') + forma('118,26 134,22* 144,34* 124,43*', '#c98a1c') + pinceladas([['58,56 66,36 86,22', [0, 4.6, 0]]], '#ffa08a') + pinceladas([['70,70 88,52 112,38', [0, 1.8, 0]]], '#c98a1c') + bola(103, 46, 6.4, '#14688c') + bola(101.6, 44.6, 2.4, '#9fdcf2'), h),

  // Nações Livres: avô de traineira; piloto que aprendeu a remar antes de andar
  cap_liv1: h => FUNDO.liv(0) + ombros('#c9783f', '#8a4a2c', '#ffd0a0', .98) + pescoco(PELES.trigo, 25) + golaAlta('#f7e3c8', '#c9a89c', '#ffffff') + `<path d="M64 196v14M74 202v12M86 206v11M98 207v11M110 207v10M122 203v11M133 196v13" stroke="#d8b8a4" stroke-width="2"/>` + pincel('100,220 100,240 100,262', [1.6, 1.6, 1.6], '#6a3420')
    + cabeca(rosto({ pele: 'trigo', larg: .98, mand: .98, nariz: 1.25, idade: 2, iris: ['#3f6d5a', '#9fd0a8'], sobr: branco.base, esp: 6, abre: .86, bocaDe: bocaBarba(bigode(branco, 5)) }, h)
      + formas(['56,64* 53,86 57,106* 63,88'], branco.base) + formas(['144,64* 147,86 143,106* 137,88'], branco.sombra) + gorroLa('#3b8a4e', '#23502c', '#8fd184', bola(100, 11, 9, '#e6f8d8') + bola(97, 8, 3.6, '#fff')), h),
  cap_liv2: h => FUNDO.liv(1) + ombros('#f2c14a', '#c4802a', '#fff0b8', .88) + pescoco(PELES.parda, 20) + forma('76,174* 100,206* 124,172* 130,192 100,226* 70,192', '#fff3e2') + forma('101,206* 124,172* 130,192 100,226*', '#c9a89c') + pincel('100,224 100,240 100,262', [1.6, 1.6, 1.6], '#8a5210') + botoes('#23502c')
    + cabeca(forma('138,78* 152,96 156,124 164,152 160,184 150,196* 142,174 140,146 132,120', '#2b1626') + pinceladas([['146,110 154,120 148,130', [0, 2.4, 0]], ['148,136 158,146 150,156', [0, 2.4, 0]], ['148,162 158,170 152,180', [0, 2.4, 0]]], '#7a4a48') + formas(['146,184* 162,180* 161,188* 148,192*'], '#ff7a5c')
      + rosto({ base: 'esq', pele: 'parda', larg: .96, nariz: 1.05, idade: 0, iris: ['#38211c', '#9a6238'], sobr: '#2b1626', esp: 4, ls: 2.8, li: 4.6, cilio: 2.8, incl: 2 }, h)
      + forma('62,94* 55,78 60,60* 92,58 74,72', '#3a2030') + forma('140,96* 147,80 142,58* 114,58 134,74', '#2b1626') + pincel('60,80 66,68 80,62', [0, 2.4, 0], '#8a5a50')
      + quepe('#4f9a52', '#23502c', '#b9e8a8', '#2c6a38', '#fff3e2'), h),

  // Sem-Bandeira: ninguém declara a profissão
  cap_sem1: h => FUNDO.sem(0) + ombros('#5d5668', '#393244', '#d6cede', 1) + pescoco(PELES.rosada, 25) + forma('74,172* 100,206* 128,170* 136,194 104,262* 94,262* 64,194', '#8a7f94') + forma('101,206* 128,170* 136,194 104,262* 100,262*', '#5a5066') + formas(['70,172* 48,186* 46,214* 88,262* 98,262* 80,212'], '#7d7489') + formas(['130,170* 152,186* 154,214* 112,262* 102,262* 120,212'], '#4a4356')
    + cabeca(rosto({ pele: 'rosada', larg: 1, mand: 1.03, nariz: 1.05, idade: 1, iris: ['#5a5a3a', '#b0a868'], sobr: '#4a2f34', esp: 5, labios: 0,
      barba: W => forma(W('57,112* 58,138 69,154 86,163 100,165 114,163 131,154 142,138 144,112* 134,124 120,126 100,128 80,126 66,124'), '#8a5a58', 'opacity=".55"') }, h)
      + formas(['57,66* 54,88 58,110* 63,90'], '#4a2f34') + formas(['143,66* 146,88 142,110* 137,90'], '#2f1c26')
      + forma('54,74* 50,46 68,24 100,17 132,24 150,46 146,74* 122,62 100,58 78,62', '#b9b0c4') + forma('110,18* 132,24 150,46 146,74* 122,62 110,59* 126,40', '#776c84') + pincel('58,60 60,42 76,28 98,23', [0, 4.6, 4.6, 0], '#f0eaf4')
      + forma('144,64* 162,68 172,84* 156,84 146,76', '#776c84') + `<path d="M72 46h7v7h-7zM92 34h7v7h-7zM96 48h7v7h-7zM116 40h7v7h-7zM82 30h.1M130 52h7v7h-7z" fill="#4b4453"/>`, h),
  cap_sem2: h => FUNDO.sem(1) + ombros('#4b4453', '#2b2534', '#b9b0c4', .95) + pescoco(PELES.negra, 21) + formas(['64,150* 46,172 42,198 60,220 100,232* 84,204 72,180'], '#6d6478') + formas(['136,148* 154,172 158,198 140,220 100,232* 116,204 128,180'], '#3f3849') + pincel('62,154 48,174 45,198', [0, 3, 0], '#d6cede') + bola(100, 234, 5, '#c9c1d2') + bola(100, 234, 2.4, '#38313f')
    + cabeca(rosto({ base: 'dir', pele: 'negra', larg: 1, mand: 1, nariz: 1.12, idade: 2, iris: ['#3f3a5a', '#a49ac8'], sobr: branco.sombra, esp: 3.8, ls: 2.8, li: 4.6, incl: 2.2 }, h)
      + `<path d="M58 118v7" stroke="#c9c1d2" stroke-width="2"/>` + bola(58, 128, 3.4, '#ffd060')
      // topete grisalho, lados raspados
      + forma('64,92* 58,72 66,54 84,44 124,46 138,58 141,80* 130,62 104,56 80,62', '#5a4a62') + forma('76,62 66,44 76,22 104,12 132,20 146,40 142,60 128,54* 104,56', branco.base) + forma('112,13* 132,20 146,40 142,60 128,54* 112,54.6* 124,36', branco.sombra)
      + pinceladas([['76,50 78,32 100,20', [0, 5, 0]], ['94,50 98,34 116,24', [0, 3.6, 0]]], branco.luz) + pincel('86,54 86,38 106,22', [0, 2, 0], branco.sombra), h),
};
