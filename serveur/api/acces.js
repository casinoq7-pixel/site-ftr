/* Entrer dans le bureau. Deux façons : le code principal (CLE_GESTION), ou un accès personnel créé dans le bureau, avec un mot de passe choisi par la personne.
   Le mot de passe est transformé dans le navigateur (600 000 tours) avant de partir, puis une seconde fois ici : personne ne peut le relire. */
import { json, corps, texte, ligne, cleNom, compter, empreinte, essais, essai, tracer, noter, cookie, sessionDe, codePrincipal, nomAppareil, lieuDe, reseauDe, SESSION, MIN } from '../commun.js';
const ERREURS = 10, PREUVE = /^[0-9a-f]{64}$/;
const melanger = (db, sel, preuve) => empreinte(db, `mdp ${sel} ${preuve}`);
export async function poserMotDePasse(db, id, preuve) {
  const sel = crypto.randomUUID();
  await db.prepare('UPDATE acces SET sel = ?, empreinte = ?, invitation = NULL, invitation_fin = NULL WHERE id = ?').bind(sel, await melanger(db, sel, preuve), id).run();
}
export const bonMotDePasse = async (db, a, preuve) => !!a?.empreinte && PREUVE.test(preuve) && a.empreinte === await melanger(db, a.sel, preuve);
const invite = async (db, code) => /^[A-Z2-9]{20}$/.test(code) ? db.prepare('SELECT * FROM acces WHERE invitation = ? AND invitation_fin > ?').bind(await empreinte(db, `invitation ${code}`), Date.now()).first() : null;

async function ouvrir(db, request, acces, nom) {
  const jeton = crypto.randomUUID() + crypto.randomUUID(), t = Date.now();
  await db.prepare('INSERT INTO sessions (jeton, id, acces, appareil, lieu, cree, vu, expire) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(await empreinte(db, jeton), crypto.randomUUID(), acces, nomAppareil(request.headers.get('User-Agent') || ''), lieuDe(request), t, t, t + SESSION).run();
  if (acces !== 'principal') await db.prepare('UPDATE acces SET vu = ? WHERE id = ?').bind(t, acces).run();
  await noter(db, 'entree', { auteur: nom, detail: nomAppareil(request.headers.get('User-Agent') || ''), reseau: await tracer(db, request, 'entree') });
  return json({ ok: true }, 200, { 'Set-Cookie': cookie(request, jeton) });
}

export async function GET({ request, env, db }) {
  const s = await sessionDe(db, request);
  return json({ etat: codePrincipal(env) ? 'ok' : env.CLE_GESTION ? 'court' : 'absent', personnes: await compter(db, 'acces WHERE empreinte IS NOT NULL') > 0, moi: s && { nom: s.nom, gere: s.gere, principal: s.acces === 'principal' } });
}
export async function POST({ request, env, db }) {
  const d = await corps(request);
  if (!d) return json({ erreur: 'invalide' }, 400);
  if (d.action === 'sortir') {
    const s = await sessionDe(db, request);
    if (s) { await db.prepare('DELETE FROM sessions WHERE id = ?').bind(s.id).run(); await noter(db, 'sortie', { auteur: s.nom }); }
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(request, '', 0) });
  }
  const reseau = await reseauDe(db, request);
  if (await essais(db, 'entree', reseau) >= ERREURS) return json({ erreur: 'trop' }, 429);
  const refuser = async (detail, erreur = 'refus') => { await essai(db, 'entree', reseau); await noter(db, 'entree-refus', { detail, reseau: await tracer(db, request, 'entree-refus') }); return json({ erreur }, 403); };
  if (d.action === 'principal') {
    const c = codePrincipal(env);
    if (!c) return json({ erreur: env.CLE_GESTION ? 'court' : 'absent' }, 503);
    return await empreinte(db, texte(d.code, 300)) === await empreinte(db, c) ? ouvrir(db, request, 'principal', 'Code principal') : refuser('code principal faux');
  }
  if (d.action === 'entrer') {
    const nom = cleNom(ligne(d.nom, 60)), a = nom && await db.prepare('SELECT * FROM acces WHERE cle_nom = ?').bind(nom).first();
    if (a && await essais(db, 'entree-nom', a.id, 15 * MIN) >= 8) return json({ erreur: 'attendre' }, 429);
    if (await bonMotDePasse(db, a, texte(d.preuve, 64))) return ouvrir(db, request, a.id, a.nom);
    if (a) await essai(db, 'entree-nom', a.id);
    return refuser(a ? `mot de passe faux pour ${a.nom}` : 'nom inconnu');
  }
  if (d.action === 'invitation' || d.action === 'activer') {
    const a = await invite(db, texte(d.code, 20));
    if (!a) return refuser('lien d’invitation faux ou périmé', 'invitation');
    if (d.action === 'invitation') return json({ nom: a.nom });
    if (!PREUVE.test(texte(d.preuve, 64))) return json({ erreur: 'invalide' }, 400);
    await poserMotDePasse(db, a.id, d.preuve);
    await db.prepare('DELETE FROM sessions WHERE acces = ?').bind(a.id).run();
    await noter(db, 'acces', { auteur: a.nom, detail: 'mot de passe choisi' });
    return ouvrir(db, request, a.id, a.nom);
  }
  return json({ erreur: 'invalide' }, 400);
}
