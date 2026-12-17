"""Department view, round 2 (owner 2026-12-02): redone with screens of Khan (course > class nesting), IXL (students per
level, not one average) and Wayground (each class against a department-average row). Every number is computed from the
sample data below so totals agree. A: course overview. B: hardest topics first. C: units by class, against the
department."""
import re
ns = {}
exec(open('/home/claude/shots/mk22.py').read(), ns)
P10, OUT = ns['P10'], ns['OUT']

BAND = ('<section class="band short tm-sb"><div class="hwrap"><div><nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Department</span></nav>'
        '<p class="issue">Lincoln High Science <i></i></p><h1 class="deck">Your department</h1>'
        '<div class="bandbtns" style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span style="font:800 15px var(--font-ui);color:rgba(255,255,255,.85)">Code for other teachers</span>'
        '<span style="font:900 20px var(--font-ui);letter-spacing:.08em;color:#fff;background:rgba(255,255,255,.12);border-radius:10px;padding:6px 12px">SCI-7Q2M</span><a class="btn-chan" href="#">Copy</a></div></div></div></section>')

# ---------------- sample data (the only source of every number)
# class: name, teacher, students, active this week, required work due so far (slots), done on time, students under 50 / 50-69 / 70+,
#        current unit index, mastery per unit (None = not started)
BIO_UNITS = ['Chemistry of Life', 'Cell Structure and Function', 'Cellular Energetics', 'Cell Communication', 'Heredity', 'Gene Expression', 'Natural Selection', 'Ecology']
CHEM_UNITS = ['Atomic Structure', 'Compound Structure', 'Properties of Substances', 'Chemical Reactions', 'Kinetics', 'Thermochemistry', 'Equilibrium', 'Acids and Bases', 'Thermodynamics']
COURSES = [
    ('AP&reg; Biology', BIO_UNITS, [
        ('Period 3', 'Ms. Rivera (you)', 18, 16, 90, 73, (8, 5, 5), 1, [82, 58]),
        ('Period 5', 'Ms. Rivera (you)', 24, 19, 120, 91, (7, 9, 8), 1, [85, 66]),
        ('Period 2', 'Mr. Okafor', 27, 25, 162, 143, (4, 9, 14), 2, [88, 74, 61])]),
    ('AP&reg; Chemistry', CHEM_UNITS, [
        ('Period 1', 'Dr. Patel', 22, 18, 110, 87, (6, 8, 8), 2, [79, 64, 55]),
        ('Period 6', 'Dr. Patel', 19, 14, 76, 53, (8, 6, 5), 1, [76, 59])])]
TOPICS = {'AP&reg; Biology': [('2.3 Plasma Membrane', [('Period 3', 52, 17), ('Period 5', 57, 23), ('Period 2', 68, 26)]),
                              ('2.5 Membrane Transport', [('Period 3', None, 0), ('Period 5', 55, 21), ('Period 2', 63, 25)]),
                              ('1.5 Hydrolysis and Dehydration Synthesis', [('Period 3', 61, 18), ('Period 5', 64, 24), ('Period 2', 66, 27)]),
                              ('3.2 Enzyme Catalysis', [('Period 3', None, 0), ('Period 5', None, 0), ('Period 2', 66, 24)])],
          'AP&reg; Chemistry': [('3.4 Stoichiometry', [('Period 1', 48, 20), ('Period 6', None, 0)]),
                                ('2.5 Lewis Diagrams', [('Period 1', 59, 21), ('Period 6', 54, 17)]),
                                ('1.3 Elemental Composition', [('Period 1', 66, 22), ('Period 6', 61, 19)])]}

for c, us, rows in COURSES:   # checks
    for r in rows:
        assert sum(r[6]) == r[2], r
        assert len(r[8]) == r[7] + 1, r


def wavg(vals):   # (value, weight) pairs, skip None
    v = [(a, w) for a, w in vals if a is not None and w]
    return round(sum(a * w for a, w in v) / sum(w for a, w in v)) if v else None


X = '''
.ns .h17{font:900 22px/1.2 var(--display);margin:0 0 4px;color:var(--ink)}
.ns .s17{font:700 14px/1.45 var(--font-ui);color:var(--muted);margin:0 0 14px}
.ns .crs{display:flex;align-items:baseline;gap:10px;margin:0 0 12px;flex-wrap:wrap}
.ns .crs b{font:900 20px var(--display);color:var(--ink)}.ns .crs span{font:700 14px var(--font-ui);color:var(--muted)}
.ns table.d2{width:100%;border-collapse:collapse;font:700 14.5px var(--font-ui)}
.ns table.d2 th{text-align:left;font:800 12px/1.3 var(--font-ui);letter-spacing:.04em;text-transform:uppercase;color:var(--muted);padding:8px 8px;border-bottom:1.5px solid var(--line);vertical-align:bottom}
.ns table.d2 td{padding:12px 8px;border-bottom:1px solid #F0F2F5;color:var(--ink);vertical-align:middle}
.ns table.d2 td small{display:block;font:700 12.5px var(--font-ui);color:var(--muted)}
.ns table.d2 tr.dep td{background:#F6F8FB;font-weight:800}
.ns .dist{display:flex;height:22px;border-radius:6px;overflow:hidden;min-width:180px}
.ns .dist span{display:flex;align-items:center;justify-content:center;font:800 12px var(--font-ui);color:#fff}
.ns .pace{display:flex;gap:3px}
.ns .pace i{width:16px;height:16px;border-radius:4px;background:#E3E8EF;display:block}
.ns .pace i.done{background:#9AA5B4}.ns .pace i.now{background:#0B1A33}
.ns .key{display:flex;gap:16px;flex-wrap:wrap;font:700 13px var(--font-ui);color:var(--muted);margin:10px 0 0}.ns .key i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.ns .defs{font:700 13.5px/1.6 var(--font-ui);color:var(--muted);margin:12px 0 0}.ns .defs b{color:var(--ink)}
.ns .tq{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr) 64px;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.ns .tq:first-of-type{border-top:0}
.ns .tq b{font:800 15.5px var(--font-ui);color:var(--ink)}.ns .tq small{display:block;font:700 13px var(--font-ui);color:var(--muted)}
.ns .tq .v{font:900 18px var(--display);text-align:right}
.ns .td9{position:relative;width:100%;display:block;height:30px;border-radius:6px;background:linear-gradient(90deg,#FBE9E5 0 50%,#FFF6DB 50% 70%,#E9F6EE 70% 100%)}
.ns .td9 .dp{position:absolute;top:50%;transform:translate(-50%,-50%);font:900 10.5px var(--font-ui);background:#fff;border:2px solid #0B1A33;border-radius:999px;padding:1px 5px;white-space:nowrap}
.ns .td9 .av{position:absolute;top:2px;bottom:2px;width:3px;background:#0B1A33;border-radius:2px}
.ns .sc9{position:relative;height:15px;font:700 11.5px var(--font-ui);color:var(--muted);margin-top:3px}
.ns table.hm{border-collapse:separate;border-spacing:4px;font:700 14px var(--font-ui)}
.ns table.hm th{font:800 11.5px/1.25 var(--font-ui);color:var(--muted);text-align:center;padding:0 2px 6px;vertical-align:bottom;max-width:88px}
.ns table.hm th.l{text-align:left}
.ns table.hm td{text-align:center;border-radius:8px;padding:10px 4px;min-width:64px;font-weight:800}
.ns table.hm td.l{text-align:left;background:none;padding-left:0;min-width:150px}
.ns table.hm td.l small{display:block;font:700 12.5px var(--font-ui);color:var(--muted)}
.ns table.hm td.ns0{background:#F1F4F8;color:#9AA5B4}
.ns table.hm td.cur{outline:2.5px solid #0B1A33;outline-offset:-2.5px}
.ns table.hm tr.dep td.l{font-weight:900}
.ns .hmw{overflow-x:auto}.ns table.hm{width:100%}
.ns .dots-w{display:flex;gap:6px;flex-wrap:wrap}.ns .ch9{font:700 13.5px var(--font-ui);color:var(--muted);background:#F4F6F9;border-radius:999px;padding:4px 10px;white-space:nowrap}.ns .ch9 b{color:var(--ink)}.ns .ch9 span{font-weight:900}.ns .ch9.off{opacity:.7}
.ns .ppl{font:700 15px/1.7 var(--font-ui);color:var(--ink);margin:0 0 10px}
@media(max-width:700px){.ns table.hm td{min-width:0;padding:9px 2px;font-size:12.5px}.ns table.hm td.l{min-width:0;width:92px}.ns table.hm th{font-size:10.5px}.ns table.hm{border-spacing:3px}.ns table.d2 .hp{display:none}.ns table.d2 td,.ns table.d2 th{padding:10px 3px}.ns .dist{min-width:84px}.ns table.d2 .pc{display:none}.ns table.d2 td small{font-size:11.5px}.ns .tq{grid-template-columns:minmax(0,1fr) 60px}.ns .tq .dots-w{grid-column:1/3;grid-row:2}}
'''


def page(t, body):
    s = P10(t, body).replace('</style>', X + '</style>', 1)
    s = re.sub(r'<section class="band short tm-sb">.*?</section>', BAND, s, count=1, flags=re.S)
    return re.sub(r'<div class="course-nav">.*?</nav></div>', '', s, count=1, flags=re.S)


TX = lambda v: '#1F6B3A' if v >= 70 else '#9A6400' if v >= 50 else '#C0392B'
COL = lambda v: '#2E8B57' if v >= 70 else '#E0A526' if v >= 50 else '#D9534F'
pct = lambda a, b: round(a / b * 100)


def dist(t):
    n = sum(t)
    return '<div class="dist">' + ''.join(f'<span style="width:{x / n * 100:.1f}%;background:{c}">{x if x else ""}</span>' for x, c in zip(t, ['#D9534F', '#E0A526', '#2E8B57'])) + '</div>'


def pace(units, cur):
    return '<span class="pace" title="">' + ''.join(f'<i class="{"now" if i == cur else "done" if i < cur else ""}"></i>' for i in range(len(units))) + '</span>'


KEY = ('<p class="key"><span><i style="background:#D9534F"></i>under 50% mastery</span><span><i style="background:#E0A526"></i>50 to 69%</span><span><i style="background:#2E8B57"></i>70% or more</span>'
       '<span><i style="background:#9AA5B4"></i>unit finished</span><span><i style="background:#0B1A33"></i>unit teaching now</span></p>')
DEFS = ('<p class="defs"><b>Mastery:</b> how much of a topic a student has shown they know, from recent right answers, harder questions counting more. A student&rsquo;s course mastery covers every topic the class has started. '
        '<b>Active this week:</b> studied at least once in the last 7 days. <b>Required work on time:</b> of the required work due so far, the share handed in by its due date.</p>')
PEOPLE = ('<section class="light"><h2 class="h17">Teachers in the department</h2><p class="ppl">Ms. Rivera, Mr. Okafor, Dr. Patel</p>'
          '<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="btn2">Copy the code</span><span class="btn2">Leave the department</span></div>'
          '<p class="s17" style="margin:12px 0 0">Numbers only: no student names, answers or scores leave a class. Each teacher turns sharing on in a class&rsquo;s Settings.</p></section>')


def course_table(units, rows):
    n = sum(r[2] for r in rows); act = sum(r[3] for r in rows); due = sum(r[4] for r in rows); ot = sum(r[5] for r in rows)
    bands = tuple(sum(r[6][i] for r in rows) for i in range(3))
    tr = (f'<tr class="dep"><td>All classes<small>department</small></td><td class="hp">{n}</td><td>{dist(bands)}</td><td>{pct(act, n)}%</td><td>{pct(ot, due)}%</td><td class="pc"><small>Units {min(r[7] for r in rows) + 1} to {max(r[7] for r in rows) + 1}</small></td></tr>')
    for c, t, sn, a, d, o, b, cur, um in rows:
        tr += (f'<tr><td><b>{c}</b><small>{t}</small></td><td class="hp">{sn}</td><td>{dist(b)}</td><td>{pct(a, sn)}%</td><td>{pct(o, d)}%</td>'
               f'<td class="pc">{pace(units, cur)}<small>Unit {cur + 1}: {units[cur]}</small></td></tr>')
    return ('<table class="d2"><thead><tr><th>Class</th><th class="hp">Students</th><th>Students by mastery, course so far</th><th>Active this week</th><th>Required work on time</th><th class="pc">Where the class is</th></tr></thead>'
            f'<tbody>{tr}</tbody></table>')


def course_head(c, rows):
    return f'<div class="crs"><b>{c}</b><span>{len(rows)} classes &middot; {sum(r[2] for r in rows)} students</span></div>'


# ---------- A: course overview
A = ('<div class="up stack">' + ''.join(f'<section class="light">{course_head(c, rows)}{course_table(us, rows)}{KEY}</section>' for c, us, rows in COURSES)
     + f'<section class="light">{DEFS}</section>' + PEOPLE + '</div>')
open(OUT + 'd2-a.html', 'w').write(page('Department A', A))


# ---------- B: hardest topics first
def topics(c):
    out = ''
    rows = []
    for t, cls in TOPICS[c]:
        dep = wavg([(v, n) for _, v, n in cls])
        rows.append((dep, t, cls))
    for dep, t, cls in sorted(rows, key=lambda x: x[0]):
        started = [(k, v, n) for k, v, n in cls if v is not None]
        if len(started) < 2: continue
        chips = ''.join(f'<span class="ch9"><b>{k}</b> <span style="color:{TX(v)}">{v}%</span></span>' for k, v, n in started)
        chips += ''.join(f'<span class="ch9 off"><b>{k}</b> not started</span>' for k, v, n in cls if v is None)
        out += (f'<div class="tq"><div><b>{t}</b><small>{sum(n for _, _, n in started)} of {sum(r[2] for cc, uu, rr in COURSES if cc == c for r in rr)} students</small></div>'
                f'<div class="dots-w">{chips}</div>'
                f'<span class="v" style="color:{TX(dep)}">{dep}%</span></div>')
    return out


B = ('<div class="up stack"><section class="light"><h2 class="h17">Which topics need the most work?</h2>'
     '<p class="s17">Topics two or more classes have started, lowest mastery first. The big number is all those classes together.</p>'
     + ''.join(f'<div class="crs" style="margin-top:14px"><b>{c}</b></div>{topics(c)}' for c, us, rows in COURSES) + '</section>'
     + ''.join(f'<section class="light">{course_head(c, rows)}{course_table(us, rows)}{KEY}</section>' for c, us, rows in COURSES)
     + f'<section class="light">{DEFS}</section>' + PEOPLE + '</div>')
open(OUT + 'd2-b.html', 'w').write(page('Department B', B))


# ---------- C: units by class against the department (heatmap)
def heat(units, rows):
    shown = max(r[7] for r in rows) + 1
    head = '<tr><th class="l"></th>' + ''.join(f'<th>Unit {i + 1}<br>{u}</th>' for i, u in enumerate(units[:shown])) + f'<th>Units {shown + 1} to {len(units)}</th></tr>'
    dep = '<tr class="dep"><td class="l">All classes<small>department</small></td>'
    for i in range(shown):
        vals = [(r[8][i], r[2]) for r in rows if i < len(r[8])]
        v = wavg(vals)
        dep += f'<td style="background:{COL(v)}26;color:{TX(v)}">{v}%</td>' if len(vals) > 1 else '<td class="ns0">1 class</td>'
    dep += '<td class="ns0">not started</td></tr>'
    body = ''
    for c, t, sn, a, d, o, b, cur, um in rows:
        body += f'<tr><td class="l"><b>{c}</b><small>{t}</small></td>'
        for i in range(shown):
            if i < len(um):
                v = um[i]
                body += f'<td class="{"cur" if i == cur else ""}" style="background:{COL(v)}26;color:{TX(v)}">{v}%</td>'
            else:
                body += '<td class="ns0">not started</td>'
        body += '<td class="ns0"></td></tr>'
    return f'<div class="hmw"><table class="hm"><thead>{head}</thead><tbody>{dep}{body}</tbody></table></div>'


C = ('<div class="up stack">' + ''.join(
    f'<section class="light">{course_head(c, rows)}<h2 class="h17" style="font-size:18px">Mastery by unit</h2>'
    '<p class="s17">Outlined: the unit each class is teaching now. All classes needs two or more classes.</p>' + heat(us, rows)
    + '<p class="key"><span><i style="background:#D9534F"></i>under 50%</span><span><i style="background:#E0A526"></i>50 to 69%</span><span><i style="background:#2E8B57"></i>70% or more</span></p>'
    f'<h2 class="h17" style="font-size:18px;margin-top:22px">Students and work</h2>{course_table(us, rows)}</section>' for c, us, rows in COURSES)
    + f'<section class="light">{DEFS}</section>' + PEOPLE + '</div>')
open(OUT + 'd2-c.html', 'w').write(page('Department C', C))

# print every computed number for checking
for c, us, rows in COURSES:
    n = sum(r[2] for r in rows)
    print(c, 'students', n, 'active', pct(sum(r[3] for r in rows), n), 'ontime', pct(sum(r[5] for r in rows), sum(r[4] for r in rows)), 'bands', [sum(r[6][i] for r in rows) for i in range(3)])
    for r in rows:
        print('  ', r[0], 'active', pct(r[3], r[2]), 'ontime', pct(r[5], r[4]), 'bands', r[6], 'unit', r[7] + 1)
for c, L in TOPICS.items():
    for t, cls in L:
        print(c, t, 'dept', wavg([(v, n) for _, v, n in cls]))
