"""Story beats s3, s4 and end of yt-apbio-03-carbohydrates (Sam, a lost day hiker, against a big tree in a temperate forest).
SCENES: s3, s4, end. Same conventions as story_a.py: Sam only from the front (medium close = places.behind_sam at z about
1.03 with cast.sam_medium at cy 520; close = z about 1.6 with cast.sam_close) and never as hands (fix round 1 removed every hand insert from these three beats); light
cast.DAY in day shots and cast.DUSK at dusk; a slow continuous push on every shot (z grows about 0.03); hard cuts between
shots; the finish of the place's look on every frame; cards and pills opaque, small, never over his face.
Every sugar comes from sugar.py. The liver, the sandwich and the gut tube are built in code from ref/objects.png.

DIRECTOR'S SHOT LIST (beat: time, shot)
s3    656.2  SAM medium close, day: tired, his eyes come up from the ground
      658.4  SAM close on the left; the opaque LIVER CARD on the right: "liver:" (659.0), "about 100 g" and the gauge
             fills (660.2); at 665.9 the card grows a lower strip: a sun crosses an arc and turns into a moon,
             "about a day" (670.2), while the gauge drains to nearly empty (674.9) and the granules in the liver go out
      675.4  SAM medium close: his head settles back against the bark
      681.9  SAM close: head back, eyes half closed, one long slow blink on "weak"
s4    885.9  BARK close; a dark window opens into the wood (888.6): straight chains of green glucose rings with teal
             beta bonds slide together, hydrogen bonds light; pill "cellulose" (892.2)
      895.2  CUT IN on the packed chains (no hand, fix round 1): one lilac enzyme of his comes up to a beta bond,
             pushes, does not fit, moves along to a second bond, pushes again and sinks away
      900.1  INSERT from straight above: two flakes of his tree's bark lying on the moss (no hand); the small FIBER
             CARD: a chain passes through a gut tube uncut, "fiber" (904.2)
      905.2  SAM close: his eyes leave the chip and go to screen right (906.0), the head follows a little
      907.3  THE DOE in the clearing, head down at the twigs; she lifts her head once (910.5 to 912.1), listens, and
             lowers it again (915.6 to 917.6); at 913.4 the round MICROBES CARD beside her (never over her head):
             rods and ovals round a teal chain, lilac enzymes cut it into single green rings, "microbes"
end   1032.6 DUSK: far off behind the trunks three soft warm glows walk through the mist, each with a faint swinging
             cone of lit mist and warm rims on the trunk edges beside it (no lamp and no person is seen)
      1037.9 SAM close at dusk: weak; the warm light crosses his face from screen left (1038.5 to 1040.4), his eyes
             open to it and he looks up, relieved
      1042.4 INSERT from straight above (no hands, fix round 1): half a sandwich in wax paper on an orange rescue
             blanket on the moss, in the light of a flashlight laid beside it (it rocks once and lies still); card:
             a short chain with amber bonds, "starch" (1046.9); the bonds light one after another on "alpha bonds"
      1052.3 HIS VIEW UP THE TRUNKS at dusk, warm light from below; a column of rings fades up inside the trunk and
             its teal bonds light one by one
      1058.0 (the last 20.7 s) the calm dusk forest, beams off, nothing moving in the lower two thirds; in the TOP THIRD
             "levlprep.com" is written (1062.6); at 1068.4 it moves left and the small card "next: lipids" (oil drops
             floating on water) comes in beside it, also in the top third
"""
import sys, math
sys.path[:0] = ['/home/claude/lv_b03', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import numpy as np
import skia
import kit as K
from kit import C, P, SP, sm, W, H, text, blur, AMBER, CREAM, NAVY, INK2
from base import cue, cues, ww, ua, hw
from fin import finish, rr, poly, mixc, lgrad
import places as PL
import story_a as SA
import cast as CA
from cast import E, LOOKS, mix_e
import deer as DE
import sugar as SU
from lpk import smooth_closed
from art import op

CARD = (14, 18, 44)
TAU = 2 * math.pi
CARD_EDGE = (90, 104, 170)
MICROBE = ((222, 204, 128), (186, 166, 96), (244, 232, 176))      # straw rods and ovals: body, shade, highlight
END_RINGS = True                                                  # the column of rings in the trunk in the end beat's view up


def lerp(a, b, u): return a + (b - a) * u


def kf(t, keys):
    """a value that eases between keys [(time, value), ...]"""
    if t <= keys[0][0]: return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t < t1: return lerp(v0, v1, sm((t - t0) / (t1 - t0)))
    return keys[-1][1]


def bump(t, t0, up=0.3, hold=0.5, down=0.5):
    return sm((t - t0) / up) * (1 - sm((t - t0 - up - hold) / down))


def uu(t, ta, tb): return max(0.0, min(1.0, (t - ta) / max(0.1, tb - ta)))


def done(c, t, look):
    finish(c, t, **PL.LOOKS[look]['grade'])


def panel(c, x0, y0, x1, y1, r=28, edge=CARD_EDGE):
    """an opaque card with a soft shadow"""
    c.drawRRect(rr(x0 + 6, y0 + 14, x1 + 6, y1 + 14, r), P((2, 4, 14), 140, MaskFilter=blur(16)))
    c.drawRRect(rr(x0, y0, x1, y1, r), P(CARD))
    c.drawRRect(rr(x0 + 2, y0 + 2, x1 - 2, y1 - 2, r - 2), SP(edge, 3.5))


def layer(c, a, dy=14.0):
    """content that fades in and settles up a few pixels; returns False when there is nothing to draw (then no restore)"""
    if a <= 0.01: return False
    c.saveLayerAlpha(None, int(255 * min(1.0, a))); c.translate(0, dy * (1 - sm(a)))
    return True


# ====================================================================================================== Sam's shots
F_SAM = PL.FOCUS['behind_sam']
SINK_BR = 2.4                                                     # breaths below rest: the shoulders come down 6 sheet units (9 px medium close, 15 px close)


def sam_shot(c, t, ta, tb, e, look='day', light=None, close=True, cx=960.0, cy=None, dz=0.03, warm=0.0, wx=None, sink=0.0, zc=None):
    """Sam against his trunk. close: z 1.6 to 1.63 with cast.sam_close; else the medium close, z 1.03 to 1.06, cy 520.
    cx: where the point between his eyes sits on screen (the trunk pans with him). sink 0..1: his shoulders drop (the breath
    let out and not taken back: the cast's own breath range, run past its low end) and the head sinks with them.
    Draws everything but the finish."""
    u = uu(t, ta, tb)
    z0 = zc if zc is not None else (1.6 if close else 1.03); z = z0 + dz * u
    cy = (470.0 if close else 520.0) if cy is None else cy
    px = (960.0 - cx) / z0; py = 0.0 if close else -50.0
    PL.behind_sam(c, t, look, z, px, py, part='back', warm=0.5 * warm, wx=wx)        # round 4: a weaker pool on the bark (it read as a halo disc)
    if warm > 0.01:                                           # round 3: his own shadow on the bark (the light comes from the front), so the warm pool does not ring his head as a halo
        lx_ = wx if wx is not None else cx
        ox = -(lx_ - cx) * 0.35; sc_ = (z / z0) * (1.0 if close else 0.62)
        sh = skia.Path(); sh.addOval(skia.Rect(cx + ox - 265 * sc_, cy - 440 * sc_, cx + ox + 265 * sc_, cy + 300 * sc_))
        sh.addRRect(skia.RRect.MakeRectXY(skia.Rect(cx + ox - 520 * sc_, cy + 260 * sc_, cx + ox + 520 * sc_, cy + 1200 * sc_), 200 * sc_, 200 * sc_))
        c.save(); c.translate(0, -24 * sc_); c.drawPath(sh, P((6, 8, 22), 150 * min(1.0, warm), MaskFilter=blur(44))); c.restore()   # the torch is held low, so the shadow rises a little
    k = z / (1.6 if close else 1.03)                          # zc zooms Sam with the trunk
    c.save(); c.translate(*F_SAM); c.scale(k, k); c.translate(-F_SAM[0], -F_SAM[1])
    light = light or CA.DAY; fn = CA.sam_close if close else CA.sam_medium
    kw = dict(br=CA.breath(t) * (1 - 0.35 * sink) - SINK_BR * sink) if sink > 0.001 else {}
    if light.beam > 0.004:                                    # the flashlight: the cast's own beam is drawn in strips that show on flat cloth, so the same light is laid on here as one smooth gradient
        sc = CA.S_CLOSE if close else CA.S_MED
        c.saveLayer(skia.Rect(cx - 275 * sc, cy - 160 * sc, cx + 275 * sc, cy + 820 * sc), None)
        an = fn(c, e, light.with_(beam=0.0, tint_a=0.0), t, cx=cx, cy=cy, **kw)
        smooth_light(c, light, cx + light.beam_x * 190.0 * sc, 190.0 * sc)
        c.restore()
    else:
        an = fn(c, e, light, t, cx=cx, cy=cy, **kw)
    c.restore()
    if not close:
        import story_a as _SA
        _SA.fore_lip(c, t, look, z, px, py - 42.0)
    PL.behind_sam(c, t, look, z, px, py, part='front', fin=False)
    return an


def smooth_light(c, light, bx, half):
    """cast._relight's tint and warm beam (same colours, same falloff) as ONE smooth gradient that multiplies whatever is in
    the current layer. bx: screen x of the beam's centre, half: the cast's half width in px."""
    ta = max(0.0, min(1.0, light.tint_a)); tc = tuple(lerp(255.0, v, ta) for v in light.tint)
    warm = tuple(lerp(tc[i], (255, 236, 200)[i], light.beam) for i in range(3))
    n = 40; r = half * 1.5; cols = []; pos = []
    for i in range(n + 1):
        u = abs(i / n * 2 - 1); g = 0.5 + 0.5 * math.cos(math.pi * u)
        cols.append(C(tuple(lerp(tc[j], warm[j], g) for j in range(3)))); pos.append(i / n)
    sh = skia.GradientShader.MakeLinear([skia.Point(bx - r, 0), skia.Point(bx + r, 0)], cols, pos)
    c.drawPaint(skia.Paint(Shader=sh, BlendMode=skia.BlendMode.kModulate))


def alive(e, t, seed=0.0, amt=1.0):
    """the small drift of living eyes"""
    lx, ly = e.look
    e.look = (lx + 0.035 * amt * math.sin(t * 0.83 + seed), ly + 0.025 * amt * math.sin(t * 1.21 + 2 * seed))
    return e


def e_tired(t, up=0.0):
    """tired, eyes on the ground (up = 0) or lifted to nothing in particular (up = 1)"""
    a = LOOKS['tired_down']
    b = E(lid=0.8, look=(0.0, 0.14), brow=-0.1, worry=0.32, smile=-0.22, tired=0.95, tilt=-1.0)
    return mix_e(a, b, up)


# ====================================================================================================== the liver card (s3)
_LIV = [(37, 189), (44, 194), (54, 193), (94, 164), (146, 144), (162, 128), (168, 132), (171, 142), (175, 143), (177, 125), (203, 120), (221, 110), (269, 58), (271, 47), (266, 42), (250, 38), (230, 36),
        (194, 37), (191, 35), (160, 36), (147, 32), (135, 33), (117, 29), (83, 30), (60, 38), (50, 45), (34, 64), (26, 90), (26, 127)]      # the outline read off ref/objects.png (sheet px, liver crop)
_LIV_BODY = [(37, 189), (48, 194), (94, 164), (146, 144), (166, 128), (190, 123), (221, 110), (269, 58), (271, 47), (264, 41), (230, 36), (190, 35), (147, 32), (117, 29), (83, 30), (60, 38), (34, 64), (26, 90), (26, 127), (28, 165)]
LIV_COL, LIV_SH, LIV_HI, LIV_LIG = (165, 73, 58), (138, 56, 46), (198, 112, 92), (228, 172, 122)
_GRAN = None


def liver_path():
    return smooth_closed([(x - 148.0, y - 112.0) for x, y in _LIV_BODY])


def _granules():
    global _GRAN
    if _GRAN is None:
        pth = liver_path(); rs = np.random.default_rng(11); out = []
        while len(out) < 34:
            x, y = rs.uniform(-118, 118), rs.uniform(-78, 76)
            if not pth.contains(x, y): continue
            if any(not pth.contains(x + dx, y + dy) for dx, dy in ((9, 0), (-9, 0), (0, 9), (0, -9))): continue
            if 10 < x < 36: continue                                     # not on the ligament
            if any(math.hypot(x - q[0], y - q[1]) < 17 for q in out): continue
            out.append((x, y, rs.uniform(0, 1)))
        out.sort(key=lambda q: q[2]); _GRAN = out
    return _GRAN


def liver(c, x, y, s, level=1.0, t=0.0):
    """the liver of ref/objects.png (big right lobe on screen left, the pale ligament, the tapering left lobe), with its
    glycogen as amber granules: level 0..1 = how many are still there"""
    c.save(); c.translate(x, y); c.scale(s, s)
    body = liver_path()
    c.drawPath(body, P(LIV_COL))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    q = skia.Path(body); q.offset(-5, -9); c.drawPath(op(body, q, skia.PathOp.kDifference_PathOp), P(LIV_SH))          # the one shade band along the lower edge
    lig = smooth_closed([(-11, -81), (10, -79), (30, -80), (45, -77), (34, -70), (27, -58), (25, -30), (26, 0), (29, 14), (27, 28), (23, 31), (20, 18), (18, 0), (17, -30), (14, -58), (4, -70)])
    c.drawPath(lig, P(LIV_LIG))
    c.restore()
    hi = skia.Path(); hi.moveTo(-104, -14); hi.cubicTo(-104, -44, -86, -62, -58, -66); c.drawPath(hi, SP(LIV_HI, 11, 200))
    c.drawLine(46, -62, 88, -65, SP(LIV_HI, 9, 200))
    g = _granules(); n = len(g)
    for i, (gx, gy, _) in enumerate(g):
        a = sm((level * n - i) / 1.5 + 0.0)
        if a <= 0.01: continue
        r = 5.2 * (0.9 + 0.1 * math.sin(t * 1.3 + i))
        c.drawCircle(gx, gy, r + 2.2, P(LIV_SH, 150 * a)); c.drawCircle(gx, gy, r, P(SU.ALPHA, 255 * a)); c.drawCircle(gx - 1.5, gy - 1.6, r * 0.36, P((255, 236, 180), 220 * a))
    c.restore()


def gauge(c, x, y0, y1, w, level, t=0.0):
    """a standing tube: amber glycogen up to level"""
    r = w / 2
    tube = rr(x - r, y0, x + r, y1, r)
    c.drawRRect(tube, P((8, 11, 30)))
    c.save(); c.clipRRect(tube, True)
    yl = lerp(y1 - 6, y0 + 10, max(0.0, min(1.0, level))) + 1.6 * math.sin(t * 1.7)
    c.drawRect(skia.Rect(x - r, yl, x + r, y1), P(SU.ALPHA))
    c.drawRect(skia.Rect(x - r, yl, x - r + w * 0.26, y1), P((255, 222, 150), 150))
    c.drawRect(skia.Rect(x + r - w * 0.2, yl, x + r, y1), P((206, 140, 50), 170))
    c.drawRect(skia.Rect(x - r, yl - 3, x + r, yl + 4), P((255, 232, 170)))
    c.restore()
    c.drawRRect(tube, SP(INK2, 4, 230))
    for i in range(1, 4):
        yy = lerp(y1, y0, i / 4); c.drawLine(x + r + 8, yy, x + r + (26 if i == 2 else 18), yy, SP(INK2, 3.5, 200))


def sun(c, x, y, r, a=1.0, t=0.0):
    if a <= 0.01: return
    col = (255, 214, 92)
    for i in range(8):
        an = math.radians(i * 45 + 6 * math.sin(t * 0.6)); c.drawLine(x + math.cos(an) * r * 1.35, y + math.sin(an) * r * 1.35, x + math.cos(an) * r * 1.78, y + math.sin(an) * r * 1.78, SP(col, r * 0.2, 255 * a))
    c.drawCircle(x, y, r, P(col, 255 * a)); c.drawCircle(x - r * 0.28, y - r * 0.3, r * 0.34, P((255, 240, 180), 200 * a))


def moon(c, x, y, r, a=1.0):
    if a <= 0.01: return
    full = skia.Path(); full.addCircle(x, y, r); bite = skia.Path(); bite.addCircle(x + r * 0.5, y - r * 0.28, r * 0.9)
    c.drawPath(op(full, bite, skia.PathOp.kDifference_PathOp), P((236, 238, 250), 255 * a))


LC = dict(x0=1100.0, x1=1820.0, y0=168.0, h1=486.0, h2=676.0)     # the liver card


FCD = dict(x0=1110.0, x1=1830.0, y0=200.0, y1=760.0)               # round 4: the card for "burn fat, and build new glucose out of other molecules"


def _bolt(c, x, y, k, a):
    c.drawPath(poly([(x - 10 * k, y - 34 * k), (x + 16 * k, y - 34 * k), (x + 2 * k, y - 4 * k), (x + 18 * k, y - 4 * k), (x - 14 * k, y + 38 * k), (x - 2 * k, y + 6 * k), (x - 18 * k, y + 6 * k)]), P((255, 214, 90), 255 * a))


def fat_card(c, t, k, ta):
    """two rows, science checked (round 4): fat is burned for energy (fatty acids cannot become glucose in humans); new
    glucose is built from OTHER molecules (amino acids from protein, glycerol, lactate), drawn as small beads"""
    a = ua(t, ta, 0.4)
    if not layer(c, a): return
    x0, x1, y0, y1 = FCD['x0'], FCD['x1'], FCD['y0'], FCD['y1']
    panel(c, x0, y0, x1, y1, edge=SU.GLU)
    tf, tb, to = ww(k, 'fat') - 0.2, ww(k, 'build') - 0.1, ww(k, 'other') - 0.15
    # row 1: fat -> energy
    burn = ua(t, tf, 3.5); ry = y0 + 130
    for i, (dx, dy, r) in enumerate(((0, -18, 46), (-62, 30, 32), (58, 28, 36))):
        rr_ = r * (1 - 0.45 * burn) * (1 + 0.02 * math.sin(t * 2 + i))
        cx, cy = x0 + 170 + dx, ry + dy
        c.drawCircle(cx, cy, rr_, P((236, 190, 70))); c.drawCircle(cx - rr_ * 0.3, cy - rr_ * 0.3, rr_ * 0.35, P((255, 236, 160), 200))
    text(c, 'fat', x0 + 170, ry + 110, 50, (244, 200, 84), ua(t, tf, 0.3), 'bold', 'center')
    ar1 = ua(t, tf + 0.3, 0.4)
    if ar1 > 0.01:
        xa, xb = x0 + 290, x0 + 290 + 150 * ar1
        c.drawLine(xa, ry, xb, ry, SP(CREAM, 7, 255 * ar1)); c.drawPath(poly([(xb + 18, ry), (xb - 6, ry - 16), (xb - 6, ry + 16)]), P(CREAM, 255 * ar1))
    pb = ua(t, tf + 0.6, 0.4) * (1 + 0.12 * math.sin(t * 6))
    if pb > 0.01: _bolt(c, x0 + 560, ry, 1.5 * pb, min(1.0, pb))
    c.drawLine(x0 + 40, y0 + 290, x1 - 40, y0 + 290, SP(CARD_EDGE, 2.5, 150))
    # row 2: other molecules -> new glucose
    ry2 = y0 + 410
    for i in range(6):                                           # amino acids and glycerol: small beads of a few colours
        g = ua(t, to + 0.08 * i, 0.3)
        if g > 0.01:
            bx_, by_ = x0 + 100 + (i % 3) * 66, ry2 - 34 + (i // 3) * 70 + 4 * math.sin(t * 2 + i)
            c.drawCircle(bx_, by_, 22, P(((170, 160, 210), (236, 150, 120), (150, 200, 220))[i % 3], 255 * g))
    text(c, 'other molecules', x0 + 186, ry2 + 112, 36, CREAM, ua(t, to, 0.3), 'bold', 'center')
    ar2 = ua(t, tb - 0.3, 0.4)
    if ar2 > 0.01:
        xa, xb = x0 + 300, x0 + 300 + 120 * ar2
        c.drawLine(xa, ry2, xb, ry2, SP(CREAM, 7, 255 * ar2)); c.drawPath(poly([(xb + 18, ry2), (xb - 6, ry2 - 16), (xb - 6, ry2 + 16)]), P(CREAM, 255 * ar2))
    for i in range(2):                                           # new glucose, one ring at a time
        g = ua(t, tb + 0.4 * i, 0.4)
        if g > 0.01: SU.token(c, x0 + 560, ry2 - 40 + 90 * i, 0.5 * (0.7 + 0.3 * g), 'glucose', a=g, shadow=False)
    text(c, 'new glucose', x0 + 560, ry2 + 112, 40, SU.GLU, ua(t, tb + 0.2, 0.3), 'bold', 'center')
    c.restore()


def liver_card(c, t, k, ta):
    c2 = cue(k, 2)
    a = ua(t, ta, 0.45)
    if not layer(c, a): return
    x0, x1, y0 = LC['x0'], LC['x1'], LC['y0']; xm = (x0 + x1) / 2
    grow = ua(t, c2 - 0.1, 0.6)
    y1 = y0 + lerp(LC['h1'], LC['h2'], grow)
    panel(c, x0, y0, x1, y1)
    t_liv = ww(k, 'liver'); t_100 = ww(k, 'roughly') - 0.1
    wl = K.width('liver: ', 52, 'bold'); wr = K.width('about 100 g', 52, 'bold'); tx0 = xm - (wl + wr) / 2
    text(c, 'liver:', tx0, y0 + 80, 52, CREAM, ua(t, t_liv - 0.1, 0.3), 'bold')
    text(c, 'about 100 g', tx0 + wl, y0 + 80, 52, SU.ALPHA, ua(t, t_100, 0.35), 'bold')
    fill = ua(t, t_100, 1.0)                                     # the gauge fills as the number is said
    t_d0 = c2 + 1.0; t_d1 = ww(k, 'used') + 0.5                  # and drains over "about a day" to nearly empty
    lvl = fill * lerp(1.0, 0.07, sm((t - t_d0) / (t_d1 - t_d0)) if t > t_d0 else 0.0)
    liver(c, x0 + 254, y0 + 268, 1.82, lvl, t)
    gauge(c, x1 - 132, y0 + 128, y0 + 398, 78, lvl, t)
    text(c, 'glycogen', x1 - 132, y0 + 452, 40, INK2, ua(t, t_100 + 0.3, 0.3), 'semi', 'center')
    if grow > 0.01:                                              # the lower strip: a day goes by
        c.save(); c.clipRRect(rr(x0, y0, x1, y1, 28), True)
        ax0, ax1, ab, ah = x0 + 96, x1 - 96, y0 + 636, 104.0
        c.drawLine(x0 + 40, y0 + 486, x1 - 40, y0 + 486, SP(CARD_EDGE, 2.5, 150 * grow))
        arc = skia.Path(); arc.moveTo(ax0, ab); arc.cubicTo(ax0 + 120, ab - ah * 1.33, ax1 - 120, ab - ah * 1.33, ax1, ab)
        c.drawPath(arc, skia.Paint(AntiAlias=True, Color=C(INK2, 150 * grow), Style=skia.Paint.kStroke_Style, StrokeWidth=4, StrokeCap=skia.Paint.kRound_Cap, PathEffect=skia.DashPathEffect.Make([2, 16], 0)))
        v = sm((t - (c2 + 0.5)) / (t_d1 - 0.2 - (c2 + 0.5))) if t > c2 + 0.5 else 0.0
        v = 0.04 + 0.92 * (0.5 * v + 0.5 * uu(t, c2 + 0.5, t_d1 - 0.2))   # steady, with a soft start and stop
        pos, _ = skia.PathMeasure(arc, False).getPosTan(skia.PathMeasure(arc, False).getLength() * v)
        night = sm((v - 0.44) / 0.14)
        sun(c, pos.x(), pos.y(), 25, (1 - night) * grow, t); moon(c, pos.x(), pos.y(), 27, night * grow)
        hw(c, 'about a day', xm, ab + 2, 46, CREAM, t, ww(k, 'about', 0, after=c2) - 0.1, 0.7, 'center')
        c.restore()
    c.restore()


def s3(c, t):
    k = 's3'; t0, c1, c2, c3 = cues(k, 3)
    tB = ww(k, 'An') - 0.1; tD = ww(k, 'That', 0, after=c3) - 0.05; tw = ww(k, 'weak')
    if t < tB:                                                # SAM medium close: tired, the eyes come up
        e = alive(e_tired(t, kf(t, [(t0 + 0.5, 0.0), (t0 + 1.3, 1.0)])), t, 0.3)
        sam_shot(c, t, t0, tB, e, close=True, cx=1290.0)              # round 2: closes only (the medium shot ended his body at the moss)
    elif t < c3:                                              # SAM close on the left, the liver card on the right
        e = e_tired(t, 1.0)
        dn = kf(t, [(ww(k, 'the', 0, after=c2 + 6) - 0.2, 0.0), (ww(k, 'nearly'), 1.0)])          # "the glycogen in the liver is nearly used up": his eyes sink
        e = mix_e(e, E(lid=0.62, look=(0.04, 0.62), brow=-0.05, worry=0.62, smile=-0.36, tired=1.0, tilt=-2.2), dn)
        e.worry += 0.2 * ua(t, c2, 1.5) * (1 - dn)
        sam_shot(c, t, tB, c3, alive(e, t, 1.1), close=True, cx=556.0)
        liver_card(c, t, k, tB + 0.25)
    elif t < tD:                                              # SAM medium close: the head settles back against the bark
        a = e_tired(t, 0.6); a.worry = 0.5
        e = mix_e(a, LOOKS['weak'], kf(t, [(c3 + 0.7, 0.0), (c3 + 2.6, 1.0)]))
        sam_shot(c, t, c3, tD, alive(e, t, 2.0, 0.6), close=True, cx=720.0, sink=kf(t, [(c3 + 0.9, 0.0), (c3 + 3.0, 1.0)]))
        fat_card(c, t, k, ww(k, 'burn') - 0.3)
    else:                                                     # SAM close: head back, eyes half closed, one long slow blink
        e = mix_e(LOOKS['weak'], LOOKS['weak'], 0.0)
        e.lid *= 1 - 0.82 * bump(t, tw - 0.1, 0.45, 0.5, 0.9)
        e.worry += 0.15 * ua(t, ww(k, 'hungry') - 0.2, 0.6)
        sam_shot(c, t, tD, tD + 6.4, alive(e, t, 0.7, 0.5), close=True, sink=1.0)
    done(c, t, 'day')


# ====================================================================================================== s4: bark, hand, chip, doe
def scaled(c, view, k):
    f = PL.FOCUS[view]
    c.save(); c.translate(*f); c.scale(k, k); c.translate(-f[0], -f[1])


def relit(c, R, light, half, centre, draw):
    """an object under the same scene light as his hands (the cast's own relight)"""
    c.saveLayer(R, None); draw(); CA._relight(c, R, light, half, centre=centre); c.restore()


def wood_bundle(c, x, y, s, rows=4, n=6, gap=0.0, hb=0.0, a=1.0, lit=None):
    """Cellulose in the wood, in the colours of every other cellulose in this video: glucose green rings (sugar.GLU), teal
    beta bonds (sugar.BETA), the coral bridging oxygen; white dotted hydrogen bonds between the rows. The geometry is
    sugar.bundle's (rings from sugar.token, bridges from sugar._bridge). lit: (row, bond, 0..1) glows one bond.
    Returns the rows: dict(y, x0, bonds=[(x, y)])."""
    if a <= 0.01: return []
    if a < 0.995: c.saveLayerAlpha(None, int(255 * a))
    row_h = (58 + SU.ARM) * 2 + 40 + 190 * sm(gap); P_ = SU.PITCH_B
    ys = [y + (j - (rows - 1) / 2) * row_h * s for j in range(rows)]; cx0 = x - (n - 1) * P_ * s / 2
    out = []
    for j in range(rows):
        for k in range(n):
            SU.token(c, cx0 + k * P_ * s, ys[j], s, 'glucose', flip=((k + j) % 2 == 1), col=SU.GLU, stubs=True, shadow=False)
        bonds = []
        for k in range(n - 1):
            xa = cx0 + k * P_ * s; pm = (xa + P_ * s / 2, ys[j]); bonds.append(pm)
            SU._bridge(c, (xa + 120 * s, ys[j]), pm, (xa + (P_ - 120) * s, ys[j]), s, SU.BETA, True, lit[2] if (lit and lit[0] == j and lit[1] == k) else 0.0)
        out.append(dict(y=ys[j], x0=cx0, bonds=bonds))
    ha = hb * (1 - sm(gap / 0.5)) if gap > 0 else hb
    if ha > 0.01:
        for j in range(rows - 1):
            for k in range(n):
                fl = ((k + j) % 2 == 1); lx = cx0 + k * P_ * s + (-60 if fl else 60) * s
                y0 = ys[j] + (58 + (SU.ARM if fl else 30)) * s; y1 = ys[j + 1] - (58 + (SU.ARM if fl else 30)) * s
                if y1 - y0 < 4 * s: continue
                PL.rglow(c, lx, (y0 + y1) / 2, 46 * s, 46 * s, (255, 255, 255), 100 * ha)
                for q in range(3): c.drawCircle(lx, lerp(y0 + 13 * s, y1 - 13 * s, q / 2), max(1.6, 5.5 * s), P((255, 255, 255), 245 * ha))
    if a < 0.995: c.restore()
    return out


# ---- bark that has come off his tree, lying on the moss (from straight above). Local units: x along the grain.
_FLAKE = [(-212, -50), (-152, -84), (-62, -93), (30, -86), (120, -95), (186, -76), (216, -42), (197, -10), (226, 20), (203, 58), (150, 85), (60, 93), (-30, 86), (-120, 95), (-188, 78), (-216, 44), (-196, 10), (-224, -18)]
_FURROWS = [[(-222, -34), (-150, -42), (-60, -30), (20, -40), (110, -32), (214, -44)], [(-198, 18), (-120, 30), (-40, 20), (50, 32), (130, 22), (224, 26)]]
_SMALL = [(-112, -30), (-70, -52), (-10, -56), (60, -50), (104, -36), (118, -6), (100, 30), (40, 50), (-30, 54), (-88, 44), (-120, 12)]


def _band(pts, w0, w1):
    return PL.taper(pts, w0, w1)


def bark_flakes(c, x, y, s, look='day'):
    """Two flakes of his tree's bark on the moss, in the trunk's own colours. The big one lies with its rough outer face up:
    a plate bowed across the grain (lightest along its crest, darker toward both long edges), three ridges parted by two
    deep furrows, its thickness and the pale inner bark showing along the near edge and the broken end. The small one
    lies the other way up: the smooth pale inner face, hollow like a trough, with the dark outer bark as a rim."""
    bk = PL.LOOKS[look]['bark']; pale = mixc(bk['edge'], (240, 208, 160), 0.6); pale_sh = mixc(pale, bk['shade'], 0.42)
    c.save(); c.translate(x, y); c.scale(s, s)
    # ---------------------------------------------------------------- the big flake, outer face up
    c.save(); c.rotate(-17.0)
    body = poly(_FLAKE)
    c.drawPath(poly([(px + 16, py + 30) for px, py in _FLAKE]), P((8, 22, 10), 130, MaskFilter=blur(15)))                # its shadow on the moss
    c.drawPath(poly([(px + 5, py + 17) for px, py in _FLAKE]), P(pale_sh))                                                 # thickness: the pale inner bark, in shade below
    c.drawPath(poly([(px + 5, py + 17) for px, py in _FLAKE[5:10]] + [_FLAKE[9], _FLAKE[5]]), P(pale))                     # ... and lit at the broken end
    c.drawPath(body, P(bk['edge']))                                                                                         # the lit rim of the outer face (top and left)
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    c.save(); c.translate(-5, 7); c.drawPath(body, P(bk['base'])); c.restore()
    c.drawPath(poly([(-240, -62), (240, -66), (240, 6), (-240, 10)]), P(bk['lit']))                                         # the crest of the bow catches the light
    c.drawPath(poly([(-240, 52), (240, 48), (240, 120), (-240, 120)]), P(bk['shade']))                                      # the side that turns away
    for f in _FURROWS:                                                                                                      # two deep furrows along the grain, lit lip below each
        c.drawPath(_band([(px, py + 7) for px, py in f], 7, 5), P(bk['edge'], 210))
        c.drawPath(_band(f, 13, 9), P(bk['dark']))
    for (ax, ay, bx, by, w) in ((-150, -80, -138, -46, 5.0), (-30, -24, -22, 18, 5.5), (70, -84, 62, -44, 5.0), (120, 30, 128, 78, 5.0), (-110, 34, -118, 82, 4.5), (168, -30, 160, 14, 4.5)):
        mx, my = (ax + bx) / 2, (ay + by) / 2                                                                               # short cracks across the ridges: this is what makes it bark
        c.drawPath(poly([(ax, ay), (mx + w, my), (bx, by), (mx - w, my)]), P(bk['dark'], 235))
    c.restore()
    c.restore()
    # ---------------------------------------------------------------- the small flake, inner face up
    c.save(); c.translate(210, 176); c.rotate(24.0)
    sm_ = poly(_SMALL)
    c.drawPath(poly([(px + 11, py + 20) for px, py in _SMALL]), P((8, 22, 10), 120, MaskFilter=blur(11)))
    c.drawPath(poly([(px + 3, py + 10) for px, py in _SMALL]), P(bk['shade']))                                              # the dark outer bark below, seen as thickness
    c.drawPath(sm_, P(bk['base']))                                                                                          # ... and as a rim all round
    c.save(); c.clipPath(sm_, skia.ClipOp.kIntersect, True)
    c.save(); c.scale(0.9, 0.8); c.drawPath(sm_, P(pale)); c.restore()                                                      # the pale inner face
    c.save(); c.clipPath(poly([(px * 0.9, py * 0.8) for px, py in _SMALL]), skia.ClipOp.kIntersect, True)
    c.drawPath(poly([(-130, -60), (130, -60), (130, -14), (-130, -8)]), P(pale_sh))                                         # hollow: the side toward the light lies in its own shade
    c.drawPath(_band([(-96, 22), (-30, 30), (40, 26), (96, 12)], 9, 6), P(mixc(pale, (255, 246, 220), 0.6)))                # and the far side catches it
    for (ax, ay, bx, by) in ((-70, -8, 30, -2), (-20, 12, 70, 4)):                                                          # the grain of the inner bark
        c.drawLine(ax, ay, bx, by, SP(mixc(pale, bk['base'], 0.35), 3.5, 200))
    c.restore(); c.restore()
    c.restore()
    for (qx, qy, qr, rot) in ((-250, 150, 15, 20), (-196, 190, 9, 70), (320, 40, 11, 140), (96, 222, 8, 10), (-286, 88, 7, 100)):   # crumbs of bark
        c.save(); c.translate(qx, qy); c.rotate(rot)
        c.drawPath(poly([(-qr + 3, -qr * 0.5 + 5), (qr + 3, -qr * 0.3 + 5), (qr * 0.7 + 3, qr * 0.6 + 5), (-qr * 0.8 + 3, qr * 0.5 + 5)]), P((8, 22, 10), 110, MaskFilter=blur(3)))
        c.drawPath(poly([(-qr, -qr * 0.5), (qr, -qr * 0.3), (qr * 0.7, qr * 0.6), (-qr * 0.8, qr * 0.5)]), P(bk['base']))
        c.drawPath(poly([(-qr, -qr * 0.5), (qr, -qr * 0.3), (qr * 0.8, 0), (-qr * 0.9, -qr * 0.1)]), P(bk['edge']))
        c.restore()
    c.restore()


def gut_tube(c, x0, x1, y, t):
    """a stretch of gut seen from the side, cut open along its length (the pinks of ref/objects.png): wall, dark lumen"""
    wall, wall_sh, wall_hi, lumen = (238, 140, 130), (212, 108, 104), (252, 188, 172), (112, 44, 58)
    n = 40

    def edge(sign, half, amp, ph):
        return [(lerp(x0, x1, i / n), y + sign * (half + amp * math.sin(i / n * 15.0 + ph) + 3.0 * math.sin(i / n * 6.3 - t * 1.4))) for i in range(n + 1)]
    top = edge(-1, 106, 7, 0.4); bot = edge(1, 106, 7, 2.2)
    c.drawPath(poly(top + bot[::-1]), P(wall))
    it = edge(-1, 64, 4, 1.3); ib = edge(1, 64, 4, 3.0)
    c.drawPath(poly([(px, py + 84) for px, py in top] + bot[::-1]), P(wall_sh))                                           # the lower wall one tone darker
    c.drawPath(poly(it + ib[::-1]), P(lumen))
    hl = skia.Path(); hl.moveTo(top[0][0], top[0][1] + 16)
    for px, py in top[1:]: hl.lineTo(px, py + 16)
    c.drawPath(hl, SP(wall_hi, 7, 210))


FC = dict(x0=1150.0, x1=1800.0, y0=236.0, y1=664.0)               # the fiber card


def fiber_card(c, t, k, ta):
    a = ua(t, ta, 0.4)
    if not layer(c, a): return
    x0, x1, y0, y1 = FC['x0'], FC['x1'], FC['y0'], FC['y1']
    panel(c, x0, y0, x1, y1, edge=SU.BETA)
    c.save(); c.clipRRect(rr(x0 + 5, y0 + 5, x1 - 5, y1 - 5, 24), True)
    ty = y0 + 150
    gut_tube(c, x0 - 10, x1 + 10, ty, t)
    tf = ww(k, 'fiber')
    xx = lerp(x0 - 200, x1 - 270, uu(t, ta + 0.1, tf + 0.9) ** 0.9) + 6 * math.sin(t * 2.1)     # the chain travels through, whole
    SU.chain_beta(c, xx, ty + 2.5 * math.sin(t * 1.6), 0.3, 5)
    c.restore()
    hw(c, 'fiber', (x0 + x1) / 2, y1 - 50, 84, CREAM, t, tf - 0.1, 0.6, 'center')
    c.restore()


def microbe(c, x, y, ln, wd, rot, a=1.0):
    """one rod (ln > wd) or oval"""
    if a <= 0.01: return
    body, sh, hi = MICROBE
    c.save(); c.translate(x, y); c.rotate(rot)
    r = rr(-ln / 2, -wd / 2, ln / 2, wd / 2, wd / 2)
    c.drawRRect(r, P(body, 255 * a))
    c.save(); c.clipRRect(r, True); c.drawRect(skia.Rect(-ln, wd * 0.12, ln, wd), P(sh, 255 * a)); c.restore()
    c.drawLine(-ln * 0.28, -wd * 0.22, ln * 0.2, -wd * 0.22, SP(hi, max(2.0, wd * 0.13), 230 * a))
    c.restore()


MC = dict(x=1660.0, y=318.0, r=240.0)                             # the microbes card (fix round 1: everything in it a third larger)
_MIC = [(-128, -116, 92, 39, 18), (-36, -142, 52, 40, -10), (88, -126, 94, 38, -14),
        (-138, 82, 56, 42, -24), (-46, 106, 94, 38, 10), (76, 112, 54, 40, -8)]


def microbes_card(c, t, k, ta):
    a = ua(t, ta, 0.45)
    if not layer(c, a): return
    x, y, r = MC['x'], MC['y'], MC['r']
    c.drawCircle(x + 6, y + 14, r, P((2, 4, 14), 140, MaskFilter=blur(16)))
    c.drawCircle(x, y, r, P(CARD)); c.drawCircle(x, y, r - 2, SP(SU.BETA, 3.5))
    c.save(); cl = skia.Path(); cl.addCircle(x, y, r - 6); c.clipPath(cl, skia.ClipOp.kIntersect, True)
    s = 0.345; n = 4; cy = y - 26
    tc0 = ww(k, 'break') - 0.35; step = 0.8                      # "they break the cellulose down": three cuts from the carbon 1 end, down to single rings
    cuts = [sm((t - (tc0 + i * step)) / 0.4) for i in range(3)]
    gather = ua(t, ta + 0.1, 1.6)
    for i, (mx, my, ln, wd, rot) in enumerate(_MIC):             # rods and ovals drift in round the chain and keep wobbling
        far = 1.4 - 0.4 * gather
        microbe(c, x - 8 + mx * far + 5 * math.sin(t * 0.9 + i * 1.7), cy + my * far + 5 * math.sin(t * 1.1 + i), ln, wd, rot + 7 * math.sin(t * 0.7 + i * 2.1))
    xc = x - 8 - 12 * sum(cuts)                                 # what is left of the chain eases left as the rings come off
    lay = SU.chain_beta(c, xc, cy, s, n, grow=n - sum(cuts))
    for i, u in enumerate(cuts):                                 # each ring that is cut off turns glucose green and drifts away
        ring = lay['rings'][n - 1 - i]; bx, by = lay['bonds'][n - 2 - i]
        ez = bump(t, tc0 + i * step - 0.55, 0.3, 0.4, 0.3)        # a lilac enzyme from the microbes sits on the bond, then the bond is cut
        if ez > 0.01: SU.enzyme(c, bx, by, s * 0.62, 'beta', a=ez)
        if u <= 0.01: continue
        d = sm((t - (tc0 + i * step)) / 2.2)
        gx = ring['x'] + (22 + 12 * (2 - i)) * d; gy = ring['y'] + (-1, 1, -1)[i] * 26 * d
        SU.token(c, gx, gy, s, 'glucose', flip=ring['flip'], rot=(-1, 1, -1)[i] * 12 * d, a=u, glow=0.7 * bump(t, tc0 + i * step, 0.25, 0.3, 0.9), shadow=False)
    if cuts[2] > 0.01:                                           # the last ring left is a single glucose too
        ring = lay['rings'][0]
        SU.token(c, ring['x'], ring['y'], s, 'glucose', a=cuts[2], shadow=False)
    c.restore()
    text(c, 'microbes', x, y + r - 46, 52, CREAM, ua(t, ww(k, 'microbes') - 0.1, 0.3), 'bold', 'center')
    c.restore()


DEER_PX = 110.0


def doe_shot(c, t, ta, tb, k):
    u = uu(t, ta, tb); z = 1.03 + 0.035 * u; CL = PL.CLEAR
    t_up = ww(k, 'The', 0, after=cue(k, 3) + 3) - 0.25           # "The deer doesn't make the enzyme either": her head comes up
    lf = 0.0; chew = 1.0                                          # round 2: her head stays down at the twigs (the raised pose did not reach the bar); she browses calmly, as the line says
    PL.clearing(c, t, 'day', z, DEER_PX, 0.0, part='back', tug=DE.tug(t, lf))
    PL.subject(c, 'clearing', z, DEER_PX, 0.0)
    DE.draw(c, CL['deer_x'], CL['ground_y'], CL['deer_s'], t, 'day', lift=lf, chew=chew)
    c.restore()
    PL.clearing(c, t, 'day', z, DEER_PX, 0.0, part='front', fin=False)
    ta4 = cue(k, 4) - 0.05; la = ua(t, ta4 + 0.2, 0.5)               # round 3: the card is tied to her stomach by a thin leader and a soft ring
    if la > 0.01:
        bx, by = DE.anchor('belly', CL['deer_x'], CL['ground_y'], CL['deer_s'], t, lift=lf)
        sx, sy = PL.to_screen('clearing', bx, by, z, DEER_PX, 0.0)
        dx, dy = MC['x'] - sx, MC['y'] - sy; d = math.hypot(dx, dy); ex, ey = MC['x'] - dx / d * MC['r'], MC['y'] - dy / d * MC['r']
        c.drawCircle(sx, sy, 46, SP(CREAM, 3.5, 200 * la))
        lp = SP(CREAM, 3.0, 200 * la); lp.setPathEffect(skia.DashPathEffect.Make([10, 8], 0)); c.drawLine(sx + dx / d * 46, sy + dy / d * 46, ex, ey, lp)
    microbes_card(c, t, k, ta4)


def s4(c, t):
    k = 's4'; t0, c1, c2, c3, c4 = cues(k, 4)
    tH = ww(k, 'and', 0, after=c1 + 8) - 0.08                   # "and his enzymes can't cut": the hand on the bark
    tS = ww(k, 'fiber') + 1.03                                   # in the breath after "fiber": Sam's eyes
    tDeer = ww(k, 'a', 0, after=c3 + 1) - 0.05                   # "a deer"
    t_in = ww(k, 'Close') - 0.25; tcl = ww(k, 'cellulose')
    if t < t_in:                                              # round 2: "that is Sam's problem" on Sam (the bark alone held too long)
        e = alive(e_tired(t, kf(t, [(t0 + 0.2, 0.3), (t0 + 1.0, 0.8)])), t, 0.4)
        sam_shot(c, t, t0, t_in, e, close=True, cx=1120.0, zc=1.9, cy=560.0)          # round 3: a tighter face, off centre (the head on bust repeated)
    elif t < tH:                                              # BARK close, the window into the wood
        u = uu(t, t_in, tH); z = 1.0 + 0.04 * u
        ins = ua(t, t_in, 0.8)
        r = PL.bark_close(c, t, 'day', z, 0.0, 0.0, part='back', inset=ins)
        if ins > 0.01:
            c.save(); c.clipRRect(rr(r[0] + 6, r[1] + 6, r[2] - 6, r[3] - 6, 54), True)
            sc = (r[2] - r[0]) / 920.0
            gap = kf(t, [(t_in + 0.6, 0.55), (tcl + 0.3, 0.0)]) + 0.012 * (1 + math.sin(t * 1.7))      # they slide together, then breathe a hair
            hb = ua(t, tcl + 0.2, 0.7) * (0.8 + 0.2 * math.sin(t * 2.3))
            wood_bundle(c, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2 + 6 * sc, 0.47 * sc, rows=4, n=6, gap=gap, hb=hb, a=ua(t, t_in + 0.35, 0.7))
            c.restore()
            K.pill(c, 'cellulose', (r[0] + r[2]) / 2, r[1] - 62, SU.BETA, 50, ua(t, tcl - 0.1, 0.3), fill=CARD, pad=30)
    elif t < c2:                                              # CUT IN on the packed chains: one of his enzymes tries two beta bonds and fits neither
        u = uu(t, tH, c2); z = 1.24 + 0.035 * u; tau = t - tH
        r = PL.bark_close(c, t, 'day', z, 0.0, 0.0, part='back', inset=1.0)
        c.save(); c.clipRRect(rr(r[0] + 6, r[1] + 6, r[2] - 6, r[3] - 6, 54), True)
        sc = (r[2] - r[0]) / 920.0; s_ = 0.47 * sc
        n1 = bump(t, tH + 1.05, 0.2, 0.55, 0.25); n2 = bump(t, tH + 2.75, 0.2, 0.55, 0.25)       # the two tries
        push1 = n1 * abs(math.sin(math.pi * (tau - 1.05) / 0.42)); push2 = n2 * abs(math.sin(math.pi * (tau - 2.75) / 0.42))
        lit = (3, 1, 0.75 * push1) if push1 > 0.02 else ((3, 3, 0.75 * push2) if push2 > 0.02 else None)
        rows = wood_bundle(c, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2 - 66 * sc, s_, rows=4, n=6, gap=0.012 * (1 + math.sin(t * 1.7)), hb=0.8 + 0.2 * math.sin(t * 2.3), lit=lit)
        b1, b3 = rows[3]['bonds'][1], rows[3]['bonds'][3]
        ex = lerp(b1[0], b3[0], sm((tau - 2.0) / 0.6))
        ey = b1[1] + 24 * s_ + 330 * s_ * (1 - sm((tau - 0.15) / 0.8)) + 420 * s_ * sm((tau - 3.75) / 0.95) ** 1.6      # up from below, away again
        ey += 26 * s_ * sm((tau - 1.95) / 0.25) * (1 - sm((tau - 2.4) / 0.25))                                          # it drops clear to move along
        ey -= 15 * s_ * (push1 + push2)                                                                                # each push stops short: the notch is the wrong shape
        er = 4.0 * math.sin(tau * 9.0) * (n1 + n2) + 2.0 * math.sin(tau * 1.7)
        SU.enzyme(c, ex, ey, s_, 'alpha', rot=er)
        c.restore()
        K.pill(c, 'cellulose', (r[0] + r[2]) / 2, max(60.0, r[1] - 62), SU.BETA, 50, 1.0, fill=CARD, pad=30)
    elif t < tS:                                              # round 2: SAM close on the left, the fiber card on the right (the bark flakes read as a shell)
        e = e_tired(t, 1.0)
        e = mix_e(e, E(lid=0.7, look=(0.5, 0.35), brow=0.2, worry=0.6, smile=-0.3, tired=1.0, tilt=-1.5), kf(t, [(c2 + 0.3, 0.0), (c2 + 1.0, 1.0)]))
        sam_shot(c, t, c2, tS, alive(e, t, 0.9), close=True, cx=560.0)
        fiber_card(c, t, k, ww(k, 'the', 0, after=c2 + 1.5) - 0.3)
    elif t < tDeer:                                           # SAM close: his eyes go to screen right
        tl = c3 + 0.12
        e = mix_e(e_tired(t, 0.0), LOOKS['watch_right'], kf(t, [(tl + 0.08, 0.0), (tl + 0.75, 1.0)]))
        lk = sm((t - tl) / 0.2)                                   # the eyes go first, the head follows
        e.look = (lerp(0.05, 0.95, lk), lerp(0.9, 0.05, lk)); e.lid = lerp(0.5, 0.95, sm((t - tl) / 0.25))
        sam_shot(c, t, tS, tDeer, e, close=True)
    else:                                                     # THE DOE, then the microbes card
        doe_shot(c, t, tDeer, tDeer + 13.0, k)
    done(c, t, 'day')


# ====================================================================================================== end
def sandwich(c, x, y, s, rot=0.0):
    """half a sandwich in wax paper, from straight above (ref/objects.png: the tan slice with its darker crust, lettuce and
    cheese showing at the edges, the lower part wrapped in pale waxed paper)"""
    crust, crumb, pore = (170, 113, 65), (226, 192, 148), (192, 146, 100)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    paper_b = [(-150, -6), (150, -14), (158, 128), (-146, 138)]
    c.drawPath(poly([(px + 8, py + 14) for px, py in [(-130, -120), (130, -120), (158, 128), (-146, 138)]]), P((10, 12, 30), 120, MaskFilter=blur(12)))    # one soft shadow on the blanket
    c.drawPath(poly(paper_b), P((214, 216, 226)))                                                                         # the paper behind
    lettuce = smooth_closed([(-112, -92), (-96, -128), (-70, -118), (-48, -142), (-20, -130), (2, -146), (30, -132), (58, -140), (84, -120), (110, -124), (124, -96), (132, -40), (118, 60), (-118, 60), (-134, -30)])
    c.drawPath(lettuce, P((128, 186, 78)))
    c.drawPath(smooth_closed([(-112, -92), (-96, -128), (-70, -118), (-48, -142), (-20, -130), (-30, -110), (-70, -98), (-100, -70)]), P((156, 208, 96)))
    c.drawPath(poly([(10, -128), (64, -152), (120, -104), (112, 70), (-104, 70), (-128, 20)]), P((250, 200, 84)))         # the cheese: one corner out at the top, one edge at the left
    c.drawPath(poly([(-128, 20), (-104, 70), (-128, 70)]), P((226, 170, 60)))
    c.drawRRect(rr(-124, -40, 128, 50, 24), P((236, 112, 96)))                                                            # a line of tomato just under the bread's shoulders
    bread = [(-100, 104), (-104, 30), (-104, -38), (-124, -58), (-128, -88), (-108, -112), (-60, -124), (0, -128), (60, -124), (108, -112), (128, -88), (124, -58), (104, -38), (104, 30), (100, 104), (60, 110), (0, 111), (-60, 110)]
    bp = smooth_closed(bread)
    c.drawPath(bp, P(crust))
    c.save(); c.translate(0, -6); c.scale(0.885, 0.9); c.translate(0, 6); c.drawPath(bp, P(crumb)); c.restore()
    c.save(); c.clipPath(bp, skia.ClipOp.kIntersect, True)
    q = skia.Path(bp); q.offset(-5, -7); c.drawPath(op(bp, q, skia.PathOp.kDifference_PathOp), P(mixc(crust, (90, 50, 30), 0.4), 170))
    c.restore()
    for (qx, qy, qr) in ((-62, -72, 5.5), (-44, -62, 6), (-58, -44, 5), (52, -70, 5), (72, -66, 6), (62, -48, 6), (-20, -84, 4), (18, -50, 4.5)):
        c.drawCircle(qx, qy, qr, P(pore))
    wrap = [(-150, -6), (-96, -28), (-46, -2), (0, -32), (52, -4), (104, -30), (150, -14), (158, 128), (-146, 138)]       # the waxed paper folded up over the lower part (the ref's zigzag edge)
    wp = poly(wrap)
    c.drawPath(wp, P((238, 236, 228)))                                                                                  # opaque waxed paper
    c.save(); c.clipPath(wp, skia.ClipOp.kIntersect, True)
    c.drawPath(poly([(-150, -6), (-96, -28), (-46, -2), (0, -32), (52, -4), (104, -30), (150, -14), (150, 2), (104, -14), (52, 12), (0, -16), (-46, 14), (-96, -12), (-150, 10)]), P((255, 255, 255), 150))   # its lit folded edge
    c.drawLine(-60, 10, -84, 136, SP((200, 204, 220), 3, 150)); c.drawLine(70, 6, 96, 132, SP((200, 204, 220), 3, 150))    # two soft creases
    c.drawPath(poly([(96, -30), (158, -14), (158, 128), (128, 130)]), P((190, 194, 214), 90))
    c.restore()
    c.restore()


# ---- the rescue blanket and the flashlight (end beat; from straight above, built in code, real proportions:
#      the blanket about 1.3 m by 1.0 m at this scale, the sandwich 13 cm, the flashlight 21 cm long and 4 cm thick)
BLK = dict(x=720.0, y=622.0, w=830.0, h=640.0, rot=-5.0)
BLK_COL, BLK_HI, BLK_SH, BLK_FOIL = (250, 122, 34), (255, 160, 78), (206, 88, 26), (196, 202, 214)
FL = dict(x=492.0, y=836.0, rot=-35.0, s=1.04)                     # the flashlight: its middle, where it points, its size
SW = dict(x=852.0, y=588.0, s=1.2, rot=-4.0)                      # the sandwich


def blanket(c):
    """an orange rescue blanket spread on the moss: one flat sheet with the creases of having been folded in a pack (two
    down, one across), a stitched hem, one corner turned over to its silver side"""
    B = BLK; w, h = B['w'] / 2, B['h'] / 2
    c.save(); c.translate(B['x'], B['y']); c.rotate(B['rot'])
    out = [(-w, -h + 8), (-w * 0.5, -h - 3), (0, -h + 5), (w * 0.52, -h - 4), (w - 6, -h + 6), (w + 4, -h * 0.4), (w - 5, h * 0.2), (w + 2, h - 96),
           (w - 104, h + 2), (w * 0.3, h - 6), (-w * 0.35, h + 4), (-w + 8, h - 5), (-w - 5, h * 0.35), (-w + 5, -h * 0.3)]
    body = smooth_closed(out) if False else poly(out)
    c.drawPath(poly([(px + 10, py + 18) for px, py in out]), P((2, 6, 14), 150, MaskFilter=blur(14)))                     # it lies flat: a tight soft shadow
    c.drawPath(body, P(BLK_COL))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    for (x0, x1) in ((-w / 3, -w / 3 + 5), (w / 3, w / 3 - 4)):                                                           # the pack creases: a lit ridge with its shade beside it
        c.drawPath(poly([(x0 - 30, -h - 20), (x0 + 3, -h - 20), (x1 + 3, h + 20), (x1 - 30, h + 20)]), P(BLK_SH, 120))
        c.drawPath(poly([(x0, -h - 20), (x0 + 9, -h - 20), (x1 + 9, h + 20), (x1, h + 20)]), P(BLK_HI))
    c.drawPath(poly([(-w - 20, 6), (w + 20, -2), (w + 20, 34), (-w - 20, 40)]), P(BLK_SH, 120))
    c.drawPath(poly([(-w - 20, 0), (w + 20, -8), (w + 20, 1), (-w - 20, 9)]), P(BLK_HI))
    for (pts, a) in (([(-250, -210), (-150, -236), (-60, -150), (-160, -140)], 70), ([(150, 150), (290, 120), (330, 210), (210, 240)], 70), ([(-330, 60), (-250, 80), (-270, 200), (-350, 170)], 60)):
        c.drawPath(smooth_closed(pts), P(BLK_SH, a))                                                                     # a few soft dips where it follows the moss
    inner = [(px * (1 - 20 / w), py * (1 - 20 / h)) for px, py in out]
    c.drawPath(poly(inner), skia.Paint(AntiAlias=True, Color=C(BLK_SH, 230), Style=skia.Paint.kStroke_Style, StrokeWidth=3.5, PathEffect=skia.DashPathEffect.Make([13, 8], 0)))   # the stitched hem
    c.restore()
    fold = [(w + 2, h - 96), (w - 104, h + 2), (w - 86, h - 78)]                                                           # the turned corner: the silver side up
    c.drawPath(poly([(px - 5, py - 7) for px, py in fold]), P((60, 24, 10), 110, MaskFilter=blur(6)))
    c.drawPath(poly(fold), P(BLK_FOIL)); c.drawPath(poly([fold[0], fold[1], ((fold[0][0] + fold[1][0]) / 2 - 16, (fold[0][1] + fold[1][1]) / 2 - 14)]), P((228, 232, 240)))
    c.restore()


def flashlight(c, x, y, s, rot, on=1.0):
    """a hand flashlight lying on its side, lens toward +x at rot = 0: tail cap with a cord loop, knurled grip, switch, a
    head that flares to the bezel, and the lit lens seen edge on"""
    body, hi, sh, metal, metal_hi = (58, 62, 78), (104, 110, 132), (30, 32, 46), (150, 156, 172), (214, 220, 232)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    sil = [(-166, -22), (-150, -27), (-140, -24), (40, -24), (88, -40), (112, -42), (116, -36), (116, 36), (112, 42), (88, 40), (40, 24), (-140, 24), (-150, 27), (-166, 22)]
    c.save(); c.rotate(-rot); c.translate(9, 17); c.rotate(rot); c.drawPath(poly(sil), P((40, 14, 6), 150, MaskFilter=blur(8))); c.restore()   # its shadow on the blanket
    cord = skia.Path(); cord.moveTo(-164, 0); cord.cubicTo(-214, -34, -236, 26, -200, 40); cord.cubicTo(-176, 48, -168, 20, -164, 4)
    c.drawPath(cord, SP((34, 36, 50), 5))
    c.drawPath(poly(sil), P(body))
    c.save(); c.clipPath(poly(sil), skia.ClipOp.kIntersect, True)
    c.drawRect(skia.Rect(-170, 6, 120, 50), P(sh))                                                                        # a round barrel: the lower side in shade
    c.drawRect(skia.Rect(-170, -17, 120, -9), P(hi))                                                                      # and one highlight along the top
    for i in range(11):                                                                                                    # the knurled grip
        gx = -118 + i * 10.5
        c.drawLine(gx, -24, gx, 24, SP(sh, 3.2, 210))
    c.drawPath(poly([(40, -24), (88, -40), (88, 40), (40, 24)]), P(mixc(body, hi, 0.25)))                                  # the flare of the head
    c.drawPath(poly([(40, 4), (88, 8), (88, 40), (40, 24)]), P(sh))
    c.drawRect(skia.Rect(88, -44, 106, 44), P(metal)); c.drawRect(skia.Rect(88, 8, 106, 44), P(mixc(metal, sh, 0.5))); c.drawRect(skia.Rect(88, -32, 106, -22), P(metal_hi))   # the bezel ring
    c.drawRect(skia.Rect(-150, -30, -140, 30), P(sh, 160))                                                                 # the seam of the tail cap
    c.restore()
    c.drawRRect(rr(-6, -31, 22, -21, 5), P((232, 92, 50))); c.drawRRect(rr(-3, -30, 19, -26, 2), P((255, 150, 100)))       # the switch
    lens = mixc((120, 126, 140), (255, 244, 208), on)
    c.drawRRect(rr(106, -38, 117, 38, 5), P(lens))
    if on > 0.01: PL.rglow(c, 122, 0, 64, 78, (255, 226, 160), 190 * on, PL.PLUS)                                          # the lens blooms a little (it is seen from the side: no disc)
    c.restore()


def _fan_img():
    """the light a flashlight lying on the ground throws along it: apex at (40, 1000), toward +x, soft everywhere"""
    def make():
        S = skia.Surface(1400, 2000); cc = S.getCanvas(); cc.clear(0)
        for half, al, ln, bl in ((0.60, 170, 1200.0, 50), (0.40, 255, 1100.0, 32)):
            sh = skia.GradientShader.MakeLinear([skia.Point(40, 0), skia.Point(40 + ln, 0)], [C((255, 255, 255), al), C((255, 255, 255), al * 0.92), C((255, 255, 255), al * 0.5), C((255, 255, 255), 0)], [0, 0.42, 0.74, 1])
            cc.drawPath(poly([(30, 1000 - 16), (40 + ln, 1000 - ln * math.tan(half)), (40 + ln, 1000 + ln * math.tan(half)), (30, 1000 + 16)]), skia.Paint(Shader=sh, AntiAlias=True, MaskFilter=blur(bl)))
        return S.makeImageSnapshot()
    return PL._cached('b_fan', make)


def _fan(c, lens, rot, col, a, mode=skia.BlendMode.kSrcOver):
    def make():
        im = _fan_img(); S = skia.Surface(im.width(), im.height()); cc = S.getCanvas(); cc.clear(0)
        cc.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ColorFilter=skia.ColorFilters.Blend(C(col), skia.BlendMode.kSrcIn)))
        return S.makeImageSnapshot()
    c.save(); c.translate(*lens); c.rotate(rot)
    c.drawImage(PL._cached(('b_fan', tuple(col)), make), -40, -1000, PL.LIN, skia.Paint(Alphaf=min(1.0, a), BlendMode=mode))
    c.restore()


def _lit(c, lens, rot, on, shadow=None, box=None):
    """multiply what is in the current layer by the light of the place: the blue of dusk everywhere, the flashlight's warm
    light inside its fan (shadow: a path the light does not reach)"""
    dusk = tuple(lerp(255.0, v, 0.82) for v in CA.DUSK.tint)
    c.saveLayer(box, skia.Paint(BlendMode=skia.BlendMode.kModulate))
    c.drawColor(C(dusk))
    _fan(c, lens, rot, (255, 240, 206), on)
    if shadow is not None: c.drawPath(shadow, P(mixc(dusk, (255, 240, 206), 0.16), 235, MaskFilter=blur(13)))
    c.restore()


def blanket_shot(c, t, ta, on=1.0):
    """the sandwich in its wax paper on the blanket, in the light of a flashlight someone has just laid down beside it
    (it rocks once and lies still). Scene coordinates of places.moss_top."""
    tau = t - ta
    rot = FL['rot'] + 3.2 * math.exp(-2.6 * tau) * math.cos(TAU * 1.5 * tau)
    ca, sa = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    lens = (FL['x'] + 112 * FL['s'] * ca, FL['y'] + 112 * FL['s'] * sa)
    on = on * (0.97 + 0.03 * math.sin(t * 7.0) * math.sin(t * 1.3))
    _fan(c, lens, rot, PL.WARM, 0.34 * on, PL.PLUS)
    c.saveLayer(skia.Rect(1100, 380, 1800, 1040), skia.Paint(ColorFilter=skia.ColorFilters.Matrix([130 / 255, 0, 0, 0, 0, 0, 126 / 255, 0, 0, 0, 0, 0, 176 / 255, 0, 0, 0, 0, 0, 1, 0])))   # the search team's open pack beside the blanket, out of the beam: dusk blue
    SA.rescue_pack(c, 1450.0, 700.0, 0.82, -78.0)
    c.restore()                                                                        # the light that runs on over the moss
    box = skia.Rect(230, 220, 1230, 1020)                                                                                 # everything on the blanket lies inside this
    c.saveLayer(box, None)
    blanket(c)
    _lit(c, lens, rot, on, box=box, shadow=poly([(SW['x'] - 40 + 150 * sa, SW['y'] - 30 - 150 * ca), (SW['x'] + 420 * ca + 250 * sa, SW['y'] + 420 * sa - 250 * ca),
                                        (SW['x'] + 420 * ca - 250 * sa, SW['y'] + 420 * sa + 250 * ca), (SW['x'] + 20 - 150 * sa, SW['y'] + 30 + 150 * ca)]))   # the sandwich's long shadow, away from the lamp
    c.restore()
    c.saveLayer(box, None)
    sandwich(c, SW['x'], SW['y'], SW['s'], SW['rot'])
    flashlight(c, FL['x'], FL['y'], FL['s'], rot, 0.0)
    _lit(c, lens, rot, on, box=box)
    c.restore()
    flashlight_glow(c, lens, rot, on)
    rs = np.random.default_rng(8)                                                                                          # dust drifting through the beam
    for i in range(16):
        d0, off, sp, ph = rs.uniform(60, 640), rs.uniform(-0.26, 0.26), rs.uniform(5, 14), rs.uniform(0, 6.28)
        d = d0 + sp * math.sin(t * 0.21 + ph) * 3; o = off + 0.04 * math.sin(t * 0.5 + ph)
        mx, my = lens[0] + d * (ca - o * sa), lens[1] + d * (sa + o * ca) - 6 * math.sin(t * 0.7 + ph)
        c.drawCircle(mx, my, rs.uniform(1.6, 3.2), skia.Paint(AntiAlias=True, Color=C((255, 232, 180), 150 * on * (0.5 + 0.5 * math.sin(t * 1.1 + 2 * ph)) * (1 - d / 760)), BlendMode=PL.PLUS))


def flashlight_glow(c, lens, rot, on):
    c.save(); c.translate(*lens); c.rotate(rot)
    c.drawRRect(rr(-6 * FL['s'], -38 * FL['s'], 5 * FL['s'], 38 * FL['s'], 4), P((255, 246, 214), 255 * on))                   # the lit lens, edge on
    PL.rglow(c, 14, 0, 70, 84, (255, 224, 160), 200 * on, PL.PLUS)
    c.restore()


SC = dict(x0=1164.0, x1=1852.0, y0=92.0, y1=408.0)                # the starch card (fix round 1: the units a third larger)


def starch_card(c, t, k, ta):
    a = ua(t, ta, 0.4)
    if not layer(c, a): return
    x0, x1, y0, y1 = SC['x0'], SC['x1'], SC['y0'], SC['y1']
    panel(c, x0, y0, x1, y1, edge=SU.ALPHA)
    tb = ww(k, 'alpha'); n = 5
    i = (t - tb) / 0.42                                          # "alpha bonds": the bridges light one after another, then all rest a little brighter
    lit = (int(i), math.sin(math.pi * (i % 1.0))) if 0 <= i < n - 1 else None
    SU.chain_alpha(c, (x0 + x1) / 2, y0 + 112 + 2.0 * math.sin(t * 1.5), 0.43, n, u=0.0, lit_bond=lit, grow=lerp(0.0, n, ua(t, ta + 0.15, 0.9)))
    text(c, 'starch', (x0 + x1) / 2, y1 - 48, 72, SU.ALPHA, 1.0, 'bold', 'center')
    c.restore()


def oil_water(c, x0, y0, x1, y1, t):
    """drops of oil floating on water"""
    c.save(); c.clipRRect(rr(x0, y0, x1, y1, 18), True)
    c.drawRect(skia.Rect(x0, y0, x1, y1), P((10, 14, 36)))
    ys = y0 + (y1 - y0) * 0.5
    n = 36; surf = [(lerp(x0, x1, i / n), ys + 3.0 * math.sin(i / n * 9.0 + t * 1.3)) for i in range(n + 1)]
    c.drawPath(poly(surf + [(x1, y1), (x0, y1)]), P(SU.WATER))
    c.drawPath(poly([(px, py + 34) for px, py in surf] + [(x1, y1), (x0, y1)]), P(mixc(SU.WATER, (30, 60, 150), 0.45)))
    w = x1 - x0
    for i, (fx, rx, ry) in enumerate(((0.16, 44, 17), (0.40, 62, 22), (0.66, 40, 16), (0.86, 30, 13))):
        cx = x0 + w * fx + 5 * math.sin(t * 0.6 + i * 2.0); cy = ys + 3.0 * math.sin(fx * 9.0 + t * 1.3) - ry * 0.25 + 1.5 * math.sin(t * 1.1 + i)
        c.drawOval(skia.Rect(cx - rx, cy - ry, cx + rx, cy + ry), P((244, 200, 84)))
        c.save(); ov = skia.Path(); ov.addOval(skia.Rect(cx - rx, cy - ry, cx + rx, cy + ry)); c.clipPath(ov, skia.ClipOp.kIntersect, True)
        c.drawOval(skia.Rect(cx - rx, cy - ry * 0.1, cx + rx, cy + ry * 2), P((214, 160, 56)))
        c.restore()
        c.drawLine(cx - rx * 0.5, cy - ry * 0.45, cx + rx * 0.1, cy - ry * 0.55, SP((255, 236, 170), max(2.5, ry * 0.2), 230))
    c.restore()


def end_card(c, t, k):
    """the last 20 s: everything in the TOP THIRD (y < 360)"""
    c4, c5 = cue(k, 4), cue(k, 5)
    sh = skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(0, 430)], [C((5, 8, 26), 150 * ua(t, c4 - 1.2, 1.2)), C((5, 8, 26), 0)])
    c.drawRect(skia.Rect(0, 0, W, 430), skia.Paint(Shader=sh))
    mv = ua(t, c5 - 0.1, 0.8)
    x = lerp(W / 2, 640.0, mv)
    al = ua(t, c4 + 0.1, 0.6)                                    # round 3: the brand's bold sans face with a green rule (the handwritten line read off brand)
    if al > 0.01:
        text(c, 'levlprep.com', x, 262, 116, CREAM, al, 'xb', 'center')
        wl = K.width('levlprep.com', 116, 'xb') * ua(t, c4 + 0.4, 0.8)
        c.drawRRect(rr(x - wl / 2, 292, x + wl / 2, 302, 5), P((140, 200, 110), 255 * al))
    a = ua(t, c5 + 0.45, 0.5)
    if layer(c, a, 10.0):
        x0, y0, x1, y1 = 1270.0, 56.0, 1790.0, 344.0
        panel(c, x0, y0, x1, y1, r=24)
        oil_water(c, x0 + 22, y0 + 22, x1 - 22, y0 + 190, t)
        text(c, 'next: lipids', (x0 + x1) / 2, y1 - 34, 48, CREAM, 1.0, 'bold', 'center')
        c.restore()


def end(c, t):
    k = 'end'; t0, c1, c2, c3, c4, c5 = cues(k, 5)
    tS = ww(k, 'trees') + 0.45                                   # after "between the trees": Sam
    tHnd = ww(k, 'first') - 0.05                                 # "the first thing out of the pack is a sandwich"
    tCalm = ww(k, 'because') - 0.02                              # 20.7 s before the end of the video: the calm frame
    if t < tS:                                                # DUSK: the beams between the trunks
        PL.dusk_beams(c, t, 'dusk', 1.0 + 0.04 * uu(t, t0, tS), 0.0, 0.0, fin=False, walk=t - t0)
    elif t < tHnd:                                            # SAM close at dusk, the light crosses his face
        tb0 = tS + 0.55
        bx = kf(t, [(tb0, -1.25), (tb0 + 1.9, 0.1)]); bm = 0.88 * ua(t, tb0 - 0.1, 0.5)
        see = kf(t, [(tb0 + 0.35, 0.0), (tb0 + 0.9, 1.0)]); rel = kf(t, [(tb0 + 1.5, 0.0), (tb0 + 2.7, 1.0)])
        e = mix_e(LOOKS['weak'], E(lid=1.12, look=(-0.2, -0.12), brow=0.85, worry=0.3, tired=0.8, back=0.5, tilt=1.5, talk=0.22), see)
        e = mix_e(e, LOOKS['relieved'], rel)
        light = CA.DUSK.with_(beam=bm, beam_x=bx)
        sam_shot(c, t, tS, tHnd, e, look='dusk', light=light, close=True, warm=bm, wx=960.0 + bx * 190.0 * CA.S_CLOSE / 1.6)
    elif t < c3:                                              # INSERT: the sandwich on the rescue blanket, in the light of a flashlight laid beside it
        u = uu(t, tHnd, c3); k_ = 1.0 + 0.035 * u
        PL.moss_top(c, t, 'dusk', k_, 0.0, 0.0, part='back')
        scaled(c, 'moss_top', k_)
        blanket_shot(c, t, tHnd)
        c.restore()
        PL.moss_top(c, t, 'dusk', k_, 0.0, 0.0, part='front', fin=False)
        starch_card(c, t, k, ww(k, 'starch') - 0.35)
    elif t < tCalm:                                           # HIS VIEW UP THE TRUNKS at dusk, warm light from below
        u = uu(t, c3, tCalm); z = 1.0 + 0.04 * u
        PL.up_trunks(c, t, 'dusk', z, 0.0, 0.0, part='back', warm=0.75)
        b = PL.up_trunks(c, t, 'dusk', z, 0.0, 0.0, part='front', fin=False)
        if END_RINGS:
            a = ua(t, c3 + 0.05, 0.35)                               # the column is there from the first frames of the shot and builds upward ring by ring
            bw = b[2] - b[0]; s = bw / 172.0 * 0.4; n = 4
            i = (t - (ww(k, 'couldn') - 0.1)) / 0.4
            lit = (n - 2 - int(i), math.sin(math.pi * (i % 1.0))) if 0 <= i < n - 1 else None
            c.save(); c.translate((b[0] + b[2]) / 2, (b[1] + b[3]) / 2 - 20); c.rotate(-90)
            SU.chain_beta(c, 0, 0, s, n, lit_bond=lit, a=a * 0.96, grow=lerp(1.0, n, ua(t, c3 + 0.2, 1.5)))
            c.restore()
    else:                                                     # the calm dusk forest; the top third carries the end card
        PL.dusk_beams(c, t, 'dusk', 1.0 + 0.012 * uu(t, tCalm, tCalm + 21.0), 0.0, 0.0, fin=False, beams=1.0, calm=0.5, walk=t - tCalm + 4.0)   # round 3: the team's lights still move slowly between the trunks: calm, but alive
        end_card(c, t, k)
    done(c, t, 'dusk')


SCENES = {'s3': s3, 's4': s4, 'end': end}
