"""Rebuild a long video thumbnail from its own build code with the course coloured background.
usage: relong.py <build dir> <thumbs script> <concept fn> <course> <out png> [keepnum]"""
import sys, os, re, types
bdir, script, fn, course, out = sys.argv[1:6]
keepnum = len(sys.argv) > 6
COURSES = {  # accent, bg centre, bg edge (claude/levlprep-thumbnail-standard.md)
    'nremt': ((63, 194, 169), (23, 79, 68), (8, 30, 26)),
    'ochem': ((156, 143, 224), (40, 28, 100), (14, 10, 38)),
    'apphys': ((235, 165, 50), (74, 52, 16), (16, 11, 4)),
    'apcalc': ((232, 80, 122), (88, 22, 44), (30, 8, 16)),
    'apstat': ((214, 120, 206), (84, 26, 80), (30, 9, 28)),
}
ACC, MIDC, DEEP = COURSES[course]
if os.path.islink('/home/claude/lv'): os.unlink('/home/claude/lv')
os.symlink(bdir, '/home/claude/lv'); os.chdir(bdir)
sys.path[:0] = ['/home/claude/lv', '/home/claude/short', '/home/claude/guy']
import skia, importlib.util
_sp = importlib.util.spec_from_file_location('hands', '/home/claude/guy/hands.py'); _h = importlib.util.module_from_spec(_sp); sys.modules['hands'] = _h; _sp.loader.exec_module(_h)
src = open(os.path.join(bdir, script)).read()
# drop the lines at the bottom that render all three concepts
src = re.sub(r'\n(if __name__ == "__main__":\n(    .*\n?)+|a\(\); b\(\); c_\(\).*|print\(.thumbs ok.\))\s*', '\n', src)
mod = types.ModuleType('thumbs_new'); mod.__file__ = script
sys.modules['thumbs_new'] = mod
exec(compile(src, script, 'exec'), mod.__dict__)
K = mod.K


def mixc(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def bg(c, cx=1400):
    sh = skia.GradientShader.MakeRadial(skia.Point(cx, 540), 1300, [K.C(MIDC), K.C(mixc(MIDC, DEEP, 0.55)), K.C(DEEP)], [0, 0.5, 1])
    c.drawRect(skia.Rect(0, 0, 1920, 1080), skia.Paint(Shader=sh))
    g = mixc(ACC, (255, 255, 255), 0.15)
    for x in range(0, 1920, 96): c.drawLine(x, 0, x, 1080, K.SP(g, 2, 20))
    for y in range(0, 1080, 96): c.drawLine(0, y, 1920, y, K.SP(g, 2, 20))


targets = [mod]
if hasattr(mod, 'TP'): targets.append(mod.TP)
for m in targets:
    m.ACC, m.DEEP, m.MID, m.bg = ACC, DEEP, MIDC, bg
    if not keepnum: m.num = lambda *a, **k: None
    real_save = m.save
mod.bg = bg
if not keepnum: mod.num = lambda *a, **k: None
getattr(mod, fn)()
name = {'a': 'a', 'b': 'b', 'c_': 'c'}[fn]
os.makedirs(os.path.dirname(out), exist_ok=True)
os.replace(f'/home/claude/lv/out/thumb_{name}.png', out)
print('wrote', out)
