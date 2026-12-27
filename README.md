# IRONLOG V12 — finition finale du modèle anatomique et correction des fenêtres

## Modifications V12
- Tous les muscles non sélectionnables et les structures de soutien utilisent une seule teinte rouge foncé : `#a91f27`. Les anciennes variations de couleur intégrées aux vertex colors sont neutralisées pour ces surfaces.
- Le rouge de statut « Bien travaillé » des 11 groupes sélectionnables utilise également `#a91f27`. Les statuts vert et orange restent disponibles pour le suivi hebdomadaire.
- Les détails anatomiques restent visibles grâce à la géométrie, aux normales et à l'éclairage 3D ; les nuances blanches/rouges issues des couleurs intégrées au modèle ne modifient plus la teinte de base.
- Les commandes « Superficiels » et « Profonds » sont supprimées. Les couches musculaires superficielles et profondes sont affichées ensemble en permanence, avec le squelette de soutien.
- Correction du bug de fermeture des fenêtres : l'ancien `stopPropagation()` sur la fenêtre bloquait l'écouteur de clic global et empêchait le bouton × ainsi que les actions à l'intérieur de certaines fenêtres de fonctionner. Les clics remontent maintenant vers le gestionnaire central.
- Le bouton de fermeture possède une zone tactile plus grande. La touche Échap ferme également la fenêtre ouverte.
- La clé de stockage locale `ironlog-data-v1` est inchangée : les séances, records et exercices personnalisés ne sont pas migrés ni effacés.
- Cache PWA et URL des scripts passés en V12.

## Installation
1. Exporter une sauvegarde IRONLOG par précaution.
2. Extraire cette archive ZIP.
3. Dans le dépôt GitHub `ironlog`, cliquer sur **Add file → Upload files**.
4. Déposer les fichiers extraits à la racine du dépôt en remplaçant les fichiers de même nom.
5. Vérifier que `index.html`, `app.js`, `styles.css`, `service-worker.js`, `manifest.json` et les icônes sont directement à la racine.
6. Cliquer sur **Commit changes**.
7. Ouvrir IRONLOG dans le navigateur, actualiser la page. Pour la PWA installée, fermer complètement l'application puis la rouvrir.

## Vérifications
- Syntaxe JavaScript vérifiée avec Node.js.
- Archive ZIP et présence des fichiers principaux vérifiées.
- Contrôles statiques confirmés : aucun sélecteur de couche superficielle/profonde ne reste dans l'interface, le gestionnaire de fenêtre n'interrompt plus la propagation des clics, et les versions de cache sont V12.
- Le rendu 3D et les interactions tactiles finales doivent être confirmés après publication sur l'appareil, car l'aperçu dépend du chargement distant du modèle GLB.

Voir `ATTRIBUTION.md` pour les crédits et licences du modèle anatomique.


## V13 — palette de muscles
- Rouge profond : `#70121b`.
- Vert au repos : `#174b2d`.
- Vert légèrement éclairci à la sélection : `#23623b`.
- Les groupes orange conservent leur couleur de sollicitation.
- Clé de stockage conservée (`ironlog-data-v1`) afin de préserver les données existantes.
