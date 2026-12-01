import sys, os, numpy as np, skia
sys.path[:0] = ['/home/claude/lv_o03', '/home/claude/short', '/home/claude/guy']
os.chdir('/home/claude/lv_o03')
import kit as K
from PIL import Image
def render(MID, M2, DEEP, grid, cx=1450, galpha=22):
    s = skia.Surface(1920, 1080); c = s.getCanvas()
    sh = skia.GradientShader.MakeRadial(skia.Point(cx, 540), 1300, [K.C(MID), K.C(M2), K.C(DEEP)], [0, 0.5, 1])
    c.drawRect(skia.Rect(0, 0, 1920, 1080), skia.Paint(Shader=sh))
    for x in range(0, 1920, 96): c.drawLine(x, 0, x, 1080, K.SP(grid, 2, galpha))
    for y in range(0, 1080, 96): c.drawLine(0, y, 1920, y, K.SP(grid, 2, galpha))
    a = s.makeImageSnapshot().toarray()[:, :, :3][:, :, ::-1]
    return Image.fromarray(np.ascontiguousarray(a)).resize((1280, 720), Image.LANCZOS)
if __name__ == '__main__':
    old = render((28, 50, 128), (18, 32, 92), (10, 18, 58), (110, 140, 230))
    old.save('/home/claude/oldbg.png')
    I = np.asarray(Image.open('/home/claude/m/long/yt-stats-01-thumb.png').convert('RGB')).astype(int)
    B = np.asarray(old).astype(int)
    d = np.abs(I - B).max(axis=2)
    print(I.shape, 'exact<=2:', (d <= 2).mean(), 'corner', d[650:715, 400:700].max(), d[5:40, 600:800].max())
