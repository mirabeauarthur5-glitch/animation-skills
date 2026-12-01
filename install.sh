#!/usr/bin/env bash
# Usage: ./install.sh <category|all> [project-dir]
#   category: any folder under skills/, e.g. animation, animation/web-ui, documents, eyes-and-web
# Copies every skill of that category into <project-dir>/.claude/skills/
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
cat="${1:-}"
dest="${2:-.}/.claude/skills"

if [ -z "$cat" ]; then
  echo "Usage: $0 <category|all> [project-dir]"
  echo "Categories:"
  (cd "$here/skills" && find . -mindepth 1 -maxdepth 2 -type d -not -path '*/.*' \
    -exec sh -c 'ls "$1"/*/SKILL.md >/dev/null 2>&1 && echo "  ${1#./}"' _ {} \;) | sort
  exit 1
fi

if [ "$cat" = all ]; then root="$here/skills"; else root="$here/skills/$cat"; fi
[ -d "$root" ] || { echo "Unknown category: $cat"; exit 1; }

mkdir -p "$dest"
find "$root" -name SKILL.md -not -path '*/node_modules/*' | while read -r f; do
  d="$(dirname "$f")"
  # skip SKILL.md files nested inside another skill
  parent="$(dirname "$d")"
  [ -f "$parent/SKILL.md" ] && continue
  cp -R "$d" "$dest/"
  echo "installed $(basename "$d")"
done

# Submodule skills (fetch first with: git submodule update --init)
install_sub() {
  local path="$1" name="$2"
  if [ -f "$here/$path/SKILL.md" ]; then
    cp -R "$here/$path" "$dest/$name"; echo "installed $name"
  else
    echo "skip $name (run: git submodule update --init)"
  fi
}
case "$cat" in
  all|animation|animation/video-motion-graphics)
    install_sub vendor/alchaincyf__huashu-art-motion huashu-art-motion
    install_sub vendor/kaomei__stickman-video-director/skills/directing-stickman-videos directing-stickman-videos
    install_sub vendor/Hype-yolo__claude-motion-skill/skills/claude-motion claude-motion
    ;;
esac
