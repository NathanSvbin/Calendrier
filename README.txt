LE CALENDRIER D'ALYCIA
======================

Fichiers :
- index.html : calendrier destiné à Alycia.
- preview.html : page de test séparée qui déverrouille les 24 cases.
  Elle n'est volontairement liée nulle part depuis index.html.
- data.csv : contenu des surprises. La colonne id correspond au jour du mois.
- style.css : styles.
- script.js : interactions et déverrouillage par date.

Lancer en local :
1. Décompresser le dossier.
2. Ouvrir un terminal dans ce dossier.
3. Lancer : python -m http.server 8000
4. Ouvrir http://localhost:8000/

Pour tester : ouvrir directement http://localhost:8000/preview.html
La page principale ne possède aucun bouton ni paramètre permettant d'activer l'aperçu.

Le calendrier utilise décembre 2026. Les cases se déverrouillent à leur date.
Les surprises sont mélangées pour alterner musique, films, quiz, PSG et Robux.

CSV :
- id : jour (1 à 24)
- video_url : lien vidéo / bande-annonce
- image_url : laissé vide volontairement (aucune image dans les cartes)
- external_url : lien complémentaire (Spotify, plateforme, etc.)
- robux_code : à compléter manuellement avec les codes cadeaux réels.

Vérifier les liens et ajouter les codes Roblox avant livraison.
