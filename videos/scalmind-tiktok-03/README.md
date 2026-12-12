# SCALMIND CG : vidéo 03, avant / après d'un montage de danse

Vidéo vitrine de 28,5 s, 1080 × 1920, 30 i/s, inspirée des 3 références « before / after » envoyées. Elle montre ce que SCALMIND CG fait d'une vidéo brute.

- **Fichier** : `SCALMIND-CG_TikTok-03_avant-apres-danse.mp4`
- **Source** : `source/jerusalem_brut.mp4` (danse de groupe en costume, 45 s). Extrait utilisé : de 11,45 s à 33,7 s, calé sur les temps (161 BPM).
- **Son** : la chanson d'origine, « Jérusalem » de KS Bloom (crédit affiché à l'écran), plus des bruitages synthétisés.

## Ce que montre la vidéo

- **À gauche, la carte « Avant · brut »** : la vidéo d'origine, en noir et blanc, sans effets.
- **À droite, la carte « Après · SCALMIND »**, qui défile en même temps :
  - un étalonnage plus chaud et plus contrasté, qui fait ressortir le blazer orange ;
  - un recadrage qui change à chaque mesure et des zooms qui pulsent sur chaque temps ;
  - des flashs et des secousses sur les mots forts ;
  - les paroles animées mot par mot, avec les mots forts en orange ;
  - un effet « clones » (trois copies du danseur en décalé) ;
  - un final stroboscopique et des lumières orange.
- **La fin** : « Même vidéo. Même prise. La différence ? Le montage. », puis le logo et l'appel « Tu filmes ? Commente « MONTAGE » ».

Les paroles viennent d'une page de paroles en ligne (afroduc.com, « KS Bloom – Jérusalem »), vérifiées contre la transcription automatique. Les ad-libs « Nis, Nis » ne figurent pas dans les paroles publiées : ils ne sont pas sous-titrés.

## Refaire le rendu

```bash
# 1. images de l'extrait (étalonnées pour « Après », noir et blanc pour « Avant »)
ffmpeg -ss 11.45 -t 22.3 -i source/jerusalem_brut.mp4 -map 0:v:0 -vf "fps=30,scale=720:1280:flags=lanczos,eq=contrast=1.14:saturation=1.25:gamma=0.96:brightness=-0.01,colorbalance=rs=0.03:bs=-0.03:rh=0.02:bh=-0.04,curves=master='0/0 0.25/0.21 0.75/0.8 1/1',unsharp=5:5:0.5" -q:v 3 assets/apres/%04d.jpg
ffmpeg -ss 11.45 -t 22.3 -i source/jerusalem_brut.mp4 -map 0:v:0 -vf "fps=30,scale=360:640,hue=s=0,eq=contrast=0.92:brightness=0.03" -q:v 4 assets/avant/%04d.jpg
ffmpeg -ss 11.45 -t 30 -i source/jerusalem_brut.mp4 -vn -ac 2 -ar 44100 source/musique_segment.wav
# 2. son
python3 audio/make_sfx.py
ffmpeg -i source/musique_segment.wav -i audio/sfx.wav -filter_complex "[0:a]atrim=0:28.5,afade=t=in:d=0.05,afade=t=out:st=26.6:d=1.9[m];[1:a]volume=0.5[f];[m][f]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[o]" -map "[o]" -ar 44100 -ac 2 audio/mix.wav
# 3. images et encodage
node render.js                  # 855 images dans out/frames-index
./build.sh                      # encodage MP4
```
