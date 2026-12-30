#!/bin/bash
# Builds every page of the five hidden college courses of docs/college-courses-4.md in a separate copy, as they would
# be when live. Only finished chapters are built; PART=1 also builds chapters still being written. The branch itself stays unpublished. Usage: scripts/trial-college-4.sh [folder, default /tmp/trial]
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; DIR="${1:-/tmp/trial}"
# The five of docs/college-courses-3.md are built too (they share the path build); leave them out once they are live.
K="generalbiology biostatistics humanphysiology ecology immunology collegecalculus intropsychology sociology developmentalpsychology nutrition"
rm -rf "$DIR"; mkdir -p "$DIR"
tar -C "$ROOT" --exclude=./.git --exclude=./node_modules --exclude=./.deploy -cf - . | tar -C "$DIR" -xf -
cd "$DIR"
for k in $K; do python3 - "$k" <<'P'
import json,sys
k=sys.argv[1]; m=json.load(open(f'docs/{k}-dependency-map.json')); ch=m['chapters']
f=f'{k}/data/published.json'; d=json.load(open(f)); import os; done={t['chapter'] for t in m['topics']}-{t['chapter'] for t in m['topics'] if not os.path.exists(f"{k}/data/questions/{t['id']}.json")}
if os.environ.get('PART'): done={t['chapter'] for t in m['topics'] if os.path.exists(f"{k}/data/questions/{t['id']}.json")}
d['chapters']=[c['id'] for c in ch if c['id'] in done]; json.dump(d,open(f,'w'),indent=1)
e=json.load(open('assets/path/evolution.json')); e.update(key=k,topics=[],units=[dict(id=c['id'],label='',title='',w='',f=0) for c in ch])
json.dump(e,open(f'assets/path/{k}.json','w'))   # a first path; build-paths writes the real one
s=open('evolution/review.html').read().replace('/evolution/',f'/{k}/').replace('review: Evolution |','review: '+json.load(open(f'{k}/manifest.json'))['name'].replace('LevlPrep ','')+' |')
open(f'{k}/review.html','w').write(s)
P
node scripts/build-$k.mjs >/dev/null; done
node scripts/build-paths.mjs >/dev/null
for k in $K; do node scripts/build-$k.mjs; done | sed 's/ (.*)//'
for s in build-path-pages build-videos build-og-tags build-crumbs build-courses build-practice-panel; do node scripts/$s.mjs >/dev/null || echo "FAILED $s"; done
echo "$DIR"
