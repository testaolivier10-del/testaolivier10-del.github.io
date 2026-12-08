"""One topic, round 8 (owner 2026-12-02): the opened dropdown redone. Full width panel, question with its buttons on one
line, answer rows (letter, answer, bar, count), the correct answer clearly marked with the explanation attached."""
ns = {}
exec(open('/home/claude/shots/mk19.py').read(), ns)
P7, OUT, WI, QS, T, TOP, R, Yl, G = (ns[k] for k in ['P7', 'OUT', 'WI', 'QS', 'T', 'TOP', 'R', 'Yl', 'G'])
bars, chart = ns['bars'], ns['chart']
_rb = (f'<div class="rb7"><span style="width:{len(R) / 18 * 100:.0f}%;background:#D9534F">{len(R)}<em>&nbsp;under 50%</em></span>'
       f'<span style="width:{len(Yl) / 18 * 100:.0f}%;background:#E0A526">{len(Yl)}<em>&nbsp;at 50 to 69%</em></span><span style="width:{len(G) / 18 * 100:.0f}%;background:#2E8B57">{len(G)}<em>&nbsp;at 70%+</em></span></div>'
       f'<p class="rk7"><span><i style="background:#D9534F"></i>{len(R)} under 50%</span><span><i style="background:#E0A526"></i>{len(Yl)} at 50 to 69%</span><span><i style="background:#2E8B57"></i>{len(G)} at 70%+</span></p>')
TOP = (f'<h2 class="h7">% of answers right on 2.3</h2><div class="top7"><div>'
       f'<p class="l7">By idea</p>{bars}<p class="k6"><i></i>other classes</p>'
       f'<p class="l7">By student</p>{_rb}</div>'
       f'<div><p class="l7">By week</p>{chart()}</div></div>')

X10 = '''
.ns .pn8{background:#F6F8FB;border-radius:14px;padding:18px 20px;margin:0 0 16px 36px}
.ns .pn8 .qh8{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;margin:0 0 14px}
.ns .pn8 .qh8 p{font:800 15.5px/1.45 var(--font-ui);color:var(--ink);margin:0}
.ns .pn8 .bb7{flex:none}
.ns .a8{display:grid;grid-template-columns:30px minmax(0,240px) minmax(0,1fr) 56px;gap:14px;align-items:center;background:#fff;border:1.5px solid #E6EAF0;border-radius:12px;padding:10px 14px;margin:0 0 8px}
.ns .a8 .lt8{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:900 13px var(--font-ui);background:#EEF2F7;color:var(--muted)}
.ns .a8 .tx8{font:700 15px var(--font-ui);color:var(--ink)}
.ns .a8 .br8{height:12px;border-radius:6px;background:#EEF2F7;overflow:hidden}.ns .a8 .br8 i{display:block;height:100%;border-radius:6px;background:#C9D1DC}
.ns .a8 .ct8{font:800 14px var(--font-ui);color:var(--ink);text-align:right;white-space:nowrap}
.ns .a8 .ct8 span{font-weight:700;color:var(--muted)}
.ns .a8.ok{border:2px solid #2E8B57;background:#F1FAF4}
.ns .a8.ok .lt8{background:#2E8B57;color:#fff}
.ns .a8.ok .br8 i{background:#2E8B57}
.ns .a8 .tag8{display:inline-block;font:800 12px var(--font-ui);color:#fff;background:#2E8B57;border-radius:999px;padding:2px 9px;margin-left:10px;vertical-align:1px}
.ns .a8 .why8{grid-column:2/5;font:700 14px/1.5 var(--font-ui);color:#1F5B37;margin:-2px 0 2px}
.ns .a8.no .lt8{background:#FBE0DA;color:#A33B26}
.ns .a8.no .br8 i{background:#D9534F}
@media(max-width:900px){.ns .pn8{margin-left:0}}
.ns .stack>*,.ns .up>*{min-width:0}.ns .tabs3{max-width:100%}
@media(max-width:600px){.ns table.s6 td{padding:9px 4px}.ns table.s6 td.b6{width:64px}.ns table.s6 .b6 .t6{width:56px}.ns table.s6 .pc{width:44px}.ns table.s6 .btn2{padding:6px 10px;font-size:13px}}
.ns .rb7 span{min-width:0}.ns .rk7{display:none}
@media(max-width:600px){.ns .rb7 span em{display:none}.ns .rk7{display:flex;flex-wrap:wrap;gap:4px 14px;font:700 13px var(--font-ui);color:var(--ink);margin:8px 0 0}.ns .rk7 i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:-1px}}
@media(max-width:600px){.ns .pn8{padding:14px}.ns .pn8 .qh8{flex-direction:column}
.ns .a8{grid-template-columns:28px minmax(0,1fr) 44px;gap:6px 10px}.ns .a8 .br8{grid-column:2/4;grid-row:2}.ns .a8 .why8{grid-column:1/4}}
'''


def P8(title, body):
    return P7(title, body).replace('</style>', X10 + '</style>', 1)


OPTS = [('A', 'Less mixing', 10, 'no'), ('B', 'More mixing', 6, 'ok'), ('C', 'Hardly any', 0, ''), ('D', 'Same as at 37 &deg;C', 0, '')]
WHY = 'Cholesterol keeps the membrane more fluid in the cold and stiffer in the heat.'


def panel(q, buttons):
    rows = ''
    for l, t, n, k in OPTS:
        tag = '<span class="tag8">&#10003; Correct</span>' if k == 'ok' else ''
        why = f'<p class="why8">{WHY}</p>' if k == 'ok' else ''
        rows += (f'<div class="a8 {k}"><span class="lt8">{l}</span><span class="tx8">{t}{tag}</span>'
                 f'<div class="br8"><i style="width:{n / 16 * 100:.0f}%"></i></div><span class="ct8">{n} <span>of 16</span></span>{why}</div>')
    btn = ''.join(f'<span class="btn2">{b}</span>' for b in buttons)
    return f'<div class="pn8"><div class="qh8"><p>{q}</p><div class="bb7">{btn}</div></div>{rows}</div>'


def wrong():
    out = ''
    for i, w in enumerate(WI):
        t, s, n = w[:3]
        out += (f'<div class="row6"><span class="ar">{"&#9662;" if i == 0 else "&#9656;"}</span><b>{t}</b>'
                f'<div class="tr"><i style="width:{n / 18 * 100:.0f}%;background:#D9534F"></i></div><span class="n">{n} students</span>'
                f'<span class="btn2{" g" if i == 0 else ""}">Assign to these {n}</span></div>')
        if i == 0:
            out += panel(w[3], ['Show on screen'])
    return out


def questions():
    out = ''
    for i, (q, w, n, p, f) in enumerate(QS):
        out += (f'<div class="row6" style="grid-template-columns:22px minmax(0,1fr) 150px 120px"><span class="ar">{"&#9662;" if i == 0 else "&#9656;"}</span>'
                f'<span class="st">{q}{f"<span class=fl>flagged {f}</span>" if f else ""}</span>'
                f'<div class="tr"><i style="width:{w / n * 100:.0f}%;background:#D9534F"></i></div><span class="n">{w} of {n} wrong</span></div>')
        if i == 0:
            out += panel('How the class answered', ['Who got it wrong (10)', 'Show on screen'])
    return out


FN = {'w': wrong, 'q': questions}
for k, name, n, fn in T:
    tabs = '<div class="tabs3">' + ''.join(f'<span class="{"on" if kk == k else ""}">{nn} ({m})</span>' for kk, nn, m, _ in T) + '</div>'
    body = f'<div class="up stack"><section class="light">{TOP}</section><section class="light">{tabs}{FN.get(k, fn)()}</section></div>'
    open(OUT + f'r8-{k}.html', 'w').write(P8('One topic', body))
print('ok8')
