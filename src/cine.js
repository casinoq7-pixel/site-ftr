/* Le lecteur du site : un film déposé dans le bureau s'ouvre ici, avec le son, sans quitter la page. */
(() => {
  const D = document; if (!window.HTMLDialogElement) return;
  let d, v, avant;
  const fabriquer = () => {
    d = D.createElement('dialog'); d.className = 'cine'; d.innerHTML = '<div><p></p><button type="button" class="fermer" aria-label="' + T('Fermer le film') + '"></button></div><video controls playsinline></video><p class="etat" role="status"></p>';
    D.body.append(d); v = d.querySelector('video');
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.fermer')) d.close(); });
    d.addEventListener('close', () => { v.pause(); v.removeAttribute('src'); v.load(); window.lenisFTR?.start(); avant?.focus({ preventScroll: true }); });
    v.addEventListener('error', () => { if (v.getAttribute('src')) d.querySelector('.etat').textContent = T('Le film ne se charge pas. Vérifiez votre connexion et rouvrez-le.'); });
  };
  D.addEventListener('click', e => {
    const a = e.target.closest('[data-film]'); if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); if (!d) fabriquer(); avant = a;
    d.setAttribute('aria-label', d.querySelector('p').textContent = a.dataset.film); d.querySelector('.etat').textContent = '';
    v.src = a.getAttribute('href'); d.showModal(); window.lenisFTR?.stop(); v.play().catch(() => {});
  });
})();
