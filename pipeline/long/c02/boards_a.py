"""Teaching boards, part A of yt-apchem-02-sig-figs: promise, why, the reading chapter (a1 to a4) and the counting
chapter (b1 to b4). The one navy board, never zooms; every piece of glassware is drawn by glass.py; everything
appears on its word.

Reusable (import boards_a as A):
  A.digits(c, s, x, y, size, cols, t, times)   a big number, one colour and one start time per character; returns
      the (x0, x1) of every character so ticks, brackets and strikes can sit on single digits.
  A.tick(c, x, y, t, t0)                       the small green count tick that pops on a word.
  A.count(c, n, x, y, t, t0, word)             the counter: a big amber numeral and "significant figures".
  A.CERT, A.EST, A.GREY, A.ZDIM                the digit colours of the brief.
"""
import math
import skia
import kit as K
import glass as GL
import mk
from kit import P, SP, sm, W, H, text, AMBER, CORAL, GREEN, CREAM, INK2, NAVY
from base import cue, ua, board, title, cues, tx, hw, ww, pulse, panel, check, tag
from fin import rr, mixc

COBALT = (90, 130, 230)
UNIT = mk.UNIT
CERT, EST = CREAM, (255, 190, 80)          # certain digits cream, the estimated digit amber
GREY = (128, 134, 156)                     # digits never measured (struck)
ZDIM = (104, 120, 176)                     # zeros that do not count: dim blue grey
PAPER, PINK = (244, 240, 230), (44, 48, 72)


def lerp(a, b, u):
    return a + (b - a) * u


def head(c, s, t, t0, t1=None):
    """the board title (top centre, cream 54 xb); t1: it gives way to the next title"""
    a = sm((t - t0) / 0.4) * (1 - sm((t - t1) / 0.35) if t1 is not None else 1)
    text(c, s, W / 2, 150, 54, CREAM, a, 'xb', 'center')


def dwidth(s, size, kind='xb'):
    f = K.font(kind, size)
    return sum(f.measureText(ch) for ch in s)


def digits(c, s, x, y, size, cols=CREAM, t=0.0, times=None, a=1.0, kind='xb', align='left', d=0.3):
    """a big number: cols = one colour or a list (one per character); times = None (all there), one time or a list
    (one per character: each lands on its own word). Returns [(x0, x1)] per character."""
    f = K.font(kind, size); ws = [f.measureText(ch) for ch in s]; tot = sum(ws)
    if align == 'center': x -= tot / 2
    elif align == 'right': x -= tot
    out = []; cx = x
    for i, ch in enumerate(s):
        u = 1.0 if times is None else ua(t, times[i] if isinstance(times, (list, tuple)) else times, d)
        col = cols[i] if isinstance(cols, list) else cols
        if u * a > 0.01:
            c.drawString(ch, cx, y + 14 * (1 - u), f, P(col, 255 * u * a))
        out.append((cx, cx + ws[i])); cx += ws[i]
    return out


def mid(xs, i, j=None):
    j = i if j is None else j
    return (xs[i][0] + xs[j][1]) / 2


def tick(c, x, y, t, t0, s=0.6, col=GREEN, a=1.0):
    """a small count tick that pops on its word"""
    u = ua(t, t0, 0.22) * a
    if u > 0.01:
        check(c, x, y, s * (1 + 0.35 * pulse(t, t0, 0.4)), u, col)


def count(c, n, x, y, t, t0, word='significant figures', size=46, a=1.0, align='left', col=EST):
    """the counter: a big numeral and the words beside it"""
    u = ua(t, t0, 0.35) * a
    if u <= 0.01: return
    w1 = K.width(n, size * 2.1, 'xb'); w2 = K.width(word, size, 'semi'); tot = w1 + 18 + w2
    if align == 'center': x -= tot / 2
    elif align == 'right': x -= tot
    k = 1 + 0.12 * pulse(t, t0, 0.45)
    c.save(); c.translate(x + w1 / 2, y); c.scale(k, k)
    text(c, n, 0, 0, size * 2.1, col, u, 'xb', 'center')
    c.restore()
    text(c, word, x + w1 + 18, y - size * 0.08, size, CREAM, u, 'semi')


def strike(c, x0, x1, y, t, t0, col=CORAL, w=9, a=1.0, d=0.35):
    u = ua(t, t0, d)
    if u > 0.01 and a > 0.01:
        c.drawLine(x0, y + 8, lerp(x0, x1, u), lerp(y + 8, y - 8, u), SP(col, w, 240 * a))


def under(c, x0, x1, y, t, t0, col=CREAM, a=1.0, h=18):
    """a square bracket under some digits, opening from its middle on a word"""
    u = ua(t, t0, 0.4)
    if u <= 0.01 or a <= 0.01: return
    m = (x0 + x1) / 2; xa = lerp(m, x0 + 6, u); xb = lerp(m, x1 - 6, u)
    p = skia.Path(); p.moveTo(xa, y - h); p.lineTo(xa, y); p.lineTo(xb, y); p.lineTo(xb, y - h)
    c.drawPath(p, SP(col, 6, 235 * a))


def qmark(c, x, y, size, t, t0, col=EST, a=1.0):
    u = ua(t, t0, 0.3) * a
    if u > 0.01:
        k = 1 + 0.25 * pulse(t, t0, 0.5)
        c.save(); c.translate(x, y); c.scale(k, k)
        text(c, '?', 0, 0, size, col, u, 'xb', 'center')
        c.restore()


def ring(c, cx, cy, rx, ry, t, t0, col=EST, a=1.0, d=0.5):
    """a hand drawn ring around something, drawn on from its word"""
    u = ua(t, t0, d)
    if u > 0.01 and a > 0.01:
        c.drawArc(skia.Rect(cx - rx, cy - ry, cx + rx, cy + ry), -110, 372 * u, False, SP(col, 6, 235 * a))


def leader(c, p0, p1, u, a=1.0):
    """a thin line from a label to an amber dot on the thing it names"""
    if u <= 0.01 or a <= 0.01: return
    c.drawLine(p0[0], p0[1], lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), SP(INK2, 3.5, 220 * a))
    if u > 0.9:
        c.drawCircle(p1[0], p1[1], 11, P(NAVY, 255 * a)); c.drawCircle(p1[0], p1[1], 7, P(AMBER, 255 * a))


def dash(c, p0, p1, u, col, w=5, a=1.0):
    if u <= 0.01 or a <= 0.01: return
    pl = SP(col, w, 255 * a); pl.setPathEffect(skia.DashPathEffect.Make([20, 14], 0)); pl.setStrokeCap(skia.Paint.kButt_Cap)
    c.drawLine(p0[0], p0[1], lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), pl)


def ringbox(c, x0, y0, x1, y1, t, t0, col=EST, a=1.0, d=0.5, r=20, w=5):
    """a rounded box drawn on round some digits from its word (it encloses only them, it never cuts a neighbour)"""
    u = ua(t, t0, d)
    if u <= 0.01 or a <= 0.01: return
    p = skia.Path(); p.addRRect(rr(x0, y0, x1, y1, r))
    m = skia.PathMeasure(p, False); seg = skia.Path(); m.getSegment(0, m.getLength() * u, seg, True)
    c.drawPath(seg, SP(col, w, 235 * a))


def tenths(c, G, va, vb, k=None, a=1.0):
    """ten faint parts between two marks, drawn as short lines in the mark column so they never cross a printed
    number; the k-th one lit in amber"""
    if a <= 0.01: return
    wi = G.xr - G.xl; lw = max(3.0, min(9.0, wi * 0.016))
    for i in range(1, 10):
        y = G(va + (vb - va) * i / 10)
        c.drawRRect(rr(G.xl + wi * 0.07, y - lw * 0.32, G.xl + wi * 0.26, y + lw * 0.32, lw * 0.3), P((240, 244, 255), 190 * a))
    if k:
        y = G(va + (vb - va) * k / 10)
        c.drawRRect(rr(G.xl + wi * 0.05, y - lw * 1.5, G.xl + wi * 0.36, y + lw * 1.5, lw), P(AMBER, 130 * a, MaskFilter=K.blur(lw * 1.6)))
        c.drawRRect(rr(G.xl + wi * 0.07, y - lw * 0.7, G.xl + wi * 0.34, y + lw * 0.7, lw * 0.7), P(AMBER, 255 * a))


def layer(c, a):
    """draw the next things through one fade (always pair with c.restore())"""
    c.saveLayerAlpha(None, int(255 * max(0.0, min(1.0, a))))


# ---------------------------------------------------------------- promise

def promise(c, t):
    k = 'promise'; t0, c1, c2, c3, c4 = cues(k, 4)
    board(c, t)
    title(c, 'By the end', t, t0)
    X = [110, 545, 980, 1415]; PW = 395; Y0, Y1 = 240, 830
    starts = [c1, c2, c3, c4]
    pre = []          # each panel's picture waits dimmed from the first second and lights on its cue
    for i, x0 in enumerate(X):
        a = ua(t, t0 + 0.15 + 0.15 * i, 0.4)
        lit = ua(t, starts[i], 0.4)
        panel(c, x0, Y0, x0 + PW, Y1, a * lerp(0.45, 1.0, lit), edge=mixc((90, 104, 170), COBALT, lit))
        pre.append(max(0.3 * ua(t, t0 + 0.3 + 0.15 * i, 0.4), lit))
    # 1 read the glassware to the right digit
    a = pre[0]
    if a > 0.01:
        x0 = X[0]
        G = GL.closeup(c, (x0 + 24, Y0 + 24, x0 + PW - 24, Y1 - 24), '100', 49.6, 52.9, 51.3, frame=False, a=a)
        u = ua(t, ww(k, 'right'), 0.5)
        if u > 0.01:
            yl = G(51.3)
            dash(c, (x0 + PW - 40, yl), (G.cx, yl), u, AMBER, 5)
            if u > 0.9: c.drawCircle(G.cx, yl, 10, P(AMBER))
    hw(c, 'read', X[0] + PW / 2, 920, 68, CREAM, t, ww(k, 'read'), 0.5, 'center')
    # 2 count the digits that were really measured
    a = pre[1]
    if a > 0.01:
        cx = X[1] + PW / 2
        xs = digits(c, '51.3', cx, 560, 150, [CERT, CERT, CERT, EST], a=a, align='center')
        for i, w in zip((0, 1, 3), (ww(k, 'count'), ww(k, 'digits'), ww(k, 'measured'))):
            tick(c, mid(xs, i), 640, t, w, 0.55)
        hw(c, 'significant', cx, 740, 50, EST, t, ww(k, 'significant'), 0.6, 'center')
        hw(c, 'figures', cx, 796, 50, EST, t, ww(k, 'figures'), 0.4, 'center')
    hw(c, 'count', X[1] + PW / 2, 920, 68, CREAM, t, ww(k, 'count'), 0.5, 'center')
    # 3 how many to keep when you calculate
    a = pre[2]
    if a > 0.01:
        tk = ww(k, 'keep')
        # only the display, as wide as the panel, so its digits read on a phone; the digits kept stand large under it
        GL.calculator(c, rect=(X[2] + 16, 330, X[2] + PW - 16, 500), top_line='', big_line='7.142857143',
                      grey_from=4 if t > tk else None, grey_a=ua(t, tk, 0.4), a=a)
        digits(c, '7.14', X[2] + PW / 2, 720, 150, CERT, t, tk + 0.15, align='center')
    hw(c, 'calculate', X[2] + PW / 2, 920, 68, CREAM, t, ww(k, 'calculate'), 0.6, 'center')
    # 4 is the chain really gold
    a = pre[3]
    if a > 0.01:
        cx = X[3] + PW / 2
        GL.chain_pile(c, cx, 720, 1.5, a=a)
        qmark(c, cx, 520, 230, t, ww(k, 'really', 1), EST)
    hw(c, 'really gold?', X[3] + PW / 2, 920, 68, EST, t, ww(k, 'really', 1), 0.6, 'center')


# ---------------------------------------------------------------- why

def exam_page(c, x0, y0, x1, y1, a, t, k):
    """our own plain exam page: a header, grey lines of print and the one direction that matters, highlighted"""
    if a <= 0.01: return
    layer(c, a)
    c.drawRRect(rr(x0 + 8, y0 + 14, x1 + 10, y1 + 18, 14), P((4, 6, 18), 120, MaskFilter=K.blur(16)))
    c.drawRRect(rr(x0, y0, x1, y1, 12), P(PAPER))
    c.drawRect(skia.Rect(x0, y0 + 12, x0 + 14, y1 - 12), P((226, 220, 206)))
    xl = x0 + 64; wl = x1 - x0 - 128
    text(c, 'Free response', xl, y0 + 96, 54, PINK, ua(t, ww(k, 'free'), 0.3), 'xb')
    c.drawRect(skia.Rect(xl, y0 + 124, xl + wl, y0 + 130), P(PINK, 200))
    bar = lambda y, f: c.drawRRect(rr(xl, y, xl + wl * f, y + 16, 8), P((188, 184, 176)))
    for i, f in enumerate((1.0, 0.92, 0.6)): bar(y0 + 176 + i * 44, f)
    ty = y0 + 400
    th = ww(k, 'pay'); u = ua(t, th, 1.6)
    if u > 0.01:          # the highlighter swipes as the line is read out
        for j, (s, yy) in enumerate((('Pay attention to', ty), ('significant figures.', ty + 84))):
            uu = sm(u * 2 - j); w = K.width(s, 60, 'bold')
            c.drawRRect(rr(xl - 10, yy - 58, xl - 10 + (w + 20) * uu, yy + 20, 10), P(AMBER, 200))
    text(c, 'Pay attention to', xl, ty, 60, PINK, ua(t, cue(k, 3) + 1.9, 0.4), 'bold')
    text(c, 'significant figures.', xl, ty + 84, 60, PINK, ua(t, cue(k, 3) + 1.9, 0.4), 'bold')
    for i, f in enumerate((0.95, 1.0, 0.7)): bar(y0 + 566 + i * 44, f)
    c.restore()


def data_table(c, x0, y0, x1, y1, a, t, k):
    """a small lab data table (our own numbers)"""
    if a <= 0.01: return
    layer(c, a)
    panel(c, x0, y0, x1, y1)
    c.drawRRect(rr(x0, y0, x1, y0 + 96, 24), P(COBALT, 235)); c.drawRect(skia.Rect(x0, y0 + 60, x1, y0 + 96), P(COBALT, 235))
    text(c, 'Lab data', x0 + 40, y0 + 66, 50, NAVY, 1.0, 'xb')
    rows = (('12.47 g', 0.42), ('12.51 g', 0.5), ('12.49 g', 0.36))
    rh = (y1 - y0 - 96) / 3
    for i, (v, f) in enumerate(rows):
        y = y0 + 96 + rh * (i + 0.5)
        if i: c.drawLine(x0 + 24, y - rh / 2, x1 - 24, y - rh / 2, SP((90, 104, 170), 2.5, 190))
        c.drawRRect(rr(x0 + 40, y - 10, x0 + 40 + (x1 - x0) * f, y + 10, 10), P(INK2, 130))
        text(c, v, x1 - 44, y + 18, 52, CREAM, 1.0, 'bold', 'right')
    c.restore()


def why(c, t):
    k = 'why'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'Why AP Chemistry cares', t, t0)
    # before the first cue: the three places an instrument will stand, waiting
    s1 = (1.0 if t < c2 else 0.0)
    if s1 > 0.01:
        layer(c, s1)
        for i, x in enumerate((470, 1040, 1490)):
            c.drawOval(skia.Rect(x - 190, 838, x + 190, 878), P((8, 12, 34), 150 * ua(t, t0 + 0.3 + 0.2 * i, 0.5)))
        hw(c, 'every number comes from an instrument', W / 2, 262, 62, CREAM, t, ww(k, 'Every'), 2.2, 'center')
        tb, tc, tt = ww(k, 'balance'), ww(k, 'cylinder'), ww(k, 'thermometer')
        for i, (tw, f) in enumerate(((tb, lambda a: GL.balance(c, 470, 858, 1.45, '25.12', a=a)),
                                     (tc, lambda a: GL.cylinder(c, 1040, 868, 0.88, '100', 46.0, a=a)),
                                     (tt, lambda a: GL.thermometer(c, 1490, 850, 1.25, a=a, numbers=True)))):
            # the three instruments stand there dimmed from the first second; each lights when it is named
            a = max(0.3 * ua(t, t0 + 0.3 + 0.2 * i, 0.5), ua(t, tw, 0.4))
            if a > 0.01: f(a)
        hw(c, 'no instrument is perfect', W / 2, 955, 66, EST, t, ww(k, 'no'), 1.0, 'center')
        c.restore()
    # 2 the calculator hands you ten digits
    s2 = (1.0 if c2 <= t < c3 else 0.0)
    if s2 > 0.01:
        layer(c, s2)
        tg = ww(k, 'only'); tn = ww(k, 'hand')
        big = '4.333333333'                  # 13.0 ÷ 3.00: its first three digits are also its rounded value (4.33), so the bracket shows no truncation
        n = int(lerp(0, len(big) + 0.99, ua(t, tn, 0.8))) if t < tn + 0.9 else None
        r = GL.calculator(c, rect=(330, 300, 1590, 660), top_line='13.0 ÷ 3.00', big_line=big, grey_from=4 if t > tg else None,
                          grey_a=ua(t, tg, 0.6), n=n)
        ch = r['chars']
        t10 = ww(k, 'ten'); t3 = ww(k, 'three')
        under(c, ch[0][0], ch[-1][1], 730, t, t10, INK2)
        tx(c, '10 digits', mid(ch, 0, len(ch) - 1), 800, 60, CREAM, t, t10, 'semi', 'center')
        under(c, ch[0][0], ch[3][1], 880, t, t3, CREAM)
        tx(c, '3 measured', mid(ch, 0, 3), 950, 60, CREAM, t, t3, 'xb', 'center')
        c.restore()
    # 3 the exam cares too
    s3 = (1.0 if t >= c3 else 0.0)
    if s3 > 0.01:
        exam_page(c, 250, 216, 1010, 976, s3, t, k)
        data_table(c, 1140, 372, 1700, 852, ua(t, ww(k, 'questions'), 0.5), t, k)


# ---------------------------------------------------------------- a1: reading the 100 mL cylinder

A1R = (130, 204, 890, 984)      # the close view of a1
EYE_X = 1040


def a1(c, t):
    k = 'a1'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'Reading a graduated cylinder', t, t0)
    # the close view (the star): what is lit on it at this moment
    lit = {}
    tm = ww(k, 'mark', 0, c2)
    if tm - 0.1 < t < tm + 2.2:                      # "a mark at every milliliter": the marks light one by one
        for i, v in enumerate((49, 50, 51, 52, 53)):
            lit[v] = pulse(t, tm + 0.16 * i, 0.9)
    t51 = ww(k, 'fifty', 0, c2); t52 = ww(k, 'fifty', 1, c2)
    if t > t51: lit[51] = max(lit.get(51, 0), ua(t, t51, 0.3))
    if t > t52: lit[52] = max(lit.get(52, 0), ua(t, t52, 0.3))
    tbw = ww(k, 'between'); t3t = ww(k, 'three', 0, c3)
    te = ww(k, 'eye')
    G = GL.closeup(c, A1R, '100', 49, 53, 51.3, small_numbers=True, lit=lit or None,
                   eye='right' if t > te else None, eye_u=ua(t, te, 1.3), eye_x=EYE_X,
                   bracket=(51, 52) if t > tbw else None, bracket_u=ua(t, tbw, 0.5), a=ua(t, t0 + 0.1, 0.5),
                   subdiv=(51, 52, 3 if t > t3t else None, ua(t, tbw, 0.6)) if t > tbw else None)     # the estimate: a magnified ruler outside the glass
    ly = G(51.3); wi = G.xr - G.xl
    rise = min(wi * 0.12, abs(G(49) - G(53)) * 0.16)
    # before the first cue: the whole cylinder Nia used, and where on it we are looking
    aw = ua(t, t0 + 0.3, 0.5) * (1 - ua(t, c1 - 0.5, 0.4))
    if aw > 0.01:
        layer(c, aw)
        G2 = GL.cylinder(c, 1400, 968, 1.12, '100', 51.3)
        ya, yb = G2(53.6), G2(48.6); bx0, bx1 = G2.xl - 16, G2.xr + 16
        u = ua(t, t0 + 0.9, 0.6)
        for p0, p1 in (((bx0, ya), (A1R[2], A1R[1] + 26)), ((bx0, yb), (A1R[2], A1R[3] - 26))):
            c.drawLine(p0[0], p0[1], lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), SP(AMBER, 3.5, 150))
        c.drawRRect(rr(bx0, ya, bx1, yb, 8), SP(AMBER, 5, 255 * u))
        c.restore()
    # 1 the meniscus, read at the bottom, at eye level
    a1_ = (1.0 if t < c2 else 0.0)
    if a1_ > 0.01 and t > c1:
        tcu = ww(k, 'curves'); tme = ww(k, 'meniscus'); tbo = ww(k, 'BOTTOM'); tle = ww(k, 'level')
        dim = lerp(1.0, 0.0, ua(t, te - 0.6, 0.5))            # the leaders leave before the eyes arrive
        lab = 1.0                                             # the labels stay at full strength
        for sgn in (-1, 1):                                    # the water climbs the glass at both edges
            xx = G.cx + sgn * (wi / 2 - 34)
            K.arrow(c, (xx, ly + 54), (xx, ly - rise + 10), AMBER, 8, ua(t, tcu + 0.1 * (sgn + 1), 0.45), a1_ * lerp(1, 0.0, ua(t, tbo - 0.4, 0.4)), 0.0, 24)
        layer(c, a1_ * lab)
        hw(c, 'meniscus', 1200, 408, 88, EST, t, tme, 0.7)
        hw(c, 'read the bottom', 1200, 742, 76, CREAM, t, ww(k, 'read') - 0.1, 1.5)
        c.restore()
        leader(c, (1188, 380), (G.xr - 26, ly - rise * 0.62), ua(t, tme - 0.1, 0.4), a1_ * dim)
        ub = ua(t, tbo - 0.1, 0.4)
        leader(c, (1188, 716), (G.cx, ly), ub, a1_ * dim)
        if ub > 0.01:                                          # the marker on the lowest point of the curve
            pb = pulse(t, tbo, 0.7)
            c.drawCircle(G.cx, ly, 13 + 10 * pb, P(AMBER, 255 * ub * a1_ * (1 - dim * 0)))
            c.drawCircle(G.cx, ly, 26 + 16 * pb, SP(AMBER, 4, 150 * ub * a1_))
        hw(c, 'eye level', EYE_X + 80, ly + 22, 60, CREAM, t, tle, 0.5, a=a1_)
        # the two wrong eyes: from above and from below the sight line lands on another mark
        hitx = G.xr - wi * 0.14                               # where the sight line crosses the printed scale on the NEAR glass: from above it reads high, from below low
        for j, (tw, dy) in enumerate(((ww(k, 'above'), -236), (ww(k, 'below', 0, ww(k, 'above')), 236))):
            ug = ua(t, tw, 0.4)
            if ug <= 0.01: continue
            ex, ey = EYE_X, ly + dy
            m = (ly - ey) / (G.cx - (ex - 72))
            hy = ey + m * (hitx - (ex - 72))
            layer(c, 0.62 * ug * a1_)
            GL._eye(c, ex, ey, 46, look=-1)
            c.restore()
            dash(c, (ex - 72, ey), (hitx, hy), ua(t, tw + 0.2, 0.7), INK2, 4, 0.8 * a1_)
            ud = ua(t, ww(k, 'different'), 0.3)
            if ud > 0.01:
                pd = pulse(t, ww(k, 'different') + 0.15 * j, 0.6)
                c.drawCircle(hitx, hy, 13 + 8 * pd, P(CORAL, 255 * ud * a1_))
    # 2 certain of the 51; 3 the estimate between the marks: 51.3 mL
    if t > c2 - 0.1:
        size = 210; x = 1150; y = 912
        tc = ww(k, 'fifty', 2, c2)                       # "certain of the fifty one"
        tf = ww(k, 'fifty', 0, c3); tp = ww(k, 'point'); tml = ww(k, 'milliliters')
        xs = digits(c, '51.3', x, y, size, [CERT, CERT, EST, EST], t, [tc, tc + 0.25, tp, tp + 0.3])
        hw(c, 'certain', mid(xs, 0, 1), y - 196, 64, CREAM, t, ww(k, 'certain'), 0.5, 'center')
        tx(c, 'mL', xs[3][1] + 22, y, 110, UNIT, t, tml, 'bold')
        if t > tf - 0.2 and t < tp + 0.6:                 # the certain digits answer as the reading is said again
            K.glow(c, mid(xs, 0, 1), y - 76, 150, CREAM, 0.25 * pulse(t, tf, 0.8))
        hw(c, 'estimate between the marks', 1100, 300, 54, CREAM, t, ww(k, 'estimate'), 1.6)
        hw(c, 'a judgment call', 1100, 384, 64, EST, t, ww(k, 'judgment'), 0.7)


# ---------------------------------------------------------------- a2: certain digits plus one estimated digit

def a2(c, t):
    k = 'a2'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    head(c, 'Significant figures', t, ww(k, 'significant'))
    size = 270; x = 250; y = 540
    tfo = ww(k, 'fourth')
    xs = digits(c, '51.3', x, y, size, [CERT, CERT, EST, EST])
    gw = dwidth('0', size) * 0.92
    shift = gw * ua(t, tfo - 0.25, 0.4)
    text(c, 'mL', xs[3][1] + 30 + shift, y, 140, UNIT, 1.0, 'bold')
    # the last digit is a guess, but an educated one
    a0 = 1 - ua(t, c1 - 0.4, 0.4)
    x3 = mid(xs, 3)
    K.glow(c, x3, y - 100, 190, EST, 0.4 * pulse(t, ww(k, 'last'), 1.6))
    if a0 > 0.01:
        hw(c, 'a guess', x3 + 20, 248, 70, EST, t, ww(k, 'guess'), 0.5, 'center', a=a0)
        hw(c, 'an educated guess', 1240, 690, 70, CREAM, t, ww(k, 'educated'), 0.9, a=a0)
        K.arrow(c, (1226, 668), (x3 + 96, y + 18), CREAM, 6, ua(t, ww(k, 'educated') + 0.3, 0.6), a0, -0.22, 22)
    # 1 certain digits + one estimated digit
    tce = ww(k, 'certain'); tes = ww(k, 'estimated')
    under(c, xs[0][0], xs[1][1], y + 56, t, tce, CREAM)
    hw(c, 'certain', mid(xs, 0, 1), y + 128, 68, CREAM, t, tce, 0.5, 'center')
    under(c, xs[3][0], xs[3][1], y + 56, t, tes, EST)
    hw(c, 'estimated', x3, y + 128, 68, EST, t, tes, 0.6, 'center')
    segs = (('significant figures =', CREAM, ww(k, 'significant'), 1.0), (' certain digits', CREAM, ww(k, 'digits'), 0.7),
            (' + one estimated digit', EST, ww(k, 'plus'), 1.3))
    tot = sum(K.width(s, 60, 'hand') for s, _, _, _ in segs); cx = W / 2 - tot / 2
    for s, col, tw, d in segs:
        hw(c, s, cx, 900, 60, col, t, tw, d); cx += K.width(s, 60, 'hand')
    # 2 so 51.3 has three significant figures
    for i, w in zip((0, 1, 3), ('fifty', 'one', 'three')):
        tick(c, mid(xs, i), 296, t, ww(k, w, 0, c2), 0.62)
    count(c, '3', 1300, 470, t, ww(k, 'three', 1, c2), size=44)
    # 3 you cannot earn a fourth digit
    ug = ua(t, tfo, 0.3)
    if ug > 0.01:
        gx = xs[3][1] + 8
        text(c, '?', gx + gw / 2, y, size, GREY, 0.9 * ug, 'xb', 'center')
        tsq = ww(k, 'squinting')
        strike(c, gx + 6, gx + gw + 4, y - size * 0.36, t, tsq, CORAL, 12, d=0.5)
    hw(c, 'marks a whole mL apart:', 1180, 650, 54, INK2, t, ww(k, 'marks'), 1.0)
    hw(c, 'nobody can judge', 1180, 722, 54, CREAM, t, ww(k, 'nobody'), 0.7)
    hw(c, 'the hundredths', 1180, 794, 54, CREAM, t, ww(k, 'hundredths') - 0.1, 0.6)


# ---------------------------------------------------------------- a3: finer instruments

def a3(c, t):
    k = 'a3'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'A finer instrument gives more digits', t, t0)
    # stage 1: the small cylinder
    s1 = (1.0 if t < c2 else 0.0)
    if s1 > 0.01:
        layer(c, s1)
        tsm = ww(k, 'small'); tte = ww(k, 'tenth'); thu = ww(k, 'hundredths')
        GL.cylinder(c, 1570, 972, 0.98, '100', 51.3, a=ua(t, t0 + 0.15, 0.5))
        a10 = ua(t, tsm, 0.45)
        if a10 > 0.01:
            c.save(); c.translate(0, 14 * (1 - a10))
            Gs = GL.cylinder(c, 1745, 972, 0.98, '10', 3.67, a=a10)
            c.restore()
        ac = ua(t, ww(k, 'cylinder'), 0.5)
        R = (150, 204, 850, 984)
        ea = ua(t, t0 + 0.3, 0.5) * (1 - ac)                              # the close view's window waits as an empty outline
        if ac > 0.01:
            sub = (3.6, 3.7, 7 if t > thu + 0.5 else None, ua(t, thu, 0.5)) if t > thu else None
            G = GL.closeup(c, R, '10', 3.38, 3.98, 3.67, small_numbers=True, subdiv=sub,
                           bracket=(3.6, 3.7) if t > tte else None, bracket_u=ua(t, tte, 0.5), a=ac)
            if a10 > 0.99:          # where on the small cylinder the close view is
                u = ua(t, ww(k, 'cylinder') + 0.2, 0.5)
                ya, yb = Gs(4.25), Gs(3.1)
                c.drawRRect(rr(Gs.xl - 12, ya, Gs.xr + 12, yb, 6), SP(AMBER, 4, 255 * u))
        tx(c, 'holds 10 mL', 1700, 372, 44, CREAM, t, ww(k, 'ten'), 'semi', 'center')
        K.chip(c, 'marks: 0.1 mL', 900, 470, COBALT, 52, ua(t, tte, 0.35), 1 + 0.08 * pulse(t, tte, 0.4), CREAM)
        tes_ = ww(k, 'estimate', 0, after=tte); K.chip(c, 'estimate: hundredths', 900, 610, EST, 42, ua(t, tes_, 0.35), 1 + 0.08 * pulse(t, tes_, 0.4))   # on "estimate", so it is lit about 2 s before the cut
        c.restore()
    # stage 2: the buret
    s2 = (1.0 if c2 <= t < c3 else 0.0)
    if s2 > 0.01:
        layer(c, s2)
        Gb = GL.buret(c, 330, 990, 0.93, level=23.45)
        R = (700, 204, 1220, 984)
        G = GL.closeup(c, R, 'buret', 23.0, 24.0, 23.45, small_numbers=True)
        u = ua(t, c2 + 0.3, 0.6)
        ya, yb = Gb(21.6), Gb(25.4); bx0, bx1 = 330 - 26, 330 + 26
        for p0, p1 in (((bx1, ya), (R[0], R[1] + 26)), ((bx1, yb), (R[0], R[3] - 26))):
            c.drawLine(p0[0], p0[1], lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), SP(AMBER, 3.5, 150))
        c.drawRRect(rr(bx0, ya, bx1, yb, 6), SP(AMBER, 4, 255 * u))
        tb = ww(k, 'buret'); thu = ww(k, 'hundredths', 0, c2)
        hw(c, 'buret', 1300, 400, 96, CREAM, t, tb, 0.5)
        K.chip(c, 'hundredths', 1300, 470, EST, 60, ua(t, thu, 0.35), 1 + 0.08 * pulse(t, thu, 0.4))
        hw(c, 'the long glass tube', 1300, 700, 56, INK2, t, ww(k, 'long'), 0.9)
        hw(c, 'later in this course', 1300, 776, 56, INK2, t, ww(k, 'later'), 0.8)
        c.restore()
    # stage 3: the digital balance estimates for you
    s3 = (1.0 if t >= c3 else 0.0)
    if s3 > 0.01:
        layer(c, s3)
        tl_ = ww(k, 'last')
        B = GL.balance(c, 760, 900, 2.5, '25.12', lit_last=t > tl_)
        d = B['display']
        te = ww(k, 'every')
        if t > te:           # "every digit on its display"
            u = ua(t, te, 0.5) * (1 - ua(t, tl_ - 0.3, 0.3))
            c.drawRRect(rr(d[0] - 8, d[1] - 8, d[2] + 8, d[3] + 8, 18), SP(AMBER, 6, 255 * u))
        hw(c, 'it estimates for you', 1300, 330, 56, CREAM, t, ww(k, 'estimating') - 0.3, 0.9)
        hw(c, 'last digit:', 1330, 560, 64, CREAM, t, tl_, 0.5)
        hw(c, 'uncertain', 1330, 640, 76, EST, t, ww(k, 'uncertain'), 0.6)
        hw(c, 'rounded', 1330, 720, 60, INK2, t, ww(k, 'rounded'), 0.5)
        hw(c, 'hundredths of a gram', W / 2, 968, 64, EST, t, ww(k, 'hundredths', 0, c3), 0.9, 'center')
        c.restore()


# ---------------------------------------------------------------- a4: exactly on the line

def a4(c, t):
    k = 'a4'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'A detail that costs points', t, t0)
    tfi = ww(k, 'fifty'); tme = ww(k, 'meniscus'); tte = ww(k, 'tenths'); tze = ww(k, 'zero')
    lit = {50: ua(t, tfi, 0.3)} if t > tfi else None
    ag = ua(t, t0 + 0.1, 0.5)
    # the meniscus sits ON the 50 mark here. The numbers stand outside the glass (glass.closeup), the eye looks from the
    # left (the numbers are on the right), and the tenths place being checked is a magnified ruler outside the glass
    G = GL.closeup(c, (260, 204, 1000, 984), '100', 48, 52, 50.0, lit=lit, small_numbers=True, a=ag,
                   eye='left' if t > tme else None, eye_u=ua(t, tme, 1.3), eye_x=165,
                   subdiv=(50, 51, None, ua(t, tte, 0.5)) if t > tte else None)
    wi = G.xr - G.xl; ly = G(50.0)
    x = 1130
    # 1 should you write 50?
    tw1 = ww(k, 'fifty', 1); tno = ww(k, 'No')
    y1 = 440; sz1 = 150
    dimd = lerp(1.0, 0.55, ua(t, tno + 0.3, 0.5))
    xs = digits(c, '50', x, y1, sz1, mixc(CERT, GREY, ua(t, tno, 0.5)), t, tw1 - 0.35, a=dimd)
    qa = 1 - ua(t, tno, 0.3)
    if qa > 0.01: qmark(c, xs[1][1] + 80, y1, sz1, t, tw1 + 0.15, EST, qa)
    strike(c, xs[0][0] - 10, xs[1][1] + 10, y1 - sz1 * 0.36, t, tno, CORAL, 12)
    # 2 you checked the tenths place and found a zero: 50.0 mL
    tr = ww(k, 'rougher'); an = 1 - ua(t, ww(k, 'leave') - 0.3, 0.4)
    hw(c, 'the tenths place', x + 270, y1 - 70, 50, CREAM, t, tte - 0.3, 0.7, a=an)
    hw(c, 'a zero there', x + 270, y1 + 4, 56, EST, t, ww(k, 'found'), 0.7, a=an)
    y2 = 745; sz2 = 210
    tf2 = ww(k, 'fifty', 2); tp = ww(k, 'point', 0, tf2); tz2 = ww(k, 'zero', 1)
    xs2 = digits(c, '50.0', x, y2, sz2, [CERT, CERT, EST, EST], t, [tf2, tf2 + 0.2, tp, tz2])
    tx(c, 'mL', xs2[3][1] + 22, y2, 110, UNIT, t, tz2 + 0.4, 'bold')
    # 3 a measured digit, so it is significant
    tm = ww(k, 'measured'); ts = ww(k, 'significant')
    K.glow(c, mid(xs2, 3), y2 - 76, 150, EST, 0.4 * pulse(t, cue(k, 3) + 0.4, 1.0))
    tick(c, x + 34, 846, t, tm, 0.7)
    hw(c, 'measured,', x + 86, 862, 54, CREAM, t, tm, 0.5)
    hw(c, 'so significant', x + 86 + K.width('measured, ', 54, 'hand'), 862, 54, EST, t, ts - 0.3, 0.8)
    for i in (0, 1, 3):
        tick(c, mid(xs2, i), y2 - sz2 * 0.73 - 44, t, ts + 0.5 + 0.18 * i, 0.5)
    count(c, '3', x, 972, t, ts + 1.1, size=42)
    # leaving it off tells the reader the measurement was rougher
    hw(c, 'much rougher', x + 270, y1 - 20, 64, CORAL, t, ww(k, 'much') - 0.2, 0.8)
    if t > ww(k, 'leave'):      # the bare 50 is the one being talked about again
        K.glow(c, mid(xs, 0, 1), y1 - 54, 130, CORAL, 0.3 * pulse(t, ww(k, 'leave'), 1.2))


# ---------------------------------------------------------------- b1: which digits count

def b1(c, t):
    k = 'b1'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'How many digits are significant?', t, t0)
    PX = [(110, 650), (690, 1230), (1270, 1810)]; Y0, Y1 = 232, 990
    starts = [c1, c2, c3]
    for i, (x0, x1) in enumerate(PX):
        a = ua(t, t0 + 0.4 + 0.25 * i, 0.5); lit = ua(t, starts[i], 0.4)
        panel(c, x0, Y0, x1, Y1, a * lerp(0.5, 1.0, lit), edge=mixc((90, 104, 170), COBALT, lit))
        qa = ua(t, t0 + 0.5 + 0.2 * i, 0.4) * (1.0 if t < starts[i] else 0.0)   # the numbers "someone hands you" wait in every panel from the first second
        if qa > 0.01:
            for j, v in enumerate((('25.12',), ('1.008',), ('0.0025', '2.50'))[i]):
                text(c, v, (x0 + x1) / 2, 640 + 170 * j - (85 if i == 2 else 0), 130, (176, 188, 226), 0.85 * qa, 'xb', 'center')
            text(c, '?', (x0 + x1) / 2, 930, 90, (176, 188, 226), 0.6 * qa, 'xb', 'center')
    # 1 digits that are not zero always count
    cx = sum(PX[0]) / 2
    hw(c, 'not zero:', cx, 330, 60, CREAM, t, ww(k, 'aren\'t'), 0.5, 'center')
    hw(c, 'always count', cx, 404, 60, GREEN, t, ww(k, 'always'), 0.6, 'center')
    tw = [ww(k, 'twenty'), ww(k, 'five'), ww(k, 'point'), ww(k, 'one', 0, c1), ww(k, 'two', 0, c1)]
    if t > c1:
        xs = digits(c, '25.12', cx, 650, 160, CERT, t, tw, align='center')
        for i in (0, 1, 3, 4):
            tick(c, mid(xs, i), 720, t, tw[i] + 0.12, 0.5)
        count(c, '4', cx, 900, t, ww(k, 'four'), size=40, align='center')
    # 2 zeros between other digits count too
    cx = sum(PX[1]) / 2
    if t > c2:
        hw(c, 'zeros between', cx, 316, 54, CREAM, t, ww(k, 'Zeros'), 0.7, 'center')
        hw(c, 'count too', cx, 380, 54, GREEN, t, ww(k, 'count', 0, c2), 0.5, 'center')
        at = ua(t, ww(k, 'periodic'), 0.4)
        if at > 0.01: GL.tile(c, cx, 530, 0.84, a=at)
        tw = [ww(k, 'one', 0, c2), ww(k, 'point', 0, c2), ww(k, 'zero', 0, ww(k, 'point', 0, c2)), ww(k, 'zero', 1, ww(k, 'point', 0, c2)), ww(k, 'eight')]
        xs = digits(c, '1.008', cx, 800, 140, CERT, t, tw, align='center')
        ringbox(c, xs[2][0] - 1, 800 - 118, xs[3][1] + 1, 800 + 16, t, tw[3] + 0.1, EST, 1 - ua(t, ww(k, 'four', 0, c2) - 0.5, 0.4))
        for j, i in enumerate((0, 2, 3, 4)):
            tick(c, mid(xs, i), 858, t, ww(k, 'number', 0, c2) + 0.14 * j, 0.45)
        count(c, '4', cx, 958, t, ww(k, 'four', 0, c2), size=40, align='center')
    # 3 the trouble: zeros at the front and zeros at the end
    cx = sum(PX[2]) / 2
    if t > c3:
        hw(c, 'the trouble:', cx, 330, 60, EST, t, ww(k, 'trouble'), 0.5, 'center')
        tfr = ww(k, 'front')
        # "end" is the last word of the beat: its box and label start on "the zeros at the end" so they finish
        # and hold well before the board changes
        ten = min(ww(k, 'zeros', 1, c3) + 0.1, ww(k, 'end') - 0.4)
        xs = digits(c, '0.0025', cx, 560, 124, CERT, t, c3 + 0.2, align='center')
        ringbox(c, xs[0][0] - 6, 560 - 106, xs[3][1] - 1, 560 + 16, t, tfr - 0.3, EST, d=0.45)
        hw(c, 'front', cx, 668, 60, EST, t, tfr, 0.35, 'center')
        xs = digits(c, '2.50', cx, 836, 124, CERT, t, c3 + 0.5, align='center')
        ringbox(c, xs[3][0] + 2, 836 - 106, xs[3][1] + 6, 836 + 16, t, ten - 0.1, EST, d=0.4)
        hw(c, 'end', cx, 944, 60, EST, t, ten + 0.1, 0.3, 'center')


# ---------------------------------------------------------------- b2: zeros at the front

def b2(c, t):
    k = 'b2'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'Zeros at the front never count', t, t0)
    x = 230; y1 = 470; y2 = 860; size = 200
    # before the first cue: the number of the last board, its front zeros still in question
    # 1 0.0025 g: the leading zeros only place the decimal point
    tz = ww(k, 'zero', 0, c1); tpt = ww(k, 'point', 0, c1)
    tw = [tz, tpt, ww(k, 'zero', 1, c1), ww(k, 'zero', 2, c1), ww(k, 'two', 0, c1), ww(k, 'five', 0, c1)]
    tle = ww(k, 'leading'); tdp = ww(k, 'decimal')
    pre = t < c1
    zc = mixc(CERT, ZDIM, max(ua(t, tle, 0.6), 1.0 if pre else 0.0))
    if pre:        # the three front zeros wait, dim, under the title that says they never count
        xs = digits(c, '0.0025', x, y1, size, [ZDIM, ZDIM, ZDIM, ZDIM, CERT, CERT], a=0.0)
        for i in (0, 2, 3):
            text(c, '0', xs[i][0], y1, size, ZDIM, 0.75 * ua(t, t0 + 0.3 + 0.12 * i, 0.4) * (1.0 if t < c1 else 0.0), 'xb')
    xs = digits(c, '0.0025', x, y1, size, [zc, mixc(zc, EST, pulse(t, tdp, 1.2)), zc, zc, CERT, CERT], t, tw)
    tx(c, 'g', xs[5][1] + 26, y1, 130, UNIT, t, ww(k, 'grams'), 'bold')
    if t > tdp - 0.2:     # the decimal point they place
        K.glow(c, mid(xs, 1), y1 - 14, 70, EST, 0.7 * pulse(t, tdp, 1.2))
    under(c, xs[0][0], xs[3][1], y1 + 50, t, tle, ZDIM)
    hw(c, 'place the decimal point', xs[0][0], y1 + 118, 50, INK2, t, ww(k, 'only'), 1.5)
    t2 = ww(k, 'two', 1, c1)
    for j, i in enumerate((4, 5)):
        tick(c, mid(xs, i), y1 - size * 0.73 - 40, t, t2 - 0.3 + 0.2 * j, 0.6)
    count(c, '2', 1330, y1 - 40, t, t2, size=42)
    # 2 the same mass in milligrams
    tsa = ww(k, 'same'); tb = ww(k, 'two', 0, c2)
    x2 = xs[4][0]
    K.arrow(c, (x2 + 100, y1 + 64), (x2 + 100, y2 - size * 0.73 - 30), CREAM, 8, ua(t, tsa, 0.7), 1.0, 0.0, 26)
    hw(c, 'in milligrams', x2 + 150, (y1 + y2) / 2 + 10, 60, CREAM, t, ww(k, 'milligrams') - 0.4, 0.8)
    xs2 = digits(c, '2.5', x2, y2, size, CERT, t, [tb, ww(k, 'point', 0, c2), ww(k, 'five', 0, c2)])
    tx(c, 'mg', xs2[2][1] + 26, y2, 130, UNIT, t, ww(k, 'milligrams', 1, c2), 'bold')
    # 3 same measurement, so the same number of significant figures
    tme = ww(k, 'measurement'); tsf = ww(k, 'significant', 0, c3); tal = ww(k, 'two', 0, ww(k, 'either'))
    for j, i in enumerate((0, 2)):
        tick(c, mid(xs2, i), y2 + 62, t, tsf + 0.2 * j, 0.6)
    count(c, '2', 1330, y2 - 40, t, tsf + 0.3, size=42)
    hw(c, 'same measurement', 1300, (y1 + y2) / 2 + 10, 58, EST, t, tme, 0.8)
    if t > tal - 0.2:       # "two significant figures all along": both counters answer
        for yy in (y1, y2):
            K.glow(c, 1350, yy - 70, 110, EST, 0.45 * pulse(t, tal, 1.0))


# ---------------------------------------------------------------- b3: zeros at the end

def b3(c, t):
    k = 'b3'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'Zeros at the end depend on the decimal point', t, t0)
    # the divide: with a decimal point on the left, without on the right
    a0 = ua(t, t0 + 0.4, 0.5)
    c.drawLine(1120, 240, 1120, 240 + 750 * a0, SP((90, 104, 170), 3, 170))
    xL = 150; size = 180
    tdp = ww(k, 'decimal', 0, c1); tco = ww(k, 'count'); tzs = ww(k, 'zeros', 0, c1)
    hw(c, 'a decimal point', xL, 296, 60, CREAM, t, tdp - 0.3, 0.8)
    rows = (('50.0', 540, ww(k, 'Fifty'), ww(k, 'three')), ('2.50', 810, ww(k, 'two', 0, ww(k, 'figures')), ww(k, 'three', 1)))
    for s, y, tsay, tn in rows:
        app = t0 + 0.6
        zi = len(s) - 1; pi = s.index('.')
        xs = digits(c, s, xL, y, size, CERT, t, app)
        if t > tdp - 0.2:
            K.glow(c, mid(xs, pi), y - 14, 64, EST, 0.8 * pulse(t, tdp, 1.3))
        ringbox(c, xs[zi][0] - 1, y - size * 0.73 - 16, xs[zi][1] + 8, y + 18, t, tzs, EST, 1 - ua(t, tsay - 0.4, 0.4))
        tick(c, mid(xs, zi), y + 62, t, tco, 0.6)
        K.glow(c, mid(xs, 0, zi), y - 66, 190, CREAM, 0.16 * pulse(t, tsay, 1.2))
        for j, i in enumerate(i for i in range(len(s)) if i != pi and i != zi):
            tick(c, mid(xs, i), y + 62, t, tsay + 0.25 * j, 0.6)
        count(c, '3', xs[-1][1] + 60, y - 30, t, tn, size=40)
    hw(c, 'somebody measured them', xL, 960, 58, GREEN, t, ww(k, 'somebody'), 1.0)
    # 2 no decimal point: you cannot tell
    xR = 1180
    tno = ww(k, 'no', 0, c2); tte = ww(k, 'tell')
    hw(c, 'no decimal point', xR, 292, 60, CREAM, t, tno - 0.2, 0.8)
    if t > c2:
        xs = digits(c, '30', xR, 560, size, [CERT, mixc(CERT, ZDIM, ua(t, tte - 0.5, 0.5))], t, c2 + 0.1)
        qmark(c, mid(xs, 1), 560 - size * 0.73 - 18, 84, t, tte - 0.3, EST)
        hw(c, "you can't tell", xs[1][1] + 40, 540, 58, EST, t, ww(k, 'can\'t'), 0.6)
    # 3 the medicine cup with a line at 30 mL
    if t > c3:
        ac = ua(t, ww(k, 'medicine'), 0.45)
        if ac > 0.01:
            c.save(); c.translate(0, 14 * (1 - ac))
            Gc = GL.medicine_cup(c, 1330, 968, 1.75, a=ac, label=False)
            c.restore()
            K.label(c, '30 mL', 1216, 676, CREAM, 42, ac * ua(t, ww(k, 'thirty', 0, c3), 0.3), dot=(1262, Gc(30)))      # the cup's line, named on a dark pill
        tpl = ww(k, 'plain'); x2 = 1520
        xs = digits(c, '30', x2, 800, 130, [CERT, ZDIM], t, ww(k, 'thirty', 1, c3))
        tx(c, 'mL', xs[1][1] + 16, 800, 80, UNIT, t, ww(k, 'milliliters', 1, c3), 'bold')
        hw(c, 'one digit', x2, 890, 60, CREAM, t, ww(k, 'one', 1, c3), 0.4)
        hw(c, 'or two?', x2, 962, 60, EST, t, ww(k, 'or'), 0.4)


# ---------------------------------------------------------------- b4: scientific notation shows only the digits that count

def sci(c, lead, cols, x, y, size, t, times):
    """'3.0 × 10^1 = 30' in the big number face: lead digits (coloured, one time each), then × 10 with a raised 1,
    then = 30. times = (lead times..., t_times, t_eq). Returns the lead digits' boxes and the right end."""
    n = len(lead)
    xs = digits(c, lead, x, y, size, cols[:n], t, list(times[:n]))
    cx = xs[-1][1] + size * 0.16
    ut = ua(t, times[n], 0.35); f = K.font('bold', size * 0.8)
    s1 = '× 10'
    if ut > 0.01: c.drawString(s1, cx, y, f, P(INK2, 255 * ut))
    cx += f.measureText(s1) + 6
    fe = K.font('bold', size * 0.46)
    if ut > 0.01: c.drawString('1', cx, y - size * 0.46, fe, P(INK2, 255 * ut))
    cx += fe.measureText('1') + size * 0.2
    ue = ua(t, times[n + 1], 0.35)
    if ue > 0.01: c.drawString('=', cx, y, f, P(INK2, 255 * ue))
    cx += f.measureText('=') + size * 0.2
    xr = digits(c, '30', cx, y, size, cols[n:], t, times[n + 1] + 0.15)
    return xs, xr


def b4(c, t):
    k = 'b4'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'Scientific notation', t, t0)
    # the card from the last video
    tl_ = ww(k, 'last'); a = ua(t, tl_ - 0.2, 0.4)
    if a > 0.01:
        panel(c, 1250, 205, 1810, 400, a)
        tag(c, 'last video', 1286, 268, COBALT, a, 42, 'left')
        hw(c, 'digits × power of ten', 1286, 362, 52, CREAM, t, ww(k, 'digits'), 1.3)
    hw(c, 'only the digits that count', 150, 300, 62, EST, t, ww(k, 'only') - 0.2, 1.3)
    x = 150; size = 150
    # before the first cue: the plain 30 of the last board, its zero still in question ("clears that up")
    a0 = ua(t, t0 + 0.2, 0.4) * (1 - ua(t, c1 - 0.5, 0.4))
    if a0 > 0.01:
        xs0 = digits(c, '30', W / 2, 700, 300, [CERT, ZDIM], a=a0, align='center')
        qmark(c, mid(xs0, 1), 700 - 300 * 0.73 - 30, 120, t, t0 + 0.5, EST, a0)
    # 1 3 × 10^1 = 30: one significant figure
    y = 520
    tw = (ww(k, 'Three'), ww(k, 'times', 0, c1), ww(k, 'thirty', 0, c1) - 0.2)
    xs, xr = sci(c, '3', [CERT, CERT, ZDIM], x, y, size, t, tw)
    t1 = ww(k, 'one', 0, c1)
    tick(c, mid(xs, 0), y - size * 0.73 - 34, t, t1 - 0.25, 0.6)
    count(c, '1', xr[1][1] + 70, y - 24, t, t1, 'significant figure', size=42)
    # 2 3.0 × 10^1 = 30: two
    y = 705
    tw = (ww(k, 'Three', 0, c2), ww(k, 'point'), ww(k, 'zero'), ww(k, 'times', 0, c2), ww(k, 'thirty', 0, c2) - 0.2)
    xs, xr2 = sci(c, '3.0', [CERT, CERT, EST, CERT, CERT], x, y, size, t, tw)
    t2 = ww(k, 'two', 0, c2)
    for j, i in enumerate((0, 2)):
        tick(c, mid(xs, i), y - size * 0.73 - 34, t, ww(k, 'shows', 0, c2) + 0.2 * j, 0.6)
    count(c, '2', xr2[1][1] + 70, y - 24, t, t2, 'significant figures', size=42)
    # 3 a plain number that ends in zeros, no decimal point: treat them as not significant
    if t > c3:
        y = 944
        tpl = ww(k, 'plain'); tz = ww(k, 'zeros', 1, c3); tnot = ww(k, 'NOT', 0, c3)
        c.drawLine(110, 796, 110 + 1700 * ua(t, c3, 0.5), 796, SP((90, 104, 170), 3, 170))
        xs = digits(c, '30', x, y, 130, [CERT, mixc(CERT, ZDIM, ua(t, tnot, 0.5))], t, tpl)
        under(c, xs[1][0], xs[1][1], y + 34, t, tz, EST, h=14)
        xt = xs[1][1] + 50
        hw(c, 'no decimal point:', xt, y - 70, 58, CREAM, t, ww(k, 'no', 0, c3) - 0.2, 0.8)
        hw(c, 'treat end zeros as', xt, y + 6, 58, CREAM, t, ww(k, 'treat'), 0.8)
        w1 = K.width('treat end zeros as ', 58, 'hand')
        hw(c, 'not significant', xt + w1, y + 6, 58, EST, t, tnot, 0.8)
        hw(c, 'unless the problem says', 1300, y - 70, 46, INK2, t, ww(k, 'unless'), 0.9)
        hw(c, 'they were measured', 1300, y + 6, 46, INK2, t, ww(k, 'they'), 0.6)


SCENES = {'promise': promise, 'why': why, 'a1': a1, 'a2': a2, 'a3': a3, 'a4': a4, 'b1': b1, 'b2': b2, 'b3': b3, 'b4': b4}
