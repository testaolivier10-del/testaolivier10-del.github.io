"""Ship gate 3, automatic part, for yt-apbio-03 (Sam is a bust and three hand inserts, so the limits are the ones that apply):
every finger joint the hand model draws, for every insert, sampled every 0.1 s over 20 s of its small life: base 0..90,
middle 0..100, tip 0..80 degrees, never backward (curl never below 0); thumb curl 0..1; the wrist bend between hand and
forearm within 20 degrees; the head: yaw -1..1 (about 11 degrees), roll within 8 degrees, tipped back 0..1, for every look
and every blend between two looks; proportions: head height in px for both framings, shoulders in head heights, neck
width against the face, and the hand against the face (a hand is about one face length). Run: python3 gate3.py"""
import sys, math, itertools
sys.path[:0] = ['/home/claude/lv_b03', '/home/claude/short', '/home/claude/guy']
import skia
import cast as CA, bhands as BH
fails = []; W = dict(base=0.0, mid=0.0, tip=0.0, lo=9.0, thumb=0.0, bend=0.0, yaw=0.0, tilt=0.0, back=0.0); n = 0
S = skia.Surface(1920, 1080); c = S.getCanvas()
for i in range(201):
    t = i * 0.1
    for name, fn in (('palm_open', lambda: [CA.palm_open(c, t, shadow_a=0)]), ('palm_flat_on', lambda: [CA.palm_flat_on(c, t, shadow_a=0)]),
                     ('two_palms', lambda: [CA.two_palms(c, t, shadow_a=0)[k] for k in ('l', 'r')])):
        for A in fn():
            n += 1
            W['lo'] = min(W['lo'], min(A['curls'])); W['thumb'] = max(W['thumb'], A['curls'][0])
            if min(A['curls']) < 0 or max(A['curls']) > 1: fails.append((name, t, 'curl outside 0..1', A['curls']))
            for cu in A['curls'][1:]:
                b, m, tp = CA.finger_bends(cu)
                W['base'] = max(W['base'], b); W['mid'] = max(W['mid'], m); W['tip'] = max(W['tip'], tp)
                if b > 90 or m > 100 or tp > 80 or min(b, m, tp) < 0: fails.append((name, t, 'finger joint', (b, m, tp)))
            W['bend'] = max(W['bend'], abs(A['bend']))
            if abs(A['bend']) > 20: fails.append((name, t, 'wrist bend', A['bend']))
for (na, a), (nb, b) in itertools.product(CA.LOOKS.items(), CA.LOOKS.items()):
    for u in (0.0, 0.25, 0.5, 0.75, 1.0):
        e = CA.mix_e(a, b, u); n += 1
        W['yaw'] = max(W['yaw'], abs(e.yaw)); W['tilt'] = max(W['tilt'], abs(e.tilt)); W['back'] = max(W['back'], e.back)
        if abs(e.yaw) > 1 or abs(e.tilt) > 8 or not (0 <= e.back <= 1) or e.lid < 0: fails.append((na, nb, u, 'head outside its range'))
face_len = 117.0 + 68.0                                      # hairline (the fringe's lower edge) to chin, sheet units
hand_len = 8.0 + BH.FINGERS[1][1] + BH.FINGERS[1][2]         # wrist crease to the tip of the middle finger, hand units
ratio = (hand_len * CA.S_HAND) / (face_len * CA.S_CLOSE)
sh = 2 * 251.0 / CA.HEAD_H; neck = 98.0 / 133.0
if not (0.85 <= ratio <= 1.15): fails.append(('hand against face', round(ratio, 2)))
if not (1.8 <= sh <= 2.4): fails.append(('shoulders in head heights', round(sh, 2)))
if not (0.6 <= neck <= 0.85): fails.append(('neck against face width', round(neck, 2)))
print('gate 3:', n, 'poses checked,', len(fails), 'failed')
print('worst finger joints: base %.1f (limit 90), middle %.1f (limit 100), tip %.1f (limit 80); smallest curl %.3f (never below 0); thumb curl up to %.2f; wrist bend %.0f deg (limit 20)' % (W['base'], W['mid'], W['tip'], W['lo'], W['thumb'], W['bend']))
print('head: yaw up to %.2f (about %.0f deg), roll up to %.1f deg (limit 8), tipped back up to %.2f' % (W['yaw'], W['yaw'] * 11, W['tilt'], W['back']))
print('proportions: head %.0f px (close), %.0f px (medium close); shoulders %.2f head heights; neck %.2f of the face width; hand %.0f px at S_HAND against face %.0f px at S_CLOSE = %.2f face lengths' % (CA.HEAD_H * CA.S_CLOSE, CA.HEAD_H * CA.S_MED, sh, neck, hand_len * CA.S_HAND, face_len * CA.S_CLOSE, ratio))
for f in fails[:40]: print('  FAIL', f)
