"""Teaching boards, part A of yt-apbio-03-carbohydrates: promise, why, m1 to m4 (single sugars), g1 to g3 (joining).
The one navy board, never zooms. Every sugar, chain, water molecule and enzyme is drawn by sugar.py; the foods, the
cell and the digestive tract come from objects_a.py. Everything appears on the word it is spoken.

Reusable (import boards_a as A):
  A.head(c, s, t, t0, t1=None)              the board title (top centre, cream 54 xb)
  A.fml(c, x, y, size, col, us, ...)        a handwritten formula with real subscripts (C6H12O6), part by part
  A.callout(c, t, tw, s, anchor, x, y, ...) a label with a leader line to a point
  A.wat(c, x, y, s, t, i, target, pull, a)  one living water molecule that can turn a hydrogen toward a target
  A.GALC                                    PLAN's galactose pink; A.sugar_cols() swaps it into sugar.py while drawing
"""
import math
from contextlib import contextmanager
import numpy as np
import skia
import kit as K
import sugar as S
import objects_a as O
from kit import P, SP, sm, W, H, text, chip, AMBER, CORAL, GREEN, CREAM, INK2, NAVY
from base import Bt, cue, ua, board, title, cues, tx, hw, ww, pulse, panel, check, cross, tag
from fin import rr, poly, mixc, glow

WHITE = (255, 255, 255)
GALC = (240, 150, 190)         # PLAN.md: the galactose ring is pink (sugar.py still has a sky blue, which reads as water)
HL = (255, 255, 255)           # a plain hydroxyl being pointed at (amber and teal are kept for carbon 1)
ACC = S.GLU                    # AP Bio green
WBLUE = mixc(S.WATER, WHITE, 0.35)


def lerp(a, b, u):
    return a + (b - a) * u


@contextmanager
def sugar_cols(**kw):
    """draw with some of sugar.py's colour constants swapped (GAL = PLAN pink always; e.g. ALPHA=S.BRIDGE for the coral
    bridges of g2 and g3), then put them back"""
    kw.setdefault('GAL', GALC)
    old = {k: getattr(S, k) for k in kw}
    for k, v in kw.items(): setattr(S, k, v)
    try:
        yield
    finally:
        for k, v in old.items(): setattr(S, k, v)


def head(c, s, t, t0, t1=None, col=CREAM):
    """the board title (top centre, cream 54 xb); t1: it gives way to the next title"""
    a = sm((t - t0) / 0.4) * (1 - sm((t - t1) / 0.35) if t1 is not None else 1)
    text(c, s, W / 2, 150, 54, col, a, 'xb', 'center')


def head2(c, key, rest, t, t0, t1, col=ACC):
    """a title in two parts, 'key' on its word and '= rest' on its own word, centred as one line"""
    w1 = K.width(key + ' ', 54, 'xb'); w2 = K.width(rest, 54, 'xb'); x = W / 2 - (w1 + w2) / 2
    text(c, key, x, 150, 54, col, sm((t - t0) / 0.4), 'xb')
    text(c, rest, x + w1, 150, 54, CREAM, sm((t - t1) / 0.4), 'xb')


def fml(c, x, y, size, col, us, parts=(('C', '6'), ('H', '12'), ('O', '6')), a=1.0, align='left', cols=None):
    """a handwritten formula with real subscripts. us = reveal 0..1 of each part (or one number for all).
    Returns [(x_left, x_sub_centre, x_right)] of the parts."""
    f = K.font('hand', size); fs = K.font('hand', size * 0.58)
    ws = [(f.measureText(p), fs.measureText(n) if n else 0) for p, n in parts]
    tot = sum(w1 + w2 + size * 0.06 for w1, w2 in ws)
    if align == 'center': x -= tot / 2
    elif align == 'right': x -= tot
    if not isinstance(us, (list, tuple)):          # one reveal for the whole formula, left to right
        acc = 0.0; uu = []
        for w1, w2 in ws:
            wp = w1 + w2 + size * 0.06; uu.append(min(1.0, max(0.0, (us * tot - acc) / wp))); acc += wp
        us = uu
    out = []; cx = x
    for i, ((p, n), (w1, w2)) in enumerate(zip(parts, ws)):
        u = us[i]; w = w1 + w2
        out.append((cx, cx + w1 + w2 / 2, cx + w))
        if u > 0.001 and a > 0.01:
            cc = cols[i] if cols else col
            c.save(); c.clipRect(skia.Rect(cx - 4, y - size * 1.2, cx + (w + 6) * u, y + size * 0.6))
            c.drawString(p, cx, y, f, P(cc, 255 * a))
            if n: c.drawString(n, cx + w1 + 1, y + size * 0.24, fs, P(cc, 255 * a))
            c.restore()
        cx += w + size * 0.06
    return out


def fml_w(size, parts=(('C', '6'), ('H', '12'), ('O', '6'))):
    f = K.font('hand', size); fs = K.font('hand', size * 0.58)
    return sum(f.measureText(p) + (fs.measureText(n) if n else 0) + size * 0.06 for p, n in parts)


def callout(c, t, tw, s, anchor, x, y, side=1, size=44, col=CREAM, a=1.0, kind='semi', dot=AMBER):
    """a label with a leader line to a point; side = +1 label to the right of x, -1 it ends at x, 0 centred on x"""
    u = ua(t, tw - 0.1, 0.4)
    if u <= 0.01 or a <= 0.01: return
    ax, ay = anchor
    w = K.width(s, size, kind)
    ex = x - 16 if side > 0 else (x + 16 if side < 0 else x)
    ey = y - size * 0.32 if side != 0 else (y - size * 1.0 if ay < y else y + size * 0.4)
    c.drawLine(ax, ay, lerp(ax, ex, u), lerp(ay, ey, u), SP(INK2, 3.5, 220 * a))
    c.drawCircle(ax, ay, 10, P(NAVY, 255 * a * u)); c.drawCircle(ax, ay, 6.5, P(dot, 255 * a * u))
    al = 'left' if side > 0 else ('right' if side < 0 else 'center')
    tx(c, s, x, y, size, col, t, tw, kind, al, a=a)


def wat(c, x, y, s, t, i, target=None, pull=0.0, a=1.0, face='H'):
    """one living water molecule: it jiggles and turns slowly; with a target it turns one hydrogen (face 'H') or its
    oxygen (face 'O') toward that point as pull goes 0 -> 1"""
    if a <= 0.01: return
    x += 5 * math.sin(t * 1.3 + i * 2.1); y += 5 * math.cos(t * 1.1 + i * 1.7)
    rot = (i * 67) % 360 + 22 * math.sin(t * 0.6 + i)
    if target is not None and pull > 0.001:
        ang = math.degrees(math.atan2(target[1] - y, target[0] - x))
        rt = ang - 90 - 52.25 if face == 'H' else ang + 90
        d = (rt - rot + 180) % 360 - 180
        rot = rot + d * sm(pull) + 5 * math.sin(t * 2.2 + i) * pull
    S.water(c, x, y, s, rot, a)


def soft_ring(c, x, y, rx, ry, col, a):
    """a soft glow behind something being pointed at"""
    if a > 0.01:
        c.drawOval(skia.Rect(x - rx, y - ry, x + rx, y + ry), P(col, 90 * a, MaskFilter=K.blur(min(rx, ry) * 0.45), BlendMode=skia.BlendMode.kScreen))


def breathe(t, k=0.0, amp=1.0, sp=1.0):
    return amp * math.sin(t * 1.25 * sp + k)


def lit_of(pairs):
    """{name: (colour, strength)} without the zero entries"""
    return {n: (col, st) for n, col, st in pairs if st > 0.01}


def cut_alpha(c, x, y, s, n, ci, u, a=1.0, lit=None):
    """an alpha chain of n tokens centred on (x, y); u > 0: it is cut after ring ci and the two pieces move apart"""
    p = S.PITCH_A * s
    if u <= 0.001:
        return S.chain_alpha(c, x, y, s, n, a=a, lit_bond=lit)
    d = 40 * s * sm(u)
    xl = x + (ci / 2 - (n - 1) / 2) * p - d; xr = x + ((ci + n) / 2 - (n - 1) / 2) * p + d
    S.chain_alpha(c, xl, y, s, ci + 1, a=a); S.chain_alpha(c, xr, y, s, n - ci - 1, a=a)


# ---------------------------------------------------------------- promise: three sizes, and the question

def promise(c, t):
    k = 'promise'; t0, c1, c2, c3, c4 = cues(k, 4)
    board(c, t); head(c, 'By the end', t, t0 - 1)
    hw(c, 'three sizes', W / 2 - K.width('three sizes', 56, 'hand') / 2, 240, 56, INK2, t, ww(k, 'three'), 0.7)
    ts, td, tg = ww(k, 'single'), ww(k, 'double'), ww(k, 'giant')
    X1, X2, X3, Y = 320, 850, 1450, 410
    g = ua(t, t0 + 0.25, 0.5)
    c.save(); c.translate(0, 150 * (1 - ua(t, c4 - 1.0, 0.9)))       # the three sizes sit mid frame until the question needs the room
    for i, (xx, tw) in enumerate(((X1, ts), (X2, td), (X3, tg))):
        soft_ring(c, xx, Y, (190, 270, 380)[i], 130, ACC, 0.55 * pulse(t, tw - 0.1, 1.4))
    a1 = g * (0.62 + 0.38 * ua(t, ts - 0.1, 0.4)); a2 = g * (0.62 + 0.38 * ua(t, td - 0.1, 0.4)); a3 = g * (0.62 + 0.38 * ua(t, tg - 0.1, 0.4))
    S.token(c, X1, Y + 3 * breathe(t), 0.95, a=a1)
    S.pair(c, X2, Y + 3 * breathe(t, 1.2), 0.7, 'maltose', a=a2)
    S.chain_alpha(c, X3, Y + 3 * breathe(t, 2.4), 0.36, 6, a=a3, grow=2 + 4 * ua(t, tg, 1.0))
    tx(c, 'single sugars', X1, 590, 56, CREAM, t, ts, 'xb', 'center')
    tx(c, 'double sugars', X2, 590, 56, CREAM, t, td, 'xb', 'center')
    tx(c, 'giant chains', X3, 590, 56, CREAM, t, tg, 'xb', 'center')
    xs = X3 - (sum(K.width(q, 54, 'hand') for q in ('starch', 'glycogen', 'cellulose')) + 84) / 2
    for s_, col, w_ in (('starch', S.ALPHA, 'starch'), ('glycogen', S.ALPHA, 'glycogen'), ('cellulose', S.BETA, 'cellulose')):
        hw(c, s_, xs, 672, 54, col, t, ww(k, w_), 0.5); xs += K.width(s_, 54, 'hand') + 42
    c.restore()
    # the question: an enzyme clips one chain and cannot clip the other
    a = ua(t, c4, 0.5)
    if a > 0.01:
        yb, s = 845, 0.5; xa, xb = 470, 1340
        tdg, tsome, tnot, toth = ww(k, 'digest'), ww(k, 'some'), ww(k, 'not'), ww(k, 'others')
        # left: an alpha chain is clipped
        lay = S.chain_alpha(c, xa, yb, s, 4, draw=False)
        bx, by = lay['bonds'][1]
        rise = ua(t, tdg - 0.5, 0.7); snap = ua(t, tsome, 0.25); cutu = ua(t, tsome + 0.1, 0.9)
        S.enzyme(c, bx, by + 150 * (1 - rise) + 26 * cutu, s * 1.0, 'alpha', open=(1 - rise) + 0.0, a=a * rise, lit=0.8 * pulse(t, tsome - 0.1, 0.7))
        cut_alpha(c, xa, yb, s, 4, 1, cutu, a, lit=(1, pulse(t, tsome - 0.25, 0.5)) if cutu <= 0.001 else None)
        check(c, xa + 400, yb - 6, 1.1, ua(t, tsome + 0.5, 0.3))
        # right: the same enzyme meets a straight beta chain and slides off
        ab = a
        lb = S.chain_beta(c, xb, yb, s, 4, draw=False)
        qx, qy = lb['bonds'][1]
        r2 = ua(t, tnot - 0.9, 0.7); off = ua(t, toth + 0.1, 0.9)
        wob = math.sin((t - tnot) * 9) * 0.5 + 0.5 if tnot - 0.2 < t < toth + 0.1 else 0
        S.enzyme(c, qx + 120 * off, qy + 150 * (1 - r2) + 8 + 70 * off, s, 'alpha', open=(1 - r2) + 0.45 * wob * (1 - off) + 0.6 * off, rot=14 * off,
                 a=ab * r2 * (1 - 0.45 * off))
        S.chain_beta(c, xb, yb, s, 4, a=ab)
        cross(c, xb + 370, yb - 6, 1.1, ua(t, toth, 0.3))
        hw(c, 'why?', 965 - K.width('why?', 84, 'hand') / 2, 762, 84, AMBER, t, ww(k, 'why'), 0.5)
        pu = pulse(t, ww(k, 'question') - 0.1, 1.2)
        if pu > 0.01: K.glow(c, 945, 750, 110, AMBER, 0.5 * pu)


# ---------------------------------------------------------------- why: two ideas from last time

def _play_card(c, x, y, a):
    if a <= 0.01: return
    panel(c, x, y, x + 400, y + 110, a)
    c.drawRRect(rr(x + 22, y + 22, x + 122, y + 88, 12), P(CORAL, 255 * a))
    c.drawPath(poly([(x + 60, y + 38), (x + 60, y + 72), (x + 90, y + 55)]), P(CREAM, 255 * a))
    text(c, 'last video', x + 146, y + 71, 46, CREAM, a, 'semi')


def big_hydroxyl(c, x, y, s, t, lit=0.0, charge=0.0, a=1.0):
    """one hydroxyl group drawn large in the rings' own notation: a bond from the rest of the molecule, then O and H.
    (x, y) is the oxygen. charge 0..1 shows the partial charges."""
    if a <= 0.01: return
    S._line(c, (x - 150 * s, y), (x - 34 * s, y), S.BONDC, 6.5 * s, a)
    S._hydroxyl(c, (x, y), 1, s, HL if lit > 0.3 else CREAM, a, lit)
    if charge > 0.01:
        S._letter(c, '−', (x, y - 34 * s), 22 * s, CREAM, charge * a, 'xb')
        S._letter(c, '+', (x + 25 * s, y - 34 * s), 20 * s, CREAM, charge * a, 'xb')


def _fam_icon(c, i, x, y, a):
    """the three families that are not named, as small flat icons: a fat drop, a chain of beads, a twist"""
    if a <= 0.01: return
    if i == 1:
        col = (238, 200, 112)
        p = skia.Path(); p.moveTo(x, y - 27)
        p.cubicTo(x + 6, y - 13, x + 19, y - 3, x + 19, y + 8); p.cubicTo(x + 19, y + 19, x + 11, y + 27, x, y + 27)
        p.cubicTo(x - 11, y + 27, x - 19, y + 19, x - 19, y + 8); p.cubicTo(x - 19, y - 3, x - 6, y - 13, x, y - 27); p.close()
        c.drawPath(p, P(col, 255 * a))
        c.drawOval(skia.Rect(x - 12, y + 1, x - 4, y + 15), P(mixc(col, WHITE, 0.55), 230 * a))
    elif i == 2:
        col = (236, 138, 150)
        pts = [(x - 60 + 30 * j, y + 9 * math.sin(j * 1.9 + 0.6)) for j in range(5)]
        for p0, p1 in zip(pts, pts[1:]): c.drawLine(p0[0], p0[1], p1[0], p1[1], SP(mixc(col, NAVY, 0.35), 6, 255 * a))
        for j, p0 in enumerate(pts):
            cc = col if j % 2 == 0 else mixc(col, WHITE, 0.32)
            c.drawCircle(p0[0], p0[1], 12.5, P(cc, 255 * a))
            c.drawCircle(p0[0] - 3.5, p0[1] - 4, 4, P(mixc(cc, WHITE, 0.5), 200 * a))
    else:
        col = (96, 204, 190)
        n = 40; xs = [x - 64 + 128 * j / n for j in range(n + 1)]
        ya = [y + 17 * math.sin((xx - x) / 64 * math.pi * 1.5) for xx in xs]; yb = [2 * y - v for v in ya]
        for j in range(3, n, 5): c.drawLine(xs[j], ya[j], xs[j], yb[j], SP(mixc(col, NAVY, 0.25), 4, 255 * a))
        for ys, cc in ((yb, mixc(col, NAVY, 0.3)), (ya, col)):
            p = skia.Path(); p.moveTo(xs[0], ys[0])
            for xx, yy in zip(xs[1:], ys[1:]): p.lineTo(xx, yy)
            pa = SP(cc, 7, 255 * a); pa.setStrokeCap(skia.Paint.kRound_Cap); c.drawPath(p, pa)


def why(c, t):
    k = 'why'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, 'From last time', t, t0 - 1)
    d3 = 1 - 0.25 * ua(t, c3 - 0.2, 0.6)           # idea 1 steps back a little; the hydroxyl stays at full strength
    # the four families: only carbohydrates is named, the other three are small pictures
    tfi = ww(k, 'first', 0, c1 + 1.0); tse = ww(k, 'second')
    up = ua(t, tfi - 1.1, 0.9)                     # the row waits in the middle, then moves up to make room
    ry = lerp(250, 0, up)
    tf, tc = ww(k, 'four'), ww(k, 'carbohydrates'); tvid = ww(k, 'video', 0, c1)
    c.save(); c.translate(0, ry)
    pv = pulse(t, tvid - 0.5, 1.3)
    if pv > 0.01: K.glow(c, 350, 270, 230, CORAL, 0.35 * pv)
    _play_card(c, 150, 215, ua(t, t0 + 0.2, 0.4))
    x = 610
    tcb = ww(k, 'carbohydrate', 0, c1)
    for i in range(4):
        u = ua(t, tf - 0.1 + 0.14 * i, 0.3)
        if i == 0:
            lit = ua(t, tc - 0.1, 0.35)
            wchip = K.width('carbohydrates', 50, 'xb') + 44
            pc = pulse(t, tcb - 0.1, 1.0) + pulse(t, ww(k, 'first') - 0.15, 1.3)      # 'the first family', then 'a carbohydrate is built from'
            if pc > 0.01: K.glow(c, x + wchip / 2, 270, 240, ACC, 0.4 * pc)
            if lit < 0.99: c.drawRRect(rr(x, 232, x + wchip, 232 + 76, 16), P((74, 84, 140), 200 * u * (1 - lit)))
            chip(c, 'carbohydrates', x, 232, ACC, 50, lit, 0.94 + 0.06 * lit + 0.04 * pc)
            x += wchip + 28
        else:
            dim = 1 - 0.12 * ua(t, tc, 0.4)
            c.drawRRect(rr(x, 232, x + 210, 232 + 76, 16), P((58, 68, 124), 235 * u))
            c.save(); c.translate(x + 105, 270 + 1.5 * breathe(t, i * 1.4)); c.scale(1.18, 1.18); _fam_icon(c, i, 0, 0, u * dim); c.restore()
            x += 238
    c.restore()
    # the two ideas are counted out on "two ideas"
    ttwo = ww(k, 'two', 0, c1); tid = ww(k, 'ideas', 0, c1)
    for s_, xx, x0_, tw_, tg_, dd in (('1', 150, 850, ttwo, tfi, d3), ('2', 830, 1010, tid, tse, 1.0)):
        u = ua(t, tw_ - 0.05, 0.3)
        if u > 0.01:
            pg = pulse(t, tg_ - 0.15, 1.1)
            px, py = lerp(x0_, xx, up), lerp(760, 505, up)      # counted out under the row, then each goes to its place
            if pg > 0.01: K.glow(c, px + 30, py - 35, 90, AMBER, 0.6 * pg)
            text(c, s_, px, py + 12 * (1 - u), 100, AMBER, u * dd, 'xb')
    # idea 1: carbon, hydrogen, oxygen (the three places open on "built", each letter lands on its word)
    tbu = ww(k, 'built', 0, c1)
    for i, (ch, name, w_) in enumerate((('C', 'carbon', 'carbon'), ('H', 'hydrogen', 'hydrogen'), ('O', 'oxygen', 'oxygen'))):
        tw = ww(k, w_, 0, c1); u = ua(t, tw - 0.1, 0.3) * d3
        cx = 310 + i * 190
        ub = ua(t, tbu - 0.1 + 0.12 * i, 0.4)
        if ub > 0.01:
            pu = pulse(t, tw - 0.1, 0.8)
            r_ = 68 * (1 + 0.05 * pu)
            c.drawCircle(cx, 470 + 8, 68, P((6, 8, 22), 70 * ub * d3, MaskFilter=K.blur(8)))
            c.drawCircle(cx, 470, r_, P(S.BACK, 240 * ub * d3))
            c.drawArc(skia.Rect(cx - r_, 470 - r_, cx + r_, 470 + r_), -90, 360 * ub, False, SP(mixc(ACC, WHITE, 0.2), 5, 255 * d3))
            if u > 0.01: S._letter(c, ch, (cx, 470), 80, CREAM, u, 'xb')
        tx(c, name, cx, 600, 42, INK2, t, tw, 'semi', 'center', a=d3)
    # idea 2: the hydroxyl group, polar, attracted to water
    thy = ww(k, 'hydroxyl'); tox = ww(k, 'oxygen', 0, c2); thh = ww(k, 'hydrogen', 0, c2); tpo = ww(k, 'polar'); tat = ww(k, 'attracted')
    hx, hy, hs = 1400, 470, 3.0
    ah = ua(t, thy - 0.15, 0.4)
    if ah > 0.01:
        gath = ua(t, tat - 0.1, 1.2)
        pts = [(-200, -105, 'H'), (-120, 118, 'H'), (215, -105, 'O'), (290, 35, 'O'), (150, 122, 'O')]
        for i, (dx, dy, face) in enumerate(pts):
            tgt = (hx, hy) if face == 'H' else (hx + 25 * hs, hy)
            px, py = hx + 25 * hs / 2 + dx * lerp(1.3, 0.92, gath), hy + dy
            wat(c, px, py, 0.9, t, i, tgt, gath, ah * ua(t, tpo + 0.2 + 0.1 * i, 0.5), face)
        lit = 0.5 * pulse(t, thy - 0.1, 1.2) + 0.35 * ua(t, tpo - 0.1, 0.4)
        big_hydroxyl(c, hx, hy, hs, t, lit, ua(t, tpo - 0.1, 0.4), ah)
        for (px, tw_) in ((hx, tox), (hx + 25 * hs, thh)):
            pu = pulse(t, tw_ - 0.1, 0.9)
            if pu > 0.01: K.glow(c, px, hy, 70, HL, 0.6 * pu)
    tx(c, 'hydroxyl', 1210, 712, 58, CREAM, t, thy, 'xb')
    tx(c, 'polar', 1210 + K.width('hydroxyl', 58, 'xb') + 50, 712, 58, mixc(AMBER, WHITE, 0.2), t, tpo, 'xb')
    # keep an eye on them: the whole ring in the water, its five hydroxyl groups pulsing in turn
    a3 = ua(t, c3 - 0.1, 0.6)
    if a3 > 0.01:
        RX, RY, RS = 960, 835, 1.02
        names = ('OH1', 'OH2', 'OH3', 'OH4', 'OH6')
        lit = {n: (HL, 0.35 + 0.65 * (0.5 + 0.5 * math.sin((t - c3) * 3.2 - i * 1.25))) for i, n in enumerate(names)}
        gat = ua(t, c3 + 0.4, 1.6)
        for i, (nm, dx, dy) in enumerate((('OH4', -150, -60), ('OH4', -135, 62), ('OH1', 150, -34), ('OH1', 175, 55), ('OH6', -185, -6), ('OH6', 178, -22))):
            ax, ay = S.anchor('alpha', nm, RX, RY, RS)
            wat(c, ax + dx * lerp(1.5, 1.0, gat), ay + dy, 0.78, t, i + 7, (ax, ay), gat, a3 * ua(t, c3 + 0.15 * i, 0.5))
        S.ring(c, RX, RY, RS, 'alpha', lit=lit, a=a3)


# ---------------------------------------------------------------- m1: monosaccharide, glucose, the 1 : 2 : 1 pattern

def m1(c, t):
    k = 'm1'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    head2(c, 'monosaccharide', '= one sugar', t, ww(k, 'monosaccharides'), ww(k, 'one'))
    RX, RY, RS = 440, 480, 1.2
    tg = ww(k, 'glucose'); tC, tH, tO = ww(k, 'C', 0, c1), ww(k, 'H', 0, tg), ww(k, 'O', 0, tg)
    # the single sugar from the promise becomes the real ring when it is named
    ud = ua(t, tg - 0.5, 0.7)
    S.token(c, RX, RY + 4 * breathe(t) * (1 - ud), RS, a=ua(t, t0 + 0.15, 0.5) * (1 - ud))
    S.ring(c, RX, RY, RS, 'alpha', a=ud)
    hw(c, 'glucose', RX - K.width('glucose', 80, 'hand') / 2, 752, 80, ACC, t, tg, 0.6)
    # the formula, written as it is read
    FX, FY, FS = 930, 420, 176
    us = [ua(t, tC, 0.5), ua(t, tH, 0.6), ua(t, tO, 0.5)]
    tpat = ww(k, 'pattern'); tca, ttw, ton = ww(k, 'carbon', 0, c2), ww(k, 'two', 0, c2), ww(k, 'one', 0, c2)
    pos = fml(c, FX, FY, FS, CREAM, us)
    # the numbers come down under their letters, then each is divided down to the ratio
    rowa = ua(t, tpat - 0.1, 0.5)
    y1, y2 = 560, 700
    tr = ww(k, 'ratio'); t2c, t2h, t2o = ww(k, 'carbon', 0, tr), ww(k, 'two', 0, tr), ww(k, 'one', 1, tr)
    cxs = [(p[0] + p[2]) / 2 for p in pos]
    for i, (n, r_, tw, tw2) in enumerate((('6', '1', tca, t2c), ('12', '2', ttw, t2h), ('6', '1', ton, t2o))):
        if rowa > 0.01:
            # the subscript slides down from the formula
            sx = pos[i][1]; f = K.font('hand', lerp(FS * 0.58, 80, rowa)); wn = f.measureText(n)
            px = lerp(sx, cxs[i], rowa); py = lerp(FY + FS * 0.24, y1, rowa)
            dim = 1 - 0.5 * ua(t, tw, 0.3)
            c.drawString(n, px - wn / 2, py, f, P(mixc(AMBER, WHITE, 0.15), 255 * rowa * dim))
            if i < 2: text(c, ':', (cxs[i] + cxs[i + 1]) / 2, y1 - 4, 64, INK2, rowa * 0.9, 'bold', 'center')
        u = ua(t, tw, 0.35)
        if u > 0.01:
            wn = K.width(n, 80, 'hand')
            c.drawLine(cxs[i] - wn / 2 - 6, y1 - 14, cxs[i] - wn / 2 - 6 + (wn + 12) * u, y1 - 40, SP(CORAL, 5, 235))
            pu = pulse(t, tw2 - 0.1, 0.8)
            if pu > 0.01: K.glow(c, cxs[i], y2 - 32, 64, AMBER, 0.6 * pu)
            f = K.font('hand', 124); wr = f.measureText(r_)
            c.save(); c.clipRect(skia.Rect(cxs[i] - wr / 2 - 4, y2 - 140, cxs[i] - wr / 2 + (wr + 8) * u, y2 + 50))
            c.drawString(r_, cxs[i] - wr / 2, y2, f, P(AMBER)); c.restore()
            if i < 2: text(c, ':', (cxs[i] + cxs[i + 1]) / 2, y2 - 12, 90, AMBER, ua(t, (ttw, ton)[i] - 0.15, 0.3), 'bold', 'center')
    ub = ua(t, tr - 0.2, 0.7)
    if ub > 0.01:
        r = skia.Rect(cxs[0] - 110, y2 - 122, cxs[2] + 110, y2 + 40)
        pth = skia.Path(); pth.addRRect(skia.RRect.MakeRectXY(r, 26, 26))
        meas = skia.PathMeasure(pth, False); seg = skia.Path(); meas.getSegment(0, meas.getLength() * ub, seg, True)
        c.drawPath(seg, SP(AMBER, 5, 230))
    for i, tw in enumerate((tC, tH, tO)):                 # each letter glows when its count is read
        pu = max(pulse(t, (tca, ttw, ton)[i] - 0.1, 0.8), 0)
        if pu > 0.01: K.glow(c, pos[i][0] + 48, FY - 56, 80, AMBER, 0.45 * pu)
    # where glucose comes from, and where it goes
    a3 = ua(t, c3 - 0.1, 0.5)
    if a3 > 0.01:
        yb = 878
        tph = ww(k, 'photosynthesis'); tcell = ww(k, 'cells'); tbr = ww(k, 'break'); ten = ww(k, 'energy')
        # the leaf in the sun makes a ring
        lx = 300
        O.sun(c, lx - 150, yb - 96, 30, t, a3)
        O.beam(c, (lx - 128, yb - 78), (lx - 20, yb - 8), 10, 34, ua(t, c3 + 0.2, 0.8), a3)
        O.leaf(c, lx, yb + 6, 1.05, a3, rot=2 * breathe(t, 0.5))
        um = ua(t, tph - 0.6, 1.1)
        S.token(c, lx + 170 + 90 * um, yb - 20 - 26 * math.sin(math.pi * um) , 0.46 * (0.4 + 0.6 * um), a=a3 * um, glow=0.8 * pulse(t, tph - 0.4, 1.2))
        K.arrow(c, (lx + 116, yb - 6), (lx + 176, yb - 14), INK2, 5, um, a3 * (1 - ua(t, tph + 0.6, 0.5)), -0.1, 16)
        tx(c, 'photosynthesis', lx + 340, yb + 14, 44, INK2, t, tph, 'semi')
        # a cell breaks a ring down: energy
        cx_ = 1360
        O.cell(c, cx_, yb - 4, 1.0, a3 * ua(t, tcell - 0.5, 0.5), t)
        ue = ua(t, tcell - 0.2, 0.9); ubk = ua(t, tbr, 0.5)
        tkx = lerp(cx_ - 300, cx_ + 20, ue); tky = yb - 6 - 30 * math.sin(math.pi * ue)
        ac = a3 * ua(t, tcell - 0.5, 0.4)
        if ubk <= 0.001:
            S.token(c, tkx, tky, 0.4, a=ac)
        else:
            # the ring comes apart into two halves that fade
            for sg in (-1, 1):
                c.save(); c.clipRect(skia.Rect(tkx - 80, tky - 80, tkx, tky + 80) if sg < 0 else skia.Rect(tkx, tky - 80, tkx + 80, tky + 80))
                c.translate(sg * 16 * ubk, sg * 6 * ubk)
                S.token(c, tkx, tky, 0.4, a=ac * (1 - 0.75 * ua(t, tbr + 0.3, 0.8)), shadow=False)
                c.restore()
            O.burst(c, tkx, tky, 76, (t - tbr) / 1.5, a3)
            lo = 0.5 + 0.5 * math.sin((t - tbr) * 3)
            K.glow(c, tkx, tky, 60, (255, 226, 130), a3 * ua(t, tbr + 0.4, 0.6) * (0.22 + 0.16 * lo))
        tx(c, 'energy', cx_ + 170, yb + 14, 56, (255, 226, 130), t, ten - 0.15, 'xb')


# ---------------------------------------------------------------- m2: three sugars, one formula: isomers

def m2(c, t):
    k = 'm2'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, 'Same formula', t, ww(k, 'same') - 0.3)
    XS = (360, 960, 1560); Y, RS = 470, 0.9
    tfr, tga = ww(k, 'fructose'), ww(k, 'galactose'); tfruit, tmilk = ww(k, 'fruit'), ww(k, 'milk')
    tatoms, tarr, tiso = ww(k, 'atoms'), ww(k, 'arranged'), ww(k, 'isomers')
    tshape, tenz, tfit = ww(k, 'shape'), ww(k, 'enzymes'), ww(k, 'fitting')
    ain = (ua(t, t0 + 0.1, 0.4), ua(t, tfr - 0.3, 0.5), ua(t, tga - 0.3, 0.5))
    tok = ua(t, tshape - 0.9, 0.9)                         # the detailed rings simplify to their shapes
    dif = ua(t, tarr - 0.1, 0.5) * (1 - ua(t, c3, 0.5))
    wave = 0.6 + 0.4 * math.sin((t - tarr) * 3.0)
    names = ('glucose', 'fructose', 'galactose'); cols = (S.GLU, S.FRU, GALC); kinds = ('alpha', 'fructose', 'galactose')
    dock = ua(t, tfit - 0.5, 0.9); ea = ua(t, tenz - 0.2, 0.5)
    for i in range(3):
        x = XS[i]; a = ain[i]
        if a <= 0.01: continue
        yy = Y + 3 * breathe(t, i * 1.3) * (1 - dock)
        if ea > 0.01:
            S.enzyme(c, x, yy + 90 * (1 - dock), RS, ('glucose', 'fructose', 'galactose')[i], open=0.9 * (1 - dock), a=ea * a, seed=i,
                     lit=0.7 * pulse(t, tfit + 0.3, 1.0))
        if i == 1 and dif > 0.01: soft_ring(c, x, yy, 190, 130, S.FRU, dif * wave)
        lit = None
        if i in (0, 2) and dif > 0.01: lit = {'OH4': (HL, dif * wave)}
        with sugar_cols():
            if tok < 0.995: S.ring(c, x, yy, RS, kinds[i], lit=lit, a=a * (1 - tok), col=cols[i])
            if tok > 0.005: S.token(c, x, yy, RS, ('glucose', 'fructose', 'galactose')[i], a=a * tok, col=cols[i], turned=False)
        tn = (t0 + 0.3, tfr, tga)[i]
        tx(c, names[i], x, 290, 54, mixc(cols[i], WHITE, 0.25), t, tn, 'xb', 'center')
        fa = a * (1 - ua(t, c3 - 0.1, 0.6))
        pu = pulse(t, tatoms - 0.2 + 0.15 * i, 0.9)
        if pu > 0.01 and fa > 0.01: K.glow(c, x, 690, 120, AMBER, 0.35 * pu)
        fml(c, x, 712, 68, CREAM, ua(t, tn + 0.5, 0.8), a=fa, align='center')
    wn = K.width('fructose', 54, 'xb')
    O.apple(c, XS[1] + wn / 2 + 62, 268, 0.42, ua(t, tfruit - 0.15, 0.35))
    wn = K.width('galactose', 54, 'xb')
    O.milk(c, XS[2] + wn / 2 + 58, 266, 0.42, ua(t, tmilk - 0.15, 0.35))
    # the differences are named by pointing: carbon 4's hydroxyl up or down, a five sided ring
    wi = K.width('isomers', 84, 'hand')
    hw(c, 'isomers', W / 2 - wi / 2, 938, 84, AMBER, t, tiso, 0.7)
    uu = ua(t, tiso + 0.7, 0.4)
    if uu > 0.01:
        pth = skia.Path(); pth.moveTo(W / 2 - wi / 2, 956); pth.quadTo(W / 2, 968, W / 2 - wi / 2 + wi * uu, 958)
        c.drawPath(pth, SP(AMBER, 6, 230))
    tx(c, 'enzyme', XS[1], 758 + 90 * (1 - dock), 48, mixc(S.ENZ, WHITE, 0.3), t, tenz, 'xb', 'center')
    ttell = ww(k, 'cells')
    for i in range(3):
        tq = ttell + 0.45 * i
        pq = pulse(t, tq - 0.1, 1.0)
        if pq > 0.01: soft_ring(c, XS[i], Y, 230, 150, cols[i], 0.8 * pq)
        check(c, XS[i] + 210, 660 - 8 * pq, 1.0, ua(t, tq, 0.25), mixc(cols[i], WHITE, 0.2))


# ---------------------------------------------------------------- m3: five hydroxyls, chain to ring, carbon 1

def m3(c, t):
    k = 'm3'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, 'Glucose, up close', t, t0 - 1)
    RX, RY, RS = 610, 600, 1.45
    pcl = pulse(t, ww(k, 'closely') - 0.3, 1.6)
    if pcl > 0.01: soft_ring(c, RX, RY, 330, 210, ACC, 0.8 * pcl)
    tfive, tpol, tdis = ww(k, 'five'), ww(k, 'polar'), ww(k, 'dissolves')
    tchain, tcurl, tbond, tring = ww(k, 'chain'), ww(k, 'curls'), ww(k, 'bonds'), ww(k, 'ring')
    tn1 = ww(k, 'one', 0, c3); tsix = ww(k, 'six', 0, c3); tw1 = ww(k, 'carbon', 1, c3 + 2)
    topen = c2 + 0.2; tdone = tcurl + 1.6
    names = ('OH1', 'OH2', 'OH3', 'OH4', 'OH6')
    step = 0.36; tl0 = tfive - 0.3
    nlit = sum(1 for i in range(5) if t >= tl0 + i * step)
    cl = 1.0
    if t >= topen: cl = 1 - ua(t, topen, 1.0) if t < tcurl else ua(t, tcurl, 1.6)
    wide = ua(t, topen - 0.2, 0.8) * (1 - ua(t, tdone - 0.3, 0.9))
    # water molecules: they drift in, each turns a hydrogen toward the oxygen of a hydroxyl
    gath = ua(t, tdis - 0.3, 1.6)
    wa = ua(t, tpol + 0.5, 0.8)
    if wa > 0.01:
        spots = [('OH1', 1.0, 0.25), ('OH2', 0.4, 1.0), ('OH4', -1.0, 0.3), ('OH6', -0.3, -1.0), (None, 1.0, -0.9), (None, -0.9, 1.0), (None, -1.3, -0.75), (None, 1.45, 0.95)]
        for i, (nm, dx, dy) in enumerate(spots):
            if nm:
                ax, ay = S.anchor('alpha', nm, RX, RY, RS); n_ = math.hypot(dx, dy)
                hx_, hy_ = ax + dx / n_ * 122, ay + dy / n_ * 122; tgt = (ax, ay)
            else:
                hx_, hy_ = RX + dx * 320, RY + dy * 290; tgt = None
            ox, oy = hx_ - RX, hy_ - RY
            far = lerp(1.35, 1.0, gath)
            px = RX + ox * far + (np.sign(ox) * 110 if abs(ox) > 150 else 0) * wide
            py = RY + oy * (1 + (far - 1) * 0.5) + np.sign(oy) * (60 if abs(ox) < 260 else 25) * wide
            wat(c, px, py, 0.8, t, i, tgt, gath * (1 - wide), wa * ua(t, tpol + 0.5 + 0.12 * i, 0.6))
    # the ring (or the open chain while it opens and closes)
    if t < topen or t >= tdone:
        st = 0.55 + 0.25 * math.sin((t - tl0) * 2.2)
        lit = {n: (HL, (0.5 * pulse(t, tl0 + i * step, 0.9) + (st if t < c2 - 0.3 else 0) * (1 - ua(t, c2 - 0.6, 0.5)))) for i, n in enumerate(names) if t >= tl0 + i * step}
        lit = {n: v for n, v in lit.items() if v[1] > 0.01}
        if t >= tdone:
            lit = {'C1': (HL, ua(t, tw1 - 0.2, 0.4))} if t > tw1 - 0.2 else None
        if t >= tdone: lit = None
        S.ring(c, RX, RY, RS, 'alpha', lit=lit)
        if t >= c3 - 0.2: nums(c, RX, RY, RS, 6.0 * ua(t, tn1 - 0.3, tsix - tn1 + 0.8), ua(t, tw1 - 0.2, 0.4) if t >= tdone else 0.0)
    else:
        S.ring(c, RX, RY, RS, 'open', close=cl, form=pulse(t, tbond - 0.1, 1.3))
    if t >= tdone:
        pu = pulse(t, tring - 0.3, 1.2)
        if pu > 0.01: soft_ring(c, RX, RY, 260, 170, ACC, 0.7 * pu)
        # carbon 1 gets a ring round it
        u1 = ua(t, tw1, 0.6)
        if u1 > 0.01:
            nx, ny = S.anchor('alpha', 'n1', RX, RY, RS)
            c.drawArc(skia.Rect(nx - 38, ny - 38, nx + 38, ny + 38), -100, 360 * u1, False, SP(HL, 6, 240))
            callout(c, t, tw1 + 0.3, 'carbon 1', (nx + 38, ny), 1180, 872, 1, 72, CREAM, kind='xb')
    # the words
    TX = 1180
    d2 = 1 - 0.25 * ua(t, c2 - 0.2, 0.5); d3 = 1 - 0.25 * ua(t, c3 - 0.2, 0.5)        # earlier lines step back, never under 75 percent
    a5 = ua(t, tl0 - 0.1, 0.3)
    if a5 > 0.01 and nlit > 0:
        pk = pulse(t, tl0 + (nlit - 1) * step, 0.3)          # the count is set in the bold face (a handwritten 5 reads as S)
        text(c, str(nlit), TX + 30, 400 - 6 * pk, 104, AMBER, d2, 'xb', 'center')
    tx(c, 'hydroxyl groups', TX + 84, 392, 58, CREAM, t, ww(k, 'hydroxyl'), 'xb', a=d2)
    tx(c, 'polar', TX + 84, 478, 58, mixc(AMBER, WHITE, 0.2), t, tpol, 'xb', a=d2)
    tx(c, 'dissolves in water', TX + 84, 556, 46, INK2, t, tdis, 'semi', a=d2)
    hw(c, 'chain', TX, 716, 72, CREAM, t, tchain, 0.5, a=d3)
    wc = K.width('chain', 72, 'hand')
    ar = ua(t, tcurl, 1.2)
    if ar > 0.01: K.arrow(c, (TX + wc + 30, 694), (TX + wc + 30 + 120, 694), INK2, 7, ar, d3, 0.0, 22)
    hw(c, 'ring', TX + wc + 185, 716, 72, ACC, t, tring - 0.1, 0.5, a=d3)


# ---------------------------------------------------------------- m4: alpha and beta

def nums(c, x, y, s, num_a=6.0, lit1=0.0, a=1.0):
    """the carbon numbers of a glucose ring, as sugar.py writes them, except that the 4 stands just outside its corner
    (inside it ran into the hydroxyl of carbon 3 and read as '4OH')"""
    for kk in range(1, 7):
        na = sm(num_a - (kk - 1)) * a
        if na <= 0.01: continue
        if kk == 4:
            v = S.anchor('alpha', 'C4', x, y, s); p = (v[0] - 20 * s, v[1] - 25 * s)
        else:
            p = S.anchor('alpha', 'n%d' % kk, x, y, s)
        if kk == 1 and lit1 > 0.01: S._glow(c, p[0], p[1], 34 * s, HL, 0.7 * lit1 * a)
        S._letter(c, str(kk), p, 27 * s, CREAM if kk in (4, 6) else (18, 26, 52), na, 'xb')


def _c1_group(c, x, y, s, swing, col, lit):
    """the hydroxyl of carbon 1 with its bond, drawn again at full strength over a ring that has stepped back"""
    p0 = S.anchor('alpha', 'C1', x, y, s, swing=swing); p1 = S.anchor('alpha', 'OH1', x, y, s, swing=swing)
    S._line(c, p0, S.lp(p0, p1, 0.66), col, 6.5 * s)
    S._hydroxyl(c, p1, 1, s, col, 1.0, lit)


def m4(c, t):
    k = 'm4'; t0, c1, c2, c3, c4 = cues(k, 4)
    board(c, t); head(c, 'Carbon 1: two positions', t, t0 - 1)
    XA, XB, Y, RS = 470, 1330, 545, 1.55
    q = RS / 1.35
    tcl, thyd, tone = ww(k, 'closes'), ww(k, 'hydroxyl'), ww(k, 'one')
    tcan, tdown, talpha = ww(k, 'can'), ww(k, 'down'), ww(k, 'alpha')
    tup, tbeta = ww(k, 'up', 1), ww(k, 'beta')
    tlook, tno, tsmall = ww(k, 'looks'), ww(k, 'nothing'), ww(k, 'one', 0, c3)
    td3, tu3 = ww(k, 'down', 1), ww(k, 'up', 2)
    tfood, twood = ww(k, 'food'), ww(k, 'wood')
    slide = ua(t, c2 - 1.3, 1.1); xa = lerp(W / 2, XA, slide)
    # "when the ring closes": the ring answers, then its carbon 1 hydroxyl, then the number 1
    pcl = pulse(t, tcl - 0.35, 1.5)
    if pcl > 0.01: soft_ring(c, xa, Y, 330, 215, ACC, 0.8 * pcl)
    on1 = ua(t, thyd - 0.15, 0.4)
    # the hydroxyl on carbon 1 tries both positions, then settles down (alpha)
    sw = 0.0
    if t > tcan:
        osc = 0.5 - 0.5 * math.cos((t - tcan) * 2 * math.pi / 2.2)
        sw = osc * (1 - ua(t, tdown - 0.9, 0.7)) if t < tdown else 0.0
    # cue 3: one small group. Everything else steps back, the two groups are circled, and each one nods on its word
    foc = ua(t, tsmall - 0.25, 0.6) * (1 - ua(t, c4 - 0.3, 0.6))
    ra = 1 - 0.58 * foc
    nod_a = 0.24 * pulse(t, td3 - 0.2, 0.8); nod_b = 0.24 * pulse(t, tu3 - 0.2, 0.8)
    sw_a = sw + nod_a
    col = S.lerp_col(S.ALPHA, S.BETA, sw)
    la = on1 * (0.7 + 0.2 * math.sin(t * 2.4)) + 0.6 * pulse(t, thyd - 0.1, 1.0) + 0.5 * pulse(t, td3 - 0.2, 1.0)
    S.ring(c, xa, Y, RS, 'alpha', swing=sw_a, a=ra, lit=lit_of([('OH1', col, la)]))
    nums(c, xa, Y, RS, 6.0, 0.7 * on1 + pulse(t, tone - 0.2, 1.2), ra)
    if foc > 0.01: _c1_group(c, xa, Y, RS, sw_a, col, la)
    u1 = ua(t, tone - 0.1, 0.5) * (1 - ua(t, tdown - 0.8, 0.5))
    if u1 > 0.01:
        nx, ny = S.anchor('alpha', 'n1', xa, Y, RS)
        c.drawArc(skia.Rect(nx - 40, ny - 40, nx + 40, ny + 40), -100, 360 * ua(t, tone - 0.1, 0.5), False, SP(HL, 6, 240 * (1 - ua(t, tdown - 0.8, 0.5))))
    o1 = S.anchor('alpha', 'OH1', xa, Y, RS)
    ud = ua(t, tdown - 0.1, 0.4)
    if ud > 0.01:
        dy = 16 * pulse(t, td3 - 0.2, 0.8)
        K.arrow(c, (o1[0] + 96 * q, o1[1] - 66 * q + dy), (o1[0] + 96 * q, o1[1] + 30 * q + dy), S.ALPHA, 9, ud, 1.0, 0.0, 26)
        hw(c, 'down', o1[0] + 128 * q, o1[1] + 8 * q, 70, S.ALPHA, t, tdown, 0.4)
    tx(c, 'alpha glucose', xa, 852, 66, S.ALPHA, t, talpha - 0.1, 'xb', 'center')
    # the second ring: the same sugar with that one group up (beta)
    ab = ua(t, c2 - 0.2, 0.6)
    if ab > 0.01:
        ub = ua(t, tup - 0.5, 0.7) - nod_b
        colb = S.lerp_col(S.ALPHA, S.BETA, ub + nod_b)
        lb = 0.7 + 0.2 * math.sin(t * 2.4 + 2) + 0.5 * pulse(t, tu3 - 0.2, 1.0)
        S.ring(c, XB, Y, RS, 'alpha', swing=ub, a=ab * ra, lit={'OH1': (colb, lb)})
        nums(c, XB, Y, RS, 6.0, 0.7, ab * ra)
        if foc > 0.01: _c1_group(c, XB, Y, RS, ub, colb, lb)
        o2 = S.anchor('beta', 'OH1', XB, Y, RS)
        uu = ua(t, tup - 0.1, 0.4)
        if uu > 0.01:
            dy = -16 * pulse(t, tu3 - 0.2, 0.8)
            K.arrow(c, (o2[0] + 96 * q, o2[1] + 66 * q + dy), (o2[0] + 96 * q, o2[1] - 30 * q + dy), S.BETA, 9, uu, 1.0, 0.0, 26)
            hw(c, 'up', o2[0] + 128 * q, o2[1] + 32 * q, 70, S.BETA, t, tup, 0.3)
        tx(c, 'beta glucose', XB, 852, 66, S.BETA, t, tbeta - 0.1, 'xb', 'center')
    # "that looks like nothing": each of the two groups is circled by hand
    fo = 1 - ua(t, c4 - 0.3, 0.6)
    for (xx, tw_, cc, nm) in ((xa, tlook - 0.15, S.ALPHA, 'alpha'), (XB, tno - 0.45, S.BETA, 'beta')):
        uc = ua(t, tw_, 0.55)
        if uc > 0.01 and fo > 0.01:
            p_ = S.anchor(nm, 'OH1', xx, Y, RS)
            pg = pulse(t, tw_, 1.0)
            if pg > 0.01: soft_ring(c, p_[0] + 19, p_[1], 110, 84, cc, 0.9 * pg)
            c.drawArc(skia.Rect(p_[0] + 19 - 74, p_[1] - 54, p_[0] + 19 + 74, p_[1] + 54), -100, 372 * uc, False, SP(mixc(cc, WHITE, 0.25), 6, 240 * fo))
    for (xx, tw_, cc, nm) in ((xa, td3, S.ALPHA, 'alpha'), (XB, tu3, S.BETA, 'beta')):
        pu = pulse(t, tw_ - 0.2, 1.1)
        if pu > 0.01:
            p_ = S.anchor(nm, 'OH1', xx, Y, RS); soft_ring(c, p_[0] + 14, p_[1], 100, 78, cc, pu)
    # food or wood
    af, aw = ua(t, tfood - 0.2, 0.4), ua(t, twood - 0.2, 0.4)
    tch = ww(k, 'chain')
    ac = ua(t, tch - 0.2, 0.5)
    yb = 952
    S.chain_alpha(c, XA - 190, yb + 2 * breathe(t), 0.3, 4, a=ac)
    S.chain_beta(c, XB - 190, yb + 2 * breathe(t, 1.5), 0.3, 4, a=ac)
    O.cracker(c, XA + 90, yb - 4, 0.66 * (0.9 + 0.1 * af), af, rot=-6)
    hw(c, 'food', XA + 175, yb + 22, 76, S.ALPHA, t, tfood, 0.4)
    O.log(c, XB + 110, yb - 2, 0.66 * (0.9 + 0.1 * aw), aw)
    hw(c, 'wood', XB + 220, yb + 22, 76, S.BETA, t, twood, 0.4)


# ---------------------------------------------------------------- g1: dehydration synthesis

def _key(t, pts):
    """piecewise linear through (time, value) points"""
    if t <= pts[0][0]: return pts[0][1]
    for (a, va), (b, vb) in zip(pts, pts[1:]):
        if t <= b: return va + (vb - va) * (t - a) / (b - a)
    return pts[-1][1]


def _cnum(c, n, p, s, a, glow_=0.0, col=(18, 26, 52)):
    """a carbon number drawn like the ring's own numbers"""
    if a <= 0.01: return
    if glow_ > 0.01: K.glow(c, p[0], p[1], 40 * s, HL, 0.8 * glow_)
    S._letter(c, str(n), p, 27 * s, col, a, 'xb')


def _tally(c, t, x, k, twhole, thyd, tthree, twat, tw4):
    """the atoms that leave, added up at the side in the rings' own lettering: OH + H = H2O"""
    s = 2.3; col = WBLUE
    a1 = ua(t, twhole - 0.1, 0.4); a2 = ua(t, thyd - 0.1, 0.4); ul = ua(t, tthree - 0.1, 0.6); a3 = ua(t, twat - 0.15, 0.4)
    y1, y2, yl, y3 = 420, 545, 625, 735
    if a1 > 0.01:
        S._hydroxyl(c, (x - 25 * s / 2, y1 + 12 * (1 - a1)), 1, s, col, a1, 0.9 * pulse(t, twhole - 0.1, 1.2))
    if a2 > 0.01:
        text(c, '+', x - 118, y2 + 26, 78, INK2, a2, 'xb', 'center')
        S._atom(c, (x + 25 * s / 2, y2 + 12 * (1 - a2)), 'H', s, col, a2, 0.9 * pulse(t, thyd - 0.1, 1.2))
    if ul > 0.01:
        c.drawLine(x - 165, yl, x - 165 + 330 * ul, yl, SP(INK2, 6, 235))
    if a3 > 0.01:
        pw = pulse(t, twat - 0.1, 1.3) + pulse(t, tw4 - 0.2, 1.6)
        if pw > 0.01: K.glow(c, x, y3, 150, S.WATER, 0.6 * pw)
        f = K.font('xb', 30 * s); f2 = K.font('xb', 20 * s)
        w1, w2, w3 = f.measureText('H'), f2.measureText('2'), f.measureText('O'); w = w1 + w2 + w3 + 4
        yy = y3 + 12 * (1 - a3)
        c.drawRRect(rr(x - w / 2 - 30, yy - 19 * s, x + w / 2 + 30, yy + 19 * s, 19 * s), P(S.BACK, 225 * a3))
        pt = P(col, 255 * a3); yb = yy + 30 * s * 0.355
        c.drawString('H', x - w / 2, yb, f, pt); c.drawString('2', x - w / 2 + w1 + 2, yb + 7 * s, f2, pt); c.drawString('O', x - w / 2 + w1 + w2 + 4, yb, f, pt)


def g1(c, t):
    k = 'g1'; t0, c1, c2, c3, c4 = cues(k, 4)
    board(c, t); head(c, 'How sugars join', t, t0 - 1)
    CY, RS = 575, 1.6
    tbig = ww(k, 'bigger'); tput = ww(k, 'put'); tl1 = ww(k, 'one', 0, c1); tl4 = ww(k, 'four')
    twhole, thyd, tthree, twat = ww(k, 'whole'), ww(k, 'hydrogen'), ww(k, 'three'), ww(k, 'water', 0, c2)
    tstay, tbr, tgly = ww(k, 'stays'), ww(k, 'bridges'), ww(k, 'glycosidic')
    tc1, talpha, tbeta, tjust = ww(k, 'carbon', 0, c3 + 5), ww(k, 'alpha'), ww(k, 'beta'), ww(k, 'just', 0, c3)
    tw4, tforms, tdeh = ww(k, 'water', 0, c4), ww(k, 'forms'), ww(k, 'dehydration')
    tsw = c2 - 0.4
    CX = lerp(960, 800, ua(t, tsw - 0.7, 1.0))          # the pair steps left to leave room for the count of atoms
    r0 = S._reaction(c, CX, CY, RS, 0.0, draw=False)
    if t < tsw:
        # one ring; on "bigger" it steps aside and a second arrives; on "put" they come side by side
        st = ua(t, tbig - 0.25, 0.9); mv = ua(t, tput - 0.2, 1.0)
        far = 150 * RS
        xl = lerp(lerp(CX, r0['left'][0] - far, st), r0['left'][0], mv)
        xr = lerp(r0['right'][0] + far + 200 * (1 - st), r0['right'][0], mv)
        yy = CY + 3 * breathe(t) * (1 - mv)
        S.ring(c, xl, yy, RS, 'alpha', lit=lit_of([('OH1', S.ALPHA, 0.8 * ua(t, ww(k, 'hydroxyl', 0, c1) - 0.25, 0.4))]))
        S.ring(c, xr, CY + 3 * breathe(t, 1.6) * (1 - mv), RS, 'alpha', a=ua(t, tbig - 0.2, 0.6), lit=lit_of([('OH4', S.ALPHA, 0.8 * ua(t, tl4 - 0.4, 0.4))]))
        res = dict(r0); res['c1'] = (xl + 120 * RS, yy); res['c4'] = (xr - 120 * RS, CY)
    else:
        u = _key(t, [(tsw, 0.0), (twhole - 0.4, 0.10), (thyd - 1.3, 0.22), (twat - 1.6, 0.50), (twat, 0.67), (tstay, 0.70), (tbr + 0.4, 0.80),
                     (tw4 - 0.4, 0.80), (tw4 + 0.8, 1.0)])
        res = S.dehydration(c, CX, CY, RS, u)
    # the two carbons that matter (the 4 stands just outside its corner, clear of the hydroxyl of carbon 3)
    n1 = (res['c1'][0] - 27 * RS, res['c1'][1]); n4 = (res['c4'][0] - 20 * RS, res['c4'][1] - 25 * RS)
    _cnum(c, 1, n1, RS, ua(t, tl1 - 0.6, 0.3), pulse(t, tl1 - 0.6, 1.2) + pulse(t, tc1 - 0.2, 1.4))
    _cnum(c, 4, n4, RS, ua(t, tl4 - 0.5, 0.3), pulse(t, tl4 - 0.5, 1.2), CREAM)
    if t >= tsw:
        _tally(c, t, 1600, k, twhole, thyd, tthree, twat, tw4)
        wx, wy = res['water']
        pu = pulse(t, tw4 - 0.3, 1.8)
        if pu > 0.01: K.glow(c, wx, wy, 120, S.WATER, 0.75 * pu)
        bx, by = res['bridge']
        ug = ua(t, tgly - 0.2, 0.5)
        if ug > 0.01:
            c.drawLine(bx, by + 30, bx, lerp(by + 30, 826, ug), SP(INK2, 3.5, 220))
            tx(c, 'glycosidic bond', bx, 886, 60, mixc(S.BRIDGE, WHITE, 0.15), t, tgly, 'xb', 'center')
        # alpha or beta: the tag shows both once, then stays alpha, like the sugar it came from
        ta_ = ua(t, talpha - 0.15, 0.3)
        fb = ua(t, tbeta - 0.12, 0.25) * (1 - ua(t, tjust + 0.25, 0.3))
        ty = by + 112 - 8 * math.sin(math.pi * fb)
        tag(c, 'alpha', bx + 20, ty, S.ALPHA, ta_ * (1 - fb), 44, 'left')
        tag(c, 'beta', bx + 20, ty, S.BETA, ta_ * fb, 44, 'left')
        tmade = ww(k, 'made', 0, c3)                              # round 2: "carbon one made it": a dashed line runs from carbon 1 to the bridge, which glows
        dm = ua(t, tmade - 0.3, 0.5) * (1 - ua(t, tjust + 0.2, 0.5))
        if dm > 0.01:
            pth = skia.Path(); pth.moveTo(n1[0], n1[1] + 20 * RS); pth.quadTo((n1[0] + bx) / 2 - 30, (n1[1] + by) / 2 + 60, bx - 10, by + 8)
            dp = SP(S.ALPHA, 5, 230 * dm); dp.setPathEffect(skia.DashPathEffect.Make([12, 9], -t * 30)); c.drawPath(pth, dp)
        pb = pulse(t, tbr - 0.2, 1.4) + pulse(t, ww(k, 'bridge', 1, c3) - 0.2, 1.2) + pulse(t, tforms - 0.5, 1.4) + pulse(t, tmade - 0.1, 1.3)
        if pb > 0.01: K.glow(c, bx, by, 110, S.BRIDGE, 0.75 * pb)
    wd = K.width('dehydration synthesis', 80, 'hand')
    hw(c, 'dehydration synthesis', W / 2 - wd / 2, 982, 80, CREAM, t, tdeh, 1.0)
    uu = ua(t, tdeh + 1.1, 0.5)
    if uu > 0.01:
        pth = skia.Path(); pth.moveTo(W / 2 - wd / 2, 1000); pth.quadTo(W / 2, 1012, W / 2 - wd / 2 + wd * uu, 1002)
        c.drawPath(pth, SP(ACC, 6, 230))


# ---------------------------------------------------------------- g2: three disaccharides

def _coral():
    return sugar_cols(ALPHA=S.BRIDGE, BETA=S.BRIDGE)


def _plus_line(c, parts, x, y, size, t, a=1.0, teq=None):
    """'= glucose + fructose' centred on x: parts = [(word, colour, time)]; the plus signs come with the second word and
    the equals sign with the name above it (teq), so name and parts read as one line: lactose = glucose + galactose"""
    ws = [K.width(w_, size, 'semi') for w_, _, _ in parts]; wp = K.width(' + ', size, 'semi')
    we = K.width('= ', size, 'semi') if teq is not None else 0
    tot = sum(ws) + wp * (len(parts) - 1) + we; cx = x - tot / 2
    if teq is not None:
        tx(c, '= ', cx, y, size, INK2, t, teq, 'semi', a=a); cx += we
    for i, (w_, col, tw) in enumerate(parts):
        tx(c, w_, cx, y, size, mixc(col, WHITE, 0.25), t, tw, 'semi', a=a)
        cx += ws[i]
        if i < len(parts) - 1:
            tx(c, ' + ', cx, y, size, INK2, t, max(tw, parts[i + 1][2]), 'semi', a=a); cx += wp


def g2(c, t):
    k = 'g2'; t0, c1, c2, c3, c4 = cues(k, 4)
    board(c, t); head2(c, 'disaccharide', '= two sugars', t, ww(k, 'disaccharide') - 0.2, ww(k, 'two', 1))
    XS = (350, 960, 1570); YP, s = 410, 0.78
    tthree = ww(k, 'three')
    for i, x in enumerate(XS):
        panel(c, x - 262, 235, x + 262, 965, 0.75 * (ua(t, t0 + 0.2, 0.5) if i == 0 else ua(t, tthree - 0.1 + 0.2 * (i - 1), 0.4)))
    # maltose
    tg1, tg2, tmal, tstarch = ww(k, 'glucose', 0, c2 - 0.2), ww(k, 'glucose', 1, c2 - 0.2), ww(k, 'maltose'), ww(k, 'starch')
    with _coral():
        S.pair(c, XS[0], YP + 3 * breathe(t), s, 'maltose', a=ua(t, t0 + 0.3, 0.5), lit=0.7 * pulse(t, ww(k, 'joined') - 0.2, 1.2))
    _plus_line(c, [('glucose', S.GLU, tg1), ('glucose', S.GLU, tg2)], XS[0], 676, 42, t, teq=tmal)
    tx(c, 'maltose', XS[0], 596, 70, CREAM, t, tmal, 'xb', 'center')
    O.wheat(c, XS[0], 830, 0.82, ua(t, tstarch - 0.2, 0.4), rot=8)
    # sucrose: the second glucose is swapped for fructose
    tsw, tfr, twhat, tsuc, ttable = ww(k, 'swap'), ww(k, 'fructose'), ww(k, 'what'), ww(k, 'sucrose'), ww(k, 'table')
    a2 = ua(t, c3 - 0.3, 0.5)
    if a2 > 0.01:
        u = ua(t, tfr - 0.5, 0.8); x = XS[1]; yy = YP + 3 * breathe(t, 1.3)
        with _coral():
            if u <= 0.001:
                S.pair(c, x, yy, s, 'maltose', a=a2)
            elif u >= 0.999:
                S.pair(c, x, yy, s, 'sucrose', a=a2)
            else:
                c.save(); c.clipRect(skia.Rect(x - 400, 0, x, H)); S.pair(c, x, yy, s, 'maltose', a=a2); c.restore()
                c.save(); c.clipRect(skia.Rect(x, 0, x + 400, H))
                c.save(); c.translate(0, 90 * u); S.pair(c, x, yy, s, 'maltose', a=a2 * (1 - u)); c.restore()
                c.save(); c.translate(0, -90 * (1 - u)); S.pair(c, x, yy, s, 'sucrose', a=a2 * u); c.restore()
                c.restore()
        _plus_line(c, [('glucose', S.GLU, tsw), ('fructose', S.FRU, tfr)], x, 676, 42, t, teq=tsuc)
        q = ua(t, twhat - 0.1, 0.3) * (1 - ua(t, tsuc - 0.25, 0.25))
        text(c, '?', x, 604, 84, AMBER, q, 'xb', 'center')
        tx(c, 'sucrose', x, 596, 70, CREAM, t, tsuc, 'xb', 'center')
        O.sugar_bowl(c, x, 838, 0.8, ua(t, ttable - 0.2, 0.4))
    # lactose: galactose joined to glucose
    tgl, tga, tlac, tmilk = ww(k, 'glucose', 0, c4 - 0.2), ww(k, 'galactose'), ww(k, 'lactose'), ww(k, 'milk')
    a3 = ua(t, c4 - 0.2, 0.5)
    if a3 > 0.01:
        with _coral():
            S.pair(c, XS[2], YP + 3 * breathe(t, 2.6), s, 'lactose', a=a3)
        _plus_line(c, [('glucose', S.GLU, tgl), ('galactose', GALC, tga)], XS[2], 676, 42, t, teq=tlac)      # the spoken order
        tx(c, 'lactose', XS[2], 596, 70, CREAM, t, tlac, 'xb', 'center')
        O.milk(c, XS[2], 838, 0.8, ua(t, tmilk - 0.2, 0.4))


# ---------------------------------------------------------------- g3: hydrolysis, lactase, lactose intolerance

def _hyd(c, x, y, s, u, own_water=True):
    """S.hydrolysis; with own_water False the reaction's own water molecule is left out (the board flies it in)"""
    if own_water: return S.hydrolysis(c, x, y, s, u)
    ow, og = S.water, S._glow
    S.water = lambda *a, **kw: None
    S._glow = lambda c_, x_, y_, r_, col, a_=1.0: None if col == S.WATER else og(c_, x_, y_, r_, col, a_)
    try:
        return S.hydrolysis(c, x, y, s, u)
    finally:
        S.water, S._glow = ow, og


_TR = None


def _tract():
    global _TR
    if _TR is None: _TR = O.Tract(1400, 632, 0.95)
    return _TR


def _mini(c, x, y, ang, s, a):
    """a small lactose pair riding along a tube"""
    if a <= 0.01: return
    an = (ang + 90) % 180 - 90
    c.save(); c.translate(x, y); c.rotate(an)
    with _coral(): S.pair(c, 0, 0, s, 'lactose', a=a)
    c.restore()


def g3(c, t):
    k = 'g3'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    thy = ww(k, 'hydrolysis')
    head(c, 'The reaction runs backward', t, t0 - 1, thy - 0.2)
    head(c, 'hydrolysis', t, thy, None, ACC)
    # ---- A: water goes back across the bond and the two sugars come apart
    aA = 1 - ua(t, c2 - 0.5, 0.5)
    if aA > 0.01:
        CX, CY, RS = 960, 545 + 3 * breathe(t, 0, 1, 1.5) * (1 - ua(t, ww(k, 'adds') - 0.6, 0.5) + ua(t, ww(k, 'apart') + 1.2, 0.8)), 1.4
        tenz, tadd, tapart = ww(k, 'enzyme'), ww(k, 'adds'), ww(k, 'apart')
        tarr = ww(k, 'water') + 0.5
        u = _key(t, [(tarr, 0.0), (tarr + 0.9, 0.34), (tapart + 0.2, 1.0)])
        r0 = S._reaction(c, CX, CY, RS, 1.0, draw=False)
        if aA < 0.995: c.saveLayerAlpha(None, int(255 * aA))
        # "runs backward": an arrow sweeps right to left over the pair, then the bond is pointed at
        tback = ww(k, 'runs')
        ub_ = ua(t, tback - 0.1, 1.0); ab_ = 1 - ua(t, tadd - 0.9, 0.6)
        if ub_ > 0.01 and ab_ > 0.01:
            K.arrow(c, (CX + 330, 262), (CX - 330, 262), INK2, 9, ub_, ab_, 0.16, 30)
        ea = ua(t, tenz - 0.3, 0.6) * (1 - ua(t, tapart + 0.5, 0.9))
        ey = 120 * (1 - ua(t, tenz - 0.3, 0.9)) + 130 * ua(t, tapart + 0.4, 1.0)
        S.enzyme(c, r0['bridge'][0], r0['bridge'][1] + 10 + ey, 1.3, 'alpha', open=0.5 * ua(t, tapart - 0.4, 0.8), a=ea,
                 lit=0.6 * pulse(t, tenz - 0.1, 1.2))
        res = _hyd(c, CX, CY, RS, u, own_water=t >= tarr)
        if t < tarr:
            fa = ua(t, tadd - 0.5, 0.4); fu = sm((t - (tadd - 0.5)) / (tarr - tadd + 0.5))
            wx, wy = r0['water']
            px = lerp(wx + 430, wx, fu); py = lerp(wy - 40, wy, fu) - 70 * math.sin(math.pi * fu)
            if fa > 0.01:
                K.glow(c, px, py + 6 * RS, 80 * RS, S.WATER, 0.25 * fa)
                S.water(c, px, py, 1.25 * RS, 0.0 + 40 * (1 - fu), fa, letters=True)
        pb = pulse(t, ww(k, 'glycosidic') - 0.2, 1.6)
        if pb > 0.01: K.glow(c, r0['bridge'][0], r0['bridge'][1], 80, S.BRIDGE, 0.7 * pb)
        wd = K.width('hydrolysis', 96, 'hand')
        hw(c, 'hydrolysis', W / 2 - wd / 2, 912, 96, CREAM, t, thy, 0.7)
        tx(c, 'adds water back', W / 2, 982, 44, INK2, t, thy + 0.9, 'semi', 'center')
        if aA < 0.995: c.restore()
    # ---- B: lactose and the enzyme that fits it
    aB = ua(t, c2 - 0.1, 0.6)
    if aB > 0.01:
        sl = ua(t, c3 - 0.7, 1.1)
        LX, LY, s = lerp(W / 2, 480, sl), lerp(478, 440, sl), lerp(1.2, 0.9, sl)
        tfits, tlac, tsplit, tlase = ww(k, 'fits'), ww(k, 'lactose', 0, c2), ww(k, 'splits'), ww(k, 'lactase')
        tlittle, tmiss = ww(k, 'little'), ww(k, 'missing')
        gone = ua(t, tlittle - 0.3, 0.9)                      # very little lactase: the enzyme fades to a ghost
        cutu = ua(t, tsplit + 0.1, 0.9)
        back = ua(t, tlittle + 0.5, 0.7)                      # with no enzyme the next lactose stays whole
        rise = ua(t, tfits - 1.2, 1.0)
        ea = aB * rise * (1 - 0.8 * gone) + 0.25 * pulse(t, tmiss - 0.2, 1.6) * gone
        S.enzyme(c, LX, LY + 9 * s + 130 * (1 - rise), s, 'beta', open=0.8 * (1 - rise) + 0.35 * pulse(t, tsplit - 0.2, 0.8), a=min(1.0, ea), seed=2,
                 lit=0.7 * pulse(t, tfits - 0.2, 1.2))
        with _coral():
            S.pair(c, LX, LY, s, 'lactose', a=aB * (1 - back) * (1 - 0.0), split=cutu)
            if back > 0.01: S.pair(c, LX, LY + 3 * breathe(t), s, 'lactose', a=aB * back)
        # the water that goes in
        wu = sm((t - (tsplit - 0.9)) / 0.9)
        if 0 < wu and cutu < 0.5:
            S.water(c, lerp(LX - 322 * s, LX, wu), lerp(LY - 255 * s, LY - 33 * s, wu), 0.89 * s, 30 * (1 - wu), ua(t, tsplit - 0.9, 0.3) * (1 - ua(t, tsplit, 0.25)))
        check(c, LX + 278 * s, LY + 189 * s, 1.1 * s / 0.9, ua(t, tfits, 0.3) * (1 - ua(t, c3 - 0.8, 0.5)), ACC)
        tx(c, 'lactose', LX, LY - 156 * s, 62, CREAM, t, tlac, 'xb', 'center', a=aB)
        tx(c, 'lactase', LX, LY + 389 * s, 62, mixc(S.ENZ, WHITE, 0.3), t, tlase, 'xb', 'center', a=aB * (1 - 0.3 * gone))       # never under 70 percent
        ul = ua(t, tlittle - 0.1, 0.5)
        hw(c, 'very little', LX - K.width('very little', 60, 'hand') / 2, 862, 60, AMBER, t, tlittle - 0.4, 0.6)
    # ---- C: uncut lactose reaches the bacteria of the large intestine
    aC = ua(t, c3 - 0.3, 0.7)
    if aC > 0.01:
        T = _tract(); T.draw(c, aC, t)
        tpass, tbact, tlarge, tfeed, tgas, tint = ww(k, 'passes'), ww(k, 'bacteria'), ww(k, 'large'), ww(k, 'feed'), ww(k, 'gas'), ww(k, 'intolerance')
        NP = 5
        tgt = [0.40, 0.33, 0.26, 0.19, 0.12]
        eat = ua(t, tfeed, 1.3)
        # the bacteria that live in the large intestine
        rs = np.random.default_rng(4)
        homes = [0.1, 0.17, 0.23, 0.3, 0.36, 0.44, 0.55, 0.66, 0.78, 0.88]
        for j, uh in enumerate(homes):
            off = rs.uniform(-22, 22); ph = rs.uniform(0, 6.28)
            near = min(range(NP), key=lambda q: abs(tgt[q] - uh))
            uu_ = lerp(uh, tgt[near] + 0.022 * (1 if j % 2 else -1), eat * (1 if abs(tgt[near] - uh) < 0.08 else 0))
            x, y, an = T.large(uu_ + 0.006 * math.sin(t * 1.1 + ph))
            nx, ny = -math.sin(math.radians(an)), math.cos(math.radians(an))
            o_ = off * (1 - 0.6 * eat) + 5 * math.sin(t * 1.7 + ph)
            O.rod(c, x + nx * o_, y + ny * o_, 0.78, an + 25 * math.sin(t * 0.9 + ph), aC, t + ph)
        # the lactose pairs
        for i in range(NP):
            ts_ = tpass - 1.6 + 0.42 * i
            us = (t - ts_) / 3.0
            if us <= 0: continue
            if us < 1:
                x, y, an = T.small(sm(us) if us < 0.5 else us * 0 + (0.5 + (us - 0.5) * 1.0) if False else us)
                _mini(c, x, y, an, 0.17, aC * ua(t, ts_, 0.4))
            else:
                ul_ = min(1.0, (t - ts_ - 3.0) / 1.9)
                x, y, an = T.large(lerp(0.065, tgt[i], sm(ul_)))
                _mini(c, x, y + 3 * math.sin(t * 2 + i), an, 0.17 * (1 - 0.9 * eat), aC * (1 - eat))
        # gas
        gu = (t - (tgas - 0.9))
        if gu > 0:
            for i in range(11):
                u0 = tgt[i % NP] + 0.03 * ((i * 7) % 5 - 2) / 2
                born = 0.22 * i
                if gu < born: continue
                age = gu - born
                x, y, an = T.large(min(0.72, u0 + 0.012 * age))
                rr_ = (10 + (i * 5) % 10) * sm(age / 0.8)
                O.bubble(c, x + 16 * math.sin(i * 2.4) + 3 * math.sin(t * 2 + i), y + 14 * math.cos(i * 1.7) - 5 * math.sin(t * 1.3 + i), rr_, aC)
        # labels
        lx_, ly_, _ = T.large(0.215)
        callout(c, t, tlarge, 'large intestine', (lx_ - 34, ly_), 1085, 470, -1, 44, CREAM)
        bx_, by_, _ = T.large(0.1)
        callout(c, t, tbact, 'bacteria', (bx_ - 34, by_), 1085, 740, -1, 44, CREAM, dot=O.BACT)
        gx_, gy_, _ = T.large(0.62)
        callout(c, t, tgas, 'gas', (gx_ + 40, gy_), 1722, 560, 1, 48, CREAM, dot=WHITE)
        tx(c, 'lactose intolerance', 480, 968, 62, CREAM, t, tint - 0.5, 'xb', 'center')


SCENES = {'promise': promise, 'why': why, 'm1': m1, 'm2': m2, 'm3': m3, 'm4': m4, 'g1': g1, 'g2': g2, 'g3': g3}
