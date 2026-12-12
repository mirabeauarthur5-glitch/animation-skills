#!/usr/bin/env bash
# Mixe voix off + musique + bruitages, puis encode la vidéo.
#   ./build.sh v2   -> version typo cinétique (finale)
#   ./build.sh v1   -> première version (storyboard « plans illustrés »)
set -euo pipefail
cd "$(dirname "$0")"
V="${1:-v2}"
if [ "$V" = "v2" ]; then DELAY=400; SUF=_v2; FRAMES=out/frames-v2; OUT=SCALMIND-CG_TikTok-01_v2-typo-cinetique.mp4
else DELAY=1800; SUF=; FRAMES=out/frames-index; OUT=SCALMIND-CG_TikTok-01_v1-plans-illustres.mp4; fi
ffmpeg -v error -y -i audio/voixoff.mp3 -i audio/music$SUF.wav -i audio/sfx$SUF.wav -filter_complex "\
[0:a]aresample=44100,pan=stereo|c0=c0|c1=c0,adelay=$DELAY|$DELAY,apad,atrim=0:30,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,asplit=2[vo][sc];\
[1:a]volume=0.32[mu];[mu][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=250[mud];\
[2:a]volume=0.55[fx];\
[vo][mud][fx]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:30[out]" -map "[out]" -ar 44100 -ac 2 audio/mix$SUF.wav
ffmpeg -v error -y -framerate 30 -i $FRAMES/f%04d.jpg -i audio/mix$SUF.wav \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high -movflags +faststart \
  -c:a aac -b:a 192k -shortest "$OUT"
echo "OK : $OUT"
