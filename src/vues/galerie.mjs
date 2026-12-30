import { tete, barre, pied, img } from '../commun.mjs';
/* Les photographies, dans l'ordre d'affichage : fichier de src/img, description. Pour en ajouter une : une ligne de plus. */
const PHOTOS = [
  ['f2f-01', 'Portrait de profil dans la fumée, lumière verte et rouge'], ['mariage-parvis', 'Des mariés marchent sur le parvis d’une église, en noir et blanc'], ['stony-04', 'Portrait devant un mur peint'],
  ['ifma-louvre', 'Un boxeur lève la jambe devant la pyramide du Louvre'], ['dymak-01', 'Un danseur saute sur un toit, de nuit'],
  ['nwaar-01', 'Portrait dans une piscine'], ['stony-01', 'Stony en robe jaune'], ['graoully-03', 'Portrait avec foulard bleu et lunettes'],
  ['dymak-04', 'Le danseur lance la jambe vers l’objectif'], ['f2f-03', 'La pochette du single dans son boîtier'], ['dymak-09', 'Portrait du danseur de profil, son nom en dessous'],
];
export default () => tete('Galerie, FTR', 'Portraits, mariages, danse et pochettes : les photographies d’Iamfastoner.') + `<body>` + barre('galerie') + `<main><section class="titre-page"><h1>Galerie</h1></section><section class="galerie">${PHOTOS.map(([n, a]) => `<figure>${img(n, a, '(min-width:900px) 31vw, 47vw')}</figure>`).join('')}</section></main>` + pied('galerie');
