/* Polynomials and rationals model: ApPrecalcMath.polyRational (docs/apprecalc-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (docs/apprecalc-briefs/t2.md): no other tool edits this
   file, and this tool edits no shared file. Pure functions, no DOM, so the
   validator (scripts/lib/apprecalc-tool-checks/poly-rational.mjs) and the test
   (scripts/test/apprecalc-tool-poly-rational.test.mjs) run exactly this code.

   A function is built from its factored form:
     spec = { a, factors: [{ r, m, where }] }
       a       the leading coefficient (the constant in front)
       r       where the factor (x - r) is zero
       m       its multiplicity (1 to 3)
       where   'num' (a zero), 'den' (in the denominator) or 'hole' (the same
               factor once on top and once below, so it cancels)
   Factors at the same r are combined, so (x - 1)^2 over (x - 1) is a hole
   on the x-axis and (x - 1) over (x - 1)^2 is an asymptote.

     fn(spec)        f(x) as written: undefined (NaN) where a denominator is 0
     simple(spec)    f after canceling: defined at a hole
     analyze(spec)   { degN, degD, zeros, holes, vas, end, yint, signs, slant }
     tex(spec)       the factored formula; expanded(spec) the standard forms
     sentences       zeroText, vaText, holeText, endText (TeX between $)
     PRESETS         starting functions for Explore
     KINDS, generate(rng, ctx, type) -> a "Test yourself" problem
   Text holds TeX between dollar signs; the page renders it (ApPrecalcTex). */
(function(G){
  'use strict';
  var M = G.ApPrecalcMath;
  if(!M) return;
  /* The slant step prints "y =" before its box, but a student may type the whole line ("y = 2x + 1"): a leading "y ="
     is read away when y is not one of the step's variables (only this tool's page loads this model). */
  (function(){
    if(M._prLhs) return; M._prLhs = true;
    var cut = function(s, vars){ s = String(s == null ? '' : s); return (vars || ['x']).indexOf('y') < 0 ? s.replace(/^\s*y\s*=\s*(?=\S)/, '') : s; };
    if(M.read){ var rd = M.read; M.read = function(s, o){ return rd.call(M, cut(s, o && o.vars), o); }; }
    if(M.fn){ var fn0 = M.fn; M.fn = function(s, v){ return fn0.call(M, cut(s, v), v); }; }
    if(M.diagnoseExpr){ var dg = M.diagnoseExpr; M.diagnoseExpr = function(c, t){ return dg.call(M, c, cut(t, c && c.expr && c.expr.vars)); }; }
  })();

  function sgn(v){ return v > 0 ? 1 : v < 0 ? -1 : 0; }
  function clone(spec){ return { a: spec.a, factors: (spec.factors || []).map(function(f){ return { r: f.r, m: f.m || 1, where: f.where || 'num' }; }) }; }

  /* ------------------------------------------------ numbers as TeX */
  // n: a number as TeX (halves stay decimals: 1.5).
  function n(v){ v = Math.abs(v) < 1e-12 ? 0 : v; var s = String(+v.toFixed(6)); return s; }
  // A rational value as an exact fraction when it is one (denominator up to 400).
  function ratio(v){
    if(!isFinite(v)) return null;
    for(var q = 1; q <= 400; q++){ var p = Math.round(v * q); if(Math.abs(p / q - v) < 1e-9){ var g = gcd(Math.abs(p), q); return [p / g, q / g]; } }
    return null;
  }
  function gcd(a, b){ while(b){ var t = a % b; a = b; b = t; } return a || 1; }
  function frac(v){
    var r = ratio(v);
    if(!r) return M.fixed(v, 3);
    if(r[1] === 1) return String(r[0]);
    return (r[0] < 0 ? '-' : '') + '\\frac{' + Math.abs(r[0]) + '}{' + r[1] + '}';
  }
  // The same value as a student types it (3/4, -2).
  function typed(v){ var r = ratio(v); return !r ? M.fixed(v, 3) : r[1] === 1 ? String(r[0]) : r[0] + '/' + r[1]; }
  function lin(r){ return r === 0 ? 'x' : r > 0 ? '(x - ' + n(r) + ')' : '(x + ' + n(-r) + ')'; }
  function pw(base, m){ return m > 1 ? (base === 'x' ? 'x' : base) + '^{' + m + '}' : base; }
  function lead(a){ return a === 1 ? '' : a === -1 ? '-' : n(a); }
  function coefTex(a, rest){ return a === 1 ? rest : a === -1 ? '-' + rest : n(a) + rest; }
  // a numerator or denominator: one bare factor loses its brackets, (x - 2) -> x - 2
  function part(list){ return list.length === 1 && /^\([^()]*\)$/.test(list[0]) ? list[0].slice(1, -1) : list.join(''); }
  function fracTex(top, bot){ return '\\frac{' + part(top) + '}{' + part(bot) + '}'; }
  function infTex(s){ return s > 0 ? '\\infty' : '-\\infty'; }
  function to(p, side){ return n(p) + (side ? '^{' + side + '}' : ''); }
  function limTex(at, val, name){ return '\\lim_{x \\to ' + at + '} ' + (name || 'f') + '(x) = ' + val; }

  /* ------------------------------------------------ the function */
  // Factors combined by location: { r, n (power on top), d (power below) }.
  function agg(spec){
    var by = {};
    (spec.factors || []).forEach(function(f){
      var k = String(f.r), e = by[k] || (by[k] = { r: f.r, n: 0, d: 0 });
      if(f.where === 'hole'){ e.n += 1; e.d += 1; }
      else if(f.where === 'den') e.d += f.m || 1;
      else e.n += f.m || 1;
    });
    return Object.keys(by).map(function(k){ return by[k]; }).sort(function(p, q){ return p.r - q.r; });
  }
  function fn(spec){
    var A = agg(spec), a = spec.a;
    return function(x){
      var v = a;
      for(var i = 0; i < A.length; i++){
        var t = x - A[i].r;
        if(A[i].d && t === 0) return NaN;
        v *= Math.pow(t, A[i].n - A[i].d);
      }
      return v;
    };
  }
  function simple(spec){
    var A = agg(spec), a = spec.a;
    return function(x){
      var v = a;
      for(var i = 0; i < A.length; i++){
        var net = A[i].n - A[i].d, t = x - A[i].r;
        if(net < 0 && t === 0) return NaN;
        v *= net === 0 ? 1 : Math.pow(t, net);
      }
      return v;
    };
  }

  /* Polynomials as coefficient lists, lowest power first. */
  function polyMul(p, q){ var out = []; for(var i = 0; i < p.length + q.length - 1; i++) out.push(0); p.forEach(function(a, i){ q.forEach(function(b, j){ out[i + j] += a * b; }); }); return out; }
  function expand(A, key, lead){
    var p = [lead];
    A.forEach(function(e){ for(var k = 0; k < e[key]; k++) p = polyMul(p, [-e.r, 1]); });
    return p.map(function(c){ return Math.abs(c) < 1e-12 ? 0 : +c.toFixed(9); });
  }
  // Long division: { q, r } with deg r < deg d.
  function polyDiv(num, den){
    var r = num.slice(), dd = den.length - 1, q = [];
    for(var i = 0; i <= r.length - 1 - dd; i++) q.push(0);
    for(var k = r.length - 1; k >= dd; k--){
      var c = r[k] / den[dd]; q[k - dd] = c;
      for(var j = 0; j <= dd; j++) r[k - dd + j] -= c * den[j];
    }
    return { q: q, r: r.slice(0, Math.max(1, dd)) };
  }
  function polyTex(c, v){
    v = v || 'x';
    var parts = [];
    for(var k = c.length - 1; k >= 0; k--){
      var a = c[k]; if(Math.abs(a) < 1e-12) continue;
      var mag = Math.abs(a), body = k === 0 ? n(mag) : (mag === 1 ? '' : n(mag)) + (k === 1 ? v : v + '^{' + k + '}');
      parts.push((parts.length ? (a < 0 ? ' - ' : ' + ') : (a < 0 ? '-' : '')) + body);
    }
    return parts.length ? parts.join('') : '0';
  }

  /* A simple test value inside (lo, hi): an integer if one fits, else a half,
     never at a hole. */
  function testPt(lo, hi, holes){
    var bad = function(v){ return holes.some(function(h){ return Math.abs(h.x - v) < 1e-9; }); }, c = [], v;
    if(!isFinite(lo) && !isFinite(hi)) c = [0, 1, -1, 2];
    else if(!isFinite(lo)) c = [hi - 1, hi - 2, hi - 0.5];
    else if(!isFinite(hi)) c = [lo + 1, lo + 2, lo + 0.5];
    else { for(v = Math.ceil(lo + 1e-9); v < hi - 1e-9; v++) c.push(v); c.sort(function(p, q){ return Math.abs(p - (lo + hi) / 2) - Math.abs(q - (lo + hi) / 2); }); c.push((lo + hi) / 2, lo + (hi - lo) / 4); }
    for(var i = 0; i < c.length; i++) if(!bad(c[i])) return c[i];
    return isFinite(lo) && isFinite(hi) ? lo + (hi - lo) * 0.37 : c[0] + 0.25;
  }
  function analyze(spec){
    var A = agg(spec), a = spec.a, s = simple(spec);
    var degN = 0, degD = 0;
    A.forEach(function(e){ degN += e.n; degD += e.d; });
    var zeros = [], holes = [], vas = [];
    A.forEach(function(e){
      var net = e.n - e.d;
      if(e.d === 0 && net > 0) zeros.push({ x: e.r, m: net, cross: net % 2 === 1 });
      else if(e.d > 0 && net >= 0) holes.push({ x: e.r, y: s(e.r), onAxis: net > 0 });
      else if(net < 0){
        // the sign of every other factor at x = r, then (x - r)^-k on each side
        var k = -net, rest = sgn(a);
        A.forEach(function(o){ var nt = o.n - o.d; if(o === e || !nt) return; if(e.r - o.r < 0 && Math.abs(nt) % 2 === 1) rest = -rest; });
        vas.push({ x: e.r, k: k, right: rest, left: k % 2 === 1 ? -rest : rest });
      }
    });
    var d = degN - degD, end;
    if(d > 0){
      var rt = sgn(a), lf = d % 2 === 1 ? -rt : rt;
      end = { kind: d === 1 && A.some(function(e){ return e.n < e.d; }) ? 'slant' : 'grow', d: d, left: lf * Infinity, right: rt * Infinity };
    } else end = { kind: 'ha', d: d, ha: d === 0 ? a : 0, left: d === 0 ? a : 0, right: d === 0 ? a : 0 };
    var slant = null;
    if(end.kind === 'slant'){ var qd = polyDiv(expand(A, 'n', a), expand(A, 'd', 1)); slant = { m: qd.q[1], b: qd.q[0] }; }
    // the sign chart: cut at every zero and asymptote; a hole does not change the sign
    var cuts = zeros.map(function(z){ return z.x; }).concat(vas.map(function(v){ return v.x; })).sort(function(p, q){ return p - q; });
    var edges = [-Infinity].concat(cuts, [Infinity]), signs = [];
    for(var i = 0; i < edges.length - 1; i++){
      var lo = edges[i], hi = edges[i + 1], mid = testPt(lo, hi, holes);
      signs.push({ a: lo, b: hi, s: sgn(s(mid)), at: mid });
    }
    var inDom = !A.some(function(e){ return e.d > 0 && e.r === 0; });
    return { degN: degN, degD: degD, d: d, zeros: zeros, holes: holes, vas: vas, end: end, slant: slant, signs: signs,
      yint: inDom ? s(0) : null, rational: degD > 0, numC: expand(A, 'n', a), denC: expand(A, 'd', 1) };
  }

  /* ------------------------------------------------ formulas */
  function tex(spec, name){
    var top = [], bot = [];
    // as written: each factor once, the canceling one on both lines
    (spec.factors || []).slice().sort(function(p, q){ return p.r - q.r; }).forEach(function(f){
      if(f.where === 'hole'){ top.push(lin(f.r)); bot.push(lin(f.r)); }
      else (f.where === 'den' ? bot : top).push(pw(lin(f.r), f.m || 1));
    });
    var lhs = (name || 'f') + '(x) = ', T = top.length ? top.join('') : '1';
    if(!bot.length) return lhs + (top.length ? coefTex(spec.a, T) : n(spec.a));
    return lhs + lead(spec.a) + fracTex(top.length ? top : ['1'], bot);
  }
  function expanded(spec, name){
    var R = analyze(spec), lhs = (name || 'f') + '(x) = ';
    if(!R.rational) return lhs + polyTex(R.numC);
    return lhs + '\\frac{' + polyTex(R.numC) + '}{' + polyTex(R.denC) + '}';
  }

  /* ------------------------------------------------ sentences */
  function ordinal(m){ return m === 1 ? 'multiplicity 1' : 'multiplicity ' + m + (m % 2 ? ' (odd)' : ' (even)'); }
  function zeroText(z){
    return '$x = ' + n(z.x) + '$ is a zero of ' + ordinal(z.m) + ', so the graph ' +
      (!z.cross ? 'touches the $x$-axis there and turns back.' : z.m === 1 ? 'crosses the $x$-axis there.' : 'crosses the $x$-axis there, flattening as it crosses.');
  }
  function vaText(v, name){
    name = name || 'f';
    return '$x = ' + n(v.x) + '$ is a vertical asymptote: the factor $' + lin(v.x) + '$ is still in the denominator after canceling. $' +
      limTex(to(v.x, '-'), infTex(v.left), name) + '$ and $' + limTex(to(v.x, '+'), infTex(v.right), name) + '$.';
  }
  function holeText(h, name){
    name = name || 'f';
    return 'Hole at $(' + n(h.x) + ', ' + frac(h.y) + ')$: the factor $' + lin(h.x) + '$ cancels, so $' + name + '(' + n(h.x) + ')$ is undefined but $' +
      limTex(n(h.x), frac(h.y), name) + '$.';
  }
  function endText(R, name){
    name = name || 'f';
    var E = R.end, L = '$' + limTex('-\\infty', '', name), Rr = '$' + limTex('\\infty', '', name);
    if(E.kind === 'ha'){
      var why = !R.rational ? 'A constant function' : E.d === 0 ? 'The degrees are equal (' + R.degN + ' over ' + R.degD + '), so the horizontal asymptote is the ratio of the leading coefficients, $y = ' + frac(E.ha) + '$'
        : 'The denominator has the higher degree (' + R.degN + ' over ' + R.degD + '), so the horizontal asymptote is $y = 0$';
      return why + ': ' + L + frac(E.left) + '$ and ' + Rr + frac(E.right) + '$.';
    }
    var lead = R.numC[R.numC.length - 1];
    var head = !R.rational ? 'Degree ' + R.degN + ', leading coefficient ' + n(lead) + (lead > 0 ? ' > 0' : ' < 0')
      : 'The numerator has the higher degree (' + R.degN + ' over ' + R.degD + '), so there is no horizontal asymptote' + (E.kind === 'slant' ? ' (a slant asymptote instead)' : '');
    return head + ': ' + L + infTex(E.left) + '$ and ' + Rr + infTex(E.right) + '$.';
  }

  /* ------------------------------------------------ turning points (Explore, tab 1; the rates drill) */
  /* A polynomial's turning points, found from where its graph stops rising and starts falling (or back):
     scanned on [lo, hi] and refined by bisection. Internal numerics only: no calculus word reaches the page. */
  function turns(spec, lo, hi){
    var R = analyze(spec); if(R.rational) return [];
    var c = R.numC, d = []; for(var k = 1; k < c.length; k++) d.push(k * c[k]);
    if(d.length < 2) return [];
    var ev = function(x){ var v = 0; for(var i = d.length - 1; i >= 0; i--) v = v * x + d[i]; return v; }, f = fn(spec), out = [];
    lo = lo == null ? -12 : lo; hi = hi == null ? 12 : hi;
    var N = 2400, px = lo, pv = ev(lo);
    for(var i = 1; i <= N; i++){
      var x = lo + (hi - lo) * i / N, v = ev(x);
      if(pv === 0 || (pv < 0) !== (v < 0)){
        var a = px, b = x, fa = pv;
        if(pv === 0){ a = b = px; }
        else for(var j = 0; j < 60; j++){ var m = (a + b) / 2, fm = ev(m); if((fm < 0) === (fa < 0)){ a = m; fa = fm; } else b = m; }
        var t = (a + b) / 2;
        // a real turn: the graph's direction changes (a flat crossing such as x³ at 0 is not a turn)
        var l = ev(t - 1e-4), rr = ev(t + 1e-4);
        if((l < 0) !== (rr < 0) && !out.some(function(o){ return Math.abs(o.x - t) < 1e-6; })) out.push({ x: t, y: f(t), kind: l > 0 ? 'max' : 'min' });
      }
      px = x; pv = v;
    }
    return out;
  }
  /* Where a polynomial rises and falls on [lo, hi]: [{ a, b, dir: 1 | -1 }]. */
  function incPieces(spec, lo, hi){
    var T = turns(spec, lo - 1, hi + 1).filter(function(t){ return t.x > lo && t.x < hi; }), f = fn(spec), cuts = [lo].concat(T.map(function(t){ return t.x; }), [hi]), out = [];
    for(var i = 0; i < cuts.length - 1; i++){
      var a = cuts[i], b = cuts[i + 1], m = (a + b) / 2, h = Math.max(1e-4, (b - a) * 1e-3);
      out.push({ a: a, b: b, dir: f(m + h) > f(m - h) ? 1 : f(m + h) < f(m - h) ? -1 : 0 });
    }
    return out;
  }

  /* ------------------------------------------------ presets (Explore) */
  var PRESETS = {
    cubic: { name: 'Cubic, three zeros', spec: { a: 0.5, factors: [{ r: -3, m: 1, where: 'num' }, { r: 0, m: 1, where: 'num' }, { r: 2, m: 1, where: 'num' }] } },
    touch: { name: 'Repeated zero', spec: { a: 0.25, factors: [{ r: -3, m: 1, where: 'num' }, { r: 1, m: 2, where: 'num' }] } },
    quartic: { name: 'Quartic, a < 0', spec: { a: -0.1, factors: [{ r: -4, m: 1, where: 'num' }, { r: -1, m: 2, where: 'num' }, { r: 3, m: 1, where: 'num' }] } },
    flat: { name: 'Triple zero', spec: { a: 0.1, factors: [{ r: -2, m: 3, where: 'num' }, { r: 3, m: 1, where: 'num' }] } },
    quintic: { name: 'Degree 5, a < 0', spec: { a: -0.02, factors: [{ r: -4, m: 1, where: 'num' }, { r: -2, m: 1, where: 'num' }, { r: 1, m: 2, where: 'num' }, { r: 4, m: 1, where: 'num' }] } },
    asym: { name: 'Two asymptotes', spec: { a: 2, factors: [{ r: 1, m: 1, where: 'num' }, { r: -2, m: 1, where: 'den' }, { r: 3, m: 1, where: 'den' }] } },
    ha: { name: 'Horizontal asymptote', spec: { a: 2, factors: [{ r: -1, m: 1, where: 'num' }, { r: 2, m: 1, where: 'den' }] } },
    hole: { name: 'A hole', spec: { a: 1, factors: [{ r: 3, m: 1, where: 'num' }, { r: -2, m: 1, where: 'hole' }, { r: 1, m: 1, where: 'den' }] } },
    slant: { name: 'Slant asymptote', spec: { a: 0.5, factors: [{ r: -3, m: 1, where: 'num' }, { r: 3, m: 1, where: 'num' }, { r: 1, m: 1, where: 'den' }] } },
    double: { name: 'Squared asymptote', spec: { a: 3, factors: [{ r: -2, m: 1, where: 'num' }, { r: 2, m: 2, where: 'den' }] } },
    endZero: { name: 'Bottom degree higher', spec: { a: 4, factors: [{ r: -1, m: 1, where: 'num' }, { r: -3, m: 1, where: 'den' }, { r: 2, m: 1, where: 'den' }] } },
    endEqual: { name: 'Equal degrees', spec: { a: 2, factors: [{ r: -1, m: 1, where: 'num' }, { r: 3, m: 1, where: 'num' }, { r: -2, m: 1, where: 'den' }, { r: 1, m: 1, where: 'den' }] } },
    endGrow: { name: 'Top two degrees higher', spec: { a: 0.2, factors: [{ r: -3, m: 1, where: 'num' }, { r: 2, m: 1, where: 'num' }, { r: 4, m: 1, where: 'num' }, { r: -1, m: 1, where: 'den' }] } }
  };
  var PRESET_ORDER = ['hole', 'cubic', 'touch', 'quartic', 'ha', 'asym', 'double', 'slant', 'flat', 'quintic', 'endZero', 'endEqual', 'endGrow'];
  var TAB_OF = { cubic: 'zeros', touch: 'zeros', quartic: 'zeros', flat: 'zeros', quintic: 'zeros', hole: 'rational', asym: 'rational', double: 'rational', ha: 'rational', endZero: 'ends', endEqual: 'ends', slant: 'ends', endGrow: 'ends' };

  /* ------------------------------------------------ Test yourself */
  var KINDS = ['zeros', 'rates', 'end', 'ha', 'slant', 'rzeros', 'va', 'hole'];
  var TITLE = { zeros: 'Zeros and multiplicity', rates: 'Rates of change between zeros', end: 'End behavior of a polynomial', ha: 'Horizontal asymptotes', slant: 'Slant asymptotes', rzeros: 'Zeros of a rational function', va: 'Vertical asymptotes', hole: 'Holes' };
  // distinct integers in [lo, hi]
  function picks(r, k, lo, hi, avoid){
    var out = [], guard = 0; avoid = avoid || [];
    while(out.length < k && guard++ < 500){ var v = r.int(lo, hi); if(out.indexOf(v) < 0 && avoid.indexOf(v) < 0) out.push(v); }
    return out;
  }
  function shuffled(r, list){ var a = list.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var A3 = { abs: 0.001 };
  function num(answer, mistakes, d){ var c = M.cell(answer, 0, mistakes || [], A3.abs); return { kind: 'num', cell: c, d: d == null ? 0 : d }; }
  function step(o, key, label, practice, extra){ o.key = key; o.label = label; o.practice = practice; if(extra) for(var k in extra) o[k] = extra[k]; return o; }
  function choice(options, correct, why){ return { kind: 'choice', options: options, correct: correct, why: why }; }
  // a choice with the correct option first in the authored list, the rest in a seeded order (the drill shuffles again)
  function choiceOf(r, right, wrongs){
    var all = [right].concat(wrongs), seen = {}, list = [];
    all.forEach(function(o){ if(!seen[o[0]]){ seen[o[0]] = 1; list.push(o); } });
    list = shuffled(r, list);
    var c = 0; list.forEach(function(o, i){ if(o === right) c = i; });
    return choice(list.map(function(o){ return o[0]; }), c, list.map(function(o){ return o[1]; }));
  }
  function specOf(a, top, bot, holes){
    var f = [];
    top.forEach(function(t){ f.push({ r: t[0], m: t[1] || 1, where: 'num' }); });
    bot.forEach(function(t){ f.push({ r: t[0], m: t[1] || 1, where: 'den' }); });
    (holes || []).forEach(function(h){ f.push({ r: h, m: 1, where: 'hole' }); });
    return { a: a, factors: f };
  }
  function par(v){ return v < 0 ? '(' + n(v) + ')' : n(v); }

  var GEN = {};
  /* 1.5: degree, the zero where the graph touches, how it passes another */
  GEN.zeros = function(r){
    var xs = picks(r, 3, -4, 4), ms = shuffled(r, [2, r.pick([1, 3]), r.pick([1, 3])]), a = r.pick([1, 2, -1, -2, 3, -3]);
    var spec = specOf(a, xs.map(function(x, i){ return [x, ms[i]]; }), []);
    var R = analyze(spec), deg = R.degN, even = R.zeros.filter(function(z){ return !z.cross; })[0], odd = R.zeros.filter(function(z){ return z.cross; });
    var o = r.pick(odd);
    var text = 'Let $' + tex(spec) + '$.', y0 = fn(spec)(0);
    var LINE = 'It crosses the axis like a line.', FLAT = 'It crosses the axis and flattens there.', TOUCH = 'It touches and turns back.', SIDE = 'It flattens against the axis but stays on one side.';
    var steps = [
      step(num(deg, [{ value: 3, why: 'You counted the factors. The degree adds the multiplicities (the exponents): ' + ms.join(' + ') + '.' },
        { value: Math.max.apply(null, ms), why: 'That is the largest multiplicity. The degree is the sum of all the exponents.' }]), 'deg', 'What is the degree of $f$?', '2.A'),
      step(num(even.x, odd.map(function(z){ return { value: z.x, why: 'At $x = ' + n(z.x) + '$ the multiplicity is ' + z.m + ', odd, so the graph crosses there.' }; })
        .concat([{ value: -even.x, why: 'The factor $' + lin(even.x) + '$ is zero at $x = ' + n(even.x) + '$: the sign inside the factor is the opposite of the zero.' }])), 'touch',
        'At which zero does the graph touch the $x$-axis without crossing it?', '2.A', { hint: 'Type the $x$-value.' }),
      step(choiceOf(r, o.m === 1 ? [LINE, 'Right: multiplicity 1 is odd, and a single factor changes sign like a line.'] : [FLAT, 'Right: multiplicity 3 is odd (it crosses) and more than 1 (it flattens, like $y = x^3$).'],
        [[o.m === 1 ? FLAT : LINE, o.m === 1 ? 'Flattening happens for multiplicity 3 or more; this zero has multiplicity 1.' : 'A line-like crossing is multiplicity 1; this zero has multiplicity 3, so the graph flattens.'],
         [TOUCH, 'Touching and turning back is an even multiplicity. Multiplicity ' + o.m + ' is odd, so the sign changes.'],
         [SIDE, 'Staying on one side is an even multiplicity. Multiplicity ' + o.m + ' is odd, so the graph crosses to the other side.']]), 'pass',
        'How does the graph pass through $x = ' + n(o.x) + '$?', '2.A'),
      step(num(y0, [{ value: y0 / a, why: 'Multiply by the constant in front, $' + n(a) + '$, too.' }, { value: -y0, why: 'Put $x = 0$ into each factor and keep its sign: $' + lin(xs[0]) + '$ becomes $' + n(-xs[0]) + '$.' }]), 'yint',
        'Where does the graph cross the $y$-axis? Type $f(0)$.', '1.B')
    ];
    var sol = ['The degree is the sum of the multiplicities: $' + ms.join(' + ') + ' = ' + deg + '$.', zeroText(even), zeroText(o),
      '$f(0) = ' + n(a) + xs.map(function(x, i){ return '(' + n(-x) + ')' + (ms[i] > 1 ? '^{' + ms[i] + '}' : ''); }).join('') + ' = ' + n(y0) + '$.'];
    return { text: text, steps: steps, solution: sol, fig: spec, values: { deg: deg, touch: even.x, pass: o.x, y0: y0 } };
  };
  /* 1.4: the average rate of change on an interval, and how f changes between two consecutive zeros */
  GEN.rates = function(r){
    var xs = picks(r, 3, -4, 4).sort(function(p, q){ return p - q; }), a = r.pick([1, -1, 2, -2]), sq = r() < 0.35 ? r.int(0, 2) : -1;
    var spec = specOf(a, xs.map(function(x, i){ return [x, i === sq ? 2 : 1]; }), []), f = fn(spec), R = analyze(spec);
    var p, q, guard = 0;
    do { p = r.int(-4, 3); q = p + r.int(1, 3); } while((f(q) === f(p) || Math.abs(f(q) - f(p)) > 400) && guard++ < 60);
    var dq = f(q) - f(p), rate = dq / (q - p), I = '[' + n(p) + ', ' + n(q) + ']';
    var gi = r.int(0, 1), z1 = xs[gi], z2 = xs[gi + 1];
    var t = z2 - z1 > 1 ? Math.round((z1 + z2) / 2 + (r() < 0.5 ? 0 : 0.4)) : (z1 + z2) / 2;
    if(t <= z1 || t >= z2) t = (z1 + z2) / 2;
    var ft = f(t), s = ft > 0 ? 1 : -1;
    var OPT = function(sg, up){ return '$f(x) ' + (sg > 0 ? '>' : '<') + ' 0$ there, and $f$ ' + (up ? 'increases, then decreases.' : 'decreases, then increases.'); };
    var test = '$f(' + n(t) + ') = ' + frac(ft) + '$';
    var steps = [
      step(num(rate, [{ value: dq, why: 'That is the change in $f$ alone. Divide by the change in $x$: $' + n(q) + ' - ' + par(p) + ' = ' + (q - p) + '$.' },
        { value: (f(q) + f(p)) / (q - p), why: 'Subtract the values at the ends: $f(' + n(q) + ') - f(' + n(p) + ')$, then divide.' }], 3), 'avg',
        'Find the average rate of change of $f$ on $' + I + '$.', '1.B', { hint: 'Exact, like 7/2, or three decimals.' }),
      step(choiceOf(r, [OPT(s, s > 0), 'Right: ' + test + ', so $f$ has one sign between the zeros. Its graph leaves the $x$-axis at $x = ' + n(z1) + '$ and comes back at $x = ' + n(z2) + '$, so it ' + (s > 0 ? 'rises, then falls' : 'falls, then rises') + ': the rate of change of $f$ goes from ' + (s > 0 ? 'positive to negative' : 'negative to positive') + '.'],
        [[OPT(s, s < 0), 'The sign is right (' + test + '), but a graph that is ' + (s > 0 ? 'above' : 'below') + ' the axis between two zeros has to ' + (s > 0 ? 'rise first and then come back down' : 'fall first and then come back up') + ' to reach 0 again.'],
         [OPT(-s, true), 'Test a value between the zeros: ' + test + ', so $f(x) ' + (s > 0 ? '> 0' : '< 0') + '$ there.'],
         [OPT(-s, false), 'Test a value between the zeros: ' + test + ', so $f(x) ' + (s > 0 ? '> 0' : '< 0') + '$ there.']]), 'between',
        'Between the consecutive zeros $x = ' + n(z1) + '$ and $x = ' + n(z2) + '$, which describes $f$?', '2.A')
    ];
    var sol = ['$f(' + n(p) + ') = ' + n(f(p)) + '$ and $f(' + n(q) + ') = ' + n(f(q)) + '$, so the average rate of change of $f$ on $' + I + '$ is $\\frac{' + n(f(q)) + ' - ' + par(f(p)) + '}{' + n(q) + ' - ' + par(p) + '} = ' + frac(rate) + '$, the slope of the secant line through $(' + n(p) + ', ' + n(f(p)) + ')$ and $(' + n(q) + ', ' + n(f(q)) + ')$.',
      'Between $x = ' + n(z1) + '$ and $x = ' + n(z2) + '$: ' + test + ', so $f(x) ' + (s > 0 ? '> 0' : '< 0') + '$ on the whole interval (the sign changes only at a zero). The graph ' + (s > 0 ? 'rises from 0 and falls back to 0' : 'falls from 0 and rises back to 0') + ', so it turns once there: $f$ ' + (s > 0 ? 'increases, then decreases' : 'decreases, then increases') + '.'];
    return { text: 'Let $' + tex(spec) + '$.', steps: steps, solution: sol, fig: spec, values: { p: p, q: q, rate: rate, z1: z1, z2: z2, s: s, turns: turns(spec).length, deg: R.degN } };
  };
  /* 1.6: degree, the leading coefficient (watch a (c - x) factor), both limits */
  GEN.end = function(r){
    var nf = r.pick([2, 3, 3, 4]), xs = picks(r, nf, -5, 5, [0]), ms = xs.map(function(x, i){ return i === nf - 1 ? 1 : r.pick([1, 1, 2, 3]); }), a = r.pick([1, 2, 3, 4, -1, -2, -3, -4]), flip = r() < 0.5;
    // (c - x) = -(x - c): the leading coefficient changes sign
    var last = nf - 1, parts = xs.map(function(x, i){ var m = ms[i], f = i === last && flip ? '(' + n(x) + ' - x)' : lin(x); return pw(f, m); });
    var deg = ms.reduce(function(u, v){ return u + v; }, 0), lead = a * (flip ? -1 : 1);
    var spec = specOf(lead, xs.map(function(x, i){ return [x, ms[i]]; }), []);
    var R = analyze(spec);
    var text = 'Let $f(x) = ' + coefTex(a, parts.join('')) + '$.';
    var li = function(at, v){ return '$' + limTex(at, v) + '$'; };
    function endStep(key, at, s){
      var wrongs = [[li(at, infTex(-s)), 'The sign is flipped. ' + (flip ? 'The factor $(' + n(xs[last]) + ' - x)$ has $x$-coefficient $-1$, so it changes the sign of the leading term. ' : '') + 'Check the sign of the leading term $' + coefTex(lead, 'x^{' + deg + '}') + '$ for ' + (at === '\\infty' ? 'large positive' : 'large negative') + ' $x$.'],
        [li(at, '0'), 'A polynomial of degree 1 or more grows without bound at its ends: each end\'s limit is $\\infty$ or $-\\infty$, never a number.']];
      wrongs.push([li(at, n(s * Math.abs(lead))), 'The leading coefficient decides the sign, not the value: $x^{' + deg + '}$ grows without bound, so the limit is $\\infty$ or $-\\infty$.']);
      return step(choiceOf(r, [li(at, infTex(s)), 'Right: degree ' + deg + (deg % 2 ? ' (odd)' : ' (even)') + ' with leading coefficient ' + n(lead) + '.'], wrongs), key,
        'Which statement describes the end behavior as $x \\to ' + at + '$?', '3.A');
    }
    var steps = [
      step(num(deg, [{ value: nf, why: 'You counted the factors. The degree adds the exponents: ' + ms.join(' + ') + '.' }]), 'deg', 'What is the degree of $f$?', '2.A'),
      step(num(lead, [{ value: a, why: flip ? 'The factor $(' + n(xs[last]) + ' - x)$ contributes $-x$, so the leading coefficient is $' + n(a) + ' \\cdot (-1) = ' + n(lead) + '$.' : 'Recheck the constant in front.' },
        { value: -lead, why: 'Check the sign: multiply the constant by the $x$-coefficient of each factor.' }]), 'lead', 'What is the leading coefficient of $f$ (the coefficient of $x^{' + deg + '}$)?', '2.A'),
      endStep('right', '\\infty', R.end.right > 0 ? 1 : -1),
      endStep('left', '-\\infty', R.end.left > 0 ? 1 : -1)
    ];
    var sol = ['Degree: $' + ms.join(' + ') + ' = ' + deg + '$. Leading term: $' + coefTex(lead, 'x^{' + deg + '}') + '$' + (flip ? ' (the factor $(' + n(xs[last]) + ' - x)$ contributes $-x$).' : '.'), endText(R)];
    return { text: text, steps: steps, solution: sol, fig: spec, values: { deg: deg, lead: lead } };
  };
  /* 1.7: compare degrees, the horizontal asymptote, the limit at infinity */
  GEN.ha = function(r){
    var rel = r.pick(['less', 'equal', 'greater']), k = rel === 'less' ? r.int(1, 3) : r.int(1, 2);
    var nd = rel === 'less' ? r.int(0, k - 1) : rel === 'equal' ? k : k + r.int(1, 2);
    var b = r.nonzero(-8, 8), dd = r.int(1, 5);
    var c = nd ? r.nonzero(-9, 9) : 0, e = r.nonzero(-9, 9);
    if(nd && c * dd === b * e) c = c > 0 ? c + 1 : c - 1;      // the slip c/e must differ from b/d
    var numC = [], denC = [], i;
    for(i = 0; i <= nd; i++) numC.push(0); numC[nd] = b; if(nd) numC[0] = c;
    for(i = 0; i <= k; i++) denC.push(0); denC[k] = dd; denC[0] = e;
    var text = 'Let $r(x) = \\frac{' + polyTex(numC) + '}{' + polyTex(denC) + '}$.';
    var lead = b / dd, ha = rel === 'less' ? 0 : rel === 'equal' ? lead : null;
    var degs = 'The numerator has degree ' + nd + ' and the denominator degree ' + k + '.';
    var REL = { less: 'The numerator\'s degree is less.', equal: 'The two degrees are equal.', greater: 'The numerator\'s degree is greater.' };
    var cmp = step(choiceOf(r, [REL[rel], 'Right. ' + degs], ['less', 'equal', 'greater'].filter(function(x){ return x !== rel; }).map(function(x){ return [REL[x], degs + ' Compare the highest powers.']; })),
      'compare', 'Compare the degree of the numerator with the degree of the denominator.', '2.A');
    var haOpt = function(v){ return '$y = ' + frac(v) + '$'; };
    var NONE = 'There is no horizontal asymptote.';
    var right = ha === null ? [NONE, 'Right: the numerator\'s degree is greater, so $|r(x)|$ grows without bound.']
      : [haOpt(ha), rel === 'less' ? 'Right: the higher degree below sends $r(x)$ toward 0.' : 'Right: equal degrees, so the ratio of the leading coefficients, $\\frac{' + n(b) + '}{' + dd + '}$.'];
    var wr = [];
    if(ha !== 0) wr.push([haOpt(0), 'The asymptote is $y = 0$ only when the denominator has the higher degree.']);
    if(ha === null || ha === 0) wr.push([haOpt(lead), 'The ratio of the leading coefficients is the asymptote only when the degrees are equal.']);
    if(nd && ha !== c / e && lead !== c / e) wr.push([haOpt(c / e), 'That is the ratio of the constant terms, which matters near $x = 0$, not for large $x$. Use the leading terms.']);
    if(ha !== null) wr.push([NONE, 'With the numerator\'s degree ' + (rel === 'less' ? 'lower' : 'equal') + ', $r(x)$ levels off, so there is one.']);
    if(wr.length < 3) wr.push([haOpt(-lead), 'Check the sign of the ratio of the leading coefficients, $\\frac{' + n(b) + '}{' + dd + '}$.']);
    var haStep = step(choiceOf(r, right, wr), 'ha', 'What is the horizontal asymptote of the graph of $r$?', '2.A');
    var L = function(v){ return '$' + limTex('\\infty', v, 'r') + '$'; };
    var keyV = ha !== null ? frac(ha) : infTex(sgn(lead)), limRight = L(keyV), seenV = {}, lw = [];
    seenV[keyV] = 1;
    function addL(v, why){ if(seenV[v] || lw.length >= 3) return; seenV[v] = 1; lw.push([L(v), why]); }
    var LEVEL = 'With the numerator\'s degree ' + (rel === 'less' ? 'lower' : 'equal') + ', $r(x)$ levels off at its horizontal asymptote $y = ' + (ha === null ? '' : frac(ha)) + '$: the limit is that number.';
    if(ha === null){
      addL(infTex(-sgn(lead)), 'Check the sign of the ratio of the leading terms, $\\frac{' + n(b) + '}{' + dd + '}$, for large positive $x$.');
      addL(frac(lead), 'Leveling off at the ratio of the leading coefficients needs equal degrees; here the top grows faster.');
      addL('0', 'The limit is 0 only when the denominator has the higher degree; here the numerator\'s is higher.');
    } else {
      addL(rel === 'less' ? frac(lead) : '0', rel === 'less' ? 'The ratio of the leading coefficients is the limit only when the degrees are equal; here the bottom grows faster.' : 'The limit is 0 only when the denominator has the higher degree; here the degrees are equal.');
      addL(infTex(sgn(lead) || 1), LEVEL);
      if(nd) addL(frac(c / e), 'That is the ratio of the constant terms, which matters near $x = 0$, not for large $x$.');
      addL(infTex(-(sgn(lead) || 1)), LEVEL);
    }
    var limStep = step(choiceOf(r, [limRight, 'Right: this is the end behavior in limit notation.'], lw), 'lim', 'Which statement gives the end behavior as $x \\to \\infty$?', '3.A');
    var sol = ['Only the leading terms matter for large $x$: $\\frac{' + (nd && b === 1 ? '' : nd && b === -1 ? '-' : n(b)) + (nd ? (nd > 1 ? 'x^{' + nd + '}' : 'x') : '') + '}{' + (dd === 1 ? '' : n(dd)) + (k > 1 ? 'x^{' + k + '}' : 'x') + '}$, degree ' + nd + ' over degree ' + k + '.',
      ha === null ? 'The numerator\'s degree is greater, so there is no horizontal asymptote and ' + limRight + '.' : 'So the horizontal asymptote is $y = ' + frac(ha) + '$ and ' + limRight + '.'];
    var spec = { num: numC, den: denC };
    return { text: text, steps: [cmp, haStep, limStep], solution: sol, fig: null, poly: spec, values: { rel: rel, ha: ha, nd: nd, k: k, lead: lead } };
  };
  /* 1.11 (1.7.A.3): numerator one degree higher; the slant line by division, the vertical asymptote, both end limits */
  GEN.slant = function(r){
    var a = r.pick([1, 2, 3, -1, -2, -3]), p = r.int(-4, 4), b = r.int(-6, 6), c = r.int(-6, 6), guard = 0;
    while(a * p * p + b * p + c === 0 && guard++ < 20) c = c + 1;
    var m = a, k = b + a * p, rem = c + p * k;                       // a x² + b x + c = (x − p)(a x + k) + rem
    var numC = [c, b, a], den = lin(p);
    var text = 'Let $r(x) = \\frac{' + polyTex(numC) + '}{' + den.replace(/^\((.*)\)$/, '$1') + '}$.';
    var line = function(mm, kk){ var t = (mm === 1 ? '' : mm === -1 ? '-' : String(mm)) + 'x'; return kk === 0 ? t : t + (kk > 0 ? ' + ' + kk : ' - ' + (-kk)); };
    var lineTex = function(mm, kk){ return line(mm, kk); };
    var mis = [], seen = {}; seen[m + '|' + k] = 1;
    function addM(mm, kk, why){ var key = mm + '|' + kk; if(seen[key]) return; seen[key] = 1; mis.push({ expr: line(mm, kk), why: why }); }
    addM(m, 0, 'That is only the first term of the quotient. Keep its constant too: the line is $y = ' + lineTex(m, k) + '$.');
    addM(m, b - a * p, 'Dividing by $' + den + '$ uses $' + n(p) + '$ in synthetic division (the zero of the factor), not $' + n(-p) + '$.');
    addM(m, b, 'That stops after the first step of the division. Bring down, multiply by $' + n(p) + '$ and add: the constant is $' + n(b) + ' + ' + par(a * p) + ' = ' + n(k) + '$.');
    var cell = M.exprCell(line(m, k), { vars: ['x'], domain: [-5, 5], mistakes: mis });
    var s1 = { kind: 'expr', cell: cell, lhs: 'y =', key: 'line', label: 'Divide the numerator by the denominator. The slant asymptote of the graph of $r$ is the line $y = $ ...', practice: '2.A', hint: 'Type the line, like 2x - 3.' };
    var L = function(at, v){ return '$' + limTex(at, v, 'r') + '$'; };
    function endStep(key, at, sgnEnd){
      var vals = {}, wr = [];
      vals[infTex(sgnEnd)] = 1;
      var add = function(v, why){ if(vals[v]) return; vals[v] = 1; wr.push([L(at, v), why]); };
      add(infTex(-sgnEnd), 'For large ' + (at === '\\infty' ? 'positive' : 'negative') + ' $x$ the graph hugs the line $y = ' + lineTex(m, k) + '$, which ' + (sgnEnd > 0 ? 'rises' : 'falls') + ' without bound there.');
      add(n(sgnEnd * Math.abs(m)), 'A number would mean the graph levels off. It does not: the graph follows the slant line, which grows without bound.');
      add('0', 'The limit is 0 only when the denominator has the higher degree; here the numerator\'s is higher by one.');
      add(n(k), 'The line\'s constant is not where $r$ ends up: the graph follows the line, which grows without bound.');
      return step(choiceOf(r, [L(at, infTex(sgnEnd)), 'Right: for large ' + (at === '\\infty' ? 'positive' : 'negative') + ' $x$, $r(x)$ is close to $' + lineTex(m, k) + '$, and that line ' + (sgnEnd > 0 ? 'rises' : 'falls') + ' without bound.'], wr.slice(0, 3)), key,
        'Which statement describes the end behavior as $x \\to ' + at + '$?', '3.A');
    }
    var steps = [s1,
      step(num(p, [{ value: -p, why: 'The factor $' + den + '$ is zero at $x = ' + n(p) + '$.' }, { value: m, why: 'That is the slope of the slant line. The vertical asymptote is where the denominator is 0.' }]), 'va', 'Where is the vertical asymptote? Type its $x$-value.', '2.A'),
      endStep('right', '\\infty', sgn(m)), endStep('left', '-\\infty', -sgn(m))];
    var sol = ['Divide: $' + polyTex(numC) + ' = ' + den + '(' + lineTex(m, k) + ')' + (rem > 0 ? ' + ' + rem : ' - ' + (-rem)) + '$, so $r(x) = ' + lineTex(m, k) + ' + \\frac{' + rem + '}{' + den.replace(/^\((.*)\)$/, '$1') + '}$.',
      'As $x \\to \\pm\\infty$ the fraction $\\frac{' + rem + '}{' + den.replace(/^\((.*)\)$/, '$1') + '}$ goes to 0, so the graph approaches the slant asymptote $y = ' + lineTex(m, k) + '$.',
      'The denominator is 0 at $x = ' + n(p) + '$ and the numerator is not, so $x = ' + n(p) + '$ is a vertical asymptote. The line ' + (m > 0 ? 'rises to the right and falls to the left' : 'falls to the right and rises to the left') + ': $' + limTex('\\infty', infTex(sgn(m)), 'r') + '$ and $' + limTex('-\\infty', infTex(-sgn(m)), 'r') + '$.'];
    return { text: text, steps: steps, solution: sol, fig: null, poly: { num: numC, den: [-p, 1] }, values: { m: m, k: k, p: p, rem: rem } };
  };
  /* 1.8: a zero, a true sign statement, what happens at the canceled factor */
  GEN.rzeros = function(r){
    var xs = picks(r, 3, -4, 4), z = xs[0], h = xs[1], p = xs[2], a = r.pick([1, 2, -1, 3, -2]);
    var spec = specOf(a, [[z]], [[p]], [h]), R = analyze(spec);
    var text = 'Let $r(x) = ' + lead(a) + fracTex(z < h ? [lin(z), lin(h)] : [lin(h), lin(z)], h < p ? [lin(h), lin(p)] : [lin(p), lin(h)]) + '$.';
    var steps = [];
    steps.push(step(num(z, [{ value: h, why: 'At $x = ' + n(h) + '$ the denominator is 0 too, so $r$ is undefined there: that canceled factor makes a hole, not a zero.' },
      { value: p, why: '$x = ' + n(p) + '$ makes the denominator 0: a vertical asymptote, not a zero.' },
      { value: -z, why: 'The factor $' + lin(z) + '$ is zero at $x = ' + n(z) + '$: the sign inside the factor is the opposite.' }]), 'zero', 'What is the real zero of $r$?', '2.A', { hint: 'Type the $x$-value.' }));
    var iv = function(sg){ return '$(' + (isFinite(sg.a) ? n(sg.a) : '-\\infty') + ', ' + (isFinite(sg.b) ? n(sg.b) : '\\infty') + ')$'; };
    var st = function(sg, s){ return '$r(x) ' + (s > 0 ? '>' : '<') + ' 0$ on ' + iv(sg); };
    // four intervals: cut at the zero, the asymptote and the hole (the hole does not change the sign, but cutting there
    // too means every interval is named once: one true statement, three false ones, no interval printed twice)
    var fr = simple(spec), cuts = [z, h, p].sort(function(u, w){ return u - w; }), IV = [];
    for(var i = 0; i < 4; i++){ var lo = i ? cuts[i - 1] : -Infinity, hi = i < 3 ? cuts[i] : Infinity, at = !isFinite(lo) ? hi - 1 : !isFinite(hi) ? lo + 1 : hi - lo >= 2 ? lo + 1 : (lo + hi) / 2; IV.push({ a: lo, b: hi, at: at, s: fr(at) > 0 ? 1 : -1 }); }
    var ki = r.int(0, 3), K = IV[ki], val = function(sg){ return '$r(' + n(sg.at) + ') = ' + frac(fr(sg.at)) + '$'; };
    var wrongs = [];
    IV.forEach(function(sg, i){ if(i !== ki) wrongs.push([st(sg, -sg.s), 'Test a value in it: ' + val(sg) + '. The sign changes only at the zero $x = ' + n(z) + '$ and the asymptote $x = ' + n(p) + '$; a hole does not change it.']); });
    steps.push(step(choiceOf(r, [st(K, K.s), 'Right: test any $x$ in it, for example ' + val(K) + '; the sign changes only at the zero $x = ' + n(z) + '$ and the asymptote $x = ' + n(p) + '$.'], wrongs), 'sign',
      'Which statement about the sign of $r$ is true (apart from the hole)?', '2.A'));
    // what the graph has at x = q: the hole, the asymptote or the zero, at random (the key is not always the hole)
    var AT = r.pick(['hole', 'va', 'zero']), q = AT === 'hole' ? h : AT === 'va' ? p : z;
    var atO = {
      hole: ['A hole (open circle)', AT === 'hole' ? 'Right: the factor $' + lin(h) + '$ cancels, so the graph has a hole at $x = ' + n(h) + '$: $r$ is undefined there but the graph has no asymptote.' : 'A hole comes from a factor that cancels. $' + lin(q) + '$ is ' + (AT === 'va' ? 'only in the denominator' : 'only in the numerator') + ', so it does not cancel.'],
      va: ['A vertical asymptote', AT === 'va' ? 'Right: $' + lin(p) + '$ stays in the denominator after canceling, so $r$ grows without bound near $x = ' + n(p) + '$.' : AT === 'hole' ? 'An asymptote needs the factor to stay in the denominator after canceling. $' + lin(h) + '$ cancels.' : 'An asymptote needs the denominator to be 0, and at $x = ' + n(z) + '$ it is not: $' + lin(z) + '$ is on top.'],
      zero: ['A zero (x-intercept)', AT === 'zero' ? 'Right: $' + lin(z) + '$ is on top and does not cancel, so $r(' + n(z) + ') = 0$.' : 'A zero needs $r(' + n(q) + ') = 0$, but $r(' + n(q) + ')$ is undefined: the denominator is 0.']
    };
    steps.push(step(choiceOf(r, atO[AT], ['hole', 'va', 'zero'].filter(function(k){ return k !== AT; }).map(function(k){ return atO[k]; })), 'at', 'What does the graph of $r$ have at $x = ' + n(q) + '$?', '2.A'));
    var sol = ['Cancel $' + lin(h) + '$: $r(x) = ' + lead(a) + fracTex([lin(z)], [lin(p)]) + '$ for $x \\ne ' + n(h) + '$.', 'The only zero is $x = ' + n(z) + '$; $x = ' + n(h) + '$ is a hole and $x = ' + n(p) + '$ an asymptote.',
      'Sign: ' + R.signs.map(function(sg){ return st(sg, sg.s); }).join(', ') + ' (cut at the zero and the asymptote; a test value in each interval gives its sign).'];
    return { text: text, steps: steps, solution: sol, fig: spec, values: { z: z, h: h, p: p, ki: ki, s: K.s, at: AT, q: q } };
  };
  /* 1.9: where the asymptote is, then both one-sided limits */
  GEN.va = function(r){
    var xs = picks(r, 2, -5, 5), z = xs[0], p = xs[1], k = r.pick([1, 1, 2, 2, 3]), a = r.pick([1, 2, 3, 4, -1, -2, -3, -4]);
    var spec = specOf(a, [[z]], [[p, k]]), R = analyze(spec), v = R.vas[0];
    var text = 'Let $' + tex(spec, 'r') + '$.';
    var top = a * (p - z);
    function side(key, sd, val){
      var at = to(p, sd), seen = {}, wr = [];
      seen[infTex(val)] = 1;
      var add = function(vv, why){ if(seen[vv]) return; seen[vv] = 1; wr.push(['$' + limTex(at, vv, 'r') + '$', why]); };
      add(infTex(-val), 'The sign is flipped. For $x$ just ' + (sd === '-' ? 'left' : 'right') + ' of $' + n(p) + '$, find the sign of the top and of $' + pw(lin(p), k) + '$' + (k % 2 === 0 ? ' (an even power is never negative)' : '') + '.');
      add('0', 'Near a vertical asymptote the outputs grow without bound: the limit is $\\infty$ or $-\\infty$, not 0.');
      add(n(val * Math.abs(top)), 'A number would mean the outputs settle near it. Dividing by a denominator close to 0 makes them grow without bound: the limit is $\\infty$ or $-\\infty$.');
      return step(choiceOf(r, ['$' + limTex(at, infTex(val), 'r') + '$', 'Right: for $x$ just ' + (sd === '-' ? 'left' : 'right') + ' of $' + n(p) + '$, the top is ' + (sgn(top) > 0 ? 'positive' : 'negative') + ' and $' + pw(lin(p), k) + '$ is ' + (k % 2 === 0 || sd === '+' ? 'positive' : 'negative') + ' and close to 0.'], wr.slice(0, 3)), key,
        'Which is true as $x \\to ' + at + '$?', '3.A');
    }
    var steps = [
      step(num(p, [{ value: z, why: '$x = ' + n(z) + '$ makes the numerator 0: that is a zero of $r$, not an asymptote.' }, { value: -p, why: 'The factor $' + lin(p) + '$ is zero at $x = ' + n(p) + '$.' }]), 'x',
        'Where is the vertical asymptote? Type its $x$-value.', '2.A'),
      side('left', '-', v.left), side('right', '+', v.right),
      step(num(z, [{ value: p, why: '$x = ' + n(p) + '$ makes the denominator 0: that is the asymptote, where $r$ is undefined.' }, { value: -z, why: 'The factor $' + lin(z) + '$ is zero at $x = ' + n(z) + '$.' }]), 'zero', 'Where does the graph of $r$ cross the $x$-axis? Type the $x$-value.', '2.A')
    ];
    var sol = ['The denominator is 0 at $x = ' + n(p) + '$ and the numerator is not, so $x = ' + n(p) + '$ is a vertical asymptote.', vaText(v, 'r')];
    return { text: text, steps: steps, solution: sol, fig: spec, values: { p: p, left: v.left, right: v.right } };
  };
  /* 1.10: where the hole is, its y-value, and the asymptote */
  GEN.hole = function(r){
    var xs = picks(r, 3, -4, 4), h = xs[0], z = xs[1], p = xs[2], a = r.pick([1, 2, -1, 3, 4]);
    var spec = specOf(a, [[z]], [[p]], [h]), y = a * (h - z) / (h - p);
    var top = [lin(h), lin(z)], bot = [lin(h), lin(p)];
    var text = 'Let $r(x) = ' + lead(a) + fracTex(top, bot) + '$.';
    var steps = [
      step(num(h, [{ value: p, why: 'The factor $' + lin(p) + '$ does not cancel, so $x = ' + n(p) + '$ is a vertical asymptote, not a hole.' }, { value: z, why: '$x = ' + n(z) + '$ is a zero of $r$.' }, { value: -h, why: 'The factor $' + lin(h) + '$ is zero at $x = ' + n(h) + '$.' }]), 'hx',
        'At what $x$ is the hole?', '2.A'),
      step(num(y, [{ value: 0, why: 'A hole is not always on the $x$-axis. Cancel $' + lin(h) + '$, then put $x = ' + n(h) + '$ into what is left.' },
        { value: a * (h - z), why: 'You used only the top. After canceling, divide by the factor still below: $' + lin(p) + '$ at $x = ' + n(h) + '$.' },
        { value: -y, why: 'Check a sign when you put $x = ' + n(h) + '$ in.' }], 3), 'hy', 'What is the $y$-value of the hole? (Exact, like 3/4, or three decimals.)', '1.C'),
      step(num(p, [{ value: h, why: 'That factor cancels, so it makes the hole. The asymptote comes from a factor left in the denominator.' }, { value: -p, why: 'The factor $' + lin(p) + '$ is zero at $x = ' + n(p) + '$.' }]), 'va', 'Where is the vertical asymptote? Type its $x$-value.', '2.A')
    ];
    var sol = ['Cancel the common factor $' + lin(h) + '$: $r(x) = ' + lead(a) + fracTex([lin(z)], [lin(p)]) + '$ for $x \\ne ' + n(h) + '$.',
      'Hole: $x = ' + n(h) + '$, $y = \\frac{' + n(a) + '(' + n(h) + ' - ' + (z < 0 ? '(' + n(z) + ')' : n(z)) + ')}{' + n(h) + ' - ' + (p < 0 ? '(' + n(p) + ')' : n(p)) + '} = ' + frac(y) + '$.',
      'The factor $' + lin(p) + '$ stays below, so $x = ' + n(p) + '$ is a vertical asymptote.'];
    return { text: text, steps: steps, solution: sol, fig: spec, values: { h: h, y: y, p: p } };
  };

  function generate(r, ctx, type){
    var list = ctx.types || [ctx.kind || ctx.id], t = type && list.indexOf(type) > -1 ? type : list[0];
    if(!GEN[t]) throw new Error('poly-rational: unknown kind ' + t);
    var p = GEN[t](r, ctx);
    p.ctx = ctx.id; p.type = t; p.topic = ctx.topic; p.title = TITLE[t];
    return p;
  }

  M.register('polyRational', {
    agg: agg, fn: fn, simple: simple, analyze: analyze, tex: tex, expanded: expanded, polyTex: polyTex, polyDiv: polyDiv, expand: expand,
    zeroText: zeroText, vaText: vaText, holeText: holeText, endText: endText, lin: lin, n: n, frac: frac, typed: typed, ratio: ratio, limTex: limTex, infTex: infTex,
    clone: clone, PRESETS: PRESETS, PRESET_ORDER: PRESET_ORDER, TAB_OF: TAB_OF, turns: turns, incPieces: incPieces, KINDS: KINDS, TITLE: TITLE, GEN: GEN, generate: generate
  });
})(typeof window !== 'undefined' ? window : globalThis);
