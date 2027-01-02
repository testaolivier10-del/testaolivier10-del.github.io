#!/bin/bash
# See unpublished Introductory Psychology chapters as a student would, without touching the repo (docs/intropsychology-architecture.md).
# Copies the site to a temp folder, builds it there with INTROPSYCHOLOGY_PUBLISHED set, and serves it.
#
#   scripts/preview-intropsychology.sh                              Chapter 2 on http://localhost:8123/intropsychology/
#   scripts/preview-intropsychology.sh psychology-science,research-methods 8200
#   BUILD_ONLY=1 scripts/preview-intropsychology.sh                 build and print the folder, no server
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export INTROPSYCHOLOGY_PUBLISHED="${1:-research-methods}"
PORT="${2:-8123}"
DIR="${PREVIEW_DIR:-${TMPDIR:-/tmp}/intropsychology-preview}"
mkdir -p "$DIR"
tar -C "$ROOT" --exclude=./.git --exclude=./node_modules --exclude=./.deploy -cf - . | tar -C "$DIR" -xf -
[ -e "$DIR/node_modules" ] || { [ -d "$ROOT/node_modules" ] && ln -s "$ROOT/node_modules" "$DIR/node_modules"; } || true
cd "$DIR"
# No path of this course exists while it is unpublished, and the generator reads one: start from an empty one (build-paths writes the real one).
[ -e assets/path/intropsychology.json ] || node -e '
const fs=require("fs"),e=JSON.parse(fs.readFileSync("assets/path/evolution.json","utf8")),m=JSON.parse(fs.readFileSync("docs/intropsychology-dependency-map.json","utf8"));
Object.assign(e,{key:"intropsychology",topics:[],units:m.chapters.map(c=>({id:c.id,label:"",title:"",w:"",f:0}))});fs.writeFileSync("assets/path/intropsychology.json",JSON.stringify(e));'
# The generator writes the curriculum the path is built from, and its book band counts the path's chapters, so it runs twice.
node scripts/build-intropsychology.mjs >/dev/null
node scripts/build-paths.mjs >/dev/null 2>&1 || echo "build-paths stopped at another unpublished course; the tool, notes and lesson pages are still built"
node scripts/build-intropsychology.mjs
node scripts/build-videos.mjs >/dev/null || true
echo "$DIR"
[ "$BUILD_ONLY" = 1 ] && exit 0
echo "http://localhost:$PORT/intropsychology/"
exec python3 -m http.server "$PORT"
