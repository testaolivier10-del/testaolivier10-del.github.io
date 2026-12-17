"""One topic, round 5 (owner 2026-12-02): started fresh from research. Answer first (reteach or move on), then who,
then what exactly (wrong ideas and every missed question, as live), then what to reteach with. Three layouts."""
ns = {}
exec(open('/home/claude/shots/mk16.py').read(), ns)
pg, STU2, c, OUT, chart, opt = ns['pg'], ns['STU2'], ns['c'], ns['OUT'], ns['chart'], ns['opt']
R, Yl, G = ns['R'], ns['Yl'], ns['G']

X7 = '''
.ns .qh{font:900 21px/1.2 var(--display);margin:0 0 4px;color:var(--ink)}
.ns .qs{font:700 14px var(--font-ui);color:var(--muted);margin:0 0 14px}
.ns .vd{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 6px}
.ns .pill{display:inline-block;font:800 12.5px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;border-radius:999px;padding:5px 12px;background:#FBE0DA;color:#A33B26}
.ns .vt{font:800 22px/1.3 var(--font-ui);color:var(--ink);margin:0}
.ns .vs{font:700 15px/1.5 var(--font-ui);color:var(--muted);margin:0 0 16px}.ns .vs b{color:var(--ink)}.ns .vs .r{color:#B4412F}
.ns .two{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:28px;align-items:start}
.ns .lab2{font:800 12px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 8px}
.ns .cb{display:grid;grid-template-columns:210px minmax(0,1fr) 44px;gap:12px;align-items:center;font:700 14.5px var(--font-ui);color:var(--ink);margin:0 0 8px}
.ns .cb .tr{height:14px;border-radius:7px;background:#EEF2F7;position:relative;overflow:hidden}
.ns .cb .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:7px}
.ns .cb .tr s{position:absolute;top:-3px;bottom:-3px;width:2px;background:#0B1A33;opacity:.55}
.ns .cb b{text-align:right;font-weight:800}
.ns .key{display:flex;gap:16px;flex-wrap:wrap;font:700 12.5px var(--font-ui);color:var(--muted);margin:2px 0 0}
.ns .key i{display:inline-block;vertical-align:middle;margin-right:6px}
.ns .rb{display:flex;height:40px;border-radius:10px;overflow:hidden;margin:0 0 8px}
.ns .rb span{display:flex;align-items:center;padding:0 12px;font:800 14px var(--font-ui);color:#fff;white-space:nowrap}
.ns .grow{display:grid;grid-template-columns:150px minmax(0,1fr) auto;gap:16px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.ns .grow:first-of-type{border-top:0}
.ns .grow h3{font:800 15px var(--font-ui);margin:0;display:flex;align-items:center;gap:8px;color:var(--ink)}
.ns .grow h3 i{width:10px;height:10px;border-radius:50%;flex:none}
.ns .grow h3 small{display:block;font:700 12.5px var(--font-ui);color:var(--muted)}
.ns .grow p{margin:0;font:700 14px/1.6 var(--font-ui);color:var(--ink)}.ns .grow p span{color:var(--muted);font-weight:700}
.ns .sw2{display:inline-flex;border:1.5px solid var(--line);border-radius:999px;padding:3px;gap:2px;margin:0 0 14px}
.ns .sw2 span{font:800 14px var(--font-ui);padding:7px 14px;border-radius:999px;color:var(--muted)}
.ns .sw2 span.on{background:#0B1A33;color:#fff}
.ns .w5{border-top:1px solid var(--line);padding:14px 0}
.ns .w5:first-of-type{border-top:0;padding-top:0}
.ns .w5 .h5{display:grid;grid-template-columns:22px minmax(0,1fr) 200px auto;gap:12px;align-items:center}
.ns .w5 .h5 .ar{font:900 14px var(--font-ui);color:var(--muted)}
.ns .w5 .h5 b{font:800 16px var(--font-ui);color:var(--ink)}
.ns .w5 .h5 .mini{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;font:700 13px var(--font-ui);color:var(--muted)}
.ns .w5 .h5 .mini .tr{height:10px;border-radius:5px;background:#EEF2F7;overflow:hidden}.ns .w5 .h5 .mini .tr i{display:block;height:100%;background:#D9534F;border-radius:5px}
.ns .w5 .b5{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px;margin:14px 0 0 34px}
.ns .w5 .qq{font:700 14px/1.45 var(--font-ui);color:var(--ink);margin:0 0 8px}
.ns .w5 .why2{font:700 14px/1.5 var(--font-ui);color:var(--ink);background:#F4F8F5;border-radius:10px;padding:10px 12px;margin:0 0 10px}
.ns .w5 .who2{font:700 13.5px/1.5 var(--font-ui);color:var(--ink);margin:0 0 10px}
.ns .q5r{border-top:1px solid var(--line);padding:12px 0}
.ns .q5r:first-of-type{border-top:0;padding-top:0}
.ns .q5r .h5{display:grid;grid-template-columns:22px minmax(0,1fr) 180px;gap:12px;align-items:center}
.ns .q5r .h5 .ar{font:900 14px var(--font-ui);color:var(--muted)}
.ns .q5r .st{font:700 14.5px/1.45 var(--font-ui);color:var(--ink);margin:0}
.ns .q5r .meta{font:700 13px var(--font-ui);color:var(--muted);margin:3px 0 0}
.ns .q5r .meta .fl{display:inline-block;color:#9A6A00;background:#FFF3CF;border-radius:999px;padding:1px 8px;margin-left:6px}
.ns .q5r .wr{display:grid;grid-template-columns:minmax(0,1fr) 84px;gap:8px;align-items:center;font:800 13.5px var(--font-ui);color:#B4412F}
.ns .q5r .wr .tr{height:12px;border-radius:6px;background:#EEF2F7;overflow:hidden}.ns .q5r .wr .tr i{display:block;height:100%;background:#D9534F}
.ns .q5r .b5{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:22px;margin:12px 0 0 34px}
.ns .rtl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.ns .rtl .it{border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;justify-content:space-between;gap:10px;align-items:center}
.ns .rtl .it small{display:block;font:800 11px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}
.ns .rtl .it b{display:block;font:800 14.5px var(--font-ui);color:var(--ink)}.ns .rtl .it span{font:700 12.5px var(--font-ui);color:var(--muted)}
.ns .rtl .it .act{display:flex;flex-direction:column;gap:4px;font:800 13.5px var(--font-ui);text-align:right}.ns .rtl .it .act a{color:var(--accent)}
.ns .bcols{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:20px;align-items:start}
.ns .side2{position:sticky;top:16px;display:grid;gap:20px}.ns .bcols>*{min-width:0}.ns .bcols section{margin:0!important;width:auto!important;max-width:none!important}.ns .side2 .rb span{font-size:12.5px;padding:0 8px}
.ns .side2 .grow{grid-template-columns:minmax(0,1fr);gap:6px}
.ns .side2 .rtl{grid-template-columns:minmax(0,1fr)}
.ns .tabs3{display:flex;gap:4px;border-bottom:1.5px solid var(--line);margin:-6px 0 18px;flex-wrap:wrap}
.ns .tabs3 span{font:800 15px var(--font-ui);padding:10px 14px;color:var(--muted);border-bottom:3px solid transparent;margin-bottom:-1.5px}
.ns .tabs3 span.on{color:var(--ink);border-color:#0B1A33}
.ns table.st5{width:100%;border-collapse:collapse;font:700 14px var(--font-ui)}
.ns table.st5 th{text-align:left;font:800 12px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);padding:8px 10px;border-bottom:1.5px solid var(--line)}
.ns table.st5 td{padding:9px 10px;border-bottom:1px solid #F0F2F5;color:var(--ink)}
.ns table.st5 .tr{height:10px;border-radius:5px;background:#EEF2F7;overflow:hidden;width:160px}.ns table.st5 .tr i{display:block;height:100%}
.ns .grp{font:800 13px var(--font-ui);color:var(--ink);background:#F6F8FB}
.ns .grp td{padding:10px}
@media(max-width:900px){.ns .two,.ns .bcols,.ns .w5 .bd,.ns .q5r .bd,.ns .rtl{grid-template-columns:minmax(0,1fr)}.ns .side2{position:static}.ns .w5 .bd,.ns .q5r .b5{margin-left:0}}
@media(max-width:600px){.ns .cb{grid-template-columns:110px minmax(0,1fr) 40px}.ns .grow{grid-template-columns:minmax(0,1fr)}.ns .w5 .h5{grid-template-columns:18px minmax(0,1fr)}.ns .w5 .h5 .mini,.ns .w5 .h5 .btn2{grid-column:2}
.ns .q5r .h5{grid-template-columns:18px minmax(0,1fr)}.ns .q5r .wr{grid-column:2}.ns .rb span{padding:0 7px;font-size:12.5px}.ns .rb span em{display:none}.ns table.st5 .tr{width:70px}.ns table.st5 .hp{display:none}}
'''


def P(title, body):
    return pg(title, body).replace('</style>', ns['X6'] + X7 + '</style>', 1).replace('<p class="lede"><b>52% right</b> &middot; other classes 61%</p>\n', '')


COL = {'r': '#D9534F', 'y': '#E0A526', 'g': '#2E8B57'}
VERDICT = ('<div class="vd"><span class="pill">Reteach</span><p class="vt">Reteach cholesterol, then move on.</p></div>'
           '<p class="vs"><b>52% of answers right this week</b>, <span class="r">9 points below other classes</span>, up from 41% a month ago. '
           'Most misses come from one idea: what cholesterol does to the membrane.</p>')
CONCEPTS = [('The phospholipid bilayer', 78, 74), ('Fluidity and temperature', 46, 58), ('Cholesterol', 37, 55)]


def concepts():
    rows = ''.join(f'<div class="cb"><span>{t}</span><div class="tr"><i style="width:{v}%;background:{COL[c(v)]}"></i><s style="left:{o}%"></s></div><b>{v}%</b></div>' for t, v, o in CONCEPTS)
    return ('<p class="lab2">Which part of 2.3? % right</p>' + rows +
            '<p class="key"><span><i style="width:2px;height:12px;background:#0B1A33;opacity:.55"></i>other classes</span>'
            '<span><i style="width:10px;height:10px;border-radius:50%;background:#2E8B57"></i>70%+</span><span><i style="width:10px;height:10px;border-radius:50%;background:#E0A526"></i>50 to 69%</span><span><i style="width:10px;height:10px;border-radius:50%;background:#D9534F"></i>under 50%</span></p>')


def rbar():
    return (f'<div class="rb"><span style="width:{len(R) / 18 * 100:.0f}%;background:#D9534F">{len(R)}<em>&nbsp;need help</em></span>'
            f'<span style="width:{len(Yl) / 18 * 100:.0f}%;background:#E0A526">{len(Yl)}<em>&nbsp;getting there</em></span><span style="width:{len(G) / 18 * 100:.0f}%;background:#2E8B57">{len(G)}<em>&nbsp;have it</em></span></div>')


def names(lst):
    return ', '.join(f'{n} <span>{v}%</span>' for n, v in sorted(lst, key=lambda x: x[1]))


GROUPS = [('Need help', 'under 50%', 'r', R, f'Assign practice to these {len(R)}', True),
          ('Getting there', '50 to 69%', 'y', Yl, f'Assign practice to these {len(Yl)}', False),
          ('Have it', '70% or more', 'g', G, 'Move them on to 2.4', False)]


def groups():
    return ''.join(f'<div class="grow"><h3><i style="background:{COL[k]}"></i><span>{t} &middot; {len(l)}<small>{s}</small></span></h3><p>{names(l)}</p><span class="btn2{" g" if g else ""}">{b}</span></div>' for t, s, k, l, b, g in GROUPS)


WI = [('Thinks cholesterol always makes the membrane stiffer', 7, 'Ben A., Zoe N., Lucas D., Grace Y., Omar F., Mia R., Eli H.', 2,
       'Membranes loaded with extra cholesterol are tested at 15 &deg;C. Predict the result.',
       [('A', 'Less mixing: cholesterol makes membranes stiffer', 10, 'w'), ('B', 'More mixing: tails can&rsquo;t pack tightly (right)', 6, 'ok'), ('C', 'Hardly any: cholesterol binds the proteins', 0, 'z'), ('D', 'The 37 &deg;C pace: cholesterol warms it', 0, 'z')], 16,
       'Cholesterol is a buffer: it stiffens the membrane at high temperatures but keeps it more fluid at low temperatures.'),
      ('Thinks cold destroys membrane proteins', 6, 'Ben A., Lucas D., Grace Y., Leo W., Kai S., Zoe N.', 1, '', [], 0, ''),
      ('Mixes up fluidity with the share of unsaturated fatty acids', 5, 'Omar F., Mia R., Jordan P., Ava M., Sam T.', 1, '', [], 0, '')]


def wrongs(first_open=True, compact=False):
    out = ''
    for i, (t, n, who, nq, q, opts, tot, why) in enumerate(WI):
        op = i == 0 and first_open
        out += (f'<div class="w5"><div class="h5"><span class="ar">{"&#9662;" if op else "&#9656;"}</span><b>{t}</b>'
                f'<div class="mini"><div class="tr"><i style="width:{n / 18 * 100:.0f}%"></i></div><span>{n} of 18</span></div>'
                f'<span class="btn2{" g" if i == 0 else ""}">Assign to these {n}</span></div>')
        if op:
            out += ('<div class="b5"><div><p class="lab2">Where it showed up &middot; 1 of ' + str(nq) + ' questions</p><p class="qq">' + q + '</p>'
                    + ''.join(opt(a, b, k, tot, w) for a, b, k, w in opts) + '</div>'
                    f'<div><p class="lab2">Why it&rsquo;s wrong</p><p class="why2">{why}</p><p class="lab2">Who</p><p class="who2">{who}</p>'
                    '<span class="btn2">Show on screen</span></div></div>')
        out += '</div>'
    return out


QS = [('Membranes loaded with extra cholesterol are tested at 15 &deg;C. Predict the result.', 63, 'A', 16, 0),
      ('Which explanation best accounts for the difference between the two temperatures?', 60, 'A', 15, 0),
      ('Which statement best describes the data in the table?', 53, 'C', 15, 2),
      ('A skeptic says the colors mix because new labeled proteins are made. Which test answers him?', 47, 'B', 17, 0),
      ('Which statement best describes the results?', 41, 'B', 17, 0),
      ('Why does a membrane with more unsaturated fatty acids stay fluid at 15 &deg;C?', 41, 'D', 17, 0)]


def questions(open_i=None, show=6):
    out = ''
    for i, (q, w, p, n, f) in enumerate(QS[:show]):
        op = i == open_i
        out += (f'<div class="q5r"><div class="h5"><span class="ar">{"&#9662;" if op else "&#9656;"}</span><div><p class="st">{i + 1}. {q}</p>'
                f'<p class="meta">{round(n * w / 100)} of {n} wrong &middot; most picked {p}{f"<span class=fl>flagged as confusing by {f}</span>" if f else ""}</p></div>'
                f'<div class="wr"><div class="tr"><i style="width:{w}%"></i></div><span>{w}% wrong</span></div></div>')
        if op:
            o = WI[0][5]
            out += ('<div class="b5"><div><p class="lab2">How the class answered</p>' + ''.join(opt(a, b, k, 16, ww) for a, b, k, ww in o) + '</div>'
                    '<div><p class="lab2">Who got it wrong (10)</p><p class="who2">Ben A., Zoe N., Lucas D., Grace Y., Omar F., Mia R., Eli H., Leo W., Kai S., Jordan P.</p>'
                    '<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="btn2">Show on screen</span><span class="btn2">Assign practice on 2.3</span></div></div></div>')
        out += '</div>'
    return out


RT = [('Notes', '2.3 Plasma Membrane', 'Cholesterol section &middot; 6 min'), ('Interactive lesson', 'Membrane fluidity', '12 min'), ('Video', 'The fluid mosaic model', '8 min')]


def reteach():
    return '<div class="rtl">' + ''.join(f'<div class="it"><div><small>{k}</small><b>{t}</b><span>{m}</span></div><div class="act"><a href="#">Show</a><a href="#">Assign</a></div></div>' for k, t, m in RT) + '</div>'


def H(q, s):
    return f'<h2 class="qh">{q}</h2><p class="qs">{s}</p>'


def wrap(*secs):
    return '<div class="up stack">' + ''.join(f'<section class="light">{s}</section>' for s in secs) + '</div>'


# ---------- A: one page, answer first, details folded
A1 = (H('Reteach or move on?', 'From every answer on 2.3, in practice and assignments.') + VERDICT
      + f'<div class="two"><div>{concepts()}</div>{chart()}</div>')
A2 = H('Who needs help?', 'Each student&rsquo;s % right on 2.3. Click a name for that student.') + rbar() + groups()
A3a = (H('What are they getting wrong?', 'The idea behind the wrong answers, most common first. Open one to see the proof.')
       + '<div class="sw2"><span class="on">Wrong ideas (3)</span><span>Every missed question (6)</span></div>' + wrongs())
A3b = (H('What are they getting wrong?', 'Every question the class missed on 2.3, most missed first. Open one for the answer split.')
       + '<div class="sw2"><span>Wrong ideas (3)</span><span class="on">Every missed question (6)</span></div>' + questions(open_i=0))
A4 = H('What can I reteach with?', 'This topic in the course, ready to show in class or assign.') + reteach()
open(OUT + 'r5-a.html', 'w').write(P('One topic A', wrap(A1, A2, A3a, A4)))
open(OUT + 'r5-aq.html', 'w').write(P('One topic A', wrap(A1, A2, A3b, A4)))

# ---------- B: two columns under the answer
B1 = (H('Reteach or move on?', 'From every answer on 2.3, in practice and assignments.') + VERDICT
      + f'<div class="two"><div>{concepts()}</div>{chart()}</div>')
left = ('<section class="light">' + H('What are they getting wrong?', 'The idea behind the wrong answers, most common first.') + wrongs() + '</section>'
        '<section class="light">' + H('Which questions did they miss?', 'Most missed first. Open one for the answer split and who got it wrong.') + questions() + '</section>')
right = ('<aside class="side2"><section class="light">' + H('Who needs help?', '% right on 2.3. Click a name.') + rbar().replace('<em>','<em style="display:none">') + groups() + '</section>'
         '<section class="light">' + H('What can I reteach with?', 'Show in class or assign.') + reteach() + '</section></aside>')
pB = f'<div class="up stack"><section class="light">{B1}</section><div class="bcols"><div class="stack" style="display:grid;gap:20px">{left}</div>{right}</div></div>'
open(OUT + 'r5-b.html', 'w').write(P('One topic B', pB))

# ---------- C: answer box, then one box with tabs
C1 = (H('Reteach or move on?', 'From every answer on 2.3, in practice and assignments.') + VERDICT
      + f'<div class="two"><div>{concepts()}<p class="lab2" style="margin-top:16px">Where the 18 students are</p>{rbar()}</div>{chart()}</div>')


def tabs(on):
    T = [('w', 'Wrong ideas (3)'), ('s', 'Students (18)'), ('q', 'Questions (6)'), ('r', 'Reteach with (3)')]
    return '<div class="tabs3">' + ''.join(f'<span class="{"on" if k == on else ""}">{t}</span>' for k, t in T) + '</div>'


def stable():
    rows = ''
    held = {}
    for t, n, who, *_ in WI:
        for nm in who.split(', '):
            held.setdefault(nm, t.split(' ')[0] == 'Thinks' and t or t)
    for t, s, k, l, b, g in GROUPS:
        rows += f'<tr class="grp"><td colspan="3"><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:{COL[k]};margin-right:8px"></i>{t} &middot; {len(l)}</td><td style="text-align:right"><span class="btn2{" g" if g else ""}">{b}</span></td></tr>'
        for nm, v in sorted(l, key=lambda x: x[1]):
            rows += (f'<tr><td><a href="#" style="color:var(--ink)">{nm}</a></td><td><div class="tr"><i style="width:{v}%;background:{COL[c(v)]}"></i></div></td><td><b>{v}%</b></td>'
                     f'<td class="hp" style="color:var(--muted)">{held.get(nm, "")}</td></tr>')
    return '<table class="st5"><thead><tr><th>Student</th><th>% right on 2.3</th><th></th><th class="hp">Wrong idea they hold</th></tr></thead><tbody>' + rows + '</tbody></table>'


C2 = {'w': H('What are they getting wrong?', 'The idea behind the wrong answers, most common first.') + wrongs(),
      's': H('Who needs help?', 'Each student&rsquo;s % right on 2.3, lowest first. Click a name for that student.') + stable(),
      'q': H('Which questions did they miss?', 'Most missed first. Open one for the answer split and who got it wrong.') + questions(open_i=0)}
for k, body in C2.items():
    open(OUT + f'r5-c{k}.html', 'w').write(P('One topic C', wrap(C1, tabs(k) + body)))
print('ok', len(R), len(Yl), len(G))
