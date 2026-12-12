# SCALMIND CG : vidéo TikTok 01, présentation du studio

Vidéo de 30 s, 1080 × 1920, 30 i/s, motion design sans visage. Elle suit le storyboard en 7 plans et le texte de voix off (S1) du doc « Plan TikTok 30 jours ».

- **Version finale (style de l'inspiration)** : `SCALMIND-CG_TikTok-01_v2-typo-cinetique.mp4`, source `v2.html`. Typographie cinétique mot par mot, fonds crème / bleu nuit en alternance, mots forts en orange avec halo, objets 3D (kiosque, ampoule, clap générés avec ElevenLabs Image), transitions en cercle, logo final.
- Première version : `SCALMIND-CG_TikTok-01_v1-plans-illustres.mp4`, source `index.html` (7 plans illustrés du storyboard, sous-titres en bas).
- Couleurs : bleu nuit `#0B1630`, orange `#FF7A1A`, blanc. Police : Inter Display (Black / ExtraBold).
- Voix off : ElevenLabs, voix « Tony – Punchy Ad & Social » (français, léger accent africain), modèle eleven_v4. Elle démarre à 0,4 s en v2 (accroche immédiate) et à 1,8 s en v1 (après le logo).
- Musique et bruitages : synthétisés par `audio/make_audio.py` (100 % originaux, aucun droit à gérer). Le mix est réglé à environ -14 LUFS.

## Plans de la v1 (minutage réel, calé sur la voix)

| Plan | Temps | Contenu |
|---|---|---|
| 1 Logo | 0 – 1,8 s | 3 barres orange qui montent, point blanc avec impact, « SCALMIND CG » |
| 2 Problème | 1,8 – 5,5 s | Téléphone : page vide puis statut WhatsApp flou, badge « 0 vue » |
| 3 Qui on est | 5,5 – 10,7 s | SCALMIND CG, agence de création digitale, ligne orange Brazzaville → Pointe-Noire |
| 4 Ce qu'on fait | 10,7 – 16,3 s | Sites web (site 3D, « Projet concept »), Motion design (exemple de pub), Montage vidéo (avant/après en écran coupé) |
| 5 Nos outils | 16,3 – 21,3 s | SmartCaisse (caisse, stock, dettes) + boutique avec commande WhatsApp |
| 6 La méthode | 21,3 – 23,9 s | Étude → Démo → Validation → En ligne |
| 7 CTA | 23,9 – 30 s | Logo horizontal, Brazzaville / Pointe-Noire, « Écris « DÉMO » en commentaire » |

Les interfaces dans les téléphones sont des maquettes animées (noms inventés : « BÂTIPRO », « Ma Boutique »). Aucun vrai client n'est montré.

## Refaire le rendu

```bash
python3 audio/make_audio.py --v2      # musique + bruitages (sans --v2 : version 1)
node render.js --page v2.html         # 900 images dans out/frames-v2
./build.sh v2                          # mix audio + encodage MP4 (v1 : node render.js puis ./build.sh v1)
```

Pour l'aperçu dans le navigateur, ouvre `v2.html` ou `index.html` : l'animation tourne en boucle, sans le son.
