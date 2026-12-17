"""Open from your LMS (teach/lti.html), round 1 (owner 2026-12-02). The page Canvas or Schoology opens, often inside a frame.
Teacher adding work, questions: am I signed in as me; which class and assignment; what do students get, graded or not;
what happens next. Student opening work: am I in the right place; the one thing to do; why, and what after.
Everything the live page does stays (lti.js: sign in, pick class + assignment, Add it, no class yet, join first, errors,
new-tab link when framed, outside an LMS). A: list of assignments. B: two steps. C: today's two menus with a preview.
Shared screens (sign in, join first, errors) are the same in all three."""
import re
OUT = '/home/claude/testaolivier10-del.github.io/teach/_mock/'
SRC = open('/home/claude/testaolivier10-del.github.io/teach/lti.html').read().replace('href="../', 'href="../../').replace('src="../', 'src="../../')
SRC = re.sub(r'<script src="../../assets/class/(class-model|lti)\.js" defer></script>', '', SRC)

CSS = '''
.m34{max-width:720px;margin:0 auto;padding:28px 16px 50px;font-family:var(--font-ui,system-ui)}
.m34 *{min-width:0}
.m34 .who{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font:700 14px/1.4 var(--font-ui,system-ui);color:#5B6678;margin:0 0 14px}
.m34 .who b{color:#0B1A33}.m34 .who u{color:#0B1A33;font-weight:800}
.m34 .cd{background:#fff;border:1.5px solid #E3E8EF;border-radius:18px;padding:22px}
.m34 .kk{font:800 12.5px var(--font-ui,system-ui);letter-spacing:.06em;text-transform:uppercase;color:#5B6678;margin:0 0 4px}
.m34 h1{font:900 28px/1.15 var(--display,system-ui);color:#0B1A33;margin:0 0 8px}
.m34 .s{font:700 15px/1.5 var(--font-ui,system-ui);color:#5B6678;margin:0 0 14px}
.m34 .pills{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.m34 .pills span{font:800 14.5px var(--font-ui,system-ui);padding:9px 16px;border-radius:999px;border:1.5px solid #CFD6E0;color:#0B1A33;background:#fff}
.m34 .pills span.on{background:#0B1A33;border-color:#0B1A33;color:#fff}
.m34 .ar{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:12px;align-items:center;padding:13px 14px;border:1.5px solid #E3E8EF;border-radius:14px;margin:0 0 8px;background:#fff}
.m34 .ar.on{border:2px solid #0B1A33;background:#F6F8FB}
.m34 .ar .rd{width:20px;height:20px;border-radius:50%;border:2px solid #9AA5B4}
.m34 .ar.on .rd{border:6px solid #0B1A33}
.m34 .ar b{display:block;font:800 16px/1.3 var(--font-ui,system-ui);color:#0B1A33}
.m34 .ar small{display:block;font:700 13.5px/1.4 var(--font-ui,system-ui);color:#5B6678}
.m34 .tg{font:800 12px var(--font-ui,system-ui);border-radius:999px;padding:3px 10px;white-space:nowrap}
.m34 .tg.req{background:#E3F4EA;color:#1F6B3A}.m34 .tg.opt{background:#F1F4F8;color:#5B6678}
.m34 .bar{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#fff;border-top:1.5px solid #E3E8EF;padding:14px 0 0;margin:14px 0 0}
.m34 .bar p{margin:0;font:700 14px/1.45 var(--font-ui,system-ui);color:#5B6678;flex:1 1 300px}.m34 .bar p b{color:#0B1A33}
.m34 .bt{display:inline-flex;align-items:center;justify-content:center;font:800 15.5px var(--font-ui,system-ui);border-radius:12px;padding:12px 20px;border:1.5px solid #CFD6E0;background:#fff;color:#0B1A33;white-space:nowrap}
.m34 .bt.pri{background:#F5C842;border-color:#F5C842}
.m34 .bts{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 0}
.m34 .sm{font:700 13.5px/1.45 var(--font-ui,system-ui);color:#5B6678;margin:14px 0 0}.m34 .sm u{color:#0B1A33;font-weight:800}
.m34 .stp{display:flex;gap:6px;margin:0 0 12px}.m34 .stp i{flex:1;height:6px;border-radius:99px;background:#E3E8EF}.m34 .stp i.on{background:#0B1A33}
.m34 .chosen{display:flex;justify-content:space-between;gap:10px;align-items:center;background:#F6F8FB;border-radius:12px;padding:10px 14px;margin:0 0 14px;font:700 14.5px var(--font-ui,system-ui);color:#0B1A33}
.m34 .chosen u{font-weight:800}
.m34 .det{border-top:1px solid #E3E8EF;margin:10px 0 0;padding:10px 0 0;grid-column:2/4;font:700 14px/1.55 var(--font-ui,system-ui);color:#0B1A33}
.m34 .det div{display:flex;gap:8px}.m34 .det div span:first-child{color:#5B6678;min-width:84px}
.m34 .fl{display:block;font:800 14px var(--font-ui,system-ui);color:#0B1A33;margin:0 0 6px}
.m34 .sel{display:flex;justify-content:space-between;align-items:center;font:700 15.5px var(--font-ui,system-ui);color:#0B1A33;border:1.5px solid #CFD6E0;border-radius:12px;padding:12px 14px;margin:0 0 14px;background:#fff}
.m34 .pv{background:#F6F8FB;border-radius:14px;padding:14px 16px;margin:0 0 4px}
.m34 .pv b{font:800 16px var(--font-ui,system-ui);color:#0B1A33}
.m34 .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.m34 .lab{font:800 12.5px var(--font-ui,system-ui);letter-spacing:.05em;text-transform:uppercase;color:#8A6300;margin:0 0 6px}
.m34 .ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font:900 22px var(--display,system-ui);margin:0 0 12px}
@media(max-width:720px){.m34 .grid{grid-template-columns:minmax(0,1fr)}.m34 h1{font-size:24px}.m34 .ar{grid-template-columns:22px minmax(0,1fr)}.m34 .ar .tg{grid-column:2}.m34 .det{grid-column:1/3}}
'''


def page(name, body, wide=False):
    s = SRC.replace('</head>', f'<style>{CSS}</style></head>', 1)
    s = re.sub(r'<div class="lv-narrow" id="ltApp".*?</div>', f'<div class="m34"{" style=max-width:1060px" if wide else ""}>{body}</div>', s, count=1, flags=re.S)
    s = s.replace('</style></head>', '#site-header .site-header__inner>*:not(.site-header__brand-row),#site-header button,#site-header [class*=signin],#site-header [class*=auth],footer,.xsection{display:none!important}.m34 .ar .tg{justify-self:start}</style></head>', 1)
    open(OUT + name + '.html', 'w').write(s)


WHO = '<div class="who"><span>Signed in as <b>Ms. Rivera</b> &middot; rivera@lincoln.edu</span><u>Not you? Switch</u></div>'
AS = [  # title, kind line, due, required
    ('Unit 2 practice: Membrane transport', 'Practice &middot; 20 questions', 'Due Fri, Dec 5', True),
    ('Master Unit 2', 'Mastery &middot; to 80% on each topic', 'Due Fri, Dec 12', True),
    ('Unit 2 test: Cell Structure and Function', 'Unit test &middot; 45 min', 'Due Mon, Dec 15', True),
    ('Free response: Osmosis lab', 'Free response', 'Due Thu, Dec 18', False),
    ('Cholesterol reteach', 'Practice &middot; 10 questions', 'No due date', False),
]
SEL = 0


def tag(r): return '<span class="tg req">Required</span>' if r else '<span class="tg opt">Optional</span>'


def gb(t, r):
    return ('<b>Required:</b> you send scores out of 100 from its page in LevlPrep, for students who open it from Canvas.' if r else '<b>Optional:</b> LevlPrep won&rsquo;t send scores for it.')


NEWTAB = '<p class="sm">Inside Canvas, sign-in sometimes doesn&rsquo;t stick. <u>Open in a new tab</u></p>'

# ---------- A: one list
rows = ''.join(f'<div class="ar{" on" if i == SEL else ""}"><span class="rd"></span><div><b>{t}</b><small>{k} &middot; {d}</small></div>{tag(r)}</div>' for i, (t, k, d, r) in enumerate(AS))
A = (WHO + '<div class="cd"><p class="kk">Add to Canvas</p><h1>Which assignment?</h1>'
     '<div class="pills"><span class="on">Period 3 &middot; AP&reg; Biology</span><span>Period 5 &middot; AP&reg; Biology</span></div>' + rows
     + f'<div class="bar"><p>{gb(AS[SEL][0], AS[SEL][3])}</p><span class="bt pri">Add it</span></div>'
     '<p class="sm">Then set the due date and press Save in Canvas.</p></div>')
page('t1-a', A)

# ---------- B: two steps
B = (WHO + '<div class="cd"><div class="stp"><i class="on"></i><i class="on"></i></div><p class="kk">Add to Canvas &middot; step 2 of 2</p><h1>Which assignment?</h1>'
     '<div class="chosen"><span>Period 3 &middot; AP&reg; Biology</span><u>Change class</u></div>'
     + ''.join(f'<div class="ar{" on" if i == SEL else ""}"><span class="rd"></span><div><b>{t}</b><small>{k} &middot; {d}</small></div>{tag(r)}'
               + ('<div class="det"><div><span>Students get</span><span>20 questions on Unit 2, Membrane transport</span></div>'
                  '<div><span>Scores</span><span>Out of 100. You send them from LevlPrep, for students who open it from Canvas.</span></div>'
                  '<div><span>Due</span><span>Fri, Dec 5. Set the same date in Canvas.</span></div></div>' if i == SEL else '') + '</div>'
               for i, (t, k, d, r) in enumerate(AS))
     + '<div class="bar"><p>Then press Save in Canvas.</p><span class="bt">Back</span><span class="bt pri">Add it</span></div></div>')
page('t1-b', B)
B1 = (WHO + '<div class="cd"><div class="stp"><i class="on"></i><i></i></div><p class="kk">Add to Canvas &middot; step 1 of 2</p><h1>Which class?</h1>'
      '<div class="ar on"><span class="rd"></span><div><b>Period 3</b><small>AP&reg; Biology &middot; 18 students &middot; 5 assignments</small></div><span></span></div>'
      '<div class="ar"><span class="rd"></span><div><b>Period 5</b><small>AP&reg; Biology &middot; 24 students &middot; 4 assignments</small></div><span></span></div>'
      '<div class="bar"><p></p><span class="bt pri">Next</span></div></div>')
page('t1-b1', B1)

# ---------- C: today's two menus, with a preview
C = (WHO + '<div class="cd"><p class="kk">Add to Canvas</p><h1>Which assignment?</h1>'
     '<label class="fl">Class</label><div class="sel"><span>Period 3 &middot; AP&reg; Biology</span><span>&#9662;</span></div>'
     f'<label class="fl">Assignment</label><div class="sel"><span>{AS[0][0]}</span><span>&#9662;</span></div>'
     f'<div class="pv"><p class="kk" style="margin:0 0 6px">What students get</p><b>{AS[0][0]}</b>'
     f'<p class="s" style="margin:4px 0 8px">{AS[0][1]} &middot; {AS[0][2]}</p>{tag(True)}'
     '<p class="s" style="margin:10px 0 0">You send scores out of 100 from its page in LevlPrep, for students who open it from Canvas.</p></div>'
     '<div class="bar"><p>Then set the due date and press Save in Canvas.</p><span class="bt pri">Add it</span></div></div>')
page('t1-c', C)


# ---------- screens the same in all three
NT = '<p class="sm">Sign-in not sticking inside Canvas? <u>Open in a new tab</u></p>'
EMPTY = 1


def scr(label, ic, icbg, kk, h, s, btns, extra=''):
    return (f'<div><p class="lab">{label}</p><div class="cd"><div class="ic" style="background:{icbg}">{ic}</div><p class="kk">{kk}</p><h1 style="font-size:24px">{h}</h1>'
            f'<p class="s">{s}</p><div class="bts">{btns}</div>{extra}</div></div>')


SH = ('<div class="grid">'
      + scr('Teacher, not signed in', '&#9998;', '#FFF3CF', 'LevlPrep', 'Sign in to add LevlPrep work',
            'Use the LevlPrep account your classes are on.', '<span class="bt pri">Sign in</span>', NT)
      + scr('Teacher with no class yet', '+', '#E3F4EA', 'One step first', 'Make a LevlPrep class',
            'You need a LevlPrep class with an assignment in it. Then start again from Canvas.', '<span class="bt pri">Open the teacher pages</span>')
      + scr('Student, not signed in', '&#9654;', '#E8EEF7', 'LevlPrep', 'Sign in to open your assignment',
            'Use the LevlPrep account you use for this class.', '<span class="bt pri">Sign in</span>', NT)
      + scr('Student not in the class yet', '&#10003;', '#E3F4EA', 'One step first', 'Join your teacher&rsquo;s class',
            'Your work reaches your teacher once you are in the class. The join page shows what your teacher will see.', '<span class="bt pri">Join the class</span>',
            '<p class="sm">Then open the assignment from Canvas again.</p>')
      + scr('Something went wrong', '!', '#FBE0DA', 'LevlPrep', 'That didn&rsquo;t work',
            'The reason from LevlPrep shows here, for example: this link has expired.', '', '<p class="sm">Close this and open it from Canvas again. ' + NT[14:-4] + '</p><p class="sm">Still stuck? Email hello@levlprep.com.</p>')
      + scr('Opened outside Canvas or Schoology', '?', '#F1F4F8', 'LevlPrep', 'Open this from Canvas or Schoology',
            'This page is where your LMS sends you. School admins: <u>setup guide</u>.', '')
      + scr('Teacher: a class with no assignments', '&#9776;', '#FFF3CF', 'Add to Canvas', 'No assignments in Period 5 yet', 'Pick another class, or make an assignment first.', '<span class="bt pri">Make an assignment</span>')
      + scr('Teacher after pressing Add it', '&#8635;', '#E8EEF7', 'Add to Canvas', 'Sending it to Canvas&hellip;', 'The button waits until Canvas takes it. Then press Save in Canvas.', '')
      + '</div>')
page('t1-s', SH, wide=True)
