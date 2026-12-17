"""Assign work (the builder): three layouts, every setting of today's builder kept (owner: no less flexibility)."""
src = open('/home/claude/shots/mk5.py').read()
ns = {}
exec(src.split("# V1: three boxes")[0], ns)
HEAD, FOOT, A, OUT, EXTRA, X, NAVA = ns['HEAD'], ns['FOOT'], ns['A'], ns['OUT'], ns['EXTRA'], ns['X'], ns['NAVA']

X8 = '''
.aw .band.tm-sb .hwrap{padding-bottom:96px}
.aw .bandrow{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.aw .bandrow .btn-chan{background:var(--gold);color:#0B1A33}
.aw .lay{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start}
.aw .lay3{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:20px;align-items:start}
.aw .kinds{display:flex;flex-wrap:wrap;gap:8px}
.aw .kinds span{border:1.5px solid var(--line);border-radius:999px;padding:9px 16px;font:800 14.5px var(--font-ui);color:var(--ink);background:var(--white);white-space:nowrap}
.aw .kinds span.on{background:var(--chan);border-color:var(--chan);color:var(--on-chan)}
.aw .kline{font:700 14px var(--font-ui);color:var(--muted);margin:10px 0 0}
.aw .rows .r{display:grid;grid-template-columns:170px minmax(0,1fr);gap:20px;padding:13px 0;border-top:1px solid var(--line);align-items:start}
.aw .rows .r:first-child{border-top:0;padding-top:4px}
.aw .lab{font:800 15px/1.3 var(--font-ui);color:var(--ink);padding-top:11px}
.aw .lab small{display:block;font:700 12.5px var(--font-ui);color:var(--muted);margin-top:2px}
.aw .gh{font:800 12.5px var(--font-ui);letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:22px 0 2px}
.aw .gh:first-child{margin-top:0}
.aw .sel{display:inline-flex;align-items:center;justify-content:space-between;gap:14px;min-width:200px;border:1.5px solid var(--line);border-radius:12px;padding:10px 14px;font:700 15px var(--font-ui);color:var(--ink);background:var(--white)}
.aw .sel::after{content:"";width:8px;height:8px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg) translateY(-3px);flex:none}
.aw .sel.nc::after{display:none}
.aw .sel.w{min-width:0;width:100%}
.aw .num{display:inline-block;width:76px;border:1.5px solid var(--line);border-radius:12px;padding:10px 14px;font:700 15px var(--font-ui);color:var(--ink);background:var(--white)}
.aw .inl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font:700 14.5px var(--font-ui);color:var(--muted)}
.aw .chips{display:flex;flex-wrap:wrap;gap:8px}
.aw .chips span{border:1.5px solid var(--line);border-radius:10px;padding:9px 14px;font:800 14.5px var(--font-ui);color:var(--ink);background:var(--white)}
.aw .chips span.on{background:#E8F3EA;border-color:#2E8B57;color:#1F6B3A}
.aw .tok{display:flex;flex-wrap:wrap;gap:8px;border:1.5px solid var(--line);border-radius:12px;padding:8px;background:var(--white)}
.aw .tok span{display:inline-flex;align-items:center;gap:8px;background:#EEF2F7;border-radius:8px;padding:6px 10px;font:700 14px var(--font-ui);color:var(--ink)}
.aw .tok span b{font-weight:900;color:var(--muted)}
.aw .tok em{font-style:normal;padding:6px 8px;font:800 14px var(--font-ui);color:var(--accent)}
.aw .hint{font:700 13.5px var(--font-ui);color:var(--muted);margin:8px 0 0}
.aw .hint a,.aw a.lk{color:var(--accent);font-weight:800}
.aw .ck{display:flex;gap:10px;align-items:flex-start;font:700 14.5px/1.4 var(--font-ui);color:var(--ink);margin:6px 0}
.aw .ck i{flex:none;width:18px;height:18px;border:2px solid #9AA5B4;border-radius:5px;margin-top:1px;background:var(--white)}
.aw .ck i.on{background:#2E8B57;border-color:#2E8B57;position:relative}
.aw .ck i.on::after{content:"";position:absolute;left:4px;top:0;width:5px;height:10px;border-right:2.5px solid #fff;border-bottom:2.5px solid #fff;transform:rotate(45deg)}
.aw .ck small{color:var(--muted);font-weight:700}
.aw .more{display:grid;grid-template-columns:170px minmax(0,1fr) auto;gap:20px;align-items:center;padding:16px 26px;margin:10px -26px -22px;border-top:1px solid var(--line);background:#F7F9FB;border-radius:0 0 22px 22px}
@media(max-width:600px){.aw .more{padding:14px 18px;margin:10px -18px -18px}}
.aw .more .s{font:700 14px/1.45 var(--font-ui);color:var(--muted)}
.aw .more .c{font:800 14px var(--font-ui);color:var(--accent);white-space:nowrap}
.aw .moreh{display:flex;justify-content:space-between;align-items:center;margin:22px 0 0;padding-top:16px;border-top:1px solid var(--line)}
.aw .moreh b{font:800 15px var(--font-ui)}.aw .moreh span{font:800 14px var(--font-ui);color:var(--accent)}
.aw .side{position:sticky;top:16px}
.aw .sum{background:#0B1A33;color:#fff;border-radius:18px;padding:20px}
.aw .sum .k{font:800 12px var(--font-ui);letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.6);margin:0}
.aw .sum .t{font:900 21px/1.2 var(--display);margin:6px 0 4px}
.aw .sum .b{font:700 14px/1.45 var(--font-ui);color:rgba(255,255,255,.78);margin:0 0 14px}
.aw .sum label{display:block;font:800 12px var(--font-ui);letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.6);margin:0 0 6px}
.aw .sum .in{background:#fff;color:var(--ink);border-radius:12px;padding:11px 14px;font:700 15px var(--font-ui);margin:0 0 12px}
.aw .sum .go{display:block;text-align:center;background:var(--gold);color:#0B1A33;border-radius:12px;padding:13px;font:900 16px var(--font-ui);text-decoration:none}
.aw .cancel{display:block;margin:12px 4px 0;font:800 14px var(--font-ui);color:var(--accent)}
.aw .steps{display:flex;gap:10px;align-items:center;margin:0 0 18px;flex-wrap:wrap}
.aw .steps span{display:inline-flex;align-items:center;gap:8px;font:800 14.5px var(--font-ui);color:var(--muted)}
.aw .steps span i{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#EEF2F7;color:var(--muted);font-style:normal;font-weight:900}
.aw .steps span.on{color:var(--ink)}.aw .steps span.on i{background:var(--chan);color:var(--on-chan)}
.aw .steps span.dn i{background:#2E8B57;color:#fff}
.aw .steps b{width:40px;height:2px;background:var(--line)}
.aw .tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.aw .tile{border:1.5px solid var(--line);border-radius:14px;padding:14px;background:var(--white)}
.aw .tile b{display:block;font:800 15.5px var(--font-ui);color:var(--ink)}
.aw .tile span{display:block;font:700 13px/1.35 var(--font-ui);color:var(--muted);margin-top:4px}
.aw .tile.on{border-color:#2E8B57;background:#E8F3EA}
.aw .tile svg{display:block;margin-bottom:8px;color:#1F6B3A}
.aw .tp{border:1.5px solid var(--line);border-radius:14px;overflow:hidden}
.aw .tp .u{background:#F4F6F9;padding:10px 14px;font:800 13px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);display:flex;justify-content:space-between}
.aw .tp .u a{text-transform:none;letter-spacing:0;color:var(--accent);font-size:13.5px}
.aw .tp .t{display:grid;grid-template-columns:24px minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:11px 14px;border-top:1px solid var(--line);font:700 14.5px var(--font-ui);color:var(--ink)}
.aw .tp .t .n{color:var(--muted);font-size:13.5px}
.aw .tp .t .x{color:var(--accent);font:800 13.5px var(--font-ui)}
.aw .tp .t i{width:18px;height:18px;border:2px solid #9AA5B4;border-radius:5px;background:var(--white)}
.aw .tp .t i.on{background:#2E8B57;border-color:#2E8B57}
.aw .tp .t i.part{background:#2E8B57;border-color:#2E8B57;position:relative}
.aw .tp .t i.part::after{content:"";position:absolute;left:3px;right:3px;top:6px;height:2.5px;background:#fff}
.aw .qs{background:#FAFBFC;border-top:1px solid var(--line);padding:10px 14px 12px 48px}
.aw .qs .f{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}
.aw .qs .f .sel{min-width:0;padding:7px 12px;font-size:13.5px}
.aw .qs .ck{font-size:14px;margin:8px 0}
.aw .qs .ck .tg{display:inline-block;margin-left:6px;font:800 11.5px var(--font-ui);color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:0 7px}
.aw .bar2{display:flex;justify-content:space-between;align-items:center;gap:14px;margin:18px -2px 0;padding-top:16px;border-top:1px solid var(--line)}
.aw .bar2 p{margin:0;font:800 15px var(--font-ui);color:var(--ink)}.aw .bar2 p span{color:var(--muted);font-weight:700}
.aw .bar2 .btn-chan{background:var(--gold);color:#0B1A33}
.aw .col .f{margin:0 0 16px}.aw .col .f:last-child{margin-bottom:0}
.aw .col .fl{display:block;font:800 12.5px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 6px}
.aw .col .two2{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:8px}
.aw .col hr{border:0;border-top:1px solid var(--line);margin:18px 0}
.aw .bigt{border:0;border-bottom:2px solid var(--line);font:900 26px/1.2 var(--display);color:var(--ink);padding:4px 0 10px;margin:0 0 18px}
.aw .bigt small{display:block;font:700 13px var(--font-ui);color:var(--muted);margin-top:6px}
@media(max-width:900px){.aw .lay,.aw .lay3{grid-template-columns:minmax(0,1fr)}.aw .side{position:static}.aw .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.aw .rows .r{grid-template-columns:minmax(0,1fr);gap:8px}.aw .lab{padding-top:0}.aw .more{grid-template-columns:minmax(0,1fr) auto;gap:8px}.aw .more .lab{grid-column:1/3}
.aw .sel{min-width:0}.aw .kinds span{padding:8px 13px;font-size:14px}.aw .tp .t{grid-template-columns:24px minmax(0,1fr) auto}.aw .tp .t .x{grid-column:2/4}
.aw .qs{padding-left:14px}.aw .bar2{flex-direction:column;align-items:stretch}.aw .bar2 .btn-chan{text-align:center}.aw .col .two2{grid-template-columns:minmax(0,1fr)}.aw .bandrow .btn-chan{flex-basis:100%;text-align:center}}
'''

def band(title='Assign work', right=''):
    return f'''<section class="band short tm-sb"><div class="hwrap"><div class="bandrow"><div>
<nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">{title}</span></nav>
<p class="issue">AP&reg; Biology &middot; Period 3 <i></i></p><h1 class="deck">{title}</h1></div>{right}</div></div></section>'''


def page(title, body, bandhtml=None):
    h = HEAD.format(title=title, A=A, extra=EXTRA + X + X8).replace('<main class="r3 r3-home d5 lx" data-cover="site">',
        NAVA.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch as aw" data-cover="apbio">' + '<div class="lvt-demo' + NAVA.split('<div class="lvt-demo')[1])
    return h + (bandhtml or band()) + '<div class="hwrap">' + body + '</div><div style="height:80px"></div>' + FOOT.format(A=A, script='')


def chips(opts, on):
    return '<div class="chips">' + ''.join(f'<span class="{"on" if o == on else ""}">{o}</span>' for o in opts) + '</div>'


def ck(text, on=False, small=''):
    return f'<div class="ck"><i class="{"on" if on else ""}"></i><span>{text}{f" <small>{small}</small>" if small else ""}</span></div>'


def row(lab, ctl, sub=''):
    return f'<div class="r"><div class="lab">{lab}{f"<small>{sub}</small>" if sub else ""}</div><div>{ctl}</div></div>'


KINDS = ['Practice', 'Mastery', 'Review', 'Practice exam', 'Free response']
kinds = '<div class="kinds">' + ''.join(f'<span class="{"on" if k == "Practice" else ""}">{k}</span>' for k in KINDS) + '</div>'
TOPICS = ('<div class="tok"><span>4.2 Introduction to Signal Transduction <b>&times;</b></span><span>4.3 Signal Transduction Pathways <b>&times;</b></span><em>+ Add topics</em></div>'
          '<p class="hint">Class is weakest on 4.3. <a href="#">Use the 3 weakest topics</a></p>')
COUNT = '<div class="inl"><span class="num">20</span> of the 40 in these topics</div>'
WHICH = chips(['Same for everyone', 'Different for each student', 'I&rsquo;ll pick them'], 'Same for everyone')
OPENS = chips(['Now', 'Later'], 'Now')
DUE = '<div class="inl"><span class="sel">Thu, Dec 3</span><span class="sel" style="min-width:130px">11:59 PM</span></div>'
LATE = '<span class="sel">Up to 2 days late</span>'
COUNTS = chips(['Required', 'Optional'], 'Required')
WHO = chips(['Whole class (18)', 'Choose students'], 'Whole class (18)')
ALSO = ck('Period 5', small='24 students') + ck('Period 6', small='21 students') + '<p class="hint">Same dates for every class. <a href="#">Set dates for each class</a></p>'
TIME = '<span class="sel">No time limit</span><p class="hint">2 students with extra time get it on top.</p>'
ANS = '<span class="sel">Right after each answer</span>'
SHUF = ck('Different order of questions and choices for each student')
TRIES = '<span class="sel">1 try</span>'
MINE = '<span class="sel">None added</span><p class="hint"><a href="#">Write a question</a></p>'
DEF = ck('Start new practice assignments with these settings')
SUMMARY = '''<aside class="side"><div class="sum"><p class="k">Students will see</p><p class="t">Practice &middot; 20 questions</p>
<p class="b">4.2 and 4.3 &middot; due Thu, Dec 3 &middot; required &middot; whole class</p>
<label>Title</label><div class="in">Unit 4 practice: signal transduction</div><a class="go" href="#">Assign to Period 3</a></div><a class="cancel" href="#">Cancel</a></aside>'''

# 1. One page with "More settings"
def v1(open_more):
    base = (f'<p class="gh">What</p><div class="rows">{row("Topics", TOPICS)}{row("Questions", COUNT)}{row("Which questions", WHICH)}</div>'
            f'<p class="gh">When</p><div class="rows">{row("Opens", OPENS)}{row("Due", DUE)}{row("Late work", LATE)}{row("Counts", COUNTS)}</div>'
            f'<p class="gh">Who</p><div class="rows">{row("Students", WHO)}{row("Also assign to", ALSO)}</div>')
    if open_more:
        more = (f'<div class="moreh"><b>More settings</b><span>Close</span></div><div class="rows" style="margin-top:6px">'
                f'{row("Time limit", TIME)}{row("Answers and explanations", ANS)}{row("Order", SHUF)}{row("Tries", TRIES)}{row("Your questions", MINE)}{row("Next time", DEF)}</div>')
    else:
        more = ('<div class="more"><div class="lab" style="padding:0">More settings</div><div class="s">No time limit &middot; answers right after each answer &middot; '
                'same order for everyone &middot; 1 try &middot; none of your questions</div><span class="c">Change</span></div>')
    return f'<div class="up lay"><section class="light">{kinds}<p class="kline">Questions on the topics you pick.</p><div style="height:18px"></div>{base}{more}</section>{SUMMARY}</div>'

open(OUT + 'aw-1.html', 'w').write(page('Assign work 1', v1(False)))
open(OUT + 'aw-1o.html', 'w').write(page('Assign work 1 open', v1(True)))

# 2. Two steps
ICON = {'Practice': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
        'Mastery': '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',
        'Review': '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 20v-4h-4"/>',
        'Practice exam': '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M10 2h4"/>',
        'Free response': '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>'}
DESC = {'Practice': 'Questions on topics you pick', 'Mastery': 'Until each topic is mastered', 'Review': 'Each student redoes their misses',
        'Practice exam': 'A unit test or the full exam', 'Free response': 'AP&reg; style, you score it'}
tiles = '<div class="tiles">' + ''.join(f'<div class="tile{" on" if k == "Practice" else ""}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{ICON[k]}</svg><b>{k}</b><span>{DESC[k]}</span></div>' for k in KINDS) + '</div>'
QPICK = ['Compared with hormone alone, how does the phosphodiesterase inhibitor change the cAMP curve?',
         'At 8 minutes, by what percentage is cAMP higher with the inhibitor than with hormone only?',
         'Which explanation best accounts for the fall in cAMP after the antagonist is added at 10 minutes?',
         'Which comparison best shows that cAMP acts after the receptor in the pathway?']
qs = ('<div class="qs"><div class="f"><span class="sel">Any skill</span><span class="sel">Any difficulty</span><span class="sel nc">Search</span></div>' +
      ''.join(ck(q + '<span class="tg">graph</span>' if i < 3 else q, on=i != 2) for i, q in enumerate(QPICK)) +
      '<p class="hint" style="margin:6px 0 0"><a href="#">Show all 20</a></p></div>')
def trow(i, name, n, state, expand=''):
    return f'<div class="t"><i class="{state}"></i><span>{name}</span><span class="n">{n}</span><span class="x">{expand}</span></div>'
picker = ('<div class="tp"><div class="u"><span>Unit 4 &middot; Cell Communication and Cell Cycle</span><a href="#">Whole unit</a></div>' +
          trow(1, '4.1 Cell Communication', '20 questions', '', 'Pick questions') +
          trow(2, '4.2 Introduction to Signal Transduction', '20 questions', 'on', 'Pick questions') +
          trow(3, '4.3 Signal Transduction Pathways', '3 of 20 picked', 'part', 'Close') + qs +
          trow(4, '4.4 Changes in Signal Transduction Pathways', '20 questions', '', 'Pick questions') +
          trow(5, '4.5 Feedback', '20 questions', '', 'Pick questions') +
          trow(6, '4.6 Cell Cycle', '20 questions', '', 'Pick questions') +
          trow(7, '4.7 Regulation of Cell Cycle', '20 questions', '', 'Pick questions') +
          '<div class="u" style="border-top:1px solid var(--line)"><span>Other units</span><a href="#">Show</a></div></div>'
          '<p class="hint">Class is weakest on 4.3. <a href="#">Use the 3 weakest topics</a> &middot; <a href="#">Add your own questions</a></p>')
STEPS1 = '<div class="steps"><span class="on"><i>1</i>What</span><b></b><span><i>2</i>When, who and settings</span></div>'
STEPS2 = '<div class="steps"><span class="dn"><i>&#10003;</i>What</span><b></b><span class="on"><i>2</i>When, who and settings</span></div>'
s1 = (f'<div class="up"><section class="light">{STEPS1}{tiles}<p class="gh" style="margin-top:22px">Topics and questions</p>{picker}'
      f'<div class="rows" style="margin-top:10px">{row("Questions", "<div class=\"inl\"><span class=\"num\">20</span> your 3 from 4.3, the rest from 4.2</div>")}{row("Which questions", WHICH)}</div>'
      '<div class="bar2"><p>Practice &middot; 20 questions <span>&middot; 4.2 and 4.3</span></p><a class="btn-chan" href="#">Next</a></div></section></div>')
open(OUT + 'aw-2a.html', 'w').write(page('Assign work 2 step 1', s1))
s2 = (f'<div class="up lay"><section class="light">{STEPS2}'
      f'<p class="gh">When</p><div class="rows">{row("Opens", OPENS)}{row("Due", DUE)}{row("Late work", LATE)}{row("Counts", COUNTS)}</div>'
      f'<p class="gh">Who</p><div class="rows">{row("Students", WHO)}{row("Also assign to", ALSO)}</div>'
      f'<p class="gh">Settings</p><div class="rows">{row("Time limit", TIME)}{row("Answers and explanations", ANS)}{row("Order", SHUF)}{row("Tries", TRIES)}{row("Next time", DEF)}</div>'
      f'<p class="hint" style="margin-top:14px"><a href="#">Back to What</a></p></section>{SUMMARY}</div>')
open(OUT + 'aw-2b.html', 'w').write(page('Assign work 2 step 2', s2))

# 3. Google Classroom style: the work on the left, every setting as short fields on the right, nothing folded
def f(lab, ctl):
    return f'<div class="f"><span class="fl">{lab}</span>{ctl}</div>'
left = (f'<section class="light"><span class="fl" style="display:block;font:800 12.5px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 4px">Title</span><div class="bigt">Unit 4 practice: signal transduction</div>'
        f'<div class="rows">{row("Kind", kinds)}{row("Topics", TOPICS)}{row("Questions", COUNT)}{row("Which questions", WHICH)}{row("Your questions", MINE)}</div></section>')
right = (f'<section class="light col">'
         f'{f("For", "<span class=\"sel w\">Period 3 &middot; whole class (18)</span>")}'
         f'{f("Also assign to", ck("Period 5", small="24 students") + ck("Period 6", small="21 students") + "<p class=\"hint\"><a href=\"#\">Set dates for each class</a></p>")}<hr>'
         f'{f("Opens", OPENS)}{f("Due", "<div class=\"two2\"><span class=\"sel w\">Thu, Dec 3</span><span class=\"sel w\">11:59 PM</span></div>")}'
         f'{f("Late work", "<span class=\"sel w\">Up to 2 days late</span>")}{f("Counts", COUNTS)}<hr>'
         f'{f("Time limit", "<span class=\"sel w\">No time limit</span>")}{f("Answers and explanations", "<span class=\"sel w\">Right after each answer</span>")}'
         f'{f("Tries", "<span class=\"sel w\">1 try</span>")}{f("Order", SHUF)}<hr>{DEF}</section>')
b3 = band(right='<a class="btn-chan" href="#">Assign</a>')
open(OUT + 'aw-3.html', 'w').write(page('Assign work 3', f'<div class="up lay3">{left}{right}</div>', b3))
print('ok')
