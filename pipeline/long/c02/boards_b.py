"""Teaching boards, part B of yt-apchem-02-sig-figs: the calculating chapter (c1 weakest link, c2 multiply and divide,
c3 add and subtract, cx exact numbers, c4 round once, c5 the AP exam) and the recap (rc).
The one navy board, never zooms. Every line is written on as it is said; digits are struck or lit on the word.
Digit colours: certain cream, the estimated digit amber, digits never measured grey and struck, zeros that do not
count dim blue grey. Every prop (chain, calculator, rack, thermometer) comes from glass.py."""
import math
import skia
import kit as K
import glass as GL
import mk
from kit import P, SP, sm, W, H, text, AMBER as _KA, GREEN, CORAL, CREAM, INK2, NAVY
from base import Bt, cue, ua, board, check, cross, title, ww, cues, tx, hw, panel, pulse, lightbar

ACC = (90, 130, 230)              # AP Chem cobalt
AMBER = (255, 190, 80)            # the estimated digit, the thing being explained now
NEV = (128, 134, 160)             # digits that were never measured (grey, struck)
DIMZ = (112, 128, 176)            # zeros that do not count
UNIT = mk.UNIT
SHADOW = (6, 8, 22)
PAPER, PAPER2 = (240, 234, 216), (222, 214, 192)
INK = GL.INK


def rr(x0, y0, x1, y1, r):
    return skia.RRect.MakeRectXY(skia.Rect(x0, y0, x1, y1), r, r)


def layer(c, a):
    if a < 0.99:
        c.saveLayerAlpha(None, int(255 * max(0.0, a))); return True
    return False


def sig(s, keep, est=True):
    """digit colours of a number: the first keep significant digits are certain (the last of them amber), the rest grey"""
    out = []; n = 0; started = False
    for ch in s:
        if ch.isdigit():
            if ch != '0': started = True
            if not started: out.append(DIMZ); continue
            n += 1
            out.append(CREAM if n < keep else (AMBER if (n == keep and est) else (CREAM if n == keep else NEV)))
        else:
            out.append(NEV if n >= keep and ch == '.' and any(d.isdigit() for d in s[len(out) + 1:]) else CREAM)
    return out


def num(c, s, x, y, size, t, t0=None, times=None, cols=None, col=CREAM, d=None, a=1.0, cell=None, align='left', kind='hand'):
    """a string drawn character by character (each with its own colour, each popping in at its own time).
    cell: a fixed advance for digits (column work). Returns [(x0, x1)] for every character."""
    f = K.font(kind, size); n = len(s)
    adv = [(cell if ch.isdigit() else cell * 0.46) if (cell and (ch.isdigit() or ch == '.')) else f.measureText(ch) for ch in s]
    tot = sum(adv)
    if align == 'right': x -= tot
    elif align == 'center': x -= tot / 2
    if times is None:
        dd = d if d is not None else 0.06 * n
        times = [(t0 if t0 is not None else -1e9) + dd * i / max(1, n) for i in range(n)]
    xs = []; cx = x
    for i, ch in enumerate(s):
        w = adv[i]; xs.append((cx, cx + w))
        u = ua(t, times[i], 0.22)
        if u > 0.01 and ch != ' ' and a > 0.01:
            cc = cols[i] if cols else col
            c.drawString(ch, cx + (w - f.measureText(ch)) / 2, y + 8 * (1 - u), f, P(cc, 255 * u * a))
        cx += w
    return xs


def nw(s, size, kind='hand'):
    return K.font(kind, size).measureText(s)


def line(c, items, x, y, size, t, a=1.0, align='left', gap=None):
    """items: (string, colour or list of colours, t0[, d]) drawn one after another; returns the xs list of every item"""
    gap = size * 0.26 if gap is None else gap
    ws = [nw(it[0], size) for it in items]; tot = sum(ws) + gap * (len(items) - 1)
    if align == 'center': x -= tot / 2
    elif align == 'right': x -= tot
    out = []; cx = x
    for it, w in zip(items, ws):
        s, col, t0 = it[0], it[1], it[2]; d = it[3] if len(it) > 3 else None
        kw = dict(cols=col) if isinstance(col, list) else dict(col=col)
        out.append(num(c, s, cx, y, size, t, t0=t0, d=d, a=a, **kw)); cx += w + gap
    return out


def strike(c, x0, x1, y, size, u, a=1.0, col=CORAL, w=6):
    if u > 0.01 and a > 0.01:
        yy = y - size * 0.3
        c.drawLine(x0 - 4, yy + 7, x0 - 4 + (x1 - x0 + 8) * u, yy + 7 - 14 * u, SP(col, w, 240 * a))


def glowrect(c, x0, y0, x1, y1, a, col=AMBER, r=18):
    if a > 0.01:
        c.drawRRect(rr(x0, y0, x1, y1, r), P(col, 46 * a))
        c.drawRRect(rr(x0, y0, x1, y1, r), SP(col, 4, 230 * a))


def soft_shadow(c, x, y, w, h, a=120, b=12):
    c.drawOval(skia.Rect(x - w / 2, y - h / 2, x + w / 2, y + h / 2), P(SHADOW, a, MaskFilter=K.blur(b)))


def rulecard(c, cx, cy, w, h, sym, a=1.0, sa=1.0, size=None, col=ACC):
    """a rule card: a cobalt tile with a darker lower lip and a light rim, the operation signs in cream"""
    if a <= 0.01: return
    lay = layer(c, a)
    x0, y0 = cx - w / 2, cy - h / 2; r = min(w, h) * 0.16
    soft_shadow(c, cx, y0 + h + 12, w * 0.96, 30, 110)
    c.drawRRect(rr(x0, y0 + 9, x0 + w, y0 + h + 9, r), P(tuple(v * 0.62 for v in col)))
    c.drawRRect(rr(x0, y0, x0 + w, y0 + h, r), P(col))
    c.drawRRect(rr(x0 + r * 0.85, y0 + 5, x0 + w - r * 0.85, y0 + 11, 3), P((255, 255, 255), 70))
    if sa > 0.01:
        size = size or h * 0.5
        text(c, sym, cx, cy + size * 0.36 + 6 * (1 - sa), size, CREAM, sa, 'xb', 'center')
    if lay: c.restore()


def tile(c, x, y, w, h, col, a=1.0, su=0.0, ghost=False):
    """one digit tile (a digit of a measurement shown without its value); ghost = an empty slot"""
    if a <= 0.01: return
    if ghost:
        c.drawRRect(rr(x, y, x + w, y + h, 12), SP((120, 140, 210), 3, 150 * a)); return
    c.drawRRect(rr(x, y + 5, x + w, y + h + 5, 12), P(tuple(v * 0.62 for v in col), 255 * a))
    c.drawRRect(rr(x, y, x + w, y + h, 12), P(col, 255 * a))
    c.drawRRect(rr(x + 6, y + 4, x + w - 6, y + 9, 3), P((255, 255, 255), 80 * a))
    if su > 0.01:
        c.drawLine(x - 6, y + h * 0.62, x - 6 + (w + 12) * su, y + h * 0.62 - h * 0.26 * su, SP(CORAL, 6, 240 * a))


def ticks(c, xs, idx, y, t, t0, a=1.0, s=0.5, step=0.16):
    """the one counting mark of this video: a small green check that pops under each digit that counts"""
    for j, i in enumerate(idx):
        u = ua(t, t0 + j * step, 0.22)
        if u > 0.01:
            check(c, (xs[i][0] + xs[i][1]) / 2, y, s * (0.7 + 0.3 * u + 0.2 * pulse(t, t0 + j * step, 0.35)), u * a)


# ================================================================== c1: the weakest link
CX = 470                     # the chain's x
Y_HOOK, Y_THIN, Y_LOW, Y_RING, Y_FLOOR = 150, 340, 396, 590, 950
WGT_H = 150


def _bracket(c, a):
    lay = layer(c, a)
    c.drawRRect(rr(CX - 120, 96, CX + 120, 124, 8), P(GL.STEEL_DK))
    c.drawRRect(rr(CX - 120, 96, CX + 120, 112, 8), P(GL.STEEL))
    c.drawRect(skia.Rect(CX - 9, 120, CX + 9, 140), P(GL.STEEL_DK))
    c.drawCircle(CX, 150, 17, SP(GL.STEEL_DK, 9)); c.drawArc(skia.Rect(CX - 17, 133, CX + 17, 167), 190, 80, False, SP(GL.STEEL_LT, 4))
    if lay: c.restore()


def _weight(c, y, a=1.0, sh=1.0):
    """a hooked lab weight (dark iron, two tones and a rim); y = the top of its ring"""
    if a <= 0.01: return
    lay = layer(c, a)
    soft_shadow(c, CX, Y_FLOOR + 4, 200 * (0.6 + 0.4 * sh), 26, 150 * sh)
    c.drawCircle(CX, y + 16, 15, SP((84, 92, 122), 9))
    b0 = y + 30
    c.drawRRect(rr(CX - 26, b0, CX + 26, b0 + 26, 8), P((84, 92, 122)))
    body = skia.Path(); body.moveTo(CX - 62, b0 + 22); body.lineTo(CX + 62, b0 + 22); body.lineTo(CX + 84, b0 + WGT_H - 44)
    body.quadTo(CX + 86, b0 + WGT_H - 30, CX + 70, b0 + WGT_H - 30); body.lineTo(CX - 70, b0 + WGT_H - 30)
    body.quadTo(CX - 86, b0 + WGT_H - 30, CX - 84, b0 + WGT_H - 44); body.close()
    c.drawPath(body, P((70, 78, 108)))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    c.drawRect(skia.Rect(CX - 90, b0, CX - 30, b0 + WGT_H), P((104, 114, 150)))
    c.drawRect(skia.Rect(CX - 90, b0 + 22, CX + 90, b0 + 30), P((150, 160, 196), 150))
    c.restore()
    if lay: c.restore()


def _thinlink(c, y0, y1, a=1.0, broken=0.0, glow=0.0):
    """the one thin link (a long ring of thin wire). broken: it opens at its lower end and hangs as a hook"""
    if a <= 0.01: return
    o = skia.Rect(CX - 13, y0, CX + 13, y1)
    if glow > 0.01:
        c.drawOval(skia.Rect(CX - 60, y0 - 34, CX + 60, y1 + 34), P(AMBER, 120 * glow * a, MaskFilter=K.blur(22), BlendMode=skia.BlendMode.kScreen))
    if broken <= 0.01:
        c.drawOval(o.makeOffset(2, 2), SP(GL.GOLD_DK, 5.5, 255 * a)); c.drawOval(o, SP(GL.GOLD, 5.5, 255 * a))
        c.drawArc(o, 200, 50, False, SP(GL.GOLD_LT, 2.6, 255 * a))
    else:
        sw = 300 - 70 * broken
        c.drawArc(o.makeOffset(2, 2), 100 + 35 * broken, sw, False, SP(GL.GOLD_DK, 5.5, 255 * a))
        c.drawArc(o, 100 + 35 * broken, sw, False, SP(GL.GOLD, 5.5, 255 * a))
        c.drawArc(o, 200, 50, False, SP(GL.GOLD_LT, 2.6, 255 * a))


def _mcard(c, x, y, n, a, hl=0.0):
    """a measurement shown as its digits: n tiles, the last one (the estimated digit) amber"""
    if a <= 0.01: return
    panel(c, x, y, x + 330, y + 124, a)
    if hl > 0.01: glowrect(c, x - 8, y - 8, x + 338, y + 132, hl, AMBER, 28)
    for i in range(n):
        tile(c, x + 26 + i * 72, y + 24, 60, 72, AMBER if i == n - 1 else CREAM, a)


CALC1 = (800, 300, 1800, 600)          # the calculator's display in c1 (its typed line is 40 px tall)


def c1(c, t):
    k = 'c1'; t0, q1, q2, q3 = cues(k, 3)
    board(c, t)
    tb = ww(k, 'breaks'); tw = ww(k, 'weakest'); G = 2600.0
    title(c, 'The weakest link', t, t0 + 0.1)
    # ---- the calculator's display, large (until the calculation picture takes its place)
    ac = ua(t, t0 + 0.1, 0.4) * (1 - ua(t, q2 - 0.35, 0.4))
    if ac > 0.01:
        dx = (960 - (CALC1[0] + CALC1[2]) / 2) * (1 - ua(t, q1 - 0.3, 0.6))     # centred and a little larger alone, it slides right when the chain comes in
        sc_ = 1.0 + 0.12 * (1 - ua(t, q1 - 0.3, 0.6)); cxr, cyr = (CALC1[0] + CALC1[2]) / 2 + dx, (CALC1[1] + CALC1[3]) / 2
        hw_, hh_ = (CALC1[2] - CALC1[0]) / 2 * sc_, (CALC1[3] - CALC1[1]) / 2 * sc_
        r_ = (cxr - hw_, cyr - hh_, cxr + hw_, cyr + hh_)
        GL.calculator(c, rect=r_, top_line='25.12 ÷ 1.3', big_line='19.32307692' if t > t0 + 0.9 else '', a=ac)   # the answer appears at once, as on a real one
        cross(c, cxr, r_[3] + 110, 1.7, ua(t, ww(k, 'wrong'), 0.25) * ac)
    # ---- the chain: a bracket, thick links, one thin link, a weight that pulls it tight
    a = ua(t, q1, 0.5)
    if a > 0.01:
        c.drawLine(250, Y_FLOOR, 700, Y_FLOOR, SP((110, 130, 210), 5, 150 * a))
        _bracket(c, a)
        dt = t - tb
        if dt < 0:
            st = 7 * sm((t - (tb - 1.3)) / 1.3)                        # the thin link stretches a little under the load
            g = a * (0.35 * ua(t, q1 + 1.0, 0.6) + 0.5 * max(0, math.sin((t - (tb - 1.3)) * 9)) * (1 if t > tb - 1.3 else 0))
            GL.chain(c, pts=[(CX, Y_HOOK + 20), (CX, Y_THIN + 4)], link=32, a=a)
            GL.chain(c, pts=[(CX, Y_LOW + st), (CX, Y_RING + st + 6)], link=32, a=a)
            _thinlink(c, Y_THIN - 2, Y_LOW + 8 + st, a, 0.0, g)
            _weight(c, Y_RING + st, a)
        else:
            D = Y_FLOOR - (Y_RING + WGT_H) - 8; tl_ = math.sqrt(2 * D / G)
            fall = min(D, 0.5 * G * dt * dt)
            yr = Y_RING + 7 + fall                                     # the top of the weight's ring now
            _weight(c, yr, a, sh=0.5 + 0.5 * fall / D)
            ln = Y_RING - Y_LOW
            if dt <= tl_:
                GL.chain(c, pts=[(CX, yr - ln), (CX, yr + 6)], link=32, a=a)
            else:                                                      # the lower length falls after the weight and lies over it
                d2 = dt - tl_; v = G * tl_
                top = min(yr + 30, yr - ln + v * d2 * 0.55 + 0.5 * G * d2 * d2 * 0.55)
                GL.chain(c, hang=(CX + 2, top), length=ln, floor=yr + 52, pile_w=150, link=32, a=a)
            sw = GL.sway_at(t, tb, 26, 1.6, 1.8)
            GL.chain(c, hang=(CX, Y_HOOK + 20), length=Y_THIN - Y_HOOK - 16, sway=sw, link=32, a=a)
            c.save(); c.translate(sw, 0)
            _thinlink(c, Y_THIN - 2, Y_LOW + 8, a, sm(dt / 0.15), 0.8 * ua(t, tw, 0.3) * (1 - 0.5 * ua(t, q2, 0.6)))
            c.restore()
        # the other links are strong: a light runs down the thick links
        ts = ww(k, 'strong'); u = (t - ts) / 1.2
        if 0 < u < 1:
            yy = Y_HOOK + 30 + (Y_THIN - Y_HOOK - 60) * u
            c.drawCircle(CX, yy, 46, P((255, 244, 200), 110 * math.sin(math.pi * u), MaskFilter=K.blur(16), BlendMode=skia.BlendMode.kScreen))
        K.label(c, 'weakest link', CX - 96, Y_THIN + 50, AMBER, 46, ua(t, tw, 0.3) * a, dot=(CX - 16, Y_THIN + 34), align='right')
    # ---- a calculation: three measurements feed one answer (it stays until the first rule is named)
    tr1 = ww(k, 'one', 0, after=q3)
    am = ua(t, q2, 0.4) * (1 - ua(t, tr1 - 0.4, 0.3))
    if am > 0.01:
        tA = ww(k, 'answer'); tW = ww(k, 'weakest', 1); tM = ww(k, 'measurement'); tI = ww(k, 'went')
        ys = (250, 430, 610); ns = (4, 3, 2)
        for i in range(3):
            _mcard(c, 920, ys[i], ns[i], am * ua(t, q2 + 0.25 + 0.45 * i, 0.35), ua(t, tW, 0.3) if i == 2 else 0.0)
            K.arrow(c, (1266, ys[i] + 62), (1426, 492 + (i - 1) * 26), INK2, 6, ua(t, tA - 0.2 + 0.1 * i, 0.5), am, bend=0.0, head=20)
        aa = am * ua(t, tA, 0.35)
        panel(c, 1444, 404, 1794, 580, aa)
        tx(c, 'answer', 1619, 380, 46, CREAM, t, tA, 'semi', 'center', a=am)
        for i in range(4):
            x = 1470 + i * 78
            tile(c, x, 446, 64, 88, CREAM, aa, ghost=True)
            if i < 2:
                tile(c, x, 446, 64, 88, AMBER if i == 1 else CREAM, am * ua(t, tM + 0.15 * i, 0.3))
            else:
                tile(c, x, 446, 64, 88, NEV, am * ua(t, tI + 0.12 * (i - 2), 0.3), su=ua(t, tI + 0.3 + 0.12 * (i - 2), 0.3))
        tx(c, 'weakest measurement', 1085, 810, 50, AMBER, t, tW, 'semi', 'center', a=am)
    # ---- two rules
    if t > tr1 - 0.2:
        t1, t2 = ww(k, 'multiplying'), ww(k, 'adding')
        rulecard(c, 1080, 520, 380, 340, '× ÷', ua(t, tr1 - 0.1, 0.35), ua(t, t1 - 0.15, 0.3), 160)
        rulecard(c, 1540, 520, 380, 340, '+ −', ua(t, ww(k, 'another') - 0.1, 0.35), ua(t, t2 - 0.15, 0.3), 160)


# ================================================================== c2: multiply and divide
def _vial(c, x, base, a=1.0):
    """a small glass vial of mercury: clear glass, a dark cap, silver liquid with its bulging (convex) surface"""
    if a <= 0.01: return
    lay = layer(c, a)
    c.save(); c.translate(x, base); c.scale(1.4, 1.4); c.translate(-x, -base)
    w, h = 170, 250
    GL._shadow(c, x, base + 2, 120, 16, 0.5)
    x0, x1 = x - w / 2, x + w / 2; top = base - h
    body = skia.Path(); body.addRRect(rr(x0, top + 54, x1, base, 26))
    c.drawPath(body, P(GL.EMPTY, 150))
    c.drawRRect(rr(x - 46, top + 26, x + 46, top + 70, 8), P(GL.EMPTY, 150))
    # mercury
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    ly = base - 118
    m = skia.Path(); m.moveTo(x0, base); m.lineTo(x0, ly + 14); m.cubicTo(x0 + 6, ly - 6, x0 + 40, ly - 12, x, ly - 12)
    m.cubicTo(x1 - 40, ly - 12, x1 - 6, ly - 6, x1, ly + 14); m.lineTo(x1, base); m.close()
    c.drawPath(m, P((176, 184, 200)))
    c.drawRect(skia.Rect(x0, ly + 60, x1, base), P((132, 142, 164)))
    c.drawRRect(rr(x0 + 22, ly - 2, x0 + 84, ly + 10, 6), P((240, 244, 250), 230))
    c.restore()
    # glass rim light and the cap
    c.drawRRect(rr(x0 + 10, top + 70, x0 + 22, base - 16, 6), P(GL.WALL, 200))
    c.drawRRect(rr(x1 - 16, top + 78, x1 - 9, base - 30, 4), P(GL.WALL, 110))
    c.drawRRect(rr(x - 54, top, x + 54, top + 40, 9), P((40, 46, 78)))
    c.drawRRect(rr(x - 54, top, x + 54, top + 14, 7), P((74, 84, 128)))
    c.restore()
    if lay: c.restore()


FAINT, FAINT_A = (150, 158, 198), (214, 168, 92)        # the two "what if" lines of c2: quieter than the answer


def c2(c, t):
    k = 'c2'; t0, q1, q2, q3, q4 = cues(k, 4)
    board(c, t)
    # title: the signs first, the rule as it is said
    full = '× ÷: fewest significant figures'; tw_ = K.width(full, 54, 'xb'); x0 = W / 2 - tw_ / 2
    text(c, '× ÷', x0, 150, 54, CREAM, ua(t, t0 + 0.2, 0.4), 'xb')
    text(c, ': fewest significant figures', x0 + K.width('× ÷', 54, 'xb'), 150, 54, CREAM, ua(t, t0 + 0.2, 0.4), 'xb')   # the full title from the first frame
    # the rule as a picture (large, the whole frame): the answer keeps as many digits as the measurement with the fewest
    ao = 1 - ua(t, q1 - 0.3, 0.35)
    if ao > 0.01:
        rulecard(c, 330, 560, 400, 360, '× ÷', ua(t, t0 + 0.2, 0.4) * ao, 1.0, 170)
        tA, tS, tF = ww(k, 'answer'), ww(k, 'significant'), ww(k, 'FEWEST')
        c.save(); c.translate(640, 560); c.scale(1.22, 1.22); c.translate(-640, -487)
        _mcard(c, 700, 330, 4, ao * ua(t, tA - 0.25, 0.35)); _mcard(c, 700, 520, 3, ao * ua(t, tA - 0.05, 0.35), ua(t, tF, 0.3))
        text(c, '×', 640, 532, 80, CREAM, ao * ua(t, tA - 0.15, 0.3), 'xb', 'center')
        for i, y in enumerate((392, 582)):
            K.arrow(c, (1046, y), (1226, 474 + (i * 2 - 1) * 18), INK2, 6, ua(t, tA + 0.2, 0.5), ao, head=20)
        aa = ao * ua(t, tA, 0.35)
        panel(c, 1244, 398, 1594, 574, aa)
        text(c, 'answer', 1419, 374, 46, CREAM, aa, 'semi', 'center')
        for i in range(4):
            x = 1270 + i * 78
            tile(c, x, 440, 64, 88, CREAM, aa, ghost=True)
            if i < 3: tile(c, x, 440, 64, 88, AMBER if i == 2 else CREAM, ao * ua(t, tF + 0.1 + 0.08 * i, 0.25))
            else: tile(c, x, 440, 64, 88, NEV, ao * ua(t, tF + 0.4, 0.25), su=ua(t, tF + 0.6, 0.25))
        c.restore()
    if t < q1 - 0.1: return
    # the mercury
    av = ua(t, q1, 0.5)
    _vial(c, 300, 640, av)
    tx(c, 'mercury', 300, 718, 50, CREAM, t, ww(k, 'mercury'), 'semi', 'center')
    # the two measurements, written as they are said
    S = 130; XR = 1040; Y1, Y2 = 340, 500
    tv, td, tm_ = ww(k, 'twelve'), ww(k, 'thirteen'), ww(k, 'multiply', 1)
    tc3, tc4 = ww(k, 'three', 1), ww(k, 'four')
    xa = num(c, '12.5', XR, Y1, S, t, t0=tv, d=0.9, cols=sig('12.5', 3), align='right')
    num(c, 'mL', XR + 30, Y1, S * 0.8, t, t0=ww(k, 'milliliters'), d=0.3, col=UNIT)
    xb = num(c, '13.53', XR, Y2, S, t, t0=td, d=1.3, cols=sig('13.53', 4), align='right')
    num(c, 'g/mL', XR + 30, Y2, S * 0.8, t, t0=ww(k, 'grams'), d=0.5, col=UNIT)
    num(c, '×', 580, Y2, S, t, t0=tm_, d=0.1, col=CREAM)
    u = ua(t, tm_ + 0.5, 0.5)
    if u > 0.01: c.drawLine(570, Y2 + 64, 570 + 750 * u, Y2 + 64, SP(CREAM, 6, 230))
    # the calculator's answer, digit by digit (the sum is handwritten above it, so the display has no typed line)
    tn = [ww(k, w, n_, after=q2) for w, n_ in (('one', 0), ('sixty', 0), ('nine', 0), ('point', 0), ('one', 1), ('two', 0), ('five', 0))]
    ad = ua(t, ww(k, 'calculator') - 0.3, 0.4)
    tr = ww(k, 'three', 2)
    if ad > 0.01:
        n = sum(1 for x in tn if t >= x)
        lay = layer(c, ad)
        o = GL.calculator(c, rect=(570, 590, 1320, 780), top_line='', big_line='169.125'[:n] + '.'.join(' ' * len(q_) for q_ in '169.125'[n:].split('.')), n=n,
                          grey_from=3 if t > tr else None, strike=t > tr + 0.3, grey_a=0.7 * ua(t, tr, 0.4), strike_u=ua(t, tr + 0.3, 0.4))
        if lay: c.restore()
        if t > q4:
            pz = pulse(t, ww(k, 'digits'), 1.6)
            if pz > 0.01: glowrect(c, o['chars'][3][0] - 10, o['y'] - o['h'] * 1.2, o['chars'][-1][1] + 12, o['y'] + o['h'] * 0.2, pz, CORAL, 16)
    num(c, 'g', 1350, 752, S * 0.8, t, t0=ww(k, 'grams', 1), d=0.1, col=UNIT)
    # counting the significant figures: the same green ticks as everywhere else
    ticks(c, xa, (0, 1, 3), Y1 + 38, t, tc3 - 0.5)
    ticks(c, xb, (0, 1, 3, 4), Y2 + 38, t, tc4 - 0.65)
    LX = 1360
    tx(c, '3 significant figures', LX, Y1 - 26, 44, INK2, t, tc3, 'semi')
    tx(c, '4 significant figures', LX, Y2 - 26, 44, INK2, t, tc4, 'semi')
    glowrect(c, LX - 16, Y1 - 78, LX + K.width('3 significant figures', 44, 'semi') + 16, Y1 - 6, ua(t, tr - 0.6, 0.3) * (1 - ua(t, q4, 0.5)), AMBER, 16)
    # the reported answer
    tr2 = ww(k, 'one', 0, after=q3 + 5)
    xr = num(c, '169', 760, 950, 150, t, t0=tr2, d=0.9, cols=sig('169', 3))
    num(c, 'g', xr[-1][1] + 30, 950, 120, t, t0=ww(k, 'grams', 2), d=0.1, col=UNIT)
    hw(c, '3 significant figures', xr[-1][1] + 160, 944, 70, AMBER, t, ww(k, 'grams', 2) + 0.3, 0.8)
    # why that is fair: a volume one digit off moves the mass by more than a gram (two quiet lines)
    if t > q4 - 0.3:
        f4, s4 = ww(k, 'twelve', 1), ww(k, 'twelve', 2); ts_ = ww(k, 'shift')
        for i, (v, m, tt, cols_) in enumerate((('12.4', '167.8', f4, [FAINT, FAINT, FAINT_A, FAINT_A, FAINT_A]), ('12.6', '170.5', s4, [FAINT, FAINT_A, FAINT_A, FAINT_A, FAINT_A]))):
            y = 858 + i * 92
            xv = num(c, v, 100, y, 62, t, t0=tt, d=0.8, cols=[FAINT, FAINT, FAINT, FAINT_A])
            num(c, 'mL', xv[-1][1] + 12, y, 50, t, t0=tt + 0.8, d=0.2, col=(112, 140, 204))
            ax = xv[-1][1] + 96
            K.arrow(c, (ax, y - 20), (ax + 66, y - 20), FAINT, 5, ua(t, ts_ - 0.4 + 0.25 * i, 0.3), 1.0, head=16)
            xm = num(c, m, ax + 90, y, 62, t, t0=ts_ + 0.25 * i, d=0.5, cols=cols_)
            num(c, 'g', xm[-1][1] + 12, y, 50, t, t0=ts_ + 0.5 + 0.25 * i, d=0.1, col=(112, 140, 204))


# ================================================================== c3: add and subtract
def c3(c, t):
    k = 'c3'; t0, q1, q2, q3 = cues(k, 3)
    board(c, t)
    full = '+ −: decimal places'; tw_ = K.width(full, 54, 'xb'); x0 = W / 2 - tw_ / 2
    text(c, '+ −', x0, 150, 54, CREAM, ua(t, t0 + 0.1, 0.4), 'xb')
    tdp = ww(k, 'decimal')
    text(c, ': decimal places', x0 + K.width('+ −', 54, 'xb'), 150, 54, CREAM, ua(t, t0 + 0.1, 0.4), 'xb')
    rulecard(c, 280, 560, 320, 290, '+ −', ua(t, t0 + 0.1, 0.4), 1.0, 132)
    # the place columns: hundreds, tens, ones, the point, tenths, hundredths
    S = 160; CW = 104; X0 = 640
    colx = [X0, X0 + CW, X0 + 2 * CW, X0 + 3 * CW + CW * 0.46, X0 + 4 * CW + CW * 0.46]          # left edge of each digit column
    R1, R2, R3 = 420, 600, 850
    ag = ua(t, t0 + 0.3, 0.5)                                          # the column grid is there from the start
    for i, x in enumerate(colx):
        for y in (R1, R2):
            c.drawRRect(rr(x + 6, y - 128, x + CW - 6, y + 26, 14), SP((120, 140, 210), 2.5, 110 * ag))
    # the decimal places light as they are named
    tt_, th_ = ww(k, 'tenths'), ww(k, 'hundredths')
    adp = ua(t, tdp, 0.5) * (1 - ua(t, q1 + 0.2, 0.6))
    for i in (3, 4):
        c.drawRRect(rr(colx[i] + 2, R1 - 140, colx[i] + CW - 2, R2 + 38, 16), P(AMBER, 44 * adp))
    at = ua(t, tt_, 0.4)
    c.drawRRect(rr(colx[3] + 2, R1 - 140, colx[3] + CW - 2, R3 + 38, 16), P(AMBER, 44 * at))
    ah = ua(t, th_, 0.4)
    c.drawRRect(rr(colx[4] + 2, R1 - 140, colx[4] + CW - 2, R3 + 38, 16), P(DIMZ, 50 * ah))
    K.label(c, 'tenths', colx[3] - 30, 246, AMBER, 44, at, dot=(colx[3] + CW / 2, R1 - 142), align='right')
    K.label(c, 'hundredths', colx[4] + CW + 44, 246, CREAM, 44, ah, dot=(colx[4] + CW / 2, R1 - 142))
    # 105.2 g
    w1 = [ww(k, 'one', 0, after=q1), ww(k, 'hundred', 0, after=q1), ww(k, 'five', 0, after=q1), ww(k, 'point', 0, after=q1), ww(k, 'two', 0, after=q1)]
    pre = ua(t, t0 + 0.4, 0.5)                                         # the two masses wait, dim, in their columns from the start
    w2_ = ww(k, 'one', 0, after=ww(k, 'second'))
    if t < w1[0] - 0.05 and pre > 0.01: num(c, '105.2', X0, R1, S, 1e9, t0=0, d=0.1, cols=sig('105.2', 4), cell=CW, a=0.42 * pre)
    if t < w2_ - 0.05 and pre > 0.01: num(c, '1.37', colx[2], R2, S, 1e9, t0=0, d=0.1, cols=sig('1.37', 3), cell=CW, a=0.42 * pre)
    num(c, '105.2', X0, R1, S, t, times=w1, cols=sig('105.2', 4), cell=CW)
    num(c, 'g', colx[4] + CW + 30, R1, S * 0.8, t, t0=ww(k, 'grams'), d=0.1, col=UNIT)
    # 1.37 g
    tsec = ww(k, 'second')
    w2 = [ww(k, 'one', 0, after=tsec), ww(k, 'point', 0, after=tsec), ww(k, 'three', 0, after=tsec), ww(k, 'seven', 0, after=tsec)]
    num(c, '1.37', colx[2], R2, S, t, times=w2, cols=sig('1.37', 3), cell=CW)
    num(c, 'g', colx[4] + CW + 30, R2, S * 0.8, t, t0=ww(k, 'grams', 1), d=0.1, col=UNIT)
    # add them
    tadd = ww(k, 'Add', 0, after=q1)
    num(c, '+', X0 - 140, R2, S, t, t0=tadd, d=0.1)
    u = ua(t, tadd + 0.2, 0.5)
    if u > 0.01: c.drawLine(X0 - 150, R2 + 70, X0 - 150 + (colx[4] + CW + 170 - X0 + 150) * u, R2 + 70, SP(CREAM, 6, 230))
    tsay = ww(k, 'says')
    w3 = [ww(k, 'one', 0, after=tsay), ww(k, 'hundred', 0, after=tsay), ww(k, 'six', 0, after=tsay), ww(k, 'point', 0, after=tsay), ww(k, 'five', 0, after=tsay), ww(k, 'seven', 0, after=tsay)]
    tsum = ww(k, 'sum')
    ug = ua(t, tsum - 0.3, 0.4)
    sc = sig('106.57', 4)
    sc[5] = tuple(CREAM[i] + (NEV[i] - CREAM[i]) * ug for i in range(3))
    sc[4] = tuple(CREAM[i] + (AMBER[i] - CREAM[i]) * ua(t, q3, 0.4) for i in range(3))
    xs = num(c, '106.57', X0, R3, S, t, times=w3, cols=sc, cell=CW)
    strike(c, xs[5][0] + 8, xs[5][1] - 8, R3, S, ua(t, tsum, 0.35), w=8)
    # nobody knows the hundredths digit of 105.2
    num(c, '?', colx[4] + CW / 2, R1, S * 0.9, t, t0=th_, d=0.1, col=AMBER, align='center')
    # the answer stops at the tenths place
    tst = ww(k, 'stops'); u = ua(t, tst, 0.5)
    if u > 0.01:
        xcut = colx[4] + 1
        c.drawLine(xcut, R1 - 150, xcut, R1 - 150 + (R3 + 54 - R1 + 150) * u, SP(AMBER, 6, 240))
    tans = ww(k, 'one', 0, after=q3 + 2)
    aa = ua(t, tans - 0.4, 0.4)
    ae = ua(t, ww(k, 'different') + 0.4, 0.5) * (1 - aa)            # the place the answer will go waits as an empty outline
    panel(c, 1390, R3 - 150, 1830, R3 + 50, aa)
    K.arrow(c, (colx[4] + CW + 40, R3 - 50), (1376, R3 - 50), INK2, 7, ua(t, tans - 0.4, 0.4), 1.0, head=22)
    wa = [ww(k, w, 0, after=q3 + 2) for w in ('one', 'hundred', 'six', 'point', 'six', 'six')]
    wa[4] = ww(k, 'six', 1, after=q3 + 2)
    xa = num(c, '106.6', 1416, R3 - 12, 112, t, times=wa[:5], cols=sig('106.6', 4))
    num(c, 'g', xa[-1][1] + 20, R3 - 12, 92, t, t0=ww(k, 'grams', 2), d=0.1, col=UNIT)


# ================================================================== cx: exact numbers
def cx(c, t):
    k = 'cx'; t0, q1, q2, q3 = cues(k, 3)
    board(c, t)
    title(c, 'Exact numbers', t, t0 + 0.1)
    # counted: twelve test tubes
    ar = ua(t, t0 + 0.4, 0.6)
    lay = layer(c, ar)
    xs = GL.rack(c, 540, 540, 1.12)
    if lay: c.restore()
    tcn = ww(k, 'count')
    yd = 540 - 234 * 1.12 - 34
    for i, x in enumerate(xs):
        u = ua(t, tcn + i * 0.085, 0.18)
        if u > 0.01:
            c.drawCircle(x, yd, 11 * (0.6 + 0.4 * u), P(ACC, 255 * u))
            c.drawCircle(x, yd, 11 * (0.6 + 0.4 * u), SP(CREAM, 2.5, 200 * u))
    te = ww(k, 'exactly'); t12 = ww(k, 'twelve', 1)
    xn = num(c, '12', 1110, 470, 210, t, t0=t12, d=0.3, cols=[CREAM, CREAM])
    hw(c, 'exactly', xn[-1][1] + 40, 460, 120, UNIT, t, te, 0.6)
    # defined: one liter
    tl_, tml = ww(k, 'one', 0, after=q2), ww(k, 'one', 1, after=q2)
    X = 250; Y = 730
    xa = num(c, '1', X, Y, 140, t, t0=tl_, d=0.1)
    xu = num(c, 'L', xa[-1][1] + 20, Y, 118, t, t0=ww(k, 'liter'), d=0.1, col=UNIT)
    xe = num(c, '=', xu[-1][1] + 36, Y, 140, t, t0=ww(k, 'is', 0, after=q2), d=0.1)
    xb = num(c, '1000', xe[-1][1] + 36, Y, 140, t, t0=tml, d=0.7)
    xm = num(c, 'mL', xb[-1][1] + 20, Y, 118, t, t0=ww(k, 'milliliters'), d=0.25, col=UNIT)
    hw(c, 'exactly', xm[-1][1] + 70, Y - 8, 120, UNIT, t, ww(k, 'exactly', 1), 0.6)
    # no doubtful digit: every digit is certain
    tnd = ww(k, 'doubtful')
    p1 = pulse(t, tnd, 1.2)
    if p1 > 0.01:
        glowrect(c, xn[0][0] - 16, 310, xn[-1][1] + 16, 500, p1, CREAM, 20)
        glowrect(c, xb[0][0] - 16, Y - 124, xb[-1][1] + 16, Y + 30, p1, CREAM, 20)
    # the two kinds of number (the first is named in the first sentence)
    tnv = ww(k, 'never'); tsk = ww(k, 'skip'); tme = ww(k, 'measured', 1)
    a1 = ua(t, tnv - 0.1, 0.4); a2 = ua(t, tme - 0.2, 0.4)
    if a1 > 0.01:
        panel(c, 120, 810, 930, 950, a1, edge=ACC)
        glowrect(c, 120, 810, 930, 950, pulse(t, tsk, 1.4), ACC, 24)
        for i in range(3): tile(c, 152 + i * 56, 844, 46, 68, CREAM, a1)
        text(c, 'exact: never limits', 350, 898, 54, CREAM, a1, 'xb')
    if a2 > 0.01:
        panel(c, 990, 810, 1800, 950, a2, edge=AMBER)
        for i in range(3): tile(c, 1022 + i * 56, 844, 46, 68, AMBER if i == 2 else CREAM, a2)
        text(c, 'measured: limits', 1220, 898, 54, AMBER, a2, 'xb')


# ================================================================== c4: round once, at the end
C4CALC = (110, 500, 930, 800)


def c4(c, t):
    k = 'c4'; t0, q1, q2, q3, q4 = cues(k, 4)
    board(c, t)
    # ---- a two step calculation (a subtraction, then a division, like Nia's), rounded too soon between the steps
    tn1 = ww(k, 'one', 0, after=q2 + 2)
    ai = 1 - ua(t, tn1 - 0.6, 0.4)
    if ai > 0.01:
        ts2 = ww(k, 'step'); trd = ww(k, 'round')
        rulecard(c, 480, 560, 400, 360, '−', ai * ua(t, t0 + 0.15, 0.4), 1.0, 220)
        rulecard(c, 1440, 560, 400, 360, '÷', ai * ua(t, ts2 + 0.2, 0.4), 1.0, 220)
        K.arrow(c, (710, 560), (1210, 560), INK2, 9, ua(t, ts2 + 0.4, 0.5), ai, head=30)
        ar = ai * ua(t, trd, 0.3)
        if ar > 0.01:
            c.drawCircle(960, 560, 74, P((16, 20, 48), 255 * ar))
            cross(c, 960, 560, 1.6, ar)
            text(c, 'rounded too soon', 960, 720, 56, CORAL, ar, 'semi', 'center')
    # ---- the habit (the board's title)
    tro = ww(k, 'round', 1)
    title(c, 'Round once, at the end', t, t0 + 0.1)
    if t < tn1 - 0.5: return
    # ---- the three numbers
    S = 104
    line(c, [('1.4', sig('1.4', 2), ww(k, 'one', 0, after=q2 + 2), 0.3), ('×', INK2, ww(k, 'two', 0, after=q2 + 2) - 0.25, 0.1),
             ('2.6', sig('2.6', 2), ww(k, 'two', 0, after=q2 + 2), 0.3), ('×', INK2, ww(k, 'two', 1, after=q2 + 2) - 0.2, 0.1),
             ('2.4', sig('2.4', 2), ww(k, 'two', 1, after=q2 + 2), 0.3)], W / 2, 330, S, t, align='center')
    S2 = 76
    # ---- left: round after the first step (its frame is there from the start, so the board is never half empty)
    tl0 = ww(k, 'If'); al = ua(t, tl0, 0.4) * (1 - ua(t, q4 - 0.2, 0.5))
    a0 = ua(t, tn1 - 0.2, 0.5)
    if al > 0.01:
        panel(c, 110, 410, 930, 930, al, edge=CORAL)
        text(c, 'round after the first step', 520, 480, 46, CORAL, al, 'semi', 'center')
        tf = ww(k, 'first'); te = ww(k, 'end', 1); t86 = ww(k, 'eight')
        r1 = line(c, [('1.4 × 2.6 =', CREAM, tl0 + 0.3, 0.5), ('3.64', [CREAM, CREAM, AMBER, NEV], tl0 + 0.8, 0.3)], 180, 590, S2, t, al)
        strike(c, r1[1][3][0], r1[1][3][1], 590, S2, ua(t, tf, 0.25), al)
        r2 = line(c, [('3.6', sig('3.6', 2), tf + 0.3, 0.2), ('× 2.4 =', CREAM, te - 0.1, 0.3), ('8.64', [CREAM, CREAM, AMBER, NEV], te + 0.25, 0.25)], 180, 700, S2, t, al)
        strike(c, r2[2][3][0], r2[2][3][1], 700, S2, ua(t, t86 - 0.15, 0.2), al)
        xr = num(c, '8.6', 180, 860, 130, t, t0=t86, d=0.5, cols=sig('8.6', 2), a=al)
        cross(c, xr[-1][1] + 90, 818, 1.3, ua(t, ww(k, 'right'), 0.3) * al)
    # ---- right: keep every digit, round at the end
    if t > q3 - 0.2:
        ar = ua(t, q3, 0.4)
        panel(c, 990, 410, 1810, 930, ar, edge=GREEN)
        tre = ww(k, 'round', 3); t87 = ww(k, 'eight', 1); tk = ww(k, 'keep')
        text(c, 'round at the end', 1400, 480, 46, GREEN, ua(t, tre, 0.35), 'semi', 'center')
        r1 = line(c, [('1.4 × 2.6 =', CREAM, tk - 0.2, 0.4), ('3.64', [CREAM, CREAM, AMBER, (196, 190, 172)], tk + 0.2, 0.3)], 1060, 590, S2, t, ar)
        r2 = line(c, [('3.64', [CREAM, CREAM, AMBER, (196, 190, 172)], tk + 0.7, 0.3), ('× 2.4 =', CREAM, tk + 1.0, 0.3), ('8.736', [CREAM, CREAM, AMBER, NEV, NEV], tk + 1.4, 0.4)], 1060, 700, S2, t, ar)
        strike(c, r2[2][3][0], r2[2][4][1], 700, S2, ua(t, tre + 0.4, 0.3), ar)
        xr = num(c, '8.7', 1040, 860, 130, t, t0=t87, d=0.5, cols=sig('8.7', 2), a=ar)
        check(c, xr[-1][1] + 70, 822, 1.2, ua(t, ww(k, 'right'), 0.3) * ar)
        # the digits each step has earned
        tx_, te_ = ww(k, 'extra'), ww(k, 'earned')
        if t > q4:
            for rr_, y in ((r1[1], 590), (r2[0], 700)):
                mk.underline(c, rr_[0][0], rr_[2][1], y + 22, ua(t, ww(k, 'significant') - 0.3, 0.4), CREAM)
                glowrect(c, rr_[3][0] - 6, y - 70, rr_[3][1] + 6, y + 14, pulse(t, tx_, 1.4), CREAM, 12)
            lx = xr[-1][1] + 140
            text(c, '2 significant figures', lx, 826, 40, CREAM, ua(t, ww(k, 'significant'), 0.4), 'semi')
            text(c, 'earned', lx, 880, 40, CREAM, ua(t, te_, 0.3), 'semi')
    # ---- the calculator keeps the extra digits: its display, large, where the wrong way was
    if t > q4 - 0.2:
        a4 = ua(t, q4 + 0.2, 0.5); tx_ = ww(k, 'extra')
        r4 = GL.calculator(c, rect=C4CALC, top_line='1.4 × 2.6 × 2.4', big_line='8.736', a=a4)
        ux = ua(t, tx_, 0.4)                                            # the extra digits are kept, not reported: a light blue frame (amber means the estimated digit)
        if ux > 0.01 and len(r4['chars']) >= 5:
            h4 = r4['h']; xa_, xb_ = r4['chars'][3][0] - h4 * 0.02, r4['chars'][4][1] + h4 * 0.16
            c.drawRRect(rr(xa_, r4['y'] - h4 * 1.16, xb_, r4['y'] + h4 * 0.16, h4 * 0.12), SP((110, 150, 235), 6, 255 * ux * a4))
        tx(c, 'extra digits', 520, 890, 54, (150, 186, 246), t, tx_, 'semi', 'center')


# ================================================================== c5: the AP exam (our own drawing of a scoring sheet)
def _sheet(c, a):
    lay = layer(c, a)
    soft_shadow(c, 960, 930, 1300, 40, 130, 18)
    c.drawRRect(rr(300, 232, 1620, 926, 18), P(PAPER2))
    c.drawRRect(rr(300, 226, 1620, 918, 18), P(PAPER))
    c.drawRRect(rr(300, 226, 1620, 330, 18), P(ACC)); c.drawRect(skia.Rect(300, 300, 1620, 330), P(ACC))
    return lay


TH_S, TH_Y = 1.5, 830


def _thermo(c, x, temp, a):
    """glass.thermometer read as 1 degree per mark from 0 at its lowest mark, with our own numbers beside the long marks"""
    GL.thermometer(c, x, TH_Y, TH_S, frac=(10 + 10 * temp) / 340.0)
    for v in (0, 10, 20, 30):                                  # no dash beside a number (it read as a minus sign)
        y = TH_Y + (-60 - 10 * v) * TH_S
        text(c, str(v), x + 30, y + 14, 40, INK2, 1.0, 'semi')


def c5(c, t):
    k = 'c5'; t0, q1, q2, q3 = cues(k, 3)
    board(c, t)
    theat = ww(k, 'heat')                    # the sheet stays until the heat calculation is named
    text(c, 'How strict is the AP exam?', W / 2, 150, 54, CREAM, ua(t, t0 + 0.3, 0.4) * (1 - ua(t, theat - 0.4, 0.3)), 'xb', 'center')
    text(c, 'A heat calculation from lab data', W / 2, 150, 54, CREAM, ua(t, theat - 0.1, 0.4), 'xb', 'center')
    ash = ua(t, t0 + 0.5, 0.5) * (1 - ua(t, theat - 0.4, 0.3))
    if ash > 0.01:
        lay = _sheet(c, ash)
        text(c, 'calculation points', 350, 296, 48, CREAM, ua(t, ww(k, 'calculation'), 0.4), 'xb')
        tval = ww(k, 'value'); tsome = ww(k, 'some'); tsf = ww(k, 'exactly'); twh = ww(k, 'doesn\'t')
        ys = [430, 560, 690, 820]
        aq = ua(t, twh, 0.5)
        for i, y in enumerate(ys):
            if i > 0: c.drawLine(350, y - 78, 1570, y - 78, SP((196, 186, 160), 3))
            ti = q1 + 0.3 + i * 0.35
            ap = ua(t, ti, 0.3)
            special = (i == 2)
            hl = ua(t, tsome, 0.4) if special else 0.0
            if hl > 0.01:                                             # this row stays lit: it is the whole message of the beat
                c.drawRRect(rr(330, y - 66, 1590, y + 36, 14), P(AMBER, 170 * hl))
            # the point marker
            c.drawCircle(392, y - 16, 27, P(tuple(PAPER[j] + ((230, 150, 30)[j] - PAPER[j]) * hl for j in range(3)), 255 * ap))
            c.drawCircle(392, y - 16, 27, SP(INK, 5, 255 * ap))
            text(c, '?', 392, y + 2, 46, INK if special else (196, 110, 10), aq * ua(t, twh + 0.25 * i, 0.3), 'xb', 'center')
            av = ua(t, tval - 0.9 + i * 0.3, 0.3)
            text(c, 'right value', 450, y, 54, INK, av, 'semi')
            if special:
                text(c, '+ right number of significant figures', 450 + K.width('right value ', 54, 'semi'), y, 46, (16, 22, 56), ua(t, tsf, 0.5), 'xb')
            else:
                check(c, 1510, y - 14, 0.9, ua(t, tval - 0.6 + i * 0.3, 0.3), (40, 150, 84))
        if lay: c.restore()
    # ---- two temperatures are subtracted first
    if t > theat - 0.2:
        a3 = ua(t, theat - 0.1, 0.4)
        lay = layer(c, a3)
        _thermo(c, 190, 23.8, a3); _thermo(c, 370, 21.3, a3)
        if lay: c.restore()
        ttw = ww(k, 'two', 1); tsub = ww(k, 'subtracted'); S = 100
        r = line(c, [('23.8', sig('23.8', 3), ttw, 0.4), ('°C', UNIT, ttw + 0.35, 0.15), ('−', CREAM, tsub, 0.1), ('21.3', sig('21.3', 3), ttw + 0.5, 0.4), ('°C', UNIT, ttw + 0.85, 0.15),
                     ('=', CREAM, tsub + 0.4, 0.1), ('2.5', sig('2.5', 2), tsub + 0.6, 0.3), ('°C', UNIT, tsub + 0.9, 0.15)], 560, 420, S, t)
        tf = ww(k, 'first')
        tx(c, '2 significant figures', (r[6][0][0] + r[7][-1][1]) / 2, 520, 44, CREAM, t, tf, 'semi', 'center')
        mk.underline(c, r[6][0][0], r[6][-1][1], 442, ua(t, tf - 0.2, 0.4), CREAM)
        # the same trap
        ttr = ww(k, 'same'); S2 = 76
        an = ua(t, ttr - 0.2, 0.4)
        panel(c, 540, 600, 1640, 760, an)
        line(c, [('51.3', sig('51.3', 3), ttr, 0.3), ('mL', UNIT, ttr + 0.25, 0.15), ('−', CREAM, ttr + 0.4, 0.1), ('50.0', sig('50.0', 3), ttr + 0.5, 0.3), ('mL', UNIT, ttr + 0.75, 0.15),
                 ('=', CREAM, ww(k, 'Nia'), 0.1), ('1.3', sig('1.3', 2), ww(k, 'Nia') + 0.2, 0.3), ('mL', UNIT, ww(k, 'Nia') + 0.45, 0.15)], 1090, 706, S2, t, align='center')
        hw(c, 'report only the digits your measurements earned', W / 2 + 60, 950, 68, AMBER, t, ww(k, 'report'), 2.6, 'center')


# ================================================================== rc: the recap
def rc(c, t):
    k = 'rc'; t0, q1, q2, q3, q4 = cues(k, 4)
    board(c, t)
    title(c, 'Significant figures', t, t0 + 0.2)
    Y1, Y2, Y3, Y4 = 320, 500, 690, 900
    lightbar(c, t, Y1, q1, q2, 140, 1780, 150)
    lightbar(c, t, Y2, q2, q3, 140, 1780, 150)
    lightbar(c, t, Y3, q3, q4, 140, 1780, 170)
    lightbar(c, t, Y4, q4, q4 + 60, 140, 1780, 150)
    # 1: certain digits plus one estimated digit
    tc, te, ts = ww(k, 'certain'), ww(k, 'estimate'), ww(k, 'significant')
    xs = num(c, '51.3', 240, Y1, 124, t, t0=q1 + 0.2, d=0.5, cols=[CREAM, CREAM, CREAM, tuple(CREAM[i] + (AMBER[i] - CREAM[i]) * ua(t, te - 0.4, 0.4) for i in range(3))])
    mk.underline(c, xs[0][0], xs[1][1], Y1 + 24, ua(t, tc - 0.2, 0.4), CREAM)
    mk.underline(c, xs[3][0], xs[3][1], Y1 + 24, ua(t, te - 0.2, 0.4), AMBER)
    tx(c, 'certain', 560, Y1 - 14, 54, CREAM, t, tc, 'semi')
    tx(c, '+', 790, Y1 - 14, 54, INK2, t, ww(k, 'plus'), 'semi')
    tx(c, 'one estimated', 850, Y1 - 14, 54, AMBER, t, te - 0.9, 'semi')
    tx(c, '= all significant', 1260, Y1 - 14, 54, CREAM, t, ts - 0.6, 'xb')
    # 2: the zeros
    tf, tm, tend, tdp = ww(k, 'front'), ww(k, 'middle'), ww(k, 'end'), ww(k, 'decimal')
    S = 100
    xa = num(c, '0.0025', 240, Y2, S, t, t0=q2 + 0.1, d=0.4, cols=[DIMZ, DIMZ, DIMZ, DIMZ, CREAM, AMBER])
    for i in (0, 2, 3):
        glowrect(c, xa[i][0] - 2, Y2 - 82, xa[i][1] + 2, Y2 + 14, ua(t, tf, 0.3) * (1 - ua(t, q3, 0.5)), DIMZ, 12)
    cross(c, xa[-1][1] + 56, Y2 - 34, 0.7, ua(t, ww(k, 'never'), 0.3))
    xb = num(c, '1.008', 820, Y2, S, t, t0=tm - 0.9, d=0.4, cols=[CREAM, CREAM, CREAM, CREAM, AMBER])
    for i in (2, 3):
        glowrect(c, xb[i][0] - 2, Y2 - 82, xb[i][1] + 2, Y2 + 14, ua(t, ww(k, 'always'), 0.3), GREEN, 12)
    check(c, xb[-1][1] + 60, Y2 - 34, 0.8, ua(t, ww(k, 'always') + 0.2, 0.3))
    u = ua(t, tdp, 0.4)
    pc = tuple(CREAM[i] + (AMBER[i] - CREAM[i]) * u for i in range(3))
    xc = num(c, '50.0', 1330, Y2, S, t, t0=tend - 0.9, d=0.4, cols=[CREAM, CREAM, pc, AMBER])
    if u > 0.01:                                                      # the decimal point: lit amber with a small pointer under it (no ring over the zeros)
        px = (xc[2][0] + xc[2][1]) / 2
        K.glow(c, px, Y2 - 6, 26, AMBER, 0.9 * u)
        p = skia.Path(); p.moveTo(px, Y2 + 12); p.lineTo(px - 11, Y2 + 32); p.lineTo(px + 11, Y2 + 32); p.close()
        c.drawPath(p, P(AMBER, 255 * u))
    check(c, xc[-1][1] + 60, Y2 - 34, 0.8, ua(t, tdp + 0.4, 0.3))
    # 3: the two rules and the exact numbers
    tmu, tfs, tad, tfd, tex = ww(k, 'multiply'), ww(k, 'fewest'), ww(k, 'Adding'), ww(k, 'fewest', 1), ww(k, 'Exact')
    rulecard(c, 245, Y3 - 30, 160, 130, '× ÷', ua(t, tmu, 0.3), 1.0, 62)
    tx(c, 'fewest', 350, Y3 - 44, 44, CREAM, t, tfs, 'semi'); tx(c, 'significant figures', 350, Y3 + 10, 44, CREAM, t, tfs + 0.6, 'semi')
    rulecard(c, 885, Y3 - 30, 160, 130, '+ −', ua(t, tad, 0.3), 1.0, 62)
    tx(c, 'fewest', 990, Y3 - 44, 44, CREAM, t, tfd, 'semi'); tx(c, 'decimal places', 990, Y3 + 10, 44, CREAM, t, tfd + 0.4, 'semi')
    ae = ua(t, tex, 0.4)
    if ae > 0.01:
        panel(c, 1390, Y3 - 96, 1760, Y3 + 36, ae, edge=ACC)
        text(c, 'exact numbers', 1575, Y3 - 44, 44, CREAM, ae, 'semi', 'center')
        text(c, 'never limit', 1575, Y3 + 10, 44, CREAM, ae * ua(t, ww(k, 'never', 1), 0.3), 'semi', 'center')
    # 4: round once, at the end
    hw(c, 'round once, at the end', W / 2, Y4, 88, AMBER, t, ww(k, 'round'), 1.8, 'center')


SCENES = {'c1': c1, 'c2': c2, 'c3': c3, 'cx': cx, 'c4': c4, 'c5': c5, 'rc': rc}
