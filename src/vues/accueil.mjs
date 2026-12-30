import { K, UNIVERS, LOGO, tete, barre, pied, avis, confiance, etapes, moi, lettre, img, film, devis, pause } from '../commun.mjs';
const QUESTIONS = [
  ['Quels sont vos délais de réalisation ?', 'Ils dépendent du tournage et du montage. Donnez-nous votre date : nous fixons le délai avec vous dans le devis.'],
  ['Vous déplacez-vous en France et à l’international ?', 'Oui. Nous sommes à Meaux, nous tournons à Paris, et nous nous déplaçons en France et à l’étranger, là où le projet le demande.'],
  ['Comment obtenir un devis personnalisé ?', 'Décrivez votre projet dans la demande de devis. Le tarif dépend de la durée, du lieu et de l’équipe.'],
];
/* on arrive d'une autre page du site, ou sur une partie précise : pas d'ouverture. Décidé ici, avant le premier affichage, pour que l'écran soit noir tout de suite. */
const DECIDE = `(function(){var p=function(a){return a.replace(/[?#].*$/,"").replace(/^.*\\//,"")||"index.html"},d=location.href.replace(/[?#].*$/,"").replace(/[^/]*$/,"");if(document.documentElement.classList.contains("vif")&&Element.prototype.animate&&location.hash.length<2&&!(document.referrer.indexOf(d)===0&&p(document.referrer)!==p(location.href)))document.body.classList.add("nuit")})()`;
export default () => tete('FTR, Iamfastoner', 'Iamfastoner, réalisateur. Mariage, publicité et reportage, clips et films.') + `<body class="accueil"><script>${DECIDE}</script>` + barre('accueil') + `
<h1 class="cache">I am Fastoner, réalisateur : mariage, publicité et reportage, clips et films</h1>
<section class="split" id="haut" data-logo="${LOGO.join('')}" aria-label="Choisissez un univers"><div class="trio">
  ${K.map(k => { const u = UNIVERS[k]; return `<a class="pan p-${k}" href="${u.page}"><span class="cadre"><span class="photo"><span>${img(u.photo, '', '(min-width:760px) 45vw, 100vw', { vite: 1, pos: u.pos })}${film(u.film)}</span></span>${lettre(k, 2)}</span><span class="mots"><b><span>${u.nom}</span></b><i><span>${u.phrase}</span></i></span></a>`; }).join('')}
</div>${pause}</section>
<main>${moi('h2', '<a class="voir" href="a-propos.html">Découvrir mon univers</a>')}
<section class="index"><h2>Ce que nous proposons</h2>${K.map(k => { const u = UNIVERS[k]; return `<a href="${u.page}" data-u="${k}">${lettre(k)}<h3>${u.nom}</h3><p>${u.offres.map(o => o[0]).join('<br>')}</p></a>`; }).join('')}</section>
${confiance}${avis}${etapes}
<section class="faq" id="questions"><h2>Vos questions</h2><div>${QUESTIONS.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}<a class="voir" href="questions.html">Toutes les questions</a></div></section>
<section class="invite" id="contact"><h2>Racontez-nous votre projet.</h2><p>Chaque projet commence par une idée. Donnons-lui vie ensemble.</p><a class="gros" href="${devis()}">Demander un devis</a></section></main>` + pied('accueil', ['intro.js', 'verre.js']);
