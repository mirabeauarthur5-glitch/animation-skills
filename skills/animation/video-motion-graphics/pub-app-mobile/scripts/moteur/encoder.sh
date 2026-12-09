#!/usr/bin/env bash
# Assemble les sous-images en vidéo : flou de mouvement, grain, vignette, son.
# moteur/encoder.sh <dossier-images> <sortie-sans-extension> [echantillons=4]
#   -> <sortie>.mp4 (avec musique et effets) et <sortie>-sans-son.mp4 (pour ajouter une musique Instagram)
set -euo pipefail
FRAMES="$1"; OUT="$2"; N="${3:-4}"
HERE="$(cd "$(dirname "$0")" && pwd)"
LAST=$((N - 1))

python3 "$HERE/sons.py" mixage "$FRAMES/cues.json" "$OUT.wav"

ffmpeg -v error -y -framerate $((30 * N)) -i "$FRAMES/%06d.jpg" \
  -vf "tmix=frames=$N,select='eq(mod(n\,$N)\,$LAST)',setpts=N/30/TB,noise=alls=4:allf=t,vignette=angle=0.32,format=yuv420p" \
  -r 30 -c:v libx264 -preset slow -b:v 12M -maxrate 16M -bufsize 24M -profile:v high -movflags +faststart -an "$OUT-sans-son.mp4"

ffmpeg -v error -y -i "$OUT-sans-son.mp4" -i "$OUT.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT.mp4"
rm -f "$OUT.wav"
echo "Vidéo : $OUT.mp4 et $OUT-sans-son.mp4"
