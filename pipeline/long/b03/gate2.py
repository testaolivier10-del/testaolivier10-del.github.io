"""Ship gate 2, automatic part, for yt-apbio-03: Sam alone on a key colour, over every look, both framings, day and dusk
with the beam, at six moments of the breath and blink; and the three hand inserts (without their ground shadow).
The filled figure must be ONE connected region (two for the two palms insert: two arms that leave the frame), and no
background may show inside a 10 px disc at the neck (jaw to neck, neck sides), the collar (neck to tee, hood to neck) and,
for hands, the wrist and the heel of the hand. Run: python3 gate2.py"""
import sys, os
sys.path[:0] = ['/home/claude/lv_b03', '/home/claude/short', '/home/claude/guy']
import numpy as np, skia, cv2
import cast as CA
os.makedirs('/tmp/b03/cast/g2', exist_ok=True)
bad = 0; holes = 0; n = 0; discs = 0
S = skia.Surface(1920, 1080)
for name, draw in CA.gate_samples():
    c = S.getCanvas(); c.clear(skia.Color(255, 0, 255))
    info = draw(c)
    a = S.makeImageSnapshot().toarray()[:, :, :3].astype(int)                 # BGRA or RGBA: magenta is the same either way
    key = (abs(a[:, :, 0] - 255) < 40) & (a[:, :, 1] < 60) & (abs(a[:, :, 2] - 255) < 40)
    body = (~key).astype(np.uint8)
    body = cv2.morphologyEx(body, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(body, 8)
    big = [j for j in range(1, k) if st[j, cv2.CC_STAT_AREA] > 60]
    want = 2 if info['kind'] == 'hands2' else 1
    n += 1
    if len(big) != want:
        bad += 1; print('NOT ONE BODY', name, [(int(st[j, 0]), int(st[j, 1]), int(st[j, 4])) for j in big]); cv2.imwrite(f'/tmp/b03/cast/g2/{name}.png', body * 255)
    sl = []
    for q in info['joints']:
        x, y = int(round(q[0])), int(round(q[1]))
        if not (10 <= x < 1910 and 10 <= y < 1070): continue
        m = np.zeros(body.shape, np.uint8); cv2.circle(m, (x, y), 10, 1, -1); discs += 1
        gap = int(((1 - body) & m).sum())
        if gap > 0: sl.append((x, y, gap))
    if sl: holes += 1; print('GAP AT A JOINT', name, sl[:4]); cv2.imwrite(f'/tmp/b03/cast/g2/hole_{name}.png', a[:, :, ::-1].astype(np.uint8))
print('gate 2 connected body:', n, 'figures checked,', discs, 'joint discs,', bad, 'not one body,', holes, 'with background at a joint')
