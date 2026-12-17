"""One topic, round 9 (owner 2026-12-02): Wrong ideas tab removed (same as Questions missed). Tabs: Questions missed,
Students, Reteach with. Every Assign button says what it assigns. Most picked wrong answer shows why it's wrong."""
ns = {}
exec(open('/home/claude/shots/mk20.py').read(), ns)
P8, OUT, QS, TOP, R, Yl, G = (ns[k] for k in ['P8', 'OUT', 'QS', 'TOP', 'R', 'Yl', 'G'])


def reteach():
    return ''.join(f'<div class="rt6"><small>{k}</small><b>{t}<span>{m}</span></b><div class="bb"><span class="btn2">Show</span><span class="btn2">Assign</span></div></div>'
                   for k, t, m in [('Notes', '2.3 Plasma Membrane', '6 min'), ('Lesson', 'Membrane fluidity', '12 min'), ('Video', 'The fluid mosaic model', '8 min')])

COL = {'r': '#D9534F', 'y': '#E0A526', 'g': '#2E8B57'}
c = lambda v: 'g' if v >= 70 else 'y' if v >= 50 else 'r'

X11 = '''
.ns .a8 .whyno{grid-column:2/5;font:700 14px/1.5 var(--font-ui);color:#8E3324;margin:-2px 0 2px}
.ns .a8.no{border-color:#F2C9C0}
.ns .rq9{grid-template-columns:22px minmax(0,1fr) 150px 120px}
.ns .gh9{display:flex;justify-content:space-between;align-items:center;gap:8px 16px;flex-wrap:wrap}
@media(max-width:600px){.ns .rq9{grid-template-columns:16px minmax(0,1fr) auto}.ns .rq9 .tr{grid-column:2;grid-row:2}.ns .rq9 .n{grid-column:3;grid-row:2}}
'''


def P9(title, body):
    return P8(title, body).replace('</style>', X11 + '</style>', 1)


OPTS = [('A', 'Less mixing', 10, 'no', 'Cholesterol only stiffens the membrane when it is warm.'),
        ('B', 'More mixing', 6, 'ok', 'Cholesterol keeps the membrane more fluid in the cold and stiffer in the heat.'),
        ('C', 'Hardly any', 0, '', ''), ('D', 'Same as at 37 &deg;C', 0, '', '')]


def panel():
    rows = ''
    for l, t, n, k, why in OPTS:
        tag = '<span class="tag8">&#10003; Correct</span>' if k == 'ok' else ''
        w = f'<p class="why8">{why}</p>' if k == 'ok' else f'<p class="whyno">{why}</p>' if k == 'no' else ''
        rows += (f'<div class="a8 {k}"><span class="lt8">{l}</span><span class="tx8">{t}{tag}</span>'
                 f'<div class="br8"><i style="width:{n / 16 * 100:.0f}%"></i></div><span class="ct8">{n} <span>of 16</span></span>{w}</div>')
    btn = '<span class="btn2 g">Assign cholesterol practice to these 10</span><span class="btn2">Who got it wrong (10)</span><span class="btn2">Show on screen</span>'
    return f'<div class="pn8"><div class="qh8" style="justify-content:flex-start"><div class="bb7">{btn}</div></div>{rows}</div>'


def questions():
    out = ''
    for i, (q, w, n, p, f) in enumerate(QS):
        out += (f'<div class="row6 rq9"><span class="ar">{"&#9662;" if i == 0 else "&#9656;"}</span>'
                f'<span class="st">{q}{f"<span class=fl>flagged {f}</span>" if f else ""}</span>'
                f'<div class="tr"><i style="width:{w / n * 100:.0f}%;background:#D9534F"></i></div><span class="n">{w} of {n} wrong</span></div>')
        if i == 0:
            out += panel()
    return out


def students():
    rows = ''
    for t, k, lst, b, g in [('Under 50%', 'r', R, f'Assign 2.3 practice to these {len(R)}', True),
                            ('50 to 69%', 'y', Yl, f'Assign 2.3 practice to these {len(Yl)}', False),
                            ('70%+', 'g', G, f'Assign 2.4 practice to these {len(G)}', False)]:
        rows += f'<tr class="g"><td colspan="4"><div class="gh9"><div class="gh"><i style="background:{COL[k]}"></i>{t} <span>{len(lst)}</span></div><span class="btn2{" g" if g else ""}">{b}</span></div></td></tr>'
        for nm, v in sorted(lst, key=lambda x: x[1]):
            rows += (f'<tr><td><a href="#" style="color:var(--ink);text-decoration:none">{nm}</a></td><td class="b6"><div class="t6"><i style="width:{v}%;background:{COL[c(v)]}"></i></div></td><td class="pc">{v}%</td><td></td></tr>')
    return '<table class="s6"><tbody>' + rows + '</tbody></table>'


T = [('q', 'Questions missed', 6, questions), ('s', 'Students', 18, students), ('r', 'Reteach with', 3, reteach)]
for k, name, n, fn in T:
    tabs = '<div class="tabs3">' + ''.join(f'<span class="{"on" if kk == k else ""}">{nn} ({m})</span>' for kk, nn, m, _ in T) + '</div>'
    body = f'<div class="up stack"><section class="light">{TOP}</section><section class="light">{tabs}{fn()}</section></div>'
    open(OUT + f'r9-{k}.html', 'w').write(P9('One topic', body))
print('ok9')
