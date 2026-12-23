/* Ouverture : le tracé se dessine, les films défilent dans le logo, puis il s'ouvre en trois. Un geste suffit pour la passer. */
(() => {
  const split = document.querySelector('.split'); if (!split) return;
  const pret = () => { split.dataset.pret = 1; }, vif = document.documentElement.classList.contains('vif');
  const interne = document.referrer.startsWith(location.origin) && /(mariages|entreprises|clips|projets)\.html/.test(document.referrer);
  if (!vif || interne || location.hash.length > 1 || !split.animate) { pret(); split.dataset.ouvert = 1; return; }

  const S = split.getBoundingClientRect(), W = Math.min(S.width * .8, 760), u = W / 696, x0 = (S.width - W) / 2, y0 = (S.height - 248 * u) / 2 - 10;
  const logo = split.querySelector('.coupe').getAttribute('d'), traits = document.querySelectorAll('.trou-source path');
  const o = document.createElement('div'); o.className = 'intro';
  const vues = [...document.querySelectorAll('.pan img')].map(i => i.currentSrc || i.src).concat(['ifma-040-900', 'dashit-016-900', 'tek7-032-900'].map(n => `img/${n}.webp`));
  o.innerHTML = `<div class="eclats">${vues.map(v => `<img src="${v}" alt="">`).join('')}</div><svg viewBox="${312 - x0 / u} ${378 - y0 / u} ${S.width / u} ${S.height / u}" preserveAspectRatio="none"><path class="noir" fill-rule="evenodd" d="M-9000-9000H11000V11000H-9000Z${logo}"/>${[...logo.matchAll(/M[^Z]+Z/g)].map(m => `<path class="trait" pathLength="1" d="${m[0]}"/>`).join('')}</svg>`;
  split.append(o); pret();

  const T1 = 1500, D = 1050, vite = 'cubic-bezier(.76,0,.12,1)', elan = 'cubic-bezier(.7,-.12,.12,1.06)', A = [];
  const joue = (e, k, delay, duration, easing = 'linear') => { const a = e.animate(k, { delay, duration, easing, fill: 'backwards' }); A.push(a); return a; };
  o.querySelectorAll('.trait').forEach((t, i) => joue(t, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], i * 90, 620, 'cubic-bezier(.5,0,.1,1)'));
  const im = [...o.querySelectorAll('.eclats img')];
  im.forEach((m, i) => { const a = 560 + i * 135; joue(m, [{ opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1.2, offset: .02 }, { opacity: 1, scale: 1.05 }], a, i === im.length - 1 ? T1 - a : 420); });
  joue(o, [{ opacity: 1 }, { opacity: 1 }], 0, T1).onfinish = () => o.remove();
  split.querySelectorAll('.pan').forEach((p, i) => {
    const l = p.querySelector('.l'), r = l.getBoundingClientRect(), x = +l.dataset.x, w = +l.dataset.w, d = T1 + 160 + i * 45;
    p.style.overflow = 'visible'; l.style.zIndex = 3;
    joue(l, [{ transform: `translate(${x0 + (x - 312) * u - (r.left - S.left)}px,${y0 - (r.top - S.top)}px) scale(${w * u / r.width})` }, { transform: 'none' }], d, D, elan);
    joue(l, [{ color: '#fbe563' }, { color: '#fff' }], d + 200, 600);
    joue(l.querySelector('.coupe'), [{ opacity: 1 }, { opacity: 1, offset: .99 }, { opacity: 0 }], d, 200);
    joue(l.querySelector('.fini'), [{ opacity: 0 }, { opacity: 1 }], d, 190);
    const ph = p.querySelector('.photo');
    joue(ph, [{ clipPath: i % 2 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], d + 120, D, vite);
    joue(ph.querySelector('img'), [{ scale: 1.5 }, { scale: 1 }], d + 120, D + 500, 'cubic-bezier(.2,.7,.1,1)');
    p.querySelectorAll('.mots span').forEach((m, k) => joue(m, [{ translate: '0 115%' }, { translate: '0 0' }], d + 760 + k * 90, 700, 'cubic-bezier(.2,.8,.2,1)'));
  });
  joue(split.querySelector('.signature'), [{ opacity: 0, translate: '-30px 0' }, { opacity: 1, translate: '0 0' }], T1 + 900, 600, 'cubic-bezier(.2,.8,.2,1)');
  const der = joue(split.querySelector('.vers'), [{ opacity: 0, translate: '30px 0' }, { opacity: 1, translate: '0 0' }], T1 + 900, 700, 'cubic-bezier(.2,.8,.2,1)');
  let fini = false; window.introFTR = A;
  const finir = () => { if (fini) return; fini = true; o.remove(); A.forEach(a => a.finish()); split.querySelectorAll('.pan').forEach(p => { p.style.overflow = ''; }); split.dataset.ouvert = 1; };
  der.onfinish = finir; ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, finir, { once: true, passive: true }));
})();
