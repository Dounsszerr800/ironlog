# IRONLOG

Carnet personnel de musculation et street workout, conçu en application web installable (PWA), sans framework ni abonnement.

## Mise en ligne avec GitHub Pages

1. Dépose tous les fichiers de ce dossier à la racine du dépôt GitHub.
2. Dans GitHub : **Settings → Pages**.
3. Dans **Build and deployment**, sélectionne **Deploy from a branch**.
4. Choisis la branche **main** et le dossier **/(root)**, puis enregistre.
5. Attends la publication et ouvre l'URL GitHub Pages indiquée dans les paramètres.

## Installation sur téléphone

- Android : ouvrir l'URL avec Chrome, puis menu ⋮ → Installer l'application / Ajouter à l'écran d'accueil.
- iPhone : ouvrir l'URL avec Safari → Partager → Sur l'écran d'accueil.

## Données et confidentialité

- Les séances et exercices personnalisés sont enregistrés dans le stockage local du navigateur (`localStorage`).
- L'application n'envoie pas les données vers un serveur et ne nécessite pas de compte.
- Utilise Paramètres → Exporter mes données pour télécharger un fichier de sauvegarde JSON.
- Le dépôt GitHub est public pour utiliser GitHub Pages gratuitement : ne publie jamais de données personnelles dans les fichiers du dépôt.
- Il n'y a pas de synchronisation automatique entre plusieurs appareils dans cette première version.

## Fichiers

- `index.html` : structure de l'application
- `styles.css` : interface mobile noir et rouge
- `app.js` : séances, bibliothèque, records, statistiques musculaires et sauvegarde locale
- `manifest.json`, `service-worker.js`, `icon.svg` : installation et cache hors ligne
