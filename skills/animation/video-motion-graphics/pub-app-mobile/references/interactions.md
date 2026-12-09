# Recettes d'interactions

Toutes ces recettes dépendent seulement du temps `t` (en secondes) et des temps clés de `T`. Les helpers viennent de `kit.js` : `seg(t, a, b)` (0 → 1 entre a et b), `eOut`, `eIn`, `eInOut`, `spring(t - début, raideur, amortissement)` (0 → 1 avec dépassement), `lerp`, `clamp`. `eOutQ = p => 1 - (1 - p) ** 4` donne la décélération des transitions Android.

Les cinq premières recettes sont déjà dans `assets/modele/index.html` : les y lire en entier. Les autres viennent de la pub d'origine et sont à recopier selon le besoin.

## Sommaire
1. Enchaînement des écrans (`SEGS`)
2. Doigt qui touche (`TAPS`)
3. Caméra qui vise et titres jamais cachés (`CAM`, `capVis`)
4. Champs à étiquette flottante, clavier numérique, bouton qui s'active
5. Fenêtre de code secret, chargement, message de succès
6. Squelette de chargement qui scintille
7. Œil qui dévoile le solde en comptant
8. Onglets avec pastille à ressort
9. Liste qui défile avec inertie, carte touchée
10. Scanner de QR code
11. Carte qui se dessine, épingles qui tombent, recherche avec barre de progression
12. Émojis animés et confettis hors du téléphone
13. Accroche : icône touchée qui devient le téléphone ; carton de fin en cercle

---

## 1. Enchaînement des écrans

Chaque écran est un calque `L.nom` (480 × 1066). `SEGS[nom]` liste ses apparitions `[début, fin, entrée, sortie]` :
- `R` : entre en glissant depuis la droite (ouvrir un écran) / sort vers la droite (retour) ;
- `L` : recouvert à gauche, assombri (l'écran qu'on quitte en avançant) / découvert au retour ;
- `F` : fondu ; `N` : rien.

Un écran peut apparaître plusieurs fois (retour à l'accueil) : ajouter un segment. Durée 0,36 s, courbe `eOutQ` : c'est le rythme d'Android ; plus lent, la pub paraît molle.

## 2. Doigt qui touche

`TAPS = [[temps, x, y], …]` en coordonnées d'écran. Le cercle arrive 0,22 s avant (on voit le doigt approcher), s'écrase à 0,82 au contact, et une onde s'élargit (× 2,6) en 0,45 s. Mettre un son `tap` sur chaque toucher. L'élément touché réagit aussi : `scale(1 - 0.04 * sin(π * seg(t, t0 - 0.05, t0 + 0.2)))` pour un bouton, 0,06 pour une carte, 0,12 pour un gros bouton rond.

## 3. Caméra et titres

```js
phone.style.transformOrigin = `${14 + c.fx}px ${14 + c.fy}px`;
phone.style.transform = `translate(${c.tx - 14 - c.fx}px,${ty - 14 - c.fy}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${z})`;
```

Le point visé `(fx, fy)` de l'écran se retrouve en `(tx, ty)` à l'image, quel que soit le zoom. Clés de `CAM` : `[temps, durée, cible]`, enchaînées en `eInOut`. Zoom 1,3 (plan large) à 2 (gros plan sur un montant). Placer la clé 0,05 à 0,15 s **avant** le geste qu'elle cadre.

Titres : `K.kinetic('Ton *solde.*')` (`*…*` = accent, `|` = retour à la ligne), placés à y = 190, `zIndex = 100` (toujours devant le téléphone). Pendant un titre, le haut du téléphone est poussé sous le titre :

```js
const tyMin = 285 + (14 + c.fy) * c.z;
const ty = c.ty + Math.max(0, tyMin - c.ty) * capVis(t);
```

## 4. Champs, clavier, bouton

Champ Material : bordure 1,6 px grise ; au focus, bordure 2,4 px couleur de marque et l'étiquette monte (`translate(-4px,-49px) scale(.72)`, origine `0 0`, fond blanc pour couper la bordure). Curseur qui clignote : `Math.floor(t * 2.4) % 2`. Valeur tapée : `times = [...texte].map((c, i) => début + i * 0.085)` puis `texte.slice(0, nTyped(times, t))`, un son `key` par caractère, la touche correspondante s'éclaire 0,12 s. Formater pendant la frappe (numéro par groupes, montant avec espaces).

Clavier : monte en 0,3 s (`translateY`) au toucher du premier champ, redescend au toucher de ✓. Bouton : gris `#AEAEAE` tant que le formulaire est incomplet, couleur de marque dès qu'il est complet. C'est ce petit changement qui « vend » l'interaction.

## 5. Code secret, chargement, succès

Fenêtre du bas : monte en 0,35 s (`eOutQ`), fond assombri à 62 %, 4 points qui apparaissent avec un ressort (`spring(t - ti, 22, 0.6)`), bouton pressé, puis cercle de chargement (`stroke-dasharray="58 100"`, rotation 720°/s) pendant ~0,5 s, puis la fenêtre redescend (`eIn`) et l'écran de résultat arrive en fondu. Pour plusieurs usages (envoi, achat, paiement), une liste `[[ouverture, frappe, confirmation, fermeture, texte], …]`.

Message de succès : bandeau vert pâle qui monte du bas avec `spring(t - a, 14, 0.75)`. **Le faire démarrer après la fermeture de la fenêtre** (+0,3 s), sinon les deux se chevauchent.

## 6. Squelette qui scintille

```js
skels.forEach((s, i) => { s.firstChild.style.transform = `translateX(${((t * 1.4 + i * 0.08) % 1.4) / 1.4 * 700 - 260}px)`; });
```
Blocs `#EDEDED` arrondis, reflet = dégradé blanc transparent de 240 px. 1 à 1,5 s suffisent : c'est le « l'app se charge » qui rend la scène vraie.

## 7. Œil et solde

Avant : `****** FCFA`, icône `eye-off`. Au toucher : icône `eye`, son `toggle`, et le montant compte jusqu'au solde en 0,7 s :
```js
hAmt.textContent = fmt(Math.round(solde * eOut(seg(t, t0, t0 + 0.7)) / 50) * 50) + ' FCFA';
```
`fmt` = `toLocaleString('fr-FR')` puis remplacer les espaces insécables (` `, ` `) par des espaces : certaines polices web ne les ont pas.

## 8. Onglets avec pastille

```js
const ap = spring(t - tTab - 0.05, 16, 0.7);
pill.style.transform = `translateX(${lerp(0, xCible - xDepart, ap)}px)`;
// le texte change de couleur à mi-course (ap > 0.5), l'ancien contenu glisse de -120 px en fondu, le nouveau arrive de +120 px
```

## 9. Liste qui défile, carte touchée

Contenu dans un conteneur `overflow: hidden` :
```js
const sc = eInOut(seg(t, tScroll, tScroll + 1.0));
liste.style.transform = `translateY(${-sc * 330 + Math.sin(clamp((t - tScroll - 1) / 0.3) * Math.PI) * -8}px)`;  // petit rebond de fin
```
La carte touchée passe à `#E9EEF1` pendant 0,4 s (retour visuel Android).

## 10. Scanner de QR

Fond de « caméra » : dégradés bruns + formes floues (une table, des objets). Carré de visée : `box-shadow: 0 0 0 900px rgba(0,0,0,.55)` assombrit tout autour. Ligne de balayage jaune lumineuse qui descend en boucle (`(t * 0.9) % 1`). La carte QR (fictive, motif tiré d'un `K.rand(seed)` fixe + 3 repères) entre dans le carré en tournant légèrement, avec un tremblement de main (`sin(t * 7.3) * 3 + sin(t * 11.1) * 2`). À la détection : coins jaunes qui « claquent » (`scale(lerp(1.12, 1, spring(...)))`), sons `tick` + `pop`, puis la fenêtre de code secret.

## 11. Carte, épingles, recherche

Toast de recherche avec barre de progression (`scaleX(eInOut(seg(...)))`, origine à gauche), puis carte SVG sombre : routes en `path`, tracées avec
```js
p.style.strokeDasharray = L; p.style.strokeDashoffset = L * (1 - eOut(seg(t, t0 + i * 0.04, t0 + 0.6 + i * 0.04)));
```
Épingles qui tombent l'une après l'autre (0,09 s d'écart, `spring(…, 15, 0.45)`, origine à la pointe), un son `pop` chacune. Point bleu « vous êtes ici » avec un anneau qui pulse. Message vert final « 50 agents trouvés… ».

## 12. Émojis et confettis

Hors du téléphone, en bas de l'image, jamais sur un titre. `K.lottie('party-popper', 230)` + `K.lottieAt(e, t, début)` ; nom listé dans `<meta name="lotties">` et fichier présent dans `assets/emoji-animes/lottie/`. Confettis aux couleurs de la marque, `zIndex` 95, et les éteindre avant le plan suivant (sinon ils pleuvent sur la scène d'après). Garder la fête pour un ou deux moments (le premier envoi réussi, le paiement) : partout, elle ne veut plus rien dire.

## 13. Accroche et fin

Accroche : fond couleur de marque, deux lignes de titre (la 2e avec un accent en pastille), un émoji, l'icône de l'app qui apparaît avec un ressort, est touchée (onde), grandit (× 4,5) en montant et s'efface pendant que le téléphone arrive du bas : la transition « on ouvre l'app ».

Fin : `clip-path: circle()` qui s'ouvre depuis le téléphone, logo qui tombe avec un ressort, phrase de marque mot par mot, bouton d'action qui rebondit puis est touché, magasins d'apps, mention discrète en bas. 3 à 3,5 s : assez pour lire le bouton deux fois.
