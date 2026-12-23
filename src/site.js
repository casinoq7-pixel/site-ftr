(() => {
  const $ = i => document.getElementById(i), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---- le logo arrive entier, puis s'ouvre en trois ---- */
  const split = document.querySelector('.split');
  if (split && split.animate) {
    const interne = document.referrer && document.referrer.startsWith(location.origin) && /(mariages|entreprises|clips)\.html/.test(document.referrer);
    let fini = calme || interne || location.hash.length > 1, anims = [];
    if (!fini) {
      const S = split.getBoundingClientRect(), W = Math.min(S.width * .76, 660), u = W / 696, x0 = (S.width - W) / 2, y0 = (S.height - 248 * u) / 2 - 10;
      const T = 2300, a = .43, ease = 'cubic-bezier(.75,0,.15,1)'; // le logo tient jusqu'à 43 % du temps, puis s'ouvre
      split.querySelectorAll('.pan').forEach(p => {
        const l = p.querySelector('.l'), r = l.getBoundingClientRect(), x = +l.dataset.x, w = +l.dataset.w, e = w * u / r.width;
        const f = `translate(${x0 + (x - 312) * u - (r.left - S.left)}px,${y0 - (r.top - S.top)}px) scale(${e})`;
        p.style.overflow = 'visible';
        anims.push(l.animate([{ transform: f }, { transform: f, offset: a, easing: ease }, { transform: 'none' }], { duration: T }));
        l.style.zIndex = 3;
        anims.push(p.querySelector('.photo').animate([{ opacity: 0 }, { opacity: 0, offset: a, easing: ease }, { opacity: 1 }], { duration: T }));
        anims.push(p.querySelector('.mots').animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], { duration: T }));
      });
      const s = split.querySelector('.signature'), n = s.firstElementChild, r = n.getBoundingClientRect(), k = 704 * u / r.width;
      const g = `translate(${x0 + 3 * u - (r.left - S.left)}px,${y0 + 259 * u - (r.top - S.top)}px) scale(${k})`;
      n.style.transformOrigin = '0 0'; s.style.zIndex = 4;
      anims.push(n.animate([{ transform: g }, { transform: g, offset: a, easing: ease }, { transform: 'none' }], { duration: T }));
      anims.push(split.querySelector('.vers').animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], { duration: T }));
      anims.push(split.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)', offset: .24, easing: 'linear' }, { clipPath: 'inset(0 0 0 0)' }], { duration: T, easing: 'cubic-bezier(.6,0,.2,1)' }));
      const finir = () => { if (fini) return; fini = true; anims.forEach(x => x.finish()); split.querySelectorAll('.pan').forEach(p => p.style.overflow = ''); };
      anims[0].onfinish = finir;
      ['wheel', 'touchmove', 'keydown'].forEach(e => addEventListener(e, finir, { once: true, passive: true }));
    }
    /* au doigt, pas de survol : chaque univers prend la couleur à son tour */
    if (!calme && matchMedia('(hover: none)').matches) {
      const ps = [...split.querySelectorAll('.pan')]; let i = -1, vu = true;
      new IntersectionObserver(e => { vu = e[0].isIntersecting; }).observe(split);
      setInterval(() => { if (!fini || !vu || document.hidden) return; ps[i]?.classList.remove('on'); i = (i + 1) % 3; ps[i].classList.add('on'); }, 2600);
    }
  }

  /* ---- presse-papiers ---- */
  const copier = async (t, b, ok) => { const avant = b.dataset.t ||= b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = ok; } catch { b.textContent = 'Copie bloquée, sélectionnez le texte'; } setTimeout(() => { b.textContent = avant; }, 2500); };

  /* ---- codes ---- */
  const f = $('demande'), promos = f.dataset.promos.split(','), remise = f.dataset.remise, champ = $('code'), etat = $('etat-code');
  const lire = v => { const c = v.trim().toUpperCase().replace(/\s+/g, '-'); return !c ? null : promos.includes(c) ? { c, m: `Code promo noté : −${remise} % sur votre premier projet.` } : /^AMI-[A-Z]{2,}(-[A-Z]+)*$/.test(c) ? { c, m: `Parrainage noté : −${remise} % sur votre premier projet.` } : { c, faux: true, m: 'On ne reconnaît pas ce code. Vérifiez-le, ou laissez la case vide.' }; };
  const verifier = () => { const r = lire(champ.value); etat.textContent = r ? r.m : ''; champ.setAttribute('aria-invalid', !!r?.faux); return r; };
  champ.addEventListener('change', verifier);
  const recu = new URLSearchParams(location.search).get('code');
  if (recu) { champ.value = recu.slice(0, 40); verifier(); }

  /* ---- demande : ouvre l'application mail avec le message prêt ---- */
  let message = '';
  f.addEventListener('submit', e => {
    e.preventDefault();
    const manque = ['nom', 'texte'].filter(i => { const v = !$(i).value.trim(); $(i).setAttribute('aria-invalid', v); return v; }), r = verifier(), dit = $('etat-envoi');
    if (manque.length) { dit.textContent = 'Il manque ' + manque.map(i => ({ nom: 'votre nom', texte: 'quelques mots sur le projet' })[i]).join(' et ') + '.'; $(manque[0]).focus(); return; }
    if (r?.faux) { dit.textContent = 'Le code n’est pas reconnu.'; champ.focus(); return; }
    const pour = f.elements.pour.value;
    message = [`Bonjour,`, '', $('texte').value.trim(), '', `Projet : ${pour}`, $('quand').value.trim() && `Date et lieu : ${$('quand').value.trim()}`, r && `Code : ${r.c} (−${remise} %)`, '', $('nom').value.trim()].filter(l => l !== false && l !== null && l !== undefined).filter((l, i, t) => !(l === '' && t[i - 1] === '')).join('\n');
    location.href = `mailto:${f.dataset.mail}?subject=${encodeURIComponent(`${pour} : ${$('nom').value.trim()}`)}&body=${encodeURIComponent(message)}`;
    dit.textContent = `Votre application mail s’ouvre avec le message prêt : il reste à appuyer sur Envoyer. Si rien ne s’ouvre, copiez le message et envoyez-le à ${f.dataset.mail}.`;
    $('copier').hidden = false;
  });
  $('copier').addEventListener('click', e => copier(message, e.currentTarget, 'Message copié'));

  /* ---- code promo et parrainage (accueil) ---- */
  const p = $('parrain'); if (!p) return;
  $('promo').addEventListener('click', e => { champ.value = e.currentTarget.dataset.code; verifier(); $('contact').scrollIntoView(); });
  let code = '';
  p.addEventListener('submit', e => {
    e.preventDefault();
    const n = $('qui').value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28).replace(/-$/, ''), ici = $('mon-code');
    if (n.length < 2) { ici.textContent = 'Écrivez votre prénom et votre nom.'; $('partager').hidden = true; $('qui').focus(); return; }
    code = 'AMI-' + n; ici.textContent = 'Votre code :'; const b = document.createElement('b'); b.textContent = code; ici.append(b); $('partager').hidden = false;
  });
  $('partager').addEventListener('click', async e => {
    const b = e.currentTarget, url = `${location.origin}${location.pathname}?code=${code}#contact`, text = `−${remise} % sur ton premier film ou shooting avec FTR, avec mon code ${code}`;
    if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (x) { if (x.name === 'AbortError') return; } }
    copier(`${text} : ${url}`, b, 'Lien copié');
  });
})();
