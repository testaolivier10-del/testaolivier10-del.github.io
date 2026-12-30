#!/bin/bash
# See unpublished Calculus chapters as a student would, without touching the repo (docs/collegecalculus-architecture.md).
# Copies the site to a temp folder, builds it there with COLLEGECALCULUS_PUBLISHED set, and serves it.
#
#   scripts/preview-collegecalculus.sh                              Chapter 2 on http://localhost:8123/collegecalculus/
#   scripts/preview-collegecalculus.sh limits,area-volume 8200
#   BUILD_ONLY=1 scripts/preview-collegecalculus.sh                 build and print the folder, no server
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export COLLEGECALCULUS_PUBLISHED="${1:-limits}"
PORT="${2:-8123}"
DIR="${PREVIEW_DIR:-${TMPDIR:-/tmp}/collegecalculus-preview}"
mkdir -p "$DIR"
tar -C "$ROOT" --exclude=./.git --exclude=./node_modules --exclude=./.deploy -cf - . | tar -C "$DIR" -xf -
[ -e "$DIR/node_modules" ] || { [ -d "$ROOT/node_modules" ] && ln -s "$ROOT/node_modules" "$DIR/node_modules"; } || true
cd "$DIR"
# No path of this course exists while it is unpublished, and the generator reads one: start from an empty one (build-paths writes the real one).
[ -e assets/path/collegecalculus.json ] || node -e '
const fs=require("fs"),e=JSON.parse(fs.readFileSync("assets/path/evolution.json","utf8")),m=JSON.parse(fs.readFileSync("docs/collegecalculus-dependency-map.json","utf8"));
Object.assign(e,{key:"collegecalculus",topics:[],units:m.chapters.map(c=>({id:c.id,label:"",title:"",w:"",f:0}))});fs.writeFileSync("assets/path/collegecalculus.json",JSON.stringify(e));'
# The generator writes the curriculum the path is built from, and its book band counts the path's chapters, so it runs twice.
node scripts/build-collegecalculus.mjs >/dev/null
node scripts/build-paths.mjs >/dev/null 2>&1 || echo "build-paths stopped at another unpublished course; the tool, notes and lesson pages are still built"
node scripts/build-collegecalculus.mjs
node scripts/build-videos.mjs >/dev/null || true
echo "$DIR"
[ "$BUILD_ONLY" = 1 ] && exit 0
echo "http://localhost:$PORT/collegecalculus/"
exec python3 -m http.server "$PORT"
