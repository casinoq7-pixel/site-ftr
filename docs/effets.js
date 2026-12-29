/* Matière et souris : défilement souple, carte en relief, pellicule, curseur, inclinaisons. Rien ici n'est nécessaire pour lire le site. */
(() => {
  const D = document, tous = (s, r = D) => [...r.querySelectorAll(s)], H = D.documentElement;
  const U = () => Math.max(1, innerWidth / 2100), vif = H.classList.contains('vif'), souris = matchMedia('(hover: hover) and (pointer: fine)').matches;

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
  /* ---- accueil : la barre est posée sur les photos, puis devient blanche ---- */
  if (D.body.matches('.accueil')) { const b = D.getElementById('barre'), f = () => b.classList.toggle('pleine', scrollY > innerHeight * .55); addEventListener('scroll', f, { passive: true }); f(); }
  if (!vif) return;

  /* ---- défilement souple à la souris ; au doigt, le téléphone fait déjà mieux ---- */
  let lenis = null;
  if (souris && window.Lenis) { lenis = new Lenis({ lerp: .11, anchors: { offset: -(innerWidth < 1000 ? 68 : 88) * U() } }); taches.push(t => lenis.raf(t)); window.lenisFTR = lenis; }

  /* ---- barre du haut : elle s'efface en descendant, revient en montant ---- */
  const barre = D.querySelector('.barre'); let y0 = scrollY, vitesse = 0;
  taches.push(() => { const y = scrollY, d = y - y0; y0 = y; vitesse += (d - vitesse) * .12; if (barre && Math.abs(d) > 1) barre.classList.toggle('haut', d > 0 && y > 300 && !barre.matches(':focus-within:has(:focus-visible)')); });

  /* ---- logos clients : le tapis accélère avec le défilement et s'arrête sous la souris ---- */
  const tapis = D.querySelector('.tapis ul'), roule = tapis?.getAnimations()[0];
  if (roule) { let r = 1, dit = 1, dessus = false; tapis.addEventListener('pointerenter', e => { dessus = e.pointerType === 'mouse'; }); tapis.addEventListener('pointerleave', () => { dessus = false; }); taches.push(() => { r += ((dessus ? .12 : 1 + Math.min(9, Math.abs(vitesse) * .16)) - r) * .08; if (Math.abs(r - dit) > .04) { dit = r; roule.playbackRate = r; } }); }

  /* ---- pellicule : deux rangées qui se croisent et s'emballent avec le défilement ---- */
  const pel = D.querySelector('.pellicule');
  if (pel) { const rs = tous('.rang>div', pel); let p = 0, vu = false; new IntersectionObserver(e => { vu = e[0].isIntersecting; }).observe(pel);
    taches.push(() => { if (!vu || H.classList.contains('stop')) return; p += .7 + Math.min(26, Math.abs(vitesse) * .55); rs.forEach((r, i) => { const m = r.scrollWidth / 2, x = p % m; r.style.transform = `translate3d(${i ? x - m : -x}px,0,0) skewX(${Math.max(-3, Math.min(3, vitesse * .1)).toFixed(2)}deg)`; }); }); }

  if (souris) {
    /* ---- viseur : les quatre coins d'un autofocus se posent sur ce qu'on peut ouvrir ---- */
    const v = D.createElement('div'); v.className = 'viseur'; v.setAttribute('aria-hidden', 'true'); v.innerHTML = '<i></i><i></i><i></i><i></i>'; D.body.append(v);
    const coins = [...v.children], C = coins.map(() => [0, 0, 0, 0]); let mx = -1, my = -1, cible = null, marge = 14;
    const trouver = e => { const z = e?.closest?.('.pan,.carte,[data-zoom],.autres a'), n = !z ? null : z.matches('.pan,.autres a') ? z.querySelector('.l') : z.matches('.carte') ? z.querySelector('.vue') : z; if (n === cible) return; if (n && !v.classList.contains('net')) C.forEach(c => { c[0] = mx; c[1] = my; c[2] = c[3] = 0; }); cible = n; marge = (z?.matches('.pan') ? 26 : z?.matches('.autres a') ? 18 : -12) * U(); v.classList.toggle('net', !!n); };
    let att = 0; addEventListener('scroll', () => { if (mx >= 0) att ||= setTimeout(() => { att = 0; trouver(D.elementFromPoint(mx, my)); }, 80); }, { passive: true });
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; trouver(e.target); }, { passive: true }); D.addEventListener('pointerleave', () => trouver(null));
    taches.push(() => { if (!cible) return; const r = cible.getBoundingClientRect(), B = [[r.left - marge, r.top - marge], [r.right + marge, r.top - marge], [r.right + marge, r.bottom + marge], [r.left - marge, r.bottom + marge]];
      C.forEach((c, i) => { for (const a of [0, 1]) { c[a + 2] = (c[a + 2] + (B[i][a] - c[a]) * .16) * .66; c[a] += c[a + 2]; } coins[i].style.transform = `translate3d(${c[0]}px,${c[1]}px,0) rotate(${i * 90}deg)`; }); });

    /* ---- « Ce qu'on propose » : une photo de l'univers suit la souris ---- */
    const idx = D.querySelector('.index'); if (idx) { const o = D.createElement('div'); o.className = 'volant'; o.setAttribute('aria-hidden', 'true'); tous('.pan').forEach(p => { const m = p.querySelector('img').cloneNode(); m.removeAttribute('fetchpriority'); m.loading = 'lazy'; m.sizes = '60vw'; m.dataset.u = p.className.match(/p-(.)/)[1]; o.append(m); }); D.body.append(o);
      let a = 0, b = 0, ta = 0, tb = 0; const vers = e => { ta = innerWidth * (.62 + .1 * e.clientX / innerWidth); tb = e.clientY - o.offsetHeight / 2; };
      tous('a', idx).forEach(l => { l.addEventListener('pointerenter', e => { vers(e); if (!o.classList.contains('net')) { a = ta; b = tb; } o.classList.add('net'); tous('img', o).forEach(m => m.classList.toggle('on', m.dataset.u === l.dataset.u)); }); l.addEventListener('pointermove', vers); }); idx.addEventListener('pointerleave', () => o.classList.remove('net')); addEventListener('scroll', () => { if (o.classList.contains('net') && !D.elementFromPoint(mx, my)?.closest('.index a')) o.classList.remove('net'); }, { passive: true });
      taches.push(() => { if (!o.classList.contains('net')) return; const d = ta - a; a += d * .13; b += (tb - b) * .13; o.style.transform = `translate3d(${a}px,${b}px,0) rotate(${Math.max(-9, Math.min(9, d * .05)).toFixed(2)}deg)`; }); }

    /* ---- accueil : les lettres et les photos répondent à la souris ---- */
    tous('.pan').forEach(p => { const l = p.querySelector('.l'), ph = p.querySelector('.photo'); let a = 0, b = 0, ca = 0, cb = 0, actif = false;
      p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(); ca = (e.clientX - r.left) / r.width - .5; cb = (e.clientY - r.top) / r.height - .5; actif = true; }); p.addEventListener('pointerleave', () => { ca = cb = 0; });
      taches.push(() => { if (!actif || !p.parentNode.dataset.ouvert) return; a += (ca - a) * .1; b += (cb - b) * .1; l.style.transform = `perspective(700px) translate(${a * 34}px,${b * 26}px) rotateY(${a * 26}deg) rotateX(${-b * 20}deg)`; l.style.transformOrigin = '50% 50%'; ph.style.transform = `scale(1.05) translate(${-a * 1.8}%,${-b * 1.8}%)`; }); });

    /* ---- cartes de projets : légère inclinaison ---- */
    tous('.vue').forEach(e => { e.addEventListener('pointermove', v => { const r = e.getBoundingClientRect(), a = (v.clientX - r.left) / r.width - .5, b = (v.clientY - r.top) / r.height - .5; e.style.transform = `perspective(900px) rotateY(${a * 5}deg) rotateX(${-b * 5}deg)`; }); e.addEventListener('pointerleave', () => { e.style.transform = ''; }); });
    /* ---- boutons aimantés ---- */
    tous('.gros,.voir,.copier').forEach(e => { e.addEventListener('pointermove', v => { const r = e.getBoundingClientRect(); e.style.translate = `${(v.clientX - r.left - r.width / 2) * .16}px ${(v.clientY - r.top - r.height / 2) * .28}px`; }); e.addEventListener('pointerleave', () => { e.style.translate = ''; }); });
  }

  const boucle = t => { taches.forEach(f => f(t)); requestAnimationFrame(boucle); }; requestAnimationFrame(boucle);
})();
