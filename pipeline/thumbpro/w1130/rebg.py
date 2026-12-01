"""Swap a known rendered background under a thumbnail (difference matting with a small foreground palette)."""
import sys, numpy as np
sys.path.insert(0, '/home/claude/tools')
from PIL import Image
import oldbg
def rebg(src, out, newbg, old_acc, new_acc, old_deep=(10, 18, 58), new_deep=None, erase=()):
    I = np.asarray(Image.open(src).convert('RGB')).astype(float)
    B = np.asarray(oldbg.render((28, 50, 128), (18, 32, 92), (10, 18, 58), (110, 140, 230))).astype(float)
    N = np.asarray(newbg).astype(float)
    pal = [((255, 255, 255), (255, 255, 255)), ((0, 0, 0), (0, 0, 0)), (old_acc, new_acc), ((255, 210, 63), (255, 210, 63)),
           (old_deep, new_deep), ((236, 240, 255), (236, 240, 255))]
    best = np.full(I.shape[:2], 1e9); res = I.copy()
    exact = np.abs(I - B).max(axis=2) <= 3
    for F, F2 in pal:
        F = np.array(F, float); F2 = np.array(F2, float)
        den = F - B                                   # per pixel, per channel
        w = np.abs(den)
        a = ((I - B) * den).sum(axis=2) / np.maximum((den * den).sum(axis=2), 1e-6)   # least squares alpha
        a = np.clip(a, 0, 1)
        fit = a[..., None] * F + (1 - a[..., None]) * B
        err = np.abs(fit - I).max(axis=2)
        new = a[..., None] * F2 + (1 - a[..., None]) * N
        better = err < best
        best = np.where(better, err, best); res = np.where(better[..., None], new, res)
    ok = best <= 7
    outp = np.where(ok[..., None], res, I)
    outp = np.where(exact[..., None], N, outp)
    for (x0, y0, x1, y1) in erase: outp[y0:y1, x0:x1] = N[y0:y1, x0:x1]
    Image.fromarray(np.clip(outp, 0, 255).astype(np.uint8)).save(out)
    print('kept as art:', round(float((~ok & ~exact).mean()), 3))
