/* Le bureau envoie ici les images (déjà préparées en plusieurs tailles) et les films, morceau par morceau. */
import { json, sessionDe } from '../commun.js';
import { MORCEAU } from '../contenu.js';
export async function POST({ request, env, db, url }) {
  if (!env.FICHIERS) return json({ erreur: 'stock' }, 503);
  if (!await sessionDe(db, request)) return json({ erreur: 'session' }, 401);
  const nom = url.searchParams.get('nom') || '', film = /^[a-z0-9]{12}\.v\d{1,3}$/.test(nom), type = nom.match(/^[a-z0-9]{12}-\d{2,4}\.(jpg|png)$/)?.[1], max = film ? MORCEAU : 24e6;
  if (!film && !type) return json({ erreur: 'invalide' }, 400);
  if (+request.headers.get('Content-Length') > max) return json({ erreur: 'lourd' }, 413);
  const b = await request.arrayBuffer(), o = new Uint8Array(b, 0, Math.min(4, b.byteLength));
  if (!b.byteLength || b.byteLength > max) return json({ erreur: 'lourd' }, 413);
  if (type === 'jpg' && !(o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff)) return json({ erreur: 'invalide' }, 400);
  if (type === 'png' && !(o[0] === 0x89 && o[1] === 0x50 && o[2] === 0x4e && o[3] === 0x47)) return json({ erreur: 'invalide' }, 400);
  await env.FICHIERS.put(nom, b);
  return json({ ok: true });
}
