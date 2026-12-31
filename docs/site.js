/* Fiche contact, menu, copie, codes, et compte des visites quand le site a son serveur. */
(() => {
  const serveur = window.FTR?.serveur, dire = (ou, d) => fetch('api/' + ou, { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify(d) });
  /* une visite : la page et le site d'où l'on vient, sans cookie */
  if (serveur) { const page = location.pathname.replace(/^.*\/|\.html$/g, '').replace(/^index$/, '') || 'accueil'; let source = ''; try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) source = h; } catch {} source = (new URLSearchParams(location.search).get('utm_source') || source).slice(0, 80); if (!/^(proposition|en-proposal)$/.test(page)) dire('visite', { page, source }).catch(() => {}); }
  const D = document, $ = i => D.getElementById(i), tous = s => [...D.querySelectorAll(s)];
  /* un ancien lien de parrainage (index.html?code=…) mène au devis, code déjà rempli */
  const recu = new URLSearchParams(location.search).get('code');
  if (recu && !$('devis')) return location.replace(T('devis.html') + '?code=' + encodeURIComponent(recu.slice(0, 40)));

  /* codes et parrainage ont quitté l'accueil : les anciens liens suivent */
  if (location.hash === '#remise' && D.body.matches('.accueil')) return location.replace(T('questions.html') + '#remise');

  /* ---- français, anglais : on retrouve la même page, avec le même devis ouvert ---- */
  tous('[data-langue]').forEach(a => a.addEventListener('click', () => { a.search = location.search; if (/^(proposition|en-proposal)\.html$/.test(a.pathname.split('/').pop())) a.hash = location.hash; }));

  /* ---- presse-papiers ---- */
  const copier = async (t, b, ok) => { const avant = b.dataset.t ||= b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = ok; } catch { b.textContent = T('Copie bloquée'); } setTimeout(() => { b.textContent = avant; }, 2500); };
  tous('[data-copie]').forEach(b => b.addEventListener('click', () => copier(b.dataset.copie, b, T('Copié'))));

  /* ---- menu et fiche contact : deux fenêtres, ouvertes sur place ---- */
  const fiche = $('fiche'), menu = $('menu');
  if (window.HTMLDialogElement) {
    const ouvrir = d => { d.showModal(); d.scrollTop = 0; window.lenisFTR?.stop(); };
    [fiche, menu].forEach(d => { d.addEventListener('close', () => { if (!D.querySelector('dialog[open]')) window.lenisFTR?.start(); }); d.addEventListener('click', e => { if (e.target === d || e.target.closest('.fermer')) d.close(); }); });
    $('b-menu').addEventListener('click', () => ouvrir(menu));
    menu.addEventListener('click', e => { const a = e.target.closest('a'); if (a && !a.matches('[data-contact]')) menu.close(); });
    /* la ligne montrée ouvre son image ; au doigt, les lignes défilent toutes seules */
    const lignes = tous('.m-liste li>a'), vues = tous('.m-vue span'), depart = Math.max(0, lignes.findIndex(a => a.hasAttribute('aria-current'))), doigt = matchMedia('(hover: none)').matches; let n = 0, tour = 0;
    const montrer = i => { if (i === n) return; vues.forEach((v, k) => { v.classList.toggle('avant', k === n); v.classList.toggle('on', k === i); }); n = i; };
    lignes.forEach((a, i) => { a.style.setProperty('--i', i); const va = () => { montrer(i); lignes.forEach(b => b.classList.toggle('vu', b === a)); }, quitte = () => a.classList.remove('vu'); if (!doigt) { a.addEventListener('pointerenter', va); a.addEventListener('pointerleave', quitte); } a.addEventListener('focus', () => { if (a.matches(':focus-visible')) va(); }); a.addEventListener('blur', quitte); });
    $('b-menu').addEventListener('click', () => { montrer(depart); clearInterval(tour); if (D.documentElement.classList.contains('vif') && doigt) tour = setInterval(() => montrer((n + 1) % vues.length), 2600); }); menu.addEventListener('close', () => clearInterval(tour));
    D.addEventListener('click', e => { const a = e.target.closest('[data-contact]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (menu.open) menu.close(); ouvrir(fiche); });
  }

  /* ---- barre : posée sur les vidéos de l'accueil tant qu'on est en haut ---- */
  const split = D.querySelector('.split'), tete = $('barre');
  if (split && tete) { const poser = () => tete.classList.toggle('sur', scrollY < split.offsetHeight - tete.offsetHeight); poser(); addEventListener('scroll', poser, { passive: true }); addEventListener('resize', poser); split.addEventListener('ouvert', poser); }

  /* ---- clair ou sombre : le choix reste sur l'appareil ; le haut de page l'applique avant le premier affichage (commun.mjs) ---- */
  const H = D.documentElement, themes = tous('.b-theme'), dit = () => { const s = H.dataset.theme === 'sombre'; themes.forEach(b => b.setAttribute('aria-label', s ? T('Passer en mode clair') : T('Passer en mode sombre'))); D.querySelector('meta[name=theme-color]')?.setAttribute('content', s ? '#121211' : '#f7f6f2'); };
  dit(); themes.forEach(b => b.addEventListener('click', () => { const s = H.dataset.theme !== 'sombre'; if (s) H.dataset.theme = 'sombre'; else delete H.dataset.theme; try { s ? localStorage.setItem('ftr-theme', 'sombre') : localStorage.removeItem('ftr-theme'); } catch {} dit(); }));

  /* ---- Réalisations : les catégories se déroulent sous le mot ---- */
  const bu = $('b-univers'), pu = $('univers'), barre = $('barre');
  if (bu) { const ouvre = o => { bu.setAttribute('aria-expanded', o); pu.inert = !o; barre.classList.toggle('deplie', o); };
    bu.addEventListener('click', () => ouvre(pu.inert)); D.addEventListener('keydown', e => { if (e.key === 'Escape' && !pu.inert) { ouvre(false); bu.focus(); } });
    D.addEventListener('pointerdown', e => { if (!pu.inert && !pu.contains(e.target) && !bu.contains(e.target)) ouvre(false); }); barre.addEventListener('focusout', e => { if (e.relatedTarget && !pu.inert && !pu.contains(e.relatedTarget) && e.relatedTarget !== bu) ouvre(false); }); pu.addEventListener('click', e => { if (e.target.closest('a')) ouvre(false); }); let y = 0; addEventListener('scroll', () => { if (pu.inert) y = scrollY; else if (Math.abs(scrollY - y) > 160) ouvre(false); }, { passive: true }); }

  /* ---- parrainage (questions.html) ---- */
  const p = $('parrain'); if (!p) return; const remise = p.dataset.remise; let code = '';
  p.addEventListener('submit', async e => {
    e.preventDefault(); if (p.querySelector('button').disabled) return;
    const n = $('qui').value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28).replace(/-$/, ''), ici = $('mon-code');
    if (n.length < 2) { ici.textContent = T('Écrivez votre prénom et votre nom.'); $('partager').hidden = true; $('qui').focus(); return; }
    code = 'AMI-' + n;
    /* le code est enregistré, pour que le parrain retrouve sa remise ; le même nom sur le même appareil garde son code */
    if (serveur) {
      let garde = {}; try { garde = JSON.parse(localStorage.getItem('ftr-code') || '{}'); } catch {}
      if (garde.n === n) code = garde.code;
      else { const b = p.querySelector('button'); b.disabled = true; let r = {}; try { r = await (await dire('code', { action: 'creer', nom: $('qui').value })).json(); } catch {} b.disabled = false;
        if (!r.code) { ici.textContent = r.erreur === 'trop' ? T('Vous avez déjà créé plusieurs codes aujourd’hui.') : T('Le code n’a pas pu être créé. Réessayez dans un instant.'); $('partager').hidden = true; return; }
        code = r.code; try { localStorage.setItem('ftr-code', JSON.stringify({ n, code })); } catch {} }
    }
    ici.textContent = T('Votre code :'); const b = D.createElement('b'); b.textContent = code; ici.append(b); $('carte-code').textContent = code; dispatchEvent(new CustomEvent('code-cree')); $('partager').hidden = false;
  });
  $('partager').addEventListener('click', async e => {
    const b = e.currentTarget, url = new URL(T('devis.html') + '?code=' + code, location.href).href, text = T('−{n} % sur ton premier film ou shooting avec FTR, avec mon code {code}', { n: remise, code });
    if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (x) { if (x.name === 'AbortError') return; } }
    copier(T('{a} : {b}', { a: text, b: url }), b, T('Lien copié'));
  });
})();
