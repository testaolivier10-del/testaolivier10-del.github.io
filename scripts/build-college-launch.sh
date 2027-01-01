#!/bin/bash
# after launch.py: build-launch.sh <keys...>, in the checkout
set -e
for k in "$@"; do python3 - "$k" <<'P'
import json,sys,os
k=sys.argv[1]; ch=json.load(open(f'docs/{k}-dependency-map.json'))['chapters']
e=json.load(open('assets/path/evolution.json')); e.update(key=k,topics=[],units=[dict(id=c['id'],label='',title='',w='',f=0) for c in ch])
json.dump(e,open(f'assets/path/{k}.json','w'))
s=open('evolution/review.html').read().replace('/evolution/',f'/{k}/').replace('review: Evolution |','review: '+json.load(open(f'{k}/manifest.json'))['name'].replace('LevlPrep ','')+' |')
open(f'{k}/review.html','w').write(s)
P
node scripts/build-$k.mjs >/dev/null; done
node scripts/build-courses.mjs | tail -1
node scripts/build-paths.mjs >/dev/null
for k in "$@"; do node scripts/build-$k.mjs | sed 's/ (.*)//'; done
set +e
for s in build-path-pages build-pricing build-videos build-course-homes build-r3-inner build-r3-tools build-lesson-meta build-tool-pages build-crumbs build-practice-panel build-leads-to build-site-config build-worker build-from-video build-question-bank build-og-tags; do out=$(node scripts/$s.mjs 2>&1) || { echo "FAILED $s"; echo "$out" | tail -5; }; done
for k in "$@"; do node scripts/build-$k.mjs >/dev/null || echo "rebuild $k"; done
git status --short | awk '{print $2}' | cut -d/ -f1,2 | sort | uniq -c | sort -rn | head -60
