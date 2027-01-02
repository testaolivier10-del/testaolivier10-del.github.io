/* Shells and Washers Lab model: CclMath.shellsWashersLab (docs/tools-v2-shells-washers-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM:
   the page, the validator (scripts/lib/collegecalculus-tool-checks/shells-washers-lab.mjs) and the test run this code.

   A region R = { up, level, box: [x0, x1, y0, y1] } can be cut two ways. Each way W = { v, a, b, lo, hi, at?, hi2? }:
     up      upright strips: v 'x', from lo(x) (the bottom) to hi(x) (the top), x from a to b
     level   level strips:   v 'y', from lo(y) (the left end) to hi(y) (the right end), y from a to b
     lo and hi are typed expressions (CclCas). at, hi2: from v = at on the strip ends on another curve, so it takes two integrals.
     none: 'text'            this way has no formula for its ends (a cubic, say); ends() then finds them by search
   An axis A = { d: 'v' | 'h', c }: the line x = c or y = c, never through the inside of the region.
   A strip along the axis sweeps a shell; a strip that points at it sweeps a washer (a disk when it touches the axis).

     ends(R, way, t)               [lo, hi] of the strip at t          kind(way, A)  'shell' | 'washer'
     piece(R, way, A, t, dt)       { kind, r, h } or { kind, R, r } with the box to draw: r0, r1 (radii), h0, h1 (along the axis)
     volume(R, way, A)             the exact volume to about 1e-9, by either way
     parts(R, way, A)              the setup as expressions: { r, h } or { R, r }, one per integral: [{ a, b, ... }]
     setup(R, way, A)              its TeX, or null when the way has no formula
     sum(R, way, A, n)             the n thick pieces of the picture added up
     over(v)                       v/π as a fraction [n, d], or null
     generate(r, type), check(p, answer), field(p, id, text). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.CclMath;
  if(!M) return;
  var PI = Math.PI, cache = {};
  function Cas(){ return G.CclCas; }
  function fn(s, v){ var k = v + '|' + s; return cache[k] || (cache[k] = Cas().fn(String(s), [v])); }
  function num(v, d){ var s = (+(+v).toFixed(d == null ? 2 : d)).toString(); return s === '-0' ? '0' : s.replace('-', '−'); }
  function tn(v){ return String(+(+v).toPrecision(8)); }
  function other(w){ return w === 'up' ? 'level' : 'up'; }

  /* ---- the strip */
  function ends(R, way, t, fine){
    var W = R[way]; if(!W.none) return [fn(W.lo, W.v)(t), fn(W.at != null && t > W.at ? W.hi2 : W.hi, W.v)(t)];
    var O = R[other(way)], g = function(s){ var e = ends(R, other(way), s); return Math.min(t - e[0], e[1] - t); }, n = fine ? 960 : 40, i, first = null, lastv = null, q = function(a, b){ for(var k = 0; k < 50; k++){ var m = (a + b) / 2; if(g(m) >= 0) a = m; else b = m; } return a; }; // the inputs of the other way whose strip reaches this height
    for(i = 0; i <= n; i++){ var s = O.a + (O.b - O.a) * i / n; if(g(s) >= -1e-12){ if(first == null) first = i ? q(s, O.a + (O.b - O.a) * (i - 1) / n) : s; lastv = i < n ? q(s, O.a + (O.b - O.a) * (i + 1) / n) : s; } } return first != null ? [first, lastv] : fine ? null : ends(R, way, t, true);
  }
  function kind(way, A){ return (way === 'up') === (A.d === 'v') ? 'shell' : 'washer'; }
  function piece(R, way, A, t, dt){
    var W = R[way], e = ends(R, way, t), k = kind(way, A), h = (dt || 0) / 2; if(!e) return null; if(k === 'shell'){ var r = Math.abs(t - A.c); return { kind: k, t: t, lo: e[0], hi: e[1], r: r, h: e[1] - e[0], r0: Math.max(0, r - h), r1: r + h, h0: e[0], h1: e[1] }; }
    var p = Math.abs(e[0] - A.c), q = Math.abs(e[1] - A.c); return { kind: k, t: t, lo: e[0], hi: e[1], R: Math.max(p, q), r: Math.min(p, q), r0: Math.min(p, q), r1: Math.max(p, q), h0: Math.max(W.a, t - h), h1: Math.min(W.b, t + h) };
  }
  function area(R, way, A, t){ var p = piece(R, way, A, t); return !p ? 0 : p.kind === 'shell' ? 2 * PI * p.r * p.h : PI * (p.R * p.R - p.r * p.r); }
  function quad(f, a, b){ // tanh-sinh: exact enough where a root ends with an upright slope
    var c = (a + b) / 2, d = (b - a) / 2, s = 0, h = 1 / 32, i; for(i = -130; i <= 130; i++){ var u = i * h, q = PI / 2 * Math.sinh(u), x = Math.tanh(q), w = PI / 2 * Math.cosh(u) / Math.pow(Math.cosh(q), 2), y; if(w < 1e-18 || Math.abs(x) >= 1 - 1e-15) continue; y = f(c + d * x); if(isFinite(y)) s += w * y; } return s * h * d;
  }
  function volume(R, way, A){ var W = R[way], cuts = [W.a].concat(W.at != null ? [W.at] : [], W.cut || [], [W.b]), s = 0, i; for(i = 1; i < cuts.length; i++) s += quad(function(t){ return area(R, way, A, t); }, cuts[i - 1], cuts[i]); return s; }
  function strips(R, way, n){ var W = R[way], o = [], d = (W.b - W.a) / n; for(var i = 0; i < n; i++) o.push(W.a + d * (i + 0.5)); return { at: o, d: d }; }
  function vol1(p, d){ return p.kind === 'shell' ? 2 * PI * p.r * p.h * d : PI * (p.R * p.R - p.r * p.r) * d; }
  function sum(R, way, A, n){ var S = strips(R, way, n); return S.at.reduce(function(a, t){ return a + vol1(piece(R, way, A, t, S.d), S.d); }, 0); }

  /* ---- the setup as expressions */
  function wide(s){ return /[+-]/.test(String(s).replace(/\([^()]*\)/g, '').replace(/^-/, '')); }
  function par(s){ return wide(s) || /^-/.test(s) ? '(' + s + ')' : String(s); }
  function minus(a, b){ a = String(a); b = String(b); if(b === '0') return a; if(a === '0') return '-' + par(b); if(/^\d+(\.\d+)?$/.test(a) && /^\d+(\.\d+)?$/.test(b)) return tn(a - b); return a + '-' + par(b); }
  function dist(e, c, above){ // the distance of e from the axis at c, as an expression, with its whole numbers put together
    e = String(e); var q = /^(\d+)([+-].+)$/.exec(e), whole = /^\d+$/.test(e); if(above) return c === 0 ? e : c > 0 ? minus(e, c) : whole ? tn(+e - c) : q ? tn(+q[1] - c) + q[2] : e + '+' + -c;
    if(q && q[2].charAt(0) === '-' && !wide(q[2].slice(1))){ var k = c - q[1], t = q[2].slice(1); return k === 0 ? t : k > 0 ? tn(k) + '+' + t : t + '-' + tn(-k); } return minus(c, e);
  }
  function side(R, A){ var b = R.box; return A.d === 'v' ? A.c <= b[0] + 1e-9 : A.c <= b[2] + 1e-9; } // is the region right of (above) the axis?
  function parts(R, way, A){
    var W = R[way], k = kind(way, A), s = side(R, A); if(W.none) return null; return (W.at != null ? [[W.a, W.at, W.hi], [W.at, W.b, W.hi2]] : [[W.a, W.b, W.hi]]).map(function(q){
      return k === 'shell' ? { kind: k, v: W.v, a: q[0], b: q[1], r: dist(W.v, A.c, s), h: minus(q[2], W.lo) } : { kind: k, v: W.v, a: q[0], b: q[1], R: dist(s ? q[2] : W.lo, A.c, s), r: dist(s ? W.lo : q[2], A.c, s) }; });
  }
  function tx(s, v){ return Cas().toTex(Cas().parse(String(s), { vars: [v] })); }
  function lim(v){ var m = v / PI; return Math.abs(m - 1) < 1e-9 ? '\\pi' : tn(v); }
  function sq(s, v){ var t = tx(s, v); return s === v || /^\d+$/.test(s) ? t + '^2' : '\\left(' + t + '\\right)^2'; }
  function partTex(q){
    var I = '\\int_{' + lim(q.a) + '}^{' + lim(q.b) + '} ', d = '\\,d' + q.v; if(q.kind === 'shell') return '2\\pi' + I + (q.r === '1' ? '' : wide(q.r) ? '(' + tx(q.r, q.v) + ')' : tx(q.r, q.v)) + (q.r === '1' ? (wide(q.h) ? '(' + tx(q.h, q.v) + ')' : tx(q.h, q.v)) : wide(q.h) || wide(q.r) && /^[\dy]|^x/.test(q.h) ? '\\left(' + tx(q.h, q.v) + '\\right)' : /^\d/.test(q.h) ? ' \\cdot ' + tx(q.h, q.v) : '\\,' + tx(q.h, q.v)) + d;
    return '\\pi' + I + (q.r === '0' ? sq(q.R, q.v) : '\\left(' + sq(q.R, q.v) + ' - ' + sq(q.r, q.v) + '\\right)') + d;
  }
  function setup(R, way, A){ var P = parts(R, way, A); return P && P.map(partTex).join(' + '); }
  function pval(q){ var v = q.v, f = q.kind === 'shell' ? function(t){ return 2 * PI * fn(q.r, v)(t) * fn(q.h, v)(t); } : function(t){ return PI * (Math.pow(fn(q.R, v)(t), 2) - Math.pow(fn(q.r, v)(t), 2)); }; return quad(f, q.a, q.b); }
  function over(v){ var x = v / PI, d; for(d = 1; d <= 3000; d++){ var n = Math.round(x * d); if(Math.abs(x * d - n) < 2e-8 * d) return [n, d]; } return null; }
  function piTex(v){ var q = over(v); if(!q) return num(v, 3); var n = q[0] === 1 ? '\\pi' : q[0] + '\\pi'; return q[1] === 1 ? n : '\\frac{' + n + '}{' + q[1] + '}'; }
  function piText(v){ var q = over(v); if(!q) return num(v, 3); return (q[0] === 1 ? '' : q[0]) + 'pi' + (q[1] === 1 ? '' : '/' + q[1]); }
  function axisTex(A){ return A.c === 0 ? (A.d === 'v' ? 'the $y$-axis' : 'the $x$-axis') : 'the line $' + (A.d === 'v' ? 'x' : 'y') + ' = ' + A.c + '$'; }
  function axisSay(A){ return axisTex(A).replace(/\$/g, '').replace('-', '−').replace('y−axis', 'y-axis').replace('x−axis', 'x-axis'); }

  /* ---- words under the picture. [[role|words]] carries the color of its idea */
  function because(R, way, A, t){
    var p = piece(R, way, A, t), v = R[way].v, B = axisSay(A); if(!p) return ''; if(p.kind === 'shell') return 'This strip runs along ' + B + ', so it sweeps a shell. Unrolled, it is a slab: [[r|2π · ' + num(p.r) + ']] long, [[h|' + num(p.h) + ']] high and Δ' + v + ' thick.';
    return p.r < 0.005 ? 'This strip points at ' + B + ' and touches it, so it sweeps a disk of area π · [[r|' + num(p.R) + ']]², Δ' + v + ' thick.' : 'This strip points at ' + B + ', so it sweeps a washer. Its area is π([[r|' + num(p.R) + ']]² − [[i|' + num(p.r) + ']]²), and it is Δ' + v + ' thick.';
  }

  /* ---- Explore */
  var REG = [
    { id: 'root', label: '√x and x/2', name: 'between y = √x and y = x/2', box: [0, 4, 0, 2], up: { v: 'x', a: 0, b: 4, lo: 'x/2', hi: 'sqrt(x)' }, level: { v: 'y', a: 0, b: 2, lo: 'y^2', hi: '2y' }, axes: [['v', 0], ['h', 0], ['v', 5], ['h', 3], ['v', -1]], way: 'up' },
    { id: 'cubic', label: '4x² − x³', name: 'under y = 4x² − x³', box: [0, 4, 0, 256 / 27], up: { v: 'x', a: 0, b: 4, lo: '0', hi: '4x^2-x^3' }, level: { v: 'y', a: 0, b: 256 / 27, none: 'For level strips you would have to solve y = 4x² − x³ for x. That is a cubic equation.' }, axes: [['v', 0], ['h', 0], ['v', 5], ['v', -1]], way: 'up' },
    { id: 'line', label: 'x and x²', name: 'between y = x and y = x²', box: [0, 1, 0, 1], up: { v: 'x', a: 0, b: 1, lo: 'x^2', hi: 'x' }, level: { v: 'y', a: 0, b: 1, lo: 'y', hi: 'sqrt(y)' }, axes: [['v', 2], ['v', 0], ['h', 0], ['h', 2], ['h', -1]], way: 'up' },
    { id: 'split', label: '6 − x and x²', name: 'between y = 6 − x, y = x² and the y-axis', box: [0, 2, 0, 6], up: { v: 'x', a: 0, b: 2, lo: 'x^2', hi: '6-x' }, level: { v: 'y', a: 0, b: 6, lo: '0', hi: 'sqrt(y)', at: 4, hi2: '6-y' }, axes: [['v', 0], ['h', 0], ['v', 3], ['h', -1]], way: 'level' },
    { id: 'sine', label: 'x + sin x', name: 'under y = x + sin x, from 0 to π', box: [0, PI, 0, PI], up: { v: 'x', a: 0, b: PI, lo: '0', hi: 'x+sin(x)' }, level: { v: 'y', a: 0, b: PI, none: 'For level strips you would have to solve y = x + sin x for x. No formula does that.' }, axes: [['h', 0], ['v', 0], ['h', -1], ['v', 4]], way: 'up' }];
  function axis(a){ return { d: a[0], c: a[1] }; }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'name', label: 'What does the strip sweep?' }, { value: 'part', label: 'Radius and height' }, { value: 'easy', label: 'Choose the strips' }, { value: 'integral', label: 'Pick the integral' }, { value: 'mistake', label: 'Find the mistake' }, { value: 'volume', label: 'Compute the volume' }];
  function fr(n, d, v){ return d === 1 ? (n === 1 ? v : n + v) : (n === 1 ? v : n + v) + '/' + d; }
  var FAM = {
    rootline: function(r){ var m = r.int(1, 3), l = fr(1, m, 'x'); return { say: 'between $y = \\sqrt{x}$ and $y = ' + tx(l, 'x') + '$', box: [0, m * m, 0, m], up: { v: 'x', a: 0, b: m * m, lo: l, hi: 'sqrt(x)' }, level: { v: 'y', a: 0, b: m, lo: 'y^2', hi: fr(m, 1, 'y') } }; },
    sqline: function(r){ var m = r.int(1, 4), l = fr(m, 1, 'x'); return { say: 'between $y = ' + l + '$ and $y = x^2$', box: [0, m, 0, m * m], up: { v: 'x', a: 0, b: m, lo: 'x^2', hi: l }, level: { v: 'y', a: 0, b: m * m, lo: fr(1, m, 'y'), hi: 'sqrt(y)' } }; },
    sqcube: function(){ return { say: 'between $y = x^2$ and $y = x^3$', box: [0, 1, 0, 1], up: { v: 'x', a: 0, b: 1, lo: 'x^3', hi: 'x^2' }, level: { v: 'y', a: 0, b: 1, lo: 'sqrt(y)', hi: 'y^(1/3)' } }; },
    cubeline: function(r){ var m = r.int(1, 2), l = fr(m * m, 1, 'x'); return { say: 'between $y = ' + l + '$ and $y = x^3$, for $x \\ge 0$,', box: [0, m, 0, m * m * m], up: { v: 'x', a: 0, b: m, lo: 'x^3', hi: l }, level: { v: 'y', a: 0, b: m * m * m, lo: fr(1, m * m, 'y'), hi: 'y^(1/3)' } }; },
    rootsq: function(){ return { say: 'between $y = \\sqrt{x}$ and $y = x^2$', box: [0, 1, 0, 1], up: { v: 'x', a: 0, b: 1, lo: 'x^2', hi: 'sqrt(x)' }, level: { v: 'y', a: 0, b: 1, lo: 'y^2', hi: 'sqrt(y)' } }; },
    undersq: function(r){ var m = r.int(1, 3); return { say: 'under $y = x^2$, from $x = 0$ to $x = ' + m + '$,', box: [0, m, 0, m * m], up: { v: 'x', a: 0, b: m, lo: '0', hi: 'x^2' }, level: { v: 'y', a: 0, b: m * m, lo: 'sqrt(y)', hi: String(m) } }; },
    underroot: function(r){ var m = r.int(1, 3); return { say: 'under $y = \\sqrt{x}$, from $x = 0$ to $x = ' + m * m + '$,', box: [0, m * m, 0, m], up: { v: 'x', a: 0, b: m * m, lo: '0', hi: 'sqrt(x)' }, level: { v: 'y', a: 0, b: m, lo: 'y^2', hi: String(m * m) } }; },
    tri: function(r){ var k = r.int(1, 3), b = r.int(1, 4), h = k * b, f = h + '-' + fr(k, 1, 'x'); return { say: 'under $y = ' + tx(f, 'x') + '$ in the first quadrant', box: [0, b, 0, h], up: { v: 'x', a: 0, b: b, lo: '0', hi: f }, level: { v: 'y', a: 0, b: h, lo: '0', hi: b + '-' + fr(1, k, 'y') } }; },
    cap: function(r){ var m = r.int(1, 3); return { say: 'under $y = ' + m * m + ' - x^2$ in the first quadrant', box: [0, m, 0, m * m], up: { v: 'x', a: 0, b: m, lo: '0', hi: m * m + '-x^2' }, level: { v: 'y', a: 0, b: m * m, lo: '0', hi: 'sqrt(' + m * m + '-y)' } }; },
    // one way only
    dome: function(r){ var m = r.int(2, 5), f = m + 'x-x^2'; return { say: 'under $y = ' + tx(f, 'x') + '$, from $x = 0$ to $x = ' + m + '$,', one: 'Level strips would need $x$ from $y = ' + tx(f, 'x') + '$: a quadratic equation with two answers.', box: [0, m, 0, m * m / 4], up: { v: 'x', a: 0, b: m, lo: '0', hi: f }, level: { v: 'y', a: 0, b: m * m / 4, none: 'quadratic' } }; },
    cubic: function(r){ var m = r.int(1, 4), f = fr(m, 1, 'x^2') + '-x^3'; return { say: 'under $y = ' + tx(f, 'x') + '$, from $x = 0$ to $x = ' + m + '$,', one: 'Level strips would need $x$ from $y = ' + tx(f, 'x') + '$: a cubic equation.', box: [0, m, 0, 4 * m * m * m / 27], up: { v: 'x', a: 0, b: m, lo: '0', hi: f }, level: { v: 'y', a: 0, b: 4 * m * m * m / 27, none: 'cubic' } }; },
    split: function(r){ var m = r.int(1, 3), k = r.int(1, 4), p = m * m + k * m, f = p + '-' + fr(k, 1, 'x'); return { say: 'between $y = ' + tx(f, 'x') + '$, $y = x^2$ and the $y$-axis, for $x \\ge 0$,', one: 'A level strip ends on $y = x^2$ below $y = ' + m * m + '$ and on the line above it, so you would need two integrals.', box: [0, m, 0, p], up: { v: 'x', a: 0, b: m, lo: 'x^2', hi: f }, level: { v: 'y', a: 0, b: p, lo: '0', hi: 'sqrt(y)', at: m * m, hi2: (p / k % 1 ? p + '/' + k : p / k) + '-' + fr(1, k, 'y') } }; }
  };
  function swapv(s){ return s == null ? s : String(s).replace(/[xy]/g, function(c){ return c === 'x' ? 'y' : 'x'; }); }
  function swap(R){ // mirror a region in the line y = x: the same with x and y exchanged
    function W(w, v){ var o = { v: v, a: w.a, b: w.b }; if(w.none) o.none = w.none; else { o.lo = swapv(w.lo); o.hi = swapv(w.hi); if(w.at != null){ o.at = w.at; o.hi2 = swapv(w.hi2); } } return o; } return { fam: R.fam, box: [R.box[2], R.box[3], R.box[0], R.box[1]], up: W(R.level, 'x'), level: W(R.up, 'y') };
  }
  function region(r, list, turn){
    var f = r.pick(list), R = FAM[f](r); R.fam = f; if(turn && FAM[f].length >= 0 && /dome|cubic|undersq|cap/.test(f) && r() < 0.4){ var S = swap(R), e = tx(S.level.hi, 'y'), L = S.level.b; S.say = f === 'undersq' ? 'between $x = y^2$ and the $y$-axis, from $y = 0$ to $y = ' + L + '$,' : f === 'cap' ? 'between $x = ' + e + '$ and the axes, in the first quadrant,' : 'between $x = ' + e + '$ and the $y$-axis, from $y = 0$ to $y = ' + L + '$,'; if(R.one) S.one = 'Upright strips would need $y$ from $x = ' + e + '$: a ' + (f === 'cubic' ? 'cubic equation.' : 'quadratic equation with two answers.'); return S; }
    return R;
  }
  var TWO = ['rootline', 'sqline', 'sqcube', 'cubeline', 'rootsq', 'undersq', 'underroot', 'tri', 'cap', 'rootline', 'sqline', 'tri', 'undersq', 'cap'], ONE = ['cubic', 'split', 'split']; // not the dome: its level strips have two ends you can write down, with a square root
  function anAxis(r, R, far){ var d = r() < 0.5 ? 'v' : 'h', lo = d === 'v' ? R.box[0] : R.box[2], hi = Math.ceil((d === 'v' ? R.box[1] : R.box[3]) - 1e-9), n = hi - lo, q = r(); return { d: d, c: q < (far ? 0.2 : 0.55) ? 0 : q < (far ? 0.6 : 0.78) ? lo - r.int(1, Math.max(1, Math.min(3, Math.round(0.7 * n)))) : hi + r.int(0, Math.max(1, Math.min(2, Math.round(0.5 * n)))) }; } // near enough that the region stays large on the paper
  function base(type, o){ o.type = type; if(!o.topic) o.topic = 'choosing-volume-method'; return o; }
  function turned(R, A){ return 'The region ' + R.say.replace(/,$/, '') + (/,$/.test(R.say) ? ',' : '') + ' is turned about ' + axisTex(A) + '.'; }
  function word(w){ return w === 'up' ? 'upright' : 'level'; }
  function same(a, b){ return Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)); }

  /* wrong setups, each with the reason */
  function slips(R, way, A){
    var P = parts(R, way, A), q = P[0], o = [], S = side(R, A), put = function(id, ch, why){ var z = {}, k; for(k in q) z[k] = q[k]; for(k in ch) z[k] = ch[k]; o.push({ id: id, q: z, why: why, tex: ch.tex || null }); }, v = q.v, L = v === 'x' ? 'top minus bottom' : 'right minus left', W = R[way], roots = [W.lo, W.hi].every(function(e){ return isFinite(fn(e, v)(-q.b / 2)); }); // roots: false where a square root would have no value left of 0
    if(q.kind === 'shell'){
      if(A.c !== 0) put('r', { r: v }, 'The radius is the distance from the strip to ' + axisTex(A) + ', not to the ' + (v === 'x' ? '$y$' : '$x$') + '-axis.'); if(A.c > 0) put('r', { r: v + '-' + A.c }, 'The axis lies on the far side of the region, so the distance is $' + A.c + ' - ' + v + '$. This one is negative.'); if(A.c < 0) put('r', { r: v + '-' + -A.c }, 'The strip at $' + v + '$ is $' + v + ' + ' + -A.c + '$ away from the axis.');
      if(W.lo !== '0') put('h', { h: String(W.hi) }, 'The height is the length of the strip: ' + L + '.'); if(W.lo !== '0') put('h', { h: minus(W.lo, W.hi) }, 'This height is negative. It should be ' + L + '.'); if(q.a === 0 && roots) put('lim', { a: -q.b }, 'Each shell already goes all the way around. The radii run from the near end of the region to the far end, not from one side of the solid to the other.');
      put('h', { h: q.r, r: '1' }, 'There is no height here. $2\\pi r$ is only the way around the shell.');
    } else {
      if(q.r !== '0') o.push({ id: 'sq', why: 'Square each radius first, then subtract. $(R - r)^2$ is the area of another disk, not of a ring.', tex: '\\pi\\int_{' + lim(q.a) + '}^{' + lim(q.b) + '} \\left(' + tx(minus(q.R, q.r), v) + '\\right)^2\\,d' + v, val: PI * quad(function(t){ return Math.pow(fn(q.R, v)(t) - fn(q.r, v)(t), 2); }, q.a, q.b) });
      if(A.c !== 0){ var p0 = parts(R, way, { d: A.d, c: 0 })[0]; put('R', { R: p0.R, r: p0.r }, 'These are distances from the ' + (A.d === 'v' ? '$y$' : '$x$') + '-axis. Measure each radius from ' + axisTex(A) + '.'); }
      if(q.r !== '0') put('r', { r: '0' }, 'There is a gap between the region and the axis, so the solid has a hole. Take the inner circle away.'); if(q.r !== '0') put('R', { R: q.r, r: q.R }, 'The outer radius goes to the far edge of the region. These two are swapped, and the volume comes out negative.');
      if(q.a === 0 && roots) put('lim', { a: -q.b }, 'The strips lie between $' + v + ' = ' + tn(q.a) + '$ and $' + v + ' = ' + tn(q.b) + '$. Nothing of the region is on the other side.');
    }
    var O = R[other(way)]; if(!O.none && !same(O.b, q.b)) put('lim', { b: O.b }, 'With $d' + v + '$ the limits are values of $' + v + '$. This one is a value of $' + O.v + '$.');
    var V = volume(R, way, A); return o.filter(function(z){ if(z.val == null) z.val = pval(z.q); if(!z.tex) z.tex = partTex(z.q); return isFinite(z.val) && !same(z.val, V); });
  }
  function distinct(a){ var s = {}; return a.filter(function(z){ var k = z.tex; if(s[k]) return false; s[k] = 1; return true; }); }
  function solve(R, way, A){ // the worked lines of a setup
    var P = parts(R, way, A), q = P[0], W = R[way], v = q.v, k = q.kind, o = [(way === 'up' ? 'Upright' : 'Level') + ' strips ' + (k === 'shell' ? 'run along the axis' : 'point at the axis') + ', so each one sweeps a ' + (k === 'shell' ? 'shell' : q.r === '0' && !P[1] ? 'disk' : 'washer') + '. The thickness is $d' + v + '$.'];
    o.push(k === 'shell' ? 'Radius: the distance from the strip to the axis, $' + tx(q.r, v) + '$. Height: the length of the strip, $' + tx(q.h, v) + '$.' : q.r === '0' ? 'The strip touches the axis, so there is no hole. Radius: $' + tx(q.R, v) + '$.' : 'Outer radius, to the far edge: $' + tx(q.R, v) + '$. Inner radius, to the near edge: $' + tx(q.r, v) + '$.'); o.push('$V = ' + setup(R, way, A) + '$.'); return o;
  }
  var GEN = {
    name: function(r){
      var R = region(r, TWO.concat(['dome', 'cubic']), true), A = anAxis(r, R), way = r.pick(['up', 'level']), k = kind(way, A), v = R[way].v, u = v === 'x' ? 'y' : 'x', K = function(k0, v0){ return { key: k0 + v0, t: (k0 === 'shell' ? 'A shell' : 'A washer or a disk') + ', with $d' + v0 + '$' }; }, t = R[way].a + (R[way].b - R[way].a) * r.pick([0.35, 0.45, 0.55, 0.65]);
      var op = [K('shell', 'x'), K('washer', 'x'), K('shell', 'y'), K('washer', 'y')]; op.forEach(function(o){ var kk = o.key.slice(0, -1) === k, vv = o.key.slice(-1) === v; o.why = !kk ? (k === 'shell' ? 'The strip never meets the axis: it runs beside it. Turn it and it becomes the wall of a tube.' : 'The strip points straight at the axis. Turn it and it sweeps a flat ring.') : !vv ? 'The thickness is the thin side of the strip. For ' + (way === 'up' ? 'an upright' : 'a level') + ' strip that is measured along $' + v + '$.' : ''; });
      return base('name', { R: R, A: A, way: way, t: t, answer: k + v, options: op, practice: '3', level: 'apply', diff: 1, text: turned(R, A) + ' What does the gold strip sweep, and what is its thickness?', todo: 'Look at the strip and at the axis. Choose, then press Check.', hints: ['Does the strip point at the axis, or does it run beside it?', 'The thin side of the strip is measured along $' + v + '$.'], solution: ['The axis is ' + (A.d === 'v' ? 'upright' : 'level') + ' and the strip is ' + word(way) + ': ' + (k === 'shell' ? 'they run side by side, so the strip sweeps the wall of a tube, a shell.' : 'the strip points at the axis, so it sweeps a flat ring, a washer (a disk where it touches the axis).'), 'The strip is thin in the $' + v + '$ direction, so you integrate with $d' + v + '$.'], ans: (k === 'shell' ? 'A shell' : 'A washer or a disk') + ', with $d' + v + '$.' });
    },
    part: function(r){
      for(;;){ var R = region(r, TWO.concat(['dome', 'cubic', 'split']), true), A = anAxis(r, R, true), way = R.one ? (R.up.none || R.up.at != null ? 'level' : 'up') : r.pick(['up', 'level']), q = parts(R, way, A)[0], v = q.v, W = R[way], ask, key, S = side(R, A), t = W.a + (W.b - W.a) * r.pick([0.4, 0.5, 0.6]); if(q.kind === 'shell') ask = r.pick(A.c === 0 ? ['h'] : ['r', 'r', 'h']); else ask = r.pick(q.r === '0' ? ['R'] : ['R', 'r']); key = q[ask]; if(key === v || !/[xy]/.test(key) && ask !== 'R' && r() < 0.8) continue;
        var name = { r: q.kind === 'shell' ? 'radius' : 'inner radius', R: q.r === '0' ? 'radius' : 'outer radius', h: 'height' }[ask], ms = [], add = function(e, why){ ms.push({ expr: e, why: why }); };
        if(ask === 'h'){ add(minus(W.lo, W.hi), 'The sign is wrong. The height is ' + (v === 'x' ? 'top minus bottom' : 'right minus left') + '.'); add(String(W.hi), 'That is only one end of the strip. Subtract the other end.'); add(q.r, 'That is the radius, the distance from the axis. The height is the length of the strip.'); }
        else { var e0 = q.kind === 'shell' ? v : (ask === 'R') === S ? W.hi : W.lo; add(String(e0), 'That is the distance from the ' + (A.d === 'v' ? '$y$' : '$x$') + '-axis. Measure from ' + axisTex(A) + '.'); add(minus(e0, A.c), A.c < 0 ? 'The axis is on the other side of zero, so the distance is larger.' : 'That is negative here. A radius is the larger number minus the smaller one.'); add(minus(A.c, e0), 'That is negative here. A radius is the larger number minus the smaller one.'); if(q.kind === 'washer') add(ask === 'R' ? q.r : q.R, 'That is the ' + (ask === 'R' ? 'inner' : 'outer') + ' radius. Which end of the strip is ' + (ask === 'R' ? 'farther from' : 'nearer to') + ' the axis?'); add(minus(W.hi, W.lo), 'That is the length of the strip. A radius starts at the axis.'); }
        return base('part', { R: R, A: A, way: way, t: t, ask: ask, v: v, dom: [W.a, W.at != null ? W.at : W.b], key: { e: key }, mistakes: ms, practice: '4', level: 'apply', diff: A.c === 0 ? 1 : 2, text: turned(R, A) + ' Use ' + word(way) + ' strips. What is the ' + name + ' of the ' + (q.kind === 'shell' ? 'shell' : q.r === '0' ? 'disk' : 'washer') + ' at $' + v + '$?' + (W.at != null ? ' Take the lower part.' : ''), todo: 'Type it in terms of $' + v + '$, such as ' + (v === 'x' ? '3 − x or sqrt(x)' : '3 − y or sqrt(y)') + '.', fields: [{ id: 'e', label: name.charAt(0).toUpperCase() + name.slice(1), size: 190 }],
          hints: [ask === 'h' ? 'The height is the length of the gold strip.' : 'A radius starts at the axis. ' + (q.kind === 'shell' ? 'It ends at the strip.' : 'It ends at the ' + (ask === 'R' ? 'far' : 'near') + ' end of the strip.'), ask === 'h' ? 'Take the ' + (v === 'x' ? 'top curve minus the bottom curve' : 'right end minus the left end') + '.' : 'Take the larger number minus the smaller one. The axis is at $' + (A.d === 'v' ? 'x' : 'y') + ' = ' + A.c + '$.'], solution: solve(R, way, A).slice(0, 2).concat(ask === 'h' ? 'The axis does not change the height. Only the radius depends on it.' : 'Check it with one number: a radius may not be negative.'), ans: 'The ' + name + ' is $' + tx(key, v) + '$.' }); }
    },
    easy: function(r){
      var R = region(r, ONE, true), A = anAxis(r, R), way = R.up.none || R.up.at != null ? 'level' : 'up', k = kind(way, A), op = ['up', 'level'].reduce(function(o, w){ return o.concat(['shell', 'washer'].map(function(z){ var K = kind(w, A); return { key: w + z, t: (w === 'up' ? 'Upright' : 'Level') + ' strips, ' + (z === 'shell' ? 'shells' : 'washers or disks'), why: z !== K ? (w === 'up' ? 'An upright' : 'A level') + ' strip ' + (K === 'shell' ? 'runs along' : 'points at') + ' ' + axisTex(A) + ', so it sweeps a ' + K + '.' : w !== way ? R.one : '' }; })); }, []);
      return base('easy', { R: R, A: A, way: way, blank: true, answer: way + k, options: op, practice: '4', level: 'analyze', diff: 2, text: turned(R, A) + ' Which setup needs only one integral, with ends you can write down?', todo: 'Choose, then press Check.', hints: ['Look at the region first, not at the axis. In which direction do the strips keep the same two curves as their ends?', 'Then ask how these strips lie to the axis: along it, or pointing at it?'], solution: [(way === 'up' ? 'Upright' : 'Level') + ' strips have the same two ends in the whole region, and you know both as a formula in $' + R[way].v + '$. ' + R.one].concat(solve(R, way, A)), ans: (way === 'up' ? 'Upright' : 'Level') + ' strips, ' + (k === 'shell' ? 'shells' : 'washers or disks') + '.' });
    },
    integral: function(r){
      for(;;){ var R = region(r, TWO.concat(['dome', 'cubic']), true), A = anAxis(r, R, true), way = R.one ? (R.up.none ? 'level' : 'up') : r.pick(['up', 'level']), t0 = setup(R, way, A), S = distinct(M.shuffle(r, slips(R, way, A))).filter(function(z){ return z.tex !== t0; }); if(S.length < 3) continue; S = S.slice(0, 3); var op = M.shuffle(r, [{ key: 'ok', t: '$' + t0 + '$', why: '' }].concat(S.map(function(z, i){ return { key: 'x' + i, t: '$' + z.tex + '$', why: z.why }; })));
        return base('integral', { R: R, A: A, way: way, t: (R[way].a + R[way].b) / 2, answer: 'ok', options: op, practice: '4', level: 'apply', diff: A.c === 0 ? 2 : 3, text: turned(R, A) + ' Use ' + word(way) + ' strips. Which integral gives the volume?', todo: 'Choose, then press Check.', hints: ['Name the piece first: does this strip sweep a shell or a washer?', kind(way, A) === 'shell' ? 'A shell is $2\\pi$ times radius times height.' : 'A washer is $\\pi$ times the outer radius squared minus the inner radius squared.'], solution: solve(R, way, A), ans: '$V = ' + t0 + ' ' + eqs(volume(R, way, A)) + '$.' }); }
    },
    mistake: function(r){
      for(;;){ var R = region(r, TWO.concat(['dome', 'cubic']), true), A = anAxis(r, R, true), way = R.one ? (R.up.none ? 'level' : 'up') : r.pick(['up', 'level']), k = kind(way, A), S = slips(R, way, A).filter(function(z){ return z.id !== 'h' || z.q.r !== '1'; }), fine = r() < 0.2, z = fine ? null : r.pick(S); if(!fine && !z) continue; var q = parts(R, way, A)[0], N = k === 'shell' ? { r: 'The radius', h: 'The height', lim: 'The limits' } : { R: q.r === '0' ? 'The radius' : 'The radii: measured or placed wrongly', sq: 'The squares', lim: 'The limits' }, id = z ? (z.id === 'r' && k === 'washer' ? 'R' : z.id) : 'none'; N.none = 'Nothing is wrong'; if(k === 'washer') N.R = 'A radius';
        var shown = z ? z.tex : setup(R, way, A), op = Object.keys(N).map(function(i){ return { key: i, t: N[i], why: i === 'none' ? 'One piece does not fit the picture. Compare each with the gold strip.' : i === 'lim' ? 'The strips run from $' + q.v + ' = ' + tn(q.a) + '$ to $' + q.v + ' = ' + tn(q.b) + '$, and that is what it says.' : i === 'h' ? 'The height is $' + tx(q.h || '0', q.v) + '$, and that is what it says.' : i === 'sq' ? 'Each radius is squared by itself, as it should be.' : k === 'shell' ? 'The distance from the strip to the axis is $' + tx(q.r, q.v) + '$, and that is what it says.' : 'The radii are $' + tx(q.R, q.v) + '$ and $' + tx(q.r, q.v) + '$, and that is what it says.' }; });
        return base('mistake', { R: R, A: A, way: way, t: (R[way].a + R[way].b) / 2, wrong: z && z.val, answer: id, options: op, practice: '5', level: 'analyze', diff: 3, text: turned(R, A) + ' A student uses ' + word(way) + ' strips and writes this for $V$. What is wrong? $' + shown + '$', todo: 'Choose, then press Check.', hints: ['Say what the strip sweeps. Then read off its ' + (k === 'shell' ? 'radius and its height' : 'two radii') + ' from the picture.', 'Check the limits: where does the first strip stand, and where the last?'], solution: (z ? [z.why] : ['Every part fits.']).concat(solve(R, way, A).slice(1)), ans: N[id] + '.' }); }
    },
    volume: function(r){
      for(;;){ var R = region(r, TWO.concat(['dome', 'cubic', 'dome', 'cubic']), true), A = anAxis(r, R), way = R.one ? (R.up.none ? 'level' : 'up') : 'up', V = volume(R, way, A), q = over(V); if(!q || q[1] > 420 || q[0] > 4000) continue; var o2 = other(way), two = !R[o2].none, ms = [{ v: V / PI, why: 'The $\\pi$ is missing.' }], free = !R.one; if(kind(way, A) === 'shell' || two) ms.push({ v: V / 2, why: 'That is half of the volume. A shell has $2\\pi r$, not $\\pi r$.' }); ms.push({ v: 2 * V, why: 'That is twice the volume. Each piece already goes all the way around.' });
        [way].concat(two ? [o2] : []).forEach(function(w){ slips(R, w, A).forEach(function(z){ ms.push({ v: z.val, why: z.why }); }); }); var e = function(w){ return Math.abs(volume(R, w, A) - V) < 1e-6; };
        return base('volume', { R: R, A: A, way: way, blank: true, val: V, key: { e: piText(V) }, slips: ms, practice: '2', level: 'apply', diff: A.c === 0 ? 2 : 3, text: turned(R, A) + ' What is the volume?', todo: 'Type it exactly, such as 32pi/5, or with three decimals.', fields: [{ id: 'e', label: '$V =$', size: 180 }], hints: [free ? 'Upright or level strips: both work here. Choose the one whose integral you like better.' : (way === 'up' ? 'Upright' : 'Level') + ' strips have ends you can write down. What do they sweep?', 'With ' + word(way) + ' strips: $V = ' + setup(R, way, A) + '$.'],
          solution: solve(R, way, A).concat('$V = ' + piTex(V) + ' \\approx ' + tn(+V.toFixed(3)) + '$.', two && e(o2) ? 'With ' + word(o2) + ' strips: $' + setup(R, o2, A) + '$. It gives the same number.' : R.one || 'Check the size against the cylinder around the solid.'), ans: '$V = ' + piTex(V) + ' \\approx ' + tn(+V.toFixed(3)) + '$.' }); }
    }
  };
  function eqs(V){ return (over(V) ? '= ' : '\\approx ') + piTex(V); }
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }

  /* ---- typed answers */
  function clean(s){ return String(s).trim().replace(/^\s*[A-Za-z]\s*=\s*/, '').replace(/(\d),(\d)/g, '$1.$2'); }
  function field(p, id, text){ var q = Cas().read(clean(text), { vars: p.v ? [p.v] : [] }); return { ok: q.ok, tex: q.tex, error: q.error }; }
  function check(p, a){
    if(p.options){ if(a == null) return { ok: false, blank: true, why: ['Choose an answer first.'] }; var o = p.options.filter(function(x){ return x.key === a; })[0]; return { ok: a === p.answer, why: [o ? o.why : ''] }; }
    var s = clean(a && a.e || ''), i; if(!s) return { ok: false, blank: true, why: ['Type an answer first.'] };
    if(p.type === 'part'){
      var D = {}, w = p.dom[1] - p.dom[0]; D[p.v] = [p.dom[0] + 0.02 * w, p.dom[1] - 0.02 * w]; var g = Cas().grade({ expr: { answer: p.key.e, vars: [p.v], domain: D, mistakes: p.mistakes.map(function(m){ return { expr: m.expr, why: m.why }; }) } }, s); if(!g.valid) return { ok: false, blank: true, why: [g.error] }; return { ok: g.correct, why: [g.notes[0] || ''] };
    }
    var v = Cas().number(s); if(!isFinite(v)) return { ok: false, blank: true, why: [field(p, 'e', s).error || 'That is not a number.'] }; var tol = Math.max(0.00051, 2e-6 * p.val); if(Math.abs(v - p.val) <= tol) return { ok: true, why: [] };
    for(i = 0; i < p.slips.length; i++) if(Math.abs(p.slips[i].v - v) <= tol) return { ok: false, why: [p.slips[i].why] }; if(Math.abs(v - p.val) < 0.006 * p.val) return { ok: false, why: ['Very close. Type the exact value with pi, or three decimals.'] };
    var b = p.R.box, r0 = p.A.d === 'v' ? Math.max(Math.abs(b[0] - p.A.c), Math.abs(b[1] - p.A.c)) : Math.max(Math.abs(b[2] - p.A.c), Math.abs(b[3] - p.A.c)), cyl = PI * r0 * r0 * (p.A.d === 'v' ? b[3] - b[2] : b[1] - b[0]); if(v > cyl) return { ok: false, why: ['Too large: the solid fits into a cylinder of volume ' + num(cyl, 1) + '.'] }; return { ok: false, why: [v <= 0 ? 'A volume is positive. Check which edge is farther from the axis.' : 'Not this value. Write down the radius and the ' + (kind(p.way, p.A) === 'shell' ? 'height' : 'other radius') + ' first, then the limits.'] };
  }
  M.register('shellsWashersLab', { REG: REG, TYPES: TYPES, FAM: FAM, N: 12, ends: ends, kind: kind, piece: piece, volume: volume, strips: strips, vol1: vol1, sum: sum, parts: parts, setup: setup, pval: pval, over: over, piTex: piTex, piText: piText, axis: axis, axisSay: axisSay, axisTex: axisTex, side: side, other: other, because: because, slips: slips, num: num, swap: swap, generate: generate, check: check, field: field });
})(typeof window !== 'undefined' ? window : globalThis);
