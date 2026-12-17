"""One assignment: three layouts in the approved style (Unit 4 practice, Period 3, Wed Dec 2)."""
import random
src = open('/home/claude/shots/mk5.py').read()
ns = {}
exec(src.split("# V1: three boxes")[0], ns)
HEAD, FOOT, A, OUT, EXTRA, X, NAVA, KEY = ns['HEAD'], ns['FOOT'], ns['A'], ns['OUT'], ns['EXTRA'], ns['X'], ns['NAVA'], ns['KEY']

DONE = [('Dev L.', 95, '2 days ago'), ('Nora C.', 90, 'yesterday'), ('Theo B.', 85, 'yesterday'), ('Marcus O.', 70, 'today'),
        ('Sam T.', 65, 'today'), ('Ava M.', 55, 'today')]
STARTED = [('Eli H.', 15), ('Priya K.', 13), ('Omar F.', 11), ('Leo W.', 9), ('Mia R.', 6), ('Grace Y.', 4), ('Ben A.', 2)]
NOT = ['Jordan P.', 'Kai S.', 'Lucas D.', 'Rosa G.', 'Zoe N.']
QS = [  # topic, question, % wrong, most picked wrong, students, flags
    ('4.3 Signal Transduction Pathways', 'At 8 minutes, by what percentage is cAMP higher with the phosphodiesterase inhibitor than with hormone only?', 100, '25%', 4, 1),
    ('4.3 Signal Transduction Pathways', 'What does treatment 5 show that treatment 4 alone does not?', 100, 'B', 4, 1),
    ('4.3 Signal Transduction Pathways', 'Cells with version D are given a drug that blocks the kinase activity of this receptor. Predict the percentage of cells that divide in 24 hours without growth factor.', 86, 'B', 6, 0),
    ('4.3 Signal Transduction Pathways', 'Put the events that follow epinephrine binding to a liver cell in order.', 83, 'kinase before G protein', 5, 0),
    ('4.2 Introduction to Signal Transduction', 'Which part of a signal pathway turns the outside signal into a change inside the cell?', 46, 'C', 6, 0),
    ('4.2 Introduction to Signal Transduction', 'A ligand binds a receptor on the cell surface. What happens first?', 31, 'A', 4, 0),
]

X6 = X + '''
.oa .band.tm-sb .hwrap{padding-bottom:96px}
.oa .sumline{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:center;margin:14px 0 0;color:rgba(255,255,255,.85);font:700 14.5px var(--font-ui)}
.oa .sumline .bar{width:220px;background:rgba(255,255,255,.18)}
.oa .sumline .lg{color:rgba(255,255,255,.75)}
.oa .sumline .lg i.n{background:rgba(255,255,255,.3)}
.oa .sumline b{color:#fff}
.oa .btns3{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
.oa .btns3 .btn-chan{background:var(--gold);color:#0B1A33}
.oa .btns3 .btn-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45)}
.oa .btns3 .more{display:inline-grid;place-items:center;width:48px;border-radius:12px;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45);color:#fff;font:900 18px var(--font-ui)}
.oa .sc{display:inline-block;min-width:52px;text-align:center;border-radius:8px;padding:3px 8px;font:800 14px var(--font-ui)}
.oa .sc.g{background:#E3F2E6;color:#1F6B3A}.oa .sc.y{background:#FFF3D1;color:#8A5A00}.oa .sc.r{background:#FBE3DE;color:#A33B26}
.oa .st{font:700 14px var(--font-ui);color:var(--muted)}.oa .st.ns{color:#B4412F}.oa .st.dn{color:#1F6B3A}
.oa .tbl td.nm a{color:var(--ink);font-weight:800;text-decoration:none}
.oa .qtopic{font:800 12.5px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:18px 0 4px}
.oa .qtopic:first-child{margin-top:0}
.oa .qr{display:grid;grid-template-columns:minmax(0,1fr) 160px;gap:24px;align-items:center;padding:14px 0;border-top:1px solid var(--line)}
.oa .qr .q{font-size:15px;color:var(--ink);font-weight:700}
.oa .qr .wb{height:8px;border-radius:99px;background:#EEF2F7;overflow:hidden}.oa .qr .wb i{display:block;height:100%;background:#D9534F}
.oa .qr .wl{font:800 13px var(--font-ui);color:#B4412F;margin-top:4px}
.oa .qr .pk{font:700 13.5px var(--font-ui);color:var(--muted);margin-top:4px}.oa .qr .pk b{color:var(--ink)}
.oa .flag{display:inline-block;margin-left:8px;font:800 11.5px var(--font-ui);color:#8A5A00;background:#FFF3D1;border-radius:999px;padding:1px 8px;vertical-align:middle}
.oa .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:20px;align-items:start}
.oa .two .stutbl .ha,.oa .two .stutbl .hac{display:none}
.oa .st{white-space:nowrap}
.oa .prog{display:flex;align-items:center;gap:14px}
.oa .mini{display:block;width:180px;height:8px;border-radius:99px;background:#EEF2F7;overflow:hidden;flex:none}
.oa .mini i{display:block;height:100%}.oa .mini i.d{background:#2E8B57}.oa .mini i.s{background:#F2B93B}
.oa .two .mini{width:90px}
@media(max-width:600px){.oa .mini{display:none}.oa .stutbl td.nm{white-space:nowrap}}
.oa .two .qr{grid-template-columns:minmax(0,1fr) 110px;gap:16px}
.oa .grid{overflow-x:auto}
.oa .hm{border-collapse:separate;border-spacing:3px;font:700 12.5px var(--font-ui);width:100%;min-width:720px;table-layout:fixed}
.oa .hm th{color:var(--muted);font-weight:800;padding:0 2px 4px;text-align:center}
.oa .hm th.l,.oa .hm td.l{text-align:left;padding-right:10px;white-space:nowrap;color:var(--ink);font-size:14px}
.oa .hm td.c{height:28px;border-radius:6px}
.oa .hm td.ok{background:#4CAF6E}.oa .hm td.no{background:#E35D4F}.oa .hm td.na{background:#EEF2F7}
.oa .hm td.s{padding-left:10px}
.oa .hm tr.colsum td.c{background:none;color:#B4412F;font-weight:800;text-align:center}
.oa .hmkey{display:flex;gap:14px;flex-wrap:wrap;margin:0 0 10px}
.oa .hmkey span{display:inline-flex;gap:6px;align-items:center;font:700 12.5px var(--font-ui);color:var(--muted)}
.oa .hmkey i{width:12px;height:12px;border-radius:3px;display:inline-block}
@media(max-width:900px){.oa .two{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.oa .qr{grid-template-columns:minmax(0,1fr);gap:8px}.oa .qr>div:last-child{display:flex;align-items:center;gap:10px}.oa .qr .wb{width:120px;flex:none}.oa .qr .wl{margin:0}.oa .sumline .bar{width:100%!important;flex-basis:100%}.oa .btns3 .btn-chan{flex-basis:100%;text-align:center}.oa .light{overflow:hidden}.oa .tbl.stutbl{display:table;width:100%}.oa .tbl.stutbl tbody{display:table-row-group}.oa .cardh .d5-mut{display:none}.oa .tbl.stutbl thead{display:table-header-group}.oa .tbl.stutbl tr{display:table-row}.oa .tbl.stutbl td,.oa .tbl.stutbl th{display:table-cell;padding:10px 8px 10px 0!important;border-bottom:1px solid var(--line)!important}.oa .tbl.stutbl tr:last-child td{border-bottom:0!important}.oa .tbl.stutbl td.ha,.oa .tbl.stutbl th.ha{display:none}.oa .tbl.stutbl td:first-child{margin:0}.oa .sumline .bar{width:150px}}
'''
NAVO = NAVA


def band(primary='Remind the 5 who haven&rsquo;t started'):
    return f'''<section class="band short tm-sb"><div class="hwrap"><div>
<nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Assignments</a></nav>
<h1 class="deck">Unit 4 practice: signal transduction</h1>
<p class="lede">Due Thu, Dec 3 &middot; 20 questions</p>
<div class="sumline"><div class="bar"><i class="d" style="width:33%"></i><i class="s" style="width:39%"></i></div>{KEY}<span><b>57%</b> correct so far</span></div>
<div class="btns3"><a class="btn-chan" href="#">{primary}</a><a class="btn-ghost" href="#">Edit</a><span class="more" aria-label="More">&middot;&middot;&middot;</span></div>
</div></div></section>'''


def scls(v):
    return 'g' if v >= 80 else ('y' if v >= 60 else 'r')


def students_table():
    rows = ''.join(f'<tr><td class="nm"><a href="#">{n}</a></td><td><div class="prog"><span class="mini"><i style="width:0"></i></span><span class="st ns">Not started</span></div></td><td class="r"></td><td class="ha"></td></tr>' for n in NOT)
    rows += ''.join(f'<tr><td class="nm"><a href="#">{n}</a></td><td><div class="prog"><span class="mini"><i class="s" style="width:{k * 5}%"></i></span><span class="st">{k} of 20 answered</span></div></td><td class="r"></td><td class="ha"></td></tr>' for n, k in STARTED)
    rows += ''.join(f'<tr><td class="nm"><a href="#">{n}</a></td><td><div class="prog"><span class="mini"><i class="d" style="width:100%"></i></span><span class="st dn">Done</span></div></td><td class="r"><span class="sc {scls(v)}">{v}%</span></td><td class="ha" style="padding-left:24px">{w}</td></tr>' for n, v, w in DONE)
    return f'<table class="tbl stutbl"><colgroup><col style="width:26%"><col><col style="width:90px"><col class="hac" style="width:130px"></colgroup><thead><tr><th>Student</th><th>Progress</th><th class="r">Score</th><th class="ha" style="padding-left:24px">Finished</th></tr></thead><tbody>{rows}</tbody></table>'


random.seed(3)
order = [n for n, _, _ in DONE] + [n for n, _ in STARTED] + NOT
miss_rate = [1.0, 1.0, .86, .83, .46, .31] + [random.choice([.2, .3, .15, .4, .25, .5, .1]) for _ in range(14)]
cells, colmiss = {}, [0] * 20
for n in order:
    k = 20 if n in [d[0] for d in DONE] else dict(STARTED).get(n, 0)
    sk = {d[0]: d[1] / 100 for d in DONE}.get(n, .6)
    row = []
    for i in range(20):
        if i >= k:
            row.append('na'); continue
        ok = random.random() > miss_rate[i] * (1.35 - sk)
        row.append('ok' if ok else 'no')
        colmiss[i] += 0 if ok else 1
    cells[n] = row
DONE = sorted([(n, round(100 * cells[n].count('ok') / 20), w) for n, _, w in DONE], key=lambda x: -x[1])
order = [n for n, _, _ in DONE] + [n for n, _ in STARTED] + NOT
head = ''.join(f'<th>{i + 1}</th>' for i in range(20))
hrows = ''
for n in order:
    sc = {d[0]: d[1] for d in DONE}.get(n)
    score = f'<span class="sc {scls(sc)}">{sc}%</span>' if sc else ('<span class="st ns">Not started</span>' if n in NOT else f'<span class="st">{dict(STARTED)[n]} of 20</span>')
    hrows += f'<tr><td class="l"><a href="#" style="color:inherit;text-decoration:none">{n}</a></td>' + ''.join(f'<td class="c {c}"></td>' for c in cells[n]) + f'<td class="s">{score}</td></tr>'
hrows += '<tr class="colsum"><td class="l" style="color:var(--muted);font-size:12.5px">Missed by</td>' + ''.join(f'<td class="c">{m or ""}</td>' for m in colmiss) + '<td></td></tr>'
grid = f'''<div class="hmkey"><span><i style="background:#4CAF6E"></i>Right</span><span><i style="background:#E35D4F"></i>Wrong</span><span><i style="background:#EEF2F7"></i>Not answered yet</span></div>
<div class="grid"><table class="hm"><colgroup><col style="width:120px">{"<col>" * 20}<col style="width:112px"></colgroup><thead><tr><th class="l">Student</th>{head}<th class="l" style="padding-left:10px">Score</th></tr></thead><tbody>{hrows}</tbody></table></div>'''

TEXTS = [q for _, q, *_ in QS]
TOPICS = [t for t, *_ in QS]
PICKS = [pk for _, _, _, pk, _, _ in QS]
FLAGS = [f for *_, f in QS]
answered = [sum(1 for n in order if cells[n][i] != 'na') for i in range(20)]
ranked = sorted(range(20), key=lambda i: -(colmiss[i] / answered[i] if answered[i] else 0))[:6]
QROWS = []
for j, i in enumerate(sorted(ranked, key=lambda i: (TOPICS[ranked.index(i)] != TOPICS[0], -(colmiss[i] / answered[i])))):
    k = ranked.index(i)
    QROWS.append((TOPICS[k], f'{i + 1}. ' + TEXTS[k], round(100 * colmiss[i] / answered[i]), PICKS[k], colmiss[i], answered[i], FLAGS[k]))


def questions(compact=False):
    out, last = '', None
    for t, q, w, pk, n, a, f in QROWS:
        if t != last:
            out += f'<p class="qtopic">{t}</p>'
            last = t
        out += (f'<div class="qr"><div><div class="q">{q}{"<span class=\"flag\">flagged as confusing</span>" if f else ""}</div>'
                f'<div class="pk">{n} of {a} wrong &middot; most picked <b>{pk}</b></div></div>'
                f'<div><div class="wb"><i style="width:{w}%"></i></div><div class="wl">{w}% wrong</div></div></div>')
    return out


def tabs(active):
    return f'<div class="tabs2" role="tablist"><span class="{"on" if active == "s" else ""}">Students<b>18</b></span><span class="{"on" if active == "q" else ""}">Questions<b>20</b></span></div>'


def page(title, body, primary=None):
    h = HEAD.format(title=title, A=A, extra=EXTRA + X6).replace('<main class="r3 r3-home d5 lx" data-cover="site">',
        NAVO.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch as oa" data-cover="apbio">' + '<div class="lvt-demo' + NAVO.split('<div class="lvt-demo')[1])
    return h + (band(primary) if primary else band()) + '<div class="hwrap">' + body + '</div><div style="height:80px"></div>' + FOOT.format(A=A, script='')


open(OUT + 'one-1s.html', 'w').write(page('One assignment V1 students', f'<div class="up"><section class="light">{tabs("s")}{students_table()}</section></div>'))
open(OUT + 'one-1q.html', 'w').write(page('One assignment V1 questions', f'<div class="up"><section class="light">{tabs("q")}{questions()}</section></div>'))

open(OUT + 'one-2.html', 'w').write(page('One assignment V2', f'''<div class="up two">
<section class="light"><h2>Students</h2>{students_table()}</section>
<section class="light"><h2>Most missed questions</h2>{questions()}<p style="margin:14px 0 0;font:800 14px var(--font-ui)"><a href="#">All 20 questions</a></p></section></div>'''))

# V3: Wayground-style grid of students by question, then the questions
open(OUT + 'one-3.html', 'w').write(page('One assignment V3', f'''<div class="up stack">
<section class="light"><h2>Every answer</h2>{grid}</section>
<section class="light"><h2>Most missed questions</h2>{questions()}</section></div>'''))
print('ok')

# Final: tabs Students / Questions, with a List | Grid switch on Students (owner idea 2026-12-02)
X7 = '''
.oa .tabrow{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px}
.oa .tabrow .tabs2{margin:0}
.oa .seg2{display:inline-flex;border:1.5px solid var(--line);border-radius:12px;padding:3px;background:#F4F6F9}
.oa .seg2 span{padding:7px 14px;border-radius:9px;font:800 14px var(--font-ui);color:var(--muted)}
.oa .seg2 span.on{background:var(--white);color:var(--ink);box-shadow:0 1px 3px rgba(11,26,51,.18)}
.oa .qopen{background:#FAFBFC;border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:4px 0 12px}
.oa .asplit{display:grid;gap:8px;margin:0 0 12px}
.oa .asplit{max-width:560px}.oa .asplit div{display:grid;grid-template-columns:30px minmax(0,1fr) 70px;gap:10px;align-items:center;font:700 14px var(--font-ui);color:var(--ink)}
.oa .asplit .sb{height:10px;border-radius:99px;background:#EEF2F7;overflow:hidden}.oa .asplit .sb i{display:block;height:100%;background:#E35D4F}
.oa .asplit .ok .sb i{background:#4CAF6E}
.oa .asplit .n{color:var(--muted);text-align:right}
.oa .who{font:700 13.5px var(--font-ui);color:var(--muted);margin:0}.oa .who b{color:var(--ink)}
'''


def tabrow(tab, view=None):
    sw = f'<div class="seg2" role="group" aria-label="View"><span class="{"on" if view == "list" else ""}">List</span><span class="{"on" if view == "grid" else ""}">Grid</span></div>' if tab == 's' else ''
    return f'<div class="tabrow">{tabs(tab)}{sw}</div>'


def questions_open():
    html = questions()
    row = QROWS[1]
    qn = int(row[1].split('.')[0]) - 1
    wrong = [n for n in order if cells[n][qn] == 'no']
    right = row[5] - row[4]
    b = row[4] - 1
    def bar(letter, n, ok=False):
        return (f'<div class="{"ok" if ok else ""}"><span>{letter}</span><span class="sb"><i style="width:{round(100 * n / row[5])}%"></i></span>'
                f'<span class="n">{n}{" &middot; right" if ok else ""}</span></div>')
    panel = (f'<div class="qopen"><div class="asplit">{bar("A", right, True)}{bar("B", b)}{bar("C", 1)}{bar("D", 0)}</div>'
             f'<p class="who">Got it wrong: <b>{", ".join(wrong)}</b></p></div>')
    start = html.index('class="qr"', html.index('class="qr"') + 1)
    i = html.index('</div></div></div>', start) + len('</div></div></div>')
    return html[:i] + panel + html[i:]


def page7(title, body):
    h = HEAD.format(title=title, A=A, extra=EXTRA + X6 + X7).replace('<main class="r3 r3-home d5 lx" data-cover="site">',
        NAVO.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch as oa" data-cover="apbio">' + '<div class="lvt-demo' + NAVO.split('<div class="lvt-demo')[1])
    return h + band() + '<div class="hwrap">' + body + '</div><div style="height:80px"></div>' + FOOT.format(A=A, script='')


open(OUT + 'one-f-list.html', 'w').write(page7('One assignment: list', f'<div class="up"><section class="light">{tabrow("s", "list")}{students_table()}</section></div>'))
open(OUT + 'one-f-grid.html', 'w').write(page7('One assignment: grid', f'<div class="up"><section class="light">{tabrow("s", "grid")}{grid}</section></div>'))
open(OUT + 'one-f-q.html', 'w').write(page7('One assignment: questions', f'<div class="up"><section class="light">{tabrow("q")}{questions_open()}</section></div>'))
print('final')
