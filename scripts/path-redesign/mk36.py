"""Path (every course's home, assets/course/path.js renderHome), round 1 (owner 2026-12-08). One layout for all 15
courses; shown in AP Biology and NREMT. Reader: a student opening the course. Questions, in order: what do I do now;
how far along am I and am I on pace for my exam; what is next and can I go elsewhere.
Research: Duolingo's 2022 path (one path ends "am I using it right?", but people missed choosing and seeing their
progress areas), Khan Academy Reimagined (a course progress summary; Path view and List view; Start or Continue per
unit), Brilliant (start where you want). Topic names and counts are real (assets/path/*.json).
A: a shorter path (finished stops fold into one line). B: a checklist by unit. C: a course strip to the exam date."""
import json, re
ROOT = '/home/claude/testaolivier10-del.github.io/'


def load(k):
    return json.load(open(ROOT + f'assets/path/{k}.json'))


BIO, NR = load('apbio'), load('nremt')
# NREMT section names today repeat the first chapter's title ("Poisoning and Overdose Emergencies" holds bleeding and
# fractures); the mockups use names for what each eight chapters hold.
NR_NAMES = ['Foundations of EMS', 'Airway and patient assessment', 'Communication, medicines and medical emergencies',
            'Poisoning, behavioral emergencies and trauma', 'Trauma, environment, pregnancy, special patients and operations']


def shell(course):
    s = open(ROOT + course + '/index.html').read()
    a = s.index('<div class="lp-home" id="lpHome">')
    b = s.index('<section class="media"')
    return s[:a], s[b:]


CSS = '''
.ph9{max-width:1120px;margin:-70px auto 0;padding:0 16px 40px;position:relative;z-index:2;font-family:var(--font-ui,system-ui);color:#0B1A33}
.ph9 *{box-sizing:border-box;min-width:0}
.ph9 .cd{background:#fff;border:1.5px solid #E3E8EF;border-radius:20px;padding:20px 22px;box-shadow:0 8px 24px rgba(11,26,51,.06)}
.ph9 .k{font:800 12px var(--font-ui,system-ui);letter-spacing:.08em;text-transform:uppercase;color:#5B6678;margin:0 0 4px}
.ph9 .k.y{color:#9A6400}
.ph9 h2{font:900 24px/1.15 var(--display,system-ui);margin:0 0 4px}
.ph9 h3{font:900 18px/1.2 var(--display,system-ui);margin:0}
.ph9 .s{font:700 14.5px/1.5 var(--font-ui,system-ui);color:#5B6678;margin:0}
.ph9 .s b{color:#0B1A33}
.ph9 .btn{display:inline-flex;justify-content:center;align-items:center;font:800 16px var(--font-ui,system-ui);border-radius:12px;padding:12px 22px;background:#F5C842;color:#0B1A33;white-space:nowrap;text-decoration:none;border:0}
.ph9 .btn.w{width:100%}
.ph9 .btn.ghost{background:#fff;border:1.5px solid #CFD6E0;font-size:14.5px;padding:9px 14px}
.ph9 .lnk{font:800 14px var(--font-ui,system-ui);color:#0B1A33;text-decoration:underline;text-underline-offset:3px}
.ph9 .row{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.ph9 .grid{display:grid;grid-template-columns:330px minmax(0,1fr);gap:22px;align-items:start}
.ph9 .side{display:grid;gap:16px;position:sticky;top:16px}
.ph9 .pb{height:10px;border-radius:99px;background:#EEF1F5;overflow:hidden}.ph9 .pb i{display:block;height:100%;background:var(--green,#2E8B57);border-radius:99px}
.ph9 .pace{display:grid;gap:8px}
.ph9 .pace b.n{font:900 30px var(--display,system-ui)}
.ph9 .ways{display:flex;gap:8px;flex-wrap:wrap}
.ph9 .unit{border:1.5px solid #E3E8EF;border-radius:16px;background:#fff;margin:0 0 10px}
.ph9 .unit.open{border-color:#E0A526;box-shadow:0 0 0 3px rgba(245,200,66,.25)}
.ph9 .uh{display:grid;grid-template-columns:48px minmax(0,1fr) 150px 26px;gap:14px;align-items:center;padding:14px 18px}
.ph9 .uh .no{font:900 26px var(--display,system-ui);color:#2E8B57}
.ph9 .uh small{display:block;font:800 11.5px var(--font-ui,system-ui);letter-spacing:.06em;text-transform:uppercase;color:#5B6678}
.ph9 .uh b{font:900 17px/1.25 var(--display,system-ui)}
.ph9 .uh .cnt{font:700 13px var(--font-ui,system-ui);color:#5B6678;display:grid;gap:5px}
.ph9 .chev{color:#5B6678;font-size:18px;text-align:center}
.ph9 .ub{padding:4px 18px 18px}
.ph9 .fold{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#E9F6EE;border-radius:12px;padding:10px 14px;font:700 14px var(--font-ui,system-ui);color:#1F6B3A;margin:0 0 6px}
.ph9 .wind{position:relative;padding:0}
.ph9 .wind svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.ph9 .stop{position:relative;display:flex;gap:12px;align-items:center;height:78px;width:max-content;max-width:60%}
.ph9 .dotx{width:50px;height:50px;border-radius:50%;display:grid;place-items:center;font:900 14px var(--display,system-ui);background:#fff;border:3px solid #CFD6E0;color:#5B6678;position:relative;z-index:1}
.ph9 .dotx.now{width:66px;height:66px;background:#F5C842;border:0;box-shadow:0 6px 0 #D4A62A,0 0 0 8px rgba(245,200,66,.25);color:#0B1A33;font-size:22px}
.ph9 .dotx.p{border-color:#8E7CC3;color:#6E59B0}.ph9 .dotx.r{border-color:#C35A9E;color:#A03C80}.ph9 .dotx.t{border-color:#0B1A33;color:#0B1A33}
.ph9 .stop .lb small{display:block;font:800 11px var(--font-ui,system-ui);letter-spacing:.07em;text-transform:uppercase;color:#5B6678}
.ph9 .stop .lb small.y{color:#9A6400}
.ph9 .stop .lb b{font:800 15px/1.3 var(--font-ui,system-ui)}
.ph9 .more{font:800 14px var(--font-ui,system-ui);color:#0B1A33;text-align:center;margin:6px 0 0}
.ph9 .list .it{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:12px;align-items:center;padding:11px 0;border-top:1px solid #EEF1F5}
.ph9 .list .it:first-child{border-top:0}
.ph9 .ic{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:900 13px var(--font-ui,system-ui);border:2px solid #CFD6E0;color:#5B6678}
.ph9 .ic.d{background:#2E8B57;border-color:#2E8B57;color:#fff}
.ph9 .ic.n{background:#F5C842;border-color:#F5C842;color:#0B1A33}
.ph9 .list .it b{font:800 15px var(--font-ui,system-ui)}.ph9 .list .it small{display:block;font:700 12.5px var(--font-ui,system-ui);color:#5B6678}
.ph9 .list .it.dn b{color:#5B6678;font-weight:700}
.ph9 .list .it.nw{background:#FFF8E1;border-radius:12px;padding:12px;border-top:0;margin:4px -12px}
.ph9 .tog{display:flex;background:#F1F4F8;border-radius:10px;padding:3px}.ph9 .tog span{font:800 13.5px var(--font-ui,system-ui);padding:7px 12px;border-radius:8px;color:#5B6678}.ph9 .tog span.on{background:#fff;color:#0B1A33;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.ph9 .strip{display:flex;gap:4px;margin:16px 0 8px;position:relative}
.ph9 .strip .sg{height:34px;border-radius:8px;background:#EEF1F5;position:relative;overflow:hidden}
.ph9 .strip .sg i{position:absolute;left:0;top:0;bottom:0;background:#2E8B57}
.ph9 .strip .sg span{position:absolute;inset:0;display:grid;place-items:center;font:900 13px var(--display,system-ui);color:#0B1A33}
.ph9 .strip .sg.dk span{color:#fff}
.ph9 .marks{position:relative;height:42px}
.ph9 .marks .m{position:absolute;top:0;transform:translateX(-50%);text-align:center;font:800 12px/1.3 var(--font-ui,system-ui);white-space:nowrap}
.ph9 .marks .m:before{content:"";display:block;width:3px;height:12px;margin:0 auto 3px;background:currentColor;border-radius:2px}
.ph9 .nx{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0 0}
.ph9 .nx div{border:1.5px solid #E3E8EF;border-radius:14px;padding:12px 14px}.ph9 .nx small{display:block;font:800 11px var(--font-ui,system-ui);letter-spacing:.07em;text-transform:uppercase;color:#5B6678}.ph9 .nx b{font:800 14.5px/1.3 var(--font-ui,system-ui)}
.ph9 .note{font:700 13px var(--font-ui,system-ui);color:#7A8595;text-align:center;margin:10px 0 0}
.ph9 .gb{grid-template-columns:minmax(0,1fr) 300px}
.ph9 .gc{display:flex;flex-direction:column}
@media(max-width:860px){.ph9 .gb{grid-template-columns:minmax(0,1fr)}.ph9 .ga .pathcol{order:-1}.ph9 .gc .cup{order:-1;margin:0 0 16px!important}.ph9{margin-top:-40px}.ph9 .grid{grid-template-columns:minmax(0,1fr)}.ph9 .side{position:static}.ph9 .uh{grid-template-columns:40px minmax(0,1fr) 22px}.ph9 .uh .cnt{grid-column:2;grid-row:2}.ph9 .uh .chev{grid-row:1/3;grid-column:3}.ph9 .nx{grid-template-columns:minmax(0,1fr)}.ph9 .strip .sg span{font-size:11px}}
'''


def course(D, k):
    units = []
    for i, u in enumerate(D['units']):
        ts = [t for t in D['topics'] if t['u'] == i]
        units.append(dict(no=i + 1, label=u['label'], title=(NR_NAMES[i] if k == 'nremt' else u['title']), topics=ts, skills=u['label'] == 'Skills'))
    return units


def stops(topics, k):
    """Unit 1's stops as today's path draws them (screenshots 2026-12-08): skills woven in, a practice set every few
    stops, a review and the unit test. ('t', topic) | ('s', name) | ('p'|'r'|'x', None)."""
    T = {t['n']: t for t in topics}
    if k == 'apbio':
        seq = [('t', '1.1'), ('s', 'Mean, median, mode and range'), ('s', 'Independent and dependent variables'), ('t', '1.2'), ('p', None),
               ('t', '1.3'), ('s', 'Graph construction'), ('t', '1.4'), ('t', '1.5'), ('p', None), ('s', 'Controls and what they rule out'),
               ('t', '1.6'), ('t', '1.7'), ('r', None), ('x', None)]  # AP units end on a unit test
    else:
        seq = [('t', '1'), ('t', '2'), ('t', '3'), ('t', '4'), ('p', None), ('t', '5'), ('t', '6'), ('t', '7'), ('t', '8'), ('r', None)]  # nremt.json has no unit tests
    return [(kd, T[v] if kd == 't' else v) for kd, v in seq]


def page(course_dir, name, body):
    a, b = shell(course_dir)
    s = a + f'<div class="ph9">{body}</div>' + b
    s = s.replace('</head>', f'<style>{CSS}</style></head>', 1)
    s = re.sub(r'<script src="[^"]*(path|hub|premium|r3-home|home)[a-z-]*\.js"[^>]*></script>', '', s)
    open(ROOT + course_dir + f'/_ph-{name}.html', 'w').write(s)


def build(k, D, cdir):
    U = course(D, k)
    main = [u for u in U if not u['skills']]
    nt = sum(len(u['topics']) for u in main)
    if k == 'apbio':
        cur_u, done_n = 0, 5          # 1.1 to 1.5 done (plus 3 skills and a practice set on the path)
        skills_done, pr_done = 3, 1
        pace = ('About <b>3 to 4 topics a week</b>, skills included, finishes the course by <b>Apr 19</b>, two weeks before your exam on May 3.', '3', 'a week')
        assert round((61 - 5 + 14 - 4) / ((132) / 7), 1) == 3.5  # topics and skills left over the weeks from Dec 8 to Apr 19
        exam = 'May 3'
        unit_word, of_exam = 'Unit', ['8 to 11', '10 to 13', '12 to 16', '10 to 15', '8 to 11', '12 to 16', '13 to 20', '10 to 15']
    else:
        cur_u, done_n = 0, 7
        skills_done, pr_done = 0, 1
        pace = ('Set your exam date to see how many chapters a week gets you there.', None, None)
        exam = None
        unit_word, of_exam = 'Chapters', None
    cu = main[cur_u]
    nxt = cu['topics'][done_n]
    total_done = done_n
    pct = round(total_done / nt * 100)

    def unit_head(u, open_=False, count=None):
        d = count if count is not None else 0
        lab = u['label'] if k == 'apbio' else u['label']
        sub = f'{lab}' + (f' &middot; {of_exam[u["no"] - 1]}% of the exam' if of_exam else '')
        return (f'<div class="uh"><span class="no">{u["no"]:02d}</span><div><small>{sub}</small><b>{u["title"]}</b></div>'
                f'<div class="cnt">{d} of {len(u["topics"])} {"topics" if k == "apbio" else "chapters"}<span class="pb"><i style="width:{d / len(u["topics"]) * 100:.0f}%"></i></span></div>'
                f'<span class="chev">{"&#9652;" if open_ else "&#9662;"}</span></div>')

    def topic_label(t): return f'{t["n"]} {t["t"]}' if k == 'apbio' else f'{t["n"]} {t["t"]}'

    up = (f'<section class="cd"><p class="k y">Up next &middot; lesson</p><h2>{topic_label(nxt)}</h2>'
          f'<p class="s" style="margin:2px 0 14px">{cu["label"] if k == "apbio" else "Chapter " + nxt["n"]}{": " + cu["title"] if k == "apbio" else ""}</p>'
          '<a class="btn w" href="#">Continue</a><div class="row" style="margin:12px 0 0;gap:18px"><span class="lnk">Already know it?</span><span class="lnk">Mark done</span></div></section>')
    pace_card = (f'<section class="cd pace"><p class="k">Your course</p><p class="s"><b>{total_done} of {nt}</b> {"topics" if k == "apbio" else "chapters"} done</p>'
                 f'<span class="pb"><i style="width:{pct}%"></i></span><p class="s">{pace[0]}</p>'
                 + ('' if exam else '<a class="btn ghost" href="#">Set exam date</a>') + '</section>')
    mode = '<section class="cd"><div class="row" style="justify-content:space-between"><div><h3>Your path</h3><p class="s">Course order</p></div><span class="lnk">Edit path &rsaquo;</span></div></section>'
    ways = ('<section class="cd"><p class="k">Or study another way</p><div class="ways"><a class="btn ghost" href="#">Practice</a><a class="btn ghost" href="#">Review</a><a class="btn ghost" href="#">Exams</a></div></section>')

    # ---------- A: the path, shorter
    st = stops(cu['topics'], k)
    # index of current stop
    ci = next(i for i, (kd, t) in enumerate(st) if kd == 't' and t is nxt)
    before = st[:ci]
    n_s = sum(1 for kd, _ in before if kd == 's'); n_p = sum(1 for kd, _ in before if kd == 'p')
    show = st[ci:ci + 6]
    xs = [62, 46, 30, 40, 58, 70]
    svg_pts = ' '.join(f'{xs[i]}%,{39 + 78 * i}' for i in range(len(show)))
    wind = ''
    for i, (kind, t) in enumerate(show):
        cls = 'now' if i == 0 else {'p': 'p', 'r': 'r', 'x': 't', 't': ''}[kind]
        ico = '&#9654;' if i == 0 else {'t': t['n'] if kind == 't' else '', 's': 'S', 'p': '&#9998;', 'r': '&#8635;', 'x': '&#9733;'}[kind]
        nm = topic_label(t) if kind == 't' else t if kind == 's' else {'p': 'Practice set', 'r': 'Review your misses', 'x': 'Unit test'}[kind]
        tag = ('Up next &middot; lesson' if i == 0 else {'t': 'Read', 's': 'Skill', 'p': 'Practice', 'r': 'Review', 'x': 'Test'}[kind])
        wind += (f'<div class="stop" style="margin-left:calc({xs[i]}% - 33px)"><span class="dotx {cls}">{ico}</span>'
                 f'<span class="lb"><small class="{"y" if i == 0 else ""}">{tag}</small><b>{nm}</b></span></div>')
    fold_txt = (f'{cu["topics"][0]["n"]} to {cu["topics"][done_n - 1]["n"]} done' + (f', and {n_s} skills and {n_p} practice sets along the way' if n_s else f', and {n_p} practice set along the way'))
    openu = ('<div class="unit open">' + unit_head(cu, True, done_n) + '<div class="ub">'
             f'<div class="fold"><span>&#10003; {fold_txt}</span><span class="lnk" style="color:#1F6B3A">Show</span></div>' + ('<p class="s" style="font-size:12.5px;margin:0 0 4px">Skills are the exam&rsquo;s math and experiment skills, woven in where they are first needed.</p>' if k == 'apbio' else '') +
             f'<div class="wind"><svg viewBox="0 0 100 {78 * len(show)}" preserveAspectRatio="none" aria-hidden="true"><polyline points="{" ".join(f"{xs[i]},{39 + 78 * i}" for i in range(len(show)))}" fill="none" stroke="#C9D1DC" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>{wind}</div>' + (f'<p class="more">{len(st) - ci - 6} more stops in this unit</p>' if len(st) - ci > 6 else f'<p class="more">Next: {main[cur_u + 1]["label"]}, {main[cur_u + 1]["title"]}</p>') + '</div></div>')
    rest = ''.join(f'<div class="unit">{unit_head(u)}</div>' for u in main[1:])
    A = (f'<div class="grid ga"><div class="side">{up}{pace_card}{mode}{ways}</div><div class="pathcol">'
         f'<section class="cd" style="margin:0 0 12px;padding:14px 20px" ><div class="row" style="justify-content:space-between"><h2 style="font-size:21px;margin:0">Your path through {D["name"]}</h2><span class="lnk">Show every unit</span></div></section>'
         f'{openu}{rest}<p class="note">Jump anywhere. Everything you finish stays done.</p></div></div>')
    page(cdir, 'a', A)

    # ---------- B: a checklist by unit
    items = ''
    NM = {'p': 'Practice set', 'r': 'Review your misses', 'x': 'Unit test'}
    IC = {'s': 'S', 'p': '&#9998;', 'r': '&#8635;', 'x': '&#9733;'}
    for i, (kind, t) in enumerate(st):
        nm = topic_label(t) if kind == 't' else ('Skill: ' + t) if kind == 's' else NM[kind]
        if i < ci:
            items += f'<div class="it dn"><span class="ic d">&#10003;</span><div><b>{nm}</b></div><span class="s" style="font-size:13px">Done</span></div>'
        elif i == ci:
            items += f'<div class="it nw"><span class="ic n">&#9654;</span><div><b>{nm}</b><small>Up next &middot; lesson, notes and practice</small></div><a class="btn" href="#" style="font-size:14.5px;padding:9px 16px">Continue</a></div>'
        else:
            ic = t['n'].split('.')[-1] if kind == 't' else IC[kind]
            items += f'<div class="it"><span class="ic">{ic}</span><div><b>{nm}</b></div><span class="lnk">Open</span></div>'
    up_b = (f'<section class="cd" style="margin:0 0 14px"><div class="row" style="justify-content:space-between;align-items:center">'
            f'<div><p class="k y">Up next</p><h2>{topic_label(nxt)}</h2><p class="s">{pace[0]}</p></div>'
            f'<div class="row"><a class="btn" href="#">Continue</a><span class="lnk">Already know it?</span><span class="lnk">Mark done</span></div></div></section>')
    B = (up_b + '<div class="grid gb"><div>'
         f'<div class="row" style="justify-content:space-between;margin:0 0 10px"><h2 style="font-size:21px;margin:0">{D["name"]}, unit by unit</h2></div>'
         '<div class="unit open">' + unit_head(cu, True, done_n) + f'<div class="ub"><div class="list">{items}</div></div></div>' + rest
         + '<p class="note">Jump anywhere. Everything you finish stays done.</p></div>'
         f'<div class="side">{pace_card.replace(pace[0], "")}{mode}{ways}</div></div>')
    page(cdir, 'b', B)

    # ---------- C: a course strip to the exam date
    segs = ''
    for u in main:
        d = done_n if u is cu else 0
        segs += (f'<div class="sg{" dk" if d / len(u["topics"]) > .5 else ""}" style="flex:{len(u["topics"])}"><i style="width:{d / len(u["topics"]) * 100:.0f}%"></i><span>{u["no"]}</span></div>')
    # marks: you are here; where the pace says you should be today; finish target
    you = total_done / nt * 100
    marks = f'<span class="m" style="left:{you:.1f}%;color:#0B1A33">You<br>{total_done} of {nt}</span>'
    if exam:
        marks += f'<span class="m" style="left:calc(100% - 30px);color:#5B6678">Apr 19<br>finish</span>'
    nx3 = [s for s in st[ci + 1:ci + 4]]
    nxh = ''.join(f'<div><small>{"Then" if i == 0 else "After"}</small><b>{topic_label(t) if kd == "t" else ("Skill: " + t) if kd == "s" else {"p": "Practice set", "r": "Review your misses", "x": "Unit test"}[kd]}</b></div>' for i, (kd, t) in enumerate(nx3))
    C = (f'<div class="gc"><section class="cd cstrip"><div class="row" style="justify-content:space-between"><div><p class="k">Your course{" to the exam, " + exam if exam else ""}</p>'
         f'<h2 style="font-size:21px">{total_done} of {nt} {"topics" if k == "apbio" else "chapters"} done</h2></div>'
         + ('<span class="s">' + pace[0].replace('About ', 'About ') + '</span>' if exam else '<a class="btn ghost" href="#">Set exam date</a>') + '</div>'
         f'<div class="strip">{segs}</div><div class="marks">{marks}</div></section>'
         f'<section class="cd cup" style="margin:16px 0"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><p class="k y">Up next &middot; lesson</p><h2>{topic_label(nxt)}</h2>'
         f'<p class="s">{cu["label"]}: {cu["title"]}</p></div><div class="row"><a class="btn" href="#">Continue</a><span class="lnk">Already know it?</span><span class="lnk">Mark done</span></div></div>'
         f'<div class="nx">{nxh}</div></section></div>'
         + f'<div class="row" style="justify-content:space-between;margin:0 0 10px"><h2 style="font-size:21px;margin:0">Every {"unit" if k == "apbio" else "section"}</h2><span class="s">Your path: course order &middot; <span class="lnk">Edit path &rsaquo;</span></span></div>'
         + ''.join((f'<div class="unit open">{unit_head(u, True, done_n)}<div class="ub"><div class="list">{items}</div></div></div>' if u is cu else f'<div class="unit">{unit_head(u, False, 0)}</div>') for u in main)
         + '<p class="note">Tap a unit to see its stops. Jump anywhere; everything you finish stays done.</p>')
    page(cdir, 'c', C)
    print(k, 'topics', nt, 'done', total_done, f'{pct}%', 'next', topic_label(nxt))


build('apbio', BIO, 'bio')
build('nremt', NR, 'nremt')
