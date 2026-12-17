"""Class home: three layouts on the site's real CSS (Period 3, AP Biology, the same Wednesday)."""
ns = {}
exec(open('/home/claude/shots/mk.py').read().split("# ---------- A:")[0], ns)
HEAD, FOOT, A, OUT = ns['HEAD'], ns['FOOT'], ns['A'], ns['OUT']
EXTRA_YC = open('/home/claude/shots/mk3.py').read().split("EXTRA = '''")[1].split("'''")[0]

NEEDS = [
    ('5 students haven&rsquo;t started Unit 4 practice, due tomorrow', [('See who', 0), ('Copy their names', 1)]),
    ('7 free responses to score', [('Score them', 1)]),
    ('2 students missed the Unit 3 test', [('See who', 0)]),
    ('The class is stuck on 2.3 Plasma Membrane', [('See the questions', 0), ('Assign practice', 1)]),
]
WORK = [  # title, due, done, started, not started, kind
    ('Unit 3 timed quiz', 'due today', 14, 1, 3, 'Practice &middot; 10 questions &middot; timed'),
    ('Unit 4 practice: signal transduction', 'due tomorrow', 6, 7, 5, 'Practice &middot; 20 questions'),
    ('Free response: heat and beet membranes', 'due Fri, Dec 4', 11, 0, 7, 'Free response &middot; 9 points'),
    ('Master signal transduction', 'due Mon, Dec 7', 4, 9, 5, 'Mastery &middot; 60% goal'),
]
STUDENTS = [('LD', 'Lucas D.', '1 assignment missing &middot; 4% in Unit 4'), ('PK', 'Priya K.', '1 assignment missing'),
            ('JP', 'Jordan P.', 'No activity in 9 days')]
UNITS = [('Unit 1', 'Chemistry of Life', 57, '1.6 Nucleic Acids'), ('Unit 2', 'Cell Structure and Function', 62, '2.3 Plasma Membrane'),
         ('Unit 3', 'Cellular Energetics', 83, '3.6 Cellular Respiration'), ('Unit 4', 'Cell Communication and Cell Cycle', 24, '4.3 Signal Transduction Pathways')]
LATER = ['Unit 6', 'Unit 5', 'Unit 7', 'Unit 8']

EXTRA = EXTRA_YC + '''
.ch .band.tm-sb .hwrap{padding-bottom:96px}
.ch .lvt-demo .btn-chan{background:none;color:var(--ink);text-decoration:underline;padding:0;font:700 14px var(--font-ui)}
.ch .codeline{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:14px 0 0;color:rgba(255,255,255,.8);font:700 14.5px var(--font-ui)}
.ch .codeline b{font:600 17px var(--font-mono);letter-spacing:.1em;color:#fff}
.ch .codeline a{color:var(--bac);font-weight:800}
.ch .needs .nrow{padding:12px 0}
.ch .cardh{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 0 10px}
.ch .cardh p{margin:0}
.ch .cardh a{font:800 14px var(--font-ui)}
.ch .wk{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:16px;align-items:center;padding:12px 0;border-top:1px solid var(--line);text-decoration:none;color:var(--ink)}
.ch .wk:first-of-type{border-top:0}
.ch .wk b{display:block;font-size:15.5px}.ch .wk small{color:var(--muted);font-size:13px}
.ch .wk .duec{font:800 12.5px var(--font-ui);color:var(--muted)}
.ch .wk .duec.soon{color:#B4412F}
.ch .stu{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}
.ch .stu:first-of-type{border-top:0}
.ch .stu .av{width:36px;height:36px;border-radius:50%;background:#FBE9E4;color:#A33B26;display:grid;place-items:center;font:900 13px var(--font-ui);flex:none}
.ch .stu b{display:block;font-size:15px}.ch .stu small{color:var(--muted);font-size:13px}
.ch .urow{display:grid;grid-template-columns:200px minmax(0,1fr) 54px;gap:14px;align-items:center;padding:8px 0}
.ch .urow b{display:block;font-size:15px}.ch .urow small{color:var(--muted);font-size:12.5px}
.ch .urow .ub{height:10px;border-radius:99px;background:#EEF2F7;overflow:hidden}.ch .urow .ub i{display:block;height:100%;background:var(--accent)}
.ch .urow .v{font:900 15px var(--font-ui);text-align:right}
.ch .urow.now{border-left:3px solid var(--accent);padding-left:10px;margin-left:-13px}
.ch .weak{font:700 12.5px var(--font-ui);color:#B4412F;margin-top:3px;display:block}
.ch .weak a{color:inherit}
.ch .later{color:var(--muted);font-size:13.5px;margin:10px 0 0}
.ch .post{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.ch .lastpost{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:var(--ctint);font-size:14px;color:var(--ink)}
.ch .lastpost small{display:block;color:var(--muted);font-size:12.5px;margin-top:4px}
.ch .grid2{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:20px;align-items:start}
.ch .stack{display:grid;gap:20px}
.ch .wcards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.ch .wc{background:var(--white);border:1px solid var(--line);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;text-decoration:none;color:var(--ink)}
.ch .wc b{font-size:15px;line-height:1.25}
.ch .chips{display:flex;flex-wrap:wrap;gap:10px}
.ch .schip{display:flex;gap:10px;align-items:center;background:var(--white);border:1px solid var(--line);border-radius:14px;padding:10px 14px}
.ch .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.ch .stat{background:var(--white);border:1px solid var(--line);border-radius:18px;padding:16px 18px;box-shadow:0 18px 40px -34px rgba(11,26,51,.45)}
.ch .stat b{display:block;font:900 30px/1 var(--display);letter-spacing:-.03em;color:var(--ink)}
.ch .stat span{display:block;color:var(--muted);font-size:13.5px;margin-top:6px}
.ch .stat em{font-style:normal;font:800 12.5px var(--font-ui)}
.ch .stat em.up{color:#2E7D4F}.ch .stat em.dn{color:#B4412F}
@media(max-width:1000px){.ch .grid2{grid-template-columns:minmax(0,1fr)}.ch .wcards,.ch .stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.ch .wk{grid-template-columns:minmax(0,1fr)}.ch .urow{grid-template-columns:minmax(0,1fr) 44px}.ch .urow .ub{grid-column:1/-1;grid-row:2}.ch .wcards{grid-template-columns:minmax(0,1fr)}.ch .stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ch .stat{padding:12px 14px}.ch .stat b{font-size:24px}}
'''

NAV = '''<div class="course-nav"><nav class="course-nav__inner" aria-label="Period 3 sections"><a href="#" class="course-nav__link active" aria-current="page">Class</a><a href="#" class="course-nav__link">Assignments</a><a href="#" class="course-nav__link">Students</a><a href="#" class="course-nav__link">Live</a><a href="#" class="course-nav__link">Settings</a><a href="#" class="course-nav__link tm-navcta">+ Assign</a></nav></div>
<div class="lvt-demo lvt-trial" role="note"><div class="hwrap"><p><b>Free trial: 21 days left.</b> Your students have every Premium feature until Wed, Dec 23. After that, Class Premium keeps you assigning.</p><a class="btn-chan" href="#">Get Class Premium</a></div></div>'''

BAND = '''<section class="band short tm-sb"><div class="hwrap"><div>
<nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Period 3</span></nav>
<p class="issue">AP&reg; Biology &middot; teacher <i></i></p><h1 class="deck">Period 3</h1>
<p class="lede">18 students &middot; now teaching Unit 4</p>
<p class="codeline">Join code <b>K7QH2MXP</b> <a href="#">Copy link</a> <a href="#">Show on screen</a></p></div></div></section>'''


def needs():
    def btns(b):
        return ''.join('<span class="%s">%s</span>' % ('g' if g else 'o', l) for l, g in b)
    rows = ''.join(f'<div class="nrow"><div><b>{t}</b></div><div class="nbtns">{btns(b)}</div></div>' for t, b in NEEDS)
    return f'<section class="needs"><h2>What needs you today</h2>{rows}</section>'


def wbar(d, s, n):
    tot = d + s + n
    return (f'<div><div class="bar"><i class="d" style="width:{d / tot * 100:.0f}%"></i><i class="s" style="width:{s / tot * 100:.0f}%"></i></div>'
            f'<div class="leg"><span><em>{d}</em> done</span><span><em>{s}</em> started</span><span class="ns"><em class="ns">{n}</em> not started</span></div></div>')


def work_list():
    rows = ''.join(f'<a class="wk" href="#"><div><span class="duec{" soon" if due in ("due today", "due tomorrow") else ""}">{due}</span><b>{t}</b><small>{k}</small></div>{wbar(d, s, n)}</a>' for t, due, d, s, n, k in WORK)
    return f'<section class="d5-card"><div class="cardh"><p class="d5-lead">Assigned work</p><a href="#">All 7 assignments</a></div>{rows}</section>'


def students_card():
    rows = ''.join(f'<div class="stu"><span class="av">{i}</span><div><b>{n}</b><small>{d}</small></div></div>' for i, n, d in STUDENTS)
    return f'<section class="d5-card"><div class="cardh"><p class="d5-lead">Students to check on</p><a href="#">All 18</a></div>{rows}</section>'


def post_card():
    return '''<section class="d5-card"><div class="post"><p class="d5-lead" style="margin:0">Tell the class</p><a class="lp-btn sm gold" href="#">Post to the class</a></div>
<div class="lastpost">Unit 4 test moves to Friday. Finish the signal transduction mastery first, it is the best review.<small>Your last post &middot; this morning</small></div></section>'''


def units_card():
    rows = ''.join(f'<div class="urow{" now" if u == "Unit 4" else ""}"><div><b>{u}{" &middot; now" if u == "Unit 4" else ""}</b><small>{t}</small></div>'
                   f'<div><div class="ub"><i style="width:{v}%"></i></div><span class="weak">Weakest: <a href="#">{w}</a></span></div><div class="v">{v}%</div></div>' for u, t, v, w in UNITS)
    return f'<section class="d5-card"><div class="cardh"><p class="d5-lead">Mastery by unit</p><a href="#">Skills by topic</a></div>{rows}<p class="later">Not reached yet: {", ".join(LATER)}</p></section>'


def page(title, body):
    h = HEAD.format(title=title, A=A, extra=EXTRA).replace('<main class="r3 r3-home d5 lx" data-cover="site">', NAV.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch" data-cover="apbio">' + '<div class="lvt-demo' + NAV.split('<div class="lvt-demo')[1])
    return h + BAND + '<div class="hwrap">' + body + '</div><div style="height:60px"></div>' + FOOT.format(A=A, script='')


# V1: today's two columns, cleaned
v1 = page('Class home V1', f'''<div class="up grid2"><div class="stack">{needs()}{work_list()}</div><aside class="stack">{students_card()}{post_card()}</aside></div>
<div style="margin-top:20px">{units_card()}</div>''')
open(OUT + 'home-1.html', 'w').write(v1)


# V2: one column in order of urgency
def wcards():
    return '<div class="wcards">' + ''.join(f'<a class="wc" href="#"><span class="duec{" soon" if due in ("due today", "due tomorrow") else ""}" style="font:800 12.5px var(--font-ui);color:{"#B4412F" if due in ("due today", "due tomorrow") else "var(--muted)"}">{due}</span><b>{t}</b>{wbar(d, s, n)}</a>' for t, due, d, s, n, k in WORK) + '</div>'


def schips():
    return '<div class="chips">' + ''.join(f'<div class="schip"><span class="av" style="width:34px;height:34px;border-radius:50%;background:#FBE9E4;color:#A33B26;display:grid;place-items:center;font:900 12.5px var(--font-ui)">{i}</span><div><b style="display:block;font-size:14.5px">{n}</b><small style="color:var(--muted);font-size:12.5px">{d}</small></div></div>' for i, n, d in STUDENTS) + '<a class="lp-btn sm ghost" href="#" style="align-self:center">All 18 students</a></div>'


v2 = page('Class home V2', f'''<div class="up">{needs()}</div>
<section class="sec2"><div class="cardh"><h3 class="lbl" style="margin:0">Assigned work</h3><a href="#" style="font:800 14px var(--font-ui)">All 7 assignments</a></div>{wcards()}</section>
<section class="sec2"><h3 class="lbl">Students to check on</h3>{schips()}</section>
<div class="sec2 grid2">{units_card()}{post_card()}</div>''')
open(OUT + 'home-2.html', 'w').write(v2)

# V3: numbers first, then the same parts
STATS = [('15 of 18', 'active this week', '<em class="up">+2 from last week</em>'), ('82%', 'of required work on time', '<em class="dn">&minus;4 points</em>'),
         ('24%', 'mastery in Unit 4 so far', '<em class="up">+9 this week</em>'), ('3', 'assignments missing', '<em class="dn">Lucas D., Priya K. and 1 more</em>')]
stats = '<div class="stats">' + ''.join(f'<div class="stat"><b>{a}</b><span>{b}</span>{c}</div>' for a, b, c in STATS) + '</div>'
v3 = page('Class home V3', f'''<div class="up">{stats}</div>
<div class="sec2 grid2"><div class="stack">{needs()}{work_list()}</div><aside class="stack">{students_card()}{post_card()}</aside></div>
<div style="margin-top:20px">{units_card()}</div>''')
open(OUT + 'home-3.html', 'w').write(v3)
print('ok')

# Lean: two sections only (owner 2026-12-02: "too much going on")
NEEDS_LEAN = NEEDS + [('Jordan P. hasn&rsquo;t done any work in 9 days', [('See Jordan&rsquo;s work', 0)])]
BAND_LEAN = BAND.replace('<a href="#">Show on screen</a></p>', '<a href="#">Show on screen</a></p>').replace(
    '<p class="lede">18 students &middot; now teaching Unit 4</p>',
    '<p class="lede">18 students &middot; now teaching Unit 4</p>')
POSTBTN = '<div class="bandbtns" style="margin-top:16px"><a class="btn-ghost" href="#">Post to the class</a></div>'


def needs_lean():
    def btns(b):
        return ''.join('<span class="%s">%s</span>' % ('g' if g else 'o', l) for l, g in b)
    rows = ''.join(f'<div class="nrow"><div><b>{t}</b></div><div class="nbtns">{btns(b)}</div></div>' for t, b in NEEDS_LEAN)
    return f'<section class="needs"><div class="cardh"><h2 style="margin:0">What needs you today</h2></div>{rows}</section>'


def work_lean():
    rows = ''.join(f'<a class="wk" href="#"><div><span class="duec{" soon" if due in ("due today", "due tomorrow") else ""}">{due}</span><b>{t}</b></div>{wbar(d, s, n)}</a>' for t, due, d, s, n, k in WORK)
    return f'<section class="d5-card"><div class="cardh"><p class="d5-lead">Assigned work</p><span><a href="#">All 7 assignments</a></span></div>{rows}</section>'


EXTRA_LEAN = '''
.ch .fold{border:0;background:transparent;color:rgba(255,255,255,.7);font:800 13.5px var(--font-ui);cursor:pointer;min-height:36px;padding:0 4px}
.ch .fold.dark{color:var(--muted);margin-left:12px}
.ch .lean{max-width:1000px;margin-left:auto;margin-right:auto}
.ch .cardh .d5-lead{white-space:nowrap}.ch .cardh>span{white-space:nowrap}
.ch .morelink{margin:22px 0 0;text-align:center;font:800 15px var(--font-ui)}
'''
lean_band = BAND.replace('<p class="issue">AP&reg; Biology &middot; teacher <i></i></p>', '<p class="issue">AP&reg; Biology <i></i></p>').replace('18 students &middot; now teaching Unit 4', '18 students').replace('<a href="#">Show on screen</a></p></div>', '<a href="#">Show on screen</a></p>' + POSTBTN + '</div>')
h = HEAD.format(title='Class home lean', A=A, extra=EXTRA + EXTRA_LEAN).replace('<main class="r3 r3-home d5 lx" data-cover="site">', NAV.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch" data-cover="apbio">' + '<div class="lvt-demo' + NAV.split('<div class="lvt-demo')[1])
lean = h + lean_band + f'''<div class="hwrap"><div class="up lean stack">{needs_lean()}{work_lean()}</div>
<p class="morelink lean"><a href="#">How the class is doing, unit by unit</a></p></div><div style="height:60px"></div>''' + FOOT.format(A=A, script='')
open(OUT + 'home-lean.html', 'w').write(lean)
print('lean')

# Lean B: the two sections side by side
EXTRA_B = '''
.ch .side2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:start}
.ch .side2 .nrow{grid-template-columns:minmax(0,1fr);gap:8px}
.ch .side2 .nbtns{justify-content:flex-start}
.ch .side2 .wk{grid-template-columns:minmax(0,1fr)}
@media(max-width:900px){.ch .side2{grid-template-columns:minmax(0,1fr)}}
'''
h = HEAD.format(title='Class home lean B', A=A, extra=EXTRA + EXTRA_LEAN + EXTRA_B).replace('<main class="r3 r3-home d5 lx" data-cover="site">', NAV.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch" data-cover="apbio">' + '<div class="lvt-demo' + NAV.split('<div class="lvt-demo')[1])
leanb = h + lean_band + f'''<div class="hwrap"><div class="up side2">{needs_lean()}{work_lean()}</div>
<p class="morelink"><a href="#">How the class is doing, unit by unit</a></p></div><div style="height:60px"></div>''' + FOOT.format(A=A, script='')
open(OUT + 'home-lean-b.html', 'w').write(leanb)

# Lean C: light list with coloured markers, compact work table, code box on the right of the band
EXTRA_C = '''
.ch .band.tm-sb .hwrap{grid-template-columns:minmax(0,1fr) auto;align-items:center}
.ch .jbox{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:18px;padding:16px 20px;color:#fff;min-width:300px}
.ch .jbox p{margin:0}
.ch .jbox .k{font:800 12px var(--font-ui);letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.ch .jbox .v{font:600 34px var(--font-mono);letter-spacing:.12em;margin:4px 0 10px}
.ch .jbox .b{display:flex;gap:8px;flex-wrap:wrap}
.ch .light{background:var(--white);border:1px solid var(--line);border-radius:22px;padding:22px 26px;box-shadow:0 30px 60px -40px rgba(11,26,51,.5)}
.ch .light h2{font:900 22px var(--display);letter-spacing:-.02em;margin:0 0 8px;color:var(--ink)}
.ch .lrow{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.ch .lrow:first-of-type{border-top:0}
.ch .lrow i{width:10px;height:10px;border-radius:50%;background:#D9534F}
.ch .lrow i.amb{background:#F2B93B}
.ch .lrow b{font-size:15.5px;color:var(--ink)}
.ch .tbl{width:100%;border-collapse:collapse}
.ch .tbl th{font:800 12.5px var(--font-ui);color:var(--muted);text-align:left;padding:0 10px 8px 0;border-bottom:1px solid var(--line)}
.ch .tbl td{padding:12px 10px 12px 0;border-bottom:1px solid var(--line);font-size:15px;color:var(--ink);vertical-align:middle}
.ch .tbl tr:last-child td{border-bottom:0}
.ch .tbl th,.ch .tbl td{border-left:0!important;border-right:0!important;background:none!important}
.ch .tbl td.due{white-space:nowrap;color:var(--muted);font-weight:700;font-size:13.5px}
.ch .tbl td.due.soon{color:#B4412F}
.ch .tbl td.num{text-align:right;white-space:nowrap;font-weight:800}
.ch .tbl td.num.ns{color:#B4412F}
.ch .tbl .bar{width:160px}
.ch .lg{display:inline-flex;align-items:center;gap:5px;margin-right:10px;font:700 12px var(--font-ui);color:var(--muted);white-space:nowrap}
.ch .lg i{width:10px;height:10px;border-radius:3px;display:inline-block}
.ch .lg i.d{background:#2E8B57}.ch .lg i.s{background:#F2B93B}.ch .lg i.n{background:#E3E8EF}
@media(max-width:900px){.ch .band.tm-sb .hwrap{grid-template-columns:minmax(0,1fr)}.ch .jbox{min-width:0}}
@media(max-width:600px){.ch .lrow{grid-template-columns:12px minmax(0,1fr);align-items:start}.ch .lrow i{margin-top:6px}.ch .lrow .nbtns{grid-column:2;justify-content:flex-start}.ch .tbl td{font-size:14px}.ch .tbl .bar{width:90px}.ch .tbl th.hb,.ch .tbl td.hb{display:none}.ch .light{padding:18px}}
'''
def btns2(b):
    return ''.join('<span class="lp-btn sm %s">%s</span>' % ('gold' if g else 'ghost', l) for l, g in b)
NEEDS_C = sorted(NEEDS_LEAN, key=lambda x: ('stuck' in x[0] or 'score' in x[0]))
lrows = ''.join(f'<div class="lrow"><i class="{"amb" if "stuck" in t or "score" in t else ""}"></i><b>{t}</b><div class="nbtns">{btns2(b)}</div></div>' for t, b in NEEDS_C)
trows = ''.join(f'<tr><td><b>{t}</b></td><td class="due{" soon" if due in ("due today", "due tomorrow") else ""}">{due[4:] if due.startswith("due ") else due}</td><td class="hb"><div class="bar"><i class="d" style="width:{d / (d + s + n) * 100:.0f}%"></i><i class="s" style="width:{s / (d + s + n) * 100:.0f}%"></i></div></td><td class="num">{d} of {d + s + n}</td><td class="num ns">{n}</td></tr>' for t, due, d, s, n, k in WORK)
band_c = BAND.replace('<p class="codeline">Join code <b>K7QH2MXP</b> <a href="#">Copy link</a> <a href="#">Show on screen</a></p></div>',
    '<div class="bandbtns" style="margin-top:14px"><a class="btn-ghost" href="#">Post to the class</a></div></div>'
    '<div class="jbox"><p class="k">Join code</p><p class="v">K7QH2MXP</p><div class="b"><a class="lp-btn gold sm" href="#">Copy link</a><a class="lp-btn sm tm-line" href="#">Show on screen</a></div></div>').replace(
    '<p class="issue">AP&reg; Biology &middot; teacher <i></i></p>', '<p class="issue">AP&reg; Biology <i></i></p>').replace('18 students &middot; now teaching Unit 4', '18 students')
h = HEAD.format(title='Class home lean C', A=A, extra=EXTRA + EXTRA_LEAN + EXTRA_C).replace('<main class="r3 r3-home d5 lx" data-cover="site">', NAV.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch" data-cover="apbio">' + '<div class="lvt-demo' + NAV.split('<div class="lvt-demo')[1])
leanc = h + band_c + f'''<div class="hwrap"><div class="up lean stack">
<section class="light"><h2>What needs you today</h2>{lrows}</section>
<section class="light"><div class="cardh"><h2 style="margin:0">Assigned work</h2><a href="#" style="font:800 14px var(--font-ui)">All 7 assignments</a></div>
<table class="tbl"><thead><tr><th>Assignment</th><th>Due</th><th class="hb"><span class="lg"><i class="d"></i>Done</span><span class="lg"><i class="s"></i>Started</span><span class="lg"><i class="n"></i>Not started</span></th><th style="text-align:right">Done</th><th style="text-align:right">Not started</th></tr></thead><tbody>{trows}</tbody></table></section>
</div><p class="morelink lean"><a href="#">How the class is doing, unit by unit</a></p></div><div style="height:60px"></div>''' + FOOT.format(A=A, script='')
open(OUT + 'home-lean-c.html', 'w').write(leanc)
print('bc')
