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
/* Logos clients, en grille et dans leurs couleurs officielles : nom, fichier dans src/logos, largeur, hauteur.
   Pour en ajouter un : déposer le fichier dans src/logos et ajouter une ligne. La taille à l'écran se règle toute seule.
   D'où ils viennent : IFMA (site de la fédération française), Ville de Paris (paris.fr), Red Star FC (redstar.fr), REALITES et Believe (leurs communiqués officiels, AMF), HEAD (Wikimedia).
   Attendu, fichier officiel à fournir : IFMA France. */
export const CLIENTS = [
  ['Ville de Meaux', 'meaux.svg', 868, 200], ['IFMA, International Federation of Muaythai Associations', 'ifma.webp', 439, 439], ['Ville de Paris', 'ville-de-paris.svg', 167, 45], ['Alema Business School', 'alema.webp', 300, 300], ['HEAD', 'head.svg', 119, 16],
  ['Crédit Agricole', 'credit-agricole.svg', 2099, 1480], ['Believe', 'believe.webp', 900, 206], ['Red Star FC', 'red-star.webp', 300, 300], ['Tek Fight', 'tek-fight.svg', 176, 57], ['Groupe REALITES', 'realites.webp', 900, 182],
];
/* Le menu Réalisations, dans l'ordre : nom, adresse */
export const CATEGORIES = [['Mariage', 'mariages.html'], ['Publicité', 'entreprises.html'], ['Reportage', 'entreprises.html#ifma'], ['Clips', 'clips.html'], ['Films', 'clips.html#dashit'], ['Shooting photo', 'galerie.html'], ['Création visuelle &amp; pochettes', 'clips.html#triste']];
/* Ce qu'on peut demander dans le devis : clé, nom, une ligne */
export const TYPES = {
  particulier: [['mariage', 'Mariage', 'Le film de votre journée'], ['clip', 'Clip', 'Pour un titre ou un projet'], ['creation', 'Création', 'Danse, texte, court métrage'], ['photos', 'Photos', 'Portraits et visuels'], ['autre', 'Autre chose', 'Racontez-nous']],
  entreprise: [['film', 'Film d’entreprise', 'Un métier, une équipe, un lieu'], ['publicite', 'Publicité', 'Lancement, campagne, réseaux'], ['evenement', 'Événement', 'Le teaser avant, le film après'], ['clip', 'Sortie musicale', 'Clip, pochette et visuels'], ['autre', 'Autre chose', 'Racontez-nous']],
};
/* Le menu à deux traits, dans l'ordre : adresse, nom, petite phrase, image. « contact » ouvre la fiche de contact, « univers » ajoute les catégories. */
export const MENU = [
  { vers: 'index.html', nom: 'Accueil', phrase: 'Les trois univers', image: 'mariage-parvis', pos: '50% 58%', page: 'accueil' },
  { vers: 'projets.html', nom: 'Réalisations', univers: true, image: 'f2f-01', pos: '50% 30%', page: 'projets' },
  { vers: 'galerie.html', nom: 'Galerie', phrase: 'Les photographies', image: 'stony-04', pos: '50% 30%', page: 'galerie' },
  { vers: 'avis.html', nom: 'Avis', phrase: 'La parole aux mariés', image: 'mariage-034', pos: '50% 50%', page: 'avis' },
  { vers: 'a-propos.html', nom: 'À propos', phrase: 'Derrière l’image', image: 'ifma-louvre', pos: '50% 45%', page: 'a-propos' },
  { vers: 'contact', nom: 'Contact', phrase: 'Une date, un lieu, une idée', image: 'mariage-024', pos: '72% 50%', page: 'contact' },
];
/* false une fois le vrai site lancé : tant que c'est true, Google ne le référence pas */
export const DEMO = true;
/* L'adresse du site en ligne (sert à l'image de partage) */
export const ADRESSE = 'https://fastoner.com/';

/* Les avis de Mariages.net, relevés le 30/12/2026. À mettre à jour quand un nouvel avis arrive : la note, le nombre, puis une ligne par personne. */
export const AVIS = {
  page: 'https://www.mariages.net/photo-mariage/fastoner--e400375', note: '5,0', nombre: 3, recommande: 100,
  extrait: ['Tu as su capturer l’émotion, les sourires et tous ces petits instants précieux', 'Justine'],
  liste: [['Justine', 'Mariage en octobre 2025', '3 février 2026'], ['Thomas', 'Cérémonie de mariage', '31 janvier 2026'], ['Cha', 'Mariage', '31 janvier 2026']],
};
/* Les photos de mariage de la page Mariage : déposer les fichiers dans sources/ sous le nom noces-01.jpg, noces-02.jpg… puis node outils/images.mjs. Une description par photo, dans l'ordre. Rien ne s'affiche tant qu'il n'y en a pas. */
export const NOCES = [];
