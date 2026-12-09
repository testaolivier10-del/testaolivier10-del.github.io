"""Path, round 3 (owner 2026-12-08: round 2 too long, too much text, top card too much, does not feel like a path).
Round 3: a real trail of round stops with almost no text. One stop per topic (Learn then Practice inside it), so the
trail is half as long. The next stop has a bubble with its name and Start. The top is one slim line.
A: winding trail. B: straight trail with one-word labels. C: the whole course as short lines, one per unit.
Sample students are the same as round 2 (mk37.py has the pace checks)."""
import json, re
ROOT = '/home/claude/testaolivier10-del.github.io/'
P = lambda k: json.load(open(ROOT + f'assets/path/{k}.json'))
BIO, NR = P('apbio'), P('nremt')
NR_NAMES = ['Foundations of EMS', 'Airway and patient assessment', 'Communication, medicines and medical emergencies',
            'Poisoning, behavioral emergencies and trauma', 'Trauma, environment, pregnancy, special patients and operations']

# node: (kind, short label, full name, minutes, score or None). kinds: T topic, S skill, R review, X test, F free response
def bio():
    T = {t['n']: t['t'] for t in BIO['topics']}
    t = lambda n, s=None: ('T', n, f'{n} {T[n]}', 25, s)
    sk = lambda name, s=None: ('S', 'Skill', f'Skill: {name}', 12, s)
    u1 = [t('1.1', 75), sk('Mean, median, mode and range'), sk('Independent and dependent variables', 92), t('1.2', 63),
          ('R', 'Review', 'Mixed review', 15, 75), t('1.3', 50), sk('Graph construction', 100), t('1.4', 88), t('1.5', 88),
          ('R', 'Review', 'Mixed review', 15, 75), sk('Controls and what they rule out'),
          t('1.6'), t('1.7'), ('R', 'Review', 'Mixed review: Unit 1', 15, None), ('X', 'Test', 'Unit 1 test', 25, None),
          ('F', 'FRQ', 'Free response: Unit 1', 20, None)]
    u2 = [t('2.1'), t('2.2'), t('2.3'), t('2.4'), ('R', 'Review', 'Mixed review', 15, None), t('2.5')]
    return u1, u2, 11, 7     # done nodes, index where this week's goal ends (after 2.2)


def nr():
    T = {t['n']: t['t'] for t in NR['topics']}
    t = lambda n, s=None: ('T', n, f'{n} {T[n]}', 35, s)
    u1 = [t('1', 88), t('2', 75), t('3', 63), t('4', 70), ('R', 'Review', 'Mixed review', 15, 85), t('5', 88), t('6', 70),
          t('7', 88), t('8'), ('R', 'Review', 'Mixed review: chapters 1 to 8', 15, None), ('X', 'Check', 'Section check: chapters 1 to 8', 25, None)]
    u2 = [t('9'), t('10'), t('11'), t('12'), ('R', 'Review', 'Mixed review', 15, None), t('13'), t('14')]
    return u1, u2, 8, 7      # done nodes, this week ends after chapter 12 (u2 index 3 -> overall 11+4=15)


TIER = lambda s: '#2E8B57' if s >= 80 else '#E0A526' if s >= 55 else '#D9534F'
ICON = {'T': '&#9654;', 'S': '&#9672;', 'R': '&#8635;', 'X': '&#9733;', 'F': '&#9998;'}
ICON_DONE = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'

CSS = '''
.sticky-cta{display:none!important}.course-nav,#site-header{position:static!important}#levlBottomNav{position:static!important}
.p3{max-width:560px;margin:-60px auto 0;padding:0 16px 40px;position:relative;z-index:2;font-family:var(--font-ui,system-ui);color:#0B1A33}
.p3 *{box-sizing:border-box;min-width:0}
.p3 .top{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;border:1.5px solid #E3E8EF;border-radius:18px;padding:12px 16px;box-shadow:0 8px 24px rgba(11,26,51,.06)}
.p3 .top b{font:900 15px var(--display,system-ui)}
.p3 .top .wd{display:flex;gap:5px;margin-top:6px}.p3 .top .wd i{width:22px;height:8px;border-radius:99px;background:#EEF1F5}
.p3 .top .wd i.on{background:#F5C842}
.p3 .pill{font:800 13px var(--font-ui,system-ui);border-radius:99px;padding:5px 11px;background:#FFF3CF;color:#7A5300;white-space:nowrap}
.p3 .pill.ok{background:#E3F4EA;color:#1F6B3A}
.p3 .gear{font:800 13px var(--font-ui,system-ui);color:#5B6678;text-decoration:underline;text-underline-offset:3px}
.p3 .ub{margin:26px 0 8px;border-radius:16px;padding:14px 18px;color:#fff;display:flex;justify-content:space-between;align-items:center;gap:10px}
.p3 .ub small{display:block;font:800 11.5px var(--font-ui,system-ui);letter-spacing:.07em;text-transform:uppercase;opacity:.85}
.p3 .ub b{font:900 18px/1.2 var(--display,system-ui)}
.p3 .ub .n{font:800 13px var(--font-ui,system-ui);background:rgba(255,255,255,.18);border-radius:99px;padding:4px 10px;white-space:nowrap}
.p3 .ub.u1{background:#2E7D4F}.p3 .ub.u2{background:#3A64B8}
.p3 .ub.off{background:#fff;color:#0B1A33;border:1.5px solid #E3E8EF;margin:10px 0 0;padding:12px 18px}.p3 .ub.off .n{background:#EEF1F5}
/* trail */
.p3 .trail{position:relative;display:flex;flex-direction:column;align-items:center;gap:14px;padding:10px 0}
.p3 .nd{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px}
.p3 .c{width:62px;height:58px;border-radius:50%;display:grid;place-items:center;font:900 20px var(--display,system-ui);color:#fff;background:#D7DDE5;box-shadow:0 6px 0 #B9C1CC}
.p3 .c.S{width:46px;height:44px;font-size:16px}
.p3 .c.R,.p3 .c.X,.p3 .c.F{border-radius:16px}
.p3 .c.ng{background:#8A94A3;box-shadow:0 6px 0 #6E7786}
.p3 .c.cur{width:76px;height:72px;font-size:26px;background:#F5C842;color:#0B1A33;box-shadow:0 7px 0 #D4A62A,0 0 0 8px #FFF3CF}
.p3 .c.wk{background:#fff;color:#9A7A1E;border:3px solid #F5C842;box-shadow:0 6px 0 #E8D59A}
.p3 .c.lt{background:#fff;color:#B4BCC8;border:3px solid #DDE2E9;box-shadow:0 6px 0 #E6EAF0}
.p3 .nd>span{font:800 12px var(--font-ui,system-ui);color:#5B6678}
.p3 .bub{position:relative;margin:4px 0 8px;background:#0B1A33;color:#fff;border-radius:16px;padding:14px 16px;width:min(320px,100%);text-align:center}
.p3 .bub:before{content:"";position:absolute;top:-8px;left:50%;margin-left:-9px;border:9px solid transparent;border-top:0;border-bottom-color:#0B1A33}
.p3 .bub b{display:block;font:900 17px/1.25 var(--display,system-ui)}
.p3 .bub em{display:block;font-style:normal;font:700 13px var(--font-ui,system-ui);color:#B9C3D3;margin:3px 0 10px}
.p3 .bub .go{display:block;background:#F5C842;color:#0B1A33;font:800 16px var(--font-ui,system-ui);border-radius:12px;padding:11px;box-shadow:0 4px 0 #D4A62A}
.p3 .bub .alt{display:inline-block;margin-top:9px;font:700 13px var(--font-ui,system-ui);color:#B9C3D3;text-decoration:underline;text-underline-offset:3px}
.p3 .flag{display:flex;align-items:center;gap:8px;width:100%;font:800 12.5px var(--font-ui,system-ui);color:#9A6400;margin:2px 0}
.p3 .flag:before,.p3 .flag:after{content:"";flex:1;border-top:2px dashed #E0A526}
.p3 .more{font:800 13.5px var(--font-ui,system-ui);color:#5B6678;text-decoration:underline;text-underline-offset:3px;margin:4px 0}
.p3 .key{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;font:700 12px var(--font-ui,system-ui);color:#5B6678;margin:18px 0 0}
.p3 .key i{display:inline-block;width:11px;height:11px;border-radius:50%;vertical-align:-1px;margin-right:4px}
/* B straight */
.p3 .line{position:relative;padding:6px 0 6px 0}
.p3 .line:before{content:"";position:absolute;left:30px;top:20px;bottom:20px;width:4px;border-radius:2px;background:#E3E8EF}
.p3 .row{position:relative;display:flex;align-items:center;gap:14px;margin:12px 0}
.p3 .row .c{flex:0 0 auto}.p3 .row .c.S{margin:0 8px}
.p3 .row b{font:800 15px/1.25 var(--font-ui,system-ui)}.p3 .row.dn b{color:#5B6678;font-weight:700}
.p3 .row .bub{text-align:left;margin:0;width:auto;flex:1}.p3 .row .bub:before{top:50%;left:-8px;margin:-9px 0 0;border:9px solid transparent;border-left:0;border-right-color:#0B1A33}
.p3 .row .flag{margin-left:0}
/* C map */
.p3 .mp{background:#fff;border:1.5px solid #E3E8EF;border-radius:18px;padding:6px 16px;margin-top:14px}
.p3 .ur{display:grid;grid-template-columns:28px minmax(0,1fr);gap:4px 12px;align-items:center;padding:12px 0;border-bottom:1px solid #EEF1F5}
.p3 .ur:last-child{border:0}
.p3 .ur .no{grid-row:span 2;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:900 13px var(--display,system-ui);background:#EEF1F5}
.p3 .ur.on .no{background:#F5C842}.p3 .ur.dn .no{background:#2E8B57;color:#fff}
.p3 .ur b{font:800 14.5px var(--font-ui,system-ui)}
.p3 .dots{display:flex;align-items:center;gap:0}
.p3 .dots i{flex:1;max-width:22px;height:6px;background:#E3E8EF}.p3 .dots i:first-child{border-radius:3px 0 0 3px}
.p3 .dots u{width:12px;height:12px;border-radius:50%;background:#fff;border:2.5px solid #CFD6E0;flex:0 0 12px;text-decoration:none}
.p3 .dots u.d{border:0}.p3 .dots u.c0{background:#F5C842;border-color:#D4A62A;width:18px;height:18px;flex-basis:18px}
.p3 .dots u.w{border-color:#F5C842}.p3 .dots i.d{background:#9FD3B3}
.p3 .dstrip{display:flex;align-items:center;gap:5px;flex-wrap:wrap;background:#fff;border:1.5px solid #E3E8EF;border-radius:14px;padding:10px 14px;font:800 13.5px var(--font-ui,system-ui);color:#1F6B3A}.p3 .dstrip span:first-child{margin-right:6px}.p3 .dstrip u{width:14px;height:14px;border-radius:50%}
@media(max-width:760px){.p3{margin-top:14px}}
'''


def shell(cdir):
    s = open(ROOT + cdir + '/index.html').read()
    a = s.index('<div class="lp-home" id="lpHome">'); b = s.index('<section class="media"')
    return s[:a], s[b:]


def page(cdir, name, body):
    a, b = shell(cdir)
    s = a + f'<div class="p3">{body}</div>' + b
    s = s.replace('</head>', f'<style>{CSS}</style></head>', 1)
    s = re.sub(r'<script src="[^"]*(path|hub|premium|r3-home|home)[a-z-]*\.js"[^>]*></script>', '', s)
    open(ROOT + cdir + f'/_p3-{name}.html', 'w').write(s)


def build(k):
    ap = k == 'apbio'
    D = BIO if ap else NR
    u1, u2, ndone, wk_in_u2 = bio() if ap else nr()
    allst = u1 + u2
    n1 = len(u1)
    wend = n1 + wk_in_u2 - 3 if ap else n1 + 4          # index after the last stop of this week's goal
    if ap: wend = n1 + 2                                 # 2.1 and 2.2 finish the 4 topics (1.6, 1.7, 2.1, 2.2)
    wk_topics = sum(1 for s in allst[ndone:wend] if s[0] == 'T')
    assert wk_topics == (4 if ap else 5), wk_topics
    word = 'topics' if ap else 'chapters'
    top = (f'<div class="top"><div><b>{"Exam May 3" if ap else "Test about Feb 20"}</b>'
           f'<div class="wd">' + ''.join('<i></i>' for _ in range(wk_topics)) + f'</div>'
           f'<span style="font:700 12px var(--font-ui,system-ui);color:#5B6678;white-space:nowrap">0 of {wk_topics} {word} this week</span></div>'
           f'<div style="text-align:right"><span class="pill{"" if ap else " ok"}">{"1 topic behind" if ap else "2 chapters ahead"}</span>'
           f'<div style="margin-top:8px"><span class="gear">Edit path</span></div></div></div>')
    units = [(i, u) for i, u in enumerate(D['units']) if u['label'] != 'Skills']
    ut = lambda i: units[i][1]['title'] if ap else NR_NAMES[i]
    ulab = lambda i: units[i][1]['label']
    ntop = lambda i: sum(1 for t in D['topics'] if t['u'] == units[i][0])
    done_t = 5 if ap else 7

    def banner(i, d, cls):
        return (f'<div class="ub {cls}"><div><small>{ulab(i)}</small><b>{ut(i)}</b></div>'
                f'<span class="n">{d} of {ntop(i)} {word}</span></div>')

    def node(j, st, label=True):
        kd, short, name, m, s = st
        if j < ndone:
            cls, ic, col = ('ng' if s is None else ''), ICON_DONE, ('' if s is None else f' style="background:{TIER(s)};box-shadow:0 6px 0 rgba(0,0,0,.18)"')
        elif j == ndone:
            cls, ic, col = 'cur', ICON[kd], ''
        else:
            cls, ic, col = ('wk' if j < wend else 'lt'), ICON[kd], ''
        return f'<span class="c {kd} {cls}"{col}>{ic}</span>'

    def bubble(st):
        kd, short, name, m, s = st
        what = (f'Lesson + 8 questions &middot; {m} min' if kd == 'T' else f'{m} min')
        return (f'<div class="bub"><b>{name}</b><em>{what}</em><span class="go">Start</span>'
                f'<span class="alt">Already know it?</span></div>')

    flag = f'<div class="flag">End of this week&rsquo;s goal ({wk_topics} {word})</div>'
    key = ('<div class="key"><span><i style="background:#2E8B57"></i>Strong</span><span><i style="background:#E0A526"></i>Okay</span>'
           '<span><i style="background:#D9534F"></i>Needs work</span><span><i style="background:#fff;border:2px solid #F5C842"></i>This week</span></div>')
    rest = ''.join(banner(i, 0, 'off') for i in range(2, len(units)))

    # ---------- A: winding trail
    X = [0, -70, -110, -70, 0, 70, 110, 70]
    def trail(a, b):
        h = ''
        for j in range(a, b):
            if j == wend: h += flag
            st = allst[j]
            h += f'<div class="nd" style="transform:translateX({X[j % 8]}px)">{node(j, st)}<span>{st[1]}</span></div>'
            if j == ndone: h += bubble(st)
        return h
    strip = ('<div class="dstrip"><span>Done</span>' + ''.join(f'<u style="background:{TIER(st[4]) if st[4] is not None else "#8A94A3"}"></u>' for st in allst[:ndone]) + '<span class="more" style="margin:0 0 0 auto">Show</span></div>')
    A = (top + banner(0, done_t, 'u1') + strip + f'<div class="trail">{trail(ndone, n1)}</div>' + banner(1, 0, 'u2') +
         f'<div class="trail">{trail(n1, len(allst))}<span class="more">Show all of {ulab(1)}</span></div>' + rest + key)
    page('bio' if ap else 'nremt', 'a', A)

    # ---------- B: straight trail, one-word labels, done stops folded
    def rows(a, b, fold=False):
        h = ''
        if fold:
            h += (f'<div class="row dn"><span class="c ng" style="background:#2E8B57;box-shadow:0 6px 0 #1F6B3A">{ICON_DONE}</span>'
                  f'<b>Done so far</b><span class="more" style="margin-left:auto">Show</span></div>')
        for j in range(a, b):
            if j == wend: h += flag
            st = allst[j]
            if j == ndone:
                h += f'<div class="row">{node(j, st)}{bubble(st)}</div>'
            else:
                h += f'<div class="row">{node(j, st)}<b>{st[2] if j > ndone else st[1]}</b></div>'
        return h
    B = (top + banner(0, done_t, 'u1') + f'<div class="line">{rows(ndone, n1, fold=True)}</div>' + banner(1, 0, 'u2') +
         f'<div class="line">{rows(n1, len(allst))}</div>' + rest + key)
    page('bio' if ap else 'nremt', 'b', B)

    # ---------- C: the whole course as short lines, the current one opened as a trail
    def dots(i):
        tops = [st for st in allst if st[0] == 'T']
        if i == 0:
            t1 = [st for st in u1 if st[0] == 'T']
            seq = [('d', st[4]) if q < done_t else 'c0' if q == done_t else 'w' for q, st in enumerate(t1)]
        elif i == 1: seq = ['w' if q < wk_topics - (len([st for st in u1 if st[0] == 'T']) - done_t) else '' for q in range(ntop(1))]
        else: seq = [''] * ntop(i)
        out = ''
        for q, c in enumerate(seq):
            sc = None
            if isinstance(c, tuple): c, sc = c
            if q: out += f'<i class="{"d" if c == "d" else ""}"></i>'
            out += f'<u class="{c}"' + (f' style="background:{TIER(sc) if sc is not None else "#8A94A3"}"' if c == 'd' else '') + '></u>'
        return f'<div class="dots">{out}</div>'
    mp = ''
    for i in range(len(units)):
        cls = 'on' if i == 0 else ''
        mp += (f'<div class="ur {cls}"><span class="no">{i + 1}</span><b>{ut(i)}</b>{dots(i)}</div>')
        if i == 0:
            cur = allst[ndone]
            mp += f'<div class="trail" style="padding:10px 0 16px">{node(ndone, cur)}{bubble(cur)}</div>'
    C = top + f'<div class="mp">{mp}</div>' + key
    page('bio' if ap else 'nremt', 'c', C)
    print(k, 'week', wk_topics, 'stops this week', wend - ndone)


build('apbio')
build('nremt')
