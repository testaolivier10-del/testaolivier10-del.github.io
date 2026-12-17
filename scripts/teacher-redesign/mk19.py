"""One topic, round 7 (owner 2026-12-02): no verdict heading; one box heading says what every number is
(% of answers right on 2.3) with By week / By idea / By student; plain right-idea line; names behind a button."""
ns = {}
exec(open('/home/claude/shots/mk18.py').read(), ns)
P6, chart, c, COL, R, Yl, G, OUT, opt, WI, QS, T = (ns[k] for k in ['P6', 'chart', 'c', 'COL', 'R', 'Yl', 'G', 'OUT', 'opt', 'WI', 'QS', 'T'])

X9 = '''
.ns .h7{font:900 24px/1.2 var(--display);color:var(--ink);margin:0 0 18px}
.ns .l7{font:800 12px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 10px}
.ns .top7{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:36px;align-items:start}
.ns .top7 .ct2{border:0;padding:0}
.ns .top7 .ct2 h3{display:none}
.ns .rb7{display:flex;height:40px;border-radius:10px;overflow:hidden}
.ns .rb7 span{display:flex;align-items:center;padding:0 12px;font:800 14px var(--font-ui);color:#fff;white-space:nowrap;overflow:hidden}
.ns .ok7{font:700 14.5px/1.5 var(--font-ui);color:var(--ink);margin:12px 0 14px;display:flex;gap:8px}
.ns .ok7 i{font-style:normal;color:#2E8B57;font-weight:900}
.ns .open7{padding:0 0 18px 36px;max-width:720px}
.ns .bb7{display:flex;gap:8px;flex-wrap:wrap}
@media(max-width:900px){.ns .top7{grid-template-columns:minmax(0,1fr)}.ns .open7{padding-left:0}}
@media(max-width:600px){.ns .rb7 span{padding:0 7px;font-size:12px}}
'''


def P7(title, body):
    return P6(title, body).replace('</style>', X9 + '</style>', 1)


CONCEPTS = [('Phospholipid bilayer', 78, 74), ('Fluidity and temperature', 46, 58), ('Cholesterol', 37, 55)]
bars = ''.join(f'<div class="cb"><span>{t}</span><div class="tr"><i style="width:{v}%;background:{COL[c(v)]}"></i><s style="left:{o}%"></s></div><b>{v}%</b></div>' for t, v, o in CONCEPTS)
rb = (f'<div class="rb7"><span style="width:{len(R) / 18 * 100:.0f}%;background:#D9534F">{len(R)} under 50%</span>'
      f'<span style="width:{len(Yl) / 18 * 100:.0f}%;background:#E0A526">{len(Yl)} at 50 to 69%</span><span style="width:{len(G) / 18 * 100:.0f}%;background:#2E8B57">{len(G)} at 70%+</span></div>')
TOP = (f'<h2 class="h7">% of answers right on 2.3</h2><div class="top7"><div>'
       f'<p class="l7">By idea</p>{bars}<p class="k6"><i></i>other classes</p>'
       f'<p class="l7">By student</p>{rb}</div>'
       f'<div><p class="l7">By week</p>{chart()}</div></div>')


def wrong():
    out = ''
    for i, w in enumerate(WI):
        t, s, n = w[:3]
        out += (f'<div class="row6"><span class="ar">{"&#9662;" if i == 0 else "&#9656;"}</span><b>{t}</b>'
                f'<div class="tr"><i style="width:{n / 18 * 100:.0f}%;background:#D9534F"></i></div><span class="n">{n} students</span>'
                f'<span class="btn2{" g" if i == 0 else ""}">Assign to these {n}</span></div>')
        if i == 0:
            q, opts, tot, right = w[3:]
            out += ('<div class="open7"><p class="q" style="font:700 14.5px/1.45 var(--font-ui);margin:0 0 10px">' + q + '</p>'
                    + ''.join(opt(a, b, k, tot, x) for a, b, k, x in opts)
                    + f'<p class="ok7"><i>&#10003;</i><span>{right}</span></p><div class="bb7"><span class="btn2">Show on screen</span></div></div>')
    return out


def questions():
    out = ''
    for i, (q, w, n, p, f) in enumerate(QS):
        out += (f'<div class="row6" style="grid-template-columns:22px minmax(0,1fr) 150px 120px"><span class="ar">{"&#9662;" if i == 0 else "&#9656;"}</span>'
                f'<span class="st">{q}{f"<span class=fl>flagged {f}</span>" if f else ""}</span>'
                f'<div class="tr"><i style="width:{w / n * 100:.0f}%;background:#D9534F"></i></div><span class="n">{w} of {n} wrong</span></div>')
        if i == 0:
            out += ('<div class="open7" style="margin-top:4px">' + ''.join(opt(a, b, k, 16, x) for a, b, k, x in WI[0][4])
                    + '<div class="bb7" style="margin-top:14px"><span class="btn2">Who got it wrong (10)</span><span class="btn2">Show on screen</span></div></div>')
    return out


FN = {'w': wrong, 'q': questions}
for k, name, n, fn in T:
    tabs = '<div class="tabs3">' + ''.join(f'<span class="{"on" if kk == k else ""}">{nn} ({m})</span>' for kk, nn, m, _ in T) + '</div>'
    body = f'<div class="up stack"><section class="light">{TOP}</section><section class="light">{tabs}{FN.get(k, fn)()}</section></div>'
    open(OUT + f'r7-{k}.html', 'w').write(P7('One topic', body))
print('ok7')
