#!/usr/bin/env bash
# Usage: ./install.sh <category|all> [project-dir]
# Copies the skills of a category into <project-dir>/.claude/skills/
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
cat="${1:-}"; dest="${2:-.}/.claude/skills"
if [ -z "$cat" ]; then
  echo "Usage: $0 <category|all> [project-dir]"; echo "Categories:"; ls "$here/skills"; exit 1
fi
mkdir -p "$dest"
if [ "$cat" = all ]; then cats=$(ls "$here/skills"); else cats="$cat"; fi
for c in $cats; do
  [ -d "$here/skills/$c" ] || { echo "Unknown category: $c"; exit 1; }
  for s in "$here/skills/$c"/*/; do cp -R "$s" "$dest/"; echo "installed $(basename "$s")"; done
done
# Submodule skills (video-motion-graphics) if fetched
if [ "$cat" = all ] || [ "$cat" = video-motion-graphics ]; then
  for p in vendor/alchaincyf__huashu-art-motion vendor/kaomei__stickman-video-director/skills/directing-stickman-videos; do
    if [ -f "$here/$p/SKILL.md" ]; then cp -R "$here/$p" "$dest/$(basename "$p" | sed 's/.*__//')"; echo "installed $(basename "$p")";
    else echo "skip $p (run: git submodule update --init)"; fi
  done
fi
