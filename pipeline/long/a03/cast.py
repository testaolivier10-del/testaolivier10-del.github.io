"""The two people of yt-ap-03, each built for the ONE view the story needs, as designed outlines measured off its sheet.
Dana (ref/dana_sheet.png, front head, top right): radiologist, about 42, warm brown skin, dark hair in a low bun, thin round
  glasses, teal scrub top under an open white coat. Only ever seen from the front, seated behind her desk.
  Units: 1 unit = 1 px of the sheet; origin between her eyes; chin at y = 90, hair top at y = -118.
Leo (ref/leo_sheet.png, front head and the view from straight above): 23, light olive skin, short messy dark brown hair,
  stubble, pale blue gown. Only ever seen from straight above, flat on the bed. Same units; chin at y = 88.
Every hand is bhands.hand (one hand model). Bodies are single overlapping shapes (no ball joints, no gaps).
Expression (class E): lid 0..1, look (x, y) -1..1, brow (raise), worry, smile (-1 frown .. 1), talk 0..1, wide 0..1
(realisation), wince 0..1, yaw (a small head turn), jaw, pucker, oo.
The seated medium pose with arms on the desk was REMOVED after review; hands are only shown in the two top down inserts."""
import sys, math
sys.path[:0] = ['/home/claude/lv', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import numpy as np
import skia
from lpk import P, SP, blur, lerp, mix, smooth_closed
from art import shaded, diffp, op
import bhands as BH


class E:
    def __init__(self, **kw):
        self.lid = 1.0; self.look = (0.0, 0.0); self.brow = 0.0; self.worry = 0.0; self.smile = 0.0; self.talk = 0.0
        self.wide = 0.0; self.wince = 0.0; self.glint = 0.6
        self.yaw = 0.0; self.jaw = 0.0; self.pucker = 0.0; self.oo = None      # head turn -1..1, jaw drop, lips drawn together, mouth roundness (None = follows wide)
        self.__dict__.update(kw)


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


def soft(c, path, col, a, r):
    """a cheap soft shadow (no blur: blurs get slow when the camera pushes in): the shape plus three widening faint strokes"""
    if a < 1: return
    c.drawPath(path, P(col, a * 0.42))
    for k, w in ((0.26, 0.7), (0.19, 1.5), (0.13, 2.4)): c.drawPath(path, SP(col, r * w, a * k))


def soft_oval(c, rect, col, a):
    """a soft elliptical shadow as a radial gradient"""
    if a < 1: return
    cx, cy = rect.centerX(), rect.centerY(); rx, ry = rect.width() / 2, rect.height() / 2
    m = skia.Matrix(); m.setScale(1.0, ry / rx, cx, cy)
    sh = skia.GradientShader.MakeRadial(skia.Point(cx, cy), rx, [skia.Color(int(col[0]), int(col[1]), int(col[2]), int(a)), skia.Color(int(col[0]), int(col[1]), int(col[2]), int(a * 0.6)), skia.Color(int(col[0]), int(col[1]), int(col[2]), 0)], [0, 0.5, 1], localMatrix=m)
    c.drawRect(rect, skia.Paint(Shader=sh, AntiAlias=True))


def limb(pts, ws):
    """one smooth closed outline round a centre line through pts with the widths ws (a whole arm is ONE shape)"""
    L, R = [], []
    for i, (p, w) in enumerate(zip(pts, ws)):
        a = pts[max(i - 1, 0)]; b = pts[min(i + 1, len(pts) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1; nx, ny = -dy / d, dx / d
        L.append((p[0] + nx * w / 2, p[1] + ny * w / 2)); R.append((p[0] - nx * w / 2, p[1] - ny * w / 2))
    return smooth_closed(L + R[::-1])


def _eye(c, ex, ey, hw, hh, e, iris, ir, lash=(40, 24, 30), lw=2.6, white=(248, 244, 238), sx=1):
    op_ = max(0.0, e.lid) * (1 - 0.8 * e.wince) * (1 - 0.18 * max(0.0, e.smile))
    h = hh * op_ * (1 + 0.42 * e.wide)
    if h < hh * 0.16:                                         # closed: one firm curve
        k = 4.0 * e.wince
        stroke(c, [(ex - hw * 1.02, ey + 1.5 + k * 0.5 * sx), (ex, ey + 3.2 + hh * 0.1), (ex + hw * 1.02, ey + 1.5 - k * 0.5 * sx)], lw + 0.4, lash)
        if e.wince > 0.3:
            for j in (-1, 0, 1): stroke(c, [(ex + sx * (hw + 2), ey + j * 3), (ex + sx * (hw + 7), ey + j * 6.5)], 1.5, lash, 150 * e.wince)
        return
    eye = smooth_closed([(ex - hw, ey + 1.5), (ex - hw * 0.45, ey - h), (ex + hw * 0.45, ey - h), (ex + hw, ey + 1.5), (ex + hw * 0.45, ey + h * 0.82), (ex - hw * 0.45, ey + h * 0.82)])
    c.drawPath(eye, P(white))
    c.save(); c.clipPath(eye, skia.ClipOp.kIntersect, True)
    ix = ex + e.look[0] * (hw - ir * 0.62); iy = ey + e.look[1] * hh * 0.34 + 0.3
    c.drawCircle(ix, iy, ir, P(iris)); c.drawCircle(ix, iy, ir * 0.52, P((20, 12, 14)))
    c.drawCircle(ix - ir * 0.36, iy - ir * 0.38, ir * 0.24, P((255, 255, 255), 235))
    c.drawRect(skia.Rect(ex - hw - 2, ey - h - 2, ex + hw + 2, ey - h + hh * 0.26), P((90, 60, 70), 70))      # the lid's shadow
    c.restore()
    lp = skia.Path(); lp.moveTo(ex - hw * 1.05, ey + 2); lp.cubicTo(ex - hw * 0.5, ey - h * 1.22 - 0.6, ex + hw * 0.5, ey - h * 1.22 - 0.6, ex + hw * 1.05, ey + 2)
    c.drawPath(lp, SP(lash, lw))


# ====================================================================================================== DANA
D_SKIN, D_SH, D_HI = (196, 122, 86), (158, 88, 64), (218, 148, 108)
D_HAIR, D_HAIR_HI = (46, 28, 44), (88, 58, 82)
D_LIP, D_LIP2, D_GL = (150, 74, 58), (178, 98, 76), (56, 32, 42)
COAT, COAT_SH, COAT_LN = (240, 243, 248), (204, 212, 228), (188, 196, 214)
TEAL, TEAL_SH = (52, 160, 158), (34, 124, 128)
D_HAND = dict(skin=D_SKIN, shade=D_SH, hi=mix(D_SKIN, D_HI, 0.55))

D_FACE = [(0, -100), (-48, -92), (-65, -50), (-67, -5), (-64, 30), (-55, 58), (-37, 80), (-14, 90), (14, 90), (37, 80), (55, 58), (64, 30), (67, -5), (65, -50), (48, -92)]
YAW = 13.0                                                   # units the features slide at yaw = 1 (about 12 degrees)


def dana_face_path(e):
    """the face outline; a turn slides the lower face further than the brow and narrows the far cheek; the jaw drops when she speaks"""
    fx = YAW * e.yaw; pts = []
    for (x, y) in D_FACE:
        k = 0.12 + 0.62 * max(0.0, min(1.0, (y + 60) / 150.0))
        nx = x * (1 - 0.06 * e.yaw * (1 if x > 0 else -1)) + fx * k
        ny = y + (4.0 * e.jaw * max(0.0, (y - 46) / 44.0))
        pts.append((nx, ny))
    return smooth_closed(pts)


def dana_hair_path(e):
    hs = YAW * e.yaw * 0.34
    return smooth_closed([(x + hs * (1.0 if y < -20 else 0.6), y) for (x, y) in
                          [(-70, 14), (-83, -6), (-87, -48), (-75, -88), (-45, -112), (-5, -119), (38, -114), (68, -95), (85, -60), (87, -22), (81, 4), (70, 0),
                           (67, -26), (58, -40), (36, -50), (10, -64), (-9, -79), (-32, -66), (-52, -42), (-63, -14), (-66, 8)]])


def dana_bun_path(e):
    hs = -YAW * e.yaw * 0.3                                   # behind the head: it swings the other way in a turn
    return smooth_closed([(x + hs, y) for (x, y) in [(-62, 40), (-71, 66), (-60, 94), (-34, 104), (0, 100), (34, 104), (58, 96), (69, 68), (62, 42), (0, 24)]])


def dana_hair(c, e):
    """the hair over her brow and temples: solid, with two soft strands of light"""
    hair = dana_hair_path(e); hs = YAW * e.yaw * 0.34
    c.drawPath(hair, P(D_HAIR))
    c.save(); c.clipPath(hair, skia.ClipOp.kIntersect, True)
    stroke(c, [(-4 + hs, -84), (24 + hs, -66), (62 + hs, -48)], 3.0, D_HAIR_HI, 220)
    stroke(c, [(-30 + hs, -104), (10 + hs, -112), (56 + hs, -96)], 5.0, D_HAIR_HI, 90)
    c.restore()
    return hair


def _dana_mouth(c, e, fx=0.0):
    mx, my = fx * 1.1, 54.0 + 1.6 * e.jaw
    wd = e.wide if e.oo is None else e.oo
    w = (24 + 3 * max(0.0, e.smile)) * (1 - 0.46 * wd) * (1 - 0.36 * e.pucker)
    cy = my - 5.0 * e.smile + 4.0 * wd                        # the corners lift in a smile and drop in a frown
    o = 11.0 * e.talk + 6.0 * wd                              # how far the lips part
    sag = 2.0 + 3.0 * max(0.0, e.smile) - 1.5 * max(0.0, -e.smile)
    up = skia.Path(); up.moveTo(mx - w, cy); up.cubicTo(mx - w * 0.55, my - 5.5, mx - w * 0.2, my - 6.5, mx, my - 3.6)
    up.cubicTo(mx + w * 0.2, my - 6.5, mx + w * 0.55, my - 5.5, mx + w, cy); up.quadTo(mx, my + sag * 2, mx - w, cy)
    lo = skia.Path(); lo.moveTo(mx - w, cy); lo.quadTo(mx, my + sag * 2 + o * 2, mx + w, cy)
    lo.cubicTo(mx + w * 0.6, my + 10 + o * 1.5 + sag, mx - w * 0.6, my + 10 + o * 1.5 + sag, mx - w, cy)
    if o > 0.8:
        inner = skia.Path(); inner.moveTo(mx - w, cy); inner.quadTo(mx, my + sag * 2, mx + w, cy); inner.quadTo(mx, my + sag * 2 + o * 2, mx - w, cy)
        c.drawPath(inner, P((84, 30, 38)))
        c.save(); c.clipPath(inner, skia.ClipOp.kIntersect, True)
        c.drawRect(skia.Rect(mx - w, my - 4, mx + w, my + sag + min(o * 0.5, 4.2)), P((250, 246, 240), 255 * min(1.0, max(0.0, (o - 2.0) / 3.0))))
        if o > 6: c.drawOval(skia.Rect(mx - w * 0.5, my + sag + o * 1.1, mx + w * 0.5, my + sag + o * 2.6), P((150, 70, 76), 200 * min(1, (o - 6) / 3)))       # the tongue low in an open mouth
        c.restore()
    c.drawPath(lo, P(D_LIP2)); c.drawPath(up, P(D_LIP))
    stroke(c, [(mx - 9, my + 17 + o * 1.5 + sag), (mx, my + 19.5 + o * 1.5 + sag), (mx + 9, my + 17 + o * 1.5 + sag)], 2.2, D_SH, 120)
    if e.smile > 0.25:                                        # the soft folds of a small smile
        for sx in (-1, 1): stroke(c, [(mx + sx * (w + 5), cy - 7), (mx + sx * (w + 9), cy), (mx + sx * (w + 6), cy + 7)], 2.0, D_SH, 200 * min(1, e.smile * 1.6))


def dana_head(c, e, flick=0.0, hair=True):
    """Dana's head, front view, in sheet units (origin between the eyes). e.yaw turns it a little (features slide, the far
    cheek narrows, the far ear tucks in, hair and glasses follow)."""
    fx = YAW * e.yaw
    earx = {sx: sx * (74 - 6.5 * e.yaw * sx) for sx in (-1, 1)}
    for sx in (-1, 1):                                        # ears
        ew = 13 * (1 - 0.35 * max(0.0, e.yaw * sx))
        c.drawOval(skia.Rect(earx[sx] - ew, -10, earx[sx] + ew, 36), P(D_SKIN))
        c.drawOval(skia.Rect(earx[sx] + sx - ew * 0.4, 0, earx[sx] + sx + ew * 0.4, 24), P(D_SH, 150))
    face = dana_face_path(e)
    c.drawPath(face, P(D_SKIN))
    c.save(); c.clipPath(face, skia.ClipOp.kIntersect, True)
    c.drawPath(smooth_closed([(-90, -110), (90, -110), (90, -62), (40 + fx * 0.3, -52), (fx * 0.3, -66), (-40 + fx * 0.3, -50), (-90, -40)]), P(D_SH, 90))       # the hair's shadow on the forehead
    for sx in (-1, 1): c.drawOval(skia.Rect(fx + sx * 40 - 16, 20 - 3 * e.smile, fx + sx * 40 + 16, 42 - 3 * e.smile), P((214, 110, 90), 26 + 34 * max(0, e.smile), MaskFilter=blur(6)))
    c.restore()
    # ---- brows (thick, softly arched), eyes, nose
    wn = e.wince
    for sx in (-1, 1):
        ex = fx + sx * 31.5
        inn = (ex - sx * 16.5, -25 - 5 * e.brow - 9 * e.worry + 4 * wn); mid = (ex + sx * 1.5, -31.5 - 7.5 * e.brow - 2 * e.worry - 3 * e.wide); out = (ex + sx * 19.5, -24 - 5 * e.brow + 4 * e.worry)
        stroke(c, [inn, mid, out], 5.2, D_HAIR)
        _eye(c, ex, 0.0, 12.0, 7.0, e, (60, 32, 26), 7.0, lash=D_HAIR, lw=2.6, sx=sx)
        if e.smile > 0.3 or e.worry > 0.5: stroke(c, [(ex - sx * 10.5, 13), (ex + sx * 0.5, 16), (ex + sx * 11.5, 12)], 1.6, D_SH, 150)
    if e.worry > 0.3:                                         # the small crease between the brows
        stroke(c, [(fx - 3, -36), (fx - 1.5, -29), (fx - 3.5, -22)], 2.0, D_SH, 230 * min(1, e.worry)); stroke(c, [(fx + 4, -34), (fx + 3, -28), (fx + 4.5, -23)], 1.8, D_SH, 170 * min(1, e.worry))
    nx = fx * 1.3
    stroke(c, [(nx - 9, 28), (nx, 36), (nx + 9, 28)], 3.4, D_SH, 235)
    c.drawCircle(nx - 1, 24, 5, P(D_HI, 70, MaskFilter=blur(2)))
    _dana_mouth(c, e, fx)
    if hair: dana_hair(c, e)
    # ---- thin round glasses; the screen shows as a soft curved highlight low on the screen side of each lens
    for sx in (-1, 1):
        gx = fx + sx * 31.5
        lens = skia.Path(); lens.addCircle(gx, 0.5, 21.5)
        c.drawPath(lens, P((190, 220, 255), 5 + 14 * e.glint))
        if e.glint > 0.02:
            cut = skia.Path(); cut.addCircle(gx + 5.5, 0.5 - 5.0, 21.5)
            cres = op(lens, cut, skia.PathOp.kDifference_PathOp)
            a = e.glint * (0.6 + 0.4 * flick)
            c.drawPath(cres, P((140, 200, 255), 150 * a, MaskFilter=blur(1.1)))
            c.save(); c.clipPath(lens, skia.ClipOp.kIntersect, True)
            c.drawCircle(gx - 12.5, 12.5, 2.6 + 1.2 * flick, P((225, 240, 255), 210 * a, MaskFilter=blur(0.8)))
            c.restore()
        c.drawCircle(gx, 0.5, 21.5, SP(D_GL, 2.7))
        c.drawLine(gx + sx * 21.4, -1.0, earx[sx] - sx * 3, -4.0, SP(D_GL, 2.4))                        # the temple arm runs straight from the rim to the ear
    br = skia.Path(); br.moveTo(fx - 10.5, -2); br.quadTo(fx, -8, fx + 10.5, -2); c.drawPath(br, SP(D_GL, 2.7))
    return face


def dana_coat_path(br=0.0):
    u = -2.2 * br
    return smooth_closed([(-42, 112 + u), (-92, 126 + u), (-142, 144 + u), (-166, 176 + u), (-168, 240), (-150, 330), (-142, 520), (142, 520), (150, 330), (168, 240), (166, 176 + u),
                          (142, 144 + u), (92, 126 + u), (42, 112 + u), (0, 120 + u)])


def dana_neck_path(br=0.0):
    u = -2.2 * br
    return smooth_closed([(-26, 50), (-27, 94), (-40, 116 + u), (0, 126 + u), (40, 116 + u), (27, 94), (26, 50)])


def dana_torso(c, e, br=0.0):
    """shoulders, open white coat, teal scrub top with a V neck, the neck (narrower than her jaw, in shade under the chin).
    br 0..1 = breath in (the shoulders rise a little)."""
    u = -2.2 * br
    coat = dana_coat_path(br)
    shaded(c, coat, COAT, COAT_SH, sh=(-10, -3))
    c.save(); c.clipPath(coat, skia.ClipOp.kIntersect, True)
    c.drawPath(polyp([(-47, 108 + u), (47, 108 + u), (40, 520), (-40, 520)]), P(TEAL))
    c.drawPath(polyp([(22, 150), (47, 108 + u), (40, 520), (26, 520)]), P(TEAL_SH, 150))
    c.drawPath(polyp([(-37, 106 + u), (0, 184 + u * 0.5), (37, 106 + u)], 3), P(D_SKIN))            # the V of skin
    c.drawPath(polyp([(-37, 106 + u), (0, 184 + u * 0.5), (37, 106 + u), (30, 106 + u), (0, 170 + u * 0.5), (-30, 106 + u)]), P(TEAL_SH, 120))
    for sx in (-1, 1):                                        # lapels (white over the scrub top) with the sheet's grey seam
        lap = polyp([(sx * 40, 108 + u), (sx * 82, 122 + u), (sx * 84, 164), (sx * 60, 176), (sx * 82, 190), (sx * 70, 300), (sx * 64, 520), (sx * 38, 520), (sx * 40, 300), (sx * 22, 212), (sx * 46, 112 + u)], 3)
        c.drawPath(lap, P(COAT))
        ln = skia.Path(); ln.moveTo(sx * 47, 112 + u); ln.lineTo(sx * 84, 164); ln.lineTo(sx * 60, 176); ln.lineTo(sx * 82, 190); ln.lineTo(sx * 70, 300); ln.lineTo(sx * 65, 520)
        c.drawPath(ln, SP(COAT_LN, 3.0))
        l2 = skia.Path(); l2.moveTo(sx * 46, 114 + u); l2.lineTo(sx * 22, 212); l2.lineTo(sx * 39, 300); l2.lineTo(sx * 38, 520); c.drawPath(l2, SP(COAT_LN, 2.2, 200))
    c.restore()
    neck = dana_neck_path(br)
    c.drawPath(neck, P(D_SKIN))
    c.save(); c.clipPath(neck, skia.ClipOp.kIntersect, True)
    q = dana_face_path(e); q.offset(0, 16); c.drawPath(q, P(mix(D_SH, (90, 44, 44), 0.25))); c.restore()
    return coat, neck


def room_paint(amt=1.0):
    """the dark room as a colour filter on the figure's layer (no extra pass): everything a fifth toward navy"""
    k = 0.2 * amt
    m = [1 - k, 0, 0, 0, 24 * k / 255, 0, 1 - k, 0, 0, 28 * k / 255, 0, 0, 1 - k * 0.8, 0, 72 * k / 255, 0, 0, 0, 1, 0]
    return skia.Paint(ColorFilter=skia.ColorFilters.Matrix(m))


def dana_figure(c, e, br=0.0, flick=0.0, tilt=0.0, hx=0.0, hy=0.0, light=1.0):
    """Dana from the front: bun, torso, neck, head. Light (light > 0): the screens are low on her right (screen left), so a
    cool blue key falls across her face, glasses and coat from that side and flickers with the slices; the far side sinks into
    navy; the lamp behind her puts a thin warm rim on the far edges. Her hair is drawn solid AFTER the light (dark hair does
    not go grey and see through)."""
    R = skia.Rect(-320, -200, 320, 560)
    M = skia.Matrix(); M.setRotate(tilt, 0, 70); M.postTranslate(hx, hy - 1.2 * br)
    def tr(p):
        q = skia.Path(); p.transform(M, q); return q
    bun = tr(dana_bun_path(e))
    c.saveLayer(R, room_paint(light) if light > 0 else None)
    c.drawPath(bun, P(D_HAIR))
    coat, neck = dana_torso(c, e, br)
    c.save(); c.concat(M); face = dana_head(c, e, flick, hair=(light <= 0)); c.restore()
    facew = tr(face)
    if light > 0:
        at = skia.BlendMode.kSrcATop
        # the screen's key: a soft cool falloff across the screen side third of her face, neck and coat; the far side sinks into navy
        sh = skia.GradientShader.MakeLinear([skia.Point(-150, 60), skia.Point(175, -10)], [skia.Color(118, 186, 255, int((120 + 22 * flick) * light)), skia.Color(118, 186, 255, int((70 + 14 * flick) * light)),
                                                                                     skia.Color(90, 140, 230, int(18 * light)), skia.Color(30, 44, 120, 0), skia.Color(10, 14, 52, int(100 * light))], [0, 0.2, 0.4, 0.56, 1])
        c.drawRect(R, skia.Paint(Shader=sh, BlendMode=at))
        # solid hair on top of the light: the bun (only where the neck and face do not cover it) and the hair over her brow
        c.save(); c.clipPath(facew, skia.ClipOp.kDifference, True); c.clipPath(neck, skia.ClipOp.kDifference, True)
        c.drawPath(bun, P(D_HAIR))
        c.restore()
        c.save(); c.concat(M); hair = dana_hair(c, e); c.restore()
        # rims, only on the OUTERMOST silhouette and soft: the room outside the figure, blurred, laid back onto the figure so it
        # fades inward (warm from the lamp on the far side: hair, ear, bun, shoulder; cool from the screen on the near side)
        sil = op(op(op(op(coat, neck), bun), facew), tr(hair))
        fx = YAW * e.yaw
        for sx in (-1, 1):
            ex_ = sx * (74 - 6.5 * e.yaw * sx); ew = 13 * (1 - 0.35 * max(0.0, e.yaw * sx))
            sil = op(sil, tr(skia.Path().addOval(skia.Rect(ex_ - ew, -10, ex_ + ew, 36))))
        outside = op(skia.Path().addRect(skia.Rect(-400, -260, 400, 620)), sil, skia.PathOp.kDifference_PathOp)
        c.save(); c.clipRect(skia.Rect(24, -200, 320, 330))
        c.drawPath(outside, skia.Paint(AntiAlias=True, Color=skia.Color(255, 186, 120, int(240 * light)), MaskFilter=blur(3.6), BlendMode=at)); c.restore()
        c.save(); c.clipRect(skia.Rect(-320, -200, -24, 420))
        c.drawPath(outside, skia.Paint(AntiAlias=True, Color=skia.Color(120, 176, 250, int(190 * light)), MaskFilter=blur(3.0), BlendMode=at)); c.restore()
        stroke(c, [(-68 + hx, 36 + hy), (-80 + hx, 58 + hy), (-76 + hx, 82 + hy)], 4.0, D_HAIR)        # the loose strand, solid, over the rims
    else:
        stroke(c, [(-68 + hx, 36 + hy), (-80 + hx, 58 + hy), (-76 + hx, 82 + hy)], 4.0, D_HAIR)
    c.restore()


# ====================================================================================================== LEO
L_SKIN, L_SH, L_HI = (226, 184, 122), (194, 146, 96), (244, 212, 160)
L_HAIR, L_HAIR_HI, L_BROW = (62, 36, 26), (98, 62, 44), (56, 32, 24)
L_STUB = (176, 138, 96)
GOWN, GOWN_SH, GOWN_HI = (198, 228, 234), (160, 198, 212), (232, 246, 248)
L_HAND = dict(skin=L_SKIN, shade=L_SH, hi=mix(L_SKIN, L_HI, 0.6))
L_FACE = [(0, -96), (-45, -88), (-58, -50), (-59, 0), (-57, 34), (-50, 62), (-34, 81), (-12, 88), (12, 88), (34, 81), (50, 62), (57, 34), (59, 0), (58, -50), (45, -88)]
L_HAIRP = [(-58, 12), (-68, -42), (-81, -43), (-72, -70), (-65, -83), (-73, -88), (-55, -92), (-52, -111), (-44, -98), (-30, -115), (7, -122), (2, -112), (44, -120), (33, -108),
           (60, -98), (74, -88), (63, -82), (78, -62), (84, -46), (73, -50), (66, -12), (59, 10), (58, -30), (41, -57), (38, -41), (9, -57), (14, -41), (-33, -63), (-57, -35)]
_TICKS = None


def _leo_stubble(c, face, e):
    """stubble as on his sheet: it follows the jaw from the sideburns round the chin and over the lip, with a soft graded
    inner edge (denser at the jaw line, thinning toward the cheeks and the mouth); no hard band, no cut out window"""
    global _TICKS
    c.save(); c.clipPath(face, skia.ClipOp.kIntersect, True)
    inner = smooth_closed([(-90, -130), (90, -130), (90, -2), (62, 14), (50, 34), (44, 52), (28, 63), (0, 66), (-28, 63), (-44, 52), (-50, 34), (-62, 14), (-90, -2)])     # clear skin: everything above the line from the sideburns round the mouth
    band = op(face, inner, skia.PathOp.kDifference_PathOp)
    c.drawPath(band, P(L_STUB, 150, MaskFilter=blur(7))); c.drawPath(band, P(L_STUB, 120, MaskFilter=blur(3)))
    mo = skia.Path(); mo.moveTo(-27, 52); mo.cubicTo(-16, 41, 16, 41, 27, 52)                           # over the lip and down beside the mouth to the chin
    c.drawPath(mo, SP(L_STUB, 9, 150, MaskFilter=blur(3)))
    for sx in (-1, 1):
        sd = skia.Path(); sd.moveTo(sx * 27, 51); sd.quadTo(sx * 29, 62, sx * 22, 74); c.drawPath(sd, SP(L_STUB, 9, 120, MaskFilter=blur(3.5)))
    c.drawOval(skia.Rect(-13, 70, 13, 84), P(L_STUB, 110, MaskFilter=blur(4)))
    if _TICKS is None:
        rs = np.random.default_rng(3); _TICKS = []; dg = skia.Path(inner); dg.offset(0, 9); dense = op(face, dg, skia.PathOp.kDifference_PathOp)
        while len(_TICKS) < 150:
            x, y = rs.uniform(-60, 60), rs.uniform(12, 90)
            if not face.contains(x, y + 3): continue
            if dense.contains(x, y): a_ = 200
            elif band.contains(x, y) or (abs(x) < 30 and 40 < y < 50) or (20 < abs(x) < 32 and 50 < y < 76) or (abs(x) < 14 and 70 < y < 86): a_ = 120
            else: continue
            _TICKS.append((x, y, rs.uniform(-0.5, 0.5), rs.uniform(2.0, 3.4), a_))
    for (x, y, a, l, al) in _TICKS: c.drawLine(x, y, x + a * 2, y + l, SP((146, 108, 76), 1.2, al))
    c.restore()


def _leo_mouth(c, e):
    my = 53.0; wn = e.wince; sm_ = e.smile
    if sm_ > 0.45:                                            # a tired open smile with the upper teeth
        w = 21 + 4 * sm_
        m = skia.Path(); m.moveTo(-w, my - 3); m.quadTo(0, my + 2, w, my - 3); m.cubicTo(w * 0.7, my + 13 * sm_ + 2, -w * 0.7, my + 13 * sm_ + 2, -w, my - 3)
        c.drawPath(m, P((112, 44, 44)))
        c.save(); c.clipPath(m, skia.ClipOp.kIntersect, True); c.drawRect(skia.Rect(-w, my - 6, w, my + 5.5), P((250, 247, 240))); c.restore()
        stroke(c, [(-w, my - 3), (0, my + 2), (w, my - 3)], 2.2, (150, 88, 70))
        for sx in (-1, 1): stroke(c, [(sx * (w + 5), my - 10), (sx * (w + 9), my - 3), (sx * (w + 5), my + 5)], 2.0, L_SH, 220)
        stroke(c, [(-9, my + 21), (0, my + 23), (9, my + 21)], 2.4, (170, 112, 84), 200)
    else:                                                     # a closed mouth; in a wince it opens lopsided over gritted teeth (ONE continuous shape)
        cv = 5.0 * sm_ if sm_ > 0 else 11.0 * sm_
        o = 10.5 * wn; wl = 19 + 1.5 * wn; wr = 19 + 5.0 * wn                                          # his left corner (screen right) pulls wider and higher
        yl = my - 1 - cv + 3.5 * wn; yr = my - 1 - cv - 2.5 * wn; ym = my + 2.5 + cv * 0.75 - 3.0 * wn
        m = skia.Path(); m.moveTo(-wl, yl); m.quadTo(1, 2 * ym - (yl + yr) / 2, wr, yr); m.quadTo(wr * 0.8, yr + o * 0.9, wr * 0.55, ym + o * 0.95)
        m.quadTo(0, ym + o * 1.15 + 1, -wl * 0.6, ym + o * 0.9); m.quadTo(-wl * 0.9, yl + o * 0.6, -wl, yl)
        if o > 0.6:
            c.drawPath(m, P((96, 36, 40)))
            c.save(); c.clipPath(m, skia.ClipOp.kIntersect, True)
            ta = min(255, 80 * o)
            c.drawRect(skia.Rect(-wl - 2, ym - 8, wr + 2, ym + o + 3), P((246, 242, 236), ta))
            c.drawLine(-wl, ym + o * 0.42 + 1, wr, ym + o * 0.42 - 1.5, SP((150, 128, 128), 1.3, ta))    # the teeth meet
            for j in range(-3, 5): c.drawLine(j * 5.6 + 1, ym - 8, j * 5.6 + 1.5, ym + o + 3, SP((206, 192, 190), 0.9, ta * 0.8))
            c.restore()
        c.drawPath(m, SP((160, 96, 74), 3.0 - 0.5 * wn))
        stroke(c, [(-8, my + 11.5 + o * 0.85), (1, my + 13.5 + cv * 0.3 + o * 0.85), (10, my + 11.5 + o * 0.8)], 2.6, (170, 112, 84), 220)
        if wn > 0.15:                                         # the cheek bunches beside the pulled corner
            stroke(c, [(wr + 4, yr - 9), (wr + 9, yr - 1), (wr + 5, yr + 8)], 2.0, L_SH, 220 * wn); stroke(c, [(-wl - 4, yl - 7), (-wl - 7, yl), (-wl - 4, yl + 6)], 1.8, L_SH, 150 * wn)


def leo_head(c, e):
    """Leo's head as seen from straight above the bed (a front view of his face), sheet units, origin between the eyes."""
    for sx in (-1, 1):
        c.drawOval(skia.Rect(sx * 66 - 11, -6, sx * 66 + 11, 37), P(L_SKIN)); c.drawOval(skia.Rect(sx * 66 - 4, 4, sx * 66 + 5, 26), P(L_SH, 130))
    face = smooth_closed(L_FACE)
    c.drawPath(face, P(L_SKIN))
    c.save(); c.clipPath(face, skia.ClipOp.kIntersect, True)
    hp = polyp(L_HAIRP, 2.5); q = skia.Path(hp); q.offset(0, 6); c.drawPath(q, P(L_SH, 190))                     # the fringe's shadow (the sheet's darker line under the hair)
    c.restore()
    _leo_stubble(c, face, e)
    wn = e.wince
    for sx in (-1, 1):
        # thick brows; worry lifts the inner ends; a wince pulls them down and together
        inn = (sx * (13 - 3.5 * wn), -20 - 4 * e.brow - 11 * e.worry * (1 - 0.6 * wn) + 10.5 * wn); mid = (sx * 30, -23 - 6 * e.brow - 3 * e.worry + 3.5 * wn - 2 * e.wide); out = (sx * 49, -15 - 4 * e.brow + 3 * e.worry - 3.5 * wn)
        bp = skia.Path(); bp.moveTo(inn[0], inn[1] - 3.6); bp.quadTo(mid[0], mid[1] - 4.4, out[0], out[1] - 1.6); bp.lineTo(out[0], out[1] + 1.6); bp.quadTo(mid[0], mid[1] + 3.4, inn[0], inn[1] + 3.6); bp.close()
        c.drawPath(bp, P(L_BROW)); c.drawPath(bp, SP(L_BROW, 1.6))
        ee = E(**e.__dict__)
        ee.wince = min(1.0, wn * 1.35) if sx > 0 else wn * 0.74                                       # one eye squeezes shut, the other narrows
        _eye(c, sx * 28.5, 0.0 + 1.5 * wn, 11.5, 7.8, ee, (74, 46, 30), 6.2, lash=(48, 28, 22), lw=2.5, sx=sx)
        if e.smile > 0.4 or wn > 0.3: stroke(c, [(sx * 19, 12 + wn), (sx * 29, 15.5 + wn), (sx * 40, 11 + wn)], 1.8, L_SH, 200)
        if wn > 0.1: stroke(c, [(sx * 8.5, -11), (sx * 13, -4), (sx * 10, 4)], 2.0, L_SH, 230 * wn)              # the nose scrunches
    if e.worry > 0.3 or wn > 0.3:
        k = min(1.0, max(e.worry, wn))
        stroke(c, [(-4 + wn, -40), (-2 + wn, -32), (-4.5 + wn, -25)], 2.0, L_SH, 230 * k); stroke(c, [(5 - wn, -39), (3.6 - wn, -32), (5.5 - wn, -26)], 1.8, L_SH, 180 * k)
    stroke(c, [(5, -9), (7, 8 - wn), (9, 21 - 2 * wn)], 2.6, L_SH, 230)
    stroke(c, [(-11, 29 - 2.5 * wn), (0, 37 - 2 * wn), (11, 29 - 3 * wn)], 3.2, (190, 128, 96), 240)
    _leo_mouth(c, e)
    c.drawPath(hp, P(L_HAIR))
    c.save(); c.clipPath(hp, skia.ClipOp.kIntersect, True)
    stroke(c, [(-50, -80), (-20, -104), (20, -108)], 5.0, L_HAIR_HI, 110); stroke(c, [(30, -100), (56, -86), (68, -64)], 4.0, L_HAIR_HI, 90)
    c.restore()


L_ARM = dict(r=dict(sh=(-168, 160), el=(-232, 404), wr=(-222, 626)), l=dict(sh=(168, 160), el=(236, 410), wr=(216, 630)))


def leo_torso(c, br=0.0, hitch=0.0):
    """the gown over shoulders and chest (seams from the neck to the shoulders, the chest's form, folds at the arms), the
    neck in the scooped neckline with the collar bones hinted. A breath widens the chest; hitch lifts the shoulders."""
    k = 1 + 0.022 * br; h = -5.0 * hitch
    g = smooth_closed([(-46 * k, 102 + h * 0.3), (-108 * k, 115 + h), (-166 * k, 133 + h), (-201 * k, 172 + h), (-203 * k, 300), (-190, 520), (190, 520), (203 * k, 300), (201 * k, 172 + h), (166 * k, 133 + h),
                       (108 * k, 115 + h), (46 * k, 102 + h * 0.3), (0, 120)])
    shaded(c, g, GOWN, GOWN_SH, sh=(-12, -4))
    c.save(); c.clipPath(g, skia.ClipOp.kIntersect, True)
    soft_oval(c, skia.Rect(-150, 150 - 8 * br, 150, 300 + 6 * br), GOWN_HI, 110 + 70 * br)                       # the chest catches the light and lifts with a breath
    for sx in (-1, 1):
        soft_oval(c, skia.Rect(sx * 86 - 84, 262, sx * 86 + 84, 322), GOWN_SH, 120)                              # under each side of the chest
        stroke(c, [(sx * 54, 106 + h * 0.4), (sx * 108, 118 + h * 0.8), (sx * 158, 142 + h)], 2.6, GOWN_SH, 190)   # the shoulder seam
        stroke(c, [(sx * 164, 236), (sx * 132, 262), (sx * 104, 296)], 2.6, GOWN_SH, 170)                        # folds running in from the arm
        stroke(c, [(sx * 170, 268), (sx * 146, 286), (sx * 128, 312)], 2.2, GOWN_SH, 120)
    stroke(c, [(1, 150), (3, 230), (0, 320)], 2.4, GOWN_SH, 110)
    c.restore()
    neck = smooth_closed([(-31, 46), (-32, 92), (-52, 106 + h * 0.3), (-30, 128), (0, 136), (30, 128), (52, 106 + h * 0.3), (32, 92), (31, 46)])
    c.drawPath(neck, P(L_SKIN))
    c.save(); c.clipPath(neck, skia.ClipOp.kIntersect, True)
    q = smooth_closed(L_FACE); q.offset(0, 16); c.drawPath(q, P(L_SH))
    for sx in (-1, 1): stroke(c, [(sx * 5, 124), (sx * 22, 117 + h * 0.2), (sx * 46, 110 + h * 0.3)], 2.6, L_SH, 200)   # collar bones
    c.drawOval(skia.Rect(-5, 121, 5, 131), P(L_SH, 110))
    c.restore()
    nb = skia.Path(); nb.moveTo(-54, 102 + h * 0.3); nb.cubicTo(-40, 132, -16, 142, 0, 142); nb.cubicTo(16, 142, 40, 132, 54, 102 + h * 0.3); c.drawPath(nb, SP((240, 250, 252), 9))   # the white neckband


def leo_arm(c, key, br=0.0, curls=None, spread=0.38, shift=0.0, band=False, hitch=0.0):
    """one arm lying on top of the blanket, seen from above: sleeve, bare arm in ONE shape to the wrist, a relaxed open hand
    with the back of the hand up (bhands). shift: the hand turns a few degrees at the wrist."""
    A = L_ARM[key]; sx = -1 if key == 'r' else 1
    sh, el, wr = A['sh'], A['el'], A['wr']
    sh = (sh[0] + 3.0 * br * sx, sh[1] - 4.0 * hitch); el = (el[0] + 2.4 * br * sx, el[1] - 2.0 * hitch); wr = (wr[0] + 1.2 * br * sx, wr[1] - 0.6 * hitch)
    ang = math.atan2(wr[1] - el[1], wr[0] - el[0]) + math.radians(shift * 7 * -sx) + math.radians(-5 * sx)
    arm = limb([(lerp(sh[0], el[0], 0.2), lerp(sh[1], el[1], 0.2)), (lerp(sh[0], el[0], 0.5) + sx * 4, lerp(sh[1], el[1], 0.5)), (el[0] + sx * 2, el[1] - 12), (el[0] + sx * 1, el[1] + 26),
                (lerp(el[0], wr[0], 0.55), lerp(el[1], wr[1], 0.55)), (lerp(el[0], wr[0], 0.93), lerp(el[1], wr[1], 0.93)), (lerp(el[0], wr[0], 1.05), lerp(el[1], wr[1], 1.05))],
               [70, 78, 72, 74, 64, 52, 50])
    sp = skia.Path(arm); sp.offset(7, 9); soft(c, sp, (40, 60, 90), 80, 9)                # contact shadow on the blanket
    c.save(); c.translate(wr[0], wr[1])
    soft_oval(c, skia.Rect(-58, -10, 78, 190), (40, 60, 90), 70)
    BH.hand(c, (0, 0), ang, side=sx, s=1.5, curls=curls or (0.2, 0.2, 0.24, 0.28, 0.33), spread=spread, nails=True, shadow=False, **L_HAND)
    c.restore()
    shaded(c, arm, L_SKIN, L_SH, sh=(-9, 0))
    c.save(); c.clipPath(arm, skia.ClipOp.kIntersect, True)
    stroke(c, [(el[0] - 22, el[1] + 4), (el[0], el[1] + 12), (el[0] + 22, el[1] + 4)], 2.0, L_SH, 120)            # the elbow's soft crease
    c.restore()
    sl = limb([(sh[0] - sx * 14, sh[1] + 2), (lerp(sh[0], el[0], 0.26) + sx * 2, lerp(sh[1], el[1], 0.26)), (lerp(sh[0], el[0], 0.5) + sx * 6, lerp(sh[1], el[1], 0.5)), (lerp(sh[0], el[0], 0.56) + sx * 7, lerp(sh[1], el[1], 0.56))], [50, 92, 108, 110])
    c.drawPath(sl, P(GOWN)); c.drawPath(diffp(sl, (-5, -9)), P(GOWN_SH))                       # the sleeve: one tone, its hem in shade
    if band:                                                  # the hospital wristband
        d = (wr[0] - el[0], wr[1] - el[1]); L = math.hypot(*d); u = (d[0] / L, d[1] / L); n = (-u[1], u[0]); q = (wr[0] - u[0] * 26, wr[1] - u[1] * 26)
        c.drawLine(q[0] + n[0] * 27, q[1] + n[1] * 27, q[0] - n[0] * 27, q[1] - n[1] * 27, SP((246, 248, 250), 15))
        c.drawLine(q[0] + n[0] * 27 + u[0] * 7, q[1] + n[1] * 27 + u[1] * 7, q[0] - n[0] * 27 + u[0] * 7, q[1] - n[1] * 27 + u[1] * 7, SP((196, 206, 220), 2))
        c.drawLine(q[0] - n[0] * 6, q[1] - n[1] * 6, q[0] + n[0] * 12, q[1] + n[1] * 12, SP((120, 140, 170), 3))
    return wr


def leo_figure(c, e, br=0.0, blanket=None, fing=0.0, tilt=0.0, hx=0.0, hy=0.0, hitch=0.0):
    """Leo from straight above: torso, head (a little turn on the pillow; hy presses it back toward the head of the bed),
    then blanket(c, br) and both arms on top of it. fing 0..1: his fingers shift."""
    leo_torso(c, br, hitch)
    c.save(); c.translate(hx, hy); c.rotate(tilt, 0, 60); c.translate(0, 70); c.scale(1.1, 1.1); c.translate(0, -70); leo_head(c, e); c.restore()
    if blanket is not None: blanket(c, br)
    cr = tuple(v + 0.16 * fing * k for v, k in zip((0.2, 0.2, 0.24, 0.28, 0.33), (0.4, 1.0, 0.8, 0.6, 0.5)))
    leo_arm(c, 'r', br, curls=cr, spread=0.38 - 0.12 * fing, shift=fing, band=True, hitch=hitch)
    leo_arm(c, 'l', br, curls=tuple(v + 0.10 * fing for v in (0.22, 0.24, 0.26, 0.3, 0.36)), spread=0.34, hitch=hitch)


# ====================================================================================================== hands from straight above (the inserts)
def finger_tip(i, cu, spread, back=3.0):
    """the pad of finger i (0 = index) in hand units (u along the hand, v across) for a curl, from the hand model's geometry"""
    v, u, L, w = BH.FINGERS[i]; aa = math.radians(BH.SPLAY[i] * spread)
    b1 = min(1.0, cu * 1.6); b2 = min(1.0, max(0.0, cu * 1.5 - 0.15)); b3 = min(1.0, max(0.0, cu * 1.5 - 0.3))
    l1 = L * 0.46 * math.cos(math.radians(62 * b1)); l2 = L * 0.30 * math.cos(math.radians(80 * b1 + 60 * b2) * 0.62); l3 = L * 0.24 * math.cos(math.radians(70 * (b1 + b2 + b3) / 3))
    return (u - 4 + (l1 + 4) * math.cos(aa) + (l2 + l3 - back) * math.cos(aa * 1.15), v + (l1 + 4) * math.sin(aa) + (l2 + l3 - back) * math.sin(aa * 1.15))


def hand_pt(wrist, ang, side, s, uv):
    ca, sa = math.cos(ang), math.sin(ang)
    return (wrist[0] + s * (uv[0] * ca - uv[1] * side * sa), wrist[1] + s * (uv[0] * sa + uv[1] * side * ca))


def hand_top(c, wrist, ang, side, s, curls, spread, hgt=0.0, light=1.0, key=None, glow=None, under=None, fore=900.0, bend=0.0):
    """Dana's hand from straight above, back of the hand up (the one hand model), with her wrist, the coat cuff and the
    forearm running out of frame. hgt 0..1: how far it is above the surface (the soft shadow spreads and slides away).
    key: where the cool screen light comes from (a point); glow: (point, colour, 0..1) a small light on the skin (a lit key);
    under(c): drawn just under the hand (a fingertip pad pressed flat)."""
    wx, wy = wrist; ca, sa = math.cos(ang), math.sin(ang); k = s / 1.5 * 0.88; n = (-sa, ca)
    el = (wx - ca * fore + n[0] * bend, wy - sa * fore + n[1] * bend)
    cuffc = (wx - ca * 17 * s, wy - sa * 17 * s)
    wristp = limb([(wx + ca * 7 * s, wy + sa * 7 * s), (wx - ca * 9 * s, wy - sa * 9 * s), (wx - ca * 30 * s, wy - sa * 30 * s)], [45 * k, 46 * k, 50 * k])
    sleeve = limb([cuffc, (wx - ca * 33 * s, wy - sa * 33 * s), (lerp(wx, el[0], 0.5), lerp(wy, el[1], 0.5)), el], [62 * k, 68 * k, 84 * k, 96 * k])
    dark = (4, 6, 16)
    xs = [wx + ca * 110 * s, wx - ca * 60 * s, el[0]]; ys = [wy + sa * 110 * s, wy - sa * 60 * s, el[1]]
    B = skia.Rect(min(xs) - 60 * s, min(ys) - 60 * s, max(xs) + 70 * s, max(ys) + 70 * s); B.intersect(skia.Rect(-80, -80, 2000, 1160))
    # ---- one soft shadow of the whole hand and arm: close and tight when it rests, wider and further when it is lifted
    sig = 5.0 + 13.0 * hgt
    c.saveLayer(B, skia.Paint(ImageFilter=skia.ImageFilters.Blur(sig, sig), Color=skia.Color(255, 255, 255, int(150 - 50 * hgt))))
    c.translate(5 + 34 * hgt, 7 + 44 * hgt)
    BH.hand(c, (wx, wy), ang, side=side, s=s, curls=curls, spread=spread, skin=dark, shade=dark, hi=dark, shadow=False, creases=False)
    c.drawPath(wristp, P(dark)); c.drawPath(sleeve, P(dark))
    c.restore()
    # ---- the hand, wrist and sleeve
    c.saveLayer(B, room_paint(light) if light > 0 else None)
    if under is not None: under(c)
    BH.hand(c, (wx, wy), ang, side=side, s=s, curls=curls, spread=spread, nails=True, shadow=False, **D_HAND)
    c.drawPath(wristp, P(D_SKIN))                                                                     # the wrist runs smoothly into the back of the hand (no seam)
    c.save(); c.clipPath(wristp, skia.ClipOp.kIntersect, True)
    q = (wx - ca * 4 * s, wy - sa * 4 * s)
    for j in (-1, 1): c.drawLine(q[0] + n[0] * 23 * k * j - ca * 2 * s, q[1] + n[1] * 23 * k * j - sa * 2 * s, q[0] + n[0] * 23 * k * j - ca * 30 * s, q[1] + n[1] * 23 * k * j - sa * 30 * s, SP(D_SH, 5 * k, 150 if j > 0 else 60))
    c.restore()
    shaded(c, sleeve, COAT, COAT_SH, sh=(8 * k, 4 * k))
    c.save(); c.clipPath(sleeve, skia.ClipOp.kIntersect, True)
    q = (wx - ca * 25 * s, wy - sa * 25 * s)
    c.drawLine(q[0] + n[0] * 60 * k, q[1] + n[1] * 60 * k, q[0] - n[0] * 60 * k, q[1] - n[1] * 60 * k, SP(COAT_LN, 2.6 * k))
    f0 = (lerp(wx, el[0], 0.34), lerp(wy, el[1], 0.34))
    stroke(c, [(f0[0] + n[0] * 30 * k, f0[1] + n[1] * 30 * k), (f0[0] - ca * 20 * k, f0[1] - sa * 20 * k), (f0[0] - n[0] * 22 * k - ca * 60 * k, f0[1] - n[1] * 22 * k - sa * 60 * k)], 2.4 * k, COAT_LN, 200)
    c.restore()
    if light > 0:
        at = skia.BlendMode.kSrcATop
        kp = key or (wx + ca * 300 * s, wy + sa * 300 * s)                                             # the screen is ahead of the hand: cool light on the fingers, falling off toward the arm
        shd = skia.GradientShader.MakeLinear([skia.Point(kp[0], kp[1]), skia.Point(el[0], el[1])], [skia.Color(130, 190, 255, int(58 * light)), skia.Color(130, 190, 255, int(22 * light)), skia.Color(14, 18, 60, int(60 * light))], [0, 0.42, 1])
        c.drawRect(B, skia.Paint(Shader=shd, BlendMode=at))
        if glow is not None and glow[2] > 0.01:
            g = skia.GradientShader.MakeRadial(skia.Point(*glow[0]), 34 * s, [skia.Color(int(glow[1][0]), int(glow[1][1]), int(glow[1][2]), int(110 * glow[2] * light)), skia.Color(int(glow[1][0]), int(glow[1][1]), int(glow[1][2]), 0)], [0, 1])
            c.drawRect(B, skia.Paint(Shader=g, BlendMode=at))
    c.restore()


# ---- the phone insert: her left index finger on the speaker key
PRESS = dict(s=3.7, ang=math.radians(-114), side=1, spread=0.2)


def press_pose(tip, press=0.0, reach=1.0):
    """the left hand for a fingertip landing on tip: reach 0..1 brings the hand in along the forearm, press 0..1 pushes the
    finger down (it bends a little more and the pad flattens). Returns (wrist, curls, height above the phone)."""
    s, ang, side = PRESS['s'], PRESS['ang'], PRESS['side']
    cur = (0.5, 0.11 + 0.06 * press, 0.72, 0.78, 0.8)
    tu, tv = finger_tip(0, cur[1], PRESS['spread'])
    ca, sa = math.cos(ang), math.sin(ang); back = (1 - reach) * 400
    w = (tip[0] - s * (tu * ca - tv * side * sa) - ca * back, tip[1] - s * (tu * sa + tv * side * ca) - sa * back)
    return w, cur, (1 - press) * (0.28 + 0.72 * (1 - reach))


def dana_press_draw(c, tip, press=0.0, reach=1.0, light=1.0, glow=0.0):
    w, cur, hgt = press_pose(tip, press, reach)
    s, ang = PRESS['s'], PRESS['ang']
    def pad(cc):                                              # the pad of the fingertip spreads as it presses
        if press > 0.05:
            cc.save(); cc.translate(tip[0], tip[1]); cc.rotate(math.degrees(ang))
            cc.drawOval(skia.Rect(-8.5 * s * 0.5, -(10.3 + 1.9 * press) * s * 0.5, 6.0 * s * 0.5, (10.3 + 1.9 * press) * s * 0.5), P(mix(D_SKIN, D_SH, 0.5)))
            cc.restore()
    hand_top(c, w, ang, PRESS['side'], s, cur, PRESS['spread'], hgt=hgt, light=light, key=(tip[0] - 200, tip[1] - 420), glow=(tip, (120, 255, 180), glow), under=pad, bend=-60)


# ---- the mouse insert: her right hand on the mouse, the index finger on the wheel
MOUSE_H = dict(s=3.6, ang=math.radians(-86), side=-1, spread=0.5, wrist=(1040.0, 806.0))
M_CURLS = (0.48, 0.33, 0.37, 0.60, 0.68)      # arched over the mouse: thumb tucked to its left side, ring and little finger curled down its right side


ROLL_DC, CLICK_DC = 0.052, 0.03                              # one roll moves the index pad about 9 px, a click dips it about 5 px


def mouse_pose(roll=0.0, click=0.0):
    """roll 0..1: the index finger curls in, pulling the wheel (its pad travels about 9 px); click 0..1: the same finger
    presses down (it bends a few px). Only the index finger moves. Returns (curls, index pad point)."""
    cur = list(M_CURLS); cur[1] = M_CURLS[1] + ROLL_DC * roll + CLICK_DC * click
    H = MOUSE_H
    return tuple(cur), hand_pt(H['wrist'], H['ang'], H['side'], H['s'], finger_tip(0, cur[1], H['spread']))


def dana_mouse_draw(c, roll=0.0, click=0.0, light=1.0):
    H = MOUSE_H; cur, tip = mouse_pose(roll, click)
    hand_top(c, H['wrist'], H['ang'], H['side'], H['s'], cur, H['spread'], hgt=0.0, light=light, key=(H['wrist'][0] - 60, 60), fore=700, bend=40)
