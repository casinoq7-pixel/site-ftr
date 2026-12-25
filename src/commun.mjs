/* Ce que toutes les pages partagent : lettres, images, haut de page, fiche contact, portes du devis, bas de page. */
import fs from 'node:fs';
import { LOGO, FINI, LIGNE, DEPART, ARRIVEE, BOITE } from './lettres.mjs';
import { bandeLogos, echapper } from './partage.mjs';
import { MAIL, INSTA, MARCHISIO, ROULERA, REMISE, PROMOS, CLIENTS, TYPES, DEMO, ADRESSE } from './config.mjs';
const IMG = JSON.parse(fs.readFileSync('src/images.json'));
const TRACES = JSON.parse(fs.readFileSync('outils/logo-traces.json')).map(p => p.d); // sert au nom « iamfastoner »
export const K = ['f', 't', 'r'];

/* ---- logo : chaque lettre a sa forme finie ; vt = 2 : elle porte aussi son morceau du logo entier, pour l'ouverture ---- */
let num = 0;
export const lettre = (k, vt) => { const [x, w] = BOITE[k], id = 'c' + ++num; return `<svg class="l l-${k}" viewBox="${x} 378 ${w} 248" data-x="${x}" data-w="${w}"${vt === 2 ? ` data-de="${DEPART[k]}" data-vers="${ARRIVEE[k]}"` : ''}${vt ? ` style="view-transition-name:lettre-${k}"` : ''} aria-hidden="true"><path class="fini" d="${FINI[k]}"/>${vt ? `<clipPath id="${id}l"><path d="${FINI[k]}"/></clipPath><g clip-path="url(#${id}l)"><path class="ligne" pathLength="1" d="${LIGNE[k]}"/></g>` : ''}</svg>`; };
export const logo = (c = '') => `<svg class="logo ${c}" viewBox="308 374 702 255" aria-hidden="true">${LOGO.map(d => `<path pathLength="1" d="${d}"/>`).join('')}</svg>`;
export const nom = c => `<svg class="${c}" viewBox="315 637 704 26" aria-hidden="true"><path fill-rule="evenodd" d="${TRACES.slice(4).join('')}"/></svg>`;
export const img = (n, alt, sizes, o = {}) => { const i = IMG[n]; if (!i) throw new Error('image absente : ' + n);
  return `<img src="img/${n}-${i.l[Math.min(1, i.l.length - 1)]}.webp" srcset="${i.l.map(l => `img/${n}-${l}.webp ${l}w`).join(', ')}" sizes="${sizes}" width="${i.w}" height="${i.h}" alt="${alt}"${o.vite ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}${o.pos ? ` style="object-position:${o.pos}"` : ''}>`; };
/* extrait muet posé sur la photo : il ne se charge et ne joue que lorsqu'il est à l'écran */
export const film = (n, o = '') => `<video class="mv" data-src="film/${n}.mp4" data-p="film/${n}-m.mp4"${fs.existsSync(`src/film/${n}-g.mp4`) ? ` data-g="film/${n}-g.mp4"` : ''} muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"${o}></video>`;
export const pause = '<button type="button" class="pause" aria-label="Mettre les vidéos en pause" aria-pressed="false"></button>';
export const lien = (c, t) => `<a class="voir" href="https://www.instagram.com/p/${c}/" target="_blank" rel="noopener">${t}</a>`;
/* une vidéo YouTube : elle s'ouvre dans le lecteur du site (cine.js), rien ne se charge chez YouTube avant l'appui */
export const youtube = (id, titre, classe, dedans) => `<a class="${classe}" href="https://www.youtube.com/watch?v=${id}" data-youtube="${id}" data-titre="${titre}" target="_blank" rel="noopener">${dedans}</a>`;
export const devis = (pour, type) => { const p = [pour && 'pour=' + pour, type && 'type=' + type].filter(Boolean); return 'devis.html' + (p.length ? '?' + p.join('&amp;') : ''); };
export const marchisio = MARCHISIO ? `<a href="${MARCHISIO}" target="_blank" rel="noopener">Mr Marchisio</a>` : '<span>Mr Marchisio</span>';

export const UNIVERS = {
  f: { page: 'mariages.html', film: 'mariages', nom: 'Mariages', phrase: 'Le film de votre journée', photo: 'mariage-parvis', alt: 'Des mariés marchent sur le parvis d’une église, en noir et blanc', pos: '50% 78%', pour: 'particulier',
    offres: [['Le film', 'Toute la journée, des préparatifs à la soirée, montée comme un film.', 'mariage'], ['Film et photos', 'La même équipe pour les images fixes et la vidéo.', 'mariage'], ['Le teaser', 'Une version courte, facile à envoyer à la famille.', 'mariage']] },
  t: { page: 'entreprises.html', film: 'entreprises', nom: 'Entreprises', phrase: 'Films, publicités, grosses productions', photo: 'ifma-louvre', alt: 'Un boxeur lève la jambe devant la pyramide du Louvre', pos: '50% 45%', pour: 'entreprise',
    offres: [['Le film d’entreprise', 'Votre métier, votre équipe ou votre lieu, en quelques minutes.', 'film'], ['La publicité', 'Un film court pour un lancement, une campagne ou les réseaux.', 'publicite'], ['L’événement', 'Le teaser avant, le film après.', 'evenement']] },
  r: { page: 'clips.html', film: 'clips', nom: 'Clips et création', phrase: 'Clips, danse, portraits, pochettes', photo: 'f2f-01', alt: 'Portrait de profil dans la fumée, lumière verte et rouge', pos: '50% 30%', pour: '',
    offres: [['Le clip', 'De l’idée au montage, pour un titre ou un projet complet.', 'clip'], ['La création', 'Danse, texte, court métrage : on écrit et on tourne avec vous.', 'creation'], ['Les visuels de sortie', 'Photos, pochette et déclinaisons pour annoncer le morceau.', 'clip']] },
};

export const tete = (titre, desc, css = '') => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>${titre}</title>
<meta name="description" content="${desc}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#000000">${DEMO ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:title" content="${titre}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${ADRESSE}og.jpg">
<!--versions--><link rel="icon" href="favicon.svg"><link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="style.css">${css ? `<link rel="stylesheet" href="${css}.css">` : ''}<script>T=function(s,o){return(window.MOTS&&MOTS[s]||s).replace(/\\{(\\w+)\\}/g,function(_,k){return o[k]})};document.documentElement.classList.add("js");if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("vif")</script><!--donnees--><script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*.html"},"eagerness":"moderate"}]}</script></head>`;

/* ---- haut de page ---- */
const IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm.4 2A3.4 3.4 0 0 0 4 7.4v9.2A3.4 3.4 0 0 0 7.4 20h9.2a3.4 3.4 0 0 0 3.4-3.4V7.4A3.4 3.4 0 0 0 16.6 4H7.4ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.3-3.6a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z"/></svg>';
const ici = (a, b) => a === b ? ' aria-current="page"' : '';
export const barre = (u, pour = '') => `<header class="barre" id="barre"><nav aria-label="Menu principal"><a class="maison" href="index.html" aria-label="Accueil, Iamfastoner"${ici(u, 'accueil')}>${nom('nom')}</a>
  <div class="ftr">${K.map(k => `<a href="${UNIVERS[k].page}" aria-label="${UNIVERS[k].nom}"${ici(k, u)}>${lettre(k)}<span>${UNIVERS[k].nom.split(' ')[0]}</span></a>`).join('')}</div>
  <div class="liens"><a class="n" href="projets.html"${ici(u, 'projets')}>Projets</a><a class="n" href="index.html#remise">Code −${REMISE} %</a><a class="n" href="mailto:${MAIL}" data-contact>Contact</a><a class="ig" href="https://www.instagram.com/${INSTA}/" target="_blank" rel="noopener" aria-label="Instagram">${IG}</a><!--langue-court--><a class="b-devis" href="${devis(pour || UNIVERS[u]?.pour)}"${ici(u, 'devis')}><span>Devis</span></a><button type="button" class="b-menu" id="b-menu" aria-haspopup="dialog" aria-label="Ouvrir le menu"><i></i><i></i></button></div></nav></header>
<dialog class="menu" id="menu" aria-label="Menu"><div class="m-haut"><a href="index.html" aria-label="Accueil, Iamfastoner">${nom('nom')}</a><button type="button" class="fermer" aria-label="Fermer le menu"></button></div>
  <div class="m-trois">${K.map(k => `<a href="${UNIVERS[k].page}"${ici(k, u)}>${img(UNIVERS[k].photo, '', '100vw', { pos: UNIVERS[k].pos })}${lettre(k)}<span><b>${UNIVERS[k].nom}</b><i>${UNIVERS[k].phrase}</i></span></a>`).join('')}</div>
  <div class="m-bas"><a href="index.html">Accueil</a><a href="projets.html">Projets</a><a href="index.html#remise">Code −${REMISE} %</a><a href="index.html#questions">Questions</a><a href="mailto:${MAIL}" data-contact>Contact</a><!--langue--><a class="gros" href="${devis(pour || UNIVERS[u]?.pour)}">Demander un devis</a></div></dialog>`;

/* ---- fiche contact : elle s'ouvre sur place, depuis n'importe quel lien [data-contact] ---- */
const fiche = `<dialog class="fiche" id="fiche" aria-labelledby="fiche-titre"><div class="f-corps">
  <div class="f-haut">${logo()}<button type="button" class="fermer" aria-label="Fermer la fiche"></button></div>
  <h2 id="fiche-titre">Contact</h2><p>Une date, un lieu, une idée : ça suffit pour commencer.</p>
  <ul><li><a href="mailto:${MAIL}"><b>E-mail</b><span>${MAIL}</span></a><button type="button" data-copie="${MAIL}">Copier</button></li>
    <li><a href="https://www.instagram.com/${INSTA}/" target="_blank" rel="noopener"><b>Instagram</b><span>@${INSTA}</span></a></li>
    <!--telephone--><li><a href="iamfastoner.vcf" download><b>Enregistrer le contact</b><span>Directement dans votre répertoire</span></a></li></ul>
  <div class="f-devis"><b>Vous voulez un devis ?</b><a href="${devis('particulier')}">Particulier</a><a href="${devis('entreprise')}">Entreprise</a></div></div></dialog>`;
export const VCF = ['BEGIN:VCARD', 'VERSION:3.0', 'N:;Iamfastoner;;;', 'FN:Iamfastoner (FTR)', 'ORG:FTR', 'TITLE:Films et photos', `EMAIL;TYPE=INTERNET:${MAIL}`, `URL:https://www.instagram.com/${INSTA}/`, 'END:VCARD', ''].join('\r\n');

/* ---- logos clients ; les blocs <!--nom--> sont remplis par le serveur avec ce qui vient du bureau (serveur/page.js) ---- */
export const confiance = `<section class="confiance"><h2>Ils nous ont fait confiance</h2><div class="tapis"><ul><!--logos-->${bandeLogos(CLIENTS.map(([t, f, w, h]) => [t, 'logos/' + f, w, h]))}<!--/logos--></ul></div></section>`;

/* ---- deux portes vers le devis ---- */
const PORTES = { particulier: ['Particulier', 'Mariage, clip, création, photos', 'mariages', 'mariage-034'], entreprise: ['Entreprise', 'Film d’entreprise, publicité, événement', 'entreprises', 'ifma-040'] };
export const porte = (p, type) => { const [t, s, f, i] = PORTES[p]; return `<a class="porte" href="${devis(p, type)}" data-pour="${p}"><span class="derriere">${img(i, '', '(min-width:760px) 50vw, 100vw')}${film(f)}</span><span class="battant"><b>${t}</b><i>${s}</i><em>Créer ma demande</em></span></a>`; };
export const portes = (type, ordre = ['particulier', 'entreprise']) => `<div class="portes">${ordre.map(p => porte(p, type)).join('')}</div>`;
export const appel = (titre = 'Racontez-nous votre projet.', type = '', ordre) => `<section class="appel" id="contact"><header><h2>${titre}</h2><p>Deux minutes pour poser votre demande. On vous répond avec un devis. <a href="mailto:${MAIL}" data-contact>Ou écrivez-nous directement</a></p></header>${portes(type, ordre)}</section>`;

/* ---- offres : chacune ouvre le devis déjà réglé ---- */
export const offres = (u, titre = 'Les offres') => `<section class="offres"><h2>${titre}</h2><ul>${UNIVERS[u].offres.map(([t, p, y]) => `<li><h3>${t}</h3><p>${p}</p><a href="${devis(UNIVERS[u].pour, y)}">Demander un devis<span class="cache"> : ${t}</span></a></li>`).join('')}</ul><p class="note">Le tarif dépend de la durée, du lieu et de l’équipe. Avec un code, c’est −${REMISE} %. <a href="index.html#remise">Codes et parrainage</a></p></section>`;
const ETAPES = [['Vous écrivez', 'Une date, un lieu, une idée. La page devis met tout au propre.'], ['On en parle', 'On précise l’envie, le format et le budget, puis vous recevez un devis.'], ['On tourne', 'Une équipe adaptée au projet, du mariage intime au grand plateau.'], ['On monte', 'Montage, son et couleur. Vous recevez votre film, prêt à partager.']];
export const etapes = `<section class="etapes"><h2>Comment ça se passe</h2><ol>${ETAPES.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol></section>`;

/* ---- bas de page ---- */
export const pied = (u, js = []) => `<footer>${UNIVERS[u] ? `<nav class="autres" aria-label="Les autres univers">${K.filter(k => k !== u).map(k => `<a href="${UNIVERS[k].page}" data-u="${k}"><span class="a-photo">${img(UNIVERS[k].photo, '', '(min-width:760px) 50vw, 100vw', { pos: UNIVERS[k].pos })}${film(UNIVERS[k].film)}</span>${lettre(k)}<span class="a-mots"><b>${UNIVERS[k].nom}</b><i>${UNIVERS[k].phrase}</i></span></a>`).join('')}</nav>` : ''}
  <div class="final">${logo()}</div><div class="bas">${nom('nom')}<p>Films et photos. Meaux, France.</p><p><a href="mailto:${MAIL}" data-contact>Contact</a><a href="devis.html">Demander un devis</a><a href="projets.html">Tous les projets</a><a href="index.html#remise">Codes et parrainage</a><a href="https://www.instagram.com/${INSTA}/" target="_blank" rel="noopener">Instagram</a><a href="mentions.html">Mentions légales</a><!--langue--></p></div></footer>${fiche}${[...js, 'site.js', 'lenis.min.js', 'mouvement.js', 'effets.js', 'cine.js'].map(f => `<script src="${f}" defer></script>`).join('')}</body></html>`;
/* ce que le bureau ajoute dans une page d'univers : ses derniers projets, puis les avis */
export const ajouts = '<!--nouveaux-->', avis = '<!--avis-->';
export { echapper, ROULERA, MAIL, INSTA, REMISE, PROMOS, CLIENTS, TYPES, LOGO };
