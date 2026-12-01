"""The practice moments of yt-ap-03-body-planes, in the owner approved "your turn" format (2026-11-24):
1 a full "Your turn" card while the narrator says it, 2 the problem in one panel with numbered tasks and nothing else,
3 a large countdown beside the tasks ("Pause the video and try it"; drawn by render.py over the question board),
4 the answer under the same numbers, each step written on as it is said.
Three problems: plane or section (an apple and a knife), name the plane (a head and a chest), what are you looking
at (a microscope view of kidney tubules)."""
import math
from contextlib import contextmanager
import numpy as np
import skia
import kit as K
from kit import P, SP, sm, W, H, text, AMBER, GREEN, CREAM, INK2, NAVY
from base import Bt, cue, ua, board, ww, cues, tx, hw, panel, pulse

NP = 3
TOPIC = {1: 'plane or section', 2: 'name the plane', 3: 'what are you looking at?'}
TX, TY = 1610, 792          # the countdown's place on every question board
NX = 180                    # the numbers' column, the same on the question and the answer
SAG, FRO = (63, 194, 169), (240, 120, 100)      # plane colours, fixed in the whole video
GLASS = (150, 204, 255)
SHADOW = (4, 6, 20)


def wx(k, w, nth=0, after=None):
    """time of the nth spoken word in beat k that IS w (exact, case blind), unlike base.ww which matches word starts"""
    n = 0
    for word, a, b in Bt[k]['words']:
        if after is not None and a < after: continue
        if word.lower().strip('.,?!:;"\'') == w.lower():
            if n == nth: return a
            n += 1
    print('WORD MISSING', k, w, nth); return after if after is not None else Bt[k]['t0']


def hwid(s, size):
    return K.font('hand', size).measureText(s)


@contextmanager
def lay(c, a=1.0, x=0.0, y=0.0, s=1.0):
    """draw a picture at (x, y), scaled, faded as one piece"""
    c.save()
    if a < 0.99: c.saveLayerAlpha(None, int(255 * max(0.0, a)))
    c.translate(x, y); c.scale(s, s)
    yield
    if a < 0.99: c.restore()
    c.restore()


def rr(x0, y0, x1, y1, r):
    return skia.RRect.MakeRectXY(skia.Rect(x0, y0, x1, y1), r, r)


def poly(pts):
    p = skia.Path(); p.addPoly([skia.Point(*q) for q in pts], True); return p


def soft(col, a, r):
    return P(col, a, MaskFilter=K.blur(r))


def part(path, u):
    """the first u of a path"""
    meas = skia.PathMeasure(path, False); seg = skia.Path(); meas.getSegment(0, meas.getLength() * sm(u), seg, True); return seg


# ------------------------------------------------------------------ the four step frame
def head(c, t, t0, n, answer=False):
    a = ua(t, t0, 0.3)
    if a <= 0.01: return
    s = 'ANSWER' if answer else 'YOUR TURN'; w = K.width(s, 44, 'xb') + 80
    c.drawRRect(rr(90, 60, 90 + w, 136, 38), P(GREEN if answer else AMBER, 255 * a)); text(c, s, 90 + w / 2, 114, 44, NAVY, a, 'xb', 'center')
    text(c, f'practice {n} of {NP}', 90 + w + 30, 116, 50, INK2, a, 'semi')


def yt_card(c, t, t0, t1, n):
    """the full card, on screen while he says 'your turn'"""
    a = ua(t, t0 - 0.1, 0.3) * (1 - ua(t, t1 - 0.3, 0.3))
    if a <= 0.01: return False
    u = ua(t, t0, 0.5)
    c.saveLayerAlpha(None, int(255 * a))
    c.drawCircle(960, 400, 120 * (0.85 + 0.15 * u), P(AMBER))
    c.drawRRect(rr(915, 345, 945, 455, 8), P(NAVY)); c.drawRRect(rr(975, 345, 1005, 455, 8), P(NAVY))
    text(c, 'Your turn', 960, 660, 130, CREAM, 1.0, 'xb', 'center')
    c.drawRect(skia.Rect(960 - 60 * u, 700, 960 + 60 * u, 708), P(AMBER))
    text(c, f'practice {n} of {NP}: {TOPIC[n]}', 960, 790, 48, INK2, ua(t, t0 + 0.3, 0.4), 'semi', 'center')
    c.restore()
    return t < t1 - 0.3


def num(c, n, x, y, a, s=1.0):
    if a > 0.01: c.drawCircle(x, y - 20 * s, 42 * s, P(AMBER, 255 * a)); text(c, str(n), x, y, 52 * s, NAVY, a, 'xb', 'center')


def tasks(c, t, items, y0=720, dy=130, size=58, bump=None):
    for i, (s, tt) in enumerate(items):
        a = ua(t, tt, 0.35); num(c, i + 1, NX, y0 + i * dy, a, 1 + 0.14 * (pulse(t, bump + i * 0.25, 0.5) if bump else 0)); tx(c, s, NX + 80, y0 + i * dy, size, CREAM, t, tt, 'xb')


_PW = K.width('Pause the video and try it', 46, 'xb')


def countdown(c, left, total, a=1.0):
    """render.py draws this over the question board during the pause"""
    if a <= 0.01: return
    c.drawCircle(TX, TY, 165, P((14, 18, 44), 255 * a)); c.drawCircle(TX, TY, 140, SP((70, 76, 120), 22, 255 * a))
    c.drawArc(skia.Rect(TX - 140, TY - 140, TX + 140, TY + 140), -90, 360 * max(0.0, left) / total, False, SP(AMBER, 22, 255 * a))
    text(c, str(max(1, math.ceil(left))), TX, TY + 52, 150, CREAM, a, 'xb', 'center')
    text(c, 'Pause the video and try it', min(TX, W - 92 - _PW / 2), TY + 216, 46, AMBER, a, 'xb', 'center')


def loop(c, cx, cy, rx, ry, u, a=1.0, col=AMBER, w=6):
    if u <= 0.01 or a <= 0.01: return
    c.drawArc(skia.Rect(cx - rx, cy - ry, cx + rx, cy + ry), -100, 360 * sm(u), False, SP(col, w, 255 * a))


def pillx(c, s, t, t0, y, x, size=48, col=FRO):
    """a rimmed pill whose left edge is x"""
    w = K.width(s, size, 'xb') + 68
    K.pill(c, s, x + w / 2, y, col, size, ua(t, t0, 0.4), kind='xb', pad=34)


def card(c, x0, y0, x1, y1, a=1.0):
    if a > 0.01: c.drawRRect(rr(x0, y0, x1, y1, 20), P((30, 38, 84), 255 * a))


def glass(c, pts, col, a=1.0, fill=70, dashed=False):
    """a flat glass sheet: a pale fill, a bright rim, one streak of light"""
    if a <= 0.01: return
    p = poly(pts)
    c.drawPath(p, P(col, fill * a))
    c.save(); c.clipPath(p, True)
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = pts
    for f, wd in ((0.22, 0.07), (0.33, 0.025)):
        c.drawPath(poly([(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f), (x0 + (x1 - x0) * (f + wd), y0 + (y1 - y0) * (f + wd)),
                         (x3 + (x2 - x3) * (f + wd - 0.1), y3 + (y2 - y3) * (f + wd - 0.1)), (x3 + (x2 - x3) * (f - 0.1), y3 + (y2 - y3) * (f - 0.1))]), P((255, 255, 255), 34 * a))
    c.restore()
    rim = SP(col, 5, 235 * a)
    if dashed: rim.setPathEffect(skia.DashPathEffect.Make([22, 16], 0))
    c.drawPath(p, rim)


# ------------------------------------------------------------------ the apple and the knife
# The cut plane is vertical and runs away from the viewer to the right, so things drawn IN the plane (the cut face,
# the knife, the glass sheet) are squeezed sideways and rise a little toward the far side.
PLANE = skia.Matrix.MakeAll(0.48, 0, 0, -0.22, 1, 0, 0, 0, 1)
RED, RED2, FLESH, CORE, SEED, STEM, LEAF, LEAF2 = (222, 62, 58), (184, 40, 50), (251, 240, 204), (240, 220, 160), (96, 54, 30), (120, 82, 50), (112, 190, 96), (72, 150, 78)


def _apple_path():
    p = skia.Path(); p.moveTo(0, -78)
    p.cubicTo(-30, -112, -118, -104, -120, -20); p.cubicTo(-122, 50, -70, 118, -28, 112); p.cubicTo(-14, 110, -8, 104, 0, 104)
    p.cubicTo(8, 104, 14, 110, 28, 112); p.cubicTo(70, 118, 122, 50, 120, -20); p.cubicTo(118, -104, 30, -112, 0, -78); p.close(); return p


AP = _apple_path()
_M = skia.Path(); AP.transform(PLANE, _M)                                    # the cut line on the apple (the face outline, in the plane)
_R = skia.Path(); _R.addRect(skia.Rect(0, -200, 200, 200))
_L = skia.Path(); _L.addRect(skia.Rect(-200, -200, 0, 200))
FRONT = skia.Op(skia.Op(_R, _M, skia.PathOp.kUnion_PathOp), AP, skia.PathOp.kIntersect_PathOp)       # the half nearer the viewer
BACK = skia.Op(skia.Op(_L, _M, skia.PathOp.kUnion_PathOp), AP, skia.PathOp.kIntersect_PathOp)


def _skin(c, clip):
    c.save(); c.clipPath(clip, True)
    c.drawPath(AP, P(RED2))
    c.save(); c.translate(-13, -11); c.scale(0.95, 0.95); c.drawPath(AP, P(RED)); c.restore()
    c.save(); c.translate(-64, -42); c.rotate(-32); c.drawOval(skia.Rect(-13, -34, 13, 34), P((255, 255, 255), 78)); c.restore()
    c.restore()


def _stem(c):
    p = skia.Path(); p.moveTo(0, -72); p.quadTo(2, -104, 16, -128); c.drawPath(p, SP(STEM, 10))
    lf = skia.Path(); lf.moveTo(8, -104); lf.cubicTo(24, -150, 70, -152, 92, -138); lf.cubicTo(78, -104, 34, -92, 8, -104); lf.close()
    c.drawPath(lf, P(LEAF))
    c.save(); c.clipPath(lf, True); c.drawPath(poly([(8, -104), (92, -138), (92, -90), (8, -90)]), P(LEAF2)); c.restore()


def _face(c, lit=0.0, seeds=1.0, m=None):
    """the cut face, drawn in the plane (m = another matrix, for the half that has turned away)"""
    c.save(); c.concat(m or PLANE)
    c.drawPath(AP, P(RED2))
    c.save(); c.scale(0.92, 0.92); c.translate(0, 1); c.drawPath(AP, P(FLESH)); c.restore()
    co = skia.Path(); co.moveTo(0, -44); co.cubicTo(-52, -26, -52, 44, 0, 64); co.cubicTo(52, 44, 52, -26, 0, -44); co.close()
    c.drawPath(co, P(CORE))
    c.drawLine(0, -70, 0, -44, SP(STEM, 7)); c.drawLine(0, 64, 0, 92, SP((226, 204, 150), 5)); c.drawCircle(0, 97, 6, P(STEM))
    for sx in (-1, 1):
        c.save(); c.translate(19 * sx, 10); c.rotate(-16 * sx); c.scale(seeds, seeds)
        sd = skia.Path(); sd.moveTo(0, -24); sd.cubicTo(15, -6, 13, 20, 0, 22); sd.cubicTo(-13, 20, -15, -6, 0, -24); sd.close()
        c.drawPath(sd, P(SEED)); c.drawOval(skia.Rect(-6, -8, -1, 8), P((150, 96, 60))); c.restore()
    if lit > 0.01:
        c.drawPath(AP, SP(AMBER, 18, 150 * lit)); c.drawPath(AP, SP((255, 226, 150), 7, 255 * lit))
    c.restore()


def _near_half(c, u):
    """the half nearer the viewer. As it slides away (u 0..1) it turns, so its own cut face comes into view as a
    narrow edge on its left: it reads as a half, not as a second apple."""
    if u < 0.55:
        k = 0.48 * (1 - u / 0.55); m = skia.Matrix.MakeAll(max(k, 0.01), 0, 0, -0.22 * k / 0.48, 1, 0, 0, 0, 1); face = False
    else:
        k = 0.24 * (u - 0.55) / 0.45; m = skia.Matrix.MakeAll(max(k, 0.01), 0, 0, 0.1 * k / 0.24, 1, 0, 0, 0, 1); face = True
    mp = skia.Path(); AP.transform(m, mp)
    shape = skia.Op(skia.Op(_R, mp, skia.PathOp.kUnion_PathOp), AP, skia.PathOp.kIntersect_PathOp)
    _skin(c, shape)
    if face:
        c.save(); c.clipPath(mp, True); _face(c, 0.0, 1.0, m); c.restore()


def knife(c, y, a=1.0, dx=-100):
    """a kitchen knife in the plane, edge down, the handle nearer the viewer; y = the height of its cutting edge"""
    if a <= 0.01: return
    c.save(); c.concat(PLANE); c.translate(dx, y)
    if a < 0.99: c.saveLayerAlpha(None, int(255 * a))
    bl = skia.Path(); bl.moveTo(-170, -58); bl.lineTo(120, -58); bl.quadTo(196, -50, 232, -4); bl.quadTo(120, 3, -170, 2); bl.close()
    c.drawPath(bl, P((226, 232, 242)))
    c.save(); c.clipPath(bl, True); c.drawRect(skia.Rect(-170, -17, 240, 6), P((184, 196, 216))); c.drawRect(skia.Rect(-170, -58, 240, -52), P((255, 255, 255), 150)); c.restore()
    c.drawRect(skia.Rect(-184, -62, -166, 4), P((150, 160, 184)))
    c.drawRRect(rr(-330, -62, -180, -18, 14), P((62, 50, 76)))
    c.drawRect(skia.Rect(-322, -62, -188, -52), P((255, 255, 255), 30))
    for hx in (-292, -252, -212): c.drawCircle(hx, -40, 6, P((196, 200, 216)))
    if a < 0.99: c.restore()
    c.restore()


def apple(c, x, y, s, a=1.0, cut=None, opened=0.0, lit=0.0, seeds=1.0, mid=None, slide=165):
    """the apple; cut = height the knife's edge has reached (None = not cut), opened 0..1 slides the near half away
    and shows the cut face; mid(c) draws things that sit in the plane (the knife, the sheet) at the right depth"""
    if a <= 0.01: return
    with lay(c, a, x, y, s):
        c.drawOval(skia.Rect(-118, 96, 132 + slide * opened, 128), soft(SHADOW, 150, 12))
        _stem(c)
        if opened > 0.01:
            _skin(c, BACK); _face(c, lit, seeds)
            if mid: mid(c)
            c.save(); c.translate(slide * sm(opened), 12 * sm(opened)); _near_half(c, sm(opened)); c.restore()
        else:
            _skin(c, AP)
            if mid: mid(c)
            _skin(c, FRONT)
            if cut is not None:
                c.save(); c.clipRect(skia.Rect(-200, -200, 3, cut)); c.drawPath(_M, SP((104, 16, 28), 4)); c.restore()


def psheet(c, a=1.0, y1=150, fill=70, dashed=False, col=GLASS):
    """the plane as a glass sheet, revealed from the top down to height y1 (plane coordinates)"""
    if a <= 0.01 or y1 <= -164: return
    c.save(); c.concat(PLANE); glass(c, [(-310, -165), (250, -165), (250, min(150, y1)), (-310, min(150, y1))], col, a, fill, dashed); c.restore()


# ------------------------------------------------------------------ practice 1: plane or section
def p1q(c, t):
    k = 'p1q'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    if yt_card(c, t, t0, c1, 1): return
    head(c, t, c1 - 0.2, 1)
    panel(c, 90, 190, 1830, 600, ua(t, c1 - 0.2, 0.4))
    tcut = ww(k, 'cut', 0, c1) - 0.1
    tx(c, 'You take an apple', 150, 340, 64, CREAM, t, c1, 'semi')
    tx(c, 'and cut it straight down', 150, 430, 64, CREAM, t, tcut, 'semi')
    tx(c, 'through the stem.', 150, 520, 64, CREAM, t, ww(k, 'through') - 0.1, 'semi')
    tdn, tst = ww(k, 'straight') - 0.1, ww(k, 'stem')
    tup = c2 - 0.5
    tface = ww(k, 'cut', 0, c2) - 0.3
    ky = -122 + 217 * ua(t, tdn, tst + 0.45 - tdn) - 217 * ua(t, tup, 0.9)          # the knife's edge: down through the apple, then out again
    cutline = -122 + 240 * ua(t, tdn, tst + 0.45 - tdn)
    ka = ua(t, tcut, 0.35) * (1 - ua(t, tface - 0.5, 0.4))
    op = ua(t, tface, 1.0)
    sd = 1 + 0.25 * pulse(t, ww(k, 'seeds') - 0.1, 0.6)
    apple(c, 1380, 420, 0.92, ua(t, c1 - 0.1, 0.4), cut=cutline, opened=op, seeds=sd, mid=lambda cc: knife(cc, ky, ka))
    td = ww(k, 'direction') - 0.2
    K.arrow(c, (1120, 290), (1120, 540), CREAM, 8, ua(t, td, 0.9), (1 - ua(t, tface - 0.4, 0.4)))
    tasks(c, t, (('the flat direction the knife traveled?', c2), ('the cut face with the seeds?', ww(k, 'And', 0, c2) - 0.2)))


def p1a(c, t):
    k = 'p1a'; t0, c1, c2 = cues(k, 2)
    board(c, t); head(c, t, t0, 1, True)
    y1, y2 = 380, 640
    tpl, tse = ww(k, 'plane') - 0.15, ww(k, 'section') - 0.15
    tim, tnv = ww(k, 'imaginary') - 0.1, ww(k, 'never') - 0.2
    tal = ww(k, 'always') - 0.2
    # the picture: the opened apple; the knife travels down once more and leaves the plane behind it as a sheet of glass
    sweep = ua(t, t0 + 0.3, tpl - t0 - 0.2)
    ky = -165 + 320 * sweep
    ghost = ua(t, tim, 0.6)
    lit = ua(t, ww(k, 'cut') - 0.2, 0.5) * (0.75 + 0.25 * math.sin(t * 3)) if t < tal else 0.75 + 0.25 * math.sin(t * 3) + 0.4 * pulse(t, tal, 0.8)

    def mid(cc):
        psheet(cc, 1.0, ky, 70 - 44 * ghost, ghost > 0.5)
        knife(cc, ky, ua(t, t0 + 0.1, 0.3) * (1 - ua(t, tpl + 0.1, 0.5)))
    apple(c, 1290, 480, 1.42, ua(t, t0, 0.35), opened=1.0, lit=min(1.0, lit), mid=mid, slide=200)
    # 1 the plane
    num(c, 1, NX, y1, ua(t, t0 + 0.1, 0.3))
    hw(c, 'the plane', NX + 90, y1 + 14, 120, GLASS, t, tpl, 0.8)
    K.arrow(c, (810, y1 - 40), (1060, y1 - 110), GLASS, 8, ua(t, tpl + 0.5, 0.5), bend=-0.15)
    # 2 the section
    num(c, 2, NX, y2, ua(t, c1 - 0.1, 0.3))
    hw(c, 'the section', NX + 90, y2 + 14, 120, AMBER, t, tse, 0.8)
    K.arrow(c, (900, y2 - 40), (1160, y2 - 110), AMBER, 8, ua(t, tse + 0.5, 0.5), bend=0.15)
    # the common mistake: the two words used as one
    tw = ww(k, 'two', 0, c2) - 0.2
    loop(c, NX + 90 + 255, y1 - 28, 300, 86, ua(t, tw, 0.6), 1 - ua(t, tim - 0.3, 0.4), CREAM, 5)
    loop(c, NX + 90 + 303, y2 - 28, 350, 86, ua(t, tw + 0.3, 0.6), 1 - ua(t, tim - 0.3, 0.4), CREAM, 5)
    s1 = 'what you see is '; x0 = 960 - hwid(s1 + 'always a section', 76) / 2
    hw(c, s1, x0, 930, 76, CREAM, t, ww(k, 'What') - 0.1, 1.2)
    hw(c, 'always a section', x0 + hwid(s1, 76), 930, 76, AMBER, t, tal, 1.0)


# ------------------------------------------------------------------ the head (front view, and the section through one eye)
SKIN, SKIN2, HAIR, HAIR2, SHIRT = (232, 184, 150), (206, 152, 122), (74, 52, 46), (100, 72, 60), (98, 118, 190)
BONE, BRAIN, BRAIN2, CBL, MUSC, AIR = (246, 238, 214), (248, 188, 146), (226, 152, 112), (240, 132, 88), (208, 108, 110), (46, 42, 82)   # as in boards_b
SKINB, FATB = (243, 203, 176), (250, 222, 170)


def _facepath():
    p = skia.Path(); p.moveTo(-112, -40); p.cubicTo(-112, -190, 112, -190, 112, -40); p.cubicTo(112, 70, 66, 152, 0, 154); p.cubicTo(-66, 152, -112, 70, -112, -40); p.close(); return p


FACE = _facepath()


def headfront(c, x, y, s, a=1.0, eyes=0.0):
    """a head seen from the front; (x, y) = the middle of the face. The person's right eye is at local x = -52."""
    if a <= 0.01: return
    with lay(c, a, x, y, s):
        c.drawOval(skia.Rect(-150, 196, 150, 232), soft(SHADOW, 120, 10))
        sh = skia.Path(); sh.moveTo(-190, 260); sh.cubicTo(-186, 196, -110, 196, -56, 186); sh.lineTo(56, 186); sh.cubicTo(110, 196, 186, 196, 190, 260); sh.close()
        c.drawPath(sh, P(SHIRT))
        c.drawPath(poly([(-52, 96), (52, 96), (58, 192), (0, 214), (-58, 192)]), P(SKIN2))
        for sx in (-1, 1):
            c.drawOval(skia.Rect(sx * 120 - 20, -34, sx * 120 + 20, 36), P(SKIN2))
        c.drawPath(FACE, P(SKIN))
        c.save(); c.clipPath(FACE, True)
        hr = skia.Path(); hr.moveTo(-130, -6); hr.lineTo(-130, -200); hr.lineTo(130, -200); hr.lineTo(130, -6); hr.lineTo(104, -30)
        hr.cubicTo(96, -84, 60, -98, 10, -92); hr.cubicTo(-40, -86, -86, -92, -104, -30); hr.close()
        c.drawPath(hr, P(HAIR))
        c.drawPath(poly([(-130, -200), (130, -200), (130, -150), (-130, -120)]), P(HAIR2))
        c.restore()
        for sx in (-1, 1):
            ex = 52 * sx
            b = skia.Path(); b.moveTo(ex - 30, -50); b.quadTo(ex, -62, ex + 30, -50); c.drawPath(b, SP(HAIR, 9))
            c.drawOval(skia.Rect(ex - 25, -31, ex + 25, -5), P((250, 248, 244)))
            c.drawCircle(ex, -18, 11.5, P((96, 66, 48))); c.drawCircle(ex, -18, 5, P((30, 22, 24))); c.drawCircle(ex + 4, -22, 2.6, P((255, 255, 255)))
            ld = skia.Path(); ld.moveTo(ex - 27, -20); ld.quadTo(ex, -40, ex + 27, -20); c.drawPath(ld, SP(HAIR, 5))
            if eyes > 0.01: c.drawOval(skia.Rect(ex - 38, -44, ex + 38, 8), SP(AMBER, 6, 255 * eyes))
        ns = skia.Path(); ns.moveTo(-9, -8); ns.quadTo(-17, 30, -20, 44); ns.quadTo(0, 60, 20, 44); c.drawPath(ns, SP(SKIN2, 7))
        m = skia.Path(); m.moveTo(-34, 94); m.quadTo(0, 106, 34, 94); c.drawPath(m, SP((168, 92, 92), 7))
        c.drawLine(-14, 118, 14, 118, SP(SKIN2, 6))


def _sidepath():
    """the outline of the head where a cut through one eye meets it (seen from the side, face to the left): there is
    no nose and there are no lips in this cut, because both sit nearer the midline"""
    p = skia.Path(); p.moveTo(6, -172)
    p.cubicTo(-70, -172, -112, -120, -116, -62); p.cubicTo(-120, -48, -116, -36, -112, -24); p.cubicTo(-112, -6, -112, 14, -108, 30)
    p.cubicTo(-104, 60, -102, 92, -92, 116); p.cubicTo(-84, 136, -58, 146, -22, 142); p.lineTo(-24, 232); p.lineTo(84, 232)
    p.cubicTo(84, 170, 92, 130, 112, 96); p.cubicTo(150, 40, 150, -60, 110, -120); p.cubicTo(84, -156, 50, -172, 6, -172); p.close(); return p


SIDE = _sidepath()


def headside(c, x, y, s, a=1.0, lit=0.0, ghost=1.0):
    """the section through one eye, seen from the side (face to the left); (x, y) = the middle of the head"""
    if a <= 0.01: return
    with lay(c, a, x, y, s):
        c.drawOval(skia.Rect(-110, 214, 130, 246), soft(SHADOW, 120, 10))
        if ghost > 0.01:                                                    # the rest of the face beyond the cut, faint: the nose, the lips and the chin
            g = skia.Path(); g.moveTo(-116, -56); g.cubicTo(-124, -30, -150, 14, -156, 30); g.cubicTo(-158, 42, -140, 44, -130, 46)
            g.cubicTo(-140, 62, -140, 84, -130, 92); g.cubicTo(-134, 120, -124, 148, -92, 152); g.lineTo(-60, 120); g.lineTo(-90, -40); g.close()
            c.drawPath(g, P(SKINB, 120 * ghost))
        c.drawPath(SIDE, P(SKINB))
        c.save(); c.clipPath(SIDE, True)
        c.drawRect(skia.Rect(-112, 36, 150, 240), P(MUSC))                                   # the soft tissue of the cheek and the neck
        c.drawRect(skia.Rect(84, 150, 150, 240), P(SKINB)); c.drawRect(skia.Rect(-40, 150, -14, 240), P(SKINB))
        c.restore()
        c.drawPath(SIDE, SP(SKINB, 13))
        vault = skia.Path(); vault.moveTo(8, -158); vault.cubicTo(-58, -158, -98, -116, -102, -62); vault.cubicTo(-104, -36, -60, -30, -30, -10)
        vault.cubicTo(-4, 8, 16, 30, 40, 60); vault.cubicTo(70, 84, 104, 70, 118, 30); vault.cubicTo(136, -30, 128, -80, 100, -114); vault.cubicTo(78, -142, 48, -158, 8, -158); vault.close()
        c.drawPath(vault, P(BONE))
        c.drawPath(poly([(-104, 40), (-70, 34), (-40, 44), (-34, 66), (-100, 70)]), P(BONE))                 # the upper jaw under the eye socket
        c.drawPath(poly([(-98, 96), (-30, 96), (-4, 60), (22, 28), (40, 40), (20, 84), (-4, 122), (-60, 132), (-90, 122)]), P(BONE))   # the lower jaw
        c.drawRRect(rr(-88, 44, -52, 64, 9), P(AIR))                                                           # the air space in the upper jaw
        for i in range(4):
            c.drawRRect(rr(-98 + i * 17, 68, -84 + i * 17, 82, 4), P((252, 250, 244))); c.drawRRect(rr(-96 + i * 17, 84, -82 + i * 17, 97, 4), P((252, 250, 244)))
        orb = poly([(-106, -52), (-52, -40), (-26, -18), (-56, 6), (-106, 14)])
        c.drawPath(orb, skia.Paint(AntiAlias=True, Color=K.C(FATB), PathEffect=skia.CornerPathEffect.Make(10)))   # the fat of the eye socket
        c.drawLine(-70, -18, -34, -18, SP((236, 190, 110), 9))                                                 # the nerve of the eye
        c.drawCircle(-84, -19, 25, P((250, 248, 244)))
        c.drawOval(skia.Rect(-106, -28, -94, -10), P((150, 190, 226)))
        c.save(); c.clipRect(skia.Rect(-116, -50, -104, 12)); c.drawCircle(-84, -19, 30, P(SKINB)); c.restore()   # the eyelids
        br = skia.Path(); br.moveTo(8, -144); br.cubicTo(-48, -144, -84, -108, -88, -64); br.cubicTo(-88, -44, -52, -40, -24, -22)
        br.cubicTo(-10, -4, 10, 14, 34, 22); br.cubicTo(60, 28, 90, 16, 106, -6); br.cubicTo(120, -40, 112, -78, 90, -106); br.cubicTo(70, -130, 44, -144, 8, -144); br.close()
        c.drawPath(br, P(BRAIN))
        c.save(); c.clipPath(br, True)
        for pts in (((-70, -84), (-40, -110), (-10, -90)), ((-20, -128), (4, -96), (36, -118)), ((50, -134), (62, -100), (92, -92)), ((-64, -52), (-10, -62), (40, -40)),
                    ((40, -40), (70, -50), (104, -34)), ((-6, -20), (30, -8), (64, -14)), ((-30, -76), (10, -70), (40, -84))):
            q = skia.Path(); q.moveTo(*pts[0]); q.quadTo(*pts[1], *pts[2]); c.drawPath(q, SP(BRAIN2, 6))
        c.restore()
        cb = skia.Path(); cb.addOval(skia.Rect(34, 20, 112, 70))
        c.drawPath(cb, P(CBL))
        c.save(); c.clipPath(cb, True)
        for i in range(5): c.drawArc(skia.Rect(20 - i * 4, 16 + i * 9, 130, 110 + i * 9), 200, 140, False, SP(BONE, 4))
        c.restore()
        c.drawPath(SIDE, SP((255, 255, 255), 3, 46))
        if lit > 0.01: c.drawPath(SIDE, SP(AMBER, 9, 255 * lit))


def cutline(c, x, y0, y1, col, u=1.0, a=1.0, w=9):
    """a straight cut seen edge on, drawn from the top down"""
    if u <= 0.01 or a <= 0.01: return
    yy = y0 + (y1 - y0) * sm(u)
    c.drawLine(x, y0, x, yy, SP(col, w + 12, 60 * a)); c.drawLine(x, y0, x, yy, SP(col, w, 255 * a))


# ------------------------------------------------------------------ the chest (three quarter view), cut into a front part and a back part
CF = skia.Matrix.MakeAll(0.52, 0, 0, -0.12, 1, 0, 0, 0, 1)        # things in the frontal plane: squeezed sideways, rising toward the far side
CD = (0.9, 0.13)                                                   # one step toward the viewer on the screen
CT = 62                                                            # the thickness of each part
LUNG, HEART = (246, 176, 188), (214, 72, 84)


def _torso():
    p = skia.Path(); p.moveTo(-24, -166); p.lineTo(24, -166); p.cubicTo(26, -134, 60, -124, 96, -114); p.cubicTo(126, -106, 136, -66, 132, -30)
    p.cubicTo(130, -2, 96, -2, 90, -26); p.cubicTo(88, 40, 72, 90, 76, 166); p.lineTo(-76, 166); p.cubicTo(-72, 90, -88, 40, -90, -26)
    p.cubicTo(-96, -2, -130, -2, -132, -30); p.cubicTo(-136, -66, -126, -106, -96, -114); p.cubicTo(-60, -124, -26, -134, -24, -166); p.close(); return p


TORSO = _torso()


def _slab(c, d0, d1, face):
    """one part of the chest: its side from depth d0 to d1, then its near face"""
    n = max(2, int((d1 - d0) / 3))
    for i in range(n + 1):
        d = d0 + (d1 - d0) * i / n
        c.save(); c.translate(CD[0] * d, CD[1] * d); c.concat(CF); c.drawPath(TORSO, P(SKIN2)); c.restore()
    c.save(); c.translate(CD[0] * d1, CD[1] * d1); c.concat(CF); face(c); c.restore()


def _chest_front(c):
    c.drawPath(TORSO, P(SKIN))
    c.save(); c.clipPath(TORSO, True)
    c.drawRect(skia.Rect(-140, 128, 140, 180), P(SHIRT))
    for sx in (-1, 1):
        q = skia.Path(); q.moveTo(sx * 14, -112); q.quadTo(sx * 50, -118, sx * 88, -104); c.drawPath(q, SP(SKIN2, 7))            # collarbone
        q = skia.Path(); q.moveTo(sx * 8, -22); q.quadTo(sx * 44, -4, sx * 80, -30); c.drawPath(q, SP(SKIN2, 7))                # the chest muscle
    c.drawLine(0, -86, 0, -30, SP(SKIN2, 5)); c.drawOval(skia.Rect(-5, 84, 5, 98), P(SKIN2))
    c.restore()


def _chest_cut(c):
    c.drawPath(TORSO, P(SKIN))
    c.save(); c.clipPath(TORSO, True)
    c.save(); c.scale(0.9, 0.955); c.drawPath(TORSO, P(MUSC)); c.restore()
    for sx in (-1, 1): c.drawRRect(rr(sx * 44 - 30, -92, sx * 44 + 30, 52, 28), P(LUNG))
    c.drawOval(skia.Rect(-20, -40, 34, 30), P(HEART))
    c.drawRect(skia.Rect(-140, 128, 140, 180), P(SHIRT))
    c.restore()


def chest(c, x, y, s, a=1.0, split=0.0, col=CREAM, sheet=1.0):
    """a chest in three quarter view (its front faces the right), cut by a vertical sheet into a front part and a
    back part that move apart; (x, y) = its middle"""
    if a <= 0.01: return
    g = 62 * sm(split)
    with lay(c, a, x, y, s):
        c.drawOval(skia.Rect(-150 - g, 150, 150 + g, 196), soft(SHADOW, 120, 12))
        _slab(c, -CT - g, -g, _chest_cut if split > 0.01 else _chest_front)
        if sheet > 0.01:
            c.save(); c.concat(CF); glass(c, [(-190, -216), (190, -216), (190, 206), (-190, 206)], col, sheet, 96); c.restore()
        _slab(c, g, g + CT, _chest_front)


# ------------------------------------------------------------------ practice 2: name the plane
def p2q(c, t):
    k = 'p2q'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    if yt_card(c, t, t0, c1, 2): return
    head(c, t, c1 - 0.2, 2)
    pa = ua(t, c1 - 0.2, 0.4)
    panel(c, 90, 190, 1830, 600, pa)
    card(c, 116, 214, 1010, 576, pa); card(c, 1034, 214, 1804, 576, ua(t, c2 - 0.2, 0.4))
    tth, tside = ww(k, 'through') - 0.1, ww(k, 'shows') - 0.2
    num(c, 1, 176, 286, pa, 0.72)
    c.save(); c.clipRRect(rr(116, 214, 1010, 576, 20), True)
    headfront(c, 350, 372, 0.84, ua(t, c1, 0.4))
    cutline(c, 350 - 52 * 0.84, 232, 560, CREAM, ua(t, tth, 0.9))
    K.arrow(c, (520, 380), (650, 380), CREAM, 8, ua(t, tside, 0.4))
    headside(c, 810, 372, 0.84, ua(t, tside + 0.15, 0.5))
    c.restore()
    tsep = ww(k, 'separates') - 0.1
    num(c, 2, 1094, 286, ua(t, c2 - 0.2, 0.4), 0.72)
    c.save(); c.clipRRect(rr(1034, 214, 1804, 576, 20), True)
    chest(c, 1410, 400, 0.68, ua(t, c2, 0.4), ua(t, tsep, 1.0), CREAM, ua(t, tsep - 0.3, 0.5))
    c.restore()
    tx(c, 'front', 1580, 420, 50, CREAM, t, ww(k, 'front') - 0.1, 'semi')
    tx(c, 'back', 1246, 420, 50, CREAM, t, ww(k, 'back') - 0.1, 'semi', 'right')
    tasks(c, t, (('through the right eye only, side view', tth), ('front of the chest from the back', ww(k, 'front') - 0.2)), bump=ww(k, 'name') - 0.1)


def p2a(c, t):
    k = 'p2a'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, t, t0, 2, True)
    y1, y2 = 370, 712
    hx, hy, hs = 360, y1 - 30, 0.58
    # 1 parasagittal: the cut through one eye and the side view it gives
    num(c, 1, NX, y1, ua(t, t0 + 0.1, 0.3))
    a1 = ua(t, t0, 0.4)
    tmid = ww(k, 'midline') - 0.2
    c.save(); c.clipRect(skia.Rect(0, 0, W, y1 + 128))
    headfront(c, hx, hy, hs, a1)
    headside(c, 630, hy, hs, a1, lit=pulse(t, ww(k, 'side') - 0.3, 1.6))
    c.restore()
    if tmid - 0.1 < t:                                                           # the midline, dashed: this cut is not on it
        dp = SP(CREAM, 6, 240 * ua(t, tmid, 0.4)); dp.setPathEffect(skia.DashPathEffect.Make([16, 13], 0)); c.drawLine(hx, hy - 128, hx, hy + 150, dp)
    ex = hx - 52 * hs
    cutline(c, ex, hy - 134, hy + 156, SAG, ua(t, t0 + 0.2, 0.6), a1)
    te = ww(k, 'eye') - 0.3
    loop(c, ex, hy - 18 * hs, 36, 28, ua(t, te, 0.5), 1 - ua(t, c2 - 0.5, 0.4), AMBER, 6)
    K.arrow(c, (462, hy), (526, hy), CREAM, 8, a1)
    tp = ww(k, 'parasagittal') - 0.15
    px = 770; HS = 100
    hw(c, 'parasagittal', px, y1 + 6, HS, SAG, t, tp, 1.0)
    wp, ws = hwid('para', HS), hwid('parasagittal', HS)
    tsg = ww(k, 'sagittal', 0, c1) - 0.1
    ts2 = ww(k, 'sagittal', 0, c3) - 0.1
    u = ua(t, tsg, 0.4)
    if u > 0.01: c.drawLine(px + wp + 6, y1 + 38, px + wp + 6 + (ws - wp - 6) * u, y1 + 38, SP(SAG, 8 + 5 * pulse(t, ts2, 0.9), 255))
    tpr = ww(k, 'precise') - 0.2
    loop(c, px + wp / 2, y1 - 22, wp / 2 + 22, 66, ua(t, tpr, 0.6), 1.0, AMBER, 6)
    # 2 frontal (coronal): front from back
    num(c, 2, NX, y2, ua(t, c2 - 0.1, 0.3))
    tsep = ww(k, 'separates') - 0.2
    chest(c, 480, y2 - 24, 0.62, ua(t, c2, 0.4), ua(t, tsep, 0.9), FRO, ua(t, ww(k, 'frontal') - 0.3, 0.5))
    tx(c, 'back', 352, y2 - 10, 48, CREAM, t, ww(k, 'back', 0, tsep) - 0.1, 'semi', 'right')
    tx(c, 'front', 610, y2 - 10, 48, CREAM, t, ww(k, 'front', 0, tsep) - 0.1, 'semi')
    hw(c, 'frontal', px, y2 + 6, HS, FRO, t, ww(k, 'frontal') - 0.15, 0.7)
    hw(c, '(coronal)', px + hwid('frontal ', HS), y2 + 6, HS, FRO, t, ww(k, 'coronal') - 0.15, 0.8)
    # the trap: stopping at "sagittal"; a midsagittal cut would split the nose and pass between the eyes
    pillx(c, "sagittal isn't precise enough", t, ww(k, 'that', 0, c3) - 0.2, 930, 138)
    tm = ww(k, 'midsagittal') - 0.2
    am = ua(t, tm, 0.4)
    if am > 0.01:
        mx, my, ms = 1622, 470, 0.86
        hw(c, 'midsagittal', mx, 262, 76, SAG, t, tm + 0.1, 0.9, 'center')
        c.save(); c.clipRect(skia.Rect(1300, 280, 1900, 640))
        headfront(c, mx, my, ms, am, eyes=ua(t, ww(k, 'between') - 0.1, 0.4))
        c.restore()
        cutline(c, mx, 296, 640, SAG, ua(t, ww(k, 'split') - 0.2, 0.7), am)


# ------------------------------------------------------------------ small tubes under the microscope
STROMA, WALL, WALL2, NUC, LUMEN = (247, 212, 224), (228, 124, 164), (240, 156, 188), (118, 62, 142), (253, 243, 246)


def tub_ring(c, x, y, r, seed=0):
    c.drawCircle(x, y, r, P(WALL)); c.drawCircle(x, y, r * 0.44, P(LUMEN))
    n = max(6, int(r / 4)); ph = seed * 0.7
    for i in range(n):
        an = ph + i * 2 * math.pi / n; c.drawCircle(x + math.cos(an) * r * 0.74, y + math.sin(an) * r * 0.74, r * 0.105 + 0.6, P(NUC))


def tub_oval(c, x, y, r, ang, k=1.8, seed=0):
    c.save(); c.translate(x, y); c.rotate(ang)
    a = r * k
    c.drawOval(skia.Rect(-a, -r, a, r), P(WALL)); c.drawOval(skia.Rect(-a + r * 0.56, -r * 0.44, a - r * 0.56, r * 0.44), P(LUMEN))
    n = max(8, int(a / 3.2))
    for i in range(n):
        an = seed + i * 2 * math.pi / n; c.drawCircle(math.cos(an) * (a - r * 0.27), math.sin(an) * r * 0.74, r * 0.105 + 0.6, P(NUC))
    c.restore()


def tub_long(c, x, y, r, ang, L, bend=0.0, seed=0, blind=False):
    """a tube cut along its length: two long parallel walls with the clear channel between them. blind = its left end
    is the round end of a bend (the walls join round it); otherwise both ends run on"""
    c.save(); c.translate(x, y); c.rotate(ang)
    p = skia.Path(); p.moveTo(-L / 2, 0); p.quadTo(0, bend * 2, L / 2, 0)
    q = skia.Path(); q.moveTo(-L / 2 - (0 if blind else 4), 0); q.quadTo(0, bend * 2, L / 2 + 4, 0)
    wp = SP(WALL, 2 * r); wp.setStrokeCap(skia.Paint.kButt_Cap); c.drawPath(p, wp)
    if blind: c.drawCircle(-L / 2, 0, r, P(WALL))
    lp = SP(LUMEN, r * 0.88); lp.setStrokeCap(skia.Paint.kButt_Cap); c.drawPath(q, lp)
    if blind: c.drawCircle(-L / 2, 0, r * 0.44, P(LUMEN))
    meas = skia.PathMeasure(p, False); n = max(4, int(L / (r * 0.62)))
    for i in range(n):
        pos, tan = meas.getPosTan(meas.getLength() * (i + 0.5) / n)
        for sg in (-1, 1): c.drawCircle(pos.x() - tan.y() * sg * r * 0.73, pos.y() + tan.x() * sg * r * 0.73, r * 0.105 + 0.6, P(NUC))
    if blind:
        for an in (120, 180, 240): c.drawCircle(-L / 2 + math.cos(math.radians(an)) * r * 0.73, math.sin(math.radians(an)) * r * 0.73, r * 0.105 + 0.6, P(NUC))
    c.restore()


# the field: (kind, x, y, ...) in a circle of radius 190 around (0, 0)
FIELD = (('L', -10, -124, 30, -14, 440, 8), ('L', 110, 138, 30, 20, 280, -7, True),
         ('R', 45, -45, 33), ('R', -128, -20, 34), ('R', -95, 62, 32), ('R', 122, 36, 31), ('R', -66, 138, 29),
         ('O', -5, 32, 26, -20), ('O', -45, -28, 25, 52), ('O', 128, -58, 25, -38))
_SL = {}


def slide(c, x, y, s, a=1.0):
    """the round view down a microscope: pink tissue full of small tubes, cut in every direction"""
    if a <= 0.01: return
    key = round(s, 3)
    if key not in _SL:
        rec = skia.PictureRecorder(); cc = rec.beginRecording(skia.Rect(-230, -230, 230, 230))
        cc.drawCircle(4, 8, 204, soft(SHADOW, 190, 12))
        cc.drawCircle(0, 0, 204, P((8, 10, 26)))
        cc.save(); cl = skia.Path(); cl.addCircle(0, 0, 190); cc.clipPath(cl, True)
        cc.drawRect(skia.Rect(-200, -200, 200, 200), P(STROMA))
        rs = np.random.default_rng(3)
        for i in range(70):
            an, rd = rs.uniform(0, 6.28), 190 * math.sqrt(rs.uniform(0, 1)); cc.drawCircle(math.cos(an) * rd, math.sin(an) * rd, rs.uniform(2.0, 3.2), P((226, 170, 196)))
        for i, f in enumerate(FIELD):
            if f[0] == 'L': tub_long(cc, f[1], f[2], f[3], f[4], f[5], f[6], i, len(f) > 7)
            elif f[0] == 'R': tub_ring(cc, f[1], f[2], f[3], i)
            else: tub_oval(cc, f[1], f[2], f[3], f[4], 1.8, i)
        cc.restore()
        cc.drawCircle(0, 0, 197, SP((30, 36, 74), 14))
        _SL[key] = rec.finishRecordingAsPicture()
    with lay(c, a, x, y, s):
        c.drawPicture(_SL[key])


# ------------------------------------------------------------------ practice 3: what are you looking at?
def p3q(c, t):
    k = 'p3q'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    if yt_card(c, t, t0, c1, 3): return
    head(c, t, c1 - 0.2, 3)
    panel(c, 90, 190, 1830, 600, ua(t, c1 - 0.2, 0.4))
    tx(c, 'One thin section through', 150, 300, 60, CREAM, t, ww(k, 'one', 0, c1) - 0.15, 'semi')
    tx(c, 'very small tubes in the kidney.', 150, 384, 60, CREAM, t, ww(k, 'very') - 0.15, 'semi')
    tr, to, tw = ww(k, 'rings') - 0.15, ww(k, 'ovals') - 0.15, ww(k, 'two') - 0.15
    x = 150
    for s_, tt in (('rings, ', tr), ('ovals, ', to), ('two long parallel walls', tw)):
        tx(c, s_, x, 520, 56, AMBER, t, tt, 'xb'); x += K.width(s_, 56, 'xb')
    sx, sy, sc = 1500, 396, 0.97
    slide(c, sx, sy, sc, ua(t, c1 - 0.1, 0.4))
    off = 1 - ua(t, c2 - 0.5, 0.5)
    f = FIELD[5]; loop(c, sx + f[1] * sc, sy + f[2] * sc, 40, 40, ua(t, tr, 0.5), off, AMBER, 6)
    f = FIELD[7]; c.save(); c.translate(sx + f[1] * sc, sy + f[2] * sc); c.rotate(f[4]); loop(c, 0, 0, 56, 35, ua(t, to, 0.5), off, AMBER, 6); c.restore()
    f = FIELD[0]; c.save(); c.translate(sx + f[1] * sc, sy + f[2] * sc); c.rotate(f[4]); loop(c, -20, 2, 120, 42, ua(t, tw + 0.3, 0.7), off, AMBER, 6); c.restore()
    tasks(c, t, (('three kinds of structure?', ww(k, 'three') - 0.3), ('what are you really looking at?', ww(k, 'Try') - 0.2)))


# the twisting tube: three pieces, above the sheet, under it, above it again (screen coordinates)
SY = 480                                                                 # the height where the tube meets the sheet
PA, PC0, PC1 = (430, SY), (1190, SY), (1510, SY)
SHEET = [(330, 388), (1740, 388), (1640, 572), (230, 572)]


def _tube_path():
    p = skia.Path(); p.moveTo(250, 318); p.cubicTo(330, 300, 430, 320, 430, 400); p.lineTo(430, 560)
    p.cubicTo(430, 640, 560, 664, 640, 620); p.lineTo(880, 410); p.cubicTo(950, 340, 1090, 330, 1110, 410); p.cubicTo(1120, 456, 1150, SY, 1200, SY); p.lineTo(1500, SY)
    p.cubicTo(1570, SY, 1600, 440, 1640, 380); p.cubicTo(1660, 350, 1700, 330, 1750, 326)
    return p


TUBE = _tube_path()
TW = 64
WALLD, WALLH, CHAN = (192, 88, 134), (250, 190, 212), (150, 66, 110)
PB = (801, SY)                                                           # where the slanted stretch meets the sheet
_ABOVE = skia.Path(); _ABOVE.addRect(skia.Rect(0, 0, W, SY)); _ABOVE.addRect(skia.Rect(860, 0, W, H))


def _tube_end(c, pos, tan):
    """an open end: the rim of the wall and the dark channel inside"""
    c.save(); c.translate(pos.x(), pos.y()); c.rotate(math.degrees(math.atan2(tan.y(), tan.x())))
    c.drawOval(skia.Rect(-13, -TW / 2, 13, TW / 2), P(WALLH)); c.drawOval(skia.Rect(-10, -TW / 2 + 5, 10, TW / 2 - 5), P(WALL))
    c.drawOval(skia.Rect(-7, -TW * 0.27, 7, TW * 0.27), P(CHAN))
    c.restore()


def _tube_draw(c, u):
    """the whole tube up to u of its length: one continuous wall with a darker lower edge and a highlight"""
    if u <= 0.001: return
    meas = skia.PathMeasure(TUBE, False); L = meas.getLength()
    seg = TUBE
    if u < 0.999: seg = skia.Path(); meas.getSegment(0, L * u, seg, True)
    for col, wd, dx, dy in ((WALLD, TW, 0, 0), (WALL, TW - 13, -3, -6), (WALLH, 9, -9, -15)):
        pt = SP(col, wd); pt.setStrokeCap(skia.Paint.kButt_Cap)
        c.save(); c.clipPath(part_outline(seg), True); c.translate(dx, dy); c.drawPath(seg, pt); c.restore()
    pos, tan = meas.getPosTan(0); _tube_end(c, pos, tan)
    pos, tan = meas.getPosTan(L * min(1.0, u)); _tube_end(c, pos, tan)


_OUT = {}


def part_outline(seg):
    """the tube's own outline, so its inner tones never spill past its edge"""
    key = round(skia.PathMeasure(seg, False).getLength())
    if key not in _OUT:
        if len(_OUT) > 400: _OUT.clear()
        o = skia.Path(); pt = SP((0, 0, 0), TW); pt.setStrokeCap(skia.Paint.kButt_Cap); pt.getFillPath(seg, o); _OUT[key] = o
    return _OUT[key]


def tube_scene(c, u, sheet, lit, a=1.0):
    """the tube drawn on (u 0..1), the flat sheet through it, and the three places where they meet lit (lit = 3 values)"""
    c.drawPath(poly([(q[0] + 10, q[1] + 26) for q in SHEET]), soft(SHADOW, 90 * sheet, 16))
    _tube_draw(c, u)
    if sheet > 0.01:
        glass(c, SHEET, GLASS, sheet, 84)
        c.save(); c.clipPath(_ABOVE, True); _tube_draw(c, u); c.restore()                 # the stretches above the sheet, in front of it
        for (px_, py_), rx_, rot in ((PA, TW / 2 + 1, 0), (PB, TW * 0.72, -8)):
            c.save(); c.translate(px_, py_); c.rotate(rot); c.drawArc(skia.Rect(-rx_, -14, rx_, 14), 0, 180, False, SP((226, 240, 255), 4, 220 * sheet)); c.restore()
    for i, l in enumerate(lit):
        if l <= 0.01: continue
        c.save()
        if i == 0: c.translate(*PA); rct = skia.Rect(-TW / 2 - 3, -15, TW / 2 + 3, 15)
        elif i == 1: c.translate(*PB); c.rotate(-8); rct = skia.Rect(-TW * 0.8, -17, TW * 0.8, 17)
        else: c.translate((PC0[0] + PC1[0]) / 2, SY); rct = skia.Rect(-170, -TW / 2 - 3, 170, TW / 2 + 3)
        if i < 2:
            c.drawOval(rct, P(LUMEN, 235 * l)); c.drawOval(rct, SP(AMBER, 16, 110 * l)); c.drawOval(rct, SP((255, 226, 150), 6, 255 * l))
        else:
            c.drawRect(skia.Rect(-170, -TW * 0.2, 170, TW * 0.2), P(LUMEN, 235 * l))
            for yy in (-TW / 2, TW / 2):
                c.drawLine(-170, yy, 170, yy, SP(AMBER, 16, 110 * l)); c.drawLine(-170, yy, 170, yy, SP((255, 226, 150), 6, 255 * l))
        c.restore()


def bubble(c, x, y, kind, a=1.0, glow=0.0, s=1.0):
    """one shape as it looks on the slide"""
    if a <= 0.01: return
    with lay(c, a, x, y, s * (0.9 + 0.1 * a)):
        c.drawCircle(3, 6, 92, soft(SHADOW, 170, 10))
        c.drawCircle(0, 0, 92, P((8, 10, 26)))
        c.save(); cl = skia.Path(); cl.addCircle(0, 0, 82); c.clipPath(cl, True)
        c.drawRect(skia.Rect(-90, -90, 90, 90), P(STROMA))
        if kind == 0: tub_ring(c, 0, 0, 50, 1)
        elif kind == 1: tub_oval(c, 0, 0, 38, -24, 1.75, 2)
        else: tub_long(c, 0, 0, 40, -8, 240, 0, 3)
        c.restore()
        c.drawCircle(0, 0, 87, SP(AMBER if glow > 0.3 else (30, 36, 74), 10, 255))
        if glow > 0.01: c.drawCircle(0, 0, 94, SP(AMBER, 14, 120 * glow))


def p3a(c, t):
    k = 'p3a'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, t, t0, 3, True)
    ysub = 258
    tk = ww(k, 'same') - 0.3
    tf = ww(k, 'one', 0, c1) - 0.15
    s1 = 'the same kind of tube'; x1 = 250; x2 = x1 + 52 + hwid(s1, 80) + 110
    num(c, 1, x1, ysub, ua(t, t0 + 0.1, 0.3), 0.8)
    hw(c, s1, x1 + 52, ysub + 4, 80, CREAM, t, tk, 1.1)
    num(c, 2, x2, ysub, ua(t, tf - 0.2, 0.3), 0.8)
    hw(c, 'one flat cut', x2 + 52, ysub + 4, 80, GLASS, t, tf, 0.8)
    ttw = ww(k, 'twist') - 0.2
    # the tube is drawn on while he talks, and finishes its last turns on "twist and turn"
    u = 0.62 * ua(t, t0 - 0.3, 2.6) + 0.38 * ua(t, ttw, 1.4)
    tr, tacr = ww(k, 'ring') - 0.15, ww(k, 'across') - 0.15
    tov, tsl = ww(k, 'oval') - 0.15, ww(k, 'slant') - 0.15
    twl, tal = ww(k, 'two', 0, c3) - 0.15, ww(k, 'along') - 0.15
    tcount = ww(k, 'three', 0, c3 + 2) - 0.1
    lits = [ua(t, tt, 0.4) * (0.78 + 0.22 * math.sin(t * 3 + i)) for i, tt in enumerate((tr, tov, twl))]
    for i, (bx, tt) in enumerate(((430, tr), (800, tov), (1350, twl))):                       # thin leads from each meeting place down to its shape
        a = ua(t, tt + 0.2, 0.4)
        if a > 0.01:
            dp = SP(AMBER, 4, 200 * a); dp.setPathEffect(skia.DashPathEffect.Make([10, 10], 0)); c.drawLine(bx, SY + 20, bx, 700, dp)
    tube_scene(c, u, ua(t, tf - 0.1, 0.7), lits)
    yb = 806
    for i, (bx, tt, tl2, w1s, w2s) in enumerate(((430, tr, tacr, 'across', 'ring'), (800, tov, tsl, 'slant', 'oval'), (1350, twl, tal, 'along', 'two walls'))):
        # the three shapes from the slide are there from the first second ("those shapes"); each lights on its word
        g = pulse(t, tt + 0.1, 1.0) + pulse(t, tcount + i * 0.3, 0.7) + 0.7 * pulse(t, t0 + 0.2 + i * 0.15, 0.8)
        bubble(c, bx, yb, i, ua(t, t0 - 0.2, 0.4), g, 1.12 + 0.06 * pulse(t, tcount + i * 0.3, 0.7))
        w1 = K.width(w1s + ' = ', 48, 'xb'); x0 = bx - (w1 + K.width(w2s, 48, 'xb')) / 2
        tx(c, w2s, x0 + w1, 968, 48, CREAM, t, tt, 'xb')
        tx(c, w1s + ' =', x0, 968, 48, AMBER, t, tl2, 'xb')


SCENES = dict(p1q=p1q, p1a=p1a, p2q=p2q, p2a=p2a, p3q=p3q, p3a=p3a)
