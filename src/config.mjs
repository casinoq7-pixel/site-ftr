/* ===== CE QUI CHANGE SOUVENT ===== */
export const MAIL = 'iamFastonerpro@gmail.com';
export const INSTA = 'iamfastoner';
/* Le site de Mr Marchisio : collez l'adresse entre les guillemets, son nom devient cliquable */
export const MARCHISIO = '';
/* Le clip « Roulera » de Keurta : la vidéo officielle sur YouTube et l'article qui en parle */
export const ROULERA = { video: 'Iw5Y3aRLdL4', article: 'https://urbantrackz.fr/news/clip/keurta-roulera-1/' };
/* Remise en %, la même pour le code promo et le parrainage */
export const REMISE = 10;
/* Codes promo acceptés */
export const PROMOS = ['FTR10'];
/* Logos qui défilent : nom, fichier dans src/logos, largeur, hauteur. La taille à l'écran se calcule toute seule. */
export const CLIENTS = [['Ville de Meaux', 'meaux.svg', 868, 200], ['Alema Business School', 'alema.webp', 300, 300], ['Crédit Agricole', 'credit-agricole.svg', 2099, 1480], ['Tek Gym', 'tek-gym.svg', 250, 44], ['Tek Fight', 'tek-fight.svg', 176, 57]];
/* Ce qu'on peut demander dans le devis : clé, nom, une ligne */
export const TYPES = {
  particulier: [['mariage', 'Mariage', 'Le film de votre journée'], ['clip', 'Clip', 'Pour un titre ou un projet'], ['creation', 'Création', 'Danse, texte, court métrage'], ['photos', 'Photos', 'Portraits et visuels'], ['autre', 'Autre chose', 'Racontez-nous']],
  entreprise: [['film', 'Film d’entreprise', 'Un métier, une équipe, un lieu'], ['publicite', 'Publicité', 'Lancement, campagne, réseaux'], ['evenement', 'Événement', 'Le teaser avant, le film après'], ['clip', 'Sortie musicale', 'Clip, pochette et visuels'], ['autre', 'Autre chose', 'Racontez-nous']],
};
/* false une fois le vrai site lancé : tant que c'est true, Google ne le référence pas */
export const DEMO = true;
/* L'adresse du site en ligne (sert à l'image de partage) */
export const ADRESSE = 'https://fastoner.com/';
