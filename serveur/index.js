/* L'entrée du site sur Cloudflare : /api, /media et les pages passent ici ; images, films et styles sont servis directement depuis docs/ */
import * as acces from './api/acces.js';
import * as bureau from './api/bureau.js';
import * as code from './api/code.js';
import * as demande from './api/demande.js';
import * as fichier from './api/fichier.js';
import * as proposition from './api/proposition.js';
import * as visite from './api/visite.js';
import { json, preparer } from './commun.js';
import { contenuDuSite, habiller } from './page.js';
import { media } from './media.js';
import { FR } from '../src/langue.mjs';
import { ADRESSE } from '../src/config.mjs';

const SITE = new URL(ADRESSE).hostname;

const API = new Map(Object.entries({ acces, bureau, code, demande, fichier, proposition, visite }));
const PRIVEES = new Set(['bureau', 'proposition', 'en-proposal']);
const PAGE = { index: 'accueil', mariages: 'f', entreprises: 't', clips: 'r' };
const SURETE = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Strict-Transport-Security': 'max-age=31536000' };

async function servirPage(request, env, url) {
  const chemin = url.pathname === '/' ? '/index.html' : url.pathname, r = await env.ASSETS.fetch(new URL(chemin, url));
  if (r.status !== 200) return r;
  const nom = chemin.slice(1).replace(/\.\w+$/, ''), tetes = new Headers({ 'Content-Type': r.headers.get('Content-Type') || 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', ...SURETE });
  if (PRIVEES.has(nom)) { tetes.set('Cache-Control', 'no-store'); tetes.set('X-Robots-Tag', 'noindex, nofollow'); tetes.set('Referrer-Policy', 'no-referrer'); }
  if (nom === 'bureau') { tetes.set('Content-Security-Policy', "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'; form-action 'self'"); return new Response(r.body, { headers: tetes }); }
  const p = await r.text();
  try { return new Response(habiller(p, await contenuDuSite(env), { page: PAGE[FR[nom] || nom] || FR[nom] || nom, langue: FR[nom] ? 'en' : 'fr' }), { headers: tetes }); }
  catch (e) { console.error(e.stack || e); return new Response(p, { headers: tetes }); }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), [, dossier, nom, reste] = url.pathname.split('/');
    /* une seule adresse, toujours sécurisée */
    if (url.hostname === `www.${SITE}` || (url.hostname === SITE && url.protocol === 'http:')) return Response.redirect(`https://${SITE}${url.pathname}${url.search}`, 301);
    try {
      if (dossier === 'media' && reste === undefined) return ['GET', 'HEAD'].includes(request.method) ? await media(request, env, nom || '') : json({}, 405);
      if (dossier === 'api') {
        const f = reste === undefined && API.get(nom)?.[request.method === 'POST' ? 'POST' : request.method === 'GET' ? 'GET' : ''];
        if (!f) return json({}, API.has(nom) ? 405 : 404);
        if (!env.DB) return json({ erreur: 'ferme' }, 503);
        /* une autre page web ne peut pas parler au serveur à la place du visiteur */
        const o = request.headers.get('Origin');
        if (request.method === 'POST' && o && o !== url.origin) return json({ erreur: 'refus' }, 403);
        await preparer(env.DB);
        return await f({ request, env, db: env.DB, url });
      }
      if (dossier === 'en' && nom === undefined) return Response.redirect(new URL('/en.html' + url.search, url), 301);
      return await servirPage(request, env, url);
    } catch (e) { console.error(e.stack || e); return json({ erreur: 'panne' }, 500); }
  },
};
