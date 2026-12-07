"""Progress page (every course's dashboard.html), round 1 (owner 2026-12-06). One layout for all 15 courses; shown in
AP Biology and NREMT. Reader: a student. Questions, in order: what will I get on the exam; what do I work on first to
raise it; am I getting better. Research: AMBOSS (one expected score with a range, change over 30 days and pass chance
in one card), Khan Academy (course progress as one icon per skill, unit by unit), Pocket Prep (weakest subjects
first), TrueLearn (a likelihood, not a guarantee), open learner model studies (skill meters help self-monitoring).
A: score first, one column. B: three answers in a row, then the list. C: score, then a course map of topic dots.
Sample numbers are made up but agree with each other (checked at the bottom)."""
import re
ROOT = '/home/claude/testaolivier10-del.github.io/'
KEEP = ('errors.js', 'account.js', 'site-chrome.js')


def shell(course):
    s = open(ROOT + course + '/dashboard.html').read()
    s = re.sub(r'<script\b[^>]*src="([^"]*)"[^>]*></script>', lambda m: m.group(0) if m.group(1).endswith(KEEP) else '', s)
    s = re.sub(r'<script>(?:(?!</script>).)*?(dash|d5|bio|nremt|Progress|LevlReady)(?:(?!</script>).)*</script>', '', s, flags=re.S)
    return s


CSS = '''
.pg{max-width:1060px;margin:0 auto;padding:22px 16px 50px;font-family:var(--font-ui,system-ui);color:var(--ink,#0B1A33)}
.pg *{min-width:0;box-sizing:border-box}
.pg .cd{background:var(--surface,#fff);border:1.5px solid var(--line,#E3E8EF);border-radius:20px;padding:22px 24px}
.pg .k{font:800 12.5px var(--font-ui,system-ui);letter-spacing:.07em;text-transform:uppercase;color:var(--muted,#5B6678);margin:0 0 6px}
.pg h2{font:900 22px/1.2 var(--display,system-ui);margin:0 0 4px}
.pg .s{font:700 14.5px/1.5 var(--font-ui,system-ui);color:var(--muted,#5B6678);margin:0}
.pg .s b{color:var(--ink,#0B1A33)}
.pg .stack{display:grid;gap:16px}
.pg .big{font:900 64px/1 var(--display,system-ui);letter-spacing:-.02em}
.pg .big small{font-size:26px;letter-spacing:0}
.pg .scale{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:14px 0 8px;max-width:420px}
.pg .scale span{height:46px;border-radius:10px;display:grid;place-items:center;font:900 20px var(--display,system-ui);background:#F1F4F8;color:#9AA5B4;position:relative}
.pg .scale span.rg{background:#E8EEF7;color:#5B6678}
.pg .scale span.on{background:#0B1A33;color:#fff}
.pg .trk9{position:relative;height:14px;border-radius:99px;background:#EEF1F5;margin:16px 0 34px;max-width:520px}
.pg .trk9 .dot9{position:absolute;top:50%;width:22px;height:22px;border-radius:50%;background:#0B1A33;border:4px solid #fff;box-shadow:0 0 0 2px #0B1A33;transform:translate(-50%,-50%);z-index:3}
.pg .trk9 .fil9{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:#E0A526}
.pg .trk9 .rng9{position:absolute;top:-5px;bottom:-5px;border-radius:99px;background:rgba(224,165,38,.30);z-index:0}.pg .trk9 .dot9{position:absolute;top:50%;width:22px;height:22px;border-radius:50%;background:#0B1A33;border:4px solid #fff;box-shadow:0 0 0 2px #0B1A33;transform:translate(-50%,-50%);z-index:3}
.pg .trk9 .fil9{z-index:1}.pg .trk9 .ln9,.pg .trk9 .lb9{z-index:2}
.pg .trk9 .ln9{position:absolute;top:-8px;bottom:-8px;width:3px;background:#0B1A33;border-radius:2px}
.pg .trk9 .lb9{position:absolute;top:22px;transform:translateX(-50%);font:800 12px var(--font-ui,system-ui);white-space:nowrap;color:#0B1A33}
.pg .row2{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:24px;align-items:center}
.pg .up{font:900 20px var(--display,system-ui);color:#1F6B3A}
.pg .spark{width:100%;height:auto;display:block;max-height:150px}
.pg .facts{display:flex;gap:22px;flex-wrap:wrap;margin:14px 0 0;font:700 14px var(--font-ui,system-ui);color:var(--muted,#5B6678)}
.pg .facts b{display:block;font:900 18px var(--display,system-ui);color:var(--ink,#0B1A33)}
.pg .fine{font:700 12.5px/1.5 var(--font-ui,system-ui);color:#7A8595;margin:12px 0 0}
.pg .lr{display:grid;grid-template-columns:minmax(0,1fr) 180px 52px 110px;gap:16px;align-items:center;padding:14px 0;border-top:1px solid var(--line,#E3E8EF)}
.pg .lr:first-of-type{border-top:0}
.pg .lr b{font:800 16px var(--font-ui,system-ui)}
.pg .lr small{display:block;font:700 13.5px var(--font-ui,system-ui);color:var(--muted,#5B6678)}
.pg .lr small i{font-style:normal;color:#B03A2E;font-weight:800}
.pg .bar{height:10px;border-radius:99px;background:#EEF1F5;overflow:hidden}.pg .bar i{display:block;height:100%;border-radius:99px}
.pg .pc{font:900 17px var(--display,system-ui);text-align:right}
.pg .btn{display:inline-flex;justify-content:center;align-items:center;font:800 14.5px var(--font-ui,system-ui);border-radius:12px;padding:10px 16px;border:1.5px solid #CFD6E0;background:#fff;color:#0B1A33;white-space:nowrap;text-decoration:none}
.pg .btn.pri{background:#0B1A33;border-color:#0B1A33;color:#fff}
.pg .lnk{font:800 14.5px var(--font-ui,system-ui);color:#1F6B3A;text-align:right;white-space:nowrap}
.pg .tabs{display:flex;gap:6px;background:#F1F4F8;border-radius:12px;padding:4px;width:max-content;max-width:100%;overflow-x:auto;margin:8px 0 8px}
.pg .tabs span{font:800 14px var(--font-ui,system-ui);padding:8px 14px;border-radius:9px;color:#5B6678;white-space:nowrap}
.pg .pm9{font-style:normal;font-size:10.5px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;background:#E3F4EA;color:#1F6B3A;border-radius:99px;padding:2px 7px;margin-left:4px}
.pg .tabs span.on{background:#fff;color:#0B1A33;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.pg .three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.pg .three .cd{display:flex;flex-direction:column}
.pg .three .cd .btn{margin-top:auto;align-self:flex-start}
.pg .ex{display:flex;gap:18px;flex-wrap:wrap;font:700 14px var(--font-ui,system-ui);color:var(--muted,#5B6678);margin:10px 0 0}.pg .ex b{color:var(--ink,#0B1A33)}
.pg .um{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr) 52px 110px;gap:16px;align-items:center;padding:14px 0;border-top:1px solid var(--line,#E3E8EF)}
.pg .um:first-of-type{border-top:0}
.pg .um b{font:800 15.5px var(--font-ui,system-ui)}.pg .um small{display:block;font:700 13px var(--font-ui,system-ui);color:var(--muted,#5B6678)}
.pg .dots{display:flex;flex-wrap:wrap;gap:5px}
.pg .dots i{width:16px;height:16px;border-radius:5px;display:block}
.pg .key{display:flex;gap:14px;flex-wrap:wrap;font:700 13px var(--font-ui,system-ui);color:var(--muted,#5B6678);margin:10px 0 0}.pg .key i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
@media(max-width:760px){.pg .row2,.pg .three{grid-template-columns:minmax(0,1fr)}.pg .lr{grid-template-columns:minmax(0,1fr) 46px;gap:6px 10px}.pg .lr .bar{grid-column:1/3;grid-row:2}.pg .lr .lnk,.pg .lr .btn{grid-column:1/3;justify-self:start}
.pg .um{grid-template-columns:minmax(0,1fr) 46px;gap:8px 10px}.pg .um .pc{grid-column:2;grid-row:1}.pg .um .dots{grid-column:1/3}.pg .um .lnk,.pg .um .btn{grid-column:1/3;justify-self:start}.pg .big{font-size:54px}.pg .cd{padding:18px}}
'''

COL = lambda v: '#2E8B57' if v >= 80 else '#E0A526' if v >= 55 else '#D9534F'  # tierOf in dash.js: 80 / 55

# ---------------- sample data
BIO = dict(name='AP&reg; Biology', score=3, comp=57, lo=50, hi=64, cuts=(44, 59, 73), weeks=[52, 55, 60, 62, 64], days=148, exam='May 3',
           exams=[('65%', 'Dec 4', 'free response 20/40'), ('65%', 'Nov 26', ''), ('52%', 'Nov 13', '')],
           label='Mastery', tabs=['Units', 'Topics', 'Science practices', 'Skills <em class="pm9">Premium</em>'],
           rows=[('Unit 3: Cellular Energetics', 'Cellular Energy', 40, 6), ('Unit 4: Cell Communication and Cell Cycle', 'Cell Communication', 27, 6),
                 ('Unit 2: Cell Structure and Function', 'Origins of Cell Compartmentalization', 45, 11), ('Unit 5: Heredity', 'Meiosis and Genetic Diversity', 45, 6),
                 ('Unit 1: Chemistry of Life', 'Carbohydrates', 60, 7)],
           notstarted='Units 6 to 8 not started yet', nexts='Start Unit 6')
NR = dict(name='NREMT-EMT', pct=74, lo=69, hi=79, line=80, weeks=[64, 66, 70, 72, 74], days=41, exam='Jan 16',
          exams=[('74%', 'Dec 3', ''), ('66%', 'Nov 19', '')], label='Expected', tabs=['Exam domains', 'Topic areas'],
          rows=[('Cardiology and Resuscitation', 'Cardiac arrest', 68, 8), ('Medical and Obstetrics/Gynecology', 'Diabetic emergencies', 72, 9),
                ('Trauma', 'Head injuries', 74, 7), ('Airway, Respiration and Ventilation', 'Ventilation rates', 80, 6), ('EMS Operations', 'Triage', 84, 5)],
          notstarted='', nexts='')


EXP = {True: ((0, 52), (3, 65), (4, 65)), False: ((1, 66), (3, 74))}  # exam diamonds on the weekly line (week index, %)


def apband(v, cuts):
    return 1 if v < cuts[0] - 15 else 2 if v < cuts[0] else 3 if v < cuts[1] else 4 if v < cuts[2] else 5


assert apband(BIO['comp'], BIO['cuts']) == 3 and apband(BIO['lo'], BIO['cuts']) == 3 and apband(BIO['hi'], BIO['cuts']) == 4
assert BIO['cuts'][1] - BIO['comp'] == 2
assert round(0.5 * BIO['weeks'][-1] + 0.5 * 50) == BIO['comp']  # MCQ 65% right, free response 20/40
W = {'Cardiology and Resuscitation': .22, 'Medical and Obstetrics/Gynecology': .29, 'Trauma': .16, 'Airway, Respiration and Ventilation': .20, 'EMS Operations': .12}
assert round(sum(W[n] * v for n, w, v, k in NR['rows'])) == NR['pct']


def spark(ws, line=80, exams=()):
    W, H, n = 320, 120, len(ws)
    lo = min(ws + [line] + [e for _, e in exams]) - 8; hi = max(ws + [line]) + 8
    y = lambda v: H - 14 - (v - lo) / (hi - lo) * (H - 28)
    x = lambda i: 12 + i * (W - 70) / (n - 1)
    pts = ' '.join(f'{x(i):.0f},{y(v):.0f}' for i, v in enumerate(ws))
    ex = ''.join(f'<rect x="{x(i) - 5:.0f}" y="{y(v) - 5:.0f}" width="10" height="10" transform="rotate(45 {x(i):.0f} {y(v):.0f})" fill="#0B1A33"/>' for i, v in exams)
    return (f'<svg class="spark" viewBox="0 0 {W} {H}" aria-hidden="true"><line x1="12" x2="{W - 58}" y1="{y(line):.0f}" y2="{y(line):.0f}" stroke="#E0A526" stroke-dasharray="5 4" stroke-width="2"/>'
            f'<text x="12" y="{y(line) - 6:.0f}" font-size="11" font-weight="800" fill="#9A6400">80% right</text>'
            f'<polyline points="{pts}" fill="none" stroke="#2E8B57" stroke-width="3" stroke-linejoin="round"/>{ex}'
            f'<circle cx="{x(n - 1):.0f}" cy="{y(ws[-1]):.0f}" r="6" fill="#2E8B57"/><text x="{x(n - 1) + 10:.0f}" y="{y(ws[-1]) + 4:.0f}" font-size="12" font-weight="800" fill="#1F6B3A">you, {ws[-1]}%</text></svg>')


def bar(v, lo, hi, marks):
    m = ''.join(f'<span class="ln9" style="left:{x}%"></span><span class="lb9" style="left:{x}%">{t}</span>' for x, t in marks)
    return (f'<div class="trk9"><span class="rng9" style="left:{lo}%;width:{hi - lo}%"></span><span class="fil9" style="width:{v}%"></span>{m}'
            f'<span class="dot9" style="left:{v}%"></span></div>')


def head(C, ap):
    if ap:
        c = C['cuts']
        return (f'<p class="k">Likely AP&reg; score</p><div class="big">{C["score"]}</div>'
                + bar(C['comp'], C['lo'], C['hi'], [(c[0], '3'), (c[1], '4'), (c[2], '5')]) +
                f'<p class="s">Could be <b>3 or 4</b>. <b>{c[1] - C["comp"]} more points</b> out of 100 on the exam would make it a 4.</p>')
    d = C['line'] - C['pct']
    return (f'<p class="k">Expected % right on the NREMT</p><div class="big">{C["pct"]}<small>%</small></div>'
            + bar(C['pct'], C['lo'], C['hi'], [(C['line'], f'on track {C["line"]}%')]) +
            f'<p class="s">Could be <b>{C["lo"]} to {C["hi"]}%</b>. <b>{d} points</b> below on track.</p>')


def trend(C):
    d = C['weeks'][-1] - C['weeks'][0]
    return f'<p class="up">Up {d} points</p><p class="s">in % right over the last 5 weeks: <b>{C["weeks"][0]}%</b> to <b>{C["weeks"][-1]}%</b></p>'


def rows(C, first_btn=True):
    out = ''
    for i, (n, w, v, pts) in enumerate(C['rows']):
        act = '<a class="btn pri" href="#">Practice</a>' if (i == 0 and first_btn) else '<span class="lnk">Practice &rarr;</span>'
        out += (f'<div class="lr"><div><b>{n}</b><small>Weakest: <i>{w}</i></small></div><div class="bar"><i style="width:{v}%;background:{COL(v)}"></i></div>'
                f'<span class="pc">{v}%</span>{act}</div>')
    if C['notstarted']:
        out += f'<div class="lr"><div><b>{C["notstarted"]}</b><small>next in order: Unit 6: Gene Expression and Regulation</small></div><span></span><span></span><span class="lnk">{C["nexts"]} &rarr;</span></div>'
    return out


def tabs(C): return '<div class="tabs">' + ''.join(f'<span class="{"on" if i == 0 else ""}">{t}</span>' for i, t in enumerate(C['tabs'])) + '</div>'


def exams(C): return '<p class="k" style="margin:14px 0 2px">Last exams</p><div class="ex" style="margin:0">' + ''.join(f'<span><b>{p}</b> {d}{" (free response " + x.split()[-1] + ")" if x else ""}</span>' for p, d, x in C['exams']) + '</div>'


FINE_AP = '<p class="fine">From your answers and published score cutoffs, which shift a little each year. A guide, not a promise.</p>'
FINE_NR = '<p class="fine">From your answers, weighted like the real exam. The real exam passes or fails you; it shows no %. A guide, not a promise.</p>'


def page(course, name, body):
    s = shell(course)
    s = re.sub(r'<div class="xshell r3-body[^"]*" id="r3Body">.*?</main>', f'<div class="xshell r3-body" id="r3Body"><div class="pg">{body}</div></div>\n</main>', s, count=1, flags=re.S)
    s = s.replace('</head>', f'<style>{CSS}</style></head>', 1)
    s = re.sub(r'(<p class="lede"[^>]*>).*?(</p>)', r'\1\2', s, count=1)
    open(ROOT + course + f'/_pm-{name}.html', 'w').write(s)


for course, C, ap in (('bio', BIO, True), ('nremt', NR, False)):
    fine = FINE_AP if ap else FINE_NR
    facts = (f'<div class="facts"><span><b>{C["days"]} days</b>to your exam, {C["exam"]}</span>' + ('<span><b>7%</b>of the exam at Strong</span><span><b>1 a day</b>topics to Strong, to stay on pace</span><span><b>20/40</b>free response, 1 scored</span>' if ap else '<span><b>1 a day</b>areas to 80%, to stay on pace</span>') + '</div>')
    lab = 'biggest score boost first'
    # A: score first, one column
    A = ('<div class="stack"><section class="cd"><div class="row2"><div>' + head(C, ap) + facts + '</div>'
         '<div>' + trend(C) + spark(C['weeks'], 80, EXP[ap]) + exams(C) + '</div></div>' + fine + '</section>'
         f'<section class="cd"><h2>What to work on first</h2><p class="s">{lab}</p>' + tabs(C) + rows(C) + '</section></div>')
    page(course, 'a', A)
    # B: three answers in a row, then the list
    n, w, v, _ = C['rows'][0]
    B = ('<div class="stack"><div class="three">'
         '<section class="cd">' + head(C, ap) + facts + fine + '</section>'
         '<section class="cd"><p class="k">Getting better?</p>' + trend(C) + spark(C['weeks'], 80, EXP[ap]) + '</section>'
         f'<section class="cd"><p class="k">Work on first</p><h2>{n}</h2><p class="s">Weakest: <b>{w}</b>. {C["label"]} {v}%.</p><p class="s" style="margin:6px 0 14px">The biggest boost to your score.</p><a class="btn pri" href="#" style="margin:0 0 16px">Practice it</a><p class="k">Then</p>' + ''.join(f'<p class="s" style="margin:0 0 4px"><b>{r[0]}</b> {r[2]}%</p>' for r in C['rows'][1:3]) + '</section>'
         '</div>'
         + f'<section class="cd"><h2>Everything, {lab}</h2>' + tabs(C) + rows(C, False) + '</section>'
         '<section class="cd"><h2>Your exams</h2>' + exams(C) + '</section></div>')
    page(course, 'b', B)
    # C: score, then a course map (one square per topic)
    def dots(v, k):
        cs = []
        off = [-18, 10, -8, 18, 0, -12, 6, 14, -4, -20, 12]
        for j in range(k):
            x = v + off[j % len(off)]
            cs.append('#2E8B57' if x >= 70 else '#E0A526' if x >= 50 else '#D9534F')
        return '<div class="dots">' + ''.join(f'<i style="background:{c}"></i>' for c in cs) + '</div>'
    maprows = ''
    for i, (n, w, v, k) in enumerate(C['rows']):
        act = '<a class="btn pri" href="#">Practice</a>' if i == 0 else '<span class="lnk">Practice &rarr;</span>'
        maprows += f'<div class="um"><div><b>{n}</b><small>Weakest: {w}</small></div>{dots(v, k)}<span class="pc" style="color:{COL(v)}">{v}%</span>{act}</div>'
    if ap:
        maprows += '<div class="um"><div><b>Units 6 to 8</b><small>Not started</small></div><div class="dots">' + '<i style="background:#E3E8EF"></i>' * 20 + '</div><span></span><span class="lnk">Start Unit 6 &rarr;</span></div>'
    Cp = ('<div class="stack"><section class="cd"><div class="row2"><div>' + head(C, ap) + '</div><div>' + trend(C) + spark(C['weeks'], 80, EXP[ap]) + '</div></div>' + fine + '</section>'
          f'<section class="cd"><h2>Your course, {lab}</h2><p class="s">One square per {"topic" if ap else "topic in the domain"}.</p>' + tabs(C) + maprows
          + '<p class="key"><span><i style="background:#2E8B57"></i>Strong</span><span><i style="background:#E0A526"></i>Getting there</span><span><i style="background:#D9534F"></i>Weak</span>'
          + ('<span><i style="background:#E3E8EF"></i>Not started</span>' if ap else '') + '</p></section>'
          '<section class="cd"><h2>Your exams</h2>' + exams(C) + facts + '</section></div>')
    page(course, 'c', Cp)
print('ok')
