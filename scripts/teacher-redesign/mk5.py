"""Assignments tab: three layouts in the approved class home style (Period 3, Wed Dec 2)."""
src = open('/home/claude/shots/mk4.py').read()
ns = {}
exec(src.split("# V1: today's two columns, cleaned")[0], ns)
HEAD, FOOT, A, OUT, EXTRA, NAV = ns['HEAD'], ns['FOOT'], ns['A'], ns['OUT'], ns['EXTRA'], ns['NAV']
EXTRA_C = src.split("EXTRA_C = '''")[1].split("'''")[0]

OPEN = [  # title, type, due, soon, done, started, not started, avg, optional
    ('Unit 3 timed quiz', 'Practice', 'today', True, 14, 1, 3, '71%', False),
    ('Unit 4 practice: signal transduction', 'Practice', 'tomorrow', True, 6, 7, 5, '57%', False),
    ('Free response: heat and beet membranes', 'Free response', 'Fri, Dec 4', False, 11, 0, 7, '5.5 of 9', False),
    ('Unit 2 catch-up: membranes', 'Practice &middot; 3 students', 'Sun, Dec 6', False, 2, 0, 1, '55%', False),
    ('Master signal transduction', 'Mastery', 'Mon, Dec 7', False, 4, 9, 5, '83%', False),
    ('Redo your missed Unit 3 questions', 'Review', 'no due date', False, 16, 2, 0, '100%', True),
]
SCHED = [('Unit 4 test: Cell Communication and Cell Cycle', 'Exam', 'Mon, Dec 14', 'Wed, Dec 16', 'Whole class')]
DONE = [('Unit 3 test: Cellular Energetics', 'Exam', 'Sat, Nov 28', 16, 2, '66%')]

X = EXTRA_C + '''
.as .tbl td .ty{display:inline-block;margin-left:8px;font:700 12.5px var(--font-ui);color:var(--muted)}
.as .opt{display:inline-block;margin-left:8px;font:800 11.5px var(--font-ui);color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:1px 8px}
.as .tbl td.num a{color:inherit;text-decoration:underline;text-decoration-color:rgba(0,0,0,.18);text-underline-offset:3px}
.as .tbl td.num.ns a{color:#B4412F;text-decoration-color:rgba(180,65,47,.35)}
.as .dots{width:36px;height:36px;border-radius:10px;border:1px solid var(--line);background:var(--white);font:900 16px var(--font-ui);color:var(--muted);cursor:pointer;line-height:1}
.as td.mn{width:44px;text-align:right;position:relative}
.as .menu{position:absolute;right:0;top:46px;z-index:5;background:var(--white);border:1px solid var(--line);border-radius:14px;box-shadow:0 20px 40px -20px rgba(11,26,51,.45);padding:6px;min-width:200px;text-align:left}
.as .menu a{display:block;padding:9px 12px;border-radius:9px;font:700 14.5px var(--font-ui);color:var(--ink);text-decoration:none}
.as .menu a:hover{background:#F1F4F8}.as .menu a.del{color:#B4412F}
.as .grp{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 6px}
.as .grp h2{margin:0}
.as .grp .c{font:800 14px var(--font-ui);color:var(--muted);margin-left:8px}
.as .folded{display:flex;justify-content:space-between;align-items:center}
.as .folded h2{margin:0}
.as .folded button{border:1px solid var(--line);background:var(--white);border-radius:10px;padding:8px 14px;font:800 14px var(--font-ui);color:var(--ink);cursor:pointer}
.as .tabs2{display:flex;gap:8px;margin:0 0 14px;flex-wrap:wrap}
.as .tabs2 span{border:1.5px solid var(--line);border-radius:999px;padding:9px 16px;font:800 14.5px var(--font-ui);color:var(--ink);background:var(--white)}
.as .tabs2 span.on{background:var(--chan);border-color:var(--chan);color:var(--on-chan)}
.as .tabs2 span b{margin-left:6px;opacity:.7}
.as .wkg h3{font:800 13px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:18px 0 6px}
.as .wkg h3:first-child{margin-top:0}
.as .tbl th.r,.as .tbl td.r{text-align:right}
.as .tbl.fx{table-layout:fixed}.as .tbl.fx td:first-child{overflow-wrap:anywhere}
@media(max-width:600px){.as .tbl{table-layout:auto!important}.as .tbl col{width:auto!important}.as .tbl td:first-child{overflow-wrap:normal}
.as .tbl thead{display:none}.as .tbl tr{display:grid;grid-template-columns:max-content max-content minmax(0,1fr) 40px;column-gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
.as .tbl tr:last-child{border-bottom:0}.as .tbl td{border:0!important;padding:0!important}
.as .tbl td:first-child{grid-column:1/4;grid-row:1;margin-bottom:6px}.as .tbl td.mn{grid-column:4;grid-row:1/3}.as .tbl td.due{grid-column:1}.as .tbl td.num:not(.ns){grid-column:2}.as .tbl td.num.ns{grid-column:3}.as .dots{width:36px}.as .menu{right:0}
.as .tbl td.due{grid-row:2}.as .tbl td.num{grid-row:2;text-align:left!important}.as .tbl td.num:not(.ns)::after{content:" done";font-weight:700;color:var(--muted)}.as .tbl td.num.ns::after{content:" not started";font-weight:700}
.as .tbl td.hb,.as .tbl td.ha{display:none}}
@media(max-width:600px){.as .tbl td .ty{display:block;margin:2px 0 0}.as .tbl th.ha,.as .tbl td.ha{display:none}.as .menu{right:-6px}}
'''
BAND = '''<section class="band short tm-sb"><div class="hwrap"><div>
<nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Assignments</span></nav>
<p class="issue">AP&reg; Biology &middot; Period 3 <i></i></p><h1 class="deck">Assignments</h1>
<div class="bandbtns" style="margin-top:14px"><a class="btn-chan" href="#">Assign work</a><a class="btn-ghost" href="#">Your questions (3)</a></div></div></div></section>'''
NAVA = NAV.replace('class="course-nav__link active" aria-current="page">Class</a><a href="#" class="course-nav__link">Assignments</a>',
                   'class="course-nav__link">Class</a><a href="#" class="course-nav__link active" aria-current="page">Assignments</a>')


def bar(d, s, n):
    t = d + s + n
    return f'<div class="bar"><i class="d" style="width:{d / t * 100:.0f}%"></i><i class="s" style="width:{s / t * 100:.0f}%"></i></div>'


KEY = '<span class="lg"><i class="d"></i>Done</span><span class="lg"><i class="s"></i>Started</span><span class="lg"><i class="n"></i>Not started</span>'
MENU = '<div class="menu"><a href="#">Edit</a><a href="#">Copy to another class</a><a href="#">Print worksheet</a><a href="#" class="del">Delete</a></div>'


def open_rows(menu_first=False):
    out = ''
    for i, (t, ty, due, soon, d, s, n, avg, opt) in enumerate(OPEN):
        out += (f'<tr><td><b>{t}</b><span class="ty">{ty}</span>{"<span class=\"opt\">Optional</span>" if opt else ""}</td>'
                f'<td class="due{" soon" if soon else ""}">{due}</td><td class="hb">{bar(d, s, n)}</td>'
                f'<td class="num"><a href="#">{d} of {d + s + n}</a></td><td class="num ns">{f"<a href=\"#\">{n}</a>" if n else "0"}</td>'
                f'<td class="num ha">{avg}</td><td class="mn"><button class="dots" type="button" aria-label="More">&middot;&middot;&middot;</button>{MENU if (menu_first and i == 1) else ""}</td></tr>')
    return out


OPEN_HEAD = f'<thead><tr><th>Assignment</th><th>Due</th><th class="hb">{KEY}</th><th class="r">Done</th><th class="r">Not started</th><th class="r ha">Average</th><th></th></tr></thead>'


def open_table(menu=False):
    return f'<table class="tbl fx"><colgroup><col><col style="width:110px"><col class="hbc" style="width:250px"><col style="width:90px"><col style="width:100px"><col class="hac" style="width:90px"><col style="width:50px"></colgroup>{OPEN_HEAD}<tbody>{open_rows(menu)}</tbody></table>'


def sched_table():
    rows = ''.join(f'<tr><td><b>{t}</b><span class="ty">{ty}</span></td><td class="due">{o}</td><td class="due">{d}</td><td class="ha">{w}</td><td class="mn"><button class="dots" type="button" aria-label="More">&middot;&middot;&middot;</button></td></tr>' for t, ty, o, d, w in SCHED)
    return f'<table class="tbl"><thead><tr><th>Assignment</th><th>Opens</th><th>Due</th><th class="ha">For</th><th></th></tr></thead><tbody>{rows}</tbody></table>'


def done_table():
    rows = ''.join(f'<tr><td><b>{t}</b><span class="ty">{ty}</span></td><td class="due">{due}</td><td class="num"><a href="#">{d} of {d + m}</a></td><td class="num ns"><a href="#">{m}</a></td><td class="num ha">{avg}</td><td class="mn"><button class="dots" type="button" aria-label="More">&middot;&middot;&middot;</button></td></tr>' for t, ty, due, d, m, avg in DONE)
    return f'<table class="tbl"><thead><tr><th>Assignment</th><th>Was due</th><th class="r">Done</th><th class="r">Missing</th><th class="r ha">Average</th><th></th></tr></thead><tbody>{rows}</tbody></table>'


def page(title, body):
    h = HEAD.format(title=title, A=A, extra=EXTRA + X).replace('<main class="r3 r3-home d5 lx" data-cover="site">',
        NAVA.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch as" data-cover="apbio">' + '<div class="lvt-demo' + NAVA.split('<div class="lvt-demo')[1])
    return h + BAND + '<div class="hwrap">' + body + '</div><div style="height:80px"></div>' + FOOT.format(A=A, script='')


# V1: three boxes, Done folded
v1 = page('Assignments V1', f'''<div class="up stack">
<section class="light"><div class="grp"><h2>Open<span class="c">6</span></h2></div>{open_table(True)}</section>
<section class="light"><div class="grp"><h2>Scheduled<span class="c">1</span></h2></div>{sched_table()}</section>
<section class="light folded"><h2>Done<span class="c" style="font:800 14px var(--font-ui);color:var(--muted);margin-left:8px">1</span></h2><button type="button">Show</button></section>
</div>''')
open(OUT + 'work-1.html', 'w').write(v1)

# V2: one box with tabs
v2 = page('Assignments V2', f'''<div class="up"><section class="light">
<div class="tabs2" role="tablist"><span class="on">Open<b>6</b></span><span>Scheduled<b>1</b></span><span>Done<b>1</b></span></div>{open_table()}</section></div>''')
open(OUT + 'work-2.html', 'w').write(v2)


# V3: grouped by week
def rows_for(items):
    return ''.join(f'<tr><td><b>{t}</b><span class="ty">{ty}</span>{"<span class=\"opt\">Optional</span>" if opt else ""}</td><td class="due{" soon" if soon else ""}">{due}</td><td class="hb">{bar(d, s, n)}</td><td class="num"><a href="#">{d} of {d + s + n}</a></td><td class="num ns">{f"<a href=\"#\">{n}</a>" if n else "0"}</td><td class="num ha">{avg}</td><td class="mn"><button class="dots" type="button" aria-label="More">&middot;&middot;&middot;</button></td></tr>' for t, ty, due, soon, d, s, n, avg, opt in items)


v3 = page('Assignments V3', f'''<div class="up"><section class="light wkg">
<h3>This week</h3><table class="tbl fx"><colgroup><col><col style="width:110px"><col class="hbc" style="width:250px"><col style="width:90px"><col style="width:100px"><col class="hac" style="width:90px"><col style="width:50px"></colgroup>{OPEN_HEAD}<tbody>{rows_for(OPEN[:4])}</tbody></table>
<h3>Next week</h3><table class="tbl fx"><colgroup><col><col style="width:110px"><col class="hbc" style="width:250px"><col style="width:90px"><col style="width:100px"><col class="hac" style="width:90px"><col style="width:50px"></colgroup><tbody>{rows_for(OPEN[4:5])}</tbody></table>
<h3>Scheduled</h3>{sched_table()}
<h3>No due date</h3><table class="tbl fx"><colgroup><col><col style="width:110px"><col class="hbc" style="width:250px"><col style="width:90px"><col style="width:100px"><col class="hac" style="width:90px"><col style="width:50px"></colgroup><tbody>{rows_for(OPEN[5:])}</tbody></table>
<h3>Done</h3>{done_table()}
</section></div>''')
open(OUT + 'work-3.html', 'w').write(v3)
print('ok')
