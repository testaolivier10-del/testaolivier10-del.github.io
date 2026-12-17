"""Your classes: three layouts on the site's real CSS (a teacher with three classes on a busy day)."""
ns = {}
exec(open('/home/claude/shots/mk.py').read().split("# ---------- A:")[0], ns)
HEAD, FOOT, A, OUT = ns['HEAD'], ns['FOOT'], ns['A'], ns['OUT']

CLASSES = [
    dict(k='apbio', course='AP&reg; Biology', name='Period 3', n=18, code='K7QH2MXP', next='Unit 4 practice: signal transduction', due='due tomorrow',
         done=6, started=7, notyet=5, avg='57%', unit='Unit 4'),
    dict(k='apbio', course='AP&reg; Biology', name='Period 5', n=24, code='M3RT8KWB', next='Unit 4 practice: signal transduction', due='due tomorrow',
         done=15, started=6, notyet=3, avg='64%', unit='Unit 4'),
    dict(k='apchem', course='AP&reg; Chemistry', name='AP Chem', n=27, code='Q9LD4ZNA', next='Unit 3 quiz: intermolecular forces', due='due Fri, Dec 4',
         done=11, started=4, notyet=12, avg='61%', unit='Unit 3', co='co-teaching with Mr. Torres'),
]
NEEDS = [
    ('Period 3', '5 students haven&rsquo;t started Unit 4 practice, due tomorrow', 'Rosa G., Kai S., Jordan P. and 2 more', [('See who', 0), ('Copy their names', 1)]),
    ('Period 3', '7 free responses to score', 'Free response: heat and beet membranes, due tomorrow', [('Score them', 1)]),
    ('Period 5', 'The class is stuck on 2.3 Plasma Membrane', '68% of this week&rsquo;s answers on it were wrong', [('See the questions', 0), ('Assign practice', 1)]),
    ('AP Chem', '12 of 27 haven&rsquo;t started the Unit 3 quiz, due Friday', 'Mr. Torres assigned it on Monday', [('See who', 0)]),
]

EXTRA = '''
.yc .band.tm-sb .hwrap{padding-bottom:96px}
.yc .bandtop{display:flex;justify-content:space-between;align-items:flex-end;gap:18px;flex-wrap:wrap}
.yc .bandbtns{display:flex;gap:10px;flex-wrap:wrap}
.yc .bandbtns .btn-chan{background:var(--gold);color:#0B1A33}
.yc .bandbtns .btn-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45)}
.yc .trialpill{display:inline-flex;gap:8px;align-items:center;margin:12px 0 0;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);color:#fff;font:700 14px var(--font-ui)}
.yc .trialpill a{color:var(--bac);font-weight:800}
.yc .up{position:relative;z-index:3;margin-top:-70px}
.yc .needs{background:var(--r3-navy);color:#fff;border-radius:22px;padding:22px 26px;box-shadow:0 30px 60px -36px rgba(11,26,51,.6)}
.yc .needs h2{color:#fff;font:900 22px var(--display);margin:0 0 6px;letter-spacing:-.02em}
.yc .nrow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:center;padding:14px 0;border-top:1px solid rgba(255,255,255,.12)}
.yc .nrow:first-of-type{border-top:0}
.yc .nrow b{display:block;font-size:16px}.yc .nrow small{color:rgba(255,255,255,.7);font-size:13.5px}
.yc .ntag{display:inline-block;font:800 12px var(--font-ui);color:#0B1A33;background:var(--bac);border-radius:999px;padding:2px 9px;margin:0 0 4px}
.yc .nbtns{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.yc .nbtns .g{background:var(--gold);color:#0B1A33;border:0}
.yc .nbtns .o{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.4)}
.yc .nbtns span{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:10px;font:800 14px var(--font-ui)}
.yc .cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.yc .cc{background:var(--white);border:1px solid var(--line);border-radius:20px;overflow:hidden;box-shadow:0 18px 40px -34px rgba(11,26,51,.45);display:flex;flex-direction:column}
.yc .cc .strip{height:84px;background-size:cover;background-position:center}
.yc .cc .in{padding:16px 18px 18px;display:flex;flex-direction:column;gap:10px;flex:1}
.yc .cc .tt{display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.yc .cc .nm{font:900 22px var(--display);letter-spacing:-.02em;color:var(--ink);margin:0}
.yc .cc .meta{font-size:13.5px;color:var(--muted);margin:0}
.yc .cc .co{font:800 12px var(--font-ui);color:var(--muted);background:var(--bg2,#EEF2F7);border-radius:999px;padding:3px 9px;align-self:flex-start}
.yc .due{border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.yc .due p{margin:0;font-size:13px;color:var(--muted)}.yc .due b{display:block;font-size:15px;color:var(--ink);margin:2px 0 8px}
.yc .bar{display:flex;height:8px;border-radius:99px;overflow:hidden;background:#EEF2F7}
.yc .bar i{display:block;height:100%}.yc .bar .d{background:#2E8B57}.yc .bar .s{background:#F2B93B}
.yc .leg{display:flex;gap:12px;flex-wrap:wrap;font-size:12.5px;color:var(--muted);margin-top:6px}
.yc .leg em{font-style:normal;font-weight:800;color:var(--ink)}
.yc .leg .ns{color:#B4412F}
.yc .qa{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto}
.yc .links{display:flex;gap:10px 22px;flex-wrap:wrap;align-items:center;margin:26px 0 0;padding:16px 0 0;border-top:1px solid var(--line);font-size:14.5px}
.yc .links a{font-weight:800}
.yc .links span{color:var(--muted)}
.yc .sec2{margin-top:30px}
.yc h3.lbl{font:800 13px var(--font-ui);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:0 0 12px}
/* V2 rows */
.yc .rows{display:grid;gap:14px}
.yc .rw{display:grid;grid-template-columns:120px minmax(0,1.1fr) minmax(0,1.4fr) auto;gap:20px;align-items:center;background:var(--white);border:1px solid var(--line);border-radius:20px;padding:14px 18px 14px 14px;box-shadow:0 18px 40px -34px rgba(11,26,51,.45)}
.yc .rw .th{width:120px;height:76px;border-radius:12px;background-size:cover;background-position:center}
.yc .rw .alert{font-size:13.5px;color:#B4412F;font-weight:800;margin:6px 0 0}
.yc .rw .alert.ok{color:#2E7D4F}
.yc .rw .qa{margin:0;justify-content:flex-end}
/* V3 two columns */
.yc .split{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:22px;align-items:start}
.yc .split .cards{grid-template-columns:repeat(2,minmax(0,1fr))}
.yc .side{display:grid;gap:16px;position:sticky;top:16px}
.yc .side .needs{padding:18px 20px}
.yc .side .nrow{grid-template-columns:minmax(0,1fr);gap:8px}
.yc .side .nbtns{justify-content:flex-start}
.yc .week{display:grid;gap:6px}
.yc .day{display:grid;grid-template-columns:62px minmax(0,1fr);gap:10px;align-items:start;border-top:1px solid var(--line);padding:8px 0 4px}
.yc .day.today p{color:var(--accent)}
.yc .day p{margin:3px 0 0;font:800 13px var(--font-ui);color:var(--muted)}
.yc .day div{display:flex;flex-wrap:wrap;gap:6px}
.yc .day span{display:inline-block;font:700 13px/1.25 var(--font-ui);border-radius:8px;padding:5px 9px;color:#0B1A33}
.yc .day em{font-style:normal;color:var(--muted);font-size:13px;padding-top:4px}
.yc .day .bio{background:#E4F1DD}.yc .day .chem{background:#E3EAFA}
@media(max-width:1000px){.yc .split{grid-template-columns:minmax(0,1fr)}.yc .side{position:static}}
@media(max-width:900px){.yc .cards,.yc .split .cards{grid-template-columns:minmax(0,1fr)}.yc .rw{grid-template-columns:90px minmax(0,1fr)}.yc .rw .th{width:90px;height:60px}.yc .rw>.mid,.yc .rw>.qa{grid-column:1/-1}.yc .rw .qa{justify-content:flex-start}}
@media(max-width:600px){.yc .nrow{grid-template-columns:minmax(0,1fr)}.yc .nbtns{justify-content:flex-start}.yc .needs{padding:18px}.yc .up{margin-top:-56px}}
'''


def band(lede_extra=''):
    return f'''<section class="band short tm-sb"><div class="hwrap"><div>
<div class="bandtop"><div><p class="issue">LevlPrep &middot; For teachers <i></i></p><h1 class="deck">Your classes</h1>
<p class="lede">Wednesday, December 2 &middot; 3 classes, 69 students{lede_extra}</p>
<p class="trialpill">Free trial: 21 days left &middot; <a href="#">Get Class Premium</a></p></div>
<div class="bandbtns"><a class="btn-chan" href="#">Assign to several classes</a><a class="btn-ghost" href="#">+ New class</a></div></div>
</div></div></section>'''


def needs(title='What needs you today', tags=True):
    rows = ''.join(f'''<div class="nrow"><div>{f'<span class="ntag">{c}</span>' if tags else ''}<b>{t}</b></div>
<div class="nbtns">{''.join(f'<span class="{"g" if g else "o"}">{l}</span>' for l, g in btns)}</div></div>''' for c, t, s, btns in NEEDS)
    return f'<section class="needs"><h2>{title}</h2>{rows}</section>'


def bar(c):
    tot = c['n']
    return (f'<div class="bar"><i class="d" style="width:{c["done"] / tot * 100:.0f}%"></i><i class="s" style="width:{c["started"] / tot * 100:.0f}%"></i></div>'
            f'<div class="leg"><span><em>{c["done"]}</em> done</span><span><em>{c["started"]}</em> started</span><span class="ns"><em class="ns">{c["notyet"]}</em> not started</span></div>')


def card(c):
    return f'''<article class="cc" data-cover="{c['k']}"><div class="strip" style="background-image:url({A}covers/{c['k']}.svg)"></div><div class="in">
<div><span class="lp-pill">{c['course']}</span></div>
<div class="tt"><p class="nm">{c['name']}</p><p class="meta">{c['n']} students</p></div>
{f'<span class="co">{c["co"]}</span>' if c.get('co') else ''}
<div class="due"><p>Next due &middot; {c['due']}</p><b>{c['next']}</b>{bar(c)}</div>
<div class="qa"><a class="lp-btn sm gold" href="#">Open</a><a class="lp-btn sm ghost" href="#">Assign</a><a class="lp-btn sm ghost" href="#">Copy join link</a></div>
</div></article>'''


LINKS = '''<div class="links"><span>Less often:</span><a href="#">Co-teach a class</a><a href="#">Department view</a><a href="#">Archived classes (2)</a></div>'''


def page(title, body):
    h = HEAD.format(title=title, A=A, extra=EXTRA).replace('<main class="r3 r3-home d5 lx" data-cover="site">', '<main class="r3 r3-inner d5 lx yc" data-cover="site">')
    return h + body + '<div style="height:60px"></div>' + FOOT.format(A=A, script='')


# V1: needs first, cards below (Google Classroom's order)
v1 = page('Your classes V1', band() + f'''<div class="hwrap"><div class="up">{needs()}</div>
<div class="sec2"><h3 class="lbl">Classes</h3><div class="cards">{''.join(card(c) for c in CLASSES)}</div></div>{LINKS}</div>''')
open(OUT + 'classes-1.html', 'w').write(v1)


# V2: one wide row per class, each with its own alert line (no separate needs box)
def row(c, alert, ok=False):
    return f'''<article class="rw" data-cover="{c['k']}"><div class="th" style="background-image:url({A}covers/{c['k']}.svg)"></div>
<div><span class="lp-pill">{c['course']}</span><p class="nm" style="font:900 22px var(--display);letter-spacing:-.02em;margin:6px 0 0;color:var(--ink)">{c['name']}</p>
<p class="meta" style="margin:2px 0 0;font-size:13.5px;color:var(--muted)">{c['n']} students{' &middot; ' + c['co'] if c.get('co') else ''} &middot; now teaching {c['unit']}</p></div>
<div class="mid"><div class="due"><p>Next due &middot; {c['due']}</p><b>{c['next']}</b>{bar(c)}</div><p class="alert{' ok' if ok else ''}">{alert}</p></div>
<div class="qa"><a class="lp-btn sm gold" href="#">Open</a><a class="lp-btn sm ghost" href="#">Assign</a><a class="lp-btn sm ghost" href="#">Copy link</a></div></article>'''


alerts = [('5 not started, due tomorrow &middot; 7 free responses to score', False), ('Stuck on 2.3 Plasma Membrane (68% wrong this week)', False), ('12 not started, due Friday', False)]
v2 = page('Your classes V2', band() + f'''<div class="hwrap"><div class="up rows">{''.join(row(c, a, ok) for c, (a, ok) in zip(CLASSES, alerts))}</div>{LINKS}</div>''')
open(OUT + 'classes-2.html', 'w').write(v2)

# V3: cards left, a "Today" column right with needs and the week ahead
week = '''<section class="d5-card" style="padding:18px 20px"><p class="d5-lead" style="font-size:17px">This week</p><p class="d5-mut" style="margin:0 0 12px">Due dates in every class</p>
<div class="week"><div class="day today"><p>Today</p><div><span class="bio">Period 3 timed quiz</span></div></div><div class="day"><p>Thu 3</p><div><span class="bio">Period 3 Unit 4 practice</span><span class="bio">Period 5 Unit 4 practice</span><span class="bio">Period 3 free response</span></div></div><div class="day"><p>Fri 4</p><div><span class="chem">AP Chem Unit 3 quiz</span></div></div><div class="day"><p>Next week</p><div><em>Nothing due yet</em></div></div></div></section>'''
v3 = page('Your classes V3', band() + f'''<div class="hwrap"><div class="up split"><div class="cards">{''.join(card(c) for c in CLASSES)}</div>
<aside class="side">{needs('Today', True)}{week}</aside></div>{LINKS}</div>''')
open(OUT + 'classes-3.html', 'w').write(v3)
print('ok')
