# IRONLOG V23 — Lecteur officiel Spotify

## Utilisation
1. Ouvre Spotify et sélectionne une playlist, un album ou un titre.
2. Choisis Partager → Copier le lien.
3. Dans IRONLOG, dans Accueil sous Chronomètre, colle le lien dans la section Spotify, ajoute un nom si tu veux, puis clique sur Ajouter et ouvrir.
4. Le lecteur officiel Spotify s'ouvre dans IRONLOG. Utilise ses commandes, ou ouvre Spotify depuis le bouton prévu.
5. Le lecteur peut être réduit pour accéder aux autres écrans d'IRONLOG. Le cadre Spotify n'est pas recréé lors de la navigation interne ou d'un rafraîchissement du contenu dû au cloud. Le bouton × ferme et décharge le lecteur.

Chaque compte IRONLOG peut sauvegarder jusqu'à 20 liens sur son appareil. Les liens ne sont pas synchronisés dans le cloud. Les URL courtes spotify.link ne sont pas résolues : ouvre le lien dans Spotify pour copier une adresse complète open.spotify.com. IRONLOG ne reçoit ni ne conserve de mot de passe, de token Spotify, ni de fichier audio.

**Limites importantes :** l'intégration utilise uniquement le lecteur fourni par Spotify. Il ne s'agit pas d'une télécommande de l'application Spotify déjà ouverte. Les fonctionnalités, publicités, authentification, droits, durée de lecture et commandes disponibles sont déterminés par Spotify selon le compte et l'appareil. Certains navigateurs ou comptes ne permettent que des extraits ou l'ouverture de Spotify. Les restrictions d'abonnement ne sont pas contournées. La continuité de lecture dans le lecteur réduit ou lorsque le navigateur est en arrière-plan dépend également de Spotify et du système mobile. Une actualisation complète de la page ferme le lecteur ; les liens sauvegardés restent disponibles.

Référence officielle : https://developer.spotify.com/personal/documentation/embeds/tutorials/creating-an-embed

## Mise à jour
Décompresse cette archive et dépose tous ses fichiers à la racine du dépôt GitHub IRONLOG, notamment le nouveau fichier spotify.js. Valide les modifications, attends la publication puis actualise l'application. Aucun changement de Supabase ou compte supplémentaire pour IRONLOG. Le cloud et les séances sont inchangés.

## Vérifications
Tests simulés : validation stricte des liaisons Spotify, ouverture volontaire du lecteur officiel, réduction sans recréation de l'iframe, sélection et retrait de liens, conservation locale, séparation des comptes, préservation du chrono, du radar et du catalogue d'exercices, tests cloud V19. La lecture audio réelle, les commandes disponibles selon l'abonnement et le rendu sur téléphone doivent être vérifiés après publication par l'utilisateur.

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
