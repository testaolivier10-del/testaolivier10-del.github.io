"""Three thumbnail concepts for AP Bio 03, Carbohydrates. Background in AP Biology's own green (thumbnail standard table:
centre #2A4F17, edge #13240A, sampled against thumbs/ref/apbio.png), faint grid, outlined pill, two line title (white, then
the accent #8CC86E), ONE yellow handwritten scope line, levlprep.com, bottom right corner clear. Art from the video's own
modules as white outlined stickers with a soft green glow.
  a  Sam looking up, a cracker with a check and a log with a cross, big "1 BOND" on the art
  b  the two rings: alpha (amber, cracker) against beta (teal, log), big alpha and beta letters
  c  three stores: the starch spiral, the glycogen bush and the cellulose cable with potato, liver and trunk
Run: python3 thumbs.py [a b c]   ->  out/thumb_a.png, thumb_b.png, thumb_c.png (1280 x 720)."""
import sys, math, numpy as np, skia
sys.path[:0] = ['/home/claude/lv_b03', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import kit as K
from PIL import Image
ACC, MID, DEEP = (140, 200, 110), (42, 79, 23), (19, 36, 10)
YEL = (255, 210, 63); WHITE = (255, 255, 255)
PILL = 'AP BIO  ·  UNIT 1'
W, H = 1920, 1080


def save(s, name):
    a = s.makeImageSnapshot().toarray()[:, :, :3][:, :, ::-1]
    Image.fromarray(np.ascontiguousarray(a)).resize((1280, 720), Image.LANCZOS).save(f'/home/claude/lv_b03/out/thumb_{name}.png')


def bg(c, cx=1400):
    sh = skia.GradientShader.MakeRadial(skia.Point(cx, 540), 1300, [K.C((52, 98, 30)), K.C(MID), K.C(DEEP)], [0, 0.45, 1])
    c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Shader=sh))
    for x in range(0, W, 96): c.drawLine(x, 0, x, H, K.SP((150, 220, 120), 2, 20))
    for y in range(0, H, 96): c.drawLine(0, y, W, y, K.SP((150, 220, 120), 2, 20))


def fit(s, size, maxw, kind='xb'):
    w = K.font(kind, size).measureText(s)
    return size if w <= maxw else size * maxw / w


def chrome(c, l1, l2, scope, size=132, maxw=860, scope_size=66, top=215):
    f = K.font('xb', 34); w = f.measureText(PILL)
    r = skia.RRect.MakeRectXY(skia.Rect(66, 62, 66 + w + 60, 128), 33, 33)
    c.drawRRect(r, K.P(DEEP, 200)); c.drawRRect(r, K.SP(ACC, 5)); c.drawString(PILL, 96, 107, f, K.P(ACC))
    y = top
    for s, col in ((l1, WHITE), (l2, ACC)):
        sz = fit(s, size, maxw); ft = K.font('xb', sz); y += sz * 0.9
        c.drawString(s, 62, y + 8, ft, K.P((8, 16, 4))); c.drawString(s, 62, y, ft, K.P(col)); y += sz * 0.2
    ys = y + scope_size * 1.5
    K.hand(c, scope, 70, ys, scope_size, YEL, 1.0)
    c.drawString('levlprep.com', 70, 1020, K.font('xb', 46), K.P((240, 248, 236)))
    return ys


_SOLID_W = skia.ColorFilters.Matrix([0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 8, 0])
_SOLID_G = skia.ColorFilters.Matrix([0, 0, 0, 0, 140 / 255, 0, 0, 0, 0, 200 / 255, 0, 0, 0, 0, 110 / 255, 0, 0, 0, 0.5, 0])
_SOLID_N = skia.ColorFilters.Matrix([0, 0, 0, 0, 14 / 255, 0, 0, 0, 0, 26 / 255, 0, 0, 0, 0, 10 / 255, 0, 0, 0, 8, 0])


def sticker(c, draw, pad=13, back=True):
    s = skia.Surface(W, H); draw(s.getCanvas()); im = s.makeImageSnapshot()
    c.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ImageFilter=skia.ImageFilters.Blur(34, 34, skia.TileMode.kDecal, skia.ImageFilters.Dilate(pad + 8, pad + 8, skia.ImageFilters.ColorFilter(_SOLID_G, None)))))
    c.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.DropShadow(0, 16, 12, 12, K.C((0, 0, 0), 150))))
    c.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ImageFilter=skia.ImageFilters.Dilate(pad, pad, skia.ImageFilters.ColorFilter(_SOLID_W, None))))
    if back: c.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ColorFilter=_SOLID_N))
    c.drawImage(im, 0, 0)
    c.restore()


def big(c, s, x, y, size, col, rot=0.0):
    """big heavy word in the art, white edged so it is part of the picture"""
    f = K.font('xb', size); w = f.measureText(s)
    def d(k):
        k.save(); k.rotate(rot, x, y); k.drawString(s, x - w / 2, y, f, K.P(col)); k.restore()
    sticker(c, d, 10, back=False)


def mark(c, x, y, r, ok):
    def d(k):
        k.drawCircle(x, y, r, K.P((40, 170, 90) if ok else (226, 70, 70)))
        p = K.SP(WHITE, r * 0.26); p.setStrokeCap(skia.Paint.kRound_Cap)
        if ok:
            pa = skia.Path(); pa.moveTo(x - r * .45, y + r * .02); pa.lineTo(x - r * .12, y + r * .36); pa.lineTo(x + r * .48, y - r * .34); k.drawPath(pa, p)
        else:
            k.drawLine(x - r * .38, y - r * .38, x + r * .38, y + r * .38, p); k.drawLine(x + r * .38, y - r * .38, x - r * .38, y + r * .38, p)
    sticker(c, d, 8, back=False)


def a():
    import cast as CA, story_a as SA
    s = skia.Surface(W, H); c = s.getCanvas(); bg(c, 1420)
    chrome(c, 'Carbohydrates', 'Sugar to Starch', 'same sugar, one bond apart', 118, 800, scope_size=60)
    e = CA.mix_e(CA.LOOKS['up_trunk'], CA.LOOKS['worried'], 0.45)
    lt = CA.DAY.with_(tint_a=0.0)

    def sam(k):
        k.save(); k.clipRect(skia.Rect(0, 0, W, 900))
        CA.draw_sam(k, 1560, 330, CA.S_CLOSE * 0.78, e, lt, 0.0, auto_blink=False); k.restore()
    sticker(c, sam, 13)
    import objects_a as OA
    sticker(c, lambda k: SA.cracker(k, 1120, 500, 190, rot=-10, shadow=False), 11)
    sticker(c, lambda k: OA.log(k, 1130, 770, 1.9), 11)
    mark(c, 1225, 415, 48, True); mark(c, 1262, 690, 48, False)
    big(c, '1 BOND', 1330, 1010, 140, YEL, -2)
    save(s, 'a')


def b():
    import sugar as SG, story_a as SA
    s = skia.Surface(W, H); c = s.getCanvas(); bg(c, 1420)
    chrome(c, 'Carbohydrates', 'Sugar to Starch', 'same sugar, one bond apart', 118, 800, scope_size=60)
    sticker(c, lambda k: SG.ring(k, 1180, 300, 1.25, 'alpha', lit={'OH1': (SG.ALPHA, 1.0)}, shadow=False), 12)
    sticker(c, lambda k: SG.ring(k, 1560, 650, 1.25, 'beta', lit={'OH1': (SG.BETA, 1.0)}, shadow=False), 12)
    big(c, 'α', 1560, 330, 280, SG.ALPHA); big(c, 'β', 1150, 760, 280, SG.BETA)
    sticker(c, lambda k: SA.cracker(k, 1790, 240, 170, rot=10, shadow=False), 10)
    sticker(c, lambda k: (k.save(), k.translate(1130, 960), SA.wood_chip(k, 0, 0, 0.8, 6), k.restore()), 10)
    save(s, 'b')


def c_():
    import sugar as SG, objects_b as OB
    s = skia.Surface(W, H); c = s.getCanvas(); bg(c, 1420)
    chrome(c, 'Carbohydrates', 'Sugar to Starch', 'starch, glycogen, cellulose', 118, 800, scope_size=60)
    sticker(c, lambda k: SG.chain_alpha(k, 1190, 250, 0.5, 12, u=1.0), 9)
    sticker(c, lambda k: SG.chain_alpha(k, 1660, 520, 0.15, 10, u=0.0, branches='glycogen'), 7)
    sticker(c, lambda k: SG.bundle(k, 1300, 720, 0.22, rows=4, n=6, hb=1.0), 8)
    sticker(c, lambda k: OB.draw(k, 'potato', 1010, 420, 0.9), 9)
    sticker(c, lambda k: OB.draw(k, 'liver', 1680, 180, 0.75), 9)
    sticker(c, lambda k: OB.draw(k, 'trunk', 960, 900, 0.8), 9)
    big(c, '3 CHAINS', 1420, 1000, 110, YEL, 0)
    save(s, 'c')


if __name__ == '__main__':
    todo = sys.argv[1:] or ['a', 'b', 'c']
    for n in todo: dict(a=a, b=b, c=c_)[n]()
    print('thumbs ok', todo)
