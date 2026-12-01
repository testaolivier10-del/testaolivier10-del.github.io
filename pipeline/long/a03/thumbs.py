"""Three thumbnail concepts for A&P 03, Body Planes and Sections (house layout, from old_n02/thumbs.py): the video's own art
big on the right as white outlined stickers, one big result, on the left the course pill, a two line title, a yellow
handwritten scope line and levlprep.com; navy grid; the bottom right corner stays clear.
  a  the body with the three planes through it, "3 CUTS"
  b  Dana's realisation beside the sagittal spine image with the amber ring on the crack, "WRONG CUT?"
  c  the three section pictures (midsagittal head, frontal chest, transverse) as a fan
Run: python3 thumbs.py [a b c]   ->  out/thumb_a.png, thumb_b.png, thumb_c.png (1280 x 720)."""
import sys, math, numpy as np, skia
sys.path[:0] = ['/home/claude/lv', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import kit as K, mk as M
from PIL import Image
ACC, DEEP, MID = (236, 132, 108), (10, 18, 58), (28, 50, 128)          # the A&P coral
YEL = (255, 210, 63)
WHITE = (255, 255, 255)
PILL = 'ANATOMY & PHYSIOLOGY'
W, H = 1920, 1080


def save(s, name):
    a = s.makeImageSnapshot().toarray()[:, :, :3][:, :, ::-1]
    Image.fromarray(np.ascontiguousarray(a)).resize((1280, 720), Image.LANCZOS).save(f'/home/claude/lv/out/thumb_{name}.png')


def bg(c, cx=1400):
    sh = skia.GradientShader.MakeRadial(skia.Point(cx, 540), 1300, [K.C(MID), K.C((18, 32, 92)), K.C(DEEP)], [0, 0.5, 1])
    c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Shader=sh))
    for x in range(0, W, 96): c.drawLine(x, 0, x, H, K.SP((110, 140, 230), 2, 22))
    for y in range(0, H, 96): c.drawLine(0, y, W, y, K.SP((110, 140, 230), 2, 22))


def fit(s, size, maxw, kind='xb'):
    w = K.font(kind, size).measureText(s)
    return size if w <= maxw else size * maxw / w


def chrome(c, l1, l2, scope, size=132, maxw=900, col2=WHITE, scope_size=66, top=180):
    """the left column: pill, two title lines (one size, fitted to maxw), the scope line; returns the y under the scope line"""
    f = K.font('xb', 38); w = f.measureText(PILL)
    r = skia.RRect.MakeRectXY(skia.Rect(66, 62, 66 + w + 64, 136), 37, 37)
    c.drawRRect(r, K.P(ACC)); c.drawString(PILL, 98, 113, f, K.P(DEEP))
    size = min(fit(l1, size, maxw), fit(l2, size, maxw))
    y = top + size * 0.86
    for s, col in ((l1, WHITE), (l2, col2)):
        ft = K.font('xb', size)
        c.drawString(s, 62, y + 9, ft, K.P(DEEP)); c.drawString(s, 62, y, ft, K.P(col))
        y += size * 1.06
    ys = y - size * 1.06 + scope_size * 1.45
    K.hand(c, scope, 70, ys, scope_size, YEL, 1.0)
    c.drawString('levlprep.com', 70, 1020, K.font('xb', 46), K.P((236, 240, 255)))
    return ys


def result(c, s, y, size=150, maxw=860):
    """the ONE big result, heavy yellow type on a dark slab so it reads at 320 px"""
    size = fit(s, size, maxw - 70); f = K.font('xb', size); w = f.measureText(s)
    r = skia.RRect.MakeRectXY(skia.Rect(62, y - size * 0.95, 62 + w + 70, y + size * 0.28), 26, 26)
    c.drawRRect(r, K.P((6, 10, 36), 235)); c.drawRRect(r, K.SP(YEL, 6))
    c.drawString(s, 97, y, f, K.P(YEL))


_SOLID_W = skia.ColorFilters.Matrix([0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 8, 0])
_SOLID_N = skia.ColorFilters.Matrix([0, 0, 0, 0, 14 / 255, 0, 0, 0, 0, 22 / 255, 0, 0, 0, 0, 62 / 255, 0, 0, 0, 8, 0])


def sticker(c, draw, pad=13):
    """the art cut out as a sticker: drawn once on its own surface, then a thick white outline (its solid silhouette grown
    by pad), a navy backing under any glass, the art, and one soft shadow under the lot"""
    s = skia.Surface(W, H); draw(s.getCanvas()); im = s.makeImageSnapshot()
    c.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.DropShadow(0, 18, 14, 14, K.C((0, 0, 0), 160))))
    c.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ImageFilter=skia.ImageFilters.Dilate(pad, pad, skia.ImageFilters.ColorFilter(_SOLID_W, None))))
    c.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ColorFilter=_SOLID_N))
    c.drawImage(im, 0, 0)
    c.restore()


# ---------------------------------------------------------------- a: the body and its three planes
def a():
    import figure as FG
    s = skia.Surface(W, H); c = s.getCanvas(); bg(c, 1450)
    ys = chrome(c, 'BODY PLANES', 'IN 14 MIN', 'sagittal, frontal, transverse', 134, 900)
    planes = [dict(kind='fro', pos=0.0, a=0.8, sv=0.87), dict(kind='tra', pos=0.6, a=0.95, size=0.9), dict(kind='sag', pos=0.0, a=0.8, sv=0.87)]
    sticker(c, lambda k: FG.draw(k, 1410, 1000, 890, planes=planes, shadow=False), 12)
    result(c, '3 CUTS', 900, 168)
    save(s, 'a')


# ---------------------------------------------------------------- b: Dana and the sagittal image
def scan_card(k, x0, y0, x1, y1, rot=0.0):
    """the sagittal CT picture cropped around L1 in a dark screen card, the crack lit, the amber ring on it"""
    import scan as S
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    k.save(); k.rotate(rot, cx, cy)
    rr = skia.RRect.MakeRectXY(skia.Rect(x0, y0, x1, y1), 30, 30)
    k.drawRRect(rr, K.P((8, 11, 20)))
    k.save(); k.clipRRect(rr, True)
    sc = 1.52
    mx = S.SGOX + (S.CRK0[0] + S.CRK1[0]) / 2 * S.SGU; my = S.SGOY + S.CRK0[1] * S.SGU      # the crack in image px
    gx = cx - 10 - (mx - S.SGW / 2) * sc; gy = cy + 10 - (my - S.SGH / 2) * sc
    S.sag_show(k, 0.65, gx, gy, sc, 1.0, 0.0)
    k.drawRRect(rr, skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(x0, y0), skia.Point(x0, y1)], [K.C((120, 170, 255), 34), K.C((0, 0, 0), 0), K.C((0, 0, 0), 90)], [0, 0.4, 1])))
    # the ring, drawn heavier than in the film so it survives 320 px
    px, py = cx - 10, cy + 10
    rx = (S.CRK0[0] - S.CRK1[0]) * S.SGU * sc / 2 + 40; ry = 96
    r = skia.Rect(px - rx, py - ry, px + rx, py + ry)
    g = K.SP(S.AMB, 30, 120); g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 16)); k.drawOval(r, g)
    k.drawOval(r, K.SP((40, 24, 0), 22, 150)); k.drawOval(r, K.SP(S.AMB, 14))
    k.restore()
    k.drawRRect(rr, K.SP((44, 58, 92), 10))
    k.restore()


def dana(k, x, y, sc):
    import cast as CA
    e = CA.E(wide=1.0, brow=0.9, worry=0.25, look=(0.55, -0.05), lid=1.0, jaw=0.55, glint=0.5, smile=-0.1)
    k.save(); k.translate(x, y); k.scale(sc, sc)
    CA.dana_figure(k, e, br=0.0, flick=0.6, light=0.3)
    k.restore()


def b():
    s = skia.Surface(W, H); c = s.getCanvas(); bg(c, 1450)
    ys = chrome(c, 'THE SCAN', 'LOOKED FINE', 'body planes and sections', 128, 800)
    sticker(c, lambda k: scan_card(k, 1420, 60, 1870, 800, 4.0), 12)
    sticker(c, lambda k: dana(k, 1190, 560, 2.75), 13)
    result(c, 'WRONG CUT?', 900, 150, 740)
    save(s, 'b')


# ---------------------------------------------------------------- c: the three section pictures
def c_():
    import boards_b as B
    s = skia.Surface(W, H); c = s.getCanvas(); bg(c, 1450)
    ys = chrome(c, 'SAME BODY', '3 CUTS', 'sagittal, frontal, transverse', 170, 800, col2=YEL, scope_size=68, top=260)

    def rot(k, fn, x, y, sc, deg):
        k.save(); k.rotate(deg, x, y); fn(k, x, y, sc); k.restore()
    sticker(c, lambda k: rot(k, B.sec_chest, 1650, 318, 0.92, 5.0), 12)
    sticker(c, lambda k: rot(k, B.sec_head, 1170, 330, 0.98, -5.0), 12)
    sticker(c, lambda k: rot(k, B.sec_trans, 1400, 800, 0.98, -2.0), 12)
    # one colour dot per cut, in the fixed plane colours, so the three stickers pair with the three names
    for (x, y), col in (((985, 110), B.SAG), ((1846, 96), B.FRO), ((1110, 660), B.TRA)):
        c.drawCircle(x, y, 34, K.P(WHITE)); c.drawCircle(x, y, 25, K.P(col))
    save(s, 'c')


if __name__ == '__main__':
    todo = sys.argv[1:] or ['a', 'b', 'c']
    for n in todo: dict(a=a, b=b, c=c_)[n]()
    print('thumbs ok', todo)
