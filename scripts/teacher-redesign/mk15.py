"""One topic, round 3 (owner 2026-12-02): every piece research says belongs, in three layouts.
Pieces: summary of strengths, weak spots and who needs support + quick fix or reteach verdict; where students fall;
comparison with other classes; trend; wrong ideas; groups; questions by accuracy; reteach material; one action each."""
a, b = {}, {}
exec(open('/home/claude/shots/mk13.py').read(), a)
exec(open('/home/claude/shots/mk14.py').read(), b)
page4, WRONG, QS, GROUPS, OUT = a['page4'], a['WRONG'], a['QS'], a['GROUPS'], a['OUT']
STU, CON, c, XN = b['STU'], b['CON'], b['c'], b['XN']

STU2 = [(n, v - 10) for n, v in STU]
COL = {'r': '#D9534F', 'y': '#E0A526', 'g': '#2E8B57'}
NR = sum(1 for n, v in STU2 if c(v) == 'r'); NY = sum(1 for n, v in STU2 if c(v) == 'y'); NG = len(STU2) - NR - NY
AVG = round(sum(v for n, v in STU2) / len(STU2))

X5 = '''
.ns .sum5{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:24px;align-items:start}
.ns .verdict{display:inline-block;font:800 12.5px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;border-radius:999px;padding:4px 11px;background:#FBE0DA;color:#A33B26;margin:0 0 8px}
.ns .sent{font:700 17px/1.5 var(--font-ui);color:var(--ink);margin:0}
.ns .sent b{font-weight:800}
.ns .kpis{display:grid;gap:10px}
.ns .kpi{border:1.5px solid var(--line);border-radius:14px;padding:10px 14px}
.ns .kpi small{display:block;font:800 11.5px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.ns .kpi b{font:900 22px var(--display);color:var(--ink)}.ns .kpi span{font:700 13px var(--font-ui);color:var(--muted);margin-left:6px}
.ns .spark{display:block;width:100%;height:auto;margin-top:4px}
.ns .q5{font:800 13px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--accent);margin:0 0 4px}
.ns .grid5{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:start}
.ns .g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.ns .g3 .gc{border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.ns .g3 .gc.r{background:#FFF4F1}.ns .g3 .gc.y{background:#FFFAEB}.ns .g3 .gc.g{background:#F2FAF5}
.ns .g3 .gc h3{font:800 15px var(--font-ui);margin:0}.ns .g3 .gc h3 small{font:700 12.5px var(--font-ui);color:var(--muted);margin-left:6px}
.ns .g3 .gc p{margin:0;font:700 13.5px/1.5 var(--font-ui);color:var(--ink)}
.ns .g3 .gc .btn2{align-self:flex-start;margin-top:4px}
.ns .rt5{display:flex;flex-wrap:wrap;gap:8px 18px;font:700 14px var(--font-ui);color:var(--muted)}.ns .rt5 a{color:var(--accent);font-weight:800}
.ns .secq{display:grid;grid-template-columns:220px minmax(0,1fr);gap:28px;padding:22px 0;border-top:1px solid var(--line)}
.ns .secq:first-of-type{border-top:0;padding-top:4px}
.ns .secq h2{font:900 20px/1.2 var(--display);margin:0}
.ns .secq .ac{margin-top:10px}
@media(max-width:900px){.ns .sum5,.ns .grid5,.ns .secq{grid-template-columns:minmax(0,1fr)}.ns .g3{grid-template-columns:minmax(0,1fr)}}
'''


def pg(title, body):
    return page4(title, body).replace('</style>', XN + X5 + '</style>', 1).replace('class="r3 r3-inner d5 lx yc ch as st9 gb rd ot"', 'class="r3 r3-inner d5 lx yc ch as st9 gb rd ot ns"')


def spark():
    pts = [41, 44, 47, 52]; w, h = 240, 60
    xy = ' '.join(f'{8 + i * (w - 16) / 3:.0f},{h - 8 - (v - 38) * (h - 16) / 16:.0f}' for i, v in enumerate(pts))
    return f'<svg class="spark" viewBox="0 0 {w} {h}"><polyline points="{xy}" fill="none" stroke="#0B1A33" stroke-width="2.5"/><circle cx="{w - 8}" cy="{h - 8 - (52 - 38) * (h - 16) / 16:.0f}" r="4" fill="#0B1A33"/></svg>'


SUMMARY = (f'<div class="sum5"><div><span class="verdict">Needs a reteach</span>'
           f'<p class="sent">The class knows <b>the bilayer</b> (78%) but is weak on <b>cholesterol</b> (37%) and <b>fluidity and temperature</b> (46%). '
           f'<b>{NR} students</b> need help. Below other classes by 9 points, so it is not just a hard topic.</p></div>'
           f'<div class="kpis"><div class="kpi"><small>Right this week</small><b>52%</b><span>other classes 61%</span></div>'
           f'<div class="kpi"><small>Last 4 weeks</small>{spark()}<span style="margin:0">41% &rarr; 52%, rising after last week&rsquo;s practice</span></div></div></div>')


def strip():
    dots = ''
    for i, (n, v) in enumerate(STU2):
        cls = 'hi' if i % 3 == 0 else 'lo' if i % 3 == 2 else ''
        dots += f'<span class="dot {cls}" style="left:{v}%;background:{COL[c(v)]}" title="{n}">{n.split()[0][:2]}</span>'
    zones = ('<span class="zone" style="left:0;width:50%;background:#FDF0EC"></span><span class="zone" style="left:50%;width:20%;background:#FFF8E1"></span>'
             '<span class="zone" style="left:70%;width:30%;background:#EEF8F1"></span>')
    axis = ''.join(f'<span class="ax" style="left:{x}%">{x}%</span>' for x in (0, 25, 50, 75, 100))
    return (f'<div class="strip">{zones}<span class="avg" style="left:{AVG}%"></span>{dots}{axis}</div>'
            f'<div class="zl"><span><i style="background:#D9534F"></i>{NR} need help</span><span><i style="background:#E0A526"></i>{NY} getting there</span><span><i style="background:#2E8B57"></i>{NG} have it</span>'
            f'<span><i style="background:#0B1A33;width:2px;height:12px;border-radius:0"></i>class {AVG}%</span><span>Click a dot for that student</span></div>')


GROUPS2 = [('Need help', 'under 50%', 'r', [n for n, v in STU2 if c(v) == 'r'], 'Assign practice'),
           ('Getting there', '50 to 69%', 'y', [n for n, v in STU2 if c(v) == 'y'], 'Assign practice'),
           ('Have it', '70% or more', 'g', [n for n, v in STU2 if c(v) == 'g'], 'Move them to 2.4')]


def groups3():
    return '<div class="g3">' + ''.join(f'<div class="gc {k}"><h3>{t}<small>{s} &middot; {len(l)}</small></h3><p>{", ".join(l)}</p><span class="btn2{" g" if k == "r" else ""}">{b}</span></div>' for t, s, k, l, b in GROUPS2) + '</div>'


def wrong5(open_first=True):
    out = ''
    for i, (t, n, who, q, l, w) in enumerate(WRONG):
        op = open_first and i == 0
        out += f'<div class="row1{" open" if op else ""}"><span class="ch"></span><b>{t}</b><span class="cnt">{n} students</span><span class="btn2">Assign to these {n}</span></div>'
        if op:
            out += (f'<div class="det"><p><span class="mt">Why it&rsquo;s wrong:</span> {w}</p><p><span class="mt">From:</span> picked {l} on &ldquo;{q}&rdquo;</p>'
                    f'<p><span class="mt">Who:</span> {who}</p><p><a class="lk2" href="#">Show this question on screen</a></p></div>')
    return out


def qs5(n=6):
    return ''.join(f'<div class="row1"><span class="ch"></span><b>{q}</b><span class="cnt" style="color:#B4412F">{w}% wrong</span><span class="cnt">most picked {l}</span></div>' for q, w, l, nn, tg in QS[:n])


RT5 = '<div class="rt5"><span>Reteach with:</span><a href="#">Notes: 2.3 Plasma Membrane</a><a href="#">Interactive lesson: Membrane fluidity</a><a href="#">Video, 8 min</a></div>'
TABS = lambda on: '<div class="tabs2" role="tablist" style="margin:0 0 14px">' + ''.join(f'<span class="{"on" if k == on else ""}">{k}</span>' for k in ['Wrong ideas', 'Students', 'Questions']) + '</div>'

# 1. Summary on top, then the class picture, then tabs for the details
p1 = (f'<div class="up stack"><section class="light">{SUMMARY}</section>'
      f'<section class="light"><h2>Where everyone is</h2>{strip()}</section>'
      f'<section class="light">{TABS("Wrong ideas")}{wrong5()}<div style="margin-top:14px">{RT5}</div></section></div>')
open(OUT + 'n5-1.html', 'w').write(pg('One topic 5.1', p1))
open(OUT + 'n5-1s.html', 'w').write(pg('One topic 5.1 students', p1.replace(f'{TABS("Wrong ideas")}{wrong5()}', f'{TABS("Students")}{groups3()}')))
open(OUT + 'n5-1q.html', 'w').write(pg('One topic 5.1 questions', p1.replace(f'{TABS("Wrong ideas")}{wrong5()}', f'{TABS("Questions")}{qs5()}')))

# 2. Dashboard: everything visible at once in cards, no tabs
p2 = (f'<div class="up stack"><section class="light">{SUMMARY}</section>'
      f'<div class="grid5"><section class="light"><h2>Where everyone is</h2>{strip()}</section><section class="light"><h2>Wrong ideas</h2>{wrong5(False)}</section></div>'
      f'<section class="light"><h2>Who needs what</h2>{groups3()}</section>'
      f'<div class="grid5"><section class="light"><h2>Most missed questions</h2>{qs5(4)}</section><section class="light"><h2>Reteach</h2>{RT5}</section></div></div>')
open(OUT + 'n5-2.html', 'w').write(pg('One topic 5.2', p2))

# 3. The teacher's questions as headings (IXL style), each answered with its piece and one action
def secq(h, sub, body):
    return f'<div class="secq"><div><p class="q5">{sub}</p><h2>{h}</h2></div><div>{body}</div></div>'


p3 = ('<div class="up"><section class="light">'
      + secq('How is the class doing?', '1', SUMMARY)
      + secq('Where is everyone?', '2', strip())
      + secq('What is going wrong?', '3', wrong5())
      + secq('Who needs what?', '4', groups3())
      + secq('Which questions?', '5', qs5(4))
      + secq('How do I reteach it?', '6', RT5)
      + '</section></div>')
open(OUT + 'n5-3.html', 'w').write(pg('One topic 5.3', p3))
print('ok5', NR, NY, NG, AVG)
