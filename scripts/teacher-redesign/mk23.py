"""Live page (owner 2026-12-02): start screen, three ways to run it (A count only, B projector + private phone view,
C names on screen), reveal with vote again (peer instruction), and a results screen at the end."""
import re
ns = {}
exec(open('/home/claude/shots/mk22.py').read(), ns)
P10, OUT = ns['P10'], ns['OUT']
STU = ['Ben A.', 'Zoe N.', 'Lucas D.', 'Grace Y.', 'Omar F.', 'Mia R.', 'Eli H.', 'Leo W.', 'Jordan P.', 'Ava M.', 'Kai S.', 'Sam T.', 'Priya K.', 'Theo B.', 'Marcus O.', 'Rosa G.', 'Dev L.', 'Nora C.']

LINKS = ''.join(f'<link rel="stylesheet" href="../../assets/{p}">' for p in ['course/base.css', 'theme.css', 'fonts/fonts.css', 'course/r3.css'])

CSS = '''
*{box-sizing:border-box;min-width:0}
body.lv{--display:'Inter Display','Nunito',system-ui,sans-serif;--font-ui:'Nunito','Segoe UI',system-ui,sans-serif;margin:0;background:#F4F6F9;color:#0B1A33;font-family:var(--font-ui,system-ui)}
.bar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 28px;background:#0B1A33;color:#fff;font:700 15px var(--font-ui)}
.bar b{font-weight:800}.bar .j{font:800 17px var(--font-ui)}.bar .j span{color:#7FE3D6}
.bar .bb{display:flex;gap:8px}.bar .bt{border:1.5px solid rgba(255,255,255,.35);border-radius:999px;padding:7px 14px;font:800 13.5px var(--font-ui);color:#fff}
.wrap{max-width:1180px;margin:0 auto;padding:28px 28px 40px}
.k{font:800 13px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:#5B6678;margin:0 0 10px}
.lq{font:900 36px/1.25 var(--display);margin:0 0 26px;max-width:980px;text-wrap:balance}
.os{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.o{display:grid;grid-template-columns:48px minmax(0,1fr);gap:16px;align-items:center;background:#fff;border:2px solid #E3E8EF;border-radius:18px;padding:18px 20px;min-height:92px}
.o .l{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font:900 19px var(--font-ui);background:#EEF2F7;color:#5B6678}
.o .t{font:800 21px/1.35 var(--font-ui)}
.os.rv{grid-template-columns:minmax(0,1fr)}
.os.rv .o{grid-template-columns:48px minmax(0,1fr) minmax(0,380px) 80px;min-height:0;padding:14px 20px}
.o .br{display:grid;gap:5px}.o .br .tk{height:16px;border-radius:8px;background:#EEF2F7;overflow:hidden}.o .br .tk i{display:block;height:100%;border-radius:8px;background:#C9D1DC}
.o .br .t2{height:7px;border-radius:4px;background:#F1F4F8;overflow:hidden}.o .br .t2 s{display:block;height:100%;border-radius:4px;background:#B7C1CE}
.o .v{font:900 22px var(--font-ui);text-align:right}
.o.ok{border-color:#2E8B57;background:#F1FAF4}.o.ok .l{background:#2E8B57;color:#fff}.o.ok .br .tk i{background:#2E8B57}
.o.no .l{background:#FBE0DA;color:#A33B26}.o.no .br .tk i{background:#D9534F}
.tag{display:inline-block;font:800 13px var(--font-ui);color:#fff;background:#2E8B57;border-radius:999px;padding:3px 10px;margin-left:10px;vertical-align:3px}
.why{grid-column:2/5;font:700 17px/1.5 var(--font-ui);color:#1F5B37;margin:0}
.ft{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-top:26px;flex-wrap:wrap}
.cnt{display:flex;align-items:center;gap:16px}
.cnt .lbig{font:900 40px var(--display)}.cnt .lbig span{font:800 20px var(--font-ui);color:#5B6678}
.dots{display:flex;flex-wrap:wrap;gap:6px;max-width:360px}.dots i{width:14px;height:14px;border-radius:50%;background:#D7DEE7}.dots i.on{background:#0B1A33}
.go{border-radius:999px;padding:16px 26px;font:900 18px var(--font-ui);background:#F5C842;color:#0B1A33;border:0}
.go2{border-radius:999px;padding:15px 24px;font:800 17px var(--font-ui);background:#fff;color:#0B1A33;border:2px solid #0B1A33}
.lres{display:flex;align-items:baseline;gap:14px;margin:22px 0 0}
.lres .lbig{font:900 44px var(--display);color:#B4412F}.lres .lbig.g{color:#1F6B3A}
.lres span{font:800 19px var(--font-ui);color:#5B6678}
.key{display:flex;gap:18px;font:700 15px var(--font-ui);color:#5B6678;margin:0 0 10px}.key i{display:inline-block;vertical-align:middle;margin-right:6px}
.names{display:flex;flex-wrap:wrap;gap:8px;margin:22px 0 0}
.names span{font:800 15px var(--font-ui);border-radius:999px;padding:6px 12px;background:#fff;border:1.5px solid #E3E8EF;color:#9AA5B4}
.names span.on{background:#0B1A33;border-color:#0B1A33;color:#fff}
.tg{font:800 14px var(--font-ui);color:#5B6678;display:flex;align-items:center;gap:8px}.tg i{width:38px;height:22px;border-radius:11px;background:#0B1A33;position:relative}.tg i:after{content:"";position:absolute;right:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff}
/* teacher phone view */
.ph{padding:16px}
.ph .hd{font:800 13px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:#5B6678;margin:0 0 6px}
.ph .qq{font:800 17px/1.4 var(--font-ui);margin:0 0 14px}
.ph .card{background:#fff;border:1.5px solid #E3E8EF;border-radius:14px;padding:14px;margin:0 0 12px}
.ph .r{display:grid;grid-template-columns:26px minmax(0,1fr) 30px;gap:10px;align-items:center;font:700 14.5px var(--font-ui);margin:0 0 8px}
.ph .r .l{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:900 12px var(--font-ui);background:#EEF2F7;color:#5B6678}
.ph .r.ok .l{background:#2E8B57;color:#fff}
.ph .r .br{height:10px;border-radius:5px;background:#EEF2F7;overflow:hidden}.ph .r .br i{display:block;height:100%;background:#9AA5B4}
.ph .r.ok .br i{background:#2E8B57}
.ph .r b{text-align:right}
.ph .wait{font:700 14.5px/1.6 var(--font-ui)}
.ph .btns{display:grid;gap:8px;margin-top:6px}
.ph .btns span{display:block;text-align:center;border-radius:999px;padding:13px;font:900 16px var(--font-ui)}
.ph .y{background:#F5C842}.ph .w{background:#fff;border:2px solid #0B1A33}
.ph .sm{font:700 13px var(--font-ui);color:#5B6678;margin:0 0 10px}
/* results */
.rs{background:#fff;border-radius:18px;padding:22px 24px;border:1.5px solid #E3E8EF}
.rr{display:grid;grid-template-columns:30px minmax(0,1fr) 220px 120px;gap:14px;align-items:center;padding:12px 0;border-top:1px solid #EEF2F7;font:700 15.5px var(--font-ui)}
.rr:first-of-type{border-top:0}
.rr .n{font:900 14px var(--font-ui);color:#5B6678}
.rr .br{height:12px;border-radius:6px;background:#EEF2F7;overflow:hidden}.rr .br i{display:block;height:100%;border-radius:6px}
.rr b{font-weight:800;text-align:right;white-space:nowrap}.rr b span{color:#5B6678;font-weight:700}
@media(max-width:700px){.os{grid-template-columns:minmax(0,1fr)}.q{font-size:24px}.o .t{font-size:17px}.rr{grid-template-columns:24px minmax(0,1fr) 90px}.rr .br{grid-column:2;grid-row:2}.rr b{grid-column:3;grid-row:2}}
'''

Q = 'Membranes loaded with extra cholesterol are tested at 15 &deg;C. Predict the result.'
OPTS = [('A', 'Less mixing: cholesterol makes membranes stiffer'), ('B', 'More mixing: the tails can&rsquo;t pack tightly'),
        ('C', 'Hardly any mixing: cholesterol binds the proteins'), ('D', 'Same as at 37 &deg;C: cholesterol warms the membrane')]
WHY = 'Cholesterol keeps the membrane more fluid in the cold and stiffer in the heat.'
V1 = [9, 7, 1, 1]
V2 = [3, 14, 1, 0]


def lv(title, body):
    return (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            f'<title>{title}</title>{LINKS}<style>{CSS}</style></head><body class="lv">{body}</body></html>')


def top():
    return ('<div class="bar"><span><b>Period 3</b> &middot; Live</span><span class="j">Join on any phone or laptop: <span>levlprep.com/live</span></span>'
            '<span class="bb"><span class="bt">Full screen</span><span class="bt">End</span></span></div>')


def asking(extra_foot=''):
    os_ = ''.join(f'<div class="o"><span class="l">{l}</span><span class="t">{t}</span></div>' for l, t in OPTS)
    return f'<p class="k">Question 2 of 8 &middot; 2.3 Plasma Membrane</p><h1 class="lq">{Q}</h1><div class="os">{os_}</div>'


def foot_count(n=14, tot=18):
    dots = ''.join(f'<i class="{"on" if i < n else ""}"></i>' for i in range(tot))
    return (f'<div class="ft"><div class="cnt"><span class="lbig">{n} <span>of {tot} answered</span></span><span class="dots">{dots}</span></div>'
            '<span class="go">Reveal the answer</span></div>')


def revealed(votes, before=None, round2=False):
    tot = sum(votes)
    rows = ''
    for i, ((l, t), n) in enumerate(zip(OPTS, votes)):
        k = 'ok' if i == 1 else ('no' if n == max(votes[j] for j in range(4) if j != 1) and n else '')
        p = round(n / tot * 100)
        prev = f'<div class="t2"><s style="width:{round(before[i] / sum(before) * 100)}%"></s></div>' if before else ''
        tag = '<span class="tag">&#10003; Correct</span>' if i == 1 else ''
        why = f'<p class="why">{WHY}</p>' if i == 1 else ''
        rows += f'<div class="o {k}"><span class="l">{l}</span><span class="t">{t}{tag}</span><div class="br"><div class="tk"><i style="width:{p}%"></i></div>{prev}</div><span class="v">{p}%</span>{why}</div>'
    right = round(votes[1] / tot * 100)
    key = '<p class="key"><span><i style="width:22px;height:12px;border-radius:6px;background:#9AA5B4"></i>Second vote</span><span><i style="width:22px;height:7px;border-radius:4px;background:#B7C1CE"></i>First vote</span></p>' if before else ''
    if round2:
        res = (f'<div class="lres"><span class="lbig g">{right}%</span><span>got it right, up from {round(before[1] / sum(before) * 100)}%</span></div>'
               '<div class="ft"><span></span><span class="go">Next question</span></div>')
    else:
        res = (f'<div class="lres"><span class="lbig">{right}%</span><span>got it right</span></div>'
               '<div class="ft"><span class="go2">Talk it over, then vote again</span><span class="go">Next question</span></div>')
    return (f'<p class="k">Question 2 of 8 &middot; 2.3 Plasma Membrane</p><h1 class="lq" style="font-size:30px;margin-bottom:18px">{Q}</h1>{key}'
            f'<div class="os rv">{rows}</div>{res}')


def W(x):
    return f'{top()}<div class="wrap">{x}</div>'


# ---------- A: count only
open(OUT + 'lv-a1.html', 'w').write(lv('Live A', W(asking() + foot_count())))
open(OUT + 'lv-a2.html', 'w').write(lv('Live A', W(revealed(V1))))
open(OUT + 'lv-a3.html', 'w').write(lv('Live A', W(revealed(V2, V1, True))))

# ---------- B: projector + private phone view
projB = W(asking() + '<div class="ft"><div class="cnt"><span class="lbig">14 <span>of 18 answered</span></span></div><span style="font:800 16px var(--font-ui);color:#5B6678">Controls are on your phone</span></div>')
open(OUT + 'lv-b1.html', 'w').write(lv('Live B', projB))
not_yet = ['Leo W.', 'Kai S.', 'Priya K.', 'Nora C.']
rows = ''.join(f'<div class="r{" ok" if i == 1 else ""}"><span class="l">{l}</span><div class="br"><i style="width:{round(n / 14 * 100)}%"></i></div><b>{n}</b></div>' for i, ((l, t), n) in enumerate(zip(OPTS, [7, 5, 1, 1])))
phone = (f'<div class="ph"><p class="hd">Question 2 of 8 &middot; only you see this</p><p class="qq">{Q}</p>'
         f'<div class="card"><p class="hd">Answers so far</p>{rows}</div>'
         f'<div class="card"><p class="hd">Not answered yet (4)</p><p class="wait">{", ".join(not_yet)}</p></div>'
         '<div class="btns"><span class="y">Reveal the answer</span><span class="w">Skip this question</span></div></div>')
open(OUT + 'lv-b2.html', 'w').write(lv('Live B phone', phone))

# ---------- C: names on screen
names = ''.join(f'<span class="{"" if n in not_yet else "on"}">{n}</span>' for n in STU)
footC = ('<div class="ft"><div class="cnt"><span class="lbig">14 <span>of 18 answered</span></span></div><span style="display:flex;gap:18px;align-items:center"><span class="tg"><i></i>Names</span><span class="go">Reveal the answer</span></span></div>'
         f'<div class="names">{names}</div>')
open(OUT + 'lv-c1.html', 'w').write(lv('Live C', W(asking() + footC)))

# ---------- start screen (framed page)
BAND = ('<section class="band short tm-sb"><div class="hwrap"><div><nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> '
        '<a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Live</span></nav><p class="issue">AP&reg; Biology &middot; Period 3 <i></i></p>'
        '<h1 class="deck">Live in class</h1></div></div></section>')
XS = '''
.ns .st11{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:24px;align-items:start}
.ns .h11{font:900 22px/1.2 var(--display);margin:0 0 16px;color:var(--ink)}
.ns .src{display:grid;gap:10px;margin:0 0 22px}
.ns .src label{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:12px;align-items:center;border:1.5px solid var(--line);border-radius:14px;padding:14px 16px;font:700 15.5px var(--font-ui);color:var(--ink)}
.ns .src label.on{border:2px solid #0B1A33;background:#F6F8FB}
.ns .src label i{width:20px;height:20px;border-radius:50%;border:2px solid #9AA5B4}.ns .src label.on i{border:6px solid #0B1A33}
.ns .src label small{font:700 13.5px var(--font-ui);color:var(--muted)}
.ns .src select{font:700 14px var(--font-ui);border:1.5px solid var(--line);border-radius:10px;padding:7px 10px;background:#fff}
.ns .hm{display:flex;gap:8px;align-items:center;margin:0 0 24px;flex-wrap:wrap}
.ns .hm span{font:800 15px var(--font-ui);border:1.5px solid var(--line);border-radius:999px;padding:8px 16px;color:var(--ink)}.ns .hm span.on{background:#0B1A33;color:#fff;border-color:#0B1A33}
.ns .hm b{font:800 15px var(--font-ui);margin-right:6px}
.ns .steps11{margin:0;padding-left:20px;font:700 15px/1.6 var(--font-ui);color:var(--ink)}.ns .steps11 li{margin:0 0 6px}
.ns .lk11{font:800 15px var(--font-ui);color:var(--muted);margin:14px 0 0}
@media(max-width:900px){.ns .st11{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.ns .src label{grid-template-columns:22px minmax(0,1fr)}.ns .src select{grid-column:2}}
'''


def framed(title, body):
    s = P10(title, body).replace('</style>', XS + '</style>', 1)
    s = re.sub(r'<section class="band short tm-sb">.*?</section>', BAND, s, count=1, flags=re.S)
    s = s.replace('<a href="#" class="course-nav__link active" aria-current="page">Class</a>', '<a href="#" class="course-nav__link">Class</a>').replace('<a href="#" class="course-nav__link">Live</a>', '<a href="#" class="course-nav__link active" aria-current="page">Live</a>')
    return s


start = ('<div class="up stack"><div class="st11"><section class="light"><h2 class="h11">What should they answer?</h2><div class="src">'
         '<label class="on"><i></i><span>Your class&rsquo;s weakest topics<br><small>2.3 Plasma Membrane, 1.4 Water, 2.6 Membrane transport</small></span><span></span></label>'
         '<label><i></i><span>One topic</span><select><option>2.3 Plasma Membrane</option></select></label>'
         '<label><i></i><span>Your own questions <small>(12)</small></span><span></span></label></div>'
         '<div class="hm"><b>How many</b><span>5</span><span class="on">8</span><span>10</span><span>15</span></div>'
         '<span class="btn-chan" style="display:inline-block">Start live</span></section>'
         '<section class="light"><h2 class="h11">What students do</h2><ol class="steps11"><li>Go to levlprep.com/live</li><li>Tap an answer; they can change it until you reveal</li><li>See the right answer and why</li></ol>'
         '<p class="lk11">Last live: Nov 28, 8 questions, 64% right &middot; <a href="#" style="color:var(--accent)">See results</a></p></section></div></div>')
open(OUT + 'lv-start.html', 'w').write(framed('Live', start))

# ---------- results (framed)
RES = [('Membranes loaded with extra cholesterol at 15 &deg;C: predict the result.', 39, 78),
       ('What makes the phospholipid bilayer a barrier to ions?', 83, None),
       ('Which molecule crosses the bilayer fastest?', 72, None),
       ('Why does a membrane with more unsaturated fats stay fluid in the cold?', 44, 67),
       ('What does a glycoprotein on the cell surface do?', 89, None),
       ('Which statement describes the fluid mosaic model?', 61, None),
       ('Where are the hydrophobic tails in the bilayer?', 94, None),
       ('Which change would make a membrane less fluid?', 50, None)]
rr = ''.join(f'<div class="rr"><span class="n">{i + 1}</span><span>{q}</span><div class="br"><i style="width:{(b or a)}%;background:{"#2E8B57" if (b or a) >= 70 else "#E0A526" if (b or a) >= 50 else "#D9534F"}"></i></div>'
             f'<b>{(b or a)}% right{f" <span>(was {a}%)</span>" if b else ""}</b></div>' for i, (q, a, b) in enumerate(RES))
XR = '''
.ns .rs{background:#fff}
.ns .rr{display:grid;grid-template-columns:28px minmax(0,1fr) 200px 150px;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line);font:700 15.5px var(--font-ui);color:var(--ink)}
.ns .rr:first-of-type{border-top:0}
.ns .rr .n{font:900 14px var(--font-ui);color:var(--muted)}
.ns .rr .br{height:12px;border-radius:6px;background:#EEF2F7;overflow:hidden}.ns .rr .br i{display:block;height:100%;border-radius:6px}
.ns .rr b{font-weight:800;text-align:right;white-space:nowrap}.ns .rr b span{color:var(--muted);font-weight:700}
.ns .hr11{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 12px}
@media(max-width:600px){.ns .rr{grid-template-columns:22px minmax(0,1fr) auto}.ns .rr .br{grid-column:2;grid-row:2}.ns .rr b{grid-column:3;grid-row:2}}
'''
results = ('<div class="up stack"><section class="light"><div class="hr11"><h2 class="h11" style="margin:0">Today&rsquo;s live, 8 questions</h2>'
           '<span class="btn2 g">Assign practice on the 3 under 70% to the class</span></div>' + rr + '</section></div>')
open(OUT + 'lv-end.html', 'w').write(framed('Live results', results).replace('</style>', XR + '</style>', 1).replace('<h1 class="deck">Live in class</h1>', '<h1 class="deck">Live results</h1>'))
print('ok-live')
