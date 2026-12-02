"""Three teacher landing mockups, built on the site's real CSS (served from the repo so the look matches)."""
OUT = '/home/claude/testaolivier10-del.github.io/teach/_mock/'
A = '../../assets/'

HEAD = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<link rel="stylesheet" href="{A}course/base.css">
<link rel="stylesheet" href="{A}course/hub.css">
<link rel="stylesheet" href="{A}course/r3.css">
<link rel="stylesheet" href="{A}theme.css">
<link rel="stylesheet" href="{A}fonts/fonts.css">
<link rel="stylesheet" href="{A}course/path.css">
<link rel="stylesheet" href="{A}course/dash.css">
<link rel="stylesheet" href="{A}class/class.css">
<link rel="stylesheet" href="{A}course/r3-inner.css">
<link rel="stylesheet" href="{A}class/teach.css">
<style>
/* New parts for the landing, on the site's own variables. */
.lx h2{{font:900 clamp(30px,3.4vw,42px)/1.05 var(--display);letter-spacing:-.035em;margin:0 0 10px;color:var(--ink)}}
.lx h2 span{{color:var(--accent)}}
.lx h3{{font:800 20px/1.2 var(--font-ui);margin:0 0 6px;color:var(--ink)}}
.lx .sec{{padding:64px 0 0}}
.lx .sub{{color:var(--muted);font-size:17px;max-width:40em;margin:0 0 26px}}
.lx .shot{{display:block;width:100%;height:auto;border-radius:18px;border:1px solid var(--line);box-shadow:0 30px 60px -36px rgba(11,26,51,.55);background:#fff}}
.lx .band .shot{{border-color:rgba(255,255,255,.18)}}
.lx .frame{{border-radius:20px;padding:10px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16)}}
.lx .courses{{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}}
.lx .cmini{{display:flex;flex-direction:column;gap:8px;text-decoration:none;color:var(--ink);background:var(--white);border:1px solid var(--line);border-radius:14px;padding:8px;font:800 14px/1.2 var(--font-ui)}}
.lx .cmini img{{width:100%;height:auto;border-radius:9px;display:block;aspect-ratio:2/1;object-fit:cover}}
.lx .cmini span{{padding:0 4px 4px}}
.lx .steps{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}}
.lx .stepn{{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--chan);color:var(--on-chan);font:900 17px var(--font-ui);margin-bottom:12px}}
.lx .row{{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:44px;align-items:center;padding:30px 0}}
.lx .row.flip{{grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr)}}
.lx .row.flip .txt{{order:2}}
.lx .row p{{color:var(--muted);font-size:16.5px;margin:0}}
.lx .chips{{display:flex;flex-wrap:wrap;gap:10px}}
.lx .chip{{border:1px solid var(--line);background:var(--white);border-radius:999px;padding:10px 16px;font:800 15px var(--font-ui);color:var(--ink)}}
.lx .two{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}}
.lx .price{{font:900 46px/1 var(--display);letter-spacing:-.04em;color:var(--ink);margin:6px 0 4px}}
.lx .price small{{font:700 17px var(--font-ui);color:var(--muted);letter-spacing:0}}
.lx ul.ticks{{list-style:none;padding:0;margin:14px 0 0}}
.lx ul.ticks li{{position:relative;padding:6px 0 6px 28px;color:var(--ink);font-size:16px}}
.lx ul.ticks li::before{{content:"";position:absolute;left:2px;top:12px;width:14px;height:8px;border-left:3px solid var(--accent);border-bottom:3px solid var(--accent);transform:rotate(-45deg)}}
.lx .end{{margin:64px 0 40px;background:var(--bbg);color:#fff;border-radius:26px;padding:44px;display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap}}
.lx .end h2{{color:#fff;margin:0}}
.lx .end p{{color:rgba(255,255,255,.8);margin:6px 0 0}}
.lx .end .btn-chan{{background:var(--gold);color:#0B1A33}}
.lx .tabs{{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}}
.lx .tab{{border:1px solid var(--line);background:var(--white);border-radius:999px;padding:10px 16px;font:800 15px var(--font-ui);color:var(--ink);cursor:pointer}}
.lx .tab[aria-selected="true"]{{background:var(--chan);color:var(--on-chan);border-color:var(--chan)}}
.lx .tabcap{{color:var(--muted);font-size:16px;margin:12px 0 0}}
.lx .note{{font-size:14px;color:var(--muted)}}
.lx .home-faq{{margin-top:0}}
@media(max-width:900px){{.lx .band .hwrap{{grid-template-columns:minmax(0,1fr)}}.lx .courses{{grid-template-columns:repeat(3,minmax(0,1fr))}}.lx .steps,.lx .two{{grid-template-columns:minmax(0,1fr)}}.lx .row,.lx .row.flip{{grid-template-columns:minmax(0,1fr);gap:18px}}.lx .row.flip .txt{{order:0}}}}
@media(max-width:600px){{.lx .courses{{grid-template-columns:repeat(2,minmax(0,1fr))}}.lx .end{{padding:28px}}}}
{extra}
</style>
</head>
<body class="lvt-page">
<header id="site-header" data-site-header>
  <div class="site-header__inner">
    <span class="site-header__brand-row"><a class="site-header__brand" href="/" aria-label="LevlPrep home"><span class="brand-mark" aria-hidden="true">+</span><span class="brand-text">LevlPrep</span></a></span>
  </div>
</header>
<div id="main">
<main class="r3 r3-home d5 lx" data-cover="site">
'''

FOOT = '''</main>
</div>
<div class="xshell"><div class="xsection"><footer style="margin-top:0"><p class="privacy-link"><a href="#">Privacy</a> &middot; <a href="#">Terms</a> &middot; <a href="#">About</a> &middot; <a href="#">Sources</a> &middot; <a href="#">What&rsquo;s new</a> &middot; <a href="#">Premium</a> &middot; <a href="#">Teachers</a> &middot; <a href="#">Account</a> &middot; <a href="#">Contact</a></p></footer></div></div>
<script src="{A}account.js" defer></script>
<script src="{A}site-chrome.js" defer></script>
{script}
</body>
</html>
'''

COURSES = [('apbio', 'AP® Biology'), ('apchem', 'AP® Chemistry'), ('apphys', 'AP® Physics 1'), ('apcalc', 'AP® Calculus AB'),
           ('apcalcbc', 'AP® Calculus BC'), ('apprecalc', 'AP® Precalculus'), ('apstat', 'AP® Statistics'), ('apenv', 'AP® Environmental Science'),
           ('appsych', 'AP® Psychology'), ('apmacro', 'AP® Macroeconomics'), ('apmicro', 'AP® Microeconomics'), ('aphug', 'AP® Human Geography'),
           ('nremt', 'EMT (NREMT)'), ('ochem', 'Organic Chemistry'), ('anp', 'Anatomy and Physiology')]


def courses():
    return '<div class="courses">' + ''.join(
        f'<a class="cmini" href="#"><img src="{A}covers/{k}.svg" alt=""><span>{n}</span></a>' for k, n in COURSES) + '</div>'


def chips():
    return '<div class="chips">' + ''.join(f'<span class="chip">{n}</span>' for _, n in COURSES) + '</div>'


FAQ = [
    ('Do my students need accounts?', 'Yes, a free LevlPrep account, so their work is saved on every device. They join with your class code or link. Students must be 13 or older.'),
    ('What happens after the 30 days?', 'Your class, your students and every result stay. Work you assigned during the trial stays open until it is due. To assign new work, get Class Premium: $5 a student, never more than $99 a class.'),
    ('Does it grade free response?', 'AP® free-response questions come with a scoring rubric. You score them by hand from the assignment page; students also see the rubric when they practice on their own.'),
    ('Can I use it with Google Classroom, Canvas or Schoology?', 'Yes. Post assignments to Google Classroom and send grades back, or add LevlPrep to Canvas or Schoology so students open it from there.'),
    ('Can I write my own questions?', 'Yes. Add your own questions to any assignment next to the ones in the course.'),
    ('Is student data safe?', 'No ads, no selling, no profiling. Removing a student or deleting a class deletes their data at once. Your school can sign our data privacy agreement.'),
]


def faq():
    return ('<section class="home-faq"><h2>Questions teachers ask</h2><div class="hub-faq">' +
            ''.join(f'<details class="faq-item"{" open" if i == 0 else ""}><summary>{q}</summary><div class="ans">{a}</div></details>' for i, (q, a) in enumerate(FAQ)) +
            '</div></section>')


PRICE_CARD = '''<div class="lp-card"><span class="lp-pill">Price</span>
<p class="price">Free <small>for 30 days</small></p>
<p class="d5-mut" style="font-size:16px">The trial starts when 5 students join. Every Premium feature for the whole class.</p>
<p class="price" style="margin-top:18px">$5 <small>a student after that, never more than $99 a class</small></p>
<ul class="ticks"><li>One payment for the school year. Nothing renews.</li><li>Full refund within 7 days, from the class page.</li><li>Purchase orders and quotes for schools.</li></ul></div>'''

PRIVACY_CARD = '''<div class="lp-card"><span class="lp-pill">Student privacy</span>
<h3 style="margin-top:12px">Built for school rules</h3>
<ul class="ticks"><li>No ads, no selling, no profiling.</li><li>Students must be 13 or older.</li><li>Remove a student and their class data is deleted at once.</li><li>FERPA and COPPA answers, and a data privacy agreement your school can sign.</li></ul>
<p style="margin:14px 0 0"><a href="#">Read the privacy page</a></p></div>'''

END = '''<div class="end"><div><h2>Try it with your class.</h2><p>Free for 30 days. About two minutes to set up.</p></div>
<div class="hero-ctas"><a class="btn-chan" href="#">Make a free class</a><a class="btn-ghost" href="#">Open the sample class</a></div></div>'''


def img(n, alt):
    return f'<img class="shot" src="img/crop-{n}.webp" alt="{alt}">'


# ---------- A: show the product (dark band, screenshot right, feature rows) ----------
a = HEAD.format(title='Mockup A: Show the product', A=A, extra='''
@media(min-width:901px){.lx .band .hwrap{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);padding-bottom:110px}}
.lx .band .mast{font-size:clamp(48px,5.6vw,76px)}
''') + f'''
<section class="band"><div class="hwrap"><div>
<p class="issue">LevlPrep <i></i> For teachers</p>
<h1 class="mast">Assign it.<span>See who&rsquo;s stuck.</span></h1>
<p class="hand">free for 30 days</p>
<p class="lede">Practice, review and exams from 15 courses, for your class. You see who hasn&rsquo;t started, the questions the class misses, and the wrong answer most of them picked.</p>
<div class="hero-ctas"><a class="btn-chan" href="#">Make a free class</a><a class="btn-ghost" href="#">Open the sample class</a></div>
</div><div class="frame">{img('05-class-home', 'The class page: what needs you today and students to check on')}</div></div></section>

<div class="hwrap">
<section class="sec" style="padding-top:44px"><h2>Every course is <span>ready to assign.</span></h2><p class="sub">Lessons, questions with an explanation for every option, and practice exams, already built.</p>{courses()}</section>

<section class="sec"><h2>Set up in <span>about two minutes.</span></h2><p class="sub">No training, no import.</p>
<div class="steps">
<div class="d5-card"><span class="stepn">1</span><h3>Make a class</h3><p class="d5-mut">Pick the course and set the units in the order you teach them.</p></div>
<div class="d5-card"><span class="stepn">2</span><h3>Students join</h3><p class="d5-mut">With a code or a link, or from Google Classroom, Canvas or Schoology.</p></div>
<div class="d5-card"><span class="stepn">3</span><h3>Assign and watch</h3><p class="d5-mut">Practice, review, exams or free response. Results come in as they work.</p></div>
</div></section>

<section class="sec"><h2>What you&rsquo;ll <span>see.</span></h2>
<div class="row"><div class="txt"><h3>The questions your class misses</h3><p>Each topic&rsquo;s most-missed questions, and the wrong answer most students picked. That&rsquo;s the misconception to teach tomorrow.</p></div>{img('13-one-topic', 'Most-missed questions in 2.3 Plasma Membrane')}</div>
<div class="row flip"><div class="txt"><h3>Who hasn&rsquo;t started</h3><p>Every assignment shows who&rsquo;s done, who&rsquo;s halfway and who hasn&rsquo;t opened it, with a one-click reminder.</p></div>{img('07-one-assignment', 'An assignment: not started, in progress, done')}</div>
<div class="row"><div class="txt"><h3>A gradebook that fills itself</h3><p>Every score lands in one table. Export it, or send grades to Google Classroom.</p></div>{img('11-gradebook', 'The gradebook')}</div>
<div class="row flip"><div class="txt"><h3>Live in class</h3><p>Put a question on the projector. Students answer on their phones and you see the class&rsquo;s answers before you reveal it.</p></div>{img('14b-live-question-up', 'Live mode with a question on screen')}</div>
</section>

<section class="sec"><h2>Works with <span>what you use.</span></h2><div class="chips"><span class="chip">Google Classroom</span><span class="chip">Canvas</span><span class="chip">Schoology</span><span class="chip">Any class with a link</span></div></section>

<section class="sec"><div class="two">{PRICE_CARD}{PRIVACY_CARD}</div></section>
<section class="sec">{faq()}</section>
{END}
</div>
''' + FOOT.format(A=A, script='')
open(OUT + 'a.html', 'w').write(a)

# ---------- B: try it first (light top, big tabbed screenshot, Khan-style) ----------
TABS = [('05-class-home', 'What needs you today', 'The class page tells you who to check on and what to do next.'),
        ('13-one-topic', 'Most-missed questions', 'Each question the class misses, with the wrong answer most of them picked.'),
        ('07-one-assignment', 'Who hasn&rsquo;t started', 'Done, halfway or not started, for every assignment.'),
        ('11-gradebook', 'Gradebook', 'Every score in one table, ready to export or send to Google Classroom.'),
        ('14b-live-question-up', 'Live in class', 'A question on the projector, answers from every phone.')]
b = HEAD.format(title='Mockup B: Try it first', A=A, extra='''
.lx .top{text-align:center;padding:56px 0 26px}
.lx .top .kick{font:800 13px var(--font-ui);letter-spacing:.1em;text-transform:uppercase;color:var(--accent);margin:0 0 14px}
.lx .top h1{font:900 clamp(44px,6vw,80px)/.95 var(--display);letter-spacing:-.05em;margin:0 auto 18px;max-width:14em;color:var(--ink)}
.lx .top h1 span{display:inline;color:var(--accent)}
.lx .top .lede{margin:0 auto 26px;max-width:36em;color:var(--muted);font-size:18px}
.lx .top .hero-ctas{justify-content:center}
.lx .top .btn-chan{background:var(--gold);color:#0B1A33}
.lx .top .btn-ghost{background:var(--white);color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
.lx .top .small{margin:14px 0 0;color:var(--muted);font-size:14.5px}
.lx .viewer{background:var(--bbg);border-radius:28px;padding:22px;margin:8px 0 0}
.lx .viewer .tabs{justify-content:center}
.lx .viewer .tab{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18);color:#fff}
.lx .viewer .tab[aria-selected="true"]{background:var(--gold);border-color:var(--gold);color:#0B1A33}
.lx .viewer .tabcap{color:rgba(255,255,255,.82);text-align:center}
.lx .viewer .pane{display:none}.lx .viewer .pane.on{display:block}
''') + f'''
<div class="hwrap">
<section class="top">
<p class="kick">For teachers &middot; free for 30 days</p>
<h1>Know who&rsquo;s stuck <span>before the test.</span></h1>
<p class="lede">Assign practice, review and exams from 15 ready-made courses. LevlPrep shows you who hasn&rsquo;t started, what the class keeps missing, and why.</p>
<div class="hero-ctas"><a class="btn-chan" href="#">Make a free class</a><a class="btn-ghost" href="#">Click around a sample class</a></div>
<p class="small">No credit card. The sample class needs no account.</p>
</section>
<section class="viewer" aria-label="What you&rsquo;ll see">
<div class="tabs" role="tablist">{''.join(f'<button class="tab" role="tab" type="button" aria-selected="{"true" if i == 0 else "false"}" data-i="{i}">{t}</button>' for i, (_, t, _) in enumerate(TABS))}</div>
{''.join(f'<div class="pane{" on" if i == 0 else ""}">{img(n, t)}<p class="tabcap">{c}</p></div>' for i, (n, t, c) in enumerate(TABS))}
</section>

<section class="sec"><h2>Pick your <span>course.</span></h2><p class="sub">All 15 are built: lessons, questions with an explanation for every option, and practice exams. Click one to see what your students get.</p>{courses()}</section>

<section class="sec"><h2>How it <span>works.</span></h2>
<div class="steps">
<div class="d5-card"><span class="stepn">1</span><h3>Make a class</h3><p class="d5-mut">Choose the course. Put the units in your order.</p></div>
<div class="d5-card"><span class="stepn">2</span><h3>Share the code</h3><p class="d5-mut">Students join in a minute, or straight from Google Classroom, Canvas or Schoology.</p></div>
<div class="d5-card"><span class="stepn">3</span><h3>Teach from the results</h3><p class="d5-mut">See what to reteach, then assign it in one tap.</p></div>
</div></section>

<section class="sec"><div class="two">{PRICE_CARD}{PRIVACY_CARD}</div></section>
<section class="sec">{faq()}</section>
{END}
</div>
''' + FOOT.format(A=A, script='''<script>{const v=document.querySelector('.viewer');v.addEventListener('click',e=>{const t=e.target.closest('.tab');if(!t)return;v.querySelectorAll('.tab').forEach(x=>x.setAttribute('aria-selected',x===t));v.querySelectorAll('.pane').forEach((p,i)=>p.classList.toggle('on',String(i)===t.dataset.i));});}</script>''')
open(OUT + 'b.html', 'w').write(b)

# ---------- C: answer the questions (each section is a teacher's question) ----------
c = HEAD.format(title='Mockup C: Answer the questions', A=A, extra='''
@media(min-width:901px){.lx .band .hwrap{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);padding-bottom:70px}}
@media(max-width:900px){.lx .band .hwrap{grid-template-columns:minmax(0,1fr);padding-bottom:50px}}
.lx .band .mast{font-size:clamp(46px,5.2vw,70px)}
.lx .band .lp-card{color:var(--ink)}
.lx .band .lp-card .ticks li{font-size:15.5px}
.lx .qa{display:grid;grid-template-columns:minmax(0,.75fr) minmax(0,1.25fr);gap:40px;padding:44px 0;border-top:1px solid var(--line)}
.lx .qa:first-of-type{border-top:0}
.lx .qa .q{font:900 clamp(26px,2.6vw,34px)/1.08 var(--display);letter-spacing:-.03em;color:var(--ink);margin:0 0 10px}
.lx .qa .a{color:var(--muted);font-size:16.5px;margin:0}
.lx .qa .big{font:900 22px/1.25 var(--font-ui);color:var(--ink);margin:0}
.lx .aud{display:inline-flex;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:4px;margin:0 0 18px}
.lx .aud span{padding:8px 14px;border-radius:999px;font:800 14px var(--font-ui);color:#fff}
.lx .aud span.on{background:var(--gold);color:#0B1A33}
@media(max-width:900px){.lx .qa{grid-template-columns:minmax(0,1fr);gap:16px}}
''') + f'''
<section class="band"><div class="hwrap"><div>
<div class="aud" aria-label="I teach"><span class="on">I teach AP&reg;</span><span>I teach EMT</span><span>College</span></div>
<h1 class="mast">Homework that tells you <span>what to reteach.</span></h1>
<p class="lede">Ready-made practice and exams for your course. You see exactly where your class is stuck, by student and by question.</p>
<div class="hero-ctas"><a class="btn-chan" href="#">Make a free class</a><a class="btn-ghost" href="#">See a sample class</a></div>
</div>
<div class="lp-card"><span class="lp-pill">In short</span>
<ul class="ticks"><li><b>Free for 30 days</b>, then $5 a student, at most $99 a class</li><li>15 courses, already built</li><li>Set up in about two minutes</li><li>Works with Google Classroom, Canvas and Schoology</li><li>No ads, no selling student data</li></ul></div>
</div></section>

<div class="hwrap">
<section class="qa" style="margin-top:20px"><div><p class="q">Is my course on it?</p><p class="a">AP&reg;, EMT and college science. Each has lessons, questions with an explanation for every option, and practice exams.</p></div><div>{chips()}</div></section>
<section class="qa"><div><p class="q">What will I actually see?</p><p class="a">The questions your class misses most, and the wrong answer most of them picked. That&rsquo;s tomorrow&rsquo;s lesson.</p></div><div>{img('13-one-topic', 'Most-missed questions')}</div></section>
<section class="qa"><div><p class="q">Will I know who did the work?</p><p class="a">Every assignment shows who&rsquo;s done, halfway or hasn&rsquo;t started. Remind the ones who haven&rsquo;t in one click.</p></div><div>{img('07-one-assignment', 'An assignment: not started, in progress, done')}</div></section>
<section class="qa"><div><p class="q">Does it save me grading?</p><p class="a">Multiple-choice work grades itself into one gradebook. Export it or send it to Google Classroom. Free response you score with the rubric.</p></div><div>{img('11-gradebook', 'The gradebook')}</div></section>
<section class="qa"><div><p class="q">How long does setup take?</p><p class="a">About two minutes.</p></div><div><p class="big">1. Make a class and pick the course.<br>2. Share the code, or post it to Google Classroom.<br>3. Assign your first practice.</p></div></section>
<section class="qa"><div><p class="q">What does it cost?</p><p class="a">You pay only after the trial, once you know it works.</p></div><div>{PRICE_CARD}</div></section>
<section class="qa"><div><p class="q">Is it safe for my students?</p><p class="a">Made for school rules from the start.</p></div><div>{PRIVACY_CARD}</div></section>
<section class="sec">{faq()}</section>
{END}
</div>
''' + FOOT.format(A=A, script='')
open(OUT + 'c.html', 'w').write(c)
print('ok')

# ---------- B2: B on the dark band, with C's "in short" line ----------
b2 = HEAD.format(title='Teacher landing: B with a dark top', A=A, extra='''
.lx .band .hwrap{display:block;text-align:center;padding-top:56px;padding-bottom:230px}
.lx .band .issue{justify-content:center}
.lx .band .issue i{flex:0 0 60px}
.lx .band h1.mast{font-size:clamp(46px,6.4vw,84px);max-width:13em;margin:0 auto}
.lx .band h1.mast span{display:block}
.lx .band .lede{margin:22px auto 26px;max-width:36em;font-size:18px}
.lx .band .hero-ctas{justify-content:center}
.lx .short{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 22px;list-style:none;padding:0;margin:24px auto 0;max-width:62em}
.lx .short li{position:relative;padding-left:24px;color:rgba(255,255,255,.86);font:700 15px var(--font-ui)}
.lx .short li::before{content:"";position:absolute;left:2px;top:6px;width:12px;height:7px;border-left:3px solid var(--bac);border-bottom:3px solid var(--bac);transform:rotate(-45deg)}
.lx .viewer{position:relative;z-index:3;margin:-190px 0 0;background:var(--white);border:1px solid var(--line);border-radius:28px;padding:22px;box-shadow:0 40px 80px -40px rgba(11,26,51,.6)}
.lx .viewer .tabs{justify-content:center}
.lx .viewer .tab[aria-selected="true"]{background:var(--gold);border-color:var(--gold);color:#0B1A33}
.lx .viewer .tabcap{text-align:center}
.lx .viewer .pane{display:none}.lx .viewer .pane.on{display:block}
@media(max-width:600px){.lx .band .hwrap{padding-bottom:150px}.lx .viewer{margin-top:-120px;padding:14px}.lx .band .hero-ctas .btn-ghost{display:inline-block}
.lx .short{flex-direction:column;align-items:flex-start;max-width:22em;text-align:left}
.lx .viewer .tabs{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;scroll-snap-type:x mandatory;padding-bottom:4px}.lx .viewer .tab{flex:none;scroll-snap-align:start}}
''') + f'''
<section class="band"><div class="hwrap">
<p class="issue"><i></i> LevlPrep for teachers <i></i></p>
<h1 class="mast">Know who&rsquo;s stuck <span>before the test.</span></h1>
<p class="lede">Assign practice, review and exams from 15 ready-made courses. LevlPrep shows you who hasn&rsquo;t started, what the class keeps missing, and why.</p>
<div class="hero-ctas"><a class="btn-chan" href="#">Make a free class</a><a class="btn-ghost" href="#">Click around a sample class</a></div>
<ul class="short"><li>Free for 30 days, then $5 a student (at most $99 a class)</li><li>15 courses, already built</li><li>Works with Google Classroom</li><li>No ads, no selling student data</li></ul>
</div></section>
<div class="hwrap">
<section class="viewer" aria-label="What you&rsquo;ll see">
<div class="tabs" role="tablist">{''.join(f'<button class="tab" role="tab" type="button" aria-selected="{"true" if i == 0 else "false"}" data-i="{i}">{t}</button>' for i, (_, t, _) in enumerate(TABS))}</div>
{''.join(f'<div class="pane{" on" if i == 0 else ""}">{img(n, t)}<p class="tabcap">{c}</p></div>' for i, (n, t, c) in enumerate(TABS))}
</section>

<section class="sec"><h2>Pick your <span>course.</span></h2><p class="sub">All 15 are built: lessons, questions with an explanation for every option, and practice exams. Click one to see what your students get.</p>{courses()}</section>

<section class="sec"><h2>How it <span>works.</span></h2>
<div class="steps">
<div class="d5-card"><span class="stepn">1</span><h3>Make a class</h3><p class="d5-mut">Choose the course. Put the units in your order.</p></div>
<div class="d5-card"><span class="stepn">2</span><h3>Share the code</h3><p class="d5-mut">Students join in a minute, or straight from Google Classroom.</p></div>
<div class="d5-card"><span class="stepn">3</span><h3>Teach from the results</h3><p class="d5-mut">See what to reteach, then assign it in one tap.</p></div>
</div></section>

<section class="sec"><div class="two">{PRICE_CARD}{PRIVACY_CARD}</div></section>
<section class="sec">{faq()}</section>
{END}
</div>
''' + FOOT.format(A=A, script='''<script>{const v=document.querySelector('.viewer');v.addEventListener('click',e=>{const t=e.target.closest('.tab');if(!t)return;v.querySelectorAll('.tab').forEach(x=>x.setAttribute('aria-selected',x===t));v.querySelectorAll('.pane').forEach((p,i)=>p.classList.toggle('on',String(i)===t.dataset.i));});}</script>''')
open(OUT + 'b2.html', 'w').write(b2)
print('b2')
