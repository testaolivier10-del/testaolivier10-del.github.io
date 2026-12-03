"""One topic, from scratch (owner 2026-12-02): three new directions. 2.3 Plasma Membrane, Period 3."""
src = open('/home/claude/shots/mk13.py').read()
ns = {}
exec(src.split("# 1. One page: wrong ideas first")[0], ns)
HEAD, FOOT, A, OUT, page, band, S = ns['HEAD'], ns['FOOT'], ns['A'], ns['OUT'], ns['page'], ns['band'], ns['S'] if 'S' in ns else None

CON = [('Phospholipid bilayer', 78, 'Mostly fine'), ('Proteins move in the membrane', 55, 'Think the fused cell makes new proteins'),
       ('Fluidity and temperature', 46, 'Think cold destroys membrane proteins'), ('Reading membrane data', 49, 'Mix up fluidity with % unsaturated'),
       ('Cholesterol', 37, 'Think cholesterol always makes it stiffer')]
STU = [('Ben A.', 31), ('Zoe N.', 35), ('Lucas D.', 38), ('Grace Y.', 44), ('Omar F.', 47), ('Mia R.', 52), ('Eli H.', 55), ('Leo W.', 58), ('Jordan P.', 60),
       ('Ava M.', 63), ('Kai S.', 66), ('Sam T.', 70), ('Priya K.', 74), ('Theo B.', 82), ('Marcus O.', 85), ('Rosa G.', 88), ('Dev L.', 91), ('Nora C.', 94)]

XN = '''
.ns .cg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.ns .ct{border-radius:16px;padding:14px;min-height:150px;display:flex;flex-direction:column;gap:6px;border:2px solid transparent}
.ns .ct.r{background:#FBE0DA}.ns .ct.y{background:#FFF0C7}.ns .ct.g{background:#DDF0E2}
.ns .ct.on{border-color:#0B1A33}
.ns .ct b{font:800 15px/1.25 var(--font-ui);color:var(--ink)}
.ns .ct .p{font:900 30px/1 var(--display);letter-spacing:-.03em}
.ns .ct.r .p{color:#A33B26}.ns .ct.y .p{color:#7A5200}.ns .ct.g .p{color:#1F6B3A}
.ns .ct small{font:700 12.5px/1.35 var(--font-ui);color:#4A5568;margin-top:auto}
.ns .pan{margin-top:16px;border:1.5px solid var(--line);border-radius:16px;padding:16px 18px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 20px;align-items:start}
.ns .pan h3{font:800 17px var(--font-ui);margin:0;color:var(--ink)}
.ns .pan p{margin:0;font:700 14px/1.5 var(--font-ui);color:var(--ink)}.ns .pan .mt{color:var(--muted)}
.ns .pan .bb{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;grid-row:1/4;grid-column:2}
.ns .step{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:16px;padding:20px 0;border-top:1px solid var(--line);align-items:start}
.ns .step:first-of-type{border-top:0;padding-top:4px}
.ns .step .n{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--chan);color:var(--on-chan);font:900 17px var(--font-ui)}
.ns .step h3{font:800 17px var(--font-ui);margin:6px 0 4px;color:var(--ink)}
.ns .step p{margin:0;font:700 14.5px/1.5 var(--font-ui);color:var(--muted)}
.ns .step .qcard{margin-top:10px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:#FAFBFC;font:700 14px/1.45 var(--font-ui);color:var(--ink)}
.ns .step .qcard ol{margin:8px 0 0;padding-left:22px;list-style:upper-alpha}.ns .step .qcard li{margin:3px 0}
.ns .step .qcard li b{color:#A33B26}.ns .step .qcard li.ok{color:#1F6B3A}
.ns .step .key{margin-top:10px;border-left:3px solid #2E8B57;background:#F4F8F5;border-radius:0 10px 10px 0;padding:10px 14px;font:700 14.5px/1.5 var(--font-ui);color:var(--ink)}
.ns .step .lk{display:inline-block;margin:8px 14px 0 0;font:800 14px var(--font-ui);color:var(--accent)}
.ns .step .bb{display:flex;flex-direction:column;gap:8px;align-items:flex-end;margin-top:4px}
.ns .strip{position:relative;height:120px;margin:10px 0 6px}
.ns .strip .zone{position:absolute;top:30px;height:44px;border-radius:10px}
.ns .strip .dot{position:absolute;top:38px;width:28px;height:28px;margin-left:-14px;border-radius:50%;display:grid;place-items:center;font:800 11px var(--font-ui);color:#fff;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.ns .strip .dot.hi{top:6px}.ns .strip .dot.lo{top:72px}
.ns .strip .ax{position:absolute;top:100px;font:700 11.5px var(--font-ui);color:var(--muted);transform:translateX(-50%)}
.ns .strip .avg{position:absolute;top:22px;height:60px;width:2px;background:#0B1A33}
.ns .strip .avgl{position:absolute;top:0;font:800 12px var(--font-ui);color:#0B1A33;transform:translateX(-50%)}
.ns .zl{display:flex;gap:16px;flex-wrap:wrap;font:700 13px var(--font-ui);color:var(--muted)}
.ns .zl i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.ns .cb{display:grid;grid-template-columns:220px minmax(0,1fr) 48px;gap:14px;align-items:center;padding:9px 0}
.ns .cb b{font:800 14.5px var(--font-ui);color:var(--ink)}.ns .cb .tr{height:12px;border-radius:99px;background:#EEF2F7;overflow:hidden}.ns .cb .tr i{display:block;height:100%}
.ns .cb .v{font:900 14.5px var(--font-ui);text-align:right}
@media(max-width:900px){.ns .cg{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.ns .step{grid-template-columns:38px minmax(0,1fr)}.ns .step .bb{grid-column:2;align-items:flex-start;flex-direction:row;flex-wrap:wrap}.ns .pan{grid-template-columns:minmax(0,1fr)}.ns .pan .bb{grid-row:auto;grid-column:1;justify-content:flex-start}.ns .cb{grid-template-columns:minmax(0,1fr) 44px}.ns .cb .tr{grid-column:1/3;grid-row:2}}
'''


def c(v):
    return 'g' if v >= 70 else 'y' if v >= 50 else 'r'


def pg(title, body):
    return page(title, body).replace('</style>', XN + '</style>', 1).replace('<b>52% right</b> &middot; 13 of 18 students under 80% &middot; class mastery 48%, other classes 61%', '<b>52% right</b> &middot; other classes 61%').replace('<a class="btn-ghost" href="#">Show a question on screen</a>', '').replace('class="r3 r3-inner d5 lx yc ch as st9 gb rd ot"', 'class="r3 r3-inner d5 lx yc ch as st9 gb rd ot ns"')


# A. Concept map: the topic split into its ideas, each a coloured tile; one opened
tiles = ''.join(f'<div class="ct {c(v)}{" on" if t == "Cholesterol" else ""}"><b>{t}</b><span class="p">{v}%</span><small>{w}</small></div>' for t, v, w in sorted(CON, key=lambda x: x[1]))
pan = ('<div class="pan"><h3>Cholesterol &middot; 37% right</h3>'
       '<p><span class="mt">The wrong idea:</span> cholesterol always makes the membrane stiffer. It keeps the membrane more fluid in the cold.</p>'
       '<p><span class="mt">Who:</span> Ben A., Zoe N., Lucas D., Grace Y., Omar F., Mia R., Eli H. <span class="mt">(7)</span></p>'
       '<div class="bb"><span class="btn2">Show the question</span><span class="btn2 g">Assign to these 7</span></div></div>')
pA = f'<div class="up"><section class="light"><h2>What part of 2.3 is the problem</h2><p class="mut" style="margin:0 0 14px">The topic split into its ideas, weakest first. Click one.</p><div class="cg">{tiles}</div>{pan}</section></div>'
open(OUT + 'ns-a.html', 'w').write(pg('One topic A', pA))

# B. Reteach plan: four steps for tomorrow, each with one button
pB = ('<div class="up"><section class="light"><h2>A plan for tomorrow</h2><p class="mut" style="margin:0 0 10px">Built from how Period 3 answered. Do any step, skip any step.</p>'
      '<div class="step"><span class="n">1</span><div><h3>Open with the question most missed</h3><p>10 of 16 picked A. Ask the class to vote, then discuss.</p>'
      '<div class="qcard">Cells whose membranes are loaded with extra cholesterol are tested at 15 &deg;C. Predict the result.<ol>'
      '<li><b>Less mixing, because cholesterol makes membranes stiffer whatever the temperature is. (10)</b></li><li class="ok">Somewhat more, because cholesterol keeps the tails from packing tightly in the cold. (6, right)</li>'
      '<li>Hardly any mixing, because the extra cholesterol binds to the labeled proteins. (0)</li><li>Mixing at the 37 &deg;C pace, because cholesterol warms the membrane. (0)</li></ol></div></div>'
      '<div class="bb"><span class="btn2 g">Show on screen</span></div></div>'
      '<div class="step"><span class="n">2</span><div><h3>Clear up the idea</h3><div class="key">Cholesterol is a buffer: in the heat it stiffens the membrane, in the cold it keeps the tails from packing, so the membrane stays more fluid.</div>'
      '<a class="lk" href="#">Notes: 2.3 Plasma Membrane</a><a class="lk" href="#">Interactive lesson: Membrane fluidity</a><a class="lk" href="#">Video: 8 min</a></div><div class="bb"><span class="btn2">Show the notes</span></div></div>'
      '<div class="step"><span class="n">3</span><div><h3>Practice it</h3><p>10 questions on cholesterol and fluidity for the 13 students under 80% on 2.3. Due Friday.</p></div><div class="bb"><span class="btn2 g">Assign to the 13</span><span class="btn2">Change it</span></div></div>'
      '<div class="step"><span class="n">4</span><div><h3>Check it worked</h3><p>A 3-question check at the end of class, with questions they have not seen. Results come back to this page.</p></div><div class="bb"><span class="btn2">Make the check</span></div></div>'
      '</section></div>')
open(OUT + 'ns-b.html', 'w').write(pg('One topic B', pB))

# C. Class picture: every student as a dot on a 0 to 100 line, plus the ideas as bars
COL = {'r': '#D9534F', 'y': '#E0A526', 'g': '#2E8B57'}
dots = ''
STU2 = [(n, v - 10) for n, v in STU]
for i, (n, v) in enumerate(STU2):
    cls = 'hi' if i % 3 == 0 else 'lo' if i % 3 == 2 else ''
    dots += f'<span class="dot {cls}" style="left:{v}%;background:{COL[c(v)]}" title="{n}">{n.split()[0][:2]}</span>'
zones = ('<span class="zone" style="left:0;width:50%;background:#FDF0EC"></span><span class="zone" style="left:50%;width:20%;background:#FFF8E1"></span><span class="zone" style="left:70%;width:30%;background:#EEF8F1"></span>')
avg = sum(v for n, v in STU2) / len(STU2)
NR = sum(1 for n, v in STU2 if c(v) == 'r'); NY = sum(1 for n, v in STU2 if c(v) == 'y'); NG = len(STU2) - NR - NY
axis = ''.join(f'<span class="ax" style="left:{x}%">{x}%</span>' for x in (0, 25, 50, 75, 100))
strip = f'<div class="strip">{zones}<span class="avg" style="left:{avg:.0f}%"></span>{dots}{axis}</div>'
bars = ''.join(f'<div class="cb"><b>{t}</b><div class="tr"><i style="width:{v}%;background:{COL[c(v)]}"></i></div><span class="v">{v}%</span></div>' for t, v, w in sorted(CON, key=lambda x: x[1]))
pC = (f'<div class="up stack"><section class="light"><div class="tools"><h2 style="margin:0">Where everyone is on 2.3</h2><span class="btn2 g">Assign practice to the {NR} in red</span></div>'
      f'{strip}<div class="zl"><span><i style="background:#D9534F"></i>{NR} need help</span><span><i style="background:#E0A526"></i>{NY} getting there</span><span><i style="background:#2E8B57"></i>{NG} have it</span><span><i style="background:#0B1A33;width:2px;height:12px;border-radius:0"></i>class average {avg:.0f}%</span><span>Click a dot for that student</span></div></section>'
      f'<section class="light"><h2>Which ideas are weak</h2>{bars}<p class="mut">Click an idea for the wrong answer behind it and who holds it.</p></section></div>')
open(OUT + 'ns-c.html', 'w').write(pg('One topic C', pC))
print('ok', round(avg))
