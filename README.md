# Site FTR (Iamfastoner)

- Changer le mail, la remise, les codes promo, les clients, l'adresse du site de Mr Marchisio (`MARCHISIO`) : `src/config.mjs`
- Ajouter un logo client : déposer le fichier avec les autres, puis une ligne dans `CLIENTS` (`src/config.mjs`). Il rejoint tout seul la bande qui défile.
- Clip « Roulera » : vidéo YouTube et article dans `ROULERA` (`src/config.mjs`), affiche dessinée par `node outils/dessin-roulera.mjs` (aucune image du clip : elles sont à la production). Autre vidéo YouTube : `youtube()` dans `src/commun.mjs`, elle s'ouvre dans le lecteur du site
- Changer les textes : un fichier par page dans `src/vues/`. Ce qui est commun (barre, menu, fiche contact, bas de page) : `src/commun.mjs`
- Version anglaise : `src/langue.mjs`. Les pages `en-….html` se fabriquent toutes seules à partir des françaises. Si une phrase française change, la fabrication s'arrête et dit quelle traduction manque.
- Styles : `src/style.css` (commun), `src/mariages.css`, `src/clips.css`, `src/devis.css`
- Fabriquer le site : `node construire.mjs` (résultat dans `docs/`, le dossier publié par Cloudflare)
- Le voir sur le Mac, sans serveur : `node outils/apercu.mjs`, puis http://localhost:5211
- Le voir avec le bureau : `npm run essai`, puis http://localhost:5210/bureau.html (il faut un fichier `.dev.vars` avec une ligne `CLE_GESTION=` et une valeur d'essai ; ce fichier ne part jamais en ligne)
- Photos : `sources/` (originaux), `sources/grand/` (agrandies sur le Mac avec `outils/agrandir.swift`), puis `node outils/images.mjs`
- Extraits vidéo : `bash outils/films.sh DOSSIER_VIDE`, puis copier les .mp4 dans `src/film/`. `-m` = téléphone, `-g` = écran 4K (`outils/agrandir-film.swift`)
- Mettre en ligne : `node construire.mjs`, puis `git add -A && git commit -m "..." && git push`. Cloudflare publie tout seul sur https://fastoner.com en une minute.

## Le bureau privé

- Il marche avec Cloudflare (serveur, base D1, stockage KV) : `wrangler.jsonc`, `serveur/`. Sans Cloudflare, le site reste un site simple et la demande de devis part par e-mail.
- Le code principal est le secret `CLE_GESTION`, tapé dans Cloudflare par le propriétaire. Il sert à créer les accès des personnes, qui choisissent leur mot de passe.
- Essai complet du serveur, en local seulement : `node outils/essai-serveur.mjs`
