/* Les pages du site. Chaque page a son fichier dans src/vues ; le reste est dans src/commun.mjs. */
import { LOGO, VCF } from './commun.mjs';
import accueil from './vues/accueil.mjs'; import mariages from './vues/mariages.mjs'; import entreprises from './vues/entreprises.mjs'; import clips from './vues/clips.mjs'; import projets from './vues/projets.mjs'; import devis from './vues/devis.mjs';
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="262 120 800 800"><rect x="262" y="120" width="800" height="800" fill="#000"/><g fill="#fbe563" transform="translate(0 18)">${LOGO.map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
const nb = h => h.replace(/(\d) %/g, '$1&nbsp;%').replace(/ ([:?!])/g, '&nbsp;$1');
const h = Object.fromEntries(Object.entries({ accueil, mariages, entreprises, clips, projets, devis }).map(([n, f]) => [(n === 'accueil' ? 'index' : n) + '.html', nb(f())]));
export default { ...h, 'favicon.svg': favicon, 'iamfastoner.vcf': VCF };
