import { UNIVERS, MAIL, tete, barre, pied, offres, devis, lettre, img, film, pause, lien, marchisio } from '../commun.mjs';
import { rameau } from '../dessins.mjs';
const S = '(min-width:900px) 50vw, 94vw';
const moment = (c, t, ims, astre, id = '') => `<section class="moment ${c}"${id && ` id="${id}"`}><header><svg class="astre" viewBox="0 0 240 120" aria-hidden="true">${astre}</svg><h2><span class="plume">${t}</span></h2></header>
  <div class="album">${ims.map(([n, a, p]) => `<figure>${img(n, a, S, { pos: p })}</figure>`).join('')}</div></section>`;
/* le soleil se lève, passe au plus haut, puis laisse la place à la lune */
const rayons = (x, y, a, b, n, r0, r1) => Array.from({ length: n }, (_, i) => { const t = (a + (b - a) * i / (n - 1)) * Math.PI / 180, l = r1 - (i % 2) * 7; return `<path class="ray" style="--i:${i}" pathLength="1" d="M${(x + Math.cos(t) * r0).toFixed(1)} ${(y - Math.sin(t) * r0).toFixed(1)}L${(x + Math.cos(t) * l).toFixed(1)} ${(y - Math.sin(t) * l).toFixed(1)}"/>`; }).join('');
const LEVER = `<path pathLength="1" d="M10 96H230"/><path pathLength="1" d="M86 96A34 34 0 0 1 154 96"/>${rayons(120, 96, 12, 168, 11, 46, 66)}`;
const ZENITH = `<circle pathLength="1" cx="120" cy="60" r="24"/>${rayons(120, 60, 0, 345, 24, 34, 52)}`;
const LUNE = `<path pathLength="1" d="M136 24A38 38 0 1 0 150 86A31 31 0 0 1 136 24Z"/>${[[60, 34], [84, 76], [182, 40], [196, 82], [168, 16], [44, 74]].map(([x, y], i) => `<path class="ray" style="--i:${i * 2}" pathLength="1" d="M${x - 6} ${y}H${x + 6}M${x} ${y - 6}V${y + 6}"/>`).join('')}`;
const u = UNIVERS.f, lienDevis = devis('particulier', 'mariage');
export default () => tete('Films de mariage, FTR', 'Films et photos de mariage par Iamfastoner, à Meaux, en France et à l’étranger.', 'mariages') + `<body class="u-f">` + barre('f') +
  `<section class="fairepart"><canvas class="petales" aria-hidden="true"></canvas>
  <div class="fp-mots">${lettre('f', 1)}<h1><span class="plume">Capturer l’émotion,</span><span class="suite">raconter votre histoire.</span></h1>
    <p>Depuis plus de cinq ans, on filme les mariages avec une approche discrète et cinématographique, pour un film qui vous ressemble.</p>
    <div class="h-liens"><a class="gros" href="${lienDevis}">Demander un devis</a><a class="voir" href="#film">Voir le film</a></div></div>
  <div class="fp-image">${rameau(5, { L: 460, courbe: 90, paires: 10, feuille: 58, classe: 'ra' })}${rameau(23, { L: 380, courbe: 70, paires: 8, feuille: 52, classe: 'rb' })}
    <div class="arche" style="view-transition-name:photo-f">${img(u.photo, u.alt, '(min-width:900px) 44vw, 86vw', { vite: 1, pos: '50% 82%' })}</div>
    <div class="medaillon">${img('mariage-024', 'Une mariée au bras de son père, un bouquet de roses à la main', '(min-width:900px) 46vw, 90vw', { pos: '86% 50%' })}</div></div></section>
<main><section class="projection" id="film"><div class="cadre"><div class="ecran-film">${img('mariage-034', 'Les mariés avancent entre les invités', '100vw')}${film('mariages')}${pause}</div></div>
  <div class="p-texte"><p class="signe">Iamfastoner <em>&amp;</em> ${marchisio}</p>${lien('DMYOpbZo16E', 'Voir le film sur Instagram')}</div></section>` +
  moment('matin', 'Le matin', [['mariage-020', 'Une calèche conduite par deux cochers'], ['mariage-010', 'Le marié et ses témoins en costume'], ['mariage-012', 'Le marié ferme sa veste devant un miroir doré', '46% 50%'], ['mariage-032', 'Deux voitures de mariage sur une route de campagne', '60% 60%'], ['mariage-046', 'Des mains jouent du ukulélé', '40% 50%']], LEVER, 'mariage') +
  moment('ceremonie', 'La cérémonie', [['mariage-030', 'Les mariés sortent sous une haie d’honneur'], ['mariage-034', 'Les mariés avancent entre les invités'], ['mariage-052', 'Un bouquet levé, relié à tous les invités par des rubans', '45% 50%'], ['mariage-038', 'Les mariés entourés d’invités qui lisent le journal'], ['mariage-070', 'Les mariés sous une pluie de confettis', '90% 50%']], ZENITH) +
  moment('fete', 'La fête', [['mariage-076', 'Les mariés s’embrassent sous les lumières'], ['mariage-060', 'Deux amies embrassent la mariée, lunettes en forme de cœur'], ['mariage-074', 'La première danse vue du dessus', '45% 50%'], ['mariage-056', 'Les invités dansent avec des ombrelles'], ['mariage-082', 'Un feu d’artifice rouge et or', '40% 50%']], LUNE) +
  offres('f', '<span class="plume">Les offres</span>') + `</main>
<section class="invitation" id="contact"><div class="pli"><span class="dos-pli"></span><div class="carton">${rameau(41, { L: 300, courbe: 34, paires: 7, feuille: 34, classe: 'rc' })}<h2 class="plume">Et votre date ?</h2><p>Dites-nous le jour et le lieu. On vous répond avec un devis.</p><a class="gros" href="${lienDevis}">Demander un devis</a><a class="voir" href="mailto:${MAIL}" data-contact>Nous écrire</a></div><span class="devant"></span><span class="rabat"></span></div></section>` + pied('f', ['mariages.js']);
