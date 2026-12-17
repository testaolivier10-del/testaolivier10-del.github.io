"""Canvas and Schoology setup (teach/lms.html), round 1 (owner 2026-12-02).
Reader: the school's LMS admin (or a teacher who must pass it on). Their questions, in order:
1. Is this for me, and what do teachers get?  2. What do I do in my LMS, with each value where I need it?
3. How do I give LevlPrep the IDs, and how do I know it worked?  (Then: what data is shared.)
Everything on the live page stays; only the order and the wording change. A: checklist. B: steps with a form beside.
C: one step at a time."""
import re
OUT = '/home/claude/testaolivier10-del.github.io/teach/_mock/'
SRC = open('/home/claude/testaolivier10-del.github.io/teach/lms.html').read().replace('href="../', 'href="../../').replace('src="../', 'src="../../')
SRC = re.sub(r'<script src="../../assets/class/lms.js" defer></script>', '', SRC)
API = 'https://api.levlprep.com/lti/'

CSS = '''
.m33{max-width:880px;margin:0 auto;padding:0 16px 60px}
.m33 *{min-width:0}
.m33 .na{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fff;border:1.5px solid #E3E8EF;border-radius:14px;padding:12px 16px;margin:0 0 16px;font:700 15px/1.4 var(--font-ui,system-ui);color:#0B1A33}
.m33 .na span{flex:1 1 260px}
.m33 .b9{display:inline-flex;align-items:center;gap:6px;font:800 14px var(--font-ui,system-ui);border:1.5px solid #CFD6E0;border-radius:10px;padding:8px 14px;background:#fff;color:#0B1A33;white-space:nowrap}
.m33 .b9.pri{background:#0B1A33;border-color:#0B1A33;color:#fff}
.m33 .gets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 20px}
.m33 .gets div{background:#fff;border:1.5px solid #E3E8EF;border-radius:14px;padding:14px 16px;font:700 14.5px/1.45 var(--font-ui,system-ui);color:#5B6678}
.m33 .gets b{display:block;font:900 16px/1.25 var(--display,system-ui);color:#0B1A33;margin:0 0 4px}
.m33 .pick{display:flex;gap:8px;margin:6px 0 16px}
.m33 .pick span{font:800 15px var(--font-ui,system-ui);padding:10px 20px;border-radius:999px;border:1.5px solid #CFD6E0;background:#fff;color:#0B1A33}
.m33 .pick span.on{background:#0B1A33;border-color:#0B1A33;color:#fff}
.m33 h2.h9{font:900 24px/1.15 var(--display,system-ui);color:#0B1A33;margin:26px 0 6px}
.m33 .s9{font:700 14.5px/1.45 var(--font-ui,system-ui);color:#5B6678;margin:0 0 14px}
.m33 .st{display:grid;grid-template-columns:40px minmax(0,1fr);gap:14px;background:#fff;border:1.5px solid #E3E8EF;border-radius:16px;padding:18px 18px;margin:0 0 12px}
.m33 .st .n{width:34px;height:34px;border-radius:50%;background:#0B1A33;color:#fff;display:grid;place-items:center;font:900 16px var(--display,system-ui)}
.m33 .st h3{font:900 18px/1.25 var(--display,system-ui);color:#0B1A33;margin:4px 0 6px}
.m33 .st p,.m33 .st li{font:700 15px/1.5 var(--font-ui,system-ui);color:#0B1A33;margin:0 0 8px}
.m33 .st ol{margin:0 0 6px;padding-left:20px}
.m33 .path{font:800 14.5px var(--font-ui,system-ui);background:#F1F4F8;border-radius:8px;padding:2px 8px;white-space:normal}
.m33 .cp{display:grid;grid-template-columns:150px minmax(0,1fr) auto;gap:10px;align-items:center;margin:8px 0}
.m33 .cp label{font:800 13.5px/1.3 var(--font-ui,system-ui);color:#5B6678}
.m33 .cp code{font:700 13.5px/1.3 ui-monospace,Menlo,monospace;background:#F6F8FB;border:1.5px solid #E3E8EF;border-radius:8px;padding:9px 10px;color:#0B1A33;overflow-wrap:break-word}
.m33 .tip{font:700 13.5px/1.45 var(--font-ui,system-ui);color:#6B4E00;background:#FFF8E1;border-radius:10px;padding:8px 12px;margin:8px 0 0}
.m33 .fm label{display:block;font:800 14px var(--font-ui,system-ui);color:#0B1A33;margin:12px 0 5px}
.m33 .fm label small{font-weight:700;color:#5B6678}
.m33 .fm .in{display:block;width:100%;font:700 15px ui-monospace,Menlo,monospace;color:#9AA5B4;border:1.5px solid #CFD6E0;border-radius:10px;padding:10px 12px;background:#fff}
.m33 .fm .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:16px 0 0}
.m33 .fm .more{font:800 14px var(--font-ui,system-ui);color:#0B1A33;margin:14px 0 0}
.m33 .stat{display:flex;gap:10px;align-items:center;font:700 14px/1.4 var(--font-ui,system-ui);color:#5B6678}
.m33 .dot{width:10px;height:10px;border-radius:50%;background:#9AA5B4;flex:0 0 auto}
.m33 details{background:#fff;border:1.5px solid #E3E8EF;border-radius:14px;padding:4px 18px;margin:0 0 10px}
.m33 summary{font:800 16px var(--font-ui,system-ui);color:#0B1A33;padding:12px 0;cursor:pointer}
.m33 details p,.m33 details li{font:700 14.5px/1.5 var(--font-ui,system-ui);color:#5B6678}
.m33 details[open] summary{border-bottom:1px solid #EEF1F5;margin-bottom:8px}
.m33 table.td9{width:100%;border-collapse:collapse;font:700 14px/1.4 var(--font-ui,system-ui)}
.m33 table.td9 td{padding:8px 6px;border-bottom:1px solid #EEF1F5;vertical-align:top;color:#0B1A33}
.m33 table.td9 td:first-child{color:#5B6678;width:34%}
.m33 table.td9 code{font:700 13px ui-monospace,Menlo,monospace;overflow-wrap:anywhere}
.m33 .two{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:18px;align-items:start}
.m33 .side{position:sticky;top:16px;background:#fff;border:2px solid #0B1A33;border-radius:18px;padding:18px}
.m33 .side h3{font:900 19px var(--display,system-ui);margin:0 0 4px;color:#0B1A33}
.m33 .prog{display:flex;gap:6px;margin:0 0 6px}.m33 .prog i{flex:1;height:6px;border-radius:99px;background:#E3E8EF}.m33 .prog i.on{background:#0B1A33}
.m33 .pk{font:800 13px var(--font-ui,system-ui);color:#5B6678;margin:0 0 14px}
.m33 .done{background:#fff;border:2px solid #2E8B57;border-radius:18px;padding:22px}
.m33 .done h2{font:900 24px var(--display,system-ui);margin:0 0 6px;color:#0B1A33}
.m33 .tl{list-style:none;padding:0;margin:14px 0 0}
.m33 .tl li{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;font:700 15px/1.45 var(--font-ui,system-ui);color:#0B1A33;margin:0 0 10px}
.m33 .tl li i{width:16px;height:16px;border-radius:50%;margin-top:3px;background:#E3E8EF}.m33 .tl li i.ok{background:#2E8B57}.m33 .tl li i.wait{background:#E0A526}
.m33 .tl li small{display:block;color:#5B6678;font-size:13.5px}
@media(max-width:760px){.m33 .gets{grid-template-columns:minmax(0,1fr)}.m33 .cp{grid-template-columns:minmax(0,1fr) auto}.m33 .cp label{grid-column:1/3}
.m33 .st{grid-template-columns:minmax(0,1fr);gap:8px;padding:16px}.m33 .two{grid-template-columns:minmax(0,1fr)}.m33 .side{position:static}}
'''

HERO_T = 'Connect Canvas or Schoology'
HERO_S = 'LTI 1.3 with deep linking and grade passback. A one-time setup for your school&rsquo;s LMS admin.'


def page(name, body):
    s = re.sub(r'<h1[^>]*>.*?</h1>', f'<h1 class="sp-title">{HERO_T}</h1>', SRC, count=1, flags=re.S)
    s = re.sub(r'<p class="hand">.*?</p>', f'<p class="hand">{HERO_S}</p>', s, count=1, flags=re.S)
    a = s.index('<div class="lv-narrow lvp-wide lvp-prose">')
    b = s.index('</div>\n', s.index('</form>')) if False else None
    m = re.search(r'<div class="lv-narrow lvp-wide lvp-prose">.*?(?=<footer|</main>|\n</div>\s*<footer)', s, flags=re.S)
    s = s[:m.start()] + f'<div class="m33">{body}</div>' + s[m.end():]
    s = s.replace('</head>', f'<style>{CSS}</style></head>', 1)
    open(OUT + name + '.html', 'w').write(s)


def W(v): return v.replace('://', '://<wbr>').replace('/', '/<wbr>').replace('://<wbr>/<wbr>', '://<wbr>')


def cp(label, val):
    return f'<div class="cp"><label>{label}</label><code>{W(val)}</code><span class="b9">Copy</span></div>'


NA = ('<div class="na"><span><b>Not the LMS admin?</b> Send them this page. They need admin rights in Canvas, or developer access in Schoology.</span>'
      '<span class="b9" style="flex:0 0 auto">Copy the link</span><span class="b9" style="flex:0 0 auto">Email it</span></div>')
GETS = ('<div class="gets"><div><b>Pick it in an assignment</b>A teacher adds LevlPrep to an LMS assignment, signs in to LevlPrep and chooses one of their assignments.</div>'
        '<div><b>Students open it from the LMS</b>They sign in to LevlPrep once and land on that assignment. A student not in the class yet joins it first.</div>'
        '<div><b>Scores to the gradebook</b>Required assignments get a gradebook column. The teacher sends scores; nothing goes automatically.</div></div>')
PICK = '<div class="pick"><span class="on">Canvas</span><span>Schoology</span></div>'

CANVAS = [
    ('Create the key', f'<p>In Canvas go to <span class="path">Admin &rsaquo; Developer Keys &rsaquo; + Developer Key &rsaquo; + LTI Key</span>. Set Method to <b>Enter URL</b>, paste both, then Save.</p>'
     + cp('JSON URL', API + 'config.json') + cp('Redirect URIs', API + 'launch')),
    ('Turn it on and copy the Client ID', '<p>Switch the new key <b>On</b>. The Client ID is the number in its Details column.</p>'
     '<p class="tip">Copy the short number shown, not the longer one under Show Key.</p>'),
    ('Install it and copy the Deployment ID', '<p>Go to <span class="path">Admin &rsaquo; Settings &rsaquo; Apps &rsaquo; View App Configurations &rsaquo; + App</span>, choose <b>By Client ID</b>, paste it and install.</p>'
     '<p>Open the installed app&rsquo;s settings and copy its <b>Deployment ID</b>.</p>'),
]

FORM = ('<div class="fm"><label>Name for your records</label><span class="in">Lincoln High Canvas</span><label>Your Canvas address</label><span class="in">yourschool.instructure.com or canvas.yourschool.edu</span>'
        '<label>Client ID</label><span class="in">From step 2</span><label>Deployment ID</label><span class="in">From step 3</span>'
        '<p class="more">&#9656; Test or beta Canvas, or change the issuer and other addresses</p>'
        '<div class="row"><span class="b9 pri">Save</span><span class="stat"><span class="dot"></span>Saving needs a LevlPrep sign-in.</span></div></div>')
AFTER = ('<p class="s9" style="margin:10px 0 0">LevlPrep turns this on school by school while it is new. After you save, LevlPrep checks it, usually within two school days, and launches start working then. '
         'Only the account that saved it can change it, and a change is checked again. Add another deployment of the same key the same way. '
         'If saving says it is not turned on for your school yet, email hello@levlprep.com with your school&rsquo;s name.</p>')

EXTRAS = (f'<details><summary>What the LMS and LevlPrep share</summary><ul>'
          '<li><b>From the LMS, at each launch:</b> the person&rsquo;s LMS user id and role, the course id and title, and for graded links the gradebook column&rsquo;s address. LevlPrep keeps the user id and column address for a student who signs in; the rest is used for that launch only.</li>'
          '<li><b>From LevlPrep:</b> the assignment link a teacher picked, and the scores the teacher chooses to send, only to that course&rsquo;s gradebook, on your LMS&rsquo;s own address.</li>'
          '<li>LevlPrep needs the LMS user id and a first name, never an email address. Leaving the class or deleting the account deletes the stored LMS id. <u>More on student data privacy</u></li></ul></details>'
          '<details><summary>Students keep being asked to sign in?</summary><p>Some LMSs show tools inside a frame, where browsers may not remember a sign-in. Set the tool to open in a new tab; LevlPrep also offers a new-tab link.</p></details>'
          f'<details><summary>All the tool&rsquo;s details</summary><table class="td9">'
          f'<tr><td>LTI version</td><td>1.3 (Deep Linking 2.0, Assignment and Grade Services 2.0)</td></tr>'
          f'<tr><td>Login (OIDC initiation) URL</td><td><code>{W(API)}login</code></td></tr><tr><td>Redirect / target link URI</td><td><code>{W(API)}launch</code></td></tr>'
          f'<tr><td>Public keyset (JWKS) URL</td><td><code>{W(API)}jwks</code></td></tr><tr><td>Canvas JSON configuration URL</td><td><code>{W(API)}config.json</code></td></tr>'
          '<tr><td>Placements</td><td>Assignment selection and link selection (Deep Linking request)</td></tr>'
          '<tr><td>Scopes</td><td>Score (<code>lti-ags/scope/score</code>) and line item read only</td></tr><tr><td>Privacy level</td><td>Name only: the LMS user id and a first name, never an email address</td></tr></table></details>'
          '<p class="s9" style="margin-top:14px">Problems? Email <b>hello@levlprep.com</b> with your school&rsquo;s name.</p>')


def step(i, t, b):
    return f'<div class="st"><span class="n">{i}</span><div><h3>{t}</h3>{b}</div></div>'


# ---------- A: checklist
A = (NA + '<h2 class="h9" style="margin-top:4px">What teachers get</h2>' + GETS
     + '<h2 class="h9">Set it up</h2><p class="s9">Pick your LMS. Each step has what you need to paste.</p>' + PICK
     + ''.join(step(i + 1, t, b) for i, (t, b) in enumerate(CANVAS))
     + step(4, 'Register with LevlPrep', FORM + AFTER)
     + '<h2 class="h9">Good to know</h2>' + EXTRAS)
page('l1-a', A)

# ---------- B: steps with the form beside
SIDE = ('<aside class="side"><h3>Send LevlPrep your IDs</h3>' + FORM
        + AFTER + '</aside>')
B = (NA + '<h2 class="h9" style="margin-top:4px">What teachers get</h2>' + GETS + PICK
     + '<div class="two"><div>' + ''.join(step(i + 1, t, b) for i, (t, b) in enumerate(CANVAS))
     + '<h2 class="h9">Good to know</h2>' + EXTRAS + '</div>' + SIDE + '</div>')
page('l1-b', B)


# ---------- C: one step at a time
def wiz(k, t, b, nxt='Next'):
    return ('<div class="side" style="position:static;max-width:640px;margin:0 auto">'
            '<div class="prog">' + ''.join(f'<i class="{"on" if i <= k else ""}"></i>' for i in range(4)) + '</div>'
            f'<p class="pk">Canvas &middot; step {k + 1} of 4 &middot; <span style="text-decoration:underline">switch to Schoology</span></p>'
            f'<h3 style="font-size:22px;margin:0 0 10px">{t}</h3>{b}'
            f'<div style="display:flex;justify-content:space-between;margin:18px 0 0"><span class="b9">Back</span><span class="b9 pri">{nxt}</span></div></div>')


C1 = (NA + '<h2 class="h9" style="margin-top:4px">What teachers get</h2>' + GETS + wiz(0, CANVAS[0][0], CANVAS[0][1]) + '<div style="max-width:640px;margin:18px auto 0">' + EXTRAS + '</div>')
page('l1-c', C1)
DONE = ('<div class="done" style="max-width:640px;margin:0 auto"><h2>Saved. LevlPrep is checking it.</h2>'
        '<p class="s9" style="margin:0">Lincoln High Canvas &middot; Client ID 10000000000123 &middot; Deployment ID 1:8865aa05b4b79b64</p>'
        '<ul class="tl"><li><i class="ok"></i><div>Registered with LevlPrep</div></li>'
        '<li><i class="wait"></i><div>LevlPrep checks it<small>Usually within two school days. Come back to this page to see when it is done.</small></div></li>'
        '<li><i></i><div>Teachers can add LevlPrep to assignments</div></li></ul>'
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 0"><span class="b9">Change the IDs</span><span class="b9">Add another deployment</span></div></div>'
        '<div style="max-width:640px;margin:18px auto 0">' + EXTRAS + '</div>')
page('l1-c2', DONE)

SCH = [
    ('Get permission to build apps', '<p>In an enterprise Schoology, a System Administrator grants <b>Schoology Apps: Develop apps</b>. Otherwise, request developer access from Schoology.</p>'),
    ('Make the app', '<p>At <span class="path">app.schoology.com/apps/publisher</span> press <b>Add App</b> and make an <b>LTI 1.3</b> app. Paste these, then turn on Deep Linking and Assignment and Grade Services.</p>'
     + cp('Login URL', API + 'login') + cp('Redirect URL', API + 'launch') + cp('Keyset URL', API + 'jwks')
     + '<p class="tip">Schoology renames menus more often than Canvas. If a field is named differently, these values are what matter.</p>'),
    ('Install it and copy both IDs', '<p>On the app&rsquo;s profile, <span class="path">Options &rsaquo; API Info</span> shows the <b>Client ID</b>.</p>'
     '<p>Install the app for your school. <b>Configure</b> next to it in the district app list shows the <b>Deployment ID</b>.</p>'),
]
FORM_S = ('<div class="fm"><label>Name for your records</label><span class="in">Lincoln High Schoology</span><label>Client ID</label><span class="in">From step 3</span><label>Deployment ID</label><span class="in">From step 3</span>'
          '<div class="row"><span class="b9 pri">Save</span><span class="stat"><span class="dot"></span>Saving needs a LevlPrep sign-in.</span></div></div>')
A2 = A.replace(PICK, '<div class="pick"><span>Canvas</span><span class="on">Schoology</span></div>')
a = A2.index('<div class="st">'); b = A2.index('<h2 class="h9">Good to know</h2>')
A2 = A2[:a] + ''.join(step(i + 1, t, bb) for i, (t, bb) in enumerate(SCH)) + step(4, 'Register with LevlPrep', FORM_S + AFTER) + A2[b:]
page('l1-a2', A2)
