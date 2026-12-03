"""One topic (2.3 Plasma Membrane, Period 3): three layouts. Wrong ideas come from the bank's own explanation of each wrong option."""
src = open('/home/claude/shots/mk12.py').read()
ns = {}
exec(src.split("BC = {")[0], ns)
HEAD, FOOT, A, OUT, EXTRA, X, X9, XG, XR, XRD, NAVS = (ns[k] for k in ['HEAD', 'FOOT', 'A', 'OUT', 'EXTRA', 'X', 'X9', 'XG', 'XR', 'XRD', 'NAVS'])

WRONG = [  # idea, students, names, question, picked letter, why it's wrong
    ('Thinks cholesterol always makes the membrane stiffer', 7, 'Ben A., Zoe N., Lucas D., Grace Y., Omar F., Mia R., Eli H.',
     'Membranes loaded with extra cholesterol at 15 &deg;C: predict the result.', 'A', 'Cholesterol stiffens the membrane at high temperatures but keeps it more fluid at low temperatures.'),
    ('Thinks cold destroys membrane proteins', 6, 'Ben A., Lucas D., Grace Y., Leo W., Kai S., Zoe N.',
     'Which explanation best accounts for the difference between the two temperatures?', 'A', 'Moderate cold slows molecules but does not denature proteins, and the labels are still visible at 15 &deg;C.'),
    ('Mixes up fluidity with the share of unsaturated fatty acids', 5, 'Omar F., Mia R., Jordan P., Ava M., Sam T.',
     'Which statement best describes the data in the table?', 'C', 'Fluidity stays between 0.50 and 0.53; 38 is a percentage of unsaturated fatty acids, not a fluidity value.'),
]
QS = [('Membranes loaded with extra cholesterol at 15 &deg;C: predict the result.', 63, 'A', 16, 'graph'),
      ('Which explanation best accounts for the difference between the two temperatures?', 60, 'A', 15, 'graph'),
      ('Which statement best describes the data in the table?', 53, 'C', 15, 'table'),
      ('A skeptic says the colors mix because new labeled proteins are made. Which test answers him?', 47, 'B', 17, ''),
      ('Which statement best describes the results?', 41, 'B', 17, 'graph'),
      ('Why does a membrane with more unsaturated fatty acids stay fluid at 15 &deg;C?', 41, 'D', 17, '')]
GROUPS = [('Struggling', 'under 50% on 2.3', 'r', ['Ben A.', 'Zoe N.', 'Lucas D.', 'Grace Y.', 'Omar F.'], 'Assign practice to these 5'),
          ('Getting there', '50 to 79%', 'y', ['Mia R.', 'Eli H.', 'Leo W.', 'Jordan P.', 'Ava M.', 'Kai S.', 'Sam T.', 'Priya K.'], 'Assign practice to these 8'),
          ('Got it', '80% or more', 'g', ['Theo B.', 'Marcus O.', 'Rosa G.', 'Dev L.', 'Nora C.'], 'Give them 2.4 next')]
RES = [('Notes', '2.3 Plasma Membrane', '6 min read'), ('Interactive lesson', 'Membrane fluidity', '12 min'), ('Video', 'The fluid mosaic model', '8 min')]

XT = '''
.ot .band.tm-sb .hwrap{padding-bottom:96px}
.ot .bandbtns .btn-chan{background:var(--gold);color:#0B1A33}
.ot .bandbtns .btn-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45)}
.ot .lede b{color:#fff}
.ot .wi{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 16px;padding:16px 0;border-top:1px solid var(--line);align-items:start}
.ot .wi:first-of-type{border-top:0;padding-top:6px}
.ot .wi h3{font:800 16.5px var(--font-ui);color:var(--ink);margin:0}
.ot .wi h3 span{display:inline-block;margin-left:8px;font:800 12.5px var(--font-ui);color:#A33B26;background:#FBE0DA;border-radius:999px;padding:2px 9px;vertical-align:2px}
.ot .wi .q{font:700 14px var(--font-ui);color:var(--muted);margin:6px 0 0}
.ot .wi .q b{color:var(--ink)}
.ot .wi .why{grid-column:1/2;font:700 14px/1.5 var(--font-ui);color:var(--ink);background:#F4F8F5;border-left:3px solid #2E8B57;border-radius:0 10px 10px 0;padding:8px 12px;margin:8px 0 0}
.ot .wi .why b{color:#1F6B3A}
.ot .wi .who{grid-column:1/2;font:700 13.5px var(--font-ui);color:var(--muted);margin:6px 0 0}.ot .wi .who b{color:var(--ink)}
.ot .wi .bb{display:flex;gap:8px;align-items:center;grid-row:1/3;grid-column:2}
.ot .gp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.ot .gc{border:1.5px solid var(--line);border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}
.ot .gc.r{border-color:#F0B8AD;background:#FFF8F6}.ot .gc.y{border-color:#F2D58A;background:#FFFBEF}.ot .gc.g{border-color:#B8DEC4;background:#F5FBF7}
.ot .gc h3{font:800 16px var(--font-ui);margin:0;color:var(--ink)}.ot .gc h3 small{font:700 12.5px var(--font-ui);color:var(--muted);margin-left:6px}
.ot .gc p{margin:0;font:700 14px/1.5 var(--font-ui);color:var(--ink)}
.ot .gc .btn2{align-self:flex-start;margin-top:auto}
.ot .rs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.ot .rc{border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;text-decoration:none}
.ot .rc small{display:block;font:800 11.5px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}
.ot .rc b{display:block;font:800 15px var(--font-ui);color:var(--ink);margin:3px 0}.ot .rc span{font:700 13px var(--font-ui);color:var(--muted)}
.ot .ql{display:grid;grid-template-columns:28px minmax(0,1fr) 150px;gap:14px;align-items:center;padding:11px 0;border-top:1px solid var(--line)}
.ot .ql:first-of-type{border-top:0}
.ot .ql .n{font:900 14px var(--font-ui);color:var(--muted)}.ot .ql b{font:800 14.5px var(--font-ui);color:var(--ink)}
.ot .ql small{display:block;font:700 12.5px var(--font-ui);color:var(--muted);margin-top:2px}
.ot .ql .wb{height:8px;border-radius:99px;background:#EEF2F7;overflow:hidden}.ot .ql .wb i{display:block;height:100%;background:#D9534F}
.ot .ql .wl{font:800 12.5px var(--font-ui);color:#B4412F;margin-top:4px}
.ot .tag2{display:inline-block;margin-left:6px;font:800 11px var(--font-ui);color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:0 7px}
.ot .side{display:grid;gap:20px;align-content:start}
.ot .lay{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:20px;align-items:start}
.ot .wnd{padding:12px 0;border-top:1px solid var(--line)}.ot .wnd:first-of-type{border-top:0}
.ot .wnd h3{font:800 15px var(--font-ui);margin:0 0 4px}.ot .wnd h3 i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}
.ot .wnd p{margin:0 0 8px;font:700 13.5px/1.5 var(--font-ui);color:var(--ink)}
.ot .rl{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid var(--line);font:700 14px var(--font-ui)}.ot .rl:first-of-type{border-top:0}
.ot .rl b{color:var(--ink)}.ot .rl span{color:var(--muted)}
.ot .qopen{background:#FAFBFC;border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:2px 0 10px 42px}
.ot .sp div{display:grid;grid-template-columns:24px minmax(0,1fr) 60px;gap:10px;align-items:center;font:700 13.5px var(--font-ui);margin:4px 0}
.ot .sp .sb{height:9px;border-radius:99px;background:#EEF2F7;overflow:hidden}.ot .sp .sb i{display:block;height:100%;background:#E35D4F}.ot .sp .ok .sb i{background:#4CAF6E}
.ot .sp .n{color:var(--muted);text-align:right}
.ot .qopen .why{font:700 13.5px/1.5 var(--font-ui);color:var(--ink);margin:8px 0 0}.ot .qopen .why b{color:#A33B26}
@media(max-width:900px){.ot .gp,.ot .rs,.ot .lay{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.ot .wi{grid-template-columns:minmax(0,1fr)}.ot .wi .bb{grid-row:auto!important;grid-column:1!important;flex-wrap:wrap}.ot .ql{grid-template-columns:24px minmax(0,1fr)}.ot .ql>div:last-child{grid-column:2}.ot .qopen{margin-left:0}.ot .bandbtns .btn-chan{flex-basis:100%;text-align:center}}
'''


def band():
    return '''<section class="band short tm-sb"><div class="hwrap"><div>
<nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">2.3 Plasma Membrane</span></nav>
<p class="issue">AP&reg; Biology &middot; Unit 2 &middot; Period 3 <i></i></p><h1 class="deck">2.3 Plasma Membrane</h1>
<p class="lede"><b>52% right</b> &middot; 13 of 18 students under 80% &middot; class mastery 48%, other classes 61%</p>
<div class="bandbtns" style="margin-top:14px"><a class="btn-chan" href="#">Assign practice on 2.3</a><a class="btn-ghost" href="#">Show a question on screen</a></div></div></div></section>'''


def page(title, body):
    h = HEAD.format(title=title, A=A, extra=EXTRA + X + X9 + XG + XR + XRD + XT).replace('<main class="r3 r3-home d5 lx" data-cover="site">',
        NAVS.replace('class="course-nav__link active" aria-current="page">Students</a>', 'class="course-nav__link">Students</a>').replace('<a href="#" class="course-nav__link">Class</a>', '<a href="#" class="course-nav__link active" aria-current="page">Class</a>').split('<div class="lvt-demo')[0]
        + '<main class="r3 r3-inner d5 lx yc ch as st9 gb rd ot" data-cover="apbio">' + '<div class="lvt-demo' + NAVS.split('<div class="lvt-demo')[1])
    return h + band() + '<div class="hwrap">' + body + '</div><div style="height:80px"></div>' + FOOT.format(A=A, script='')


def wrong(names=True):
    return ''.join(f'<div class="wi"><div><h3>{t}<span>{n} students</span></h3><p class="q">Picked <b>{l}</b> on &ldquo;{q}&rdquo;</p></div>'
                   f'<div class="bb"><span class="btn2">Show on screen</span><span class="btn2">Assign to these {n}</span></div>'
                   f'<p class="why" style="grid-row:2"><b>Why it&rsquo;s wrong:</b> {w}</p>{f"<p class=\"who\"><b>Who:</b> {who}</p>" if names else ""}</div>' for t, n, who, q, l, w in WRONG)


def groups():
    return '<div class="gp">' + ''.join(f'<div class="gc {c}"><h3>{t}<small>{s}</small></h3><p>{", ".join(ns_)}</p><span class="btn2{" g" if c == "r" else ""}">{b}</span></div>' for t, s, c, ns_, b in GROUPS) + '</div>'


def res():
    return '<div class="rs">' + ''.join(f'<a class="rc" href="#"><small>{k}</small><b>{t}</b><span>{m}</span></a>' for k, t, m in RES) + '</div>'


def qlist(open_first=False):
    out = ''
    for i, (q, w, l, n, tg) in enumerate(QS):
        out += (f'<div class="ql"><span class="n">{i + 1}.</span><div><b>{q}</b>{f"<span class=\"tag2\">{tg}</span>" if tg else ""}<small>{round(w * n / 100)} of {n} wrong &middot; most picked {l}</small></div>'
                f'<div><div class="wb"><i style="width:{w}%"></i></div><div class="wl">{w}% wrong</div></div></div>')
        if open_first and i == 0:
            out += ('<div class="qopen"><div class="sp"><div><span>A</span><span class="sb"><i style="width:63%"></i></span><span class="n">10</span></div>'
                    '<div class="ok"><span>B</span><span class="sb"><i style="width:37%"></i></span><span class="n">6 &middot; right</span></div>'
                    '<div><span>C</span><span class="sb"><i style="width:0%"></i></span><span class="n">0</span></div><div><span>D</span><span class="sb"><i style="width:0%"></i></span><span class="n">0</span></div></div>'
                    '<p class="why"><b>A:</b> Cholesterol stiffens the membrane at high temperatures but keeps it more fluid at low temperatures.</p>'
                    '<p class="who" style="font:700 13.5px var(--font-ui);color:var(--muted);margin:6px 0 0">Picked A: <b style="color:var(--ink)">Ben A., Zoe N., Lucas D., Grace Y., Omar F., Mia R., Eli H., Leo W., Kai S., Jordan P.</b></p></div>')
    return out


# 1. One page: wrong ideas first, then who needs what, then reteach, then all questions
p1 = (f'<div class="up stack"><section class="light"><h2>The wrong ideas</h2><p class="mut" style="margin:0 0 6px">From the answers they picked, most common first.</p>{wrong()}</section>'
      f'<section class="light"><h2>Who needs what</h2>{groups()}</section>'
      f'<section class="light"><h2>Reteach it</h2><p class="mut" style="margin:0 0 12px">This topic in the course, ready to show or assign.</p>{res()}</section>'
      f'<section class="light"><h2>Every question, most missed first</h2>{qlist()}</section></div>')
open(OUT + 'ot-1.html', 'w').write(page('One topic 1', p1))

# 2. Questions first with one opened, groups and reteach on the side
side = ('<aside class="side"><section class="light"><h2>Who needs what</h2>' + ''.join(
    f'<div class="wnd"><h3><i style="background:{ {"r": "#D9534F", "y": "#E0A526", "g": "#2E8B57"}[c]}"></i>{t} <small style="color:var(--muted);font-weight:700">{s}</small></h3><p>{", ".join(ns_)}</p><span class="btn2">{b}</span></div>' for t, s, c, ns_, b in GROUPS)
    + '</section><section class="light"><h2>Reteach it</h2>' + ''.join(f'<div class="rl"><b>{k}: {t}</b><span>{m}</span></div>' for k, t, m in RES) + '</section></aside>')
p2 = f'<div class="up lay"><section class="light"><h2>Questions, most missed first</h2>{qlist(True)}</section>{side}</div>'
open(OUT + 'ot-2.html', 'w').write(page('One topic 2', p2))

# 3. Small groups first (IXL style, but with the wrong idea each group holds)
p3 = (f'<div class="up stack"><section class="light"><h2>Plan small groups</h2><p class="mut" style="margin:0 0 12px">Grouped by how they did on 2.3 this week.</p>{groups()}</section>'
      f'<section class="light"><h2>The wrong ideas behind it</h2>{wrong(False)}</section>'
      f'<section class="light"><h2>Reteach it</h2>{res()}</section></div>')
open(OUT + 'ot-3.html', 'w').write(page('One topic 3', p3))
print('ok')

# 4. Calmer (owner 2026-12-02: less overwhelming, same features): one box with tabs, one line per item, details on click
X4 = '''
.ot .rt{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin:0 0 14px;font:700 14px var(--font-ui);color:var(--muted)}
.ot .rt a{color:var(--accent);font-weight:800}
.ot .row1{display:grid;grid-template-columns:14px minmax(0,1fr) auto auto;gap:14px;align-items:center;padding:14px 0;border-top:1px solid var(--line)}
.ot .row1:first-of-type{border-top:0}
.ot .row1 .ch{width:9px;height:9px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(-45deg)}
.ot .row1.open .ch{transform:rotate(45deg) translate(-2px,-2px)}
.ot .row1 b{font:800 15.5px var(--font-ui);color:var(--ink)}
.ot .row1 .cnt{font:800 13.5px var(--font-ui);color:var(--muted);white-space:nowrap}
.ot .det{margin:0 0 14px 28px;padding:12px 14px;background:#FAFBFC;border:1px solid var(--line);border-radius:12px;font:700 14px/1.5 var(--font-ui);color:var(--ink)}
.ot .det p{margin:0 0 8px}.ot .det p:last-child{margin:0}.ot .det .mt{color:var(--muted)}.ot .det .lk2{color:var(--accent);font-weight:800}
.ot .gstrip{display:flex;gap:8px;flex-wrap:wrap}
.ot .gstrip span{border:1.5px solid var(--line);border-radius:999px;padding:6px 12px;font:800 13.5px var(--font-ui);color:var(--ink);background:var(--white)}
.ot .gstrip span i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:7px}
@media(max-width:600px){.ot .row1{grid-template-columns:14px minmax(0,1fr) auto}.ot .row1 .btn2{grid-column:2/4;justify-self:start}.ot .det{margin-left:0}}
'''
def band4():
    return '''<section class="band short tm-sb"><div class="hwrap"><div>
<nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">2.3 Plasma Membrane</span></nav>
<p class="issue">AP&reg; Biology &middot; Unit 2 &middot; Period 3 <i></i></p><h1 class="deck">2.3 Plasma Membrane</h1>
<p class="lede"><b>52% right</b> &middot; other classes 61%</p>
<div class="bandbtns" style="margin-top:14px"><a class="btn-chan" href="#">Assign practice on 2.3</a></div></div></div></section>'''


def page4(title, body):
    return page(title, body).replace(band(), band4()).replace('</style>', X4 + '</style>', 1)


def rows4():
    out = ''
    for i, (t, n, who, q, l, w) in enumerate(WRONG):
        out += f'<div class="row1{" open" if i == 0 else ""}"><span class="ch"></span><b>{t}</b><span class="cnt">{n} students</span><span class="btn2">Assign to these {n}</span></div>'
        if i == 0:
            out += (f'<div class="det"><p><span class="mt">Why it&rsquo;s wrong:</span> {w}</p><p><span class="mt">From:</span> picked {l} on &ldquo;{q}&rdquo;</p>'
                    f'<p><span class="mt">Who:</span> {who}</p><p><a class="lk2" href="#">Show this question on screen</a></p></div>')
    return out


GSTRIP = ('<div class="gstrip"><span><i style="background:#D9534F"></i>5 struggling</span><span><i style="background:#E0A526"></i>8 getting there</span><span><i style="background:#2E8B57"></i>5 got it</span></div>')
TABS4 = lambda on: '<div class="tabs2" role="tablist" style="margin:0 0 14px">' + ''.join(f'<span class="{"on" if k == on else ""}">{k}</span>' for k in ['Wrong ideas', 'Questions', 'Students']) + '</div>'
RT = '<div class="rt"><span>Reteach:</span><a href="#">Notes</a><a href="#">Interactive lesson</a><a href="#">Video</a></div>'
open(OUT + 'ot-4.html', 'w').write(page4('One topic calmer', f'<div class="up"><section class="light">{TABS4("Wrong ideas")}{RT}{rows4()}</section></div>'))
stu = ''.join(f'<div class="row1"><span class="ch"></span><b>{t} <span class="cnt" style="margin-left:6px">{s}</span></b><span class="cnt">{len(ns_)} students</span><span class="btn2">{b.replace(" to these " + str(len(ns_)), "")}</span></div>' for t, s, c, ns_, b in GROUPS)
open(OUT + 'ot-4s.html', 'w').write(page4('One topic calmer students', f'<div class="up"><section class="light">{TABS4("Students")}{RT}{stu}</section></div>'))
print('ok4')

# Calmer tabs with one item opened in each (owner asked to see all three)
def qrows4():
    out = ''
    for i, (q, w, l, n, tg) in enumerate(QS):
        out += (f'<div class="row1{" open" if i == 0 else ""}"><span class="ch"></span><b>{q}</b><span class="cnt" style="color:#B4412F">{w}% wrong</span><span class="cnt">most picked {l}</span></div>')
        if i == 0:
            out += ('<div class="det"><div class="sp" style="max-width:520px"><div><span>A</span><span class="sb"><i style="width:63%"></i></span><span class="n">10</span></div>'
                    '<div class="ok"><span>B</span><span class="sb"><i style="width:37%"></i></span><span class="n">6 &middot; right</span></div>'
                    '<div><span>C</span><span class="sb"><i style="width:0%"></i></span><span class="n">0</span></div><div><span>D</span><span class="sb"><i style="width:0%"></i></span><span class="n">0</span></div></div>'
                    '<p style="margin-top:10px"><span class="mt">Why A is wrong:</span> Cholesterol stiffens the membrane at high temperatures but keeps it more fluid at low temperatures.</p>'
                    '<p><span class="mt">Picked A:</span> Ben A., Zoe N., Lucas D., Grace Y., Omar F., Mia R., Eli H., Leo W., Kai S., Jordan P.</p>'
                    '<p><a class="lk2" href="#">Show this question on screen</a> &nbsp; <a class="lk2" href="#">Assign it to the 10</a></p></div>')
    return out


def srows4():
    out = ''
    for i, (t, s, c, ns_, b) in enumerate(GROUPS):
        dot = {"r": "#D9534F", "y": "#E0A526", "g": "#2E8B57"}[c]
        out += (f'<div class="row1{" open" if i == 0 else ""}"><span class="ch"></span><b><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:{dot};margin-right:8px"></i>{t} <span class="cnt" style="margin-left:6px">{s}</span></b>'
                f'<span class="cnt">{len(ns_)} students</span><span class="btn2">{b}</span></div>')
        if i == 0:
            out += ('<div class="det"><p><span class="mt">Who:</span> Ben A. (31%), Zoe N. (35%), Lucas D. (38%), Grace Y. (44%), Omar F. (47%)</p>'
                    '<p><span class="mt">Wrong ideas they hold:</span> cholesterol always stiffens (5 of 5), cold destroys proteins (4 of 5)</p>'
                    '<p><a class="lk2" href="#">Open each student</a></p></div>')
    return out


open(OUT + 'ot-4q.html', 'w').write(page4('One topic calmer questions', f'<div class="up"><section class="light">{TABS4("Questions")}{RT}{qrows4()}</section></div>'))
open(OUT + 'ot-4s.html', 'w').write(page4('One topic calmer students', f'<div class="up"><section class="light">{TABS4("Students")}{RT}{srows4()}</section></div>'))
print('ok5')
