"""Print (worksheet or test), round 1 (owner 2026-12-02). A: settings left, paper preview right. B: settings in a bar,
pages as thumbnails with one large. C: a print pack (what goes to whom), then preview."""
import re
ns = {}
exec(open('/home/claude/shots/mk22.py').read(), ns)
P10, OUT = ns['P10'], ns['OUT']

BAND = ('<section class="band short tm-sb"><div class="hwrap"><div><nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> '
        '<a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Assignments</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Unit 2 test</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Print</span></nav>'
        '<p class="issue">AP&reg; Biology &middot; Period 3 <i></i></p><h1 class="deck">Print: Unit 2 test</h1></div></div></section>')

X = '''
.ns .h14{font:900 20px/1.2 var(--display);margin:0 0 14px;color:var(--ink)}
.ns .f14{display:grid;gap:7px;margin:0 0 18px}
.ns .f14>b{font:800 14px var(--font-ui);color:var(--ink)}
.ns .f14 small{font:700 13px/1.4 var(--font-ui);color:var(--muted)}
.ns .seg{display:flex;flex-wrap:wrap;gap:6px}
.ns .seg span{font:800 14px var(--font-ui);border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;color:var(--ink);background:#fff}
.ns .seg span.on{background:#0B1A33;border-color:#0B1A33;color:#fff}
.ns .num{display:inline-flex;align-items:center;gap:10px;font:800 15px var(--font-ui)}
.ns .num span{border:1.5px solid var(--line);border-radius:10px;padding:8px 14px;background:#fff;min-width:64px;text-align:center}
.ns .ck{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;align-items:start;font:700 14.5px/1.4 var(--font-ui);color:var(--ink);margin:0 0 10px}
.ns .ck i{width:20px;height:20px;border-radius:5px;border:2px solid #9AA5B4;margin-top:1px}
.ns .ck i.on{background:#0B1A33;border-color:#0B1A33;box-shadow:inset 0 0 0 3px #fff}
.ns .ck small{display:block;font:700 13px var(--font-ui);color:var(--muted)}
.ns .pbtn{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}
.ns .two14{display:grid;grid-template-columns:340px minmax(0,1fr);gap:20px;align-items:start}
.ns .desk{background:#E9EDF2;border-radius:16px;padding:22px;display:grid;justify-items:center;gap:16px}
/* paper */
.paper{width:100%;max-width:640px;aspect-ratio:8.5/11;background:#fff;box-shadow:0 2px 10px rgba(11,26,51,.15);padding:38px 44px;font:400 11.5px/1.45 Georgia,'Times New Roman',serif;color:#111;overflow:hidden}
.paper .ph{display:flex;justify-content:space-between;gap:16px;border-bottom:1.5px solid #111;padding-bottom:8px;margin-bottom:12px}
.paper .ph small{display:block;font:700 9px system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#555}
.paper .ph h3{margin:2px 0 0;font:700 17px Georgia,serif}
.paper .ph .nm{font:400 11px Georgia,serif;text-align:right;line-height:1.9;white-space:nowrap}
.paper .vb{display:inline-block;border:1.5px solid #111;border-radius:4px;padding:0 6px;font:700 11px system-ui,sans-serif}
.paper ol.q{margin:0;padding-left:18px}
.paper ol.q>li{margin:0 0 11px}
.paper ol.c{list-style:upper-alpha;margin:3px 0 0;padding-left:18px}
.paper .fig{display:block;width:200px;margin:4px 0}
.paper .line{display:block;border-bottom:1px solid #111;width:220px;height:16px}
.paper .box{border:1px solid #999;height:70px;margin-top:4px}
.paper.lg{font-size:17px;line-height:1.6;padding:34px 40px}
.paper.lg .ph h3{font-size:22px}
.paper .kh{font:700 9px system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#555;margin:0 0 6px}
.paper ol.k{margin:0;padding-left:18px}.paper ol.k li{margin:0 0 6px}
.paper .bub{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(10,auto);grid-auto-flow:column;gap:4px 30px;margin-top:8px}
.paper .bub div{display:flex;gap:7px;align-items:center;font:700 11px system-ui,sans-serif}
.paper .bub div b{width:20px;text-align:right}
.paper .bub i{width:15px;height:15px;border-radius:50%;border:1.3px solid #333;display:grid;place-items:center;font:700 7.5px system-ui,sans-serif;font-style:normal;color:#666}
.ns .cap{font:800 13px var(--font-ui);color:var(--muted);margin:0 0 -8px;justify-self:start}
/* B */
.ns .bar14{display:flex;flex-wrap:wrap;gap:16px 26px;align-items:flex-end}
.ns .bar14 .f14{margin:0}
.ns .thumbs{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}
.ns .th{width:150px;display:grid;gap:6px;justify-items:center;font:800 13px var(--font-ui);color:var(--ink)}
.ns .th .mini{width:150px;aspect-ratio:8.5/11;background:#fff;box-shadow:0 1px 6px rgba(11,26,51,.15);border-radius:3px;overflow:hidden;position:relative}
.ns .th.on .mini{outline:3px solid #0B1A33;outline-offset:3px}
.ns .th .mini .paper{width:640px;max-width:none;transform:scale(.234);transform-origin:0 0;position:absolute;left:0;top:0;box-shadow:none}
.ns .th small{font:700 12px var(--font-ui);color:var(--muted)}
/* C */
.ns .pack{display:grid;gap:10px}
.ns .pk{display:grid;grid-template-columns:24px 84px minmax(0,1fr) auto;gap:14px;align-items:center;border:1.5px solid var(--line);border-radius:14px;padding:12px 16px}
.ns .pk.on{border-color:#0B1A33}
.ns .pk i{width:20px;height:20px;border-radius:5px;border:2px solid #9AA5B4}.ns .pk.on i{background:#0B1A33;border-color:#0B1A33;box-shadow:inset 0 0 0 3px #fff}
.ns .pk .mini{width:84px;aspect-ratio:8.5/11;background:#fff;box-shadow:0 1px 5px rgba(11,26,51,.18);border-radius:3px;overflow:hidden;position:relative}
.ns .pk .mini .paper{width:640px;max-width:none;transform:scale(.131);transform-origin:0 0;position:absolute;left:0;top:0;box-shadow:none}
.ns .pk b{display:block;font:800 16px var(--font-ui);color:var(--ink)}
.ns .pk span.d{font:700 14px/1.4 var(--font-ui);color:var(--muted)}
.ns .pk .cnt{font:900 22px var(--display);color:var(--ink);text-align:right}.ns .pk .cnt small{display:block;font:700 12px var(--font-ui);color:var(--muted)}
.ns .tot{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:14px;margin-top:6px;font:800 16px var(--font-ui);color:var(--ink)}
.ns .opts3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin:0 0 18px}
@media(max-width:1000px){.ns .two14,.ns .opts3{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.paper{padding:20px 18px;font-size:10px}.ns .desk{padding:10px}.ns .pk{grid-template-columns:24px minmax(0,1fr) auto}.ns .pk .mini{display:none}}
'''

MEMB = ('<svg class="fig" viewBox="0 0 220 90"><rect width="220" height="90" fill="#fff"/>' + ''.join(
    f'<circle cx="{10 + i * 20}" cy="20" r="7" fill="none" stroke="#111"/><line x1="{7 + i * 20}" y1="27" x2="{7 + i * 20}" y2="43" stroke="#111"/><line x1="{13 + i * 20}" y1="27" x2="{13 + i * 20}" y2="43" stroke="#111"/>'
    f'<circle cx="{10 + i * 20}" cy="70" r="7" fill="none" stroke="#111"/><line x1="{7 + i * 20}" y1="47" x2="{7 + i * 20}" y2="63" stroke="#111"/><line x1="{13 + i * 20}" y1="47" x2="{13 + i * 20}" y2="63" stroke="#111"/>' for i in range(11)) +
        '<text x="198" y="10" font-size="10" font-weight="700" font-family="sans-serif">X</text><line x1="196" y1="11" x2="172" y2="17" stroke="#111"/></svg>')


def test_page(ver='A', large=False):
    qs = [('Which part of the phospholipid does X point to?' + MEMB, ['The phosphate head', 'A fatty acid tail', 'A cholesterol molecule', 'A channel protein']),
          ('What happens to membrane fluidity when the temperature drops?', ['It decreases', 'It increases', 'It does not change', 'It depends on the number of proteins']),
          ('Which are forms of passive transport? <i>Select all that apply.</i>', ['Simple diffusion', 'Osmosis', 'The sodium-potassium pump', 'Facilitated diffusion']),
          ('Which molecule powers the sodium-potassium pump? <span class="line"></span>', None),
          ('Explain why the sodium-potassium pump is active transport. (4 points)<div class="box"></div>', None)]
    if ver == 'B':
        qs = [qs[1], qs[0], qs[3], qs[2], qs[4]]
    if large:
        qs = qs[:2]
    lis = ''.join(f'<li>{q}' + (f'<ol class="c">' + ''.join(f'<li>{c}</li>' for c in cs) + '</ol>' if cs else '') + '</li>' for q, cs in qs)
    return (f'<div class="paper{" lg" if large else ""}"><div class="ph"><div><small>AP&reg; Biology &middot; Period 3 &middot; <span class="vb">Version {ver}</span></small><h3>Unit 2 test</h3></div>'
            f'<div class="nm">Name ____________________<br>Date __________</div></div><ol class="q">{lis}</ol></div>')


def key_page():
    k = [('A', 'X points to a round head, the polar phosphate part.'), ('A', 'Lipids move less and pack more tightly in the cold.'), ('A, B, D', 'None of these three use energy.'),
         ('ATP (also: adenosine triphosphate)', ''), ('4 points', 'Uses ATP (1). Against the gradient (1). Na<sup>+</sup> builds up (1). Water enters, cell swells (1).')]
    return ('<div class="paper"><div class="ph"><div><small>Answer key &middot; <span class="vb">Version A</span></small><h3>Unit 2 test</h3></div></div><p class="kh">Right answer and why</p>'
            '<ol class="k">' + ''.join(f'<li><b>{a}</b>{" &middot; " + w if w else ""}</li>' for a, w in k) + '</ol></div>')


def sheet_page():
    rows = ''.join(f'<div><b>{n}</b>' + ''.join(f'<i>{l}</i>' for l in 'ABCD') + '</div>' for n in range(1, 21))
    return ('<div class="paper"><div class="ph"><div><small>Answer sheet &middot; fill in one circle</small><h3>Unit 2 test</h3></div>'
            '<div class="nm">Name ____________________<br>Version &nbsp;&#9711; A &nbsp;&#9711; B</div></div>'
            f'<div class="bub">{rows}</div></div>')


def page(t, body):
    s = P10(t, body).replace('</style>', X + '</style>', 1)
    s = re.sub(r'<section class="band short tm-sb">.*?</section>', BAND, s, count=1, flags=re.S)
    return s.replace('<a href="#" class="course-nav__link active" aria-current="page">Class</a>', '<a href="#" class="course-nav__link">Class</a>').replace('<a href="#" class="course-nav__link">Assignments</a>', '<a href="#" class="course-nav__link active" aria-current="page">Assignments</a>')


def F(label, inner, sub=''):
    return f'<div class="f14"><b>{label}</b>{inner}{f"<small>{sub}</small>" if sub else ""}</div>'


SEG = lambda opts, on: '<div class="seg">' + ''.join(f'<span class="{"on" if o == on else ""}">{o}</span>' for o in opts) + '</div>'
CK = lambda on, t, s='': f'<div class="ck"><i class="{"on" if on else ""}"></i><span>{t}{f"<small>{s}</small>" if s else ""}</span></div>'

SETTINGS = (F('Questions', '<span class="num"><span>20</span> of 46 in the assignment&rsquo;s topics</span>', 'Your own questions come first.')
            + F('Versions', SEG(['1', '2', '3', '4'], '2'), 'Each version has the questions and answers in a different order.')
            + F('Text size', SEG(['Normal', 'Large (18 pt)'], 'Normal'))
            + F('Also print', CK(True, 'Answer key', 'One per version, with why each answer is right') + CK(False, 'Answer sheet', 'Students fill in circles; faster to grade with the key') + CK(True, 'Large print copies for students who need them', 'Ava M. and Kai S. (set on their student page)')))

# ---------- A
A = (f'<div class="up stack"><div class="two14"><section class="light"><h2 class="h14">Print settings</h2>{SETTINGS}'
     '<div class="pbtn"><span class="btn-chan">Print</span><span class="btn2">Save as PDF</span></div></section>'
     f'<section class="light"><div class="desk"><p class="cap">Page 1 of 2 &middot; Version A</p>{test_page()}</div></section></div></div>')
open(OUT + 'pr-a.html', 'w').write(page('Print A', A))

# ---------- B
bar = ('<div class="bar14">' + F('Questions', '<span class="num"><span>20</span></span>') + F('Versions', SEG(['1', '2', '3', '4'], '2')) + F('Text size', SEG(['Normal', 'Large'], 'Normal'))
       + F('Also print', '<div class="seg"><span class="on">&#10003; Answer key</span><span>Answer sheet</span><span class="on">&#10003; Large print for 2</span></div>')
       + '<div class="pbtn" style="margin-left:auto"><span class="btn-chan">Print</span><span class="btn2">Save as PDF</span></div></div>')
thumbs = ''.join(f'<div class="th{" on" if i == 0 else ""}"><div class="mini">{p}</div>{t}<small>{s}</small></div>' for i, (p, t, s) in enumerate(
    [(test_page('A'), 'Test, version A', '2 pages'), (test_page('B'), 'Test, version B', '2 pages'), (key_page(), 'Answer keys', 'A and B'), (test_page('A', True), 'Large print', '2 copies')]))
B = (f'<div class="up stack"><section class="light">{bar}</section>'
     f'<section class="light"><div class="desk"><div class="thumbs">{thumbs}</div>{test_page()}</div></section></div>')
open(OUT + 'pr-b.html', 'w').write(page('Print B', B))

# ---------- C
pk = [(True, test_page('A'), 'Test, version A', 'For 8 students (every other name on your list)', '8', 'copies'),
      (True, test_page('B'), 'Test, version B', 'For the other 8, so neighbours have different orders', '8', 'copies'),
      (True, test_page('A', True), 'Large print test', 'Ava M. (A) and Kai S. (B), set on their student pages', '2', 'copies'),
      (True, key_page(), 'Answer keys', 'One per version, with why each answer is right', '2', 'pages'),
      (False, sheet_page(), 'Answer sheets', 'Students fill in circles; faster to grade with the key', '18', 'copies')]
pack = ''.join(f'<div class="pk{" on" if on else ""}"><i></i><div class="mini">{p}</div><div><b>{t}</b><span class="d">{d}</span></div><div class="cnt">{n}<small>{u}</small></div></div>' for on, p, t, d, n, u in pk)
C = ('<div class="up stack"><section class="light"><div class="opts3">' + F('Questions', '<span class="num"><span>20</span> of 46</span>') + F('Versions', SEG(['1', '2', '3', '4'], '2')) + F('Text size for everyone', SEG(['Normal', 'Large'], 'Normal')) + '</div>'
     f'<h2 class="h14">What to print for Period 3 (18 students)</h2><div class="pack">{pack}</div>'
     '<div class="tot"><span>20 copies &middot; 42 pages</span><span class="pbtn" style="margin:0"><span class="btn-chan">Print all</span><span class="btn2">Save as PDF</span></span></div></section></div>')
open(OUT + 'pr-c.html', 'w').write(page('Print C', C))

# key and sheet as their own previews
open(OUT + 'pr-key.html', 'w').write(page('Key', f'<div class="up stack"><section class="light"><div class="desk">{key_page()}</div></section></div>'))
open(OUT + 'pr-sheet.html', 'w').write(page('Sheet', f'<div class="up stack"><section class="light"><div class="desk">{sheet_page()}</div></section></div>'))
open(OUT + 'pr-large.html', 'w').write(page('Large', f'<div class="up stack"><section class="light"><div class="desk">{test_page("A", True)}</div></section></div>'))
print('ok-pr')
