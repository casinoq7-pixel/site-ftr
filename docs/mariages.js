/* Page mariages : on entre dans le F en faisant défiler, et le film prend tout l'écran. */
(() => {
  const D = document, o = D.querySelector('.ouvre'); if (!o || !D.documentElement.classList.contains('vif')) return;
  const q = s => o.querySelector(s), scene = q('.o-scene'), fond = q('.o-fond'), trou = q('.o-trou'), place = q('.o-place'), grille = q('.o-grille'), mots = q('.o-mots');
  const BX = 312, BY = 378, BL = 285, BH = 248, X = 470, Y = 407.7, R = 28; /* la boîte du F, et le cœur de sa barre du haut : c'est là qu'on entre */
  let W, H, x0, y0, s0, s1, prevu = 0, large = 0;
  const dessiner = () => { prevu = 0; if (!o.classList.contains('zoom-f')) return; const b = o.getBoundingClientRect(); if (b.bottom < -50) return;
    const p = Math.min(1, Math.max(0, -b.top / (b.height - H))), z = Math.min(1, p / .72), k = z * z * (3 - 2 * z), s = s0 * (s1 / s0) ** k, px = x0 + (W / 2 - x0) * k, py = y0 + (H / 2 - y0) * k;
    trou.setAttribute('viewBox', `${X - px / s} ${Y - py / s} ${W / s} ${H / s}`); trou.style.visibility = z >= 1 ? 'hidden' : '';
    /* le film garde la taille de ce qu'on voit à travers la lettre */
    const g = Math.max(0, px - (X - BX) * s), h = Math.max(0, py - (Y - BY) * s), d = Math.min(W, px + (BX + BL - X) * s), f = Math.min(H, py + (BY + BH - Y) * s), e = Math.min(1, Math.max((d - g) / W, (f - h) / H) * 1.01);
    fond.style.transform = `translate(${(g + d) / 2 - W * e / 2}px,${(h + f) / 2 - H * e / 2}px) scale(${e})`;
    o.style.setProperty('--mots', Math.max(0, 1 - z * 4).toFixed(3)); o.toggleAttribute('data-dedans', z > .25); o.toggleAttribute('data-fini', p > .7); };
  const mesurer = () => { o.classList.add('zoom-f'); W = scene.clientWidth; H = scene.clientHeight; large = innerWidth;
    /* écran trop bas pour tout montrer d'un coup : la page reste simple, sans zoom */
    const m = mots.getBoundingClientRect(), l = place.getBoundingClientRect(), c = grille.getBoundingClientRect();
    if (Math.min(m.top, l.top) < c.top + 8 || Math.max(m.bottom, l.bottom) > c.bottom - 8) { o.classList.remove('zoom-f'); fond.style.transform = ''; return; }
    const a = scene.getBoundingClientRect(), r = place.getBoundingClientRect(); s0 = r.width / BL; s1 = Math.hypot(W, H) / 2 / R; x0 = r.left - a.left + (X - BX) * s0; y0 = r.top - a.top + (Y - BY) * s0; dessiner(); };
  addEventListener('scroll', () => { prevu ||= requestAnimationFrame(dessiner); }, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== large || scene.clientHeight !== H) mesurer(); }); mesurer(); D.fonts.ready.then(mesurer); addEventListener('load', mesurer);
})();
/* « Et votre date ? » : le calendrier tenu dans le bureau répond tout de suite */
(() => {
  const j = document.getElementById('jour-j'), l = document.getElementById('libre'), prises = window.FTR?.prises; if (!j) return;
  j.min = new Date().toLocaleDateString('en-CA');
  j.addEventListener('change', () => { l.textContent = !j.value || !prises ? '' : prises.includes(j.value) ? T('Ce jour-là est déjà pris. Écrivez-nous quand même, on cherche une solution.') : T('Ce jour-là est encore libre.'); });
})();
