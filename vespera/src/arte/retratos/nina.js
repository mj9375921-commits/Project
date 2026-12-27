import { forma, formas, pincel, pinceladas, bola, olho, boca, grupo } from './tracos.js';
import { campo } from './cartaz.js';

const P = { luz: '#eeb27e', base: '#cd8757', meia: '#b36c48', sombra: '#8c4a40', funda: '#552a38' };
const C = { luz: '#a85a48', base: '#5e2b35', sombra: '#3a1a2c' };
const K = { luz: '#ffe48c', base: '#ffc33f', sombra: '#e08c28', funda: '#a9551f' };

const HUMOR = {
  neutro: { cab: 'rotate(-4 100 175)', o: { hi: 7, ho: 7, bi: 4, bo: 5 }, gx: 1, se: [0, 0, 0], sd: [-2, -4, -2], b: { e: -2, d: -4, m: .6, abre: 6, dentes: .62 } },
  feliz: { cab: 'translate(0 -1)rotate(6 100 175)', ri: 1, se: [-3, -4, -1], sd: [-3, -4, -1], b: { e: -5, d: -5, m: -1, abre: 14, dentes: .42, l: 17, r: 18 } },
  serio: { cab: 'translate(0 2)rotate(-8 100 175)', o: { hi: 5.6, ho: 6, bi: 3.6, bo: 4.4 }, gx: -4, se: [3, 1, 0], sd: [3, 1, 0], b: { e: .4, d: .4, m: 0, l: 8, r: 9, li: 3.4 } },
  bravo: { cab: 'translate(0 5)', o: { hi: 3.6, ho: 7, bi: 3.4, bo: 4 }, se: [8, 2, -3], sd: [8, 2, -3], b: { e: 3.4, d: 3.4, m: -2.4, l: 10, r: 11, li: 5 }, bico: 1 },
  triste: { cab: 'translate(0 7)rotate(7 100 175)', o: { hi: 6.4, ho: 4, bi: 3.6, bo: 4.6 }, gy: 1.4, se: [-6, 0, 4], sd: [-6, 0, 4], b: { e: 3.4, d: 3.4, m: -1.4, l: 9, r: 10, li: 5 }, gota: 1 },
  surpreso: { cab: 'translate(0 -4)rotate(-1 100 175)', o: { hi: 9.6, ho: 9.4, bi: 5.6, bo: 6.4 }, ri: 5.6, se: [-7, -9, -5], sd: [-7, -9, -5], b: { e: 1, d: 1, m: -3, abre: 15, dentes: .34, l: 9, r: 10 } },
};

// Nuvem de cachos: arcos encadeados entre os pontos.
const cachos = (p, cor) => {
  const v = p.trim().split(/\s+/).map(q => q.split(',').map(Number));
  let d = `M${v[0]}`;
  for (let i = 1; i <= v.length; i++) {
    const [x0, y0] = v[i - 1], [x, y] = v[i % v.length], r = +(Math.hypot(x - x0, y - y0) * .56).toFixed(1);
    d += `a${r} ${r} 0 0 1 ${x - x0} ${y - y0}`;
  }
  return `<path d="${d}z" fill="${cor}"/>`;
};

export function nina(h) {
  const H = HUMOR[h], b = H.b;
  const fundo = campo('#5b2c66')
    + `<g fill="none" stroke-width="13"><circle cx="100" cy="108" r="150" stroke="#6e3570"/><circle cx="100" cy="108" r="120" stroke="#8e3f72"/><circle cx="100" cy="108" r="91" stroke="#c9506a"/></g>` + bola(100, 108, 72, '#ff8a62');

  const corpo =
    forma('78,150* 76,200* 126,200* 124,150*', P.sombra)
    + forma('58,178 34,196 18,222 8,260* 192,260* 182,222 166,196 142,178', K.base)
    + forma('142,178 166,196 182,222 192,260* 118,260* 124,210', K.sombra)
    + forma('70,172* 50,166 34,178 32,196 48,210 74,214 98,222* 92,196', K.luz)
    + forma('130,172* 150,166 166,178 168,196 152,210 126,214 102,222* 108,196', K.base)
    + forma('152,167 166,178 168,196 152,210 126,214 102,222* 122,206 146,198 156,184', K.sombra)
    + pinceladas([['72,176 78,196 96,218', [0, 3.6, 0]], ['128,176 122,196 104,218', [0, 3.6, 0]]], K.funda)
    + pincel('100,222 99,240 100,260', [1.4, 1.4, 1.4], K.funda)
    + pinceladas([['34,200 20,222 11,252', [0, 2.6, 0]]], '#fff3c4')
    + `<path d="M88 231h22" stroke="#7a3b22" stroke-width="7" stroke-linecap="round"/><path d="M88 229.6h20" stroke="#c9783f" stroke-width="2.4" stroke-linecap="round"/>`
    + `<path d="M50 118q-20 44 2 72t14 62" fill="none" stroke="#2a1730" stroke-width="2"/><path d="M50 118q-20 44 2 72t14 62" fill="none" stroke="#2a1730" stroke-width="6" stroke-dasharray="1.8 2"/>`;

  const olhos = H.ri === 1
    ? pinceladas([['65,111 77,102.4 90,111', [1.6, 4, 1.6]], ['110,111 123,102.4 135,111', [1.6, 4, 1.6]]], '#2a1730')
    : [[77.5, -1, 11], [121.5, 1, 11.6]].map(([x, lado, l]) => olho({ x, y: 109, l, lado, incl: 1.6, cor: '#6d3322', luzIris: '#c57a3c', ri: H.ri || 6.7, gx: H.gx || 0, gy: H.gy || 0, co: 3, asa: 2.4, prega: [3.4, 3.8, 1], corPrega: P.sombra, brilho: 1.15, ...H.o })).join('');
  const janela = b.abre ? `<path d="M${95 - (H.ri === 1 ? 2 : 0)} ${143 + b.m}h6.6v${(b.abre * b.dentes).toFixed(1)}h-6.6z" fill="#3a1024"/>` : '';

  const rosto =
    cachos('78,40 72,24 86,10 104,6 122,12 132,26 126,42 104,50', C.base)
    + cachos('104,48 116,36 118,18 132,26 126,42', C.sombra)
    + pinceladas([['80,32 80,19 91,14', [0, 2.6, 0]], ['92,34 91,24 101,18', [0, 2.6, 0]], ['106,14 116,17 116,26', [0, 2, 0]]], C.luz)
    + cachos('58,74 72,50 100,40 128,50 142,74 150,92 154,116 150,134 138,144 100,120 62,144 50,134 46,116 50,92', C.sombra)
    + `<path d="M82 45q19-8 40 0" stroke="#5fc4bb" stroke-width="6" fill="none" stroke-linecap="round"/>`
    + forma('60,84 56,104 59,124 66,142 80,155 98,161 116,156 131,143 139,125 143,104 140,84 128,62 98,54 70,62', P.base)
    + forma('130,62* 132,82 128,98 135,108 131,124 122,138 118,150 98,161* 116,156 131,143 139,125 143,104 140,84', P.sombra)
    + forma('66,80* 80,66 104,64* 100,80 92,92* 78,88', P.luz)
    + forma('60,122* 72,120 86,126* 82,138 72,144* 64,135', P.luz)
    + oval2(74, 131, 8, 4.6, '#e08a5e') + oval2(118, 131, 6, 4, '#c0704c')
    + (H.bico ? pinceladas([['62,132 66,143 76,146', [0, 2, 0]], ['134,132 130,143 121,146', [0, 2, 0]]], P.sombra) : '')
    + forma('94,104* 97,116 93,124 97,130 104,128 107,123 102,114 101,104*', P.meia)
    + forma('90,125 94,121 101,121 106,124 103,129 97,130.6 92,129', P.base)
    + forma('106,124 103,129 97,130.6 91,128.6* 98,127 101,122*', P.sombra)
    + bola(95.4, 123.4, 2, P.luz)
    + `<path d="M70 122h.1M77 126h.1M84 121h.1M112 122h.1M119 126h.1M126 121h.1" stroke="${P.sombra}" stroke-width="1.9" stroke-linecap="round"/>`
    + olhos
    + pincel([[90, 95 + H.se[0]], [82, 90 + H.se[1]], [73, 90 + H.se[1]], [64, 95 + H.se[2]]], [4, 4.6, 3.6, 0], C.sombra)
    + pincel([[109, 95 + H.sd[0]], [117, 90 + H.sd[1]], [126, 90 + H.sd[1]], [135, 95 + H.sd[2]]], [4, 4.6, 3.6, 0], C.sombra)
    + boca({ x: 98, y: 142, l: 12, r: 13.5, ls: 2.6, li: 4, labioS: '#99453f', labioI: '#d0685a', luz: '#f09a7c', lingua: '#d9586a', sob: P.sombra, meio: janela, ...b })
    + (H.gota ? forma('66,122 63,131 66,135 70,131', '#dcf3f6') : '')
    + cachos('62,88 56,74 68,58 86,50 106,48 126,54 140,68 144,86 134,84 126,70 114,74 104,62 92,72 80,66 74,80', C.base)
    + cachos('126,54 140,68 144,86 134,84 126,70 116,62', C.sombra)
    + pinceladas([['62,78 66,64 78,59', [0, 2.6, 0]], ['84,64 90,55 101,56', [0, 2.4, 0]], ['108,66 114,57 124,62', [0, 2.2, 0]]], C.luz)
    + pincel('74,78 70,88 77,92', [0, 2.6, 0], C.base);

  // Fones de rádio emprestados do avô: grandes demais.
  const fones = `<path d="M47 100C40 20 160 20 153 100" fill="none" stroke="#2a1730" stroke-width="10"/><path d="M47 98C40 20 160 20 153 98" fill="none" stroke="#fff3e2" stroke-width="5.4"/><path d="M118 42.6Q152 52 153 98" fill="none" stroke="#c4a3b8" stroke-width="5.4"/>`
    + forma('52,92 60,90 66,102 66,126 60,138 52,136', '#2a1730') + forma('148,92 140,90 134,102 134,126 140,138 148,136', '#1a0f24')
    + forma('54,90* 40,92 31,104 31,124 40,136 54,138*', '#2a9a9a') + forma('54,112* 31,116 34,130 42,137 54,138*', '#17646f')
    + forma('146,90* 160,92 169,104 169,124 160,136 146,138*', '#17646f') + forma('146,114* 169,117 166,130 158,137 146,138*', '#0f4450')
    + pincel('48,94 38,98 34,110', [0, 3, 0], '#a5e3d8')
    + `<ellipse cx="42" cy="114" rx="5" ry="10" fill="#ff7a5c"/><ellipse cx="158" cy="114" rx="5" ry="10" fill="#b83b5e"/>`;
  return fundo + corpo + grupo(rosto + fones, H.cab);
}
const oval2 = (x, y, rx, ry, cor) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${cor}"/>`;
