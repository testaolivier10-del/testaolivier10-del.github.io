"""The one person of yt-apbio-03: Sam, 26, a lost day hiker (ref/sam_sheet.png, front head, top right; ref/sam_body.png).
Light olive tan skin, short wavy chestnut hair with a fringe, stubble, rust orange hooded rain shell (hood down) over a
charcoal t shirt. He is ONLY ever seen (a) from the front in close and medium close shots (head, neck, shoulders, upper
chest; he sits against a tree trunk, the frame cuts below the chest, no arms) and (b) as hands from straight above.

Units of the head and bust: 1 unit = 1 px of the sheet, origin BETWEEN HIS EYES. Measured off the sheet: eyes at x = -34
and 34, brows at y = -18, nose base y = 48, mouth y = 70, chin y = 117, hair top y = -136 (head 253 units tall), face 133
wide at the eyes, ears out to 88, neck 98 wide, hood rim out to 117, tee neckline down to y = 166.
The hair outline is the sheet's own hair silhouette (60 sampled points); the face, neck, hood and tee are simplified from
the sampled outlines and made symmetric. Shoulders below the sheet's cut follow ref/sam_body.png (about 2.1 heads wide).

API
  E(lid, look, brow, worry, smile, talk, tired, yaw, tilt, back)   expression; mix_e(a, b, u) blends two
  LOOKS: 'tired_down', 'up_trunk', 'worried', 'watch_right', 'weak', 'relieved', 'neutral'
  Light(key, rim, rim_a, tint, tint_a, shade_a, beam, beam_x, beam_col); DAY, MIST, DUSK presets
  blink_at(t, seed=0) -> 1 open .. 0 shut;  breath(t) -> 0..1
  draw_sam(c, cx, cy, s, e, light, t)       (cx, cy) = screen point between his eyes, s = px per unit
  S_CLOSE (head about 620 px tall), S_MED (about 380 px); sam_close(c, e, light, t), sam_medium(c, e, light, t)
  palm_open(c, t, ...), palm_flat_on(c, t, ...), two_palms(c, t, ...) -> anchors (palm centre, finger tips, wrist)
Every hand is bhands.hand (the one hand model)."""
import sys, math
sys.path[:0] = ['/home/claude/lv_b03', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import skia
from lpk import P, SP, lerp, mix, smooth_closed
from art import diffp, op
import bhands as BH

# ------------------------------------------------------------------------------------------------ colours (sampled off the sheet)
SKIN, SKIN_SH, SKIN_DK, SKIN_HI = (219, 158, 116), (196, 132, 94), (174, 103, 73), (238, 184, 142)
STUB = (185, 133, 101)
HAIR, HAIR_DK, HAIR_HI = (79, 44, 27), (59, 29, 16), (118, 70, 44)
SHELL, SHELL_SH, SHELL_DK, SHELL_HI = (178, 75, 37), (146, 58, 30), (116, 46, 25), (206, 100, 54)
TEE, TEE_SH = (74, 73, 76), (56, 55, 60)
CORD, CORD_SH = (226, 208, 190), (180, 160, 146)
LIP = (160, 92, 70)
EYE_W, IRIS, PUPIL = (244, 236, 224), (84, 48, 28), (34, 18, 12)
PALM, PALM_SH, PALM_HI = (228, 170, 130), (194, 128, 96), (244, 198, 160)

HEAD_H = 253.0
S_CLOSE = 620.0 / HEAD_H
S_MED = 380.0 / HEAD_H
YAW = 12.0                                                    # units the features slide at yaw = 1 (about 11 degrees)


class E:
    """lid 0..1.2 (1 = the sheet's neutral), look (x, y) -1..1 (x > 0 = screen right, y < 0 = up), brow (raise), worry,
    smile (-1 .. 1), talk 0..1 (lips part), tired 0..1 (bags under the eyes), yaw -1..1 (a small turn, + = screen right),
    tilt (degrees, a roll about the neck), back 0..1 (the head tipped back against the trunk)."""
    def __init__(self, **kw):
        self.lid = 1.0; self.look = (0.0, 0.0); self.brow = 0.0; self.worry = 0.0; self.smile = 0.0; self.talk = 0.0
        self.tired = 0.0; self.yaw = 0.0; self.tilt = 0.0; self.back = 0.0
        self.__dict__.update(kw)


def mix_e(a, b, u):
    u = max(0.0, min(1.0, u)); o = E()
    for k in o.__dict__:
        x, y = getattr(a, k), getattr(b, k)
        setattr(o, k, tuple(lerp(p, q, u) for p, q in zip(x, y)) if isinstance(x, tuple) else lerp(x, y, u))
    return o


LOOKS = dict(
    neutral=E(),
    tired_down=E(lid=0.5, look=(0.05, 0.9), brow=-0.25, worry=0.25, smile=-0.25, tired=1.0, tilt=-2.0),
    up_trunk=E(lid=1.12, look=(0.5, -0.95), brow=0.75, worry=0.1, tired=0.4, back=0.4, yaw=0.3, tilt=2.0),
    worried=E(lid=1.0, look=(-0.1, 0.25), brow=0.2, worry=1.0, smile=-0.55, talk=0.16, tired=0.7),
    watch_right=E(lid=0.95, look=(0.95, 0.05), brow=0.3, worry=0.2, tired=0.5, yaw=0.75, tilt=1.5),
    weak=E(lid=0.36, look=(0.0, 0.35), brow=-0.1, worry=0.45, smile=-0.2, tired=1.0, back=1.0, tilt=4.0, talk=0.12),
    relieved=E(lid=0.86, look=(0.15, -0.5), brow=0.45, worry=0.3, smile=0.9, tired=0.5, back=0.25, tilt=-1.5),
)


class Light:
    """key: the direction TO the light as (x, y), x < 0 = from screen left, y < 0 = from above. rim: colour and strength of
    the thin rim on the lit side. tint: one colour that MULTIPLIES the whole figure (tint_a 0..1) to seat him in the scene.
    shade_a: strength of the one shade band away from the light. beam 0..1: the warm flashlight at the end; beam_x -1..1
    is where its centre is across the figure (animate it to let the light cross his face)."""
    def __init__(self, key=(-0.75, -0.55), rim=(255, 236, 200), rim_a=0.55, tint=(120, 150, 140), tint_a=0.0, shade_a=1.0,
                 beam=0.0, beam_x=0.0, beam_col=(255, 208, 140)):
        self.key = key; self.rim = rim; self.rim_a = rim_a; self.tint = tint; self.tint_a = tint_a; self.shade_a = shade_a
        self.beam = beam; self.beam_x = beam_x; self.beam_col = beam_col

    def with_(self, **kw):
        o = Light(); o.__dict__.update(self.__dict__); o.__dict__.update(kw); return o


DAY = Light(key=(-0.75, -0.55), rim=(236, 244, 226), rim_a=0.5, tint=(176, 200, 184), tint_a=0.5)            # overcast afternoon under the canopy
MIST = Light(key=(-0.7, -0.6), rim=(255, 232, 196), rim_a=0.6, tint=(255, 226, 190), tint_a=0.5)            # warm morning mist (the flashback)
DUSK = Light(key=(0.8, -0.35), rim=(150, 176, 232), rim_a=0.5, tint=(92, 108, 168), tint_a=0.9, shade_a=1.0)  # dusk; add beam for the flashlight


def breath(t):
    """0..1, a slow tired breath (about 4.4 s, the in breath shorter than the out breath)"""
    u = (t / 4.4) % 1.0
    return 0.5 - 0.5 * math.cos(math.pi * u / 0.42) if u < 0.42 else 0.5 + 0.5 * math.cos(math.pi * (u - 0.42) / 0.58)


def blink_at(t, seed=0):
    """1 = open, 0 = shut. One blink every 3.3 to 5.6 s (closing 0.07 s, opening 0.13 s), now and then a double blink."""
    k = 0; t0 = 1.3 + 0.37 * (seed % 5)
    while t0 < t - 0.6:
        k += 1; t0 += 3.3 + 2.3 * (math.sin(k * 12.9898 + seed * 3.1) * 0.5 + 0.5)
    v = 1.0
    for b in (t0, t0 - 0.0) if k % 4 != 3 else (t0, t0 + 0.34):
        d = t - b
        if 0 <= d < 0.07: v = min(v, 1 - d / 0.07)
        elif 0.07 <= d < 0.20: v = min(v, (d - 0.07) / 0.13)
    return max(0.0, v)


def _relight(c, R, light, half, centre=0.0, vertical=False):
    """the scene's light on a finished figure layer: the tint MULTIPLIES the figure (so dark stays dark and colours stay
    themselves), and the flashlight beam lifts a soft band of it back to full colour with a warm cast"""
    ta = max(0.0, min(1.0, light.tint_a)); tc = tuple(lerp(255.0, v, ta) for v in light.tint)
    C_ = lambda col: skia.Color(int(col[0]), int(col[1]), int(col[2]), 255)
    if light.beam > 0.004:
        bx = centre + light.beam_x * half; a = light.beam
        warm = tuple(lerp(tc[i], (255, 236, 200)[i], a) for i in range(3))
        # a soft band, drawn as 72 solid strips (a gradient shader over the whole layer is five times slower)
        x0, x1 = R.left(), R.right(); n = 72; w = (x1 - x0) / n
        for i in range(n):
            xm = x0 + (i + 0.5) * w; u = min(1.0, abs(xm - bx) / (half * 1.5)); g = 0.5 + 0.5 * math.cos(math.pi * u)
            col = tuple(lerp(tc[j], warm[j], g) for j in range(3))
            c.drawRect(skia.Rect(x0 + i * w, R.top(), x0 + (i + 1) * w, R.bottom()), skia.Paint(Color=C_(col), BlendMode=skia.BlendMode.kModulate, AntiAlias=False))
    elif ta > 0:
        c.drawRect(R, skia.Paint(Color=C_(tc), BlendMode=skia.BlendMode.kModulate))


def stroke(c, pts, w, col, a=255):
    p = skia.Path(); p.moveTo(*pts[0])
    if len(pts) == 2: p.lineTo(*pts[1])
    elif len(pts) == 3: p.quadTo(*pts[1], *pts[2])
    else: p.cubicTo(*pts[1], *pts[2], *pts[3])
    c.drawPath(p, SP(col, w, a))


def polyp(pts, r=0.0):
    p = skia.Path(); p.addPoly([skia.Point(*q) for q in pts], True)
    if r > 0:
        pe = skia.Paint(AntiAlias=True, PathEffect=skia.CornerPathEffect.Make(r)); dst = skia.Path()
        if pe.getFillPath(p, dst) and not dst.isEmpty(): return dst
    return p


def leaf(a, m, b, w):
    """a tapered strand from a to b bulging through m, w wide in the middle (a filled shape, not a stroke)"""
    dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1; n = (-dy / d * w, dx / d * w)
    p = skia.Path(); p.moveTo(*a); p.quadTo(m[0] + n[0], m[1] + n[1], *b); p.quadTo(m[0] - n[0], m[1] - n[1], *a); p.close(); return p


def limb(pts, ws):
    """one smooth closed outline round a centre line through pts with the widths ws"""
    L, R = [], []
    for i, (p, w) in enumerate(zip(pts, ws)):
        a = pts[max(i - 1, 0)]; b = pts[min(i + 1, len(pts) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1; nx, ny = -dy / d, dx / d
        L.append((p[0] + nx * w / 2, p[1] + ny * w / 2)); R.append((p[0] - nx * w / 2, p[1] - ny * w / 2))
    return smooth_closed(L + R[::-1])


def _sym(right):
    """a closed outline from its screen right half listed top to bottom (points on x = 0 are not doubled)"""
    left = [(-x, y) for (x, y) in right[::-1] if abs(x) > 1e-6]
    return right + left


# ------------------------------------------------------------------------------------------------ the head (sheet units)
# the sheet's hair silhouette: 60 points sampled off the front head (crop origin 198.4, 162.5 = between the eyes)
_HAIR_RAW = [(130, 40), (126, 47), (128, 62), (119, 62), (110, 68), (126, 70), (112, 81), (107, 90), (104, 106), (111, 102), (107, 122), (100, 129), (103, 132),
             (110, 132), (114, 152), (122, 154), (129, 181), (132, 133), (144, 115), (147, 98), (150, 95), (174, 92), (190, 94), (215, 117), (225, 121), (238, 121),
             (223, 115), (219, 104), (210, 107), (202, 97), (210, 89), (222, 102), (247, 114), (253, 127), (256, 125), (257, 117), (260, 118), (266, 138), (268, 181),
             (274, 156), (283, 151), (286, 133), (292, 138), (292, 124), (287, 114), (295, 114), (295, 105), (286, 91), (278, 61), (268, 52), (245, 42), (251, 34),
             (251, 29), (238, 36), (224, 37), (186, 26), (166, 27), (152, 33), (143, 41), (135, 59)]
HAIR_PTS = [(x - 198.4, y - 162.5) for (x, y) in _HAIR_RAW]
# the fringe's small gaps on the sheet (skin showing between strands) are closed here: one solid fringe edge reads cleaner
_FRINGE_FILL = [(-50, -66), (-24, -70), (-6, -68), (16, -48), (40, -41), (52, -46), (56, -36), (62, -26), (68, -30), (66, -52), (50, -68), (20, -84), (-20, -90), (-52, -80)]
_BURN_R = [(72, -44), (60, -40), (59.5, -6), (62, 16), (66, 23), (71, 16)]                                 # the sideburn down to the ear (the sheet's, widened to the face edge)
FACE_R = [(0, -112), (46, -104), (63, -62), (66.5, -10), (66, 30), (63, 52), (58, 72), (49, 89), (36, 103), (19, 113), (0, 117)]
NECK_R = [(0, 36), (46, 40), (49, 70), (49, 112), (53, 127), (62, 138), (50, 151), (27, 162), (0, 166)]
STUB_IN_R = [(0, -140), (90, -140), (90, 28), (66, 34), (52, 47), (40, 57), (22, 55), (0, 53)]      # clear skin: everything above the line ear, cheek, moustache
MOUTH_WIN_R = [(0, 62), (22, 64.5), (30.5, 73), (28, 86), (15, 95), (6, 91), (0, 88.5)]             # the clear skin round the lips (the soul patch notches it from below)


def _head_pts(e, pts, jaw=True):
    """a turn slides the lower face further than the brow and narrows the far cheek; tipping the head back shortens the
    face (the chin comes up and forward toward the viewer's eye line)"""
    fx = YAW * e.yaw; out = []
    for (x, y) in pts:
        k = 0.15 + 0.6 * max(0.0, min(1.0, (y + 70) / 190.0))
        nx = x * (1 - 0.055 * e.yaw * (1 if x > 0 else -1)) + fx * k
        ny = y - (9.0 * e.back * max(0.0, (y - 20) / 97.0) if jaw else 0.0)
        out.append((nx, ny))
    return out


def face_path(e):
    return smooth_closed(_head_pts(e, _sym(FACE_R)))


def hair_path(e):
    hs = YAW * e.yaw * 0.32; k = 1 - 0.05 * e.back
    main = polyp([(x + hs * (1.0 if y < -20 else 0.5), y * k) for (x, y) in HAIR_PTS], 2.6)
    main = op(main, polyp([(x + hs, y * k) for (x, y) in _FRINGE_FILL], 2.0))
    for sx in (-1, 1): main = op(main, polyp([(sx * x + hs * 0.5, y) for (x, y) in _BURN_R], 2.0))
    return main


def neck_path(br=0.0, M=None):
    """the neck from inside the skull to inside the collar; its top follows the head (M), its base stays in the collar"""
    u = -2.0 * br; pts = []
    for (x, y) in _sym(NECK_R):
        q = (x, y + (u if y > 120 else 0.0))
        if M is not None:
            k = max(0.0, min(1.0, (127.0 - y) / 60.0)); m = tuple(M.mapXY(x, y)); q = (lerp(q[0], m[0], k), lerp(q[1], m[1], k))
        pts.append(q)
    return smooth_closed(pts)


def ear_path(e, sx):
    fx = YAW * e.yaw
    ew = 12.0 * (1 - 0.4 * max(0.0, e.yaw * sx)); x0 = sx * (73.0 - 5.5 * e.yaw * sx) + fx * 0.2
    return smooth_closed([(x0 - sx * ew * 0.2, -8), (x0 + sx * ew * 0.72, -6), (x0 + sx * ew, 8), (x0 + sx * ew * 0.9, 24), (x0 + sx * ew * 0.45, 39), (x0 - sx * ew * 0.4, 42), (x0 - sx * ew, 20)])


def _eye(c, e, sx, fx, fy):
    """one almond eye as on the sheet: a white, a large dark brown iris, a heavy upper lid line. sx = -1 screen left."""
    ex, ey = fx + sx * 34.0, fy
    hw, hh, ir = 17.5, 9.2, 8.8
    lid = max(0.0, e.lid) * (1 - 0.16 * max(0.0, e.smile))
    lk = e.look
    up = hh * (0.42 + 0.58 * min(1.25, lid)) * (1 - 0.30 * max(0.0, lk[1])) * (1 + 0.12 * max(0.0, -lk[1]))    # the upper lid follows the gaze
    lo = hh * (0.62 + 0.10 * max(0.0, lk[1]) - 0.22 * max(0.0, e.smile))
    if lid < 0.12:                                             # shut: one firm lash line
        stroke(c, [(ex - hw, ey + 2.0), (ex, ey + 5.2), (ex + hw, ey + 2.0)], 3.2, HAIR_DK)
        return
    up *= min(1.0, lid / 0.36) if lid < 0.36 else 1.0
    inn, out = ex - sx * hw * 0.96, ex + sx * hw
    eye = skia.Path(); eye.moveTo(inn, ey + 2.4)
    eye.cubicTo(inn + sx * hw * 0.45, ey - up * 1.18, out - sx * hw * 0.62, ey - up * 1.24, out, ey + 0.2)
    eye.cubicTo(out - sx * hw * 0.5, ey + lo * 1.1, inn + sx * hw * 0.55, ey + lo * 1.25, inn, ey + 2.4); eye.close()
    c.drawPath(eye, P(EYE_W))
    c.save(); c.clipPath(eye, skia.ClipOp.kIntersect, True)
    ix = ex + lk[0] * (hw - ir * 0.72) + e.yaw * 1.2; iy = ey + lk[1] * hh * 0.62 - 0.4
    c.drawCircle(ix, iy, ir, P(IRIS)); c.drawCircle(ix, iy, ir * 0.5, P(PUPIL))
    c.drawCircle(ix - 3.0, iy - 3.2, 1.9, P((255, 250, 240), 235))
    c.drawRect(skia.Rect(ex - hw - 2, ey - up - 3, ex + hw + 2, ey - up + 2.6), P((120, 80, 70), 80))          # the lid's shadow on the eye
    c.restore()
    lp = skia.Path(); lp.moveTo(inn - sx * 0.5, ey + 2.6)
    lp.cubicTo(inn + sx * hw * 0.45, ey - up * 1.18, out - sx * hw * 0.62, ey - up * 1.24, out + sx * 1.6, ey + 0.4)
    c.drawPath(lp, SP(HAIR_DK, 3.3))
    if lid < 0.7 or lk[1] > 0.5:                               # a lowered lid shows its skin and the crease above it
        k = min(1.0, max((0.7 - lid) / 0.3, (lk[1] - 0.5) / 0.4))
        stroke(c, [(inn + sx * 4, ey - hh * 1.15), (ex, ey - hh * 1.7), (out - sx * 2, ey - hh * 1.0)], 1.5, SKIN_DK, 130 * k)


def _brow(c, e, sx, fx, fy):
    """thick, softly arched, as on the sheet (inner end x = 12, outer end x = 58, 9 thick). Worry lifts the inner ends."""
    w = e.worry
    inn = (fx + sx * (12.0 - 1.5 * w), fy - 17.0 - 5.0 * e.brow - 9.5 * w)
    mid = (fx + sx * 37.0, fy - 25.5 - 8.5 * e.brow - 2.0 * w)
    out = (fx + sx * 59.0, fy - 11.5 - 4.0 * e.brow + 4.0 * w)
    bp = skia.Path(); bp.moveTo(inn[0], inn[1] - 4.6); bp.quadTo(mid[0], mid[1] - 4.8, out[0], out[1] - 1.2)
    bp.lineTo(out[0] + sx * 0.5, out[1] + 1.6); bp.quadTo(mid[0], mid[1] + 5.0, inn[0], inn[1] + 4.8); bp.close()
    c.drawPath(bp, P(HAIR_DK)); c.drawPath(bp, SP(HAIR_DK, 1.4))


def _mouth(c, e, fx, fy):
    mx, my = fx * 1.1, 70.0 + fy
    sm = e.smile; w = 25.0 + 4.0 * max(0.0, sm) - 2.0 * max(0.0, -sm)
    cy = my - 5.5 * sm                                         # the corners lift in a smile and drop when he is low
    o = 9.0 * e.talk                                           # how far the lips part
    dip = my + 1.6 + 2.8 * max(0.0, sm)
    if o > 0.7:
        inner = skia.Path(); inner.moveTo(mx - w * 0.86, cy + 0.6); inner.cubicTo(mx - w * 0.4, my - 2.4, mx + w * 0.4, my - 2.4, mx + w * 0.86, cy + 0.6)
        inner.cubicTo(mx + w * 0.5, dip + o * 1.5, mx - w * 0.5, dip + o * 1.5, mx - w * 0.86, cy + 0.6); inner.close()
        c.drawPath(inner, P((92, 40, 36)))
        c.save(); c.clipPath(inner, skia.ClipOp.kIntersect, True)
        c.drawRect(skia.Rect(mx - w, my - 5, mx + w, my + 0.6 + min(o * 0.42, 3.6)), P((246, 240, 230), 255 * min(1.0, max(0.0, (o - 1.6) / 2.4))))
        c.restore()
    # the upper lip: the sheet's dark line with its soft M, a little thicker in the middle
    up = skia.Path(); up.moveTo(mx - w, cy); up.cubicTo(mx - w * 0.55, my - 2.6, mx - w * 0.2, my - 3.4, mx, my - 1.3)
    up.cubicTo(mx + w * 0.2, my - 3.4, mx + w * 0.55, my - 2.6, mx + w, cy)
    up.cubicTo(mx + w * 0.5, dip + 0.6, mx - w * 0.5, dip + 0.6, mx - w, cy); up.close()
    c.drawPath(up, P(LIP)); c.drawPath(up, SP(LIP, 1.5))
    ly = my + 13.0 + o * 1.25 + 1.5 * max(0.0, sm)             # the shadow under the lower lip
    stroke(c, [(mx - 11.5, ly - 1.4 * sm), (mx, ly + 3.2), (mx + 11.5, ly - 1.4 * sm)], 2.8, SKIN_DK, 215)
    if sm > 0.25:                                              # the soft folds of a smile, and the cheeks lift
        for sx in (-1, 1): stroke(c, [(mx + sx * (w + 5), cy - 8), (mx + sx * (w + 9.5), cy - 1), (mx + sx * (w + 6), cy + 6)], 2.0, SKIN_DK, 210 * min(1.0, sm * 1.5))
    elif sm < -0.3:                                            # the corners pulled down
        for sx in (-1, 1): stroke(c, [(mx + sx * (w + 1), cy + 1), (mx + sx * (w + 3.5), cy + 4.5)], 1.8, SKIN_DK, 200 * min(1.0, -sm * 1.5))


def _stubble(c, e, face, fx, fy):
    """flat, as on the sheet: from the ears down the jaw, across the top lip, with clear skin round the mouth"""
    inner = smooth_closed(_head_pts(e, _sym(STUB_IN_R), jaw=False))
    win = smooth_closed([(x + fx * 1.1, y + fy) for (x, y) in _sym(MOUTH_WIN_R)])
    band = op(op(face, inner, skia.PathOp.kDifference_PathOp), win, skia.PathOp.kDifference_PathOp)
    c.drawPath(band, P(STUB))
    return band


def draw_head(c, e, key=(-0.75, -0.55), shade_a=1.0):
    """Sam's head from the front in sheet units (origin between the eyes at rest): ears, face, stubble, features, hair."""
    fx = YAW * e.yaw; fy = -5.0 * e.back                      # tipped back, the features ride up the face a little
    kx = -1 if key[0] < 0 else 1                              # the lit side
    face = face_path(e)
    for sx in (-1, 1):                                        # ears (the far one tucks in on a turn)
        c.drawPath(ear_path(e, sx), P(SKIN))
        ew = 12.0 * (1 - 0.4 * max(0.0, e.yaw * sx)); x0 = sx * (73.0 - 5.5 * e.yaw * sx) + fx * 0.2
        c.drawPath(leaf((x0 + sx * ew * 0.35, 1), (x0 + sx * ew * 0.5, 15), (x0 + sx * ew * 0.0, 29), 3.0), P(SKIN_DK, 170))
    c.drawPath(face, P(SKIN))
    c.save(); c.clipPath(face, skia.ClipOp.kIntersect, True)
    hp = hair_path(e)
    q = skia.Path(hp); q.offset(0, 6.5); c.drawPath(q, P(SKIN_SH, 235))                                   # the fringe's shadow on the forehead (the sheet's darker edge)
    band = _stubble(c, e, face, fx, fy)
    if shade_a > 0:                                           # ONE shade band on the side of the face away from the light
        q = skia.Path(face); q.offset(kx * 11.0, -3.0)
        c.drawPath(op(face, q, skia.PathOp.kDifference_PathOp), P(SKIN_DK, 105 * shade_a))
    for sx in (-1, 1):
        if e.smile > 0.2: c.drawOval(skia.Rect(fx + sx * 44 - 15, 34 + fy - 3 * e.smile, fx + sx * 44 + 15, 52 + fy - 3 * e.smile), P((226, 140, 110), 70 * e.smile))
    c.restore()
    for sx in (-1, 1):
        _brow(c, e, sx, fx, fy)
        _eye(c, e, sx, fx, fy)
        if e.tired > 0.05:                                    # the bags of a bad night
            ex = fx + sx * 34.0
            stroke(c, [(ex - sx * 12, 12.5 + fy), (ex + sx * 1, 18.0 + fy), (ex + sx * 14, 12.0 + fy)], 1.8, SKIN_DK, 120 * e.tired)
    if e.worry > 0.3:                                         # the crease between the brows, and one line on the open part of the forehead
        k = min(1.0, (e.worry - 0.3) / 0.5)
        stroke(c, [(fx - 3.5, -31 + fy - 6 * e.worry), (fx - 2.0, -24 + fy - 4 * e.worry), (fx - 4.0, -17 + fy - 3 * e.worry)], 1.9, SKIN_DK, 220 * k)
        stroke(c, [(fx + 4.5, -30 + fy - 6 * e.worry), (fx + 3.4, -24 + fy - 4 * e.worry), (fx + 5.0, -18 + fy - 3 * e.worry)], 1.7, SKIN_DK, 170 * k)
        stroke(c, [(fx - 40, -44 + fy), (fx - 22, -48.5 + fy), (fx - 5, -45 + fy)], 1.7, SKIN_DK, 150 * k)
    # the nose: its side plane in shade away from the light, and the base with both wings (one line, as on the sheet)
    nx = fx * 1.35; ny = fy * 1.5
    sd = -kx
    c.drawPath(leaf((nx + sd * 7.5, -9 + ny), (nx + sd * 11.5, 12 + ny), (nx + sd * 10.0, 31 + ny), 2.6), P(SKIN_DK, 200))
    nb = skia.Path(); nb.moveTo(nx - 16.5, 39 + ny); nb.cubicTo(nx - 19.5, 47 + ny, nx - 11, 50 + ny, nx - 7.5, 46.5 + ny)
    nb.quadTo(nx, 53.5 + ny, nx + 7.5, 46.5 + ny); nb.cubicTo(nx + 11, 50 + ny, nx + 19.5, 47 + ny, nx + 16.5, 39 + ny)
    c.drawPath(nb, SP(SKIN_DK, 3.3))
    if e.back > 0.3:                                          # head back: the nostrils begin to show
        for sx in (-1, 1): c.drawOval(skia.Rect(nx + sx * 7.5 - 3.4, 44.5 + ny, nx + sx * 7.5 + 3.4, 48.5 + ny), P(SKIN_DK, 200 * min(1.0, (e.back - 0.3) / 0.5)))
    _mouth(c, e, fx, fy * 1.6)
    c.drawPath(hp, P(HAIR))
    c.save(); c.clipPath(hp, skia.ClipOp.kIntersect, True)
    hs = YAW * e.yaw * 0.32
    for a, m, b, w, al in (((-48 + hs, -76), (-14 + hs, -108), (30 + hs, -84), 4.2, 255), ((30 + hs, -84), (48 + hs, -72), (60 + hs, -84), 3.4, 255),
                           ((-46 + hs, -60), (-22 + hs, -92), (14 + hs, -74), 3.2, 230), ((24 + hs, -122), (44 + hs, -112), (58 + hs, -120), 3.0, 230),
                           ((62 + hs, -62), (76 + hs, -48), (78 + hs, -28), 3.0, 230), ((-78 + hs, -52), (-66 + hs, -62), (-52 + hs, -64), 2.6, 200)):
        c.drawPath(leaf(a, m, b, w), P(HAIR_HI, al))
    c.drawPath(leaf((-52 + hs, -70), (-14 + hs, -98), (6 + hs, -66), 5.5), P(HAIR_DK, 255))                # the dark hollow under the fringe's wave
    if shade_a > 0:
        q = skia.Path(hp); q.offset(kx * 10.0, -4.0)
        c.drawPath(op(hp, q, skia.PathOp.kDifference_PathOp), P(HAIR_DK, 150 * shade_a))
    c.restore()
    return face, hp


# ------------------------------------------------------------------------------------------------ the bust (sheet units)
SHELL_R = [(0, 74), (52, 80), (95, 95), (107, 110), (111, 127), (117, 142), (150, 158), (198, 182), (232, 210), (251, 252), (257, 330), (256, 450), (250, 760)]
LINING_R = [(0, 76), (50, 83), (92, 99), (101, 116), (99, 136), (72, 144), (0, 150)]


def shell_path(br=0.0):
    u = -2.6 * br
    pts = []
    for (x, y) in _sym(SHELL_R):
        k = 1.0 if 130 < y < 300 else (0.6 if y <= 130 else 0.0)                                             # a breath lifts the shoulders and the hood on them
        pts.append((x * (1 + 0.006 * br * (1 if y > 150 else 0)), y + u * k))
    return smooth_closed(pts)


def draw_bust(c, e, br=0.0, key=(-0.75, -0.55), shade_a=1.0, face=None, M=None):
    """the shell (hood down round the neck, shoulders, upper arms as ONE shape), the t shirt, the neck from inside the skull
    to inside the collar. Returns (shell, neck)."""
    u = -2.6 * br; kx = -1 if key[0] < 0 else 1
    shell = shell_path(br)
    c.drawPath(shell, P(SHELL))
    c.save(); c.clipPath(shell, skia.ClipOp.kIntersect, True)
    if shade_a > 0:
        q = skia.Path(shell); q.offset(kx * 22.0, -8.0)
        c.drawPath(op(shell, q, skia.PathOp.kDifference_PathOp), P(SHELL_SH, 255 * shade_a))
    c.drawPath(smooth_closed([(x, y + u * 0.6) for (x, y) in _sym(LINING_R)]), P(SHELL_DK))                    # the inside of the hood behind his neck
    tee = polyp([(-82, 132 + u), (82, 132 + u), (44, 178 + u), (13, 236 + u * 0.5), (-13, 236 + u * 0.5), (-44, 178 + u)], 3)
    c.drawPath(tee, P(TEE))
    c.restore()
    neck = neck_path(br, M)
    c.drawPath(neck, P(SKIN))
    c.save(); c.clipPath(neck, skia.ClipOp.kIntersect, True)
    q = skia.Path(face if face is not None else face_path(e)); q.offset(0, 17.0 + 5.0 * e.back); c.drawPath(q, P(SKIN_DK))      # the chin's shadow on the neck
    if e.back > 0.05:                                         # head back: the underside of the jaw shows as a band of stubble below the chin
        q2 = skia.Path(face if face is not None else face_path(e)); q2.offset(0, 8.0 * e.back); c.drawPath(q2, P(mix(STUB, SKIN_DK, 0.45)))
    c.restore()
    c.save(); c.clipPath(shell, skia.ClipOp.kIntersect, True)
    for sx in (-1, 1):                                        # the front of the hood lying over the chest, down to the zip
        flap = smooth_closed([(sx * 70, 139 + u), (sx * 96, 126 + u * 0.8), (sx * 122, 140 + u), (sx * 166, 170 + u), (sx * 176, 300), (sx * 176, 800), (sx * 1.0, 800), (sx * 1.0, 300),
                              (sx * 9, 236 + u * 0.5), (sx * 38, 180 + u)])
        c.drawPath(flap, P(SHELL))
        c.save(); c.clipPath(flap, skia.ClipOp.kIntersect, True)
        # the rolled edge of the hood: a fold in shade running from the shoulder notch down toward the zip
        c.drawPath(leaf((sx * 124, 146 + u), (sx * 70, 176 + u), (sx * 24, 252 + u * 0.4), 9.0), P(SHELL_SH if sx == kx else SHELL_DK, 255))
        c.drawPath(leaf((sx * 58, 150 + u), (sx * 36, 182 + u), (sx * 12, 228 + u * 0.5), 3.2), P(SHELL_HI, 200 if sx == kx else 90))    # the lit lip of the hood's edge
        if shade_a > 0 and sx != kx: c.drawRect(skia.Rect(-400, 0, 400, 900), P(SHELL_SH, 90 * shade_a))
        c.restore()
        c.drawPath(leaf((sx * 184, 300), (sx * 178, 500), (sx * 186, 780), 5.0), P(SHELL_SH if sx == kx else SHELL_DK, 230))     # where the arm hangs beside the chest
        c.drawPath(leaf((sx * 182, 318), (sx * 150, 346), (sx * 128, 392), 3.0), P(SHELL_SH if sx == kx else SHELL_DK, 150))     # a fold running in from the arm
        # the drawcord: out of its eyelet on the hood's edge, hanging over the chest
        ex_, ey_ = sx * 37.0, 186.0 + u
        c.drawCircle(ex_, ey_, 3.6, P(SHELL_DK))
        stroke(c, [(ex_, ey_), (ex_ + sx * 1.5, ey_ + 40), (ex_ - sx * 0.5 + 0.8 * math.sin(br * math.pi), 268 + u * 0.3)], 5.2, CORD)
        stroke(c, [(ex_ - sx * 0.5 + 0.8 * math.sin(br * math.pi), 262 + u * 0.3), (ex_ - sx * 0.5 + 0.8 * math.sin(br * math.pi), 276 + u * 0.3)], 6.4, CORD_SH)
    stroke(c, [(0, 238 + u * 0.5), (0, 800)], 3.0, SHELL_DK, 255)                                             # the zip
    stroke(c, [(-3.2, 244 + u * 0.5), (-3.2, 800)], 1.6, SHELL_HI, 120)
    c.restore()
    return shell, neck


def _head_matrix(e, br):
    M = skia.Matrix(); M.setRotate(e.tilt, 0, 96); M.postTranslate(0, -1.1 * br - 5.0 * e.back)
    return M


def draw_sam(c, cx, cy, s, e=None, light=None, t=0.0, auto_blink=True, br=None):
    """Sam from the front. (cx, cy): the screen point between his eyes (at rest); s: px per sheet unit (S_CLOSE, S_MED).
    t drives the breath and the blinks (auto_blink=False to drive e.lid yourself). Returns the anchors in screen px."""
    e = e or LOOKS['neutral']; light = light or DAY
    if br is None: br = breath(t)
    if auto_blink:
        b = blink_at(t)
        if b < 1.0: e = mix_e(e, E(**dict(e.__dict__, lid=e.lid * b)), 1.0)
    key = light.key; kx = -1 if key[0] < 0 else 1
    M = _head_matrix(e, br)
    c.save(); c.translate(cx, cy); c.scale(s, s)
    R = skia.Rect(-420, -230, 420, 800)
    c.saveLayer(R, None)
    face0 = face_path(e); facew = skia.Path(); face0.transform(M, facew)
    shell, neck = draw_bust(c, e, br, key, light.shade_a, face=facew, M=M)
    c.save(); c.concat(M); face, hair = draw_head(c, e, key, light.shade_a); c.restore()
    _relight(c, R, light, 190.0)
    if light.rim_a > 0:                                       # ONE thin rim on the lit side of the outer silhouette
        hairw = skia.Path(); hair.transform(M, hairw)
        sil = op(op(op(shell, neck), facew), hairw)
        for sx in (-1, 1):
            earw = skia.Path(); ear_path(e, sx).transform(M, earw); sil = op(sil, earw)
        rim = diffp(sil, (-kx * 2.4, 2.0))
        k = 0.32 * light.rim_a                                 # a colour dodge: every material brightens in its own colour (no grey outline on dark hair)
        c.drawPath(rim, skia.Paint(AntiAlias=True, Color=skia.Color(int(light.rim[0] * k), int(light.rim[1] * k), int(light.rim[2] * k), 255), BlendMode=skia.BlendMode.kColorDodge))
    c.restore()
    c.restore()
    T = lambda x, y: (cx + s * x, cy + s * y)
    hm = lambda x, y: T(*M.mapXY(x, y))
    fx = YAW * e.yaw
    return dict(eyes=hm(fx, -5.0 * e.back), eye_l=hm(fx - 34, -5.0 * e.back), eye_r=hm(fx + 34, -5.0 * e.back), chin=hm(fx * 0.75, 117 - 9 * e.back), hair_top=hm(0, -136),
                neck=T(0, 120), collar=T(0, 166 - 2.6 * br), chest=T(0, 300), shoulder_l=T(-232, 210 - 2.6 * br), shoulder_r=T(232, 210 - 2.6 * br), lens=T(0, 140))


def sam_close(c, e=None, light=None, t=0.0, cx=960.0, cy=470.0, **kw):
    """the close shot: his head about 620 px tall, the frame cutting through the chest"""
    return draw_sam(c, cx, cy, S_CLOSE, e, light, t, **kw)


def sam_medium(c, e=None, light=None, t=0.0, cx=960.0, cy=420.0, **kw):
    """the medium close shot: his head about 380 px tall, head, shoulders and upper chest"""
    return draw_sam(c, cx, cy, S_MED, e, light, t, **kw)


# ------------------------------------------------------------------------------------------------ hands from straight above (the inserts)
H_SKIN = dict(skin=SKIN, shade=SKIN_SH, hi=mix(SKIN, SKIN_HI, 0.6))            # the back of his hand
H_PALM = dict(skin=PALM, shade=PALM_SH, hi=PALM_HI)                            # the palm side is a little lighter
S_HAND = 4.3                                                                   # at this scale a hand is as long as his face in the close shot
CUP = (0.16, 0.17, 0.2, 0.24, 0.3)                                             # palm up, relaxed and a little cupped
FLAT_ON = (0.08, 0.05, 0.04, 0.06, 0.09)                                       # palm down on bark, fingers nearly straight


def finger_bends(cu):
    """the three joint bends (degrees: base, middle, tip) the hand model draws for a curl"""
    b1 = min(1.0, cu * 1.6); b2 = min(1.0, max(0.0, cu * 1.5 - 0.15)); b3 = min(1.0, max(0.0, cu * 1.5 - 0.3))
    return 62.0 * b1, 60.0 * b2, 70.0 * b3


def finger_tip(i, cu, spread, back=3.0):
    """the pad of finger i (0 = index .. 3 = little) in hand units (u along the hand, v across), from the model's geometry"""
    v, u, L, w = BH.FINGERS[i]; aa = math.radians(BH.SPLAY[i] * spread)
    b1 = min(1.0, cu * 1.6); b2 = min(1.0, max(0.0, cu * 1.5 - 0.15)); b3 = min(1.0, max(0.0, cu * 1.5 - 0.3))
    l1 = L * 0.46 * math.cos(math.radians(62 * b1)); l2 = L * 0.30 * math.cos(math.radians(80 * b1 + 60 * b2) * 0.62); l3 = L * 0.24 * math.cos(math.radians(70 * (b1 + b2 + b3) / 3))
    return (u - 4 + (l1 + 4) * math.cos(aa) + (l2 + l3 - back) * math.cos(aa * 1.15), v + (l1 + 4) * math.sin(aa) + (l2 + l3 - back) * math.sin(aa * 1.15))


def thumb_tip(cu):
    a1 = math.radians(lerp(52, 12, cu)); a2 = a1 - math.radians(lerp(8, 70, cu))
    return (12.0 + 24.0 * math.cos(a1) + 18.0 * math.cos(a2), 19.0 + 24.0 * math.sin(a1) + 18.0 * math.sin(a2))


def hand_pt(wrist, ang, side, s, uv):
    ca, sa = math.cos(ang), math.sin(ang)
    return (wrist[0] + s * (uv[0] * ca - uv[1] * side * sa), wrist[1] + s * (uv[0] * sa + uv[1] * side * ca))


def settle(t, t0=0.6, amt=1.0):
    """a small finger settle: the fingers ease open a touch once at t0, then keep a very slow drift"""
    d = t - t0
    one = 0.0 if d < 0 else math.exp(-d * 2.2) * math.sin(d * 5.0) * 0.5
    return amt * (one + 0.12 * math.sin(t * 0.9 + 1.0))


_PALM_UV = [(-8, -15), (10, -19), (30, -22), (44, -21), (52, -10), (54, 4), (52, 16), (44, 23), (26, 24), (10, 19), (-8, 15)]     # the hand model's palm outline
_SH_SURF = {}


def _shadow(c, draw, B, sig, off, a):
    """one soft shadow, drawn and blurred SMALL, then scaled up (a blur this wide is slow at full size)"""
    k = 0.2; w = int(B.width() * k) + 2; h = int(B.height() * k) + 2
    if w < 4 or h < 4: return
    S = _SH_SURF.get((w, h))
    if S is None:
        if len(_SH_SURF) > 6: _SH_SURF.clear()
        S = _SH_SURF[(w, h)] = (skia.Surface(w, h), skia.Surface(w, h))
    cc = S[0].getCanvas(); cc.clear(0)
    cc.save(); cc.scale(k, k); cc.translate(-B.left() + off[0], -B.top() + off[1]); draw(cc); cc.restore()
    c2 = S[1].getCanvas(); c2.clear(0)
    c2.drawImage(S[0].makeImageSnapshot(), 0, 0, skia.SamplingOptions(), skia.Paint(ImageFilter=skia.ImageFilters.Blur(sig * k, sig * k)))
    c.save(); c.translate(B.left(), B.top()); c.scale(1 / k, 1 / k)
    c.drawImage(S[1].makeImageSnapshot(), 0, 0, skia.SamplingOptions(skia.FilterMode.kLinear), skia.Paint(Color=skia.Color(255, 255, 255, int(a))))
    c.restore()


def sam_hand(c, wrist, ang, side, s=S_HAND, curls=CUP, spread=0.34, palm=True, light=None, hgt=0.0, fore=1500.0, bend=0.0, shadow=(22, 26, 20), shadow_a=150):
    """ONE of Sam's hands from straight above with its wrist, the rust cuff and the forearm running out of frame.
    wrist: screen point of the wrist; ang: the direction the fingers point (radians); side: +1 puts the thumb clockwise.
    palm=True shows the palm (palm up), False the back of the hand (palm down). hgt 0..1: how far above the surface it is
    (the soft shadow spreads and slides away). bend: the forearm leaves at this angle (degrees) off the hand's line, as a
    wrist can (limits: 20 toward the thumb, 35 toward the little finger). Returns the anchors in screen px.
    The hand itself is bhands.hand; on the palm side its palm surface is repainted here (same outline) with the three
    creases and the two pads, because the model's own palm marks are made for small hands."""
    light = light or DAY
    wx, wy = wrist; ca, sa = math.cos(ang), math.sin(ang); n = (-sa * side, ca * side)
    fa = ang + math.radians(bend)
    fca, fsa = math.cos(fa), math.sin(fa); fn = (-fsa, fca)
    at_ = lambda d, o=0.0: (wx - fca * d * s + fn[0] * o * s, wy - fsa * d * s + fn[1] * o * s)
    hp = lambda uv: hand_pt(wrist, ang, side, s, uv)
    wristp = limb([hp((14, 0)), hp((1, 0)), at_(12), at_(36)], [30 * s, 34.5 * s, 34.5 * s, 37 * s])
    sleeve = limb([at_(30), at_(38), at_(66), at_(150), at_(fore / s)], [50 * s, 54 * s, 60 * s, 72 * s, 86 * s])
    cq = lambda d, o: at_(d, o)
    cuff = polyp([cq(19, -26.5), cq(19, 26.5), cq(38, 30), cq(38, -30)], 3.0 * s)
    xs = [wx + ca * 112 * s, wx - ca * 70 * s, at_(fore / s)[0]]; ys = [wy + sa * 112 * s, wy - sa * 70 * s, at_(fore / s)[1]]
    B = skia.Rect(min(xs) - 70 * s, min(ys) - 70 * s, max(xs) + 80 * s, max(ys) + 80 * s); B.intersect(skia.Rect(-80, -80, 2000, 1160))
    kx, ky = light.key
    bl = (-kx, -ky)                                            # the hand model's light vector points the way the light travels
    # ---- one soft shadow of the whole hand and arm: close and tight when it rests, wider and further when it is lifted
    if shadow_a > 0:
        def sh_(cc):
            BH.hand(cc, (wx, wy), ang, side=side, s=s, curls=curls, spread=spread, skin=shadow, shade=shadow, hi=shadow, shadow=False, creases=False)
            cc.drawPath(wristp, P(shadow)); cc.drawPath(sleeve, P(shadow)); cc.drawPath(cuff, P(shadow))
        _shadow(c, sh_, B, 7.0 + 18.0 * hgt, (-kx * (10 + 46 * hgt), -ky * (14 + 60 * hgt)), shadow_a * (1 - 0.35 * hgt))
    c.saveLayer(B, None)
    hk = dict(H_PALM if palm else H_SKIN)
    d = (bl[0] * 5 * s ** 0.5, bl[1] * 5 * s ** 0.5)
    def wrist_(body):
        """the wrist and the heel of the hand as ONE surface: flat skin, the one shade band on the side away from the light"""
        c.drawPath(wristp, P(hk['skin']))
        c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
        q = skia.Path(body); q.offset(-d[0], -d[1]); c.drawPath(op(body, q, skia.PathOp.kDifference_PathOp), P(hk['shade']))
        c.restore()
    if not palm:
        wrist_(wristp)                                                                                    # palm down: the wrist runs under the back of the hand
        BH.hand(c, (wx, wy), ang, side=side, s=s, curls=curls, spread=spread, nails=True, shadow=False, palm=False, light=bl, **hk)
        c.save(); c.clipPath(wristp, skia.ClipOp.kIntersect, True)                                        # and the back of the hand fades into it (no hard heel edge)
        c.drawPath(smooth_closed([hp(q) for q in ((-10, -13.5), (6, -15.5), (10, 0), (6, 15.5), (-10, 13.5))]), P(hk['skin']))
        c.restore()
    else:
        BH.hand(c, (wx, wy), ang, side=side, s=s, curls=curls, spread=spread, nails=False, shadow=False, palm=True, light=bl, **hk)
        pp = smooth_closed([hp(q) for q in _PALM_UV])
        q = skia.Path(pp); q.offset(d[0] * 0.7, d[1] * 0.7); cover = op(pp, q, skia.PathOp.kIntersect_PathOp)   # keep the model's rim on the lit edge
        c.drawPath(cover, P(hk['skin']))
        body = op(cover, wristp)
        wrist_(body)
        c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
        c.drawPath(smooth_closed([hp(q) for q in ((0, 15), (14, 20), (29, 19), (33, 10), (24, 4), (10, 3), (0, 6))]), P(hk['hi'], 45))     # the ball of the thumb, one tone lighter
        cw = max(1.5, 0.5 * s); cc_ = mix(hk['shade'], SKIN_DK, 0.35)
        for q0, q1, q2, q3, w_, a_ in (((41, 21), (33, 8), (35, -8), (42, -21), 1.0, 200),                 # the crease under the fingers
                                       ((33, 23), (24, 10), (22, -6), (28, -19), 0.9, 170),                # the middle crease
                                       ((30, 23), (22, 12), (8, 6), (-4, 5), 1.0, 200)):                   # the crease round the ball of the thumb
            stroke(c, [hp(q0), hp(q1), hp(q2), hp(q3)], cw * w_, cc_, a_)
        for dd, a_ in ((-7.0, 170), (-11.5, 100)):                                                         # the creases where the wrist bends
            stroke(c, [hp((dd, 14.5)), hp((dd - 2.0, 0)), hp((dd, -14.5))], max(1.4, 0.45 * s), cc_, a_)
        c.restore()
    c.drawPath(sleeve, P(SHELL))
    c.save(); c.clipPath(sleeve, skia.ClipOp.kIntersect, True)
    q = skia.Path(sleeve); q.offset(kx * 6.0 * s, ky * 2.0 * s); c.drawPath(op(sleeve, q, skia.PathOp.kDifference_PathOp), P(SHELL_SH))
    c.drawPath(leaf(at_(44, -18), at_(88, -8), at_(150, -14), 3.6 * s), P(SHELL_SH, 110))                  # one broad soft fold along the forearm
    c.drawPath(leaf(at_(46, 20), at_(70, 15), at_(110, 22), 1.6 * s), P(SHELL_HI, 110))
    c.restore()
    c.drawPath(cuff, P(mix(SHELL, SHELL_SH, 0.75)))                                                       # the cuff: a firmer band one tone darker, its edge lit
    c.save(); c.clipPath(cuff, skia.ClipOp.kIntersect, True)
    q = skia.Path(cuff); q.offset(kx * 6.0 * s, ky * 1.5 * s); c.drawPath(op(cuff, q, skia.PathOp.kDifference_PathOp), P(SHELL_DK))
    c.drawLine(*cq(31.5, -30), *cq(31.5, 30), SP(SHELL_DK, max(1.2, 0.45 * s), 150))                      # its seam
    c.restore()
    _relight(c, B, light, 150.0 * s, centre=wx + ca * 30 * s)
    c.restore()
    return dict(wrist=wrist, palm=hp((27.0, 1.0)), heel=hp((6.0, 0.0)), thumb=hp(thumb_tip(curls[0])), tips=[hp(finger_tip(i, curls[i + 1], spread)) for i in range(4)],
                knuckles=[hp((BH.FINGERS[i][1], BH.FINGERS[i][0])) for i in range(4)], pt=hp, s=s, ang=ang, side=side, bend=bend, curls=tuple(curls), spread=spread, palm_up=palm)


def _life(t, curls, spread, amt=1.0, phase=0.0):
    """the small life of a resting hand: the fingers settle once and drift a hair with the breath"""
    k = settle(t + phase, amt=amt)
    cur = tuple(max(0.0, min(1.0, v + 0.035 * k * w)) for v, w in zip(curls, (0.5, 1.0, 0.9, 0.8, 0.7)))
    return cur, spread - 0.02 * k


def palm_open(c, t=0.0, palm=(960.0, 520.0), s=S_HAND, ang=-100.0, light=None, cup=1.0, hgt=0.12, life=1.0, **kw):
    """his RIGHT hand, palm up and a little cupped, seen from straight above; the forearm and rust cuff run out of the lower
    edge. palm: where the centre of the palm sits on screen; ang: degrees the fingers point (-90 = straight up the screen).
    Things can rest on it: draw them after this call at the returned anchors ('palm', 'tips', 'thumb', 'heel')."""
    cur, spr = _life(t, tuple(v * (0.55 + 0.45 * cup) for v in CUP), 0.34, life)
    a = math.radians(ang); br = breath(t)
    d = (0.0, 2.2 * (br - 0.5))                                 # the breath lifts and lowers the hand a hair
    w = (palm[0] - s * (27.0 * math.cos(a) - 1.0 * math.sin(a)) + d[0], palm[1] - s * (27.0 * math.sin(a) + 1.0 * math.cos(a)) + d[1])
    return sam_hand(c, w, a, 1, s, cur, spr, palm=True, light=light, hgt=hgt, bend=kw.pop('bend', -8.0), **kw)


def palm_flat_on(c, t=0.0, palm=(960.0, 540.0), s=S_HAND, ang=-82.0, light=None, side=-1, press=1.0, life=1.0, **kw):
    """his RIGHT hand resting palm DOWN on bark, fingers a little spread, seen from straight above (side=-1: the thumb on the
    screen left; side=+1 makes it the left hand). press 0..1: 1 = resting with its weight on the bark (tight shadow)."""
    cur, spr = _life(t, FLAT_ON, 0.62, life * 0.6)
    a = math.radians(ang)
    w = (palm[0] - s * (27.0 * math.cos(a) - 1.0 * side * math.sin(a)), palm[1] - s * (27.0 * math.sin(a) + 1.0 * side * math.cos(a)))
    return sam_hand(c, w, a, side, s, cur, spr, palm=False, light=light, hgt=0.25 * (1 - press), bend=kw.pop('bend', 10.0 * -side), **kw)


def two_palms(c, t=0.0, centre=(960.0, 560.0), s=3.5, gap=14.0, toe=3.0, light=None, hgt=0.1, life=1.0, **kw):
    """both hands palm up side by side (little fingers together, thumbs outside), the forearms coming in from the lower
    edge. centre: the point midway between the two palm centres. Returns dict(l=anchors of the hand on screen left (his
    LEFT hand), r=..., centre=..., rest=(left, right) points a wide thing like a sandwich can lie across)."""
    out = {}
    br = breath(t); dy = 2.0 * (br - 0.5)
    for key, sx in (('l', -1), ('r', 1)):
        cur, spr = _life(t, CUP, 0.3, life, phase=0.7 if sx > 0 else 0.0)
        a = math.radians(-90.0 - sx * toe)
        pc = (centre[0] + sx * (23.0 + gap / 2) * s, centre[1] + dy)
        side = sx
        w = (pc[0] - s * (27.0 * math.cos(a) - 1.0 * side * math.sin(a)), pc[1] - s * (27.0 * math.sin(a) + 1.0 * side * math.cos(a)))
        out[key] = sam_hand(c, w, a, side, s, cur, spr, palm=True, light=light, hgt=hgt, bend=-sx * 12.0, **kw)
    out['centre'] = centre; out['rest'] = (out['l']['palm'], out['r']['palm'])
    return out


# ------------------------------------------------------------------------------------------------ what the gates sample
GATE_T = (0.0, 0.9, 1.7, 2.6, 3.4, 4.1)


def gate_samples():
    """every figure the video uses, alone, as (name, draw(c) -> info). info: dict(kind='sam' | 'hand', joints=[screen points
    that must have no background within 10 px], hands=[anchors])."""
    out = []
    for name, e in LOOKS.items():
        for fr, fn, s, cy in (('close', sam_close, S_CLOSE, 470.0), ('medium', sam_medium, S_MED, 420.0)):
            for L_name, L in (('day', DAY), ('dusk', DUSK.with_(beam=0.8))):
                if L_name == 'dusk' and name != 'relieved': continue
                for t in GATE_T:
                    def d(c, e=e, fn=fn, L=L, t=t, s=s, cy=cy):
                        fn(c, e, L, t); br = breath(t); u = -2.6 * br; M = _head_matrix(e, br)
                        J = [(sx * 46, y) for sx in (-1, 1) for y in (100, 120)] + [(sx * 56, 136 + u) for sx in (-1, 1)] + [(0, 160 + u), (-40, 152 + u), (40, 152 + u)]
                        J += [tuple(M.mapXY(x * 0.8, y)) for (x, y) in ((-49, 92), (49, 92), (0, 110), (-30, 104), (30, 104))]          # where the jaw meets the neck
                        J += [(sx * 72, 142 + u) for sx in (-1, 1)] + [(sx * 96, 126 + u) for sx in (-1, 1)]                       # collar: the hood on the neck and the tee
                        return dict(kind='sam', joints=[(960 + s * x, cy + s * y) for (x, y) in J], hands=[])
                    out.append((f'{name}_{fr}_{L_name}_{t}', d))
    for t in GATE_T:
        def d1(c, t=t):
            A = palm_open(c, t, shadow_a=0); return dict(kind='hand', joints=[A['wrist'], A['heel']], hands=[A])
        def d2(c, t=t):
            A = palm_flat_on(c, t, shadow_a=0); return dict(kind='hand', joints=[A['wrist'], A['heel']], hands=[A])
        def d3(c, t=t):
            A = two_palms(c, t, shadow_a=0); return dict(kind='hands2', joints=[A['l']['wrist'], A['l']['heel'], A['r']['wrist'], A['r']['heel']], hands=[A['l'], A['r']])
        out += [(f'palm_open_{t}', d1), (f'palm_flat_on_{t}', d2), (f'two_palms_{t}', d3)]
    return out
