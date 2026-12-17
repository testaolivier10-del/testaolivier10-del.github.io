"""Class settings, round 1 (owner 2026-12-02). A: side menu, one section at a time (as now, cleaned). B: one page with a
jump list. C: an overview of every section with its current value, click to change."""
import re
ns = {}
exec(open('/home/claude/shots/mk22.py').read(), ns)
P10, OUT = ns['P10'], ns['OUT']

BAND = ('<section class="band short tm-sb"><div class="hwrap"><div><nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> '
        '<a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Settings</span></nav>'
        '<p class="issue">AP&reg; Biology &middot; Period 3 <i></i></p><h1 class="deck">Class settings</h1></div></div></section>')

X = '''
.ns .h15{font:900 22px/1.2 var(--display);margin:0 0 4px;color:var(--ink)}
.ns .s15{font:700 14px/1.45 var(--font-ui);color:var(--muted);margin:0 0 16px}
.ns .row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:center;padding:14px 0;border-top:1px solid var(--line)}
.ns .row:first-of-type{border-top:0}
.ns .row b{display:block;font:800 15.5px var(--font-ui);color:var(--ink)}
.ns .row small{display:block;font:700 13.5px/1.4 var(--font-ui);color:var(--muted);margin-top:2px}
.ns .sw{display:inline-flex;align-items:center;gap:8px;font:800 13px var(--font-ui);color:var(--muted)}
.ns .sw i{width:44px;height:26px;border-radius:13px;background:#C9D1DC;position:relative;flex:none}
.ns .sw i:after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.ns .sw.on i{background:#2E8B57}.ns .sw.on i:after{left:21px}
.ns .sw.on{color:#1F6B3A}
.ns .saved{font:800 13px var(--font-ui);color:#1F6B3A}
.ns .seg{display:flex;flex-wrap:wrap;gap:6px}
.ns .seg span{font:800 13.5px var(--font-ui);border:1.5px solid var(--line);border-radius:10px;padding:7px 11px;color:var(--ink);background:#fff}
.ns .seg span.on{background:#0B1A33;border-color:#0B1A33;color:#fff}
.ns .side15{display:grid;gap:2px;align-content:start}
.ns .side15 a{font:800 15px var(--font-ui);color:var(--ink);text-decoration:none;padding:10px 14px;border-radius:10px}
.ns .side15 a.on{background:#0B1A33;color:#fff}
.ns .side15 a small{display:block;font:700 12.5px var(--font-ui);color:var(--muted)}.ns .side15 a.on small{color:rgba(255,255,255,.7)}
.ns .two15{display:grid;grid-template-columns:270px minmax(0,1fr);gap:20px;align-items:start}
.ns .code{display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:#0B1A33;color:#fff;border-radius:16px;padding:18px 22px;margin:0 0 6px}
.ns .code b{font:900 40px/1 var(--display);letter-spacing:.06em;flex:1}
.ns .code .bt{border-radius:999px;padding:10px 16px;font:800 14px var(--font-ui);background:#F5C842;color:#0B1A33}
.ns .code .bt.w{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.4)}
.ns .units{display:grid;gap:6px}
.ns .u{display:grid;grid-template-columns:22px 52px minmax(0,1fr) auto auto;gap:12px;align-items:center;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;font:800 15px var(--font-ui);color:var(--ink)}
.ns .u.now{border:2px solid #0B1A33;background:#F6F8FB}
.ns .u .h{color:#9AA5B4;font:900 16px var(--font-ui);letter-spacing:-2px}
.ns .u .n{font:900 13px var(--font-ui);color:var(--muted);white-space:nowrap}
.ns .tg{font:800 12px var(--font-ui);border-radius:999px;padding:3px 9px;background:#F1F4F8;color:var(--muted)}
.ns .tg.now{background:#0B1A33;color:#fff}.ns .tg.done{background:#E3F4EA;color:#1F6B3A}
.ns .ppl{display:grid;grid-template-columns:36px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}
.ns .ppl:first-of-type{border-top:0}
.ns .av{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font:900 13px var(--font-ui);background:#E8EEF7;color:#0B1A33}
.ns .ppl b{font:800 15px var(--font-ui);color:var(--ink)}.ns .ppl small{display:block;font:700 13px var(--font-ui);color:var(--muted)}
.ns .danger{border:1.5px solid #F2C9C0;border-radius:14px;padding:6px 16px;margin-top:8px}
.ns .danger .btn2{color:#A33B26;border-color:#F2C9C0}
.ns table.df{width:100%;border-collapse:collapse;font:700 14px var(--font-ui)}
.ns table.df th{text-align:left;font:800 12px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);padding:8px 8px;border-bottom:1.5px solid var(--line)}
.ns table.df td{padding:11px 8px;border-bottom:1px solid #F0F2F5;color:var(--ink)}
.ns .sec{padding:4px 0 26px;border-top:1px solid var(--line)}.ns .sec:first-of-type{border-top:0}
.ns .sec h2{margin:22px 0 4px}
.ns .jump{position:sticky;top:12px;display:grid;gap:2px}
.ns .jump a{font:800 14px var(--font-ui);color:var(--muted);text-decoration:none;padding:7px 12px;border-left:3px solid var(--line)}
.ns .jump a.on{color:var(--ink);border-color:#0B1A33}
.ns .cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.ns .cd{border:1.5px solid var(--line);border-radius:16px;padding:18px 20px;display:grid;gap:8px;align-content:start}
.ns .cd h3{margin:0;font:900 18px var(--display);color:var(--ink);display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.ns .cd h3 a{font:800 14px var(--font-ui);color:var(--accent);text-decoration:none}
.ns .cd p{margin:0;font:700 14.5px/1.5 var(--font-ui);color:var(--ink)}.ns .cd p span{color:var(--muted)}
.ns .cd .big{font:900 28px var(--display);letter-spacing:.05em}
@media(max-width:900px){.ns .two15,.ns .cards{grid-template-columns:minmax(0,1fr)}.ns .jump{position:static;display:flex;flex-wrap:wrap;gap:6px}.ns .jump a{border:1.5px solid var(--line);border-radius:999px}}
@media(max-width:600px){.ns .u{grid-template-columns:22px minmax(0,1fr) auto}.ns .u .n,.ns .u .bt2{display:none}.ns .code b{font-size:30px}.ns table.df .hp{display:none}}
'''


def page(t, body):
    s = P10(t, body).replace('</style>', X + '</style>', 1)
    s = re.sub(r'<section class="band short tm-sb">.*?</section>', BAND, s, count=1, flags=re.S)
    return s.replace('<a href="#" class="course-nav__link active" aria-current="page">Class</a>', '<a href="#" class="course-nav__link">Class</a>').replace('<a href="#" class="course-nav__link">Settings</a>', '<a href="#" class="course-nav__link active" aria-current="page">Settings</a>')


SW = lambda on, lab=None: f'<span class="sw{" on" if on else ""}">{lab or ("On" if on else "Off")}<i></i></span>'
SEG = lambda o, on: '<div class="seg">' + ''.join(f'<span class="{"on" if x == on else ""}">{x}</span>' for x in o) + '</div>'
ROW = lambda t, s, ctl: f'<div class="row"><div><b>{t}</b>{f"<small>{s}</small>" if s else ""}</div>{ctl}</div>'

UNITS = ['Chemistry of Life', 'Cell Structure and Function', 'Cellular Energetics', 'Cell Communication and Cell Cycle', 'Heredity', 'Gene Expression and Regulation', 'Natural Selection', 'Ecology']


def units():
    out = ''
    for i, u in enumerate(UNITS):
        tag = '<span class="tg done">Taught</span>' if i == 0 else '<span class="tg now">Now</span>' if i == 1 else '<span class="tg">Next</span>' if i == 2 else '<span class="tg">Later</span>'
        out += f'<div class="u{" now" if i == 1 else ""}"><span class="h">&#8942;&#8942;</span><span class="n">Unit {i + 1}</span><span>{u}</span>{tag}<span class="btn2 bt2">{"Teaching now" if i == 1 else "Set as now"}</span></div>'
    return out


SEC = {
    'order': ('Unit order', 'Drag the units into the order you teach them and mark the one you&rsquo;re on. It sets every student&rsquo;s path; they can still study ahead.',
              f'<div class="units">{units()}</div><p class="saved" style="margin:10px 0 0">&#10003; Saved</p>'),
    'join': ('Join code', '', '<div class="code"><b>QJ7-4RX</b><span class="bt">Copy join link</span><span class="bt w">Show on screen</span></div>'
             + ROW('Students can join', 'Turn off once everyone is in, so the code can&rsquo;t be shared.', SW(True))
             + ROW('Make a new code', 'The old code stops working; students already in stay.', '<span class="btn2">New code</span>')
             + ROW('Post the join link to Google Classroom', '', '<span class="btn2">Post</span>')
             + '<p class="s15" style="margin:10px 0 0">Ask students to pick <b>Continue with Google</b> and their school account when they join.</p>'),
    'grades': ('Grades and what students see', '',
               ROW('Missing work counts as 0', 'In averages and in grades sent to Google Classroom.', SW(True))
               + ROW('Optional work counts in the average', '', SW(False))
               + ROW('Late work', 'Late work is always marked late.', SEG(['Full credit', '&minus;10%', '&minus;20%'], 'Full credit'))
               + ROW('Students see their scores', 'Off: they still see what is done and what is missing.', SW(True))
               + ROW('Exam goal', 'Share of students likely to score 3 or higher by May. The dashed line on Exam readiness.', SEG(['70%', '80%', '90%'], '80%'))),
    'defaults': ('New assignment defaults', 'What a new assignment starts with. You can change any of it when you assign.',
                 '<table class="df"><thead><tr><th>Kind</th><th>Time limit</th><th class="hp">Answers shown</th><th>Tries</th><th class="hp">Counts</th></tr></thead><tbody>'
                 + ''.join(f'<tr><td><b>{k}</b></td><td>{t}</td><td class="hp">{a}</td><td>{r}</td><td class="hp">{c}</td></tr>' for k, t, a, r, c in [
                     ('Practice', 'None', 'After each question', 'Unlimited', 'Required'), ('Review', 'None', 'After each question', 'Unlimited', 'Optional'),
                     ('Mastery', 'None', 'After each question', 'Until mastered', 'Required'), ('Unit test', '50 min', 'After the due date', '1', 'Required'),
                     ('Free response', '25 min', 'After you grade', '1', 'Required')]) + '</tbody></table>'
                 '<p class="s15" style="margin:10px 0 0">Change them by ticking &ldquo;Start new assignments like this&rdquo; when you assign, or <a href="#" style="color:var(--accent);font-weight:800">edit here</a>.</p>'),
    'people': ('Co-teachers and department', '',
               '<div class="ppl"><span class="av">MR</span><div><b>Ms. Rivera</b><small>Owner (you)</small></div><span></span></div>'
               '<div class="ppl"><span class="av">JC</span><div><b>Mr. Chen</b><small>Co-teacher &middot; can assign and grade</small></div><span class="btn2">Remove</span></div>'
               '<div class="row" style="border-top:0"><div><b>Add a co-teacher</b><small>They get an email with a link.</small></div><span class="btn2">Invite</span></div>'
               + ROW('Share this class&rsquo;s averages with my department', 'Department heads see averages, never a student&rsquo;s name or answers.', SW(False))),
    'connect': ('Google Classroom and LMS', '',
                ROW('Google Classroom', 'Linked to &ldquo;AP Bio, Period 3&rdquo; &middot; 17 of 18 students matched', '<span class="btn2">Change</span>')
                + ROW('Send grades to Classroom', '', SEG(['Ask me first', 'Automatically'], 'Ask me first'))
                + ROW('Canvas or Schoology', 'Add LevlPrep to your course with the setup code.', '<span class="btn2">Set up</span>')),
    'premium': ('Class Premium and paperwork', '',
                ROW('Free trial', '21 days left &middot; every Premium feature for the whole class until Dec 23', '<span class="btn-chan">Get Class Premium</span>')
                + ROW('Quote for your school', 'A PDF your office can pay from.', '<span class="btn2">Make a quote</span>')
                + ROW('Student privacy agreement', 'Signed copy for your district.', '<span class="btn2">Download</span>')
                + ROW('Receipts', 'None yet', '')),
    'class': ('This class', '',
              ROW('Class name', '', '<span class="btn2">Period 3 &#9998;</span>')
              + ROW('Copy this class', 'For another period or next year: same course, unit order and assignments, dates moved. No students, new code.', '<span class="btn2">Copy</span>')
              + '<div class="danger">' + ROW('Archive at year end', 'Hides it from Your classes; nothing is deleted.', '<span class="btn2">Archive</span>')
              + ROW('Delete class', 'Removes every assignment and score. Can&rsquo;t be undone.', '<span class="btn2">Delete</span>') + '</div>'),
}
ORDER = ['order', 'join', 'grades', 'defaults', 'people', 'connect', 'premium', 'class']
SUB = {'order': 'Teaching Unit 2', 'join': 'QJ7-4RX', 'grades': 'Missing = 0', 'defaults': '5 kinds', 'people': '2 teachers', 'connect': 'Classroom linked', 'premium': 'Trial, 21 days', 'class': 'Name, copy, archive'}


def pane(k):
    t, s, b = SEC[k]
    return f'<h2 class="h15">{t}</h2>{f"<p class=s15>{s}</p>" if s else "<div style=height:10px></div>"}{b}'


# ---------- A: side menu
for k in ['grades', 'join', 'order']:
    side = '<nav class="side15">' + ''.join(f'<a class="{"on" if x == k else ""}" href="#">{SEC[x][0]}<small>{SUB[x]}</small></a>' for x in ORDER) + '</nav>'
    open(OUT + f'st-a-{k}.html', 'w').write(page('Settings A', f'<div class="up stack"><div class="two15"><section class="light">{side}</section><section class="light">{pane(k)}</section></div></div>'))

# ---------- B: one long page with jump list
jump = '<nav class="jump">' + ''.join(f'<a class="{"on" if x == "order" else ""}" href="#">{SEC[x][0]}</a>' for x in ORDER) + '</nav>'
long = ''.join(f'<div class="sec">{pane(x)}</div>' for x in ORDER)
open(OUT + 'st-b.html', 'w').write(page('Settings B', f'<div class="up stack"><div class="two15"><section class="light" style="align-self:start;position:sticky;top:12px">{jump}</section><section class="light">{long}</section></div></div>'))

# ---------- C: overview cards
C = [('order', '<p>Teaching <b>Unit 2, Cell Structure and Function</b></p><p><span>Next: Unit 3, Cellular Energetics</span></p>'),
     ('join', '<p class="big">QJ7-4RX</p><p><span>Students can join &middot; 18 in the class</span></p>'),
     ('grades', '<p>Missing work counts as 0 &middot; optional doesn&rsquo;t count</p><p><span>Late: full credit &middot; students see scores &middot; exam goal 80%</span></p>'),
     ('defaults', '<p>Unit tests: 50 min, 1 try</p><p><span>Practice and review: no time limit, unlimited tries</span></p>'),
     ('people', '<p>Ms. Rivera (owner), Mr. Chen</p><p><span>Not shared with the department</span></p>'),
     ('connect', '<p>Google Classroom: <b>AP Bio, Period 3</b></p><p><span>Grades sent after you say so</span></p>'),
     ('premium', '<p>Free trial, <b>21 days left</b></p><p><span>Quote, privacy agreement, receipts</span></p>'),
     ('class', '<p>Period 3</p><p><span>Copy, archive or delete</span></p>')]
cards = ''.join(f'<div class="cd"><h3>{SEC[k][0]}<a href="#">Change</a></h3>{b}</div>' for k, b in C)
open(OUT + 'st-c.html', 'w').write(page('Settings C', f'<div class="up stack"><section class="light"><div class="cards">{cards}</div></section></div>'))
print('ok-st')
