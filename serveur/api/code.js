/* Codes promo et parrainage : vérifier un code, ou créer le sien. */
import { json, corps, texte, ligne, reseauDe, estBloque, essais, essai, noter, tracer, compter } from '../commun.js';
import { REMISE } from '../../src/config.mjs';
export const propre = c => texte(c, 40).toUpperCase().replace(/\s+/g, '-');
export const FORME = /^AMI-[A-Z]{2,}(-[A-Z]+)*(-\d{1,3})?$/;
/* { code, pct, sur } : sur = false quand le code a la bonne forme mais n'est pas dans la liste ; null = inconnu */
export async function lireCode(db, brut) {
  const c = propre(brut);
  if (!c) return null;
  const x = await db.prepare("SELECT * FROM codes WHERE REPLACE(code, '-', '') = ?").bind(c.replace(/[^A-Z0-9]/g, '')).first();
  if (x) return x.actif && !(x.expire && x.expire < Date.now()) ? { code: x.code, pct: x.pct, genre: x.genre, sur: true } : { code: x.code, fini: true };
  return FORME.test(c) ? { code: c, pct: REMISE, genre: 'ami', sur: false } : null;
}
export async function POST({ request, db }) {
  const d = await corps(request), reseau = await reseauDe(db, request);
  if (!d) return json({ erreur: 'invalide' }, 400);
  if (await estBloque(db, reseau)) return json({ erreur: 'bloque' }, 403);
  if (d.action === 'verifier') {
    if (await essais(db, 'code', reseau) >= 40) return json({ erreur: 'trop' }, 429);
    const r = await lireCode(db, d.code);
    if (r && !r.fini) return json(r);
    await essai(db, 'code', reseau);
    return json({ erreur: r ? 'fini' : 'inconnu' });
  }
  if (d.action === 'creer') {
    const nom = ligne(d.nom, 60), base = nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28).replace(/-$/, '');
    if (base.length < 2) return json({ erreur: 'invalide' }, 400);
    if (await essais(db, 'creer-code', reseau) >= 5) return json({ erreur: 'trop' }, 429);
    await essai(db, 'creer-code', reseau);
    /* deux « Léa » : la seconde reçoit AMI-LEA-2 */
    let n = await compter(db, 'codes WHERE code = ? OR code GLOB ?', `AMI-${base}`, `AMI-${base}-[0-9]*`), code = '';
    for (let i = 0; i < 5; i++, n++) { code = `AMI-${base}${n ? `-${n + 1}` : ''}`; if (await db.prepare("INSERT OR IGNORE INTO codes (code, genre, pct, nom, actif, cree) VALUES (?, 'ami', ?, ?, 1, ?) RETURNING code").bind(code, REMISE, nom, Date.now()).first()) break; code = ''; }
    if (!code) return json({ erreur: 'panne' }, 500);
    await noter(db, 'parrain', { qui: nom, detail: code, reseau: await tracer(db, request, 'parrain') });
    return json({ code });
  }
  return json({ erreur: 'invalide' }, 400);
}
