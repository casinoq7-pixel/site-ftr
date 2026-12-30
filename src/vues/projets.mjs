import { K, UNIVERS, tete, barre, pied, appel, lettre, img, film } from '../commun.mjs';
/* tous les projets : la liste sert à l'accueil et à projets.html */
export const PROJETS = [
  { id: 'tek007', u: 't', t: 'Tek Fight 007', p: 'Une Aston Martin, deux motos et un ring.', i: 'tek7-032', a: 'Une Aston Martin de face dans un garage', f: 'tek007' },
  { id: 'mariage', u: 'f', t: 'One day, a memory, a film', p: 'Films de mariage, avec Mr Marchisio.', i: 'mariage-076', a: 'Les mariés s’embrassent sous les lumières', f: 'mariages' },
  { id: 'dashit', u: 'r', t: 'Da Shit', p: 'Création écrite par Shanaya Ndombe.', i: 'dashit-016', a: 'Un visage qui crie, la main tendue vers l’objectif', f: 'clips' },
  { id: 'ifma', u: 't', t: 'Championnat d’Europe IFMA', p: 'Les boxeurs dans Paris.', i: 'ifma-040', a: 'Deux boxeurs devant la tour Eiffel', f: 'ifma' },
  { id: 'triste', u: 'r', t: 'Triste mélodie', p: 'Clip et visuels du duo F2F.', i: 'f2f-03', a: 'La pochette du single dans son boîtier' },
  { id: 'roulera', u: 'r', t: 'Roulera', p: 'Le clip officiel de Keurta.', i: 'roulera-scene', a: 'Keurta chante sous des lasers, devant les phares d’une voiture' },
  { id: 'mwc', u: 't', t: 'Meaux World Cup', p: 'Le teaser officiel du tournoi.', i: 'mwc-128', a: 'Le titre Meaux World Cup au-dessus de la ville', f: 'mwc' },
  { id: 'dymak', u: 'r', t: 'Dymak', p: 'Danse sur les toits.', i: 'dymak-01', a: 'Un danseur saute sur un toit, de nuit' },
  { id: 'tek', u: 't', t: 'Tek Fight', p: 'Momotek, du tapis à la victoire.', i: 'tek-084', a: 'Un boxeur place un coup sur le ring', f: 'tek' },
  { id: 'stony', u: 'r', t: 'Stony', p: 'Une série en Guadeloupe.', i: 'stony-01', a: 'Stony en robe jaune' },
  { id: 'portraits', u: 'r', t: 'Portraits', p: 'À Paris et au bord de l’eau.', i: 'graoully-03', a: 'Portrait avec foulard bleu et lunettes' },
];
export const carte = p => `<a class="carte" data-u="${p.u}" href="${UNIVERS[p.u].page}#${p.id}"><span class="vue">${img(p.i, p.a, '100vw')}${p.f ? film(p.f) : ''}</span><span class="titre">${lettre(p.u)}<b>${p.t}</b><i>${p.p}</i></span></a>`;
export default () => tete('Réalisations, FTR', 'Mariage, publicité et reportage, clips et films : toutes les réalisations d’Iamfastoner.') + `<body class="u-p">` + barre('projets') + `<main><section class="tous"><h1>Réalisations</h1>
  <div class="filtres" role="group" aria-label="Filtrer les projets"><button type="button" data-f="" aria-pressed="true">Tout</button>${K.map(k => `<button type="button" data-f="${k}" aria-pressed="false" aria-label="${UNIVERS[k].nom}">${lettre(k)}</button>`).join('')}<p id="combien" role="status">${PROJETS.length} projets</p></div>
  <div class="grille"><!--projets-->${PROJETS.map(carte).join('')}</div></section></main>` + appel() + pied('projets');
