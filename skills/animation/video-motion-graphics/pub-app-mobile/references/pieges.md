# Pièges déjà rencontrés

| Symptôme | Cause | Correction |
|---|---|---|
| Texte d'un écran superposé sur une seule ligne | `.L * { position: absolute }` s'applique aussi aux `<br>`, `<b>`, `<span>` | Garder `.L br, .L b, .L span, #sheet … { position: static; }` |
| Bouton ou bloc du carton de fin hors de l'image | Le CSS lui donne `left/top` et `K.place()` ajoute une translation par-dessus | `left: 0; top: 0` sur tout élément placé avec `K.place` |
| Titre caché derrière le téléphone zoomé | Le téléphone est en 3D devant le calque des titres | `zIndex = 100` sur les titres + contrainte `tyMin` / `capVis` dans `render` |
| Icône « undefined » dans l'écran | Nom absent de `icones.js` | Ajouter le SVG Lucide (`lucide-static`, ou copier depuis lucide.dev) dans `IC` |
| Message de succès qui chevauche la fenêtre de code secret | Les deux démarrent au même temps clé | Démarrer le message 0,3 s après la fermeture de la fenêtre |
| Confettis sur le plan suivant | Les particules tombent encore | Les éteindre en fondu avant le changement de plan |
| Image repère inutilisable | L'enregistrement montre une erreur réseau ou un écran vide à cet instant | Regarder chaque repère avant de s'en servir, en prendre un autre |
| Réplique de voix muette | `-ss` après `-i` : les fondus se calent sur les temps d'origine | `-ss` avant `-i` + `asetpts=PTS-STARTPTS` (fait par `couper-voix.py`) |
| Début ou fin de mot coupé | Coupe aux horodatages mot à mot, en retard d'environ 0,1 s | Couper au milieu des silences mesurés |
| Voix noyée sur le carton de fin | Effet `impact` + confettis sur la réplique | Un `pop` à la place, `ducking` 0,7, `volume_voix` 1,15 |
| Vidéo finale avec l'ancien son | `cues.json` est écrit au début du rendu ; la page a été modifiée après | Régénérer `cues.json` avec `--apercu`, le copier dans le dossier d'images, relancer `encoder.sh` seul |
| Montant affiché sans espace (« 84150 ») | Espaces insécables absents de la police web | Remplacer ` ` et ` ` par des espaces dans `fmt` |
| Données réelles visibles | Texte recopié de l'enregistrement | Tout passer par les objets de données fictives ; relire la planche finale |
| Captures avec un code secret poussées dans un dépôt | Images repères commitées telles quelles | Masquer avant tout commit ; une réécriture d'historique demande l'accord explicite de la personne |
| Case noire sur la planche de contrôle | Case vide de la grille (la vidéo est plus courte que la grille) | Rien à corriger |
