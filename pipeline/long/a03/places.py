"""The two places of yt-ap-03's story.
READING ROOM at night (world = the 1920x1080 frame of the medium shot; Dana's origin at (DX, DY), scale DS):
  back(c, t)      the far layer: dim shelves, binders, a small warm lamp whose glow breathes, haze
  dana_layer      the chair and Dana (bust)
  screen_edge     the near layer: the dark back edge of her monitor in the frame's corner, its light, dust in the light
  (the medium shot with her arms on the desk was removed after review; her hands appear only in the top down inserts)
EMERGENCY BAY from straight above (world = 1920x1080 at zoom 1; Leo's origin at (LX, LY), scale LS):
  bay(c, t, e, ...)  floor, bed, mattress, pillow with its dent, rails, IV pole and line, Leo, blanket, night or day light.
Also: phone_top and mouse_top (the desk from straight above for the two hand inserts), car_card, calm_dark."""
import sys, math
sys.path[:0] = ['/home/claude/lv', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import numpy as np
import skia
import kit as K
from kit import C, P, SP, sm, W, H, blur
from fin import finish, camera, glow, lgrad, rr, poly, mixc
import cast as CA
from lpk import smooth_closed

DX, DY, DS = 960.0, 286.0, 1.08                              # Dana in the reading room
LX, LY, LS = 960.0, 232.0, 0.95                              # Leo in the bay

_BACK = None
SCREEN = skia.BlendMode.kScreen


def rglow(c, cx, cy, rx, ry, col, a, mode=SCREEN):
    """a soft elliptical glow as a radial gradient (cheap: no blur)"""
    if a <= 0.5: return
    m = skia.Matrix(); m.setScale(1.0, ry / rx, cx, cy)
    sh = skia.GradientShader.MakeRadial(skia.Point(cx, cy), rx, [C(col, a), C(col, a * 0.45), C(col, 0)], [0, 0.45, 1], localMatrix=m)
    c.drawRect(skia.Rect(cx - rx, cy - ry, cx + rx, cy + ry), skia.Paint(Shader=sh, BlendMode=mode, AntiAlias=True))



def _back_static(c):
    lgrad(c, (-400, -300, W + 400, H + 200), (15, 21, 46), (9, 13, 30))
    # left: a tall shelf unit with binders and books (dim)
    c.drawRect(skia.Rect(150, 120, 720, 760), P((22, 27, 52)))
    for y in (130, 330, 540):
        c.drawRect(skia.Rect(170, y, 700, y + 180), P((13, 17, 36)))
        c.drawRect(skia.Rect(170, y + 180, 700, y + 190), P((40, 44, 70)))
    rs = np.random.default_rng(4)
    for (y, n, x0) in ((130, 5, 190), (330, 4, 430), (540, 6, 200)):
        x = x0
        for i in range(n):
            w = rs.uniform(34, 52); h = rs.uniform(120, 165); col = [(52, 64, 96), (40, 52, 84), (64, 60, 92), (46, 70, 92)][i % 4]
            c.drawRect(skia.Rect(x, y + 180 - h, x + w, y + 180), P(col)); c.drawRect(skia.Rect(x + w * 0.3, y + 180 - h * 0.78, x + w * 0.7, y + 180 - h * 0.5), P((90, 102, 136), 150))
            x += w + rs.uniform(3, 9)
    c.drawRect(skia.Rect(470, 640, 660, 660), P((60, 66, 96))); c.drawRect(skia.Rect(490, 664, 650, 684), P((50, 56, 86))); c.drawRect(skia.Rect(480, 688, 670, 720), P((66, 70, 98)))
    # right: a wall shelf with books, a side table with the small lamp
    c.drawRect(skia.Rect(1190, 300, 1680, 318), P((78, 54, 50)))
    x = 1220
    for i in range(7):
        w = rs.uniform(26, 44); h = rs.uniform(100, 150); col = [(70, 78, 104), (96, 72, 66), (60, 74, 100), (110, 84, 66)][i % 4]
        c.drawRect(skia.Rect(x, 300 - h, x + w, 300), P(col)); x += w + rs.uniform(2, 8)
    c.save(); c.translate(1560, 300); c.rotate(-16); c.drawRect(skia.Rect(0, -128, 34, 0), P((80, 86, 110))); c.restore()
    c.drawRect(skia.Rect(1600, 262, 1720, 280), P((70, 76, 100))); c.drawRect(skia.Rect(1610, 282, 1710, 300), P((60, 66, 92)))
    c.drawRect(skia.Rect(1090, 640, 1630, 664), P((62, 46, 46))); c.drawRect(skia.Rect(1110, 664, 1610, 900), P((34, 30, 44)))
    for i, (x0, h, col) in enumerate(((1140, 150, (120, 70, 50)), (1182, 120, (150, 96, 62)), (1218, 136, (100, 60, 52)))):
        c.drawRect(skia.Rect(x0, 640 - h, x0 + 34, 640), P(col))
    # the lamp: base, arm, shade
    c.drawOval(skia.Rect(1410, 622, 1500, 646), P((40, 36, 48)))
    c.drawLine(1456, 632, 1490, 520, SP((50, 46, 60), 7)); c.drawLine(1490, 520, 1410, 468, SP((50, 46, 60), 7))
    sh = poly([(1350, 500), (1378, 428), (1442, 446), (1426, 526)]); c.drawPath(sh, P((206, 150, 84)))
    c.drawOval(skia.Rect(1356, 492, 1424, 536), P((255, 226, 160)))


def back(c, t, a=1.0):
    """the far layer (soft, hazy) and the lamp's breathing glow"""
    global _BACK
    if _BACK is None:
        S = skia.Surface(W + 800, H + 500); cc = S.getCanvas(); cc.translate(400, 300)
        cc.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.Blur(4.5, 4.5))); _back_static(cc); cc.restore()
        cc.drawRect(skia.Rect(-400, -300, W + 400, H + 200), P((20, 28, 64), 86))                       # haze
        _BACK = S.makeImageSnapshot()
    c.drawImage(_BACK, -400, -300)
    b = 0.86 + 0.09 * math.sin(t * 0.9) + 0.05 * math.sin(t * 2.3 + 1)
    rglow(c, 1390, 540, 420, 400, (255, 170, 80), 120 * b); rglow(c, 1390, 512, 130, 120, (255, 214, 150), 170 * b)
    rglow(c, 1370, 664, 300, 60, (255, 170, 90), 70 * b)


def chair(c):
    c.save(); c.translate(DX, DY); c.scale(DS, DS)
    c.drawRRect(rr(-196, 96, 196, 560, 46), P((13, 17, 36))); c.drawRRect(rr(-186, 104, 186, 560, 40), P((20, 26, 50)))
    c.drawRRect(rr(-186, 104, -150, 560, 18), P((40, 60, 104), 120))
    c.restore()


def dana_layer(c, t, e, br=0.0, flick=0.0, tilt=0.0, hx=0.0, hy=0.0):
    chair(c)
    c.save(); c.translate(DX, DY); c.scale(DS, DS)
    CA.dana_figure(c, e, br=br, flick=flick, tilt=tilt, hx=hx, hy=hy)
    c.restore()


_EDGE = None


def screen_edge(c, t, flick=0.0, a=1.0):
    """the near corner of the frame in the close shots: the dark back edge of the monitor she is reading (out of focus), its
    cool light spilling toward her. Drawn in screen space."""
    global _EDGE
    if _EDGE is None:
        S = skia.Surface(520, 1160); cc = S.getCanvas(); cc.translate(60, 40)
        cc.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.Blur(7, 7)))
        cc.drawPath(poly([(-120, -80), (170, -80), (300, 1200), (-120, 1200)]), P((6, 8, 20)))
        cc.drawPath(poly([(170, -80), (192, -80), (322, 1200), (300, 1200)]), P((128, 184, 255)))
        cc.drawPath(poly([(-120, 200), (70, 180), (150, 900), (-120, 940)]), P((11, 14, 30)))
        cc.restore(); _EDGE = S.makeImageSnapshot()
    c.drawImage(_EDGE, -60, -40, skia.SamplingOptions(skia.FilterMode.kLinear), P((255, 255, 255), 255 * a))
    rglow(c, 300, 560, 260, 620, (110, 165, 255), (46 + 16 * flick) * a)
    rs = np.random.default_rng(11)
    for k in range(18):                                       # dust in the screen light
        x0, y0 = rs.uniform(250, 700), rs.uniform(150, 950); sp_ = rs.uniform(4, 12); ph = rs.uniform(0, 6.28); r = rs.uniform(1.4, 3.2)
        x = x0 + 26 * math.sin(t * 0.21 + ph); p = (t * sp_ + ph * 40) % 240; y = y0 - p + 120 + 9 * math.sin(t * 0.7 + ph)
        ed = min(1.0, p / 30, (240 - p) / 30)
        c.drawCircle(x, y, r, P((190, 220, 255), (22 + 36 * (0.5 + 0.5 * math.sin(t * 1.3 + ph))) * a * ed * max(0.0, 1 - (x - 250) / 520)))


def reading_room(c, t, e, z=1.0, fx=W / 2, fy=H / 2, ox=W / 2, oy=H / 2, br=0.0, flick=0.0, tilt=0.0, hx=0.0, hy=0.0, edge=1.0):
    """Dana's close shot through a camera (zoom z about the world point fx, fy landing at ox, oy): the hazy far wall with the
    lamp (it moves less than she does: depth), Dana in her chair, the monitor's dark edge in the near corner."""
    c.save(); camera(c, 1 + (z - 1) * 0.55, fx, fy, ox, oy); back(c, t); c.restore()
    c.save(); camera(c, z, fx, fy, ox, oy)
    dana_layer(c, t, e, br, flick, tilt, hx, hy)
    c.restore()
    if edge > 0.01: screen_edge(c, t, flick, edge)


# ============================================================================================ the emergency bay from above
_BAY = None
_NIGHT = None
BED_W = 404.0


def _bay_static(c):
    """floor, bed frame, mattress, pillow (in Leo's units, origin between his eyes)"""
    c.drawRect(skia.Rect(-1500, -900, 1500, 2300), P((150, 166, 176)))
    for i in range(-10, 11):
        c.drawLine(i * 300 + 150, -900, i * 300 + 150, 2300, SP((132, 148, 160), 3))
        c.drawLine(-1500, i * 300 + 60, 1500, i * 300 + 60, SP((132, 148, 160), 3))
    wx, d0, d1 = -862.0, 215.0, 575.0                         # the wall on his right with the open door (DOOR)
    c.drawRect(skia.Rect(-1600, -900, wx, 2300), P((98, 112, 126))); c.drawRect(skia.Rect(wx - 14, -900, wx, 2300), P((150, 164, 176)))
    c.drawRect(skia.Rect(-1600, d0, wx, d1), P((176, 170, 162)))
    for yy in (d0 - 20, d1): c.drawRect(skia.Rect(wx - 44, yy, wx + 12, yy + 20), P((56, 66, 82)))
    c.drawLine(wx - 8, d1 + 4, wx - 250, d1 + 150, SP((72, 84, 100), 14))                               # the door leaf, swung open into the corridor
    # a curtain track and the curtain's folds along the top (the bay's far side)
    c.drawRect(skia.Rect(-1500, -560, 1500, -500), P((120, 150, 166)))
    for i in range(-25, 26): c.drawOval(skia.Rect(i * 60 - 34, -574, i * 60 + 34, -486), P((136, 168, 184) if i % 2 else (150, 182, 196)))
    # the bed's shadow on the floor, frame, head board
    CA.soft(c, skia.Path().addRRect(rr(-BED_W - 30, -330, BED_W + 70, 1640, 40)), (30, 44, 70), 110, 22)
    c.drawRRect(rr(-BED_W - 34, -344, BED_W + 34, 1600, 30), P((108, 128, 142)))
    c.drawRRect(rr(-BED_W - 44, -372, BED_W + 44, -316, 16), P((126, 146, 158))); c.drawRRect(rr(-BED_W - 44, -372, BED_W + 44, -356, 8), P((156, 174, 184)))
    c.drawRRect(rr(-BED_W, -310, BED_W, 1570, 34), P((196, 212, 220))); c.drawRRect(rr(-BED_W + 14, -296, BED_W - 26, 1556, 26), P((208, 222, 228)))
    # side rails seen from above: a long bar on posts, each side
    for sx in (-1, 1):
        x = sx * (BED_W + 62)
        CA.soft(c, skia.Path().addRRect(rr(x - 12 + 10, 60 + 16, x + 12 + 10, 830 + 16, 12)), (30, 44, 70), 90, 8)
        for yy in (110, 440, 780): c.drawRRect(rr(min(x, sx * BED_W), yy - 9, max(x, sx * BED_W), yy + 9, 6), P((120, 138, 152)))
        c.drawRRect(rr(x - 13, 60, x + 13, 830, 13), P((176, 190, 200))); c.drawRRect(rr(x - 13, 60, x - 5, 830, 4), P((214, 224, 230)))
    # pillow with the dent his head makes
    CA.soft(c, skia.Path().addRRect(rr(-282 + 8, -222 + 12, 286 + 8, 168 + 12, 54)), (60, 84, 110), 90, 14)
    pil = smooth_closed([(-270, -200), (-140, -226), (0, -220), (140, -226), (270, -200), (290, -30), (270, 150), (140, 170), (0, 162), (-140, 170), (-270, 150), (-290, -30)])
    c.drawPath(pil, P((244, 248, 250)))
    c.save(); c.clipPath(pil, skia.ClipOp.kIntersect, True)
    c.drawPath(pil, SP((206, 220, 230), 16))
    CA.soft_oval(c, skia.Rect(-190, -230, 190, 212), (176, 196, 216), 235)
    for a_ in (-150, -118, -62, -30, 30, 62, 150, 180, 210):
        ca, sa = math.cos(math.radians(a_)), math.sin(math.radians(a_))
        c.drawLine(110 * ca, -20 + 128 * sa, 200 * ca, -20 + 190 * sa, SP((204, 218, 230), 7))
    c.restore()


def blanket(c, br=0.0):
    """the blanket up to his chest (Leo's units) with his body under it: the hips, two legs as soft ridges with a valley
    between, the feet, drape folds; a breath lifts the fold at his chest and the light on it"""
    y0 = 338 - 5.0 * br
    b = poly([(-BED_W + 2, y0 + 10), (-200, y0 + 5), (0, y0 - 4), (200, y0 + 5), (BED_W - 2, y0 + 10), (BED_W - 2, 1562), (-BED_W + 2, 1562)])
    q = skia.Path(b); q.offset(0, -10); CA.soft(c, q, (60, 90, 120), 60, 8)
    BL, SHD, HIL = (224, 234, 237), (198, 213, 221), (246, 250, 251)
    c.drawPath(b, P(BL))
    c.save(); c.clipPath(b, skia.ClipOp.kIntersect, True)
    for sx in (-1, 1):                                        # each leg is one long ridge: the thigh from the hip just below the fold, tapering to the knee, the shin to the foot
        leg = CA.limb([(sx * 98, y0 + 40), (sx * 98, y0 + 150), (sx * 94, 760), (sx * 88, 1040), (sx * 82, 1300), (sx * 78, 1470)], [186, 184, 164, 132, 112, 104])
        c.drawPath(leg, P((236, 243, 245))); c.drawPath(CA.diffp(leg, (-12, 0)), P(SHD)); c.drawPath(CA.diffp(leg, (8, 0)), P(HIL))
        ft = smooth_closed([(sx * 78 - 46, 1440), (sx * 78, 1404), (sx * 78 + 46, 1440), (sx * 78 + 40, 1506), (sx * 78, 1522), (sx * 78 - 40, 1506)])
        c.drawPath(ft, P((240, 246, 247))); c.drawPath(CA.diffp(ft, (-9, -6)), P(SHD))
        for (p0, p1, p2, wd) in (((sx * 196, 520), (sx * 256, 640), (sx * 336, 700), 7), ((sx * 182, 800), (sx * 266, 900), (sx * 384, 940), 6), ((sx * 150, 1180), (sx * 240, 1260), (sx * 390, 1290), 6)):
            pp = skia.Path(); pp.moveTo(*p0); pp.quadTo(*p1, *p2); c.drawPath(pp, SP(SHD, wd, 190)); pp.offset(0, -7); c.drawPath(pp, SP(HIL, wd * 0.6, 150))
    vl = skia.Path(); vl.moveTo(0, y0 + 110); vl.cubicTo(-5, 800, 5, 1150, 0, 1450); c.drawPath(vl, SP((196, 211, 220), 16)); c.drawPath(vl, SP((182, 199, 211), 6))       # the valley between his legs
    CA.soft_oval(c, skia.Rect(-180, y0 + 20, 180, y0 + 340 + 14 * br), (255, 255, 255), 70 + 100 * br)
    fold = smooth_closed([(-BED_W, y0 + 12), (-200, y0 + 2), (0, y0 - 10), (200, y0 + 2), (BED_W, y0 + 12), (BED_W, y0 + 72), (200, y0 + 60), (0, y0 + 46), (-200, y0 + 60), (-BED_W, y0 + 72)])
    c.drawPath(fold, P((244, 249, 250)))
    fl = skia.Path(); fl.moveTo(-BED_W, y0 + 72); fl.cubicTo(-200, y0 + 58, -100, y0 + 46, 0, y0 + 46); fl.cubicTo(100, y0 + 46, 200, y0 + 58, BED_W, y0 + 72); c.drawPath(fl, SP((196, 212, 220), 5))
    c.restore()


def _ivpole(c, t):
    """the IV pole from straight above: five legs on casters, the pole's top with its hook bar, the bag hanging from one
    hook with its drip chamber, and the line running unbroken to the tape on the back of his left hand"""
    px, py = 650, 230
    CA.soft_oval(c, skia.Rect(px - 150, py - 140, px + 180, py + 190), (30, 44, 70), 120)
    for k in range(5):
        a = math.radians(72 * k - 90); ex, ey = px + 128 * math.cos(a), py + 128 * math.sin(a)
        c.drawLine(px, py, ex, ey, SP((136, 152, 166), 15)); c.drawLine(px, py, ex, ey, SP((176, 190, 202), 5))
        c.drawCircle(ex, ey, 17, P((70, 82, 98))); c.drawCircle(ex, ey, 8, P((120, 134, 150)))
    c.drawCircle(px, py, 22, P((120, 136, 152)))
    sway = 2.0 * math.sin(t * 0.8)
    c.drawLine(px - 70, py - 22, px + 70, py + 22, SP((214, 224, 232), 10))                             # the hook bar at the top of the pole
    for sg in (-1, 1): c.drawCircle(px + sg * 70, py + sg * 22, 9, SP((214, 224, 232), 5))
    c.drawCircle(px, py, 13, P((238, 243, 247))); c.drawCircle(px - 3, py - 3, 5, P((255, 255, 255)))
    bx, by = px + 70 + sway, py + 22
    bag = smooth_closed([(bx - 44, by + 16), (bx - 16, by + 4), (bx + 16, by + 4), (bx + 44, by + 16), (bx + 48, by + 120), (bx + 30, by + 146), (bx - 30, by + 146), (bx - 48, by + 120)])
    CA.soft_oval(c, skia.Rect(bx - 60, by + 10, bx + 76, by + 176), (30, 44, 70), 110)
    c.drawPath(bag, P((222, 238, 247), 240)); c.drawPath(CA.diffp(bag, (-7, -5)), P((176, 208, 230), 240))
    c.drawRRect(rr(bx - 26, by + 44, bx + 26, by + 92, 5), P((250, 252, 254))); c.drawLine(bx - 16, by + 58, bx + 16, by + 58, SP((120, 150, 190), 3)); c.drawLine(bx - 16, by + 72, bx + 8, by + 72, SP((120, 150, 190), 3))
    c.drawRRect(rr(bx - 8, by + 144, bx + 8, by + 178, 6), P((206, 226, 240)))                          # the drip chamber
    wr = CA.L_ARM['l']['wr']; hx, hy = wr[0] - 4, wr[1] + 52
    tube = skia.Path(); tube.moveTo(bx, by + 176); tube.cubicTo(bx - 30, by + 330, 470, 470, 400, 560); tube.cubicTo(340, 640, hx + 110, hy + 60, hx + 12, hy + 3)
    c.drawPath(tube, SP((40, 60, 90), 9, 70)); c.drawPath(tube, SP((232, 244, 250), 4.6))
    return hx, hy


def bay_leo(c, t, e, br=0.0, fing=0.0, tilt=0.0, hx=0.0, hy=0.0, hitch=0.0):
    """everything in the bay in Leo's units (no light yet)"""
    global _BAY
    if _BAY is None:
        rec = skia.PictureRecorder(); cc = rec.beginRecording(skia.Rect(-1600, -1000, 1600, 2400)); _bay_static(cc); _BAY = rec.finishRecordingAsPicture()
    c.drawPicture(_BAY)
    CA.soft_oval(c, skia.Rect(-106 + hx, -150 + hy, 118 + hx, 134 + hy), (60, 84, 110), 160)                         # his head's shadow in the pillow's dent
    CA.soft(c, skia.Path().addRRect(rr(-196, 124, 212, 356, 60)), (60, 84, 110), 80, 16)
    CA.leo_figure(c, e, br=br, blanket=blanket, fing=fing, tilt=tilt, hx=hx, hy=hy, hitch=hitch)
    hx_, hy_ = _ivpole(c, t)
    c.save(); c.translate(hx_, hy_); c.rotate(-8)
    c.drawRRect(rr(-22, -13, 24, 15, 3), P((246, 244, 236), 240)); c.drawRRect(rr(-22, -13, 24, -9, 2), P((214, 208, 196), 200)); c.restore()


_SOFT = {}
DOOR = (-862.0, 215.0, 575.0)                                 # the wall's x, the door opening from y to y


def _soft_img(key, x0, y0, x1, y1, sc, sig, draw):
    """a blurred picture painted once at a small size (it is soft, so it scales up cleanly); returns (image, world rect)"""
    if key not in _SOFT:
        S = skia.Surface(int((x1 - x0) * sc), int((y1 - y0) * sc)); cc = S.getCanvas(); cc.clear(0); cc.scale(sc, sc); cc.translate(-x0, -y0)
        cc.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.Blur(sig, sig))); draw(cc); cc.restore()
        _SOFT[key] = (S.makeImageSnapshot(), skia.Rect(x0, y0, x1, y1))
    return _SOFT[key]


def _door_light(cc):
    wx, d0, d1 = DOOR
    w = poly([(wx - 40, d0 + 14), (-60, 10), (-60, 830), (wx - 40, d1 - 14)])
    g = skia.GradientShader.MakeLinear([skia.Point(wx, 0), skia.Point(-100, 0)], [C((255, 190, 116), 150), C((255, 186, 112), 92), C((255, 184, 110), 52), C((255, 184, 110), 40), C((255, 184, 110), 0)], [0, 0.36, 0.58, 0.8, 1])
    cc.drawPath(w, skia.Paint(Shader=g, AntiAlias=True))


def _person_shadow(L, shw, hr):
    """the shadow a person standing in the doorway throws along the floor: the body, real shoulders, the head set on them.
    L = how long it falls, shw = half the shoulder width, hr = the head's radius"""
    def draw(cc):
        col = P((8, 12, 34))
        cc.drawPath(smooth_closed([(-420, -shw * 0.42), (L * 0.5, -shw * 0.6), (L - 70, -shw * 0.96), (L - 22, -shw), (L + 6, -shw * 0.7), (L + 14, 0), (L + 6, shw * 0.7), (L - 22, shw), (L - 70, shw * 0.96), (L * 0.5, shw * 0.6), (-420, shw * 0.42)]), col)
        cc.drawRect(skia.Rect(L - 4, -hr * 0.62, L + hr * 0.7, hr * 0.62), col)                         # a short, thick neck
        cc.drawOval(skia.Rect(L + hr * 0.3, -hr, L + hr * 2.3, hr), col)
    return draw


def bay(c, t, e, z=1.0, fx=0.0, fy=350.0, ox=W / 2, oy=H / 2, br=0.0, fing=0.0, tilt=0.0, hx=0.0, hy=0.0, hitch=0.0, day=0.0, door=1.0, visitors=0.0):
    """the emergency bay from straight above through a camera: zoom z about Leo's point (fx, fy) (his units).
    day 0 = night (dim, a pool of light on the bed; warm light from the door on his right falls soft edged across the floor,
    the rail, the blanket and his near arm), 1 = daylight. door 0..1: someone passes the door (the warm light dips);
    visitors 0..1: the spine team's shadows come in from the door, fall across floor, rail and blanket, and stop."""
    c.save(); c.translate(ox, oy); c.scale(z * LS, z * LS); c.translate(-fx, -fy)
    bay_leo(c, t, e, br, fing, tilt, hx, hy, hitch)
    R = skia.Rect(-1600, -1000, 1600, 2400)
    lin = skia.SamplingOptions(skia.FilterMode.kLinear)
    if day < 0.99:
        n = 1 - day
        global _NIGHT
        if _NIGHT is None:                                    # night: the room falls away from the pool of light over the bed (painted once, small; it is smooth)
            S_ = skia.Surface(400, 425); cc = S_.getCanvas(); cc.scale(0.125, 0.125); cc.translate(1600, 1000)
            m = skia.Matrix(); m.setScale(1.0, 1.3, 0, 260)
            g = skia.GradientShader.MakeRadial(skia.Point(0, 260), 1700, [C((40, 56, 130), 50), C((30, 44, 112), 118), C((18, 26, 76), 200), C((14, 20, 60), 222)], [0, 0.3, 0.62, 1], localMatrix=m)
            cc.clear(0); cc.drawRect(R, skia.Paint(Shader=g)); _NIGHT = S_.makeImageSnapshot()
        c.drawImageRect(_NIGHT, R, lin, skia.Paint(Alphaf=n))
        wx, d0, d1 = DOOR
        c.drawRect(skia.Rect(-1600, d0, wx, d1), P((255, 206, 140), 150 * n * (0.5 + 0.5 * door)))                       # the lit corridor through the open door
        im, rc = _soft_img('door', -1000, -120, 0, 960, 0.25, 11.0, _door_light)
        c.drawImageRect(im, rc, lin, skia.Paint(Alphaf=n * (0.45 + 0.55 * door)))
        if visitors > 0.01:
            for j, (yy, ang, L, shw, hr, d) in enumerate(((292, -8.0, 500, 124, 58, 0.0), (414, 2.0, 600, 100, 50, 0.3), (498, 9.0, 430, 136, 62, 0.58))):
                u = sm((visitors - d) / 0.4)                  # one after another; each arrives and stops
                if u <= 0.001: continue
                im, rc = _soft_img(('person', j), -520, -220, 820, 220, 0.25, 9.0, _person_shadow(L, shw, hr))
                c.save(); c.translate(wx - 20 - 600 * (1 - u), yy); c.rotate(ang)
                c.drawImageRect(im, rc, lin, skia.Paint(Alphaf=0.46 * n * min(1.0, u * 2.5))); c.restore()
    if day > 0.01:
        c.drawRect(R, P((236, 226, 214), 255 * day, BlendMode=skia.BlendMode.kMultiply))                 # morning: a warm room
        g = skia.GradientShader.MakeLinear([skia.Point(900, -400), skia.Point(-500, 700)], [C((255, 232, 180), 120 * day), C((255, 232, 180), 40 * day), C((255, 232, 180), 0)], [0, 0.5, 1])
        c.drawRect(R, skia.Paint(Shader=g))                   # soft sun from the window on his left (no hard edges)
    c.restore()


# ============================================================================================ inserts and cards
def phone_top(c, t, lit=0.0, down=0.0):
    """the desk phone from straight above, filling the frame; returns the centre of the speaker key.
    down 0..1: the key is pushed in; lit 0..1: its light is on."""
    lgrad(c, (-400, -300, W + 400, H + 300), (30, 38, 70), (18, 24, 48))
    rglow(c, 650, 200, 1100, 700, (90, 140, 230), 60)
    PS, PX, PY = 0.5, 400.0, 16.0
    c.save(); c.translate(PX, PY); c.scale(PS, PS)
    cord = skia.Path(); cord.moveTo(420, 1160); cord.cubicTo(380, 1600, 1000, 1500, 760, 2500); c.drawPath(cord, SP((12, 16, 32), 16))
    CA.soft(c, skia.Path().addRRect(rr(250 + 16, 60 + 26, 1700 + 16, 1180 + 26, 60)), (2, 4, 12), 170, 30)
    c.drawRRect(rr(250, 60, 1700, 1180, 60), P((40, 48, 76))); c.drawRRect(rr(250, 60, 1700, 84, 30), P((92, 114, 170), 150))
    # handset in its cradle on the left
    CA.soft(c, skia.Path().addRRect(rr(330 + 10, 130 + 16, 640 + 10, 1100 + 16, 120)), (2, 4, 12), 140, 16)
    c.drawRRect(rr(330, 130, 640, 1100, 120), P((24, 30, 52))); c.drawRRect(rr(352, 150, 618, 440, 100), P((50, 60, 92))); c.drawRRect(rr(352, 800, 618, 1080, 100), P((50, 60, 92)))
    c.drawRRect(rr(352, 150, 372, 1080, 10), P((80, 100, 150), 90))
    # display and keypad
    c.drawRRect(rr(740, 140, 1600, 330, 16), P((16, 30, 44))); c.drawRRect(rr(756, 156, 1584, 314, 10), P((60, 128, 140)))
    for j in range(3): c.drawRRect(rr(790, 186 + j * 38, 1100 + (j % 2) * 160, 204 + j * 38, 6), P((180, 236, 232), 170))
    for r in range(4):
        for q in range(3):
            x0, y0 = 760 + q * 172, 400 + r * 150
            c.drawRRect(rr(x0 + 4, y0 + 8, x0 + 144, y0 + 122, 18), P((14, 18, 34))); c.drawRRect(rr(x0, y0, x0 + 140, y0 + 112, 18), P((78, 90, 128))); c.drawRRect(rr(x0, y0, x0 + 140, y0 + 14, 8), P((120, 136, 180), 150))
            c.drawRRect(rr(x0 + 52, y0 + 44, x0 + 88, y0 + 70, 5), P((176, 190, 226), 190))
    # the column of function keys on the right; the speaker key is the lowest, with a small loudspeaker drawn on it
    kx, ky = 1310, 850
    for j in range(3):
        y0 = 400 + j * 150
        c.drawRRect(rr(kx + 4, y0 + 8, kx + 264, y0 + 122, 18), P((14, 18, 34))); c.drawRRect(rr(kx, y0, kx + 260, y0 + 112, 18), P((66, 76, 110))); c.drawRRect(rr(kx + 30, y0 + 46, kx + 150, y0 + 66, 6), P((150, 164, 200), 170))
    d = 7 * down
    c.drawRRect(rr(kx + 4, ky + 8, kx + 264, ky + 122, 18), P((10, 14, 28)))
    col = mixc((70, 96, 100), (96, 230, 160), lit)
    c.drawRRect(rr(kx + d * 0.5, ky + d, kx + 260 + d * 0.5, ky + 112 + d, 18), P(col)); c.drawRRect(rr(kx + d * 0.5, ky + d, kx + 260 + d * 0.5, ky + 14 + d, 8), P((200, 255, 230), 110 * (1 - down)))
    sx, sy = kx + 70 + d * 0.5, ky + 56 + d; ic = mixc((190, 214, 214), (16, 60, 44), lit)
    c.drawPath(poly([(sx - 22, sy - 12), (sx - 6, sy - 12), (sx + 14, sy - 28), (sx + 14, sy + 28), (sx - 6, sy + 12), (sx - 22, sy + 12)]), P(ic))
    for j in (1, 2): c.drawArc(skia.Rect(sx + 14 - j * 22, sy - j * 22, sx + 14 + j * 22, sy + j * 22), -42, 84, False, SP(ic, 6))
    if lit > 0.02:
        c.drawRRect(rr(kx - 30, ky - 30, kx + 290, ky + 142, 40), P((110, 255, 180), 150 * lit, MaskFilter=blur(34), BlendMode=skia.BlendMode.kScreen))
    c.restore()
    return (PX + PS * (kx + 190), PY + PS * (ky + 62 + d))


def mouse_top(c, t, wheel=0.0, click=0.0, on_wheel=True):
    """Dana's desk from straight above at the mouse: the mouse on its pad (true size against her hand: 0.6 hand lengths
    long), the edge of the keyboard (a key about a fingertip wide), the screens' light from the top of the frame.
    wheel: how far the wheel's surface has turned (px, toward the palm); click 0..1: the left button goes down."""
    lgrad(c, (-400, -300, W + 400, H + 300), (34, 44, 82), (17, 22, 46))
    rglow(c, 900, -60, 1300, 620, (96, 150, 240), 90)
    Hh = CA.MOUSE_H; s = Hh['s']; _, tip = CA.mouse_pose(0.0, 0.0)
    ML = 0.6 * 105 * s; MW = ML * 0.64
    mxc = tip[0] + (0.0 if on_wheel else MW * 0.2); wy_ = tip[1] - 9.0; yf = wy_ - ML * 0.25                  # the index nail lies on the wheel
    # the pad
    px0, py0, px1, py1 = mxc - 300, yf - 150, mxc + 330, yf + ML + 250
    CA.soft(c, skia.Path().addRRect(rr(px0 + 6, py0 + 9, px1 + 6, py1 + 9, 26)), (2, 4, 12), 130, 10)
    c.drawRRect(rr(px0, py0, px1, py1, 26), P((22, 28, 52))); c.drawRRect(rr(px0 + 5, py0 + 5, px1 - 5, py1 - 5, 22), SP((52, 66, 108), 2.5))
    # the keyboard's right end
    kx1 = px0 - 46; ky0 = yf - 120; pitch = 46.0
    CA.soft(c, skia.Path().addRRect(rr(-80 + 8, ky0 + 12, kx1 + 8, ky0 + 5 * pitch + 44 + 12, 16)), (2, 4, 12), 150, 10)
    c.drawRRect(rr(-80, ky0, kx1, ky0 + 5 * pitch + 44, 16), P((32, 39, 64))); c.drawRRect(rr(-80, ky0, kx1, ky0 + 9, 5), P((78, 100, 150), 140))
    for r in range(5):
        x = kx1 - 22 - pitch + (r % 2) * 14
        while x > -pitch:
            wd = pitch - 7
            if r == 4 and x < kx1 - 4 * pitch: wd = pitch * 4 - 7; x -= pitch * 3
            c.drawRRect(rr(x + 2, ky0 + 22 + r * pitch + 4, x + wd + 2, ky0 + 22 + r * pitch + pitch - 3 + 4, 7), P((14, 18, 34)))
            c.drawRRect(rr(x, ky0 + 22 + r * pitch, x + wd, ky0 + 22 + r * pitch + pitch - 7, 7), P((66, 80, 118))); c.drawRRect(rr(x + 4, ky0 + 24 + r * pitch, x + wd - 4, ky0 + 30 + r * pitch, 3), P((104, 122, 170), 150))
            x -= pitch
    # the mouse
    CA.soft_oval(c, skia.Rect(mxc - MW * 0.72 + 6, yf - 14, mxc + MW * 0.72 + 14, yf + ML + 40), (2, 4, 12), 200)
    body = smooth_closed([(mxc - MW * .40, yf + ML * .05), (mxc - MW * .50, yf + ML * .34), (mxc - MW * .47, yf + ML * .70), (mxc - MW * .30, yf + ML * .95), (mxc, yf + ML),
                          (mxc + MW * .30, yf + ML * .95), (mxc + MW * .47, yf + ML * .70), (mxc + MW * .50, yf + ML * .34), (mxc + MW * .40, yf + ML * .05), (mxc, yf)])
    c.drawPath(body, P((96, 110, 152))); c.drawPath(CA.diffp(body, (-9, -6)), P((66, 78, 116))); c.drawPath(CA.diffp(body, (5, 4)), P((150, 170, 216)))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    yb = yf + ML * 0.47
    seam = skia.Path(); seam.moveTo(mxc - MW * .6, yb - 6); seam.quadTo(mxc, yb + 10, mxc + MW * .6, yb - 6)
    if click > 0.01:                                          # the left button goes down: it darkens, its edges open
        c.save(); c.clipRect(skia.Rect(mxc - MW, yf - 10, mxc, yb + 6)); c.drawPath(body, P((30, 38, 70), 120 * click)); c.restore()
    c.drawPath(seam, SP((34, 42, 72), 3 + 2.5 * click)); c.drawLine(mxc, yf - 4, mxc, yb + 2, SP((34, 42, 72), 3 + 2.0 * click))
    c.restore()
    # the wheel in its slot: ridges run toward the palm as it turns; every fourth ridge is brighter so the turn reads
    c.drawRRect(rr(mxc - 15, wy_ - 42, mxc + 15, wy_ + 42, 12), P((12, 16, 30)))
    whl = rr(mxc - 11, wy_ - 38, mxc + 11, wy_ + 38, 9)
    c.drawRRect(whl, P((52, 64, 100)))
    c.save(); c.clipRRect(whl, True)
    sp = 10.0
    for j in range(-1, 10):
        yy = wy_ - 38 + ((j * sp + wheel) % (sp * 8)) - sp
        k = int(math.floor((j * sp + wheel) / (sp * 8)))
        bright = ((j - 8 * k) % 4 == 0)
        ed = 1 - abs((yy - wy_) / 42) ** 2                                                               # the wheel curves away at both ends
        c.drawLine(mxc - 10, yy, mxc + 10, yy, SP((226, 238, 255) if bright else (140, 164, 214), 3.4 if bright else 2.2, 255 * max(0.15, ed)))
    c.restore()
    c.drawRRect(rr(mxc - 15, wy_ - 42, mxc + 15, wy_ + 42, 12), SP((30, 38, 66), 2))


def car_card(c, x0, y0, w, a=1.0, t=0.0):
    """a small inset card, night: the car an hour ago, its bonnet crumpled round a tree trunk, the windscreen cracked, a
    little steam, one headlight still on"""
    if a <= 0.01: return
    h = w * 0.62; k = w / 560.0
    c.saveLayerAlpha(skia.Rect(x0 - 40, y0 - 40, x0 + w + 60, y0 + h + 60), int(255 * a))
    card = rr(x0, y0, x0 + w, y0 + h, 26)
    CA.soft(c, skia.Path().addRRect(rr(x0 + 6, y0 + 10, x0 + w + 6, y0 + h + 10, 26)), (2, 4, 14), 150, 12)
    c.save(); c.clipRRect(card, True)
    lgrad(c, (x0, y0, x0 + w, y0 + h), (12, 16, 44), (36, 40, 88))
    rs = np.random.default_rng(8)
    for i in range(16): c.drawCircle(x0 + rs.uniform(0, w * 0.6), y0 + rs.uniform(0, h * 0.4), rs.uniform(0.8, 1.8) * k, P((200, 210, 255), 130))
    g = y0 + h * 0.8
    c.drawPath(poly([(x0, g - 14 * k), (x0 + w * 0.3, g - 22 * k), (x0 + w, g - 10 * k), (x0 + w, y0 + h), (x0, y0 + h)]), P((22, 44, 52)))       # the verge
    c.drawRect(skia.Rect(x0, g + 6 * k, x0 + w, y0 + h), P((24, 28, 50)))
    X = lambda u: x0 + u * k; Y = lambda v: g - v * k           # card units: u across (0..560), v up from the ground
    tu = 404.0                                                # the trunk's left edge
    # the tree's crown (behind everything)
    for (u, v, r, col) in ((430, 250, 96, (20, 60, 60)), (350, 228, 70, (24, 70, 66)), (510, 222, 80, (18, 54, 56)), (420, 300, 70, (28, 82, 74)), (380, 262, 44, (40, 104, 90))):
        c.drawCircle(X(u), Y(v), r * k, P(col))
    # the working headlight's beam on the trunk and the grass
    beam = poly([(X(372), Y(52)), (X(tu + 70), Y(110)), (X(tu + 70), Y(-6)), (X(372), Y(40))])
    c.drawPath(beam, P((255, 232, 160), 60))
    # the car body (nose to the right), the cabin, the boot
    body = smooth_closed([(X(96), Y(30)), (X(92), Y(72)), (X(126), Y(84)), (X(168), Y(128)), (X(282), Y(128)), (X(318), Y(86)), (X(352), Y(80)), (X(388), Y(66)), (X(tu + 6), Y(52)), (X(tu + 4), Y(28)), (X(380), Y(22)), (X(120), Y(22))])
    c.drawOval(skia.Rect(X(80), Y(8), X(440), Y(-12)), P((4, 6, 16), 170))
    RED, RED_D, RED_L = (214, 96, 84), (150, 58, 60), (240, 138, 116)
    c.drawPath(body, P(RED)); c.drawPath(CA.diffp(body, (0, -13 * k)), P(RED_D))
    c.drawPath(poly([(X(178), Y(120)), (X(222), Y(120)), (X(222), Y(88)), (X(148), Y(88))]), P((110, 140, 190)))                                   # rear window
    ws = poly([(X(234), Y(120)), (X(276), Y(120)), (X(308), Y(88)), (X(234), Y(88))]); c.drawPath(ws, P((126, 158, 206)))                             # the windscreen, cracked
    c.save(); c.clipPath(ws, skia.ClipOp.kIntersect, True)
    ip = (X(278), Y(104))
    for ang_ in (200, 235, 262, 300, 150, 20):
        c.drawLine(ip[0], ip[1], ip[0] + 46 * k * math.cos(math.radians(ang_)), ip[1] - 46 * k * math.sin(math.radians(ang_)), SP((240, 246, 255), 1.6 * k, 230))
    c.drawCircle(ip[0], ip[1], 7 * k, SP((240, 246, 255), 1.3 * k, 200)); c.drawCircle(ip[0], ip[1], 15 * k, SP((240, 246, 255), 1.1 * k, 140))
    c.restore()
    c.drawLine(X(228), Y(124), X(228), Y(30), SP(RED_D, 2.4 * k)); c.drawRRect(rr(X(196), Y(74), X(214), Y(69), 2 * k), P(RED_D))
    # the bonnet: buckled into two peaks, folded up against the trunk
    hood = poly([(X(318), Y(86)), (X(346), Y(104)), (X(362), Y(82)), (X(386), Y(112)), (X(tu + 2), Y(84)), (X(tu + 8), Y(54)), (X(388), Y(66)), (X(352), Y(80))])
    c.drawPath(hood, P(RED_L)); c.drawPath(poly([(X(346), Y(104)), (X(362), Y(82)), (X(352), Y(80))]), P(RED_D)); c.drawPath(poly([(X(386), Y(112)), (X(tu + 2), Y(84)), (X(388), Y(66))]), P(RED_D))
    # wheels (the front one knocked back under the wing)
    for (u, tilt_) in ((148, 0), (346, -10)):
        c.save(); c.translate(X(u), Y(26)); c.rotate(tilt_); c.drawOval(skia.Rect(-30 * k, -30 * k, 30 * k, 30 * k), P((14, 16, 30))); c.drawOval(skia.Rect(-13 * k, -13 * k, 13 * k, 13 * k), P((140, 148, 176))); c.restore()
    # the trunk in front of the crushed nose, lit on the car's side; a torn flap of the wing wraps the near side of it
    c.drawPath(poly([(X(tu), Y(-8)), (X(tu + 10), Y(250)), (X(tu + 54), Y(250)), (X(tu + 66), Y(-8))]), P((66, 46, 44)))
    c.drawPath(poly([(X(tu), Y(-8)), (X(tu + 10), Y(250)), (X(tu + 24), Y(250)), (X(tu + 16), Y(-8))]), P((150, 112, 84)))
    c.drawPath(poly([(X(tu + 16), Y(112)), (X(tu + 30), Y(150)), (X(tu + 36), Y(110))]), P((40, 28, 30)))                                              # bark torn off at the hit
    c.drawPath(poly([(X(tu - 10), Y(62)), (X(tu + 30), Y(70)), (X(tu + 38), Y(44)), (X(tu + 22), Y(26)), (X(tu - 6), Y(30))]), P(RED)); c.drawPath(poly([(X(tu + 22), Y(26)), (X(tu + 38), Y(44)), (X(tu + 30), Y(70)), (X(tu + 30), Y(48))]), P(RED_D))
    # the headlight that still burns
    hl = (X(tu - 14), Y(48))
    c.drawCircle(hl[0], hl[1], 26 * k, P((255, 236, 170), 70, MaskFilter=blur(8 * k))); c.drawCircle(hl[0], hl[1], 7 * k, P((255, 246, 210)))
    for (u, v) in ((tu - 26, 4), (tu + 80, 2), (tu - 60, 0), (tu + 96, 8)): c.drawRect(skia.Rect(X(u), Y(v + 4), X(u + 7), Y(v)), P((190, 200, 230), 200))    # glass on the ground
    for j in range(4):                                        # steam from under the bonnet
        u = ((t * 0.3 + j / 4) % 1.0)
        c.drawCircle(X(372 + 16 * math.sin(j * 2.1 + u * 4)), Y(108 + 120 * u), (10 + 22 * u) * k, P((214, 222, 244), 110 * (1 - u) * min(1, u * 6), MaskFilter=blur(5 * k)))
    c.restore()
    c.drawRRect(card, SP((110, 126, 190), 3))
    c.restore()


def calm_dark(c, t):
    """the calm dark frame of the last seconds (the reading room's navy, nearly empty)"""
    sh = skia.GradientShader.MakeRadial(skia.Point(W * 0.5, H * 0.22), W * 0.8, [C((28, 38, 86)), C((12, 17, 40))], [0, 1])
    c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Shader=sh))
    rs = np.random.default_rng(21)
    for k in range(16):
        x = (rs.uniform(0, W) + t * rs.uniform(3, 8)) % W; y = rs.uniform(0, H) + 8 * math.sin(t * 0.4 + k)
        c.drawCircle(x, y, rs.uniform(1.2, 2.4), P((170, 190, 240), 26 + 16 * math.sin(t * 0.8 + k)))
