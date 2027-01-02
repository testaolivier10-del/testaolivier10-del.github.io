"""The Earth for the tools (assets/course/scene/earth-*.webp): an orthographic view from space, land from Natural Earth
(public domain, the world-atlas npm package), colored by climate belt, with clouds where air rises.
   python3 scripts/scene-art/globe.py <path to land-50m.json>"""
import json, sys, numpy as np, cv2, os
from PIL import Image
T = json.load(open(sys.argv[1])); sc, tr = T['transform']['scale'], T['transform']['translate']; arcs = []
for a in T['arcs']:
    p = np.cumsum(np.array(a, float), 0) * sc + tr; arcs.append(p)
def ring(r): 
    o = []
    for i in r: s = arcs[i] if i >= 0 else arcs[~i][::-1]; o.append(s if not o else s[1:])
    return np.concatenate(o)
W, H = 4096, 2048; land = np.zeros((H, W), 'uint8')
g = T['objects']['land']; polys = [q for x in g.get('geometries', [g]) for q in (x['arcs'] if x['type'] == 'MultiPolygon' else [x['arcs']])]
for q in polys:
    for k, r in enumerate(q):
        p = ring(r); x = np.degrees(np.unwrap(np.radians(p[:, 0]))); y = p[:, 1]
        if abs(x[-1] - x[0]) > 180: x = np.concatenate([x, [x[-1], x[0]]]); y = np.concatenate([y, [-90, -90]])   # Antarctica closes over the pole
        for sh in (-360, 0, 360): cv2.fillPoly(land, [np.stack([(x + sh + 180) / 360 * W, (90 - y) / 180 * H], 1).round().astype(int)], 0 if k else 255)
rng = np.random.default_rng(4)
def noise(oct=6, seed=0, sx=1.):
    r = np.random.default_rng(seed); o = np.zeros((H, W), 'float32'); a = 1; t = 0
    for i in range(oct):
        n = 4 * 2 ** i; m = r.random((n + 1, max(2, int(n * 2 / sx)) + 1)).astype('float32'); m[:, -1] = m[:, 0]; o += a * cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC); t += a; a *= .55
    return o / t
lat = np.linspace(90, -90, H)[:, None] * np.ones((1, W)); lon = np.ones((H, 1)) * np.linspace(-180, 180, W)[None]
n1, n2, n3 = noise(7, 1), noise(7, 2), noise(6, 3, 2.4); L = np.abs(lat) + (n1 - .5) * 16
stops = [(0, (28, 92, 44)), (9, (52, 118, 52)), (15, (150, 150, 80)), (20, (214, 182, 122)), (29, (219, 190, 134)), (35, (150, 156, 88)), (42, (92, 138, 70)), (53, (58, 110, 66)), (62, (84, 112, 84)), (69, (150, 156, 140)), (76, (240, 245, 248)), (91, (250, 252, 254))]
X = [s[0] for s in stops]; col = np.stack([np.interp(L, X, [s[1][c] for s in stops]) for c in range(3)], -1)
def blob(la, lo, ra, ro): return np.exp(-(((lat - la) / ra) ** 2 + ((lon - lo) / ro) ** 2) ** 1.5)[..., None]
des, wet, ice = np.array((221, 192, 136.)), np.array((34, 100, 48.)), np.array((248, 251, 253.))
for b in (blob(23, 8, 8, 28), blob(23, 46, 9, 11), blob(-25, 132, 8, 14), blob(-24, 17, 6, 7), blob(-22, -69, 9, 4), blob(41, 98, 6, 14)): col = col * (1 - b) + des * b
for b in (blob(-4, -62, 9, 13), blob(0, 21, 6, 10), blob(1, 113, 8, 10), blob(33, -84, 9, 12), blob(27, 110, 8, 11), blob(20, 80, 8, 8) * .6, blob(-17, -48, 8, 8) * .5): col = col * (1 - b) + wet * b
for b in (blob(73, -41, 11, 17), ): col = col * (1 - b) + ice * b
col *= (.86 + .28 * n2)[..., None]
deep = np.array((20, 66, 122.)); shal = np.array((52, 134, 178.)); d = cv2.GaussianBlur(land, (0, 0), 13).astype(float)[..., None] / 255
sea = deep * (1 - np.clip(d * 2.2, 0, 1)) + shal * np.clip(d * 2.2, 0, 1); si = np.clip((np.abs(lat) - 78 + (n1 - .5) * 9) / 4, 0, 1)[..., None] * (lat > 0)[..., None]; sea = sea * (1 - si) + ice * .97 * si
m = cv2.GaussianBlur(land, (0, 0), .8).astype(float)[..., None] / 255; col = col * m + sea * (1 - m)
belt = .16 + .5 * np.exp(-((lat - 4) / 7) ** 2) + .42 * np.exp(-((np.abs(lat) - 56) / 11) ** 2) - .12 * np.exp(-((np.abs(lat) - 25) / 8) ** 2)
c = np.clip((n3 * .62 + n1 * .38 - .60 + belt * .22) * 7, 0, .9)[..., None]
def view(name, la0, lo0, S=720, clouds=1, tilt=0):
    q = S * 2; y, x = np.mgrid[0:q, 0:q]; x = (x + .5 - q / 2) / (q / 2 - 2); y = -(y + .5 - q / 2) / (q / 2 - 2); r = np.hypot(x, y); z = np.sqrt(np.clip(1 - r * r, 0, 1)); a = np.radians(la0)
    Y = y * np.cos(a) + z * np.sin(a); Z = z * np.cos(a) - y * np.sin(a); la = np.degrees(np.arcsin(np.clip(Y, -1, 1))); lo = np.degrees(np.arctan2(x, Z)) + lo0
    u = ((lo + 180) % 360 / 360 * W).astype('float32'); v = ((90 - la) / 180 * H).astype('float32'); s = lambda A: cv2.remap(A.astype('float32'), u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    o = s(col); k = s(c[..., 0])[..., None] * clouds; o = o * (1 - k) + 252 * k
    lim = z[..., None]; o = o * (.62 + .38 * np.clip(lim * 1.5, 0, 1)); f = np.clip(1 - lim, 0, 1) ** 2.6 * .75; o = o * (1 - f) + np.array((150, 205, 245.)) * f
    al = np.clip((1 - r) * (q / 2), 0, 1) * 255; im = np.dstack([o.clip(0, 255), al]).astype('uint8')
    Image.fromarray(im).resize((S, S), Image.LANCZOS).save(os.path.join(os.path.dirname(__file__), f'../../assets/course/scene/earth-{name}.webp'), quality=84, method=6)
view('atlantic', 0, -22, clouds=.85); view('small', 0, 10, 220, .8)
