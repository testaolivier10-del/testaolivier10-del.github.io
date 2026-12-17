"""First sign-in mockups: About you, Your first class, You're ready. Built on the site's real CSS."""
import re
src = open('/home/claude/shots/mk.py').read()
# reuse HEAD, FOOT, COURSES, A from mk.py without running its page builders
ns = {}
exec(src.split("# ---------- A:")[0], ns)
HEAD, FOOT, COURSES, A = ns['HEAD'], ns['FOOT'], ns['COURSES'], ns['A']
OUT = ns['OUT']

EXTRA = '''
.su .band.tm-sb .hwrap{padding-bottom:110px}
.su .stepper{display:flex;gap:8px;align-items:center;margin:0 0 14px;flex-wrap:wrap}
.su .stepper span{font:800 13px var(--font-ui);color:rgba(255,255,255,.62);display:flex;align-items:center;gap:8px}
.su .stepper span b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;border:1.5px solid rgba(255,255,255,.4);font-size:12px}
.su .stepper span.on{color:#fff}.su .stepper span.on b{background:var(--gold);border-color:var(--gold);color:#0B1A33}
.su .stepper span.done b{background:var(--bac);border-color:var(--bac);color:#0B1A33}
.su .stepper i{width:26px;height:1.5px;background:rgba(255,255,255,.3)}
.su .card{position:relative;z-index:3;margin:-78px auto 0;max-width:760px}
.su .card.wide{max-width:1000px}
.su .row2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.su .seg{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.su .seg label{border:1.5px solid var(--line);border-radius:999px;padding:9px 15px;font:800 14.5px var(--font-ui);color:var(--ink);background:var(--white);cursor:pointer}
.su .seg label.on{border-color:var(--chan);background:var(--chan);color:var(--on-chan)}
.su .preview{display:flex;align-items:center;gap:12px;background:var(--ctint);border-radius:14px;padding:12px 16px;margin:4px 0 16px}
.su .preview .av{width:40px;height:40px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font:900 15px var(--font-ui)}
.su .preview p{margin:0;font-size:14.5px;color:var(--muted)}.su .preview b{color:var(--ink);font-size:17px}
.su .fine{font-size:13.5px;color:var(--muted);margin:14px 0 0}
.su .btns{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}
.su .ctiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin:6px 0 18px}
.su .ct{position:relative;display:flex;flex-direction:column;gap:6px;border:1.5px solid var(--line);border-radius:14px;padding:6px;background:var(--white);font:800 13px/1.2 var(--font-ui);color:var(--ink);cursor:pointer}
.su .ct img{width:100%;aspect-ratio:2/1;object-fit:cover;border-radius:9px;display:block}
.su .ct span{padding:0 4px 4px}
.su .ct.on{border-color:var(--accent);box-shadow:0 0 0 3px var(--ctint)}
.su .ct.on::after{content:"";position:absolute;top:10px;right:10px;width:22px;height:22px;border-radius:50%;background:var(--gold) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6 12.5l4 4 8-9' fill='none' stroke='%230B1A33' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/16px no-repeat}
.su .periods{display:grid;gap:10px;max-width:460px}
.su .prow{display:flex;gap:8px;align-items:center}
.su .prow .lv-in{flex:1}
.su .x{border:0;background:none;color:var(--muted);font:800 20px var(--font-ui);width:44px;height:44px;cursor:pointer}
.su .add{border:1.5px dashed var(--line);background:none;border-radius:12px;padding:10px 14px;font:800 14.5px var(--font-ui);color:var(--accent);cursor:pointer;text-align:left}
.su .h{font:800 15px var(--font-ui);color:var(--ink);margin:0 0 8px}
.su .ready{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;position:relative;z-index:3;margin:-78px auto 0;max-width:1000px}
.su .codebox{background:var(--bbg);border-radius:22px;padding:28px;color:#fff;border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 60px -36px rgba(11,26,51,.6)}
.su .codebox .hand{color:var(--gold)}
.su .codebox .tm-code-v{font-size:clamp(40px,5vw,58px);margin:6px 0 2px}
.su .codebox .cls{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.su .codebox .cls span{border:1.5px solid rgba(255,255,255,.3);border-radius:999px;padding:6px 12px;font:800 13.5px var(--font-ui);color:#fff}
.su .codebox .cls span.on{background:#fff;color:#0B1A33;border-color:#fff}
.su .codebox .tm-code-b .lp-btn{min-height:44px}
.su .next{display:grid;gap:12px}
.su .next a.nx{display:flex;gap:14px;align-items:center;text-decoration:none;color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:16px 18px;background:var(--white)}
.su .next a.nx b{display:block;font-size:16.5px}.su .next a.nx small{color:var(--muted);font-size:14px}
.su .next a.nx .n{flex:none;width:34px;height:34px;border-radius:50%;background:var(--chan);color:var(--on-chan);display:grid;place-items:center;font:900 15px var(--font-ui)}
.su .next a.nx.main{border:2px solid var(--gold);box-shadow:0 18px 40px -30px rgba(11,26,51,.5)}
.su .trial{display:flex;gap:10px;align-items:center;background:var(--ctint);border-radius:14px;padding:12px 16px;font-size:14.5px;color:var(--ink)}
@media(max-width:900px){.su .ctiles{grid-template-columns:repeat(3,minmax(0,1fr))}.su .ready{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.su .ctiles{grid-template-columns:repeat(2,minmax(0,1fr))}.su .row2{grid-template-columns:minmax(0,1fr)}.su .card,.su .ready{margin-top:-60px}.su .band.tm-sb .hwrap{padding-bottom:90px}}
'''


def page(title, step, deck, lede, body, script=''):
    labels = ['About you', 'Your class', 'Share the code']
    st = ''.join(('<i></i>' if i else '') + f'<span class="{"on" if i == step else ("done" if i < step else "")}"><b>{"&#10003;" if i < step else i + 1}</b>{l}</span>' for i, l in enumerate(labels))
    h = HEAD.format(title=title, A=A, extra=EXTRA).replace('<main class="r3 r3-home d5 lx" data-cover="site">', '<main class="r3 r3-inner d5 lx su" data-cover="site">')
    return h + f'''<section class="band short tm-sb"><div class="hwrap"><div>
<div class="stepper" aria-label="Setup steps">{st}</div>
<h1 class="deck">{deck}</h1><p class="lede">{lede}</p></div></div></section>
<div class="hwrap">{body}</div><div style="height:70px"></div>
''' + FOOT.format(A=A, script=script)


# ---------- 1. About you ----------
s1 = page('Setup 1: About you', 0, 'Welcome, teacher', 'Two quick steps, then your class is ready to share.', '''
<form class="d5-card card" onsubmit="return false">
<p class="h">How your students will see you</p>
<div class="seg" role="radiogroup" aria-label="Title"><label>Mr.</label><label class="on">Ms.</label><label>Mx.</label><label>Dr.</label><label>No title</label></div>
<div class="row2">
<label class="lv-field"><span>First name</span><input class="lv-in" value="Dana"></label>
<label class="lv-field"><span>Last name</span><input class="lv-in" value="Rivera"></label>
</div>
<div class="preview"><span class="av">DR</span><div><p>Students will see</p><b>Ms. Rivera</b></div></div>
<label class="lv-field"><span>School (optional, only you see it)</span><input class="lv-in" placeholder="Start typing your school"></label>
<div class="btns"><button class="lp-btn gold" type="submit">Continue</button></div>
<p class="fine">By continuing, you agree to use LevlPrep within your school&rsquo;s rules for online tools, and to our <a href="#">Terms</a> and <a href="#">student privacy</a> commitments.</p>
</form>''')
open(OUT + 'setup-1.html', 'w').write(s1)

# ---------- 2. Your first class ----------
tiles = ''.join(f'<label class="ct{" on" if k == "apbio" else ""}"><img src="{A}covers/{k}.svg" alt=""><span>{n}</span></label>' for k, n in COURSES)
s2 = page('Setup 2: Your first class', 1, 'Your first class', 'Pick the course, then name each class period. Every period gets its own join code.', f'''
<form class="d5-card card wide" onsubmit="return false">
<p class="h">Which course?</p>
<div class="ctiles" role="radiogroup" aria-label="Course">{tiles}</div>
<p class="h">Your class periods</p>
<div class="periods">
<div class="prow"><input class="lv-in" value="Period 3" aria-label="Class name"><button class="x" type="button" aria-label="Remove">&times;</button></div>
<div class="prow"><input class="lv-in" value="Period 5" aria-label="Class name"><button class="x" type="button" aria-label="Remove">&times;</button></div>
<button class="add" type="button">+ Another period</button>
</div>
<p class="fine" style="margin-top:12px">Units follow the AP&reg; Biology course order. You can change the order any time.</p>
<div class="btns" style="margin-top:16px"><button class="lp-btn gold" type="submit">Make 2 classes</button><a class="lp-btn sm ghost" href="#">Back</a></div>
</form>''')
open(OUT + 'setup-2.html', 'w').write(s2)

# ---------- 3. You're ready ----------
s3 = page('Setup 3: You are ready', 2, 'Your classes are ready', 'Share the code with your students. They join with a free account in about a minute.', '''
<div class="ready">
<div class="codebox">
<div class="cls"><span class="on">Period 3</span><span>Period 5</span></div>
<p class="tm-code-k">Students join with</p>
<p class="tm-code-v">K7QH2MXP</p>
<p class="tm-code-u">levlprep.com/join</p>
<div class="tm-code-b"><button class="lp-btn gold sm" type="button">Copy join link</button><button class="lp-btn sm tm-line" type="button">Show on screen</button><button class="lp-btn sm tm-line" type="button">Post to Google Classroom</button></div>
<p class="hand tm-code-h">no students yet</p>
</div>
<div class="next">
<div class="trial"><span>Your <b>30 free days</b> start when 5 students join. Every Premium feature, for the whole class.</span></div>
<a class="nx main" href="#"><span class="n">1</span><span><b>Assign your first practice</b><small>Pick a unit or a topic. Takes about a minute.</small></span></a>
<a class="nx" href="#"><span class="n">2</span><span><b>Look around the sample class</b><small>See what your page looks like once students are working.</small></span></a>
<a class="nx" href="#"><span class="n">3</span><span><b>Go to Period 3</b><small>Your class page. Students show up here as they join.</small></span></a>
</div>
</div>''')
open(OUT + 'setup-3.html', 'w').write(s3)
print('ok')
