// Mapa dos três mares: carta náutica em serigrafia. viewBox 400×340, de 340 a 900 px de largura.
// Uso: mapa() neutro (só geografia) ou mapa(visaoMundo). Áreas tocáveis: [data-pot="tal|bor|mer|liv|sem|ves"], com aria-label.
// Os rótulos encolhem no mapa largo por consulta de contêiner; onde ela não existir, ficam no tamanho de celular.
import { icone } from './icones.js';
import { brasao } from './brasoes.js';

const n = (v) => +v.toFixed(1);
const TINTA = '#2a1730', PAPEL = '#fff3e2', TERRA = '#f7e3c8';
const NOMES = { tal: 'Talássia', bor: 'União Boreal', mer: 'Meridiana', liv: 'Nações Livres', sem: 'Sem-Bandeira', ves: 'Véspera' };
const BENS = { energia: 'Energia', comida: 'Comida', industria: 'Indústria' };
const EXPORTA = { tal: 'comida', bor: 'energia', mer: 'industria' };
const PRECISA = { tal: ['energia', 'industria'], bor: ['comida', 'industria'], mer: ['energia', 'comida'] };
const COR = {
  tal: { e: '#14688c', m: '#9fc9d3', l: '#c9dfdc' }, bor: { e: '#b32634', m: '#e3a9a2', l: '#f2cdbf' }, mer: { e: '#8f5f00', m: '#e3bb6c', l: '#f3d69b' },
  liv: { e: '#3b7136', m: '#a9cf9c', l: '#d3e4b9' }, sem: { e: '#4b4453' }, ves: { e: '#6b3d92' },
};
const SITUACAO = {
  abastecida: { icone: 'certo', cor: '#17795a', texto: 'abastecida' },
  apertada: { icone: 'alerta', cor: '#a85a00', texto: 'apertada' },
  falta: { icone: 'errado', cor: '#c22b37', texto: 'em falta' },
};
const CENTRO = [205, 168];

const p = (d, cor, extra = '') => `<path d="${d}" fill="${cor}"${extra}/>`;
const t = (d, cor, w, extra = '') => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const poe = (svg, x, y, l, cor = '') => svg.replace('<svg ', `<svg x="${n(x)}" y="${n(y)}" width="${l}" height="${l}"${cor ? ` color="${cor}"` : ''} `);
const texto = (x, y, s, classe, cor, ancora = 'middle') => `<text x="${x}" y="${y}" class="vm-${classe}" fill="${cor}" text-anchor="${ancora}">${s}</text>`;

const CSS = `svg[data-mapa]{display:block;width:100%;height:auto;aspect-ratio:20/17;container-type:inline-size}
svg[data-mapa] text{font-family:'Barlow Condensed',sans-serif;font-weight:600;font-size:13.2px}
svg[data-mapa] .vm-nome{font-size:17px;font-weight:700}
svg[data-mapa] .vm-mar{font-style:italic;font-weight:500;font-size:13.6px;letter-spacing:.3px}
svg[data-mapa] .vm-largo{display:none}
@container (min-width:560px){svg[data-mapa] text{font-size:9.6px}svg[data-mapa] .vm-nome{font-size:14px}svg[data-mapa] .vm-mar{font-size:11.5px}svg[data-mapa] text.vm-largo{display:inline;font-size:7.6px}}`;

const COSTA = {
  tal: 'M-4 72C14 66 34 74 52 70c18-4 30 8 48 14 14 5 27 10 33 20 4 8-7 11-17 11-9 1-13 5-10 11 4 8-7 12-5 20 2 7 12 9 11 17-1 9-14 8-13 17 1 8 12 12 10 21-2 8-15 7-17 15-2 7 8 12 5 20-4 9-16 9-18 18-2 10 10 16 6 27-4 12-16 16-14 28 1 9 4 20 0 34H-4z',
  bor: 'M58-4C60 10 74 16 78 28c4 12 18 12 28 20 9 8 8 18 20 22 10 3 15-6 25-3 9 3 12 14 22 13 9-1 10-10 20-9 8 1 11 11 21 11 11 0 13-10 24-9 10 1 13 13 25 13 9 0 14-7 24-3 9 4 10 13 20 17 7 3 9 8 2 13-9 6-25 5-29 14-3 8 13 9 25 10 15 1 25-7 38-3 13 3 20 12 62 10V-4z',
  mer: 'M404 226c-13-4-23 3-34-1-11-3-17-11-29-9-11 2-13 13-25 14-11 1-19-5-28 1-8 6-3 15-12 20-10 6-22-2-29 6-6 8 5 14 0 23-5 8-18 8-20 18-2 11 12 14 12 24 0 8-8 12-9 26h178z',
};
const ILHAS = [ // [x, y, desenho, nome, dx, dy]
  [163, 122, 'M-10 2c0-5 5-8 10-8s9 3 9 7-4 6-10 6-9-1-9-5z', 'Cardume'], [254, 143, 'M-8 1c1-5 4-7 8-7s8 3 8 7-4 5-8 5-9-1-8-5z', 'Salina'],
  [224, 233, 'M-9 0c1-4 6-7 10-5s8 3 7 7-6 4-10 4-8-2-7-6z', 'Pomar'], [188, 226, 'M-7 1c0-4 3-6 7-6s7 2 7 6-3 5-7 5-7-1-7-5z', 'Vidro'], [152, 236, 'M-9 2c0-4 4-5 8-6s9 1 9 5-5 5-9 5-8 0-8-4z', 'Coral'],
];
const PORTO = { tal: ['Porto Nereu', 104, 186], bor: ['Invernal', 214, 73], mer: ['Zênite', 286, 238] };
const ROTA = { tal: 'M110 184C138 178 160 176 184 170', bor: 'M214 82C218 102 212 124 207 143', mer: 'M280 232C262 212 246 192 226 176' };
const MEIO = { tal: [146, 176.5], bor: [214, 112], mer: [251, 197] };

const monte = (x, y, l, a, claro, escuro) => p(`M${x - l} ${y}L${x} ${y - a}L${x + l} ${y}z`, claro) + p(`M${x} ${y - a}L${x + l} ${y}H${n(x + l * 0.15)}L${n(x - l * 0.12)} ${n(y - a * 0.45)}z`, escuro);
const pinho = (x, y, c) => p(`M${x} ${y - 9}l3.6 9h-7.2z`, c);
const fabrica = (x, y) => p(`M${x} ${y}v-8l6-4v4l6-4v4l6-4v12z`, COR.mer.m) + p(`M${x + 1} ${y - 8}v-10h3v8zM${x + 6} ${y - 11}v-9h3v7z`, '#c08a35');
const RELEVO = {
  tal: monte(17, 108, 17, 24, COR.tal.l, COR.tal.m) + monte(38, 112, 20, 32, COR.tal.l, COR.tal.m) + monte(64, 110, 15, 20, COR.tal.l, COR.tal.m)
    + p('M-4 264c18-10 30-4 44 2 10 4 20 4 29 0-7 10-15 14-27 16-18 3-28 0-46 4z', COR.tal.l) + p('M-4 300c16-8 34-2 46 2 9 3 17 2 25-1-9 12-9 22-5 40H-4z', COR.tal.m),
  bor: monte(330, 36, 28, 40, PAPEL, COR.bor.m) + monte(372, 40, 30, 46, PAPEL, COR.bor.m) + monte(352, 58, 22, 28, PAPEL, COR.bor.l) + [108, 118, 128, 113, 124].map((x, i) => pinho(x, 26 + (i > 2 ? 11 : 0), COR.bor.m)).join('')
    + [352, 366, 380, 392].map((x, i) => pinho(x, 96 + (i % 2) * 5, COR.bor.m)).join('') + p('M82 0c4 12 14 14 24 14s18-6 20-14z', COR.bor.l),
  mer: p('M404 300c-30-8-50 6-82 4-30-2-54 3-78 15 30-5 60-3 88-1 26 2 48 0 72 3z', COR.mer.l) + fabrica(372, 252) + fabrica(376, 288) + p('M404 322c-34-6-64 6-98 4-26-2-44 3-62 16h160z', COR.mer.m),
};

// Fileiras de navios que avançam da costa para Véspera conforme a tensão sobe
const LADO = { tal: 184, bor: 277, mer: 38 };
const ABERTURA = [[-17, 17], [-24, -15, 15, 24], [-34, -23, 23, 34], [-44, -33, 33, 44]];
function frotas(nivel) {
  let s = '';
  for (let f = 0; f < nivel; f++) {
    const r = 74 - f * 11;
    for (const pot of ['tal', 'bor', 'mer']) {
      const pt = (g) => { const a = (LADO[pot] + g) * Math.PI / 180; return [CENTRO[0] + r * Math.cos(a) * 1.06, CENTRO[1] + r * Math.sin(a) * 0.92]; };
      const lista = ABERTURA[f], [x0, y0] = pt(lista[0]), [x1, y1] = pt(lista.at(-1));
      s += t(`M${n(x0)} ${n(y0)}A${n(r * 1.06)} ${n(r * 0.92)} 0 0 1 ${n(x1)} ${n(y1)}`, f > 1 ? '#ff7a5c' : '#ffb36b', 1.3, ' stroke-dasharray="1 3.5"');
      for (const g of lista) { const [x, y] = pt(g); s += `<g transform="translate(${n(x)} ${n(y)}) scale(.88)">${p('M-7.5 0h15l-2.5 4.5h-10zM-3 0v-3h2v-3h2.5v3h2.5v3z', PAPEL, ` stroke="${TINTA}" stroke-width="2.4" paint-order="stroke" stroke-linejoin="round"`)}${p('M-7.5 0h15l-1.2 2.2h-12.6z', COR[pot].e)}</g>`; }
    }
  }
  return s;
}

function necessidade(x, y, { bem, estoque, situacao }) {
  const s = SITUACAO[situacao] ?? SITUACAO.abastecida, c = 2 * Math.PI * 12, cheio = Math.max(0, Math.min(10, Number(estoque) || 0)) / 10;
  return `<circle cx="${x}" cy="${y}" r="12" fill="${PAPEL}" stroke="#dcc3ab" stroke-width="3.2"/>`
    + (cheio ? `<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${s.cor}" stroke-width="3.2" stroke-dasharray="${n(c * cheio)} ${n(c)}" transform="rotate(-90 ${x} ${y})"/>` : '')
    + poe(icone(bem), x - 8, y - 8, 16, TINTA) + `<circle cx="${x + 10}" cy="${y + 9}" r="7.2" fill="${PAPEL}"/>` + poe(icone(s.icone), x + 4, y + 3, 12, s.cor);
}

function placa(pot, x, y, dado) {
  let s = poe(brasao(pot), x, y - 15, 19) + texto(x + 23, y, NOMES[pot], 'nome', COR[pot].e, 'start');
  if (!dado) return s;
  (dado.necessidades ?? []).slice(0, 2).forEach((q, i) => { s += necessidade(x + 13 + i * 31, y + 20, q); });
  return s + poe(icone('armas'), x + 62, y + 13, 14, TINTA) + texto(x + 78, y + 24.5, String(Math.round(Number(dado.arsenal) || 0)), 'num', TINTA, 'start');
}

function descreve(pot, d) {
  if (!d) return NOMES[pot];
  const partes = (d.necessidades ?? []).map((q) => `${BENS[q.bem] ?? q.bem} ${(SITUACAO[q.situacao] ?? SITUACAO.abastecida).texto}`);
  return `${NOMES[pot]}: ${[...partes, `arsenal ${Math.round(Number(d.arsenal) || 0)} de 10`].join(', ')}`;
}

function rosa(x, y, r) {
  let s = `<circle cx="${x}" cy="${y}" r="${n(r * 0.8)}" fill="none" stroke="#6cc0b4" stroke-width="1"/>`;
  for (const [passo, giro, raio] of [[90, 45, 0.7], [90, 0, 1]]) for (let a = giro; a < 360; a += passo) {
    const q = (k, g) => { const b = (g - 90) * Math.PI / 180; return `${n(x + r * k * Math.cos(b))} ${n(y + r * k * Math.sin(b))}`; };
    s += p(`M${x} ${y}L${q(0.22, a - 45)}L${q(raio, a)}z`, PAPEL) + p(`M${x} ${y}L${q(0.22, a + 45)}L${q(raio, a)}z`, a === 0 ? '#ff7a5c' : '#ffb36b');
  }
  return s + p(`M${x - 3} ${y - r - 2}v-7l6 7v-7`, 'none', ` stroke="${PAPEL}" stroke-width="1.6" stroke-linejoin="round"`);
}

// Cruzes de recife: por que ninguém dá a volta no Estreito
const RECIFES = [[126, 92], [136, 84], [133, 98], [146, 92], [143, 78], [208, 296], [219, 304], [212, 314], [224, 320], [206, 328]].map(([x, y]) => `M${x - 2.5} ${y}h5M${x} ${y - 2.5}v5`).join('');

const ROSA = [126, 298];
const RUMOS = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `M${ROSA.join(' ')}l${n(460 * Math.cos(a))} ${n(460 * Math.sin(a))}`; }).join('');

export function mapa(visao) {
  const dados = Object.fromEntries((visao?.potencias ?? []).map((q) => [q.id, q]));
  const tensao = Math.max(0, Math.min(100, Number(visao?.tensao) || 0));
  const nivel = Math.min(4, Math.floor(tensao / 20));
  const area = (pot, dentro) => `<g data-pot="${pot}" aria-label="${descreve(pot, dados[pot])}">${dentro}</g>`;
  const terras = ['bor', 'tal', 'mer'];

  const mar = '<rect width="400" height="340" fill="#125060"/>'
    + terras.map((k) => t(COSTA[k], '#1a6470', 30)).join('') + terras.map((k) => t(COSTA[k], '#1f8089', 15)).join('') + terras.map((k) => t(COSTA[k], '#4aa39f', 5)).join('')
    + `<ellipse cx="${CENTRO[0]}" cy="${CENTRO[1] + 2}" rx="36" ry="27" fill="#1a6470"/><ellipse cx="${CENTRO[0]}" cy="${CENTRO[1] + 2}" rx="27" ry="19" fill="#1f8089"/>`
    + t(RUMOS, PAPEL, 0.6, ' opacity=".14"')
    + t('M120 246h9m4 0h5M300 160h12m4 0h5M330 206h8m4 0h6M176 100h7m4 0h4M176 262h9m4 0h4M196 318h9m4 0h6M150 146h7m3 0h5', '#6cc0b4', 1.5, ' opacity=".55"')
    + t(RECIFES, '#c8ebe2', 1.3, ' opacity=".6"');

  const terra = (k) => p(COSTA[k], '#0b2f3a', ' transform="translate(2.5 3.5)" opacity=".55"') + p(COSTA[k], TERRA) + RELEVO[k];
  const contorno = (k) => t(COSTA[k], COR[k].e, 2.2);
  const porto = (k) => { const [nome, x, y] = PORTO[k]; const [tx, ty, anc] = { tal: [x - 8, y + 4.5, 'end'], bor: [x + 9, y - 6, 'start'], mer: [x + 9, y + 6, 'start'] }[k];
    return `<circle cx="${x}" cy="${y}" r="4.2" fill="${COR[k].e}" stroke="${PAPEL}" stroke-width="1.8"/>` + texto(tx, ty, nome, 'cap', TINTA, anc); };
  const PLACA = { tal: [3, 214], bor: [138, 19], mer: [272, 268] };

  const rotas = terras.map((k) => t(ROTA[k], PAPEL, 2.2, ' stroke-dasharray="5 4.5"')).join('');
  const bens = terras.map((k) => `<circle cx="${MEIO[k][0]}" cy="${MEIO[k][1]}" r="10.5" fill="${COR[k].e}" stroke="${PAPEL}" stroke-width="2"/>${poe(icone(EXPORTA[k]), MEIO[k][0] - 7, MEIO[k][1] - 7, 14, PAPEL)}`).join('');

  const livres = area('liv', ILHAS.map(([x, y, d, nome]) => `<g transform="translate(${x} ${y})"><circle r="19" fill="#000" fill-opacity="0"/>${p(d, '#4aa39f', ' transform="translate(0 1) scale(1.45)"')}${p(d, TERRA, ` stroke="${COR.liv.e}" stroke-width="2"`)}${p('M-5 1c2-4 7-4 9 0z', COR.liv.m)}${texto(0, 17, nome, 'largo', PAPEL)}</g>`).join('')
    + poe(brasao('liv'), 153, 254, 15) + texto(171, 266, NOMES.liv, 'liv', PAPEL, 'start'));
  const sem = area('sem', `<rect x="312" y="180" width="86" height="34" fill="#000" fill-opacity="0"/>${poe(brasao('sem'), 309, 187, 14)}${texto(326, 198.5, NOMES.sem, 'sem', PAPEL, 'start')}`);

  const [vx, vy] = CENTRO;
  const ves = area('ves', `<circle cx="${vx}" cy="${vy}" r="27" fill="#000" fill-opacity="0"/>`
    + p(`M${vx} ${vy - 21}L${vx - 74} ${vy - 46}v18zM${vx} ${vy - 21}l66-24v16z`, '#ffd08a', ' opacity=".42"')
    + p(`M${vx - 19} ${vy + 7}c0-7 8-11 18-11s20 4 20 10-8 8-19 8-19-1-19-7z`, TERRA, ` stroke="${COR.ves.e}" stroke-width="2.2"`) + p(`M${vx - 12} ${vy + 7}c4-6 20-7 26 0z`, '#d9bfe6')
    + p(`M${vx - 4} ${vy - 16}h8l3 22h-14z`, PAPEL) + p(`M${vx} ${vy - 16}h4l3 22h-7z`, '#e3cbd6') + p(`M${vx - 5} ${vy - 9}h10l.8 5h-11.6zM${vx - 6.5} ${vy + 0.5}h13l.7 5h-14.4z`, COR.ves.e) + p(`M${vx - 3.5} ${vy - 22}h7v6h-7z`, '#ffb36b') + p(`M${vx - 5} ${vy - 22}l5-5 5 5z`, COR.ves.e)
    + `<circle cx="${vx + 13}" cy="${vy + 8}" r="3" fill="${COR.ves.e}" stroke="${PAPEL}" stroke-width="1.4"/>` + texto(vx, vy + 29, 'Vigia', 'vigia', PAPEL));

  const mares = texto(144, 208, 'Mar de Talos', 'mar', '#c8ebe2') + texto(275, 112, 'Mar Pálido', 'mar', '#c8ebe2') + texto(342, 174, 'Mar Dourado', 'mar', '#c8ebe2');
  const titulo = visao ? `Mapa dos três mares. Tensão ${Math.round(tensao)} de 100` : 'Mapa dos três mares';

  return `<svg data-mapa="" viewBox="0 0 400 340" role="group" aria-label="${titulo}" focusable="false"><style>${CSS}</style>${mar}`
    + terras.map((k) => area(k, terra(k) + contorno(k) + placa(k, ...PLACA[k], dados[k]) + porto(k))).join('')
    + rosa(...ROSA, 24) + rotas + mares + frotas(nivel) + livres + sem + ves + bens + '</svg>';
}
