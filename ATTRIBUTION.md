# Attribution du modèle anatomique 3D

Le modèle anatomique utilisé dans l’onglet « Muscles » est :

**Écorché** — https://github.com/Charleeh/ecorche

Licence du modèle : **Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)**.

Crédit demandé par le projet source :

> Écorché (github.com/Charleeh/ecorche), CC BY-SA 4.0. Based on BodyParts3D, © The Database Center for Life Science, CC BY 4.0, and Z-Anatomy by Gauthier Kervyn, CC BY-SA 4.0.

Le modèle est chargé depuis le CDN jsDelivr à l’adresse :
`https://cdn.jsdelivr.net/gh/Charleeh/ecorche@main/model/ecorche.meshopt.glb`

Le code de l’application reste distinct du modèle. Toute redistribution d’une version modifiée du modèle doit respecter la licence CC BY-SA 4.0.


IRONLOG V5 utilise les métadonnées `name`, `group` et `layer` du modèle pour classifier les structures anatomiques. Aucune géométrie du modèle n’est modifiée dans cette version.


## Rendu IRONLOG V9

Le code de visualisation affiche désormais les structures du squelette comme support opaque derrière les muscles et réunit les couches musculaires dans le mode « Complet ». Cette modification concerne uniquement l'affichage à l'exécution ; la géométrie du modèle source n'est pas modifiée. Le modèle source ne contient pas de peau ni de l'ensemble des tissus mous.


## Modifications visuelles IRONLOG V12
Les maillages anatomiques d’origine restent attribués à leur auteur et soumis à leur licence d’origine. IRONLOG V12 applique une teinte rouge uniforme aux maillages non sélectionnables et aux structures de soutien ; cette recoloration ne change pas la géométrie ni la paternité du modèle.

## IRONLOG V32
Le modèle féminin est une adaptation géométrique stylisée à l'exécution du modèle Écorché, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Les maillages et métadonnées anatomiques source sont conservés. Les modifications de géométrie sont définies dans female-model.js et l'anatomie adaptée est distribuée sous CC BY-SA 4.0. Ce n'est pas un modèle féminin médicalement validé.

## IRONLOG V33
Adaptation des normales originales à la déformation en précision flottante, sous la même licence CC BY-SA 4.0.

## V34
Silhouette féminine originale générée dans female-model.js avec combinaison intégrale et panneaux de suivi stylisés. Elle remplace la déformation V32. Le modèle masculin conserve ses attributions.

## V35
La silhouette féminine en combinaison est une création 3D originale pour IRONLOG. Sa géométrie et les 11 zones de sélection sont intégrées à atlas35.glb, compressé avec gltfpack. Cette carte est une représentation stylisée pour le suivi des séances. Le modèle masculin Écorché conserve les attributions et licences indiquées ci-dessus.

## V36
Le fichier atlas36.glb contient la silhouette féminine originale en combinaison avec une texture directionnelle de fibres produite pour IRONLOG et de nouveaux contours. Les vues de la carte masculine ont servi de référence visuelle. Le modèle féminin est un repère sportif stylisé.
