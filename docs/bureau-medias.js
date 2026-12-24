/* Prépare les photos, logos et films dans le navigateur, puis les envoie. Rien n'est recadré ; la position GPS et les données de l'appareil sont retirées des images. */
import { e, appel, lisible, rater } from './bureau-base.js?v=77f21ce4';
const TAILLES = [800, 1600, 2880], LOGO = [600], MORCEAU = 8 * 1024 * 1024, ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
export const identifiant = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => ABC[b % ABC.length]).join('');
async function deposer(nom, corps) {
  for (let essai = 0; ; essai++) {
    try {
      const r = await fetch(`api/fichier?nom=${nom}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: corps });
      if (r.ok) return;
      const { erreur } = await r.json().catch(() => ({}));
      if (erreur === 'session') dispatchEvent(new Event('dehors'));
      if (r.status < 500 || erreur === 'stock') throw lisible(erreur === 'stock' ? 'Le stockage n’est pas encore branché dans Cloudflare.' : erreur === 'session' ? 'Votre connexion est finie. Entrez à nouveau.' : 'Le fichier a été refusé.');
      throw new Error('serveur');
    } catch (x) { if (x.lisible || essai >= 3) throw x.lisible ? x : lisible('La connexion a coupé pendant l’envoi. Réessayez.'); await new Promise(f => setTimeout(f, 1500 * (essai + 1))); }
  }
}
const sortir = (c, type) => new Promise((ok, non) => c.toBlob(b => b ? ok(b) : non(lisible('Cette image est trop grande pour cet appareil. Essayez depuis l’ordinateur.')), type, .9));
/* Réduit par moitiés successives : plus net qu'un seul grand saut */
function reduire(src, w0, h0, w, h) {
  for (let x = src, a = w0, b = h0; ;) {
    const fin = a / 2 <= w, c = e('canvas'); c.width = fin ? w : Math.round(a / 2); c.height = fin ? h : Math.round(b / 2);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(x, 0, 0, c.width, c.height);
    if (fin) return c; x = c; a = c.width; b = c.height;
  }
}
async function versions(src, w, h, id, suivi, logo) {
  const but = [...new Set((logo ? LOGO : TAILLES).map(t => Math.min(1, t / Math.max(w, h))))], largeurs = []; let octets = 0;
  for (const [n, k] of but.entries()) { // jamais agrandie
    const x = Math.max(10, Math.round(w * k)), y = Math.max(1, Math.round(h * k)); if (largeurs.includes(x)) continue;
    const b = await sortir(reduire(src, w, h, x, y), logo ? 'image/png' : 'image/jpeg'); await deposer(`${id}-${x}.${logo ? 'png' : 'jpg'}`, b); largeurs.push(x); octets += b.size; suivi((n + 1) / but.length);
  }
  return { largeurs, octets };
}
async function ouvrir(f) {
  /* un SVG n'a pas toujours de taille : on le dessine en grand, puis il est traité comme une image */
  const svg = /svg/i.test(f.type) || /\.svg$/i.test(f.name);
  try {
    if (!svg) { const i = await createImageBitmap(f, { imageOrientation: 'from-image' }); return [i, i.width, i.height]; }
    const d = new DOMParser().parseFromString(await f.text(), 'image/svg+xml'), r = d.documentElement; if (r.nodeName !== 'svg') throw 0;
    const vb = (r.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number), w = vb[2] || parseFloat(r.getAttribute('width')), h = vb[3] || parseFloat(r.getAttribute('height')); if (!(w > 0 && h > 0)) throw 0;
    const k = 1600 / Math.max(w, h); if (!vb[2]) r.setAttribute('viewBox', `0 0 ${w} ${h}`); r.setAttribute('width', w * k); r.setAttribute('height', h * k);
    const i = new Image(); i.src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(d)], { type: 'image/svg+xml' })); await i.decode(); URL.revokeObjectURL(i.src); return [i, Math.round(w * k), Math.round(h * k)];
  } catch { throw lisible(/hei[cf]/i.test(f.name + f.type) ? 'Photo HEIC : ouvrez le bureau sur votre iPhone, ou exportez-la en JPEG.' : 'Cette image ne s’ouvre pas. Exportez-la en JPEG ou en PNG.'); }
}
/* le vide autour d'un logo est retiré, sinon il paraît tout petit à côté des autres ; un fond blanc devient transparent s'il fait tout le tour */
function rogner(img, w, h) {
  const k = Math.min(1, 1600 / Math.max(w, h)), c = reduire(img, w, h, Math.round(w * k), Math.round(h * k)), W = c.width, H = c.height, g = c.getContext('2d'), d = g.getImageData(0, 0, W, H), p = d.data;
  const blanc = i => p[i + 3] > 250 && p[i] > 246 && p[i + 1] > 246 && p[i + 2] > 246, bord = []; for (let x = 0; x < W; x++) bord.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) bord.push(y * W, y * W + W - 1);
  if (bord.every(i => blanc(i * 4) || p[i * 4 + 3] < 5)) { const pile = [...bord], vu = new Uint8Array(W * H); while (pile.length) { const i = pile.pop(); if (vu[i] || !blanc(i * 4)) continue; vu[i] = 1; p[i * 4 + 3] = 0; const x = i % W; if (x) pile.push(i - 1); if (x < W - 1) pile.push(i + 1); if (i >= W) pile.push(i - W); if (i < W * (H - 1)) pile.push(i + W); } g.putImageData(d, 0, 0); }
  let a = W, b = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p[(y * W + x) * 4 + 3] > 12) { if (x < a) a = x; if (x > x1) x1 = x; if (y < b) b = y; if (y > y1) y1 = y; }
  if (x1 < 0) throw lisible('Ce logo est vide, ou tout blanc.');
  const o = e('canvas'); o.width = x1 - a + 1; o.height = y1 - b + 1; o.getContext('2d').drawImage(c, a, b, o.width, o.height, 0, 0, o.width, o.height); return [o, o.width, o.height];
}
export async function envoyerImage(f, titre, suivi, logo = false) {
  let [img, w, h] = await ouvrir(f); const vraie = Math.max(w, h); if (logo) [img, w, h] = rogner(img, w, h);
  const id = identifiant(), { largeurs, octets } = await versions(img, w, h, id, suivi, logo);
  await appel('ajouter-media', { type: logo ? 'logo' : 'photo', id, titre, largeurs, ratio: +(w / h).toFixed(4), taille: octets });
  return { id, petite: !logo && vraie < 1600 };
}
export async function envoyerFilm(f, titre, suivi) {
  if (f.size > 400e6) throw lisible('Ce film dépasse 400 Mo. Exportez-le en MP4 (H.264), 1080p, vers 10 à 15 Mb/s.');
  const url = URL.createObjectURL(f), v = e('video', { muted: true, playsInline: true, preload: 'auto', src: url }), KO = 'Ce film ne se lit pas ici. Exportez-le en MP4, format H.264.';
  try {
    await new Promise((ok, non) => { v.onloadeddata = ok; v.onerror = () => non(lisible(KO)); setTimeout(() => non(lisible(KO)), 30000); }); if (!v.videoWidth) throw lisible(KO);
    await new Promise(ok => { v.onseeked = ok; v.currentTime = Math.min(1, v.duration / 3); setTimeout(ok, 5000); });
    const id = identifiant(), w = v.videoWidth, h = v.videoHeight, c = e('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(v, 0, 0);
    const { largeurs, octets } = await versions(c, w, h, id, x => suivi(x * .05)), n = Math.ceil(f.size / MORCEAU);
    for (let i = 0; i < n; i++) { await deposer(`${id}.v${i}`, f.slice(i * MORCEAU, (i + 1) * MORCEAU)); suivi(.05 + .95 * (i + 1) / n); }
    await appel('ajouter-media', { type: 'film', id, titre, largeurs, ratio: +(w / h).toFixed(4), morceaux: n, octets: f.size, taille: f.size + octets }); return { id, petite: Math.max(w, h) < 1900 };
  } finally { URL.revokeObjectURL(url); }
}
/* un bouton « choisir un fichier » avec son avancement ; pret(id, fichier) reçoit ce qui vient d'être déposé */
export function choisir(t, sorte, titre, pret, c = 'b2') {
  const i = e('input', { type: 'file', c: 'cache', accept: sorte === 'film' ? 'video/mp4,video/quicktime,.mp4,.mov' : sorte === 'logo' ? 'image/png,image/svg+xml,image/webp,image/jpeg,.svg' : 'image/*' }), mot = e('span', {}, t), jauge = e('i'), l = e('label', { c: `${c} fichier` }, i, mot, jauge);
  i.addEventListener('change', async () => {
    const f = i.files[0]; i.value = ''; if (!f || l.classList.contains('occupe')) return;
    const suivi = x => { jauge.style.setProperty('scale', `${x} 1`); mot.textContent = `Envoi, ${Math.round(x * 100)} %`; }; l.classList.add('occupe'); i.disabled = true; suivi(0);
    try { const nom = (typeof titre === 'function' ? titre() : titre) || f.name.replace(/\.\w+$/, ''), r = await (sorte === 'film' ? envoyerFilm(f, nom, suivi) : envoyerImage(f, nom, suivi, sorte === 'logo')); await pret(r.id, f, r.petite); }
    catch (x) { rater(x); }
    finally { l.classList.remove('occupe'); i.disabled = false; mot.textContent = t; jauge.style.setProperty('scale', '0 1'); }
  });
  return l;
}
