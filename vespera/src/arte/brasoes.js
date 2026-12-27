// Brasões (64×64) e bandeiras (90×60) das seis facções. Heráldica de cartaz: cada brasão tem
// silhueta externa própria, para se distinguir por forma em 18 px e em preto e branco.
// Borda clara e campo escuro da facção, então o mesmo desenho serve sobre papel e sobre noite. Sem ids.

const n = (v) => +v.toFixed(1);
const CREME = '#fff3e2';
const COR = {
  tal: { e: '#14688c', c: '#5cc2ea', s: '#0e4f6d' },
  bor: { e: '#b32634', c: '#ff7d85', s: '#8a1826' },
  mer: { e: '#8f5f00', c: '#ffc44d', s: '#6d4700' },
  liv: { e: '#3b7136', c: '#8fd184', s: '#2a5527' },
  sem: { e: '#4b4453', c: '#b9b0c4', s: '#38323f' },
  ves: { e: '#6b3d92', c: '#cfa2f0', s: '#502b70' },
};

const p = (d, cor, extra = '') => `<path d="${d}" fill="${cor}"${extra}/>`;
const t = (d, cor, w, extra = '') => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const o = (x, y, r, cor) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${cor}"/>`;
const g = (x, y, k, dentro, giro = 0) => `<g transform="translate(${x} ${y})${giro ? ` rotate(${giro})` : ''} scale(${k})">${dentro}</g>`;
const polar = (r, graus) => { const a = (graus - 90) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; };
const poli = (pts) => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}z`;

// Símbolos centrados na origem
const estrela = (R, cor) => p(poli(Array.from({ length: 10 }, (_, i) => polar(i % 2 ? R * 0.44 : R, i * 36))), cor);
const tridente = (cor) => t('M-12-13v6C-12-1-7 1.500 0 1.500S12-1 12-7v-6M0-13V24', cor, 4.4) + p('M-12-24l5.200 11h-10.400zM12-24l5.200 11H6.800zM0-28l6 14H-6z', cor);
const floco = (cor, w = 2) => t([0, 60, 120, 180, 240, 300].map((a) => {
  const [x, y] = polar(10, a), [a1, b1] = polar(6, a), [a2, b2] = polar(9.500, a - 24), [a3, b3] = polar(9.500, a + 24);
  return `M0 0L${n(x)} ${n(y)}M${n(a2)} ${n(b2)}L${n(a1)} ${n(b1)}L${n(a3)} ${n(b3)}`;
}).join(''), cor, w);
const urso = (cor, sombra, tinta) => o(-13, -13, 6.500, cor) + o(13, -13, 6.500, sombra) + o(-13, -13, 2.800, tinta) + o(13, -13, 2.800, tinta)
  + p('M0-18c10 0 17 6.500 17 15 0 5.500-2 9-5 12.500C9.500 15 5.500 19 0 19S-9.500 15-12 9.500c-3-3.500-5-7-5-12.500 0-8.500 7-15 17-15z', cor)
  + p('M0-18c10 0 17 6.500 17 15 0 5.500-2 9-5 12.500C9.500 15 5.500 19 0 19c3-2 5-6 5-10C5 2 9 0 9-6S5-16 0-18z', sombra)
  + p('M-11.500-3.500l7.500 2.200c-.3 2.300-1.700 3.500-3.700 3.300-2.200-.2-3.700-2-3.800-5.500zM11.500-3.500L4-1.300C4.300 1 5.700 2.200 7.700 2c2.200-.2 3.700-2 3.800-5.500z', tinta)
  + p('M-4.500 7.500h9c0 3-2 5-4.500 5s-4.500-2-4.500-5z', tinta) + t('M0 12v3', tinta, 1.800);
// Metade engrenagem, metade sol: dentes à esquerda, raios à direita
const sol = (R, r) => {
  const d = [`M0 ${-r}`];
  for (let i = 0; i < 5; i++) { const a = 18 + i * 36; d.push(`L${polar(r, a - 13).map(n).join(' ')}L${polar(R, a).map(n).join(' ')}L${polar(r, a + 13).map(n).join(' ')}`); }
  return `${d.join('')}L0 ${r}z`;
};
const engrenagem = (R, r) => {
  const d = [`M0 ${r}`];
  for (let i = 0; i < 4; i++) { const a = 202.500 + i * 45; d.push(`L${polar(r, a - 13).map(n).join(' ')}L${polar(R, a - 9).map(n).join(' ')}L${polar(R, a + 9).map(n).join(' ')}L${polar(r, a + 13).map(n).join(' ')}`); }
  return `${d.join('')}L0 ${-r}z`;
};
const meiaLua = (r, lado) => `M0 ${-r}A${r} ${r} 0 0 ${lado} 0 ${r}z`;
const farol = (cor, sombra, luz, faixa) => p('M-5.500-8h11L9 24H-9z', cor) + p('M1-8h4.500L9 24H1z', sombra) + p('M-6.300 0h12.600l.7 6H-7zM-7.700 12H7.700l.7 6H-8.400z', faixa)
  + p('M-7.500-11h15v3.200h-15z', cor) + p('M-4.500-19h9v8h-9z', luz) + p('M-6.500-19L0-25l6.500 6z', cor);
const elos = (x, y, qtd, passo, cor, w) => Array.from({ length: qtd }, (_, i) => {
  const cx = n(x + i * passo);
  return i % 2 ? t(`M${n(cx - passo * 0.55)} ${y}h${n(passo * 1.100)}`, cor, w) : `<ellipse cx="${cx}" cy="${y}" rx="${n(passo * 0.72)}" ry="${n(passo * 0.5)}" fill="none" stroke="${cor}" stroke-width="${w}"/>`;
}).join('');

const campo = (d, k) => `<path d="${d}" fill="${COR[k].e}" stroke="${COR[k].c}" stroke-width="3" stroke-linejoin="round"/>`;

const BRASOES = {
  tal: () => campo('M8 4.500h48V31c0 14.500-9 23-24 28.500C17 54 8 45.500 8 31z', 'tal') + p('M32 6h22.500v25c0 13.500-8.300 21.300-22.500 26.800z', COR.tal.s)
    + g(32, 31, 0.9, tridente(CREME))
    + p('M10 37.500c3.700-3.500 7.400-3.500 11 0s7.400 3.500 11 0 7.400-3.500 11 0 7.300 3.500 11 0C51.800 47 44 53.400 32 57.800 20 53.400 12.200 47 10 37.500z', COR.tal.c)
    + t('M15 45.500c2.800-2.500 5.600-2.500 8.500 0s5.700 2.500 8.500 0 5.700-2.500 8.500 0 5.700 2.500 8.500 0', COR.tal.e, 2.6),
  bor: () => campo('M32 3l25.500 14.500v29L32 61 6.500 46.500v-29z', 'bor') + p('M32 5l23.700 13.500v27L32 59z', COR.bor.s)
    + g(32, 34, 1.100, urso(CREME, '#f0cdbf', COR.bor.s)) + g(32, 22.500, 0.56, floco(COR.bor.e, 3.400)),
  mer: () => g(32, 32, 1, `<path d="${engrenagem(28, 21.500)}${sol(30, 21)}" fill="${COR.mer.e}" stroke="${COR.mer.c}" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/>`
    + p(meiaLua(15, 0), COR.mer.c) + p(meiaLua(15, 1), CREME) + p(meiaLua(6.500, 0), COR.mer.e) + p(meiaLua(6.500, 1), COR.mer.c)),
  liv: () => campo(poli([0, 72, 144, 216, 288].map((a) => { const [x, y] = polar(29.500, a); return [32 + x, 34 + y]; })), 'liv')
    + [0, 72, 144, 216, 288].map((a) => { const [x, y] = polar(15.500, a); return g(n(32 + x), n(34.500 + y), 1, estrela(8, CREME)); }).join(''),
  sem: () => `<circle cx="32" cy="32" r="22" fill="none" stroke="${COR.sem.c}" stroke-width="13"/><circle cx="32" cy="32" r="22" fill="none" stroke="${COR.sem.e}" stroke-width="7.500"/>`
    + t('M13.500 27a19.200 19.200 0 0 1 13-14', '#8d8399', 2),
  ves: () => campo('M7.500 60V28C7.500 14 18 4 32 4s24.500 10 24.500 24v32z', 'ves')
    + p('M28 19.500L9 11.500 9 29zM36 19.500l19-8V29z', '#ffb36b') + g(32, 33, 0.92, farol(CREME, '#ecd3da', '#ffd08a', COR.ves.e))
    + p('M9 47.500h46V58.500H9z', COR.ves.s) + elos(14, 53, 5, 9, CREME, 2.7),
};

const BANDEIRAS = {
  tal: () => p('M0 0h90v60H0z', COR.tal.e) + p('M90 0v60H0V48c22 2 36-5 44-18C52 16 66 4 90 0z', COR.tal.c) + p('M90 12v48H0v-7c26 2 42-6 50-18 8-13 22-21 40-23z', CREME)
    + p('M90 25v35H0v-2c30 1 46-6 55-16 9-11 20-16 35-17z', COR.tal.s) + g(20, 27, 0.8, tridente(CREME)),
  bor: () => p('M0 0h90v60H0z', COR.bor.e) + p('M0 60V48l9-6 8 5 12-10 10 8 9-5 10 7 11-10 10 8 11-6v21z', '#ff7d85') + p('M0 60v-6l12-5 9 5 13-8 11 7 10-4 9 5 12-7 14 6v7z', CREME)
    + g(30, 26, 0.95, urso(CREME, '#f0cdbf', COR.bor.s)) + g(69, 18, 1, floco(CREME, 2.6)),
  mer: () => p('M0 0h45v60H0z', COR.mer.e) + p('M45 0h45v60H45z', COR.mer.c) + p('M0 50h45v4H0z', COR.mer.c) + p('M45 50h45v4H45z', COR.mer.e)
    + g(45, 26, 0.72, p(engrenagem(28, 20.500), COR.mer.c) + p(sol(30, 20), COR.mer.e) + p(meiaLua(13, 0), COR.mer.e) + p(meiaLua(13, 1), CREME)),
  liv: () => [['#2f6230', 40], ['#3b7136', 26], ['#4d8745', 18], ['#3b7136', 26], ['#2f6230', 40]].map(([c, y], i) => p(`M${i * 18} 0h18.300v60h-18.300z`, c) + p(`M${i * 18} ${y + 13}h18.300V60h-18.300z`, i % 2 ? '#a9dc9f' : '#8fd184') + g(i * 18 + 9, y, 1, estrela(8, CREME))).join(''),
  sem: () => p('M0 0h82l-3 7 8 5-5 8 7 7-8 6 5 9-8 5 4 13H0z', COR.sem.e) + p('M0 0h24l-4 21-20 3zM58 60l3-18 20-4 5 4-8 5 4 13z', '#5d5567')
    + t('M24 2l-3.500 19L2 24M58 58l3-16 18-4', COR.sem.c, 1.5, ' stroke-dasharray="3 3"') + `<circle cx="40" cy="30" r="14.500" fill="none" stroke="${COR.sem.c}" stroke-width="6.500"/>`,
  ves: () => p('M0 0h90v60H0z', COR.ves.e) + p('M22 15L90-6v42z', '#ffb36b') + p('M22 15L90 4v21z', '#ffd9a0') + p('M0 44h90v16H0z', COR.ves.s)
    + g(20, 27, 0.8, farol(CREME, '#ecd3da', '#ffd08a', COR.ves.e)) + elos(3, 52, 9, 10.500, COR.ves.c, 2.6),
};

const NEUTRO = { b: () => p('M32 6l24 26-24 26L8 32z', '#7a4a80'), f: () => p('M0 0h90v60H0z', '#7a4a80') };
const tem = (obj, k) => Object.hasOwn(obj, k);

export function brasao(faccao) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${(tem(BRASOES, faccao) ? BRASOES[faccao] : NEUTRO.b)()}</svg>`;
}

export function bandeira(faccao) {
  return `<svg viewBox="0 0 90 60" aria-hidden="true" focusable="false">${(tem(BANDEIRAS, faccao) ? BANDEIRAS[faccao] : NEUTRO.f)()}</svg>`;
}
