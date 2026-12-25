/* Le lecteur du site : un film déposé dans le bureau, ou une vidéo YouTube, s'ouvre ici avec le son, sans quitter la page. */
(() => {
  const D = document; if (!window.HTMLDialogElement) return;
  let d, v, y, avant;
  const fabriquer = () => {
    d = D.createElement('dialog'); d.className = 'cine'; d.innerHTML = '<div><p></p><button type="button" class="fermer" aria-label="' + T('Fermer le film') + '"></button></div><video controls playsinline></video><p class="etat" role="status"></p>';
    D.body.append(d); v = d.querySelector('video');
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.fermer')) d.close(); });
    d.addEventListener('close', () => { y?.remove(); y = null; v.hidden = false; v.pause(); v.removeAttribute('src'); v.load(); window.lenisFTR?.start(); avant?.focus({ preventScroll: true }); });
    v.addEventListener('error', () => { if (v.getAttribute('src')) d.querySelector('.etat').textContent = T('Le film ne se charge pas. Vérifiez votre connexion et rouvrez-le.'); });
  };
  D.addEventListener('click', e => {
    const a = e.target.closest('[data-film],[data-youtube]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); if (!d) fabriquer(); avant = a;
    d.setAttribute('aria-label', d.querySelector('p').textContent = a.dataset.film || a.dataset.titre); const etat = d.querySelector('.etat'), id = a.dataset.youtube; etat.textContent = '';
    if (id) { /* le lecteur de YouTube, dans sa version sans cookie avant lecture */
      y = D.createElement('iframe'); y.title = d.getAttribute('aria-label'); y.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; y.allowFullscreen = true; y.referrerPolicy = 'strict-origin-when-cross-origin';
      y.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&hl=${D.documentElement.lang}`; v.hidden = true; v.after(y);
      const l = D.createElement('a'); l.href = a.href; l.target = '_blank'; l.rel = 'noopener'; l.textContent = T('Ouvrir sur YouTube'); etat.append(l);
      d.showModal(); window.lenisFTR?.stop(); return;
    }
    v.src = a.getAttribute('href'); d.showModal(); window.lenisFTR?.stop(); v.play().catch(() => {});
  });
})();
