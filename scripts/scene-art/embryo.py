"""The embryo of the First Weeks Lab, seen from its left side, day 22 to day 84 after conception
(developmentalpsychology/assets/tools/first-weeks-embryo.webp). Our own model, no picture copied: smooth spheres and tubes whose
places are written down for seven days (KEYS), proportions after the Carnegie stages 10 to 23 and an early fetus; the days between
are blended. Every frame is as long as the last (crown to rump): the page says the real size.
   python3 scripts/scene-art/embryo.py            the strip and first-weeks-embryo.json
   python3 scripts/scene-art/embryo.py 44 out.png one day, large"""
import sys, os, json, numpy as np
from PIL import Image
DAYS = [22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 66, 72, 78, 84]
W, H, S = 340, 400, 330.       # one frame, and pixels for one unit (crown to rump is about 1)
# x to the back, y up, z to the viewer, r. The face looks left.
KEYS = {
 22: dict(fore=(-.17,.36,0,.09), mid=(-.06,.43,0,.095), hind=(.07,.40,0,.095), neck=(.15,.29,0,.09), t1=(.19,.13,0,.088), t2=(.19,-.04,0,.085), lum=(.16,-.21,0,.078), sac=(.10,-.36,0,.062), ta=(.02,-.45,0,.04), tb=(-.05,-.47,0,.025), tc=(-.09,-.46,0,.015),
   face=(-.18,.29,0,.07), jaw=(-.10,.25,0,.055), heart=(-.08,.12,0,.095), belly=(.02,-.05,0,.10), cord0=(-.06,-.10,0,.11), cord1=(-.26,-.12,0,.12),
   sh=(.15,.08,.05,.02), el=(.15,.08,.05,.02), wr=(.15,.08,.05,.02), pa=(.15,.08,.05,.02), hip=(.12,-.28,.04,.02), kn=(.12,-.28,.04,.02), an=(.12,-.28,.04,.02), fo=(.12,-.28,.04,.02), nose=(-.2,.3,0,.03), eye=(-.17,.36,.07,.02), ear=(.05,.3,.08,.02)),
 28: dict(fore=(-.18,.24,0,.12), mid=(-.06,.36,0,.135), hind=(.12,.34,0,.125), neck=(.235,.21,0,.11), t1=(.29,.04,0,.105), t2=(.27,-.13,0,.10), lum=(.19,-.28,0,.09), sac=(.07,-.39,0,.07), ta=(-.05,-.41,0,.05), tb=(-.14,-.35,0,.033), tc=(-.185,-.27,0,.018),
   face=(-.20,.13,0,.075), jaw=(-.09,.10,.02,.06), heart=(-.06,-.02,0,.12), belly=(.07,-.15,0,.115), cord0=(-.06,-.19,0,.075), cord1=(-.28,-.18,0,.065),
   sh=(.22,-.03,.08,.045), el=(.21,-.05,.11,.045), wr=(.20,-.06,.12,.042), pa=(.195,-.07,.125,.04), hip=(.12,-.30,.06,.035), kn=(.11,-.31,.08,.034), an=(.10,-.32,.085,.03), fo=(.10,-.32,.085,.03), nose=(-.24,.14,0,.04), eye=(-.17,.24,.095,.035), ear=(.13,.25,.10,.03)),
 36: dict(fore=(-.17,.21,0,.145), mid=(-.05,.33,0,.165), hind=(.12,.31,0,.145), neck=(.22,.17,0,.115), t1=(.27,.02,0,.12), t2=(.265,-.13,0,.125), lum=(.20,-.28,0,.11), sac=(.08,-.39,0,.08), ta=(-.02,-.42,0,.052), tb=(-.10,-.39,0,.033), tc=(-.15,-.33,0,.018),
   face=(-.20,.09,0,.085), jaw=(-.10,.05,.01,.07), heart=(-.03,-.05,0,.12), belly=(.06,-.17,0,.14), cord0=(-.08,-.24,0,.065), cord1=(-.30,-.26,0,.052),
   sh=(.20,-.03,.10,.06), el=(.14,-.09,.14,.055), wr=(.08,-.12,.15,.048), pa=(.035,-.125,.15,.058), hip=(.13,-.31,.08,.05), kn=(.08,-.34,.11,.048), an=(.045,-.35,.12,.045), fo=(.03,-.355,.12,.042), nose=(-.255,.11,0,.035), eye=(-.185,.20,.115,.036), ear=(.10,.19,.115,.035)),
 44: dict(fore=(-.15,.23,0,.165), mid=(-.03,.32,0,.185), hind=(.11,.27,0,.16), neck=(.19,.10,0,.115), t1=(.22,-.02,0,.125), t2=(.22,-.16,0,.135), lum=(.16,-.30,0,.12), sac=(.06,-.40,0,.09), ta=(-.01,-.45,0,.045), tb=(-.06,-.455,0,.028), tc=(-.10,-.44,0,.015),
   face=(-.19,.09,0,.095), jaw=(-.12,.03,0,.072), heart=(.01,-.08,0,.12), belly=(.03,-.20,0,.15), cord0=(-.09,-.28,0,.06), cord1=(-.32,-.32,0,.045),
   sh=(.17,-.04,.11,.06), el=(.10,-.14,.16,.052), wr=(-.01,-.12,.175,.043), pa=(-.065,-.10,.175,.052), hip=(.10,-.32,.09,.06), kn=(-.02,-.34,.13,.052), an=(-.07,-.38,.135,.042), fo=(-.115,-.385,.135,.046), nose=(-.275,.125,0,.027), eye=(-.195,.19,.125,.04), ear=(.05,.11,.125,.036)),
 52: dict(fore=(-.13,.25,0,.18), mid=(-.01,.32,0,.195), hind=(.09,.24,0,.17), neck=(.14,.06,0,.105), t1=(.17,-.05,0,.125), t2=(.17,-.18,0,.135), lum=(.12,-.31,0,.12), sac=(.05,-.40,0,.10), ta=(.02,-.47,0,.03), tb=(-.01,-.485,0,.018), tc=(-.02,-.49,0,.01),
   face=(-.18,.11,0,.105), jaw=(-.125,.035,0,.075), heart=(.02,-.10,0,.12), belly=(.01,-.22,0,.145), cord0=(-.09,-.30,0,.05), cord1=(-.34,-.36,0,.036),
   sh=(.13,-.06,.12,.058), el=(.09,-.20,.165,.05), wr=(-.06,-.14,.185,.037), pa=(-.115,-.105,.18,.044), hip=(.07,-.34,.10,.066), kn=(-.10,-.30,.145,.055), an=(-.13,-.40,.13,.039), fo=(-.175,-.42,.13,.038), nose=(-.285,.135,0,.024), eye=(-.195,.185,.128,.038), ear=(.03,.10,.135,.036)),
 60: dict(fore=(-.105,.265,0,.185), mid=(.005,.31,0,.19), hind=(.075,.235,0,.17), neck=(.095,.045,0,.095), t1=(.13,-.06,0,.12), t2=(.135,-.19,0,.13), lum=(.095,-.31,0,.118), sac=(.04,-.395,0,.105), ta=(.02,-.45,0,.03), tb=(.01,-.46,0,.02), tc=(0,-.46,0,.01),
   face=(-.165,.125,0,.105), jaw=(-.12,.045,0,.072), heart=(.015,-.10,0,.115), belly=(-.005,-.225,0,.135), cord0=(-.09,-.29,0,.042), cord1=(-.36,-.36,0,.030),
   sh=(.095,-.065,.12,.055), el=(.08,-.215,.16,.045), wr=(-.085,-.145,.18,.032), pa=(-.14,-.105,.175,.038), hip=(.04,-.35,.10,.07), kn=(-.155,-.27,.14,.055), an=(-.135,-.405,.125,.036), fo=(-.195,-.44,.125,.033), nose=(-.275,.15,0,.022), eye=(-.185,.195,.125,.034), ear=(.02,.115,.145,.034)),
 84: dict(fore=(-.095,.31,0,.155), mid=(0,.335,0,.158), hind=(.055,.275,0,.145), neck=(.06,.105,0,.078), t1=(.095,.01,0,.105), t2=(.115,-.13,0,.118), lum=(.095,-.27,0,.115), sac=(.04,-.375,0,.112), ta=(.04,-.40,0,.03), tb=(.03,-.40,0,.02), tc=(.02,-.40,0,.01),
   face=(-.145,.205,0,.09), jaw=(-.115,.135,0,.058), heart=(-.005,-.03,0,.108), belly=(-.02,-.175,0,.122), cord0=(-.10,-.24,0,.030), cord1=(-.36,-.33,0,.022),
   sh=(.06,.005,.11,.05), el=(.06,-.175,.15,.038), wr=(-.10,-.10,.17,.027), pa=(-.15,-.055,.165,.030), hip=(.03,-.345,.10,.075), kn=(-.215,-.225,.13,.052), an=(-.165,-.40,.12,.032), fo=(-.235,-.44,.12,.028), nose=(-.245,.225,0,.019), eye=(-.165,.255,.105,.026), ear=(.012,.19,.128,.028)),
}
def pose(d):
    ks = sorted(KEYS); d = min(max(d, ks[0]), ks[-1])
    for a, b in zip(ks, ks[1:]):
        if a <= d <= b: t = (d - a) / (b - a); return {k: np.array(KEYS[a][k], 'f4') * (1 - t) + np.array(KEYS[b][k], 'f4') * t for k in KEYS[a]}
sm = lambda a, b, x: float(np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1)))
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def ball(p, s): return np.sqrt(((p - s[:3]) ** 2).sum(-1)) - s[3]
def tube(p, a, b):                        # a cone with round ends
    ab = b[:3] - a[:3]; t = np.clip(((p - a[:3]) @ ab) / max(1e-9, ab @ ab), 0, 1); return np.sqrt(((p - a[:3] - t[..., None] * ab) ** 2).sum(-1)) - (a[3] + (b[3] - a[3]) * t)
CHAIN = ['hind', 'neck', 't1', 't2', 'lum', 'sac', 'ta', 'tb', 'tc']
def spine(P, n=22):                       # one smooth curve through the back
    from scipy.interpolate import PchipInterpolator, CubicSpline
    pts = np.array([P[k] for k in CHAIN], 'f8'); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts[:, :2], axis=0), axis=1) + .02)]; u = np.linspace(0, t[-1], n); o = np.stack([CubicSpline(t, pts[:, k])(u) if k < 2 else PchipInterpolator(t, pts[:, k])(u) for k in range(4)], 1); return o.astype('f4')
def digits(P, d, arm):                    # five rays in the plate; then five fingers with room between them
    w, h = (P['wr'], P['pa']) if arm else (P['an'], P['fo']); g = sm(41, 58, d) if arm else sm(46, 60, d)
    if g <= 0: return []
    ax = h[:3] - w[:3]; ax = ax / (np.linalg.norm(ax) + 1e-6); up = np.array([-ax[1], ax[0], 0]); o = []
    L = [.55, .85, 1, .92, .72] if arm else [1, .85, .78, .68, .55]
    for i in range(5):
        a = (i - 2) * ((.36 - .13 * g) if arm else (.24 - .07 * g)); q = ax * np.cos(a) + up * np.sin(a); r = h[3] * ((.27 if arm else .24) - .02 * g); ln = h[3] * ((.95 + 1.15 * g) if arm else (.9 + .55 * g)) * L[i]
        if arm and i == 0: q = ax * np.cos(a - .35 * g) + up * np.sin(a - .35 * g)
        b0 = h[:3] + up * (i - 2) * h[3] * .33; o.append((np.append(b0, r * 1.05), np.append(b0 + q * ln + np.array([0, 0, .006]), r * .9)))
    return o
def scene(P, d):
    dg = digits(P, d, True) + digits(P, d, False); web = 1 - sm(50, 58, d)
    # somites: beads along the back, one after another
    pts = np.array([P[k] for k in CHAIN]); seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts[:, :2], axis=0), axis=1))]; n = 24; so = []
    vis = sm(20, 24, d) * (1 - sm(38, 46, d))
    if vis > 0:
        for i in range(n):
            s = seg[1] * .8 + (seg[-2] - seg[1] * .8) * i / (n - 1); c = np.array([np.interp(s, seg, pts[:, k]) for k in range(4)]); e = np.array([np.interp(s + .01, seg, pts[:, k]) for k in range(2)]); t = e - c[:2]; t /= np.linalg.norm(t) + 1e-6; nrm = np.array([-t[1], t[0]]); nrm = nrm if nrm @ (c[:2] - P['belly'][:2]) > 0 else -nrm
            so.append(np.array([c[0] + nrm[0] * c[3] * .50, c[1] + nrm[1] * c[3] * .50, c[3] * .80, .024 * vis * (1 - i / n * .45)]))
    arches = 1 - sm(34, 42, d); SP = spine(P)
    def f(p):
        D = tube(p, SP[0], SP[1])
        for a, b in zip(SP[1:], SP[2:]): D = smin(D, tube(p, a, b), .012)
        D = smin(D, tube(p, P['fore'], P['mid']), .07); D = smin(D, tube(p, P['mid'], P['hind']), .07)
        D = smin(D, tube(p, P['fore'], P['face']), .05); D = smin(D, tube(p, P['face'], P['jaw']), .035); D = smin(D, tube(p, P['jaw'], P['neck'] * np.array([1, 1, 1, .8])), .05)
        D = smin(D, ball(p, P['nose']), .03); D = smin(D, ball(p, P['heart']), .045); D = smin(D, tube(p, P['heart'], P['belly']), .05); D = smin(D, tube(p, P['belly'], P['sac']), .06)
        D = smin(D, tube(p, P['belly'], P['t2']), .05); D = smin(D, tube(p, P['heart'], P['t1'] * np.array([1, 1, 1, .8])), .05); D = smin(D, tube(p, P['heart'], P['neck'] * np.array([1, 1, 1, .7])), .05)
        c0, c1 = P['cord0'], P['cord1']; cm = (c0 + c1) / 2 + np.array([0, -.05, 0, 0], 'f4'); D = smin(D, tube(p, c0, cm), .035); D = smin(D, tube(p, cm, c1), .02)
        for z in ((1, -1) if True else (1,)):
            m = np.array([1, 1, z, 1], 'f4')
            if arches > 0 and d >= 24:
                for i, (u, r) in enumerate(((.22, .036), (.52, .030), (.78, .025))):
                    q = P['jaw'] * (1 - u) + P['neck'] * u; D = smin(D, tube(p, np.array([q[0] + .03, q[1] + .035, z * .088, r * .92], 'f4'), np.array([q[0] - .025, q[1] - .035, z * .072, r * .82], 'f4')) + (1 - arches) * .05 + .03 * (1 - sm(23, 27, d)), .013)
            la, ll = .07 * (1 - sm(24, 28, d)), .07 * (1 - sm(26, 30, d))  # no bud before its stage (arms 12, days 26 to 30; legs 13, days 28 to 32)
            D = smin(D, tube(p, P['sh'] * m, P['el'] * m) + la, .03); D = smin(D, tube(p, P['el'] * m, P['wr'] * m) + la, .02); D = smin(D, tube(p, P['wr'] * m, P['pa'] * m * np.array([1, 1, 1, .86])) + la, .02)
            D = smin(D, tube(p, P['hip'] * m, P['kn'] * m) + ll, .04); D = smin(D, tube(p, P['kn'] * m, P['an'] * m) + ll, .02); D = smin(D, tube(p, P['an'] * m, P['fo'] * m * np.array([1, 1, 1, .8])) + ll, .016)
        # the plates of the near hand and foot are flat, then the web between the fingers goes
        for a, b in dg: D = smin(D, tube(p, a, b), .006 + .02 * web)
        if so:
            for q in so: D = smin(D, ball(p, q), .008)
        E = P['eye']; D = np.maximum(D, -(ball(p, E * np.array([1, 1, 1.12, .55])))) if d < 32 and d > 27 else D
        lid = sm(46, 60, d)
        if d > 30: D = smin(D, ball(p, np.array([E[0], E[1], E[2] - E[3] * .55, E[3] * 1.0])), .012)
        A = P['ear']; e1 = sm(30, 38, d)
        if e1 > 0:
            q = p - A[:3]; rr = np.sqrt((q[..., 0] * 1.35) ** 2 + q[..., 1] ** 2); tor = np.sqrt((rr - A[3] * .62) ** 2 + (q[..., 2]) ** 2) - A[3] * (.10 + .20 * e1); D = smin(D, tor, .012)
        return D
    return f
def render(d, w=W, h=H, s=S, ss=2):
    P = pose(d); w2, h2, s2 = w * ss, h * ss, s * ss; X, Y = np.meshgrid((np.arange(w2) + .5 - w2 * .56) / s2, (h2 * .5 - np.arange(h2) - .5) / s2); xy = np.stack([X, Y], -1).astype('f4').reshape(-1, 2); f = scene(P, d)
    def march(sgn):
        z = np.full(len(xy), .34, 'f4'); alive = np.arange(len(xy)); hit = np.zeros(len(xy), bool)
        for _ in range(46):
            p = np.concatenate([xy[alive], (z[alive] * sgn)[:, None]], 1); D = f(p); z[alive] -= D * .92; h_ = D < .0014; hit[alive[h_]] = True; alive = alive[(~h_) & (z[alive] > -.34)]
            if not len(alive): break
        return z, hit
    zf, hit = march(1); zb, _ = march(-1); idx = np.where(hit)[0]; p = np.concatenate([xy[idx], zf[idx][:, None]], 1); e = .004
    N = np.stack([f(p + np.eye(3, dtype='f4')[i] * e) - f(p - np.eye(3, dtype='f4')[i] * e) for i in range(3)], 1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    ao = np.ones(len(idx), 'f4')
    for k, a in ((.02, .5), (.05, .35), (.10, .25)): ao -= a * np.clip(k - f(p + N * k), 0, k) / k
    ao = np.clip(ao, .25, 1); th = np.clip(zf[idx] + zb[idx], 0, .5); L = np.array([-.42, .62, .66]); L /= np.linalg.norm(L); dif = np.clip(N @ L * .5 + .5, 0, 1) ** 1.35; H_ = L + np.array([0, 0, 1]); H_ /= np.linalg.norm(H_); spec = np.clip(N @ H_, 0, 1) ** 30
    thin = np.exp(-th / .10)[:, None]; age = sm(30, 60, d); deep = np.array([.80, .40, .34]) * (1 - age) + np.array([.86, .55, .46]) * age; pale = np.array([1., .80, .70]); base = deep + (pale - deep) * (.42 + .5 * age * .6)
    col = base * (.34 + .80 * dif[:, None]) * (.45 + .55 * ao[:, None]) + thin * np.array([.30, .13, .09]); rim = (1 - np.clip(N[:, 2], 0, 1)) ** 2.6; col += rim[:, None] * np.array([.50, .27, .22]) * .75
    # red blood and liver seen through the thin skin; the neural tube as a pale line under the back
    def glow(q, r, a): return a * np.exp(-(((p[:, :2] - q[:2]) / r) ** 2).sum(1))[:, None]
    g = glow(P['heart'], P['heart'][3] * .62, .80 - .45 * age) * np.clip((P['heart'][3] * 1.12 - p[:, 2:3]) * 60, 0, 1); col = col * (1 - g) + g * np.array([.72, .10, .10]) * (.55 + .6 * dif[:, None]); g = glow(P['belly'] * np.array([.8, 1, 1, 1]), P['belly'][3] * .6, .5 * sm(30, 38, d) * (1 - .5 * age)); col = col * (1 - g) + g * np.array([.60, .13, .10]) * (.6 + .5 * dif[:, None])
    # small vessels under the skin
    q = p * 26; ve = np.abs(np.sin(q[:, 0] + 1.7 * np.sin(q[:, 1] * .7) + 1.2 * np.sin(q[:, 2] * .9 + q[:, 1] * .3)) + .6 * np.sin(q[:, 1] * 1.3 + 2 * np.sin(q[:, 0] * .5))); ve = (np.exp(-(ve / .11) ** 2) * .07 * (1 - .5 * age) * np.clip((p[:, 1] + .1) * 4, .25, 1))[:, None]; col = col * (1 - ve) + ve * np.array([.70, .20, .20])
    # brain rooms: a darker shade inside the clear head
    g = glow(P['mid'], P['mid'][3] * .55, .20 * (1 - .6 * age)); col = col * (1 - g) + g * np.array([.52, .22, .30])
    col += (spec * (.13 + .06 * age))[:, None]
    E = P['eye']; near = p[:, 2] > 0; de = np.sqrt((((p[:, :2] - E[:2]) / np.array([1, 1])) ** 2).sum(1)) / E[3]; pig = sm(31, 37, d); lid = sm(47, 60, d); shut = sm(58, 70, d)
    ex, ypos = (p[:, 0] - E[0]) / E[3], (p[:, 1] - E[1]) / E[3]; ring = np.clip((1.0 - de) * 5, 0, 1) * near * pig; hgt = 1 - lid * .50; open_ = np.clip((hgt * np.sqrt(np.clip(1.05 - ex ** 2, 0, 1)) - np.abs(ypos)) * 6, 0, 1) * (1 - shut)
    m = (ring * open_)[:, None] * .92; t = np.clip((de - .30) * 5, 0, 1)[:, None]; iris = np.array([.30, .28, .36]) * (1 - t) + np.array([.13, .12, .19]) * t; iris = iris * (.6 + .6 * dif[:, None]); col = col * (1 - m) + m * (iris + (np.exp(-((ex + .3) ** 2 + (ypos - .35) ** 2) / .03) * .5)[:, None])
    if shut > 0: ln = np.exp(-((ypos + .18 - .25 * ((p[:, 0] - E[0]) / E[3]) ** 2) / .10) ** 2) * (de < 1) * near * shut * .55; col = col * (1 - ln[:, None]) + ln[:, None] * np.array([.55, .26, .22])
    if d < 31: ln = np.clip(1 - np.abs(de - .75) * 4, 0, 1) * near * .30 * sm(26, 29, d); col = col * (1 - ln[:, None]) + ln[:, None] * np.array([.55, .22, .2])
    out = np.zeros((len(xy), 4), 'f4'); out[idx, :3] = np.clip(col, 0, 1) ** .92; fade = np.clip((p[:, 0] - (P['cord1'][0] - P['cord1'][3])) / .12, 0, 1) if P['cord1'][0] < -.2 else 1; out[idx, 3] = np.where((p[:, 1] < .06) & (p[:, 0] < P['cord1'][0] + .12), fade, 1); im = out.reshape(h2, w2, 4); im[..., :3] *= im[..., 3:]; im = im.reshape(h, ss, w, ss, 4).mean((1, 3)); a = im[..., 3:]; im[..., :3] = np.where(a > 0, im[..., :3] / np.maximum(a, 1e-4), 0); return Image.fromarray((im * 255).clip(0, 255).astype('u1'), 'RGBA'), P
if __name__ == '__main__':
    if len(sys.argv) > 2: render(float(sys.argv[1]), 510, 600, 495, 1)[0].save(sys.argv[2]); sys.exit()
    out = os.path.join(os.path.dirname(__file__), '../../developmentalpsychology/assets/tools'); cols = 6; sheet = Image.new('RGBA', (W * cols, H * -(-len(DAYS) // cols))); at = {}
    from multiprocessing import Pool
    for i, (d, (im, P)) in enumerate(zip(DAYS, Pool(2).imap(render, DAYS))):
        sheet.paste(im, (W * (i % cols), H * (i // cols))); at[d] = {k: [round(float(P[k][0] * S + W * .56), 1), round(float(H * .5 - P[k][1] * S), 1), round(float(P[k][3] * S), 1)] for k in ('heart', 'eye', 'ear', 'pa', 'fo', 'neck', 't1', 'lum', 'sac', 'mid', 'face', 'jaw', 'cord1')}; print(d, flush=True)
    sheet.save(os.path.join(out, 'first-weeks-embryo.webp'), quality=82, method=6); json.dump(dict(w=W, h=H, cols=cols, days=DAYS, at=at), open('/tmp/first-weeks-embryo.json', 'w'), separators=(',', ':'))
