/* Les pages du site. Chaque page a son fichier dans src/vues ; le reste est dans src/commun.mjs. */
import { LOGO, VCF } from './commun.mjs'; import { CLIENTS } from './config.mjs'; import fs from 'node:fs';
import accueil from './vues/accueil.mjs'; import mariages from './vues/mariages.mjs'; import entreprises from './vues/entreprises.mjs'; import clips from './vues/clips.mjs'; import projets from './vues/projets.mjs'; import devis from './vues/devis.mjs'; import mentions from './vues/mentions.mjs'; import proposition from './vues/proposition.mjs'; import bureau from './vues/bureau.mjs'; import perdue from './vues/404.mjs';
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="262 120 800 800"><rect x="262" y="120" width="800" height="800" fill="#000"/><g fill="#fbe563" transform="translate(0 18)">${LOGO.map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
const nb = h => h.replace(/(\d) %/g, '$1&nbsp;%').replace(/ ([:?!])/g, '&nbsp;$1');
const h = Object.fromEntries(Object.entries({ accueil, mariages, entreprises, clips, projets, devis, mentions, proposition, bureau, 404: perdue }).map(([n, f]) => [(n === 'accueil' ? 'index' : n) + '.html', nb(f())]));
/* ce que le bureau a besoin de connaître du site : ses phrases, ses photos, ses films, ses logos */
const PAGES = { index: 'Accueil', mariages: 'Mariages', entreprises: 'Entreprises', clips: 'Clips et création', projets: 'Projets', devis: 'Demande de devis' }, photos = {}, films = {}, textes = {}, IMG = JSON.parse(fs.readFileSync('src/images.json')), dejavu = new Set();
for (const [n, titre] of Object.entries(PAGES)) {
  const p = h[n + '.html'], lisible = p.replace(/<!--[^]*?-->/g, '').replace(/<(script|style|svg|dialog)\b[^]*?<\/\1>/g, '<x>');
  for (const [, i, alt] of p.matchAll(/<img src="img\/([\w-]+)-\d+\.webp[^>]*? alt="([^"]*)"/g)) { const x = photos[i] ||= { n: i, l: IMG[i].l, r: +(IMG[i].w / IMG[i].h).toFixed(3), alt: '', pages: [] }; x.alt ||= alt; if (!x.pages.includes(titre)) x.pages.push(titre); }
  for (const [, code] of p.matchAll(/<a class="voir" href="https:\/\/www\.instagram\.com\/p\/([\w-]+)\/"[^>]*>Voir le film/g)) films[code] ||= { page: titre, nom: '' };
  for (const c in films) { const i = p.indexOf(`/p/${c}/`); if (i > 0 && !films[c].nom) films[c].nom = [...p.slice(0, i).matchAll(/<h[12][^>]*>([^]*?)<\/h[12]>/g)].at(-1)?.[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() || titre; if (n === 'mariages') films[c].nom = 'Film de mariage'; }
  textes[titre] = [...lisible.matchAll(/>([^<>]+)(?=<)/g)].map(m => m[1].trim()).filter(t => /[a-zà-ÿ]{2}/i.test(t) && !t.includes('@') && !['&amp;', 'Mr Marchisio'].includes(t) && !dejavu.has(t) && dejavu.add(t));
}
const site = JSON.stringify({ textes, photos: Object.values(photos), films, logos: CLIENTS.map(([nom, f, w, h]) => ({ id: f.replace('.', '-'), nom, f, w, h })) });
export default { ...h, 'bureau.json': site, 'favicon.svg': favicon, 'iamfastoner.vcf': VCF };
