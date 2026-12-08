"""Story beats of yt-apchem-02-sig-figs, first half: the hook and s1 (Nia in the school chemistry lab, late afternoon).
SCENES: hook, s1. Hard cuts between shots (the hook cuts in hard at t = 0); a slow continuous camera push in every shot; the
film finish (fin.finish) on every frame. Nia comes from cast.py through places.scene; NO insert shows a hand (X2: every
hand insert was replaced by a cut from Nia to the instrument with the action done, or with the chain coming into the close
view from above its top edge); every prop is glass.py's. Key light: the warm window on screen left, cool room
on the right, in every shot. The lift of the chain and any key press are never shown (cuts instead).

DIRECTOR'S SHOT LIST (time, size, angle, move, action, light)
hook  0.00  TIGHT MEDIUM, front, slow push: Nia holds the gold chain up in her right hand; it is still swinging from the
            lift (a damped pendulum, one swing a second); her eyes follow it, then drop to the bench where her phone lies
      2.45  INSERT from straight above, the phone on the bench (drawn at 2.3): opens on "Return by 11:59 PM" (a ring is drawn
            round it), then the camera travels up the page to PURE GOLD on "The seller swore" (underlined on "pure gold")
      7.83  CLOSE, front, slow push: her face, unsure; eyes down at the phone, then up to the chain beside the lens
      10.73 MEDIUM, front, slow push: the whole bench: balance, 100 mL cylinder; she holds the chain, looks to the balance,
            then to the cylinder, set, a small nod of the head
      14.50 INSERT side, the balance (no hand in frame): the chain already lies on the pan, the reading swings and settles
            on 25.12 g
      16.92 CLOSE, front: her eyes go from the balance (screen left) across to the cylinder (screen right)
      17.84 CLOSE VIEW of the tube (glass.closeup, full height): the chain comes down from above the top edge of the view
            (her hand is above the frame and is never drawn), goes into the water, she lets go, its top end falls through
            and sinks; the level climbs from 50.0 to 51.3 only as the chain goes under
      21.70 INSERT side, slow push: a gold bar and a small gold bead on the bench in the window light (glints pass over
            them); one bracket "same density" over both; "mass ÷ volume" under it; 29.7 the camera travels right to a grey
            bar of the same shape: "different density"
      33.17 INSERT side, the calculator on the bench: "25.12 ÷ 1.3" is on its top line, the answer comes up on "divides"
      35.87 FULL FRAME calculator display: the ten digits run in and fill it ("fills its whole screen"); as the number is
            read out an amber light walks over the digits; "g/mL" pill; 46.0 the card "pure gold 19.32 g/mL" comes in
            under it and the first four digits light as the match
      50.48 CLOSE, front, slow push: Nia looks into the lens ("would you keep the chain?"), a small hopeful smile on
            "perfect match", then the doubt comes (one brow up, mouth aside) on "but", eyes down to the calculator
      59.92 FULL FRAME calculator display again, slow push: a question mark is written over the digits, and the digits
            are underlined one by one on "how many of those digits"
s1    272.0 CLOSE, front: Nia thinking, eyes down on her notebook, a blink, her eyes come up
      275.2 INSERT side, the balance large, the chain on the pan, 25.12 g (last digit amber); chip "4 significant figures"
      281.6 INSERT from above: the chain in a loose pile on the bench, a ruler beside it (no neat shape to measure)
      285.5 INSERT side: the 100 mL cylinder of water, slow push toward the water line
      288.0 CLOSE VIEW of the tube, level 50.0: the eye and its sight line at the bottom of the meniscus; chip "50.0 mL"
      293.6 MEDIUM, front: Nia holds the chain (the cast's hold pose), her eyes go to the cylinder on the bench
      294.5 CLOSE VIEW: the chain comes down from above the top edge of the view, goes under, she lets go, the level climbs
            to 51.3; chip "51.3 mL"; on cue 4 an amber bracket from 50.0 to 51.3 ("pushed the water up by its own volume")
      305.5 INSERT from above: her notebook page, the three readings in her handwriting, the last digit of each in amber;
            the three last digits are circled one by one on "one estimated digit"
"""
import sys, math
sys.path[:0] = ['/home/claude/lv_c02', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import skia
import kit as K
from kit import C, P, SP, sm, W, H, text, blur, AMBER, CREAM, NAVY
from base import cue, cues, ww, ua, hw, fin
from fin import finish, camera, rr, poly, mixc, lgrad
import places as PL
import cast as CA
import glass as GL
import mk as MK

COBALT = (90, 130, 230)
SCREEN = skia.BlendMode.kScreen


def lerp(a, b, u): return a + (b - a) * u


def push(c, z, fx, fy):
    """a zoom of z about the frame point (fx, fy), which stays where it is"""
    camera(c, z, fx, fy, fx, fy)


def kf(t, keys):
    """a value that eases between keys [(time, value), ...]"""
    if t <= keys[0][0]: return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t < t1: return lerp(v0, v1, sm((t - t0) / (t1 - t0)))
    return keys[-1][1]


def bump(t, t0, up=0.3, hold=0.5, down=0.5):
    return sm((t - t0) / up) * (1 - sm((t - t0 - up - hold) / down))


def lin(t, a, b):
    return min(1.0, max(0.0, (t - a) / max(1e-6, b - a)))


def swing(t, t0, amp, f=1.0, tau=2.2):
    """a hanging chain still swinging from a move that ended at t0: a damped pendulum"""
    return amp * math.exp(-max(0.0, t - t0) / tau) * math.cos(2 * math.pi * f * (t - t0))


def chip(c, s, cx, cy, a=1.0, size=52, col=AMBER, kind='bold'):
    """a label in a story shot: an opaque dark pill no larger than its words, a thin rim in the accent colour"""
    if a <= 0.01: return
    w = K.width(s, size, kind) + size * 1.1; h = size * 1.7
    c.saveLayerAlpha(skia.Rect(cx - w / 2 - 30, cy - h / 2 - 30, cx + w / 2 + 30, cy + h / 2 + 40), int(255 * min(1, a)))
    CA.soft(c, skia.Path().addRRect(rr(cx - w / 2 + 4, cy - h / 2 + 8, cx + w / 2 + 4, cy + h / 2 + 8, h / 2)), (2, 4, 14), 150, 10)
    c.drawRRect(rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, h / 2), P((14, 18, 44)))
    c.drawRRect(rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, h / 2), SP(col, 4))
    text(c, s, cx, cy + size * 0.35, size, CREAM, 1.0, kind, 'center')
    c.restore()


def chip_in(c, s, cx, cy, t, t0, **kw):
    u = ua(t, t0, 0.35)
    chip(c, s, cx, cy + 12 * (1 - u), a=u, **kw)


# ====================================================================================================== Nia
def nia_e(t, base, seed=0.0, **kw):
    e = CA.expr(base) if isinstance(base, str) else base
    e.__dict__.update(kw)
    e.lid = e.lid * CA.blink(t, seed)
    return e


def set_sway_v(t, ps, seed):
    """the held chain's swing speed, worked out from the pose's own sway function (ps.swayf) plus idle()'s breath sway, so the
    chain's lag is right on every frame (single stills and render chunk starts too), not only when frames are drawn in order"""
    f = getattr(ps, 'swayf', None)
    if f is None or getattr(ps, 'hold', 0) <= 0: return
    h = 1.0 / 120.0
    ps.sway_v = (f(t + h) - f(t - h)) / (2 * h) + 0.15 * math.cos(t * 1.5 + seed) + 0.115 * math.cos(t * 2.3 + 0.4)


def nia_shot(c, t, e, ps, shot, ta, tb, p0=0.0, p1=1.0, mid=None, seed=0.0):
    """Nia in the lab with her idle life and a slow continuous push from p0 to p1 over the shot"""
    set_sway_v(t, ps, seed)
    CA.idle(t, ps, seed)
    PL.scene(c, t, e, ps, shot=shot, push=lerp(p0, p1, lin(t, ta, tb)), mid=mid)


def bench_props(c):
    """what stands on the bench in the medium shot (medium frame px): the balance on the window side, the 100 mL cylinder"""
    GL.balance(c, 330, 905, 0.95, '0.00')
    GL.cylinder(c, 1500, 950, 0.62, '100', 50.0)


# ====================================================================================================== small things drawn here
GOLD, GOLD_DK, GOLD_LT = GL.GOLD, GL.GOLD_DK, GL.GOLD_LT
STEEL, STEEL_DK, STEEL_LT = (150, 158, 176), (98, 106, 128), (206, 212, 226)


def ingot(c, x, base_y, s, cols, glint=0.0):
    """a cast bar seen a little from above: a sloped front face, the top face, one end; two tones and a light edge"""
    col, dk, lt = cols
    c.save(); c.translate(x, base_y); c.scale(s, s)
    GL._shadow(c, 10, -2, 190, 20, 0.6)
    c.drawPath(poly([(-170, 0), (150, 0), (128, -84), (-148, -84)]), P(col))                 # front face
    c.drawPath(poly([(150, 0), (196, -26), (170, -102), (128, -84)]), P(dk))                 # the end, in the shade
    c.drawPath(poly([(-148, -84), (128, -84), (170, -102), (-110, -102)]), P(lt))            # top face in the window light
    c.drawPath(poly([(-170, 0), (150, 0), (146, -16), (-166, -16)]), P(dk, 120))             # the lower lip of the front
    if glint > 0.01:                                                                         # the light sliding along the front face
        c.save(); c.clipPath(poly([(-170, 0), (150, 0), (128, -84), (-148, -84)]), True)
        gx = lerp(-220, 220, glint)
        c.drawPath(poly([(gx - 26, 0), (gx + 22, 0), (gx + 56, -84), (gx + 8, -84)]), P((255, 255, 255), 120 * math.sin(math.pi * glint)))
        c.restore()
    c.restore()


def bead(c, x, base_y, s, glint=0.0):
    """a small gold bead: a ball with a shaded underside, a rim of light on the window side and a drilled hole"""
    r = 30 * s
    GL._shadow(c, x + 4 * s, base_y - 2, r * 1.25, r * 0.3, 0.6)
    cy = base_y - r
    c.drawCircle(x, cy, r, P(GOLD))
    c.save(); c.clipPath(skia.Path().addCircle(x, cy, r), True)
    c.drawCircle(x + r * 0.34, cy + r * 0.42, r * 1.02, P(GOLD_DK, 150))
    c.drawCircle(x - r * 0.16, cy - r * 0.2, r * 0.86, P(GOLD))
    c.restore()
    c.drawOval(skia.Rect(x - r * 0.62, cy - r * 0.7, x - r * 0.1, cy - r * 0.3), P(GOLD_LT, 220 + 35 * glint))
    c.drawOval(skia.Rect(x + r * 0.36, cy - r * 0.2, x + r * 0.72, cy + r * 0.16), P((92, 58, 14)))      # the hole
    if glint > 0.01: c.drawCircle(x - r * 0.36, cy - r * 0.5, r * 0.5 * glint, P((255, 255, 255), 150 * glint, MaskFilter=blur(4)))


def ruler(c, x0, y, length, s=1.0, glint=0.0):
    """a clear plastic ruler lying on the bench, seen from above: a mark every millimetre, longer every 5, a number every
    centimetre; a bevelled measuring edge on top; glint 0..1 slides a band of window light along it"""
    h = 150 * s; mm = 16.5 * s
    GL._shadow(c, x0 + length / 2, y + h + 8, length * 0.52, 20, 0.5)
    body = rr(x0, y, x0 + length, y + h, 10 * s)
    c.drawRRect(body, P((176, 208, 224), 150))
    c.save(); c.clipRRect(body, doAntiAlias=True)
    c.drawRect(skia.Rect(x0, y, x0 + length, y + 58 * s), P((214, 234, 244), 120))            # the bevel the marks are printed on
    c.drawRect(skia.Rect(x0, y, x0 + length, y + 7 * s), P((244, 250, 252), 210))             # its lit edge
    c.drawRect(skia.Rect(x0, y + h - 10 * s, x0 + length, y + h), P((96, 138, 162), 150))     # the far edge in shade
    n = int((length - 46 * s) / mm)
    for i in range(n + 1):
        xx = x0 + 30 * s + i * mm
        ln = 50 * s if i % 10 == 0 else (36 * s if i % 5 == 0 else 22 * s)
        c.drawRect(skia.Rect(xx - 1.5 * s, y + 3, xx + 1.5 * s, y + ln), P((24, 36, 62), 235))
        if i % 10 == 0 and xx + 20 * s < x0 + length:
            text(c, str(i // 10), xx, y + 106 * s, 44 * s, (24, 36, 62), 0.92, 'semi', 'center')
    if glint > 0.01:
        gx = x0 + length * lerp(-0.1, 1.1, glint)
        c.drawPath(poly([(gx - 60, y), (gx + 30, y), (gx - 30, y + h), (gx - 120, y + h)]), P((255, 255, 255), 90 * math.sin(math.pi * glint), MaskFilter=blur(10)))
    c.restore()


# ====================================================================================================== the instrument shots
def phone_shot(c, t, ta, tb, k):
    """the phone lying on the bench, from straight above, drawn at 2.3: first the return line, then up to PURE GOLD"""
    S = 2.3; px, py = 960.0, 540.0
    tr = ww(k, 'The') - 0.35
    yy = kf(t, [(ta, 0.0), (tr, 0.06), (tr + 1.3, 1.0), (tb, 1.08)])                          # 0 = the lower part of the page, 1 = the upper part
    cy = lerp(540 - 250 * S * 0.72, 540 + 110 * S, yy)                                        # where the phone's centre lands in the frame
    z = lerp(1.0, 1.05, lin(t, ta, tb))
    c.save(); push(c, z, 960, 540)
    PL.bench_top(c, t)
    c.save(); c.translate(0, cy - py)
    GL.phone(c, px, py, S, 'order', rot=-3.0)
    # the two things the voice points at (phone units: the return pill at about y + 215, PURE GOLD at about y + 27)
    c.translate(px, py); c.rotate(-3.0); c.scale(S, S)
    u = ua(t, ta + 0.35, 0.55)
    if u > 0.01:
        pa = SP((226, 120, 20), 3.0, 255 * (1 - ua(t, tr + 0.4, 0.5))); 
        if u < 0.995: pa.setPathEffect(skia.TrimPathEffect.Make(0.0, max(0.01, u)))
        c.drawPath(skia.Path().addRRect(rr(-124, 119, 124, 187, 20)), pa)
    tu = ww(k, 'pure') - 0.05; u = ua(t, tu, 0.5)
    if u > 0.01: c.drawRRect(rr(-116, 43, -116 + 232 * u, 48, 2.5), P((226, 150, 30)))
    c.restore()
    c.restore()
    finish(c, t)


def balance_settle(c, t, ta, tb):
    """INSERT, no hand in frame: the chain already lies on the pan (the same pile as in s1) and the reading, still swinging
    from the weight that was just put on it, settles on 25.12 g. The display refreshes about seven times a second."""
    S = 2.6; bx, by = 960.0, 1012.0
    c.save(); push(c, lerp(1.0, 1.07, lin(t, ta, tb)), 960, 660)
    PL.bench_close(c, t, back=585.0)
    tau = int((t - ta + 0.2) / 0.14) * 0.14                     # the time of the last refresh
    rd = 25.12                                                  # the reading is already settled when we cut to it (a result shot)
    GL.balance(c, bx, by, S, '%.2f' % rd, lit_last=False, pan_obj='chain')
    c.restore()
    finish(c, t)


TUBE = (620, 70, 1300, 1010)


def sunk_shot(c, t, ta, tb, kind='100', level=51.3, s=1.6, base=1050, back=650.0, eve=0.0):
    """RESULT shot (no hand, no self moving chain): the whole cylinder on the bench with the chain already lying coiled on its
    bottom under the water, the level up at its new reading. Small bubbles of air that were caught in the links rise and
    burst for the first moments (the chain has just gone in), then the water is still."""
    c.save(); push(c, lerp(1.0, 1.08, lin(t, ta, tb)), 960, 900)
    PL.bench_close(c, t, eve=eve, back=back)
    G = GL.cylinder(c, 960, base, s, kind, level, obj='chain', u=1.0)
    wi = G.xr - G.xl; ytop = G(level) + 6; ybot = G.bottom - wi * 0.25
    for i in range(9):                                          # bubbles: each leaves the chain at its own moment and rises
        t0_ = ta + 0.12 * i + 0.07 * ((i * 7) % 3); u = (t - t0_) / 0.9
        if 0 < u < 1:
            x = G.xl + wi * (0.25 + 0.5 * (((i * 37) % 11) / 10.0)) + 3 * math.sin(u * 9 + i)
            y = lerp(ybot, ytop, u ** 1.3); r = (2.5 + (i % 3)) * s
            c.drawCircle(x, y, r, SP((225, 240, 255), 1.6 * s, 200 * (1 - u ** 4)))
            c.drawCircle(x - r * 0.35, y - r * 0.35, r * 0.3, P((255, 255, 255), 170 * (1 - u ** 4)))
    c.restore()
    finish(c, t)
    return G


def tube_close(c, t, ta, tb, level=50.0, chain=None, eye_t=None, bracket_t=None, lo=49.2, hi=52.4):
    """the close view of the 100 mL tube, full height. chain = (t_in, t_release): at t_in the chain's tip comes into the view
    from above its top edge (her hand is above the frame and is never drawn) and travels down at a steady speed into the
    water; at t_release she lets go: its top end falls through the view and sinks. The level climbs to 51.3 only as more of
    the chain goes under. Returns G (frame px, before the push)."""
    z = lerp(1.0, 1.045, lin(t, ta, tb))
    c.save(); push(c, z, 960, 540)
    PL.bench_close(c, t, back=1200.0)
    c.drawRect(skia.Rect(0, 0, W, H), P((10, 16, 34), 120))
    kw = {}; fall = None
    if chain is not None:
        tc, tr = chain; UE = 0.8                                  # how far it has been fed in when she lets go (glass.closeup's chain_u)
        Hd = TUBE[3] - TUBE[1]; pad = Hd * 0.085
        ys = TUBE[3] - pad - (50.0 - lo) / (hi - lo) * (Hd - 2 * pad); ya, yb = TUBE[1] - 30, TUBE[3] + Hd * 0.9
        ut = (ys - ya) / (yb - ya)                                # chain_u at which the tip touches the water
        cu = UE * lin(t, tc, tr)
        held = 0.42 * min(1.0, max(0.0, (cu - ut) / (UE - ut)))   # the part of its volume that is under water while she holds it
        sunk = sm(lin(t, tr + 0.1, tr + 0.75))                    # let go: the rest follows it down
        level = 50.0 + 1.3 * (held + (1 - held) * sunk)
        if t < tr:
            if t > tc: kw.update(chain_u=cu, sway=swing(t, tc - 0.6, 7.0, 1.1, 1.3) * (1 - cu / UE))
        else: fall = t - tr
    if eye_t is not None: kw.update(eye='left', eye_u=lin(t, eye_t, eye_t + 1.1))
    if bracket_t is not None and t > bracket_t: kw.update(bracket=(50.0, 51.3), bracket_u=lin(t, bracket_t, bracket_t + 0.8))
    g = GL.closeup(c, TUBE, '100', lo, hi, level, small_numbers=True, **kw)
    if fall is not None and fall < 0.85:                          # the free top end of the chain falls through the view
        wi = g.xr - g.xl; Lk = wi * 0.085; xc = g.xl + wi * 0.895; ks = Lk / 13.0
        ly = g(level)
        top = TUBE[1] - 70 + (2600.0 * fall * fall if fall < 0.3 else 234.0 + 1250.0 * (fall - 0.3))      # it falls through the air, then sinks at a steady speed
        c.save(); c.clipRect(skia.Rect(g.xl, TUBE[1] + 2, g.xr, TUBE[3] - 2), doAntiAlias=True)
        GL.chain(c, hang=(xc, top), length=2200.0 / ks, s=ks)
        c.drawRect(skia.Rect(xc - Lk * 1.3, max(ly, top - Lk), xc + Lk * 1.3, TUBE[3]), P(GL.WATER, 92))
        if top < ly: c.drawOval(skia.Rect(xc - Lk * 1.25, ly - Lk * 0.5, xc + Lk * 1.25, ly + Lk * 0.2), P(GL.WATER_LT, 215))
        c.restore()
    c.restore()
    return g


def calc_display(c, t, ta, tb, n=None, lit=None, z0=1.0, z1=1.04):
    """the calculator's display, full frame, on the dark of its own case"""
    c.save(); push(c, lerp(z0, z1, lin(t, ta, tb)), 960, 420)
    lgrad(c, (-100, -100, W + 100, H + 100), (44, 50, 72), (26, 30, 48))
    c.drawRRect(rr(60, 70, 1860, 700, 46), P((58, 66, 92)))
    c.drawRRect(rr(60, 70, 1860, 96, 20), P((84, 94, 124)))
    for j in range(2):                                         # the calculator's two rows of small keys under the display, out of focus
        for i in range(6):                                     # (glass.calculator: the first key amber, the others slate blue)
            x = 96 + i * 294; y = 800 + j * 222
            c.drawRRect(rr(x + 4, y + 12, x + 232, y + 138, 63), P((22, 26, 44), 200, MaskFilter=blur(8)))
            c.drawRRect(rr(x, y, x + 228, y + 126, 63), P((190, 146, 76) if i + j == 0 else (78, 86, 134), 255, MaskFilter=blur(4)))
    r = GL.calculator(c, rect=(150, 140, 1770, 630), top_line='25.12 ÷ 1.3', big_line='19.32307692', n=n, lit=lit)
    c.restore()
    return r


# ====================================================================================================== hook
def hook(c, t):
    k = 'hook'; t0, c1, c2, c3, c4 = cues(k, 4)
    tPh = ww(k, 'sends') - 0.07; tFace = ww(k, 'and') - 0.1; tBal = ww(k, 'She', 0, after=c2 + 3.0) - 0.45
    tCyl = ww(k, 'balance') + 0.55; tTube = ww(k, 'lowers') - 0.1          # balance 2.1 s (it settles 1.45 s in), her glance 1.2 s
    tCalc = ww(k, 'So', 0, after=c3) - 0.1; tFill = ww(k, 'fills') - 0.05; tQ = ww(k, 'How') - 0.15
    if t < tPh:                                                # TIGHT MEDIUM: the chain swinging from her hand
        sw = swing(t, -0.3, 3.4, 0.95, 1.7)
        lookx = -0.08 + 0.05 * sw                               # her eyes follow the chain (it hangs just below her chin, a little to screen right)
        e = nia_e(t, 'unsure', 2.2, look=(kf(t, [(0, lookx), (1.75, lookx), (2.1, -0.2)]), kf(t, [(0, 0.62), (1.75, 0.62), (2.1, 0.75)])))
        ps = CA.Pose(hold=1, sway=sw, lift=0.55); ps.swayf = lambda u: swing(u, -0.3, 3.4, 0.95, 1.7)
        c.save(); camera(c, lerp(1.19, 1.24, t / tPh), 915, 484)             # framed so her resting left hand is whole, on the bench
        nia_shot(c, t, e, ps, 'medium', 0, tPh, 0, 0, seed=0.3)
        c.restore(); finish(c, t)
    elif t < tFace:
        phone_shot(c, t, tPh, tFace, k)
    elif t < c2:                                               # CLOSE: unsure
        look = (kf(t, [(tFace, 0.1), (tFace + 1.3, 0.1), (tFace + 1.75, -0.5)]), kf(t, [(tFace, 0.8), (tFace + 1.3, 0.8), (tFace + 1.75, 0.25)]))
        e = nia_e(t, 'unsure', 1.0, look=look, worry=kf(t, [(tFace, 0.55), (tFace + 2.0, 0.85)]))
        nia_shot(c, t, e, CA.Pose(hold=0), 'close', tFace, c2, 0.0, 1.0, seed=1.1)
        finish(c, t)
    elif t < tBal:                                             # MEDIUM: the bench, the balance, the cylinder
        tl = ww(k, 'tests')
        # her eyes: the chain, across to the cylinder, then to the balance (where the next shot is)
        look = (kf(t, [(c2, -0.08), (tl - 0.3, -0.08), (tl, 0.85), (tl + 0.75, 0.85), (tl + 1.1, -0.9)]), kf(t, [(c2, 0.62), (tl - 0.3, 0.62), (tl, 0.7)]))
        e = nia_e(t, CA.mixe(CA.expr('unsure'), CA.expr('sure'), kf(t, [(c2, 0.2), (tl + 0.4, 0.9)])), 0.4, look=look)
        ps = CA.Pose(hold=1, sway=swing(t, c2 - 1.0, 0.3, 1.0, 2.5), lift=0.2, tilt=kf(t, [(tl - 0.3, 0.0), (tl + 0.1, 1.5), (tl + 0.75, 1.5), (tl + 1.2, -2.0)])); ps.swayf = lambda u: swing(u, c2 - 1.0, 0.3, 1.0, 2.5)
        nia_shot(c, t, e, ps, 'medium', c2, tBal, 0.0, 1.0, mid=bench_props, seed=2.0)
        finish(c, t)
    elif t < tCyl:                                             # the chain lies on the pan, the reading settles
        balance_settle(c, t, tBal, tCyl)
    elif t < tTube:                                            # CLOSE: her eyes go from the balance to the cylinder
        look = (kf(t, [(tCyl, -0.7), (tCyl + 0.45, -0.7), (tCyl + 0.8, 0.75)]), kf(t, [(tCyl, 0.75), (tCyl + 0.45, 0.75), (tCyl + 0.8, 0.55)]))
        e = nia_e(t, 'sure', 9.0, look=look, smile=0.25)
        ps = CA.Pose(hold=0, tilt=kf(t, [(tCyl + 0.4, -1.5), (tCyl + 0.85, 1.5)]))
        nia_shot(c, t, e, ps, 'close', tCyl, tTube, 0.3, 1.0, seed=2.6)
        finish(c, t)
    elif t < c3:                                               # the chain comes down into the water from above the view
        sunk_shot(c, t, tTube, c3)                             # the result: the chain lies coiled at the bottom, the level is up (no hand)
    elif t < tCalc:
        metals(c, t, c3, tCalc, k)
    elif t < tFill:                                            # the calculator on the bench
        c.save(); push(c, lerp(1.0, 1.06, lin(t, tCalc, tFill)), 960, 540)      # from above: the calculator lies flat on the bench, the answer already on it
        PL.bench_top(c, t)
        c.save(); c.translate(960, 560); c.rotate(-6.0)
        GL.calculator(c, 0, 470, 1.95, '25.12 ÷ 1.3', '19.32307692')
        c.restore()
        c.restore(); finish(c, t)
    elif t < c4:
        calc_read(c, t, tFill, c4, k)
    elif t < tQ:                                               # CLOSE: would you keep it?
        tm = ww(k, 'perfect'); tb = ww(k, 'but')
        hope = bump(t, tm - 0.5, 0.5, 0.9, 0.6); db = sm((t - tb + 0.2) / 0.7)
        look = (kf(t, [(c4, -0.35), (c4 + 0.6, -0.35), (c4 + 0.95, 0.0), (tb + 1.6, 0.0), (tb + 2.1, 0.3)]), kf(t, [(c4, 0.6), (c4 + 0.6, 0.6), (c4 + 0.95, 0.0), (tb + 1.6, 0.0), (tb + 2.1, 0.8)]))
        e = CA.mixe(CA.expr('neutral', smile=0.1 + 0.45 * hope, brow=0.25 * hope), CA.expr('doubt'), db)
        e = nia_e(t, e, 3.1, look=look)
        ps = CA.Pose(hold=0, tilt=2.5 * db)
        nia_shot(c, t, e, ps, 'close', c4, tQ, 0.0, 1.0, seed=4.0)
        finish(c, t)
    else:
        calc_question(c, t, tQ, fin(k) + 1.5, k)


def metals(c, t, ta, tb, k):
    """a gold bar and a small gold bead: the same density; then a grey bar of the same shape: a different density"""
    tsame = ww(k, 'same') - 0.1; tmass = ww(k, 'mass') - 0.1; toth = ww(k, 'other') - 0.35; tdiff = ww(k, 'different') - 0.1
    pan = 0.0 if t < toth else 1150.0                          # a hard cut to the grey bar (nothing slides by itself)
    z = lerp(1.0, 1.05, lin(t, ta, tb))
    c.save(); push(c, z, 960, 560)
    PL.bench_close(c, t, back=600.0)
    c.save(); c.translate(-pan, 0)
    by = 900.0
    ingot(c, 650, by, 2.1, (GOLD, GOLD_DK, GOLD_LT), glint=lin(t, ta + 0.5, ta + 1.5))
    bead(c, 1370, by + 6, 1.5, glint=bump(t, ww(k, 'small') - 0.25, 0.3, 0.3, 0.5))
    ingot(c, 2380, by, 2.1, (STEEL, STEEL_DK, STEEL_LT), glint=lin(t, tdiff - 0.4, tdiff + 0.6))
    go = 1.0 if t < toth else 0.0                              # the gold's labels belong to the first shot
    u = ua(t, tsame - 0.25, 0.6)
    if u > 0.01 and go > 0.01:                                 # one bracket over the bar and the bead
        x0, x1, yb = 300.0, 1440.0, 560.0
        p = skia.Path(); p.moveTo(x0, yb + 34); p.lineTo(x0, yb); p.lineTo(lerp(x0, x1, u), yb)
        if u > 0.98: p.lineTo(x1, yb + 34)
        c.drawPath(p, SP(AMBER, 7, 255 * go))
    if go > 0.01:
        chip(c, 'same density', 870, 470 + 12 * (1 - ua(t, tsame, 0.35)), a=ua(t, tsame, 0.35) * go, size=64)
        chip(c, 'mass ÷ volume', 870, 330 + 12 * (1 - ua(t, tmass, 0.35)), a=ua(t, tmass, 0.35) * go, size=56, col=COBALT)
    chip_in(c, 'different density', 2380, 470, t, tdiff, size=64, col=(170, 180, 204))
    c.restore(); c.restore()
    finish(c, t)


DIG = ['nineteen', 'point', 'three', 'two', 'three', 'zero', 'seven', 'six', 'nine', 'two']


def read_times(k, after):
    """when each character of 19.32307692 is spoken: '19' on nineteen, then one word a character"""
    ts = []; a = after
    for w in DIG:
        a = ww(k, w, 0, after=a); ts.append(a); a += 0.05
    return [ts[0], ts[0] + 0.18] + ts[1:]                       # 11 characters: 1 9 . 3 2 3 0 7 6 9 2


def calc_read(c, t, ta, tb, k):
    """the full frame display: the digits run in, are read out under a walking light, then matched against pure gold"""
    n = None                                                   # the answer is already on the display when we cut to it (nothing types itself)
    rt = read_times(k, ww(k, 'says'))
    tg = ww(k, 'The', 0, after=rt[-1]) - 0.2                      # "The density of pure gold is"
    tmatch = ww(k, 'nineteen', 0, after=tg)
    lit = None
    if t >= rt[0] - 0.05 and t < tg - 0.6:
        i = sum(1 for x in rt if t >= x - 0.05); lit = (max(0, i - 1), i)
    if t >= tmatch - 0.05:
        j = 2 + sum(1 for w in ('point', 'three', 'two') if t >= ww(k, w, 0, after=tmatch) - 0.05); lit = (0, min(5, j))
    r = calc_display(c, t, ta, tb, n=n, lit=lit)
    chip_in(c, 'g/mL', 1610, 706, t, ww(k, 'grams') - 0.1, size=64, col=COBALT)
    # the card: pure gold 19.32 g/mL
    u = ua(t, tg, 0.45)
    if u > 0.01:
        c.saveLayerAlpha(None, int(255 * u))
        x0, y0, x1, y1 = 250, 790 + 14 * (1 - u), 1670, 990 + 14 * (1 - u)
        CA.soft(c, skia.Path().addRRect(rr(x0 + 5, y0 + 10, x1 + 5, y1 + 10, 36)), (2, 4, 14), 150, 12)
        c.drawRRect(rr(x0, y0, x1, y1, 36), P((14, 18, 44))); c.drawRRect(rr(x0, y0, x1, y1, 36), SP(AMBER, 5))
        ingot(c, x0 + 170, y1 - 54, 0.62, (GOLD, GOLD_DK, GOLD_LT))
        text(c, 'pure gold', x0 + 330, y1 - 66, 84, CREAM, 1.0, 'semi')
        um = ua(t, tmatch, 0.4); xn = x0 + 800
        text(c, '19.32', xn, y1 - 60, 112, CREAM, um, 'xb')
        text(c, 'g/mL', xn + K.width('19.32', 112, 'xb') + 28, y1 - 60, 72, (150, 180, 250), um, 'semi')
        c.restore()
    finish(c, t)


def calc_question(c, t, ta, tb, k):
    r = calc_display(c, t, ta, tb, z0=1.04, z1=1.09)
    td = ww(k, 'those') - 0.1
    z = lerp(1.04, 1.09, lin(t, ta, tb))
    c.save(); push(c, z, 960, 420)
    ch = r['chars']; y = r['y']
    for i, (x0, x1) in enumerate(ch):                          # the digits are underlined one by one
        if i == 2: continue
        u = ua(t, td + 0.07 * i, 0.25)
        if u > 0.01: c.drawRRect(rr(x0 + 6, y + 24, lerp(x0 + 6, x1 - 6, u), y + 40, 8), P((196, 104, 8)))
    c.restore()
    tq = ww(k, 'many') - 0.1
    u = ua(t, tq, 0.4)
    if u > 0.01:
        cx, cy = 960.0, 860.0 + 14 * (1 - u)
        c.saveLayerAlpha(None, int(255 * u))
        CA.soft(c, skia.Path().addCircle(cx + 4, cy + 8, 124), (2, 4, 14), 150, 12)
        c.drawCircle(cx, cy, 124, P((14, 18, 44))); c.drawCircle(cx, cy, 124, SP(AMBER, 6))
        c.restore()
        hw(c, '?', cx, cy + 70, 200, AMBER, t, tq + 0.1, 0.5, 'center')
    finish(c, t)


# ====================================================================================================== s1
def s1(c, t):
    k = 's1'; t0, c1, c2, c3, c4 = cues(k, 4)
    tBal = ww(k, 'The') - 0.1; tW = ww(k, 'so', 0, after=c2 + 2) - 0.1; t50 = ww(k, 'Before') - 0.1
    tTube = ww(k, 'in', 0, after=c3) - 0.12; tNote = ww(k, 'So', 0, after=c4 + 1) - 0.1; tend = fin(k) + 1.5
    tRose = ww(k, 'rose', 0, after=c3) - 0.3                    # cut to the new level on "rose"
    tMed = c3 - 0.65                                           # the medium shot starts in the pause after "milliliters" (so it lasts about 1.5 s)
    if t < tBal:                                               # CLOSE: thinking, eyes on her notebook
        look = (kf(t, [(t0, -0.55), (t0 + 1.5, -0.55), (t0 + 1.95, 0.12)]), kf(t, [(t0, -0.5), (t0 + 1.5, -0.5), (t0 + 1.95, 0.8)]))
        e = nia_e(t, 'think', 0.7, look=look, lid=kf(t, [(t0 + 1.5, 0.92), (t0 + 1.95, 0.6)]))
        nia_shot(c, t, e, CA.Pose(hold=0, tilt=-1.5), 'close', t0, tBal, 0.0, 1.0, seed=5.0)
        finish(c, t)
    elif t < c2:                                               # the balance, large
        c.save(); push(c, lerp(1.0, 1.07, lin(t, tBal, c2)), 960, 640)
        PL.bench_close(c, t, back=520.0)
        GL.balance(c, 960, 1000, 3.0, '25.12', lit_last=True, pan_obj='chain')
        c.restore()
        chip_in(c, '4 significant figures', 1380, 250, t, ww(k, 'four') - 0.1, size=56)
        finish(c, t)
    elif t < tW:                                               # the chain and a ruler, from above
        c.save(); push(c, lerp(1.0, 1.07, lin(t, c2, tW)), 900, 560)
        PL.bench_top(c, t)
        GL.chain_pile(c, 930, 500, 5.6, length=560, seed=3)
        c.save(); c.translate(960, 700); c.rotate(-4.0)
        ruler(c, -830, 0, 1660, 1.0, glint=lin(t, ww(k, 'ruler') - 0.2, ww(k, 'ruler') + 0.9))
        c.restore()
        c.restore(); finish(c, t)
    elif t < t50:                                              # the cylinder of water
        c.save(); push(c, lerp(1.0, 1.12, lin(t, tW, t50)), 960, 560)
        PL.bench_close(c, t, back=650.0)
        GL.cylinder(c, 960, 990, 1.18, '100', 50.0)
        c.restore(); finish(c, t)
    elif t < tTube:                                            # close view: 50.0 (the medium shot of her holding the chain was cut: it repeated the hook)
        g = tube_close(c, t, t50, tTube, level=50.0, eye_t=ww(k, 'water', 0, after=t50) - 0.5)
        chip_in(c, '50.0 mL', 1570, g(50.0) - 6, t, ww(k, 'fifty') - 0.05, size=64)
        finish(c, t)
    elif t < tRose:                                            # the result: the chain lies coiled on the bottom, under water
        sunk_shot(c, t, tTube, tRose)
    elif t < tNote:                                            # close view: the level climbs to 51.3
        g = tube_close(c, t, tRose, tNote, level=51.3, bracket_t=ww(k, 'pushed') - 0.1)     # close view: the new level, 51.3
        chip_in(c, '51.3 mL', 1590, g(51.3) - 6, t, ww(k, 'fifty', 0, after=c3) - 0.05, size=64)
        finish(c, t)
    else:
        notebook(c, t, tNote, tend, k)


def notebook(c, t, ta, tb, k):
    """her notebook page from above: the three readings, the last digit of each in amber, circled on 'one estimated digit'"""
    c.save(); push(c, lerp(1.0, 1.05, lin(t, ta, tb)), 960, 540)
    PL.bench_top(c, t)
    c.save(); c.translate(960, 540); c.rotate(-2.0); c.translate(-960, -540)
    nb = GL.notebook(c, (300, 110, 1640, 1010), pitch=190)
    rows = [('25.1', '2', ' g'), ('50.', '0', ' mL'), ('51.', '3', ' mL')]
    te = ww(k, 'one', 0, after=ta) - 0.1
    sz = 150
    for i, (a, b, u_) in enumerate(rows):
        y = nb['lines'][i + 1] - 14; x = nb['x'] + 330
        K.hand(c, a, x, y, sz, GL.INK); wa = K.width(a, sz, 'hand')
        K.hand(c, b, x + wa, y, sz, GL.INK_AMBER); wb = K.width(b, sz, 'hand')
        K.hand(c, u_, x + wa + wb, y, sz * 0.8, GL.INK)
        MK.circle_mark(c, x + wa + wb / 2, y - sz * 0.33, wb * 0.78, sz * 0.5, ua(t, te + 0.34 * i, 0.4), col=(214, 120, 6))
    c.restore(); c.restore()
    finish(c, t)


SCENES = {'hook': hook, 's1': s1}
