/* Le bureau (bureau.html) : tout ce que fait une personne connectée. Chaque changement est noté dans l'historique avec son nom. */
import { JOUR, SESSION, json, corps, compter, lister, texte, ligne, mailOk, cleNom, empreinte, bloquer, noter, sessionDe, mailsPrets, envoyer, lettre, alea, jourParis, essais, essai, MIN } from '../commun.js';
import { REGLAGES, STOCK, MORCEAU, lireContenu, fichiers } from '../contenu.js';
import { montants, etat, lien, euros, LANGUE } from '../devis.js';
import { gabarit } from '../../src/langue.mjs';
import { oublier } from '../page.js';
import { poserMotDePasse, bonMotDePasse } from './acces.js';
import { propre, lireCode } from './code.js';

const STATUTS = ['nouvelle', 'répondu', 'devis envoyé', 'gagnée', 'perdue'];
const FILTRES = { clients: ['demande', 'devis-envoye', 'devis-ouvert', 'devis-accepte', 'facture', 'paye', 'parrain'], site: ['contenu', 'code'], bureau: ['entree', 'sortie', 'acces', 'commande', 'export'], securite: ['entree-refus', 'blocage', 'deblocage', 'mail-echec'] };
const jours = n => { const [a, m, j] = jourParis().split('-').map(Number); return [...Array(n)].map((_, i) => new Date(Date.UTC(a, m - 1, j - (n - 1 - i))).toISOString().slice(0, 10)); };
const s = (n, x) => `${n} ${x}${n > 1 ? 's' : ''}`;
const INVITATION = 7 * JOUR;

export async function POST({ request, env, db, url }) {
  const d = await corps(request), moi = await sessionDe(db, request), t = Date.now();
  if (!moi) return json({ erreur: 'session' }, 401);
  if (!d) return json({ erreur: 'invalide' }, 400);
  /* la connexion se prolonge à chaque visite : 30 jours après la dernière, une écriture par heure au plus */
  if (moi.vu < t - 3600000) await db.prepare('UPDATE sessions SET vu = ?, expire = ? WHERE id = ?').bind(t, t + SESSION, moi.id).run();
  const f = Object.hasOwn(ACTIONS, d.action) ? ACTIONS[d.action] : null;
  if (!f) return json({ erreur: 'invalide' }, 400);
  if (GERANT.has(d.action) && !moi.gere) return json({ erreur: 'droit' }, 403);
  const r = await f({ d, db, env, t, moi, site: url.origin, dire: (type, o) => noter(db, type, { auteur: moi.nom, ...o }) }) ?? { ok: true };
  return json(r, r.erreur ? 400 : 200);
}
/* réservé à ceux qui gèrent les accès */
const GERANT = new Set(['creer-acces', 'reinviter', 'retirer-acces', 'droits', 'exporter']);
const RETOUR = '(SELECT ip FROM traces WHERE reseau = x.reseau ORDER BY cree DESC LIMIT 1) AS ip, (SELECT lieu FROM traces WHERE reseau = x.reseau ORDER BY cree DESC LIMIT 1) AS venu';

const ACTIONS = {
  /* ----- Accueil : le jour en un coup d'œil, et ce qui sort de l'ordinaire ----- */
  async resume({ db, env, t }) {
    const l = jours(30), h = t - JOUR, vus = Object.fromEntries((await lister(db, 'SELECT jour, COUNT(DISTINCT visiteur) AS visiteurs, COUNT(*) AS pages FROM visites WHERE robot = 0 AND jour >= ? GROUP BY jour', l[0])).map(x => [x.jour, x]));
    const n = Object.fromEntries((await lister(db, 'SELECT type, COUNT(*) AS n FROM journal WHERE cree > ? GROUP BY type', h)).map(x => [x.type, x.n])), c = await lireContenu(db), alertes = [];
    const retard = await compter(db, "demandes WHERE statut = 'nouvelle' AND cree < ?", h);
    if (retard) alertes.push(`${s(retard, 'demande')} sans réponse depuis plus d’un jour`);
    if (n['entree-refus']) alertes.push(`${n['entree-refus']} entrée${n['entree-refus'] > 1 ? 's' : ''} refusée${n['entree-refus'] > 1 ? 's' : ''} au bureau en 24 heures`);
    if (n['mail-echec']) alertes.push(`${s(n['mail-echec'], 'e-mail')} pas parti${n['mail-echec'] > 1 ? 's' : ''} en 24 heures`);
    return {
      jours: l.map(j => vus[j] || { jour: j, visiteurs: 0, pages: 0 }), alertes, mails: mailsPrets(env) && !!env.MAIL_COPIE, stockage: !!env.FICHIERS,
      nouvelles: await compter(db, "demandes WHERE statut = 'nouvelle'"), acceptes: await compter(db, "devis WHERE statut = 'accepté'"), parrains: await compter(db, "devis WHERE statut = 'payé' AND parrain_regle = 0 AND code LIKE 'AMI-%'"),
      demandes30: await compter(db, 'demandes WHERE cree > ?', t - 30 * JOUR), encours: (await lister(db, "SELECT * FROM devis WHERE statut = 'envoyé' AND expire > ?", t)).reduce((a, x) => a + montants(x).net, 0),
      manque: [['raison', 'le nom de l’entreprise'], ['adresse', 'l’adresse'], ['siret', 'le SIRET']].filter(([k]) => !c.infos[k]).map(([, v]) => v), dates: c.prises === null,
      derniers: await lister(db, "SELECT id, cree, type, auteur, qui, detail FROM journal WHERE type NOT IN ('sortie') ORDER BY id DESC LIMIT 6"),
    };
  },

  /* ----- Demandes ----- */
  demandes: async ({ db }) => ({ demandes: (await lister(db, `SELECT x.*, ${RETOUR} FROM demandes x ORDER BY cree DESC LIMIT 500`)).map(x => ({ ...x, plus: JSON.parse(x.plus) })) }),
  async 'changer-demande'({ db, d, dire }) {
    const x = await db.prepare('SELECT * FROM demandes WHERE id = ?').bind(texte(d.id, 40)).first();
    if (!x || ('statut' in d && !STATUTS.includes(d.statut))) return { erreur: 'invalide' };
    await db.prepare('UPDATE demandes SET statut = ?, note = ? WHERE id = ?').bind(d.statut ?? x.statut, 'note' in d ? texte(d.note, 3000) || null : x.note, x.id).run();
    if (d.statut && d.statut !== x.statut) await dire('commande', { qui: x.nom, detail: `demande ${x.numero} : ${d.statut}` });
  },
  async 'supprimer-demande'({ db, d, dire }) {
    const x = await db.prepare('DELETE FROM demandes WHERE id = ? RETURNING *').bind(texte(d.id, 40)).first();
    if (!x) return { erreur: 'invalide' };
    /* la personne disparaît aussi de l'historique */
    await db.prepare("DELETE FROM journal WHERE detail LIKE ?").bind(`%${x.numero}%`).run();
    await dire('commande', { detail: `demande ${x.numero} supprimée` });
  },

  /* ----- Devis ----- */
  devis: async ({ db, site }) => ({ devis: (await lister(db, `SELECT *, ${LANGUE} FROM devis ORDER BY cree DESC LIMIT 500`)).map(x => ({ ...x, ...montants(x), statut: etat(x), lien: lien(site, x) })) }),
  async 'creer-devis'({ db, env, d, t, site, dire, moi }) {
    const lignes = (Array.isArray(d.lignes) ? d.lignes : []).slice(0, 40).map(l => ({ t: texte(l?.t, 300), q: Number(l?.q), p: Math.round(Number(l?.p) * 100) })).filter(l => l.t);
    const nom = ligne(d.nom), projet = ligne(d.projet, 160), email = texte(d.email, 200).toLowerCase(), acompte = Number(d.acompte), jrs = Number(d.valable) || 30;
    if (!nom || !projet || !lignes.length || (email && !mailOk(email)) || !Number.isInteger(acompte) || acompte < 0 || acompte > 100 || !Number.isInteger(jrs) || jrs < 1 || jrs > 365 || lignes.some(l => !Number.isInteger(l.q) || l.q < 1 || l.q > 9999 || !(l.p >= 0 && l.p < 1e9))) return { erreur: 'invalide' };
    let pct = 0, code = null;
    if (texte(d.code, 40)) { const c = await lireCode(db, d.code); if (!c || c.fini) return { erreur: 'code' }; pct = c.pct; code = c.code; }
    const an = jourParis(t).slice(0, 4), dernier = (await db.prepare('SELECT MAX(numero) AS n FROM devis WHERE numero LIKE ?').bind(`D-${an}-%`).first()).n, numero = `D-${an}-${String((+dernier?.split('-')[2] || 0) + 1).padStart(3, '0')}`, x = { id: alea(32), numero };
    await db.prepare("INSERT INTO devis (id, numero, demande, pour, nom, societe, email, projet, lignes, message, pct, code, acompte, statut, auteur, cree, expire) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'envoyé', ?, ?, ?)")
      .bind(x.id, numero, texte(d.demande, 40) || null, d.pour === 'entreprise' ? 'entreprise' : 'particulier', nom, ligne(d.societe) || null, email || null, projet, JSON.stringify(lignes), texte(d.message, 3000) || null, pct, code, acompte, moi.nom, t, t + jrs * JOUR).run();
    if (d.demande) await db.prepare("UPDATE demandes SET statut = 'devis envoyé' WHERE id = ?").bind(texte(d.demande, 40)).run();
    await dire('devis-envoye', { qui: nom, detail: `${numero}, ${projet}` });
    x.langue = (await db.prepare(`SELECT ${LANGUE} FROM devis WHERE id = ?`).bind(x.id).first()).langue; const dit = (s, o) => gabarit(x.langue, s, o);
    const mail = email && await envoyer(env, { to: [email], subject: dit('Votre devis {n} (FTR)', { n: numero }), text: `${dit('Votre devis est prêt : {x}', { x: projet })}\n${lien(site, x)}`, html: lettre(dit('Votre devis est prêt'), [projet, dit('Devis {n}, valable {j} jours. Le détail et le prix sont sur la page, et vous pouvez l’accepter en ligne.', { n: numero, j: jrs })], [dit('Ouvrir le devis'), lien(site, x)]) });
    return { numero, lien: lien(site, x), mail: !!mail };
  },
  async 'annuler-devis'({ db, d, dire }) { const x = await db.prepare("UPDATE devis SET statut = 'annulé' WHERE id = ? AND statut = 'envoyé' RETURNING *").bind(texte(d.id, 40)).first(); if (!x) return { erreur: 'invalide' }; await dire('commande', { qui: x.nom, detail: `devis ${x.numero} annulé` }); },
  async facturer({ db, d, dire }) {
    const facture = ligne(d.facture, 60), url = texte(d.lien, 500);
    if (!facture || (url && !/^https:\/\/[^\s"'<>]+$/.test(url))) return { erreur: 'invalide' };
    const x = await db.prepare("UPDATE devis SET facture = ?, facture_lien = ? WHERE id = ? AND statut IN ('accepté', 'payé') RETURNING *").bind(facture, url || null, texte(d.id, 40)).first();
    if (!x) return { erreur: 'invalide' };
    await dire('facture', { qui: x.nom, detail: `${facture} pour ${x.numero}` });
  },
  async paye({ db, d, t, dire }) {
    const x = await db.prepare("UPDATE devis SET statut = 'payé', paye = ? WHERE id = ? AND statut = 'accepté' RETURNING *").bind(t, texte(d.id, 40)).first();
    if (!x) return { erreur: 'invalide' };
    await dire('paye', { qui: x.nom, detail: `${x.numero}, ${euros(montants(x).net)}` });
    return { parrain: x.code?.startsWith('AMI-') ? x.code : null };
  },

  /* ----- Codes promo et parrainage ----- */
  codes: async ({ db }) => ({
    codes: await lister(db, "SELECT c.*, (SELECT COUNT(*) FROM demandes d WHERE d.code = c.code) AS demandes, (SELECT COUNT(*) FROM devis v WHERE v.code = c.code AND v.statut IN ('accepté', 'payé')) AS signes, (SELECT COUNT(*) FROM devis v WHERE v.code = c.code AND v.statut = 'payé' AND v.parrain_regle = 0) AS dus FROM codes c ORDER BY genre DESC, cree DESC LIMIT 600"),
    /* codes de parrainage présentés par un client mais créés avant l'ouverture du bureau */
    orphelins: await lister(db, "SELECT code, COUNT(*) AS n FROM demandes WHERE code LIKE 'AMI-%' AND code NOT IN (SELECT code FROM codes) GROUP BY code"),
  }),
  async 'creer-code'({ db, d, t, dire }) {
    const code = propre(d.code).replace(/[^A-Z0-9-]/g, ''), pct = Number(d.pct), expire = /^\d{4}-\d{2}-\d{2}$/.test(d.expire) ? Date.parse(d.expire + 'T21:59:59Z') : null;
    if (code.length < 3 || code.length > 24 || !Number.isInteger(pct) || pct < 1 || pct > 100 || (expire && expire < t)) return { erreur: 'invalide' };
    if (!await db.prepare('INSERT OR IGNORE INTO codes (code, genre, pct, nom, actif, expire, cree) VALUES (?, ?, ?, ?, 1, ?, ?) RETURNING code').bind(code, code.startsWith('AMI-') ? 'ami' : 'promo', pct, ligne(d.nom, 80) || null, expire, t).first()) return { erreur: 'existe' };
    await dire('code', { detail: `code ${code} créé, −${pct} %` });
  },
  async 'changer-code'({ db, d, dire }) {
    const x = await db.prepare('UPDATE codes SET actif = ? WHERE code = ? RETURNING *').bind(d.actif === true ? 1 : 0, texte(d.code, 40)).first();
    if (!x) return { erreur: 'invalide' };
    await dire('code', { detail: `code ${x.code} ${x.actif ? 'réactivé' : 'arrêté'}` });
  },
  async 'supprimer-code'({ db, d, dire }) {
    const x = await db.prepare("DELETE FROM codes WHERE code = ? AND code != 'FTR10' RETURNING code").bind(texte(d.code, 40)).first();
    if (!x) return { erreur: 'invalide' };
    await dire('code', { detail: `code ${x.code} supprimé` });
  },
  async 'parrain-regle'({ db, d, dire }) {
    const l = await lister(db, "UPDATE devis SET parrain_regle = 1 WHERE code = ? AND statut = 'payé' AND parrain_regle = 0 RETURNING numero", texte(d.code, 40));
    if (!l.length) return { erreur: 'invalide' };
    await dire('code', { detail: `remise donnée au parrain ${texte(d.code, 40)}` });
  },

  /* ----- Historique ----- */
  async historique({ db, d }) {
    const types = Object.hasOwn(FILTRES, d.filtre) ? FILTRES[d.filtre] : null, avant = Number.isSafeInteger(d.avant) ? d.avant : Number.MAX_SAFE_INTEGER;
    const l = await lister(db, `SELECT x.*, ${RETOUR} FROM journal x WHERE id < ?${types ? ` AND type IN (${types.map(() => '?').join(', ')})` : ''} ORDER BY id DESC LIMIT 61`, avant, ...(types || []));
    return { lignes: l.slice(0, 60), suite: l.length > 60 };
  },
  /* Les visites d'une journée, une par une : d'où, sur quel appareil, quelles pages */
  async journee({ db, d }) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.jour)) return { erreur: 'invalide' };
    const visites = new Map();
    for (const v of await lister(db, 'SELECT visiteur, page, source, pays, appareil, cree FROM visites WHERE jour = ? AND robot = 0 ORDER BY cree LIMIT 5000', d.jour)) {
      if (!visites.has(v.visiteur)) visites.set(v.visiteur, { debut: v.cree, source: v.source, pays: v.pays, appareil: v.appareil, pages: [] });
      const x = visites.get(v.visiteur); x.fin = v.cree; x.source ||= v.source; if (x.pages.at(-1) !== v.page) x.pages.push(v.page);
    }
    return { visites: [...visites.values()].reverse().slice(0, 300), total: visites.size };
  },
  /* Les mêmes choses en chiffres. Les heures sont celles de Paris. */
  async chiffres({ db, d, t }) {
    const n = [7, 30, 90].includes(d.n) ? d.n : 30, l = jours(n), de = l[0], depuis = t - n * JOUR;
    const top = c => lister(db, `SELECT ${c} AS nom, COUNT(DISTINCT visiteur) AS n FROM visites WHERE robot = 0 AND jour >= ? AND ${c} IS NOT NULL GROUP BY ${c} ORDER BY n DESC LIMIT 8`, de);
    const par = Object.fromEntries((await lister(db, 'SELECT jour, COUNT(DISTINCT visiteur) AS visiteurs, COUNT(*) AS pages FROM visites WHERE robot = 0 AND jour >= ? GROUP BY jour', de)).map(x => [x.jour, x])), heures = Array(24).fill(0);
    for (const x of await lister(db, 'SELECT cree / 3600000 AS h, COUNT(DISTINCT visiteur) AS n FROM visites WHERE robot = 0 AND jour >= ? GROUP BY 1', de)) heures[+new Date(x.h * 3600000).toLocaleString('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hour12: false }) % 24] += x.n;
    return {
      jours: l.map(j => par[j] || { jour: j, visiteurs: 0, pages: 0 }), heures, pages: await top('page'), sources: await top('source'), appareils: await top('appareil'), pays: await top('pays'),
      devisVus: await compter(db, "(SELECT DISTINCT visiteur FROM visites WHERE robot = 0 AND page = 'devis' AND jour >= ?)", de), demandes: await compter(db, 'demandes WHERE cree > ?', depuis), projets: await lister(db, 'SELECT projet AS nom, COUNT(*) AS n FROM demandes WHERE cree > ? GROUP BY projet ORDER BY n DESC LIMIT 8', depuis),
      signes: await compter(db, 'devis WHERE accepte > ?', depuis), montant: (await lister(db, 'SELECT * FROM devis WHERE accepte > ?', depuis)).reduce((a, x) => a + montants(x).net, 0), robots: await compter(db, 'visites WHERE robot = 1 AND jour >= ?', de),
    };
  },

  /* ----- Le site : coordonnées, logos, projets, textes, photos, dates, avis ----- */
  async contenu({ db, env }) { const c = await lireContenu(db); return { ...c, stock: { branche: !!env.FICHIERS, total: STOCK, pris: Math.round(Object.values(c.medias).reduce((a, m) => a + m.taille, 0) / 1e6) } }; },
  async 'changer-contenu'({ db, env, d, t, dire }) {
    /* « comme au départ » : le réglage s'efface, le site reprend ce qui est écrit dans ses pages */
    const origine = d.valeur === null && ['logos', 'prises'].includes(d.nom), v = !origine && Object.hasOwn(REGLAGES, d.nom) ? REGLAGES[d.nom](d.valeur) : null;
    if (v === null && !origine) return { erreur: 'invalide' };
    const x = JSON.stringify(v);
    if (x.length > 900000) return { erreur: 'lourd' };
    /* deux personnes sur le même réglage : la seconde est prévenue au lieu d'effacer le travail de la première */
    if (typeof d.avant === 'string') { const y = await db.prepare('SELECT valeur FROM contenu WHERE nom = ?').bind(d.nom).first(); if (y && y.valeur !== d.avant) return { erreur: 'change' }; }
    if (origine) await db.prepare('DELETE FROM contenu WHERE nom = ?').bind(d.nom).run();
    else await db.prepare('INSERT OR REPLACE INTO contenu (nom, valeur) VALUES (?, ?)').bind(d.nom, x).run();
    /* une image ou un film que plus rien n'utilise est effacé */
    if (['logos', 'projets', 'remplace', 'films'].includes(d.nom)) {
      const c = await lireContenu(db), utiles = new Set([...(c.logos || []).map(y => y.id), ...c.projets.flatMap(y => [y.photo, y.film]), ...Object.values(c.remplace), ...Object.values(c.films)]);
      for (const [id, m] of Object.entries(c.medias)) if (!utiles.has(id) && m.cree < t - 3600000) { await db.prepare('DELETE FROM medias WHERE id = ?').bind(id).run(); if (env.FICHIERS) await Promise.all(fichiers(id, m).map(f => env.FICHIERS.delete(f))); }
    }
    oublier();
    await dire('contenu', { detail: { infos: 'coordonnées', logos: 'logos clients', projets: 'projets', textes: 'textes', remplace: 'photo remplacée', films: 'film complet', prises: 'dates', avis: 'avis clients' }[d.nom] });
  },
  /* un jour pris ou libre : un seul jour à la fois, pour que deux personnes puissent tenir le calendrier ensemble */
  async 'changer-date'({ db, d, dire }) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.jour)) return { erreur: 'invalide' };
    const c = await lireContenu(db), l = new Set(c.prises || []); d.prise === true ? l.add(d.jour) : l.delete(d.jour);
    const v = REGLAGES.prises([...l]);
    if (!v) return { erreur: 'invalide' };
    await db.prepare("INSERT OR REPLACE INTO contenu (nom, valeur) VALUES ('prises', ?)").bind(JSON.stringify(v)).run();
    oublier(); await dire('contenu', { detail: `${d.jour.split('-').reverse().join('/')} ${d.prise === true ? 'pris' : 'libre'}` });
    return { prises: v };
  },
  async 'ajouter-media'({ db, env, d, t, dire }) {
    const film = d.type === 'film', id = texte(d.id, 12), l = Array.isArray(d.largeurs) ? d.largeurs : [], morceaux = film ? Number(d.morceaux) : 0, taille = Number(d.taille), octets = Number(d.octets);
    if (!env.FICHIERS) return { erreur: 'stock' };
    if (!['photo', 'logo', 'film'].includes(d.type) || !/^[a-z0-9]{12}$/.test(id) || !l.length || l.length > 5 || !l.every(w => Number.isInteger(w) && w >= 10 && w < 10000) || !(d.ratio > 0.05 && d.ratio < 30) || !(taille > 0)) return { erreur: 'invalide' };
    if (film && (!(Number.isInteger(morceaux) && morceaux > 0 && morceaux <= 60) || !(octets > 0 && octets <= morceaux * MORCEAU))) return { erreur: 'invalide' };
    if (film) await env.FICHIERS.put(`${id}.mp4`, JSON.stringify({ taille: octets }));
    await db.prepare('INSERT INTO medias (id, type, titre, ratio, largeurs, morceaux, taille, cree) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(id, d.type, ligne(d.titre) || d.type, d.ratio, JSON.stringify(l), morceaux, taille, t).run();
    await dire('contenu', { detail: `${{ film: 'film ajouté', photo: 'photo ajoutée', logo: 'logo ajouté' }[d.type]} : ${ligne(d.titre) || 'sans titre'}` });
  },

  /* ----- Accès : qui peut entrer, depuis quels appareils ----- */
  acces: async ({ db, moi, t }) => ({
    moi: { nom: moi.nom, gere: moi.gere, principal: moi.acces === 'principal' },
    acces: await lister(db, 'SELECT id, nom, gere, empreinte IS NOT NULL AS pret, invitation_fin, cree, vu FROM acces ORDER BY cree'),
    sessions: (await lister(db, `SELECT s.id, s.acces, s.appareil, s.lieu, s.cree, s.vu, COALESCE(a.nom, 'Code principal') AS nom FROM sessions s LEFT JOIN acces a ON a.id = s.acces WHERE s.expire > ?${moi.gere ? '' : ' AND s.acces = ?'} ORDER BY s.vu DESC LIMIT 60`, t, ...(moi.gere ? [] : [moi.acces]))).map(x => ({ ...x, ici: x.id === moi.id })),
  }),
  async 'creer-acces'({ db, d, t, site, dire }) {
    const nom = ligne(d.nom, 60), cle = cleNom(nom), code = alea(20);
    if (cle.length < 2) return { erreur: 'invalide' };
    if (!await db.prepare('INSERT OR IGNORE INTO acces (id, nom, cle_nom, gere, invitation, invitation_fin, cree) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id').bind(crypto.randomUUID(), nom, cle, d.gere === true ? 1 : 0, await empreinte(db, `invitation ${code}`), t + INVITATION, t).first()) return { erreur: 'existe' };
    await dire('acces', { qui: nom, detail: 'accès créé' });
    return { nom, lien: `${site}/bureau.html#invitation-${code}` };
  },
  /* mot de passe oublié : un nouveau lien, et tous ses appareils sont déconnectés */
  async reinviter({ db, d, t, site, dire, moi }) {
    const code = alea(20);
    if (d.id === moi.acces) return { erreur: 'soi' };
    const x = await db.prepare('UPDATE acces SET invitation = ?, invitation_fin = ?, empreinte = NULL, sel = NULL WHERE id = ? RETURNING *').bind(await empreinte(db, `invitation ${code}`), t + INVITATION, texte(d.id, 40)).first();
    if (!x) return { erreur: 'invalide' };
    await db.prepare('DELETE FROM sessions WHERE acces = ?').bind(x.id).run();
    await dire('acces', { qui: x.nom, detail: 'nouveau lien d’invitation' });
    return { nom: x.nom, lien: `${site}/bureau.html#invitation-${code}` };
  },
  async droits({ db, d, dire, moi }) {
    if (d.id === moi.acces) return { erreur: 'soi' };
    const x = await db.prepare('UPDATE acces SET gere = ? WHERE id = ? RETURNING *').bind(d.gere === true ? 1 : 0, texte(d.id, 40)).first();
    if (!x) return { erreur: 'invalide' };
    await dire('acces', { qui: x.nom, detail: x.gere ? 'peut gérer les accès' : 'ne gère plus les accès' });
  },
  async 'retirer-acces'({ db, d, dire, moi }) {
    if (d.id === moi.acces) return { erreur: 'soi' };
    const x = await db.prepare('DELETE FROM acces WHERE id = ? RETURNING *').bind(texte(d.id, 40)).first();
    if (!x) return { erreur: 'invalide' };
    await db.prepare('DELETE FROM sessions WHERE acces = ?').bind(x.id).run();
    await dire('acces', { qui: x.nom, detail: 'accès retiré' });
  },
  async 'fermer-session'({ db, d, dire, moi }) {
    const x = await db.prepare(`DELETE FROM sessions WHERE id = ?${moi.gere ? '' : ' AND acces = ?'} RETURNING *`).bind(texte(d.id, 40), ...(moi.gere ? [] : [moi.acces])).first();
    if (!x) return { erreur: 'invalide' };
    await dire('acces', { detail: `appareil déconnecté : ${x.appareil}` });
  },
  async 'changer-mdp'({ db, d, dire, moi }) {
    const a = moi.acces !== 'principal' && await db.prepare('SELECT * FROM acces WHERE id = ?').bind(moi.acces).first();
    if (!a || !/^[0-9a-f]{64}$/.test(d.preuve)) return { erreur: 'invalide' };
    if (await essais(db, 'entree-nom', a.id, 15 * MIN) >= 8) return { erreur: 'attendre' };
    if (!await bonMotDePasse(db, a, texte(d.ancien, 64))) { await essai(db, 'entree-nom', a.id); return { erreur: 'refus' }; }
    await poserMotDePasse(db, a.id, d.preuve);
    await db.prepare('DELETE FROM sessions WHERE acces = ? AND id != ?').bind(a.id, moi.id).run();
    await dire('acces', { detail: 'mot de passe changé' });
  },

  /* ----- Protection ----- */
  blocages: async ({ db, t }) => ({ blocages: await lister(db, `SELECT x.*, CASE WHEN x.type = 'ip' THEN (SELECT ip FROM traces WHERE reseau = x.valeur ORDER BY cree DESC LIMIT 1) END AS ip FROM blocages x WHERE expire IS NULL OR expire > ? ORDER BY cree DESC LIMIT 200`, t) }),
  async bloquer({ db, d, moi }) {
    const mail = texte(d.mail, 200).toLowerCase();
    if (mailOk(mail)) return void await bloquer(db, 'mail', mail, 'bloquée à la main', { auteur: moi.nom });
    if (!/^[0-9a-f]{64}$/.test(d.reseau)) return { erreur: 'invalide' };
    await bloquer(db, 'ip', d.reseau, 'bloquée à la main', { duree: 30 * JOUR, auteur: moi.nom });
  },
  async debloquer({ db, d, dire }) {
    const x = await db.prepare('DELETE FROM blocages WHERE type = ? AND valeur = ? RETURNING *').bind(texte(d.type, 5), texte(d.valeur, 210)).first();
    if (!x) return { erreur: 'invalide' };
    if (x.type === 'ip') await db.prepare('DELETE FROM envois WHERE ip = ?').bind(x.valeur).run();
    await dire('deblocage', { qui: x.type === 'mail' ? x.valeur : null, reseau: x.type === 'ip' ? x.valeur : null });
  },

  /* Une copie complète de ce que le bureau contient, sans aucun mot de passe */
  async exporter({ db, t, dire }) {
    const r = { date: new Date(t).toISOString() };
    for (const x of ['demandes', 'devis', 'codes', 'journal', 'contenu', 'medias']) r[x] = await lister(db, `SELECT * FROM ${x}`);
    for (const x of ['demandes', 'journal']) r[x].forEach(y => { delete y.reseau; });
    r.visites = await lister(db, 'SELECT jour, page, COUNT(DISTINCT visiteur) AS visiteurs, COUNT(*) AS vues FROM visites WHERE robot = 0 GROUP BY jour, page ORDER BY jour');
    await dire('export', { detail: 'copie complète téléchargée' });
    return r;
  },
};
