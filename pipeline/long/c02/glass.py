"""glass.py: THE prop kit of yt-apchem-02-sig-figs. Every graduated cylinder, meniscus, buret, balance, calculator,
chain, box, phone and notebook in this video is drawn here (house flat style, skia), so they look the same all video.

Every function takes a position and a scale s (1.0 = the design size given below), draws its own soft contact shadow
(shadow=False turns it off) and takes a=0..1 for a fade. Sizes below are at s = 1.

GLASSWARE
  cylinder(c, x, base_y, s, kind='100', level=50.0, obj=None, u=1.0, level2=None, sway=0.0, a=1.0, shadow=True)
      whole graduated cylinder standing on base_y, centred on x. kind '100' (about 185 wide, 600 tall: a mark every
      1 mL, longer every 5, a number every 10) or '10' (about 100 wide, 540 tall: a mark every 0.1, longer every 0.5,
      a number every 1). Water with a concave meniscus whose BOTTOM is at level. obj: None, 'chain' or 'metal'.
      obj='chain': u=1 the chain lies sunk in a pile at the bottom; 0 <= u < 1 it is lowered in on its end (0 = its
      tip is just above the mouth, 0.85 = the top end is at the mouth, 1 = let go and sunk). With level2 the water
      rises from level to level2 in step with how much chain is under water.
      Returns G with G(mL) -> y pixel, G.level (the level drawn), G.top (mouth y), G.cx, G.xl, G.xr (inner walls),
      G.hold (x, y of the top end of the chain: put the fingers there) and G.tip.
  closeup(c, rect, kind, lo, hi, level, small_numbers=False, lit=None, lit_a=1.0, subdiv=None, eye=None, eye_u=1.0,
          eye_x=None, bracket=None, bracket_u=1.0, chain_u=None, level2=None, sway=0.0, tube=0.56, frame=True, a=1.0)
      a large close view of the tube between lo and hi mL filling rect = (x0, y0, x1, y1). kind '100', '10' or
      'buret' (numbers increase DOWNWARD, a mark every 0.1, a number every 1).
      small_numbers: also number the in between marks (every 1 mL on '100', every 0.5 on '10' and 'buret').
      lit: marks to light in amber, a list [51, 52] or a dict {51: alpha}. subdiv=(51, 52, 3): ten faint parts
      between two marks with the third line lit (k=None lights none; a 4th item is the alpha).
      eye='left' or 'right': an eye outside the window level with the bottom of the meniscus and a dashed sight
      line drawn on by eye_u. bracket=(51.2, 51.4): an amber bracket between two levels beside the tube.
      chain_u=0..1: the chain comes down into the water (0 = not yet in the window, 1 = all fed in) and the level
      rises smoothly from level to level2. Returns G as above (G(mL) -> y pixel so scenes can place labels; G.level
      is the level now; G.rect; G.eye is the eye centre).
  buret(c, x, base_y, s, level=23.45, stand=True, a=1.0)   a 50 mL buret (0 at the top, numbers increase downward,
      stopcock, tip) in a stand, about 240 wide and 820 tall. Returns G (G(mL) -> y).
  thermometer(c, x, y, s, frac=0.55, rot=0.0)   a glass thermometer about 30 x 420, (x, y) = the bulb end.
  medicine_cup(c, x, base_y, s, level=30.0)     a small dosing cup with marks at 10, 20, 30 and "30 mL" on the top one.
  rack(c, x, base_y, s, n=12)                   a wooden rack of n test tubes, about 760 x 250. Returns tube centres.

INSTRUMENTS
  balance(c, x, base_y, s, reading='25.12', lit_last=False, pan_obj=None, unit='g', cols=None, a=1.0)
      a digital lab balance about 400 wide and 215 tall; the display shows any reading in seven segment digits
      (cream; lit_last makes the last digit amber; cols = one colour per character overrides). pan_obj: None,
      'chain', 'metal', 'atoms' or a function f(c, x, y, s). Returns {'pan': (x, y), 'display': rect}.
  balance_display(c, rect, reading='25.12', lit_last=False, unit='g', cols=None, a=1.0)   only the display, full frame.
      Returns the list of (x0, x1) of every character.
  calculator(c, x, base_y, s, top_line, big_line, grey_from=None, strike=False, rect=None, lit=None, n=None,
             strike_u=1.0, grey_a=1.0, a=1.0)
      a whole calculator (about 300 x 480, standing on base_y) or, with rect=(x0, y0, x1, y1), ONLY its display
      filling rect. top_line is the typed line ("25.12 ÷ 1.3"), big_line the answer in seven segment digits (at most
      10 digits fit). grey_from = index of the first character of big_line to grey out (grey_a fades the greying in),
      strike draws a line through the greyed part (strike_u draws it on), lit=(i0, i1) puts a soft amber light
      behind characters i0..i1-1, n shows only the first n characters. Returns {'chars': [(x0, x1)...], 'y': baseline,
      'h': digit height, 'display': rect}.
  seg7(c, s, x, y, h, col, a=1.0, cols=None, alphas=None, align='left', ghost=0.0)   seven segment text, baseline y.

THE CHAIN (gold curb chain, real links)
  chain(c, pts=None, hang=None, length=300, sway=0.0, s=1.0, floor=None, pile_w=None, loop=None, a=1.0, link=13)
      pts: the chain laid along a polyline. hang=(x, y): held at its top end and hanging under gravity; sway = how far
      (px) the free end swings out (feed it sway_at(t, t0, amp)). floor: a y the chain cannot pass: what does not fit
      above it lies in a growing pile there (pile_w wide), so lowering the hang point lowers the chain into a pile.
      loop=w: the whole necklace hanging as a loop from two points w apart (a catenary). Returns the free end (x, y).
  chain_pile(c, x, y, s, length=520, w=None, seed=3, a=1.0, shadow=True, link=13)   the loose pile, lying at (x, y).
  sway_at(t, t0, amp, f=1.15, decay=1.5)   a small damped swing to pass as sway.

SMALL PROPS
  box(c, x, base_y, s, open=1.0, chain_in=False, a=1.0)     a small kraft jewellery box, about 240 x 110 closed;
      open 0 = closed .. 1 = lid up. Returns {'inside': (x, y)}.
  phone(c, x, y, s, screen='order', rot=0.0, banner_u=1.0, a=1.0)   a phone about 300 x 620 centred on (x, y); 'order'
      shows the order page (PURE GOLD, Return by 11:59 PM), 'return' adds the green "Return started" banner.
  notebook(c, rect, pitch=96, a=1.0)   a lined notebook page filling rect. Returns {'x': left text x, 'lines':
      [baseline y...], 'right': x}. Handwrite on it with INK (certain digits) and INK_AMBER (the estimated digit).
  tile(c, x, y, s, num='1', sym='H', mass='1.008', a=1.0)   a periodic table tile about 230 x 260 centred on (x, y).
  metal_slug(c, x, base_y, s)   the small metal cylinder of practice 3.
"""
import math
import numpy as np
import skia
import kit as K
from kit import C, P, SP, sm, text, width, blur, CREAM, NAVY

AMBER = (255, 190, 80)
COBALT = (90, 130, 230)
INK = (30, 40, 86)            # handwriting on the notebook page: certain digits
INK_AMBER = (206, 118, 10)    # handwriting on the notebook page: the estimated digit
GREY = (120, 128, 152)

WATER, WATER_LT, WATER_DK = (98, 160, 224), (146, 196, 240), (70, 128, 200)
EMPTY, EMPTY_LT = (104, 120, 158), (150, 166, 200)
WALL = (206, 228, 248)
MARK = (20, 30, 66)
FOOT, FOOT_DK, FOOT_LT = (58, 108, 204), (36, 76, 158), (104, 150, 232)
GOLD, GOLD_DK, GOLD_LT = (236, 180, 58), (164, 110, 26), (255, 228, 138)
STEEL, STEEL_DK, STEEL_LT = (196, 204, 218), (134, 144, 166), (232, 238, 246)
WHITE = (255, 255, 255)


def lerp(a, b, u):
    return a + (b - a) * u


def clamp(u, a=0.0, b=1.0):
    return max(a, min(b, u))


def rr(x0, y0, x1, y1, r):
    return skia.RRect.MakeRectXY(skia.Rect(x0, y0, x1, y1), r, r)


def rrb(x0, y0, x1, y1, r):
    """a rect with only its two bottom corners rounded"""
    q = skia.RRect(); q.setRectRadii(skia.Rect(x0, y0, x1, y1), [skia.Point(0, 0), skia.Point(0, 0), skia.Point(r, r), skia.Point(r, r)]); return q


def poly(pts):
    p = skia.Path(); p.addPoly([skia.Point(float(x), float(y)) for x, y in pts], True); return p


def _layer(c, a):
    """fade a whole prop as one picture"""
    if a < 0.995:
        c.saveLayerAlpha(None, int(255 * clamp(a))); return True
    c.save(); return True


_SH = None


def _shadow(c, cx, cy, rx, ry, a=0.5):
    """soft contact shadow (one cached blurred ellipse, drawn stretched)"""
    global _SH
    if a <= 0.01 or rx <= 0.5:
        return
    if _SH is None:
        sf = skia.Surface(256, 128); cc = sf.getCanvas(); cc.clear(0)
        cc.drawOval(skia.Rect(44, 38, 212, 90), P((4, 6, 18), 255, MaskFilter=blur(13)))
        _SH = sf.makeImageSnapshot()
    c.drawImageRect(_SH, skia.Rect(cx - rx * 1.52, cy - ry * 2.46, cx + rx * 1.52, cy + ry * 2.46),
                    skia.SamplingOptions(skia.FilterMode.kLinear), skia.Paint(Color=C(WHITE, 255 * clamp(a))))


class G:
    """what a glassware call returns: G(mL) -> y pixel, plus a few anchor points"""

    def __init__(self, f, **k):
        self.f = f; self.__dict__.update(k)

    def __call__(self, v):
        return self.f(v)


# ------------------------------------------------------------------ seven segment digits
_SEG = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc',
        '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': '', 'E': 'afged', 'r': 'eg', 'o': 'gcde'}


def _seg_adv(ch, h):
    return 0.26 * h if ch == '.' else 0.74 * h


def seg7_w(s, h):
    return sum(_seg_adv(ch, h) for ch in s) - 0.20 * h * (1 if s and s[-1] != '.' else 0)


def _bar(p, x0, y0, x1, y1, th, gap):
    """one segment: a bar with pointed ends from node to node"""
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; nx, ny = -uy, ux
    a0, a1 = gap, L - gap; k = th / 2
    pts = [(a0, 0), (a0 + k, -k), (a1 - k, -k), (a1, 0), (a1 - k, k), (a0 + k, k)]
    p.addPoly([skia.Point(x0 + ux * u + nx * v, y0 + uy * u + ny * v) for u, v in pts], True)


def seg7(c, s, x, y, h, col=CREAM, a=1.0, cols=None, alphas=None, align='left', ghost=0.0, slant=0.07):
    """seven segment text with its baseline at y and digit height h. cols / alphas: one per character.
    ghost: alpha of the unlit segments (a real LCD shows them faintly). Returns [(x0, x1)] per character."""
    wtot = seg7_w(s, h)
    if align == 'right': x -= wtot
    elif align == 'center': x -= wtot / 2
    w = 0.54 * h; th = 0.125 * h; gap = 0.018 * h
    xl, xr, yt, ym, yb = th / 2, w - th / 2, -h + th / 2, -h / 2, -th / 2
    nodes = {'a': (xl, yt, xr, yt), 'b': (xr, yt, xr, ym), 'c': (xr, ym, xr, yb), 'd': (xl, yb, xr, yb),
             'e': (xl, ym, xl, yb), 'f': (xl, yt, xl, ym), 'g': (xl, ym, xr, ym)}
    out = []; cx = x
    c.save(); c.translate(0, y); c.skew(-slant, 0); c.translate(0, -y)
    for i, ch in enumerate(s):
        col_i = cols[i] if cols else col
        a_i = a * (alphas[i] if alphas else 1.0)
        adv = _seg_adv(ch, h)
        if ch == '.':
            r = th * 0.62
            if a_i > 0.01: c.drawRRect(rr(cx - 0.02 * h, y - 2 * r, cx - 0.02 * h + 2 * r, y, r * 0.3), P(col_i, 255 * a_i))
            out.append((cx - 0.04 * h, cx + 0.16 * h))
        else:
            if ghost > 0.003 and a > 0.01 and a_i <= 0.01:      # faint 8s only on blank places: a ghost round a lit digit made a 7 read as a 1
                p = skia.Path()
                for k in 'abcdefg':                      # all seven, faint (an even 8 on every place; the lit ones are drawn over it)
                    if True:
                        n = nodes[k]; _bar(p, cx + n[0], y + n[1], cx + n[2], y + n[3], th, gap)
                c.drawPath(p, P(col_i, 255 * ghost * a))
            if a_i > 0.01:
                p = skia.Path()
                for k in _SEG.get(ch, ''):
                    n = nodes[k]; _bar(p, cx + n[0], y + n[1], cx + n[2], y + n[3], th, gap)
                c.drawPath(p, P(col_i, 255 * a_i))
            out.append((cx, cx + w))
        cx += adv
    c.restore()
    return out


# ------------------------------------------------------------------ the chain
def sway_at(t, t0, amp, f=1.15, decay=1.5):
    """a small damped swing (px) starting at t0"""
    if t <= t0: return 0.0
    u = t - t0
    return amp * math.exp(-decay * u) * math.sin(2 * math.pi * f * u)


def _resample(pts, step):
    pts = np.asarray(pts, float)
    if len(pts) < 2: return pts, np.zeros((len(pts), 2))
    d = np.hypot(*np.diff(pts, axis=0).T); cs = np.concatenate([[0], np.cumsum(d)])
    if cs[-1] < step: return pts[:1], np.array([[0.0, 1.0]])
    q = np.arange(0, cs[-1] + 1e-6, step)
    x = np.interp(q, cs, pts[:, 0]); y = np.interp(q, cs, pts[:, 1])
    out = np.stack([x, y], 1)
    tan = np.gradient(out, axis=0) if len(out) > 1 else np.array([[0.0, 1.0]])
    n = np.hypot(tan[:, 0], tan[:, 1]); n[n == 0] = 1
    return out, tan / n[:, None]


def _links(c, pts, L, a=1.0):
    """draw curb chain links along pts: every link is an oval ring turned a little off the chain's line, overlapping
    the one before, with a darker underside and a light glint (flat gold, two tones plus the glint)"""
    q, tan = _resample(pts, L * 0.62)
    if len(q) == 0: return
    if L < 4.2:      # too small for links to read: a beaded gold cord
        p = skia.Path(); p.moveTo(*q[0])
        for x, y in q[1:]: p.lineTo(float(x), float(y))
        c.drawPath(p, SP(GOLD_DK, L * 0.62, 255 * a)); c.drawPath(p, SP(GOLD, L * 0.36, 255 * a))
        return
    sw = L * 0.21
    pd, pg, pl = SP(GOLD_DK, sw, 255 * a), SP(GOLD, sw, 255 * a), SP(GOLD_LT, sw * 0.46, 255 * a)
    o = skia.Rect(-L * 0.5, -L * 0.33, L * 0.5, L * 0.33)
    for i in range(len(q)):
        ang = math.degrees(math.atan2(tan[i][1], tan[i][0])) + (24 if i % 2 == 0 else -24)
        c.save(); c.translate(float(q[i][0]), float(q[i][1]))
        c.save(); c.translate(L * 0.07, L * 0.09); c.rotate(ang); c.drawOval(o, pd); c.restore()
        c.rotate(ang); c.drawOval(o, pg)
        c.drawArc(o, 200, 62, False, pl)
        c.restore()


def _catenary(p0, p1, length, n=60):
    (x0, y0), (x1, y1) = p0, p1; dx, dy = x1 - x0, y1 - y0
    d = math.hypot(dx, dy)
    if length <= d * 1.002: return [p0, p1]
    if abs(dx) < 1e-3: dx = 1e-3
    target = math.sqrt(max(1e-9, length * length - dy * dy)) / abs(dx)
    lo, hi = 1e-6, 60.0          # solve sinh(z) / z = target
    for _ in range(60):
        z = (lo + hi) / 2
        if math.sinh(z) / z < target: lo = z
        else: hi = z
    z = (lo + hi) / 2; aa = abs(dx) / (2 * z)
    xm = (x0 + x1) / 2 - aa * math.atanh(clamp(dy / length, -0.999, 0.999)) * (1 if dx > 0 else -1)
    k0 = aa * math.cosh((x0 - xm) / aa)
    return [(x, y0 + k0 - aa * math.cosh((x - xm) / aa)) for x in np.linspace(x0, x1, n)]


def _hang_pts(x, y, length, sway, n=40):
    """a chain held at its top end: straight down, the free end swung out by sway px (the lower links lag)"""
    pts = [(x, y)]; ds = length / n; px, py = x, y
    for i in range(1, n + 1):
        u0, u1 = (i - 1) / n, i / n
        ddx = sway * (u1 ** 1.5 - u0 ** 1.5)
        ddx = clamp(ddx, -ds * 0.9, ds * 0.9)
        px += ddx; py += math.sqrt(ds * ds - ddx * ddx); pts.append((px, py))
    return pts


def _pile_pts(x, y, w, length, seed=3, h=None):
    """a loose pile lying at (x, y) (y = the surface it lies on): loops that wander inside a flat oval"""
    rs = np.random.default_rng(seed); rx = w / 2; ry = (h if h is not None else w * 0.42) / 2
    p1, p2, p3 = rs.uniform(0, 6.28, 3)
    th = np.linspace(0, 40, 2400)
    xs = rx * (0.52 * np.cos(th + p1) + 0.30 * np.cos(2.71 * th + p2) + 0.14 * np.sin(4.9 * th + p3))
    ys = ry * (0.52 * np.sin(th + p1) + 0.30 * np.sin(3.37 * th + p2) + 0.14 * np.cos(5.3 * th + p1))
    pts = np.stack([x + xs, y - ry * 0.98 + ys], 1)
    d = np.hypot(*np.diff(pts, axis=0).T); cs = np.concatenate([[0], np.cumsum(d)])
    k = int(np.searchsorted(cs, length)) + 1
    return pts[:max(2, k)]


def chain_pile(c, x, y, s=1.0, length=520, w=None, seed=3, a=1.0, shadow=True, link=13, h=None):
    """the chain lying in a loose pile; (x, y) = the middle of its footprint on the surface"""
    L = link * s; w = w if w is not None else 150 * s
    hh = h if h is not None else w * 0.42
    if shadow: _shadow(c, x, y - hh * 0.36, w * 0.56, hh * 0.44, 0.5 * a)
    pts = _pile_pts(x, y, w - L, length * s, seed, hh - L * 0.6 if h is None else hh)
    _links(c, pts[::-1], L, a)
    return pts[0]


def chain(c, pts=None, hang=None, length=300, sway=0.0, s=1.0, floor=None, pile_w=None, loop=None, a=1.0, link=13,
          pile_seed=3, pile_tall=0.55):
    """see the module docstring. Returns the free end (x, y)."""
    L = link * s
    if pts is not None:
        _links(c, pts, L, a); return tuple(pts[-1])
    x, y = hang; length = length * s
    if loop:
        w = loop
        if w > length * 0.9: w = length * 0.9
        p = _catenary((x - w / 2, y), (x + w / 2, y), length, 90)
        if abs(sway) > 0.01:
            ym = max(q[1] for q in p)
            p = [(q[0] + sway * ((q[1] - y) / max(1, ym - y)) ** 1.5, q[1]) for q in p]
        _links(c, p, L, a)
        return max(p, key=lambda q: q[1])
    strand = length; piled = 0.0
    if floor is not None:
        room = floor - L * 0.3 - y
        if room <= 0: strand, piled = 0.0, length
        elif length > room: strand, piled = room, length - room
    tip = (x, y + strand)
    if piled > L:
        pw = pile_w if pile_w is not None else 120 * s
        ph = min(pw * pile_tall, L * 2.0 + piled / max(pw, 1) * L * 1.5)     # pile_tall: how high a pile may heap in a narrow tube
        pp = _pile_pts(x, floor, pw - L, piled, pile_seed, ph)
        _links(c, pp[::-1], L, a)
    if strand > L * 0.5:
        hp = _hang_pts(x, y, strand, sway if floor is None or piled <= 0 else sway * 0.3)
        _links(c, hp, L, a); tip = hp[-1]
    return tip


def metal_slug(c, x, base_y, s=1.0, a=1.0, shadow=True, w=44, h=62):
    """a small metal cylinder (practice 3)"""
    w, h = w * s, h * s; ry = w * 0.2
    if shadow: _shadow(c, x, base_y - ry * 0.3, w * 0.62, ry * 0.9, 0.5 * a)
    p = skia.Path(); p.moveTo(x - w / 2, base_y - h); p.lineTo(x - w / 2, base_y - ry)
    p.arcTo(skia.Rect(x - w / 2, base_y - 2 * ry, x + w / 2, base_y), 180, -180, False); p.lineTo(x + w / 2, base_y - h); p.close()
    c.drawPath(p, P(STEEL_DK, 255 * a))
    c.save(); c.clipPath(p, doAntiAlias=True)
    c.drawRect(skia.Rect(x - w * 0.34, base_y - h, x - w * 0.08, base_y), P(STEEL, 255 * a))
    c.restore()
    c.drawOval(skia.Rect(x - w / 2, base_y - h - ry, x + w / 2, base_y - h + ry), P(STEEL_LT, 255 * a))


# ------------------------------------------------------------------ graduated glassware
_KIND = {'100': dict(minor=1.0, dec=0, small=1), '10': dict(minor=0.1, dec=0, small=5), 'buret': dict(minor=0.1, dec=0, small=5)}


def _meniscus_path(xl, xr, ly, rise, bottom, n=28):
    """the water body: a concave top whose lowest point (the middle) is exactly at ly; it climbs the walls by rise"""
    p = skia.Path(); cx = (xl + xr) / 2; hw = (xr - xl) / 2
    p.moveTo(xl, bottom)
    for i in range(n + 1):
        x = xl + (xr - xl) * i / n
        p.lineTo(x, ly - rise * abs((x - cx) / hw) ** 2.6)
    p.lineTo(xr, bottom); p.close()
    return p


def _surface(xl, xr, ly, rise, n=28):
    p = skia.Path(); cx = (xl + xr) / 2; hw = (xr - xl) / 2
    for i in range(n + 1):
        x = xl + (xr - xl) * i / n; y = ly - rise * abs((x - cx) / hw) ** 2.6
        p.moveTo(x, y) if i == 0 else p.lineTo(x, y)
    return p


def _marks(c, kind, Y, xl, wi, v0, v1, fs, lw, a=1.0, small_numbers=False, lit=None, lit_a=1.0, numbers=True, avoid=None):
    """the printed scale between v0 and v1 mL: marks grow from the left, numbers sit to the right of the long marks"""
    k = _KIND[kind]; m = k['minor']
    i0, i1 = int(math.floor(min(v0, v1) / m - 1e-6)), int(math.ceil(max(v0, v1) / m + 1e-6))
    lit = lit or {}
    if not isinstance(lit, dict): lit = {v: 1.0 for v in lit}
    litk = {int(round(v / m)): al * lit_a for v, al in lit.items()}
    pm = P(MARK, 255 * a)
    for i in range(max(i0, 0), i1 + 1):
        v = i * m; y = Y(v)
        major, mid = i % 10 == 0, i % 5 == 0
        ln = 0.52 if major else (0.40 if mid else 0.28)
        t = lw * (1.25 if major else 1.0)
        x0 = xl + wi * 0.06; x1 = xl + wi * (0.06 + ln)
        la = litk.get(i, 0.0)
        c.drawRRect(rr(x0, y - t / 2, x1, y + t / 2, t / 2), pm)
        if la > 0.01:
            c.drawRRect(rr(x0 - 2, y - t * 1.3, x1 + 2, y + t * 1.3, t), P(AMBER, 120 * la * a, MaskFilter=blur(max(2, t * 1.6))))
            c.drawRRect(rr(x0, y - t * 0.95 + t * 0.5, x1 + t * 0.3, y + t * 0.95 + t * 0.5, t * 0.9), P(MARK, 255 * la * a))
            c.drawRRect(rr(x0, y - t * 0.95, x1, y + t * 0.95, t * 0.9), P(AMBER, 255 * la * a))
        show = major or (small_numbers and i % k['small'] == 0)
        if numbers and show and fs >= 5:
            f = fs if major else fs * 0.86
            lab = ('%d' % round(v)) if abs(v - round(v)) < 1e-6 else ('%.1f' % v)
            col = MARK if la <= 0.01 else tuple(lerp(MARK[j], (255, 204, 96)[j], la) for j in range(3))
            nx = xl + wi * (0.06 + ln) + wi * 0.045
            yb = y + f * 0.36
            if la > 0.01: text(c, lab, nx + f * 0.035, yb + f * 0.05, f, MARK, a * la, 'bold')
            text(c, lab, nx, yb, f, col, a * (1.0 if major else 0.82), 'bold')


def _hexfoot(c, x, base_y, rx, ry, h, a=1.0):
    yc = base_y - h - ry * 0.87
    ang = [0, 60, 120, 180, 240, 300]
    top = [(x + rx * math.cos(math.radians(g)), yc + ry * math.sin(math.radians(g))) for g in ang]
    shade = [FOOT_DK, FOOT, tuple(lerp(FOOT[i], FOOT_DK[i], 0.45) for i in range(3))]
    for j in range(3):                      # the three faces towards the viewer
        p0, p1 = top[j], top[j + 1]
        c.drawPath(poly([p0, p1, (p1[0], p1[1] + h), (p0[0], p0[1] + h)]), P(shade[2 - j], 255 * a))
    c.drawPath(poly(top), P(FOOT_LT, 255 * a))
    return yc


def _tube(c, xl, xr, top, bottom, wall, level_y, rise, a=1.0, bottom_r=0.0, water_col=None):
    """the glass tube from top to bottom with water up to level_y (meniscus bottom). xl, xr = INNER walls."""
    wi = xr - xl
    wc, wl, wd = (water_col or (WATER, WATER_LT, WATER_DK))
    body = skia.Path(); body.addRRect(rrb(xl, top, xr, bottom, bottom_r))
    c.save(); c.clipPath(body, doAntiAlias=True)
    c.drawRect(skia.Rect(xl, top, xr, bottom), P(EMPTY, 232 * a))
    c.drawRect(skia.Rect(xl + wi * 0.74, top, xl + wi * 0.90, bottom), P(EMPTY_LT, 150 * a))
    if level_y is not None and level_y < bottom:
        wp = _meniscus_path(xl, xr, level_y, rise, bottom + 2)
        c.drawPath(wp, P(wc, 255 * a))
        c.save(); c.clipPath(wp, doAntiAlias=True)
        c.drawRect(skia.Rect(xl + wi * 0.74, top, xl + wi * 0.90, bottom), P(wl, 200 * a))
        c.drawRect(skia.Rect(xl + wi * 0.955, top, xr, bottom), P(wd, 200 * a))
        c.restore()
    c.restore()


def _tube_front(c, xl, xr, top, bottom, wall, level_y, rise, a=1.0, glint=True):
    wi = xr - xl
    c.drawRect(skia.Rect(xl - wall, top, xl, bottom), P(WALL, 235 * a))
    c.drawRect(skia.Rect(xr, top, xr + wall, bottom), P(WALL, 200 * a))
    c.drawRect(skia.Rect(xl - wall, top, xl - wall * 0.55, bottom), P(WHITE, 150 * a))
    if glint:
        c.drawRRect(rr(xl + wi * 0.025, top + wi * 0.25, xl + wi * 0.05, bottom - wi * 0.3, wi * 0.012), P(WHITE, 105 * a))
    if level_y is not None and level_y < bottom:
        c.drawPath(_surface(xl, xr, level_y, rise), SP(WHITE, max(1.4, wi * 0.016), 190 * a))


def cylinder(c, x, base_y, s=1.0, kind='100', level=50.0, obj=None, u=1.0, level2=None, sway=0.0, a=1.0, shadow=True,
             numbers=True, chain_len=None):
    """a whole graduated cylinder standing on base_y (see the module docstring)"""
    big = kind == '100'
    wi, wall = (78 * s, 7 * s) if big else (34 * s, 5 * s)
    rx, ry, fh = (92 * s, 24 * s, 20 * s) if big else (50 * s, 14 * s, 13 * s)
    ppm = 4.3 * s if big else 40.0 * s
    vmax = 100 if big else 10
    xl, xr = x - wi / 2, x + wi / 2
    yc = base_y - fh - ry * 0.87
    inner_bot = yc - (34 if big else 24) * s
    y0 = inner_bot - (24 if big else 20) * s
    top = y0 - vmax * ppm - (62 if big else 54) * s
    Y = lambda v: y0 - v * ppm
    rise = wi * 0.13
    _layer(c, a)
    if shadow: _shadow(c, x, base_y - ry * 0.55, rx * 1.12, ry * 1.0, 0.55)
    _hexfoot(c, x, base_y, rx, ry, fh)
    # the chain's state (before the water, so the level can follow it)
    hold = tip = None; lvl = level
    Lc = (chain_len if chain_len is not None else (90 if big else 1150)) * s   # sized so the pile reads about 1.5 to 3 mL in EITHER cylinder (the chain displaces 1.3 to 1.42 mL)
    link = 6.0
    if obj == 'chain':
        floor = inner_bot - 1.5 * s
        if u >= 1: hy = floor
        elif u <= 0.85: hy = lerp(top - Lc - 26 * s, top - 34 * s, sm(u / 0.85) * 0.5 + (u / 0.85) * 0.5)
        else: hy = lerp(top - 34 * s, floor, ((u - 0.85) / 0.15) ** 2)
        hold = (x + wi * 0.06, hy)
        if level2 is not None:
            under = clamp((hy + Lc - Y(level)) / Lc) if u < 1 else 1.0
            lvl = level + (level2 - level) * under
    ly = Y(lvl)
    _tube(c, xl, xr, top, inner_bot, wall, ly, rise, bottom_r=wi * 0.16)
    if obj == 'chain':
        c.save(); c.clipRect(skia.Rect(xl + 1, top - 2000, xr - 1, inner_bot))
        tip = chain(c, hang=hold, length=Lc / s, sway=sway, s=s, floor=floor, pile_w=wi * 0.92, link=link, pile_tall=(0.55 if big else 2.4))
        c.restore()
        c.save(); c.clipPath(_meniscus_path(xl, xr, ly, rise, inner_bot), doAntiAlias=True)
        c.drawRect(skia.Rect(xl, ly - rise, xr, inner_bot), P(WATER, 84))
        c.restore()
    elif obj == 'metal':
        metal_slug(c, x, inner_bot - 2 * s, s * (1.0 if big else 0.45), shadow=False)
        c.drawRect(skia.Rect(xl, max(ly, inner_bot - 80 * s), xr, inner_bot), P(WATER, 84))
    _marks(c, kind, Y, xl, wi, 10 if big else 1, vmax, (14.5 if big else 10.5) * s, max(1.0, (1.5 if big else 1.25) * s), numbers=numbers)
    _tube_front(c, xl, xr, top, inner_bot + 3 * s, wall, ly, rise)
    # glass bottom and the collar that grips it
    cw = wi / 2 + wall + (9 if big else 6) * s
    c.drawRRect(rr(xl - wall, inner_bot, xr + wall, inner_bot + 9 * s, 3 * s), P(WALL, 230))
    c.drawRRect(rr(x - cw, inner_bot + 5 * s, x + cw, yc + ry * 0.42, 7 * s), P(FOOT))
    c.drawRRect(rr(x - cw * 0.8, inner_bot + 9 * s, x - cw * 0.58, yc + ry * 0.2, 3 * s), P(FOOT_LT))
    # mouth: a rim and the pouring lip
    lip = skia.Path(); lip.moveTo(xl - wall, top + 16 * s); lip.lineTo(xl - wall - (15 if big else 9) * s, top - 5 * s)
    lip.lineTo(xl + wi * 0.2, top - 1 * s); lip.lineTo(xl + wi * 0.2, top + 6 * s); lip.close()
    c.drawPath(lip, P(WALL, 235))
    c.drawRRect(rr(xl - wall - 1.5 * s, top - 3.5 * s, xr + wall + 1.5 * s, top + 4.5 * s, 4 * s), P(WHITE, 235))
    c.restore()
    return G(Y, level=lvl, top=top, cx=x, xl=xl, xr=xr, hold=hold, tip=tip, bottom=inner_bot)


NUM_COL = (206, 216, 240)                     # the close views' scale numbers (outside the glass, on the dark)
RULER = (150, 186, 246)                       # the magnified ruler of an estimate (outside the glass)


def _eye(c, x, y, r, look=1, a=1.0):
    """an eye looking sideways (look = +1 right, -1 left): lids, iris, pupil, a catch light, lashes above"""
    c.save(); c.translate(x, y); c.scale(look, 1)
    p = skia.Path(); p.moveTo(-r, 0.05 * r); p.cubicTo(-0.45 * r, -0.62 * r, 0.5 * r, -0.62 * r, r, 0.02 * r)
    p.cubicTo(0.5 * r, 0.5 * r, -0.45 * r, 0.5 * r, -r, 0.05 * r); p.close()
    c.drawPath(p, P((246, 242, 234), 255 * a))
    c.save(); c.clipPath(p, doAntiAlias=True)
    c.drawCircle(0.34 * r, -0.04 * r, 0.44 * r, P((118, 74, 42), 255 * a))          # brown, like Nia's eyes
    c.drawCircle(0.34 * r, -0.04 * r, 0.44 * r, SP((72, 42, 24), 0.09 * r, 255 * a))
    c.drawCircle(0.38 * r, -0.04 * r, 0.21 * r, P((14, 18, 40), 255 * a))
    c.drawCircle(0.25 * r, -0.19 * r, 0.09 * r, P(WHITE, 255 * a))
    c.drawRect(skia.Rect(-r, -r, r, -0.36 * r), P((196, 190, 200), 120 * a))       # the lid's shade on the white
    c.restore()
    lid = skia.Path(); lid.moveTo(-1.06 * r, 0.09 * r); lid.cubicTo(-0.45 * r, -0.72 * r, 0.52 * r, -0.74 * r, 1.1 * r, -0.04 * r)
    lid.cubicTo(0.5 * r, -0.56 * r, -0.45 * r, -0.55 * r, -1.06 * r, 0.09 * r); lid.close()
    c.drawPath(lid, P((34, 28, 48), 255 * a))
    c.restore()


def closeup(c, rect, kind='100', lo=50.0, hi=53.0, level=51.3, small_numbers=False, lit=None, lit_a=1.0, subdiv=None,
            eye=None, eye_u=1.0, eye_x=None, bracket=None, bracket_u=1.0, chain_u=None, level2=None, sway=0.0,
            tube=0.56, frame=True, a=1.0, numbers=True, fs=None, label_vals=None):
    """a large close view of the tube between lo and hi mL filling rect (see the module docstring)"""
    x0, y0, x1, y1 = rect; Wd, Hd = x1 - x0, y1 - y0
    inv = kind == 'buret'
    pad = Hd * 0.085
    if inv: Y = lambda v: y0 + pad + (v - lo) / (hi - lo) * (Hd - 2 * pad)
    else: Y = lambda v: y1 - pad - (v - lo) / (hi - lo) * (Hd - 2 * pad)
    wi = Wd * tube; wall = wi * 0.05
    cx = (x0 + x1) / 2; xl, xr = cx - wi / 2, cx + wi / 2
    rise = min(wi * 0.12, abs(Y(lo) - Y(hi)) * 0.16)
    # the chain: where its tip is, and how far the level has risen
    lvl = level; tip_y = None
    if chain_u is not None:
        ys = Y(level); ya, yb = y0 - 30, y1 + Hd * 0.9
        tip_y = lerp(ya, yb, clamp(chain_u))
        ut = clamp((ys - ya) / (yb - ya))
        f = clamp((chain_u - ut) / max(1e-6, 1 - ut))
        f = 0.45 * f + 0.55 * sm(f)
        if level2 is not None: lvl = level + (level2 - level) * f
    ly = Y(lvl)
    _layer(c, a)
    win = rr(x0, y0, x1, y1, 26)
    if frame:
        c.drawRRect(rr(x0 + 6, y0 + 12, x1 + 6, y1 + 14, 26), P((4, 6, 18), 110, MaskFilter=blur(14)))
    c.save(); c.clipRRect(win, doAntiAlias=True)
    c.drawRect(skia.Rect(x0, y0, x1, y1), P((13, 19, 48)))
    _tube(c, xl, xr, y0 - 4, y1 + 4, wall, ly, rise)
    if chain_u is not None and tip_y > y0 - 20:
        Lk = wi * (0.085 if kind == '100' else 0.14); xc = xl + wi * (0.895 if kind == '100' else 0.86)
        n = 44; top_y = y0 - Lk * 2; span = tip_y - top_y
        pts = _hang_pts(xc - sway * 0.2, top_y, span, sway, n) if span > Lk else [(xc, top_y), (xc, tip_y)]
        _links(c, pts[::-1], Lk)          # links are counted from the tip, so they travel down with it
        wp = _meniscus_path(xl, xr, ly, rise, y1 + 4)
        c.save(); c.clipPath(wp, doAntiAlias=True)
        c.drawRect(skia.Rect(xl, ly - rise, xr, y1 + 4), P(WATER, 92))
        c.restore()
        if tip_y > ly:       # the water climbs the chain a little where it goes in
            c.drawOval(skia.Rect(xc - Lk * 1.25, ly - rise * 0.3 - Lk * 0.34, xc + Lk * 1.25, ly - rise * 0.3 + Lk * 0.34), P(WATER_LT, 215))
    span_v = hi - lo; ext = span_v * 0.12
    if fs is None: fs = clamp(wi * 0.15, 40, 96)
    lw = clamp(wi * 0.016, 3.0, 9.0)
    _marks(c, kind, Y, xl, wi, lo - ext, hi + ext, fs, lw, lit=lit, lit_a=lit_a, numbers=False)
    _tube_front(c, xl, xr, y0 - 4, y1 + 4, wall, ly, rise, glint=False)
    c.drawRect(skia.Rect(xl + wi * 0.02, y0, xl + wi * 0.045, y1), P(WHITE, 85))
    # the scale's numbers stand OUTSIDE the glass, right of the tube, each level with its mark and joined to it by a short
    # tick: so the water line never runs through a number and a number never moves when the water does
    if numbers:
        kk = _KIND[kind]; m = kk['minor']
        litd = lit or {}
        if not isinstance(litd, dict): litd = {v: 1.0 for v in litd}
        litk = {int(round(v / m)): al * lit_a for v, al in litd.items()}
        vals = set()
        for i in range(max(0, int(math.floor((lo - ext) / m - 1e-6))), int(math.ceil((hi + ext) / m + 1e-6)) + 1):
            if i % 10 == 0 or (small_numbers and i % kk['small'] == 0): vals.add(i)
        for v in (label_vals or []): vals.add(int(round(v / m)))
        f0 = max(49.0, fs * 0.82); nx = xr + wall + max(10.0, Wd * 0.012) + 18      # at least 44 px even for the in between numbers
        for i in sorted(vals):
            v = i * m; y = Y(v)
            if y < y0 + f0 * 0.4 or y > y1 - f0 * 0.4: continue
            major = i % 10 == 0; f = f0 if major else f0 * 0.9
            lab = ('%d' % round(v)) if kind == '100' else ('%.1f' % v)       # one format per scale: 4.0 and 3.5, not 4 and 3.5
            room = x1 - 10 - nx
            if width(lab, f, 'bold') > room: f = max(30.0, f * room / width(lab, f, 'bold'))   # never clipped by the window's edge
            la = litk.get(i, 0.0)
            col = tuple(lerp(NUM_COL[j], (255, 204, 96)[j], la) for j in range(3))
            c.drawRect(skia.Rect(xr + wall + 2, y - 1.8, nx - 5, y + 1.8), P(col, 200))
            text(c, lab, nx, y + f * 0.36, f, col, 1.0 if major else 0.9, 'bold')
    # an estimate between two marks: a magnified ruler OUTSIDE the glass, left of the tube (dotted, not a printed mark),
    # ten parts between the two marks, the k-th one lit in amber with a pointer into the tube
    if subdiv:
        va, vb, k = subdiv[:3]; sa = subdiv[3] if len(subdiv) > 3 else 1.0
        rx = xl - wall - max(12.0, Wd * 0.02); tl = max(40.0, Wd * 0.075)      # large enough to see the ten parts on a phone
        ya, yb = Y(va), Y(vb)
        c.drawLine(rx, ya, rx, yb, SP(RULER, 5, 235 * sa))
        for i in range(0, 11):
            y = Y(va + (vb - va) * i / 10); L = tl * (1.0 if i in (0, 10) else (0.75 if i == 5 else 0.5))
            c.drawLine(rx - L, y, rx, y, SP(RULER, 5 if i in (0, 10) else 3.5, 235 * sa))
        if k is not None:
            y = Y(va + (vb - va) * k / 10)
            c.drawLine(rx - tl * 1.15, y, xl + wi * 0.1, y, SP(AMBER, 7, 255 * sa))
            c.drawCircle(xl + wi * 0.1, y, 9, P(AMBER, 255 * sa))
    if bracket and bracket_u > 0.01:                          # left of the tube, beyond the ruler (the numbers are on the right)
        va, vb = bracket; ya, yb = Y(va), Y(vb); bw = Wd * 0.035; bx = xl - wall - max(12.0, Wd * 0.02) - max(40.0, Wd * 0.075) * 1.25 - 12
        ym = (ya + yb) / 2; h2 = abs(yb - ya) / 2 * sm(bracket_u)
        p = skia.Path(); p.moveTo(bx, ym - h2); p.lineTo(bx - bw, ym - h2); p.lineTo(bx - bw, ym + h2); p.lineTo(bx, ym + h2)
        c.drawPath(p, SP(AMBER, 7, 255 * sm(bracket_u * 2)))
    c.restore()
    if frame:
        c.drawRRect(win, SP((150, 176, 236), 4, 230))
    eye_c = None
    if eye:
        side = -1 if eye == 'left' else 1
        r = 50
        ex = eye_x if eye_x is not None else (x0 - 140 if side < 0 else x1 + 140)
        ey = Y(lvl); eye_c = (ex, ey)
        ua = sm(eye_u * 2.5)
        xa = ex - side * (r + 22); xb = cx
        if eye_u > 0.2:
            pl = SP(AMBER, 5, 255)
            pl.setPathEffect(skia.DashPathEffect.Make([20, 14], 0)); pl.setStrokeCap(skia.Paint.kButt_Cap)
            u2 = sm((eye_u - 0.2) / 0.8)
            c.drawLine(xa, ey, lerp(xa, xb, u2), ey, pl)
            if u2 > 0.97: c.drawCircle(xb, ey, 9, P(AMBER))
        _eye(c, ex, ey, r, look=-side, a=ua)
    c.restore()
    return G(Y, level=lvl, cx=cx, xl=xl, xr=xr, rect=rect, eye=eye_c, tip=tip_y)


def buret(c, x, base_y, s=1.0, level=23.45, stand=True, a=1.0, shadow=True):
    """a 50 mL buret in a stand: 0 at the top, numbers increase downward, a stopcock and a tip"""
    wi, wall = 22 * s, 4 * s
    top = base_y - 800 * s; y0 = top + 70 * s; ppm = 10.4 * s            # 0 mL .. 50 mL
    yend = y0 + 50 * ppm + 26 * s
    xl, xr = x - wi / 2, x + wi / 2
    Y = lambda v: y0 + v * ppm
    _layer(c, a)
    if stand:
        bx = x + 6 * s
        if shadow: _shadow(c, bx, base_y - 6 * s, 130 * s, 16 * s, 0.55)
        for rx_ in (x + 78 * s,):
            c.drawRRect(rr(rx_ - 6 * s, base_y - 690 * s, rx_ + 6 * s, base_y - 20 * s, 5 * s), P(STEEL))
            c.drawRect(skia.Rect(rx_ - 6 * s, base_y - 684 * s, rx_ - 2 * s, base_y - 20 * s), P(STEEL_LT))
        c.drawPath(poly([(bx - 112 * s, base_y), (bx + 112 * s, base_y), (bx + 98 * s, base_y - 26 * s), (bx - 98 * s, base_y - 26 * s)]), P(STEEL_DK))
        c.drawPath(poly([(bx - 98 * s, base_y - 26 * s), (bx + 98 * s, base_y - 26 * s), (bx + 90 * s, base_y - 36 * s), (bx - 90 * s, base_y - 36 * s)]), P(STEEL))
    ly = Y(level)
    _tube(c, xl, xr, top, yend, wall, ly, wi * 0.14)
    # numbers every 5 mL beside... printed on the tube: marks every 1 mL at this size, longer every 5, numbered every 10
    pm = P(MARK)
    for v in range(0, 51):
        y = Y(v); ln = 0.62 if v % 10 == 0 else (0.46 if v % 5 == 0 else 0.3)
        c.drawRect(skia.Rect(xl + wi * 0.1, y - 0.7 * s, xl + wi * (0.1 + ln), y + 0.7 * s), pm)
    _tube_front(c, xl, xr, top, yend, wall, ly, wi * 0.14, glint=False)
    for v in range(0, 51, 10):
        text(c, str(v), xl - wall - 8 * s, Y(v) + 6 * s, 17 * s, (226, 232, 246), 1.0, 'bold', 'right')
    c.drawRRect(rr(xl - wall - 1.5 * s, top - 3 * s, xr + wall + 1.5 * s, top + 4 * s, 3.5 * s), P(WHITE, 235))
    # the taper, stopcock and tip
    ys = yend
    c.drawPath(poly([(xl - wall, ys), (xr + wall, ys), (x + 6 * s, ys + 30 * s), (x - 6 * s, ys + 30 * s)]), P(WALL, 235))
    c.drawPath(poly([(xl, ys), (xr, ys), (x + 3 * s, ys + 28 * s), (x - 3 * s, ys + 28 * s)]), P(WATER))
    c.drawRect(skia.Rect(x - 6 * s, ys + 30 * s, x + 6 * s, ys + 74 * s), P(WALL, 235))
    c.drawPath(poly([(x - 6 * s, ys + 74 * s), (x + 6 * s, ys + 74 * s), (x + 2.2 * s, ys + 128 * s), (x - 2.2 * s, ys + 128 * s)]), P(WALL, 235))
    c.drawRRect(rr(x - 15 * s, ys + 38 * s, x + 15 * s, ys + 62 * s, 5 * s), P((238, 240, 246)))
    c.drawRRect(rr(x - 15 * s, ys + 54 * s, x + 15 * s, ys + 62 * s, 4 * s), P((200, 206, 220)))
    c.drawRRect(rr(x - 40 * s, ys + 44 * s, x - 13 * s, ys + 56 * s, 5 * s), P(FOOT))        # the tap handle
    c.drawRRect(rr(x - 48 * s, ys + 37 * s, x - 36 * s, ys + 63 * s, 5 * s), P(FOOT_LT))
    c.drawRRect(rr(x + 13 * s, ys + 46 * s, x + 24 * s, ys + 54 * s, 3 * s), P((200, 206, 220)))
    if stand:           # the clamp that holds it
        for yy in (top + 226 * s, top + 538 * s):
            c.drawRRect(rr(x - 24 * s, yy - 9 * s, x + 92 * s, yy + 9 * s, 6 * s), P(STEEL_DK))
            c.drawRRect(rr(x - 24 * s, yy - 9 * s, x + 92 * s, yy - 2 * s, 5 * s), P(STEEL))
            c.drawRRect(rr(x + 66 * s, yy - 16 * s, x + 96 * s, yy + 16 * s, 6 * s), P((70, 78, 104)))
            c.drawRRect(rr(x - 26 * s, yy - 14 * s, x - 15 * s, yy + 14 * s, 4 * s), P((70, 78, 104)))
            c.drawRRect(rr(x + 15 * s, yy - 14 * s, x + 26 * s, yy + 14 * s, 4 * s), P((70, 78, 104)))
    c.restore()
    return G(Y, level=level, top=top, cx=x, xl=xl, xr=xr, tipy=yend + 128 * s)


def thermometer(c, x, y, s=1.0, frac=0.55, rot=0.0, a=1.0, shadow=True, numbers=False):
    """a glass thermometer standing up from its bulb at (x, y) (rot in degrees leans it)"""
    _layer(c, a); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if shadow: _shadow(c, 0, 2, 26, 7, 0.4)
    c.drawRRect(rr(-11, -420, 11, -8, 11), P(EMPTY, 235))
    c.drawRRect(rr(-11, -420, -5, -8, 5), P(WALL, 235))
    c.drawRRect(rr(6, -416, 11, -12, 4), P(EMPTY_LT, 170))
    yt = lerp(-50, -390, clamp(frac))
    c.drawRRect(rr(-2.6, yt, 2.6, -14, 2.6), P((232, 76, 70)))
    for i in range(0, 35):
        yy = -60 - i * 10; ln = 9 if i % 5 == 0 else 5
        c.drawRect(skia.Rect(4.5, yy - 0.8, 4.5 + ln * 0.6, yy + 0.8), P(MARK))
    if numbers:                                                # read as 1 degree per mark from 0 at the lowest mark: 10, 20, 30 beside the long marks
        for v in (0, 10, 20, 30):                              # no tick beside a number: a dash next to it read as a minus sign
            yy = -60 - v * 10
            text(c, str(v), 24, yy + 12, 33, (196, 206, 232), a, 'bold')
    c.drawCircle(0, -16, 16, P(WALL, 235)); c.drawCircle(0, -16, 11.5, P((232, 76, 70))); c.drawCircle(-4, -20, 3.4, P((255, 170, 160)))
    c.restore()


def medicine_cup(c, x, base_y, s=1.0, level=30.0, a=1.0, shadow=True, label=True):
    """a small dosing cup with printed marks at 10, 20 and 30 mL ("30 mL" on the top one), filled to level"""
    _layer(c, a); c.translate(x, base_y); c.scale(s, s)
    if shadow: _shadow(c, 0, -3, 78, 12, 0.5)
    hb, ht, hh = 56, 78, 150
    wat = lambda yy: hb + (ht - hb) * (-yy / hh)
    Y = lambda v: -14 - v * 3.5
    cup = poly([(-hb, 0), (hb, 0), (ht, -hh), (-ht, -hh)])
    c.drawPath(cup, P(EMPTY, 190))
    ly = Y(level); wl, wr = wat(ly), wat(-6)
    liq = poly([(-wr + 3, -6), (wr - 3, -6), (wl - 4, ly), (-wl + 4, ly)])
    c.drawPath(liq, P((226, 96, 120)))
    c.drawPath(poly([(wr * 0.5, -6), (wr - 3, -6), (wl - 4, ly), (wl * 0.5, ly)]), P((240, 136, 150)))
    c.drawPath(poly([(-wl + 4, ly), (wl - 4, ly), (wl - 5, ly + 5), (-wl + 5, ly + 5)]), P((250, 170, 180)))
    for v in (10, 20, 30):
        yy = Y(v); c.drawRRect(rr(-wat(yy) + 14, yy - 1.8, -wat(yy) + 14 + (40 if v == 30 else 30), yy + 1.8, 1.5), P(MARK if v != 30 else (255, 255, 255)))
    if label: text(c, '30 mL', -wat(Y(30)) + 62, Y(30) + 8, 23, WHITE, 1.0, 'bold')
    c.drawPath(poly([(-hb, 0), (-hb + 7, 0), (-ht + 7, -hh), (-ht, -hh)]), P(WALL, 235))
    c.drawPath(poly([(hb - 6, 0), (hb, 0), (ht, -hh), (ht - 6, -hh)]), P(WALL, 190))
    c.drawRRect(rr(-ht - 3, -hh - 5, ht + 3, -hh + 4, 4.5), P(WHITE, 235))
    c.drawRRect(rr(-hb, -7, hb, 0, 3), P(WALL, 235))
    c.restore()
    return G(lambda v: base_y + Y(v) * s, level=level, cx=x)


def rack(c, x, base_y, s=1.0, n=12, a=1.0, shadow=True, levels=None):
    """a wooden rack of n test tubes seen from the front. Returns the x of every tube."""
    WOOD, WOOD_DK, WOOD_LT = (186, 132, 84), (140, 94, 58), (214, 164, 112)
    pitch = 58 * s; w = pitch * n + 60 * s; xl = x - w / 2
    _layer(c, a)
    if shadow: _shadow(c, x, base_y - 4 * s, w * 0.56, 16 * s, 0.55)
    # back posts and base
    for px in (xl + 4 * s, xl + w - 22 * s):
        c.drawRRect(rr(px, base_y - 158 * s, px + 18 * s, base_y - 10 * s, 4 * s), P(WOOD_DK))
    c.drawRRect(rr(xl, base_y - 30 * s, xl + w, base_y, 7 * s), P(WOOD_DK))
    c.drawRRect(rr(xl, base_y - 30 * s, xl + w, base_y - 10 * s, 7 * s), P(WOOD))
    xs = [xl + 30 * s + pitch * (i + 0.5) for i in range(n)]
    rs = np.random.default_rng(4)
    lv = levels or [float(v) for v in rs.uniform(0.66, 0.8, n)]
    tw, th = 30 * s, 208 * s; ty1 = base_y - 26 * s; ty0 = ty1 - th
    for i, tx_ in enumerate(xs):
        tube_ = skia.Path(); tube_.addRRect(rrb(tx_ - tw / 2, ty0, tx_ + tw / 2, ty1, tw / 2))
        c.drawPath(tube_, P(EMPTY, 215))
        c.save(); c.clipPath(tube_, doAntiAlias=True)
        yl = ty1 - th * lv[i]
        wp = _meniscus_path(tx_ - tw / 2, tx_ + tw / 2, yl, tw * 0.12, ty1 + 2)
        c.drawPath(wp, P(WATER))
        c.save(); c.clipPath(wp, doAntiAlias=True)
        c.drawRect(skia.Rect(tx_ + tw * 0.2, ty0, tx_ + tw * 0.36, ty1), P(WATER_LT, 210))
        c.restore()
        c.drawRect(skia.Rect(tx_ - tw / 2, ty0, tx_ - tw / 2 + 4.5 * s, ty1), P(WALL, 235))
        c.drawRect(skia.Rect(tx_ + tw / 2 - 3 * s, ty0, tx_ + tw / 2, ty1), P(WALL, 170))
        c.restore()
        c.drawRRect(rr(tx_ - tw / 2 - 3 * s, ty0 - 3 * s, tx_ + tw / 2 + 3 * s, ty0 + 4 * s, 3.5 * s), P(WHITE, 235))
    # the top rail in front, with the tubes passing through it
    ry0 = base_y - 138 * s
    c.drawRRect(rr(xl, ry0, xl + w, ry0 + 30 * s, 7 * s), P(WOOD))
    c.drawRRect(rr(xl, ry0, xl + w, ry0 + 9 * s, 5 * s), P(WOOD_LT))
    c.drawRRect(rr(xl, ry0 + 23 * s, xl + w, ry0 + 30 * s, 4 * s), P(WOOD_DK))
    c.restore()
    return xs


# ------------------------------------------------------------------ the balance
def _lcd(c, rect, reading, lit_last=False, unit='g', cols=None, a=1.0, r=None):
    x0, y0, x1, y1 = rect; Wd, Hd = x1 - x0, y1 - y0
    r = r if r is not None else Hd * 0.12
    c.drawRRect(rr(x0, y0, x1, y1, r), P((10, 16, 30), 255 * a))
    c.drawRRect(rr(x0, y0, x1, y0 + Hd * 0.5, r), P((22, 32, 54), 150 * a))
    uw = Hd * 0.42 if unit else 0
    h = min(Hd * 0.62, (Wd * 0.86 - uw) / max(1e-6, seg7_w(reading, 1.0)))
    if cols is None:
        cols = [CREAM] * len(reading)
        if lit_last and reading: cols[-1] = AMBER
    xe = x1 - Wd * 0.07 - uw
    yb = y0 + Hd * 0.5 + h * 0.5
    ch = seg7(c, reading, xe, yb, h, CREAM, a, cols=cols, align='right', ghost=(0.03 if h >= 90 else 0.0))   # small displays: no ghost (a ghosted 1 read as !)
    if unit: text(c, unit, x1 - Wd * 0.06, yb, h * 0.52, (190, 198, 222), a, 'bold', 'right')
    return ch


def balance_display(c, rect, reading='25.12', lit_last=False, unit='g', cols=None, a=1.0):
    """only the balance's display, filling rect (for a full frame insert): a pale bezel around the dark LCD"""
    x0, y0, x1, y1 = rect; Hd = y1 - y0
    _layer(c, a)
    c.drawRRect(rr(x0 + 8, y0 + 16, x1 + 8, y1 + 18, Hd * 0.12), P((4, 6, 18), 120, MaskFilter=blur(18)))
    c.drawRRect(rr(x0, y0, x1, y1, Hd * 0.12), P((208, 214, 226)))
    c.drawRRect(rr(x0, y0, x1, y0 + Hd * 0.86, Hd * 0.12), P((236, 239, 246)))
    b = Hd * 0.1
    ch = _lcd(c, (x0 + b, y0 + b, x1 - b, y1 - b * 1.5), reading, lit_last, unit, cols)
    c.restore()
    return ch


def _atoms(c, x, y, s):
    rs = np.random.default_rng(2); r = 13 * s
    rows = [(5, 0), (4, 1), (3, 2), (1, 3)]
    for n, k in rows:
        for i in range(n):
            px = x + (i - (n - 1) / 2) * r * 1.9 + rs.uniform(-1, 1) * s; py = y - r - k * r * 1.62
            c.drawCircle(px, py, r, P(GOLD_DK)); c.drawCircle(px - r * 0.1, py - r * 0.12, r * 0.86, P(GOLD))
            c.drawCircle(px - r * 0.36, py - r * 0.38, r * 0.24, P(GOLD_LT))


def balance(c, x, base_y, s=1.0, reading='25.12', lit_last=False, pan_obj=None, unit='g', cols=None, a=1.0, shadow=True):
    """a digital lab balance standing on base_y (see the module docstring)"""
    BODY, BODY_LT, BODY_DK = (224, 228, 238), (244, 246, 251), (182, 188, 206)
    _layer(c, a); c.translate(x, base_y); c.scale(s, s)
    if shadow: _shadow(c, 0, -4, 222, 20, 0.6)
    for fx in (-150, 150):
        c.drawRRect(rr(fx - 22, -10, fx + 22, 0, 4), P((52, 58, 82)))
    # top deck (seen a little from above), then the front
    c.drawPath(poly([(-196, -112), (196, -112), (170, -160), (-170, -160)]), P(BODY_LT))
    c.drawRRect(rr(-200, -116, 200, -6, 16), P(BODY))
    c.drawRRect(rr(-200, -30, 200, -6, 12), P(BODY_DK))
    c.drawRect(skia.Rect(-200, -34, 200, -22), P(BODY))
    # the pan: a raised ring, a short post, the steel dish
    c.drawOval(skia.Rect(-128, -160, 128, -116), P(BODY_DK))
    c.drawOval(skia.Rect(-124, -166, 124, -124), P(BODY))
    c.drawRect(skia.Rect(-16, -170, 16, -146), P(STEEL_DK))
    c.drawOval(skia.Rect(-112, -180, 112, -140), P(STEEL_DK))
    c.drawOval(skia.Rect(-112, -188, 112, -148), P(STEEL))
    c.drawOval(skia.Rect(-96, -183, 96, -153), P(STEEL_LT))
    c.drawArc(skia.Rect(-84, -180, 84, -156), 200, 70, False, SP(WHITE, 3.5, 230))
    px, py = 0, -166
    if pan_obj == 'chain': chain_pile(c, px, py + 8, 1.0, length=520, w=126, seed=5, link=9, h=30)
    elif pan_obj == 'metal': metal_slug(c, px, py + 4, 1.0)
    elif pan_obj == 'atoms': _atoms(c, px, py + 6, 1.0)
    elif callable(pan_obj): pan_obj(c, px, py, 1.0)
    # the display and two keys
    drect = (-132, -100, 78, -42)
    _lcd(c, drect, reading, lit_last, unit, cols)
    c.drawRRect(rr(102, -92, 170, -74, 9), P((70, 112, 208)))
    c.drawRRect(rr(102, -66, 170, -48, 9), P((150, 158, 180)))
    c.restore()
    return {'pan': (x, base_y - 166 * s), 'display': tuple(v * s + (x if i % 2 == 0 else base_y) for i, v in enumerate(drect))}


# ------------------------------------------------------------------ the calculator
def _calc_display(c, rect, top_line, big_line, grey_from=None, strike=False, lit=None, n=None, strike_u=1.0, grey_a=1.0, a=1.0):
    x0, y0, x1, y1 = rect; Wd, Hd = x1 - x0, y1 - y0
    LCD, LCD_LT, DIG = (178, 196, 170), (196, 212, 186), (24, 34, 30)
    c.drawRRect(rr(x0, y0, x1, y1, Hd * 0.07), P(LCD, 255 * a))
    c.drawRRect(rr(x0, y0, x1, y0 + Hd * 0.42, Hd * 0.07), P(LCD_LT, 255 * a))
    c.drawRect(skia.Rect(x0, y0 + Hd * 0.3, x1, y0 + Hd * 0.42), P(LCD_LT, 255 * a))
    h = min(Hd * 0.40, Wd * 0.90 / 7.7)                     # ten digits and a point always fit
    yb = y0 + Hd * 0.86
    s_all = big_line or ''
    shown = s_all if n is None else s_all[:max(0, int(n))]
    xe = x1 - Wd * 0.05
    full_w = seg7_w(s_all, h)
    xs = xe - full_w
    al = [1.0] * len(s_all)
    if grey_from is not None:
        for i in range(grey_from, len(s_all)): al[i] = 1.0 - 0.70 * grey_a
    for i in range(len(shown), len(s_all)): al[i] = 0.0
    # where every character is (the same call lays them out)
    probe = []
    cx = xs
    for ch in s_all:
        probe.append((cx, cx + (0.16 * h if ch == '.' else 0.54 * h))); cx += _seg_adv(ch, h)
    if lit and s_all:
        i0, i1 = lit[0], min(lit[1], len(s_all))
        la = lit[2] if len(lit) > 2 else 1.0
        if i1 > i0 and la > 0.01:
            c.drawRRect(rr(probe[i0][0] - h * 0.16, yb - h * 1.2, probe[i1 - 1][1] + h * 0.1, yb + h * 0.2, h * 0.14), P((255, 196, 70), 215 * la * a))
    if s_all:
        seg7(c, s_all, xs, yb, h, DIG, a, alphas=al, ghost=0.035)
    if strike and grey_from is not None and grey_from < len(s_all) and strike_u > 0.01:
        xa = probe[grey_from][0] - h * 0.1; xb = probe[-1][1] + h * 0.04
        c.drawLine(xa, yb - h * 0.5, lerp(xa, xb, sm(strike_u)), yb - h * 0.5, SP((206, 62, 56), max(3, h * 0.085), 255 * a))
    if top_line:
        text(c, top_line, x0 + Wd * 0.05, y0 + Hd * 0.30, Hd * 0.2, DIG, a * 0.92, 'semi')
    return {'chars': probe, 'y': yb, 'h': h, 'display': rect}


def calculator(c, x=0, base_y=0, s=1.0, top_line='', big_line='', grey_from=None, strike=False, rect=None, lit=None,
               n=None, strike_u=1.0, grey_a=1.0, a=1.0, shadow=True):
    """a whole calculator standing on base_y, or with rect only its display filling rect (see the module docstring)"""
    CASE, CASE_LT, CASE_DK = (48, 56, 92), (78, 88, 132), (30, 36, 64)
    if rect is not None:
        x0, y0, x1, y1 = rect; Hd = y1 - y0; b = Hd * 0.085
        _layer(c, a)
        c.drawRRect(rr(x0 + 8, y0 + 16, x1 + 8, y1 + 18, Hd * 0.1), P((4, 6, 18), 120, MaskFilter=blur(18)))
        c.drawRRect(rr(x0, y0, x1, y1, Hd * 0.1), P(CASE_DK))
        c.drawRRect(rr(x0, y0, x1, y1 - b * 0.5, Hd * 0.1), P(CASE))
        c.drawRRect(rr(x0 + b * 0.3, y0 + b * 0.25, x1 - b * 0.3, y0 + b * 0.62, b * 0.2), P(CASE_LT))
        out = _calc_display(c, (x0 + b, y0 + b, x1 - b, y1 - b * 1.4), top_line, big_line, grey_from, strike, lit, n, strike_u, grey_a)
        c.restore(); return out
    _layer(c, a); c.translate(x, base_y); c.scale(s, s)
    if shadow: _shadow(c, 4, -6, 168, 18, 0.6)
    c.drawRRect(rr(-150, -474, 150, 0, 30), P(CASE_DK))
    c.drawRRect(rr(-150, -480, 150, -10, 30), P(CASE))
    c.drawRRect(rr(-136, -472, 136, -462, 5), P(CASE_LT))
    c.drawRRect(rr(-122, -446, 122, -342, 12), P(CASE_DK))
    out = _calc_display(c, (-112, -437, 112, -351), top_line, big_line, grey_from, strike, lit, n, strike_u, grey_a)
    # keys: two rows of small function keys, then four rows of five
    for r_ in range(2):
        for k in range(6):
            kx = -118 + k * 40.4; ky = -322 + r_ * 30
            c.drawRRect(rr(kx, ky, kx + 32, ky + 18, 7), P(CASE_LT if (r_, k) != (0, 0) else AMBER))
    KEY, KEY_DK = (214, 218, 230), (150, 156, 178)
    for r_ in range(4):
        for k in range(5):
            kx = -118 + k * 48.5; ky = -250 + r_ * 58
            col, cd = KEY, KEY_DK
            if k >= 3: col, cd = (112, 122, 160), (74, 84, 122)
            if r_ == 0 and k >= 3: col, cd = (236, 110, 96), (176, 70, 62)
            if r_ == 3 and k == 4: col, cd = COBALT, (56, 88, 176)
            c.drawRRect(rr(kx, ky + 5, kx + 40, ky + 45, 9), P(cd))
            c.drawRRect(rr(kx, ky, kx + 40, ky + 40, 9), P(col))
    c.restore()
    sc = lambda v, i: v * s + (x if i % 2 == 0 else base_y)
    out['chars'] = [(a_ * s + x, b_ * s + x) for a_, b_ in out['chars']]
    out['y'] = out['y'] * s + base_y; out['h'] *= s
    out['display'] = tuple(sc(v, i) for i, v in enumerate(out['display']))
    return out


# ------------------------------------------------------------------ small props
def box(c, x, base_y, s=1.0, open=1.0, chain_in=False, a=1.0, shadow=True):
    """a small kraft jewellery box with a hinged lid and a cream pad; open 0 = closed .. 1 = lid standing open"""
    KR, KR_LT, KR_DK, KR_IN = (204, 162, 114), (226, 190, 146), (164, 124, 84), (128, 94, 62)
    PAD, PAD_DK = (244, 236, 216), (214, 202, 178)
    _layer(c, a); c.translate(x, base_y); c.scale(s, s)
    if shadow: _shadow(c, 0, -4, 140, 18, 0.6)
    fw, bw, fh, dp = 118, 104, 70, 46            # front half width, back half width, front height, depth on screen
    yf, yb = -fh, -fh - dp
    th = math.radians(lerp(0, 104, sm(open)))
    LD = 96                                       # the lid's length, hinge to free edge
    ey = yb + dp * math.cos(th) - (LD - 4) * math.sin(th) * 0.98
    ew = bw + (fw - bw) * math.cos(th) + 5
    lid = poly([(-bw - 4, yb), (bw + 4, yb), (ew, ey), (-ew, ey)])
    skirt = 20 * max(0.0, math.cos(th))
    inside = ey < yb - 0.5                        # past edge on: the lid stands behind the well, its inside towards us
    if inside:
        c.drawPath(lid, P(KR_LT))
        m = 12
        c.drawPath(poly([(-bw + m, yb - 4), (bw - m, yb - 4), (ew - m, ey + m), (-ew + m, ey + m)]), P(KR))
        c.drawRRect(rr(-ew - 2, ey - 9, ew + 2, ey + 3, 4), P(KR_DK))                 # the lid's front flap, edge on
    c.drawPath(poly([(-fw, yf), (fw, yf), (bw, yb), (-bw, yb)]), P(KR_IN))            # the open well
    c.drawPath(poly([(-fw + 12, yf - 5), (fw - 12, yf - 5), (bw - 9, yb + 7), (-bw + 9, yb + 7)]), P(PAD_DK))
    c.drawPath(poly([(-fw + 12, yf - 9), (fw - 12, yf - 9), (bw - 9, yb + 7), (-bw + 9, yb + 7)]), P(PAD))
    if chain_in: chain_pile(c, 0, yf - 14, 1.0, length=430, w=150, seed=8, link=8, h=24, shadow=False)
    c.drawRRect(rr(-fw, yf, fw, 0, 5), P(KR))
    c.drawRRect(rr(-fw, -16, fw, 0, 5), P(KR_DK)); c.drawRect(skia.Rect(-fw, -20, fw, -10), P(KR))
    if not inside:                                # closed or nearly: we see its top, in front of the well
        c.drawPath(lid, P(KR_LT))
        if skirt > 0.5:
            c.drawRRect(rr(-ew, ey - 1, ew, ey + skirt, 4), P(tuple(lerp(KR_LT[i], KR[i], 0.5) for i in range(3))))
    c.restore()
    return {'inside': (x, base_y + (yf - 22) * s)}


def _mini_necklace(c, cx, cy, w, h):
    p = _catenary((cx - w / 2, cy - h / 2), (cx + w / 2, cy - h / 2), h * 2.1 + w * 0.5, 50)
    _links(c, p, 9.0)


def phone(c, x, y, s=1.0, screen='order', rot=0.0, banner_u=1.0, a=1.0, shadow=True):
    """a phone centred on (x, y), 300 x 620 at s = 1, showing the order page ('order') or the same page with the
    green "Return started" banner ('return'). Words on it: PURE GOLD, Return by 11:59 PM, Return started."""
    _layer(c, a); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if shadow: c.drawRRect(rr(-144, -296, 160, 326, 44), P((4, 6, 18), 120, MaskFilter=blur(16)))
    c.drawRRect(rr(-150, -310, 150, 310, 44), P((62, 68, 96)))
    c.drawRRect(rr(-146, -306, 146, 306, 41), P((16, 18, 30)))
    scr = rr(-136, -296, 136, 296, 32)
    c.save(); c.clipRRect(scr, doAntiAlias=True)
    c.drawRect(skia.Rect(-136, -296, 136, 296), P((246, 243, 236)))
    c.drawRect(skia.Rect(-136, -296, 136, -232), P((34, 44, 96)))                       # the shop's top bar
    c.drawRRect(rr(-112, -262, -62, -252, 5), P((200, 208, 240)))
    c.drawCircle(104, -257, 11, P((200, 208, 240)))
    c.drawRRect(rr(-116, -212, 116, -22, 18), P((30, 38, 82)))                          # the product picture
    c.drawRRect(rr(-116, -212, 116, -112, 18), P((40, 50, 102)))
    _mini_necklace(c, 0, -116, 108, 120)
    text(c, 'PURE GOLD', 0, 34, 41, (24, 30, 62), 1.0, 'xb', 'center')
    c.drawRRect(rr(-116, 58, 30, 70, 6), P((204, 204, 208)))
    c.drawRRect(rr(-116, 84, -20, 96, 6), P((220, 220, 222)))
    c.drawRRect(rr(-116, 124, 116, 184, 14), P((255, 232, 196)))                         # the return window
    c.drawCircle(-92, 154, 12, SP((196, 88, 30), 3.5)); c.drawLine(-92, 154, -92, 147, SP((196, 88, 30), 3)); c.drawLine(-92, 154, -86, 157, SP((196, 88, 30), 3))
    text(c, 'Return by 11:59 PM', -70, 161, 18.5, (150, 60, 16), 1.0, 'bold')
    c.drawRRect(rr(-116, 208, 116, 262, 27), P(COBALT))
    c.drawRRect(rr(-40, 230, 40, 240, 5), P((226, 234, 255)))
    if screen == 'return' and banner_u > 0.01:
        by = lerp(-330, -226, sm(banner_u))
        c.drawRRect(rr(-124, by, 124, by + 74, 16), P((46, 160, 100)))
        ck = skia.Path(); ck.moveTo(-100, by + 38); ck.lineTo(-90, by + 49); ck.lineTo(-72, by + 27)
        c.drawPath(ck, SP(WHITE, 6))
        text(c, 'Return started', -60, by + 45, 23.5, WHITE, 1.0, 'bold')
    c.restore()
    c.drawRRect(rr(-36, -290, 36, -272, 9), P((16, 18, 30)))                             # the camera pill
    c.restore()


def notebook(c, rect, pitch=96, a=1.0, shadow=True):
    """a lined notebook page filling rect: cream paper, blue rules, a red margin, a wire binding down the left"""
    x0, y0, x1, y1 = rect
    PAPER, PAPER_DK = (247, 241, 226), (226, 217, 196)
    _layer(c, a)
    if shadow: c.drawRRect(rr(x0 + 10, y0 + 18, x1 + 12, y1 + 22, 16), P((4, 6, 18), 130, MaskFilter=blur(18)))
    c.drawRRect(rr(x0 + 8, y0 + 8, x1 + 8, y1 + 8, 14), P(PAPER_DK))                      # the pages underneath
    c.drawRRect(rr(x0, y0, x1, y1, 14), P(PAPER))
    c.save(); c.clipRRect(rr(x0, y0, x1, y1, 14), doAntiAlias=True)
    lines = []; yy = y0 + pitch * 1.25
    while yy < y1 - pitch * 0.25:
        c.drawRect(skia.Rect(x0, yy + 12, x1, yy + 15), P((150, 184, 226))); lines.append(yy); yy += pitch
    mx = x0 + 150
    c.drawRect(skia.Rect(mx, y0, mx + 3.5, y1), P((232, 120, 116)))
    c.restore()
    hy = y0 + 46
    while hy < y1 - 30:                             # wire loops through punched holes
        c.drawCircle(x0 + 56, hy, 13, P((34, 40, 74)))
        c.drawRRect(rr(x0 - 22, hy - 7, x0 + 60, hy + 7, 7), P((176, 184, 204)))
        c.drawRRect(rr(x0 - 22, hy - 7, x0 + 60, hy - 2, 4), P((226, 232, 244)))
        hy += 64
    c.restore()
    return {'x': mx + 40, 'lines': lines, 'right': x1 - 50}


def tile(c, x, y, s=1.0, num='1', sym='H', mass='1.008', a=1.0, col=COBALT, shadow=True):
    """a periodic table tile centred on (x, y): atomic number top left, the symbol, the atomic mass below"""
    _layer(c, a); c.translate(x, y); c.scale(s, s)
    w, h = 230, 260
    if shadow: c.drawRRect(rr(-w / 2 + 6, -h / 2 + 14, w / 2 + 8, h / 2 + 18, 24), P((4, 6, 18), 120, MaskFilter=blur(14)))
    dk = tuple(v * 0.66 for v in col)
    c.drawRRect(rr(-w / 2, -h / 2 + 9, w / 2, h / 2 + 9, 24), P(dk))
    c.drawRRect(rr(-w / 2, -h / 2, w / 2, h / 2, 24), P(col))
    c.drawRRect(rr(-w / 2 + 8, -h / 2 + 5, w / 2 - 8, -h / 2 + 13, 4), P(WHITE, 80))
    text(c, num, -w / 2 + 24, -h / 2 + 62, 46, CREAM, 1.0, 'xb')
    text(c, sym, 0, 42, 132, CREAM, 1.0, 'xb', 'center')
    text(c, mass, 0, h / 2 - 22, 50, CREAM, 1.0, 'xb', 'center')
    c.restore()
    return {'num': (x + (-w / 2 + 24) * s, y + (-h / 2 + 62) * s), 'mass_y': y + (h / 2 - 22) * s, 'mass_x0': x - width(mass, 50, 'xb') / 2 * s, 'mass_size': 50 * s}


READY = True
