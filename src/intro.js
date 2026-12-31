/* Ouverture, sur fond noir : le tracé se dessine, les films défilent dans le logo, le blanc le remplit. Le logo attend alors un geste
   (souris dessus, clic, doigt, molette, clavier), et s'ouvre en trois. Sans geste, il s'ouvre seul au bout de deux secondes et demie.
   Chaque lettre part de son morceau du logo et prend sa forme pendant qu'elle s'écarte. */
(() => {
  const split = document.querySelector('.split'); if (!split) return;
  const pret = () => { split.dataset.pret = 1; }, corps = document.body;
  if (!corps.classList.contains('nuit')) { pret(); split.dataset.glace = split.dataset.ouvert = 1; return; } // la page l'a décidé toute seule (vues/accueil.mjs)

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

  const larges = [...split.querySelectorAll('.pan .l')].map(l => +l.dataset.w), ecart = 34, v = S.width * .84 / (larges.reduce((a, b) => a + b) + 2 * ecart), K = .4;
  split.querySelectorAll('.pan').forEach((p, i) => {
    const l = p.querySelector('.l'), r = l.getBoundingClientRect(), x = +l.dataset.x, w = +l.dataset.w, e = w * u / r.width, dx = x0 + (x - 312) * u - (r.left - S.left), dy = y0 - (r.top - S.top);
    l.style.zIndex = 3;
    /* sur téléphone les lettres s'empilent : elles prennent d'abord leur forme côte à côte, puis rejoignent chacune sa ligne */
    if (lignes) {
      const fx = S.width * .08 + (larges.slice(0, i).reduce((a, b) => a + b, 0) + i * ecart) * v - (r.left - S.left);
      joue(l, [{ translate: `0 ${dy}px`, easing: 'cubic-bezier(.6,0,.4,1)' }, { translate: `0 ${dy + 124 * (u - v)}px`, offset: K, easing: ouvre }, { translate: '0 0' }], T2, D);
      joue(l, [{ transform: `translate(${dx}px,0) scale(${e})`, easing: 'cubic-bezier(.6,0,.4,1)' }, { transform: `translate(${fx}px,0) scale(${w * v / r.width})`, offset: K, easing: ouvre }, { transform: 'none' }], T2, D);
    } else joue(l, [{ transform: `translate(${dx}px,${dy}px) scale(${e})` }, { transform: 'none' }], T2, D, ouvre);
    const f = l.querySelector('.fini'), de = l.dataset.de, vers = l.dataset.vers.match(/-?[\d.]+/g).map(Number);
    f.dataset.fin = f.getAttribute('d'); // la forme exacte, pour le verre
    formes.push({ f, fin: f.getAttribute('d'), nb: de.match(/-?[\d.]+/g).map(Number), vers, trous: de.split(/-?[\d.]+/), a: joue(l, [{ outlineColor: 'transparent' }, { outlineColor: 'transparent' }], T2, D * (lignes ? K : .86), lignes ? 'cubic-bezier(.6,0,.4,1)' : ouvre) });
    const ph = p.querySelector('.photo');
    joue(ph, [{ clipPath: i % 2 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], T2 + 200 + plus, 1150, ouvre);
    joue(ph.querySelector('img'), [{ scale: 1.5 }, { scale: 1 }], T2 + 200 + plus, 1650, 'cubic-bezier(.2,.7,.1,1)');
    p.querySelectorAll('.mots span').forEach((m, k) => joue(m, [{ translate: '0 115%' }, { translate: '0 0' }], T2 + 860 + plus + i * 60 + k * 90, 700, pose));
  });
  /* la nuit se lève pendant que les trois cadres apparaissent, et les lettres deviennent du verre en se posant */
  const jour = getComputedStyle(document.documentElement).backgroundColor;
  joue(split, [{ backgroundColor: '#000' }, { backgroundColor: jour }], T2 + 420 + plus, 900, 'ease-in-out').effect.updateTiming({ fill: 'both' }); // sans « both », le noir de la page revient avant la fin
  const glace = joue(split.querySelector('.trio'), [{ outlineColor: 'transparent' }, { outlineColor: 'transparent' }], T2, D * .86); glace.onfinish = () => { split.dataset.glace = 1; };
  const der = joue(split, [{ outlineColor: 'transparent' }, { outlineColor: 'transparent' }], T2, D + 900);

  let fini = false; window.introFTR = A;
  const dessiner = () => {
    if (fini) return;
    for (const m of formes) { const t = m.a.effect.getComputedTiming().progress ?? 1; if (t === m.t) continue; m.t = t; m.f.setAttribute('d', m.trous.map((s, i) => i < m.nb.length ? s + (m.nb[i] + (m.vers[i] - m.nb[i]) * t).toFixed(2) : s).join('')); }
    requestAnimationFrame(dessiner);
  };
  dessiner();
  const finir = () => { if (fini) return; fini = true; etape = 2; o.remove(); A.forEach(a => a.finish()); formes.forEach(m => m.f.setAttribute('d', m.fin)); corps.classList.remove('nuit'); corps.classList.add('leve'); window.lenisFTR?.start(); split.dataset.glace = 1; split.dataset.ouvert = 1; split.dispatchEvent(new Event('ouvert')); setTimeout(() => split.removeEventListener('click', retenir, true), 450); };
  der.onfinish = finir;
  /* le logo entier attend un geste. Un geste fait avant compte aussi : dans ce cas, il s'ouvre sans attendre. */
  let etape = 0, voulu = false, seul = 0; const retenir = e => { e.preventDefault(); e.stopPropagation(); }; split.addEventListener('click', retenir, true); split.classList.add('attend');
  const ouvrir = () => { if (etape !== 1) return; etape = 1.5; clearTimeout(seul); o.remove(); /* jusqu'ici, le logo d'une seule pièce couvrait les trois morceaux */ split.classList.remove('attend'); A.forEach(a => { if (a.playState === 'paused') a.play(); }); };
  joue(split, [{ outlineColor: 'transparent' }, { outlineColor: 'transparent' }], 0, T2 - 40).onfinish = () => { if (fini) return; split.dispatchEvent(new Event('pause-logo')); if (voulu) { o.remove(); etape = 1.5; split.classList.remove('attend'); return; }
    etape = 1; A.forEach(a => { if (a.playState === 'running') { a.pause(); a.currentTime = T2 - 1; } }); seul = setTimeout(ouvrir, 2500); };
  const geste = () => { if (etape === 0) voulu = true; else if (etape === 1) ouvrir(); else finir(); };
  let vu = -1e3; ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, v => { const t = v.timeStamp; if (!fini && t - vu > 500) geste(); vu = t; }, { passive: true }));
  /* la souris qui bouge sur le logo suffit */
  addEventListener('pointermove', e => { if (etape !== 1 || e.pointerType === 'touch') return; if (Math.abs(e.clientX - S.left - S.width / 2) < W / 2 && Math.abs(e.clientY - S.top - y0 - 124 * u) < 124 * u) ouvrir(); }, { passive: true });
})();
