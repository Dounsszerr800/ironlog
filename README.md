# IRONLOG V7 — 11 groupes musculaires sélectionnables

Cette mise à jour remplace les fichiers du dépôt IRONLOG existant.

## Installation
1. Extraire cette archive.
2. Dans le dépôt GitHub `ironlog`, cliquer sur **Add file → Upload files**.
3. Déposer les fichiers extraits à la racine du dépôt.
4. Vérifier que `index.html`, `app.js`, `styles.css` et `service-worker.js` remplacent les versions précédentes.
5. Cliquer sur **Commit changes**.

L'entrée de l'application est `index.html`, qui charge maintenant `app.js?v=7` et `styles.css?v=7`. Le service worker utilise un nouveau nom de cache pour retirer l'ancien cache V6.

## Carte musculaire
Seuls 11 groupes sont cliquables : biceps, triceps, trapèzes, grands dorsaux, ischio-jambiers, quadriceps, mollets, épaules (deltoïdes), abdos (grand droit et obliques), pectoraux et avant-bras.

Toutes les autres structures musculaires restent visibles en rouge et ne sont pas sélectionnables. Les portions reconnues comme appartenant à un groupe autorisé sont réunies sous une seule sélection, des deux côtés et sur les couches visibles. Les 11 groupes autorisés gardent le code couleur hebdomadaire vert/orange/rouge.

Les autres fonctions conservent la clé de stockage locale `ironlog-data-v1`. Par précaution, exporter une sauvegarde dans les Paramètres avant une mise à jour.

Le modèle Écorché est téléchargé depuis Internet ; une connexion est donc nécessaire pour afficher le modèle 3D. Voir `ATTRIBUTION.md` pour les crédits et licences.


## V8 — Sélection unique par groupe

- Un seul sélecteur visible par groupe musculaire (11 au total).
- Un clic sur n'importe quelle portion anatomique appartenant à un groupe sélectionne ce groupe entier.
- Les côtés gauche et droit ainsi que les chefs/portions anatomiques partagent la même clé de sélection.
- La sélection met en évidence toutes les parties du groupe en même temps.
- Version de cache incrémentée pour forcer le chargement des nouveaux fichiers sur mobile.
