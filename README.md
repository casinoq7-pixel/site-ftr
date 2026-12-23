# Site FTR (Iamfastoner)

- Changer le mail, la remise, les codes promo, les clients : `src/config.mjs`
- Changer les textes : `src/pages.mjs`
- Fabriquer le site : `node construire.mjs` (résultat dans `docs/`, le dossier publié par GitHub Pages)
- Le voir sur le Mac : `node outils/apercu.mjs`, puis http://localhost:5210
- Les animations : `src/mouvement.js`. Les extraits vidéo : `bash outils/films.sh DOSSIER_VIDE`, puis copier les .mp4 dans `src/film/`
- Mettre en ligne : `node construire.mjs`, puis `git add -A && git commit -m "..." && git push`
