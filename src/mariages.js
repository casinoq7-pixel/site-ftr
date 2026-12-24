/* Page mariages : la plume, les rameaux, les pétales et l'enveloppe. */
(() => {
  const D = document, vif = D.documentElement.classList.contains('vif'); if (!vif) return;
  const tous = s => [...D.querySelectorAll(s)];
  const vu = (els, c, m = '0px 0px -12% 0px') => { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.unobserve(e.target); e.target.classList.add(c); } }), { rootMargin: m }); els.forEach(e => o.observe(e)); };
  D.fonts.ready.then(() => requestAnimationFrame(() => { vu(tous('.plume'), 'ecrit'); vu(tous('.fp-image,.moment header,.carton'), 'in'); vu(tous('.pli'), 'in', '0px 0px -34% 0px'); }));

  /* ---- pétales : ils tombent doucement et s'écartent de la souris ---- */
  const c = D.querySelector('.petales'), x = c.getContext('2d'); let W, H, k, visible = true, sx = -999, sy = -999;
  const taille = () => { k = Math.min(devicePixelRatio, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * k; c.height = H * k; }; taille(); addEventListener('resize', taille);
  const T = ['#eccfc9', '#f3ded9', '#e4bdb6', '#f6e7e3'], n = W < 760 ? 14 : 26, neuf = (p = {}) => Object.assign(p, { x: Math.random() * W, y: -30 - Math.random() * H, r: (7 + Math.random() * 10) * Math.max(1, W / 1500), a: Math.random() * 6.3, va: (Math.random() - .5) * .025, b: Math.random() * 6.3, vb: .012 + Math.random() * .02, v: (.35 + Math.random() * .55) * Math.max(1, H / 900), d: Math.random() * 6.3, c: T[Math.random() * 4 | 0], vx: 0 });
  const P = Array.from({ length: n }, () => { const p = neuf(); p.y = Math.random() * H * .8 - 40; return p; });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(c);
  addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); sx = e.clientX - r.left; sy = e.clientY - r.top; }, { passive: true });
  const pas = t => { requestAnimationFrame(pas); if (!visible || D.documentElement.classList.contains('stop')) return; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
    for (const p of P) { const dx = p.x - sx, dy = p.y - sy, q = Math.hypot(dx, dy); if (q < 120) p.vx += dx / q * .22; p.vx *= .95; p.x += Math.sin(t / 1700 + p.d) * .55 + p.vx; p.y += p.v; p.a += p.va; p.b += p.vb; if (p.y > H + 30) neuf(p);
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, .35 + .65 * Math.abs(Math.sin(p.b))); x.globalAlpha = .9 * Math.min(1, (H - p.y) / 120 + .1); x.fillStyle = p.c; x.beginPath(); x.moveTo(0, -p.r); x.bezierCurveTo(p.r * 1.1, -p.r * .9, p.r * .9, p.r * .7, 0, p.r); x.bezierCurveTo(-p.r * .9, p.r * .7, -p.r * 1.1, -p.r * .9, 0, -p.r); x.fill(); x.restore(); } };
  requestAnimationFrame(pas);
})();
/* « Et votre date ? » : le calendrier tenu dans le bureau répond tout de suite */
(() => {
  const j = document.getElementById('jour-j'), l = document.getElementById('libre'), prises = window.FTR?.prises; if (!j) return;
  j.min = new Date().toLocaleDateString('en-CA');
  j.addEventListener('change', () => { l.textContent = !j.value || !prises ? '' : prises.includes(j.value) ? T('Ce jour-là est déjà pris. Écrivez-nous quand même, on cherche une solution.') : T('Ce jour-là est encore libre.'); });
})();
