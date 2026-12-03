#!/bin/sh
# v2183 game icons: copy the 76 illustrated icons into the web root and the iOS bundle.
#   sh 01b_copy_game_icons.sh <repo-root> [<icon-dir, default /tmp/icons/webp>]
# Web: assets/ is already copied beside the app by deploy-pages.yml (cp -r ... assets ... app/), so /app/ and the root
# golf-app.html both resolve assets/game-icons/<key>.webp. iOS: Capacitor's webDir is www/, so www/assets/game-icons is
# bundled by `npx cap sync` (offline, no network).
set -e
ROOT="${1:-.}"; SRC="${2:-/tmp/icons/webp}"
n=$(ls "$SRC"/*.webp | wc -l); [ "$n" -eq 76 ] || { echo "expected 76 icons in $SRC, found $n"; exit 1; }
for d in "$ROOT/assets/game-icons" "$ROOT/www/assets/game-icons"; do
  [ -L "$d" ] && rm "$d"
  mkdir -p "$d"
  cp "$SRC"/*.webp "$d"/
done
echo "copied $n icons into assets/game-icons and www/assets/game-icons"
