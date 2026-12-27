// Peças de desenho dos retratos. Pontos em texto: "x,y" é liso, "x,y*" é quina.
// Nada aqui usa id, recorte ou filtro: cada volume é coberto pela forma seguinte,
// então dezenas de retratos convivem na mesma página sem colisão.

const dec = v => Math.round(v * 10);
function txt(d) {
  const s = d < 0 ? '-' : '';
  d = Math.abs(d);
  const i = Math.floor(d / 10), r = d % 10;
  return s + (r ? (i || '') + '.' + r : i);
}
function junta(lista) {
  let s = '';
  for (const d of lista) {
    const q = txt(d);
    s += s && q[0] !== '-' ? ' ' + q : q;
  }
  return s;
}
const num = v => txt(dec(v));

export function pts(s) {
  if (typeof s !== 'string') return s;
  return s.trim().split(/\s+/).map(q => {
    const canto = q.endsWith('*');
    const [x, y] = (canto ? q.slice(0, -1) : q).split(',');
    return [+x, +y, canto];
  });
}

// Caneta: acumula comandos relativos já arredondados, sem deriva. `inteira` arredonda à unidade.
function caneta(x, y, inteira) {
  const dec = inteira ? v => Math.round(v) * 10 : v => Math.round(v * 10);
  let cx = dec(x), cy = dec(y), s = `M${junta([cx, cy])}`, ultimo = '';
  const poe = (letra, lista, fx, fy) => {
    const q = junta(lista);
    s += ultimo === letra ? (q[0] === '-' ? q : ' ' + q) : letra + q;
    ultimo = letra;
    cx = fx; cy = fy;
  };
  return {
    reta(b) { const x = dec(b[0]), y = dec(b[1]); poe('l', [x - cx, y - cy], x, y); },
    cubica(c1, c2, b) {
      const x = dec(b[0]), y = dec(b[1]);
      poe('c', [dec(c1[0]) - cx, dec(c1[1]) - cy, dec(c2[0]) - cx, dec(c2[1]) - cy, x - cx, y - cy], x, y);
    },
    // Continua a tangente anterior: dois números a menos por trecho.
    segue(c2, b) {
      const x = dec(b[0]), y = dec(b[1]);
      poe('s', [dec(c2[0]) - cx, dec(c2[1]) - cy, x - cx, y - cy], x, y);
    },
    quadratica(c, b) { const x = dec(b[0]), y = dec(b[1]); poe('q', [dec(c[0]) - cx, dec(c[1]) - cy, x - cx, y - cy], x, y); },
    arco(r, b) {
      const x = dec(b[0]), y = dec(b[1]);
      s += `a${num(r)} ${num(r)} 0 0 1 ${junta([x - cx, y - cy])}`;
      ultimo = 'a'; cx = x; cy = y;
    },
    fim: () => s,
    curvo: () => ultimo === 'c' || ultimo === 's',
  };
}

// Forma grande dispensa o décimo: a tangente contínua do comando "s" esconde o arredondamento.
function grande(p) {
  let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
  for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return Math.hypot(x1 - x0, y1 - y0) > 46;
}

// Curva suave por todos os pontos. Em cada ponto liso a tangente segue os vizinhos
// e a alça tem o mesmo tamanho dos dois lados (média harmônica dos trechos).
export function traco(p, aberta = false, k = 0.38, fina = false) {
  p = pts(p);
  const n = p.length;
  const alca = p.map((q, i) => {
    if (q[2]) return null;
    const a = aberta ? p[Math.max(0, i - 1)] : p[(i - 1 + n) % n];
    const b = aberta ? p[Math.min(n - 1, i + 1)] : p[(i + 1) % n];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const d1 = Math.hypot(q[0] - a[0], q[1] - a[1]) || d, d2 = Math.hypot(b[0] - q[0], b[1] - q[1]) || d;
    const h = k * 2 * d1 * d2 / (d1 + d2) / d;
    return [dx * h, dy * h];
  });
  const c = caneta(p[0][0], p[0][1], !fina && grande(p));
  const total = aberta ? n - 1 : n;
  for (let i = 0; i < total; i++) {
    const j = (i + 1) % n, a = p[i], b = p[j], ta = alca[i], tb = alca[j];
    if (!ta && !tb) {
      if (aberta || i < total - 1) c.reta(b);
      continue;
    }
    let c1 = ta && [a[0] + ta[0], a[1] + ta[1]];
    const c2 = tb ? [b[0] - tb[0], b[1] - tb[1]] : [b[0] + (c1[0] - b[0]) * .4, b[1] + (c1[1] - b[1]) * .4];
    if (ta ? c.curvo() : !c.curvo()) c.segue(c2, b);
    else c.cubica(c1 ?? [a[0] + (c2[0] - a[0]) * .3, a[1] + (c2[1] - a[1]) * .3], c2, b);
  }
  return c.fim() + (aberta ? '' : 'z');
}

const mais = extra => extra && ' ' + extra;
export const forma = (p, cor, extra = '') => `<path d="${traco(p)}" fill="${cor}"${mais(extra)}/>`;
export const linha = (p, cor, esp, extra = '') =>
  `<path d="${traco(p, true, .38, true)}" fill="none" stroke="${cor}" stroke-width="${esp}" stroke-linecap="round"${mais(extra)}/>`;
export const bola = (x, y, r, cor, extra = '') => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}" fill="${cor}"${mais(extra)}/>`;
export const oval = (x, y, rx, ry, cor, giro = 0) =>
  `<ellipse cx="${num(x)}" cy="${num(y)}" rx="${num(rx)}" ry="${num(ry)}" fill="${cor}"${giro ? ` transform="rotate(${giro} ${num(x)} ${num(y)})"` : ''}/>`;
export const grupo = (dentro, transf) => transf ? `<g transform="${transf}">${dentro}</g>` : dentro;

// Pincelada: linha com largura variável (rugas, cílios, sobrancelhas, mechas, filetes de luz).
// Três pontos viram duas quadráticas e quatro pontos, duas cúbicas que passam por todos eles.
function lados(p, larg) {
  const n = p.length, a = [], b = [];
  for (let i = 0; i < n; i++) {
    const u = p[Math.max(0, i - 1)], v = p[Math.min(n - 1, i + 1)];
    const dx = v[0] - u[0], dy = v[1] - u[1], d = Math.hypot(dx, dy) || 1;
    const w = (larg[Math.min(i, larg.length - 1)] || 0) / 2, ponta = i === 0 || i === n - 1 || p[i][2];
    a.push([p[i][0] - dy / d * w, p[i][1] + dx / d * w, ponta]);
    b.unshift([p[i][0] + dy / d * w, p[i][1] - dx / d * w, ponta]);
  }
  return [a, b];
}
function porTodos(c, q) {
  const [a, b, d, e] = q;
  const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(d[0] - b[0], d[1] - b[1]);
  if (q.length === 3) {
    const t = l1 / (l1 + l2), u = 1 - t, f = i => (b[i] - u * u * a[i] - t * t * d[i]) / (2 * t * u);
    c.quadratica([f(0), f(1)], d);
    return;
  }
  const tot = l1 + l2 + Math.hypot(e[0] - d[0], e[1] - d[1]), t = l1 / tot, v = (l1 + l2) / tot;
  const A = 3 * (1 - t) ** 2 * t, B = 3 * (1 - t) * t * t, C = 3 * (1 - v) ** 2 * v, D = 3 * (1 - v) * v * v, det = A * D - B * C;
  const r = i => [b[i] - (1 - t) ** 3 * a[i] - t ** 3 * e[i], d[i] - (1 - v) ** 3 * a[i] - v ** 3 * e[i]];
  const x = r(0), y = r(1);
  c.cubica([(x[0] * D - B * x[1]) / det, (y[0] * D - B * y[1]) / det], [(A * x[1] - C * x[0]) / det, (A * y[1] - C * y[0]) / det], e);
}
function pincelada(p, larg) {
  p = pts(p);
  const [a, b] = lados(p, larg), n = p.length;
  if (n < 3 || n > 4) return traco(a.concat(b), false, .38, true);
  const c = caneta(a[0][0], a[0][1]);
  porTodos(c, a);
  if (larg[n - 1]) c.reta(b[0]);
  porTodos(c, b);
  return c.fim() + 'z';
}
export const pinceladas = (lista, cor, extra = '') => `<path d="${lista.map(q => pincelada(q[0], q[1])).join('')}" fill="${cor}"${mais(extra)}/>`;
export const pincel = (p, larg, cor, extra = '') => pinceladas([[p, larg]], cor, extra);
// Várias formas da mesma tinta num só <path>.
export const formas = (lista, cor, extra = '') => `<path d="${lista.map(p => traco(p)).join('')}" fill="${cor}"${mais(extra)}/>`;

// ---------------------------------------------------------------- olhos
const bez = (a, b, c, d, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};
function alturaEm(cv, x) {
  const cresce = cv[3][0] > cv[0][0];
  let a = 0, b = 1;
  for (let i = 0; i < 12; i++) {
    const m = (a + b) / 2;
    if (bez(cv[0][0], cv[1][0], cv[2][0], cv[3][0], m) < x === cresce) a = m; else b = m;
  }
  return bez(cv[0][1], cv[1][1], cv[2][1], cv[3][1], (a + b) / 2);
}

// Disco cortado pelas duas pálpebras, sem clipPath.
function discoEntre(x, y, r, sup, inf, cor) {
  const visivel = ang => {
    const px = x + r * Math.cos(ang), py = y + r * Math.sin(ang);
    return [py >= alturaEm(sup, px), py <= alturaEm(inf, px)];
  };
  const corte = (de, ate, qual) => {
    if (visivel(ate)[qual]) return null;
    let a = de, b = ate;
    for (let i = 0; i < 10; i++) {
      const m = (a + b) / 2;
      if (visivel(m)[qual]) a = m; else b = m;
    }
    return a;
  };
  const H = Math.PI / 2;
  const td = corte(0, -H, 0), te = corte(2 * H, 3 * H, 0), bd = corte(0, H, 1), be = corte(2 * H, H, 1);
  if (td == null && te == null && bd == null && be == null) return bola(x, y, r, cor);
  const em = ang => [x + r * Math.cos(ang), y + r * Math.sin(ang)];
  const A = em(te ?? 3 * H), B = em(td ?? -H), C = em(bd ?? H), D = em(be ?? H);
  const meio = (p, q, cv) => {
    const mx = (p[0] + q[0]) / 2;
    return [mx, 2 * alturaEm(cv, mx) - (p[1] + q[1]) / 2];
  };
  const c = caneta(A[0], A[1]);
  if (te != null || td != null) c.quadratica(meio(A, B, sup), B);
  c.arco(r, C);
  if (bd != null || be != null) c.quadratica(meio(C, D, inf), D);
  c.arco(r, A);
  return `<path d="${c.fim()}z" fill="${cor}"/>`;
}

// lado: -1 olho à esquerda de quem vê, 1 à direita. hi/ho: altura da pálpebra de cima perto do nariz / da têmpora;
// bi/bo: profundidade da de baixo. gx/gy: para onde olha. ci/co: espessura dos cílios; asa: quanto passam do canto.
export function olho({ x, y, l = 10, lado, hi = 5, ho = 5, bi = 3, bo = 4, incl = 1.5, cor, luzIris, ri = 5, gx = 0, gy = 0,
  cilio = '#2a1730', ci = 1, co = 2.4, asa = 2, branco = '#fff3e2', brancoS = '#d9b9b4', pupila = '#1a0f24', rp = .5,
  prega, corPrega, brilho = 1 }) {
  const I = [x - lado * l, y + incl * .5], O = [x + lado * l, y - incl * .5], dx = O[0] - I[0];
  const cv = (h1, h2, a, b) => [I, [I[0] + dx * a, I[1] - h1 * 1.34], [I[0] + dx * b, O[1] - h2 * 1.34], O];
  const sup = cv(hi, ho, .16, .7), inf = cv(-bi, -bo, .3, .86);
  const amendoa = (c, cor) => {
    const p = caneta(I[0], I[1]);
    p.cubica(c[1], c[2], O);
    p.cubica(inf[2], inf[1], I);
    return `<path d="${p.fim()}z" fill="${cor}"/>`;
  };
  const ix = x + gx, iy = y + gy;
  let s = amendoa(sup, brancoS);
  if (hi + ho + bi + bo > 9) s += amendoa([I, [sup[1][0], sup[1][1] + 1.9], [sup[2][0], sup[2][1] + 1.9]], branco);
  s += discoEntre(ix, iy, ri, sup, inf, cor);
  if (luzIris) s += discoEntre(ix + ri * .12, iy + ri * .3, ri * .62, sup, inf, luzIris);
  s += discoEntre(ix, iy, ri * rp, sup, inf, pupila);
  const c = caneta(I[0], I[1]);
  c.cubica(sup[1], sup[2], O);
  c.reta([O[0] + lado * asa, O[1] - co * .7]);
  c.cubica([sup[2][0], sup[2][1] - co * 1.35], [sup[1][0], sup[1][1] - ci * 1.6], [I[0], I[1] - ci * .3]);
  s += `<path d="${c.fim()}z" fill="${cilio}"/>`;
  if (prega) {
    const [d1, d2, e] = prega;
    const q = caneta(I[0] + lado * 1.5, I[1] - d1 * .5);
    q.cubica([sup[1][0], sup[1][1] - d1 * 1.25], [sup[2][0], sup[2][1] - d2 * 1.25], [O[0] + lado * 1.5, O[1] - d2 * .8]);
    q.cubica([sup[2][0], sup[2][1] - d2 * 1.25 - e], [sup[1][0], sup[1][1] - d1 * 1.25 - e], [I[0] + lado * 1.5, I[1] - d1 * .5]);
    s += `<path d="${q.fim()}z" fill="${corPrega}"/>`;
  }
  if (brilho) {
    const bx = ix - ri * .36, br = ri * .3 * brilho;
    const by = Math.max(iy - ri * .42, alturaEm(sup, bx) + br * .7);
    if (by + br * .4 < alturaEm(inf, bx)) s += bola(bx, by, br, '#fff');
    const qx = ix + ri * .42, qy = iy + ri * .4;
    if (qy + .8 < alturaEm(inf, qx)) s += bola(qx, qy, ri * .14, '#fff');
  }
  return s;
}

// ---------------------------------------------------------------- boca
// e/d: quanto sobe (−) ou desce (+) cada canto; m: quanto o meio desce; ls/li: espessura dos lábios.
// abre: altura da abertura; dentes/baixo: fração dela tomada pelos dentes de cima/de baixo.
export function boca({ x, y, l, r = l, e = 0, d = 0, m = 0, ls = 3, li = 4.5, abre = 0, dentes = 0, baixo = 0, lingua,
  labioS, labioI, luz, risco = '#4a1c30', fundo = '#3a1024', dente = '#fff6e8', sob, meio = '' }) {
  const L = [x - l, y + e, true], R = [x + r, y + d, true], ym = y + m;
  let s = '';
  if (!abre) {
    const a = [x - l * .5, y + e * .32 + m * .7 - .2], b = [x + r * .5, y + d * .32 + m * .7 - .2], c = [x, ym + .3];
    if (labioS) s += forma([L, [x - l * .5, a[1] - ls * .8], [x - 2.4, ym - ls], [x + .4, ym - ls + 1.1], [x + 3, ym - ls], [x + r * .52, b[1] - ls * .78], R, b, c, a], labioS);
    if (labioI) s += forma([[x - l * .82, y + e * .75 + m * .2, true], a, c, b, [x + r * .82, y + d * .75 + m * .2, true], [x + r * .5, ym + li * .8 + d * .2], [x, ym + li], [x - l * .5, ym + li * .8 + e * .2]], labioI);
    if (luz) s += pincel([[x - l * .42, ym + li * .42 + e * .2], [x - l * .12, ym + li * .55], [x + r * .16, ym + li * .5]], [0, li * .28, 0], luz);
    s += pincel([L, a, c, b, R], [0, 1.5, 1.2, 1.5, 0], risco);
    if (sob) s += pincel([[x - l * .4, ym + li + 1.6], [x + 1, ym + li + 2.8], [x + r * .45, ym + li + 1.4]], [0, 2.4, 0], sob);
    return s;
  }
  const yb = ym + abre;
  const topo = [L, [x - l * .5, y + e * .4 + m * .75], [x, ym], [x + r * .5, y + d * .4 + m * .75], R];
  const base = [[x + r * .62, y + d * .45 + (yb - y) * .74], [x + r * .1, yb], [x - l * .56, y + e * .45 + (yb - y) * .78]];
  if (labioS) s += forma([[x - l - 1, y + e, true], [x - l * .5, topo[1][1] - ls], [x - 2.4, ym - ls - .3], [x + .4, ym - ls + .8], [x + 3, ym - ls - .3], [x + r * .5, topo[3][1] - ls], [x + r + 1, y + d, true], topo[3], topo[2], topo[1]], labioS);
  if (labioI) s += forma([[x - l - .4, y + e, true], base[2], base[1], base[0], [x + r + .4, y + d, true], [x + r * .66, base[0][1] + li * .8], [x + r * .1, yb + li], [x - l * .6, base[2][1] + li * .8]], labioI);
  s += forma([...topo, ...base], fundo);
  if (lingua) s += forma([[x - l * .42, yb - abre * .16], [x, yb - abre * .36], [x + r * .46, yb - abre * .18], [x + r * .1, yb - .6]], lingua);
  if (dentes) s += forma([[x - l * .9, y + e * .82 + .3, true], [x - l * .5, topo[1][1] + .2], [x, ym + .2], [x + r * .5, topo[3][1] + .2], [x + r * .9, y + d * .82 + .3, true], [x + r * .56, topo[3][1] + abre * dentes * .78], [x, ym + abre * dentes], [x - l * .5, topo[1][1] + abre * dentes * .82]], dente);
  s += meio;
  if (baixo) s += forma([[x - l * .5, yb - abre * .2, true], [x, yb - abre * baixo], [x + r * .55, yb - abre * .22, true], [x + r * .1, yb - .4]], dente);
  if (luz) s += pincel([[x - l * .4, base[2][1] + li * .6], [x - l * .05, yb + li * .55], [x + r * .2, yb + li * .5]], [0, li * .3, 0], luz);
  if (sob) s += pincel([[x - l * .4, yb + li + 1.4], [x + 1, yb + li + 2.8], [x + r * .45, yb + li + 1.2]], [0, 2.4, 0], sob);
  return s;
}
