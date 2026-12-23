import fs from 'node:fs';
import { LOGO, FINI, LIGNE, COUPE, BOITE } from './lettres.mjs';
import { MAIL, INSTA, REMISE, PROMOS, CLIENTS, DEMO, ADRESSE } from './config.mjs';
const IMG = JSON.parse(fs.readFileSync('src/images.json'));
const TRACES = JSON.parse(fs.readFileSync('outils/logo-traces.json')).map(p => p.d); // sert au nom « iamfastoner »

/* ---- logo : chaque lettre a sa forme finie ; .coupe est sa part du logo entier, montrée seulement pendant l'ouverture ---- */
let num = 0;
const lettre = (k, vt) => { const [x, w] = BOITE[k], id = 'c' + ++num; return `<svg class="l l-${k}" viewBox="${x} 378 ${w} 248" data-x="${x}" data-w="${w}"${vt ? ` style="view-transition-name:lettre-${k}"` : ''} aria-hidden="true"><path class="fini" d="${FINI[k]}"/>${vt === 2 ? `<clipPath id="${id}"><path d="${COUPE[k]}"/></clipPath><path class="coupe" clip-path="url(#${id})" d="${LOGO.join('')}"/>` : ''}${vt ? `<clipPath id="${id}l"><path d="${FINI[k]}"/></clipPath><g clip-path="url(#${id}l)"><path class="ligne" pathLength="1" d="${LIGNE[k]}"/></g>` : ''}</svg>`; };
const nom = c => `<svg class="${c}" viewBox="315 637 704 26" aria-hidden="true"><path fill-rule="evenodd" d="${TRACES.slice(4).join('')}"/></svg>`;
const img = (n, alt, sizes, o = {}) => { const i = IMG[n]; if (!i) throw new Error('image absente : ' + n);
  return `<img src="img/${n}-${i.l[Math.min(1, i.l.length - 1)]}.webp" srcset="${i.l.map(l => `img/${n}-${l}.webp ${l}w`).join(', ')}" sizes="${sizes}" width="${i.w}" height="${i.h}" alt="${alt}"${o.vite ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}${o.pos ? ` style="object-position:${o.pos}"` : ''}>`; };
/* extrait muet posé sur la photo : il ne se charge et ne joue que lorsqu'il est à l'écran */
const film = (n, o = '') => `<video class="mv" data-src="film/${n}.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"${o}></video>`;
const pause = '<button type="button" class="pause" aria-label="Mettre les vidéos en pause" aria-pressed="false"></button>';
const post = c => `https://www.instagram.com/p/${c}/`;
const lien = (c, t) => `<a class="voir" href="${post(c)}" target="_blank" rel="noopener">${t}</a>`;

export const UNIVERS = {
  f: { page: 'mariages.html', film: 'mariages', nom: 'Mariages', phrase: 'Le film de votre journée', photo: 'mariage-parvis', alt: 'Des mariés marchent sur le parvis d’une église, en noir et blanc', pos: '50% 78%',
    offres: [['Le film', 'Toute la journée, des préparatifs à la soirée, montée comme un film.'], ['Film et photos', 'La même équipe pour les images fixes et la vidéo.'], ['Le teaser', 'Une version courte, facile à envoyer à la famille.']] },
  t: { page: 'entreprises.html', film: 'entreprises', nom: 'Entreprises', phrase: 'Films, publicités, grosses productions', photo: 'ifma-louvre', alt: 'Un boxeur lève la jambe devant la pyramide du Louvre', pos: '50% 45%',
    offres: [['Le film d’entreprise', 'Votre métier, votre équipe ou votre lieu, en quelques minutes.'], ['La publicité', 'Un film court pour un lancement, une campagne ou les réseaux.'], ['L’événement', 'Le teaser avant, le film après.']] },
  r: { page: 'clips.html', film: 'clips', nom: 'Clips et création', phrase: 'Clips, danse, portraits, pochettes', photo: 'f2f-01', alt: 'Portrait de profil dans la fumée, lumière verte et rouge', pos: '50% 30%',
    offres: [['Le clip', 'De l’idée au montage, pour un titre ou un projet complet.'], ['La création', 'Danse, texte, court métrage : on écrit et on tourne avec vous.'], ['Les visuels de sortie', 'Photos, pochette et déclinaisons pour annoncer le morceau.']] },
};
const K = ['f', 't', 'r'];

const tete = (titre, desc) => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>${titre}</title>
<meta name="claude:search" content="Site de FTR, Iamfastoner : films de mariage, films d’entreprise et clips musicaux. Le logo FTR s’ouvre en trois et chaque lettre mène à un univers. Portfolio vidéo et photo, code promo, parrainage et contact.">
<meta name="description" content="${desc}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#000000">${DEMO ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:title" content="${titre}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${ADRESSE}og.jpg">
<link rel="icon" href="favicon.svg"><link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="style.css"><script>if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("vif")</script><script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*.html"},"eagerness":"moderate"}]}</script></head>`;

const confiance = `<section class="confiance"><h2>Ils nous ont fait confiance</h2><ul>${CLIENTS.map(([n, f, w, h]) => `<li><span><img src="logos/${f}" alt="${n}" width="${w}" height="${h}" loading="lazy"></span></li>`).join('')}</ul></section>`;

const contact = u => `<section class="contact" id="contact">
  <div class="c-mots"><h2>Racontez-nous votre projet.</h2>
    <p>Une date, un lieu, une idée : ça suffit pour commencer.</p>
    <ul class="acces"><li><a href="mailto:${MAIL}"><b>E-mail</b><span>${MAIL}</span></a></li><li><a href="https://www.instagram.com/${INSTA}/" target="_blank" rel="noopener"><b>Instagram</b><span>@${INSTA}</span></a></li></ul></div>
  <form id="demande" novalidate data-mail="${MAIL}" data-promos="${PROMOS.join()}" data-remise="${REMISE}">
    <fieldset><legend>C’est pour</legend>${K.map(k => `<label><input type="radio" id="pour-${k}" name="pour" value="${UNIVERS[k].nom}"${k === (u || 'f') ? ' checked' : ''}><span>${UNIVERS[k].nom}</span></label>`).join('')}</fieldset>
    <label class="ch">Votre nom<input id="nom" name="nom" autocomplete="name" required></label>
    <label class="ch">Date et lieu<input id="quand" name="quand" placeholder="Juin 2027, Meaux"></label>
    <label class="ch">Votre projet<textarea id="texte" name="texte" rows="4" required></textarea></label>
    <label class="ch">Code promo ou parrainage<input id="code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Facultatif"></label>
    <p class="etat" id="etat-code" role="status"></p>
    <button class="gros">Préparer l’e-mail</button>
    <p class="etat" id="etat-envoi" role="status"></p><button type="button" class="copier" id="copier" hidden>Copier le message</button>
  </form></section>`;

const pied = u => `<footer>${u ? `<nav class="autres" aria-label="Les autres univers">${K.filter(k => k !== u).map(k => `<a href="${UNIVERS[k].page}">${lettre(k)}<span>${UNIVERS[k].nom}</span></a>`).join('')}</nav>` : ''}
  <div class="final" aria-hidden="true"><svg viewBox="308 374 702 255">${LOGO.map(d => `<path pathLength="1" d="${d}"/>`).join('')}</svg></div><div class="bas">${nom('nom')}<p>Films et photos. Meaux, France.</p><p><a href="https://www.instagram.com/${INSTA}/" target="_blank" rel="noopener">Instagram</a><a href="mailto:${MAIL}">E-mail</a><a href="projets.html">Tous les projets</a><a href="index.html#remise">Codes et parrainage</a></p></div></footer>${u === 0 ? '<script src="intro.js" defer></script>' : ''}<script src="site.js" defer></script><script src="lenis.min.js" defer></script><script src="mouvement.js" defer></script><script src="effets.js" defer></script></body></html>`;

const barre = u => `<header class="barre"><nav aria-label="Univers"><a class="maison" href="index.html" aria-label="Accueil FTR">${nom('nom')}</a><div class="ftr">${K.map(k => `<a href="${UNIVERS[k].page}" aria-label="${UNIVERS[k].nom}"${k === u ? ' aria-current="page"' : ''}>${lettre(k)}</a>`).join('')}</div><span class="liens"><a class="ecrire large" href="projets.html"${u ? '' : ' aria-current="page"'}>Projets</a><a class="ecrire" href="#contact">Contact</a></span></nav></header>`;
const offres = u => `<section class="offres"><h2>Les offres</h2><ul>${UNIVERS[u].offres.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join('')}</ul><p class="note">Le tarif dépend de la durée, du lieu et de l’équipe. Avec un code, c’est −${REMISE} %. <a href="index.html#remise">Codes et parrainage</a></p></section>`;
const hero = (u, titre, texte) => `<section class="hero"><div class="h-photo" style="view-transition-name:photo-${u}">${img(UNIVERS[u].photo, UNIVERS[u].alt, '100vw', { vite: 1, pos: UNIVERS[u].pos })}${film(UNIVERS[u].film)}${pause}</div><div class="h-mots">${lettre(u, 1)}<h1>${titre}</h1><p>${texte}</p></div></section>`;

/* ---- tous les projets : la liste sert à l'accueil et à projets.html ---- */
const PROJETS = [
  { id: 'tek007', u: 't', t: 'Tek Fight 007', p: 'Une Aston Martin, deux motos et un ring.', i: 'tek7-032', a: 'Une Aston Martin de face dans un garage', f: 'tek007' },
  { id: 'mariage', u: 'f', t: 'One day, a memory, a film', p: 'Films de mariage, avec Mr Marchisio.', i: 'mariage-076', a: 'Les mariés s’embrassent sous les lumières', f: 'mariages' },
  { id: 'dashit', u: 'r', t: 'Da Shit', p: 'Création écrite par Shanaya Ndombe.', i: 'dashit-016', a: 'Un visage qui crie, la main tendue vers l’objectif', f: 'clips' },
  { id: 'ifma', u: 't', t: 'Championnat d’Europe IFMA', p: 'Les boxeurs dans Paris.', i: 'ifma-040', a: 'Deux boxeurs devant la tour Eiffel', f: 'ifma' },
  { id: 'triste', u: 'r', t: 'Triste mélodie', p: 'Clip et visuels du duo F2F.', i: 'f2f-03', a: 'La pochette du single dans son boîtier' },
  { id: 'mwc', u: 't', t: 'Meaux World Cup', p: 'Le teaser officiel du tournoi.', i: 'mwc-128', a: 'Le titre Meaux World Cup au-dessus de la ville', f: 'mwc' },
  { id: 'dymak', u: 'r', t: 'Dymak', p: 'Danse sur les toits.', i: 'dymak-01', a: 'Un danseur saute sur un toit, de nuit' },
  { id: 'tek', u: 't', t: 'Tek Fight', p: 'Momotek, du tapis à la victoire.', i: 'tek-084', a: 'Un boxeur place un coup sur le ring', f: 'tek' },
  { id: 'stony', u: 'r', t: 'Stony', p: 'Une série en Guadeloupe.', i: 'stony-01', a: 'Stony en robe jaune' },
  { id: 'portraits', u: 'r', t: 'Portraits', p: 'À Paris et au bord de l’eau.', i: 'graoully-03', a: 'Portrait avec foulard bleu et lunettes' },
];
const carte = p => `<a class="carte" data-u="${p.u}" href="${UNIVERS[p.u].page}#${p.id}"><span class="vue">${img(p.i, p.a, '100vw')}${p.f ? film(p.f) : ''}</span><span class="titre">${lettre(p.u)}<b>${p.t}</b><i>${p.p}</i></span></a>`;
const PELLICULE = [['mariage-034', 'tek7-064', 'dymak-01', 'ifma-072', 'mariage-074', 'dashit-072', 'mwc-012'], ['tek-084', 'mariage-082', 'f2f-06', 'tek7-088', 'mariage-020', 'dashit-048', 'ifma-076']];
const ETAPES = [['Vous écrivez', 'Une date, un lieu, une idée. Le formulaire prépare l’e-mail.'], ['On en parle', 'On précise l’envie, le format et le budget, puis vous recevez un devis.'], ['On tourne', 'Une équipe adaptée au projet, du mariage intime au grand plateau.'], ['On monte', 'Montage, son et couleur. Vous recevez votre film, prêt à partager.']];
const QUESTIONS = [
  ['Combien ça coûte ?', `Le tarif dépend de la durée, du lieu et de l’équipe. Décrivez votre projet, on vous répond avec un devis. Avec un code, c’est −${REMISE} % sur votre premier projet.`],
  ['Vous vous déplacez ?', 'Oui. On est à Meaux, on tourne à Paris et on se déplace là où le projet le demande.'],
  ['On peut avoir des photos et un film ?', 'Oui. Dites-le dans votre message, on prévoit l’équipe pour les deux.'],
  ['Comment marche le parrainage ?', `Vous créez votre code sur cette page et vous le donnez à un ami. Il a −${REMISE} % sur son premier projet. Quand il est réglé, vous avez −${REMISE} % sur votre prochain.`],
  ['Deux codes en même temps, c’est possible ?', 'Non, une seule remise par devis.'],
];

const accueil = tete('FTR, Iamfastoner', 'Films de mariage, films d’entreprise et clips musicaux. Choisissez une lettre.') + `<body class="accueil">
<h1 class="cache">FTR, Iamfastoner : mariages, entreprises, clips et création</h1>
<section class="split" id="haut" aria-label="Choisissez un univers">
  ${K.map(k => { const u = UNIVERS[k]; return `<a class="pan p-${k}" href="${u.page}"><span class="photo" style="view-transition-name:photo-${k}">${img(u.photo, '', '(min-width:760px) 50vw, 100vw', { vite: 1, pos: u.pos })}${film(u.film)}</span>${lettre(k, 2)}<span class="mots"><b><span>${u.nom}</span></b><i><span>${u.phrase}</span></i></span></a>`; }).join('')}
  <div class="signature">${nom('nom')}</div><div class="vers">${pause}<a href="#contact">Contact</a></div>
</section>
<section class="fenetre" aria-label="FTR, c’est Iamfastoner"><div class="colle"><div class="fond">${img('tek7-032', '', '100vw')}${film('tout')}</div>
  <svg class="trou" viewBox="250 330 820 350" aria-hidden="true"><path fill-rule="evenodd" d="M-9000-9000H11000V11000H-9000Z${LOGO.join("")}"/></svg>
  <p class="dit">${'FTR, c’est Iamfastoner. On filme des mariages, des entreprises et des artistes, à Meaux, à Paris et là où le projet nous emmène.'.split(' ').map(m => `<span>${m}</span>`).join(' ')}</p></div></section>
${confiance}
<section class="index"><h2>Ce qu’on propose</h2>${K.map(k => { const u = UNIVERS[k]; return `<a href="${u.page}">${lettre(k)}<h3>${u.nom}</h3><p>${u.offres.map(o => o[0]).join('<br>')}</p></a>`; }).join('')}</section>
<section class="pellicule" aria-hidden="true">${PELLICULE.map(l => `<div class="rang"><div>${[...l, ...l].map(n => img(n, '', '(min-width:760px) 420px, 66vw')).join('')}</div></div>`).join('')}</section>
<section class="choix"><header><h2>Quelques films</h2><a class="voir" href="projets.html">Voir tous les projets</a></header>${['tek007', 'mariage', 'dashit'].map(i => carte(PROJETS.find(p => p.id === i))).join('')}</section>
<section class="etapes"><h2>Comment ça se passe</h2><ol>${ETAPES.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol></section>
<section class="remise" id="remise">
  <div class="scene"><button type="button" class="carte3d" id="carte3d" aria-label="Carte −${REMISE} %, appuyez pour la retourner"><span class="tranche">
    <span class="face avant">${lettre('f')}${lettre('t')}${lettre('r')}<strong>−<span data-compte="${REMISE}">${REMISE}</span>&nbsp;%</strong><span class="pied"><b>${PROMOS[0]}</b><i>Sur votre premier projet</i></span><span class="reflet"></span></span>
    <span class="face dos"><i>Carte de parrainage</i><b id="carte-code">AMI-VOTRE-NOM</b><span class="pied"><b>−${REMISE} % pour votre ami</b><i>puis −${REMISE} % pour vous</i></span><span class="reflet"></span></span></span></button><p class="aide">Touchez la carte pour la retourner</p></div>
  <div class="r-mots"><h2>Avec un code promo</h2><p>Tapez <button type="button" class="promo" id="promo" data-code="${PROMOS[0]}">${PROMOS[0]}</button> dans votre demande : ${REMISE} % en moins sur votre premier projet.</p>
    <h2>En parrainant quelqu’un</h2><p>Créez votre code et donnez-le autour de vous. Votre ami a −${REMISE} % sur son premier projet. Quand il est réglé, vous avez −${REMISE} % sur votre prochain.</p>
    <form id="parrain" novalidate><label class="ch">Votre prénom et votre nom<input id="qui" name="qui" autocomplete="name"></label><button class="gros">Créer mon code</button></form>
    <p class="mon-code" id="mon-code" role="status"></p><button type="button" class="copier" id="partager" hidden>Partager mon code</button>
    <p class="note">Une seule remise par devis. Les codes sont vérifiés avant le devis.</p></div>
</section>
<section class="faq"><h2>Vos questions</h2><div>${QUESTIONS.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>` + contact() + pied(0);

const plan = (t, ims, id = '') => `<section class="moment"${id && ` id="${id}"`}><h2>${t}</h2><div class="plans">${ims.map(([n, a]) => `<figure>${img(n, a, '(min-width:900px) 40vw, 92vw')}</figure>`).join('')}</div></section>`;
const mariages = tete('Films de mariage, FTR', 'Films et photos de mariage par Iamfastoner, à Meaux, en France et à l’étranger.') + `<body class="u-f">` + barre('f') +
  hero('f', 'Capturer l’émotion, raconter votre histoire.', 'Une approche discrète et cinématographique, pour un film qui vous ressemble.') + `<main>` +
  plan('Le matin', [['mariage-020', 'Une calèche conduite par deux cochers'], ['mariage-010', 'Le marié et ses témoins en costume'], ['mariage-032', 'Deux voitures de mariage sur une route de campagne']], 'mariage') +
  plan('La cérémonie', [['mariage-034', 'Les mariés avancent entre les invités'], ['mariage-038', 'Les mariés entourés d’invités qui lisent le journal'], ['mariage-046', 'Des mains jouent du ukulélé']]) +
  plan('La fête', [['mariage-074', 'La première danse vue du dessus'], ['mariage-076', 'Les mariés s’embrassent sous les lumières'], ['mariage-082', 'Un feu d’artifice rouge et or']]) +
  `<p class="film">${lien('DMYOpbZo16E', 'Voir le film sur Instagram')}<span>Réalisé avec Mr Marchisio</span></p>` + offres('f') + `</main>` + contact('f') + pied('f');

const projet = (id, n, alt, t, p, c, petites = []) => `<article class="projet" id="${id}"><figure>${img(n, alt, '(min-width:900px) 66vw, 100vw')}${film(id)}</figure><div><h2>${t}</h2><p>${p}</p>${lien(c, 'Voir le film')}</div>${petites.length ? `<div class="petites">${petites.map(([m, a]) => img(m, a, '(min-width:900px) 33vw, 50vw')).join('')}</div>` : ''}</article>`;
const entreprises = tete('Films d’entreprise et publicité, FTR', 'Films d’entreprise, publicités et événements par Iamfastoner.') + `<body class="u-t">` + barre('t') +
  hero('t', 'Des films à la taille de vos projets.', 'Entreprises, publicités, événements sportifs, collectivités.') + `<main>` +
  projet('tek007', 'tek7-032', 'Une Aston Martin de face dans un garage', 'Tek Fight 007', 'Une Aston Martin, deux motos et un ring : l’entrée du combat, filmée comme un film d’espion.', 'DD7eCGYIw1-', [['tek7-088', 'Une moto file sur une route éclairée en rouge'], ['tek7-020', 'Le nom Aston Martin gravé à l’arrière de la voiture']]) +
  projet('ifma', 'ifma-040', 'Deux boxeurs s’entraînent devant la tour Eiffel', 'Championnat d’Europe IFMA', 'Le film du championnat, tourné dans Paris avec les boxeurs. Une production FTR et GRAPES.', 'DgkwaDTNZJd', [['ifma-104', 'Gros plan sur une boxeuse, les yeux fermés'], ['ifma-072', 'Un boxeur sous les arcades']]) +
  projet('mwc', 'mwc-128', 'Le titre Meaux World Cup au-dessus de la ville', 'Meaux World Cup', 'Le teaser officiel du tournoi, avec l’association Transmission.', 'DZyCYZagEMJ', [['mwc-012', 'Un homme à lunettes dans la pénombre'], ['mwc-008', 'Un bras de platine posé sur un disque']]) +
  projet('tek', 'tek-084', 'Un boxeur place un coup sur le ring', 'Tek Fight', 'Le combat de Momotek pour le titre mondial ISKA, raconté du tapis à la victoire.', 'DZc4u-Zosu9', [['tek-056', 'Le boxeur à genoux sur le ring'], ['tek-016', 'Le boxeur assis dans son coin']]) +
  `${confiance}` + offres('t') + `</main>` + contact('t') + pied('t');

const planche = (id, t, p, ims, c, m) => `<section class="planche" id="${id}"><header><h2>${t}</h2><p>${p}</p>${lien(c, m)}</header><div class="bande" tabindex="0" role="group" aria-label="Images : ${t}">${ims.map(([n, a]) => img(n, a, '(min-width:760px) 520px, 80vw')).join('')}</div></section>`;
const clips = tete('Clips musicaux et création, FTR', 'Clips, danse, portraits et visuels de sortie par Iamfastoner.') + `<body class="u-r">` + barre('r') +
  hero('r', 'Clips et création.', 'De la musique, de la danse, des portraits. Et tout ce qui ne rentre pas dans une case.') + `<main>` +
  planche('dashit', 'Da Shit', 'Création écrite par Shanaya Ndombe. Réalisation et montage : Iamfastoner.', [['dashit-016', 'Un visage qui crie, la main tendue vers l’objectif'], ['dashit-072', 'L’artiste devant un mur peint'], ['dashit-048', 'L’artiste assise dans l’atelier'], ['dashit-088', 'Silhouette dans l’ombre, face à une fenêtre']], 'De91Hp5M-d_', 'Voir le film') +
  planche('triste', 'Triste mélodie', 'Clip et visuels du single du duo F2F.', [['f2f-03', 'La pochette du single dans son boîtier'], ['f2f-06', 'Planche floue, rouge et verte'], ['f2f-01', 'Portrait de profil dans la fumée']], 'CeJl713MYqE', 'Voir la série') +
  planche('dymak', 'Dymak', 'Danse sur les toits.', [['dymak-01', 'Un danseur saute sur un toit, de nuit'], ['dymak-04', 'Le danseur lance la jambe vers l’objectif'], ['dymak-05', 'Le danseur en équilibre'], ['dymak-02', 'Collage photo et graffiti']], 'CeyOjblMTu1', 'Voir la série') +
  planche('stony', 'Stony', 'Une série en Guadeloupe.', [['stony-01', 'Stony en robe jaune'], ['stony-02', 'Planche de photos scotchées'], ['stony-04', 'Portrait devant un mur peint']], 'CbhvcXDMcW1', 'Voir la série') +
  planche('portraits', 'Portraits', 'À Paris et au bord de l’eau.', [['graoully-03', 'Portrait avec foulard bleu et lunettes'], ['nwaar-01', 'Portrait dans une piscine'], ['graoully-05', 'Portrait de profil en jaune'], ['nwaar-02', 'Diapositives posées les unes sur les autres']], 'Cbfzll_sOTV', 'Voir la série') +
  offres('r') + `</main>` + contact('r') + pied('r');

const projets = tete('Tous les projets, FTR', 'Mariages, films d’entreprise, clips : tous les projets de FTR, Iamfastoner.') + `<body class="u-p">` + barre('') + `<main><section class="tous"><h1>Tous les projets</h1>
  <div class="filtres" role="group" aria-label="Filtrer les projets"><button type="button" data-f="" aria-pressed="true">Tout</button>${K.map(k => `<button type="button" data-f="${k}" aria-pressed="false" aria-label="${UNIVERS[k].nom}">${lettre(k)}</button>`).join('')}<p id="combien" role="status">${PROJETS.length} projets</p></div>
  <div class="grille">${PROJETS.map(carte).join('')}</div></section></main>` + contact() + pied();

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="262 120 800 800"><rect x="262" y="120" width="800" height="800" fill="#000"/><g fill="#fbe563" transform="translate(0 18)">${LOGO.map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
const nb = h => h.replace(/(\d) %/g, '$1&nbsp;%').replace(/ ([:?!])/g, '&nbsp;$1');
export default { 'index.html': nb(accueil), 'mariages.html': nb(mariages), 'entreprises.html': nb(entreprises), 'clips.html': nb(clips), 'projets.html': nb(projets), 'favicon.svg': favicon };
