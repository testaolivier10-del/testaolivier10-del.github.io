"""Live round 3 (owner 2026-12-02): A approved; results made less boring. New class recap on the projector after the last
question (class only, no names), and a livelier results page for the teacher."""
ns = {}
exec(open('/home/claude/shots/mk23.py').read(), ns)
lv, W, OUT, framed, RES = ns['lv'], ns['W'], ns['OUT'], ns['framed'], ns['RES']

COL = lambda v: '#2E8B57' if v >= 70 else '#E0A526' if v >= 50 else '#D9534F'
SCORES = [(b or a) for q, a, b in RES]
AVG = round(sum(SCORES) / len(SCORES))
SHORT = ['Cholesterol at 15 &deg;C', 'Bilayer as a barrier', 'Fastest to cross', 'Unsaturated fats in the cold',
         'What glycoproteins do', 'Fluid mosaic model', 'Where the tails are', 'Less fluid membrane']


def ring(v, size=220, stroke=20, color='#7FE3D6', track='rgba(255,255,255,.15)', label='#fff', sub='of answers right', subc='rgba(255,255,255,.75)'):
    r = (size - stroke) / 2; c = 2 * 3.14159 * r
    return (f'<svg viewBox="0 0 {size} {size}" width="{size}" height="{size}" style="display:block"><circle cx="{size / 2}" cy="{size / 2}" r="{r}" fill="none" stroke="{track}" stroke-width="{stroke}"/>'
            f'<circle cx="{size / 2}" cy="{size / 2}" r="{r}" fill="none" stroke="{color}" stroke-width="{stroke}" stroke-linecap="round" stroke-dasharray="{c * v / 100:.1f} {c:.1f}" transform="rotate(-90 {size / 2} {size / 2})"/>'
            f'<text x="50%" y="50%" text-anchor="middle" dy="8" font-family="Inter Display,Nunito,sans-serif" font-weight="900" font-size="{size * .25:.0f}" fill="{label}">{v}%</text>'
            f'<text x="50%" y="50%" text-anchor="middle" dy="{size * .2:.0f}" font-family="Nunito,sans-serif" font-weight="800" font-size="{size * .065:.0f}" fill="{subc}">{sub}</text></svg>')


# ---------- class recap on the projector
RC = '''
.rc{background:#0B1A33;color:#fff;min-height:calc(100vh - 56px);padding:40px 28px}
.rc .in{max-width:1120px;margin:0 auto}
.rc h1{font:900 44px/1.1 var(--display);margin:0 0 30px;text-align:center}
.rc .row{display:grid;grid-template-columns:260px minmax(0,1fr);gap:48px;align-items:center;justify-content:center;margin:0 0 34px}
.rc .facts{display:grid;gap:18px}
.rc .f{display:grid;grid-template-columns:200px minmax(0,1fr);gap:16px;align-items:baseline}
.rc .f b{font:900 34px var(--display);color:#F5C842;min-width:130px}
.rc .f span{font:800 20px/1.35 var(--font-ui);color:rgba(255,255,255,.9)}
.rc .tiles{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:10px}
.rc .t{border-radius:14px;padding:12px 10px;text-align:center;background:rgba(255,255,255,.06)}
.rc .t small{display:block;font:800 13px var(--font-ui);color:rgba(255,255,255,.6)}
.rc .t b{display:block;font:900 24px var(--display)}
.rc .t i{display:block;height:6px;border-radius:3px;margin-top:8px}
.rc .lab{font:800 13px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.6);margin:0 0 10px}
.rc .end{display:flex;justify-content:center;margin-top:30px}
'''
tiles = ''.join(f'<div class="t"><small>Q{i + 1}</small><b>{s}%</b><i style="background:{COL(s)}"></i></div>' for i, s in enumerate(SCORES))
recap = (f'<style>{RC}</style>{ns["top"]()}<div class="rc"><div class="in"><h1>Nice work, Period 3</h1>'
         f'<div class="row">{ring(AVG, 240)}<div class="facts">'
         '<div class="f"><b>+7</b><span>points better than your last live (64%)</span></div>'
         '<div class="f"><b>39 &rarr; 78%</b><span>on question 1 after you talked it over</span></div>'
         '<div class="f"><b>18 of 18</b><span>answered every question</span></div></div></div>'
         f'<p class="lab">Question by question</p><div class="tiles">{tiles}</div>'
         '<div class="end"><span class="go">Finish</span></div></div></div>')
open(OUT + 'lv-recap.html', 'w').write(lv('Class recap', recap))

# ---------- teacher results page
XR3 = '''
.ns .sum12{display:grid;grid-template-columns:180px minmax(0,1fr);gap:32px;align-items:center}
.ns .facts12{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.ns .fc{border-radius:14px;background:#F6F8FB;padding:14px 16px}
.ns .fc b{display:block;font:900 26px var(--display);color:var(--ink)}
.ns .fc span{font:700 14px/1.4 var(--font-ui);color:var(--muted)}
.ns .h12{font:900 21px/1.2 var(--display);margin:0 0 14px;color:var(--ink)}
.ns .tl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.ns .tl .t{border:1.5px solid var(--line);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:4px;position:relative;overflow:hidden}
.ns .tl .t:before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px}
.ns .tl .t.g:before{background:#2E8B57}.ns .tl .t.y:before{background:#E0A526}.ns .tl .t.r:before{background:#D9534F}
.ns .tl small{font:800 12.5px var(--font-ui);color:var(--muted)}
.ns .tl b{font:900 28px var(--display);color:var(--ink)}
.ns .tl span{font:700 14px/1.35 var(--font-ui);color:var(--ink)}
.ns .tl em{font-style:normal;align-self:flex-start;font:800 12px var(--font-ui);color:#1F6B3A;background:#E3F4EA;border-radius:999px;padding:2px 9px;margin-top:4px}
.ns .np{display:grid;gap:0}
.ns .np .r{display:grid;grid-template-columns:minmax(0,1fr) 180px 60px;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line);font:700 15.5px var(--font-ui);color:var(--ink)}
.ns .np .r:first-child{border-top:0}
.ns .np .r .br{height:12px;border-radius:6px;background:#EEF2F7;overflow:hidden}.ns .np .r .br i{display:block;height:100%;border-radius:6px}
.ns .np .r b{text-align:right}
.ns .hr12{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 6px}
@media(max-width:900px){.ns .sum12{grid-template-columns:minmax(0,1fr);justify-items:center}.ns .facts12{grid-template-columns:minmax(0,1fr);width:100%}.ns .tl{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.ns .np .r{grid-template-columns:minmax(0,1fr) 48px}.ns .np .r .br{grid-column:1/3;grid-row:2}}
'''
k = lambda v: 'g' if v >= 70 else 'y' if v >= 50 else 'r'
tl = ''.join(f'<div class="t {k(s)}"><small>Question {i + 1}</small><b>{s}%</b><span>{SHORT[i]}</span>{f"<em>up from {a}%</em>" if b else ""}</div>'
             for i, ((q, a, b), s) in enumerate(zip(RES, SCORES)))
weak = [(i, q, s) for i, ((q, a, b), s) in enumerate(zip(RES, SCORES)) if s < 70]
np_ = ''.join(f'<div class="r"><span>{i + 1}. {q}</span><div class="br"><i style="width:{s}%;background:{COL(s)}"></i></div><b>{s}%</b></div>' for i, q, s in weak)
body = ('<div class="up stack">'
        '<section class="light"><div class="sum12">' + ring(AVG, 170, 16, '#2E8B57', '#EEF2F7', '#0B1A33', 'right', '#5B6678') +
        '<div class="facts12"><div class="fc"><b>+7 points</b><span>better than your last live (64%, Nov 28)</span></div>'
        '<div class="fc"><b>39 &rarr; 78%</b><span>question 1, after talking it over</span></div>'
        '<div class="fc"><b>18 of 18</b><span>students answered every question</span></div></div></div></section>'
        f'<section class="light"><h2 class="h12">Question by question</h2><div class="tl">{tl}</div></section>'
        f'<section class="light"><div class="hr12"><h2 class="h12" style="margin:0">Needs more practice</h2><span class="btn2 g">Assign practice on these {len(weak)} to Period 3</span></div><div class="np">{np_}</div></section>'
        '</div>')
open(OUT + 'lv-end2.html', 'w').write(framed('Live results', body).replace('</style>', XR3 + '</style>', 1).replace('<h1 class="deck">Live in class</h1>', '<h1 class="deck">Today&rsquo;s live: 8 questions</h1>'))
print('ok-r3', AVG)
