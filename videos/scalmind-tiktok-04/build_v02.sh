#!/usr/bin/env bash
# v02 : son (voix off découpée + musique + bruitages) puis encodage.
# Images rendues avant à 60 i/s :  node render.js --page v02.html --fps 60  (→ out/frames-v02)
# Flou de mouvement 180° (moyenne de 2 images) → 30 i/s.
set -euo pipefail
cd "$(dirname "$0")"
OUT=SCALMIND-CG_Offre-Noel-2026_9x16_v02.mp4
OUT_NOVO=SCALMIND-CG_Offre-Noel-2026_9x16_v02_sans-voix.mp4
[ -f audio/vo_raw.wav ] || ffmpeg -v error -y -i audio/vo_mbayo.mp3 -ac 1 -ar 44100 audio/vo_raw.wav
python3 audio/make_audio_v02.py
# niveau : gain calculé vers -13 LUFS, puis limiteur (crêtes sous -1 dBTP) → environ -14 LUFS intégrés
level () {
  local I G
  I=$(ffmpeg -hide_banner -i "$1" -af ebur128 -f null - 2>&1 | grep -A2 "Integrated loudness" | grep " I:" | awk '{print $2}')
  G=$(python3 -c "print(-13.0-($I))")
  ffmpeg -v error -y -i "$1" -af "volume=${G}dB,alimiter=limit=0.8:attack=3:release=60:level=disabled" -ar 44100 "$2"
}
level audio/mix_v02_pre.wav audio/mix_v02.wav
level audio/mix_v02_novo_pre.wav audio/mix_v02_sans-voix.wav
VF="tmix=frames=2:weights='1 1',fps=30"
ffmpeg -v error -y -framerate 60 -i out/frames-v02/f%04d.jpg -i audio/mix_v02.wav -vf "$VF" \
  -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -profile:v high -movflags +faststart \
  -c:a aac -b:a 320k -shortest "$OUT"
ffmpeg -v error -y -i "$OUT" -i audio/mix_v02_sans-voix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest "$OUT_NOVO"
echo "OK : $OUT et $OUT_NOVO"
