---
name: pub-app-mobile
description: Fabrique une pub vidéo verticale (9:16, Reels / TikTok / Shorts, 15 à 35 s) « digne d'une agence » pour une application mobile, en reproduisant ses VRAIS écrans et ses VRAIES interactions (mesurés sur un enregistrement d'écran ou des captures) avec des données fictives, dans un téléphone 3D filmé par une caméra qui zoome sur chaque geste, avec titres animés, voix off (par exemple un accent africain) et musique afro synthétisée. Rendu en MP4 depuis du HTML/JS, sans IA vidéo. Utilise ce skill dès qu'on demande une pub, un spot, une vidéo promo, une démo animée ou un concept publicitaire pour une app (mobile money, banque, livraison, e-commerce…), qu'on fournit un enregistrement d'écran ou des captures d'une app à « mettre en scène », ou qu'on veut « reproduire l'interface avec de fausses données » — même si les mots « motion design » ou « skill » ne sont pas prononcés. Also use for "app promo video from a screen recording", "spec ad for a mobile app", "recreate the real UI with fake data".
---

# Pub d'app mobile à partir de ses vrais écrans

Ce skill reproduit le travail fait pour une pub concept de mobile money au Congo : 30 s, écrans de l'app reconstruits au pixel près à partir d'un enregistrement d'écran, interactions réelles rejouées (œil qui dévoile le solde, clavier, code secret, chargement, reçu, scan QR, carte), voix off africaine, rythme afro, carton de fin. Le résultat doit ressembler à une vraie campagne, pas à une démo.

Pourquoi reconstruire les écrans en code plutôt que filmer l'app : on contrôle chaque image (aucune donnée réelle, aucun bug, aucune lenteur réseau), la caméra peut zoomer sans perte, et chaque geste tombe pile sur la voix et la musique.

## Ce que contient le skill

| Chemin | Rôle |
|---|---|
| `scripts/nouveau-projet.sh <dossier> <nom>` | Crée un projet prêt à rendre : moteur, polices, émojis animés, modèle |
| `scripts/extraire-reperes.sh <video> <dossier> [N]` | Images repères de l'enregistrement, 480 px de large (= échelle des écrans du modèle), une toutes les N s, plus une planche |
| `scripts/couper-voix.py <prise> <n> <dossier> [--vers …]` | Coupe la voix off en répliques au milieu des vrais silences |
| `scripts/moteur/render.js` | Rendu image par image (Playwright + Chromium) ; `--apercu 1,5,9` pour quelques images |
| `scripts/moteur/sons.py` | Effets sonores et musique synthétisés, mixage voix + musique avec baisse de la musique sous la voix |
| `scripts/moteur/encoder.sh` | Flou de mouvement, grain, vignette, son → `<sortie>.mp4` et `<sortie>-sans-son.mp4` |
| `scripts/moteur/kit.js`, `kit.css` | Courbes, ressorts, titres mot par mot, émojis Lottie, confettis, ondes de toucher |
| `assets/modele/index.html` | Pub de 20 s complète pour une app fictive : accroche, chargement, accueil, formulaire + clavier, code secret, reçu, succès, carton de fin. Point de départ à adapter |
| `assets/modele/icones.js` | Icônes Lucide en SVG (`IC['eye']`…) + logos Google Play / App Store |
| `references/interactions.md` | Recettes de toutes les interactions (code prêt à copier) : à lire en construisant les écrans |
| `references/voix-et-son.md` | Écrire le texte, générer la voix, la couper, régler le mixage, vérifier les niveaux |
| `references/pieges.md` | Les erreurs déjà rencontrées et leur correction : à relire avant le rendu final |

Outils nécessaires : Node.js avec `playwright` (Chromium), Python 3 + NumPy (+ SciPy conseillé), ffmpeg. Vérifier avec `node -e "require('playwright')"`, `python3 -c "import numpy"`, `ffmpeg -version`.

## Règles non négociables

1. **Données fictives uniquement.** Un enregistrement d'écran contient le nom, le numéro, le solde, parfois le code secret ou un code reçu par SMS de la personne. Rien de tout ça ne va dans la vidéo : inventer un nom, un numéro au bon format local, un solde, des contacts, des marchands. Si une capture montre un code secret ou un code à usage unique, le dire à la personne et lui conseiller de le changer.
2. **Ne pas publier les images repères brutes.** Elles restent hors de tout dépôt public. Si elles doivent être gardées, masquer d'abord les zones sensibles (rectangle plein peint dans l'image, pas un calque).
3. **Marque réelle = concept non officiel.** Pour une app qui n'est pas celle de la personne, garder la mention « Concept publicitaire non officiel » sur le carton de fin, prendre les logos sur le site officiel de la marque, et ne pas les pousser dans un dépôt public.
4. **Ne copier que l'interface et les gestes**, pas les photos ou illustrations de l'app sans droit d'usage : les remplacer par des formes, des dégradés, des icônes Lucide.

## Méthode

### 1. Comprendre l'app (avant tout code)

Extraire les repères : `bash scripts/extraire-reperes.sh enregistrement.mp4 ref 2`, puis regarder la planche et les images utiles. Pour un enregistrement long (10 min), descendre à une image toutes les 1 s autour des gestes intéressants. Écarter les images vides, d'erreur réseau ou de chargement raté.

Noter pour chaque écran utile : sa structure (en-tête, cartes, listes, onglets, barre du bas), ses textes exacts, ses couleurs (échantillonner les pixels avec Pillow), et surtout **comment il bouge** : par où entre l'écran suivant, ce qui se passe au toucher, l'état de chargement, l'animation de confirmation. Ce sont ces gestes qui rendent la pub crédible.

### 2. Storyboard à faire valider

Proposer un storyboard numéroté avant de coder : un plan = une idée = un titre court = une réplique. Structure qui marche (20 à 30 s) :

1. **Accroche** (0–3 s) sur fond de couleur de marque : promesse en 2 lignes, un émoji animé, l'icône de l'app touchée qui grandit et devient le téléphone.
2. **3 à 5 fonctions**, chacune montrée par un vrai parcours dans l'app (toucher → écran suivant → saisie → confirmation → succès), avec un titre de 2 à 4 mots.
3. **Carton de fin** : logo, phrase de marque, bouton d'action « Télécharge… » qui est touché, Google Play / App Store, mention non officielle si besoin.

Joindre au storyboard les images repères de chaque plan, pour montrer quel vrai écran sera reproduit. Attendre l'accord avant de construire.

### 3. Construire

`bash scripts/nouveau-projet.sh ~/projets/pub-x pub-x-30s`, puis adapter `videos/pub-x-30s/index.html` :

- **Marque** : variables CSS `--main`, `--deep`, `--acc`, police (Poppins par défaut, proche de beaucoup de polices d'apps), objet `APP`.
- **Données fictives** : objets `ME`, `DEST`… en haut du script, un seul endroit.
- **Écrans** : un calque par écran (`layer('nom')`), éléments placés en `left/top` dans le repère 480 × 1066 relevé sur les images repères. Un écran ressemble à l'original quand les marges, les tailles de texte et les rayons des coins sont justes : comparer côte à côte avec l'image repère (`--apercu`) et corriger.
- **Minutage** : tous les temps clés dans l'objet `T`. Les gestes (`TAPS`), l'enchaînement des écrans (`SEGS`), la caméra (`CAM`), les titres (`CAPS`) et les sons (`cue`) s'y réfèrent : décaler un geste ne casse rien.
- **Interactions** : voir `references/interactions.md`. Toute animation dépend seulement de `t` (pas de `setTimeout`, pas d'aléatoire non fixé) : `render(t)` doit donner la même image pour le même `t`.
- **Caméra** : le téléphone tourne autour du point visé (`fx`, `fy` dans l'écran), donc chaque clé de `CAM` cadre exactement l'élément qu'on touche. Bascules de 2 à 6° : assez pour la profondeur, pas assez pour gêner la lecture.

Faire des aperçus souvent : `node moteur/render.js videos/pub-x-30s/index.html /tmp/ap --apercu 1,3.5,6,8,10.5`, puis une planche (`ffmpeg -pattern_type glob -i '/tmp/ap/*.jpg' -vf "scale=270:-1,tile=6x2" planche.jpg`) et la regarder vraiment : titres lisibles et jamais cachés, texte de l'écran net au zoom, aucune donnée réelle, rien qui déborde.

### 4. Voix off et son

Voir `references/voix-et-son.md`. En bref : écrire une réplique par plan (dans la langue et le ton du public : tutoiement, mots locaux), générer une seule prise avec une voix qui colle au public (pour l'Afrique centrale et de l'Ouest, une voix masculine ou féminine à l'accent africain, chaleureuse et posée), la couper avec `couper-voix.py`, caler chaque réplique sur l'entrée de son titre dans `window.AUDIO.voix`, laisser `sons.py` faire la musique afro (`afro: true`, 108–116 BPM) et baisser la musique sous la voix.

### 5. Rendu final et contrôle

```bash
node moteur/render.js videos/pub-x-30s/index.html /tmp/images --echantillons 4
bash moteur/encoder.sh /tmp/images sortie/pub-x-30s 4
```

Compter environ 1 h de rendu pour 30 s à 4 sous-images (la moitié avec `--echantillons 2`). Lancer en arrière-plan. **Si la page a changé pendant le rendu** (réglage du son, etc.), le `cues.json` écrit au début du rendu est périmé : le régénérer avec un `--apercu` dans un autre dossier, le copier dans le dossier d'images, puis relancer seulement `encoder.sh`.

Contrôler avant de livrer :
- planche de toute la vidéo : `ffmpeg -i sortie/x.mp4 -vf "fps=2,scale=216:-1,tile=10x6" -frames:v 1 planche.jpg` ;
- volume global : `ffmpeg -i sortie/x.mp4 -af ebur128 -f null - 2>&1 | grep -A2 "Integrated"`, viser −16 à −14 LUFS ;
- la voix au-dessus du fond sur chaque réplique (voir `references/voix-et-son.md`) ;
- une image de couverture : `ffmpeg -ss 5 -i sortie/x.mp4 -frames:v 1 -q:v 2 sortie/couverture.jpg`.

Livrer la vidéo avec un court résumé : ce qui est montré, que les données sont fictives, la version sans son (pour mettre une musique tendance de la plateforme), et le fait que le mixage a été mesuré mais pas écouté : demander une écoute au casque.

## Adapter à d'autres apps

Le modèle est un parcours de mobile money, mais les briques servent partout : livraison (liste de restaurants qui défile, panier, suivi sur carte avec épingle qui avance), banque (carte bancaire qui se retourne, graphique qui se trace), transport (carte, choix du trajet, chauffeur qui arrive), e-commerce (fiche produit, ajout au panier avec rebond, paiement). Chercher dans `references/interactions.md` la recette la plus proche, et toujours partir de ce que montre l'enregistrement : la vraie app bouge d'une certaine façon, la pub doit bouger pareil, en plus net.
