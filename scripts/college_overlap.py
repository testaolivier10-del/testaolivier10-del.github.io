"""Passages a chapter shares with the site's other courses, light on memory: only the chapter is held, the rest is streamed.

    python3 scripts/college_overlap.py biostatistics data-samples [words=9] [least=1]

Reads notes, lessons, questions, glossary and written problems. Prints each shared run of words with both files, longest first."""
import glob, json, os, re, sys
key, chapter = sys.argv[1:3]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 9
m = json.load(open(f'docs/{key}-dependency-map.json')); topics = [t['id'] for t in m['topics'] if t['chapter'] == chapter]
assert topics, f'no topics in {chapter}'
def words(p):
    s = open(p, encoding='utf8').read()
    s = re.sub(r'\\u([0-9a-f]{4})', lambda x: chr(int(x[1], 16)), s) if p.endswith('.json') else s
    return re.findall(r"[a-z0-9']+", re.sub(r'<[^>]+>|\\n', ' ', s).lower())
mine = {}
for t in topics:
    for p in glob.glob(f'{key}/data/*/{t}.*'):
        if '/figures/' in p: continue
        w = words(p)
        for i in range(len(w) - W + 1): mine.setdefault(hash(tuple(w[i:i + W])), p)
found = {}
for p in glob.iglob('*/data/**/*', recursive=True):
    if p.startswith(key + '/') or not p.endswith(('.json', '.html')) or not re.search(r'/data/(notes|lessons|questions|glossary|frq)/', p): continue
    w = words(p); i = 0
    while i <= len(w) - W:
        if hash(tuple(w[i:i + W])) in mine:
            j = i
            while j + 1 <= len(w) - W and hash(tuple(w[j + 1:j + 1 + W])) in mine: j += 1
            run = ' '.join(w[i:j + W]); found.setdefault(run, [mine[hash(tuple(w[i:i + W]))], []])[1].append(p); i = j + 1
        else: i += 1
for run, (a, b) in sorted(found.items(), key=lambda x: -len(x[0]))[:60]:
    print(f'{len(run.split())} words | {a} | {b[0]}' + (f' and {len(b) - 1} more' if len(b) > 1 else '') + f'\n    {run[:260]}')
print(f'{len(found)} shared runs of {W} words or more. Stock phrases ("which of the following ...") are fine.')
