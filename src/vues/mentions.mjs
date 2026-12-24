import { MAIL, tete, barre, pied } from '../commun.mjs';
/* Les blocs <!--…--> sont remplis par le serveur avec les coordonnées tapées dans le bureau ; une ligne vide ne s'affiche pas. */
export default () => tete('Mentions légales, FTR', 'Éditeur, hébergeur et vie privée du site FTR.') + `<body class="u-m">` + barre('mentions') + `<main class="textes"><h1>Mentions légales</h1>
<h2>Le site</h2><dl><div><dt>Marque</dt><dd>FTR, Iamfastoner</dd></div><!--editeur--><div><dt>E-mail</dt><dd><a href="mailto:${MAIL}">${MAIL}</a></dd></div><div><dt>Hébergeur</dt><dd><!--hebergeur-->GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis<!--/hebergeur--></dd></div></dl>
<!--prive--><h2>Vos informations</h2><p>Ce site ne garde rien sur vous : la demande de devis part depuis votre propre messagerie. Le brouillon du devis reste dans l’onglet de votre navigateur, et disparaît quand vous le fermez.</p><!--/prive-->
<h2>Images et films</h2><p>Les films et les photos sont de FTR, Iamfastoner. Les logos appartiennent à leurs entreprises. Rien ne peut être repris sans accord écrit. Une image de vous vous dérange ? Écrivez-nous, on la retire.</p></main>` + pied('mentions');
