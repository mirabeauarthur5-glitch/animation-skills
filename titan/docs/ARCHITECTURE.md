# Architecture de TITAN

## Principes

1. **Ce qui tourne vraiment sur Android d'abord.** Node.js + FFmpeg en CLI fonctionnent nativement dans Termux ; aucune dépendance native à compiler. Le code TITAN lui-même n'a **aucune** dépendance npm obligatoire.
2. **Un seul passage d'encodage par rendu.** Le projet est compilé en une commande FFmpeg (`filter_complex`) : moins de fichiers intermédiaires, moins de chauffe.
3. **Téléphone ménagé.** Processus en priorité basse (`nice -n 10`), threads = moitié des cœurs (max 4), un rendu à la fois, aperçus 540 px, proxies en cache, ressources légères agrandies au rendu.
4. **Rien d'inventé, rien de destructif.** Chaque ressource vient d'une source officielle, avec licence et empreinte SHA-256 ; les fichiers de l'utilisateur ne sont jamais modifiés.

## Arborescence

```
titan/
├─ bin/titan.js                 point d'entrée CLI
├─ src/cli.js, commands.js      commandes (chargées à la demande)
├─ src/core/                    exec (nice, timeouts), ffmpeg (capacités réelles, probe, progression),
│                               hardware (profil téléphone/station), paths (TITAN_ASSETS/CACHE/OUTPUT)
├─ src/modules/
│  ├─ video-editor/compile.js   1. Video Editor : projet JSON → filter_complex
│  ├─ motion/                   2. Motion Design : HyperFrames (titres, 460 blocs locaux) + drawtext
│  ├─ vfx/                      3. VFX Lab : grain, glow, chromatic, shake, glitch, overlay ; raster.js
│  ├─ blur/                     4. Blur Studio : gaussien, boîte, directionnel, tilt-shift, focus radial, fond flou
│  ├─ color/                    5. Color Studio : 8 looks → LUT 3D .cube, étalonnage primaire
│  ├─ photo/                    6. Photo Editor : recadrage, rotation, LUT, effets (non destructif)
│  ├─ 3d/                       7. 3D Studio : scènes WebGL du registre + three.js + HDRI
│  ├─ audio/                    8. Audio Studio : SFX, loudnorm 2 passes, nettoyage voix, ducking (dans compile)
│  ├─ transitions/              9. Transitions Library : 25 transitions nommées → xfade, sons associés
│  ├─ assets/                  10. Asset Manager : manifeste, téléchargement vérifié, génération, import
│  └─ export-engine/           11. Export Engine : presets, encodeur, proxies, contrôle qualité
├─ src/agents/
│  ├─ creative-director.js     12. brief → projet (ambiance, rythme, transitions, look, typo, musique)
│  └─ technical-director.js    13. audit, validation, estimation, conseils matériels
├─ assets/                      bibliothèque (fichiers non versionnés ; REGISTRY + lock.json versionnés)
├─ install/termux.sh            installation Android
└─ test/                        unitaires + intégration (vrais rendus vérifiés par ffprobe)
```

## Chaîne de rendu

```
brief ──► Creative Director ──► projet.json ──► Technical Director (check)
                                                      │
                                                      ▼
                       compile.js : entrées (-ss/-t en amont = décodage minimal)
                         clip → setpts/fps → fit (cover|contain|blur) → Ken Burns → effets → format
                         assemblage xfade / concat (offsets calculés) → look global → textes → stickers
                         audio : son des clips (fondus croisés) + musique (sidechain ducking) + SFX
                                 → amix → loudnorm → limiteur
                                                      │
                                                      ▼
                       export-engine : libx264 (ou h264_mediacodec / mpeg4) → qualityCheck (ffprobe)
```

Les fichiers référencés dans le graphe (LUT, polices, textes) sont copiés sous des noms courts dans un dossier de travail et FFmpeg y est lancé : aucun chemin à échapper dans `filter_complex`.

## TITAN Motion / HyperFrames

- `npm install` installe `hyperframes` (dépendance optionnelle).
- Chrome est cherché dans `TITAN_CHROME`, `chromium-browser` (Termux, dépôt x11), `chromium`, `google-chrome`, puis Playwright.
- Télémétrie coupée (`HYPERFRAMES_NO_TELEMETRY=1`, `DO_NOT_TRACK=1`), pas d'installation de skills, pas de vérification de mise à jour.
- Un bloc du registre devient un projet autonome : dossier copié, composition principale → `index.html`, liens GSAP du CDN réécrits vers la copie locale, polices Google remplacées par nos fichiers locaux. Les blocs qui chargent three.js 0.147, d3 ou topojson depuis un CDN ont encore besoin d'Internet au rendu.
- Un worker Chrome sur téléphone (~256 Mo chacun).

## Choix écartés (et pourquoi)

| Composant | Décision |
|---|---|
| Remotion | Non intégré au cœur : compositeur natif non disponible pour Android/bionic, Chrome headless requis, licence spécifique (gratuite seulement pour particuliers et petites structures). |
| OpenColorIO | Non intégré : compilation lourde ; les LUT 3D `.cube` couvrent le besoin. |
| WebCodecs | Prévu pour l'interface web future (Chrome Android le prend en charge) ; inutile en CLI. |
| simple-icons | Écarté : logos de marques déposées. |
| SFX externes (Freesound, Pixabay) | Clé d'API requise ; Kenney bloqué (403) depuis cet environnement. Sons générés par TITAN à la place (CC0). |
| Gradle / SDK Android | Pas nécessaires tant que TITAN est une CLI Termux ; à évaluer pour une future app (APK). |
