import sys, os
sys.path[:0] = ['/home/claude/lv_c02', '/home/claude/short', '/home/claude/guy']
import skia, render as R, time
os.makedirs('/home/claude/lv_c02/review3/sheets', exist_ok=True)
keys = sys.argv[1:] or [k for k, b in sorted(R.T['beats'].items(), key=lambda kv: kv[1]['t0'])]
for k in keys:
    b = R.T['beats'][k]; ts = sorted(set([b['t0'] + 1.0] + [v + 1.5 for v in b['cues'].values()] + [b['t1'] - 0.2]))
    ex = [(ts[i] + ts[i + 1]) / 2 for i in range(len(ts) - 1) if ts[i + 1] - ts[i] > 8]; ts = sorted(ts + ex)[:12]
    cols = 4; rows = (len(ts) + cols - 1) // cols
    sh = skia.Surface(640 * cols, 360 * rows); sc = sh.getCanvas(); t0 = time.time()
    for i, t in enumerate(ts):
        img = R.frame(t).makeImageSnapshot()
        sc.drawImageRect(img, skia.Rect.MakeXYWH(640 * (i % cols), 360 * (i // cols), 640, 360), skia.SamplingOptions(skia.FilterMode.kLinear))
    sh.makeImageSnapshot().save(f'/home/claude/lv_c02/review3/sheets/{k}.png', skia.kPNG); print(k, [round(t, 1) for t in ts], round(time.time() - t0, 1), flush=True)
