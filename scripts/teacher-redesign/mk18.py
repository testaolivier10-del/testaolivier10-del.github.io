"""One topic, round 6 (owner 2026-12-02): C picked; cut every word that adds little, show every tab, cleaner."""
ns = {}
exec(open('/home/claude/shots/mk17.py').read(), ns)
P, chart, c, COL, R, Yl, G, OUT, opt = (ns[k] for k in ['P', 'chart', 'c', 'COL', 'R', 'Yl', 'G', 'OUT', 'opt'])

X8 = '''
.ns .top6{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:32px;align-items:start}
.ns .v6{font:900 26px/1.2 var(--display);color:var(--ink);margin:0 0 6px}
.ns .n6{font:700 15px var(--font-ui);color:var(--muted);margin:0 0 22px}.ns .n6 b{color:var(--ink)}
.ns .cb{grid-template-columns:200px minmax(0,1fr) 44px}
.ns .k6{font:700 12.5px var(--font-ui);color:var(--muted);margin:4px 0 18px;display:flex;align-items:center;gap:6px}
.ns .k6 i{display:inline-block;width:2px;height:12px;background:#0B1A33;opacity:.55}
.ns .tabs3{margin:0 0 6px}.ns .rb em{font-style:normal}
.ns .row6{display:grid;grid-template-columns:22px minmax(0,1fr) 150px 90px auto;gap:14px;align-items:center;padding:14px 0;border-top:1px solid var(--line)}
.ns .row6:first-child{border-top:0}
.ns .row6 .ar{font:900 13px var(--font-ui);color:var(--muted)}
.ns .row6 b{font:800 16px var(--font-ui);color:var(--ink)}
.ns .row6 .tr{height:10px;border-radius:5px;background:#EEF2F7;overflow:hidden}.ns .row6 .tr i{display:block;height:100%;border-radius:5px}
.ns .row6 .n{font:800 14px var(--font-ui);color:var(--ink);white-space:nowrap}
.ns .row6 .st{font:700 15px/1.45 var(--font-ui);color:var(--ink)}
.ns .row6 .fl{display:inline-block;font:800 12px var(--font-ui);color:#9A6A00;background:#FFF3CF;border-radius:999px;padding:1px 8px;margin-left:8px;vertical-align:2px}
.ns .open6{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:28px;padding:0 0 18px 36px}
.ns .open6 .q{font:700 14.5px/1.45 var(--font-ui);color:var(--ink);margin:0 0 10px}
.ns .open6 .rt{font:700 14.5px/1.5 var(--font-ui);color:var(--ink);background:#F2F8F4;border-left:3px solid #2E8B57;border-radius:8px;padding:10px 12px;margin:0 0 12px}
.ns .open6 .who{font:700 14px/1.6 var(--font-ui);color:var(--ink);margin:0 0 12px}
.ns .lab6{font:800 12px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 8px}
.ns table.s6{width:100%;border-collapse:collapse;font:700 15px var(--font-ui)}
.ns table.s6 td{padding:10px 8px;border-top:1px solid #F0F2F5;color:var(--ink);vertical-align:middle}
.ns table.s6 tr.g td{border-top:0;padding:22px 8px 8px}
.ns table.s6 tr.g:first-child td{padding-top:4px}
.ns table.s6 .gh{display:flex;align-items:center;gap:10px;font:800 16px var(--font-ui)}
.ns table.s6 .gh i{width:10px;height:10px;border-radius:50%}
.ns table.s6 .gh span{color:var(--muted);font-weight:700;font-size:14px}
.ns table.s6 td.b6{width:240px}.ns table.s6 .b6 .t6{height:10px;border-radius:5px;background:#EEF2F7;overflow:hidden;width:220px}.ns table.s6 .b6 .t6 i{display:block;height:10px;border-radius:5px}
.ns table.s6 .pc{width:56px;font-weight:800}
.ns .tag6{display:inline-block;font:800 12.5px var(--font-ui);color:#A33B26;background:#FBE9E5;border-radius:999px;padding:2px 10px}
.ns .rt6{display:grid;grid-template-columns:150px minmax(0,1fr) auto;gap:16px;align-items:center;padding:16px 0;border-top:1px solid var(--line)}
.ns .rt6:first-child{border-top:0}
.ns .rt6 small{font:800 12px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}
.ns .rt6 b{font:800 16px var(--font-ui);color:var(--ink)}.ns .rt6 b span{font-weight:700;color:var(--muted);font-size:14px;margin-left:8px}
.ns .rt6 .bb{display:flex;gap:8px}
@media(max-width:900px){.ns .top6,.ns .open6{grid-template-columns:minmax(0,1fr)}.ns .open6{padding-left:0}}
@media(max-width:600px){.ns .cb{grid-template-columns:96px minmax(0,1fr) 40px}.ns .v6{font-size:22px}
.ns .row6{grid-template-columns:16px minmax(0,1fr) auto;gap:6px 10px}.ns .row6 .tr{grid-column:2}.ns .row6 .n{grid-column:3;grid-row:2}.ns .row6 .btn2{grid-column:2/4}
.ns table.s6 td.b6{width:80px}.ns table.s6 .b6 .t6{width:70px}.ns .tabs3{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.ns .tabs3 span{white-space:nowrap;padding:10px 10px}.ns table.s6 .wi6{display:none}.ns .rt6{grid-template-columns:minmax(0,1fr) auto}.ns .rt6 small{grid-column:1/3}}
'''


def P6(title, body):
    return P(title, body).replace('% of answers right, week by week','% right, week by week').replace('</style>', X8 + '</style>', 1)


CONCEPTS = [('Phospholipid bilayer', 78, 74), ('Fluidity and temperature', 46, 58), ('Cholesterol', 37, 55)]
bars = ''.join(f'<div class="cb"><span>{t}</span><div class="tr"><i style="width:{v}%;background:{COL[c(v)]}"></i><s style="left:{o}%"></s></div><b>{v}%</b></div>' for t, v, o in CONCEPTS)
rb = (f'<div class="rb"><span style="width:{len(R) / 18 * 100:.0f}%;background:#D9534F">{len(R)}<em>&nbsp;need help</em></span>'
      f'<span style="width:{len(Yl) / 18 * 100:.0f}%;background:#E0A526">{len(Yl)}<em>&nbsp;getting there</em></span><span style="width:{len(G) / 18 * 100:.0f}%;background:#2E8B57">{len(G)}<em>&nbsp;have it</em></span></div>')
TOP = (f'<div class="top6"><div><p class="v6">Reteach cholesterol, then move on.</p>'
       f'<p class="n6"><b>52% right</b> &middot; other classes 61% &middot; up from 41%</p>'
       f'{bars}<p class="k6"><i></i>other classes</p>{rb}</div>{chart()}</div>')

WI = [('Thinks cholesterol always stiffens the membrane', 'Cholesterol', 7,
       'Extra cholesterol, tested at 15 &deg;C. Predict the result.',
       [('A', 'Less mixing', 10, 'w'), ('B', 'More mixing (right)', 6, 'ok'), ('C', 'Hardly any', 0, 'z'), ('D', 'Same as at 37 &deg;C', 0, 'z')], 16,
       'Cholesterol keeps the membrane more fluid in the cold and stiffer in the heat.'),
      ('Thinks cold destroys membrane proteins', 'Cold', 6),
      ('Mixes up fluidity with % unsaturated fats', 'Fluidity', 5)]
HOLD = {}
for nm in 'Ben A., Zoe N., Lucas D., Grace Y., Omar F., Mia R., Eli H.'.split(', '): HOLD[nm] = 'Cholesterol'
for nm in 'Leo W., Kai S.'.split(', '): HOLD[nm] = 'Cold'
for nm in 'Jordan P., Ava M., Sam T.'.split(', '): HOLD[nm] = 'Fluidity'


def wrong():
    out = ''
    for i, w in enumerate(WI):
        t, s, n = w[:3]
        out += (f'<div class="row6"><span class="ar">{"&#9662;" if i == 0 else "&#9656;"}</span><b>{t}</b>'
                f'<div class="tr"><i style="width:{n / 18 * 100:.0f}%;background:#D9534F"></i></div><span class="n">{n} students</span>'
                f'<span class="btn2{" g" if i == 0 else ""}">Assign to these {n}</span></div>')
        if i == 0:
            q, opts, tot, right = w[3:]
            out += ('<div class="open6"><div><p class="q">' + q + '</p>' + ''.join(opt(a, b, k, tot, x) for a, b, k, x in opts) + '</div>'
                    f'<div><p class="rt">{right}</p><span class="btn2">Show on screen</span></div></div>')
    return out


def students():
    rows = ''
    for t, k, lst, b, g in [('Need help', 'r', R, f'Assign to these {len(R)}', True), ('Getting there', 'y', Yl, f'Assign to these {len(Yl)}', False), ('Have it', 'g', G, 'Move on to 2.4', False)]:
        rows += f'<tr class="g"><td colspan="3"><div class="gh"><i style="background:{COL[k]}"></i>{t} <span>{len(lst)}</span></div></td><td class="wi6"></td><td style="text-align:right"><span class="btn2{" g" if g else ""}">{b}</span></td></tr>'
        for nm, v in sorted(lst, key=lambda x: x[1]):
            h = HOLD.get(nm)
            rows += (f'<tr><td><a href="#" style="color:var(--ink);text-decoration:none">{nm}</a></td><td class="b6"><div class="t6"><i style="width:{v}%;background:{COL[c(v)]}"></i></div></td><td class="pc">{v}%</td>'
                     f'<td class="wi6">{f"<span class=tag6>{h}</span>" if h else ""}</td><td></td></tr>')
    return '<table class="s6"><tbody>' + rows + '</tbody></table>'


QS = [('Extra cholesterol, tested at 15 &deg;C. Predict the result.', 10, 16, 'A', 0),
      ('Why do the two temperatures differ?', 9, 15, 'A', 0),
      ('Which statement describes the data in the table?', 8, 15, 'C', 2),
      ('A skeptic says new labeled proteins are made. Which test answers him?', 8, 17, 'B', 0),
      ('Which statement describes the results?', 7, 17, 'B', 0),
      ('Why does a membrane with more unsaturated fats stay fluid at 15 &deg;C?', 7, 17, 'D', 0)]


def questions():
    out = ''
    for i, (q, w, n, p, f) in enumerate(QS):
        out += (f'<div class="row6" style="grid-template-columns:22px minmax(0,1fr) 150px 120px"><span class="ar">{"&#9662;" if i == 0 else "&#9656;"}</span>'
                f'<span class="st">{q}{f"<span class=fl>flagged {f}</span>" if f else ""}</span>'
                f'<div class="tr"><i style="width:{w / n * 100:.0f}%;background:#D9534F"></i></div><span class="n">{w} of {n} wrong</span></div>')
        if i == 0:
            out += ('<div class="open6"><div>' + ''.join(opt(a, b, k, 16, x) for a, b, k, x in WI[0][4]) + '</div>'
                    '<div><p class="lab6">Got it wrong</p><p class="who">Ben A., Zoe N., Lucas D., Grace Y., Omar F., Mia R., Eli H., Leo W., Kai S., Jordan P.</p>'
                    '<span class="btn2">Show on screen</span></div></div>')
    return out


def reteach():
    return ''.join(f'<div class="rt6"><small>{k}</small><b>{t}<span>{m}</span></b><div class="bb"><span class="btn2">Show</span><span class="btn2">Assign</span></div></div>'
                   for k, t, m in [('Notes', '2.3 Plasma Membrane', '6 min'), ('Lesson', 'Membrane fluidity', '12 min'), ('Video', 'The fluid mosaic model', '8 min')])


T = [('w', 'Wrong ideas', 3, wrong), ('s', 'Students', 18, students), ('q', 'Questions missed', 6, questions), ('r', 'Reteach with', 3, reteach)]
for k, name, n, fn in T:
    tabs = '<div class="tabs3">' + ''.join(f'<span class="{"on" if kk == k else ""}">{nn} ({m})</span>' for kk, nn, m, _ in T) + '</div>'
    body = f'<div class="up stack"><section class="light">{TOP}</section><section class="light">{tabs}{fn()}</section></div>'
    open(OUT + f'r6-{k}.html', 'w').write(P6('One topic', body))
print('ok6')
