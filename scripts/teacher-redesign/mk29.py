"""Family progress report, round 1 (owner 2026-12-02). Phone first. A: what needs doing first. B: a short letter.
C: numbers and charts. All: English | Espanol, the teacher's note, everything the report shows today."""
OUT = '/home/claude/testaolivier10-del.github.io/teach/_mock/'
LINKS = ''.join(f'<link rel="stylesheet" href="../../assets/{p}">' for p in ['course/base.css', 'theme.css', 'fonts/fonts.css'])

CSS = '''
*{box-sizing:border-box;min-width:0}
body{--display:'Inter Display','Nunito',system-ui,sans-serif;--ui:'Nunito','Segoe UI',system-ui,sans-serif;margin:0;background:#F4F6F9;color:#0B1A33;font:600 16px/1.5 var(--ui)}
.top{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 20px;background:#fff;border-bottom:1px solid #E3E8EF}
.top b{font:900 18px var(--display);display:flex;align-items:center;gap:8px}.top b i{width:26px;height:26px;border-radius:7px;background:#0B1A33;color:#7FE3D6;display:grid;place-items:center;font-style:normal;font-size:18px}
.lang{display:flex;border:1.5px solid #E3E8EF;border-radius:999px;padding:3px;gap:2px}
.lang span{font:800 13px var(--ui);padding:5px 11px;border-radius:999px;color:#5B6678}.lang span.on{background:#0B1A33;color:#fff}
.wrap{max-width:760px;margin:0 auto;padding:22px 18px 40px}
.k{font:800 12.5px var(--ui);letter-spacing:.06em;text-transform:uppercase;color:#5B6678;margin:0 0 4px}
h1{font:900 34px/1.1 var(--display);margin:0 0 6px}
.sub{font:700 15px var(--ui);color:#5B6678;margin:0 0 18px}
.card{background:#fff;border:1.5px solid #E3E8EF;border-radius:18px;padding:18px 18px;margin:0 0 14px}
.card h2{font:900 20px/1.2 var(--display);margin:0 0 10px}
.note{background:#FFF8E1;border:1.5px solid #F3DD95;border-radius:18px;padding:16px 18px;margin:0 0 14px}
.note .who{display:flex;align-items:center;gap:10px;margin:0 0 6px;font:800 14px var(--ui);color:#6B4E00}
.note .who i{width:30px;height:30px;border-radius:50%;background:#F5C842;color:#0B1A33;display:grid;place-items:center;font:900 12px var(--ui);font-style:normal}
.note p{margin:0;font:700 16.5px/1.5 var(--ui)}
.mw{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;padding:12px 0;border-top:1px solid #EEF2F7}
.mw:first-of-type{border-top:0;padding-top:2px}
.mw b{font:800 16px var(--ui)}.mw small{display:block;font:700 13.5px var(--ui);color:#5B6678}
.tag{align-self:center;font:800 12.5px var(--ui);border-radius:999px;padding:3px 10px;white-space:nowrap}
.tag.r{background:#FBE0DA;color:#A33B26}.tag.y{background:#FFF3CF;color:#8A6300}.tag.g{background:#E3F4EA;color:#1F6B3A}.tag.n{background:#F1F4F8;color:#5B6678}
.un{display:grid;grid-template-columns:minmax(0,1fr) 110px 44px;gap:10px;align-items:center;font:700 14.5px var(--ui);margin:0 0 9px}
.un .tr{height:10px;border-radius:5px;background:#EEF2F7;overflow:hidden}.un .tr i{display:block;height:100%;border-radius:5px}
.un b{text-align:right}
.mut{font:700 13.5px/1.45 var(--ui);color:#5B6678;margin:8px 0 0}
.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 14px}
.tiles div{background:#fff;border:1.5px solid #E3E8EF;border-radius:16px;padding:14px}
.tiles b{display:block;font:900 26px var(--display)}.tiles span{font:700 13px/1.3 var(--ui);color:#5B6678}
table.as{width:100%;border-collapse:collapse;font:700 14.5px var(--ui)}
table.as th{text-align:left;font:800 11.5px var(--ui);letter-spacing:.05em;text-transform:uppercase;color:#5B6678;padding:6px 6px;border-bottom:1.5px solid #E3E8EF}
table.as td{padding:10px 6px;border-bottom:1px solid #EEF2F7;vertical-align:top}
table.as td small{display:block;color:#5B6678;font-weight:700;font-size:12.5px}
table.as .cm{display:block;margin-top:4px;font:700 13px var(--ui);color:#6B4E00}
.foot{font:700 13px/1.5 var(--ui);color:#5B6678;margin:18px 0 0}
.btns{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0 0}
.btn{border-radius:999px;padding:12px 18px;font:900 15px var(--ui);background:#0B1A33;color:#fff}.btn.w{background:#fff;color:#0B1A33;border:1.5px solid #0B1A33}
.lt p{margin:0 0 12px;font:700 17px/1.6 var(--ui)}
.lt h3{font:900 17px var(--display);margin:18px 0 6px}
.lt ul{margin:0 0 6px;padding-left:20px;font:700 16px/1.6 var(--ui)}
details.more{margin-top:6px}details.more summary{font:800 15px var(--ui);cursor:pointer;color:#0B1A33}
.chart{display:block;width:100%;height:auto}
@media(max-width:520px){table.as thead{display:none}table.as,table.as tbody,table.as tr{display:block}table.as tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:12px 0;border-bottom:1px solid #EEF2F7}table.as td{border:0;padding:0}table.as td:first-child{grid-column:1/3}table.as td:nth-child(3){text-align:right;font-weight:800}h1{font-size:28px}.tiles b{font-size:22px}.un{grid-template-columns:minmax(0,1fr) 80px 40px}table.as .hp{display:none}}
'''

UNITS = [('Unit 1: Chemistry of Life', 82, 'g'), ('Unit 2: Cell Structure and Function', 58, 'y'), ('Unit 3: Cellular Energetics', 0, 'n')]
COL = {'g': '#2E8B57', 'y': '#E0A526', 'r': '#D9534F', 'n': '#C9D1DC'}
AS = [('Unit 2 test', 'Unit test &middot; due Dec 4', 'Not started', 'n', '', ''),
      ('Cell organelles practice', 'Practice &middot; was due Nov 28', 'Missing', 'r', '', ''),
      ('Membrane transport review', 'Review &middot; due Dec 6', '13 of 20 answered', 'y', '', ''),
      ('Unit 1 free response', 'Free response &middot; was due Nov 14', 'Done', 'g', '3 / 4', 'Good use of the data. Next time, name the bond type.'),
      ('Water and carbon practice', 'Practice &middot; was due Nov 7', 'Done', 'g', '86%', '')]


def top():
    return '<div class="top"><b><i>+</i>LevlPrep</b><div class="lang"><span class="on">English</span><span>Espa&ntilde;ol</span></div></div>'


def head():
    return ('<p class="k">AP&reg; Biology &middot; progress report</p><h1>Sam T.</h1>'
            '<p class="sub">Ms. Rivera&rsquo;s Period 3 &middot; Dec 2, 2026 &middot; last studied Nov 30</p>')


NOTE = ('<div class="note"><p class="who"><i>MR</i>A note from Ms. Rivera</p>'
        '<p>Sam knows the cell parts well. The Unit 2 test is Thursday: 20 minutes a night on membrane transport would help most.</p></div>')


def units():
    return ''.join(f'<div class="un"><span>{t}</span><div class="tr"><i style="width:{v}%;background:{COL[k]}"></i></div><b>{"<small style=font-size:12px;color:#5B6678>Not yet</small>" if k == "n" else str(v) + "%"}</b></div>' for t, v, k in UNITS)


def astable():
    rows = ''.join(f'<tr><td><b>{t}</b><small>{d}</small>{f"<span class=cm>Teacher&rsquo;s comment: {c}</span>" if c else ""}</td><td><span class="tag {k}">{s}</span></td><td>{sc}</td></tr>' for t, d, s, k, sc, c in AS)
    return f'<table class="as"><thead><tr><th>Assignment</th><th>Status</th><th>Score</th></tr></thead><tbody>{rows}</tbody></table>'


def foot():
    return ('<p class="foot">From LevlPrep (levlprep.com). Every number comes from Sam&rsquo;s own work in this course and is what the teacher sees. This link stops working on Jan 1, 2027.</p>'
            '<div class="btns"><span class="btn">Print or save as PDF</span></div>')


def page(t, body):
    return f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{t}</title>{LINKS}<style>{CSS}</style></head><body>{top()}<div class="wrap">{body}</div></body></html>'


# ---------- A: what needs doing first
A = (head() + NOTE +
     '<div class="card"><h2>What needs doing</h2>'
     '<div class="mw"><div><b>Cell organelles practice</b><small>Was due Nov 28</small></div><span class="tag r">Missing</span></div>'
     '<div class="mw"><div><b>Unit 2 test</b><small>Due Thu, Dec 4</small></div><span class="tag n">Not started</span></div>'
     '<div class="mw"><div><b>Membrane transport review</b><small>Due Sat, Dec 6</small></div><span class="tag y">13 of 20 answered</span></div></div>'
     '<div class="card"><h2>How well Sam knows each unit</h2>' + units() +
     '<p class="mut">% of recent answers right, harder questions counting more. </p></div>'
     '<div class="card"><h2>All assignments</h2><p class="mut" style="margin:0 0 8px">2 of 5 done &middot; 1 missing</p>' + astable() + '</div>' + foot())
open(OUT + 'rp-a.html', 'w').write(page('Report A', A))

# ---------- B: a short letter
B = (head() + '<div class="card lt"><p>Here is how Sam is doing in AP&reg; Biology this week.</p>'
     '<h3>Needs doing now</h3><ul><li><b>Cell organelles practice</b> is missing (was due Nov 28).</li><li>The <b>Unit 2 test</b> is due Thursday, Dec 4.</li></ul>'
     '<h3>Going well</h3><ul><li>Unit 1, Chemistry of Life: 82% of answers right.</li><li>3 of 4 points on the Unit 1 free response.</li></ul>'
     '<h3>To work on</h3><ul><li>Unit 2, Cell Structure and Function: 58% right so far. Membrane transport is the hardest part.</li></ul></div>'
     + NOTE + '<div class="card"><details class="more" open><summary>Every assignment and unit</summary><div style="margin-top:12px">' + units() + '<div style="height:10px"></div>' + astable() + '</div></details></div>' + foot())
open(OUT + 'rp-b.html', 'w').write(page('Report B', B))

# ---------- C: numbers and charts
pts = [48, 55, 61, 67]
w, h = 600, 150
xy = ' '.join(f'{30 + i * (w - 60) / 3:.0f},{h - 22 - (v - 30) * (h - 40) / 60:.0f}' for i, v in enumerate(pts))
cav = ' '.join(f'{30 + i * (w - 60) / 3:.0f},{h - 22 - (v - 30) * (h - 40) / 60:.0f}' for i, v in enumerate([60, 62, 64, 66]))
chart = (f'<svg class="chart" viewBox="0 0 {w} {h}"><polyline points="{cav}" fill="none" stroke="#9AA5B4" stroke-width="2" stroke-dasharray="5 4"/><polyline points="{xy}" fill="none" stroke="#0B1A33" stroke-width="3"/>'
         + ''.join(f'<text x="{30 + i * (w - 60) / 3:.0f}" y="{h - 4}" text-anchor="middle" font-size="15" font-weight="700" fill="#5B6678">{d}</text><text x="{30 + i * (w - 60) / 3:.0f}" y="{h - 30 - (v - 30) * (h - 40) / 60:.0f}" text-anchor="middle" font-size="17" font-weight="800" fill="#0B1A33">{v}%</text>' for i, (d, v) in enumerate(zip(['Nov 11', 'Nov 18', 'Nov 25', 'Dec 2'], pts))) + '</svg>')
C = (head() + '<div class="tiles"><div><b>67%</b><span>of answers right this term</span></div><div><b>2 of 5</b><span>assignments done</span></div><div><b style="color:#B4412F">1</b><span>missing</span></div></div>'
     + NOTE + f'<div class="card"><h2>% right, week by week</h2>{chart}<p class="mut">Dashed line: the class average.</p></div>'
     '<div class="card"><h2>By unit</h2>' + units() + '<p class="mut">% of recent answers right, harder questions counting more.</p></div>'
     '<div class="card"><h2>Assignments</h2>' + astable() + '</div>' + foot())
open(OUT + 'rp-c.html', 'w').write(page('Report C', C))
print('ok-rp')
