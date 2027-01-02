#!/bin/bash
# See unpublished Ecology chapters as a student would, without touching the repo (docs/ecology-architecture.md).
# Copies the site to a temp folder, builds it there with ECOLOGY_PUBLISHED set, and serves it.
#
#   scripts/preview-ecology.sh                              Chapter 14 (food webs) on http://localhost:8123/ecology/
#   scripts/preview-ecology.sh food-webs-energy,population-growth 8200
#   BUILD_ONLY=1 scripts/preview-ecology.sh                 build and print the folder, no server
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export ECOLOGY_PUBLISHED="${1:-food-webs-energy}"
PORT="${2:-8123}"
DIR="${PREVIEW_DIR:-${TMPDIR:-/tmp}/ecology-preview}"
mkdir -p "$DIR"
tar -C "$ROOT" --exclude=./.git --exclude=./node_modules --exclude=./.deploy -cf - . | tar -C "$DIR" -xf -
[ -e "$DIR/node_modules" ] || { [ -d "$ROOT/node_modules" ] && ln -s "$ROOT/node_modules" "$DIR/node_modules"; } || true
cd "$DIR"
# No path of this course exists while it is unpublished, and the generator reads one: start from an empty one (build-paths writes the real one).
[ -e assets/path/ecology.json ] || node -e '
const fs=require("fs"),e=JSON.parse(fs.readFileSync("assets/path/evolution.json","utf8")),m=JSON.parse(fs.readFileSync("docs/ecology-dependency-map.json","utf8"));
Object.assign(e,{key:"ecology",topics:[],units:m.chapters.map(c=>({id:c.id,label:"",title:"",w:"",f:0}))});fs.writeFileSync("assets/path/ecology.json",JSON.stringify(e));'
# The generator writes the curriculum the path is built from, and its book band counts the path's chapters, so it runs twice.
node scripts/build-ecology.mjs >/dev/null
node scripts/build-paths.mjs >/dev/null 2>&1 || echo "build-paths stopped at another unpublished course; the tool, notes and lesson pages are still built"
node scripts/build-ecology.mjs
node scripts/build-videos.mjs >/dev/null || true
echo "$DIR"
[ "$BUILD_ONLY" = 1 ] && exit 0
echo "http://localhost:$PORT/ecology/"
exec python3 -m http.server "$PORT"
