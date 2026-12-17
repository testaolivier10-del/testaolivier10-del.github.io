"""Readiness (was AP skills), Period 3, Wed Dec 2: three layouts on the approved teacher page style."""
src = open('/home/claude/shots/mk11.py').read()
ns = {}
exec(src.split("BAND = band()")[0], ns)
HEAD, FOOT, A, OUT, EXTRA, X, X9, XG, XR, NAVS, S = (ns[k] for k in ['HEAD', 'FOOT', 'A', 'OUT', 'EXTRA', 'X', 'X9', 'XG', 'XR', 'NAVS', 'S'])

SK = [('1', 'Concept Explanation', 71, 68), ('2', 'Visual Representations', 64, 63), ('3', 'Questions and Methods', 52, 58),
      ('4', 'Representing and Describing Data', 68, 66), ('5', 'Statistical Tests and Data Analysis', 47, 55), ('6', 'Argumentation', 58, 60)]
DIST = [(1, 0), (2, 4), (3, 6), (4, 5), (5, 3)]
TREND = [('Oct 21', 39), ('Oct 28', 44), ('Nov 4', 50), ('Nov 11', 56), ('Nov 18', 61), ('Nov 25', 61), ('Dec 2', 67)]
CLOSE = [('Mia R.', 2, 3, 'Statistical Tests, Argumentation'), ('Omar F.', 2, 3, 'Questions and Methods'), ('Eli H.', 3, 4, 'Statistical Tests'),
         ('Leo W.', 3, 4, 'Argumentation'), ('Priya K.', 4, 5, 'Statistical Tests')]
BAND5 = {'Ben A.': 2, 'Zoe N.': 2, 'Lucas D.': 2, 'Grace Y.': 2, 'Omar F.': 2, 'Mia R.': 2, 'Jordan P.': 3, 'Eli H.': 3, 'Leo W.': 3, 'Ava M.': 3, 'Kai S.': 3,
         'Sam T.': 3, 'Priya K.': 4, 'Theo B.': 4, 'Marcus O.': 4, 'Rosa G.': 5, 'Dev L.': 5, 'Nora C.': 5}
DIST = [(k, sum(1 for v in BAND5.values() if v == k)) for k in range(1, 6)]

XRD = '''
.rd .band.tm-sb .hwrap{padding-bottom:96px}
.rd h2{font:900 21px var(--display);letter-spacing:-.02em;margin:0 0 6px;color:var(--ink)}
.rd .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:start}
.rd .stack{display:grid;gap:20px}
.rd .mut{font:700 13.5px var(--font-ui);color:var(--muted);margin:4px 0 0}
.rd .big{font:900 40px/1 var(--display);letter-spacing:-.03em;color:var(--ink);margin:6px 0 2px}
.rd .big small{font:800 16px var(--font-ui);color:var(--muted);letter-spacing:0;margin-left:8px}
.rd .dist{display:flex;height:44px;border-radius:12px;overflow:hidden;margin:14px 0 8px}
.rd .dist span{display:grid;place-items:center;font:900 14px var(--font-ui);color:#fff}
.rd .dl{display:flex;gap:16px;flex-wrap:wrap;font:700 12.5px var(--font-ui);color:var(--muted)}
.rd .dl i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:5px}
.rd .cr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.rd .cr:first-of-type{border-top:0}
.rd .cr b{font:800 15px var(--font-ui);color:var(--ink)}.rd .cr .st{font:800 13.5px var(--font-ui);color:var(--muted);margin-left:8px}
.rd .cr .st em{font-style:normal;color:#1F6B3A}
.rd .cr small{display:block;font:700 13px var(--font-ui);color:var(--muted);margin-top:2px}
.rd .btn2{border:1.5px solid var(--line);border-radius:10px;padding:7px 12px;font:800 14px var(--font-ui);color:var(--ink);white-space:nowrap;background:var(--white)}
.rd .btn2.g{background:var(--chan);border-color:var(--chan);color:var(--on-chan)}
.rd .sk{display:grid;grid-template-columns:minmax(0,1fr) 220px 52px auto;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.rd .sk:first-of-type{border-top:0}
.rd .sk b{font:800 15px var(--font-ui);color:var(--ink)}.rd .sk small{display:block;font:700 12.5px var(--font-ui);color:var(--muted);margin-top:2px}
.rd .sk .tr{position:relative;height:10px;border-radius:99px;background:#EEF2F7}.rd .sk .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:99px}
.rd .sk .tr em{position:absolute;top:-4px;width:2px;height:18px;background:#0B1A33}
.rd .sk .v{font:900 15px var(--font-ui);text-align:right}
.rd .ck{display:flex;gap:14px;flex-wrap:wrap;margin:0 0 6px;font:700 12.5px var(--font-ui);color:var(--muted)}
.rd .ck i{display:inline-block;vertical-align:-1px;margin-right:5px}
.rd .flag{background:#FFF8E6;border:1px solid #F2D58A;border-radius:14px;padding:12px 16px;font:700 14px var(--font-ui);color:#6B4A00;margin:0 0 16px}
.rd .seg{display:inline-flex;border:1.5px solid var(--line);border-radius:12px;padding:3px;background:#F4F6F9}
.rd .seg span{padding:6px 14px;border-radius:9px;font:800 14px var(--font-ui);color:var(--muted)}
.rd .seg span.on{background:var(--white);color:var(--ink);box-shadow:0 1px 3px rgba(11,26,51,.18)}
.rd .bnd{display:inline-grid;place-items:center;width:34px;height:30px;border-radius:8px;font:900 14px var(--font-ui);color:#fff}
@media(max-width:900px){.rd .two{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.rd .sk{grid-template-columns:minmax(0,1fr) 46px}.rd .sk .tr{grid-column:1/3;grid-row:2}.rd .sk .btn2{grid-column:1/3;justify-self:start}.rd .cr{grid-template-columns:minmax(0,1fr)}.rd .cr .btn2{justify-self:start}}
'''
BC = {1: '#B4412F', 2: '#E07A5F', 3: '#E0A526', 4: '#5FA777', 5: '#1F6B3A'}


def band():
    return '''<section class="band short tm-sb"><div class="hwrap"><div>
<nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Students</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Exam readiness</span></nav>
<p class="issue">AP&reg; Biology &middot; Period 3 <i></i></p><h1 class="deck">Exam readiness</h1>
<p class="lede">If the AP&reg; Exam were today, from Units 1 to 4. An estimate, not a College Board score.</p></div></div></section>'''


TABS = '<div class="tabs2" role="tablist" style="margin:0 0 16px"><span>List</span><span>Gradebook</span><span class="on">Exam readiness</span></div>'


def page(title, body):
    h = HEAD.format(title=title, A=A, extra=EXTRA + X + X9 + XG + XR + XRD).replace('<main class="r3 r3-home d5 lx" data-cover="site">',
        NAVS.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch as st9 gb rd" data-cover="apbio">' + '<div class="lvt-demo' + NAVS.split('<div class="lvt-demo')[1])
    return h + band() + '<div class="hwrap">' + body + '</div><div style="height:80px"></div>' + FOOT.format(A=A, script='')


def dist():
    t = sum(n for k, n in DIST)
    bar = ''.join(f'<span style="width:{n / t * 100:.1f}%;background:{BC[k]}">{n}</span>' for k, n in DIST if n)
    key = ''.join(f'<span><i style="background:{BC[k]}"></i>{k}</span>' for k, n in DIST)
    return f'<div class="dist">{bar}</div><div class="dl">{key}<span>students likely to get each score</span></div>'


def trend(w=520, h=170):
    l, r, t, b = 42, 30, 14, 28
    xs = lambda i: l + i * (w - l - r) / (len(TREND) - 1)
    ys = lambda v: t + (100 - v) * (h - t - b) / 100
    g = ''.join(f'<line x1="{l}" x2="{w - r}" y1="{ys(v)}" y2="{ys(v)}" stroke="#EEF2F7"/><text x="{l - 8}" y="{ys(v) + 4}" text-anchor="end" font-size="11" font-weight="700" fill="#6B7689">{v}%</text>' for v in (0, 50, 100))
    xl = ''.join(f'<text x="{xs(i)}" y="{h - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="#6B7689">{d}</text>' for i, (d, v) in enumerate(TREND) if i % 2 == 0)
    pts = ' '.join(f'{xs(i):.1f},{ys(v):.1f}' for i, (d, v) in enumerate(TREND))
    goal = f'<line x1="{l}" x2="{w - r}" y1="{ys(80)}" y2="{ys(80)}" stroke="#1F6B3A" stroke-dasharray="4 4"/><text x="{w - r}" y="{ys(80) - 6}" text-anchor="end" font-size="11.5" font-weight="800" fill="#1F6B3A">your goal 80% by May</text>'
    return (f'<svg viewBox="0 0 {w} {h}" style="display:block;width:100%;height:auto" role="img" aria-label="Share of the class likely to get a 3 or higher, rising from 39% to 67%">{g}{xl}{goal}'
            f'<polyline points="{pts}" fill="none" stroke="#0B1A33" stroke-width="3"/><circle cx="{xs(6)}" cy="{ys(67)}" r="5" fill="#0B1A33"/>'
            f'<text x="{xs(6) - 8}" y="{ys(67) + 18}" text-anchor="end" font-size="12.5" font-weight="900" fill="#0B1A33">67%</text></svg>')


def close():
    return ''.join(f'<div class="cr"><div><b>{n}</b><span class="st">likely {a}, close to <em>{b}</em></span><small>Weakest skill: {w}</small></div><span class="btn2">Assign practice</span></div>' for n, a, b, w in CLOSE)


def skc(v):
    return '#2E8B57' if v >= 80 else '#E0A526' if v >= 60 else '#D9534F'


def skills(sortw=True):
    rows = sorted(SK, key=lambda x: x[2]) if sortw else SK
    return ('<div class="ck"><span><i style="width:14px;height:8px;background:#E0A526;border-radius:4px"></i>Period 3</span><span><i style="width:2px;height:12px;background:#0B1A33"></i>All LevlPrep AP&reg; Biology students</span></div>'
            + ''.join(f'<div class="sk"><div><b>{n}. {t}</b><small>{"below" if v < a else "above"} other classes by {abs(v - a)} point{"" if abs(v - a) == 1 else "s"}</small></div><div class="tr"><i style="width:{v}%;background:{skc(v)}"></i><em style="left:{a}%"></em></div><span class="v">{v}%</span><span class="btn2">Assign practice</span></div>' for n, t, v, a in rows))


SUMTOP = (f'<section class="light"><div class="two"><div><h2>Likely AP&reg; scores</h2><p class="big">12 of 18<small>likely 3 or higher</small></p>{dist()}</div>'
          f'<div><h2>3 or higher, week by week</h2>{trend()}</div></div></section>')

# 1. One page: the exam picture, who is close, which skills to teach
p1 = (f'<div class="up stack"><section class="light">{TABS}<div class="two"><div><h2>Likely AP&reg; scores</h2><p class="big">12 of 18<small>likely 3 or higher</small></p>{dist()}</div>'
      f'<div><h2>3 or higher, week by week</h2>{trend()}</div></div></section>'
      f'<section class="light"><h2>Close to the next score</h2><p class="mut" style="margin:0 0 8px">A little practice on their weakest skill could move them up.</p>{close()}</section>'
      f'<section class="light"><h2>AP&reg; skills, weakest first</h2>{skills()}</section></div>')
open(OUT + 'rd-1.html', 'w').write(page('Readiness 1', p1))


# 2. Skills by student grid, like the gradebook
def grid():
    import random
    random.seed(9)
    th = ''.join(f'<th><span class="t">{n}. {t}</span><span class="d">class {v}%</span></th>' for n, t, v, a in SK)
    order = sorted(S, key=lambda s: (BAND5[s[0]], s[4]))
    rows = ''
    for s in order:
        n = s[0]
        cells = ''.join(f'<td class="f"><span class="fc {"g" if x >= 80 else "y" if x >= 60 else "r"}">{x}%</span></td>' for x in [max(10, min(99, s[4] + (v - 62) + random.randint(-12, 12))) for _, _, v, _ in SK])
        rows += f'<tr><td class="nm"><a href="#">{n}</a></td><td class="av"><span class="bnd" style="background:{BC[BAND5[n]]}">{BAND5[n]}</span></td>{cells}</tr>'
    return (f'<div class="gwrap fr"><table class="gt"><thead><tr><th class="nm">Student</th><th class="av sorted">Likely<span class="d">score</span></th>{th}</tr></thead>'
            f'<tbody><tr class="ca"><td class="nm">All LevlPrep</td><td class="av">&ndash;</td>{"".join(f"<td>{a}%</td>" for _, _, _, a in SK)}</tr>{rows}</tbody></table></div>')


p2 = (f'<div class="up stack">{SUMTOP.replace("<section class=\"light\">", "<section class=\"light\">" + TABS, 1)}'
      f'<section class="light"><div class="tools"><h2 style="margin:0">Skills by student</h2><span class="sortl">Sort<b>Likely score, lowest first</b></span></div>{grid()}</section></div>')
open(OUT + 'rd-2.html', 'w').write(page('Readiness 2', p2))

# 3. Plan style: one goal, then three suggested moves
p3 = (f'<div class="up stack"><section class="light">{TABS}<div class="flag">Goal: 80% of Period 3 likely to get a 3 or higher by May. Now 67%, up from 39% in October. <b>3 more students</b> reach the goal.</div>'
      f'<div class="two"><div><h2>Likely AP&reg; scores</h2>{dist()}</div><div><h2>3 or higher, week by week</h2>{trend()}</div></div></section>'
      f'<section class="light"><h2>This week, the moves that help most</h2>'
      f'<div class="cr"><div><b>1. Reteach Statistical Tests and Data Analysis</b><small>Class 47%, 8 points below other classes; the weakest skill for 3 of the 5 students close to the next score.</small></div><span class="btn2 g">Assign practice to the class</span></div>'
      f'<div class="cr"><div><b>2. Help the 2 students close to a 3</b><small>Mia R. and Omar F.: one targeted set each on their weakest skill.</small></div><span class="btn2">Assign to Mia and Omar</span></div>'
      f'<div class="cr"><div><b>3. Practice Questions and Methods</b><small>Class 52%, 6 points below other classes.</small></div><span class="btn2">Assign practice</span></div></section>'
      f'<section class="light"><h2>All skills</h2>{skills()}</section></div>')
open(OUT + 'rd-3.html', 'w').write(page('Readiness 3', p3))
print('ok', DIST)
