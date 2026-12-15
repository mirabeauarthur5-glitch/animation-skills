# SCALMIND CG — Pub « Offre digitale de Noël 2026 » (30 s, 9:16)

Pub verticale 1080×1920, 30 i/s, en français, sans visage. Elle présente l'offre **site One Page professionnel + assistant IA intégré à 80 000 FCFA**, valable jusqu'au 25 décembre 2026.

- Direction artistique : minimalisme de la référence (titres animés mot à mot, pastilles, trait dessiné à la main) dans un décor sombre, architectural et en 3D.
- Couleurs de la marque : bleu nuit #0B1630, orange #FF7A1A, blanc glacé #F4F7F8, argent #A9BBC5.
- Police : Inter Display.

## Plans

| Temps | Plan | Contenu |
|---|---|---|
| 0–4 s | Ouverture | Un balayage de lumière révèle une interface en fil de fer · « Votre entreprise mérite une présence digitale. » |
| 4–10 s | Transformation | Le fil de fer devient le site démo (navigateur puis téléphone, parallaxe et profondeur de champ) · « Un site. Une image de marque plus forte. » |
| 10–16 s | Intelligence | On touche la bulle du site et elle s'ouvre sur l'assistant IA : question du visiteur, réponse, boutons · « Plus qu'un site. Une expérience intelligente. » |
| 16–23 s | Offre | Une ligne s'ouvre sur « 80 000 FCFA », avec impact, onde de choc et reflet métallique · SITE ONE PAGE PROFESSIONNEL + ASSISTANT IA INTÉGRÉ · OFFRE SPÉCIALE NOËL |
| 23–27,5 s | Conversion | Formulaire de contact · « Écrivez-nous et laissez votre numéro de téléphone. » · « Notre développeur vous contactera… » · date limite |
| 27,5–30 s | Signature | Logo SCALMIND CG et signature sonore · rappel de l'offre et de la date |

Le restaurant « Le Fleuve » est un **site démo fictif**, marqué « SITE DÉMO » et « DÉMO » à l'écran. La vidéo ne contient aucune coordonnée, aucun témoignage ni aucune garantie. Le numéro saisi dans le formulaire est masqué (+242 •• ••• ••••).

## Fabrication

- `index.html` : la page expose `window.renderFrame(t)` ; le décor 3D (sol, piliers de lumière, brume, balayages) est dessiné sur un canvas.
- `render.js` rend les images avec Playwright. Exemples : `node render.js --fps 60` pour tout le film, `--from/--to` pour une plage, `--stills 2.6,17.5` pour quelques images fixes.
- `audio/make_audio.py` synthétise la musique électronique (120 BPM) et les bruitages, chaque son étant calé sur un événement de la page.
- `build.sh` mixe le son (≈ −14 LUFS, limiteur à −1,9 dBFS) et encode en H.264. Les images sont rendues à 60 i/s puis fusionnées deux par deux pour obtenir un flou de mouvement réel à 30 i/s.
- `assets/plat.jpg` est une photo générée par IA (ElevenLabs, Seedream 5 Pro) pour le site démo.

Sortie : `SCALMIND-CG_Offre-Noel-2026_9x16_v01.mp4`.
