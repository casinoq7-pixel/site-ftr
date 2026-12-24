/* Ouverture : le tracé se dessine, les films défilent dans le logo, le jaune le remplit, puis il s'ouvre en trois.
   Chaque lettre part de son morceau du logo et prend sa forme pendant qu'elle s'écarte. Un geste suffit pour la passer. */
(() => {
  const split = document.querySelector('.split'); if (!split) return;
  const pret = () => { split.dataset.pret = 1; }, vif = document.documentElement.classList.contains('vif');
  /* on vient d'une autre page du site, ou de l'autre langue : pas d'ouverture */
  const page = a => a.replace(/[?#].*$/, '').replace(/^.*\//, '') || 'index.html', dossier = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, ''), interne = document.referrer.startsWith(dossier) && page(document.referrer) !== page(location.href);
  if (!vif || interne || location.hash.length > 1 || !split.animate) { pret(); split.dataset.ouvert = 1; return; }

  const S = split.getBoundingClientRect(), W = Math.min(S.width * .8, Math.max(760, S.width * .36)), u = W / 696, x0 = (S.width - W) / 2, y0 = (S.height - 248 * u) / 2 - 10, lignes = S.width < 760;
  const logo = split.dataset.logo;
  const o = document.createElement('div'); o.className = 'intro';
  const vues = [...document.querySelectorAll('.pan img')].map(i => i.currentSrc || i.src).concat(['ifma-040-900', 'dashit-016-900', 'tek7-032-900'].map(n => `img/${n}.webp`));
  o.innerHTML = `<div class="eclats">${vues.map(v => `<img src="${v}" alt="">`).join('')}</div><span class="plein"></span><svg viewBox="${312 - x0 / u} ${378 - y0 / u} ${S.width / u} ${S.height / u}" preserveAspectRatio="none"><path class="noir" fill-rule="evenodd" d="M-9000-9000H11000V11000H-9000Z${logo}"/>${[...logo.matchAll(/M[^Z]+Z/g)].map(m => `<path class="trait" pathLength="1" d="${m[0]}"/>`).join('')}</svg>`;
  split.append(o); pret();

  /* T1 : le logo est plein, les trois morceaux prennent sa place ; T2 : il s'ouvre */
  const T1 = 1480, T2 = 1600, plus = lignes ? 260 : 0, D = 1150 + plus, ouvre = 'cubic-bezier(.66,0,.12,1)', pose = 'cubic-bezier(.2,.8,.2,1)', A = [], formes = [];
  const joue = (e, k, delay, duration, easing = 'linear') => { const a = e.animate(k, { delay, duration, easing, fill: 'backwards' }); A.push(a); return a; };
  o.querySelectorAll('.trait').forEach((t, i) => joue(t, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], i * 90, 620, 'cubic-bezier(.5,0,.1,1)'));
  const im = [...o.querySelectorAll('.eclats img')];
  im.forEach((m, i) => { const a = 560 + i * 125; joue(m, [{ opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1.2, offset: .02 }, { opacity: 1, scale: 1.05 }], a, i === im.length - 1 ? T1 - a : 420); });
  const lx = 100 * x0 / S.width, plein = v => ({ clipPath: `inset(0 ${100 - lx - v * (100 - 2 * lx)}% 0 0)` });
  joue(o.querySelector('.plein'), [plein(0), plein(1)], T1 - 420, 420, 'cubic-bezier(.6,0,.2,1)');
  joue(o, [{ opacity: 1 }, { opacity: 1 }], 0, T1).onfinish = () => o.remove();

  const larges = [...split.querySelectorAll('.pan .l')].map(l => +l.dataset.w), ecart = 34, v = S.width * .84 / (larges.reduce((a, b) => a + b) + 2 * ecart), K = .4;
  split.querySelectorAll('.pan').forEach((p, i) => {
    const l = p.querySelector('.l'), r = l.getBoundingClientRect(), x = +l.dataset.x, w = +l.dataset.w, e = w * u / r.width, dx = x0 + (x - 312) * u - (r.left - S.left), dy = y0 - (r.top - S.top);
    p.style.overflow = 'visible'; l.style.zIndex = 3;
    /* sur téléphone les lettres s'empilent : elles prennent d'abord leur forme côte à côte, puis rejoignent chacune sa ligne */
    if (lignes) {
      const fx = S.width * .08 + (larges.slice(0, i).reduce((a, b) => a + b, 0) + i * ecart) * v - (r.left - S.left);
      joue(l, [{ translate: `0 ${dy}px`, easing: 'cubic-bezier(.6,0,.4,1)' }, { translate: `0 ${dy + 124 * (u - v)}px`, offset: K, easing: ouvre }, { translate: '0 0' }], T2, D);
      joue(l, [{ transform: `translate(${dx}px,0) scale(${e})`, easing: 'cubic-bezier(.6,0,.4,1)' }, { transform: `translate(${fx}px,0) scale(${w * v / r.width})`, offset: K, easing: ouvre }, { transform: 'none' }], T2, D);
    } else joue(l, [{ transform: `translate(${dx}px,${dy}px) scale(${e})` }, { transform: 'none' }], T2, D, ouvre);
    if (i) joue(l, [{ color: '#fbe563' }, { color: '#fff' }], T2 + 560 + plus, 460); else l.style.color = '#fbe563';
    const f = l.querySelector('.fini'), de = l.dataset.de, vers = l.dataset.vers.match(/-?[\d.]+/g).map(Number);
    formes.push({ f, fin: f.getAttribute('d'), nb: de.match(/-?[\d.]+/g).map(Number), vers, trous: de.split(/-?[\d.]+/), a: joue(l, [{ outlineColor: 'transparent' }, { outlineColor: 'transparent' }], T2, D * (lignes ? K : .86), lignes ? 'cubic-bezier(.6,0,.4,1)' : ouvre) });
    const ph = p.querySelector('.photo');
    joue(ph, [{ clipPath: i % 2 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], T2 + 200 + plus, 1150, ouvre);
    joue(ph.querySelector('img'), [{ scale: 1.5 }, { scale: 1 }], T2 + 200 + plus, 1650, 'cubic-bezier(.2,.7,.1,1)');
    p.querySelectorAll('.mots span').forEach((m, k) => joue(m, [{ translate: '0 115%' }, { translate: '0 0' }], T2 + 860 + plus + i * 60 + k * 90, 700, pose));
  });
  const der = joue(document.querySelector('.socle'), [{ opacity: 0, translate: '0 100%' }, { opacity: 1, translate: '0 0' }], T2 + 1050 + plus, 600, pose);

  let fini = false; window.introFTR = A;
  const dessiner = () => {
    if (fini) return;
    for (const m of formes) { const t = m.a.effect.getComputedTiming().progress ?? 1; if (t === m.t) continue; m.t = t; m.f.setAttribute('d', m.trous.map((s, i) => i < m.nb.length ? s + (m.nb[i] + (m.vers[i] - m.nb[i]) * t).toFixed(2) : s).join('')); }
    requestAnimationFrame(dessiner);
  };
  dessiner();
  const finir = () => { if (fini) return; fini = true; o.remove(); A.forEach(a => a.finish()); formes.forEach(m => m.f.setAttribute('d', m.fin)); split.querySelectorAll('.pan').forEach(p => { p.style.overflow = ''; p.querySelector('.l').style.color = ''; }); split.dataset.pose = 1; split.dataset.ouvert = 1; setTimeout(() => delete split.dataset.pose, 1500); };
  der.onfinish = finir; ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, finir, { once: true, passive: true }));
})();
