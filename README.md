# IRONLOG V6 — carte anatomique individuelle

Application personnelle salle + street workout.

## Installation dans le dépôt GitHub existant

Cette archive est faite pour le dépôt actuel qui utilise `index.html`, `app.js`, `styles.css` et `service-worker.js` à la racine.

1. Extraire cette archive sur l'ordinateur.
2. Dans GitHub, ouvrir le dépôt `ironlog` et choisir **Add file → Upload files**.
3. Déposer les fichiers extraits à la racine du dépôt.
4. Vérifier que les fichiers `index.html`, `app.js`, `styles.css` et `service-worker.js` sont dans la liste.
5. Cliquer sur **Commit changes**.

Ne dépose pas le fichier ZIP lui-même. Les noms des quatre fichiers ci-dessus doivent remplacer ceux déjà présents. Le point d'entrée est `index.html`, qui charge `app.js?v=6`.

## Carte musculaire V6

- Modèle 3D Écorché, rotatif à 360 degrés.
- Sélection d'un muscle anatomique logique en un seul appui. Les surfaces multiples d'un même muscle et ses côtés gauche/droit sont réunis sous une sélection unique.
- Deux couches séparées : muscles superficiels et muscles profonds. Les muscles profonds sont sélectionnables après passage sur l'onglet « Profonds ».
- Chaque muscle sélectionné affiche son nom anatomique et le groupe d'entraînement utilisé pour calculer son volume.
- Les couleurs hebdomadaires restent liées aux exercices enregistrés : vert, orange, rouge.

Le modèle Écorché est un modèle anatomique pédagogique 3D. L'image de référence fournie est une illustration 2D ; le modèle interactif reprend une anatomie musculaire détaillée dans un corps unique rotatif, mais ne peut pas être une copie pixel pour pixel de l'illustration.

Le modèle 3D est chargé depuis le dépôt Écorché avec connexion Internet. Voir `ATTRIBUTION.md` pour les crédits et licences.

## Données

Les données gardent la clé locale `ironlog-data-v1`. Par précaution, exporter une sauvegarde dans les Paramètres avant une mise à jour.
