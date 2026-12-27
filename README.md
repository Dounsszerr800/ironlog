# IRONLOG V10 — finition couleur anatomique

Cette version corrige l'effet « os blancs » visible dans le mode complet du modèle 3D.

## Modifications
- Le squelette reste visible comme support opaque pour limiter les trous visuels.
- Les meshes de soutien sont recolorés en teintes chaudes et anatomiques : terracotta/rose pour les os, rose clair pour les cartilages et teintes plus sombres pour les dents/yeux.
- Les ombres de vertex du modèle sont conservées sous forme de nuances, au lieu d'un blanc uniforme.
- Les meshes musculaires gardent le système de couleurs IRONLOG : vert/orange/rouge pour les 11 groupes sélectionnables et rouge pour les autres groupes.
- Les tendons et aponévroses clairs présents dans les vertex colors des meshes musculaires restent visibles.
- La clé de stockage locale `ironlog-data-v1` est inchangée : séances et records ne sont pas migrés ni effacés.
- Cache PWA et URL des scripts passés à V10.

## Installation
1. Exporter une sauvegarde IRONLOG par précaution.
2. Extraire cette archive.
3. Dans le dépôt GitHub `ironlog`, ouvrir **Add file → Upload files**.
4. Déposer les fichiers extraits à la racine en remplaçant les fichiers de même nom.
5. Vérifier que `index.html`, `app.js`, `styles.css`, `service-worker.js`, `manifest.json` et les icônes sont à la racine.
6. Faire **Commit changes**.
7. Ouvrir le site, puis forcer l'actualisation. Sur le téléphone, fermer complètement l'application installée puis la rouvrir ; si l'ancien cache persiste, ouvrir le site dans le navigateur et actualiser.

## Limite du modèle
Le modèle Écorché utilisé est constitué de meshes de muscles et de squelette, sans véritable enveloppe de peau. La V10 harmonise visuellement les surfaces osseuses/cartilagineuses qui servent de support ; elle ne transforme pas la géométrie osseuse en vrais muscles ou en peau. Le rendu final doit être vérifié dans le navigateur et sur le téléphone après publication.

Voir `ATTRIBUTION.md` pour les crédits et licences du modèle anatomique.


## V11 — uniform red anatomy support

Les structures de support auparavant blanches (os, cartilages, dents et yeux) utilisent maintenant le même rouge `#d93642` que les muscles non sélectionnables. Le relief reste visible par de légères variations de luminosité en niveaux de gris multipliées par ce rouge. Cache du service worker incrémenté en V11.
