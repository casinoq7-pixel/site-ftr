import { LOGO, tete, barre, pied } from '../commun.mjs';
export default () => tete('Votre devis, FTR', 'Votre devis FTR.', 'devis') + `<body class="u-d">` + barre('devis') + `<main class="offre" id="offre" aria-live="polite">
<article class="feuille"><header><svg class="logo" viewBox="308 374 702 255" aria-hidden="true">${LOGO.map(d => `<path d="${d}"/>`).join('')}</svg><p><b id="o-titre">Votre devis</b><span id="o-date"></span></p></header><div id="o-corps"><p>Ouverture du devis.</p></div></article>
<noscript><p>Pour ouvrir votre devis, activez JavaScript dans votre navigateur.</p></noscript></main>` + pied('proposition', ['proposition.js']);
