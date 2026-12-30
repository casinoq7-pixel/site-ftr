import { REMISE, PROMOS, tete, barre, pied, logo, devis } from '../commun.mjs';
/* les autres questions, le code promo et le parrainage : retirés de l'accueil, toujours utilisables ici */
const QUESTIONS = [
  ['Combien ça coûte ?', `Le tarif dépend de la durée, du lieu et de l’équipe. Décrivez votre projet, on vous répond avec un devis. Avec un code, c’est −${REMISE} % sur votre premier projet.`],
  ['Vous vous déplacez ?', 'Oui. On est à Meaux, on tourne à Paris et on se déplace là où le projet le demande.'],
  ['On peut avoir des photos et un film ?', 'Oui. Dites-le dans votre message, on prévoit l’équipe pour les deux.'],
  ['Comment marche le parrainage ?', `Vous créez votre code sur cette page et vous le donnez à un ami. Il a −${REMISE} % sur son premier projet. Quand il est réglé, vous avez −${REMISE} % sur votre prochain.`],
  ['Deux codes en même temps, c’est possible ?', 'Non, une seule remise par devis.'],
];
export default () => tete('Questions et parrainage, FTR', 'Tarifs, déplacements, code promo et parrainage : les réponses d’Iamfastoner.') + `<body>` + barre('questions') + `<main><section class="titre-page"><h1>Questions et parrainage</h1></section>
<section class="faq seule" id="questions"><h2>Vos questions</h2><div>${QUESTIONS.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="remise" id="remise">
  <div class="scene"><button type="button" class="carte3d" id="carte3d" aria-label="Carte −${REMISE} %, appuyez pour la retourner"><span class="tranche">
    <span class="face avant">${logo()}<strong>−<span data-compte="${REMISE}">${REMISE}</span>&nbsp;%</strong><span class="pied"><b>${PROMOS[0]}</b><i>Sur votre premier projet</i></span><span class="reflet"></span></span>
    <span class="face dos"><i>Carte de parrainage</i>${logo()}<b id="carte-code">AMI-VOTRE-NOM</b><span class="pied"><b>−${REMISE} % pour votre ami</b><i>puis −${REMISE} % pour vous</i></span><span class="reflet"></span></span></span></button><p class="aide">Touchez la carte pour la retourner</p></div>
  <div class="r-mots"><h2>Avec un code promo</h2><p>Tapez <a class="promo" href="devis.html?code=${PROMOS[0]}">${PROMOS[0]}</a> dans votre demande : ${REMISE} % en moins sur votre premier projet.</p>
    <h2>En parrainant quelqu’un</h2><p>Créez votre code et donnez-le autour de vous. Votre ami a −${REMISE} % sur son premier projet. Quand il est réglé, vous avez −${REMISE} % sur votre prochain.</p>
    <form id="parrain" novalidate data-remise="${REMISE}"><label class="ch">Votre prénom et votre nom<input id="qui" name="qui" autocomplete="name"></label><button class="gros">Créer mon code</button></form>
    <p class="mon-code" id="mon-code" role="status"></p><button type="button" class="copier" id="partager" hidden>Partager mon code</button>
    <p class="note">Une seule remise par devis. Les codes sont vérifiés avant le devis.</p></div>
</section></main>` + pied('questions');
