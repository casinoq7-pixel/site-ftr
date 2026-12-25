/* Tout ce qui bouge : films muets, zoom dans le logo, apparitions, filtres, images en grand.
   Sans JavaScript, ou si le visiteur a demandé moins de mouvement, la page reste complète et fixe. */
(() => {
  const D = document, tous = (s, r = D) => [...r.querySelectorAll(s)], vif = D.documentElement.classList.contains('vif');

  /* ---- films : un film ne se charge et ne joue que s'il est à l'écran ---- */
  let arret = !vif || !!navigator.connection?.saveData;
  const visibles = new Set();
  const petit = Math.max(innerWidth, innerHeight) < 1000 || navigator.connection?.saveData; /* téléphone : fichiers 720p */
  const jouer = v => { if (arret) return; if (!v.src) { v.muted = true; v.src = petit && v.dataset.p ? v.dataset.p : v.clientWidth * devicePixelRatio > 2300 && v.dataset.g || v.dataset.src; } v.play().then(() => v.classList.add('vu')).catch(() => {}); };
  const films = tous('.mv').filter(v => !v.closest('.pan,.derriere'));
  const oeil = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { visibles.add(e.target); jouer(e.target); } else { visibles.delete(e.target); e.target.pause(); } }), { threshold: .3 });
  films.forEach(v => oeil.observe(v));
  /* ---- portes du devis : elles s'entrouvrent au passage (doigt) ou sous la souris, et le film joue derrière ---- */
  if (vif) { const survolable = matchMedia('(hover: hover)').matches; tous('.porte').forEach(p => { const v = p.querySelector('.mv'), va = o => { p.classList.toggle('ouverte', o); o ? jouer(v) : v.pause(); }; if (survolable) { p.addEventListener('pointerenter', () => va(true)); p.addEventListener('pointerleave', () => va(false)); p.addEventListener('focus', () => va(true)); p.addEventListener('blur', () => va(false)); } else new IntersectionObserver(e => va(e[0].isIntersecting), { threshold: .75 }).observe(p); }); }

  /* ---- accueil : une lettre après l'autre passe en couleur et en mouvement ---- */
  const split = D.querySelector('.split'); let actif = null, survol = false, splitVu = true;
  const activer = p => { if (p === actif) return; if (actif) { actif.classList.remove('on'); actif.querySelector('.mv').pause(); } actif = p; if (p) { p.classList.add('on'); jouer(p.querySelector('.mv')); } };
  if (split && vif) {
    const ps = tous('.pan', split); let i = -1, t = 0;
    new IntersectionObserver(e => { splitVu = e[0].isIntersecting; const v = actif?.querySelector('.mv'); if (v) splitVu ? jouer(v) : v.pause(); }, { threshold: .2 }).observe(split);
    const suivant = () => { i = (i + 1) % 3; activer(ps[i]); t = Date.now(); };
    setInterval(() => { if (split.dataset.ouvert && splitVu && !survol && !arret && !D.hidden && Date.now() - t > 4200) suivant(); }, 200);
    if (matchMedia('(hover: hover)').matches) ps.forEach((p, n) => { p.addEventListener('pointerenter', () => { survol = true; i = n; if (split.dataset.ouvert) activer(p); }); p.addEventListener('pointerleave', () => { survol = false; t = Date.now(); }); });
  }
  const boutons = tous('.pause'), dire = () => boutons.forEach(b => { b.setAttribute('aria-pressed', arret); b.setAttribute('aria-label', arret ? T('Relancer les vidéos') : T('Mettre les vidéos en pause')); });
  dire();
  boutons.forEach(b => b.addEventListener('click', () => { arret = !arret; D.documentElement.classList.toggle('stop', arret); dire(); if (arret) tous('.mv').forEach(v => v.pause()); else { visibles.forEach(jouer); if (actif && splitVu) jouer(actif.querySelector('.mv')); } }));

  /* ---- le logo : on entre dedans en faisant défiler ---- */
  const fen = D.querySelector('.fenetre');
  if (fen && vif) {
    fen.classList.add('zoom');
    const dit = fen.querySelector('.dit'), phrase = dit.textContent.trim().split(/ /); dit.textContent = '';
    const trou = fen.querySelector('.trou'), colle = fen.querySelector('.colle'), mots = phrase.map((m, i) => { const e = D.createElement('span'); e.textContent = m; if (i) dit.append(' '); dit.append(e); return e; });
    const tourne = fen.querySelector('.tourne'), echos = tous('.echos path', fen), pas = [-.012, -.026, -.042, -.06, .012, .028];
    const X = 741, Y = 520, R = 39; // le plus grand plein du logo, dans la lettre R : c'est là qu'on entre
    let vw, vh, prevu = 0;
    const dessiner = () => { prevu = 0; const b = fen.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight + 50) return;
      const p = Math.min(1, Math.max(0, -b.top / (b.height - vh))), z = Math.min(1, p / .56), s0 = Math.min(vw * .84, 1100) / 696, s1 = Math.hypot(vw, vh) / 2 / R;
      /* où en est le zoom, et où en sont ses échos, un peu en retard ou en avance */
      const vue = z => { z = Math.min(1, Math.max(0, z)); const k = z * z * (3 - 2 * z), s = s0 * (s1 / s0) ** k; return [k, s, X + (660 - X) * s0 * (1 - k) / s, Y + (502 - Y) * s0 * (1 - k) / s]; };
      const [k, s, cx, cy] = vue(z);
      tourne.setAttribute('transform', `rotate(${(-7 * Math.sin(Math.PI * k)).toFixed(2)} ${X} ${Y})`); fen.style.setProperty('--zoom', (1.32 - .32 * k + Math.max(0, p - .56) * .1).toFixed(3));
      echos.forEach((e, i) => { const [, t, a, b2] = vue(z + pas[i] * 2.4), r = t / s; e.setAttribute('transform', `translate(${cx - a * r} ${cy - b2 * r}) scale(${r})`); e.style.opacity = z <= 0 || z >= 1 ? 0 : Math.min(1, z * 9) * (i < 4 ? 1 - i * .2 : .8 - (i - 4) * .4); });
      trou.setAttribute('viewBox', `${cx - vw / 2 / s} ${cy - vh / 2 / s} ${vw / s} ${vh / s}`); trou.style.visibility = z >= 1 ? 'hidden' : '';
      const q = Math.max(0, (p - .52) / .36); fen.style.setProperty('--nuit', Math.min(.62, q * 2)); mots.forEach((m, i) => m.classList.toggle('lu', q > (i + .5) / mots.length)); };
    const mesurer = () => { vw = colle.clientWidth; vh = colle.clientHeight; dessiner(); };
    addEventListener('scroll', () => { prevu ||= requestAnimationFrame(dessiner); }, { passive: true }); addEventListener('resize', mesurer); mesurer();
    if (location.hash.length > 1) addEventListener('load', () => D.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
  }

  /* ---- apparitions ---- */
  if (vif) {
    const u = D.body.className, bas = innerHeight * .92, vus = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; vus.unobserve(e.target); e.target.classList.add('in'); setTimeout(() => e.target.classList.remove(...cl, 'in'), 2600); }), { rootMargin: '0px 0px -8% 0px' });
    const cl = ['r-3', 'r-f', 'r-r', 'r-l', 'r-b'];
    const poser = (sel, c) => tous(sel).forEach(e => { const r = e.getBoundingClientRect(); if (r.top < bas) return; e.style.setProperty('--i', [...e.parentNode.children].indexOf(e) % 5); e.classList.add(c); vus.observe(e); });
    /* titres : chaque mot sort de sa ligne */
    tous('main h2:not(.etape h2),.confiance h2,.index h2,.index h3,.choix h2,.etapes h2,.etapes h3,.remise h2,.faq h2,.offres h3,.appel h2,.h-mots h1,.tous h1,.jour h2').filter(t => !t.closest('.u-r,.textes,.offre,.merci')).forEach(t => {
      const m = t.textContent.split(/ /); t.textContent = ''; m.forEach((x, i) => { if (i) t.append(' '); const a = D.createElement('span'), b = D.createElement('span'); a.className = 'mo'; b.textContent = x; b.style.setProperty('--i', i); a.append(b); t.append(a); });
      const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); t.classList.add('dit-in'); } }, { rootMargin: '0px 0px -6% 0px' }); o.observe(t); });
    poser(u === 'u-r' ? '.etapes li' : '.etapes li,.offres li,.faq details,.index a', 'r-b');
    const fin = D.querySelector('.final'); if (fin) new IntersectionObserver(e => fin.classList.toggle('in', e[0].isIntersecting), { threshold: .45 }).observe(fin);
    poser('.projet>figure,.petites img,.vue', 'r-3');
    poser('.album figure', 'r-f'); poser('.tirage,.u-r .offres li', 'r-r');
    const n = D.querySelector('[data-compte]');
    if (n) new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); const fin = +n.dataset.compte, t0 = performance.now(); const pas = t => { const k = Math.min(1, (t - t0) / 900); n.textContent = Math.round(fin * k); if (k < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas); }, { threshold: .5 }).observe(n);
  }

  /* ---- projets : filtrer par lettre ---- */
  const filtres = tous('.filtres button');
  if (filtres.length) {
    const cartes = tous('.grille .carte');
    const ranger = () => { const v = cartes.filter(c => !c.hidden); cartes.forEach(c => c.classList.remove('grande')); v.forEach((c, i) => c.classList.toggle('grande', i % 3 === 0 && !(v.length % 3 === 2 && i === v.length - 2))); };
    const filtrer = f => { filtres.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); cartes.forEach(c => { c.hidden = !!f && c.dataset.u !== f; }); ranger(); const n = cartes.filter(c => !c.hidden).length; D.getElementById('combien').textContent = n > 1 ? T('{n} projets', { n }) : T('{n} projet', { n }); };
    ranger();
    filtres.forEach(b => b.addEventListener('click', () => {
      if (!vif || !D.startViewTransition) return filtrer(b.dataset.f);
      cartes.forEach((c, i) => { c.style.viewTransitionName = 'carte-' + i; });
      const t = D.startViewTransition(() => filtrer(b.dataset.f)); t.ready.catch(() => {}); t.finished.finally(() => cartes.forEach(c => { c.style.viewTransitionName = ''; }));
    }));
  }

  /* ---- images en grand ---- */
  const images = tous('.album img,.petites img,.tirage img:not(a img)');
  if (images.length && window.HTMLDialogElement) {
    const d = D.createElement('dialog'); d.className = 'ecran'; d.setAttribute('aria-label', T('Image en grand'));
    d.innerHTML = '<figure><img alt=""></figure><div><button type="button" data-v="-1" aria-label="' + T('Image précédente') + '">←</button><p aria-live="polite"></p><button type="button" data-v="1" aria-label="' + T('Image suivante') + '">→</button><button type="button" data-v="0">' + T('Fermer') + '</button></div>';
    D.body.append(d); const g = d.querySelector('img'), l = d.querySelector('p'); let n = 0;
    const voir = i => { n = (i + images.length) % images.length; const m = images[n]; g.src = m.srcset.split(', ').pop().split(' ')[0]; g.alt = m.alt; l.textContent = m.alt; };
    const ouvrir = i => { voir(i); d.showModal(); window.lenisFTR?.stop(); };
    images.forEach((m, i) => { m.dataset.zoom = ''; m.tabIndex = 0; m.setAttribute('role', 'button'); m.setAttribute('aria-label', T('Agrandir : {a}', { a: m.alt })); m.addEventListener('click', () => ouvrir(i)); m.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(i); } }); });
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (b) +b.dataset.v ? voir(n + +b.dataset.v) : d.close(); });
    d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') voir(n - 1); if (e.key === 'ArrowRight') voir(n + 1); });
    let x0 = null; g.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    g.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) voir(n + (dx < 0 ? 1 : -1)); x0 = null; });
    d.addEventListener('close', () => { window.lenisFTR?.start(); images[n].focus({ preventScroll: true }); });
  }
})();
