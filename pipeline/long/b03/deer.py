"""A white tailed doe from the side, facing screen left, standing still with her head lowered to a twig.
Measured off ref/deer.png (left figure): every outline point below is a pixel of that sheet, written through R(x, y), which moves
the origin to the near front hoof on the ground (402, 677). At s = 1 she is the sheet's size: about 590 px from nose to tail and
400 px at the withers.

One connected body in the house flat style: the far legs and tail, then torso, neck and head as overlapping shapes of ONE base
colour (no seams, no gaps: the neck's two ends are round and lie inside the shoulder and the skull), one shade band (under
the neck, low on the barrel, the far legs), one soft rim along the top line, cream belly, throat, muzzle band and tail fringe.

She does not walk. Motion (all small, all with a cause): breathing in the barrel, the lower jaw chewing (it drops and slides
a little sideways and back), an ear flick now and then, a tail flick now and then, a blink, and one slow head lift and lower.

  draw(c, x, ground_y, s, t, look='day', lift=None, chew=1.0, haze=0.10, shadow=True)
        lift None: the built in cycle (down 7 s, up over 1.6 s, held 3.2 s, down over 2 s; 18 s in all); or 0..1 from the caller
  anchor(name, x, ground_y, s, t, lift=None)   'mouth' | 'belly' | 'eye' | 'back' -> the point on screen
  tug(t, lift=None)   -1..1, the pull of her mouth on the twig (feed it to places.clearing(tug=...))
"""
import sys, math
sys.path[:0] = ['/home/claude/lv_b03']
import skia
from kit import C, P, SP, sm, blur
from fin import mixc, poly
from places import spline, taper, LOOKS

OX, OY = 402.0, 677.0


def R(x, y):
    return (x - OX, y - OY)


BASE, RIM, SHADE, CREAM, NOSE, HOOF, EYE = (186, 126, 72), (234, 167, 96), (149, 94, 57), (242, 227, 204), (59, 33, 23), (74, 45, 37), (44, 26, 20)

# ---- the barrel: withers, back, rump, buttock, flank, belly, brisket, chest (clockwise)
TORSO = [R(*p) for p in ((352, 292), (380, 273), (420, 268), (500, 254), (560, 251), (620, 255), (660, 270), (684, 290), (699, 330), (703, 392), (694, 452),
                         (654, 468), (626, 448), (600, 442), (562, 440), (520, 434), (470, 437), (440, 446), (400, 452), (366, 446), (342, 420), (336, 360), (340, 318))]
BELLY = [R(*p) for p in ((452, 432), (480, 424), (520, 419), (560, 410), (592, 398), (606, 412), (602, 462), (562, 448), (520, 442), (480, 444), (452, 452))]
SHADE_LOW = [R(*p) for p in ((448, 420), (480, 412), (520, 406), (560, 396), (594, 382), (610, 400), (606, 470), (448, 470))]
CREASE = [R(*p) for p in ((444, 318), (452, 360), (446, 404), (432, 436), (426, 400), (436, 356))]            # the shadow behind the shoulder
HAUNCH = [R(*p) for p in ((596, 312), (584, 350), (590, 392), (604, 420), (600, 384), (598, 346))]             # the fold in front of the haunch

# ---- legs: (front edge top to bottom, back edge top to bottom), hoof box
NEAR_FRONT = ([R(*p) for p in ((384, 400), (392, 450), (404, 500), (404, 520), (405, 542), (408, 560), (409, 580), (408, 600), (407, 620), (403, 642), (398, 656))],
              [R(*p) for p in ((452, 400), (447, 450), (437, 500), (433, 520), (430, 542), (426, 560), (425, 580), (424, 600), (425, 620), (427, 642), (428, 656))])
FAR_FRONT = ([R(*p) for p in ((352, 410), (366, 460), (370, 500), (369, 520), (370, 540), (371, 560), (369, 580), (366, 600), (361, 620), (356, 640), (352, 650))],
             [R(*p) for p in ((420, 410), (410, 460), (401, 500), (396, 520), (392, 540), (387, 560), (384, 580), (383, 600), (382, 620), (383, 640), (382, 650))])
NEAR_HIND = ([R(*p) for p in ((600, 340), (604, 400), (598, 438), (616, 468), (648, 494), (670, 520), (673, 556), (674, 590), (675, 622), (677, 644), (677, 656))],   # round 3: stifle, gaskin, a hock that points back, a thin cannon (deer.png)
             [R(*p) for p in ((702, 340), (708, 388), (700, 432), (708, 470), (726, 502), (740, 522), (724, 544), (704, 564), (700, 600), (700, 630), (701, 648), (702, 656))])
FAR_HIND = ([R(*p) for p in ((540, 380), (558, 436), (590, 472), (618, 498), (624, 522), (612, 556), (599, 592), (588, 624), (581, 640), (578, 648))],
            [R(*p) for p in ((690, 380), (684, 430), (680, 466), (694, 496), (676, 528), (652, 556), (634, 594), (620, 626), (612, 640), (608, 648))])
STRIPE = [R(*p) for p in ((596, 400), (606, 436), (622, 466), (646, 494), (662, 518), (668, 546))]   # the cream line down the front of the near hind leg
HOOVES = dict(nf=(398, 656, 677, 32), ff=(352, 648, 667, 30), nh=(677, 656, 677, 26), fh=(578, 646, 665, 29))             # x of the pastern's front, top, sole, width

# ---- neck: from the shoulder pivot to the head pivot (the lowered pose is the sheet's)
SH = R(350, 360); HD0 = R(235, 410)
NECK_W = (66.0, 43.0)                                         # half width at the shoulder, at the head
LIFT_DEG = 74.0                                               # how far the neck swings up at lift = 1
HEAD_DEG = 27.0                                               # how far the head levels out against the neck

# ---- head, relative to the head pivot (235, 410)


def Hh(x, y):
    return (x - 235.0, y - 410.0)


SKULL = [Hh(*p) for p in ((262, 398), (250, 380), (232, 372), (210, 374), (190, 384), (172, 398), (160, 416), (151, 440), (144, 462), (136, 480), (131, 491),
                          (134, 501), (146, 506), (160, 506), (173, 500), (195, 482), (218, 462), (244, 447), (262, 428))]
JAW = [Hh(*p) for p in ((143, 497), (148, 505), (160, 507), (173, 501), (195, 483), (212, 468), (196, 476), (176, 489), (158, 494))]      # the lower jaw (cream chin)
MUZZLE = [Hh(*p) for p in ((150, 468), (166, 476), (172, 492), (162, 500), (146, 498), (140, 482))]                                       # the cream band behind the nose
NOSEP = [Hh(*p) for p in ((131, 488), (136, 478), (148, 477), (155, 486), (152, 497), (141, 502), (133, 499))]
THROAT = [Hh(*p) for p in ((214, 462), (240, 446), (262, 430), (266, 446), (244, 458), (222, 470))]
CHEEK = [Hh(*p) for p in ((196, 446), (228, 432), (258, 424), (262, 440), (240, 452), (212, 466), (196, 472))]                            # shade under the cheek
EYE_AT = Hh(186, 427); MOUTH_AT = Hh(152, 501)
EAR_FAR = (Hh(186, 386), 4.0, 60.0, 15.0)                       # base, lean in degrees from straight up, length, half width
EAR_NEAR = (Hh(229, 388), 15.0, 66.0, 21.0)
TAIL = (R(684, 292), 8.0, 124.0, 17.0)                          # base, lean, length, half width


# ------------------------------------------------------------------------------------------------------------ timing
def lift_auto(t):
    u = t % 18.0
    return sm((u - 7.0) / 1.6) * (1 - sm((u - 11.8) / 2.0))


def _event(t, period, phase, dur):
    """0..1 inside one short event that comes round every `period` seconds"""
    u = (t + phase) % period
    return u / dur if u < dur else -1.0


def ear_flick(t, period=5.3, phase=1.1):
    u = _event(t, period, phase, 0.42)
    return 0.0 if u < 0 else math.sin(math.pi * u) ** 2 * math.sin(TAU * 1.5 * u + 0.4)


def tail_flick(t):
    u = _event(t, 7.4, 3.0, 0.7)
    return 0.0 if u < 0 else math.sin(math.pi * u) ** 1.5 * math.sin(TAU * 2.0 * u)


def blink(t):
    u = _event(t, 4.7, 0.9, 0.2)
    return 0.0 if u < 0 else math.sin(math.pi * u)


def chew_phase(t, lift, alert=0.0):
    """(jaw drop 0..1, sideways slide -1..1): about 1.5 chews a second, in bouts, with a rest while she listens with her head up"""
    bout = 0.5 + 0.5 * math.sin(TAU * t / 5.2 - 0.6); on = sm((bout - 0.18) / 0.2) * (1 - alert)
    ph = TAU * 1.5 * t
    return on * (0.5 - 0.5 * math.cos(ph)), on * math.sin(ph - 0.9)


def _alert(t, lift):
    """in the built in cycle she stops chewing as her head comes up and listens for a moment (the caller's own lift: use chew=)"""
    if lift is not None: return 0.0
    u = t % 18.0
    return sm((u - 7.2) / 0.6) * (1 - sm((u - 10.2) / 0.6))


RELEASE = 0.12                                                # the lift at which the twig slips out of her mouth


def tug(t, lift=None, release=None):
    """the pull of her mouth on the twig. While she browses: the small pulls of chewing. As her head starts up the twig goes
    with it (to about -2.2), slips free at `release` (seconds; the moment lift passes RELEASE) and springs back: a damped
    swing through its rest. release None with the built in cycle: worked out here; with the caller's own lift: no spring."""
    lf = lift_auto(t) if lift is None else lift
    d, sl = chew_phase(t, lf, _alert(t, lift))
    browse = 0.55 * sl + 0.45 * math.sin(TAU * t / 2.6) * d
    if release is None and lift is None:
        u = t % 18.0
        release = t - u + 7.0 + 0.34 if u < 12.0 else None
    if release is None: return (1 - sm(lf / 0.25)) * browse
    tau = t - release
    if tau < 0: return browse * (1 - sm(lf / RELEASE)) - 2.2 * sm(lf / RELEASE)
    if lf < RELEASE * 0.5 and tau > 2.0: return browse * (1 - sm(lf / RELEASE))        # her mouth is back on it
    return -2.2 * math.exp(-3.4 * tau) * math.cos(TAU * 2.3 * tau)


TAU = 2 * math.pi


# ------------------------------------------------------------------------------------------------------------ pose
def _pose(t, lift):
    lf = lift_auto(t) if lift is None else max(0.0, min(1.0, lift))
    br = math.sin(TAU * t / 2.9)                                   # breathing
    nod = 1.2 * math.sin(TAU * 1.5 * t) * (1 - lf)                   # the head works a little with the jaw while she browses
    a = math.radians(LIFT_DEG * lf + nod * 0.5)
    # the neck keeps ONE length through the lift (measured along its own curve). On the way up it bows toward the throat
    # (the root swings first, the head trails), so the chord from shoulder to head is a little shorter in the middle.
    bow = NECK_BOW * math.sin(math.pi * lf) ** 1.2 + NECK_SET * lf
    L = math.hypot(HD0[0] - SH[0], HD0[1] - SH[1]) * NECK_LEN
    ch = L
    for _ in range(6): ch = L / (1 + 8 * bow * bow / (3 * ch * ch))     # chord of a shallow arc of length L and sagitta bow
    k = ch / math.hypot(HD0[0] - SH[0], HD0[1] - SH[1])
    vx, vy = (HD0[0] - SH[0]) * k, (HD0[1] - SH[1]) * k
    # the weight shift: as the head comes up her weight goes back onto the hind legs and the withers dip and recover
    back = BACK_PX * sm(lf / 0.8); dip = DIP_PX * math.sin(math.pi * sm(lf)) ** 1.5 + 1.2 * lf
    sx, sy = body_pt(SH, back, dip)
    hd = (sx + vx * math.cos(a) - vy * math.sin(a), sy + vx * math.sin(a) + vy * math.cos(a) - 0.8 * br)
    return dict(lf=lf, br=br, hd=hd, sh=(sx, sy), bow=bow, back=back, dip=dip, head_rot=HEAD_DEG * sm(lf * 1.15) + nod, neck_a=a)


NECK_LEN = 1.0                                                # times the sheet's lowered neck, at every lift
NECK_BOW, NECK_SET = 6.0, 3.0                                # the sag toward the throat mid lift; what is left of it with the head up
BACK_PX, DIP_PX = 5.0, 5.5


def body_pt(p, back, dip):
    """where a body point goes under the weight shift: nothing at the hooves (they stay planted), all of it from the elbow
    and stifle up; the dip is at the withers and fades toward the rump"""
    x, y = p
    w = sm((-y - 24.0) / 200.0)
    f = 1 - sm((x + 30.0) / 300.0)
    return (x + back * w, y + dip * f * w)


def _head_pt(pose, p):
    a = math.radians(pose['head_rot']); x, y = p
    return (pose['hd'][0] + x * math.cos(a) - y * math.sin(a), pose['hd'][1] + x * math.sin(a) + y * math.cos(a))


def anchor(name, x=0.0, ground_y=0.0, s=1.0, t=0.0, lift=None):
    pose = _pose(t, lift)
    if name == 'mouth': p = _head_pt(pose, MOUTH_AT)
    elif name == 'eye': p = _head_pt(pose, EYE_AT)
    elif name == 'belly': p = body_pt(R(520, 400), pose['back'], pose['dip'])   # the middle of the barrel, where the gut is (for the microbes card)
    elif name == 'back': p = body_pt(R(540, 252), pose['back'], pose['dip'])
    else: raise KeyError(name)
    return (x + p[0] * s, ground_y + p[1] * s)


# ------------------------------------------------------------------------------------------------------------ drawing
def _tones(look, haze):
    pal = LOOKS[look]; fog = pal['fog']

    def tn(col):
        if look == 'dusk': col = (col[0] * 0.27 + 10, col[1] * 0.33 + 14, col[2] * 0.60 + 34)
        elif look == 'morning': col = mixc(col, (255, 214, 160), 0.14)
        else: col = mixc(col, (150, 176, 162), 0.10)
        return mixc(col, fog, haze)
    rim = tn(RIM) if look != 'dusk' else mixc(tn(BASE), (130, 160, 230), 0.45)
    return dict(base=tn(BASE), rim=rim, shade=tn(SHADE), cream=tn(CREAM), nose=tn(NOSE), hoof=tn(HOOF), eye=tn(EYE), deep=tn(mixc(SHADE, NOSE, 0.35)))


JAW_SLIDE, JAW_DROP, JAW_DEG = 5.0, 6.0, 4.5                   # the chew, big enough to see when she is 600 px long


def _leg(c, leg, col):
    f, b = leg
    c.drawPath(spline(f + b[::-1]), P(col))


def _hoof(c, key, col, toe=-1):
    """a cloven hoof from the side: the pastern slopes into a pointed wedge, toe to the front (screen left), the cleft
    between the two toes as a light line, a rounded heel bulb and the dewclaw behind the fetlock (round 3)"""
    x, yt, yb, w = HOOVES[key]; x, yt = R(x, yt); yb = yb - OY
    h = yb - yt
    hp = skia.Path(); hp.moveTo(x + 1, yt); hp.lineTo(x + w - 1, yt - 1)
    hp.cubicTo(x + w + 3, yt + h * 0.45, x + w + 2, yb - 3, x + w - 4, yb)                     # the heel bulb
    hp.lineTo(x - 16, yb); hp.quadTo(x - 19, yb - 1, x - 15, yb - 5)                            # the pointed toe
    hp.quadTo(x - 6, yt + h * 0.55, x + 1, yt); hp.close()
    c.drawPath(hp, P(col))
    c.drawLine(x - 9, yb - 1, x + w * 0.35, yt + h * 0.35, SP(mixc(col, (200, 180, 160), 0.45), 1.6, 200))   # the cleft
    c.drawPath(poly([(x + w - 2, yt - 10), (x + w + 4, yt - 4), (x + w + 1, yt + 2), (x + w - 4, yt - 2)]), P(col))                # the dewclaw


def _ear(c, spec, rot, T, inner, far=False):
    (bx, by), lean, ln, hw = spec
    c.save(); c.translate(bx, by); c.rotate(lean + rot)
    out = skia.Path(); out.moveTo(-hw * 0.72, 4); out.cubicTo(-hw * 1.25, -ln * 0.42, -hw * 0.62, -ln * 0.92, 0, -ln); out.cubicTo(hw * 0.82, -ln * 0.86, hw * 1.2, -ln * 0.36, hw * 0.7, 4); out.close()
    c.drawPath(out, P(T['shade'] if far else T['base']))
    if inner:
        inn = skia.Path(); inn.moveTo(-hw * 0.34, -2); inn.cubicTo(-hw * 0.74, -ln * 0.42, -hw * 0.34, -ln * 0.80, 1, -ln * 0.84); inn.cubicTo(hw * 0.52, -ln * 0.74, hw * 0.74, -ln * 0.34, hw * 0.4, -2); inn.close()
        c.drawPath(inn, P(T['cream']))
        c.save(); c.clipPath(out, True); c.translate(-3.5, 2.5); c.drawPath(out, SP(T['rim'], 3.2)); c.restore()
    c.restore()


def _rimmed(c, path, T, dx=2.5, dy=7.0):
    """a shape in the base colour with the soft rim along its top"""
    c.drawPath(path, P(T['rim']))
    c.save(); c.clipPath(path, True); c.translate(dx, dy); c.drawPath(path, P(T['base'])); c.restore()


def draw(c, x, ground_y, s, t, look='day', lift=None, chew=1.0, haze=0.10, shadow=True):
    T = _tones(look, haze); pose = _pose(t, lift); lf = pose['lf']; br = pose['br']
    B = lambda pts: [body_pt(p, pose['back'], pose['dip']) for p in pts]
    BL = lambda leg: (B(leg[0]), B(leg[1]))
    c.save(); c.translate(x, ground_y); c.scale(s, s)
    if shadow:
        c.drawOval(skia.Rect(-70, -15, 340, 13), P((0, 20, 10) if look != 'dusk' else (2, 4, 16), 84, MaskFilter=blur(8)))
    # ---- far side: legs, ear, tail
    _leg(c, BL(FAR_HIND), T['shade']); _hoof(c, 'fh', T['hoof']); _leg(c, BL(FAR_FRONT), T['shade']); _hoof(c, 'ff', T['hoof'])
    # ---- near legs: their tops lie deep inside the barrel, which is drawn over them in the same colour (no seam)
    _leg(c, BL(NEAR_HIND), T['base']); _hoof(c, 'nh', T['hoof'])
    _leg(c, BL(NEAR_FRONT), T['base']); _hoof(c, 'nf', T['hoof'])
    # ---- neck: one tapered shape whose root lies inside the shoulder (the barrel covers it) and whose top lies inside the skull
    hx, hy = pose['hd']; S0 = pose['sh']; dx, dy = hx - S0[0], hy - S0[1]; d = math.hypot(dx, dy); ux, uy = dx / d, dy / d; nx, ny = -uy, ux     # n points up (she faces left)
    w0, w1 = NECK_W
    cxm, cym = (S0[0] + hx) / 2 - nx * 2 * pose['bow'], (S0[1] + hy) / 2 - ny * 2 * pose['bow']       # the control point of the neck's centre line (it sags toward the throat)

    def npt(u, v):                                            # u along the neck (0 shoulder .. 1 head), v across (+ up) in half widths
        w = w0 + (w1 - w0) * u
        uc = max(0.0, min(1.0, u))
        px_ = (1 - uc) ** 2 * S0[0] + 2 * uc * (1 - uc) * cxm + uc * uc * hx; py_ = (1 - uc) ** 2 * S0[1] + 2 * uc * (1 - uc) * cym + uc * uc * hy
        tx_ = 2 * (1 - uc) * (cxm - S0[0]) + 2 * uc * (hx - cxm); ty_ = 2 * (1 - uc) * (cym - S0[1]) + 2 * uc * (hy - cym)
        tl = math.hypot(tx_, ty_); tx_, ty_ = tx_ / tl, ty_ / tl
        px_ += tx_ * d * (u - uc); py_ += ty_ * d * (u - uc)       # past either end: straight on along the tangent (inside the shoulder, inside the skull)
        return (px_ - ty_ * w * v, py_ + tx_ * w * v)
    np_ = spline([npt(-0.25, 0.9), npt(0.0, 1.0), npt(0.25, 0.96), npt(0.5, 0.94), npt(0.75, 0.96), npt(1.0, 1.0), npt(1.25, 0.6), npt(1.25, -0.5), npt(1.0, -0.94), npt(0.75, -0.97), npt(0.5, -1.0), npt(0.25, -1.04), npt(0.0, -1.08), npt(-0.3, -0.8), npt(-0.45, 0.0)])
    c.drawPath(np_, P(T['rim']))
    c.save(); c.clipPath(np_, True)
    c.save(); c.translate(-nx * 7, -ny * 7); c.drawPath(np_, P(T['base'])); c.restore()   # the rim is what the shifted copy leaves along the crest
    us = (-0.5, 0.0, 0.25, 0.5, 0.75, 1.0, 1.3)
    c.drawPath(spline([npt(u, -0.36 - 0.1 * u) for u in us] + [npt(u, -1.4) for u in us[::-1]]), P(T['shade']))    # under the neck: the one shade band
    c.restore()
    # ---- the barrel: it breathes (the belly line moves, the back does not)
    c.save(); c.translate(0, R(0, 252)[1]); c.scale(1.0, 1 + 0.010 * br); c.translate(0, -R(0, 252)[1])
    tp = spline(B(TORSO))
    c.drawPath(tp, P(T['base']))
    c.save(); c.clipPath(tp, True); c.clipRect(skia.Rect(R(356, 0)[0], -600, 400, R(0, 330)[1]))   # the rim runs along the back only: the neck carries its own
    c.drawPath(tp, P(T['rim'])); c.translate(0, 7); c.drawPath(tp, P(T['base'])); c.restore()
    c.save(); c.clipPath(tp, True)
    c.drawPath(spline(B(SHADE_LOW)), P(T['shade'])); c.drawPath(spline(B(BELLY)), P(T['cream']))
    c.drawPath(spline(B(CREASE)), P(T['shade'])); c.drawPath(spline(B(HAUNCH)), P(T['shade']))
    c.restore(); c.restore()
    (tx, ty), lean, ln, hw = TAIL; tf = tail_flick(t); tx, ty = body_pt((tx, ty), pose['back'], pose['dip'])
    c.save(); c.translate(tx, ty); c.rotate(-lean + 16 * tf)
    tl = skia.Path(); tl.moveTo(-hw, 0); tl.cubicTo(-hw * 1.1, ln * 0.4, -hw * 0.5, ln * 0.85, 2, ln); tl.cubicTo(hw * 1.2, ln * 0.8, hw * 1.25, ln * 0.3, hw * 0.8, 0); tl.close()
    c.drawPath(tl, P(T['cream']))                                 # the white underside shows as a fringe at the back
    c.save(); c.translate(-6.5 + 3 * abs(tf), -7); c.drawPath(tl, P(T['base'])); c.restore()
    c.restore()
    nh_ = BL(NEAR_HIND); c.save(); c.clipPath(spline(nh_[0] + nh_[1][::-1]), True); c.drawPath(taper([(x + 4, y) for (x, y) in B(STRIPE)], 8, 3), P(T['cream'])); c.restore()               # the cream line from the flank down the front of the near thigh
    # ---- head
    c.save(); c.translate(hx, hy); c.rotate(pose['head_rot'])
    ef = ear_flick(t); ef2 = ear_flick(t, 6.9, 4.0); al = sm((lf - 0.5) / 0.4)
    up = -0.75 * pose['head_rot']                                 # the ears stay upright as the head levels, and turn forward when she listens
    _ear(c, EAR_FAR, -10 * ef2 - 6 * al + up, T, False, far=True)
    drop, slide = chew_phase(t, lf, _alert(t, lift)); drop *= chew; slide *= chew
    sk = spline(SKULL)
    # the lower jaw goes first: it drops and slides under the upper jaw, and the skull's own outline stays whole above it
    c.save(); c.translate(JAW_SLIDE * slide, JAW_DROP * drop); c.rotate(-JAW_DEG * drop, Hh(236, 446)[0], Hh(236, 446)[1])
    c.drawPath(spline([Hh(*p) for p in ((141, 495), (147, 505), (160, 506), (173, 500), (195, 482), (218, 463), (200, 466), (170, 480))]), P(T['cream'])); c.restore()
    _rimmed(c, sk, T, 1.5, 5.5)
    c.save(); c.clipPath(sk, True)
    c.drawPath(spline(CHEEK), P(T['shade'])); c.drawPath(spline(THROAT), P(T['cream']))
    c.drawPath(spline(MUZZLE), P(T['cream'])); c.drawPath(spline(JAW), P(T['cream']))
    c.restore()
    c.drawPath(spline(NOSEP), P(T['nose']))
    mp = skia.Path(); mp.moveTo(*Hh(140, 496)); mp.quadTo(*Hh(154, 497), *Hh(170, 488))          # the mouth line
    c.drawPath(mp, SP(T['deep'], 2.2 + 2.6 * drop))
    if lf < 0.3:                                              # round 3: the twig she is eating, held across the mouth; it dips with the chew
        tw = SP(mixc((112, 78, 52), T['shade'], 0.25), 4.0, 255); tw.setStrokeCap(skia.Paint.kRound_Cap)
        dj = 3.0 * drop
        p0, p1 = Hh(178, 486 + dj), Hh(104, 524 + 2 * dj); c.drawLine(*p0, *p1, tw)
        tw2 = SP(mixc((112, 78, 52), T['shade'], 0.25), 2.6, 255); tw2.setStrokeCap(skia.Paint.kRound_Cap)
        q = Hh(128, 512 + 1.6 * dj); c.drawLine(*q, *Hh(112, 500 + dj), tw2); c.drawLine(*Hh(116, 518 + 2 * dj), *Hh(100, 532 + 2 * dj), tw2)
        c.drawPath(mp, SP(T['deep'], 2.2 + 2.6 * drop))                                     # the lips close over it
    ex, ey = EYE_AT
    c.save(); c.translate(ex, ey); c.rotate(-34)
    c.drawOval(skia.Rect(-15, -11.5, 15, 11.5), P(T['cream']))
    bl = blink(t)
    c.drawOval(skia.Rect(-8.5, -7 * (1 - bl) - 0.4, 8.5, 7 * (1 - bl) + 0.4), P(T['eye']))
    if bl < 0.5: c.drawCircle(-2.4, -2.6, 2.0, P(T['cream'], 235))
    c.restore()
    _ear(c, EAR_NEAR, 20 * ef - 4 * al + up, T, True)
    c.restore()
    c.restore()
