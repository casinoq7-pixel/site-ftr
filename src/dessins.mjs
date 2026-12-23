/* Dessins générés à la construction : rameaux des mariages, traits à main levée des clips. Même graine, même dessin. */
const hasard = g => () => (g = (g * 16807) % 2147483647) / 2147483647;
const n1 = x => Math.round(x * 10) / 10;

/* ---- rameau : une tige qui se courbe, des feuilles par paires, quelques boutons ---- */
export const rameau = (graine, { L = 420, courbe = 60, paires = 9, feuille = 46, classe = '' } = {}) => {
  const r = hasard(graine), P = t => [L * t, -courbe * Math.sin(t * 2.6)], A = t => { const [a, b] = P(t), [c, d] = P(t + .01); return Math.atan2(d - b, c - a); };
  let s = '', i = 0; const tige = Array.from({ length: 13 }, (_, k) => P(k / 12)); s += `<path class="tige" pathLength="1" d="M${tige.map(p => p.map(n1).join(' ')).join('L')}"/>`;
  for (let k = 0; k <= paires; k++) { const t = .1 + .9 * k / paires, [x, y] = P(t), a = A(t);
    for (const c of k === paires ? [0] : [1, -1]) { const g = a + c * (.95 - .35 * t + (r() - .5) * .3), l = feuille * (1.08 - .55 * t) * (.85 + r() * .3), w = l * .3, u = (d, o) => `${n1(x + Math.cos(g) * d - Math.sin(g) * o)} ${n1(y + Math.sin(g) * d + Math.cos(g) * o)}`;
      s += `<path class="feuille" style="--i:${i++}" pathLength="1" d="M${u(0, 0)}C${u(l * .25, w)} ${u(l * .7, w * .9)} ${u(l, 0)}C${u(l * .7, -w * .9)} ${u(l * .25, -w)} ${u(0, 0)}M${u(0, 0)}L${u(l * .78, 0)}"/>`; }
    if (k % 3 === 1) { const g = a - .3 - r() * .5, b = feuille * .95; s += `<g class="bouton" style="--i:${i++}"><path pathLength="1" d="M${n1(x)} ${n1(y)}L${n1(x + Math.cos(g) * b)} ${n1(y + Math.sin(g) * b)}"/><circle cx="${n1(x + Math.cos(g) * (b + 5))}" cy="${n1(y + Math.sin(g) * (b + 5))}" r="5"/></g>`; } }
  return `<svg class="rameau ${classe}" viewBox="-10 ${-courbe - feuille} ${L + feuille + 20} ${courbe + feuille * 2 + 30}" aria-hidden="true">${s}</svg>`; };

/* ---- trait à main levée : trois versions presque pareilles qui alternent, comme un dessin animé ---- */
const lisse = p => p.reduce((s, [x, y], i) => { if (!i) return `M${n1(x)} ${n1(y)}`; const a = p[i - 2] || p[i - 1], b = p[i - 1], c = [x, y], d = p[i + 1] || c; return s + `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (d[0] - b[0]) / 6)} ${n1(c[1] - (d[1] - b[1]) / 6)} ${n1(x)} ${n1(y)}`; }, '');
const tour = (cx, cy, rx, ry, t0, t1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = t0 + (t1 - t0) * i / n; return [cx + Math.cos(a) * rx * (1 + i * .006), cy + Math.sin(a) * ry * (1 + i * .008)]; });
const FORMES = {
  fleche: [200, 130, [[[12, 22], [60, 12], [112, 30], [146, 66], [168, 108]], [[128, 98], [152, 106], [171, 113], [176, 84], [181, 60]]]],
  boucle: [230, 150, [[[10, 120], [50, 96], [96, 66], [104, 30], [76, 18], [58, 44], [84, 82], [140, 92], [204, 60]], [[172, 44], [194, 54], [210, 57], [200, 80], [190, 96]]]],
  cercle: [320, 130, [tour(160, 65, 142, 50, -2.6, 4.6, 22)]],
  souligne: [420, 60, [[[8, 20], [140, 12], [280, 14], [410, 10], [300, 28], [120, 32], [70, 38], [200, 40], [330, 38]]]],
  couronne: [170, 120, [[[20, 104], [14, 66], [10, 28]], [[10, 28], [32, 52], [50, 70]], [[50, 70], [66, 40], [84, 10]], [[84, 10], [100, 42], [118, 70]], [[118, 70], [138, 50], [160, 26]], [[160, 26], [154, 64], [148, 104]], [[20, 104], [84, 98], [148, 104]]]],
  etoile: [130, 130, [[[26, 118], [46, 66], [66, 10]], [[66, 10], [86, 64], [104, 120]], [[104, 120], [58, 84], [8, 48]], [[8, 48], [66, 48], [124, 46]], [[124, 46], [76, 82], [26, 118]]]],
  croix: [110, 110, [[[14, 14], [52, 54], [96, 98]], [[96, 12], [56, 52], [12, 100]]]],
  eclair: [120, 180, [[[76, 8], [50, 48], [22, 92]], [[22, 92], [50, 88], [84, 82]], [[84, 82], [60, 124], [32, 172]]]],
  spirale: [140, 140, [Array.from({ length: 30 }, (_, i) => { const a = i * .55, d = 6 + i * 2; return [70 + Math.cos(a) * d, 70 + Math.sin(a) * d]; })]],
  rayons: [150, 120, [[[20, 104], [14, 80], [6, 58]], [[52, 90], [52, 56], [50, 18]], [[86, 96], [100, 66], [116, 34]], [[112, 112], [130, 100], [146, 90]]]],
  coeur: [140, 130, [[[70, 118], [34, 86], [12, 54], [22, 22], [50, 18], [70, 44]], [[70, 44], [88, 16], [118, 20], [128, 52], [104, 88], [66, 120]]]],
  vague: [300, 50, [Array.from({ length: 13 }, (_, i) => [8 + i * 23.6, i % 2 ? 10 : 38])]],
};
let graine = 11;
export const marque = (forme, classe = '', ep = 9) => { const [w, h, ts] = FORMES[forme]; graine += 97; const r = hasard(graine);
  return `<svg class="trace ${classe}" viewBox="-8 -8 ${w + 16} ${h + 16}" style="--e:${ep}" aria-hidden="true">${[0, 1, 2].map(() => `<g>${ts.map((t, k) => `<path style="--k:${k}" pathLength="1" d="${lisse(t.map(([x, y]) => [x + (r() - .5) * 5, y + (r() - .5) * 5]))}"/>`).join('')}</g>`).join('')}</svg>`; };

/* ---- bord déchiré : une découpe irrégulière en haut et en bas ---- */
export const dechire = (g, n = 46, p = 1.5) => { const r = hasard(g), h = [], b = []; for (let i = 0; i <= n; i++) { const x = n1(100 * i / n); h.push(`${x}% ${n1(r() * p * 8)}px`); b.unshift(`${x}% calc(100% - ${n1(r() * p * 8)}px)`); } return `polygon(${h.concat(b).join(',')})`; };
/* ---- coulures de peinture au bas d'un bloc ---- */
export const coulures = (g, n = 16) => { const r = hasard(g); let d = 'M0 0H1000V14', x = 1000; const w = 1000 / n; for (let i = 0; i < n; i++) { const l = r() ** 2.2 * 120 + 10, e = w * (.22 + r() * .2), c = x - w / 2; d += `L${n1(c + e + 8)} 14Q${n1(c + e)} 14 ${n1(c + e)} 24V${n1(14 + l)}A${n1(e)} ${n1(e)} 0 0 1 ${n1(c - e)} ${n1(14 + l)}V24Q${n1(c - e)} 14 ${n1(c - e - 8)} 14`; x -= w; } return `<svg class="coulures" viewBox="0 0 1000 170" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L0 14Z"/></svg>`; };
