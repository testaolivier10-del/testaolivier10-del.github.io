"""Gradebook (Period 3, Wed Dec 2): three layouts on the approved teacher page style."""
import random
src = open('/home/claude/shots/mk8.py').read()
ns = {}
exec(src.split("# 1. Sortable table")[0], ns)
HEAD, FOOT, A, OUT, EXTRA, X, X9, NAVS, S = ns['HEAD'], ns['FOOT'], ns['A'], ns['OUT'], ns['EXTRA'], ns['X'], ns['X9'], ns['NAVS'], ns['S']

# id, title, kind, due, unit, required, state ('done' all done, 'open' still open)
AS = [('a1', 'Master signal transduction', 'Mastery', 'Mon, Dec 7', 4, 1, 'open'),
      ('a2', 'Free response: heat and beet membranes', 'Free response &middot; 9 pts', 'Fri, Dec 4', 2, 1, 'open'),
      ('a3', 'Unit 4 practice: signal transduction', 'Practice', 'Thu, Dec 3', 4, 1, 'open'),
      ('a4', 'Unit 3 timed quiz', 'Practice &middot; timed', 'Wed, Dec 2', 3, 1, 'open'),
      ('a5', 'Unit 3 test: Cellular Energetics', 'Practice exam', 'Sat, Nov 28', 3, 1, 'done'),
      ('a6', 'Unit 3 practice: respiration', 'Practice', 'Tue, Nov 24', 3, 1, 'done'),
      ('a7', 'Unit 2 practice: membranes', 'Practice', 'Fri, Nov 13', 2, 1, 'done'),
      ('a8', 'Redo your missed Unit 3 questions', 'Review', 'no due date', 3, 0, 'done')]
random.seed(7)
G = {}  # (student, aid) -> (kind, value, late)
for s in S:
    name, m = s[0], s[4]
    for aid, t, k, d, u, req, st in AS:
        v = max(5, min(100, round(m + random.randint(-22, 22))))
        late = False
        if aid == 'a5' and s[5]:
            G[name, aid] = ('miss', 0, False); continue
        if aid == 'a8':
            G[name, aid] = ('done', 100, False) if random.random() < .8 else ('prog', f'{random.randint(5, 14)}/15', False); continue
        if st == 'open':
            r = random.random()
            if aid == 'a4':
                G[name, aid] = ('done', v, False) if r < .75 else ('none', None, False); continue
            if r < .35:
                G[name, aid] = ('done', v, False)
            elif r < .75:
                G[name, aid] = ('prog', f'{random.randint(2, 18)}/20' if aid != 'a1' else '1/2 topics' if r < .55 else '0/2 topics', False)
            else:
                G[name, aid] = ('none', None, False)
            if aid == 'a2' and G[name, aid][0] == 'prog':
                G[name, aid] = ('none', None, False)
            continue
        if aid == 'a6' and random.random() < .15:
            late = True
        G[name, aid] = ('done', v, late)
G['Priya K.', 'a3'] = ('prog', '13/20', False)
G['Priya K.', 'a6'] = ('done', 81, False)
G['Priya K.', 'a7'] = ('done', 74, False)
G['Priya K.', 'a8'] = ('done', 100, False)
G['Lucas D.', 'a4'] = ('none', None, False)
G['Ben A.', 'a7'] = ('exc', None, False)


def avg(name, ids=None):
    vals = []
    for aid, t, k, d, u, req, st in AS:
        if not req or (ids and aid not in ids):
            continue
        kd, v, l = G[name, aid]
        if kd == 'done':
            vals.append(v)
        elif kd == 'miss':
            vals.append(0)
    return round(sum(vals) / len(vals)) if vals else None


def colr(v):
    return 'g' if v >= 80 else 'y' if v >= 60 else 'r'


def cell(name, aid, compact=False):
    kd, v, late = G[name, aid]
    if kd == 'done':
        return f'<span class="v {colr(v)}">{v}{"" if compact else "%"}</span>' + ('<span class="lt">late</span>' if late and not compact else '')
    if kd == 'miss':
        return '<span class="ms">Missing</span>' if not compact else '<span class="ms">M</span>'
    if kd == 'prog':
        return f'<span class="pg">{v if not compact else "&hellip;"}</span>'
    if kd == 'exc':
        return '<span class="ex">Excused</span>' if not compact else '<span class="ex">Ex</span>'
    return '<span class="ns">&ndash;</span>'


def classavg(aid):
    vals = [G[s[0], aid][1] for s in S if G[s[0], aid][0] == 'done']
    return round(sum(vals) / len(vals)) if vals else None


XG = '''
.gb .band.tm-sb .hwrap{padding-bottom:96px}
.gb .bandbtns .btn-chan{background:var(--gold);color:#0B1A33}
.gb .bandbtns .btn-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45)}
.gb .tools{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px}
.gb .tools .tabs2{margin:0}
.gb .fl{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.gb .fl .c{border:1.5px solid var(--line);border-radius:10px;padding:7px 12px;font:800 14px var(--font-ui);color:var(--ink);background:var(--white)}
.gb .fl .c.on{background:#E8F3EA;border-color:#2E8B57;color:#1F6B3A}
.gb .key{display:flex;gap:14px;flex-wrap:wrap;margin:0 0 10px;font:700 12.5px var(--font-ui);color:var(--muted)}
.gb .key b{font-weight:800}.gb .key .g{color:#1F6B3A}.gb .key .y{color:#8A5A00}.gb .key .r,.gb .key .ms{color:#B4412F}
.gb .gwrap{overflow-x:auto;position:relative;border-top:1px solid var(--line)}
.gb table.gt{border-collapse:separate;border-spacing:0;font:700 14px var(--font-ui);min-width:100%}
.gb .gt th,.gb .gt td{border-bottom:1px solid var(--line);padding:9px 10px;text-align:center;white-space:nowrap;background:var(--white)}
.gb .gt th{vertical-align:bottom;font-weight:800;color:var(--ink);padding-top:12px}
.gb .gt th .t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal;width:104px;font:800 12.5px/1.25 var(--font-ui);text-align:center;margin:0 auto}
.gb .gt th .d{display:block;font:700 11.5px var(--font-ui);color:var(--muted);margin-top:3px;white-space:nowrap}
.gb .gt th .d.opt{color:var(--muted)}
.gb .gt .nm{position:sticky;left:0;z-index:2;text-align:left;width:140px;min-width:140px;max-width:140px;box-sizing:border-box;font-weight:800}
.gb .gt .av{position:sticky;left:140px;z-index:2;border-right:2px solid var(--line);width:84px;min-width:84px;box-sizing:border-box;font-weight:900}
.gb .gt td.nm a{color:var(--ink);text-decoration:none}
.gb .gt tr.ca td{color:var(--muted);font-size:12.5px;background:#FAFBFC}
.gb .gt th.sorted::after{content:" \\2193";color:var(--muted)}
.gb .v.g{color:#1F6B3A}.gb .v.y{color:#8A5A00}.gb .v.r{color:#B4412F}
.gb .ms{color:#B4412F;font-weight:900}.gb .pg{color:var(--muted)}.gb .ns{color:#C3CAD5}.gb .ex{color:var(--muted);font-style:italic}
.gb .lt{display:inline-block;margin-left:5px;font:800 10.5px var(--font-ui);color:#1F5FA8;background:#E6EFFA;border-radius:999px;padding:0 6px;vertical-align:1px}
.gb td.sel{box-shadow:inset 0 0 0 2px #0B1A33;border-radius:6px}
.gb .pop{position:absolute;z-index:6;width:300px;background:var(--white);border:1px solid var(--line);border-radius:16px;box-shadow:0 24px 48px -20px rgba(11,26,51,.5);padding:16px;text-align:left;white-space:normal}
.gb .pop b{display:block;font:800 15px var(--font-ui);color:var(--ink)}
.gb .pop p{margin:4px 0 12px;font:700 13.5px var(--font-ui);color:var(--muted)}.gb .pop p .ms{font-weight:800}
.gb .pop .bb{display:flex;flex-wrap:wrap;gap:8px}
.gb .pop .bb span{border:1.5px solid var(--line);border-radius:10px;padding:7px 12px;font:800 13.5px var(--font-ui);color:var(--ink)}
.gb .pop .bb span.g{background:var(--chan);border-color:var(--chan);color:var(--on-chan)}
.gb .ug th.u{font:800 12px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);border-bottom:2px solid var(--line);padding-bottom:6px}
.gb .ug th.u span{color:var(--accent);text-transform:none;letter-spacing:0;margin-left:6px}
.gb .ug .ua{background:#F6F8FA!important;font-weight:900}
.gb .ug th.ua .t{width:70px}
.gb .ug .gap{border-left:2px solid var(--line)}
.gb .hm table.gt{min-width:0}.gb .hm td.c{padding:4px}
.gb .hm .sq{display:grid;place-items:center;width:44px;height:34px;border-radius:8px;font:800 12.5px var(--font-ui);margin:0 auto}
.gb .hm .sq.g{background:#DDF0E2;color:#1F6B3A}.gb .hm .sq.y{background:#FFF0C7;color:#8A5A00}.gb .hm .sq.r{background:#FBE0DA;color:#A33B26}
.gb .hm .sq.ms{background:#D9534F;color:#fff}.gb .hm .sq.pg{background:#F1F4F8;color:var(--muted)}.gb .hm .sq.ns{background:none;border:1.5px dashed #D5DBE3;color:#C3CAD5}.gb .hm .sq.ex{background:#F1F4F8;color:var(--muted);font-style:italic}
.gb .hm .sq{position:relative}.gb .hm .sq i{position:absolute;right:-3px;top:-3px;width:9px;height:9px;border-radius:50%;background:#3A7BD5;border:2px solid #fff}
.gb .hm th.n{font:900 13px var(--font-ui);width:52px}
.gb .hm th.n small{display:block;font:700 10.5px var(--font-ui);color:var(--muted)}
.gb .hmk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 24px;margin:16px 0 0;padding-top:14px;border-top:1px solid var(--line)}
.gb .hmk div{font:700 13.5px var(--font-ui);color:var(--ink)}.gb .hmk div b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#0B1A33;color:#fff;font:900 12px var(--font-ui);margin-right:8px}
.gb .hmk div span{color:var(--muted);margin-left:6px}
@media(max-width:600px){.gb .gt .av{left:110px}.gb .gt .nm{width:110px;min-width:110px;max-width:110px}.gb .hmk{grid-template-columns:minmax(0,1fr)}.gb .bandbtns .btn-chan{flex-basis:100%;text-align:center}}
'''


def band():
    return '''<section class="band short tm-sb"><div class="hwrap"><div>
<nav class="r3-crumb" aria-label="Breadcrumb"><a href="#">Your classes</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Period 3</a> <span aria-hidden="true">&rsaquo;</span> <a href="#">Students</a> <span aria-hidden="true">&rsaquo;</span> <span aria-current="page">Gradebook</span></nav>
<p class="issue">AP&reg; Biology &middot; Period 3 <i></i></p><h1 class="deck">Gradebook</h1>
<div class="bandbtns" style="margin-top:14px"><a class="btn-chan" href="#">Send grades to Google Classroom</a><a class="btn-ghost" href="#">Export CSV</a></div></div></div></section>'''


TABS = '<div class="tabs2" role="tablist"><span>List</span><span class="on">Gradebook</span><span>AP&reg; skills</span></div>'
KEY = ('<div class="key"><span><b class="g">80+</b></span><span><b class="y">60 to 79</b></span><span><b class="r">under 60</b></span><span><b class="ms">Missing</b> counts as 0</span>'
       '<span><b>13/20</b> in progress</span><span><b style="color:#C3CAD5">&ndash;</b> not started</span><span><span class="lt" style="margin:0">late</span> handed in late</span><span>Optional work never counts</span></div>')
FILT = '<div class="fl"><span class="c on">All units</span><span class="c">Unit 4</span><span class="c">Unit 3</span><span class="c">Unit 2</span><span class="c">Show optional</span></div>'
ORDER = sorted(S, key=lambda s: s[0].split()[0])


def page(title, body):
    h = HEAD.format(title=title, A=A, extra=EXTRA + X + X9 + XG).replace('<main class="r3 r3-home d5 lx" data-cover="site">',
        NAVS.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch as st9 gb" data-cover="apbio">' + '<div class="lvt-demo' + NAVS.split('<div class="lvt-demo')[1])
    return h + band() + '<div class="hwrap">' + body + '</div><div style="height:80px"></div>' + FOOT.format(A=A, script='')


REQ = [a for a in AS if a[5]]


# 1. Compact grid with sticky names, newest first, a cell opened
def grid1(pop=True):
    th = ''.join(f'<th><span class="t">{t}</span><span class="d">{d}</span></th>' for aid, t, k, d, u, req, st in REQ)
    ca = ''.join(f'<td>{classavg(a[0]) or "&ndash;"}{"%" if classavg(a[0]) else ""}</td>' for a in REQ)
    rows = ''
    for s in ORDER:
        n = s[0]; av = avg(n)
        tds = ''
        for a in REQ:
            selc = pop and n == 'Priya K.' and a[0] == 'a5'
            extra = ''
            if selc:
                extra = ('<div class="pop" style="left:-60px;bottom:44px"><b>Priya K. &middot; Unit 3 test</b><p><span class="ms">Missing</span> &middot; was due Sat, Nov 28</p>'
                         '<div class="bb"><span class="g">Reopen for her</span><span>Excuse</span><span>Enter a score</span><span>Her page</span></div></div>')
            tds += f'<td class="{"sel" if selc else ""}" style="{"position:relative" if selc else ""}">{cell(n, a[0])}{extra}</td>'
        rows += f'<tr><td class="nm"><a href="#">{n}</a></td><td class="av"><span class="v {colr(av)}">{av}%</span></td>{tds}</tr>'
    return (f'<div class="gwrap"><table class="gt"><thead><tr><th class="nm sorted">Student</th><th class="av">Average<span class="d">required</span></th>{th}</tr></thead>'
            f'<tbody><tr class="ca"><td class="nm">Class average</td><td class="av">{round(sum(avg(s[0]) for s in S) / len(S))}%</td>{ca}</tr>{rows}</tbody></table></div>')


open(OUT + 'gb-1.html', 'w').write(page('Gradebook 1', f'''<div class="up"><section class="light" style="overflow:visible">
<div class="tools">{TABS}{FILT}</div>{KEY}{grid1()}</section></div>'''))

# 2. Grouped by unit, each unit with its own average; older units fold to one column
UNITS = [(4, 'Signal transduction and the cell cycle'), (3, 'Cellular Energetics'), (2, 'Cell Structure and Function')]
def grid2():
    top = '<th class="nm"></th><th class="av"></th>'
    th = ''
    ca = ''
    for u, ut in UNITS:
        cols = [a for a in REQ if a[4] == u]
        if u == 2:
            top += f'<th class="u gap" colspan="1">Unit 2<span>Show 2</span></th>'
            th += '<th class="ua gap"><span class="t">Unit 2 average</span><span class="d">2 assignments</span></th>'
            ca += f'<td class="ua gap">{round(sum(avg(s[0], [a[0] for a in cols]) or 0 for s in S) / len(S))}%</td>'
            continue
        top += f'<th class="u gap" colspan="{len(cols) + 1}">Unit {u} &middot; {ut}<span>Fold</span></th>'
        th += f'<th class="ua gap"><span class="t">Unit {u} average</span><span class="d">so far</span></th>' + ''.join(f'<th><span class="t">{t}</span><span class="d">{d}</span></th>' for aid, t, k, d, uu, req, st in cols)
        uv = [avg(s[0], [a[0] for a in cols]) for s in S]
        uv = [x for x in uv if x is not None]
        ca += f'<td class="ua gap">{round(sum(uv) / len(uv)) if uv else "&ndash;"}{"%" if uv else ""}</td>' + ''.join(f'<td>{classavg(a[0]) or "&ndash;"}{"%" if classavg(a[0]) else ""}</td>' for a in cols)
    rows = ''
    for s in ORDER:
        n = s[0]; av = avg(n)
        tds = ''
        for u, ut in UNITS:
            cols = [a for a in REQ if a[4] == u]
            ua = avg(n, [a[0] for a in cols])
            tds += f'<td class="ua gap">{f"<span class=\"v {colr(ua)}\">{ua}%</span>" if ua is not None else "<span class=\"ns\">&ndash;</span>"}</td>'
            if u != 2:
                tds += ''.join(f'<td>{cell(n, a[0])}</td>' for a in cols)
        rows += f'<tr><td class="nm"><a href="#">{n}</a></td><td class="av"><span class="v {colr(av)}">{av}%</span></td>{tds}</tr>'
    return (f'<div class="gwrap ug"><table class="gt"><thead><tr>{top}</tr><tr><th class="nm sorted">Student</th><th class="av">Average<span class="d">required</span></th>{th}</tr></thead>'
            f'<tbody><tr class="ca"><td class="nm">Class average</td><td class="av">{round(sum(avg(s[0]) for s in S) / len(S))}%</td>{ca}</tr>{rows}</tbody></table></div>')


open(OUT + 'gb-2.html', 'w').write(page('Gradebook 2', f'''<div class="up"><section class="light">
<div class="tools">{TABS}<div class="fl"><span class="c">Show optional</span></div></div>{KEY}{grid2()}</section></div>'''))

# 3. Compact squares with numbered columns and a key of what each number is (fits 30+ assignments)
def sq(n, aid):
    kd, v, late = G[n, aid]
    if kd == 'done':
        return f'<span class="sq {colr(v)}">{v}{"<i></i>" if late else ""}</span>'
    if kd == 'miss':
        return '<span class="sq ms">M</span>'
    if kd == 'prog':
        return '<span class="sq pg">&hellip;</span>'
    if kd == 'exc':
        return '<span class="sq ex">Ex</span>'
    return '<span class="sq ns"></span>'


def grid3():
    th = ''.join(f'<th class="n">{i + 1}<small>{a[3].split(", ")[-1] if "," in a[3] else ""}</small></th>' for i, a in enumerate(REQ))
    rows = ''
    for s in ORDER:
        n = s[0]; av = avg(n)
        rows += f'<tr><td class="nm"><a href="#">{n}</a></td><td class="av"><span class="v {colr(av)}">{av}%</span></td>' + ''.join(f'<td class="c">{sq(n, a[0])}</td>' for a in REQ) + '</tr>'
    keyl = ''.join(f'<div><b>{i + 1}</b>{a[1]}<span>{a[3]}</span></div>' for i, a in enumerate(REQ))
    return (f'<div class="gwrap hm"><table class="gt"><thead><tr><th class="nm sorted">Student</th><th class="av">Average</th>{th}</tr></thead><tbody>{rows}</tbody></table></div>'
            f'<div class="hmk">{keyl}</div>')


KEY3 = ('<div class="key"><span><b class="g">80+</b></span><span><b class="y">60 to 79</b></span><span><b class="r">under 60</b></span><span><b class="ms">M</b> missing, counts as 0</span>'
        '<span><b>&hellip;</b> in progress</span><span>dashed: not started</span><span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#3A7BD5"></span> late</span><span>Hover a square for the score and the assignment</span></div>')
open(OUT + 'gb-3.html', 'w').write(page('Gradebook 3', f'''<div class="up"><section class="light">
<div class="tools">{TABS}{FILT}</div>{KEY3}{grid3()}</section></div>'''))
print('ok')
