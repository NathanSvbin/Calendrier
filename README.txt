LE CALENDRIER D'ALYCIA

Lancer le site en local :
1. Décompresser le dossier.
2. Ouvrir un terminal dans le dossier calendrier_alycia.
3. Lancer : python -m http.server 8000
4. Ouvrir : http://localhost:8000/

Pour tester les 24 cases sans attendre les dates :
http://localhost:8000/preview.html
La page d'aperçu est séparée et n'est pas accessible depuis le calendrier principal.

Personnalisation :
- data.csv contient les 24 surprises et leurs liens.
- Pour les cadeaux Robux, renseigner la colonne robux_code avec les codes réels.
- Les liens vidéo/films utilisent un seul lien dans video_url.
- Les jeux et questionnaires sont intégrés dans script.js : quiz PSG (10 questions), quiz de personnalité Monster High et Barbie (10 questions chacun), jeu Monster High (12 questions), blind test (10 phrases énigmatiques) et quiz emojis (10 énigmes), les deux avec 4 artistes au choix. La playlist (case 10) est dans script.js (playlistLinks).

Le calendrier est configuré pour décembre 2026.
