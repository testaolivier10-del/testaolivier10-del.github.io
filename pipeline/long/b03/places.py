"""The forest of yt-apbio-03 (Sam, a lost day hiker, sits against a big tree). Everything is drawn in code (skia), house flat style.

Every view is f(c, t, look, z=1.0, px=0.0, py=0.0, part='all', fin=True, ...):
  look   'day' (overcast afternoon, cool green, pale shafts) | 'morning' (warm mist, the flashback) | 'dusk' (deep blue hour)
  z      camera push on the subject plane (1.0 .. about 1.8); far layers scale less, near layers more (parallax)
  px, py camera pan in subject plane pixels (keep |px|, |py| <= 110 at z = 1; more room once z > 1)
  part   'all' | 'back' (everything behind the subject, no finish) | 'front' (what is in front of the subject, then the finish)
  fin    False leaves fin.finish() to the caller
To put a person or the deer INTO a view:  view(c, t, look, z, px, py, part='back');  subject(c, 'view', z, px, py);
  draw in scene coordinates;  c.restore();  view(c, t, look, z, px, py, part='front').     to_screen() maps one point.

Views: behind_sam, up_trunks (returns the clean band's rect on screen), moss_top, bark_close (returns the inset rect on screen),
clearing, dusk_beams (calm=0..1 quiets the lower two thirds for the end card). Constants: UP_BAND, BARK_INSET, CLEAR.
"""
import sys, math
sys.path[:0] = ['/home/claude/lv_b03']
import numpy as np
import skia
from kit import C, P, SP, sm, W, H, blur
from fin import finish, lgrad, rr, poly, mixc

MARG = 150                                                    # cached layers are this much bigger than the frame on every side
SCREEN, PLUS = skia.BlendMode.kScreen, skia.BlendMode.kPlus
LIN = skia.SamplingOptions(skia.FilterMode.kLinear)
TAU = 2 * math.pi

# ------------------------------------------------------------------------------------------------------------ the three looks
LOOKS = {
    'day': dict(
        sky=((218, 238, 229), (200, 227, 216)), fog=(206, 230, 220), glow=None,
        trunk=[((172, 200, 190), (186, 212, 202)), ((143, 170, 158), (160, 186, 172)), ((115, 134, 120), (138, 156, 138)), ((93, 110, 97), (120, 136, 114))],
        gnd=[(176, 204, 190), (150, 180, 160), (112, 144, 110)],
        bark=dict(base=(106, 80, 60), lit=(134, 102, 76), dark=(50, 37, 29), shade=(80, 60, 46), edge=(190, 154, 112)),
        moss=((86, 124, 54), (108, 142, 62), (62, 96, 48)), fern=((74, 138, 80), (42, 102, 64)), twig=(112, 80, 60),
        leaf=((168, 120, 60), (120, 82, 46)), shaft=((236, 250, 240), 0.34), mote=(250, 255, 245), front=(30, 62, 44),
        grade=dict(warm=6, vig=0.14, lift=0.0), light=1),
    'morning': dict(
        sky=((252, 236, 204), (244, 218, 176)), fog=(248, 226, 188), glow=((255, 240, 200), 0.55, (0.70, 0.30)),
        trunk=[((230, 206, 166), (242, 222, 184)), ((204, 178, 138), (226, 202, 160)), ((164, 138, 104), (198, 170, 126)), ((132, 108, 82), (176, 146, 104))],
        gnd=[(232, 208, 164), (204, 184, 134), (160, 152, 96)],
        bark=dict(base=(122, 86, 58), lit=(158, 114, 76), dark=(60, 40, 30), shade=(92, 64, 46), edge=(236, 184, 120)),
        moss=((112, 132, 56), (150, 160, 70), (78, 100, 48)), fern=((112, 150, 72), (62, 106, 58)), twig=(126, 86, 58),
        leaf=((196, 132, 60), (140, 88, 44)), shaft=((255, 236, 190), 0.50), mote=(255, 246, 214), front=(64, 70, 40),
        grade=dict(warm=22, vig=0.13, lift=0.0), light=1),
    'dusk': dict(
        sky=((44, 58, 116), (70, 96, 168)), fog=(96, 126, 190), glow=((128, 170, 226), 0.80, (0.60, 0.62)),
        trunk=[((60, 78, 140), (70, 90, 152)), ((44, 60, 116), (54, 72, 128)), ((27, 42, 88), (38, 56, 104)), ((15, 26, 60), (26, 40, 82))],
        gnd=[(74, 100, 164), (40, 60, 112), (18, 32, 66)],
        bark=dict(base=(30, 34, 68), lit=(42, 50, 92), dark=(10, 13, 34), shade=(20, 24, 52), edge=(84, 104, 162)),
        moss=((24, 50, 58), (34, 70, 68), (14, 30, 48)), fern=((30, 56, 92), (14, 28, 60)), twig=(40, 44, 84),
        leaf=((52, 58, 96), (34, 38, 72)), shaft=((150, 180, 240), 0.0), mote=(170, 196, 255), front=(7, 14, 36),
        grade=dict(warm=0, vig=0.20, lift=0.0), light=-1),
}
WARM = (255, 206, 140)                                        # flashlight light

_CACHE = {}


def _cached(key, make):
    v = _CACHE.get(key)
    if v is None:
        v = _CACHE[key] = make()
    return v


def _layer(key, draw, soft=0.0, box=None):
    """a static layer drawn once into an image: (image, x, y). box = (x0, y0, x1, y1) in scene coordinates (default: the frame
    plus MARG on every side)"""
    def make():
        x0, y0, x1, y1 = box or (-MARG, -MARG, W + MARG, H + MARG)
        S = skia.Surface(int(x1 - x0), int(y1 - y0)); cc = S.getCanvas(); cc.clear(0); cc.translate(-x0, -y0)
        if soft: cc.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.Blur(soft, soft)))
        draw(cc)
        if soft: cc.restore()
        return (S.makeImageSnapshot(), x0, y0)
    return _cached(key, make)


def _picture(key, draw):
    def make():
        rec = skia.PictureRecorder(); cc = rec.beginRecording(skia.Rect(-MARG * 3, -MARG * 3, W + MARG * 3, H + MARG * 3)); draw(cc)
        return rec.finishRecordingAsPicture()
    return _cached(key, make)


def _fog_bake(cc, col, y0, y1, a):
    """tint what is already on the layer toward the mist, more toward the ground (the layer's own pixels only)"""
    sh = skia.GradientShader.MakeLinear([skia.Point(0, y0), skia.Point(0, y1)], [C(col, 0), C(col, 255 * a)])
    cc.drawRect(skia.Rect(-MARG, -MARG, W + MARG, H + MARG), skia.Paint(Shader=sh, BlendMode=skia.BlendMode.kSrcATop))


# ------------------------------------------------------------------------------------------------------------ the camera
FOCUS = dict(behind_sam=(960.0, 470.0), up_trunks=(1240.0, 150.0), moss_top=(960.0, 540.0), bark_close=(960.0, 540.0),
             clearing=(1000.0, 600.0), dusk_beams=(960.0, 560.0))


def _push(c, view, z, px, py, k):
    fx, fy = FOCUS[view]; zl = 1 + (z - 1) * k
    c.save(); c.translate(fx, fy); c.scale(zl, zl); c.translate(-fx - px * k, -fy - py * k)


def subject(c, view, z=1.0, px=0.0, py=0.0, k=1.0):
    """c.save() plus the subject plane's camera: draw the person or the deer in scene coordinates, then c.restore()"""
    _push(c, view, z, px, py, k)


def to_screen(view, x, y, z=1.0, px=0.0, py=0.0, k=1.0):
    fx, fy = FOCUS[view]; zl = 1 + (z - 1) * k
    return (fx + (x - fx - px * k) * zl, fy + (y - fy - py * k) * zl)


def _img(c, im, a=1.0):
    c.drawImage(im[0], im[1], im[2], LIN, None if a >= 0.999 else P((255, 255, 255), 255 * a))


# ------------------------------------------------------------------------------------------------------------ small shapes
def spline(pts, closed=True):
    """a smooth path through the points (Catmull Rom as cubics)"""
    n = len(pts); p = skia.Path(); p.moveTo(*pts[0])
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        if closed:
            p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        else:
            p0, p1, p2, p3 = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, n - 1)]
        p.cubicTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1])
    if closed: p.close()
    return p


def blob(rs, cx, cy, rx, ry, n=9, jit=0.22, rot=0.0):
    pts = []
    for i in range(n):
        a = TAU * i / n + rot; r = 1 + rs.uniform(-jit, jit)
        pts.append((cx + rx * r * math.cos(a), cy + ry * r * math.sin(a)))
    return spline(pts)


def rglow(c, cx, cy, rx, ry, col, a, mode=SCREEN):
    """a soft elliptical glow as a radial gradient (cheap: no blur)"""
    if a <= 0.5: return
    m = skia.Matrix(); m.setScale(1.0, ry / rx, cx, cy)
    sh = skia.GradientShader.MakeRadial(skia.Point(cx, cy), rx, [C(col, a), C(col, a * 0.45), C(col, 0)], [0, 0.45, 1], localMatrix=m)
    c.drawRect(skia.Rect(cx - rx, cy - ry, cx + rx, cy + ry), skia.Paint(Shader=sh, BlendMode=mode, AntiAlias=True))


def taper(pts, w0, w1):
    """a tapered ribbon along a polyline (a root, a twig, a branch)"""
    n = len(pts); L, R = [], []
    for i, (x, y) in enumerate(pts):
        a = pts[max(i - 1, 0)]; b = pts[min(i + 1, n - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1.0
        w = (w0 + (w1 - w0) * i / (n - 1)) / 2
        L.append((x - dy / d * w, y + dx / d * w)); R.append((x + dy / d * w, y - dx / d * w))
    return spline(L + R[::-1]) if n > 2 else poly(L + R[::-1])


# ------------------------------------------------------------------------------------------------------------ ferns
def _frond(L, wid, curl):
    """one fern frond growing up from (0, 0): two paths of leaflets (the lit side, the shaded side) and the rachis"""
    n = max(14, int(L / 7.5)); ds = L / n
    x = y = 0.0; A, B = skia.Path(), skia.Path(); spine = [(0.0, 0.0)]
    for i in range(1, n + 1):
        u = i / n; th = -math.pi / 2 + curl * u ** 1.5
        tx, ty = math.cos(th), math.sin(th); x += tx * ds; y += ty * ds; spine.append((x, y))
        if u < 0.16: continue
        prof = min(1.0, (u - 0.16) / 0.10 * 0.5 + 0.5) * (1.02 - u) ** 0.9 + 0.03
        ln = wid * prof; bw = ds * 0.44
        for side, path in ((1, A), (-1, B)):
            an = th + side * math.radians(70 - 22 * u)
            dx, dy = math.cos(an), math.sin(an)
            tipx, tipy = x + dx * ln + tx * ln * 0.16, y + dy * ln + ty * ln * 0.16
            path.moveTo(x - tx * bw, y - ty * bw)
            path.quadTo(x - tx * bw * 0.6 + dx * ln * 0.6, y - ty * bw * 0.6 + dy * ln * 0.6, tipx, tipy)
            path.quadTo(x + tx * bw * 1.6 + dx * ln * 0.55, y + ty * bw * 1.6 + dy * ln * 0.55, x + tx * bw, y + ty * bw)
            path.close()
    return A, B, taper(spine, max(2.4, wid * 0.05), 0.8)


def make_clump(seed, n=7, L=210.0, spread=1.1):
    rs = np.random.default_rng(seed); fr = []
    for i in range(n):
        a = ((i + 0.5) / n - 0.5) * 2 * spread + rs.uniform(-0.08, 0.08)
        Lf = L * rs.uniform(0.72, 1.0) * (1 - 0.22 * abs(a) / spread)
        fr.append((a, _frond(Lf, Lf * rs.uniform(0.2, 0.25), a * rs.uniform(0.7, 1.1) + rs.uniform(-0.12, 0.12)), rs.uniform(0, TAU)))
    fr.sort(key=lambda f: abs(f[0]))                          # upright ones behind, drooping ones in front
    return fr


_CLUMPS = [None] * 8


def clump(i):
    i %= 8
    if _CLUMPS[i] is None:
        _CLUMPS[i] = make_clump(40 + i, n=6 + i % 3, L=200 + 22 * (i % 4), spread=1.0 + 0.08 * (i % 3))
    return _CLUMPS[i]


def draw_clump(c, cl, x, y, s, t, cols, sway=1.0, a=255, flat=False):
    lite, dark = cols
    for (ang, (A, B, R), ph) in cl:
        c.save(); c.translate(x, y); c.scale(s, s)
        c.rotate(math.degrees(ang) * 0.8 + sway * (1.25 * math.sin(0.83 * t + ph) + 0.55 * math.sin(1.9 * t + 2.3 * ph)) * (0.5 + abs(ang)))
        if flat:
            pt = P(dark, a); c.drawPath(B, pt); c.drawPath(A, pt); c.drawPath(R, pt)
        else:
            c.drawPath(B, P(dark, a)); c.drawPath(A, P(lite, a)); c.drawPath(R, P(mixc(dark, (0, 0, 0), 0.15), a))
        c.restore()


# ------------------------------------------------------------------------------------------------------------ depth trunks (side on)
def _trunk_pts(x, w, top, gy, lean=0.0, flare=0.26):
    """left and right edge points of a straight tall trunk standing on gy (slight taper, a root flare at the foot)"""
    Lp, Rp = [], []
    f0 = gy - w * 1.3
    for y in np.linspace(top, gy + w * 0.12, 12):
        hw = w / 2 * (0.84 + 0.16 * (y - top) / (gy - top))
        if y > f0: hw += w * flare * ((y - f0) / (gy - f0)) ** 2.4
        xc = x + lean * (gy - y)
        Lp.append((xc - hw, y)); Rp.append((xc + hw, y))
    return Lp, Rp


def _bough(cc, rs, x, y, side, ln, col):
    """a conifer bough seen far off: a branch that droops, hung with twigs of uneven length"""
    pts = [(x, y - 3)]; n = int(rs.integers(7, 11)); us = np.sort(rs.uniform(0.08, 1.0, n))
    top = [(x + side * ln * u, y + ln * 0.24 * u * u - ln * 0.06 * math.sin(u * math.pi)) for u in np.linspace(0, 1, 6)]
    low = []
    for i, u in enumerate(us[::-1]):
        bx_, by_ = x + side * ln * u, y + ln * 0.24 * u * u
        d = ln * rs.uniform(0.06, 0.15) * (0.45 + math.sin(math.pi * min(1, u + 0.15)))
        low.append((bx_ + side * ln * 0.035, by_ + ln * 0.03)); low.append((bx_ - side * ln * rs.uniform(0.0, 0.03), by_ + d))
    cc.drawPath(poly(top + low), P(col))


def _trunks(cc, pal, k, xs, gy, wr, seed, boughs=0, seams=0, top=-MARG - 30, lean=0.012):
    rs = np.random.default_rng(seed); base, lit = pal['trunk'][k]; li = pal['light']; out = []
    for x in xs:
        w = rs.uniform(*wr); g = gy + rs.uniform(-10, 14)
        Lp, Rp = _trunk_pts(x, w, top, g, rs.uniform(-lean, lean))
        for j in range(boughs):
            by = rs.uniform(-60, 300); sd = rs.choice([-1, 1])
            _bough(cc, rs, x + sd * w * 0.3, by, sd, rs.uniform(1.8, 3.0) * w + 50, mixc(base, pal['fog'], 0.5))
        cc.drawPath(poly(Lp + Rp[::-1]), P(base))
        E = Rp if li > 0 else Lp; sw = -li * w * rs.uniform(0.12, 0.18)
        cc.drawPath(poly(E[:10] + [(px + sw * (1 - 0.5 * i / 9), py) for i, (px, py) in enumerate(E[:10])][::-1]), P(lit))
        for j in range(seams):                                # a few long bark seams, a shade darker
            sx = rs.uniform(-0.3, 0.2) * w; y0 = rs.uniform(top, g - 500); ln = rs.uniform(240, 620); sw2 = rs.uniform(3, 6) * w / 110
            cc.drawPath(poly([(x + sx, y0), (x + sx + sw2, y0 + ln * 0.5), (x + sx + sw2 * 0.3, y0 + ln), (x + sx - sw2 * 0.6, y0 + ln * 0.45)]), P(mixc(base, (0, 0, 0), 0.07)))
        out.append((x, w, g))
    return out


def _ground(cc, rs, gy, col, amp=14, dip=0.0):
    pts = [(-MARG - 20, H + MARG + 20)]
    ph = rs.uniform(0, 6)
    for x in np.linspace(-MARG - 20, W + MARG + 20, 26):
        pts.append((x, gy + amp * math.sin(x * 0.004 + ph) + amp * 0.5 * math.sin(x * 0.011 + 2 * ph) + dip * math.exp(-((x - W / 2) / 500) ** 2)))
    pts.append((W + MARG + 20, H + MARG + 20))
    p = spline(pts[1:-1], False); p.lineTo(*pts[-1]); p.lineTo(*pts[0]); p.close()
    cc.drawPath(p, P(col))


def _spread(rs, n, x0, x1, gap, avoid=()):
    xs = []; tries = 0
    while len(xs) < n and tries < 600:
        tries += 1; x = rs.uniform(x0, x1)
        if all(abs(x - q) > gap for q in xs) and not any(a < x < b for a, b in avoid): xs.append(x)
    return sorted(xs)


def _sky(cc, pal):
    lgrad(cc, (-MARG, -MARG, W + MARG, H + MARG), pal['sky'][0], pal['sky'][1])
    if pal['glow']:
        col, a, (gx, gy) = pal['glow']
        rglow(cc, W * gx, H * gy, 900, 520, col, 255 * a); rglow(cc, W * gx, H * gy, 420, 240, (255, 255, 255), 90 * a)


def _far_layers(view, look, gy=(690, 735), n=(11, 8), avoid=(), seed=1):
    """the sky and the two farthest rows of trunks, as one image"""
    pal = LOOKS[look]

    def draw(cc):
        rs = np.random.default_rng(seed); _sky(cc, pal)
        _trunks(cc, pal, 0, _spread(rs, n[0], -MARG, W + MARG, 70), gy[0], (30, 54), seed + 1, boughs=2)
        _ground(cc, rs, gy[0], pal['gnd'][0], 6)
        cc.drawRect(skia.Rect(-MARG, -MARG, W + MARG, H + MARG), P(pal['fog'], 60))
        _trunks(cc, pal, 1, _spread(rs, n[1], -MARG, W + MARG, 150, avoid), gy[1], (62, 96), seed + 2, boughs=1)
        _ground(cc, rs, gy[1], mixc(pal['gnd'][0], pal['gnd'][1], 0.5), 8)
        sh = skia.GradientShader.MakeLinear([skia.Point(0, gy[0] - 380), skia.Point(0, gy[1] + 20)], [C(pal['fog'], 0), C(pal['fog'], 190)])
        cc.drawRect(skia.Rect(-MARG, -MARG, W + MARG, H + MARG), skia.Paint(Shader=sh))
    return _layer((view, look, 'far'), draw)


def _static_fern(cc, i, x, y, s, cols):
    draw_clump(cc, clump(i), x, y, s, i * 1.7, cols, sway=0.6)


# ------------------------------------------------------------------------------------------------------------ life: mist, shafts, motes
def _mist_img():
    def make():
        w, h = 640, 96; S = skia.Surface(w, h); cc = S.getCanvas(); cc.clear(0); rs = np.random.default_rng(3)
        for k in range(15):
            x = rs.uniform(0, w); y = rs.uniform(26, 70); rx = rs.uniform(70, 170); ry = rs.uniform(9, 20); a = rs.uniform(60, 140)
            for dx in (-w, 0, w):
                cc.drawOval(skia.Rect(x + dx - rx, y - ry, x + dx + rx, y + ry), P((255, 255, 255), a, MaskFilter=blur(11)))
        return S.makeImageSnapshot()
    return _cached('mist', make)


def _mist_tint(col):
    def make():
        im = _mist_img(); S = skia.Surface(im.width(), im.height()); cc = S.getCanvas(); cc.clear(0)
        cc.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ColorFilter=skia.ColorFilters.Blend(C(col), skia.BlendMode.kSrcIn)))
        return S.makeImageSnapshot()
    return _cached(('mist', tuple(col)), make)


def mist(c, t, col, y, h, a, speed=14.0, ph=0.0, wide=2600.0):
    """a band of mist drifting sideways (wraps without a seam)"""
    if a <= 0.01: return
    im = _mist_tint(col); off = ((t * speed + ph * wide) % wide)
    pt = P((255, 255, 255), 255 * min(1.0, a))
    for x0 in (-MARG - off, -MARG - off + wide):
        if x0 < W + MARG and x0 + wide > -MARG:
            c.drawImageRect(im, skia.Rect(x0, y - h / 2, x0 + wide, y + h / 2), LIN, pt)


def shaft(c, pal, x0, w0, x1, w1, y0, y1, a):
    """one pale shaft of light: bright where it comes in, gone before the ground"""
    col, k = pal['shaft']; a *= k
    if a <= 0.004: return
    sh = skia.GradientShader.MakeLinear([skia.Point(x0, y0), skia.Point(x1, y1)], [C(col, 255 * a), C(col, 150 * a), C(col, 0)], [0, 0.55, 1])
    for f in (1.0, 0.55):
        c.drawPath(poly([(x0 - w0 * f / 2, y0), (x0 + w0 * f / 2, y0), (x1 + w1 * f / 2, y1), (x1 - w1 * f / 2, y1)]), skia.Paint(Shader=sh, AntiAlias=True))


def shafts(c, t, pal, defs, a=1.0):
    """the view's shafts, baked into one half resolution image that breathes slowly and leans a few pixels"""
    if pal['shaft'][1] * a <= 0.004: return
    def make():
        S = skia.Surface((W + 2 * MARG) // 2, (H + 2 * MARG) // 2); cc = S.getCanvas(); cc.clear(0); cc.translate(MARG / 2, MARG / 2); cc.scale(0.5, 0.5)
        for (x0, w0, x1, w1, y0, y1, k) in defs: shaft(cc, pal, x0, w0, x1, w1, y0, y1, k)
        return S.makeImageSnapshot()
    im = _cached(('shafts', id(defs), tuple(pal['shaft'][0])), make)
    k = a * (0.82 + 0.13 * math.sin(t * 0.31) + 0.05 * math.sin(t * 0.83 + 1))
    dx = 4 * math.sin(t * 0.17)
    c.drawImageRect(im, skia.Rect(-MARG + dx, -MARG, W + MARG + dx, H + MARG), LIN, P((255, 255, 255), 255 * k))


def motes(c, t, pal, defs, n=10, a=1.0, seed=5):
    """dust and tiny insects floating in the shafts"""
    rs = np.random.default_rng(seed); col = pal['mote']
    for (x0, w0, x1, w1, y0, y1, k) in defs:
        for j in range(n):
            u0 = rs.uniform(0.05, 0.75); v = rs.uniform(-0.42, 0.42); sp = rs.uniform(0.006, 0.016); ph = rs.uniform(0, TAU); r = rs.uniform(1.4, 3.0)
            u = (u0 + t * sp) % 0.8
            x = x0 + (x1 - x0) * u + v * (w0 + (w1 - w0) * u) + 9 * math.sin(t * 0.4 + ph)
            y = y0 + (y1 - y0) * u + 6 * math.sin(t * 0.63 + 1.7 * ph)
            ed = min(1.0, u / 0.08, (0.8 - u) / 0.12)
            c.drawCircle(x, y, r, P(col, a * ed * (70 + 80 * (0.5 + 0.5 * math.sin(t * 1.1 + ph)))))


def _front_ferns(view, look, spec, soft=5.0):
    """the nearest ferns, out of focus, in the frame's lower corners (one image; it rocks a little as a whole)"""
    pal = LOOKS[look]

    def draw(cc):
        for (i, x, y, s) in spec:
            draw_clump(cc, clump(i), x, y, s, i * 2.1, (mixc(pal['front'], pal['fern'][1], 0.35), pal['front']), sway=0.5)
    return _layer((view, look, 'front'), draw, soft, box=(-MARG, 560, W + MARG, H + MARG))


# ====================================================================================================== bark plates
def _plates(rs, hw, cx, y0, y1, thetas, knot=90.0, plen=(240, 600), gap=5.0, persp=None, skip=None, split=0.22):
    """bark plates on a trunk whose half width at y is hw(y): columns between wandering seams, cut by chevron breaks, some
    columns split in two for a stretch. returns [(polygon points, tone -1..1, lit edge points (right), top edge points)]"""
    nk = int((y1 - y0) / knot) + 3; ys = [y0 + (i - 1) * knot for i in range(nk)]
    fr = [[math.sin(th) + (rs.uniform(-0.05, 0.05) if 0 < j < len(thetas) - 1 else 0.0) for _ in ys] for j, th in enumerate(thetas)]

    def bx(j, y, mid=0.0):
        u = (y - ys[0]) / knot; i = int(max(0, min(nk - 2, math.floor(u))))
        f = fr[j][i] + (fr[j][i + 1] - fr[j][i]) * (u - i)
        if mid:
            f2 = fr[j + 1][i] + (fr[j + 1][i + 1] - fr[j + 1][i]) * (u - i); f += (f2 - f) * mid
        return cx(y) + f * hw(y)
    out = []

    def ycut(cut, f):
        sl, af, ah = cut
        return sl * (1 - 2 * f) + ah * (f / af if f < af else (1 - f) / (1 - af))

    def plate(j, ma, mb, ya, yb, ca, cb, k):
        """one plate between the fractions ma..mb of column j; ca, cb = (slant, apex fraction, apex height) of the cuts above and below"""
        g = rs.uniform(0.7, 1.5) * gap * k; n = max(2, int((yb - ya) / knot) + 1)
        Lp = [(bx(j, yy, ma) + g, yy) for yy in np.linspace(ya + ycut(ca, ma) + g, yb + ycut(cb, ma) - g, n)]
        Rp = [(bx(j, yy, mb) - g, yy) for yy in np.linspace(ya + ycut(ca, mb) + g, yb + ycut(cb, mb) - g, n)]
        if Rp[0][0] - Lp[0][0] < 7 * k or (skip and skip(Lp, Rp)): return
        top = [(bx(j, ya + ca[2], ca[1]), ya + ca[2] + g)] if ma + 0.08 < ca[1] < mb - 0.08 else []
        bot = [(bx(j, yb + cb[2], cb[1]), yb + cb[2] - g)] if ma + 0.08 < cb[1] < mb - 0.08 else []
        out.append((Lp + bot + Rp[::-1] + top, math.sin((thetas[j] + thetas[j + 1]) / 2) + (ma + mb - 1) * 0.1, Rp, [Lp[0]] + top + [Rp[0]]))
    for j in range(len(thetas) - 1):
        y = y0 - rs.uniform(0, plen[0]); cut = (0.0, 0.5, 0.0)
        while y < y1:
            k = persp(y) if persp else 1.0
            ln = rs.uniform(*plen) * k; yb = y + ln
            cut2 = (rs.uniform(-24, 24) * k, rs.uniform(0.25, 0.75), rs.choice([-1, 1]) * rs.uniform(12, 40) * k)
            wide = bx(j + 1, y) - bx(j, y)
            if rs.random() < split and wide > 70 * k:
                m = rs.uniform(0.38, 0.62)
                plate(j, 0.0, m, y, yb, cut, cut2, k); plate(j, m, 1.0, y, yb, cut, cut2, k)
            else:
                plate(j, 0.0, 1.0, y, yb, cut, cut2, k)
            y = yb; cut = cut2
    return out


def _draw_plates(cc, plates, bk, li, rs, edge_w=6.0, var=0.06, persp=None):
    for (pts, tone, Rp, Tp) in plates:
        u = 0.5 + 0.5 * max(-1.0, min(1.0, tone)) * li               # 0 away from the light .. 1 toward it
        col = mixc(bk['shade'], bk['base'], min(1, u * 1.7)) if u < 0.58 else mixc(bk['base'], bk['lit'], (u - 0.58) / 0.42)
        col = mixc(col, (0, 0, 0) if rs.random() < 0.5 else bk['lit'], rs.uniform(0, var))
        cc.drawPath(poly(pts), P(col))
        k = persp(pts[0][1]) if persp else 1.0
        n = len(Rp); E = Rp if li > 0 else pts[:n]
        ew = edge_w * k * (0.45 + 0.9 * u)
        cc.drawPath(poly(E + [(x - li * ew, y + ew * 0.3) for (x, y) in E][::-1]), P(mixc(col, bk['edge'], 0.3 + 0.5 * u)))
        cc.drawPath(poly(Tp + [(x - li * ew * 0.3, y + ew * 0.95) for (x, y) in Tp][::-1]), P(mixc(col, bk['edge'], 0.18 + 0.3 * u)))


# ====================================================================================================== behind_sam
BT = dict(cx=960.0, w=1010.0, top=-MARG * 3 - 40, flare=830.0, gy=1040.0)      # the big trunk at z = 1


def _bt_hw(y):
    hw = BT['w'] / 2 * (0.93 + 0.07 * (y - BT['top']) / (BT['gy'] - BT['top']))
    if y > BT['flare']: hw += 120 * ((y - BT['flare']) / (BT['gy'] - BT['flare'])) ** 2.0
    return hw


def _big_trunk_path():
    ys = np.linspace(BT['top'], BT['gy'] + 60, 30)
    return poly([(BT['cx'] - _bt_hw(y), y) for y in ys] + [(BT['cx'] + _bt_hw(y), y) for y in ys[::-1]])


def _big_trunk(look):
    pal = LOOKS[look]; bk = pal['bark']; li = pal['light']

    def draw(cc):
        rs = np.random.default_rng(21)
        for sd in (-1, 1):                                    # roots running out from under the trunk into the moss
            for (dy, ln, w0, drop) in ((250, 520, 150, 250), (120, 380, 110, 140)):
                x0 = BT['cx'] + sd * (_bt_hw(BT['gy'] - dy) - 90); y0 = BT['gy'] - dy
                pts = [(x0, y0), (x0 + sd * ln * 0.3, y0 + drop * 0.42), (x0 + sd * ln * 0.62, y0 + drop * 0.78), (x0 + sd * ln, y0 + drop)]
                shd = sd * li < 0
                cc.drawPath(taper(pts, w0, 10), P(mixc(bk['base'], bk['shade'], 0.75 if shd else 0.2)))
                cc.drawPath(taper([(x + sd * 4, y - w0 * 0.30 * (1 - i / 3.4)) for i, (x, y) in enumerate(pts)], w0 * 0.2, 3), P(mixc(bk['base'], bk['edge'], 0.12 if shd else 0.5)))
                cc.drawPath(taper([(x - sd * 6, y + w0 * 0.28 * (1 - i / 3.4)) for i, (x, y) in enumerate(pts)], w0 * 0.3, 3), P(mixc(bk['shade'], bk['dark'], 0.5)))
        cc.drawPath(_big_trunk_path(), P(bk['dark']))
        th = [math.radians(a) for a in (-90, -76, -61, -49, -33, -20, -4, 8, 24, 36, 52, 64, 78, 90)]
        pl = _plates(rs, _bt_hw, lambda y: BT['cx'], BT['top'], BT['gy'] + 40, th)
        _draw_plates(cc, pl, bk, li, rs)
    return _picture(('bt', look), draw)


def _sam_ground(look):
    pal = LOOKS[look]; mo = pal['moss']

    def draw_back(cc):
        rs = np.random.default_rng(8)
        _ground(cc, rs, 936, mixc(mo[2], pal['fog'], 0.3), 10)
        for (i, x, y, s) in ((2, 250, 950, 0.55), (5, 1680, 946, 0.6), (1, 60, 956, 0.5), (3, 1850, 952, 0.52)):
            _static_fern(cc, i, x, y, s, (mixc(pal['fern'][0], pal['fog'], 0.3), mixc(pal['fern'][1], pal['fog'], 0.3)))

    def draw_lip(cc):
        rs = np.random.default_rng(9)
        _ground(cc, rs, 1012, mo[0], 16, dip=26)
        for k in range(30):
            x = rs.uniform(-MARG, W + MARG); y = rs.uniform(1022, H + MARG)
            cc.drawPath(blob(rs, x, y, rs.uniform(60, 190), rs.uniform(10, 26), 8, 0.3), P(mo[1] if k % 3 else mo[2]))
        for k in range(7):
            _leaf(cc, rs, rs.uniform(0, W), rs.uniform(1040, H + 40), rs.uniform(30, 46), rs.uniform(-0.5, 0.5), pal['leaf'])
    box = (-MARG, 700, W + MARG, H + MARG)
    return _layer(('sam', look, 'gnd0'), draw_back, box=box), _layer(('sam', look, 'gnd1'), draw_lip, box=(-MARG, 940, W + MARG, H + MARG))


SAM_SHAFTS = [(1500, 150, 1120, 330, -140, 860, 0.8), (1900, 120, 1600, 260, -140, 800, 0.55), (420, 110, 130, 250, -140, 820, 0.6)]
SAM_FERNS = [(0, 300, 1062, 1.2), (4, 80, 1090, 1.0), (6, 1620, 1066, 1.15), (2, 1850, 1094, 1.05)]


def behind_sam(c, t, look='day', z=1.0, px=0.0, py=0.0, part='all', fin=True, warm=0.0, wx=None, life=1.0):
    """The big trunk Sam leans on, in the middle of the frame, with the forest going back on both sides.
    z = 1 suits a medium close person (head about 380 px tall), z about 1.6 the close shot (the trunk is a vector picture, it stays crisp).
    warm 0..1 with wx (scene x of its centre; default a slow sweep): the flashlight's light crossing the trunk at dusk."""
    pal = LOOKS[look]; v = 'behind_sam'
    if part != 'front':
        _push(c, v, z, px, py, 0.30); _img(c, _far_layers(v, look, avoid=((560, 1360),), seed=11)); c.restore()
        _push(c, v, z, px, py, 0.52)
        mist(c, t, pal['fog'], 700, 230, 0.55, 9, 0.2)
        _img(c, _layer((v, look, 'mid'), lambda cc: (_trunks(cc, pal, 2, [142, 1760], 812, (128, 160), 31, seams=2), _fog_bake(cc, pal['fog'], 380, 840, 0.72))))
        mist(c, t, pal['fog'], 800, 260, 0.6, 16, 0.6)
        c.restore()
        _push(c, v, z, px, py, 0.75); shafts(c, t, pal, SAM_SHAFTS); motes(c, t, pal, SAM_SHAFTS, 9, life); c.restore()
        _push(c, v, z, px, py, 1.0)
        g0, g1 = _sam_ground(look)
        _img(c, g0); c.drawPicture(_big_trunk(look)); _img(c, g1)
        if warm > 0.01:
            x = wx if wx is not None else 960 + 420 * math.sin(t * 0.45)
            c.save(); c.clipPath(_big_trunk_path(), True)
            rglow(c, x, 470 + 30 * math.sin(t * 0.7), 560, 760, WARM, 150 * warm, PLUS); rglow(c, x, 470, 240, 420, (255, 232, 190), 60 * warm, PLUS)
            c.restore()
        for (i, x, y, s) in SAM_FERNS: draw_clump(c, clump(i), x, y, s, t, pal['fern'], sway=life)
        c.restore()
    if part != 'back':
        _push(c, v, z, px, py, 1.45)
        im = _front_ferns(v, look, ((3, -40, 1250, 2.3), (7, 1950, 1260, 2.4)))
        for sd, ox in ((-1, 0), (1, 0)):
            c.save(); c.clipRect(skia.Rect(-MARG, -MARG, 960, H + MARG) if sd < 0 else skia.Rect(960, -MARG, W + MARG, H + MARG))
            c.translate(6 * math.sin(t * 0.5 + sd) * life, 3 * math.sin(t * 0.37 + 2 * sd) * life); _img(c, im); c.restore()
        c.restore()
        mist(c, t, pal['fog'], 1010, 300, 0.22, 26, 0.35)
        if fin: finish(c, t, **pal['grade'])


# ====================================================================================================== up_trunks
VPX, VPY = FOCUS['up_trunks']
UPT = dict(half=0.385, tip=44.0)                              # the tree Sam leans on: half angle at the vanishing point, where it ends
UP_BAND = (VPX - 86.0, 575.0, VPX + 86.0, 1062.0)             # the clean band inside it (scene coordinates, z = 1)
UP_R = 2100.0


def _up_hw(y):
    return max(0.0, y - VPY) * math.tan(UPT['half'])


def _vp(d, a):
    return (VPX + d * math.cos(a), VPY + d * math.sin(a))


def _pad(cc, rs, x, y, ang, ln, wd, col):
    """a flat spray of needles on a branch, seen from below: a lens with a finely toothed edge"""
    n = 9; ca, sa = math.cos(ang), math.sin(ang); up, dn = [], []
    for i in range(n + 1):
        u = i / n; w = wd * math.sin(math.pi * (0.06 + 0.94 * u) ** 0.75) * rs.uniform(0.85, 1.12)
        px_, py_ = x + ca * ln * u, y + sa * ln * u
        up.append((px_ - sa * w, py_ + ca * w)); dn.append((px_ + sa * w, py_ - ca * w))
        if i < n:
            m = (i + 0.62) / n; mx, my = x + ca * ln * m, y + sa * ln * m; w2 = wd * 0.8 * math.sin(math.pi * (0.06 + 0.94 * m) ** 0.75)
            up.append((mx - sa * w2, my + ca * w2)); dn.append((mx + sa * w2, my - ca * w2))
    cc.drawPath(poly(up + dn[::-1]), P(col))


def _up_boughs(cc, rs, a, d0, span, n, L0, cols, big=1.0):
    """the branches of one tree seen from below: they leave the trunk sideways in whorls, small near the vanishing point (far
    up), larger toward the viewer; each carries overlapping sprays of needles. Backlit: palest near the bright opening."""
    for i in range(n):
        d = d0 + span * ((i + rs.uniform(0.1, 0.9)) / n) ** 1.2
        for sd in (-1, 1):
            if rs.random() < 0.12: continue
            ba = a + sd * (math.pi / 2 + rs.uniform(-0.5, 0.25)); ln = L0 * (0.4 + d / 380.0) * rs.uniform(0.7, 1.15) * big
            x, y = _vp(d, a); ex, ey = x + math.cos(ba) * ln, y + math.sin(ba) * ln
            u_far = min(1.0, d / (d0 + span)); col = mixc(cols[0], cols[1], u_far * rs.uniform(0.7, 1.0)); dk = mixc(col, cols[2], 0.4)
            cc.drawPath(taper([(x, y), ((x + ex) / 2, (y + ey) / 2 + rs.uniform(-0.05, 0.05) * ln), (ex, ey)], max(1.4, ln * 0.03), 0.8), P(cols[2]))
            for u in (0.3, 0.48, 0.66, 0.84):
                px_, py_ = x + (ex - x) * u, y + (ey - y) * u; pl = ln * rs.uniform(0.3, 0.42) * (1.15 - 0.45 * u)
                _pad(cc, rs, px_, py_, ba - 0.62, pl, pl * 0.21, dk); _pad(cc, rs, px_, py_, ba + 0.62, pl, pl * 0.21, col)
            _pad(cc, rs, x + (ex - x) * 0.8, y + (ey - y) * 0.8, ba, ln * 0.36, ln * 0.07, col)


def _up_wedge(cc, a, ha, d_tip, base, lit, li):
    cc.drawPath(poly([_vp(d_tip, a - ha * 0.9), _vp(d_tip, a + ha * 0.9), _vp(UP_R, a + ha), _vp(UP_R, a - ha)]), P(base))
    s = li if math.sin(a) > -0.2 else -li
    cc.drawPath(poly([_vp(d_tip, a - s * ha * 0.9), _vp(UP_R, a - s * ha), _vp(UP_R, a - s * ha * 0.52), _vp(d_tip, a - s * ha * 0.6)]), P(lit))


UP_TREES = [                                                  # per depth: (angle from the vanishing point, half angle, where it ends)
    [(-0.42, 0.016, 70), (-0.08, 0.02, 95), (0.36, 0.015, 60), (0.78, 0.018, 85), (2.2, 0.014, 60), (2.48, 0.02, 100), (2.72, 0.015, 70), (2.98, 0.021, 110),
     (3.22, 0.016, 80), (3.5, 0.02, 90), (3.95, 0.015, 60), (4.5, 0.018, 75), (5.2, 0.016, 70)],
    [(0.14, 0.036, 130), (0.62, 0.03, 110), (2.32, 0.034, 120), (2.62, 0.04, 150), (3.08, 0.033, 120), (3.36, 0.042, 150), (4.2, 0.034, 110), (5.5, 0.036, 120)],
    [(0.42, 0.066, 190), (0.93, 0.05, 150), (2.44, 0.058, 165), (2.86, 0.075, 210), (3.26, 0.06, 180)],
]


def _crown_cols(pal, depth):
    sky = pal['sky'][0]; g = mixc(pal['fern'][1], pal['trunk'][2][0], 0.3)
    return [mixc(mixc(g, pal['fern'][0], 0.75), sky, min(0.9, depth + 0.22)), mixc(g, sky, depth), mixc(mixc(g, (0, 0, 0), 0.3), sky, depth)]


def _up_layer(look, k):
    pal = LOOKS[look]; li = pal['light']

    def draw(cc):
        rs = np.random.default_rng(60 + k)
        if k == 0:                                            # the bright opening
            cc.drawRect(skia.Rect(-MARG, -MARG, W + MARG, H + MARG), P(mixc(pal['sky'][1], pal['trunk'][0][0], 0.6)))
            top = (255, 255, 250) if look != 'dusk' else (132, 160, 222)
            rglow(cc, VPX, VPY, 1500, 1250, mixc(pal['sky'][0], top, 0.5), 255, skia.BlendMode.kSrcOver); rglow(cc, VPX, VPY, 640, 520, top, 240, skia.BlendMode.kSrcOver)
        span, n, L0, dep = ((330, 15, 46, 0.6), (470, 16, 66, 0.34), (600, 17, 90, 0.1))[k]
        for (a, ha, dt) in UP_TREES[k]:
            _up_wedge(cc, a, ha, dt, *pal['trunk'][k], li)
        for (a, ha, dt) in UP_TREES[k]:
            _up_boughs(cc, rs, a, dt * 0.8, span, n, L0, _crown_cols(pal, dep))
    return _layer(('up', look, k), draw)


def _up_big_path():
    yt, yb = VPY + UPT['tip'], H + MARG * 3
    return poly([(VPX - _up_hw(yt), yt), (VPX + _up_hw(yt), yt), (VPX + _up_hw(yb), yb), (VPX - _up_hw(yb), yb)])


def _up_big(look):
    pal = LOOKS[look]; bk = pal['bark']; li = pal['light']
    x0, y0, x1, y1 = UP_BAND

    def skip(Lp, Rp):
        xa = min(p[0] for p in Lp); xb = max(p[0] for p in Rp); ya = min(Lp[0][1], Rp[0][1]); yb = max(Lp[-1][1], Rp[-1][1])
        return xa < x1 + 14 and xb > x0 - 14 and yb > y0 - 60

    def draw(cc):
        rs = np.random.default_rng(77)
        cc.drawPath(_up_big_path(), P(bk['dark']))
        persp = lambda y: max(0.08, (y - VPY) / (H - VPY))
        th = [math.radians(a) for a in (-90, -72, -56, -42, -28, -13, 0, 13, 28, 42, 56, 72, 90)]
        pl = _plates(rs, _up_hw, lambda y: VPX, VPY + UPT['tip'] + 4, H + MARG * 3, th, knot=70, plen=(260, 560), gap=6.0, persp=persp, skip=skip, split=0.15)
        # the clean band: one long smooth face of bark between the plates, a little darker so the rings read on it
        yt = y0 - 150; face = [(VPX - _up_hw(yt) * 0.2, yt), (VPX + _up_hw(yt) * 0.2, yt), (x1 + 26, y0 - 20), (x1 + 60, H + MARG * 3), (x0 - 60, H + MARG * 3), (x0 - 26, y0 - 20)]
        fc = mixc(bk['base'], bk['shade'], 0.55)
        cc.drawPath(poly(face), P(fc))
        cc.drawPath(poly([face[1], face[2], face[3], (face[3][0] - 12, face[3][1]), (face[2][0] - 9, face[2][1] + 10), (face[1][0] - 3, face[1][1] + 30)]), P(mixc(fc, bk['edge'], 0.4)))
        _draw_plates(cc, pl, bk, li, rs, edge_w=8.0, persp=persp)
        _up_boughs(cc, rs, math.pi / 2, UPT['tip'] - 26, 300, 13, 84, _crown_cols(pal, 0.0))
    return _picture(('upbig', look), draw)


UP_SHAFTS = [(VPX - 40, 70, 380, 520, VPY + 20, 1180, 0.8), (VPX + 60, 60, 1960, 460, VPY + 30, 900, 0.5), (VPX - 70, 60, -60, 430, VPY + 10, 520, 0.6)]


def _sprig(look):
    """a low branch right over Sam's head, out of focus: twig and sprays of needles"""
    pal = LOOKS[look]

    def draw(cc):
        rs = np.random.default_rng(15); col = pal['front']; c2 = mixc(pal['front'], pal['fern'][1], 0.4)
        for (x, y, ang, ln) in ((-120, 90, 0.34, 560), (-90, -40, 0.05, 420)):
            ex, ey = x + math.cos(ang) * ln, y + math.sin(ang) * ln
            cc.drawPath(taper([(x, y), ((x + ex) / 2, (y + ey) / 2 - 18), (ex, ey)], 15, 3), P(col))
            for u in np.linspace(0.3, 1.0, 6):
                for sd in (-1, 1):
                    _pad(cc, rs, x + (ex - x) * u, y + (ey - y) * u - 18 * math.sin(u * math.pi), ang + sd * rs.uniform(0.55, 0.9), rs.uniform(120, 180), 19, c2 if sd > 0 else col)
    return _layer(('sprig', look), draw, 6.0, box=(-MARG, -MARG, 760, 520))


def up_trunks(c, t, look='day', z=1.0, px=0.0, py=0.0, part='all', fin=True, warm=0.0, life=1.0):
    """Sam's view up the trunks: they converge on the bright opening in the canopy (upper right), shafts come down, and the
    tree he leans on rises from the bottom of the frame. Returns the clean band inside that trunk as (x0, y0, x1, y1) ON SCREEN
    (at z = 1: UP_BAND, 172 px wide, 487 px tall; the trunk narrows upward, so rings may shrink a little toward the top).
    warm 0..1: flashlight light from below washing up the trunks (the end)."""
    pal = LOOKS[look]; v = 'up_trunks'
    if part != 'front':
        for k, kk in ((0, 0.3), (1, 0.6), (2, 1.0)):          # the crowns drift a little against each other in the wind
            _push(c, v, z, px, py, kk); c.translate(round(life * (k - 1) * 5 * math.sin(t * 0.33 + k)), round(life * (k - 1) * 3 * math.sin(t * 0.27 + 2 * k)))
            _img(c, _up_layer(look, k)); c.restore()
            if k == 0:
                _push(c, v, z, px, py, 0.4); rglow(c, VPX, VPY, 400 + 14 * math.sin(t * 0.5), 330, (255, 255, 246) if look != 'dusk' else (150, 176, 236), 100 if look != 'dusk' else 50); c.restore()
        _push(c, v, z, px, py, 1.15); shafts(c, t, pal, UP_SHAFTS); motes(c, t, pal, UP_SHAFTS, 11, life, 9); c.restore()
        _push(c, v, z, px, py, 1.3)
        c.drawPicture(_up_big(look))
        if warm > 0.01:
            c.save(); c.clipPath(_up_big_path(), True)
            rglow(c, VPX + 120 * math.sin(t * 0.5), H + 180, 900, 620 + 40 * math.sin(t * 0.8), WARM, 170 * warm, PLUS); c.restore()
        c.restore()
        if warm > 0.01: rglow(c, W * 0.5 + 300 * math.sin(t * 0.4), H + 260, 1500, 620, WARM, 70 * warm, PLUS)
    if part != 'back':
        _push(c, v, z, px, py, 1.8); c.rotate(life * 0.5 * math.sin(t * 0.6), -80, 60); _img(c, _sprig(look)); c.restore()
        if fin: finish(c, t, **pal['grade'])
    a = to_screen(v, UP_BAND[0], UP_BAND[1], z, px, py, 1.3); b = to_screen(v, UP_BAND[2], UP_BAND[3], z, px, py, 1.3)
    return (a[0], a[1], b[0], b[1])


# ====================================================================================================== moss_top
def _leaf(cc, rs, x, y, ln, ang, cols):
    """a fallen leaf from above: two halves in two tones and a pale midrib"""
    cc.save(); cc.translate(x, y); cc.rotate(math.degrees(ang))
    w = ln * rs.uniform(0.24, 0.32); b = rs.uniform(-0.1, 0.1) * ln
    up = skia.Path(); up.moveTo(-ln / 2, 0); up.cubicTo(-ln * 0.25, -w * 1.5, ln * 0.2, -w * 1.2, ln / 2, b); up.quadTo(0, b * 0.6 - 2, -ln / 2, 0)
    dn = skia.Path(); dn.moveTo(-ln / 2, 0); dn.cubicTo(-ln * 0.25, w * 1.5, ln * 0.2, w * 1.2, ln / 2, b); dn.quadTo(0, b * 0.6 - 2, -ln / 2, 0)
    cc.drawPath(dn, P(cols[1])); cc.drawPath(up, P(cols[0]))
    rib = skia.Path(); rib.moveTo(-ln * 0.62, 0); rib.quadTo(0, b * 0.6 - 2, ln / 2, b)
    cc.drawPath(rib, SP(mixc(cols[0], (255, 240, 200), 0.35), max(1.5, ln * 0.022)))
    cc.restore()


def _tuft(path, x, y, r, rs):
    """one moss tuft from above: a tiny star of pointed leaves"""
    n = 5 + int(rs.integers(0, 3)); a0 = rs.uniform(0, TAU)
    for i in range(n):
        a = a0 + TAU * i / n; ca, sa = math.cos(a), math.sin(a); w = r * 0.26
        path.moveTo(x - sa * w, y + ca * w); path.lineTo(x + ca * r, y + sa * r); path.lineTo(x + sa * w, y - ca * w); path.close()


def _twig(cc, rs, x, y, ang, ln, col, w=9.0):
    pts = [(x, y)]
    for i in range(1, 5):
        ang += rs.uniform(-0.16, 0.16); pts.append((pts[-1][0] + math.cos(ang) * ln / 4, pts[-1][1] + math.sin(ang) * ln / 4))
    for off, cl in ((5, None), (0, col)):
        q = [(px_ + off, py_ + off * 1.2) for (px_, py_) in pts]
        cc.drawPath(taper(q, w, w * 0.35), P((0, 0, 0), 46) if cl is None else P(cl))
    j = 2; a2 = ang + rs.choice([-1, 1]) * rs.uniform(0.5, 0.8)
    cc.drawPath(taper([pts[j], (pts[j][0] + math.cos(a2) * ln * 0.3, pts[j][1] + math.sin(a2) * ln * 0.3)], w * 0.6, w * 0.25), P(col))
    cc.drawPath(taper([(px_ - 1.5, py_ - 2) for (px_, py_) in pts], w * 0.28, w * 0.1), P(mixc(col, (255, 236, 200), 0.3)))


def _moss_top(look):
    pal = LOOKS[look]; mo = pal['moss']; bk = pal['bark']

    def calm(x, y):                                           # the middle of the frame is kept for the hand and what it holds
        return 430 < x < 1490 and 200 < y < 930

    def draw(cc):
        rs = np.random.default_rng(12)
        cc.drawRect(skia.Rect(-MARG, -MARG, W + MARG, H + MARG), P(mo[0]))
        for k in range(46):                                   # cushions of moss: broad soft patches in the two other tones
            x = rs.uniform(-MARG, W + MARG); y = rs.uniform(-MARG, H + MARG); r = rs.uniform(90, 260)
            cc.drawPath(blob(rs, x, y, r, r * rs.uniform(0.55, 0.9), 10, 0.26, rs.uniform(0, 3)), P(mo[2] if k % 2 else mo[1], 150 if k % 2 else 120))
        for k in range(30):
            x = rs.uniform(-MARG, W + MARG); y = rs.uniform(-MARG, H + MARG); r = rs.uniform(30, 80)
            cc.drawPath(blob(rs, x, y, r, r * 0.8, 8, 0.3), P(mixc(mo[1], (255, 255, 200), 0.12), 110))
        lite, dark = skia.Path(), skia.Path()
        for k in range(150):                                  # drifts of tiny shoots (haircap moss looks like small stars from above)
            cx_ = rs.uniform(-MARG, W + MARG); cy_ = rs.uniform(-MARG, H + MARG); sp = rs.uniform(50, 130); lt = rs.random() < 0.55
            for q in range(int(rs.integers(18, 42))):
                _tuft(lite if lt else dark, cx_ + rs.normal(0, sp), cy_ + rs.normal(0, sp * 0.8), rs.uniform(4.5, 8.5), rs)
        cc.drawPath(dark, P(mixc(mo[2], (0, 0, 0), 0.1), 105)); cc.drawPath(lite, P(mixc(mo[1], (240, 255, 190), 0.12), 110))
        # two roots crossing corners (a soft shadow on the side away from the light, a lit ridge)
        for pts, w0, w1 in (([(-200, 260), (60, 215), (300, 150), (520, 40), (640, -180)], 96, 54), ([(1340, 1260), (1500, 1040), (1740, 930), (2100, 900)], 84, 40),
                            ([(1700, 965), (1790, 1040), (1850, 1200)], 34, 14)):
            cc.drawPath(taper([(x + 9, y + 15) for (x, y) in pts], w0 + 10, w1 + 8), P((0, 0, 0), 60, MaskFilter=blur(9)))
            cc.drawPath(taper(pts, w0, w1), P(bk['base']))
            cc.drawPath(taper([(x + w0 * 0.2, y + w0 * 0.2) for (x, y) in pts], w0 * 0.42, w1 * 0.4), P(bk['shade']))
            cc.drawPath(taper([(x - w0 * 0.22, y - w0 * 0.2) for (x, y) in pts], w0 * 0.20, w1 * 0.18), P(mixc(bk['lit'], bk['edge'], 0.35)))
            for u in (0.3, 0.62):                              # moss creeping over the root
                i = int(u * (len(pts) - 1)); x, y = pts[i]
                cc.drawPath(blob(rs, x + 6, y + w0 * 0.3, w0 * 0.7, w0 * 0.34, 8, 0.3), P(mo[1]))
        for (x, y, a, ln) in ((1560, 150, 2.6, 300), (250, 880, -0.5, 260), (1650, 560, 1.3, 170), (760, 1010, 0.2, 210), (1060, 96, 3.3, 180)):
            _twig(cc, rs, x, y, a, ln, mixc(pal['twig'], bk['lit'], 0.3))
        n = 0
        while n < 11:                                         # fallen leaves, mostly near the edges
            x = rs.uniform(40, W - 40); y = rs.uniform(40, H - 40)
            if calm(x, y): continue
            n += 1; ln = rs.uniform(70, 120); a = rs.uniform(0, TAU)
            cc.drawPath(blob(np.random.default_rng(n), x + 6, y + 9, ln * 0.5, ln * 0.22, 8, 0.1, a), P((0, 0, 0), 40, MaskFilter=blur(5)))
            lc = pal['leaf'] if (n % 3 or look == 'dusk') else (mixc(pal['leaf'][0], (220, 190, 80), 0.5), mixc(pal['leaf'][1], (170, 140, 60), 0.5))
            _leaf(cc, rs, x, y, ln, a, lc)
        for (x, y, r) in ((1700, 300, 26), (1745, 338, 15), (160, 520, 20), (980, 1040, 16)):       # a few small stones
            cc.drawPath(blob(rs, x + 4, y + 6, r * 1.1, r * 0.9, 7, 0.15), P((0, 0, 0), 50, MaskFilter=blur(4)))
            st = mixc((132, 136, 132), mo[2], 0.25) if look != 'dusk' else (40, 48, 84)
            cc.drawPath(blob(rs, x, y, r, r * 0.8, 7, 0.15), P(st)); cc.drawPath(blob(rs, x - r * 0.2, y - r * 0.22, r * 0.5, r * 0.34, 6, 0.15), P(mixc(st, (255, 255, 255), 0.25)))
        for (i, x, y, s, rot) in ((1, -20, 1010, 0.9, 50), (4, 1950, 60, 0.95, -130), (6, 1900, 1100, 0.8, -50)):   # fern tips reaching in
            cc.save(); cc.translate(x, y); cc.rotate(rot); draw_clump(cc, clump(i)[:4], 0, 0, s, 1.0, pal['fern'], sway=0.0); cc.restore()
        if look == 'morning': rglow(cc, W * 0.78, H * 0.1, 1300, 900, (255, 220, 150), 46)   # the low sun's side
    return _layer(('moss', look), draw)


def _dapple():
    def make():
        w, h = 560, 340; S = skia.Surface(w, h); cc = S.getCanvas(); cc.clear(0); rs = np.random.default_rng(31)
        for k in range(34):
            x = rs.uniform(0, w); y = rs.uniform(0, h); r = rs.uniform(14, 44)
            cc.drawPath(blob(rs, x, y, r, r * rs.uniform(0.5, 0.9), 7, 0.3, rs.uniform(0, 3)), P((255, 255, 255), rs.uniform(90, 200), MaskFilter=blur(5)))
        return S.makeImageSnapshot()
    return _cached('dapple', make)


def dapples(c, t, col, a, life=1.0):
    """light through moving leaves: two layers of soft pale spots sliding against each other"""
    if a <= 0.01: return
    def make():
        im = _dapple(); S = skia.Surface(im.width(), im.height()); cc = S.getCanvas(); cc.clear(0)
        cc.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ColorFilter=skia.ColorFilters.Blend(C(col), skia.BlendMode.kSrcIn)))
        return S.makeImageSnapshot()
    im = _cached(('dapple', tuple(col)), make)
    for k, (sx, ph) in enumerate(((1.0, 0.0), (-1.0, 2.1))):
        ox = 26 * math.sin(t * 0.33 + ph) * life; oy = 15 * math.sin(t * 0.27 + 1.3 * ph + 1) * life
        x0, x1 = (-MARG * 2 + ox, W + MARG * 2 + ox) if sx > 0 else (W + MARG * 3 + ox, -MARG * 3 + ox)
        c.drawImageRect(im, skia.Rect(0, 0, im.width(), im.height()), skia.Rect(min(x0, x1), -MARG * 2 + oy, max(x0, x1), H + MARG * 2 + oy) if sx > 0 else skia.Rect(min(x0, x1) - 90, -MARG * 3 - oy, max(x0, x1) + 130, H + MARG * 2.4 - oy), LIN, P((255, 255, 255), 255 * a * (0.6 if k else 1.0)))


def moss_top(c, t, look='day', z=1.0, px=0.0, py=0.0, part='all', fin=True, warm=0.0, life=1.0):
    """The forest floor from straight above for the hand inserts: moss, a few leaves, twigs, small roots, fern tips at the
    corners. The middle (x 430..1490, y 200..930) is kept clear. part='front' draws the moving leaf light OVER the hand."""
    pal = LOOKS[look]; v = 'moss_top'
    if part != 'front':
        _push(c, v, z, px, py, 1.0); _img(c, _moss_top(look)); c.restore()
        if warm > 0.01: rglow(c, W * 0.5 + 200 * math.sin(t * 0.5), H * 0.5, 1300, 900, WARM, 130 * warm, PLUS)
    if part != 'back':
        dapples(c, t, pal['shaft'][0], {'day': 0.16, 'morning': 0.30, 'dusk': 0.0}[look], life)
        if fin: finish(c, t, **pal['grade'])


# ====================================================================================================== bark_close
BARK_INSET = (500.0, 210.0, 1420.0, 870.0)


def _bark_close(look):
    pal = LOOKS[look]; bk = pal['bark']; li = pal['light']; mo = pal['moss']

    def draw(cc):
        rs = np.random.default_rng(5)
        cc.drawRect(skia.Rect(-MARG * 3, -MARG * 3, W + MARG * 3, H + MARG * 3), P(mixc(bk['dark'], (0, 0, 0), 0.3)))
        fs = [-1.0]
        while fs[-1] < 1.0: fs.append(min(1.0, fs[-1] + rs.uniform(0.11, 0.2)))
        th = [math.asin(v) for v in fs]
        pl = _plates(rs, lambda y: 1500.0, lambda y: W / 2 + 40.0, -MARG * 3, H + MARG * 3, th, knot=170, plen=(620, 1350), gap=13.0, split=0.0)
        bev = 17.0
        for (pts, tone, Rp, Tp) in pl:
            n = len(Rp); Lp = pts[:n]
            has_bot = len(pts) - 2 * n - (len(Tp) - 2)
            def ins(i, p, sx):
                return (p[0] + sx * bev, p[1] + (bev * 1.5 if i == 0 else (-bev if i == n - 1 else 0.0)))
            iL = [ins(i, p, 1) for i, p in enumerate(Lp)]; iR = [ins(i, p, -1) for i, p in enumerate(Rp)]
            iB = [(pts[n][0], pts[n][1] - bev)] if has_bot else []
            iT = [(Tp[1][0], Tp[1][1] + bev * 1.5)] if len(Tp) == 3 else []
            inner = iL + iB + iR[::-1] + iT
            u = 0.5 + 0.5 * max(-1, min(1, tone)) * li * 0.5
            face = mixc(mixc(bk['shade'], bk['lit'], 0.2 + 0.6 * u), bk['base'], 0.5 + rs.uniform(-0.12, 0.12))
            cc.drawPath(poly(pts), P(mixc(bk['shade'], bk['dark'], 0.3)))                 # the plate's sides, in shadow
            cc.drawPath(poly((Rp + iR[::-1]) if li > 0 else (Lp + iL[::-1])), P(mixc(bk['lit'], bk['edge'], 0.5)))   # the side that faces the light
            cc.drawPath(poly(Tp + ([iL[0]] + iT + [iR[0]])[::-1]), P(mixc(bk['lit'], bk['edge'], 0.2)))               # the top side
            cc.drawPath(poly(inner), P(face))
            xa = max(p[0] for p in iL) + 14; xb = min(p[0] for p in iR) - 14
            y0_, y1_ = iL[0][1], iL[-1][1]
            if xb - xa > 90 and rs.random() < 0.75:           # a long flake standing a little proud of the plate
                fx0 = xa + (xb - xa) * rs.uniform(0.0, 0.45); fw = (xb - xa) * rs.uniform(0.34, 0.5); ya = y0_ + (y1_ - y0_) * rs.uniform(0.1, 0.35); yb = y0_ + (y1_ - y0_) * rs.uniform(0.6, 0.92)
                fl = [(fx0, ya + 36), (fx0 + fw * 0.45, ya), (fx0 + fw, ya + 50), (fx0 + fw - 8, (ya + yb) / 2), (fx0 + fw, yb - 44), (fx0 + fw * 0.55, yb), (fx0 + 6, yb - 60), (fx0 - 6, (ya + yb) / 2)]
                cc.drawPath(poly([(x - li * 10, y + 9) for (x, y) in fl]), P(mixc(face, bk['dark'], 0.55)))
                cc.drawPath(poly(fl), P(mixc(face, bk['lit'], 0.34)))
                ed = fl[2:5] if li > 0 else [fl[0], fl[7], fl[6]]
                cc.drawPath(poly(ed + [(x - li * 7, y) for (x, y) in ed][::-1]), P(mixc(face, bk['edge'], 0.55)))
            for q in range(int(rs.integers(3, 6))):           # the grain: long fine cracks
                x = xa + rs.uniform(0.05, 0.95) * max(10, xb - xa); y = y0_ + rs.uniform(0.05, 0.75) * (y1_ - y0_); ln = rs.uniform(120, 380); w = rs.uniform(3, 6.5)
                cc.drawPath(poly([(x, y), (x + w, y + ln * 0.45), (x + w * 0.3, y + ln), (x - w * 0.7, y + ln * 0.5)]), P(mixc(face, bk['dark'], 0.55)))
    return _picture(('barkc', look), draw)


def bark_close(c, t, look='day', z=1.0, px=0.0, py=0.0, part='all', fin=True, inset=0.0, warm=0.0, life=1.0):
    """Bark from close up: thick plates with lit and shaded sides, deep gaps. inset 0..1 opens a dark calm window into the
    wood over BARK_INSET for the chains. Returns that window's rect ON SCREEN."""
    pal = LOOKS[look]; v = 'bark_close'; bk = pal['bark']
    a = to_screen(v, BARK_INSET[0], BARK_INSET[1], z, px, py); b = to_screen(v, BARK_INSET[2], BARK_INSET[3], z, px, py)
    if part != 'front':
        _push(c, v, z, px, py, 1.0); c.drawPicture(_bark_close(look)); c.restore()
        dapples(c, t, pal['shaft'][0], {'day': 0.10, 'morning': 0.2, 'dusk': 0.0}[look], life)
        if warm > 0.01: rglow(c, W * 0.5 + 260 * math.sin(t * 0.5), H * 0.5, 1200, 800, WARM, 120 * warm, PLUS)
        if inset > 0.01:
            r = rr(a[0], a[1], b[0], b[1], 60)
            c.drawRRect(rr(a[0] - 12, a[1] - 8, b[0] + 12, b[1] + 18, 68), P((0, 0, 0), 110 * inset, MaskFilter=blur(18)))
            c.drawRRect(r, P(mixc(bk['dark'], (14, 12, 22), 0.5), 246 * inset))
            c.drawRRect(r, SP(mixc(bk['edge'], bk['lit'], 0.4), 5, 230 * inset))
    if part != 'back' and fin: finish(c, t, **pal['grade'])
    return (a[0], a[1], b[0], b[1])


# ====================================================================================================== clearing
CLEAR = dict(ground_y=812.0, twig=(785.0, 610.0), shrub=(742.0, 824.0), deer_x=1072.0, deer_s=1.15)


def _shrub_def(seed, tip=None, h=230.0):
    """a low shrub of bare twigs: a list of branches (points, w0, w1). With tip, one branch ends exactly there."""
    rs = np.random.default_rng(seed); out = []

    def grow(x, y, ang, ln, w, d):
        pts = [(x, y)]; a = ang
        for i in range(3):
            a += rs.uniform(-0.12, 0.12); pts.append((pts[-1][0] + math.cos(a) * ln / 3, pts[-1][1] + math.sin(a) * ln / 3))
        out.append((pts, w, w * 0.55))
        if d > 0:
            for sd in (-1, 1):
                if rs.random() < 0.9: grow(*pts[-1 if sd > 0 else 2], a + sd * rs.uniform(0.28, 0.55), ln * rs.uniform(0.6, 0.78), w * 0.6, d - 1)
    for a0 in (-2.2, -1.85, -1.5, -1.2, -0.9):
        grow(rs.uniform(-14, 14), 0, a0 + rs.uniform(-0.1, 0.1), h * rs.uniform(0.38, 0.5), 9, 3)
    if tip is not None:
        tx, ty = tip
        out.append(([(4, 0), (tx * 0.22, ty * 0.36), (tx * 0.62, ty * 0.74), (tx, ty)], 9, 3))
        out.append(([(tx * 0.62, ty * 0.74), (tx * 0.62 - 34, ty * 0.74 - 40), (tx * 0.62 - 44, ty * 0.74 - 78)], 4.5, 2))
        out.append(([(tx * 0.84, ty * 0.88), (tx * 0.84 + 30, ty * 0.88 - 22), (tx * 0.84 + 62, ty * 0.88 - 30)], 4, 2))
    return out


_SHRUBS = {}


def draw_shrub(c, key, x, y, s, t, col, sway=1.0, tip=None, tug=0.0, lit=None):
    sd = _SHRUBS.get(key)
    if sd is None:
        sd = _SHRUBS[key] = _shrub_def(key if isinstance(key, int) else 99, tip)
    c.save(); c.translate(x, y); c.scale(s, s)
    for i, (pts, w0, w1) in enumerate(sd):
        c.save()
        last = tip is not None and i >= len(sd) - 3
        c.rotate(sway * (0.8 * math.sin(t * 0.9 + i * 0.7) + 0.4 * math.sin(t * 2.1 + i)) * (0.5 if i % 3 else 1.0) + (tug * 2.6 if last else tug * 0.5))
        c.drawPath(taper(pts, w0, w1), P(col))
        if lit: c.drawPath(taper([(px_ + 1.2, py_ - 1.2) for (px_, py_) in pts], w0 * 0.3, w1 * 0.3), P(lit))
        c.restore()
    c.restore()


def _clear_ground(look):
    pal = LOOKS[look]; mo = pal['moss']; gy = CLEAR['ground_y']

    def draw(cc):
        rs = np.random.default_rng(18)
        _ground(cc, rs, gy - 52, mixc(mo[2], pal['fog'], 0.38), 10)      # the rise behind
        for (i, x, s) in ((1, 180, 0.62), (3, 520, 0.56), (5, 880, 0.5), (0, 1290, 0.6), (2, 1560, 0.66), (6, 1790, 0.56), (4, 1040, 0.44)):
            _static_fern(cc, i, x, gy - 44 + rs.uniform(-6, 6), s, (mixc(pal['fern'][0], pal['fog'], 0.42), mixc(pal['fern'][1], pal['fog'], 0.42)))
        for k, (x, s) in enumerate(((340, 0.7), (1420, 0.8), (1690, 0.6))):
            draw_shrub(cc, 200 + k, x, gy - 36, s, 0.0, mixc(pal['twig'], pal['fog'], 0.4), sway=0.0)
        _ground(cc, rs, gy - 14, mo[0], 12)
        for k in range(40):
            x = rs.uniform(-MARG, W + MARG); y = rs.uniform(gy + 6, H + MARG)
            cc.drawPath(blob(rs, x, y, rs.uniform(70, 220), rs.uniform(10, 26) * (1 + (y - gy) / 300), 8, 0.3), P(mo[1] if k % 3 else mo[2]))
        for k in range(9):
            _leaf(cc, rs, rs.uniform(0, W), rs.uniform(gy + 30, H), rs.uniform(26, 44), rs.uniform(-0.5, 0.5), pal['leaf'])
    return _layer(('clear', look, 'gnd'), draw)


CLEAR_SHAFTS = [(1650, 170, 1180, 380, -140, 800, 0.8), (980, 130, 600, 300, -140, 760, 0.55), (380, 100, 80, 230, -140, 700, 0.45)]
CLEAR_FERNS = [(2, 520, 836, 0.95), (5, 1440, 842, 1.0), (0, 1700, 850, 1.15), (6, 200, 850, 1.05)]
CLEAR_FRONT = [(4, 930, 876, 0.72), (1, 1235, 880, 0.78), (3, 640, 884, 0.8)]


def clearing(c, t, look='day', z=1.0, px=0.0, py=0.0, part='all', fin=True, tug=0.0, life=1.0):
    """A few steps away, side on: ferns and low shrubs of bare twigs, trunks going back. The deer stands at CLEAR['deer_x'],
    CLEAR['ground_y'] with scale CLEAR['deer_s'] (her mouth then meets the twig at CLEAR['twig']); draw her between
    part='back' and part='front' (the front ferns cover her hooves). tug -1..1 bends the twig she pulls at."""
    pal = LOOKS[look]; v = 'clearing'; gy = CLEAR['ground_y']
    if part != 'front':
        _push(c, v, z, px, py, 0.3); _img(c, _far_layers(v, look, gy=(676, 716), seed=23)); c.restore()
        _push(c, v, z, px, py, 0.55)
        mist(c, t, pal['fog'], 690, 220, 0.5, 9, 0.1)
        _img(c, _layer((v, look, 'mid'), lambda cc: (_trunks(cc, pal, 2, [150, 610, 1240, 1760], 770, (110, 160), 41, seams=2), _fog_bake(cc, pal['fog'], 360, 800, 0.74))))
        mist(c, t, pal['fog'], 770, 240, 0.62, 15, 0.55)
        c.restore()
        _push(c, v, z, px, py, 0.8)
        _img(c, _layer((v, look, 'near'), lambda cc: (_trunks(cc, pal, 3, [-60, 1560], 800, (200, 250), 43, seams=3), _fog_bake(cc, pal['fog'], 420, 830, 0.5))))
        shafts(c, t, pal, CLEAR_SHAFTS); motes(c, t, pal, CLEAR_SHAFTS, 9, life, 4)
        c.restore()
        _push(c, v, z, px, py, 1.0)
        _img(c, _clear_ground(look))
        for (i, x, y, s) in CLEAR_FERNS: draw_clump(c, clump(i), x, y, s, t, pal['fern'], sway=life)
        sx, sy = CLEAR['shrub']; tw = CLEAR['twig']
        draw_shrub(c, 'nib', sx, sy, 1.0, t, pal['twig'], sway=life * 0.6, tip=(tw[0] - sx, tw[1] - sy), tug=tug, lit=mixc(pal['twig'], pal['bark']['edge'], 0.4))
        c.restore()
    if part != 'back':
        _push(c, v, z, px, py, 1.0)
        for (i, x, y, s) in CLEAR_FRONT: draw_clump(c, clump(i), x, y, s, t + 3, pal['fern'], sway=life)
        mist(c, t, pal['fog'], 880, 200, 0.22, 20, 0.8)
        c.restore()
        _push(c, v, z, px, py, 1.5); c.translate(5 * math.sin(t * 0.45) * life, 0)
        _img(c, _front_ferns(v, look, ((7, 60, 1230, 2.2), (3, 1900, 1280, 2.5)))); c.restore()
        if fin: finish(c, t, **pal['grade'])


# ====================================================================================================== dusk_beams
# The searchers' flashlights (fix round 1): NO lamp is ever seen and nothing has a hard edge. Each one is a soft warm glow far
# off in the mist, on the plane behind the middle trunks (so every nearer trunk cuts it cleanly), that walks slowly, with a
# faint cone of lit mist that swings a little, and a thin warm rim along the edges of the middle trunks next to it.
#   x0, y0: where it is at walk = 0 (scene px, the 0.45 plane); vx: px per second; r: core radius; a0: where the cone points
#   (degrees, 0 = screen right, positive = down); amp, per, ph: the swing; k: strength; step: steps per second
GLOWS = [dict(x0=792.0, y0=676.0, vx=17.0, r=92.0, a0=-22.0, amp=9.0, per=4.3, ph=0.4, k=1.0, step=1.7),
         dict(x0=1236.0, y0=652.0, vx=-13.0, r=74.0, a0=205.0, amp=8.0, per=5.2, ph=2.2, k=0.85, step=1.55),
         dict(x0=1574.0, y0=664.0, vx=-9.0, r=56.0, a0=197.0, amp=7.0, per=4.7, ph=4.0, k=0.66, step=1.8)]
GLOW_CORE = (255, 222, 164)
DUSK_MID = [150, 470, 778, 1118, 1452, 1790]
DUSK_NEAR = [-30, 640, 1700]


def _glow_state(g, w):
    """(x, y, cone angle in degrees, radius, strength) at `w` seconds into the walk"""
    st = TAU * g['step'] * w / 2 + g['ph']
    x = g['x0'] + g['vx'] * w + 2.0 * math.sin(st)
    y = g['y0'] - 3.0 * abs(math.sin(st)) + 0.6 * w                      # the small rise and fall of steps; they come nearer, so a hair lower
    ang = g['a0'] + g['amp'] * math.sin(TAU * w / g['per'] + g['ph']) + 1.6 * math.sin(2 * st + 1.0)
    return x, y, ang, g['r'] * (1 + 0.035 * w), g['k'] * (0.94 + 0.06 * math.sin(TAU * w / 1.3 + 2 * g['ph']))


def _cone_img():
    """a soft cone of lit mist: apex at (60, 200), pointing along +x, 760 long. No edge anywhere: the whole shape is blurred"""
    def make():
        S = skia.Surface(900, 400); cc = S.getCanvas(); cc.clear(0)
        for half, al, ln in ((0.115, 150, 780.0), (0.055, 200, 700.0)):
            sh = skia.GradientShader.MakeLinear([skia.Point(60, 0), skia.Point(60 + ln, 0)], [C((255, 204, 132), al), C((255, 204, 132), al * 0.6), C((255, 204, 132), al * 0.2), C((255, 204, 132), 0)], [0, 0.3, 0.7, 1])
            pth = poly([(40, 200 - 10), (60 + ln, 200 - ln * math.tan(half)), (60 + ln, 200 + ln * math.tan(half)), (40, 200 + 10)])
            cc.drawPath(pth, skia.Paint(Shader=sh, AntiAlias=True, MaskFilter=blur(20)))
        return S.makeImageSnapshot()
    return _cached('glow_cone', make)


def _glow(c, g, w, a):
    x, y, ang, r, k = _glow_state(g, w); a = a * k
    if a <= 0.01: return
    im = _cone_img()
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(r / 92.0 * 1.05, r / 92.0 * 1.05)
    c.drawImage(im, -60, -200, LIN, skia.Paint(Color=C((255, 255, 255), 255 * min(1.0, a))))
    c.restore()
    rglow(c, x, y + r * 0.2, r * 4.6, r * 3.0, (255, 176, 96), 80 * a, skia.BlendMode.kSrcOver)      # the mist it lights, wide and faint
    rglow(c, x, y, r * 2.3, r * 1.9, (255, 196, 118), 185 * a, skia.BlendMode.kSrcOver)            # the glow itself: no hot point, no disc
    rglow(c, x, y, r * 1.1, r * 0.95, (255, 226, 170), 150 * a, skia.BlendMode.kSrcOver)


def _rim_imgs(key, im):
    """from a trunk layer (image, x, y): two images holding only a thin soft sliver just inside every edge that faces left /
    faces right, in the warm light's colour. The sliver IS the layer's own silhouette, so it follows each trunk exactly."""
    def make():
        out = []
        tint = skia.Paint(ColorFilter=skia.ColorFilters.Blend(C((255, 196, 122)), skia.BlendMode.kSrcIn))
        for sg in (1, -1):                                    # 1: edges that face screen left, -1: edges that face right
            S = skia.Surface(im[0].width(), im[0].height()); cc = S.getCanvas(); cc.clear(0)
            cc.drawImage(im[0], 0, 0, skia.SamplingOptions(), tint)
            cc.drawImage(im[0], sg * 9.0, 0, LIN, skia.Paint(BlendMode=skia.BlendMode.kDstOut, ImageFilter=skia.ImageFilters.Blur(4.5, 0.8)))
            out.append(S.makeImageSnapshot())
        return out
    return _cached(key, make)


def _rims(c, rims, im, gx, gy, r, a):
    """warm rims on the trunk edges round a glow at (gx, gy) in the trunk layer's own coordinates: the edges that face the
    glow, both edges of a trunk it is passing behind; strongest beside the glow and gone within about four radii"""
    if a <= 0.01: return
    R = skia.Rect(gx - r * 4.6, gy - r * 5.2, gx + r * 4.6, gy + r * 3.4)
    m = skia.Matrix(); m.setScale(1.0, 1.25, gx, gy)
    rad = skia.GradientShader.MakeRadial(skia.Point(gx, gy), r * 4.0, [C((255, 255, 255), 255), C((255, 255, 255), 150), C((255, 255, 255), 0)], [0, 0.4, 1], localMatrix=m)
    for i, sg in enumerate((1, -1)):
        # an edge that faces left is lit by a glow on its left (or just behind its trunk): fade it out to the left of the glow
        x_in, x_out = (gx + 20, gx - 150) if sg > 0 else (gx - 20, gx + 150)
        hz = skia.GradientShader.MakeLinear([skia.Point(x_out, 0), skia.Point(x_in, 0)], [C((255, 255, 255), 0), C((255, 255, 255), 255)])
        c.saveLayer(R, skia.Paint(Color=C((255, 255, 255), 255 * min(1.0, a))))
        c.drawImage(rims[i], im[1], im[2], LIN)
        c.drawPaint(skia.Paint(Shader=hz, BlendMode=skia.BlendMode.kDstIn))
        c.drawPaint(skia.Paint(Shader=rad, BlendMode=skia.BlendMode.kDstIn))
        c.restore()


def _dusk_ground(look):
    pal = LOOKS[look]; mo = pal['moss']

    def draw(cc):
        rs = np.random.default_rng(52)
        _trunks(cc, pal, 3, DUSK_NEAR, 905, (150, 215), 57, seams=2)
        _ground(cc, rs, 892, mixc(mo[2], pal['gnd'][2], 0.4), 14)
        for k in range(22):
            x = rs.uniform(-MARG, W + MARG); y = rs.uniform(910, H + MARG)
            cc.drawPath(blob(rs, x, y, rs.uniform(80, 220), rs.uniform(12, 28), 8, 0.3), P(mo[0] if k % 2 else mo[1], 200))
    return _layer(('dusk', look, 'gnd'), draw)


DUSK_FERNS = [(1, 330, 900, 0.85), (4, 900, 910, 0.8), (6, 1210, 900, 0.9), (2, 1500, 915, 1.0), (0, 110, 920, 0.9)]


def dusk_beams(c, t, look='dusk', z=1.0, px=0.0, py=0.0, part='all', fin=True, beams=1.0, calm=0.0, life=1.0, walk=None):
    """The forest between dark trunks at blue hour. beams 0..1: the searchers' flashlights far off: three soft warm glows that
    walk slowly behind the middle trunks (no lamp, no person is ever seen), each with a faint swinging cone of lit mist and
    thin warm rims on the trunk edges beside it. walk: seconds into the shot (default t). calm 0..1 eases the scene into the
    end card state: the ferns stop, only slow mist is left (the lower two thirds stay quiet); with beams=0 nothing warm is
    drawn at all. Works with look='day' or 'morning' as a plain forest view (the glows are then off)."""
    pal = LOOKS[look]; v = 'dusk_beams'
    ba = beams * (1 - sm(calm)) * (1.0 if look == 'dusk' else 0.0); lf = life * (1 - 0.85 * calm)
    wk = t if walk is None else walk
    if part != 'front':
        _push(c, v, z, px, py, 0.3); _img(c, _far_layers(v, look, gy=(742, 786), n=(13, 9), seed=37)); c.restore()
        _push(c, v, z, px, py, 0.45)
        mist(c, t, pal['fog'], 740, 240, 0.34, 7, 0.3)
        if ba > 0.01:
            for g in GLOWS: _glow(c, g, wk, ba)
        c.restore()
        _push(c, v, z, px, py, 0.62)

        def draw_mid(cc):
            _CACHE[(v, look, 'midlist')] = _trunks(cc, pal, 2, DUSK_MID, 842, (84, 128), 51, seams=1)
            rs = np.random.default_rng(3); _ground(cc, rs, 836, pal['gnd'][1], 10)
            for (i, x, s) in ((3, 250, 0.5), (5, 640, 0.46), (1, 990, 0.5), (0, 1330, 0.52), (6, 1650, 0.5)):
                _static_fern(cc, i, x, 846, s, (mixc(pal['fern'][0], pal['fog'], 0.3), mixc(pal['fern'][1], pal['fog'], 0.3)))
            _fog_bake(cc, pal['fog'], 520, 900, 0.46)
        im = _layer((v, look, 'mid'), draw_mid); _img(c, im)
        if ba > 0.01:
            # the glows sit on the 0.45 plane and these trunks on 0.62: map each glow through the screen into this plane
            rims = _rim_imgs((v, look, 'rims'), im); fx, fy = FOCUS[v]; z62 = 1 + (z - 1) * 0.62
            for g in GLOWS:
                gx, gy, _, r, k = _glow_state(g, wk)
                sx, sy = to_screen(v, gx, gy, z, px, py, 0.45)
                _rims(c, rims, im, fx + px * 0.62 + (sx - fx) / z62, fy + py * 0.62 + (sy - fy) / z62, r, ba * k)
        mist(c, t, pal['fog'], 850, 230, 0.4, 13, 0.7)
        c.restore()
        _push(c, v, z, px, py, 1.0)
        _img(c, _dusk_ground(look))
        for (i, x, y, s) in DUSK_FERNS: draw_clump(c, clump(i), x, y, s, t, pal['fern'], sway=lf)
        c.restore()
    if part != 'back':
        _push(c, v, z, px, py, 1.5); c.translate(5 * math.sin(t * 0.45) * lf, 0)
        _img(c, _front_ferns(v, look, ((7, 20, 1240, 2.3), (3, 1880, 1250, 2.4), (5, 980, 1330, 1.9)), soft=3.0)); c.restore()
        if calm > 0.01: c.drawRect(skia.Rect(0, 0, W, H), P((8, 12, 34), 70 * sm(calm)))
        if fin: finish(c, t, **pal['grade'])


VIEWS = dict(behind_sam=behind_sam, up_trunks=up_trunks, moss_top=moss_top, bark_close=bark_close, clearing=clearing, dusk_beams=dusk_beams)
