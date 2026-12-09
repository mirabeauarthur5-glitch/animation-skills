#!/usr/bin/env bash
# Crée un projet de pub d'app prêt à rendre.
#   bash scripts/nouveau-projet.sh <dossier-projet> <nom-video>
# -> <dossier-projet>/moteur/ (rendu, son, encodage), assets/ (polices, émojis animés),
#    videos/<nom-video>/index.html (modèle à adapter), sortie/
# Un projet existant est complété : rien n'est écrasé.
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
P="${1:?dossier du projet}"; N="${2:?nom de la vidéo}"
mkdir -p "$P/videos" "$P/sortie" "$P/assets"
cp -R --update=none "$HERE/scripts/moteur" "$P/"
cp -R --update=none "$HERE/assets/polices" "$HERE/assets/emoji-animes" "$P/assets/"
if [ -e "$P/videos/$N" ]; then echo "videos/$N existe déjà : rien copié"; else cp -R "$HERE/assets/modele" "$P/videos/$N"; fi
mkdir -p "$P/videos/$N/voix" "$P/videos/$N/ref"
echo "Projet prêt : $P/videos/$N/index.html"
echo "Aperçu : (cd $P && node moteur/render.js videos/$N/index.html /tmp/apercu --apercu 1,4,8,12,18)"
