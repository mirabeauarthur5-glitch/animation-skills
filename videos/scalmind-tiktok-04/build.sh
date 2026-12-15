#!/usr/bin/env bash
# Mixe le son et encode la pub (images rendues à 60 i/s → flou de mouvement 180° → 30 i/s).
set -euo pipefail
cd "$(dirname "$0")"
OUT=SCALMIND-CG_Offre-Noel-2026_9x16_v01.mp4
# volume : gain calculé pour viser -14 LUFS intégrés (dynamique conservée), puis limiteur à -1,5 dBFS
PRE="[0]volume=0.80[m];[1]volume=1.0[s];[m][s]amix=inputs=2:normalize=0"
I=$(ffmpeg -hide_banner -i audio/music.wav -i audio/sfx.wav -filter_complex "$PRE,ebur128" -f null - 2>&1 | grep -A2 "Integrated loudness" | grep " I:" | awk '{print $2}')
G=$(python3 -c "print(-13.0-($I))")
ffmpeg -v error -y -i audio/music.wav -i audio/sfx.wav -filter_complex \
  "$PRE,volume=${G}dB,alimiter=limit=0.78:attack=3:release=60:level=disabled[a]" -map "[a]" -ar 44100 audio/mix.wav
ffmpeg -v error -y -framerate 60 -i out/frames-index/f%04d.jpg -i audio/mix.wav \
  -vf "tmix=frames=2:weights='1 1',fps=30" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high -movflags +faststart \
  -c:a aac -b:a 320k -shortest "$OUT"
echo "OK : $OUT"
