"""The practice moments of yt-apchem-02-sig-figs, in the owner approved "your turn" format (2026-11-24):
1 a full "Your turn" card with a pause symbol while the narrator says it, 2 the problem in one panel with numbered
tasks and nothing else, 3 a large countdown beside the tasks ("Pause the video and try it"; drawn by render.py over
the question board), 4 the answer under the same numbers, each step written on as it is said.
Three problems: read a 10 mL cylinder (7.40 mL), count the digits of 0.04050 g and write 1500 mL with three, and the
density of a metal block (15.82 g, 20.0 to 25.9 mL, 2.7 g/mL). Every prop is drawn by glass.py."""
import math
import skia
import kit as K
import glass as GL
import mk
from kit import P, SP, sm, W, H, text, GREEN, CREAM, INK2, NAVY, CORAL
from base import Bt, cue, ua, board, ww, cues, tx, hw, panel, pulse, check

NP = 3
AMBER = (255, 190, 80)        # the thing being explained now, and the estimated digit
COBALT = (90, 130, 230)
UNIT = mk.UNIT
ZDIM = (104, 120, 176)        # zeros that do not count: dim blue grey
TX, TY = 1610, 792            # the countdown's place on every question board
NX = 180                      # the numbers' column, the same on the question and the answer


def hwid(s, size):
    return K.font('hand', size).measureText(s)


def rr(x0, y0, x1, y1, r):
    return skia.RRect.MakeRectXY(skia.Rect(x0, y0, x1, y1), r, r)


def lerp(a, b, u):
    return a + (b - a) * u


def keys(t, pts):
    """a smooth monotone path through (time, value) keys (cubic Hermite with Fritsch Carlson slopes)"""
    if t <= pts[0][0]: return pts[0][1]
    if t >= pts[-1][0]: return pts[-1][1]
    n = len(pts); d = [(pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]) for i in range(n - 1)]
    m = [0.0] * n
    for i in range(1, n - 1):
        m[i] = 0.0 if d[i - 1] * d[i] <= 0 else 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])
    for i in range(n - 1):
        if pts[i][0] <= t <= pts[i + 1][0]:
            h = pts[i + 1][0] - pts[i][0]; s = (t - pts[i][0]) / h
            return ((2 * s ** 3 - 3 * s ** 2 + 1) * pts[i][1] + (s ** 3 - 2 * s ** 2 + s) * h * m[i]
                    + (-2 * s ** 3 + 3 * s ** 2) * pts[i + 1][1] + (s ** 3 - s ** 2) * h * m[i + 1])


# ------------------------------------------------------------------ the four step frame
def head(c, t, t0, n, answer=False):
    a = ua(t, t0, 0.3)
    if a <= 0.01: return
    s = 'ANSWER' if answer else 'YOUR TURN'; w = K.width(s, 44, 'xb') + 80
    c.drawRRect(rr(90, 60, 90 + w, 136, 38), P(GREEN if answer else AMBER, 255 * a)); text(c, s, 90 + w / 2, 114, 44, NAVY, a, 'xb', 'center')
    text(c, f'practice {n} of {NP}', 90 + w + 30, 116, 50, INK2, a, 'semi')


def yt_card(c, t, t0, t1, n):
    """the full card, on screen while she says it is your turn"""
    a = ua(t, t0 - 0.1, 0.3) * (1 - ua(t, t1 - 0.3, 0.3))
    if a <= 0.01: return False
    u = ua(t, t0, 0.5)
    c.saveLayerAlpha(None, int(255 * a))
    c.drawCircle(960, 400, 120 * (0.85 + 0.15 * u), P(AMBER))
    c.drawRRect(rr(915, 345, 945, 455, 8), P(NAVY)); c.drawRRect(rr(975, 345, 1005, 455, 8), P(NAVY))
    text(c, 'Your turn', 960, 660, 130, CREAM, 1.0, 'xb', 'center')
    c.drawRect(skia.Rect(960 - 60 * u, 700, 960 + 60 * u, 708), P(AMBER))
    text(c, f'practice {n} of {NP}', 960, 790, 48, INK2, ua(t, t0 + 0.3, 0.4), 'semi', 'center')
    c.restore()
    return t < t1 - 0.3


def num(c, n, x, y, a, s=1.0):
    if a > 0.01: c.drawCircle(x, y - 20 * s, 42 * s, P(AMBER, 255 * a)); text(c, str(n), x, y, 52 * s, NAVY, a, 'xb', 'center')


def slot(c, y, n, a, lines=1, dy=86):
    """(retired after round 2: empty outlined places read as unfinished placeholders; nothing is drawn)"""
    return
    c.drawRRect(rr(NX - 62, y - 82, 1380, y + 42 + (lines - 1) * dy, 22), SP((120, 140, 210), 2.5, 100 * a))
    if n: c.drawCircle(NX, y - 20, 42, SP((120, 140, 210), 3, 150 * a))


def tasks(c, t, items, y0=720, dy=130, size=58, t_in=None):
    for i, (s, tt) in enumerate(items):
        if t_in is not None: slot(c, y0 + i * dy, i + 1, ua(t, t_in + 0.15 * i, 0.4) * (1 - ua(t, tt, 0.3)))
        num(c, i + 1, NX, y0 + i * dy, ua(t, tt, 0.35)); tx(c, s, NX + 80, y0 + i * dy, size, CREAM, t, tt, 'xb')


_PW = K.width('Pause the video and try it', 46, 'xb')


def countdown(c, left, total, a=1.0):
    """render.py draws this over the question board during the pause"""
    if a <= 0.01: return
    c.drawCircle(TX, TY, 165, P((14, 18, 44), 255 * a)); c.drawCircle(TX, TY, 140, SP((70, 76, 120), 22, 255 * a))
    c.drawArc(skia.Rect(TX - 140, TY - 140, TX + 140, TY + 140), -90, 360 * max(0.0, left) / total, False, SP(AMBER, 22, 255 * a))
    text(c, str(max(1, math.ceil(left))), TX, TY + 52, 150, CREAM, a, 'xb', 'center')
    text(c, 'Pause the video and try it', min(TX, W - 92 - _PW / 2), TY + 216, 46, AMBER, a, 'xb', 'center')


def card(c, x0, y0, x1, y1, a=1.0):
    if a > 0.01: c.drawRRect(rr(x0, y0, x1, y1, 20), P((30, 38, 84), 255 * a))


# ------------------------------------------------------------------ handwriting with one colour per character
def digits(c, s, x, y, size, cols, t, t0, d=0.8, a=1.0):
    """handwrite s from x, each character in its own colour (cols: one colour, or a list), uncovered left to right
    from t0 over d seconds. Returns [(x0, x1)] of every character (also before it is drawn)."""
    f = K.font('hand', size); pos = []; cx = x
    for ch in s:
        w = f.measureText(ch); pos.append((cx, cx + w)); cx += w
    u = ua(t, t0, d)
    if u > 0.001 and a > 0.01:
        if not isinstance(cols, list): cols = [cols] * len(s)
        c.save(); c.clipRect(skia.Rect(x - 6, y - size * 1.3, x + (cx - x) * u + 6, y + size * 0.55))
        for ch, (xa, _), col in zip(s, pos, cols):
            if ch != ' ': c.drawString(ch, xa, y, f, P(col, 255 * a))
        c.restore()
    return pos


def strike(c, x0, x1, y, t, t0, col=CORAL, w=9, d=0.4):
    u = ua(t, t0, d)
    if u > 0.01: c.drawLine(x0, y + 8, x0 + (x1 - x0) * u, y + 8 - 22 * u, SP(col, w))


def tick(c, x, y, t, t0, s=0.55, col=GREEN):
    """a small check that pops in under a digit that counts"""
    u = ua(t, t0, 0.25)
    if u > 0.01: check(c, x, y, s * (0.7 + 0.3 * u + 0.25 * pulse(t, t0, 0.4)), u, col)


def zoomlines(c, G, x, lo, hi, rect, a):
    """shows which part of the whole cylinder the close view is: a band on the tube and two thin guide lines"""
    if a <= 0.01: return
    ya, yb = G(hi), G(lo); xl, xr = G.xl - 9, G.xr + 9
    c.drawRRect(rr(xl, ya, xr, yb, 6), SP((150, 176, 236), 3.5, 230 * a))
    c.drawLine(xr, ya, rect[0], rect[1] + 20, SP((150, 176, 236), 2.5, 150 * a))
    c.drawLine(xr, yb, rect[0], rect[3] - 20, SP((150, 176, 236), 2.5, 150 * a))


# ------------------------------------------------------------------ practice 1: read the 10 mL cylinder
def p1q(c, t):
    k = 'p1q'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    if yt_card(c, t, t0, c1, 1): return
    head(c, t, c1 - 0.2, 1)
    pa = ua(t, c1 - 0.2, 0.4)
    panel(c, 90, 190, 1830, 600, pa)
    tmk, tten = ww(k, 'Its') - 0.1, ww(k, 'tenth') - 0.1
    tbot, tex = ww(k, 'bottom') - 0.2, ww(k, 'exactly') - 0.1
    tx(c, '10 mL graduated cylinder', 150, 320, 62, CREAM, t, ww(k, 'small') - 0.1, 'semi')
    tx(c, 'marks 0.1 mL apart', 150, 412, 62, CREAM, t, tmk, 'semi')
    tx(c, 'meniscus exactly on 7.4', 150, 504, 62, CREAM, t, tbot, 'semi')
    # the whole small cylinder, then the close view of the part with the water line
    rect = (1230, 212, 1800, 578); lo, hi = 6.95, 7.85
    G = GL.cylinder(c, 1060, 584, 0.66, '10', level=7.4, a=ua(t, c1 - 0.1, 0.4))
    ca = ua(t, tmk - 0.2, 0.5)
    zoomlines(c, G, 1060, lo, hi, rect, ca)
    if ca > 0.01:
        bu = ua(t, tten, 0.5) * (1 - ua(t, tbot - 0.3, 0.4))
        GL.closeup(c, rect, '10', lo, hi, 7.4, small_numbers=True, a=ca, label_vals=[7.4],
                   lit={7.4: ua(t, tex, 0.5) * (0.8 + 0.2 * math.sin(t * 3)), 7.1: bu, 7.2: ua(t, tten + 0.25, 0.5) * (1 - ua(t, tbot - 0.3, 0.4))},
                   bracket=(7.1, 7.2) if bu > 0.01 else None, bracket_u=bu)
    tasks(c, t, (('What volume do you record?', c2), ('How many significant figures?', ww(k, 'and', 0, c2) - 0.1)), t_in=c1)


def p1a(c, t):
    k = 'p1a'; t0, c1, c2 = cues(k, 2)
    board(c, t); head(c, t, t0, 1, True)
    y1, y2, y3 = 370, 610, 880
    tmk = ww(k, 'marks') - 0.2
    tj = ww(k, 'judge') - 0.2
    th = ww(k, 'here') - 0.1
    tz = ww(k, 'zero', 0, th) - 0.1
    # the picture: the same reading, larger. The marks 7.4 and 7.5 light, the space between them is cut in ten, the line the water sits on lights
    rect = (1140, 190, 1800, 960)
    sa = ua(t, tj, 0.6)
    lit = {7.4: ua(t, tmk, 0.4), 7.5: ua(t, tmk + 0.3, 0.4) * (1 - ua(t, th, 0.5))}
    ga = ua(t, t0 - 0.1, 0.35)
    G = GL.closeup(c, rect, '10', 7.2, 7.62, 7.4, small_numbers=True, lit=lit, label_vals=[7.3, 7.4],
                   bracket=(7.4, 7.5), bracket_u=ua(t, tmk + 0.2, 0.6) * (1 - ua(t, th, 0.4)), a=ga,
                   subdiv=(7.4, 7.5, None, sa) if sa > 0.01 else None)       # the space between the marks cut in ten: a magnified ruler outside the glass
    # 1 the volume
    num(c, 1, NX, y1, ua(t, t0 + 0.1, 0.3))
    x = NX + 90; sz = 170
    tzero = ww(k, 'zero') - 0.1
    p = digits(c, '7.4', x, y1 + 30, sz, CREAM, t, ww(k, 'seven') - 0.1, 0.9)
    zx = p[-1][1]; zw = hwid('0', sz)
    g = pulse(t, tz, 0.9)
    if g > 0.01: K.glow(c, zx + zw / 2, y1 - 30, 110, AMBER, 0.8 * g)
    digits(c, '0', zx, y1 + 30, sz, AMBER, t, tzero, 0.35)
    hw(c, 'mL', zx + zw + 34, y1 + 30, 120, UNIT, t, ww(k, 'milliliters') - 0.1, 0.5)
    # 2 how many
    num(c, 2, NX, y2, ua(t, c1 - 0.1, 0.3))
    tth = ww(k, 'three') - 0.1
    for i, xx in enumerate(((p[0][0] + p[0][1]) / 2, (p[2][0] + p[2][1]) / 2, zx + zw / 2)):
        tick(c, xx, y1 + 92, t, tth + i * 0.22)
    hw(c, '3', NX + 90, y2 + 22, 130, AMBER, t, tth, 0.3)
    hw(c, 'significant figures', NX + 90 + hwid('3 ', 130), y2 + 14, 80, CREAM, t, ww(k, 'significant') - 0.1, 0.8)
    # the common mistake: 7.4 and stop
    tw = ww(k, 'seven', 0, c2) - 0.1; ts = ww(k, 'stop') - 0.1
    tx(c, 'the common mistake', NX - 42, y3 - 132, 46, INK2, t, ww(k, 'common') - 0.1, 'semi')
    q = digits(c, '7.4 mL', NX - 42, y3, 120, [CREAM] * 4 + [UNIT] * 2, t, tw, 0.8)
    strike(c, q[0][0] - 14, q[-1][1] + 14, y3 - 44, t, ts)
    # the zero is a real, judged digit: an arrow from it to the line the water sits on
    K.arrow(c, (zx + zw + 34 + hwid('mL', 120) + 36, y1 + 6), (rect[0] - 16, G(7.4)), AMBER, 8, ua(t, tz, 0.7), bend=-0.12)


# ------------------------------------------------------------------ practice 2: count the digits, show three
def p2q(c, t):
    k = 'p2q'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    if yt_card(c, t, t0, c1, 2): return
    head(c, t, c1 - 0.2, 2)
    pa = ua(t, c1 - 0.2, 0.4); pb = ua(t, c2 - 0.2, 0.4)
    panel(c, 90, 190, 1830, 600, pa)
    card(c, 116, 214, 1010, 576, pa); card(c, 1034, 214, 1804, 576, pb)
    num(c, 1, 176, 286, pa, 0.72); num(c, 2, 1094, 286, pb, 0.72)
    # the number is written on while it is read out, one digit after the other
    s1 = '0.04050'; sz = 190; x1 = 563 - (hwid(s1, sz) + 30 + hwid('g', 130)) / 2
    p = digits(c, s1, x1, 470, sz, CREAM, t, c1 + 0.05, 1.1)
    hw(c, 'g', p[-1][1] + 30, 470, 130, UNIT, t, c1 + 1.1, 0.3)
    tn = ww(k, 'zero') - 0.05; tg = ww(k, 'grams')                    # a small mark runs under the digits while they are read out
    if tn < t < tg + 0.5:
        wd = [w_[1] for w_ in Bt[k]['words'] if tn <= w_[1] < tg - 0.05][:7]          # zero point zero four zero five zero: one word per character
        i = max(0, sum(1 for x_ in wd if x_ - 0.05 <= t) - 1) if len(wd) == 7 else min(6, int((t - tn) / (tg - tn) * 7))
        c.drawRRect(rr(p[i][0] + 6, 496, p[i][1] - 6, 506, 5), P(AMBER, 255 * (1 - ua(t, tg + 0.1, 0.4))))
    tf = ww(k, 'fifteen') - 0.1
    s2 = '1500'; x2 = 1419 - (hwid(s2, sz) + 30 + hwid('mL', 130)) / 2
    q = digits(c, s2, x2, 470, sz, CREAM, t, tf, 0.8)
    hw(c, 'mL', q[-1][1] + 30, 470, 130, UNIT, t, ww(k, 'milliliters') - 0.1, 0.4)
    tasks(c, t, (('How many significant figures?', ww(k, 'How') - 0.1), ('Write it to show 3 significant figures.', ww(k, 'so') - 0.2)), t_in=c1)


def p2a(c, t):
    k = 'p2a'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, t, t0, 2, True)
    b1, b2, b3 = 395, 705, 952                       # the three baselines: the whole frame is used
    # 1 the number again; the front zeros dim, every digit that counts gets a tick
    num(c, 1, NX, b1 - 40, ua(t, t0 - 0.1, 0.3))
    slot(c, b2 - 50, 2, ua(t, t0 + 0.2, 0.4) * (1 - ua(t, c2 - 0.1, 0.3)), lines=4)       # the second answer's place (down to the plain 1500 row)
    s1 = '0.04050'; sz = 220; x = NX + 90
    tfz = ww(k, 'two') - 0.1
    dz = ua(t, tfz, 0.5)
    zc = tuple(lerp(CREAM[i], ZDIM[i], dz) for i in range(3))
    tend = ww(k, 'end') - 0.2
    ec = tuple(lerp(CREAM[i], AMBER[i], ua(t, tend, 0.4)) for i in range(3))
    tdp = ww(k, 'decimal') - 0.1
    g = pulse(t, tdp, 1.2)
    p = digits(c, s1, x, b1, sz, [zc, CREAM, zc, CREAM, CREAM, CREAM, ec], t, t0 - 0.2, 0.5)
    hw(c, 'g', p[-1][1] + 30, b1, 150, UNIT, t, t0 - 0.1, 0.4)
    if g > 0.01:                                                      # the decimal point is why the last zero counts
        px = (p[1][0] + p[1][1]) / 2
        K.glow(c, px, b1 - 22, 70, AMBER, g); c.drawCircle(px, b1 - 20, 40, SP(AMBER, 7, 255 * g))
    mid = lambda i: (p[i][0] + p[i][1]) / 2
    t4 = ww(k, 'four') - 0.1
    tick(c, mid(3), b1 + 78, t, t4 + 0.15, 0.7); tick(c, mid(5), b1 + 78, t, t4 + 0.4, 0.7)
    tick(c, mid(4), b1 + 78, t, ww(k, 'counts') - 0.15, 0.7); tick(c, mid(6), b1 + 78, t, tend + 0.1, 0.7)
    tx(c, "don't count", p[2][1] - 6, b1 + 96, 46, (160, 174, 222), t, ww(k, "don't") - 0.1, 'semi', 'right')
    xa = p[-1][1] + 30 + hwid('g', 150) + 100
    hw(c, '4', xa, b1, 220, AMBER, t, t4, 0.3)
    xw = xa + hwid('4', 220) + 40; tsg = ww(k, 'significant') - 0.1
    hw(c, 'significant', xw, b1 - 86, 88, CREAM, t, tsg, 0.5)
    hw(c, 'figures', xw, b1 + 8, 88, CREAM, t, tsg + 0.5, 0.4)
    # 2 scientific notation, written as it is read
    num(c, 2, NX, b2 - 50, ua(t, c2 - 0.1, 0.3))
    t1_, t10 = ww(k, 'one', 0, c2 + 1.0) - 0.1, ww(k, 'times') - 0.1
    tml = ww(k, 'milliliters') - 0.1
    sz2 = 240
    w1 = hwid('1.50', sz2); r = digits(c, '1.50', x, b2, sz2, [CREAM, CREAM, CREAM, AMBER], t, t1_, t10 - t1_ - 0.1)
    mk.mdraw(c, ' × 10^3', x + w1, b2, sz2, CREAM, ua(t, t10, tml - t10 - 0.1))
    xm = x + w1 + mk.mw(' × 10^3', sz2) + 40
    hw(c, 'mL', xm, b2, 170, UNIT, t, tml, 0.5)
    # the plain 1500 only shows two, and leaves the reader guessing; in scientific notation nothing is left to guess
    tp = ww(k, 'plain') - 0.1; ttw = ww(k, 'two', 0, c3) - 0.1; tgs = ww(k, 'guessing') - 0.1
    tsn = ww(k, 'scientific') - 0.1; tno = ww(k, 'nothing') - 0.1
    fade = 1 - 0.12 * ua(t, tsn, 0.5)                                 # stays readable (the trap line is the point)
    x3 = 760
    q = digits(c, '1500', x3, b3, 140, [CREAM, CREAM, ZDIM, ZDIM], t, tp, 0.8, fade)
    hw(c, 'mL', q[-1][1] + 24, b3, 104, UNIT, t, tp + 0.6, 0.4, a=fade)
    for i in (0, 1):                                                  # the standard tick, as under every other number
        if fade > 0.99 or t < tsn: tick(c, (q[i][0] + q[i][1]) / 2, b3 + 44, t, ttw + i * 0.22, 0.55)
        else: check(c, (q[i][0] + q[i][1]) / 2, b3 + 44, 0.55, fade)
    qa = ua(t, tgs, 0.35) * fade
    for i in (2, 3):
        text(c, '?', (q[i][0] + q[i][1]) / 2, b3 - 112, 60, AMBER, qa * (1 if i == 2 else ua(t, tgs + 0.2, 0.35)), 'xb', 'center')
    xo = q[-1][1] + 24 + hwid('mL', 104) + 80
    hw(c, 'only shows ', xo, b3 - 4, 92, CREAM, t, ww(k, 'only') - 0.1, 0.6, a=fade)
    hw(c, '2', xo + hwid('only shows ', 92), b3, 140, AMBER, t, ttw, 0.3, a=fade)
    gs = pulse(t, tsn, 1.6)
    if gs > 0.01: K.glow(c, x + w1 / 2, b2 - 80, 230, AMBER, 0.5 * gs)
    for i, j in enumerate((0, 2, 3)):
        tick(c, (r[j][0] + r[j][1]) / 2, b2 + 78, t, tno + i * 0.22, 0.7)


# ------------------------------------------------------------------ practice 3: the density of a metal block
CY = dict(x=770, base=592, s=0.57)                # the whole cylinder in the question's second card (the block is only ever drawn at this scale)
VA = ((850, 232, 1300, 500), 18.8, 21.4)          # the close view of the start: the water at 20.0
VB = ((1330, 232, 1780, 500), 24.75, 26.45)       # the close view of the end: the water at 25.9, between the marks 25 and 26
LO3, HI3 = 18.8, 28.2                             # the answer's taller view of both levels


def mark_number(c, G, v, a=1.0):
    """print a number beside a mark that glass leaves bare (the long mark at 25), in the same hand as the printed scale"""
    wi = G.xr - G.xl; f = max(40, min(96, wi * 0.15)) * 0.86
    text(c, '%d' % v, G.xl + wi * 0.505, G(v) + f * 0.36, f, GL.MARK, 0.82 * a, 'bold')


def view_numbers(c, G, lo, hi, level, a=1.0):
    """our own printed numbers for a 100 mL close view (every mL): a number whose mark the water line sits on or just
    under is printed above its mark, clear of the meniscus, never across it"""
    wi = G.xr - G.xl; fs = max(40, min(96, wi * 0.15))
    for v in range(int(math.ceil(lo)), int(math.floor(hi)) + 1):
        major = v % 10 == 0; ln = 0.52 if major else (0.40 if v % 5 == 0 else 0.28); f = fs if major else fs * 0.86
        y = G(v)
        if -0.12 < v - level <= 0.05: y = G(level) + f * 0.44            # the water sits on this mark: the number goes just under the surface line, beside its mark (as glass.closeup does)
        elif 0.05 < v - level < 0.45: y = G(v) - (f * 1.0 if major else f * 0.95)   # the mark is just above the water: the number is lifted clear of the curve
        text(c, '%d' % v, G.xl + wi * (0.06 + ln + 0.045), y + f * 0.36, f, GL.MARK, a * (1.0 if major else 0.82), 'bold')


def p3q(c, t):
    k = 'p3q'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    if yt_card(c, t, t0, c1, 3): return
    head(c, t, c1 - 0.2, 3)
    pa = ua(t, c1 - 0.2, 0.4)
    tlow = ww(k, 'You') - 0.2
    panel(c, 90, 190, 1830, 624, pa)
    card(c, 116, 214, 660, 600, pa); card(c, 684, 214, 1804, 600, pa)
    # the weighing: the block on the balance, 15.82 g
    tm = ww(k, 'fifteen') - 0.1
    if pa > 0.01:
        b = GL.balance(c, 388, 566, 1.2, reading='15.82', pan_obj='metal', a=pa)
        g = pulse(t, tm, 1.4)
        if g > 0.01:
            d = b['display']; c.drawRRect(rr(d[0] - 8, d[1] - 8, d[2] + 8, d[3] + 8, 14), SP(AMBER, 6, 255 * g))
    # the cylinder stands ready; the block comes down on a thread, waits above the water, then goes under
    tst, tri = ww(k, 'starts') - 0.3, ww(k, 'rises') - 0.1
    vtop = 78.0                                                             # above the card: not in the picture yet
    vb = keys(t, [(tlow + 0.2, vtop), (tlow + 2.0, 31.0), (tri, 31.0), (tri + 0.55, 21.6), (tri + 1.65, 11.5), (tri + 3.2, -5.1)])
    f = min(1.0, max(0.0, (20.0 - vb) / 8.5))                                 # how much of the block is under water
    level = 20.0 + 5.9 * f
    if pa > 0.01:
        c.save(); c.clipRRect(rr(684, 214, 1804, 600, 20), True)
        G = GL.cylinder(c, CY['x'], CY['base'], CY['s'], '100', level=level, a=pa)
        s = CY['s']; yb = G(vb)
        if pa > 0.9 and t > tlow:
            c.drawLine(G.cx, 200, G.cx, yb - 62 * s, SP((238, 232, 214), 2.5, 235))
            GL.metal_slug(c, G.cx, yb, s, shadow=False)
            if f > 0:
                c.drawRect(skia.Rect(G.xl, G(level), G.xr, G.bottom), P(GL.WATER, 96))
            if yb > G.top: GL._marks(c, '100', G, G.xl, G.xr - G.xl, 10, 100, 14.5 * s, max(1.0, 1.5 * s))      # the printed scale is in front of the block
        # two close views, each a little window on the same cylinder: the start and the end
        ta, tb = ww(k, 'twenty') - 0.1, ww(k, 'twenty', 1) + 0.15
        for (rect, lo, hi), lv, tin, tt, val in ((VA, 20.0, tst, ta, '20.0'), (VB, level, tri - 0.2, tb, '25.9')):
            ca = ua(t, tin, 0.5)
            if ca <= 0.01: continue
            if rect is VA[0]: zoomlines(c, G, CY['x'], VA[1], VB[2], rect, ca)
            G2 = GL.closeup(c, rect, '100', lo, hi, lv, small_numbers=True, a=ca)
            if rect is VB[0] and f > 0.02 and ca > 0.01:               # the block's thread runs down through this window (the block itself is below it, on the bottom)
                c.save(); c.clipRect(skia.Rect(G2.xl, rect[1] + 3, G2.xr, rect[3] - 3))
                xt = G2.xl + (G2.xr - G2.xl) * 0.8; c.drawLine(xt, rect[1], xt, rect[3], SP((238, 232, 214), 4.0, 225 * ca * min(1.0, f * 3)))
                c.restore()
            wv = hwid(val, 80); xx = (rect[0] + rect[2]) / 2 - (wv + 16 + hwid('mL', 64)) / 2
            digits(c, val, xx, 578, 80, [CREAM] * 3 + [AMBER], t, tt, 0.7)
            hw(c, 'mL', xx + wv + 16, 578, 64, UNIT, t, tt + 0.6, 0.3)
        c.restore()
    a1 = ua(t, c2, 0.35)
    slot(c, 730, 1, ua(t, c1, 0.4) * (1 - a1), lines=2)
    num(c, 1, NX, 730, a1)
    tx(c, 'What is the density of the metal,', NX + 80, 730, 58, CREAM, t, c2, 'xb')
    tx(c, 'with the correct significant figures?', NX + 80, 816, 58, CREAM, t, ww(k, 'with') - 0.1, 'xb')


def p3a(c, t):
    k = 'p3a'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, t, t0, 3, True)
    yA, yB, yC, yD = 290, 590, 775, 950
    x = NX + 90; sz = 104
    tten = ww(k, 'tenths') - 0.2
    am = ua(t, tten, 0.4)
    ac = tuple(lerp(CREAM[i], AMBER[i], am) for i in range(3))           # the tenths digits turn amber: that is where the difference stops
    # the picture: the cylinder's close view, both levels in it, the rise bracketed (no block in the view: it lies below it)
    tmn = ww(k, 'minus') - 0.1
    rect = (1300, 176, 1800, 640); ga = ua(t, t0 - 0.1, 0.35)
    G = GL.closeup(c, rect, '100', LO3, HI3, 25.9, a=ga, bracket=(20.0, 25.9), bracket_u=ua(t, tmn, 0.8),
                   lit={20: 0.9 * ua(t, ww(k, 'twenty', 1) - 0.1, 0.4)}, label_vals=[25, 26])
    # 1 the volume: a subtraction
    num(c, 1, NX, yA, ua(t, t0 + 0.1, 0.3))
    ta, tb, te = ww(k, 'twenty') - 0.1, tmn, ww(k, 'five', 1) - 0.25
    cx = x
    p = digits(c, '25.9', cx, yA + 20, sz, [CREAM, CREAM, CREAM, ac], t, ta, 0.9); cx = p[-1][1]
    q = digits(c, ' − 20.0', cx, yA + 20, sz, [CREAM] * 6 + [ac], t, tb, 1.2); cx = q[-1][1]
    r = digits(c, ' = 5.9', cx, yA + 20, sz, [CREAM] * 5 + [ac], t, te, 0.8); cx = r[-1][1]
    hw(c, 'mL', cx + 22, yA + 20, 80, UNIT, t, ww(k, 'milliliters') - 0.1, 0.4)
    for pp in (p, q, r):                                                  # a short mark under each tenths digit
        u = ua(t, tten + 0.1, 0.4)
        if u > 0.01: c.drawLine(pp[-1][0] + 2, yA + 46, pp[-1][0] + 2 + (pp[-1][1] - pp[-1][0] - 4) * u, yA + 46, SP(AMBER, 7))
    # the two digits of 5.9 are ticked, and the count is written clear of the ticks
    t2 = ww(k, 'two', 0, c1) - 0.1
    ys = yA + 196
    xs = x
    g3 = pulse(t, ww(k, 'subtraction') + 0.2, 2.0)
    if g3 > 0.01: c.drawRRect(rr(xs - 22, ys - 86, xs + hwid('2 ', 100) + hwid('significant figures', 72) + 22, ys + 30, 18), P(AMBER, 50 * g3))
    hw(c, '2', xs, ys, 100, AMBER, t, t2, 0.3)
    hw(c, 'significant figures', xs + hwid('2 ', 100), ys - 6, 72, CREAM, t, ww(k, 'significant') - 0.1, 0.7)
    tick(c, (r[3][0] + r[3][1]) / 2, yA + 84, t, t2 + 0.1, 0.55); tick(c, (r[5][0] + r[5][1]) / 2, yA + 84, t, t2 + 0.3, 0.55)
    # the division, and what the calculator shows (the division is handwritten, so the display has no typed line)
    td, tby = ww(k, 'fifteen') - 0.1, ww(k, 'by') - 0.1
    d1 = digits(c, '15.82', x, yB + 20, sz, [CREAM] * 4 + [AMBER], t, td, 1.0)
    d2 = digits(c, ' ÷ 5.9', d1[-1][1], yB + 20, sz, [CREAM] * 5 + [AMBER], t, tby, 0.8)
    tcal = ww(k, 'calculator') - 0.3
    ca = ua(t, tcal, 0.4)
    crect = (1020, 676, 1800, 856)
    K.arrow(c, (d2[-1][1] + 40, yB - 10), (crect[0] - 16, crect[1] + 70), INK2, 7, ua(t, tcal, 0.6), bend=-0.25)
    if ca > 0.01:
        tr = ww(k, 'two', 0, c2 + 4.5) - 0.1; tro = ww(k, 'one', 0, tr) + 0.25
        n = 0 if t < tr else (5 if t < tro + 0.15 else 11)
        if t >= tr and t < tro + 0.15: n = min(5, 1 + int((t - tr) / max(0.01, (tro - tr)) * 4.999))
        GL.calculator(c, rect=crect, top_line='', big_line='2.681355932'[:n] + '.'.join(' ' * len(q_) for q_ in '2.681355932'[n:].split('.')), n=n, a=ca,   # digits not shown yet are blank places, not stray segments
                      lit=(0, 5, ua(t, tro, 0.4) * (1 - ua(t, ww(k, 'report') - 0.2, 0.5))))
    # the answer
    trp = ww(k, 'two', 0, ww(k, 'report')) - 0.1
    tgr = ww(k, 'grams') - 0.1
    s0 = '= '
    e = digits(c, s0 + '2.7', x, yC + 40, 170, [CREAM] * 4 + [AMBER], t, trp, 0.7)
    hw(c, 'g/mL', e[-1][1] + 30, yC + 40, 120, UNIT, t, tgr, 0.7)
    mk.underline(c, e[2][0] - 4, e[-1][1] + 30 + hwid('g/mL', 120), yC + 76, ua(t, tgr + 0.7, 0.5))
    # the tempting mistake: four digits, because the mass had four
    tmi = ww(k, 'tempting') - 0.1; tk4 = ww(k, 'four', 0, c3) - 0.1; tcut = ww(k, 'cut') - 0.1
    tx(c, 'the tempting mistake', x, yD, 46, INK2, t, tmi, 'semi')
    xw = x + K.width('the tempting mistake', 46, 'semi') + 40
    w = digits(c, '2.681 g/mL', xw, yD + 6, 92, [CREAM] * 5 + [UNIT] * 5, t, tk4, 0.7)
    strike(c, w[0][0] - 12, w[-1][1] + 12, yD - 28, t, tcut)
    for (x0_, y0_, x1_, y1_), ton in (((NX - 62, yB - 120, 990, yB + 60), td), (crect, tcal), ((NX - 62, yC - 110, 990, yC + 90), trp)):
        ea = ua(t, t0 + 0.3, 0.5) * (1 - ua(t, ton - 0.2, 0.3))             # the places the next steps will fill wait as empty outlines
        pass                                                                # (empty outlines retired after round 2)
    for i in range(4):                                                    # "because the mass had four": a tick under each digit of 15.82
        j = (0, 1, 3, 4)[i]
        tick(c, (d1[j][0] + d1[j][1]) / 2, yB + 60, t, ww(k, 'mass') - 0.1 + i * 0.12, 0.4)


SCENES = dict(p1q=p1q, p1a=p1a, p2q=p2q, p2a=p2a, p3q=p3q, p3a=p3a)
