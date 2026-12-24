/* Fiche contact, menu, copie, codes, et compte des visites quand le site a son serveur. */
(() => {
  const serveur = window.FTR?.serveur, dire = (ou, d) => fetch('api/' + ou, { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify(d) });
  /* une visite : la page et le site d'où l'on vient, sans cookie */
  if (serveur) { const page = location.pathname.replace(/^.*\/|\.html$/g, '').replace(/^index$/, '') || 'accueil'; let source = ''; try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) source = h; } catch {} source = (new URLSearchParams(location.search).get('utm_source') || source).slice(0, 80); if (!/^(proposition|en-proposal)$/.test(page)) dire('visite', { page, source }).catch(() => {}); }
  const D = document, $ = i => D.getElementById(i), tous = s => [...D.querySelectorAll(s)];
  /* un ancien lien de parrainage (index.html?code=…) mène au devis, code déjà rempli */
  const recu = new URLSearchParams(location.search).get('code');
  if (recu && !$('devis')) return location.replace(T('devis.html') + '?code=' + encodeURIComponent(recu.slice(0, 40)));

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
    addEventListener('resize', () => { if (menu.open && innerWidth >= 1000) menu.close(); });
    D.addEventListener('click', e => { const a = e.target.closest('[data-contact]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (menu.open) menu.close(); ouvrir(fiche); });
  }

  /* ---- parrainage (accueil) ---- */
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
