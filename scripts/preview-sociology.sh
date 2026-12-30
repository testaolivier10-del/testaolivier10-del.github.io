#!/bin/bash
# See unpublished Sociology chapters as a student would, without touching the repo (docs/sociology-architecture.md).
# Copies the site to a temp folder, builds it there with SOCIOLOGY_PUBLISHED set, and serves it.
#
#   scripts/preview-sociology.sh                              Chapter 1 on http://localhost:8123/sociology/
#   scripts/preview-sociology.sh sociological-perspective,deviance-crime 8200
#   BUILD_ONLY=1 scripts/preview-sociology.sh                 build and print the folder, no server
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export SOCIOLOGY_PUBLISHED="${1:-sociological-perspective}"
PORT="${2:-8123}"
DIR="${PREVIEW_DIR:-${TMPDIR:-/tmp}/sociology-preview}"
mkdir -p "$DIR"
tar -C "$ROOT" --exclude=./.git --exclude=./node_modules --exclude=./.deploy -cf - . | tar -C "$DIR" -xf -
[ -e "$DIR/node_modules" ] || { [ -d "$ROOT/node_modules" ] && ln -s "$ROOT/node_modules" "$DIR/node_modules"; } || true
cd "$DIR"
# No path of this course exists while it is unpublished, and the generator reads one: start from an empty one (build-paths writes the real one).
[ -e assets/path/sociology.json ] || node -e '
const fs=require("fs"),e=JSON.parse(fs.readFileSync("assets/path/evolution.json","utf8")),m=JSON.parse(fs.readFileSync("docs/sociology-dependency-map.json","utf8"));
Object.assign(e,{key:"sociology",topics:[],units:m.chapters.map(c=>({id:c.id,label:"",title:"",w:"",f:0}))});fs.writeFileSync("assets/path/sociology.json",JSON.stringify(e));'
# The generator writes the curriculum the path is built from, and its book band counts the path's chapters, so it runs twice.
node scripts/build-sociology.mjs >/dev/null
node scripts/build-paths.mjs >/dev/null 2>&1 || echo "build-paths stopped at another unpublished course; the tool, notes and lesson pages are still built"
node scripts/build-sociology.mjs
node scripts/build-videos.mjs >/dev/null || true
echo "$DIR"
[ "$BUILD_ONLY" = 1 ] && exit 0
echo "http://localhost:$PORT/sociology/"
exec python3 -m http.server "$PORT"
