"""Story beats hook, s1 and s2 of yt-apbio-03-carbohydrates: Sam, lost in the forest (always from the front, close or
medium close, sitting against the big trunk; NO hand is shown anywhere: the inserts show his daypack and the wrapper), and the inside views (his blood vessel,
the starch chain cut by enzymes, the intestinal wall). SCENES: hook, s1, s2.
Hard cuts between shots; a slow continuous push on every shot (z grows about 0.03); the film finish on every frame; the
first frame of the video is the story itself. Every sugar, water molecule and enzyme comes from sugar.py.
Sam is one figure at one place: he is drawn in the scene coordinates of places.behind_sam at (960, 470) with cast.S_MED,
and the camera does the framing (medium close z 1.0 to 1.08, a hump of moss and ferns in front of him is the bottom edge, his eyes
near y 520; close z about 1.6, his head about 620 px tall, the same picture as cast.sam_close).

DIRECTOR'S SHOT LIST (beat: time, shot)
hook  0.0   SAM medium close against the trunk: eyes down, tired; they come up and search the forest left, then right
      4.0   SAM close: "wrong fork" (eyes left, right), "cold night" (head back on the bark, eyes closing), then down
      9.3   INSERT from above, no hand: his small slate blue daypack on the moss, its zip open on an empty inside, the
            torn empty cracker wrapper and crumbs beside it; a breath of wind lifts the torn flap and rolls one crumb
      15.2  SAM close: eyes down at his stomach, then up; the brows knit on "strange"; his eyes go up the trunk
      20.5  HIS VIEW up the trunks: a window opens in the nearest trunk, green rings stack up in it, pill "glucose"
      25.9  SAM medium close on the left, a round card on the right: one glucose ring, "glucose"; his eyes drop to
            his own body on "his body"
      30.0  SAM close: his eyes go up along the trunk beside him, the head tips back, the brows knit on "wood"
      33.8  THE COMPARISON (not the forest floor now): two dark cards over the out of focus floor; left a cracker with
            its chain under it, right (on "The wood") a bark covered piece of log with its chain; on "ONE" one bond
            lights on each chain (amber, teal); handwritten "one bond"
s1    249.4 SAM close, breathing, one blink; at 252.2 a round lens opens at his neck and at 253.2 grows to the frame
      253.9 INSIDE A BLOOD VESSEL: red blood cells drift past, green glucose rings ride in the plasma
      258.4 the camera rises to the vessel wall: rings leave through it into the brain, card "brain: about 120 g of
            glucose a day"
      266.2 SAM close, worried; on 'crackers' his eyes drop to the moss beside him | 269.2 INSERT: the empty wrapper
            on the moss, closer than in the hook (the daypack at the edge of the frame)
s2    452.6 INSERT (warm morning), no hand: the two crackers on the wrapper opened flat on the moss, pill "this morning";
            a card opens with a chain already drawing in it, then "starch" is written under it
      462.2 INSIDE: a long chain; lilac enzymes seat on bonds INSIDE the chain, a water molecule goes into each, the
            chain comes apart into pairs and short pieces
      468.1 THE INTESTINAL WALL: enzymes on the wall cut the pairs into single rings; from 472.4 the single rings pass
            through the wall cells into the red vessel under them and ride away
"""
import sys, math
sys.path[:0] = ['/home/claude/lv_b03', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import numpy as np
import skia
import kit as K
from kit import C, P, SP, sm, W, H, text, blur, AMBER, CREAM
from base import cue, cues, ww, ua, hw, fin
from fin import finish, rr, poly, mixc, lgrad
import places as PL
import cast as CA
from cast import E
import sugar as SG

REC = None                                                   # a gate may set this to a list: every Sam pose drawn is appended
INK = (16, 20, 36)                                           # the fill of every story card and pill
ARMF = dict(day=(112, 44, 22), morning=(140, 58, 26), dusk=(40, 28, 48))
SCREEN, PLUS = skia.BlendMode.kScreen, skia.BlendMode.kPlus
SAMX, SAMY = 960.0, 430.0                                    # where Sam sits (scene coordinates of behind_sam)


def lerp(a, b, u): return a + (b - a) * u


def kf(t, keys):
    """a value (number or tuple) that eases between keys [(time, value), ...]"""
    if t <= keys[0][0]: return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t < t1:
            u = sm((t - t0) / (t1 - t0))
            return tuple(lerp(a, b, u) for a, b in zip(v0, v1)) if isinstance(v0, tuple) else lerp(v0, v1, u)
    return keys[-1][1]


def bump(t, t0, up=0.3, hold=0.5, down=0.5):
    return sm((t - t0) / up) * (1 - sm((t - t0 - up - hold) / down))


def blinks(t, times):
    """lid factor 1 .. 0 .. 1 for blinks at the given times (closing 0.07 s, shut 0.03 s, opening 0.14 s)"""
    v = 1.0
    for b in times:
        d = t - b
        if 0 <= d < 0.07: v = min(v, 1 - d / 0.07)
        elif d < 0.10 and d >= 0.07: v = 0.0
        elif 0.10 <= d < 0.24: v = min(v, sm((d - 0.10) / 0.14))
    return v


def face(t, bl=(), **tr):
    """Sam's expression from tracks: each field is a constant or a key list for kf; bl = blink times"""
    e = E()
    for k, v in tr.items():
        setattr(e, k, kf(t, v) if isinstance(v, list) else v)
    e.lid = e.lid * blinks(t, bl)
    return e


def card(c, x0, y0, x1, y1, a=1.0, rim=CREAM, r=28, notch=None):
    """an opaque dark story card with a thin rim and a soft shadow; notch = (x, y) the tip of a small pointer below it"""
    if a <= 0.01: return
    c.saveLayerAlpha(skia.Rect(x0 - 50, y0 - 50, x1 + 50, y1 + 110), int(255 * min(1, a)))
    p = skia.Path(); p.addRRect(rr(x0, y0, x1, y1, r))
    if notch is not None:
        n = skia.Path(); n.moveTo(notch[0] - 26, y1 - 2); n.lineTo(notch[0] + 26, y1 - 2); n.lineTo(notch[0], notch[1]); n.close()
        p = skia.Op(p, n, skia.PathOp.kUnion_PathOp)
    c.save(); c.translate(6, 10); c.drawPath(p, P((4, 8, 6), 120, MaskFilter=blur(14))); c.restore()
    c.drawPath(p, P(INK))
    c.drawPath(p, SP(rim, 3.5, 200))
    c.restore()


def pill(c, s, cx, cy, col, size=44, a=1.0):
    """kit's pill, made opaque (a story pill sits over a busy picture)"""
    if a <= 0.01: return
    w = K.width(s, size, 'bold') + 52; h = size * 1.6
    c.saveLayerAlpha(skia.Rect(cx - w / 2 - 30, cy - h / 2 - 30, cx + w / 2 + 30, cy + h / 2 + 40), int(255 * min(1, a)))
    c.drawRRect(rr(cx - w / 2 + 4, cy - h / 2 + 7, cx + w / 2 + 4, cy + h / 2 + 7, h / 2), P((4, 8, 6), 110, MaskFilter=blur(9)))
    c.drawRRect(rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, h / 2), P(INK))
    c.drawRRect(rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, h / 2), SP(col, 3.5))
    text(c, s, cx, cy + size * 0.36, size, CREAM, 1.0, 'bold', 'center')
    c.restore()


def grade(look):
    return PL.LOOKS[look]['grade']


# ====================================================================================================== Sam's shots
_LIP = {}
LIP_FERNS = [(1, 540, 880, 0.66), (5, 1396, 874, 0.7), (2, 250, 862, 0.5), (6, 1700, 858, 0.52), (4, 770, 930, 0.42), (0, 1190, 936, 0.38), (3, 1010, 960, 0.3)]


def _lip_pic(look):
    """a low hump of moss across the bottom of the medium close shot (scene coordinates of behind_sam): Sam sits behind it,
    so the frame never shows the plain lower part of his jacket"""
    if look in _LIP: return _LIP[look]
    pal = PL.LOOKS[look]; mo = pal['moss']; rs = np.random.default_rng(17)
    rec = skia.PictureRecorder(); c = rec.beginRecording(skia.Rect(-400, 700, W + 400, 1300))
    xs = [-400.0]
    while xs[-1] < W + 400: xs.append(xs[-1] + rs.uniform(110, 300))
    top = [872 - 34 * (min(1.0, abs(x - 960) / 900.0) ** 1.4) + 13 * math.sin(x / 173.0 + 1.0) + rs.uniform(-8, 8) for x in xs]   # a little higher toward the sides
    edge = skia.Path(); edge.moveTo(xs[0], 1300); edge.lineTo(xs[0], top[0])
    for i in range(1, len(xs)):
        d = (xs[i] - xs[i - 1]) * 0.42
        edge.cubicTo(xs[i - 1] + d, top[i - 1], xs[i] - d, top[i], xs[i], top[i])                                # soft uneven cushions
    edge.lineTo(xs[-1], 1300); edge.close()
    mo = tuple(mixc(mixc(m, pal['fog'], 0.10), (20, 40, 30), 0.16) for m in mo)                                  # nearer than Sam and in the trunk's shade
    c.save(); c.translate(0, -10); c.drawPath(edge, P((14, 20, 12), 130, MaskFilter=blur(12))); c.restore()      # the hump's own shade on what is behind it
    c.drawPath(edge, P(mo[0]))
    c.save(); c.clipPath(edge, True)
    for k in range(26):                                       # cushions in the two other tones
        x = rs.uniform(-300, W + 300); y = rs.uniform(880, 1060); r = rs.uniform(70, 170)
        c.drawPath(PL.blob(rs, x, y, r, r * rs.uniform(0.3, 0.5), 9, 0.25), P(mo[2] if k % 2 else mo[1], 150 if k % 2 else 130))
    c.save(); c.translate(-5, 8); c.drawPath(edge, SP(mixc(mo[1], (236, 250, 190), 0.2), 8, 110)); c.restore()   # light along the top of the hump
    lite, dark = skia.Path(), skia.Path()
    for k in range(240):                                      # tiny moss shoots
        x = rs.uniform(-300, W + 300); y = rs.uniform(868, 1080); r = rs.uniform(4, 7.5); pth = lite if rs.random() < 0.55 else dark
        for q in range(4):
            a = q * math.pi / 4 + rs.uniform(0, 0.6); pth.moveTo(x - r * math.cos(a), y - r * math.sin(a) * 0.6); pth.lineTo(x + r * math.cos(a), y + r * math.sin(a) * 0.6)
    c.drawPath(dark, SP(mixc(mo[2], (0, 0, 0), 0.1), 2.0, 120)); c.drawPath(lite, SP(mixc(mo[1], (240, 255, 190), 0.15), 2.0, 130))
    for (x, y, ln, ro) in ((690, 922, 30, -18), (1262, 915, 26, 24), (420, 930, 28, 8), (1560, 934, 30, -30)):   # a few fallen leaves on it
        lc = pal['leaf']
        c.save(); c.translate(x, y); c.rotate(ro); c.scale(1.0, 0.5)
        lf = skia.Path(); lf.moveTo(-ln, 0); lf.cubicTo(-ln * 0.4, -ln * 0.62, ln * 0.5, -ln * 0.5, ln, 0); lf.cubicTo(ln * 0.5, ln * 0.5, -ln * 0.4, ln * 0.62, -ln, 0); lf.close()
        c.save(); c.translate(3, 6); c.drawPath(lf, P((10, 20, 10), 90, MaskFilter=blur(3))); c.restore()
        c.drawPath(lf, P(lc[1])); c.save(); c.clipPath(lf, True); c.drawRect(skia.Rect(-ln, -ln, ln, 0), P(lc[0])); c.restore()
        c.drawLine(-ln * 1.2, 0, ln * 0.9, 0, SP(mixc(lc[1], (0, 0, 0), 0.25), 2.0))
        c.restore()
    c.drawRect(skia.Rect(-400, 960, W + 400, 1300), P(mixc(mo[2], (0, 0, 0), 0.25), 90, MaskFilter=blur(40)))    # it darkens toward the camera
    c.restore()
    _LIP[look] = rec.finishRecordingAsPicture()
    return _LIP[look]


def fore_lip(c, t, look='day', z=1.0, px=0.0, py=0.0, life=1.0):
    """the moss hump with small ferns in FRONT of Sam in the medium close shot (call after draw_sam, before the front part
    of places.behind_sam); its top edge is near scene y 860"""
    pal = PL.LOOKS[look]
    PL.subject(c, 'behind_sam', z, px, py, 1.06)
    for (i, x, y, sc) in LIP_FERNS[:4]: PL.draw_clump(c, PL.clump(i), x, y, sc, t + 3.0 * i, (mixc(pal['fern'][0], pal['fern'][1], 0.35), mixc(pal['fern'][1], (0, 0, 0), 0.15)), sway=life)
    c.drawPicture(_lip_pic(look))
    for (i, x, y, sc) in LIP_FERNS[4:]: PL.draw_clump(c, PL.clump(i), x, y, sc, t + 3.0 * i, pal['fern'], sway=life)
    c.restore()


def falling_leaf(c, t, t0, x, y0=-40.0, y1=1000.0, dur=6.0, size=36.0, look='day', seed=0.0):
    """one leaf coming down through the still air: it slips from side to side and turns over as it falls"""
    u = (t - t0) / dur
    if u < 0 or u > 1: return
    lc = PL.LOOKS[look]['leaf']
    y = lerp(y0, y1, u) + 10 * math.sin(u * 15 + seed)
    sw = math.sin(u * 2 * math.pi * 2.6 + seed)
    xx = x + 46 * sw + 30 * u
    c.save(); c.translate(xx, y); c.rotate(28 * math.cos(u * 2 * math.pi * 2.6 + seed) + 20 * seed)
    c.scale(1.0, 0.35 + 0.65 * abs(math.cos(u * 9.0 + seed)))                                                    # it turns over
    lf = skia.Path(); lf.moveTo(-size, 0); lf.cubicTo(-size * 0.4, -size * 0.62, size * 0.5, -size * 0.5, size, 0); lf.cubicTo(size * 0.5, size * 0.5, -size * 0.4, size * 0.62, -size, 0); lf.close()
    c.drawPath(lf, P(lc[1]))
    c.save(); c.clipPath(lf, True); c.drawRect(skia.Rect(-size, -size, size, 0), P(lc[0])); c.restore()
    c.drawLine(-size * 1.25, 0, size * 0.9, 0, SP(mixc(lc[1], (0, 0, 0), 0.25), 2.2))
    c.restore()


def sam_shot(c, t, ta, tb, e, close=False, look='day', light=None, px=0.0, py=None, z0=None, dz=0.03, over=None, tag='sam', drop=0.0, leaf=None):
    """Sam against the big trunk. close=False: medium close (z 1.0; he sits behind a low hump of moss and ferns, which
    is the bottom edge of the frame); close=True: z about 1.6. A slow push of dz over the shot. drop: his shoulders sink
    (an out breath; about 2.6 sheet units per 1). leaf = (start time, screen x): one leaf falls through the medium shot.
    over(c, anchors) draws cards before the finish. Returns his anchors ON SCREEN."""
    u = (t - ta) / max(0.1, tb - ta)
    z = (z0 if z0 is not None else (1.6 if close else 1.0)) + dz * u
    if py is None: py = -38.0 if close else -92.0
    light = light or CA.DAY
    life = 1.0 if close else 1.7                              # the ferns sway a little more in the wider shot
    br = CA.breath(t) - drop
    if REC is not None: REC.append((tag, dict(e=e, br=br, close=close)))
    PL.behind_sam(c, t, look, z, px, py, part='back', life=life)
    if leaf is not None and not close: falling_leaf(c, t, leaf[0], leaf[1], look=look, seed=leaf[1] * 0.01)
    PL.subject(c, 'behind_sam', z, px, py)
    sh = skia.Path(); sh.addOval(skia.Rect(SAMX - 120, SAMY - 190, SAMX + 215, SAMY + 170)); sh.addRect(skia.Rect(SAMX - 370, SAMY + 170, SAMX + 480, SAMY + 800))
    c.drawPath(sh, P((24, 16, 12), 80, MaskFilter=blur(40)))                        # his soft shadow on the bark behind him (the light comes from the upper left)
    an = CA.draw_sam(c, SAMX, SAMY, CA.S_MED, e, light, t, auto_blink=False, br=br)
    for sx in (-1, 1):                                        # the fold where each arm hangs beside the chest (the bust has no drawn arms)
        y0 = SAMY + 1.5 * (268 - 2.6 * br)
        ln = skia.Path(); ln.moveTo(SAMX + sx * 262, y0); ln.cubicTo(SAMX + sx * 250, y0 + 90, SAMX + sx * 262, y0 + 240, SAMX + sx * 254, y0 + 520)
        c.drawPath(ln, SP(ARMF.get(look, ARMF['day']), 7, 150))
    c.restore()
    if not close: fore_lip(c, t, look, z, px, py, life)
    PL.behind_sam(c, t, look, z, px, py, part='front', fin=False, life=life)
    out = {k: PL.to_screen('behind_sam', v[0], v[1], z, px, py) for k, v in an.items()}
    out['z'] = z
    if over is not None: over(c, out)
    return out


# ====================================================================================================== small things
def _scallop(size, n=7):
    """a cracker's outline: a square with n round scallops on every side"""
    h = size / 2; r = size / (2 * n)
    p = skia.Path(); p.addRect(skia.Rect(-h + r * 0.55, -h + r * 0.55, h - r * 0.55, h - r * 0.55))
    for i in range(n):
        q = -h + r + 2 * r * i
        for (x, y) in ((q, -h + r), (q, h - r), (-h + r, q), (h - r, q)):
            o = skia.Path(); o.addCircle(x, y, r); p = skia.Op(p, o, skia.PathOp.kUnion_PathOp)
    return p


_CRK = {}
CRK, CRK_SH, CRK_DOT, CRK_HI = (247, 192, 103), (206, 146, 62), (197, 136, 54), (255, 214, 140)


def cracker(c, x, y, size, rot=0.0, a=1.0, shadow=True, tint=None):
    """one square cracker from straight above (ref/objects.png): scalloped edge, docking holes, a baked edge"""
    if a <= 0.01: return
    key = round(size)
    if key not in _CRK: _CRK[key] = _scallop(size)
    p = _CRK[key]
    c.save(); c.translate(x, y); c.rotate(rot)
    if a < 0.995: c.saveLayerAlpha(skia.Rect(-size, -size, size, size), int(255 * a))
    if shadow:
        c.save(); c.rotate(-rot); c.translate(size * 0.045, size * 0.07); c.rotate(rot); c.drawPath(p, P((30, 22, 14), 120, MaskFilter=blur(size * 0.035))); c.restore()
    c.save(); c.rotate(-rot); c.translate(size * 0.012, size * 0.022); c.rotate(rot); c.drawPath(p, P(CRK_SH)); c.restore()   # its thickness
    c.drawPath(p, P(CRK))
    c.save(); c.clipPath(p, True)
    c.drawCircle(-size * 0.22, -size * 0.25, size * 0.5, P(CRK_HI, 70, MaskFilter=blur(size * 0.16)))
    c.drawRect(skia.Rect(-size, size * 0.36, size, size), P(CRK_SH, 50, MaskFilter=blur(size * 0.07)))
    c.restore()
    g = size * 0.31
    for (i, j) in [(-1, -1), (0, -1), (1, -1), (-0.5, -0.5), (0.5, -0.5), (-1, 0), (0, 0), (1, 0), (-0.5, 0.5), (0.5, 0.5), (-1, 1), (0, 1), (1, 1)]:
        c.drawCircle(i * g, j * g, size * 0.022, P(CRK_DOT))
    if tint is not None: c.drawPath(p, P(tint[0], tint[1], BlendMode=skia.BlendMode.kMultiply))
    if a < 0.995: c.restore()
    c.restore()


_CRUMB = np.random.default_rng(4)
CRUMBS = [(_CRUMB.uniform(-1, 1), _CRUMB.uniform(-1, 1), _CRUMB.uniform(0.35, 1.0), _CRUMB.uniform(0, 360), int(_CRUMB.integers(3, 6))) for _ in range(40)]


def crumbs(c, x, y, rx, ry, n=12, size=12.0, seed=0, a=1.0, sh=(60, 34, 22)):
    """a few cracker crumbs scattered in an oval (small baked chips with their own little shadows)"""
    if a <= 0.01: return
    for k in range(n):
        ux, uy, sz, ro, m = CRUMBS[(seed * 7 + k) % 40]
        d = math.hypot(ux, uy); f = 1.0 if d < 1 else 1 / d
        qx, qy = x + ux * f * rx, y + uy * f * ry; r = size * sz
        pts = [(qx + r * (0.7 + 0.3 * math.sin(k * 3.1 + i * 2.2)) * math.cos(math.radians(ro + i * 360 / m)), qy + r * (0.7 + 0.3 * math.sin(k * 3.1 + i * 2.2)) * math.sin(math.radians(ro + i * 360 / m))) for i in range(m)]
        c.drawPath(poly([(px + r * 0.22, py + r * 0.3) for px, py in pts]), P(sh, 110 * a, MaskFilter=blur(max(0.8, r * 0.18))))
        c.drawPath(poly([(px + r * 0.07, py + r * 0.12) for px, py in pts]), P(CRK_SH, 255 * a))
        c.drawPath(poly(pts), P(CRK if k % 3 else mixc(CRK, CRK_HI, 0.5), 255 * a))
        if r > 7: c.drawCircle(qx - r * 0.1, qy, r * 0.13, P(CRK_DOT, 255 * a))


def _logo(c, cx_, cy_, k=1.0, rot=0.0):
    """the printed cracker on the wrapper: a square cracker with its docking holes, like the real crackers (round 3)"""
    c.save(); c.translate(cx_, cy_); c.rotate(rot); c.scale(k, k)
    c.drawRRect(rr(-33, -33, 33, 33, 7), P((176, 120, 60), 120))
    c.drawRRect(rr(-30, -30, 30, 30, 6), P((232, 178, 100)))
    c.drawRRect(rr(-26, -26, 14, 14, 5), P((244, 200, 130), 140))
    for hx in (-16, 0, 16):
        for hy in (-16, 0, 16): c.drawCircle(hx, hy, 2.6, P((168, 112, 54), 220))
    c.restore()


def wrapper(c, x, y, s=1.0, rot=-18.0, t=0.0, flutter=0.0):
    """the empty cracker sleeve lying on the moss: a thin, slightly shiny plastic sleeve pressed flat, soft rounded edges,
    crinkles and long highlights, a crimped seal with fine teeth at one end and a ragged torn mouth at the other, a red
    band and a printed cracker on it. flutter 0..1: the torn upper flap lifts a little in the breeze."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    body = skia.Path()
    body.moveTo(-176, -50); body.cubicTo(-110, -60, -40, -52, 30, -58); body.cubicTo(90, -63, 140, -56, 160, -60)
    for (px_, py_) in ((172, -44), (164, -30), (182, -16), (168, -2), (186, 12), (170, 26), (180, 40), (164, 52)):   # the ragged torn mouth
        body.lineTo(px_, py_)
    body.cubicTo(120, 60, 60, 54, 0, 60); body.cubicTo(-60, 66, -120, 56, -176, 58)
    for k in range(9):                                                                                         # the crimped seal: fine teeth
        yy = 58 - (k + 1) * 12.0
        body.lineTo(-192 if k % 2 == 0 else -180, yy)
    body.close()
    c.save(); c.translate(7, 10); c.drawPath(body, P((20, 30, 16), 115, MaskFilter=blur(8))); c.restore()
    base = skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeLinear([(0, -62), (0, 62)],
        [C((214, 208, 194)), C((246, 243, 234)), C((236, 232, 220)), C((206, 200, 186))], [0.0, 0.35, 0.62, 1.0]))
    c.drawPath(body, base)
    c.save(); c.clipPath(body, True)
    # the torn mouth: a little way into the empty sleeve, darker inside
    m = skia.Path(); m.moveTo(150, -46); m.cubicTo(120, -30, 120, 30, 150, 46); m.lineTo(200, 46); m.lineTo(200, -46); m.close()
    c.drawPath(m, P((150, 142, 124), 200))
    c.drawPath(m, P((90, 82, 70), 70, MaskFilter=blur(6)))
    # the printed red band and a printed cracker (round, with its docking holes) on the label
    for (x0, w_, al) in ((-98, 40, 255), (-50, 12, 255)):
        bp = skia.Path(); bp.moveTo(x0, -80); bp.cubicTo(x0 - 6, -20, x0 + 6, 20, x0 - 2, 80); bp.lineTo(x0 + w_ - 2, 80); bp.cubicTo(x0 + w_ + 6, 20, x0 + w_ - 6, -20, x0 + w_, -80); bp.close()
        c.drawPath(bp, P((200, 70, 50), al))
    _logo(c, 40.0, 2.0, 1.0)
    # crinkles: short creased lines, each a dark line with a light line beside it
    for pts in (((-150, -36), (-120, -20), (-128, 6)), ((-138, 30), (-110, 18), (-84, 36)), ((-20, -44), (-4, -20), (-22, 6)),
                ((84, -40), (100, -14), (90, 16)), ((70, 34), (104, 26), (128, 40)), ((-70, -30), (-56, -10)), ((110, -48), (132, -30))):
        pa = skia.Path(); pa.moveTo(*pts[0])
        for q in pts[1:]: pa.lineTo(*q)
        c.drawPath(pa, SP((150, 142, 124), 2.2, 150))
        c.save(); c.translate(2.5, 2.5); c.drawPath(pa, SP((255, 255, 250), 2.0, 150)); c.restore()
    # the plastic shine: two long soft highlights along its length
    for (y0, h_, al) in ((-30, 10, 150), (20, 6, 100)):
        hp = skia.Path(); hp.moveTo(-160, y0); hp.cubicTo(-60, y0 - 6, 40, y0 + 4, 140, y0 - 4); hp.lineTo(140, y0 - 4 + h_); hp.cubicTo(40, y0 + 4 + h_, -60, y0 - 6 + h_, -160, y0 + h_); hp.close()
        c.drawPath(hp, P((255, 255, 255), al, MaskFilter=blur(3)))
    # the seal band
    c.drawPath(poly([(-196, -70), (-162, -70), (-162, 70), (-196, 70)]), P((196, 188, 170), 120))
    for yy in range(-50, 58, 7): c.drawLine(-190, yy, -164, yy, SP((168, 160, 142), 1.6, 170))
    c.restore()
    c.drawPath(body, SP((176, 168, 150), 1.6, 160))
    lift = 16.0 * flutter
    flap = skia.Path(); flap.moveTo(128, -57); flap.lineTo(160, -60); flap.lineTo(172 - lift * 0.4, -44 - lift * 0.5); flap.lineTo(164 - lift, -30 - lift * 0.5)
    flap.lineTo(182 - lift * 1.5, -16 - lift * 0.6); flap.lineTo(168 - lift, -2); flap.cubicTo(150, -6, 136, -20, 128, -57); flap.close()   # the torn upper layer
    c.save(); c.translate(3 + lift * 0.9, 4 + lift * 0.9); c.drawPath(flap, P((30, 30, 20), 90, MaskFilter=blur(4 + lift * 0.5))); c.restore()
    c.drawPath(flap, P(mixc((236, 232, 220), (252, 250, 242), flutter)))
    c.drawPath(flap, SP((176, 168, 150), 1.4, 150))
    c.restore()


WOOD, WOOD_SH, WOOD_GR, BARK = (230, 178, 127), (190, 136, 88), (199, 140, 89), (113, 67, 32)


def wood_chip(c, x, y, s=1.0, rot=12.0):
    """a chip of wood split off a trunk, from above: the pale split face with its grain, splintered at one end, a strip of
    dark bark along one side"""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    out = [(-162, -8), (-128, -20), (-150, -34), (-116, -58), (-40, -68), (60, -64), (138, -46), (170, -10), (154, 30), (112, 62), (10, 76), (-90, 68), (-130, 50), (-112, 30), (-152, 22), (-124, 6)]
    c.save(); c.translate(9, 14); c.drawPath(poly(out), P((20, 30, 16), 130, MaskFilter=blur(10))); c.restore()
    c.save(); c.translate(3, 10); c.drawPath(poly(out), P((84, 50, 26))); c.restore()                              # its thickness (the bark side faces us)
    c.drawPath(poly(out), P(WOOD))
    c.save(); c.clipPath(poly(out), True)
    for k, (y0, w) in enumerate(((-50, 4), (-34, 3), (-16, 5), (2, 3), (18, 4))):
        ln = skia.Path(); ln.moveTo(-170, y0 + 8); ln.cubicTo(-60, y0 - 8 + 4 * k, 60, y0 + 10 - 3 * k, 175, y0 - 4)
        c.drawPath(ln, SP(WOOD_GR, w, 210))
    c.drawPath(poly([(-150, -34), (-116, -58), (-40, -68), (60, -64), (138, -46), (132, -38), (58, -55), (-40, -59), (-112, -50), (-142, -30)]), P((250, 214, 168), 210))   # the lit edge
    bark = [(-170, 40), (-128, 34), (-96, 40), (-40, 34), (10, 42), (60, 36), (104, 40), (140, 22), (176, 14), (176, 90), (-170, 90)]
    c.drawPath(poly(bark), P(BARK))
    c.drawPath(poly([(px, py) for px, py in bark[:9]] + [(176, 22), (140, 30), (104, 48), (60, 44), (10, 50), (-40, 42), (-96, 48), (-128, 42), (-170, 48)]), P((158, 104, 60)))
    for bx in (-110, -60, -8, 44, 92): c.drawLine(bx, 50, bx + 5, 80, SP((70, 40, 20), 4, 200))
    c.restore()
    c.restore()


# ====================================================================================================== the moss inserts (no hand)
PACK = dict(body=(84, 112, 150), dark=(60, 84, 120), deep=(44, 62, 94), lite=(116, 144, 180), web=(52, 70, 100), zip=(168, 180, 196), tan=(198, 152, 104), tan_d=(150, 108, 70))
PACK_AT = (1490.0, 400.0, 1.22, 17.0)                        # where the daypack lies on the moss (x, y, scale, turn)
WRAP_AT = (700.0, 610.0)                                     # where the wrapper lies


def _ribbon(pts, w):
    """a strap of constant width along a smooth line through pts"""
    p = skia.Path(); p.moveTo(*pts[0])
    for i in range(1, len(pts) - 1):
        mx, my = (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2
        if i == len(pts) - 2: mx, my = pts[-1]
        p.quadTo(pts[i][0], pts[i][1], mx, my)
    out = skia.Path(); pt = skia.Paint(Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=skia.Paint.kButt_Cap, StrokeJoin=skia.Paint.kRound_Join)
    pt.getFillPath(p, out)
    return out, p


def _pack_body():
    p = skia.Path()
    p.moveTo(-150, -236); p.cubicTo(-80, -262, 80, -262, 150, -236); p.cubicTo(196, -214, 204, -150, 200, -60)
    p.cubicTo(198, 40, 206, 150, 190, 214); p.cubicTo(176, 258, 120, 270, 0, 272); p.cubicTo(-120, 270, -176, 258, -190, 214)
    p.cubicTo(-206, 150, -198, 40, -200, -60); p.cubicTo(-204, -150, -196, -214, -150, -236); p.close()
    return p


_PACKPIC = {}


def _pack_pic(key='p', pal=None):
    """Sam's small slate blue daypack from straight above, lying on its back, empty and a little slumped: the main zip is
    open (you look into the dark empty inside), a front pocket with its own zip, a tan lash patch, two side straps, the
    grab loop, and the two shoulder straps trailing out from under it. Local units: the body is 400 wide, 510 long, top = -y."""
    if key in _PACKPIC: return _PACKPIC[key]
    global PACK
    keep = PACK
    if pal: PACK = pal
    rec = skia.PictureRecorder(); c = rec.beginRecording(skia.Rect(-520, -420, 520, 560)); K_ = PACK
    body = _pack_body()
    # the shoulder straps (under the body): one lies out to the left on the moss, one curls out at the bottom right
    for pts, tail in (([(-110, -210), (-250, -230), (-330, -110), (-322, 40), (-270, 150)], [(-270, 150), (-262, 200), (-286, 238)]),
                      ([(120, 236), (180, 330), (120, 400), (10, 396)], [(10, 396), (-40, 392), (-66, 372)])):
        rib, mid = _ribbon(pts, 56)
        c.save(); c.translate(7, 10); c.drawPath(rib, P((18, 30, 16), 120, MaskFilter=blur(8))); c.restore()
        c.drawPath(rib, P(K_['dark']))
        c.save(); c.clipPath(rib, True)
        c.save(); c.translate(-9, -9); c.drawPath(mid, SP(K_['body'], 30)); c.restore()                      # the padded top of the strap catches the light
        c.restore()
        c.drawPath(mid, skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=2.5, Color=C(K_['deep'], 150), PathEffect=skia.DashPathEffect.Make([9, 7], 0)))
        web, wm = _ribbon(tail, 20)                            # the thin webbing tail with its buckle
        c.save(); c.translate(4, 6); c.drawPath(web, P((18, 30, 16), 110, MaskFilter=blur(4))); c.restore()
        c.drawPath(web, P(K_['web']))
        bx, by = tail[0]
        c.save(); c.translate(bx, by); c.rotate(math.degrees(math.atan2(tail[1][1] - by, tail[1][0] - bx)) - 90)
        c.drawRRect(rr(-19, -10, 19, 12, 5), P((36, 42, 54))); c.drawRRect(rr(-12, -4, 12, 6, 2), P(K_['web'])); c.drawRRect(rr(-19, -10, 19, -6, 2), P((92, 100, 116)))
        c.restore()
    # the grab loop at the top
    loop = skia.Path(); loop.moveTo(-44, -244); loop.cubicTo(-46, -306, 46, -306, 44, -244)
    c.save(); c.translate(5, 8); c.drawPath(loop, SP((18, 30, 16), 16, 110)); c.restore()
    c.drawPath(loop, SP(K_['web'], 16)); c.drawPath(loop, SP(K_['dark'], 5, 200))
    # the body
    c.save(); c.translate(16, 22); c.drawPath(body, P((14, 26, 14), 150, MaskFilter=blur(15))); c.restore()
    c.drawPath(body, P(K_['body']))
    c.save(); c.clipPath(body, True)
    c.save(); c.translate(-46, -40); c.drawPath(body, SP(K_['dark'], 78)); c.restore()                         # the far side rolls away into shade (the light comes from the upper left)
    c.drawOval(skia.Rect(-210, -270, 40, -60), P(K_['lite'], 120, MaskFilter=blur(46)))
    for (x0, y0, x1, y1, x2, y2, w) in ((-196, 40, -60, 78, 70, 30, 30), (20, -70, 120, -40, 198, -84, 22), (-170, 226, -40, 196, 110, 236, 26)):   # slack folds of the empty bag
        f = skia.Path(); f.moveTo(x0, y0); f.quadTo(x1, y1, x2, y2)
        c.drawPath(f, SP(K_['dark'], w, 120, )); 
        g = skia.Path(); g.moveTo(x0, y0 - w * 0.5); g.quadTo(x1, y1 - w * 0.5, x2, y2 - w * 0.5); c.drawPath(g, SP(K_['lite'], 5, 110))
    c.restore()
    # the main zip, open: a dark mouth under the top edge
    mouth = skia.Path(); mouth.moveTo(-158, -128); mouth.cubicTo(-110, -214, 110, -214, 158, -128); mouth.cubicTo(96, -164, -96, -164, -158, -128); mouth.close()
    c.drawPath(mouth, P((20, 26, 40)))
    c.save(); c.clipPath(mouth, True); c.drawOval(skia.Rect(-120, -176, 120, -120), P((44, 58, 86), 200, MaskFilter=blur(12))); c.restore()      # a little of the lining
    top = skia.Path(); top.moveTo(-158, -128); top.cubicTo(-110, -214, 110, -214, 158, -128)
    bot = skia.Path(); bot.moveTo(-158, -128); bot.cubicTo(-96, -164, 96, -164, 158, -128)
    for ln in (top, bot):
        c.drawPath(ln, SP(K_['deep'], 9)); c.drawPath(ln, skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=4, Color=C(K_['zip']), PathEffect=skia.DashPathEffect.Make([4, 4], 0)))
    c.save(); c.translate(158, -128); c.rotate(38)                                                              # the zip pull with its cord
    c.drawRRect(rr(-7, -8, 9, 8, 3), P((178, 188, 202))); c.drawRRect(rr(6, -5, 40, 5, 5), P(K_['tan'])); c.drawRRect(rr(6, -5, 40, -1, 3), P((224, 182, 132)))
    c.restore()
    # the front pocket
    pk = skia.Path(); pk.addRRect(rr(-136, -36, 136, 206, 46))
    c.save(); c.translate(6, 9); c.drawPath(pk, P(K_['deep'], 170, MaskFilter=blur(5))); c.restore()
    c.drawPath(pk, P(mixc(K_['body'], K_['lite'], 0.28)))
    c.save(); c.clipPath(pk, True)
    c.save(); c.translate(-28, -26); c.drawPath(pk, SP(K_['body'], 44)); c.restore()
    c.drawOval(skia.Rect(-150, -60, 20, 80), P(K_['lite'], 110, MaskFilter=blur(30)))
    c.restore()
    zp = skia.Path(); zp.moveTo(-108, 14); zp.cubicTo(-60, -8, 60, -8, 108, 14)
    c.drawPath(zp, SP(K_['deep'], 9)); c.drawPath(zp, skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=4, Color=C(K_['zip']), PathEffect=skia.DashPathEffect.Make([4, 4], 0)))
    c.save(); c.translate(-108, 14); c.rotate(160)
    c.drawRRect(rr(-7, -8, 9, 8, 3), P((178, 188, 202))); c.drawRRect(rr(6, -5, 36, 5, 5), P(K_['tan'])); c.drawRRect(rr(6, -5, 36, -1, 3), P((224, 182, 132)))
    c.restore()
    # the tan lash patch
    c.save(); c.translate(0, -84); c.rotate(45)
    c.drawRRect(rr(-27, -23, 31, 31, 8), P(K_['deep'], 150, MaskFilter=blur(3))); c.drawRRect(rr(-29, -29, 29, 29, 8), P(K_['tan']))
    c.drawRRect(rr(-29, -29, 29, -18, 6), P((224, 182, 132)))
    c.restore()
    for dy in (-9, 9): c.drawRRect(rr(-15, -84 + dy - 3.5, 15, -84 + dy + 3.5, 3.5), P(K_['tan_d']))
    # the side straps with their buckles
    for sx in (-1, 1):
        c.drawRRect(rr(sx * 168 - 34, 96, sx * 168 + 34, 116, 4), P(K_['web']))
        c.drawRRect(rr(sx * 150 - 14, 90, sx * 150 + 14, 122, 5), P((36, 42, 54))); c.drawRRect(rr(sx * 150 - 14, 90, sx * 150 + 14, 95, 2), P((92, 100, 116)))
    _PACKPIC[key] = rec.finishRecordingAsPicture(); PACK = keep
    return _PACKPIC[key]


RESCUE_PACK = dict(body=(196, 46, 40), dark=(150, 30, 30), deep=(104, 20, 22), lite=(226, 86, 70), web=(40, 40, 44), zip=(200, 200, 206), tan=(226, 228, 232), tan_d=(160, 162, 170))


def rescue_pack(c, x, y, s=1.0, rot=0.0):
    """the search team's red pack (the daypack's build in red, black webbing and a reflective patch)"""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.drawPicture(_pack_pic('r', RESCUE_PACK)); c.restore()


def daypack(c, x=None, y=None, s=None, rot=None):
    x = PACK_AT[0] if x is None else x; y = PACK_AT[1] if y is None else y; s = PACK_AT[2] if s is None else s; rot = PACK_AT[3] if rot is None else rot
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.drawPicture(_pack_pic()); c.restore()


def open_wrapper(c, x, y, s=1.0, rot=-14.0, flutter=0.0):
    """the cracker sleeve torn open and pressed flat on the moss (waxed paper, creased, the printed bands at one end);
    flutter 0..1 lifts its free corner a little"""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    sheet = [(-250, -150), (-150, -166), (-40, -156), (70, -168), (170, -158), (236, -170), (252, -96), (238, -20), (256, 52), (240, 128), (252, 168), (150, 160), (40, 172), (-70, 160), (-170, 170),
             (-262, 158), (-248, 110), (-266, 70), (-248, 30), (-266, -10), (-248, -52), (-264, -96)]
    c.save(); c.translate(7, 10); c.drawPath(poly(sheet), P((20, 30, 16), 120, MaskFilter=blur(8))); c.restore()
    c.drawPath(poly(sheet), P((232, 226, 208)))
    c.save(); c.clipPath(poly(sheet), True)
    for pts, col, al in (([(-270, -170), (-90, -170), (-120, 0), (-270, 6)], (255, 252, 240), 120), ([(-90, -170), (80, -170), (60, -6), (-120, 0)], (198, 190, 170), 80),
                         ([(80, -170), (270, -170), (270, 4), (60, -6)], (250, 246, 232), 110), ([(-270, 6), (-120, 0), (-96, 180), (-270, 180)], (194, 186, 166), 90),
                         ([(-120, 0), (60, -6), (84, 180), (-96, 180)], (246, 240, 224), 100), ([(60, -6), (270, 4), (270, 180), (84, 180)], (200, 192, 172), 90)):
        c.drawPath(poly(pts), P(col, al))
    for (x0, x1) in ((-226, -196), (-184, -174)):                                                               # the printed bands near the crimped end
        c.drawPath(poly([(x0, -180), (x1, -180), (x1 - 8, 2), (x1 + 6, 180), (x0 + 6, 180), (x0 - 8, 2)]), P((196, 74, 52)))
        c.drawPath(poly([(x0 - 8, 2), (x1 - 8, 2), (x1 + 6, 180), (x0 + 6, 180)]), P((20, 10, 6), 46))
    _logo(c, -110.0, -100.0, 1.25, -4.0)                                                                       # round 3: the same printed cracker as on the closed sleeve
    for (p0, p1) in (((-270, 6), (-120, 0)), ((-120, 0), (60, -6)), ((60, -6), (270, 4)), ((-90, -170), (-120, 0)), ((80, -170), (60, -6)), ((-120, 0), (-96, 180)), ((60, -6), (84, 180))):
        c.drawLine(*p0, *p1, SP((150, 142, 122), 2.0, 110))
    for yy in range(-140, 160, 15): c.drawLine(-264, yy, -244, yy + 3, SP((176, 168, 148), 2.0, 150))
    c.restore()
    lift = 12.0 * flutter                                                                                        # the free corner (upper right) lifts in the breeze
    flap = [(150, -160), (170, -158), (236 - lift * 0.5, -170 + lift * 0.3), (252 - lift, -96 + lift * 0.2), (244 - lift * 0.4, -52), (176, -70)]
    c.save(); c.translate(3 + lift * 0.9, 4 + lift * 0.9); c.drawPath(poly(flap), P((30, 30, 20), 80, MaskFilter=blur(4 + lift * 0.5))); c.restore()
    c.drawPath(poly(flap), P(mixc((238, 232, 214), (253, 249, 238), flutter)))
    c.restore()


def roll_crumb(c, x0, y0, x1, y1, u, size=15.0, sh=(20, 34, 16)):
    """one crumb that the breeze rolls from (x0, y0) to (x1, y1): u 0..1 (it starts quickly and slows to rest)"""
    v = 1 - (1 - max(0.0, min(1.0, u))) ** 2.2
    x, y = lerp(x0, x1, v), lerp(y0, y1, v); ro = 300.0 * v; hop = 5.0 * abs(math.sin(v * math.pi * 3)) * (1 - v)
    pts0 = [(size * (0.72, 1.0, 0.66, 0.92, 0.6)[i] * math.cos(math.radians(i * 72)), size * (0.72, 1.0, 0.66, 0.92, 0.6)[i] * math.sin(math.radians(i * 72))) for i in range(5)]
    ca, sa = math.cos(math.radians(ro)), math.sin(math.radians(ro))
    pts = [(x + px * ca - py * sa, y - hop + px * sa + py * ca) for px, py in pts0]
    c.drawPath(poly([(px + size * 0.22 + hop * 0.5, py + size * 0.3 + hop) for px, py in pts]), P(sh, 110, MaskFilter=blur(max(1.0, size * 0.18 + hop * 0.3))))
    c.drawPath(poly([(px + size * 0.07, py + size * 0.12) for px, py in pts]), P(CRK_SH))
    c.drawPath(poly(pts), P(mixc(CRK, CRK_HI, 0.3)))
    c.drawCircle(x - size * 0.1 * ca, y - hop - size * 0.1 * sa, size * 0.13, P(CRK_DOT))


def gusts(t, times, up=0.45, hold=0.2, down=0.9):
    """a breath of wind now and then: 0..1"""
    return min(1.0, sum(bump(t, g, up, hold, down) * (1.0 if i % 2 == 0 else 0.6) for i, g in enumerate(times)))


def moss_set(c, t, ta, tb, look='day', what='empty', z0=1.0, dz=0.05, px=(0.0, 0.0), py=(0.0, 0.0), wind=(), roll=None, over=None):
    """INSERT from straight above, no hand: the moss beside Sam with his small daypack and the cracker wrapper.
    what='empty': the torn empty sleeve and crumbs; 'crackers': the sleeve opened flat with the two crackers on it (this
    morning). wind = times of the breaths of wind (the torn flap lifts); roll = (time) one crumb rolls away with the wind.
    px, py = (from, to) camera drift. over(c, to_screen) draws cards before the finish."""
    u = (t - ta) / max(0.1, tb - ta); z = z0 + dz * u
    cx, cy = lerp(px[0], px[1], sm(u)), lerp(py[0], py[1], sm(u))
    fl = gusts(t, wind) if wind else 0.0
    PL.moss_top(c, t, look, z, cx, cy, part='back')
    PL.subject(c, 'moss_top', z, cx, cy)
    daypack(c)
    wx, wy = WRAP_AT
    if what == 'empty':
        wrapper(c, wx, wy, 1.08, -22.0, t, fl)
        crumbs(c, wx + 208, wy - 40, 28, 20, 4, 11.0, 3, sh=(20, 34, 16))                                       # what fell out of the torn end
        crumbs(c, wx + 310, wy + 70, 66, 40, 6, 13.0, 1, sh=(20, 34, 16))
        crumbs(c, wx + 110, wy + 150, 40, 20, 3, 9.0, 6, sh=(20, 34, 16))
        if roll is not None: roll_crumb(c, wx + 262, wy - 10, wx + 356, wy + 20, (t - roll) / 1.5, 13.0)
        else: roll_crumb(c, wx + 356, wy + 20, wx + 356, wy + 20, 1.0, 13.0)
    else:
        open_wrapper(c, wx, wy, 0.88, -14.0, fl)
        cracker(c, wx + 30, wy - 34, 142, 9.0)                                                                  # the lower one lies half over the other
        cracker(c, wx - 46, wy + 30, 142, -7.0)
        crumbs(c, wx + 140, wy + 82, 24, 16, 3, 6.0, 9, sh=(60, 50, 30))
    c.restore()
    PL.moss_top(c, t, look, z, cx, cy, part='front', fin=False)
    if over is not None: over(c, lambda x, y: PL.to_screen('moss_top', x, y, z, cx, cy))
    finish(c, t, **grade(look))


# ====================================================================================================== hook
def _up_rings(c, t, band, t_win, t_ring, n=3):
    """inside the nearest trunk: a dark window opens on the trunk's clean face and green rings stack up in it"""
    x0, y0, x1, y1 = band
    a = ua(t, t_win, 0.5)
    if a <= 0.01: return
    cx = (x0 + x1) / 2; w = (x1 - x0) * 1.74
    top = y0 + 4; bot = y1 - 26
    wl = lambda y: w * (0.5 - 0.085 * (bot - y) / (bot - top))            # the window narrows upward with the trunk
    wn = skia.Path(); wn.moveTo(cx - wl(bot), bot); wn.lineTo(cx + wl(bot), bot); wn.lineTo(cx + wl(top), top + 46); wn.quadTo(cx, top - 26, cx - wl(top), top + 46); wn.close()
    c.drawPath(wn, P((255, 226, 170), 50 * a, MaskFilter=blur(18), BlendMode=PLUS))
    c.drawPath(wn, P((28, 21, 18), 240 * a))
    c.drawPath(wn, SP((224, 180, 124), 3.5, 200 * a))
    pitch = (bot - top - 62) / n
    for i in range(n):
        ti = t_ring + i * 0.6
        g = ua(t, ti, 0.35)
        if g <= 0.01: continue
        k = i / (n - 1.0)
        s = (w * 0.66 / 240.0) * (1 - 0.14 * k)
        y = bot - 52 - i * pitch * (1 - 0.04 * k)
        pulse = math.sin(math.pi * min(1.0, max(0.0, (t - ti) / 0.5)))
        wave = 0.5 + 0.5 * math.sin(2.4 * (t - t_ring) - i * 1.0)
        SG.token(c, cx + 2 * math.sin(t * 0.8 + i), y + (1 - g) * 16 + 6 * s, s * (0.9 + 0.1 * g + 0.06 * pulse), 'glucose', a=g, glow=0.5 * pulse + 0.3 * wave * g, shadow=False)


def _glucose_card(c, t, t_on, t_pulse, cx=1476.0, cy=420.0):
    """a round opaque card with ONE detailed glucose ring and its name"""
    a = ua(t, t_on, 0.4)
    if a <= 0.01: return
    r = 196 * (0.94 + 0.06 * a)
    c.saveLayerAlpha(skia.Rect(cx - 260, cy - 260, cx + 270, cy + 290), int(255 * a))
    c.drawCircle(cx + 6, cy + 10, r, P((4, 8, 6), 120, MaskFilter=blur(16)))
    c.drawCircle(cx, cy, r, P(INK)); c.drawCircle(cx, cy, r, SP(SG.GLU, 4.0, 220))
    pu = bump(t, t_pulse, 0.3, 0.5, 0.7)
    if pu > 0.01: c.drawCircle(cx, cy - 26, 130, P(SG.GLU, 60 * pu, MaskFilter=blur(40), BlendMode=SCREEN))
    SG.ring(c, cx - 4, cy - 30 + 3 * math.sin(t * 1.1), 0.74 * (1 + 0.03 * pu), 'alpha', shadow=False)
    text(c, 'glucose', cx, cy + 142, 48, CREAM, 1.0, 'bold', 'center')
    c.restore()


_FLOOR = {}


def _floor_blur(look='day'):
    """the forest floor from above, out of focus and a little darker: the calm ground behind the comparison cards"""
    if look not in _FLOOR:
        S0 = skia.Surface(W, H); c0 = S0.getCanvas(); PL.moss_top(c0, 0.0, look, 1.12, 0.0, 0.0, part='back')
        S1 = skia.Surface(W, H); c1 = S1.getCanvas()
        c1.drawImage(S0.makeImageSnapshot(), 0, 0, skia.SamplingOptions(skia.FilterMode.kLinear), skia.Paint(ImageFilter=skia.ImageFilters.Blur(15, 15, skia.TileMode.kClamp, None)))
        c1.drawRect(skia.Rect(0, 0, W, H), P((8, 22, 14), 84))
        _FLOOR[look] = S1.makeImageSnapshot()
    return _FLOOR[look]


_LOGPIC = {}


def _log_pic():
    """a short section of a bark covered log lying on its side, the cut end with its growth rings toward us on the left
    (the same object as the boards' log, with the story's finish). Local units: about 330 wide, 190 tall, centre (0, 0)."""
    if 'p' in _LOGPIC: return _LOGPIC['p']
    rec = skia.PictureRecorder(); c = rec.beginRecording(skia.Rect(-240, -160, 260, 180))
    bark, bark_d, bark_l, deep = (124, 84, 56), (88, 58, 42), (164, 118, 80), (58, 38, 28)
    wood, wood_d, wood_l = (236, 198, 142), (198, 150, 100), (250, 222, 172)
    c.drawOval(skia.Rect(-170, 70, 200, 112), P((0, 0, 0), 120, MaskFilter=blur(12)))                           # its shadow on the card
    body = skia.Path(); body.addRRect(rr(-96, -86, 176, 86, 62))
    c.drawPath(body, P(bark))
    c.save(); c.clipPath(body, True)
    c.drawRect(skia.Rect(-110, 22, 190, 100), P(bark_d))                                                         # the underside
    c.drawRect(skia.Rect(-110, -100, 190, -58), P(bark_l, 150))                                                  # the lit top
    rs = np.random.default_rng(5)
    for (x0, y0, ln) in ((-40, -74, 56), (4, -40, 66), (46, -78, 50), (88, -30, 60), (126, -70, 54), (-24, 6, 60), (30, 30, 46), (72, 44, 38), (112, 20, 52), (150, -16, 44), (-58, -30, 44)):
        dx = rs.uniform(-6, 6)
        g = skia.Path(); g.moveTo(x0, y0); g.cubicTo(x0 + dx, y0 + ln * 0.3, x0 - dx, y0 + ln * 0.7, x0 + dx * 0.5, y0 + ln)   # furrows between the plates of bark
        c.drawPath(g, SP(deep, 7, 220)); c.save(); c.translate(-5, 0); c.drawPath(g, SP(bark_l if y0 < 10 else bark, 3, 200)); c.restore()
    c.drawOval(skia.Rect(120, -90, 200, 90), P(deep, 90, MaskFilter=blur(14)))                                   # the far end turns away
    c.restore()
    end = skia.Path(); end.addOval(skia.Rect(-162, -88, -42, 88))
    c.drawPath(end, P(bark_d))
    c.save(); c.clipPath(end, True); c.drawOval(skia.Rect(-166, -92, -50, 80), P(bark, 255)); c.restore()        # the lit upper edge of the bark ring
    face = skia.Path(); face.addOval(skia.Rect(-153, -77, -51, 77))
    c.drawPath(face, P(wood))
    c.save(); c.clipPath(face, True)
    c.drawOval(skia.Rect(-170, -100, -70, 30), P(wood_l, 150, MaskFilter=blur(16)))
    c.drawRect(skia.Rect(-170, 44, -40, 90), P(wood_d, 70, MaskFilter=blur(10)))
    for k, (rx, ry, w) in enumerate(((43, 66, 4.5), (33, 51, 4.0), (23, 36, 4.0), (13, 21, 3.5))):               # the growth rings, a little off centre
        c.drawOval(skia.Rect(-100 - rx - k * 1.5, -2 - ry, -100 + rx - k * 1.5, -2 + ry), SP(wood_d, w, 215))
    c.restore()
    c.drawOval(skia.Rect(-112, -9, -100, 5), P(wood_d))                                                          # the pith and a drying crack
    cr = skia.Path(); cr.moveTo(-105, 2); cr.lineTo(-96, 30); cr.lineTo(-90, 68); cr.lineTo(-99, 32); cr.close()
    c.drawPath(cr, P((150, 104, 66)))
    _LOGPIC['p'] = rec.finishRecordingAsPicture()
    return _LOGPIC['p']


def log_section(c, x, y, s=1.0, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.drawPicture(_log_pic()); c.restore()


def _two_cards(c, t, ta, k):
    """the hook's last picture, plainly a comparison: two dark cards over the out of focus forest floor. Left: a cracker
    with its chain under it; right (from "The wood"): a piece of log with its chain. The chains are built from the same
    green rings; on "ONE" one bond lights on each (amber, teal) and "one bond" is written between them."""
    t_c = ta + 0.4; t_w = ww(k, 'The', 0, after=ta + 4) - 0.1
    t_same = ww(k, 'same'); t_one = ww(k, 'ONE'); t_dir = ww(k, 'direction')
    s = 0.50; y = 566
    xl = lerp(960.0, 510.0, sm((t - (t_w - 0.75)) / 0.55))    # the cracker's card holds the middle, then makes room for the wood's card
    for side, (cx, tcard, tg, fn, col, name) in enumerate(((xl, ta - 1.0, t_c, SG.chain_alpha, SG.ALPHA, 'cracker'), (1410, t_w - 0.4, t_w, SG.chain_beta, SG.BETA, 'wood'))):
        a = ua(t, tcard, 0.4)
        if a <= 0.01: continue
        card(c, cx - 400, 76, cx + 400, 700, a, rim=(206, 214, 190))
        if a < 0.5: continue
        b = min(1.0, (a - 0.5) * 2)
        bob = 3.0 * math.sin(t * 1.3 + side * 1.7)
        if side == 0: cracker(c, cx, 240, 250, -8.0 + 1.2 * math.sin(t * 0.7), a=b)
        else:
            if b < 0.995: c.saveLayerAlpha(skia.Rect(cx - 400, 76, cx + 400, 420), int(255 * b))
            log_section(c, cx - 4, 240, 1.34, -4.0 + 1.0 * math.sin(t * 0.7 + 1.0))
            if b < 0.995: c.restore()
        text(c, name, cx, 440, 50, CREAM, b, 'bold', 'center')
        grow = (t - tg) / 0.32
        if grow <= 0.0: continue
        lit = ua(t, t_one - 0.15, 0.35)
        pre = ua(t, t_dir - 0.2, 0.5) * (1 - lit)             # just before: every bond glows a little ("the direction of ...")
        same = bump(t, t_same - 0.1, 0.3, 0.5, 0.6)
        lay = fn(c, cx, y + bob, s, 4, draw=False)
        if same > 0.01:
            for r in lay['rings']: c.drawCircle(r['x'], r['y'], 78, P(SG.GLU, 70 * same, MaskFilter=blur(24), BlendMode=SCREEN))
        kw = dict(grow=min(4.0, grow), lit_bond=(1, 0.55 + 0.45 * math.sin(t * 4.0) ** 2) if lit > 0.5 else None)
        if side == 0: fn(c, cx, y + bob, s, 4, 0.0, **kw)
        else: fn(c, cx, y + bob, s, 4, 1.0, **kw)
        if pre > 0.01:
            for bd in lay['bonds']: c.drawCircle(bd[0], bd[1], 30, P(col, 90 * pre, MaskFilter=blur(10), BlendMode=SCREEN))
        if lit > 0.01:
            bd = lay['bonds'][1]
            rad = 46 + 4 * math.sin(t * 4.0)
            c.drawCircle(bd[0], bd[1], rad, P(col, 60 * lit, MaskFilter=blur(14), BlendMode=SCREEN))
            c.drawCircle(bd[0], bd[1], rad, SP(col, 6.0, 255 * lit))
    a = ua(t, t_one - 0.3, 0.3)
    card(c, 690, 760, 1230, 908, a, rim=CREAM, r=40)
    if a > 0.5: hw(c, 'one bond', 960, 866, 92, CREAM, t, t_one - 0.05, 0.6, 'center')


def hook(c, t):
    k = 'hook'; t0, c1, c2, c3, c4 = cues(k, 4)
    tA = ww(k, 'He') - 0.1; tB = ww(k, 'and', 0, after=9.0) - 0.1; tU = ww(k, 'Close') - 0.1; tG = ww(k, 'and', 0, after=25.0) - 0.05
    if t < tA:                                                # SAM medium close: tired, eyes down, then searching the forest
        e = face(t, bl=(2.25,), lid=[(1.15, 0.5), (1.5, 0.92)], look=[(1.2, (0.05, 0.9)), (1.34, (-0.62, 0.08)), (2.95, (-0.62, 0.08)), (3.08, (0.6, 0.02))],
                 brow=[(1.1, -0.25), (1.6, 0.25)], worry=[(1.1, 0.25), (1.8, 0.6)], smile=-0.3, tired=1.0, tilt=[(1.2, -2.0), (2.0, 1.0), (3.0, 1.0), (3.7, -1.2)],
                 yaw=[(1.25, 0.0), (1.8, -0.5), (2.95, -0.5), (3.6, 0.45)])
        sam_shot(c, t, 0.0, tA, e, close=True, z0=1.42, dz=0.05, px=-60.0, tag='hook1')          # round 2: no medium shot (his body ended at the moss); a close, a little wider than the others; finish(c, t, **grade('day'))
    elif t < tB:                                              # SAM close: the wrong fork, the cold night
        tf = ww(k, 'wrong'); tn = ww(k, 'cold')
        e = face(t, bl=(tf + 1.55,), lid=[(tn - 0.1, 0.95), (tn + 0.9, 0.2), (tB - 0.75, 0.2), (tB - 0.4, 0.6)],
                 look=[(tA, (0.6, 0.02)), (tf - 0.1, (0.6, 0.02)), (tf + 0.02, (-0.7, 0.05)), (tf + 0.65, (-0.7, 0.05)), (tf + 0.78, (0.72, 0.05)), (tf + 1.45, (0.72, 0.05)), (tf + 1.6, (0.0, 0.55)), (tB - 0.6, (0.0, 0.55)), (tB - 0.4, (0.1, 0.9))],
                 brow=[(tf, 0.2), (tf + 1.5, -0.1)], worry=[(tf, 0.55), (tf + 1.6, 0.9), (tn + 1.0, 0.6)], smile=[(tf + 1.4, -0.3), (tf + 1.9, -0.55)], tired=1.0,
                 yaw=[(tA, 0.45), (tf - 0.05, 0.45), (tf + 0.3, -0.45), (tf + 0.75, -0.45), (tf + 1.1, 0.5), (tf + 1.5, 0.5), (tf + 2.0, 0.0)],
                 back=[(tn - 0.2, 0.0), (tn + 0.8, 0.8), (tB - 0.8, 0.8), (tB - 0.2, 0.2)], tilt=[(tn - 0.2, 0.0), (tn + 0.9, 3.0), (tB - 0.7, 3.0), (tB - 0.1, 0.5)])
        sam_shot(c, t, tA, tB, e, close=True, tag='hook2'); finish(c, t, **grade('day'))
    elif t < c2:                                              # INSERT from above: his daypack, the empty wrapper, crumbs
        tl_ = ww(k, 'last'); tt = ww(k, 'two')
        moss_set(c, t, tB, c2, z0=1.0, dz=0.07, px=(30.0, -40.0), py=(-10.0, 22.0), wind=(tB + 0.9, tl_ + 0.5, tt + 0.1), roll=tl_ + 0.75)
    elif t < tU:                                              # SAM close: empty, and strange
        te = ww(k, 'empty'); ts = ww(k, 'something'); tx_ = ww(k, 'strange')
        e = face(t, bl=(te + 0.5, tx_ + 0.75), lid=[(ts - 0.1, 0.55), (ts + 0.3, 0.95)],
                 look=[(ts - 0.05, (0.0, 0.95)), (ts + 0.08, (0.0, 0.12)), (tx_ + 0.15, (0.0, 0.12)), (tx_ + 0.28, (0.62, -0.1)), (tx_ + 0.7, (0.62, -0.1)), (tx_ + 0.85, (0.5, -0.9))],
                 brow=[(ts, -0.2), (ts + 0.5, 0.45), (tx_ - 0.1, 0.45), (tx_ + 0.3, 0.05), (tU - 0.4, 0.05), (tU - 0.1, 0.6)], worry=[(ts, 0.6), (ts + 0.5, 0.3), (tx_ - 0.1, 0.3), (tx_ + 0.3, 0.9)],
                 smile=[(te, -0.25), (te + 0.5, -0.5), (ts + 0.4, -0.2)], tired=0.9, tilt=[(ts, -1.5), (ts + 0.6, 0.0), (tx_, 0.0), (tx_ + 0.5, 2.6)],
                 yaw=[(tx_ + 0.15, 0.0), (tx_ + 0.6, 0.35)], back=[(tx_ + 0.45, 0.0), (tx_ + 1.35, 0.8)])   # the chin lifts: his head goes back against the bark
        drop = kf(t, [(te - 0.1, 0.0), (te + 0.9, 0.9), (tx_ + 0.3, 0.9), (tx_ + 1.4, 1.9)])                  # the shoulders sink: "empty", then the long breath out as he looks up
        sam_shot(c, t, c2, tU, e, close=True, z0=1.66, tag='hook4', drop=drop); finish(c, t, **grade('day'))
    elif t < tG:                                              # HIS VIEW up the trunks: glucose in the wood
        u = (t - tU) / (tG - tU)
        band = PL.up_trunks(c, t, 'day', 1.0 + 0.05 * u, 0.0, 96.0, fin=False)
        _up_rings(c, t, band, ww(k, 'dry') - 0.3, ww(k, 'wood') - 0.1)
        tg = ww(k, 'glucose')
        pill(c, 'glucose', band[0] - 250, band[1] + 250, SG.GLU, 56, ua(t, tg - 0.1, 0.35))
        finish(c, t, **grade('day'))
    elif t < c3:                                              # SAM medium close on the left, the glucose card on the right
        tb_ = ww(k, 'body')
        e = face(t, bl=(tG + 1.2, c3 - 0.75), lid=[(tb_ - 0.2, 0.9), (tb_ + 0.1, 0.62)],
                 look=[(tG, (0.45, -0.7)), (tG + 0.45, (0.45, -0.7)), (tG + 0.58, (0.0, 0.1)), (tb_ - 0.25, (0.0, 0.1)), (tb_ - 0.12, (0.0, 0.92))],
                 brow=[(tG + 0.4, 0.5), (tG + 0.9, 0.0)], worry=[(tG, 0.5), (tb_, 0.5), (tb_ + 0.5, 0.75)], smile=-0.3, tired=0.9,
                 back=[(tG + 0.3, 0.3), (tG + 0.9, 0.0)], tilt=[(tG + 0.3, 2.0), (tG + 1.0, 0.0), (tb_ - 0.2, 0.0), (tb_ + 0.4, -2.0)])
        sam_shot(c, t, tG, c3, e, close=True, z0=1.5, px=150.0, tag='hook6', over=lambda cc, an: _glucose_card(cc, t, tG + 0.1, tb_ - 0.1))
        finish(c, t, **grade('day'))
    elif t < c4:                                              # SAM close: his eyes go up along the trunk
        tw = ww(k, 'why'); te = ww(k, 'eat')
        e = face(t, bl=(c4 - 0.62,), lid=[(tw, 0.85), (tw + 0.3, 1.1), (te + 0.5, 1.1), (te + 0.9, 0.95)],
                 look=[(tw - 0.1, (0.0, 0.5)), (tw + 0.04, (0.5, -0.95))],
                 brow=[(tw, 0.0), (tw + 0.4, 0.75), (te, 0.75), (te + 0.6, 0.3)], worry=[(tw, 0.5), (tw + 0.4, 0.15), (te, 0.15), (te + 0.6, 0.85)], smile=[(te, -0.2), (te + 0.6, -0.45)], tired=0.6,
                 back=[(tw, 0.0), (tw + 0.7, 0.55)], yaw=[(tw, 0.0), (tw + 0.6, 0.32)], tilt=[(tw, -1.0), (tw + 0.8, 2.2)])
        sam_shot(c, t, c3, c4, e, close=True, px=-14.0, tag='hook7'); finish(c, t, **grade('day'))
    else:                                                     # THE COMPARISON: two cards over the out of focus forest floor
        tb = fin(k) + 0.1; u = (t - c4) / (tb - c4); z = 1.0 + 0.04 * u
        c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2)
        c.drawImage(_floor_blur('day'), 0, 0, skia.SamplingOptions(skia.FilterMode.kLinear))
        c.restore()
        PL.dapples(c, t, PL.LOOKS['day']['shaft'][0], 0.13)
        _two_cards(c, t, c4, k)
        finish(c, t, **grade('day'))


# ====================================================================================================== inside views
RBC = dict(lit=(226, 88, 74), base=(200, 56, 58), dim=(158, 34, 48), dim_lit=(190, 50, 56))


def rbc(c, x, y, r, face=1.0, rot=0.0, a=1.0, soft=0.0, far=0.0):
    """a red blood cell as a biconcave disc: a round body with a lit rim and a dimple in the middle; face 1 = seen
    flat on, toward 0.4 = tipped nearly edge on (the dimple closes). far 0..1 hazes it into the plasma."""
    f = 0.40 + 0.60 * abs(face)
    mf = dict(MaskFilter=blur(soft)) if soft > 0.5 else {}
    hz = lambda col: mixc(col, (120, 26, 40), 0.62 * far)
    c.save(); c.translate(x, y); c.rotate(rot)
    body = skia.Path(); body.addOval(skia.Rect(-r, -r * f, r, r * f))
    if soft > 0.5:
        c.drawPath(body, P(hz(RBC['base']), 255 * a, **mf)); c.restore(); return
    c.drawPath(body, P(hz(RBC['lit']), 255 * a))
    c.save(); c.clipPath(body, True)
    c.drawOval(skia.Rect(-r + 0.10 * r, -r * f + 0.13 * r, r + 0.10 * r, r * f + 0.13 * r), P(hz(RBC['base']), 255 * a))
    dm = max(0.0, min(1.0, (f - 0.5) / 0.3))
    if dm > 0.01:
        d = skia.Path(); d.addOval(skia.Rect(-0.50 * r, -0.50 * r * f, 0.50 * r, 0.50 * r * f))
        c.drawPath(d, P(hz(RBC['dim']), 255 * a * dm))
        c.save(); c.clipPath(d, True); c.drawOval(skia.Rect(-0.50 * r + 0.13 * r, -0.50 * r * f + 0.16 * r, 0.50 * r + 0.13 * r, 0.50 * r * f + 0.16 * r), P(hz(RBC['dim_lit']), 255 * a * dm)); c.restore()
    c.restore(); c.restore()


_RS = np.random.default_rng(12)
V_FAR = [(_RS.uniform(0, 2400), _RS.uniform(190, 900), _RS.uniform(36, 52), _RS.uniform(46, 70), _RS.uniform(0, 6.28)) for _ in range(11)]
V_MID = [(k * 2700 / 9 + _RS.uniform(-90, 90), (250, 520, 800, 380, 700, 300, 610, 860, 450)[k], _RS.uniform(74, 98), _RS.uniform(150, 185), _RS.uniform(0, 6.28)) for k in range(9)]
V_TOK = [(k * 2500 / 7 + _RS.uniform(-80, 80), (330, 640, 470, 780, 250, 560, 880)[k], _RS.uniform(190, 220), _RS.uniform(0, 6.28)) for k in range(7)]
V_GATES = (575.0, 850.0, 1476.0)                              # carriers in the MIDDLE of wall cells (round 2: brain capillaries are sealed; glucose goes through the cells on GLUT1 carriers)
WALL_Y = (28.0, 116.0)                                        # the upper wall of the vessel (world y)
_VPIC = {}


def _carriers(cc, gx, glow=0.0):
    """a GLUT1 carrier in each membrane of one wall cell at x = gx: two rounded halves with a narrow channel between them"""
    for ym in (WALL_Y[1], WALL_Y[0]):
        for sx in (-1, 1):
            cc.drawRRect(rr(gx + sx * 30 - 16, ym - 26, gx + sx * 30 + 16, ym + 26, 14), P((214, 160, 84)))
            cc.drawRRect(rr(gx + sx * 30 - 12, ym - 22, gx + sx * 30 + 10, ym + 18, 11), P((246, 196, 112)))
        if glow > 0.01: cc.drawCircle(gx, ym, 40, P((255, 230, 160), 120 * glow, MaskFilter=blur(14)))


def _vessel_static():
    if 'bg' in _VPIC: return _VPIC['bg']
    surf = skia.Surface(W + 400, H + 560); cc = surf.getCanvas(); cc.translate(200, 520)
    sh = skia.GradientShader.MakeLinear([skia.Point(0, 100), skia.Point(0, 1000)], [C((92, 16, 32)), C((140, 30, 42)), C((150, 34, 44)), C((84, 13, 28))], [0, 0.35, 0.6, 1])
    cc.drawRect(skia.Rect(-200, 60, W + 200, H + 40), skia.Paint(Shader=sh))
    cc.drawOval(skia.Rect(-300, 330, W + 300, 760), P((196, 60, 56), 60, MaskFilter=blur(90)))
    rs = np.random.default_rng(3)
    cc.drawRect(skia.Rect(-200, -520, W + 200, WALL_Y[0] + 6), skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(0, -520), skia.Point(0, 30)], [C((150, 104, 132)), C((186, 136, 152))])))   # brain tissue
    for (x, y, r) in ((180, -150, 50), (640, -330, 44), (1040, -190, 40), (1560, -300, 52), (1790, -120, 42), (1300, -420, 40), (360, -420, 40)):   # a few nerve cells, hazy
        star = skia.Path()
        n = 5; ph = rs.uniform(0, 6.28)
        for i in range(n):
            a0 = ph + i * 6.283 / n
            tip = (x + r * rs.uniform(2.6, 3.6) * math.cos(a0), y + r * rs.uniform(2.6, 3.6) * math.sin(a0))
            l = (x + r * 0.55 * math.cos(a0 - 0.5), y + r * 0.55 * math.sin(a0 - 0.5)); q = (x + r * 0.55 * math.cos(a0 + 0.5), y + r * 0.55 * math.sin(a0 + 0.5))
            star.moveTo(*l); star.quadTo(x + r * 1.2 * math.cos(a0), y + r * 1.2 * math.sin(a0), *tip); star.quadTo(x + r * 1.2 * math.cos(a0), y + r * 1.2 * math.sin(a0), *q); star.close()
        cc.drawPath(star, P((206, 160, 176)))
        cc.drawCircle(x, y, r, P((214, 170, 184))); cc.drawCircle(x - r * 0.12, y - r * 0.12, r * 0.46, P((170, 118, 148)))
    for (y0, y1, flip) in ((WALL_Y[0], WALL_Y[1], 1), (H - 96, H + 40, -1)):                                       # the two walls: flat lining cells, each with its nucleus bulging into the blood
        cc.drawRect(skia.Rect(-200, y0, W + 200, y1), P((226, 124, 122)))
        cc.drawRect(skia.Rect(-200, y0 if flip > 0 else y1 - 12, W + 200, y0 + 12 if flip > 0 else y1), P((246, 160, 150)))
        x = -200.0; k = 0
        while x < W + 200:
            wd = 300 + 60 * math.sin(k * 2.1); edge = y1 if flip > 0 else y0
            b = skia.Path(); b.moveTo(x + 14, edge); b.cubicTo(x + wd * 0.3, edge + flip * 34, x + wd * 0.7, edge + flip * 34, x + wd - 14, edge); b.close()
            cc.drawPath(b, P((226, 124, 122)))
            cc.drawOval(skia.Rect(x + wd * 0.36, edge - 14 + flip * 4, x + wd * 0.64, edge + 14 + flip * 4), P((176, 76, 96)))
            cc.drawLine(x, y0 + 4, x, y1 - 4, SP((150, 56, 74), 5, 255))                                            # the border between two cells, sealed (tight junctions)
            for jy in (0.28, 0.5, 0.72): cc.drawRRect(rr(x - 9, lerp(y0, y1, jy) - 4, x + 9, lerp(y0, y1, jy) + 4, 4), P((120, 36, 58)))
            x += wd; k += 1
        cc.drawRect(skia.Rect(-200, (y1 + 30) if flip > 0 else (y0 - 44), W + 200, (y1 + 44) if flip > 0 else (y0 - 30)), P((60, 8, 22), 0))
    for gx in V_GATES:                                                                                           # the GLUT1 carriers: one in the blood side membrane and one in the brain side membrane of the same cell
        _carriers(cc, gx)
    _VPIC['bg'] = surf.makeImageSnapshot()
    return _VPIC['bg']


def _cross(t, tl, gx, lane, v=200.0):
    """a glucose ring that rides in, turns up to a carrier in the wall, passes through and drifts into the brain.
    tl = the time it reaches the wall. Returns (x, y, alpha, scale) or None."""
    d = t - tl
    if d < -1.5:                                              # still riding with the blood
        return gx - 200 + v * (d + 1.5), lane, 1.0, 1.0
    if d < 0:                                                 # leaving the stream, up to the wall
        u = sm((d + 1.5) / 1.5); u2 = (d + 1.5) / 1.5
        return gx - 200 + 200 * (1 - (1 - u2) ** 2), lerp(lane, WALL_Y[1] + 34, u), 1.0, 1.0
    if d < 0.7:                                               # through the wall
        u = sm(d / 0.7)
        return gx, lerp(WALL_Y[1] + 34, WALL_Y[0] - 40, u), 1.0, 1.0 - 0.14 * math.sin(math.pi * u)
    u = (d - 0.7) / 1.5
    if u >= 1: return None
    return gx + 30 * math.sin(u * 2.0 + gx), WALL_Y[0] - 40 - 120 * sm(u), 1 - sm((u - 0.45) / 0.55), 1.0


def vessel(c, t, ta, pan=0.0, crossers=(), flow=1.0, lens=False):
    """INSIDE A BLOOD VESSEL (full frame): red blood cells drift past, glucose rings ride in the plasma. pan 0..1 lifts
    the camera to the upper wall and the brain tissue beyond it. crossers: [(time at the wall, gate x, lane y)]."""
    d = t - ta + 3.0
    c.save(); c.translate(0, 400.0 * pan)
    c.drawImage(_vessel_static(), -200, -520, skia.SamplingOptions(skia.FilterMode.kLinear))
    cov = 1.0 if lens else 1 - sm(pan / 0.2)                  # at his neck (and until the camera rises): plain tissue round the vessel, no brain yet
    if cov > 0.01:
        c.drawRect(skia.Rect(-3000, -3000, 5000, WALL_Y[0] + 2), P((196, 104, 108), 255 * cov)); c.drawRect(skia.Rect(-3000, H - 2, 5000, 4000), P((196, 104, 108), 255 * cov))
    for (x0, y, r, v, ph) in V_FAR:
        x = (x0 + v * d * flow) % 2400 - 240
        rbc(c, x, y + 8 * math.sin(d * 0.5 + ph), r, math.cos(d * 0.5 + ph), 20 * math.sin(d * 0.3 + ph), far=1.0)
    for (x0, y, r, v, ph) in V_MID:
        x = (x0 + v * d * flow) % 2700 - 380
        rbc(c, x, y + 14 * math.sin(d * 0.6 + ph), r, math.cos(d * 0.42 + ph), 28 * math.sin(d * 0.33 + ph * 2))
    for (x0, y, v, ph) in V_TOK:
        x = (x0 + v * d * flow) % 2500 - 290
        SG.token(c, x, y + 10 * math.sin(d * 0.9 + ph), 0.36, 'glucose', rot=10 * math.sin(d * 0.7 + ph), glow=0.25, shadow=False)
    c.save(); c.clipRect(skia.Rect(-200, -520, W + 200, WALL_Y[1] + 80))
    for (tl, gx, lane) in crossers:
        q = _cross(t, tl, gx, lane)
        if q is None or q[2] <= 0.01: continue
        SG.token(c, q[0], q[1], 0.36 * q[3], 'glucose', rot=8 * math.sin(t * 1.4 + gx), a=q[2], glow=0.25 + 0.5 * bump(t, tl - 0.05, 0.2, 0.3, 0.5), shadow=False)
    c.restore()
    for gx in V_GATES:                                        # the carriers lie over a ring that is passing through
        for (tl, g2, lane) in crossers:
            if g2 == gx and 0.05 < t - tl < 0.65:
                _carriers(c, gx, glow=math.sin(math.pi * (t - tl - 0.05) / 0.6))
    if not lens and pan < 0.02:                               # now and then a cell passes close to the camera
        x = ((d - 3.6) * 560 * flow) % 4400 - 600
        rbc(c, x, 950 + 20 * math.sin(d * 0.4), 240, 0.85, 12, a=0.85, soft=16)
    c.restore()


# ====================================================================================================== s1
def s1(c, t):
    k = 's1'; t0, c1, c2, c3 = cues(k, 3)
    tL = ww(k, 'glucose') + 0.55; tF = ww(k, "It's") - 0.1; tV = tF + 0.75       # the lens opens, grows, fills the frame
    tP = ww(k, 'crackers', 0, after=c3) + 0.38              # he looks down on 'crackers'; the cut follows his eyes
    tb_ = ww(k, 'brain')
    cr = [(c2 + 1.5 + 0.62 * i, V_GATES[(i * 2) % 3], (300, 420, 360, 480, 330, 440)[i % 6]) for i in range(11)]
    if t < tV:                                                # SAM close; the lens opens at his neck
        tr = ww(k, 'running')
        e = face(t, bl=(t0 + 1.05,), lid=[(tr - 0.3, 0.62), (tr, 0.9)], look=[(tr - 0.25, (0.05, 0.8)), (tr - 0.12, (0.0, 0.1))],
                 brow=[(tr - 0.3, -0.2), (tr + 0.2, 0.15)], worry=0.4, smile=-0.25, tired=1.0, tilt=[(t0, -1.5), (tr - 0.3, -1.5), (tr + 0.4, 0.0)])
        an = sam_shot(c, t, t0, tV, e, close=True, z0=1.48, px=150.0, tag='s1a')       # round 3: framed wider and off centre (the head on bust repeated)
        if t > tL:
            lx, ly = an['lens']; ly += 62
            g = ua(t, tL, 0.45); f = sm((t - tF) / (tV - tF))
            r = lerp(132 * (0.7 + 0.3 * g), 1250, f)                 # round 2: the lens fades in near its size (a small red disc read as a button)
            cx, cy = lerp(lx, W / 2, f), lerp(ly, H / 2, f); sc = lerp(0.30, 1.0, f)
            circ = skia.Path(); circ.addCircle(cx, cy, r)
            c.saveLayerAlpha(None, int(255 * g))
            c.drawCircle(cx + 4, cy + 8, r + 6, P((30, 12, 10), 120 * (1 - f), MaskFilter=blur(12)))
            c.save(); c.clipPath(circ, True)
            c.translate(cx, cy); c.scale(sc, sc); c.translate(-W / 2, -H / 2 - 20 * (1 - f))
            vessel(c, t, tV, lens=(f < 0.999))
            c.restore()
            c.drawCircle(cx, cy, r, SP((255, 240, 222), 7 * (1 - f) + 1, 235 * (1 - f)))
            c.restore()
        finish(c, t, **grade('day'))
    elif t < c3:                                              # INSIDE THE VESSEL; from cue 2 up to the wall and the brain
        pan = sm((t - c2) / 1.3)
        vessel(c, t, tV, pan, cr)
        a = ua(t, tb_ - 0.15, 0.4)
        if a > 0.01:
            card(c, 400, 64, 1520, 190, a, rim=(255, 214, 196))
            text(c, 'brain:', 446, 148, 56, CREAM, a, 'xb')
            b = ua(t, ww(k, 'about') - 0.1, 0.35)
            w0 = K.width('brain: ', 56, 'xb')
            text(c, 'about 120 g of glucose a day', 446 + w0, 148, 56, mixc(CREAM, SG.GLU, 0.45), a * b, 'bold')
        finish(c, t, vig=0.2, warm=8)
    elif t < tP:                                              # SAM close: a steady supply; his eyes drop to the moss beside him
        tc = ww(k, 'crackers', 0, after=c3)
        e = face(t, bl=(c3 + 0.9,), lid=[(tc - 0.25, 0.95), (tc + 0.05, 0.6)], look=[(c3, (0.0, 0.15)), (tc - 0.2, (0.0, 0.15)), (tc - 0.06, (-0.5, 0.92))],
                 brow=[(c3, 0.3), (c3 + 0.6, 0.45)], worry=[(c3, 0.6), (c3 + 0.8, 0.95)], smile=[(c3, -0.3), (c3 + 0.8, -0.55)], tired=1.0,
                 tilt=[(c3 + 0.2, 0.0), (c3 + 1.2, -1.2), (tc - 0.3, -1.2), (tc + 0.2, -2.8)], yaw=[(tc - 0.3, 0.0), (tc + 0.1, -0.3)])
        sam_shot(c, t, c3, tP, e, close=True, z0=1.68, tag='s1c'); finish(c, t, **grade('day'))
    else:                                                     # INSERT: the empty wrapper on the moss (closer than in the hook)
        moss_set(c, t, tP, fin(k) + 0.25, z0=1.42, dz=0.05, px=(-140.0, -165.0), py=(52.0, 60.0), wind=(tP + 0.7, tP + 2.5))


# ====================================================================================================== s2
LUMEN = ((74, 60, 40), (46, 36, 26))                         # round 4: the gut contents are a dim olive brown, never the red of blood


def _lumen_bg(c, t, ta, wall_y=None):
    """the inside of the gut, warm and dim: soft far folds and drifting specks"""
    d = t - ta
    lgrad(c, (0, 0, W, H), LUMEN[0], LUMEN[1])
    c.drawOval(skia.Rect(200, 120, W - 200, 760), P((150, 126, 80), 50, MaskFilter=blur(120)))
    if wall_y is None:
        for k in range(9):                                    # far folds of the wall, out of focus
            x = k * 300 - 200 - (d * 9) % 300; h = 190 + 60 * math.sin(k * 1.7)
            c.drawRRect(rr(x, H - h, x + 190, H + 200, 95), P((122, 98, 70), 150, MaskFilter=blur(14)))
    rs = np.random.default_rng(8)
    for k in range(16):
        x = (rs.uniform(0, W) + d * rs.uniform(6, 18)) % W; y = rs.uniform(40, (wall_y or H) - 60) + 12 * math.sin(d * 0.5 + k)
        c.drawCircle(x, y, rs.uniform(3, 8), P((214, 196, 150), 44 + 20 * math.sin(d + k), MaskFilter=blur(2)))


def _waters(c, t, ta, y1, n=9, seed=4):
    """a few water molecules jiggling in the background"""
    rs = np.random.default_rng(seed); d = t - ta
    for k in range(n):
        x = (rs.uniform(0, W) + d * rs.uniform(-14, 14)) % W; y = rs.uniform(70, y1) + 16 * math.sin(d * 1.1 + k * 2.0)
        SG.water(c, x + 5 * math.sin(d * 3.1 + k), y, 0.34, rot=40 * math.sin(d * 0.9 + k * 1.3) + k * 50, a=0.5)


def _piece(c, rings, s, bonds=None, a=1.0):
    """rings = [(x, y, rot)] left to right; draws the V bridges between neighbours (bonds = which, default all) and the rings"""
    pts = []
    for i in range(len(rings) - 1):
        if bonds is not None and not bonds[i]: pts.append(None); continue
        p, q = rings[i], rings[i + 1]
        p0 = SG.tanchor('C1', p[0], p[1], s, rot=p[2]); p1 = SG.tanchor('C4', q[0], q[1], s, rot=q[2])
        pm = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + SG.VDEPTH * s)
        pts.append((p0, pm, p1))
    for b in pts:
        if b is not None: SG._bridge(c, b[0], b[1], b[2], s, SG.ALPHA, True, 0.0, a)
    for (x, y, rot) in rings: SG.token(c, x, y, s, 'glucose', rot=rot, a=a, shadow=False)
    return pts


CUTS = ((4, 0.0, 0.0), (1, 1.5, 0.85), (6, 2.1, 1.45))        # (bond, when its enzyme seats after "enzymes", when it is cut after "water"): INSIDE the chain


def _chain_cut(c, t, ta, k):
    """a long starch chain; enzymes seat on bonds inside it, a water molecule goes into each bond, the chain comes apart
    into pairs and short pieces (amylase works inside the chain)"""
    s = 0.50; n = 10; pitch = SG.PITCH_A * s; x0 = W / 2 - pitch * (n - 1) / 2; yc = 450.0
    te = ww(k, 'enzymes'); tw = ww(k, 'water') + 0.3
    TS = [te + a for (b, a, d) in CUTS]; TC = [tw + d for (b, a, d) in CUTS]
    R = []
    for i in range(n):
        x = x0 + i * pitch; y = yc + 9 * math.sin(t * 1.1 + i * 0.7); ro = 2.2 * math.sin(t * 1.1 + i * 0.7 + 1.2)
        for (b, _, _), tc in zip(CUTS, TC):
            x += (-1 if i <= b else 1) * 30 * sm((t - tc) / 1.5)
        R.append([x, y, ro])
    gA, gB, gC = (sm((t - tc) / 1.8) for tc in TC)
    for i in range(n):                                        # the pieces drift apart a little, each its own way
        pc = 0 if i <= 1 else 1 if i <= 4 else 2 if i <= 6 else 3
        R[i][1] += (-34 * gB, 18 * gA + 26 * gB, -30 * gA - 10 * gC, 34 * gC + 12 * gA)[pc]
        R[i][2] += (-5 * gB, 4 * gB, -4 * gC, 5 * gC)[pc]
    bonds = [True] * (n - 1)
    for (b, _, _), tc in zip(CUTS, TC):
        if t >= tc: bonds[b] = False

    def seat_of(b):
        p, q = R[b], R[b + 1]
        p0 = SG.tanchor('C1', p[0], p[1], s, rot=p[2]); p1 = SG.tanchor('C4', q[0], q[1], s, rot=q[2])
        return ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + SG.VDEPTH * s)
    for j, (b, _, _) in enumerate(CUTS):                      # the enzymes (drawn under the chain, their working face up at the bridge)
        ts, tc = TS[j], TC[j]
        seat = seat_of(b)
        if t < tc:
            u = sm((t - (ts - 0.8)) / 0.8)
            ex, ey = seat[0] + (1 - u) * (60 if j % 2 else -60), seat[1] + (1 - u) * 330; op = 1 - u
            rest = (ex, ey)
        else:
            u = sm((t - tc - 0.15) / 1.6)
            ex = x0 + b * pitch + pitch / 2 + (22 if j % 2 else -22) * u; ey = yc + SG.VDEPTH * s + 9 * math.sin(t * 1.1 + b * 0.7) * (1 - u) + 120 * u; op = 0.8 * sm((t - tc) / 0.3)
        if t > ts - 0.85: SG.enzyme(c, ex, ey, s, 'alpha', open=op, seed=j, lit=bump(t, tc - 0.25, 0.2, 0.15, 0.4))
    _piece(c, [tuple(r) for r in R], s, bonds)
    for j, (b, _, _) in enumerate(CUTS):                      # the water that goes into each bond
        ts, tc = TS[j], TC[j]; t_in = tc - 0.9
        if t_in - 0.3 < t < tc + 0.5:
            seat = seat_of(b)
            u = sm((t - t_in) / 0.85)
            wx = seat[0] + (1 - u) * (150 if j % 2 else -130); wy = seat[1] - 10 - (1 - u) ** 1.5 * 300
            if t < tc: SG.water(c, wx, wy, 0.62, rot=200 * (1 - u) + 20 * j, a=ua(t, t_in - 0.3, 0.25))
            fl = bump(t, tc - 0.06, 0.1, 0.05, 0.4)
            if fl > 0.01: c.drawCircle(seat[0], seat[1], 60 + 50 * fl, P(SG.WATER, 150 * fl, MaskFilter=blur(22), BlendMode=SCREEN))
    return te


CELL_W = 160.0
WALLY = (636.0, 866.0)                                        # the wall of intestinal cells (their tops, their bases)
VES_Y = 908.0
_WPIC = {}


def _wall_pic(veil=False):
    key = 'veil' if veil else 'wall'
    if key in _WPIC: return _WPIC[key]
    rec = skia.PictureRecorder(); cc = rec.beginRecording(skia.Rect(-100, 500, W + 100, H + 40))
    y0, y1 = WALLY
    if not veil:
        cc.drawRect(skia.Rect(-100, y1 - 6, W + 100, VES_Y + 6), P((238, 150, 146)))                               # the thin tissue under the cells
        x = -100.0; k = 0
        while x < W + 100:                                    # microvilli: the brush border
            cc.drawRRect(rr(x, y0 - 16 - 3 * math.sin(k * 1.3), x + 6, y0 + 8, 3), P((255, 196, 186))); x += 11; k += 1
    x = -80.0; k = 0
    while x < W + 100:
        body = rr(x + 3, y0, x + CELL_W - 3, y1, 26)
        if veil:
            cc.drawRRect(body, P((249, 164, 164), 84))
            cc.drawOval(skia.Rect(x + 44, y1 - 104 + 6 * math.sin(k * 2.0), x + CELL_W - 44, y1 - 34 + 6 * math.sin(k * 2.0)), P((206, 96, 118)))
            cc.drawOval(skia.Rect(x + 52, y1 - 98 + 6 * math.sin(k * 2.0), x + CELL_W - 62, y1 - 60 + 6 * math.sin(k * 2.0)), P((224, 122, 136)))
        else:
            cc.drawRRect(body, P((249, 164, 164)))
            cc.save(); cc.clipRRect(body, True)
            cc.drawRect(skia.Rect(x, y0, x + 26, y1), P((255, 190, 184)))
            cc.drawRect(skia.Rect(x + CELL_W - 30, y0, x + CELL_W, y1), P((232, 132, 136)))
            cc.restore()
            cc.drawOval(skia.Rect(x + 44, y1 - 104 + 6 * math.sin(k * 2.0), x + CELL_W - 44, y1 - 34 + 6 * math.sin(k * 2.0)), P((206, 96, 118)))
            cc.drawOval(skia.Rect(x + 52, y1 - 98 + 6 * math.sin(k * 2.0), x + CELL_W - 62, y1 - 60 + 6 * math.sin(k * 2.0)), P((224, 122, 136)))
        x += CELL_W; k += 1
    _WPIC[key] = rec.finishRecordingAsPicture()
    return _WPIC[key]


def _wall_vessel(c, t, ta):
    """the red vessel under the wall cells, its blood flowing to the right"""
    d = t - ta + 2.0
    lgrad(c, (0, VES_Y, W, H), (150, 34, 44), (104, 18, 32))
    c.drawRect(skia.Rect(0, VES_Y - 10, W, VES_Y + 8), P((226, 124, 122)))
    c.drawRect(skia.Rect(0, VES_Y - 10, W, VES_Y - 4), P((246, 160, 150)))
    rs = np.random.default_rng(21)
    for k in range(9):
        x = (k * 260 + rs.uniform(-60, 60) + d * rs.uniform(120, 150)) % 2340 - 210; y = (982, 1040, 1010)[k % 3] + 8 * math.sin(d * 0.7 + k)
        rbc(c, x, y, rs.uniform(50, 62), math.cos(d * 0.45 + k * 1.9), 24 * math.sin(d * 0.3 + k), far=0.25)


# every pair that reaches the wall: (x of its enzyme, when it is cut, when its two rings start through the wall)
def _wall_events(c2, c3):
    ev = [(400.0, c2 + 6.9), (1040.0, c2 + 7.45), (1680.0, c2 + 8.0), (720.0, c3 + 0.9), (1360.0, c3 + 1.5)]
    return [(x, tc, max(c3 + 0.25 + 0.42 * j, tc + 1.3)) for j, (x, tc) in enumerate(ev)]


def _wall_shot(c, t, ta, k, c2, c3):
    s = 0.46; seat_y = 566.0; pitch = SG.PITCH_A * s
    _lumen_bg(c, t, ta, WALLY[0])
    _waters(c, t, ta, 520, 7, 9)
    _wall_vessel(c, t, ta)
    c.drawPicture(_wall_pic())
    ev = _wall_events(c2, c3)
    for j, (x, tc, tg) in enumerate(ev):                      # the enzymes fixed in the brush border
        SG.enzyme(c, x, seat_y + 2 * math.sin(t * 1.3 + j), s, 'alpha', open=0.5 * (1 - bump(t, tc - 0.5, 0.3, 0.4, 0.4)), seed=j + 3, lit=bump(t, tc - 0.25, 0.2, 0.15, 0.4))
    inside = []
    for j, (x, tc, tg) in enumerate(ev):
        ts = tc - 0.5                                         # the pair is seated here
        u = sm((t - (ts - 2.2)) / 2.2)
        if t < ts - 2.6: continue
        by = seat_y - SG.VDEPTH * s
        if t < tc:                                            # the pair comes down and seats, its bridge in the enzyme's notch
            cy = by - (1 - u) * 420 + 8 * math.sin(t * 1.5 + j) * (1 - u); cx = x + (1 - u) * (70 if j % 2 else -70) + 14 * math.sin(t * 0.9 + j) * (1 - u)
            ro = 14 * (1 - u) * math.sin(t * 0.8 + j * 2)
            ca, sa = math.cos(math.radians(ro)), math.sin(math.radians(ro))
            _piece(c, [(cx - pitch / 2 * ca, cy - pitch / 2 * sa, ro), (cx + pitch / 2 * ca, cy + pitch / 2 * sa, ro)], s, a=ua(t, ts - 2.6, 0.4))
            uw = sm((t - (ts - 0.35)) / 0.8)
            if t > ts - 0.5: SG.water(c, x + (1 - uw) * (120 if j % 2 else -120), seat_y - 10 - (1 - uw) ** 1.5 * 260, 0.58, rot=180 * (1 - uw), a=ua(t, ts - 0.5, 0.25))
        else:
            fl = bump(t, tc - 0.06, 0.1, 0.05, 0.4)
            if fl > 0.01: c.drawCircle(x, seat_y, 56 + 46 * fl, P(SG.WATER, 150 * fl, MaskFilter=blur(20), BlendMode=SCREEN))
            for sx in (-1, 1):                                # two single rings: apart, waiting, then down through a cell into the blood
                g = sm((t - tc) / 0.8)
                hx = x + sx * (pitch / 2 + 26 * g); hy = by - 46 * g + 7 * math.sin(t * 1.6 + j + sx)
                tgo = tg + (0.0 if sx < 0 else 0.3)
                cellx = hx                                   # straight down through the cell beside the enzyme
                if t < tgo:
                    SG.token(c, hx, hy, s, 'glucose', rot=sx * 7 * g, shadow=False, glow=0.3 * fl)
                else:
                    d = t - tgo; u1 = sm(d / 0.6); u2 = sm((d - 0.6) / 1.5)
                    px_ = lerp(hx, cellx, u1); py_ = lerp(hy, WALLY[0] - 40, u1) + (VES_Y + 44 + 27 * ((3 * (2 * j + (sx > 0))) % 5) - (WALLY[0] - 40)) * u2
                    dv = max(0.0, d - 2.1)
                    px_ += (120 + 22 * ((2 * j + (sx > 0)) % 4)) * dv * sm(dv / 0.8); py_ += 6 * math.sin(dv * 1.2 + j)
                    sc = s * (1 - 0.1 * math.sin(math.pi * u2))
                    if WALLY[0] - 30 < py_ < VES_Y + 20: inside.append((px_, py_, sc, sx * 7 * (1 - u1)))
                    else: SG.token(c, px_, py_, sc, 'glucose', rot=sx * 7 * (1 - u1), shadow=False, glow=0.25)
    for j, (x, tc, tg) in enumerate(ev):                      # round 4: carriers in the top and bottom membranes of each cell a ring crosses
        for sx in (-1, 1):
            cx_ = x + sx * (pitch / 2 + 26)
            tgo = tg + (0.0 if sx < 0 else 0.3)
            for ym, tt in ((WALLY[0], tgo + 0.3), (WALLY[1], tgo + 1.0)):
                gl = bump(t, tt - 0.25, 0.2, 0.15, 0.4)
                for qx in (-1, 1):
                    c.drawRRect(rr(cx_ + qx * 26 - 13, ym - 22, cx_ + qx * 26 + 13, ym + 22, 12), P((214, 160, 84)))
                    c.drawRRect(rr(cx_ + qx * 26 - 10, ym - 18, cx_ + qx * 26 + 8, ym + 15, 9), P((246, 196, 112)))
                if gl > 0.01: c.drawCircle(cx_, ym, 36, P((255, 230, 160), 120 * gl, MaskFilter=blur(12)))
    for (px_, py_, sc, ro) in inside:                         # a ring inside a cell is seen through the cell
        SG.token(c, px_, py_, sc, 'glucose', rot=ro, shadow=False)
    c.save(); c.clipRect(skia.Rect(0, WALLY[0] + 2, W, WALLY[1])); c.drawPicture(_wall_pic(True)); c.restore()


def s2(c, t):
    k = 's2'; t0, c1, c2, c3 = cues(k, 3)
    tW = ww(k, 'until') + 0.0
    if t < c2:                                                # INSERT (warm morning): the two crackers on the opened wrapper, no hand
        tm = ww(k, 'this'); tf = ww(k, 'flour'); ts = ww(k, 'starch')
        tcard = ts - 0.75

        def over(cc, scr):
            pill(cc, 'this morning', 300, 130, (255, 220, 160), 52, ua(t, tm - 0.1, 0.35))
            b = ua(t, tcard, 0.35)
            if b <= 0.01: return
            qx, qy = scr(WRAP_AT[0] + 96, WRAP_AT[1] + 30)
            cc.drawLine(qx, qy, lerp(qx, 1080, b), lerp(qy, 700, b), SP((255, 236, 200), 5, 220 * b)); cc.drawCircle(qx, qy, 10, P((255, 236, 200), 255 * b))
            card(cc, 1040, 560, 1840, 960, b, rim=(255, 220, 160))
            grow = (t - (tcard + 0.12)) / 0.52                # the chain starts drawing as the card opens and is whole on "long chain of glucose"
            if grow > 0: SG.chain_alpha(cc, 1440, 700 + 3 * math.sin(t * 1.3), 0.46, 5, 0.0, grow=min(5.0, grow), lit_bond=None, a=min(1.0, b * 1.5))
            hw(cc, 'starch', 1440, 908, 92, CREAM, t, ts - 0.05, 0.6, 'center')
        moss_set(c, t, t0, c2, look='morning', what='crackers', z0=1.30, dz=0.05, px=(-30.0, -52.0), py=(172.0, 180.0), wind=(t0 + 2.6, t0 + 7.2), over=over)
    elif t < tW:                                              # INSIDE: enzymes cut the chain inside it
        _lumen_bg(c, t, c2)
        _waters(c, t, c2, 900, 9, 4)
        te = _chain_cut(c, t, c2, k)
        pill(c, 'enzymes', 960, 860, SG.ENZ, 50, K.win(t, te - 0.1, te + 2.4, 0.35, 0.4))
        tw_ = ww(k, 'water')
        pill(c, 'water', 640, 150, SG.WATER, 50, K.win(t, tw_ - 0.15, tW - 0.4, 0.35, 0.3))
        finish(c, t, vig=0.2, warm=14)
    else:                                                     # THE INTESTINAL WALL: pairs become single rings and cross into the blood
        _wall_shot(c, t, tW, k, c2, c3)
        tg = ww(k, 'single')
        pill(c, 'glucose', 720, 330, SG.GLU, 50, K.win(t, tg - 0.1, c3 + 0.6, 0.35, 0.4))
        pill(c, 'blood', 190, 1000, (255, 170, 160), 50, ua(t, ww(k, 'blood') - 0.5, 0.35))
        finish(c, t, vig=0.2, warm=14)


SCENES = {'hook': hook, 's1': s1, 's2': s2}
