"""Teaching boards, part B of yt-ap-03-body-planes: why, a1 (the loaf), b5 (what each cut shows), b6 (how a transverse
image is displayed), c1 (oblique), c2 (one tube, three cuts), c3 (the rule), rc (the recap).
The one navy board, never zooms. Everything comes on with its word. Section pictures are drawn in code as flat shapes
(sec_head, sec_chest, sec_trans) and cached as skia Pictures; the whole body always comes from figure.py."""
import math
import numpy as np
import skia
import kit as K
import fin as WD
from kit import P, SP, C, sm, W, H, text, chip, arrow, AMBER, GREEN, CREAM, INK2, NAVY
from base import Bt, cue, fin, ua, lightbar, board, check, cross, title, ww, cues, tx, hw, panel, pulse

WHITE = (255, 255, 255)
SHADOW = (6, 8, 22)
SAG, FRO, TRA = (63, 194, 169), (240, 120, 100), (255, 190, 80)      # the fixed plane colours
ACC = (240, 120, 100)                                                 # A&P coral
OBL = (182, 160, 240)
ICE = (150, 200, 255)                                                # neutral glass for a cut that is not one of the body planes

# anatomy palette (flat, two tones a shape)
SKIN, SKIN2 = (243, 203, 176), (224, 176, 150)
FLESH, FLESH2 = (208, 108, 110), (178, 80, 92)
FAT = (250, 222, 170)
BONE, BONE2 = (246, 238, 214), (216, 204, 174)
BRAIN, BRAIN2 = (248, 188, 146), (226, 152, 112)
CBL, CBL2 = (240, 132, 88), (206, 98, 66)
STEM, STEM2 = (184, 168, 232), (150, 134, 204)
CAV = (46, 42, 82)
MUC, MUC2 = (240, 150, 150), (214, 112, 120)
LUNG, LUNG2 = (246, 176, 186), (226, 142, 158)
HEART, HEART2 = (226, 78, 84), (186, 50, 66)
ART, VEIN = (232, 72, 72), (92, 132, 222)
GUT, GUT2 = (236, 158, 170), (204, 116, 138)
COL, COL2 = (240, 190, 126), (206, 150, 90)


def lerp(a, b, u):
    return a + (b - a) * u


def mix(a, b, u):
    return tuple(a[i] + (b[i] - a[i]) * u for i in range(3))


def rr(x0, y0, x1, y1, r):
    return skia.RRect.MakeRectXY(skia.Rect(x0, y0, x1, y1), r, r)


def poly(pts):
    p = skia.Path(); p.addPoly([skia.Point(*q) for q in pts], True); return p


def hwidth(s, size):
    return K.width(s, size, 'hand')


def layer(c, a, rect=None):
    """open a group that fades as one; returns True when a restore is needed"""
    if a < 0.99:
        c.saveLayerAlpha(rect, int(255 * max(0.0, a))); return True
    return False


def spath(d):
    """a path from a small SVG style string (absolute M, L, C, Q, Z only)"""
    p = skia.Path(); tok = d.replace(',', ' ').split(); i = 0; cmd = None
    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]; i += 1
            if cmd == 'Z': p.close()
            continue
        n = {'M': 2, 'L': 2, 'C': 6, 'Q': 4}[cmd]; v = [float(x) for x in tok[i:i + n]]; i += n
        if cmd == 'M': p.moveTo(*v); cmd = 'L'
        elif cmd == 'L': p.lineTo(*v)
        elif cmd == 'C': p.cubicTo(*v)
        else: p.quadTo(*v)
    return p


def smooth(pts, closed=True):
    """a smooth closed (or open) path through points (Catmull Rom)"""
    n = len(pts); p = skia.Path(); p.moveTo(*pts[0])
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = pts[(i - 1) % n] if closed or i > 0 else pts[0]
        p1 = pts[i]; p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if closed or i + 2 < n else pts[-1]
        p.cubicTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1])
    if closed: p.close()
    return p


def record(fn, rect):
    rec = skia.PictureRecorder(); fn(rec.beginRecording(skia.Rect(*rect))); return rec.finishRecordingAsPicture()


_PIC = {}


def pic(key, fn, rect):
    if key not in _PIC:
        _PIC[key] = record(fn, rect)
    return _PIC[key]


def put(c, key, fn, rect, x, y, s=1.0, a=1.0, rot=0.0, sx=1.0, sy=1.0):
    """draw a cached picture with its local origin at (x, y)"""
    if a <= 0.01: return
    p = pic(key, fn, rect)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * sx, s * sy)
    lay = layer(c, a, skia.Rect(*rect))
    c.drawPicture(p)
    if lay: c.restore()
    c.restore()


def soft_shadow(c, x, y, w, h, a=130, b=14):
    c.drawOval(skia.Rect(x - w / 2, y - h / 2, x + w / 2, y + h / 2), P(SHADOW, a, MaskFilter=K.blur(b)))


# ================================================================== section 1: midsagittal head, facing left
HEAD_D = ('M 200 560 L 198 500 C 196 480 180 468 150 458 C 120 456 92 452 82 432 C 76 414 94 402 92 390 '
          'C 86 380 74 378 76 366 C 78 358 86 356 84 352 C 78 346 66 344 70 334 C 74 324 86 322 84 312 '
          'C 70 312 46 304 48 290 C 52 270 90 246 100 222 C 92 210 88 200 92 186 C 96 150 104 120 130 90 '
          'C 170 45 230 24 290 28 C 380 34 450 110 460 220 C 466 290 440 350 410 400 C 400 430 404 500 410 560 Z')


def _head(c):
    prof = spath(HEAD_D)
    c.drawPath(prof, P(FLESH))
    c.save(); c.clipPath(prof, skia.ClipOp.kIntersect, True)
    c.drawPath(prof, SP(SKIN, 20))
    # ---- skull: one cream shape (vault and base), the cavity is cut into it afterwards
    sk = smooth([(110, 224), (106, 186), (118, 132), (150, 86), (200, 54), (262, 40), (330, 44), (392, 72), (432, 126), (448, 200),
                 (446, 268), (428, 318), (400, 346), (366, 362), (352, 384), (322, 392), (296, 372), (262, 352), (228, 340), (180, 322), (120, 262)])
    c.drawPath(sk, P(BONE))
    # frontal sinus and sphenoid sinus (air)
    c.drawOval(skia.Rect(112, 196, 128, 222), P(CAV))
    c.drawPath(smooth([(232, 304), (250, 298), (264, 310), (258, 328), (238, 326)]), P(CAV))
    # ---- cranial cavity
    cav = smooth([(128, 228), (122, 186), (134, 134), (164, 92), (212, 66), (268, 54), (330, 58), (384, 84), (420, 134), (434, 204),
                  (432, 264), (414, 312), (388, 334), (358, 346), (340, 372), (322, 372), (300, 336), (276, 300), (256, 284), (238, 292),
                  (222, 280), (186, 262), (150, 246)])
    c.drawPath(cav, P(mix(CAV, STEM, 0.25)))
    # ---- cerebrum
    cer = smooth([(138, 226), (132, 184), (144, 138), (172, 100), (216, 76), (268, 64), (328, 68), (378, 92), (410, 138), (424, 204),
                  (420, 250), (398, 262), (356, 256), (318, 246), (290, 250), (262, 262), (232, 268), (196, 258), (160, 246)])
    c.drawPath(cer, P(BRAIN))
    c.save(); c.clipPath(cer, skia.ClipOp.kIntersect, True)
    for d in ('M 150 170 C 176 150 190 176 214 152', 'M 178 118 C 204 112 206 136 234 122', 'M 244 82 C 252 104 276 96 286 120',
              'M 308 80 C 310 104 340 100 342 124', 'M 366 104 C 360 126 388 132 384 158', 'M 404 164 C 384 176 402 198 380 208',
              'M 150 214 C 170 204 176 226 198 220', 'M 392 236 C 372 228 362 244 342 234', 'M 214 104 C 208 122 190 128 190 146'):
        c.drawPath(spath(d), SP(BRAIN2, 6))
    c.restore()
    # corpus callosum (a pale arch) and the space under it
    cc = skia.Path(); cc.moveTo(200, 214); cc.cubicTo(196, 172, 240, 150, 276, 152); cc.cubicTo(320, 154, 350, 176, 352, 214)
    c.drawPath(cc, SP(BONE, 15))
    c.drawPath(smooth([(214, 214), (224, 184), (262, 170), (304, 174), (334, 196), (336, 216), (300, 208), (262, 204), (236, 212)]), P(BRAIN2))
    # thalamus, brainstem and cord (lavender), one continuous structure
    c.drawOval(skia.Rect(246, 208, 312, 250), P(STEM))
    stem = smooth([(262, 244), (300, 240), (316, 262), (322, 292), (330, 322), (340, 356), (350, 400), (362, 470), (372, 560), (352, 560),
                   (342, 474), (330, 404), (318, 362), (298, 336), (276, 314), (268, 286), (270, 262)])
    c.drawPath(stem, P(STEM))
    c.drawPath(smooth([(268, 286), (276, 314), (298, 336), (312, 330), (306, 300), (292, 282)]), P(STEM2))        # the pons bulges forward
    # ---- cerebellum with its branching white matter
    cb = smooth([(330, 270), (360, 262), (396, 270), (414, 294), (410, 322), (388, 338), (360, 342), (338, 330), (326, 304)])
    c.drawPath(cb, P(CBL))
    c.save(); c.clipPath(cb, skia.ClipOp.kIntersect, True)
    for d in ('M 330 302 L 404 300', 'M 348 302 L 372 268', 'M 356 302 L 396 278', 'M 352 304 L 384 334', 'M 344 304 L 356 338', 'M 366 302 L 408 320'):
        c.drawPath(spath(d), SP(BONE, 5))
    c.restore()
    # ---- face: nasal cavity, palate, mouth, tongue, throat
    nas = smooth([(74, 300), (92, 262), (108, 240), (150, 262), (200, 300), (228, 330), (244, 352), (236, 362), (196, 326), (140, 318), (90, 316)])
    c.drawPath(nas, P(FLESH2))
    for d in ('M 112 266 C 140 268 170 284 196 306', 'M 104 288 C 134 290 160 300 184 314'):                       # turbinates
        c.drawPath(spath(d), SP(MUC, 11))
    c.drawPath(smooth([(88, 318), (130, 320), (176, 326), (200, 332), (198, 342), (150, 336), (100, 334), (86, 330)]), P(BONE))   # hard palate
    c.drawPath(smooth([(198, 330), (222, 340), (240, 362), (240, 378), (228, 372), (214, 352), (196, 342)]), P(MUC))             # soft palate
    # mouth space, then the tongue filling most of it
    c.drawPath(smooth([(92, 348), (130, 342), (180, 344), (224, 366), (240, 400), (238, 440), (214, 452), (150, 448), (112, 430), (96, 396), (88, 366)]), P(CAV))
    c.drawPath(smooth([(100, 366), (126, 348), (166, 346), (206, 360), (230, 392), (232, 428), (212, 446), (160, 444), (126, 430), (110, 404)]), P(MUC))
    c.drawPath(spath('M 122 372 C 150 360 190 368 214 400'), SP(MUC2, 6))
    c.drawPath(smooth([(100, 396), (114, 402), (124, 430), (118, 446), (100, 442), (91, 420)]), P(BONE))                          # the chin bone, cut
    c.drawRRect(rr(88, 336, 97, 353, 4), P(WHITE)); c.drawRRect(rr(92, 357, 100, 373, 4), P(WHITE))                                # front teeth
    c.drawOval(skia.Rect(196, 444, 218, 458), P(BONE))                                                                            # hyoid
    # airway: behind the nose and tongue, down the windpipe at the front of the neck
    air = smooth([(240, 334), (256, 352), (260, 400), (256, 440), (246, 470), (240, 510), (240, 560), (214, 560), (216, 506), (226, 468),
                  (236, 440), (242, 404), (240, 372)])
    c.drawPath(air, P(CAV))
    c.drawPath(smooth([(232, 410), (244, 418), (242, 446), (232, 458), (228, 436)]), P(BONE2))                                     # epiglottis
    for y in (486, 510, 534):
        c.drawRRect(rr(204, y, 214, y + 14, 4), P(BONE2))                                                                        # windpipe rings
    # ---- neck bones: bodies in front of the cord, spinous processes behind it
    for i in range(7):
        y = 388 + i * 27; xb = 296 + i * 5.2
        c.save(); c.rotate(9, xb + 16, y + 10)
        c.drawRRect(rr(xb, y, xb + 34, y + 21, 6), P(BONE))
        c.drawRRect(rr(xb + 72, y + 4, xb + 110 - (10 if i < 2 else 0), y + 17, 6), P(BONE))
        c.restore()
    c.drawPath(stem, P(STEM, 0))
    c.restore()
    c.drawPath(prof, SP(WHITE, 3, 46))                                                                                            # a soft rim


def sec_head(c, x, y, s=1.0, a=1.0):
    """centred on (x, y); the picture is 440 wide and 560 tall at s = 1"""
    put(c, 'head', _head, (0, 0, 520, 580), x - 250 * s, y - 290 * s, s, a)


# ================================================================== section 2: frontal chest (seen from the front)
def _chest(c):
    wall = smooth([(214, 28), (146, 60), (72, 104), (38, 190), (26, 300), (34, 410), (52, 530), (468, 530), (486, 410), (494, 300),
                   (482, 190), (448, 104), (374, 60), (306, 28)])
    c.save(); c.clipRect(skia.Rect(0, 0, 520, 520))
    c.drawPath(wall, P(FLESH))
    c.save(); c.clipPath(wall, skia.ClipOp.kIntersect, True); c.drawPath(wall, SP(SKIN, 20)); c.restore()
    # the chest cavity
    cav = smooth([(232, 66), (170, 84), (112, 128), (82, 210), (72, 310), (78, 420), (90, 530), (430, 530), (442, 420), (448, 310),
                  (438, 210), (408, 128), (350, 84), (288, 66)])
    c.drawPath(cav, P(CAV))
    # ribs cut on each side (ovals of bone inside the wall)
    for i in range(8):
        v = i / 7; y = 150 + 330 * v; xo = 55 - 18 * math.sin(math.pi * min(1, v * 1.15)) + 6 * v
        for sx in (1, -1):
            cx = 260 + sx * (260 - xo - 4)
            c.save(); c.rotate(sx * (12 - 20 * v), cx, y); c.drawOval(skia.Rect(cx - 9, y - 15, cx + 9, y + 15), P(BONE)); c.restore()
    # collar bones
    c.save(); c.clipPath(wall, skia.ClipOp.kIntersect, True)
    for sx in (1, -1):
        p = skia.Path(); p.moveTo(260 + sx * 34, 92); p.cubicTo(260 + sx * 90, 72, 260 + sx * 130, 96, 260 + sx * 172, 90)
        c.drawPath(p, SP(BONE, 15))
    c.restore()
    # ---- lungs: the patient's right lung is on the left of the picture
    rl = smooth([(196, 100), (150, 126), (112, 190), (96, 280), (94, 372), (102, 432), (150, 408), (204, 400), (232, 410), (238, 330), (236, 230), (226, 140)])
    ll = smooth([(324, 100), (370, 126), (408, 190), (424, 280), (426, 372), (418, 440), (382, 420), (356, 420), (368, 372), (352, 300), (318, 250), (288, 220), (290, 140)])
    for lung, fis in ((rl, ('M 100 300 C 150 286 200 292 236 310', 'M 118 196 C 160 250 200 330 226 396')), (ll, ('M 300 190 C 350 250 392 330 416 410',))):
        c.drawPath(lung, P(LUNG))
        c.save(); c.clipPath(lung, skia.ClipOp.kIntersect, True)
        for d in fis: c.drawPath(spath(d), SP(LUNG2, 5))
        c.restore()
    # ---- windpipe and its two branches
    c.drawRRect(rr(246, 0, 276, 196, 12), P((196, 208, 230)))
    for y in range(12, 190, 22):
        c.drawRRect(rr(248, y, 274, y + 8, 4), P((150, 164, 200)))
    # ---- great vessels behind and above the heart
    p = skia.Path(); p.moveTo(232, 96); p.lineTo(232, 290); c.drawPath(p, SP(VEIN, 26))                             # superior vena cava
    p = skia.Path(); p.moveTo(262, 286); p.cubicTo(250, 206, 296, 176, 318, 214); p.cubicTo(326, 232, 324, 260, 322, 290); c.drawPath(p, SP(ART, 30))   # aortic arch
    for x in (268, 290, 310):
        p = skia.Path(); p.moveTo(x, 206); p.lineTo(x + (x - 290) * 0.5, 120); c.drawPath(p, SP(ART, 11))
    p = skia.Path(); p.moveTo(290, 300); p.cubicTo(296, 262, 322, 250, 352, 252); c.drawPath(p, SP((116, 150, 226), 24))   # pulmonary trunk
    # ---- the heart, tilted: base up and to the patient's right, apex down and to the patient's left
    _heart_cut(c, 292, 356, 0.86)
    # ---- diaphragm (two domes) and what lies under it
    dia = smooth([(70, 470), (104, 428), (160, 404), (220, 412), (262, 444), (300, 446), (350, 424), (400, 420), (438, 440), (452, 474),
                  (452, 560), (70, 560)])
    c.save(); c.clipPath(cav, skia.ClipOp.kIntersect, True)
    c.drawPath(dia, P((150, 78, 70)))
    c.drawPath(smooth([(290, 470), (350, 446), (410, 448), (452, 480), (452, 560), (290, 560)]), P((226, 150, 140)))
    c.drawPath(dia, SP((244, 170, 120), 15))
    c.restore()
    c.restore()
    c.save(); c.clipRect(skia.Rect(0, 0, 520, 520)); c.drawPath(wall, SP(WHITE, 3, 46)); c.restore()


def _heart(c, x, y, s, plain=False):
    """the heart seen from the front, centred near (x, y); about 190 wide and 210 tall at s = 1"""
    c.save(); c.translate(x, y); c.scale(s, s)
    body = smooth([(-62, -70), (-20, -92), (30, -84), (70, -40), (88, 20), (84, 70), (62, 104), (36, 100), (-10, 78), (-56, 40), (-78, -10), (-80, -48)])
    c.drawPath(body, P(HEART))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    c.drawPath(smooth([(-90, -80), (-30, -100), (-14, -40), (-4, 20), (40, 110), (-40, 90), (-100, 20)]), P(HEART2))      # the right side of the heart
    c.drawPath(spath('M -22 -84 C -8 -30 10 30 50 100'), SP((250, 200, 150), 5))                                         # the groove with its vessel
    c.drawPath(spath('M 2 -30 C 26 -20 44 0 56 30'), SP((250, 200, 150), 4))
    c.restore()
    if not plain:
        c.drawPath(smooth([(-84, -52), (-66, -84), (-40, -78), (-44, -50), (-66, -36)]), P(HEART2))                       # right atrium's ear
        c.drawPath(smooth([(34, -84), (60, -88), (78, -64), (62, -48), (40, -60)]), P(mix(HEART, WHITE, 0.14)))          # left atrium's ear
    c.restore()


def _heart_cut(c, x, y, s):
    """the heart cut in the frontal plane: the muscle wall, the four chambers, the wall between the two sides"""
    c.save(); c.translate(x, y); c.scale(s, s)
    body = smooth([(-62, -70), (-20, -92), (30, -84), (70, -40), (88, 20), (84, 70), (62, 104), (36, 100), (-10, 78), (-56, 40), (-78, -10), (-80, -48)])
    c.drawPath(body, P(HEART))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True); c.drawPath(body, SP(HEART2, 9)); c.restore()
    blue, red = (104, 110, 196), (150, 26, 44)
    c.drawPath(smooth([(-66, -50), (-44, -72), (-18, -62), (-14, -30), (-38, -14), (-64, -22)]), P(blue))                 # right atrium
    c.drawPath(smooth([(-60, 6), (-34, -2), (-8, 2), (8, 34), (26, 74), (20, 86), (-8, 68), (-42, 36)]), P(blue))         # right ventricle (thin wall)
    c.drawPath(smooth([(4, -70), (34, -76), (58, -54), (56, -30), (26, -22), (4, -38)]), P(red))                          # left atrium
    c.drawPath(smooth([(24, -6), (50, -10), (64, 18), (64, 54), (52, 84), (42, 76), (30, 40), (18, 12)]), P(red))         # left ventricle (thick wall)
    for d in ('M -60 -8 L -12 -12', 'M 14 -16 L 56 -20'):                                                                  # the valves
        c.drawPath(spath(d), SP(BONE, 5))
    c.restore()


def sec_chest(c, x, y, s=1.0, a=1.0):
    """centred on (x, y); 520 wide and 520 tall at s = 1"""
    put(c, 'chest', _chest, (0, 0, 520, 520), x - 260 * s, y - 260 * s, s, a)


# ================================================================== section 3: transverse at the navel, FRONT AT THE TOP
PAL_COL = dict(skin=SKIN, fat=FAT, mus=FLESH, mus2=FLESH2, cav=CAV, gut=GUT, gut2=GUT2, col=COL, col2=COL2, lum=(112, 56, 86),
               bone=BONE, bone2=BONE2, canal=CAV, cord=STEM, art=ART, vein=VEIN, rim=True)
PAL_CT = dict(skin=(96, 96, 100), fat=(58, 58, 62), mus=(150, 150, 152), mus2=(128, 128, 132), cav=(52, 52, 56), gut=(134, 134, 138),
              gut2=(110, 110, 114), col=(134, 134, 138), col2=(110, 110, 114), lum=(18, 18, 20), bone=(246, 246, 242), bone2=(214, 214, 212),
              canal=(92, 92, 96), cord=(128, 128, 132), art=(190, 190, 192), vein=(176, 176, 180), rim=False)


def _outline(k=1.0, n=96):
    """the trunk's outline at the navel: wider than deep, a dimple at the navel (top) and a shallow groove over the spine (bottom)"""
    pts = []
    for i in range(n):
        th = 2 * math.pi * i / n
        cx, sy = math.cos(th), math.sin(th)
        x = 300 * math.copysign(abs(cx) ** 0.86, cx)
        y = (196 if sy < 0 else 190) * math.copysign(abs(sy) ** 0.9, sy)
        if sy > 0: y -= 12 * math.exp(-(x / 46) ** 2)                 # the groove over the spine
        if sy < 0 and k > 0.97: y += 9 * math.exp(-(x / 13) ** 2)     # the navel
        pts.append((x * k, y * k))
    return pts


def _arc(k, a0, a1, n=24):
    """a piece of the outline scaled by k, between two angles in degrees (0 = screen right, -90 = front/top)"""
    pts = []
    for i in range(n + 1):
        th = math.radians(lerp(a0, a1, i / n)); cx, sy = math.cos(th), math.sin(th)
        pts.append((300 * math.copysign(abs(cx) ** 0.86, cx) * k, (196 if sy < 0 else 190) * math.copysign(abs(sy) ** 0.9, sy) * k))
    p = skia.Path(); p.moveTo(*pts[0])
    for q in pts[1:]: p.lineTo(*q)
    return p


def _trans(c, pal):
    g = pal
    body = smooth(_outline(1.0))
    c.drawPath(body, P(g['fat']))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True); c.drawPath(body, SP(g['skin'], 14)); c.restore()
    # ---- the abdominal cavity
    c.drawPath(smooth(_outline(0.83)), P(g['cav']))
    # ---- the muscle wall, all the way round
    c.drawPath(_arc(0.87, -40, 54), SP(g['mus'], 17)); c.drawPath(_arc(0.87, 220, 126), SP(g['mus'], 17))                 # thin side muscles
    c.drawPath(_arc(0.87, -34, 40, 20), SP(g['mus2'], 2.5)); c.drawPath(_arc(0.87, 214, 140, 20), SP(g['mus2'], 2.5))     # their layers
    c.drawPath(_arc(0.865, -86, -52), SP(g['mus'], 29)); c.drawPath(_arc(0.865, -94, -128), SP(g['mus'], 29))             # paired strap muscles in front
    # thick back muscles: beside the spine and behind it
    for sx in (1, -1):
        c.drawPath(smooth([(sx * 20, 124), (sx * 60, 108), (sx * 122, 110), (sx * 168, 128), (sx * 160, 158), (sx * 110, 172), (sx * 50, 170), (sx * 18, 156)]), P(g['mus']))
        c.drawPath(smooth([(sx * 96, 74), (sx * 140, 64), (sx * 178, 84), (sx * 176, 116), (sx * 130, 112), (sx * 98, 100)]), P(g['mus']))   # quadratus lumborum
        c.drawOval(skia.Rect(sx * 76 - 30, 60 - 33, sx * 76 + 30, 60 + 33), P(g['mus2']))                                # psoas
        c.drawPath(spath(f'M {sx * 40} 138 C {sx * 80} 126 {sx * 120} 130 {sx * 150} 144'), SP(g['mus2'], 4))
    # ---- loops of intestine
    loops = ['M -150 -112 C -110 -150 -70 -70 -20 -112 C 30 -152 60 -60 112 -100 C 150 -128 176 -96 168 -64',
             'M -168 -34 C -120 -72 -96 6 -44 -34 C 0 -68 30 10 80 -30 C 112 -56 150 -34 150 -4',
             'M -152 14 C -130 -4 -106 26 -80 10', 'M 82 10 C 106 -8 128 24 152 8']
    for d in loops:
        c.drawPath(spath(d), SP(g['gut'], 44))
    for d in loops:
        c.drawPath(spath(d), SP(g['gut2'], 9))
    for sx, y in ((-1, -14), (1, -10)):                                                                                    # the colon on each flank, cut across
        cx = sx * 205
        c.drawOval(skia.Rect(cx - 30, y - 40, cx + 30, y + 40), P(g['col']))
        c.drawOval(skia.Rect(cx - 13, y - 21, cx + 13, y + 21), P(g['lum']))
    # ---- the vertebra: body in front, canal behind it, spinous process pointing to the back
    bone = P(g['bone'])
    for sx in (1, -1):
        p = skia.Path(); p.moveTo(sx * 26, 116); p.cubicTo(sx * 60, 104, sx * 84, 108, sx * 100, 118); c.drawPath(p, SP(g['bone'], 13))   # transverse processes
    c.drawPath(smooth([(-34, 96), (-30, 120), (-14, 138), (0, 144), (14, 138), (30, 120), (34, 96)]), P(g['bone']))        # the arch
    c.drawPath(smooth([(-9, 138), (9, 138), (7, 162), (0, 170), (-7, 162)]), bone)                                         # spinous process
    c.drawPath(smooth([(-48, 52), (-30, 36), (0, 32), (30, 36), (48, 52), (50, 78), (38, 96), (14, 100), (0, 96), (-14, 100), (-38, 96), (-50, 78)]), bone)   # the body
    c.drawPath(smooth([(-32, 56), (-18, 46), (0, 44), (18, 46), (32, 56), (32, 76), (20, 86), (0, 84), (-20, 86), (-32, 76)]), P(g['bone2']))
    c.drawPath(smooth([(-17, 104), (0, 100), (17, 104), (14, 122), (0, 130), (-14, 122)]), P(g['canal']))                  # the spinal canal
    c.drawCircle(0, 114, 7, P(g['cord']))
    # ---- the two great vessels just in front of the body: vena cava on the patient's right, aorta on the patient's left
    c.drawCircle(21, 12, 17, P(g['art'])); c.drawCircle(21, 12, 9, P(mix(g['art'], (0, 0, 0), 0.3)))
    c.drawOval(skia.Rect(-44, -2, -4, 28), P(g['vein'])); c.drawOval(skia.Rect(-36, 5, -12, 21), P(mix(g['vein'], (0, 0, 0), 0.3)))
    if g['rim']:
        c.drawPath(body, SP(WHITE, 3, 46))


def sec_trans(c, x, y, s=1.0, a=1.0, ct=False, sx=1.0, sy=1.0, rot=0.0):
    """the transverse section at the navel, centred on (x, y); 600 wide and 392 tall at s = 1. Front at the top,
    the patient's right on the left of the picture."""
    put(c, 'ct' if ct else 'trans', lambda cc: _trans(cc, PAL_CT if ct else PAL_COL), (-310, -210, 310, 210), x, y, s, a, rot, sx, sy)



# ================================================================== why: three kinds of picture, all slices
def _kidney(c):
    """a kidney cut open the way a textbook shows it (hilum on the right)"""
    out = smooth([(-10, -120), (-60, -100), (-86, -40), (-86, 40), (-58, 100), (-8, 120), (40, 104), (62, 62), (48, 30), (42, 0), (48, -30), (62, -62), (40, -104)])
    c.drawPath(out, P((206, 104, 92)))
    c.save(); c.clipPath(out, skia.ClipOp.kIntersect, True); c.drawPath(out, SP((150, 58, 62), 12)); c.restore()
    c.drawPath(smooth([(2, -66), (-28, -44), (-38, 0), (-28, 44), (2, 66), (40, 46), (50, 22), (44, 0), (50, -22), (40, -46)]), P(FAT))     # the sinus
    cream = (246, 204, 112)
    for ang in (262, 222, 180, 138, 98, 300, 60):
        a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
        bx, by = -8 + 60 * ca, 94 * sa; ax, ay = -2 + 26 * ca, 44 * sa
        nx, ny = -sa, ca; w = 19
        c.drawPath(skia.Path().moveTo(-2 + 6 * ca, 10 * sa).lineTo(ax, ay), SP(cream, 11))                                               # a calyx
        tri = skia.Path(); tri.moveTo(ax, ay); tri.lineTo(bx + nx * w, by + ny * w * 1.3); tri.lineTo(bx - nx * w, by - ny * w * 1.3); tri.close()
        c.drawPath(tri, P((158, 60, 74))); c.drawPath(tri, SP((158, 60, 74), 8))
    c.drawPath(smooth([(-14, -26), (-20, 0), (-14, 26), (18, 16), (44, 8), (44, -8), (18, -16)]), P(cream))                              # the pelvis
    c.drawPath(spath('M 40 2 C 62 8 60 60 66 132'), SP(cream, 12))                                                                       # the ureter
    c.drawPath(spath('M 34 -16 L 96 -34'), SP(ART, 11)); c.drawPath(spath('M 40 -4 L 98 -10'), SP(VEIN, 12))


def _page(c):
    """a textbook page with the kidney figure, its leader lines and caption lines"""
    c.drawRRect(rr(-152, -162, 160, 178, 8), P(SHADOW, 120, MaskFilter=K.blur(10)))
    c.drawRRect(rr(-156, -170, 156, 170, 8), P((250, 246, 234)))
    c.drawRect(skia.Rect(-156, -170, -144, 170), P((226, 220, 204)))
    c.save(); c.translate(-28, -22); c.scale(0.92, 0.92); _kidney(c); c.restore()
    g = (150, 150, 160)
    for (x0, y0, x1, y1, w) in ((-66, -100, 60, -138, 60), (-10, -22, 78, -76, 50), (30, 30, 88, 60, 46)):
        c.drawLine(x0, y0, x1, y1, SP(g, 2.5)); c.drawRRect(rr(x1 + 6, y1 - 5, x1 + 6 + w, y1 + 5, 4), P(g))
    for i, w in enumerate((250, 220, 130)):
        c.drawRRect(rr(-125, 112 + i * 18, -125 + w, 120 + i * 18, 4), P((196, 192, 184)))


def _monitor(c):
    """a hospital screen showing a CT slice"""
    c.drawRRect(rr(-30, 120, 30, 160, 4), P((70, 78, 110))); c.drawRRect(rr(-80, 152, 80, 168, 8), P((92, 102, 140)))
    c.drawRRect(rr(-168, -150, 168, 126, 20), P((92, 102, 140)))
    c.drawRRect(rr(-154, -136, 154, 112, 10), P((6, 8, 14)))
    sec_trans(c, 0, -14, 0.44, ct=True)
    for i in range(5):
        c.drawRRect(rr(-144, -126 + i * 13, -144 + (34, 22, 28, 18, 26)[i], -120 + i * 13, 3), P((120, 200, 190), 190))
    c.drawRRect(rr(96, 92, 144, 100, 3), P((200, 204, 220), 170))
    c.drawRRect(rr(-166, -148, 166, -140, 6), P(WHITE, 40))


def _slide(c, lit):
    """a glass microscope slide with a thin pink slice of tissue, a lamp below and the objective above"""
    # the lamp and the light going up to the tissue
    c.drawOval(skia.Rect(-60, 120, 60, 156), P((70, 78, 110)))
    c.drawOval(skia.Rect(-46, 122, 46, 148), P(mix((120, 124, 150), (255, 240, 180), lit)))
    if lit > 0.01:
        c.drawPath(poly([(-44, 134), (44, 134), (30, 20), (-30, 20)]), P((255, 236, 170), 120 * lit))
        c.drawOval(skia.Rect(-70, 104, 70, 170), P((255, 236, 170), 90 * lit, MaskFilter=K.blur(16), BlendMode=skia.BlendMode.kScreen))
    # the slide (seen at an angle)
    c.save(); c.translate(0, 18); c.concat(skia.Matrix.MakeAll(1, -0.42, 0, -0.16, 0.5, 0, 0, 0, 1))
    c.drawRRect(rr(-172, -52, 172, 60, 6), P(SHADOW, 110, MaskFilter=K.blur(8)))
    c.drawRRect(rr(-176, -60, 176, 60, 6), P((196, 222, 240), 150))
    c.drawRRect(rr(-176, -60, -96, 60, 6), P((240, 244, 250), 215))                                    # the frosted label end
    for i in range(3): c.drawRRect(rr(-160, -30 + i * 22, -112, -24 + i * 22, 3), P((150, 160, 190)))
    c.drawRRect(rr(-70, -50, 150, 50, 4), P(WHITE, 46))                                               # the cover glass
    tis = smooth([(-20, -30), (30, -40), (84, -30), (112, 0), (96, 32), (40, 40), (-10, 30), (-36, 6)])
    c.drawPath(tis, P(mix((236, 138, 172), (255, 196, 214), lit)))
    c.save(); c.clipPath(tis, skia.ClipOp.kIntersect, True)
    rs = np.random.default_rng(3)
    for _ in range(46):
        c.drawCircle(rs.uniform(-36, 112), rs.uniform(-40, 40), rs.uniform(2.5, 4.5), P((150, 84, 170)))
    for x, y, r in ((20, -6, 12), (66, 10, 15), (44, -24, 7)):
        c.drawOval(skia.Rect(x - r * 1.3, y - r, x + r * 1.3, y + r), P((255, 236, 240), 230))
    c.restore()
    c.drawRRect(rr(-176, -60, 176, -54, 3), P(WHITE, 110))
    c.restore()
    # light that came through the slice, up into the objective
    if lit > 0.01:
        c.drawPath(poly([(-26, 14), (26, 14), (16, -96), (-16, -96)]), P((255, 206, 214), 110 * lit))
        c.drawOval(skia.Rect(-50, -8, 60, 44), P((255, 226, 220), 150 * lit, MaskFilter=K.blur(14), BlendMode=skia.BlendMode.kScreen))
    c.drawPath(poly([(-40, -170), (40, -170), (40, -124), (26, -92), (-26, -92), (-40, -124)]), P((70, 78, 110)))
    c.drawPath(poly([(-40, -170), (-14, -170), (-14, -124), (-8, -92), (-26, -92), (-40, -124)]), P((104, 114, 152)))
    c.drawRect(skia.Rect(-40, -140, 40, -132), P(ACC))
    c.drawOval(skia.Rect(-20, -98, 20, -86), P(mix((150, 160, 190), (255, 236, 220), lit)))


def _exam(c, q, ok):
    """an exam sheet: a section picture, a question mark over it, answer bubbles"""
    c.drawRRect(rr(-146, -180, 156, 200, 8), P(SHADOW, 120, MaskFilter=K.blur(10)))
    c.drawRRect(rr(-150, -190, 150, 190, 8), P((250, 248, 240)))
    c.drawRRect(rr(-126, -168, 10, -156, 5), P((120, 124, 150))); c.drawRRect(rr(-126, -146, -40, -138, 4), P((196, 196, 204)))
    c.drawRRect(rr(-126, -120, 126, 40, 10), P((30, 36, 74)))
    sec_trans(c, 0, -40, 0.36, sy=1.0)
    for i in range(4):
        y = 70 + i * 30
        c.drawCircle(-112, y, 10, SP((120, 124, 150), 3)); c.drawRRect(rr(-88, y - 5, -88 + (150, 190, 120, 170)[i], y + 5, 4), P((196, 196, 204)))
    if ok > 0.01:
        c.drawCircle(-112, 100, 7 * ok, P(GREEN))
    if q > 0.01:
        c.drawCircle(92, -104, 44 * q, P(AMBER)); text(c, '?', 92, -80, 70 * q, NAVY, q, 'xb', 'center')
    if ok > 0.01:
        pass


def why(c, t):
    k = 'why'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'Why so early?', t, t0)
    hw(c, 'almost every picture is a slice', W / 2, 252, 62, AMBER, t, ww(k, 'Almost') - 0.1, 1.6, 'center')
    tt = [ww(k, 'figures') - 0.3, ww(k, 'hospital') - 0.25, ww(k, 'microscope') - 0.25]
    tl_ = ww(k, 'light') - 0.2
    sh = ua(t, c2 - 0.2, 0.7)                                              # the three cards make room for the exam sheet
    xs = [lerp(960 + (i - 1) * 440, 300 + i * 440, sh) for i in range(3)]
    names = ('textbook figures', 'hospital scans', 'microscope slides')
    y0, y1 = 316, 800
    for i in range(3):
        u = ua(t, t0 + 0.6 + i * 0.45, 0.5); un = ua(t, tt[i], 0.4)
        if u <= 0.01: continue
        x = xs[i]; yy = 14 * (1 - u)
        lay = layer(c, u, skia.Rect(x - 215, y0 - 10, x + 215, y1 + 40))
        panel(c, x - 200, y0 + yy, x + 200, y1 + yy, 1.0, edge=mix((90, 104, 170), AMBER, un * (1 - ua(t, (tt + [tl_ + 2.2])[i + 1] if i < 2 else tl_ + 2.2, 0.5))))
        c.save(); c.translate(x, 516 + yy)
        if i == 0:
            c.rotate(-3); c.drawPicture(pic('page', _page, (-180, -190, 190, 200)))
        elif i == 1:
            c.translate(0, -4); c.drawPicture(pic('monitor', _monitor, (-190, -170, 190, 190)))
        else:
            c.scale(0.86, 0.86); _slide(c, ua(t, tl_, 0.6))
        c.restore()
        text(c, names[i], x, y1 - 30 + yy, 40, CREAM, un, 'semi', 'center')
        if lay: c.restore()
        uc = ua(t, c3 + 0.5 + i * 0.3, 0.35)                               # 3 the checks
        if uc > 0.01:
            c.drawCircle(x + 160, y0 + 40, 38 * (0.6 + 0.4 * uc), P(GREEN, 255 * uc)); check(c, x + 159, y0 + 42, 0.7 * uc, uc, NAVY)
    # 2 the exam sheet
    ue = ua(t, c2 + 0.25, 0.5)
    if ue > 0.01:
        x = 1620
        lay = layer(c, ue, skia.Rect(x - 215, y0 - 10, x + 215, y1 + 40))
        panel(c, x - 200, y0, x + 200, y1, 1.0, edge=mix((90, 104, 170), AMBER, ua(t, c2 + 0.3, 0.4) * (1 - ua(t, c3, 0.5))))
        c.save(); c.translate(x, 520 + 14 * (1 - ue)); c.rotate(2.5); c.scale(0.94, 0.94)
        _exam(c, ua(t, ww(k, 'can\'t') - 0.1, 0.35) * (1 - ua(t, c3 + 1.3, 0.3)), ua(t, c3 + 1.4, 0.35)); c.restore()
        text(c, 'exams', x, y1 - 30, 40, CREAM, 1, 'semi', 'center')
        if lay: c.restore()
        uc = ua(t, c3 + 1.4, 0.35)
        if uc > 0.01:
            c.drawCircle(x + 160, y0 + 40, 38 * (0.6 + 0.4 * uc), P(GREEN, 255 * uc)); check(c, x + 159, y0 + 42, 0.7 * uc, uc, NAVY)
    tq = ww(k, 'direction') - 0.2; tr = ww(k, 'something') - 0.3
    hw(c, 'direction of the cut?', W / 2, 920, 64, CREAM, t, tq, 0.9, 'center', 1 - ua(t, c3 - 0.1, 0.4))
    hw(c, 'something you can read', W / 2, 920, 64, GREEN, t, tr, 0.9, 'center')



# ================================================================== a1: one loaf, two cuts
LW, LT, LB, LL, CAP = 105.0, 118.0, 62.0, 580.0, 96.0        # half width, dome height, depth below the widest line, length, end cap
KX, KY = 0.5, -0.28                                         # how the loaf's depth is drawn (far side up and to the right)
CRUST, CRUST2, CRUST3 = (198, 128, 62), (156, 92, 44), (232, 172, 96)
CRUMB, CRUMB2 = (250, 232, 192), (232, 204, 152)


def _prof(n=40, half=0):
    """the loaf's cross profile as (u, v) points: flat base, round shoulders, domed top. half: +1 far half, -1 near half"""
    pts = []
    for i in range(n):
        th = 2 * math.pi * i / n; cx, sy = math.cos(th), math.sin(th)
        u = LW * math.copysign(abs(cx) ** 0.75, cx)
        v = LT * sy ** 0.9 if sy >= 0 else -LB * abs(sy) ** 0.4
        if half and u * half < 0: u = 0.0
        pts.append((u, v))
    return pts


def _topv(u):
    cs = min(1.0, (abs(u) / LW) ** (1 / 0.75)); return LT * math.sqrt(max(0.0, 1 - cs * cs)) ** 0.9


def _sc(x):
    d = min(1.0, max(0.0, (abs(x) - (LL / 2 - CAP)) / CAP)); return math.sqrt(max(0.0, 1 - d * d))


def _pt(x, u, v, k=1.0):
    """loaf point -> picture point (k scales the profile toward its base at the rounded ends)"""
    return (x + KX * u * k, -(-LB + (v + LB) * k) + KY * u * k)


def _hull(pts):
    pts = sorted(set((round(x, 2), round(y, 2)) for x, y in pts))
    def cr(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cr(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]


def _piece(c, xa, xb, half=0, seed=1):
    """the crust of the loaf between xa and xb (local picture coordinates, origin under the loaf's middle)"""
    pr = _prof(40, half); pts = []
    n = max(2, int((xb - xa) / 10))
    for i in range(n + 1):
        x = lerp(xa, xb, i / n); k = _sc(x)
        pts += [_pt(x, u, v, k) for u, v in pr]
    hull = poly(_hull(pts))
    c.drawPath(hull, P(CRUST))
    c.save(); c.clipPath(hull, skia.ClipOp.kIntersect, True)
    if half >= 0 and False: pass
    # the near side wall is in shade, the dome catches the light
    side = [_pt(lerp(xa, xb, i / n), -LW if half <= 0 else 0, 14 if half <= 0 else 300, _sc(lerp(xa, xb, i / n))) for i in range(n + 1)]
    if half <= 0:
        c.drawPath(poly([(xa - 80, 200)] + [(xa - 80, side[0][1])] + side + [(xb + 80, side[-1][1]), (xb + 80, 200)]), P(CRUST2))
    ridge = skia.Path(); first = True
    for i in range(n + 1):
        x = lerp(xa, xb, i / n)
        if abs(x) > LL / 2 - 60: continue
        q = _pt(x, -34 if half <= 0 else 30, _topv(34), _sc(x))
        ridge.moveTo(*q) if first else ridge.lineTo(*q); first = False
    c.drawPath(ridge, SP(CRUST3, 22, 150))
    # score marks across the dome and a dusting of flour
    for xs in (-190, -95, 0, 95, 190):
        sp_ = skia.Path(); first = True
        for j in range(9):
            u = lerp(-74, 74, j / 8)
            if half and u * half < 0: continue
            q = _pt(xs + u * 0.42, u, _topv(u) + 1, 1)
            sp_.moveTo(*q) if first else sp_.lineTo(*q); first = False
        c.drawPath(sp_, SP((244, 206, 140), 13)); c.drawPath(sp_, SP(CRUMB, 4, 200))
    rs = np.random.default_rng(seed)
    for _ in range(170):
        x = rs.uniform(-LL / 2 + 40, LL / 2 - 40); u = rs.uniform(-92, 92)
        if half and u * half < 0: continue
        q = _pt(x, u, _topv(u), _sc(x)); c.drawCircle(q[0], q[1], rs.uniform(1.4, 3.6), P((255, 250, 238), rs.uniform(90, 200)))
    for xs, u in ((-140, 20), (40, -30), (150, 40)):
        if half and u * half < 0: continue
        q = _pt(xs, u, _topv(u), 1); c.drawOval(skia.Rect(q[0] - 46, q[1] - 12, q[0] + 46, q[1] + 12), P((255, 250, 238), 70, MaskFilter=K.blur(7)))
    c.restore()


def _holes(c, x0, y0, x1, y1, n, seed):
    rs = np.random.default_rng(seed)
    for _ in range(n):
        x, y = rs.uniform(x0, x1), rs.uniform(y0, y1); r = rs.uniform(3, 9)
        c.save(); c.rotate(rs.uniform(0, 180), x, y); c.drawOval(skia.Rect(x - r * 1.5, y - r, x + r * 1.5, y + r), P(CRUMB2)); c.restore()


def _face_round(c):
    """the small rounded face of a slice, flat on (origin at the middle of its base line)"""
    p = poly([(u, -(v + LB)) for u, v in _prof(60)])
    c.drawPath(p, P(CRUMB))
    c.save(); c.clipPath(p, skia.ClipOp.kIntersect, True)
    _holes(c, -90, -165, 90, -14, 34, 4)
    c.drawPath(p, SP(CRUST, 22)); c.drawPath(p, SP(CRUST2, 7))
    c.restore()


def _long_path(k=1.0):
    e = LL / 2 - 4
    top = [(x, -(-LB + (LT + LB) * _sc(x))) for x in np.linspace(-e, e, 70)]
    return poly(top + [(e, LB), (-e, LB)])


def _face_long(c):
    """the one long face of the lengthwise cut (origin under the loaf's middle, like _piece)"""
    p = _long_path()
    c.drawPath(p, P(CRUMB))
    c.save(); c.clipPath(p, skia.ClipOp.kIntersect, True)
    _holes(c, -LL / 2 + 20, -LT + 6, LL / 2 - 20, LB - 8, 120, 9)
    c.drawPath(p, SP(CRUST, 22)); c.drawPath(p, SP(CRUST2, 7))
    c.restore()


def face_round(c, x, y, s, kx=1.0, ky=0.0, a=1.0, th=0.0):
    """a slice: (x, y) is the middle of the base of its face; kx, ky turn it (KX, KY = still in the loaf); th = visible thickness"""
    if a <= 0.01: return
    c.save(); c.translate(x, y); c.scale(s, s)
    lay = layer(c, a, skia.Rect(-200, -260, 200, 60))
    if th > 0.5:                                                            # the crust edge of the slice behind its face
        c.save(); c.translate(-th, 0); c.concat(skia.Matrix.MakeAll(kx, 0, 0, ky, 1, 0, 0, 0, 1))
        pp = poly([(u, -(v + LB)) for u, v in _prof(60)]); c.drawPath(pp, P(CRUST2)); c.restore()
        pr = _prof(40); pts = [(kx * u - dx, -(v + LB) + ky * u) for u, v in pr for dx in (0, th)]
        c.drawPath(poly(_hull(pts)), P(CRUST))
    c.save(); c.concat(skia.Matrix.MakeAll(kx, 0, 0, ky, 1, 0, 0, 0, 1)); c.drawPicture(pic('fround', _face_round, (-130, -200, 130, 20))); c.restore()
    if lay: c.restore()
    c.restore()


def _knife(c):
    """a bread knife: handle to the left, the toothed edge down (blade from x = 0 to 400, the edge on y = 0)"""
    bl = skia.Path(); bl.moveTo(0, -46); bl.lineTo(330, -46); bl.cubicTo(372, -44, 398, -26, 404, -4); bl.lineTo(0, -4); bl.close()
    c.drawPath(bl, P((222, 230, 242)))
    c.drawRect(skia.Rect(0, -46, 336, -36), P(WHITE, 150))
    for i in range(40):
        c.drawOval(skia.Rect(i * 10, -9, i * 10 + 10, 3), P((170, 182, 204)))
    c.drawRect(skia.Rect(0, -16, 400, -8), P((170, 182, 204), 120))
    c.drawRRect(rr(-176, -50, 6, -2, 14), P((92, 58, 44)))
    c.drawRRect(rr(-170, -48, 0, -36, 6), P((130, 86, 62)))
    for x in (-136, -84, -32): c.drawCircle(x, -24, 6, P((214, 190, 150)))
    c.drawRect(skia.Rect(-2, -50, 10, -2), P((150, 160, 186)))


def knife(c, x, y, mode, a=1.0, rot=0.0):
    """mode 'x': across the loaf (the blade runs into the picture's depth, handle toward the viewer); 'l': along the loaf.
    (x, y) is the middle of the cutting edge; rot tips it (degrees)."""
    if a <= 0.01: return
    c.save(); c.translate(x, y); c.rotate(rot)
    lay = layer(c, a, skia.Rect(-420, -260, 420, 200))
    if mode == 'x':
        c.concat(skia.Matrix.MakeAll(KX, 0, 0, KY, 1, 0, 0, 0, 1)); c.translate(290, 0); c.scale(-1, 1)
    else:
        c.scale(-1, 1); c.translate(-200, 0)
    c.drawPicture(pic('knife', _knife, (-190, -60, 420, 12)))
    if lay: c.restore()
    c.restore()


def a1(c, t):
    k = 'a1'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'A loaf of bread', t, t0)
    # where the loaf stands: big while it is cut across, a little higher for the lengthwise cut, small on top for the summary
    u2, um = ua(t, c2, 0.8), ua(t, c3, 0.8)
    X = lerp(lerp(770, 960, u2), 960, um); Y = lerp(lerp(670, 500, u2), 400, um); S = lerp(lerp(1.45, 1.15, u2), 0.95, um)
    x1, x2 = 150.0, 104.0                                                  # the two cuts across (heel, then one slice)
    td1 = ww(k, 'slice') - 0.05; td2 = ww(k, 'across') - 0.25; tsl = ww(k, 'each') - 0.1; tface = ww(k, 'small') - 0.1
    back = ua(t, c2, 0.7)                                                  # the pieces go back: it is the same loaf
    heel = ua(t, td1 + 0.2, 0.6) * (1 - back)
    turn = ua(t, tsl, 1.0) * (1 - back)
    tl1 = ww(k, 'lengthwise') - 0.1; tl2 = ww(k, 'you', 0, tl1) - 0.4; tlong = ww(k, 'long') - 0.3
    split = ua(t, tl2, 0.9) * (1 - ua(t, c3, 0.6))                         # the near half is set aside
    soft_shadow(c, X + 10 * S, Y + (LB + 6) * S, (LL + 150) * S, 60 * S, 150)
    c.save(); c.translate(X, Y); c.scale(S, S)
    kcut = ua(t, td1, 0.45) * (1 - ua(t, td1 + 0.5, 0.35)) + ua(t, td2, 0.45) * (1 - ua(t, td2 + 0.5, 0.4))
    kx_ = lerp(x1, x2, ua(t, td1 + 0.85, 0.2))
    ka = (1 - ua(t, tsl - 0.5, 0.4))                                       # knife A leaves once the slice is free
    saw = 10 * math.sin(t * 16) * kcut
    kyv = lerp(-LT - 70, LB - 8, kcut)
    lcut = ua(t, tl1, tl2 - tl1 - 0.5) if t < c3 + 0.65 else 0.0
    if split < 0.01 and lcut < 0.01:
        # ---- whole loaf, or cut across (drawn back to front: main part, knife, slice, heel)
        stage = 0 if (t < td1 or t > c2 + 0.7) else (1 if t < td1 + 0.85 else 2)
        if stage == 0:
            _piece_cached(c, 'whole', -LL / 2, LL / 2)
        else:
            xe = x2 if stage == 2 else x1
            _piece_cached(c, 'main2' if stage == 2 else 'main1', -LL / 2, xe)
            c.save(); c.translate(xe, 0); c.concat(skia.Matrix.MakeAll(KX, 0, 0, KY, 1, LB, 0, 0, 1))
            c.drawPicture(pic('fround', _face_round, (-130, -200, 130, 20))); c.restore()
        if ka > 0.01 and t < c2:
            knife(c, kx_ + saw * 0.5, kyv - saw * 0.3, 'x', ka)
        gap2 = 30 * ua(t, td2 + 0.12, 0.45) * (1 - back) if stage == 2 else 0.0   # the slice opens away from the blade
        if stage == 2 and turn < 0.01:
            c.save(); c.translate(gap2, 0); _slab_in(c, x2, x1); c.restore()
        if stage:
            c.save(); c.translate(64 * heel + gap2, 0)
            _piece_cached(c, 'heel', x1, LL / 2)
            c.restore()
        if t >= c2 - 0.01 and t < tl1:                                     # knife B waits above the loaf
            knife(c, 40, -LT - 70, 'l', ua(t, tl1 - 0.5, 0.4), -9)
    else:
        # ---- cut lengthwise: far half, its long face, the knife sawing in along the top, the near half
        _piece_cached(c, 'far', -LL / 2, LL / 2, 1)
        if split > 0.01:
            lay = layer(c, min(1.0, split * 2.5), skia.Rect(-LL / 2 - 20, -LT - 30, LL / 2 + 20, LB + 30))
            c.drawPicture(pic('flong', _face_long, (-LL / 2 - 20, -LT - 30, LL / 2 + 20, LB + 30)))
            if lay: c.restore()
        out = ua(t, tl2 - 0.45, 0.5)                                       # the knife lifts out again before the half is moved
        kxl = 40 + 80 * math.sin((t - tl1) * 5.0) * (1 - out) + 150 * out
        kyl = lerp(lerp(-LT - 70, -LT + 34, lcut), -LT - 64, out)
        ka2 = 1 - ua(t, tlong - 0.2, 0.5)
        if out < 0.5: knife(c, kxl, kyl, 'l', ka2, -9)                     # in the cut: the near half hides the part of the blade inside the loaf
        c.save(); c.translate(-50 * split, 196 * split)
        _piece_cached(c, 'near', -LL / 2, LL / 2, -1)
        c.restore()
        if 0.02 < lcut and split < 0.5:                                    # the cut opening along the top of the loaf
            cl = skia.Path(); first = True
            for i in range(41):
                x = lerp(LL / 2 - 6, -LL / 2 + 6, i / 40)
                if i / 40 > min(1.0, lcut * 1.5): break
                q = _pt(x, 0, LT, _sc(x)); cl.moveTo(*q) if first else cl.lineTo(*q); first = False
            c.drawPath(cl, SP((104, 58, 28), 6, 255 * (1 - split * 2)))
        if out >= 0.5: knife(c, kxl, kyl, 'l', ka2, -9)
    c.restore()
    # ---- the slice turning to show its face
    if turn > 0.01:
        sx0, sy0 = X + (x1 + 30) * S, Y + LB * S
        sx1, sy1 = X + 790, Y + 10
        u = sm(turn)
        face_round(c, lerp(sx0, sx1, u), lerp(sy0, sy1, u) - 60 * math.sin(math.pi * u), S, lerp(KX, 1, u), lerp(KY, 0, u), 1.0, lerp(46, 9, u))
    la = 1 - ua(t, c2 - 0.1, 0.4)
    hw(c, 'small, rounded face', 1560, 795, 56, AMBER, t, tface, 0.9, 'center', la)
    hw(c, 'one long face', 960, 330, 62, AMBER, t, tlong, 0.8, 'center', 1 - ua(t, c3 - 0.1, 0.4))
    # ---- 3 the same loaf, the two faces under it
    if t > c3:
        tf1, tf2 = c3 + 0.9, c3 + 1.4; BY = 872
        for tf, fx in ((tf1, 480), (tf2, 1260)):
            u = ua(t, tf, 0.6)
            if u <= 0.01: continue
            arrow(c, (lerp(960, fx, 0.3), 520), (lerp(960, fx, 0.85), 610), INK2, 6, u, 1.0, 0.12 if fx < 960 else -0.12, 20)
        u = ua(t, tf1, 0.6)
        face_round(c, lerp(960, 480, u), lerp(470, BY, u), 1.05, a=u)
        u = ua(t, tf2, 0.6)
        if u > 0.01:
            c.save(); c.translate(lerp(960, 1260, u), lerp(410, BY - LB * 1.05, u)); c.scale(1.05, 1.05)
            lay = layer(c, u, skia.Rect(-LL / 2 - 20, -LT - 30, LL / 2 + 20, LB + 30))
            c.drawPicture(pic('flong', _face_long, (-LL / 2 - 20, -LT - 30, LL / 2 + 20, LB + 30)))
            if lay: c.restore()
            c.restore()
        th_ = ww(k, 'Only') - 0.1
        g = pulse(t, ww(k, 'idea') - 0.2, 1.6)
        hw(c, 'same loaf, different cut', W / 2, 962, 64, mix(CREAM, AMBER, 0.35 + 0.65 * g), t, th_, 1.3, 'center')


def _piece_cached(c, key, xa, xb, half=0):
    c.drawPicture(pic('loaf_' + key, lambda cc: _piece(cc, xa, xb, half), (-LL / 2 - 80, -LT - 90, LL / 2 + 90, LB + 40)))


def _slab_in(c, xa, xb):
    """the slice between the two cuts, still in place"""
    pr = _prof(40); pts = [_pt(x, u, v) for u, v in pr for x in (xa, xb)]
    c.drawPath(poly(_hull(pts)), P(CRUST))
    c.save(); c.translate(xb, 0); c.concat(skia.Matrix.MakeAll(KX, 0, 0, KY, 1, LB, 0, 0, 1))
    c.drawPicture(pic('fround', _face_round, (-130, -200, 130, 20))); c.restore()



# ================================================================== b5: what each cut shows
import figure as FG

NAVEL = 0.6            # height of the navel on the figure (fraction of body height); set from the figure below
try:
    _f, _n = FG.anchor(0, 0, 1000, 'feet'), FG.anchor(0, 0, 1000, 'navel'); NAVEL = (_f[1] - _n[1]) / 1000 if 0.45 < (_f[1] - _n[1]) / 1000 < 0.75 else 0.6
except Exception:
    pass


def ring(c, x, y, rx, ry, a, col=AMBER):
    """a lit ring round the part being named"""
    if a <= 0.01: return
    r = skia.Rect(x - rx, y - ry, x + rx, y + ry)
    c.drawOval(r, SP(col, 16, 90 * a)); c.drawOval(r, SP(col, 6, 255 * a))


def lit(t, t0, d=1.5):
    return ua(t, t0, 0.25) * (1 - ua(t, t0 + d, 0.5))


HS_, CS_, TS_ = 0.76, 0.82, 0.8


def b5(c, t):
    k = 'b5'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    xs = (350, 960, 1550); PY = 418
    names = ('midsagittal', 'frontal', 'transverse'); cols = (SAG, FRO, TRA)
    tn = (ww(k, 'midsagittal') - 0.15, ww(k, 'frontal') - 0.15, ww(k, 'transverse') - 0.15)
    tp = (c1, c2, c3)
    tend = ww(k, 'same') - 0.3
    text(c, 'What each cut shows', W / 2, 150, 54, CREAM, ua(t, t0, 0.4) * (1 - ua(t, tend - 0.3, 0.3)), 'xb', 'center')
    planes = (dict(kind='sag', pos=0.0), dict(kind='fro', pos=0.0), dict(kind='tra', pos=NAVEL))
    for i in range(3):
        x = xs[i]
        # the small body with its cut, there from the start; the sheet lights on the name
        ui = ua(t, t0 + 0.15 + i * 0.25, 0.5)
        un = ua(t, tn[i], 0.4)
        pl = dict(planes[i]); pl['a'] = 0.45 + 0.55 * un; pl['line'] = un
        if i == 2: pl['size'] = 0.72
        nw = K.width(names[i], 54, 'xb'); bw = (190, 190, 250)[i]; gx = x - (nw + bw + 24) / 2 - (14 if i == 2 else 0)
        if ui > 0.01:
            lay = layer(c, ui, skia.Rect(gx - 60, 640, gx + bw + 60, 1030))
            FG.draw(c, gx + bw / 2, 992, 300, planes=[pl], shadow=False)
            if lay: c.restore()
        tx(c, names[i], gx + bw + 24, 850, 54, cols[i], t, tn[i], 'xb')
        # the section picture
        up = ua(t, tp[i], 0.6)
        if up > 0.01:
            yy = PY + 16 * (1 - up)
            soft_shadow(c, x, PY + 222, 360, 34, 110 * up)
            if i == 0: sec_head(c, x + 10, yy, HS_, up)
            elif i == 1: sec_chest(c, x, yy + 6, CS_, up)
            else: sec_trans(c, x, yy, TS_, up)
    # the parts, lit as they are named
    hx, hy, hs = xs[0] + 10 - 250 * HS_, PY - 290 * HS_, HS_
    ring(c, hx + 62 * hs, hy + 284 * hs, 52, 52, lit(t, ww(k, 'nose') - 0.2))
    ring(c, hx + 290 * hs, hy + 190 * hs, 150 * hs, 120 * hs, lit(t, ww(k, 'brain') - 0.2, 2.2))
    cx, cy, cs = xs[1] - 260 * CS_, PY + 6 - 260 * CS_, CS_
    tlu = ww(k, 'lungs') - 0.2
    ring(c, cx + 164 * cs, cy + 262 * cs, 78 * cs, 170 * cs, lit(t, tlu, 1.7)); ring(c, cx + 378 * cs, cy + 262 * cs, 62 * cs, 170 * cs, lit(t, tlu, 1.7))
    ring(c, cx + 294 * cs, cy + 358 * cs, 92 * cs, 104 * cs, lit(t, ww(k, 'heart') - 0.2, 1.6))
    ts_ = TS_
    am = lit(t, ww(k, 'ring') - 0.2, 1.3)
    if am > 0.01:
        c.save(); c.translate(xs[2], PY); c.scale(ts_, ts_)
        c.drawPath(smooth(_outline(0.875)), SP(AMBER, 34, 110 * am)); c.drawPath(smooth(_outline(0.95)), SP(AMBER, 5, 255 * am)); c.drawPath(smooth(_outline(0.80)), SP(AMBER, 5, 255 * am))
        c.restore()
    ring(c, xs[2], PY - 58 * ts_, 196 * ts_, 86 * ts_, lit(t, ww(k, 'intestines') - 0.2, 1.3))
    ring(c, xs[2], PY + 96 * ts_, 70 * ts_, 82 * ts_, lit(t, ww(k, 'backbone') - 0.2, 1.6))
    hw(c, 'same body, three cuts', W / 2, 168, 70, AMBER, t, tend, 1.2, 'center')


# ================================================================== b6: how a transverse image is displayed
def eye_side(c, x, y, s=1.0, a=1.0):
    """an eye seen from the side, looking to the right"""
    if a <= 0.01: return
    c.save(); c.translate(x, y); c.scale(s, s)
    lay = layer(c, a, skia.Rect(-70, -60, 60, 60))
    lid = skia.Path(); lid.moveTo(-58, 0); lid.cubicTo(-30, -44, 14, -50, 36, -24); lid.lineTo(36, 24); lid.cubicTo(14, 50, -30, 44, -58, 0); lid.close()
    c.drawPath(lid, P(SKIN))
    c.save(); c.clipPath(lid, skia.ClipOp.kIntersect, True)
    c.drawCircle(4, 0, 34, P(WHITE))
    c.drawOval(skia.Rect(22, -20, 44, 20), P((40, 150, 140))); c.drawOval(skia.Rect(32, -11, 46, 11), P((20, 24, 46)))
    c.restore()
    c.drawPath(skia.Path().moveTo(-58, 0).cubicTo(-30, -44, 14, -50, 40, -24), SP((120, 80, 70), 7))
    c.drawPath(skia.Path().moveTo(-58, 0).cubicTo(-30, 44, 14, 50, 38, 24), SP(SKIN2, 5))
    if lay: c.restore()
    c.restore()


def badge(c, s, x, y, a=1.0, col=AMBER, r=36, pop=1.0):
    if a <= 0.01: return
    r = r * pop
    c.drawCircle(x, y + 4, r, P(SHADOW, 110 * a, MaskFilter=K.blur(6)))
    c.drawCircle(x, y, r, P(col, 255 * a)); text(c, s, x, y + r * 0.42, r * 1.2, NAVY, a, 'xb', 'center')


def _bust2(c, back, cl, cl2, skin, skin2, hair, hair2, long_hair=False):
    """a head and shoulders in the house flat style, from the front or from behind (origin at the base of the neck)"""
    sh = skia.Path(); sh.moveTo(-150, 190); sh.lineTo(-150, 96); sh.cubicTo(-150, 50, -110, 30, -46, 16); sh.lineTo(46, 16)
    sh.cubicTo(110, 30, 150, 50, 150, 96); sh.lineTo(150, 190); sh.close()
    if long_hair and not back:
        c.drawRRect(rr(-66, -150, 66, 40, 50), P(hair2))
    c.drawPath(sh, P(cl))
    c.save(); c.clipPath(sh, skia.ClipOp.kIntersect, True)
    c.drawRect(skia.Rect(60, 0, 160, 200), P(cl2, 90))                               # the far side of the shirt, a tone lighter
    c.drawPath(spath('M -108 190 L -104 110'), SP(mix(cl, (0, 0, 0), 0.25), 5)); c.drawPath(spath('M 108 190 L 104 110'), SP(mix(cl, (0, 0, 0), 0.25), 5))
    c.restore()
    c.drawRRect(rr(-25, -40, 25, 36, 16), P(skin2))                                   # neck
    if not back:
        c.drawPath(poly([(-30, 16), (30, 16), (0, 58)]), P(skin2))
        c.drawPath(poly([(-56, 13), (-27, 15), (2, 58), (-34, 84)]), P(cl2)); c.drawPath(poly([(56, 13), (27, 15), (-2, 58), (34, 84)]), P(cl2))
    else:
        c.drawPath(spath('M -62 22 C -30 44 30 44 62 22'), SP(cl2, 13))
    c.drawOval(skia.Rect(-70, -96, -48, -62), P(skin2)); c.drawOval(skia.Rect(48, -96, 70, -62), P(skin2))    # ears
    c.drawOval(skia.Rect(-58, -156, 58, -18), P(skin))
    if back:
        hp = smooth([(-60, -76), (-62, -130), (-32, -164), (0, -170), (32, -164), (62, -130), (60, -76), (48, -44), (20, -30), (-20, -30), (-48, -44)])
        c.drawPath(hp, P(hair))
        c.save(); c.clipPath(hp, skia.ClipOp.kIntersect, True)
        c.drawPath(spath('M -30 -150 C -10 -120 -14 -80 -24 -30'), SP(hair2, 9)); c.drawPath(spath('M 16 -160 C 30 -120 26 -80 14 -30'), SP(hair2, 9))
        c.restore()
    else:
        f = skia.Path(); f.moveTo(-61, -80); f.cubicTo(-68, -176, 68, -176, 61, -80); f.cubicTo(50, -122, 24, -136, -12, -134); f.cubicTo(-38, -132, -52, -110, -61, -80); f.close()
        c.drawPath(f, P(hair))
        c.drawPath(spath('M -30 -150 C -6 -160 24 -156 40 -138'), SP(hair2, 7))
        dark = (44, 32, 40)
        for sx in (-1, 1):
            c.drawOval(skia.Rect(sx * 23 - 12, -92, sx * 23 + 12, -72), P(WHITE)); c.drawCircle(sx * 23 + 1, -82, 7, P(dark)); c.drawCircle(sx * 23 + 3, -85, 2.2, P(WHITE))
            c.drawPath(spath(f'M {sx * 36} -104 C {sx * 28} -110 {sx * 16} -110 {sx * 10} -104'), SP(hair, 5))
        c.drawPath(spath('M 0 -74 C -4 -62 -6 -56 2 -54'), SP(skin2, 4.5))
        c.drawArc(skia.Rect(-18, -58, 18, -30), 25, 130, False, SP(dark, 4, 220))


def _facing(c):
    """you (seen from behind, on the right) facing another person: each has an R on the right shoulder"""
    w, h = 700, 360
    c.drawRRect(rr(4, 10, w + 4, h + 12, 24), P(SHADOW, 120, MaskFilter=K.blur(10)))
    c.drawRRect(rr(0, 0, w, h, 24), P((30, 38, 86)))
    c.save(); c.clipRRect(rr(0, 0, w, h, 24), skia.ClipOp.kIntersect, True)
    c.drawRect(skia.Rect(0, h * 0.62, w, h), P((40, 50, 104)))                        # a floor of light, the second tone of the card
    c.drawCircle(196, 150, 150, P(WHITE, 14)); c.drawCircle(504, 150, 150, P(WHITE, 14))
    c.save(); c.translate(196, 232); _bust2(c, False, (72, 172, 190), (132, 212, 224), (150, 102, 76), (126, 82, 60), (30, 24, 28), (62, 50, 58), True); c.restore()
    c.save(); c.translate(504, 232); _bust2(c, True, (226, 150, 84), (244, 190, 130), (236, 196, 168), (212, 168, 140), (96, 62, 44), (128, 88, 62)); c.restore()
    c.restore()
    c.drawRRect(rr(0, 0, w, h, 24), SP((90, 104, 170), 2.5, 190))


def facing(c, x0, y0, t, tb):
    """the inset (700 by 360): their right shoulder is on your left; the two R badges are joined by a line"""
    a = ua(t, tb, 0.5)
    if a <= 0.01: return
    put(c, 'facing', _facing, (-20, -20, 730, 400), x0, y0 + 14 * (1 - a), 1.0, a)
    ur = ua(t, tb + 0.5, 0.35); ul = ua(t, tb + 0.9, 0.6)
    p0 = (x0 + 196 - 118, y0 + 286); p1 = (x0 + 504 + 118, y0 + 286)                  # their right shoulder, your right shoulder
    if ul > 0.01:
        ln = skia.Path(); ln.moveTo(*p0); ln.cubicTo(p0[0] + 120, p0[1] + 60, p1[0] - 120, p1[1] + 60, lerp(p0[0], p1[0], 1), p1[1])
        meas = skia.PathMeasure(ln, False); seg = skia.Path(); meas.getSegment(0, meas.getLength() * ul, seg, True)
        c.drawPath(seg, skia.Paint(AntiAlias=True, Color=C(AMBER, 255), Style=skia.Paint.kStroke_Style, StrokeWidth=5, StrokeCap=skia.Paint.kRound_Cap,
                                   PathEffect=skia.DashPathEffect.Make([14, 12], 0)))
    badge(c, 'R', p0[0], p0[1], ur, AMBER, 32, 0.7 + 0.3 * ur)
    badge(c, 'R', p1[0], p1[1], ur, AMBER, 32, 0.7 + 0.3 * ur)


def b6(c, t):
    k = 'b6'; t0, c1, c2, c3 = cues(k, 3)
    board(c, t)
    title(c, 'Reading a transverse image', t, t0)
    SX, SY, SS = 512, 580, 1.0
    sec_trans(c, SX, SY, SS, ua(t, t0 - 0.2, 0.5))
    # 1 the patient lying face up, an eye at the feet looking toward the head
    up = ua(t, t0 + 0.4, 0.6)                                                # the patient is there within the first second
    PX, PY_, PH = 1420, 400, 700
    tst = ww(k, 'standing') - 0.2; tlk = ww(k, 'looking') - 0.2
    if up > 0.01:
        lay = layer(c, up, skia.Rect(1000, 190, 1900, 640))
        FG.draw(c, PX, PY_ + PH / 2, PH, planes=[dict(kind='tra', pos=NAVEL, a=0.9, size=0.66, grow=ua(t, c1 + 0.5, 0.7))], rot=90, shadow=False)
        if lay: c.restore()
    fx, fy = FG.anchor(PX, PY_ + PH / 2, PH, 'feet', rot=90)
    nx, ny = FG.anchor(PX, PY_ + PH / 2, PH, 'navel', rot=90)
    ue = ua(t, tst, 0.4)
    ex, ey = fx - 84, fy - 4
    eye_side(c, ex, ey, 1.05 + 0.1 * ue, ue)
    ul = ua(t, tlk, 0.9)
    if ul > 0.01:                                                              # the line of sight, from the feet toward the head
        for dy in (-1, 1):
            p = skia.Path(); p.moveTo(ex + 52, ey + dy * 6); p.lineTo(lerp(ex + 52, nx - 24, ul), lerp(ey + dy * 6, ny + dy * 78, ul))
            c.drawPath(p, skia.Paint(AntiAlias=True, Color=C(AMBER, 230), Style=skia.Paint.kStroke_Style, StrokeWidth=5, StrokeCap=skia.Paint.kRound_Cap,
                                     PathEffect=skia.DashPathEffect.Make([16, 14], 0)))
    fade1 = 1 - ua(t, c2 - 0.3, 0.4)
    hw(c, "standing at the patient's feet", 1420, 700, 52, CREAM, t, tst, 0.9, 'center', fade1)
    hw(c, 'looking toward the head', 1420, 772, 52, AMBER, t, tlk, 0.9, 'center', fade1)
    # 2 the patient's right is on the left of the screen
    tR = ww(k, 'RIGHT') - 0.15; tL = ww(k, 'LEFT') - 0.15; tf = ww(k, 'same', 0, c2) - 0.2
    uR, uL = ua(t, tR, 0.35), ua(t, tL, 0.35)
    g = pulse(t, tR, 0.8)
    badge(c, 'R', SX - 362, SY, uR, AMBER, 40, 0.7 + 0.3 * uR + 0.15 * g)
    badge(c, 'L', SX + 362, SY, uL, CREAM, 40, 0.7 + 0.3 * uL)
    rx_, ry_ = FG.anchor(PX, PY_ + PH / 2, PH, 'right', rot=90)
    lx_, ly_ = FG.anchor(PX, PY_ + PH / 2, PH, 'left', rot=90)
    badge(c, 'R', nx - 4, ny - 152, uR, AMBER, 30, 0.7 + 0.3 * uR)              # on the patient too: the far side is the right side
    badge(c, 'L', nx - 4, ny + 150, uL, CREAM, 30, 0.7 + 0.3 * uL)
    facing(c, 1070, 628, t, tf)
    # 3 front at the top, back at the bottom
    tfr = ww(k, 'front') - 0.15; tbk = ww(k, 'back', 0, tfr) - 0.15
    tx(c, 'front', SX, SY - 236, 60, AMBER, t, tfr, 'xb', 'center')
    tx(c, 'back', SX, SY + 290, 60, AMBER, t, tbk, 'xb', 'center')
    a2_ = ua(t, tbk, 0.4)
    if a2_ > 0.01:
        arrow(c, (SX - 130, SY + 215), (SX - 130, SY + 280), AMBER, 7, a2_, 1.0, 0, 22); arrow(c, (SX + 130, SY + 215), (SX + 130, SY + 280), AMBER, 7, a2_, 1.0, 0, 22)
    a1_ = ua(t, tfr, 0.4)
    if a1_ > 0.01:
        arrow(c, (SX - 130, SY - 190), (SX - 130, SY - 255), AMBER, 7, a1_, 1.0, 0, 22); arrow(c, (SX + 130, SY - 190), (SX + 130, SY - 255), AMBER, 7, a1_, 1.0, 0, 22)



# ================================================================== c2: one tube, three cuts
WALL, WALL2, WALL3 = (232, 126, 120), (196, 88, 92), (250, 172, 160)
BLOOD, BLOOD2 = (170, 30, 44), (120, 16, 32)
TR, TKX, TKY = 84.0, 0.42, -0.2          # tube radius; how its depth is drawn


def _ell(xc, r, n=40, a0=0.0, a1=360.0):
    """the circle of radius r round the tube's axis at x = xc, as picture points"""
    return [(xc + TKX * r * math.cos(math.radians(lerp(a0, a1, i / n))), -r * math.sin(math.radians(lerp(a0, a1, i / n))) + TKY * r * math.cos(math.radians(lerp(a0, a1, i / n)))) for i in range(n + 1)]


def _tube(c, x0, x1, endcap=True):
    """a blood vessel lying along x from x0 to x1 (origin on its axis): wall with thickness, both ends cut open so the
    red channel shows"""
    lell = [(2 * x0 - px, py) for px, py in _ell(x0, TR)]                      # the left end, turned a little toward the viewer
    body = poly(_hull(lell + _ell(x1, TR)))
    c.drawPath(body, P(WALL))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    c.drawRect(skia.Rect(x0 - 60, 20, x1 + 60, 160), P(WALL2))
    c.drawRRect(rr(x0 + 40, -62, x1 - 40, -42, 10), P(WALL3, 200))
    c.restore()
    if endcap:
        for xe, sg in ((x1, 1), (x0, -1)):
            f = (lambda r, dx=0: [((2 * xe - px) if sg < 0 else px, py) for px, py in _ell(xe + dx * sg, r)])
            c.drawPath(poly(f(TR)), P(WALL3)); c.drawPath(poly(f(TR * 0.9)), P(WALL))
            c.drawPath(poly(f(TR * 0.62)), P(BLOOD)); c.drawPath(poly(f(TR * 0.44, 4)), P(BLOOD2))


def sheet(c, pts, col, a=1.0):
    """a sheet of glass, finished like the sheets on the body: soft glow, translucent fill, bright edge"""
    if a <= 0.01: return
    p = poly(pts)
    for wd, al in ((17, 16), (11, 26), (6.5, 44)):
        c.drawPath(p, skia.Paint(AntiAlias=True, Color=C(col, al * a), Style=skia.Paint.kStroke_Style, StrokeWidth=wd, StrokeJoin=skia.Paint.kRound_Join))
    sh = skia.GradientShader.MakeLinear([skia.Point(*pts[0]), skia.Point(*pts[2])], [C(mix(col, WHITE, 0.18), 112 * a), C(col, 76 * a)])
    c.drawPath(p, skia.Paint(AntiAlias=True, Shader=sh))
    c.drawPath(p, skia.Paint(AntiAlias=True, Color=C(mix(col, WHITE, 0.45), 235 * a), Style=skia.Paint.kStroke_Style, StrokeWidth=3.2, StrokeJoin=skia.Paint.kRound_Join))


def sec_ring(c, x, y, r, a=1.0, sx=1.0):
    """a tube cut across: a ring (sx > 1 stretches it into the oval of a slanted cut)"""
    if a <= 0.01: return
    c.save(); c.translate(x, y)
    lay = layer(c, a, skia.Rect(-r * sx - 20, -r - 20, r * sx + 20, r + 30))
    c.drawOval(skia.Rect(-r * sx, -r + 8, r * sx, r + 12), P(SHADOW, 110, MaskFilter=K.blur(10)))
    c.drawOval(skia.Rect(-r * sx, -r, r * sx, r), P(WALL))
    c.drawOval(skia.Rect(-r * sx * 0.93, -r * 0.93, r * sx * 0.93, r * 0.93), SP(WALL3, 5, 150))
    k = 0.62; c.drawOval(skia.Rect(-r * sx * k - (sx - 1) * r * 0.1, -r * k, r * sx * k + (sx - 1) * r * 0.1, r * k), P(BLOOD))
    c.drawOval(skia.Rect(-r * sx * 0.4, -r * 0.34, r * sx * 0.5, r * 0.44), P(BLOOD2, 150))
    if lay: c.restore()
    c.restore()


def sec_walls(c, x, y, w, h, a=1.0, lit_ch=0.0):
    """a tube cut along its length: two parallel walls with the channel between them"""
    if a <= 0.01: return
    c.save(); c.translate(x, y)
    lay = layer(c, a, skia.Rect(-w / 2 - 20, -h / 2 - 20, w / 2 + 20, h / 2 + 30))
    c.drawRRect(rr(-w / 2, -h / 2 + 8, w / 2, h / 2 + 12, 10), P(SHADOW, 110, MaskFilter=K.blur(10)))
    wt_ = h * 0.19
    c.drawRect(skia.Rect(-w / 2, -h / 2 + wt_, w / 2, h / 2 - wt_), P(mix(BLOOD, AMBER, 0.35 * lit_ch)))
    c.drawRect(skia.Rect(-w / 2, -h * 0.08, w / 2, h / 2 - wt_), P(BLOOD2, 120))
    for sy in (-1, 1):
        y0 = -h / 2 if sy < 0 else h / 2 - wt_
        c.drawRRect(rr(-w / 2, y0, w / 2, y0 + wt_, 6), P(WALL)); c.drawRRect(rr(-w / 2 + 6, y0 + 4, w / 2 - 6, y0 + 9, 3), P(WALL3, 170))
    if lay: c.restore()
    c.restore()


def _minicut(c):
    """a short piece of an organ with a sheet across its own length"""
    c.save(); c.scale(0.62, 0.62)
    _tube(c, -190, 190)
    q = [(TKX * z, -v + TKY * z) for z, v in ((-170, 180), (170, 180), (170, -180), (-170, -180))]
    sheet(c, q, ICE)
    c.drawPath(poly(_ell(0, TR, 48)), SP(WHITE, 5, 230))
    c.restore()


def c2(c, t):
    k = 'c2'; t0, c1, c2_, c3 = cues(k, 3)
    board(c, t)
    title(c, 'One tube, three cuts', t, t0)
    TY = 404; X0, X1 = 190, 1690
    xs = (420, 960, 1500)
    ta = ww(k, 'Cut') - 0.1; tb = ww(k, 'cut', 0, c2_) - 0.1; tc = ww(k, 'slant') - 0.3
    ua_, ub, uc = ua(t, ta, 0.8), ua(t, tb, 0.9), ua(t, tc, 0.8)
    c.save(); c.translate(0, TY)
    soft_shadow(c, (X0 + X1) / 2, TR + 30, X1 - X0 + 40, 46, 120)
    c.drawPicture(pic('tube', lambda cc: _tube(cc, X0, X1), (X0 - 80, -140, X1 + 80, 140)))
    hh = 180; dz = 170

    def cross_sheet(xc, lean, u):
        if u <= 0.01: return
        dn = (1 - u) * -260
        sheet(c, [(xc + TKX * z + lean * v / hh, -v + TKY * z + dn) for z, v in ((-dz, hh), (dz, hh), (dz, -hh), (-dz, -hh))], ICE, u)
        if u > 0.98:                                                       # where the sheet meets the tube: a bright line
            e = [(xc + TKX * TR * math.cos(th) + lean * (TR * math.sin(th)) / hh, -TR * math.sin(th) + TKY * TR * math.cos(th)) for th in np.linspace(0, 2 * math.pi, 48)]
            c.drawPath(poly(e), SP(WHITE, 5, 230))
    cross_sheet(xs[0], 0, ua_)                                             # cut 1: straight across
    if ub > 0.01:                                                          # cut 2: along the length; the inside shows where the sheet lies
        xa, xb = xs[1] - 250, xs[1] + 250
        dn = (1 - ub) * -260
        sheet(c, [(xa, -170 + dn), (xb, -170 + dn), (xb, 170 + dn), (xa, 170 + dn)], ICE, ub)
        if ub > 0.98:
            wa = ua(t, tb + 0.9, 0.5)
            c.save(); c.clipRect(skia.Rect(xa, -TR, xa + (xb - xa) * wa, TR))
            c.drawRect(skia.Rect(xa, -TR, xb, TR), P(WALL)); c.drawRect(skia.Rect(xa, -TR * 0.62, xb, TR * 0.62), P(BLOOD)); c.drawRect(skia.Rect(xa, 0, xb, TR * 0.62), P(BLOOD2, 120))
            c.drawRect(skia.Rect(xa, -TR + 5, xb, -TR + 10), P(WALL3, 170)); c.drawRect(skia.Rect(xa, TR * 0.62 + 5, xb, TR * 0.62 + 10), P(WALL3, 170))
            c.restore()
    cross_sheet(xs[2], -150, uc)                                           # cut 3: at a slant
    c.restore()
    tl = ww(k, 'blood') - 0.2
    hw(c, 'blood vessel', 200, 268, 56, CREAM, t, tl, 0.7, 'left', 1 - ua(t, ta - 0.1, 0.4))
    # the section each cut gives, its name, its shape in a word
    SYc = 712
    t1n = ww(k, 'cross') - 0.15; t1s = ww(k, 'ring') - 0.5
    t2n = ww(k, 'longitudinal') - 0.15; t2s = tb + 1.5; t2w = ww(k, 'two') - 0.2; tch = ww(k, 'channel') - 0.15
    t3n = ww(k, 'oblique') - 0.15; t3s = tc + 0.9; t3w = ww(k, 'oval') - 0.3
    rows = ((t1n, t1s, t1s + 0.3, 'cross section', 'a ring', CREAM), (t2n, t2s, t2w, 'longitudinal section', 'two parallel walls', CREAM),
            (t3n, t3s, t3w, 'oblique section', 'an oval', OBL))
    for i, (tn_, ts_, tw_, nm, wd, col) in enumerate(rows):
        x = xs[i]
        us = ua(t, ts_, 0.6); yy = lerp(TY + 40, SYc, us)
        if i == 0: sec_ring(c, x, yy, 100, us)
        elif i == 1: sec_walls(c, x, yy, 420, 190, us, pulse(t, tch, 1.2))
        else: sec_ring(c, x, yy, 100, us, 1.6)
        tx(c, nm, x, 890, 50, col, t, tn_, 'xb', 'center')
        hw(c, wd, x, 966, 54, AMBER, t, tw_, 0.7, 'center')
    # "for an organ": the same cut across an organ's own length, whichever way the organ lies
    tfo = ww(k, 'For', 2) - 0.2; town = ww(k, 'own') - 0.3; twh = ww(k, 'whichever') - 0.2
    lightbar(c, t, 890, tfo, c2_ - 0.2, xs[0] - 230, xs[0] + 230, 96)
    off = 1 - ua(t, c2_ - 0.4, 0.5)
    for x, tt_, ang in ((xs[1], town, -62), (xs[2], twh, 24)):
        u = ua(t, tt_, 0.5) * off
        if u > 0.01:
            put(c, 'minicut', _minicut, (-330, -200, 330, 200), x, 730, 1.0, u, ang + 14 * (1 - ua(t, tt_, 0.9)))


# ================================================================== c3: the rule
STROMA, TWALL, TNUC, TLUM = (247, 212, 224), (228, 124, 164), (118, 62, 142), (253, 243, 246)     # the stain of the practice 3 view


def scope(c, x, y, r, a=1.0, what=None, u=1.0):
    """the round view down a microscope, stained like the practice 3 slide: pink tissue; what = 'ring' (a tube cut
    across, or a ball) or 'walls' (a tube cut along its length), shown with strength u"""
    if a <= 0.01: return
    lay = layer(c, a, skia.Rect(x - r - 40, y - r - 40, x + r + 40, y + r + 50))
    c.drawCircle(x + 4, y + 8, r + 14, P(SHADOW, 190, MaskFilter=K.blur(12)))
    c.drawCircle(x, y, r + 14, P((8, 10, 26)))
    c.save(); cp = skia.Path(); cp.addCircle(x, y, r); c.clipPath(cp, skia.ClipOp.kIntersect, True)
    c.drawRect(skia.Rect(x - r, y - r, x + r, y + r), P(STROMA))
    rs = np.random.default_rng(int(x))
    for _ in range(80):
        an, rd = rs.uniform(0, 6.28), r * math.sqrt(rs.uniform(0, 1)); c.drawCircle(x + math.cos(an) * rd, y + math.sin(an) * rd, rs.uniform(2.4, 4.0), P((226, 170, 196)))
    if what and u > 0.01:
        l2 = layer(c, u, skia.Rect(x - r, y - r, x + r, y + r))
        if what == 'ring':
            R_ = r * 0.46
            c.drawCircle(x, y, R_, P(TWALL)); c.drawCircle(x, y, R_ * 0.5, P(TLUM))
            for i in range(16):
                an = i * 2 * math.pi / 16; c.drawCircle(x + math.cos(an) * R_ * 0.76, y + math.sin(an) * R_ * 0.76, R_ * 0.1, P(TNUC))
        else:
            R_ = r * 0.4
            c.drawRect(skia.Rect(x - r, y - R_, x + r, y + R_), P(TWALL)); c.drawRect(skia.Rect(x - r, y - R_ * 0.5, x + r, y + R_ * 0.5), P(TLUM))
            n = 12
            for i in range(n):
                for sg in (-1, 1): c.drawCircle(x - r + (i + 0.5) * 2 * r / n, y + sg * R_ * 0.76, R_ * 0.11, P(TNUC))
        if l2: c.restore()
    c.restore()
    c.drawCircle(x, y, r + 7, SP((30, 36, 74), 14))
    if lay: c.restore()


def _ball(c):
    c.drawOval(skia.Rect(-58, 52, 58, 76), P(SHADOW, 120, MaskFilter=K.blur(8)))
    c.drawCircle(0, 0, 62, P(WALL)); 
    c.save(); cp = skia.Path(); cp.addCircle(0, 0, 62); c.clipPath(cp, skia.ClipOp.kIntersect, True)
    c.drawCircle(14, 20, 70, P(WALL2)); c.drawCircle(-10, -12, 60, P(WALL)); c.restore()
    c.drawOval(skia.Rect(-36, -44, -8, -24), P(WALL3, 210))


def _tubelet(c):
    c.drawOval(skia.Rect(-110, 44, 110, 70), P(SHADOW, 120, MaskFilter=K.blur(8)))
    c.save(); c.scale(0.72, 0.72); _tube(c, -150, 130); c.restore()


def c3(c, t):
    k = 'c3'; t0, c1, c2_, c3_ = cues(k, 3)
    board(c, t)
    title(c, 'One rule to take away', t, t0)
    # 1 the rule, written in the order it is said
    ts = ww(k, 'shape') - 0.15; td = ww(k, 'direction') - 0.15; tst = ww(k, 'structure') - 0.2
    size = 76; parts = ('shape = ', 'structure + ', 'direction of the cut')
    wsum = sum(hwidth(p_, size) for p_ in parts); x = W / 2 - wsum / 2; y = 282
    hw(c, parts[0], x, y, size, CREAM, t, t0 + 0.9, 0.9)
    hw(c, parts[1], x + hwidth(parts[0], size), y, size, CREAM, t, tst, 0.7)
    hw(c, parts[2], x + hwidth(parts[0] + parts[1], size), y, size, AMBER, t, td, 0.9)
    # 2 one round shape under the microscope: a ball, or a tube cut across?
    R = 180; FY = 660; F1, F2 = 400, 1520
    tr = ww(k, 'round') - 0.3; tb = ww(k, 'ball') - 0.15; ttb = ww(k, 'tube') - 0.15; tcant = ww(k, "can't") - 0.1
    u1 = ua(t, t0 + 0.5, 0.5)
    scope(c, F1, FY, R, u1, 'ring', 1.0)
    ring(c, F1, FY, R * 0.56, R * 0.56, lit(t, tr, 1.6))
    tsec = ww(k, 'second') - 0.3; twalls = ww(k, 'two') - 0.3; tso = ww(k, 'tube', 1) - 0.2; tnot = ww(k, 'not') - 0.15
    ub, ut = ua(t, tb, 0.4), ua(t, ttb, 0.4)
    win_ = ua(t, tso, 0.5)                                                       # the answer: the tube
    put(c, 'ball', _ball, (-80, -80, 80, 90), 830, 690, 0.9 + 0.1 * ub, ub * (1 - 0.45 * ua(t, tnot, 0.4)))
    put(c, 'tubelet', _tubelet, (-140, -70, 140, 80), 1075, 690, 0.9 + 0.1 * ut + 0.08 * win_, ut)
    if win_ > 0.01:
        c.drawRRect(rr(1075 - 150, 690 - 84, 1075 + 150, 690 + 86, 22), SP(GREEN, 6, 255 * win_))
    cross(c, 830, 690, 1.5, ua(t, tnot, 0.3), CREAM)
    qa = 1 - ua(t, tso - 0.2, 0.4)
    hw(c, 'ball or tube?', W / 2, 560, 64, AMBER, t, tb, 1.2, 'center', qa)
    hw(c, 'a tube', W / 2, 560, 72, GREEN, t, tso, 0.6, 'center')
    hw(c, "one section can't tell you", F1, FY + R + 92, 46, CREAM, t, tcant, 1.0, 'center', 1 - ua(t, c3_ + 0.2, 0.4)) if False else None
    # 3 a second section, cut in a different direction: two parallel walls
    u2 = ua(t, twalls - 0.3, 0.6); uq = ua(t, c3_ + 0.3, 0.5) * (1 - u2)
    if uq > 0.01:                                                                # not cut yet: an empty outline and a question
        cq = skia.Path(); cq.addCircle(F2, FY, R + 8)
        c.drawPath(cq, skia.Paint(AntiAlias=True, Color=C(INK2, 230 * uq), Style=skia.Paint.kStroke_Style, StrokeWidth=6, StrokeCap=skia.Paint.kRound_Cap,
                                  PathEffect=skia.DashPathEffect.Make([22, 18], 0)))
        text(c, '?', F2, FY + 60, 170, INK2, uq, 'xb', 'center')
    scope(c, F2, FY, R, u2, 'walls', 1.0)
    tdif = ww(k, 'different') - 0.2
    ud = ua(t, tdif, 0.8)
    if ud > 0.01:                                                                # the cut turned to a new direction
        arrow(c, (F1 + R + 30, FY + R - 30), (F2 - R - 30, FY + R - 30), INK2, 7, ud, 1.0, 0.16, 26)
    tx(c, 'one section', F1, FY + R + 86, 44, CREAM, t, tcant, 'semi', 'center')
    tx(c, 'second section', F2, FY + R + 86, 44, CREAM, t, tsec, 'semi', 'center')
    tx(c, 'different direction', W / 2, FY + R + 86, 44, AMBER, t, tdif, 'semi', 'center')



# ================================================================== c1: the oblique plane
def _chest_out(c):
    """a chest in outline with the heart sitting tilted in it (same shapes as the frontal section, most of it muted)"""
    wall = smooth([(214, 28), (146, 60), (72, 104), (38, 190), (26, 300), (34, 410), (52, 530), (468, 530), (486, 410), (494, 300),
                   (482, 190), (448, 104), (374, 60), (306, 28)])
    c.save(); c.clipRect(skia.Rect(0, 0, 520, 520))
    c.drawPath(wall, P((60, 70, 128)))
    c.save(); c.clipPath(wall, skia.ClipOp.kIntersect, True); c.drawPath(wall, SP((104, 118, 186), 14)); c.restore()
    for lung in ([(196, 100), (150, 126), (112, 190), (96, 280), (94, 372), (102, 432), (150, 408), (204, 400), (232, 410), (238, 330), (236, 230), (226, 140)],
                 [(324, 100), (370, 126), (408, 190), (424, 280), (426, 372), (418, 440), (382, 420), (356, 420), (368, 372), (352, 300), (318, 250), (288, 220), (290, 140)]):
        c.drawPath(smooth(lung), P((84, 96, 160)))
    for i in range(7):
        v = i / 6; y = 150 + 300 * v
        for sx in (1, -1):
            p = skia.Path(); p.moveTo(260 + sx * 50, y - 6); p.quadTo(260 + sx * 150, y - 26 + 30 * v, 260 + sx * (212 - 10 * abs(v - 0.5)), y + 26)
            c.drawPath(p, SP((122, 136, 200), 7, 110))
    c.drawRRect(rr(248, 96, 272, 430, 10), P((122, 136, 200), 110))
    p = skia.Path(); p.moveTo(262, 286); p.cubicTo(250, 206, 296, 176, 318, 214); p.cubicTo(326, 232, 324, 260, 322, 290); c.drawPath(p, SP(ART, 26))
    p = skia.Path(); p.moveTo(234, 150); p.lineTo(234, 290); c.drawPath(p, SP(VEIN, 22))
    _heart(c, 292, 356, 0.86)
    c.restore()
    c.save(); c.clipRect(skia.Rect(0, 0, 520, 520)); c.drawPath(wall, SP(WHITE, 3, 40)); c.restore()


def dashed(c, p0, p1, col, w=5, a=1.0, u=1.0):
    if a <= 0.01 or u <= 0.01: return
    p = skia.Path(); p.moveTo(*p0); p.lineTo(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u))
    c.drawPath(p, skia.Paint(AntiAlias=True, Color=C(col, 255 * a), Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=skia.Paint.kRound_Cap,
                             PathEffect=skia.DashPathEffect.Make([16, 14], 0)))


def c1(c, t):
    k = 'c1'; t0, c1_, c2_, c3_ = cues(k, 3)
    board(c, t)
    title(c, 'Not every cut lines up', t, t0)
    # 1 the figure: the three main sheets (named as they are mentioned) give way to a slanted sheet
    FX, FY_, FH = 362, 952, 720
    tsl = ww(k, 'slant') - 0.6; tmain = ww(k, 'three') - 0.5
    main = (1 - ua(t, c1_ - 0.2, 0.8)) * ua(t, t0 + 0.2, 0.6)
    uo = ua(t, tsl, 1.0)
    planes = []
    if main > 0.02:
        planes += [dict(kind='fro', pos=0, a=0.6 * main, line=main, size=0.9), dict(kind='sag', pos=0, a=0.6 * main, line=main, size=0.9), dict(kind='tra', pos=NAVEL, a=0.6 * main, line=main, size=0.9)]
    if uo > 0.01:
        planes.append(dict(kind='obl', pos=0.6, grow=uo, a=1.0, size=0.9))
    FG.draw(c, FX, FY_, FH, planes=planes)
    if main > 0.02:
        hw(c, 'the three main planes', 700, 300, 64, CREAM, t, t0 + 1.2, 1.2, 'left', main)
    hw(c, 'oblique = at a slant', 700, 300, 64, OBL, t, tsl + 0.3, 1.2, 'left')
    # 2 a section you know, then the same level cut at a slant: stretched along one axis
    MX, MY = 1010, 640
    u2 = ua(t, c2_, 0.6)
    st = ua(t, ww(k, 'shapes') - 0.5, 1.2)
    if u2 > 0.01:
        sec_trans(c, MX, MY + 14 * (1 - u2), 0.62, u2, sx=lerp(1.0, 1.58, st))
    hw(c, 'harder to read', MX, 944, 56, CREAM, t, ww(k, 'harder') - 0.2, 0.8, 'center')
    # 3 the heart sits tilted, so the cut along its length is tilted too
    HX, HY, HS = 1585, 620, 1.0
    u3 = ua(t, c3_, 0.6)
    put(c, 'chestout', _chest_out, (0, 0, 520, 520), HX - 260 * HS, HY - 260 * HS + 14 * (1 - u3), HS, u3)
    hx, hy = HX + (292 - 260) * HS, HY + (356 - 260) * HS            # the heart's middle on the board
    k_ = 0.86 * HS
    base = (hx - 58 * k_, hy - 104 * k_); apex = (hx + 78 * k_, hy + 118 * k_)
    tti = ww(k, 'tilted') - 0.2; tcut = ww(k, 'cut', 1) - 0.2
    ax = (apex[0] - base[0], apex[1] - base[1])
    e0 = (base[0] - ax[0] * 0.3, base[1] - ax[1] * 0.3); e1 = (apex[0] + ax[0] * 0.1, apex[1] + ax[1] * 0.1)
    us = ua(t, tcut, 0.9)
    if us > 0.01:                                                   # the slanted sheet along the heart's long axis, inside the chest
        d = (50, -27)
        m = ((e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2); g = lambda q: (lerp(m[0], q[0], us), lerp(m[1], q[1], us))
        sheet(c, [g((e0[0] - d[0], e0[1] - d[1])), g((e0[0] + d[0], e0[1] + d[1])), g((e1[0] + d[0], e1[1] + d[1])), g((e1[0] - d[0], e1[1] - d[1]))], OBL, us)
    dashed(c, e0, e1, AMBER, 6, ua(t, tti, 0.3), ua(t, tti, 0.8))     # its long axis: base up on the body's right, apex down on its left
    hw(c, 'the heart sits tilted', HX - 30, 944, 56, CREAM, t, ww(k, 'heart') - 0.2, 0.9, 'center')


# ================================================================== rc: the recap in one picture
def lead(c, p0, p1, col, a):
    if a <= 0.01: return
    c.drawLine(p0[0], p0[1], p1[0], p1[1], SP(col, 3.5, 200 * a))
    c.drawCircle(p1[0], p1[1], 10, P(NAVY, 255 * a)); c.drawCircle(p1[0], p1[1], 7, P(col, 255 * a))


def rc(c, t):
    k = 'rc'; t0, c1_, c2_, c3_, c4_ = cues(k, 4)
    board(c, t)
    title(c, 'All of it in one picture', t, t0)
    FX, FY_, FH = 960, 852, 580
    tsa = ww(k, 'sagittal') - 0.2; trl = ww(k, 'right') - 0.15; tmid = ww(k, 'midsagittal') - 0.2; tpara = ww(k, 'beside') - 0.2
    tfr = ww(k, 'frontal') - 0.2; tco = ww(k, 'coronal') - 0.2; tfb = ww(k, 'front') - 0.15
    ttr = ww(k, 'transverse') - 0.2; tul = ww(k, 'upper') - 0.15; tcs = ww(k, 'cross') - 0.2
    tob = ww(k, 'slant') - 0.5; tobn = ww(k, 'oblique') - 0.15
    # one sheet at a time: the sheet being named is bright, the others stay faint so the body keeps its colour
    def lv(ton, toff):
        return 0.2 + 0.8 * ua(t, ton, 0.5) * (1 - ua(t, toff, 0.6))
    a_s, a_f, a_t = lv(tsa, tfr), lv(tfr, ttr), lv(ttr, tob)
    ob = ua(t, tob, 0.8); a_o = ob * (1 - 0.45 * ua(t, c4_, 0.8))
    up = ua(t, tpara, 0.6) * (1 - ua(t, c2_, 0.6))
    planes = [dict(kind='fro', pos=0, a=a_f, line=0.35 + 0.65 * a_f), dict(kind='sag', pos=0, a=a_s, line=0.35 + 0.65 * a_s),
              dict(kind='tra', pos=NAVEL, a=a_t, line=0.35 + 0.65 * a_t)]
    if up > 0.02:
        planes.insert(2, dict(kind='sag', pos=0.34, a=0.75 * up, line=up, grow=ua(t, tpara, 0.6)))
    if ob > 0.02:
        planes.append(dict(kind='obl', pos=0.62, a=a_o, grow=ob, size=0.8))
    FG.draw(c, FX, FY_, FH, planes=planes)
    LX, RX = 110, 1300
    # 1 sagittal
    tx(c, 'sagittal', LX, 318, 56, SAG, t, tsa, 'xb')
    tx(c, 'right | left', LX, 384, 46, CREAM, t, trl, 'semi')
    tx(c, 'midsagittal = midline', LX, 446, 44, CREAM, t, tmid, 'semi')
    tx(c, 'parasagittal = beside it', LX, 506, 44, CREAM, t, tpara, 'semi')
    ps = FG.plane_point(FX, FY_, FH, 'sag', 0.0, 0.72, 0.62)
    lead(c, (LX + K.width('sagittal', 56, 'xb') + 20, 300), ps, SAG, ua(t, tsa + 0.2, 0.4))
    # 2 frontal (coronal)
    w1 = K.width('frontal ', 56, 'xb')
    tx(c, 'frontal', RX, 318, 56, FRO, t, tfr, 'xb'); tx(c, '(coronal)', RX + w1, 318, 56, FRO, t, tco, 'xb')
    tx(c, 'front | back', RX, 384, 46, CREAM, t, tfb, 'semi')
    pf = FG.plane_point(FX, FY_, FH, 'fro', 0.0, 0.8, 0.7)
    lead(c, (RX - 20, 300), pf, FRO, ua(t, tfr + 0.2, 0.4))
    # 3 transverse, cross section, oblique
    tx(c, 'transverse', LX, 640, 56, TRA, t, ttr, 'xb')
    tx(c, 'upper | lower', LX, 706, 46, CREAM, t, tul, 'semi')
    tx(c, 'cross section', LX, 768, 44, CREAM, t, tcs, 'semi')
    pt = FG.plane_point(FX, FY_, FH, 'tra', NAVEL, -0.75, 0.3)
    lead(c, (LX + K.width('transverse', 56, 'xb') + 20, 622), pt, TRA, ua(t, ttr + 0.2, 0.4))
    tx(c, 'oblique', RX, 640, 56, OBL, t, tobn, 'xb')
    tx(c, 'a cut at a slant', RX, 706, 46, CREAM, t, tobn + 0.2, 'semi')
    po = FG.plane_point(FX, FY_, FH, 'obl', 0.62, 0.7, 0.0)
    lead(c, (RX - 20, 622), po, OBL, ua(t, tobn, 0.4))
    # 4 the three ideas (the chips end at y = 990)
    tc_ = (ww(k, 'plane', 0, c4_) - 0.2, ww(k, 'section', 0, c4_) - 0.2, ww(k, 'shape') - 0.2)
    labs = ('plane = direction', 'section = what you see', 'shape depends on the cut'); cols = (ICE, AMBER, ACC)
    ws = [K.width(s_, 42, 'xb') + 44 for s_ in labs]; gap = 30; x = W / 2 - (sum(ws) + 2 * gap) / 2
    for i in range(3):
        u = ua(t, tc_[i], 0.35)
        chip(c, labs[i], x, 922, cols[i], 42, u, 0.85 + 0.15 * u); x += ws[i] + gap


SCENES = {'why': why, 'a1': a1, 'b5': b5, 'b6': b6, 'c1': c1, 'c2': c2, 'c3': c3, 'rc': rc}
