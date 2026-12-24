/* Calculs du devis, partagés entre le bureau et la page du client. Montants en centimes. */
export const euros = c => (c / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
export function montants(d) {
  const lignes = JSON.parse(d.lignes), total = lignes.reduce((s, l) => s + l.q * l.p, 0), remise = Math.round(total * d.pct / 100), net = total - remise;
  return { lignes, total, remise, net, verser: Math.round(net * d.acompte / 100) };
}
export const etat = d => d.statut === 'envoyé' && d.expire < Date.now() ? 'expiré' : d.statut;
export const lien = (site, d) => `${site}/proposition.html#${d.id}`;
