import { forma, formas, pincel, pinceladas, bola, linha, olho, boca, grupo } from './tracos.js';
import { campo } from './cartaz.js';

const P = { luz: '#c98660', base: '#93543f', meia: '#7a4238', sombra: '#562c36', funda: '#331a2c', rim: '#9fdcf2' };
const C = { luz: '#ffffff', base: '#cfdbe6', sombra: '#8fa3bd', funda: '#566a8c' };

// Ela raramente muda de rosto; o barômetro do broche é mais honesto.
const HUMOR = {
  neutro: { cab: 'rotate(1 100 175)', oe: { hi: 4.4, ho: 4.8, bi: 2, bo: 2.8 }, od: { hi: 4.2, ho: 4.6, bi: 2, bo: 2.6 }, se: [0, 0, 0], sd: [0, 0, 0], b: { e: -2, d: -1, m: .6 }, agulha: -20 },
  feliz: { cab: 'translate(0 -1)rotate(5 100 175)', oe: { hi: 3.8, ho: 4, bi: .6, bo: .8 }, od: { hi: 3.6, ho: 3.8, bi: .6, bo: .8 }, se: [-2, -3, 0], sd: [-2, -3, 0], b: { e: -5, d: -4, m: .8, abre: 6, dentes: .8, l: 16, r: 12 }, agulha: 70 },
  serio: { cab: 'translate(0 1)', oe: { hi: 3.8, ho: 4.6, bi: 2.2, bo: 2.6 }, od: { hi: 3.8, ho: 4.4, bi: 2.2, bo: 2.4 }, se: [3, 1, 0], sd: [3, 1, 0], b: { e: .8, d: .8, m: 0 }, agulha: -60 },
  bravo: { cab: 'translate(1 4)rotate(-2 100 175)', oe: { hi: 2.2, ho: 4.8, bi: 1.8, bo: 2 }, od: { hi: 2.2, ho: 4.8, bi: 1.8, bo: 2 }, se: [7, 2, -4], sd: [7, 1, -5], b: { e: 3, d: 2.6, m: -1.4, ls: 2.6, li: 3.4 }, agulha: -125 },
  triste: { cab: 'translate(0 5)rotate(6 100 175)', oe: { hi: 3, ho: 2, bi: 1.8, bo: 2.4, gy: 1.6 }, od: { hi: 3, ho: 2, bi: 1.8, bo: 2.2, gy: 1.6 }, se: [-5, 0, 3], sd: [-5, 0, 3], b: { e: 2.8, d: 2.4, m: -.6 }, agulha: -90 },
  surpreso: { cab: 'translate(-1 -3)rotate(-3 100 175)', oe: { hi: 7.6, ho: 7.8, bi: 4, bo: 4.6 }, od: { hi: 7.4, ho: 7.6, bi: 4, bo: 4.4 }, se: [-5, -7, -3], sd: [-5, -7, -3], b: { e: .6, d: .6, m: -1.6, abre: 8, l: 9, r: 7.5 }, agulha: 125 },
};

export function cassandra(h) {
  const H = HUMOR[h];
  // Auréola de barômetro sobre o Mar de Talos.
  const fundo = campo('#0f5478') + bola(104, 88, 86, '#1b7aa6') + `<circle cx="104" cy="88" r="79" fill="none" stroke="#9fdcf2" stroke-width="9" stroke-dasharray="1.6 14.95"/><circle cx="104" cy="88" r="80" fill="none" stroke="#9fdcf2" stroke-width="5" stroke-dasharray="1 3.189"/>` + bola(104, 88, 66, '#5cc2ea')
    + `<path d="M-30 190q20-14 40 0t40 0 40 0 40 0 40 0 40 0v70H-30z" fill="#0b3f5c"/><path d="M-30 206q20-14 40 0t40 0 40 0 40 0 40 0 40 0" stroke="#5cc2ea" stroke-width="2.4" fill="none"/>`;
  const corpo =
    forma('78,184* 52,196 28,204 12,222 4,260* 200,260* 192,222 176,204 150,196 124,184*', '#1a6c96')
    + forma('124,184* 150,196 176,204 192,222 200,260* 112,260* 116,214', '#0c3e5c')
    + pincel('50,197 28,205 12,223 6,250', [0, 2.4, 3, 0], P.rim)
    + forma('80,140* 78,200* 124,200* 122,140*', P.base) + forma('80,142* 122,136* 124,200* 104,200* 98,184 80,168*', P.sombra)
    + forma('70,160* 82,186 100,196 118,186 134,158* 140,196 128,214 100,222 74,214 62,196', '#2f93c4')
    + forma('134,158* 140,196 128,214 100,222* 100,196* 118,186', '#12557c')
    + pincel('70,160 64,180 63,198', [0, 3, 0], '#d8f1fb') + pincel('134,158 139,178 139,196', [0, 2, 0], '#5cc2ea')
    + formas(['62,206* 40,216* 66,260* 96,260*'], '#2f93c4') + formas(['138,206* 160,216* 136,260* 104,260*'], '#12557c');
  const broche = bola(100, 212, 13, '#8a4f1c') + bola(100, 212, 11.6, '#ffc44d') + bola(100, 212, 8.8, '#fff8ec')
    + `<circle cx="100" cy="212" r="7.2" fill="none" stroke="#6a4c68" stroke-width="2" stroke-dasharray=".7 3.07"/><path d="M99 212.6l1-7.4 1 7.4z" fill="#b83b5e" stroke="#b83b5e" stroke-width=".7" transform="rotate(${H.agulha} 100 212)"/>` + bola(100, 212, 1.5, '#2a1730');

  const rosto =
    forma('64,60* 50,84 50,112 58,130* 74,120 72,80', C.funda) + forma('128,40* 144,60 148,86 146,108 138,118* 132,90', C.funda)
    + forma('70,54 63,76 62,96 66,118 73,136 84,150 98,159 108,160 118,155 127,145 133,130 138.6,112 140.6,99 137,88 139,72 132,52 112,40 86,42', P.base)
    + forma('128,48* 132,70 129,86 135,98 129,109 124,120 121,134 114,147 108,160* 118,155 127,145 133,130 138.6,112 140.6,99 137,88 139,72', P.sombra)
    + forma('78,66* 92,56 108,55* 104,68 98,79* 84,77 72,83*', P.luz) + forma('66,100* 80,106 93,112* 86,124 76,128* 68,116', P.luz)
    + forma('98,89* 86,84 73,89* 71,100 78,93 88,91 95,95 98,102*', P.meia) + forma('110,89* 119,84 130,89* 130,98 122,92 114,94 110,101*', P.sombra)
    + forma('111,89* 110.4,100 112,109 110,114.6 105,114 101,118* 103.4,107 103.6,98 103,90*', P.meia)
    + forma('112,90* 111,100 113.6,109 117.6,116 120.4,120 118,123.4 112,124.6* 114,118 111,110 109,100 109,90*', P.sombra)
    + forma('101,120.6* 106,122.4 112,122 118,123* 114,126.6 108,127.4 103,126*', P.sombra)
    + pinceladas([['102,114 99.6,119 102,123', [0, 1.8, 0]], ['104.4,124.4 107,123 109.4,125', [0, 1.6, 0]], ['113,125 116,123.4 118,123.6', [0, 1.5, 0]]], P.funda)
    + pincel('106.8,92 108.6,103 111,112 111.4,117', [0, 2, 3.6, 0], P.luz)
    + pinceladas([['99,122 92,131 91.6,140', [0, 1.4, 0]]], P.meia) + forma('102,151* 109,149 115,151* 112,155.6 106,156', P.luz)
    + olho({ x: 86.6, y: 97, l: 10.4, lado: -1, incl: 3, cor: '#2c4a5c', luzIris: '#7fb8cc', ri: 5, gx: .9, co: 3, asa: 3.4, prega: [3.8, 4.2, 1.1], corPrega: P.funda, branco: '#f4f0ea', brancoS: '#b9a3ac', ...H.oe })
    + olho({ x: 120.6, y: 96.6, l: 8.6, lado: 1, incl: 2.6, cor: '#2c4a5c', luzIris: '#7fb8cc', ri: 4.6, gx: .2, co: 2.6, asa: 2.4, prega: [3.6, 4, 1], corPrega: P.funda, branco: '#ddd2d2', brancoS: '#98818f', ...H.od })
    + pincel([[98.6, 86 + H.se[0]], [90, 80 + H.se[1]], [79, 78.4 + H.se[1]], [69.6, 84.6 + H.se[2]]], [2.4, 3.2, 2.6, 0], P.funda)
    + pincel([[111.4, 85.6 + H.sd[0]], [118, 80 + H.sd[1]], [126, 78.8 + H.sd[1]], [133, 84.6 + H.sd[2]]], [2.4, 3, 2.4, 0], '#1f1020')
    + boca({ x: 109, y: 138, l: 14.6, r: 11, ls: 3.4, li: 5, labioS: '#8a2348', labioI: '#b83b5e', luz: '#ef8b9a', risco: '#3a0f28', sob: P.sombra, ...H.b })
    // onda prateada
    + forma('70,92* 62,102 64,116 60,130 48,136* 42,122 48,108 42,92 46,70 58,46 80,28 108,24 130,34 142,54 143,78* 134,66 122,58 108,60 94,68 82,72 74,80', C.base)
    + forma('108,24* 130,34 142,54 143,78* 134,66 122,58 108,60* 122,46 120,32', C.sombra)
    + forma('70,92* 62,102 64,116 60,130 48,136* 56,122 52,110 56,96 66,82 84,68', C.sombra)
    + pinceladas([['47,88 50,66 66,44 92,31', [0, 5.6, 6, 0]], ['60,84 72,64 90,54 114,48', [0, 4, 4, 0]], ['46,130 52,116 47,102', [0, 3, 0]]], C.luz)
    + pinceladas([['54,92 62,68 82,48 110,38', [0, 2.2, 2.2, 0]], ['78,72 94,60 114,54', [0, 1.8, 0]], ['128,44 137,56 139,70', [0, 2, 0]]], C.funda)
    + bola(70, 130, 3.6, '#f6ecef') + bola(69, 129, 1.4, '#fff');
  return fundo + corpo + grupo(rosto, H.cab) + broche;
}
