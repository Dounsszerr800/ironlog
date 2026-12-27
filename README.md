# IRONLOG — mise à jour V4

Cette archive corrige le mélange des versions qui pouvait laisser apparaître l'ancien mannequin.

## Fichiers à téléverser à la racine du dépôt

- `index.html` : pointe vers le nouveau fichier `app-v4.js`.
- `app-v4.js` : application avec chargement du modèle anatomique Écorché.
- `styles.css`, icônes, manifeste et `ATTRIBUTION.md`.
- `service-worker.js` : cache `ironlog-shell-v4`, qui remplace l'ancien cache V3.

Téléverse tous les fichiers de cette archive à la racine de `ironlog` et valide avec **Commit changes**. L'ancien `app.js` peut rester dans le dépôt : `index.html` ne l'utilise plus.

Le modèle anatomique 3D Écorché est récupéré depuis jsDelivr à sa première ouverture. Une connexion Internet est donc nécessaire pour cette partie. Le modèle est sous licence CC BY-SA 4.0 ; voir `ATTRIBUTION.md`.
