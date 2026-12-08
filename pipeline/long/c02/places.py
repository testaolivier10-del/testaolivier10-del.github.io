"""The one place of yt-apchem-02's story: the school chemistry lab (ref/lab.png), late afternoon, and its evening version.
Everything is code drawn in layers with depth haze. World = the 1920x1080 frame of the MEDIUM shot.

API
  scene(c, t, e, ps, shot='medium', eve=0.0, push=0.0, clock=None, mid=None, light=1.0)
        a whole Nia shot in the right order: far lab, light bands and dust, Nia's body, the bench, mid(c) (your props ON
        the bench, drawn in medium shot frame px, under her arms), her arms and hands, the near haze.
        shot 'medium' = waist up behind the bench (bench top across the lower third, back edge at y = BENCH_Y0 = 744);
        shot 'close' = head and shoulders (the lab behind is larger, softer and moves less: depth).
        push 0..1 = a slow push in (about 6 percent). eve 0 = late afternoon (warm window light bands from screen left,
        dust in the light), 1 = evening (lamps on, dusk in the window). clock=(hour, minute) sets the wall clock
        (default 4:40, evening 6:10); its second hand always runs.
  lab_back(c, t, eve=0.0, clock=None, soft=1.0)   only the far lab (medium framing)
  light_bands(c, t, eve=0.0, a=1.0)               the window light bands and the dust motes in them (screen space)
  bench(c, t, eve=0.0)                            the bench top of the medium shot (y >= BENCH_Y0), with the window light on it
  cam(shot, push)                                 (scale, ox, oy) of Nia for that shot; bg_cam(shot, push) the lab's
  bench_close(c, t, eve=0.0, back=640.0)          the framing for inserts seen from the side: the lab far behind and very
        soft, the bench top from y = back down (stand props anywhere from about back + 60 to 1000). Returns back.
  bench_top(c, t, eve=0.0)                        the bench top from straight above, filling the frame (the box insert)
  wall_clock(c, x, y, r, t, hm=(4, 40), a=1.0)    the wall clock alone (the outro shows it; second hand runs)
"""
import sys, math
sys.path[:0] = ['/home/claude/lv_c02', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import numpy as np
import skia
import kit as K
from kit import C, P, SP, W, H, blur
from fin import lgrad, rr, poly, mixc
import cast as CA

SCREEN = skia.BlendMode.kScreen
BENCH_Y0 = 744.0                                              # the bench's back edge in the medium shot
LIN = skia.SamplingOptions(skia.FilterMode.kLinear)
CLOCK = (1492.0, 176.0, 66.0)                                 # the wall clock in the medium frame


def sm(u):
    u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)


def rglow(c, cx, cy, rx, ry, col, a, mode=SCREEN):
    """a soft elliptical glow as a radial gradient (cheap: no blur)"""
    if a <= 0.5: return
    m = skia.Matrix(); m.setScale(1.0, ry / rx, cx, cy)
    sh = skia.GradientShader.MakeRadial(skia.Point(cx, cy), rx, [C(col, a), C(col, a * 0.45), C(col, 0)], [0, 0.45, 1], localMatrix=m)
    c.drawRect(skia.Rect(cx - rx, cy - ry, cx + rx, cy + ry), skia.Paint(Shader=sh, BlendMode=mode, AntiAlias=True))


def _flask(c, x, y, s, liq):
    """a small conical flask standing on y (far away: two tones, no detail)"""
    g = poly([(x - 9 * s, y - 62 * s), (x + 9 * s, y - 62 * s), (x + 9 * s, y - 40 * s), (x + 30 * s, y), (x - 30 * s, y), (x - 9 * s, y - 40 * s)])
    c.drawPath(g, P((176, 206, 212), 150))
    c.drawPath(poly([(x - 19 * s, y - 20 * s), (x + 19 * s, y - 20 * s), (x + 30 * s, y), (x - 30 * s, y)]), P(liq, 220))
    c.drawRect(skia.Rect(x - 11 * s, y - 66 * s, x + 11 * s, y - 60 * s), P((206, 228, 232), 200))


def _beaker(c, x, y, w, h, liq, f=0.5):
    c.drawRect(skia.Rect(x - w / 2, y - h, x + w / 2, y), P((176, 206, 212), 140))
    c.drawRect(skia.Rect(x - w / 2, y - h * f, x + w / 2, y), P(liq, 210))
    c.drawRect(skia.Rect(x - w / 2 - 2, y - h - 3, x + w / 2 + 2, y - h + 2), P((210, 230, 234), 200))


def _bottle(c, x, y, w, h, col, cap=(40, 34, 36)):
    c.drawRRect(rr(x - w / 2, y - h, x + w / 2, y, 7), P(col))
    c.drawRect(skia.Rect(x - w * 0.22, y - h - 14, x + w * 0.22, y - h + 2), P(col)); c.drawRect(skia.Rect(x - w * 0.28, y - h - 22, x + w * 0.28, y - h - 12), P(cap))
    c.drawRect(skia.Rect(x - w * 0.36, y - h * 0.62, x + w * 0.36, y - h * 0.3), P((226, 214, 190), 230))     # a blank label (no text)


POSTER = [(206, 150, 70), (196, 96, 78), (86, 150, 150), (120, 168, 120), (216, 178, 90), (110, 128, 180), (150, 110, 160)]


def _poster(c, x0, y0, w, h):
    """the periodic table as plain coloured squares: its real outline (18 columns, 7 rows and the two rows below), no text"""
    c.drawRect(skia.Rect(x0 + 6, y0 + 8, x0 + w + 6, y0 + h + 8), P((20, 34, 46), 90))
    c.drawRect(skia.Rect(x0, y0, x0 + w, y0 + h), P((212, 222, 220)))
    cw = (w - 40) / 18.0; ch = (h - 44) / 10.0
    def cell(col, row, k):
        x = x0 + 20 + col * cw; y = y0 + 20 + row * ch
        c.drawRect(skia.Rect(x + 1.5, y + 1.5, x + cw - 1.5, y + ch - 1.5), P(POSTER[k]))
    for row in range(7):
        for col in range(18):
            if row == 0 and 0 < col < 17: continue
            if row in (1, 2) and 1 < col < 12: continue
            k = 0 if col == 0 else 1 if col == 1 else 2 if col < 12 else 3 if col < 16 else 4 if col == 16 else 5
            if row == 0 and col == 0: k = 3
            cell(col, row, k)
    for row in (8, 9):
        for col in range(3, 17): cell(col, row - 0.4, 6 if row == 8 else 1)


def wall_clock(c, x, y, r, t, hm=(4, 40), a=1.0):
    """a plain school wall clock: twelve marks (no numerals), hour and minute hands, a red second hand that ticks"""
    if a <= 0.01: return
    c.saveLayerAlpha(skia.Rect(x - r * 1.4, y - r * 1.4, x + r * 1.5, y + r * 1.6), int(255 * a))
    c.drawCircle(x + r * 0.08, y + r * 0.12, r * 1.08, P((14, 26, 38), 110))
    c.drawCircle(x, y, r * 1.08, P((44, 52, 66))); c.drawCircle(x, y, r * 0.95, P((238, 236, 226)))
    c.drawCircle(x, y, r * 0.95, SP((206, 204, 196), r * 0.05))
    for k in range(12):
        an = math.radians(k * 30); l0 = 0.74 if k % 3 == 0 else 0.8
        c.drawLine(x + math.sin(an) * r * l0, y - math.cos(an) * r * l0, x + math.sin(an) * r * 0.88, y - math.cos(an) * r * 0.88, SP((52, 58, 70), r * (0.07 if k % 3 == 0 else 0.04)))
    hh, mm = hm; sec = math.floor(t) + sm(min(1.0, (t % 1.0) / 0.12))                                    # the second hand steps once a second
    ma = math.radians((mm + sec / 60.0) * 6); ha = math.radians((hh % 12 + (mm + sec / 60.0) / 60.0) * 30); sa = math.radians(sec * 6)
    c.drawLine(x, y, x + math.sin(ha) * r * 0.5, y - math.cos(ha) * r * 0.5, SP((36, 40, 52), r * 0.1))
    c.drawLine(x, y, x + math.sin(ma) * r * 0.74, y - math.cos(ma) * r * 0.74, SP((36, 40, 52), r * 0.07))
    c.drawLine(x - math.sin(sa) * r * 0.16, y + math.cos(sa) * r * 0.16, x + math.sin(sa) * r * 0.8, y - math.cos(sa) * r * 0.8, SP((206, 70, 56), r * 0.035))
    c.drawCircle(x, y, r * 0.07, P((36, 40, 52)))
    c.restore()


def _window(c, eve):
    """the tall window on screen left: afternoon sun (warm panes) or dusk"""
    x0, x1, y0, y1 = -420, 232, -80, 610
    c.drawRect(skia.Rect(x0, y0, x1, y1), P(mixc((255, 226, 170), (58, 66, 120), eve)))
    if eve > 0.01:
        lgrad(c, (x0, y0, x1, y1), mixc((255, 226, 170), (40, 46, 96), eve), mixc((255, 206, 150), (206, 120, 110), eve))
    else:
        lgrad(c, (x0, y0, x1, y1), (255, 236, 190), (255, 204, 140))
    fr = mixc((150, 96, 60), (48, 44, 62), eve * 0.8)
    for x in (-100, 64, 222): c.drawRect(skia.Rect(x - 9, y0, x + 9, y1), P(fr))
    for y in (120, 300, 480): c.drawRect(skia.Rect(x0, y - 7, x1, y + 7), P(fr))
    c.drawRect(skia.Rect(x0, y1 - 4, x1 + 26, y1 + 22), P(mixc((176, 120, 80), (60, 56, 76), eve * 0.8)))              # the sill
    c.drawRect(skia.Rect(x1 - 4, y0, x1 + 22, y1 + 4), P(mixc((120, 78, 56), (40, 40, 60), eve * 0.8)))               # the frame's inner edge, in shade


def _back_static(c, eve):
    """the far wall of the lab (medium framing), flat and plain: it will be softened and hazed"""
    top = mixc((46, 84, 98), (40, 52, 76), eve); bot = mixc((72, 112, 120), (70, 80, 98), eve)
    lgrad(c, (-500, -400, W + 500, H + 300), top, bot)
    wood, wood_d = mixc((166, 118, 82), (128, 100, 86), eve), mixc((112, 78, 60), (86, 70, 66), eve)
    # ceiling line and two light panels
    c.drawRect(skia.Rect(-500, -400, W + 500, 26), P(mixc((38, 66, 80), (32, 40, 60), eve)))
    for x in (560, 1250):
        c.drawPath(poly([(x - 150, -6), (x + 150, -6), (x + 128, 22), (x - 128, 22)]), P(mixc((120, 156, 164), (255, 240, 206), eve)))
    _window(c, eve)
    # shelves with glassware and bottles
    sx0, sx1 = 318, 700
    c.drawRect(skia.Rect(sx0 - 14, 150, sx1 + 14, 660), P(wood_d)); c.drawRect(skia.Rect(sx0, 164, sx1, 660), P(mixc((60, 96, 104), (52, 64, 84), eve)))
    for y in (290, 420, 548): c.drawRect(skia.Rect(sx0, y, sx1, y + 13), P(wood))
    c.drawRect(skia.Rect(sx0 - 14, 150, sx1 + 14, 166), P(wood))
    _flask(c, 380, 290, 1.25, (150, 120, 150)); _flask(c, 452, 290, 0.95, (96, 150, 190)); _flask(c, 524, 290, 1.3, (214, 150, 96))
    _beaker(c, 600, 290, 44, 58, (110, 170, 190), 0.5); _beaker(c, 656, 290, 36, 46, (120, 180, 150), 0.4)
    for i, x in enumerate((372, 424, 476)): _bottle(c, x, 420, 38, 72, (124, 70, 44))
    _beaker(c, 566, 420, 50, 64, (96, 150, 190), 0.6); _beaker(c, 634, 420, 40, 50, (176, 206, 212), 0.2)
    _bottle(c, 384, 548, 50, 84, (196, 206, 204)); _bottle(c, 452, 548, 50, 84, (196, 206, 204)); _flask(c, 560, 548, 1.2, (206, 120, 110)); _beaker(c, 640, 548, 52, 60, (214, 180, 96), 0.5)
    c.drawRect(skia.Rect(430, 96, 540, 150), P(mixc((150, 130, 110), (110, 100, 100), eve))); c.drawRect(skia.Rect(556, 110, 640, 150), P(mixc((132, 116, 100), (96, 90, 94), eve)))    # boxes on top
    # the periodic table poster and the cupboards on the right
    _poster(c, 1196, 262, 430, 262)
    cx0 = 1716
    c.drawRect(skia.Rect(cx0, 150, W + 500, 470), P(mixc((54, 66, 82), (50, 54, 72), eve))); c.drawRect(skia.Rect(cx0, 150, W + 500, 166), P(mixc((78, 92, 108), (70, 76, 96), eve)))
    c.drawRect(skia.Rect(cx0 + 150, 166, cx0 + 156, 470), P(mixc((36, 46, 60), (34, 38, 54), eve)))
    for x in (cx0 + 128, cx0 + 172): c.drawRRect(rr(x, 380, x + 8, 440, 4), P((150, 164, 176)))
    c.drawRect(skia.Rect(cx0 + 20, 96, cx0 + 130, 150), P(mixc((132, 116, 100), (96, 90, 94), eve)))
    # the back counter along the wall with a sink and its tap; cupboard doors under it
    cy = 598
    c.drawRect(skia.Rect(232, cy + 22, W + 500, H + 300), P(mixc((70, 104, 116), (62, 72, 92), eve)))
    for x in range(300, W + 500, 196):
        c.drawRect(skia.Rect(x, cy + 44, x + 176, H + 300), P(mixc((82, 118, 128), (72, 84, 104), eve))); c.drawRRect(rr(x + 150, cy + 70, x + 158, cy + 116, 4), P((176, 190, 196)))
    c.drawRect(skia.Rect(232, cy, W + 500, cy + 24), P(mixc((34, 42, 54), (30, 34, 48), eve)))
    c.drawRect(skia.Rect(232, cy, W + 500, cy + 5), P(mixc((255, 206, 150), (150, 150, 170), eve), 150))                       # the counter's edge catches the light
    c.drawRRect(rr(1270, cy - 8, 1500, cy + 10, 6), P((196, 206, 210)))                                                # the sink's rim
    tap = skia.Path(); tap.moveTo(1356, cy - 6); tap.lineTo(1356, cy - 84); tap.cubicTo(1356, cy - 124, 1420, cy - 124, 1420, cy - 86); tap.lineTo(1420, cy - 70)
    c.drawPath(tap, SP((176, 190, 198), 13)); c.drawPath(tap, SP((226, 234, 238), 4))
    for x in (1318, 1392): c.drawRRect(rr(x - 12, cy - 30, x + 12, cy - 6, 5), P((150, 164, 176)))
    # two stools
    for x in (510, 1640):
        c.drawOval(skia.Rect(x - 62, 640, x + 62, 676), P(wood)); c.drawRect(skia.Rect(x - 50, 664, x - 40, H + 300), P(wood_d)); c.drawRect(skia.Rect(x + 40, 664, x + 50, H + 300), P(wood_d))
    if eve > 0.01:                                            # the lamps' pools on the wall
        for x in (560, 1250): rglow(c, x, 40, 640, 520, (255, 226, 176), 90 * eve)


_BACK = {}


def _back_img(eve_key, soft):
    key = (eve_key, round(soft, 2))
    if key not in _BACK:
        S = skia.Surface(W + 1000, H + 700); cc = S.getCanvas(); cc.translate(500, 400)
        sg = 3.2 * soft
        cc.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.Blur(sg, sg))); _back_static(cc, float(eve_key)); cc.restore()
        hz = mixc((92, 138, 150), (60, 70, 104), eve_key)
        cc.drawRect(skia.Rect(-500, -400, W + 500, H + 300), P(hz, 66))                                   # depth haze
        if eve_key < 0.5:                                     # the low sun through the window warms the wall beside it
            sh = skia.GradientShader.MakeLinear([skia.Point(232, 0), skia.Point(1100, 0)], [C((255, 196, 120), 120), C((255, 196, 120), 46), C((255, 196, 120), 0)], [0, 0.45, 1])
            cc.drawRect(skia.Rect(232, -400, 1100, H + 300), skia.Paint(Shader=sh, BlendMode=SCREEN))
        else:                                                 # evening: the room is a little dimmer away from the lamps
            sh = skia.GradientShader.MakeLinear([skia.Point(0, 200), skia.Point(0, H)], [C((16, 20, 44), 0), C((16, 20, 44), 70)], [0, 1])
            cc.drawRect(skia.Rect(-500, -400, W + 500, H + 300), skia.Paint(Shader=sh))
        _BACK[key] = S.makeImageSnapshot()
    return _BACK[key]


def lab_back(c, t, eve=0.0, clock=None, soft=1.0):
    """the far lab; the clock (kept a little sharper so it reads) with its running second hand"""
    if eve < 0.01 or eve > 0.99: c.drawImage(_back_img(1 if eve > 0.5 else 0, soft), -500, -400)
    else:
        c.drawImage(_back_img(0, soft), -500, -400); c.drawImage(_back_img(1, soft), -500, -400, LIN, skia.Paint(Alphaf=eve))
    hm = clock or ((4, 40) if eve < 0.5 else (6, 10))
    wall_clock(c, CLOCK[0], CLOCK[1], CLOCK[2], t, hm, a=0.94)
    c.drawCircle(CLOCK[0], CLOCK[1], CLOCK[2] * 1.08, P(mixc((92, 138, 150), (60, 70, 104), eve), 34))


# the window light: three bands falling from the upper left across the room
BANDS = [((232, -40), (232, 150), (1500, 760), (1500, 470)), ((232, 196), (232, 330), (1240, 900), (1240, 716)), ((232, 372), (232, 500), (900, 1000), (900, 830))]
_MOTES = None


_BANDS = None


def light_bands(c, t, eve=0.0, a=1.0, motes=True):
    """warm bands of window light with slow dust in them (late afternoon only; they fade out toward evening)"""
    k = a * (1 - sm(eve * 1.4))
    if k <= 0.01: return
    global _MOTES, _BANDS
    if _BANDS is None:                                        # painted once at half size (they are soft)
        S = skia.Surface(W, H); cc = S.getCanvas(); cc.clear(0)
        for i, q in enumerate(BANDS):
            sh = skia.GradientShader.MakeLinear([skia.Point(232, 0), skia.Point(q[2][0], 0)], [C((255, 206, 140), 62 - 8 * i), C((255, 200, 130), 26), C((255, 200, 130), 0)], [0, 0.6, 1])
            cc.drawPath(poly(list(q)), skia.Paint(Shader=sh, AntiAlias=True, MaskFilter=blur(7)))
        _BANDS = S.makeImageSnapshot()
    c.drawImage(_BANDS, 0, 0, LIN, skia.Paint(Alphaf=k, BlendMode=SCREEN))
    if motes: _motes(c, t, k)


def _motes(c, t, k):
    global _MOTES
    if k <= 0.01: return
    if _MOTES is None:
        rs = np.random.default_rng(7); _MOTES = [(rs.uniform(0, 1), rs.uniform(0.1, 0.92), rs.integers(0, 3), rs.uniform(3, 9), rs.uniform(0, 6.28), rs.uniform(1.4, 3.2)) for _ in range(34)]
    for (u0, v, bi, sp, ph, r) in _MOTES:
        q = BANDS[bi]; u = (u0 + t * sp / 900.0) % 1.0
        xa = q[0][0] + (q[3][0] - q[0][0]) * u; ya = q[0][1] + (q[3][1] - q[0][1]) * u; yb = q[1][1] + (q[2][1] - q[1][1]) * u
        x = xa + 10 * math.sin(t * 0.23 + ph); y = ya + (yb - ya) * v + 8 * math.sin(t * 0.5 + ph * 1.7)
        ed = min(1.0, u / 0.08, (1 - u) / 0.2)
        c.drawCircle(x, y, r, P((255, 232, 186), (40 + 60 * (0.5 + 0.5 * math.sin(t * 1.1 + ph))) * k * ed))


_BENCH = {}


def bench(c, t, eve=0.0, y0=BENCH_Y0, lin=False):
    """the lab bench top of the medium shot: near black, its back edge catching the light, the window's warm light lying across it"""
    key = (1 if eve > 0.5 else 0, int(y0))
    if key not in _BENCH:
        S = skia.Surface(W, H); cc = S.getCanvas(); cc.clear(0)
        e_ = float(key[0])
        lgrad(cc, (0, y0, W, H), mixc((30, 36, 50), (30, 32, 46), e_), mixc((16, 19, 28), (16, 17, 26), e_))
        if e_ < 0.5:
            sh = skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(1500, 0)], [C((255, 190, 120), 64), C((255, 190, 120), 22), C((255, 190, 120), 0)], [0, 0.5, 1])
            cc.drawPath(poly([(0, y0), (1050, y0), (1500, H), (0, H)]), skia.Paint(Shader=sh, BlendMode=SCREEN, AntiAlias=True))
            cc.drawPath(poly([(0, y0 + 60), (520, y0 + 60), (760, H), (0, H)]), P((255, 200, 130), 22, BlendMode=SCREEN, MaskFilter=blur(14)))
        else:
            for x in (560, 1250): rglow(cc, x, y0 + 150, 520, 150, (255, 226, 176), 56)
        cc.drawRect(skia.Rect(0, y0, W, y0 + 5), P(mixc((255, 214, 160), (190, 186, 196), e_), 170))        # the back edge catches the light
        cc.drawRect(skia.Rect(0, y0 + 5, W, y0 + 12), P((6, 8, 14), 120))
        rglow(cc, 960, y0 + 26, 330, 46, (4, 6, 12), 150, mode=skia.BlendMode.kSrcOver)                  # her shadow on the bench top just in front of her
        _BENCH[key] = S.makeImageSnapshot()
    if 0.01 < eve < 0.99:
        k0 = (0, int(y0)); k1 = (1, int(y0))
        for kk in (k0, k1):
            if kk not in _BENCH: bench(skia.Surface(8, 8).getCanvas(), t, float(kk[0]), y0)
        c.drawImage(_BENCH[k0], 0, 0); c.drawImage(_BENCH[k1], 0, 0, LIN, skia.Paint(Alphaf=eve))
    else:
        if lin: c.drawImage(_BENCH[key], 0, 0, LIN)
        else: c.drawImage(_BENCH[key], 0, 0)


def cam(shot, push=0.0):
    """Nia's (scale, ox, oy) for a shot, with a slow push in"""
    s, ox, oy = CA.to_frame(shot); z = 1 + 0.06 * push
    if shot == 'close': return (s * z, 960.0, 540.0 + (oy - 540.0) * z)
    return (s * z, 960.0, 620.0 + (oy - 620.0) * z)


def bg_cam(shot, push=0.0):
    """the far lab's (zoom, focus x, focus y, lands at x, y): it moves less than she does (depth)"""
    z = 1 + 0.06 * push * 0.45
    if shot == 'close': return (1.62 * z, 960.0, 330.0, 960.0, 500.0)
    return (z, 960.0, 620.0, 960.0, 620.0)


_SHOT = {}
_HAZE = {}
MARG = 100


def _shot_back(shot, ek):
    """everything behind Nia that does not move, as ONE picture per shot: the far lab, the window's light bands, a soft
    darkening behind her so she stands out from the wall"""
    key = (shot, ek)
    if key not in _SHOT:
        S = skia.Surface(W + 2 * MARG, H + 2 * MARG); cc = S.getCanvas(); cc.translate(MARG, MARG)
        z, fx, fy, ox, oy = bg_cam(shot, 0.0)
        cc.save(); cc.translate(ox, oy); cc.scale(z, z); cc.translate(-fx, -fy)
        cc.drawImage(_back_img(ek, 2.0 if shot == 'close' else 1.0), -500, -400, LIN)
        cc.restore()
        if ek == 0:
            cc.save()
            if shot == 'close': cc.translate(ox, oy); cc.scale(z * 0.9, z * 0.9); cc.translate(-fx, -fy)
            light_bands(cc, 0.0, 0.0, a=(0.8 if shot == 'close' else 1.0), motes=False)
            cc.restore()
        s, nx, ny = cam(shot, 0.0)
        rglow(cc, nx, ny + 250 * s, 420 * s, 520 * s, (10, 20, 34), 60, mode=skia.BlendMode.kSrcOver)
        _SHOT[key] = S.makeImageSnapshot()
    return _SHOT[key]


def _haze_img(ek):
    if ek not in _HAZE:
        S = skia.Surface(W // 4, H // 4); cc = S.getCanvas(); cc.clear(0); e_ = float(ek)
        sh = skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(W / 4, 0)], [C(mixc((255, 190, 120), (255, 226, 176), e_), 26 * (1 - 0.5 * e_)), C((255, 190, 120), 0), C((10, 18, 40), 46)], [0, 0.4, 1])
        cc.drawRect(skia.Rect(0, 0, W / 4, H / 4), skia.Paint(Shader=sh)); _HAZE[ek] = S.makeImageSnapshot()
    return _HAZE[ek]


def scene(c, t, e, ps, shot='medium', eve=0.0, push=0.0, clock=None, mid=None, light=1.0):
    """a whole Nia shot (see the module docstring)"""
    z, fx, fy, ox, oy = bg_cam(shot, push); zb = z / bg_cam(shot, 0.0)[0]
    ek = 1 if eve > 0.5 else 0
    c.save(); c.translate(ox, oy); c.scale(zb, zb); c.translate(-ox, -oy)
    if abs(zb - 1) > 1e-4: c.drawImage(_shot_back(shot, ek), -MARG, -MARG, LIN)
    else: c.drawImage(_shot_back(shot, ek), -MARG, -MARG)
    if 0.01 < eve < 0.99: c.drawImage(_shot_back(shot, 1 - ek), -MARG, -MARG, LIN, skia.Paint(Alphaf=(eve if ek == 0 else 1 - eve)))
    # live on the far wall: the clock's hands, the dust in the light
    z0 = bg_cam(shot, 0.0)[0]
    c.save(); c.translate(ox, oy); c.scale(z0, z0); c.translate(-fx, -fy)
    hm = clock or ((4, 40) if eve < 0.5 else (6, 10))
    wall_clock(c, CLOCK[0], CLOCK[1], CLOCK[2], t, hm, a=0.94)
    c.restore()
    if eve < 0.7:
        c.save()
        if shot == 'close': c.translate(ox, oy); c.scale(z0 * 0.9, z0 * 0.9); c.translate(-fx, -fy)
        _motes(c, t, (0.8 if shot == 'close' else 1.0) * (1 - sm(eve * 1.4)))
        c.restore()
    c.restore()
    s, nx, ny = cam(shot, push)
    c.save(); c.translate(nx, ny); c.scale(s, s)
    CA.figure(c, e, ps, part='body', light=light, eve=eve)
    c.restore()
    if shot != 'close':
        zz = 1 + 0.06 * push
        c.save(); c.translate(960, 620); c.scale(zz, zz); c.translate(-960, -620)
        bench(c, t, eve, lin=(push != 0.0))
        if mid is not None: mid(c)
        c.restore()
        c.save(); c.translate(nx, ny); c.scale(s, s)
        CA.figure(c, e, ps, part='arms', light=light, eve=eve)
        c.restore()
    # the near haze: a soft warm veil from the window side, a darker far corner
    c.drawImageRect(_haze_img(ek), skia.Rect(0, 0, W, H), LIN)


# ============================================================================================ insert framings
_CLOSE = {}


def bench_close(c, t, eve=0.0, back=640.0):
    """inserts seen from the side (a cylinder, the balance, a hand lowering the chain): the lab far behind, large and very
    soft, and the bench top from y = back down. Returns back."""
    key = (1 if eve > 0.5 else 0, int(back))
    if key not in _CLOSE:
        S = skia.Surface(W, H); cc = S.getCanvas()
        img = _back_img(key[0], 1.0)
        cc.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.Blur(15, 15)))
        cc.save(); cc.translate(960, 420); cc.scale(2.0, 2.0); cc.translate(-930, -430); cc.drawImage(img, -500, -400, LIN); cc.restore()
        cc.restore()
        cc.drawRect(skia.Rect(0, 0, W, H), P(mixc((60, 104, 118), (40, 48, 80), key[0]), 70))
        e_ = float(key[0])
        lgrad(cc, (0, back, W, H), mixc((32, 38, 52), (30, 32, 46), e_), mixc((15, 18, 27), (15, 16, 25), e_))
        if e_ < 0.5:
            sh = skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(1700, 0)], [C((255, 190, 120), 70), C((255, 190, 120), 24), C((255, 190, 120), 0)], [0, 0.5, 1])
            cc.drawPath(poly([(0, back), (1200, back), (1700, H), (0, H)]), skia.Paint(Shader=sh, BlendMode=SCREEN, AntiAlias=True))
        else:
            rglow(cc, 960, back + 200, 900, 220, (255, 226, 176), 50)
        cc.drawRect(skia.Rect(0, back, W, back + 6), P(mixc((255, 214, 160), (190, 186, 196), e_), 180))
        cc.drawRect(skia.Rect(0, back + 6, W, back + 14), P((6, 8, 14), 120))
        _CLOSE[key] = S.makeImageSnapshot()
    c.drawImage(_CLOSE[key], 0, 0)
    if eve < 0.5:                                             # one soft band of window light and its dust, behind the props
        k = 1 - sm(eve * 1.4)
        q = [(0, 60), (0, 330), (1500, back), (1500, back - 300)]
        sh = skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(1500, 0)], [C((255, 206, 140), 60 * k), C((255, 200, 130), 22 * k), C((255, 200, 130), 0)], [0, 0.6, 1])
        c.save(); c.clipRect(skia.Rect(0, 0, W, back))
        c.drawPath(poly(q), skia.Paint(Shader=sh, BlendMode=SCREEN, AntiAlias=True, MaskFilter=blur(12)))
        rs = np.random.default_rng(5)
        for i in range(22):
            u0, v, sp, ph, r = rs.uniform(0, 1), rs.uniform(0.1, 0.9), rs.uniform(3, 8), rs.uniform(0, 6.28), rs.uniform(1.8, 4.0)
            u = (u0 + t * sp / 900.0) % 1.0
            x = 1500 * u + 12 * math.sin(t * 0.21 + ph); ya = 60 + (back - 360) * u; y = ya + 270 * v + 9 * math.sin(t * 0.47 + ph)
            c.drawCircle(x, y, r, P((255, 232, 186), (36 + 54 * (0.5 + 0.5 * math.sin(t * 1.0 + ph))) * k * min(1.0, u / 0.08, (1 - u) / 0.2)))
        c.restore()
    return back


_TOP = {}


def bench_top(c, t, eve=0.0):
    """the bench top from straight above, filling the frame: near black with a faint sheen, the window's light across one
    corner (afternoon) or the lamp's pool (evening), dust drifting in the light"""
    key = 1 if eve > 0.5 else 0
    if key not in _TOP:
        S = skia.Surface(W, H); cc = S.getCanvas()
        lgrad(cc, (0, 0, W, H), (30, 35, 49), (18, 21, 31))
        rs = np.random.default_rng(12)
        for i in range(26):                                   # faint old scratches
            x, y, l, an = rs.uniform(0, W), rs.uniform(0, H), rs.uniform(60, 220), rs.uniform(-0.5, 0.5)
            cc.drawLine(x, y, x + l * math.cos(an), y + l * math.sin(an), SP((70, 78, 98), 1.6, 36))
        if key == 0:
            sh = skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(1300, 700)], [C((255, 190, 120), 76), C((255, 190, 120), 26), C((255, 190, 120), 0)], [0, 0.55, 1])
            cc.drawPath(poly([(-40, -40), (900, -40), (1500, H + 40), (-40, H + 40)]), skia.Paint(Shader=sh, BlendMode=SCREEN, AntiAlias=True, MaskFilter=blur(18)))
        else:
            rglow(cc, 960, 420, 1100, 640, (255, 226, 176), 60)
        sh = skia.GradientShader.MakeRadial(skia.Point(W / 2, H / 2), W * 0.72, [C((6, 8, 14), 0), C((6, 8, 14), 110)], [0.55, 1])
        cc.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Shader=sh))
        _TOP[key] = S.makeImageSnapshot()
    if 0.01 < eve < 0.99:
        for kk in (0, 1):
            if kk not in _TOP: bench_top(skia.Surface(8, 8).getCanvas(), t, float(kk))
        c.drawImage(_TOP[0], 0, 0); c.drawImage(_TOP[1], 0, 0, LIN, skia.Paint(Alphaf=eve))
    else:
        c.drawImage(_TOP[key], 0, 0)
    rs = np.random.default_rng(31)
    for i in range(16):
        x0, y0, sp, ph, r = rs.uniform(0, 1100), rs.uniform(0, H), rs.uniform(3, 8), rs.uniform(0, 6.28), rs.uniform(1.6, 3.4)
        x = (x0 + t * sp) % 1200; y = y0 + 10 * math.sin(t * 0.4 + ph)
        c.drawCircle(x, y, r, P((255, 232, 186), (22 + 30 * (0.5 + 0.5 * math.sin(t * 1.1 + ph))) * (1 - 0.6 * eve) * max(0.0, 1 - x / 1200)))
