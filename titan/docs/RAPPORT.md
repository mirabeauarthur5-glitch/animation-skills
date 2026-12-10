# Rapport de construction — TITAN (2026-12-10)

## Contexte d'exécution, dit franchement

Le travail a été fait dans **l'environnement Claude Code cloud** (Ubuntu 24.04 x86_64, 4 cœurs, 16 Go), pas sur le realme 11 5G : le téléphone n'était pas joignable depuis la session (aucun dossier Remote Control disponible ; Desktop Commander pointe vers le même conteneur cloud). Conséquences :

- tout ce qui est marqué « testé » l'a été ici, par de vrais rendus vérifiés par `ffprobe` ;
- le script d'installation Android a été exécuté dans l'image officielle **`termux/termux-docker:x86_64`** (vrai Termux, mêmes paquets, mais processeur x86_64 et pas d'Android autour) — voir Phase C ;
- rien n'a encore été exécuté sur ton téléphone : il faut lancer `install/termux.sh` dessus (README).

## Phase A — Audit

| Élément | Cloud (construction) | Termux (conteneur officiel, avant installation) |
|---|---|---|
| Node.js | 22.23.5 | absent |
| npm / Git / Python | 10.9.9 / 2.43 / 3.13 | absents |
| FFmpeg | 6.1.1 (555 filtres, 59 transitions xfade, libx264) | absent |
| curl / tar | 8.5 / 1.35 | 8.23 / 1.35 |
| Chrome | présent | absent |

`titan doctor` (Technical Director) refait cet audit à tout moment : outils, filtres FFmpeg clés (16/16 ici), encodeurs, HyperFrames, Chrome, disque, température et batterie (si lisibles), inventaire de la bibliothèque.

## Phase B — Connectivité

Joignables : npm, PyPI, jsDelivr, unpkg, raw.githubusercontent.com, `git` vers github.com, Google Fonts (gstatic), API Poly Haven, dépôt Termux.
Bloqués depuis le cloud : pages web github.com et api.github.com (403 du proxy), kenney.nl (403). Non utilisés : Freesound/Pixabay (clé d'API exigée).

## Phase C — Installation

| Composant | Version | Licence | Résultat |
|---|---|---|---|
| hyperframes (CLI + moteur) | 0.10.30 | Apache-2.0 | installé, rendu MP4 réussi |
| Chromium (Playwright, cloud) | 1243 | BSD | utilisé par HyperFrames |
| GSAP | 3.15.1 | Standard No-Charge | copie locale |
| three.js | 0.187.0 | MIT | copie locale |
| lottie-web | 5.13.0 | MIT | copie locale |
| Remotion | — | licence spécifique | **écarté** (voir ARCHITECTURE.md) |

Le code TITAN n'a aucune dépendance npm obligatoire ; HyperFrames est optionnel (si son installation échoue, TITAN fonctionne sans Motion HTML).

**Test du script Termux** : voir la section « Résultat Termux » en fin de document.

## Phase D — Ressources (140 entrées, 29 219 fichiers, ≈ 190 Mo téléchargés + ressources générées)

Toutes vérifiées par SHA-256 (`assets/lock.json`, contrôlé de nouveau au second passage), MD5 Poly Haven en plus. Détail : `assets/REGISTRY.md`.

| Groupe | Contenu | Licence |
|---|---|---|
| Polices | 41 familles, 92 fichiers : Inter, Inter Tight, Roboto, Montserrat, Poppins (6 graisses), Space Grotesk, DM Sans, Manrope, Plus Jakarta Sans, Sora, Outfit, Lexend, Noto Sans, Bebas Neue, Anton, Oswald, Archivo, Archivo Black, Big Shoulders Display, Barlow Condensed, Teko, Kanit, Unbounded, Syne, Bricolage Grotesque, Rubik Mono One, Playfair Display, DM Serif Display, Fraunces, Instrument Serif, Cormorant Garamond, Bodoni Moda, Abril Fatface, JetBrains Mono, Roboto Mono, Space Mono, Righteous, Monoton, Press Start 2P, Caveat, Permanent Marker | OFL-1.1 (une Apache-2.0) |
| Icônes | Lucide 2 506, Phosphor 6 048 (4 styles), Tabler 6 916, Material Symbols Rounded 7 893 | ISC, MIT, MIT, Apache-2.0 |
| Emojis | Twemoji 3 720 SVG ; **200 emojis animés Google Noto (Lottie)** | CC-BY-4.0 (crédit obligatoire) |
| Motion | **Registre HyperFrames complet : 460 blocs, composants et exemples** (titres, transitions, captions, lower-thirds, logo stings, shaders WebGL/WebGPU, 3D, maquettes UI) | Apache-2.0 (+ MIT/OFL selon l'élément) |
| Textures | 16 matières Poly Haven 1k (couleur, normales, rugosité) | CC0 |
| HDRI | 9 environnements Poly Haven 1k (studios, ciel, nuit, coucher de soleil) | CC0 |
| Dégradés | uiGradients (palettes) | MIT |
| Générées par TITAN | 9 LUT 3D 33³, 10 effets sonores + 2 ambiances (crête −1 dB), nappe musicale 16 s, grain filmé, 4 light leaks, vignette, letterbox, poussière animée, lens flare, 2 bokeh, 12 fonds dégradés + 1 animé, presets (looks, styles de texte, export, transitions), 3 clips + 1 photo d'exemple, modèle de projet | CC0 |

Contrôle visuel fait sur planches contact : la première version des light leaks et du bokeh (filtres FFmpeg) faisait artificiel ; remplacée par un petit moteur raster JS (`vfx/raster.js`).

## Phase E — Architecture

Voir `docs/ARCHITECTURE.md`. 13 modules, exactement 2 agents.

## Phases F et G — Modules

| Module | État | Preuve |
|---|---|---|
| 1. Video Editor | ✔ fonctionnel | projet 4 plans (xfade, coupe, Ken Burns, fond flou, couleur unie) : durée exacte 5,70 s |
| 2. Motion Design | ✔ HyperFrames + 7 styles de titres maison + repli drawtext | titres rendus et vérifiés visuellement, bloc du registre rendu hors ligne |
| 3. VFX Lab | ✔ grain, glow, chromatic, shake, glitch, flicker, letterbox, overlay en mode fusion | rendus de test |
| 4. Blur Studio | ✔ 6 flous + fond flou | tilt-shift dans le test d'intégration |
| 5. Color Studio | ✔ 8 looks LUT 3D + étalonnage | LUT identité exacte, bornes vérifiées |
| 6. Photo Editor | ✔ non destructif | recadrage 4:5 + LUT, original inchangé (SHA-256) |
| 7. 3D Studio | ◐ étape 1 : scènes WebGL du registre + three.js + HDRI | pas encore d'éditeur de scène maison |
| 8. Audio Studio | ✔ SFX, loudnorm 2 passes, nettoyage voix, ducking | −16 LUFS visé, mesuré à ±1,5 |
| 9. Transitions | ✔ 25 transitions nommées (59 xfade dispo), sons associés | repli automatique si absente |
| 10. Asset Manager | ✔ fetch vérifié, génération, inventaire, import personnel | import par copie, doublon détecté, original intact |
| 11. Export Engine | ✔ 7 presets, proxies, contrôle qualité | aperçu 540 px, proxy réutilisé |
| 12. Creative Director | ✔ règles explicables (7 ambiances) | brief → projet validé → rendu |
| 13. Technical Director | ✔ audit, validation, estimation, conseils | erreurs détectées dans le test |

Tests : `npm test` → **18/18 réussis** (≈ 26 s), dont des rendus FFmpeg et HyperFrames réels.

## Erreurs rencontrées et corrections

| Erreur | Cause | Correction |
|---|---|---|
| jsDelivr refuse de lister google/fonts | dépôt > 50 Mo | chemins officiels vérifiés un par un sur raw.githubusercontent |
| three.js : 0 fichier extrait | noms de fichiers changés en 0.187 | chemins corrigés + échec explicite si 0 fichier |
| LICENSE des paquets npm perdus | `--strip-components` | extraction systématique des LICENSE à la racine |
| `aevalsrc` refusé | virgules non protégées, `sign()` absent de FFmpeg 6 | guillemets + `2*gt(x,0)-1` |
| Sons de niveaux inégaux (−20 à −1 dB) | pas de normalisation | normalisation de crête en 2 passes |
| Bloc HyperFrames non rendu | composants = snippets ; index.html attendu à la racine | bloc → projet autonome, démo → index.html |
| Titres trop larges en vertical | taille non ajustée | calcul selon la chasse de la police |
| Letterbox sur vidéo verticale | look cinéma appliqué tel quel | letterbox ignoré si l'image n'est pas paysage |
| Titre « SOLDES -50% » invisible | `drawtext` interprète « % » | `expansion=none` |
| loudnorm sans mesure | `-loglevel error` masquait la sortie | option `loglevel` |

## Limites matérielles et points à vérifier sur le realme 11 5G

- Vitesse : l'estimation du Technical Director suppose ~25 Mpx/s sur téléphone ; à recalibrer avec un vrai rendu.
- `h264_mediacodec` (encodage matériel) : compilé dans FFmpeg 9.1 de Termux, option `--hw`. S'il est refusé par l'appareil, TITAN refait le rendu en libx264 et le signale (testé).
- Chromium Termux (dépôt x11) + HyperFrames : fonctionne dans le conteneur Termux x86_64 (voir ci-dessous) ; en arm64, `esbuild` doit trouver `@esbuild/android-arm64` (publié par esbuild) — à confirmer sur le téléphone. npm 12 bloque le script d'installation d'esbuild (`allowScripts`) : sans effet constaté sur le rendu.
- Température et batterie : lisibles seulement avec le paquet `termux-api` **et** l'application Termux:API.
- Mémoire : 1 worker Chrome (~256 Mo) et 1 rendu à la fois en profil téléphone.

## Reste à faire

1. Lancer `install/termux.sh --chromium` sur le téléphone et envoyer la sortie de `titan doctor`.
2. 3D Studio : éditeur de scène maison (three.js + HDRI Poly Haven), import glTF.
3. Interface web locale (servie par Node, ouverte dans Chrome Android) avec aperçu temps réel.
4. Effets sonores enregistrés (bibliothèque CC0 externe) si une source sans clé d'API est trouvée.
5. Rendre hors ligne les blocs HyperFrames qui chargent three.js 0.147, d3 ou topojson depuis un CDN.

## Résultat Termux (conteneur officiel `termux/termux-docker:x86_64`)

Installation complète par `install/termux.sh --chromium` : **5 min**, sans intervention.

| Étape | Résultat |
|---|---|
| Paquets | Node 26.14.0, npm 12.2.3, Git 2.56.1, Python 3.14.10, **FFmpeg 9.1**, Chromium 158.0.8127.107, termux-api |
| npm | hyperframes 0.10.30 installé (75 paquets, 0 vulnérabilité) |
| Ressources | 131/131 téléchargées et vérifiées, génération complète (≈ 40 s) |
| Encodeurs | libx264, h264_mediacodec, aac, libvpx-vp9, prores_ks |
| Tests | **18/18** (8 unitaires + 10 d'intégration, dont HyperFrames) |
| Rendu Reel 1080×1920, 8,1 s | **22,9 s** en profil téléphone (2 threads), contrôle qualité OK |
| Titre HyperFrames 540×960, 2 s | 9,6 s |
| Bloc du registre (titlecard-calm) | 16 s |

Ce premier passage a révélé 5 défauts, tous corrigés puis revérifiés dans Termux :

| Défaut | Cause | Correction |
|---|---|---|
| « 0/16 filtres » au doctor | FFmpeg 9 n'affiche plus que 2 colonnes de drapeaux dans `-filters` | analyse acceptant 2 ou 3 colonnes |
| HyperFrames « absent » | le lien `.bin` démarre par `#!/usr/bin/env node`, chemin absent sans termux-exec | HyperFrames lancé par `node` directement |
| Bloc du registre bloqué à 25 % | `demo.html` et `index.html` déclaraient la même composition (Chromium Termux se bloque, Chrome non) | la démo est renommée en index.html dans la copie du projet |
| Résumé des tests vide | Node 26 écrit `ℹ tests` au lieu de `# tests` | le script accepte les deux formats |
| `--hw` en échec | encodeur matériel compilé mais inutilisable hors Android réel | repli automatique en logiciel |

Ce conteneur n'est pas le téléphone : processeur x86_64, pas d'Android en dessous, pas de MediaCodec réel ni de limite thermique. Les durées seront différentes sur le realme 11 5G (Dimensity 6100+, arm64).

## Résultat sur le vrai téléphone (realme 11 5G, RMX3780, Android 15, aarch64)

| Élément | Résultat |
|---|---|
| Installation `termux.sh --chromium` | réussie ; Node 24.23.0, FFmpeg 9.1, Chromium, 16/16 filtres, `h264_mediacodec` présent |
| Mémoire | 7,6 Go, ~2 Go libres pendant l'installation |
| Tests | 17/18 au premier passage : tout sauf HyperFrames |
| Video Editor + Export (test d'intégration) | 15,2 s |
| HyperFrames | bloqué à 25 % (« Starting frame capture ») avec les réglages par défaut |

Diagnostic : Chromium démarre, mais la capture « BeginFrame » et l'accélération GPU ne répondent pas sur Android.
Avec `PRODUCER_FORCE_SCREENSHOT`, `PRODUCER_DISABLE_GPU`, `PRODUCER_LOW_MEMORY_MODE` et `--no-browser-gpu`, un titre 540×960 de 2 s
(60 images) est rendu en **16,1 s** (≈ 124 ms par image). TITAN applique désormais ces réglages automatiquement sous Termux
(`TITAN_HF_SAFE=0` pour les désactiver, `=1` pour les forcer ailleurs).
