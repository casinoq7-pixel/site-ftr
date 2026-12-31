import { K, UNIVERS, LOGO, tete, barre, pied, avis, confiance, etapesPhotos, moi, temoins, lettre, img, film, devis, pause } from '../commun.mjs';
const QUESTIONS = [
  ['Quels sont vos délais de réalisation ?', 'Les délais varient selon la nature, la complexité et les besoins de chaque projet. Un délai personnalisé est défini lors de nos échanges.'],
  ['Vous déplacez-vous en France et à l’international ?', 'Je me déplace en France et à l’international selon les besoins de votre projet. Les modalités de déplacement sont définies ensemble.'],
  ['Comment obtenir un devis personnalisé ?', 'Vous pouvez me contacter directement via le formulaire de demande de devis afin que nous puissions échanger sur votre projet et établir une proposition adaptée.'],
  ['Proposez-vous des prestations adaptées à différents budgets ?', 'Chaque projet est unique. Je propose des prestations personnalisées en tenant compte de vos besoins, de vos ambitions et de votre budget.'],
  ['Pouvez-vous nous accompagner dans la direction artistique de notre projet ?', 'Je peux vous accompagner dans la définition de votre univers visuel, de votre concept et de votre direction artistique afin de créer un contenu cohérent avec votre identité.'],
  ['Combien de temps à l’avance faut-il réserver une prestation ?', 'Il est préférable de me contacter le plus tôt possible afin de vérifier mes disponibilités et de préparer votre projet dans les meilleures conditions.'],
  ['Je n’ai pas encore d’idée précise, pouvez-vous m’accompagner dans la création de mon projet ?', 'Je peux vous accompagner dès les premières étapes, transformer vos idées en un concept concret et vous proposer une approche créative adaptée à vos objectifs.'],
  ['Puis-je faire appel à vous uniquement pour le montage ou la postproduction ?', 'Il est possible de me solliciter uniquement pour le montage ou la postproduction de vos contenus, selon les caractéristiques et les besoins de votre projet.'],
];
/* les photos fixes de l'accueil : fichier de src/img, description, cadrage. Toujours différentes de celles des trois univers du haut. */
const OFFRES = { f: ['mariage-030', 'Les mariés sortent sous une haie d’honneur', '42% 50%'], t: ['tek-084', 'Un boxeur place un coup sur le ring', '62% 50%'], r: ['dashit-016', 'Un visage qui crie, la main tendue vers l’objectif', '62% 50%'] };
const DEROULE = [['nwaar-02', 'Des diapositives et des tirages étalés', '50% 40%'], ['mwc-012', 'Un homme à lunettes dans la pénombre', '50% 50%'], ['ifma-076', 'Un boxeur lève le genou sur une passerelle de Paris', '50% 50%']];
const NOCE = `<figure class="t-photo">${img('mariage-024', 'Les mariés sourient, le bouquet à la main', '(min-width:760px) 22vw, 90vw', { pos: '66% 50%' })}</figure>`;
/* on arrive d'une autre page du site, ou sur une partie précise : pas d'ouverture. Décidé ici, avant le premier affichage, pour que l'écran soit noir tout de suite. */
const DECIDE = `(function(){var p=function(a){return a.replace(/[?#].*$/,"").replace(/^.*\\//,"")||"index.html"},d=location.href.replace(/[?#].*$/,"").replace(/[^/]*$/,"");if(document.documentElement.classList.contains("vif")&&Element.prototype.animate&&location.hash.length<2&&!(document.referrer.indexOf(d)===0&&p(document.referrer)!==p(location.href)))document.body.classList.add("nuit")})()`;
export default () => tete('FTR, Iamfastoner', 'Iamfastoner, réalisateur. Mariage, publicité et reportage, clips et films.') + `<body class="accueil"><script>${DECIDE}</script>` + barre('accueil') + `
<h1 class="cache">I am Fastoner, réalisateur : mariage, publicité et reportage, clips et films</h1>
<section class="split" id="haut" data-logo="${LOGO.join('')}" aria-label="Choisissez un univers"><div class="trio">
  ${K.map(k => { const u = UNIVERS[k]; return `<a class="pan p-${k}" href="${u.page}"><span class="cadre"><span class="photo"><span>${img(u.photo, '', '(min-width:760px) 45vw, 100vw', { vite: 1, pos: u.pos })}${film(u.film)}</span></span>${lettre(k, 2)}</span><span class="mots"><b><span>${u.nom}</span></b><i><span>${u.phrase}</span></i></span></a>`; }).join('')}
</div>${pause}</section>
<main><section class="index"><h2>Ce que nous proposons</h2>${K.map(k => { const u = UNIVERS[k]; return `<a href="${u.page}"><figure>${img(OFFRES[k][0], OFFRES[k][1], '(min-width:760px) 20vw, 40vw', { pos: OFFRES[k][2] })}</figure><h3>${u.nom}</h3><p>${u.offres.map(o => o[0]).join('<br>')}</p></a>`; }).join('')}</section>
${confiance}${moi('h2')}${temoins('h2', NOCE)}${avis}${etapesPhotos(DEROULE)}
<section class="faq" id="questions"><h2>Vos questions</h2><div>${QUESTIONS.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="invite" id="contact"><h2>Racontez-nous votre projet.</h2><p>Chaque projet commence par une idée. Donnons-lui vie ensemble.</p><a class="gros" href="${devis()}">Demander un devis</a></section></main>` + pied('accueil', ['intro.js', 'verre.js']);
