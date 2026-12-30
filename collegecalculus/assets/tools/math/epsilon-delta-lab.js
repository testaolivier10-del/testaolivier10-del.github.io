/* Epsilon-Delta Lab model: CclMath.epsilonDeltaLab (docs/tools-v2-epsilon-delta-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the
   page, the validator (scripts/lib/collegecalculus-tool-checks/epsilon-delta-lab.mjs) and the test run this code.

   A case c = { k, a, L, ... } is a function near a and the number L that is claimed as its limit:
     line   { m: [n, d], b }       f = (n/d) x + b          hole  the same line, written as a fraction with no value at a
     root   { c }                  f = c √x                 square { q }  f = x² + q  (a > 0)
     recip  { c }                  f = c / x   (a > 0)      jump  { m, b, J }  the line, J higher from x = a on
   Each side of a is monotone, so the inputs that work are found exactly, by turning L − ε and L + ε back into inputs.

     f(c, x), lim(c, side)         the value; what f comes close to from the left (−1) or the right (1)
     span(c, eps, side)            [t0, t1]: the distances t from a, on that side, with f strictly inside (L − ε, L + ε); null: none
     reach(c, eps)                 { l, r, max, side }: how far you may go on each side, and the largest δ. max 0: no δ works
     works(c, eps, d)              does this δ keep the promise?     bad(c, eps, d)  [[x0, x1], ...] the inputs that break it
     chain(c, eps, d, brief)       why, in words
     generate(r, type), check(p, answer), field(p, id, text). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.CclMath;
  if(!M) return;
  var E9 = 1e-9;
  function Cas(){ return G.CclCas; }
  function val(m){ return m[0] / m[1]; }
  function num(v, d){ var s = (+(+v).toFixed(d == null ? 3 : d)).toString(); if(/e/.test(s)) s = (+v).toFixed(d == null ? 3 : d); return s === '-0' ? '0' : s.replace('-', '−'); }
  function sgn(b, first){ return b === 0 ? '' : (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)); }
  function gcd(a, b){ return b ? gcd(b, a % b) : Math.abs(a); }
  function frac(n, d){ var g = gcd(n, d) || 1; if(d < 0) g = -g; return [n / g, d / g]; }

  function f(c, x){
    if(c.k === 'line') return val(c.m) * x + c.b; if(c.k === 'hole') return Math.abs(x - c.a) < 1e-13 ? NaN : val(c.m) * x + c.b;
    if(c.k === 'root') return x < 0 ? NaN : c.c * Math.sqrt(x); if(c.k === 'square') return x * x + c.q; if(c.k === 'recip') return x === 0 ? NaN : c.c / x;
    return val(c.m) * x + c.b + (x >= c.a ? c.J : 0);
  }
  function lim(c, side){ if(c.k === 'hole') return val(c.m) * c.a + c.b; if(c.k === 'jump') return val(c.m) * c.a + c.b + (side > 0 ? c.J : 0); return f(c, c.a); }
  function real(c){ return Math.abs(lim(c, -1) - c.L) < E9 && Math.abs(lim(c, 1) - c.L) < E9; } // is L the limit?
  function up(c, side){ var s = c.k === 'recip' ? -c.c : c.m ? val(c.m) : 1; return s * side > 0; } // does f go up as you leave a on this side?
  function inv(c, y, side){ // the input on this side with f = y, or null
    var x; if(c.k === 'root') x = y / c.c < 0 ? null : (y / c.c) * (y / c.c); else if(c.k === 'square') x = y - c.q < 0 ? null : Math.sqrt(y - c.q); else if(c.k === 'recip') x = y / c.c <= 0 ? null : c.c / y; else x = (y - c.b - (c.k === 'jump' && side > 0 ? c.J : 0)) / val(c.m); return x;
  }
  function edge(c, side){ return side < 0 && c.k !== 'line' && c.k !== 'hole' && c.k !== 'jump' ? c.a : Infinity; } // these three are used for x > 0 only
  function span(c, eps, side){
    var u = up(c, side), y0 = lim(c, side), near = u ? c.L - eps : c.L + eps, far = u ? c.L + eps : c.L - eps, s = u ? 1 : -1, t0, t1, x;
    if(s * (y0 - far) > -E9) return null; // it starts at or past the far edge and moves away
    if(s * (y0 - near) > -E9) t0 = 0; else { x = inv(c, near, side); if(x == null) return null; t0 = Math.abs(x - c.a); }
    x = inv(c, far, side); t1 = x == null ? edge(c, side) : Math.min(Math.abs(x - c.a), edge(c, side)); return t0 < t1 ? [t0, t1] : null;
  }
  function reach(c, eps){ var l = span(c, eps, -1), r = span(c, eps, 1), a = l && l[0] === 0 ? l[1] : 0, b = r && r[0] === 0 ? r[1] : 0; return { l: a, r: b, max: Math.min(a, b), side: Math.abs(a - b) < 1e-9 ? 0 : a < b ? -1 : 1 }; }
  function works(c, eps, d){ var m = reach(c, eps).max; return d > 0 && m > 0 && d <= m * (1 + 1e-9) + 1e-12; }
  function bad(c, eps, d){
    var o = []; [-1, 1].forEach(function(s){ var q = span(c, eps, s), add = function(a, b){ b = Math.min(b, d); if(b - a > 1e-9 * Math.max(1, d)) o.push(s < 0 ? [c.a - b, c.a - a] : [c.a + a, c.a + b]); }; if(!q) add(0, d); else { add(0, q[0]); add(q[1], d); } }); return o;
  }

  /* ---- words */
  function mTex(m){ var n = Math.abs(m[0]), s = m[0] < 0 ? '-' : ''; return m[1] === 1 ? s + (n === 1 ? '' : n) : s + '\\frac{' + n + '}{' + m[1] + '}'; }
  function neg(t){ return String(t).replace(/−/g, '-'); }
  function tex(c){
    if(c.k === 'line') return mTex(c.m) + 'x' + neg(sgn(c.b)); if(c.k === 'hole') return c.tex; if(c.k === 'root') return (c.c === 1 ? '' : c.c) + '\\sqrt{x}'; if(c.k === 'square') return 'x^2' + neg(sgn(c.q)); if(c.k === 'recip') return '\\frac{' + c.c + '}{x}'; return 'f(x)';
  }
  function say(c){ // for labels and for a screen reader
    if(c.k === 'line' || c.k === 'jump'){ var m = c.m, h = m[1] === 1 ? (Math.abs(m[0]) === 1 ? '' : num(Math.abs(m[0]))) + 'x' : (Math.abs(m[0]) === 1 ? '' : Math.abs(m[0])) + 'x/' + m[1]; h = (m[0] < 0 ? '−' : '') + h + sgn(c.b); return c.k === 'line' ? h : h + ', and ' + num(c.J) + ' more from x = ' + num(c.a) + ' on'; }
    return c.k === 'hole' ? c.say : c.k === 'root' ? (c.c === 1 ? '' : c.c) + '√x' : c.k === 'square' ? 'x²' + sgn(c.q) : c.c + '/x';
  }
  function limTex(c){ return '$\\lim_{x \\to ' + c.a + '} ' + (c.k === 'line' && c.b || c.k === 'square' && c.q ? '\\left(' + tex(c) + '\\right)' : tex(c)) + ' = ' + neg(num(c.L)) + '$'; }
  function worst(c, eps, d){ // the input that shows the broken promise best, and its output
    var B = bad(c, eps, d), o = null; B.forEach(function(b){ [b[0], b[1]].forEach(function(x){ var s = x < c.a - E9 ? -1 : x > c.a + E9 ? 1 : b[0] < c.a - E9 ? -1 : 1, y = Math.abs(x - c.a) < E9 ? lim(c, s) : f(c, x), e = Math.abs(y - c.L); if(!o || e > o.e + 1e-9) o = { x: x, y: y, e: e, side: s, at: Math.abs(x - c.a) < E9 }; }); }); return o;
  }
  function places(v){ v = Math.abs(v); return v >= 0.1 || v === 0 ? 3 : v >= 0.01 ? 4 : 5; }
  function chain(c, eps, d, brief, step){
    var R = reach(c, eps), n = places(eps), q = num(d, places(d)), e = num(eps, n);
    if(R.max === 0){ var s = R.l === 0 ? -1 : 1, y = lim(c, s); return (brief ? [] : [{ t: 'every gate lets in inputs just ' + (s < 0 ? 'left' : 'right') + ' of ' + num(c.a), role: 'd' }]).concat([{ t: (brief ? 'near ' + num(c.a) + ', ' : '') + 'f(x) stays near ' + num(y) + ', ' + num(Math.abs(y - c.L)) + ' from ' + num(c.L), role: 'no' }, { t: brief ? 'no δ works for this ε' : 'no δ works for ε = ' + e + ': ' + num(c.L) + ' is not the limit', role: 'no' }]); }
    if(!works(c, eps, d)){ var w = worst(c, eps, d); return [{ t: brief ? 'x can be near ' + num(w.x, n) : 'this gate lets in x near ' + num(w.x, n), role: 'd' }, { t: 'f(x) is off by ' + num(w.e, n), role: 'no' }, { t: 'more than ' + e + (brief ? ': it breaks' : ': the promise breaks'), role: 'no' }]; }
    if(step && d + step > R.max + 1e-12 && isFinite(R.max)){ var L = [{ t: (R.side <= 0 ? 'left' : 'right') + ' side leaves at ' + num(R.max, n), role: 'd' }]; if(R.side){ var o = R.side < 0 ? R.r : R.l; if(isFinite(o)) L.push({ t: 'the ' + (R.side < 0 ? 'right' : 'left') + ' could go to ' + num(o, n), role: 'd' }); } else L = [{ t: 'both sides leave at ' + num(R.max, n), role: 'd' }]; return L.concat({ t: brief ? 'largest δ here' : 'the smaller one is the largest δ', role: 'ok' }).map(function(x, i, a){ return a.length === 2 && i === 1 ? { t: 'the largest δ', role: 'ok' } : x; }); }
    return [{ t: 'x within ' + q + ' of ' + num(c.a), role: 'd' }, { t: 'f(x) within ' + e + ' of ' + num(c.L), role: 'e' }, { t: 'promise kept', role: 'ok' }];
  }

  /* ---- Explore: hx, hy the half width and height of the view, eps the first demands, step the gate's step, d0 where it starts */
  function hole(a, m, b){ // (m x² + (b − m a) x − a b)/(x − a) = m x + b away from a
    var B = b - m * a, C = -a * b, top = (m === 1 ? '' : m === -1 ? '-' : m) + 'x^2' + (B ? (B < 0 ? ' - ' : ' + ') + (Math.abs(B) === 1 ? '' : Math.abs(B)) + 'x' : '') + (C ? (C < 0 ? ' - ' : ' + ') + Math.abs(C) : '');
    return { k: 'hole', a: a, L: m * a + b, m: [m, 1], b: b, tex: '\\frac{' + top + '}{x' + neg(sgn(-a)) + '}', say: '(' + top.replace(/\^2/g, '²').replace(/-/g, '−') + ')/(x' + sgn(-a) + ')' };
  }
  var CASES = [
    { id: 'pump', label: 'The pump, 5x − 4', c: { k: 'line', a: 5, L: 21, m: [5, 1], b: -4 }, hx: 1, hy: 5, eps: [2, 1, 0.5], step: 0.01, d0: 0.7 },
    { id: 'root', label: 'Square root', c: { k: 'root', a: 4, L: 2, c: 1 }, hx: 4, hy: 1.15, eps: [0.5, 0.2, 0.1], step: 0.01, d0: 2.6 },
    { id: 'square', label: 'Square', c: { k: 'square', a: 3, L: 9, q: 0 }, hx: 1, hy: 6, eps: [2, 1, 0.5], step: 0.01, d0: 0.7 },
    { id: 'hole', label: 'A hole at 2', c: hole(2, 1, 2), hx: 2, hy: 2, eps: [1, 0.5, 0.2], step: 0.01, d0: 1.5 },
    { id: 'jump', label: 'A jump at 2', c: { k: 'jump', a: 2, L: 3, m: [1, 2], b: 1, J: 1 }, hx: 2, hy: 2.2, eps: [1.5, 0.8, 0.4], step: 0.01, d0: 1.5 },
    { id: 'wrong', label: 'A wrong claim', c: { k: 'line', a: 5, L: 22, m: [5, 1], b: -4 }, hx: 1, hy: 5, eps: [2, 0.8, 0.4], step: 0.01, d0: 0.7 }];
  var LEVELS = 9; // three demands at each of three sizes of the picture: 1, 10 and 100 times
  function demand(C, i){ return { eps: +(C.eps[i % 3] / Math.pow(10, Math.floor(i / 3))).toPrecision(6), z: Math.pow(10, Math.floor(i / 3)) }; }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'graph', label: 'Largest δ from a graph' }, { value: 'algebra', label: 'Largest δ by algebra' }, { value: 'which', label: 'Which δ work?' }, { value: 'fail', label: 'A demand with no answer' }, { value: 'terms', label: 'δ in terms of ε' }, { value: 'proof', label: 'Put the proof in order' }, { value: 'bound', label: 'The square: δ = min(1, ?)' }];
  function base(type, o){ o.type = type; o.topic = 'epsilon-delta'; return o; }
  function slope(r, whole){ var n = r.pick([2, 3, 4, 5, 6, 7, 8, 9]) * (r() < 0.4 ? -1 : 1); if(!whole && r() < 0.3) return r.pick([[1, 2], [1, 3], [2, 3], [3, 2], [1, 4], [3, 4], [5, 2], [-1, 2], [-3, 2], [-2, 3], [-1, 4]]); return [n, 1]; }
  function line(r, whole){ var m = slope(r, whole), a = m[1] * r.nonzero(-6, 6), b = r.int(-9, 9); while(Math.abs(a) > 12) a /= 2; if(a % m[1]) a = m[1]; return { k: 'line', m: m, a: a, b: b, L: val(m) * a + b }; }
  function curve(r, only){
    var k = r.pick(only || ['root', 'square', 'recip', 'square', 'root', 'recip']), a, c; if(k === 'root'){ a = r.pick([1, 4, 9, 16, 25]); c = r.pick([1, 1, 2, 3]); return { k: k, a: a, c: c, L: c * Math.sqrt(a) }; }
    if(k === 'square'){ a = r.int(1, 6); var q = r.pick([0, 0, 1, 2, 3, -1, -2, -4, 5]); return { k: k, a: a, q: q, L: a * a + q }; }
    a = r.int(1, 5); c = a * r.pick([1, 2, 3, 4, 5, 6]); return { k: 'recip', a: a, c: c, L: c / a };
  }
  function epsFor(r, c){ // an error that is small enough for the function, and gives two sides that differ
    var P = c.k === 'root' ? [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 1] : c.k === 'square' ? [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.5, 2, 3] : [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1, 1.5]; for(var i = 0; i < 60; i++){ var e = r.pick(P), R = reach(c, e); if(e < 0.62 * Math.abs(c.L) && isFinite(R.max) && R.max < 0.75 * c.a && Math.abs(R.l - R.r) > 0.02 * R.max) return e; } return P[0];
  }
  function view(c, eps){ var R = reach(c, eps), far = Math.max(isFinite(R.l) ? R.l : 0, isFinite(R.r) ? R.r : 0) || eps, hx = far * 1.75; if(c.k !== 'line' && c.k !== 'hole' && c.k !== 'jump') hx = Math.min(hx, c.a * 0.98 + (c.k === 'root' ? c.a : 0)); return { hx: hx, hy: eps * 2.4 }; }
  function invText(c, eps){ // how the two edges are turned back into inputs
    var lo = c.L - eps, hi = c.L + eps, A = inv(c, lo), B = inv(c, hi), t = '$' + num3(lo) + ' < ' + tex(c) + ' < ' + num3(hi) + '$', x0 = Math.min(A, B), x1 = Math.max(A, B), how = c.k === 'root' ? (c.c === 1 ? 'Square all three parts' : 'Divide by ' + c.c + ', then square') : c.k === 'square' ? (c.q ? (c.q > 0 ? 'Subtract ' : 'Add ') + Math.abs(c.q) + ', then take the root' : 'Take the root') : c.k === 'recip' ? 'Turn each part over and multiply by ' + c.c + ' (the signs turn around)' : 'Solve for $x$'; return ['Outputs that are allowed: ' + t + '.', how + ': $' + num3(x0) + ' < x < ' + num3(x1) + '$.', 'Distances from ' + c.a + ': $' + num3(c.a - x0) + '$ on the left, $' + num3(x1 - c.a) + '$ on the right.'];
  }
  function num3(v){ return neg(num(v, 3)); }
  function slips(c, eps, key){
    var R = reach(c, eps), o = []; if(R.side) o.push({ v: Math.max(R.l, R.r), why: 'That is the distance on the ' + (R.side < 0 ? 'right' : 'left') + '. On the other side the curve has already left the channel.' });
    o.push({ v: eps, why: 'That is ε, the allowed error in the output. δ is a distance in $x$.' }, { v: c.a - R.l, why: 'That is the place where the curve leaves. δ is the distance from there to ' + num(c.a) + '.' }, { v: c.a + R.r, why: 'That is the place where the curve leaves. δ is the distance from there to ' + num(c.a) + '.' }, { v: R.l + R.r, why: 'That is the width from side to side. δ is measured from ' + num(c.a) + ' to one side.' }, { v: (R.l + R.r) / 2, why: 'That is half of the whole width. The two sides are not equal, so take the smaller distance.' });
    if(c.m) o.push({ v: eps * Math.abs(val(c.m)), why: 'You multiplied by the slope. The output error is the slope times the input error, so divide.' }); return o;
  }
  var GEN = {
    graph: function(r){
      for(;;){ var c = curve(r), eps = epsFor(r, c), R = reach(c, eps); if(!isFinite(R.max) || !isFinite(R.l) || !isFinite(R.r) || R.max < 0.05 || Math.abs(R.l - R.r) < 0.03) continue; var x0 = M.round(c.a - R.l, 2), x1 = M.round(c.a + R.r, 2), key = M.round(Math.min(c.a - x0, x1 - c.a), 2); if(x0 < 0.05 || Math.abs(c.a - x0 - (x1 - c.a)) < 0.03) continue;
        return base('graph', { c: c, eps: eps, marks: [x0, x1], keyd: Math.min(R.max, key), key: { d: num(key) }, tol: 0.0051 + 0.002 * key, val: key, slips: slips(c, eps), practice: '3', level: 'apply', diff: 2, text: 'The claim is ' + limTex(c) + ', and the allowed error is $\\varepsilon = ' + eps + '$. The picture shows where the curve leaves the green channel. What is the largest $\\delta$ that works?', todo: 'Type a number.', fields: [{ id: 'd', label: 'Largest $\\delta$', size: 150 }],
          hints: ['Measure from $x = ' + c.a + '$ to each of the two marked places.', 'The gate opens the same distance on both sides. Which side leaves first?'], solution: ['Left: $' + c.a + ' - ' + x0 + ' = ' + num3(c.a - x0) + '$. Right: $' + x1 + ' - ' + c.a + ' = ' + num3(x1 - c.a) + '$.', 'One $\\delta$ has to serve both sides, so take the smaller distance: $\\delta = ' + num3(key) + '$. Every smaller $\\delta$ works too.'], ans: '$\\delta = ' + num3(key) + '$.' }); }
    },
    algebra: function(r){
      for(;;){ var ln = r() < 0.35, c = ln ? line(r) : curve(r), eps = ln ? r.pick([0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.6, 1, 2]) : epsFor(r, c), R = reach(c, eps); if(!isFinite(R.max) || R.max < (exact(R.max) ? 0.0009 : 0.02)) continue; var key = R.max;
        var sol = ln ? ['$|f(x) - ' + br(c.L) + '| = ' + absM(c.m) + '|x ' + minus(c.a) + '|$.', 'This is less than $' + eps + '$ when $|x ' + minus(c.a) + '| < ' + (c.m[1] === 1 ? '\\frac{' + eps + '}{' + Math.abs(c.m[0]) + '}' : eps + ' \\cdot \\frac{' + c.m[1] + '}{' + Math.abs(c.m[0]) + '}') + (exact(key) ? ' = ' : ' \\approx ') + num5(key) + '$.', 'For a line both sides leave at the same distance, so this is the largest $\\delta$.'] : invText(c, eps).concat('The smaller distance is the largest $\\delta$.');
        return base('algebra', { c: c, eps: eps, keyd: key, key: { d: num(key, 5) }, val: key, tol: exact(key) ? 0.0006 * key : Math.max(0.00051, 0.0006 * key), slips: slips(c, eps), practice: '2', level: 'apply', diff: ln ? 1 : 3, text: 'Take ' + limTex(c) + ' and $\\varepsilon = ' + eps + '$. What is the largest $\\delta$ that works?', todo: exact(key) ? 'Type a number.' : 'An exact value or three decimals. sqrt(10) − 3 and 0.2/3 are fine.', fields: [{ id: 'd', label: 'Largest $\\delta$', size: 190 }],
          hints: ln ? ['Work out $|f(x) - L|$ and pull the slope out in front.', 'The error of the output is ' + (c.m[1] === 1 ? Math.abs(c.m[0]) : Math.abs(c.m[0]) + '/' + c.m[1]) + ' times the error of the input.'] : ['Which outputs are allowed? Write them as $L - \\varepsilon < f(x) < L + \\varepsilon$.', 'Solve for $x$ at both ends. Then find the distance from ' + c.a + ' to each end.'], solution: sol, ans: '$\\delta ' + (exact(key) ? '=' : '\\approx') + ' ' + num5(key) + '$.' }); }
    },
    which: function(r){
      for(;;){ var ln = r() < 0.3, c = ln ? line(r) : curve(r), eps = ln ? r.pick([0.1, 0.2, 0.3, 0.5, 1, 2]) : epsFor(r, c), R = reach(c, eps), n = r.pick([0, 1, 1, 2, 2, 3]), o = Math.max(isFinite(R.l) ? R.l : 0, isFinite(R.r) ? R.r : 0); if(!(R.max > 0.02) || !isFinite(R.max)) continue;
        var good = [0.95, 0.6, 0.3, 0.12], over = [o > 1.06 * R.max ? (0.3 * R.max + 0.7 * o) / R.max : 1.12, 1.5, 2.2], D = M.shuffle(r, good.slice(0, 4)).slice(0, n).concat(over.slice(0, 3 - n)).map(function(k){ return M.sig(k * R.max, 2); }).sort(function(a, b){ return b - a; });
        if(new Set(D).size < 3 || D.filter(function(d){ return works(c, eps, d); }).length !== n || D.some(function(d){ return Math.abs(d / R.max - 1) < 0.03; })) continue;
        var T = function(k){ return k === 3 ? 'All three' : k === 0 ? 'None of them' : k === 1 ? 'Only $' + D[2] + '$' : '$' + D[1] + '$ and $' + D[2] + '$, not $' + D[0] + '$'; }, S = D.map(String), op = [0, 1, 2, 3].map(function(k){ return { key: String(k), t: T(k), why: k === n ? '' : k < n ? 'A smaller $\\delta$ also keeps the promise. Test $' + S[3 - n] + '$ again: does the curve leave the channel?' : 'Test $' + S[2 - n] + '$. How far does it let $x$ go, and what is $f(x)$ there?' }; });
        return base('which', { c: c, eps: eps, D: D, keyd: n ? D[3 - n] : R.max, answer: String(n), options: op, practice: '1', level: 'analyze', diff: 2, text: 'Take ' + limTex(c) + ' and $\\varepsilon = ' + eps + '$. Which of these keep the promise: $\\delta = ' + S[0] + '$, $\\delta = ' + S[1] + '$, $\\delta = ' + S[2] + '$?', todo: 'Choose, then press Check.',
          hints: ['Find the largest $\\delta$ first, or test each gate at its two ends.', 'If a $\\delta$ works, every smaller one works as well.'], solution: (ln ? ['The output error is the slope times the input error, so the largest $\\delta$ is $' + num5(R.max) + '$.'] : invText(c, eps).concat('So the largest $\\delta$ is about $' + num3(R.max) + '$.')).concat('Everything up to that number works, and nothing above it.'), ans: T(n) + '.' }); }
    },
    fail: function(r){
      for(;;){ var kind = r.pick(['jump', 'jump', 'wrong', 'wrong', 'mid', 'true', 'hole']), c, g, m, a = r.nonzero(-4, 5), t; m = r.pick([[1, 1], [2, 1], [-1, 1], [-2, 1], [3, 1]]);
        if(kind === 'jump' || kind === 'mid'){ var J = r.pick([1, 2, 3, 4]) * (r() < 0.4 ? -1 : 1); c = { k: 'jump', a: a, m: m, b: r.int(-5, 5), J: J }; c.L = val(m) * a + c.b + (kind === 'mid' ? J / 2 : r() < 0.5 ? J : 0); } else if(kind === 'hole'){ c = hole(a, r.pick([1, 2, -1]), r.int(-4, 5)); if(!c.b || !c.L) continue; } else { c = { k: 'line', a: a, m: m, b: r.int(-6, 6) }; c.L = val(m) * a + c.b + (kind === 'wrong' ? r.pick([0.5, 1, 1.5, 2, -0.5, -1, -2]) : 0); }
        g = Math.max(Math.abs(lim(c, -1) - c.L), Math.abs(lim(c, 1) - c.L)); var es; if(g > 0){ var bigs = [1.5, 2, 3].map(function(k){ return M.round(g * k, 2); }); es = [M.round(g * r.pick([0.2, 0.4, 0.5, 0.8]), 2)].concat(bigs.slice(0, 2)); } else es = r.pick([[0.01, 0.1, 1], [0.001, 0.05, 0.5], [0.02, 0.2, 2], [0.005, 0.25, 1.5]]).slice();
        if(es.filter(function(e){ return reach(c, e).max === 0; }).length !== (g > 0 ? 1 : 0)) continue; es.sort(function(x, y){ return y - x; });
        var op = es.map(function(e, i){ var R = reach(c, e); return { key: 'e' + i, t: '$\\varepsilon = ' + e + '$', why: 'This one has an answer: $\\delta = ' + num5(Math.min(R.max, 1000)) + '$ keeps the curve in the channel.' }; }).concat({ key: 'all', t: 'Each of them can be answered', why: 'Compare what $f(x)$ comes close to on each side of $' + a + '$ with $' + num3(c.L) + '$. Is there a gap?' }), ans = g > 0 ? 'e' + es.findIndex(function(e){ return reach(c, e).max === 0; }) : 'all', bade = g > 0 ? es[+ans.slice(1)] : es[es.length - 1], L = lim(c, -1), Rr = lim(c, 1);
        if(g === 0) op.slice(0, 3).forEach(function(o){ o.why = 'The curve comes as close to $' + num3(c.L) + '$ as you like, so a small enough gate answers this one too.'; });
        t = c.k === 'jump' ? 'The curve jumps at $x = ' + a + '$: it comes close to $' + num3(L) + '$ from the left and to $' + num3(Rr) + '$ from the right.' : c.k === 'hole' ? 'Take $f(x) = ' + tex(c) + '$, which has no value at $x = ' + a + '$.' : 'Take $f(x) = ' + tex(c) + '$ near $x = ' + a + '$.';
        return base('fail', { c: c, eps: null, showEps: bade, keyd: g > 0 ? 0.4 : Math.min(1.4, reach(c, bade).max), answer: ans, options: op, practice: '1', level: 'analyze', diff: c.k === 'line' && !g ? 1 : 3, text: t + ' Someone claims that the limit is $' + num3(c.L) + '$. Which allowed error has no $\\delta$ at all?', todo: 'Choose, then press Check.',
          hints: ['What does $f(x)$ come close to as $x$ comes close to $' + a + '$? Look at both sides.', g > 0 ? 'Close to $' + a + '$, some outputs stay about $' + num3(g) + '$ away from $' + num3(c.L) + '$.' : 'Close to $' + a + '$, how far are the outputs from $' + num3(c.L) + '$?'],
          solution: g > 0 ? ['Close to $x = ' + a + '$ ' + (Math.abs(L - Rr) < E9 ? 'the outputs come close to $' + num3(L) + '$' : 'the outputs on the ' + (Math.abs(L - c.L) > Math.abs(Rr - c.L) - E9 ? 'left come close to $' + num3(L) : 'right come close to $' + num3(Rr)) + '$') + '. That is $' + num3(g) + '$ away from $' + num3(c.L) + '$.', 'With $\\varepsilon = ' + bade + '$ the channel does not reach them, and every gate lets them in. So no $\\delta$ works, and $' + num3(c.L) + '$ is not the limit.'] : ['Both sides come close to $' + num3(c.L) + '$, so the claim is right.', (c.k === 'hole' ? 'The missing value at $' + a + '$ does not matter: the definition never looks at $x = ' + a + '$. ' : '') + 'For every $\\varepsilon$ the choice $\\delta = ' + deltaTex(c.m) + '$ works.'], ans: g > 0 ? '$\\varepsilon = ' + bade + '$.' : 'Each of them can be answered.' }); }
    },
    terms: function(r){
      var h = r() < 0.25, c; do { c = h ? hole(r.nonzero(-5, 6), r.pick([1, 2, 3, 4, -2, -3]), r.nonzero(-6, 6)) : line(r); } while(h && !c.L); var n = Math.abs(c.m[0]), d = c.m[1], eps = n > d ? 1 : 0.5;
      return base('terms', { c: c, eps: eps, letters: true, keyd: reach(c, eps).max, key: { d: d === 1 ? n === 1 ? 'ε' : 'ε/' + n : (d === 1 ? '' : d) + 'ε' + (n === 1 ? '' : '/' + n) }, practice: '2', level: 'apply', diff: h ? 3 : 2, text: 'Which $\\delta$ answers every $\\varepsilon > 0$ for ' + limTex(c) + '?', todo: 'Type it in terms of $\\varepsilon$. The letter e counts as $\\varepsilon$.', fields: [{ id: 'd', label: '$\\delta =$', keys: ['ε'], size: 170 }],
        hints: [h ? 'Away from $x = ' + c.a + '$ the fraction is equal to $' + (Math.abs(c.m[0]) === 1 ? (c.m[0] < 0 ? '-' : '') : c.m[0]) + 'x' + neg(sgn(c.b)) + '$.' : 'Work out $|f(x) - ' + br(c.L) + '|$ and pull the slope out in front.', '$|f(x) - L| = ' + absM(c.m) + '|x ' + minus(c.a) + '|$. When is this less than $\\varepsilon$?'], solution: ['$|f(x) - ' + br(c.L) + '| = ' + absM(c.m) + '|x ' + minus(c.a) + '|$' + (h ? ' for every $x \\ne ' + c.a + '$' : '') + '.', 'This is less than $\\varepsilon$ exactly when $|x ' + minus(c.a) + '| < ' + deltaTex(c.m) + '$.', 'So $\\delta = ' + deltaTex(c.m) + '$. Any smaller positive choice is right too.'], ans: '$\\delta = ' + deltaTex(c.m) + '$.' });
    },
    proof: function(r){
      var sq = r() < 0.25, c, dt, L, w, eps = 1; if(sq){ c = curve(r, ['square']); var B = 2 * c.a + 1; dt = '\\min\\left(1, \\dfrac{\\varepsilon}{' + B + '}\\right)';
        L = [['e', 'Let $\\varepsilon > 0$.'], ['d', 'Choose $\\delta = ' + dt + '$.'], ['x', 'Suppose $0 < |x - ' + c.a + '| < \\delta$.'], ['b', 'Since $\\delta \\le 1$, $x$ is within 1 of $' + c.a + '$, so $|x + ' + c.a + '| < ' + B + '$.'], ['f', 'So $|f(x) - ' + br(c.L) + '| = |x + ' + c.a + '|\\,|x - ' + c.a + '| < ' + B + ' \\cdot \\dfrac{\\varepsilon}{' + B + '} = \\varepsilon$.']];
        w = r.pick([['w', 'Choose $\\delta = \\min(1, ' + B + '\\varepsilon)$.'], ['w', 'Choose $\\delta = \\dfrac{\\varepsilon}{|x + ' + c.a + '|}$.'], ['w', 'Let $\\delta > 0$ be any number.']]);
      } else { do { c = line(r); } while(Math.abs(val(c.m)) === 1); dt = deltaTex(c.m); L = [['e', 'Let $\\varepsilon > 0$.'], ['d', 'Choose $\\delta = ' + dt + '$.'], ['x', 'Suppose $0 < |x ' + minus(c.a) + '| < \\delta$.'], ['f', 'Then $|f(x) - ' + br(c.L) + '| = ' + absM(c.m) + '|x ' + minus(c.a) + '| < ' + absM(c.m) + '\\,\\delta$.'], ['z', 'And $' + absM(c.m) + '\\,\\delta = \\varepsilon$, so $|f(x) - ' + br(c.L) + '| < \\varepsilon$.']];
        w = r.pick([['w', 'Choose $\\delta = ' + absM(c.m) + '\\,\\varepsilon$.'], ['w', 'Let $\\delta > 0$ be any number.'], ['w', 'Choose $\\varepsilon = ' + absM(c.m) + '\\,\\delta$.'], ['w', 'Suppose $|f(x) - ' + br(c.L) + '| < \\varepsilon$.']]); }
      var all = M.shuffle(r, L.concat([w])); if(all[0][0] === 'e' && all[1][0] === 'd') all.reverse(); return base('proof', { c: c, eps: eps, letters: true, sq: sq, keyd: Math.min(sq ? 1 / (2 * c.a + 1) : reach(c, eps).max, reach(c, eps).max), lines: all.map(function(x){ return { key: x[0], t: x[1] }; }), order: L.map(function(x){ return x[0]; }), wrong: w[1], practice: '5', level: 'analyze', diff: sq ? 3 : 2, text: 'The claim ' + limTex(c) + ' is true. Put its proof in order. One line does not belong.', todo: 'Tap five lines in order. Tap a line again to take it out.',
        hints: ['The proof starts with the demand. The person who asks speaks first.', '$\\delta$ has to be named before $x$ comes in, and it may use $\\varepsilon$ but not $x$.'], solution: ['The demand comes first: $\\varepsilon$ is given to you, and you may not choose it.', 'Then you answer with $\\delta$, made from $\\varepsilon$ alone.', 'Only then $x$ comes in, and the last lines show that the promise holds.'], ans: 'The five lines, in this order.' });
    },
    bound: function(r){
      var c = curve(r, ['square']), k = r.pick([1, 1, 1, 0.5, 2]), a, B, ask = r() < 0.4 ? 'M' : 'd', kt = k === 0.5 ? '\\frac{1}{2}' : String(k); if(k >= c.a){ c.a = k + r.int(1, 5); c.L = c.a * c.a + c.q; } a = c.a; B = 2 * a + k; var eps = 1, fa = '|x + ' + a + '|\\,|x - ' + a + '|';
      return base('bound', { c: c, eps: eps, letters: true, cap: k, ask: ask, B: B, keyd: Math.min(k, eps / B), key: { d: ask === 'M' ? num(B) : B % 1 ? '2ε/' + 2 * B : 'ε/' + B }, practice: ask === 'M' ? '2' : '5', level: 'analyze', diff: 3, text: ask === 'M' ? 'For ' + limTex(c) + ' the error is $' + fa + '$. You decide that $\\delta$ is at most $' + kt + '$. What is the smallest number $M$ with $|x + ' + a + '| < M$?' : 'For ' + limTex(c) + ' you decide that $\\delta$ is at most $' + kt + '$. What goes in the empty place, so that $\\delta = \\min\\left(' + kt + ', \\;?\\right)$ answers every $\\varepsilon$?', todo: ask === 'M' ? 'Type a number.' : 'Type it in terms of $\\varepsilon$. The letter e counts as $\\varepsilon$.', fields: [ask === 'M' ? { id: 'd', label: '$M =$', size: 130 } : { id: 'd', label: '$? =$', keys: ['ε'], size: 170 }],
        hints: ['If $|x - ' + a + '| < ' + kt + '$, then $x$ is between $' + (a - k) + '$ and $' + (a + k) + '$.', ask === 'M' ? 'Where in this range is $x + ' + a + '$ largest?' : 'Then $|x + ' + a + '| < ' + B + '$, so the error is less than $' + B + '\\,|x - ' + a + '|$.'], solution: ['$|f(x) - ' + br(c.L) + '| = |x^2 - ' + a * a + '| = ' + fa + '$.', 'With $|x - ' + a + '| < ' + kt + '$, $x$ is between $' + (a - k) + '$ and $' + (a + k) + '$. So $|x + ' + a + '| < ' + B + '$.', 'The error is less than $' + B + '\\,|x - ' + a + '|$. That is below $\\varepsilon$ when $|x - ' + a + '| < \\frac{\\varepsilon}{' + B + '}$, so $\\delta = \\min\\left(' + kt + ', \\dfrac{\\varepsilon}{' + B + '}\\right)$.'], ans: ask === 'M' ? '$M = ' + B + '$.' : '$\\delta = \\min\\left(' + kt + ', \\dfrac{\\varepsilon}{' + B + '}\\right)$.' });
    }
  };
  function exact(v){ return Math.abs(v - +v.toFixed(4)) < 1e-10; }
  function num5(v){ return neg(num(v, exact(v) ? 4 : v < 0.01 ? 5 : v < 0.1 ? 4 : 3)); }
  function br(L){ return L < 0 ? '(' + num3(L) + ')' : num3(L); }
  function minus(a){ return a < 0 ? '+ ' + -a : '- ' + a; }
  function absM(m){ var n = Math.abs(m[0]); return m[1] === 1 ? (n === 1 ? '' : String(n)) : '\\dfrac{' + n + '}{' + m[1] + '}'; }
  function deltaTex(m){ var n = Math.abs(m[0]), t = (m[1] === 1 ? '' : m[1]) + '\\varepsilon'; return n === 1 ? t : '\\dfrac{' + t + '}{' + n + '}'; }
  function generate(r, type){ var t = type || r.pick(['graph', 'algebra', 'which', 'fail', 'terms', 'proof', 'bound']); return GEN[t](r); }

  /* ---- typed answers */
  function usesEps(p){ return p.type === 'terms' || p.type === 'bound' && p.ask === 'd'; }
  function clean(s){ return String(s).trim().replace(/^\s*(δ|delta|d|m|\?)\s*[=≤<]\s*/i, '').replace(/(\d),(\d)/g, '$1.$2').replace(/−/g, '-'); }
  function eps(s){ return s.replace(/ε|ϵ|epsilon|\beps\b/gi, 'E').replace(/(^|[^A-Za-z])e(?![A-Za-z])/g, '$1E'); }
  function read(p, id, text){ // -> { ok, tex, error, g(eps) }
    var s = clean(text), C = Cas(), E = usesEps(p), m, out; if(E){ s = eps(s); m = /^min\s*\((.*)\)$/i.exec(s); if(m){ var cut = split(m[1]); if(cut){ var A = C.read(cut[0], { vars: ['E'] }), B = C.read(cut[1], { vars: ['E'] }); if(!A.ok || !B.ok) return { ok: false, error: friendly((A.ok ? B : A).error) }; var fa = C.compile(A.tree), fb = C.compile(B.tree); return { ok: true, tex: '\\min\\left(' + eTex(A.tex) + ', ' + eTex(B.tex) + '\\right)', g: function(e){ return Math.min(fa({ E: e }), fb({ E: e })); } }; } } }
    out = C.read(s, { vars: E ? ['E'] : [] }); if(!out.ok) return { ok: false, error: friendly(out.error) }; var fn = C.compile(out.tree); return { ok: true, tex: E ? eTex(out.tex) : out.tex, g: function(e){ return fn({ E: e }); } };
  }
  function split(s){ var d = 0; for(var i = 0; i < s.length; i++){ var c = s.charAt(i); if(c === '(') d++; else if(c === ')') d--; else if((c === ',' || c === ';') && !d) return [s.slice(0, i), s.slice(i + 1)]; } return null; }
  function eTex(t){ return t.replace(/E/g, '\\varepsilon '); }
  function friendly(t){ return String(t).replace(/Use E\./, 'Use ε.').replace(/"E"/g, 'ε'); }
  /* Does δ = min(cap, g(ε)) answer every ε? Tried on a dense grid and close to the place where the cap takes over. */
  function answers(c, g, cap){
    var i, e, d, R, list = []; for(i = 0; i <= 240; i++) list.push(Math.pow(10, -5 + i / 30)); if(cap){ var B = (2 * c.a + cap) * cap; for(i = 0; i <= 200; i++) list.push(B * (0.8 + i * 0.001)); }
    for(i = 0; i < list.length; i++){ e = list[i]; d = g(e); if(cap) d = Math.min(cap, d); if(!(d > 0) || !isFinite(d)) return { ok: false, eps: e, d: d, none: true }; R = reach(c, e).max; if(d > R * (1 + 1e-9)) return { ok: false, eps: e, d: d }; } return { ok: true };
  }
  function check(p, a){
    if(p.options){ if(a == null) return { ok: false, blank: true, why: ['Choose an answer first.'] }; var o = p.options.filter(function(x){ return x.key === a; })[0]; return { ok: a === p.answer, why: [o ? o.why : ''] }; }
    if(p.lines) return checkOrder(p, a || []);
    var t = a && a.d; if(!String(t == null ? '' : t).trim()) return { ok: false, blank: true, why: ['Type an answer first.'] }; var q = read(p, 'd', t); if(!q.ok) return { ok: false, blank: true, why: [q.error] };
    if(usesEps(p)) return checkEps(p, q);
    var v = q.g(1); if(!isFinite(v)) return { ok: false, blank: true, why: ['That is not a number.'] };
    if(p.type === 'bound'){ if(Math.abs(v - p.B) < 1e-9) return { ok: true, why: [] }; if(v > p.B) return { ok: false, why: ['That is a true bound, but not the smallest one. How large can $x$ be?'] }; return { ok: false, why: [Math.abs(v - 2 * p.c.a) < 1e-9 ? 'That is $|x + ' + p.c.a + '|$ at $x = ' + p.c.a + '$ itself. $x$ may be up to $' + p.cap + '$ larger.' : Math.abs(v - p.c.a - p.cap) < 1e-9 ? 'That is the largest $x$. The factor is $x + ' + p.c.a + '$.' : 'Some $x$ in the range make $|x + ' + p.c.a + '|$ larger than that.'] }; }
    if(Math.abs(v - p.val) <= p.tol) return { ok: true, why: [], v: v }; var hit = p.slips.filter(function(s){ return isFinite(s.v) && Math.abs(s.v - v) <= Math.max(1e-6, p.tol); })[0]; if(hit && Math.abs(hit.v - p.val) > 2 * p.tol) return { ok: false, why: [hit.why], v: v };
    if(v <= 0) return { ok: false, why: ['$\\delta$ is a distance, so it is positive.'], v: v }; if(Math.abs(v - p.val) < 0.02 * p.val) return { ok: false, why: ['Close. Give one more decimal, or type the exact value.'], v: v };
    return { ok: false, why: [v < p.val ? 'This $\\delta$ works, but it is not the largest. There is still room on both sides.' : 'This gate is too wide. Look where the curve leaves the channel.'], v: v };
  }
  function checkEps(p, q){
    var c = p.c, cap = p.type === 'bound' ? p.cap : 0, z = answers(c, q.g, cap), s = cap ? 1 / p.B : 1 / Math.abs(val(c.m)); if(z.ok){ var same = Math.abs(q.g(0.01) / (0.01 * s) - 1) < 1e-6; return { ok: true, why: [], note: same ? '' : 'Your $\\delta$ is smaller than it has to be. That is fine: any smaller $\\delta$ also keeps the promise.' }; }
    if(z.none) return { ok: false, why: ['$\\delta$ has to be a positive number for every $\\varepsilon$.'] }; var flat = Math.abs(q.g(0.01) - q.g(1)) < 1e-12; if(flat) return { ok: false, why: ['This $\\delta$ is one fixed number. A smaller $\\varepsilon$ needs a smaller $\\delta$, so it has to depend on $\\varepsilon$.'] };
    if(!cap && Math.abs(q.g(1) * s - 1) < 1e-6) return { ok: false, why: ['You multiplied by the slope. The output error is the slope times the input error, so divide.'] };
    if(cap && Math.abs(q.g(1) * 2 * c.a - 1) < 1e-6) return { ok: false, why: ['$|x + ' + c.a + '|$ can be larger than $' + 2 * c.a + '$: $x$ may go up to $' + (c.a + cap) + '$.'] };
    var d = cap ? Math.min(cap, z.d) : z.d, w = worst(c, z.eps, d); return { ok: false, why: ['Try $\\varepsilon = ' + num5s(z.eps) + '$. Your $\\delta$ is then $' + num5s(d) + '$, and that gate lets the error go up to $' + num5s(w ? w.e : NaN) + '$.'], eps: z.eps };
  }
  function num5s(v){ return neg(M.fmt(v, 3)).replace(/e\+?(-?\d+)/, ' \\times 10^{$1}'); }
  function checkOrder(p, a){
    if(!a.length) return { ok: false, blank: true, why: ['Tap the lines in order first.'] }; var i, k = a.indexOf('w'); if(a.join() === p.order.join()) return { ok: true, why: [] };
    if(k >= 0) return { ok: false, why: [/any number/.test(p.wrong) ? '$\\delta$ is not any number. You choose it, to fit the $\\varepsilon$ you were given.' : /Choose \$\\varepsilon/.test(p.wrong) ? '$\\varepsilon$ is not yours to choose. It is the demand, and it comes first.' : /Suppose/.test(p.wrong) ? 'That is what the proof has to show. You may not suppose it.' : /\|x/.test(p.wrong) ? '$\\delta$ may not contain $x$. It is named before $x$ comes in.' : 'One of your lines names a $\\delta$ that is too large. Divide, do not multiply.'] };
    for(i = 0; i < a.length; i++) if(a[i] !== p.order[i]) break; if(i === a.length) return { ok: false, why: ['Right so far. ' + (p.order.length - i === 1 ? 'One line is' : p.order.length - i + ' lines are') + ' still missing.'] };
    return { ok: false, why: [p.order[i] === 'e' ? 'The demand comes first. Before you know $\\varepsilon$ you cannot answer it.' : p.order[i] === 'd' ? 'Line ' + (i + 1) + ': name your $\\delta$ before you talk about $x$.' : p.order[i] === 'x' ? 'Line ' + (i + 1) + ': first say which $x$ you look at.' : 'Line ' + (i + 1) + ' uses something that has not been said yet.'] };
  }
  M.register('epsilonDeltaLab', { CASES: CASES, LEVELS: LEVELS, TYPES: TYPES, demand: demand, f: f, lim: lim, real: real, span: span, reach: reach, works: works, bad: bad, worst: worst, chain: chain, view: view, tex: tex, say: say, limTex: limTex, num: num, places: places, hole: hole, generate: generate, check: check, field: read, answers: answers });
})(typeof window !== 'undefined' ? window : globalThis);
