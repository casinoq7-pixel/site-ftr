import { tete, barre, pied, avis, temoins, devis } from '../commun.mjs';
export default () => tete('Avis, FTR', 'Les avis des mariés filmés par Iamfastoner.') + `<body>` + barre('avis') + `<main class="page-avis">${temoins('h1')}${avis}</main>
<section class="appel"><h2>Votre mariage, votre film.</h2><a class="gros" href="${devis('particulier', 'mariage')}">Demander un devis</a></section>` + pied('avis');
