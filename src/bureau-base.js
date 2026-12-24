/* Ce que tous les écrans du bureau partagent : fabriquer un élément, parler au serveur, prévenir, demander confirmation. */
export const $ = (s, r = document) => r.querySelector(s);
export function e(nom, o = {}, ...enfants) {
  const x = document.createElement(nom);
  for (const [k, v] of Object.entries(o)) {
    if (v == null || v === false) continue;
    if (k === 'on') for (const [t, f] of Object.entries(v)) x.addEventListener(t, f);
    else if (k === 'c') x.className = v;
    else if (k === 'style') for (const [a, b] of Object.entries(v)) x.style.setProperty(a, b);
    else if (k in x && !['list', 'form'].includes(k) && typeof v !== 'object') x[k] = v;
    else x.setAttribute(k, v === true ? '' : v);
  }
  x.append(...enfants.flat(9).filter(y => y != null && y !== false && y !== ''));
  return x;
}
/* ----- mots, dates, montants ----- */
export const s = (n, mot, pluriel = mot + 's') => `${n.toLocaleString('fr-FR')} ${n > 1 ? pluriel : mot}`;
export const euros = c => (c / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: c % 100 ? 2 : 0 });
/* sans les centimes, pour un grand chiffre */
export const rond = c => euros(Math.round(c / 100) * 100);
/* pas de « ? » seul au début d'une ligne */
export const tenir = t => String(t).replace(/ (?=[?!:;»])/g, '\u00a0');
export const jour = (t, o = { day: 'numeric', month: 'long' }) => new Date(typeof t === 'string' ? t + 'T12:00' : t).toLocaleDateString('fr-FR', o);
export const long = t => jour(t, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const heure = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
export const iso = (d = new Date()) => d.toLocaleDateString('en-CA');
export function quand(t) { const m = (Date.now() - t) / 60000; if (m < 1) return 'à l’instant'; if (m < 60) return `il y a ${Math.floor(m)} min`; if (iso(new Date(t)) === iso()) return `aujourd’hui à ${heure(t)}`; if (iso(new Date(t)) === iso(new Date(Date.now() - 864e5))) return `hier à ${heure(t)}`; return `${jour(t, new Date(t).getFullYear() === new Date().getFullYear() ? undefined : { day: 'numeric', month: 'long', year: 'numeric' })} à ${heure(t)}`; }
/* ----- le serveur ----- */
const ERREURS = { invalide: 'Il manque quelque chose, ou une case est mal remplie.', droit: 'Cette action est réservée aux personnes qui gèrent les accès.', existe: 'Ce nom existe déjà.', soi: 'Vous ne pouvez pas faire ça sur votre propre accès.', change: 'Quelqu’un vient de changer ce réglage. Rechargez la page pour voir sa version, puis recommencez.', code: 'Ce code n’existe pas ou n’est plus valable.', stock: 'Le stockage n’est pas encore branché dans Cloudflare.', lourd: 'C’est trop lourd pour être enregistré.', refus: 'Le mot de passe actuel est faux.', attendre: 'Trop d’essais. Réessayez dans un quart d’heure.', trop: 'Trop d’essais aujourd’hui. Réessayez demain, ou depuis une autre connexion.' };
export const lisible = (m, code) => Object.assign(new Error(m), { lisible: true, code });
export async function poster(ou, d) {
  let r, x;
  try { r = await fetch('api/' + ou, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); x = await r.json(); } catch { throw lisible(navigator.onLine === false ? 'Vous n’êtes plus connecté à internet.' : 'Le serveur ne répond pas. Réessayez dans un instant.', 'reseau'); }
  if (x.erreur === 'session') dispatchEvent(new Event('dehors'));
  if (x.erreur) throw lisible(ERREURS[x.erreur] || 'Ça n’a pas marché. Réessayez.', x.erreur);
  return x;
}
export const appel = (action, d = {}) => poster('bureau', { ...d, action });
/* Le mot de passe ne quitte jamais l'appareil : 600 000 tours ici, et le serveur n'en garde qu'une empreinte */
export async function preuve(nom, mdp) {
  const o = new TextEncoder(), cle = nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const k = await crypto.subtle.importKey('raw', o.encode(mdp.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  return [...new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: o.encode(`bureau ftr ${cle}`), iterations: 600000 }, k, 256))].map(b => b.toString(16).padStart(2, '0')).join('');
}
/* ----- prévenir et demander ----- */
let minuteur;
export function dire(m, alerte) {
  let p = $('#dire'); if (!p) document.body.append(p = e('p', { id: 'dire' }));
  /* une fenêtre ouverte passe devant tout : le message s'affiche dedans */
  ([...document.querySelectorAll('dialog[open]')].at(-1) || document.body).append(p);
  p.setAttribute('role', alerte ? 'alert' : 'status'); p.className = alerte ? 'alerte' : ''; p.textContent = m; p.hidden = false;
  clearTimeout(minuteur); minuteur = setTimeout(() => { p.hidden = true; }, alerte ? 7000 : 3200);
}
export const rater = x => { if (x?.code === 'session') return; if (!x?.lisible) console.error(x); dire(x?.lisible ? x.message : 'Ça n’a pas marché. Réessayez.', true); };
/* un bouton qui travaille : bloqué pendant l'envoi, donc huit clics n'envoient qu'une fois */
export const bouton = (t, f, c = 'b', o = {}) => e('button', { type: 'button', c, ...o, on: { click: async x => { const b = x.currentTarget; if (b.disabled) return; b.disabled = true; try { await f(b); } catch (y) { rater(y); } finally { b.disabled = false; } } } }, t);
export const formulaire = (f, ...c) => { let pris = false; return e('form', { noValidate: true, on: { submit: async x => { x.preventDefault(); if (pris) return; pris = true; const b = x.submitter || $('button:not([type=button])', x.target); if (b) b.disabled = true; try { await f(x.target); } catch (y) { rater(y); } finally { pris = false; if (b) b.disabled = false; } } } }, ...c); };
let compte = 0;
export function champ(l, nom, { aide, zone, choix, c = '', ...o } = {}) {
  const id = `c${++compte}`, x = zone ? e('textarea', { id, name: nom, rows: 3, ...o }) : choix ? e('select', { id, name: nom, ...o }, ...choix.map(([v, t]) => e('option', { value: v, selected: v === o.value }, t))) : e('input', { id, name: nom, type: 'text', autocomplete: 'off', ...o });
  if (aide) x.setAttribute('aria-describedby', id + 'a');
  return e('div', { c: `champ ${c}` }, e('label', { htmlFor: id }, l), x, aide && e('p', { id: id + 'a', c: 'aide' }, aide));
}
export const coche = (l, nom, o = {}) => e('label', { c: 'coche' }, e('input', { type: 'checkbox', name: nom, ...o }), e('span', {}, l));
/* une fenêtre : contenu(fermer) rend ce qu'elle montre */
export function fenetre(titre, contenu, c = '') {
  return new Promise(ok => {
    const avant = document.activeElement, d = e('dialog', { c: `fen ${c}`, 'aria-label': titre }); let r;
    const fermer = v => { r = v; d.close(); };
    d.append(e('header', {}, e('h2', {}, titre), e('button', { type: 'button', c: 'croix', 'aria-label': 'Fermer', on: { click: () => fermer() } })), e('div', { c: 'dedans' }, contenu(fermer)));
    d.addEventListener('close', () => { const p = $('#dire'); if (p && d.contains(p)) document.body.append(p); d.remove(); avant?.isConnected && avant.focus({ preventScroll: true }); ok(r); });
    document.body.append(d); d.showModal();
  });
}
export const sur = (question, detail, oui, grave = true) => fenetre(question, f => [detail && e('p', {}, detail), e('div', { c: 'suite' }, e('button', { type: 'button', c: grave ? 'b rouge' : 'b', on: { click: () => f(true) } }, oui), e('button', { type: 'button', c: 'b2', on: { click: () => f(false) } }, 'Annuler'))], 'petite').then(x => x === true);
export async function copier(t, b, m = 'Lien copié') { try { await navigator.clipboard.writeText(t); } catch { const x = e('textarea', { value: t }); (b?.closest('dialog') || document.body).append(x); x.select(); const ok = document.execCommand('copy'); x.remove(); if (!ok) throw lisible('La copie est bloquée ici. Sélectionnez le lien à la main.'); } dire(m); }
/* un lien à transmettre : le voir en entier, le copier, l'envoyer */
export const transmettre = (url, sujet, mot, mail = '') => e('div', { c: 'transmettre' }, e('p', { c: 'adresse' }, url), e('div', { c: 'suite' }, bouton('Copier le lien', b => copier(url, b)), e('a', { c: 'b2', href: `https://wa.me/?text=${encodeURIComponent(`${mot}\n${url}`)}`, target: '_blank', rel: 'noopener' }, 'WhatsApp'), e('a', { c: 'b2', href: `mailto:${encodeURIComponent(mail).replace('%40', '@')}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(`${mot}\n${url}`)}` }, 'E-mail')));
export const vide = (t, suite) => e('div', { c: 'vide' }, e('p', {}, t), suite);
export function telecharger(nom, contenu, type) { const u = URL.createObjectURL(new Blob([contenu], { type })), a = e('a', { href: u, download: nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); }
/* un travail pas encore enregistré : on prévient avant de quitter l'écran */
export const garde = { sale: false };
addEventListener('beforeunload', x => { if (garde.sale) x.preventDefault(); });
export const onglets = (base, l, ici) => e('nav', { c: 'onglets', 'aria-label': 'Rubriques' }, ...l.map(([k, t]) => e('a', { href: `#${base}/${k}`, 'aria-current': k === ici && 'page' }, t)));
