/* Le bureau privé de FTR. L'adresse (#demandes, #devis/nouveau…) dit quel écran est ouvert : le bouton Retour du téléphone marche. */
import { $, e, s, euros, rond, tenir, jour, long, heure, iso, quand, appel, poster, preuve, dire, rater, bouton, formulaire, champ, coche, fenetre, sur, copier, transmettre, vide, telecharger, garde, lisible, onglets } from './bureau-base.js?v=50c5c743';
import { colonnes, barres } from './bureau-graphes.js?v=50c5c743';
import { site } from './bureau-site.js?v=50c5c743';

const app = $('#app'), logo = c => { const n = 'http://www.w3.org/2000/svg', x = document.createElementNS(n, 'svg'), u = document.createElementNS(n, 'use'); x.setAttribute('viewBox', '308 374 702 255'); x.setAttribute('class', c); x.setAttribute('role', 'img'); x.setAttribute('aria-label', 'FTR'); u.setAttribute('href', '#ftr'); x.append(u); return x; };
const ECRANS = { accueil: ['Accueil', accueil], demandes: ['Demandes', demandes], devis: ['Devis', devis], dates: ['Dates', dates], site: ['Site', site], codes: ['Codes', codes], historique: ['Historique', historique], acces: ['Accès', acces] };
const PAGES = { accueil: 'Accueil', mariages: 'Mariage', entreprises: 'Publicité et reportage', clips: 'Clips et films', projets: 'Réalisations', galerie: 'Galerie', avis: 'Avis', 'a-propos': 'À propos', questions: 'Questions et parrainage', devis: 'Demande de devis', mentions: 'Mentions légales', 404: 'Page introuvable' };
for (const [k, n] of Object.entries({ en: 'Accueil', 'en-weddings': 'Mariage', 'en-business': 'Publicité et reportage', 'en-music': 'Clips et films', 'en-projects': 'Réalisations', 'en-gallery': 'Galerie', 'en-about': 'À propos', 'en-questions': 'Questions et parrainage', 'en-quote': 'Demande de devis', 'en-legal': 'Mentions légales' })) PAGES[k] = `${n}, en anglais`;
let moi = null, ouvert = '';

/* ===== Entrer ===== */
async function demarrer() {
  let x; try { const r = await fetch('api/acces'); x = r.ok && await r.json(); } catch { x = null; }
  const inv = location.hash.match(/^#invitation-([A-Z2-9]{20})$/)?.[1];
  if (!x) return porte([e('h1', {}, 'Le bureau n’est pas ouvert ici'), e('p', {}, 'Il s’ouvre à l’adresse définitive du site, une fois qu’elle est branchée.')]);
  if (inv) return invitation(inv);
  if (x.moi) { moi = x.moi; return coquille(); }
  entrer(x);
}
const porte = (dedans) => { document.title = 'Bureau FTR'; app.replaceChildren(e('main', { c: 'porte' }, logo('grand'), e('div', {}, ...dedans))); };
const mdp = (l, nom, auto, o = {}) => { const c = champ(l, nom, { type: 'password', autocomplete: auto, ...o }), i = $('input', c); i.after(e('button', { type: 'button', c: 'montrer', 'aria-pressed': 'false', on: { click: x => { const v = i.type === 'password'; i.type = v ? 'text' : 'password'; x.currentTarget.setAttribute('aria-pressed', v); x.currentTarget.textContent = v ? 'Cacher' : 'Montrer'; } } }, 'Montrer')); c.classList.add('secret'); return c; };
function entrer(x, principal = !x.personnes, mot = '') {
  const etat = e('p', { c: 'faute', role: 'alert' }, mot);
  const refus = y => { etat.textContent = y.code === 'refus' ? (principal ? 'Ce code n’est pas le bon.' : 'Le nom ou le mot de passe n’est pas le bon.') : y.code === 'absent' || y.code === 'court' ? 'Le code principal n’est pas encore réglé dans Cloudflare.' : y.message; };
  porte([e('h1', {}, 'Bureau'), x.etat !== 'ok' && principal && e('p', {}, x.etat === 'court' ? 'Le code principal réglé dans Cloudflare est trop court : il en faut douze caractères au moins.' : 'Le code principal n’est pas encore réglé dans Cloudflare (CLE_GESTION).'),
    formulaire(async f => {
      etat.textContent = '';
      try { await poster('acces', principal ? { action: 'principal', code: f.code.value } : { action: 'entrer', nom: f.nom.value, preuve: await preuve(f.nom.value, f.mdp.value) }); await demarrer(); } catch (y) { refus(y); }
    }, !principal && champ('Votre nom', 'nom', { autocomplete: 'username', autocapitalize: 'words' }), principal ? mdp('Code principal', 'code', 'current-password') : mdp('Mot de passe', 'mdp', 'current-password'), etat, e('button', { c: 'b' }, 'Entrer')),
    e('button', { type: 'button', c: 'fil', on: { click: () => entrer(x, !principal) } }, principal ? 'Entrer avec mon nom' : 'Entrer avec le code principal'),
    !principal && e('p', { c: 'aide' }, 'Mot de passe oublié ? La personne qui gère les accès peut vous renvoyer un lien.')]);
  $('input', app)?.focus({ preventScroll: true });
}
async function invitation(code) {
  let nom; try { nom = (await poster('acces', { action: 'invitation', code })).nom; }
  catch (x) { history.replaceState(null, '', location.pathname); return porte([e('h1', {}, 'Ce lien ne marche plus'), e('p', {}, x.code === 'invitation' ? 'Il a déjà servi, ou il a plus de sept jours. Demandez-en un nouveau à la personne qui vous l’a envoyé.' : x.message), e('button', { type: 'button', c: 'b', on: { click: demarrer } }, 'Aller à l’entrée')]); }
  const etat = e('p', { c: 'faute', role: 'alert' });
  porte([e('h1', {}, `Bonjour ${nom}`), e('p', {}, 'Choisissez votre mot de passe. Vous êtes la seule personne à le connaître.'), formulaire(async f => {
    const a = f.mdp.value; etat.textContent = a.length < 12 ? 'Il faut douze caractères au moins. Quatre mots au hasard marchent très bien.' : a !== f.encore.value ? 'Les deux mots de passe sont différents.' : ''; if (etat.textContent) return;
    try { await poster('acces', { action: 'activer', code, preuve: await preuve(nom, a) }); history.replaceState(null, '', location.pathname); await demarrer(); } catch (x) { etat.textContent = x.message; }
  }, e('input', { c: 'cache', name: 'username', autocomplete: 'username', value: nom, readOnly: true, tabIndex: -1, 'aria-hidden': 'true' }), mdp('Mot de passe', 'mdp', 'new-password', { aide: 'Douze caractères au moins.' }), mdp('Encore une fois', 'encore', 'new-password'), etat, e('button', { c: 'b' }, 'Ouvrir le bureau'))]);
}
addEventListener('dehors', () => { if (!moi) return; moi = null; garde.sale = false; document.querySelectorAll('dialog[open]').forEach(d => d.close()); fetch('api/acces').then(r => r.json()).then(x => entrer(x, !x.personnes, 'Votre connexion est finie. Entrez à nouveau.')).catch(demarrer); });

/* ===== La coquille : le menu et l'écran ouvert ===== */
function coquille() {
  const lien = (k, c = '') => e('a', { href: '#' + k, c, 'data-k': k }, e('span', {}, ECRANS[k][0]), e('b', { c: 'compte', hidden: true }));
  app.replaceChildren(e('header', { c: 'haut' }, e('a', { href: '#accueil', 'aria-label': 'Accueil du bureau' }, logo('petit')), e('nav', { 'aria-label': 'Bureau' }, ...Object.keys(ECRANS).map(k => lien(k, ['accueil', 'demandes', 'devis', 'dates'].includes(k) ? '' : 'loin')), e('button', { type: 'button', c: 'plus', 'aria-expanded': 'false', on: { click: plus } }, 'Plus')),
    e('p', { c: 'pied' }, e('a', { href: './', target: '_blank' }, 'Voir le site'), bouton('Sortir', sortir, 'fil'))), e('main', { id: 'ecran', tabIndex: -1 }));
  if (!ECRANS[location.hash.slice(1).split('/')[0]]) history.replaceState(null, '', '#accueil');
  ouvert = ''; aller(); compter();
}
async function sortir() { await poster('acces', { action: 'sortir' }); moi = null; garde.sale = false; history.replaceState(null, '', location.pathname); demarrer(); }
const plus = x => { const b = x.currentTarget; b.setAttribute('aria-expanded', 'true'); fenetre('Bureau', f => e('ul', { c: 'menu' }, ...['site', 'codes', 'historique', 'acces'].map(k => e('li', {}, e('a', { href: '#' + k, on: { click: () => f() } }, ECRANS[k][0]))), e('li', {}, e('a', { href: './', target: '_blank' }, 'Voir le site')), e('li', {}, e('button', { type: 'button', on: { click: () => { f(); sortir().catch(rater); } } }, 'Sortir'))), 'bas').then(() => b.setAttribute('aria-expanded', 'false')); };
let tour = 0;
async function aller() {
  if (!moi) return; const h = decodeURIComponent(location.hash.slice(1)) || 'accueil', [k, ...reste] = h.split('/'); if (!ECRANS[k] || h === ouvert) return;
  if (garde.sale) { if (!await sur('Quitter sans enregistrer ?', 'Ce que vous venez d’écrire sera perdu.', 'Quitter')) { history.replaceState(null, '', '#' + ouvert); return; } garde.sale = false; }
  const change = ouvert.split('/')[0] !== k; ouvert = h; await peindre(k, reste, change || reste.length > 0);
}
async function peindre(k, reste, enHaut) {
  const n = ++tour, z = $('#ecran'); for (const a of document.querySelectorAll('.haut nav a')) a.dataset.k === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); $('.plus')?.classList.toggle('ici', ['site', 'codes', 'historique', 'acces'].includes(k));
  document.title = `${ECRANS[k][0]}, bureau FTR`; z.setAttribute('aria-busy', 'true');
  const suite = { refaire: () => peindre(k, reste), moi, compter };
  try { const x = await ECRANS[k][1](reste, suite); if (n !== tour) return; const y = scrollY; z.replaceChildren(...[x].flat().filter(Boolean)); $('.onglets [aria-current]', z)?.scrollIntoView({ inline: 'center', block: 'nearest' }); if (enHaut) { scrollTo(0, 0); z.focus({ preventScroll: true }); } else scrollTo(0, y); }
  catch (x) { if (n !== tour || x.code === 'session') return; if (!x.lisible) console.error(x); z.replaceChildren(e('h1', {}, ECRANS[k][0]), vide(x.lisible ? x.message : 'Cet écran ne s’ouvre pas.', bouton('Réessayer', () => peindre(k, reste)))); }
  finally { if (n === tour) z.removeAttribute('aria-busy'); }
}
addEventListener('hashchange', () => { if (/^#invitation-/.test(location.hash)) location.reload(); else aller(); });
/* le nombre de nouvelles demandes reste juste dans le menu, sans recharger */
async function compter(r) { if (!moi) return; try { r = r?.jours ? r : await appel('resume'); } catch { return; } for (const [k, n] of [['demandes', r.nouvelles], ['devis', r.acceptes]]) { const b = $(`.haut [data-k=${k}] .compte`); if (b) { b.textContent = n; b.hidden = !n; b.setAttribute('aria-label', `${n} à traiter`); } } }
setInterval(() => { if (!document.hidden) compter(); }, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) compter(); });

/* ===== Accueil ===== */
async function accueil(_, { compter }) {
  const r = await appel('resume'); compter(r); const v = r.jours.map(x => x.visiteurs), somme = l => l.reduce((a, b) => a + b, 0), faire = [];
  if (r.nouvelles) faire.push([`${s(r.nouvelles, 'nouvelle demande', 'nouvelles demandes')} à lire`, '#demandes']);
  if (r.acceptes) faire.push([`${s(r.acceptes, 'devis accepté', 'devis acceptés')} à facturer ou à encaisser`, '#devis']);
  if (r.parrains) faire.push([`${s(r.parrains, 'parrain')} à remercier`, '#codes']);
  for (const a of r.alertes) faire.push([a, /refus/.test(a) ? '#historique/journal' : /mail/.test(a) ? '#historique/journal' : '#demandes']);
  if (r.manque.length) faire.push([`Mentions légales : il manque ${r.manque.join(', ')}`, '#site/infos']);
  if (r.dates) faire.push(['Le calendrier est vide : indiquez vos jours pris', '#dates']);
  if (!r.mails) faire.push(['Les e-mails ne partent pas encore : les demandes arrivent seulement ici', null]);
  if (!r.stockage) faire.push(['Le stockage n’est pas branché : ni photo, ni film pour l’instant', null]);
  return [e('h1', {}, moi.principal ? 'Bonjour' : `Bonjour ${moi.nom}`),
    e('section', { c: 'faire' }, e('h2', {}, faire.length ? 'À faire' : 'Tout est à jour'), faire.length > 0 && e('ul', {}, ...faire.map(([t, h]) => e('li', {}, h ? e('a', { href: h }, t) : e('span', {}, t))))),
    e('dl', { c: 'nombres' }, ...[['Visiteurs aujourd’hui', v.at(-1).toLocaleString('fr-FR')], ['Sur sept jours', somme(v.slice(-7)).toLocaleString('fr-FR')], ['Demandes en trente jours', r.demandes30.toLocaleString('fr-FR')], ['Devis en attente', rond(r.encours)]].map(([a, b]) => e('div', {}, e('dt', {}, a), e('dd', {}, b)))),
    colonnes('Visiteurs, trente derniers jours', r.jours.map(x => ({ nom: long(x.jour), court: jour(x.jour, { day: 'numeric', month: 'short' }), v: x.visiteurs, plus: s(x.pages, 'page') }))),
    e('section', {}, e('h2', {}, 'Derniers événements'), r.derniers.length ? e('ol', { c: 'journal' }, ...r.derniers.map(x => evenement(x))) : vide('Rien pour l’instant.'), e('p', {}, e('a', { c: 'fil', href: '#historique/journal' }, 'Tout l’historique')))];
}

/* ===== Demandes ===== */
const STATUTS = ['nouvelle', 'répondu', 'devis envoyé', 'gagnée', 'perdue'];
let cherche = '', garde_statut = '';
const etiquette = t => e('span', { c: `etat e-${t.normalize('NFD').replace(/[^a-z]/gi, '')}` }, t);
async function demandes([id], { refaire, compter }) {
  const l = (await appel('demandes')).demandes, x = l.find(y => y.id === id), n = Object.fromEntries(STATUTS.map(k => [k, l.filter(y => y.statut === k).length]));
  const liste = e('ul', { c: 'liste' }), dessiner = () => { const m = cherche.toLowerCase(), r = l.filter(y => (!garde_statut || y.statut === garde_statut) && (!m || [y.nom, y.societe, y.email, y.tel, y.lieu, y.projet, y.numero, y.texte].join(' ').toLowerCase().includes(m)));
    liste.replaceChildren(...(r.length ? r.map(y => e('li', {}, e('a', { href: `#demandes/${y.id}`, 'aria-current': y.id === id && 'true' }, e('b', {}, y.societe || y.nom), etiquette(y.statut), e('span', {}, [y.projet, y.date && jour(y.date, { day: 'numeric', month: 'long', year: 'numeric' }), y.lieu].filter(Boolean).join(', ')), e('time', {}, quand(y.cree))))) : [e('li', { c: 'rien-encore' }, l.length ? 'Aucune demande ne correspond.' : 'Aucune demande pour l’instant. Elles arrivent ici dès qu’un visiteur remplit le formulaire du site.')])); };
  dessiner();
  return [e('header', { c: 'tete' }, e('h1', {}, 'Demandes'), l.length > 0 && bouton('Télécharger la liste', () => tableur(l), 'fil')),
    e('div', { c: `deux ${x ? 'ouvre' : ''}` }, e('div', { c: 'gauche' }, l.length > 0 && e('div', { c: 'tri' }, champ('Chercher', 'cherche', { type: 'search', value: cherche, on: { input: y => { cherche = y.target.value; dessiner(); } } }), champ('Montrer', 'statut', { value: garde_statut, choix: [['', `Toutes (${l.length})`], ...STATUTS.map(k => [k, `${k[0].toUpperCase() + k.slice(1)} (${n[k]})`])], on: { change: y => { garde_statut = y.target.value; dessiner(); } } })), liste),
      e('div', { c: 'droite' }, x ? fiche(x, refaire, compter) : l.length > 0 && e('p', { c: 'rien-encore' }, 'Choisissez une demande pour la lire.')))];
}
const lignes = l => e('dl', { c: 'lignes' }, ...l.filter(([, v]) => v).map(([k, v]) => e('div', {}, e('dt', {}, k), e('dd', {}, v))));
const appeler = t => t.replace(/[^+\d]/g, '').replace(/^0(?=\d{9}$)/, '+33');
function fiche(x, refaire, compter) {
  const mot = `Bonjour ${x.nom},\n\nMerci pour votre demande ${x.numero}.\n\n`, note = champ('Note pour vous (le client ne la voit pas)', 'note', { zone: true, value: x.note || '', maxLength: 3000 });
  const statut = async v => { await appel('changer-demande', { id: x.id, statut: v }); dire('Enregistré'); compter(); await refaire(); };
  return e('article', { c: 'fiche' }, e('a', { c: 'retour', href: '#demandes' }, 'Toutes les demandes'), e('h2', { tabIndex: -1 }, x.societe || x.nom),
    e('p', { c: 'suite' }, x.email && e('a', { c: 'b', href: `mailto:${x.email}?subject=${encodeURIComponent(`Votre demande ${x.numero}, FTR`)}&body=${encodeURIComponent(mot)}`, on: { click: () => { if (x.statut === 'nouvelle') setTimeout(() => statut('répondu').catch(rater), 400); } } }, 'Répondre par e-mail'), x.tel && e('a', { c: 'b2', href: `tel:${appeler(x.tel)}` }, 'Appeler'), x.tel && e('a', { c: 'b2', href: `https://wa.me/${appeler(x.tel).replace('+', '')}?text=${encodeURIComponent(mot)}`, target: '_blank', rel: 'noopener' }, 'WhatsApp'), e('a', { c: 'b2', href: `#devis/nouveau/${x.id}` }, 'Préparer un devis')),
    champ('Où en est-on ?', 'statut', { value: x.statut, choix: STATUTS.map(k => [k, k[0].toUpperCase() + k.slice(1)]), on: { change: y => statut(y.target.value).catch(rater) } }),
    lignes([['Projet', x.projet], ['Date', x.date && long(x.date)], ['Lieu', x.lieu], ...x.plus, ['Contact', x.societe && x.nom], ['E-mail', x.email], ['Téléphone', x.tel], ['Code', x.code], ['Numéro', x.numero], ['Reçue', quand(x.cree)], ['Depuis', [x.venu, x.ip].filter(Boolean).join(', ')]]),
    e('h3', {}, 'Son message'), e('p', { c: 'message' }, tenir(x.texte)), formulaire(async f => { await appel('changer-demande', { id: x.id, note: f.note.value }); garde.sale = false; dire('Note enregistrée'); }, note, e('button', { c: 'b2' }, 'Enregistrer la note')),
    e('p', { c: 'suite fin' }, x.email && bouton('Bloquer cette adresse', async () => { if (await sur(`Bloquer ${x.email} ?`, 'Cette personne ne pourra plus envoyer de demande avec cette adresse. Vous pouvez la débloquer dans Accès.', 'Bloquer')) { await appel('bloquer', { mail: x.email }); dire('Adresse bloquée'); } }, 'fil'), bouton('Supprimer la demande', async () => { if (await sur(`Supprimer la demande de ${x.nom} ?`, 'Elle disparaît pour de bon, et son nom quitte l’historique.', 'Supprimer')) { await appel('supprimer-demande', { id: x.id }); dire('Demande supprimée'); compter(); location.hash = 'demandes'; } }, 'fil')));
}
/* un tableur ouvre ce fichier ; une case qui commence par = + - @ y serait lue comme une formule, on la neutralise */
function tableur(l) { const c = v => { const t = String(v ?? '').replace(/"/g, '""'); return `"${/^[=+\-@\t\r]/.test(t) ? `'${t}` : t}"`; }; telecharger(`demandes-ftr-${iso()}.csv`, '\ufeff' + [['Numéro', 'Reçue le', 'Statut', 'Projet', 'Nom', 'Société', 'E-mail', 'Téléphone', 'Date', 'Lieu', 'Détails', 'Message', 'Code', 'Note'], ...l.map(x => [x.numero, new Date(x.cree).toLocaleString('fr-FR'), x.statut, x.projet, x.nom, x.societe, x.email, x.tel, x.date, x.lieu, x.plus.map(p => p.join(' : ')).join(' / '), x.texte, x.code, x.note])].map(r => r.map(c).join(';')).join('\r\n'), 'text/csv;charset=utf-8'); dire('Liste téléchargée'); }

/* ===== Devis ===== */
async function devis([id, pour], { refaire, compter }) {
  if (id === 'nouveau') return nouveau(pour);
  const l = (await appel('devis')).devis, x = l.find(y => y.id === id);
  return [e('header', { c: 'tete' }, e('h1', {}, 'Devis'), e('a', { c: 'b', href: '#devis/nouveau' }, 'Nouveau devis')),
    e('div', { c: `deux ${x ? 'ouvre' : ''}` }, e('div', { c: 'gauche' }, e('ul', { c: 'liste' }, ...(l.length ? l.map(y => e('li', {}, e('a', { href: `#devis/${y.id}`, 'aria-current': y.id === id && 'true' }, e('b', {}, y.societe || y.nom), etiquette(y.statut), e('span', {}, `${y.projet}, ${euros(y.net)}`), e('time', {}, `${y.numero}, ${jour(y.cree)}`)))) : [e('li', { c: 'rien-encore' }, 'Aucun devis pour l’instant.')]))),
      e('div', { c: 'droite' }, x ? feuille(x, refaire, compter) : l.length > 0 && e('p', { c: 'rien-encore' }, 'Choisissez un devis pour le suivre.')))];
}
const detail = d => e('table', { c: 'detail' }, e('tbody', {}, ...d.lignes.map(l => e('tr', {}, e('th', { scope: 'row' }, l.t), e('td', {}, `${l.q} × ${euros(l.p)}`), e('td', {}, euros(l.q * l.p)))), d.remise > 0 && e('tr', {}, e('th', { scope: 'row' }, `Remise ${d.pct} % (${d.code})`), e('td'), e('td', {}, `−${euros(d.remise)}`)), e('tr', { c: 'total' }, e('th', { scope: 'row' }, 'Total'), e('td'), e('td', {}, euros(d.net))), d.acompte > 0 && e('tr', {}, e('th', { scope: 'row' }, `Acompte ${d.acompte} %`), e('td'), e('td', {}, euros(d.verser)))));
function feuille(x, refaire, compter) {
  const fait = async (m) => { dire(m); compter(); await refaire(); };
  return e('article', { c: 'fiche' }, e('a', { c: 'retour', href: '#devis' }, 'Tous les devis'), e('h2', {}, x.societe || x.nom), e('p', {}, etiquette(x.statut), ` ${x.numero}, ${x.projet}`),
    x.statut === 'envoyé' && transmettre(x.lien, `Votre devis ${x.numero}, FTR`, `Bonjour ${x.nom}, voici votre devis FTR :`, x.email || ''),
    detail(x), lignes([['Envoyé', `${quand(x.cree)}${x.auteur ? `, par ${x.auteur}` : ''}`], ['Ouvert par le client', x.ouvert ? quand(x.ouvert) : x.statut === 'envoyé' && 'pas encore'], ['Valable jusqu’au', x.statut === 'envoyé' && jour(x.expire)], ['Accepté', x.accepte && `${quand(x.accepte)}, par ${x.accepte_nom}`], ['Adresse', x.adresse], ['SIRET', x.siret], ['E-mail', x.email], ['Mot au client', x.message], ['Facture', x.facture && (x.facture_lien ? e('a', { href: x.facture_lien, target: '_blank', rel: 'noopener' }, x.facture) : x.facture)], ['Payé', x.paye && quand(x.paye)]]),
    ['accepté', 'payé'].includes(x.statut) && formulaire(async f => { await appel('facturer', { id: x.id, facture: f.facture.value, lien: f.lien.value }); garde.sale = false; await fait('Facture enregistrée'); }, e('h3', {}, 'Facture'), champ('Numéro de facture', 'facture', { value: x.facture || '' }), champ('Lien vers la facture', 'lien', { type: 'url', value: x.facture_lien || '', placeholder: 'https://', aide: 'Facultatif. Le client la retrouve sur la page de son devis.' }), e('button', { c: 'b2' }, 'Enregistrer la facture')),
    e('p', { c: 'suite fin' }, x.statut === 'accepté' && bouton('C’est payé', async () => { const r = await appel('paye', { id: x.id }); await fait(r.parrain ? `Payé. Pensez à la remise du parrain ${r.parrain}.` : 'Payé'); }), e('a', { c: 'fil', href: x.lien, target: '_blank' }, 'Voir la page du client'), x.demande && e('a', { c: 'fil', href: `#demandes/${x.demande}` }, 'Voir la demande'), x.statut === 'envoyé' && bouton('Annuler le devis', async () => { if (await sur(`Annuler le devis ${x.numero} ?`, 'Le lien envoyé au client ne marchera plus.', 'Annuler le devis')) { await appel('annuler-devis', { id: x.id }); await fait('Devis annulé'); } }, 'fil')));
}
const nombre = v => Number(String(v).replace(/[\s\u202f\u00a0€]/g, '').replace(',', '.'));
async function nouveau(pour) {
  const d = pour && (await appel('demandes')).demandes.find(y => y.id === pour), prix = e('p', { c: 'prix', role: 'status' }), corps = e('div', { c: 'postes' }); let pct = 0, f;
  const calcul = () => { const t = [...corps.children].reduce((a, r) => a + (nombre($('[name=q]', r).value) || 0) * Math.round((nombre($('[name=p]', r).value) || 0) * 100), 0), net = t - Math.round(t * pct / 100), ac = nombre(f?.acompte.value) || 0; prix.replaceChildren(e('b', {}, euros(net)), pct ? ` après la remise de ${pct} %` : '', ac ? `, dont ${euros(Math.round(net * ac / 100))} à la commande` : ''); };
  const poste = (t = '', q = 1, p = '') => { const r = e('div', { c: 'poste' }, champ('Prestation', 't', { value: t, maxLength: 300, c: 'large' }), champ('Quantité', 'q', { value: q, inputMode: 'numeric' }), champ('Prix en euros', 'p', { value: p, inputMode: 'decimal', placeholder: '0' }), e('button', { type: 'button', c: 'fil', on: { click: () => { if (corps.children.length > 1) r.remove(); else r.querySelectorAll('input').forEach(i => { i.value = i.name === 'q' ? 1 : ''; }); calcul(); } } }, 'Retirer')); return r; };
  corps.append(poste(d?.projet || '')); const etat = e('p', { c: 'aide', role: 'status' });
  const verifier = async () => { const c = f.code.value.trim(); pct = 0; etat.textContent = ''; if (c) { const r = await fetch('api/code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'verifier', code: c }) }).then(y => y.json()).catch(() => ({})); if (r.pct) { pct = r.pct; etat.textContent = r.sur ? `Remise de ${r.pct} %.` : `Remise de ${r.pct} %. Ce code de parrainage n’est pas dans votre liste : vérifiez avec le client.`; } else etat.textContent = r.erreur === 'fini' ? 'Ce code n’est plus valable.' : 'Ce code n’existe pas.'; } calcul(); };
  f = formulaire(async f => {
    const l = [...corps.children].map(r => ({ t: $('[name=t]', r).value, q: nombre($('[name=q]', r).value), p: nombre($('[name=p]', r).value) })).filter(y => y.t.trim());
    const faux = !f.nom.value.trim() ? ['Il manque le nom du client.', f.nom] : !f.projet.value.trim() ? ['Il manque le nom du projet.', f.projet] : !l.length ? ['Ajoutez une prestation.', $('[name=t]', corps)] : l.some(y => !(y.p >= 0) || !Number.isInteger(y.q) || y.q < 1) ? ['Un prix ou une quantité n’est pas un nombre.', $('[name=p]', corps)] : l.every(y => !y.p) ? ['Le prix est à zéro.', $('[name=p]', corps)] : null;
    if (faux) { faux[1].focus(); throw lisible(faux[0]); }
    const r = await appel('creer-devis', { demande: d?.id || '', pour: f.pour.value, nom: f.nom.value, societe: f.societe.value, email: f.email.value, projet: f.projet.value, lignes: l, message: f.message.value, acompte: nombre(f.acompte.value) || 0, valable: nombre(f.valable.value) || 30, code: f.code.value }); garde.sale = false; compter();
    await fenetre(`Devis ${r.numero} prêt`, () => [e('p', {}, r.mail ? `Il est parti par e-mail à ${f.email.value}. Vous pouvez aussi envoyer le lien vous-même.` : 'Envoyez ce lien au client. Il voit le détail et peut accepter en ligne.'), transmettre(r.lien, `Votre devis ${r.numero}, FTR`, `Bonjour ${f.nom.value}, voici votre devis FTR :`, f.email.value)]); location.hash = `devis/${r.lien.split('#')[1]}`;
  }, e('h2', {}, 'Le client'), e('div', { c: 'cases' }, champ('Nom', 'nom', { value: d?.nom || '' }), champ('Société', 'societe', { value: d?.societe || '' }), champ('E-mail', 'email', { type: 'email', value: d?.email || '' }), champ('C’est', 'pour', { value: d?.pour || 'particulier', choix: [['particulier', 'Un particulier'], ['entreprise', 'Une entreprise']] })),
    e('h2', {}, 'Le projet'), champ('Nom du projet', 'projet', { value: d ? [d.projet, d.date && jour(d.date, { day: 'numeric', month: 'long', year: 'numeric' }), d.lieu].filter(Boolean).join(', ') : '' }), corps, bouton('Ajouter une ligne', () => { const r = poste(); corps.append(r); $('input', r).focus(); }, 'b2'),
    e('h2', {}, 'Les conditions'), e('div', { c: 'cases' }, champ('Acompte à la commande, en %', 'acompte', { value: 30, inputMode: 'numeric' }), champ('Valable, en jours', 'valable', { value: 30, inputMode: 'numeric' }), e('div', {}, champ('Code promo ou parrainage', 'code', { value: d?.code || '', autocapitalize: 'characters', on: { change: () => verifier() } }), etat)), champ('Un mot pour le client', 'message', { zone: true, maxLength: 3000 }), prix, e('button', { c: 'b' }, 'Créer le devis'));
  f.addEventListener('input', () => { garde.sale = true; calcul(); }); calcul(); if (d?.code) verifier();
  return [e('a', { c: 'retour', href: '#devis' }, 'Tous les devis'), e('h1', {}, 'Nouveau devis'), d && e('p', { c: 'message' }, tenir(d.texte)), e('div', { c: 'etroit' }, f)];
}

/* ===== Dates ===== */
let mois = 0;
async function dates(_, { refaire }) {
  const [c, dm] = await Promise.all([appel('contenu'), appel('demandes')]), prises = new Set(c.prises || []), auj = iso(), d0 = new Date(); d0.setDate(1); d0.setHours(12); d0.setMonth(d0.getMonth() + mois);
  const demandes = {}; for (const x of dm.demandes) if (x.date && x.statut !== 'perdue') (demandes[x.date] ||= []).push(x);
  const calendrier = d => { const a = d.getFullYear(), m = d.getMonth(), n = new Date(a, m + 1, 0).getDate(), vide = (new Date(a, m, 1).getDay() + 6) % 7;
    return e('section', { c: 'mois' }, e('h2', {}, d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })), e('div', { c: 'semaine', 'aria-hidden': 'true' }, ...'LMMJVSD'.split('').map(x => e('span', {}, x))), e('div', { c: 'jours' }, ...Array.from({ length: vide }, () => e('span')), ...Array.from({ length: n }, (_, i) => { const j = iso(new Date(a, m, i + 1, 12)), q = demandes[j], b = e('button', { type: 'button', disabled: j < auj, c: q ? 'veut' : '', 'aria-pressed': String(prises.has(j)), 'aria-label': `${long(j)}${q ? `, ${s(q.length, 'demande')}` : ''}`, on: { click: async () => { const p = !prises.has(j); b.setAttribute('aria-pressed', p); p ? prises.add(j) : prises.delete(j); try { await appel('changer-date', { jour: j, prise: p }); dire(`${jour(j)} : ${p ? 'pris' : 'libre'}`); if (c.prises === null) { c.prises = []; await refaire(); } } catch (x) { p ? prises.delete(j) : prises.add(j); b.setAttribute('aria-pressed', !p); rater(x); } } } }, String(i + 1)); return b; }))); };
  const bouger = n => { mois = Math.max(0, Math.min(23, mois + n)); return refaire(); }, d1 = new Date(d0); d1.setMonth(d1.getMonth() + 1); const suivantes = Object.entries(demandes).filter(([j]) => j >= auj).sort().slice(0, 40);
  return [e('h1', {}, 'Dates'), e('p', { c: 'intro' }, c.prises === null ? 'Touchez les jours où vous êtes déjà pris. Dès le premier, le site dira aux visiteurs si leur date est libre.' : 'Touchez un jour pour le marquer pris ou libre. Le site le dit tout de suite aux visiteurs.'),
    e('p', { c: 'suite' }, bouton('Mois précédent', () => bouger(-1), 'b2', { disabled: mois === 0 }), bouton('Mois suivant', () => bouger(1), 'b2')), e('div', { c: 'cal' }, calendrier(d0), calendrier(d1)), e('p', { c: 'cle' }, e('span', { c: 'pris' }, 'Pris'), e('span', { c: 'veut' }, 'Demandé par un client')),
    suivantes.length > 0 && e('section', {}, e('h2', {}, 'Dates demandées'), e('ul', { c: 'liste' }, ...suivantes.flatMap(([j, l]) => l.map(x => e('li', {}, e('a', { href: `#demandes/${x.id}` }, e('b', {}, long(j)), prises.has(j) ? etiquette('pris') : etiquette('libre'), e('span', {}, `${x.societe || x.nom}, ${x.projet}`))))))),
    c.prises !== null && e('p', {}, bouton('Ne plus rien dire sur le site', async () => { if (await sur('Vider le calendrier ?', 'Tous les jours marqués sont effacés et le site ne dit plus si une date est libre.', 'Vider')) { await appel('changer-contenu', { nom: 'prises', valeur: null }); await refaire(); } }, 'fil'))];
}

/* ===== Codes ===== */
async function codes(_, { refaire, compter }) {
  const r = await appel('codes'), promo = r.codes.filter(x => x.genre === 'promo'), ami = r.codes.filter(x => x.genre === 'ami'), fini = x => x.expire && x.expire < Date.now();
  const ligne = x => e('li', {}, e('div', {}, e('b', {}, x.code), etiquette(!x.actif ? 'arrêté' : fini(x) ? 'expiré' : 'actif'), e('span', {}, [`−${x.pct} %`, x.nom, s(x.demandes, 'demande'), s(x.signes, 'devis signé', 'devis signés'), x.expire && `jusqu’au ${jour(x.expire)}`].filter(Boolean).join(', '))),
    e('p', { c: 'suite' }, x.genre === 'ami' && x.dus > 0 && bouton(`Remise donnée (${x.dus})`, async () => { if (await sur(`Remise donnée à ${x.nom || x.code} ?`, 'La remise est notée comme donnée.', 'Oui, c’est fait', false)) { await appel('parrain-regle', { code: x.code }); compter(); await refaire(); } }), bouton('Copier', b => copier(x.code, b, 'Code copié'), 'fil'), bouton(x.actif ? 'Arrêter' : 'Réactiver', async () => { if (x.code === 'FTR10' && x.actif && !await sur('Arrêter FTR10 ?', 'Ce code est écrit partout sur le site. Les visiteurs qui l’essaient liront qu’il n’est plus valable.', 'Arrêter')) return; await appel('changer-code', { code: x.code, actif: !x.actif }); await refaire(); }, 'fil'), x.code !== 'FTR10' && bouton('Supprimer', async () => { if (await sur(`Supprimer ${x.code} ?`, 'Ce code ne marchera plus.', 'Supprimer')) { await appel('supprimer-code', { code: x.code }); await refaire(); } }, 'fil')));
  return [e('h1', {}, 'Codes'), e('section', {}, e('h2', {}, 'Codes promo'), e('ul', { c: 'rangees' }, ...promo.map(ligne)), e('details', { c: 'ajout' }, e('summary', {}, 'Ajouter un code promo'), formulaire(async f => { await appel('creer-code', { code: f.code.value, pct: nombre(f.pct.value), expire: f.expire.value, nom: f.nom.value }); garde.sale = false; dire('Code créé'); await refaire(); }, e('div', { c: 'cases' }, champ('Code', 'code', { autocapitalize: 'characters', maxLength: 24, placeholder: 'ETE2027' }), champ('Remise en %', 'pct', { value: 10, inputMode: 'numeric' }), champ('Valable jusqu’au', 'expire', { type: 'date', min: iso(), aide: 'Laissez vide pour qu’il dure.' }), champ('Pour vous en souvenir', 'nom', { placeholder: 'Offre de juin' })), e('button', { c: 'b' }, 'Créer le code')))),
    e('section', {}, e('h2', {}, 'Parrainage'), ami.length ? e('ul', { c: 'rangees' }, ...ami.map(ligne)) : e('p', { c: 'rien-encore' }, 'Aucun parrain pour l’instant. Quand un visiteur crée son code sur le site, il apparaît ici.'), r.orphelins.length > 0 && e('p', { c: 'aide' }, `Codes donnés par des clients mais absents de la liste : ${r.orphelins.map(x => x.code).join(', ')}.`))];
}

/* ===== Historique ===== */
const NOMS = { demande: 'Nouvelle demande', 'devis-envoye': 'Devis envoyé', 'devis-ouvert': 'Devis ouvert par le client', 'devis-accepte': 'Devis accepté', facture: 'Facture enregistrée', paye: 'Projet payé', parrain: 'Code de parrainage créé', contenu: 'Site modifié', code: 'Codes', entree: 'Entrée au bureau', sortie: 'Sortie du bureau', acces: 'Accès', commande: 'Suivi', export: 'Copie complète', 'entree-refus': 'Entrée refusée', blocage: 'Blocage', deblocage: 'Déblocage', 'mail-echec': 'E-mail pas parti' };
const evenement = (x, refaire) => e('li', { c: `t-${x.type}` }, e('time', {}, quand(x.cree)), e('div', {}, e('b', {}, NOMS[x.type] || x.type), e('span', {}, [x.qui, x.detail].filter(Boolean).join(', ')), (x.auteur || x.ip) && e('small', {}, [x.auteur && `par ${x.auteur}`, x.venu, x.ip].filter(Boolean).join(', ')), refaire && x.type === 'entree-refus' && x.reseau && bouton('Bloquer cette connexion', async () => { if (await sur('Bloquer cette connexion ?', 'Elle ne pourra plus rien envoyer pendant trente jours. Attention si c’est la vôtre.', 'Bloquer')) { await appel('bloquer', { reseau: x.reseau }); await refaire(); } }, 'fil')));
const FILTRES = [['', 'Tout'], ['clients', 'Clients'], ['site', 'Changements du site'], ['bureau', 'Bureau et accès'], ['securite', 'Sécurité']];
let filtre = '', periode = 30, journee = '';
const SOUS = [['visites', 'Visites'], ['journal', 'Journal'], ['chiffres', 'Chiffres']];
const pays = p => { try { return new Intl.DisplayNames('fr', { type: 'region' }).of(p); } catch { return p; } };
async function historique([ici = 'visites'], { refaire }) {
  const tete = [e('h1', {}, 'Historique'), onglets('historique', SOUS, ici)];
  if (ici === 'journal') {
    const ol = e('ol', { c: 'journal' }), suite = e('div'); let dernier = null;
    const charger = async () => { const r = await appel('historique', { filtre, ...(dernier && { avant: dernier }) }); ol.append(...r.lignes.map(x => evenement(x, refaire))); dernier = r.lignes.at(-1)?.id; suite.replaceChildren(...(r.suite ? [bouton('Voir plus ancien', charger, 'b2')] : [])); if (!ol.children.length) ol.append(e('li', { c: 'rien-encore' }, 'Rien pour l’instant.')); };
    await charger(); return [...tete, e('div', { c: 'tri' }, champ('Montrer', 'filtre', { value: filtre, choix: FILTRES, on: { change: x => { filtre = x.target.value; refaire(); } } })), ol, suite, e('p', { c: 'aide' }, 'Tout est gardé un an. Les adresses IP sont effacées au bout de trente jours.')];
  }
  if (ici === 'chiffres') {
    const r = await appel('chiffres', { n: periode }), nommer = l => l.map(x => ({ n: x.n, nom: PAGES[x.nom] || x.nom })), t = r.jours.reduce((a, x) => a + x.visiteurs, 0);
    return [...tete, e('div', { c: 'tri' }, champ('Période', 'n', { value: periode, choix: [[7, 'Sept jours'], [30, 'Trente jours'], [90, 'Quatre-vingt-dix jours']], on: { change: x => { periode = +x.target.value; refaire(); } } })),
      e('dl', { c: 'nombres' }, ...[['Visiteurs', t.toLocaleString('fr-FR')], ['Ont ouvert le devis', r.devisVus.toLocaleString('fr-FR')], ['Demandes', r.demandes.toLocaleString('fr-FR')], [s(r.signes, 'devis accepté', 'devis acceptés').replace(/^[\d\s\u202f]+/, '').replace(/^d/, 'D') + ` (${r.signes})`, rond(r.montant)]].map(([a, b]) => e('div', {}, e('dt', {}, a), e('dd', {}, b)))),
      colonnes('Visiteurs par jour', r.jours.map(x => ({ nom: long(x.jour), court: jour(x.jour, { day: 'numeric', month: 'short' }), v: x.visiteurs, plus: s(x.pages, 'page') }))), colonnes('À quelle heure ils viennent', r.heures.map((n, h) => ({ nom: `entre ${h} h et ${h + 1} h`, court: `${h} h`, v: n }))),
      e('div', { c: 'quatre' }, barres('Pages vues', nommer(r.pages)), barres('D’où ils viennent', r.sources), barres('Appareils', r.appareils.map(x => ({ n: x.n, nom: x.nom[0].toUpperCase() + x.nom.slice(1) }))), barres('Pays', r.pays.map(x => ({ n: x.n, nom: pays(x.nom) }))), barres('Projets demandés', r.projets, 'demande')), r.robots > 0 && e('p', { c: 'aide' }, `${s(r.robots, 'page vue', 'pages vues')} par des robots, sans les compter ici.`)];
  }
  journee ||= iso(); const r = await appel('journee', { jour: journee }), bouger = n => { const d = new Date(journee + 'T12:00'); d.setDate(d.getDate() + n); journee = iso(d); return refaire(); };
  return [...tete, e('h2', { c: 'grand-jour' }, long(journee)), e('p', { c: 'suite' }, bouton('Jour précédent', () => bouger(-1), 'b2'), bouton('Jour suivant', () => bouger(1), 'b2', { disabled: journee >= iso() })), e('p', { c: 'intro' }, r.total ? `${s(r.total, 'visiteur')} ce jour-là.` : 'Aucune visite ce jour-là.'),
    e('ol', { c: 'journal' }, ...r.visites.map(x => e('li', {}, e('time', {}, `${heure(x.debut)}${x.fin - x.debut > 60000 ? ` à ${heure(x.fin)}` : ''}`), e('div', {}, e('b', {}, x.pages.map(p => PAGES[p] || p).join(' → ')), e('span', {}, [x.source ? `depuis ${x.source}` : 'en direct', x.appareil, x.pays && pays(x.pays)].filter(Boolean).join(', ')))))), e('p', { c: 'aide' }, 'Vos propres visites ne sont pas comptées quand vous êtes connecté au bureau.')];
}

/* ===== Accès ===== */
async function acces(_, { refaire }) {
  const [r, b] = await Promise.all([appel('acces'), appel('blocages')]), lien = x => fenetre(`Le lien de ${x.nom}`, () => [e('p', {}, 'Envoyez-le à cette personne seulement. Il marche une fois, pendant sept jours : elle choisit elle-même son mot de passe.'), transmettre(x.lien, 'Votre accès au bureau FTR', `Bonjour ${x.nom}, voici votre accès au bureau FTR :`)]);
  const personne = x => e('li', {}, e('div', {}, e('b', {}, x.nom), etiquette(x.pret ? 'actif' : x.invitation_fin > Date.now() ? 'invitation envoyée' : 'invitation périmée'), e('span', {}, [x.gere ? 'accès complet' : 'ne gère pas les accès', x.vu ? `venu ${quand(x.vu)}` : 'jamais venu'].join(', '))),
    r.moi.gere && e('p', { c: 'suite' }, bouton('Nouveau lien', async () => { if (await sur(`Nouveau lien pour ${x.nom} ?`, x.pret ? 'Son mot de passe actuel ne marchera plus et ses appareils seront déconnectés.' : 'L’ancien lien ne marchera plus.', 'Créer le lien', false)) { await lien(await appel('reinviter', { id: x.id })); await refaire(); } }, 'fil'), bouton(x.gere ? 'Ne plus gérer les accès' : 'Donner l’accès complet', async () => { await appel('droits', { id: x.id, gere: !x.gere }); await refaire(); }, 'fil'), bouton('Retirer', async () => { if (await sur(`Retirer l’accès de ${x.nom} ?`, 'Cette personne est déconnectée tout de suite et ne pourra plus entrer.', 'Retirer')) { await appel('retirer-acces', { id: x.id }); await refaire(); } }, 'fil')));
  return [e('h1', {}, 'Accès'),
    e('section', {}, e('h2', {}, 'Les personnes'), r.acces.length ? e('ul', { c: 'rangees' }, ...r.acces.map(personne)) : e('p', { c: 'intro' }, 'Personne n’a encore d’accès à son nom. Chaque personne a le sien : l’historique dit alors qui a fait quoi.'),
      r.moi.gere && formulaire(async f => { const x = await appel('creer-acces', { nom: f.nom.value, gere: f.gere.checked }); garde.sale = false; await lien(x); await refaire(); }, e('h3', {}, 'Donner un accès'), champ('Prénom et nom', 'nom', { maxLength: 60 }), coche('Accès complet : peut aussi inviter ou retirer quelqu’un', 'gere', { checked: true }), e('button', { c: 'b' }, 'Créer l’accès'))),
    !r.moi.principal && e('section', {}, e('h2', {}, 'Votre mot de passe'), e('details', { c: 'ajout' }, e('summary', {}, 'Changer mon mot de passe'), formulaire(async f => { if (f.neuf.value.length < 12) throw lisible('Il faut douze caractères au moins.'); await appel('changer-mdp', { ancien: await preuve(r.moi.nom, f.ancien.value), preuve: await preuve(r.moi.nom, f.neuf.value) }); garde.sale = false; f.reset(); dire('Mot de passe changé. Vos autres appareils sont déconnectés.'); await refaire(); }, mdp('Mot de passe actuel', 'ancien', 'current-password'), mdp('Nouveau mot de passe', 'neuf', 'new-password', { aide: 'Douze caractères au moins.' }), e('button', { c: 'b' }, 'Changer')))),
    e('section', {}, e('h2', {}, 'Appareils connectés'), e('ul', { c: 'rangees' }, ...r.sessions.map(x => e('li', {}, e('div', {}, e('b', {}, x.appareil || 'Appareil'), x.ici && etiquette('cet appareil'), e('span', {}, [x.nom, x.lieu, `vu ${quand(x.vu)}`].filter(Boolean).join(', '))), !x.ici && e('p', { c: 'suite' }, bouton('Déconnecter', async () => { await appel('fermer-session', { id: x.id }); await refaire(); }, 'fil')))))),
    e('section', {}, e('h2', {}, 'Bloqués'), b.blocages.length ? e('ul', { c: 'rangees' }, ...b.blocages.map(x => e('li', {}, e('div', {}, e('b', {}, x.type === 'mail' ? x.valeur : x.ip || 'Connexion'), e('span', {}, [x.motif, x.expire ? `jusqu’au ${jour(x.expire)}` : 'sans fin'].join(', '))), e('p', { c: 'suite' }, bouton('Débloquer', async () => { await appel('debloquer', { type: x.type, valeur: x.valeur }); await refaire(); }, 'fil'))))) : e('p', { c: 'rien-encore' }, 'Personne n’est bloqué.')),
    r.moi.gere && e('section', {}, e('h2', {}, 'Copie complète'), e('p', { c: 'intro' }, 'Demandes, devis, codes, historique, visites et contenu du site, dans un seul fichier. Sans mot de passe. Il contient les coordonnées de vos clients : gardez-le en lieu sûr.'), bouton('Tout télécharger', async () => { telecharger(`bureau-ftr-${iso()}.json`, JSON.stringify(await appel('exporter'), null, 1), 'application/json'); dire('Copie téléchargée'); }, 'b2'))];
}
/* tout formulaire touché compte comme un travail en cours, sauf les recherches et les tris */
document.addEventListener('input', x => { if (x.target.closest('#ecran form')) garde.sale = true; });
demarrer();
