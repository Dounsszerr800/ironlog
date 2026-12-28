# IRONLOG V36 — Carte féminine 3D détaillée

Décompresser l’archive et envoyer les fichiers à la racine du dépôt GitHub Pages. Inclure impérativement atlas36.glb, index.html, app.js, bootstrap.js et service-worker.js. Valider avec Commit changes. L’ancien fichier female-model.js n’est plus appelé. Aucune modification de Supabase n’est nécessaire.

Dans Paramètres, choisir Femme, puis ouvrir Muscles. Le titre affiche V36. Glisser pour tourner et toucher un groupe pour voir sa fiche. Les reliefs à gauche et à droite restent associés à une seule sélection. Les zones de la combinaison sont des repères graphiques de suivi sportif.
 
Les fibres suivent la direction des groupes musculaires sur la combinaison. Les obliques sont inclus dans les abdominaux. Les trapèzes et les grands dorsaux conservent leurs sélections distinctes.

Le modèle féminin est inclus dans cette archive. Pour le premier chargement, garder une connexion internet pour les bibliothèques 3D. Ne pas effacer les données du navigateur pour actualiser l’application.

---

# V29 — Exercices par type de séance

Dans « Créer une séance » ou « Modifier la séance », le champ Type filtre immédiatement la liste des mouvements, y compris les exercices personnalisés. Salle et Street workout affichent leur propre catégorie. Mixte réunit les deux et précise la catégorie de chaque mouvement.

Changer le type conserve les exercices et les séries déjà ajoutés. Une sélection en attente est conservée uniquement si elle correspond au nouveau type. Un exercice créé depuis une séance Salle ou Street workout reprend automatiquement sa catégorie. En mode Mixte, on choisit la catégorie de l’exercice.

Pour mettre à jour le site depuis la V28, publier les fichiers de cette archive à la racine du dépôt GitHub Pages. Les fichiers nécessaires à la mise à jour sont index.html, bootstrap.js, app.js et service-worker.js. Aucune modification de Supabase ou des données n’est nécessaire.

---

# V28 — Interface mobile IRONLOG

- Tous les menus de sélection de l'application utilisent un sélecteur IRONLOG noir et rouge : liste tactile, choix actif coché, recherche pour les longues listes, fermeture par croix ou clic extérieur, navigation clavier.
- Les contrôles natifs restent la source de vérité pour les formulaires. Sur les navigateurs anciens ne supportant pas les dialogues, le menu d'origine reste disponible.
- Design uniforme mobile-first : cartes, champs, boutons, barre de navigation, modales, calendrier et affichage des statistiques. Les champs date/heure gardent le calendrier natif de l'appareil.
- Aucune migration de données : comptes, stockage local, synchronisation Supabase, Spotify, séances, records et récupération de mot de passe conservent leurs mécanismes V27.
- Cache d'application mis à jour en V28.

## Installation
1. Décompresser l'archive.
2. Dans le dépôt GitHub ironlog, téléverser tous les fichiers décompressés à la racine (remplacer les anciens et ajouter select-ui.js).
3. Valider le commit, attendre la publication GitHub Pages et actualiser l'application.
4. Sur téléphone, fermer et rouvrir l'application pour que le nouveau cache soit chargé. Ne pas effacer les données du navigateur.
5. Les tests fonctionnels simulés passent ; vérifier visuellement les écrans sur le téléphone après publication.

---

# IRONLOG V27 — Mot de passe oublié

## Installation
1. Avant mise à jour, exporte une sauvegarde JSON des séances si nécessaire.
2. Décompresse la V27 puis publie tous ses fichiers à la racine du dépôt GitHub IRONLOG existant, notamment reset-password.html, bootstrap.js, recovery-flow.js et recovery-page.js.
3. Dans Supabase → Authentication → URL Configuration (Configuration d'URL), conserve l'URL du site existante :
   https://dounsszerr800.github.io/ironlog/
   Dans Redirect URLs / URL de redirection, ajoute exactement :
   https://dounsszerr800.github.io/ironlog/reset-password.html
   Enregistre.
4. Si nécessaire, vérifie le modèle d'e-mail « Reset password » dans Authentication → Emails. Le lien du modèle par défaut doit employer {{ .ConfirmationURL }} afin que Supabase vérifie le jeton et redirige l'utilisateur.
5. Pour permettre l'envoi à tous les utilisateurs, configure un service d'e-mail SMTP personnalisé dans Supabase (Authentication → Email/SMTP, selon l'interface). Le service SMTP par défaut de Supabase peut envoyer uniquement aux adresses de l'équipe de l'organisation et est limité. Documentation : https://supabase.com/docs/guides/auth/auth-smtp . Ne publie jamais de mot de passe SMTP ou de clé secrète dans GitHub.
6. Actualise IRONLOG sur tes appareils. Si tu as déjà configuré un SMTP personnalisé valide, il n'est pas nécessaire de le remplacer.

## Utilisation
- Dans les paramètres d'IRONLOG, côté connexion, sélectionne « Mot de passe oublié ? ».
- Saisis ton adresse e-mail et demande le lien. La réponse ne confirme pas si un compte existe.
- Ouvre le lien reçu par e-mail ; la page vérifie la session de réinitialisation auprès de Supabase.
- Renseigne deux fois un nouveau mot de passe (8 caractères minimum), valide puis retourne à IRONLOG pour te connecter.
- Si le lien a expiré, a déjà été utilisé, ou si tu recharges la page de changement, demande un nouveau lien.
- Les mots de passe et les jetons transitoires ne sont pas stockés dans les données IRONLOG ni envoyés au tableau de suivi. Le client de récupération utilise une session indépendante en mémoire et ne déclenche pas la synchronisation du carnet. La page ne modifie pas les séances, le calendrier, le calcul musculaire ni les records.
- Les tests simulés vérifient le lien, la session, les mots de passe, les refus et les limites, ainsi que l'affichage du bouton et la compatibilité des fonctions existantes. L'envoi réel et l'ouverture du lien par e-mail doivent être testés après configuration du SMTP et publication sur GitHub.

---

# IRONLOG V26 — Football et Cheerleading

Deux activités supplémentaires dans le calendrier : Football et Cheerleading. Programmation, répétition, validation et synchronisation fonctionnent comme pour les autres sports. Aucun changement de Supabase ni du calcul musculaire. Décompresser puis publier tous les fichiers sur le dépôt existant et actualiser les deux appareils.

---

# IRONLOG V25 — Calendrier d'entraînement

## Nouveautés
- Nouvel onglet Calendrier dans la navigation et module Planning à l'accueil.
- Calendrier mensuel du lundi au dimanche, navigation libre entre les mois passés et futurs, sélection des journées.
- Les séances de musculation et street workout déjà enregistrées apparaissent automatiquement : vert pour une séance validée, gris pour un brouillon. Une activité prévue au calendrier apparaît en rouge.
- Ajout manuel d'un entraînement de MMA, grappling, lutte, boxe, kick-boxing, salle, street workout, cardio ou autre. Renseigner un nom, une date, un horaire facultatif et des notes.
- Répétitions hebdomadaires de 4, 8 ou 12 occurrences au choix (la première date est incluse). Chaque occurrence est indépendante et se modifie ou se supprime individuellement.
- Marquer une activité comme réalisée, ou la repasser en prévu. Les activités manuelles ne sont pas assimilées à des séries de musculation et ne modifient pas les records ni le calcul des muscles.
- Depuis un entraînement prévu en salle, street workout ou mixte, créer sa séance détaillée. Après validation, la séance remplace son activité prévue dans le calendrier pour éviter de la compter deux fois.
- Le planning est inclus dans la sauvegarde JSON et dans la synchronisation Supabase existante. Aucune nouvelle table ni configuration SQL nécessaire. La synchronisation sur les appareils reste soumise à une connexion active et au même compte IRONLOG.
- Le calendrier reste personnel ; il n'est pas partagé entre les comptes. Aucun rappel push ou calendrier externe n'est ajouté dans cette version.

## Mise à jour
1. Exporte une sauvegarde JSON de tes données existantes par les paramètres IRONLOG.
2. Décompresse la V25 et dépose tous les fichiers à la racine du dépôt GitHub existant.
3. Actualise IRONLOG sur le PC **et** le téléphone avant d'utiliser le calendrier. Les versions antérieures ne connaissent pas ce nouveau champ de données ; une version V25 peut restaurer un champ absent à partir de sa copie locale ou de sa dernière synchronisation.
4. Dans Calendrier, sélectionne une date puis « Ajouter ». Choisis le type et l'état et ajoute les horaires si besoin.
5. Pour un entraînement de club, sélectionne « Chaque semaine » avec le nombre d'occurrences désiré. Une fois la séance réalisée, ouvre sa fiche puis « Marquer comme réalisé ».
6. Pour une séance de musculation, continue d'enregistrer et de valider tes séries comme avant ou crée une séance détaillée en partant du calendrier.

## Vérifications
Tests simulés : calendrier mensuel, années bissextiles, changement de mois, répétitions traversant une nouvelle année, validation et suppression d'activités, liaison avec une séance détaillée, absence de double comptage, isolation des statistiques, fusion cloud des événements, sauvegarde et séparation des comptes. Rendu réel sur mobile et synchronisation avec ton compte à vérifier après déploiement. Spotify et le calcul des muscles restent inchangés.

---

# IRONLOG V24 — Spotify Connect (télécommande)
- Remplace le lecteur V23 à liens par une connexion officielle OAuth PKCE, sans secret client. Le Client ID public de l'application Spotify IRONLOG est préconfiguré.
- Dans Spotify for Developers, l'URI de redirection doit être exactement : https://dounsszerr800.github.io/ironlog/spotify-callback.html
- Installe tous les fichiers à la racine du dépôt GitHub existant (notamment les fichiers spotify-auth.js et spotify-callback.html/.js). Ne modifie pas Supabase. Conserve une sauvegarde JSON de tes séances.
- Sur IRONLOG, connecte-toi à ton compte IRONLOG puis, dans Accueil, accepte les conditions de l'intégration et sélectionne Connecter Spotify. Autorise l'application dans Spotify. Démarre ensuite une musique depuis l'application officielle Spotify.
- Le lecteur montre l'état de lecture, la pochette, le titre et l'artiste ; les commandes passent par l'API Spotify sur l'appareil actif. Il ne diffuse pas lui-même l'audio Spotify. La progression est mise à jour localement entre les lectures de l'état. Les appels automatiques cessent quand l'accueil n'est plus visible.
- Les commandes nécessitent un compte Spotify Premium et un appareil actif compatible ; le mode Personal autorise le propriétaire et jusqu'à cinq utilisateurs ajoutés manuellement dans User Management. Les limites et restrictions de Spotify sont respectées, y compris les refus et les quotas.
- Les jetons sont stockés sous forme chiffrée dans IndexedDB sur cet appareil, séparés par compte IRONLOG, jamais dans Supabase. Il faut relier Spotify sur chaque appareil ; l'autorisation reste valable jusqu'à sa révocation, expiration ou suppression du stockage. Le bouton Déconnecter supprime la connexion locale ; Spotify permet aussi de révoquer l'accès du compte.
- Si l'ouverture de Spotify depuis une PWA mobile change de navigateur et sépare les stockages, effectue la connexion dans le même navigateur (Safari/Chrome) que celui où tu utilises IRONLOG. Cette configuration peut nécessiter une nouvelle autorisation.
- Avant de partager l'intégration, vérifie les conditions et le texte de confidentialité fournis, et les autorisations de ton application Spotify.

---

# IRONLOG V22 — Chronomètre

- Chronomètre accessible en haut de l’accueil, avec affichage heures:minutes:secondes.
- Démarrer, mettre en pause, reprendre et remettre à zéro.
- Le temps écoulé est calculé à partir d'une heure de départ enregistrée ; il reste cohérent après navigation, actualisation, verrouillage de l'écran et retour à l'application, même si le navigateur suspend les rafraîchissements.
- L'état du chrono est enregistré localement sur chaque appareil et n'est pas synchronisé entre appareils. Il ne modifie ni les séances, ni les records, ni les statistiques musculaires.
- Le cloud V21, les anciennes données, les exercices, le modèle 3D et le logo haltère sont conservés.

Installation : décompresse le ZIP puis remplace les fichiers du dépôt GitHub existant. Aucun changement Supabase. Actualise sur le PC et le téléphone. Si nécessaire, ferme puis rouvre l'application ; ne supprime pas le stockage.

Vérifications : syntaxe JavaScript, tests du chrono (démarrage, pause, reprise, remise à zéro, navigation, écran masqué, restauration), tests de régression de rendu et de logique, tests de fusion cloud simulés. Le rendu final sur appareil réel reste à vérifier.

---

# IRONLOG V21 — Logo haltère

Le logo E est remplacé par une haltère rouge sur fond noir dans l’en-tête, l’onglet du navigateur et les icônes de l’application installée. Les fichiers d’icônes sont versionnés pour faciliter leur actualisation. Aucun autre changement dans l’interface, le code des séances, les graphiques, le modèle 3D ou le cloud.

Installe les fichiers de cette archive à la racine du dépôt GitHub existant, comme pour la V20. Actualise ensuite l’application. Si le raccourci du téléphone conserve l’ancienne icône, attends son actualisation ou recrée le raccourci seulement après avoir vérifié que les données sont synchronisées et exporté une sauvegarde JSON.

---

# IRONLOG V20 — Interface et graphiques

## Mise à jour depuis la V19
1. Exporte une sauvegarde JSON dans Paramètres par précaution.
2. Décompresse cette archive, puis dépose **tous les fichiers** à la racine du dépôt GitHub existant Dounsszerr800/ironlog (Add file → Upload files → Commit changes).
3. Attends que GitHub Pages publie. Actualise sur PC et téléphone. Si l'ancienne version reste visible, ferme et relance l'application puis actualise ; ne vide pas le stockage.
4. Le compte Supabase existant, ses règles, les séances et exercices sont conservés. Ne recrée pas de compte et ne modifie pas Supabase. L'adresse de l'application reste la même.

## Améliorations V20
- Interface mobile noir/rouge modernisée, navigation et zones tactiles plus lisibles, en-tête harmonisé avec l'icône existante.
- Radar des onze groupes sur Accueil et Séances : valeurs de séries équivalentes, échelle progressive selon les données, aucun tracé de travail lorsque la semaine est vide.
- Navigation entre les semaines dans Séances et filtres de l'historique (toutes, validées, brouillons).
- Évolution sur un mois calendaire dans Records : sélection d'un exercice et du mois, charge externe maximale par jour ou répétitions pour les mouvements sans lest. Le graphique existant des records établis par mois reste disponible.
- Les brouillons enregistrés restent synchronisés, mais seuls les entraînements validés alimentent les graphiques et records.
- Les bibliothèques nécessaires au modèle 3D sont chargées seulement à l'ouverture de Muscles. La géométrie, les groupes et la palette musculaire n'ont pas changé.
- La synchronisation cloud V19 et les clés de stockage locales sont inchangées.

## Vérifications
Tests JavaScript de rendu et de logique avec des données fictives : radar, validation d'une séance, navigation temporelle, historique filtré, choix du graphique mensuel, état vide, paramètres et 36 exercices. Les tests de fusion cloud V19 passent toujours ; son code est identique. Le moteur de navigateur local n'était pas disponible, donc la vérification visuelle sur le téléphone et le test réel de synchronisation nécessitent la publication.

---

## Historique des versions

# IRONLOG V14 — Correction de la limite trapèzes / grands dorsaux

Cette version corrige le classement anatomique mesh par mesh dans le visualiseur 3D.

## Correction
- Le nom anatomique propre à chaque mesh (`userData.name`) est désormais prioritaire.
- Le champ `group` du mesh propre est utilisé uniquement en repli lorsque le nom ne suffit pas.
- Les métadonnées héritées d'un parent ne sont plus concaténées au nom du mesh pour décider s'il s'agit d'un trapèze ou d'un grand dorsal.
- Cela évite qu'un mesh de grand dorsal hérite à tort de la classe de trapèze (ou l'inverse), ce qui peut provoquer un débordement de couleur à leur frontière.
- Les onze groupes cliquables, la palette V13 et la clé de stockage des séances sont conservés.

## Publication
Remplacer les fichiers du dépôt GitHub par ceux de cette archive, directement à la racine. Le service worker est incrémenté en V14 pour éviter de conserver l'ancienne classification.

## Vérification
JavaScript vérifié avec `node --check`. Tests de classification inclus dans la génération : noms `Left latissimus dorsi` et `Left trapezius` restent indépendants même si le champ `group` contient le nom de l'autre muscle.

Le modèle anatomique est chargé depuis Écorché à distance. Le rendu géométrique final doit donc être confirmé dans le navigateur après publication.


## Bibliothèque V15
La bibliothèque par défaut contient 36 exercices personnalisés, classés par muscle principal et muscles secondaires.


## V16 — progression par exercice
- Ajout d'un graphique de progression dans la fiche de chaque exercice.
- Le graphique suit la charge externe maximale par séance, ou les répétitions si aucune charge n'est renseignée.
- Historique et données locales conservés : clé de stockage `ironlog-data-v1` inchangée.


V17 : le bouton de fin valide la séance et actualise les muscles sollicités. Les groupes musculaires utilisent maintenant une échelle orange : orange clair (un peu travaillé), orange foncé (bien travaillé). Les anciennes séances sont conservées et restent comptabilisées.


## V18 — validation, radar et interface
- Une séance nouvellement enregistrée reste en brouillon et n'alimente pas les statistiques, les muscles ou les records.
- Depuis le détail d'une séance, le bouton « Valider la séance » l'ajoute aux statistiques.
- Une séance modifiée repasse en brouillon et doit être validée à nouveau.
- Les séances historiques sans champ `completed` restent comptabilisées pour préserver l'historique V17.
- Radar hebdomadaire des onze groupes musculaires sur l'accueil.
- Graphique mensuel du nombre de séries sur l'écran Records.
- Logo IRONLOG redessiné en SVG.

Dans la V18, la synchronisation cloud PC/téléphone n'était pas activée : elle nécessite un projet backend et une configuration propre à ton compte (URL publique du projet et clé anon), ainsi qu'un système de connexion. Aucune clé secrète n'est intégrée au code.

## V19 — synchronisation cloud PC / téléphone
Le projet Supabase personnel IRONLOG est préconfiguré avec son URL publique et sa clé publishable. Aucun mot de passe ni clé d’administration n’est incorporé.

### Installer
1. Avant la mise à jour, exporte tes données depuis ⚙ Paramètres sur chaque appareil si tu as des séances importantes.
2. Dans Supabase → Authentication → URL Configuration, configure Site URL :
   https://dounsszerr800.github.io/ironlog/
   Ajoute également cette URL exacte dans Redirect URLs et enregistre.
3. Décompresse l’archive V19. Dans GitHub, ouvre Dounsszerr800/ironlog → Add file → Upload files. Dépose tous les fichiers décompressés à la racine du dépôt (pas le ZIP, pas le dossier parent) et valide le commit. L’URL GitHub Pages reste inchangée.
4. Attends que GitHub Pages ait publié la mise à jour. Ouvre puis actualise l’application sur le PC. Si la V18 reste visible, ferme puis rouvre l’application et actualise de nouveau, sans effacer le stockage.
5. Ouvre ⚙ Paramètres → Synchronisation cloud. Crée un compte IRONLOG (adresse e-mail et mot de passe), confirme l’e-mail si demandé, puis connecte-toi.
6. Sur le PC, attends l’indication SYNCHRONISÉ. Ouvre l’application sur le téléphone, actualise-la, et connecte-toi avec exactement le même compte. Ne crée pas un deuxième compte.
7. Test : enregistre une modification sur l’un des appareils puis regarde l’autre (bouton Synchroniser maintenant ou attendre jusqu’à environ une minute tant que l’app est ouverte).

### Comportement
- Les séances enregistrées, brouillons sauvegardés et exercices personnalisés sont synchronisés. Les records et muscles se recalculent à partir des séances validées.
- Envoi après modification (court délai) et lecture cloud toutes les 60 secondes lorsque l’application est visible, à l’ouverture, au retour au premier plan et à la reconnexion réseau.
- Quand l’application est fermée, le cloud conserve les données déjà envoyées mais l’application ne travaille pas en arrière-plan.
- Les données hors ligne sont conservées dans le stockage local. Le rechargement complet hors ligne dépend aussi du cache PWA et des bibliothèques externes précédemment chargées.
- Les sessions ayant des identifiants distincts sont fusionnées. En cas de modifications simultanées d’une même séance, la version la plus récente est privilégiée et l’autre est conservée dans le champ syncConflicts d’un export JSON. Une modification concurrente avec une suppression conserve la version modifiée.
- Une fois liée à un compte, cette copie locale ne peut pas être envoyée vers un autre compte par inadvertance. La déconnexion ne supprime pas les données locales.
- La table ironlog_data doit avoir les règles RLS par utilisateur configurées dans Supabase. L’accès aux données cloud d’autrui est interdit par ces règles.
- L’export JSON indépendant reste conseillé avant une suppression, un import ou une mise à jour.
- Vérification : syntaxe JavaScript et tests de synchronisation simulée (fusion, suppression, conflits, nouvelle tentative concurrente, réception, modifications pendant le réseau et séparation des comptes). Le test réel de connexion/synchronisation nécessite ton compte et le déploiement GitHub.

