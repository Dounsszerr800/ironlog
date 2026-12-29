# IRONLOG V45

## Installation

1. Décompresse l’archive. Dans le dépôt GitHub de ton application, ouvre **Add file → Upload files**.
2. Glisse tous les fichiers décompressés à la racine du dépôt, au même niveau que le fichier index.html. Vérifie que nutrition.js et muscles-v45.webp sont présents.
3. Clique sur **Commit changes**. Attends que GitHub Pages termine la publication.
4. Ferme les anciennes pages d’IRONLOG sur tes appareils et rouvre l’application sur le téléphone et le PC. Vérifie que la carte **Nutrition** apparaît au-dessus du chronomètre sur les deux appareils avant la première saisie. Garde tes données de navigation.

Le journal utilise la synchronisation déjà configurée. Aucune nouvelle table à créer dans Supabase.

## Nutrition

La carte de l’accueil additionne les calories en kcal, les protéines en grammes et l’eau en litres. Les quantités sont calculées à partir de tes saisies.

- **+ Aliment** ouvre la fiche. Recopie les calories et protéines pour 100 g, 100 ml ou une portion, puis indique la quantité consommée. Si les valeurs correspondent au produit cru, utilise le poids cru.
- Pour un repas dont tu connais déjà les totaux, sélectionne **1 portion** et indique **1** comme quantité. Tu peux aussi ajouter séparément ses ingrédients.
- Les aliments récents apparaissent quand tu rouvres la fiche. Tape une partie du nom pour les retrouver. Touche celui de ton choix et adapte la quantité.
- **+ 250 ml** enregistre un verre. La flèche à droite ouvre les autres volumes. Tu peux saisir des ml, des cl ou des litres, avec une virgule ou un point. Seules les saisies d’eau alimentent le compteur d’eau.
- **Journal** affiche les entrées du jour. Touche une ligne pour la modifier ou la supprimer.
- **Historique** permet de choisir une journée passée et d’y ajouter un oubli. Les flèches changent le jour affiché. Les compteurs du jour repartent à zéro à minuit, heure locale. Une fiche ouverte avant minuit garde la date affichée sur la fiche.

Les totaux sont arrondis après addition. Les calories et les protéines s’affichent avec une décimale au maximum. L’eau est enregistrée au millilitre près.

## Sauvegarde

Les entrées sont stockées dans le navigateur de cet appareil, comme les séances. Elles restent sur l’appareil après une déconnexion. Utilise ton propre profil de navigateur si tu partages l’appareil.

Avec le même compte IRONLOG, l’application synchronise les entrées à chaque enregistrement et vérifie les changements toutes les minutes lorsqu’elle est visible. Après une saisie hors ligne, rouvre l’application avec du réseau et vérifie l’indicateur de synchronisation. Les anciennes versions de l’application ne connaissent pas ce journal.

## Exercices et circuits

- Les miniatures à droite des exercices montrent le muscle principal en vert. Elles suivent le modèle choisi dans les paramètres. Les exercices personnalisés sans zone correspondante sur la carte gardent leur libellé.
- Dans une séance **Street workout → Circuit**, choisis le nombre de tours, le repos en secondes et les répétitions. Touche **+ Lest** uniquement pour les mouvements lestés. Une valeur vide ou nulle ne rajoute aucune charge. Le poids s’applique à chaque tour effectué.
- Enregistrer crée un brouillon. Valider détermine les tours réalisés et met à jour les records et les muscles.
- L’onglet **Muscles** garde ses 12 groupes et le modèle à faire tourner à 360°. La couleur hebdomadaire dépend des séries des séances validées depuis lundi. Les miniatures du catalogue restent indépendantes de ce bilan.
