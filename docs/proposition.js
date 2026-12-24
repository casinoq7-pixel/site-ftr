/* La page du devis, côté client : le détail, le prix, et l'accord en ligne. */
(() => {
  const LANGUE = document.documentElement.lang === 'en' ? 'en-GB' : 'fr-FR', D = document, $ = i => D.getElementById(i), corps = $('o-corps'), id = location.hash.slice(1);
  const e = (n, o = {}, ...c) => { const x = D.createElement(n); for (const [k, v] of Object.entries(o)) if (k === 'on') for (const [t, f] of Object.entries(v)) x.addEventListener(t, f); else if (v !== false && v != null) k in x && k !== 'list' ? x[k] = v : x.setAttribute(k, v === true ? '' : v); x.append(...c.flat().filter(y => y !== false && y != null)); return x; };
  const euros = c => (c / 100).toLocaleString(LANGUE, { style: 'currency', currency: 'EUR' }), jour = t => new Date(t).toLocaleDateString(LANGUE, { day: 'numeric', month: 'long', year: 'numeric' });
  const ERR = { absent: T('Ce devis n’existe pas ou n’est plus disponible. Écrivez-nous, on vous renvoie le bon lien.'), trop: T('Trop d’essais aujourd’hui. Réessayez demain, ou écrivez-nous.'), bloque: T('Votre connexion est bloquée pour l’instant. Écrivez-nous.'), coordonnees: T('Il manque votre nom ou votre adresse complète.'), accord: T('Cochez la case pour donner votre accord.'), change: T('Ce devis vient de changer. Rechargez la page pour voir la dernière version.'), 'ferme-devis': T('Ce devis n’attend plus de réponse. Rechargez la page.') };
  const dire = async d => { let r; try { r = await (await fetch('api/proposition', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...d }) })).json(); } catch { r = { erreur: 'reseau' }; } if (r.erreur) throw new Error(ERR[r.erreur] || T('La connexion a coupé. Réessayez dans un instant.')); return r; };
  const ch = (nom, l, o = {}) => e('label', { className: 'ch' }, e('span', {}, l), e(o.zone ? 'textarea' : 'input', { id: nom, name: nom, ...o.plus }));
  function montrer(d) {
    const m = d.emetteur, qui = [m.raison && [m.raison, m.statut].filter(Boolean).join(', '), m.adresse, m.siret && `SIRET ${m.siret}`, m.mail, m.tel].filter(Boolean);
    $('o-titre').textContent = T('Devis {n}', { n: d.numero }); $('o-date').textContent = jour(d.cree); D.title = T('Devis {n}', { n: d.numero }) + ', FTR';
    corps.replaceChildren(...[
      e('h1', {}, d.projet),
      e('div', { className: 'o-deux' }, qui.length > 0 && e('p', {}, e('b', {}, T('De')), qui.join('\n')), e('p', {}, e('b', {}, T('Pour')), [d.societe, d.accepte_nom || d.nom, d.adresse, d.siret && `SIRET ${d.siret}`].filter(Boolean).join('\n'))),
      d.message && e('p', { className: 'o-mot' }, d.message),
      e('table', {}, e('caption', { className: 'cache' }, T('Détail du devis')), e('thead', {}, e('tr', {}, ...[T('Prestation'), T('Quantité'), T('Prix'), T('Total')].map(t => e('th', { scope: 'col' }, t)))), e('tbody', {}, ...d.lignes.map(l => e('tr', {}, e('td', {}, l.t), e('td', {}, String(l.q)), e('td', {}, euros(l.p)), e('td', {}, euros(l.q * l.p)))))),
      e('dl', { className: 'o-total' }, ...[d.remise > 0 && [T('Total avant remise'), euros(d.total)], d.remise > 0 && [d.code ? T('Remise {n} %, code {c}', { n: d.pct, c: d.code }) : T('Remise {n} %', { n: d.pct }), `−${euros(d.remise)}`], [T('Total'), euros(d.net), 'grand'], d.acompte > 0 && [T('Acompte de {n} % à la commande', { n: d.acompte }), euros(d.verser)]].filter(Boolean).map(([a, b, c]) => e('div', { className: c || '' }, e('dt', {}, a), e('dd', {}, b)))),
      m.tva && e('p', { className: 'note' }, m.tva),
      m.conditions && e('details', { className: 'o-cond' }, e('summary', {}, T('Conditions')), e('p', {}, m.conditions)),
      suite(d)].filter(Boolean));
  }
  function suite(d) {
    if (d.statut === 'expiré') return e('p', { className: 'o-etat' }, T('Ce devis n’est plus valable depuis le {d}. Écrivez-nous pour en recevoir un nouveau.', { d: jour(d.expire) }));
    if (d.statut !== 'envoyé') return e('div', { className: 'o-etat' }, e('p', {}, d.statut === 'payé' ? T('Ce projet est réglé. Merci !') : T('Accepté le {d} par {a}. Merci, on vous contacte pour la suite.', { d: jour(d.accepte), a: d.accepte_nom })), d.facture && e('p', {}, T('Facture'), ' ', d.facture_lien ? e('a', { href: d.facture_lien, target: '_blank', rel: 'noopener' }, d.facture) : d.facture), e('button', { type: 'button', className: 'copier', on: { click: () => print() } }, T('Enregistrer en PDF')));
    const etat = e('p', { className: 'etat alerte', role: 'alert' }), b = e('button', { className: 'gros' }, T('Accepter ce devis'));
    return e('form', { className: 'o-accord', noValidate: true, on: { submit: async x => {
      x.preventDefault(); if (b.disabled) return; etat.textContent = ''; const f = x.currentTarget; b.disabled = true;
      try { montrer(await dire({ action: 'accepter', langue: D.documentElement.lang, nom: f.nom.value, adresse: f.adresse.value, siret: f.siret?.value, accord: f.accord.checked, net: d.net })); corps.querySelector('.o-etat').scrollIntoView({ block: 'center' }); }
      catch (y) { etat.textContent = y.message; b.disabled = false; } } } },
      e('h2', {}, T('Votre accord')), e('p', {}, T('Ce devis est valable jusqu’au {d}.', { d: jour(d.expire) })),
      ch('nom', T('Votre nom'), { plus: { autocomplete: 'name', value: d.nom } }), ch('adresse', T('Votre adresse complète'), { zone: 1, plus: { rows: 3, autocomplete: 'street-address' } }), d.pour === 'entreprise' && ch('siret', 'SIRET', { plus: { inputMode: 'numeric' } }),
      e('label', { className: 'coche' }, e('input', { type: 'checkbox', name: 'accord' }), e('span', {}, d.emetteur.conditions ? T('J’accepte ce devis de {a} et ses conditions.', { a: euros(d.net) }) : T('J’accepte ce devis de {a}.', { a: euros(d.net) }))),
      etat, e('div', { className: 'suite' }, b, e('button', { type: 'button', className: 'copier', on: { click: () => print() } }, T('Enregistrer en PDF'))));
  }
  addEventListener('hashchange', () => location.reload());
  dire({ action: 'voir' }).then(montrer).catch(x => corps.replaceChildren(e('p', { className: 'o-etat' }, window.FTR ? x.message : ERR.absent)));
})();
