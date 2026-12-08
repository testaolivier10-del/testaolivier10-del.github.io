"""Department view, round 1 (owner 2026-12-02). A: one table per course. B: topics first (what the department finds
hard), classes below. C: common assessments compared question by question, classes below."""
import re
ns = {}
exec(open('/home/claude/shots/mk22.py').read(), ns)
P10, OUT = ns['P10'], ns['OUT']

BAND = ('<section class="band short tm-sb"><div class="hwrap"><div><nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Department</span></nav>'
        '<p class="issue">Lincoln High Science <i></i></p><h1 class="deck">Your department</h1>'
        '<div class="bandbtns" style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span style="font:800 15px var(--font-ui);color:rgba(255,255,255,.85)">Code for other teachers</span>'
        '<span style="font:900 20px var(--font-ui);letter-spacing:.08em;color:#fff;background:rgba(255,255,255,.12);border-radius:10px;padding:6px 12px">SCI-7Q2M</span><a class="btn-chan" href="#">Copy</a></div></div></div></section>')

X = '''
.ns .h16{font:900 22px/1.2 var(--display);margin:0 0 4px;color:var(--ink)}
.ns .s16{font:700 14px/1.45 var(--font-ui);color:var(--muted);margin:0 0 14px}
.ns table.dp{width:100%;border-collapse:collapse;font:700 14.5px var(--font-ui)}
.ns table.dp th{text-align:left;font:800 12px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);padding:8px 8px;border-bottom:1.5px solid var(--line);vertical-align:bottom}
.ns table.dp td{padding:12px 8px;border-bottom:1px solid #F0F2F5;color:var(--ink);vertical-align:middle}
.ns table.dp td small{display:block;font:700 12.5px var(--font-ui);color:var(--muted)}
.ns .strip{display:flex;gap:3px;align-items:flex-end;height:30px}
.ns .strip i{width:14px;border-radius:3px 3px 0 0;display:block}
.ns .strip i.now{outline:2px solid #0B1A33;outline-offset:1px}
.ns .strip i.no{background:#E3E8EF!important;height:4px!important}
.ns .pc{font:800 13px var(--font-ui);border-radius:999px;padding:2px 9px;white-space:nowrap}
.ns .crs{display:flex;align-items:center;gap:10px;margin:0 0 10px}
.ns .crs b{font:900 19px var(--display);color:var(--ink)}
.ns .crs span{font:700 14px var(--font-ui);color:var(--muted)}
.ns .tp{display:grid;grid-template-columns:minmax(0,1fr) 200px 60px;gap:14px;align-items:center;padding:11px 0;border-top:1px solid var(--line);font:700 15px var(--font-ui);color:var(--ink)}
.ns .tp:first-of-type{border-top:0}
.ns .tp small{display:block;font:700 13px var(--font-ui);color:var(--muted)}
.ns .tp .tr{height:12px;border-radius:6px;background:#EEF2F7;overflow:hidden}.ns .tp .tr i{display:block;height:100%;border-radius:6px}
.ns .tp b{text-align:right}
.ns .two16{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.ns .ca{display:grid;grid-template-columns:30px minmax(0,1fr) repeat(3,90px);gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line);font:700 14.5px var(--font-ui);color:var(--ink)}
.ns .ca.h{border-top:0;font:800 12px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
.ns .ca .c{border-radius:8px;padding:6px 0;text-align:center;font-weight:800}
.ns .ppl{font:700 15px/1.7 var(--font-ui);color:var(--ink);margin:0 0 10px}
.ns .key{display:flex;gap:16px;flex-wrap:wrap;font:700 13px var(--font-ui);color:var(--muted);margin:10px 0 0}.ns .key i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
@media(max-width:900px){.ns .two16{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.ns table.dp .hp{display:none}.ns table.dp td,.ns table.dp th{padding:10px 4px}.ns .strip i{width:9px}.ns .tp{grid-template-columns:minmax(0,1fr) 50px}.ns .tp .tr{grid-column:1/3;grid-row:2}.ns .ca{grid-template-columns:24px minmax(0,1fr) repeat(3,52px)}}
'''


def page(t, body):
    s = P10(t, body).replace('</style>', X + '</style>', 1)
    s = re.sub(r'<section class="band short tm-sb">.*?</section>', BAND, s, count=1, flags=re.S)
    s = re.sub(r'<div class="course-nav">.*?</nav></div>', '', s, count=1, flags=re.S)
    return s


COL = lambda v: '#2E8B57' if v >= 70 else '#E0A526' if v >= 50 else '#D9534F'
PC = lambda v: f'<span class="pc" style="color:{COL(v)};background:{COL(v)}1A">{v}%</span>'
COURSES = [('AP&reg; Biology', [('Period 3', 'Ms. Rivera (you)', 18, 89, 64, 81, [82, 58, 0, 0, 0, 0, 0, 0], 1),
                                 ('Period 5', 'Ms. Rivera (you)', 24, 79, 69, 76, [85, 66, 0, 0, 0, 0, 0, 0], 1),
                                 ('Period 2', 'Mr. Okafor', 27, 93, 72, 88, [88, 74, 61, 0, 0, 0, 0, 0], 2)]),
           ('AP&reg; Chemistry', [('Period 1', 'Dr. Patel', 22, 82, 61, 79, [79, 64, 55, 0, 0, 0, 0, 0, 0], 2),
                                  ('Period 6', 'Dr. Patel', 19, 74, 57, 70, [76, 59, 0, 0, 0, 0, 0, 0, 0], 1)])]


def strip(us, cur):
    return '<span class="strip">' + ''.join(f'<i class="{"now" if i == cur else ""}{" no" if v == 0 else ""}" style="height:{max(4, v * 0.3):.0f}px;background:{COL(v)}"></i>' for i, v in enumerate(us)) + '</span>'


def table(rows):
    tr = ''.join(f'<tr><td><b>{c}</b><small>{t}</small></td><td class="hp">{n}</td><td>{a}%</td><td>{PC(o)}</td><td class="hp">{on}%</td><td>{strip(us, cur)}</td></tr>' for c, t, n, a, o, on, us, cur in rows)
    return ('<table class="dp"><thead><tr><th>Class</th><th class="hp">Students</th><th>Active this week</th><th>% right</th><th class="hp">Required work on time</th><th>By unit<small style="text-transform:none;letter-spacing:0">current unit outlined</small></th></tr></thead>'
            f'<tbody>{tr}</tbody></table>')


PEOPLE = ('<section class="light"><h2 class="h16">Teachers in the department</h2><p class="ppl">Ms. Rivera, Mr. Okafor, Dr. Patel, Ms. Gomez</p>'
          '<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="btn2">Copy the code</span><span class="btn2">Leave the department</span></div>'
          '<p class="s16" style="margin:12px 0 0">Numbers only. No student names, answers or scores leave a class. Each teacher turns sharing on in a class&rsquo;s Settings.</p></section>')

# ---------- A: one table per course
A = '<div class="up stack">' + ''.join(f'<section class="light"><div class="crs"><b>{c}</b><span>{len(r)} classes &middot; {sum(x[2] for x in r)} students</span></div>{table(r)}'
                                       '<p class="key"><span><i style="background:#2E8B57"></i>70%+</span><span><i style="background:#E0A526"></i>50 to 69%</span><span><i style="background:#D9534F"></i>under 50%</span><span><i style="background:#E3E8EF"></i>not started</span></p></section>' for c, r in COURSES) + PEOPLE + '</div>'
open(OUT + 'dp-a.html', 'w').write(page('Department A', A))

# ---------- B: topics first
TOP = [('2.3 Plasma Membrane', '3 classes, 69 students', 54), ('2.5 Membrane Transport', '2 classes, 45 students', 58), ('1.5 Hydrolysis and Dehydration Synthesis', '3 classes, 69 students', 63), ('2.4 Membrane Permeability', '1 class, 27 students', 66)]
TOPC = [('3.4 Stoichiometry', '2 classes, 41 students', 49), ('2.5 Lewis Diagrams', '2 classes, 41 students', 57), ('1.3 Elemental Composition', '2 classes, 41 students', 64)]
tps = lambda L: ''.join(f'<div class="tp"><span>{t}<small>{s}</small></span><div class="tr"><i style="width:{v}%;background:{COL(v)}"></i></div><b>{v}%</b></div>' for t, s, v in L)
B = ('<div class="up stack"><section class="light"><h2 class="h16">Which topics are hardest across the department?</h2><p class="s16">% of answers right in every shared class, lowest first. Only topics at least one class has started.</p>'
     f'<div class="two16"><div><div class="crs"><b>AP&reg; Biology</b><span>3 classes</span></div>{tps(TOP)}</div><div><div class="crs"><b>AP&reg; Chemistry</b><span>2 classes</span></div>{tps(TOPC)}</div></div></section>'
     + ''.join(f'<section class="light"><div class="crs"><b>{c}</b><span>{len(r)} classes &middot; {sum(x[2] for x in r)} students</span></div>{table(r)}</section>' for c, r in COURSES) + PEOPLE + '</div>')
open(OUT + 'dp-b.html', 'w').write(page('Department B', B))

# ---------- C: common assessment compare
QQ = [('Which part of a phospholipid faces the water outside the cell?', 83, 88, 91), ('What happens to fluidity when the temperature drops?', 61, 66, 79), ('Membranes with extra cholesterol at 15 &deg;C: predict the result.', 39, 45, 71),
      ('Which molecule crosses the bilayer without a protein?', 72, 70, 85), ('Why does an unsaturated membrane stay fluid in the cold?', 44, 52, 68)]
cell = lambda v: f'<span class="c" style="background:{COL(v)}26;color:{COL(v) if v < 70 else "#1F6B3A"}">{v}%</span>'
ca = ('<div class="ca h"><span>#</span><span>Question</span><span>P3 Rivera</span><span>P5 Rivera</span><span>P2 Okafor</span></div>'
      + ''.join(f'<div class="ca"><span style="color:var(--muted);font-weight:900">{i + 1}</span><span>{q}</span>{cell(a)}{cell(b)}{cell(c)}</div>' for i, (q, a, b, c) in enumerate(QQ))
      + '<div class="ca" style="font-weight:900"><span></span><span>Whole test</span>' + cell(60) + cell(64) + cell(79) + '</div>')
C = ('<div class="up stack"><section class="light"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start"><div><h2 class="h16">How did each class do on the shared Unit 2 quiz?</h2>'
     '<p class="s16">The same questions, given in all 3 AP&reg; Biology classes this week. % right on each question.</p></div><span class="btn-chan">+ Share a test with the department</span></div>'
     f'{ca}<p class="s16" style="margin:14px 0 0">Question 3: Period 2 did much better. Ask Mr. Okafor how he taught cholesterol.</p></section>'
     + ''.join(f'<section class="light"><div class="crs"><b>{c}</b><span>{len(r)} classes &middot; {sum(x[2] for x in r)} students</span></div>{table(r)}</section>' for c, r in COURSES) + PEOPLE + '</div>')
open(OUT + 'dp-c.html', 'w').write(page('Department C', C))
print('ok-dp')
