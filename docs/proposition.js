/* La page du devis, côté client : le détail, le prix, et l'accord en ligne. */
(() => {
  const D = document, $ = i => D.getElementById(i), corps = $('o-corps'), id = location.hash.slice(1);
  const e = (n, o = {}, ...c) => { const x = D.createElement(n); for (const [k, v] of Object.entries(o)) if (k === 'on') for (const [t, f] of Object.entries(v)) x.addEventListener(t, f); else if (v !== false && v != null) k in x && k !== 'list' ? x[k] = v : x.setAttribute(k, v === true ? '' : v); x.append(...c.flat().filter(y => y !== false && y != null)); return x; };
  const euros = c => (c / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' }), jour = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const ERR = { absent: 'Ce devis n’existe pas ou n’est plus disponible. Écrivez-nous, on vous renvoie le bon lien.', trop: 'Trop d’essais aujourd’hui. Réessayez demain, ou écrivez-nous.', bloque: 'Votre connexion est bloquée pour l’instant. Écrivez-nous.', coordonnees: 'Il manque votre nom ou votre adresse complète.', accord: 'Cochez la case pour donner votre accord.', change: 'Ce devis vient de changer. Rechargez la page pour voir la dernière version.', 'ferme-devis': 'Ce devis n’attend plus de réponse. Rechargez la page.' };
  const dire = async d => { let r; try { r = await (await fetch('api/proposition', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...d }) })).json(); } catch { r = { erreur: 'reseau' }; } if (r.erreur) throw new Error(ERR[r.erreur] || 'La connexion a coupé. Réessayez dans un instant.'); return r; };
  const ch = (nom, l, o = {}) => e('label', { className: 'ch' }, e('span', {}, l), e(o.zone ? 'textarea' : 'input', { id: nom, name: nom, ...o.plus }));
  function montrer(d) {
    const m = d.emetteur, qui = [m.raison && [m.raison, m.statut].filter(Boolean).join(', '), m.adresse, m.siret && `SIRET ${m.siret}`, m.mail, m.tel].filter(Boolean);
    $('o-titre').textContent = `Devis ${d.numero}`; $('o-date').textContent = jour(d.cree); D.title = `Devis ${d.numero}, FTR`;
    corps.replaceChildren(...[
      e('h1', {}, d.projet),
      e('div', { className: 'o-deux' }, qui.length > 0 && e('p', {}, e('b', {}, 'De'), qui.join('\n')), e('p', {}, e('b', {}, 'Pour'), [d.societe, d.accepte_nom || d.nom, d.adresse, d.siret && `SIRET ${d.siret}`].filter(Boolean).join('\n'))),
      d.message && e('p', { className: 'o-mot' }, d.message),
      e('table', {}, e('caption', { className: 'cache' }, 'Détail du devis'), e('thead', {}, e('tr', {}, ...['Prestation', 'Quantité', 'Prix', 'Total'].map(t => e('th', { scope: 'col' }, t)))), e('tbody', {}, ...d.lignes.map(l => e('tr', {}, e('td', {}, l.t), e('td', {}, String(l.q)), e('td', {}, euros(l.p)), e('td', {}, euros(l.q * l.p)))))),
      e('dl', { className: 'o-total' }, ...[d.remise > 0 && ['Total avant remise', euros(d.total)], d.remise > 0 && [`Remise ${d.pct} %${d.code ? `, code ${d.code}` : ''}`, `−${euros(d.remise)}`], ['Total', euros(d.net), 'grand'], d.acompte > 0 && [`Acompte de ${d.acompte} % à la commande`, euros(d.verser)]].filter(Boolean).map(([a, b, c]) => e('div', { className: c || '' }, e('dt', {}, a), e('dd', {}, b)))),
      m.tva && e('p', { className: 'note' }, m.tva),
      m.conditions && e('details', { className: 'o-cond' }, e('summary', {}, 'Conditions'), e('p', {}, m.conditions)),
      suite(d)].filter(Boolean));
  }
  function suite(d) {
    if (d.statut === 'expiré') return e('p', { className: 'o-etat' }, `Ce devis n’est plus valable depuis le ${jour(d.expire)}. Écrivez-nous pour en recevoir un nouveau.`);
    if (d.statut !== 'envoyé') return e('div', { className: 'o-etat' }, e('p', {}, d.statut === 'payé' ? 'Ce projet est réglé. Merci !' : `Accepté le ${jour(d.accepte)} par ${d.accepte_nom}. Merci, on vous contacte pour la suite.`), d.facture && e('p', {}, 'Facture ', d.facture_lien ? e('a', { href: d.facture_lien, target: '_blank', rel: 'noopener' }, d.facture) : d.facture), e('button', { type: 'button', className: 'copier', on: { click: () => print() } }, 'Enregistrer en PDF'));
    const etat = e('p', { className: 'etat alerte', role: 'alert' }), b = e('button', { className: 'gros' }, 'Accepter ce devis');
    return e('form', { className: 'o-accord', noValidate: true, on: { submit: async x => {
      x.preventDefault(); if (b.disabled) return; etat.textContent = ''; const f = x.currentTarget; b.disabled = true;
      try { montrer(await dire({ action: 'accepter', nom: f.nom.value, adresse: f.adresse.value, siret: f.siret?.value, accord: f.accord.checked, net: d.net })); corps.querySelector('.o-etat').scrollIntoView({ block: 'center' }); }
      catch (y) { etat.textContent = y.message; b.disabled = false; } } } },
      e('h2', {}, 'Votre accord'), e('p', {}, `Ce devis est valable jusqu’au ${jour(d.expire)}.`),
      ch('nom', 'Votre nom', { plus: { autocomplete: 'name', value: d.nom } }), ch('adresse', 'Votre adresse complète', { zone: 1, plus: { rows: 3, autocomplete: 'street-address' } }), d.pour === 'entreprise' && ch('siret', 'SIRET', { plus: { inputMode: 'numeric' } }),
      e('label', { className: 'coche' }, e('input', { type: 'checkbox', name: 'accord' }), e('span', {}, `J’accepte ce devis de ${euros(d.net)}${d.emetteur.conditions ? ' et ses conditions' : ''}.`)),
      etat, e('div', { className: 'suite' }, b, e('button', { type: 'button', className: 'copier', on: { click: () => print() } }, 'Enregistrer en PDF')));
  }
  addEventListener('hashchange', () => location.reload());
  dire({ action: 'voir' }).then(montrer).catch(x => corps.replaceChildren(e('p', { className: 'o-etat' }, window.FTR ? x.message : ERR.absent)));
})();
