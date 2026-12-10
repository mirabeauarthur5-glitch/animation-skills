#!/data/data/com.termux/files/usr/bin/bash
# TITAN — installation sur Android / Termux (testée dans l'image officielle termux/termux-docker).
# Usage :
#   bash install/termux.sh              # installation standard
#   bash install/termux.sh --chromium   # + Chromium (≈ 300 Mo) pour TITAN Motion / HyperFrames
#   bash install/termux.sh --no-assets  # sans télécharger les ressources (à faire plus tard)
# Ne réinstalle pas un outil déjà fonctionnel. Aucune opération destructive.
set -u

WITH_CHROMIUM=0; WITH_ASSETS=1
for a in "$@"; do
  case "$a" in
    --chromium) WITH_CHROMIUM=1 ;;
    --no-assets) WITH_ASSETS=0 ;;
  esac
done

REPO_URL="${TITAN_REPO:-https://github.com/mirabeauarthur5-glitch/animation-skills.git}"
REPO_BRANCH="${TITAN_BRANCH:-claude/pensive-wright-bpukxn}"
SRC_DIR="${TITAN_SRC:-$HOME/animation-skills}"
LOG="$HOME/titan-install.log"

say()  { printf '\n\033[1;33m== %s\033[0m\n' "$*"; }
ok()   { printf '  \033[32m✔\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$*"; }
ko()   { printf '  \033[31m✘\033[0m %s\n' "$*"; }

if [ -z "${PREFIX:-}" ] || [ "${PREFIX#*com.termux}" = "$PREFIX" ]; then
  if [ "${TITAN_FORCE:-0}" != "1" ]; then
    ko "Ce script est prévu pour Termux (PREFIX=${PREFIX:-vide}). TITAN_FORCE=1 pour passer outre."
    exit 1
  fi
fi

# ---------------------------------------------------------------- PHASE A
say "PHASE A — Audit de l'appareil"
echo "  Android : $(getprop ro.build.version.release 2>/dev/null || echo '?') · modèle : $(getprop ro.product.model 2>/dev/null || echo '?') · arch : $(uname -m)"
echo "  Mémoire : $(free -m 2>/dev/null | awk '/Mem:/{print $2" Mo, "$7" Mo disponibles"}')"
echo "  Disque  : $(df -h "$HOME" 2>/dev/null | awk 'NR==2{print $4" libres sur "$2}')"
have() { command -v "$1" >/dev/null 2>&1; }
for t in node npm git python ffmpeg curl tar; do
  if have "$t"; then ok "$t : $($t --version 2>&1 | head -1 | cut -c1-70)"; else warn "$t : absent"; fi
done

# ---------------------------------------------------------------- PHASE B
say "PHASE B — Connectivité"
for u in https://packages.termux.dev https://registry.npmjs.org https://raw.githubusercontent.com https://api.polyhaven.com https://fonts.gstatic.com; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -m 15 "$u" 2>/dev/null || echo 000)
  if [ "$code" != "000" ]; then ok "$u ($code)"; else ko "$u injoignable"; fi
done

# ---------------------------------------------------------------- PHASE C
say "PHASE C — Installation des dépendances manquantes"
PKGS=""
have node   || PKGS="$PKGS nodejs"
have git    || PKGS="$PKGS git"
have python || PKGS="$PKGS python"
have ffmpeg || PKGS="$PKGS ffmpeg"
have curl   || PKGS="$PKGS curl"
have tar    || PKGS="$PKGS tar"
have nice   || PKGS="$PKGS coreutils"
have termux-battery-status || PKGS="$PKGS termux-api"
if [ -n "$PKGS" ]; then
  echo "  Paquets à installer :$PKGS"
  echo "  (quelques minutes ; suivi détaillé dans une autre session : tail -f $LOG)"
  pkg update -y >>"$LOG" 2>&1 || warn "pkg update a signalé une erreur (voir $LOG)"
  # shellcheck disable=SC2086
  pkg install -y $PKGS >>"$LOG" 2>&1 && ok "installés :$PKGS" || ko "échec d'installation (voir $LOG)"
else
  ok "tous les outils de base sont déjà présents"
fi

# HyperFrames demande Node >= 22.19.
NODE_V=$(node -p 'process.versions.node' 2>/dev/null || echo 0)
NODE_OK=$(node -p "const [a,b]=process.versions.node.split('.').map(Number); a>22||(a===22&&b>=19)" 2>/dev/null || echo false)
if [ "$NODE_OK" = "true" ]; then ok "Node $NODE_V compatible HyperFrames"; else warn "Node $NODE_V < 22.19 : « pkg install nodejs » pour TITAN Motion"; fi

if [ "$WITH_CHROMIUM" = "1" ]; then
  if have chromium-browser || have chromium; then ok "Chromium déjà présent"
  else
    echo "  Installation de Chromium (gros paquet : plusieurs minutes, suivi : tail -f $LOG)…"
    pkg install -y x11-repo >>"$LOG" 2>&1 && pkg install -y chromium >>"$LOG" 2>&1 && ok "Chromium installé" || ko "Chromium non installé (voir $LOG)"
  fi
fi

# Code source
if [ -f "./package.json" ] && grep -q '"titan-studio"' ./package.json 2>/dev/null; then
  TITAN_DIR="$(pwd)"
elif [ -f "./titan/package.json" ]; then
  TITAN_DIR="$(pwd)/titan"
else
  if [ -d "$SRC_DIR/.git" ]; then
    git -C "$SRC_DIR" pull --ff-only >>"$LOG" 2>&1 && ok "sources mises à jour" || warn "mise à jour des sources impossible"
  else
    git clone --depth 1 -b "$REPO_BRANCH" "$REPO_URL" "$SRC_DIR" >>"$LOG" 2>&1 && ok "sources clonées dans $SRC_DIR" || { ko "clonage impossible"; exit 1; }
  fi
  TITAN_DIR="$SRC_DIR/titan"
fi
cd "$TITAN_DIR" || exit 1

echo "  Installation des dépendances npm (HyperFrames)…"
if npm install --no-audit --no-fund >>"$LOG" 2>&1; then
  ok "dépendances npm installées (HyperFrames inclus)"
else
  warn "npm install a échoué pour une dépendance optionnelle : nouvel essai sans elles"
  npm install --no-audit --no-fund --omit=optional >>"$LOG" 2>&1 && ok "installé sans les options (TITAN Motion indisponible)" || ko "npm install impossible (voir $LOG)"
fi

# ---------------------------------------------------------------- PHASE D
if [ "$WITH_ASSETS" = "1" ]; then
  say "PHASE D — Ressources (téléchargement progressif et vérifié)"
  node bin/titan.js assets fetch || warn "certaines ressources ont échoué : relancer « titan assets fetch », il reprend où il s'est arrêté"
  node bin/titan.js assets generate || warn "génération incomplète"
fi

# ---------------------------------------------------------------- Raccourci + contrôle
mkdir -p "$PREFIX/bin"
cat >"$PREFIX/bin/titan" <<EOF
#!/data/data/com.termux/files/usr/bin/sh
exec node "$TITAN_DIR/bin/titan.js" "\$@"
EOF
chmod +x "$PREFIX/bin/titan"
ok "commande « titan » disponible"

if [ -d "$HOME/storage/movies" ]; then
  grep -q TITAN_OUTPUT "$HOME/.bashrc" 2>/dev/null || echo "export TITAN_OUTPUT=\"$HOME/storage/movies/TITAN\"" >>"$HOME/.bashrc"
  ok "vidéos rendues dans Films/TITAN (galerie du téléphone)"
else
  warn "pour retrouver tes vidéos dans la galerie : « termux-setup-storage » puis relancer ce script"
fi

say "Audit final (Technical Director)"
node bin/titan.js doctor
say "Tests unitaires"
npm run -s test:unit 2>&1 | grep -E '^(#|ℹ) (tests|pass|fail) '
echo; echo "Journal complet : $LOG"
