"""captions.srt from the voiced word timings, and the YouTube package."""
import sys, re
sys.path.insert(0, '/home/claude/lv_n03')
import tl, n03_script as S
T = tl.build()
def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h:02d}:{m:02d}:{int(s):02d},{int((s % 1) * 1000):03d}'
def spelled(ws):
    """E M T -> EMT, N ninety five -> N95, nine eight eight -> 988, nine one one -> 911 (one caption word each)"""
    o = []; i = 0
    core = lambda x: re.sub(r"[^A-Za-z]", '', x)
    while i < len(ws):
        g = None
        for spoken, shown in ((('N', 'ninety', 'five'), 'N95'), (('nine', 'eight', 'eight'), '988'), (('nine', 'one', 'one'), '911')):
            if [core(x[0]) for x in ws[i:i + 3]] == list(spoken): g = (3, shown + re.sub(r'^.*?([.,?!]*)$', r'\1', ws[i + 2][0]))
        if not g:
            j = i
            while j < len(ws) and re.fullmatch(r"[A-Z](?:s|'s)?[.,?!]*", ws[j][0]) and not (ws[j][0] in ('A', 'I') and (j == i and not (j + 1 < len(ws) and re.fullmatch(r"[A-Z][.,?!]*", ws[j + 1][0])))):
                j += 1
                if not re.fullmatch(r'[A-Z]', ws[j - 1][0]): break
            if j - i >= 2: g = (j - i, ''.join(x[0] for x in ws[i:j]))
        if g:
            n, t = g; o.append((t, ws[i][1], ws[i + n - 1][2])); i += n
        else: o.append(tuple(ws[i])); i += 1
    return o
cues = []
for b in sorted(T['beats'].values(), key=lambda b: b['t0']):
    ws = [w for w in b['words'] if not re.fullmatch(r'\[.*\]', w[0])]
    # respelled terms back to their written form (merge the spoken pieces into one caption word)
    src = [x for ch in S.CHAPTERS for x in ch['beats'] if x['key'] == b['key']][0]['src']
    for sp, shown in re.findall(r"«([^|»]*)\|([^»]*)»", src):
        n = len(sp.split())
        i = 0
        while i + n <= len(ws):
            seg = ' '.join(x[0] for x in ws[i:i + n])
            if re.sub(r'[^a-z ]', '', seg.lower()) == re.sub(r'[^a-z ]', '', sp.lower()):
                tail = re.sub(r'^.*?([.,?!]*)$', r'\1', ws[i + n - 1][0])
                ws[i:i + n] = [(shown + tail, ws[i][1], ws[i + n - 1][2])]
            i += 1
    ws = spelled(ws)
    cur = []
    for w in ws:
        cur.append(w)
        txt = ' '.join(x[0] for x in cur)
        if len(txt) > 38 or w[0].endswith(('.', '?', '!')) or (w[0].endswith(',') and len(txt) > 24):
            cues.append((cur[0][1], cur[-1][2], txt)); cur = []
    if cur:
        cues.append((cur[0][1], cur[-1][2], ' '.join(x[0] for x in cur)))
with open('out/captions.srt', 'w') as f:
    for i, (a, b, s) in enumerate(cues):
        b = max(b, a + 0.8)
        if i + 1 < len(cues):
            b = min(b, cues[i + 1][0] - 0.02)
        s = s.replace('levl prep dot com', 'levlprep.com')
        s = re.sub(r"\b[A-Z]{2,}\b", lambda m: m.group(0), s)
        f.write(f'{i + 1}\n{ts(a)} --> {ts(b)}\n{s}\n\n')
chap = []
for ch in S.CHAPTERS:
    cs = [s for s in T['segs'] if s['kind'] == 'card' and s['chapter'] == ch['id']]
    t = cs[0]['t0'] if cs else 0
    chap.append(f"{int(t // 60)}:{int(t % 60):02d} {ch['title']}")
print(len(cues), 'cues'); print('\n'.join(chap))
open('out/chapters.txt', 'w').write('\n'.join(chap))
