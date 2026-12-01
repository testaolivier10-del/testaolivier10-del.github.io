"""THE body of yt-ap-03: one three quarter anatomical position figure (traced from ref/figure34.png into vector
paths, cached as a skia.Picture) and glass planes drawn THROUGH it with correct layering.

The figure faces the viewer's left: the BODY's left side is the near side (screen right), its front is toward the
lower left. All "left / right" names below are the body's own left and right.

API
  draw(c, x, y, h, planes=(), a=1.0, rot=0.0, shadow=True)
      (x, y) = the point on the floor between the feet, h = body height in px (head top to soles).
      rot (degrees, clockwise) turns the whole group, planes included, about its centre (x, y - h/2);
      rot=90 lays the body flat on its back, head to the screen right, feet to the left.
      planes: a list of dicts, drawn in list order:
        kind  'sag' | 'fro' | 'tra' | 'obl'
        pos   sag: 0 = midline, + toward the body's left, - toward its right, in fractions of the shoulder width
                   (0.5 = through the tip of the shoulder)
              fro: 0 = through both ears and both shoulders, + toward the front, - toward the back (same unit)
              tra, obl: height fraction, 0 = soles, 1 = top of the head
        a     0..1 opacity of the sheet (default 1)
        grow  0..1 the sheet slides in (default 1): sag from the front toward the back, fro from the top down,
              tra / obl from the body's right to its left
        tilt  obl only: degrees of slant (default 32; + = the body's left side lower)
        line  0..1 strength of the bright line where the sheet meets the skin (default 1)
        col   override the colour (default: the fixed plane colours in COL)
        size  scale of the sheet about its centre (default 1); su, sv scale its two edges separately
              (sag: su = front to back, sv = height; fro: su = side to side, sv = height; tra: su = side to side, sv = front to back)
  anchor(x, y, h, name, rot=0.0) -> (sx, sy) screen point for labels and props. Names: head_top, nose, chin,
      ear_l, ear_r, neck, shoulder_l, shoulder_r, chest, navel, hip, hand_l, hand_r, knee, feet, centre,
      left, right, front, back  (the last four are points just OUTSIDE the body at chest height on that side of it).
  plane_quad(x, y, h, kind, pos=0.0, rot=0.0, tilt=32.0, size=1.0) -> the four screen corners of a sheet
      (sag: front top, back top, back bottom, front bottom; fro: right top, left top, left bottom, right bottom;
       tra / obl: right back, left back, left front, right front).
  plane_point(x, y, h, kind, pos, u, v, rot=0.0, tilt=32.0) -> a screen point ON a sheet, u and v in -1..1 across it
      (sag: u = back(-1) to front(+1), v = bottom to top; fro: u = right to left, v = bottom to top;
       tra: u = right to left, v = back to front).
  near(c, x, y, h, pos=0.0, a=1.0, rot=0.0): draws again only the half of the body that is in FRONT of a sagittal sheet
      at pos (use it after drawing a prop that lies in that sheet, so the near half of the body hides the prop).
  ref_point(x, y, h, rx, ry, rot=0.0) -> screen point of a pixel of ref/figure34.png (for props fitted to the body).
  AX: the body axes as screen vectors per px of height 1035 (L = toward the body's left, F = toward its front).
  COL: the plane colours.  size(h) -> (width, height) of the bare figure in px.
"""
import os, math, pickle
import numpy as np
import skia

REF = '/home/claude/lv/ref/figure34.png'
CACHE = '/tmp/figure/trace_v3.pkl'
BOX = (230, 60, 670, 1140)
FX, FY = 440.0, 1104.0            # the floor point between the feet, in reference px
TOP = 82.0
H0 = FY - TOP                     # body height in reference px
AXX = 455.0                       # screen x of the long axis of the body
TH, EL = math.radians(35), 0.22   # the turn of the body and the (sine of the) camera height
SW = 250.0                        # true shoulder width in reference px
L = np.array([math.cos(TH), EL * math.sin(TH)])        # toward the body's left (screen right, a little nearer)
F = np.array([-math.sin(TH), EL * math.cos(TH)])       # toward the body's front (screen left, nearer)
UP = np.array([0.0, -1.0])
AX = dict(L=L, F=F, UP=UP)
COL = dict(sag=(63, 194, 169), fro=(240, 120, 100), tra=(255, 190, 80), obl=(182, 160, 240))

# ---------------------------------------------------------------- tracing (once, cached)


def _smooth(pts, k=2, step=2):
    pts = np.stack([np.convolve(np.r_[pts[-k:, j], pts[:, j], pts[:k, j]], np.ones(2 * k + 1) / (2 * k + 1), 'valid') for j in (0, 1)], 1)
    return pts[::step]


def _trace():
    import cv2
    from PIL import Image
    cv2.setRNGSeed(1)
    up = 2
    im = np.array(Image.open(REF).convert('RGB'))
    x0, y0, x1, y1 = BOX
    crop = np.ascontiguousarray(im[y0:y1, x0:x1])
    lab = cv2.cvtColor(crop, cv2.COLOR_RGB2LAB).astype(np.float32)
    border = np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])
    d = np.linalg.norm(lab - np.median(border, 0), axis=2)
    near = (d < 26).astype(np.uint8)
    n, cc = cv2.connectedComponents(near)
    edge = set(np.unique(np.concatenate([cc[0], cc[-1], cc[:, 0], cc[:, -1]])))
    sizes = np.bincount(cc.ravel())
    keep = [e for e in range(1, n) if e in edge or sizes[e] > 150]
    m = (~(np.isin(cc, keep) & (near > 0))).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, cc, st, _ = cv2.connectedComponentsWithStats(m)                      # the body only: drop stray specks
    m = (cc == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    mask_ref = m.copy()
    big = np.array(Image.fromarray(crop).resize((crop.shape[1] * up, crop.shape[0] * up), Image.LANCZOS))
    M = cv2.resize(m, (big.shape[1], big.shape[0]), interpolation=cv2.INTER_LINEAR)
    M = (cv2.GaussianBlur(M.astype(np.float32), (0, 0), 1.6) > 0.5).astype(np.uint8)
    inner = cv2.erode(M, np.ones((7, 7), np.uint8))                          # colours are read away from the soft edge
    Z = big[inner > 0].astype(np.float32)
    k = 6
    _, lb, cen = cv2.kmeans(Z, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.3), 4, cv2.KMEANS_PP_CENTERS)
    # every body pixel (edge included) takes the nearest tone, so no pale fringe is left at the outline
    allp = big[M > 0].astype(np.float32)
    lab_all = np.argmin(((allp[:, None, :] - cen[None]) ** 2).sum(2), 1).astype(np.uint8)
    Lm = np.full(M.shape, 255, np.uint8); Lm[M > 0] = lab_all
    # the edge ring copies the tone just inside it (the anti aliased rim is a mix with navy, not a real tone)
    ring = (M > 0) & (inner == 0)
    Li = Lm.copy(); Li[inner == 0] = 255
    for _ in range(6):
        dil = cv2.erode(Li, np.ones((3, 3), np.uint8))                      # min filter: any tone index beats 255
        Li = np.where((Li == 255) & (M > 0), dil, Li)
    Lm = np.where(ring & (Li != 255), Li, Lm)
    Lm = cv2.medianBlur(Lm, 5); Lm[M == 0] = 255
    counts = [(Lm == i).sum() for i in range(k)]
    order = np.argsort(counts)[::-1]
    out = []
    cs, _ = cv2.findContours(M, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    sil = [(_smooth(cn[:, 0, :].astype(np.float32), 4, 3) / up) for cn in cs if cv2.contourArea(cn) > 200]
    out.append((tuple(int(v) for v in cen[order[0]]), sil))
    for i in order[1:]:
        mm = (Lm == i).astype(np.uint8)
        if mm.sum() < 60: continue
        cs, _ = cv2.findContours(mm, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        cl = [(_smooth(cn[:, 0, :].astype(np.float32), 2, 2) / up) for cn in cs if cv2.contourArea(cn) >= 10 and len(cn) >= 8]
        if cl: out.append((tuple(int(v) for v in cen[i]), cl))
    return dict(layers=out, mask=mask_ref)


def _load():
    if os.path.exists(CACHE):
        try:
            return pickle.load(open(CACHE, 'rb'))
        except Exception:
            pass
    d = _trace()
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    tmp = CACHE + '.%d' % os.getpid()
    pickle.dump(d, open(tmp, 'wb')); os.replace(tmp, CACHE)
    return d


def _path(contours, evenodd=False):
    p = skia.Path()
    if evenodd: p.setFillType(skia.PathFillType.kEvenOdd)
    for pts in contours:
        if len(pts) < 5: continue
        q = pts + np.array([BOX[0] - FX, BOX[1] - FY])            # local coords: origin between the feet
        p.moveTo(*q[0])
        for i in range(1, len(q) - 1, 2):
            p.quadTo(*q[i], *q[i + 1])
        p.close()
    return p


_D = _load()
MASK = _D['mask']                                      # reference resolution, only used to measure body widths
SIL = _path(_D['layers'][0][1])
_LAYERS = [(_D['layers'][0][0], SIL)] + [(col, _path(cl, True)) for col, cl in _D['layers'][1:]]


def _picture():
    rec = skia.PictureRecorder()
    c = rec.beginRecording(skia.Rect(-260, -1100, 260, 60))
    for col, p in _LAYERS:
        c.drawPath(p, skia.Paint(AntiAlias=True, Color=skia.Color(*col)))
    return rec.finishRecordingAsPicture()


PIC = _picture()

# ---------------------------------------------------------------- landmarks (reference px -> local)


def _l(x, y):
    return np.array([x - FX, y - FY])


AXL = AXX - FX
LM = dict(head_top=_l(447, 80), nose=_l(402, 182), chin=_l(418, 228), ear_l=_l(489, 168), ear_r=_l(396, 160), neck=_l(438, 258),
          shoulder_l=_l(566, 282), shoulder_r=_l(357, 290), chest=_l(430, 350), navel=_l(421, 492), hip=_l(455, 600),
          hand_l=_l(605, 660), hand_r=_l(300, 640), knee=_l(450, 860), feet=_l(440, 1104), centre=_l(455, 592),
          left=_l(655, 372), right=_l(322, 345), front=_l(330, 395), back=_l(600, 300))
# the front midline as it shows on this turned body (crown, brow, nose, chin, sternum, navel, between the legs)
_MID = [(438, 40), (437, 82), (422, 108), (413, 150), (404, 176), (403, 185), (412, 192), (413, 205), (418, 226), (432, 242), (438, 258),
        (432, 320), (428, 380), (423, 440), (421, 492), (419, 560), (420, 632), (444, 660), (448, 700), (452, 762), (447, 843), (455, 924),
        (445, 1010), (441, 1060), (440, 1140)]
_MID_STRAIGHT = [(438, 40), (438, 258), (432, 320), (428, 380), (423, 440), (421, 492), (419, 560), (420, 640), (440, 700), (446, 762),
                 (446, 843), (448, 924), (445, 1010), (441, 1060), (440, 1140)]
# where the frontal plane meets the skin on the near (left) side: over the crown to the ear, the shoulder, down the arm
_SIDE_A = [(444, 40), (446, 82), (457, 96), (470, 125), (476, 168), (471, 205), (468, 236), (494, 258), (527, 272), (551, 288), (564, 330),
           (574, 385), (582, 440), (590, 495), (592, 550), (592, 600), (593, 705)]
# ... and down the flank, the hip and the outside of the near leg
_SIDE_C = [(522, 330), (529, 362), (532, 392), (517, 420), (503, 452), (499, 520), (508, 600), (519, 660), (527, 705), (524, 762), (533, 815), (535, 870),
           (533, 950), (527, 1032), (523, 1085), (521, 1140)]
_ARM_Y0 = 388.0                    # from here down the near arm hangs clear of the trunk


def _poly(pts, dx=0.0, dy=0.0, close=False):
    p = skia.Path()
    q = [(_l(*a) + (dx, dy)) for a in pts]
    p.moveTo(*q[0])
    # a smooth line through the points (midpoint quads)
    for i in range(1, len(q) - 1):
        mx = (q[i] + q[i + 1]) / 2
        p.quadTo(*q[i], *mx)
    p.lineTo(*q[-1])
    if close: p.close()
    return p


def _region(pts, side, dx=0.0, dy=0.0):
    """the area to the screen right (side=+1) or left (-1) of a top to bottom polyline"""
    p = _poly(pts, dx, dy)
    far = side * 900
    p.lineTo(far, 200); p.lineTo(far, -1300); p.close()
    return p


def _runs(y_ref):
    """runs of body along one reference row: [(x0, x1)] in local x"""
    yy = int(round(y_ref - BOX[1]))
    if yy < 0 or yy >= MASK.shape[0]: return []
    row = MASK[yy].astype(np.int16)
    d = np.diff(np.r_[0, row, 0]); a = np.nonzero(d == 1)[0]; b = np.nonzero(d == -1)[0]
    return [(x0 + BOX[0] - FX, x1 + BOX[0] - FX) for x0, x1 in zip(a, b) if x1 - x0 >= 6]


def _arm_zone():
    """the area to the screen right of the trunk's edge (the near arm and hand), from the armpit to the fingertips"""
    pts = []
    for yr in range(int(_ARM_Y0), 716, 4):
        rs = [r for r in _runs(yr) if r[0] < 15 < r[1]]
        if rs and rs[0][1] < 125: pts.append((rs[0][1] + 2.0, yr - FY))
    p = skia.Path(); p.moveTo(pts[0][0], _ARM_Y0 - FY - 2)
    for q in pts: p.lineTo(*q)
    p.lineTo(pts[-1][0], 716 - FY); p.lineTo(900, 716 - FY); p.lineTo(900, _ARM_Y0 - FY - 2); p.close()
    return p


_ARM = _arm_zone()

# ---------------------------------------------------------------- planes


def _quad_local(kind, pos, tilt=32.0, size=1.0, su=1.0, sv=1.0):
    """centre and the two half edge vectors (u, v) of a sheet in local coords"""
    if kind == 'sag':
        cen = np.array([AXL, -H0 * 0.5]) + L * (pos * SW)
        u, v = F * 370, UP * (H0 * 0.5 + 42)
    elif kind == 'fro':
        cen = np.array([AXL, -H0 * 0.5]) + F * (pos * SW)
        u, v = L * 320, UP * (H0 * 0.5 + 42)
    else:
        cen = np.array([AXL, -H0 * pos])
        u, v = L * 315, F * 300
        if kind == 'obl':
            ti = math.radians(tilt)
            u = (L * math.cos(ti) - UP * math.sin(ti)) * 300
    return cen, u * size * su, v * size * sv


def _corners(kind, pos, tilt=32.0, size=1.0, grow=1.0, su=1.0, sv=1.0):
    cen, u, v = _quad_local(kind, pos, tilt, size, su, sv)
    g = max(0.0, min(1.0, grow))
    if kind == 'sag':        # front top, back top, back bottom, front bottom; grows from the front toward the back
        ub = u * (1 - 2 * g)
        return [cen + u + v, cen + ub + v, cen + ub - v, cen + u - v]
    if kind == 'fro':        # right top, left top, left bottom, right bottom; grows from the top down
        vb = v * (1 - 2 * g)
        return [cen - u + v, cen + u + v, cen + u + vb, cen - u + vb]
    ub = u * (-1 + 2 * g)    # right back, left back, left front, right front; grows from the right to the left
    return [cen - u - v, cen + ub - v, cen + ub + v, cen - u + v]


def _qpath(q):
    p = skia.Path(); p.moveTo(*q[0])
    for a in q[1:]: p.lineTo(*a)
    p.close(); return p


def _mix(a, b, u):
    return tuple(a[i] + (b[i] - a[i]) * u for i in range(3))


def _col(rgb, a):
    return skia.Color(int(rgb[0]), int(rgb[1]), int(rgb[2]), int(max(0, min(255, a))))


_ERASE = skia.Paint(AntiAlias=True, BlendMode=skia.BlendMode.kDstOut, Color=skia.Color(0, 0, 0, 255))


def _sections(kind, pos, tilt):
    """for a level or slanted sheet: the cut ellipses of every limb it meets, [(cx, cy, rx, ry, angle_deg)]"""
    cen, u, v = _quad_local(kind, pos, tilt)
    slope = u[1] / u[0]
    yc = cen[1]
    out = []
    for x0, x1 in _runs(yc + FY):
        cx = (x0 + x1) / 2
        cy = yc + slope * (cx - cen[0])
        rr_ = _runs(cy + FY)                      # measure again on the limb's own row
        best = min(rr_, key=lambda r: abs((r[0] + r[1]) / 2 - cx)) if rr_ else (x0, x1)
        if abs((best[0] + best[1]) / 2 - cx) < (x1 - x0) * 0.6: x0, x1 = best
        cx = (x0 + x1) / 2; cy = yc + slope * (cx - cen[0])
        rx = (x1 - x0) / 2 * math.hypot(1, slope) * (1.0 if kind == 'tra' else 0.94)
        ry = max(3.0, min(0.26 * rx, 34.0))
        out.append((cx, cy, rx, ry, math.degrees(math.atan(slope))))
    return out, slope, cen


_HID = {}


def _hidden(kind, pos):
    """the line where an upright sheet meets the skin, and a function that rubs out the part of the sheet hidden
    by the body in front of it; cached per position"""
    key = (kind, round(pos, 3))
    if key in _HID: return _HID[key]
    line = skia.Path()
    if kind == 'sag':
        pts = _MID if abs(pos) < 0.01 else _MID_STRAIGHT
        d = L * (pos * SW)
        clips = [([], _region(pts, +1, d[0], d[1]), None)]
        line = _poly(pts, d[0], d[1])
    else:
        d = F * (pos * SW); ya = _ARM_Y0 - FY
        ra, rc = _region(_SIDE_A, -1, d[0], d[1]), _region(_SIDE_C, -1, d[0], d[1])
        # head and shoulder up to the line; then the trunk and legs; then the near arm
        clips = [([skia.Rect(-900, -1300, 900, ya)], ra, None), ([skia.Rect(-900, ya, 900, 300)], rc, _ARM), ([], ra, 'arm')]
        line.addPath(_poly(_SIDE_A, d[0], d[1])); line.addPath(_poly(_SIDE_C, d[0], d[1]))
    if len(_HID) > 400: _HID.clear()
    _HID[key] = (clips, line)
    return clips, line


def _rub(c, clips):
    for rects, reg, extra in clips:
        c.save()
        for r in rects: c.clipRect(r)
        if extra == 'arm': c.clipPath(_ARM, skia.ClipOp.kIntersect, True)
        elif extra is not None: c.clipPath(extra, skia.ClipOp.kDifference, True)
        c.clipPath(reg, skia.ClipOp.kIntersect, True)
        c.drawPath(SIL, _ERASE); c.restore()


def _plane(c, pl, s):
    kind = pl.get('kind', 'sag'); pos = float(pl.get('pos', 0.0)); a = float(pl.get('a', 1.0)); grow = float(pl.get('grow', 1.0))
    if a <= 0.01 or grow <= 0.005: return
    tilt = float(pl.get('tilt', 32.0)); size = float(pl.get('size', 1.0)); lw = float(pl.get('line', 1.0))
    col = pl.get('col', COL[kind])
    px = 1.0 / s                                      # one screen px in local units
    q = _corners(kind, pos, tilt, size, grow, float(pl.get('su', 1.0)), float(pl.get('sv', 1.0)))
    qp = _qpath(q)
    b = qp.getBounds(); b.outset(30 * px, 30 * px)
    hi = _mix(col, (255, 255, 255), 0.45)
    c.saveLayer(b, None)
    # glass: a soft glow, a translucent fill with a little sheen, a brighter edge
    for wd, al in ((17, 16), (11, 26), (6.5, 44)):          # the glow: stacked soft strokes (much cheaper than a blur)
        c.drawPath(qp, skia.Paint(AntiAlias=True, Color=_col(col, al * a), Style=skia.Paint.kStroke_Style, StrokeWidth=wd * px, StrokeJoin=skia.Paint.kRound_Join))
    sh = skia.GradientShader.MakeLinear([skia.Point(*q[0]), skia.Point(*q[2])], [_col(_mix(col, (255, 255, 255), 0.18), 112 * a), _col(col, 76 * a)])
    c.drawPath(qp, skia.Paint(AntiAlias=True, Shader=sh))
    c.drawPath(qp, skia.Paint(AntiAlias=True, Color=_col(hi, 235 * a), Style=skia.Paint.kStroke_Style, StrokeWidth=max(2.2, 3.2 * s) * px,
                              StrokeJoin=skia.Paint.kRound_Join))
    # hide the part of the sheet that is behind the body
    line = skia.Path()
    if kind in ('sag', 'fro'):
        clips, line = _hidden(kind, pos)
        if kind == 'fro':        # the back of the body, seen through the glass: a clear tint so the sheet reads as passing THROUGH
            c.save(); c.clipPath(qp, skia.ClipOp.kIntersect, True); c.drawPath(SIL, skia.Paint(AntiAlias=True, Color=_col(_mix(col, (90, 30, 40), 0.35), 120 * a))); c.restore()
        _rub(c, clips)
    else:
        secs, slope, cen = _sections(kind, pos, tilt)
        above = skia.Path(); above.moveTo(-900, cen[1] + slope * (-900 - cen[0])); above.lineTo(900, cen[1] + slope * (900 - cen[0]))
        above.lineTo(900, -1500); above.lineTo(-900, -1500); above.close()
        c.save(); c.clipPath(above, skia.ClipOp.kIntersect, True); c.drawPath(SIL, _ERASE); c.restore()
        for cx, cy, rx, ry, ang in secs:
            c.save(); c.translate(cx, cy); c.rotate(ang)
            c.clipRect(skia.Rect(-rx - 2, 0, rx + 2, ry + 2)); c.drawOval(skia.Rect(-rx, -ry, rx, ry), _ERASE)
            c.restore()
            arc = skia.Path(); arc.addArc(skia.Rect(-rx, -ry, rx, ry), 0, 180)
            mt = skia.Matrix(); mt.setRotate(ang); mt.postTranslate(cx, cy); line.addPath(arc, mt)
    c.restore()
    # the bright line where the sheet meets the skin
    if lw > 0.01:
        c.save(); c.clipPath(qp, skia.ClipOp.kIntersect, True)
        if kind in ('sag', 'fro'): c.clipPath(SIL, skia.ClipOp.kIntersect, False)
        st = lambda colr, w: skia.Paint(AntiAlias=True, Color=colr, Style=skia.Paint.kStroke_Style, StrokeWidth=w * px, StrokeCap=skia.Paint.kRound_Cap,
                                        StrokeJoin=skia.Paint.kRound_Join)
        c.save(); c.translate(0, 2.5 * px); c.drawPath(line, st(skia.Color(40, 22, 20, int(95 * a * lw)), 6.5)); c.restore()
        c.drawPath(line, st(_col(col, 70 * a * lw), 11)); c.drawPath(line, st(_col(col, 110 * a * lw), 7))
        c.drawPath(line, skia.Paint(AntiAlias=True, Color=_col(_mix(col, (255, 255, 255), 0.72), 255 * a * lw), Style=skia.Paint.kStroke_Style,
                                    StrokeWidth=max(2.0, 3.0 * s) * px, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join))
        c.restore()


# ---------------------------------------------------------------- public


def size(h):
    s = h / H0
    return (638 - 258) * s, h


def _xf(x, y, h, rot):
    s = h / H0
    m = skia.Matrix()
    m.setScale(s, s); m.postTranslate(x, y)
    if rot: m.postRotate(rot, x, y - h / 2)
    return m, s


def draw(c, x, y, h, planes=(), a=1.0, rot=0.0, shadow=True):
    if a <= 0.01: return
    m, s = _xf(x, y, h, rot)
    lay = a < 0.99
    if lay:
        bb = m.mapRect(skia.Rect(-440, -1160, 440, 130))
        c.saveLayerAlpha(bb, int(255 * a))
    if shadow:
        k = max(0.0, 1 - abs(rot) / 12.0)
        if k > 0.05:
            c.drawOval(skia.Rect(x - 150 * s, y - 16 * s, x + 135 * s, y + 20 * s),
                       skia.Paint(AntiAlias=True, Color=skia.Color(6, 8, 24, int(125 * k)), MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, max(3, 11 * s))))
    c.save(); c.concat(m)
    c.drawPicture(PIC)
    for pl in planes:
        _plane(c, pl, s)
    c.restore()
    if lay: c.restore()


def _map(m, p):
    q = m.mapXY(float(p[0]), float(p[1]))
    return (q.x(), q.y())


def anchor(x, y, h, name, rot=0.0):
    m, s = _xf(x, y, h, rot)
    return _map(m, LM[name])


def plane_quad(x, y, h, kind, pos=0.0, rot=0.0, tilt=32.0, size=1.0):
    m, s = _xf(x, y, h, rot)
    return [_map(m, p) for p in _corners(kind, pos, tilt, size, 1.0)]


def plane_point(x, y, h, kind, pos, u, v, rot=0.0, tilt=32.0):
    m, s = _xf(x, y, h, rot)
    cen, uu, vv = _quad_local(kind, pos, tilt)
    return _map(m, cen + uu * u + vv * v)


def near(c, x, y, h, pos=0.0, a=1.0, rot=0.0):
    m, s = _xf(x, y, h, rot)
    d = L * (pos * SW)
    c.save(); c.concat(m)
    c.clipPath(_region(_MID if abs(pos) < 0.01 else _MID_STRAIGHT, +1, d[0], d[1]), skia.ClipOp.kIntersect, True)
    if a < 0.99: c.saveLayerAlpha(None, int(255 * a))
    c.drawPicture(PIC)
    if a < 0.99: c.restore()
    c.restore()


def ref_point(x, y, h, rx, ry, rot=0.0):
    m, s = _xf(x, y, h, rot)
    return _map(m, _l(rx, ry))


READY = True
