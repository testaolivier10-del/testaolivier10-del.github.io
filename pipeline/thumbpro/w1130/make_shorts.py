"""Rebuild the w1109 to w1124 Shorts thumbnails with the pro kit (claude/levlprep-thumbnail-standard.md):
cut out hero with a white outline and a course coloured glow, the scene blurred, darkened and graded to the course colour,
course pill, one graphic, the LevlPrep mark. Source art: each Short's own thumbnail frame (below its old title)."""
import sys, os, math, numpy as np, cv2
sys.path.insert(0, '/home/claude/m/pipeline/thumbpro')
from PIL import Image, ImageDraw, ImageFilter
import thumbpro as T
from rembg import remove, new_session

TH = '/home/claude/m/thumbs/'
OUT = '/home/claude/new/shorts/'; os.makedirs(OUT, exist_ok=True)
C = dict(stat=(214, 120, 206), chem=(90, 130, 230), nremt=(63, 194, 169), anp=(236, 132, 108), precalc=(80, 200, 130),
         macro=(160, 200, 90), env=(200, 200, 100), bio=(140, 200, 110), phys=(235, 165, 50), hug=(80, 190, 205))
_S = {}


def sess(m):
    if m not in _S: _S[m] = new_session(m)
    return _S[m]


def clean_alpha(a, keep=0.03):
    m = cv2.morphologyEx((a > 60).astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n < 2: return a
    big = 1 + np.argmax(st[1:, 4])
    ok = np.isin(lab, [i for i in range(1, n) if st[i, 4] > keep * st[big, 4]])
    a = a.copy(); a[~(cv2.dilate(ok.astype(np.uint8), np.ones((5, 5))) > 0)] = 0
    return a


def cut_full(name, box, model='isnet-general-use', keep=0.03):
    """Hero as a full frame RGBA layer aligned with the source thumbnail."""
    cache = f'/home/claude/sh/cut/full_{name}.png'
    if os.path.exists(cache): return Image.open(cache)
    im = Image.open(TH + name + '.png').convert('RGB')
    c = np.array(remove(im.crop(box), session=sess(model), post_process_mask=True))
    c[..., 3] = clean_alpha(c[..., 3], keep)
    full = Image.new('RGBA', im.size, (0, 0, 0, 0)); full.paste(Image.fromarray(c), box[:2])
    full.save(cache); return full


def placed(name, cutfile, offset):
    im = Image.open(TH + name + '.png')
    full = Image.new('RGBA', im.size, (0, 0, 0, 0)); c = Image.open(cutfile).convert('RGBA')
    a = np.array(c); a[..., 3] = clean_alpha(a[..., 3], 0.01); full.paste(Image.fromarray(a), offset)
    return full


def plate(name, hero, top=690):
    """The scene without the old title and without the hero: the strip under the title is mirrored up over the title
    area and the hero is painted out, so the blurred background has no ghost of either."""
    im = np.array(Image.open(TH + name + '.png').convert('RGB'))
    strip = im[top:top + 340][::-1]
    im[:top] = cv2.resize(strip, (im.shape[1], top), interpolation=cv2.INTER_LINEAR)
    m = (np.array(hero.getchannel('A')) > 40).astype(np.uint8)
    m = cv2.dilate(m, np.ones((41, 41), np.uint8))
    small = cv2.resize(im, (270, 480), interpolation=cv2.INTER_AREA); sm = cv2.resize(m, (270, 480), interpolation=cv2.INTER_NEAREST)
    fill = cv2.inpaint(small, sm, 7, cv2.INPAINT_TELEA)
    fill = cv2.GaussianBlur(cv2.resize(fill, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    mf = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 12)[..., None]
    out = (im * (1 - mf) + fill * mf).astype(np.uint8)
    p = f'/home/claude/sh/cut/plate_{name}.png'; Image.fromarray(out).save(p); return p


def hero_layer(hero, scale, glow, outline=14):
    bb = hero.getbbox(); crop = hero.crop(bb)
    s, pad = T.subject(crop, int(crop.height * scale), glow=glow, outline=outline)
    return s, pad, bb


def put(c, hero, scale, glow, anchor='bottom', dx=0, dy=0, outline=14):
    """Paste the hero scaled about its own bottom centre (or left bottom), so it stays where the scene had it."""
    s, pad, bb = hero_layer(hero, scale, glow, outline)
    w, h = s.width - 2 * pad, s.height - 2 * pad
    if anchor == 'left': x = bb[0]
    else: x = (bb[0] + bb[2]) / 2 - w / 2
    y = bb[3] - h
    x += dx; y += dy
    lay = Image.new('RGBA', c.size, (0, 0, 0, 0)); lay.paste(s, (int(x - pad), int(y - pad)))
    c.alpha_composite(lay)
    return x, y, w / (bb[2] - bb[0])


def bolt(c, x, y, s=1.0, col=T.YELLOW):
    pts = [(0, 0), (150, 0), (95, 150), (180, 150), (10, 430), (60, 220), (-30, 220)]
    L = Image.new('RGBA', c.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    P = [(x + px * s, y + py * s) for px, py in pts]
    d.line(P + [P[0]], fill=T.INK, width=int(34 * s), joint='curve'); d.polygon(P, fill=col)
    c.alpha_composite(L.filter(ImageFilter.GaussianBlur(0.6)))


def inset(c, name, cx, cy, r, zoom=1.0):
    """The story's key spot, sharp, inside the ring (the background around it stays soft)."""
    im = Image.open(TH + name + '.png').convert('RGBA'); rs = r / zoom
    cr = im.crop((int(cx - rs), int(cy - rs), int(cx + rs), int(cy + rs))).resize((2 * r, 2 * r), Image.LANCZOS)
    m = Image.new('L', (2 * r, 2 * r), 0); ImageDraw.Draw(m).ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=255)
    lay = Image.new('RGBA', c.size, (0, 0, 0, 0)); lay.paste(cr, (int(cx - r), int(cy - r)), m); c.alpha_composite(lay)


def finish(c, l1, l2, pilltxt, col, s1=205, s2=195, box=T.YELLOW, box_txt=T.INK, y1=190, y2=478):
    T.text_line(c, l1, 540, y1, s1)
    T.text_line(c, l2, 540, y2, s2, box=box, box_txt=box_txt)
    T.pill(c, pilltxt, col)
    T.mark(c)


def base(name, hero, col, blur=14, dark=0.55, burst=(540, 1250), tint_amt=0.34):
    lite = tuple(int(v + (255 - v) * 0.35) for v in col)
    c = T.background(plate(name, hero), blur=blur, dark=dark, tint=col, tint_amt=tint_amt, burst=burst, burst_col=lite)
    T.top_shade(c, 860, 215)
    return c


def monty():
    n = 'w1109-01-monty-hall'; col = C['stat']; h = cut_full(n, (0, 700, 1080, 1920))
    c = base(n, h, col, burst=(540, 1300)); put(c, h, 1.04, col)
    T.arrow(c, (190, 1640), (890, 1640), bend=-0.14, w=26)
    finish(c, 'STAY OR', 'SWITCH?', 'AP STATISTICS', col, 215, 215)
    return n, c


def fire():
    n = 'w1109-02-firework-blue'; col = C['chem']; h = cut_full(n, (150, 820, 900, 1920))
    c = base(n, h, col, blur=5, dark=0.72, burst=(190, 840), tint_amt=0.3); T.ring(c, 175, 870, 140); put(c, h, 1.06, col)
    finish(c, 'WHY IS BLUE', 'THE HARDEST?', 'AP CHEMISTRY', col, 205, 185)
    return n, c


def light():
    n = 'w1109-03-lightning-triage'; col = C['nremt']; h = cut_full(n, (150, 640, 1080, 1920), 'isnet-anime')
    c = base(n, h, col, burst=(540, 1200)); put(c, h, 1.05, col)
    bolt(c, 850, 690, 0.95)
    finish(c, 'LIGHTNING STRIKE', 'WHO FIRST?', 'NREMT', col, 170, 205)
    return n, c


def dive():
    n = 'w1110-01-dive-reflex'; col = C['anp']; h = cut_full(n, (0, 660, 1080, 1920), 'isnet-anime')
    c = base(n, h, col, burst=(520, 1200)); put(c, h, 1.04, col)
    T.arrow(c, (1010, 880), (900, 1160), bend=-0.2, col=T.RED, w=24)
    finish(c, 'DIVE REFLEX', 'HER HEART SLOWS', 'A&P', col, 215, 170)
    return n, c


def tide():
    n = 'w1111-01-tide-car'; col = C['precalc']; h = cut_full(n, (0, 1100, 1080, 1750), 'u2net')
    c = base(n, h, col, blur=4, dark=0.78, burst=(430, 1350), tint_amt=0.28); put(c, h, 1.22, col, anchor='left', dy=40)
    T.arrow(c, (1010, 1640), (640, 1660), bend=0.14, w=26)
    finish(c, 'TIDE COMING IN', 'HOW FAST?', 'AP PRECALCULUS', col, 180, 215)
    return n, c


def bank():
    n = 'w1111-02-bank-run'; col = C['macro']; h = cut_full(n, (150, 680, 950, 1920))
    c = base(n, h, col, burst=(540, 1250)); x, y, k = put(c, h, 1.05, col, dy=70)
    T.ring(c, 400, 1510, 150)
    finish(c, 'BANK RUN', 'STAY OR GO HOME?', 'AP MACROECONOMICS', col, 215, 165)
    return n, c


def smog():
    n = 'w1111-03-great-smog'; col = C['env']; h = cut_full(n, (0, 700, 1080, 1920))
    c = base(n, h, col, burst=(560, 1250)); put(c, h, 1.06, col)
    T.arrow(c, (360, 790), (120, 905), bend=0.22, w=24)
    finish(c, 'THE GREAT SMOG', 'TRAPPED SMOKE', 'AP ENVIRONMENTAL SCIENCE', col, 185, 185)
    return n, c


def moth():
    n = 'w1124-01-peppered-moth'; col = C['bio']; h = placed(n, '/home/claude/sh/cut/moth_gc.png', (0, 680))
    c = base(n, h, col, blur=2, dark=0.86, burst=(300, 1050), tint_amt=0.2); put(c, h, 1.75, col, anchor='left', dy=330, outline=12)
    inset(c, n, 566, 1432, 150, 1.5); T.ring(c, 566, 1432, 150)
    finish(c, 'PEPPERED MOTH', 'WHICH ONE?', 'AP BIOLOGY', col, 185, 215)
    return n, c


def ball():
    n = 'w1124-02-ball-feather'; col = C['phys']; h = cut_full(n, (0, 1100, 1080, 1920))
    c = base(n, h, col, blur=2, dark=0.9, burst=(540, 1500), tint_amt=0.28); put(c, h, 1.08, col)
    inset(c, n, 795, 835, 165); T.ring(c, 795, 835, 165)
    finish(c, 'BALL VS FEATHER', 'NO AIR', 'AP PHYSICS 1', col, 175, 190, y2=462)
    return n, c


def geo():
    n = 'w1124-03-greenland-africa'; col = C['hug']; h = placed(n, '/home/claude/sh/cut/geo_fix.png', (300, 1097))
    c = base(n, h, col, blur=2, dark=0.86, burst=(540, 1550), tint_amt=0.24); put(c, h, 1.06, col)
    inset(c, n, 655, 850, 165); T.ring(c, 655, 850, 165)
    finish(c, 'GREENLAND VS AFRICA', 'WHICH IS BIGGER?', 'AP HUMAN GEOGRAPHY', col, 140, 160, y2=440)
    return n, c


if __name__ == '__main__':
    todo = sys.argv[1:] or ['monty', 'fire', 'light', 'dive', 'tide', 'bank', 'smog', 'moth', 'ball', 'geo']
    outs = []
    for f in todo:
        n, c = globals()[f](); T.save(c, OUT + n + '.png'); outs.append(OUT + n + '.png'); print('ok', n)
    S = Image.new('RGB', (len(outs) * 360, 640))
    for i, p in enumerate(outs): S.paste(Image.open(p).resize((360, 640)), (i * 360, 0))
    S.save('/home/claude/sh/new_sheet.png')
