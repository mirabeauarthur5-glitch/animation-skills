#!/usr/bin/env bash
# Tire des images repères d'un enregistrement d'écran, pour mesurer les vrais écrans.
#   bash scripts/extraire-reperes.sh <video.mp4> <dossier-sortie> [toutes-les-N-secondes=2]
# -> r<seconde>.png en 480 px de large (l'échelle des écrans du modèle) + planche.jpg (vue d'ensemble).
# Les images contiennent les données réelles de la personne : ne jamais les publier telles quelles.
set -euo pipefail
V="$1"; O="$2"; N="${3:-2}"
mkdir -p "$O"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V" | cut -d. -f1)
for ((s=0; s<=DUR; s+=N)); do
  ffmpeg -v error -y -ss "$s" -i "$V" -frames:v 1 -vf "scale=480:-2" "$O/r$s.png"
done
COUNT=$(ls "$O"/r*.png | wc -l); COLS=12; ROWS=$(( (COUNT + COLS - 1) / COLS ))
ffmpeg -v error -y -pattern_type glob -i "$O/r*.png" -vf "scale=160:-2,tile=${COLS}x${ROWS}:padding=4" -frames:v 1 "$O/planche.jpg" 2>/dev/null \
  || echo "(planche non faite : regarder les images une par une)"
echo "$COUNT images dans $O (nom = seconde de l'enregistrement). Ordre de la planche : alphabétique."
