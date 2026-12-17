"""Your questions round 2 (owner 2026-12-02): layout A with question types (multiple choice, select all, typed answer,
free response, true or false), pictures on questions, and import by paste or spreadsheet upload."""
ns = {}
exec(open('/home/claude/shots/mk25.py').read(), ns)
page, OUT, COL = ns['page'], ns['OUT'], ns['COL']

X2 = '''
.ns .types{display:flex;flex-wrap:wrap;gap:6px}
.ns .types span{font:800 13.5px var(--font-ui);border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;color:var(--ink);background:#fff}
.ns .types span.on{background:#0B1A33;border-color:#0B1A33;color:#fff}
.ns .pic{display:grid;grid-template-columns:220px minmax(0,1fr);gap:14px;align-items:start;border:1.5px solid var(--line);border-radius:12px;padding:12px}
.ns .pic .im{border-radius:8px;background:#F6F8FB;border:1px solid var(--line);overflow:hidden}
.ns .pic .im svg{display:block;width:100%;height:auto}
.ns .pic .side{display:grid;gap:8px}
.ns .pic .side .in{font-size:14px}
.ns .pic .bb{display:flex;gap:8px;flex-wrap:wrap}
.ns .addpic{display:flex;align-items:center;gap:10px;border:1.5px dashed #9AA5B4;border-radius:12px;padding:14px;font:800 14px var(--font-ui);color:var(--ink)}
.ns .addpic span{font:700 13px var(--font-ui);color:var(--muted)}
.ns .ch .sq{width:20px;height:20px;border-radius:5px;border:2px solid #9AA5B4;justify-self:center}
.ns .ch.ok .sq{background:#2E8B57;border-color:#2E8B57;box-shadow:inset 0 0 0 3px #fff}
.ns .opt2{display:flex;gap:8px;flex-wrap:wrap}
.ns .opt2 span{font:800 13.5px var(--font-ui);border:1.5px solid var(--line);border-radius:999px;padding:6px 12px;color:var(--ink)}
.ns .opt2 span.on{background:#0B1A33;border-color:#0B1A33;color:#fff}
.ns .chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border:1.5px solid var(--line);border-radius:10px;padding:8px}
.ns .chips span{font:800 14px var(--font-ui);background:#E3F4EA;color:#1F6B3A;border-radius:999px;padding:5px 10px}
.ns .chips em{font-style:normal;font:700 14px var(--font-ui);color:var(--muted);padding:0 4px}
.ns .tf{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ns .tf span{text-align:center;border:1.5px solid var(--line);border-radius:12px;padding:14px;font:900 16px var(--font-ui);color:var(--ink)}
.ns .tf span.ok{border:2px solid #2E8B57;background:#F1FAF4;color:#1F6B3A}
.ns .note{font:700 13.5px var(--font-ui);color:var(--muted);background:#F6F8FB;border-radius:10px;padding:10px 12px;margin:0}
.ns .tt{display:inline-block;font:800 11.5px var(--font-ui);color:var(--muted);background:#F1F4F8;border-radius:6px;padding:1px 7px;margin-right:6px;vertical-align:1px}
.ns .tt.pi{background:#E8F1FB;color:#1E4E8C}
.ns .itabs{display:flex;gap:4px;border-bottom:1.5px solid var(--line);margin:0 0 16px}
.ns .itabs span{font:800 15px var(--font-ui);padding:10px 14px;color:var(--muted);border-bottom:3px solid transparent;margin-bottom:-1.5px}
.ns .itabs span.on{color:var(--ink);border-color:#0B1A33}
.ns .drop{border:2px dashed #9AA5B4;border-radius:14px;padding:22px;text-align:center;font:800 15px var(--font-ui);color:var(--ink)}
.ns .drop small{display:block;font:700 13.5px var(--font-ui);color:var(--muted);margin-top:4px}
.ns .file{display:flex;justify-content:space-between;align-items:center;gap:10px;border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;font:800 14.5px var(--font-ui);margin:12px 0}
.ns .file small{font:700 13px var(--font-ui);color:var(--muted)}
.ns .bad{display:flex;gap:10px;background:#FBE9E5;color:#8E3324;border-radius:10px;padding:10px 12px;font:700 14px/1.45 var(--font-ui);margin:0 0 10px}
.ns table.tpl{width:100%;border-collapse:collapse;font:700 12.5px var(--font-ui);margin:8px 0 0}
.ns table.tpl th,.ns table.tpl td{border:1px solid var(--line);padding:5px 7px;text-align:left;color:var(--ink)}
.ns table.tpl th{background:#F6F8FB;font-weight:800}
@media(max-width:600px){.ns .pic{grid-template-columns:minmax(0,1fr)}.ns table.tpl .hp{display:none}}
'''

BILAYER = ('<svg viewBox="0 0 220 120"><rect width="220" height="120" fill="#EAF3FB"/>' +
           ''.join(f'<circle cx="{10 + i * 20}" cy="30" r="8" fill="#E0A526"/><line x1="{7 + i * 20}" y1="38" x2="{7 + i * 20}" y2="58" stroke="#5B6678" stroke-width="2"/><line x1="{13 + i * 20}" y1="38" x2="{13 + i * 20}" y2="58" stroke="#5B6678" stroke-width="2"/>'
                   f'<circle cx="{10 + i * 20}" cy="90" r="8" fill="#E0A526"/><line x1="{7 + i * 20}" y1="62" x2="{7 + i * 20}" y2="82" stroke="#5B6678" stroke-width="2"/><line x1="{13 + i * 20}" y1="62" x2="{13 + i * 20}" y2="82" stroke="#5B6678" stroke-width="2"/>' for i in range(11)) +
           '<text x="196" y="14" font-size="11" font-weight="800" fill="#0B1A33" font-family="sans-serif">X</text><line x1="192" y1="16" x2="172" y2="27" stroke="#0B1A33" stroke-width="1.5"/></svg>')

TYPES = ['Multiple choice', 'Select all', 'Typed answer', 'Free response', 'True or false']


def shell(kind, topic, q, body, use, pic=False, tips=''):
    tp = ''.join(f'<span class="{"on" if t == kind else ""}">{t}</span>' for t in TYPES)
    picture = (f'<div class="fl"><span>Picture</span><div class="pic"><div class="im">{BILAYER}</div><div class="side"><span class="in">Describe it for students who can&rsquo;t see it: Two rows of phospholipids; X points to a head.</span>'
               '<div class="bb"><span class="btn2">Replace</span><span class="btn2">Remove</span></div></div></div></div>') if pic else \
        '<div class="fl"><span>Picture <span style="color:var(--muted);font-weight:700">(optional)</span></span><div class="addpic">+ Add a picture <span>a graph, diagram or photo</span></div></div>'
    return (f'<div class="ed"><div class="fl"><span>Type</span><div class="types">{tp}</div></div>'
            f'<div class="fl"><span>Topic</span><span class="in">{topic} &#9662;</span></div>'
            f'<div class="fl"><span>Question</span><span class="in ta">{q}</span></div>{tips}{picture}{body}{use}'
            '<div class="eb"><div class="l"><span class="btn2 g">Save</span><span class="btn2">Cancel</span></div><div class="r"><span class="btn2">Duplicate</span><span class="btn2">Delete</span></div></div>'
            '<p class="who13">Only you and the classes you assign it to see it.</p></div>')


def why(t):
    return f'<div class="fl"><span>Why it&rsquo;s right <span style="color:var(--muted);font-weight:700">(students see it after answering)</span></span><span class="in ta">{t}</span></div>'


def use(n, p, a):
    return f'<div class="use"><span>Used in <b>{n} assignment{"s" if n != 1 else ""}</b></span><span><b>{p}% right</b> from {a} answers</span></div>' if p else '<div class="use"><span>Not used yet</span></div>'


def choices(opts, right, box=False):
    return ''.join(f'<div class="ch{" ok" if j in right else ""}"><span class="{"sq" if box else "rd"}"></span><span class="lt">{chr(65 + j)}</span><span class="in">{c}</span><span class="x">&times;</span></div>' for j, c in enumerate(opts))


ED = {
    'mc': shell('Multiple choice', '2.3 Plasma Membrane', 'Which part of the phospholipid does X point to?',
                '<div class="fl"><span>Choices <span style="color:var(--muted);font-weight:700">(tap the circle of the right one)</span></span>' + choices(['The phosphate head', 'A fatty acid tail', 'A cholesterol molecule', 'A channel protein'], [0]) + '<span class="add">+ Add a choice</span></div>' + why('X points to a round head, the polar phosphate part.'),
                use(2, 82, 34), pic=True),
    'sel': shell('Select all', '2.5 Membrane Transport', 'Which are forms of passive transport? Select all that apply.',
                 '<div class="fl"><span>Choices <span style="color:var(--muted);font-weight:700">(tick every right one)</span></span>' + choices(['Simple diffusion', 'Osmosis', 'The sodium-potassium pump', 'Facilitated diffusion', 'Endocytosis'], [0, 1, 3], True) + '<span class="add">+ Add a choice</span></div>'
                 '<div class="fl"><span>Scoring</span><div class="opt2"><span class="on">All right to get the point</span><span>Part credit for each right tick</span></div></div>' + why('None of these three use energy; the pump and endocytosis do.'),
                 use(0, None, 0)),
    'typed': shell('Typed answer', '2.5 Membrane Transport', 'Which molecule powers the sodium-potassium pump?',
                   '<div class="fl"><span>Accepted answers</span><div class="chips"><span>ATP &times;</span><span>adenosine triphosphate &times;</span><em>+ add another</em></div></div>'
                   '<div class="fl"><span>Checking</span><div class="opt2"><span class="on">Ignore capitals</span><span class="on">Allow small typos</span><span>Number with a range</span></div></div>' + why('The pump uses ATP to move 3 Na<sup>+</sup> out and 2 K<sup>+</sup> in.'),
                   use(1, 71, 17)),
    'frq': shell('Free response', '2.5 Membrane Transport', 'Explain why the sodium-potassium pump is active transport, and what would happen to the cell if it stopped.',
                 '<div class="fl"><span>Points</span><span class="in" style="max-width:120px">4</span></div>'
                 '<div class="fl"><span>What a full answer includes <span style="color:var(--muted);font-weight:700">(for your grading; students see it after you grade)</span></span><span class="in ta">1 point: uses ATP. 1 point: moves ions against their gradient. 1 point: Na<sup>+</sup> builds up inside. 1 point: water enters and the cell swells.</span></div>'
                 '<p class="note">You grade these by hand in Answers to score. Not used in Live.</p>',
                 use(0, None, 0)),
    'tf': shell('True or false', '2.3 Plasma Membrane', 'Cholesterol always makes a membrane stiffer.',
                '<div class="fl"><span>Right answer</span><div class="tf"><span>True</span><span class="ok">&#10003; False</span></div></div>' + why('In the cold, cholesterol keeps the membrane more fluid.'),
                use(1, 59, 17)),
}

LIST = [('2.3 Plasma Membrane', [('Which part of the phospholipid does X point to?', 82, 'Multiple choice', True, 'mc'), ('Cholesterol always makes a membrane stiffer.', 59, 'True or false', False, 'tf'),
                                 ('What happens to membrane fluidity when the temperature drops?', 64, 'Multiple choice', False, '')]),
        ('2.5 Membrane Transport', [('Which are forms of passive transport? Select all that apply.', None, 'Select all', False, 'sel'), ('Which molecule powers the sodium-potassium pump?', 71, 'Typed answer', False, 'typed'),
                                    ('Explain why the sodium-potassium pump is active transport, and what would happen to the cell if it stopped.', None, 'Free response', False, 'frq')]),
        ('2.7 Tonicity and Osmoregulation', [('A red blood cell is placed in distilled water. What happens?', None, 'Multiple choice', False, '')])]


def pct(p):
    return f'<span class="pc" style="color:{COL(p)};background:{COL(p)}1A">{p}% right</span>' if p is not None else '<span class="pc n">Not used yet</span>'


def listing(sel):
    out = ('<div class="tb13"><h2 class="h13">7 questions</h2><span class="srch">Search your questions</span></div>'
           '<div class="flt" style="margin:0 0 14px"><span class="on">All</span><span>2.3 (3)</span><span>2.5 (3)</span><span>2.7 (1)</span><span>All types &#9662;</span></div>')
    for t, qs in LIST:
        out += f'<p class="tp">{t}</p>'
        for q, p, ty, pic, k in qs:
            tag = (f'<span class="tt">{ty}</span>' if ty != 'Multiple choice' else '') + ('<span class="tt pi">Picture</span>' if pic else '')
            out += f'<div class="qr{" on" if k == sel else ""}"><p>{q}<small>{tag}</small></p>{pct(p)}</div>' if tag else f'<div class="qr{" on" if k == sel else ""}"><p>{q}</p>{pct(p)}</div>'
    return out


BTN = ('<a class="btn-chan" href="#">+ New question</a><a class="btn-ghost" href="#" style="background:#fff;color:#0B1A33;border-radius:999px;padding:12px 20px;font-weight:800;text-decoration:none">Paste many</a>',
       '<a class="btn-chan" href="#">+ New question</a><a class="btn-ghost" href="#" style="background:#fff;color:#0B1A33;border-radius:999px;padding:12px 20px;font-weight:800;text-decoration:none">Paste or upload</a>')


def pg2(t, body):
    return page(t, body).replace(BTN[0], BTN[1]).replace('</style>', X2 + '</style>', 1)


for k, ed in ED.items():
    body = f'<div class="up stack"><div class="two13"><section class="light">{listing(k)}</section><section class="light"><div class="tb13"><h2 class="h13">Edit question</h2></div>{ed}</section></div></div>'
    open(OUT + f'qb2-{k}.html', 'w').write(pg2('Your questions', body))

# ---------- import: paste (reuse round 1 content) and spreadsheet upload
paste = open(OUT + 'qb-paste.html').read()
paste = paste.replace(BTN[0], BTN[1]).replace('<h2 class="h13">Paste many questions</h2>', '<h2 class="h13">Add many questions</h2>').replace('</style>', X2 + '</style>', 1)
paste = paste.replace('<div class="ps">', '<div class="itabs"><span class="on">Paste</span><span>Upload a spreadsheet</span></div><div class="ps">', 1)
open(OUT + 'qb2-paste.html', 'w').write(paste)

tpl = ('<table class="tpl"><tr><th>Type</th><th>Question</th><th>Choice A</th><th class="hp">Choice B</th><th class="hp">Choice C</th><th>Right</th><th class="hp">Why</th><th class="hp">Topic</th></tr>'
       '<tr><td>Multiple choice</td><td>Which organelle makes ATP?</td><td>Mitochondrion</td><td class="hp">Ribosome</td><td class="hp">Golgi body</td><td>A</td><td class="hp">It runs cellular respiration.</td><td class="hp">2.1</td></tr>'
       '<tr><td>Select all</td><td>Which have a membrane?</td><td>Nucleus</td><td class="hp">Ribosome</td><td class="hp">Lysosome</td><td>A, C</td><td class="hp"></td><td class="hp">2.1</td></tr>'
       '<tr><td>Typed answer</td><td>What do ribosomes build?</td><td></td><td class="hp"></td><td class="hp"></td><td>proteins; protein</td><td class="hp"></td><td class="hp">2.1</td></tr></table>')
up = ('<div class="up stack"><section class="light"><div class="tb13"><h2 class="h13">Add many questions</h2><span class="dots3">&times;</span></div>'
      '<div class="itabs"><span>Paste</span><span class="on">Upload a spreadsheet</span></div>'
      '<div class="ps"><div><div class="drop">Drop an Excel, Google Sheets or CSV file here<small>or click to choose one</small></div>'
      '<div class="file"><span>unit-2-review.xlsx <small>12 rows</small></span><span class="btn2">Remove</span></div>'
      '<p class="hint">Use our template so the columns line up. <a href="#" style="color:var(--accent);font-weight:800">Download the template</a></p></div>'
      '<div><p class="found">&#10003; 11 questions ready</p><div class="bad"><b>!</b><span><b>Row 7</b> has no right answer marked. Fix it in the file and upload again, or add the other 11 now.</span></div>'
      '<div class="pq"><p>1. Which organelle makes ATP?</p><div class="ans"><span class="ok">A. Mitochondrion &#10003;</span><span>B. Ribosome</span><span>C. Golgi body</span></div></div>'
      '<div class="pq"><p>2. Which have a membrane? <span class="tt">Select all</span></p><div class="ans"><span class="ok">A. Nucleus &#10003;</span><span>B. Ribosome</span><span class="ok">C. Lysosome &#10003;</span></div></div>'
      '<div class="pq"><p>3. What do ribosomes build? <span class="tt">Typed answer</span></p><div class="ans"><span class="ok">proteins, protein</span></div></div>'
      '<p class="hint" style="margin:6px 0 12px">and 8 more</p>'
      '<div class="eb"><div class="l"><span class="btn2 g">Add 11 questions</span><span class="btn2">Cancel</span></div></div></div></div>'
      '<p class="tp" style="margin-top:22px">The template, filled in</p>' + tpl + '</section></div>')
open(OUT + 'qb2-upload.html', 'w').write(pg2('Upload', up))
print('ok-qb2')
