(() => {
  const $ = i => document.getElementById(i);
  /* ---- presse-papiers ---- */
  const copier = async (t, b, ok) => { const avant = b.dataset.t ||= b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = ok; } catch { b.textContent = 'Copie bloquée, sélectionnez le texte'; } setTimeout(() => { b.textContent = avant; }, 2500); };

  /* ---- codes ---- */
  const f = $('demande'), promos = f.dataset.promos.split(','), remise = f.dataset.remise, champ = $('code'), etat = $('etat-code');
  const lire = v => { const c = v.trim().toUpperCase().replace(/\s+/g, '-'); return !c ? null : promos.includes(c) ? { c, m: `Code promo noté : −${remise} % sur votre premier projet.` } : /^AMI-[A-Z]{2,}(-[A-Z]+)*$/.test(c) ? { c, m: `Parrainage noté : −${remise} % sur votre premier projet.` } : { c, faux: true, m: 'On ne reconnaît pas ce code. Vérifiez-le, ou laissez la case vide.' }; };
  const verifier = () => { const r = lire(champ.value); etat.textContent = r ? r.m : ''; champ.setAttribute('aria-invalid', !!r?.faux); return r; };
  champ.addEventListener('change', verifier);
  const recu = new URLSearchParams(location.search).get('code');
  if (recu) { champ.value = recu.slice(0, 40); verifier(); }

  /* ---- demande : ouvre l'application mail avec le message prêt ---- */
  let message = '';
  f.addEventListener('submit', e => {
    e.preventDefault();
    const manque = ['nom', 'texte'].filter(i => { const v = !$(i).value.trim(); $(i).setAttribute('aria-invalid', v); return v; }), r = verifier(), dit = $('etat-envoi');
    if (manque.length) { dit.textContent = 'Il manque ' + manque.map(i => ({ nom: 'votre nom', texte: 'quelques mots sur le projet' })[i]).join(' et ') + '.'; $(manque[0]).focus(); return; }
    if (r?.faux) { dit.textContent = 'Le code n’est pas reconnu.'; champ.focus(); return; }
    const pour = f.elements.pour.value;
    message = [`Bonjour,`, '', $('texte').value.trim(), '', `Projet : ${pour}`, $('quand').value.trim() && `Date et lieu : ${$('quand').value.trim()}`, r && `Code : ${r.c} (−${remise} %)`, '', $('nom').value.trim()].filter(l => l !== false && l !== null && l !== undefined).filter((l, i, t) => !(l === '' && t[i - 1] === '')).join('\n');
    location.href = `mailto:${f.dataset.mail}?subject=${encodeURIComponent(`${pour} : ${$('nom').value.trim()}`)}&body=${encodeURIComponent(message)}`;
    dit.textContent = `Votre application mail s’ouvre avec le message prêt : il reste à appuyer sur Envoyer. Si rien ne s’ouvre, copiez le message et envoyez-le à ${f.dataset.mail}.`;
    $('copier').hidden = false;
  });
  $('copier').addEventListener('click', e => copier(message, e.currentTarget, 'Message copié'));

  /* ---- code promo et parrainage (accueil) ---- */
  const p = $('parrain'); if (!p) return;
  $('promo').addEventListener('click', e => { champ.value = e.currentTarget.dataset.code; verifier(); $('contact').scrollIntoView(); });
  let code = '';
  p.addEventListener('submit', e => {
    e.preventDefault();
    const n = $('qui').value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28).replace(/-$/, ''), ici = $('mon-code');
    if (n.length < 2) { ici.textContent = 'Écrivez votre prénom et votre nom.'; $('partager').hidden = true; $('qui').focus(); return; }
    code = 'AMI-' + n; ici.textContent = 'Votre code :'; const b = document.createElement('b'); b.textContent = code; ici.append(b); $('carte-code').textContent = code; dispatchEvent(new CustomEvent('code-cree')); $('partager').hidden = false;
  });
  $('partager').addEventListener('click', async e => {
    const b = e.currentTarget, url = `${location.origin}${location.pathname}?code=${code}#contact`, text = `−${remise} % sur ton premier film ou shooting avec FTR, avec mon code ${code}`;
    if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (x) { if (x.name === 'AbortError') return; } }
    copier(`${text} : ${url}`, b, 'Lien copié');
  });
})();
