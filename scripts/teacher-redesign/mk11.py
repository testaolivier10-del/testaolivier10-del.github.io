"""Gradebook, revised (owner 2026-12-02): only due work, soft fills, lowest first, send status per column, Scores | Mastery."""
import random
src = open('/home/claude/shots/mk10.py').read()
ns = {}
exec(src.split("REQ = [a for a in AS if a[5]]")[0], ns)
HEAD, FOOT, A, OUT, EXTRA, X, X9, XG, NAVS, S, TABS, band = (ns[k] for k in ['HEAD', 'FOOT', 'A', 'OUT', 'EXTRA', 'X', 'X9', 'XG', 'NAVS', 'S', 'TABS', 'band'])

# id, title, due, unit, send status
DUE = [('u3t', 'Unit 3 test: Cellular Energetics', 'Sat, Nov 28', 3, ('new', 3)),
       ('u3r', 'Unit 3 practice: respiration', 'Tue, Nov 24', 3, ('sent', 0)),
       ('u3e', 'Unit 3 practice: enzymes', 'Thu, Nov 19', 3, ('sent', 0)),
       ('u2m', 'Unit 2 practice: membranes', 'Fri, Nov 13', 2, ('sent', 0)),
       ('u2f', 'Free response: osmosis lab', 'Wed, Nov 11', 2, ('not', 0)),
       ('u2t', 'Unit 2 test: Cell Structure', 'Fri, Nov 6', 2, ('sent', 0)),
       ('u1a', 'Unit 1 test', 'Fri, Oct 16', 1, ('sent', 0)), ('u1b', 'Unit 1 practice: water', 'Fri, Oct 9', 1, ('sent', 0)), ('u1c', 'Unit 1 practice: macromolecules', 'Fri, Oct 2', 1, ('sent', 0))]
random.seed(11)
G = {}
for s in S:
    n, m = s[0], s[4]
    for aid, *_ in DUE:
        G[n, aid] = ('d', max(8, min(100, round(m + 10 + random.randint(-15, 15)))), random.random() < .06)
for n, aid in [('Lucas D.', 'u3t'), ('Priya K.', 'u3t'), ('Zoe N.', 'u2f'), ('Jordan P.', 'u3r')]:
    G[n, aid] = ('m', 0, False)
G['Ben A.', 'u2m'] = ('x', None, False)


def avg(n, ids=None):
    v = [G[n, a][1] for a, *_ in DUE if (not ids or a in ids) and G[n, a][0] in 'dm']
    return round(sum(v) / len(v)) if v else None


def c(v):
    return 'g' if v >= 80 else 'y' if v >= 60 else 'r'


XR = '''
.gb .seg{display:inline-flex;border:1.5px solid var(--line);border-radius:12px;padding:3px;background:#F4F6F9}
.gb .seg span{padding:6px 14px;border-radius:9px;font:800 14px var(--font-ui);color:var(--muted)}
.gb .seg span.on{background:var(--white);color:var(--ink);box-shadow:0 1px 3px rgba(11,26,51,.18)}
.gb .fr td.f{padding:3px}
.gb .fr .fc{display:grid;place-items:center;height:32px;min-width:64px;border-radius:8px;font:800 13.5px var(--font-ui);position:relative}
.gb .fr .fc.g{background:#DDF0E2;color:#1F6B3A}.gb .fr .fc.y{background:#FFF0C7;color:#7A5200}.gb .fr .fc.r{background:#FBE0DA;color:#A33B26}
.gb .fr .fc.m{background:#D9534F;color:#fff}.gb .fr .fc.x{background:#F1F4F8;color:var(--muted);font-style:italic}.gb .fr .fc.n{background:none;color:#C3CAD5}
.gb .fr .fc i{position:absolute;right:4px;top:4px;width:7px;height:7px;border-radius:50%;background:#3A7BD5}
.gb .fr td.ua .fc{min-width:72px;font-weight:900}
.gb .snd{display:block;margin-top:5px;font:800 11px var(--font-ui);white-space:nowrap}
.gb .snd.sent{color:#1F6B3A}.gb .snd.new{color:#fff;background:#0B1A33;border-radius:999px;padding:2px 8px;display:inline-block}.gb .snd.not{color:#B4412F}
.gb .sortl{font:700 14px var(--font-ui);color:var(--muted)}.gb .sortl b{color:var(--ink);border:1.5px solid var(--line);border-radius:10px;padding:6px 12px;margin-left:6px;font-weight:800}
.gb .key i{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-right:5px}
.gb .ug th.u{text-align:left;padding-left:12px}
.gb .lowtag{display:block;font:700 11.5px var(--font-ui);color:var(--muted)}
'''

def page(title, body, bandhtml=None):
    h = HEAD.format(title=title, A=A, extra=EXTRA + X + X9 + XG + XR).replace('<main class="r3 r3-home d5 lx" data-cover="site">',
        NAVS.split('<div class="lvt-demo')[0] + '<main class="r3 r3-inner d5 lx yc ch as st9 gb" data-cover="apbio">' + '<div class="lvt-demo' + NAVS.split('<div class="lvt-demo')[1])
    return h + (bandhtml or band()) + '<div class="hwrap">' + body + '</div><div style="height:80px"></div>' + FOOT.format(A=A, script='')


BAND = band().replace('Send grades to Google Classroom</a>', 'Send 3 new grades to Google Classroom</a>')
KEYF = ('<div class="key"><span><i style="background:#DDF0E2"></i>80+</span><span><i style="background:#FFF0C7"></i>60 to 79</span><span><i style="background:#FBE0DA"></i>under 60</span>'
        '<span><i style="background:#D9534F"></i>Missing, counts as 0</span><span><i style="background:#3A7BD5;border-radius:50%;width:8px;height:8px;vertical-align:1px"></i>late</span><span>Only work that is already due</span></div>')
TOOLS = lambda view: (f'<div class="tools">{TABS}<div class="fl"><div class="seg"><span class="{"on" if view == "s" else ""}">Scores</span><span class="{"on" if view == "m" else ""}">Mastery</span></div>'
                      + ('<span class="c">Show open work</span>' if view == 's' else '') + '<span class="sortl">Sort<b>Lowest first</b></span></div></div>')
ORDER = sorted(S, key=lambda s: avg(s[0]))


def fc(n, aid):
    k, v, late = G[n, aid]
    if k == 'd':
        return f'<span class="fc {c(v)}">{v}%{"<i></i>" if late else ""}</span>'
    if k == 'm':
        return '<span class="fc m">Missing</span>'
    return '<span class="fc x">Excused</span>'


def snd(st):
    k, n = st
    return {'sent': '<span class="snd sent">&#10003; Sent</span>', 'new': f'<span class="snd new">{n} new to send</span>', 'not': '<span class="snd not">Not sent</span>'}[k]


def scores():
    top = '<th class="nm"></th><th class="av"></th>'; th = ''; ca = ''
    for u, ut in [(3, 'Cellular Energetics'), (2, 'Cell Structure and Function'), (1, 'Chemistry of Life')]:
        cols = [d for d in DUE if d[3] == u]; ids = [d[0] for d in cols]
        uv = [avg(s[0], ids) for s in S]
        if u == 1:
            top += '<th class="u gap">Unit 1<span>Show 3</span></th>'
            th += '<th class="ua gap"><span class="t">Unit 1 average</span><span class="snd sent">&#10003; All sent</span></th>'
            ca += f'<td class="ua gap">{round(sum(uv) / len(uv))}%</td>'
            continue
        top += f'<th class="u gap" colspan="{len(cols) + 1}">Unit {u} &middot; {ut}<span>Fold</span></th>'
        th += f'<th class="ua gap"><span class="t">Unit {u} average</span></th>' + ''.join(f'<th><span class="t">{t}</span><span class="d">{d}</span>{snd(st)}</th>' for aid, t, d, uu, st in cols)
        ca += f'<td class="ua gap">{round(sum(uv) / len(uv))}%</td>' + ''.join(f'<td>{round(sum(G[s[0], a][1] for s in S if G[s[0], a][0] in "dm") / sum(1 for s in S if G[s[0], a][0] in "dm"))}%</td>' for a in ids)
    rows = ''
    for s in ORDER:
        n = s[0]; av = avg(n); tds = ''
        for u in (3, 2, 1):
            ids = [d[0] for d in DUE if d[3] == u]; ua = avg(n, ids)
            tds += f'<td class="f ua gap"><span class="fc {c(ua)}">{ua}%</span></td>'
            if u != 1:
                tds += ''.join(f'<td class="f">{fc(n, a)}</td>' for a in ids)
        rows += f'<tr><td class="nm"><a href="#">{n}</a></td><td class="f av"><span class="fc {c(av)}">{av}%</span></td>{tds}</tr>'
    return (f'<div class="gwrap ug fr"><table class="gt"><thead><tr>{top}</tr><tr><th class="nm">Student</th><th class="av sorted">Average<span class="d">required</span></th>{th}</tr></thead>'
            f'<tbody><tr class="ca"><td class="nm">Class average</td><td class="av">{round(sum(avg(s[0]) for s in S) / len(S))}%</td>{ca}</tr>{rows}</tbody></table></div>')


open(OUT + 'gb-4.html', 'w').write(page('Gradebook revised', f'<div class="up"><section class="light">{TOOLS("s")}{KEYF}{scores()}</section></div>', BAND))

# Mastery view: students by unit, the current unit opened to its topics
TOP4 = ['4.1 Cell Communication', '4.2 Intro to Signal Transduction', '4.3 Signal Transduction Pathways', '4.4 to 4.7 not started']
random.seed(5)
MU = {}
for s in S:
    n, m = s[0], s[4]
    MU[n] = [max(5, min(100, m + 10 + random.randint(-10, 12))), max(5, min(100, m + 8 + random.randint(-10, 12))), max(5, min(100, m + 10 + random.randint(-10, 12)))]
    base = s[1]
    MU[n].append([max(0, min(100, base + 25 + random.randint(0, 30))), max(0, min(100, base + 20 + random.randint(0, 25))), max(0, min(100, base + 5 + random.randint(0, 20))), None])


def mf(v):
    return f'<span class="fc {c(v)}">{v}%</span>' if v is not None else '<span class="fc n">&ndash;</span>'


def mastery():
    top = '<th class="nm"></th><th class="av"></th><th class="u gap" colspan="3">Units done</th><th class="u gap" colspan="5">Unit 4 &middot; now, by topic<span>Fold</span></th>'
    th = ''.join(f'<th class="{"gap" if i == 0 else ""}"><span class="t">Unit {u}</span></th>' for i, u in enumerate((1, 2, 3)))
    th += '<th class="ua gap"><span class="t">Unit 4 so far</span></th>' + ''.join(f'<th><span class="t">{t}</span></th>' for t in TOP4)
    order = sorted(S, key=lambda s: s[4])
    rows = ''
    for s in order:
        n = s[0]; u = MU[n]
        u4 = round(sum(x for x in u[3] if x is not None) / 3)
        rows += (f'<tr><td class="nm"><a href="#">{n}</a></td><td class="f av">{mf(s[4])}</td>' + ''.join(f'<td class="f{" gap" if i == 0 else ""}">{mf(v)}</td>' for i, v in enumerate(u[:3]))
                 + f'<td class="f ua gap">{mf(u4)}</td>' + ''.join(f'<td class="f">{mf(v)}</td>' for v in u[3]) + '</tr>')
    return (f'<div class="gwrap ug fr"><table class="gt"><thead><tr>{top}</tr><tr><th class="nm">Student</th><th class="av sorted">Overall<span class="d">mastery</span></th>{th}</tr></thead>'
            f'<tbody>{rows}</tbody></table></div>')


KEYM = ('<div class="key"><span><i style="background:#DDF0E2"></i>80+</span><span><i style="background:#FFF0C7"></i>60 to 79</span><span><i style="background:#FBE0DA"></i>under 60</span>'
        '<span>&ndash; not practiced yet</span><span>Mastery is what they can do now, from all their practice, not just assignments</span></div>')
open(OUT + 'gb-4m.html', 'w').write(page('Gradebook mastery', f'<div class="up"><section class="light">{TOOLS("m")}{KEYM}{mastery()}</section></div>', BAND))
print('ok')
