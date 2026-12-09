# Voix off et son

## 1. Écrire le texte

Une réplique par plan, dite pendant que son titre est à l'écran. 2 à 3 s par réplique (6 à 10 mots), 5 s maximum pour l'accroche ou la fin. Parler comme le public : tutoiement, mots et monnaie locaux (« FCFA », « maman », « l'agent du quartier »), phrases simples, un verbe d'action par plan. Exemple (mobile money, 30 s, 7 répliques) :

1. « Ton argent… dans ta main. »
2. « Ton solde, en un coup d'œil. »
3. « Envoie à maman, en trois gestes. »
4. « Tes forfaits, achetés en une seconde. »
5. « Au marché ? Tu scannes, tu paies. »
6. « Et un agent, toujours tout près. »
7. « Fais plus, avec [la marque]. »

Écrire les répliques dans une seule prise, séparées par des points ou des points de suspension, pour que la voix garde un ton continu et marque de vraies pauses entre elles.

## 2. Générer la voix

Avec le connecteur ElevenLabs (si disponible) :
- lister les voix avec `creative_list_voices` et en choisir une qui colle au public (pour l'Afrique francophone : accent africain, chaleureuse, posée, ni trop jeune ni « radio ») ; ne jamais inventer un identifiant de voix ;
- générer une seule prise avec `creative_generate_speech` (modèle multilingue récent), puis suivre `creative_get_flow_run_status` jusqu'à la fin. Ne pas relancer un appel pour « réessayer » : chaque appel est facturé ;
- récupérer le fichier audio et, si possible, les horodatages mot à mot.

Sans connecteur : demander à la personne une voix enregistrée (téléphone au calme, à 20 cm, sans musique), ou proposer une voix de synthèse locale en prévenant que la qualité sera moindre.

Dire à la personne quelle voix a été choisie et pourquoi.

## 3. Couper en répliques

```bash
python3 scripts/couper-voix.py voix/prise.mp3 7 voix --vers 2.4,5.5,7.9,10.6,12.9,15.4
```

`--vers` = fins de phrases approximatives (tirées des horodatages mot à mot, ou à l'oreille). Sans `--vers`, le script prend les plus longs silences, ce qui coupe parfois au milieu d'une phrase qui contient une pause (« Fais plus… avec X »). Les horodatages mot à mot arrivent souvent ~0,1 s en retard : couper à ces temps exacts mange le début des mots, d'où la coupe au milieu des silences mesurés.

Écouter (ou au moins mesurer) chaque `ligne-N.wav` : une réplique muette ou tronquée vient presque toujours d'un `-ss` placé après `-i` dans ffmpeg (le script le fait correctement).

## 4. Caler dans la page

```js
window.AUDIO = {
  voix: [[0.3, 'voix/ligne-1.wav'], [3.95, 'voix/ligne-2.wav'], …],   // [début en s, fichier relatif à la page]
  batterie: [[3.05, 26.3], [26.85, 29.3]],   // moments où la batterie joue (sinon nappe seule)
  bpm: 112, afro: true,        // afro : grosse caisse 3-3-2, shaker, wood-block, basse syncopée
  volume_musique: 0.3,
  ducking: 0.7,                // la musique baisse de 70 % sous la voix
  volume_voix: 1.15,
  fondu_fin: 0.4,              // fondu de sortie en s (court si la dernière réplique finit tard)
};
```

Chaque réplique démarre 0 à 0,1 s après l'entrée de son titre. Si une réplique est plus longue que son plan, allonger le plan (décaler les temps de `T`), pas accélérer la voix. Laisser la batterie se taire sur l'accroche et redémarrer sur un geste fort (le téléphone qui arrive) : la musique suit l'image.

Effets sonores : `cue(temps, 'type')` avec `key`, `tap`, `whoosh`, `whoosh-court`, `swoosh`, `riser`, `impact`, `pop`, `notif`, `tick`, `toggle`, `confetti`, `send`. Pas d'`impact` ni de `confetti` pendant une réplique : ils couvrent la voix (c'est arrivé sur le carton de fin).

## 5. Vérifier les niveaux

Volume global : viser −16 à −14 LUFS intégrés.

```bash
ffmpeg -i sortie/x.mp4 -af ebur128 -f null - 2>&1 | grep -A2 "Integrated"
```

Voix au-dessus du fond : faire un second mixage sans voix (copier `cues.json`, y mettre `"voix": []`, lancer `python3 moteur/sons.py mixage copie.json fond.wav`), puis comparer le volume moyen de chaque fenêtre de réplique entre la vidéo finale et `fond.wav` :

```bash
ffmpeg -ss 3.95 -t 2.5 -i sortie/x.mp4 -vn -af volumedetect -f null - 2>&1 | grep mean_volume
ffmpeg -ss 3.95 -t 2.5 -i fond.wav -af volumedetect -f null - 2>&1 | grep mean_volume
```

Viser au moins 6 dB d'écart sur chaque réplique. Sinon : monter `ducking` (0,7 → 0,8), `volume_voix`, ou retirer l'effet sonore qui tombe sur la réplique. Ces mesures ne remplacent pas une écoute : le dire à la personne en livrant.
