/* Calculs du devis, partagés entre le bureau et la page du client. Montants en centimes. */
export const euros = (c, langue) => (c / 100).toLocaleString(langue === 'en' ? 'en-GB' : 'fr-FR', { style: 'currency', currency: 'EUR' });
export function montants(d) {
  const lignes = JSON.parse(d.lignes), total = lignes.reduce((s, l) => s + l.q * l.p, 0), remise = Math.round(total * d.pct / 100), net = total - remise;
  return { lignes, total, remise, net, verser: Math.round(net * d.acompte / 100) };
}
export const etat = d => d.statut === 'envoyé' && d.expire < Date.now() ? 'expiré' : d.statut;
/* la langue du client : celle de la page où il a fait sa demande */
export const LANGUE = "COALESCE((SELECT CASE WHEN demandes.plus LIKE '%[\"Langue\",\"Anglais\"]%' THEN 'en' END FROM demandes WHERE demandes.id = devis.demande), 'fr') AS langue";
export const lien = (site, d) => `${site}/${d.langue === 'en' ? 'en-proposal' : 'proposition'}.html#${d.id}`;
