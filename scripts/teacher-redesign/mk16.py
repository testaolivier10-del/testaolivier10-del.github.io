"""One topic, round 4 (owner 2026-12-02): option 1 with clear question headings, labelled chart, one 'who needs help'
view, and wrong ideas merged with the questions they came from."""
ns = {}
exec(open('/home/claude/shots/mk15.py').read(), ns)
pg, STU2, c, OUT = ns['pg'], ns['STU2'], ns['c'], ns['OUT']

X6 = '''
.ns .sh{display:flex;align-items:baseline;gap:10px;margin:0 0 4px}
.ns .sh .num{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#0B1A33;color:#fff;font:900 14px var(--font-ui);flex:none;transform:translateY(-2px)}
.ns .sh h2{margin:0}
.ns .shs{font:700 14px var(--font-ui);color:var(--muted);margin:0 0 16px 38px}
.ns .hl{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:28px;align-items:start}
.ns .fact{font:800 20px/1.4 var(--font-ui);color:var(--ink);margin:0 0 12px}
.ns .fact .r{color:#B4412F}
.ns .sw{display:grid;gap:8px;margin:0 0 14px}
.ns .sw div{display:grid;grid-template-columns:90px minmax(0,1fr);gap:10px;font:700 15px var(--font-ui);color:var(--ink)}
.ns .sw .k{font:800 12px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;padding-top:3px}
.ns .sw .k.g{color:#1F6B3A}.ns .sw .k.r{color:#B4412F}
.ns .sug{border-radius:12px;background:#F2F5F9;padding:12px 14px;font:700 14.5px/1.5 var(--font-ui);color:var(--ink)}
.ns .sug b{display:block;font:800 12px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}
.ns .ct2{border:1.5px solid var(--line);border-radius:14px;padding:12px 14px}
.ns .ct2 h3{font:800 14px var(--font-ui);margin:0 0 4px;color:var(--ink)}
.ns .sbar{display:flex;height:48px;border-radius:12px;overflow:hidden;margin:4px 0 14px}
.ns .sbar span{display:flex;align-items:center;padding:0 14px;font:800 14.5px var(--font-ui);color:#fff;white-space:nowrap}
.ns .cols3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.ns .col3 h3{font:800 15px var(--font-ui);margin:0 0 2px;display:flex;align-items:center;gap:8px}
.ns .col3 h3 i{width:10px;height:10px;border-radius:50%;display:inline-block}
.ns .col3 small{display:block;font:700 12.5px var(--font-ui);color:var(--muted);margin:0 0 8px}
.ns .col3 ul{list-style:none;margin:0 0 10px;padding:0}
.ns .col3 li{display:flex;justify-content:space-between;font:700 14px var(--font-ui);padding:5px 0;border-bottom:1px solid #F0F2F5;color:var(--ink)}
.ns .col3 li span{color:var(--muted)}
.ns .wcard{border:1.5px solid var(--line);border-radius:16px;padding:16px 18px;margin:0 0 12px}
.ns .wcard .top{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;flex-wrap:wrap}
.ns .wcard h3{font:800 17px var(--font-ui);margin:0;color:var(--ink)}
.ns .wcard h3 small{display:block;font:700 13.5px var(--font-ui);color:var(--muted);margin-top:3px}
.ns .wcard .ev{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;margin-top:12px}
.ns .wcard .lab{font:800 11.5px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 6px}
.ns .wcard .qq{font:700 14px/1.45 var(--font-ui);color:var(--ink);margin:0 0 8px}
.ns .opt{display:grid;grid-template-columns:22px minmax(0,1fr) 34px;gap:8px;align-items:center;font:700 13px var(--font-ui);margin:4px 0}
.ns .opt .t{position:relative;height:22px;border-radius:6px;background:#F1F4F8;overflow:hidden}
.ns .opt .t i{position:absolute;left:0;top:0;bottom:0}
.ns .opt .t em{position:relative;font-style:normal;padding-left:8px;line-height:22px;font:700 12px var(--font-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.ns .opt .n{text-align:right;color:var(--muted)}
.ns .wcard .why2{font:700 14px/1.5 var(--font-ui);color:var(--ink);background:#F4F8F5;border-radius:10px;padding:10px 12px;margin:0 0 8px}
.ns .wcard .who2{font:700 13.5px/1.5 var(--font-ui);color:var(--muted)}.ns .wcard .who2 b{color:var(--ink)}
.ns .wsmall{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.ns .wsmall b{font:800 15.5px var(--font-ui)}.ns .wsmall small{display:block;font:700 13px var(--font-ui);color:var(--muted);margin-top:2px}
.ns .rcards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.ns .rc2{border:1.5px solid var(--line);border-radius:14px;padding:14px}
.ns .rc2 small{display:block;font:800 11.5px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}
.ns .rc2 b{display:block;font:800 15px var(--font-ui);margin:4px 0 2px}.ns .rc2 span{font:700 13px var(--font-ui);color:var(--muted)}
.ns .rc2 .act{display:flex;gap:12px;margin-top:10px;font:800 13.5px var(--font-ui)}.ns .rc2 .act a{color:var(--accent)}
@media(max-width:900px){.ns .hl,.ns .cols3,.ns .wcard .ev,.ns .rcards{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.ns .sbar span{padding:0 8px;font-size:13px}.ns .wsmall{grid-template-columns:minmax(0,1fr)}.ns .shs{margin-left:0}}
'''


def P(title, body):
    return pg(title, body).replace('</style>', X6 + '</style>', 1)


def sh(n, h, sub):
    return f'<div class="sh"><span class="num">{n}</span><h2>{h}</h2></div><p class="shs">{sub}</p>'


def chart():
    W = [('Nov 11', 41), ('Nov 18', 44), ('Nov 25', 47), ('Dec 2', 52)]
    O = [58, 59, 60, 61]
    w, h, l, r, t, b = 360, 180, 38, 16, 16, 28
    X = lambda i: l + i * (w - l - r) / 3
    Y = lambda v: t + (100 - v) * (h - t - b) / 100
    g = ''.join(f'<line x1="{l}" x2="{w - r}" y1="{Y(v)}" y2="{Y(v)}" stroke="#EEF2F7"/><text x="{l - 6}" y="{Y(v) + 4}" text-anchor="end" font-size="11" font-weight="700" fill="#6B7689">{v}%</text>' for v in (0, 50, 100))
    xl = ''.join(f'<text x="{X(i)}" y="{h - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="#6B7689">{d}</text>' for i, (d, v) in enumerate(W))
    me = ' '.join(f'{X(i):.0f},{Y(v):.0f}' for i, (d, v) in enumerate(W))
    ot = ' '.join(f'{X(i):.0f},{Y(v):.0f}' for i, v in enumerate(O))
    lab = ''.join(f'<text x="{X(i)}" y="{Y(v) + 18}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B1A33">{v}%</text>' for i, (d, v) in enumerate(W))
    return (f'<div class="ct2"><h3>% of answers right, week by week</h3><div class="ck" style="margin:0"><span><i style="width:16px;height:3px;background:#0B1A33"></i>Period 3</span><span><i style="width:16px;border-top:2px dashed #9AA5B4"></i>Other classes</span></div>'
            f'<svg viewBox="0 0 {w} {h}" style="display:block;width:100%;height:auto">{g}{xl}<polyline points="{ot}" fill="none" stroke="#9AA5B4" stroke-width="2" stroke-dasharray="5 4"/>'
            f'<polyline points="{me}" fill="none" stroke="#0B1A33" stroke-width="3"/>{lab}</svg></div>')


S1 = (sh(1, 'How is the class doing on 2.3?', 'From every answer on 2.3 this week, in practice and assignments.')
      + '<div class="hl"><div><p class="fact">52% of answers right this week, <span class="r">below other classes (61%)</span>, but up from 41% a month ago.</p>'
      '<div class="sw"><div><span class="k g">Strong</span><span>The phospholipid bilayer, 78% right</span></div>'
      '<div><span class="k r">Weak</span><span>Cholesterol, 37% right &middot; fluidity and temperature, 46% right</span></div></div>'
      '<div class="sug"><b>Our suggestion</b>Reteach cholesterol to the whole class. Other classes do better on it, so it is a gap here, not just a hard idea.</div></div>'
      f'{chart()}</div>')

R = [(n, v) for n, v in STU2 if c(v) == 'r']; Yl = [(n, v) for n, v in STU2 if c(v) == 'y']; G = [(n, v) for n, v in STU2 if c(v) == 'g']


def col(t, s, color, lst, btn, g=False):
    items = ''.join(f'<li>{n}<span>{v}%</span></li>' for n, v in sorted(lst, key=lambda x: x[1]))
    return f'<div class="col3"><h3><i style="background:{color}"></i>{t} &middot; {len(lst)}</h3><small>{s}</small><ul>{items}</ul><span class="btn2{" g" if g else ""}">{btn}</span></div>'


S2 = (sh(2, 'Who needs help?', 'Each student&rsquo;s % right on 2.3. Click a name for that student.')
      + f'<div class="sbar"><span style="width:{len(R) / 18 * 100:.0f}%;background:#D9534F">{len(R)} need help</span><span style="width:{len(Yl) / 18 * 100:.0f}%;background:#E0A526">{len(Yl)} getting there</span><span style="width:{len(G) / 18 * 100:.0f}%;background:#2E8B57">{len(G)} have it</span></div>'
      + '<div class="cols3">' + col('Need help', 'under 50%', '#D9534F', R, 'Assign practice to these 8', True) + col('Getting there', '50 to 69%', '#E0A526', Yl, 'Assign practice to these 5')
      + col('Have it', '70% or more', '#2E8B57', G, 'Move them on to 2.4') + '</div>')


def opt(letter, text, n, tot, kind):
    color = {'w': '#F4B9AE', 'ok': '#B8E0C4', 'z': '#E3E8EF'}[kind]
    return f'<div class="opt"><span>{letter}</span><div class="t"><i style="width:{n / tot * 100:.0f}%;background:{color}"></i><em>{text}</em></div><span class="n">{n}</span></div>'


W1 = ('<div class="wcard"><div class="top"><h3>Thinks cholesterol always makes the membrane stiffer<small>7 students &middot; shows up in 2 questions</small></h3>'
      '<div style="display:flex;gap:8px"><span class="btn2">Show on screen</span><span class="btn2 g">Assign to these 7</span></div></div>'
      '<div class="ev"><div><p class="lab">Where it showed up</p><p class="qq">Membranes loaded with extra cholesterol are tested at 15 &deg;C. Predict the result.</p>'
      + opt('A', 'Less mixing: cholesterol makes membranes stiffer', 10, 16, 'w') + opt('B', 'More mixing: tails can&rsquo;t pack tightly (right)', 6, 16, 'ok')
      + opt('C', 'Hardly any: cholesterol binds the proteins', 0, 16, 'z') + opt('D', 'The 37 &deg;C pace: cholesterol warms it', 0, 16, 'z')
      + '<p class="who2" style="margin-top:6px">Also in: &ldquo;Why does a membrane with more unsaturated fatty acids stay fluid at 15 &deg;C?&rdquo;</p></div>'
      '<div><p class="lab">Why it&rsquo;s wrong</p><p class="why2">Cholesterol is a buffer: it stiffens the membrane at high temperatures but keeps it more fluid at low temperatures.</p>'
      '<p class="lab">Who</p><p class="who2"><b>Ben A., Zoe N., Lucas D., Grace Y., Omar F., Mia R., Eli H.</b></p></div></div></div>')
W_REST = ''.join(f'<div class="wsmall"><div><b>{t}</b><small>{n} students &middot; from &ldquo;{q}&rdquo;</small></div><span class="btn2">See it</span><span class="btn2">Assign to these {n}</span></div>' for t, n, q in [
    ('Thinks cold destroys membrane proteins', 6, 'Which explanation best accounts for the difference between the two temperatures?'),
    ('Mixes up fluidity with the share of unsaturated fatty acids', 5, 'Which statement best describes the data in the table?')])
W_OTHER = '<div class="wsmall"><div><b>Other missed questions</b><small>3 questions where wrong answers were spread out, with no shared wrong idea</small></div><span class="btn2">See them</span><span></span></div>'
S3 = (sh(3, 'What are they getting wrong?', 'The misunderstandings behind the wrong answers, most common first. Each one shows the question it came from.')
      + W1 + W_REST + W_OTHER)

S4 = (sh(4, 'How can I reteach it?', 'This topic in the course, ready to show in class or assign.')
      + '<div class="rcards">' + ''.join(f'<div class="rc2"><small>{k}</small><b>{t}</b><span>{m}</span><div class="act"><a href="#">Show</a><a href="#">Assign</a></div></div>' for k, t, m in [
          ('Notes', '2.3 Plasma Membrane', 'The section on cholesterol &middot; 6 min read'), ('Interactive lesson', 'Membrane fluidity', 'Students slide the temperature &middot; 12 min'), ('Video', 'The fluid mosaic model', '8 min')]) + '</div>')

body = f'<div class="up stack"><section class="light">{S1}</section><section class="light">{S2}</section><section class="light">{S3}</section><section class="light">{S4}</section></div>'
open(OUT + 'n6.html', 'w').write(P('One topic round 4', body))
print('ok6', len(R), len(Yl), len(G))
