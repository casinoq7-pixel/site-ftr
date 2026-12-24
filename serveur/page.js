/* Pose dans une page déjà fabriquée ce qui a été changé dans le bureau, avant de l'envoyer au visiteur : aucun clignotement, rien à attendre.
   Si la base ne répond pas, la page d'origine part telle quelle. */
import { html, jourParis } from './commun.js';
import { lireContenu, VIDE } from './contenu.js';
import { MAIL, INSTA, CLIENTS } from '../src/config.mjs';
import { bandeLogos, carteProjet, blocAvis, PRIVE, HEBERGEUR } from '../src/partage.mjs';
import { anglais } from '../src/langue.mjs';

const GARDE = 15000; // un changement du bureau est visible partout en 15 secondes au plus
let memoire = null, lu = 0;
export const oublier = () => { memoire = null; };
export async function contenuDuSite(env) {
  if (memoire && Date.now() - lu < GARDE) return memoire;
  try { memoire = await lireContenu(env.DB); } catch (e) { if (!/no such table/.test(e.message)) console.error(e); memoire = VIDE(); }
  lu = Date.now();
  return memoire;
}
const image = (c, id, alt, sizes) => { const m = c.medias[id], l = m.largeurs, x = m.type === 'logo' ? 'png' : 'jpg'; return `<img src="media/${id}-${l[Math.min(1, l.length - 1)]}.${x}" srcset="${l.map(w => `media/${id}-${w}.${x} ${w}w`).join(', ')}" sizes="${sizes}" width="${l.at(-1)}" height="${Math.round(l.at(-1) / m.ratio)}" alt="${html(alt)}" loading="lazy" decoding="async">`; };
const bloc = (p, nom, f) => p.replace(new RegExp(`<!--${nom}-->(?:[^]*?<!--/${nom}-->)?`), f);
export const tel = t => t.replace(/[^+\d]/g, '').replace(/^0(?=\d{9}$)/, '+33');

export function habiller(p, c, { page, prises = c.prises, langue = 'fr' } = {}) {
  const dit = langue === 'en' ? anglais : x => x; // nos phrases passent en anglais ; ce qui est tapé dans le bureau reste tel quel
  const i = c.infos, projets = c.projets.filter(x => !x.cache && c.medias[x.photo] && (!x.film || c.medias[x.film]));
  /* photos remplacées, partout où elles apparaissent */
  for (const [n, id] of Object.entries(c.remplace)) if (c.medias[id]) p = p.replace(new RegExp(`<img src="img/${n}-\\d+\\.webp[^"]*" srcset="[^"]*" sizes="([^"]*)" width="\\d+" height="\\d+" alt="([^"]*)"( fetchpriority="high")?(?: loading="lazy" decoding="async")?`, 'g'), (m, sizes, alt, vite) => image(c, id, '', sizes).replace('alt=""', `alt="${alt}"`).replace(' loading="lazy" decoding="async">', vite || ' loading="lazy" decoding="async"'));
  /* phrases changées */
  if (Object.keys(c.textes).length) p = p.replace(/>([^<>]+)(?=<)/g, (m, t) => { const n = t.trim(), v = Object.hasOwn(c.textes, n) && c.textes[n]; return v ? `>${t.replace(n, () => html(v).replace(/ (?=[:?!%])/g, '&nbsp;'))}` : m; });
  if (c.logos) {
    const l = c.logos.filter(x => !x.cache).map(x => { const m = c.medias[x.id], o = CLIENTS.find(([, f]) => f === x.id.replace(/-(svg|webp|png)$/, '.$1')); return m ? [x.nom, `media/${x.id}-${m.largeurs.at(-1)}.png`, m.largeurs.at(-1), Math.round(m.largeurs.at(-1) / m.ratio)] : o && [x.nom, `logos/${o[1]}`, o[2], o[3]]; }).filter(Boolean);
    p = bloc(p, 'logos', () => bandeLogos(l));
    if (!l.length) p = p.replace('<section class="confiance"', '<section class="confiance" hidden');
  }
  p = bloc(p, 'projets', () => projets.map(x => carteProjet(x, image(c, x.photo, x.titre, '(min-width:760px) 50vw, 100vw'))).join(''));
  p = bloc(p, 'nouveaux', () => { const l = projets.filter(x => x.u === page).slice(0, 6); return l.length ? `<section class="nouveaux">${dit('<h2>Les derniers projets</h2>')}<div class="grille">${l.map(x => carteProjet(x, image(c, x.photo, x.titre, '(min-width:760px) 50vw, 100vw'))).join('')}</div></section>` : ''; });
  if (projets.length) p = p.replace(/(<p id="combien" role="status">)(\d+)/, (m, a, n) => a + (+n + projets.length));
  p = bloc(p, 'avis', () => blocAvis(c.avis.filter(a => !['f', 't', 'r'].includes(page) || !a.u || a.u === page)).replace(/<h2>.*?<\/h2>/, dit));
  /* coordonnées */
  p = bloc(p, 'telephone', () => [i.tel && `<li><a href="tel:${tel(i.tel)}">${dit('<b>Téléphone</b>')}<span>${html(i.tel)}</span></a></li>`, i.whatsapp && `<li><a href="https://wa.me/${tel(i.whatsapp).replace('+', '')}" target="_blank" rel="noopener"><b>WhatsApp</b><span>${html(i.whatsapp)}</span></a></li>`].filter(Boolean).join(''));
  if (i.marchisio) p = p.replaceAll('<span>Mr Marchisio</span>', `<a href="${html(i.marchisio)}" target="_blank" rel="noopener">Mr Marchisio</a>`);
  if (i.mail) p = p.replaceAll(MAIL, html(i.mail));
  if (i.insta) p = p.replaceAll(`instagram.com/${INSTA}/`, `instagram.com/${i.insta}/`).replaceAll(`@${INSTA}<`, `@${i.insta}<`);
  p = bloc(p, 'editeur', () => [['Éditeur', [i.raison, i.statut].filter(Boolean).join(', ')], ['Adresse', i.adresse], ['SIRET', i.siret], ['TVA', i.tva], ['Responsable de la publication', i.directeur], ['Téléphone', i.tel]].filter(([, v]) => v).map(([k, v]) => `<div>${dit(`<dt>${k}</dt>`)}<dd>${html(v)}</dd></div>`).join(''));
  /* « Voir le film » ouvre le film complet sur place, une fois qu'il est déposé dans le bureau */
  for (const [code, id] of Object.entries(c.films)) if (c.medias[id]) p = p.replace(new RegExp(`<a class="voir" href="https://www\\.instagram\\.com/p/${code}/"[^>]*>([^<]*)`, 'g'), (m, t) => `<a class="voir" href="media/${id}.mp4" data-film="${html(c.medias[id].titre)}">${t.replace(/ (sur|on) Instagram/, '')}`);
  p = bloc(bloc(p, 'prive', () => dit(PRIVE)), 'hebergeur', () => dit(HEBERGEUR));
  const auj = jourParis();
  return bloc(p, 'donnees', () => `<script>window.FTR=${JSON.stringify({ serveur: true, prises: prises ? prises.filter(d => d >= auj) : null }).replace(/</g, '\\u003c')}</script>`);
}
