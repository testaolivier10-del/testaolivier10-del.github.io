"""Your questions (teacher's own question bank), round 1 (owner 2026-12-02): three layouts plus a shared 'Paste many'
screen. A: list + editor side by side (Kahoot). B: edit in place (Google Forms). C: table + editor drawer."""
import re
ns = {}
exec(open('/home/claude/shots/mk22.py').read(), ns)
P10, OUT = ns['P10'], ns['OUT']

BAND = ('<section class="band short tm-sb"><div class="hwrap"><div><nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> '
        '<a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Assignments</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Your questions</span></nav>'
        '<p class="issue">AP&reg; Biology &middot; Period 3 <i></i></p><h1 class="deck">Your questions</h1>'
        '<div class="bandbtns" style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn-chan" href="#">+ New question</a><a class="btn-ghost" href="#" style="background:#fff;color:#0B1A33;border-radius:999px;padding:12px 20px;font-weight:800;text-decoration:none">Paste many</a></div></div></div></section>')

QS = [  # topic, question, choices, right index, why, used, pct, answers
    ('2.3 Plasma Membrane', 'Which part of a phospholipid faces the water outside the cell?', ['The phosphate head', 'The fatty acid tails', 'The cholesterol ring', 'The glycerol only'], 0, 'The phosphate head is polar, so it faces water.', 2, 82, 34),
    ('2.3 Plasma Membrane', 'What happens to membrane fluidity when the temperature drops?', ['It decreases', 'It increases', 'It does not change', 'It depends on the number of proteins'], 0, 'Lipids move less and pack more tightly in the cold.', 1, 64, 17),
    ('2.5 Membrane Transport', 'Which molecule crosses the bilayer without a protein?', ['O<sub>2</sub>', 'Na<sup>+</sup>', 'Glucose', 'An amino acid'], 0, 'Small nonpolar molecules slip between the lipids.', 1, 71, 17),
    ('2.5 Membrane Transport', 'Which is NOT a form of passive transport?', ['The sodium-potassium pump', 'Simple diffusion', 'Facilitated diffusion', 'Osmosis'], 0, 'The pump uses ATP, so it is active transport.', 1, 58, 17),
    ('2.7 Tonicity and Osmoregulation', 'A red blood cell is placed in distilled water. What happens?', ['It swells and may burst', 'It shrinks', 'It stays the same', 'It pumps the water out'], 0, 'Water moves in toward the higher solute concentration.', 0, None, 0),
    ('1.1 Structure of Water', 'Why does water have high surface tension?', ['Hydrogen bonds between molecules', 'Covalent bonds between molecules', 'Ionic bonds with the air', 'All of the above'], 0, 'Hydrogen bonds pull surface molecules together.', 0, None, 0),
    ('No topic', 'What should you do first if a chemical splashes in your eye?', ['Rinse at the eyewash for 15 minutes', 'Tell a friend', 'Rub your eye', 'Wait and see'], 0, '', 0, None, 0)]

COL = lambda v: '#2E8B57' if v >= 70 else '#E0A526' if v >= 50 else '#D9534F'

X = '''
.ns .h13{font:900 21px/1.2 var(--display);margin:0;color:var(--ink)}
.ns .tb13{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px}
.ns .flt{display:flex;gap:8px;flex-wrap:wrap}
.ns .flt span{font:800 13.5px var(--font-ui);border:1.5px solid var(--line);border-radius:999px;padding:6px 12px;color:var(--ink);background:#fff}
.ns .flt span.on{background:#0B1A33;border-color:#0B1A33;color:#fff}
.ns .srch{font:700 14px var(--font-ui);border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;color:var(--muted);min-width:200px;background:#fff}
.ns .tp{font:800 12px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin:16px 0 6px}
.ns .tp:first-child{margin-top:0}
.ns .qr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;padding:11px 12px;border-radius:12px;border:1.5px solid transparent;margin:0 0 4px}
.ns .qr.on{border-color:#0B1A33;background:#F6F8FB}
.ns .qr p{margin:0;font:700 14.5px/1.4 var(--font-ui);color:var(--ink)}
.ns .qr small{display:block;font:700 12.5px var(--font-ui);color:var(--muted);margin-top:2px}
.ns .pc{font:800 13px var(--font-ui);border-radius:999px;padding:2px 9px;white-space:nowrap}
.ns .pc.n{color:var(--muted);background:#F1F4F8}
.ns .two13{display:grid;grid-template-columns:400px minmax(0,1fr);gap:20px;align-items:start}
.ns .ed{display:grid;gap:14px}
.ns .fl{display:grid;gap:6px}
.ns .fl>span{font:800 13px var(--font-ui);color:var(--ink)}
.ns .in{font:700 15px/1.45 var(--font-ui);border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;color:var(--ink);background:#fff}
.ns .in.ta{min-height:64px}
.ns .ch{display:grid;grid-template-columns:28px 30px minmax(0,1fr) 28px;gap:8px;align-items:center}
.ns .ch .rd{width:20px;height:20px;border-radius:50%;border:2px solid #9AA5B4;justify-self:center}
.ns .ch.ok .rd{border:6px solid #2E8B57}
.ns .ch .lt{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:900 12.5px var(--font-ui);background:#EEF2F7;color:var(--muted)}
.ns .ch.ok .lt{background:#2E8B57;color:#fff}
.ns .ch.ok .in{border-color:#2E8B57;background:#F1FAF4}
.ns .ch .x{font:800 16px var(--font-ui);color:var(--muted);text-align:center}
.ns .hint{font:700 13px var(--font-ui);color:var(--muted);margin:0}
.ns .add{font:800 14px var(--font-ui);color:var(--accent)}
.ns .tip{display:flex;gap:10px;align-items:flex-start;background:#FFF6DB;border-radius:10px;padding:10px 12px;font:700 14px/1.45 var(--font-ui);color:#6B4E00}
.ns .tip b{font-weight:900}
.ns .use{display:flex;gap:16px;flex-wrap:wrap;font:700 14px var(--font-ui);color:var(--muted);border-top:1px solid var(--line);padding-top:12px}
.ns .use b{color:var(--ink)}
.ns .eb{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center}
.ns .eb .l,.ns .eb .r{display:flex;gap:8px;flex-wrap:wrap}
.ns .prv{border:1.5px dashed var(--line);border-radius:14px;padding:14px}
.ns .prv p{margin:0 0 10px;font:800 15px/1.4 var(--font-ui);color:var(--ink)}
.ns .prv .o{border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;font:700 14px var(--font-ui);margin:0 0 6px;color:var(--ink)}
.ns .who13{font:700 13px var(--font-ui);color:var(--muted);margin:0}
/* B: in place */
.ns .card13{border:1.5px solid var(--line);border-radius:14px;padding:14px 16px;margin:0 0 10px}
.ns .card13.open{border:2px solid #0B1A33;padding:18px 20px}
.ns .card13 .top{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:14px;align-items:center}
.ns .card13 .top p{margin:0;font:800 15.5px/1.4 var(--font-ui);color:var(--ink)}
.ns .card13 .top small{display:block;font:700 13px var(--font-ui);color:var(--muted);margin-top:2px}
.ns .card13 .ans{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 0 0;font:700 14px var(--font-ui);color:var(--muted)}
.ns .card13 .ans .ok{color:#1F6B3A;font-weight:800}
.ns .dots3{font:900 18px var(--font-ui);color:var(--muted)}
/* C: table */
.ns table.t13{width:100%;border-collapse:collapse;font:700 14.5px var(--font-ui)}
.ns table.t13 th{text-align:left;font:800 12px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);padding:8px 10px;border-bottom:1.5px solid var(--line)}
.ns table.t13 td{padding:12px 10px;border-bottom:1px solid #F0F2F5;color:var(--ink);vertical-align:middle}
.ns table.t13 tr.on td{background:#F6F8FB}
.ns table.t13 .bar{width:110px}.ns table.t13 .bar div{height:10px;border-radius:5px;background:#EEF2F7;overflow:hidden}.ns table.t13 .bar i{display:block;height:100%}
.ns .wrapC{display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:20px;align-items:start}
.ns .drawer{border-left:4px solid #0B1A33}
/* paste */
.ns .ps{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:start}
.ns .pa{font:600 14.5px/1.6 ui-monospace,Menlo,monospace;border:1.5px solid var(--line);border-radius:12px;padding:14px;color:var(--ink);background:#fff;white-space:pre-wrap;min-height:330px}
.ns .pa .s{background:#E3F4EA;border-radius:4px}
.ns .found{font:800 15px var(--font-ui);color:#1F6B3A;margin:0 0 10px}
.ns .pq{border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 8px}
.ns .pq p{margin:0 0 6px;font:800 14.5px/1.4 var(--font-ui);color:var(--ink)}
.ns .pq .ans{display:flex;flex-wrap:wrap;gap:4px 12px;font:700 13.5px var(--font-ui);color:var(--muted)}.ns .pq .ans .ok{color:#1F6B3A;font-weight:800}
@media(max-width:1000px){.ns .two13,.ns .wrapC,.ns .ps{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.ns .card13 .top{grid-template-columns:minmax(0,1fr) auto}.ns .card13 .top .pc{grid-row:2;justify-self:start}.ns table.t13 .hp{display:none}.ns .srch{min-width:0;width:100%}}
'''


def page(title, body):
    s = P10(title, body).replace('</style>', X + '</style>', 1)
    s = re.sub(r'<section class="band short tm-sb">.*?</section>', BAND, s, count=1, flags=re.S)
    return s.replace('<a href="#" class="course-nav__link active" aria-current="page">Class</a>', '<a href="#" class="course-nav__link">Class</a>').replace('<a href="#" class="course-nav__link">Assignments</a>', '<a href="#" class="course-nav__link active" aria-current="page">Assignments</a>')


def pct(q):
    return f'<span class="pc" style="color:{COL(q[6])};background:{COL(q[6])}1A">{q[6]}% right</span>' if q[6] is not None else '<span class="pc n">Not used yet</span>'


def toolbar(n=7):
    return (f'<div class="tb13"><h2 class="h13">{n} questions</h2><span class="srch">Search your questions</span></div>'
            '<div class="flt" style="margin:0 0 14px"><span class="on">All</span><span>2.3 (2)</span><span>2.5 (2)</span><span>2.7 (1)</span><span>1.1 (1)</span><span>No topic (1)</span></div>')


def editor(q, i, preview=True):
    tips = ''
    if 'NOT' in q[1]:
        tips = '<div class="tip"><b>!</b><span><b>NOT</b> is easy to miss. Keep it in capitals or ask it the other way round.</span></div>'
    if any('All of the above' in c for c in q[2]):
        tips = '<div class="tip"><b>!</b><span><b>All of the above</b> gives the answer away. Use a fourth real answer.</span></div>'
    chs = ''.join(f'<div class="ch{" ok" if j == q[3] else ""}"><span class="rd"></span><span class="lt">{chr(65 + j)}</span><span class="in">{c}</span><span class="x">&times;</span></div>' for j, c in enumerate(q[2]))
    use = (f'<div class="use"><span>Used in <b>{q[5]} assignment{"s" if q[5] != 1 else ""}</b></span><span><b>{q[6]}% right</b> from {q[7]} answers</span></div>' if q[6] is not None else '<div class="use"><span>Not used yet</span></div>')
    prv = ''
    if preview:
        prv = ('<div class="fl"><span>What students see</span><div class="prv"><p>' + q[1] + '</p>' + ''.join(f'<div class="o">{chr(65 + j)}. {c}</div>' for j, c in enumerate(q[2])) + '</div></div>')
    return (f'<div class="ed"><div class="fl"><span>Topic</span><span class="in">{q[0]} &#9662;</span></div>'
            f'<div class="fl"><span>Question</span><span class="in ta">{q[1]}</span></div>{tips}'
            f'<div class="fl"><span>Choices <span style="color:var(--muted);font-weight:700">(tap the circle of the right one)</span></span>{chs}<span class="add">+ Add a choice</span></div>'
            f'<div class="fl"><span>Why it&rsquo;s right <span style="color:var(--muted);font-weight:700">(students see it after answering)</span></span><span class="in ta">{q[4]}</span></div>'
            f'{prv}{use}'
            '<div class="eb"><div class="l"><span class="btn2 g">Save</span><span class="btn2">Cancel</span></div><div class="r"><span class="btn2">Duplicate</span><span class="btn2">Delete</span></div></div>'
            '<p class="who13">Only you and the classes you assign it to see it.</p></div>')


SEL = 3

# ---------- A: list + editor
rows, last = '', None
for i, q in enumerate(QS):
    if q[0] != last:
        rows += f'<p class="tp">{q[0]}</p>'; last = q[0]
    rows += f'<div class="qr{" on" if i == SEL else ""}"><p>{q[1]}</p>{pct(q)}</div>'
A = (f'<div class="up stack"><div class="two13"><section class="light">{toolbar()}{rows}</section>'
     f'<section class="light"><div class="tb13"><h2 class="h13">Edit question</h2></div>{editor(QS[SEL], SEL)}</section></div></div>')
open(OUT + 'qb-a.html', 'w').write(page('Your questions A', A))

# ---------- B: edit in place
cards = ''
last = None
for i, q in enumerate(QS):
    if q[0] != last:
        cards += f'<p class="tp">{q[0]}</p>'; last = q[0]
    if i == SEL:
        cards += f'<div class="card13 open">{editor(q, i, preview=False)}</div>'
    else:
        ans = ''.join(f'<span class="{"ok" if j == q[3] else ""}">{chr(65 + j)}. {c}{" &#10003;" if j == q[3] else ""}</span>' for j, c in enumerate(q[2]))
        cards += f'<div class="card13"><div class="top"><p>{q[1]}</p>{pct(q)}<span class="dots3">&middot;&middot;&middot;</span></div><div class="ans">{ans}</div></div>'
B = f'<div class="up stack"><section class="light">{toolbar()}{cards}</section></div>'
open(OUT + 'qb-b.html', 'w').write(page('Your questions B', B))

# ---------- C: table + drawer
trs = ''.join(f'<tr class="{"on" if i == SEL else ""}"><td>{q[1]}</td><td class="hp" style="color:var(--muted)">{q[0].split(" ")[0]}</td><td class="hp">{q[5] or "&middot;"}</td>'
              f'<td>{pct(q)}</td></tr>' for i, q in enumerate(QS))
C = (f'<div class="up stack"><div class="wrapC"><section class="light">{toolbar()}<table class="t13"><thead><tr><th>Question</th><th class="hp">Topic</th><th class="hp">Used in</th><th>Class result</th></tr></thead><tbody>{trs}</tbody></table></section>'
     f'<section class="light drawer"><div class="tb13"><h2 class="h13">Edit question</h2><span class="dots3">&times;</span></div>{editor(QS[SEL], SEL, preview=False)}</section></div></div>')
open(OUT + 'qb-c.html', 'w').write(page('Your questions C', C))

# ---------- Paste many (shared)
txt = ('<span class="s">Which organelle makes ATP?</span>\n*A. Mitochondrion\nB. Ribosome\nC. Golgi body\nD. Lysosome\n\n'
       '<span class="s">What do ribosomes build?</span>\nA. Lipids\n*B. Proteins\nC. Sugars\nD. DNA\n\n'
       '<span class="s">Which cell part controls what enters?</span>\nA. Nucleus\nB. Cell wall\n*C. Plasma membrane\nD. Vacuole')
found = [('Which organelle makes ATP?', ['Mitochondrion', 'Ribosome', 'Golgi body', 'Lysosome'], 0),
         ('What do ribosomes build?', ['Lipids', 'Proteins', 'Sugars', 'DNA'], 1),
         ('Which cell part controls what enters?', ['Nucleus', 'Cell wall', 'Plasma membrane', 'Vacuole'], 2)]
pqs = ''.join(f'<div class="pq"><p>{i + 1}. {q}</p><div class="ans">' + ''.join(f'<span class="{"ok" if j == r else ""}">{chr(65 + j)}. {c}{" &#10003;" if j == r else ""}</span>' for j, c in enumerate(cs)) + '</div></div>' for i, (q, cs, r) in enumerate(found))
PS = ('<div class="up stack"><section class="light"><div class="tb13"><h2 class="h13">Paste many questions</h2><span class="dots3">&times;</span></div>'
      '<div class="ps"><div class="fl"><span>Paste from a doc or worksheet. Put * before the right answer.</span><div class="pa">' + txt + '</div></div>'
      f'<div><p class="found">&#10003; Found 3 questions</p>{pqs}'
      '<div class="fl" style="margin-top:12px"><span>Topic for all 3</span><span class="in">2.1 Cell Structure and Function &#9662;</span></div>'
      '<div class="eb" style="margin-top:14px"><div class="l"><span class="btn2 g">Add 3 questions</span><span class="btn2">Cancel</span></div></div></div></div></section></div>')
open(OUT + 'qb-paste.html', 'w').write(page('Paste many', PS))
print('ok-qb')
