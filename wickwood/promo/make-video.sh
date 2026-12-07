#!/bin/sh
# Assemble une vidéo CrazyGames : image de couverture (1,3 s) -> fondu -> images de jeu. Sans son.
# Usage : ./make-video.sh COUVERTURE.png DOSSIER_IMAGES LARGEUR HAUTEUR SORTIE.mp4
# Paysage : 1920 1080   |   Portrait (2:3) : 1080 1620   |   516 images + couverture = 18 s
ffmpeg -y -loglevel error -loop 1 -framerate 30 -t 1.3 -i "$1" -framerate 30 -i "$2/%04d.jpg" \
 -filter_complex "[0:v]scale=$3:$4,setsar=1,format=yuv420p,fps=30[a];[1:v]scale=$3:$4,setsar=1,format=yuv420p[b];[a][b]xfade=transition=fade:duration=0.4:offset=0.9[v]" \
 -map "[v]" -an -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -movflags +faststart "$5"
