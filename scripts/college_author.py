"""Compact authoring for the three college biology courses (docs/college-bio-courses.md). The JSON it writes is the source
of truth afterwards; this only saves typing. Text shortcuts: @pKa and @Ka become the italic symbols."""
import fcntl, json, os
def rep(x):
    if isinstance(x, str): return x.replace('@pKa', 'p<i>K</i><sub>a</sub>').replace('@Ka', '<i>K</i><sub>a</sub>')
    if isinstance(x, list): return [rep(i) for i in x]
    if isinstance(x, dict): return {k: rep(v) for k, v in x.items()}
    return x
R = lambda fn, *a, pick=None: {'fn': fn, 'args': list(a)} | ({'pick': pick} if pick is not None else {})
class Topic:
    def __init__(s, course, px, chapter, tid): s.c, s.px, s.ch, s.t, s.items, s.stims, s.cur = course, px, chapter, tid, [], {}, None
    def put(s, rel, o):
        p = f'{s.c}/data/{rel}'; os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, 'w').write(rep(o) if isinstance(o, str) else json.dumps(rep(o), ensure_ascii=False, indent=1) + '\n')
    def set(s, title, text, cols=None, rows=None, caption=None, source=None, kind='quantitative', figure=None, passage=None):
        k = f'{s.t}-s{len(s.stims) + 1}'; d = dict(kind=kind, title=title, text=text); d.update(source=source) if source else d.update(invented=True)
        if cols: d['table'] = dict(caption=(caption or title) + ('' if source else ' (invented data for practice)'), cols=cols, rows=rows)
        if figure: d['figure'] = figure
        if passage: d['passage'] = passage   # kind='text': our own words, source='Invented passage for practice' or the document it summarizes
        s.stims[k] = d; s.cur = k
    def alone(s): s.cur = None
    def _add(s, type, p, level, diff, q, **k):
        i = dict(id=f'{s.px}-{s.t}-{len(s.items) + 1}', unit=s.ch, topic=s.t, type=type, practice=str(p), level=level, diff=diff, q=q)
        if s.cur: i['stimulus'] = s.cur
        i.update(k); s.items.append(i)
    def one(s, p, level, diff, q, key, opts, why): s._add('single', p, level, diff, q, options=[o[0] for o in opts], correct=key, why=dict(correct=why, options=[o[1] for o in opts]))
    def many(s, p, level, diff, q, keys, opts, why): s._add('multi', p, level, diff, q + ' Select all that apply.', options=[o[0] for o in opts], correct=keys, why=dict(correct=why, options=[o[1] for o in opts]))
    def _m(s, ms): return [({'from': a} if isinstance(a, dict) else {'value': a}) | {'why': w} for a, w in ms]
    def num(s, p, level, diff, q, recipe, why, mistakes=(), **n): s._add('numeric', p, level, diff, q, why=dict(correct=why), numeric={'from': recipe, 'prob': False, **n, 'mistakes': s._m(mistakes)})
    def expr(s, p, level, diff, q, answer, why, mistakes=(), **e):   # Calculus only: lhs="f'(x) =", vars=['x'], domain=[0.5, 3], mode='constant' for + C
        s._add('expr', p, level, diff, q, why=dict(correct=why), expr=dict(answer=answer, **e, mistakes=[dict(expr=a, why=w) for a, w in mistakes]))
    def setup(s, p, level, diff, q, expr, recipe, why, mistakes=(), units=None, **n):
        d = dict(answer=expr, mistakes=[dict(expr=a, why=w) for a, w in mistakes], then={'from': recipe, 'prob': False, **n})
        if units: d['units'] = units
        s._add('setup', p, level, diff, q, why=dict(correct=why), setup=d)
    def fill(s, p, level, diff, q, frame, slots, model, why):
        S = {k: dict(label=l, options=[o[0] for o in os_], correct=0, why={str(i): o[1] for i, o in enumerate(os_) if i}) for k, (l, os_) in slots.items()}
        s._add('specific', p, level, diff, q, why=dict(correct=why), specific=dict(frame=frame, slots=S, model=model))
    def lesson(s, hook, prereq, fig, chain, ideas, wrong, right, check, summary):
        s.put(f'lessons/{s.t}.json', dict(topic=s.t, hook=hook, prereq=[dict(q=q, options=o, correct=0, why=w, review=r) for q, o, w, r in prereq], figure=dict(figure=fig[0], caption=fig[1]),
            chain=[dict(cause=a, effect=b) for a, b in chain], ideas=ideas, misconception=dict(wrong=wrong, right=right), check=[f'{s.px}-{s.t}-{n}' for n in check], summary=summary))
    def notes(s, html): s.put(f'notes/{s.t}.html', html.strip() + '\n')
    def glossary(s, **d): s.put(f'glossary/{s.t}.json', {k.replace('_', '-'): dict(**{'def': v}) for k, v in d.items()})
    def svg(s, fid, title, alt, body, W=400, H=300):
        os.makedirs(f'{s.c}/figures', exist_ok=True); h = round(640 * H / W)
        open(f'{s.c}/figures/{fid}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="640" height="{h}" role="img" aria-labelledby="{fid}-t {fid}-d" font-family="Arial, Helvetica, sans-serif">\n<title id="{fid}-t">{title}</title>\n<desc id="{fid}-d">{alt}</desc>\n<rect width="{W}" height="{H}" fill="#FFFFFF"/>\n{body}\n</svg>\n')
        s.figs = getattr(s, 'figs', {}); s.figs[fid] = dict(file=f'figures/{fid}.svg', ext='svg', w=640, h=h, source='levlprep', license='LevlPrep original', credit='LevlPrep original diagram', alt=alt)
    def save(s):
        s.put(f'questions/{s.t}.json', dict(stimuli=s.stims, items=s.items)); s.put(f'figures/{s.t}.json', getattr(s, 'figs', {})); print(s.t, len(s.items), 'items')
def text(x, y, s, size=14, fill='#1F2A28', anchor='middle', bold=False): return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}"' + (' font-weight="bold"' if bold else '') + f'>{s}</text>'
def concepts(course, topic, rows):
    """rows: (id, term, [aliases], [depends on]); replaces what the topic taught before."""
    p = f'docs/{course}-dependency-map.json'
    with open(f'/tmp/{course}-map.lock', 'w') as lock:   # several authors share one map
        fcntl.flock(lock, fcntl.LOCK_EX)
        m = json.load(open(p)); m['concepts'] = [c for c in m['concepts'] if c['taughtIn'] != topic]
        m['concepts'] += [dict(id=i, term=t, aliases=a, taughtIn=topic, dependsOn=d) for i, t, a, d in rows]
        order = {t['id']: n for n, t in enumerate(m['topics'])}; m['concepts'].sort(key=lambda c: order[c['taughtIn']])
        open(p + '.tmp', 'w').write(json.dumps(m, ensure_ascii=False, indent=1) + '\n'); os.replace(p + '.tmp', p)
def written(course, *topics):
    """Problems the content check does not show: right answers that are the longest, and absolute words in wrong options."""
    import re
    for t in topics:
        for i in json.load(open(f'{course}/data/questions/{t}.json'))['items']:
            if i['type'] not in ('single', 'multi'): continue
            o = [re.sub('<[^>]+>', '', x) for x in i['options']]; k = i['correct'] if isinstance(i['correct'], list) else [i['correct']]
            if i['type'] == 'single' and len(o[k[0]]) == max(map(len, o)): print(i['id'], 'right option is the longest')
            for n, x in enumerate(o):
                if n not in k and re.search(r'\b(always|never|only|all|none|every|must|cannot)\b', x, re.I): print(i['id'], 'absolute word in a wrong option:', x)
def png(course, *figs):
    """Figures side by side at phone width, to look at: /tmp/<first figure>.png"""
    import cairosvg, io
    from PIL import Image
    im = [Image.open(io.BytesIO(cairosvg.svg2png(url=f'{course}/figures/{f}.svg', output_width=440))).convert('RGB') for f in figs]
    c = Image.new('RGB', (450 * len(im), max(i.height for i in im)), '#999'); [c.paste(i, (450 * n, 0)) for n, i in enumerate(im)]
    c.save(f'/tmp/{figs[0]}.png'); print(f'/tmp/{figs[0]}.png')
