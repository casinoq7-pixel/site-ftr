/* Demande de devis : gardée dans le bureau, envoyée par e-mail quand c'est branché. Aucun compte demandé. */
import { JOUR, json, corps, compter, texte, ligne, mailOk, reseauDe, bloquer, tracer, estBloque, essais, essai, envoyer, lettre, noter, alea } from '../commun.js';
import { TYPES } from '../../src/config.mjs';
import { lireCode } from './code.js';
import { contenuDuSite } from '../page.js';
import { gabarit, phrase } from '../../src/langue.mjs';
const PAR_JOUR = 5;
export async function POST({ request, env, db, url }) {
  const d = await corps(request), t = Date.now();
  if (!d) return json({ erreur: 'invalide' }, 400);
  const reseau = await reseauDe(db, request);
  /* champ invisible : une personne ne peut pas le remplir, un robot le fait */
  if (d.site) { await tracer(db, request, 'blocage'); await bloquer(db, 'ip', reseau, 'robot dans le formulaire', { duree: 2 * 3600000 }); return json({ numero: 'FTR-00000' }); }
  const pour = Object.hasOwn(TYPES, d.pour) ? d.pour : '', projet = pour && TYPES[pour].find(([v]) => v === d.type)?.[1];
  const nom = ligne(d.nom), email = texte(d.mail, 201).toLowerCase(), tel = ligne(d.tel, 30), message = texte(d.texte, 6000), societe = pour === 'entreprise' ? ligne(d.societe) : '', date = /^\d{4}-\d{2}-\d{2}$/.test(d.date) ? d.date : '';
  if (!projet || !nom || !message || (!email && tel.replace(/\D/g, '').length < 8) || (email && !mailOk(email))) return json({ erreur: 'invalide' }, 400);
  if (await estBloque(db, reseau, email)) return json({ erreur: 'bloque' }, 403);
  if (await essais(db, 'demande', reseau) >= PAR_JOUR || (email && await compter(db, 'demandes WHERE email = ? AND cree > ?', email, t - JOUR) >= PAR_JOUR)) return json({ erreur: 'trop' }, 429);
  /* le même message deux fois en dix minutes : un double envoi, pas une seconde demande */
  const deja = await db.prepare('SELECT numero FROM demandes WHERE nom = ? AND texte = ? AND cree > ?').bind(nom, message, t - 600000).first();
  if (deja) return json({ numero: deja.numero });
  const choix = v => Array.isArray(v) ? v.slice(0, 6).map(x => ligne(x, 40)).filter(Boolean).join(', ') : '';
  const plus = [['Invités', d.type === 'mariage' && ligne(d.invites, 40)], ['Moments', d.type === 'mariage' && choix(d.moments)], ['Diffusion', pour === 'entreprise' && choix(d.diffusion)], ['Besoin', choix(d.besoin)], ['Budget', ligne(d.budget)], ['Fonction', pour === 'entreprise' && ligne(d.fonction)], ['Langue', d.langue === 'en' && 'Anglais']].filter(([, v]) => v);
  const c = d.code ? await lireCode(db, d.code) : null, code = c && !c.fini ? c.code : null, lieu = ligne(d.lieu), numero = `FTR-${alea(5)}`;
  await essai(db, 'demande', reseau);
  await db.prepare("INSERT INTO demandes (id, numero, pour, projet, nom, societe, email, tel, date, lieu, plus, texte, code, statut, reseau, cree) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'nouvelle', ?, ?)")
    .bind(crypto.randomUUID(), numero, pour, projet, nom, societe || null, email || null, tel || null, date || null, lieu || null, JSON.stringify(plus), message, code, reseau, t).run();
  await tracer(db, request, 'demande');
  await noter(db, 'demande', { qui: nom, detail: `${projet}, ${numero}`, reseau });
  const lignes = [`Projet : ${projet}`, date && `Date : ${new Date(date + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`, lieu && `Lieu : ${lieu}`, ...plus.map(([k, v]) => `${k} : ${v}`), message, code && `Code : ${code}`].filter(Boolean);
  /* le client reçoit sa copie dans la langue de la page qu'il a remplie */
  const l = d.langue === 'en' ? 'en' : 'fr', dit = (s, o) => gabarit(l, s, o), mot = v => l === 'en' ? v.split(', ').map(x => phrase(x) || x).join(', ') : v;
  const copie = l === 'fr' ? lignes : [dit('Projet : {x}', { x: mot(projet) }), date && dit('Date : {x}', { x: new Date(date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }), lieu && dit('Lieu : {x}', { x: lieu }), ...plus.filter(([k]) => k !== 'Langue').map(([k, v]) => dit(`${k} : {x}`, { x: ['Moments', 'Diffusion', 'Besoin'].includes(k) ? mot(v) : v })), message, code && dit('Code : {x}', { x: code })].filter(Boolean);
  if (env.MAIL_COPIE) await envoyer(env, { to: [env.MAIL_COPIE], ...(email && { reply_to: email }), subject: `Nouvelle demande : ${projet}, ${societe || nom}`, text: [nom, societe, email, tel, '', ...lignes].join('\n'), html: lettre(`${projet} : ${societe || nom}`, [[nom, email, tel].filter(Boolean).join(', '), ...lignes], ['Ouvrir le bureau', `${url.origin}/bureau.html#demandes`]) });
  const mail = email ? await envoyer(env, { to: [email], reply_to: (await contenuDuSite(env)).infos.mail || env.MAIL_COPIE || undefined, subject: dit('Votre demande {n} est bien arrivée (FTR)', { n: numero }), text: [dit('Merci, votre demande est bien arrivée.'), '', ...copie].join('\n'), html: lettre(dit('Votre demande est bien arrivée'), [dit('Numéro {n}. On la lit et on vous répond avec un devis.', { n: numero }), ...copie]) }) : false;
  return json({ numero, mail });
}
