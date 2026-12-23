/* Fiche contact, menu, copie, codes. */
(() => {
  const D = document, $ = i => D.getElementById(i), tous = s => [...D.querySelectorAll(s)];
  /* un ancien lien de parrainage (index.html?code=…) mène au devis, code déjà rempli */
  const recu = new URLSearchParams(location.search).get('code');
  if (recu && !$('devis')) return location.replace('devis.html?code=' + encodeURIComponent(recu.slice(0, 40)));

  /* ---- presse-papiers ---- */
  const copier = async (t, b, ok) => { const avant = b.dataset.t ||= b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = ok; } catch { b.textContent = 'Copie bloquée'; } setTimeout(() => { b.textContent = avant; }, 2500); };
  tous('[data-copie]').forEach(b => b.addEventListener('click', () => copier(b.dataset.copie, b, 'Copié')));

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
  p.addEventListener('submit', e => {
    e.preventDefault();
    const n = $('qui').value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28).replace(/-$/, ''), ici = $('mon-code');
    if (n.length < 2) { ici.textContent = 'Écrivez votre prénom et votre nom.'; $('partager').hidden = true; $('qui').focus(); return; }
    code = 'AMI-' + n; ici.textContent = 'Votre code :'; const b = D.createElement('b'); b.textContent = code; ici.append(b); $('carte-code').textContent = code; dispatchEvent(new CustomEvent('code-cree')); $('partager').hidden = false;
  });
  $('partager').addEventListener('click', async e => {
    const b = e.currentTarget, url = new URL('devis.html?code=' + code, location.href).href, text = `−${remise} % sur ton premier film ou shooting avec FTR, avec mon code ${code}`;
    if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (x) { if (x.name === 'AbortError') return; } }
    copier(`${text} : ${url}`, b, 'Lien copié');
  });
})();
