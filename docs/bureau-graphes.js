/* Les graphiques du bureau : une seule couleur, un seul axe, la valeur lue en survolant, au doigt ou aux flèches, et toujours un tableau. */
import { e, s } from './bureau-base.js?v=77f21ce4';
/* points : { nom, court, v, plus } */
export function colonnes(titre, points, unite = 'visiteur') {
  const haut = Math.max(1, ...points.map(p => p.v)), pas = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 1e4, 2e4, 5e4, 1e5].find(x => haut / x <= 4) || Math.ceil(haut / 4), max = Math.max(pas, Math.ceil(haut / pas) * pas), total = points.reduce((a, p) => a + p.v, 0);
  const barres = points.map(p => e('i', { style: { '--v': p.v / max }, c: p.v ? '' : 'rien' })), lu = e('p', { c: 'lu', 'aria-live': 'polite' }); let ici = -1;
  const montrer = i => { if (i === ici) return; barres[ici]?.classList.remove('on'); ici = i; const p = points[i]; barres[i]?.classList.add('on'); lu.replaceChildren(...(p ? [e('b', {}, s(p.v, unite)), ` ${p.nom}${p.plus ? `, ${p.plus}` : ''}`] : [e('b', {}, s(total, unite)), ' en tout'])); };
  const zone = e('div', { c: 'colonnes', tabIndex: 0, role: 'group', 'aria-label': `${titre}. ${s(total, unite)} en tout. Flèches gauche et droite pour lire chaque valeur.`, style: { '--n': points.length }, on: {
    pointermove: x => { const r = x.currentTarget.getBoundingClientRect(); montrer(Math.max(0, Math.min(points.length - 1, Math.floor((x.clientX - r.left) / r.width * points.length)))); }, pointerdown: x => x.currentTarget.dispatchEvent(new PointerEvent('pointermove', x)), pointerleave: x => { if (x.pointerType === 'mouse') montrer(-1); },
    keydown: x => { const d = { ArrowLeft: -1, ArrowRight: 1 }[x.key]; if (d) { x.preventDefault(); montrer(Math.max(0, Math.min(points.length - 1, (ici < 0 ? (d > 0 ? -1 : points.length) : ici) + d))); } }, blur: () => montrer(-1) } }, ...barres);
  montrer(-1); ici = -1;
  const saut = Math.max(1, Math.round(points.length / 4));
  return e('figure', { c: 'graphe' }, e('figcaption', {}, titre), lu,
    e('div', { c: 'plan' }, e('div', { c: 'reperes', 'aria-hidden': 'true' }, ...Array.from({ length: Math.round(max / pas) + 1 }, (_, i) => e('span', { style: { '--v': i * pas / max } }, (i * pas).toLocaleString('fr-FR')))), zone),
    e('div', { c: 'bas', 'aria-hidden': 'true' }, ...points.map((p, i) => i % saut === 0 && points.length - i > saut * .6 && e('span', { style: { left: `${(i + .5) / points.length * 100}%` } }, p.court)).filter(Boolean)),
    tableau(titre, points, unite));
}
const tableau = (titre, points, unite) => e('details', { c: 'tableau' }, e('summary', {}, 'Voir en tableau'), e('div', {}, e('table', {}, e('caption', { c: 'cache' }, titre), e('tbody', {}, ...points.map(p => e('tr', {}, e('th', { scope: 'row' }, p.nom), e('td', {}, s(p.v, unite)), p.plus !== undefined && e('td', {}, p.plus)))))));
export function barres(titre, l, unite = 'visiteur') {
  const max = Math.max(1, ...l.map(x => x.n));
  return e('figure', { c: 'graphe rangs' }, e('figcaption', {}, titre), l.length ? e('ol', {}, ...l.map(x => e('li', {}, e('span', {}, x.nom), e('b', { 'aria-label': s(x.n, unite) }, x.n.toLocaleString('fr-FR')), e('i', { style: { '--v': x.n / max } })))) : e('p', { c: 'rien-encore' }, 'Rien pour l’instant.'));
}
