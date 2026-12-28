"""College Physics authoring on top of scripts/college_author.py: plain expressions become CphCalc recipes, and the
diagrams of the whole course share one look. A chapter script starts with: from college_physics import *

NUMBERS   T.num(p, level, diff, q, 'sqrt(2*1.8/9.80)', why, [(slip, why), ...], unit='s')     tolerance 2% (wider when two digits need it) unless rel= or tol=
          T.setup(p, level, diff, q, 'sqrt(2 * 1.8 m / (9.80 m/s^2))', why, [('typed slip', why)], unit='s')
          Trig takes degrees. T.save() prints every key, worked out twice (plain Python and CphCalc), beside its explanation.
LOOK      one arrow color for each quantity in every diagram:  POS displacement (green)   VEL velocity (blue)
          ACC acceleration (rust)   FOR forces (purple)   dashed = a component. INK for objects, MUTE for axes and notes.
          Arrows are drawn to scale: pass lengths computed from the numbers (d.vec does it: size times px per unit).
LABELS    '*v*_0x' is an italic v with the subscript 0x; '_{...}' for a longer subscript."""
import ast, json, math, os, re, subprocess, sys
sys.path.insert(0, 'scripts')
from college_author import *
from college_author import text as _plain
INK, MUTE, SOFT, PAPER = '#1F2A28', '#4A5652', '#D5DAD7', '#F7F5EF'
POS, VEL, ACC, FOR, OBJ, OBJ2 = '#2B6A2F', '#1D5FA8', '#B23A12', '#6A2C91', '#E9DCC6', '#CFE0EA'
_D = math.pi / 180
ENV = dict(sin=lambda a: math.sin(a * _D), cos=lambda a: math.cos(a * _D), tan=lambda a: math.tan(a * _D), asin=lambda x: math.asin(x) / _D, acos=lambda x: math.acos(x) / _D,
    atan=lambda x: math.atan(x) / _D, sqrt=math.sqrt, abs=abs, quad=lambda a, b, c: (-b + math.sqrt(b * b - 4 * a * c)) / (2 * a), hyp=math.hypot, pi=math.pi, log10=math.log10)
def E(s):
    """'0.5*9.80*2**2' -> a nested recipe."""
    def go(n):
        if isinstance(n, ast.Expression): return go(n.body)
        if isinstance(n, ast.Constant): return n.value
        if isinstance(n, ast.Name) and n.id == 'pi': return math.pi
        if isinstance(n, ast.UnaryOp): v = go(n.operand); return -v if isinstance(v, (int, float)) else R('mul', -1, v)
        if isinstance(n, ast.BinOp): return R({ast.Add: 'add', ast.Sub: 'sub', ast.Mult: 'mul', ast.Div: 'div', ast.Pow: 'pow'}[type(n.op)], go(n.left), go(n.right))
        if isinstance(n, ast.Call): return R(n.func.id, *[go(a) for a in n.args])
        raise ValueError(ast.dump(n))
    r = go(ast.parse(s.strip().replace('^', '**'), mode='eval'))
    return r if isinstance(r, dict) else R('mul', r, 1)
def value(s): return eval(s.replace('^', '**'), {'__builtins__': {}}, ENV)
_U = r'(?<=[\d.)])\s*(?:km/h|m/s\^2|m/s|cm/s|mm/s|km/s|kg|mg|km|cm\^[23]|m\^[23]|cm|mm|ms|min|kN|N|m|g|s|h|deg)(?![\w^])'
def bare(s): return re.sub(_U, '', s)
def loose(x, n):
    """2%, or wider where an answer rounded to two significant figures would fall outside."""
    if 'unit' in n: n['unit'] = n['unit'].replace('^2', '²').replace('^3', '³').replace('deg', '°')
    if 'tol' in n or 'rel' in n: return n
    v = abs(value(x)); two = [float(f'{v:.1e}')] if v else [0]; n['rel'] = max(0.02, round(max(abs(t - v) for t in two) / v + 0.003, 4) if v else 0); return n
class Physics(Topic):
    def __init__(s, chapter, tid): super().__init__('collegephysics', 'cph', chapter, tid); s.keys = []
    def num(s, p, level, diff, q, x, why, mistakes=(), **n):
        loose(x, n)
        if n.get('unit'): n.setdefault('askUnit', False)
        super().num(p, level, diff, q, E(x), why, [(E(a) if isinstance(a, str) else a, w) for a, w in mistakes], **n); s.keys.append((s.items[-1]['id'], x, why, n.get('unit', '')))
    def setup(s, p, level, diff, q, x, why, mistakes=(), units=None, **n):
        loose(bare(x), n)
        if n.get('unit'): n.setdefault('askUnit', False)
        super().setup(p, level, diff, q, x, E(bare(x)), why, mistakes, units, **n); s.keys.append((s.items[-1]['id'], bare(x), why, n.get('unit', '')))
    def save(s):
        super().save()
        js = "require('./collegephysics/assets/cph-calc.js');const r=JSON.parse(require('fs').readFileSync(0));console.log(JSON.stringify(r.map(x=>globalThis.CphCalc.evaluate(x))))"
        got = json.loads(subprocess.run(['node', '-e', js], input=json.dumps([E(k[1]) for k in s.keys]), capture_output=True, text=True, check=True).stdout)
        for (i, x, why, u), g in zip(s.keys, got):
            v = value(x); print(f"{i.split('-')[-1]:>3} {v:.4g} {u}{'' if abs(v - g) <= 1e-9 * max(1, abs(v)) else '  CALC DISAGREES ' + str(g)}   |  {why[-150:]}")
        n = len(s.items); pr = sum(1 for i in s.items if i['type'] in ('numeric', 'setup') or i.get('stimulus')); st = sum(1 for i in s.items if i.get('stimulus'))
        print(f"{n} items, {pr/n:.0%} problems, {st/n:.0%} in sets, {sum(i['level'] != 'recall' for i in s.items)/n:.0%} apply or analyze")
    def draw(s, fid, title, alt, d): s.svg(fid, title, alt, d.b, d.W, d.H)
def spans(t):
    out = []
    for m in re.finditer(r'\*([^*]+)\*|_\{([^}]+)\}|_(\w+)|([^*_]+|.)', t):
        if m[1]: out.append((m[1], 'i'))
        elif m[2] or m[3]: out.append((m[2] or m[3], 's'))
        else: out.append((m[4], ''))
    return out
_F = {}
def _width(t, size, kind='', bold=False):
    """Text width with the metrics of Arial (Liberation Sans has the same)."""
    from PIL import ImageFont
    n = 'Bold' if bold else 'Italic' if kind == 'i' else 'Regular'
    f = _F.setdefault(n, ImageFont.truetype(subprocess.run(['fc-match', '-f', '%{file}', f'Liberation Sans:style={n}'], capture_output=True, text=True).stdout, 200)) if n not in _F else _F[n]
    return f.getlength(re.sub('&[a-z]+;', '&', t)) * size / 200 + (1 if kind == 'i' else 0)
class Draw:
    def __init__(d, W=400, H=300): d.W, d.H, d.b = W, H, ''
    def text(d, x, y, t, size=14, fill=INK, anchor='middle', bold=False):
        """Pieces are placed one by one, so subscripts and italics sit right in every viewer."""
        P = spans(t)
        if len(P) == 1 and not P[0][1]: d.b += _plain(x, y, t, size, fill, anchor, bold); return
        W = [(t_, k, max(12.5, size * .75) if k == 's' else size) for t_, k in P]; W = [(t_, k, z, _width(t_, z, k, bold)) for t_, k, z in W]
        x -= sum(w[3] for w in W) * {'start': 0, 'middle': .5, 'end': 1}[anchor]
        for t_, k, z, w in W:
            d.b += f'<text x="{x:.1f}" y="{y + (4 if k == "s" else 0):.1f}" font-size="{z:g}" fill="{fill}" xml:space="preserve"' + (' font-style="italic"' if k == 'i' else '') + (' font-weight="bold"' if bold else '') + f'>{t_}</text>'; x += w
    def line(d, x1, y1, x2, y2, c=INK, w=1.5, dash=None): d.b += f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>'
    def arrow(d, x1, y1, x2, y2, c=INK, w=3.2, dash=None, head=None):
        L = math.hypot(x2 - x1, y2 - y1); h = head or min(11, max(7, L * .45)); ux, uy = (x2 - x1) / L, (y2 - y1) / L; bx, by = x2 - ux * h, y2 - uy * h; k = h * .5
        d.line(x1, y1, bx + ux, by + uy, c, w, dash); d.b += f'<polygon points="{x2:.1f},{y2:.1f} {bx - uy * k:.1f},{by + ux * k:.1f} {bx + uy * k:.1f},{by - ux * k:.1f}" fill="{c}"/>'
    def vec(d, x, y, size, angle, px, c=FOR, w=3.2, dash=None):
        """An arrow to scale: `size` units long at `px` pixels a unit, at `angle` degrees above +x. Returns its tip."""
        X, Y = x + size * px * math.cos(angle * _D), y - size * px * math.sin(angle * _D); d.arrow(x, y, X, Y, c, w, dash); return X, Y
    def poly(d, pts, c=INK, w=2.5, fill='none', dash=None, close=False): d.b += f'<{"polygon" if close else "polyline"} points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts) + f'" fill="{fill}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>'
    def dot(d, x, y, r=4, c=INK, fill=None): d.b += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{fill or c}" stroke="{c}" stroke-width="1.4"/>'
    def box(d, x, y, w, h, fill=OBJ, c=INK, r=2, sw=1.5): d.b += f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{fill}" stroke="{c}" stroke-width="{sw}"/>'
    def ground(d, x1, x2, y): d.b += f'<rect x="{x1}" y="{y}" width="{x2 - x1}" height="7" fill="{SOFT}"/>'; d.line(x1, y, x2, y, INK, 1.8)
    def cart(d, x, y, w=60, h=24, fill=OBJ): d.box(x, y - h - 8, w, h, fill); d.dot(x + w * .22, y - 6, 6, INK, '#FFFFFF'); d.dot(x + w * .78, y - 6, 6, INK, '#FFFFFF')
    def arc(d, x, y, r, a, b, c=MUTE, w=1.5):
        X, Y, U, V = x + r * math.cos(a * _D), y - r * math.sin(a * _D), x + r * math.cos(b * _D), y - r * math.sin(b * _D)
        d.b += f'<path d="M{X:.1f} {Y:.1f} A{r} {r} 0 {int(abs(b - a) > 180)} {int(b < a)} {U:.1f} {V:.1f}" fill="none" stroke="{c}" stroke-width="{w}"/>'
    def graph(d, x, y, w, h, X, Y, xl, yl, title=None, grid=True):
        """Axes in a w by h box with its top left at (x, y). X, Y = (from, to, step). Returns the maps px(t), py(v)."""
        px, py = lambda t: x + (t - X[0]) / (X[1] - X[0]) * w, lambda v: y + h - (v - Y[0]) / (Y[1] - Y[0]) * h
        d.b += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{PAPER}"/>'; f = lambda v: f'{v:g}'.replace('-', '−')
        n = lambda S: [S[0] + S[2] * i for i in range(int(round((S[1] - S[0]) / S[2])) + 1)]
        for t in n(X):
            if grid: d.line(px(t), y, px(t), y + h, SOFT, 1)
            d.text(px(t), y + h + 16, f(t), 12.5, MUTE)
        for v in n(Y):
            if grid: d.line(x, py(v), x + w, py(v), SOFT, 1)
            d.text(x - 6, py(v) + 4.5, f(v), 12.5, MUTE, 'end')
        d.line(x, y, x, y + h, INK, 1.6); d.line(x, py(max(0, Y[0])), x + w, py(max(0, Y[0])), INK, 1.6)
        d.text(x + w / 2, y + h + 33, xl, 13, MUTE); d.text(x - 4, y - 9, yl, 13, MUTE, 'start')
        if title: d.text(x + w, y - 9, title, 14, INK, 'end', True)
        return px, py
    def curve(d, px, py, f, a, b, c=VEL, w=3, n=60, dash=None): d.poly([(px(a + (b - a) * i / n), py(f(a + (b - a) * i / n))) for i in range(n + 1)], c, w, dash=dash)
def terms(topic, rows): concepts('collegephysics', topic, [(r + ([], []))[:4] if len(r) == 2 else (r + ([],))[:4] for r in rows])
def look(*figs): png('collegephysics', *figs)
def frq(fid, title, chapters, topics, practices, stim, parts):
    """A written problem. stim = dict(title, text, table=(cols, rows) or None, figure=None); parts: (prompt, [(point, [also accept]), ...], sample, check);
    check = None or (expression, options, [(slip, why)]). One point a rubric line."""
    s = dict(kind='quantitative', title=stim['title'], invented=True, text=stim['text'])
    if stim.get('table'): s['table'] = dict(caption=stim['title'] + ' (invented data for practice)', cols=stim['table'][0], rows=stim['table'][1])
    if stim.get('figure'): s['figure'] = stim['figure']; s['kind'] = 'quantitative' if stim.get('table') else 'visual'
    out = []
    for n, (q, rub, sample, chk) in enumerate(parts):
        o = dict(label='abcdefgh'[n], points=len(rub), prompt=q, rubric=[dict(point=p, accept=a) for p, a in rub], sample=sample)
        if chk:
            x, opt, slips = chk; opt = loose(x, dict(opt)); opt.get('unit') and opt.setdefault('askUnit', False)
            o['check'] = dict(type='numeric', numeric={'from': E(x), 'prob': False, **opt, 'mistakes': [({'from': E(a)} if isinstance(a, str) else {'value': a}) | {'why': w} for a, w in slips]}); print(o['label'], f'{value(x):.4g}', '|', sample[-120:])
        out.append(o)
    os.makedirs('collegephysics/data/frq', exist_ok=True); pts = sum(p['points'] for p in out)
    open(f'collegephysics/data/frq/{fid}.json', 'w').write(json.dumps(dict(id=fid, type='problem', points=pts, title=title, units=chapters, topics=topics, practices=[str(p) for p in practices], stimulus=s, parts=out), ensure_ascii=False, indent=1) + '\n'); print(fid, pts, 'points')
