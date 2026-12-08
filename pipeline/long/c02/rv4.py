"""Round 4 review frames taken FROM THE RENDERED VIDEO (out/final.mp4), read in one sequential pass:
review4/story (every 2 s of the story beats), review4/boards (just before each next cue and at each board's end),
review4/strips (15 consecutive moments of key moves), review4/every20 (one frame every 20 s of the whole video)."""
import sys, os, json, cv2, numpy as np
sys.path[:0] = ['/home/claude/lv_c02']
T = json.load(open('/home/claude/lv_c02/out/timeline.json'))
O = '/home/claude/lv_c02/review4'
for d in ('story', 'boards', 'strips', 'every20'): os.makedirs(f'{O}/{d}', exist_ok=True)
FPS = 30.0
want = {}
B = T['beats']
for k in ('hook', 's1', 's2', 's3', 'end'):
    b = B[k]; t = b['t0'] + 0.3
    while t < b['t1'] + (2.5 if k == 'end' else 0):
        want.setdefault(int(round(t * FPS)), []).append(('story', f'{k}_{t:07.2f}.jpg')); t += 2.0
for k, b in B.items():
    if k in ('hook', 's1', 's2', 's3', 'end'): continue
    ts = sorted(b['cues'].values()); ts = [x - 0.15 for x in ts[1:]] + [b['t1'] - 0.1]
    for i, t in enumerate(ts): want.setdefault(int(round(t * FPS)), []).append(('boards', f'{k}_{i + 1}.jpg'))
t = 1.0
while t < T['DUR']:
    want.setdefault(int(round(t * FPS)), []).append(('every20', f't{int(t):04d}.jpg')); t += 20.0
strips = {'hook_open': (0.0, 4.5), 'hook_metals_calc': (26.0, 38.0), 'hook_balance_cyl': (13.5, 22.5), 's1_cyl': (286.0, 301.0),
          's2_page_calc': (B['s2']['t0'] + 10.0, B['s2']['t0'] + 30.0), 's3_cyl_calc': (B['s3']['t0'] + 12.0, B['s3']['t0'] + 36.0),
          'end_all': (B['end']['t0'], T['DUR'] - 0.2), 'a1_parallax': (B['a1']['t0'] + 6.0, B['a1']['t0'] + 26.0)}
SF = {}
for name, (a, b_) in strips.items():
    for j, t in enumerate(np.linspace(a, b_, 15)):
        f = int(round(t * FPS)); want.setdefault(f, []).append(('strip', (name, j))); SF.setdefault(name, [None] * 15)
cap = cv2.VideoCapture('/home/claude/lv_c02/out/final.mp4'); i = 0; last = max(want)
while i <= last:
    ok, fr = cap.read()
    if not ok: break
    for kind, nm in want.get(i, []):
        if kind == 'strip': SF[nm[0]][nm[1]] = cv2.resize(fr, (640, 360))
        else: cv2.imwrite(f'{O}/{kind}/{nm}', fr, [cv2.IMWRITE_JPEG_QUALITY, 88])
    i += 1
for name, tiles in SF.items():
    tiles = [x if x is not None else np.zeros((360, 640, 3), np.uint8) for x in tiles]
    cv2.imwrite(f'{O}/strips/{name}.jpg', np.vstack([np.hstack(tiles[r:r + 5]) for r in (0, 5, 10)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
print('frames', i, {d: len(os.listdir(f'{O}/{d}')) for d in ('story', 'boards', 'strips', 'every20')})
