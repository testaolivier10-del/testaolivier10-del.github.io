"""Three whole topic thumbnails for yt-apchem-02-sig-figs ("Significant Figures", AP Chemistry unit 1), built with the
thumbnail kit (thumblib.py = pipeline/thumbs/lib.py with this machine's font and browser paths). Background: the AP Chem
cobalt from thumbs/ref/apchem.png (radial #1d3a8a to #0a1230, faint grid). Art: the video's own drawings rendered alone
(thumbs/*.png: Nia from cast.py, the calculator, the 100 mL close view and the chain from glass.py) as white outlined
stickers with a cobalt glow. One yellow scope line. python3 thumbs.py"""
import sys, os
sys.path.insert(0, '/home/claude/lv_c02')
from thumblib import COURSE, render, sheet, page3, pill3, title3, scope, uri, outline_filter

c = COURSE['apchem']; A, D, M = c['accent'], c['deep'], c['mid']
HERE = '/home/claude/lv_c02/thumbs'
OUT = HERE + '/out'
YEL = '#ffd23f'
BG = (f'<div class=abs style="inset:0;background:radial-gradient(circle at 74% 50%,{M} 0%,#122564 46%,{D} 100%)"></div>'
      f'<div class=abs style="inset:0;opacity:.07;background:repeating-linear-gradient(90deg,{A} 0 2px,transparent 2px 64px),'
      f'repeating-linear-gradient(0deg,{A} 0 2px,transparent 2px 64px)"></div>')
HEAD = pill3(c, 'AP CHEM · UNIT 1') + title3([('Significant', 'w'), ('Figures', 'a')], c, y=132, size=96)
SC = scope('read it, count it, round it', y=372, size=46)
ST = outline_filter(c, 6)


def img(name, x, y, w, rot=0, f=ST, extra=''):
    return (f'<img src="{uri(HERE + "/" + name)}" class=abs style="left:{x}px;top:{y}px;width:{w}px;'
            f'transform:rotate({rot}deg);filter:{f};{extra}">')


def badge(x, y, html, size=84, rot=-4, bg='#fff', col=None):
    col = col or D
    return (f'<div class=abs style="left:{x}px;top:{y}px;transform:rotate({rot}deg);background:{bg};border-radius:22px;'
            f'padding:6px 26px 10px;white-space:nowrap;font-weight:900;font-size:{size}px;color:{col};letter-spacing:-1px;'
            f'box-shadow:0 0 40px {A},0 18px 30px rgba(0,0,0,.55)">{html}</div>')


designs, labels = {}, []
# 1 the calculator's ten digits cut down to the two she measured, Nia doubting it
designs['thumb-1'] = page3(BG + img('nia_doubt2_c.png', 560, 250, 430)
                           + img('calc2.png', 690, 34, 560, rot=3)
                           + img('chain_big.png', 940, 400, 320, rot=-4, f=outline_filter(c, 6) + ' brightness(1.15) saturate(1.2)')
                           + badge(985, 255, '19 <span style="font-size:46px;color:#2d4aa8">g/mL</span>', 78, -5)
                           + HEAD + SC, c)
labels.append('1  calculator digits struck to 19 g/mL, Nia doubtful')
# 2 the meniscus close view: certain digits and one estimated digit
designs['thumb-2'] = page3(BG + img('cyl.png', 600, 70, 330, rot=-3) + img('chain_ns.png', 960, 470, 250, rot=6)
                           + badge(900, 210, f'51.<span style="color:#e08a00">3</span> <span style="font-size:52px;color:#2d4aa8">mL</span>', 104, 4)
                           + HEAD + SC, c)
labels.append('2  cylinder close view, 51.3 mL with the estimated digit')
# 3 counting the digits of 0.04050: front zeros dim, the rest ticked, 4
Z = '#7d8bb8'
num = (f'<span style="color:{Z}">0.0</span>4<span style="color:{Z}"></span>05<span style="color:#e08a00">0</span>')
designs['thumb-3'] = page3(BG + img('nia_wide_c.png', 930, 250, 380)
                           + badge(600, 120, num, 120, -3)
                           + badge(640, 470, '4 <span style="font-size:46px">sig figs</span>', 92, 3, bg=YEL)
                           + HEAD + SC, c)
labels.append('3  counting 0.04050: 4 significant figures')

if __name__ == '__main__':
    render(designs, OUT)
    sheet(OUT, list(designs), labels, OUT + '/sheet.png')
    print('ok')
