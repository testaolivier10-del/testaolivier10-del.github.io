"""Evolutionary trees drawn one way in every Evolution figure. Used with scripts/college_author.py.

The look: root at the left, square corners, tips lined up at the right (unless branch lengths are drawn), a dot on each
branch point, changes as thick bars across a branch, a clade as a tinted box. Tip order carries no meaning, so vary it.

    from college_tree import N, tree
    t = N(N('lizard'), N(N('crocodile'), N('duck'), t=245, mark='X'), t=280)
    body, pos = tree(t, x0=40, x1=290, y0=60, dy=40)

N(*children or 'tip name', ...): t = age of the branch point (tips are 0), bl = length of the branch leading here (draws a
phylogram), mark = letter in the dot, ticks = [label or (label, color), ...] bars on the branch leading here, color = this
branch, shade = tint behind this clade, note = text beside the branch point, tipcolor. With no t and no bl the branch points
are evenly spaced. `pos` maps marks and tip names to (x, y). axis=[0, 100, 200] draws a time axis when t is used."""
INK, BRANCH, DOT, BAR = '#1F2A28', '#4A5652', '#6B4A1F', '#C2571A'
class N:
    def __init__(s, *kids, t=None, bl=None, mark=None, ticks=(), color=None, shade=None, note=None, tipcolor=None, end=None):
        s.name = kids[0] if len(kids) == 1 and isinstance(kids[0], str) else None
        s.kids = [] if s.name is not None else list(kids)
        s.t, s.bl, s.mark, s.ticks, s.color, s.shade, s.note, s.tipcolor, s.end = t, bl, mark, list(ticks), color, shade, note, tipcolor, end
def _T(x, y, s, size=14, fill=INK, anchor='middle', bold=False):
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}"' + (' font-weight="bold"' if bold else '') + f'>{s}</text>'
def tree(root, x0=30, x1=280, y0=50, dy=40, size=14.5, stub=16, axis=None, axislabel='million years ago', w=3, shade_to=None, tick_size=13, dots=True):
    tips, pos = [], {}
    def ht(n): return 0 if not n.kids else 1 + max(ht(k) for k in n.kids)
    def walk(n):
        if not n.kids: n.y = y0 + dy * len(tips); tips.append(n)
        else:
            for k in n.kids: walk(k)
            n.y = (n.kids[0].y + n.kids[-1].y) / 2
    walk(root)
    nodes = []
    def every(n):
        nodes.append(n)
        for k in n.kids: every(k)
    every(root)
    if any(n.bl is not None for n in nodes):
        def cum(n, d):
            n.d = d
            for k in n.kids: cum(k, d + (k.bl or 0))
        cum(root, 0); D = max(n.d for n in nodes)
        X = lambda n: x0 + (x1 - x0) * n.d / D
    elif root.t is not None: X = lambda n: x1 - (x1 - x0) * ((n.end or 0) if not n.kids else n.t) / root.t
    else: H = ht(root); X = lambda n: x1 - (x1 - x0) * ht(n) / H
    for n in nodes: n.x = X(n)
    back, lines, top = '', '', ''
    def leaves(n): return [n] if not n.kids else [l for k in n.kids for l in leaves(k)]
    for n in nodes:
        if n.shade:
            L = leaves(n); right = shade_to or max(l.x + 12 + len(l.name) * size * .56 for l in L)
            back += f'<rect x="{n.x - 13:.1f}" y="{L[0].y - dy * .42:.1f}" width="{right - n.x + 13:.1f}" height="{L[-1].y - L[0].y + dy * .84:.1f}" rx="9" fill="{n.shade}"/>'
    c = lambda n: n.color or BRANCH
    if stub: lines += f'<path d="M{root.x - stub:.1f} {root.y:.1f} H{root.x:.1f}" stroke="{c(root)}" stroke-width="{w}" fill="none"/>'
    for n in nodes:
        for k in n.kids: lines += f'<path d="M{n.x:.1f} {n.y:.1f} V{k.y:.1f} H{k.x:.1f}" stroke="{c(k)}" stroke-width="{w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'
    def bars(n, a):
        o = ''; m = len(n.ticks)
        for i, tk in enumerate(n.ticks):
            lab, col = tk if isinstance(tk, tuple) else (tk, BAR)
            x = a + (n.x - a) * (i + 1) / (m + 1)
            o += f'<path d="M{x:.1f} {n.y - 7:.1f} V{n.y + 7:.1f}" stroke="{col}" stroke-width="5"/>' + (_T(x, n.y - 11, lab, tick_size, col, bold=True) if lab else '')
        return o
    top += bars(root, root.x - stub)
    for n in nodes:
        for k in n.kids: top += bars(k, n.x)
    for n in nodes:
        if n.kids:
            if n.mark: top += f'<circle cx="{n.x:.1f}" cy="{n.y:.1f}" r="10" fill="{DOT}"/>' + _T(n.x, n.y + 4.7, n.mark, 13, '#FFFFFF', bold=True); pos[n.mark] = (n.x, n.y)
            elif dots: top += f'<circle cx="{n.x:.1f}" cy="{n.y:.1f}" r="4.5" fill="{DOT}"/>'
            if n.note: top += _T(n.x + 14, n.y + 5, n.note, 13, DOT, 'start')
        else:
            top += _T(n.x + 8, n.y + 5, n.name, size, n.tipcolor or INK, 'start'); pos[n.name] = (n.x, n.y)
            if n.end: top += f'<path d="M{n.x:.1f} {n.y - 6:.1f} V{n.y + 6:.1f}" stroke="{BRANCH}" stroke-width="3"/>'
    if axis:
        ya = tips[-1].y + dy * .75; sx = lambda a: x1 - (x1 - x0) * a / root.t
        top += f'<path d="M{sx(max(axis)):.1f} {ya:.1f} H{x1:.1f}" stroke="{INK}" stroke-width="1.5"/>' + ''.join(f'<path d="M{sx(a):.1f} {ya:.1f} v6" stroke="{INK}" stroke-width="1.5"/>' + _T(sx(a), ya + 20, str(a), 13) for a in axis) + _T((sx(max(axis)) + x1) / 2, ya + 37, axislabel, 13)
    return back + lines + top, pos
