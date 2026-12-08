"""The practice moments of yt-apbio-03-carbohydrates, in the owner approved "your turn" format (2026-11-24):
1 a full "Your turn" card while the narrator opens the practice, 2 the problem in one panel with numbered tasks and
nothing else, 3 a large countdown beside the tasks ("Pause the video and try it"; drawn by render.py over the question
board), 4 the answer under the same numbers, each step written on as it is said.
Four problems: name the sugar (a beta glucose ring), write the formula (sucrose), which polysaccharide (glycogen),
predict the job (a straight beta chain). Every sugar, chain, water molecule and enzyme comes from sugar.py."""
import math
import re
from contextlib import contextmanager
import skia
import kit as K
import sugar as S
from kit import P, SP, sm, W, H, text, AMBER, GREEN, CREAM, INK2, NAVY
from base import Bt, cue, ua, board, ww, cues, tx, hw, panel, pulse, check, cross, tag

NP = 4
TOPIC = {1: 'name the sugar', 2: 'write the formula', 3: 'which polysaccharide?', 4: 'predict the job'}
TX, TY = 1610, 796          # the countdown's place on every question board
PB = 624                    # the bottom of the problem panel on every question board
TY0, TDY, TSZ = 764, 136, 62  # the numbered tasks under it
NX = 180                    # the numbers' column, the same on the question and the answer
ALPHA, BETA, WATER, BRIDGE = S.ALPHA, S.BETA, S.WATER, S.BRIDGE
SHADOW = (4, 6, 20)
TRAP = K.CORAL
SUC_BOND = S.ALPHA          # the sucrose bridge exactly as sugar.pair('sucrose') draws it in g2: amber arms, coral oxygen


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


def soft(col, a, r):
    return P(col, a, MaskFilter=K.blur(r))


# ------------------------------------------------------------------ the four step frame
def head(c, t, t0, n, answer=False):
    a = ua(t, t0, 0.3)
    if a <= 0.01: return
    s = 'ANSWER' if answer else 'YOUR TURN'; w = K.width(s, 44, 'xb') + 80
    c.drawRRect(rr(90, 60, 90 + w, 136, 38), P(GREEN if answer else AMBER, 255 * a)); text(c, s, 90 + w / 2, 114, 44, NAVY, a, 'xb', 'center')
    text(c, f'practice {n} of {NP}', 90 + w + 30, 116, 50, INK2, a, 'semi')


def yt_card(c, t, t0, t1, n):
    """the full card, on screen while he opens the practice"""
    a = ua(t, t0 - 0.1, 0.3) * (1 - ua(t, t1 - 0.3, 0.3))
    if a <= 0.01: return False
    u = ua(t, t0, 0.5)
    c.saveLayerAlpha(None, int(255 * a))
    c.drawCircle(960, 400, 120 * (0.85 + 0.15 * u) + 3 * math.sin((t - t0) * 2.4), P(AMBER))
    c.drawRRect(rr(915, 345, 945, 455, 8), P(NAVY)); c.drawRRect(rr(975, 345, 1005, 455, 8), P(NAVY))
    text(c, 'Your turn', 960, 660, 130, CREAM, 1.0, 'xb', 'center')
    c.drawRect(skia.Rect(960 - 60 * u, 700, 960 + 60 * u, 708), P(AMBER))
    text(c, f'practice {n} of {NP}: {TOPIC[n]}', 960, 790, 48, INK2, ua(t, t0 + 0.3, 0.4), 'semi', 'center')
    c.restore()
    return t < t1 - 0.3


def num(c, n, x, y, a, s=1.0):
    if a > 0.01: c.drawCircle(x, y - 20 * s, 42 * s, P(AMBER, 255 * a)); text(c, str(n), x, y, 52 * s, NAVY, a, 'xb', 'center')


def tasks(c, t, items, y0=TY0, dy=TDY, size=TSZ, bump=None):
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


def pillx(c, s, t, t0, y, x, size=48, col=TRAP):
    """a rimmed pill whose left edge is x (x None: centred on the frame)"""
    w = K.width(s, size, 'xb') + 68
    if x is None: x = W / 2 - w / 2
    K.pill(c, s, x + w / 2, y, col, size, ua(t, t0, 0.4), kind='xb', pad=34)
    return w


def clue_ring(c, x, y, s, up, col, a=1.0, lit=0.0):
    """the clue ring of the cards: the simple ring with ONE group drawn large enough to read on a phone, the
    hydroxyl of carbon 1 pointing down (alpha) or up (beta)"""
    if a <= 0.01: return
    if a < 0.995: c.saveLayerAlpha(None, int(255 * a))
    cx, cy = S.tanchor('C1', x, y, s)
    d = -1 if up else 1
    ey = cy + d * 96 * s
    c.drawLine(cx, cy, cx, ey, SP(col, 9, 255))
    S.token(c, x, y, s, 'glucose')
    py = ey + d * 30
    if lit > 0.01: halo(c, cx, py, 80, col, lit)
    c.drawRRect(rr(cx - 56, py - 34, cx + 56, py + 34, 34), P((14, 18, 44)))
    c.drawRRect(rr(cx - 56, py - 34, cx + 56, py + 34, 34), SP(col, 4, 255))
    text(c, 'OH', cx, py + 16, 44, col, 1.0, 'xb', 'center')
    if a < 0.995: c.restore()


def card(c, x0, y0, x1, y1, a=1.0, lit=0.0):
    if a <= 0.01: return
    c.drawRRect(rr(x0, y0, x1, y1, 20), P((30, 38, 84), 255 * a))
    if lit > 0.01: c.drawRRect(rr(x0 + 2, y0 + 2, x1 - 2, y1 - 2, 19), SP(AMBER, 4, 255 * lit * a))


def halo(c, x, y, r, col, a):
    if a > 0.01: c.drawCircle(x, y, r, P(col, 120 * min(1.0, a), MaskFilter=K.blur(r * 0.45), BlendMode=skia.BlendMode.kScreen))


# ------------------------------------------------------------------ handwritten formulas with real subscripts
_FP = re.compile(r'([A-Z][a-z]?|[^A-Za-z0-9]+)(\d*)')


def fparts(s):
    return [(m.group(1), m.group(2)) for m in _FP.finditer(s)]


def fwid(s, size):
    f, fs = K.font('hand', size), K.font('hand', size * 0.58)
    return sum(f.measureText(el) + (fs.measureText(n) + size * 0.06 if n else 0) + size * 0.03 for el, n in fparts(s))


def fml(c, s, x, y, size, col, t=None, times=None, d=0.45, a=1.0, align='left', bump=None):
    """a formula written by hand, the numbers as real subscripts. times: one start time for the whole string, or one
    for each element (C, H, O ...), so a piece is written on as it is said. bump: {index: 0..1} swells one piece.
    Returns [(x, width)] of the pieces."""
    f, fs = K.font('hand', size), K.font('hand', size * 0.58)
    parts = fparts(s)
    ws = [f.measureText(el) + (fs.measureText(n) + size * 0.06 if n else 0) + size * 0.03 for el, n in parts]
    tot = sum(ws)
    if align == 'center': x -= tot / 2
    elif align == 'right': x -= tot
    xs = []; cx = x
    whole = None
    if times is not None and not isinstance(times, (list, tuple)): whole = ua(t, times, d)
    for i, ((el, n), w) in enumerate(zip(parts, ws)):
        xs.append((cx, w))
        if whole is not None: u = sm((whole * (tot + 8) - (cx - x)) / max(1.0, w))
        elif times is None: u = 1.0
        else: u = ua(t, times[i], d)
        if u > 0.001 and a > 0.01:
            b = (bump or {}).get(i, 0.0)
            c.save()
            if b > 0.01: c.translate(cx + w / 2, y - size * 0.3); c.scale(1 + 0.16 * b, 1 + 0.16 * b); c.translate(-cx - w / 2, -y + size * 0.3)
            c.clipRect(skia.Rect(cx - 4, y - size * 1.25, cx + (w + 6) * u, y + size * 0.7))
            c.drawString(el, cx, y, f, P(col, 255 * a))
            if n: c.drawString(n, cx + f.measureText(el) + size * 0.03, y + size * 0.27, fs, P(col, 255 * a))
            c.restore()
        cx += w
    return xs


def strike(c, x0, x1, y, u, col=TRAP, w=9):
    if u > 0.01: c.drawLine(x0 - 10, y + 12, x0 - 10 + (x1 - x0 + 20) * sm(u), y + 12 - 30 * sm(u), SP(col, w, 240))


# ------------------------------------------------------------------ sucrose at token size (glucose carbon 1 to fructose carbon 2)
def sucrose(c, x, y, s, a=1.0, split=0.0, lit=0.0, bob=(0.0, 0.0)):
    """the same picture as sugar.pair('sucrose') with the bridge arms plain and the bridging oxygen coral; split 0..1
    moves the halves apart and drops the bridge. Returns left, right, bridge."""
    if a <= 0.01: return dict(left=(x, y), right=(x, y), bridge=(x, y))
    sp = sm(split) * 150 * s
    cl, cr = x - (35 + 120) * s - sp, x + (35 + 104) * s + sp
    yl, yr = y + bob[0] * sm(split), y + bob[1] * sm(split)
    pm = (x, y + S.VDEPTH * s)
    if a < 0.995: c.saveLayerAlpha(None, int(255 * a))
    if split < 0.5: S._bridge(c, (cl + 120 * s, yl), pm, (cr - 104 * s, yr - 4 * s), s, SUC_BOND, True, lit, 1 - sm(split / 0.4))
    S.token(c, cl, yl, s, 'glucose'); S.token(c, cr, yr, s, 'fructose', turned=True)
    if a < 0.995: c.restore()
    return dict(left=(cl, yl), right=(cr, yr), bridge=pm)


# ------------------------------------------------------------------ practice 1: name the sugar
def p1q(c, t):
    k = 'p1q'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    if yt_card(c, t, t0, c1, 1): return
    head(c, t, c1 - 0.2, 1)
    pa = ua(t, c1 - 0.2, 0.4)
    panel(c, 90, 190, 1830, PB, pa)
    tf, tc, th, tu = ww(k, 'formula') - 0.1, ww(k, 'carbon') - 0.15, ww(k, 'hydroxyl') - 0.15, ww(k, 'up') - 0.2
    tal, tbe = ww(k, 'alpha') - 0.1, ww(k, 'beta') - 0.1
    tfr = ww(k, 'fructose') - 0.1; tsame = ww(k, 'same') - 0.1
    twhat = ww(k, 'what') - 0.15; tg2 = ww(k, 'glucose', 0, twhat) - 0.1; tf2 = ww(k, 'fructose', 0, twhat) - 0.1
    tcmp = ww(k, 'compared') - 0.1
    rx, ry, rs = 476, 418, 1.3
    cmp_ = pulse(t, tcmp, 1.1)
    # the ring: beta glucose (carbon 1 hydroxyl up, carbon 4 hydroxyl down). The lit colour is neutral: no answer given away.
    g = ua(t, th, 0.4) * (0.55 + 0.2 * math.sin(t * 2.2)) + 0.4 * (pulse(t, tu, 0.8) + pulse(t, tal, 0.6) + pulse(t, tbe, 0.6))
    lit = {'OH1': (CREAM, min(1.0, g))} if g > 0.02 else {}
    n1 = ua(t, tc, 0.4)
    if n1 > 0.02: lit['C1'] = (CREAM, n1 * (0.6 + 0.4 * pulse(t, tc, 1.0)))
    halo(c, rx, ry, 190, S.GLU, 0.7 * (pulse(t, tg2, 0.9) + cmp_))
    S.ring(c, rx, ry, rs, 'beta', lit=lit, numbers=n1 > 0.02, num_a=n1, a=ua(t, c1 - 0.1, 0.4))
    ox, oy = S.anchor('beta', 'OH1', rx, ry, rs)
    au = ua(t, tu, 0.5)
    if au > 0.01:
        bob = 5 * math.sin(t * 2.6)
        K.arrow(c, (ox + 104, oy + 88 + bob), (ox + 104, oy - 36 + bob), CREAM, 9, au)
    # the words of the problem
    X0 = 890; yF = 336
    tx(c, 'formula', X0, yF - 16, 46, INK2, t, tf, 'semi')
    xs = fml(c, 'C6H12O6', X0 + K.width('formula', 46, 'semi') + 34, yF, 112, CREAM, t, [wx(k, 'C') - 0.1, wx(k, 'H') - 0.1, wx(k, 'O') - 0.1],
             bump={i: pulse(t, tsame + 0.15 * i, 0.7) for i in range(3)})
    xa, xb = xs[0][0], xs[-1][0] + xs[-1][1]
    # "and fructose has that same formula": a fructose comes in beside the formula, and the formula is tied to it
    fx, fy, fs_ = 1668, yF - 26 + 2 * math.sin(t * 1.3), 0.6
    fa = ua(t, tfr, 0.45)
    halo(c, fx, fy, 120, S.FRU, 0.8 * (pulse(t, tf2, 0.9) + cmp_) + 0.5 * pulse(t, tsame, 0.9))
    S.token(c, fx - 30 * (1 - fa), fy, fs_, 'fructose', a=fa)
    us = ua(t, tsame + 0.1, 0.6)
    if us > 0.01:
        xe = fx + 84                                                     # one underline runs on under the fructose
        p = skia.Path(); p.moveTo(xa, yF + 40); p.quadTo((xa + xe) / 2, yF + 54, xa + (xe - xa) * us, yF + 42); c.drawPath(p, SP(AMBER, 6, 235))
    tx(c, 'On carbon 1, the hydroxyl group', X0, 484, 56, CREAM, t, tc, 'semi')
    tx(c, 'points up, above the ring.', X0, 564, 56, CREAM, t, ww(k, 'points') - 0.15, 'semi')
    # the tasks: the second is written when he asks it, and its two sugars are underlined as he names them
    tasks(c, t, (('alpha glucose or beta glucose?', c2),))
    y2 = TY0 + TDY; a2 = ua(t, twhat, 0.35)
    num(c, 2, NX, y2, a2, 1 + 0.14 * cmp_)
    s2 = 'the word for glucose and fructose?'
    tx(c, s2, NX + 80, y2, TSZ, CREAM, t, twhat, 'xb')
    for w_, tt, col in (('glucose', tg2, S.GLU), ('fructose', tf2, S.FRU)):
        u = ua(t, tt, 0.4)
        if u > 0.01:
            x0_ = NX + 80 + K.width(s2[:s2.index(w_)], TSZ, 'xb'); x1_ = x0_ + K.width(w_, TSZ, 'xb')
            c.drawLine(x0_, y2 + 20, x0_ + (x1_ - x0_) * u, y2 + 20, SP(col, 8, 255))


def p1a(c, t):
    k = 'p1a'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, t, t0, 1, True)
    y1, y2 = 300, 664
    tb = ww(k, 'beta') - 0.15
    thy, tup = ww(k, 'hydroxyl') - 0.15, ww(k, 'up') - 0.2
    tA1, tB1, tB2, tA2 = wx(k, 'a', 0, t0 + 8) - 0.1, wx(k, 'b', 0) - 0.1, wx(k, 'b', 1) - 0.1, wx(k, 'a', 0, t0 + 10.5) - 0.1
    tbl, tab = ww(k, 'alpha', 0, t0 + 11) - 0.1, ww(k, 'beta', 0, t0 + 12) - 0.1
    tbelow, tabove = ww(k, 'below') - 0.1, ww(k, 'above') - 0.1
    tiso = ww(k, 'isomers') - 0.15
    tsame, tdiff = ww(k, 'same', 0, c2) - 0.1, ww(k, 'different') - 0.1
    ttrap = ww(k, 'trap') - 0.2; tmol = ww(k, 'same', 0, c3) - 0.1; tmatch = ww(k, 'formulas') - 0.15
    tcount, tarr = ww(k, 'counts') - 0.3, ww(k, 'arranged') - 0.2
    # ---- the picture: the ring, then glucose and fructose side by side
    m = ua(t, c2 - 0.5, 0.9)                                             # the ring moves aside to make room for fructose
    GX, FX, RY, RS = 1195, 1625, 420, 0.95
    gx, gy, gs = 1370 + (GX - 1370) * m, 600 + (RY - 600) * m, 1.9 + (RS - 1.9) * m      # alone it fills the right half, top to bottom
    fx, fy, fs_ = FX, RY, RS
    g = ua(t, thy, 0.4) * (0.6 + 0.2 * math.sin(t * 2.2)) + 0.4 * pulse(t, tup, 0.8) + 0.4 * pulse(t, tabove, 0.9)
    lit = {'OH1': (BETA, min(1.0, g) * (1 - 0.6 * m))} if g > 0.02 else {}
    one = ua(t, ww(k, 'carbon') - 0.15, 0.4) * (1 - ua(t, c2 - 0.6, 0.4))
    if one > 0.02: lit['C1'] = (CREAM, one)
    ra = ua(t, t0, 0.35)
    dif = pulse(t, tdiff, 1.3) + pulse(t, tarr, 1.3) + 0.7 * pulse(t, tmol, 1.0)
    halo(c, gx, gy, 190, S.GLU, 0.8 * dif * m); halo(c, fx, fy, 190, S.FRU, 0.8 * dif * m)
    S.ring(c, gx, gy, gs, 'beta', lit=lit, numbers=one > 0.02, num_a=one, a=ra)
    S.ring(c, fx, fy, fs_, 'fructose', a=ua(t, ww(k, 'fructose') - 0.2, 0.5))
    # alpha below (a faint amber place under carbon 1), beta above (the real group, teal)
    gh = ua(t, tbelow - 0.2, 0.4) * (1 - ua(t, c2 - 0.9, 0.4))
    if gh > 0.01:
        cx1, cy1 = S.anchor('alpha', 'C1', gx, gy, gs); ax, ay = S.anchor('alpha', 'OH1', gx, gy, gs)
        dp = SP(ALPHA, 6, 230 * gh); dp.setPathEffect(skia.DashPathEffect.Make([10, 10], 0)); c.drawLine(cx1, cy1 + 8, ax, ay - 32, dp); c.drawCircle(ax, ay, 30, dp)
        text(c, 'alpha', ax + 50, ay + 16, 46, ALPHA, gh, 'xb')
    bh = ua(t, tabove - 0.2, 0.4) * (1 - ua(t, c2 - 0.9, 0.4))
    if bh > 0.01:
        bx, by = S.anchor('beta', 'OH1', gx, gy, gs); text(c, 'beta', bx + 100, by + 16, 46, BETA, bh, 'xb')
    # the same formula under both rings; "the formulas match": both swell and are underlined
    mt = pulse(t, tmatch, 1.0)
    fb = {i: pulse(t, tcount + 0.12 * i, 0.8) + mt for i in range(3)}
    yF = 676
    for x_, dt in ((gx, 0.0), (fx, 0.35)):
        xs = fml(c, 'C6H12O6', x_, yF, 84, CREAM, t, tsame + dt, 0.7, align='center', bump=fb)
        um = ua(t, tmatch + dt * 0.5, 0.45)
        if um > 0.01:
            xa, xb = xs[0][0], xs[-1][0] + xs[-1][1]
            c.drawLine(xa, yF + 44, xa + (xb - xa) * um, yF + 44, SP(AMBER, 6, 235))
    # the trap: "the same molecule". The equals sign is written as he starts the sentence and struck on "trap".
    eq = ua(t, c3 - 0.3, 0.3)
    if eq > 0.01:
        ex, ey = (gx + fx) / 2 - 6, RY
        q = 1 + 0.3 * pulse(t, tmol, 0.9)
        c.save(); c.translate(ex, ey); c.scale(q, q)
        for dy in (-14, 14): c.drawLine(-30, dy, -30 + 60 * eq, dy, SP(CREAM, 9, 255))
        su = ua(t, ttrap, 0.35)
        if su > 0.01: c.drawLine(-26, 42, -26 + 52 * su, 42 - 84 * su, SP(TRAP, 10, 255))
        c.restore()
        ta = ua(t, ttrap + 0.1, 0.3)
        if ta > 0.01:
            c.save(); c.translate(ex, ey + 116); c.scale(1 + 0.15 * pulse(t, ttrap + 0.1, 0.6), 1 + 0.15 * pulse(t, ttrap + 0.1, 0.6)); tag(c, 'trap', 0, 0, TRAP, ta, 40); c.restore()
    # ---- 1 beta glucose
    num(c, 1, NX, y1, ua(t, t0 + 0.1, 0.3))
    hw(c, 'beta glucose', NX + 90, y1 + 14, 120, BETA, t, tb, 0.9)
    # A B B A: four letters in one evenly spaced row, each over the word it stands for
    X0 = NX + 104; LS = 124; PIT = 172; yL, yW = 478, 540
    for i, (L, wd, col, tl_, tw_) in enumerate((('A', 'alpha', ALPHA, tA1, tbl), ('B', 'below', ALPHA, tB1, tbelow),
                                                ('B', 'beta', BETA, tB2, tab), ('A', 'above', BETA, tA2, tabove))):
        lw = hwid(L, LS); cx = X0 + 50 + i * PIT
        q = 1 + 0.14 * pulse(t, tw_, 0.6)
        c.save(); c.translate(cx, yL - 40); c.scale(q, q); hw(c, L, -lw / 2, 40, LS, col, t, tl_, 0.35); c.restore()
        tx(c, wd, cx, yW, 46, col, t, tw_, 'xb', 'center')
    # ---- 2 isomers
    num(c, 2, NX, y2, ua(t, c2 - 0.1, 0.3))
    hw(c, 'isomers', NX + 90, y2 + 14, 120, CREAM, t, tiso, 0.8)
    tx(c, 'same atoms,', NX + 96, y2 + 96, 52, INK2, t, tsame, 'semi')
    tx(c, 'different arrangement', NX + 96, y2 + 160, 52, INK2, t, tdiff, 'semi')
    pillx(c, 'a formula counts atoms, not arrangement', t, ww(k, 'formula', 0, c3 + 3) - 0.2, 940, None)


# ------------------------------------------------------------------ practice 2: write the formula
def p2q(c, t):
    k = 'p2q'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    if yt_card(c, t, t0, c1, 2): return
    head(c, t, c1 - 0.2, 2)
    panel(c, 90, 190, 1830, PB, ua(t, c1 - 0.2, 0.4))
    tsu = ww(k, 'Sucrose') - 0.15; tg, tj, tfr = ww(k, 'glucose') - 0.15, ww(k, 'joined') - 0.15, ww(k, 'fructose') - 0.15
    te = ww(k, 'each') - 0.1; tC = wx(k, 'C') - 0.1; tH = wx(k, 'H') - 0.1
    tcare = ww(k, 'careful') - 0.2
    s = 0.95; yT = 338
    xg, xf, xs = 330, 800, 1470
    bg, bf, bs = 4 * math.sin(t * 1.3), 4 * math.sin(t * 1.3 + 2.1), 4 * math.sin(t * 1.1 + 4.0)
    S.token(c, xg, yT + bg, s, 'glucose', a=ua(t, tg, 0.4))
    hw(c, '+', (xg + xf) / 2 - hwid('+', 96) / 2 - 6, yT + 30, 96, CREAM, t, tj, 0.3)
    S.token(c, xf, yT + bf, s, 'fructose', a=ua(t, tfr, 0.4))
    K.arrow(c, (1000, yT), (1130, yT), CREAM, 9, ua(t, tfr + 0.3, 0.5))
    halo(c, xs, yT, 200, AMBER, 0.5 * pulse(t, c2, 1.2) + 0.5 * pulse(t, tcare + 1.0, 1.4))
    sucrose(c, xs, yT + bs, s, ua(t, tsu, 0.4), lit=0.6 * pulse(t, tj, 1.0))
    for x_, s_, tt in ((xg, 'glucose', tg), (xf, 'fructose', tfr), (xs, 'sucrose', tsu)):
        tx(c, s_, x_, 492, 54, CREAM, t, tt + 0.1, 'semi', 'center')
    fml(c, 'C6H12O6', xg, 582, 80, CREAM, t, [tC, tH, wx(k, 'O') - 0.1], align='center', bump={i: pulse(t, te, 0.6) for i in range(3)})
    fml(c, 'C6H12O6', xf, 582, 80, CREAM, t, [tC + 0.2, tH + 0.2, wx(k, 'O') + 0.1], align='center', bump={i: pulse(t, te + 0.3, 0.6) for i in range(3)})
    qa = ua(t, c2, 0.4)
    if qa > 0.01:
        q = 1 + 0.12 * math.sin(t * 2.6) * ua(t, c2 + 0.5, 0.5)
        c.save(); c.translate(xs, 558); c.scale(q, q); K.text(c, '?', 0, 30, 96, AMBER, qa, 'xb', 'center'); c.restore()
    tasks(c, t, (('the formula of sucrose?', c2 + 0.3),), y0=TY0 + 10, size=76)
    wp = pillx(c, 'the obvious answer is wrong', t, ww(k, 'obvious') - 0.2, 922, 138)


def p2a(c, t):
    k = 'p2a'; t0, c1, c2, c3, c4 = cues(k, 4)
    board(c, t); head(c, t, t0, 2, True)
    yA, yB, yC = 330, 520, 720
    X0 = NX + 96; SZ = 124
    num(c, 1, NX, yA, ua(t, t0 + 0.1, 0.3))
    # the trap sum: just adding the two sugars
    tA = [ww(k, 'twelve') - 0.15, ww(k, 'twenty') - 0.15, ww(k, 'twelve', 1) - 0.15]
    ttrap = ww(k, 'trap') - 0.15
    dim = 1 - 0.45 * ua(t, ttrap + 0.5, 0.6)
    xa = fml(c, 'C12H24O12', X0, yA + 16, SZ, CREAM, t, tA, 0.5, a=dim)
    strike(c, xa[0][0], xa[-1][0] + xa[-1][1], yA - 22, ua(t, ttrap, 0.45))
    # minus one water
    twat = ww(k, 'water') - 0.2; t2h, t1o = ww(k, 'two', 0, c2) - 0.15, ww(k, 'oxygen', 0, c2) - 0.2
    hw(c, '−', X0, yB + 16, SZ, WATER, t, twat - 0.25, 0.3)
    xb = fml(c, 'H2O', xa[1][0], yB + 16, SZ, WATER, t, twat, 0.5, bump={0: pulse(t, t2h, 0.9), 1: pulse(t, t1o, 0.9)})
    # the real formula, each column under the one it came from
    tC = [ww(k, 'twelve', 0, c3) - 0.15, ww(k, 'twenty', 0, c3) - 0.15, ww(k, 'eleven') - 0.15]
    treal = ww(k, 'real') - 0.2
    ru = ua(t, c3 - 0.3, 0.5)
    if ru > 0.01: c.drawLine(X0 - 8, yB + 62, X0 - 8 + (xa[-1][0] + xa[-1][1] - X0 + 16) * ru, yB + 62, SP(INK2, 5, 255))
    xc = fml(c, 'C12H22O11', X0, yC + 16, SZ, GREEN, t, tC, 0.5, bump={1: pulse(t, tC[1] + 0.3, 0.8), 2: pulse(t, tC[2] + 0.3, 0.8)})
    uu = ua(t, treal, 0.6)
    if uu > 0.01:
        x0_, x1_ = xc[0][0], xc[-1][0] + xc[-1][1]
        p = skia.Path(); p.moveTo(x0_, yC + 66); p.quadTo((x0_ + x1_) / 2, yC + 80, x0_ + (x1_ - x0_) * uu, yC + 68); c.drawPath(p, SP(GREEN, 7, 240))
    # ---- the picture: the two sugars join and one water leaves
    px, py, s = 1380, 610, 1.15                                         # larger and lower: fills the right half while the left column is written
    tform, trel = ww(k, 'Forming') - 0.1, ww(k, 'releases') - 0.15
    join = ua(t, tform, trel + 0.2 - tform)
    tevery = ww(k, 'every') - 0.2
    bl = pulse(t, ww(k, 'bond', 0, c2) - 0.2, 1.2) + pulse(t, tevery, 1.6)
    halo(c, px, py + 36, 130, BRIDGE, 0.8 * bl)
    r = sucrose(c, px, py, s, ua(t, t0, 0.4), split=1 - join, lit=min(1.0, bl), bob=(5 * math.sin(t * 1.3), 5 * math.sin(t * 1.3 + 2.0)))
    lx, rx_ = r['left'][0], r['right'][0]
    tsug = ww(k, 'sugars') - 0.2
    la = ua(t, tsug, 0.4) * (1 - ua(t, tform - 0.1, 0.5))
    if la > 0.01:
        fml(c, 'C6H12O6', lx, py + 200 * s, 74, INK2, a=la, align='center'); fml(c, 'C6H12O6', rx_, py + 200 * s, 74, INK2, a=la, align='center')
        K.text(c, '+', px, py + 28, 96, CREAM, la * (1 - join), 'xb', 'center')
    # the water molecule lifts off the new bond
    wa = ua(t, trel, 0.5)
    if wa > 0.01:
        rise = ua(t, trel, 1.4)
        wxp = px + 6 * math.sin(t * 1.7); wyp = py + 36 - 290 * rise + 5 * math.sin(t * 2.3)
        wb = 1 + 0.2 * (pulse(t, t2h, 0.9) + pulse(t, t1o, 0.9) + pulse(t, ww(k, 'water', 0, c4) - 0.2, 1.0))
        halo(c, wxp, wyp, 110, WATER, 0.6 * (wb - 1) * 5)
        S.water(c, wxp, wyp, 2.0 * wb, rot=8 * math.sin(t * 1.1), a=wa, letters=True)
    tx(c, 'sucrose', px, py + 204 * s, 64, CREAM, t, ww(k, 'sucrose') - 0.15, 'semi', 'center', a=join)
    w_ = K.width('one water for every bond', 48, 'xb') + 68
    pillx(c, 'one water for every bond', t, ww(k, 'subtract') - 0.2, 940, None, col=WATER)


# ------------------------------------------------------------------ objects (built from ref/objects.png)
LIV, LIV2, LIVH, LIG = (168, 74, 60), (136, 54, 50), (198, 104, 84), (236, 180, 140)


def _liver_path():
    p = skia.Path(); p.moveTo(-150, -14)
    p.cubicTo(-152, -78, -84, -96, -8, -88); p.cubicTo(52, -82, 118, -84, 158, -62); p.cubicTo(178, -50, 160, -26, 122, -8)
    p.cubicTo(72, 16, 30, 26, -8, 56); p.cubicTo(-48, 92, -112, 104, -138, 74); p.cubicTo(-152, 52, -150, 18, -150, -14); p.close(); return p


LIVER = _liver_path()


def liver(c, x, y, s, a=1.0):
    """the liver: the large right lobe (on the left of the picture), the smaller left lobe, the pale ligament between"""
    if a <= 0.01: return
    with lay(c, a, x, y, s):
        c.drawOval(skia.Rect(-130, 86, 140, 116), soft(SHADOW, 140, 12))
        c.drawPath(LIVER, P(LIV2))
        c.save(); c.clipPath(LIVER, True)
        c.save(); c.translate(-6, -14); c.drawPath(LIVER, P(LIV)); c.restore()
        left = skia.Path(); left.moveTo(8, -100); left.cubicTo(6, -40, 14, -8, 4, 60); left.lineTo(200, 60); left.lineTo(200, -100); left.close()
        c.drawPath(left, P((0, 0, 0), 26))                                      # the left lobe sits a little behind
        lg = skia.Path(); lg.moveTo(4, -96); lg.cubicTo(2, -50, 10, -16, 2, 34); c.drawPath(lg, SP(LIG, 9))
        c.save(); c.translate(-92, -54); c.rotate(-18); c.drawOval(skia.Rect(-40, -11, 40, 11), P(LIVH, 200)); c.restore()
        c.restore()
        c.drawOval(skia.Rect(-10, 24, 12, 58), P(LIG))                          # the tip of the ligament below the edge


STEM, STEM2, STEMH, LEAF, LEAF2, NODE = (106, 172, 92), (74, 138, 78), (150, 206, 124), (92, 178, 98), (60, 140, 82), (58, 116, 70)


def _leaf(c, x, y, ang, L, wd, sway=0.0):
    c.save(); c.translate(x, y); c.rotate(ang + sway)
    p = skia.Path(); p.moveTo(0, 0); p.cubicTo(L * 0.2, -wd, L * 0.75, -wd * 0.9, L, 0); p.cubicTo(L * 0.75, wd * 0.9, L * 0.2, wd, 0, 0); p.close()
    c.drawPath(p, P(LEAF))
    c.save(); c.clipPath(p, True); c.drawRect(skia.Rect(0, 0, L, wd), P(LEAF2)); c.restore()
    c.drawLine(4, 0, L * 0.9, 0, SP(STEMH, 4, 200))
    c.restore()


def stem(c, x, y, s, a=1.0, t=0.0, lit=0.0):
    """a length of a rainforest plant's stem: a thick jointed stalk with two broad leaves on short stalks"""
    if a <= 0.01: return
    with lay(c, a, x, y, s):
        c.drawOval(skia.Rect(-70, 150, 80, 176), soft(SHADOW, 140, 10))
        sw = 2.0 * math.sin(t * 0.9)
        for (lx, ly, ang, L, wd, ph) in ((16, 20, -28, 150, 44, 0.0), (-16, -50, 208, 136, 40, 1.7)):
            c.drawLine(0, ly + 14, lx * 1.6, ly, SP(STEM2, 9))
            _leaf(c, lx * 1.6, ly, ang, L, wd, 2.5 * math.sin(t * 1.1 + ph))
        body = rr(-26, -160, 26, 160, 12)
        if lit > 0.01: c.drawRRect(rr(-34, -168, 34, 168, 18), P(AMBER, 150 * lit, MaskFilter=K.blur(14)))
        c.drawRRect(body, P(STEM))
        c.save(); c.clipRRect(body, True)
        c.drawRect(skia.Rect(6, -170, 30, 170), P(STEM2))
        c.drawRect(skia.Rect(-20, -170, -12, 170), P(STEMH, 150))
        for ny in (-64, 34, 128): c.drawRect(skia.Rect(-30, ny - 5, 30, ny + 5), P(NODE))
        c.restore()
        c.drawOval(skia.Rect(-26, -170, 26, -150), P((176, 220, 150)))          # the cut top
        c.drawOval(skia.Rect(-15, -165, 15, -155), P((206, 236, 178)))


def sprout(c, x, y, s, a=1.0, t=0.0):
    """a small plant: a stalk and three leaves in a mound of soil"""
    if a <= 0.01: return
    with lay(c, a, x, y, s):
        c.drawOval(skia.Rect(-46, 34, 46, 58), P((122, 84, 58))); c.drawOval(skia.Rect(-30, 34, 20, 46), P((150, 106, 72)))
        st = skia.Path(); st.moveTo(0, 42); st.quadTo(-4, -10, 2, -60); c.drawPath(st, SP(STEM2, 8))
        sw = 3 * math.sin(t * 1.2)
        _leaf(c, 0, 4, -38 + sw, 70, 20); _leaf(c, -1, -20, 216 - sw, 64, 19); _leaf(c, 2, -58, -76 + sw, 62, 18)


# ------------------------------------------------------------------ practice 3: which polysaccharide?
BR_SPEC = (13, [(1, 1, (3, [])), (11, 1, (3, []))])       # two branch points ten rings apart


BR_TILT = 10.4                                           # sugar's branched layout droops to the left; this levels it


def _branch_pic(c, x, y, s, a):
    """a stretch of a branched alpha chain, levelled; returns the screen points of the two branch points"""
    lay_ = S.chain_alpha(None, x, y, s, 13, branches=BR_SPEC, draw=False)
    th = math.radians(BR_TILT)

    def scr(r):
        dx, dy = r['x'] - x, r['y'] - y
        return (x + dx * math.cos(th) - dy * math.sin(th), y + dx * math.sin(th) + dy * math.cos(th))
    h0 = scr([r for r in lay_['rings'] if r['chain'] == 0 and r['i'] == 1][0]); h1 = scr([r for r in lay_['rings'] if r['chain'] == 0 and r['i'] == 11][0])
    if a > 0.01:
        c.save(); c.translate(x, y); c.rotate(BR_TILT); c.translate(-x, -y)
        S.chain_alpha(c, x, y, s, 13, branches=BR_SPEC, a=a)
        c.restore()
    return h0, h1


def p3q(c, t):
    k = 'p3q'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    if yt_card(c, t, t0, c1, 3): return
    head(c, t, c1 - 0.2, 3)
    pa = ua(t, c1 - 0.2, 0.4)
    panel(c, 90, 190, 1830, PB, pa)
    tl, tal, tbr, tten = ww(k, 'liver') - 0.3, ww(k, 'alpha') - 0.2, ww(k, 'branch') - 0.2, ww(k, 'ten') - 0.15
    twhich = c2; twhy = ww(k, 'why') - 0.3
    C1, C2, C3 = (116, 560), (580, 1090), (1110, 1804)
    again = lambda i: 0.8 * pulse(t, twhich + 0.3 + 0.35 * i, 0.7)
    card(c, C1[0], 214, C1[1], PB - 24, pa, pulse(t, tl, 1.0) + again(0))
    card(c, C2[0], 214, C2[1], PB - 24, ua(t, tal - 0.3, 0.4), pulse(t, tal, 1.0) + again(1))
    card(c, C3[0], 214, C3[1], PB - 24, ua(t, tbr - 0.3, 0.4), pulse(t, tbr, 1.0) + again(2))
    # 1 liver
    liver(c, 338, 376 + 3 * math.sin(t * 1.2), 1.12, ua(t, c1, 0.5))
    tx(c, 'liver', 338, 566, 52, CREAM, t, tl + 0.2, 'xb', 'center')
    # 2 alpha glucose: the carbon 1 hydroxyl points down
    g = ua(t, tal + 0.2, 0.4) * (0.6 + 0.25 * math.sin(t * 2.2))
    clue_ring(c, 806, 346, 0.9, False, ALPHA, ua(t, tal - 0.1, 0.4), g)
    tx(c, 'alpha glucose', 835, 566, 52, CREAM, t, tal + 0.2, 'xb', 'center')
    # 3 a branch about every ten units
    ba = ua(t, tbr - 0.1, 0.4)
    yc = 420 + 3 * math.sin(t * 1.0 + 1.0)
    h0, h1 = _branch_pic(c, 1766, yc, 0.15, ba)
    bu = ua(t, tten - 0.6, 0.7)
    if bu > 0.01:
        xa_, xb_ = h1[0], h0[0]; yb = max(h0[1], h1[1]) + 50
        p = skia.Path(); p.moveTo(xa_, yb - 14); p.lineTo(xa_, yb); p.lineTo(xa_ + (xb_ - xa_) * bu, yb)
        if bu > 0.98: p.lineTo(xb_, yb - 14)
        c.drawPath(p, SP(AMBER, 5, 255))
    s3 = 'a branch about every '; x3 = (C3[0] + C3[1]) / 2 - K.width(s3 + '10', 52, 'xb') / 2
    tx(c, s3, x3, 566, 52, CREAM, t, tbr + 0.2, 'xb')
    q = 1 + 0.25 * pulse(t, tten, 0.7); xq = x3 + K.width(s3, 52, 'xb')
    c.save(); c.translate(xq, 566); c.scale(q, q); tx(c, '10', 0, 0, 52, AMBER if t > tten - 0.1 else CREAM, t, tbr + 0.2, 'xb'); c.restore()
    tasks(c, t, (('which polysaccharide?', c2), ('why is branching useful?', twhy)))


def _released(c, x, y, ang, u, s, col=S.GLU):
    """one glucose leaving a chain end: it moves out along the chain's own direction and fades"""
    if u <= 0.01 or u >= 0.999: return
    d = 30 + 80 * sm(u); ra = math.radians(ang)
    S.token(c, x + math.cos(ra) * d, y + math.sin(ra) * d, s, 'glucose', rot=ang - 180, a=min(1.0, 3 * u) * (1 - sm((u - 0.6) / 0.4)), arm=False, shadow=False, col=col)


def p3a(c, t):
    k = 'p3a'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, t, t0, 3, True)
    y1, y2 = 318, 752
    tg = ww(k, 'glycogen') - 0.15
    tl, tal, tfr = ww(k, 'liver') - 0.15, ww(k, 'alpha') - 0.15, ww(k, 'frequent') - 0.3
    tamy = ww(k, 'Amylopectin') - 0.15; tpl, tless = ww(k, 'plants') - 0.2, ww(k, 'less') - 0.3
    tend, tenz, trel, tq = ww(k, 'end') - 0.3, ww(k, 'enzyme') - 0.2, ww(k, 'release') - 0.2, ww(k, 'quickly') - 0.2
    # ---- 1 glycogen and its three clues
    num(c, 1, NX, y1, ua(t, t0 + 0.1, 0.3))
    hw(c, 'glycogen', NX + 90, y1 + 14, 120, ALPHA, t, tg, 0.8)
    x = NX + 90
    for s_, tt in (('liver', tl), ('alpha glucose', tal), ('frequent branches', tfr)):
        a = ua(t, tt, 0.35); w = K.width(s_, 40, 'xb') + 36
        if a > 0.01:
            c.save(); q = 1 + 0.1 * pulse(t, tt, 0.6); c.translate(x + w / 2, 420); c.scale(q, q); tag(c, s_, 0, 0, CREAM, a, 40); c.restore()
        x += w + 18
    # ---- the tempting wrong answer
    wp = pillx(c, 'amylopectin: plants, fewer branches', t, tamy, 566, 138, 44)
    pw_ = pulse(t, ww(k, 'wrong') - 0.15, 1.1)                                    # round 2: the pill flares on "wrong"
    if pw_ > 0.01: halo(c, 138 + wp / 2, 566, wp * 0.55, TRAP, 0.6 * pw_)
    cu = ua(t, tless + 0.5, 0.4)
    if cu > 0.01: cross(c, 138 + wp + 50, 566, 0.9, cu, TRAP)
    # ---- the picture: the glycogen bush; amylopectin beside it while he talks about it
    am = ua(t, tamy - 0.2, 0.6) * (1 - ua(t, c3 - 0.7, 0.6))                     # 1 while amylopectin is shown
    bx, by, bs = 1450, 730, 0.186
    br = 1 + 0.012 * math.sin(t * 1.4)
    trim = 1.0 * ua(t, trel, 1.6) if t > trel else 0.0
    ga = ua(t, t0, 0.5) * max(0.0, 1 - 2 * am); am = max(0.0, 2 * am - 1)
    res = S.chain_alpha(None, bx, by, bs * br, 4, branches='glycogen', draw=False)
    ends = res['ends']
    el = ua(t, tfr, 0.4) * (1 - ua(t, tamy - 0.4, 0.4)) * (0.6 + 0.4 * math.sin(t * 3)) + ua(t, tend, 0.4) * (1 - ua(t, tenz + 0.4, 0.5))
    if ga > 0.01:
        if ga < 0.99: c.saveLayerAlpha(None, int(255 * ga))
        if el > 0.01:
            for i, (ex, ey, ang, _) in enumerate(ends):
                halo(c, ex, ey, 30, ALPHA, el * (0.7 + 0.3 * math.sin(t * 3 + i)))
        now = S.chain_alpha(c, bx, by, bs * br, 4, branches='glycogen', trim=trim)['ends']
        ez = ua(t, tenz, 0.5)
        for i, (ex, ey, ang, _) in enumerate(ends):
            if t > trel: _released(c, ex, ey, ang, (t - trel - 0.08 * (i % 5)) / 1.9, bs)
        if ez > 0.01:
            for i, (ex, ey, ang, _) in enumerate(now):                       # one enzyme on every end, its working face to the chain
                ra = math.radians(ang); d = 3 + 40 * (1 - ez)
                S.enzyme(c, ex + math.cos(ra) * d, ey + math.sin(ra) * d, 0.145, 'plain', rot=ang - 90, a=ez, seed=i)
        if ga < 0.99: c.restore()
    if am > 0.01:
        if am < 0.99: c.saveLayerAlpha(None, int(255 * am))
        ra_ = S.chain_alpha(c, 1830, 830 + 3 * math.sin(t * 1.1), 0.3, 9, branches='amylopectin')   # round 2: larger, mid frame
        pbr = pulse(t, ww(k, 'branched') - 0.15, 1.3)                         # round 2: "it's branched too": its branch points glow
        if pbr > 0.01:
            for p_ in ra_['rings']:
                if p_.get('chain', 0) > 0 and p_.get('i', 1) == 0: halo(c, p_['x'], p_['y'], 46, ALPHA, 0.9 * pbr)
        sprout(c, 1700, 280, 1.3, ua(t, tpl, 0.4), t)
        tx(c, 'plants', 1700, 412, 46, CREAM, t, tpl, 'xb', 'center')
        if am < 0.99: c.restore()
    # ---- 2 more ends, faster release
    num(c, 2, NX, y2, ua(t, c3 - 0.1, 0.3))
    hw(c, 'more ends', NX + 90, y2 + 14, 104, CREAM, t, tend, 0.7)
    hw(c, '= faster release', NX + 90, y2 + 144, 104, GREEN, t, trel, 1.0)


# ------------------------------------------------------------------ practice 4: predict the job
def p4q(c, t):
    k = 'p4q'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    if yt_card(c, t, t0, c1, 4): return
    head(c, t, c1 - 0.2, 4)
    pa = ua(t, c1 - 0.2, 0.4)
    panel(c, 90, 190, 1830, PB, pa)
    tst, tbe = ww(k, 'stem') - 0.4, ww(k, 'beta') - 0.2
    tch, tlo, tstr, tun = ww(k, 'chains') - 0.2, ww(k, 'long') - 0.15, ww(k, 'straight') - 0.15, ww(k, 'unbranched') - 0.15
    tsup = ww(k, 'And') - 0.2
    C1, C2, C3 = (116, 560), (580, 1090), (1110, 1804)
    again = lambda i: 0.8 * pulse(t, c2 + 0.3 + 0.35 * i, 0.7)
    card(c, C1[0], 214, C1[1], PB - 24, pa, pulse(t, tst, 1.0) + again(0))
    card(c, C2[0], 214, C2[1], PB - 24, ua(t, tbe - 0.3, 0.4), pulse(t, tbe, 1.0) + again(1))
    card(c, C3[0], 214, C3[1], PB - 24, ua(t, tch - 0.3, 0.4), pulse(t, tch, 1.0) + again(2))
    # 1 the stem
    c.save(); c.clipRRect(rr(C1[0], 214, C1[1], PB - 24, 20), True)
    stem(c, 338, 376, 0.82, ua(t, c1, 0.5), t, lit=pulse(t, tst, 1.2))
    c.restore()
    tx(c, 'plant stem', 338, 566, 52, CREAM, t, tst + 0.2, 'xb', 'center')
    # 2 beta glucose: the carbon 1 hydroxyl points up
    g = ua(t, tbe + 0.2, 0.4) * (0.6 + 0.25 * math.sin(t * 2.2))
    clue_ring(c, 806, 424, 0.9, True, BETA, ua(t, tbe - 0.1, 0.4), g)
    tx(c, 'beta glucose', 835, 566, 52, CREAM, t, tbe + 0.2, 'xb', 'center')
    # 3 long, straight, unbranched: the chain is laid ring by ring
    n = 7; s = 0.29; cx3 = (C3[0] + C3[1]) / 2
    grow = 1 + (n - 1) * ua(t, tch, tun + 0.3 - tch)
    sh = (t * 1.6) % (n + 3) - 1.5                                               # a slow gleam walking along the bonds
    lb = None
    if t > tun + 0.6:
        i = int(math.floor(sh)); lb = (max(0, min(n - 2, i)), 0.7 * math.sin(math.pi * (sh - i))) if 0 <= i <= n - 2 else None
    S.chain_beta(c, cx3, 380 + 3 * math.sin(t * 1.0), s, n, grow=grow, lit_bond=lb, a=ua(t, tch - 0.1, 0.3))
    x = cx3 - K.width('long, straight, unbranched', 46, 'xb') / 2
    for s_, tt in (('long, ', tlo), ('straight, ', tstr), ('unbranched', tun)):
        tx(c, s_, x, 566, 46, CREAM, t, tt, 'xb'); x += K.width(s_, 46, 'xb')
    tasks(c, t, (('store energy or give support?', c2), ('can amylase digest it?', tsup)))


def p4a(c, t):
    k = 'p4a'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, t, t0, 4, True)
    y1, y2 = 318, 640
    tsu = ww(k, 'support') - 0.15; tstr, tpack, tbond, tcel = ww(k, 'straight') - 0.15, ww(k, 'pack') - 0.2, ww(k, 'bond') - 0.2, ww(k, 'cellulose') - 0.2
    tno, tfit, tal, tthese, tbe = ww(k, "couldn't") - 0.2, ww(k, 'fits') - 0.2, ww(k, 'alpha') - 0.15, ww(k, 'these') - 0.15, ww(k, 'beta') - 0.15
    tglu, thow = ww(k, 'glucose', 0, c3) - 0.2, ww(k, 'HOW') - 0.2
    how = pulse(t, thow, 1.6)
    # ---- 1 support
    num(c, 1, NX, y1, ua(t, t0 + 0.1, 0.3))
    hw(c, 'support', NX + 90, y1 + 14, 120, BETA, t, tsu, 0.8)
    x = NX + 96
    for s_, tt in (('straight chains ', tstr), ('pack ', tpack), ('and bond', tbond)):
        tx(c, s_, x, y1 + 108, 52, CREAM, t, tt, 'semi'); x += K.width(s_, 52, 'semi')
    # the chains come side by side and bond
    bx, by = 1440, 340
    gap = 1 - ua(t, tpack, 1.3)
    hb = ua(t, tbond, 0.6) * (0.75 + 0.25 * math.sin(t * 2.4))
    halo(c, bx, by, 190, S.GLU, 0.5 * pulse(t, tglu, 1.2))
    S.bundle(c, bx, by, 0.25, rows=3, n=6, gap=gap, hb=hb, a=ua(t, t0, 0.4))
    tx(c, 'cellulose', bx, by + 168, 48, BETA, t, tcel, 'xb', 'center')
    # ---- 2 no: amylase fits alpha bonds, and these are beta bonds
    num(c, 2, NX, y2, ua(t, c2 - 0.1, 0.3))
    hw(c, 'no', NX + 90, y2 + 14, 120, TRAP, t, tno, 0.4)
    x0 = NX + 90 + hwid('no', 120) + 50
    x = x0
    for s_, tt, col in (('amylase fits ', tfit - 0.5, CREAM), ('alpha', tal, ALPHA), (' bonds,', tal + 0.25, CREAM)):
        tx(c, s_, x, y2 - 30, 52, col, t, tt, 'semi' if col == CREAM else 'xb'); x += K.width(s_, 52, 'semi' if col == CREAM else 'xb')
    x = x0
    for s_, tt, col in (('these are ', tthese, CREAM), ('beta', tbe, BETA), (' bonds', tbe + 0.25, CREAM)):
        tx(c, s_, x, y2 + 36, 52, col, t, tt, 'semi' if col == CREAM else 'xb'); x += K.width(s_, 52, 'semi' if col == CREAM else 'xb')
    # the enzyme on an alpha bond (it fits) and against a beta bond (it does not)
    es = 0.42; ya = 706
    aa = ua(t, tfit - 0.6, 0.4)
    if aa > 0.01:
        xa_ = 1230
        halo(c, xa_, ya, 120, S.GLU, 0.5 * pulse(t, tglu + 0.2, 1.2))
        r = S.chain_alpha(c, xa_, ya, es, 2, a=aa, lit_bond=(0, min(1.0, pulse(t, tal, 1.2) + how)))
        sx, sy = r['bonds'][0]
        seat = ua(t, tfit, 0.7)
        S.enzyme(c, sx, sy + 46 * (1 - seat), es, 'alpha', open=1 - seat, a=aa)
        check(c, xa_ + 146, ya + 84, 1.0, ua(t, tal + 0.2, 0.3))
    ab = ua(t, tthese - 0.3, 0.4)
    if ab > 0.01:
        xb_ = 1624
        halo(c, xb_, ya, 120, S.GLU, 0.5 * pulse(t, tglu + 0.4, 1.2))
        r = S.chain_beta(c, xb_, ya, es, 2, a=ab, lit_bond=(0, min(1.0, pulse(t, tbe, 1.2) + how)))
        sx, sy = r['bonds'][0]
        tr = t - tthese
        bump = 12 * abs(math.sin(tr * 2.2)) * math.exp(-max(0.0, tr - 1.0) * 0.5) if tr > 0 else 0   # it tries, and drops back
        S.enzyme(c, sx, sy + 30 + 18 * ua(t, tbe + 0.6, 0.6) + bump, es, 'alpha', open=0.5, rot=4 * math.sin(tr * 2.2) if tr > 0 else 0, a=ab)
        cross(c, xb_ + 146, ya + 84, 1.0, ua(t, tbe + 0.3, 0.3), TRAP)
    pillx(c, 'it depends on how the glucose is linked', t, ww(k, 'You') - 0.2, 940, None, col=AMBER)


SCENES = dict(p1q=p1q, p1a=p1a, p2q=p2q, p2a=p2a, p3q=p3q, p3a=p3a, p4q=p4q, p4a=p4a)
