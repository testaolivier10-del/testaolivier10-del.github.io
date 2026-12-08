"""Ship gate 2, automatic part, for Nia (yt-apchem-02): every pose and expression of cast.gate_samples() alone on a key colour,
flat sheet colours, no contact shadows. The filled figure (body, clothes, hands and the chain a hand holds) must be ONE connected
region, and no background may show inside a 10 px disc at any joint (neck, shoulders, elbows, the cuffs, wrists). The hand
inserts are checked the same way (hand, wrist, forearm and sleeve one region; wrist joint closed).
Run: python3 gate2.py   (failing frames are written to /tmp/c02/cast/g2/)"""
import sys, os
sys.path[:0] = ['/home/claude/lv_c02', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import numpy as np, skia, cv2
import cast as CA
CA.NO_SHADOW = True
os.makedirs('/tmp/c02/cast/g2', exist_ok=True)
bad = 0; holes = 0; n = 0; nf = 0; nh = 0; smallest = 1e9
S = skia.Surface(1200, 1200)
for name, kind, draw, J, rig in CA.gate_samples():
    c = S.getCanvas(); c.clear(skia.Color(255, 0, 255))
    draw(c)
    a = S.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType)[:, :, :3].astype(int)
    key = (abs(a[:, :, 0] - 255) < 40) & (a[:, :, 1] < 60) & (abs(a[:, :, 2] - 255) < 40)
    body = (~key).astype(np.uint8)
    body = cv2.morphologyEx(body, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(body, 8)
    big = [j for j in range(1, k) if st[j, cv2.CC_STAT_AREA] > 40]
    n += 1; nf += kind == 'fig'; nh += kind == 'hand'
    if len(big) != 1:
        bad += 1; print('NOT ONE BODY', name, [(int(st[j, 0]), int(st[j, 1]), int(st[j, 4])) for j in big]); cv2.imwrite(f'/tmp/c02/cast/g2/{name}.png', body * 255)
    sl = []
    for q in J:                                                 # no background may show through a disc of 10 px at any joint
        if not (12 <= q[0] < 1188 and 12 <= q[1] < 1188): continue
        m = np.zeros(body.shape, np.uint8); cv2.circle(m, (int(round(q[0])), int(round(q[1]))), 10, 1, -1)
        gap = int(((1 - body) & m).sum())
        if gap > 0: sl.append((int(q[0]), int(q[1]), gap))
    if sl:
        holes += 1; print('GAP AT A JOINT', name, sl[:4]); cv2.imwrite(f'/tmp/c02/cast/g2/hole_{name}.png', a[:, :, ::-1].astype(np.uint8))
# ---- every hand state the video can reach (curls move in steps of 1/40): each is built once, checked against its skeleton, cached
import math
null = skia.Surface(64, 64).getCanvas()
for i in range(41):
    ps = CA.Pose(hold=i / 40.0)
    for key in ('r', 'l'):
        A = CA.arm(ps, key); cur, spr = CA._hand_curls(ps, key, A)
        for ang in range(-180, 181, 15): CA.draw_hand(null, (0, 0), math.radians(ang), CA.R_SIDE if key == 'r' else CA.L_SIDE, CA.HS, cur, spr)
    ps = CA.Pose(rest_l=i / 40.0); A = CA.arm(ps, 'l'); cur, spr = CA._hand_curls(ps, 'l', A); CA.draw_hand(null, (0, 0), 1.5, CA.L_SIDE, CA.HS, cur, spr)
for s_ in (2.0, 2.4, 2.8, 3.0, 3.2, 3.6, 4.0):
    for i in range(41):
        u = i / 40.0
        CA.pinch_hand(null, (30, 30), s=s_, open_=u); CA.flat_hand(null, (30, 30), -1.57, CA.L_SIDE, s_, press=u); CA.flat_hand(null, (30, 30), -1.57, CA.R_SIDE, s_, press=u)
        for tw in (30.0, 40.0, 50.0): CA.hold_cyl(null, (30, 30), s=s_, tube_w=tw, open_=u)
print('hand model: %d hand states built and checked against the skeleton, %d needed a rebuild at shifted coordinates, %d still wrong (must be 0)' % (CA.HAND_STATS['built'], CA.HAND_STATS['retried'], CA.HAND_STATS['failed']))
print('gate 2 connected body: %d samples checked (%d of Nia, %d hand inserts), %d not one body, %d with background at a joint' % (n, nf, nh, bad, holes))
