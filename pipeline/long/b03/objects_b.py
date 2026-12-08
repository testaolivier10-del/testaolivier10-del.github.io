"""Object drawings for boards_b (store, build, recap) of yt-apbio-03-carbohydrates, built in code from ref/objects.png:
flat colour shapes, two tones a shape, one soft highlight, a soft offset shadow, no outlines.

    draw(c, name, x, y, s=1.0, a=1.0, rot=0.0, **kw)      (x, y) = centre; at s = 1 an object is about 200 px

names: potato, rice, wheat, corn, cracker, liver (granules=0..1), muscle (granules=0..1), cell (plant cell; the wall is
       CELL_WALL()), pencils, celery (strings=0..1), trunk (strings=0..1), beetle (ph), crab (ph), spider (ph), mushroom.
Legs: beetle 6, spider 8, crab 8 walking legs + 2 claws. ph = seconds, for a small twitch of legs, feelers and claws."""
import math
import numpy as np
import skia
from kit import P, SP, C, sm, blur

WHITE = (255, 255, 255)
SH = (6, 8, 22)


def mix(a, b, u):
    return tuple(a[i] + (b[i] - a[i]) * u for i in range(3))


def smooth(pts, closed=True):
    n = len(pts); p = skia.Path(); p.moveTo(*pts[0])
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = pts[(i - 1) % n] if closed or i > 0 else pts[0]
        p1 = pts[i]; p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if closed or i + 2 < n else pts[-1]
        p.cubicTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1])
    if closed: p.close()
    return p


def rr(x0, y0, x1, y1, r):
    return skia.RRect.MakeRectXY(skia.Rect(x0, y0, x1, y1), r, r)


def oval(c, x, y, rx, ry, paint, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.drawOval(skia.Rect(-rx, -ry, rx, ry), paint); c.restore()


def shadow(c, path, dx=7, dy=9, a=120, b=5):
    c.save(); c.translate(dx, dy); c.drawPath(path, P(SH, a, MaskFilter=blur(b))); c.restore()


def two_tone(c, path, col, col2, cut, hi=None):
    """fill path with col, the part inside `cut` (a path) with col2, then an optional highlight path"""
    c.drawPath(path, P(col))
    c.save(); c.clipPath(path, doAntiAlias=True)
    c.drawPath(cut, P(col2))
    if hi is not None: c.drawPath(hi, P(WHITE, 60))
    c.restore()


def ell(x, y, rx, ry, rot=0.0):
    p = skia.Path(); p.addOval(skia.Rect(-rx, -ry, rx, ry))
    m = skia.Matrix(); m.setRotate(rot); m.postTranslate(x, y); p.transform(m)
    return p


# ------------------------------------------------------------------ foods
def potato(c):
    body = smooth([(-58, -92), (-10, -104), (38, -86), (62, -40), (66, 20), (48, 76), (6, 100), (-40, 92), (-66, 48), (-72, -10), (-70, -60)])
    shadow(c, body)
    two_tone(c, body, (190, 138, 88), (166, 114, 70), ell(40, 60, 96, 120, -24), ell(-36, -60, 14, 24, 24))
    for x, y in ((-30, -20), (10, -50), (20, 14), (-22, 46), (34, 52), (-44, 10), (0, 78), (40, -16)):
        oval(c, x, y, 4.2, 3.2, P((138, 92, 56)))


def rice(c):
    bowl = skia.Path(); bowl.moveTo(-96, -6); bowl.cubicTo(-92, 60, -56, 86, -30, 88); bowl.lineTo(30, 88); bowl.cubicTo(56, 86, 92, 60, 96, -6); bowl.close()
    shadow(c, bowl)
    mound = smooth([(-84, -8), (-70, -44), (-36, -66), (4, -72), (44, -62), (72, -40), (84, -8), (0, 10)])
    c.drawPath(mound, P((246, 244, 238)))
    rs = np.random.default_rng(4)
    for i in range(46):
        x = rs.uniform(-70, 70); y = rs.uniform(-62, -8)
        if (x / 80) ** 2 + ((y + 4) / 64) ** 2 < 0.9:
            oval(c, x, y, 5.5, 2.4, P((222, 220, 212)), rs.uniform(0, 180))
    two_tone(c, bowl, (176, 124, 88), (150, 100, 70), ell(40, 70, 90, 70, -20))
    c.drawPath(rr(-98, -14, 98, 6, 10).getBounds() and skia.Path().addRRect(rr(-98, -14, 98, 6, 10)), P((200, 150, 112)))
    c.drawRRect(rr(-34, 84, 34, 96, 5), P((140, 92, 64)))


def wheat(c):
    stem = skia.Path(); stem.moveTo(0, 104); stem.lineTo(0, 20)
    c.save(); c.translate(6, 8); c.drawPath(stem, SP(SH, 7, 100)); c.restore()
    c.drawPath(stem, SP((214, 160, 74), 7))
    for i in range(7):                              # awns first
        y = 30 - i * 19
        for sg in (-1, 1):
            c.drawLine(sg * 12, y - 8, sg * (30 - i * 2.2), y - 62, SP((230, 184, 100), 2.4, 220))
    c.drawLine(0, -98, 0, -140, SP((230, 184, 100), 2.4, 220))
    for i in range(7):
        y = 34 - i * 19
        for sg in (-1, 1):
            g = ell(sg * 13, y - 4, 10.5, 17, sg * 24)
            c.save(); c.translate(4, 5); c.drawPath(g, P(SH, 70)); c.restore()
            c.drawPath(g, P((236, 184, 88)))
            c.drawPath(ell(sg * 16, y - 1, 6, 13, sg * 24), P((208, 152, 62)))
    top = ell(0, -100, 9.5, 17)
    c.drawPath(top, P((236, 184, 88)))


def corn(c):
    cob = smooth([(-34, 60), (-40, 0), (-34, -60), (-16, -98), (0, -106), (16, -98), (34, -60), (40, 0), (34, 60), (0, 80)])
    shadow(c, cob)
    c.drawPath(cob, P((246, 204, 70)))
    c.save(); c.clipPath(cob, doAntiAlias=True)
    c.drawRect(skia.Rect(8, -120, 60, 100), P((232, 180, 52)))
    for j in range(13):
        for i in range(6):
            x = -31 + i * 12.5 + (6 if j % 2 else 0); y = -98 + j * 13.5
            c.drawRRect(rr(x - 5, y - 5.5, x + 5, y + 5.5, 3.5), P((255, 226, 110) if i < 3 else (246, 204, 70)))
    c.restore()
    for sg in (-1, 1):
        leaf = skia.Path(); leaf.moveTo(sg * 2, 96); leaf.cubicTo(sg * 30, 92, sg * 62, 40, sg * 60, -34)
        leaf.cubicTo(sg * 44, -6, sg * 26, 10, sg * 14, 40); leaf.cubicTo(sg * 6, 62, sg * 2, 80, sg * 2, 96); leaf.close()
        shadow(c, leaf, 5, 6, 90)
        c.drawPath(leaf, P((110, 176, 78) if sg < 0 else (88, 152, 64)))
    base = smooth([(-24, 70), (0, 60), (24, 70), (16, 104), (0, 110), (-16, 104)])
    c.drawPath(base, P((98, 164, 70)))


def _one_cracker(c, x, y, sz, rot):
    c.save(); c.translate(x, y); c.rotate(rot)
    n = 6; r = sz / n / 2
    p = skia.Path(); p.addRect(skia.Rect(-sz / 2 + r * 0.4, -sz / 2 + r * 0.4, sz / 2 - r * 0.4, sz / 2 - r * 0.4))
    for i in range(n):
        o = -sz / 2 + r + i * 2 * r
        for (px, py) in ((o, -sz / 2 + r * 0.5), (o, sz / 2 - r * 0.5), (-sz / 2 + r * 0.5, o), (sz / 2 - r * 0.5, o)):
            q = skia.Path(); q.addCircle(px, py, r * 0.95); p = skia.Op(p, q, skia.kUnion_PathOp)
    shadow(c, p, 5, 7, 110, 4)
    c.drawPath(p, P((238, 190, 104)))
    c.save(); c.clipPath(p, doAntiAlias=True)
    c.drawPath(ell(sz * 0.3, sz * 0.36, sz * 0.62, sz * 0.5, -30), P((224, 170, 84)))
    c.restore()
    for i in range(3):
        for j in range(3):
            c.drawCircle((i - 1) * sz * 0.26, (j - 1) * sz * 0.26, sz * 0.028, P((186, 132, 58)))
    c.restore()


def cracker(c):
    _one_cracker(c, 24, -30, 118, 6)
    _one_cracker(c, -18, 26, 128, -4)


# ------------------------------------------------------------------ organs
LIVER, LIVER2 = (170, 78, 58), (140, 58, 46)


def _liver_path():
    return smooth([(-150, -38), (-120, -78), (-60, -92), (10, -86), (70, -74), (130, -72), (164, -56), (160, -30), (118, -4), (62, 22), (18, 56), (-30, 92), (-84, 104), (-128, 88), (-150, 40)])


def liver(c, granules=0.0):
    body = _liver_path()
    shadow(c, body, 8, 10, 120, 6)
    two_tone(c, body, LIVER, LIVER2, ell(-20, 110, 240, 120, -14), ell(-88, -40, 44, 20, -18))
    # the left lobe is a little lighter, with the pale ligament between the lobes
    c.save(); c.clipPath(body, doAntiAlias=True)
    lobe = skia.Path(); lobe.moveTo(44, -100); lobe.cubicTo(40, -40, 50, 0, 44, 60); lobe.lineTo(200, 60); lobe.lineTo(200, -100); lobe.close()
    c.drawPath(lobe, P((188, 92, 68), 150))
    c.restore()
    lig = skia.Path(); lig.moveTo(40, -84); lig.cubicTo(38, -40, 48, -6, 44, 36)
    c.drawPath(lig, SP((236, 196, 150), 7))
    c.drawPath(ell(46, 40, 7, 16, 8), P((122, 150, 84)))                      # the gallbladder peeping out below
    if granules > 0.01:
        rs = np.random.default_rng(12)
        c.save(); c.clipPath(body, doAntiAlias=True)
        k = 0
        while k < 34:
            x = rs.uniform(-140, 150); y = rs.uniform(-84, 96)
            if not body.contains(x, y) or not body.contains(x + 12, y) or not body.contains(x - 12, y + 8) or abs(x - 42) < 14: continue
            k += 1
            r = rs.uniform(2.6, 4.2)
            c.drawCircle(x, y, r * sm(granules * 1.6 - k / 60), P((92, 36, 36), 220))
        c.restore()


MUS, MUS2 = (206, 82, 82), (172, 58, 66)


def _muscle_path():
    return smooth([(-118, 0), (-80, -34), (-20, -54), (40, -50), (92, -28), (120, 0), (92, 28), (40, 50), (-20, 54), (-80, 34)])


def muscle(c, granules=0.0):
    """a spindle shaped skeletal muscle with its two tendons (not on the model sheet; same finish)"""
    c.save(); c.rotate(-18)
    for sg, L in ((-1, 62), (1, 56)):
        t = skia.Path(); t.moveTo(sg * 100, -9); t.lineTo(sg * (112 + L), -5); t.lineTo(sg * (112 + L), 5); t.lineTo(sg * 100, 9); t.close()
        shadow(c, t, 6, 8, 90, 4)
        c.drawPath(t, P((240, 226, 200)))
        c.drawRect(skia.Rect(min(sg * 100, sg * (112 + L)), 0, max(sg * 100, sg * (112 + L)), 5), P((214, 196, 166)))
    body = _muscle_path()
    shadow(c, body, 8, 10, 120, 6)
    two_tone(c, body, MUS, MUS2, ell(10, 62, 170, 62, 0), ell(-34, -30, 46, 9, -8))
    c.save(); c.clipPath(body, doAntiAlias=True)
    for k in range(-3, 4):                                                   # the grain of the fibres, end to end
        f = skia.Path(); f.moveTo(-124, k * 3); f.cubicTo(-40, k * 17, 40, k * 17, 124, k * 3)
        c.drawPath(f, SP((232, 124, 116), 2.6, 150))
    if granules > 0.01:
        rs = np.random.default_rng(5); k = 0
        while k < 22:
            x = rs.uniform(-96, 98); y = rs.uniform(-40, 40)
            if not body.contains(x + 8, y + 6) or not body.contains(x - 8, y - 6): continue
            k += 1
            c.drawCircle(x, y, rs.uniform(2.4, 3.8) * sm(granules * 1.6 - k / 40), P((120, 34, 48), 220))
    c.restore()
    c.restore()


# ------------------------------------------------------------------ plant cell
def CELL_WALL(grow=0.0):
    """the outer outline of the plant cell (local units), for lighting the wall"""
    return _cell_outer(grow)


def _cell_outer(g=0.0):
    w, h = 132 + g, 96 + g
    p = skia.Path()
    e = 16                                                                      # the little ears at the corners
    p.moveTo(-w + 14, -h); p.lineTo(w - 14, -h); p.quadTo(w + e, -h - e, w, -h + 14)
    p.lineTo(w, h - 14); p.quadTo(w + e, h + e, w - 14, h)
    p.lineTo(-w + 14, h); p.quadTo(-w - e, h + e, -w, h - 14)
    p.lineTo(-w, -h + 14); p.quadTo(-w - e, -h - e, -w + 14, -h); p.close()
    return p


def cell(c, wall=1.0):
    outer = _cell_outer()
    shadow(c, outer, 8, 10, 120, 6)
    c.drawPath(outer, P((96, 160, 66)))                                         # the wall
    c.drawPath(skia.Path().addRRect(rr(-118, -82, 118, 82, 20)), P((70, 128, 52)))   # the gap under the wall (membrane line)
    c.drawPath(skia.Path().addRRect(rr(-113, -77, 113, 77, 17)), P((150, 204, 104)))  # cytoplasm
    vac = smooth([(-66, -40), (-10, -52), (52, -46), (78, -8), (66, 38), (10, 50), (-50, 42), (-76, 4)])
    c.drawPath(vac, P((206, 234, 196)))
    c.save(); c.clipPath(vac, doAntiAlias=True)
    c.drawPath(ell(30, 40, 96, 50, -10), P((186, 222, 180)))
    c.drawPath(ell(-34, -28, 26, 8, -14), P(WHITE, 110))
    c.restore()
    for (x, y, r) in ((-88, -50, 42), (84, -56, -34), (-92, 44, -48), (90, 50, 40), (-10, 64, 4)):
        c.drawPath(ell(x, y, 17, 9, r), P((74, 142, 60)))
        c.drawPath(ell(x - 2, y - 2, 10, 3.5, r), P((104, 172, 76)))
    for (x, y) in ((-94, -4), (-40, -64), (96, 4), (40, 64), (-60, 62)):
        c.drawCircle(x, y, 4.5, P((238, 216, 110)))


# ------------------------------------------------------------------ pencils, celery, trunk
def pencils(c):
    """an open flat box with five pencils lying side by side"""
    tray = skia.Path().addRRect(rr(-150, -74, 150, 74, 12))
    shadow(c, tray, 8, 10, 120, 6)
    c.drawPath(tray, P((92, 104, 160)))
    c.drawRRect(rr(-140, -64, 140, 64, 7), P((48, 56, 104)))
    c.drawRect(skia.Rect(-140, -64, 140, -54), P((36, 42, 84)))
    cols = ((246, 196, 70), (240, 120, 100), (63, 194, 169), (246, 196, 70), (156, 143, 224))
    for i, col in enumerate(cols):
        y = -48 + i * 24
        c.drawRRect(rr(-126, y - 9, -104, y + 9, 5), P((240, 150, 160)))        # eraser
        c.drawRect(skia.Rect(-106, y - 9, -90, y + 9), P((196, 202, 214)))      # ferrule
        c.drawRect(skia.Rect(-90, y - 9, 86, y + 9), P(col))
        c.drawRect(skia.Rect(-90, y + 2, 86, y + 9), P(mix(col, (40, 30, 60), 0.22)))
        tip = skia.Path(); tip.moveTo(86, y - 9); tip.lineTo(122, y); tip.lineTo(86, y + 9); tip.close()
        c.drawPath(tip, P((236, 204, 160)))
        lead = skia.Path(); lead.moveTo(110, y - 3); lead.lineTo(122, y); lead.lineTo(110, y + 3); lead.close()
        c.drawPath(lead, P((60, 60, 76)))


CEL, CEL2 = (176, 214, 120), (140, 186, 92)


def celery(c, strings=0.0):
    """a bunch of celery stalks with leaves; strings 0..1 lights the stringy bundles that run up each stalk"""
    lf = (88, 160, 70); lf2 = (64, 134, 58)
    for (x, y, r, col) in ((-34, -112, 24, lf2), (30, -116, 26, lf2), (0, -128, 28, lf), (-52, -92, 18, lf), (54, -94, 19, lf), (-18, -100, 20, lf), (22, -98, 20, lf2)):
        leaf = smooth([(x + r * math.cos(th) * (1 + 0.22 * math.sin(5 * th)), y + r * math.sin(th) * (1 + 0.22 * math.sin(5 * th))) for th in np.linspace(0, 2 * math.pi, 14, endpoint=False)])
        c.drawPath(leaf, P(col))
    stalks = ((-36, 0, -7), (36, 0, 7), (0, 6, 0))
    for (x, dy, lean) in stalks:
        st = skia.Path(); st.moveTo(x - 22 + lean, -96); st.lineTo(x + 22 + lean, -96); st.cubicTo(x + 26, -20, x + 26, 60, x + 22, 108 + dy)
        st.quadTo(x, 122 + dy, x - 22, 108 + dy); st.cubicTo(x - 26, 60, x - 26, -20, x - 22 + lean, -96); st.close()
        shadow(c, st, 6, 8, 100, 5)
        c.drawPath(st, P(CEL))
        c.save(); c.clipPath(st, doAntiAlias=True)
        c.drawRect(skia.Rect(x + 6, -120, x + 60, 140), P(CEL2))
        for k in (-13, -4, 5, 14):
            rib = skia.Path(); rib.moveTo(x + k + lean, -100); rib.cubicTo(x + k * 1.15, -20, x + k * 1.15, 60, x + k, 120)
            c.drawPath(rib, SP(mix(CEL, WHITE, 0.3), 2.6, 190))
            if strings > 0.01:
                c.drawPath(rib, SP((63, 194, 169), 4.6, 255 * strings))
        c.restore()


BARK, BARK2 = (124, 86, 62), (96, 64, 48)
WOOD, WOOD2 = (226, 184, 132), (196, 150, 100)


def trunk(c, strings=0.0):
    """a standing piece of tree trunk with its bark and the growth rings on the cut top"""
    body = skia.Path(); body.moveTo(-70, -70); body.lineTo(70, -70); body.cubicTo(72, 20, 76, 70, 96, 104)
    body.quadTo(0, 128, -96, 104); body.cubicTo(-76, 70, -72, 20, -70, -70); body.close()
    shadow(c, body, 8, 10, 120, 6)
    c.drawPath(body, P(BARK))
    c.save(); c.clipPath(body, doAntiAlias=True)
    c.drawRect(skia.Rect(14, -90, 120, 140), P(BARK2))
    rs = np.random.default_rng(3)
    for k in range(11):
        x = -60 + k * 12 + rs.uniform(-3, 3); y0 = rs.uniform(-50, 30); L = rs.uniform(24, 60)
        g = skia.Path(); g.moveTo(x, y0); g.quadTo(x + rs.uniform(-4, 4), y0 + L / 2, x + (x / 70) * 6, y0 + L)
        c.drawPath(g, SP(mix(BARK2, (40, 26, 22), 0.4) if k % 2 else mix(BARK, WHITE, 0.14), 3.4, 220))
    if strings > 0.01:
        for k in range(7):
            x = -54 + k * 18
            g = skia.Path(); g.moveTo(x, -60); g.cubicTo(x, 0, x * 1.1, 60, x * 1.3, 116)
            c.drawPath(g, SP((63, 194, 169), 5, 255 * strings))
    c.restore()
    top = ell(0, -70, 70, 26)
    c.drawPath(top, P(BARK2))
    c.drawPath(ell(0, -70, 62, 21), P(WOOD))
    for r in (50, 38, 26, 14):
        c.drawPath(ell(0, -70, r, r * 0.34), SP(WOOD2, 2.6))
    c.drawPath(ell(0, -70, 4, 2), P(WOOD2))


# ------------------------------------------------------------------ animals (drawn live: the legs can twitch)
def _leg(c, pts, col, col2, w):
    """a jointed leg: thick near the body, thin at the foot"""
    for i in range(len(pts) - 1):
        c.drawLine(*pts[i], *pts[i + 1], SP(col if i == 0 else col2, w * (1.0 - 0.28 * i)))


def _tw(ph, k, amp=1.0):
    """a small twitch: mostly still, now and then a short move (different for each leg k)"""
    if ph is None: return 0.0
    u = (ph * 0.45 + k * 0.37) % 1.0
    return amp * math.sin(math.pi * min(1.0, u / 0.16)) ** 2 if u < 0.16 else 0.0


def beetle(c, ph=None):
    """a green shield bug seen from above: head, shield shaped body, two feelers, SIX legs"""
    G, G2, G3 = (120, 180, 84), (92, 150, 66), (150, 204, 110)
    legc, legc2 = (86, 140, 62), (70, 120, 54)
    sh = skia.Path()
    legs = []
    for sg in (-1, 1):
        for i, (y0, kx, ky, fx, fy) in enumerate(((-40, 84, -66, 112, -44), (-4, 92, 4, 116, 38), (30, 70, 60, 90, 104))):
            d = _tw(ph, i + (3 if sg > 0 else 0)) * 5
            legs.append([(sg * 40, y0), (sg * kx, ky - d), (sg * (fx + d * 0.6), fy - d)])
    for L in legs:
        c.save(); c.translate(5, 7); _leg(c, L, SH, SH, 9); c.restore()
    for L in legs: _leg(c, L, legc, legc2, 8)
    for sg in (-1, 1):                                                         # feelers
        d = _tw(ph, 7 + sg, 1.0) * 6
        f = skia.Path(); f.moveTo(sg * 10, -88); f.quadTo(sg * 30, -116 - d, sg * (62 + d), -124)
        c.drawPath(f, SP(legc2, 4))
    body = smooth([(0, -74), (40, -66), (70, -44), (58, -8), (52, 40), (30, 84), (0, 104), (-30, 84), (-52, 40), (-58, -8), (-70, -44), (-40, -66)])
    shadow(c, body)
    head = smooth([(0, -104), (16, -96), (20, -78), (0, -68), (-20, -78), (-16, -96)])
    c.drawPath(head, P(G2))
    c.drawCircle(-15, -90, 4.5, P((40, 50, 40))); c.drawCircle(15, -90, 4.5, P((40, 50, 40)))
    c.drawPath(body, P(G))
    c.save(); c.clipPath(body, doAntiAlias=True)
    c.drawRect(skia.Rect(0, -110, 90, 120), P(G2, 150))
    pron = skia.Path(); pron.moveTo(-80, -80); pron.lineTo(80, -80); pron.lineTo(80, -30); pron.quadTo(0, -12, -80, -30); pron.close()
    c.drawPath(pron, P(G3, 130))
    scut = skia.Path(); scut.moveTo(-34, -22); scut.quadTo(0, -12, 34, -22); scut.lineTo(0, 52); scut.close()
    c.drawPath(scut, P(G3))
    tipm = skia.Path(); tipm.moveTo(-34, 60); tipm.lineTo(0, 44); tipm.lineTo(34, 60); tipm.lineTo(30, 110); tipm.lineTo(-30, 110); tipm.close()
    c.drawPath(tipm, P((132, 96, 66)))
    c.drawPath(ell(-30, -52, 14, 5, -20), P(WHITE, 70))
    c.restore()


def crab(c, ph=None):
    """an orange crab from above: wide shell, two eyes on stalks, TWO claws in front and EIGHT walking legs"""
    R, R2, R3 = (232, 108, 66), (200, 80, 52), (246, 140, 96)
    legs = []
    for sg in (-1, 1):
        for i, (x0, y0, kx, ky, fx, fy) in enumerate(((66, 4, 112, -8, 140, 30), (62, 20, 108, 26, 128, 68), (52, 34, 90, 54, 102, 94), (38, 44, 64, 72, 66, 108))):
            d = _tw(ph, i + (4 if sg > 0 else 0)) * 5
            legs.append([(sg * x0, y0), (sg * (kx + d), ky - d), (sg * (fx + d), fy - d * 0.5)])
    for L in legs:
        c.save(); c.translate(5, 7); _leg(c, L, SH, SH, 11); c.restore()
    for L in legs: _leg(c, L, R2, R, 10)
    for sg in (-1, 1):                                                         # the claws
        d = _tw(ph, 9 + sg, 1.0)
        arm = [(sg * 60, -22), (sg * 102, -52), (sg * 92, -86)]
        c.save(); c.translate(5, 7); _leg(c, arm, SH, SH, 15); c.restore()
        _leg(c, arm, R2, R2, 14)
        c.save(); c.translate(sg * 92, -96); c.scale(sg, 1); c.rotate(-112)
        palm = smooth([(-20, 0), (-12, -20), (14, -26), (40, -20), (64, -8), (40, -6), (22, 2), (10, 16), (-10, 18)])
        c.save(); c.translate(-6, 5); c.drawPath(palm, P(SH, 90, MaskFilter=blur(4))); c.restore()
        c.save(); c.rotate(6 + 14 * d)
        thumb = smooth([(0, 14), (16, 4), (40, 2), (60, -2), (44, 14), (18, 22)])
        c.drawPath(thumb, P(R2))
        c.restore()
        c.drawPath(palm, P(R))
        c.drawPath(ell(8, -12, 14, 5, -8), P(R3, 170))
        c.restore()
    shell = smooth([(-84, -10), (-70, -42), (-34, -58), (0, -62), (34, -58), (70, -42), (84, -10), (70, 30), (36, 54), (0, 60), (-36, 54), (-70, 30)])
    shadow(c, shell)
    for sg in (-1, 1):
        c.drawLine(sg * 18, -56, sg * 20, -76, SP(R2, 5)); c.drawCircle(sg * 20, -80, 6.5, P((40, 30, 40)))
    two_tone(c, shell, R, R2, ell(20, 64, 120, 60, -6), ell(-36, -34, 24, 8, -16))
    for (x, y) in ((-26, -8), (26, -8), (0, 14)):
        c.drawPath(ell(x, y, 12, 6, 0), P(R3, 150))


def spider(c, ph=None):
    """a brown spider from above: front part and round abdomen, EIGHT legs, all from the front part"""
    B, B2, B3 = (140, 100, 70), (108, 74, 52), (170, 128, 92)
    legs = []
    specs = ((-62, 44, -100, 60, -128), (-22, 78, -58, 112, -20), (16, 84, 22, 112, 66), (40, 58, 74, 66, 122))
    for sg in (-1, 1):
        for i, (ang, kx, ky, fx, fy) in enumerate(specs):
            d = _tw(ph, i + (4 if sg > 0 else 0)) * 5
            x0 = sg * 15 * math.cos(math.radians(ang)); y0 = -22 + 13 * math.sin(math.radians(ang))
            legs.append([(x0, y0), (sg * (kx + d * 0.4), ky - d), (sg * (fx + d), fy - d * 0.4)])
    for L in legs:
        c.save(); c.translate(5, 7); _leg(c, L, SH, SH, 7.5); c.restore()
    for L in legs: _leg(c, L, B2, B, 7)
    ab = ell(0, 40, 36, 46)
    shadow(c, ab)
    two_tone(c, ab, B, B2, ell(20, 62, 46, 50, 0), ell(-12, 18, 12, 7, -20))
    c.drawPath(ell(0, 30, 7, 16), P(B3, 170))
    ce = ell(0, -24, 25, 26)
    shadow(c, ce, 5, 6, 90, 4)
    two_tone(c, ce, B3, B, ell(14, -8, 30, 26, 0))
    for sg in (-1, 1):
        c.drawLine(sg * 7, -46, sg * 9, -58, SP(B2, 5))
        c.drawCircle(sg * 7, -40, 2.6, P((30, 22, 22)))


def mushroom(c):
    stem = smooth([(-22, -6), (22, -6), (26, 50), (36, 92), (0, 104), (-36, 92), (-26, 50)])
    shadow(c, stem)
    two_tone(c, stem, (244, 232, 208), (220, 204, 176), ell(40, 50, 50, 90, 0))
    cap = skia.Path(); cap.moveTo(-104, 0); cap.cubicTo(-100, -70, -50, -104, 0, -104); cap.cubicTo(50, -104, 100, -70, 104, 0)
    cap.cubicTo(60, 16, -60, 16, -104, 0); cap.close()
    shadow(c, cap)
    c.drawPath(ell(0, 2, 96, 13), P((176, 130, 88)))
    two_tone(c, cap, (216, 170, 118), (190, 142, 94), ell(40, 6, 110, 56, -10), ell(-44, -62, 30, 13, -24))


_STATIC = dict(potato=potato, rice=rice, wheat=wheat, corn=corn, cracker=cracker, cell=cell, pencils=pencils, mushroom=mushroom)
_LIVE = dict(liver=liver, muscle=muscle, celery=celery, trunk=trunk, beetle=beetle, crab=crab, spider=spider)
_PIC = {}
_BOX = skia.Rect(-260, -260, 260, 260)


def draw(c, name, x, y, s=1.0, a=1.0, rot=0.0, **kw):
    if a <= 0.01 or s <= 0.001: return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    lay = a < 0.99
    if lay: c.saveLayerAlpha(_BOX, int(255 * a))
    if name in _STATIC:
        if name not in _PIC:
            rec = skia.PictureRecorder(); _STATIC[name](rec.beginRecording(_BOX)); _PIC[name] = rec.finishRecordingAsPicture()
        c.drawPicture(_PIC[name])
    else:
        _LIVE[name](c, **kw)
    if lay: c.restore()
    c.restore()


if __name__ == '__main__':
    import os, sys
    sys.path[:0] = ['/home/claude/lv_b03']
    import kit as K
    os.makedirs('/tmp/b03/boards_b', exist_ok=True)
    names = ['potato', 'rice', 'wheat', 'corn', 'cracker', 'liver', 'muscle', 'cell', 'pencils', 'celery', 'trunk', 'beetle', 'crab', 'spider', 'mushroom']
    surf = skia.Surface(1920, 1080); c = surf.getCanvas(); K.calm_bg(c, 0)
    for i, n in enumerate(names):
        x = 220 + (i % 5) * 370; y = 200 + (i // 5) * 340
        kw = dict(granules=1.0) if n in ('liver', 'muscle') else dict(ph=0.1) if n in ('beetle', 'crab', 'spider') else {}
        draw(c, n, x, y, 1.0, **kw)
    surf.makeImageSnapshot().save('/tmp/b03/boards_b/objects.png', skia.kPNG)
