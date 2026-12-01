"""Full frame scan shots for the story beats of yt-ap-03-body-planes (Dana's monitors, the CT scanner, the slices and
the spine teaching pictures). Every function draws the whole 1920x1080 frame: f(c, t, ta, tb, ...), t = global seconds,
ta..tb = the shot's window (the state holds after tb; a frame is never empty).

  monitor_axial(c, t, ta, tb, z0=0.35, z1=0.75, label=None)   Dana's monitor: transverse CT slices scrolling z0 -> z1
  scanner(c, t, ta, tb)                                        the CT scanner from the foot end, tube and beam circling
  stack(c, t, ta, tb, t_all)                                   slices come off a lying body and line up; all light at t_all
  belt(c, t, ta, tb, t_level)                                  side view: the spine folds over the lap belt, one crack
  slabs(c, t, ta, tb)                                          the slices as contiguous slabs; the crack inside one slab
  reformat(c, t, ta, tb)                                       the stack turns on edge and rebuilds as a sagittal image
  monitor_sagittal(c, t, ta, tb, reveal=None, hl=None)         the sagittal image; the crack lit at reveal, ringed at hl
  crossing(c, t, ta, tb, mode)                                 'along': a slab along the crack; 'across': a plane across it
  two_views(c, t, ta, tb)                                      two monitors: the transverse slice and the sagittal image
  mini_stack(c, cx, cy, s, t, ta)                              a small stack of slice cards with one arrow through it
                                                               (draws only itself: no background, no finish)

ONE spine model feeds every picture (chain(): T11 .. L5 on the sacrum, the crack in L1; AX_* : the same vertebra seen
from above). Levels: z = 0 at the top of T11 (lower chest), z = 1 below the first sacral segment (hips); ZCRACK is the
crack's level. Orientation: side views have the front of the body on the LEFT (bodies left, spinous processes right);
transverse pictures have the front at the top and the patient's right on the screen's left.
`python3 scan.py` writes stills of every function at three times to /tmp/scan/."""
import math
import numpy as np
import skia
from kit import C, P, SP, sm, W, H, blur, text, pill, label, CREAM, AMBER
import fin
from fin import rr, poly, mixc

TEAL = (63, 194, 169)
AMB = (255, 190, 80)
COOL = (150, 196, 255)
INK = (10, 14, 24)


def _u(t, a, b):
    if b <= a:
        return 1.0 if t >= a else 0.0
    return min(1.0, max(0.0, (t - a) / (b - a)))


def _e(t, a, b):
    return sm(_u(t, a, b))


def _lp(a, b, u):
    return a + (b - a) * u


def spath(pts, closed=True, k=1.0):
    """a smooth path through the points (Catmull-Rom)"""
    n = len(pts); p = skia.Path(); p.moveTo(*pts[0])
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        if closed:
            p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        else:
            p0, p1, p2, p3 = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, n - 1)]
        p.cubicTo(p1[0] + (p2[0] - p0[0]) * k / 6, p1[1] + (p2[1] - p0[1]) * k / 6,
                  p2[0] - (p3[0] - p1[0]) * k / 6, p2[1] - (p3[1] - p1[1]) * k / 6, p2[0], p2[1])
    if closed:
        p.close()
    return p


def _surf(w, h):
    return skia.Surface(int(w), int(h))


_CACHE = {}


def _cached(key, w, h, draw):
    im = _CACHE.get(key)
    if im is None:
        s = _surf(w, h); draw(s.getCanvas()); im = s.makeImageSnapshot(); _CACHE[key] = im
    return im


LIN = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kNone)
CUBIC = skia.SamplingOptions(skia.CubicResampler.Mitchell())

# ============================================================ the spine model (side view) ==========================
# units: 1 = the height of a lumbar vertebral body. local frame of a vertebra: origin at the centre of the body,
# +x toward the back, +y toward the feet. a pose leans forward (toward screen left) by `a` degrees.
LEV = ('T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5')
HB = (.86, .90, .95, 1.0, 1.0, 1.0, .98)             # body heights
DB = (1.08, 1.12, 1.20, 1.25, 1.30, 1.32, 1.32)      # body depths (front to back)
DISC = (.22, .24, .28, .30, .34, .38, .40)           # the disc under each body
ANG = (-4., -2., 0., 2., 5., 10., 17.)               # upright lean (the lumbar curve); L1 is level
AS = 30.                                             # the top of the sacrum
JF = (3., 4., 7., 8., 7., 5., 3.)                    # how much each joint (under that body) bends at full flexion
FXI = 2                                              # the broken vertebra: L1
YC = -0.10                                           # the crack's height in L1's frame (x its body height)
HING = 0.16                                          # the crack closes this far behind the front wall (x depth)
TH0 = 2.6                                            # the gap that stays (degrees), TH1 at full flexion
TH1 = 19.0
EXTA = (-2., -2., 0., 2., 3., 4., 4., 3., 2., 0.)


def _uv(a):
    r = math.radians(a); return np.array([-math.sin(r), -math.cos(r)])


def _loc(p, x, y):
    r = math.radians(p['a']); cs, sn = math.cos(r), math.sin(r)
    return (p['c'][0] + x * cs + y * sn, p['c'][1] - x * sn + y * cs)


def chain(F=0.0, th=0.0):
    """poses of T11 .. L5 (top to bottom) standing on the sacrum (its top centre at 0, 0) and the chest levels above
    them (for the body outline). F = flexion 0..1, th = how far the crack in L1 is open (degrees)."""
    out = [None] * 7
    lowc, lowa, lowh = None, AS, None
    for i in range(6, -1, -1):
        a = lowa + ANG[i] - (AS if i == 6 else ANG[i + 1]) + F * JF[i]
        if i == 6:
            c = _uv(AS) * DISC[6] / 2 + _uv(a) * (DISC[6] / 2 + HB[6] / 2)
        else:
            c = lowc + _uv(lowa) * (lowh / 2 + DISC[i] / 2) + _uv(a) * (DISC[i] / 2 + HB[i] / 2)
        p = dict(i=i, c=c, a=a, h=HB[i], d=DB[i]); out[i] = p
        lowc, lowa, lowh = c, a, HB[i]
        if i == FXI:
            hg = np.array(_loc(p, -DB[i] / 2 + HING * DB[i], YC * HB[i]))
            r = math.radians(-th); v = c - hg
            c2 = hg + np.array([v[0] * math.cos(r) - v[1] * math.sin(r), v[0] * math.sin(r) + v[1] * math.cos(r)])
            p['up'] = dict(i=i, c=c2, a=a + th, h=HB[i], d=DB[i]); p['hinge'] = hg
            lowc, lowa = c2, a + th
    ext = []
    for k in range(len(EXTA)):
        a = lowa + EXTA[k] + F * 1.5
        c = lowc + _uv(lowa) * (lowh / 2 + .1) + _uv(a) * (.1 + .42)
        ext.append(dict(c=c, a=a, h=.84, d=1.0)); lowc, lowa, lowh = c, a, .84
    return out, ext


def _body_path(h, d):
    x0, x1, y0, y1, r = -d / 2, d / 2, -h / 2, h / 2, .11
    p = skia.Path(); p.moveTo(x0 + r, y0)
    p.quadTo(0, y0 + .07, x1 - r, y0); p.quadTo(x1, y0, x1, y0 + r)
    p.quadTo(x1 - .09, 0, x1, y1 - r); p.quadTo(x1, y1, x1 - r, y1)
    p.quadTo(0, y1 - .07, x0 + r, y1); p.quadTo(x0, y1, x0, y1 - r)
    p.quadTo(x0 + .15, 0, x0, y0 + r); p.quadTo(x0, y0, x0 + r, y0); p.close()
    return p


_POST = ((-.03, -.43), (.30, -.45), (.42, -.70), (.60, -.74), (.70, -.44), (.86, -.30), (1.46, -.26), (1.64, .06),
         (1.54, .44), (1.02, .36), (.90, .50), (.88, .84), (.68, .90), (.56, .48), (.42, .09), (-.03, .07))


def _post_path(h, d, droop=0.0):
    px = d / 2; pts = []
    for x, y in _POST:
        pts.append((px + x * (0.92 + 0.08 * h), (y + droop * max(0, x - .7)) * h))
    return spath(pts, True, .85)


BODY = [_body_path(HB[i], DB[i]) for i in range(7)]
POST = [_post_path(HB[i], DB[i], (.34, .22, 0, 0, 0, 0, 0)[i]) for i in range(7)]
TIPX = [DB[i] / 2 + 1.64 * (0.92 + 0.08 * HB[i]) for i in range(7)]
_SAC = ((-.66, .0), (.0, -.04), (.66, .0), (.98, .34), (.92, .78), (1.04, 1.16), (.92, 1.62), (.94, 2.02), (.72, 2.52), (.5, 2.86),
        (.3, 3.2), (.16, 3.18), (.2, 2.7), (.12, 2.1), (-.06, 1.5), (-.3, .96), (-.6, .46))
SACRUM = spath(_SAC, True, .8)
SACP = dict(c=np.array([0., 0.]), a=AS)
_HIP = ((-2.55, .45), (-2.2, -.5), (-1.3, -1.25), (-.2, -1.5), (.8, -1.15), (1.5, -.3), (1.62, .55), (1.2, 1.25), (.62, 1.7),
        (.36, 2.5), (.5, 3.3), (.36, 4.2), (-.3, 4.75), (-1.3, 4.6), (-2.5, 4.2), (-3.1, 3.9), (-3.25, 3.3), (-2.6, 2.75),
        (-2.3, 2.1), (-2.5, 1.4))
HIP = spath(_HIP, True, .8)
HJ = (-1.55, 2.6)                                   # the hip joint


def zlevels():
    ch, _ = chain(0, 0)
    y0 = ch[0]['c'][1] - HB[0] / 2
    return ch, y0, 1.25


_CH0, _YTOP, _YBOT = zlevels()


def z_of(y):
    return (y - _YTOP) / (_YBOT - _YTOP)


ZCRACK = z_of(_CH0[FXI]['c'][1] + YC * HB[FXI])


def vphase(z):
    """what a level cuts: (vertebra index, phase 0..1 down its body) or (index, None) inside the disc under it; the
    sacrum counts as index 7"""
    y = _YTOP + z * (_YBOT - _YTOP)
    for i in range(7):
        ya = _CH0[i]['c'][1] - HB[i] / 2; yb = _CH0[i]['c'][1] + HB[i] / 2
        if y < ya:
            return (max(i - 1, 0), None)
        if y <= yb:
            return (i, (y - ya) / HB[i])
    if y < 0.12:
        return (6, None)
    return (7, min(1.0, (y - 0.12) / 1.1))


def spine_x(z):
    """how far forward the spine sits at that level (units, + = toward the back), from the same chain"""
    y = _YTOP + z * (_YBOT - _YTOP)
    ys = [p['c'][1] for p in _CH0] + [0.5, 1.4]; xs = [p['c'][0] for p in _CH0] + [0.25, 0.7]
    return float(np.interp(y, ys, xs))


# ============================================================ rooms and the finish ================================
def _dark_bg(c, t, cx=W / 2, cy=H * 0.46):
    """the dark blue grey teaching background of the story (the reading room's dark), with a cool pool of light"""
    def d(k):
        sh = skia.GradientShader.MakeRadial(skia.Point(cx, cy), W * 0.72, [C((36, 50, 78)), C((20, 28, 46)), C((9, 12, 22))], [0, .5, 1])
        k.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Shader=sh))
        k.drawCircle(cx, cy, 420, P((70, 110, 170), 34, MaskFilter=blur(220), BlendMode=skia.BlendMode.kScreen))
        fin.lgrad(k, (0, 820, W, H), (6, 8, 16), (6, 8, 16), a=0)
        sh2 = skia.GradientShader.MakeLinear([skia.Point(0, 760), skia.Point(0, H)], [C((4, 6, 14), 0), C((4, 6, 14), 150)])
        k.drawRect(skia.Rect(0, 760, W, H), skia.Paint(Shader=sh2))
    c.drawImage(_cached(('dbg', int(cx), int(cy)), W, H, d), 0, 0)
    rs = np.random.default_rng(11)
    for k in range(16):
        x = (rs.uniform(0, W) + t * rs.uniform(3, 9)) % W; y = rs.uniform(60, H - 60) + 10 * math.sin(t * 0.4 + k)
        c.drawCircle(x, y, rs.uniform(1.2, 2.8), P((160, 190, 240), 26 + 16 * math.sin(t * 0.8 + k * 1.7)))


def _finish(c, t, vig=0.16):
    fin.finish(c, t, vig=vig, warm=6)


# ============================================================ the teaching spine (belt, slabs) ====================
BONE, BONE_D = (240, 230, 208), (198, 184, 160)
BONP, BONP_D = (220, 208, 186), (172, 160, 142)
DISCC, DISCL = (104, 142, 196), (150, 184, 228)
SIL, SILR = (30, 42, 66), (74, 98, 140)


def _in(c, p):
    c.save(); c.translate(float(p['c'][0]), float(p['c'][1])); c.rotate(-p['a'])


def _two(c, path, lo, hi, dx=-.06, dy=-.07, rim=True):
    c.drawPath(path, P(lo))
    c.save(); c.clipPath(path, True); c.translate(dx, dy); c.drawPath(path, P(hi))
    if rim:
        c.translate(-dx * 1.6, -dy * 1.6); c.drawPath(path, SP((255, 252, 240), .035, 130))
    c.restore()


def _vert(c, i, dim=0.0):
    _two(c, POST[i], mixc(BONP_D, INK, dim), mixc(BONP, INK, dim), -.05, -.06)
    _two(c, BODY[i], mixc(BONE_D, INK, dim), mixc(BONE, INK, dim))


def _disc(c, pa, pb, ia, ib):
    a0 = _loc(pa, -DB[ia] / 2 + .07, HB[ia] / 2 - .05); a1 = _loc(pa, DB[ia] / 2 - .07, HB[ia] / 2 - .05)
    if ib is None:
        b0 = _loc(pb, -.6, .02); b1 = _loc(pb, .6, .02)
    else:
        b0 = _loc(pb, -DB[ib] / 2 + .07, -HB[ib] / 2 + .05); b1 = _loc(pb, DB[ib] / 2 - .07, -HB[ib] / 2 + .05)
    fa = _uv(pa['a'] + 90) * 0.07                    # toward the front
    p = skia.Path(); p.moveTo(*a0); p.lineTo(*a1)
    p.quadTo((a1[0] + b1[0]) / 2 - fa[0], (a1[1] + b1[1]) / 2 - fa[1], *b1); p.lineTo(*b0)
    p.quadTo((a0[0] + b0[0]) / 2 + fa[0], (a0[1] + b0[1]) / 2 + fa[1], *a0); p.close()
    c.drawPath(p, P(DISCC))
    c.save(); c.clipPath(p, True); c.translate(-.03, -.07); c.drawPath(p, P(DISCL)); c.restore()


def crack_tri(ch):
    p = ch[FXI]
    return p['hinge'], _loc(p, TIPX[FXI] + .04, YC * HB[FXI]), _loc(p['up'], TIPX[FXI] + .04, YC * HB[FXI])


def draw_spine(c, ch, th=0.0, hl=0.0, pelvis=1.0):
    """the column in the house flat style; the canvas is already in spine units with the sacrum's top at 0, 0"""
    if pelvis > 0.01:
        _two(c, HIP, (70, 80, 108), (96, 108, 138), -.08, -.09, False)
        c.drawOval(skia.Rect(-2.25, 3.25, -.75, 4.2), P((34, 46, 72)))
        c.drawCircle(HJ[0], HJ[1], .84, P((56, 66, 94))); c.drawCircle(HJ[0] - .04, HJ[1] - .04, .66, P((128, 138, 164))); c.drawCircle(HJ[0] - .16, HJ[1] - .16, .4, P((150, 160, 184)))
    _in(c, SACP); _two(c, SACRUM, BONE_D, mixc(BONE, BONE_D, .25), -.07, -.06)
    for k in (.86, 1.58, 2.2):
        c.drawLine(-.3 + k * .16, k, .6 + k * .1, k - .06, SP(BONE_D, .035, 170))
    c.restore()
    for i in range(7):
        pa = ch[i]
        pb = SACP if i == 6 else (ch[i + 1].get('up', ch[i + 1]) if i + 1 == FXI else ch[i + 1])
        _disc(c, pa, pb, i, None if i == 6 else i + 1)
    for i in range(6, -1, -1):
        p = ch[i]
        if i == FXI and th > 0.05:
            yc = YC * HB[i]
            _in(c, p); c.clipRect(skia.Rect(-4, yc, 4, 4), True); _vert(c, i); c.restore()
            _in(c, p['up']); c.clipRect(skia.Rect(-4, -4, 4, yc), True); _vert(c, i); c.restore()
        else:
            _in(c, p); _vert(c, i); c.restore()
    if th > 0.05:
        hg, b0, b1 = crack_tri(ch)
        tri = poly([tuple(hg), b0, b1])
        c.drawPath(tri, P((8, 10, 18), 235))
        if hl > 0.01:
            gl_ = SP(AMB, .09, 170 * hl); gl_.setMaskFilter(blur(.09)); gl_.setBlendMode(skia.BlendMode.kScreen); c.drawPath(tri, gl_)
            c.drawPath(tri, P(AMB, 22 * hl, BlendMode=skia.BlendMode.kScreen))
            c.drawLine(hg[0], hg[1], b0[0], b0[1], SP(AMB, .035, 255 * hl)); c.drawLine(hg[0], hg[1], b1[0], b1[1], SP(AMB, .035, 255 * hl))


def torso_path(ch, ext):
    seq = list(reversed(ext)) + [(p.get('up', p) if p['i'] == FXI else p) for p in ch]
    fr, bk = [], []
    n = len(seq); fold = min(1.0, max(0.0, (ch[0]['a'] - ANG[0]) / 50.0))
    for k, p in enumerate(seq):
        f = _uv(p['a'] + 90); u = k / (n - 1)
        fo = 4.25 + 0.45 * math.sin(math.pi * min(1, u * 1.1)) - 1.7 * fold * sm((u - .2) / .8); bo = 3.05 - 0.75 * sm((u - .78) / .22)
        if k < n - 3 and k % 2 == 0:
            fr.append(tuple(p['c'] + f * fo))
        bk.append(tuple(p['c'] - f * bo))
    tp_ = seq[0]; cap = tuple(tp_['c'] + _uv(tp_['a']) * 1.5)
    pts = fr + [(-4.3, 1.5), (-2.4, 3.4), (1.2, 3.5), (2.2, 1.6)] + bk[::-1] + [cap]
    return spath(pts, True, .9)


def _capsule(a, b, ra, rb):
    a = np.array(a, float); b = np.array(b, float); d = b - a; L = np.hypot(*d); n = np.array([-d[1], d[0]]) / L
    p = skia.Path(); p.moveTo(*(a + n * ra)); p.lineTo(*(b + n * rb)); p.lineTo(*(b - n * rb)); p.lineTo(*(a - n * ra)); p.close()
    pa = skia.Path(); pa.addCircle(a[0], a[1], ra); pb = skia.Path(); pb.addCircle(b[0], b[1], rb)
    return [p, pa, pb]


def draw_person(c, ch, ext, stand=0.0, seat=1.0, belt=1.0, F=0.0, U=62.0):
    """the seated (stand = 0) or standing (1) outline around the spine, the car seat and the lap belt (unit canvas)"""
    if seat > 0.01:
        c.saveLayerAlpha(skia.Rect(-8, -11, 5.4, 6.6), int(255 * seat))
        sb = spath([(2.5, 4.9), (2.75, -3.0), (3.5, -9.6), (4.3, -10.4), (5.0, -9.7), (4.6, -3.0), (4.1, 4.9)], True, .7)
        c.drawPath(sb, P((22, 28, 46))); c.save(); c.clipPath(sb, True); c.translate(.22, 0); c.drawPath(sb, P((15, 19, 33))); c.restore()
        cu = rr(-7.6, 4.52, 4.3, 6.3, .5)
        c.drawRRect(cu, P((22, 28, 46))); c.drawRRect(rr(-7.4, 4.52, 4.1, 4.74, .1), P((46, 58, 88)))
        c.restore()
    ang = math.radians(90 * stand)
    d = np.array([-math.cos(ang), math.sin(ang)]); hj = np.array(HJ); knee = hj + d * 6.3
    shapes = [torso_path(ch, ext)] + _capsule(hj + (.35, .2), knee, 1.95, 1.4) + _capsule(knee, knee + np.array([0.12 * (1 - stand), 6.5]), 1.3, .9)
    bt = skia.Path(); bt.addCircle(.25, 2.62, 1.98); shapes.append(bt)
    # neck and head above the shoulders, and the near arm: on the lap when seated, thrown forward in the fold, hanging when standing
    tp_ = ext[-1]; up = _uv(tp_['a']); fw = _uv(tp_['a'] + 90)
    shapes += _capsule(tp_['c'] + up * .5, tp_['c'] + up * 4.0 + fw * .5, 2.0, 1.8)
    hd = skia.Path(); hd.addOval(skia.Rect(-3.4, -4.1, 3.4, 4.1)); hc = tp_['c'] + up * 6.6 + fw * 1.0
    hd.transform(skia.Matrix.RotateDeg(-tp_['a']).postTranslate(float(hc[0]), float(hc[1]))); shapes.append(hd)
    sh_ = ext[-2]['c'] + fw * .9
    aa = math.radians(tp_['a'] + 6 + 34 * F); el = sh_ + np.array([-math.sin(aa), math.cos(aa)]) * 10.0
    tg = np.array([-6.4 - 4.5 * F, .3 - 5.0 * F]) * (1 - stand) + (el + np.array([-.6, 9.0])) * stand
    dv = tg - el; hn = el + dv / max(1e-6, np.hypot(*dv)) * min(9.2, np.hypot(*dv))
    arm = _capsule(sh_, el, 1.6, 1.3) + _capsule(el, hn, 1.25, .95)
    hp = skia.Path(); hp.addCircle(float(hn[0]) - .5, float(hn[1]) + .2, 1.1); arm.append(hp)
    for pas in (0, 1):
        for k, s in enumerate(shapes):
            col = SILR if pas == 0 else SIL
            pt = SP(col, .13) if pas == 0 else P(col)
            c.drawPath(s, pt)
    if stand < .98:
        if stand > .02:
            c.saveLayerAlpha(None, int(255 * (1 - stand)))
        for pas in (0, 1):
            for s in arm:
                c.drawPath(s, SP(SILR, .13) if pas == 0 else P((34, 47, 74)))
        if stand > .02:
            c.restore()
    # a soft inner light so the outline is not one flat tone
    c.save(); c.clipPath(shapes[0], True)
    gx, gy = float(ch[3]['c'][0]) - 1.2, float(ch[3]['c'][1])
    c.drawCircle(gx, gy, 5.5, skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeRadial(skia.Point(gx, gy), 5.5, [C((70, 100, 150), 70), C((70, 100, 150), 0)])))
    c.restore()
    return shapes


def draw_belt(c, a=1.0, F=0.0):
    if a <= 0.01:
        return
    c.saveLayerAlpha(skia.Rect(-4, 0, 3.4, 5.2), int(255 * a))
    A = (2.35, 4.3); Lp = (-3.05 - .12 * F, .62 + .1 * F)
    p = skia.Path(); p.moveTo(*A); p.quadTo(-.4, 2.0 + .15 * F, *Lp)
    c.drawPath(p, SP((0, 0, 0), .5, 70)); c.drawPath(p, SP((86, 96, 122), .4)); c.drawPath(p, SP((122, 134, 164), .3)); c.drawPath(p, SP((98, 108, 136), .2))
    m = skia.PathMeasure(p, False); L = m.getLength()
    for k in range(3, 30):
        pos, tan = m.getPosTan(L * k / 30)
        c.drawLine(pos.x() - tan.y() * .13, pos.y() + tan.x() * .13, pos.x() + tan.y() * .13, pos.y() - tan.x() * .13, SP((80, 90, 116), .03, 150))
    pos, tan = m.getPosTan(L * .16)
    c.save(); c.translate(pos.x(), pos.y()); c.rotate(math.degrees(math.atan2(tan.y(), tan.x())))
    c.drawRRect(rr(-.5, -.3, .42, .3, .09), P((50, 56, 74))); c.drawRRect(rr(-.5, -.3, .42, -.06, .09), P((74, 82, 104)))
    c.drawRRect(rr(-.22, -.14, .2, .12, .05), P((200, 84, 70))); c.drawRRect(rr(.36, -.22, .78, .22, .06), P((168, 176, 194))); c.drawRRect(rr(.5, -.1, .7, .1, .03), P((98, 108, 136)))
    c.restore()
    c.drawCircle(Lp[0], Lp[1], .2, P((98, 108, 136)))
    c.restore()


CAM_W = (62.0, 1190.0, 690.0)


def cam_close():
    ch, _ = chain(0, TH0); c1 = ch[FXI]['c']; U = 96.0
    return (U, 700 - c1[0] * U, 500 - c1[1] * U)


def _cam(u):
    a, b = CAM_W, cam_close()
    return tuple(_lp(a[k], b[k], u) for k in range(3))


def spine_scene(c, t, F, th, cam, hl=0.0, stand=0.0, seat=1.0, beltA=1.0):
    """everything of the side view teaching picture except its labels; returns (chain, shapes)"""
    U, ox, oy = cam
    ch, ext = chain(F, th)
    c.save(); c.translate(ox, oy); c.scale(U, U)
    shapes = draw_person(c, ch, ext, stand, seat, beltA, F, U)
    sh = P((0, 0, 0), 95, MaskFilter=blur(.13))
    for i in range(7):
        p = ch[i].get('up', ch[i]) if th > 0.05 else ch[i]
        _in(c, p); c.translate(.16, .2); c.drawPath(POST[i], sh); c.drawPath(BODY[i], sh); c.restore()
    draw_spine(c, ch, th, hl, pelvis=0.75)
    draw_belt(c, beltA, F)
    c.restore()
    return ch, shapes


def _scr(cam, p):
    return (cam[1] + p[0] * cam[0], cam[2] + p[1] * cam[0])


def _level_line(c, x0, x1, y, u):
    """a small level: a line with a vial whose bubble sits in the middle (the line and the vial come on together)"""
    if u <= 0.01:
        return
    a = sm(u / .5); xe = _lp(x0 + 150, x1, sm(u))
    c.drawLine(x0, y, xe, y, SP(CREAM, 5, 240 * a))
    cx = (x0 + x1) / 2
    c.drawRRect(rr(cx - 86, y - 66, cx + 86, y - 20, 23), P((20, 28, 46), 240 * a)); c.drawRRect(rr(cx - 86, y - 66, cx + 86, y - 20, 23), SP(CREAM, 3.5, 255 * a))
    c.drawRRect(rr(cx - 70, y - 56, cx + 70, y - 30, 13), P((120, 190, 170), 130 * a))
    c.drawLine(cx - 24, y - 58, cx - 24, y - 28, SP(CREAM, 2.5, 220 * a)); c.drawLine(cx + 24, y - 58, cx + 24, y - 28, SP(CREAM, 2.5, 220 * a))
    c.drawOval(skia.Rect(cx - 17, y - 53, cx + 17, y - 33), P((236, 250, 244), 255 * a))


def belt(c, t, ta, tb, t_level):
    T = max(2.0, t_level - ta)
    tf0, tf1 = ta + 0.30 * T, ta + 0.56 * T
    back = _e(t, t_level, t_level + 1.5)
    uf = _u(t, tf0, tf1); F = (1 - (1 - uf) ** 2.2) * (1 - back)
    F += 0.02 * math.sin((t - tf1) * 9) * math.exp(-max(0, t - tf1) * 2.5) * (1 if t > tf1 else 0) * (1 - back)
    broke = _e(t, tf0 + 0.42 * (tf1 - tf0), tf1)
    th = broke * _lp(TH1, TH0, back)
    cam = _cam(_e(t, t_level + 0.2, t_level + 1.9))
    _dark_bg(c, t, 1000, 480)
    ch, _ = spine_scene(c, t, F, th, cam, hl=broke * (0.75 + 0.25 * math.sin(t * 2.2)), stand=back, seat=1 - _e(t, t_level, t_level + 0.9), beltA=1 - _e(t, t_level, t_level + 0.9))
    la = _e(t, ta, ta + 0.45) * (1 - _e(t, tf0 - 0.5, tf0 - 0.1))
    if la > 0.01:
        d = _scr(cam, ch[4]['c'])
        label(c, 'vertebra', d[0] - 330, d[1] - 150, CREAM, 50, la, dot=(d[0] - 10, d[1]), align='right')
    lv = _u(t, t_level + 1.3, t_level + 2.0)
    if lv > 0:
        hg, b0, b1 = crack_tri(ch); tip = _scr(cam, b0)
        _level_line(c, tip[0] + 36, tip[0] + 400, (tip[1] + _scr(cam, b1)[1]) / 2, lv)
    _finish(c, t)


# ============================================================ the transverse CT slices =============================
NS = 72                                   # slice positions between z = 0 and z = 1
AXW, AXH, AXS = 800, 560, 63.0            # a slice is painted at this size (pixels per unit)
AXC = (400.0, 268.0)


def G(g, a=255, **k):
    return P((g, g, g), a, **k)


def _sup(a, b, n1=2.35, n2=3.2, N=84, cy=0.0):
    pts = []
    for k in range(N):
        ph = 2 * math.pi * k / N; cs, sn = math.cos(ph), math.sin(ph); n = n1 if sn < 0 else n2
        pts.append((a * math.copysign(abs(cs) ** (2 / n), cs), cy + b * math.copysign(abs(sn) ** (2 / n), sn)))
    return poly(pts)


def _mir(pts):
    return list(pts) + [(-x, y) for x, y in reversed(pts) if abs(x) > 1e-6]


# the vertebra seen from above: origin on the back wall of the body, +y toward the back, x = the patient's left
AX_OUT_PTS = _mir([(0, -1.22), (.45, -1.17), (.76, -.92), (.82, -.55), (.72, -.22), (.62, -.02), (.72, .16), (1.05, .14), (1.48, .24),
                   (1.50, .40), (1.02, .42), (.80, .52), (.78, .72), (.55, .84), (.26, .98), (.15, 1.30), (.17, 1.62), (0, 1.78)])
AX_OUT = spath(AX_OUT_PTS, True, .8)
AX_BODY = spath(_mir([(0, -1.22), (.45, -1.17), (.76, -.92), (.82, -.55), (.72, -.22), (.45, -.04), (0, .02)]), True, .8)
AX_ARCH = spath(_mir([(0, .68), (.34, .72), (.60, .50), (.88, .54), (.94, .80), (.6, .95), (.26, 1.02), (.15, 1.3), (.17, 1.62), (0, 1.78)]), True, .8)
AX_CANAL_PTS = [(0, .03), (.3, .08), (.42, .3), (.3, .6), (0, .69), (-.3, .6), (-.42, .3), (-.3, .08)]
AX_CANAL = spath(AX_CANAL_PTS, True, .9)
AX_SAC = spath(_mir([(0, -1.1), (.6, -1.05), (1.5, -.8), (2.3, -.3), (2.4, .3), (1.7, .75), (.8, .9), (.3, 1.1), (.1, 1.4), (0, 1.45)]), True, .8)

_rs = np.random.default_rng(3)
_LOOPS = []
for _gy in (-2.7, -1.95, -1.2, -.45):
    for _gx in np.linspace(-3.6, 3.6, 7):
        _LOOPS.append(dict(x=_gx + _rs.uniform(-.3, .3), y=_gy + _rs.uniform(-.25, .25), f=_rs.uniform(1.6, 3.4, 3), p=_rs.uniform(0, 1, 4),
                           r=_rs.uniform(.34, .52), kind=int(_rs.choice(3, p=[.5, .2, .3]))))
_VES = [dict(x=_rs.uniform(-3.2, 3.2), y=_rs.uniform(-2.7, -.2), dx=_rs.uniform(-1.6, 1.6), dy=_rs.uniform(-1, 1), f=_rs.uniform(2, 5), p=_rs.uniform(0, 1),
             r=_rs.uniform(.045, .085), g=int(_rs.uniform(140, 180))) for _ in range(26)]
_NOISE = {}


def _noise_fields():
    if not _NOISE:
        rs = np.random.default_rng(21)
        for name, div in (('lf', 9), ('mf', 3)):
            a = rs.normal(128, 46, (AXH // div + 2, AXW // div + 2)).clip(0, 255).astype(np.uint8)
            im = skia.Image.fromarray(np.ascontiguousarray(np.dstack([a, a, a, np.full_like(a, 255)])), colorType=skia.kRGBA_8888_ColorType)
            s = _surf(AXW, AXH); s.getCanvas().drawImageRect(im, skia.Rect(0, 0, AXW, AXH), CUBIC)
            _NOISE[name] = (s.makeImageSnapshot().toarray()[:, :, 1].astype(np.float32) - 128) / 46
        _NOISE['fine'] = [np.random.default_rng(40 + k).normal(0, 1, (AXH, AXW)).astype(np.float32) for k in range(5)]
    return _NOISE


def _grain(arr, seed, body=5.5, air=1.6, lf=6.0, mf=4.0, tint=(.93, .97, 1.0)):
    """the CT look: soft tissue texture inside the body, quantum noise everywhere, a cool grey tint"""
    n = _noise_fields(); h, w = arr.shape
    g = arr.astype(np.float32); m = np.clip((g - 10) / 14, 0, 1)
    sx = (seed * 37) % AXW; sy = (seed * 53) % AXH
    lfn = np.roll(np.roll(n['lf'], sx, 1), sy, 0); mfn = np.roll(np.roll(n['mf'], -sy, 1), sx, 0); fn = np.roll(n['fine'][seed % 5], sx, 1)
    if (h, w) != (AXH, AXW):
        ry = np.arange(h) % AXH; rx = np.arange(w) % AXW
        lfn = lfn[np.ix_(ry, rx)]; mfn = mfn[np.ix_(ry, rx)]; fn = fn[np.ix_(ry, rx)]
    g = g + m * (lfn * lf + mfn * mf + fn * body) + (1 - m) * fn * air
    g = np.clip(g, 0, 255)
    out = np.empty((h, w, 4), np.uint8)
    out[:, :, 0] = g * tint[0]; out[:, :, 1] = g * tint[1]; out[:, :, 2] = g * tint[2]; out[:, :, 3] = 255
    sf = _surf(w, h); sf.getCanvas().drawImage(skia.Image.fromarray(out, colorType=skia.kRGBA_8888_ColorType), 0, 0)
    return sf.makeImageSnapshot()


def _trunk(z):
    waist = math.sin(math.pi * min(1, max(0, (z - .15) / .6)))
    hips = sm((z - .72) / .28)
    return 5.6 - .42 * waist + .45 * hips, 3.85 - .22 * waist + .1 * hips


def ax_yv(z):
    return 1.45 + 0.6 * (spine_x(z) - spine_x(ZCRACK))


def _ax_vert(c, ph, soft=False):
    i, p = ph
    if i == 7:
        c.drawPath(AX_SAC, G(242)); c.save(); c.translate(0, -.02); c.scale(.9, .84); c.drawPath(AX_SAC, G(206)); c.restore()
        c.drawOval(skia.Rect(-.3, .25, .3, .62), G(62)); c.drawOval(skia.Rect(-.16, .33, .16, .55), G(96))
        return
    wb = .62 if p is None else max(.62, min(1.0, p / .07, (1 - p) / .07))
    wp = 0.0 if p is None else sm((p - .03) / .1) * (1 - sm((p - .52) / .12))
    c.save(); c.translate(0, -.6); c.scale(1.04, 1.04); c.translate(0, .6); c.drawPath(AX_BODY, G(120)); c.restore()
    bp = dict(MaskFilter=blur(.028)) if soft else {}
    c.drawPath(AX_ARCH, G(232 if soft else 244, **bp))
    if wp > 0.01:
        c.drawPath(AX_OUT, G(228 if soft else 246, 255 * wp, **bp))
    if wb > 0.01:
        c.drawPath(AX_BODY, G(250, 255 * wb))
        c.save(); c.translate(0, -.6); c.scale(.88, .86); c.translate(0, .6); c.drawPath(AX_BODY, G(210, 255 * wb)); c.restore()
        c.drawOval(skia.Rect(-.5, -1.0, .5, -.25), G(200, 120 * wb, MaskFilter=blur(.12)))
    c.drawPath(AX_CANAL, G(62)); c.drawOval(skia.Rect(-.25, .12, .25, .58), G(98))
    if p is None or wp < .5:
        for sx in (-1, 1):
            c.drawCircle(sx * .58, .2, .09, G(104))
    if soft:
        for sx in (-1, 1):
            c.drawOval(skia.Rect(sx * .62 - .2, .0, sx * .62 + .2, .34), G(170, 70, MaskFilter=blur(.06)))


def _loop_pos(L, z, a, b, yv):
    x = L['x'] + .55 * math.sin(2 * math.pi * (z * L['f'][0] + L['p'][0])); y = L['y'] + .45 * math.cos(2 * math.pi * (z * L['f'][1] + L['p'][1]))
    env = min(1.0, max(0.0, math.sin(2 * math.pi * (z * L['f'][2] * .8 + L['p'][2])) * 1.5 + .62))
    if abs(x) < 2.5 and y > yv - 2.5:
        y = yv - 2.5 - .2 * abs(math.sin(L['p'][3] * 9))
    ea, eb = a - 1.85, b - 1.5; q = math.hypot(x / ea, (y + .35) / eb)
    if q > 1:
        x /= q; y = (y + .35) / q - .35
    if x < -.3:
        env *= sm((z - .2) / .13)
    if x > 1.2 and y < -.3:
        env *= sm((z - .08) / .1)
    env *= 1 - .6 * sm((z - .86) / .14)
    return x, y, env


def _ax_paint(c, z, soft=False):
    a, b = _trunk(z); yv = ax_yv(z); ph = vphase(z)
    c.drawColor(skia.ColorBLACK)
    c.save(); c.translate(*AXC); c.scale(AXS, AXS)
    # the table under the back
    tp = skia.Path(); tp.moveTo(-5.4, b + .05); tp.quadTo(0, b + .62, 5.4, b + .05)
    c.drawPath(tp, SP((92, 92, 92), .09)); c.save(); c.translate(0, .3); c.drawPath(tp, SP((46, 46, 46), .05)); c.restore()
    skin = _sup(a, b); c.drawPath(skin, G(128)); c.drawPath(_sup(a - .07, b - .07), G(58))
    wall = _sup(a - .62, b - .46); c.drawPath(wall, G(113))
    cav = _sup(a - .93, b - .76, cy=-.02); c.drawPath(cav, G(56))
    c.save(); c.clipPath(wall, True)
    for k in (.72, .82):
        c.drawPath(_sup(a - k, b - k * .76 + .06), SP((84, 84, 84), .025))
    c.restore()
    c.save(); c.clipPath(_sup(a - .3, b - .3), True)
    for sx in (-1, 1):
        c.save(); c.translate(sx * 1.42, -(b - .64) + .05); c.rotate(-sx * 4)
        c.drawOval(skia.Rect(-1.24, -.25, 1.24, .27), G(120)); c.drawOval(skia.Rect(-1.0, -.1, 1.0, .12), G(126)); c.restore()
    c.restore()
    c.drawLine(0, -(b - .5), 0, -(b - .82), SP((74, 74, 74), .05))
    c.save(); c.clipPath(cav, True)
    # liver (screen left = the patient's right), stomach and spleen: the highest levels only
    lv = 1 - sm((z - .09) / .15)
    if lv > 0.02:
        pts = [(-5.0, .3), (-4.9, -1.6), (-3.8, -2.9), (-1.8, -3.2), (-.2, -2.9), (.6, -2.3), (.2, -1.6), (-1.2, -1.3), (-1.9, -.2), (-2.3, 1.0), (-3.4, 1.7), (-4.5, 1.4)]
        k = .22 + .78 * lv; ax_, ay_ = -4.75, .35
        lp = spath([(ax_ + (x - ax_) * k, ay_ + (y - ay_) * k) for x, y in pts], True, 1.0)
        c.drawPath(lp, G(150))
        c.save(); c.clipPath(lp, True)
        for j in range(8):
            vx = -4.3 + 3.4 * ((j * .37 + z * 1.3) % 1) * k; vy = -2.4 + 3.2 * ((j * .61 + z * .9) % 1) * lv
            c.save(); c.translate(vx, vy); c.rotate(j * 47 + z * 200); c.drawOval(skia.Rect(-.3, -.09, .3, .09), G(186)); c.restore()
        c.restore()
    sp_ = 1 - sm((z - .07) / .14)
    if sp_ > 0.02:
        c.save(); c.translate(4.15, .55); c.rotate(-22); c.drawOval(skia.Rect(-.85 * sp_, -1.75 * sp_, .85 * sp_, 1.75 * sp_), G(154)); c.restore()
        st = skia.Rect(2.2 - 1.7 * sp_, -1.75 - 1.05 * sp_, 2.2 + 1.7 * sp_, -1.75 + 1.05 * sp_)
        c.drawOval(st, G(136)); st.inset(.12, .12); c.drawOval(st, G(92)); c.save(); c.clipRect(skia.Rect(-9, -9, 9, -1.95)); c.drawOval(st, G(6)); c.restore()
    # colon: up the patient's right, across the front, down the left; gas rises to the front (the top of the picture)
    for cx_, cy_, r_, e0, e1 in ((-4.2 + .2 * math.sin(z * 9), .05 + .3 * math.sin(z * 7), .64, .3, .97), (4.3 + .15 * math.sin(z * 8 + 1), .35 + .3 * math.cos(z * 6), .5, .2, .92)):
        ev = sm((z - e0) / .07) * (1 - sm((z - e1) / .07))
        if ev > 0.02:
            q = min(1.0, (a - 1.55) / abs(cx_)); cx_ *= q
            r = skia.Rect(cx_ - r_ * ev, cy_ - r_ * ev * .9, cx_ + r_ * ev, cy_ + r_ * ev * .9)
            c.drawOval(r, G(134)); r.inset(.08, .08); c.drawOval(r, G(78))
            for j in range(7):
                c.drawCircle(cx_ + r_ * .5 * math.sin(j * 2.4 + z * 30), cy_ + .1 + r_ * .4 * math.cos(j * 1.7 + z * 22), .08, G(112))
            c.save(); c.clipRect(skia.Rect(-9, -9, 9, cy_ - r_ * .25)); c.drawOval(r, G(5)); c.restore()
    tc = sm((z - .26) / .07) * (1 - sm((z - .46) / .07))
    if tc > 0.02:
        tp2 = spath([(-3.5, -1.9), (-2.3, -2.5), (-1.0, -2.3), (.2, -2.6), (1.4, -2.35), (2.5, -2.55), (3.4, -2.0)], False)
        c.drawPath(tp2, SP((134, 134, 134), .95 * tc)); c.drawPath(tp2, SP((80, 80, 80), .95 * tc - .17))
        c.save(); c.translate(0, -.2); c.drawPath(tp2, SP((5, 5, 5), .4 * tc)); c.restore()
    # small bowel loops that shift from slice to slice
    for L in _LOOPS:
        x, y, ev = _loop_pos(L, z, a, b, yv)
        if ev < 0.06:
            continue
        r = L['r'] * (.55 + .45 * ev); e = 1 + .7 * abs(math.sin(2 * math.pi * (z * L['f'][1] + L['p'][3])))
        c.save(); c.translate(x, y)
        if L['kind'] != 1:
            c.rotate(360 * L['p'][3] + 300 * z * (L['p'][0] - .5))
        ro = skia.Rect(-r * e, -r, r * e, r); c.drawOval(ro, G(133, 255 * min(1, ev * 1.6)))
        ri = skia.Rect(-r * e + .1, -r + .1, r * e - .1, r - .1)
        if L['kind'] == 0:
            c.drawOval(ri, G(100, 255 * ev))
            c.save(); c.clipRect(ri)
            for j in range(-3, 4):
                c.drawLine(j * r * e * .27, -r * .55, j * r * e * .27 + .04, r * .55, SP((116, 116, 116), .03, 90 * ev))
            c.restore()
        elif L['kind'] == 1:
            c.drawOval(ri, G(94, 255 * ev)); c.save(); c.clipRect(skia.Rect(-9, -9, 9, .08)); c.drawOval(ri, G(4, 255 * ev)); c.restore()
        else:
            c.drawOval(skia.Rect(-r * e * .5, -r * .3, r * e * .5, r * .3), G(118, 255 * ev))
        c.restore()
    for V in _VES:
        ev = math.sin(2 * math.pi * (z * V['f'] + V['p']))
        if ev > 0:
            x = V['x'] + V['dx'] * (z - .5); y = V['y'] + V['dy'] * (z - .5)
            if not (abs(x) < 2.2 and y > yv - 2.3):
                c.drawCircle(x, y, V['r'] * min(1, ev * 2), G(V['g']))
    # kidneys either side of the spine, in the upper lumbar levels
    for sx, zs in ((-1, .03), (1, 0.0)):
        kv = math.sin(math.pi * min(1, max(0, (z - .10 - zs) / .46))) ** .55 if .10 + zs < z < .56 + zs else 0
        if kv > 0.03:
            c.save(); c.translate(sx * 2.85, yv - .5); c.rotate(sx * 28)
            c.drawOval(skia.Rect(-1.15 * kv - .2, -1.4 * kv - .2, 1.15 * kv + .2, 1.4 * kv + .2), G(56))
            ko = skia.Rect(-.86 * kv, -1.16 * kv, .86 * kv, 1.16 * kv); c.drawOval(ko, G(186)); ko.inset(.17, .17); c.drawOval(ko, G(160))
            if kv > .5:
                hx = -sx * .98 * kv; q = (kv - .5) / .5
                c.drawOval(skia.Rect(hx - .6 * kv * q, -.52 * kv * q - .12, hx + .6 * kv * q, .52 * kv * q - .12), G(60))
                c.save(); c.translate(hx + sx * .2, -.14); c.rotate(-sx * 20); c.drawOval(skia.Rect(-.3 * q, -.09, .3 * q, .09), G(168)); c.restore()
            c.restore()
    c.restore()
    # the muscles of the back wall
    c.save(); c.clipPath(_sup(a - .5, b - .4), True)
    ps = .34 + .5 * sm((z - .3) / .45)
    for sx in (-1, 1):
        c.drawOval(skia.Rect(sx * 2.35 - .62, yv + .0, sx * 2.35 + .62, yv + .95), G(111))
        c.save(); c.translate(sx * 1.32, yv + 1.12); c.rotate(sx * 12)
        c.drawOval(skia.Rect(-1.22, -.72, 1.22, .76), G(116))
        for j in range(4):
            c.drawLine(-.8 + j * .45, -.3 + .1 * j, -.6 + j * .45, .3, SP((98, 98, 98), .03, 200))
        c.restore()
        c.drawOval(skia.Rect(sx * 1.2 - ps * .8, yv - .62 - ps, sx * 1.2 + ps * .8, yv - .62 + ps), G(116))
    # the great vessels just in front of the vertebral body: aorta on the patient's left (screen right)
    bf = sm((z - .72) / .08)
    for s2 in ((-1, 1) if bf > 0.02 else (0,)):
        c.drawCircle(.34 + s2 * .42 * bf, yv - 1.58 - .05 * bf, .36 - .1 * bf, G(214)); c.drawCircle(.34 + s2 * .42 * bf, yv - 1.58 - .05 * bf, .36 - .1 * bf, SP((150, 150, 150), .04))
    vf = sm((z - .78) / .08)
    for s2 in ((-1, 1) if vf > 0.02 else (0,)):
        c.drawOval(skia.Rect(-.6 + s2 * .45 * vf - .42 + .1 * vf, yv - 1.45 - .29, -.6 + s2 * .45 * vf + .42 - .1 * vf, yv - 1.45 + .29), G(172))
    c.save(); c.translate(0, yv); _ax_vert(c, ph, soft); c.restore()
    for k in range(3):
        ev = 1 - sm((z - (.30 - .09 * k)) / .07)
        if ev > 0.03:
            phi = math.radians(22 + 27 * k + 40 * z)
            for sx in (-1, 1):
                c.save(); c.translate(sx * (a - .78) * math.cos(phi), (b - .62) * math.sin(phi)); c.rotate(sx * (90 - math.degrees(phi)) * .9 + (0 if sx > 0 else 0))
                c.drawOval(skia.Rect(-.14, -.4 * ev, .14, .4 * ev), G(240)); c.drawOval(skia.Rect(-.05, -.24 * ev, .05, .24 * ev), G(218)); c.restore()
    il = sm((z - .8) / .14)
    if il > 0.02:
        for sx in (-1, 1):
            ip = skia.Path(); ip.moveTo(sx * 2.9, yv + 1.05); ip.quadTo(sx * 4.2, yv + .3, sx * 4.75, yv - 2.0)
            m = skia.PathMeasure(ip, False); seg = skia.Path(); m.getSegment(0, m.getLength() * (.3 + .7 * il), seg, True)
            c.drawPath(seg, SP((244, 244, 244), .36)); c.drawPath(seg, SP((204, 204, 204), .15))
            c.drawOval(skia.Rect(sx * 3.9 - .8 * il, yv + .5, sx * 3.9 + .8 * il, yv + 1.7), G(112))
    c.restore()
    c.restore()


def ax_slice(zi, soft=None, crop=None):
    """the painted slice number zi (0 .. NS - 1) as an image; soft = the crack's level (edges of the arch slightly blurred)"""
    zi = int(max(0, min(NS - 1, zi)))
    if soft is None:
        soft = (zi == ZI_CRACK)
    key = ('ax', zi, soft)
    im = _CACHE.get(key)
    if im is None:
        s = _surf(AXW, AXH); _ax_paint(s.getCanvas(), zi / (NS - 1), soft)
        s2 = _surf(AXW, AXH); s2.getCanvas().drawImage(s.makeImageSnapshot(), 0, 0, LIN, skia.Paint(ImageFilter=skia.ImageFilters.Blur(.85, .85)))
        im = _grain(s2.makeImageSnapshot().toarray()[:, :, 1], zi); _CACHE[key] = im
    return im


ZI_CRACK = int(round(ZCRACK * (NS - 1)))


def ax_crop(zi, soft, src, w, h):
    """a part of a slice (src = x, y, w, h in slice pixels) painted fresh at w x h, so a close view stays sharp"""
    key = ('axc', zi, soft, src, w, h); im = _CACHE.get(key)
    if im is None:
        k = w / src[2]; s = _surf(w, h); cv = s.getCanvas(); cv.scale(k, k); cv.translate(-src[0], -src[1]); _ax_paint(cv, zi / (NS - 1), soft)
        s2 = _surf(w, h); s2.getCanvas().drawImage(s.makeImageSnapshot(), 0, 0, LIN, skia.Paint(ImageFilter=skia.ImageFilters.Blur(.9 * k * .6, .9 * k * .6)))
        im = _grain(s2.makeImageSnapshot().toarray()[:, :, 1], zi, body=4.5); _CACHE[key] = im
    return im


# ============================================================ the monitor ==========================================
MON = (40.0, 22.0, 1880.0, 1058.0)


def _screen(rect):
    x0, y0, x1, y1 = rect; b = max(18.0, (x1 - x0) * 0.017)
    return (x0 + b, y0 + b, x1 - b, y1 - b * 1.5)


def _room(k, glow=None):
    sh = skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(0, H)], [C((17, 23, 38)), C((9, 12, 22))])
    k.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Shader=sh))


def _mon_draw(k, rect):
    x0, y0, x1, y1 = rect; sx0, sy0, sx1, sy1 = _screen(rect); r = (x1 - x0) * 0.016
    k.drawRRect(rr(x0 - 6, y0 - 6, x1 + 6, y1 + 6, r + 10), P((74, 124, 196), 110, MaskFilter=blur(46), BlendMode=skia.BlendMode.kScreen))
    k.drawRRect(rr(x0, y0, x1, y1, r), P((15, 18, 27)))
    k.drawRRect(rr(x0 + 3, y0 + 3, x1 - 3, y1 - 3, r - 2), skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeLinear([skia.Point(0, y0), skia.Point(0, y1)], [C((30, 36, 52)), C((17, 21, 32))])))
    k.drawRRect(rr(x0 + 8, y0 + 4, x1 - 8, y0 + 7, 2), P((120, 140, 180), 70))
    k.drawRRect(rr(sx0 - 4, sy0 - 4, sx1 + 4, sy1 + 4, 8), P((8, 10, 16)))
    sh = skia.GradientShader.MakeRadial(skia.Point((sx0 + sx1) / 2, (sy0 + sy1) / 2), (sx1 - sx0) * .62, [C((9, 13, 22)), C((3, 4, 8))])
    k.drawRRect(rr(sx0, sy0, sx1, sy1, 5), skia.Paint(AntiAlias=True, Shader=sh))
    lx, ly = x1 - (x1 - sx1) * 2.2, y1 - (y1 - sy1) * .5
    k.drawCircle(lx, ly, 9, P((110, 190, 255), 150, MaskFilter=blur(6))); k.drawCircle(lx, ly, 3.2, P((170, 220, 255)))
    for j in range(3):
        k.drawRRect(rr(lx - 60 - j * 26, ly - 2.5, lx - 44 - j * 26, ly + 2.5, 2), P((44, 52, 72)))


def monitor(c, t, rect=MON, room=True):
    """the dark bezel and the lit screen; returns the screen rectangle"""
    def d(k):
        if room:
            _room(k)
        else:
            k.clear(0)
        _mon_draw(k, rect)
    c.drawImage(_cached(('mon', rect, room), W, H, d), 0, 0)
    return _screen(rect)


def glass(c, t, rect=MON, a=1.0):
    """the screen's glass over the picture: a faint slanted reflection that drifts, a warm lamp ghost, darker edges"""
    sx0, sy0, sx1, sy1 = _screen(rect); w = sx1 - sx0; h = sy1 - sy0

    def d(k):
        k.clear(0)
        for off, wd, al in ((.2, .16, 15), (.44, .05, 9), (.8, .22, 10)):
            xa = 80 + w * off; pts = [skia.Point(xa, 0), skia.Point(xa + w * wd, w * wd * .35)]
            shd = skia.GradientShader.MakeLinear(pts, [C((190, 215, 255), 0), C((190, 215, 255), al), C((190, 215, 255), 0)], [0, .5, 1], skia.TileMode.kClamp)
            k.drawRect(skia.Rect(0, 0, w + 160, h), skia.Paint(Shader=shd))
        k.drawCircle(80 + w * .9, w * .07, w * .1, P((255, 196, 130), 14, MaskFilter=blur(w * .05)))
    im = _cached(('glass', int(w), int(h)), w + 160, h, d)
    c.save(); c.clipRect(skia.Rect(sx0, sy0, sx1, sy1))
    c.drawImage(im, int(sx0 - 80 + 40 * math.sin(t * 0.13)), int(sy0), skia.SamplingOptions(), skia.Paint(Alphaf=a))
    c.restore()


def _scrollbar(c, rect, u, n=NS):
    sx0, sy0, sx1, sy1 = _screen(rect); x = sx1 - 52; y0, y1 = sy0 + 90, sy1 - 90
    c.drawRRect(rr(x - 4, y0, x + 4, y1, 4), P((30, 40, 60)))
    for k in range(25):
        yy = y0 + (y1 - y0) * k / 24
        c.drawLine(x - 20, yy, x - (11 if k % 4 else 6) - 20 + 14, yy, SP((54, 70, 100), 2))
    th = 96; yt = y0 + (y1 - y0 - th) * u
    c.drawRRect(rr(x - 9, yt - 4, x + 9, yt + th + 4, 9), P((90, 150, 230), 70, MaskFilter=blur(10)))
    c.drawRRect(rr(x - 6, yt, x + 6, yt + th, 6), P((140, 184, 240)))
    c.drawRRect(rr(x - 6, yt, x - 1, yt + th, 3), P((182, 212, 250)))


def _show(c, im, cx, cy, w, h, a=1.0, src=None, r=6):
    d = skia.Rect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
    c.save(); c.clipRRect(skia.RRect.MakeRectXY(d, r, r), True)
    pt = skia.Paint(Alphaf=a)
    if src is None:
        c.drawImageRect(im, d, LIN, pt)
    else:
        c.drawImageRect(im, skia.Rect(*src), d, LIN, pt)
    c.restore()


def monitor_axial(c, t, ta, tb, z0=0.35, z1=0.75, label=None):
    u = _u(t, ta, tb); u = .8 * u + .2 * sm(u); z = _lp(z0, z1, u)
    zi = int(round(z * (NS - 1)))
    monitor(c, t)
    cy = 600 if label else 540; wd = 1110 if label else 1240
    im = ax_slice(zi)
    _show(c, im, W / 2 - 30, cy, wd, wd * AXH / AXW)
    _scrollbar(c, MON, zi / (NS - 1))
    if label:
        pill(c, label, W / 2 - 30, 124, COOL, 60, _e(t, ta, ta + .4), fill=(10, 16, 30), kind='semi', pad=38)
    glass(c, t)
    _finish(c, t, .12)


# ============================================================ the sagittal CT image ================================
SGU = 74.0
_XF = min(p['c'][0] - p['d'] / 2 for p in _CH0); _XB = max(_CH0[i]['c'][0] + TIPX[i] for i in range(7))
SGOX = (2.5 - _XF) * SGU; SGOY = (.35 - _YTOP) * SGU
SGW = int((_XB + 1.3 - _XF + 2.5) * SGU); SGH = int((1.95 - _YTOP + .35) * SGU)


def _cortex(c, path, inner, outer, w):
    c.drawPath(path, G(inner)); c.save(); c.clipPath(path, True); c.drawPath(path, SP((outer, outer, outer), w * 2)); c.restore()


def _sag_paint(c):
    ch, ext = chain(0, 0)
    t10 = dict(ext[0], i=0, d=DB[0]); t9 = dict(ext[1], i=0, d=DB[0])
    seq = [t9, t10] + ch + [dict(c=np.array([.42, .8]), a=AS + 4, d=1.0, i=6, tip=1.25), dict(c=np.array([1.0, 2.6]), a=AS + 10, d=.7, i=6, tip=.75)]

    def line(fo):
        return [tuple(p['c'] - _uv(p['a'] + 90) * fo(p)) for p in seq]

    def band(f0, f1, g):
        c.drawPath(poly(line(f0) + line(f1)[::-1]), G(g))
    c.drawColor(skia.ColorBLACK)
    c.save(); c.translate(SGOX, SGOY); c.scale(SGU, SGU)
    c.drawRect(skia.Rect(-20, -20, 20, 20), G(58))
    rs = np.random.default_rng(8)
    for k in range(26):                                             # bowel in front of the spine
        y = rs.uniform(_YTOP - .5, 2.2); x = spine_x(z_of(y)) - rs.uniform(2.0, 4.6); r = rs.uniform(.3, .62); e = rs.uniform(1, 1.7)
        c.save(); c.translate(x, y); c.rotate(rs.uniform(0, 180))
        c.drawOval(skia.Rect(-r * e, -r, r * e, r), G(112, MaskFilter=blur(.03))); c.drawOval(skia.Rect(-r * e + .1, -r + .1, r * e - .1, r - .1), G((94, 100, 6, 104, 90)[k % 5], MaskFilter=blur(.04))); c.restore()
    ao = spath([tuple(p['c'] + _uv(p['a'] + 90) * (p['d'] / 2 + .62)) for p in seq[:7]], False)
    c.drawPath(ao, SP((120, 120, 120), .5)); c.drawPath(ao, SP((150, 150, 150), .4))
    e_ = seq[6]['c'] + _uv(seq[6]['a'] + 90) * (seq[6]['d'] / 2 + .62)
    c.drawLine(e_[0], e_[1], e_[0] - .5, e_[1] + 1.7, SP((120, 120, 120), .36)); c.drawLine(e_[0], e_[1], e_[0] - .5, e_[1] + 1.7, SP((146, 146, 146), .26))
    band(lambda p: p['d'] / 2 + .5, lambda p: p.get('tip', TIPX[p['i']]) + .42, 106)          # the back muscles
    sk = line(lambda p: p.get('tip', TIPX[p['i']]) + (1.0 if p['c'][1] < -.5 else .7))
    c.drawPath(poly(sk + [(30, 30), (30, -30)]), G(0)); c.drawPath(spath(sk, False), SP((126, 126, 126), .07))
    can = poly(line(lambda p: p['d'] / 2 - .04) + line(lambda p: p['d'] / 2 + .6)[::-1])   # the canal and the sac inside it
    sac = poly(line(lambda p: p['d'] / 2 + .1) + line(lambda p: p['d'] / 2 + .46)[::-1])
    c.drawPath(can, G(64)); c.drawPath(sac, G(96))
    c.restore()
    return seq, can, sac


def _sag_bones(c, sq, ch):
    seq, can, sac = sq
    c.save(); c.translate(SGOX, SGOY); c.scale(SGU, SGU)
    _in(c, SACP); _cortex(c, SACRUM, 208, 246, .06); c.restore()
    allp = [seq[0], seq[1]] + ch
    for k in range(len(allp) - 1):
        _disc_g(c, allp[k], allp[k + 1], 114)
    _disc_g(c, ch[6], None, 114)
    for p in allp:
        _in(c, p); _cortex(c, POST[p['i']], 224, 242, .04); c.restore()
    # a midline cut shows the canal as one dark band: the pedicles (off the midline) only ghost across it
    c.save(); c.clipRect(skia.Rect(-20, -20, 20, .12))
    c.drawPath(can, G(64, 232)); c.drawPath(sac, G(96, 232)); c.restore()
    for p in allp:
        _in(c, p); _cortex(c, BODY[p['i']], 212, 252, .055); c.restore()
    c.restore()


def _disc_g(c, pa, pb, g):
    ia = pa['i']
    a0 = _loc(pa, -DB[ia] / 2 + .05, HB[ia] / 2 - .05 if 'h' in pa and pa['h'] == HB[ia] else pa['h'] / 2 - .05); a1 = _loc(pa, DB[ia] / 2 - .05, pa['h'] / 2 - .05)
    if pb is None:
        b0 = _loc(SACP, -.6, .02); b1 = _loc(SACP, .6, .02)
    else:
        ib = pb['i']; b0 = _loc(pb, -DB[ib] / 2 + .05, -pb['h'] / 2 + .05); b1 = _loc(pb, DB[ib] / 2 - .05, -pb['h'] / 2 + .05)
    fa = _uv(pa['a'] + 90) * 0.06
    p = skia.Path(); p.moveTo(*a0); p.lineTo(*a1); p.quadTo((a1[0] + b1[0]) / 2 - fa[0], (a1[1] + b1[1]) / 2 - fa[1], *b1); p.lineTo(*b0)
    p.quadTo((a0[0] + b0[0]) / 2 + fa[0], (a0[1] + b0[1]) / 2 + fa[1], *a0); p.close()
    c.drawPath(p, G(g))


def sag_image():
    """the sagittal picture of the lower spine (bodies left, spinous processes right, bone light on dark), without the crack"""
    im = _CACHE.get('sag')
    if im is None:
        s = _surf(SGW, SGH); k = s.getCanvas(); seq = _sag_paint(k); _sag_bones(k, seq, chain(0, 0)[0])
        s2 = _surf(SGW, SGH); s2.getCanvas().drawImage(s.makeImageSnapshot(), 0, 0, LIN, skia.Paint(ImageFilter=skia.ImageFilters.Blur(.9, .9)))
        im = _grain(s2.makeImageSnapshot().toarray()[:, :, 1], 3, body=5.0); _CACHE['sag'] = im
    return im


_p1 = _CH0[FXI]
CRK0 = _loc(_p1, TIPX[FXI] + .02, YC * HB[FXI]); CRK1 = _loc(_p1, -DB[FXI] / 2 + HING * DB[FXI], YC * HB[FXI])


def sag_xy(x, y, s=1.0, x0=0.0, y0=0.0):
    return (x0 + (SGOX + x * SGU) * s, y0 + (SGOY + y * SGU) * s)


def _crack_path(s, x0, y0, wd=.023):
    """the crack in the sagittal picture: two pieces of bone are cut (the arch and spinous process behind the canal, the
    body in front of it), nothing shows in the canal; widest at the back, thin and irregular, closing inside the body"""
    px = _p1['c'][0] + DB[FXI] / 2; rs = np.random.default_rng(5); p = skia.Path()
    for xa, xb, n in ((CRK0[0], px + .64, 7), (px - .06, CRK1[0], 8)):
        up, dn = [], []
        for k in range(n):
            x = _lp(xa, xb, k / (n - 1)); u = (CRK0[0] - x) / (CRK0[0] - CRK1[0])
            y = CRK0[1] + rs.uniform(-.024, .024) + .02 * math.sin(u * 9)
            hw = wd * (1 - u) ** 1.25 * (.8 + .4 * rs.uniform()) + .0035
            up.append(skia.Point(*sag_xy(x, y - hw, s, x0, y0))); dn.append(skia.Point(*sag_xy(x, y + hw, s, x0, y0)))
        p.addPoly(up + dn[::-1], True)
    return p


def sag_show(c, t, cx, cy, s, lit=0.0, ring=0.0, src=None, a=1.0):
    """the sagittal image with its centre at (cx, cy); lit 0..1 = the crack line, ring 0..1 = the amber ring drawn on"""
    im = sag_image(); y_a, y_b = (0, SGH) if src is None else src
    x0 = cx - SGW * s / 2; y0 = cy - (y_b - y_a) * s / 2 - y_a * s
    d = skia.Rect(x0, y0 + y_a * s, x0 + SGW * s, y0 + y_b * s)
    c.save(); c.clipRRect(skia.RRect.MakeRectXY(d, 6, 6), True)
    c.drawImageRect(im, skia.Rect(0, 0, SGW, SGH), skia.Rect(x0, y0, x0 + SGW * s, y0 + SGH * s), LIN, skia.Paint(Alphaf=a))
    m = sag_xy((CRK0[0] + CRK1[0]) / 2, CRK0[1], s, x0, y0)
    if lit > 0.01:
        c.drawOval(skia.Rect(m[0] - 150 * s, m[1] - 60 * s, m[0] + 150 * s, m[1] + 60 * s), P((200, 220, 255), 30 * lit * a, MaskFilter=blur(30 * s), BlendMode=skia.BlendMode.kScreen))
    c.drawPath(_crack_path(s, x0, y0), P((4, 6, 10), 255 * a * _lp(.09, .97, lit), MaskFilter=blur(.5 + .5 * (1 - lit))))
    c.restore()
    if ring > 0.01:
        rx = (CRK0[0] - CRK1[0]) * SGU * s / 2 + 44 * s + 14; ry = 54 * s + 12
        r = skia.Rect(m[0] - rx, m[1] - ry, m[0] + rx, m[1] + ry); sw = 360 * sm(ring)
        pu = 0.85 + 0.15 * math.sin(t * 2.4)
        c.drawArc(r, -60, sw, False, SP(AMB, 16, 90 * pu, ))
        gp = SP(AMB, 12, 120 * pu); gp.setMaskFilter(blur(9)); gp.setBlendMode(skia.BlendMode.kScreen); c.drawArc(r, -60, sw, False, gp)
        c.drawArc(r, -60, sw, False, SP(AMB, 5))
    return x0, y0


SAG_S = 900.0 / SGH


def monitor_sagittal(c, t, ta, tb, reveal=None, hl=None):
    monitor(c, t)
    lit = 0.0 if reveal is None else _e(t, reveal, reveal + .6)
    ring = 0.0 if hl is None else _u(t, hl, hl + .8)
    sag_show(c, t, W / 2, 540, SAG_S * (1 + .012 * _e(t, ta, tb)), lit, ring)
    glass(c, t)
    _finish(c, t, .12)


# ============================================================ the stack turns into the sagittal view ===============
NSTK = 24
STK = [int(round(v)) for v in np.linspace(1, NS - 2, NSTK)]


def _zw(zi):
    return -(_YTOP + zi / (NS - 1) * (_YBOT - _YTOP))


def reformat(c, t, ta, tb):
    D = tb - ta
    sx0, sy0, sx1, sy1 = monitor(c, t)
    pu = _e(t, ta + .08 * D, ta + .5 * D); pit = math.radians(90) * pu          # the stack tips back until it is on edge
    yw = _e(t, ta + .46 * D, ta + .62 * D)                                       # then it is seen from the side
    fill = _u(t, ta + .58 * D, ta + .95 * D)
    s0 = 1240.0 / AXW * AXS; s1 = SAG_S * SGU
    zext = _zw(STK[0]) - _zw(STK[-1]); hc = AXH / AXS
    spr = 1 + 1.3 * math.sin(math.pi * pu) ** 2
    sc = min(_lp(s0, s1, pu), 850.0 / (zext * spr * math.sin(pit) + hc * math.cos(pit)))
    x0 = W / 2 - SGW * SAG_S / 2; y0 = 540 - SGH * SAG_S / 2
    zc = _zw(NS / 2)
    cx = _lp(W / 2 - 30, W / 2, pu); cw = AXW / AXS * sc; chh = hc * sc * math.cos(pit)
    yfin = y0 + (SGOY - (_zw(STK[0]) + _zw(STK[-1])) / 2 * SGU) * SAG_S
    rel = [-(_zw(z) - zc) * spr * sc * math.sin(pit) - chh * AXC[1] / AXH for z in STK]
    cy = _lp(540, yfin, pu) - (rel[0] + rel[-1] + chh) / 2
    tops = [cy + r_ for r_ in rel]
    c.save(); c.clipRect(skia.Rect(sx0, sy0, sx1, sy1))
    ca = (1 - sm((pu - .7) / .22))
    if ca > 0.01 and chh > 1.5:
        for k in range(NSTK):
            yt = tops[k]; yb = yt + chh if k == NSTK - 1 else min(yt + chh, tops[k + 1] + 1)
            if yb - yt < .4:
                continue
            c.save(); c.clipRect(skia.Rect(cx - cw / 2, yt, cx + cw / 2, yb))
            c.drawImageRect(ax_slice(STK[k]), skia.Rect(cx - cw / 2, yt, cx + cw / 2, yt + chh), LIN, skia.Paint(Alphaf=ca))
            c.restore()
            c.drawLine(cx - cw / 2, yt, cx + cw / 2, yt, SP((150, 196, 255), 1.6, 170 * sm(pu / .12) * ca))
        k = NSTK - 1
        c.drawRect(skia.Rect(cx - cw / 2, tops[k], cx + cw / 2, tops[k] + chh), SP((150, 196, 255), 1.6, 170 * sm(pu / .12) * ca))
    if pu < .1:
        _show(c, ax_slice(NS // 2), W / 2 - 30, 540, 1240, 1240 * AXH / AXW, a=1 - sm(pu / .1))
    ea = sm((pu - .6) / .3)
    if ea > 0.01 and fill < 1:
        xa = _lp(cx - cw / 2, x0, yw); xb = _lp(cx + cw / 2, x0 + SGW * SAG_S, yw)
        for k in range(NSTK):
            yl = tops[k] + chh * AXC[1] / AXH
            tk = _u(fill * 1.25, k / NSTK * .8, k / NSTK * .8 + .3)
            c.drawLine(xa, yl, xb, yl, SP((176, 212, 255), 2.4, 235 * ea * (1 - tk)))
    if fill > 0:
        im = sag_image(); zs = [SGOY - _zw(z) * SGU for z in STK]
        c.save(); c.clipRRect(rr(x0, y0, x0 + SGW * SAG_S, y0 + SGH * SAG_S, 6), True)
        for k in range(NSTK):
            ya = 0 if k == 0 else (zs[k - 1] + zs[k]) / 2; yb = SGH if k == NSTK - 1 else (zs[k] + zs[k + 1]) / 2
            al = _e(fill * 1.25, k / NSTK * .8, k / NSTK * .8 + .25)
            if al > 0.01:
                c.drawImageRect(im, skia.Rect(0, ya, SGW, yb), skia.Rect(x0, y0 + ya * SAG_S, x0 + SGW * SAG_S, y0 + yb * SAG_S + .6), LIN, skia.Paint(Alphaf=al))
        c.drawPath(_crack_path(SAG_S, x0, y0), P((4, 6, 10), 255 * .09 * sm(fill), MaskFilter=blur(1)))
        c.restore()
    c.restore()
    glass(c, t)
    _finish(c, t, .12)


# ============================================================ two monitors ========================================
MON_L = (70.0, 130.0, 945.0, 760.0)
MON_R = (975.0, 130.0, 1850.0, 760.0)


def _desk(k):
    _room(k)
    k.drawRect(skia.Rect(0, 0, W, 880), skia.Paint(Shader=skia.GradientShader.MakeRadial(skia.Point(W / 2, 430), 1100, [C((34, 48, 76)), C((12, 16, 28))])))
    for x0_, x1_ in ((120, 420), (1500, 1800)):
        k.drawRRect(rr(x0_, 60, x1_, 72, 4), P((30, 40, 62)))
    sh = skia.GradientShader.MakeLinear([skia.Point(0, 880), skia.Point(0, H)], [C((30, 38, 58)), C((12, 15, 26))])
    k.drawRect(skia.Rect(0, 880, W, H), skia.Paint(Shader=sh)); k.drawRect(skia.Rect(0, 880, W, 884), P((70, 92, 132), 150))
    for r in (MON_L, MON_R):
        cx = (r[0] + r[2]) / 2
        k.drawPath(poly([(cx - 46, r[3] - 6), (cx + 46, r[3] - 6), (cx + 62, 884), (cx - 62, 884)]), P((16, 19, 29)))
        k.drawPath(poly([(cx + 10, r[3] - 6), (cx + 46, r[3] - 6), (cx + 62, 884), (cx + 22, 884)]), P((11, 13, 21)))
        k.drawOval(skia.Rect(cx - 210, 868, cx + 210, 912), P((0, 0, 0), 120, MaskFilter=blur(14)))
        k.drawOval(skia.Rect(cx - 190, 866, cx + 190, 902), P((22, 26, 38))); k.drawOval(skia.Rect(cx - 190, 864, cx + 190, 896), P((34, 40, 56)))
        k.drawRect(skia.Rect(r[0] + 40, 900, r[2] - 40, 1010), P((90, 140, 210), 46, MaskFilter=blur(60), BlendMode=skia.BlendMode.kScreen))
        _mon_draw(k, r)


def two_views(c, t, ta, tb):
    c.drawImage(_cached('desk', W, H, _desk), 0, 0)
    for r in (MON_L, MON_R):
        sx0, sy0, sx1, sy1 = _screen(r); cx, cy = (sx0 + sx1) / 2, (sy0 + sy1) / 2
        if r is MON_L:
            h = sy1 - sy0 - 12; _show(c, ax_slice(ZI_CRACK, True), cx, cy, h * AXW / AXH, h)
        else:
            h = sy1 - sy0 - 12; ya, yb = 0, SGH * .66; s = h / (yb - ya)
            c.save(); c.clipRect(skia.Rect(sx0, sy0, sx1, sy1)); sag_show(c, t, cx, cy, s, 1.0, 1.0, (ya, yb)); c.restore()
        glass(c, t + (0 if r is MON_L else 9), r)
    _finish(c, t, .16)


# ============================================================ the CT scanner from the foot end ====================
GX, GY = 960.0, 440.0
R_OUT, R_BORE, R_W0, R_W1, R_TUBE = 400.0, 190.0, 246.0, 352.0, 300.0


def _ring(r0, r1, cx=GX, cy=GY):
    p = skia.Path(); p.addCircle(cx, cy, r1); p.addCircle(cx, cy, r0, skia.PathDirection.kCCW); return p


def _scan_bg(k):
    k.drawRect(skia.Rect(0, 0, W, 800), skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(0, 800)], [C((34, 46, 70)), C((20, 28, 46))])))
    k.drawRect(skia.Rect(0, 800, W, H), skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(0, 800), skia.Point(0, H)], [C((26, 34, 54)), C((9, 12, 22))])))
    k.drawRect(skia.Rect(0, 796, W, 802), P((56, 74, 108), 130))
    for x0, x1 in ((240, 700), (1220, 1680)):                                   # dimmed ceiling strips
        k.drawRRect(rr(x0, -6, x1, 12, 6), P((130, 160, 210), 120)); k.drawRRect(rr(x0, 0, x1, 140, 60), P((90, 130, 200), 26, MaskFilter=blur(60)))
    # a wall cabinet on the left, the control room window on the right
    k.drawRRect(rr(60, 250, 350, 640, 10), P((25, 34, 54))); k.drawRRect(rr(60, 250, 350, 262, 6), P((44, 58, 88)))
    k.drawRect(skia.Rect(203, 270, 207, 630), P((16, 22, 38))); k.drawRRect(rr(180, 420, 190, 470, 4), P((60, 76, 108))); k.drawRRect(rr(220, 420, 230, 470, 4), P((60, 76, 108)))
    for x0, y0, w_, h_, cl in ((84, 196, 70, 54, (40, 54, 82)), (164, 176, 96, 74, (33, 45, 70)), (276, 206, 54, 44, (46, 60, 90))):
        k.drawRRect(rr(x0, y0, x0 + w_, y0 + h_, 6), P(cl)); k.drawRRect(rr(x0, y0, x0 + w_, y0 + 8, 4), P(mixc(cl, (150, 180, 230), .25)))
    k.drawRRect(rr(1530, 270, 1880, 570, 12), P((40, 54, 82))); k.drawRRect(rr(1546, 286, 1864, 554, 6), P((10, 15, 27)))
    k.save(); k.clipRect(skia.Rect(1546, 286, 1864, 554))
    k.drawRect(skia.Rect(1546, 480, 1864, 554), P((16, 22, 38)))
    for x0, y0, w_, h_ in ((1600, 392, 104, 70), (1730, 400, 92, 62)):
        k.drawRRect(rr(x0 - 20, y0 - 20, x0 + w_ + 20, y0 + h_ + 30, 20), P((70, 130, 210), 70, MaskFilter=blur(26)))
        k.drawRRect(rr(x0, y0, x0 + w_, y0 + h_, 4), P((16, 22, 36))); k.drawRRect(rr(x0 + 5, y0 + 5, x0 + w_ - 5, y0 + h_ - 5, 3), P((96, 150, 214)))
        k.drawRect(skia.Rect(x0 + w_ / 2 - 5, y0 + h_, x0 + w_ / 2 + 5, y0 + h_ + 20), P((16, 22, 36)))
    k.drawPath(poly([(1560, 286), (1640, 286), (1560, 554), (1546, 554), (1546, 330)]), P((200, 220, 255), 12))
    k.restore()
    # the gantry
    k.drawOval(skia.Rect(430, 850, 1490, 960), P((0, 0, 0), 150, MaskFilter=blur(30)))
    k.drawOval(skia.Rect(520, 900, 1400, 1050), P((90, 130, 190), 40, MaskFilter=blur(50)))
    hs = skia.Path(); hs.addCircle(GX, GY, R_OUT); hs.addRRect(rr(548, 430, 1372, 896, 54))
    hp = skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeLinear([skia.Point(0, 40), skia.Point(0, 896)], [C((182, 200, 222)), C((132, 150, 178)), C((84, 100, 130))], [0, .55, 1]))
    k.drawPath(hs, hp)
    k.save(); k.clipPath(hs, True)
    k.drawRect(skia.Rect(1180, 0, 1500, 900), skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(1180, 0), skia.Point(1400, 0)], [C((30, 40, 66), 0), C((30, 40, 66), 120)])))
    k.drawRect(skia.Rect(500, 0, 700, 900), skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(540, 0), skia.Point(700, 0)], [C((214, 230, 250), 80), C((214, 230, 250), 0)])))
    k.drawCircle(GX, GY - 8, R_OUT - 4, SP((228, 240, 255), 5, 120))
    k.drawRect(skia.Rect(540, 838, 1380, 842), P((70, 86, 116), 150)); k.drawRect(skia.Rect(540, 842, 1380, 900), P((60, 74, 102), 90))
    k.restore()
    k.drawCircle(GX, GY, R_OUT - 30, SP((108, 126, 156), 2.5, 150))
    k.drawRRect(rr(GX - 58, 62, GX + 58, 104, 8), P((20, 28, 44))); k.drawRRect(rr(GX - 58, 62, GX + 58, 68, 4), P((60, 76, 106)))
    for j, cl in enumerate(((120, 220, 180), (130, 190, 255), (130, 190, 255))):
        k.drawCircle(GX - 30 + j * 30, 84, 5, P(cl)); k.drawCircle(GX - 30 + j * 30, 84, 10, P(cl, 70, MaskFilter=blur(6)))
    for sx in (-1, 1):
        cxp = GX + sx * 372
        k.save(); k.translate(cxp, GY + 40); k.rotate(sx * -8)
        k.drawRRect(rr(-22, -70, 22, 70, 22), P((112, 130, 160))); k.drawRRect(rr(-22, -70, 22, -62, 6), P((150, 168, 196)))
        for j in range(3):
            k.drawCircle(0, -40 + j * 30, 8, P((70, 86, 116))); k.drawCircle(-2, -42 + j * 30, 3, P((150, 200, 255) if j == 0 else (96, 112, 142)))
        k.restore()
    k.drawPath(_ring(R_W0, R_W1), P((14, 20, 34)))
    k.drawCircle(GX, GY, R_W1, SP((70, 86, 116), 4)); k.drawCircle(GX, GY, R_W0, SP((70, 86, 116), 3))
    fr = _ring(R_BORE, R_W0 - 2)
    k.drawPath(fr, skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeLinear([skia.Point(0, GY - R_W0), skia.Point(0, GY + R_W0)], [C((206, 220, 238)), C((120, 138, 168))])))
    k.drawCircle(GX, GY, R_BORE + 10, SP((232, 242, 255), 3, 110))
    k.drawCircle(GX, GY, R_BORE, skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeRadial(skia.Point(GX, GY - 20), R_BORE, [C((7, 9, 17)), C((14, 19, 32)), C((46, 60, 88))], [0, .6, 1])))
    for r_, al in ((R_BORE - 16, 110), (R_BORE - 44, 60), (R_BORE - 80, 34)):
        k.drawCircle(GX, GY - (R_BORE - r_) * .12, r_, SP((70, 90, 128), 2.5, al))
    k.drawCircle(GX, GY, R_BORE, SP((30, 40, 62), 5))


def _sole(k, mirror):
    k.save(); k.scale(-1 if mirror else 1, 1)
    f = spath([(0, 2), (-20, -6), (-27, -38), (-23, -72), (-31, -102), (-27, -128), (-9, -144), (10, -140), (26, -126), (33, -100), (27, -62), (25, -30), (17, -6)], True, .9)
    k.drawPath(f, P((0, 0, 0), 90, MaskFilter=blur(8)))
    k.drawPath(f, P((184, 192, 210))); k.save(); k.clipPath(f, True); k.translate(-4, -3); k.drawPath(f, P((228, 232, 240)))
    k.translate(4, 3)
    k.drawOval(skia.Rect(-26, -30, 26, 18), P((168, 178, 200))); k.drawOval(skia.Rect(-34, -160, 36, -112), P((168, 178, 200)))
    k.restore(); k.restore()


def _scan_fg(k):
    k.clear(0)
    k.save(); k.clipPath(_ring(0.01, R_BORE - 2), True)
    k.drawOval(skia.Rect(880, 392, 1040, 478), P((54, 70, 102)))                 # the body beyond the knees, deep in the opening
    bl = spath([(796, 644), (808, 580), (834, 524), (866, 482), (898, 456), (924, 449), (946, 458), (960, 474), (974, 458), (996, 449),
                (1022, 456), (1054, 482), (1086, 524), (1112, 580), (1124, 644)], True, .8)
    k.drawPath(bl, P((92, 120, 158)))
    k.save(); k.clipPath(bl, True)
    for sx in (-1, 1):                                                           # a shin and a knee under the blanket, each side
        leg = spath([(960 + sx * 16, 470), (960 + sx * 34, 450), (960 + sx * 58, 462), (960 + sx * 84, 540), (960 + sx * 104, 650), (960 + sx * 16, 650)], True, .7)
        k.drawPath(leg, P((126, 154, 192)))
        k.save(); k.clipPath(leg, True); k.translate(-9, 6); k.drawPath(leg, P((152, 180, 214))); k.restore()
        k.drawOval(skia.Rect(960 + sx * 36 - 20, 452, 960 + sx * 36 + 20, 486), P((172, 196, 226), 150, MaskFilter=blur(6)))
        fl = skia.Path(); fl.moveTo(960 + sx * 76, 500); fl.quadTo(960 + sx * 104, 560, 960 + sx * 112, 640); k.drawPath(fl, SP((84, 110, 148), 3, 170))
    k.drawPath(poly([(960, 474), (944, 650), (976, 650)]), P((66, 90, 128)))
    k.drawRect(skia.Rect(780, 584, 1140, 604), P((150, 176, 210))); k.drawRect(skia.Rect(780, 584, 1140, 589), P((184, 206, 232)))
    k.drawRect(skia.Rect(780, 604, 1140, 612), P((60, 82, 118), 190))
    k.restore()
    k.drawRRect(rr(790, 604, 1130, 640, 10), P((58, 74, 104))); k.drawRRect(rr(790, 604, 1130, 612, 5), P((92, 112, 146)))
    k.restore()
    # the table toward the camera
    k.drawPath(poly([(742, 968), (1178, 968), (1150, 1080), (770, 1080)]), P((30, 40, 62)))
    k.drawPath(poly([(960, 968), (1178, 968), (1150, 1080), (960, 1080)]), P((22, 30, 48)))
    top = poly([(800, 632), (1120, 632), (1292, 900), (628, 900)])
    k.drawPath(poly([(770, 640), (1150, 640), (1330, 912), (590, 912)]), P((0, 0, 0), 110, MaskFilter=blur(14)))
    k.drawPath(top, P((150, 168, 196)))
    k.drawPath(poly([(826, 632), (1094, 632), (1240, 884), (680, 884)]), P((58, 74, 106)))
    k.drawPath(poly([(880, 632), (1040, 632), (1110, 884), (810, 884)]), P((70, 88, 122)))
    k.drawPath(poly([(826, 632), (1094, 632), (1100, 644), (820, 644)]), P((20, 28, 46), 150, MaskFilter=blur(8)))
    k.drawRRect(rr(620, 896, 1300, 974, 26), P((122, 140, 170))); k.drawRRect(rr(620, 896, 1300, 930, 22), P((172, 190, 214)))
    k.drawRRect(rr(626, 898, 1294, 906, 6), P((214, 228, 246), 190))
    hd = skia.Path(); hd.moveTo(810, 962); hd.quadTo(960, 916, 1110, 962); hd.close(); k.drawPath(hd, P((60, 76, 106)))
    hd2 = skia.Path(); hd2.moveTo(836, 962); hd2.quadTo(960, 928, 1084, 962); hd2.close(); k.drawPath(hd2, P((100, 118, 150)))
    # Leo's feet in socks, toes up, a little apart
    for sx in (-1, 1):
        k.save(); k.translate(GX + sx * 54, 652); k.rotate(sx * 9); k.scale(1.14, 1.14); _sole(k, sx < 0); k.restore()
    # glass sheen on the smoked cover
    k.save(); k.clipPath(_ring(R_W0 + 3, R_W1 - 3), True)
    k.drawArc(skia.Rect(GX - 330, GY - 330, GX + 330, GY + 330), 200, 70, False, SP((200, 220, 255), 16, 22))
    k.drawArc(skia.Rect(GX - 276, GY - 276, GX + 276, GY + 276), 20, 40, False, SP((200, 220, 255), 10, 16))
    k.restore()


def scanner(c, t, ta, tb):
    c.save()
    z = 1.0 + 0.05 * _e(t, ta, tb)
    c.translate(GX, GY + 60); c.scale(z, z); c.translate(-GX, -(GY + 60))
    c.drawImage(_cached('scan_bg', W, H, _scan_bg), 0, 0, LIN)
    spin = _e(t, ta - .4, ta + 1.2)
    th = (t - ta) * 2 * math.pi * 0.42 - 1.9
    cs, sn = math.cos(th), math.sin(th); fx, fy = GX + R_TUBE * cs, GY + R_TUBE * sn
    deg = math.degrees(th)
    c.save(); c.clipPath(_ring(R_W0 + 2, R_W1 - 2), True)
    for j in range(12):                                                        # the frame that carries the tube, turning
        a = th + j * math.pi / 6
        c.drawLine(GX + (R_W0 + 8) * math.cos(a), GY + (R_W0 + 8) * math.sin(a), GX + (R_W1 - 8) * math.cos(a), GY + (R_W1 - 8) * math.sin(a), SP((34, 46, 72), 5, 200))
    c.drawCircle(GX, GY, R_TUBE, SP((30, 42, 66), 26, 160))
    for j in range(14):                                                        # the trail the tube leaves
        tp_ = SP((120, 190, 255), 30, 62 * spin * (1 - j / 14) ** 1.6); tp_.setStrokeCap(skia.Paint.kButt_Cap)
        c.drawArc(skia.Rect(GX - R_TUBE, GY - R_TUBE, GX + R_TUBE, GY + R_TUBE), deg - 8 - j * 7, -7.4, False, tp_)
    half = math.radians(34); ncell = 26; shadow_c = (GX, GY + 62)
    for j in range(ncell):                                                     # the detector arc opposite the tube
        a = th + math.pi - half + 2 * half * (j + .5) / ncell
        dx, dy = GX + (R_TUBE + 6) * math.cos(a), GY + (R_TUBE + 6) * math.sin(a)
        ex, ey = dx - fx, dy - fy; L = math.hypot(ex, ey)
        dist = abs((shadow_c[0] - fx) * ey - (shadow_c[1] - fy) * ex) / L
        br = spin * (1 - .72 * math.exp(-(dist / 78) ** 2)) * (.88 + .12 * math.sin(t * 31 + j * 2.1))
        c.save(); c.translate(dx, dy); c.rotate(math.degrees(a))
        c.drawRRect(rr(-13, -8.5, 13, 8.5, 3), P((34, 46, 70)))
        c.drawRRect(rr(-10, -6.5, 10, 6.5, 2), P(mixc((44, 60, 90), (190, 236, 255), br)))
        c.drawRRect(rr(-16, -11, 16, 11, 6), P((130, 210, 255), 110 * br, MaskFilter=blur(7), BlendMode=skia.BlendMode.kScreen))
        c.restore()
    c.save(); c.translate(fx, fy); c.rotate(deg)                                # the tube housing
    c.drawRRect(rr(-30, -44, 34, 44, 10), P((52, 66, 96))); c.drawRRect(rr(-30, -44, 34, -34, 6), P((84, 102, 138)))
    c.drawRRect(rr(-22, -30, 8, 30, 8), P((200, 236, 255), 255 * (.25 + .75 * spin)))
    c.drawRRect(rr(-40, -52, 30, 52, 20), P((140, 210, 255), 200 * spin, MaskFilter=blur(18), BlendMode=skia.BlendMode.kScreen))
    c.restore()
    c.restore()
    # the fan of beam across the opening
    pts = [(fx - 26 * cs, fy - 26 * sn)]
    for j in range(13):
        a = th + math.pi - half + 2 * half * j / 12
        pts.append((GX + (R_TUBE + 2) * math.cos(a), GY + (R_TUBE + 2) * math.sin(a)))
    fan = poly(pts)
    gsh = skia.GradientShader.MakeLinear([skia.Point(fx, fy), skia.Point(2 * GX - fx, 2 * GY - fy)], [C((170, 222, 255), 120), C((120, 190, 255), 34)])
    bp = skia.Paint(AntiAlias=True, Shader=gsh, BlendMode=skia.BlendMode.kScreen)
    c.save(); c.clipPath(_ring(R_W0 + 2, R_W1 - 2), True); bp.setAlphaf(.3 * spin); c.drawPath(fan, bp); c.restore()
    c.save(); c.clipPath(_ring(0.01, R_BORE - 3), True); bp.setAlphaf(.5 * spin); c.drawPath(fan, bp)
    for j in (1, len(pts) - 1):
        c.drawLine(pts[0][0], pts[0][1], pts[j][0], pts[j][1], SP((200, 236, 255), 2, 120 * spin))
    c.restore()
    c.save(); c.clipPath(_ring(R_BORE - 3, R_W0 + 2), True); bp.setAlphaf(.26 * spin); c.drawPath(fan, bp); c.restore()
    for j in (1, len(pts) - 1):
        c.drawLine(pts[0][0], pts[0][1], pts[j][0], pts[j][1], SP((200, 236, 255), 2.2, 110 * spin))
    la_ = SP((170, 228, 255), 16, 150 * spin); la_.setMaskFilter(blur(9)); la_.setBlendMode(skia.BlendMode.kScreen); la_.setStrokeCap(skia.Paint.kButt_Cap)
    c.drawArc(skia.Rect(GX - R_TUBE + 12, GY - R_TUBE + 12, GX + R_TUBE - 12, GY + R_TUBE - 12), deg + 180 - 34, 68, False, la_)
    # the tube's light on the cover and the ring of the opening
    c.drawArc(skia.Rect(GX - R_BORE - 12, GY - R_BORE - 12, GX + R_BORE + 12, GY + R_BORE + 12), deg - 34, 68, False, SP((190, 230, 255), 9, 130 * spin))
    c.drawCircle(fx, fy, 150, P((110, 180, 255), 46 * spin, MaskFilter=blur(70), BlendMode=skia.BlendMode.kScreen))
    c.drawImage(_cached('scan_fg', W, H, _scan_fg), 0, 0, LIN)
    c.drawOval(skia.Rect(GX - 150, GY + 30, GX + 150, GY + 230), P((120, 190, 255), 22 * spin * (.6 + .4 * math.sin(th) ** 2), MaskFilter=blur(40), BlendMode=skia.BlendMode.kScreen))
    c.restore()
    _finish(c, t, .2)


# ============================================================ slices come off the body and stack ==================
BX0, BYT, BM = 425.0, 404.0, 752.0
# the lying body in metres: x from the top of the head toward the feet, y up from the table
_ANT = [(.0, .105), (.012, .155), (.04, .19), (.075, .206), (.098, .207), (.11, .212), (.124, .228), (.136, .236), (.143, .226), (.147, .213),
        (.157, .214), (.165, .208), (.174, .211), (.183, .203), (.196, .206), (.208, .194), (.222, .168), (.24, .153), (.275, .148), (.305, .158),
        (.35, .198), (.42, .232), (.50, .232), (.60, .212), (.72, .198), (.84, .198), (.93, .196), (1.05, .212), (1.18, .236), (1.275, .262), (1.325, .258),
        (1.38, .225), (1.5, .158), (1.62, .1), (1.668, .092), (1.70, .13), (1.728, .205), (1.75, .246), (1.772, .24), (1.782, .19), (1.778, .06)]
_POSb = [(1.765, .008), (1.72, .012), (1.67, .03), (1.58, .062), (1.46, .095), (1.36, .128), (1.3, .13), (1.2, .085), (1.08, .03), (.98, .0),
         (.88, .0), (.78, .018), (.68, .03), (.58, .012), (.48, .0), (.38, .0), (.31, .012), (.262, .05), (.225, .052), (.19, .03), (.12, .012), (.05, .02), (.01, .055)]


def _bpt(p):
    return (BX0 + p[0] * BM, BYT - p[1] * BM)


def _body_side(k):
    k.clear(0)
    k.drawRRect(rr(70, BYT + 10, 1850, BYT + 120, 30), P((0, 0, 0), 110, MaskFilter=blur(26)))
    k.drawRRect(rr(90, BYT, 1830, BYT + 30, 12), P((34, 46, 72))); k.drawRRect(rr(90, BYT, 1830, BYT + 8, 5), P((66, 86, 124)))
    k.drawRRect(rr(880, BYT + 30, 1160, BYT + 74, 8), P((24, 33, 54)))
    k.drawRRect(rr(BX0 - 26, BYT - 22, BX0 + 196, BYT + 2, 12), P((70, 90, 128))); k.drawRRect(rr(BX0 - 26, BYT - 22, BX0 + 196, BYT - 14, 6), P((100, 124, 166)))
    wd = spath([_bpt(p) for p in ((1.1, 0), (1.2, .06), (1.31, .118), (1.38, .116), (1.5, .07), (1.62, 0))], True, .5)
    k.drawPath(wd, P((56, 74, 110))); k.save(); k.clipPath(wd, True); k.translate(0, 9); k.drawPath(wd, P((42, 56, 88))); k.restore()
    # both arms raised above the head, seen as one: upper arm, bent elbow, forearm, hand (behind the head)
    sh_, el, wr = _bpt((.33, .115)), _bpt((-.03, .2)), _bpt((-.25, .095))
    arm = _capsule(sh_, el, 38, 33) + _capsule(el, wr, 31, 23)
    hand = spath([_bpt(p) for p in ((-.235, .124), (-.295, .118), (-.35, .098), (-.375, .078), (-.365, .062), (-.31, .058), (-.265, .064), (-.233, .068))], True, .9)
    for pas in (0, 1):
        for sp_ in arm + [hand]:
            k.drawPath(sp_, SP((112, 146, 204), 7) if pas == 0 else P((34, 48, 78)))
    k.save(); k.clipPath(arm[0], True); k.drawLine(sh_[0], sh_[1] + 20, el[0], el[1] + 20, SP((24, 34, 58), 30, 150)); k.restore()
    k.save(); k.clipPath(arm[3], True); k.drawLine(el[0], el[1] + 16, wr[0], wr[1] + 16, SP((24, 34, 58), 22, 150)); k.restore()
    body = spath([_bpt(p) for p in _ANT + _POSb], True, .7)
    k.drawPath(body, P((0, 0, 0), 80, MaskFilter=blur(10)))
    k.drawPath(body, P((62, 84, 126)))
    k.save(); k.clipPath(body, True)                                             # form: light from above, shade toward the table
    k.translate(0, 20); k.drawPath(body, P((44, 60, 96), 255, MaskFilter=blur(9))); k.translate(0, 34); k.drawPath(body, P((32, 44, 74), 255, MaskFilter=blur(16)))
    k.restore()
    k.drawPath(body, SP((158, 192, 244), 4))
    ear = _bpt((.125, .125)); k.drawOval(skia.Rect(ear[0] - 11, ear[1] - 17, ear[0] + 11, ear[1] + 17), SP((112, 146, 204), 3, 200))
    eye = _bpt((.098, .188)); k.drawLine(eye[0] - 7, eye[1], eye[0] + 7, eye[1] + 2, SP((112, 146, 204), 3, 200))


NSL = 20


def stack(c, t, ta, tb, t_all):
    _dark_bg(c, t, 960, 380)
    T = max(1.5, (t_all - ta) if t_all > ta + .5 else (tb - ta))
    c.drawImage(_cached('body_side', W, H, _body_side), 0, 0)
    allu = _e(t, t_all, t_all + .35); pulse = math.exp(-max(0, t - t_all) * 1.6) if t >= t_all else 0
    ch_, cw_ = 276.0, 276.0 * AXW / AXH * .40
    sp = 56.0; xs0 = W / 2 - (NSL - 1) * sp / 2 - cw_ / 2; ycd = 780.0
    cards = []
    for k in range(NSL):
        xb = BX0 + (.41 + .52 * k / (NSL - 1)) * BM
        tk = ta + (.06 + .62 * k / (NSL - 1)) * T
        on = _e(t, tk, tk + .22); fl = _e(t, tk + .18, tk + .95)
        y0, y1 = BYT - .248 * BM - 18, BYT + 12
        la = on * (.42 + .58 * max(1 - _e(t, tk + .3, tk + 1.1), allu))
        if la > 0.01:
            gl = SP((150, 200, 255), 9, 120 * la * (.5 + .5 * max(allu, 1 - fl))); gl.setMaskFilter(blur(6)); gl.setBlendMode(skia.BlendMode.kScreen)
            c.drawLine(xb, y0, xb, y1, gl); c.drawLine(xb, y0, xb, y1, SP((206, 228, 255), 3.2, 255 * la))
        if fl > 0:
            cards.append((k, xb, (y0 + y1) / 2, y1 - y0, fl))
    for k, xb, ym, hb, fl in cards:
        xt = xs0 + k * sp; arc = math.sin(math.pi * fl) * 40
        x = _lp(xb, xt, fl); w_ = _lp(3, cw_, sm((fl - .3) / .7)); h_ = _lp(hb, ch_, fl); y = _lp(ym, ycd, fl) + arc
        d = skia.Rect(x, y - h_ / 2, x + w_, y + h_ / 2)
        if fl > .98:
            c.drawRect(skia.Rect(x - 16, y - h_ / 2 + 12, x + 4, y + h_ / 2 + 14), P((0, 0, 0), 70, MaskFilter=blur(9)))
        zi = int(round((.03 + .94 * k / (NSL - 1)) * (NS - 1)))
        c.drawImageRect(ax_slice(zi), d, LIN, skia.Paint(Alphaf=min(1, fl * 3)))
        c.drawRect(d, skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(x, 0), skia.Point(x + w_, 0)], [C((0, 0, 10), 0), C((0, 0, 10), 110)])))
        ea = .55 + .45 * allu
        c.drawRect(d, SP((150, 196, 255), 2.2, 200 * ea * min(1, fl * 3)))
        c.drawLine(x, y - h_ / 2, x, y + h_ / 2, SP((214, 232, 255), 3.4, 255 * ea * min(1, fl * 3)))
        if allu > 0.01:
            gl = SP((150, 200, 255), 10, 150 * allu * (.45 + .55 * pulse)); gl.setMaskFilter(blur(7)); gl.setBlendMode(skia.BlendMode.kScreen)
            c.drawLine(x, y - h_ / 2, x, y + h_ / 2, gl)
    if cards:
        c.drawRRect(rr(xs0 - 60, ycd + ch_ / 2 + 6, xs0 + (NSL - 1) * sp + cw_ + 60, ycd + ch_ / 2 + 40, 16), P((90, 140, 220), 20, MaskFilter=blur(18), BlendMode=skia.BlendMode.kScreen))
    _finish(c, t)


def mini_stack(c, cx, cy, s, t, ta):
    """a small stack of glowing slice cards with ONE arrow through it along its axis (about 420 * s wide); it draws
    only itself (no background, no finish), appearing from ta"""
    n = 6; ch_ = 188.0 * s; cw_ = ch_ * AXW / AXH * .41; sp = 38.0 * s
    x0 = cx - ((n - 1) * sp + cw_) / 2; xa, xb = x0 - 58 * s, x0 + (n - 1) * sp + cw_ + 62 * s
    ar = _e(t, ta + .45, ta + 1.1); xe = _lp(xa, xb, ar); aw = 8 * s
    if ar > 0.01:
        c.drawLine(xa, cy, min(xe, x0 + 4), cy, SP(CREAM, aw))
    for k in range(n):
        a = _e(t, ta + .06 * k, ta + .06 * k + .3)
        if a <= 0.01:
            continue
        x = x0 + k * sp; y = cy + 14 * s * (1 - a); d = skia.Rect(x, y - ch_ / 2, x + cw_, y + ch_ / 2)
        c.drawRect(skia.Rect(x - 10 * s, y - ch_ / 2 + 8 * s, x + 3 * s, y + ch_ / 2 + 10 * s), P((0, 0, 0), 70 * a, MaskFilter=blur(7 * s)))
        zi = int(round((.14 + .62 * k / (n - 1)) * (NS - 1)))
        c.drawImageRect(ax_slice(zi), d, LIN, skia.Paint(Alphaf=a))
        c.drawRect(d, skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(x, 0), skia.Point(x + cw_, 0)], [C((0, 0, 10), 0), C((0, 0, 10), int(110 * a))])))
        gl = SP((150, 200, 255), 9 * s, 110 * a); gl.setMaskFilter(blur(6 * s)); gl.setBlendMode(skia.BlendMode.kScreen); c.drawRect(d, gl)
        c.drawRect(d, SP((170, 208, 255), 2.2 * s, 230 * a)); c.drawLine(x, y - ch_ / 2, x, y + ch_ / 2, SP((222, 236, 255), 3.4 * s, 255 * a))
    if ar > 0.01:
        xr = x0 + (n - 1) * sp + cw_
        if xe > x0:                                                           # the shaft seen through the cards, then out the far side
            c.drawLine(x0, cy, min(xe, xr), cy, SP(CREAM, aw, 74))
            for k in range(n):
                xk = x0 + k * sp
                if xe > xk:
                    c.drawOval(skia.Rect(xk - 5 * s, cy - 9 * s, xk + 5 * s, cy + 9 * s), P(CREAM, 235))
        if xe > xr:
            c.drawLine(xr, cy, xe - 10 * s, cy, SP(CREAM, aw))
        hx = max(xe, xa + 20 * s); hs = 30 * s
        c.drawPath(poly([(hx + hs * .5, cy), (hx - hs * .6, cy - hs * .58), (hx - hs * .6, cy + hs * .58)]), P(CREAM, 255 * min(1, ar * 4)))


# ============================================================ the slices as slabs over the spine ===================
def slabs(c, t, ta, tb):
    D = tb - ta; cam = cam_close(); U, ox, oy = cam
    _dark_bg(c, t, 1000, 480)
    foc = _e(t, ta + .40 * D, ta + .52 * D); lift = _e(t, ta + .54 * D, ta + .74 * D); flip = _u(t, ta + .76 * D, ta + .97 * D)
    def d(k):
        k.clear(0); spine_scene(k, 0, 0, TH0, cam, hl=.8, stand=1, seat=0, beltA=0)
    c.drawImage(_cached('slab_scene', W, H, d), 0, 0)
    ch, ext = chain(0, TH0); shapes = [torso_path(ch, ext)]
    hg, b0, b1 = crack_tri(ch)
    yc = cam[2] + ((hg[1] + b0[1] + b1[1]) / 3) * U; Ts = 0.66 * U
    k0 = -int((yc - Ts / 2) // Ts) - 1; k1 = int((H - yc - Ts / 2) // Ts) + 1; n = k1 - k0 + 1
    tors = skia.Path(); shapes[0].transform(skia.Matrix.MakeAll(U, 0, ox, 0, U, oy, 0, 0, 1), tors)
    c.save(); c.clipPath(tors, True)
    xa, xb = 0.0, 1300.0
    for k in range(k0, k1 + 1):
        a = _e(t, ta + (.03 + .30 * (k - k0) / n) * D, ta + (.03 + .30 * (k - k0) / n) * D + .3)
        if a <= 0.01:
            continue
        y0 = yc - Ts / 2 + k * Ts; me = (k == 0)
        al = (30 if k % 2 else 52) * a * (1 - .5 * foc * (0 if me else 1)) + (46 * foc if me else 0)
        c.drawRect(skia.Rect(xa, y0, xb, y0 + Ts), P((130, 190, 255), al))
        c.drawRect(skia.Rect(xa, y0, xb, y0 + 5), P((200, 228, 255), 26 * a))
        c.drawLine(xa, y0, xb, y0, SP((190, 222, 255), 2, 150 * a * (1 - .4 * foc))); c.drawLine(xa, y0 + Ts, xb, y0 + Ts, SP((190, 222, 255), 2, 150 * a * (1 - .4 * foc)))
    if foc > 0.01:
        c.drawRect(skia.Rect(xa, yc - Ts / 2, xb, yc + Ts / 2), SP((226, 240, 255), 3.5, 255 * foc))
    c.restore()
    # the slab that holds the crack lifts out to the side, then turns to face us: the slice seen from above
    xs = cam[1] + float(ch[FXI]['c'][0]) * U
    xl, xr = xs - 2.3 * U, xs + 3.1 * U; pw = xr - xl
    cxT, cyT, wT, hT = 1420.0, 520.0, 600.0, 496.0
    if lift > 0.001:
        turn = sm(min(1, flip * 2)); grow = sm(max(0, flip * 2 - 1))
        cxp = _lp((xl + xr) / 2, cxT, lift); cyp = _lp(yc, cyT, sm(flip))
        if flip < .5:
            hh = Ts * (1 - .86 * turn); r = skia.Rect(cxp - pw / 2, cyp - hh / 2, cxp + pw / 2, cyp + hh / 2)
            c.drawRect(skia.Rect(r.left() - 6, r.top() + 10, r.right() + 6, r.bottom() + 16), P((0, 0, 0), 90 * lift, MaskFilter=blur(12)))
            c.save(); c.clipRect(r)
            c.drawRect(r, P((24, 34, 56)))
            c.translate(cxp - (xl + xr) / 2, cyp - yc); c.translate(0, yc); c.scale(1, hh / Ts); c.translate(0, -yc)
            c.translate(ox, oy); c.scale(U, U); draw_spine(c, ch, TH0, .6, pelvis=0)
            c.restore()
            c.drawRect(r, P((130, 190, 255), 70)); c.drawRect(r, SP((226, 240, 255), 3.5))
        else:
            w_ = _lp(pw, wT, grow); h_ = _lp(Ts * .14, hT, grow)
            r = skia.Rect(cxp - w_ / 2, cyp - h_ / 2, cxp + w_ / 2, cyp + h_ / 2)
            c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(r.left() - 8, r.top() + 12, r.right() + 8, r.bottom() + 22), 20, 20), P((0, 0, 0), 110, MaskFilter=blur(18)))
            sw_, sh_ = 5.3 * AXS, 5.3 * AXS * hT / wT; scx = AXC[0]; scy = AXC[1] + (ax_yv(ZCRACK) + .16) * AXS
            c.save(); c.clipRRect(skia.RRect.MakeRectXY(r, 14, 14), True)
            c.drawImageRect(ax_crop(ZI_CRACK, True, (int(scx - sw_ / 2), int(scy - sh_ / 2), int(sw_), int(sh_)), int(wT), int(hT)), r, LIN)
            c.drawRect(r, P((130, 190, 255), 70 * (1 - grow)))
            c.restore()
            c.drawRRect(skia.RRect.MakeRectXY(r, 14, 14), SP((226, 240, 255), 3.5))
            c.drawRRect(skia.RRect.MakeRectXY(r, 14, 14), SP((130, 190, 255), 12, 60 * grow))
        # a thin tie between the slab on the spine and the piece that left it
        if lift > .2:
            c.drawLine(xr + 14, yc, cxp - pw / 2 - 14 if flip < .5 else r.left() - 14, _lp(yc, cyp, .0) if flip < .5 else cyp, SP((190, 222, 255), 2.5, 90 * lift))
    _finish(c, t)


# ============================================================ along the crack, across the crack ====================
def _dense(pts, n=4):
    out = []; m = len(pts)
    for i in range(m):
        p0, p1, p2, p3 = pts[(i - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
        for j in range(n):
            u = j / n; u2 = u * u; u3 = u2 * u
            out.append(tuple(.5 * ((2 * p1[q]) + (-p0[q] + p2[q]) * u + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * u2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * u3) for q in (0, 1)))
    return out


V3_OUT = _dense(AX_OUT_PTS, 4)
V3_CAN = _dense(AX_CANAL_PTS, 3)
V3_H = HB[FXI]; V3_ZC = V3_H * (.5 - YC)
BE, PH = math.radians(36), math.radians(24)
V3_S, V3_CX, V3_CY = 215.0, 930.0, 640.0


def _pj(X, Y, Z):
    d = X * math.cos(BE) + Y * math.sin(BE)
    return (V3_CX + (Y * math.cos(BE) - X * math.sin(BE)) * V3_S, V3_CY + (-Z * math.cos(PH) + d * math.sin(PH)) * V3_S)


def _clipx(pts, side):
    """the part of an outline on one side of the midline (side = +1: the patient's left, nearer to us)"""
    out = []; m = len(pts)
    for i in range(m):
        a, b = pts[i], pts[(i + 1) % m]; ia, ib = a[0] * side >= 0, b[0] * side >= 0
        if ia:
            out.append(a)
        if ia != ib:
            u = a[0] / (a[0] - b[0]); out.append((0.0, a[1] + (b[1] - a[1]) * u))
    return out


def _prism(c, pts, z0, z1, top=True, a=1.0, dx=0.0, canal=True, tone=1.0, crack=None):
    """an outline pushed up from z0 to z1: its walls that face us (far ones first), then its top"""
    m = len(pts); area = sum(pts[i][0] * pts[(i + 1) % m][1] - pts[(i + 1) % m][0] * pts[i][1] for i in range(m)); sg = 1 if area > 0 else -1
    vx, vy = math.cos(BE), math.sin(BE); lx, ly = math.cos(BE + .9), math.sin(BE + .9)
    walls = []
    for i in range(m):
        p, q = pts[i], pts[(i + 1) % m]; ex, ey = q[0] - p[0], q[1] - p[1]; L = math.hypot(ex, ey)
        if L < 1e-6:
            continue
        nx, ny = sg * ey / L, -sg * ex / L
        if nx * vx + ny * vy > 0.02:
            walls.append((((p[0] + q[0]) / 2) * vx + ((p[1] + q[1]) / 2) * vy, p, q, max(0.0, nx * lx + ny * ly)))
    walls.sort(key=lambda w: w[0])
    for _, p, q, lit in walls:
        col = mixc(mixc((150, 136, 116), (226, 214, 190), lit), INK, 1 - tone)
        qd = poly([_pj(p[0] + dx, p[1], z0), _pj(q[0] + dx, q[1], z0), _pj(q[0] + dx, q[1], z1), _pj(p[0] + dx, p[1], z1)])
        c.drawPath(qd, P(col, 255 * a)); c.drawPath(qd, SP(col, 1.2, 255 * a))
        ym = (p[1] + q[1]) / 2; yf = -1.22 + HING * 1.22 + .15
        if crack is not None and z0 < V3_ZC < z1 and ym > yf:
            w = 2.0 + 7.5 * min(1, (ym - yf) / (1.78 - yf))
            c.drawLine(*_pj(p[0] + dx, p[1], V3_ZC), *_pj(q[0] + dx, q[1], V3_ZC), SP((14, 14, 22), w, 255 * a))
    if top:
        tp = poly([_pj(p[0] + dx, p[1], z1) for p in pts])
        c.drawPath(tp, P(mixc((244, 236, 216), INK, 1 - tone), 255 * a))
        c.drawPath(tp, SP((255, 252, 240), 2, 120 * a))
        if canal:
            c.drawPath(poly([_pj(p[0] + dx, p[1], z1) for p in V3_CAN]), P((40, 44, 60), 255 * a))
            c.drawPath(poly([_pj(p[0] + dx, p[1], z1 - .12) for p in V3_CAN[2:7]] + [_pj(p[0] + dx, p[1], z1) for p in V3_CAN[6:1:-1]]), P((92, 86, 84), 255 * a))
    return walls


def _quad3(c, pts3, col, a, edge=None, ew=3):
    p = poly([_pj(*q) for q in pts3]); c.drawPath(p, P(col, a))
    if edge is not None:
        c.drawPath(p, SP(edge, ew, min(255, a * 3)))


def crossing(c, t, ta, tb, mode):
    D = tb - ta
    _dark_bg(c, t, 960, 520)
    c.drawOval(skia.Rect(V3_CX - 520, V3_CY + 20, V3_CX + 560, V3_CY + 250), P((0, 0, 0), 120, MaskFilter=blur(40)))
    h = V3_H; zc = V3_ZC
    if mode == 'along':
        u = _e(t, ta + .12 * D, ta + .55 * D); dz = .26; off = (1 - u) * 5.2
        X0, X1, Y0, Y1 = -2.25, 2.25, -2.0 + off, 2.7 + off
        _prism(c, V3_OUT, 0, zc - dz, top=False)
        _quad3(c, [(X0, Y0, zc - dz), (X1, Y0, zc - dz), (X1, Y1, zc - dz), (X0, Y1, zc - dz)], (120, 180, 255), 40 * u)
        _prism(c, V3_OUT, zc - dz, zc + dz, top=False, crack=1)
        _quad3(c, [(X1, Y0, zc - dz), (X1, Y1, zc - dz), (X1, Y1, zc + dz), (X1, Y0, zc + dz)], (120, 180, 255), 74 * u, (200, 228, 255), 2.5)
        _quad3(c, [(X0, Y1, zc - dz), (X1, Y1, zc - dz), (X1, Y1, zc + dz), (X0, Y1, zc + dz)], (120, 180, 255), 56 * u, (200, 228, 255), 2.5)
        _quad3(c, [(X0, Y0, zc + dz), (X1, Y0, zc + dz), (X1, Y1, zc + dz), (X0, Y1, zc + dz)], (150, 200, 255), 58 * u, (214, 234, 255), 3)
        _prism(c, V3_OUT, zc + dz, h, top=True)
        pu = _e(t, ta + .6 * D, ta + .8 * D) * (.6 + .4 * math.sin(t * 2.6))
        if pu > 0.01:
            for zz in (zc - dz, zc + dz):
                g = SP((200, 230, 255), 5, 160 * pu); g.setMaskFilter(blur(4)); g.setBlendMode(skia.BlendMode.kScreen)
                c.drawLine(*_pj(X1, Y0, zz), *_pj(X1, Y1, zz), g); c.drawLine(*_pj(X0, Y1, zz), *_pj(X1, Y1, zz), g)
    else:
        u = _e(t, ta + .08 * D, ta + .42 * D); op = _e(t, ta + .38 * D, ta + .66 * D); lit = _e(t, ta + .62 * D, ta + .85 * D)
        far = _clipx(V3_OUT, -1); near = _clipx(V3_OUT, 1)
        _prism(c, far, 0, h, top=True)
        zo = (1 - u) * 3.4
        Y0, Y1, Z0, Z1 = -2.0, 2.65, -.5 + zo, h + .55 + zo
        sheet = [(0, Y0, Z0), (0, Y1, Z0), (0, Y1, Z1), (0, Y0, Z1)]
        _quad3(c, sheet, TEAL, 46 * u)
        # the cut faces in the plane: the body in front, the arch and spinous process behind, the canal between
        ca = u * (1 - sm(zo / 1.2)) if zo > 0 else u
        for ya, yb in ((-1.22, .03), (.69, 1.78)):
            _quad3(c, [(0, ya, 0), (0, yb, 0), (0, yb, h), (0, ya, h)], (250, 244, 226), 255 * ca)
            _quad3(c, [(0, ya + .07, .06), (0, yb - .07, .06), (0, yb - .07, h - .06), (0, ya + .07, h - .06)], (232, 220, 196), 255 * ca)
        _quad3(c, [(0, .03, 0), (0, .69, 0), (0, .69, h), (0, .03, h)], (40, 46, 66), 255 * ca)
        yf = -1.22 + HING * 1.22
        wedge = poly([_pj(0, yf, zc), _pj(0, 1.78, zc + .065), _pj(0, 1.78, zc - .065)])
        bone = skia.Path()
        for ya, yb in ((-1.22, .03), (.69, 1.78)):
            bone.addPoly([skia.Point(*_pj(0, ya, 0)), skia.Point(*_pj(0, yb, 0)), skia.Point(*_pj(0, yb, h)), skia.Point(*_pj(0, ya, h))], True)
        c.save(); c.clipPath(bone, True)
        c.drawPath(wedge, P((10, 12, 20), 255 * ca))
        if lit > 0.01:
            c.drawPath(wedge, SP(AMB, 4, 255 * lit))
        c.restore()
        if lit > 0.01:
            c.drawPath(wedge, P(AMB, 170 * lit * (.8 + .2 * math.sin(t * 2.4)), MaskFilter=blur(11), BlendMode=skia.BlendMode.kScreen))
        _quad3(c, sheet, TEAL, 30 * u, TEAL, 4)
        g = SP(TEAL, 10, 90 * u); g.setMaskFilter(blur(8)); g.setBlendMode(skia.BlendMode.kScreen); c.drawPath(poly([_pj(*q) for q in sheet]), g)
        na = 1 - op; dxn = 1.3 * op
        if na > 0.01:
            c.saveLayerAlpha(skia.Rect(V3_CX - 800, V3_CY - 500, V3_CX + 700, V3_CY + 420), int(255 * na))
            _prism(c, near, 0, h, top=True, dx=dxn, crack=1)
            c.restore()
    _finish(c, t)


if __name__ == '__main__':
    import os, sys, time
    os.makedirs('/tmp/scan', exist_ok=True)
    shots = [('monitor_axial', lambda c, t: monitor_axial(c, t, 0, 8, label='CT = computed tomography'), (0.6, 4, 8)),
             ('monitor_axial_hi', lambda c, t: monitor_axial(c, t, 0, 8, .02, .3), (0, 4, 8)),
             ('scanner', lambda c, t: scanner(c, t, 0, 8), (0.2, 3.1, 8)),
             ('stack', lambda c, t: stack(c, t, 0, 9, 7), (1.5, 5, 7.6)),
             ('belt', lambda c, t: belt(c, t, 0, 14, 9), (1, 5.4, 13)),
             ('slabs', lambda c, t: slabs(c, t, 0, 10), (2.2, 6.6, 10)),
             ('reformat', lambda c, t: reformat(c, t, 0, 8), (2.3, 4.4, 8)),
             ('monitor_sagittal', lambda c, t: monitor_sagittal(c, t, 0, 8, 3, 5), (1, 4, 8)),
             ('crossing_along', lambda c, t: crossing(c, t, 0, 6, 'along'), (0.5, 2.4, 6)),
             ('crossing_across', lambda c, t: crossing(c, t, 0, 6, 'across'), (1.4, 3.2, 6)),
             ('two_views', lambda c, t: two_views(c, t, 0, 6), (0, 3, 6)),
             ('mini_stack', lambda c, t: (_dark_bg(c, t), mini_stack(c, 960, 540, 1.0, t, 0), mini_stack(c, 400, 300, .6, t, 0)), (0.3, 0.8, 3)),
             ('monitor_axial_low', lambda c, t: monitor_axial(c, t, 0, 8, .8, 1.0), (0, 4, 8))]
    only = sys.argv[1:]
    for name, f, ts in shots:
        if only and not any(name.startswith(o) for o in only):
            continue
        for i, t in enumerate(ts):
            s = skia.Surface(W, H); t0 = time.time(); f(s.getCanvas(), t); d1 = time.time() - t0
            t0 = time.time(); f(s.getCanvas(), t + 1 / 30); d2 = time.time() - t0
            s.makeImageSnapshot().save(f'/tmp/scan/{name}_{i}.png', skia.kPNG)
            print(f'{name}_{i}  t={t}  first {d1:.3f} s  next {d2:.3f} s')
