"""Ship gate 3, automatic part, for Nia (yt-apchem-02), on the rig values of every pose of cast.gate_samples():
elbow flexion 0 to 145 degrees (in 3D: the drawn bones plus their declared pitch toward the camera); the upper arm no more than
40 degrees out from the body at the bench and never across the midline; bone lengths: what is DRAWN (shoulder to elbow, elbow to
wrist) within 2 percent of the rest length times the cosine of the declared pitch, pitches inside 0 to 20 (upper arm) and 0 to 55
(forearm); the wrist bent sideways no more than 20 degrees toward the thumb and 35 toward the little finger, bent back no more
than 70 (a flat hand on the bench); finger curls 0 to 1; head turn inside 12 degrees (yaw -1..1), tilt inside 40; the resting
wrists stay on the bench within 1 px while she breathes; the chain leaves the hand at the pinch point (thumb pad on the index
finger's side) within 1 px; in the inserts the pinch lands on its target within 1 px. Prints the worst value per joint."""
import sys, math
sys.path[:0] = ['/home/claude/lv_c02', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import cast as CA
W = dict(flex=0.0, flex_min=999.0, ab_max=-999.0, ab_min=999.0, dev_thumb=0.0, dev_little=0.0, ext=0.0, bone=0.0, pu=(999.0, -999.0), pf=(999.0, -999.0), curl=(9.0, -9.0), mid=999.0, yaw=0.0, tilt=0.0,
         rest=0.0, pinch=0.0, ins=0.0, step=0.0)
fails = []; n = 0; prev = None; rest_wr = {}
for name, kind, draw, J, rig in CA.gate_samples():
    if kind != 'fig': continue
    n += 1; ps, e = rig['ps'], rig['e']
    W['yaw'] = max(W['yaw'], abs(e.yaw) * 12.0); W['tilt'] = max(W['tilt'], abs(ps.tilt))
    if abs(e.yaw) > 1.001: fails.append((name, 'head turn', e.yaw))
    if abs(ps.tilt) > 40: fails.append((name, 'head tilt', ps.tilt))
    for key in ('r', 'l'):
        A = rig[key]; sx = A['sx']
        W['flex'] = max(W['flex'], A['flex']); W['flex_min'] = min(W['flex_min'], A['flex'])
        if not (-0.01 <= A['flex'] <= 145.01): fails.append((name, key, 'elbow', round(A['flex'], 1)))
        W['ab_max'] = max(W['ab_max'], A['ab']); W['ab_min'] = min(W['ab_min'], A['ab'])
        if not (0 <= A['ab'] <= 40): fails.append((name, key, 'upper arm out from the body', round(A['ab'], 1)))
        du = math.hypot(A['el'][0] - A['sh'][0], A['el'][1] - A['sh'][1]); df = math.hypot(A['wr'][0] - A['el'][0], A['wr'][1] - A['el'][1])
        for d_, L, p in ((du, CA.UPPER, A['pu']), (df, CA.FORE, A['pf'])):
            er = abs(d_ / (L * math.cos(math.radians(p))) - 1) * 100; W['bone'] = max(W['bone'], er)
            if er > 2: fails.append((name, key, 'bone length %', round(er, 2)))
        W['pu'] = (min(W['pu'][0], A['pu']), max(W['pu'][1], A['pu'])); W['pf'] = (min(W['pf'][0], A['pf']), max(W['pf'][1], A['pf']))
        if not (-0.01 <= A['pu'] <= 20): fails.append((name, key, 'upper arm pitch', round(A['pu'], 1)))
        if not (-0.01 <= A['pf'] <= 55): fails.append((name, key, 'forearm pitch', round(A['pf'], 1)))
        W['dev_thumb'] = max(W['dev_thumb'], -A['dev']); W['dev_little'] = max(W['dev_little'], A['dev'])
        if A['dev'] < -20.01 or A['dev'] > 35.01: fails.append((name, key, 'wrist sideways', round(A['dev'], 1)))
        W['ext'] = max(W['ext'], A['ext'])
        if A['ext'] > 70.01: fails.append((name, key, 'wrist bent back', round(A['ext'], 1)))
        cur, spr = CA._hand_curls(ps, key, A)
        W['curl'] = (min(W['curl'][0], min(cur)), max(W['curl'][1], max(cur)))
        if min(cur) < 0 or max(cur) > 1: fails.append((name, key, 'finger curl', cur))
        m = sx * A['el'][0]; W['mid'] = min(W['mid'], m)                 # the elbow stays on its own side of the body
        if m < 60: fails.append((name, key, 'elbow toward the midline', round(m)))
        if (key == 'r' and ps.hold == 0) or (key == 'l' and ps.rest_l == 1):
            rest_wr.setdefault(key, []).append(A['wr'])
    if ps.hold > 0.6 and ps.chain:
        A = rig['r']; cur, spr = CA._hand_curls(ps, 'r', A); pp = CA.pinch_point(ps)
        want = CA.hand_pt(A['wr'], A['ang'], CA.R_SIDE, CA.HS, CA.pinch_uv(cur, spr))
        d_ = math.hypot(pp[0] - want[0], pp[1] - want[1]) * 1.12; W['pinch'] = max(W['pinch'], d_)
        if d_ > 1.0: fails.append((name, 'chain off the pinch px', round(d_, 2)))
    if name.startswith('hold') and name[4:5].isdigit():                    # the lift in 21 steps: how far the wrist travels per step (no jumps)
        wr = rig['r']['wr']
        if prev is not None: W['step'] = max(W['step'], math.hypot(wr[0] - prev[0], wr[1] - prev[1]))
        prev = wr
for key, pts in rest_wr.items():
    dx = max(p[0] for p in pts) - min(p[0] for p in pts); dy = max(p[1] for p in pts) - min(p[1] for p in pts)
    W['rest'] = max(W['rest'], math.hypot(dx, dy) * 1.12)
    if math.hypot(dx, dy) * 1.12 > 1.0: fails.append((key, 'resting wrist drifts px', round(math.hypot(dx, dy) * 1.12, 2)))
for ang in (60, 75, 90, 105, 120):                                        # the inserts: the pinch on its target
    for s in (2.4, 3.0, 3.6):
        tip = (600.0, 700.0); w = CA.pinch_wrist(tip, math.radians(ang), CA.R_SIDE, s)
        p = CA.hand_pt(w, math.radians(ang), CA.R_SIDE, s, CA.pinch_uv()); d_ = math.hypot(p[0] - tip[0], p[1] - tip[1]); W['ins'] = max(W['ins'], d_)
        if d_ > 1.0: fails.append(('insert pinch off target px', ang, s, round(d_, 2)))
for cu in (CA.PINCH, CA.CYL_GRIP, CA._cyl_curls(40 / 3.0)[0], (0.3, 0.3, 0.62, 0.68, 0.72)):
    if min(cu) < 0 or max(cu) > 1: fails.append(('insert finger curl', cu))
# the pinch itself: the thumb's pad must reach the side of the index finger (hand units)
t2 = CA.thumb_tip(CA.PINCH[0]); edge = CA.BH.FINGERS[0][0] + CA.BH.FINGERS[0][3] * 0.5; gap = (t2[1] - 6.25) - edge
if gap > 0.5: fails.append(('thumb does not reach the index finger, hand units', round(gap, 2)))
print('gate 3:', n, 'poses of Nia checked,', len(fails), 'failed')
print('worst values: elbow flexion %.1f to %.1f (limit 0 to 145) | upper arm out from the body %.1f to %.1f (limit 0 to 40) | wrist %.1f toward the thumb (limit 20), %.1f toward the little finger (limit 35), %.1f bent back (limit 70)'
      % (W['flex_min'], W['flex'], W['ab_min'], W['ab_max'], W['dev_thumb'], W['dev_little'], W['ext']))
print('drawn bone length against rest times cos(pitch): %.3f%% off (limit 2) | upper arm pitch %.1f to %.1f (limit 0 to 20) | forearm pitch %.1f to %.1f (limit 0 to 55) | finger curls %.2f to %.2f (limit 0 to 1)'
      % (W['bone'], W['pu'][0], W['pu'][1], W['pf'][0], W['pf'][1], W['curl'][0], W['curl'][1]))
print('head turn %.0f deg (limit 12), tilt %.0f (limit 40) | elbow to midline at least %.0f units (must be > 60) | resting wrist drift with breath %.2f px (limit 1) | chain off the pinch %.2f px (limit 1) | insert pinch off target %.2f px (limit 1)'
      % (W['yaw'], W['tilt'], W['mid'], W['rest'], W['pinch'], W['ins']))
print('thumb pad to index finger gap %.2f hand units (must be <= 0.5: they touch) | largest wrist travel per twentieth of the lift %.1f units' % (gap, W['step']))
for f in fails[:40]: print('  FAIL', f)
