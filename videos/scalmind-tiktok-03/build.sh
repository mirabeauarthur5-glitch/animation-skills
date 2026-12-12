#!/usr/bin/env bash
# Encode la vidéo avant/après (images de out/frames-index + audio/mix.wav).
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -v error -y -framerate 30 -i out/frames-index/f%04d.jpg -i audio/mix.wav \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -movflags +faststart \
  -c:a aac -b:a 192k -shortest SCALMIND-CG_TikTok-03_avant-apres-danse.mp4
echo "OK : SCALMIND-CG_TikTok-03_avant-apres-danse.mp4"
