# TITAN — studio créatif pour Android (Termux)

Montage vidéo, motion design, VFX, flou, couleur, photo, 3D, audio, transitions et bibliothèque de ressources, pilotés en ligne de commande depuis un téléphone. Deux moteurs :

- **FFmpeg** : montage, effets, couleur, son, export. Tourne nativement dans Termux.
- **HyperFrames** (HeyGen, Apache-2.0) : compositions HTML + GSAP rendues en vidéo par Chromium. Titres animés, blocs de motion design de niveau agence (460 éléments en local), scènes 3D WebGL.

Deux agents (et seulement deux) : le **Creative Director** transforme un brief en projet de montage, le **Technical Director** audite l'appareil, valide les projets, estime le temps de rendu et contrôle la sortie.

## Installation sur le téléphone (Termux)

```bash
pkg install -y git
```

```bash
git clone --depth 1 -b claude/pensive-wright-bpukxn https://github.com/mirabeauarthur5-glitch/animation-skills.git
```

```bash
cd animation-skills && bash titan/install/termux.sh --chromium
```

Sans `--chromium`, tout fonctionne sauf TITAN Motion/HyperFrames (repli sur les textes FFmpeg). Le script n'installe que ce qui manque, télécharge les ressources une par une avec reprise, vérifie chaque empreinte SHA-256, puis lance l'audit et les tests. Pour voir les vidéos dans la galerie : `termux-setup-storage` avant le script.

## Commandes

```bash
titan doctor
```

```bash
titan direct --brief 'Promo énergique pour TikTok, titre « SOLDES -50% »' --media clip1.mp4,photo.jpg,clip2.mp4
```

```bash
titan render output/SOLDES_-50_.json --draft
```

```bash
titan motion title "TITAN STUDIO" --subtitle "Motion design" --style editorial
```

```bash
titan motion list titre
```

```bash
titan motion use titlecard-calm -o intro.mp4
```

Autres : `titan check projet.json`, `titan render projet.json --preset youtube --proxies`, `titan photo image.jpg --ops '[{"type":"crop","ratio":"4:5"},{"type":"lut","look":"film-chaud"}]'`, `titan sfx whoosh -o w.wav`, `titan loudnorm voix.m4a`, `titan proxy *.mp4`, `titan transitions`, `titan looks`, `titan 3d list`, `titan assets list|fetch|generate|import`.

## Format d'un projet

```json
{
  "preset": "reel",
  "look": "cinematique",
  "clips": [
    { "src": "plan1.mp4", "in": 2, "out": 5, "fit": "blur" },
    { "src": "photo.jpg", "duration": 3, "kenBurns": { "from": 1, "to": 1.12 }, "transition": { "type": "whip-gauche", "sfx": true } },
    { "src": "plan2.mp4", "in": 0, "out": 3, "transition": "fondu", "effects": [{ "type": "blur", "kind": "tiltShift" }] }
  ],
  "texts": [{ "text": "TITAN", "start": 0.3, "end": 2.7, "style": "cinematique", "y": 0.45 }],
  "stickers": [{ "src": "asset:emojis/twemoji-svg/1f525.svg", "start": 1, "end": 3, "x": 0.8, "y": 0.2 }],
  "audio": [{ "src": "musique.mp3", "volume": 0.6, "fadeOut": 1.5, "duck": true }],
  "sfx": [{ "type": "impact", "at": 3.2 }],
  "master": { "loudness": -14 }
}
```

`asset:` désigne la bibliothèque TITAN. Effets : `lut`, `grade`, `blur` (`gaussian`, `box`, `directional`, `tiltShift`, `radialFocus`, `pixelate`), `grain`, `vignette`, `chromatic`, `glow`, `letterbox`, `shake`, `glitch`, `sharpen`, `flicker`, `overlay` (light leaks, grain, particules en mode fusion). `fit` : `cover`, `contain`, `blur`.

Remarque : FFmpeg ne lit les stickers SVG que s'il est compilé avec librsvg ; sinon, utiliser une image PNG.

## Ressources et licences

Voir [`assets/REGISTRY.md`](assets/REGISTRY.md) (source, licence, version, empreinte de chaque ressource) et [`docs/RAPPORT.md`](docs/RAPPORT.md). Les fichiers eux-mêmes ne sont pas dans le dépôt : `titan assets fetch` les télécharge depuis leurs sources officielles et `titan assets generate` crée les ressources maison (CC0).

Crédits à mentionner dans une vidéo publiée qui utilise ces éléments : « Twemoji © Twitter, Inc and other contributors, CC-BY 4.0 » et « Noto Animated Emoji © Google, CC BY 4.0 ».
