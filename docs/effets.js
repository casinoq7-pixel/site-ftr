/* Matière et souris : défilement souple, carte en relief, pellicule, curseur, inclinaisons. Rien ici n'est nécessaire pour lire le site. */
(() => {
  const D = document, tous = (s, r = D) => [...r.querySelectorAll(s)], H = D.documentElement;
  const vif = H.classList.contains('vif'), souris = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- carte −10 % : elle suit la souris ou le doigt, un appui la retourne ---- */
  const carte = D.getElementById('carte3d'), taches = [];
  if (carte) {
    const t = carte.querySelector('.tranche'); let rx = 0, ry = 0, cx = 0, cy = 0, tour = 0, pris = false, vue = false, bouge = 0, entree = vif ? -200 : 0;
    const poser = () => { const y = ry + tour + entree; t.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`; carte.style.setProperty('--x', (50 + ry * 3).toFixed(1) + '%'); carte.style.setProperty('--y', (50 - rx * 3).toFixed(1) + '%'); };
    const retourner = () => { tour += 180; if (!vif) poser(); };
    carte.addEventListener('click', () => { if (bouge < 12) retourner(); bouge = 0; });
    addEventListener('code-cree', () => { if ((tour / 180) % 2 === 0) retourner(); if (!souris) carte.scrollIntoView({ behavior: vif ? 'smooth' : 'instant', block: 'center' }); });
    if (vif) {
      const viser = e => { const r = carte.getBoundingClientRect(); cy = ((e.clientX - r.left) / r.width - .5) * 34; cx = -((e.clientY - r.top) / r.height - .5) * 26; pris = true; };
      let px = 0; carte.addEventListener('pointerdown', e => { px = e.clientX; bouge = 0; });
      carte.addEventListener('pointermove', e => { if (e.buttons || e.pointerType !== 'mouse') bouge = Math.max(bouge, Math.abs(e.clientX - px)); viser(e); });
      ['pointerleave', 'pointerup', 'pointercancel'].forEach(n => carte.addEventListener(n, e => { if (n !== 'pointerup' || e.pointerType !== 'mouse') pris = false; }));
      new IntersectionObserver(e => { vue = e[0].isIntersecting; }, { threshold: .25 }).observe(carte);
      let vt = 0; taches.push(ms => { if (!vue) return; if (!pris) { cy = Math.sin(ms / 1500) * 11; cx = Math.cos(ms / 1900) * 7; } rx += (cx - rx) * .09; ry += (cy - ry) * .09; entree += -entree * .055; vt += (tour - vt) * .1; const g = tour; tour = vt; poser(); tour = g; });
    }
  }
  if (!vif) return;

  /* ---- défilement souple à la souris ; au doigt, le téléphone fait déjà mieux ---- */
  let lenis = null;
  if (souris && window.Lenis) { lenis = new Lenis({ lerp: .11, anchors: { offset: -60 } }); taches.push(t => lenis.raf(t)); window.lenisFTR = lenis; }

  /* ---- barre du haut : elle s'efface en descendant, revient en montant ---- */
  const barre = D.querySelector('.barre'); let y0 = scrollY, vitesse = 0;
  taches.push(() => { const y = scrollY, d = y - y0; y0 = y; vitesse += (d - vitesse) * .12; if (barre && Math.abs(d) > 1) barre.classList.toggle('haut', d > 0 && y > 300 && !barre.contains(D.activeElement)); });

  /* ---- pellicule : deux rangées qui se croisent et s'emballent avec le défilement ---- */
  const pel = D.querySelector('.pellicule');
  if (pel) { const rs = tous('.rang>div', pel); let p = 0, vu = false; new IntersectionObserver(e => { vu = e[0].isIntersecting; }).observe(pel);
    taches.push(() => { if (!vu || H.classList.contains('stop')) return; p += .7 + Math.min(26, Math.abs(vitesse) * .55); rs.forEach((r, i) => { const m = r.scrollWidth / 2, x = p % m; r.style.transform = `translate3d(${i ? x - m : -x}px,0,0) skewX(${Math.max(-9, Math.min(9, vitesse * .28)).toFixed(2)}deg)`; }); }); }

  if (souris) {
    /* ---- curseur : un disque qui dit ce qui va se passer ---- */
    const c = D.createElement('div'); c.className = 'curseur'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<span></span>'; D.body.append(c);
    let x = -100, y = -100, tx = x, ty = y; const mot = c.firstChild;
    const dire = e => { const z = e?.closest?.('.pan,.carte,[data-zoom]'), m = !z ? '' : z.matches('.pan') ? 'Entrer' : z.matches('.carte') ? 'Voir' : 'Agrandir'; if (m) mot.textContent = m; c.classList.toggle('plein', !!m); };
    let att = 0; addEventListener('scroll', () => { if (tx > 0) att ||= setTimeout(() => { att = 0; dire(D.elementFromPoint(tx, ty)); }, 80); }, { passive: true });
    addEventListener('pointermove', e => { if (tx < 0) { x = e.clientX; y = e.clientY; } tx = e.clientX; ty = e.clientY; dire(e.target); }, { passive: true });
    D.addEventListener('pointerleave', () => c.classList.remove('plein'));
    taches.push(() => { x += (tx - x) * .2; y += (ty - y) * .2; c.style.transform = `translate3d(${x}px,${y}px,0)`; });

    /* ---- accueil : les lettres et les photos répondent à la souris ---- */
    tous('.pan').forEach(p => { const l = p.querySelector('.l'), ph = p.querySelector('.photo'); let a = 0, b = 0, ca = 0, cb = 0, actif = false;
      p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(); ca = (e.clientX - r.left) / r.width - .5; cb = (e.clientY - r.top) / r.height - .5; actif = true; }); p.addEventListener('pointerleave', () => { ca = cb = 0; });
      taches.push(() => { if (!actif || !p.parentNode.dataset.ouvert) return; a += (ca - a) * .1; b += (cb - b) * .1; l.style.transform = `perspective(700px) translate(${a * 34}px,${b * 26}px) rotateY(${a * 26}deg) rotateX(${-b * 20}deg)`; l.style.transformOrigin = '50% 50%'; ph.style.transform = `scale(1.05) translate(${-a * 1.8}%,${-b * 1.8}%)`; }); });

    /* ---- logos, cartes de projets : légère inclinaison ---- */
    tous('.confiance li,.vue').forEach(e => { e.addEventListener('pointermove', v => { const r = e.getBoundingClientRect(), a = (v.clientX - r.left) / r.width - .5, b = (v.clientY - r.top) / r.height - .5, f = e.matches('li') ? 26 : 5; (e.matches('li') ? e.firstChild : e).style.transform = `perspective(900px) rotateY(${a * f}deg) rotateX(${-b * f}deg)`; }); e.addEventListener('pointerleave', () => { (e.matches('li') ? e.firstChild : e).style.transform = ''; }); });
    /* ---- boutons aimantés ---- */
    tous('.gros,.voir,.copier').forEach(e => { e.addEventListener('pointermove', v => { const r = e.getBoundingClientRect(); e.style.translate = `${(v.clientX - r.left - r.width / 2) * .16}px ${(v.clientY - r.top - r.height / 2) * .28}px`; }); e.addEventListener('pointerleave', () => { e.style.translate = ''; }); });
  }

  const boucle = t => { taches.forEach(f => f(t)); requestAnimationFrame(boucle); }; requestAnimationFrame(boucle);
})();
