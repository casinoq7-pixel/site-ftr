/* Mesure des visites : ni cookie, ni adresse IP gardée. L'empreinte du visiteur change chaque jour, on ne suit personne. */
import { json, corps, empreinte, compter, texte, reseauDe, bloquer, tracer, estBloque, jourParis, sessionDe, JOUR } from '../commun.js';
const ROBOTS = /bot|crawl|spider|slurp|preview|headless|python|curl|wget|scrap|monitor|lighthouse|facebookexternalhit|gpt|claude|perplexity|bytes/i, RAFALE = 400;
export async function POST({ request, db }) {
  const d = await corps(request), page = texte(d?.page, 24);
  if (!/^[a-z-]+$/.test(page)) return json({}, 400);
  if (await sessionDe(db, request)) return json({ ok: true }); // les visites de ceux qui tiennent le bureau ne comptent pas
  const reseau = await reseauDe(db, request);
  if (await estBloque(db, reseau)) return json({}, 403);
  const t = Date.now(), ua = request.headers.get('User-Agent') || '', jour = jourParis(t), visiteur = (await empreinte(db, `${jour} ${reseau} ${ua}`)).slice(0, 20);
  if (await compter(db, 'visites WHERE visiteur = ?', visiteur) >= RAFALE) { await tracer(db, request, 'blocage'); await bloquer(db, 'ip', reseau, `plus de ${RAFALE} pages en un jour`, { duree: JOUR }); return json({}, 429); }
  const source = texte(d.source, 80).toLowerCase().replace(/^www\./, '');
  await db.prepare('INSERT INTO visites (jour, visiteur, page, source, pays, appareil, robot, cree) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(jour, visiteur, page, /^[a-z0-9.-]+$/.test(source) ? source : null, texte(request.headers.get('CF-IPCountry') || '', 2) || null, /mobi|iphone|android/i.test(ua) ? 'téléphone' : /ipad|tablet/i.test(ua) ? 'tablette' : 'ordinateur', !ua || ROBOTS.test(ua) ? 1 : 0, t).run();
  return json({ ok: true });
}
