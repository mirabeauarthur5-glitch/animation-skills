# SCALMIND CG — Pub « Offre digitale de Noël 2026 » (30 s, 9:16)

Pub verticale 1080×1920, 30 i/s, en français, sans visage. Elle présente l'offre **site One Page professionnel + assistant IA intégré à 80 000 FCFA**, valable jusqu'au 25 décembre 2026.

## v02 (version actuelle)

Retours sur la v01 : l'orange est la couleur de SCALMIND, et la direction artistique doit être celle de notre première vidéo (vidéo 01 v2). La v02 reprend donc exactement cette direction :
- plans crème #F6F3EE et bleu nuit #0B1630 qui alternent, avec des transitions en cercle ;
- typographie cinétique centrée, mot par mot, synchronisée sur la voix ;
- mots forts en orange #FF7A1A, lumineux sur fond sombre, avec une petite secousse ;
- code-barres, signature « SCALMIND CG · OFFRE NOËL 2026 · 242 », quadrillage, grands arcs, grain ;
- logo final avec les barres orange.

Les photos libres de droits sont expliquées en motion design : site incrusté en perspective sur l'écran, légendes, traits tracés à la main, pastilles qui apparaissent une à une.

Voix off : ElevenLabs, voix **Mbayo** (accent d'Afrique centrale), modèle eleven_v4. Elle est découpée en 10 segments et replacée sur le montage, avec une respiration d'1 s avant « 80 000 ». La musique baisse de 8,5 dB sous la voix.

| Temps | Plan | Contenu |
|---|---|---|
| 0–1,8 s | C | Photo d'un client sur son téléphone · recherche Google « ton entreprise » · « Ton **entreprise** mérite… » |
| 1,8–3,6 s | N | Logos Google, Maps, WhatsApp, Facebook, Instagram et TikTok en orbite autour d'un commerce · « …une présence **digitale** » |
| 3,6–5,2 s | C | Photo d'ordinateur avec le site démo incrusté sur l'écran · « Tout sur 1 page » · SITE DÉMO · « Un site **pro** » |
| 5,2–7,4 s | C | Vue éclatée du site : Ton logo, Tes photos, Tes couleurs · « une image de marque plus **forte** » |
| 7,4–8,8 s | N | Orbe IA et hexagones · « Avec l'assistant **IA** » |
| 8,8–11,3 s | C | Chat sur téléphone (ASSISTANT IA · DÉMO), réponse entourée · « tes clients ont une **réponse** » |
| 11,3–12,7 s | N | Bokeh et boules de Noël, neige · « Spécial **Noël** » |
| 12,7–15 s | C | Cadeau qui s'ouvre : « Site One Page professionnel » + « Assistant IA intégré » |
| 15–19 s | N | Respiration, puis **80 000 FCFA** (impact) · OFFRE SPÉCIALE NOËL |
| 19–21,1 s | C | Formulaire : message, numéro masqué +242 •• ••• •• ••, « Envoyé ✓ » · « **Écris-nous**, laisse ton **numéro** » |
| 21,1–22,9 s | N | Photo d'un téléphone qui sonne : appel entrant SCALMIND CG · « notre **développeur** te contacte » |
| 22,9–25,5 s | C | Calendrier du 15 au 25 décembre 2026, le 25 entouré · « Offre valable jusqu'au 25 décembre » |
| 25,5–30 s | N | Logo SCALMIND CG · Brazzaville \| Pointe-Noire · rappel de l'offre · « Écris-nous + laisse ton numéro » |

Le restaurant « Le Fleuve » est un **site démo fictif**, marqué « SITE DÉMO » et « DÉMO ». La vidéo ne contient aucune coordonnée inventée, aucun témoignage, aucun résultat client ni aucune garantie. Le numéro saisi est masqué.

### Images et logos (sources et licences)

Photos (CC0, domaine public, trouvées via Openverse sur stocksnap.io) :

| Fichier | Photo d'origine | Licence |
|---|---|---|
| `assets/photos/client-telephone.jpg` | stocksnap ODN23L0AC9 « Iphone Smartphone » | CC0 |
| `assets/photos/ordinateur-portable.jpg` | stocksnap UNB7V2H5L4 « Macbook Laptop » | CC0 |
| `assets/photos/table-telephone.jpg` | stocksnap D30C71F529 « Iphone Hand » | CC0 |
| `assets/photos/bokeh-nuit.jpg` | stocksnap 1GZ2J3A7VG « Bokeh Lights » | CC0 |
| `assets/photos/bokeh-or.jpg` | stocksnap K4JJ1EOGGO « Bokeh Lights » | CC0 |
| `assets/photos/cadeau-sapin.jpg` | stocksnap XKXUQTZEM4 « Gift Wrap » | CC0 |

Logos :
- `assets/logos/*.svg` viennent de Simple Icons (CC0), dans la couleur officielle de chaque marque.
- `google-g.svg` est le « G » multicolore de Google.
- Ces logos sont des marques de leurs propriétaires. Ils servent seulement à nommer les plateformes où un client peut chercher une entreprise. Ils ne suggèrent aucun partenariat et aucune fonction absente de l'offre (pas de promesse de classement Google ni d'intégration WhatsApp).

Autre image : `assets/plat.jpg`, photo générée par IA (ElevenLabs, Seedream 5 Pro) pour le site démo.

### Fabrication

- `v02.html` expose `window.renderFrame(t)`. Les temps des mots sont calculés à partir des temps de la voix source et du décalage de chaque segment (`SEG`).
- Rendu des images à 60 i/s : `node render.js --page v02.html --fps 60` (avec `--from/--to` pour une plage, ou `--stills 4.6,16.2` pour quelques images fixes).
- `audio/make_audio_v02.py` produit trois éléments :
  - la voix découpée ;
  - la musique synthétisée à 120 BPM : grelots sur Noël, roulement, impact sur le prix, signature du logo ;
  - les bruitages : frappe, pops, papier, marqueur, sonnerie.

  Il gère aussi le ducking.
- `build_v02.sh` règle le niveau (environ −14 LUFS, crêtes sous −1 dBTP). Il fusionne les images deux par deux (flou de mouvement réel) pour passer à 30 i/s, puis encode en H.264 (crf 14) et AAC 320 kb/s. Il produit aussi une version sans voix.

Sorties :
- `SCALMIND-CG_Offre-Noel-2026_9x16_v02.mp4` ;
- `SCALMIND-CG_Offre-Noel-2026_9x16_v02_sans-voix.mp4` ;
- `planche-contact_v02.jpg`.

Les pistes intermédiaires (`audio/vo_raw.wav`, `vo_v02.wav`, `music_v02.wav`, `sfx_v02.wav`, `mix_v02_pre.wav`, `mix_v02_novo_pre.wav`) ne sont pas versionnées : `build_v02.sh` les recrée à partir de `audio/vo_mbayo.mp3`.

## v01 (archivée)

Direction sombre et architecturale en 3D (`index.html`, `audio/make_audio.py`, `build.sh`), sans voix off. Sortie : `SCALMIND-CG_Offre-Noel-2026_9x16_v01.mp4`.
