/* Morceaux de page écrits une seule fois, utilisés par la fabrication (construire.mjs) et par le serveur (serveur/page.js). */
import { FINI, BOITE } from './lettres.mjs';
export const echapper = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lettre = k => { const [x, w] = BOITE[k]; return `<svg class="l l-${k}" viewBox="${x} 378 ${w} 248" aria-hidden="true"><path class="fini" d="${FINI[k]}"/></svg>`; };

/* ---- logos clients : une grille fixe ; à surface égale quelle que soit leur forme. Un logo : nom, fichier, largeur, hauteur ---- */
const haut = (w, h) => Math.min(1.32, Math.max(.5, Math.sqrt(1.55 * h / w))).toFixed(2);
/* une ligne de CLIENTS (config.mjs) devient un logo à afficher : sa version noire passe devant quand elle existe */
export const logoClient = ([nom, f, w, h, noir], titre = nom) => noir ? [titre, 'logos/' + noir[0], noir[1], noir[2]] : [titre, 'logos/' + f, w, h];
export const grilleLogos = l => l.map(([t, f, w, h]) => `<li><img src="${echapper(f)}" alt="${echapper(t)}" width="${w}" height="${h}" style="--h:${haut(w, h)}" loading="lazy" decoding="async"></li>`).join('');

/* ---- un projet ajouté depuis le bureau : son film s'ouvre sur place, sinon son lien s'ouvre ailleurs ---- */
export const carteProjet = (p, image) => { const film = p.film && `media/${p.film}.mp4`, dedans = `<span class="vue">${image}</span><span class="titre">${lettre(p.u)}<b>${echapper(p.titre)}</b><i>${echapper(p.phrase)}</i></span>`;
  return film ? `<a class="carte" data-u="${p.u}" href="${film}" data-film="${echapper(p.titre)}">${dedans}</a>` : p.lien ? `<a class="carte" data-u="${p.u}" href="${echapper(p.lien)}" target="_blank" rel="noopener">${dedans}</a>` : `<div class="carte" data-u="${p.u}">${dedans}</div>`; };

/* ---- avis clients : rien ne s'affiche tant qu'il n'y en a pas ---- */
export const blocAvis = l => l.length ? `<section class="avis"><h2>Ce qu’ils en disent</h2><ul>${l.map(a => `<li><blockquote>${echapper(a.texte)}</blockquote><p><b>${echapper(a.nom)}</b>${a.role ? `<span>${echapper(a.role)}</span>` : ''}</p></li>`).join('')}</ul></section>` : '';

/* ---- vie privée, quand le site tourne avec son serveur ---- */
export const PRIVE = `<h2>Vos informations</h2>
<h3>Quand vous demandez un devis</h3><p>On garde ce que vous écrivez dans le formulaire, pour vous répondre et préparer le projet. Une demande est effacée au bout de trois ans.</p>
<h3>Quand vous visitez le site</h3><p>On compte les visites : la page, le pays, le type d’appareil et le site d’où vous venez. Pas de cookie, pas d’adresse IP gardée avec ces chiffres, et personne n’est suivi d’un jour à l’autre. Ils sont effacés au bout de treize mois.</p>
<h3>Pour protéger le site</h3><p>Quand une demande est envoyée, qu’un devis est ouvert ou qu’un code est créé, l’adresse IP est gardée trente jours, puis effacée.</p>
<h3>Quand vous lancez une vidéo YouTube</h3><p>Rien ne part chez YouTube avant votre clic. Ensuite, le lecteur vient de YouTube, qui applique ses propres règles.</p>
<h3>Dans votre navigateur</h3><p>Le brouillon du devis, votre code de parrainage et le choix du mode clair ou sombre restent sur votre appareil.</p>
<h3>Vos droits</h3><p>Vous pouvez demander à voir, corriger ou effacer vos informations en nous écrivant. Personne d’autre n’y a accès et rien n’est vendu. En cas de désaccord, vous pouvez saisir la CNIL.</p>`;
export const HEBERGEUR = 'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis';
