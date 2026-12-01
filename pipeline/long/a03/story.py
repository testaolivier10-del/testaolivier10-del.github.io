"""Story beats of yt-ap-03-body-planes: Leo's emergency bay (always from straight above his bed) and Dana's dark reading
room (her close face from the front; her hands only in two inserts from straight above). SCENES: hook, s1, s2, s3, end.
Hard cuts between shots; a slow continuous camera push on every people shot; the film finish on every frame. The full frame
scan pictures come from scan.py. (The medium shot of Dana with her arms on the desk was removed after the review.)

DIRECTOR'S SHOT LIST (beat: time, shot)
hook  0.0   LEO from above, head to hands, slow push: his eyes are already going to the door, somebody passes it (the warm
            light dips), his fingers shift; a small night card (the car against the tree) while the crash is told
      8.9   LEO close from above: tight worried face; the wince on "hurts" (11.5 to 13.2); eyes to the door on "sit up"
      16.7  DANA close (a little right of centre, her monitor's dark edge in the near corner), eyes travelling down and up
      21.7  scan.monitor_axial: the slices scroll
      29.3  LEO close, eyes back to the camera; chip "let him get up?"
      32.2  DANA tight close, serious: a small turn of the head left, right and back on "won't"
      35.5  LEO from above, still flat; his eyes go to the door when the narration says "sits up"
      42.3  DANA close on the left; on "ONE direction" scan.mini_stack (slice cards, one arrow through them), "one direction"
s1    181.5 scan.monitor_axial with "CT = computed tomography" | 188.6 scan.scanner | 203.5 scan.stack (all lit at cue 4)
s2    482.3 INSERT from above: her right hand on the mouse, the index finger rolling the wheel
      485.5 scan.monitor_axial | 491.7 scan.belt opens on "vertebra" (the column of bones)
      493.9 DANA close, reading down the slices | 497.4 scan.monitor_axial
      502.8 DANA close, concerned, thinking of the crash | 506.6 scan.belt | 521.8 scan.slabs
s3    693.3 INSERT from above: one click of the left mouse button | 697.2 scan.reformat
      704.9 scan.monitor_sagittal, the line shows on "there it is" and is ringed on "thin dark line"
      714.4 DANA close: her eyes widen, then a blink, a breath, she leans in, her lips close
      717.7 scan.crossing 'along' | 724.3 scan.crossing 'across'
end   837.6 INSERT from above: her left index finger lands on the speaker key, the key goes down and lights
      839.5 DANA close, speaking | 841.0 LEO from above, still flat; the team's shadows come in from the door and stop
      847.0 LEO from above in daylight, a relieved tired smile | 853.0 scan.two_views
      857.6 a calm dark frame, everything in the TOP THIRD: "the direction of the cut"; 861.2 "levlprep.com" is written under
            it (there at 862.0) | 867.9 the first line leaves; a torso with its inner spaces glowing, "next: body cavities"
"""
import sys, math
sys.path[:0] = ['/home/claude/lv', '/home/claude/short', '/home/claude/short/kit', '/home/claude/guy']
import skia
import kit as K
from kit import C, P, SP, sm, W, H, text, blur, AMBER, CREAM, NAVY
from base import cue, cues, ww, ua, hw, talking, fin
from fin import finish, camera, rr, poly, mixc
import places as PL
import cast as CA
from cast import E
from lpk import smooth_closed

TRANSV = (255, 190, 80)
REC = None                                                   # the people gate fills this with every pose drawn
_p0 = CA.mouse_pose(0.0)[1]; _p1 = CA.mouse_pose(1.0)[1]
CA_ROLL_PX = math.hypot(_p1[0] - _p0[0], _p1[1] - _p0[1])     # how far the index finger's pad travels in one roll (about 9 px): the wheel turns by the same


def lerp(a, b, u): return a + (b - a) * u


def kf(t, keys):
    """a value that eases between keys [(time, value), ...]"""
    if t <= keys[0][0]: return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t < t1: return lerp(v0, v1, sm((t - t0) / (t1 - t0)))
    return keys[-1][1]


def bump(t, t0, up=0.3, hold=0.5, down=0.5):
    return sm((t - t0) / up) * (1 - sm((t - t0 - up - hold) / down))


def blink(t, seed=0.0, extra=()):
    """lid 1 .. 0 .. 1: a blink every few seconds (a quarter second each), plus blinks at the times in extra"""
    lid = 1.0
    n = int((t + seed) / 3.7)
    for k in (n - 1, n, n + 1):
        tb = k * 3.7 - seed + 1.1 * math.sin(k * 2.3 + seed * 5)
        u = (t - tb) / 0.27
        if 0 < u < 1: lid = min(lid, 1 - math.sin(math.pi * u) ** 1.5)
    for tb in extra:
        u = (t - tb) / 0.27
        if 0 < u < 1: lid = min(lid, 1 - math.sin(math.pi * u) ** 1.5)
    return lid


def breath(t, per=4.3, ph=0.0):
    return 0.5 - 0.5 * math.cos(2 * math.pi * (t + ph) / per)


def flicker(t):
    """the screen's light as the slices change: a slow, small flicker (eased steps, three a second)"""
    a = t * 3.0; i = math.floor(a); f = sm((a - i) / 0.5)
    h = lambda k: 0.5 + 0.5 * math.sin(k * 12.9898 + 4.1) * math.cos(k * 3.7)
    return lerp(h(i - 1), h(i), f)


def _scan():
    try:
        import scan
        return scan
    except ModuleNotFoundError as e:
        if 'scan' not in str(e): raise
        return None


def scan_shot(c, t, name, *a, **kw):
    S = _scan()
    if S is None or not hasattr(S, name):
        PL.calm_dark(c, t); finish(c, t); return
    getattr(S, name)(c, t, *a, **kw)


# ====================================================================================================== people shots
def dana_e(t, mood='focus', seed=0.0, look=None, **kw):
    e = E(glint=0.8)
    scan_y = 0.06 + 0.5 * (0.5 - 0.5 * math.cos(2 * math.pi * (t + seed) / 2.7))                      # her irises travel slowly down the slice and back up
    e.look = look if look is not None else (-0.34 + 0.07 * math.sin(t * 0.7 + seed), scan_y)        # she looks at her screen (screen left), not at the lens
    e.lid = blink(t, seed + 1.3) * 0.9
    if mood == 'focus': e.brow = -0.12; e.worry = 0.12
    elif mood == 'concern': e.worry = 0.75; e.smile = -0.3; e.brow = -0.05
    elif mood == 'serious': e.worry = 0.4; e.smile = -0.3; e.brow = -0.25
    e.__dict__.update(kw)
    return e


FACE = (PL.DX, PL.DY + 12 * PL.DS)                           # a point between her eyes and nose (world)


def dana_close(c, t, ta, tb, e, z0=2.3, z1=2.5, ox=W / 2, dy=30.0, tilt=0.0, hx=0.0, hy=0.0, fl=None, edge=1.0, tag='dana'):
    """her close shot: a slow push from z0 to z1; ox places her in the frame; the monitor's dark edge sits in the near corner"""
    u = (t - ta) / max(0.1, tb - ta)
    br = breath(t, 4.6); fl = flicker(t) if fl is None else fl
    if REC is not None: REC.append((tag, dict(e=e, br=br, tilt=tilt, hx=hx, hy=hy)))
    PL.reading_room(c, t, e, z=lerp(z0, z1, u), fx=FACE[0], fy=FACE[1] + dy, ox=ox, oy=H * 0.5, br=br, flick=fl, tilt=tilt, hx=hx, hy=hy, edge=edge)


def roll(tt, per=0.7):
    """the index finger pulling the wheel at a calm rhythm: it curls in (the wheel turns with it), then comes back (the
    wheel rests). Returns (curl 0..1, how far the wheel's surface has travelled in px)."""
    p = (tt / per) % 1.0
    pull = sm(p / 0.5); back = sm((p - 0.56) / 0.4)
    return pull * (1 - back), (math.floor(tt / per) + pull) * CA_ROLL_PX


def mouse_shot(c, t, ta, tb, mode):
    """INSERT from straight above: Dana's right hand on the mouse. mode 'scroll': the index finger rolls the wheel;
    'click': the finger rests on the left button and clicks once."""
    u = (t - ta) / max(0.1, tb - ta)
    c.save(); camera(c, lerp(1.22, 1.32, u), 1000, 600)
    if mode == 'scroll':
        cur, wh = roll(t - ta + 0.2)
        PL.mouse_top(c, t, wheel=wh)
        if REC is not None: REC.append(('mouse', dict(roll=cur, click=0.0)))
        CA.dana_mouse_draw(c, roll=cur)
    else:
        ck = bump(t, ta + 1.3, 0.08, 0.25, 0.16)                 # down, held a quarter second, released
        PL.mouse_top(c, t, click=ck, on_wheel=False)
        if REC is not None: REC.append(('mouse', dict(roll=0.0, click=ck)))
        CA.dana_mouse_draw(c, click=ck)
    c.restore()
    finish(c, t)


def leo_e(t, mood='worry', seed=0.0, look=(0.0, 0.0), **kw):
    e = E()
    e.look = look; e.lid = blink(t, seed + 0.4)
    if mood == 'worry': e.worry = 0.85; e.smile = -0.55; e.brow = 0.1
    elif mood == 'relief': e.smile = 0.8; e.lid = min(e.lid, 1.0) * 0.66; e.brow = 0.3; e.worry = 0.15
    e.__dict__.update(kw)
    return e


def leo_shot(c, t, e, z=1.0, fx=0.0, fy=345.0, fing=0.0, tilt=0.0, hx=0.0, hy=0.0, hitch=0.0, day=0.0, door=1.0, visitors=0.0, tag='leo'):
    br = breath(t, 3.4, 0.8)                                  # a little fast: he is in pain and worried
    if REC is not None: REC.append((tag, dict(e=e, br=br, fing=fing, tilt=tilt, hx=hx, hy=hy, hitch=hitch)))
    PL.bay(c, t, e, z=z, fx=fx, fy=fy, br=br, fing=fing, tilt=tilt, hx=hx, hy=hy, hitch=hitch, day=day, door=door, visitors=visitors)


def chip(c, s, cx, cy, a=1.0, size=58, col=AMBER):
    if a <= 0.01: return
    w = K.width(s, size, 'bold') + 72; h = size * 1.75
    c.saveLayerAlpha(skia.Rect(cx - w / 2 - 30, cy - h / 2 - 30, cx + w / 2 + 30, cy + h / 2 + 40), int(255 * min(1, a)))
    CA.soft(c, skia.Path().addRRect(rr(cx - w / 2 + 5, cy - h / 2 + 9, cx + w / 2 + 5, cy + h / 2 + 9, h / 2)), (2, 4, 14), 150, 10)
    c.drawRRect(rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, h / 2), P((14, 18, 44)))
    c.drawRRect(rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, h / 2), SP(col, 4))
    text(c, s, cx, cy + size * 0.35, size, CREAM, 1.0, 'bold', 'center')
    c.restore()


def slice_stack(c, t, cx, cy, s, ta):
    """the small stack of slices with ONE arrow through it: scan.mini_stack (the same slice cards as the rest of the video)"""
    S = _scan()
    if S is not None and hasattr(S, 'mini_stack'): S.mini_stack(c, cx, cy, s, t, ta); return
    for i in range(6):                                        # a plain stand in until scan.py has it
        u = sm((t - (ta + i * 0.07)) / 0.3)
        if u > 0.01: c.drawRRect(rr(cx - 200 * s + i * 38 * s, cy - 94 * s, cx - 200 * s + i * 38 * s + 150 * s, cy + 94 * s, 10), P((40, 56, 100), 230 * u))


# ====================================================================================================== hook
def hook(c, t):
    k = 'hook'; t0, c1, c2, c3, c4 = cues(k, 4)
    tA = ww(k, 'He', 0, after=8.0) - 0.05                     # "He was wearing a lap belt"
    tD1 = c2; tM = ww(k, 'The', 0, after=c2 + 3) - 0.05       # "The scan is a stack"
    tL2 = c3; tD2 = c4; tL3 = ww(k, 'If') - 0.05; tD3 = ww(k, 'and', 0, after=tL3 + 5) - 0.1
    tone = ww(k, 'ONE')
    if t < tA:                                                # LEO from above, head to hands
        look = (kf(t, [(-0.2, -0.15), (0.55, -0.92), (2.5, -0.92), (2.95, 0.0), (5.5, 0.0), (5.9, 0.55), (7.2, 0.55), (7.7, 0.0)]), kf(t, [(0, 0.1), (2.9, -0.1), (5.9, 0.3), (7.7, 0.0)]))
        e = leo_e(t, 'worry', 0.0, look)
        door = 1 - bump(t, 0.7, 0.35, 0.3, 0.45)
        leo_shot(c, t, e, z=lerp(1.06, 1.14, t / tA), fy=345, fing=kf(t, [(2.8, 0.0), (3.5, 1.0), (4.6, 1.0), (5.5, 0.15), (7.0, 0.15), (7.7, 0.8)]),
                 tilt=kf(t, [(-0.2, -0.5), (0.7, -2.5), (2.5, -2.5), (3.1, 0.0)]), door=door, tag='leo_wide')
        PL.car_card(c, 96, 92, 500, K.win(t, ww(k, 'because') - 0.3, tA - 0.35, 0.4, 0.3), t)
        finish(c, t)
    elif t < tD1:                                             # LEO close: the wince on "hurts"
        th = ww(k, 'hurts'); tg = ww(k, 'sit')
        wn = bump(t, th - 0.2, 0.28, 0.5, 0.95)                # down fast, held, a slower release
        look = (kf(t, [(tA, 0.0), (tg - 0.4, 0.0), (tg, -0.92), (tD1, -0.92)]), kf(t, [(tA, 0.15), (th, 0.3), (tg, 0.05)]))
        e = leo_e(t, 'worry', 1.7, look, wince=wn)
        leo_shot(c, t, e, z=lerp(1.9, 2.12, (t - tA) / (tD1 - tA)), fy=70, tilt=kf(t, [(tg - 0.3, 0.0), (tg + 0.6, -3.0)]) + 2.0 * wn, hy=-4.6 * wn, hitch=wn, tag='leo_close')
        finish(c, t)
    elif t < tM:                                              # DANA close, reading
        dana_close(c, t, tD1, tM, dana_e(t, 'focus', 0.2), 2.2, 2.34, ox=W * 0.56); finish(c, t)
    elif t < tL2:
        scan_shot(c, t, 'monitor_axial', tM, tL2, 0.3, 0.8)
    elif t < tD2:                                             # LEO close, the question
        look = (kf(t, [(tL2, -0.6), (tL2 + 0.7, 0.0)]), 0.0)
        e = leo_e(t, 'worry', 0.9, look, brow=0.35)
        leo_shot(c, t, e, z=lerp(1.75, 1.84, (t - tL2) / (tD2 - tL2)), fx=120, fy=80, tag='leo_close')
        chip(c, 'let him get up?', 1420, 250, ua(t, ww(k, 'let') - 0.1, 0.35))
        finish(c, t)
    elif t < tL3:                                             # DANA tight close: she won't (a small turn left, right and back)
        tw = ww(k, 'won')
        yaw = 0.30 * math.sin(2 * math.pi * (t - tw) / 0.8) * sm((t - tw) / 0.12) * (1 - sm((t - tw - 0.68) / 0.12)) if tw <= t <= tw + 0.8 else 0.0
        e = dana_e(t, 'serious', 0.6, look=(-0.32 - 0.5 * yaw, kf(t, [(tD2, 0.45), (tD2 + 0.6, 0.2)])), yaw=yaw)
        dana_close(c, t, tD2, tL3, e, 2.85, 2.98, dy=14.0, edge=0.85); finish(c, t)
    elif t < tD3:                                             # LEO from above, still flat
        ts = ww(k, 'sits'); tsh = ww(k, 'shift')
        look = (kf(t, [(tL3, 0.0), (ts - 0.2, 0.0), (ts + 0.25, -0.9), (tsh + 0.4, -0.9), (tsh + 0.9, 0.0)]), 0.05)
        leo_shot(c, t, leo_e(t, 'worry', 2.4, look), z=lerp(1.0, 1.07, (t - tL3) / (tD3 - tL3)), fy=350,
                 fing=kf(t, [(tsh - 0.2, 0.0), (tsh + 0.5, 1.0), (tsh + 1.5, 1.0), (tsh + 2.4, 0.2)]), tilt=kf(t, [(ts - 0.2, 0.0), (ts + 0.5, -2.2), (tsh + 0.4, -2.2), (tsh + 1.1, 0.0)]), tag='leo_wide')
        finish(c, t)
    else:                                                     # DANA close on the left, the stack on the right
        e = dana_e(t, 'concern', 1.1)
        dana_close(c, t, tD3, tD3 + 7.5, e, 2.2, 2.34, ox=W * 0.335)
        a = ua(t, tone - 0.7, 0.4)
        if a > 0.01:
            c.drawRect(skia.Rect(960, 0, W, H), skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(960, 0), skia.Point(1180, 0)], [C((8, 12, 34), 0), C((8, 12, 34), 225 * a)])))
        slice_stack(c, t, 1440, 470, 1.4, tone - 0.55)
        hw(c, 'one direction', 1440, 850, 84, CREAM, t, ww(k, 'direction') - 0.1, 0.7, 'center')
        finish(c, t)


# ====================================================================================================== s1
def s1(c, t):
    k = 's1'; t0, c1, c2, c3, c4 = cues(k, 4)
    if t < c2: scan_shot(c, t, 'monitor_axial', t0, c2, 0.35, 0.6, 'CT = computed tomography')
    elif t < c3: scan_shot(c, t, 'scanner', c2, c3)
    else: scan_shot(c, t, 'stack', c3, fin(k), c4)


# ====================================================================================================== s2
def s2(c, t):
    k = 's2'; t0, c1, c2, c3 = cues(k, 3)
    tM1 = ww(k, 'The') - 0.1; tB0 = ww(k, 'vertebra') - 0.45; tH = ww(k, 'She') - 0.05; tM2 = ww(k, 'and', 0, after=tH + 3) - 0.1
    tB = ww(k, 'A', 0, after=c2 + 2) - 0.05; tlev = ww(k, 'level')
    if t < tM1: mouse_shot(c, t, t0, tM1, 'scroll')            # INSERT: her hand on the mouse, scrolling
    elif t < tB0: scan_shot(c, t, 'monitor_axial', tM1, tB0, 0.3, 0.5)
    elif t < tH: scan_shot(c, t, 'belt', tB0, tH, tlev + 60.0)
    elif t < tM2:                                             # DANA close, reading down the slices
        dana_close(c, t, tH, tM2, dana_e(t, 'focus', 0.3), 2.55, 2.68, ox=W * 0.53, dy=20.0); finish(c, t)
    elif t < c2: scan_shot(c, t, 'monitor_axial', tM2, c2, 0.5, 0.86)
    elif t < tB:                                              # DANA close: she knows what kind of crash this was
        look = (kf(t, [(c2, -0.34), (c2 + 0.9, -0.34), (c2 + 1.4, 0.3), (tB - 0.9, 0.3), (tB - 0.4, -0.34)]), kf(t, [(c2, 0.4), (c2 + 0.9, 0.4), (c2 + 1.4, -0.4), (tB - 0.9, -0.4), (tB - 0.4, 0.3)]))
        dana_close(c, t, c2, tB, dana_e(t, 'concern', 0.8, look=look), 2.3, 2.46, ox=W * 0.47, tilt=kf(t, [(c2 + 0.8, 0.0), (c2 + 1.6, 1.6)]), fl=0.5)
        finish(c, t)
    elif t < c3: scan_shot(c, t, 'belt', tB, c3, tlev)
    else: scan_shot(c, t, 'slabs', c3, fin(k))


# ====================================================================================================== s3
def s3(c, t):
    k = 's3'; t0, c1, c2, c3, c4 = cues(k, 4)
    tR = ww(k, 'The', 0, after=t0 + 2.5) - 0.05; tS = ww(k, 'with', 0, after=tR + 5) - 0.2; tD = ww(k, 'one', 0, after=c2 + 3) - 0.1
    if t < tR: mouse_shot(c, t, t0, tR, 'click')               # INSERT: one click
    elif t < tS: scan_shot(c, t, 'reformat', tR, tS)
    elif t < tD: scan_shot(c, t, 'monitor_sagittal', tS, tD, reveal=c2 + 0.25, hl=ww(k, 'thin') - 0.1)
    elif t < c3:                                              # DANA close: her eyes widen, and she keeps living
        tw = tD + 0.35
        wd = sm((t - tw) / 0.45)
        eyes = wd * (1 - 0.3 * sm((t - tw - 1.0) / 1.2))       # wide, then easing a little
        lips = wd * (1 - 0.9 * sm((t - tw - 0.85) / 0.8))      # her lips part, then close again
        lean = sm((t - tw - 0.2) / 1.6)                        # toward the screen
        e = dana_e(t, 'focus', 0.9, look=(-0.34, kf(t, [(tD, 0.45), (tw, 0.45), (tw + 0.4, 0.2), (tw + 1.7, 0.2), (tw + 2.1, 0.32)])), wide=eyes, oo=lips, brow=-0.12 + 1.0 * eyes, worry=0.12 + 0.3 * wd, glint=0.8 + 0.2 * wd)
        e.lid = (0.9 + 0.2 * eyes) * (1 - bump(t, tw + 1.25, 0.1, 0.03, 0.14))        # held open in the first second, then one blink
        dana_close(c, t, tD, c3, e, 2.42, 2.42 + 0.09 * lean, ox=W * 0.52, hy=2.0 * lean)
        finish(c, t)
    elif t < c4: scan_shot(c, t, 'crossing', c3, c4, 'along')
    else: scan_shot(c, t, 'crossing', c4, fin(k), 'across')


# ====================================================================================================== end
def torso_next(c, x, y, s, a, t):
    """a clean upper body outline (head, shoulders, the arms hanging and ending with the trunk at the line of the hips) with
    its inner spaces softly glowing (next video: body cavities). About 330 * s tall."""
    if a <= 0.01: return
    c.saveLayerAlpha(skia.Rect(x - 170 * s, y - 180 * s, x + 170 * s, y + 175 * s), int(255 * a))
    c.save(); c.translate(x, y); c.scale(s, s)
    BC, BS = (88, 104, 168), (64, 78, 136)
    body = smooth_closed([(-18, -92), (18, -92), (26, -76), (78, -62), (112, -40), (126, 10), (132, 90), (134, 190), (-134, 190), (-132, 90), (-126, 10), (-112, -40), (-78, -62), (-26, -76)])
    c.save(); c.clipRect(skia.Rect(-170, -180, 170, 158))     # everything ends on one clean line at the hips
    c.drawPath(body, P(BC)); c.drawPath(CA.diffp(body, (-8, -3)), P(BS))
    head = skia.Path().addOval(skia.Rect(-37, -170, 37, -84)); c.drawPath(head, P(BC)); c.drawPath(CA.diffp(head, (-6, -3)), P(BS))
    for sx in (-1, 1):                                        # the line between each arm and the trunk
        ln = skia.Path(); ln.moveTo(sx * 84, -6); ln.cubicTo(sx * 80, 50, sx * 84, 110, sx * 88, 190); c.drawPath(ln, SP((40, 50, 100), 5))
    g = 0.72 + 0.28 * math.sin(t * 1.8)
    chest = smooth_closed([(-56, -52), (0, -60), (56, -52), (64, -14), (58, 16), (0, 4), (-58, 16), (-64, -14)])
    belly = smooth_closed([(-58, 30), (0, 16), (58, 30), (64, 84), (62, 190), (-62, 190), (-64, 84)])
    for pth, col in ((chest, (63, 194, 169)), (belly, AMBER)):
        c.drawPath(pth, P(col, 110 * g, MaskFilter=blur(10)))
        c.drawPath(pth, P(mixc(col, (255, 255, 255), 0.25), 160 + 80 * g))
    c.restore(); c.restore(); c.restore()


def end(c, t):
    k = 'end'; t0, c1, c2, c3, c4, c5 = cues(k, 5)
    tD = ww(k, 'right') + 0.1; tL = ww(k, 'Leo') - 0.05; tC = ww(k, 'The', 0, after=c3 + 3) - 0.1
    if t < tD:                                                # INSERT: the finger on the speaker key
        tp = t0 + 0.95
        reach = kf(t, [(t0 - 0.2, 0.42), (tp - 0.1, 1.0)])
        press = kf(t, [(tp - 0.12, 0.0), (tp + 0.1, 1.0), (tp + 0.6, 1.0), (tp + 0.95, 0.3)])
        down = kf(t, [(tp - 0.02, 0.0), (tp + 0.1, 1.0), (tp + 0.6, 1.0), (tp + 0.85, 0.15)])           # the key travels with the fingertip
        lit = sm((t - tp - 0.1) / 0.12)                        # and lights once it is down
        c.save(); camera(c, lerp(1.0, 1.05, (t - t0) / (tD - t0)), 1100, 520)
        tip = PL.phone_top(c, t, lit=lit, down=down)
        if REC is not None: REC.append(('press', dict(press=press, reach=reach)))
        CA.dana_press_draw(c, (tip[0], tip[1]), press=press, reach=reach, glow=lit * press)
        c.restore()
        finish(c, t)
    elif t < tL:                                              # DANA close, speaking: the jaw drops, the lips make four shapes
        tt = t - tD
        tk = kf(tt, [(-0.1, 0.0), (0.1, 0.8), (0.27, 0.22), (0.42, 0.95), (0.6, 0.08), (0.76, 0.6), (0.93, 0.9), (1.1, 0.2), (1.26, 0.7), (1.42, 0.12), (1.6, 0.5)])
        pk = kf(tt, [(0.0, 0.0), (0.27, 0.7), (0.42, 0.0), (0.6, 0.3), (0.76, 0.85), (0.93, 0.05), (1.1, 0.5), (1.26, 0.1), (1.42, 0.6)])
        e = dana_e(t, 'serious', 1.9, look=(-0.3, 0.22), talk=tk, jaw=0.9 * tk, pucker=pk, brow=0.1 + 0.15 * tk, worry=0.5)
        dana_close(c, t, tD - 0.6, tL + 0.6, e, 2.36, 2.48, ox=W * 0.5, fl=0.5, hy=0.8 * tk, tilt=kf(tt, [(0.0, 0.0), (0.5, -1.0), (1.1, 0.6)]))
        finish(c, t)
    elif t < c2:                                              # LEO from above, still flat; the team arrives
        tt = ww(k, 'team')
        look = (kf(t, [(tL, 0.0), (tt, 0.0), (tt + 0.4, -0.9)]), 0.05)
        leo_shot(c, t, leo_e(t, 'worry', 3.1, look, worry=0.6, smile=-0.3), z=lerp(0.86, 0.92, (t - tL) / (c2 - tL)), fy=520, visitors=(t - tt + 0.5) / 2.4,
                 tilt=kf(t, [(tt, 0.0), (tt + 0.8, -2.0)]), tag='leo_wide')
        finish(c, t)
    elif t < c3:                                              # LEO in daylight, relieved
        u = (t - c2) / (c3 - c2)
        e = leo_e(t, 'relief', 4.2, (kf(t, [(c2, 0.0), (c2 + 2.6, 0.0), (c2 + 3.1, 0.5)]), 0.0))
        e.smile = lerp(0.55, 0.85, sm((t - c2) / 1.6))
        leo_shot(c, t, e, z=lerp(1.5, 1.64, u), fy=150, day=1.0, fing=kf(t, [(c2 + 1.0, 0.0), (c2 + 1.8, 0.6), (c2 + 3.5, 0.2)]), tag='leo_day')
        finish(c, t, warm=16)
    elif t < tC: scan_shot(c, t, 'two_views', c3, tC)
    else:                                                     # the calm dark frame: everything in the top third
        PL.calm_dark(c, t)
        a1 = 1 - ua(t, c5 - 0.35, 0.3)                         # the first line stays at full brightness until it leaves for the next video's card
        hw(c, 'the direction of the cut', 560, 142, 76, TRANSV, t, tC + 0.05, 2.0, 'center', a1)
        hw(c, 'levlprep.com', 560, 296, 122, CREAM, t, c4 - 0.8, 0.75, 'center')                      # written just before its cue: it is there at 862.0
        tn = ww(k, 'next')
        torso_next(c, 1110, 204, 0.98, ua(t, c5, 0.5), t)
        hw(c, 'next:', 1296, 160, 84, CREAM, t, tn, 0.4)
        hw(c, 'body cavities', 1296, 276, 84, CREAM, t, tn + 0.45, 0.9)
        finish(c, t)


SCENES = dict(hook=hook, s1=s1, s2=s2, s3=s3, end=end)
