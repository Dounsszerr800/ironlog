# IRONLOG V5

Application personnelle de suivi musculation et street workout.

## Mise en ligne
Importer les fichiers de cette archive à la racine du dépôt GitHub Pages et remplacer les fichiers homonymes. Le point d’entrée est `index.html`, qui charge maintenant `app-v5.js`.

## Carte musculaire V5
- Utilise le modèle Écorché et les métadonnées anatomiques (nom, groupe, couche).
- Sépare les trapèzes, grands dorsaux, rhomboïdes, grand rond et érecteurs du rachis.
- Sépare les muscles des avant-bras des muscles intrinsèques des mains et des pieds.
- Sépare adducteurs de la cuisse, tibial antérieur et fibulaires.
- Le raycasting teste toutes les surfaces musculaires afin qu’un muscle non suivi bloque les clics traversants.
- La sélection affiche le nom du muscle anatomique sélectionné, ainsi que son groupe suivi.
- Les anciennes séances notées « Dos » et « Épaules » sont réparties entre les sous-groupes, sans multiplier le volume total.

Les données locales sont conservées sous la même clé de stockage (`ironlog-data-v1`). Fais une sauvegarde dans Paramètres avant toute mise à jour majeure, par précaution.

Le modèle nécessite une connexion Internet lors de son chargement. Voir `ATTRIBUTION.md` pour les crédits et licences.
