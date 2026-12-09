"""Path, round 2 (owner 2026-12-08), built on the agreed rules in docs/guided-path.md "Path rules". One place: the path
shows what to do now (no separate Up next or Today box). This week's stops are marked on the path, ending at a flag.
A: one winding path, one column. B: a straight timeline grouped by week. C: a unit rail beside the stops.
Sample students (numbers checked at the bottom):
- AP Biology: exam May 3 (prefilled), 3 to 4 hours a week, path made Nov 24, from the beginning. New topics finish
  4 weeks before the exam (Apr 5). Done: 1.1 to 1.5 and the 4 Unit 1 skills. Up next: 1.6 Learn.
- NREMT: test not booked, "1 to 3 months" (planned Feb 20), 5 or more hours a week, path made Dec 1. New chapters
  finish Jan 23. Done: chapters 1 to 7. Up next: chapter 8 Learn."""
import json, re, datetime as dt
ROOT = '/home/claude/testaolivier10-del.github.io/'
TODAY = dt.date(2026, 12, 8)
P = lambda k: json.load(open(ROOT + f'assets/path/{k}.json'))
BIO, NR = P('apbio'), P('nremt')
NR_NAMES = ['Foundations of EMS', 'Airway and patient assessment', 'Communication, medicines and medical emergencies',
            'Poisoning, behavioral emergencies and trauma', 'Trauma, environment, pregnancy, special patients and operations']
AP_W = ['8 to 11', '10 to 13', '12 to 16', '10 to 15', '8 to 11', '12 to 16', '13 to 20', '10 to 15']


def pace(total, start, finish, done):
    """topics a week, and how many should be done today, spreading `total` evenly from start to finish."""
    per_day = total / (finish - start).days
    should = round(per_day * (TODAY - start).days)
    left_weeks = (finish - TODAY).days / 7
    return round((total - done) / left_weeks, 1), should


BIO_PACE = pace(61, dt.date(2026, 11, 24), dt.date(2027, 4, 5), 5)      # topics (skills not counted)
NR_PACE = pace(40, dt.date(2026, 12, 1), dt.date(2027, 1, 23), 7)
assert BIO_PACE == (3.3, 6), BIO_PACE        # 3.3 a week; 6 should be done, 5 are: 1 behind
assert NR_PACE == (5.0, 5), NR_PACE          # 5 a week; 5 should be done, 7 are: 2 ahead


def bio_stops():
    T = {t['n']: t for t in BIO['topics']}
    L = lambda n: ('L', f'{n} {T[n]["t"]}', 15)
    Pr = lambda n: ('P', f'Practice: {n} {T[n]["t"]}', 10)
    S = lambda name: ('L', f'Skill: {name}', 12)
    u1 = [L('1.1'), Pr('1.1'), S('Mean, median, mode and range'), S('Independent and dependent variables'), L('1.2'), Pr('1.2'),
          ('R', 'Mixed review', 15), L('1.3'), Pr('1.3'), S('Graph construction'), L('1.4'), Pr('1.4'), L('1.5'), Pr('1.5'),
          ('R', 'Mixed review', 15), S('Controls and what they rule out'), L('1.6'), Pr('1.6'), L('1.7'), Pr('1.7'),
          ('R', 'Mixed review: Unit 1', 15), ('T', 'Unit 1 test', 25), ('F', 'Free response: Unit 1', 20)]
    u2 = [L('2.1'), Pr('2.1'), L('2.2'), Pr('2.2'), L('2.3'), Pr('2.3'), L('2.4'), Pr('2.4'), ('R', 'Mixed review', 15), L('2.5'), Pr('2.5')]
    return u1, u2


def nr_stops():
    T = {t['n']: t for t in NR['topics']}
    L = lambda n: ('L', f'{n} {T[n]["t"]}', 25)
    Pr = lambda n: ('P', f'Practice: {n} {T[n]["t"]}', 10)
    u1 = []
    for i, n in enumerate(['1', '2', '3', '4', '5', '6', '7', '8']):
        u1 += [L(n), Pr(n)]
        if i == 3: u1.append(('R', 'Mixed review', 15))
    u1 += [('R', 'Mixed review: chapters 1 to 8', 15), ('T', 'Section check: chapters 1 to 8', 25)]
    u2 = []
    for n in ['9', '10', '11', '12', '13', '14']:
        u2 += [L(n), Pr(n)]
        if n == '12': u2.append(('R', 'Mixed review', 15))
    return u1, u2


# done stops and their scores (None = notes only, no questions); the first not-done stop is current
BIO_U1, BIO_U2 = bio_stops()
NR_U1, NR_U2 = nr_stops()
BIO_DONE = 16       # 1.1 to 1.5 with practice, 4 skills, 2 mixed reviews
NR_DONE = 15        # chapters 1 to 7 with practice, one mixed review
BIO_SC = [88, 75, None, 92, 80, 63, 75, 84, 50, 100, 70, 88, 75, 88, 75, None]
NR_SC = [90, 88, 80, 75, 92, 63, 75, 70, 85, 50, 88, 75, 70, 80, 88]
assert len(BIO_SC) == BIO_DONE and len(NR_SC) == NR_DONE
assert sum(1 for s in BIO_U1[:BIO_DONE] if s[0] == 'L' and not s[1].startswith('Skill')) == 5   # 1.1 to 1.5
assert sum(1 for s in NR_U1[:NR_DONE] if s[0] == 'L') == 7


def week(stops, cur, weekly_topics):
    """this week's stops: from the current one through the Learn+Practice of `weekly_topics` more topics."""
    n, i = 0, cur
    while i < len(stops):
        k, name, m = stops[i]
        if k == 'P':
            n += 1
            if n == weekly_topics: return i + 1
        i += 1
    return i


TIER = lambda s: ('#2E8B57', 'Strong') if s >= 80 else ('#E0A526', 'Okay') if s >= 55 else ('#D9534F', 'Needs work')
ICON = {'L': '&#9654;', 'P': '&#9998;', 'R': '&#8635;', 'T': '&#9733;', 'F': '&#9998;'}
KIND = {'L': 'Learn', 'P': 'Practice', 'R': 'Mixed review', 'T': 'Test', 'F': 'Free response'}
QN = {'P': '8 questions', 'R': '12 questions', 'T': 'about 20 questions', 'F': '1 question'}

CSS = '''
.sticky-cta{display:none!important}.course-nav,#site-header{position:static!important}#levlBottomNav{position:static!important}
.pr{max-width:820px;margin:-70px auto 0;padding:0 16px 40px;position:relative;z-index:2;font-family:var(--font-ui,system-ui);color:#0B1A33}
.pr *{box-sizing:border-box;min-width:0}
.pr .cd{background:#fff;border:1.5px solid #E3E8EF;border-radius:20px;padding:18px 22px;box-shadow:0 8px 24px rgba(11,26,51,.06)}
.pr .k{font:800 12px var(--font-ui,system-ui);letter-spacing:.08em;text-transform:uppercase;color:#5B6678;margin:0 0 4px}
.pr h2{font:900 22px/1.15 var(--display,system-ui);margin:0}
.pr .s{font:700 14.5px/1.45 var(--font-ui,system-ui);color:#5B6678;margin:0}.pr .s b{color:#0B1A33}
.pr .lnk{font:800 14px var(--font-ui,system-ui);color:#0B1A33;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}
.pr .btn{display:inline-flex;align-items:center;justify-content:center;font:800 16px var(--font-ui,system-ui);border-radius:12px;padding:12px 24px;background:#F5C842;color:#0B1A33;white-space:nowrap}
.pr .row{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
.pr .sp{justify-content:space-between}
.pr .pbar{position:relative;height:12px;border-radius:99px;background:#EEF1F5;margin:12px 0 30px}
.pr .pbar i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:#2E8B57}
.pr .pbar .sh{position:absolute;top:-6px;bottom:-6px;width:3px;background:#9A6400;border-radius:2px}
.pr .pbar .shl{position:absolute;top:18px;transform:translateX(-50%);font:800 11.5px var(--font-ui,system-ui);color:#9A6400;white-space:nowrap}
.pr .pbar .yl{position:absolute;top:18px;transform:translateX(-50%);font:800 11.5px var(--font-ui,system-ui);color:#1F6B3A;white-space:nowrap}
.pr .pill{display:inline-flex;align-items:center;gap:6px;font:800 13.5px var(--font-ui,system-ui);border-radius:99px;padding:5px 12px;background:#FFF3CF;color:#7A5300}
.pr .pill.ok{background:#E3F4EA;color:#1F6B3A}
.pr .wk{display:flex;align-items:center;gap:10px;font:800 13.5px var(--font-ui,system-ui)}
.pr .wk .bar{width:120px;height:8px;border-radius:99px;background:#EEF1F5;overflow:hidden}.pr .wk .bar i{display:block;height:100%;background:#F5C842}
.pr .unit{border:1.5px solid #E3E8EF;border-radius:16px;background:#fff;margin:10px 0 0}
.pr .uh{display:grid;grid-template-columns:44px minmax(0,1fr) 140px 22px;gap:12px;align-items:center;padding:13px 18px}
.pr .uh .no{font:900 24px var(--display,system-ui);color:#2E8B57}
.pr .uh small{display:block;font:800 11.5px var(--font-ui,system-ui);letter-spacing:.06em;text-transform:uppercase;color:#5B6678}
.pr .uh b{font:900 16.5px/1.25 var(--display,system-ui)}
.pr .uh .c{font:700 13px var(--font-ui,system-ui);color:#5B6678;display:grid;gap:5px}
.pr .mb{height:8px;border-radius:99px;background:#EEF1F5;overflow:hidden}.pr .mb i{display:block;height:100%;background:#2E8B57}
.pr .fold{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#E9F6EE;border-radius:12px;padding:10px 14px;font:700 14px var(--font-ui,system-ui);color:#1F6B3A;margin:0 16px 8px}
.pr .dot{width:12px;height:12px;border-radius:4px;display:inline-block}
/* A: winding */
.pr .wind{position:relative;padding:8px 0 4px}
.pr .wind svg{position:absolute;inset:0;width:100%;height:100%}
.pr .st{position:relative;display:flex;gap:12px;align-items:center;min-height:84px;max-width:58%}.pr .lb{min-width:0}
.pr .udiv{position:relative;z-index:1;display:flex;align-items:center;gap:10px;margin:14px 0 6px;padding:10px 14px;border-radius:12px;background:#F4F6F9;font:800 14px var(--font-ui,system-ui)}.pr .udiv small{font:800 11.5px var(--font-ui,system-ui);letter-spacing:.06em;text-transform:uppercase;color:#5B6678}
.pr .ci{width:52px;height:52px;flex:0 0 52px;border-radius:50%;display:grid;place-items:center;font:900 16px var(--display,system-ui);background:#fff;border:3px solid #CFD6E0;color:#5B6678;position:relative;z-index:1}
.pr .ci.L{border-color:#2E8B57;color:#2E8B57}.pr .ci.P{border-color:#4C7BD9;color:#4C7BD9}.pr .ci.R{border-color:#C35A9E;color:#A03C80}.pr .ci.T,.pr .ci.F{border-color:#0B1A33;color:#0B1A33}
.pr .ci.done{background:#2E8B57;border-color:#2E8B57;color:#fff}
.pr .ci.wk{box-shadow:0 0 0 7px #FFE7A3}
.pr .lb small{display:block;font:800 11px var(--font-ui,system-ui);letter-spacing:.07em;text-transform:uppercase;color:#5B6678}
.pr .lb b{display:block;font:800 15px/1.3 var(--font-ui,system-ui)}
.pr .lb em{font-style:normal;font:700 12.5px var(--font-ui,system-ui);color:#5B6678}
.pr .now{position:relative;z-index:2;background:#fff;border:2.5px solid #F5C842;border-radius:18px;padding:16px 18px;box-shadow:0 10px 30px rgba(11,26,51,.10);max-width:460px}
.pr .now .big{width:64px;height:64px;flex:0 0 64px;border-radius:50%;background:#F5C842;display:grid;place-items:center;font-size:24px;box-shadow:0 5px 0 #D4A62A}
.pr .now h3{font:900 20px/1.2 var(--display,system-ui);margin:2px 0}
.pr .flag{display:flex;align-items:center;gap:10px;margin:6px 0;font:800 13.5px var(--font-ui,system-ui);color:#7A5300}
.pr .flag:before{content:"";flex:1;height:0;border-top:2px dashed #E0A526}
.pr .flag:after{content:"";flex:1;height:0;border-top:2px dashed #E0A526}
.pr .sc{display:inline-flex;align-items:center;gap:5px;font:800 12px var(--font-ui,system-ui);color:#5B6678}
/* B: timeline */
.pr .tl{position:relative;padding:4px 16px 12px 16px}
.pr .tl:before{content:"";position:absolute;left:41px;top:0;bottom:0;width:3px;background:#E3E8EF}
.pr .tr{position:relative;display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:12px;align-items:center;padding:8px 0}
.pr .tr .ci{width:36px;height:36px;flex:0 0 36px;font-size:13px;margin-left:8px;border-width:2.5px}
.pr .tr b{font:800 15px/1.3 var(--font-ui,system-ui)}.pr .tr small{display:block;font:700 12.5px var(--font-ui,system-ui);color:#5B6678}
.pr .tr.done b{color:#5B6678;font-weight:700}
.pr .wh{display:flex;justify-content:space-between;align-items:center;margin:14px 0 4px 52px;font:900 13px var(--font-ui,system-ui);letter-spacing:.06em;text-transform:uppercase;color:#7A5300}
.pr .wh.nx{color:#5B6678}
.pr .wband{background:#FFFBEA;border-radius:14px;margin:0 -8px;padding:0 8px 4px}
.pr .tr.cur{background:#fff;border:2.5px solid #F5C842;border-radius:16px;padding:14px 12px 14px 0;margin:6px -4px;box-shadow:0 8px 22px rgba(11,26,51,.08)}
.pr .tr.cur .ci{width:44px;height:44px;flex:0 0 44px;background:#F5C842;border-color:#F5C842;color:#0B1A33;margin-left:4px}
/* C: unit rail */
.pr.wide{max-width:1080px}
.pr .cg{display:grid;grid-template-columns:250px minmax(0,1fr);gap:20px;align-items:start}
.pr .rail{position:sticky;top:16px;background:#fff;border:1.5px solid #E3E8EF;border-radius:18px;padding:14px 12px}
.pr .rail a{display:grid;grid-template-columns:30px minmax(0,1fr);gap:10px;align-items:center;padding:8px;border-radius:10px;color:#0B1A33;text-decoration:none}
.pr .rail a.on{background:#FFF3CF}
.pr .rail .rn{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:900 13px var(--display,system-ui);background:#EEF1F5}
.pr .rail a.on .rn{background:#F5C842}.pr .rail a.dn .rn{background:#2E8B57;color:#fff}
.pr .rail b{display:block;font:800 13.5px/1.25 var(--font-ui,system-ui)}.pr .rail small{font:700 12px var(--font-ui,system-ui);color:#5B6678}
.pr .rail .ex{border-top:1px solid #EEF1F5;margin-top:8px;padding-top:8px}
.pr .legend{display:flex;gap:14px;flex-wrap:wrap;font:700 12.5px var(--font-ui,system-ui);color:#5B6678;margin:10px 4px 0}
.pr .note{font:700 13px var(--font-ui,system-ui);color:#7A8595;text-align:center;margin:12px 0 0}
@media(max-width:760px){.pr .wind .st{margin-left:4%!important;max-width:92%}.pr .wind .st:nth-of-type(even){margin-left:16%!important}.pr .wind>div[style]{margin-left:0!important}.pr .wind svg{display:none}.pr{margin-top:14px}.pr .wk .bar{width:60px}.pr .wh{margin-left:8px}.pr .uh{grid-template-columns:38px minmax(0,1fr) 20px}.pr .uh .c{grid-column:2;grid-row:2}.pr .st{max-width:88%}
.pr .cg{grid-template-columns:minmax(0,1fr)}.pr .rail{position:static;display:flex;overflow-x:auto;gap:6px;padding:8px}.pr .rail a{grid-template-columns:28px auto;white-space:nowrap}.pr .rail{flex-wrap:wrap;overflow:visible}.pr .rail .ex{border:0;margin:0;padding:0}.pr .rail small,.pr .rail b{display:none}.pr .rail a{grid-template-columns:28px;padding:3px;border-radius:50%}.pr .rail a.on{background:none}.pr .rail a.on .rn{box-shadow:0 0 0 3px #0B1A33}.pr .rail:before{content:'Units';font:800 12px var(--font-ui,system-ui);color:#5B6678;align-self:center;padding:0 4px}
.pr .tr{grid-template-columns:52px minmax(0,1fr)}.pr .tr .sc{grid-column:2;margin-top:-6px}.pr .tr>.lnk{display:none}.pr .now{max-width:100%}}
'''


def shell(cdir):
    s = open(ROOT + cdir + '/index.html').read()
    a = s.index('<div class="lp-home" id="lpHome">'); b = s.index('<section class="media"')
    return s[:a], s[b:]


def page(cdir, name, body, wide=False):
    a, b = shell(cdir)
    s = a + f'<div class="pr{" wide" if wide else ""}">{body}</div>' + b
    s = s.replace('</head>', f'<style>{CSS}</style></head>', 1)
    s = re.sub(r'<script src="[^"]*(path|hub|premium|r3-home|home)[a-z-]*\.js"[^>]*></script>', '', s)
    open(ROOT + cdir + f'/_pr-{name}.html', 'w').write(s)


def scorechip(s):
    if s is None: return '<span class="sc">Done</span>'
    c, t = TIER(s)
    return f'<span class="sc"><span class="dot" style="background:{c}"></span>{t}</span>'


def build(k):
    ap = k == 'apbio'
    D = BIO if ap else NR
    U1, U2 = (BIO_U1, BIO_U2) if ap else (NR_U1, NR_U2)
    ndone, SC = (BIO_DONE, BIO_SC) if ap else (NR_DONE, NR_SC)
    per, should = BIO_PACE if ap else NR_PACE
    done_topics = 5 if ap else 7
    total = 61 if ap else 40
    word = 'topics' if ap else 'chapters'
    wk_topics = 4 if ap else 5     # AP: 3.3 a week rounded up, which also closes the 1 behind; NREMT 5.0
    allst = U1 + U2
    wend = week(allst, ndone, wk_topics)
    wk_stops = allst[ndone:wend]
    wk_min = sum(m for _, _, m in wk_stops)
    diff = done_topics - should
    pace_txt = ('On pace' if diff == 0 else f'{abs(diff)} {word[:-1] if abs(diff) == 1 else word} {"ahead" if diff > 0 else "behind"}')
    goal = (f'Exam May 3 &middot; 3 to 4 hours a week' if ap else 'Test not booked: planned for about Feb 20 &middot; 5 or more hours a week')
    finish = 'Apr 5' if ap else 'Jan 23'
    units = [(i, u) for i, u in enumerate(D['units']) if u['label'] != 'Skills']
    cur = allst[ndone]
    n1 = len(U1)
    u2t = (D['units'][1]['title'] if ap else NR_NAMES[1])
    udiv = f'<div class="udiv"><span><small>Unit 2 starts</small><br>{u2t}</span></div>' if ap else f'<div class="udiv"><span><small>Chapters 9 to 16 start</small><br>{u2t}</span></div>'

    def head():
        you = done_topics / total * 100; sh = should / total * 100
        return (f'<section class="cd"><div class="row sp"><div><p class="k">Your path</p><h2 style="font-size:19px">{goal}</h2></div><span class="lnk">Edit path &rsaquo;</span></div>'
                f'<div class="row sp" style="margin-top:12px"><span class="pill{" ok" if diff >= 0 else ""}">{pace_txt}</span>'
                f'<span class="s"><b>{done_topics} of {total}</b> {word} done &middot; about <b>{per:g} a week</b> finishes them by {finish}</span></div>'
                f'<div class="pbar"><i style="width:{you:.1f}%"></i><span class="sh" style="left:{sh:.1f}%"></span>'
                f'<span class="{"shl" if diff < 0 else "yl"}" style="left:{max(sh, you) + 3:.1f}%">{"On pace: " + str(should) if diff < 0 else "You: " + str(done_topics)}</span></div>'
                f'<div class="row sp"><span class="wk">This week <span class="bar"><i style="width:0%"></i></span> 0 of {len(wk_stops)} stops</span>'
                f'<span class="s" style="font-size:13px">about {wk_min // 60} h {wk_min % 60} min, marked on the path</span></div></section>')

    def uhead(i, u, open_, d):
        n = sum(1 for t in D['topics'] if t['u'] == i)
        lab = u['label'] + (f' &middot; {AP_W[i]}% of the exam' if ap else '')
        title = u['title'] if ap else NR_NAMES[i]
        return (f'<div class="uh"><span class="no">{i + 1:02d}</span><div><small>{lab}</small><b>{title}</b></div>'
                f'<div class="c">{d} of {n} {word}<span class="mb"><i style="width:{d / n * 100:.0f}%"></i></span></div><span class="s">{"&#9652;" if open_ else "&#9662;"}</span></div>')

    def nowcard(st, wide=True):
        kd, nm, m = st
        return (f'<div class="now"><div class="row" style="gap:14px;align-items:flex-start"><span class="big">&#9654;</span><div style="flex:1">'
                f'<p class="k" style="color:#9A6400">Up next &middot; {KIND[kd]} &middot; about {m} min</p><h3>{nm}</h3>'
                f'<p class="s">The lesson, or the notes if you prefer reading.</p>'
                f'<div class="row" style="margin-top:12px"><span class="btn">Continue</span><span class="lnk">Already know it?</span><span class="lnk">Mark done</span></div></div></div></div>')

    fold_n = ndone
    recent = list(zip(allst[:ndone], SC))[-2:]
    fold_txt = (f'{fold_n - 2} earlier stops done' + (' (1.1 to 1.5 with practice, 3 skills, 1 mixed review)' if ap else ' (chapters 1 to 6 with practice, 1 mixed review)'))

    # ---------- A: one winding path
    xs = [58, 40, 26, 36, 54, 68, 58, 42, 30, 44, 60]
    seq = []
    for st, s in recent: seq.append(('done', st, s))
    seq.append(('cur', cur, None))
    for j, st in enumerate(allst[ndone + 1:wend + 2]):
        if ndone + 1 + j == n1: seq.append(('div', None, None))
        seq.append(('wk' if ndone + 1 + j < wend else 'later', st, None))
    rows = ''
    flag_done = False
    pts = []
    yy = 0
    for idx, (state, st, s) in enumerate(seq):
        if state == 'div':
            rows += udiv; yy += 70; continue
        kd, nm, m = st
        x = xs[idx % len(xs)]
        if state == 'later' and not flag_done:
            rows += f'<div class="flag">This week&rsquo;s goal ends here &middot; {wk_topics} {word}</div>'; flag_done = True; yy += 34
        if state == 'cur':
            rows += f'<div style="margin:6px 0 6px calc({x}% - 60px)">{nowcard(st)}</div>'; pts.append((x, yy + 70)); yy += 170
            continue
        cls = 'done' if state == 'done' else ''
        cls += ' wk' if state == 'wk' else ''
        ico = '&#10003;' if state == 'done' else ICON[kd]
        meta = (scorechip(s) if state == 'done' else f'<em>{QN.get(kd, "lesson or notes")} &middot; about {m} min</em>')
        rows += (f'<div class="st" style="margin-left:calc({x}% - 26px)"><span class="ci {kd} {cls}">{ico}</span>'
                 f'<span class="lb"><small>{KIND[kd]}</small><b>{nm}</b>{meta}</span></div>')
        pts.append((x, yy + 42)); yy += 84
    H = yy
    svg = ('<svg viewBox="0 0 100 %d" preserveAspectRatio="none" aria-hidden="true"><polyline points="%s" fill="none" stroke="#C9D1DC" stroke-width="5" '
           'stroke-dasharray="2 10" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>') % (H, ' '.join(f'{x},{y}' for x, y in pts))
    u0 = units[0]
    openu = (f'<div class="unit" style="border-color:#E0A526">{uhead(0, u0[1], True, done_topics if ap else 7).replace('<b>', '<b>' + ('Units 1 and 2: ' if False else ''))}'
             f'<div class="fold"><span>&#10003; {fold_txt}</span><span class="lnk" style="color:#1F6B3A">Show</span></div>'
             f'<div class="wind" style="padding:0 16px">{svg}{rows}</div>'
             f'<p class="note" style="margin:0 0 14px">Then the rest of {"Unit 2" if ap else "chapters 9 to 16"}</p></div>')
    rest = ''.join(f'<div class="unit">{uhead(i, u, False, 0)}</div>' for i, u in units[2:])
    legend = ('<div class="legend"><span><span class="dot" style="background:#2E8B57"></span> Strong 80%+</span><span><span class="dot" style="background:#E0A526"></span> Okay 55 to 79%</span>'
              '<span><span class="dot" style="background:#D9534F"></span> Needs work under 55%</span><span><span class="dot" style="background:#FFF3CF;outline:2px solid #F5C842"></span> This week</span></div>')
    A = head() + openu + rest + legend + '<p class="note">Jump anywhere. Everything you finish stays done.</p>'
    page('bio' if ap else 'nremt', 'a', A)

    # ---------- B: a straight timeline grouped by week
    def trow(st, state, s=None):
        kd, nm, m = st
        if state == 'cur':
            return (f'<div class="tr cur"><span class="ci">&#9654;</span><div><small style="color:#9A6400;font-weight:800">UP NEXT &middot; {KIND[kd].upper()} &middot; ABOUT {m} MIN</small>'
                    f'<b style="font-size:17px">{nm}</b><div class="row" style="margin-top:10px"><span class="btn" style="font-size:15px;padding:10px 18px">Continue</span><span class="lnk">Already know it?</span><span class="lnk">Mark done</span></div></div><span></span></div>')
        if state == 'done':
            return f'<div class="tr done"><span class="ci done">&#10003;</span><div><b>{nm}</b></div>{scorechip(s)}</div>'
        return f'<div class="tr"><span class="ci {kd}">{ICON[kd]}</span><div><b>{nm}</b><small>{KIND[kd]} &middot; {QN.get(kd, "lesson or notes")} &middot; about {m} min</small></div><span class="lnk" style="font-size:13px">Open</span></div>'
    body = ''.join(trow(st, 'done', s) for st, s in recent)
    body += f'<div class="wband"><div class="wh"><span>This week &middot; {wk_topics} {word}</span><span>0 of {len(wk_stops)} done</span></div>'
    TR = lambda a, b, stt: ''.join((udiv if i == n1 else '') + trow(allst[i], stt) for i in range(a, b))
    body += trow(cur, 'cur') + TR(ndone + 1, wend, 'wk') + '</div>'
    body += f'<div class="wh nx"><span>Next week</span><span></span></div>' + TR(wend, wend + 4, 'later')
    B = (head().replace('marked on the path', 'shaded below') +
         f'<div class="unit" style="border-color:#E0A526">{uhead(0, u0[1], True, done_topics if ap else 7).replace('<b>', '<b>' + ('Units 1 and 2: ' if False else ''))}'
         f'<div class="fold"><span>&#10003; {fold_txt}</span><span class="lnk" style="color:#1F6B3A">Show</span></div><div class="tl">{body}</div></div>'
         + rest + legend.replace('This week', 'This week (shaded)') + '<p class="note">Jump anywhere. Everything you finish stays done.</p>')
    page('bio' if ap else 'nremt', 'b', B)

    # ---------- C: a unit rail beside the stops
    rail = ''
    for i, u in units:
        n = sum(1 for t in D['topics'] if t['u'] == i)
        d = (done_topics if i == 0 else 0)
        title = u['title'] if ap else NR_NAMES[i]
        rail += f'<a class="{"on" if i == 0 else ""}" href="#"><span class="rn">{i + 1}</span><span><b>{title}</b><small>{d} of {n} &middot; {u["label"]}</small></span></a>'
    rail += ('<div class="ex"><a href="#"><span class="rn">&#9733;</span><span><b>Exam prep</b><small>from ' + ('Apr 5 &middot; 1 practice exam at halfway, 2 at the end' if ap else 'Jan 23 &middot; 3 practice exams') + '</small></span></a></div>')
    Cbody = (f'<div class="unit" style="border-color:#E0A526;margin-top:0">{uhead(0, u0[1], True, done_topics if ap else 7).replace('<b>', '<b>' + ('Units 1 and 2: ' if False else ''))}'
             f'<div class="fold"><span>&#10003; {fold_txt}</span><span class="lnk" style="color:#1F6B3A">Show</span></div><div class="tl">{body}</div></div>')
    C = head() + f'<div class="cg" style="margin-top:14px"><nav class="rail" aria-label="Units">{rail}</nav><div>{Cbody}{legend}<p class="note">Jump anywhere. Everything you finish stays done.</p></div></div>'
    page('bio' if ap else 'nremt', 'c', C, wide=True)
    print(k, 'per week', per, 'should', should, 'done', done_topics, pace_txt, 'week stops', len(wk_stops), 'min', wk_min, 'current', cur[1])


build('apbio')
build('nremt')
