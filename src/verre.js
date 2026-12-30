/* Accueil : les trois univers. Au repos ils sont égaux, en noir et blanc. Celui qu'on montre s'élargit, joue son film et prend ses couleurs.
   Les lettres sont en verre : un petit calcul graphique (WebGL) reprend l'image placée derrière, la dévie sur les bords et pose les reflets.
   Sans WebGL, la lettre dessinée en SVG reste : un contour fin et un léger voile. */
(() => {
  const D = document, H = D.documentElement, split = D.querySelector('.split'); if (!split) return;
  const vif = H.classList.contains('vif'), eco = !!navigator.connection?.saveData, souris = matchMedia('(hover: hover)').matches, trio = split.querySelector('.trio');
  const large = () => innerWidth >= 760, petit = Math.max(innerWidth, innerHeight) < 1000 || eco;

  /* c : couleur, de 0 (noir et blanc) à 1 ; f : part du film posée sur la photo */
  const P = [...split.querySelectorAll('.pan')].map(e => ({ e, cadre: e.querySelector('.cadre'), img: e.querySelector('img'), v: e.querySelector('.mv'), l: e.querySelector('.l'), c: 0, f: 0, on: false, sale: true }));
  let actif = null, tourne = 0, avant = 0, visible = true;

  const jouer = p => { if (!vif || eco || H.classList.contains('stop')) return; const v = p.v; if (!v.src) { v.muted = true; v.src = petit && v.dataset.p ? v.dataset.p : p.cadre.clientHeight * 16 / 9 * devicePixelRatio > 2300 && v.dataset.g || v.dataset.src; } v.play().then(() => { p.joue = true; }).catch(() => {}); };
  const activer = p => { if (p === actif) return; if (actif) { actif.on = false; actif.e.classList.remove('on'); actif.v.pause(); } actif = p; trio.classList.toggle('choisi', !!p); if (p) { p.on = true; p.e.classList.add('on'); jouer(p); } lancer(); };

  /* ---- une seule boucle, qui s'arrête dès que plus rien ne bouge ---- */
  const pas = t => {
    const dt = Math.min(60, t - avant || 16), k = vif ? 1 - Math.exp(-dt / 170) : 1; avant = t; let encore = false;
    for (const p of P) {
      const vc = p.on ? 1 : 0, vf = p.joue && p.v.readyState > 1 ? 1 : 0, c0 = p.c, f0 = p.f;
      p.c += (vc - p.c) * k; p.f += (vf - p.f) * k; if (Math.abs(vc - p.c) < .004) p.c = vc; if (Math.abs(vf - p.f) < .004) p.f = vf;
      if (p.c !== c0 || p.f !== f0) { p.e.style.setProperty('--c', p.c.toFixed(3)); p.e.style.setProperty('--f', p.f.toFixed(3)); p.sale = true; }
      const film = p.on && !p.v.paused; if (film || p.sale) { p.verre?.dessiner(p); p.sale = false; }
      if (film || p.c !== vc || p.f !== vf) encore = true;
    }
    tourne = encore && visible ? requestAnimationFrame(pas) : 0;
  };
  const lancer = () => { if (!tourne) { avant = 0; tourne = requestAnimationFrame(pas); } };
  P.forEach(p => p.v.addEventListener('playing', lancer));

  /* ---- souris et clavier : l'univers montré ; doigt : ils passent en couleur l'un après l'autre ---- */
  const pret = () => split.dataset.ouvert; let fin = 0;
  const montrer = p => { clearTimeout(fin); if (pret()) activer(p); }, quitter = () => { clearTimeout(fin); fin = setTimeout(() => activer(null), 90); };
  P.forEach(p => { if (souris) { p.e.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && !p.on) montrer(p); }); p.e.addEventListener('pointerleave', quitter); } p.e.addEventListener('focus', () => { if (p.e.matches(':focus-visible')) montrer(p); }); p.e.addEventListener('blur', quitter); });
  /* la souris était déjà posée sur un univers quand l'ouverture se termine */
  if (souris) split.addEventListener('ouvert', () => { const p = P.find(p => p.e.matches(':hover')); if (p) montrer(p); });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (actif) visible ? jouer(actif) : actif.v.pause(); if (visible) lancer(); }, { threshold: .15 }).observe(trio);
  if (!souris && vif && !eco) { let i = -1, t = 0; setInterval(() => { if (!pret() || !visible || D.hidden || H.classList.contains('stop') || Date.now() - t < 4600) return; i = (i + 1) % 3; t = Date.now(); activer(P[i]); }, 250);
    split.querySelector('.pause').addEventListener('click', () => setTimeout(() => { if (!actif) return; H.classList.contains('stop') ? actif.v.pause() : jouer(actif); lancer(); })); }
  /* à la souris, le début des trois films arrive en avance une fois la page posée : le premier survol part sans attendre */
  if (souris && vif && !eco) addEventListener('load', () => setTimeout(() => P.forEach(p => { if (!p.v.src) { p.v.preload = 'metadata'; p.v.muted = true; p.v.src = p.cadre.clientHeight * 16 / 9 * devicePixelRatio > 2300 && p.v.dataset.g || p.v.dataset.src; } }), 1200));

  /* ===== Le verre ===== */
  const MARGE = 16, HAUT = 248; // unités du dessin de la lettre
  /* distance de chaque point au bord de la lettre, avec les bords adoucis pris en compte (Felzenszwalb) */
  const distances = (d, x, w) => {
    const q = 2, W = Math.round((w + 2 * MARGE) * q), Ha = Math.round((HAUT + 2 * MARGE) * q), c = D.createElement('canvas'); c.width = W; c.height = Ha; const g = c.getContext('2d', { willReadFrequently: true });
    g.setTransform(q, 0, 0, q, (MARGE - x) * q, (MARGE - 378) * q); g.fill(new Path2D(d)); const a = g.getImageData(0, 0, W, Ha).data, INF = 1e20, n = W * Ha, dehors = new Float64Array(n), dedans = new Float64Array(n);
    for (let i = 0; i < n; i++) { const v = a[i * 4 + 3] / 255; if (v === 1) { dehors[i] = 0; dedans[i] = INF; } else if (v === 0) { dehors[i] = INF; dedans[i] = 0; } else { const e = .5 - v; dehors[i] = e > 0 ? e * e : 0; dedans[i] = e < 0 ? e * e : 0; } }
    const m = Math.max(W, Ha), f = new Float64Array(m), z = new Float64Array(m + 1), v = new Uint16Array(m);
    const ligne = (g, o, s, l) => { v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = g[o]; for (let q = 1, k = 0, r = 0; q < l; q++) { f[q] = g[o + q * s]; const q2 = q * q; do { const p = v[k]; r = (f[q] - f[p] + q2 - p * p) / (q - p) / 2; } while (r <= z[k] && --k > -1); k++; v[k] = q; z[k] = r; z[k + 1] = INF; } for (let q = 0, k = 0; q < l; q++) { while (z[k + 1] < q) k++; const p = v[k], e = q - p; g[o + q * s] = f[p] + e * e; } };
    for (const g of [dehors, dedans]) { for (let i = 0; i < W; i++) ligne(g, i, W, Ha); for (let j = 0; j < Ha; j++) ligne(g, j * W, 1, W); }
    const s = new Float32Array(n); for (let i = 0; i < n; i++) s[i] = (Math.sqrt(dedans[i]) - Math.sqrt(dehors[i])) / q; return { s, W, H: Ha };
  };
  const SOMMET = `#version 300 es
in vec2 a;out vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
  const PIXEL = `#version 300 es
precision highp float;in vec2 p;out vec4 o;
uniform sampler2D forme,photo,film;uniform vec2 taille,boite,iv;uniform float ech,px,c,f,marge;uniform vec2 lum;
float S(vec2 u){return texture(forme,(u+marge)/taille).r;}
vec3 fond(vec2 b){vec2 q=clamp(b/boite,.002,.998);vec3 a=texture(photo,q).rgb;if(f>0.){vec2 r=(b-boite*.5)/iv+.5;a=mix(a,texture(film,clamp(r,.002,.998)).rgb,f);}
  return mix(vec3(dot(a,vec3(.2126,.7152,.0722))),a,c)*mix(.86,.97,c);}
void main(){
  vec2 u=p*taille-marge;float d=S(u),bord=clamp(d*ech*px+.5,0.,1.);
  /* une ombre très douce autour : la lettre se détache sans être blanche */
  float ombre=.2*exp(min(d,0.)/5.)*smoothstep(-marge+1.,-marge*.4,d);
  if(bord<=0.){o=vec4(0.,0.,0.,ombre);return;}
  vec2 e=vec2(1.6,0.),g=vec2(S(u+e.xy)-S(u-e.xy),S(u+e.yx)-S(u-e.yx));float gl=length(g);g=gl>.001?g/gl:vec2(0.);
  /* le bord est bombé : la pente est forte contre le contour et s'annule au centre */
  float t=clamp(d/19.,0.,1.),pente=pow(1.-t,2.4)*smoothstep(0.,1.2,gl);
  vec2 centre=(taille-2.*marge)*.5,dev=g*pente*11.+(centre-u)*.02;
  vec2 b0=boite*.5+(u-centre)*ech;
  vec3 k=vec3(fond(b0+dev*.965*ech).r,fond(b0+dev*ech).g,fond(b0+dev*1.04*ech).b);
  float n=dot(-g,lum),clair=max(n,0.),oppose=max(-n,0.);
  k*=1.05-.2*pente*oppose;
  k+=pente*(.2*pow(clair,3.)+.09*pow(oppose,4.));
  /* le contour : un trait de lumière de moins de deux pixels, plus vif face à la lumière */
  float fil=exp(-max(d*ech-.35,0.)/.75);k=mix(k,vec3(1.),fil*(.26+.62*pow(clair,2.)+.4*pow(oppose,3.)));
  /* un reflet large et presque invisible traverse la lettre */
  float r=dot(u-centre,normalize(vec2(1.,.55)))/taille.x;k+=.045*smoothstep(.16,0.,abs(r+.12+lum.x*.12))+.012;
  o=vec4(k*bord,mix(ombre,1.,bord));
}`;
  const fabriquer = p => {
    const toile = D.createElement('canvas'), gl = toile.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); if (!gl) return null;
    toile.className = 'glace'; toile.setAttribute('aria-hidden', 'true');
    const x = +p.l.dataset.x, w = +p.l.dataset.w, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, SOMMET)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, PIXEL)); gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pg) || 'verre'); return null; }
    gl.useProgram(pg); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pg, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pg, n), tex = n => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    const s = distances((z => z.dataset.fin || z.getAttribute('d'))(p.l.querySelector('.fini')), x, w); tex(0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, s.W, s.H, 0, gl.RED, gl.FLOAT, s.s);
    tex(1); tex(2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.uniform1i(U('forme'), 0); gl.uniform1i(U('photo'), 1); gl.uniform1i(U('film'), 2); gl.uniform2f(U('taille'), w + 2 * MARGE, HAUT + 2 * MARGE); gl.uniform1f(U('marge'), MARGE);
    const u = Object.fromEntries(['boite', 'iv', 'ech', 'px', 'c', 'f', 'lum'].map(n => [n, U(n)])); let BW = 0, BH = 0, aFilm = false;
    const o = { toile, mesurer() {
      const h = p.l.clientHeight, e = h / HAUT, dpr = Math.min(devicePixelRatio || 1, 2), boite = p.img.parentNode; BW = boite.clientWidth; BH = boite.clientHeight; if (!h || !BW || !p.img.naturalWidth) return false;
      const cw = (w + 2 * MARGE) * e, ch = (HAUT + 2 * MARGE) * e; toile.style.width = cw + 'px'; toile.style.height = ch + 'px'; toile.width = Math.round(cw * dpr); toile.height = Math.round(ch * dpr); gl.viewport(0, 0, toile.width, toile.height);
      /* la photo, cadrée exactement comme à l'écran */
      const c = D.createElement('canvas'), z = Math.min(dpr, 2048 / BW); c.width = BW * z; c.height = BH * z; const nw = p.img.naturalWidth, nh = p.img.naturalHeight, k = Math.max(c.width / nw, c.height / nh), [ox, oy] = getComputedStyle(p.img).objectPosition.split(' ').map(v => parseFloat(v) / 100); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(p.img, (c.width - nw * k) * ox, (c.height - nh * k) * oy, nw * k, nh * k);
      gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.uniform2f(u.boite, BW, BH); gl.uniform1f(u.ech, e); gl.uniform1f(u.px, dpr); return true;
    }, dessiner(p) {
      if (!BW || gl.isContextLost()) return; const v = p.v;
      if (p.f > 0 && v.readyState > 1 && (!v.paused || !aFilm)) { gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); const k = Math.max(BW / v.videoWidth, BH / v.videoHeight); gl.uniform2f(u.iv, v.videoWidth * k, v.videoHeight * k); aFilm = true; }
      gl.uniform1f(u.c, p.c); gl.uniform1f(u.f, aFilm ? p.f : 0); const m = p.lum || [-.6, -.8]; gl.uniform2f(u.lum, m[0], m[1]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    } };
    toile.addEventListener('webglcontextlost', () => { p.cadre.classList.remove('verre'); p.verre = null; toile.remove(); });
    return o;
  };
  const monter = async p => { try { await p.img.decode?.(); } catch {} const v = fabriquer(p); if (!v || !v.mesurer()) return; p.verre = v; v.dessiner(p); p.cadre.append(v.toile); void v.toile.offsetWidth; p.cadre.classList.add('verre'); };
  /* l'ouverture d'abord : le verre se prépare pendant la pause du logo, ou tout de suite s'il n'y a pas d'ouverture */
  let fait = false; const preparer = () => { if (fait) return; fait = true; P.reduce((s, p) => s.then(() => monter(p)).then(() => new Promise(r => setTimeout(r, 30))), Promise.resolve()); };
  if (split.dataset.ouvert) preparer(); else { split.addEventListener('pause-logo', preparer, { once: true }); setTimeout(preparer, 6000); }
  let att = 0, dl = innerWidth, dh = trio.clientHeight; addEventListener('resize', () => { clearTimeout(att); att = setTimeout(() => { if (innerWidth === dl && trio.clientHeight === dh) return; dl = innerWidth; dh = trio.clientHeight; P.forEach(p => { if (p.verre?.mesurer()) p.sale = true; }); lancer(); }, 150); });
  /* la lumière suit doucement la souris : seuls les reflets bougent, jamais la lettre */
  if (souris && vif) trio.addEventListener('pointermove', e => { if (!actif?.verre) return; const r = actif.cadre.getBoundingClientRect(), a = -2.2 + ((e.clientX - r.left) / r.width - .5) * 1.5; actif.lum = [Math.cos(a), Math.sin(a)]; actif.sale = true; lancer(); }, { passive: true });
})();
