/* node construire.mjs : fabrique le site complet dans docs/ (le dossier que GitHub Pages publie) */
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import pages from './src/pages.mjs'; import { ADRESSE } from './src/config.mjs';
/* Au-delà de 2100 px de large (écran 4K), tout grandit avec l'écran : chaque « 24px » du CSS devient « 24 fois --u ». Les media queries restent en px. */
const css = {}; for (const f of fs.readdirSync('src').filter(f => f.endsWith('.css'))) css[f] = fs.readFileSync('src/' + f, 'utf8').replace(/@media[^{]+\{|--u:[^;]+;|(?<![\w#.-])(-?\d*\.?\d+)px/g, (m, n) => n === undefined || +n === 0 ? m : `calc(${n}*var(--u))`);
/* chaque fichier porte l'empreinte de son contenu : une mise à jour s'affiche sans attendre le cache */
/* les fichiers du bureau s'appellent entre eux : ils partagent une seule empreinte, pour ne jamais mélanger deux versions */
const BUREAU = fs.readdirSync('src').filter(f => /^bureau.*\.js$/.test(f)), vb = createHash('sha1').update(BUREAU.map(f => fs.readFileSync('src/' + f, 'utf8')).join('')).digest('hex').slice(0, 8);
const v = f => BUREAU.includes(f.slice(4)) ? vb : createHash('sha1').update(css[f.slice(4)] || pages[f.slice(4)] || fs.readFileSync(f)).digest('hex').slice(0, 8);
for (const n of Object.keys(pages).filter(n => n.endsWith('.html'))) pages[n] = pages[n].replace(/(data-(?:src|p|g)=")(film\/[\w-]+\.mp4)|(src="|href=")((?!lenis)[\w-]+\.(?:js|css))|( |")(img\/[\w-]+\.webp)/g, (m, a, b, c, d, e, g) => `${a || c || e}${b || d || g}?v=${v('src/' + (b || d || g))}`);
fs.rmSync('docs', { recursive: true, force: true }); fs.mkdirSync('docs');
for (const [n, t] of Object.entries(pages)) fs.writeFileSync('docs/' + n, t);
const utiles = new Set(Object.values(pages).join('').match(/img\/[\w-]+\.webp/g));
fs.mkdirSync('docs/img'); for (const f of utiles) fs.copyFileSync('src/' + f, 'docs/' + f);
fs.cpSync('src/film', 'docs/film', { recursive: true }); fs.cpSync('src/logos', 'docs/logos', { recursive: true }); fs.copyFileSync('node_modules/lenis/dist/lenis.min.js', 'docs/lenis.min.js'); fs.cpSync('src/fonts', 'docs/fonts', { recursive: true });
for (const f in css) fs.writeFileSync('docs/' + f, css[f]);
for (const f of fs.readdirSync('src').filter(f => f.endsWith('.js') || f === 'og.jpg')) fs.copyFileSync('src/' + f, 'docs/' + f);
for (const f of BUREAU) fs.writeFileSync('docs/' + f, fs.readFileSync('src/' + f, 'utf8').replace(/(from '\.\/bureau-\w+\.js)'/g, `$1?v=${vb}'`));
if (!JSON.parse(fs.readFileSync('src/images.json')).portrait) console.log('À FOURNIR : le portrait sur fond rouge (sources/portrait.jpg, puis node outils/images.mjs)');
fs.writeFileSync('docs/.nojekyll', ''); fs.writeFileSync('docs/CNAME', new URL(ADRESSE).hostname + '\n'); console.log(utiles.size + ' images');
