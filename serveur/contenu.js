/* Ce que le bureau peut changer sur le site : coordonnées, logos, projets, textes, photos, dates prises, avis. */
import { lister, texte, ligne, mailOk } from './commun.js';

export const STOCK = 1000; // Mo offerts par Cloudflare (Workers KV, formule gratuite)
export const MORCEAU = 8 * 1024 * 1024;
const objet = v => v && typeof v === 'object' && !Array.isArray(v), ID = /^[a-z0-9]{12}$/, IMAGE = /^[a-z0-9-]{1,40}$/;
const url = v => { const u = texte(v, 400); return /^https:\/\/[^\s"'<>\\]+$/.test(u) ? u : ''; };
const liste = (v, max, f) => Array.isArray(v) && v.length <= max ? v.map(f) : null;
export const INFOS = ['mail', 'tel', 'whatsapp', 'insta', 'marchisio', 'raison', 'statut', 'adresse', 'siret', 'tva', 'directeur', 'conditions'];
/* Chaque réglage est relu et remis au propre avant d'être gardé ; null = refusé */
export const REGLAGES = {
  infos(v) {
    if (!objet(v)) return null;
    const r = Object.fromEntries(INFOS.map(k => [k, k === 'conditions' ? texte(v[k], 8000) : k === 'marchisio' ? url(v[k]) : ligne(v[k], 200)]).filter(([, x]) => x));
    if (r.mail && !mailOk(r.mail)) return null;
    if (r.insta && !/^[\w.]{1,30}$/.test(r.insta = r.insta.replace(/^@|^https:\/\/(www\.)?instagram\.com\/|\/.*$/g, ''))) return null;
    if (texte(v.marchisio, 400) && !r.marchisio) return null;
    if ((r.tel && !/^\+?[\d .()-]{8,20}$/.test(r.tel)) || (r.whatsapp && !/^\+?[\d .()-]{8,20}$/.test(r.whatsapp))) return null;
    return r;
  },
  logos: v => { const l = liste(v, 60, x => ({ id: texte(x?.id, 40), nom: ligne(x?.nom, 80), cache: x?.cache === true })); return l && l.every(x => x.nom && IMAGE.test(x.id)) ? l : null; },
  projets: v => {
    const l = liste(v, 200, x => ({ id: texte(x?.id, 12), u: texte(x?.u, 1), titre: ligne(x?.titre, 80), phrase: ligne(x?.phrase, 200), photo: texte(x?.photo, 12), film: texte(x?.film, 12), lien: url(x?.lien), cache: x?.cache === true }));
    return l && l.every(x => ID.test(x.id) && ['f', 't', 'r'].includes(x.u) && x.titre && ID.test(x.photo) && (!x.film || ID.test(x.film))) ? l : null;
  },
  /* phrase d'origine → nouvelle phrase */
  textes: v => objet(v) && Object.keys(v).length <= 600 ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, texte(x, 2000)]).filter(([k, x]) => k.length <= 2000 && x)) : null,
  remplace: v => objet(v) && Object.entries(v).length <= 300 && Object.entries(v).every(([a, b]) => IMAGE.test(a) && ID.test(b)) ? v : null,
  /* publication Instagram → film complet déposé ici */
  films: v => objet(v) && Object.entries(v).length <= 100 && Object.entries(v).every(([a, b]) => /^[\w-]{5,20}$/.test(a) && ID.test(b)) ? v : null,
  prises: v => Array.isArray(v) && v.length <= 1200 && v.every(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) ? [...new Set(v)].sort() : null,
  avis: v => { const l = liste(v, 60, x => ({ texte: texte(x?.texte, 800), nom: ligne(x?.nom, 80), role: ligne(x?.role, 80), u: ['f', 't', 'r'].includes(x?.u) ? x.u : '' })); return l && l.every(x => x.texte && x.nom) ? l : null; },
};
export const VIDE = () => ({ infos: {}, logos: null, projets: [], textes: {}, remplace: {}, films: {}, prises: null, avis: [], medias: {} });
export async function lireContenu(db) {
  const c = VIDE();
  for (const { nom, valeur } of await lister(db, 'SELECT nom, valeur FROM contenu')) if (Object.hasOwn(REGLAGES, nom)) c[nom] = JSON.parse(valeur);
  for (const { id, largeurs, ...m } of await lister(db, 'SELECT * FROM medias')) c.medias[id] = { ...m, largeurs: JSON.parse(largeurs) };
  return c;
}
/* Tous les fichiers d'un média : une image en plusieurs tailles, ou un film en morceaux et son affiche */
export const fichiers = (id, m) => [...m.largeurs.map(w => `${id}-${w}.${m.type === 'logo' ? 'png' : 'jpg'}`), ...(m.type === 'film' ? [`${id}.mp4`, ...Array.from({ length: m.morceaux }, (_, i) => `${id}.v${i}`)] : [])];
