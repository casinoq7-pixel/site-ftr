/* Ce que toutes les pages partagent : lettres, images, haut de page, fiche contact, portes du devis, bas de page. */
import fs from 'node:fs';
import { LOGO, FINI, LIGNE, DEPART, ARRIVEE, BOITE } from './lettres.mjs';
import { grilleLogos, logoClient, echapper } from './partage.mjs';
import { MAIL, INSTA, MARCHISIO, ROULERA, REMISE, PROMOS, CLIENTS, CATEGORIES, TYPES, MENU, DEMO, ADRESSE, AVIS, NOCES } from './config.mjs';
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
  f: { page: 'mariages.html', film: 'mariages', nom: 'Mariage', phrase: 'Le film de votre vie', photo: 'mariage-parvis', alt: 'Des mariés marchent sur le parvis d’une église, en noir et blanc', pos: '50% 78%', pour: 'particulier',
    offres: [['Le film', 'Toute la journée, des préparatifs à la soirée, montée comme un film.', 'mariage'], ['Film et photos', 'La même équipe pour les images fixes et la vidéo.', 'mariage'], ['Le teaser', 'Une version courte, facile à envoyer à la famille.', 'mariage']] },
  t: { page: 'entreprises.html', film: 'entreprises', nom: 'Publicité et reportage', phrase: 'Interviews, podcasts, documentaires, films institutionnels', photo: 'ifma-louvre', alt: 'Un boxeur lève la jambe devant la pyramide du Louvre', pos: '50% 45%', pour: 'entreprise',
    offres: [['Le film d’entreprise', 'Votre métier, votre équipe ou votre lieu, en quelques minutes.', 'film'], ['La publicité', 'Un film court pour un lancement, une campagne ou les réseaux.', 'publicite'], ['L’événement', 'Le teaser avant, le film après.', 'evenement']] },
  r: { page: 'clips.html', film: 'clips', nom: 'Clips et films', phrase: 'Clips musicaux, live sessions, créations visuelles', photo: 'f2f-01', alt: 'Portrait de profil dans la fumée, lumière verte et rouge', pos: '50% 30%', pour: '',
    offres: [['Le clip', 'De l’idée au montage, pour un titre ou un projet complet.', 'clip'], ['La création', 'Danse, texte, court métrage : on écrit et on tourne avec vous.', 'creation'], ['Les visuels de sortie', 'Photos, pochette et déclinaisons pour annoncer le morceau.', 'clip']] },
};

export const tete = (titre, desc, css = '') => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>${titre}</title>
<meta name="description" content="${desc}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f7f6f2">${DEMO ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:title" content="${titre}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${ADRESSE}og.jpg">
<!--versions--><link rel="icon" href="favicon.svg"><link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="style.css">${css ? `<link rel="stylesheet" href="${css}.css">` : ''}<script>T=function(s,o){return(window.MOTS&&MOTS[s]||s).replace(/\\{(\\w+)\\}/g,function(_,k){return o[k]})};document.documentElement.classList.add("js");if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("vif");try{if(localStorage.getItem("ftr-theme")==="sombre")document.documentElement.dataset.theme="sombre"}catch(e){}</script><!--donnees--><script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*.html"},"eagerness":"moderate"}]}</script></head>`;

/* ---- haut de page ---- */
const ici = (a, b) => a === b ? ' aria-current="page"' : '';
/* la barre : la signature à gauche, les rubriques au centre, l'essentiel à droite. Réalisations déroule les catégories. Sur l'accueil, elle est posée sur les vidéos tant qu'on est en haut (classe « sur »). */
const GLYPHE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg>`;
const theme = `<button type="button" class="b-theme" aria-label="Passer en mode sombre"><svg class="lune" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.800a8.600 8.600 0 1 0 10.800 10.800z"/></svg><svg class="soleil" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.500v2.600M12 18.900v2.600M2.500 12h2.600M18.900 12h2.600M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/></svg></button>`;
const insta = c => `<a class="${c}" href="https://www.instagram.com/${INSTA}/" target="_blank" rel="noopener" aria-label="Instagram">${GLYPHE}</a>`;
const categories = CATEGORIES.map(([n, v]) => `<a href="${v}">${n}</a>`).join('');
export const barre = (u, pour = '') => { const d = `href="${devis(pour || UNIVERS[u]?.pour)}"`, real = UNIVERS[u] || u === 'projets';
  return `<header class="barre${u === 'accueil' ? ' sur' : ''}" id="barre"><nav aria-label="Menu principal"><a class="maison" href="index.html" aria-label="I am Fastoner, accueil"${ici(u, 'accueil')}>${nom('nom')}${logo()}</a>
  <div class="liens"><a class="n" href="index.html"${ici(u, 'accueil')}>Accueil</a><button type="button" class="n" id="b-univers" aria-expanded="false" aria-controls="univers"${real ? ' aria-current="true"' : ''}>Réalisations</button><a class="n" href="galerie.html"${ici(u, 'galerie')}>Galerie</a><a class="n" href="avis.html"${ici(u, 'avis')}>Avis</a><a class="n" href="a-propos.html"${ici(u, 'a-propos')}>À propos</a><div class="univers" id="univers" inert>${categories}</div></div>
  <div class="droite">${insta('b-insta')}<!--langue-court-->${theme}<a class="b-devis" ${d}${ici(u, 'devis')}>Devis</a><button type="button" class="b-menu" id="b-menu" aria-haspopup="dialog" aria-label="Ouvrir le menu"><b><i></i><i></i></b></button></div></nav></header>
<dialog class="menu" id="menu" aria-label="Menu" autofocus tabindex="-1"><div class="m-vue" aria-hidden="true">${MENU.map((m, n) => `<span${n ? '' : ' class="on"'}>${img(m.image, '', '(min-width:900px) 42vw, 100vw', { pos: m.pos })}</span>`).join('')}</div>
  <div class="m-corps"><div class="m-haut"><a class="maison" href="index.html" aria-label="I am Fastoner, accueil">${nom('nom')}${logo()}</a><button type="button" class="b-fermer fermer"><span>Fermer</span></button></div>
  <ul class="m-liste">${MENU.map(m => `<li><a href="${m.vers === 'contact' ? 'mailto:' + MAIL : m.vers}"${m.vers === 'contact' ? ' data-contact' : ici(m.page, UNIVERS[u] ? 'projets' : u)}><b><span>${m.nom}</span></b>${m.phrase ? `<i>${m.phrase}</i>` : ''}</a>${m.univers ? `<p>${categories}</p>` : ''}</li>`).join('')}</ul>
  <div class="m-bas"><div>${insta('b-insta')}<!--langue-->${theme}</div><a class="gros" ${d}>Demander un devis</a></div></div></dialog>`; };

/* ---- ouverture commune aux trois univers : le film passe dans la lettre, puis on entre dedans (ouvre.js) ---- */
const COEUR = { f: [470, 407.7, 28], t: [643, 540, 40], r: [936, 578, 39] };
export const ouverture = (k, lignes, p, liens, photo, alt, nomFilm, fin, pos = '50% 50%') => { const [X, L] = BOITE[k], H = 248, [cx, cy, r] = COEUR[k];
  return `<section class="ouvre" data-boite="${X},${L},${cx},${cy},${r}"><span class="ancre" id="film"></span><svg class="coupe" aria-hidden="true"><clipPath id="coupe" clipPathUnits="objectBoundingBox"><path transform="scale(${1 / L} ${1 / H}) translate(${-X} -378)" d="${FINI[k]}"/></clipPath></svg><div class="o-scene">
  <div class="o-grille"><div class="o-place" style="aspect-ratio:${L}/${H}">${img(photo, '', '100vw', { vite: 1, pos })}</div><div class="h-mots o-mots"><h1>${lignes.map(l => `<span>${l}</span>`).join(' ')}</h1><p>${p}</p><div class="h-liens">${liens}</div></div></div>
  <div class="o-fond">${img(photo, alt, '100vw', { vite: 1, pos })}${film(nomFilm)}</div><svg class="o-trou" aria-hidden="true"><path d="M-40000 -40000H40000V40000H-40000Z${FINI[k]}"/></svg>
  <div class="o-fin">${fin}${pause}</div></div></section>`; };

/* ---- un projet : l'image prend toute la largeur et porte le titre, la fiche et deux vues suivent ---- */
export const projet = (id, [n, alt, pos], t, p, faits, liens, petites, f) => `<article class="projet" id="${id}"><header class="une"><figure>${img(n, alt, '100vw', { pos })}${f ? film(f) : ''}</figure><h2>${t}</h2></header><div class="p-corps"><div class="p-mots"><p>${p}</p><dl>${faits.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${liens}</div><div class="petites">${petites.map(([m, a, o]) => `<figure>${img(m, a, '(min-width:900px) 32vw, 50vw', { pos: o })}</figure>`).join('')}</div></div></article>`;
/* une série de photos : le titre à gauche, le texte à droite, trois images dessous */
export const serie = (id, t, p, liens, photos) => `<article class="serie" id="${id}"><header><h2>${t}</h2><div><p>${p}</p>${liens}</div></header><div class="s-photos">${photos.map(([m, a, o]) => `<figure>${img(m, a, '(min-width:900px) 33vw, 100vw', { pos: o })}</figure>`).join('')}</div></article>`;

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
export const confiance = `<section class="confiance"><h2>Ils nous ont fait confiance</h2><ul class="clients"><!--logos-->${grilleLogos(CLIENTS.map(c => logoClient(c)))}<!--/logos--></ul></section>`;

/* ---- deux portes vers le devis ---- */
const PORTES = { particulier: ['Particulier', 'Mariage, clip, création, photos', 'mariages', 'mariage-034'], entreprise: ['Entreprise', 'Film d’entreprise, publicité, événement', 'entreprises', 'ifma-040'] };
export const porte = (p, type) => { const [t, s, f, i] = PORTES[p]; return `<a class="porte" href="${devis(p, type)}" data-pour="${p}"><span class="derriere">${img(i, '', '(min-width:760px) 50vw, 100vw')}${film(f)}</span><span class="battant"><b>${t}</b><i>${s}</i><em>Créer ma demande</em></span></a>`; };
export const portes = (type, ordre = ['particulier', 'entreprise']) => `<div class="portes">${ordre.map(p => porte(p, type)).join('')}</div>`;
export const appel = (titre = 'Racontez-nous votre projet.', type = '', ordre) => `<section class="appel" id="contact"><header><h2>${titre}</h2><p>Deux minutes pour poser votre demande. On vous répond avec un devis. <a href="mailto:${MAIL}" data-contact>Ou écrivez-nous directement</a></p></header>${portes(type, ordre)}</section>`;

/* ---- offres : chacune ouvre le devis déjà réglé ---- */
export const offres = (u, titre = 'Les offres') => `<section class="offres"><h2>${titre}</h2><ul>${UNIVERS[u].offres.map(([t, p, y]) => `<li><h3>${t}</h3><p>${p}</p><a href="${devis(UNIVERS[u].pour, y)}">Demander un devis<span class="cache"> : ${t}</span></a></li>`).join('')}</ul><p class="note">Le tarif dépend de la durée, du lieu et de l’équipe. Avec un code, c’est −${REMISE} %. <a href="questions.html#remise">Codes et parrainage</a></p></section>`;
const ETAPES = [['Votre projet', 'Vous partagez votre idée, vos besoins et votre date.'], ['Notre échange', 'Nous définissons ensemble la direction artistique et les objectifs de votre projet.'], ['La réalisation', 'De la préparation à la livraison, votre projet prend vie.']];
const lesEtapes = (titre, photos) => `<section class="etapes"><h2>${titre}</h2><ol>${ETAPES.map(([t, p], i) => `<li>${photos ? `<figure>${img(photos[i][0], photos[i][1], '(min-width:760px) 20vw, 34vw', { pos: photos[i][2] })}</figure><div>` : ''}<h3>${t}</h3><p>${p}</p>${photos ? '</div>' : ''}</li>`).join('')}</ol></section>`;
export const etapes = lesEtapes('Comment ça se passe ?');
/* sur l'accueil : le même déroulé, avec une photo par étape (fichier, description, cadrage) */
export const etapesPhotos = photos => lesEtapes('De l’idée à l’image', photos);

/* ---- à propos de moi : trois photos, trois textes, en alternance. Dans l'ordre : titre, texte, photo de src/img, description. La dernière partie est la signature. ---- */
const MOI = [
  ['I AM FASTONER', 'Passionné de création depuis toujours, j’ai commencé par le dessin, le graphisme et les fresques murales. Mes voyages m’ont ensuite amené vers la photographie, puis mon amour pour la musique vers la réalisation de clips.', 'moi-rouge', 'Iamfastoner de face, bob noir, devant un fond rouge'],
  ['FROM PASSION TO PROFESSION', 'Depuis 2019, j’ai développé mon savoir-faire à travers différents projets et collaborations avec des artistes, des marques et des entreprises, en construisant progressivement ma propre identité visuelle.', 'moi-camera', 'Iamfastoner en tournage, la caméra sur son stabilisateur, en noir et blanc'],
  ['YOUR STORY. YOUR IDENTITY.', 'Aujourd’hui, je mets mon expérience, mon regard et ma créativité au service de chaque projet. Mon objectif : créer une expérience visuelle forte, singulière et fidèle à votre identité, en tenant compte de vos ambitions et de votre budget.', 'moi-studio', 'Iamfastoner assis dans son studio, une caméra dans les mains, le logo FTR sur une vieille télévision'],
];
export const moi = (h, liens = '') => `<section class="moi"><${h} class="m-titre">À propos de moi</${h}>${MOI.map(([t, p, n, a]) => `<article style="--r:${(IMG[n].w / IMG[n].h).toFixed(4)}"><figure>${img(n, a, '(min-width:760px) 44vw, 90vw')}</figure><div><h3>${t.replace('. ', '.<br>')}</h3><p>${p}</p></div></article>`).join('')}${liens}</section>`;

/* ---- avis de Mariages.net : la note, un extrait, qui a écrit, et le lien vers les textes complets ---- */
const ETOILES = `<svg class="etoiles" viewBox="0 0 120 24" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<path transform="translate(${i * 24})" d="M12 2.6l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6-5.9-3.2-5.9 3.2 1.2-6.6L2.500 9.600l6.600-.9z"/>`).join('')}</svg>`;
export const temoins = (h = 'h2', photo = '') => `<section class="temoins"><${h}>${h === 'h1' ? 'Avis' : 'La parole aux mariés'}</${h}><div class="t-grille">${photo}<div class="t-note"><b>${AVIS.note}<span>sur 5</span></b>${ETOILES}<p>${AVIS.nombre} avis sur Mariages.net</p><p>Recommandé par ${AVIS.recommande} % des couples</p></div>
<figure><blockquote>« ${AVIS.extrait[0]} »</blockquote><figcaption>${AVIS.extrait[1]}</figcaption></figure></div>
<ul>${AVIS.liste.map(([n, q, d]) => `<li><b>${n}</b><span>${q}</span><span>${d}</span>${ETOILES}<span class="cache">5 sur 5</span></li>`).join('')}</ul><a class="voir" href="${AVIS.page}" target="_blank" rel="noopener">Lire les avis complets sur Mariages.net</a></section>`;
/* la galerie de mariage, seulement quand les photos sont là */
export const noces = () => NOCES.length ? `<section class="noces"><h2>Portfolio</h2><div class="galerie">${NOCES.map((a, i) => `<figure>${img('noces-' + String(i + 1).padStart(2, '0'), a, '(min-width:900px) 31vw, 47vw')}</figure>`).join('')}</div></section>` : '';

/* ---- bas de page ---- */
/* la signature : les films passent dans le logo, en petit. Le fond de la page est percé à la forme du logo. */
const signature = `<div class="signature"><div>${film('tout')}<svg viewBox="308 374 702 255" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd" d="M300 366H1018V637H300Z${LOGO.join('')}"/></svg></div></div>`;
export const pied = (u, js = []) => `<footer>${UNIVERS[u] ? `<nav class="autres" aria-label="Les autres univers">${K.filter(k => k !== u).map(k => `<a href="${UNIVERS[k].page}" data-u="${k}"><span class="a-photo">${img(UNIVERS[k].photo, '', '(min-width:760px) 50vw, 100vw', { pos: UNIVERS[k].pos })}${film(UNIVERS[k].film)}</span>${lettre(k)}<span class="a-mots"><b>${UNIVERS[k].nom}</b><i>${UNIVERS[k].phrase}</i></span></a>`).join('')}</nav>` : ''}
  ${u === 'accueil' ? signature : `<div class="final">${logo()}</div>`}<div class="bas">${nom('nom')}<p><a href="mailto:${MAIL}" data-contact>Contact</a><a href="devis.html">Demander un devis</a><a href="projets.html">Toutes les réalisations</a><a href="questions.html">Questions et parrainage</a><a href="https://www.instagram.com/${INSTA}/" target="_blank" rel="noopener">Instagram</a><a href="mentions.html">Mentions légales</a><!--langue--></p></div></footer>${fiche}${[...js, 'site.js', 'lenis.min.js', 'mouvement.js', 'effets.js', 'cine.js'].map(f => `<script src="${f}" defer></script>`).join('')}</body></html>`;
/* ce que le bureau ajoute dans une page d'univers : ses derniers projets, puis les avis */
export const ajouts = '<!--nouveaux-->', avis = '<!--avis-->';
export { echapper, ROULERA, MAIL, INSTA, REMISE, PROMOS, CLIENTS, TYPES, LOGO };
