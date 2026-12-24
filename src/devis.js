/* Demande de devis : quatre étapes et un aperçu qui se remplit. Avec le serveur, la demande part directement ; sans lui, ou s'il ne répond pas, un e-mail tout prêt s'ouvre. */
(() => {
  const D = document, $ = i => D.getElementById(i), tous = (s, r = D) => [...r.querySelectorAll(s)], f = $('devis'), bureau = D.querySelector('.bureau'), etapes = tous('.etape'), promos = f.dataset.promos.split(','), remise = f.dataset.remise, MAIL = f.dataset.mail;
  const q = new URLSearchParams(location.search), val = n => (f.elements[n]?.value || '').trim(), coches = n => tous(`[name="${n}"]:checked`).map(e => e.value), dits = n => tous(`[name="${n}"]:checked`).map(e => e.nextElementSibling.textContent).join(', ');
  const LANGUE = D.documentElement.lang === 'en' ? 'en-GB' : 'fr-FR', serveur = !!window.FTR?.serveur, prises = window.FTR?.prises;
  let ici = 0, atteint = 0, pret = false, connu = null;
  const pour = () => val('pour'), type = () => f.querySelector(`[name="type-${pour()}"]:checked`);

  /* ---- champs qui dépendent des réponses ---- */
  const adapter = () => { const p = pour(), t = type()?.value; tous('[data-si]', f).forEach(e => { e.hidden = e.dataset.si !== p && e.dataset.si !== t; }); $('date').disabled = $('sansdate').checked;
    /* le calendrier tenu dans le bureau */
    const j = !$('sansdate').checked && val('date'); $('etat-date').textContent = !j || !prises ? '' : prises.includes(j) ? T('Cette date est déjà prise. Envoyez quand même votre demande : on cherche une solution avec vous.') : T('Cette date est encore libre.'); $('etat-date').classList.toggle('pris', !!j && !!prises?.includes(j)); };
  const code = () => { const c = val('code').toUpperCase().replace(/\s+/g, '-'); if (connu && connu.tape === c) return connu; const promo = promos.find(p => p.replace(/\W/g, '') === c.replace(/\W/g, '')); return !c ? null : promo ? { c: promo, m: T('Code promo noté : −{n} % sur votre premier projet.', { n: remise }) } : /^AMI-[A-Z]{2,}(-[A-Z]+)*$/.test(c) ? { c, m: T('Parrainage noté : −{n} % sur votre premier projet.', { n: remise }) } : { c, faux: true, m: T('On ne reconnaît pas ce code. Vérifiez-le, ou laissez la case vide.') }; };
  const direCode = async () => {
    const c = val('code').toUpperCase().replace(/\s+/g, '-');
    if (serveur && c && connu?.tape !== c) try {
      const r = await (await fetch('api/code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'verifier', code: c }) })).json();
      if (r.code) connu = { tape: c, c: r.code, pct: r.pct, m: r.sur ? (r.genre === 'ami' ? T('Parrainage noté : −{n} %.', { n: r.pct }) : T('Code promo noté : −{n} %.', { n: r.pct })) : T('Parrainage noté. On vérifie le code avant le devis.') }; else if (['inconnu', 'fini'].includes(r.erreur)) connu = { tape: c, c, faux: true, m: r.erreur === 'fini' ? T('Ce code n’est plus valable.') : T('On ne reconnaît pas ce code. Vérifiez-le, ou laissez la case vide.') };
    } catch {}
    const r = code(); $('etat-code').textContent = r ? r.m : ''; $('code').setAttribute('aria-invalid', !!r?.faux); peindre(); return r; };

  /* ---- la feuille ---- */
  const enClair = d => d ? new Date(d + 'T12:00').toLocaleDateString(LANGUE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const contenu = () => { const p = pour(), t = type(), mariage = t?.value === 'mariage' && p === 'particulier', r = code(); return [
    ['Pour', p ? { particulier: T('Un particulier'), entreprise: T('Une entreprise') }[p] : ''], ['Projet', t?.dataset.nom || ''], ['Date', $('sansdate').checked ? T('Pas encore fixée') : enClair(val('date'))], ['Lieu', val('lieu')],
    mariage && ['Invités', val('invites')], mariage && ['Moments', dits('moments')], p === 'entreprise' && ['Diffusion', dits('diffusion')],
    ['Besoin', dits('besoin')], ['Message', val('texte')], ['Budget', val('budget')],
    p === 'entreprise' && ['Entreprise', [val('societe'), val('fonction')].filter(Boolean).join(', ')], ['Contact', [val('nom'), val('mail'), val('tel')].filter(Boolean).join('\n')], r && !r.faux && ['Code', T('{c} (−{n} %)', { c: r.c, n: r.pct || remise })]].filter(Boolean); };
  const TOUJOURS = ['Pour', 'Projet', 'Date', 'Lieu', 'Message', 'Contact'], avant = {};
  const peindre = () => { const dl = $('lignes'); dl.textContent = ''; contenu().forEach(([k, v]) => { if (!v && !TOUJOURS.includes(k)) return; const l = D.createElement('div'), a = D.createElement('dt'), b = D.createElement('dd'); a.textContent = T(k); b.textContent = v || T('À remplir'); if (!v) l.className = 'rien'; else if (avant[k] !== v && !(k === 'Message' || k === 'Contact')) l.className = 'neuf'; avant[k] = v; l.append(a, b); dl.append(l); }); const r = code(); $('tampon').hidden = !(r && !r.faux) || !$('recu').hidden; if (r?.pct) $('tampon').textContent = T('−{n} %', { n: r.pct }); tous('.plein').forEach((m, i) => m.classList.toggle('mis', i < (pret ? 4 : atteint))); };
  $('jour').textContent = new Date().toLocaleDateString(LANGUE, { day: 'numeric', month: 'long', year: 'numeric' });

  /* ---- étapes ---- */
  const manque = n => n === 0 ? (!pour() ? [T('Choisissez Particulier ou Entreprise.'), f.querySelector('[name=pour]')] : !type() ? [T('Choisissez le type de projet.'), f.querySelector(`[name="type-${pour()}"]`)] : null)
    : n === 2 ? (!val('texte') ? [T('Écrivez quelques mots sur votre projet.'), $('texte')] : null)
    : n === 3 ? (!val('nom') ? [T('Il manque votre nom.'), $('nom')] : val('mail') && !$('mail').validity.valid ? [T('L’adresse e-mail semble incomplète.'), $('mail')] : serveur && !val('mail') && val('tel').replace(/\D/g, '').length < 8 ? [T('Laissez un e-mail ou un téléphone, pour qu’on puisse vous répondre.'), $('mail')] : code()?.faux ? [T('Le code n’est pas reconnu. Corrigez-le ou effacez-le.'), $('code')] : null) : null;
  const montrer = (n, histoire = true, focus = true) => { const sens = n < ici ? -1 : 1; ici = n; atteint = Math.max(atteint, n); if (pret) { pret = false; bureau.classList.remove('fini'); $('envoi').hidden = true; } f.style.setProperty('--sens', sens);
    etapes.forEach((e, i) => e.classList.toggle('ici', i === n)); $('retour').hidden = n === 0; $('avance').textContent = n === 3 ? (serveur ? T('Envoyer ma demande') : T('Terminer')) : T('Continuer'); $('etat').textContent = '';
    tous('#suivi li').forEach((l, i) => { l.classList.toggle('fait', i < atteint); const b = l.firstChild; b.disabled = i > atteint; i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    if (histoire) history.pushState({ n }, ''); adapter(); peindre(); if (focus) { $('e' + n).focus({ preventScroll: true }); const y = f.getBoundingClientRect().top + scrollY - 60; if (scrollY > y + 40) window.lenisFTR ? lenisFTR.scrollTo(y) : scrollTo(0, y); } };
  const alerte = ([t, e]) => { $('etat').textContent = t; e.setAttribute('aria-invalid', true); e.focus(); };
  /* ---- envoi ---- */
  const REFUS = { trop: T('Vous avez déjà envoyé plusieurs demandes aujourd’hui. Écrivez-nous plutôt par e-mail.'), bloque: T('Votre connexion est bloquée pour l’instant. Écrivez-nous plutôt par e-mail.') };
  let enCours = false;
  const partir = async () => {
    if (enCours) return; enCours = true; $('avance').disabled = true; $('avance').textContent = T('Envoi en cours');
    const c = await direCode(); if (c?.faux) { enCours = false; $('avance').disabled = false; $('avance').textContent = T('Envoyer ma demande'); return alerte([c.m, $('code')]); }
    let r = {}; try { r = await (await fetch('api/demande', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout?.(20000), body: JSON.stringify({ pour: pour(), type: type().value, date: $('sansdate').checked ? '' : val('date'), lieu: val('lieu'), invites: val('invites'), moments: coches('moments'), diffusion: coches('diffusion'), besoin: coches('besoin'), texte: val('texte'), budget: val('budget'), societe: val('societe'), fonction: val('fonction'), nom: val('nom'), mail: val('mail'), tel: val('tel'), code: val('code'), site: val('site'), langue: D.documentElement.lang }) })).json(); } catch {}
    enCours = false; $('avance').disabled = false; $('avance').textContent = T('Envoyer ma demande');
    if (!r.numero) { finir(); $('mot').textContent = `${REFUS[r.erreur] || T('L’envoi n’a pas marché, mais rien n’est perdu.')} ${T('L’e-mail s’ouvre déjà rempli : il reste à appuyer sur Envoyer.')}`; return; }
    finir(r); try { sessionStorage.removeItem('devis'); } catch {}
  };
  const finir = recu => { pret = true; $('recu').hidden = !recu; $('envoyer').hidden = $('copier').hidden = $('mot').hidden = !!recu; bureau.classList.toggle('parti', !!recu); $('merci').hidden = !recu; if (recu) $('merci-mot').innerHTML = T('Votre demande porte le numéro <b>{n}</b>. On la lit et on vous répond avec un devis.', { n: recu.numero }) + (recu.mail ? ' ' + T('Vous en recevez une copie par e-mail.') : ''); peindre(); const r = code(), p = { particulier: 'Particulier', entreprise: 'Entreprise' }[pour()], t = type().dataset.nom, texte = [T('Bonjour,'), '', T('Voici ma demande de devis.'), '', ...contenu().filter(([, v]) => v).map(([k, v]) => T('{a} : {b}', { a: T(k), b: v.replace(/\n/g, ', ') })), '', val('nom')].join('\n');
    $('envoyer').href = `mailto:${MAIL}?subject=${encodeURIComponent(T('Demande de devis, {a} : {b}', { a: t, b: val('societe') && pour() === 'entreprise' ? val('societe') : val('nom') }))}&body=${encodeURIComponent(texte)}`; $('envoi').dataset.texte = texte; $('envoi').hidden = false; bureau.classList.add('fini'); tous('#suivi li').forEach(l => l.classList.add('fait')); const c = recu ? $('merci') : $('envoi'); if (recu) scrollTo({ top: 0, behavior: 'instant' }); else c.scrollIntoView({ behavior: D.documentElement.classList.contains('vif') ? 'smooth' : 'instant', block: 'center' }); (recu ? $('merci').firstChild : $('envoyer')).focus({ preventScroll: true }); };
  f.addEventListener('submit', e => { e.preventDefault(); const m = manque(ici); if (m) return alerte(m); if (ici < 3) montrer(ici + 1); else { for (let i = 0; i < 3; i++) { const v = manque(i); if (v) { montrer(i); return alerte(v); } } serveur ? partir() : finir(); } });
  $('retour').addEventListener('click', () => montrer(ici - 1));
  $('suivi').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { const m = +b.dataset.va > ici && manque(ici); m ? alerte(m) : montrer(+b.dataset.va); } });
  addEventListener('popstate', e => montrer(e.state?.n ?? 0, false));

  /* ---- brouillon : gardé dans cet onglet seulement ---- */
  const garder = () => { try { sessionStorage.setItem('devis', JSON.stringify([...new FormData(f)])); } catch {} };
  f.addEventListener('input', e => { if (e.target.name === 'code') connu = null; if (e.target.name === 'tel') $('mail').removeAttribute('aria-invalid'); $('recu').hidden = true; e.target.removeAttribute('aria-invalid'); $('etat').textContent = ''; if (e.target.name === 'pour' && type() === null) { const v = tous('[name^="type-"]:checked')[0]?.value, m = v && f.querySelector(`[name="type-${pour()}"][value="${v}"]`); if (m) m.checked = true; } if (pret) { pret = false; bureau.classList.remove('fini'); $('envoi').hidden = true; } adapter(); peindre(); garder(); });
  $('code').addEventListener('change', direCode);
  try { JSON.parse(sessionStorage.getItem('devis') || '[]').forEach(([n, v]) => { const e = tous(`[name="${n}"]`, f); if (e[0]?.type === 'radio' || e[0]?.type === 'checkbox') e.forEach(i => { if (i.value === v) i.checked = true; }); else if (e[0]) e[0].value = v; }); } catch {}
  /* ---- arrivée depuis une offre, une porte ou un lien de parrainage ---- */
  const p = q.get('pour'), t = q.get('type'), c = q.get('code'), j = q.get('date'); if (/^\d{4}-\d{2}-\d{2}$/.test(j || '')) $('date').value = j;
  if (['particulier', 'entreprise'].includes(p)) f.querySelector(`[name=pour][value=${p}]`).checked = true;
  if (/^[a-z]+$/.test(t || '')) tous(`[name^="type-"][value="${t}"]`).forEach(e => { e.checked = true; });
  if (c) { $('code').value = c.slice(0, 40); direCode(); }
  montrer(0, false, false); history.replaceState({ n: 0 }, '');

  const copier = async (t, b, ok) => { const a = b.dataset.t ||= b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = ok; } catch { b.textContent = T('Copie bloquée'); } setTimeout(() => { b.textContent = a; }, 2500); };
  $('copier').addEventListener('click', e => copier($('envoi').dataset.texte, e.currentTarget, T('Texte copié')));
  $('papier').addEventListener('click', () => print());
  $('envoyer').addEventListener('click', () => { $('etat-envoi').textContent = T('Si rien ne s’ouvre, copiez le texte et envoyez-le à {a}.', { a: MAIL }); });
})();
