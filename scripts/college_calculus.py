"""Graphs for the Calculus course (collegecalculus): every curve is computed from its real equation.

    from college_author import *; from college_calculus import *
    G = Graph(-3, 3, -2, 4, box=(40, 40, 320, 230)); G.grid(1, 1); G.axes([-2, 2], [2, 4])
    G.curve(lambda x: x*x, -2, 2); G.dot(1, 1); G.dot(2, 3, open=True); G.label(1, 1, '(1, 1)', dx=10, dy=-8, anchor='start')
    T.svg('fig-id', 'Title', 'Alt text', text(200, 24, 'Heading', 17, bold=True) + G.out())

x0, x1, y0, y1 are in graph units; box is (left, top, width, height) in pixels of a figure 400 wide. A curve leaves the box
cleanly at the edge; f may return None or raise where it is undefined, and the line breaks there. implicit(F) draws F(x, y) = 0. Colors: INK, GREEN, ORANGE,
BLUE, GREY (one color per idea). check(...) solves an `expr` or `num` key a second way with SymPy (used in /tmp scripts)."""
import math
INK, GREEN, ORANGE, BLUE, GREY, PALE = '#1F2A28', '#2B6A2F', '#B4541A', '#1F5FA8', '#5B6763', '#DCE1DE'
class Graph:
    def __init__(s, x0, x1, y0, y1, box=(40, 40, 330, 230)): s.x0, s.x1, s.y0, s.y1, s.box, s.b, s.top = x0, x1, y0, y1, box, [], []
    def X(s, x): return s.box[0] + (x - s.x0) / (s.x1 - s.x0) * s.box[2]
    def Y(s, y): return s.box[1] + (s.y1 - y) / (s.y1 - s.y0) * s.box[3]
    def grid(s, dx=1, dy=1):
        for lo, hi, d, f in ((s.x0, s.x1, dx, 1), (s.y0, s.y1, dy, 0)):
            k = math.ceil(lo / d - 1e-9)
            while k * d <= hi + 1e-9:
                a = (s.X(k * d), s.Y(s.y0), s.X(k * d), s.Y(s.y1)) if f else (s.X(s.x0), s.Y(k * d), s.X(s.x1), s.Y(k * d))
                s.b.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="1"/>' % (*a, PALE)); k += 1
    def axes(s, xt=(), yt=(), xl='x', yl='y', at=(0, 0)):
        """xt, yt: numbers, or (number, 'label'), or (number, 'label', pixels sideways for xt, down for yt); at: where the axes cross."""
        ax, ay = s.X(min(max(at[0], s.x0), s.x1)), s.Y(min(max(at[1], s.y0), s.y1)); l, t, w, h = s.box
        for a in ((l - 4, ay, l + w + 6, ay), (ax, t + h + 4, ax, t - 6)): s.b.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="1.6"/>' % (*a, INK))
        if xl: s._t(l + w + 10, ay + 5, xl, 14, INK, 'start')
        if yl: s._t(ax, t - 11, yl, 14, INK, 'middle')
        for q in xt:
            v, lab, o = (tuple(q) + (0,))[:3] if isinstance(q, tuple) else (q, s.n(q), 0); s.b.append('<line x1="%.1f" x2="%.1f" y1="%.1f" y2="%.1f" stroke="%s" stroke-width="1.4"/>' % (s.X(v), s.X(v), ay - 4, ay + 4, INK)); s._t(s.X(v) + o, ay + 18, lab, 13, INK, 'middle')
        for q in yt:
            v, lab, o = (tuple(q) + (0,))[:3] if isinstance(q, tuple) else (q, s.n(q), 0); s.b.append('<line x1="%.1f" x2="%.1f" y1="%.1f" y2="%.1f" stroke="%s" stroke-width="1.4"/>' % (ax - 4, ax + 4, s.Y(v), s.Y(v), INK)); s._t(ax - 7, s.Y(v) + 4.5 + o, lab, 13, INK, 'end')
    @staticmethod
    def n(v): return ('%g' % v).replace('-', '−')
    def _t(s, x, y, t, size, fill, anchor, bold=False):   # a white copy underneath keeps lines from touching the letters
        a = 'x="%.1f" y="%.1f" font-size="%g" text-anchor="%s"%s' % (x, y, size, anchor, ' font-weight="bold"' if bold else '')
        s.top.append('<text %s fill="#FFFFFF" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round" aria-hidden="true">%s</text><text %s fill="%s">%s</text>' % (a, t, a, fill, t))
    def curve(s, f, a=None, b=None, color=GREEN, width=2.8, dash=None, n=600):
        a, b = s.x0 if a is None else a, s.x1 if b is None else b; runs, cur, prev = [], [], None
        for i in range(n + 1):
            x = a + (b - a) * i / n
            try: y = f(x)
            except (ValueError, ZeroDivisionError, OverflowError): y = None
            if isinstance(y, complex) or (y is not None and y != y): y = None
            ins = y is not None and s.y0 <= y <= s.y1
            if prev and y is not None and prev[1] is not None and ins != prev[2] and abs(y - prev[1]) < 3 * (s.y1 - s.y0):   # cross the edge exactly
                e = s.y1 if max(y, prev[1]) > s.y1 else s.y0; q = (e - prev[1]) / (y - prev[1]); p = (prev[0] + q * (x - prev[0]), e)
                if ins: cur = [p]
                else: cur.append(p)
            if ins: cur.append((x, y))
            elif cur: runs.append(cur); cur = []
            prev = (x, y, ins)
        if cur: runs.append(cur)
        for r in runs:
            if len(r) > 1: s.b.append('<polyline fill="none" stroke="%s" stroke-width="%g" stroke-linejoin="round" stroke-linecap="round"%s points="%s"/>' % (color, width, ' stroke-dasharray="%s"' % dash if dash else '', ' '.join('%.1f,%.1f' % (s.X(x), s.Y(y)) for x, y in r)))
    def param(s, fx, fy, a, b, color=GREEN, width=2.8, dash=None, n=400):
        s.b.append('<polyline fill="none" stroke="%s" stroke-width="%g"%s points="%s"/>' % (color, width, ' stroke-dasharray="%s"' % dash if dash else '', ' '.join('%.1f,%.1f' % (s.X(fx(a + (b - a) * i / n)), s.Y(fy(a + (b - a) * i / n))) for i in range(n + 1))))
    def implicit(s, F, color=GREEN, width=2.8, n=160):
        """The curve F(x, y) = 0, found on a fine grid and joined into lines (implicit curves, conics)."""
        xs = [s.x0 + (s.x1 - s.x0) * i / n for i in range(n + 1)]; ys = [s.y0 + (s.y1 - s.y0) * (j + 0.0001) / (n + 0.0002) for j in range(n + 1)]
        V = [[F(u, v) + 1e-12 for v in ys] for u in xs]; E = {}
        def cut(i, j, k, l):
            a, b = V[i][j], V[k][l]
            if (a > 0) == (b > 0): return None
            q = a / (a - b); return ((i, j, k, l), (xs[i] + q * (xs[k] - xs[i]), ys[j] + q * (ys[l] - ys[j])))
        seg = []
        for i in range(n):
            for j in range(n):
                c = [z for z in (cut(i, j, i + 1, j), cut(i + 1, j, i + 1, j + 1), cut(i, j + 1, i + 1, j + 1), cut(i, j, i, j + 1)) if z]
                for m in range(0, len(c) - 1, 2): seg.append((c[m], c[m + 1]))
        pos = {}; nb = {}
        for a, b in seg:
            pos[a[0]] = a[1]; pos[b[0]] = b[1]; nb.setdefault(a[0], []).append(b[0]); nb.setdefault(b[0], []).append(a[0])
        left = set(pos)
        def walk(z0):
            run = [z0]; left.discard(z0)
            while True:
                nx = [z for z in nb[run[-1]] if z in left]
                if not nx: break
                run.append(nx[0]); left.discard(nx[0])
            return run
        while left:
            ends = [z for z in left if len(nb[z]) == 1]; r = walk(ends[0] if ends else next(iter(left)))
            if r[0] in nb[r[-1]] and len(r) > 2: r.append(r[0])
            s.b.append('<polyline fill="none" stroke="%s" stroke-width="%g" stroke-linejoin="round" stroke-linecap="round" points="%s"/>' % (color, width, ' '.join('%.1f,%.1f' % (s.X(pos[z][0]), s.Y(pos[z][1])) for z in r)))
    def line(s, xa, ya, xb, yb, color=GREY, width=1.8, dash='5 4'): s.b.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%g"%s/>' % (s.X(xa), s.Y(ya), s.X(xb), s.Y(yb), color, width, ' stroke-dasharray="%s"' % dash if dash else ''))
    def shade(s, xa, ya, xb, yb, fill='#F3E3D3', op=0.75): s.b.insert(0, '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s" opacity="%g"/>' % (s.X(min(xa, xb)), s.Y(max(ya, yb)), abs(s.X(xb) - s.X(xa)), abs(s.Y(yb) - s.Y(ya)), fill, op))
    def under(s, f, a, b, g=lambda x: 0, fill='#DCEBDD', n=200):
        P = [(x, f(x)) for x in (a + (b - a) * i / n for i in range(n + 1))] + [(x, g(x)) for x in (b + (a - b) * i / n for i in range(n + 1))]
        s.b.insert(0, '<polygon fill="%s" points="%s"/>' % (fill, ' '.join('%.1f,%.1f' % (s.X(x), s.Y(y)) for x, y in P)))
    def dot(s, x, y, open=False, color=GREEN, r=5): s.b.append('<circle cx="%.1f" cy="%.1f" r="%g" fill="%s" stroke="%s" stroke-width="2.4"/>' % (s.X(x), s.Y(y), r, '#FFFFFF' if open else color, color))
    def label(s, x, y, t, dx=0, dy=0, anchor='middle', color=INK, size=14, bold=False): s._t(s.X(x) + dx, s.Y(y) + dy, t, size, color, anchor, bold)
    def out(s): return '\n'.join(s.b + s.top)
def check(course, topic, answers):
    """answers: {item number: value or SymPy expression text}, worked out without the course's code. Prints what disagrees."""
    import json, subprocess, sympy as sp
    d = json.load(open(f'{course}/data/questions/{topic}.json')); bad = 0; seen = set()
    for i in d['items']:
        n = int(i['id'].rsplit('-', 1)[1]); rec = (i.get('numeric') or (i.get('setup') or {}).get('then') or {}).get('from')
        if i['type'] not in ('numeric', 'setup', 'expr'): continue
        if n not in answers: print(topic, n, 'not worked out a second way'); continue
        seen.add(n)
        if rec:
            js = "import {Calc} from './scripts/lib/collegecalculus-mathlib.mjs';console.log(Calc.evaluate(JSON.parse(process.argv[1])))"
            v = float(subprocess.run(['node', '--input-type=module', '-e', js, json.dumps(rec)], capture_output=True, text=True).stdout); w = float(sp.N(sp.sympify(answers[n]))); ok = abs(v - w) <= 1e-6 * max(1, abs(w)) or abs(v - w) <= (i.get('numeric') or i['setup']['then']).get('tol', 0) / 5
        else:
            js = "import {Cas} from './scripts/lib/collegecalculus-mathlib.mjs';const e=JSON.parse(process.argv[1]);console.log(Cas.grade({expr:e},process.argv[2]).correct)"
            v = i['expr']['answer']; w = answers[n]; ok = subprocess.run(['node', '--input-type=module', '-e', js, json.dumps({k: x for k, x in i['expr'].items() if k != 'forbid'}), str(w).replace('**', '^')], capture_output=True, text=True).stdout.strip() == 'true'
        if not ok: bad += 1; print(topic, n, 'DISAGREES: key', v, 'second way', w)
    print(topic, len(seen), 'keys worked out twice,', bad, 'disagree')
