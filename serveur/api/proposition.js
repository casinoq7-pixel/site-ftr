/* La page du devis, côté client. L'adresse secrète suffit pour l'ouvrir : pas de compte. voir : le devis ; accepter : coordonnées et accord. */
import { json, corps, texte, ligne, reseauDe, estBloque, essais, essai, noter, tracer, envoyer, lettre, sessionDe } from '../commun.js';
import { montants, etat, lien, euros } from '../devis.js';
import { contenuDuSite } from '../page.js';
import { gabarit } from '../../src/langue.mjs';
const vue = async (env, d) => { const i = (await contenuDuSite(env)).infos; return { numero: d.numero, statut: etat(d), pour: d.pour, projet: d.projet, nom: d.nom, societe: d.societe, message: d.message, cree: d.cree, expire: d.expire, accepte: d.accepte, accepte_nom: d.accepte_nom, adresse: d.adresse, siret: d.siret, pct: d.pct, code: d.code, acompte: d.acompte, facture: d.facture, facture_lien: d.facture_lien, ...montants(d), emetteur: { raison: i.raison, statut: i.statut, adresse: i.adresse, siret: i.siret, tva: i.tva, mail: i.mail, tel: i.tel, conditions: i.conditions } }; };
export async function POST({ request, env, db, url }) {
  const b = await corps(request), id = texte(b?.id, 40), t = Date.now(), reseau = await reseauDe(db, request);
  if (!b) return json({ erreur: 'invalide' }, 400);
  if (await estBloque(db, reseau)) return json({ erreur: 'bloque' }, 403);
  if (await essais(db, 'devis', reseau) >= 20) return json({ erreur: 'trop' }, 429);
  const d = id && await db.prepare("SELECT * FROM devis WHERE id = ? AND statut != 'annulé'").bind(id).first();
  if (!d) { await essai(db, 'devis', reseau); return json({ erreur: 'absent' }, 404); }
  if (b.action === 'voir') {
    /* une ligne par heure au plus, et rien quand on regarde depuis le bureau */
    if (!await sessionDe(db, request) && !(d.ouvert > t - 3600000)) { await db.prepare('UPDATE devis SET ouvert = ? WHERE id = ?').bind(t, id).run(); await noter(db, 'devis-ouvert', { qui: d.nom, detail: d.numero, reseau: await tracer(db, request, 'devis') }); }
    return json(await vue(env, d));
  }
  if (b.action !== 'accepter') return json({ erreur: 'invalide' }, 400);
  if (etat(d) !== 'envoyé') return json({ erreur: 'ferme-devis' }, 409);
  const nom = ligne(b.nom), adresse = texte(b.adresse, 300), siret = ligne(b.siret, 20);
  if (!nom || adresse.length < 8) return json({ erreur: 'coordonnees' }, 400);
  if (b.accord !== true) return json({ erreur: 'accord' }, 400);
  if (b.net !== montants(d).net) return json({ erreur: 'change' }, 409);
  const x = await db.prepare("UPDATE devis SET statut = 'accepté', accepte = ?, accepte_nom = ?, adresse = ?, siret = ? WHERE id = ? AND statut = 'envoyé' RETURNING *").bind(t, nom, adresse, siret || null, id).first();
  if (!x) return json({ erreur: 'ferme-devis' }, 409);
  if (x.demande) await db.prepare("UPDATE demandes SET statut = 'gagnée' WHERE id = ?").bind(x.demande).run();
  const m = montants(x);
  await noter(db, 'devis-accepte', { qui: x.nom, detail: `${x.numero}, ${euros(m.net)}`, reseau: await tracer(db, request, 'devis') });
  const l = [`Projet : ${x.projet}`, ...m.lignes.map(y => `${y.q} × ${y.t} : ${euros(y.q * y.p)}`), m.remise && `Remise : −${euros(m.remise)}`, `Total : ${euros(m.net)}`, x.acompte && `Acompte : ${euros(m.verser)}`].filter(Boolean);
  if (env.MAIL_COPIE) await envoyer(env, { to: [env.MAIL_COPIE], ...(x.email && { reply_to: x.email }), subject: `Devis accepté : ${x.numero}, ${x.nom}, ${euros(m.net)}`, text: l.join('\n'), html: lettre(`${x.nom} a accepté le devis ${x.numero}`, l, ['Ouvrir le bureau', `${url.origin}/bureau.html#devis`]) });
  if (x.email) {
    x.langue = b.langue === 'en' ? 'en' : 'fr'; const dit = (s, o) => gabarit(x.langue, s, o), prix = c => euros(c, x.langue);
    const c = [dit('Projet : {x}', { x: x.projet }), ...m.lignes.map(y => `${y.q} × ${y.t}${x.langue === 'en' ? ':' : ' :'} ${prix(y.q * y.p)}`), m.remise && dit('Remise : −{x}', { x: prix(m.remise) }), dit('Total : {x}', { x: prix(m.net) }), x.acompte && dit('Acompte : {x}', { x: prix(m.verser) })].filter(Boolean);
    await envoyer(env, { to: [x.email], subject: dit('Devis {n} accepté, merci (FTR)', { n: x.numero }), text: c.join('\n'), html: lettre(dit('Devis accepté, merci'), c, [dit('Revoir le devis'), lien(url.origin, x)]) });
  }
  return json(await vue(env, x));
}
