# IRONLOG

Carnet personnel de musculation et street workout, conçu comme une application web installable (PWA).

## Fonctionnalités

- Séances personnalisées et journal des séries.
- Bibliothèque d'exercices salle et street workout.
- Records personnels.
- Suivi musculaire hebdomadaire avec un véritable modèle anatomique 3D rotatif à 360°, composé de muscles séparés et sélectionnables.
- Couleurs musculaires automatiques : vert (aucune série suivie), orange (moins de 5 séries équivalentes), rouge (5 séries équivalentes ou plus).
- Export et import des données d'entraînement.

## Mise en ligne avec GitHub Pages

1. Dépose tous les fichiers de ce dossier à la racine du dépôt GitHub.
2. Dans GitHub : **Settings → Pages**.
3. Sélectionne **Deploy from a branch**, branche **main**, dossier **/(root)**.
4. Attends la publication GitHub Pages puis ouvre l'URL de ton dépôt.

## Installation sur téléphone

- Android : ouvrir l'URL avec Chrome, puis menu ⋮ → Installer l'application / Ajouter à l'écran d'accueil.
- iPhone : ouvrir l'URL avec Safari → Partager → Sur l'écran d'accueil.

## Données et confidentialité

- Les séances et exercices personnalisés sont enregistrés localement dans le navigateur (`localStorage`).
- L'application n'envoie pas les données d'entraînement vers un serveur et ne nécessite pas de compte.
- Les fichiers du dépôt GitHub sont publics pour utiliser GitHub Pages gratuitement : ne publie jamais de données personnelles dans le dépôt.
- Il n'y a pas de synchronisation automatique entre plusieurs appareils.
- Le modèle anatomique 3D Écorché est chargé depuis jsDelivr. Il contient des structures musculaires distinctes et est publié sous licence CC BY-SA 4.0 ; les crédits sont dans ATTRIBUTION.md. Une connexion internet est nécessaire pour charger le modèle et Three.js.
