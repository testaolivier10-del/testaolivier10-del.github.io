"""Nia (17), the only person of yt-apchem-02, built for the ONE view the story needs: the front.
Her head is a set of designed outlines MEASURED off ref/nia_sheet.png (front view, top right head): skin and hair silhouettes
sampled and simplified, features at measured points. Units: 1 unit = 1 px of the sheet; origin between her eyes; chin at
y = 93, top of the hair at y = -133, the bob 240 wide, eyes at x = +-36. Black chin length bob, mustard headband, clear safety
glasses with a pale blue frame, rust orange hoodie (sleeves pushed up) under a navy lab apron.
Every hand is bhands.hand (the one hand model). The body, both sleeves and the hood are ONE shape (no ball joints, no gaps).

API
  E(**kw)                    expression: lid 0..1, look (x, y) -1..1, brow (raise), worry, doubt 0..1 (ONE brow up, the other
                             down, the mouth pulled aside), smile -1..1, wide 0..1 (realisation), talk 0..1, yaw -1..1 (a small
                             turn, about 12 degrees), jaw, pucker, oo, glint (light on the glasses)
  EXPR                       the sheet's four expressions and three more: neutral, doubt, wide, relief, unsure, think, sure
  expr(name, **kw)           a copy of a preset with changes;  mixe(a, b, u) blends two expressions
  blink(t, seed=0)           lid factor 0..1 for natural blinks (multiply into e.lid)
  breath(t)                  0..1 breathing in
  Pose(**kw)                 hold 0..1 (her right arm: 0 = hand flat on the bench, 1 = holding the chain up at chest height
                             in a pinch grip), rest_l 0..1 (left hand flat on the bench; 0 = the arm hangs), br, tilt, hx, hy
                             (head), sway (the chain's swing, -1..1), chain (False = empty pinch), drift (tiny hand movement)
                             X1: in the hold pose her forearm lies across her chest and the hand is in front of her breastbone (the
                             chain hangs down the middle of the apron). The chain is a flexible line whose tail lags (chain_pts): its
                             speed comes from frames drawn in time order after idle(t, ps), or pass Pose(sway_v=d sway / dt) yourself.
                             hold and rest_l are POSE SWITCHES (0 or 1 at a cut): the way between them is rigged and passes the
                             joint limits, but the chain would appear in her hand from nowhere and the half way poses are weak, so
                             do not show the lift on screen. For movement while she holds it use lift 0..1 (she raises it a little),
                             sway and idle(). The close shot shows no hands (scene() draws none there).
  figure(c, e, ps, part='all', light=1.0, eve=0.0, chain_fn=None)
                             Nia in her units. part: 'body' (hair, torso, upper sleeves, neck, head: draw it BEFORE the
                             bench), 'arms' (forearms, hands, chain: draw AFTER the bench), 'all'. light 0 = flat sheet
                             colours; 1 = the lab's light (warm window key from screen left, cool room on the right);
                             eve 0..1 = the evening version (lamps on, dusk). chain_fn(c, top, length, sway) draws the chain
                             (glass.py's when it is READY, otherwise a plain hanging stand in).
  arm(ps, key)               the rig of one arm ('r' = her right, screen left): sh, el, wr, hand angle, declared pitches,
                             elbow flexion, wrist values (gate 3 reads these)
  pinch_point(ps)            where the chain leaves her fingers in the hold pose (her units)
  BENCH_Y                    the bench's back edge in her units (her body is hidden below it)
  to_frame(shot)             (scale, ox, oy) for the two framings: 'close' (head and shoulders) and 'medium' (waist up)
  place(c, shot)             apply that framing to the canvas
  idle(t, ps)                sets breathing, a slow head drift and the held hand's small movement on a Pose
  Hand inserts (frame px, the same hand model; her bare forearm and pushed up sleeve run out of frame). She stands BEHIND the
  bench facing the camera, so every insert hand comes in from the TOP of the frame, fingers pointing down (ang about 90
  degrees), the back of the hand to the camera. Never bring a hand in from the bottom or from both sides.
  hand_top(c, wrist, ang, side, s, curls, spread, hgt, light, eve, shadow, fore, bend, over)   a hand with wrist, forearm, cuff
  PINCH, pinch_uv()          the pinch: the thumb's pad presses the chain against the side of the bent index finger
  pinch_hand(c, tip, ang=90deg, s=3.0, open_=0, chain_len=None, sway=0, shadow=False, ...)  her right hand from above with the
                             chain pinched at `tip`. Draw it AFTER the chain (glass.cylinder gives the point as G.hold), or pass
                             chain_len to have glass.py's chain drawn here under the thumb. open_ 0..1 lets go. Returns the wrist.
  pinch_wrist(tip, ang, side, s)   where the wrist is for a pinch on tip (to move the hand in along a path)
  hold_cyl(c, top, s=3.0, tube_w=40, open_=0, lift=0)  her right hand from above holding a slim cylinder near its top between
                             the thumb's pad and the side of the index finger; draw it AFTER the cylinder; returns the wrist
  flat_hand(c, wrist, ang=90deg, side, s, press=0)  a flat hand from above (resting on the box lid, pressing it shut)
  draw_hand(c, wrist, ang, side, s, curls, spread, ...)  bhands.hand, checked against its skeleton and cached (use this, never
                             bhands.hand directly: about 7 percent of raw hand builds silently lose a finger segment)
  gate_samples()             every pose and expression the video may use, for gate2.py and gate3.py
"""
import sys, math
sys.path[:0] = ['/home/claude/lv_c02', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import numpy as np
import skia
from lpk import P, SP, blur, lerp, mix, smooth_closed
from art import shaded, diffp, op
import bhands as BH


def sm(u):
    u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)


class E:
    def __init__(self, **kw):
        self.lid = 1.0; self.look = (0.0, 0.0); self.brow = 0.0; self.worry = 0.0; self.doubt = 0.0; self.smile = 0.0; self.talk = 0.0
        self.wide = 0.0; self.glint = 0.5
        self.yaw = 0.0; self.jaw = 0.0; self.pucker = 0.0; self.oo = None
        self.__dict__.update(kw)


EXPR = dict(
    neutral=E(smile=0.18),                                   # sheet, bottom row 1
    doubt=E(doubt=1.0, smile=-0.45, lid=0.9),                # sheet, bottom row 2: one brow up, one down
    wide=E(wide=1.0, brow=1.0, talk=0.6, oo=0.95, jaw=0.8),  # sheet, bottom row 3: realisation
    relief=E(smile=0.8, worry=0.85, lid=0.88),              # sheet, bottom row 4: a relieved smile under lifted brows
    unsure=E(worry=0.7, smile=-0.3, look=(0.25, 0.5), lid=0.86),
    think=E(look=(-0.55, -0.5), brow=0.25, smile=-0.08, pucker=0.3),
    sure=E(smile=0.5, brow=0.2),
)
_NUM = ('lid', 'brow', 'worry', 'doubt', 'smile', 'talk', 'wide', 'glint', 'yaw', 'jaw', 'pucker')


def expr(name, **kw):
    e = E(**EXPR[name].__dict__); e.__dict__.update(kw); return e


def mixe(a, b, u):
    """blend two expressions"""
    e = E()
    for k in _NUM: setattr(e, k, lerp(getattr(a, k), getattr(b, k), u))
    e.look = (lerp(a.look[0], b.look[0], u), lerp(a.look[1], b.look[1], u))
    ao = a.wide if a.oo is None else a.oo; bo = b.wide if b.oo is None else b.oo; e.oo = lerp(ao, bo, u)
    return e


def blink(t, seed=0):
    """lid factor: a blink about every 3.6 s (irregular), 0.16 s long"""
    for k in range(-1, 2):
        n = math.floor(t / 3.6) + k
        tb = n * 3.6 + 1.2 + 1.5 * (math.sin(n * 12.9898 + seed * 4.1) * 43758.5453 % 1.0)
        d = abs(t - tb) / 0.08
        if d < 1: return 1.0 - (1 - d * d) ** 2
    return 1.0


def breath(t):
    return 0.5 - 0.5 * math.cos(t * 2 * math.pi / 4.2)


def idle(t, ps=None, seed=0.0):
    """small life for a held pose: sets ps.br (breathing), ps.tilt and ps.hx (the head drifts a degree or so, slowly), ps.drift
    and ps.sway (the held hand and the chain move a little with her breath). Returns ps. Multiply blink(t) into e.lid yourself."""
    ps = ps or Pose()
    ps.br = breath(t + seed)
    ps.tilt += 0.9 * math.sin(t * 0.43 + seed) + 0.4 * math.sin(t * 1.07 + 1.3 + seed)
    ps.hx += 1.2 * math.sin(t * 0.31 + 0.7 + seed)
    ps.drift = math.sin(t * 0.9 + seed) * 0.7 + 0.3 * math.sin(t * 2.1 + seed)
    ps.sway += 0.10 * math.sin(t * 1.5 + seed) + 0.05 * math.sin(t * 2.3 + 0.4)
    ps._t = t                                                 # the held chain reads its own speed from this (see _sway_speed)
    return ps


def stroke(c, pts, w, col, a=255):
    p = skia.Path(); p.moveTo(*pts[0])
    if len(pts) == 2: p.lineTo(*pts[1])
    elif len(pts) == 3: p.quadTo(*pts[1], *pts[2])
    else: p.cubicTo(*pts[1], *pts[2], *pts[3])
    c.drawPath(p, SP(col, w, a))


def polyp(pts, r=0.0):
    p = skia.Path(); p.addPoly([skia.Point(*q) for q in pts], True)
    if r > 0:
        pe = skia.Paint(AntiAlias=True, PathEffect=skia.CornerPathEffect.Make(r)); dst = skia.Path()
        if pe.getFillPath(p, dst) and not dst.isEmpty(): return dst
    return p


def soft(c, path, col, a, r):
    """a cheap soft shadow (no blur): the shape plus three widening faint strokes"""
    if a < 1: return
    c.drawPath(path, P(col, a * 0.42))
    for k, w in ((0.26, 0.7), (0.19, 1.5), (0.13, 2.4)): c.drawPath(path, SP(col, r * w, a * k))


def soft_oval(c, rect, col, a):
    if a < 1: return
    cx, cy = rect.centerX(), rect.centerY(); rx, ry = rect.width() / 2, rect.height() / 2
    m = skia.Matrix(); m.setScale(1.0, ry / rx, cx, cy)
    sh = skia.GradientShader.MakeRadial(skia.Point(cx, cy), rx, [skia.Color(int(col[0]), int(col[1]), int(col[2]), int(a)), skia.Color(int(col[0]), int(col[1]), int(col[2]), int(a * 0.6)), skia.Color(int(col[0]), int(col[1]), int(col[2]), 0)], [0, 0.5, 1], localMatrix=m)
    c.drawRect(rect, skia.Paint(Shader=sh, AntiAlias=True))


def limb(pts, ws):
    """one smooth closed outline round a centre line through pts with the widths ws (a whole arm is ONE shape)"""
    L, R = [], []
    for i, (p, w) in enumerate(zip(pts, ws)):
        a = pts[max(i - 1, 0)]; b = pts[min(i + 1, len(pts) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1; nx, ny = -dy / d, dx / d
        L.append((p[0] + nx * w / 2, p[1] + ny * w / 2)); R.append((p[0] - nx * w / 2, p[1] - ny * w / 2))
    return smooth_closed(L + R[::-1])


# ====================================================================================================== colours (sampled off the sheet)
SKIN, SKIN_SH, SKIN_HI = (150, 94, 68), (117, 62, 44), (178, 120, 90)
HAIR, HAIR_HI = (14, 12, 16), (50, 48, 66)
BAND, BAND_SH = (209, 151, 60), (172, 116, 42)
LIP, LIP2 = (116, 60, 48), (136, 78, 60)
FRAME, FRAME_HI = (170, 198, 222), (214, 232, 246)
HOOD, HOOD_SH, HOOD_IN = (177, 78, 47), (140, 54, 30), (118, 44, 26)
APRON, APRON_SH, APRON_LN = (44, 58, 95), (32, 42, 74), (30, 40, 70)
TEE = (232, 220, 200)
GOLD, GOLD_HI, GOLD_SH = (232, 182, 64), (255, 226, 130), (176, 124, 36)
N_HAND = dict(skin=SKIN, shade=SKIN_SH, hi=mix(SKIN, SKIN_HI, 0.6))

# ====================================================================================================== the head
FACE = [(0, -104), (-46, -98), (-66, -60), (-71, -10), (-69, 28), (-63, 48), (-55, 63), (-42, 77), (-24, 88), (0, 93),
        (24, 88), (42, 77), (55, 63), (63, 48), (69, 28), (71, -10), (66, -60), (46, -98)]
# the bob's whole silhouette (measured; drawn BEHIND the face, ears and neck)
BOB = [(0, -133), (-22, -132), (-54, -122), (-78, -100), (-98, -68), (-109, -34), (-116, -2), (-120, 28), (-120, 50), (-113, 70), (-97, 85), (-72, 96), (-50, 90), (-30, 84),
       (0, 80), (30, 84), (50, 90), (72, 96), (97, 85), (113, 70), (120, 50), (120, 28), (116, -2), (109, -34), (98, -68), (78, -100), (54, -122), (22, -132)]
# the hair over her forehead: the same outer edge down to the temples, then the measured hairline
CAP_OUT = [(-93, -6), (-100, -30), (-98, -68), (-78, -100), (-54, -122), (-22, -132), (0, -133), (22, -132), (54, -122), (78, -100), (98, -68), (100, -30), (93, -6)]
HAIRLINE = [(80, -12), (72, -19), (68, -40), (60, -54), (48, -65), (24, -75), (0, -78), (-24, -75), (-48, -65), (-60, -54), (-68, -40), (-72, -19), (-80, -12)]
BAND_OUT = [(-82, -30), (-81, -52), (-74, -72), (-64, -90), (-48, -106), (-20, -118), (0, -119), (20, -118), (48, -106), (64, -90), (74, -72), (81, -52), (82, -30)]
BAND_IN = [(76, -30), (74, -46), (67, -64), (54, -80), (40, -92), (20, -100), (0, -102), (-20, -100), (-40, -92), (-54, -80), (-67, -64), (-74, -46), (-76, -30)]
YAW = 13.0                                                   # units the features slide at yaw = 1 (about 12 degrees)


def face_path(e):
    """the face outline; a turn slides the lower face further than the brow and narrows the far cheek; the jaw drops when she speaks"""
    fx = YAW * e.yaw; pts = []
    for (x, y) in FACE:
        k = 0.12 + 0.62 * max(0.0, min(1.0, (y + 60) / 150.0))
        nx = x * (1 - 0.06 * e.yaw * (1 if x > 0 else -1)) + fx * k
        ny = y + (4.0 * e.jaw * max(0.0, (y - 46) / 44.0))
        pts.append((nx, ny))
    return smooth_closed(pts)


def bob_path(e):
    hs = -YAW * e.yaw * 0.22                                  # behind the head: the bob's lower half swings a little the other way
    return smooth_closed([(x + (hs if y > 20 else hs * 0.3), y) for (x, y) in BOB])


def cap_path(e):
    hs = YAW * e.yaw * 0.34
    return smooth_closed([(x + hs * 0.5, y) for (x, y) in CAP_OUT] + [(x + hs, y) for (x, y) in HAIRLINE])


def band_path(e):
    hs = YAW * e.yaw * 0.4
    return smooth_closed([(x + hs, y) for (x, y) in BAND_OUT + BAND_IN])


def _eye(c, ex, ey, hw, hh, e, lidk=1.0, sx=1):
    op_ = max(0.0, e.lid * lidk) * (1 - 0.2 * max(0.0, e.smile))
    h = hh * op_ * (1 + 0.5 * e.wide)
    if h < hh * 0.16:                                         # closed: one firm curve
        stroke(c, [(ex - hw * 1.02, ey + 1.5), (ex, ey + 3.4 + hh * 0.1), (ex + hw * 1.02, ey + 1.5)], 3.0, HAIR)
        return
    eye = smooth_closed([(ex - hw, ey + 1.5), (ex - hw * 0.45, ey - h), (ex + hw * 0.45, ey - h), (ex + hw, ey + 1.5), (ex + hw * 0.45, ey + h * 0.82), (ex - hw * 0.45, ey + h * 0.82)])
    c.drawPath(eye, P((246, 243, 238)))
    c.save(); c.clipPath(eye, skia.ClipOp.kIntersect, True)
    ir = 8.6
    ix = ex + e.look[0] * (hw - ir * 0.7); iy = ey + e.look[1] * hh * 0.4 + 0.4
    c.drawCircle(ix, iy, ir, P((70, 56, 54))); c.drawCircle(ix, iy, ir * 0.55, P((16, 12, 14)))
    c.drawCircle(ix - ir * 0.36, iy - ir * 0.38, ir * 0.25, P((255, 255, 255), 235))
    c.drawRect(skia.Rect(ex - hw - 2, ey - h - 2, ex + hw + 2, ey - h + hh * 0.28), P((70, 40, 40), 70))      # the lid's shadow
    c.restore()
    lp = skia.Path(); lp.moveTo(ex - hw * 1.06, ey + 2); lp.cubicTo(ex - hw * 0.5, ey - h * 1.24 - 0.6, ex + hw * 0.5, ey - h * 1.24 - 0.6, ex + hw * 1.06, ey + 2)
    c.drawPath(lp, SP(HAIR, 2.9))
    stroke(c, [(ex - hw * 0.8, ey + h * 0.72 + 1.6), (ex, ey + h * 0.95 + 1.8), (ex + hw * 0.8, ey + h * 0.72 + 1.6)], 1.3, SKIN_SH, 150)


def _mouth(c, e, fx=0.0):
    side = 2.4 * e.doubt                                      # doubt pulls the mouth a little to one side
    mx, my = fx * 1.1 - 1.0 + side, 52.5 + 1.6 * e.jaw
    wd = e.wide if e.oo is None else e.oo
    w = (25 + 3 * max(0.0, e.smile)) * (1 - 0.58 * wd) * (1 - 0.3 * e.pucker)
    cyl = my - 5.0 * e.smile + 4.0 * wd + 1.6 * e.doubt       # the corners lift in a smile and drop in a frown
    cyr = my - 5.0 * e.smile + 4.0 * wd - 1.4 * e.doubt
    o = 11.0 * e.talk + 5.0 * wd                              # how far the lips part
    sag = 1.6 + 3.0 * max(0.0, e.smile) - 1.2 * max(0.0, -e.smile)
    up = skia.Path(); up.moveTo(mx - w, cyl); up.cubicTo(mx - w * 0.55, my - 6.2, mx - w * 0.2, my - 7.6, mx, my - 4.2)
    up.cubicTo(mx + w * 0.2, my - 7.6, mx + w * 0.55, my - 6.2, mx + w, cyr); up.quadTo(mx, my + sag * 2, mx - w, cyl)
    lo = skia.Path(); lo.moveTo(mx - w, cyl); lo.quadTo(mx, my + sag * 2 + o * 2, mx + w, cyr)
    lo.cubicTo(mx + w * 0.6, my + 11.0 + o * 1.5 + sag, mx - w * 0.6, my + 11.0 + o * 1.5 + sag, mx - w, cyl)
    if o > 0.8:
        inner = skia.Path(); inner.moveTo(mx - w, cyl); inner.quadTo(mx, my + sag * 2, mx + w, cyr); inner.quadTo(mx, my + sag * 2 + o * 2, mx - w, cyl)
        c.drawPath(inner, P((70, 26, 30)))
        c.save(); c.clipPath(inner, skia.ClipOp.kIntersect, True)
        c.drawRect(skia.Rect(mx - w, my - 4, mx + w, my + sag + min(o * 0.5, 4.2)), P((250, 246, 240), 255 * min(1.0, max(0.0, (o - 2.0) / 3.0)) * max(0.0, 1 - 1.4 * wd)))   # no teeth in a round 'oh'
        if o > 6: c.drawOval(skia.Rect(mx - w * 0.5, my + sag + o * 1.1, mx + w * 0.5, my + sag + o * 2.6), P((150, 70, 76), 200 * min(1, (o - 6) / 3)))
        c.restore()
    c.drawPath(lo, P(LIP2)); c.drawPath(up, P(LIP))
    stroke(c, [(mx - 9, my + 17 + o * 1.5 + sag), (mx, my + 19 + o * 1.5 + sag), (mx + 9, my + 17 + o * 1.5 + sag)], 2.4, SKIN_SH, 150)   # the shade under the lower lip
    if e.smile > 0.25:                                        # a small dimple at each corner of a smile (she is 17: no folds)
        for sx in (-1, 1):
            cy_ = cyl if sx < 0 else cyr
            stroke(c, [(mx + sx * (w + 1.5), cy_ - 3.5), (mx + sx * (w + 4.5), cy_ - 0.5), (mx + sx * (w + 3), cy_ + 3)], 1.9, SKIN_SH, 210 * min(1, (e.smile - 0.25) * 2.4))


def glasses_path(fx=0.0):
    """the one piece safety glasses (measured): a straight top bar, two deep lenses, an arched bridge"""
    pts = [(-79, -21), (79, -21), (80, -4), (75, 15), (63, 24), (22, 24), (13, 15), (7, 3), (0, -2), (-7, 3), (-13, 15), (-22, 24), (-63, 24), (-75, 15), (-80, -4)]
    return polyp([(x + fx * (1.0 - 0.95 * abs(x) / 80.0), y) for x, y in pts], 6.0)                 # in a turn the bridge stays on the nose, the ends stay near the ears


def head(c, e, hair=True):
    """Nia's head, front view, in sheet units (origin between the eyes), flat sheet colours. e.yaw turns it a little
    (features slide, the far cheek narrows, the far ear tucks in, cap, band and glasses follow)."""
    fx = YAW * e.yaw
    earx = {sx: sx * (82 - 6.5 * e.yaw * sx) for sx in (-1, 1)}
    for sx in (-1, 1):                                        # ears, over the bob
        ew = 11 * (1 - 0.35 * max(0.0, e.yaw * sx))
        c.drawOval(skia.Rect(earx[sx] - ew, -13, earx[sx] + ew, 36), P(SKIN))
        c.drawOval(skia.Rect(earx[sx] + sx * 1.5 - ew * 0.45, -3, earx[sx] + sx * 1.5 + ew * 0.45, 24), P(SKIN_SH, 170))
    face = face_path(e)
    c.drawPath(face, P(SKIN))
    c.save(); c.clipPath(face, skia.ClipOp.kIntersect, True)
    q = cap_path(e); q.offset(0, 7); c.drawPath(q, P(SKIN_SH, 110))                                    # the fringe's shadow on the forehead
    for sx in (-1, 1): c.drawOval(skia.Rect(fx + sx * 44 - 17, 26 - 3 * e.smile, fx + sx * 44 + 17, 48 - 3 * e.smile), P((190, 96, 76), 22 + 34 * max(0, e.smile), MaskFilter=blur(6)))
    c.restore()
    # ---- brows (thick, dark, softly arched), eyes, nose
    for sx in (-1, 1):
        ex = fx + sx * 36.0
        d_ = e.doubt * (1.0 if sx > 0 else -1.0)             # doubt: the screen right brow lifts, the screen left one comes down
        up = 5 * e.brow + 6.5 * max(0.0, d_) - 1.6 * max(0.0, -d_)
        inn = (ex - sx * 17.5, -27.5 - up - 10 * e.worry + 4.5 * max(0.0, -d_) - 1.5 * max(0.0, d_))
        mid = (ex + sx * 2.0, -33.5 - up * 1.4 - 2 * e.worry - 3 * e.wide - 2.5 * max(0.0, d_))
        out = (ex + sx * 23.0, -26.5 - up * 0.8 + 5 * e.worry)
        bp = skia.Path(); bp.moveTo(inn[0], inn[1] - 2.6); bp.quadTo(mid[0], mid[1] - 3.6, out[0], out[1] - 0.8); bp.lineTo(out[0], out[1] + 0.8); bp.quadTo(mid[0], mid[1] + 2.4, inn[0], inn[1] + 2.6); bp.close()
        c.drawPath(bp, P(HAIR)); c.drawPath(bp, SP(HAIR, 1.4))
        _eye(c, ex, 0.5, 16.5, 8.8, e, lidk=(1.0 - 0.16 * max(0.0, -d_)), sx=sx)
    nx = fx * 1.3
    np_ = skia.Path(); np_.moveTo(nx - 13, 31.5); np_.cubicTo(nx - 7, 31, nx - 5, 38.5, nx, 38.5); np_.cubicTo(nx + 5, 38.5, nx + 7, 31, nx + 13, 31.5)
    np_.cubicTo(nx + 8, 35.5, nx + 5, 41.5, nx, 41.5); np_.cubicTo(nx - 5, 41.5, nx - 8, 35.5, nx - 13, 31.5)
    c.drawPath(np_, P(SKIN_SH, 235)); c.drawPath(np_, SP(SKIN_SH, 1.6, 235))
    for sx in (-1, 1): stroke(c, [(nx + sx * 15, 23), (nx + sx * 18.5, 27), (nx + sx * 16, 31)], 1.8, SKIN_SH, 170)   # the wings of the nose
    c.drawCircle(nx - 1.5, 26, 5, P(SKIN_HI, 60, MaskFilter=blur(2.2)))
    _mouth(c, e, fx)
    if hair: head_hair(c, e)
    glasses(c, e)
    return face


def head_hair(c, e):
    """the hair over her forehead and the headband: solid black with one soft sheen"""
    cap = cap_path(e); hs = YAW * e.yaw * 0.34
    c.drawPath(cap, P(HAIR))
    band = band_path(e)
    c.drawPath(band, P(BAND))
    c.save(); c.clipPath(band, skia.ClipOp.kIntersect, True)
    q = skia.Path(band); q.offset(-7, 5); c.drawPath(op(band, q, skia.PathOp.kDifference_PathOp), P(BAND_SH))
    c.restore()
    c.save(); c.clipPath(cap, skia.ClipOp.kIntersect, True); c.clipPath(band, skia.ClipOp.kDifference, True)
    sh_ = smooth_closed([(-92 + hs, -84), (-70 + hs, -112), (-36 + hs, -128), (-8 + hs, -131), (-36 + hs, -123), (-66 + hs, -106), (-84 + hs, -84)])
    c.drawPath(sh_, P(HAIR_HI, 150))                                                                   # one soft sheen above the band on the lit side
    c.restore()
    return cap


def glasses(c, e):
    fx = YAW * e.yaw
    g = glasses_path(fx)
    c.drawPath(g, P((236, 226, 220), 42 + 16 * e.glint))                                               # the clear lens: a faint lightening
    if e.glint > 0.02:
        c.save(); c.clipPath(g, skia.ClipOp.kIntersect, True)
        for sx in (-1, 1):
            gx = fx + sx * 44
            hl = polyp([(gx - 26, -24), (gx - 12, -24), (gx - 30, 26), (gx - 44, 26)]); c.drawPath(hl, P((255, 250, 240), 54 * e.glint))
            hl2 = polyp([(gx - 6, -24), (gx - 1, -24), (gx - 19, 26), (gx - 24, 26)]); c.drawPath(hl2, P((255, 250, 240), 40 * e.glint))
        c.restore()
    c.drawPath(g, SP(FRAME, 3.6))
    c.drawLine(-76 + fx * 0.1, -21, 76 + fx * 0.1, -21, SP(FRAME_HI, 2.4, 230))                                    # the top bar catches the light
    for sx in (-1, 1):                                        # the short arm to each ear
        ex_ = sx * (82 - 6.5 * e.yaw * sx)
        c.drawLine(fx * 0.06 + sx * 79, -16, ex_ + sx * 3, -13, SP(FRAME, 3.4))


# ====================================================================================================== the body
SH = dict(r=(-126.0, 172.0), l=(126.0, 172.0))               # shoulder joints ('r' = her right arm, on screen left)
UPPER, FORE = 205.0, 180.0                                   # bone lengths (upper arm about the forearm's length; hand = 157 = her face's length)
HS = 1.6                                                     # hand scale: bhands is 98 units long, so 157 of hers
BENCH_Y = 470.0                                              # the bench's back edge
BENCH_KY = 0.56                                              # how much the bench top is foreshortened (seen from a little above)
PINCH = (0.6, 0.52, 0.9, 0.93, 0.95)                         # the thumb's pad presses the chain against the side of the bent index finger; the other three fingers fold into the palm
PINCH_SPREAD = 0.1
REST_AB, REST_PU, REST_IN, REST_DF, REST_HA, REST_Y = 14.0, 12.0, 17.0, 171.0, -12.0, 60.0
HOLD_AB, HOLD_PU, HOLD_FA, HOLD_DF, HOLD_HA = 28.0, 14.0, -26.0, 172.0, -8.0


def torso_path(br=0.0):
    """shoulders (sloped), chest, waist and hips to below the bench, as one outline (her units)"""
    u = -2.4 * br
    L = [(-33, 104 + u), (-60, 96 + u), (-82, 108 + u), (-106, 126 + u), (-132, 140 + u), (-150, 156 + u), (-152, 200 + u * 0.5), (-140, 262), (-124, 310), (-114, 380), (-110, 450), (-118, 540), (-122, 660)]
    return smooth_closed(L + [(-x, y) for (x, y) in L[::-1]])


class Pose:
    def __init__(self, **kw):
        self.hold = 0.0; self.rest_l = 1.0; self.br = 0.0; self.tilt = 0.0; self.hx = 0.0; self.hy = 0.0; self.sway = 0.0; self.chain = True; self.drift = 0.0
        self.chain_len = 232.0; self.lift = 0.0             # lift 0..1: she raises the held chain a little higher (to look at it)
        self.__dict__.update(kw)


# the key poses of an arm: ab = the upper arm's angle out from the body (degrees, in the plane), pu = its pitch toward the camera,
# fa = the forearm's direction in the plane (degrees, 90 = straight down), df = the forearm's DRAWN length (it comes toward the
# camera, so it is shorter than FORE), ha = the hand's direction, flat = the hand lies on the bench
def _keys(key):
    sx = -1 if key == 'r' else 1
    # X1: both key poses keep the forearm close to the picture plane, so it is DRAWN at about 0.86 of the drawn upper arm
    # (it was 0.57 holding and 0.74 resting, which read as stubby arms). The elbows sit a little out from her sides.
    rest = dict(ab=REST_AB, pu=REST_PU, fa=90.0 + sx * REST_IN, df=REST_DF, ha=90.0 + sx * REST_HA, flat=1.0)   # she leans on the bench: elbows out, forearms coming down and a little inward, hands flat, fingers toward the camera
    hang = dict(ab=5.0, pu=0.0, fa=90.0 - sx * 3.0, df=178.0, ha=90.0 - sx * 5.0, flat=0.0)         # the arm hangs behind the bench (hidden by it)
    hold = dict(ab=HOLD_AB, pu=HOLD_PU, fa=HOLD_FA, df=HOLD_DF, ha=HOLD_HA, flat=0.0)               # her right forearm lies across her chest, the hand in front of her breastbone, the back of the hand to the camera, thumb up
    return rest, hang, hold


def arm(ps, key):
    """the rig of one arm in her units. Returns sh, el, wr, ang (the hand's direction, radians), flat 0..1 (the hand lies on
    the bench), pu, pf (pitch of the upper arm and forearm toward the camera), du, df (DRAWN bone lengths = rest length times
    the cosine of the pitch), flex (elbow flexion in 3D, degrees, 0 = straight), dev (the hand's sideways bend at the wrist,
    + toward the little finger), ext (the wrist bent back, degrees), ab (the upper arm out from the body)."""
    sx = -1 if key == 'r' else 1
    rest, hang, hold = _keys(key)
    u = -2.4 * ps.br
    S = (SH[key][0], SH[key][1] + u)
    if key == 'r': k = sm(ps.hold); a, b = rest, hold
    else: k = sm(1 - ps.rest_l); a, b = rest, hang
    ab = lerp(a['ab'], b['ab'], k); pu = lerp(a['pu'], b['pu'], k); fa = lerp(a['fa'], b['fa'], k); df = lerp(a['df'], b['df'], k)
    ha = lerp(a['ha'], b['ha'], k); flat = lerp(a['flat'], b['flat'], sm(k * 2.2))
    if key == 'r':
        fa -= 7.0 * ps.lift * k; ab += 3.0 * ps.lift * k; ha -= 6.0 * ps.lift * k        # she raises the chain a little to look at it
        fa += 0.5 * ps.drift * k; ha += 0.9 * ps.drift * k
    du = UPPER * math.cos(math.radians(pu))
    el = (S[0] + sx * du * math.sin(math.radians(ab)), S[1] + du * math.cos(math.radians(ab)))
    wr = (el[0] + df * math.cos(math.radians(fa)), el[1] + df * math.sin(math.radians(fa)))
    wr = (wr[0], lerp(wr[1], BENCH_Y + REST_Y, flat))                      # on the bench the wrist stays ON the bench while she breathes (the elbow gives)
    dfd = math.hypot(wr[0] - el[0], wr[1] - el[1])
    if dfd > FORE:                                            # half way through the (never shown) lift the bench pull may ask for more forearm than she has: the bone keeps its length
        wr = (el[0] + (wr[0] - el[0]) * FORE / dfd, el[1] + (wr[1] - el[1]) * FORE / dfd); dfd = FORE
    pf = math.degrees(math.acos(max(-1.0, min(1.0, dfd / FORE))))
    U3 = (el[0] - S[0], el[1] - S[1], UPPER * math.sin(math.radians(pu))); F3 = (wr[0] - el[0], wr[1] - el[1], FORE * math.sin(math.radians(pf)))
    dot = sum(p * q for p, q in zip(U3, F3)) / (math.sqrt(sum(p * p for p in U3)) * math.sqrt(sum(p * p for p in F3)))
    flex = math.degrees(math.acos(max(-1.0, min(1.0, dot))))
    fa_d = math.degrees(math.atan2(wr[1] - el[1], wr[0] - el[0]))
    dv = (ha - fa_d + 180.0) % 360.0 - 180.0
    dev = dv * (-sx) * (1 - flat)                             # toward the little finger is clockwise for her right hand seen from the back, counter clockwise for her left
    f_len = math.sqrt(sum(p * p for p in F3)); down = math.degrees(math.asin(max(-1, min(1, (wr[1] - el[1]) / f_len))))
    ext = flat * max(0.0, down)                               # a flat hand lies level while the forearm comes down to it
    return dict(sh=S, el=el, wr=wr, ang=math.radians(ha), flat=flat, pu=pu, pf=pf, du=du, df=dfd, flex=flex, dev=dev, ext=ext, ab=ab, sx=sx)


def thumb_tip(tc):
    """the centre of the thumb's last segment end in hand units, from the hand model's geometry"""
    a1 = math.radians(lerp(52, 12, tc)); a2 = a1 - math.radians(lerp(8, 70, tc))
    t1 = (12.0 + 24.0 * math.cos(a1), 19.0 + 24.0 * math.sin(a1))
    return (t1[0] + 21.0 * math.cos(a2), t1[1] + 21.0 * math.sin(a2))


def pinch_uv(curls=PINCH, spread=PINCH_SPREAD):
    """where the chain is held, in hand units (u along the hand, v toward the thumb): under the thumb's pad, on the thumb
    side edge of the index finger"""
    t2 = thumb_tip(curls[0])
    return (t2[0] + 1.5, BH.FINGERS[0][0] + BH.FINGERS[0][3] * 0.5 + 0.6)


def finger_tip(i, cu, spread, back=3.0):
    """the pad of finger i (0 = index) in hand units for a curl, from the hand model's geometry"""
    v, u, L, w = BH.FINGERS[i]; aa = math.radians(BH.SPLAY[i] * spread)
    b1 = min(1.0, cu * 1.6); b2 = min(1.0, max(0.0, cu * 1.5 - 0.15)); b3 = min(1.0, max(0.0, cu * 1.5 - 0.3))
    l1 = L * 0.46 * math.cos(math.radians(62 * b1)); l2 = L * 0.30 * math.cos(math.radians(80 * b1 + 60 * b2) * 0.62); l3 = L * 0.24 * math.cos(math.radians(70 * (b1 + b2 + b3) / 3))
    if cu > 0.7: l2 *= lerp(1.0, 0.35, (cu - 0.7) / 0.3); l3 *= lerp(1.0, 0.0, (cu - 0.7) / 0.3)
    return (u - 4 + (l1 + 4) * math.cos(aa) + (l2 + l3 - back) * math.cos(aa * 1.15), v + (l1 + 4) * math.sin(aa) + (l2 + l3 - back) * math.sin(aa * 1.15))


def hand_pt(wrist, ang, side, s, uv, ky=1.0):
    ca, sa = math.cos(ang), math.sin(ang)
    return (wrist[0] + s * (uv[0] * ca - uv[1] * side * sa), wrist[1] + ky * s * (uv[0] * sa + uv[1] * side * ca))


NO_SHADOW = False                                             # gate2.py sets this: no contact shadows, so only the body itself is measured
R_SIDE, L_SIDE = -1, 1                                        # bhands side for her right and left hand seen from the back


# ---- the one hand model, drawn safely. bhands builds each hand with path unions; at unlucky coordinates a union can silently drop
# a finger segment. So every hand is built ONCE per pose at fixed coordinates (wrist at the origin, fingers along +x), CHECKED
# against the hand's own skeleton, cached as a picture, and placed with the canvas matrix. A build that fails the check is
# rebuilt a hair to the side. HAND_STATS counts builds, retries and failures (gate2.py reports them; failures must be 0).
_HP = {}
HAND_STATS = dict(built=0, retried=0, failed=0)
_TRY = [(0.0, 0.0), (0.37, 0.21), (-0.29, 0.43), (0.61, -0.17), (-0.53, -0.38), (0.11, 0.77), (0.83, 0.59)]


def hand_skeleton(curls, spread):
    """centre line points of the thumb and the four fingers in hand units (the same geometry as bhands.hand)"""
    tc = curls[0]; a1 = math.radians(lerp(52, 12, tc)); a2 = a1 - math.radians(lerp(8, 70, tc))
    t0 = (12.0, 19.0); t1 = (t0[0] + 24.0 * math.cos(a1), t0[1] + 24.0 * math.sin(a1)); t2 = (t1[0] + 21.0 * math.cos(a2), t1[1] + 21.0 * math.sin(a2))
    out = [[t0, t1, t2]]
    for i, (v, u, L, w) in enumerate(BH.FINGERS):
        cu = curls[i + 1]; aa = math.radians(BH.SPLAY[i] * spread)
        b1 = min(1.0, cu * 1.6); b2 = min(1.0, max(0.0, cu * 1.5 - 0.15)); b3 = min(1.0, max(0.0, cu * 1.5 - 0.3))
        l1 = L * 0.46 * math.cos(math.radians(62 * b1)); l2 = L * 0.30 * math.cos(math.radians(80 * b1 + 60 * b2) * 0.62); l3 = L * 0.24 * math.cos(math.radians(70 * (b1 + b2 + b3) / 3))
        if cu > 0.7: l2 *= lerp(1.0, 0.35, (cu - 0.7) / 0.3); l3 *= lerp(1.0, 0.0, (cu - 0.7) / 0.3)
        p0 = (u - 4, v); p1 = (p0[0] + (l1 + 4) * math.cos(aa), p0[1] + (l1 + 4) * math.sin(aa)); a2_ = aa * 1.15
        p2 = (p1[0] + l2 * math.cos(a2_), p1[1] + l2 * math.sin(a2_)); pts = [p0, p1, p2]
        if l3 > 1.0: pts.append((p2[0] + l3 * math.cos(a2_), p2[1] + l3 * math.sin(a2_)))
        out.append(pts)
    return out


def _hand_ok(side, s, curls, spread, off):
    """draw the hand solid on a small surface and test that every point along every finger's centre line is covered"""
    k = min(1.0, 2.0 / s) * s; N = int(150 * k + 60); S = skia.Surface(N, N); cc = S.getCanvas(); cc.clear(0xffffffff)
    cc.translate(30 + 20 * k, N / 2); cc.scale(k / s, k / s)
    BH.hand(cc, off, 0.0, side=side, s=s, curls=curls, spread=spread, skin=(0, 0, 0), shade=(0, 0, 0), hi=(0, 0, 0), shadow=False, creases=False)
    a = S.makeImageSnapshot().toarray()[:, :, 0]
    for pts in hand_skeleton(curls, spread):
        for (p, q) in zip(pts[:-1], pts[1:]):
            for j in range(7):
                u = lerp(p[0], q[0], j / 6.0); v = lerp(p[1], q[1], j / 6.0)
                x = 30 + 20 * k + k * (u + off[0] / s); y = N / 2 + k * (v * side + off[1] / s)
                if a[int(round(y)), int(round(x))] > 128: return False
    for (u, v) in ((0, 0), (20, 0), (40, 0), (30, 14), (30, -14)):                                    # the palm
        if a[int(round(N / 2 + k * (v * side))), int(round(30 + 20 * k + k * u))] > 128: return False
    return True


_HOFF = {}


def draw_hand(c, wrist, ang, side, s, curls, spread, nails=True, ky=1.0, cols=None, creases=True):
    """bhands.hand, checked and cached (see above). ky < 1 foreshortens a hand lying on the bench top. Curls and spread are held
    in steps of 1/40; the light's side follows the hand's turn in steps of 15 degrees."""
    cols = cols or N_HAND
    q = tuple(round(v * 40) / 40.0 for v in curls); sp = round(spread * 40) / 40.0
    la = round(math.degrees(ang) / 15.0) * 15.0
    key = (q, sp, side, round(s, 3), nails, la, creases, cols['skin'], cols['shade'])
    pic = _HP.get(key)
    if pic is None:
        if len(_HP) > 900: _HP.clear()
        lr = math.radians(-la); lx, ly = -0.6, -0.5
        light = (lx * math.cos(lr) - ly * math.sin(lr), lx * math.sin(lr) + ly * math.cos(lr))         # the lab's light in the hand's own frame
        off = None
        for i, o in enumerate(_TRY):
            if _hand_ok(side, s, q, sp, o):
                off = o; HAND_STATS['retried'] += (i > 0); break
        if off is None: off = (0.0, 0.0); HAND_STATS['failed'] += 1
        HAND_STATS['built'] += 1
        rec = skia.PictureRecorder(); rc = rec.beginRecording(skia.Rect(-60 * s, -90 * s, 130 * s, 90 * s))
        rc.translate(-off[0], -off[1])
        BH.hand(rc, off, 0.0, side=side, s=s, curls=q, spread=sp, nails=nails, shadow=False, light=light, creases=creases, **cols)
        pic = rec.finishRecordingAsPicture(); _HP[key] = pic; _HOFF[key] = off
    c.save(); c.translate(wrist[0], wrist[1]); c.scale(1.0, ky); c.rotate(math.degrees(ang))
    c.drawPicture(pic)
    c.restore()


def _hand_curls(ps, key, A):
    if key == 'r':
        h = sm(ps.hold); g = sm((h - 0.25) / 0.6)             # the fingers gather into the pinch on the way up
        return tuple(lerp(a, b, g) for a, b in zip(BH.FLAT['curls'], PINCH)), lerp(0.4, PINCH_SPREAD, g)
    f = A['flat']
    return tuple(lerp(a, b, f) for a, b in zip(BH.REST['curls'], BH.FLAT['curls'])), lerp(BH.REST['spread'], 0.4, f)


def pinch_point(ps):
    A = arm(ps, 'r'); cur, spr = _hand_curls(ps, 'r', A)
    return hand_pt(A['wr'], A['ang'], R_SIDE, HS, pinch_uv(cur, spr), lerp(1.0, BENCH_KY, A['flat']))


def default_chain(c, top, length, sway=0.0, s=1.0):
    """STAND IN until glass.py is READY: a fine gold chain as a clasped loop hanging from one point under gravity (two strands
    that part a little and meet at the bottom), swinging by sway."""
    x0, y0 = top; dx = 16.0 * sway * s
    for sg in (-1, 1):
        p = skia.Path(); p.moveTo(x0, y0)
        p.cubicTo(x0 + sg * 5 * s + dx * 0.2, y0 + length * 0.35, x0 + sg * 9 * s + dx * 0.7, y0 + length * 0.8, x0 + dx, y0 + length)
        c.drawPath(p, SP(GOLD_SH, 5.0 * s)); c.drawPath(p, SP(GOLD, 3.2 * s))
        c.drawPath(p, skia.Paint(AntiAlias=True, Color=skia.Color(*GOLD_HI), Style=skia.Paint.kStroke_Style, StrokeWidth=1.6 * s, StrokeCap=skia.Paint.kRound_Cap,
                                 PathEffect=skia.DashPathEffect.Make([2.2 * s, 5.0 * s], 0)))
    c.drawCircle(x0 + dx, y0 + length, 3.4 * s, P(GOLD))


def glass_chain(c, top, length, sway=0.0, s=0.62):
    """the chain of glass.py (the video's ONE chain) hanging from top; sway -1..1"""
    import glass as G
    G.chain(c, hang=top, length=length / s * 1.0, sway=sway * 16.0 / s, s=s)


def _chain_fn():
    try:
        import glass as G
        if getattr(G, 'READY', False): return glass_chain
    except Exception:
        pass
    return default_chain


CHAIN_LAG = 0.11                                             # seconds the free end runs behind the hand's end of the chain
CHAIN_REACH = 25.8                                           # her units the free end swings out at sway = 1 (as before)
_SW = dict(t=None, s=0.0, v=0.0)


def _sway_speed(ps):
    """how fast the chain's swing is changing, per second. Pose(sway_v=...) sets it outright. Otherwise it is measured from
    the frame before: idle() stores the time on the Pose, and frames drawn in order (no more than 0.12 s apart) give a speed.
    A single still, or the first frame after a cut, has no frame before it and gets 0 (a chain hanging in its swing)."""
    v = getattr(ps, 'sway_v', None)
    if v is not None: return float(v)
    t = getattr(ps, '_t', None)
    if t is None: return 0.0
    t0 = _SW['t']
    if t0 is not None and abs(t - t0) < 1e-6: return _SW['v']                 # the same frame drawn again
    v = 0.0
    if t0 is not None and 0.0 < t - t0 <= 0.12: v = (ps.sway - _SW['s']) / (t - t0)
    _SW.update(t=t, s=ps.sway, v=v)
    return v


def chain_pts(top, length, sway, vel=0.0, n=44, reach=CHAIN_REACH, lag=CHAIN_LAG):
    """a chain held at its top end, as a FLEXIBLE line of n short links of fixed length (it cannot stretch): each link down
    the chain follows the swing a little later than the one above (the free end by `lag` seconds), so while it swings the
    chain bows and the tail trails, and at the turn of a swing it hangs in a soft curve, never a straight rod about the fist."""
    x, y = top; ds = length / n; pts = [(x, y)]; px, py = x, y; prev = 0.0
    for i in range(1, n + 1):
        u = i / n
        d = sway - vel * lag * u ** 1.2                      # the swing this link is in: the hand's swing, a moment ago
        d += 0.16 * vel * lag * math.sin(math.pi * u) * (1 - u) * 4.0   # the upper third is dragged along by the hand first: a slight S while it moves fast
        X = reach * d * (0.55 * u + 0.45 * u ** 2.2)         # the first way a hanging chain swings: steeper toward the free end
        ddx = max(-ds * 0.8, min(ds * 0.8, X - prev)); prev += ddx
        px += ddx; py += math.sqrt(ds * ds - ddx * ddx); pts.append((px, py))
    return pts


def _held_chain(c, cf, pp, length, sway, k=1.0, vel=0.0):
    """the held chain with a faint shadow on what is behind it. With glass.py's chain (the video's ONE chain) it is drawn
    along chain_pts(): a flexible curve whose tail lags. Another chain_fn is called as before: chain_fn(c, top, length, sway)."""
    if cf is glass_chain:
        import glass as G
        pts = chain_pts(pp, length, sway, vel)
        if not NO_SHADOW:
            sh = skia.Path(); sh.moveTo(pts[1][0] + 4 * k, pts[1][1] + 6 * k)
            for q in pts[2:]: sh.lineTo(q[0] + 4 * k, q[1] + 3 * k)
            c.drawPath(sh, SP((10, 12, 30), 4 * k, 46))
        G.chain(c, pts=pts, s=0.62)
        return pts[-1]
    sh = skia.Path(); sh.moveTo(pp[0] + 4 * k, pp[1] + 12 * k); sh.lineTo(pp[0] + 4 * k + sway * 14 * k, pp[1] + length)
    if not NO_SHADOW: c.drawPath(sh, SP((10, 12, 30), 4 * k, 46))
    cf(c, pp, length, sway)


def _sleeve_path(A, br=0.0):
    """the pushed up hoodie sleeve: from inside the shoulder round the elbow to a bunched cuff a third of the way down the
    forearm. ONE outline: the upper arm, a round elbow that keeps the joint inside the cloth however far it bends, the lower
    sleeve."""
    S, El, Wr = A['sh'], A['el'], A['wr']; sx = A['sx']
    q = (lerp(El[0], Wr[0], 0.30), lerp(El[1], Wr[1], 0.30))
    m = (lerp(S[0], El[0], 0.5) + sx * 3, lerp(S[1], El[1], 0.5))
    up = limb([(S[0] - sx * 34, S[1] - 2), (S[0] + sx * 2, S[1] + 10), m, (lerp(S[0], El[0], 0.86), lerp(S[1], El[1], 0.86)), El], [60, 78, 78, 74, 70])
    d = (Wr[0] - El[0], Wr[1] - El[1]); L_ = math.hypot(*d) or 1; ud = (d[0] / L_, d[1] / L_)
    lo = limb([(El[0] - ud[0] * 4, El[1] - ud[1] * 4), (lerp(El[0], q[0], 0.5), lerp(El[1], q[1], 0.5)), q], [70, 69, 68])
    el = skia.Path(); el.addCircle(El[0], El[1], 35.5)
    sl = op(op(up, el), lo)
    if not (sl.contains(El[0], El[1]) and sl.contains(m[0], m[1]) and sl.contains(q[0], q[1])):       # a union gone wrong: fall back to the three shapes together
        sl = skia.Path(up); sl.addPath(el); sl.addPath(lo); sl.setFillType(skia.PathFillType.kWinding)
    return sl, q


def _fore_path(A):
    El, Wr = A['el'], A['wr']
    near = 1 + 0.10 * math.sin(math.radians(A['pf']))        # a forearm coming toward the camera is a little wider at the wrist
    pts = [(lerp(El[0], Wr[0], 0.16), lerp(El[1], Wr[1], 0.16)), (lerp(El[0], Wr[0], 0.5), lerp(El[1], Wr[1], 0.5)), (lerp(El[0], Wr[0], 0.86), lerp(El[1], Wr[1], 0.86)),
           (lerp(El[0], Wr[0], 1.04), lerp(El[1], Wr[1], 1.04))]
    return limb(pts, [62, 56 * near, 46 * near, 45 * near])


def _apron(c, torso, br):
    u = -2.4 * br
    c.save(); c.clipPath(torso, skia.ClipOp.kIntersect, True)
    bib = polyp([(-60, 182 + u * 0.6), (60, 182 + u * 0.6), (86, 232), (100, 330), (106, 450), (114, 540), (118, 680), (-118, 680), (-114, 540), (-106, 450), (-100, 330), (-86, 232)], 5)
    c.drawPath(bib, P(APRON))
    c.save(); c.clipPath(bib, skia.ClipOp.kIntersect, True)
    q = skia.Path(bib); q.offset(-12, 0); c.drawPath(op(bib, q, skia.PathOp.kDifference_PathOp), P(APRON_SH))        # the side away from the window
    c.drawLine(-60, 191 + u * 0.6, 60, 191 + u * 0.6, SP(APRON_LN, 2.4, 200))                                       # the bib's hem
    pk = skia.Path(); pk.moveTo(-52, 372); pk.lineTo(52, 372); pk.lineTo(52, 436); pk.quadTo(52, 452, 36, 452); pk.lineTo(-36, 452); pk.quadTo(-52, 452, -52, 436); pk.close()
    c.drawPath(pk, SP(APRON_LN, 3.0)); c.drawLine(-52, 380, 52, 380, SP(APRON_LN, 2.0, 180))                         # the pocket
    c.restore()
    for sx in (-1, 1):                                        # the straps run up over the shoulders to the hood
        st = polyp([(sx * 52, 186 + u * 0.6), (sx * 62, 186 + u * 0.6), (sx * 64, 132 + u), (sx * 54, 130 + u)], 1.5)
        c.drawPath(st, P(APRON))
    c.restore()


def _hood_neck(c, e, br, face_w):
    """the hood round her neck (its dark inside beside the neck, the two rims meeting in a V), the cream tee, the neck in the
    shade of her chin"""
    u = -2.4 * br
    inside = smooth_closed([(-62, 97 + u), (-34, 86), (34, 86), (62, 97 + u), (60, 110 + u), (24, 134 + u), (0, 158 + u), (-24, 134 + u), (-60, 110 + u)])
    c.drawPath(inside, P(HOOD_IN))
    tee = polyp([(-25, 126 + u), (25, 126 + u), (0, 156 + u)], 2); c.drawPath(tee, P(TEE))
    neck = smooth_closed([(-31, 60), (-32, 104), (-27, 126 + u), (0, 136 + u), (27, 126 + u), (32, 104), (31, 60)])
    c.drawPath(neck, P(SKIN))
    c.save(); c.clipPath(neck, skia.ClipOp.kIntersect, True)
    q = skia.Path(face_w); q.offset(0, 30); c.drawPath(q, P(SKIN_SH))                                              # the chin's shadow down the neck
    c.restore()
    for sx in (-1, 1):                                        # the hood's rims over the collar bones (rust, with the fold's shade under them)
        rim = smooth_closed([(sx * 90, 124 + u), (sx * 80, 106 + u), (sx * 62, 96 + u), (sx * 58, 107 + u), (sx * 23, 132 + u), (sx * 0.5, 156 + u), (sx * 6, 166 + u), (sx * 30, 160 + u), (sx * 58, 146 + u), (sx * 88, 134 + u)])
        sh_ = skia.Path(rim); sh_.offset(0, 7); c.drawPath(sh_, P(HOOD_SH))
        c.drawPath(rim, P(HOOD))
    return neck


def _light_cols(eve):
    """key (from screen left), fill shade (screen right), rim colours for late afternoon (eve 0) and evening (eve 1)"""
    key = mix((255, 196, 120), (255, 226, 176), eve); far = mix((24, 44, 78), (20, 26, 60), eve)
    rimw = mix((255, 206, 140), (150, 170, 230), eve); rimc = mix((120, 170, 190), (255, 214, 160), eve)
    return key, far, rimw, rimc


_LG = {}
_LIN = skia.SamplingOptions(skia.FilterMode.kLinear)


def _light_img(kind, light, eve):
    """the light across the figure as a small picture (gradients are slow to paint at full size every frame)"""
    key = (kind, round(light, 2), round(eve, 2))
    if key not in _LG:
        if len(_LG) > 60: _LG.clear()
        key_c, far, rimw, rimc = _light_cols(eve)
        S = skia.Surface(210, 248); cc = S.getCanvas(); cc.clear(0); cc.scale(0.25, 0.25); cc.translate(420, 200)
        K_ = lambda col, a_: skia.Color(int(col[0]), int(col[1]), int(col[2]), int(a_))
        if kind == 'body':
            sh = skia.GradientShader.MakeLinear([skia.Point(-190, 40), skia.Point(200, 110)], [K_(key_c, 86 * light), K_(key_c, 40 * light), K_(key_c, 0), K_(far, 96 * light)], [0, 0.3, 0.55, 1])
        else:
            sh = skia.GradientShader.MakeLinear([skia.Point(-260, 200), skia.Point(260, 300)], [K_(key_c, 70 * light), K_(key_c, 0), K_(far, 80 * light)], [0, 0.5, 1])
        cc.drawRect(skia.Rect(-420, -200, 420, 790), skia.Paint(Shader=sh))
        _LG[key] = S.makeImageSnapshot()
    return _LG[key]


def figure(c, e, ps=None, part='all', light=1.0, eve=0.0, chain_fn=None):
    """Nia from the front, in her units (see the module docstring)."""
    ps = ps or Pose(); br = ps.br; u = -2.4 * br
    Ar, Al = arm(ps, 'r'), arm(ps, 'l')
    M = skia.Matrix(); M.setRotate(ps.tilt, 0, 74); M.postTranslate(ps.hx, ps.hy - 1.3 * br)
    def tr(p):
        q = skia.Path(); p.transform(M, q); return q
    key, far, rimw, rimc = _light_cols(eve)
    at = skia.BlendMode.kSrcATop
    R = skia.Rect(-420, -200, 420, 790)
    if part in ('all', 'body'):
        bob = tr(bob_path(e)); torso = torso_path(br)
        slr, _ = _sleeve_path(Ar, br); sll, _ = _sleeve_path(Al, br)
        body = op(op(torso, slr), sll)
        c.saveLayer(R, None)
        c.drawPath(bob, P(HAIR))
        shaded(c, body, HOOD, HOOD_SH, sh=(-11, -3))
        c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
        for A in (Ar, Al):                                    # the cloth pulls from the armpit; a soft fold at the inside of each elbow
            sx = A['sx']; S, El = A['sh'], A['el']
            stroke(c, [(S[0] - sx * 34, S[1] + 62), (S[0] - sx * 20, S[1] + 92), (S[0] - sx * 26, S[1] + 126)], 3.0, HOOD_SH, 200)
            stroke(c, [(El[0] - sx * 30, El[1] - 26), (El[0] - sx * 12, El[1] - 14), (El[0] - sx * 2, El[1] + 6)], 3.0, HOOD_SH, 170)
        c.restore()
        _apron(c, torso, br)
        face0 = face_path(e); facew = tr(face0)
        neck = _hood_neck(c, e, br, facew)
        c.save(); c.concat(M); head(c, e, hair=(light <= 0)); c.restore()
        if light > 0:
            c.drawImageRect(_light_img('body', light, eve), R, _LIN, skia.Paint(BlendMode=at))
            # solid hair on top of the light (black hair does not go grey): the bob where the face, ears and neck do not cover it, then the cap and band
            ears = skia.Path()
            for sx in (-1, 1):
                ex_ = sx * (82 - 6.5 * e.yaw * sx); ew = 11 * (1 - 0.35 * max(0.0, e.yaw * sx)); ears.addOval(skia.Rect(ex_ - ew, -13, ex_ + ew, 36))
            ears = tr(ears)
            c.save(); c.clipPath(facew, skia.ClipOp.kDifference, True); c.clipPath(neck, skia.ClipOp.kDifference, True); c.clipPath(ears, skia.ClipOp.kDifference, True)
            c.clipPath(body, skia.ClipOp.kDifference, True)
            c.drawPath(bob, P(HAIR)); c.restore()
            c.save(); c.concat(M); cap = head_hair(c, e); glasses(c, e); c.restore()
            # rims on the OUTERMOST silhouette only, soft: warm window light on the screen left edges, the room's cool bounce on the right
            sil = op(op(op(op(op(body, neck), bob), facew), ears), skia.Path().addRect(skia.Rect(-70, 40, 70, 140)))   # the last one closes the gaps beside her neck: rims belong on the outer edge only
            rs_ = skia.GradientShader.MakeLinear([skia.Point(-200, 0), skia.Point(200, 0)],
                                                 [skia.Color(int(rimw[0]), int(rimw[1]), int(rimw[2]), int(240 * light)), skia.Color(int(rimw[0]), int(rimw[1]), int(rimw[2]), int(150 * light)),
                                                  skia.Color(int(rimw[0]), int(rimw[1]), int(rimw[2]), 0), skia.Color(int(rimc[0]), int(rimc[1]), int(rimc[2]), 0), skia.Color(int(rimc[0]), int(rimc[1]), int(rimc[2]), int(110 * light))],
                                                 [0, 0.25, 0.46, 0.6, 1])
            c.save(); c.clipPath(sil, skia.ClipOp.kIntersect, True)
            for w_, al_ in ((9.0, 0.22), (5.0, 0.36), (2.4, 0.6)):   # a soft edge without a blur (blurs are slow when the camera is close)
                c.drawPath(sil, skia.Paint(AntiAlias=True, Shader=rs_, Style=skia.Paint.kStroke_Style, StrokeWidth=w_, Alphaf=al_, BlendMode=at))
            c.restore()
        c.restore()
    if part in ('all', 'arms'):
        c.saveLayer(R, None)
        cf = chain_fn or _chain_fn()
        for key_, A in (('l', Al), ('r', Ar)):
            if part == 'arms' and A['flat'] < 0.5 and A['wr'][1] > BENCH_Y - 30 and key_ == 'l': continue     # an arm hanging behind the bench is hidden by it (the 'body' pass drew its sleeve)
            sx = A['sx']; side = R_SIDE if key_ == 'r' else L_SIDE
            cur, spr = _hand_curls(ps, key_, A)
            ky = lerp(1.0, BENCH_KY, A['flat'])
            fore = _fore_path(A)
            wr = A['wr']
            if A['flat'] > 0.02 and not NO_SHADOW:            # the hand's soft contact shadow on the bench
                hp = hand_pt(wr, A['ang'], side, HS, (44, 0), ky)
                soft_oval(c, skia.Rect(hp[0] - 78, hp[1] - 30 * ky - 14, hp[0] + 84, hp[1] + 62 * ky + 8), (6, 10, 22), 120 * A['flat'])
            # the hand: the one hand model; lying on the bench it is seen from above and in front, so it is foreshortened like the bench top
            def hand_():
                draw_hand(c, wr, A['ang'], side, HS, cur, spr, ky=ky)
            if A['flat'] > 0.5:                               # the forearm comes DOWN onto a hand lying on the bench
                hand_(); shaded(c, fore, SKIN, SKIN_SH, sh=(-9, -2))
            else:                                             # the forearm runs into the back of the hand: one flat patch over the wrist, no seam, no ball
                shaded(c, fore, SKIN, SKIN_SH, sh=(-9, -2)); hand_()
                ca_, sa_ = math.cos(A['ang']), math.sin(A['ang']); fa_ = math.atan2(wr[1] - A['el'][1], wr[0] - A['el'][0])
                patch = limb([(wr[0] - math.cos(fa_) * 16, wr[1] - math.sin(fa_) * 16), wr, (wr[0] + ca_ * 9 * HS, wr[1] + sa_ * 9 * HS)], [45, 47.5, 49])
                c.drawPath(patch, P(SKIN))
            if key_ == 'r' and ps.chain and ps.hold > 0.6:    # the chain: pinched under the thumb's pad on the side of the index finger, it hangs down over the backs of the fingers
                pp = pinch_point(ps); a_ = sm((ps.hold - 0.6) / 0.25)
                if a_ < 0.995: c.saveLayerAlpha(skia.Rect(pp[0] - 160, pp[1] - 30, pp[0] + 160, pp[1] + ps.chain_len + 30), int(255 * a_))
                _held_chain(c, cf, pp, ps.chain_len, ps.sway, HS / 1.6, _sway_speed(ps))
                if a_ < 0.995: c.restore()
                tt = hand_pt(wr, A['ang'], side, HS, thumb_tip(cur[0]))
                c.save(); cp = skia.Path(); cp.addCircle(tt[0], tt[1], 9.0 * HS); c.clipPath(cp, skia.ClipOp.kIntersect, True)   # the thumb's tip lies ON the chain
                hand_()
                c.restore()
            sl, q = _sleeve_path(A, br)
            # the lower sleeve and its bunched cuff over the forearm
            El = A['el']; d = (wr[0] - El[0], wr[1] - El[1]); L_ = math.hypot(*d) or 1; ud = (d[0] / L_, d[1] / L_)
            c.save()
            low = limb([(El[0] - ud[0] * 8, El[1] - ud[1] * 8), El, (lerp(El[0], q[0], 0.6), lerp(El[1], q[1], 0.6)), q], [110, 110, 110, 110])
            c.clipPath(low, skia.ClipOp.kIntersect, True)     # the sleeve from the elbow to the cuff lies OVER the forearm: the same shape and shade as the body pass drew
            shaded(c, sl, HOOD, HOOD_SH, sh=(-11, -3))
            c.restore()
            cuff = limb([(q[0] - ud[0] * 12, q[1] - ud[1] * 12), q, (q[0] + ud[0] * 12, q[1] + ud[1] * 12)], [70, 76, 68])
            shaded(c, cuff, HOOD, HOOD_SH, sh=(-9, -3))
            nrm = (-ud[1], ud[0])
            for j in (-1, 1):
                p0 = (q[0] + ud[0] * 4 * j + nrm[0] * 28, q[1] + ud[1] * 4 * j + nrm[1] * 28); p1 = (q[0] + ud[0] * 4 * j - nrm[0] * 28, q[1] + ud[1] * 4 * j - nrm[1] * 28)
                c.drawLine(*p0, *p1, SP(HOOD_SH, 2.4, 190))
        if light > 0:
            c.drawImageRect(_light_img('arms', light, eve), R, _LIN, skia.Paint(BlendMode=at))
        c.restore()


# ====================================================================================================== framings
def to_frame(shot):
    """(scale, ox, oy): her origin lands at (ox, oy) in the 1920x1080 frame"""
    if shot == 'close': return (2.5, 960.0, 480.0)            # head and shoulders
    return (1.12, 960.0, 218.0)                               # waist up behind the bench; BENCH_Y lands at y = 744


def place(c, shot):
    s, ox, oy = to_frame(shot); c.translate(ox, oy); c.scale(s, s)


# ====================================================================================================== hand inserts (frame px)
def warm_paint(light=1.0, eve=0.0):
    """the lab's light as a colour filter on a layer (no extra pass): a little toward the warm window light, or the lamps"""
    k = 0.10 * light; col = mix((255, 196, 120), (255, 226, 176), eve)
    m = [1 - k, 0, 0, 0, col[0] * k / 255, 0, 1 - k, 0, 0, col[1] * k / 255, 0, 0, 1 - k, 0, col[2] * k / 255, 0, 0, 0, 1, 0]
    return skia.Paint(ColorFilter=skia.ColorFilters.Matrix(m))


def hand_top(c, wrist, ang, side, s, curls, spread, hgt=0.0, light=1.0, eve=0.0, shadow=True, fore=900.0, bend=0.0, over=None):
    """Nia's hand from the back (the one hand model) with her wrist and bare forearm running out of frame, the pushed up
    rust sleeve further up. hgt 0..1: how far it is above the surface (the soft shadow spreads and slides away);
    shadow=False for a hand in mid air in front of a far background. over(c): drawn on top of the hand but UNDER the thumb's
    tip (a chain held under the thumb)."""
    wx, wy = wrist; ca, sa = math.cos(ang), math.sin(ang); k = s / 1.6; n = (-sa, ca)
    el = (wx - ca * fore + n[0] * bend, wy - sa * fore + n[1] * bend)
    fl = FORE * k * 0.98                                       # the forearm's length at this scale; the cuff sits a third of the way down from the elbow
    def along(d_, off=0.0):
        u_ = min(1.0, d_ / max(1.0, fore)); return (lerp(wx, el[0], u_) + n[0] * off, lerp(wy, el[1], u_) + n[1] * off)
    arm_p = limb([(wx + ca * 6 * s, wy + sa * 6 * s), along(10 * s), along(fl * 0.5), along(fl * 0.8), along(max(fl, fore))], [47 * k, 46 * k, 56 * k, 61 * k, 64 * k])
    dark = (6, 10, 22)
    xs = [wx + ca * 110 * s, wx - ca * 60 * s, el[0]]; ys = [wy + sa * 110 * s, wy - sa * 60 * s, el[1]]
    B = skia.Rect(min(xs) - 70 * s, min(ys) - 70 * s, max(xs) + 80 * s, max(ys) + 80 * s); B.intersect(skia.Rect(-80, -80, 2000, 1160))
    if shadow and not NO_SHADOW:
        sig = 5.0 + 13.0 * hgt
        c.saveLayer(B, skia.Paint(ImageFilter=skia.ImageFilters.Blur(sig, sig), Color=skia.Color(255, 255, 255, int(140 - 50 * hgt))))
        c.translate(-(5 + 30 * hgt), 7 + 40 * hgt)             # the window is on screen left... its light throws the shadow toward the right; the lamps above throw it down
        c.translate(2 * (5 + 30 * hgt), 0)
        draw_hand(c, (wx, wy), ang, side, s, curls, spread, nails=False, cols=dict(skin=dark, shade=dark, hi=dark), creases=False)
        c.drawPath(arm_p, P(dark))
        c.restore()
    c.saveLayer(B, warm_paint(light, eve) if light > 0 else None)
    shaded(c, arm_p, SKIN, SKIN_SH, sh=(-9 * k, -2 * k))
    draw_hand(c, (wx, wy), ang, side, s, curls, spread)
    q0 = along(15 * s); q1 = (wx + ca * 7 * s, wy + sa * 7 * s)                                         # the forearm runs smoothly into the back of the hand: one flat patch over the wrist, no seam
    c.drawPath(polyp([(q0[0] + n[0] * 22.6 * k, q0[1] + n[1] * 22.6 * k), (q1[0] + n[0] * 23.6 * k, q1[1] + n[1] * 23.6 * k), (q1[0] - n[0] * 23.6 * k, q1[1] - n[1] * 23.6 * k), (q0[0] - n[0] * 21.0 * k, q0[1] - n[1] * 21.0 * k)], 2.0), P(SKIN))
    if over is not None:
        over(c)
        tt = hand_pt(wrist, ang, side, s, thumb_tip(curls[0]))
        c.save(); cp = skia.Path(); cp.addCircle(tt[0], tt[1], 9.0 * s); c.clipPath(cp, skia.ClipOp.kIntersect, True)
        draw_hand(c, (wx, wy), ang, side, s, curls, spread)
        c.restore()
    if fore > fl * 0.66:                                      # the pushed up sleeve and its bunched cuff
        q = along(fl * 0.7); q2 = along(max(fl * 1.4, fore) if fore > fl else fore)
        sl = limb([along(fl * 0.66), q, along(min(fore, fl * 0.95)), q2], [66 * k, 72 * k, 76 * k, 82 * k])
        shaded(c, sl, HOOD, HOOD_SH, sh=(-11 * k, -3 * k))
        cuff = limb([along(fl * 0.63), along(fl * 0.7), along(fl * 0.77)], [70 * k, 77 * k, 70 * k]); shaded(c, cuff, HOOD, HOOD_SH, sh=(-9 * k, -3 * k))
        for j in (-1, 1):
            p0 = along(fl * 0.7 + 4 * k * j, 28 * k); p1 = along(fl * 0.7 + 4 * k * j, -28 * k); c.drawLine(*p0, *p1, SP(HOOD_SH, 2.4 * k, 190))
    c.restore()


def pinch_wrist(tip, ang, side, s, curls=PINCH, spread=PINCH_SPREAD):
    """the wrist point that puts the pinch on tip"""
    p = hand_pt((0.0, 0.0), ang, side, s, pinch_uv(curls, spread)); return (tip[0] - p[0], tip[1] - p[1])


def pinch_hand(c, tip, ang=math.pi / 2, s=3.0, side=R_SIDE, open_=0.0, chain_len=None, sway=0.0, light=1.0, eve=0.0, shadow=False, hgt=0.4, fore=900.0, bend=0.0, chain_fn=None, tail=False):
    """her right hand hanging from above (ang = 90 degrees: the fingers point down, the back of the hand to the camera) with the
    chain pinched at tip under the thumb's pad against the side of the index finger. Draw it AFTER the chain (glass.py's
    cylinder gives the point as G.hold), or pass chain_len to have the chain drawn here. open_ 0..1: thumb and finger let go.
    Returns the wrist."""
    cur = tuple(lerp(a, b, sm(open_)) for a, b in zip(PINCH, (0.3, 0.3, 0.62, 0.68, 0.72))); spr = lerp(PINCH_SPREAD, 0.3, sm(open_))
    w = pinch_wrist(tip, ang, side, s, PINCH, PINCH_SPREAD)
    ov = None
    if chain_len is not None:
        cf = chain_fn or _chain_fn(); k = s / 1.6
        def ov(cc):
            if cf is glass_chain: cf(cc, tip, chain_len, sway, 0.62 * k)
            else: cf(cc, tip, chain_len, sway, k)
            if tail:
                ca, sa = math.cos(ang), math.sin(ang)
                stroke(cc, [tip, (tip[0] - ca * 14 * k + sa * 6 * k, tip[1] - sa * 14 * k - ca * 6 * k), (tip[0] - ca * 20 * k + sa * 16 * k, tip[1] - sa * 20 * k - ca * 16 * k)], 3.0 * k, GOLD)
    hand_top(c, w, ang, side, s, cur, spr, hgt=hgt, light=light, eve=eve, shadow=shadow, fore=fore, bend=bend, over=ov)
    return w


CYL_GRIP = (0.25, 0.42, 0.5, 0.86, 0.9)                       # thumb on one side of the slim tube, the side of the index finger on the other; ring and little finger folded


def _cyl_curls(tube_units):
    """the thumb's curl that leaves a gap of tube_units between its pad and the side of the index finger (hand units)"""
    edge = BH.FINGERS[0][0] + BH.FINGERS[0][3] * 0.5
    want = edge + tube_units - 2.2 + 6.2                      # the thumb's centre line: its pad overlaps the glass by about 2 units
    lo, hi = 0.05, 0.6
    for _ in range(24):
        m = (lo + hi) / 2
        if thumb_tip(m)[1] > want: lo = m
        else: hi = m
    tc = (lo + hi) / 2
    return (tc,) + CYL_GRIP[1:], (thumb_tip(tc)[0] - 3.0, edge + tube_units / 2 + 0.4)


def hold_cyl(c, top, s=3.0, tube_w=40.0, side=R_SIDE, open_=0.0, lift=0.0, light=1.0, eve=0.0, fore=900.0, bend=0.0, grip_down=None):
    """her right hand from above (fingers down, the back of the hand to the camera) holding a slim 10 mL cylinder near its top
    between the thumb's pad and the side of her index finger. top = the middle of the tube's mouth, tube_w = the tube's outer
    width in px (the thumb opens to fit it). Draw it AFTER the cylinder: the index finger lies against one wall, the thumb's pad
    overlaps the other, the glass shows between them and runs on below the hand. open_ 0..1: the thumb lets go;
    lift: px the hand has risen after letting go. Returns the wrist."""
    ang = math.pi / 2
    grip, uv = _cyl_curls(tube_w / s)
    cur = tuple(lerp(a, b, sm(open_)) for a, b in zip(grip, (max(0.05, grip[0] - 0.16), 0.3, 0.36, 0.7, 0.74)))
    gd = (16.0 * s / 3.0) if grip_down is None else grip_down
    g = hand_pt((0.0, 0.0), ang, side, s, uv)
    w = (top[0] - g[0] - 4.0 * s * sm(open_) * (-side), top[1] + gd - g[1] - lift)
    hand_top(c, w, ang, side, s, cur, lerp(0.18, 0.3, sm(open_)), hgt=0.4, light=light, eve=eve, shadow=False, fore=fore, bend=bend)
    return w


def flat_hand(c, wrist, ang=math.pi / 2, side=L_SIDE, s=3.0, press=0.0, hgt=0.0, light=1.0, eve=0.0, fore=900.0, bend=0.0, shadow=True):
    """a flat hand seen from straight above (steadying the box, pressing the lid shut: press 0..1 flattens the fingers)"""
    cur = tuple(lerp(a, b, press) for a, b in zip((0.16, 0.14, 0.16, 0.2, 0.26), BH.FLAT['curls']))
    hand_top(c, wrist, ang, side, s, cur, lerp(0.38, 0.5, press), hgt=hgt, light=light, eve=eve, shadow=shadow, fore=fore, bend=bend)


# ====================================================================================================== gate samples
def gate_samples():
    """every pose and expression the video may use: (name, kind, draw(c), joints [(x, y)...] in the sample's 1200 x 1200 frame,
    rig dict or None). kind 'fig' = Nia herself (the body must be ONE region), 'hand' = a hand insert (hand, wrist and
    forearm must be ONE region)."""
    out = []
    S_, OX, OY = 1.2, 600.0, 330.0
    def fig(name, e, ps):
        def d(c):
            c.save(); c.translate(OX, OY); c.scale(S_, S_); figure(c, e, ps, light=0); c.restore()
        J = [(0, 100), (0, 60)]
        for k in ('r', 'l'):
            A = arm(ps, k); J += [A['sh'], A['el'], A['wr']]
            q = (lerp(A['el'][0], A['wr'][0], 0.3), lerp(A['el'][1], A['wr'][1], 0.3)); J.append(q)
        J = [(OX + S_ * x, OY + S_ * y) for x, y in J]
        out.append((name, 'fig', d, J, dict(r=arm(ps, 'r'), l=arm(ps, 'l'), ps=ps, e=e)))
    for nm in EXPR: fig('face_' + nm, expr(nm), Pose())
    for yw in (-1.0, -0.5, 0.5, 1.0): fig('yaw%+.1f' % yw, expr('neutral', yaw=yw), Pose(tilt=4 * yw, hx=3 * yw))
    for lid in (0.0, 0.5): fig('blink%.1f' % lid, expr('neutral', lid=lid), Pose())
    for tk in (0.3, 0.7, 1.0): fig('talk%.1f' % tk, expr('neutral', talk=tk, jaw=tk), Pose())
    for br in (0.0, 0.5, 1.0): fig('breath%.1f' % br, expr('neutral'), Pose(br=br, hold=1.0))
    for i in range(21):
        h = i / 20.0; fig('hold%.2f' % h, expr('neutral'), Pose(hold=h, br=0.5))
    for i in range(11):
        r = i / 10.0; fig('rest_l%.1f' % r, expr('neutral'), Pose(rest_l=r))
    for lf in (0.5, 1.0):
        for sw in (-1.0, 1.0): fig('lift%.1f_sway%+.0f' % (lf, sw), expr('think'), Pose(hold=1.0, lift=lf, sway=sw, drift=sw))
    fig('hold_nochain', expr('doubt'), Pose(hold=1.0, chain=False)); fig('both_hang', expr('relief'), Pose(rest_l=0.0, hold=0.0, tilt=-3))
    def hnd(name, fn, J):
        out.append((name, 'hand', fn, J, None))
    for op_ in (0.0, 0.5, 1.0):
        def d(c, op_=op_): pinch_hand(c, (600, 760), s=3.0, open_=op_, chain_len=300, fore=900)
        w = pinch_wrist((600, 760), math.pi / 2, R_SIDE, 3.0); hnd('pinch_open%.1f' % op_, d, [w, (w[0], w[1] - 60)])
    for a_ in (60, 120):
        def d(c, a_=a_): pinch_hand(c, (600, 700), ang=math.radians(a_), s=3.0, chain_len=300, fore=900, shadow=True, hgt=0.5)
        w = pinch_wrist((600, 700), math.radians(a_), R_SIDE, 3.0); hnd('pinch_ang%d' % a_, d, [w])
    for op_ in (0.0, 0.5, 1.0):
        def d(c, op_=op_): hold_cyl(c, (600, 700), s=3.0, tube_w=40.0, open_=op_, lift=40 * op_)
        hnd('cyl_open%.1f' % op_, d, [])
    for pr in (0.0, 1.0):
        def d(c, pr=pr): flat_hand(c, (600, 500), math.radians(90), L_SIDE, 3.0, press=pr)
        hnd('flat%.0f' % pr, d, [(600, 500), (600, 440)])
    return out
