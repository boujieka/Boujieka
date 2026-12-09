# Vidéo de lancement, tome IV

Chaîne de fabrication (planches finales dans `../kdp_tome4` : dossier `fin/` du dossier de travail).

1. Voix off : un fichier WAV par réplique dans `vo_p/`, nommé selon `lines.tsv` (N01, N02, D04, I06...).
   Version provisoire : voix de synthèse locale Piper `fr_FR-upmc-medium` (licence CC BY-SA 4.0).
   Pour passer à une voix professionnelle, remplacer les fichiers de `vo_p/` en gardant les noms, puis relancer les étapes 3 et 4.
2. Musique et bruitages synthétisés : `python3 music.py main music_main.wav` et `python3 music.py short music_short.wav`.
3. Image : `python3 render.py main v_main.mp4` (1920x1080, 30 i/s) et `python3 render.py short v_short.mp4` (1080x1920).
4. Mixage : `python3 mix.py main v_main.mp4 Lancement_T4_16x9.mp4` (musique atténuée sous la voix, -14 LUFS).

Les vidéos finales ne sont pas versionnées (plus de 100 Mo pour la version 16:9).
