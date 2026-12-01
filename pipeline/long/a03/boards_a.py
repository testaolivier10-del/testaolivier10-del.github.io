"""Teaching boards, part A of yt-ap-03-body-planes: promise, a2, a3 and the three planes b1 to b4.
The one navy board, never zooms; every board shows THE figure (figure.py). Everything appears on its word.

Reusable (import boards_a as A):
  A.section(c, cx, cy, r, turn=1.0, a=1.0)  the stylised cross section at the navel (front at the top, backbone at
      the back / bottom, the patient's right on the screen's left); r = half width; turn 0 = lying flat in a level
      sheet, 1 = facing the viewer.
  A.weapon(c, p0, p1, a=1.0)  the drawn arrow (shaft, steel head, fletching) with its tip at p1, flying from p0.
"""
import math
import numpy as np
import skia
import kit as K
import figure as G
from kit import P, SP, sm, W, H, text, chip, AMBER, CORAL, GREEN, CREAM, INK2, NAVY
from base import Bt, cue, ua, board, title, cues, tx, hw, ww, pulse, panel
from fin import rr, poly, mixc

TEAL, FRO, TRA = G.COL['sag'], G.COL['fro'], G.COL['tra']
WHITE = (255, 255, 255)
FY, FH = 915, 640          # the floor line and the height of the figure on these boards


def lerp(a, b, u):
    return a + (b - a) * u


def head(c, s, t, t0, t1=None, col=CREAM):
    """the board title (top centre, cream 54 xb); t1: it gives way to the next title"""
    a = sm((t - t0) / 0.4) * (1 - sm((t - t1) / 0.35) if t1 is not None else 1)
    text(c, s, W / 2, 150, 54, col, a, 'xb', 'center')


def eq(c, x, y, key, rest, size, col, t, t0, t1, a=1.0, rcol=CREAM):
    """'key = rest': the key lands on its word, the rest on its own word"""
    tx(c, key, x, y, size, col, t, t0, 'xb', a=a)
    if rest:
        w = K.width(key + ' ', size, 'xb')
        tx(c, rest, x + w, y, size, rcol, t, t1, 'semi', a=a)


def hand_r(c, s, xr, y, size, col, t, t0, d=0.7, a=1.0):
    """handwriting that ends at xr"""
    hw(c, s, xr - K.width(s, size, 'hand'), y, size, col, t, t0, d, a=a)


def callout(c, t, tw, s, anchor, x, y, side, size=58, a=1.0):
    """a handwritten label with a leader line to a point on the figure; side = +1 label to the right, -1 to the left"""
    u = ua(t, tw - 0.1, 0.4)
    if u <= 0.01 or a <= 0.01: return
    ax, ay = anchor
    ex = x - 18 if side > 0 else x + 18
    c.drawLine(ax, ay, lerp(ax, ex, u), lerp(ay, y - size * 0.3, u), SP(INK2, 3.5, 220 * a))
    c.drawCircle(ax, ay, 10, P(NAVY, 255 * a * u)); c.drawCircle(ax, ay, 6.5, P(AMBER, 255 * a * u))
    if side > 0: hw(c, s, x, y, size, CREAM, t, tw, 0.7, a=a)
    else: hand_r(c, s, x, y, size, CREAM, t, tw, 0.7, a=a)


def floor_arrow(c, p0, p1, col, u, double=False, a=1.0):
    """an arrow lying on the floor under the feet"""
    if u <= 0.01 or a <= 0.01: return
    p0 = np.array(p0, float); p1 = np.array(p1, float); m = (p0 + p1) / 2
    q0 = m + (p0 - m) * u; q1 = m + (p1 - m) * u
    c.drawLine(*q0, *q1, SP((8, 10, 30), 16, 110 * a))
    K.arrow(c, tuple(q0), tuple(q1), col, 9, 1.0, a, 0.0, 30)
    if double: K.arrow(c, tuple(q1), tuple(q0), col, 9, 1.0, a, 0.0, 30)


def _floor_pt(fx, dl=0.0, df=0.0, drop=6):
    """a screen point on the floor: dl reference px toward the body's left, df toward its front, from under the long axis"""
    s = FH / G.H0
    p = np.array([G.AXL, drop]) + G.L * dl + G.F * df
    return (fx + p[0] * s, FY + p[1] * s)


def side_arrow(c, p0, p1, col, a=1.0, w=6, hd=20):
    if a <= 0.01: return
    K.arrow(c, p0, p1, col, w, 1.0, a, 0.0, hd)


# ---------------------------------------------------------------- the cross section at the navel (drawn by boards_b)

def section(c, cx, cy, r, turn=1.0, a=1.0, rim=None):
    """boards_b.sec_trans (front at the top), r = half width; turn 0 = still lying in its level sheet, 1 = facing the viewer"""
    if a <= 0.01: return
    import boards_b as B
    ky = lerp(0.3, 1.0, sm(turn)); s = r / 300.0
    c.drawOval(skia.Rect(cx - r * 0.9, cy + 196 * s * ky - 4, cx + r * 0.9, cy + 196 * s * ky + 22), P((6, 8, 24), 110 * a, MaskFilter=K.blur(10)))
    B.sec_trans(c, cx, cy, s, a, sy=ky)


def slide_out(c, t, t0, p0, r0, p1, r1, d=2.8):
    """the cut surface lifts straight up out of the ring where the sheet cuts the trunk, then travels to p1 and faces the viewer"""
    u = (t - t0) / d
    if u <= 0: return 0.0
    ul = sm(u / 0.22); um = sm((u - 0.25) / 0.6); ut = sm((u - 0.03) / 0.3)
    lift = 80
    x = lerp(p0[0], p1[0], um); y = lerp(p0[1] - lift * ul, p1[1], um)
    section(c, x, y, lerp(r0, r1, um), ut, sm(u / 0.1))
    return ut


# ---------------------------------------------------------------- the arrow (the weapon)


def weapon(c, p0, p1, a=1.0, L=210, k=1.3):
    if a <= 0.01: return
    ang = math.degrees(math.atan2(p1[1] - p0[1], p1[0] - p0[0]))
    c.save(); c.translate(*p1); c.rotate(ang); c.scale(k, k)
    if a < 0.99: c.saveLayerAlpha(skia.Rect(-L - 40, -40, 20, 40), int(255 * a))
    c.drawRRect(rr(-L, -3.5, -22, 3.5, 3), P((176, 124, 76)))                     # shaft
    c.drawRect(skia.Rect(-L, -3.5, -22, -0.5), P((214, 164, 108)))
    c.drawPath(poly([(0, 0), (-34, -13), (-26, 0), (-34, 13)]), P((196, 204, 220)))  # steel head
    c.drawPath(poly([(0, 0), (-34, -13), (-26, 0)]), P((236, 240, 248)))
    for sgn, col in ((-1, (240, 236, 228)), (1, (214, 206, 196))):                 # fletching
        c.drawPath(poly([(-L + 6, sgn * 3), (-L - 6, sgn * 20), (-L + 46, sgn * 20), (-L + 64, sgn * 3)]), P(col))
    c.drawPath(poly([(-L + 10, -3), (-L + 4, -9), (-L + 52, -9), (-L + 58, -3)]), P(CORAL))
    c.drawRRect(rr(-L - 8, -4.5, -L + 2, 4.5, 2), P((120, 84, 54)))               # nock
    if a < 0.99: c.restore()
    c.restore()


def glint(c, q, u, col):
    """a soft band of light that crosses a sheet once (q = its four corners, u 0..1 from edge 0-3 to edge 1-2)"""
    if u <= 0 or u >= 1: return
    q = [np.array(p, float) for p in q]
    c.save(); c.clipPath(poly([tuple(p) for p in q]), skia.ClipOp.kIntersect, True)
    a0 = q[0] + (q[1] - q[0]) * u; a1 = q[3] + (q[2] - q[3]) * u
    c.drawLine(*a0, *a1, skia.Paint(AntiAlias=True, Color=K.C(mixc(col, WHITE, 0.6), 150 * math.sin(math.pi * u)), StrokeWidth=46,
                                    Style=skia.Paint.kStroke_Style, MaskFilter=K.blur(16)))
    c.restore()


# ---------------------------------------------------------------- promise

def mini_sheet(c, x, y, kind, s=1.0, a=1.0, lit=1.0):
    """a small tilted sheet of glass in a plane's colour (soft glow, bright edge); lit 0 = waiting, 1 = named"""
    if a <= 0.01: return
    col = G.COL[kind]
    q = {'sag': [(-22, 44), (22, 30), (22, -44), (-22, -30)], 'fro': [(-24, -42), (24, -32), (24, 42), (-24, 32)],
         'tra': [(-40, 4), (4, -14), (40, -4), (-4, 16)]}[kind]
    p = poly([(x + px * s, y + py * s) for px, py in q])
    k = 0.5 + 0.5 * lit
    c.drawPath(p, SP(col, 16, 34 * a * k)); c.drawPath(p, SP(col, 9, 60 * a * k))
    c.drawPath(p, P(col, (70 + 90 * lit) * a))
    c.drawPath(p, SP(mixc(col, WHITE, 0.5), 3, 255 * a * k))



ICE = (150, 200, 255)


def promise(c, t):
    k = 'promise'; t0, c1, c2, c3, c4 = cues(k, 4)
    board(c, t); head(c, 'By the end', t, t0 - 1)
    fx = 520
    ts, tf, tt = ww(k, 'sagittal'), ww(k, 'frontal'), ww(k, 'transverse')
    G.draw(c, fx, FY, FH, [dict(kind='fro', a=0.85, grow=ua(t, tf, 0.7)), dict(kind='sag', a=0.85, grow=ua(t, ts, 0.7), su=0.8),
                           dict(kind='tra', pos=0.56, a=0.9, grow=ua(t, tt, 0.7))])
    # three planes: three swatches wait for their names
    t3 = t0 + 0.35
    for i, (s, col, tw) in enumerate((('sagittal plane', TEAL, ts), ('frontal plane', FRO, tf), ('transverse plane', TRA, tt))):
        y = 330 + i * 104; u = ua(t, t3 - 0.1 + 0.22 * i, 0.35); lit = ua(t, tw, 0.3)
        if u > 0.01:
            mini_sheet(c, 950, y - 20, ('sag', 'fro', 'tra')[i], 1.25, u, lit)
            tx(c, s, 1040, y, 58, mixc(col, WHITE, 0.25), t, tw, 'xb')
    # a slice of the body: which way was it cut?
    tsl = ww(k, 'slice'); tw_ = ww(k, 'which')
    a = ua(t, c4, 0.4)
    if a > 0.01:
        panel(c, 930, 630, 1600, 940, a)
        section(c, 1150, 785, 185, 1.0, ua(t, tsl - 0.25, 0.45))
        q = ua(t, tsl + 0.2, 0.3) * (1 - ua(t, tw_ - 0.1, 0.3))
        text(c, '?', 1470, 840, 160, AMBER, q, 'xb', 'center')
        u = ua(t, tw_, 0.6)
        if u > 0.01: K.arrow(c, (1400, 785), (1400 + 140 * u, 785), AMBER, 14, 1.0, u, 0.0, 40)


# ---------------------------------------------------------------- a2: plane and section

def _torso_cut(fx, pos):
    """screen centre and half width of the trunk where a level sheet at pos cuts it"""
    s = FH / G.H0
    secs, slope, cen = G._sections('tra', pos, 0)
    best = max(secs, key=lambda e: e[2])
    return (fx + best[0] * s, FY + best[1] * s), best[2] * s


def a2(c, t):
    k = 'a2'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, 'Two words', t, t0 - 1)
    fx = 500; pos = 0.56
    tp = ww(k, 'plane', 0, c1 - 0.2); t2 = ww(k, 'two')
    G.draw(c, fx, FY, FH, [dict(kind='tra', pos=pos, col=ICE, grow=ua(t, tp - 0.1, 0.9))])
    glint(c, G.plane_quad(fx, FY, FH, 'tra', pos), (t - ww(k, 'glass') + 0.5) / 1.3, ICE)
    # the two words are there from the start; each definition arrives on its word
    eq(c, 880, 320, 'plane', '= imaginary flat surface', 56, ICE, t, t0 + 0.3, ww(k, 'imaginary'), rcol=mixc(ICE, WHITE, 0.35))
    tsn = ww(k, 'section', 0, c2 - 0.2)
    p0, r0 = _torso_cut(fx, pos)
    slide_out(c, t, ww(k, 'cut', 0, c2) - 0.6, p0, r0, (1300, 530), 185, 2.8)
    eq(c, 880, 745, 'section', '= the cut surface you see', 56, AMBER, t, t0 + 0.6, ww(k, 'cut', 0, c2))
    for key, tw, y in (('plane', tp, 320), ('section', tsn, 745)):
        pu = pulse(t, tw - 0.1, 0.9)
        if pu > 0.01:
            w = K.width(key, 56, 'xb')
            c.drawRRect(rr(880 - 14, y - 56, 880 + w + 14, y + 20, 14), P(WHITE, 46 * pu))
    td, tpi = ww(k, 'direction'), ww(k, 'picture', 0, c3)
    chip(c, 'plane: the direction', 880, 795, ICE, 44, ua(t, td - 0.15, 0.3), 0.92 + 0.08 * ua(t, td - 0.15, 0.3))
    chip(c, 'section: the picture', 880, 878, AMBER, 44, ua(t, tpi - 0.15, 0.3), 0.92 + 0.08 * ua(t, tpi - 0.15, 0.3))


# ---------------------------------------------------------------- a3: the anatomical position

def _play_card(c, x, y, a):
    if a <= 0.01: return
    panel(c, x, y, x + 400, y + 110, a)
    c.drawRRect(rr(x + 22, y + 22, x + 122, y + 88, 12), P(CORAL, 255 * a))
    c.drawPath(poly([(x + 60, y + 38), (x + 60, y + 72), (x + 90, y + 55)]), P(CREAM, 255 * a))
    text(c, 'last video', x + 146, y + 71, 46, CREAM, a, 'semi')



def _three(a):
    return [dict(kind='fro', a=0.8 * a), dict(kind='sag', a=0.9 * a, su=0.62), dict(kind='tra', pos=0.56, a=0.95 * a, size=0.82)]


def a3(c, t):
    k = 'a3'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, 'Anatomical position', t, t0 - 1)
    # the standing figure: centred while its features are named, then it steps to the left
    um = sm((t - c2) / 1.0)
    fx = lerp(960, 470, um)
    pa = ua(t, ww(k, 'names') - 0.2, 0.8)
    pls = _three(pa) if pa > 0.01 else []
    # a copy tips over and lies flat on the right half; its sheets stay fixed to it
    ut = sm((t - c2 - 0.5) / 1.9)
    if t > c2 + 0.5:
        G.draw(c, lerp(470, 1290, ut), lerp(FY, 940, ut), lerp(FH, 580, ut), pls, rot=90 * ut, a=min(1.0, 0.25 + ut * 2))
    G.draw(c, fx, FY, FH, pls)
    if pa > 0.01 and t > ww(k, 'still') - 0.3:
        for kd, q in (('fro', G.plane_quad(fx, FY, FH, 'fro')),):
            glint(c, q, (t - ww(k, 'still') + 0.3) / 1.6, WHITE)
    # the opening words, written on as they are said
    oa = 1 - ua(t, c1 - 0.2, 0.4)
    if oa > 0.01:
        hw(c, 'one starting pose', 1230, 440, 62, CREAM, t, ww(k, 'one') - 0.1, 0.9, a=oa)
        tan = ww(k, 'anatomical')
        hw(c, 'anatomical position', 1230, 560, 66, AMBER, t, tan - 0.1, 1.2, a=oa)
        uu = sm((t - tan - 1.0) / 0.5)
        if uu > 0.01: c.drawLine(1232, 584, 1232 + K.width('anatomical position', 66, 'hand') * uu, 588, SP(AMBER, 5, 255 * oa))
    # the four features, each written on as it is said
    la = 1 - ua(t, c2 - 0.25, 0.4)
    if la > 0.01:
        A = lambda n, dx=0, dy=0: (G.anchor(960, FY, FH, n)[0] + dx, G.anchor(960, FY, FH, n)[1] + dy)
        callout(c, t, ww(k, 'upright'), 'upright', A('head_top', 10, 10), 1230, 330, +1, a=la)
        callout(c, t, ww(k, 'faces'), 'facing forward', A('nose', -2, -12), 700, 420, -1, a=la)
        callout(c, t, ww(k, 'arms'), 'arms at the sides', A('shoulder_l', 22, 120), 1230, 560, +1, a=la)
        callout(c, t, ww(k, 'palms'), 'palms forward', A('hand_r', 4, 0), 700, 720, -1, a=la)
    _play_card(c, 1300, 232, ua(t, ww(k, 'last') - 0.15, 0.35) * (1 - ua(t, c3 - 0.3, 0.4)))
    # Leo, flat on his back
    tleo = ww(k, 'Leo')
    hx, hy = G.anchor(1290, 940, 580, 'head_top', rot=90)
    hw(c, 'Leo', hx - 20, hy - 190, 66, AMBER, t, tleo, 0.4)
    ul = ua(t, tleo + 0.1, 0.4)
    if ul > 0.01: c.drawLine(hx + 20, hy - 172, hx + 20 - 30 * ul, hy - 172 + 120 * ul, SP(AMBER, 4, 230))


# ---------------------------------------------------------------- b1: sagittal

def _sag_pt(fx, d, ref_y, pos=0.0, h=None, fy=None):
    """a screen point in the sagittal sheet: d reference px in front of the long axis, at the height of reference row ref_y"""
    s = (h or FH) / G.H0
    p = np.array([G.AXL, ref_y - G.FY]) + G.F * d + G.L * (pos * G.SW)
    return (fx + p[0] * s, (fy or FY) + p[1] * s)


def b1(c, t):
    k = 'b1'; t0, c1, c2 = cues(k, 2)
    board(c, t)
    ts = ww(k, 'sagittal')
    head(c, 'Three main planes', t, t0, ts - 0.2); head(c, 'Sagittal plane', t, ts, col=mixc(TEAL, WHITE, 0.3))
    fx = 620
    pl = [dict(kind='sag', grow=ua(t, ts - 0.1, 0.9))]
    G.draw(c, fx, FY, FH, pl)
    q = G.plane_quad(fx, FY, FH, 'sag')
    glint(c, q, (t - ww(k, 'front', 0, c1)) / 1.2, TEAL)
    # the arrow flies along the sheet, front to back, at the height of the nose
    ta = ww(k, 'arrow', 1) + 0.1; tn = ww(k, 'nose'); tb = ww(k, 'travel'); te = ww(k, 'plane', 0, tb) + 0.6
    if t > ta:
        d0, dn, d1 = 640, 150, -760
        if t < tb: d = lerp(d0, dn, sm((t - ta) / (tn - ta + 0.3)))
        else: d = lerp(dn, d1, sm((t - tb) / (te - tb)))
        tip = _sag_pt(fx, d, 166); tail = _sag_pt(fx, d + 100, 166)
        weapon(c, tail, tip, ua(t, ta, 0.3) * (1 - sm((-d - 520) / 220)))
        G.near(c, fx, FY, FH)
    # right | left (the body's own sides)
    tr, tl_ = ww(k, 'right'), ww(k, 'left')
    tr2, tl2 = ww(k, 'right', 1), ww(k, 'left', 1)
    for s, tw, tw2, x, al in (('right', tr, tr2, 330, 'right'), ('left', tl_, tl2, 915, 'left')):
        col = mixc(CREAM, AMBER, min(1.0, pulse(t, tw2 - 0.1, 1.3)))
        tx(c, s, x, 560, 64, col, t, tw, 'xb', al)
    # sagitta = arrow
    tsa = ww(k, 'sa', 0, c2)
    eq(c, 1140, 540, 'sagitta', '= arrow', 68, mixc(TEAL, WHITE, 0.3), t, tsa, ww(k, 'arrow', 0, c2))
    tx(c, 'Latin', 1142, 612, 48, CREAM, t, ww(k, 'Latin'), 'semi')
    # vertical, and it runs from front to back
    tv = ww(k, 'vertical'); tfb = ww(k, 'front', 0, c1)
    chip(c, 'vertical', 1140, 280, TEAL, 54, ua(t, tv - 0.1, 0.3), 0.92 + 0.08 * ua(t, tv - 0.1, 0.3))
    uv = ua(t, tv, 0.5)
    if uv > 0.01:
        K.arrow(c, (1450, 322), (1450, 322 - 62 * uv), TEAL, 8, 1.0, uv, 0.0, 24); K.arrow(c, (1450, 322), (1450, 322 + 62 * uv), TEAL, 8, 1.0, uv, 0.0, 24)
    p0, p1 = _floor_pt(fx, 0, 345), _floor_pt(fx, 0, -345)
    floor_arrow(c, p0, p1, CREAM, sm((t - tfb + 0.1) / 0.9))
    tx(c, 'front to back', p1[0] + 34, p1[1] + 22, 50, mixc(TEAL, WHITE, 0.35), t, tfb + 0.2, 'xb')


def fin_(k):
    return Bt[k]['t1']


# ---------------------------------------------------------------- b2: midsagittal and parasagittal

def b2(c, t):
    k = 'b2'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, 'Sagittal plane', t, t0 - 1, col=mixc(TEAL, WHITE, 0.3))
    fx = 560
    tpara = ww(k, 'off'); tone = ww(k, 'only'); tbes = ww(k, 'beside', 1); tmany = ww(k, 'many')
    mid_a = 1 - 0.5 * ua(t, tpara - 0.2, 0.5) * (1 - ua(t, tone - 0.2, 0.5))
    late = ua(t, tmany - 0.3, 0.8)
    pls = []
    many = [-0.42, -0.28, -0.14, 0.14, 0.42]
    planes = [(p, 0.26 * ua(t, tmany - 0.3 + 0.28 * i, 0.5)) for i, p in enumerate(many)]
    planes.append((0.28, ua(t, tpara - 0.1, 0.9) * (1 - 0.5 * ua(t, tone - 0.2, 0.5)) * (1 - 0.45 * late)))
    planes.append((0.0, mid_a * (1 - 0.25 * late)))
    for p, a in sorted(planes):
        if a > 0.01:
            pls.append(dict(kind='sag', pos=p, a=a, grow=(ua(t, tpara - 0.1, 0.9) if p == 0.28 else 1.0), line=(1.0 if p in (0.0, 0.28) else 0.35)))
    G.draw(c, fx, FY, FH, pls)
    if t > tone - 0.2:
        glint(c, G.plane_quad(fx, FY, FH, 'sag'), (t - tone + 0.2) / 1.3, TEAL)
    tm = ww(k, 'midsagittal'); col = mixc(TEAL, WHITE, 0.3)
    d1 = 1 - 0.18 * ua(t, c2 - 0.2, 0.4) * (1 - ua(t, c3 - 0.2, 0.4))
    eq(c, 960, 350, 'midsagittal', '= median', 64, col, t, tm, ww(k, 'median'), d1)
    tx(c, 'two equal halves', 962, 424, 50, CREAM, t, ww(k, 'equal') - 0.3, 'semi', a=d1)
    tp = ww(k, 'parasagittal')
    d2 = 1 - 0.18 * ua(t, c3 - 0.2, 0.4) * (1 - ua(t, tbes - 0.2, 0.4))
    tx(c, 'parasagittal', 960, 600, 64, col, t, tp, 'xb', a=d2)
    tx(c, 'unequal parts', 962, 674, 50, CREAM, t, ww(k, 'unequal') - 0.2, 'semi', a=d2)
    hw(c, 'para = beside', 962, 800, 66, AMBER, t, ww(k, 'para', 0, ww(k, 'word')) - 0.1, 1.2, a=d2)


# ---------------------------------------------------------------- b3: frontal (coronal)

def _headband(c, fx, u, a=1.0):
    if u <= 0.01 or a <= 0.01: return
    pts = [(422, 92), (436, 81), (450, 79), (466, 91), (478, 118), (485, 150), (487, 176)]
    q = [G.ref_point(fx, FY, FH, *p) for p in pts]
    p = skia.Path(); p.moveTo(*q[0])
    for i in range(1, len(q) - 1):
        m = ((q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2)
        p.quadTo(*q[i], *m)
    p.lineTo(*q[-1])
    meas = skia.PathMeasure(p, False); seg = skia.Path(); meas.getSegment(0, meas.getLength() * u, seg, True)
    c.drawPath(seg, SP((60, 30, 30), 18, 110 * a))
    c.drawPath(seg, SP((232, 150, 40), 14, 255 * a))
    c.save(); c.translate(-2, -2); c.drawPath(seg, SP((255, 214, 120), 4, 255 * a)); c.restore()


def b3(c, t):
    k = 'b3'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, 'Frontal plane', t, t0, col=mixc(FRO, WHITE, 0.3))
    fx = 700
    tf = ww(k, 'frontal'); thb = ww(k, 'headband'); tdrop = ww(k, 'follows')
    a1 = ua(t, tf - 0.1, 0.9) * (1 - ua(t, thb - 0.9, 0.7))
    pls = []
    if a1 > 0.01 and t < thb: pls.append(dict(kind='fro', a=1 - ua(t, thb - 0.9, 0.7), grow=ua(t, tf - 0.1, 0.9)))
    if t >= tdrop - 0.2: pls.append(dict(kind='fro', grow=sm((t - tdrop + 0.2) / 2.4)))
    G.draw(c, fx, FY, FH, pls)
    q = G.plane_quad(fx, FY, FH, 'fro')
    if t < thb: glint(c, q, (t - ww(k, 'side')) / 1.2, FRO)
    _headband(c, fx, sm((t - ww(k, 'over')) / (ww(k, 'other', 0, thb) + 0.3 - ww(k, 'over'))))
    # anterior | posterior
    ta, tp = ww(k, 'anterior'), ww(k, 'posterior')
    la = 1.0
    ua_, up_ = ua(t, ta + 0.1, 0.4), ua(t, tp + 0.1, 0.4)
    f = G.F / np.linalg.norm(G.F)
    pa_, pp_ = (fx - 215, 640), (fx + 205, 470)
    if ua_ > 0.01: side_arrow(c, pa_, (pa_[0] + f[0] * 100 * ua_, pa_[1] + f[1] * 100 * ua_), AMBER, ua_, 7, 24)
    if up_ > 0.01: side_arrow(c, pp_, (pp_[0] - f[0] * 100 * up_, pp_[1] - f[1] * 100 * up_), AMBER, up_, 7, 24)
    tx(c, 'anterior', pa_[0] - 120, pa_[1] + 52, 58, CREAM, t, ta, 'xb', 'right', a=la)
    tx(c, 'posterior', pp_[0] + 125, pp_[1] - 12, 58, CREAM, t, tp, 'xb', a=la)
    # coronal = crown
    eq(c, 1160, 720, 'coronal', '= crown', 68, mixc(FRO, WHITE, 0.3), t, ww(k, 'coronal'), ww(k, 'crown'))
    # vertical, and it runs from side to side
    tv = ww(k, 'vertical'); tss = ww(k, 'side')
    chip(c, 'vertical', 1160, 280, FRO, 54, ua(t, tv - 0.1, 0.3), 0.92 + 0.08 * ua(t, tv - 0.1, 0.3))
    uv = ua(t, tv, 0.5)
    if uv > 0.01:
        K.arrow(c, (1470, 322), (1470, 322 - 62 * uv), FRO, 8, 1.0, uv, 0.0, 24); K.arrow(c, (1470, 322), (1470, 322 + 62 * uv), FRO, 8, 1.0, uv, 0.0, 24)
    p0, p1 = _floor_pt(fx, -335, 0), _floor_pt(fx, 335, 0)
    floor_arrow(c, p0, p1, CREAM, sm((t - tss + 0.1) / 0.9), True)
    tx(c, 'side to side', p1[0] + 34, p1[1] + 20, 50, mixc(FRO, WHITE, 0.35), t, tss + 0.2, 'xb')


# ---------------------------------------------------------------- b4: transverse

def _third(c, t, t0):
    """the third of the three sheets: two dim, the level one lit (right side, from the first second)"""
    for i, kd in enumerate(('sag', 'fro', 'tra')):
        mini_sheet(c, 890 + i * 84, 290, kd, 0.9, ua(t, t0 + 0.3 + 0.15 * i, 0.4), 1.0 if kd == 'tra' else 0.0)


def b4(c, t):
    k = 'b4'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t); head(c, 'Transverse plane', t, t0 - 1, col=mixc(TRA, WHITE, 0.3))
    fx = 540
    tlev = ww(k, 'any'); ttop = ww(k, 'top'); tfeet = ww(k, 'feet', 0, ttop)
    pos = 0.56
    if t > tlev - 0.3:      # it can sit at any level: up to the top of the head, then down to the feet
        u1 = sm((t - (tlev - 0.3)) / (ttop - tlev + 0.5)); u2 = sm((t - ttop - 0.5) / max(0.5, tfeet + 0.4 - ttop - 0.5))
        pos = lerp(lerp(0.56, 0.955, u1), 0.035, u2)
    G.draw(c, fx, FY, FH, [dict(kind='tra', pos=pos, grow=ua(t, t0 + 0.25, 0.9))])
    th1 = ww(k, 'horizontal')
    if t < c1: glint(c, G.plane_quad(fx, FY, FH, 'tra', pos), (t - th1 + 0.2) / 1.2, TRA)
    # superior / inferior: arrows that start on the sheet
    px_, py_ = G.plane_point(fx, FY, FH, 'tra', 0.56, 0.85, -0.6)
    tsl = ww(k, 'section', 0, c3)
    fade = (1 - ua(t, tlev - 0.6, 0.4)) * (1 - 0.7 * K.win(t, tsl - 0.3, tsl + 2.6, 0.3, 0.5))
    for s_, tw, dy in (('superior', ww(k, 'superior'), -1), ('inferior', ww(k, 'inferior'), 1)):
        u = ua(t, tw - 0.05, 0.45)
        if u > 0.01 and fade > 0.01:
            K.arrow(c, (px_, py_ + dy * 10), (px_, py_ + dy * (10 + 150 * u)), AMBER, 9, 1.0, u * fade, 0.0, 28)
            c.drawCircle(px_, py_, 8, P(AMBER, 255 * u * fade))
        tx(c, s_, px_ + 34, py_ + dy * 128 + 20, 58, CREAM, t, tw, 'xb', a=fade)
    # horizontal, axial, and the long axis from head to feet
    tax = ww(k, 'axial')
    _third(c, t, t0)
    chip(c, 'horizontal', 1160, 250, TRA, 54, ua(t, th1 - 0.1, 0.3), 0.92 + 0.08 * ua(t, th1 - 0.1, 0.3))
    chip(c, 'axial', 1540, 250, TRA, 54, ua(t, tax - 0.1, 0.3), 0.92 + 0.08 * ua(t, tax - 0.1, 0.3))
    for tw, x0, x1 in ((ww(k, 'horizontal', 1), 1160, 1520), (tax, 1540, 1740)):
        pu = pulse(t, tw - 0.1, 0.9)
        if pu > 0.01: c.drawRRect(rr(x0 - 8, 242, x1 + 8, 342, 20), SP(WHITE, 5, 200 * pu))
    tl_ = ww(k, 'axis'); u = sm((t - tl_) / (ww(k, 'feet') + 0.2 - tl_)) * (1 - ua(t, c3 + 7.5, 0.5))
    if u > 0.01:
        xa = G.ref_point(fx, FY, FH, G.AXX, 0)[0]
        y0 = FY - FH - 26; y1 = FY + 26
        ye = lerp(y0, y1, u if t < c3 + 7 else 1.0); al = 1.0 if t < c3 + 7 else u
        dash = skia.Paint(AntiAlias=True, Color=K.C(WHITE, 235 * al), Style=skia.Paint.kStroke_Style, StrokeWidth=5, StrokeCap=skia.Paint.kRound_Cap,
                          PathEffect=skia.DashPathEffect.Make([16, 13], 0))
        c.drawLine(xa, y0, xa, ye, SP((10, 14, 40), 9, 90 * al)); c.drawLine(xa, y0, xa, ye, dash)
        c.drawCircle(xa, y0, 8, P(WHITE, 255 * al)); c.drawCircle(xa, ye, 8, P(WHITE, 255 * al))
    # the cross section lifts straight out of the waist ring and turns to face you
    tcs = ww(k, 'cross')
    p0, r0 = _torso_cut(fx, 0.56)
    slide_out(c, t, tsl, p0, r0, (1440, 625), 225, 3.0)
    tx(c, 'cross section', 1440, 880, 60, AMBER, t, tcs, 'xb', 'center')


SCENES = {'promise': promise, 'a2': a2, 'a3': a3, 'b1': b1, 'b2': b2, 'b3': b3, 'b4': b4}
