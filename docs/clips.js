/* Page clips : lettrages qui se posent par saccades, traits qui se dessinent, et le mur où chacun peut taguer. */
(() => {
  const D = document, vif = D.documentElement.classList.contains('vif'), tous = s => [...D.querySelectorAll(s)];
  if (vif) {
    const o = new IntersectionObserver(es => es.forEach(({ isIntersecting: v, target: t }) => { t.classList.toggle('loin', !v); if (v && !t.classList.contains('in')) { t.classList.add('in'); if (t.matches('.tag')) setTimeout(() => t.classList.add('fait'), 1100); } }), { rootMargin: '0px 0px -10% 0px' });
    D.fonts.ready.then(() => tous('.tag,.pose,.h-trait,.h-couronne,.h-eclair').forEach(e => o.observe(e)));
  }
  /* ---- le mur : feutre gras, un peu de bombe autour, des coulures quand on s'arrête ---- */
  const c = D.getElementById('mur'); if (!c) return; const x = c.getContext('2d'), t = c.parentNode; let k = 1, couleur = '#000000', p = null, W, H, arret = 0;
  const taille = () => { const w = c.clientWidth, h = c.clientHeight; if (w === W) return; const garde = W ? D.createElement('canvas') : null; if (garde) { garde.width = c.width; garde.height = c.height; garde.getContext('2d').drawImage(c, 0, 0); } k = Math.min(devicePixelRatio, 2); W = w; H = h; c.width = w * k; c.height = h * k; if (garde) x.drawImage(garde, 0, 0, c.width, c.height); x.scale(k, k); x.lineCap = x.lineJoin = 'round'; }; taille(); addEventListener('resize', taille);
  const ou = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const bruit = (a, b, r, n) => { x.fillStyle = couleur; for (let i = 0; i < n; i++) { const g = Math.random() * 6.3, d = r * (.8 + Math.random() * Math.random() * 2.2); x.globalAlpha = .25 + Math.random() * .5; x.beginPath(); x.arc(a + Math.cos(g) * d, b + Math.sin(g) * d, Math.random() * 1.7 + .3, 0, 7); x.fill(); } x.globalAlpha = 1; };
  const coule = (a, b, r) => { const l = 26 + Math.random() * 90, e = r * .3, col = couleur; let y = 0; const pas = () => { y += 1.6; x.strokeStyle = col; x.lineWidth = e * (1 - y / l * .35); x.beginPath(); x.moveTo(a, b + y - 2); x.lineTo(a, b + y); x.stroke(); if (y < l) requestAnimationFrame(pas); }; pas(); };
  const gros = () => Math.max(13, W * .017);
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); t.classList.add('commence'); p = ou(e); arret = Date.now(); x.fillStyle = couleur; x.beginPath(); x.arc(p[0], p[1], gros() / 2, 0, 7); x.fill(); bruit(...p, gros() * .6, 18); });
  c.addEventListener('pointermove', e => { if (!p) return; for (const v of e.getCoalescedEvents?.() || [e]) { const q = ou(v), d = Math.hypot(q[0] - p[0], q[1] - p[1]); x.strokeStyle = couleur; x.lineWidth = gros() * Math.max(.55, 1.1 - d / 90); x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); if (Math.random() < .35) bruit(...q, gros() * .6, 5); if (d > 2) { if (Date.now() - arret > 260 && Math.random() < .6) coule(...p, gros()); arret = Date.now(); } p = q; } });
  ['pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, () => { if (p && Date.now() - arret > 180) coule(...p, gros()); p = null; }));
  const bs = tous('.bombes [data-c]'); bs.forEach(b => b.addEventListener('click', () => { couleur = b.dataset.c; bs.forEach(z => z.setAttribute('aria-pressed', z === b)); }));
  D.querySelector('.effacer').addEventListener('click', () => { x.clearRect(0, 0, W, H); t.classList.remove('commence'); });
})();
