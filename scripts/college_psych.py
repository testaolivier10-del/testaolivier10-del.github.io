"""Helpers for Introductory Psychology authors, on top of college_author.py. Start a script with:

    import sys; sys.path.insert(0, 'scripts')
    from college_psych import *
    T = Topic(C, 'ips', '<chapter>', '<topic>')

  skills(topic, [1, 2, 4])     sets the topic's practices in the map, under the map's lock
  frq(id, title, chapters, topics, practices, stimulus, parts)    writes a written problem; a part is
                               (prompt, [(rubric point, [accepted wordings])], sample answer, check or None); a check is
                               {'from': R(...), 'prob': False, 'tol': 0.5, 'mistakes': [{'value': 3, 'why': '...'}]}
  done(T, 'figure-1', ...)     saves, lists long right options and absolute words, draws the figures to /tmp/<first>.png
  Drawing (400 units wide): person(x, feet_y, scale, color) is 60 units tall at scale 1; line, rect, circ, path, arrow, text."""
import fcntl, json, math, os, random
from college_author import *
C = 'intropsychology'
INK, BLUE, GOLD, GREEN, RED, PURP, SOFT = '#1F2A28', '#3B6EA5', '#C98A1B', '#2F7D5B', '#B4483A', '#7A5AA6', '#F7F5EF'
def skills(topic, ids):
    p = f'docs/{C}-dependency-map.json'
    with open(f'/tmp/{C}-map.lock', 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX); m = json.load(open(p))
        for t in m['topics']:
            if t['id'] == topic: t['practices'] = sorted(ids)
        open(p + '.tmp', 'w').write(json.dumps(m, ensure_ascii=False, indent=1) + '\n'); os.replace(p + '.tmp', p)
def frq(fid, title, units, topics, practices, stim, parts):
    os.makedirs(f'{C}/data/frq', exist_ok=True); P = []
    for i, (prompt, rub, sample, check) in enumerate(parts):
        d = dict(label='abcdefgh'[i], points=len(rub), prompt=prompt, rubric=[dict(point=a, accept=b) for a, b in rub], sample=sample)
        if check: d['check'] = dict(type='numeric', numeric=check)
        P.append(d)
    o = dict(id=fid, type='problem', points=sum(p['points'] for p in P), title=title, units=units, topics=topics, practices=practices, stimulus=stim, parts=P)
    open(f'{C}/data/frq/{fid}.json', 'w').write(json.dumps(o, ensure_ascii=False, indent=1) + '\n')
def done(T, *figs):
    T.save(); written(C, T.t)
    if figs: png(C, *figs)
def person(x, y, s=1, c=BLUE):
    return (f'<g transform="translate({x:.1f} {y:.1f}) scale({s})"><circle cx="0" cy="-51" r="9" fill="{c}"/>'
            f'<path d="M-12 -18 V-31 Q-12 -40 0 -40 Q12 -40 12 -31 V-18 H7 V0 H1.5 V-16 H-1.5 V0 H-7 V-18 Z" fill="{c}"/></g>')
def line(x1, y1, x2, y2, c='#4A5652', w=2, d=''): return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"' + (f' stroke-dasharray="{d}"' if d else '') + ' stroke-linecap="round"/>'
def rect(x, y, w, h, f=SOFT, r=8, st='none', sw=1.5): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{f}" stroke="{st}" stroke-width="{sw}"/>'
def circ(x, y, r, f, st='none', sw=2): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{f}" stroke="{st}" stroke-width="{sw}"/>'
def path(d, f='none', st=INK, sw=2): return f'<path d="{d}" fill="{f}" stroke="{st}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
def arrow(x1, y1, x2, y2, c='#4A5652', w=2.5):
    a = math.atan2(y2 - y1, x2 - x1); bx, by = x2 - 9 * math.cos(a), y2 - 9 * math.sin(a)
    p = [(x2, y2), (bx - 5 * math.sin(a), by + 5 * math.cos(a)), (bx + 5 * math.sin(a), by - 5 * math.cos(a))]
    return line(x1, y1, bx, by, c, w) + '<polygon points="' + ' '.join(f'{u:.1f},{v:.1f}' for u, v in p) + f'" fill="{c}"/>'
