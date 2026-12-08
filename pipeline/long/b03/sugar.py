"""THE SUGAR: the one sugar module of yt-apbio-03-carbohydrates. Every board and story inset imports it, so a sugar
looks the same all video. Units: everything is drawn at "ring scale" s; a ring or token at s = 1 is 240 px corner to
corner (about 260 px with its labels), a token at s = 0.25 is 60 px. (x, y) is always the centre of the ring body.

Chemistry held here (audit claims 36 to 42), checked by `python3 sugar.py`:
  Haworth glucose: ring O at the back right, C1 right corner, C2 lower right, C3 lower left, C4 left corner, C5 top
  left, C6 a CH2OH arm up from C5. Hydroxyls in alpha glucose: C1 down, C2 down, C3 up, C4 down. Beta: C1 up.
  Galactose: C4 up. Fructose: five sided ring (O at the top, C2 right, C3, C4, C5 left), two CH2OH arms, C2 OH up.
  Every kind counts to C6H12O6 (formula(kind)). Chains: alpha 1,4 with a V bridge below the ring line and all rings
  the same way up; beta 1,4 straight with every second ring flipped; branches leave from C6 (alpha 1,6).
  Ends: with C1 drawn on the right of every ring, a chain's RIGHT end is its carbon 1 end and its LEFT end and every
  branch tip are carbon 4 ends, the ends where enzymes take glucose off glycogen and starch ("ends" in the returns).

Colours (PLAN.md): GLU green, FRU peach, GAL sky, ALPHA amber, BETA teal, WATER blue, BRIDGE coral, ENZ lilac.

DETAILED RING
  ring(c, x, y, s, kind='alpha'|'beta'|'galactose'|'fructose'|'open', *, close=1.0, swing=None, anomer='alpha',
       hide=(), lit=None, numbers=False, num_a=1.0, show_h=False, col=None, a=1.0, flip=False, rot=0.0, shadow=True,
       form=0.0) -> Counter of the atoms drawn or implied (C, H, O)
      close  (kind 'open' only) 0 = straight chain of six carbons, 1 = the closed ring; the oxygen on carbon 5 bonds
             to carbon 1 and its hydrogen moves to the old C=O oxygen (atoms conserved). anomer = which ring it ends as.
      swing  0 = carbon 1 hydroxyl down (alpha), 1 = up (beta); overrides the kind. The group swings round the outside.
      hide   names not drawn: 'OH1'..'OH4', 'OH6' (the whole CH2OH arm), 'O' (ring oxygen letter); fructose also
             'OH2' 'OH3' 'OH4' 'OH1' (arm of carbon 1) 'OH6' (arm of carbon 6)
      lit    {name: colour} or {name: (colour, strength 0..1)}: recolours that group and glows behind it
      numbers / num_a   carbon numbers 1 to 6 (num_a = how many are shown yet, 0..6, for writing them one by one)
      show_h the hydrogens on the ring carbons as small letters (closed glucose rings only)
      form   0..1 extra amber glow on the new C1 to O bond (kind 'open')
  anchor(kind, name, x=0, y=0, s=1.0, close=1.0, swing=None, anomer='alpha', flip=False, rot=0.0) -> (px, py)
      names: 'C1'..'C6', 'O', 'OH1'..'OH4' (the O of that hydroxyl), 'H1'..'H4' (its H), 'OH6' / 'CH2OH' (arm label),
      'n1'..'n6' (number positions), 'center', 'top', 'bottom', 'left', 'right', 'bond' (middle of the O to C1 edge)
  formula(kind) -> Counter;  formula_text(counter) -> 'C6H12O6'

SMALL RING
  token(c, x, y, s, kind='glucose'|'fructose'|'galactose', flip=False, rot=0.0, col=None, a=1.0, arm=True, mark=True,
        stubs=False, ngroup=False, glow=0.0, dim=0.0, shadow=True, turned=False)
      same silhouette; a cream dot marks carbon 1, a dark dot the ring oxygen, a short arm the CH2OH on carbon 5.
      flip = upside down (beta chains). ngroup = the blue nitrogen group on carbon 2 (chitin). dim 0..1 = hazed back.
  tanchor(name, x, y, s, kind='glucose', flip=False, rot=0.0, turned=False) -> (px, py); names 'C1' 'C4' 'O' 'C6'
      (arm tip) 'C2' 'C3' 'C5' 'S2' (stub tip) 'center'

CHAINS (all return a dict: rings = [dict(x, y, rot, flip, chain, i)], bonds = [(x, y)] bridging oxygens,
        ends = [(x, y, angle_deg, ring_index)] carbon 4 ends, root = (x, y) the carbon 1 end)
  chain_alpha(c, x, y, s, n, u=0.0, *, branches=None, grow=None, anchor='center', col=GLU, bond=ALPHA, oxy=True,
              lit_bond=None, a=1.0, t=0.0, arm=True, trim=0, draw=True, seed=3)
      u = 0 flat row with V bridges, u = 1 curled into the spiral (branches=None): the helix seen down its own
      axis, every ring turned 60 degrees from the one before (six rings a turn), each turn a little deeper (smaller,
      hazier). Rings also carry 'sc' (their own scale) and 'z' (depth, 0 near). The picture is centred on (x, y).
      branches = 'amylopectin' (sparse: 9 + 5 + 3 rings, root at (x, y), growing left and up) | 'glycogen' (the dense
      bush: 43 rings, 18 ends, root at (x, y) at the bottom, growing up and out; about 4900 x 2900 units, so
      s = 0.17 gives 830 x 490 px; n = tiers 2..6, default 4) | a spec (n, [(index, side, spec), ...]). u is ignored.
      grow = number of rings shown so far (float; new rings join at the right, carbon 1 to carbon 4, as in g1).
      trim = rings taken off every carbon 4 end (float; the ring being taken fades), for enzymes at the ends. A ring
      that carries a branch is never taken, so nothing is left hanging.
      lit_bond = index of one bridge to glow, or (index, strength).
  chain_beta(c, x, y, s, n, u=1.0, *, col=GLU, bond=BETA, oxy=True, lit_bond=None, a=1.0, chitin=False, stubs=False,
             grow=None, anchor='center', arm=True, draw=True)
      straight beta 1,4 chain; u = how far every second ring has turned over (0 = all the same way up, 1 = flipped).
  bundle(c, x, y, s, rows=4, n=6, gap=1.0, hb=0.0, cable=0.0, col=BETA, a=1.0) -> dict(rows=[chain dicts], box=rect)
      parallel beta chains; gap 1 = apart, 0 = side by side; hb = dotted hydrogen bonds between facing hydroxyls;
      cable 0..1 = the chains tighten into one twisted cable (microfibril).
  pair(c, x, y, s, kind='maltose'|'sucrose'|'lactose', a=1.0, split=0.0, lit=0.0) -> dict(left, right, bridge)

SMALL MOLECULES AND REACTIONS
  water(c, x, y, s, rot=0.0, a=1.0, letters=False, charges=False, col=WATER)   s = 1 is about 90 px wide
  enzyme(c, x, y, s, shape='alpha'|'beta'|'glucose'|'fructose'|'galactose'|'plain', open=0.0, rot=0.0, a=1.0, seed=0)
      the lilac body sits BELOW the seat point (x, y) with its working face up (turn it with rot). For 'alpha' and
      'beta' put (x, y) on the bridging oxygen of a chain drawn at the same s. 'alpha': two prongs that slide in
      between the rings on each side of the V bridge, with a V valley that cups the bridging oxygen; held under a
      straight beta bridge the valley stays empty (the bar lies across the top of it). 'beta': a flat topped head
      that lies along a straight bridge. For the sugar shapes put (x, y) at the centre of a token of the same s (the
      pocket is the lower half of the token's outline). open 0..1 spreads and lowers the working face.
  dehydration(c, x, y, s, u, right='alpha') / hydrolysis(c, x, y, s, u) -> dict(counts=Counter, water=(x, y),
      bridge=(x, y), oh=(x, y), h=(x, y), left=(x, y), right=(x, y))
      two detailed alpha glucose rings; u 0 -> 1: the carbon 1 OH of the left ring and the H of the carbon 4 OH of the
      right ring leave as one water, the oxygen that stays bridges the rings in coral. hydrolysis is the same run
      backwards (u 0 = joined, 1 = apart). Atoms are conserved in every frame (counts is always C12 H24 O12).
"""
import math
from collections import Counter
import numpy as np
import skia
import kit as K
from kit import C, P, SP, sm, blur, font, CREAM, NAVY
from fin import mixc, glow as _glow

GLU, FRU, GAL = (140, 200, 110), (245, 170, 120), (240, 150, 190)
ALPHA, BETA, WATER, BRIDGE, ENZ = (255, 190, 80), (63, 194, 169), (110, 170, 255), (240, 120, 100), (156, 143, 224)
NBLUE = (170, 160, 210)
BACK = (14, 18, 40)            # the dark backing under every letter
BONDC = (214, 220, 240)        # plain substituent bonds
WHITE = (255, 255, 255)
PITCH_A, VDEPTH = 310.0, 46.0  # alpha chain: ring to ring distance and how far the V bridge dips
PITCH_B = 300.0
ARM = 44.0                     # length of the token's CH2OH arm
READY = True


# ------------------------------------------------------------------ small helpers
def lerp(a, b, u):
    return a + (b - a) * u


def lp(p, q, u):
    return (p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)


def pol(p, ang, r):
    a = math.radians(ang)
    return (p[0] + r * math.cos(a), p[1] + r * math.sin(a))


class _X:
    """local ring units -> screen; flip = upside down (turned over about the left to right axis)"""

    def __init__(self, x, y, s, rot=0.0, flip=False):
        r = math.radians(rot)
        self.x, self.y, self.s, self.cr, self.sr, self.fy = x, y, s, math.cos(r), math.sin(r), (-1 if flip else 1)

    def __call__(self, p):
        px, py = p[0], p[1] * self.fy
        return (self.x + self.s * (px * self.cr - py * self.sr), self.y + self.s * (px * self.sr + py * self.cr))


def _rpoly(pts, r):
    """closed polygon with rounded corners (a plain path, so it also works in path operations)"""
    n = len(pts); path = skia.Path()
    for i in range(n):
        p0, p1, p2 = np.array(pts[i - 1], float), np.array(pts[i], float), np.array(pts[(i + 1) % n], float)
        a, b = p0 - p1, p2 - p1
        la, lb = np.linalg.norm(a), np.linalg.norm(b)
        rr = min(r, la * 0.45, lb * 0.45)
        q0, q1 = p1 + a / max(la, 1e-6) * rr, p1 + b / max(lb, 1e-6) * rr
        if i == 0: path.moveTo(*q0)
        else: path.lineTo(*q0)
        path.quadTo(*p1, *q1)
    path.close()
    return path


def _line(c, p, q, col, w, a=1.0):
    if a > 0.01:
        c.drawLine(p[0], p[1], q[0], q[1], SP(col, max(1.6, w), 255 * a))


def _letter(c, ch, p, size, col, a=1.0, kind='bold'):
    f = font(kind, size); w = f.measureText(ch)
    c.drawString(ch, p[0] - w / 2, p[1] + size * 0.355, f, P(col, 255 * a))


def _atom(c, p, ch, s, col=CREAM, a=1.0, lit=0.0, back=True):
    """one backed letter (an atom) centred on p"""
    if a <= 0.01: return
    if lit > 0.01: _glow(c, p[0], p[1], 46 * s, col, 0.55 * lit * a)
    if back: c.drawCircle(p[0], p[1], 19 * s, P(BACK, 225 * a))
    _letter(c, ch, p, 30 * s, col, a)


def _hydroxyl(c, po, hs, s, col=CREAM, a=1.0, lit=0.0):
    """'OH' as one backed pill: the O centred on po, the H beside it (hs = +1 right, -1 left)"""
    if a <= 0.01: return
    ph = (po[0] + 25 * s * hs, po[1])
    if lit > 0.01: _glow(c, (po[0] + ph[0]) / 2, po[1], 58 * s, col, 0.55 * lit * a)
    x0, x1 = min(po[0], ph[0]) - 19 * s, max(po[0], ph[0]) + 19 * s
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(x0, po[1] - 19 * s, x1, po[1] + 19 * s), 19 * s, 19 * s), P(BACK, 225 * a))
    _letter(c, 'O', po, 30 * s, col, a); _letter(c, 'H', ph, 30 * s, col, a)


def _ch2oh(c, p, s, col=CREAM, a=1.0, lit=0.0):
    """the CH2OH label as one backed pill centred on p"""
    if a <= 0.01: return
    f = font('bold', 30 * s); f2 = font('bold', 20 * s)
    w1, w2, w3 = f.measureText('CH'), f2.measureText('2'), f.measureText('OH')
    w = w1 + w2 + w3 + 2 * s
    if lit > 0.01: _glow(c, p[0], p[1], 70 * s, col, 0.5 * lit * a)
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(p[0] - w / 2 - 13 * s, p[1] - 19 * s, p[0] + w / 2 + 13 * s, p[1] + 19 * s), 19 * s, 19 * s), P(BACK, 225 * a))
    x = p[0] - w / 2; yb = p[1] + 30 * s * 0.355
    pt = P(col, 255 * a)
    c.drawString('CH', x, yb, f, pt); c.drawString('2', x + w1 + s, yb + 7 * s, f2, pt); c.drawString('OH', x + w1 + w2 + 2 * s, yb, f, pt)


def _shadow(c, X, w, h, dy, a):
    p = X((0, dy))
    c.drawOval(skia.Rect(p[0] - w * X.s, p[1] - h * X.s, p[0] + w * X.s, p[1] + h * X.s), P((6, 8, 22), 70 * a, MaskFilter=blur(max(1.0, 14 * X.s))))


# ------------------------------------------------------------------ the ring model
_HEX = {'C1': (120, 0), 'C2': (60, 58), 'C3': (-60, 58), 'C4': (-120, 0), 'C5': (-60, -58), 'O': (60, -58)}
_PENT = {'O': (0, -66), 'C2': (104, -4), 'C3': (62, 62), 'C4': (-62, 62), 'C5': (-104, -4)}
_OPEN = {'C1': (225, -22), 'C2': (135, 22), 'C3': (45, -22), 'C4': (-45, 22), 'C5': (-135, -22), 'C6': (-225, 22)}


def _ang(p, q):
    return math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]))


def _seg(p, q):
    return _ang(p, q), math.hypot(q[0] - p[0], q[1] - p[1])


def _glu_state(close=1.0, a1=90.0, a4=90.0):
    """glucose (or galactose) between the open chain (close 0) and the Haworth ring (close 1), in local units.
    Bond lengths and directions are blended, so the chain bends round without stretching."""
    u = sm(close)
    R = dict(_HEX); R['C6'] = (-60, -58 - 74)
    Op = dict(_OPEN); Op['O'] = (-135, -22 - 56)

    def step(frm, a, b, wrap=0.0):
        a0, l0 = _seg(Op[a], Op[b]); a1_, l1 = _seg(R[a], R[b])
        a1_ += wrap
        return pol(frm, lerp(a0, a1_, u), lerp(l0, l1, u))
    Pt = {'C3': lp(Op['C3'], R['C3'], u)}
    Pt['C2'] = step(Pt['C3'], 'C3', 'C2')
    Pt['C1'] = step(Pt['C2'], 'C2', 'C1')
    Pt['C4'] = step(Pt['C3'], 'C3', 'C4', 360.0)      # 154 deg -> 224 deg
    Pt['C5'] = step(Pt['C4'], 'C4', 'C5')             # -154 deg -> -44 deg (sweeps over the top)
    Pt['O'] = step(Pt['C5'], 'C5', 'O')               # -90 deg -> 0 deg
    Pt['C6'] = step(Pt['C5'], 'C5', 'C6', 360.0)      # 154 deg -> 270 deg
    d = {1: lerp(-60.0, a1, u), 2: 90.0, 3: -90.0, 4: a4}
    return Pt, d, u


def _hu(Pt):
    """how far the hydrogen has moved from the C5 oxygen to the C1 oxygen: it goes as the two ends meet"""
    return sm((210.0 - math.dist(Pt['O'], Pt['C1'])) / 115.0)


def _c1_angle(kind, swing, anomer='alpha'):
    if swing is not None:
        return 90.0 - 180.0 * sm(swing)
    if kind == 'beta' or (kind == 'open' and anomer == 'beta'):
        return -90.0
    return 90.0


def _is_hex(kind):
    return kind in ('alpha', 'beta', 'galactose', 'open', 'glucose')


def _layout(kind, close=1.0, swing=None, anomer='alpha'):
    """local points of everything in a detailed ring: dict name -> point, plus the hydroxyl table
    groups = [(name, carbon, O point, H side, inside the body?)]"""
    if _is_hex(kind):
        cl = close if kind == 'open' else 1.0
        Pt, d, u = _glu_state(cl, _c1_angle(kind, swing, anomer), -90.0 if kind == 'galactose' else 90.0)
        G = []
        for k in (1, 2, 3, 4):
            inside = (k == 3) or (k == 2 and False)
            dist = lerp(62.0, 54.0, u) if k == 3 else 62.0
            po = pol(Pt['C%d' % k], d[k], dist)
            G.append(('OH%d' % k, 'C%d' % k, po, -1 if k == 4 else 1, k == 3 and u > 0.5))
        Pt['CH2OH'] = Pt['C6']
        cen = (0.0, 0.0) if u >= 0.999 else tuple(np.mean([Pt[n] for n in ('C1', 'C2', 'C3', 'C4', 'C5', 'O')], axis=0))
        for k in range(1, 6):
            v = np.array(cen) - np.array(Pt['C%d' % k]); v = v / max(1e-6, np.linalg.norm(v))
            out = np.array(Pt['C%d' % k]) + np.array(pol((0, 0), d.get(k, -90.0) + 180.0, 30)) if k < 5 else np.array(Pt['C5']) + np.array((0.0, 30.0))
            inn = np.array(Pt['C%d' % k]) + v * 27
            Pt['n%d' % k] = tuple(out + (inn - out) * sm((u - 0.55) / 0.4))
        Pt['n6'] = lp((Pt['C6'][0], Pt['C6'][1] + 40), (Pt['C5'][0] - 26, Pt['C5'][1] - 30), sm((u - 0.3) / 0.6))
        Pt['center'] = cen
        return Pt, G, u
    # fructose (beta D fructofuranose, the form in sucrose)
    Pt = dict(_PENT)
    Pt['C1'] = pol(Pt['C2'], 62, 80)            # CH2OH arm of carbon 1 (down and out)
    Pt['C6'] = pol(Pt['C5'], -90, 74)           # CH2OH arm of carbon 6 (up)
    G = [('OH2', 'C2', pol(Pt['C2'], -90, 62), 1, False), ('OH3', 'C3', pol(Pt['C3'], -90, 48), -1, True),
         ('OH4', 'C4', pol(Pt['C4'], 90, 62), -1, False)]
    for k in (2, 3, 4, 5):
        v = -np.array(Pt['C%d' % k]); v = v / np.linalg.norm(v)
        Pt['n%d' % k] = tuple(np.array(Pt['C%d' % k]) + v * 28)
    Pt['n2'] = (136, -2); Pt['n3'] = (20, 45)
    Pt['n1'] = (Pt['C1'][0] + 34, Pt['C1'][1] - 36); Pt['n6'] = (Pt['C5'][0] - 26, Pt['C5'][1] - 32)
    Pt['center'] = (0.0, 0.0)
    return Pt, G, 1.0


def formula(kind, hide=()):
    """atoms of one detailed ring as a Counter (C, H, O); every kind is C6H12O6. hide = hydroxyl names left out."""
    n = Counter()
    if _is_hex(kind):
        n['C'] = 6; n['O'] = 1 + 4 + 1          # ring O (or the C=O / C5 O pair in the open chain), 4 OH, CH2OH
        n['H'] = 4 + 3 + 5                      # 4 OH, CH2 + OH of the arm, one H on each of C1..C5
        for h in hide:
            if h in ('OH1', 'OH2', 'OH3', 'OH4'): n['O'] -= 1; n['H'] -= 1
    else:
        n['C'] = 6; n['O'] = 1 + 3 + 2; n['H'] = 3 + 6 + 3
    return n


def formula_text(n):
    return ''.join(k + (str(n[k]) if n[k] != 1 else '') for k in ('C', 'H', 'O') if n[k])


def anchor(kind, name, x=0.0, y=0.0, s=1.0, close=1.0, swing=None, anomer='alpha', flip=False, rot=0.0):
    """screen point of an atom or group of ring(...) drawn with the same arguments"""
    Pt, G, u = _layout(kind, close, swing, anomer)
    X = _X(x, y, s, rot, flip)
    for g in G:
        if name == g[0]: return X(g[2])
        if name == 'H' + g[0][2:]:
            p = X(g[2]); return (p[0] + 25 * s * g[3], p[1])
    if name == 'OH6': name = 'CH2OH' if 'CH2OH' in Pt else 'C6'
    if name in Pt: return X(Pt[name])
    if name == 'bond': return X(lp(Pt['O'], Pt['C1' if _is_hex(kind) else 'C2'], 0.5))
    ext = {'top': (0, -160), 'bottom': (0, 150), 'left': (-165, 0), 'right': (165, 0)}
    return X(ext[name])


def _lit(lit, name):
    if not lit or name not in lit: return None, 0.0
    v = lit[name]
    if isinstance(v[0], (tuple, list)): return tuple(v[0]), float(v[1])
    return tuple(v), 1.0


def _body(c, X, ring_pts, front, col, a=1.0, r=16):
    """the flat ring body with depth: one tone, a darker thick front edge (Haworth), a soft light rim at the back"""
    s = X.s
    pts = [X(p) for p in ring_pts]
    c.drawPath(_rpoly(pts, r * s), P(col, 255 * a))
    # front edge: wedges from the side corners, thick along the near edge
    f = [X(p) for p in front]
    up = np.array(X((0, -1))) - np.array(X((0, 0))); up = up / np.linalg.norm(up)
    if up[1] > 0: up = -up
    th = 17 * s
    q1 = (f[1][0] + up[0] * th + (f[2][0] - f[1][0]) * 0.08, f[1][1] + up[1] * th + (f[2][1] - f[1][1]) * 0.08)
    q2 = (f[2][0] + up[0] * th - (f[2][0] - f[1][0]) * 0.08, f[2][1] + up[1] * th - (f[2][1] - f[1][1]) * 0.08)
    c.save(); c.clipPath(_rpoly(pts, r * s), doAntiAlias=True)
    band = skia.Path(); band.addPoly([skia.Point(*p) for p in (f[0], f[1], f[2], f[3], q2, q1)], True)
    c.drawPath(band, P(mixc(col, (22, 30, 58), 0.46), 255 * a))
    c.drawPath(band, SP(mixc(col, (22, 30, 58), 0.46), 3 * s, 255 * a))
    # rim light along the far edge
    b = [X(p) for p in ring_pts]
    far = sorted(range(len(b)), key=lambda i: b[i][1] + b[(i + 1) % len(b)][1])[0]
    p0, p1 = b[far], b[(far + 1) % len(b)]
    c.drawLine(p0[0] - up[0] * 5 * s, p0[1] - up[1] * 5 * s, p1[0] - up[0] * 5 * s, p1[1] - up[1] * 5 * s, SP(mixc(col, WHITE, 0.5), 6 * s, 150 * a))
    c.restore()


def _front(X, hexlike=True):
    """the ring edge nearest the viewer (the lower one on screen), with the side corners before and after it"""
    if hexlike:
        lo, hi = ['C4', 'C3', 'C2', 'C1'], ['C4', 'C5', 'O', 'C1']
        a = X(_HEX['C3'])[1] + X(_HEX['C2'])[1]; b = X(_HEX['C5'])[1] + X(_HEX['O'])[1]
        return [_HEX[n] for n in (lo if a >= b else hi)]
    return [_PENT[n] for n in ('C5', 'C4', 'C3', 'C2')]


def ring(c, x, y, s, kind='alpha', *, close=1.0, swing=None, anomer='alpha', hide=(), lit=None, numbers=False,
         num_a=6.0, show_h=False, col=None, a=1.0, flip=False, rot=0.0, shadow=True, form=0.0):
    """the detailed Haworth ring (see the module docstring). Returns the Counter of its atoms."""
    if a <= 0.01: return formula(kind, hide)
    if a < 0.995: c.saveLayerAlpha(None, int(255 * a))
    hexl = _is_hex(kind)
    col = col or (GAL if kind == 'galactose' else FRU if kind == 'fructose' else GLU)
    Pt, G, u = _layout(kind, close, swing, anomer)
    X = _X(x, y, s, rot, flip)
    names = ['C1', 'C2', 'C3', 'C4', 'C5', 'O'] if hexl else ['C2', 'C3', 'C4', 'C5', 'O']
    bodya = sm((u - 0.8) / 0.2)
    dark = mixc(col, (22, 30, 58), 0.46)
    if shadow: _shadow(c, X, 120, 20, 96 if hexl else 100, 0.9 * bodya)
    # substituent bonds first (they tuck under the body edge)
    for name, cn, po, hs, inside in G:
        if name in hide or inside: continue
        lc, la = _lit(lit, name)
        if name == 'OH1' and hexl and u < 0.999:
            continue
        _line(c, X(Pt[cn]), X(lp(Pt[cn], po, 0.66)), lc or BONDC, 6.5 * s)
    arms = (['C6'] if hexl else ['C1', 'C6'])
    for an in arms:
        if ('OH' + an[1]) in hide and not (hexl and False): continue
        cn = 'C5' if an == 'C6' else 'C2'
        lc, la = _lit(lit, 'OH' + an[1])
        if hexl and u < 0.999:
            _line(c, X(Pt[cn]), X(Pt[an]), col, 13 * s)
        else:
            _line(c, X(Pt[cn]), X(lp(Pt[cn], Pt[an], 0.72)), lc or BONDC, 6.5 * s)
    if show_h and hexl and u >= 0.999:
        d1 = _c1_angle(kind, swing, anomer)
        dirs = {1: d1 + 180, 2: -90, 3: 90, 4: -90 if kind != 'galactose' else 90, 5: 90}
        for k, dd in dirs.items():
            if k in (1, 4): _line(c, X(Pt['C%d' % k]), X(pol(Pt['C%d' % k], dd, 26)), BONDC, 4.5 * s, 0.7)
    # skeleton while the chain is still open
    if hexl and u < 0.999:
        sk = 1 - bodya
        for p, q in (('C1', 'C2'), ('C2', 'C3'), ('C3', 'C4'), ('C4', 'C5')):
            _line(c, X(Pt[p]), X(Pt[q]), col, 13 * s)
        _line(c, X(Pt['C5']), X(lp(Pt['C5'], Pt['O'], 1.0)), lerp_col(BONDC, col, sm((u - 0.3) / 0.5)), lerp(6.5, 13, sm((u - 0.3) / 0.5)) * s)
        dist = math.hypot(Pt['O'][0] - Pt['C1'][0], Pt['O'][1] - Pt['C1'][1])
        fa = sm((150.0 - dist) / 50.0)
        if dist < 340 and fa < 1:      # the dotted reach from the C5 oxygen to carbon 1
            pa = SP(ALPHA, 5 * s, 255 * sm((340.0 - dist) / 80.0) * (1 - fa))
            pa.setPathEffect(skia.DashPathEffect.Make([2 * s, 13 * s], 0))
            c.drawLine(*X(Pt['O']), *X(Pt['C1']), pa)
        if fa > 0.01: _line(c, X(Pt['O']), X(Pt['C1']), lerp_col(ALPHA, col, sm((u - 0.9) / 0.1)), 13 * s, fa)
        for k in range(1, 6):
            p = X(Pt['C%d' % k]); c.drawCircle(p[0], p[1], 15 * s, P(col, 255))
            c.drawCircle(p[0] - 4 * s, p[1] - 5 * s, 5 * s, P(mixc(col, WHITE, 0.45), 150 * sk))
        # carbon 1: the C=O (double bond) turning into the hydroxyl
        g1 = G[0]
        if 'OH1' not in hide:
            p0, p1 = X(Pt['C1']), X(lp(Pt['C1'], g1[2], 0.66))
            dbl = 1 - _hu(Pt)
            nx, ny = -(p1[1] - p0[1]), (p1[0] - p0[0]); nl = math.hypot(nx, ny) or 1
            off = 5.5 * s * dbl
            _line(c, (p0[0] + nx / nl * off, p0[1] + ny / nl * off), (p1[0] + nx / nl * off, p1[1] + ny / nl * off), BONDC, 6 * s)
            if dbl > 0.02: _line(c, (p0[0] - nx / nl * off, p0[1] - ny / nl * off), (p1[0] - nx / nl * off, p1[1] - ny / nl * off), BONDC, 6 * s, dbl)
    if form > 0.01 and hexl:
        m = X(lp(Pt['O'], Pt['C1'], 0.5)); _glow(c, m[0], m[1], 70 * s, ALPHA, 0.7 * form)
    # the body
    if bodya > 0.01:
        ring_pts = [Pt[n] for n in names]
        if hexl and u < 0.999: c.saveLayerAlpha(None, int(255 * bodya))
        _body(c, X, ring_pts, _front(X, hexl), col)
        if hexl and u < 0.999: c.restore()
    # bonds of groups drawn over the body (carbon 3 up, inside the ring)
    for name, cn, po, hs, inside in G:
        if name in hide or not inside: continue
        lc, la = _lit(lit, name)
        _line(c, X(lp(Pt[cn], po, 0.06)), X(lp(Pt[cn], po, 0.62)), lc or WHITE, 6.5 * s, 0.9)
    if show_h and hexl and u >= 0.999:
        for k, dd in dirs.items():
            cn = 'C%d' % k
            if k in (2, 3): _line(c, X(lp(Pt[cn], pol(Pt[cn], dd, 26), 0.1)), X(pol(Pt[cn], dd, 26)), WHITE if k != 3 else BONDC, 4.5 * s, 0.75)
            ph = X(pol(Pt[cn], dd, 30 if k == 5 else 40))
            inside_h = k in (2, 5)
            _letter(c, 'H', ph, 22 * s, NAVY if inside_h else CREAM, 0.9)
    # ring oxygen
    if 'O' not in hide:
        lc, la = _lit(lit, 'O')
        if hexl and u < 0.999:
            # the oxygen on carbon 5 with its hydrogen, which moves across to the old C=O oxygen
            po = X(Pt['O']); g1 = G[0]; po1 = X(g1[2])
            hu = _hu(Pt)
            h0 = (po[0] + 25 * s, po[1]); h1 = (po1[0] + 25 * s, po1[1])
            ph = lp(h0, h1, hu); ph = (ph[0], ph[1] - 30 * s * math.sin(math.pi * hu))
            if hu <= 0.001:
                _hydroxyl(c, po, 1, s, lc or CREAM, 1.0, la)
            else:
                _atom(c, po, 'O', s, lc or CREAM, 1.0, la)
                if hu < 0.999 and 'OH1' not in hide: _atom(c, ph, 'H', s, ALPHA, 1.0, 0.6)
        else:
            _atom(c, X(Pt['O']), 'O', s, lc or CREAM, 1.0, la)
    # hydroxyls
    for name, cn, po, hs, inside in G:
        if name in hide: continue
        lc, la = _lit(lit, name)
        if name == 'OH1' and hexl and u < 0.999:
            if _hu(Pt) >= 0.999: _hydroxyl(c, X(po), hs, s, lc or CREAM, 1.0, la)
            else: _atom(c, X(po), 'O', s, lc or CREAM, 1.0, la)
            continue
        _hydroxyl(c, X(po), hs, s, lc or CREAM, 1.0, la)
    for an in arms:
        if ('OH' + an[1]) in hide: continue
        lc, la = _lit(lit, 'OH' + an[1])
        _ch2oh(c, X(Pt[an]), s, lc or CREAM, 1.0, la)
    # carbon numbers
    if numbers:
        for k in range(1, 7):
            na = sm(num_a - (k - 1))
            if na <= 0.01 or ('n%d' % k) not in Pt: continue
            p = X(Pt['n%d' % k])
            onbody = (k <= 5 and hexl) or (not hexl and 3 <= k <= 5)
            if k == 4 and hexl and 'C4' in Pt:                # the 4 stands just outside its corner (inside it ran into the carbon 3 hydroxyl and read as "4 OH"), as boards_a.nums does
                p = X((Pt['C4'][0] - 20, Pt['C4'][1] - 25)); onbody = False
            lc, la = _lit(lit, 'C%d' % k)
            if la > 0.01: _glow(c, p[0], p[1], 34 * s, lc, 0.7 * la)
            if onbody:
                ncol = lerp_col(CREAM, (18, 26, 52), sm((u - 0.75) / 0.2))
            else:
                ncol = CREAM
            _letter(c, str(k), p, 27 * s, lc if (la > 0.01 and not onbody) else ncol, na, 'xb')
    if a < 0.995: c.restore()
    return formula(kind, hide)


def lerp_col(a, b, u):
    return mixc(a, b, min(1.0, max(0.0, u)))


# ------------------------------------------------------------------ token (the small ring for chains)
def _tok_pts(kind):
    return _PENT if kind == 'fructose' else _HEX


def tanchor(name, x, y, s, kind='glucose', flip=False, rot=0.0, turned=False):
    X = _X(x, y, s, rot, flip)
    if kind == 'fructose':
        T = {'C1': (104, -4), 'C4': (-104, -4), 'C2': (104, -4), 'C5': (-104, -4), 'O': (0, -66), 'C3': (62, 62),
             'C6': (-104, -4 - ARM), 'S2': (104, -4 + ARM), 'center': (0, 0)}
        if turned: T.update({'C2': (-104, -4), 'C5': (104, -4), 'C1': (-104, -4)})
    else:
        T = dict(_HEX); T.update({'C6': (-60, -58 - ARM), 'S2': (60, 58 + 30), 'center': (0, 0)})
    return X(T[name])


def token(c, x, y, s, kind='glucose', flip=False, rot=0.0, col=None, a=1.0, arm=True, mark=True, stubs=False,
          ngroup=False, glow=0.0, dim=0.0, shadow=True, turned=False):
    """the small simple ring for chains (same silhouette as ring); see the module docstring"""
    if a <= 0.01: return
    if kind in ('alpha', 'beta'): kind = 'glucose'
    col0 = col or (GAL if kind == 'galactose' else FRU if kind == 'fructose' else GLU)
    col = mixc(col0, (30, 40, 86), 0.55 * dim)
    X = _X(x, y, s, rot, flip)
    hexl = kind != 'fructose'
    T = _tok_pts(kind)
    names = ['C1', 'C2', 'C3', 'C4', 'C5', 'O'] if hexl else ['C2', 'C3', 'C4', 'C5', 'O']
    if a < 0.995: c.saveLayerAlpha(None, int(255 * a))
    if glow > 0.01: _glow(c, x, y, 150 * s, col0, 0.5 * glow)
    if shadow and s > 0.3:
        c.drawOval(skia.Rect(x - 110 * s, y + 70 * s, x + 110 * s, y + 100 * s), P((6, 8, 22), 60 * (1 - dim), MaskFilter=blur(max(1.0, 12 * s))))
    armc = mixc(col, WHITE, 0.55) if not dim else mixc(col, WHITE, 0.3)
    w = max(2.2, 10 * s)
    if arm:
        if hexl:
            p0, p1 = X(T['C5']), X((-60, -58 - ARM))
            c.drawLine(*p0, *p1, SP(armc, w)); c.drawCircle(p1[0], p1[1], max(2.4, 11 * s), P(armc))
        else:
            for (px, py, dy) in ((-104, -4, -ARM), (104, -4, ARM)):
                p0, p1 = X((px, py)), X((px, py + dy))
                c.drawLine(*p0, *p1, SP(armc, w)); c.drawCircle(p1[0], p1[1], max(2.4, 11 * s), P(armc))
    if (stubs or ngroup) and hexl:
        p0, p1 = X(T['C2']), X((60, 58 + 30))
        if ngroup:
            p1 = X((60, 58 + 34))
            c.drawLine(*p0, *p1, SP(NBLUE, w)); c.drawCircle(p1[0], p1[1], max(3.5, 19 * s), P(NBLUE))
            if 30 * s >= 13: _letter(c, 'N', p1, 26 * s, (16, 22, 56), 1.0, 'xb')
        else:
            c.drawLine(*p0, *p1, SP(armc, w * 0.8)); c.drawCircle(p1[0], p1[1], max(2.0, 8 * s), P(armc))
    _body(c, X, [T[n] for n in names], _front(X, hexl), col, 1.0, 18)
    if mark:
        o = X((52, -46) if hexl else (0, -52))
        c.drawCircle(o[0], o[1], max(2.0, 12 * s), P((18, 26, 52), 235))
        c1 = (-88, -2) if (not hexl and turned) else ((88, 0) if hexl else (86, -2))
        p = X(c1)
        c.drawCircle(p[0], p[1], max(2.0, 12 * s), P(mixc(CREAM, col, 0.5 * dim)))
    if a < 0.995: c.restore()


# ------------------------------------------------------------------ chains
def _bridge(c, p0, pm, p1, s, bond, oxy=True, lit=0.0, a=1.0):
    """a glycosidic bridge: two short bonds through the bridging oxygen at pm"""
    if a <= 0.01: return
    if lit > 0.01: _glow(c, pm[0], pm[1], 95 * s, bond, 0.75 * lit * a)
    w = max(2.4, 11 * s)
    path = skia.Path(); path.moveTo(*p0); path.lineTo(*pm); path.lineTo(*p1)
    c.drawPath(path, SP(bond, w, 255 * a))
    if oxy: c.drawCircle(pm[0], pm[1], max(2.8, 15 * s), P(BRIDGE, 255 * a))
    elif lit > 0.01: c.drawCircle(pm[0], pm[1], max(2.8, 13 * s), P(mixc(bond, WHITE, 0.4), 255 * a * lit))


def _litb(lit_bond, i):
    if lit_bond is None: return 0.0
    if isinstance(lit_bond, (tuple, list)): return float(lit_bond[1]) if lit_bond[0] == i else 0.0
    return 1.0 if lit_bond == i else 0.0


_GLY = None


def _spec(branches, seed=3):
    if branches == 'amylopectin':
        return (9, [(3, 1, (5, [])), (7, 1, (3, []))])
    if branches == 'glycogen':
        def rec(d, n):
            if d == 0: return (n, [])
            return (n, [(1, 1, rec(d - 1, 3 if d > 1 else 2)), (n - 1, -1, rec(d - 1, 3 if d > 1 else 2))])
        return rec(3, 4)
    return branches


def _tree(spec, turn=5.0, ang=52.0):
    """lay a branched alpha chain out in local units. Root (the carbon 1 corner of the first ring) at (0, 0), growing
    toward -x. Returns rings [(x, y, rot, flip, chain, i, parent_ring or None)] and links."""
    rings, links, chains = [], [], []

    def place(sp, p_c1, phi, depth, par, sgn):
        n, brs = sp
        cid = len(chains); chains.append([])
        sides = {i: sd for i, sd, _ in brs}
        c1 = p_c1
        for i in range(n):
            cen = pol(c1, phi, 120.0)
            fl = sides.get(i, 1) < 0
            rings.append(dict(x=cen[0], y=cen[1], rot=phi - 180.0, flip=fl, chain=cid, i=i, depth=depth))
            idx = len(rings) - 1; chains[cid].append(idx)
            if i == 0 and par is not None: links.append(('br', par, idx))
            if i > 0: links.append(('ch', chains[cid][i - 1], idx))
            for bi, sd, sub in brs:
                if bi == i:
                    tip = _X(cen[0], cen[1], 1.0, phi - 180.0, fl)((-60, -58 - ARM))
                    bphi = phi + sd * (ang - 6 * depth)
                    place(sub, pol(tip, bphi, 34.0), bphi, depth + 1, idx, sd)
            c4 = pol(cen, phi, 120.0)
            phi2 = phi + turn * sgn * (1 if depth else 0.4)
            c1 = pol(c4, (phi + phi2) / 2, PITCH_A - 240.0)
            phi = phi2
    place(spec, (0.0, 0.0), 180.0, 0, None, -1)
    return rings, links, chains


_BUSH = {}


def _bush(seed=3, tiers=4):
    """the glycogen bush: a dense tree of short alpha chains grown tier by tier from one root (the carbon 1 end, at
    (0, 0), growing up). Every branch leaves from the CH2OH arm of a ring; a branch is only placed where it is clear
    of the rings already there. Same return as _tree."""
    if (seed, tiers) in _BUSH: return _BUSH[(seed, tiers)]
    rs = np.random.default_rng(seed)
    rings, links, chains = [], [], []

    def chain_pts(c1, phi, n, turn):
        out = []
        for i in range(n):
            cen = pol(c1, phi, 120.0); out.append((cen, phi))
            c4 = pol(cen, phi, 120.0); phi2 = phi + turn
            c1 = pol(c4, (phi + phi2) / 2, PITCH_A - 240.0); phi = phi2
        return out

    def clear(pts, host):
        for cen, _ in pts:
            if cen[1] > 150: return False
            for j, r in enumerate(rings):
                if j != host and math.dist(cen, (r['x'], r['y'])) < 236: return False
        return True

    def add(pts, depth, par):
        cid = len(chains); chains.append([])
        for i, (cen, phi) in enumerate(pts):
            rings.append(dict(x=cen[0], y=cen[1], rot=phi - 180.0, flip=False, chain=cid, i=i, depth=depth))
            idx = len(rings) - 1; chains[cid].append(idx)
            if i == 0 and par is not None: links.append(('br', par, idx))
            if i > 0: links.append(('ch', chains[cid][i - 1], idx))
        return cid
    frontier = [add(chain_pts((0.0, 0.0), 270.0, 3, 0.0), 0, None)]
    for d in range(1, tiers + 1):
        nxt = []
        for cid in frontier:
            cl = chains[cid]
            for hi, h in enumerate([cl[0], cl[-2]] if len(cl) >= 3 else [cl[0]]):
                r = rings[h]; phi = r['rot'] + 180.0
                if r.get('used'): continue
                done = False
                for sd in ((1, -1) if (hi + cid) % 2 == 0 else (-1, 1)):
                    for ang in (56, 70, 44, 84, 32):
                        tip = _X(r['x'], r['y'], 1.0, r['rot'], sd < 0)((-60, -58 - ARM))
                        bphi = phi + sd * ang
                        pts = chain_pts(pol(tip, bphi, 34.0), bphi, 3 if d <= 2 else 2, sd * rs.uniform(-7, 2))
                        if clear(pts, h):
                            r['flip'] = sd < 0; r['used'] = True
                            nxt.append(add(pts, d, h)); done = True; break
                    if done: break
        frontier = nxt
    _BUSH[(seed, tiers)] = (rings, links, chains)
    return _BUSH[(seed, tiers)]


def _helix(n, u, pitch=PITCH_A, q=0.93):
    """ring centres, tilts, depth and size for a flat row (u 0) curling into the spiral (u 1): the helix seen down
    its own axis, so every ring is turned 60 degrees from the one before (six rings a turn) and each turn lies a
    little deeper (smaller and hazier) than the turn before. The chain bends toward its V bridges, arms outward."""
    e = sm(u)
    turn = 60.0 * e; qq = 1.0 - (1.0 - q) * e
    out = []; cen = np.array((0.0, 0.0)); sc = 1.0; phi = 0.0
    for k in range(n):
        if k:
            d0 = np.array((math.cos(math.radians(phi)), math.sin(math.radians(phi))))
            phi2 = phi + turn; sc2 = sc * qq
            d1 = np.array((math.cos(math.radians(phi2)), math.sin(math.radians(phi2))))
            cen = cen + d0 * pitch / 2 * sc + d1 * pitch / 2 * sc2
            phi, sc = phi2, sc2
        out.append([cen[0], cen[1], phi, -(1.0 - sc) * e, sc])
    xs = [o[0] for o in out]; ys = [o[1] for o in out]
    mx = (min(xs) + max(xs)) / 2; my = (min(ys) + max(ys)) / 2
    return [(o[0] - mx, o[1] - my, o[2], o[3], o[4]) for o in out]


def chain_alpha(c, x, y, s, n, u=0.0, *, branches=None, grow=None, anchor='center', col=GLU, bond=ALPHA, oxy=True,
                lit_bond=None, a=1.0, t=0.0, arm=True, trim=0, draw=True, seed=3):
    """alpha 1,4 chain: flat, curled or branched (see the module docstring)"""
    res = dict(rings=[], bonds=[], ends=[], root=(x, y))
    if a <= 0.01: draw = False
    if draw and a < 0.995: c.saveLayerAlpha(None, int(255 * a))
    grow = n if grow is None else grow
    if branches is None:
        H = _helix(n, u)
        if anchor == 'left': ox = -H[0][0]
        elif anchor == 'right': ox = -H[-1][0]
        else: ox = 0.0
        pose = []
        for k, (hx, hy, rot, z, rs_) in enumerate(H):
            ga = sm(grow - k)
            tr = sm(trim - k)
            pose.append(dict(x=x + (hx + ox) * s, y=y + hy * s, rot=rot, flip=False, chain=0, i=k, z=z, a=ga * (1 - tr),
                             sc=s * rs_ * lerp(0.82, 1.0, ga)))
        res['rings'] = pose
        bridges = {}
        for k in range(n - 1):
            p, q = pose[k], pose[k + 1]
            p0 = tanchor('C1', p['x'], p['y'], p['sc'], rot=p['rot']); p1 = tanchor('C4', q['x'], q['y'], q['sc'], rot=q['rot'])
            mid = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2)
            ra = math.radians((p['rot'] + q['rot']) / 2)
            dep = VDEPTH * (p['sc'] + q['sc']) / 2 * (1 - 0.45 * sm(u))
            pm = (mid[0] - math.sin(ra) * dep, mid[1] + math.cos(ra) * dep)
            bridges[k] = (p0, pm, p1, (p['sc'] + q['sc']) / 2, min(p['a'], q['a']))
            res['bonds'].append(pm)
        if draw:
            for k in range(n - 1, -1, -1):          # far (small) rings first
                p = pose[k]
                dimk = min(0.8, 1.5 * -p['z'])
                if k in bridges:
                    p0, pm, p1, bs, ba = bridges[k]
                    _bridge(c, p0, pm, p1, bs, mixc(bond, (30, 40, 86), 0.55 * dimk), oxy, _litb(lit_bond, k), ba)
                token(c, p['x'], p['y'], p['sc'], 'glucose', rot=p['rot'], col=col, a=p['a'], arm=arm, dim=dimk, shadow=(u < 0.2))
        first = next((k for k in range(n) if pose[k]['a'] > 0.5 and trim - k < 0.5), 0)
        e = tanchor('C4', pose[first]['x'], pose[first]['y'], pose[first]['sc'], rot=pose[first]['rot'])
        res['ends'] = [(e[0], e[1], pose[first]['rot'] + 180.0, first)]
        last = max([k for k in range(n) if pose[k]['a'] > 0.5] or [0])
        res['root'] = tanchor('C1', pose[last]['x'], pose[last]['y'], pose[last]['sc'], rot=pose[last]['rot'])
    else:
        rings, links, chains = _bush(seed, n if 2 <= n <= 6 else 4) if branches == 'glycogen' else _tree(_spec(branches, seed))
        X = _X(x, y, s)
        pose = []
        hostset = set(i0 for k_, i0, i1 in links if k_ == 'br')
        free = [len(cl) - 1 - max([rings[i]['i'] for i in cl if i in hostset] or [0 if ci else -1]) for ci, cl in enumerate(chains)]
        for r in rings:
            cl = chains[r['chain']]
            fromtip = len(cl) - 1 - r['i']
            tr = sm(min(trim, free[r['chain']]) - fromtip) if trim else 0.0
            p = X((r['x'], r['y']))
            pose.append(dict(x=p[0], y=p[1], rot=r['rot'], flip=r['flip'], chain=r['chain'], i=r['i'], a=1 - tr, sc=s, depth=r['depth']))
        res['rings'] = pose
        for kind_, i0, i1 in links:
            p, q = pose[i0], pose[i1]
            ba = min(p['a'], q['a'])
            if kind_ == 'ch':
                p0 = tanchor('C4', p['x'], p['y'], s, rot=p['rot'], flip=p['flip']); p1 = tanchor('C1', q['x'], q['y'], s, rot=q['rot'], flip=q['flip'])
                mid = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); ra = math.radians((p['rot'] + q['rot']) / 2)
                pm = (mid[0] - math.sin(ra) * VDEPTH * s, mid[1] + math.cos(ra) * VDEPTH * s)
            else:
                p0 = tanchor('C6', p['x'], p['y'], s, rot=p['rot'], flip=p['flip']); p1 = tanchor('C1', q['x'], q['y'], s, rot=q['rot'], flip=q['flip'])
                pm = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2)
            res['bonds'].append(pm)
            if draw: _bridge(c, p0, pm, p1, s, bond, oxy, _litb(lit_bond, len(res['bonds']) - 1), ba)
        if draw:
            hosts = set(i0 for k_, i0, i1 in links if k_ == 'br')
            for i, p in enumerate(pose):
                token(c, p['x'], p['y'], s, 'glucose', rot=p['rot'], flip=p['flip'], col=col, a=p['a'],
                      arm=(arm and (i in hosts or s >= 0.3)), shadow=False)
        for cl in chains:
            alive = [i for i in cl if pose[i]['a'] > 0.5]
            if not alive: continue
            p = pose[alive[-1]]
            e = tanchor('C4', p['x'], p['y'], s, rot=p['rot'], flip=p['flip'])
            res['ends'].append((e[0], e[1], p['rot'] + 180.0, alive[-1]))
        res['root'] = (x, y)
    if draw and a < 0.995: c.restore()
    return res


def chain_beta(c, x, y, s, n, u=1.0, *, col=GLU, bond=BETA, oxy=True, lit_bond=None, a=1.0, chitin=False, stubs=False,
               grow=None, anchor='center', arm=True, draw=True, squash=1.0):
    """straight beta 1,4 chain, every second ring flipped (u = how far those rings have turned over)"""
    res = dict(rings=[], bonds=[], ends=[], root=(x, y))
    if a <= 0.01: draw = False
    if draw and a < 0.995: c.saveLayerAlpha(None, int(255 * a))
    grow = n if grow is None else grow
    x0 = x - (n - 1) * PITCH_B * s / 2 if anchor == 'center' else (x if anchor == 'left' else x - (n - 1) * PITCH_B * s)
    for k in range(n):
        res['rings'].append(dict(x=x0 + k * PITCH_B * s, y=y, rot=0.0, flip=(k % 2 == 1 and u >= 0.5), chain=0, i=k, a=sm(grow - k), sc=s))
    for k in range(n - 1):
        p, q = res['rings'][k], res['rings'][k + 1]
        pm = ((p['x'] + q['x']) / 2, y)
        res['bonds'].append(pm)
        if draw: _bridge(c, (p['x'] + 120 * s, y), pm, (q['x'] - 120 * s, y), s, bond, oxy, _litb(lit_bond, k), min(p['a'], q['a']))
    if draw:
        for k, p in enumerate(res['rings']):
            if p['a'] <= 0.01: continue
            turning = (k % 2 == 1) and 0.001 < u < 0.999
            if turning:
                # the ring turns over about the chain axis: its height closes to a line and opens the other way up
                sy = abs(math.cos(math.pi * sm(u)))
                c.save(); c.translate(p['x'], p['y']); c.scale(1.0, max(0.04, sy)); c.translate(-p['x'], -p['y'])
            token(c, p['x'], p['y'], s, 'glucose', flip=p['flip'], col=col, a=p['a'], arm=arm, ngroup=chitin, stubs=stubs, shadow=False)
            if turning: c.restore()
    r0 = res['rings'][0]
    res['ends'] = [(r0['x'] - 120 * s, y, 180.0, 0)]
    res['root'] = (res['rings'][-1]['x'] + 120 * s, y)
    if draw and a < 0.995: c.restore()
    return res


def bundle(c, x, y, s, rows=4, n=6, gap=1.0, hb=0.0, cable=0.0, col=BETA, a=1.0):
    """parallel beta chains, dotted hydrogen bonds between facing hydroxyls, then one tight cable (microfibril)"""
    if a <= 0.01: return dict(rows=[], box=(x, y, x, y))
    if a < 0.995: c.saveLayerAlpha(None, int(255 * a))
    cb = sm(cable)
    row_h = (58 + ARM) * 2 + 40 + 190 * sm(gap)
    row_h = lerp(row_h, 80.0, sm(cb / 0.55))
    W_ = (n - 1) * PITCH_B + 240
    res = dict(rows=[], box=(x - W_ * s / 2, y - (rows - 1) * row_h * s / 2 - 110 * s, x + W_ * s / 2, y + (rows - 1) * row_h * s / 2 + 110 * s))
    tok_a = 1 - sm((cb - 0.45) / 0.4)
    ys = [y + (j - (rows - 1) / 2) * row_h * s for j in range(rows)]
    if tok_a > 0.01:
        if tok_a < 0.995: c.saveLayerAlpha(None, int(255 * tok_a))
        # hydrogen bonds: arm tip to arm tip and stub tip to stub tip between neighbouring rows
        ha = hb * (1 - sm(gap / 0.5)) if gap > 0 else hb
        pairs = []
        for j in range(rows - 1):
            for k in range(n):
                cx = x - (n - 1) * PITCH_B * s / 2 + k * PITCH_B * s
                up_flipped = ((k + j) % 2 == 1)        # ring k of row j: flipped?
                # row j ring k: its lower group; row j+1 ring k (opposite flip): its upper group
                lx = cx + (-60 if up_flipped else 60) * s
                y0 = ys[j] + (58 + (ARM if up_flipped else 30)) * s
                y1 = ys[j + 1] - (58 + (ARM if up_flipped else 30)) * s
                pairs.append((lx, y0, y1))
        for j in range(rows):
            cx0 = x - (n - 1) * PITCH_B * s / 2
            for k in range(n):
                fl = ((k + j) % 2 == 1)
                token(c, cx0 + k * PITCH_B * s, ys[j], s, 'glucose', flip=fl, col=col, stubs=True, shadow=False)
            for k in range(n - 1):
                xa = cx0 + k * PITCH_B * s
                _bridge(c, (xa + 120 * s, ys[j]), (xa + PITCH_B * s / 2, ys[j]), (xa + (PITCH_B - 120) * s, ys[j]), s, mixc(col, WHITE, 0.25), True)
            res['rows'].append(dict(y=ys[j], x0=cx0, x1=cx0 + (n - 1) * PITCH_B * s))
        if ha > 0.01:
            for lx, y0, y1 in pairs:
                if y1 - y0 < 4 * s: continue
                _glow(c, lx, (y0 + y1) / 2, 46 * s, WHITE, 0.4 * ha)
                for q in range(3):
                    yy = lerp(y0 + 13 * s, y1 - 13 * s, q / 2)
                    c.drawCircle(lx, yy, max(1.6, 5.5 * s), P(WHITE, 245 * ha))
        if tok_a < 0.995: c.restore()
    if cb > 0.4:
        ca = sm((cb - 0.4) / 0.45)
        hh = (rows * 34 + 30) * s; x0, x1 = x - W_ * s / 2, x + W_ * s / 2
        c.saveLayerAlpha(None, int(255 * ca))
        c.drawOval(skia.Rect(x0 + 30 * s, y + hh * 0.8, x1 - 30 * s, y + hh * 1.5), P((6, 8, 22), 80, MaskFilter=blur(max(1.0, 16 * s))))
        tube = skia.RRect.MakeRectXY(skia.Rect(x0, y - hh, x1, y + hh), hh, hh)
        c.drawRRect(tube, P(mixc(col, (16, 30, 60), 0.5)))
        c.save(); c.clipRRect(tube, True)
        # the lay of a rope: slanted strands across the cable, one for each chain going round
        st = hh * 1.15
        k = 0; xx = x0 - 2 * hh
        while xx < x1 + 2 * hh:
            pth = skia.Path(); pth.moveTo(xx - hh * 0.75, y + hh * 1.1); pth.cubicTo(xx - hh * 0.2, y + hh * 0.5, xx + hh * 0.2, y - hh * 0.5, xx + hh * 0.75, y - hh * 1.1)
            c.drawPath(pth, SP(mixc(col, WHITE, 0.08) if k % 2 == 0 else mixc(col, (16, 30, 60), 0.2), st * 0.42, 255))
            xx += st * 0.5; k += 1
        c.drawRect(skia.Rect(x0, y - hh, x1, y - hh * 0.45), P(WHITE, 34))
        c.drawRect(skia.Rect(x0, y + hh * 0.4, x1, y + hh), P((10, 20, 50), 70))
        c.restore(); c.restore()
        res['box'] = (x0, y - hh, x1, y + hh)
    if a < 0.995: c.restore()
    return res


def pair(c, x, y, s, kind='maltose', a=1.0, split=0.0, lit=0.0, oxy=True):
    """a disaccharide from two tokens: maltose (glucose alpha 1,4 glucose), sucrose (glucose alpha 1, beta 2
    fructose, the fructose turned so its carbon 2 faces the glucose), lactose (galactose beta 1,4 glucose, the
    glucose flipped). split 0..1 moves the halves apart and drops the bridge (for hydrolysis at token size)."""
    if a <= 0.01: return {}
    if a < 0.995: c.saveLayerAlpha(None, int(255 * a))
    sp = sm(split) * 70 * s
    if kind == 'sucrose':
        half = (120 + 104 + 70) / 2
        xl, xr = x - (half - 0) * s - sp + 0 * s, x + half * s + sp
        xl = x - (half + 0) * s - sp + 104 * s - 104 * s
        cl, cr = x - (half - 120 + 120) * s - sp, x + (half - 104 + 104) * s + sp
        cl = x - half * s - sp + 0; cr = x + half * s + sp
        cl, cr = x - (35 + 120) * s - sp, x + (35 + 104) * s + sp
        p0 = (cl + 120 * s, y); p1 = (cr - 104 * s, y - 4 * s); pm = (x, y + VDEPTH * s)
        if split < 0.5: _bridge(c, p0, pm, p1, s, ALPHA, oxy, lit, 1 - sm(split / 0.4))
        token(c, cl, y, s, 'glucose'); token(c, cr, y, s, 'fructose', turned=True)
    elif kind == 'lactose':
        cl, cr = x - PITCH_B * s / 2 - sp, x + PITCH_B * s / 2 + sp
        pm = (x, y)
        if split < 0.5: _bridge(c, (cl + 120 * s, y), pm, (cr - 120 * s, y), s, BETA, oxy, lit, 1 - sm(split / 0.4))
        token(c, cl, y, s, 'galactose'); token(c, cr, y, s, 'glucose', flip=True)
    else:
        cl, cr = x - PITCH_A * s / 2 - sp, x + PITCH_A * s / 2 + sp
        pm = (x, y + VDEPTH * s)
        if split < 0.5: _bridge(c, (cl + 120 * s, y), pm, (cr - 120 * s, y), s, ALPHA, oxy, lit, 1 - sm(split / 0.4))
        token(c, cl, y, s, 'glucose'); token(c, cr, y, s, 'glucose')
    if a < 0.995: c.restore()
    return dict(left=(cl, y), right=(cr, y), bridge=pm)


# ------------------------------------------------------------------ water and the enzyme
def water(c, x, y, s, rot=0.0, a=1.0, letters=False, charges=False, col=WATER):
    """a small water molecule: the oxygen with its two hydrogens at the real bent angle (104.5 degrees), H's below
    at rot 0. s = 1 is about 90 px wide. letters: O and H written on the atoms; charges: the partial charge signs."""
    if a <= 0.01: return
    ro, rh, d = 27 * s, 16 * s, 31 * s
    hp = []
    for sg in (-1, 1):
        an = math.radians(90 + rot + sg * 52.25)
        hp.append((x + d * math.cos(an), y + d * math.sin(an)))
    c.drawCircle(x, y + 5 * s, ro * 1.25, P((6, 8, 22), 55 * a, MaskFilter=blur(max(1.0, 7 * s))))
    hc = mixc(col, WHITE, 0.62)
    for p in hp:
        c.drawCircle(p[0], p[1], rh, P(hc, 255 * a))
    c.drawCircle(x, y, ro, P(col, 255 * a))
    c.save(); c.clipPath(skia.Path().addCircle(x, y, ro), doAntiAlias=True)
    c.drawCircle(x - ro * 0.25, y - ro * 0.35, ro * 0.95, P(mixc(col, WHITE, 0.28), 255 * a))
    c.restore()
    c.drawCircle(x, y, ro, P(col, 60 * a))
    if letters:
        _letter(c, 'O', (x, y), 26 * s, (16, 24, 60), a, 'xb')
        for p in hp: _letter(c, 'H', p, 17 * s, (16, 24, 60), a, 'xb')
    if charges:
        an = math.radians(-90 + rot)
        _letter(c, '−', (x + ro * 1.55 * math.cos(an), y + ro * 1.55 * math.sin(an)), 30 * s, CREAM, a, 'xb')
        for sg, p in zip((-1, 1), hp):
            _letter(c, '+', (p[0] + (p[0] - x) * 0.85, p[1] + (p[1] - y) * 0.85), 24 * s, CREAM, a, 'xb')


def _notch(shape, op):
    """the working face of the enzyme in local units, seat point at (0, 0), body below.
    Returns (head polygon added to the body or None, cutter polygon or None, y of the body's top, corner radius)"""
    w = 1.0 + 0.4 * op
    dy = 14.0 * op
    if shape == 'alpha':
        # the space under a V bridge between two rings: two prongs that slide in between each ring's lower edge and
        # the bridge arm, with a V valley between them that cups the bridging oxygen
        g = PITCH_A - 240.0; d = VDEPTH
        tip = (g / 2 + 5, -d + 22)
        head = [(-118, 150), (-(g / 2 + 62) * w, 26 + dy), (-tip[0] * w, tip[1] + dy), (0, 24 + dy), (tip[0] * w, tip[1] + dy), ((g / 2 + 62) * w, 26 + dy), (118, 150)]
        return head, None, 34.0, 10.0
    if shape == 'beta':
        # a flat topped head that lies along a straight bridge, with a shallow slot for the bridging oxygen
        g = PITCH_B - 240.0
        head = [(-112, 170), (-(g / 2 + 66) * w, 82 + dy), (-(g / 2 + 4) * w, 20 + dy), ((g / 2 + 4) * w, 20 + dy), ((g / 2 + 66) * w, 82 + dy), (112, 170)]
        return head, None, 88.0, 10.0
    g = 13.0
    if shape == 'fructose':
        return None, [(-(104 + g) * w, -120), (-(104 + g) * w, -4), (-(62 + g * 0.6) * w, 62 + g), ((62 + g * 0.6) * w, 62 + g), ((104 + g) * w, -4), ((104 + g) * w, -120)], -30.0, 14.0
    if shape == 'galactose':    # the hexagon's lower half, and the left jaw reaches up round carbon 4
        return [(-186, 40), (-180, -44), (-146, -52), (-(120 + g), 40)], [(-(120 + g) * w, -160), (-(120 + g) * w, 0), (-(60 + g * 0.6) * w, 58 + g), ((60 + g * 0.6) * w, 58 + g), ((120 + g) * w, 0), ((120 + g) * w, -160)], -10.0, 14.0
    if shape == 'glucose':      # the hexagon's lower half
        return None, [(-(120 + g) * w, -120), (-(120 + g) * w, 0), (-(60 + g * 0.6) * w, 58 + g), ((60 + g * 0.6) * w, 58 + g), ((120 + g) * w, 0), ((120 + g) * w, -120)], -22.0, 14.0
    return None, None, 20.0, 10.0


def enzyme(c, x, y, s, shape='alpha', open=0.0, rot=0.0, a=1.0, seed=0, col=ENZ, lit=0.0):
    """the lilac enzyme: a soft two lobed body below the seat point (x, y) with a shaped notch facing up"""
    if a <= 0.01: return
    op = sm(open)
    head, cut, top, crad = _notch(shape, op)
    big = shape in ('glucose', 'fructose', 'galactose')
    rs = np.random.default_rng(11 + seed + {'alpha': 0, 'beta': 5, 'glucose': 9, 'fructose': 14, 'galactose': 23, 'plain': 31}.get(shape, 0))
    hw_ = 205.0 if big else 150.0
    hh = 150.0 if big else 118.0
    cy = top + hh * 0.9
    ph = rs.uniform(0, 6.28, 3); am = rs.uniform(0.03, 0.07, 3)
    pts = []
    for i in range(48):
        th = i / 48 * 2 * math.pi
        r = 1 + am[0] * math.sin(2 * th + ph[0]) + am[1] * math.sin(3 * th + ph[1]) + am[2] * math.sin(5 * th + ph[2])
        # squarer shoulders at the top so the jaws beside the notch are solid
        sq = (abs(math.cos(th)) ** 0.8) * np.sign(math.cos(th)), (abs(math.sin(th)) ** 0.72) * np.sign(math.sin(th))
        pts.append((hw_ * r * sq[0], cy + hh * r * sq[1]))
    body = skia.Path(); n = len(pts)
    body.moveTo((pts[0][0] + pts[-1][0]) / 2, (pts[0][1] + pts[-1][1]) / 2)
    for i in range(n):
        p, q = pts[i], pts[(i + 1) % n]
        body.quadTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
    body.close()
    if head: body = skia.Op(body, _rpoly(head, crad), skia.kUnion_PathOp)
    if cut: body = skia.Op(body, _rpoly(cut, crad), skia.kDifference_PathOp)
    if a < 0.995: c.saveLayerAlpha(None, int(255 * a))
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if lit > 0.01: c.drawPath(body, P(col, 170 * lit, MaskFilter=blur(26)))
    c.save(); c.translate(0, 16); c.drawPath(body, P((6, 8, 22), 85, MaskFilter=blur(13))); c.restore()
    c.drawPath(body, P(col))
    c.save(); c.clipPath(body, doAntiAlias=True)
    # the shaded lower part (second tone) and one soft highlight
    c.save(); c.translate(0, cy); c.rotate(-rot); c.translate(0, -cy)      # the shading stays the right way up when the body turns
    lo = skia.Path(); lo.addOval(skia.Rect(-hw_ * 1.5, cy - hh * 0.25, hw_ * 1.5, cy + hh * 2.2))
    c.drawPath(lo, P(mixc(col, (40, 34, 96), 0.38)))
    c.drawOval(skia.Rect(-hw_ * 0.86, cy - hh * 0.72, -hw_ * 0.3, cy - hh * 0.36), P(mixc(col, WHITE, 0.5), 150, MaskFilter=blur(9)))
    c.restore()
    lip = SP(mixc(col, WHITE, 0.55), 7, 190)          # a light lip along the working face
    if cut: c.drawPath(_rpoly(cut, crad), lip)
    elif head:
        hp = skia.Path(); hp.addPoly([skia.Point(*p) for p in head[1:-1]], False)
        lip.setPathEffect(skia.CornerPathEffect.Make(crad)); c.drawPath(hp, lip)
    c.restore()
    c.restore()
    if a < 0.995: c.restore()


# ------------------------------------------------------------------ dehydration synthesis and hydrolysis
_DGAP, _DSEP, _DLEN = 96.0, 52.0, 56.0


def _reaction(c, x, y, s, u, right='alpha', draw=True):
    u = min(1.0, max(0.0, u))
    j = sm((u - 0.42) / 0.36)                 # the rings slide together and the bridge forms
    lift = sm((u - 0.12) / 0.4)               # the OH and the H leave
    wat = sm((u - 0.56) / 0.12)               # only when all three have met do they become one water molecule
    litg = 1 - sm((u - 0.3) / 0.2)
    D = 240 + _DGAP
    xl = -(D / 2 + _DSEP * (1 - j)); xr = (D / 2 + _DSEP * (1 - j))
    X = _X(x, y, s)
    c1 = (xl + 120, 0); c4 = (xr - 120, 0)
    apex = (0.0, _DLEN)
    oL0 = (c1[0], _DLEN + 6); oR0 = (c4[0], _DLEN + 6)
    oR = lp(oR0, apex, j)                     # the oxygen that stays (from the right ring's carbon 4)
    endL = lp(oL0, apex, j)                   # the free bond of carbon 1 reaches for it
    W = (0.0, -178.0 - 26 * sm((u - 0.8) / 0.2))
    # the leaving atoms: O and H of the left hydroxyl, H of the right hydroxyl
    def path(p0, p1, bend, uu):
        m = ((p0[0] + p1[0]) / 2 + bend[0], (p0[1] + p1[1]) / 2 + bend[1])
        a_ = lp(p0, m, uu); b_ = lp(m, p1, uu)
        return lp(a_, b_, uu)
    wO = path(oL0, W, (20, 60), lift)
    wH1 = (wO[0] + lerp(25.0, -31.0, sm(lift * 1.25)), wO[1] + 23.0 * math.sin(math.pi / 2 * sm(lift * 1.25)) + 14.0 * math.sin(math.pi * sm(lift * 1.25)))
    wH2 = path((oR0[0] - 25, oR0[1]), (W[0] + 31, W[1] + 23), (-22, 70), sm((u - 0.16) / 0.4))
    counts = Counter()
    if draw:
        counts += ring(c, *X((xl, 0)), s, 'alpha', hide=('OH1',))
        counts += ring(c, *X((xr, 0)), s, right, hide=('OH4',))
        # bonds
        if j > 0.02: _glow(c, *X(oR), 62 * s, BRIDGE, 0.75 * sm((u - 0.6) / 0.2) * (1 - 0.45 * sm((u - 0.9) / 0.1)))
        _line(c, X(c1), X(lp(c1, endL, 0.64 if lift < 1 and j < 0.01 else lerp(0.64, 0.7, j))), lerp_col(ALPHA, BONDC, 1 - litg) if j < 0.5 else lerp_col(BONDC, BRIDGE, j), 6.5 * s)
        _line(c, X(c4), X(lp(c4, oR, 0.66)), lerp_col(lerp_col(ALPHA, BONDC, 1 - litg), BRIDGE, j), 6.5 * s)
        ocol = lerp_col(lerp_col(ALPHA, CREAM, 1 - litg), BRIDGE, sm((u - 0.5) / 0.25))
        la = 1 - wat
        lc = lerp_col(ALPHA, mixc(WATER, WHITE, 0.35), sm((u - 0.2) / 0.25))
        h2 = sm((u - 0.16) / 0.4)
        if lift <= 0.001: _hydroxyl(c, X(oL0), 1, s, ALPHA, 1.0, 0.8)
        if h2 <= 0.001:
            _hydroxyl(c, X(oR0), -1, s, ALPHA, 1.0, 0.8)
        else:
            _atom(c, X(oR), 'O', s, ocol, 1.0, 0.0)
        fly = []
        if lift > 0.001: fly += [(X(wO), 'O'), (X(wH1), 'H')]
        if h2 > 0.001: fly += [(X(wH2), 'H')]
        if la > 0.01 and fly:
            for p, ch in fly:
                _glow(c, p[0], p[1], 40 * s, lc, 0.35 * la); c.drawCircle(p[0], p[1], 19 * s, P(BACK, 225 * la))
            for p, ch in fly: _letter(c, ch, p, 30 * s, lc, la)
        if wat > 0.01:
            # the same three atoms, now drawn as the water molecule (O where the O is, H's where the H's are)
            wp = X(wO)
            _glow(c, wp[0], wp[1] + 6 * s, 80 * s, WATER, 0.5 * wat * (1 - 0.5 * sm((u - 0.85) / 0.15)))
            water(c, wp[0], wp[1], 1.25 * s, 0.0, wat, letters=True)
    counts['O'] += 2; counts['H'] += 2        # the two hydroxyls drawn by hand: O + H (left), O + H (right)
    return dict(counts=counts, water=X(wO), bridge=X(oR), oh=X(oL0), h=X((oR0[0] - 25, oR0[1])), left=X((xl, 0)), right=X((xr, 0)),
                c1=X(c1), c4=X(c4))


def dehydration(c, x, y, s, u, right='alpha'):
    """dehydration synthesis: two rings, an OH and an H leave as water, the coral oxygen bridges them (u 0 -> 1)"""
    return _reaction(c, x, y, s, u, right)


def hydrolysis(c, x, y, s, u, right='alpha'):
    """hydrolysis: the same pictures backwards. u 0 = joined with the water above, 1 = two separate rings"""
    return _reaction(c, x, y, s, 1.0 - u, right)


# ------------------------------------------------------------------ self check and sheets
def _checks():
    out = []
    for k in ('alpha', 'beta', 'galactose', 'fructose', 'open'):
        f = formula(k); assert (f['C'], f['H'], f['O']) == (6, 12, 6), (k, f)
        out.append('%s %s' % (k, formula_text(f)))
    # claim 36: positions and directions
    A = lambda kind, nm, **kw: anchor(kind, nm, **kw)
    assert A('alpha', 'O')[0] > 0 and A('alpha', 'O')[1] < 0, 'ring O is at the back right'
    assert A('alpha', 'C1')[0] > A('alpha', 'O')[0] > A('alpha', 'C5')[0], 'ring O lies between C5 and C1'
    for kind, exp in (('alpha', (1, 1, -1, 1)), ('beta', (-1, 1, -1, 1)), ('galactose', (1, 1, -1, -1))):
        got = tuple(1 if A(kind, 'OH%d' % k)[1] > A(kind, 'C%d' % k)[1] else -1 for k in (1, 2, 3, 4))
        assert got == exp, (kind, got)      # +1 = down on screen
        assert A(kind, 'CH2OH')[1] < A(kind, 'C5')[1], 'CH2OH is up from C5'
    out.append('hydroxyls alpha C1 down C2 down C3 up C4 down; beta C1 up; galactose C4 up; CH2OH up from C5: ok')
    assert A('alpha', 'OH1', swing=0.0) == A('alpha', 'OH1') and abs(A('alpha', 'OH1', swing=1.0)[1] - A('beta', 'OH1')[1]) < 1e-6
    # ring closure ends exactly on the alpha ring; bond lengths never stretch on the way
    for nm in ('C1', 'C2', 'C3', 'C4', 'C5', 'O', 'OH1', 'OH2', 'OH3', 'OH4', 'CH2OH'):
        p, q = A('open', nm, close=1.0), A('alpha', nm)
        assert abs(p[0] - q[0]) < 1e-6 and abs(p[1] - q[1]) < 1e-6, nm
    lo, hi = 1e9, 0
    for i in range(0, 101):
        Pt, G, u = _layout('open', i / 100)
        for a_, b_ in (('C1', 'C2'), ('C2', 'C3'), ('C3', 'C4'), ('C4', 'C5')):
            d = math.dist(Pt[a_], Pt[b_]); lo, hi = min(lo, d), max(hi, d)
    out.append('ring closure: carbon to carbon bonds stay between %.0f and %.0f units' % (lo, hi))
    surf = skia.Surface(64, 64); cc = surf.getCanvas()
    cs = set()
    for i in range(0, 101):
        r = _reaction(cc, 0, 0, 0.1, i / 100)
        cs.add((r['counts']['C'], r['counts']['H'], r['counts']['O']))
    assert cs == {(12, 24, 12)}, cs
    out.append('dehydration, 101 frames: always C12 H24 O12 (two rings + nothing lost): ok')
    r = chain_alpha(cc, 0, 0, 0.1, 13, 1.0, draw=False)
    assert abs(r['rings'][6]['rot'] - r['rings'][0]['rot'] - 360.0) < 1e-6 and abs(r['rings'][1]['rot'] - r['rings'][0]['rot'] - 60.0) < 1e-6
    out.append('spiral: every ring is turned 60 degrees from the one before, ring 6 has gone once round (six rings a turn): ok')
    r = chain_beta(cc, 0, 0, 0.1, 6, draw=False)
    assert [q['flip'] for q in r['rings']] == [False, True, False, True, False, True]
    out.append('beta chain flips: ' + ' '.join('down' if q['flip'] else 'up' for q in r['rings']))
    return out


def _sheets(out='/tmp/b03/sugar'):
    import os, time
    os.makedirs(out, exist_ok=True)
    W, H = K.W, K.H

    def page(name, fn):
        surf = skia.Surface(W, H); c = surf.getCanvas(); K.calm_bg(c, 0.0)
        t0 = time.time(); fn(c); dt = time.time() - t0
        surf.makeImageSnapshot().save(os.path.join(out, name + '.png'), skia.kPNG)
        print('%-14s %.3f s' % (name, dt))

    def lab(c, s_, x, y, size=30):
        K.text(c, s_, x, y, size, K.INK2, 1.0, 'semi', 'center')

    def p_rings(c):
        for i, k in enumerate(('alpha', 'beta', 'galactose', 'fructose')):
            ring(c, 300 + i * 440, 330, 1.0, k); lab(c, k + '  ' + formula_text(formula(k)), 300 + i * 440, 560)
        ring(c, 300, 820, 1.0, 'alpha', numbers=True, lit={'OH1': ALPHA}); lab(c, 'numbers, OH1 lit', 300, 1050)
        ring(c, 740, 820, 1.0, 'beta', numbers=True, lit={'OH1': BETA, 'C1': BETA}, show_h=True); lab(c, 'beta, show_h', 740, 1050)
        ring(c, 1180, 820, 1.0, 'galactose', lit={'OH4': (YEL, 1.0)}); lab(c, 'galactose, OH4 lit', 1180, 1050)
        ring(c, 1620, 820, 1.0, 'fructose', numbers=True); lab(c, 'fructose numbers', 1620, 1050)
    YEL = (255, 214, 92)

    def p_swing(c):
        for i, u in enumerate((0, 0.25, 0.5, 0.75, 1.0)):
            ring(c, 220 + i * 370, 330, 0.82, 'alpha', swing=u, lit={'OH1': mixc(ALPHA, BETA, u)}); lab(c, 'swing %.2f' % u, 220 + i * 370, 540)
        for i, s_ in enumerate((1.3, 0.7, 0.5, 0.35)):
            ring(c, 300 + i * 420 + (0 if i else 40), 800, s_, 'alpha', numbers=(i == 0)); lab(c, 's = %.2f' % s_, 300 + i * 420, 1050)

    def p_close(c):
        for i, u in enumerate((0, 0.2, 0.4, 0.55, 0.7, 0.85, 0.95, 1.0)):
            cx, cy = 260 + (i % 4) * 470, 300 + (i // 4) * 500
            ring(c, cx, cy, 0.72, 'open', close=u, numbers=True); lab(c, 'close %.2f' % u, cx, cy + 215)

    def p_tokens(c):
        x = 130
        for s_ in (1.0, 0.6, 0.4, 0.25):
            token(c, x + 120 * s_, 200, s_); x += 240 * s_ + 60
        for s_ in (0.6, 0.25):
            token(c, x + 120 * s_, 200, s_, flip=True); x += 240 * s_ + 60
        token(c, x + 80, 200, 0.6, 'fructose'); x += 230
        token(c, x + 80, 200, 0.6, 'galactose'); x += 220
        token(c, x + 60, 200, 0.5, ngroup=True); lab(c, 'tokens: 240, 144, 96, 60 px; flipped; fructose; galactose; chitin N', 960, 360)
        for i, k in enumerate(('maltose', 'sucrose', 'lactose')):
            pair(c, 330 + i * 630, 540, 0.62, k); lab(c, k, 330 + i * 630, 680)
        for i, (lt, ch) in enumerate(((False, False), (True, False), (True, True))):
            water(c, 250 + i * 260, 850, 1.6, 0, 1, lt, ch)
        for i, s_ in enumerate((1.0, 0.6, 0.4)):
            water(c, 1050 + i * 130, 850, s_, 20 * i)
        lab(c, 'water: plain, letters, charges; s 1.0, 0.6, 0.4', 760, 1020)
        pair(c, 1560, 850, 0.5, 'maltose', split=1.0); lab(c, 'pair split', 1560, 1020)

    def p_alpha(c):
        r = chain_alpha(c, 960, 150, 0.36, 8, 0.0, lit_bond=3); lab(c, 'u 0, lit_bond 3', 960, 260)
        chain_alpha(c, 500, 420, 0.3, 10, 0.5); lab(c, 'u 0.5', 500, 600)
        chain_alpha(c, 1420, 420, 0.3, 12, 1.0); lab(c, 'u 1 (12 rings, two turns)', 1420, 620)
        r = chain_alpha(c, 960, 850, 0.3, 18, 1.0); lab(c, 'u 1, 18 rings', 960, 1050)
        for e in r['ends']: c.drawCircle(e[0], e[1], 9, SP(WHITE, 3))

    def p_branch(c):
        r = chain_alpha(c, 900, 420, 0.26, 9, branches='amylopectin'); lab(c, 'amylopectin (ends ringed, root squared)', 520, 600)
        for e in r['ends']: c.drawCircle(e[0], e[1], 12, SP(WHITE, 3))
        c.drawRect(skia.Rect(r['root'][0] - 9, r['root'][1] - 9, r['root'][0] + 9, r['root'][1] + 9), SP(WHITE, 3))
        r = chain_alpha(c, 1450, 1000, 0.17, 4, branches='glycogen'); lab(c, 'glycogen: %d rings, %d ends' % (len(r['rings']), len(r['ends'])), 1450, 1060)
        for e in r['ends']: c.drawCircle(e[0], e[1], 9, SP(WHITE, 2.5))
        r = chain_alpha(c, 420, 1010, 0.1, 4, branches='glycogen', trim=1.5); lab(c, 'trim 1.5, s 0.10', 420, 1060)

    def p_beta(c):
        chain_beta(c, 960, 150, 0.36, 6, lit_bond=2); lab(c, 'beta chain', 960, 270)
        for i, u in enumerate((0.0, 0.3, 0.5, 0.8)):
            chain_beta(c, 260 + i * 470, 400, 0.2, 4, u); lab(c, 'u %.1f' % u, 260 + i * 470, 470, 24)
        chain_beta(c, 960, 590, 0.3, 6, chitin=True); lab(c, 'chitin', 960, 690)
        chain_alpha(c, 520, 880, 0.22, 12, 1.0, col=ALPHA, bond=mixc(ALPHA, WHITE, 0.3)); chain_beta(c, 1400, 880, 0.2, 8, col=BETA, bond=mixc(BETA, WHITE, 0.3))
        lab(c, 'amber starch, teal cellulose', 960, 1050)

    def p_bundle(c):
        for i, (g, hb_, cb) in enumerate(((1.0, 0, 0), (0.0, 1.0, 0), (0.0, 1.0, 0.5), (0.0, 1.0, 1.0))):
            cx, cy = 500 + (i % 2) * 920, 290 + (i // 2) * 520
            bundle(c, cx, cy, 0.19 if i == 0 else 0.26, 4, 6, g, hb_, cb); lab(c, 'gap %.0f hb %.0f cable %.1f' % (g, hb_, cb), cx, cy + 250)

    def p_enzyme(c):
        r = chain_alpha(c, 480, 200, 0.5, 3)
        enzyme(c, r['bonds'][0][0], r['bonds'][0][1], 0.5, 'alpha', 0.0); enzyme(c, r['bonds'][1][0], r['bonds'][1][1] + 60, 0.5, 'alpha', 1.0)
        lab(c, 'alpha: seated (left), open and below (right)', 480, 420)
        r = chain_beta(c, 1440, 200, 0.5, 3)
        enzyme(c, r['bonds'][0][0], r['bonds'][0][1] + VDEPTH * 0.5, 0.5, 'alpha'); c.drawCircle(0, 0, 0, P(WHITE)); enzyme(c, r['bonds'][1][0], r['bonds'][1][1], 0.5, 'beta')
        lab(c, 'beta chain: the alpha notch stays empty (left); beta slot (right)', 1440, 420)
        for i, k in enumerate(('glucose', 'fructose', 'galactose')):
            cx = 330 + i * 600
            enzyme(c, cx, 650, 0.62, k); token(c, cx, 650, 0.62, k, shadow=False); lab(c, k, cx, 920)
        enzyme(c, 1700, 960, 0.3, 'alpha', lit=1.0); enzyme(c, 1500, 960, 0.2, 'alpha')

    def p_dehyd(k0):
        def f(c):
            us = (0, 0.2, 0.35, 0.5) if k0 == 0 else (0.62, 0.75, 0.9, 1.0)
            for i, u in enumerate(us):
                cx, cy = 480 + (i % 2) * 960, 330 + (i // 2) * 520
                r = dehydration(c, cx, cy, 0.62, u); lab(c, 'dehydration u %.2f   %s' % (u, formula_text(r['counts'])), cx, cy + 200)
        return f

    page('rings', p_rings); page('swing', p_swing); page('close', p_close); page('tokens', p_tokens)
    page('alpha', p_alpha); page('branch', p_branch); page('beta', p_beta); page('bundle', p_bundle)
    page('enzyme', p_enzyme); page('dehyd_a', p_dehyd(0)); page('dehyd_b', p_dehyd(1))
    page('hydrol', lambda c: [hydrolysis(c, 480 + (i % 2) * 960, 330 + (i // 2) * 520, 0.62, u) for i, u in enumerate((0, 0.4, 0.7, 1.0))])


if __name__ == '__main__':
    for line in _checks():
        print('CHECK', line)
    _sheets()
