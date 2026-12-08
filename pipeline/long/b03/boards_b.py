"""Teaching boards, part B of yt-apbio-03-carbohydrates: t1, t2, t3 (store), c1, c2, c3, c4 (build), rc (recap).
The one navy board, never zooms. Everything comes on with its word. Every sugar, chain, water molecule and enzyme
comes from sugar.py; the objects (foods, organs, animals, plant cell) from objects_b.py."""
import math
import numpy as np
import skia
import kit as K
import fin as WD
import sugar as S
import objects_b as O
from kit import P, SP, C, sm, W, H, text, chip, arrow, AMBER, GREEN, CREAM, INK2, NAVY
from base import Bt, cue, fin, ua, board, check, cross, title, ww, cues, tx, hw, pulse, tag

WHITE = (255, 255, 255)
SHADOW = (6, 8, 22)
ACC = (140, 200, 110)                       # AP Bio green
ALPHA, BETA, WATER, BRIDGE, ENZ, GLU = S.ALPHA, S.BETA, S.WATER, S.BRIDGE, S.ENZ, S.GLU


def lerp(a, b, u):
    return a + (b - a) * u


def lp(p, q, u):
    return (p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)


def clamp(u, a=0.0, b=1.0):
    return max(a, min(b, u))


def hwid(s, size):
    return K.width(s, size, 'hand')


def hwc(c, s, x, y, size, col, t, t0, d=0.7, a=1.0):
    hw(c, s, x, y, size, col, t, t0, d, 'center', a)


def hwr(c, s, x, y, size, col, t, t0, d=0.7, a=1.0):
    hw(c, s, x - hwid(s, size), y, size, col, t, t0, d, 'left', a)


def layer(c, a):
    if a < 0.99:
        c.saveLayerAlpha(None, int(255 * max(0.0, a))); return True
    return False


def ringmark(c, x, y, r, col, a=1.0, w=4):
    if a > 0.01: c.drawCircle(x, y, r, SP(col, w, 255 * a))


def wipe_circle(c, x, y, r):
    c.clipPath(skia.Path().addCircle(x, y, max(0.1, r)), doAntiAlias=True)


def dashed(c, p0, p1, col, w=3, a=1.0, on=10, off=9):
    if a <= 0.01: return
    pt = SP(col, w, 255 * a); pt.setPathEffect(skia.DashPathEffect.Make([on, off], 0))
    c.drawLine(*p0, *p1, pt)


def hwnum(c, pre, num, x, y, size, col, t, t0, d=0.8, a=1.0):
    """a centred handwritten line that ends in a number set in the bold sans face (a handwritten 5 reads as S)"""
    ns = size * 0.84
    w0 = hwid(pre + ' ', size); w1 = K.width(num, ns, 'xb')
    x0 = x - (w0 + w1) / 2
    hw(c, pre, x0, y, size, col, t, t0, d, 'left', a)
    tx(c, num, x0 + w0, y, ns, col, t, t0 + d * 0.85, 'xb', 'left', 0.3, a)


def hwnl(c, pre, num, x, y, size, col, t, t0, d=0.8, a=1.0):
    """hwnum, but x is the left edge; returns the width"""
    w = hwid(pre + ' ', size) + K.width(num, size * 0.84, 'xb')
    hwnum(c, pre, num, x + w / 2, y, size, col, t, t0, d, a)
    return w


def leader(c, p0, p1, col, a=1.0, w=3, dot=5):
    """a short straight leader from a label (p0) to the thing it names (p1, with a dot)"""
    if a <= 0.01: return
    c.drawLine(*p0, *p1, SP(col, w, 230 * a)); c.drawCircle(p1[0], p1[1], dot, P(col, 255 * a))


# ---------------------------------------------------------------------------------------------- the open spiral
def _roll_helix(n, u, q=0.925, win=5.0):
    """like sugar._helix, but the chain rolls up from its far end: each ring takes its full 60 degree turn (and its
    depth) in order, far end first, while the near part is still a straight row. So the in between is always a straight
    run feeding a coil at its final size, never one big closed loop of small rings. u 1 is exactly sugar._helix(n, 1)."""
    out = []; cen = np.array((0.0, 0.0)); sc = 1.0; phi = 0.0
    for k in range(n):
        ek = sm(clamp((u * (n - 1 + win) - (n - 1 - k)) / win))
        if k:
            d0 = np.array((math.cos(math.radians(phi)), math.sin(math.radians(phi))))
            phi2 = phi + 60.0 * ek; sc2 = sc * (1.0 - (1.0 - q) * ek)
            d1 = np.array((math.cos(math.radians(phi2)), math.sin(math.radians(phi2))))
            cen = cen + d0 * S.PITCH_A / 2 * sc + d1 * S.PITCH_A / 2 * sc2
            phi, sc = phi2, sc2
        out.append([cen[0], cen[1], phi, 0.0, sc])
    xs = [o[0] for o in out]; ys = [o[1] for o in out]
    mx = (min(xs) + max(xs)) / 2; my = (min(ys) + max(ys)) / 2
    return [(o[0] - mx, o[1] - my, o[2], o[3], o[4]) for o in out]


def _spring_pose(n, u, q=0.925, drift=(900.0, -520.0)):
    """an alpha chain as an OPEN spiral: sugar.py's own helix (six rings a turn, seen down its axis) but with real
    depth, so every turn is clearly smaller than the one before, and seen a little from the side, so the far turns
    slide up and to the right. The near end is the big bright ring, the far end the small hazy one. u 0 = flat row.
    Returns [(x, y, rot, z, sc)] in ring units (z 0 near .. 1 far)."""
    e = sm(u)
    out = []
    for (x, y, rot, z, sc) in _roll_helix(n, u, q=q):
        d = (1.0 - sc)
        out.append((x + drift[0] * d * e, y + drift[1] * d * e, rot, d, sc))
    return out


def spiral(c, cx, cy, s, n, u=1.0, grow=None, col=GLU, bond=ALPHA, a=1.0, lit_bond=None, arm=True, ends=0.0, fit=None):
    """draws the open spiral centred (by its visible rings) on (cx, cy); returns ring poses and bridge points.
    ends 0..1 marks the near and the far end with a small soft ring"""
    if a <= 0.01: return dict(rings=[], bonds=[])
    grow = n if grow is None else grow
    Hh = _spring_pose(n, u)
    ga = [sm(grow - k) for k in range(n)]
    ws = sum(ga) or 1.0
    vis = [k for k in range(n) if ga[k] > 0.02] or [0]
    wx = [min(1.0, ga[k]) for k in range(n)]
    mx = sum(Hh[k][0] * wx[k] for k in range(n)) / ws; my = sum(Hh[k][1] * wx[k] for k in range(n)) / ws
    if fit:                                                              # never larger than the box (w, h) while it curls
        xs_ = [Hh[k][0] for k in vis]; ys_ = [Hh[k][1] for k in vis]
        bw = (max(xs_) - min(xs_) + 240) * s; bh = (max(ys_) - min(ys_) + 200) * s
        s = s * min(1.0, fit[0] / bw, fit[1] / bh)
        hb = 1.0 - 0.5 * sm(clamp((u - 0.75) / 0.25))                # box centre while it rolls up (so it stays inside its box), the old half and half at the end
        mx = (max(xs_) + min(xs_)) / 2 * hb + mx * (1 - hb); my = (max(ys_) + min(ys_)) / 2 * hb + my * (1 - hb)
    pose = [dict(x=cx + (h[0] - mx) * s, y=cy + (h[1] - my) * s, rot=h[2], z=h[3], sc=s * h[4] * lerp(0.82, 1.0, ga[k]), a=ga[k]) for k, h in enumerate(Hh)]
    br = {}
    for k in range(n - 1):
        p, q = pose[k], pose[k + 1]
        p0 = S.tanchor('C1', p['x'], p['y'], p['sc'], rot=p['rot']); p1 = S.tanchor('C4', q['x'], q['y'], q['sc'], rot=q['rot'])
        ra = math.radians((p['rot'] + q['rot']) / 2); dep = S.VDEPTH * (p['sc'] + q['sc']) / 2 * (1 - 0.4 * sm(u))
        pm = ((p0[0] + p1[0]) / 2 - math.sin(ra) * dep, (p0[1] + p1[1]) / 2 + math.cos(ra) * dep)
        br[k] = (p0, pm, p1, (p['sc'] + q['sc']) / 2, min(p['a'], q['a']), max(p['z'], q['z']))
    lay = layer(c, a)
    for k in range(n - 1, -1, -1):                                       # far rings first
        p = pose[k]
        dim = min(0.72, 1.0 * p['z'])
        if k in br:
            p0, pm, p1, bs, ba, bz = br[k]
            S._bridge(c, p0, pm, p1, bs, S.mixc(bond, (30, 40, 86), 0.55 * min(0.72, bz)), True, S._litb(lit_bond, k), ba)
        S.token(c, p['x'], p['y'], p['sc'], 'glucose', rot=p['rot'], col=col, a=p['a'], arm=arm, dim=dim, shadow=False)
    if ends > 0.01 and len(vis) > 1:
        for k in (vis[0], vis[-1]):
            p = pose[k]
            c.drawCircle(p['x'], p['y'], 150 * p['sc'], SP(CREAM, 3, 150 * ends))
    if lay: c.restore()
    return dict(rings=pose, bonds=[br[k][1] for k in range(n - 1)])


# ---------------------------------------------------------------------------------------------- the microfibril
_FIB = {}


def fibril(c, x, y, L, r, a=1.0, t=0.0, col=BETA):
    """the cached microfibril picture (see _fibril), centre (x, y)"""
    if a <= 0.01: return
    key = (round(L), round(r), col)
    if key not in _FIB:
        rec = skia.PictureRecorder(); _fibril(rec.beginRecording(skia.Rect(-L, -3 * r, L, 3 * r)), 0.0, 0.0, L, r, 1.0, 0.0, col)
        _FIB[key] = rec.finishRecordingAsPicture()
    c.save(); c.translate(x, y)
    if a < 0.99: c.saveLayerAlpha(skia.Rect(-L, -3 * r, L, 3 * r), int(255 * a))
    c.drawPicture(_FIB[key])
    if a < 0.99: c.restore()
    c.restore()


def _fibril(c, x, y, L, r, a=1.0, t=0.0, col=BETA):
    """a microfibril drawn as what it is: long straight strands lying side by side, cut clean at the right so the
    end of every strand shows, loose and uneven at the left. Centre (x, y), length L, half height r."""
    if a <= 0.01: return
    lay = layer(c, a)
    x0, x1 = x - L / 2, x + L / 2
    dark = S.mixc(col, (16, 30, 60), 0.5); mid = S.mixc(col, (16, 30, 60), 0.22); lite = S.mixc(col, WHITE, 0.3)
    c.drawOval(skia.Rect(x0 + 20, y + r * 0.95, x1 - 10, y + r * 1.5), P(SHADOW, 90, MaskFilter=K.blur(14)))
    ns = 6; sh = 2 * r / ns
    ex = r * 0.42                                              # half width of the cut face
    for j in range(ns):                                        # the strands, back row first is not needed: flat stack
        yy = y - r + sh * (j + 0.5)
        xa = x0 + (0, 34, 10, 46, 18, 30)[j] + 3 * math.sin(t * 0.9 + j)
        xe = x1 - ex * (1 - math.sqrt(max(0.0, 1 - ((yy - y) / r) ** 2))) * 0.0
        body = skia.RRect.MakeRectXY(skia.Rect(xa, yy - sh * 0.46, xe, yy + sh * 0.46), sh * 0.46, sh * 0.46)
        c.drawRRect(body, P(mid if j % 2 else col))
        c.save(); c.clipRRect(body, True)
        c.drawRect(skia.Rect(xa, yy + sh * 0.08, xe, yy + sh * 0.5), P(dark, 120))
        c.drawRect(skia.Rect(xa, yy - sh * 0.36, xe, yy - sh * 0.2), P(WHITE, 60))
        # the sugar units along each strand: a faint joint every unit, every second strand shifted by half a unit
        q = xa + 26 + (22 if j % 2 else 0)
        while q < xe - 10:
            c.drawLine(q, yy - sh * 0.5, q, yy + sh * 0.5, SP(dark, 3, 150)); q += 44
        c.restore()
    # the cut end: an oval face with the round end of every strand
    face = skia.Rect(x1 - ex, y - r * 1.04, x1 + ex, y + r * 1.04)
    c.drawOval(face, P(dark))
    c.drawOval(face, SP(lite, 3, 200))
    rd = r * 0.21
    for (dx, dy) in ((0, 0), (0, -0.66), (0, 0.66), (-0.5, -0.33), (0.5, -0.33), (-0.5, 0.33), (0.5, 0.33)):
        px, py = x1 + dx * ex * 0.95, y + dy * r
        c.drawOval(skia.Rect(px - rd * 0.5, py - rd, px + rd * 0.5, py + rd), P(lite))
        c.drawOval(skia.Rect(px - rd * 0.2, py - rd * 0.45, px + rd * 0.2, py + rd * 0.45), P(dark, 170))
    if lay: c.restore()


# ====================================================================================================== t1
_T1 = {}


def _t1_setup():
    if _T1: return _T1
    rs = np.random.default_rng(8)
    # 18 loose places in a cell (unit disc, radius 1) and 18 places in three chains of six
    loose = []
    while len(loose) < 18:
        x, y = rs.uniform(-0.8, 0.8, 2)
        if x * x + y * y < 0.62 and all((x - q[0]) ** 2 + (y - q[1]) ** 2 > 0.068 for q in loose):
            loose.append((x, y, rs.uniform(-40, 40)))
    rows = ((-0.50, -7.0), (0.0, 5.0), (0.50, -4.0))
    packed = []
    for j, (ry, rot) in enumerate(rows):
        for i in range(6):
            d = (i - 2.5) * 0.262
            r = math.radians(rot)
            packed.append((d * math.cos(r), ry + d * math.sin(r), rot))
    # pair every loose ring with a chain place (rows take the loose rings nearest in height, left to right)
    order = sorted(range(18), key=lambda i: loose[i][1])
    lo2 = []
    for j in range(3):
        grp = sorted(order[j * 6:(j + 1) * 6], key=lambda i: loose[i][0])
        lo2 += [loose[i] for i in grp]
    _T1.update(loose=lo2, packed=packed, ph=rs.uniform(0, 6.28, 40))
    return _T1


def _cell(c, x, y, r, t, strain=0.0, a=1.0, seed=0):
    """a simple cell: a soft body with a membrane; strain 0..1 = swollen (thin, tight membrane)"""
    if a <= 0.01: return
    pts = []
    for i in range(40):
        th = i / 40 * 2 * math.pi
        wob = 1 + (0.022 * (1 - strain)) * math.sin(3 * th + t * 0.9 + seed) + 0.012 * math.sin(5 * th - t * 0.7 + seed)
        pts.append((x + r * wob * math.cos(th), y + r * wob * math.sin(th)))
    path = O.smooth(pts)
    lay = layer(c, a)
    c.save(); c.translate(8, 12); c.drawPath(path, P(SHADOW, 110, MaskFilter=K.blur(10))); c.restore()
    c.drawPath(path, P((66, 62, 120)))
    c.save(); c.clipPath(path, doAntiAlias=True)
    c.drawOval(skia.Rect(x - r * 1.3, y - r * 0.1, x + r * 1.5, y + r * 1.6), P((54, 50, 106)))
    c.restore()
    c.drawPath(path, SP((236, 176, 150), lerp(9, 5, strain)))
    if lay: c.restore()


def _vbridge(c, pa, pb, s, a=1.0, lit=0.0):
    """the V bridge of an alpha bond between ring pose pa and the next ring pb (x, y, rot)"""
    p0 = S.tanchor('C1', pa[0], pa[1], s, rot=pa[2]); p1 = S.tanchor('C4', pb[0], pb[1], s, rot=pb[2])
    ra = math.radians((pa[2] + pb[2]) / 2)
    pm = ((p0[0] + p1[0]) / 2 - math.sin(ra) * S.VDEPTH * s, (p0[1] + p1[1]) / 2 + math.cos(ra) * S.VDEPTH * s)
    S._bridge(c, p0, pm, p1, s, ALPHA, True, lit, a)


def t1(c, t):
    k = 't1'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    tp = ww(k, 'polysaccharide')
    title(c, 'polysaccharide = many sugars', t, t0)
    # ---- the chain grows ring by ring, one bond at a time
    N, s, cy = 16, 0.3, 300
    g = 3 + (N - 3) * clamp((t - t0 - 0.1) / (tp + 0.6 - t0))
    j = int(g)
    lit = None
    if g < N: lit = (j - 1, 1.0 - 0.6 * (g - j))
    else:
        w = (t * 1.6) % (N + 6)                                           # afterwards a soft light walks along the bonds
        if w < N - 1: lit = (int(w), 0.45 * math.sin(math.pi * (w % 1)))
    S.chain_alpha(c, W / 2, cy + 3 * math.sin(t * 1.2), s, N, grow=g, lit_bond=lit)
    th = ww(k, 'hundreds')
    for i in range(3):
        a = ua(t, th + 0.12 * i, 0.3) * (0.9 - 0.25 * i)
        for sg in (-1, 1):
            c.drawCircle(W / 2 + sg * (770 + i * 26), cy, 7 - i, P(GLU, 255 * a))
    hwc(c, 'hundreds to thousands', W / 2, 425, 56, CREAM, t, th, 0.9)
    # ---- two cells with the SAME 18 glucose units: loose, or packed into three chains
    D = _t1_setup()
    ac = ua(t, c2 - 0.1, 0.5) * (1 - ua(t, c3 - 0.35, 0.45))
    if ac > 0.01:
        td = ww(k, 'draws'); tl = ww(k, 'chain', 0, c2) - 0.2; tpk = ww(k, 'packs')
        CL, CR, R0 = (540, 705), (1380, 705), 176
        link = [sm((t - tl - 0.07 * i) / 1.1) for i in range(18)]
        swl = sm((t - td) / 7.5)
        swr = sm((t - td) / 2.5) * (1 - sm((t - tl - 0.6) / 2.2)) * 0.3
        lay = layer(c, ac)
        for side, (cx, cyy), sw in ((0, CL, swl), (1, CR, swr)):
            R = R0 * (1 + 0.21 * sw)
            # water outside moving in while there are loose molecules to draw it
            flow = ua(t, td - 0.2, 0.6) * (1.0 if side == 0 else 1 - sm((t - tl - 0.3) / 1.5))
            if flow > 0.01:
                for i in range(9):
                    ang = math.radians(20 + i * 40 + (12 if side else 0))
                    if abs(math.sin(ang) + 1) < 0.14: continue                # keep clear of the line above
                    f = ((t - td) * 0.2 + i * 0.37) % 1.0
                    rad = lerp(R0 + 122, R * 0.5, sm(f))
                    al = flow * sm(f / 0.15) * (1 - sm((f - 0.8) / 0.2))
                    S.water(c, cx + rad * math.cos(ang), cyy + rad * math.sin(ang), 0.3, rot=math.degrees(ang) + 90 + 30 * math.sin(t + i), a=al)
            _cell(c, cx, cyy, R, t, sw, 1.0, side * 3)
            if flow > 0.01 and side == 0:
                for i in range(4):
                    ang = math.radians(45 + i * 90)
                    bob = 8 * math.sin(t * 2.2 + i)
                    p0 = (cx + (R + 86 + bob) * math.cos(ang), cyy + (R + 86 + bob) * math.sin(ang))
                    p1 = (cx + (R + 26 + bob) * math.cos(ang), cyy + (R + 26 + bob) * math.sin(ang))
                    arrow(c, p0, p1, WATER, 7, ua(t, td + 0.1 * i, 0.4), flow, head=20)
            # the water that has come in
            nw = (14 * swl) if side == 0 else 3 * sm((t - td) / 2.5)
            for i in range(int(math.ceil(nw))):
                ang = i * 2.4 + 1.0; rad = R * (0.25 + 0.62 * ((i * 0.618) % 1.0))
                jx, jy = 5 * math.sin(t * 1.7 + i), 5 * math.cos(t * 1.3 + i * 2)
                S.water(c, cx + rad * math.cos(ang) + jx, cyy + rad * math.sin(ang) + jy, 0.26, rot=40 * i + 20 * math.sin(t + i), a=sm(nw - i) * 0.95)
            # the 18 glucose units
            ts = 0.145
            pose = []
            for i in range(18):
                lx, ly, lr = D['loose'][i]; px, py, pr = D['packed'][i]
                jx = 6 * math.sin(t * 1.5 + D['ph'][i]); jy = 6 * math.cos(t * 1.2 + D['ph'][i + 18])
                u = link[i] if side == 1 else 0.0
                x = cx + lerp(lx * R + jx, px * R0 * 0.98, u); y = cyy + lerp(ly * R + jy, py * R0 * 0.98 + 2 * math.sin(t * 1.1 + i // 6), u)
                pose.append((x, y, lerp(lr + 8 * math.sin(t + i), pr, u)))
            if side == 1:
                for i in range(18):
                    if i % 6 < 5:
                        _vbridge(c, pose[i], pose[i + 1], ts, sm((min(link[i], link[i + 1]) - 0.85) / 0.15), pulse(t, tl + 0.07 * i + 1.0, 0.7))
            for (x, y, r) in pose:
                S.token(c, x, y, ts, rot=r, shadow=False)
        if lay: c.restore()
        hwc(c, 'draws water in', CL[0], 992, 52, WATER, t, td, 0.7, ac)
        hwc(c, 'one chain = one molecule', CR[0], 992, 52, CREAM, t, ww(k, 'counts'), 0.9, ac)
        ck = ua(t, tpk, 0.4)
        check(c, CR[0] + 215, CR[1] - 120, 0.9, ck * ac)
    # ---- the two jobs
    a3 = ua(t, c3 + 0.1, 0.5)
    if a3 > 0.01:
        tst = ww(k, 'store'); tb = ww(k, 'build'); tf = ww(k, 'storage')
        f1 = ua(t, tf, 0.5)
        xa, xb, yy = 500, 1420, 655
        hwc(c, 'two big jobs', W / 2, yy + 20, 64, CREAM, t, ww(k, 'two') - 0.2, 0.6, 1 - 0.5 * f1)
        i1 = ua(t, c3 + 0.3, 0.6); i2 = ua(t, c3 + 0.8, 0.6)
        if f1 > 0.01: WD.glow(c, xa, yy + 40, 380, ALPHA, 0.22 * f1)
        c.save(); c.translate(xa, yy); c.rotate(3 * math.sin(t * 0.6)); c.translate(-xa, -yy)
        spiral(c, xa, yy, 0.5, 14, 1.0, col=ALPHA, a=i1)
        c.restore()
        S.bundle(c, xb, yy, 0.33, rows=3, n=5, gap=0.12 + 0.05 * math.sin(t * 0.9), a=i2 * (1 - 0.5 * f1))
        for (s_, x, col, tw, dim) in (('store energy', xa, ALPHA, tst, 0.0), ('build structure', xb, BETA, tb, 0.55 * f1)):
            w = K.width(s_, 68, 'xb') + 44
            sc = (0.9 + 0.1 * ua(t, tw, 0.35)) * (1 + (0.07 * f1 if x == xa else 0))
            chip(c, s_, x - w / 2, yy + 225, col, 68, ua(t, tw, 0.35) * (1 - dim), sc)

# ====================================================================================================== t2
def _alpha_centered(c, cx, cy, s, n, u, grow, **kw):
    """an unbranched alpha chain whose VISIBLE rings stay centred on (cx, cy) while it grows and curls"""
    r = S.chain_alpha(c, 0, 0, s, n, u=u, grow=grow, draw=False)
    wsum = sum(p['a'] for p in r['rings']) or 1.0
    mx = sum(p['x'] * p['a'] for p in r['rings']) / wsum; my = sum(p['y'] * p['a'] for p in r['rings']) / wsum
    return S.chain_alpha(c, cx - mx, cy - my, s, n, u=u, grow=grow, **kw)


def t2(c, t):
    k = 't2'; t0, c1, c2, c3, c4 = cues(k, 4)
    board(c, t)
    title(c, 'Starch: how plants store glucose', t, t0)
    # ---- the foods (the potato is there from the start and joins the row at the end)
    tpo = ww(k, 'Potatoes'); u4 = ua(t, tpo - 0.5, 0.9)
    RY = 925
    px, py, ps = lerp(300, 330, u4), lerp(465, RY, u4), lerp(1.75, 1.0, u4)
    O.draw(c, 'potato', px, py + 3 * math.sin(t * 0.8) * (1 - u4), ps, ua(t, t0 + 0.1, 0.5))
    for nm, x, w, sc in (('rice', 650, 'rice', 1.05), ('wheat', 960, 'wheat', 1.0), ('corn', 1270, 'corn', 1.02), ('cracker', 1590, 'crackers', 1.1)):
        tw = ww(k, w) - 0.1; u = ua(t, tw, 0.4)
        O.draw(c, nm, x, RY + 14 * (1 - u), sc * (0.9 + 0.1 * u) * (1 + 0.05 * pulse(t, tw + 0.3, 0.5)), u)
    al = 1 - ua(t, tpo - 0.6, 0.4)
    hwc(c, 'starch', 300, 745, 84, ALPHA, t, ww(k, 'starch'), 0.6, al)
    hwc(c, 'alpha glucose', 300, 826, 58, ALPHA, t, ww(k, 'alpha'), 0.8, al)
    # ---- one alpha glucose, large: the hydroxyl on carbon 1 points down
    tcb = ww(k, 'Carbon') - 0.3; tr0 = ww(k, 'glucose') - 0.2; tdn = ww(k, 'down'); tso = ww(k, 'bond') - 0.4
    RX, RYY, RS = 1130, 520, 1.3
    ar = ua(t, tr0, 0.6) * (1 - ua(t, tso, 0.5))
    if ar > 0.01:
        st = 0.55 + 0.45 * math.sin(t * 3.0) ** 2
        S.ring(c, RX, RYY + 3 * math.sin(t * 1.1), RS, 'alpha', numbers=True, lit={'OH1': (ALPHA, st * ua(t, tcb + 0.5, 0.4)), 'C1': (ALPHA, 0.8 * ua(t, tcb, 0.4))}, a=ar)
        o1 = S.anchor('alpha', 'OH1', RX, RYY, RS); c1p = S.anchor('alpha', 'C1', RX, RYY, RS)
        arrow(c, (o1[0] + 100, c1p[1] + 10), (o1[0] + 100, o1[1] + 44), ALPHA, 9, ua(t, tdn - 0.15, 0.4), ar, head=26)
        hwnl(c, 'carbon', '1', c1p[0] + 150, c1p[1] - 30, 60, CREAM, t, tcb + 0.3, 0.5, ar)
        leader(c, (c1p[0] + 140, c1p[1] - 44), (c1p[0] + 22, c1p[1] - 6), CREAM, ua(t, tcb + 0.5, 0.3) * ar)
    # ---- the chain: bonds at an angle, each ring tilted, curling into an OPEN spiral, then two forms side by side
    tti = ww(k, 'each') - 0.2; tcu = ww(k, 'curled') - 0.6; tsp = ww(k, 'spiral') + 0.5
    if t > tso - 0.1:
        n = 17
        g = 1 + 3 * clamp((t - tso) / (tti - tso)) + (n - 4) * clamp((t - tti) / (tcu - tti + 0.6))
        u = 0.42 * sm((t - tti) / (tcu - tti)) + 0.58 * sm((t - tcu) / (tsp - tcu))
        s = lerp(0.62, 0.5, sm((t - tti + 0.3) / (tcu - tti))) + 0.28 * sm((t - tcu - 0.5) / (tsp - tcu - 0.5))
        m2 = ua(t, c2 - 0.2, 0.9)
        s *= lerp(1.0, 0.87, m2)
        cx, cy = lerp(1130, 790, m2), lerp(520, 455, m2)
        j = int(g); lit = (j - 1, 1.0 - 0.5 * (g - j)) if g < n else None
        turn = 3 * math.sin(t * 0.55) * sm(u * 2 - 1)
        c.save(); c.translate(cx, cy); c.rotate(turn); c.translate(-cx, -cy)
        r = spiral(c, cx, cy, s, n, u, g, lit_bond=lit, a=ua(t, tso - 0.1, 0.5), fit=(lerp(1300, 600, m2), lerp(640, 480, m2)))
        c.restore()
        # the angle of the bond, marked on the first bridge while the chain is still flat
        am = ua(t, ww(k, 'angle') - 0.5, 0.4) * (1 - ua(t, tti + 0.4, 0.5))
        if am > 0.01 and r['bonds']:
            bx, by = r['bonds'][0]
            ringmark(c, bx, by - 8, 62 + 5 * math.sin(t * 4), ALPHA, am, 6)
            hwc(c, 'at an angle', bx + 40, by + 150, 62, ALPHA, t, ww(k, 'angle') - 0.4, 0.6, am)
    hwc(c, 'amylose', 790, 742, 66, CREAM, t, ww(k, 'amylose'), 0.6)
    hwc(c, 'unbranched', 790, 800, 48, INK2, t, ww(k, 'unbranched'), 0.6)
    # ---- amylopectin: the same chain with a side branch now and then
    tbr = ww(k, 'branch')
    a3 = ua(t, c3 - 0.1, 0.4)
    if a3 > 0.01:
        rx, ry, s3 = 1850, 600, 0.25
        c.save(); c.translate(rx, ry); c.rotate(1.0 * math.sin(t * 0.7)); c.translate(-rx, -ry)
        c.save(); wipe_circle(c, rx, ry, 900 * ua(t, c3, 1.6))
        r = S.chain_alpha(c, rx, ry, s3, 0, branches='amylopectin')
        c.restore()
        for p in r['rings']:
            if p['chain'] > 0 and p['i'] == 0:
                pu = pulse(t, tbr - 0.1, 1.0) + 0.6 * pulse(t, tbr + 1.2, 1.0)
                ringmark(c, p['x'], p['y'], 42 + 16 * pu, ALPHA, pu, 6)
        c.restore()
    hwc(c, 'amylopectin', 1500, 742, 66, CREAM, t, ww(k, 'amylopectin'), 0.7)
    hwnum(c, 'a branch about every', '25', 1500, 800, 48, INK2, t, tbr - 0.1, 0.9)

# ====================================================================================================== t3
_T3 = {}
BUSH_S = 0.25


def _bush_info(root):
    """for every ring of the glycogen bush: the round in which the enzymes take it (0, 1, 2) or None"""
    key = root
    if key in _T3: return _T3[key]
    base = S.chain_alpha(None, root[0], root[1], BUSH_S, 4, branches='glycogen', draw=False)
    rnd = [None] * len(base['rings'])
    for F in (2, 1, 0):
        r = S.chain_alpha(None, root[0], root[1], BUSH_S, 4, branches='glycogen', trim=F + 0.9999, draw=False)
        for i, p in enumerate(r['rings']):
            if p['a'] < 0.01: rnd[i] = F
    ends = [S.chain_alpha(None, root[0], root[1], BUSH_S, 4, branches='glycogen', trim=F, draw=False)['ends'] for F in range(5)]
    _T3[key] = dict(base=base, rnd=rnd, ends=ends)
    return _T3[key]


def _mix_end(e0, e1, u):
    d = (e1[2] - e0[2] + 180) % 360 - 180
    return (lerp(e0[0], e1[0], u), lerp(e0[1], e1[1], u), e0[2] + d * u)


def _enz_at(c, e, s, t, i, arrive=1.0, a=1.0, bite=0.0):
    """a small enzyme sitting on a chain end (x, y, outward angle): it comes in along the chain's own line"""
    th = math.radians(e[2])
    off = 4 + 260 * (1 - sm(arrive)) + 2.5 * math.sin(t * 2.4 + i) - 5 * bite
    x, y = e[0] + off * math.cos(th), e[1] + off * math.sin(th)
    S.enzyme(c, x, y, s * 0.62, 'plain', rot=e[2] - 90 + 5 * math.sin(t * 1.7 + i * 2), a=a * sm(arrive * 1.5), seed=i % 3)


def t3(c, t):
    k = 't3'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'Glycogen: how animals store glucose', t, t0)
    ROOT = (1340, 770)
    I = _bush_info(ROOT)
    out3 = 1 - ua(t, c3 - 0.4, 0.5)
    # ---- liver and muscle with their glycogen granules
    tli = ww(k, 'liver'); tmu = ww(k, 'muscles')
    O.draw(c, 'liver', 330, 400 + 2 * math.sin(t * 0.9), 1.12, ua(t, t0 + 0.15, 0.5) * out3, granules=ua(t, tli + 0.1, 1.2))
    O.draw(c, 'muscle', 330, 690 + 2 * math.sin(t * 0.9 + 1), 1.2, ua(t, t0 + 0.6, 0.5) * out3, granules=ua(t, tmu + 0.1, 1.2))
    hwc(c, 'liver', 330, 560, 48, CREAM, t, tli, 0.4, out3)
    hwc(c, 'muscles', 330, 850, 48, CREAM, t, tmu, 0.5, out3)
    tg = ww(k, 'Glycogen', 0, t0 + 4) - 0.3
    # one granule, seen close: the bush
    za = ua(t, ww(k, 'liver') + 0.6, 0.6) * out3
    if za > 0.01:
        gx, gy = 392, 372
        ringmark(c, gx, gy, 15 + 2 * math.sin(t * 3), CREAM, za, 3)
        dashed(c, (gx + 12, gy - 10), (950, 425), INK2, 2.5, 0.55 * za); dashed(c, (gx + 10, gy + 12), (950, 850), INK2, 2.5, 0.55 * za)
    hwr(c, 'glycogen', 1880, 270, 80, ALPHA, t, ww(k, 'glycogen'), 0.7)
    hwr(c, 'alpha glucose', 1880, 338, 52, ALPHA, t, ww(k, 'alpha'), 0.7)
    # ---- the enzymes take rings off the ends: round 0 in cue 2, then on through cue 3
    tez = ww(k, 'enzymes') - 0.2; tad = ww(k, 'adds') - 0.4
    TB0 = c3 + 0.3; RATE = 1.0 / 2.5              # in cue 3 every end gives up one ring per 2.5 s

    def trim_at(tt):
        return max(0.0, (tt - TB0) * RATE)

    def t_of(F):
        return TB0 + F / RATE
    tr = min(trim_at(t), 3.0)
    sway = 0.8 * math.sin(t * 0.6)
    c.save(); c.translate(*ROOT); c.rotate(sway); c.translate(-ROOT[0], -ROOT[1])
    c.save(); wipe_circle(c, ROOT[0], ROOT[1], 700 * ua(t, ww(k, 'glycogen') - 0.2, 6.0))
    S.chain_alpha(c, ROOT[0], ROOT[1], BUSH_S, 4, branches='glycogen', trim=tr)
    c.restore()
    # every end lights as "every branch adds another end"
    for i, e in enumerate(I['ends'][min(4, int(tr))]):
        pu = pulse(t, ww(k, 'ends') - 0.2 + 0.03 * i, 0.9) + pulse(t, tad + 0.07 * i, 0.9) + pulse(t, ww(k, 'ends', 1) - 0.2 + 0.03 * i, 0.9)
        if pu > 0.01: ringmark(c, e[0], e[1], 22 + 10 * pu, ALPHA, min(1, pu), 4)
    # released rings
    slots = {}
    order = sorted([i for i, F in enumerate(I['rnd']) if F is not None], key=lambda i: (I['rnd'][i], I['base']['rings'][i]['x']))
    for n_, i in enumerate(order):
        slots[i] = (ROOT[0] - 374 + (n_ % 12) * 68, 905 + (n_ // 12) * 54)
    for i, F in enumerate(I['rnd']):
        if F is None: continue
        p = I['base']['rings'][i]
        q = sm(tr - F)
        if q <= 0.01: continue
        v = sm((t - t_of(F) - 0.9) / 1.3)
        if True:
            sx, sy = slots[i]
            S.token(c, lerp(p['x'], sx, v), lerp(p['y'], sy, v) - 60 * math.sin(math.pi * v), BUSH_S, rot=p['rot'] * (1 - v), a=q, shadow=False, arm=False)
    # the enzymes
    az = ua(t, tez, 0.3)
    if az > 0.01:
        F = min(3, int(tr)); fr = tr - F
        E0, E1 = I['ends'][F], I['ends'][F + 1]
        for i in range(len(E0)):
            e = _mix_end(E0[i], E1[i] if i < len(E1) else E0[i], sm(fr))
            _enz_at(c, e, BUSH_S, t, i, (t - tez - 0.05 * i) / 1.0, 1.0, math.sin(math.pi * fr))
    c.restore()
    hwnum(c, 'a branch about every', '10', ROOT[0], 950, 56, CREAM, t, ww(k, 'about'), 0.9, 1 - ua(t, TB0 - 0.8, 0.5))
    # "only at the ends" sits beside one enzyme, and one enzyme is named
    lo = ua(t, ww(k, 'only') + 0.5, 0.4) * (1 - ua(t, TB0 - 0.3, 0.4))
    eA = min(I['ends'][0], key=lambda e: (e[0] - 1120) ** 2 + (e[1] - 400) ** 2)
    eB = min(I['ends'][0], key=lambda e: (e[0] - 1020) ** 2 + (e[1] - 800) ** 2)
    def _to(p0, e):
        q = (e[0] + 26 * math.cos(math.radians(e[2])), e[1] + 26 * math.sin(math.radians(e[2])))      # the enzyme on that end
        d = math.hypot(q[0] - p0[0], q[1] - p0[1]) or 1.0
        return lp(p0, q, 1 - 30 / d)
    hw(c, 'only at the ends', 690, 310, 58, ENZ, t, ww(k, 'only'), 0.8, 'left')
    pA = (690 + hwid('only at the ends', 58) + 14, 300)
    leader(c, pA, _to(pA, eA), ENZ, lo, 3.5, 6)
    le = ua(t, tez + 0.9, 0.4) * (1 - ua(t, TB0 - 0.3, 0.4))
    hw(c, 'enzyme', 740, 925, 54, ENZ, t, tez + 0.7, 0.5, 'left', 1 - ua(t, TB0 - 0.3, 0.4))
    pB = (740 + hwid('enzyme', 54) + 12, 905)
    leader(c, pB, _to(pB, eB), ENZ, le, 3.5, 6)
    # ---- cue 3: one unbranched chain next to it, the same enzyme, its single end marked
    a3 = ua(t, c3, 0.6)
    if a3 > 0.01:
        LX, LY, LS = 480, 580, 0.27
        trl_ = min(max(0.0, (t - TB0) * RATE), 3.0)
        r0 = S.chain_alpha(None, LX, LY, LS, 8, draw=False)
        S.chain_alpha(c, LX, LY, LS, 8, trim=trl_, a=a3)
        for F in range(int(trl_) + 1):
            if F > 2: break
            p = r0['rings'][F]; q = sm(trl_ - F)
            if q <= 0.01: continue
            v = sm((t - (TB0 + F / RATE) - 0.9) / 1.3)
            S.token(c, lerp(p['x'], LX - 72 + F * 72, v), lerp(p['y'], 905, v) - 60 * math.sin(math.pi * v), LS, a=q * a3, shadow=False, arm=False)
        F = int(trl_); fr = trl_ - F
        e0 = (r0['rings'][F]['x'] - 120 * LS, LY, 180.0); e1 = (r0['rings'][F + 1]['x'] - 120 * LS, LY, 180.0)
        _enz_at(c, _mix_end(e0, e1, sm(fr)), LS, t, 40, (t - c3 - 0.3) / 0.9, a3, math.sin(math.pi * fr))
        ep = r0['rings'][min(F + 1, 7)] if fr > 0.5 else r0['rings'][F]     # no word here ("one end" is not spoken): a soft ring marks the single end being worked
        ringmark(c, ep['x'], ep['y'], 150 * LS + 8 * math.sin(t * 3), CREAM, 0.8 * a3 * ua(t, c3 + 0.9, 0.5), 5)
    hwr(c, 'more ends', 1890, 428, 64, CREAM, t, ww(k, 'More', 0, c3 - 0.5), 0.6)

# ====================================================================================================== c1
def _beta_row(c, x0, y, s, n, flips, grow=None, bond_lit=None, a=1.0):
    """a row of glucose tokens that becomes a beta chain: flips[i] 0..1 = how far ring i has turned over; a bridge
    appears once the pair it joins is ready. Returns the ring centres."""
    P_ = S.PITCH_B * s
    xs = [x0 + i * P_ for i in range(n)]
    ga = [1.0 if grow is None else sm(grow - i) for i in range(n)]
    for i in range(n - 1):
        ready = sm((max(flips[i], flips[i + 1]) - 0.8) / 0.2) * min(ga[i], ga[i + 1])
        S._bridge(c, (xs[i] + 120 * s, y), ((xs[i] + xs[i + 1]) / 2, y), (xs[i + 1] - 120 * s, y), s, BETA, True, (bond_lit or {}).get(i, 0.0), ready * a)
    for i in range(n):
        if ga[i] * a <= 0.01: continue
        f = flips[i]
        if 0.001 < f < 0.999:
            sy = abs(math.cos(math.pi * sm(f)))
            c.save(); c.translate(xs[i], y); c.scale(1.0, max(0.05, sy)); c.translate(-xs[i], -y)
        S.token(c, xs[i], y, s, flip=(f >= 0.5), a=ga[i] * a, shadow=False)
        if 0.001 < f < 0.999: c.restore()
    return xs


def c1(c, t):
    k = 'c1'; t0, c1_, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'Cellulose: the wall of every plant cell', t, t0)
    # ---- the plant cell and its wall
    CX, CY, CS = 400, 490, 1.7
    O.draw(c, 'cell', CX, CY, CS, ua(t, t0 + 0.1, 0.5))
    tw = ww(k, 'wall')
    wl = ua(t, tw - 0.2, 0.5)
    if wl > 0.01:
        st = 0.55 + 0.45 * math.sin(t * 2.2) ** 2
        c.save(); c.translate(CX, CY); c.scale(CS, CS)
        wall = O.CELL_WALL(1.0)
        c.drawPath(wall, SP(BETA, 9, 200 * wl * st, ) if False else skia.Paint(AntiAlias=True, Color=C(BETA, 150 * wl * st), Style=skia.Paint.kStroke_Style, StrokeWidth=12, MaskFilter=K.blur(7)))
        c.drawPath(wall, SP(mix3(BETA, WHITE, 0.25), 4.2, 255 * wl))
        c.restore()
    hwc(c, 'cellulose', CX, 760, 78, BETA, t, ww(k, 'Cellulose'), 0.7)
    hwc(c, 'beta glucose', CX, 838, 56, BETA, t, ww(k, 'BETA'), 0.7)
    w0 = K.width('build structure', 60, 'xb') + 44
    chip(c, 'build structure', 1270 - w0 / 2, 440, BETA, 60, ua(t, t0 + 0.3, 0.4) * (1 - ua(t, ww(k, 'chain') - 0.9, 0.5)))
    # ---- cue 1: a close look at the wall: chains of glucose
    tch = ww(k, 'chain') - 0.5
    al = ua(t, tch, 0.6) * (1 - ua(t, c2 - 0.5, 0.5))
    if al > 0.01:
        LX, LY, LR = 1270, 520, 270
        lay = layer(c, al)
        wx, wy = CX + 134 * CS, CY - 30
        for sg in (-1, 1):
            dashed(c, (wx, wy), (LX - LR * 0.35, LY + sg * LR * 0.93), INK2, 2.5, 0.6)
        ringmark(c, wx, wy, 14, CREAM, 1.0, 3)
        lens = skia.Path().addCircle(LX, LY, LR)
        c.drawPath(lens, P((14, 18, 44), 225))
        c.save(); c.clipPath(lens, doAntiAlias=True)
        for j in range(5):
            y = LY + (j - 2) * 104
            S.chain_beta(c, LX + (40 if j % 2 else -40) + 7 * math.sin(t * 0.7 + j * 1.3), y, 0.34, 7)
        c.restore()
        c.drawPath(lens, SP((150, 160, 220), 5))
        if lay: c.restore()
    # ---- cue 2: carbon 1's hydroxyl is up, the neighbour's carbon 4 hydroxyl is down: every second ring flips
    tup = ww(k, 'up'); tdn = ww(k, 'down'); tfl = ww(k, 'flip') - 0.15; tre = ww(k, 'reach')
    a2 = ua(t, c2 - 0.1, 0.5) * (1 - ua(t, c3 - 0.4, 0.5))
    RS = 1.35; A = (965, 455); B = (1625, 455)             # both rings at the m4 size, numbers printed on them
    fu = clamp((t - tfl) / 0.9)
    AMB = (255, 226, 150)
    if a2 > 0.01:
        lay = layer(c, a2)
        st = 0.55 + 0.45 * math.sin(t * 3.0) ** 2
        tc1 = ww(k, 'carbon', 0, c2 - 0.2); tc4 = ww(k, 'carbon', 1, c2 - 0.2)
        S.ring(c, A[0], A[1], RS, 'beta', numbers=True, lit={'OH1': (BETA, st), 'C1': (BETA, 0.9 * ua(t, tc1, 0.3))})
        flipped = fu >= 0.5
        l4 = ua(t, ww(k, 'next') - 0.2, 0.4)
        lit4 = {'C4': (AMB, 0.9 * ua(t, tc4, 0.3))}
        if l4 > 0.01: lit4['OH4'] = (AMB, st * l4)
        c.save(); c.translate(*B); c.scale(1.0, max(0.05, abs(math.cos(math.pi * sm(fu))))); c.translate(-B[0], -B[1])
        S.ring(c, B[0], B[1], RS, 'beta', flip=flipped, numbers=True, lit=lit4)
        c.restore()
        p1 = S.anchor('beta', 'OH1', A[0], A[1], RS); p4 = S.anchor('beta', 'OH4', B[0], B[1], RS, flip=flipped)
        if fu <= 0.0 or fu >= 1.0:
            # the two groups that must meet: far apart before the flip, side by side after it
            met = fu >= 1.0
            g = ua(t, tdn + 0.2, 0.5) if not met else ua(t, tfl + 0.9, 0.4)
            dashed(c, (p1[0] + 62, p1[1] + (16 if not met else 0)), (p4[0] - 62, p4[1] - (16 if not met else 0)), AMB if not met else BETA, 5, g)
            mx, my = (p1[0] + p4[0]) / 2, (p1[1] + p4[1]) / 2
            if not met: cross(c, mx, my, 0.7, ua(t, tdn + 0.6, 0.3))
            else: check(c, mx, my - 58, 0.8, ua(t, tre - 0.1, 0.3))
        # the arrows stand clear above and below their groups (never beside them, where the dashed line runs)
        arrow(c, (p1[0], p1[1] - 46), (p1[0], p1[1] - 122), BETA, 9, ua(t, tup - 0.2, 0.35), 1 - ua(t, tfl, 0.4), head=26)
        if fu <= 0: arrow(c, (p4[0], p4[1] + 46), (p4[0], p4[1] + 122), AMB, 9, ua(t, tdn - 0.2, 0.35), 1.0, head=26)
        # the two carbons named, each on a short leader to its own corner; they leave as the ring turns over
        c1p = S.anchor('beta', 'C1', A[0], A[1], RS); c4p = S.anchor('beta', 'C4', B[0], B[1], RS)
        la = 1 - ua(t, tfl - 0.4, 0.35)
        hwnl(c, 'carbon', '1', c1p[0] + 12, c1p[1] + 168, 50, CREAM, t, tc1, 0.4, la)
        leader(c, (c1p[0] + 50, c1p[1] + 122), (c1p[0] + 6, c1p[1] + 24), CREAM, ua(t, tc1 + 0.3, 0.3) * la)
        w4 = hwid('carbon ', 50) + K.width('4', 42, 'xb')
        hwnl(c, 'carbon', '4', c4p[0] - w4 - 50, c4p[1] - 100, 50, CREAM, t, tc4, 0.4, la)
        leader(c, (c4p[0] - 70, c4p[1] - 88), (c4p[0] - 8, c4p[1] - 24), CREAM, ua(t, tc4 + 0.3, 0.3) * la)
        if lay: c.restore()
    # the token row: the same thing along the whole chain
    tr = ww(k, 'while') - 0.2
    ar = ua(t, tr, 0.6)
    if ar > 0.01:
        TS, X0, TY = 0.36, 790, 800
        n = 10
        flips = [sm((t - tfl - 0.45 - 0.2 * (i // 2)) / 0.75) if i % 2 else 0.0 for i in range(n)]
        g = 8 + 2 * ua(t, ww(k, 'runs') - 0.3, 0.9)
        lit = {i: pulse(t, tfl + 1.2 + 0.1 * i, 0.7) + 0.5 * pulse(t, ww(k, 'cancel') + 0.08 * i, 0.8) for i in range(n - 1)}
        xs = _beta_row(c, X0, TY + 2 * math.sin(t * 1.1), TS, n, flips, g, lit, ar)
        hwc(c, 'every second glucose flips', (xs[0] + xs[7]) / 2, TY + 130, 56, CREAM, t, ww(k, 'every', 0, c2), 0.9, 1 - ua(t, c3 - 0.3, 0.4))
        ts_ = ww(k, 'straight') - 0.3
        us = ua(t, ts_, 0.7)
        if us > 0.01:
            c.drawLine(xs[0] - 30, TY + 66, lerp(xs[0] - 30, xs[-1] + 40, us), TY + 66, SP(BETA, 5, 230))
        hwc(c, 'runs straight', (xs[0] + xs[-1]) / 2, TY + 150, 66, BETA, t, ts_, 0.7)
    # ---- cue 3: for comparison the alpha chain curls
    a3 = ua(t, c3 + 0.1, 0.5)
    if a3 > 0.01:
        u = sm((t - c3 - 0.5) / 2.6)
        s = 0.46
        cx, cy = 1180, 450
        c.save(); c.translate(cx, cy); c.rotate(3 * math.sin(t * 0.55) * u); c.translate(-cx, -cy)
        spiral(c, cx, cy, s, 14, u, 14, a=a3, fit=(760, 440))
        c.restore()
        hw(c, 'starch', 1540, 420, 72, ALPHA, t, ww(k, 'curl') - 0.3, 0.6, 'left')

def mix3(a, b, u):
    return tuple(a[i] + (b[i] - a[i]) * u for i in range(3))


# ====================================================================================================== c2
def c2(c, t):
    k = 'c2'; t0, c1_, c2_, c3, c4 = cues(k, 4)
    board(c, t)
    title(c, 'Straight chains pack together', t, t0)
    tpe = ww(k, 'pencils') - 0.2; thy = ww(k, 'hydroxyl') - 0.2; thb = ww(k, 'hydrogen') - 0.3; twa = ww(k, 'instead')
    tlk = ww(k, 'lock'); tcb = ww(k, 'cable') - 0.3; tmf = ww(k, 'microfibril')
    tce = ww(k, 'celery') - 0.3; twd = ww(k, 'wood') - 0.3; tmo = ww(k, 'cellulose') - 0.3; tso = ww(k, 'much') - 0.9
    m4 = ua(t, c4 - 0.2, 0.9)
    BX, BY, BS = lerp(730, 960, m4), lerp(560, 345, m4), 0.36
    gap = 1 - sm((t - t0 - 0.5) / 2.4)
    hb = ua(t, thb, 1.0)
    cable = 0.3 * ua(t, tlk, 1.0) + 0.7 * ua(t, tcb, 0.6)
    sc = lerp(1.0, 0.8, m4)
    c.save(); c.translate(BX, BY); c.scale(sc, sc); c.translate(-BX, -BY)
    xf = ua(t, tcb + 0.25, 0.6)                              # the packed chains become the drawn microfibril
    S.bundle(c, BX, BY + 2 * math.sin(t * 0.9), BS, rows=4, n=7, gap=gap, hb=hb * (0.75 + 0.25 * math.sin(t * 2.4) ** 2), cable=min(0.4, cable), a=ua(t, t0 + 0.05, 0.4) * (1 - xf))
    fibril(c, BX, BY + 2 * math.sin(t * 0.9), 780, 66, xf, t)
    # the hydroxyl groups that face each other light up before the bonds are drawn
    if cable < 0.4 and gap < 0.05:
        row_h = ((58 + S.ARM) * 2 + 40) * BS
        ys = [BY + (j - 1.5) * row_h for j in range(4)]
        for j in range(3):
            for i in range(7):
                cxx = BX - 3 * S.PITCH_B * BS + i * S.PITCH_B * BS
                fl = ((i + j) % 2 == 1)
                lx = cxx + (-60 if fl else 60) * BS
                pu = pulse(t, thy + 0.05 * i + 0.12 * j, 0.9) + pulse(t, thy + 1.3 + 0.05 * i + 0.12 * j, 0.9)
                one = pulse(t, ww(k, 'One') - 0.1, 1.6) if (i == 3 and j == 1) else 0.0
                many = pulse(t, ww(k, 'thousands') + 0.03 * (i + 2 * j), 0.8)
                if pu > 0.01: WD.glow(c, lx, (ys[j] + ys[j + 1]) / 2, 26, (255, 240, 200), 0.8 * pu)
                if one > 0.01: ringmark(c, lx, (ys[j] + ys[j + 1]) / 2, 26 + 6 * one, AMBER, min(1, one * 1.5), 4)
                if many > 0.01: WD.glow(c, lx, (ys[j] + ys[j + 1]) / 2, 30, WHITE, 0.8 * many)
    c.restore()
    # water that has no part in it drifts off
    wa = ua(t, thy + 2.0, 0.6) * (1 - ua(t, twa + 0.9, 0.8))
    if wa > 0.01:
        dv = sm((t - twa) / 1.6)
        for i, (dx, dy) in enumerate(((-420, -150), (430, -190), (-440, 170), (420, 210), (0, -300))):
            x = BX + dx * (1 + 0.45 * dv) + 8 * math.sin(t * 1.4 + i); y = BY + dy * (1 + 0.45 * dv) + 8 * math.cos(t * 1.1 + i * 2)
            S.water(c, x, y, 0.5, rot=30 * i + 25 * math.sin(t * 0.8 + i), a=wa)
    # the pencil box
    ap = ua(t, tpe, 0.5) * (1 - ua(t, c4 - 0.5, 0.5))
    O.draw(c, 'pencils', 1480, 540 + 14 * (1 - ua(t, tpe, 0.5)), 1.45, ap)
    hwc(c, 'hydrogen bonds', 730, 915, 62, CREAM, t, thb + 0.3, 0.8, 1 - ua(t, tcb - 0.1, 0.4))
    ml = lp((730, 700), (960, 478), m4)
    hwc(c, 'microfibril', ml[0], ml[1], 66, BETA, t, tmf, 0.7)
    # ---- cue 4: celery strings and wood are made of these cables
    for nm, x, tw_ in (('celery', 430, tce), ('trunk', 1490, twd)):
        u = ua(t, tw_, 0.5)
        if u <= 0.01: continue
        st = ua(t, tw_ + 0.7, 1.0) * (0.7 + 0.3 * math.sin(t * 2.0 + x) ** 2)
        O.draw(c, nm, x, 690 + 14 * (1 - u), 1.6, u, strings=st)
        dashed(c, (960 + (-330 if x < 960 else 330), 360), (x + (80 if x < 960 else -90), 540), INK2, 2.5, 0.6 * ua(t, tw_ + 0.4, 0.5))
    # "there is so much of it": more and more of the same cable, filling the middle of the board
    for i_, (dx, yy) in enumerate(((-25, 590), (25, 700), (-20, 810))):
        us = ua(t, tso + 0.35 * i_, 0.5)
        if us > 0.01: fibril(c, 960 + dx + 30 * (1 - us), yy, 570, 50, us, t + i_)
    hwc(c, 'most abundant organic molecule on Earth', W / 2, 1000, 58, CREAM, t, tmo, 1.8)

# ====================================================================================================== c3
def c3(c, t):
    k = 'c3'; t0, c1_, c2_, c3_ = cues(k, 3)
    board(c, t)
    title(c, 'Chitin: a close cousin of cellulose', t, t0)
    m = ua(t, c2_ - 0.4, 0.9)
    CX, CY, CS = W / 2, lerp(470, 320, m), 0.62
    tn = ww(k, 'nitrogen') - 0.4
    un = ua(t, tn, 1.8)
    yb = CY + 2.5 * math.sin(t * 1.0)
    x0, x1 = CX - 3 * 186 - 100, CX + 3 * 186 + 100
    xc = lerp(x0, x1, un)
    c.save(); c.clipRect(skia.Rect(xc, 0, W, H))
    S.chain_beta(c, CX, yb, CS, 7, col=BETA, stubs=True, a=ua(t, t0 + 0.05, 0.4))
    c.restore()
    if un > 0.001:
        c.save(); c.clipRect(skia.Rect(0, 0, xc, H))
        r = S.chain_beta(c, CX, yb, CS, 7, col=BETA, chitin=True)
        c.restore()
        for i, p in enumerate(r['rings']):                       # the nitrogen groups breathe a little afterwards
            n_ = S.tanchor('S2', p['x'], p['y'], CS, flip=p['flip'])
            pu = pulse(t, tn + 0.25 * i + 0.1, 0.8) + 0.35 * (0.5 + 0.5 * math.sin(t * 1.8 + i)) * ua(t, tn + 2.4, 0.5)
            if pu > 0.01 and p['x'] < xc: WD.glow(c, n_[0], n_[1], 30, S.NBLUE, 0.7 * pu)
    hw(c, 'chitin', CX - 600, CY + 178, 80, BETA, t, ww(k, 'kite'), 0.6, 'left')
    hwc(c, 'straight chains', CX, CY - 130, 50, INK2, t, ww(k, 'straight') - 0.2, 0.7, 1 - m)
    tl = tn + 0.5
    an = ua(t, tl, 0.4)
    if an > 0.01:
        n4 = S.tanchor('S2', CX + 186, yb, CS, flip=False)
        c.drawLine(n4[0] + 10, n4[1] + 20, CX + 290, CY + 128, SP(S.NBLUE, 3, 220 * an))
        hw(c, 'nitrogen group', CX + 240, CY + 178, 56, S.NBLUE, t, tl, 0.8, 'left')
    # ---- where chitin is found
    RY = 790
    xs = (330, 750, 1170, 1590)
    tsk = ww(k, 'skeleton') - 0.6
    for nm, x, w_, lab, sc in (('beetle', xs[0], 'insects', 'insects', 1.08), ('crab', xs[1], 'crabs', 'crabs', 1.08), ('spider', xs[2], 'spiders', 'spiders', 0.98)):
        tw_ = ww(k, w_) - 0.25; u = ua(t, tw_, 0.45)
        O.draw(c, nm, x, RY + 14 * (1 - u), sc, u, ph=t + x * 0.01)
        hwc(c, lab, x, 990, 50, CREAM, t, tw_ + 0.15, 0.5)
    tf = ww(k, 'fungi') - 0.3; u = ua(t, tf, 0.45)
    O.draw(c, 'mushroom', xs[3], RY + 14 * (1 - u), 1.05 * (1 + 0.05 * pulse(t, ww(k, 'mushrooms'), 0.6)), u)
    hwc(c, 'fungi', xs[3], 990, 50, CREAM, t, tf + 0.15, 0.5)
    us = ua(t, tsk, 0.6)
    if us > 0.01:
        yb_ = 610
        c.drawLine(xs[0] - 110, yb_, lerp(xs[0] - 110, xs[2] + 110, us), yb_, SP(BETA, 4, 220))
        hwc(c, 'hard outer skeleton', xs[1], yb_ - 22, 50, BETA, t, tsk, 0.9)
    uw = ua(t, ww(k, 'cell', 0, c3_) - 0.2, 0.5)
    if uw > 0.01:
        c.drawLine(xs[3] - 110, 610, lerp(xs[3] - 110, xs[3] + 110, uw), 610, SP(BETA, 4, 220))
        hwc(c, 'cell walls', xs[3], 588, 50, BETA, t, ww(k, 'cell', 0, c3_) - 0.2, 0.6)


# ====================================================================================================== c4
def _key(t, keys):
    """piecewise smooth keyframes: keys = [(time, value tuple)]"""
    if t <= keys[0][0]: return keys[0][1]
    for (ta, va), (tb, vb) in zip(keys, keys[1:]):
        if t <= tb:
            u = sm((t - ta) / max(1e-6, tb - ta))
            return tuple(va[i] + (vb[i] - va[i]) * u for i in range(len(va)))
    return keys[-1][1]


def c4(c, t):
    k = 'c4'; t0, c1_, c2_, c3_, c4_ = cues(k, 4)
    board(c, t)
    title(c, 'Why starch but not cellulose?', t, t0)
    s = 0.62; CY = 400; AX, BX = 520, 1400
    tst = ww(k, 'starch') - 0.2; tce = ww(k, 'cellulose') - 0.3
    # ---- the two chains: same glucose, alpha bridges on the left, beta bridges on the right
    L = S.chain_alpha(None, AX, CY, s, 4, draw=False)
    seatA = L['bonds'][1]
    tfit = ww(k, 'fits'); tcut = ww(k, 'bond.', 0, c2_) if False else ww(k, 'alpha') + 0.45
    cut = ua(t, tcut, 0.5)
    sep = 26 * cut
    aa = ua(t, t0 + 0.1, 0.5); ab = ua(t, t0 + 0.3, 0.5)
    same = pulse(t, ww(k, 'sugar', 0, c4_) - 0.2, 1.6)
    dif = pulse(t, ww(k, 'bond', 0, c4_) - 0.2, 2.0)
    if aa > 0.01:
        lay = layer(c, aa)
        r = L['rings']
        seated = ua(t, tfit - 0.1, 0.3)
        p0 = S.tanchor('C1', r[1]['x'] - sep, CY, s); p1 = S.tanchor('C4', r[2]['x'] + sep, CY, s)
        S._bridge(c, p0, (seatA[0], seatA[1]), p1, s, ALPHA, True, 0.9 * seated * (1 - cut), 1 - cut)
        S.chain_alpha(c, (r[0]['x'] + r[1]['x']) / 2 - sep, CY, s, 2, lit_bond=(0, min(1.0, dif)))
        S.chain_alpha(c, (r[2]['x'] + r[3]['x']) / 2 + sep, CY, s, 2, lit_bond=(0, min(1.0, dif)))
        if same > 0.01: ringmark(c, r[0]['x'] - sep, CY, 92 + 6 * same, ACC, min(1, same * 1.5), 5)
        if lay: c.restore()
    Bc = S.chain_beta(c, BX, CY, s, 4, a=ab, lit_bond=(1, 0.8 * ua(t, ww(k, 'beta') - 0.2, 0.4) * (1 - ua(t, c4_, 0.6)) * (0.6 + 0.4 * math.sin(t * 2.6) ** 2)) if dif < 0.01 else (0, min(1.0, dif)))
    seatB = (Bc['bonds'][1][0], Bc['bonds'][1][1] + 30) if Bc['bonds'] else (BX, CY + 30)
    if same > 0.01 and ab > 0.01: ringmark(c, BX - 1.5 * S.PITCH_B * s, CY, 92 + 6 * same, ACC, min(1, same * 1.5), 5)
    hw(c, 'starch', AX - 360, 268, 64, ALPHA, t, tst, 0.5, 'left')
    hw(c, 'cellulose', BX - 350, 268, 64, BETA, t, tce, 0.6, 'left')
    # the water that goes in at the cut
    wv = ua(t, tcut - 0.5, 0.5)
    if 0.01 < wv and cut < 0.99:
        S.water(c, seatA[0], lerp(seatA[1] - 190, seatA[1] - 60, wv), 0.55, rot=10 * math.sin(t * 3), a=wv * (1 - cut))
    # ---- the enzyme
    ten = ww(k, 'enzyme') - 0.4; tam = ww(k, 'amylase'); tgr = ww(k, 'grip')
    REST = (960, 555)
    dn = 110
    keys = [(ten, (REST[0], REST[1], 0, 0.25)), (tam - 0.2, (REST[0], REST[1], 0, 0.25)),
            (tfit - 0.55, (seatA[0], seatA[1] + dn, 0, 1.0)), (tfit, (seatA[0], seatA[1], 0, 0.0)), (tcut + 0.9, (seatA[0], seatA[1], 0, 0.0)),
            (tcut + 1.5, (seatA[0], seatA[1] + dn, 0, 0.6)), (c3_ + 0.6, (REST[0], REST[1], 0, 0.25)), (tgr - 2.0, (REST[0], REST[1], 0, 0.25)),
            (tgr - 1.1, (seatB[0], seatB[1] + dn, 0, 1.0)), (tgr - 0.6, (seatB[0], seatB[1], 0, 0.0)),
            (tgr - 0.35, (seatB[0] - 20, seatB[1] + 5, -5, 0.0)), (tgr - 0.1, (seatB[0] + 20, seatB[1] + 5, 5, 0.0)), (tgr + 0.15, (seatB[0] - 12, seatB[1] + 4, -3, 0.0)),
            (tgr + 0.45, (seatB[0] + 36, seatB[1] + 30, 9, 0.2)), (tgr + 1.0, (seatB[0] + 120, seatB[1] + 150, 22, 0.4)),
            (tgr + 2.0, (REST[0], REST[1], 0, 0.25))]
    ex, ey, er, eo = _key(t, keys)
    ea = ua(t, ten, 0.5) * (1 - ua(t, c4_ - 0.5, 0.5))          # its job is done before the last comparison
    idle = 1.0 if (abs(ex - REST[0]) < 2 and abs(ey - REST[1]) < 2) else 0.0
    ey += 5 * math.sin(t * 1.5) * idle
    notch = pulse(t, ww(k, 'shape') - 0.3, 1.6) + ua(t, tfit, 0.3) * (1 - ua(t, tcut + 0.8, 0.4))
    S.enzyme(c, ex, ey, s, 'alpha', open=eo, rot=er, a=ea, lit=min(1.0, notch))
    hwc(c, 'amylase', ex, ey + 222, 54, ENZ, t, tam, 0.6, ea)
    # the valley of the notch stays empty on the straight bridge
    emp = ua(t, tgr - 0.6, 0.3) * (1 - ua(t, tgr + 0.4, 0.3))
    if emp > 0.01:
        ringmark(c, ex, ey + 4, 24 + 3 * math.sin(t * 9), (255, 226, 150), emp, 4)
    check(c, AX + 300, 250, 0.9, ua(t, tcut + 0.4, 0.35))
    cross(c, BX + 310, 250, 0.85, ua(t, tgr + 0.3, 0.35))
    hwc(c, 'no human enzyme cuts it', BX, 560, 50, CREAM, t, ww(k, 'humans'), 1.0, 1 - ua(t, c4_ - 0.2, 0.5))
    # ---- cue 4: same sugar, different bond, different shape
    tsh = ww(k, 'shape', 0, c4_) - 0.5
    ush = ua(t, tsh, 0.8)
    if ush > 0.01:
        u = sm((t - tsh - 0.2) / 1.8)
        c.save(); c.translate(AX, 660); c.rotate(3 * math.sin(t * 0.6) * u); c.translate(-AX, -660)
        spiral(c, AX, 665, 0.5, 14, u, 14, a=ush, fit=(820, 370))
        c.restore()
        S.chain_beta(c, BX, 665 + 2 * math.sin(t), 0.4, 6, a=ush)
    hwc(c, 'same sugar, different bond', W / 2, 905, 64, CREAM, t, ww(k, 'sugar', 0, c4_) - 0.3, 1.4)
    tsf = ww(k, 'structure')
    hwc(c, 'structure determines function', W / 2, 1008, 76, ACC, t, tsf, 1.4)


# ====================================================================================================== rc
def chem(c, x, y, size, col, u, a=1.0):
    """C6H12O6 handwritten with real subscripts, centred on x, revealed left to right"""
    if u <= 0.001 or a <= 0.01: return
    f = K.font('hand', size); fs = K.font('hand', size * 0.6)
    parts = (('C', 0), ('6', 1), ('H', 0), ('12', 1), ('O', 0), ('6', 1))
    w = sum((fs if sub else f).measureText(p) + 2 for p, sub in parts)
    xx = x - w / 2
    c.save(); c.clipRect(skia.Rect(xx - 4, y - size * 1.2, xx + w * u + 4, y + size * 0.7))
    for p, sub in parts:
        c.drawString(p, xx, y + (size * 0.22 if sub else 0), fs if sub else f, P(col, 255 * a))
        xx += (fs if sub else f).measureText(p) + 2
    c.restore()


def two_part(c, s1, s2, x, y, size, col, t, ta, tb, kind='semi'):
    """a centred label whose second part comes on later, without the first part moving"""
    w1 = K.width(s1, size, kind); w = w1 + K.width(s2, size, kind)
    tx(c, s1, x - w / 2, y, size, col, t, ta, kind)
    tx(c, s2, x - w / 2 + w1, y, size, INK2, t, tb, kind)


def rc(c, t):
    k = 'rc'; t0, c1_, c2_, c3_, c4_, c5_ = cues(k, 5)
    board(c, t)
    title(c, 'All of it in one picture', t, t0)
    HY = 262
    # ---- 1 monosaccharide
    X1, PY = 235, 500
    S.token(c, X1, PY + 3 * math.sin(t * 1.1), 0.7, a=ua(t, t0 + 0.3, 0.6), glow=0.6 * pulse(t, ww(k, 'glucose') - 0.2, 1.2))
    tx(c, 'monosaccharide', X1, HY, 44, CREAM, t, ww(k, 'monosaccharide') - 0.1, 'semi', 'center')
    tx(c, 'glucose', X1, PY + 118, 36, GLU, t, ww(k, 'glucose') - 0.1, 'semi', 'center')
    tfr = ww(k, 'fructose') - 0.2; tga = ww(k, 'galactose') - 0.2
    for kind, x, tw_, col in (('fructose', X1 - 112, tfr, S.FRU), ('galactose', X1 + 112, tga, S.GAL)):
        u = ua(t, tw_, 0.5)
        if u > 0.01:
            c.drawLine(X1 + (x - X1) * 0.3, PY + 136, x, PY + 190, SP(INK2, 3, 150 * u))
            S.token(c, x, PY + 240 + 2 * math.sin(t * 1.2 + x), 0.45, kind, a=u)
            tx(c, kind, x, PY + 322, 36, col, t, tw_ + 0.15, 'semi', 'center')
    chem(c, X1, PY + 420, 66, CREAM, ua(t, ww(k, 'formula') - 0.5, 0.9))
    # ---- 2 disaccharide
    X2 = 620
    a2 = ua(t, c2_ - 0.1, 0.5)
    arrow(c, (X1 + 130, PY), (X2 - 170, PY), INK2, 6, ua(t, c2_ - 0.1, 0.5), 0.9, head=20)
    if a2 > 0.01:
        j = sm((t - c2_ - 0.2) / 1.6)
        tbd = ww(k, 'glycosidic')
        pr = S.pair(c, X2, PY + 3 * math.sin(t * 1.1 + 1), 0.52, 'maltose', a=a2, split=(1 - j) * 0.49, lit=pulse(t, tbd - 0.1, 1.4) + 0.5 * pulse(t, ww(k, 'bond', 1) - 0.1, 1.0))
        tw_ = ww(k, 'releases') - 0.2
        wv = ua(t, tw_, 1.0)
        if wv > 0.01:
            S.water(c, X2 + 6 * math.sin(t * 1.3), lerp(PY + 40, PY + 185, wv) + 4 * math.sin(t * 1.7), 0.78, rot=12 * math.sin(t), a=wv, letters=True)
        hwc(c, 'one water', X2, PY + 310, 56, WATER, t, ww(k, 'one', 0, c2_) - 0.1, 0.6)
    tx(c, 'disaccharide', X2, HY, 44, CREAM, t, ww(k, 'disaccharide') - 0.1, 'semi', 'center')
    # ---- 3 and 4 polysaccharides: two rows
    tpo = ww(k, 'polysaccharides') - 0.1
    tx(c, 'polysaccharides', 1180, HY, 44, CREAM, t, tpo, 'semi', 'center')
    R1, R2 = 500, 900
    arrow(c, (X2 + 170, PY - 16), (835, R1 - 6), INK2, 6, ua(t, c3_ + 0.2, 0.5), 0.9, bend=-0.08, head=20)
    arrow(c, (X2 + 150, PY + 70), (850, R2 - 40), INK2, 6, ua(t, c4_ - 0.2, 0.6), 0.9, bend=0.0, head=20)
    tsr = ww(k, 'Starch') - 0.2; tgl = ww(k, 'glycogen') - 0.2
    us = ua(t, tsr, 0.6)
    if us > 0.01:
        u = 0.25 + 0.75 * sm((t - ww(k, 'coil') + 0.3) / 1.4)
        c.save(); c.translate(1020, R1); c.rotate(3 * math.sin(t * 0.55)); c.translate(-1020, -R1)
        spiral(c, 1020, R1, 0.4, 12, u, 12, col=ALPHA, a=us, fit=(310, 300))
        c.restore()
    ug = ua(t, tgl, 0.4)
    if ug > 0.01:
        gx, gy = 1390, 640
        c.save(); c.translate(gx, gy); c.rotate(0.9 * math.sin(t * 0.6)); c.translate(-gx, -gy)
        c.save(); wipe_circle(c, gx, gy, 420 * ua(t, tgl, 2.6))
        S.chain_alpha(c, gx, gy, 0.125, 4, branches='glycogen', col=ALPHA, arm=False)
        c.restore(); c.restore()
    two_part(c, 'starch', ' (plants)', 1010, 716, 40, ALPHA, t, tsr + 0.2, ww(k, 'plants') - 0.2)
    two_part(c, 'glycogen', ' (animals)', 1390, 716, 40, ALPHA, t, tgl + 0.2, ww(k, 'animals') - 0.2)
    tag(c, 'store energy', 870, 330, ALPHA, ua(t, ww(k, 'store') - 0.2, 0.35), 40, 'left')
    # structure row
    u4 = ua(t, c4_ - 0.1, 0.5)
    if u4 > 0.01:
        gap = 0.85 * (1 - sm((t - ww(k, 'pack') + 0.2) / 1.2))
        S.bundle(c, 1090, R2 + 2 * math.sin(t * 0.9), 0.25, rows=3, n=6, gap=gap * 0.5, hb=ua(t, ww(k, 'together') - 0.1, 0.8) * 0.9, a=u4)
    tx(c, 'cellulose', 1340, R2 - 8, 42, BETA, t, c4_, 'semi')
    tx(c, 'chitin', 1340, R2 + 50, 42, BETA, t, ww(k, 'chitin') - 0.1, 'semi')
    tag(c, 'build structure', 870, 792, BETA, ua(t, ww(k, 'build') - 0.2, 0.35), 40, 'left')
    # ---- 5 the enzyme: fits the alpha bonds of starch, cannot cut cellulose (timed to the words)
    EX = 1700
    tft = ww(k, 'fit') - 0.6; tcn = ww(k, 'but') - 0.4          # each answer on its own words; the cross lands on "cut" and the whole picture holds about 1.6 s
    u5 = ua(t, tft, 0.5)
    es = 0.375
    if u5 > 0.01:
        r = S.chain_alpha(c, EX, R1 - 20, es, 2, col=ALPHA, a=u5, lit_bond=(0, 0.7 * ua(t, tft + 0.9, 0.4)))
        b = r['bonds'][0] if r['bonds'] else (EX, R1 - 6)
        rise = ua(t, tft + 0.3, 0.7)
        S.enzyme(c, b[0], b[1] + 70 * (1 - rise), es, 'alpha', open=1 - rise, a=u5)
        check(c, EX + 150, R1 - 110, 0.85, ua(t, tft + 1.1, 0.3))
    u6 = ua(t, tcn, 0.5)
    if u6 > 0.01:
        S.chain_beta(c, EX, R2 - 30, es, 2, col=BETA, a=u6)
        sl = ua(t, tcn + 0.8, 0.6)
        up = ua(t, tcn + 0.2, 0.6)
        S.enzyme(c, EX + 40 * sl, R2 - 24 + 70 * (1 - up) + 32 * sl, es, 'alpha', open=1 - up, rot=14 * sl, a=u6)
        cross(c, EX + 150, R2 - 120, 0.8, ua(t, tcn + 1.3, 0.3))


SCENES = dict(t1=t1, t2=t2, t3=t3, c1=c1, c2=c2, c3=c3, c4=c4, rc=rc)
