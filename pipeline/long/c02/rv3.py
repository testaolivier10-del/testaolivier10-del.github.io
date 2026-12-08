import sys, os
sys.path[:0] = ['/home/claude/lv_c02', '/home/claude/short', '/home/claude/guy']
import skia, render as R, numpy as np, cv2
O = '/home/claude/lv_c02/review3'; os.makedirs(O + '/story', exist_ok=True); os.makedirs(O + '/strips', exist_ok=True); os.makedirs(O + '/boards', exist_ok=True)
def fr(t): return cv2.cvtColor(R.frame(t).makeImageSnapshot().toarray()[:, :, :3], cv2.COLOR_RGB2BGR) if False else R.frame(t).makeImageSnapshot().toarray()[:, :, :3][:, :, ::-1] if False else R.frame(t).makeImageSnapshot().toarray()
def bgr(a): return np.ascontiguousarray(a[:, :, [2, 1, 0]]) if a.shape[2] == 4 and False else np.ascontiguousarray(a[:, :, :3])
mode = sys.argv[1]
if mode == 'story':
    for k in ('hook', 's1', 's2', 's3', 'end'):
        b = R.T['beats'][k]; t = b['t0'] + 0.3
        while t < b['t1'] + (2.5 if k == 'end' else 0):
            a = bgr(fr(t)); cv2.imwrite(f'{O}/story/{k}_{t:07.2f}.jpg', a, [cv2.IMWRITE_JPEG_QUALITY, 88]); t += 2.0
if mode == 'strips':
    for name, a0, a1 in (('hook_swing', 0.0, 2.4), ('hook_10_22', 10.5, 22.0), ('s1_chain_in', 292.6, 300.0), ('s2_hold', R.T['beats']['s2']['t1'] - 5.0, R.T['beats']['s2']['t1']), ('s3_start', R.T['beats']['s3']['t0'], R.T['beats']['s3']['t0'] + 16), ('end_start', R.T['beats']['end']['t0'], R.T['beats']['end']['t0'] + 8)):
        ts = np.arange(a0 + 0.02, a1, (a1 - a0) / 15.01)[:15]; tiles = [cv2.resize(bgr(fr(t)), (960, 540)) for t in ts]
        rows = [np.hstack(tiles[i:i + 5]) for i in (0, 5, 10)]; cv2.imwrite(f'{O}/strips/{name}.jpg', np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 85])
if mode == 'boards':
    for k, b in R.T['beats'].items():
        if k in ('hook', 's1', 's2', 's3', 'end'): continue
        ts = sorted(b['cues'].values()); ts = [x - 0.15 for x in ts[1:]] + [b['t1'] - 0.1]
        for i, t in enumerate(ts): cv2.imwrite(f'{O}/boards/{k}_{i + 1}.jpg', bgr(fr(t)), [cv2.IMWRITE_JPEG_QUALITY, 88])
