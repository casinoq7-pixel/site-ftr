import { K, UNIVERS, LOGO, REMISE, PROMOS, tete, barre, pied, appel, confiance, etapes, lettre, logo, img, film, pause } from '../commun.mjs';
import { PROJETS, carte } from './projets.mjs';
const PELLICULE = [['mariage-034', 'tek7-064', 'dymak-01', 'ifma-072', 'mariage-074', 'dashit-072', 'mwc-012'], ['tek-084', 'mariage-082', 'f2f-06', 'tek7-088', 'mariage-020', 'dashit-048', 'ifma-076']];
const QUESTIONS = [
  ['Combien ça coûte ?', `Le tarif dépend de la durée, du lieu et de l’équipe. Décrivez votre projet, on vous répond avec un devis. Avec un code, c’est −${REMISE} % sur votre premier projet.`],
  ['Vous vous déplacez ?', 'Oui. On est à Meaux, on tourne à Paris et on se déplace là où le projet le demande.'],
  ['On peut avoir des photos et un film ?', 'Oui. Dites-le dans votre message, on prévoit l’équipe pour les deux.'],
  ['Comment marche le parrainage ?', `Vous créez votre code sur cette page et vous le donnez à un ami. Il a −${REMISE} % sur son premier projet. Quand il est réglé, vous avez −${REMISE} % sur votre prochain.`],
  ['Deux codes en même temps, c’est possible ?', 'Non, une seule remise par devis.'],
];
export default () => tete('FTR, Iamfastoner', 'Films de mariage, films d’entreprise et clips musicaux. Choisissez une lettre.') + `<body class="accueil">` + barre('accueil') + `
<h1 class="cache">FTR, Iamfastoner : mariages, entreprises, clips et création</h1>
<section class="split" id="haut" aria-label="Choisissez un univers">
  ${K.map(k => { const u = UNIVERS[k]; return `<a class="pan p-${k}" href="${u.page}"><span class="photo" style="view-transition-name:photo-${k}">${img(u.photo, '', '(min-width:760px) 50vw, 100vw', { vite: 1, pos: u.pos })}${film(u.film)}</span>${lettre(k, 2)}<span class="mots"><b><span>${u.nom}</span></b><i><span>${u.phrase}</span></i></span><span class="minute"></span></a>`; }).join('')}
</section>
<div class="socle"><p>Films et photos. Meaux, France.</p><a class="descendre" href="#suite"><span>Entrer dans le logo</span></a><p class="s-code"><a href="#remise">−${REMISE} %<span> avec le code</span> ${PROMOS[0]}</a>${pause}</p></div>
<section class="fenetre" id="suite" aria-label="FTR, c’est Iamfastoner"><div class="colle"><div class="fond">${img('tek7-032', '', '100vw')}${film('tout')}</div>
  <svg class="trou" viewBox="250 330 820 350" aria-hidden="true"><g class="tourne"><path class="plein" fill-rule="evenodd" d="M-9000-9000H11000V11000H-9000Z${LOGO.join('')}"/><g class="echos">${'x'.repeat(6).split('').map(() => `<path d="${LOGO.join('')}"/>`).join('')}</g></g></svg>
  <p class="dit">${'FTR, c’est Iamfastoner. On filme des mariages, des entreprises et des artistes, à Meaux, à Paris et là où le projet nous emmène.'.split(' ').map(m => `<span>${m}</span>`).join(' ')}</p></div></section>
${confiance}
<section class="index"><h2>Ce qu’on propose</h2>${K.map(k => { const u = UNIVERS[k]; return `<a href="${u.page}" data-u="${k}">${lettre(k)}<h3>${u.nom}</h3><p>${u.offres.map(o => o[0]).join('<br>')}</p></a>`; }).join('')}</section>
<section class="pellicule" aria-hidden="true">${PELLICULE.map(l => `<div class="rang"><div>${[...l, ...l].map(n => img(n, '', '(min-width:2100px) 20vw, (min-width:760px) 420px, 66vw')).join('')}</div></div>`).join('')}</section>
<section class="choix"><header><h2>Quelques films</h2><a class="voir" href="projets.html">Voir tous les projets</a></header>${['tek007', 'mariage', 'dashit'].map(i => carte(PROJETS.find(p => p.id === i))).join('')}</section>
${etapes}
<section class="remise" id="remise">
  <div class="scene"><button type="button" class="carte3d" id="carte3d" aria-label="Carte −${REMISE} %, appuyez pour la retourner"><span class="tranche">
    <span class="face avant">${logo()}<strong>−<span data-compte="${REMISE}">${REMISE}</span>&nbsp;%</strong><span class="pied"><b>${PROMOS[0]}</b><i>Sur votre premier projet</i></span><span class="reflet"></span></span>
    <span class="face dos"><i>Carte de parrainage</i>${logo()}<b id="carte-code">AMI-VOTRE-NOM</b><span class="pied"><b>−${REMISE} % pour votre ami</b><i>puis −${REMISE} % pour vous</i></span><span class="reflet"></span></span></span></button><p class="aide">Touchez la carte pour la retourner</p></div>
  <div class="r-mots"><h2>Avec un code promo</h2><p>Tapez <a class="promo" href="devis.html?code=${PROMOS[0]}">${PROMOS[0]}</a> dans votre demande : ${REMISE} % en moins sur votre premier projet.</p>
    <h2>En parrainant quelqu’un</h2><p>Créez votre code et donnez-le autour de vous. Votre ami a −${REMISE} % sur son premier projet. Quand il est réglé, vous avez −${REMISE} % sur votre prochain.</p>
    <form id="parrain" novalidate data-remise="${REMISE}"><label class="ch">Votre prénom et votre nom<input id="qui" name="qui" autocomplete="name"></label><button class="gros">Créer mon code</button></form>
    <p class="mon-code" id="mon-code" role="status"></p><button type="button" class="copier" id="partager" hidden>Partager mon code</button>
    <p class="note">Une seule remise par devis. Les codes sont vérifiés avant le devis.</p></div>
</section>
<section class="faq" id="questions"><h2>Vos questions</h2><div>${QUESTIONS.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>` + appel() + pied('accueil', ['intro.js']);
