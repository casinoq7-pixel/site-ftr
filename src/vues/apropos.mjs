import { tete, barre, pied, moi, devis } from '../commun.mjs';
export default () => tete('À propos, FTR', 'Iamfastoner, réalisateur depuis 2019.') + `<body>` + barre('a-propos') + `<main class="page-moi">${moi('h1', `<div class="h-liens"><a class="gros" href="${devis()}">Demander un devis</a><a class="voir" href="projets.html">Voir les réalisations</a></div>`)}</main>` + pied('a-propos');
