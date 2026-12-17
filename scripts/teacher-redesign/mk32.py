"""Department view, round 3 (owner 2026-12-02): combine "topics that need work" with "mastery by unit", calmer.
One course at a time (course tabs). Topic names and numbers are the real ones from assets/path/apbio.json and apchem.json.
Unit mastery per class = mean of the topics that class has started; All classes = weighted by students, only with 2+ classes.
A: units as rows, open a unit to see its topics (same class columns). B: unit grid, then the 3 lowest topics.
C: a card per unit with its lowest topic; Unit 2 opened by class."""
import io, contextlib, random
ns = {}
with contextlib.redirect_stdout(io.StringIO()):
    exec(open('/home/claude/shots/mk31.py').read(), ns)
page0, OUT, wavg, dist, COL, TX = ns['page'], ns['OUT'], ns['wavg'], ns['dist'], ns['COL'], ns['TX']

BIO = {'units': ['Chemistry of Life', 'Cell Structure and Function', 'Cellular Energetics', 'Cell Communication and Cell Cycle', 'Heredity',
                 'Gene Expression and Regulation', 'Natural Selection', 'Ecology'],
       'topics': [[('1.1', 'Structure of Water and Hydrogen Bonding', 6), ('1.2', 'Elements of Life', 4), ('1.3', 'Introduction to Macromolecules', 2),
                   ('1.4', 'Carbohydrates', 3), ('1.5', 'Lipids', 0), ('1.6', 'Nucleic Acids', -6), ('1.7', 'Proteins', -9)],
                  [('2.1', 'Cell Structure and Function', 4), ('2.2', 'Cell Size', -3), ('2.3', 'Plasma Membrane', -12), ('2.4', 'Membrane Permeability', -2),
                   ('2.5', 'Membrane Transport', -6), ('2.6', 'Facilitated Diffusion', 0), ('2.7', 'Tonicity and Osmoregulation', -14), ('2.8', 'Mechanisms of Transport', -4),
                   ('2.9', 'Cell Compartmentalization', 3), ('2.10', 'Origins of Cell Compartmentalization', 2)],
                  [('3.1', 'Enzyme Structure', 3), ('3.2', 'Enzyme Catalysis', -2), ('3.3', 'Environmental Impacts on Enzyme Function', -7), ('3.4', 'Cellular Energy', 0), ('3.5', 'Photosynthesis', -5), ('3.6', 'Cellular Respiration', -10)]],
       # class, teacher, students, active, due, on time, bands, base level, topics started per unit
       'classes': [('Period 3', 'Ms. Rivera (you)', 18, 16, 90, 73, (8, 5, 5), 66, [7, 4]),
                   ('Period 5', 'Ms. Rivera (you)', 24, 19, 120, 91, (7, 9, 8), 70, [7, 6]),
                   ('Period 2', 'Mr. Okafor', 27, 25, 162, 143, (4, 9, 14), 76, [7, 10, 3])]}
CHEM = {'units': ['Atomic Structure and Properties', 'Compound Structure and Properties', 'Properties of Substances and Mixtures', 'Chemical Reactions', 'Kinetics',
                  'Thermochemistry', 'Equilibrium', 'Acids and Bases', 'Thermodynamics and Electrochemistry'],
        'topics': [[('1.1', 'Moles and Molar Mass', 2), ('1.2', 'Mass Spectra of Elements', 4), ('1.3', 'Elemental Composition of Pure Substances', -5),
                    ('1.4', 'Composition of Mixtures', -8), ('1.5', 'Atomic Structure and Electron Configuration', 3), ('1.6', 'Photoelectron Spectroscopy', -11),
                    ('1.7', 'Periodic Trends', 1), ('1.8', 'Valence Electrons and Ionic Compounds', 5)],
                   [('2.1', 'Types of Chemical Bonds', 5), ('2.2', 'Intramolecular Force and Potential Energy', -6), ('2.3', 'Structure of Ionic Solids', 1),
                    ('2.4', 'Structure of Metals and Alloys', 2), ('2.5', 'Lewis Diagrams', -3), ('2.6', 'Resonance and Formal Charge', -13), ('2.7', 'VSEPR and Hybridization', -8)],
                   [('3.1', 'Intermolecular and Interparticle Forces', -4), ('3.2', 'Properties of Solids', 2)]],
        'classes': [('Period 1', 'Dr. Patel', 22, 18, 110, 87, (6, 8, 8), 68, [8, 7, 2]),
                    ('Period 6', 'Dr. Patel', 19, 14, 76, 53, (8, 6, 5), 64, [8, 5])]}

for C in (BIO, CHEM):   # fill per class, per topic mastery (fixed seed, so reruns match)
    rnd = random.Random(7)
    C['m'] = {}
    for c in C['classes']:
        for u, nstart in enumerate(c[8]):
            for i, (n, t, d) in enumerate(C['topics'][u][:nstart]):
                C['m'][(c[0], n)] = max(30, min(96, c[7] + d + rnd.randint(-4, 4) + (8 if u == 0 else 0) - (4 if i >= nstart - 1 and u == len(c[8]) - 1 else 0)))
    for c in C['classes']:
        assert sum(c[6]) == c[2]


def tval(C, n):   # All classes on a topic: weighted by students, 2+ classes
    v = [(C['m'][(c[0], n)], c[2]) for c in C['classes'] if (c[0], n) in C['m']]
    return (wavg(v) if len(v) > 1 else None), len(v)


def uval(C, u, cname=None):
    if cname:
        v = [C['m'][(cname, n)] for n, t, d in C['topics'][u] if (cname, n) in C['m']]
        return round(sum(v) / len(v)) if v else None
    v = [(uval(C, u, c[0]), c[2]) for c in C['classes'] if uval(C, u, c[0]) is not None]
    return (wavg(v) if len(v) > 1 else None)


def cur(c): return len(c[8]) - 1


def cov(C, u, c):
    k = c[8][u] if u < len(c[8]) else 0
    return f'<small class="cv9">{k} of {len(C["topics"][u])}</small>' if 0 < k < len(C['topics'][u]) else ''


X = '''
.ns .ct9{display:flex;gap:8px;margin:0 0 18px;flex-wrap:wrap}
.ns .ct9 span{font:800 15px var(--font-ui);padding:10px 18px;border-radius:999px;border:1.5px solid var(--line);color:var(--ink);background:#fff}
.ns .ct9 span.on{background:#0B1A33;color:#fff;border-color:#0B1A33}
.ns .h3x{font:900 20px/1.2 var(--display);color:var(--ink);margin:0 0 4px}
.ns .sub3{font:700 14px/1.45 var(--font-ui);color:var(--muted);margin:0 0 14px}
.ns table.tg9{width:100%;border-collapse:separate;border-spacing:0 4px;font:700 14.5px var(--font-ui)}
.ns table.tg9 th{font:800 12px/1.3 var(--font-ui);color:var(--muted);text-align:center;padding:0 4px 4px;vertical-align:bottom}
.ns table.tg9 th.l,.ns table.tg9 td.l{text-align:left}
.ns table.tg9 td{text-align:center;padding:11px 6px;font-weight:800}
.ns table.tg9 td.l{padding-left:12px;font-weight:800;color:var(--ink)}
.ns table.tg9 td.l small{display:block;font:700 12.5px var(--font-ui);color:var(--muted)}
.ns table.tg9 tr.ru9 td{background:#F6F8FB}.ns table.tg9 tr.ru9 td:first-child{border-radius:10px 0 0 10px}.ns table.tg9 tr.ru9 td:last-child{border-radius:0 10px 10px 0}
.ns table.tg9 tr.rt9 td{background:#fff;border-bottom:1px solid #EEF1F5;padding:9px 6px;font-size:14px}.ns table.tg9 tr.rt9 td.l{padding-left:34px;font-weight:700}
.ns .pl9{display:inline-block;min-width:52px;border-radius:8px;padding:5px 8px}
.ns .pl9.now{box-shadow:inset 0 0 0 2px #0B1A33}
.ns .cv9{display:block;font:700 11.5px var(--font-ui);color:var(--muted);margin-top:3px}
.ns .na{color:#A3ADBA;font-weight:700;font-size:13px}
.ns .car{display:inline-block;width:18px;color:var(--muted)}
.ns .lw9{display:grid;grid-template-columns:minmax(0,1fr) 150px 56px;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.ns .lw9 b{font:800 15px var(--font-ui);color:var(--ink)}.ns .lw9 small{display:block;font:700 13px var(--font-ui);color:var(--muted)}
.ns .bar3{height:10px;border-radius:99px;background:#EEF1F5;overflow:hidden}.ns .bar3 i{display:block;height:100%;border-radius:99px}
.ns .lw9 .v{font:900 18px var(--display);text-align:right}
.ns .uc9{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.ns .uc9>div{border:1.5px solid var(--line);border-radius:14px;padding:14px 16px;background:#fff}
.ns .uc9>div.op{border-color:#0B1A33}
.ns .uc9 .k{font:800 12.5px var(--font-ui);color:var(--muted)}.ns .uc9 .n{font:900 17px/1.25 var(--display);color:var(--ink);margin:2px 0 10px}
.ns .uc9 .big{font:900 30px var(--display)}.ns .uc9 .low{font:700 13.5px/1.4 var(--font-ui);color:var(--muted);margin:10px 0 0}.ns .uc9 .low b{color:var(--ink)}
.ns .uc9 .more{font:700 13.5px var(--font-ui);color:var(--muted);margin:14px 0 0}
.ns .byc{margin:14px 0 0;border:1.5px solid #0B1A33;border-radius:14px;padding:6px 16px 10px;background:#fff}
.ns table.w3{width:100%;border-collapse:collapse;font:700 14.5px var(--font-ui)}
.ns table.w3 th{text-align:left;font:800 12px/1.3 var(--font-ui);letter-spacing:.04em;text-transform:uppercase;color:var(--muted);padding:8px;border-bottom:1.5px solid var(--line);vertical-align:bottom}
.ns table.w3 td{padding:12px 8px;border-bottom:1px solid #F0F2F5;color:var(--ink)}
.ns table.w3 td small{display:block;font:700 12.5px var(--font-ui);color:var(--muted)}
.ns table.w3 tr.dep td{background:#F6F8FB;font-weight:800}
.ns .key3{display:flex;gap:14px;flex-wrap:wrap;font:700 13px var(--font-ui);color:var(--muted);margin:10px 0 0}.ns .key3 i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.ns .defs3{font:700 13.5px/1.6 var(--font-ui);color:var(--muted);margin:0}.ns .defs3 b{color:var(--ink)}
@media(max-width:700px){.ns table.tg9 td,.ns table.tg9 th{padding-left:2px;padding-right:2px}.ns table.tg9 td.l{padding-left:8px}.ns table.tg9 tr.rt9 td.l{padding-left:16px}
.ns .pl9{min-width:0;padding:5px 5px;font-size:13px}.ns table.tg9 th{font-size:11px}.ns .uc9{grid-template-columns:minmax(0,1fr)}.ns .lw9{grid-template-columns:minmax(0,1fr) 52px}.ns .lw9 .bar3{display:none}
.ns table.w3 td,.ns table.w3 th{padding:10px 4px}.ns .byc{padding:6px 8px 10px}.ns .byc table.tg9 td.l{padding-left:4px!important;font-size:13px}.ns .byc table.tg9 th{font-size:10px}.ns .byc .pl9{font-size:12px;padding:4px 3px}.ns .dist{min-width:84px}}
'''


def page(t, body):
    return page0(t, body).replace('</style>', X + '</style>', 1)


def pill(v, now=False):
    if v is None:
        return '<span class="na">&ndash;</span>'
    return f'<span class="pl9{" now" if now else ""}" style="background:{COL(v)}22;color:{TX(v)}">{v}%</span>'


TABS = '<div class="ct9"><span class="on">AP&reg; Biology &middot; 3 classes</span><span>AP&reg; Chemistry &middot; 2 classes</span></div>'
KEY = ('<p class="key3"><span><i style="background:#D9534F"></i>under 50%</span><span><i style="background:#E0A526"></i>50 to 69%</span>'
       '<span><i style="background:#2E8B57"></i>70% or more</span><span><i style="background:#fff;box-shadow:inset 0 0 0 2px #0B1A33"></i>teaching now</span></p>')


def work(C):
    rows = C['classes']
    n = sum(r[2] for r in rows); act = sum(r[3] for r in rows); due = sum(r[4] for r in rows); ot = sum(r[5] for r in rows)
    bands = tuple(sum(r[6][i] for r in rows) for i in range(3))
    tr = f'<tr class="dep"><td>All classes<small>{n} students</small></td><td>{dist(bands)}</td><td>{round(act / n * 100)}%</td><td>{round(ot / due * 100)}%</td></tr>'
    for c, t, sn, a, d, o, b, *_ in rows:
        tr += f'<tr><td><b>{c}</b><small>{t} &middot; {sn} students</small></td><td>{dist(b)}</td><td>{round(a / sn * 100)}%</td><td>{round(o / d * 100)}%</td></tr>'
    return ('<section class="light"><h2 class="h3x">Students and work</h2>'
            '<table class="w3"><thead><tr><th>Class</th><th>Students by mastery</th><th>Active this week</th><th>Required work on time</th></tr></thead>'
            f'<tbody>{tr}</tbody></table><p class="key3"><span><i style="background:#D9534F"></i>under 50%</span><span><i style="background:#E0A526"></i>50 to 69%</span><span><i style="background:#2E8B57"></i>70% or more</span></p></section>')


DEFS = ('<section class="light"><p class="defs3"><b>Mastery:</b> how much of a topic students have shown they know, from recent right answers, harder questions counting more. '
        'A class&rsquo;s unit score averages the topics it has started (&ldquo;4 of 10&rdquo; means 4 of the unit&rsquo;s 10 topics so far). <b>All classes</b> appears once two or more classes have started. '
        'Lowest topics count only topics two or more classes have started. <b>Active this week:</b> studied in the last 7 days. <b>Required work on time:</b> of the required work due so far, the share handed in by its due date.</p></section>')
PEOPLE = ('<section class="light"><h2 class="h3x">Teachers</h2><p class="sub3" style="color:var(--ink);font-size:15px">Ms. Rivera, Mr. Okafor, Dr. Patel</p>'
          '<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="btn2">Copy the code</span><span class="btn2">Leave the department</span></div>'
          '<p class="sub3" style="margin:12px 0 0">Numbers only: no student names or answers leave a class.</p></section>')


def head_row(C):
    return '<tr><th class="l"></th><th>All classes</th>' + ''.join(f'<th>{c[0]}<br><span style="font-weight:700">{c[1].replace(" (you)", "")}</span></th>' for c in C['classes']) + '</tr>'


# ---------- A: units as rows, open one to see its topics
def mA(C, open_u=1):
    started = max(len(c[8]) for c in C['classes'])
    body = ''
    for u in range(started):
        o = u == open_u
        body += (f'<tr class="ru9"><td class="l"><span class="car">{"&#9662;" if o else "&#9656;"}</span>Unit {u + 1}: {C["units"][u]}</td><td>{pill(uval(C, u))}</td>'
                 + ''.join(f'<td>{pill(uval(C, u, c[0]), u == cur(c))}{cov(C, u, c)}</td>' for c in C['classes']) + '</tr>')
        if o:
            ts = [(tval(C, n)[0], n, t) for n, t, d in C['topics'][u]]
            ts = [x for x in ts if any((c[0], x[1]) in C['m'] for c in C['classes'])]
            for v, n, t in sorted(ts, key=lambda x: (x[0] is None, x[0] or 0))[:4]:
                body += (f'<tr class="rt9"><td class="l">{n} {t}</td><td>{pill(v)}</td>'
                         + ''.join(f'<td>{pill(C["m"].get((c[0], n)))}</td>' for c in C['classes']) + '</tr>')
            body += f'<tr class="rt9"><td class="l" colspan="{len(C["classes"]) + 2}"><a href="#" style="color:var(--ink);font-weight:800">Show all {len(ts)} topics</a></td></tr>'
    left = len(C['units']) - started
    return (f'<section class="light"><h2 class="h3x">Mastery by unit</h2><p class="sub3">Open a unit to see its lowest topics.</p>'
            f'<table class="tg9"><thead>{head_row(C)}</thead><tbody>{body}</tbody></table>'
            f'<p class="sub3" style="margin:8px 0 0 12px">Units {started + 1} to {len(C["units"])}: not started</p>{KEY}</section>')


A = '<div class="up stack">' + TABS + mA(BIO) + work(BIO) + DEFS + PEOPLE + '</div>'
open(OUT + 'd3-a.html', 'w').write(page('Department A', A))


# ---------- B: unit grid, then the 3 lowest topics
def mB(C):
    started = max(len(c[8]) for c in C['classes'])
    hd = '<tr><th class="l"></th>' + ''.join(f'<th>Unit {u + 1}<br><span style="font-weight:700">{C["units"][u]}</span></th>' for u in range(started)) + '</tr>'
    rows = '<tr class="ru9"><td class="l">All classes</td>' + ''.join(f'<td>{pill(uval(C, u))}</td>' for u in range(started)) + '</tr>'
    for c in C['classes']:
        rows += (f'<tr><td class="l">{c[0]}<small>{c[1]}</small></td>' + ''.join(f'<td>{pill(uval(C, u, c[0]), u == cur(c))}{cov(C, u, c)}</td>' for u in range(started)) + '</tr>')
    allt = [(tval(C, n)[0], n, t, u) for u in range(started) for n, t, d in C['topics'][u]]
    low = sorted([x for x in allt if x[0] is not None])[:3]
    lw = ''
    for v, n, t, u in low:
        per = ' &middot; '.join(f'{c[0]} {C["m"][(c[0], n)]}%' for c in C['classes'] if (c[0], n) in C['m'])
        lw += (f'<div class="lw9"><div><b>{n} {t}</b><small>{per}</small></div>'
               f'<div class="bar3"><i style="width:{v}%;background:{COL(v)}"></i></div><span class="v" style="color:{TX(v)}">{v}%</span></div>')
    return (f'<section class="light"><h2 class="h3x">Mastery by unit</h2><p class="sub3">Units {started + 1} to {len(C["units"])} not started yet.</p>'
            f'<table class="tg9"><thead>{hd}</thead><tbody>{rows}</tbody></table>{KEY}'
            f'<h2 class="h3x" style="margin-top:26px">Lowest topics</h2><p class="sub3">All classes together, from topics two or more classes have started.</p>{lw}</section>')


B = '<div class="up stack">' + TABS + mB(BIO) + work(BIO) + DEFS + PEOPLE + '</div>'
open(OUT + 'd3-b.html', 'w').write(page('Department B', B))


# ---------- C: a card per unit, open one to see it by class
def mC(C, open_u=1):
    started = max(len(c[8]) for c in C['classes'])
    cards = ''
    for u in range(started):
        v = uval(C, u)
        ts = sorted([(tval(C, n)[0], n, t) for n, t, d in C['topics'][u] if tval(C, n)[0] is not None])
        nc = sum(1 for c in C['classes'] if len(c[8]) > u)
        big = (f'<div class="big" style="color:{TX(v)}">{v}%</div>' if v is not None else '<p class="low" style="margin:0">Only one class has started.</p>')
        low = f'<p class="low">Lowest: <b>{ts[0][1]} {ts[0][2]}</b> {ts[0][0]}%</p>' if ts else ''
        cards += (f'<div class="{"op" if u == open_u else ""}"><div class="k">Unit {u + 1} &middot; {nc} of {len(C["classes"])} classes</div><div class="n">{C["units"][u]}</div>'
                  f'{big}{low}</div>')
    u = open_u
    ts = sorted([(tval(C, n)[0], n, t) for n, t, d in C['topics'][u] if any((c[0], n) in C['m'] for c in C['classes'])], key=lambda x: (x[0] is None, x[0] or 0))
    rows = '<tr class="ru9"><td class="l">Whole unit</td><td>' + pill(uval(C, u)) + '</td>' + ''.join(f'<td>{pill(uval(C, u, c[0]), u == cur(c))}{cov(C, u, c)}</td>' for c in C['classes']) + '</tr>'
    for v, n, t in ts[:4]:
        rows += f'<tr class="rt9"><td class="l" style="padding-left:12px">{n} {t}</td><td>{pill(v)}</td>' + ''.join(f'<td>{pill(C["m"].get((c[0], n)))}</td>' for c in C['classes']) + '</tr>'
    rows += f'<tr class="rt9"><td class="l" style="padding-left:12px" colspan="{len(C["classes"]) + 2}"><a href="#" style="color:var(--ink);font-weight:800">Show all {len(ts)} topics</a></td></tr>'
    byc = (f'<div class="byc"><p class="h3x" style="font-size:16px;margin:8px 0 6px">Unit {u + 1}: {C["units"][u]}, by class</p><p class="sub3" style="margin:0 0 6px">Its 4 lowest topics.</p><table class="tg9"><thead><tr><th class="l"></th><th>All classes</th>'
           + ''.join(f'<th>{c[0]}<br><span style="font-weight:700">{c[1].replace(" (you)", "")}</span></th>' for c in C['classes']) + f'</tr></thead><tbody>{rows}</tbody></table></div>')
    return (f'<section class="light"><h2 class="h3x">Mastery by unit</h2><p class="sub3">All classes together. Open a unit to see it by class.</p>'
            f'<div class="uc9">{cards}</div>{byc}{KEY}<p class="sub3" style="margin:10px 0 0">Units {started + 1} to {len(C["units"])} not started yet.</p></section>')


Cp = '<div class="up stack">' + TABS + mC(BIO) + work(BIO) + DEFS + PEOPLE + '</div>'
open(OUT + 'd3-c.html', 'w').write(page('Department C', Cp))

# numbers for checking
for C in (BIO,):
    for c in C['classes']:
        print(c[0], [uval(C, u, c[0]) for u in range(3)])
    print('All', [uval(C, u) for u in range(3)])
    for u in range(3):
        print(' U', u + 1, sorted([(tval(C, n)[0], n) for n, t, d in C['topics'][u] if tval(C, n)[0] is not None])[:4])


# ---------- A2: A with the course's lowest topics on top (owner 2026-12-02)
def lowA(C):
    started = max(len(c[8]) for c in C['classes'])
    allt = sorted([(tval(C, n)[0], n, t, u) for u in range(started) for n, t, d in C['topics'][u] if tval(C, n)[0] is not None])[:3]
    lw = ''
    for v, n, t, u in allt:
        per = ' &middot; '.join(f'{c[0]} {C["m"][(c[0], n)]}%' for c in C['classes'] if (c[0], n) in C['m'])
        lw += (f'<div class="lw9"><div><b>{n} {t}</b><small>Unit {u + 1}: {C["units"][u]}</small></div>'
               f'<div class="bar3"><i style="width:{v}%;background:{COL(v)}"></i></div><span class="v" style="color:{TX(v)}">{v}%</span></div>')
    return ('<section class="light"><h2 class="h3x">Lowest topics</h2><p class="sub3">All classes together. Click one to see it by class.</p>'
            f'{lw}</section>')


A2 = '<div class="up stack">' + TABS + lowA(BIO) + mA(BIO, open_u=None) + work(BIO) + DEFS + PEOPLE + '</div>'
open(OUT + 'd3-a2.html', 'w').write(page('Department A', A2))


# ---------- B2: B's grid + lowest topics, and a unit opens to its topics by class (owner 2026-12-02)
def mB2(C, open_u=None):
    started = max(len(c[8]) for c in C['classes'])
    hd = '<tr><th class="l"></th>' + ''.join(
        f'<th><a href="#" class="uh9{" on" if u == open_u else ""}">Unit {u + 1} {"&#9662;" if u == open_u else "&#9656;"}<br><span style="font-weight:700">{C["units"][u]}</span></a></th>' for u in range(started)) + '</tr>'
    rows = '<tr class="ru9"><td class="l">All classes</td>' + ''.join(f'<td>{pill(uval(C, u))}</td>' for u in range(started)) + '</tr>'
    for c in C['classes']:
        rows += (f'<tr><td class="l">{c[0]}<small>{c[1]}</small></td>' + ''.join(f'<td>{pill(uval(C, u, c[0]), u == cur(c))}{cov(C, u, c)}</td>' for u in range(started)) + '</tr>')
    panel = ''
    if open_u is not None:
        u = open_u
        ts = sorted([(tval(C, n)[0], n, t) for n, t, d in C['topics'][u] if any((c[0], n) in C['m'] for c in C['classes'])], key=lambda x: (x[0] is None, x[0] or 0))
        tr = ''.join(f'<tr class="rt9"><td class="l" style="padding-left:12px">{n} {t}</td><td>{pill(v)}</td>' + ''.join(f'<td>{pill(C["m"].get((c[0], n)))}</td>' for c in C['classes']) + '</tr>' for v, n, t in ts[:4])
        tr += f'<tr class="rt9"><td class="l" style="padding-left:12px" colspan="{len(C["classes"]) + 2}"><a href="#" style="color:var(--ink);font-weight:800">Show all {len(ts)} topics</a></td></tr>'
        panel = (f'<div class="byc"><p class="h3x" style="font-size:16px;margin:8px 0 2px">Unit {u + 1}: {C["units"][u]}</p><p class="sub3" style="margin:0 0 6px">Its 4 lowest topics, by class.</p>'
                 '<table class="tg9"><thead><tr><th class="l"></th><th>All classes</th>' + ''.join(f'<th>{c[0]}<br><span style="font-weight:700">{c[1].replace(" (you)", "")}</span></th>' for c in C['classes'])
                 + f'</tr></thead><tbody>{tr}</tbody></table></div>')
    allt = sorted([(tval(C, n)[0], n, t, u) for u in range(started) for n, t, d in C['topics'][u] if tval(C, n)[0] is not None])[:3]
    lw = ''
    for v, n, t, u in allt:
        per = ' &middot; '.join(f'{c[0]} {C["m"][(c[0], n)]}%' for c in C['classes'] if (c[0], n) in C['m'])
        lw += (f'<div class="lw9"><div><b>{n} {t}</b><small>{per}</small></div>'
               f'<div class="bar3"><i style="width:{v}%;background:{COL(v)}"></i></div><span class="v" style="color:{TX(v)}">{v}%</span></div>')
    return (f'<section class="light"><h2 class="h3x">Mastery by unit</h2><p class="sub3">Click a unit to see its topics. Units {started + 1} to {len(C["units"])} not started yet.</p>'
            f'<table class="tg9"><thead>{hd}</thead><tbody>{rows}</tbody></table>{panel}{KEY}'
            f'<h2 class="h3x" style="margin-top:26px">Lowest topics</h2><p class="sub3">All classes together, from topics two or more classes have started.</p>{lw}</section>')


X2 = '<style>.ns .uh9{color:var(--muted);text-decoration:none;display:inline-block;border-radius:8px;padding:4px 8px}.ns .uh9:hover,.ns .uh9.on{background:#0B1A33;color:#fff}.ns .uh9 b{color:inherit}</style>'
for nm, ou in (('d3-b2', None), ('d3-b3', 0)):
    open(OUT + nm + '.html', 'w').write(page('Department B', X2 + '<div class="up stack">' + TABS + mB2(BIO, ou) + work(BIO) + DEFS + PEOPLE + '</div>'))
