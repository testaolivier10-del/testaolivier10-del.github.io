"""One topic, round 10 (owner 2026-12-02): layout polish. Students in two columns per group (no gap between name and
bar), plain (not italic) bar labels, the other-classes key on the By idea line, reteach as three cards, the opened
question panel led by 'How the class answered' with its buttons on the right."""
ns = {}
exec(open('/home/claude/shots/mk21.py').read(), ns)
P9, OUT, TOP, R, Yl, G, COL, c, questions = (ns[k] for k in ['P9', 'OUT', 'TOP', 'R', 'Yl', 'G', 'COL', 'c', 'questions'])

X12 = '''
.ns .rb7 em{font-style:normal}
.ns .l7f{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.ns .l7f .k6{margin:0}
.ns .g10{padding:18px 0;border-top:1px solid var(--line)}
.ns .g10:first-of-type{border-top:0;padding-top:6px}
.ns .g10 .hd10{display:flex;justify-content:space-between;align-items:center;gap:8px 16px;flex-wrap:wrap;margin:0 0 10px}
.ns .g10 .gh{display:flex;align-items:center;gap:10px;font:800 16px var(--font-ui);color:var(--ink)}
.ns .g10 .gh i{width:10px;height:10px;border-radius:50%}
.ns .g10 .gh span{color:var(--muted);font-weight:700;font-size:14px}
.ns .sg10{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(var(--r),auto);grid-auto-flow:column;column-gap:40px}
.ns .s10{display:grid;grid-template-columns:120px minmax(0,1fr) 44px;gap:14px;align-items:center;padding:9px 0;border-bottom:1px solid #F0F2F5;font:700 15px var(--font-ui);color:var(--ink)}
.ns .s10 .t{height:10px;border-radius:5px;background:#EEF2F7;overflow:hidden}.ns .s10 .t i{display:block;height:100%;border-radius:5px}
.ns .s10 b{font-weight:800;text-align:right}
.ns .rc10{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding-top:6px}
.ns .rc10 .cd{border:1.5px solid var(--line);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:4px}
.ns .rc10 small{font:800 12px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}
.ns .rc10 b{font:800 16px var(--font-ui);color:var(--ink)}
.ns .rc10 span.m{font:700 14px var(--font-ui);color:var(--muted)}
.ns .rc10 .bb{display:flex;gap:8px;margin-top:10px}
.ns .pn8 .qh8{justify-content:space-between!important;align-items:center}
.ns .pn8 .qh8 p{font:800 13px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
@media(max-width:900px){.ns .sg10{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-auto-flow:row}.ns .rc10{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.ns .s10{grid-template-columns:96px minmax(0,1fr) 40px}.ns .pn8 .qh8{align-items:flex-start}}
'''


def P10(title, body):
    return P9(title, body).replace('</style>', X12 + '</style>', 1)


TOP10 = (TOP.replace('<p class="l7">By idea</p>', '<div class="l7f"><p class="l7">By idea</p><p class="k6"><i></i>other classes</p></div>', 1)
         .replace('<p class="k6"><i></i>other classes</p><p class="l7">By student', '<p class="l7" style="margin-top:18px">By student', 1))


def students():
    out = ''
    for t, k, lst, b, g in [('Under 50%', 'r', R, f'Assign 2.3 practice to these {len(R)}', True),
                            ('50 to 69%', 'y', Yl, f'Assign 2.3 practice to these {len(Yl)}', False),
                            ('70%+', 'g', G, f'Assign 2.4 practice to these {len(G)}', False)]:
        rows = ''.join(f'<div class="s10"><span>{nm}</span><div class="t"><i style="width:{v}%;background:{COL[c(v)]}"></i></div><b>{v}%</b></div>'
                       for nm, v in sorted(lst, key=lambda x: x[1]))
        out += (f'<div class="g10"><div class="hd10"><div class="gh"><i style="background:{COL[k]}"></i>{t} <span>{len(lst)}</span></div>'
                f'<span class="btn2{" g" if g else ""}">{b}</span></div><div class="sg10" style="--r:{(len(lst) + 1) // 2}">{rows}</div></div>')
    return out


def reteach():
    return '<div class="rc10">' + ''.join(
        f'<div class="cd"><small>{k}</small><b>{t}</b><span class="m">{m}</span><div class="bb"><span class="btn2">Show</span><span class="btn2">Assign</span></div></div>'
        for k, t, m in [('Notes', '2.3 Plasma Membrane', '6 min read'), ('Lesson', 'Membrane fluidity', '12 min'), ('Video', 'The fluid mosaic model', '8 min')]) + '</div>'


def questions10():
    return questions().replace('<div class="qh8" style="justify-content:flex-start"><div class="bb7">', '<div class="qh8"><p>How the class answered</p><div class="bb7">', 1)


T = [('q', 'Questions missed', 6, questions10), ('s', 'Students', 18, students), ('r', 'Reteach with', 3, reteach)]
for k, name, n, fn in T:
    tabs = '<div class="tabs3">' + ''.join(f'<span class="{"on" if kk == k else ""}">{nn} ({m})</span>' for kk, nn, m, _ in T) + '</div>'
    body = f'<div class="up stack"><section class="light">{TOP10}</section><section class="light">{tabs}{fn()}</section></div>'
    open(OUT + f'r10-{k}.html', 'w').write(P10('One topic', body))
print('ok10', 'other classes' in TOP10, TOP10.count('By student'))
