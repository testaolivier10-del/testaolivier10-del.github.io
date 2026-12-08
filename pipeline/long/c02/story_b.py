"""Story beats of yt-apchem-02-sig-figs, second half: s2, s3 and end (Nia in the school chemistry lab; late afternoon in s2
and s3, the evening version in end). SCENES: s2, s3, end. Hard cuts between shots; a slow continuous camera push in every
shot; the film finish (fin.finish) on every frame. Nia comes from cast.py through places.scene; her hand in the inserts is
no longer used (s3 and end have no hand shots); every prop is glass.py's. Key light: the warm window on
screen left in s2 and s3, the lamps in end. The lift of the chain, the closing of the lid and any key press are never shown
(cuts instead). Digit colours: certain digits cream (ink blue on paper), the last, estimated digit amber, digits never
measured grey and struck. Labels in story shots sit in opaque pills or on one opaque panel.

DIRECTOR'S SHOT LIST (time, size, angle, move, action, light)
s2    702.0  CLOSE, front, slow push: Nia reads her notes, eyes down and travelling along the line, a blink
      704.4  INSERT from above, her notebook: "51.3 - 50.0 = 1.3 mL" is written as it is said (last digits amber)
      712.1  CLOSE, front: she notices (eyes come up and widen, brows rise, lips part), then her eyes drop to the page again
      714.6  INSERT notebook again: the same subtraction as a column under the line; a ringed 3 beside each reading and
             "significant figures"; the tenths column is marked on "tenths place" and the mark runs down into the difference
             on "stops there too"; a ringed amber 2 and "significant figures" on "TWO"
      727.0  FULL FRAME calculator display: "25.12 / 1.3" is keyed in as it is said, the ten digits come up; chip
             "2 significant figures" on "two"; on "nineteen" every digit after 19 fades to grey and "19 g/mL" is written
             on a pill; on "never measured" the grey digits are struck
      744.1  TWO CLOSE VIEWS of the 100 mL tube (50.0 left, 51.3 right) and "1.3 mL" between them; "an estimate" under
             its amber 3; on "two estimated readings" a bracket lights at each meniscus and an arrow runs from each to the 3
      751.9  INSERT notebook, a fresh page: "1.3 mL -> 19 g/mL", then "1.4 mL -> about 18", then "1.2 mL -> about 21"
      760.0  MEDIUM, front, slow push: Nia holds the chain up, raises it a little and looks at it, uncertain
      763.0  CLOSE, front: her eyes on the chain, then up to the lens: she cannot trust it yet (one brow up, mouth aside)
s3    (times from cues() and word times; the seconds below are from the timeline of 2026-12-07)
      915.7  CLOSE, front, slow push: thinking, then set (eyes go to the bench on screen right, a small nod)
      920.0  INSERT side, the bench, NO HAND: the slim 10 mL cylinder already stands beside the 100 mL one at its real
             size (about half as tall, a third as wide), the chain lies beside it; the camera pushes in on the small one
      922.8  CLOSE VIEW of the 10 mL tube (4.5 to 6.7 mL): a bracket over one gap, chip "0.1 mL"; chip "5.00 mL" at the
             meniscus; on "with the chain in" the chain enters from above the top edge (no hand) and the level climbs
             only as it goes under
      931.3  CLOSE VIEW, tighter (6.0 to 6.8 mL): the meniscus between the 6.4 and 6.5 marks; chip "6.42 mL"
      934.1  INSERT notebook: 6.42 over 5.00, the hundredths column marked, the rule, "1.42 mL", a ringed 3 and
             "significant figures"; under it "first estimate 1.3" and "a little low"
      947.3  FULL FRAME calculator display: "25.12 / 1.42" keyed in as said, all of 17.69014085; chip "3 significant
             figures"; on "rounds" the 9 lights (and stays lit), an arrow runs from the 9 to the 6 with "rounds up"; the
             digits after the 9 only fade (nothing struck); on "seventeen point seven" an arrow drops from the 6 to the
             amber 7 of "17.7 g/mL", written large under the display
      961.1  NUMBER LINE on one opaque panel (as before)
      978.6  CLOSE, front, slow push: Nia has her answer
end   1027.0 INSERT side, evening, NO HAND: the chain already lies in the open box, the printed return label (wordless:
             return arrow, address bars, barcode) flat on the bench beside it; the camera drifts from box to label
      1030.1 CLOSE, front, evening: relief: a breath out, the smile comes, a blink
      1032.0 INSERT from above, her phone on the bench (drawn at 2.3): the green "Return started" banner comes in
      1033.4 FULL FRAME calculator display: 19.32307692, first four digits lit, then only 19 stays, rest struck; "17.7 g/mL"
      1043.0 THE LAST 20 s: the quiet evening bench from the side (closed box, its label, lamp pool, slow dust, the wall
             clock's second hand), dim and wordless below y = 360; in the TOP THIRD "levlprep.com" (there in a third of a
             second) and, on "next", one opaque panel with the balance of gold atoms and "next: the mole"
Printed numbers in every close view are drawn here (tube()), lifted just above their marks, so the meniscus never strikes one.
"""
import sys, math
sys.path[:0] = ['/home/claude/lv_c02', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import skia
import kit as K
from kit import C, P, SP, sm, W, H, text, blur, AMBER, CREAM, GREEN, CORAL
from base import cue, cues, ww, ua, hw, fin, pulse
from fin import finish, camera, rr, poly, mixc, lgrad
import places as PL
import cast as CA
import story_a as SA
import glass as GL
import mk as MK

COBALT = (90, 130, 230)
UNIT = MK.UNIT
GOLD = (236, 184, 64)
INK, INK_A, INK_F = GL.INK, GL.INK_AMBER, (132, 140, 170)       # ink on paper: certain, estimated, faint
PANEL = (14, 18, 44)
REC = None                                                    # a check script may collect every (tag, expression, pose) drawn


def lerp(a, b, u): return a + (b - a) * u


def lin(t, a, b):
    return min(1.0, max(0.0, (t - a) / max(1e-6, b - a)))


def kf(t, keys):
    """a value that eases between keys [(time, value), ...]"""
    if t <= keys[0][0]: return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t < t1: return lerp(v0, v1, sm((t - t0) / (t1 - t0)))
    return keys[-1][1]


def bump(t, t0, up=0.3, hold=0.5, down=0.5):
    return sm((t - t0) / up) * (1 - sm((t - t0 - up - hold) / down))


# ====================================================================================================== small parts
def parts_w(parts, size, kind='hand'):
    f = K.font(kind, size); return sum(f.measureText(s) for s, _ in parts)


def ink(c, parts, x, y, size, t, t0, d=0.6, align='left', a=1.0):
    """handwriting in several colours, written on left to right from t0. parts = [(string, colour), ...].
    Returns (left x, width)."""
    f = K.font('hand', size); ws = [f.measureText(s) for s, _ in parts]; w = sum(ws)
    if align == 'right': x -= w
    elif align == 'center': x -= w / 2
    u = ua(t, t0, d)
    if u > 0.001 and a > 0.01:
        full = u > 0.999
        if not full:                                           # the writing edge is soft, so no glyph is ever cut by a hard line
            sf = size * 0.34; xe = x - 8 + (w + 20 + sf) * u
            c.saveLayer(skia.Rect(x - 10, y - size * 1.25, x + w + 14, y + size * 0.55), None)
        xx = x
        for (s, col), wi in zip(parts, ws):
            c.drawString(s, xx, y, f, P(col, 255 * a)); xx += wi
        if not full:
            sh = skia.GradientShader.MakeLinear([skia.Point(xe - sf, 0), skia.Point(xe, 0)], [C((0, 0, 0), 255), C((0, 0, 0), 0)])
            c.drawRect(skia.Rect(x - 10, y - size * 1.25, x + w + 14, y + size * 0.55), skia.Paint(Shader=sh, BlendMode=skia.BlendMode.kDstIn))
            c.restore()
    return x, w


def ring(c, cx, cy, r, col, u, w=6):
    """a hand drawn ring, drawn on as u goes 0 -> 1"""
    if u <= 0.01: return
    p = skia.Path(); p.addArc(skia.Rect(cx - r, cy - r * 0.94, cx + r, cy + r * 0.94), -110, 359.5 * sm(u))
    c.drawPath(p, SP(col, w))


def stroke_arrow(c, x0, y0, x1, y1, col, u, w=7, head=22):
    """a straight hand drawn arrow, drawn on"""
    if u <= 0.01: return
    u = sm(u); xe, ye = lerp(x0, x1, u), lerp(y0, y1, u)
    c.drawLine(x0, y0, xe, ye, SP(col, w))
    if u > 0.85:
        d = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / d, (y1 - y0) / d
        for sg in (-1, 1):
            c.drawLine(xe, ye, xe - ux * head - sg * uy * head * 0.6, ye - uy * head + sg * ux * head * 0.6, SP(col, w))


def pill(c, parts, cx, cy, size=60, a=1.0, col=COBALT, kind='bold', hand=False, padx=None):
    """a label in a story shot: an opaque dark pill no larger than its words, a thin rim. parts = [(string, colour)...]"""
    if a <= 0.01: return
    kd = 'hand' if hand else kind
    f = K.font(kd, size); ws = [f.measureText(s) for s, _ in parts]; tw = sum(ws)
    w = tw + (size * 1.1 if padx is None else padx); h = size * 1.7
    c.saveLayerAlpha(skia.Rect(cx - w / 2 - 30, cy - h / 2 - 30, cx + w / 2 + 30, cy + h / 2 + 40), int(255 * min(1, a)))
    CA.soft(c, skia.Path().addRRect(rr(cx - w / 2 + 4, cy - h / 2 + 8, cx + w / 2 + 4, cy + h / 2 + 8, h / 2)), (2, 4, 14), 150, 10)
    c.drawRRect(rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, h / 2), P(PANEL))
    c.drawRRect(rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, h / 2), SP(col, 4))
    xx = cx - tw / 2
    for (s, cl), wi in zip(parts, ws):
        c.drawString(s, xx, cy + size * (0.38 if hand else 0.35), f, P(cl)); xx += wi
    c.restore()


def pill_in(c, parts, cx, cy, t, t0, **kw):
    u = ua(t, t0, 0.3)
    if u > 0.01: pill(c, parts, cx, cy + 12 * (1 - u), a=u, **kw)


def box_panel(c, x0, y0, x1, y1, a=1.0, r=30):
    """one opaque panel (number line, the pair of close views' middle)"""
    if a <= 0.01: return
    c.saveLayerAlpha(skia.Rect(x0 - 40, y0 - 40, x1 + 40, y1 + 50), int(255 * min(1, a)))
    CA.soft(c, skia.Path().addRRect(rr(x0 + 5, y0 + 10, x1 + 5, y1 + 10, r)), (2, 4, 14), 150, 12)
    c.drawRRect(rr(x0, y0, x1, y1, r), P(PANEL))
    c.drawRRect(rr(x0, y0, x1, y1, r), SP((90, 104, 170), 3))
    c.restore()


def reading(a, b, unit=' mL'):
    """a reading as pill parts: certain digits cream, the estimated digit amber, the unit in the unit colour"""
    return [(a, CREAM), (b, AMBER), (unit, UNIT)]


# ====================================================================================================== Nia
def nia_e(t, base, seed=0.0, **kw):
    e = CA.expr(base, **kw); e.lid *= CA.blink(t, seed); return e


def nia_shot(c, t, e, ps, shot, ta, tb, p0=0.0, p1=1.0, seed=0.0, eve=0.0, tag='nia', mid=None):
    """Nia in the lab with her idle life and a slow continuous push from p0 to p1 over the shot"""
    f = getattr(ps, 'swayf', None)
    if f is not None and getattr(ps, 'hold', 0) > 0:            # the chain's swing speed from the sway function: its lag is right on every frame
        h = 1.0 / 120.0
        ps.sway_v = (f(t + h) - f(t - h)) / (2 * h) + 0.15 * math.cos(t * 1.5 + seed) + 0.115 * math.cos(t * 2.3 + 0.4)
    CA.idle(t, ps, seed)
    if REC is not None: REC.append((tag, t, e, ps))
    PL.scene(c, t, e, ps, shot=shot, eve=eve, push=lerp(p0, p1, lin(t, ta, tb)), mid=mid)
    finish(c, t, warm=(10 if eve < 0.5 else 6))


def bench_props(c):
    """what stands on the bench in the medium shot (the same as in the hook): the balance on the window side, the 100 mL cylinder"""
    try:                                                       # story_a owns the bench of the medium shot: use its props when it has them
        import story_a as SA
        return SA.bench_props(c)
    except Exception:
        pass
    GL.balance(c, 330, 905, 0.95, '0.00')
    GL.cylinder(c, 1500, 950, 0.62, '100', 50.0)


# ====================================================================================================== the notebook
NB_RECT = (300, 110, 1640, 1010)
XR = 800.0                                                    # the right edge of the column of numbers


def nb_open(c, t, ta, tb, eve=0.0):
    c.save(); camera(c, lerp(1.0, 1.05, lin(t, ta, tb)), 960, 540)
    PL.bench_top(c, t, eve)
    c.save(); c.translate(960, 540); c.rotate(-2.0); c.translate(-960, -540)
    return GL.notebook(c, NB_RECT, pitch=190)


def nb_close(c, t):
    c.restore(); c.restore(); finish(c, t)


def marker(c, x0, x1, y0, y1, u):
    """a highlighter stroke down a column of digits, drawn on from the top"""
    if u <= 0.01: return
    c.drawRRect(rr(x0, y0, x1, lerp(y0 + 20, y1, sm(u)), 14), P((255, 196, 70), 120))


def column(c, t, nb, rows, t_rows, t_rule, col_t, size=130, r0=1):
    """a subtraction written as a column: rows = [(certain, estimated)] x 3 (the last one is the difference),
    t_rows = when each is written, col_t = (t of the mark on the readings, t when it runs into the difference).
    Returns the baselines."""
    f = K.font('hand', size)
    ys = [nb['lines'][i + r0] - 14 for i in range(3)]
    wl = max(f.measureText(b) for _, b in rows)
    m0 = ua(t, col_t[0], 0.5); m1 = ua(t, col_t[1], 0.5)
    y_top = ys[0] - size * 0.82
    y_end = lerp(ys[1] + size * 0.22, ys[2] + size * 0.22, m1)
    marker(c, XR - wl - 8, XR + 10, y_top, y_end, m0)
    for i, (a, b) in enumerate(rows):
        ink(c, [(a, INK), (b, INK_A)], XR, ys[i], size, t, t_rows[i], 0.4, 'right')
    ink(c, [('−', INK)], XR - 345, ys[1], size, t, t_rows[1] - 0.1, 0.2)
    ink(c, [(' mL', INK)], XR, ys[2], size * 0.62, t, t_rows[2] + 0.3, 0.3)
    ur = ua(t, t_rule, 0.35)
    if ur > 0.01: c.drawLine(XR - 365, ys[1] + 44, lerp(XR - 365, XR + 30, ur), ys[1] + 46, SP(INK, 7))
    return ys


def counted(c, t, x, y, n, col, t0, words=True, size=58):
    """a ringed count beside a row, and 'significant figures' after it"""
    ink(c, [(n, col)], x, y - 8, 88, t, t0, 0.25, 'center')
    ring(c, x, y - 40, 54, col, lin(t, t0 + 0.1, t0 + 0.5))
    if words: ink(c, [('significant figures', col)], x + 74, y - 14, size, t, t0 + 0.3, 0.7)


# ====================================================================================================== the calculator
def calc_frame(c, t, ta, tb, top, big, n=None, lit=None, grey_from=None, grey_a=1.0, strike_u=0.0, eve=0.0):
    """the calculator's display, full frame, on the dark of its own case (the same framing as in the hook)"""
    z = lerp(1.0, 1.04, lin(t, ta, tb))
    c.save(); camera(c, z, 960, 420, 960, 420)
    k = 1.0 - 0.22 * eve
    lgrad(c, (-100, -100, W + 100, H + 100), tuple(v * k for v in (44, 50, 72)), tuple(v * k for v in (26, 30, 48)))
    c.drawRRect(rr(60, 70, 1860, 700, 46), P(tuple(v * k for v in (58, 66, 92))))
    c.drawRRect(rr(60, 70, 1860, 96, 20), P(tuple(v * k for v in (84, 94, 124))))
    for i in range(5):                                         # the top row of keys under the display, out of focus
        c.drawRRect(rr(110 + i * 350, 800, 110 + i * 350 + 290, 1180, 30), P((36, 42, 64), 255, MaskFilter=blur(5)))
        c.drawRRect(rr(110 + i * 350, 800, 110 + i * 350 + 290, 832, 16), P((70, 80, 110), 200, MaskFilter=blur(5)))
    r = GL.calculator(c, rect=(150, 140, 1770, 630), top_line=top, big_line=big, n=n, lit=lit, grey_from=grey_from,
                      strike=strike_u > 0.01, strike_u=strike_u, grey_a=grey_a)
    c.restore()
    r['z'] = z
    return r


def calc_cam(c, z):
    """the calculator shot's camera again, for marks drawn on the display after calc_frame"""
    camera(c, z, 960, 420, 960, 420)


def typed(t, keys):
    """the top line as it is keyed in: keys = [(time, text so far), ...]"""
    s = ''
    for tk, sk in keys:
        if t >= tk: s = sk
    return s


def answer_pill(c, t, t0, a, b, cx=1330, cy=880, d=0.9, size=128):
    """the honest answer written by hand on an opaque pill under the display: certain digits cream, the last one amber"""
    u = ua(t, t0 - 0.25, 0.3)
    if u <= 0.01: return
    parts = [(a, CREAM), (b, AMBER), (' g/mL', UNIT)]
    w = parts_w(parts, size) + 130; h = 190
    c.saveLayerAlpha(skia.Rect(cx - w / 2 - 30, cy - h / 2 - 30, cx + w / 2 + 30, cy + h / 2 + 40), int(255 * u))
    CA.soft(c, skia.Path().addRRect(rr(cx - w / 2 + 5, cy - h / 2 + 10, cx + w / 2 + 5, cy + h / 2 + 10, 44)), (2, 4, 14), 150, 12)
    c.drawRRect(rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 44), P(PANEL))
    c.drawRRect(rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 44), SP(COBALT, 4))
    c.restore()
    ink(c, parts, cx, cy + 44, size, t, t0, d, 'center')


# ====================================================================================================== close views
def tube_bg(c, t, eve=0.0):
    PL.bench_close(c, t, eve, back=1200.0)
    c.drawRect(skia.Rect(0, 0, W, H), P((10, 16, 34), 120))


def leader(c, x0, x1, y, a, col=AMBER):
    """a thin line from a chip to the level it names"""
    if a > 0.01:
        c.drawLine(x0, y, x1, y, SP(col, 5, 255 * a)); c.drawCircle(x1, y, 8, P(col, 255 * a))


def tube(c, rect, kind, lo, hi, level, lit=None, **kw):
    """glass.closeup with its printed numbers LIFTED: each number sits just above the end of its mark, so the meniscus
    line never runs through a number when the level is exactly on a numbered mark (5.00 on the 5, 50.0 on the 50)"""
    return GL.closeup(c, rect, kind, lo, hi, level, small_numbers=True, lit=lit, **kw)     # glass.closeup prints the numbers outside the glass now


def eve_motes(c, t, x0, y0, x1, y1, n=18, a=1.0, seed=41):
    """slow dust in the lamp light (evening): a few warm specks drifting up and across, each one fading in and out"""
    import numpy as np
    rs = np.random.default_rng(seed)
    for i in range(n):
        u0, v0, sp, ph, r = rs.uniform(0, 1), rs.uniform(0, 1), rs.uniform(4, 9), rs.uniform(0, 6.28), rs.uniform(1.8, 3.6)
        u = (u0 + t * sp / (x1 - x0)) % 1.0
        x = x0 + (x1 - x0) * u + 10 * math.sin(t * 0.23 + ph)
        y = y0 + (y1 - y0) * ((v0 - t * sp * 0.25 / (y1 - y0)) % 1.0) + 8 * math.sin(t * 0.41 + ph)
        tw = 0.5 + 0.5 * math.sin(t * 0.9 + ph)
        c.drawCircle(x, y, r, P((255, 228, 180), (26 + 50 * tw) * a * min(1.0, u / 0.1, (1 - u) / 0.1)))


# ====================================================================================================== s2
def s2(c, t):
    k = 's2'; t0, c1, c2, c3, c4 = cues(k, 4)
    tN = ww(k, 'The') - 0.12                                   # the notebook
    tF = c2 - 0.08                                             # her face: she notices
    tC = ww(k, 'Both') - 0.1                                   # the column
    tK = c3 - 0.05                                             # the calculator
    tE = ww(k, 'And', 0, after=c4 + 2) - 0.1                   # the two readings
    tT = ww(k, 'If') - 0.1                                     # the table
    tM = ww(k, 'So', 0, after=tT + 3) - 0.1                    # Nia, medium
    tZ = ww(k, 'and', 0, after=tM + 2) - 0.1                   # Nia, close
    tend = fin(k) + 1.4
    if t < tN:                                                 # CLOSE: reading her notes
        look = (kf(t, [(t0, -0.3), (t0 + 1.6, 0.3), (tN, 0.1)]), 0.85)
        e = nia_e(t, 'think', 2.0, look=look, pucker=0.15, brow=0.0, worry=0.2, lid=0.72)
        nia_shot(c, t, e, CA.Pose(hold=0, tilt=-1.5), 'close', t0, tN + 1.0, 0.0, 0.6, seed=3.0)
    elif t < tF or tC <= t < tK:                               # INSERT: her notebook
        col = t >= tC
        nb = nb_open(c, t, tC if col else tN, tK if col else tF + 2.5)
        t_ = t; t = (tK if col else tF) - 0.02                    # the page is already written when we cut to it (no pen in shot: nothing writes itself)
        y0 = nb['lines'][0] - 12; x = nb['x'] + 60; sz = 108
        f = K.font('hand', sz)
        segs = [([('51.', INK), ('3', INK_A)], ww(k, 'fifty') - 0.1, 0.9),
                ([(' − ', INK), ('50.', INK), ('0', INK_A)], ww(k, 'minus') - 0.05, 1.0),
                ([(' = ', INK), ('1.', INK), ('3', INK_A), (' mL', INK)], ww(k, 'which') + 0.1, 1.1)]
        for parts, ts, d in segs:
            _, w_ = ink(c, parts, x, y0, sz, t, ts, d); x += w_
        if col:
            t3 = ww(k, 'three', 0, after=tC)
            ys = column(c, t, nb, [('51.', '3'), ('50.', '0'), ('1.', '3')], [tC + 0.05, tC + 0.32, tC + 0.72], tC + 0.6,
                        (ww(k, 'tenths') - 0.1, ww(k, 'difference') - 0.1))
            counted(c, t, 1052, ys[0], '3', INK, t3 - 0.05, words=False)
            counted(c, t, 1052, ys[1], '3', INK, t3 + 0.22, words=False)
            ink(c, [('significant figures', INK)], 1126, (ys[0] + ys[1]) / 2 - 14, 58, t, ww(k, 'significant', 0, after=tC) - 0.05, 0.7)
            counted(c, t, 1052, ys[2], '2', INK_A, ww(k, 'TWO') - 0.08)
        nb_close(c, t_)
    elif t < tC:                                               # CLOSE: she notices
        tw = tF + 0.3
        wd = sm((t - tw) / 0.4) * (1 - 0.45 * sm((t - tw - 1.1) / 0.7))
        look = (kf(t, [(tF, 0.1), (tw, 0.1), (tw + 0.35, 0.0), (tC - 0.7, 0.0), (tC - 0.3, 0.12)]), kf(t, [(tF, 0.8), (tw, 0.8), (tw + 0.35, 0.05), (tC - 0.7, 0.05), (tC - 0.3, 0.8)]))
        e = nia_e(t, 'neutral', 4.1, look=look, wide=0.85 * wd, brow=0.9 * wd, oo=0.55 * wd, jaw=0.35 * wd, talk=0.3 * wd, smile=0.1)
        e.lid = max(e.lid, 0.9 * wd)                           # no blink in the moment she sees it
        nia_shot(c, t, e, CA.Pose(hold=0, hy=-2.0 * wd, tilt=1.2 * wd), 'close', tF, tC, 0.3, 1.0, seed=1.0)
    elif t < tE:                                               # FULL FRAME: the calculator
        w5 = [ww(k, w, 0, after=tK) for w in ('twenty', 'five', 'point', 'one', 'two')]
        tb_ = ww(k, 'by'); w3 = [ww(k, 'one', 0, after=tb_), ww(k, 'point', 0, after=tb_), ww(k, 'three', 0, after=tb_)]
        top = '25.12 ÷ 1.3'                                      # already keyed in when we cut to it (no finger in shot: nothing types itself)
        tans = ww(k, 'milliliters', 0, after=tK) + 0.75
        t19 = ww(k, 'nineteen') - 0.1; tnv = ww(k, 'never') - 0.1; ttwo = ww(k, 'two', 0, after=ww(k, 'fewest')) - 0.05
        big = '19.32307692'; tans = tK
        g = lin(t, t19, t19 + 0.7)
        lit = (0, 2, ua(t, ttwo, 0.3)) if t >= ttwo and t >= tans else None
        calc_frame(c, t, tK, tE, top, big, lit=lit, grey_from=2 if (g > 0 and t >= tans) else None, grey_a=g, strike_u=lin(t, tnv, tnv + 0.6))
        pill_in(c, [('2', AMBER), (' significant figures', CREAM)], 520, 880, t, ttwo, size=58, col=AMBER)
        answer_pill(c, t, t19 + 0.1, '1', '9')
        finish(c, t)
    elif t < tT:                                               # the two readings behind 1.3
        c.save(); camera(c, lerp(1.0, 1.035, lin(t, tE, tT)), 960, 540)
        tube_bg(c, t)
        ttw = ww(k, 'two', 0, after=tE) - 0.05; tes = ww(k, 'estimated', 0, after=tE) - 0.05
        gs = []
        for i, (rc, lv, tb_) in enumerate((((150, 210, 670, 960), 50.0, ttw), ((1250, 210, 1770, 960), 51.3, tes))):
            kw = {}
            if t > tb_: kw.update(bracket=(lv - 0.13, lv + 0.13), bracket_u=lin(t, tb_, tb_ + 0.5))
            gs.append(tube(c, rc, '100', 49.62, 52.2, lv, **kw))
        tsub = ww(k, 'subtracting') - 0.1
        pill_in(c, reading('50.', '0'), 410, 132, t, tsub, size=60)
        pill_in(c, reading('51.', '3'), 1510, 132, t, tsub + 0.25, size=60)
        box_panel(c, 730, 340, 1190, 770)
        t13 = ww(k, 'one', 0, after=tE) - 0.1
        x13, w13 = ink(c, [('1.', CREAM), ('3', AMBER), (' mL', UNIT)], 960, 520, 132, t, t13, 0.7, 'center')
        w3 = K.font('hand', 132).measureText('3'); x3 = x13 + K.font('hand', 132).measureText('1.') + w3 / 2
        te = ww(k, 'estimate') - 0.25
        ue = ua(t, te, 0.3)
        if ue > 0.01: c.drawLine(x3 - w3 * 0.6, 548, lerp(x3 - w3 * 0.6, x3 + w3 * 0.6, ue), 548, SP(AMBER, 7))
        ink(c, [('an estimate', AMBER)], 960, 690, 70, t, te + 0.1, 0.6, 'center')
        f60 = K.font('bold', 60)
        for cx_, pa, pb, tb_ in ((410, '50.', '0', ttw), (1510, '51.', '3', tes)):                     # the estimated digit of each reading is underlined
            wt_ = f60.measureText(pa) + f60.measureText(pb) + f60.measureText(' mL')
            xd = cx_ - wt_ / 2 + f60.measureText(pa) + f60.measureText(pb) / 2
            wd_ = f60.measureText(pb); uu = sm(lin(t, tb_ + 0.05, tb_ + 0.4))                           # underlined, like the 3 of 1.3
            if uu > 0.01: c.drawLine(xd - wd_ * 0.55, 166, lerp(xd - wd_ * 0.55, xd + wd_ * 0.55, uu), 166, SP(AMBER, 6))
        c.restore(); finish(c, t)
    elif t < tM:                                               # INSERT: a fresh page, what if
        nb = nb_open(c, t, tT, tM)
        t_ = t; t = tM - 0.02                                       # already written when we cut to it
        sz = 118; xl = nb['x'] + 40; xa0, xa1, xr_ = xl + 360, xl + 520, xl + 570
        t14 = ww(k, 'one', 0, after=tT) - 0.1; t18 = ww(k, 'about', 0, after=tT) - 0.05
        t12 = ww(k, 'one', 0, after=t18 + 0.5) - 0.1; t21 = ww(k, 'about', 0, after=t12) - 0.05
        rows = [(('1.', '3'), [('1', INK), ('9', INK_A), (' g/mL', INK)], tT + 0.05, tT + 0.35, tT + 0.55),
                (('1.', '4'), [('about ', INK), ('1', INK), ('8', INK_A)], t14, ww(k, 'density') - 0.1, t18),
                (('1.', '2'), [('about ', INK), ('2', INK), ('1', INK_A)], t12, t12 + 0.75, t21)]
        for i, ((a, b), right, ta_, tar, tr_) in enumerate(rows):
            y = nb['lines'][i] - 14 if i else nb['lines'][0] - 14
            ink(c, [(a, INK), (b, INK_A), (' mL', INK)], xl, y, sz, t, ta_, 0.5)
            stroke_arrow(c, xa0, y - 40, xa1, y - 40, INK, lin(t, tar, tar + 0.3))
            ink(c, right, xr_, y, sz, t, tr_, 0.5)
        nb_close(c, t_)
    else:                                                      # CLOSE: she cannot trust it yet (a frown on "trust")
        tu = ww(k, 'trust') - 0.15
        u = sm((t - tu) / 0.5)
        look = (lerp(-0.3, 0.0, u), lerp(0.9, 0.05, u))
        e = CA.mixe(CA.expr('unsure'), CA.expr('doubt', worry=0.9, brow=-0.2), u); e.look = look
        e.lid *= CA.blink(t, 0.5) * (1 - bump(t, tu - 0.05, 0.08, 0.02, 0.1))        # she blinks as her eyes come up
        nia_shot(c, t, e, CA.Pose(hold=0, tilt=lerp(-2.0, 1.0, u)), 'close', tM, tend, 0.2, 1.0, seed=2.2)     # (the medium shot holding the chain was cut: it repeated the hook and undid her measurements)


# ====================================================================================================== s3
def two_cyl(c, t, ta, tb, eve=0.0):
    """INSERT side, the bench (no hand): the slim 10 mL cylinder already stands beside the 100 mL one, at its real size
    (about half the height and a third of the width); the camera pushes in on the small one"""
    u = lin(t, ta, tb); u = 0.35 * u + 0.65 * sm(u)
    z = lerp(1.0, 1.13, u); dx = 0.9 * 960.0 * (1 - 1 / z)
    c.save(); camera(c, z, 960 + dx, 660, 960, 660)
    PL.bench_close(c, t, eve, back=650.0)
    GL.cylinder(c, 720, 985, 1.30, '100', 50.0)
    GL.cylinder(c, 1110, 985, 0.74, '10', 5.0)
    GL.chain_pile(c, 1430, 994, 1.25, length=560, w=230, seed=3)      # the chain waits beside it, dry again
    c.restore(); finish(c, t)


TUBE = (560, 70, 1240, 1010)


def s3(c, t):
    k = 's3'; t0, c1, c2, c3, c4, c5 = cues(k, 5)
    tI = ww(k, 'This') - 0.12                                  # the two cylinders on the bench
    tW = ww(k, 'the', 0, after=tI + 2.4) - 0.12                # the close view
    tB = ww(k, 'reads') - 0.05                                 # the tighter close view
    tNb = c3 - 0.05; tK = c4 - 0.05; tL = c5 - 0.05
    tF = ww(k, 'The', 0, after=c5 + 12) - 0.1                  # her face
    tend = fin(k) + 4.0
    if t < tI:                                                 # CLOSE: thinking, then set
        ts = ww(k, 'so') - 0.1
        u = sm((t - ts) / 0.6)
        e = CA.mixe(CA.expr('think', look=(-0.45, -0.35)), CA.expr('sure', smile=0.12, brow=-0.1, look=(0.5, 0.55)), u)
        e.lid *= CA.blink(t, 1.4)
        nod = bump(t, ts + 0.9, 0.25, 0.05, 0.35)
        nia_shot(c, t, e, CA.Pose(hold=0, tilt=lerp(-2.0, 1.0, u), hy=3.0 * nod, hx=2.0 * u), 'close', t0, tI + 0.8, 0.0, 0.7, seed=8.0)
    elif t < tW:
        two_cyl(c, t, tI, tW)
    elif t < tB and t >= ww(k, 'with', 0, after=c2) - 0.35:    # RESULT: the small cylinder, the chain coiled on its bottom (no hand, no self moving chain)
        SA.sunk_shot(c, t, ww(k, 'with', 0, after=c2) - 0.35, tB, kind='10', level=6.42, s=1.8, base=1060)
    elif t < tB:                                               # CLOSE VIEW: the 10 mL tube, 5.00
        c.save(); camera(c, lerp(1.0, 1.045, lin(t, tW, tB)), 960, 540)
        tube_bg(c, t)
        tch = ww(k, 'with', 0, after=c2) - 0.35
        u = lin(t, tch, tB - 0.12); u = 0.25 * u + 0.75 * sm(u)
        t01 = ww(k, 'tenth') - 0.15; a01 = ua(t, t01, 0.3) * (1 - ua(t, c2 - 0.2, 0.3))
        kw = {}
        if a01 > 0.01: kw.update(bracket=(5.5, 5.6), bracket_u=lin(t, t01, t01 + 0.4), lit={5.5: a01, 5.6: a01})
        g = tube(c, TUBE, '10', 4.5, 6.7, 5.0, **kw)
        leader(c, 470, 612, g(5.55), a01)                       # left of the tube: the numbers stand on its right now
        pill(c, [('0.1', AMBER), (' mL', UNIT)], 330, g(5.55), 62, a01, col=AMBER)
        t5 = ww(k, 'five') - 0.1; a5 = ua(t, t5, 0.3)
        leader(c, 480, 664, g(5.0), a5)
        pill(c, reading('5.0', '0'), 330, g(5.0), 66, a5)
        c.restore(); finish(c, t)
    elif t < tNb:                                              # CLOSE VIEW, tighter: 6.42
        c.save(); camera(c, lerp(1.0, 1.04, lin(t, tB, tNb)), 960, 540)
        tube_bg(c, t)
        t6 = ww(k, 'six') - 0.05; t4 = ww(k, 'four', 0, after=tB) - 0.05; t2 = ww(k, 'two', 0, after=t4) - 0.05
        lit = {}
        if t > t4: lit[6.4] = lin(t, t4, t4 + 0.25)
        g = tube(c, TUBE, '10', 6.0, 6.8, 6.42, lit=lit or None)
        a6 = ua(t, t6, 0.3)
        leader(c, 500, 664, g(6.42), a6)
        shown = [('6.', CREAM)] + ([('4', CREAM)] if t >= t4 else [('4', PANEL)]) + ([('2', AMBER)] if t >= t2 else [('2', PANEL)]) + [(' mL', UNIT)]
        pill(c, shown, 340, g(6.42), 66, a6)
        c.restore(); finish(c, t)
    elif t < tK:                                               # INSERT: the notebook
        nb = nb_open(c, t, tNb, tK)
        t_ = t; t = tK - 0.02                                       # already written when we cut to it
        th = ww(k, 'hundredths') - 0.1; t142 = ww(k, 'one', 0, after=c3) - 0.1
        ys = column(c, t, nb, [('6.4', '2'), ('5.0', '0'), ('1.4', '2')], [tNb + 0.05, tNb + 0.35, t142], t142 - 0.5, (th, t142 + 0.9), r0=0)
        counted(c, t, 1052, ys[2], '3', INK_A, ww(k, 'THREE') - 0.08)
        y4 = nb['lines'][3] - 12
        tf = ww(k, 'first') - 0.15; tlw = ww(k, 'little') - 0.15
        x, w_ = ink(c, [('first estimate ', INK_F), ('1.3', INK_F)], nb['x'] + 30, y4, 70, t, tf, 0.8)
        ink(c, [('a little low', INK_A)], x + w_ + 92, y4, 70, t, tlw, 0.6)
        stroke_arrow(c, x + w_ + 46, y4 - 62, x + w_ + 46, y4 + 4, INK_A, lin(t, tlw - 0.05, tlw + 0.3), w=6, head=16)
        nb_close(c, t_)
    elif t < tL:                                               # FULL FRAME: the calculator
        w5 = [ww(k, w, 0, after=tK) for w in ('twenty', 'five', 'point', 'one', 'two')]
        tb_ = ww(k, 'by', 0, after=tK); w4 = [ww(k, w, 0, after=tb_) for w in ('one', 'point', 'four', 'two')]
        top = '25.12 ÷ 1.42'; tans = tK                          # already keyed in, the answer already on the display
        t3 = ww(k, 'Three', 0, after=tK) - 0.05; tr = ww(k, 'rounds') - 0.1; tg = ww(k, 'three', 0, after=tr) - 0.05; td = ww(k, 'seventeen') - 0.1
        big = '17.69014085'
        g = lin(t, tg, tg + 0.7)
        la = ua(t, tr, 0.25)
        # the display keeps all ten digits: the 9 that decides is lit from "rounds" on and stays lit; the digits after it
        # only fade (nothing is struck, and "17.6" is never left standing as a result)
        r = calc_frame(c, t, tK, tL, top, big, lit=(4, 5, la) if la > 0.01 else None, grey_from=5 if g > 0 else None, grey_a=g)
        z = r['z']; ch = r['chars']; yb = r['y']; hd = r['h']
        if len(ch) < 5:                                        # before the answer is on the display
            pill_in(c, [('3', AMBER), (' significant figures', CREAM)], 1522, 890, t, t3, size=52, col=AMBER); finish(c, t); return
        x6 = (ch[3][0] + ch[3][1]) / 2; x9 = (ch[4][0] + ch[4][1]) / 2
        RUST = (168, 70, 10)
        ur = lin(t, tr + 0.12, tr + 0.6)
        if ur > 0.01:                                          # ON the display: the 9 rounds the 6 up
            c.save(); calc_cam(c, z)
            ya = yb - hd * 1.2 - 8; ye = yb - hd * 1.09
            pa = skia.Path(); pa.moveTo(x9, ya); pa.cubicTo(x9 - 4, ya - hd * 0.36, x6 + 6, ya - hd * 0.42, x6, ye)
            ms = skia.PathMeasure(pa, False); seg = skia.Path(); ms.getSegment(0, ms.getLength() * sm(ur), seg, True)
            c.drawPath(seg, SP(RUST, 9))
            if ur > 0.9:
                for sg in (-1, 1): c.drawLine(x6, ye, x6 + sg * 20 + 5, ye - 26, SP(RUST, 9))
            ink(c, [('rounds up', RUST)], ch[4][1] + hd * 0.34, ya - 2, 66, t, tr + 0.3, 0.6)
            c.restore()
        # under the display: the written result, its 7 right under the display's 6
        size = 124; f = K.font('hand', size)
        wpre = f.measureText('17.'); w7 = f.measureText('7'); wall_ = parts_w([('17.', 0), ('7', 0), (' g/mL', 0)], size)
        sx6 = 960 + (x6 - 960) * z
        pcx = sx6 - (wpre + w7 / 2) + wall_ / 2; pcy = 890
        ud = lin(t, td - 0.2, td + 0.2)
        if ud > 0.01:                                          # the 6 becomes a 7
            y0_ = 420 + (yb + hd * 0.2 + 96 - 420) * z; y1_ = pcy - 95 - 16
            stroke_arrow(c, sx6, y0_, sx6, y1_, AMBER, ud, w=8, head=22)
        answer_pill(c, t, td + 0.1, '17.', '7', cx=pcx, cy=pcy, size=size)
        chw = parts_w([('3', 0), (' significant figures', 0)], 52, 'bold') + 52 * 1.1
        pill_in(c, [('3', AMBER), (' significant figures', CREAM)], min(1828 - chw / 2, pcx + (wall_ + 130) / 2 + 34 + chw / 2), pcy, t, t3, size=52, col=AMBER)
        finish(c, t)
    elif t < tF:
        number_line(c, t, tL, tF, k)
    else:                                                      # CLOSE: she has her answer
        tu = ww(k, 'not') - 0.2
        u = sm((t - tu) / 0.6)
        a_ = CA.expr('unsure', worry=0.45, smile=-0.25, look=(0.3, 0.9), lid=0.66)
        b_ = CA.expr('doubt', doubt=0.35, smile=-0.5, worry=0.95, brow=0.15, pucker=0.4, look=(0.0, 0.05), lid=0.8)    # let down but sure: brows up in the middle, mouth pressed
        e = CA.mixe(a_, b_, u); e.lid *= CA.blink(t, 3.3) * (1 - bump(t, tu, 0.08, 0.02, 0.1))
        sigh = bump(t, tu + 0.5, 0.35, 0.3, 0.9)                  # a small exhale: the head drops a little and comes back
        ps = CA.Pose(hold=0, br=0.8 * sigh, tilt=lerp(1.5, -2.5, u), hy=2.5 * bump(t, tF + 0.5, 0.9, 0.2, 1.2) + 7.0 * sigh)
        nia_shot(c, t, e, ps, 'close', tF, tend, 0.1, 1.0, seed=4.4)


def number_line(c, t, ta, tb, k):
    """the density number line on ONE opaque panel: the narrow band at 17.7 misses the gold marker; the wide band of
    the first answer (18 to 21) covered it"""
    c.save(); camera(c, lerp(1.0, 1.03, lin(t, ta, tb)), 960, 540)
    PL.bench_top(c, t)
    box_panel(c, 110, 130, 1810, 950)
    X = lambda v: 250.0 + (v - 17.0) / 4.5 * 1420.0
    ya = 760.0                                                 # the axis
    c.drawLine(X(17) - 30, ya, X(21.5) + 30, ya, SP((150, 164, 214), 6))
    v = 17.0
    while v <= 21.5001:
        big = abs(v - round(v)) < 1e-6
        c.drawLine(X(v), ya - (22 if big else 12), X(v), ya + (22 if big else 12), SP((150, 164, 214), 5 if big else 4))
        if big: text(c, '%d' % round(v), X(v), ya + 84, 52, (190, 198, 232), 1.0, 'semi', 'center')
        v += 0.5
    text(c, 'g/mL', X(21.5) + 26, ya + 84, 44, UNIT, 1.0, 'semi', 'right')
    t177 = ww(k, 'close') - 0.1; tgold = ww(k, 'pure') - 0.1; tfirst = ww(k, 'first', 0, after=ta) - 0.1
    t18 = ww(k, 'eighteen') - 0.05; t21 = ww(k, 'twenty', 0, after=t18) + 0.2; troom = ww(k, 'room') - 0.1
    tthis = ww(k, 'this', 0, after=troom) - 0.1; tno = ww(k, "doesn't") - 0.05
    yA0, yA1 = 395.0, 475.0                                    # the wide band's row
    yB0, yB1 = 560.0, 640.0                                    # the narrow band's row
    dim = 1 - 0.55 * ua(t, tthis, 0.4)
    # the wide band: the first answer, somewhere from 18 to 21
    uw = lin(t, t18, t21)
    af = ua(t, tfirst, 0.3)
    if af > 0.01:
        xw = lerp(X(18.0) + 16, X(21.0), sm(uw))
        c.drawRRect(rr(X(18.0), yA0, xw, yA1, 16), P((120, 146, 214), 255 * af * dim))
        c.drawRRect(rr(X(18.0), yA0, X(18.0) + 12, yA1, 6), P((178, 198, 250), 255 * af * dim))
        if uw > 0.98: c.drawRRect(rr(X(21.0) - 12, yA0, X(21.0), yA1, 6), P((178, 198, 250), 255 * dim))
    hw(c, 'first answer', X(18.0), yA0 - 30, 64, CREAM, t, tfirst + 0.05, 0.6, 'left', a=dim)
    # the gold marker at 19.32
    ug = ua(t, tgold, 0.4)
    if ug > 0.01:
        xg = X(19.32); y_top = lerp(ya, 330.0, ug)
        gl = 0.5 * pulse(t, troom, 1.2)
        if gl > 0.01: K.glow(c, xg, (yA0 + yA1) / 2, 90, GOLD, gl)
        c.drawLine(xg, ya, xg, y_top, SP(GOLD, 8))
        c.drawPath(poly([(xg, y_top - 26), (xg + 22, y_top), (xg, y_top + 26), (xg - 22, y_top)]), P(GOLD, 255 * ug))
        c.drawPath(poly([(xg, y_top - 26), (xg + 22, y_top), (xg, y_top)]), P((255, 226, 140), 255 * ug))
    x_, w_ = ink(c, [('pure gold ', GOLD), ('19.32', GOLD)], X(19.32) + 44, 300, 76, t, tgold + 0.25, 0.8)
    # the narrow band: close to 17.7
    un = ua(t, t177, 0.4)
    if un > 0.01:
        pk = pulse(t, tthis, 0.9)
        x0, x1 = X(17.65), X(17.75)
        if pk > 0.01: K.glow(c, (x0 + x1) / 2, (yB0 + yB1) / 2, 80, AMBER, 0.6 * pk)
        c.drawRRect(rr(x0 - 4, yB0 - 4 * pk, x1 + 4, lerp(yB0 + 10, yB1, un) + 4 * pk, 8), P(AMBER, 255 * un))
        c.drawLine((x0 + x1) / 2, yB1, (x0 + x1) / 2, ya, SP(AMBER, 4, 200 * un))
    x7, w7 = ink(c, [('17.', CREAM), ('7', AMBER)], X(17.75) + 34, yB1 - 8, 96, t, ta + 0.1, 0.6)          # there from the first second
    tld = ww(k, 'last', 0, after=ta) - 0.1
    f96 = K.font('hand', 96); ring(c, x7 + w7 - f96.measureText('7') / 2, yB1 - 42, 50, AMBER, lin(t, tld, tld + 0.4) * (1 - ua(t, t177 + 1.5, 0.4)), w=6)
    # room for gold: a tick where the marker crosses the wide band; no room: the gap and a cross
    ur = lin(t, troom, troom + 0.35)
    if ur > 0.01:
        xg = X(19.32); p = skia.Path(); p.moveTo(xg + 34, (yA0 + yA1) / 2); p.lineTo(xg + 52, (yA0 + yA1) / 2 + 18); p.lineTo(xg + 88, (yA0 + yA1) / 2 - 22)
        m = skia.PathMeasure(p, False); seg = skia.Path(); m.getSegment(0, m.getLength() * sm(ur), seg, True)
        c.drawPath(seg, SP((24, 60, 40), 16, 255 * dim)); c.drawPath(seg, SP(GREEN, 10, 255 * dim))
    ugp = lin(t, tthis + 0.25, tthis + 0.7)
    if ugp > 0.01:
        ym = (yB0 + yB1) / 2; xa_, xb_ = X(17.75) + 250, X(19.32) - 14
        pe = SP(CORAL, 6); pe.setPathEffect(skia.DashPathEffect.Make([22, 16], 0))
        c.drawLine(xa_, ym, lerp(xa_, xb_, sm(ugp)), ym, pe)
    un_ = lin(t, tno, tno + 0.3)
    if un_ > 0.01:
        xg = X(19.32); ym = (yB0 + yB1) / 2; r = 26
        c.drawLine(xg + 36, ym - r, lerp(xg + 36, xg + 36 + 2 * r, un_), lerp(ym - r, ym + r, un_), SP(CORAL, 11))
        if un_ > 0.5: c.drawLine(xg + 36 + 2 * r, ym - r, lerp(xg + 36 + 2 * r, xg + 36, (un_ - 0.5) * 2), lerp(ym - r, ym + r, (un_ - 0.5) * 2), SP(CORAL, 11))
    c.restore(); finish(c, t)


# ====================================================================================================== end
LAB_W, LAB_H = 600.0, 400.0                                    # the return label's own flat size
_LAB = {}


def _label_art():
    """the printed return label, flat: white sticker paper, a dark header with the return arrow, address lines, a rule
    and the tracking barcode. No words on it (it must stay wordless in the calm last frame)."""
    if 'img' not in _LAB:
        k = 2
        S = skia.Surface(int(LAB_W * k), int(LAB_H * k)); cc = S.getCanvas(); cc.scale(k, k)
        PAPER, PAPER_DK, DARK, GREY = (247, 244, 236), (226, 221, 208), (30, 34, 52), (168, 170, 180)
        cc.drawRRect(rr(0, 0, LAB_W, LAB_H, 16), P(PAPER))
        cc.drawRRect(rr(0, LAB_H - 26, LAB_W, LAB_H, 16), P(PAPER_DK)); cc.drawRect(skia.Rect(0, LAB_H - 40, LAB_W, LAB_H - 14), P(PAPER))
        cc.drawRRect(rr(26, 26, LAB_W - 26, 126, 10), P(DARK))                                           # header: the return arrow
        ax, ay = 62, 92
        pa = skia.Path(); pa.moveTo(ax, ay); pa.lineTo(ax + 58, ay); pa.cubicTo(ax + 88, ay, ax + 88, ay - 40, ax + 58, ay - 40); pa.lineTo(ax + 26, ay - 40)
        cc.drawPath(pa, SP(PAPER, 11)); cc.drawLine(ax, ay, ax + 20, ay - 17, SP(PAPER, 11)); cc.drawLine(ax, ay, ax + 20, ay + 17, SP(PAPER, 11))
        cc.drawRRect(rr(196, 54, 420, 72, 9), P(PAPER)); cc.drawRRect(rr(196, 84, 344, 100, 8), P(GREY))
        for i, w_ in enumerate((270, 210, 240)): cc.drawRRect(rr(40, 152 + i * 30, 40 + w_, 166 + i * 30, 7), P(GREY))   # the address
        cc.drawRRect(rr(452, 148, 560, 232, 8), P(PAPER_DK)); cc.drawRRect(rr(470, 166, 542, 214, 6), P(GREY))
        cc.drawRect(skia.Rect(26, 250, LAB_W - 26, 258), P(DARK))                                         # the rule
        import numpy as np
        rs = np.random.default_rng(17); x = 48.0
        while x < LAB_W - 60:                                                                             # the barcode
            w_ = float(rs.choice([4, 4, 7, 10, 14])); cc.drawRect(skia.Rect(x, 280, x + w_, 364), P(DARK)); x += w_ + float(rs.choice([4, 6, 9]))
        _LAB['img'] = S.makeImageSnapshot()
    return _LAB['img']


def label_flat(c, cx, cy, w, rot=-7.0, fs=0.5, eve=1.0, a=1.0):
    """the return label lying flat on the bench, seen from the side like the box: (cx, cy) = its middle on the bench,
    w = its width on screen, fs = how much the bench's depth is foreshortened; far edges converge a little"""
    d = w * LAB_H / LAB_W; th = math.radians(rot); pts = []
    for ux, uz in ((-0.5, 0.5), (0.5, 0.5), (0.5, -0.5), (-0.5, -0.5)):         # far left, far right, near right, near left
        X = ux * w * math.cos(th) - uz * d * math.sin(th); Z = ux * w * math.sin(th) + uz * d * math.cos(th)
        dy = Z * fs; pk = 1.0 - 0.0009 * dy * (600.0 / w)
        pts.append((cx + X * pk, cy - dy))
    q = poly(pts)
    CA.soft(c, poly([(x_ + 5, y_ + 9) for x_, y_ in pts]), (2, 4, 12), 150 * a, 12)
    m = skia.Matrix()
    m.setPolyToPoly([skia.Point(0, 0), skia.Point(LAB_W * 2, 0), skia.Point(LAB_W * 2, LAB_H * 2), skia.Point(0, LAB_H * 2)], [skia.Point(*p_) for p_ in pts])
    c.save(); c.concat(m)
    c.drawImage(_label_art(), 0, 0, skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear), skia.Paint(Alphaf=a))
    c.restore()
    if eve > 0.01: c.drawPath(q, P((40, 48, 92), 46 * eve * a))                 # the evening sits on the white paper too
    return pts


FLOOR_K = 2.5                                                  # the box's scale in the insert


def box_shot(c, t, ta, tb, k='end'):
    """INSERT side, evening (no hand): the chain already lies in the open box, the printed return label beside it; the
    camera drifts from the box to the label as the label is named"""
    tp = ww(k, 'prints') - 0.3
    u = lin(t, ta, tb); pan = sm(lin(t, tp, tp + 1.5))
    z = lerp(1.0, 1.07, 0.4 * u + 0.6 * sm(u)); dx = 960.0 * (1 - 1 / z) * lerp(-0.7, 0.9, pan)
    c.save(); camera(c, z, 960 + dx, 620, 960, 620)
    PL.bench_close(c, t, 1.0, back=650.0)
    PL.rglow(c, 930, 890, 900, 190, (255, 226, 176), 64)                         # the lamp's pool on the bench
    GL.box(c, 600, 965, FLOOR_K, open=1.0, chain_in=True)
    gl = 0.5 + 0.5 * math.sin((t - ta) * 1.7)                                   # the gold catches the lamp as the camera moves
    K.glow(c, 640 + 30 * u, 742, 20, (255, 236, 170), 0.5 * gl * gl)
    label_flat(c, 1330, 905, 570, rot=-6.0, fs=0.5)
    eve_motes(c, t, 200, 250, 1750, 640, n=16)
    c.restore(); finish(c, t, warm=6)


def phone_shot(c, t, ta, tb):
    """INSERT from above, evening: her phone on the bench; the green "Return started" banner comes in"""
    c.save(); camera(c, lerp(1.0, 1.05, lin(t, ta, tb)), 960, 420, 960, 420)
    PL.bench_top(c, t, 1.0)
    GL.phone(c, 960, 785, 2.3, screen='return', rot=-2.0, banner_u=lin(t, ta + 0.2, ta + 0.55))
    c.restore(); finish(c, t, warm=6)


def calm(c, t, tL, k):
    """the last 20 s: the quiet evening bench (the closed box, its label, the lamp's pool, slow dust, the wall clock's second
    hand), dim and wordless in the lower two thirds; the two lines of the outro stay in the TOP THIRD (y < 360)"""
    z = lerp(1.0, 1.035, lin(t, tL, tL + 21.0))
    c.save(); camera(c, z, 960, 760, 960, 760)
    PL.bench_close(c, t, 1.0, back=690.0)
    c.saveLayer(skia.Rect(1190, 395, 1420, 630), skia.Paint(ImageFilter=skia.ImageFilters.Blur(3.2, 3.2)))        # far wall: soft
    PL.wall_clock(c, 1300, 505, 62, t, (6, 11), a=0.9)
    c.restore()
    c.drawCircle(1300, 505, 70, P((60, 70, 104), 40))
    PL.rglow(c, 840, 900, 780, 170, (255, 226, 176), 96)
    GL.box(c, 600, 940, 1.9, open=0.0)
    label_flat(c, 1120, 925, 440, rot=-6.0, fs=0.5)
    eve_motes(c, t, 150, 380, 1500, 700, n=18, a=0.9, seed=43)
    c.restore()
    c.drawRect(skia.Rect(0, 0, W, H), P((8, 10, 22), 84))                        # dim and quiet
    sh = skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(0, 470)], [C((6, 8, 20), 215), C((6, 8, 20), 150), C((6, 8, 20), 0)], [0, 0.62, 1])
    c.drawRect(skia.Rect(0, 0, W, 470), skia.Paint(Shader=sh))
    ink(c, [('levlprep.com', CREAM)], 520, 262, 124, t, tL + 0.02, 0.32, 'center')   # there within a third of a second, then it stays
    tn = ww(k, 'next') - 0.05
    an = ua(t, tn, 0.45)
    if an > 0.01:
        box_panel(c, 1010, 92, 1830, 350, a=an)
        GL.balance(c, 1180, 322, 0.66, '25.12', pan_obj='atoms', a=an)
    ink(c, [('next:', (190, 198, 232))], 1372, 186, 72, t, tn + 0.15, 0.4)
    ink(c, [('the mole', CREAM)], 1372, 296, 96, t, tn + 0.5, 0.8)
    finish(c, t, warm=6)


def end(c, t):
    k = 'end'; t0, c1, c2, c3, c4 = cues(k, 4)
    tF = ww(k, 'label') - 0.1                                  # her face
    tK = c2 - 0.05                                             # the calculator
    tL = c3 - 0.75                                             # the calm frame
    if t < tF:
        box_shot(c, t, t0, tF, k)
    elif t < tK:                                               # CLOSE, evening: relief (her face holds until the calculator: 3.4 s; the phone shot was cut, three shots in 6.4 s were too tight)
        u = sm((t - tF - 0.1) / 0.9)
        e = CA.mixe(CA.expr('neutral', look=(0.0, 0.35), lid=0.85), CA.expr('relief', smile=0.7, look=(0.0, 0.02)), u)
        e.lid *= CA.blink(t, 5.2) * (1 - bump(t, tF + 0.6, 0.08, 0.03, 0.12))
        ps = CA.Pose(hold=0, hy=3.0 * bump(t, tF + 0.1, 0.6, 0.2, 1.0), tilt=lerp(0.0, -1.5, u))
        nia_shot(c, t, e, ps, 'close', tF, tK, 0.0, 1.0, seed=7.0, eve=1.0)
    elif t < tL:                                               # FULL FRAME: the calculator, both answers
        tag_ = ww(k, 'agree') - 0.15; tm = ww(k, 'measured') - 0.15; tpn = ww(k, 'proved') - 0.1; tfi = ww(k, 'finer') - 0.1
        g = lin(t, tm, tm + 0.7)
        if t < tm: lit = (0, 5, ua(t, tag_, 0.3))
        else: lit = (0, 5, 1 - g) if g < 1 else None
        calc_frame(c, t, tK, tL, '25.12 ÷ 1.3', '19.32307692', lit=lit if (lit and lit[2] > 0.01) else None,
                   grey_from=2 if g > 0 else None, grey_a=g, strike_u=lin(t, tpn, tpn + 0.6), eve=1.0)
        answer_pill(c, t, tfi + 0.1, '17.', '7', cx=960, d=0.8)
        finish(c, t, warm=6)
    else:
        calm(c, t, tL, k)


SCENES = {'s2': s2, 's3': s3, 'end': end}
