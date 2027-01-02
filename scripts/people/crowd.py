"""The crowd for assets/course/people/: every c?? render, 420 px tall, and the shirts' masks (where the green shirt is)."""
from PIL import Image; import numpy as np, glob, os, sys
O = '/home/claude/testaolivier10-del.github.io/assets/course/people/'; os.makedirs(O, exist_ok=True); n = []
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out/*-c[A-Z].png'))):
    k = os.path.basename(f)[:-4]; a = Image.open(f).convert('RGBA'); w = round(a.width * 420 / a.height)
    if k[-1] in 'MY':
        p = np.asarray(a).astype(int); m = ((p[..., 1] - np.maximum(p[..., 0], p[..., 2])) > 26) & (p[..., 3] > 90)
        L = np.where(m, 255, 0).astype('uint8'); I = Image.fromarray(np.dstack([L, L, L, L])).resize((w, 420), Image.LANCZOS); I.save(O + k.split('-')[0] + '-shirt.webp', quality=80, method=6)
    else: a.resize((w, 420), Image.LANCZOS).save(O + k + '.webp', quality=82, method=6)
    n.append(k)
print(len(n), n)
