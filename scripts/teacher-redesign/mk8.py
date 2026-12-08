"""Students tab: three layouts (Period 3, Wed Dec 2), on the approved teacher page style."""
src = open('/home/claude/shots/mk5.py').read()
ns = {}
exec(src.split("# V1: three boxes")[0], ns)
HEAD, FOOT, A, OUT, EXTRA, X, NAV = ns['HEAD'], ns['FOOT'], ns['A'], ns['OUT'], ns['EXTRA'], ns['X'], ns['NAV']
NAVS = NAV.replace('class="course-nav__link active" aria-current="page">Class</a>', 'class="course-nav__link">Class</a>').replace(
    '<a href="#" class="course-nav__link">Students</a>', '<a href="#" class="course-nav__link active" aria-current="page">Students</a>')

# name, unit 4 %, done, of, mastery, missing, last active (days), extra time
S = [('Ava M.', 30, 4, 5, 61, 0, 0, 0), ('Ben A.', 4, 1, 5, 28, 0, 1, 0), ('Dev L.', 31, 4, 5, 80, 0, 0, 0), ('Eli H.', 27, 4, 6, 55, 0, 0, 1),
     ('Grace Y.', 3, 2, 5, 39, 0, 2, 1), ('Jordan P.', 0, 1, 6, 51, 0, 6, 0), ('Kai S.', 27, 3, 5, 62, 0, 0, 0), ('Leo W.', 16, 4, 6, 57, 0, 1, 0),
     ('Lucas D.', 4, 0, 5, 32, 1, 2, 0), ('Marcus O.', 47, 5, 5, 75, 0, 0, 0), ('Mia R.', 30, 3, 5, 49, 0, 0, 0), ('Nora C.', 48, 5, 5, 82, 0, 0, 0),
     ('Omar F.', 24, 2, 5, 46, 0, 1, 0), ('Priya K.', 26, 2, 5, 67, 1, 0, 0), ('Rosa G.', 40, 4, 5, 75, 0, 0, 0), ('Sam T.', 33, 3, 5, 67, 0, 0, 0),
     ('Theo B.', 44, 4, 5, 74, 0, 0, 0), ('Zoe N.', 1, 1, 5, 30, 0, 4, 0)]
def key(s):
    return (0 if s[5] else 1 if s[6] > 3 else 2, s[4])
ORDER = sorted(S, key=key)

X9 = '''
.st9 .band.tm-sb .hwrap{padding-bottom:96px}
.st9 .bandbtns .btn-chan{background:var(--gold);color:#0B1A33}
.st9 .bandbtns .more{display:inline-grid;place-items:center;width:48px;border-radius:12px;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45);color:#fff;font:900 18px var(--font-ui)}
.st9 .top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px}
.st9 .top .tabs2{margin:0}
.st9 .sortb{font:700 14px var(--font-ui);color:var(--muted)}.st9 .sortb .sel2{display:inline-block;margin-left:6px;border:1.5px solid var(--line);border-radius:10px;padding:7px 12px;color:var(--ink);font-weight:800}
.st9 .tb{width:100%;border-collapse:collapse;table-layout:fixed}
.st9 .tb th{font:800 12.5px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);text-align:left;padding:0 10px 10px 0;border-bottom:1px solid var(--line);white-space:nowrap}
.st9 .tb th.on{color:var(--ink)}.st9 .tb th.on::after{content:" \\2193"}
.st9 .tb td{padding:12px 10px 12px 0;border-bottom:1px solid var(--line);font:700 14.5px var(--font-ui);color:var(--ink);vertical-align:middle}
.st9 .tb tr:last-child td{border-bottom:0}
.st9 .tb td.nm a{color:var(--ink);font-weight:800;text-decoration:none}
.st9 .tb .r{text-align:right}
.st9 .tag{display:inline-block;margin-left:8px;font:800 11.5px var(--font-ui);border-radius:999px;padding:1px 8px;vertical-align:middle;white-space:nowrap}
.st9 .tag.xt{color:#3D4B63;background:#EEF2F7}
.st9 .tag.miss{color:#A33B26;background:#FBE3DE}
.st9 .red{color:#B4412F;font-weight:800}
.st9 .mut{color:var(--muted)}
.st9 .ub{display:flex;align-items:center;gap:10px}.st9 .ub .mini{display:block;flex:1;max-width:200px;height:8px;border-radius:99px;background:#EEF2F7;overflow:hidden}.st9 .ub .mini i{display:block;height:100%;background:#2E8B57}
.st9 .ub span{font:700 13.5px var(--font-ui);color:var(--muted);width:36px}
.st9 .sc{display:inline-block;min-width:52px;text-align:center;border-radius:8px;padding:3px 8px;font:800 14px var(--font-ui)}
.st9 .sc.g{background:#E3F2E6;color:#1F6B3A}.st9 .sc.y{background:#FFF3D1;color:#8A5A00}.st9 .sc.r{background:#FBE3DE;color:#A33B26}
.st9 .grph{display:flex;align-items:baseline;gap:10px;margin:22px 0 4px}.st9 .grph:first-of-type{margin-top:0}
.st9 .grph h2{margin:0;font:800 18px var(--font-ui)}.st9 .grph span{font:700 14px var(--font-ui);color:var(--muted)}
.st9 .why{font:700 13.5px var(--font-ui);color:#B4412F}
.st9 .cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.st9 .card{border:1.5px solid var(--line);border-radius:16px;padding:14px;background:var(--white);display:grid;grid-template-columns:minmax(0,1fr) 58px;gap:6px 10px;align-items:center}
.st9 .card.hot{border-color:#F0B8AD;background:#FFF8F6}
.st9 .card .n{font:800 15.5px var(--font-ui);color:var(--ink)}
.st9 .card .d{font:700 13.5px var(--font-ui);color:var(--muted);grid-column:1}
.st9 .card .tg{grid-column:1/3;display:flex;gap:6px;flex-wrap:wrap;min-height:20px}.st9 .card .tg .tag{margin:0}
.st9 .ring{grid-column:2;grid-row:1/3;width:58px;height:58px;border-radius:50%;display:grid;place-items:center}
.st9 .ring b{width:44px;height:44px;border-radius:50%;background:var(--white);display:grid;place-items:center;font:900 14px var(--font-ui);color:var(--ink)}
@media(max-width:900px){.st9 .cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.st9 .tb{table-layout:auto}.st9 .tb col{width:auto!important}.st9 .tb .hu,.st9 .tb .hl{display:none}.st9 .sortb{width:100%}.st9 .tag{margin:4px 0 0;display:table}.st9 .bandbtns .btn-chan{flex:1;text-align:center}.st9 .cards{grid-template-columns:minmax(0,1fr)}}
'''


def scl(v):
    return 'g' if v >= 80 else 'y' if v >= 60 else 'r'


def tags(s):
    t = ''
    if s[7]:
        t += '<span class="tag xt">Extra time</span>'
    return t


def req(s):
    return f'{s[2]} of {s[3]}' + (f' <span class="red">&middot; {s[5]} missing</span>' if s[5] else '')


def last(s):
    return f'<span class="red">{s[6]} days ago</span>' if s[6] > 3 else ''


def table(rows, sort='need', head=True):
    th = lambda lab, k, cls='': f'<th class="{cls}{" on" if k == sort else ""}">{lab}</th>'
    h = (f'<thead><tr>{th("Student", "name")}{th("Required work", "req")}{th("Unit 4", "u", "hu")}{th("Overall", "m", "r")}{th("Last active", "la", "r hl")}</tr></thead>') if head else ''
    body = ''.join(f'<tr><td class="nm"><a href="#">{s[0]}</a>{tags(s)}</td><td>{req(s)}</td><td class="hu"><div class="ub"><span class="mini"><i style="width:{max(s[1], 1)}%"></i></span><span>{s[1]}%</span></div></td>'
                   f'<td class="r"><span class="sc {scl(s[4])}">{s[4]}%</span></td><td class="r hl">{last(s)}</td></tr>' for s in rows)
    return f'<table class="tb"><colgroup><col style="width:27%"><col style="width:22%"><col class="cu"><col style="width:90px"><col class="cl" style="width:120px"></colgroup>{h}<tbody>{body}</tbody></table>'


def band():
    return '''<section class="band short tm-sb"><div class="hwrap"><div>
<nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Students</span></nav>
<p class="issue">AP&reg; Biology &middot; Period 3 <i></i></p><h1 class="deck">Students</h1>
<p class="lede">18 students &middot; 2 with missing work</p>
<div class="bandbtns" style="margin-top:14px"><a class="btn-chan" href="#">Add students</a><span class="more" aria-label="More">&middot;&middot;&middot;</span></div></div></div></section>'''


TABS = '<div class="tabs2" role="tablist"><span class="on">List</span><span>Gradebook</span><span>AP&reg; skills</span></div>'


def page(title, body):
    h = HEAD.format(title=title, A=A, extra=EXTRA + X + X9).replace('<main class="r3 r3-home d5 lx" data-cover="site">',
        NAVS.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch as st9" data-cover="apbio">' + '<div class="lvt-demo' + NAVS.split('<div class="lvt-demo')[1])
    return h + band() + '<div class="hwrap">' + body + '</div><div style="height:80px"></div>' + FOOT.format(A=A, script='')


# 1. Sortable table, needs help first
open(OUT + 'st-1.html', 'w').write(page('Students 1', f'''<div class="up"><section class="light">
<div class="top">{TABS}<span class="sortb">Sort<span class="sel2">Needs help first</span></span></div>{table(ORDER)}</section></div>'''))

# 2. Grouped
idle = [s for s in ORDER if not s[5] and s[6] > 3]
need = [s for s in ORDER if s not in idle and (s[5] or s[4] < 60)]
ok = sorted([s for s in S if s not in need and s not in idle], key=lambda s: s[0])
def why(s):
    return 'missing work' if s[5] else 'not active' if s[6] > 3 else 'under 60%'
def gtable(rows, showwhy):
    body = ''.join(f'<tr><td class="nm"><a href="#">{s[0]}</a>{tags(s)}</td><td>{req(s)}</td><td class="hu"><div class="ub"><span class="mini"><i style="width:{max(s[1], 1)}%"></i></span><span>{s[1]}%</span></div></td>'
                   f'<td class="r"><span class="sc {scl(s[4])}">{s[4]}%</span></td><td class="r hl">{"<span class=\"why\">" + why(s) + "</span>" if showwhy else last(s)}</td></tr>' for s in rows)
    return f'<table class="tb"><colgroup><col style="width:27%"><col style="width:22%"><col class="cu"><col style="width:90px"><col class="cl" style="width:120px"></colgroup><tbody>{body}</tbody></table>'
HDR = '<table class="tb"><colgroup><col style="width:27%"><col style="width:22%"><col class="cu"><col style="width:90px"><col class="cl" style="width:120px"></colgroup><thead><tr><th>Student</th><th>Required work</th><th class="hu">Unit 4</th><th class="r">Overall</th><th class="r hl"></th></tr></thead></table>'
open(OUT + 'st-2.html', 'w').write(page('Students 2', f'''<div class="up"><section class="light">
<div class="top">{TABS}</div>{HDR}
<div class="grph"><h2>Needs help</h2><span>{len(need)}</span></div>{gtable(need, True)}
<div class="grph"><h2>Not active this week</h2><span>{len(idle)}</span></div>{gtable(idle, False)}
<div class="grph"><h2>On track</h2><span>{len(ok)}</span></div>{gtable(ok, False)}</section></div>'''))

# 3. Cards
def ringc(v):
    c = {'g': '#2E8B57', 'y': '#E0A526', 'r': '#D9534F'}[scl(v)]
    return f'background:conic-gradient({c} {v * 3.6}deg,#EEF2F7 0)'
def card(s):
    t = tags(s) + (f'<span class="tag miss">{s[5]} missing</span>' if s[5] else '') + (f'<span class="tag miss">active {s[6]} days ago</span>' if s[6] > 3 else '')
    return (f'<div class="card{" hot" if s[5] or s[6] > 3 else ""}"><span class="n">{s[0]}</span><div class="ring" style="{ringc(s[4])}"><b>{s[4]}%</b></div>'
            f'<span class="d">{s[2]} of {s[3]} done</span><div class="tg">{t}</div></div>')
open(OUT + 'st-3.html', 'w').write(page('Students 3', f'''<div class="up"><section class="light">
<div class="top">{TABS}<span class="sortb">Sort<span class="sel2">Needs help first</span></span></div><div class="cards">{"".join(card(s) for s in ORDER)}</div></section></div>'''))
print('ok', [s[0] for s in need], [s[0] for s in idle])
