"""The thumbnail for A&P 03, Body Planes and Sections, to claude/levlprep-thumbnail-standard.md (2026-11-30):
A&P maroon background with the faint grid, outlined coral pill, the topic as the title (white, then coral), ONE yellow
handwritten scope line, the video's own body with its three planes big on the right as a white outlined sticker with a
coral glow, three plane name tags, levlprep.com bottom left, the bottom right corner clear.
Run: python3 thumb_one.py  ->  out/thumb.png (1280 x 720)"""
import sys, numpy as np, skia
sys.path[:0] = ['/home/claude/lv', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import kit as K, figure as FG
from PIL import Image
ACC = (236, 132, 108); MIDC = (79, 33, 23); EDGE = (36, 15, 10); YEL = (255, 210, 63); WHITE = (255, 255, 255)
W, H = 1920, 1080

s = skia.Surface(W, H); c = s.getCanvas()
# background: the A&P reference's maroon radial with the faint coral grid
sh = skia.GradientShader.MakeRadial(skia.Point(1420, 520), 1250, [K.C((112, 48, 38)), K.C((60, 22, 24)), K.C(EDGE)], [0, 0.45, 1])
c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Shader=sh))
for x in range(0, W, 96): c.drawLine(x, 0, x, H, K.SP(ACC, 2, 14))
for y in range(0, H, 96): c.drawLine(0, y, W, y, K.SP(ACC, 2, 14))

# pill, outlined in the accent
pill = 'A&P · CH 1'; f = K.font('xb', 44); w = f.measureText(pill)
r = skia.RRect.MakeRectXY(skia.Rect(66, 70, 66 + w + 72, 150), 40, 40)
c.drawRRect(r, K.P((40, 14, 12), 200)); c.drawRRect(r, K.SP(ACC, 5)); c.drawString(pill, 102, 125, f, K.P(ACC))

# title: the topic, title case, white then coral
ft = K.font('xb', 140)
for txt, col, y in (('Body Planes', WHITE, 350), ('and Sections', ACC, 515)):
    c.drawString(txt, 62, y + 8, ft, K.P((20, 6, 6), 200)); c.drawString(txt, 62, y, ft, K.P(col))
# the ONE yellow scope line
K.hand(c, 'sagittal, frontal, transverse', 72, 655, 70, YEL, 1.0)
c.drawString('levlprep.com', 70, 1012, K.font('xb', 52), K.P((246, 236, 232)))

# art: the body with its three planes as a sticker (white outline, coral glow, soft shadow)
planes = [dict(kind='fro', pos=0.0, a=0.62, sv=0.88), dict(kind='tra', pos=0.6, a=0.9, size=0.92), dict(kind='sag', pos=0.0, a=0.4, sv=0.88)]
art = skia.Surface(W, H); FG.draw(art.getCanvas(), 1375, 975, 820, planes=planes, shadow=False); im = art.makeImageSnapshot()
WHT = skia.ColorFilters.Matrix([0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 8, 0])
BACK = skia.ColorFilters.Matrix([0, 0, 0, 0, 52 / 255, 0, 0, 0, 0, 20 / 255, 0, 0, 0, 0, 18 / 255, 0, 0, 0, 8, 0])
GLOW = skia.ColorFilters.Matrix([0, 0, 0, 0, ACC[0] / 255, 0, 0, 0, 0, ACC[1] / 255, 0, 0, 0, 0, ACC[2] / 255, 0, 0, 0, 0.9, 0])
c.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ImageFilter=skia.ImageFilters.Blur(34, 34, skia.TileMode.kDecal, skia.ImageFilters.Dilate(16, 16, skia.ImageFilters.ColorFilter(GLOW, None)))))
c.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.DropShadow(0, 18, 14, 14, K.C((0, 0, 0), 170))))
c.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ImageFilter=skia.ImageFilters.Dilate(13, 13, skia.ImageFilters.ColorFilter(WHT, None))))
c.drawImage(im, 0, 0, skia.SamplingOptions(), skia.Paint(ColorFilter=BACK))
c.drawImage(im, 0, 0)
c.restore()

# three plane tags in the plane colours, each with a leader to its plane
def tag(txt, col, tx, ty, px, py):
    f = K.font('xb', 50); w = f.measureText(txt)
    c.drawLine(px, py, tx + (0 if tx > px else w + 56), ty - 18, K.SP(WHITE, 5))
    c.drawCircle(px, py, 13, K.P(WHITE)); c.drawCircle(px, py, 8, K.P(col))
    rr = skia.RRect.MakeRectXY(skia.Rect(tx, ty - 52, tx + w + 56, ty + 18), 35, 35)
    c.drawRRect(rr, K.P(col)); c.drawRRect(rr, K.SP((30, 10, 8), 4)); c.drawString(txt, tx + 28, ty, f, K.P((30, 10, 8)))
S, F, T = FG.COL['sag'], FG.COL['fro'], FG.COL['tra']
sp = FG.plane_point(1375, 975, 820, 'sag', 0.0, 0.5, 0.78); fp = FG.plane_point(1375, 975, 820, 'fro', 0.0, 0.85, 0.8)
tp = FG.plane_point(1375, 975, 820, 'tra', 0.6, 0.92, 0.5)
tag('sagittal', S, 1000, 200, *sp); tag('frontal', F, 1530, 470, *fp); tag('transverse', T, 1470, 650, *tp)

a = s.makeImageSnapshot().toarray()[:, :, :3][:, :, ::-1]
Image.fromarray(np.ascontiguousarray(a)).resize((1280, 720), Image.LANCZOS).save('/home/claude/lv/out/thumb.png')
print('ok')
