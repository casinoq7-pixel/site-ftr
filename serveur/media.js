/* Sert les photos, logos et films ajoutés depuis le bureau. Un film est rangé en morceaux : on envoie juste la partie demandée,
   ce que Safari exige pour lire une vidéo et ce qui permet d'avancer dedans sans tout charger. */
import { MORCEAU } from './contenu.js';
const TETES = { 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' }, GARDE = { cacheTtl: 86400 };
export async function media(request, env, nom) {
  const non = () => new Response('Introuvable', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  if (!env.FICHIERS || !/^[a-z0-9]{12}(-\d{2,4}\.(jpg|png)|\.mp4)$/.test(nom)) return non();
  if (!nom.endsWith('.mp4')) {
    const b = await env.FICHIERS.get(nom, { type: 'arrayBuffer', ...GARDE });
    return b ? new Response(b, { headers: { ...TETES, 'Content-Type': nom.endsWith('png') ? 'image/png' : 'image/jpeg' } }) : non();
  }
  const f = await env.FICHIERS.get(nom, { type: 'json', ...GARDE });
  if (!f) return non();
  const r = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  let de = 0, a = f.taille - 1;
  if (r && (r[1] || r[2])) {
    if (r[1]) { de = +r[1]; if (r[2]) a = Math.min(a, +r[2]); } else de = Math.max(0, f.taille - +r[2]);
    if (de > a) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${f.taille}` } });
  }
  let ici = de;
  const flux = new ReadableStream({
    async pull(c) {
      if (ici > a) return c.close();
      const n = Math.floor(ici / MORCEAU), b = await env.FICHIERS.get(nom.replace('.mp4', `.v${n}`), { type: 'arrayBuffer', ...GARDE });
      if (!b) return c.error(new Error('morceau manquant'));
      const debut = n * MORCEAU, fin = Math.min(a, debut + b.byteLength - 1);
      if (ici > fin) return c.error(new Error('morceau trop court'));
      c.enqueue(new Uint8Array(b, ici - debut, fin - ici + 1)); ici = fin + 1;
    },
  }, { highWaterMark: 0 });
  return new Response(flux, { status: r ? 206 : 200, headers: { ...TETES, 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': String(a - de + 1), ...(r && { 'Content-Range': `bytes ${de}-${a}/${f.taille}` }) } });
}
