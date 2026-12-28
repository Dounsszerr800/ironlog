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

La synchronisation cloud PC/téléphone n'est pas activée dans cette archive : elle nécessite un projet backend et une configuration propre à ton compte (URL publique du projet et clé anon), ainsi qu'un système de connexion. Aucune clé secrète n'est intégrée au code.
