import { forma, formas, pincel, pinceladas, pts, olho, boca, grupo } from './tracos.js';

// Rosto paramétrico para delegados e capitães, com a mesma luz e os mesmos planos do elenco principal.
export const PELES = {
  clara: { luz: '#ffe6d2', base: '#f5c3a3', meia: '#df9c86', sombra: '#b86f6e', funda: '#74384f', labio: '#b85a5c', labio2: '#d98078' },
  rosada: { luz: '#ffdcc4', base: '#efad8c', meia: '#d68873', sombra: '#a95d60', funda: '#6a3148', labio: '#a84a50', labio2: '#cc6e68' },
  trigo: { luz: '#ffddb0', base: '#e8b07c', meia: '#cc8e64', sombra: '#a0625a', funda: '#5f3049', labio: '#a04a4c', labio2: '#c66d60' },
  oliva: { luz: '#f5c48c', base: '#d39a66', meia: '#b67a50', sombra: '#8a5249', funda: '#52293c', labio: '#96443f', labio2: '#bb6552' },
  parda: { luz: '#e3a06a', base: '#b87048', meia: '#97573d', sombra: '#6f3b3a', funda: '#432133', labio: '#823539', labio2: '#ad5a4a' },
  negra: { luz: '#bf7c55', base: '#874c39', meia: '#6d3a34', sombra: '#4d2732', funda: '#2e172a', labio: '#6d2a3a', labio2: '#a04a4c' },
  retinta: { luz: '#a06650', base: '#663a36', meia: '#532e33', sombra: '#3a1e2c', funda: '#241123', labio: '#5a2436', labio2: '#8f434c' },
};

const BASES = {
  frente: {
    contorno: '58,70 55,94 55.6,118 58,137 69,153 86,162 100,164 114,162 131,153 142,137 145,118 145,94 142,70 122,46 78,46',
    sombra: '130,54* 134,76 130,90 136,102 132,118 128,132 127,146 117,156 100,164* 114,162 131,153 142,137 145,118 145,94 142,70',
    testa: '66,76* 74,62 100,58* 98,74 90,84* 76,82', face: '58,108* 70,108 82,114* 80,126 68,132* 60,122',
    cavE: '62,91* 76,85 90,89* 92,100 82,93 68,95*', cavD: '110,89* 124,85 138,90* 134,97 120,93 108,100*',
    bolsas: ['66,106 77,110.6 88,106', '112,106 123,110.6 134,106.4'], sulcos: ['84,123 75,132 74,143', '117,123 126,132 127,143'],
    lado: '101,88* 100,102 98,112 104,118 110,119 107,108 105,98 107,89*', ponta: '87,120 91,113 100,111 109,113 113.6,120 109,126 100,128 91,126',
    baixo: '108,112.6* 113.6,120 109,126 100,128 89,125.4* 97,124 104,119', brilhoN: '93.6,114.6 99,112.6 101,117 95,119.4',
    narinas: ['91.6,125.6 95,123.4 97.4,126.2', '103.4,126.2 106.4,123.4 109.4,125'], queixo: '88,152 100,156 113,151', cn: 100,
    orelhas: ['56,92 48,88 45,100 49,114 57,120 62,110', '144,92 152,88 155,100 151,114 143,120 138,110'],
    olhos: [[78, 99, 10.2, -1, 0], [122, 99, 10.2, 1, 1]], sobr: [[90, 81, 72, 63], [110, 119, 128, 137]], ys: [86, 81.6, 87], boca: [100, 140, 15, 15.5],
  },
  esq: {
    contorno: '66,56 61,74 62,88 59.4,100 61.4,116 67,132 74,145 84,155 94,159 107,156 121,146 131,132 137,116 140,98 140,76 130,54 110,40 86,40',
    sombra: '126,46* 129,64 124,79 126.5,90 131.5,101 126,114 118,127 114,140 106,151 94,159* 107,156 121,146 131,132 137,116 140,98 140,76*',
    testa: '66,72* 78,58 100,56* 96,68 88,77* 76,74', face: '61.4,103* 71,105 82,110* 79,120 70,128* 64,118',
    cavE: '70,88* 80,84 90,87* 91,96 87,100* 86,93 78,89', cavD: '101,88* 113,83 125,89* 128,99* 121,91 111,89 104,94 102,101*',
    bolsas: ['70,102 78,106 87,102', '103,102.6 113,107 123,102.4'], sulcos: ['79.6,122 74.6,131 75.4,140', '105.4,121.6 112,130 111.4,141'],
    lado: '96,88* 93.6,99 91.6,108 93,113.6 99,113 103,117.6* 100.6,106 99.4,96 102,89*', ponta: '93,115.4 99,113 103.4,118 102.6,123* 97,121.8',
    baixo: '82.6,120.4* 87,122 92,121.6 97,121.8 103,122.8* 100,126 95.6,127.2 90,125.8 86,124.8', brilhoN: '86,113 88.6,111 88,117 85,119',
    narinas: ['86.6,123.6 89.6,122.6 92,124.4', '96.4,125 99.6,123.4 102,123.6'], queixo: '83,151 91,154 100,150', cn: 94,
    orelhas: [null, '136,92 145,87 149.6,95 147,107 141,114 135,106'],
    olhos: [[78, 96, 8.8, -1, 0], [112.6, 96, 10.5, 1, 1]], sobr: [[89, 80, 71, 64.6], [100, 110, 120, 128.6]], ys: [85.6, 81, 85.4], boca: [90, 138, 11.5, 15],
  },
  dir: {
    contorno: '70,54 63,76 62,96 66,118 73,136 84,150 98,159 108,160 118,155 127,145 133,130 138.6,112 140.6,99 137,88 139,72 132,52 112,40 86,42',
    sombra: '128,48* 132,70 129,86 135,98 129,109 124,120 121,134 114,147 108,160* 118,155 127,145 133,130 138.6,112 140.6,99 137,88 139,72',
    testa: '78,66* 92,56 108,55* 104,68 98,79* 84,77 72,83*', face: '66,100* 80,106 93,112* 86,124 76,128* 68,116',
    cavE: '98,89* 86,84 73,89* 71,100 78,93 88,91 95,95 98,102*', cavD: '110,89* 119,84 130,89* 130,98 122,92 114,94 110,101*',
    bolsas: ['77,103.4 87,107.4 96,103', '113,103 121,106.4 129,102.6'], sulcos: ['98,122 91,131 91,140', '120,122 125,130 124,138'],
    lado: '112,90* 111,100 113.6,109 117.6,116 120.4,120 118,123.4 112,124.6* 114,118 111,110 109,100 109,90*', ponta: '101,118 105,113 111,114 114,119 111,124.4 104,124.6',
    baixo: '101,120.6* 106,122.4 112,122 118,123* 114,126.6 108,127.4 103,126*', brilhoN: '108,111 111,113 111.4,118 108.6,117',
    narinas: ['104.4,124.4 107,123 109.4,125', '113,125 116,123.4 118,123.6'], queixo: '100,150 109,154 118,149', cn: 110,
    orelhas: ['66,92 56,87 51.6,96 54,109 61,117 67,108', null],
    olhos: [[86.6, 97, 10.4, -1, 0], [120.6, 96.6, 8.6, 1, 1]], sobr: [[98.6, 90, 79, 69.6], [111.4, 118, 126, 133]], ys: [86, 80, 85], boca: [109, 138, 14, 10.6],
  },
};

export const HUMORES = {
  neutro: { cab: 'rotate(-1.5 100 172)', o: { hi: 4.6, ho: 4.6, bi: 2.6, bo: 3.2 }, s: [0, 0, 0], b: { e: -.8, d: -1.2, m: .5 } },
  feliz: { cab: 'translate(0 -2)rotate(5 100 172)', o: { hi: 4, ho: 3.8, bi: .5, bo: .6 }, s: [-2.4, -3.4, 0], b: { e: -5, d: -5, m: -.6, abre: 9, dentes: .66 } },
  serio: { cab: 'translate(0 2)', o: { hi: 4, ho: 4.4, bi: 2.6, bo: 3 }, s: [3, .6, 0], b: { e: .8, d: .8, m: 0 } },
  bravo: { cab: 'translate(0 5)rotate(1.5 100 172)', o: { hi: 2.6, ho: 5.2, bi: 2.4, bo: 2.8 }, s: [9, 2.4, -3.4], b: { e: 4.6, d: 4.4, m: -2.4, abre: 7, dentes: .46, k: .82 } },
  triste: { cab: 'translate(0 7)rotate(-5 100 172)', o: { hi: 3.8, ho: 2.2, bi: 2.4, bo: 3, gy: 1.6 }, s: [-6, 0, 3.6], b: { e: 3.4, d: 3.2, m: -1, k: .85 } },
  surpreso: { cab: 'translate(0 -3)rotate(-2 100 172)', o: { hi: 8, ho: 7.8, bi: 4.6, bo: 5.2 }, s: [-6, -8, -3.6], b: { e: 1, d: 1, m: -2, abre: 10, dentes: .22, k: .6 } },
};

// larg/mand/alto deformam cabeça, mandíbula e altura do rosto; nariz é a largura do nariz.
export function rosto({ base = 'frente', pele, larg = 1, mand = 1, alto = 1, nariz = 1, idade = 1, iris = ['#4a2f2c', '#9a6440'], sobr, esp = 4,
  labios = 1, ls = 2.4, li = 4, cilio = 2.2, incl = 1, abre = 1, semOlhos, barba, bocaDe, orelhas = true }, h) {
  const B = BASES[base], P = PELES[pele], H = HUMORES[h], bravo = h === 'bravo';
  const fx = (x, y) => 100 + (x - 100) * larg * (1 + (mand - 1) * Math.min(1, Math.max(0, (y - 100) / 36)));
  const fy = y => y > 100 ? 100 + (y - 100) * alto : y;
  const W = p => pts(p).map(([x, y, c]) => [fx(x, y), fy(y), c]);
  const N = p => pts(p).map(([x, y, c]) => [fx(B.cn, y) + (x - B.cn) * nariz, fy(y), c]);
  const [oe, od] = B.orelhas, lab = labios ? [P.labio, P.labio2] : [P.meia, P.meia];
  const escala = H.b.k ?? 1, bc = B.boca, dx = fx(100, 140) - 100;
  return (orelhas && oe ? forma(W(oe), P.base) + pincel(W(base === 'dir' ? '64,95 57,94 58,107' : '55,95 49.6,96 51.6,110'), [0, 2.2, 0], P.sombra) : '')
    + (orelhas && od ? forma(W(od), P.sombra) + pincel(W(base === 'esq' ? '140,95 145,94 142,106' : '145,95 150.4,96 148.4,110'), [0, 2.2, 0], P.funda) : '')
    + forma(W(B.contorno), P.base) + forma(W(B.sombra), P.sombra) + formas([W(B.testa), W(B.face)], P.luz)
    + formas([W(B.cavE), W(B.cavD)], P.meia)
    + pinceladas(B.bolsas.map(q => [W(q), [0, 1.2 + idade, 0]]), P.meia)
    + forma(N(B.lado), P.sombra) + (base === 'esq' ? forma(N(B.ponta), P.meia) : forma(N(B.ponta), P.base)) + forma(N(B.baixo), P.sombra) + forma(N(B.brilhoN), P.luz)
    + pinceladas(B.narinas.map(q => [N(q), [0, 1.8, 0]]), P.funda)
    + (idade || h === 'feliz' ? pinceladas(B.sulcos.map(q => [W(q), [0, .8 + idade * .6, 0]]), P.sombra) : '')
    + (idade > 1 ? pinceladas([[W('76,72 92,69 110,71'), [0, 1.3, 0]], [W('80,78 94,75.6 108,77'), [0, 1.2, 0]]], P.meia) : '')
    + (bravo ? pinceladas([[W([[B.cn - 3, 93], [B.cn - 1.6, 87], [B.cn - 4, 81]]), [0, 1.7, 0]], [W([[B.cn + 4, 93], [B.cn + 3, 87], [B.cn + 6, 81]]), [0, 1.7, 0]]], P.funda) : '')
    + (barba ? barba(W, H, P) : pincel(W(B.queixo), [0, 2.2, 0], P.meia))
    + (semOlhos ? '' : B.olhos.map(([x, y, l, lado, som]) => olho({ x: fx(x, y), y, l: l * larg, lado, incl, cor: iris[0], luzIris: iris[1], ri: l > 9.5 ? 5 : 4.7, gx: .3, co: cilio, asa: cilio - .8,
      prega: [3.8, 4.2, .8 + idade * .3], corPrega: som ? P.funda : P.sombra, ...H.o, hi: H.o.hi * abre, ho: H.o.ho * abre })).join(''))
    + B.sobr.map(q => { const s = H.s, y = B.ys; return pincel([[fx(q[0], 80), y[0] + s[0]], [fx(q[1], 80), y[1] + s[1]], [fx(q[2], 80), y[1] + s[1]], [fx(q[3], 80), y[2] + s[2]]], [esp * .8, esp, esp * .8, 0], sobr); }).join('')
    + (bocaDe ? bocaDe(W, H, P) : boca({ x: bc[0] + dx, y: fy(bc[1]), l: bc[2] * escala * larg, r: bc[3] * escala * larg, ls, li, labioS: lab[0], labioI: lab[1], luz: P.luz, lingua: '#c4505f', risco: P.funda, sob: P.sombra, ...H.b, ...(bravo && { abre: 0, k: 1 }) }));
}
export const cabeca = (dentro, h) => grupo(dentro, HUMORES[h].cab);

export function pescoco(P, w = 24) {
  return forma([[100 - w, 138, true], [100 - w - 1, 174, true], [100 - w * .5, 197], [100, 204], [100 + w * .5, 197], [100 + w + 1, 172, true], [100 + w, 136, true]], P.base)
    + forma([[100 - w, 142, true], [100 + w, 136, true], [100 + w + 1, 172, true], [100 + w * .5, 197], [102, 204, true], [99, 184], [100 - w * .7, 168]], P.sombra);
}
// Ombros com peso: metade clara, metade na sombra e um filete de luz.
export function ombros(base, sombra, filete, k = 1) {
  const X = p => pts(p).map(([x, y, c]) => [100 + (x - 100) * k, y, c]);
  return forma(X('72,172* 50,184 24,194 6,212 -4,262* 204,262* 194,212 176,194 150,184 128,172*'), base)
    + forma(X('128,172* 150,184 176,194 194,212 204,262* 108,262* 122,216'), sombra)
    + pincel(X('49,185 24,195 7,213 -1,244'), [0, 2.6, 3, 0], filete);
}
export const lapelas = (a, b) => forma('72,170* 50,184* 46,206* 58,208* 54,216* 98,262* 80,214', a) + forma('128,170* 150,184* 154,206* 142,208* 146,216* 102,262* 120,214', b);
export const golaAlta = (a, b, luz) => forma('66,164* 58,190 72,210 100,218 128,210 142,190 134,162* 122,184 100,192 78,184', a) + forma('134,162* 142,190 128,210 100,218* 102,192* 122,184', b) + pincel('66,166 60,190 72,208', [0, 2.4, 0], luz);

// Barbas para o rosto de frente. A boca fica por cima da barba e por baixo do bigode.
export const barbaCheia = (B, comp = 0) => W =>
  forma(W([[56, 98, true], [54, 122], [58, 144], [72, 162 + comp * .6], [100, 172 + comp], [128, 162 + comp * .6], [142, 144], [146, 122], [144, 98, true], [138, 114], [128, 122], [114, 124], [100, 123], [86, 124], [72, 122], [62, 114]]), B.base)
  + forma(W([[144, 98, true], [146, 122], [142, 144], [128, 162 + comp * .6], [100, 172 + comp, true], [114, 156], [124, 140], [128, 122], [138, 114]]), B.sombra)
  + pinceladas([[W('57,104 58,130 66,152'), [0, 6, 0]], [W([[82, 150], [86, 160], [96, 168 + comp * .8]]), [0, 2.6, 0]]], B.luz)
  + pinceladas([[W([[116, 152], [114, 160], [106, 168 + comp * .8]]), [0, 2.4, 0]], [W('136,124 134,144 124,158'), [0, 2.6, 0]]], B.funda);
export const bigode = (B, cai = 0, ponta = 0) => W =>
  forma(W([[100, 127, true], [88, 126], [76, 134 + cai], [66 - ponta, 145 + cai - ponta * 1.6, true], [82, 144 + cai], [100, 138, true], [118, 144 + cai], [134 + ponta, 145 + cai - ponta * 1.6, true], [124, 134 + cai], [112, 126]]), B.base)
  + forma(W([[100, 127, true], [112, 126], [124, 134 + cai], [134 + ponta, 145 + cai - ponta * 1.6, true], [118, 144 + cai], [100, 138, true]]), B.sombra)
  + pincel(W([[96, 130], [84, 133 + cai * .4], [73, 141 + cai]]), [0, 2.4, 0], B.luz);
export const bocaBarba = (big) => (W, H, P) => {
  const [[x, y]] = W('100,143'), k = H.b.k ?? 1;
  return boca({ x, y, l: 11 * k, r: 11 * k, ls: 0, li: 4, labioI: P.labio2, luz: P.luz, risco: P.funda, lingua: '#c4505f', ...H.b, ...(H === HUMORES.bravo && { dentes: 0, abre: 6 }) }) + big(W);
};
