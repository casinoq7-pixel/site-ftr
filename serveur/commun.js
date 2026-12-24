/* Ce que tout le serveur partage : la base, les protections, l'historique, les e-mails.
   Dans Cloudflare : base D1 « DB », stockage KV « FICHIERS », et ces réglages :
   CLE_GESTION (secret, 12 caractères au moins : le code principal du bureau),
   RESEND_KEY (secret), MAIL_DE (« FTR <bonjour@domaine> ») et MAIL_COPIE (où arrivent les demandes), facultatifs. */
export const MIN = 60000, JOUR = 86400000, SESSION = 30 * JOUR, GARDE_IP = 30 * JOUR;
export const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const json = (d, status = 200, plus = {}) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...plus } });
export const lister = async (db, q, ...a) => (await db.prepare(q).bind(...a).all()).results;
export const compter = async (db, q, ...a) => (await db.prepare(`SELECT COUNT(*) AS n FROM ${q}`).bind(...a).first()).n;
export const texte = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
export const ligne = (v, max = 120) => texte(v, max).replace(/\s+/g, ' ');
export const html = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const mailOk = e => typeof e === 'string' && e.length <= 200 && /^[^\s@,;:<>()[\]"\\.]+(\.[^\s@,;:<>()[\]"\\.]+)*@[^\s@,;:<>()[\]"\\.]+(\.[^\s@,;:<>()[\]"\\.]+)+$/.test(e);
export const cleNom = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export const jourParis = (t = Date.now()) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });

export function hasard(max) { const lim = Math.floor(2 ** 32 / max) * max, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % max; }
export const alea = n => Array.from({ length: n }, () => ABC[hasard(ABC.length)]).join('');

/* une valeur piégée ({ "toString": 1 }) ferait planter la première conversion en texte : ces noms-là sont retirés à la lecture */
const sain = (nom, v) => ['toString', 'valueOf', '__proto__'].includes(nom) ? undefined : v;
export async function corps(request) {
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return null;
  try { const d = JSON.parse(await request.text(), sain); return d && typeof d === 'object' && !Array.isArray(d) ? d : null; } catch { return null; }
}

/* Tables créées au premier passage, puis ménage une fois par heure au plus. Tout part en un seul envoi : la base est loin. */
const TABLES = [
  'reglages (nom TEXT PRIMARY KEY, valeur TEXT NOT NULL)',
  'contenu (nom TEXT PRIMARY KEY, valeur TEXT NOT NULL)',
  'envois (cle TEXT NOT NULL, ip TEXT NOT NULL, cree INTEGER NOT NULL)',
  /* une personne qui entre dans le bureau : son mot de passe n'est jamais gardé, seulement son empreinte */
  "acces (id TEXT PRIMARY KEY, nom TEXT NOT NULL, cle_nom TEXT NOT NULL UNIQUE, gere INTEGER NOT NULL, sel TEXT, empreinte TEXT, invitation TEXT, invitation_fin INTEGER, cree INTEGER NOT NULL, vu INTEGER)",
  'sessions (jeton TEXT PRIMARY KEY, id TEXT NOT NULL, acces TEXT NOT NULL, appareil TEXT, lieu TEXT, cree INTEGER NOT NULL, vu INTEGER NOT NULL, expire INTEGER NOT NULL)',
  'demandes (id TEXT PRIMARY KEY, numero TEXT NOT NULL UNIQUE, pour TEXT NOT NULL, projet TEXT NOT NULL, nom TEXT NOT NULL, societe TEXT, email TEXT, tel TEXT, date TEXT, lieu TEXT, plus TEXT NOT NULL, texte TEXT NOT NULL, code TEXT, statut TEXT NOT NULL, note TEXT, reseau TEXT, cree INTEGER NOT NULL)',
  'devis (id TEXT PRIMARY KEY, numero TEXT NOT NULL UNIQUE, demande TEXT, pour TEXT NOT NULL, nom TEXT NOT NULL, societe TEXT, email TEXT, projet TEXT NOT NULL, lignes TEXT NOT NULL, message TEXT, pct INTEGER NOT NULL, code TEXT, acompte INTEGER NOT NULL, statut TEXT NOT NULL, auteur TEXT, cree INTEGER NOT NULL, expire INTEGER NOT NULL, ouvert INTEGER, accepte INTEGER, accepte_nom TEXT, adresse TEXT, siret TEXT, facture TEXT, facture_lien TEXT, paye INTEGER, parrain_regle INTEGER NOT NULL DEFAULT 0)',
  'codes (code TEXT PRIMARY KEY, genre TEXT NOT NULL, pct INTEGER NOT NULL, nom TEXT, actif INTEGER NOT NULL, expire INTEGER, cree INTEGER NOT NULL)',
  'visites (jour TEXT NOT NULL, visiteur TEXT NOT NULL, page TEXT NOT NULL, source TEXT, pays TEXT, appareil TEXT, robot INTEGER NOT NULL, cree INTEGER NOT NULL)',
  /* d'où vient une demande, une connexion ou un refus ; l'adresse IP est effacée après 30 jours */
  'traces (id TEXT PRIMARY KEY, type TEXT NOT NULL, reseau TEXT, ip TEXT, lieu TEXT, appareil TEXT, cree INTEGER NOT NULL)',
  'blocages (type TEXT NOT NULL, valeur TEXT NOT NULL, motif TEXT NOT NULL, cree INTEGER NOT NULL, expire INTEGER, PRIMARY KEY (type, valeur))',
  'journal (id INTEGER PRIMARY KEY, cree INTEGER NOT NULL, type TEXT NOT NULL, auteur TEXT, qui TEXT, detail TEXT, reseau TEXT)',
  'medias (id TEXT PRIMARY KEY, type TEXT NOT NULL, titre TEXT NOT NULL, ratio REAL NOT NULL, largeurs TEXT NOT NULL, morceaux INTEGER NOT NULL DEFAULT 0, taille INTEGER NOT NULL, cree INTEGER NOT NULL)',
];
let menage = 0;
export async function preparer(db) {
  const t = Date.now();
  if (t - menage < 60 * MIN) return;
  const faire = (q, ...a) => db.prepare(q).bind(...a);
  await db.batch([
    ...TABLES.map(x => db.prepare(`CREATE TABLE IF NOT EXISTS ${x}`)),
    ...['visites_jour ON visites (jour, robot)', 'visites_visiteur ON visites (visiteur)', 'journal_cree ON journal (cree)', 'traces_reseau ON traces (reseau)'].map(x => db.prepare(`CREATE INDEX IF NOT EXISTS ${x}`)),
    faire('INSERT OR IGNORE INTO reglages (nom, valeur) VALUES (?, ?)', 'sel', crypto.randomUUID()),
    /* le code annoncé partout sur le site */
    faire("INSERT OR IGNORE INTO codes (code, genre, pct, nom, actif, cree) VALUES ('FTR10', 'promo', 10, 'Le code du site', 1, ?)", t),
    faire('DELETE FROM envois WHERE cree < ?', t - JOUR),
    faire('DELETE FROM sessions WHERE expire < ?', t),
    faire('DELETE FROM blocages WHERE expire IS NOT NULL AND expire < ?', t),
    faire('DELETE FROM traces WHERE cree < ?', t - GARDE_IP),
    faire('UPDATE demandes SET reseau = NULL WHERE reseau IS NOT NULL AND cree < ?', t - GARDE_IP),
    faire('UPDATE journal SET reseau = NULL WHERE reseau IS NOT NULL AND cree < ?', t - GARDE_IP),
    faire('DELETE FROM journal WHERE cree < ?', t - 365 * JOUR),
    faire('DELETE FROM visites WHERE cree < ?', t - 395 * JOUR),
    faire('DELETE FROM demandes WHERE cree < ?', t - 3 * 365 * JOUR),
  ]);
  menage = t;
}

let sel = '';
export async function empreinte(db, x) {
  sel ||= (await db.prepare("SELECT valeur FROM reglages WHERE nom = 'sel'").first()).valeur;
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sel + x));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/* ----- D'où vient une visite ----- */
const ipDe = r => r.headers.get('CF-Connecting-IP') || 'inconnue';
/* en IPv6, une maison ou un téléphone a tout un bloc d'adresses : on regarde le début, pas la fin */
function debutDe(ip) {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [a, b] = ip.split('::'), g = a ? a.split(':') : [], d = b ? b.split(':') : [];
  return (b === undefined ? g : [...g, ...Array(Math.max(0, 8 - g.length - d.length)).fill('0'), ...d]).slice(0, 4).map(x => parseInt(x, 16).toString(16)).join(':');
}
export const reseauDe = (db, request) => empreinte(db, `reseau ${debutDe(ipDe(request))}`);
const trouver = (l, ua) => l.find(([r]) => r.test(ua))?.[1];
export const nomAppareil = ua => [
  trouver([[/iphone/i, 'iPhone'], [/ipad/i, 'iPad'], [/android/i, 'Android'], [/windows/i, 'Windows'], [/macintosh|mac os/i, 'Mac'], [/linux|x11/i, 'Linux']], ua) || 'Appareil inconnu',
  trouver([[/instagram/i, 'Instagram'], [/tiktok|bytedance|musical_ly/i, 'TikTok'], [/snapchat/i, 'Snapchat'], [/fban|fbav/i, 'Facebook'], [/edg/i, 'Edge'], [/opr\//i, 'Opera'], [/samsungbrowser/i, 'Samsung'], [/firefox|fxios/i, 'Firefox'], [/chrome|crios/i, 'Chrome'], [/safari/i, 'Safari']], ua)].filter(Boolean).join(', ');
export const lieuDe = r => [texte(r.cf?.city, 60), texte(r.headers.get('CF-IPCountry') || '', 2)].filter(Boolean).join(', ') || null;
export async function tracer(db, request, type) {
  const reseau = await reseauDe(db, request);
  try { await db.prepare('INSERT INTO traces (id, type, reseau, ip, lieu, appareil, cree) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(crypto.randomUUID(), type, reseau, ipDe(request), lieuDe(request), nomAppareil(request.headers.get('User-Agent') || ''), Date.now()).run(); } catch (e) { console.error(e); }
  return reseau;
}

/* ----- Limites et blocages ----- */
export const essais = (db, cle, reseau, depuis = JOUR) => compter(db, 'envois WHERE cle = ? AND ip = ? AND cree > ?', cle, reseau, Date.now() - depuis);
export const essai = (db, cle, reseau) => db.prepare('INSERT INTO envois (cle, ip, cree) VALUES (?, ?, ?)').bind(cle, reseau, Date.now()).run();
export async function bloquer(db, type, valeur, motif, { duree = null, auteur = null } = {}) {
  await db.prepare('INSERT OR REPLACE INTO blocages (type, valeur, motif, cree, expire) VALUES (?, ?, ?, ?, ?)').bind(type, valeur, motif, Date.now(), duree ? Date.now() + duree : null).run();
  await noter(db, 'blocage', { auteur, qui: type === 'mail' ? valeur : null, detail: motif, reseau: type === 'ip' ? valeur : null });
}
export const estBloque = async (db, reseau, mail = '') => await compter(db, "blocages WHERE ((type = 'ip' AND valeur = ?) OR (type = 'mail' AND valeur = ?)) AND (expire IS NULL OR expire > ?)", reseau, mail, Date.now()) > 0;

/* L'historique du bureau. Une ligne qui ne s'écrit pas ne doit jamais bloquer un client. */
export async function noter(db, type, { auteur = null, qui = null, detail = null, reseau = null } = {}) {
  try { await db.prepare('INSERT INTO journal (cree, type, auteur, qui, detail, reseau) VALUES (?, ?, ?, ?, ?, ?)').bind(Date.now(), type, auteur, qui, detail, reseau).run(); } catch (e) { console.error(e); }
}

/* ----- E-mails (Resend), facultatifs : sans eux, tout arrive quand même dans le bureau ----- */
export const mailsPrets = env => !!(env.RESEND_KEY && env.MAIL_DE);
export async function envoyer(env, mail) {
  if (!mailsPrets(env)) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: env.MAIL_DE, reply_to: env.MAIL_COPIE || undefined, ...mail }) });
    if (!r.ok) throw new Error(`refusé (${r.status})`);
    return true;
  } catch (e) { await noter(env.DB, 'mail-echec', { qui: mail.to[0], detail: `${mail.subject} : ${e.message}` }); return false; }
}
export const lettre = (titre, lignes, bouton) => `<div style="background:#f1f1ef;padding:36px 18px;font-family:Helvetica,Arial,sans-serif;color:#000"><div style="max-width:520px;margin:auto;background:#fff;padding:34px 30px;border-top:10px solid #fbe563"><p style="margin:0 0 26px;font-weight:bold;font-size:20px;letter-spacing:-.5px">FTR</p><h1 style="margin:0 0 18px;font-size:26px;line-height:1.15">${html(titre)}</h1>${lignes.map(l => `<p style="margin:0 0 12px;font-size:16px;line-height:1.5">${html(l)}</p>`).join('')}${bouton ? `<p style="margin:26px 0 0"><a href="${html(bouton[1])}" style="display:inline-block;padding:15px 24px;background:#000;color:#fbe563;font-weight:bold;text-decoration:none">${html(bouton[0])}</a></p>` : ''}</div></div>`;

/* ----- La session du bureau : un cookie que le code de la page ne peut pas lire ----- */
const COOKIE = 'ftr_bureau';
export const cookie = (request, jeton, duree = SESSION) => `${COOKIE}=${jeton}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.round(duree / 1000)}${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;
export async function sessionDe(db, request) {
  const jeton = (request.headers.get('Cookie') || '').match(new RegExp(`(?:^|; )${COOKIE}=([\\w-]{40,80})`))?.[1];
  if (!jeton) return null;
  const s = await db.prepare("SELECT s.*, a.nom, a.gere FROM sessions s LEFT JOIN acces a ON a.id = s.acces WHERE s.jeton = ? AND s.expire > ? AND (s.acces = 'principal' OR a.id IS NOT NULL)").bind(await empreinte(db, jeton), Date.now()).first();
  return s && { ...s, nom: s.acces === 'principal' ? 'Code principal' : s.nom, gere: s.acces === 'principal' || !!s.gere };
}
/* le code principal, sans les espaces qu'un téléphone ajoute parfois à la fin ; vide s'il est trop court */
export const codePrincipal = env => { const c = (env.CLE_GESTION || '').trim(); return c.length >= 12 ? c : ''; };
