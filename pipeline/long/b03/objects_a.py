"""Small objects for boards_a (yt-apbio-03-carbohydrates), built in code after ref/objects.png: flat colour shapes, two
tones, one soft highlight, a soft shadow. Every function draws centred on (x, y); s = 1 is about 200 px tall or wide.

  leaf(c, x, y, s, a=1, rot=0)        apple(c, x, y, s, a=1)          milk(c, x, y, s, a=1)
  wheat(c, x, y, s, a=1, rot=0)       sugar_bowl(c, x, y, s, a=1)     cracker(c, x, y, s, a=1, rot=0)
  log(c, x, y, s, a=1)                cell(c, x, y, s, a=1, t=0)      burst(c, x, y, r, u, a=1)
  sun(c, x, y, r, t, a=1)             rod(c, x, y, s, rot, a=1, t=0)  bubble(c, x, y, r, a=1)
  Tract(x, y, s): the simple digestive tract. .draw(c, a, t), .small(u) / .large(u) -> (x, y, angle) points along
      the small / large intestine (u 0..1 in the direction food moves), .w_small / .w_large tube widths (px).
"""
import math
import numpy as np
import skia
import kit as K
from kit import C, P, SP, sm, blur, CREAM
from fin import mixc, rr, poly

WHITE = (255, 255, 255)
SHAD = (6, 8, 22)


def _layer(c, a):
    if a < 0.995:
        c.saveLayerAlpha(None, int(255 * a)); return True
    return False


def _shadow(c, w, h, y, a=70):
    c.drawOval(skia.Rect(-w, y - h, w, y + h), P(SHAD, a, MaskFilter=blur(max(2.0, h * 0.9))))


def _begin(c, x, y, s, a, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    return _layer(c, a)


def _end(c, lay):
    if lay: c.restore()
    c.restore()


def _curve(pts, close=True):
    """a smooth closed path through points (quadratic midpoints)"""
    p = skia.Path(); n = len(pts)
    p.moveTo((pts[0][0] + pts[-1][0]) / 2, (pts[0][1] + pts[-1][1]) / 2)
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        p.quadTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    if close: p.close()
    return p


# ------------------------------------------------------------------ leaf, sun
LEAF, LEAF_D, LEAF_L = (104, 178, 84), (70, 140, 70), (150, 210, 120)


def _leaf_path():
    p = skia.Path(); p.moveTo(-92, 30)
    p.cubicTo(-70, -60, 30, -84, 100, -40)
    p.cubicTo(84, 30, 0, 78, -92, 30); p.close()
    return p


def leaf(c, x, y, s, a=1.0, rot=0.0):
    """a broad green leaf lying on a slant, tip to the upper right, stem to the lower left"""
    if a <= 0.01: return
    lay = _begin(c, x, y, s, a, rot)
    _shadow(c, 86, 12, 80, 60)
    lp_ = _leaf_path()
    c.drawLine(-92, 30, -128, 52, SP(LEAF_D, 9))
    c.drawPath(lp_, P(LEAF))
    c.save(); c.clipPath(lp_, doAntiAlias=True)
    lo = skia.Path(); lo.moveTo(-92, 30); lo.quadTo(0, 6, 100, -40); lo.lineTo(120, 90); lo.lineTo(-100, 90); lo.close()
    c.drawPath(lo, P(LEAF_D))
    c.drawOval(skia.Rect(-50, -58, 30, -30), P(LEAF_L, 150, MaskFilter=blur(8)))
    c.restore()
    c.save(); c.clipPath(lp_, doAntiAlias=True)
    for u in (0.2, 0.36, 0.52, 0.68, 0.82):
        bx = -92 + 190 * u; by = 30 - 70 * u - 11 * math.sin(math.pi * u)      # a point on the midrib
        c.drawLine(bx, by, bx + 44, by - 52, SP(LEAF_L, 3, 170))
        c.drawLine(bx, by, bx + 52, by + 30, SP(LEAF, 3, 200))
    c.restore()
    mid = skia.Path(); mid.moveTo(-92, 30); mid.quadTo(0, 6, 96, -38)
    c.drawPath(mid, SP(LEAF_L, 5))
    _end(c, lay)


def sun(c, x, y, r, t, a=1.0):
    """a small flat sun with slowly turning rays"""
    if a <= 0.01: return
    col = (255, 226, 130)
    c.drawCircle(x, y, r * 2.0, P(col, 60 * a, MaskFilter=blur(r * 0.7), BlendMode=skia.BlendMode.kScreen))
    for i in range(10):
        an = math.radians(i * 36 + t * 8)
        c.drawLine(x + r * 1.35 * math.cos(an), y + r * 1.35 * math.sin(an), x + r * 1.85 * math.cos(an), y + r * 1.85 * math.sin(an),
                   SP(col, max(3.0, r * 0.16), 255 * a))
    c.drawCircle(x, y, r, P(col, 255 * a))
    c.drawCircle(x - r * 0.25, y - r * 0.28, r * 0.5, P(mixc(col, WHITE, 0.5), 170 * a, MaskFilter=blur(r * 0.2)))


def beam(c, p0, p1, w0, w1, u, a=1.0, col=(255, 226, 130)):
    """a soft band of sunlight from p0 reaching toward p1 as u goes 0 -> 1"""
    if a <= 0.01 or u <= 0.01: return
    q = (p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u)
    d = np.array(p1, float) - np.array(p0, float); n = np.array([-d[1], d[0]]) / (np.linalg.norm(d) or 1)
    w = w0 + (w1 - w0) * u
    pth = poly([tuple(np.array(p0) + n * w0), tuple(np.array(q) + n * w), tuple(np.array(q) - n * w), tuple(np.array(p0) - n * w0)])
    sh = skia.GradientShader.MakeLinear([skia.Point(*p0), skia.Point(*p1)], [C(col, 120 * a), C(col, 26 * a)])
    c.drawPath(pth, skia.Paint(AntiAlias=True, Shader=sh, MaskFilter=blur(5), BlendMode=skia.BlendMode.kScreen))


# ------------------------------------------------------------------ foods
def apple(c, x, y, s, a=1.0):
    if a <= 0.01: return
    lay = _begin(c, x, y, s, a)
    red, dk = (226, 58, 60), (176, 36, 52)
    _shadow(c, 70, 11, 96, 70)
    body = skia.Path(); body.moveTo(0, -62)
    body.cubicTo(40, -96, 104, -62, 96, 6); body.cubicTo(90, 66, 44, 104, 0, 88)
    body.cubicTo(-44, 104, -90, 66, -96, 6); body.cubicTo(-104, -62, -40, -96, 0, -62); body.close()
    c.drawPath(body, P(red))
    c.save(); c.clipPath(body, doAntiAlias=True)
    c.drawOval(skia.Rect(10, -80, 190, 140), P(dk))
    c.drawOval(skia.Rect(-74, -58, -34, 4), P(mixc(red, WHITE, 0.55), 170, MaskFilter=blur(7)))
    c.restore()
    st = skia.Path(); st.moveTo(0, -60); st.quadTo(2, -92, 16, -108)
    c.drawPath(st, SP((110, 70, 44), 9))
    lf = skia.Path(); lf.moveTo(10, -84); lf.cubicTo(26, -122, 66, -122, 82, -112); lf.cubicTo(70, -84, 36, -74, 10, -84); lf.close()
    c.drawPath(lf, P(LEAF)); c.save(); c.clipPath(lf, doAntiAlias=True)
    c.drawPath(poly([(10, -84), (82, -112), (90, -60), (10, -60)]), P(LEAF_D)); c.restore()
    _end(c, lay)


def milk(c, x, y, s, a=1.0):
    """a glass of milk"""
    if a <= 0.01: return
    lay = _begin(c, x, y, s, a)
    _shadow(c, 60, 10, 100, 70)
    glass = poly([(-62, -100), (62, -100), (50, 96), (-50, 96)])
    gp = skia.Path(); gp.addRRect(rr(-62, -100, 62, 100, 14))
    g2 = skia.Op(gp, glass, skia.kIntersect_PathOp)
    c.drawPath(g2, P((196, 210, 232), 110))
    c.save(); c.clipPath(g2, doAntiAlias=True)
    c.drawRect(skia.Rect(-70, -56, 70, 110), P((250, 250, 246)))
    c.drawRect(skia.Rect(8, -56, 70, 110), P((224, 228, 236)))
    c.drawOval(skia.Rect(-58, -64, 58, -48), P((255, 255, 255)))
    c.drawRect(skia.Rect(-70, 84, 70, 110), P((196, 210, 232), 150))
    c.restore()
    c.drawLine(-42, -84, -34, 70, SP(WHITE, 8, 150))
    c.drawPath(g2, SP((226, 234, 248), 4, 200))
    _end(c, lay)


def wheat(c, x, y, s, a=1.0, rot=0.0):
    """an ear of wheat standing up, leaning a little"""
    if a <= 0.01: return
    lay = _begin(c, x, y, s, a, rot)
    gold, dk, lt = (232, 180, 84), (196, 140, 60), (250, 214, 130)
    _shadow(c, 40, 8, 104, 60)
    c.drawLine(0, 100, 0, -10, SP(dk, 8))
    for i in range(5):                                   # awns
        yy = -86 + i * 30
        for sg in (-1, 1):
            c.drawLine(sg * 12, yy, sg * 44, yy - 62, SP(lt, 2.5, 220))
    c.drawLine(0, -96, 0, -150, SP(lt, 2.5, 220))
    for i in range(5):                                   # grains in pairs, then the tip
        yy = 20 - i * 30
        for sg in (-1, 1):
            c.save(); c.translate(sg * 17, yy); c.rotate(sg * 24)
            c.drawOval(skia.Rect(-13, -24, 13, 20), P(gold if sg < 0 else dk))
            c.drawOval(skia.Rect(-7, -18, 1, 4), P(lt, 150 if sg < 0 else 70))
            c.restore()
    c.drawOval(skia.Rect(-13, -138, 13, -94), P(gold)); c.drawOval(skia.Rect(-7, -130, 1, -108), P(lt, 150))
    _end(c, lay)


def sugar_bowl(c, x, y, s, a=1.0):
    """a white bowl of sugar cubes"""
    if a <= 0.01: return
    lay = _begin(c, x, y, s, a)
    _shadow(c, 96, 12, 78, 70)
    def cube(cx, cy, k=1.0, r=0):
        c.save(); c.translate(cx, cy); c.rotate(r); c.scale(k, k)
        c.drawPath(poly([(-24, -8), (0, -22), (24, -8), (24, 20), (0, 34), (-24, 20)]), P((214, 220, 232)))
        c.drawPath(poly([(-24, -8), (0, 6), (0, 34), (-24, 20)]), P((236, 240, 248)))
        c.drawPath(poly([(-24, -8), (0, -22), (24, -8), (0, 6)]), P(WHITE))
        c.restore()
    for cx, cy, k, r in ((-54, -30, 1.0, -8), (46, -34, 1.0, 10), (-6, -48, 1.1, 0), (-30, -62, 0.9, 14), (24, -66, 0.95, -12), (0, -84, 0.9, 4)):
        cube(cx, cy, k, r)
    bowl = skia.Path(); bowl.moveTo(-108, -22); bowl.lineTo(108, -22)
    bowl.cubicTo(104, 40, 64, 70, 40, 72); bowl.lineTo(-40, 72); bowl.cubicTo(-64, 70, -104, 40, -108, -22); bowl.close()
    c.drawPath(bowl, P((244, 246, 250)))
    c.save(); c.clipPath(bowl, doAntiAlias=True)
    c.drawOval(skia.Rect(0, -60, 220, 160), P((208, 216, 232)))
    c.drawOval(skia.Rect(-86, -12, -50, 30), P(WHITE, 200, MaskFilter=blur(5)))
    c.restore()
    c.drawRRect(rr(-112, -30, 112, -16, 7), P(WHITE))
    c.drawRRect(rr(-44, 68, 44, 80, 5), P((208, 216, 232)))
    _end(c, lay)


def cracker(c, x, y, s, a=1.0, rot=0.0):
    """a square cracker with a scalloped edge and docking holes"""
    if a <= 0.01: return
    lay = _begin(c, x, y, s, a, rot)
    gold, dk, lt = (238, 190, 100), (208, 150, 70), (250, 214, 140)
    c.drawRRect(rr(-78, -66, 86, 92, 16), P(SHAD, 70, MaskFilter=blur(9)))
    body = skia.Path(); body.addRRect(rr(-76, -76, 76, 76, 10))
    for i in range(6):
        v = -70 + i * 28
        for px, py in ((v, -80), (v, 80), (-80, v), (80, v)):
            body = skia.Op(body, skia.Path().addCircle(px, py, 8.5), skia.kDifference_PathOp)
    c.save(); c.translate(0, 7); c.drawPath(body, P(dk)); c.restore()
    c.drawPath(body, P(gold))
    c.save(); c.clipPath(body, doAntiAlias=True)
    c.drawRRect(rr(-70, -72, 70, -52, 8), P(lt, 150))
    c.restore()
    for i in range(3):
        for j in range(3):
            c.drawCircle(-38 + i * 38, -36 + j * 38, 6.5, P(dk))
    _end(c, lay)


def log(c, x, y, s, a=1.0):
    """a short cut log lying on its side: the pale end grain with growth rings facing left, bark behind"""
    if a <= 0.01: return
    lay = _begin(c, x, y, s, a)
    bark, bark_d, wood, wood_d = (132, 92, 64), (98, 66, 50), (232, 196, 140), (198, 150, 100)
    _shadow(c, 120, 12, 70, 80)
    c.drawRRect(rr(-70, -62, 124, 62, 56), P(bark))
    c.save(); c.clipRRect(rr(-70, -62, 124, 62, 56), doAntiAlias=True)
    c.drawRect(skia.Rect(-80, 8, 130, 70), P(bark_d))
    for xx, y0, y1 in ((0, -50, -22), (40, -40, -6), (84, -52, -30), (20, 16, 40), (70, 22, 50), (104, -8, 14)):
        c.drawLine(xx, y0, xx + 6, y1, SP(mixc(bark, WHITE, 0.22), 5, 170))
    c.restore()
    c.drawOval(skia.Rect(-126, -64, -22, 64), P(bark_d))
    c.drawOval(skia.Rect(-120, -58, -28, 58), P(wood))
    for k, col in ((0.74, wood_d), (0.5, wood_d), (0.27, wood_d)):
        c.drawOval(skia.Rect(-74 - 46 * k, -58 * k, -74 + 46 * k, 58 * k), SP(col, 4, 200))
    c.drawOval(skia.Rect(-80, -8, -68, 8), P(wood_d))
    c.drawLine(-74, 10, -62, 50, SP(wood_d, 3, 170))
    _end(c, lay)


# ------------------------------------------------------------------ the cell, the burst
def cell(c, x, y, s, a=1.0, t=0.0):
    """one animal cell: a soft rounded body with a darker membrane, a nucleus and two mitochondria"""
    if a <= 0.01: return
    lay = _begin(c, x, y, s, a)
    cyto, memb, nuc, nuc_d = (240, 224, 176), (206, 178, 116), (150, 116, 170), (112, 84, 140)
    _shadow(c, 100, 12, 100, 70)
    pts = []
    for i in range(14):
        th = i / 14 * 2 * math.pi
        r = 1 + 0.045 * math.sin(3 * th + 0.6 + 0.5 * math.sin(t * 0.7)) + 0.03 * math.sin(5 * th + 2 + 0.4 * math.sin(t * 0.9 + 1))
        pts.append((118 * r * math.cos(th), 94 * r * math.sin(th)))
    body = _curve(pts)
    c.drawPath(body, P(memb))
    c.save(); c.scale(0.93, 0.92); c.drawPath(body, P(cyto)); c.restore()
    c.save(); c.clipPath(body, doAntiAlias=True)
    c.drawOval(skia.Rect(-84, -76, -20, -44), P(WHITE, 130, MaskFilter=blur(8)))
    c.restore()
    c.drawCircle(-44, 6, 38, P(nuc_d)); c.drawCircle(-46, 2, 34, P(nuc)); c.drawCircle(-56, -8, 9, P(nuc_d))
    for mx, my, r_ in ((52, 44, -18), (64, -46, 22)):
        c.save(); c.translate(mx, my); c.rotate(r_)
        c.drawRRect(rr(-27, -13, 27, 13, 13), P((214, 104, 88))); c.drawRRect(rr(-22, -9, 22, 9, 9), P((240, 150, 124)))
        zz = skia.Path(); zz.moveTo(-16, 0)
        for i in range(1, 7): zz.lineTo(-16 + i * 5.4, 5 if i % 2 else -5)
        c.drawPath(zz, SP((214, 104, 88), 2.5))
        c.restore()
    _end(c, lay)


def burst(c, x, y, r, u, a=1.0, col=(255, 226, 130)):
    """a burst of energy: short rays that shoot out and fade as u goes 0 -> 1; a soft core glow stays a little"""
    if a <= 0.01 or u <= 0.0: return
    k = sm(u / 0.35); f = 1 - sm((u - 0.45) / 0.55)
    c.drawCircle(x, y, r * (0.5 + 0.5 * k), P(col, 150 * a * f, MaskFilter=blur(r * 0.3), BlendMode=skia.BlendMode.kScreen))
    for i in range(12):
        an = math.radians(i * 30 + 12)
        r0 = r * (0.35 + 0.5 * k); r1 = r * (0.6 + 0.75 * k) * (1.0 if i % 2 else 0.8)
        c.drawLine(x + r0 * math.cos(an), y + r0 * math.sin(an), x + r1 * math.cos(an), y + r1 * math.sin(an), SP(col, max(3.0, r * 0.08), 255 * a * f))


# ------------------------------------------------------------------ bacteria, gas
BACT, BACT_D = (236, 226, 190), (196, 180, 130)


def rod(c, x, y, s, rot=0.0, a=1.0, t=0.0):
    """a rod shaped bacterium (s = 1 is 60 px long) with a short waving tail"""
    if a <= 0.01: return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    tl = skia.Path(); tl.moveTo(-28, 0)
    for i in range(1, 7): tl.lineTo(-28 - i * 5, 5 * math.sin(i * 1.3 + t * 6))
    c.drawPath(tl, SP(BACT_D, 2.4, 230 * a))
    c.drawRRect(rr(-30, -12, 30, 14, 13), P(BACT_D, 255 * a))
    c.drawRRect(rr(-30, -13, 30, 9, 11), P(BACT, 255 * a))
    c.drawRRect(rr(-20, -9, 6, -4, 3), P(WHITE, 130 * a))
    c.restore()


def bubble(c, x, y, r, a=1.0):
    """a gas bubble: a pale ring with a thin fill and one highlight"""
    if a <= 0.01 or r <= 0.5: return
    c.drawCircle(x, y, r, P((240, 236, 228), 60 * a))
    c.drawCircle(x, y, r, SP((250, 246, 236), max(2.0, r * 0.16), 230 * a))
    c.drawCircle(x - r * 0.35, y - r * 0.38, r * 0.2, P(WHITE, 230 * a))


# ------------------------------------------------------------------ the digestive tract
class _Line:
    """a rounded polyline with arc length lookup"""

    def __init__(self, pts, rad):
        p = skia.Path(); p.moveTo(*pts[0])
        for q in pts[1:]: p.lineTo(*q)
        self.raw = p
        pa = skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=1); pa.setPathEffect(skia.CornerPathEffect.Make(rad))
        self.path = p; self.rad = rad
        # sample the rounded line by walking the corner-rounded geometry by hand
        out = [np.array(pts[0], float)]
        P_ = [np.array(q, float) for q in pts]
        for i in range(1, len(P_) - 1):
            a_, b_, c_ = P_[i - 1], P_[i], P_[i + 1]
            r = min(rad, np.linalg.norm(b_ - a_) / 2, np.linalg.norm(c_ - b_) / 2)
            p0 = b_ + (a_ - b_) / np.linalg.norm(a_ - b_) * r; p1 = b_ + (c_ - b_) / np.linalg.norm(c_ - b_) * r
            out.append(p0)
            for k in range(1, 8):
                u = k / 8
                out.append((1 - u) ** 2 * p0 + 2 * u * (1 - u) * b_ + u * u * p1)
            out.append(p1)
        out.append(P_[-1])
        self.pts = np.array(out)
        d = np.linalg.norm(np.diff(self.pts, axis=0), axis=1)
        self.cum = np.concatenate([[0], np.cumsum(d)]); self.L = self.cum[-1]
        self.smooth = skia.Path(); self.smooth.moveTo(*self.pts[0])
        for q in self.pts[1:]: self.smooth.lineTo(*q)

    def at(self, u):
        d = min(max(u, 0.0), 1.0) * self.L
        i = int(np.searchsorted(self.cum, d, side='right')) - 1; i = min(max(i, 0), len(self.pts) - 2)
        seg = self.cum[i + 1] - self.cum[i]; k = (d - self.cum[i]) / seg if seg > 0 else 0
        p = self.pts[i] + (self.pts[i + 1] - self.pts[i]) * k; v = self.pts[i + 1] - self.pts[i]
        return float(p[0]), float(p[1]), math.degrees(math.atan2(v[1], v[0]))


GUT, GUT_D, GUT_L = (240, 150, 150), (206, 108, 118), (250, 190, 182)
LARGE, LARGE_D, LARGE_L = (226, 128, 136), (186, 90, 106), (244, 172, 170)


class Tract:
    """a simple digestive tract in local units about 600 wide and 660 tall, centred on (x, y): the stomach at the top,
    the small intestine folded back and forth in the middle, the large intestine framing it (up the left, across,
    down the right)."""

    def __init__(self, x, y, s=1.0):
        self.x, self.y, self.s = x, y, s
        X = lambda p: (x + p[0] * s, y + p[1] * s)
        self.w_small, self.w_large = 58 * s, 92 * s
        rows = [-104, -16, 72, 160]
        xl, xr = -150, 150
        sp = [(44, -262), (-40, -236), (-150, -214), (xl, rows[0]), (xr, rows[0]), (xr, rows[1]), (xl, rows[1]), (xl, rows[2]), (xr, rows[2]),
              (xr, rows[3]), (-214, rows[3])]
        self._small = _Line([X(p) for p in sp], 34 * s)
        lg = [(-250, 262), (-250, -196), (250, -196), (250, 250), (60, 318)]
        self._large = _Line([X(p) for p in lg], 62 * s)
        self._X = X
        self._pic = None

    def small(self, u):
        return self._small.at(u)

    def large(self, u):
        return self._large.at(u)

    def _draw(self, c):
        s, X = self.s, self._X
        cx, cy = X((0, 30))
        c.drawOval(skia.Rect(cx - 300 * s, cy + 300 * s, cx + 300 * s, cy + 340 * s), P(SHAD, 60, MaskFilter=blur(16 * s)))
        # the large intestine (behind): wall, lumen, a few pouches, a highlight
        lg = self._large.smooth
        def tube(path, w, wall, lumen, hi):
            pa = SP(wall, w); pa.setStrokeCap(skia.Paint.kRound_Cap); c.drawPath(path, pa)
            c.drawPath(path, SP(lumen, w - 14 * s))
            c.save(); c.translate(-w * 0.2, -w * 0.2); c.drawPath(path, SP(hi, max(2.0, w * 0.1), 120)); c.restore()
        tube(lg, self.w_large, LARGE_D, LARGE, LARGE_L)
        for i in range(1, 16):                       # the pouches of the large intestine: short creases across the tube
            px, py, an = self._large.at(i / 16)
            c.save(); c.translate(px, py); c.rotate(an)
            c.drawLine(0, -self.w_large / 2 + 4 * s, 0, -self.w_large / 2 + 18 * s, SP(LARGE_D, 4 * s, 200))
            c.drawLine(0, self.w_large / 2 - 4 * s, 0, self.w_large / 2 - 18 * s, SP(LARGE_D, 4 * s, 200))
            c.restore()
        # the small intestine (in front; it plugs into the side of the large intestine), then the stomach on top
        c.save(); x0, _ = X((-206, 0)); c.clipRect(skia.Rect(x0, 0, K.W, K.H), doAntiAlias=True)
        tube(self._small.smooth, self.w_small, GUT_D, GUT, GUT_L)
        c.restore()
        c.save(); c.translate(*X((130, -300))); c.scale(s, s)
        c.drawLine(-52, -56, -64, -128, SP(GUT_D, 34)); c.drawLine(-52, -56, -64, -128, SP(GUT_L, 20))      # the oesophagus
        st = skia.Path(); st.moveTo(-58, -64)
        st.cubicTo(-30, -108, 70, -104, 98, -36); st.cubicTo(120, 30, 70, 84, 4, 76)
        st.cubicTo(-40, 70, -66, 50, -104, 52); st.cubicTo(-112, 40, -110, 26, -100, 18)
        st.cubicTo(-70, 16, -44, 6, -44, -24); st.cubicTo(-44, -44, -66, -50, -58, -64); st.close()
        c.drawPath(st, P(GUT_D))
        c.save(); c.clipPath(st, doAntiAlias=True)
        c.save(); c.translate(-4, -7); c.drawPath(st, P(GUT_L)); c.restore()
        c.drawOval(skia.Rect(-10, -84, 60, -52), P(WHITE, 120, MaskFilter=blur(8)))
        c.restore()
        c.restore()

    def draw(self, c, a=1.0, t=0.0):
        if a <= 0.01: return
        if self._pic is None:
            rec = skia.PictureRecorder(); cc = rec.beginRecording(skia.Rect(0, 0, K.W, K.H)); self._draw(cc)
            self._pic = rec.finishRecordingAsPicture()
        if a < 0.995: c.saveLayerAlpha(None, int(255 * a))
        c.drawPicture(self._pic)
        if a < 0.995: c.restore()


def _sheet(out='/tmp/b03/boards_a/objects.png'):
    import os
    os.makedirs(os.path.dirname(out), exist_ok=True)
    sf = skia.Surface(K.W, K.H); c = sf.getCanvas(); K.calm_bg(c, 0)
    leaf(c, 200, 200, 1.0); sun(c, 420, 150, 40, 0); apple(c, 640, 200, 1.0); milk(c, 880, 200, 1.0); wheat(c, 1100, 220, 1.0, rot=8)
    sugar_bowl(c, 1340, 220, 1.0); cracker(c, 1600, 200, 1.0, rot=-6)
    log(c, 240, 520, 1.0); cell(c, 560, 520, 1.0); burst(c, 820, 520, 80, 0.4)
    for i in range(4): rod(c, 240 + i * 90, 760 + 20 * (i % 2), 1.0, -20 + 25 * i)
    for i in range(4): bubble(c, 660 + i * 60, 760, 10 + 6 * i)
    apple(c, 240, 930, 0.45); milk(c, 340, 930, 0.45); wheat(c, 440, 930, 0.5); sugar_bowl(c, 560, 930, 0.5); cracker(c, 690, 930, 0.5); log(c, 830, 930, 0.5)
    leaf(c, 980, 930, 0.6); cell(c, 1130, 930, 0.6)
    Tract(1420, 660, 0.95).draw(c)
    sf.makeImageSnapshot().save(out, skia.kPNG)


if __name__ == '__main__':
    _sheet()
