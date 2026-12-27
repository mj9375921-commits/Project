import { forma, formas, pincel, pinceladas, bola, olho, boca, grupo } from './tracos.js';
import { raios, campo } from './cartaz.js';

const P = { luz: '#f9c48c', base: '#d99a66', meia: '#bd7a54', sombra: '#93544c', funda: '#5a2b3d' };
const C = { luz: '#9a4f58', base: '#43203a', sombra: '#29122a' };
const O = { luz: '#fff0b8', base: '#ffc93f', sombra: '#d98d1c', funda: '#8f5000' };

const HUMOR = {
  neutro: { cab: 'rotate(3 100 172)', oe: { hi: 4.6, ho: 5, bi: 1.8, bo: 2.4 }, od: { hi: 4.4, ho: 4.8, bi: 1.8, bo: 2.2 }, se: [0, -1, 0], sd: [-1, -3.4, -2], b: { e: -6, d: -4.6, m: 0, abre: 7.6, dentes: .84 } },
  feliz: { cab: 'translate(0 -2)rotate(7 100 172)', oe: { hi: 4, ho: 4.2, bi: .4, bo: .6 }, od: { hi: 3.8, ho: 4, bi: .4, bo: .6 }, se: [-3, -4, -1], sd: [-3, -5, -2], b: { e: -7, d: -6, m: -1.6, abre: 14, dentes: .5, l: 18.5, r: 14 } },
  serio: { cab: 'translate(0 2)', oe: { hi: 4, ho: 4.8, bi: 2.4, bo: 2.8 }, od: { hi: 4, ho: 4.6, bi: 2.4, bo: 2.6 }, se: [3, 1, -1], sd: [3, 1, -1], b: { e: .4, d: .4, m: 0 } },
  bravo: { cab: 'translate(1 5)rotate(-2 100 172)', oe: { hi: 2.4, ho: 5.4, bi: 2, bo: 2.4 }, od: { hi: 2.4, ho: 5.2, bi: 2, bo: 2.4 }, se: [8, 2, -4], sd: [8, 2, -5], b: { e: 4.4, d: 4, m: -2.6, abre: 8, dentes: .74, l: 13, r: 10.4 } },
  triste: { cab: 'translate(0 6)rotate(-6 100 172)', oe: { hi: 3.6, ho: 2.2, bi: 2, bo: 2.6, gy: 1.6 }, od: { hi: 3.6, ho: 2.2, bi: 2, bo: 2.4, gy: 1.6 }, se: [-6, 0, 3], sd: [-6, 0, 3], b: { e: 3.4, d: 3, m: -1 } },
  surpreso: { cab: 'translate(-1 -3)rotate(-3 100 172)', oe: { hi: 8, ho: 8.2, bi: 4.2, bo: 4.8 }, od: { hi: 7.8, ho: 8, bi: 4.2, bo: 4.6 }, se: [-6, -8, -4], sd: [-6, -8, -4], b: { e: 0, d: 0, m: -2, abre: 11, dentes: .3, l: 10, r: 8 } },
};
// Brinco em forma de sol.
const sol = (x, y, cor, luz) => `<circle cx="${x}" cy="${y}" r="9.4" fill="none" stroke="${cor}" stroke-width="5.4" stroke-dasharray="2.5 2.42"/>` + bola(x, y, 6.6, cor) + bola(x - 1, y - 1, 4, luz);

export function zaira(h) {
  const H = HUMOR[h], b = H.b;
  // Zênite: sol a pino com dentes de engrenagem.
  const fundo = campo('#8a4d10') + raios(104, 96, 20, '#a8621a', { gira: 4 }) + `<circle cx="104" cy="96" r="82" fill="none" stroke="#f0a02c" stroke-width="16" stroke-dasharray="16.2 9.56"/>` + bola(104, 96, 78, '#f0a02c') + bola(104, 96, 62, '#ffd877');
  const corpo = forma('66,178* 134,178* 134,262* 66,262*', '#8a2352')
    + forma('80,140* 74,180* 100,232* 130,180* 124,140*', P.base) + forma('80,142* 124,138* 130,180* 102,232* 99,190 82,168*', P.sombra)
    + forma('74,176* 100,226 130,176* 140,200 116,262* 80,262* 62,200', '#8a2352') + forma('101,226* 130,176* 140,200 116,262* 98,262*', '#5a143e')
    // ombreiras de arranha-céu
    + forma('74,176* 52,186 24,190* 6,202 -2,226 -4,260* 100,260* 84,220', O.base)
    + forma('128,176* 150,186 178,190* 194,202 204,226 206,260* 100,260* 118,220', O.sombra)
    + forma('74,176* 48,188* 40,212* 54,214* 48,224* 98,260* 84,220', O.luz) + forma('128,176* 154,188* 162,212* 148,214* 154,224* 102,260* 118,220', '#f0a92c')
    + pincel('50,187 24,191 6,203 -2,232', [0, 3, 3.4, 0], '#fffbe6') + pinceladas([['26,206 30,230 26,258', [0, 2.6, 0]]], O.sombra) + pinceladas([['176,206 172,230 178,258', [0, 3, 0]]], O.funda)
    + bola(100, 254, 5, O.funda) + bola(99.4, 253.4, 3.4, O.luz);

  const rosto =
    forma('64,56* 44,74 36,100 40,130 34,150 46,168 64,160 72,130', C.base) + forma('134,50* 154,74 158,104 152,130 160,150 148,166 134,154 130,120', C.sombra)
    + pinceladas([['48,82 42,104 46,130 42,152', [0, 5, 4, 0]]], C.luz)
    + forma('72,52 64,74 62.6,96 66,118 73,136 84,149 97,157.6 107,158.6 117,154 126,144 132.6,130 138.4,112 140.4,100 137,89 139,72 132,52 112,40 88,42', P.base)
    + forma('128,48* 132,70 129,87 135,99 129,109 124,120 121,134 114,146 107,158.6* 117,154 126,144 132.6,130 138.4,112 140.4,100 137,89 139,72', P.sombra)
    + forma('78,64* 92,55 108,54* 104,68 98,79* 84,77 71,83*', P.luz) + forma('66,101* 80,107 93,113* 86,124 76,129* 68,117', P.luz) + `<ellipse cx="78" cy="124" rx="9" ry="5" fill="#e07f5a" opacity=".6"/>`
    + forma('98,90* 86,84 72,90* 70,101 78,94 88,92 95,96 98,103*', '#c2703f') + forma('110,90* 119,84 131,90* 131,98 122,93 114,95 110,102*', P.sombra)
    + forma('112,91* 111,101 113.4,109 118,116 120.6,120 118,124 111,125* 114,118 111,110 109,101 109,91*', P.sombra)
    + forma('101,121* 106,122.8 112,122.4 118,123.4* 114,127 108,127.8 103,126.4*', P.sombra)
    + pinceladas([['101.6,114 99.4,119.4 102,123.4', [0, 1.7, 0]], ['104.4,124.8 107,123.4 109.4,125.4', [0, 1.6, 0]], ['113,125.4 116,123.8 118,124', [0, 1.5, 0]]], P.funda)
    + pincel('106.6,93 108.4,104 111,112.4 111.4,117.4', [0, 2, 3.8, 0], P.luz)
    + (b.abre && h !== 'surpreso' ? pinceladas([['98,122 88,130 85,141', [0, 1.8, 0]]], P.sombra) : pinceladas([['98,122 91,131 90.6,140', [0, 1.4, 0]]], P.meia))
    + olho({ x: 86.4, y: 98, l: 10.8, lado: -1, incl: 2.6, cor: '#5a3a14', luzIris: '#c9902f', ri: 5.2, gx: .8, co: 3.2, asa: 3.4, prega: [3.8, 4.4, 1.1], corPrega: P.funda, ...H.oe })
    + olho({ x: 120.6, y: 97.6, l: 9, lado: 1, incl: 2.2, cor: '#5a3a14', luzIris: '#c9902f', ri: 4.8, gx: .2, co: 2.8, asa: 2.4, prega: [3.6, 4, 1], corPrega: P.funda, branco: '#f0dccb', ...H.od })
    + pincel([[98.6, 87 + H.se[0]], [90, 81 + H.se[1]], [79, 79.4 + H.se[1]], [68.6, 86 + H.se[2]]], [3.4, 4.4, 3.6, 0], C.base)
    + pincel([[111.4, 86.6 + H.sd[0]], [118.6, 81 + H.sd[1]], [127, 79.8 + H.sd[1]], [134, 85.6 + H.sd[2]]], [3.4, 4.2, 3.2, 0], C.sombra)
    + boca({ x: 109, y: 138.4, l: 16.6, r: 12.4, ls: 3.6, li: 5, labioS: '#b02a3c', labioI: '#e2574b', luz: '#ffb098', lingua: '#c4505f', risco: '#4a1426', sob: P.sombra,
      meio: b.abre && h !== 'surpreso' ? (y => forma([[98.6, y - .3, true], [103.4, y + .6, true], [103.4, y + b.abre * b.dentes * .92, true], [98.9, y + b.abre * b.dentes * .8, true]], '#ffb51f') + bola(100.4, y + 2, .9, '#fff'))(138.8 + b.m + b.e * .13) : '', ...b })
    // cabelo farto, onda de estrela de cinema
    + forma('70,98* 60,90 46,104* 38,84 42,58 58,34 84,20 112,16 138,26 154,48 156,76 146,98* 142,80 134,64 120,54 104,52 92,58 82,70 76,82', C.base)
    + forma('112,16* 138,26 154,48 156,76 146,98* 142,80 134,64 120,54* 132,42 128,26', C.sombra)
    + pinceladas([['46,84 50,58 68,38 94,28', [0, 6, 6, 0]], ['62,84 74,62 92,48 116,40', [0, 4.6, 4.6, 0]]], C.luz)
    + pinceladas([['54,92 62,66 80,48 106,36', [0, 2, 2.4, 0]]], C.sombra) + pinceladas([['132,48 144,58 149,78', [0, 2.6, 0]]], '#6b3148')
    + sol(60, 134, O.base, '#fff3c4');

  // Assine aqui, aqui e aqui.
  const caneta = forma('166,262* 160,246 164,234 174,226 186,224 200,232* 206,262*', P.base) + forma('186,224 200,232* 206,262* 180,262* 184,240', P.sombra)
    + `<g transform="rotate(-38 158 224)"><path d="M148 219h56v11h-56z" fill="#2a1730"/><path d="M148 219h56v3.4h-56z" fill="#7a3f70"/><path d="M144 218.4h7v12.2h-7zM178 218.4h5v12.2h-5z" fill="#ffc93f"/><path d="M144 219.4l-17 5.1 17 5.1z" fill="#fff0b8"/><path d="M144 224.5h-17l17 5.1z" fill="#d98d1c"/><path d="M127 224.5h11" stroke="#2a1730" stroke-width=".9"/></g>`
    + formas(['162,240* 160,230 168,222 180,224 182,230 174,232 170,240', '164,252 164,243 174,236 186,238 186,244 176,247 172,254'], P.luz) + pinceladas([['168,241 176,234 184,232', [0, 1.8, 0]], ['170,255 178,248 188,246', [0, 1.8, 0]]], P.sombra)
    + forma('174,266* 180,254 200,246* 212,252* 212,266*', O.luz);
  return fundo + corpo + grupo(rosto, H.cab) + caneta;
}
