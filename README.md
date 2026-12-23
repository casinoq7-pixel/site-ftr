# Site FTR (Iamfastoner)

- Changer le mail, la remise, les codes promo, les clients, l'adresse du site de Mr Marchisio (`MARCHISIO`) : `src/config.mjs`
- Ajouter un logo client : déposer le fichier avec les autres, puis une ligne dans `CLIENTS` (`src/config.mjs`). Il rejoint tout seul la bande qui défile.
- Changer les textes : un fichier par page dans `src/vues/`. Ce qui est commun (barre, menu, fiche contact, bas de page) : `src/commun.mjs`
- Styles : `src/style.css` (commun), `src/mariages.css`, `src/clips.css`, `src/devis.css`
- Fabriquer le site : `node construire.mjs` (résultat dans `docs/`, le dossier publié par GitHub Pages)
- Le voir sur le Mac : `node outils/apercu.mjs`, puis http://localhost:5210
- Photos : `sources/` (originaux), `sources/grand/` (agrandies sur le Mac avec `outils/agrandir.swift`), puis `node outils/images.mjs`
- Extraits vidéo : `bash outils/films.sh DOSSIER_VIDE`, puis copier les .mp4 dans `src/film/`. `-m` = téléphone, `-g` = écran 4K (`outils/agrandir-film.swift`)
- Mettre en ligne : `node construire.mjs`, puis `git add -A && git commit -m "..." && git push`
