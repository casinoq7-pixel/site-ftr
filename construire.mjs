/* node construire.mjs : fabrique le site complet dans docs/ (le dossier que GitHub Pages publie) */
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import pages from './src/pages.mjs';
/* chaque fichier porte l'empreinte de son contenu : une mise à jour s'affiche sans attendre le cache */
const v = f => createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
for (const n in pages) pages[n] = pages[n].replace(/(data-src=")(film\/[\w-]+\.mp4)|(src="|href=")((?:style|site|mouvement|intro|effets)\.(?:js|css))|( |")(img\/[\w-]+\.webp)/g, (m, a, b, c, d, e, g) => `${a || c || e}${b || d || g}?v=${v('src/' + (b || d || g))}`);
fs.rmSync('docs', { recursive: true, force: true }); fs.mkdirSync('docs');
for (const [n, t] of Object.entries(pages)) fs.writeFileSync('docs/' + n, t);
const utiles = new Set(Object.values(pages).join('').match(/img\/[\w-]+\.webp/g));
fs.mkdirSync('docs/img'); for (const f of utiles) fs.copyFileSync('src/' + f, 'docs/' + f);
fs.cpSync('src/film', 'docs/film', { recursive: true }); fs.cpSync('src/logos', 'docs/logos', { recursive: true }); fs.copyFileSync('node_modules/lenis/dist/lenis.min.js', 'docs/lenis.min.js'); fs.cpSync('src/fonts', 'docs/fonts', { recursive: true });
for (const f of ['style.css', 'site.js', 'mouvement.js', 'intro.js', 'effets.js', 'og.jpg']) fs.copyFileSync('src/' + f, 'docs/' + f);
fs.writeFileSync('docs/.nojekyll', ''); console.log(utiles.size + ' images');
