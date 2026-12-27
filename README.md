# IRONLOG V9 — rendu anatomique opaque

Cette version corrige le rendu du modèle 3D :

- Les maillages du squelette (os, cartilages, dents et yeux) ne sont plus masqués ; ils servent de support anatomique derrière les muscles.
- Le mode **Complet** affiche en même temps les muscles superficiels, les muscles profonds et le squelette.
- Les modes **Superficiels** et **Profonds** restent disponibles ; le squelette de soutien demeure visible dans les deux modes.
- Les matériaux des os et muscles sont explicitement opaques (`transparent=false`, `opacity=1`, `depthWrite=true`, `depthTest=true`).
- Les 11 groupes cliquables, la clé de stockage locale `ironlog-data-v1`, les séances et les records sont conservés.

## Installation
1. Exporter une sauvegarde de ses données depuis les paramètres IRONLOG.
2. Extraire cette archive.
3. Dans le dépôt GitHub `ironlog`, cliquer sur **Add file → Upload files**.
4. Déposer les fichiers extraits à la racine et remplacer les fichiers du même nom.
5. Vérifier `index.html`, `app.js`, `styles.css` et `service-worker.js`, puis faire **Commit changes**.
6. Actualiser la page publiée. Le cache passe à V9.

## Limite importante du modèle source
Le modèle Écorché comprend le squelette et les muscles, mais n'inclut pas la peau ni tous les tissus mous/organes. Réactiver le squelette et les deux couches musculaires remplit les principales ouvertures anatomiques (sternum, côtes, colonne, crâne), mais ne peut pas garantir l'absence absolue de tout vide dans les zones où le modèle source ne fournit aucune géométrie. Pour une enveloppe corporelle complètement continue, il faudrait ajouter une vraie géométrie de remplissage/peau compatible avec ce modèle, et la contrôler visuellement.

Voir `ATTRIBUTION.md` pour les crédits et licences du modèle.
