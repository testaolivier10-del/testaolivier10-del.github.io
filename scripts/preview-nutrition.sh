#!/bin/bash
# See unpublished Nutrition chapters as a student would, without touching the repo (docs/nutrition-architecture.md).
# Copies the site to a temp folder, builds it there with NUTRITION_PUBLISHED set, and serves it.
#
#   scripts/preview-nutrition.sh                              Chapter 2 on http://localhost:8123/nutrition/
#   scripts/preview-nutrition.sh nutrition-science,diet-planning 8200
#   BUILD_ONLY=1 scripts/preview-nutrition.sh                 build and print the folder, no server
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export NUTRITION_PUBLISHED="${1:-diet-planning}"
PORT="${2:-8123}"
DIR="${PREVIEW_DIR:-${TMPDIR:-/tmp}/nutrition-preview}"
mkdir -p "$DIR"
tar -C "$ROOT" --exclude=./.git --exclude=./node_modules --exclude=./.deploy -cf - . | tar -C "$DIR" -xf -
[ -e "$DIR/node_modules" ] || { [ -d "$ROOT/node_modules" ] && ln -s "$ROOT/node_modules" "$DIR/node_modules"; } || true
cd "$DIR"
# No path of this course exists while it is unpublished, and the generator reads one: start from an empty one (build-paths writes the real one).
[ -e assets/path/nutrition.json ] || node -e '
const fs=require("fs"),e=JSON.parse(fs.readFileSync("assets/path/evolution.json","utf8")),m=JSON.parse(fs.readFileSync("docs/nutrition-dependency-map.json","utf8"));
Object.assign(e,{key:"nutrition",topics:[],units:m.chapters.map(c=>({id:c.id,label:"",title:"",w:"",f:0}))});fs.writeFileSync("assets/path/nutrition.json",JSON.stringify(e));
if(!fs.existsSync("nutrition/review.html"))fs.writeFileSync("nutrition/review.html",fs.readFileSync("evolution/review.html","utf8").replace(/\/evolution\//g,"/nutrition/").replace("review: Evolution |","review: Nutrition |"));'
# The generator writes the curriculum the path is built from, and its book band counts the path's chapters, so it runs twice.
node scripts/build-nutrition.mjs >/dev/null
node scripts/build-paths.mjs >/dev/null 2>&1 || echo "build-paths stopped at another unpublished course; the tool, notes and lesson pages are still built"
node scripts/build-nutrition.mjs
node scripts/build-videos.mjs >/dev/null || true
echo "$DIR"
[ "$BUILD_ONLY" = 1 ] && exit 0
echo "http://localhost:$PORT/nutrition/"
exec python3 -m http.server "$PORT"
