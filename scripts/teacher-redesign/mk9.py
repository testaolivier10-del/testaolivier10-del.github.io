"""One student (Priya K., Period 3, Wed Dec 2): three layouts on the approved teacher page style."""
src = open('/home/claude/shots/mk8.py').read()
ns = {}
exec(src.split("# 1. Sortable table")[0], ns)
HEAD, FOOT, A, OUT, EXTRA, X, X9, NAVS = ns['HEAD'], ns['FOOT'], ns['A'], ns['OUT'], ns['EXTRA'], ns['X'], ns['X9'], ns['NAVS']

XS = '''
.os .band.tm-sb .hwrap{padding-bottom:96px}
.os .bandrow{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap}
.os .pn{display:flex;gap:8px;align-items:center;font:800 13.5px var(--font-ui);color:rgba(255,255,255,.8);margin-top:4px}
.os .pn a{color:#fff;text-decoration:none;border:1.5px solid rgba(255,255,255,.35);border-radius:10px;padding:7px 12px}
.os .lede b{color:#fff}.os .lede .rd{color:#FFB4A6;font-weight:800}
.os .bandbtns .btn-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45)}
.os .needs h2,.os .light h2{font:900 21px var(--display);letter-spacing:-.02em;margin:0 0 6px;color:var(--ink)}
.os .nr{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.os .nr:first-of-type{border-top:0}
.os .nr i{width:10px;height:10px;border-radius:50%;background:#D9534F}.os .nr i.y{background:#F2B93B}
.os .nr b{font:800 15.5px var(--font-ui);color:var(--ink)}
.os .nb{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.os .nb span{border:1.5px solid var(--line);border-radius:10px;padding:7px 12px;font:800 14px var(--font-ui);color:var(--ink);background:var(--white);white-space:nowrap}
.os .nb span.g{background:var(--chan);border-color:var(--chan);color:var(--on-chan)}
.os .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:start}
.os .two2{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:20px;align-items:start}
.os .stack{display:grid;gap:20px}
.os .ch1{display:block;width:100%;height:auto}
.os .ck{display:flex;gap:14px;flex-wrap:wrap;margin:0 0 6px;font:700 12.5px var(--font-ui);color:var(--muted)}
.os .ck span{display:inline-flex;align-items:center;gap:6px}.os .ck i{display:inline-block;width:16px;height:3px;background:#1F6B3A;border-radius:2px}.os .ck i.c{background:none;border-top:2px dashed #9AA5B4;height:0}
.os .ur{display:grid;grid-template-columns:120px minmax(0,1fr) 46px;gap:12px;align-items:center;padding:8px 0}
.os .ur b{font:800 14.5px var(--font-ui);color:var(--ink)}.os .ur .v{font:800 14px var(--font-ui);text-align:right}
.os .ur .tr{position:relative;height:10px;border-radius:99px;background:#EEF2F7}
.os .ur .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:99px}
.os .ur .tr em{position:absolute;top:-4px;width:2px;height:18px;background:#0B1A33;border-radius:1px}
.os .ur.now b::after{content:"  \\00b7  now";white-space:pre;color:var(--muted);font-weight:700}
.os .mut{font:700 13.5px var(--font-ui);color:var(--muted);margin:6px 0 0}
.os .wt{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;padding:11px 0;border-top:1px solid var(--line)}
.os .wt:first-of-type{border-top:0}.os .wt b{font:800 15px var(--font-ui);color:var(--ink)}.os .wt small{display:block;font:700 13px var(--font-ui);color:#B4412F;margin-top:2px}
.os .wt span{border:1.5px solid var(--line);border-radius:10px;padding:7px 12px;font:800 14px var(--font-ui);white-space:nowrap}
.os .stt{font:800 13.5px var(--font-ui);white-space:nowrap}.os .stt.ms{color:#B4412F}.os .stt.ns{color:var(--muted)}.os .stt.ip{color:#8A5A00}.os .stt.dn{color:#1F6B3A}
.os .opt{display:inline-block;margin-left:8px;font:800 11.5px var(--font-ui);color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:1px 8px}
.os .ty{display:block;font:700 12.5px var(--font-ui);color:var(--muted);margin-top:2px}
.os .dots{width:34px;height:34px;border-radius:10px;border:1px solid var(--line);background:var(--white);font:900 15px var(--font-ui);color:var(--muted);line-height:1}
.os .menu{position:absolute;right:0;top:44px;z-index:5;background:var(--white);border:1px solid var(--line);border-radius:14px;box-shadow:0 20px 40px -20px rgba(11,26,51,.45);padding:6px;min-width:210px;text-align:left}
.os .menu a{display:block;padding:9px 12px;border-radius:9px;font:700 14.5px var(--font-ui);color:var(--ink);text-decoration:none}
.os td.mn{position:relative;width:44px;text-align:right}
.os .wtb{width:100%;border-collapse:collapse}
.os .wtb th{font:800 12.5px var(--font-ui);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);text-align:left;padding:0 10px 10px 0;border-bottom:1px solid var(--line)}
.os .wtb td{padding:11px 10px 11px 0;border-bottom:1px solid var(--line);font:700 14.5px var(--font-ui);color:var(--ink);vertical-align:middle}
.os .wtb tr:last-child td{border-bottom:0}.os .wtb td b{font-weight:800}
.os .wtb .r,.os .wtb th.r{text-align:right}.os .wtb th,.os .wtb td{border-left:0!important;border-right:0!important;background:none!important}.os .wtb td.due{color:var(--muted);font-size:13.5px;white-space:nowrap}
.os .grp{font:800 12.5px var(--font-ui);letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:18px 0 6px}
.os .set .r2{display:grid;grid-template-columns:200px minmax(0,1fr);gap:20px;padding:14px 0;border-top:1px solid var(--line);align-items:center}
.os .set .r2:first-of-type{border-top:0}.os .set .r2 b{font:800 15px var(--font-ui)}
.os .set .sel{display:inline-flex;justify-content:space-between;gap:14px;min-width:200px;border:1.5px solid var(--line);border-radius:12px;padding:10px 14px;font:700 15px var(--font-ui)}
.os .set .sel::after{content:"";width:8px;height:8px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg) translateY(-3px)}
.os .set .hint{font:700 13.5px var(--font-ui);color:var(--muted);margin:6px 0 0}
.os .set .del{color:#B4412F;font:800 14.5px var(--font-ui)}
.os .sumtxt{font:600 18px/1.55 var(--font-ui);color:var(--ink);margin:0 0 4px;max-width:46em}
.os .sumtxt b{font-weight:800}.os .sumtxt .rd{color:#B4412F;font-weight:800}
.os .next li{font:700 15px/1.5 var(--font-ui);color:var(--ink);margin:6px 0}.os .next li a{color:var(--accent);font-weight:800;margin-left:6px}
@media(max-width:900px){.os .two,.os .two2{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.os .nr{grid-template-columns:12px minmax(0,1fr)}.os .nr i{align-self:start;margin-top:6px}.os .nb{grid-column:2;justify-content:flex-start}
.os .wtb .hd,.os .wtb th.hd{display:none}.os .set .r2{grid-template-columns:minmax(0,1fr);gap:8px}.os .ur{grid-template-columns:70px minmax(0,1fr) 40px}.os .ur.now b::after{content:""}.os .pn{width:100%}.os .bandbtns .btn-chan{flex-basis:100%;text-align:center}
.os .wtb thead{display:none}.os .wtb,.os .wtb tbody{display:block}.os .wtb tr{display:grid;grid-template-columns:minmax(0,1fr) auto 40px;gap:4px 10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.os .wtb tr:last-child{border-bottom:0}.os .wtb td{border:0!important;padding:0!important}.os .wtb td:first-child{grid-column:1/4}}
'''

UNITS = [('Unit 1', 'Chemistry of Life', 70, 57), ('Unit 2', 'Cell Structure', 72, 62), ('Unit 3', 'Cellular Energetics', 92, 83), ('Unit 4', 'Cell Communication', 26, 24)]
WEEKS = ['Oct 7', 'Oct 14', 'Oct 21', 'Oct 28', 'Nov 4', 'Nov 11', 'Nov 18', 'Nov 25', 'Dec 2']
ME = [30, 36, 41, 48, 55, 58, 61, 64, 67]
CL = [27, 33, 38, 43, 48, 51, 54, 56, 58]
WORK = [  # title, kind, due, status class, status text, score, required
    ('Unit 3 test: Cellular Energetics', 'Practice exam', 'was due Sat, Nov 28', 'ms', 'Missing', '', 1),
    ('Unit 3 timed quiz', 'Practice &middot; timed', 'due today', 'ns', 'Not started', '', 1),
    ('Unit 4 practice: signal transduction', 'Practice', 'due Thu, Dec 3', 'ip', '13 of 20 answered', '62%', 1),
    ('Free response: heat and beet membranes', 'Free response', 'due Fri, Dec 4', 'ns', 'Not started', '', 1),
    ('Master signal transduction', 'Mastery', 'due Mon, Dec 7', 'ip', '1 of 2 topics', '', 1),
    ('Unit 3 practice: respiration', 'Practice', 'was due Tue, Nov 24', 'dn', 'Done', '81%', 1),
    ('Unit 2 practice: membranes', 'Practice', 'was due Fri, Nov 13', 'dn', 'Done', '74%', 1),
    ('Redo your missed Unit 3 questions', 'Review', 'no due date', 'dn', 'Done', '100%', 0),
]
WEAK = [('4.3 Signal Transduction Pathways', '7 of 11 wrong'), ('2.6 Facilitated Diffusion', '6 of 14 wrong'), ('3.6 Cellular Respiration', '9 of 24 wrong')]


def scl(v):
    return '#2E8B57' if v >= 80 else '#E0A526' if v >= 60 else '#D9534F'


def band(btns=True):
    b = ('<div class="bandbtns" style="margin-top:14px"><a class="btn-chan" href="#">Assign to Priya</a><a class="btn-ghost" href="#">Family report</a>'
         '<span class="more" aria-label="More">&middot;&middot;&middot;</span></div>') if btns else ''
    return f'''<section class="band short tm-sb"><div class="hwrap"><div class="bandrow"><div>
<nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Students</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Priya K.</span></nav>
<p class="issue">AP&reg; Biology &middot; Period 3 <i></i></p><h1 class="deck">Priya K.</h1>
<p class="lede"><b>67%</b> overall &middot; 2 of 5 required done &middot; <span class="rd">1 missing</span></p>{b}</div>
<div class="pn"><a href="#">&lsaquo; Lucas D.</a><span>2 of 18</span><a href="#">Zoe N. &rsaquo;</a></div></div></div></section>'''


def page(title, body, b=True):
    h = HEAD.format(title=title, A=A, extra=EXTRA + X + X9 + XS).replace('<main class="r3 r3-home d5 lx" data-cover="site">',
        NAVS.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch as st9 os" data-cover="apbio">' + '<div class="lvt-demo' + NAVS.split('<div class="lvt-demo')[1])
    return h + band(b) + '<div class="hwrap">' + body + '</div><div style="height:80px"></div>' + FOOT.format(A=A, script='')


def needs():
    rows = [('', 'Missed the Unit 3 test (was due Sat, Nov 28)', [('Reopen for her', 1), ('Excuse', 0)]),
            ('y', 'Weakest on 4.3 Signal Transduction Pathways: 7 of 11 wrong', [('Assign practice', 0)]),
            ('y', 'Flagged a 4.3 question as confusing', [('Look at it', 0)])]
    r = ''.join(f'<div class="nr"><i class="{c}"></i><b>{t}</b><div class="nb">{"".join(f"<span class=\"{"g" if g else ""}\">{l}</span>" for l, g in bs)}</div></div>' for c, t, bs in rows)
    return f'<section class="light needs"><h2>What needs you</h2>{r}</section>'


def chart(w=560, h=230):
    l, r, t, b = 46, 26, 12, 30
    X_ = lambda i: l + i * (w - l - r) / (len(WEEKS) - 1)
    Y_ = lambda v: t + (100 - v) * (h - t - b) / 100
    grid = ''.join(f'<line x1="{l}" x2="{w - r}" y1="{Y_(v)}" y2="{Y_(v)}" stroke="#EEF2F7"/><text x="{l - 8}" y="{Y_(v) + 4}" text-anchor="end" font-size="11" fill="#6B7689" font-weight="700">{v}%</text>' for v in (0, 25, 50, 75, 100))
    xl = ''.join(f'<text x="{X_(i)}" y="{h - 8}" text-anchor="middle" font-size="11" fill="#6B7689" font-weight="700">{d}</text>' for i, d in enumerate(WEEKS) if i % 2 == 0)
    pts = lambda vs: ' '.join(f'{X_(i):.1f},{Y_(v):.1f}' for i, v in enumerate(vs))
    return (f'<svg class="ch1" viewBox="0 0 {w} {h}" role="img" aria-label="Overall by week: Priya rose from 30% to 67%, the class from 27% to 58%">{grid}{xl}'
            f'<polyline points="{pts(CL)}" fill="none" stroke="#9AA5B4" stroke-width="2" stroke-dasharray="5 5"/>'
            f'<polyline points="{pts(ME)}" fill="none" stroke="#1F6B3A" stroke-width="3" stroke-linejoin="round"/>'
            f'<circle cx="{X_(8)}" cy="{Y_(67)}" r="5" fill="#1F6B3A"/><text x="{X_(8) - 8}" y="{Y_(67) - 10}" text-anchor="end" font-size="12.5" fill="#1F6B3A" font-weight="800">67%</text>'
            f'<text x="{X_(8) - 8}" y="{Y_(58) + 18}" text-anchor="end" font-size="12" fill="#6B7689" font-weight="800">class 58%</text></svg>')


KEYC = '<div class="ck"><span><i></i>Priya</span><span><i class="c"></i>Class average</span></div>'
KEYU = '<div class="ck"><span><i style="height:8px;width:14px;background:#2E8B57;border-radius:4px"></i>Priya</span><span><i style="width:2px;height:12px;background:#0B1A33"></i>Class average</span></div>'


def units():
    rows = ''.join(f'<div class="ur{" now" if u == "Unit 4" else ""}"><b>{u}</b><div class="tr"><i style="width:{v}%;background:{scl(v)}"></i><em style="left:{c}%"></em></div><span class="v">{v}%</span></div>' for u, t, v, c in UNITS)
    return KEYU + rows + '<p class="mut">Units 5 to 8 not started yet</p>'


def weak():
    return ''.join(f'<div class="wt"><div><b>{t}</b><small>{n}</small></div><span>Assign practice</span></div>' for t, n in WEAK)


def work_table(menu_row=None, cols=True):
    def row(i, w):
        t, k, d, sc, st, s, req = w
        m = '<div class="menu"><a href="#">See her answers</a><a href="#">Give her more time</a><a href="#">Reopen</a><a href="#">Excuse</a></div>' if i == menu_row else ''
        return (f'<tr><td><b>{t}</b>{"" if req else "<span class=\"opt\">Optional</span>"}<span class="ty">{k}</span></td><td class="due hd">{d}</td>'
                f'<td><span class="stt {sc}">{st}</span></td><td class="r">{s}</td><td class="mn"><button class="dots" type="button" aria-label="More">&middot;&middot;&middot;</button>{m}</td></tr>')
    head = '<thead><tr><th>Assignment</th><th class="hd">Due</th><th>Status</th><th class="r" style="text-align:right">Score</th><th></th></tr></thead>'
    return f'<table class="wtb">{head}<tbody>{"".join(row(i, w) for i, w in enumerate(WORK))}</tbody></table>'


TABS = lambda on: '<div class="tabs2" role="tablist" style="margin:0 0 16px">' + ''.join(f'<span class="{"on" if k == on else ""}">{k}</span>' for k in ['Overview', 'Work', 'Settings']) + '</div>'

# 1. Tabs: Overview, Work, Settings
ov = (f'<div class="up stack">{needs()}<section class="light">{TABS("Overview")}<div class="two">'
      f'<div><h2>Overall, week by week</h2>{KEYC}{chart()}<p class="mut">Up 37 points since October; 9 points above the class.</p></div>'
      f'<div><h2>By unit</h2>{units()}<h2 style="margin-top:22px">Weakest topics</h2>{weak()}</div></div></section></div>')
open(OUT + 'os-1.html', 'w').write(page('One student 1', ov))
open(OUT + 'os-1w.html', 'w').write(page('One student 1 work', f'<div class="up"><section class="light">{TABS("Work")}{work_table(0)}</section></div>'))
sett = ('<div class="set"><div class="r2"><b>Extra days on due dates</b><div><span class="sel">None</span></div></div>'
        '<div class="r2"><b>Extra time on timed work</b><div><span class="sel">None</span><p class="hint">Applies to every timed assignment; classmates don&rsquo;t see it.</p></div></div>'
        '<div class="r2"><b>Family report</b><div><span class="sel">Link works 14 days</span><p class="hint"><a href="#" class="lk">Turn off her links</a></p></div></div>'
        '<div class="r2"><b>Leave the class</b><div><a href="#" class="del">Remove Priya from Period 3</a><p class="hint">Her own LevlPrep progress stays hers.</p></div></div></div>')
open(OUT + 'os-1s.html', 'w').write(page('One student 1 settings', f'<div class="up"><section class="light">{TABS("Settings")}{sett}</section></div>'))

# 2. One page, work first
p2 = (f'<div class="up stack">{needs()}<div class="two2">'
      f'<section class="light"><h2>Her work</h2>{work_table()}</section>'
      f'<div class="stack"><section class="light"><h2>Overall, week by week</h2>{KEYC}{chart(460, 210)}</section>'
      f'<section class="light"><h2>By unit</h2>{units()}</section><section class="light"><h2>Weakest topics</h2>{weak()}</section></div></div></div>')
open(OUT + 'os-2.html', 'w').write(page('One student 2', p2))

# 3. Report style: one column that reads like a summary and doubles as the family report
p3 = (f'<div class="up stack"><section class="light"><p class="sumtxt">Priya is at <b>67% overall</b>, 9 points above the class, and up 37 points since October. '
      f'She has <span class="rd">one missing test</span> (Unit 3, due Sat, Nov 28) and is weakest on <b>4.3 Signal Transduction Pathways</b>.</p></section>'
      f'<section class="light"><h2>What to do next</h2><ul class="next"><li>Reopen the Unit 3 test for her<a href="#">Reopen</a></li><li>Assign practice on 4.3 Signal Transduction Pathways<a href="#">Assign</a></li>'
      f'<li>Look at the 4.3 question she flagged as confusing<a href="#">Look at it</a></li></ul></section>'
      f'<section class="light"><div class="two"><div><h2>Overall, week by week</h2>{KEYC}{chart()}</div><div><h2>By unit</h2>{units()}</div></div></section>'
      f'<section class="light"><h2>Her work</h2>{work_table()}</section></div>')
open(OUT + 'os-3.html', 'w').write(page('One student 3', p3))
print('ok')
