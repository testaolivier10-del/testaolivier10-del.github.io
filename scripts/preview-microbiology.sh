#!/bin/bash
# See unpublished Microbiology chapters as a student would, without touching the repo (docs/microbiology-architecture.md).
# Copies the site to a temp folder, builds it there with MICROBIOLOGY_PUBLISHED set, and serves it.
#
#   scripts/preview-microbiology.sh                              Chapter 1 on http://localhost:8123/microbiology/
#   scripts/preview-microbiology.sh microbial-world,prokaryotic-cells 8200
#   BUILD_ONLY=1 scripts/preview-microbiology.sh                 build and print the folder, no server
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export MICROBIOLOGY_PUBLISHED="${1:-microbial-world}"
PORT="${2:-8123}"
DIR="${PREVIEW_DIR:-${TMPDIR:-/tmp}/microbiology-preview}"
mkdir -p "$DIR"
tar -C "$ROOT" --exclude=./.git --exclude=./node_modules --exclude=./.deploy -cf - . | tar -C "$DIR" -xf -
[ -e "$DIR/node_modules" ] || { [ -d "$ROOT/node_modules" ] && ln -s "$ROOT/node_modules" "$DIR/node_modules"; } || true
cd "$DIR"
# The generator writes the curriculum the path is built from, and its book band counts the path's chapters, so it runs twice.
node scripts/build-microbiology.mjs >/dev/null
node scripts/build-paths.mjs >/dev/null
node scripts/build-microbiology.mjs
node scripts/build-videos.mjs >/dev/null
echo "$DIR"
[ "$BUILD_ONLY" = 1 ] && exit 0
echo "http://localhost:$PORT/microbiology/"
exec python3 -m http.server "$PORT"
