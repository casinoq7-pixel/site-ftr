/* Les pages du site. Chaque page a son fichier dans src/vues ; le reste est dans src/commun.mjs. */
import { LOGO, VCF } from './commun.mjs'; import { CLIENTS, ADRESSE } from './config.mjs'; import { EN, MOTS_JS, anglais, inutiles } from './langue.mjs'; import { PRIVE, HEBERGEUR, blocAvis } from './partage.mjs'; import fs from 'node:fs';
import accueil from './vues/accueil.mjs'; import mariages from './vues/mariages.mjs'; import entreprises from './vues/entreprises.mjs'; import clips from './vues/clips.mjs'; import projets from './vues/projets.mjs'; import devis from './vues/devis.mjs'; import mentions from './vues/mentions.mjs'; import galerie from './vues/galerie.mjs'; import apropos from './vues/apropos.mjs'; import lesavis from './vues/avis.mjs'; import questions from './vues/questions.mjs'; import proposition from './vues/proposition.mjs'; import bureau from './vues/bureau.mjs'; import perdue from './vues/404.mjs';
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="262 120 800 800"><rect x="262" y="120" width="800" height="800" fill="#000"/><g fill="#fbe563" transform="translate(0 18)">${LOGO.map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
const nb = h => h.replace(/(\d) %/g, '$1&nbsp;%').replace(/ ([:?!])/g, '&nbsp;$1');
const h = Object.fromEntries(Object.entries({ accueil, mariages, entreprises, clips, projets, devis, galerie, avis: lesavis, 'a-propos': apropos, questions, mentions, proposition, bureau, 404: perdue }).map(([n, f]) => [(n === 'accueil' ? 'index' : n) + '.html', nb(f())]));
/* la version anglaise, le lien pour passer de l'une à l'autre, et l'adresse des deux pour Google */
const manque = new Set(), versions = (fr, en) => `<link rel="alternate" hreflang="fr" href="${ADRESSE}${fr}.html"><link rel="alternate" hreflang="en" href="${ADRESSE}${en}.html"><link rel="alternate" hreflang="x-default" href="${ADRESSE}${en}.html">`.replace(`"${ADRESSE}index.html"`, `"${ADRESSE}"`);
const poser = (p, fr, vers, l) => { const [court, long, titre] = l === 'en' ? ['EN', 'English', 'English version'] : ['FR', 'Français', 'Version française'], a = `href="${vers}.html" hreflang="${l}" lang="${l}" data-langue`; return p.replace('<!--versions-->', fr === 'proposition' ? '' : `<link rel="canonical" href="${ADRESSE}${l === 'en' ? fr : EN[fr]}.html">`.replace('/index.html"', '/"') + versions(fr, EN[fr])).replace('<!--langue-court-->', `<a class="langue" ${a} aria-label="${titre}">${court}</a>`).replaceAll('<!--langue-->', `<a ${a}>${long}</a>`); };
for (const [fr, en] of Object.entries(EN)) { h[en + '.html'] = poser(anglais(h[fr + '.html'], manque), fr, fr, 'fr').replace('<script src="', '<script src="en.js" defer></script><script src="'); h[fr + '.html'] = poser(h[fr + '.html'], fr, en, 'en'); }
/* ce que le serveur ajoutera lui-même doit aussi avoir sa traduction */
anglais(PRIVE + HEBERGEUR + blocAvis([{ texte: '', nom: '' }]) + ['Les derniers projets', 'Téléphone', 'Éditeur', 'Adresse', 'TVA', 'Responsable de la publication'].map(t => `<b>${t}</b>`).join(''), manque);
for (const f of ['site', 'mariages', 'ouvre', 'devis', 'proposition', 'mouvement', 'effets', 'cine', 'intro', 'verre']) for (const [, t] of fs.readFileSync(`src/${f}.js`, 'utf8').matchAll(/\bT\('((?:[^'\\]|\\.)*)'/g)) if (!Object.hasOwn(MOTS_JS, t)) manque.add(`${f}.js : ${t}`);
if (manque.size) throw new Error(`Sans traduction anglaise (src/langue.mjs) :\n${[...manque].join('\n')}`);
if (inutiles().length) throw new Error(`Traductions qui ne servent plus (src/langue.mjs) :\n${inutiles().join('\n')}`);

/* ce que le bureau a besoin de connaître du site : ses phrases, ses photos, ses films, ses logos */
const PAGES = { index: 'Accueil', mariages: 'Mariage', entreprises: 'Publicité et reportage', clips: 'Clips et films', projets: 'Réalisations', galerie: 'Galerie', avis: 'Avis', 'a-propos': 'À propos', questions: 'Questions et parrainage', devis: 'Demande de devis' }, photos = {}, films = {}, textes = {}, IMG = JSON.parse(fs.readFileSync('src/images.json')), dejavu = new Set();
const phrases = p => [...p.replace(/<!--[^]*?-->/g, '').replace(/<(script|style|svg|dialog)\b[^]*?<\/\1>/g, '<x>').matchAll(/>([^<>]+)(?=<)/g)].map(m => m[1].trim()).filter(t => /[a-zà-ÿ]{2}/i.test(t) && !t.includes('@') && !['&amp;', 'Mr Marchisio', 'EN', 'FR', 'English', 'Français'].includes(t) && !dejavu.has(t) && dejavu.add(t));
for (const [n, titre] of Object.entries(PAGES)) {
  const p = h[n + '.html'];
  for (const [, i, alt] of p.matchAll(/<img src="img\/([\w-]+)-\d+\.webp[^>]*? alt="([^"]*)"/g)) { const x = photos[i] ||= { n: i, l: IMG[i].l, r: +(IMG[i].w / IMG[i].h).toFixed(3), alt: '', pages: [] }; x.alt ||= alt; if (!x.pages.includes(titre)) x.pages.push(titre); }
  for (const [, code] of p.matchAll(/<a class="voir" href="https:\/\/www\.instagram\.com\/p\/([\w-]+)\/"[^>]*>Voir le film/g)) films[code] ||= { page: titre, nom: '' };
  for (const c in films) { const i = p.indexOf(`/p/${c}/`); if (i > 0 && !films[c].nom) films[c].nom = [...p.slice(0, i).matchAll(/<h[12][^>]*>([^]*?)<\/h[12]>/g)].at(-1)?.[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() || titre; if (n === 'mariages') films[c].nom = 'Film de mariage'; }
  textes[titre] = phrases(p);
}
/* les phrases anglaises se changent aussi dans le bureau, page par page */
for (const [n, titre] of Object.entries(PAGES)) textes[`${titre}, en anglais`] = phrases(h[EN[n] + '.html']);
const site = JSON.stringify({ textes, photos: Object.values(photos), films, logos: CLIENTS.map(([nom, f, w, h]) => ({ id: f.replace('.', '-'), nom, f, w, h })) });
export default { ...h, 'en.js': `window.MOTS=${JSON.stringify(MOTS_JS)};`, 'bureau.json': site, 'favicon.svg': favicon, 'iamfastoner.vcf': VCF };
