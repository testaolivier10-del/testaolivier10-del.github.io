/* Symbolic steps model: ApPrecalcMath.symbolicSteps (docs/apprecalc-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (docs/apprecalc-briefs/t2.md): no other tool edits this
   file, and this tool edits no shared file. Pure functions, no DOM, so the
   validator (scripts/lib/apprecalc-tool-checks/symbolic-steps.mjs) and the test
   (scripts/test/apprecalc-tool-symbolic-steps.test.mjs) run exactly this code.

   The Q4 drill (docs/apprecalc-authoring-guide.md, "Q4"): rewrite to a single
   power, a single logarithm, a single sine or tangent; solve an exponential
   or logarithmic equation (rejecting what the domain forbids); an equation
   quadratic in e^x (rejecting the impossible root); inverse trig in its
   principal range; every solution of a trig equation in [0, 2π).
   A single-term answer is asked for by its inside: "the expression is
   ln(B); type B", so the form is a single term by construction and B is
   graded by value on the problem's domain (ApPrecalcExpr, domain-aware).
   Except a single sine, cosine or tangent: there the student types the whole
   function (form 'trig'), so cos(π/12 − x) counts as cos(x − π/12).

     KINDS, TITLE, generate(rng, ctx, type) -> problem
       problem.values  the parameters (the validator rebuilds every key from them)
       problem.fig     what the page draws: { kind: 'trig'|'quad'|'circle', ... }
     compareForms(a, b, window) -> { pieces: [{ a, b, s }] } for Explore:
       where two expressions are equal, differ, or only one is defined
     EXAMPLES   pairs for Explore
   Text holds TeX between dollar signs; the page renders it (ApPrecalcTex). */
(function(G){
  'use strict';
  var M = G.ApPrecalcMath;
  if(!M) return;
  function E(){ return G.ApPrecalcExpr; }

  /* ------------------------------------------------ exact values */
  // an angle k·π/d as TeX and as typed
  function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ var t = a % b; a = b; b = t; } return a || 1; }
  function ang(k, d){
    var g = gcd(k, d); k /= g; d /= g;
    var v = k * Math.PI / d;
    if(k === 0) return { v: 0, t: '0', s: '0' };
    var sg = k < 0 ? '-' : '', a = Math.abs(k);
    var t = d === 1 ? sg + (a === 1 ? '' : a) + '\\pi' : sg + '\\frac{' + (a === 1 ? '' : a) + '\\pi}{' + d + '}';
    var s = d === 1 ? sg + (a === 1 ? '' : a) + 'pi' : sg + (a === 1 ? '' : a) + 'pi/' + d;
    return { v: v, t: t, s: s, k: k, d: d };
  }
  // trig values: name -> { v, t (TeX), s (typed) }
  var VAL = {
    '0': { v: 0, t: '0', s: '0' }, '1': { v: 1, t: '1', s: '1' }, '-1': { v: -1, t: '-1', s: '-1' },
    'h': { v: 0.5, t: '\\frac{1}{2}', s: '1/2' }, '-h': { v: -0.5, t: '-\\frac{1}{2}', s: '-1/2' },
    'r2': { v: Math.SQRT2 / 2, t: '\\frac{\\sqrt{2}}{2}', s: 'sqrt(2)/2' }, '-r2': { v: -Math.SQRT2 / 2, t: '-\\frac{\\sqrt{2}}{2}', s: '-sqrt(2)/2' },
    'r3': { v: Math.sqrt(3) / 2, t: '\\frac{\\sqrt{3}}{2}', s: 'sqrt(3)/2' }, '-r3': { v: -Math.sqrt(3) / 2, t: '-\\frac{\\sqrt{3}}{2}', s: '-sqrt(3)/2' },
    's3': { v: Math.sqrt(3), t: '\\sqrt{3}', s: 'sqrt(3)' }, '-s3': { v: -Math.sqrt(3), t: '-\\sqrt{3}', s: '-sqrt(3)' },
    't3': { v: Math.sqrt(3) / 3, t: '\\frac{\\sqrt{3}}{3}', s: 'sqrt(3)/3' }, '-t3': { v: -Math.sqrt(3) / 3, t: '-\\frac{\\sqrt{3}}{3}', s: '-sqrt(3)/3' }
  };
  var ABS = 0.001;
  function fracT(v){ for(var q = 1; q <= 80; q++){ var p = Math.round(v * q); if(Math.abs(p / q - v) < 1e-9) return q === 1 ? String(p) : (p < 0 ? '-' : '') + '\\frac{' + Math.abs(p) + '}{' + q + '}'; } return M.fixed(v, 3); }
  function num(answer, mistakes, d){ return { kind: 'num', cell: M.cell(answer, 0, mistakes || [], ABS), d: d == null ? 3 : d }; }
  function ex(answer, vars, domain, mistakes){ var c = M.exprCell(answer, { vars: vars, domain: domain, mistakes: mistakes }); return { kind: 'expr', cell: c }; }
  function step(o, key, label, practice, extra){ o.key = key; o.label = label; o.practice = practice; if(extra) for(var k in extra) o[k] = extra[k]; return o; }
  function shuffled(r, list){ var a = list.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function choiceOf(r, right, wrongs){
    var all = [right].concat(wrongs), seen = {}, list = [];
    all.forEach(function(o){ if(!seen[o[0]]){ seen[o[0]] = 1; list.push(o); } });
    list = shuffled(r, list);
    var c = 0; list.forEach(function(o, i){ if(o === right) c = i; });
    return { kind: 'choice', options: list.map(function(o){ return o[0]; }), correct: c, why: list.map(function(o){ return o[1]; }) };
  }
  // a linear expression a·x + b as TeX and as typed
  function linT(a, b, v){ v = v || 'x'; var s = (a === 1 ? '' : a === -1 ? '-' : a) + v; if(!a) s = ''; if(b) s += (s ? (b < 0 ? ' - ' : ' + ') + Math.abs(b) : String(b)); return s || '0'; }
  function linS(a, b, v){ return linT(a, b, v).replace(/ /g, ''); }

  var GEN = {};
  /* 2.4: a single power of the base */
  GEN['single-power'] = function(r){
    var p = r.pick([2, 3, 5]), m = r.pick(p === 5 ? [2] : p === 3 ? [2, 3] : [2, 3, 4]), big = Math.pow(p, m);
    var a1 = r.pick([1, 1, 2]), b1 = r.pick([0, 0, 1, -1]), a2 = r.pick([1, 2, 3, -1]), b2 = r.pick([1, 2, -1, -2, 3]), op = r.pick(['mul', 'div']);
    var sgn = op === 'mul' ? 1 : -1;
    while(m * a1 + sgn * a2 === 0) a2 = r.pick([1, 2, 3, -1]);
    var A = linS(m * a1, m * b1), Bc = [m * a1 + sgn * a2, m * b1 + sgn * b2], B = linS(Bc[0], Bc[1]);
    var e1 = linT(a1, b1), e2 = linT(a2, b2);
    var shown = big + '^{' + e1 + '}', other = p + '^{' + e2 + '}';
    var text = 'Write $' + (op === 'mul' ? shown + ' \\cdot ' + other : '\\frac{' + shown + '}{' + other + '}') + '$ as a single power of ' + p + '.';
    var s1 = step(ex(A, ['x'], [-2, 2], [{ expr: '(' + linS(a1, b1) + ') + ' + m, why: '$' + big + ' = ' + p + '^{' + m + '}$, and a power of a power MULTIPLIES the exponents: $(' + p + '^{' + m + '})^{' + e1 + '} = ' + p + '^{' + m + '(' + e1 + ')}$.' }].concat(b1 ? [{ expr: linS(m * a1, b1), why: 'Multiply the whole exponent by ' + m + ', the constant too: $' + m + '(' + e1 + ')$.' }] : [])),
      'A', 'First write $' + shown + '$ as $' + p + '^{A}$. Type $A$.', '2.A', { lhs: 'A =' });
    var s2mis = op === 'mul'
      ? [{ expr: '(' + A + ')*(' + linS(a2, b2) + ')', why: 'When you MULTIPLY powers of the same base, ADD the exponents (you multiplied them).' }]
      : [{ expr: '(' + A + ')+(' + linS(a2, b2) + ')', why: 'When you DIVIDE powers of the same base, SUBTRACT the exponents.' }, { expr: '(' + A + ')-' + linS(a2, 0) + '+' + b2, why: 'Subtract the whole exponent of the bottom: put it in brackets, $-(' + e2 + ')$.' }];
    var s2 = step(ex(B, ['x'], [-2, 2], s2mis), 'B', 'So the expression equals $' + p + '^{B}$. Type $B$.', '2.A', { lhs: 'B =' });
    var sol = ['$' + big + ' = ' + p + '^{' + m + '}$, so $' + shown + ' = ' + p + '^{' + m + '(' + e1 + ')} = ' + p + '^{' + linT(m * a1, m * b1) + '}$.',
      (op === 'mul' ? 'Multiplying powers adds exponents' : 'Dividing powers subtracts exponents') + ': $' + p + '^{' + linT(m * a1, m * b1) + '} ' + (op === 'mul' ? '\\cdot' : '\\div') + ' ' + other + ' = ' + p + '^{' + linT(Bc[0], Bc[1]) + '}$.'];
    return { text: text, steps: [s1, s2], solution: sol, values: { p: p, m: m, a1: a1, b1: b1, a2: a2, b2: b2, op: op } };
  };
  /* 2.12: a single logarithm, and where the rewrite holds */
  GEN['single-log'] = function(r){
    var L = r.pick([{ t: '\\ln', s: 'ln' }, { t: '\\log_{2}', s: 'log_2' }, { t: '\\log', s: 'log' }]), c = r.pick([2, 3, 2, 'h']), d = r.pick([1, 2, 3, -1]), k = r.pick([2, 3, 5, 4]), sign = r.pick([1, -1]);
    var cT = c === 'h' ? '\\frac{1}{2}' : String(c), pw = c === 'h' ? 'sqrt(x)' : 'x^' + c, pwT = c === 'h' ? '\\sqrt{x}' : 'x^{' + c + '}';
    var inner = '(x ' + (d < 0 ? '- ' + (-d) : '+ ' + d) + ')', innerS = '(x' + (d < 0 ? '-' + (-d) : '+' + d) + ')';
    var text = 'Write $' + cT + L.t + ' x + ' + L.t + inner + ' ' + (sign > 0 ? '-' : '+') + ' ' + L.t + ' ' + k + '$ as a single logarithm.';
    var B = sign > 0 ? pw + innerS + '/' + k : k + pw + innerS;
    var dom = [Math.max(0.15, -d + 0.15), 4.5];
    var s1 = step(ex(pw, ['x'], dom, [{ expr: (c === 'h' ? 'x/2' : c + 'x'), why: 'The coefficient becomes an EXPONENT: $' + cT + L.t + ' x = ' + L.t + '(' + pwT + ')$, not $' + L.t + '(' + cT + 'x)$.' }]),
      'A', 'Power rule first: $' + cT + L.t + ' x = ' + L.t + '(A)$. Type $A$.', '2.A', { lhs: 'A =' });
    var s2 = step(ex(B, ['x'], dom, [{ expr: pw + ' + ' + innerS + (sign > 0 ? ' - ' : ' + ') + k, why: 'A sum of logs is the log of a PRODUCT, not of a sum: $' + L.t + ' a + ' + L.t + ' b = ' + L.t + '(ab)$.' },
      { expr: sign > 0 ? k + pw + innerS : pw + innerS + '/' + k, why: sign > 0 ? 'SUBTRACTING a log divides: $- ' + L.t + ' ' + k + '$ puts ' + k + ' in the denominator.' : 'ADDING a log multiplies: $+ ' + L.t + ' ' + k + '$ multiplies by ' + k + '.' }]),
      'B', 'So the whole expression is $' + L.t + '(B)$. Type $B$.', '2.A', { lhs: 'B =' });
    var right = ['$x > ' + Math.max(0, -d) + '$', 'Right: the original needs $x > 0$ and $x ' + (d < 0 ? '> ' + (-d) : '> ' + (-d)) + '$; the single log is defined on more, so the two are equal only where the original is defined.'];
    var wr = [['All real $x$', 'The original has $' + L.t + ' x$, so it needs $x > 0$.'], ['$x > ' + (-d) + '$ and $x \\ne 0$', 'That is where the single log is defined. The original also needs $' + L.t + ' x$ to be defined: $x > 0$' + (d < 0 ? ' and $x > ' + (-d) + '$' : '') + '.']];
    if(d < 0) wr.push(['$x > 0$', 'The original also has $' + L.t + inner + '$, so it needs $x > ' + (-d) + '$.']);
    else wr.push(['$x > ' + (-d) + '$', 'That is where $' + L.t + inner + '$ is defined. The original also has $' + L.t + ' x$, so it needs $x > 0$.']);
    wr.push(['$x \\ne 0$', 'That lets in negative $x$, where $' + L.t + ' x$ is undefined.']);
    var s3 = step(choiceOf(r, right, wr), 'dom', 'For which $x$ are the original expression and $' + L.t + '(B)$ equal?', '2.B');
    var sol = ['Power rule: $' + cT + L.t + ' x = ' + L.t + '(' + pwT + ')$.',
      'Product and quotient rules: $' + L.t + '(' + pwT + ') + ' + L.t + inner + ' ' + (sign > 0 ? '-' : '+') + ' ' + L.t + ' ' + k + ' = ' + L.t + (sign > 0 ? '\\left(\\frac{' + pwT + inner + '}{' + k + '}\\right)' : '(' + k + pwT + inner + ')') + '$.',
      'The rewrite holds where the original is defined: $x > ' + Math.max(0, -d) + '$.'];
    return { text: text, steps: [s1, s2, s3], solution: sol, values: { L: L.s, c: c, d: d, k: k, sign: sign } };
  };
  /* 2.13: isolate the exponential, then undo it with a log */
  GEN['exp-eq'] = function(r){
    var useE = r() < 0.6, a = r.pick([2, 3, 4, 5]), k = r.pick([1, 2, 3]), c = r.pick([-5, -3, 1, 4, 7]), iso, b;
    if(useE){ iso = r.pick([2, 3, 4, 5, 6, 7]); b = 'e'; }
    else { b = r.pick([2, 3, 5]); iso = Math.pow(b, r.int(1, 3)) * (r() < 0.5 ? 1 : b + 1); }
    var d = a * iso + c, base = useE ? 'e' : String(b), powT = base + '^{' + (k === 1 ? 'x' : k + 'x') + '}', aPow = a + (useE ? '' : ' \\cdot ') + powT;
    var text = 'Solve $' + aPow + (c < 0 ? ' - ' + (-c) : ' + ' + c) + ' = ' + d + '$ exactly.';
    var lg = function(v){ return useE ? Math.log(v) : Math.log(v) / Math.log(b); }, X = lg(iso) / k;
    var lgT = function(v){ return useE ? '\\ln ' + v : '\\log_{' + b + '} ' + v; };
    var s1 = step(num(iso, [{ value: d - c, why: 'Divide by ' + a + ' too: the power stands alone only when its coefficient is gone.' }, { value: d / a - c, why: 'Undo in the reverse order: first ' + (c < 0 ? 'add ' + (-c) : 'subtract ' + c) + ', then divide by ' + a + '.' }]), 'iso',
      'Isolate the power: $' + powT + ' = $ ?', '2.A');
    var ms = [{ value: lg(d - c) / k, why: 'Isolate the power before taking the log.' }, { value: lg(iso) * k, why: '$' + k + 'x = ' + lgT(iso) + '$, so divide by ' + k + '.' }];
    if(useE) ms.push({ value: iso / k, why: 'Undo $e^{\\cdot}$ with $\\ln$: $' + k + 'x = \\ln ' + iso + '$.' });
    var s2 = step(num(X, k === 1 ? ms.slice(0, 1).concat(useE ? [{ value: iso, why: 'Undo $e^x$ with $\\ln$: $x = \\ln ' + iso + '$.' }] : []) : ms), 'x', 'Solve for $x$. (Exact, like ' + (useE ? 'ln(4)/2' : 'log_2(5)') + ', or three decimals.)', '1.C');
    var sol = ['$' + aPow + ' = ' + (d - c) + '$, so $' + powT + ' = ' + iso + '$.', 'Take ' + (useE ? '$\\ln$' : '$\\log_{' + b + '}$') + ' of both sides: $' + (k === 1 ? 'x' : k + 'x') + ' = ' + lgT(iso) + '$, so $x = ' + (k === 1 ? lgT(iso) : '\\frac{' + lgT(iso) + '}{' + k + '}') + ' \\approx ' + M.fixed(X, 3) + '$.'];
    return { text: text, steps: [s1, s2], solution: sol, values: { a: a, k: k, c: c, d: d, b: useE ? 'e' : b, iso: iso, x: X } };
  };
  /* 2.13: logs to one log, exponential form, then keep only what the domain allows.
     Two forms (tools v2 depth, docs/tools-v2-pcalc-symbolic-steps-brief.md):
       sum     log_b(x + p) + log_b(x + q) = c: the product rule widens the domain, so one root of the quadratic is
               extraneous (both x + p and x + q are negative there) and is rejected;
       single  log_b(x² + sx + t) = c: the argument equals b^c > 0 at both roots, so BOTH stand (rejecting one loses a
               solution).
     N = b^c with b in 2, 3, 5, 10; every root a whole number. */
  var LOGN = [[2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 2], [3, 3], [3, 4], [5, 2], [5, 3], [10, 2]];
  function pairsOf(N){ var o = []; for(var B = 1; B * B < N; B++) if(N % B === 0) o.push([N / B, B]); return o; }
  function xp(p){ return p === 0 ? 'x' : '(x ' + (p < 0 ? '- ' + (-p) : '+ ' + p) + ')'; }
  function xpBare(p){ return p === 0 ? 'x' : 'x ' + (p < 0 ? '- ' + (-p) : '+ ' + p); }
  function quadT(s, t, v){ v = v || 'x'; return v + '^2' + (s ? (s < 0 ? ' - ' : ' + ') + (Math.abs(s) === 1 ? '' : Math.abs(s)) + v : '') + (t ? (t < 0 ? ' - ' : ' + ') + Math.abs(t) : ''); }
  GEN['log-eq'] = function(r){
    var bc = r.pick(LOGN), b = bc[0], c = bc[1], N = Math.pow(b, c), Lt = b === 10 ? '\\log' : '\\log_{' + b + '}', steps, sol, text, values;
    var expo = [{ value: b * c, why: '$' + Lt + ' M = ' + c + '$ means $M = ' + b + '^{' + c + '}$, not $' + b + ' \\cdot ' + c + '$.' }];
    if(Math.pow(c, b) !== N && Math.pow(c, b) < 1e6) expo.push({ value: Math.pow(c, b), why: 'The base is ' + b + ': $M = ' + b + '^{' + c + '}$, not $' + c + '^{' + b + '}$.' });
    var prs = pairsOf(N).filter(function(x){ return x[0] - x[1] <= 14; });
    if(prs.length && r() < 0.6){
      var AB = r.pick(prs), A = AB[0], B = AB[1], p = r.int(-4, 4), q = p - (A - B), x1 = A - p, x2 = -B - p;
      var lhsT = Lt + ' ' + xp(p) + ' + ' + Lt + ' ' + xp(q), prodT = xp(p) + xp(q);
      if(p === 0 && q !== 0) prodT = 'x' + xp(q); else if(q === 0) prodT = 'x' + xp(p);
      var s = p + q, t = p * q - N;
      text = 'Solve $' + lhsT + ' = ' + c + '$.';
      steps = [
        step(num(N, expo, 0), 'N', 'Product rule, then exponential form: $' + prodT + ' = $ ?', '2.A'),
        step(num(1, [{ value: 2, why: 'The quadratic has two roots, but at $x = ' + x2 + '$ both $' + xpBare(p) + '$ and $' + xpBare(q) + '$ are negative, so $' + Lt + ' ' + xp(p) + '$ is undefined there. The product rule widened the domain: reject $x = ' + x2 + '$.' }, { value: 0, why: 'At $x = ' + x1 + '$ both inputs are positive ($' + A + '$ and $' + B + '$), so it is a solution.' }], 0), 'count',
          'Rewritten, $' + quadT(s, t) + ' = 0$ has roots $' + Math.min(x1, x2) + '$ and $' + Math.max(x1, x2) + '$. Check each in the ORIGINAL equation: how many solutions does it have?', '2.B'),
        step(num(x1, [{ value: x2, why: 'At $x = ' + x2 + '$ the inputs $' + xpBare(p) + '$ and $' + xpBare(q) + '$ are negative: a log of a negative number is undefined. Reject it.' }], 0), 'x', 'What is the solution?', '1.C')
      ];
      sol = ['Product rule: $' + Lt + '\\left[' + prodT + '\\right] = ' + c + '$, so $' + prodT + ' = ' + b + '^{' + c + '} = ' + N + '$.',
        'Then $' + quadT(s, t) + ' = 0$, so $x = ' + x1 + '$ or $x = ' + x2 + '$.',
        'Check in the original: at $x = ' + x2 + '$, $' + xpBare(p) + ' = ' + (x2 + p) + '$ and a log needs a positive input, so reject it. At $x = ' + x1 + '$ the inputs are $' + A + '$ and $' + B + '$. The only solution is $x = ' + x1 + '$.'];
      values = { form: 'sum', b: b, c: c, p: p, q: q, x1: x1, x2: x2, n: 1 };
    } else {
      var r1 = r.int(-6, 6), r2 = r.int(-6, 6);
      while(r2 === r1) r2 = r.int(-6, 6);
      var lo = Math.min(r1, r2), hi = Math.max(r1, r2), ss = -(lo + hi), tt = lo * hi + N;
      var argT = quadT(ss, tt);
      text = 'Solve $' + Lt + '(' + argT + ') = ' + c + '$.';
      steps = [
        step(num(N, expo, 0), 'N', 'Exponential form: $' + argT + ' = $ ?', '2.A'),
        step(num(2, [{ value: 1, why: 'At both roots the input $' + argT + '$ equals $' + N + '$, which is positive, so both are solutions. Rejecting one loses a solution.' }, { value: 0, why: 'Substitute each root: the input of the log is $' + N + '$ at both, so both work.' }], 0), 'count',
          'Then $' + quadT(ss, tt - N) + ' = 0$ has roots $' + lo + '$ and $' + hi + '$. Check each in the ORIGINAL equation: how many solutions does it have?', '2.B'),
        step(num(hi, [{ value: lo, why: 'That is the smaller solution; both stand, and this asks for the larger.' }], 0), 'x', 'What is the larger solution?', '1.C')
      ];
      sol = ['Exponential form: $' + argT + ' = ' + b + '^{' + c + '} = ' + N + '$, so $' + quadT(ss, tt - N) + ' = 0$ and $x = ' + lo + '$ or $x = ' + hi + '$.',
        'Check: at each root the input of the log equals $' + N + ' > 0$, so both are solutions: $x = ' + lo + '$ and $x = ' + hi + '$.'];
      values = { form: 'single', b: b, c: c, s: ss, t: tt, x1: lo, x2: hi, n: 2 };
    }
    return { text: text, steps: steps, solution: sol, values: values };
  };
  /* 2.13: quadratic in a power (e^x, 2^x, 3^x): u = b^x > 0 rejects a root that is negative.
     Roots u1, u2 whole numbers from -5 to 9 (not 0); 0, 1 or 2 real solutions. */
  GEN['quad-ex'] = function(r){
    var B = r() < 0.6 ? 'e' : r.pick([2, 3]), u1 = 0, u2 = 0;
    while(!u1 || !u2 || u1 === u2){ u1 = r.int(-5, 9); u2 = r.int(-5, 9); }
    if(u1 < 0 && u2 < 0 && r() < 0.6) u2 = -u2;      // both negative (no solution) stays rarer
    var p = -(u1 + u2), cc = u1 * u2, pos = [u1, u2].filter(function(u){ return u > 0; }).sort(function(a, b){ return a - b; }), neg = [u1, u2].filter(function(u){ return u < 0; });
    var bT = B === 'e' ? 'e' : String(B), powT = bT + '^{x}', sqT = B === 'e' ? 'e^{2x}' : (B * B) + '^{x}', sqS = B === 'e' ? 'e^(2x)' : (B * B) + '^x';
    var mid = p === 0 ? '' : (p < 0 ? ' - ' : ' + ') + (Math.abs(p) === 1 ? '' : Math.abs(p) + (B === 'e' ? '' : ' \\cdot ')) + powT, tail = cc < 0 ? ' - ' + (-cc) : ' + ' + cc;
    var text = 'Solve $' + sqT + mid + tail + ' = 0$ for all real $x$.';
    var lg = function(u){ return B === 'e' ? Math.log(u) : Math.log(u) / Math.log(B); };
    var lgT = function(u){ return B === 'e' ? '\\ln ' + u : '\\log_{' + B + '} ' + u; };
    var uq = 'u^2' + (p === 0 ? '' : (p < 0 ? '-' : '+') + (Math.abs(p) === 1 ? '' : Math.abs(p)) + 'u') + (cc < 0 ? '-' + (-cc) : '+' + cc);
    var sqWhy = B === 'e' ? '$e^{2x} = (e^x)^2 = u^2$, not $2u$.' : '$' + sqT + ' = (' + B + '^{x})^2 = u^2$, not $' + (B * B) + 'u$.';
    var steps = [
      step(ex(uq, ['u'], [-3, 3], [{ expr: (B === 'e' ? '2u' : (B * B) + 'u') + uq.slice(3), why: sqWhy }]), 'u', 'Let $u = ' + powT + '$. Write the left side as a quadratic in $u$.', '2.A', { lhs: '0 =' })
    ];
    var fac = '(u ' + (u1 < 0 ? '+ ' + (-u1) : '- ' + u1) + ')(u ' + (u2 < 0 ? '+ ' + (-u2) : '- ' + u2) + ')';
    var cntMis = pos.length === 1 ? [{ value: 2, why: 'The root $u = ' + neg[0] + '$ gives $' + powT + ' = ' + neg[0] + '$, which has no solution: $' + powT + ' > 0$ for every real $x$. Reject it.' }]
      : pos.length === 2 ? [{ value: 1, why: 'Both roots, $u = ' + pos[0] + '$ and $u = ' + pos[1] + '$, are positive, so each gives a solution.' }]
      : [{ value: 2, why: 'Both roots are negative, and $' + powT + ' > 0$ for every real $x$: neither gives a solution.' }, { value: 1, why: 'Both roots are negative, and $' + powT + ' > 0$ for every real $x$: neither gives a solution.' }];
    steps.push(step(num(pos.length, cntMis, 0), 'count', 'The quadratic factors as $' + fac + ' = 0$. How many real solutions $x$ are there?', '2.B'));
    var ex1 = B === 'e' ? 'ln(5)' : 'log_' + B + '(5)';
    if(pos.length) steps.push(step(num(lg(pos[0]), [{ value: pos[0], why: '$u = ' + pos[0] + '$ is the value of $' + powT + '$. Solve $' + powT + ' = ' + pos[0] + '$: $x = ' + lgT(pos[0]) + '$.' }].concat(neg.length && Math.abs(lg(-neg[0]) - lg(pos[0])) > 1e-9 ? [{ value: lg(-neg[0]), why: '$' + lgT(-neg[0]) + '$ solves $' + powT + ' = ' + (-neg[0]) + '$, not $' + powT + ' = ' + neg[0] + '$, which has no solution.' }] : []), 3), 'x1',
      pos.length === 1 ? 'What is the solution? (Exact, like ' + ex1 + ', or three decimals.)' : 'What is the smaller solution? (Exact, like ' + ex1 + ', or three decimals.)', '1.C'));
    if(pos.length === 2) steps.push(step(num(lg(pos[1]), [{ value: pos[1], why: 'That is $' + powT + '$. Solve $' + powT + ' = ' + pos[1] + '$: $x = ' + lgT(pos[1]) + '$.' }], 3), 'x2', 'And the larger solution?', '1.C'));
    var sol = ['With $u = ' + powT + '$: $' + quadT(p, cc, 'u') + ' = ' + fac + ' = 0$, so $u = ' + u1 + '$ or $u = ' + u2 + '$.',
      neg.length === 2 ? 'Both values are negative and $' + powT + ' > 0$ for every $x$: the equation has no real solution.' : neg.length ? '$' + powT + ' = ' + neg[0] + '$ has no solution, since $' + powT + ' > 0$ for every $x$. Reject it.' : 'Both values of $u$ are positive.',
      pos.length ? pos.map(function(u){ return '$' + powT + ' = ' + u + '$ gives $x = ' + lgT(u) + (u === 1 ? ' = 0' : ' \\approx ' + M.fixed(lg(u), 3)) + '$.'; }).join(' ') : 'No value of $x$ works.'];
    return { text: text, steps: steps, solution: sol, values: { B: B, u1: u1, u2: u2, p: p, c: cc }, fig: { kind: 'quad', u1: u1, u2: u2, base: B } };
  };
  /* 3.9: inverse trig values in the principal range, then a composition */
  var INV = {
    arcsin: { t: '\\sin^{-1}', range: '[-\\frac{\\pi}{2}, \\frac{\\pi}{2}]', args: { '-1': [-1, 2], '-r3': [-1, 3], '-r2': [-1, 4], '-h': [-1, 6], 'h': [1, 6], 'r2': [1, 4], 'r3': [1, 3], '1': [1, 2], '0': [0, 1] } },
    arccos: { t: '\\cos^{-1}', range: '[0, \\pi]', args: { '-1': [1, 1], '-r3': [5, 6], '-r2': [3, 4], '-h': [2, 3], 'h': [1, 3], 'r2': [1, 4], 'r3': [1, 6], '1': [0, 1], '0': [1, 2] } },
    arctan: { t: '\\tan^{-1}', range: '(-\\frac{\\pi}{2}, \\frac{\\pi}{2})', args: { '-s3': [-1, 3], '-1': [-1, 4], '-t3': [-1, 6], 't3': [1, 6], '1': [1, 4], 's3': [1, 3], '0': [0, 1] } }
  };
  var TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41], [28, 45, 53]];
  GEN['inv-trig'] = function(r){
    var fn = r.pick(['arcsin', 'arccos', 'arctan']), I = INV[fn], keys = Object.keys(I.args).filter(function(k){ return k !== '0' && k !== '1' && k !== '-1' || r() < 0.15; }), key = r.pick(keys), v = VAL[key], A = ang(I.args[key][0], I.args[key][1]);
    // slips: an angle with the same sine (cosine, tangent) outside the range; tan^-1 as 1/tan
    var ms = [];
    if(fn === 'arcsin' && A.v !== 0){ ms.push({ value: Math.PI - A.v, why: 'Same sine, but outside the range of $\\sin^{-1}$, which is ' + '$' + I.range + '$.' }); if(A.v < 0) ms.push({ value: A.v + 2 * Math.PI, why: 'Same sine, but $\\sin^{-1}$ gives an angle in $' + I.range + '$: a negative angle here.' }); }
    if(fn === 'arccos' && A.v !== 0){ ms.push({ value: -A.v, why: 'Same cosine, but $\\cos^{-1}$ gives an angle in $' + I.range + '$, never negative.' }); ms.push({ value: 2 * Math.PI - A.v, why: 'Same cosine, but outside the range $' + I.range + '$.' }); }
    if(fn === 'arctan'){ ms.push({ value: A.v + Math.PI, why: 'Same tangent, but outside the range of $\\tan^{-1}$, $' + I.range + '$.' }); ms.push({ value: 1 / Math.tan(v.v), why: '$\\tan^{-1} x$ is the INVERSE function (an angle), not $\\frac{1}{\\tan x}$.' }); }
    if(fn === 'arcsin' && v.v) ms.push({ value: 1 / Math.sin(v.v), why: '$\\sin^{-1} x$ is the INVERSE function (an angle), not $\\frac{1}{\\sin x}$.' });
    var s1 = step(num(A.v, ms), 'v', 'Evaluate $' + I.t + '\\left(' + v.t + '\\right)$ exactly. (Type pi for $\\pi$, like 2pi/3.)', '1.C');
    // the composition: outer of (inner of p/q) with a right triangle
    var tri = r.pick(TRIPLES), inner = r.pick(['arcsin', 'arccos']), outer = inner === 'arcsin' ? r.pick(['cos', 'tan']) : r.pick(['sin', 'tan']), sg = r.pick([1, -1]);
    var x = sg * tri[0] / tri[2], th = inner === 'arcsin' ? Math.asin(x) : Math.acos(x), val = outer === 'cos' ? Math.cos(th) : outer === 'sin' ? Math.sin(th) : Math.tan(th);
    var xT = (sg < 0 ? '-' : '') + '\\frac{' + tri[0] + '}{' + tri[2] + '}';
    var cms = [{ value: -val, why: 'Check the sign: $\\theta = ' + INV[inner].t + '\\left(' + xT + '\\right)$ is in ' + (inner === 'arcsin' ? (sg > 0 ? 'quadrant I' : 'quadrant IV') : (sg > 0 ? 'quadrant I' : 'quadrant II')) + ', where $\\' + outer + '$ is ' + (val > 0 ? 'positive' : 'negative') + '.' },
      { value: outer === 'tan' ? 1 / val : tri[2] / tri[1], why: outer === 'tan' ? 'Tangent is opposite over adjacent: check which side is which in the triangle.' : 'Use the third side over the hypotenuse: $\\frac{' + tri[1] + '}{' + tri[2] + '}$.' }];
    var s2 = step(num(val, cms), 'comp', 'Evaluate $\\' + outer + '\\left(' + INV[inner].t + '\\left(' + xT + '\\right)\\right)$ exactly.', '1.C');
    var thT = '\\theta = ' + INV[inner].t + '\\left(' + xT + '\\right)';
    var sol = ['$' + I.t + '\\left(' + v.t + '\\right)$ is the angle in $' + I.range + '$ whose ' + { arcsin: 'sine', arccos: 'cosine', arctan: 'tangent' }[fn] + ' is $' + v.t + '$: $' + A.t + '$.',
      'Let $' + thT + '$. Then $\\' + inner.slice(3) + ' \\theta = ' + xT + '$ with $\\theta$ in ' + (inner === 'arcsin' ? '$[-\\frac{\\pi}{2}, \\frac{\\pi}{2}]$' : '$[0, \\pi]$') + '. A right triangle with sides ' + tri.join(', ') + ' gives $\\' + outer + ' \\theta = ' + fracT(val) + '$, with the sign of $\\' + outer + '$ where $\\theta$ lies.'];
    return { text: 'Evaluate exactly. Each inverse trig function gives one angle, in its principal range.', steps: [s1, s2], solution: sol,
      values: { fn: fn, key: key, ang: A.v, inner: inner, outer: outer, x: x, val: val }, fig: { kind: 'circle', fn: fn, ang: A.v, v: v.v } };
  };
  /* Trig values as n/d·√s (tools v2 depth): the name, TeX, typed form, and the angles in [0, 2π) where sin, cos or tan
     takes it, in units of π/24 (so a solution of f(2x) = v, half of one of them, is still a whole unit). */
  var TV = {
    '0': [0, 1, 1], 'h': [1, 2, 1], '-h': [-1, 2, 1], '1': [1, 1, 1], '-1': [-1, 1, 1], 'r2': [1, 2, 2], '-r2': [-1, 2, 2], 'r3': [1, 2, 3], '-r3': [-1, 2, 3],
    's3': [1, 1, 3], '-s3': [-1, 1, 3], 't3': [1, 3, 3], '-t3': [-1, 3, 3], '2': [2, 1, 1], '-2': [-2, 1, 1], 'th': [3, 2, 1], '-th': [-3, 2, 1]
  };
  var TV_VAL = function(k){ var q = TV[k]; return q[0] / q[1] * Math.sqrt(q[2]); };
  function tvTex(k){ var q = TV[k], n = Math.abs(q[0]), s = q[2] === 1 ? '' : '\\sqrt{' + q[2] + '}', top = (n === 1 && s ? '' : n) + s; return (q[0] < 0 ? '-' : '') + (q[1] === 1 ? top : '\\frac{' + top + '}{' + q[1] + '}'); }
  // angles (units of π/24) in [0, 48) where f equals the value
  var ANG24 = {
    sin: { '0': [0, 24], 'h': [4, 20], '-h': [28, 44], '1': [12], '-1': [36], 'r2': [6, 18], '-r2': [30, 42], 'r3': [8, 16], '-r3': [32, 40] },
    cos: { '0': [12, 36], 'h': [8, 40], '-h': [16, 32], '1': [0], '-1': [24], 'r2': [6, 42], '-r2': [18, 30], 'r3': [4, 44], '-r3': [20, 28] },
    tan: { '0': [0, 24], '1': [6, 30], '-1': [18, 42], 's3': [8, 32], '-s3': [16, 40], 't3': [4, 28], '-t3': [20, 44] }
  };
  function solsOf(f, key, k){
    var base = ANG24[f][key] || [], out = [];
    base.forEach(function(u){ for(var j = 0; j < k; j++){ var x = (u + 48 * j) / k; if(x < 48 - 1e-9) out.push(x); } });
    return out.sort(function(a, b){ return a - b; });
  }
  function a24(u){ return ang(Math.round(u), 24); }
  var QUADS_OF = { sin: { pos: 'quadrants I and II', neg: 'quadrants III and IV' }, cos: { pos: 'quadrants I and IV', neg: 'quadrants II and III' }, tan: { pos: 'quadrants I and III', neg: 'quadrants II and IV' } };
  function fx(f, k){ return '\\' + f + (k === 1 ? ' x' : '(' + k + 'x)'); }
  function cf(n){ return n === 1 ? '' : n === -1 ? '-' : String(n); }
  /* 3.10: every solution in [0, 2π) of A·f(kx) + B = C (k = 1 or 2). */
  GEN['trig-eq'] = function(r){
    var f = r.pick(['sin', 'sin', 'cos', 'cos', 'tan']), keys = Object.keys(ANG24[f]), key = r.pick(keys), q = TV[key], v = TV_VAL(key);
    var k = r() < 0.3 ? 2 : 1, m = r.pick([1, 1, 2, 3]), A = q[1] * m, Bv = 0, Cv, lhs, rhs, eqT;
    if(q[2] === 1){
      var B = r.pick([0, 0, -5, -3, -1, 1, 2, 4, 6]), C = A * v + B;
      lhs = cf(A) + fx(f, k) + (B ? (B < 0 ? ' - ' + (-B) : ' + ' + B) : ''); rhs = String(C); Bv = B; Cv = C;
    } else {
      var R = m * Math.abs(q[0]), RT = (R === 1 ? '' : R) + '\\sqrt{' + q[2] + '}';
      lhs = cf(A) + fx(f, k) + (q[0] > 0 ? ' - ' : ' + ') + RT; rhs = '0'; Bv = -m * q[0] * Math.sqrt(q[2]); Cv = 0;
    }
    eqT = lhs + ' = ' + rhs;
    var sols = solsOf(f, key, k), n = sols.length, X = sols.map(function(u){ return u * Math.PI / 24; });
    var where = v === 0 ? 'on an axis' : QUADS_OF[f][v > 0 ? 'pos' : 'neg'];
    var cnt = [];
    if(k === 2) cnt.push({ value: n / 2, why: 'As $x$ runs over $[0, 2\\pi)$, $2x$ runs over $[0, 4\\pi)$: two full turns, so each angle comes back once more. Divide every angle in $[0, 4\\pi)$ by 2.' });
    if(n >= 2) cnt.push({ value: 1, why: 'There is another angle where $\\' + f + '$ takes this value: ' + (f === 'tan' ? 'tangent repeats every half turn.' : v === 0 ? 'look at both ends of the axis.' : 'look in the other quadrant where $\\' + f + '$ has this sign.') });
    if(n === 1) cnt.push({ value: n * 2, why: '$\\' + f + '$ equals $' + tvTex(key) + '$ at only one angle per turn (a top, bottom or end of the circle).' });
    cnt = cnt.filter(function(c, i, all){ return c.value !== n && all.findIndex(function(d){ return d.value === c.value; }) === i; });
    var ex1 = k === 2 ? 'pi/8' : '7pi/6';
    var cands = [];
    if(k === 2) solsOf(f, key, 1).forEach(function(u){ cands.push({ value: u * Math.PI / 24, why: 'That angle solves $\\' + f + ' x = ' + tvTex(key) + '$. Here $2x$ is that angle, so divide by 2 (and look for the second turn).' }); });
    if(k === 1 && v !== 0 && f !== 'tan') ANG24[f][key.charAt(0) === '-' ? key.slice(1) : '-' + key] && ANG24[f][key.charAt(0) === '-' ? key.slice(1) : '-' + key].forEach(function(u){ cands.push({ value: u * Math.PI / 24, why: 'At that angle $\\' + f + ' x$ has the wrong sign: $\\' + f + ' x = ' + tvTex(key) + '$ needs ' + where + '.' }); });
    function slipsFor(i){
      var out = cands.filter(function(c){ return !X.some(function(s){ return Math.abs(s - c.value) < 1e-9; }); });
      if(n > 1){ var o = i === 0 ? X[n - 1] : X[0]; out.push({ value: o, why: i === 0 ? 'That is the largest solution; this asks for the smallest.' : 'That is the smallest solution; this asks for the largest.' }); }
      return out.filter(function(c, j, all){ return all.findIndex(function(d){ return Math.abs(d.value - c.value) < 1e-9; }) === j; });
    }
    var steps = [
      step(num(v, [{ value: -v, why: 'Check the sign when you move the constant across.' }].filter(function(x){ return x.value !== v; }), 3), 'iso', 'Isolate the trig function: $' + fx(f, k) + ' = $ ?', '2.A'),
      step(num(n, cnt, 0), 'count', 'How many solutions does it have in $[0, 2\\pi)$?', '2.B'),
      step(num(X[0], slipsFor(0), 3), 'x1', (n === 1 ? 'The solution in $[0, 2\\pi)$?' : 'The smallest solution in $[0, 2\\pi)$?') + ' (Exact, like ' + ex1 + '.)', '1.C')
    ];
    if(n > 1) steps.push(step(num(X[n - 1], slipsFor(1), 3), 'x2', n === 2 ? 'And the larger one?' : 'And the largest one?', '1.C'));
    var list = sols.map(function(u){ return a24(u).t; });
    var sol = ['Isolate: $' + fx(f, k) + ' = ' + tvTex(key) + '$.',
      (k === 2 ? 'Let $\\theta = 2x$. As $x$ runs over $[0, 2\\pi)$, $\\theta$ runs over $[0, 4\\pi)$. ' : '') + '$\\' + f + (k === 2 ? ' \\theta' : ' x') + ' = ' + tvTex(key) + '$ ' + (v === 0 ? 'on the axis' : 'in ' + where) + ': ' + solsOf(f, key, 1).map(function(u){ return '$' + a24(u).t + '$'; }).join(' and ') + (k === 2 ? ', and those plus $2\\pi$.' : '.'),
      (k === 2 ? 'Divide by 2: ' : 'So ') + '$x = ' + list.join(', ') + '$' + (n === 1 ? ', the only solution.' : ': ' + n + ' solutions.')];
    return { text: 'Solve $' + eqT + '$ for $0 \\le x < 2\\pi$.', steps: steps, solution: sol,
      values: { f: f, k: k, key: key, v: v, A: A, Bv: Bv, Cv: Cv, sols: X, eq: eqT }, fig: { kind: 'trig', f: f, k: k, v: v, sols: X } };
  };
  /* 3.10 with 3.12: a trig equation that is quadratic in sin x or cos x: write it in one function (a Pythagorean or
     double-angle identity first, in some forms), factor, keep every root in [−1, 1], find every solution. Moving
     everything to one side and factoring keeps sin x = 0; dividing by sin x would lose it. */
  var FACT_ROOTS = ['0', 'h', '-h', '1', '-1'], FACT_BAD = ['2', '-2', 'th', '-th'];
  GEN['trig-factor'] = function(r){
    var f = r.pick(['sin', 'cos']), g = f === 'sin' ? 'cos' : 'sin', k1 = r.pick(FACT_ROOTS), k2;
    do { k2 = r() < 0.25 ? r.pick(FACT_BAD) : r.pick(FACT_ROOTS); } while(k2 === k1);
    var q1 = TV[k1], q2 = TV[k2], m = r.pick([1, 1, 2]);
    // (q1d·u − q1n)(q2d·u − q2n)·m = a u² + b u + c
    var a = m * q1[1] * q2[1], b = -m * (q1[1] * q2[0] + q2[1] * q1[0]), c = m * q1[0] * q2[0];
    var forms = ['plain'];
    if(c === 0) forms.push('split', 'split');
    forms.push('pyth');
    if(a === 2) forms.push('dbl');
    var form = r.pick(forms), F = '\\' + f, G = '\\' + g;
    function term(co, t, first){ if(!co) return ''; var s = co < 0 ? (first ? '-' : ' - ') : (first ? '' : ' + '), A = Math.abs(co); return s + (t ? (A === 1 ? '' : A) + t : A); }
    function join(parts){ var o = '', first = true; parts.forEach(function(p){ var t = term(p[0], p[1], first); if(t){ o += t; first = false; } }); return o || '0'; }
    var eqT;
    if(form === 'plain') eqT = join([[a, F + '^2 x'], [b, F + ' x'], [c, '']]) + ' = 0';
    else if(form === 'split') eqT = join([[a, F + '^2 x']]) + ' = ' + join([[-b, F + ' x']]);
    else if(form === 'pyth') eqT = join([[-a, G + '^2 x'], [b, F + ' x'], [a + c, '']]) + ' = 0';
    else eqT = join([[f === 'cos' ? 1 : -1, '\\cos(2x)'], [b, F + ' x'], [c + (f === 'cos' ? 1 : 1), '']]) + ' = 0';
    var roots = [k1, k2].map(function(k){ return { k: k, v: TV_VAL(k), ok: Math.abs(TV_VAL(k)) <= 1 }; }).sort(function(x, y){ return x.v - y.v; });
    var sols = [];
    roots.forEach(function(R){ if(R.ok) sols = sols.concat(solsOf(f, R.k, 1)); });
    sols = sols.filter(function(u, i, all){ return all.indexOf(u) === i; }).sort(function(x, y){ return x - y; });
    var n = sols.length, X = sols.map(function(u){ return u * Math.PI / 24; });
    var zero = roots.filter(function(R){ return R.k === '0'; })[0], bad = roots.filter(function(R){ return !R.ok; })[0];
    var idT = form === 'pyth' ? 'Use $' + G + '^2 x = 1 - ' + F + '^2 x$ first, so only $' + F + ' x$ is left. ' : form === 'dbl' ? 'Use $\\cos(2x) = ' + (f === 'cos' ? '2\\cos^2 x - 1' : '1 - 2\\sin^2 x') + '$ first. ' : '';
    var steps = [
      step(num(roots[0].v, [{ value: roots[1].v, why: 'That is the larger root; this asks for the smaller.' }, { value: -roots[0].v, why: 'Check the sign: a factor $(d u - n)$ is zero at $u = \\frac{n}{d}$.' }].filter(function(x){ return Math.abs(x.value - roots[0].v) > 1e-9; }), 3), 'r1',
        idT + 'Let $u = ' + F + ' x$: the equation becomes a quadratic in $u$. Its smaller root?', '2.A'),
      step(num(roots[1].v, [{ value: roots[0].v, why: 'That is the smaller root.' }, { value: -roots[1].v, why: 'Check the sign: a factor $(d u - n)$ is zero at $u = \\frac{n}{d}$.' }].filter(function(x){ return Math.abs(x.value - roots[1].v) > 1e-9; }), 3), 'r2', 'And its larger root?', '2.A')
    ];
    var cnt = [];
    if(zero && n > solsOf(f, '0', 1).length) cnt.push({ value: n - 2, why: 'Dividing by $' + F + ' x$ throws away $' + F + ' x = 0$ and its two solutions. Move everything to one side and factor instead.' });
    if(bad) cnt.push({ value: n + 2, why: '$' + F + ' x = ' + tvTex(bad.k) + '$ has no solution: $' + F + ' x$ is always between $-1$ and $1$.' });
    cnt.push({ value: roots.filter(function(R){ return R.ok; }).length, why: 'Each root of the quadratic is a value of $' + F + ' x$, and most values are taken at two angles in $[0, 2\\pi)$. Count the angles.' });
    cnt = cnt.filter(function(c, i, all){ return c.value !== n && c.value >= 0 && all.findIndex(function(d){ return d.value === c.value; }) === i; });
    steps.push(step(num(n, cnt, 0), 'count', 'How many solutions $x$ are there in $[0, 2\\pi)$?', '2.B'));
    function slips(i){ var out = []; if(n > 1) out.push({ value: i ? X[0] : X[n - 1], why: i ? 'That is the smallest solution; this asks for the largest.' : 'That is the largest solution; this asks for the smallest.' }); return out; }
    if(n) steps.push(step(num(X[0], slips(0), 3), 'x1', (n === 1 ? 'The solution in $[0, 2\\pi)$?' : 'The smallest solution in $[0, 2\\pi)$?') + ' (Exact, like 5pi/6.)', '1.C'));
    if(n > 1) steps.push(step(num(X[n - 1], slips(1), 3), 'x2', n === 2 ? 'And the larger one?' : 'And the largest one?', '1.C'));
    var facT = roots.map(function(R){ var q = TV[R.k]; return q[0] === 0 ? 'u' : '(' + (q[1] === 1 ? '' : q[1]) + 'u ' + (q[0] < 0 ? '+ ' + (-q[0]) : '- ' + q[0]) + ')'; }).join('');
    var sol = [(idT ? idT.replace(/ first\. $/, '.').replace(/ first, so .*$/, '.') + ' ' : '') + 'With $u = ' + F + ' x$: $' + (m === 1 ? '' : m) + facT + ' = 0$, so $u = ' + tvTex(roots[0].k) + '$ or $u = ' + tvTex(roots[1].k) + '$.',
      roots.map(function(R){ return R.ok ? '$' + F + ' x = ' + tvTex(R.k) + '$ gives $x = ' + solsOf(f, R.k, 1).map(function(u){ return a24(u).t; }).join('$ or $x = ') + '$.' : '$' + F + ' x = ' + tvTex(R.k) + '$ has no solution, since $-1 \\le ' + F + ' x \\le 1$.'; }).join(' '),
      n ? 'Every solution in $[0, 2\\pi)$: $x = ' + sols.map(function(u){ return a24(u).t; }).join(', ') + '$.' : 'No solution in $[0, 2\\pi)$.'];
    return { text: 'Solve $' + eqT + '$ for $0 \\le x < 2\\pi$.', steps: steps, solution: sol,
      values: { f: f, form: form, a: a, b: b, c: c, k1: k1, k2: k2, roots: roots.map(function(R){ return R.v; }), sols: X, eq: eqT } };
  };
  /* 3.12: a single sine, cosine or tangent (sum and difference, double angle, Pythagorean), with the angle ax.
     The last step asks for the whole function, cos(A), not its inside A: it is graded by value against the key's
     function (form 'trig' with fn: the asked function), so every equal single function of that kind is right (cos(π/12 − x) = cos(x − π/12) as cosine is
     even; sin(π − A) = sin A; tan(A + π) = tan A). Review fix M2, 2026-12-23. */
  var IDS = ['sum-sin', 'dif-sin', 'sum-cos', 'dif-cos', 'dbl-sin', 'dbl-cos', 'tan-dbl', 'tan-pyth'];
  function axT(a){ return a === 1 ? 'x' : a + 'x'; }
  function axP(a){ return a === 1 ? ' x' : '(' + a + 'x)'; }
  function fnStep(fn, inner, dom, mis, label){
    var c = ex(fn + '(' + inner + ')', ['x'], dom, mis.map(function(m){ return { expr: fn + '(' + m.expr + ')', why: m.why }; }));
    c.cell.expr.form = { type: 'trig', fn: fn, say: 'a single ' + { sin: 'sine', cos: 'cosine', tan: 'tangent' }[fn] };
    return step(c, 'A', label, '2.A');
  }
  GEN['trig-id'] = function(r){
    var id = r.pick(IDS), K = r.pick([3, 4, 6, 8, 12]), C = r.pick([2, 4, 6, 8, 10]), a = r.pick([1, 1, 2, 3]), dv = r.pick([0, 1, 2]), m = r.pick([1, 2, 3, 4]), steps = [], sol = [], text, dom = [-1.2 / a, 1.2 / a];
    var Ka = 'pi/' + K, KT = '\\frac{\\pi}{' + K + '}', A = axT(a), S = '\\sin' + axP(a), Co = '\\cos' + axP(a);
    var typeIt = function(fn, eg){ return ' Type the whole ' + fn + ', like ' + eg + '.'; };
    if(id !== 'tan-dbl' && id !== 'tan-pyth') m = 1;
    if(/^(sum|dif)-/.test(id)){
      var sn = id.slice(4), plus = id.slice(0, 3) === 'sum', inner = A + (plus ? '+' : '-') + Ka;
      text = sn === 'sin' ? S + '\\cos' + KT + (plus ? ' + ' : ' - ') + Co + '\\sin' + KT : Co + '\\cos' + KT + (plus ? ' - ' : ' + ') + S + '\\sin' + KT;
      var mis = [{ expr: A + (plus ? '-' : '+') + Ka, why: sn === 'cos' ? '$\\cos(a \\pm b) = \\cos a\\cos b \\mp \\sin a\\sin b$: the sign inside is the opposite of the sign between the terms.' : '$\\sin(a \\pm b) = \\sin a\\cos b \\pm \\cos a\\sin b$: the sign inside matches the sign between the terms.' }];
      if(a !== 1) mis.push({ expr: 'x' + (plus ? '+' : '-') + Ka, why: 'The angle is $' + A + '$: keep it whole inside the identity.' });
      steps.push(fnStep(sn, inner, [-2, 2], mis, 'Match it to one identity and write it as a single ' + (sn === 'sin' ? 'sine' : 'cosine') + ', $\\' + sn + '(A)$.' + typeIt(sn === 'sin' ? 'sine' : 'cosine', sn + '(2x+pi/5)')));
      sol.push((sn === 'sin' ? '$\\sin(a ' + (plus ? '+' : '-') + ' b) = \\sin a\\cos b ' + (plus ? '+' : '-') + ' \\cos a\\sin b$' : '$\\cos(a ' + (plus ? '+' : '-') + ' b) = \\cos a\\cos b ' + (plus ? '-' : '+') + ' \\sin a\\sin b$') + ' with $a = ' + A + '$ and $b = ' + KT + '$.',
        'So the expression is $\\' + sn + '\\left(' + A + ' ' + (plus ? '+' : '-') + ' ' + KT + '\\right)$' + (sn === 'cos' && !plus ? ', which is also $\\cos\\left(' + KT + ' - ' + A + '\\right)$ since cosine is even.' : '.'));
      text = 'Rewrite $' + text + '$ as a single ' + (sn === 'sin' ? 'sine' : 'cosine') + '.';
    } else if(id === 'dbl-sin'){
      text = 'Rewrite $' + C + S + Co + '$ as a multiple of a single sine.';
      steps.push(step(num(C / 2, [{ value: C, why: '$2\\sin\\theta\\cos\\theta = \\sin(2\\theta)$ uses up a factor 2: $' + C + S + Co + ' = ' + (C / 2) + '(2' + S + Co + ')$.' }], 0), 'k', 'Write it as $k\\sin(A)$. What is $k$?', '2.A'));
      steps.push(fnStep('sin', 2 * a + 'x', [-2, 2], [{ expr: A, why: 'The double-angle identity doubles the angle: $2\\sin\\theta\\cos\\theta = \\sin(2\\theta)$ with $\\theta = ' + A + '$.' }, { expr: '(' + A + ')^2', why: 'Double the angle: $' + (2 * a) + 'x$, not a square.' }], 'And the single sine $\\sin(A)$?' + typeIt('sine', 'sin(5x)')));
      sol.push('$\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta$ with $\\theta = ' + A + '$, so $' + C + S + Co + ' = ' + (C / 2 === 1 ? '' : C / 2) + '\\sin(' + (2 * a) + 'x)$.');
    } else if(id === 'dbl-cos'){
      var forms = [Co.replace('\\cos', '\\cos^2') + ' - ' + S.replace('\\sin', '\\sin^2'), '1 - 2' + S.replace('\\sin', '\\sin^2'), '2' + Co.replace('\\cos', '\\cos^2') + ' - 1'], ft = forms[dv];
      text = 'Rewrite $' + ft + '$ as a single cosine.';
      steps.push(fnStep('cos', 2 * a + 'x', [-2, 2], [{ expr: A, why: 'Each double-angle form of cosine doubles the angle: $' + ['\\cos^2\\theta - \\sin^2\\theta', '1 - 2\\sin^2\\theta', '2\\cos^2\\theta - 1'][dv] + ' = \\cos(2\\theta)$ with $\\theta = ' + A + '$.' }, { expr: '(' + A + ')^2', why: 'Double the angle: $' + (2 * a) + 'x$, not a square.' }], 'Match it to a double-angle identity: it equals a single cosine, $\\cos(A)$.' + typeIt('cosine', 'cos(5x)')));
      sol.push('$' + ['\\cos^2\\theta - \\sin^2\\theta', '1 - 2\\sin^2\\theta', '2\\cos^2\\theta - 1'][dv] + ' = \\cos(2\\theta)$ with $\\theta = ' + A + '$, so the expression is $\\cos(' + (2 * a) + 'x)$.');
    } else {
      // tan-dbl and tan-pyth: two forms each (dv), a factor m in front (review fix S5: more distinct problems)
      var two = dv === 1, mT = m === 1 ? '' : String(m), mS = m === 1 ? '' : m + '*', A2 = axP(2 * a), tanWhy = [], nStep, dStep;
      var Co2 = Co.replace('\\cos', '\\cos^2'), S2 = S.replace('\\sin', '\\sin^2');
      if(id === 'tan-dbl'){
        if(!two){
          text = 'Rewrite $\\frac{' + mT + '\\sin' + A2 + '}{1 + \\cos' + A2 + '}$ as ' + (m === 1 ? 'a single tangent' : 'a multiple of a single tangent') + '.';
          nStep = step(ex(mS + '2sin(' + A + ')cos(' + A + ')', ['x'], dom, [{ expr: mS + '2sin(' + A + ')', why: '$\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta$, not $2\\sin\\theta$.' }]), 'n', 'Double angle on top: $' + mT + '\\sin' + A2 + ' = $', '2.A', { lhs: mT + '\\sin' + A2 + ' =' });
          dStep = step(ex('2cos(' + A + ')^2', ['x'], dom, [{ expr: '1+2cos(' + A + ')', why: '$\\cos(2\\theta) = 2\\cos^2\\theta - 1$, so $1 + \\cos(2\\theta) = 2\\cos^2\\theta$.' }, { expr: '2cos(' + A + ')^2 - 1', why: 'That is $\\cos(2\\theta)$ alone; add the 1.' }]), 'd', 'Double angle below: $1 + \\cos' + A2 + ' = $', '2.A', { lhs: '1 + \\cos' + A2 + ' =' });
          sol.push('With $\\theta = ' + A + '$: $\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta$ and $1 + \\cos(2\\theta) = 1 + (2\\cos^2\\theta - 1) = 2\\cos^2\\theta$.', '$\\frac{' + (m === 1 ? '' : mT + '\\cdot ') + '2\\sin\\theta\\cos\\theta}{2\\cos^2\\theta} = ' + mT + '\\frac{\\sin\\theta}{\\cos\\theta} = ' + mT + '\\tan' + axP(a) + '$, where $\\cos\\theta \\ne 0$.');
        } else {
          text = 'Rewrite $\\frac{' + mT + (m === 1 ? '' : '(') + '1 - \\cos' + A2 + (m === 1 ? '' : ')') + '}{\\sin' + A2 + '}$ as ' + (m === 1 ? 'a single tangent' : 'a multiple of a single tangent') + '.';
          nStep = step(ex(mS + '2sin(' + A + ')^2', ['x'], dom, [{ expr: mS + '2cos(' + A + ')^2', why: '$2\\cos^2\\theta$ is $1 + \\cos(2\\theta)$. Use the form with sine: $1 - \\cos(2\\theta) = 1 - (1 - 2\\sin^2\\theta) = 2\\sin^2\\theta$.' }, { expr: mS + '(1-2sin(' + A + ')^2)', why: 'That is $\\cos(2\\theta)$ itself; subtract it from 1.' }]), 'n', 'Double angle on top: $' + mT + (m === 1 ? '' : '(') + '1 - \\cos' + A2 + (m === 1 ? '' : ')') + ' = $', '2.A', { lhs: mT + (m === 1 ? '' : '(') + '1 - \\cos' + A2 + (m === 1 ? '' : ')') + ' =' });
          dStep = step(ex('2sin(' + A + ')cos(' + A + ')', ['x'], dom, [{ expr: '2sin(' + A + ')', why: '$\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta$, not $2\\sin\\theta$.' }]), 'd', 'Double angle below: $\\sin' + A2 + ' = $', '2.A', { lhs: '\\sin' + A2 + ' =' });
          sol.push('With $\\theta = ' + A + '$: $1 - \\cos(2\\theta) = 1 - (1 - 2\\sin^2\\theta) = 2\\sin^2\\theta$ and $\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta$.', '$\\frac{' + (m === 1 ? '' : mT + '\\cdot ') + '2\\sin^2\\theta}{2\\sin\\theta\\cos\\theta} = ' + mT + '\\frac{\\sin\\theta}{\\cos\\theta} = ' + mT + '\\tan' + axP(a) + '$, where $\\sin\\theta\\cos\\theta \\ne 0$.');
        }
        tanWhy = [{ expr: 2 * a + 'x', why: 'After canceling, the fraction is $\\frac{\\sin\\theta}{\\cos\\theta} = \\tan\\theta$ with $\\theta = ' + A + '$: the angle is halved back.' }];
      } else {
        if(!two){
          text = 'Rewrite $\\frac{' + mT + (m === 1 ? '' : '(') + '1 - ' + Co2 + (m === 1 ? '' : ')') + '}{' + S + Co + '}$ as ' + (m === 1 ? 'a single tangent' : 'a multiple of a single tangent') + '.';
          nStep = step(ex(mS + 'sin(' + A + ')^2', ['x'], dom, [{ expr: mS + 'cos(' + A + ')^2', why: '$\\sin^2\\theta + \\cos^2\\theta = 1$, so $1 - \\cos^2\\theta = \\sin^2\\theta$.' }, { expr: mS + '(1-cos(' + A + '))', why: '$1 - \\cos^2\\theta$ is not $1 - \\cos\\theta$: use $\\sin^2\\theta + \\cos^2\\theta = 1$.' }]), 'n', 'Pythagorean identity on top: $' + mT + (m === 1 ? '' : '(') + '1 - ' + Co2 + (m === 1 ? '' : ')') + ' = $', '2.A', { lhs: mT + (m === 1 ? '' : '(') + '1 - ' + Co2 + (m === 1 ? '' : ')') + ' =' });
          sol.push('$1 - \\cos^2\\theta = \\sin^2\\theta$ (Pythagorean identity), with $\\theta = ' + A + '$.', '$\\frac{' + mT + '\\sin^2\\theta}{\\sin\\theta\\cos\\theta} = ' + mT + '\\frac{\\sin\\theta}{\\cos\\theta} = ' + mT + '\\tan' + axP(a) + '$, where $\\sin\\theta\\cos\\theta \\ne 0$.');
        } else {
          text = 'Rewrite $\\frac{' + mT + S + Co + '}{1 - ' + S2 + '}$ as ' + (m === 1 ? 'a single tangent' : 'a multiple of a single tangent') + '.';
          dStep = step(ex('cos(' + A + ')^2', ['x'], dom, [{ expr: 'sin(' + A + ')^2', why: '$\\sin^2\\theta + \\cos^2\\theta = 1$, so $1 - \\sin^2\\theta = \\cos^2\\theta$.' }, { expr: '1-sin(' + A + ')', why: '$1 - \\sin^2\\theta$ is not $1 - \\sin\\theta$: use $\\sin^2\\theta + \\cos^2\\theta = 1$.' }]), 'd', 'Pythagorean identity below: $1 - ' + S2 + ' = $', '2.A', { lhs: '1 - ' + S2 + ' =' });
          sol.push('$1 - \\sin^2\\theta = \\cos^2\\theta$ (Pythagorean identity), with $\\theta = ' + A + '$.', '$\\frac{' + mT + '\\sin\\theta\\cos\\theta}{\\cos^2\\theta} = ' + mT + '\\frac{\\sin\\theta}{\\cos\\theta} = ' + mT + '\\tan' + axP(a) + '$, where $\\cos\\theta \\ne 0$.');
        }
        tanWhy = [{ expr: 2 * a + 'x', why: 'After canceling, the fraction is $\\frac{\\sin\\theta}{\\cos\\theta} = \\tan\\theta$: the angle stays $' + A + '$.' }];
      }
      if(nStep) steps.push(nStep);
      if(dStep) steps.push(dStep);
      if(m !== 1) steps.push(step(num(m, id === 'tan-dbl' ? [{ value: 2 * m, why: 'The 2s from the identities cancel: only the factor $' + m + '$ in front is left.' }] : [], 0), 'k', 'Write it as $k\\tan(A)$. What is $k$?', '2.A'));
      steps.push(fnStep('tan', A, dom, tanWhy, (m === 1 ? 'So the expression is a single tangent, $\\tan(A)$.' : 'And the single tangent $\\tan(A)$?') + typeIt('tangent', 'tan(5x)')));
    }
    return { text: text, steps: steps, solution: sol, values: { id: id, K: K, C: C, a: a, dv: dv, m: m } };
  };

  var KINDS = ['single-power', 'single-log', 'exp-eq', 'log-eq', 'quad-ex', 'inv-trig', 'trig-eq', 'trig-factor', 'trig-id'];
  var TITLE = { 'single-power': 'A single power', 'single-log': 'A single logarithm', 'exp-eq': 'Exponential equations', 'log-eq': 'Logarithmic equations', 'quad-ex': 'Quadratic in a power', 'trig-factor': 'Trig equations by factoring', 'inv-trig': 'Inverse trig values', 'trig-eq': 'Every solution in an interval', 'trig-id': 'A single sine, cosine or tangent' };
  function generate(r, ctx, type){
    var list = ctx.types || [ctx.kind || ctx.id], t = type && list.indexOf(type) > -1 ? type : list[0];
    if(!GEN[t]) throw new Error('symbolic-steps: unknown kind ' + t);
    var p = GEN[t](r, ctx);
    p.ctx = ctx.id; p.type = t; p.topic = ctx.topic; p.title = TITLE[t];
    return p;
  }

  /* ------------------------------------------------ Explore: is a rewrite equal? */
  /* compareForms(a, b, [lo, hi]) -> { ok, error, pieces: [{ a, b, s }] }: the window
     cut into pieces where s is 'same' (both defined and equal), 'diff' (both
     defined, not equal), 'a' (only the first defined), 'b' (only the second),
     'none'. */
  function compareForms(a, b, win){
    win = win || [-4, 4];
    var X = E(), fa, fb;
    try { fa = X.fn(a); } catch(e){ return { ok: false, error: 'First: ' + e.message }; }
    try { fb = X.fn(b); } catch(e){ return { ok: false, error: 'Second: ' + e.message }; }
    var N = 800, pieces = [], cur = null;
    function kind(x){
      var ya = fa(x), yb = fb(x), da = isFinite(ya) && Math.abs(ya) < 1e9, db = isFinite(yb) && Math.abs(yb) < 1e9;
      return da && db ? (Math.abs(ya - yb) <= 1e-7 * Math.max(1, Math.abs(ya), Math.abs(yb)) ? 'same' : 'diff') : da ? 'a' : db ? 'b' : 'none';
    }
    for(var i = 0; i <= N; i++){
      var x = win[0] + (win[1] - win[0]) * (i + 0.5) / (N + 1), s = kind(x);
      if(cur && cur.s === s) cur.b = x; else { cur = { a: x, b: x, s: s }; pieces.push(cur); }
    }
    // single stray samples (an asymptote's neighbour) are absorbed
    pieces = pieces.filter(function(p, i){ return p.b > p.a || (i === 0 || i === pieces.length - 1) || pieces.length < 3; });
    // each boundary found by bisection, then snapped to a round number when it is one
    for(var j = 1; j < pieces.length; j++){
      var lo = pieces[j - 1].b, hi = pieces[j].a, sl = pieces[j - 1].s;
      for(var k = 0; k < 40; k++){ var m = (lo + hi) / 2; if(kind(m) === sl) lo = m; else hi = m; }
      var bd = (lo + hi) / 2, rd = Math.round(bd * 20) / 20;
      if(Math.abs(rd - bd) < 1e-6) bd = rd;
      pieces[j - 1].b = bd; pieces[j].a = bd;
    }
    if(pieces.length){ pieces[0].a = win[0]; pieces[pieces.length - 1].b = win[1]; }
    return { ok: true, pieces: pieces, fa: fa, fb: fb };
  }
  /* ------------------------------------------------ Explore, tools v2 (docs/tools-v2-pcalc-symbolic-steps-brief.md) */
  /* Tab 1, Same or not?: an expression and three rewrites. Each rewrite: e (typed form, evaluated), t (TeX), p (plain,
     for the picture), take (the takeaway once the glass has seen every stretch). Windows avoid nothing: compareForms
     finds the stretches. */
  var PI_ = Math.PI;
  var FORMS = [
    { id: 'lnsq', e: 'ln(x^2)', t: '\\ln(x^2)', p: 'ln(x²)', win: [-4, 4], rw: [
      { e: '2ln(x)', t: '2\\ln x', p: '2 ln x', take: 'ln(x²) = 2 ln x only for x > 0: for x < 0, ln(x²) is defined and 2 ln x is not.' },
      { e: '2ln|x|', t: '2\\ln|x|', p: '2 ln|x|', take: 'ln(x²) = 2 ln|x| for every x ≠ 0: the absolute value keeps the negative x.' },
      { e: '(ln(x))^2', t: '(\\ln x)^2', p: '(ln x)²', take: '(ln x)² is not ln(x²): the power rule moves an exponent INSIDE the log to the front, not outside.' }] },
    { id: 'log8x', e: 'log_2(8x)', t: '\\log_2(8x)', p: 'log₂(8x)', win: [-2, 6], rw: [
      { e: '3 + log_2(x)', t: '3 + \\log_2 x', p: '3 + log₂ x', take: 'log₂(8x) = log₂ 8 + log₂ x = 3 + log₂ x for every x > 0 (product rule).' },
      { e: '3log_2(x)', t: '3\\log_2 x', p: '3 log₂ x', take: 'log₂(8x) is not 3 log₂ x: 8 is a factor, not an exponent. They meet at one point only.' },
      { e: '8 + log_2(x)', t: '8 + \\log_2 x', p: '8 + log₂ x', take: 'The product rule adds log₂ 8 = 3, not 8 itself.' }] },
    { id: 'expsum', e: 'e^(x+2)', t: 'e^{x + 2}', p: 'eˣ⁺²', win: [-3, 2], rw: [
      { e: 'e^x*e^2', t: 'e^{x} \\cdot e^{2}', p: 'eˣ · e²', take: 'e^(x + 2) = eˣ · e² for every x: adding exponents multiplies powers.' },
      { e: 'e^x + e^2', t: 'e^{x} + e^{2}', p: 'eˣ + e²', take: 'A sum in the exponent is a product of powers, never a sum of powers.' },
      { e: '2e^x', t: '2e^{x}', p: '2eˣ', take: 'e^(x + 2) = e² · eˣ ≈ 7.389 eˣ, not 2eˣ: e² is not 2.' }] },
    { id: 'lnprod', e: 'ln(x+1) + ln(x-1)', t: '\\ln(x + 1) + \\ln(x - 1)', p: 'ln(x+1) + ln(x−1)', win: [-4, 4], rw: [
      { e: 'ln(x^2-1)', t: '\\ln(x^2 - 1)', p: 'ln(x² − 1)', take: 'Equal for x > 1. For x < −1 only ln(x² − 1) is defined: combining logs widens the domain, which is where extraneous solutions come from.' },
      { e: 'ln(2x)', t: '\\ln(2x)', p: 'ln(2x)', take: 'A sum of logs is the log of a PRODUCT: (x + 1)(x − 1), not (x + 1) + (x − 1).' },
      { e: 'ln(x+1)*ln(x-1)', t: '\\ln(x + 1)\\ln(x - 1)', p: 'ln(x+1)·ln(x−1)', take: 'Adding logs is not multiplying them: the product rule multiplies the INSIDES.' }] },
    { id: 'sqrtsq', e: 'sqrt(x^2)', t: '\\sqrt{x^2}', p: '√(x²)', win: [-4, 4], rw: [
      { e: 'abs(x)', t: '|x|', p: '|x|', take: '√(x²) = |x| for every x: a square root is never negative.' },
      { e: 'x', t: 'x', p: 'x', take: '√(x²) = x only for x ≥ 0; for x < 0 it is −x.' },
      { e: '-x', t: '-x', p: '−x', take: '√(x²) = −x only for x ≤ 0.' }] },
    { id: 'asinsin', e: 'arcsin(sin(x))', t: '\\sin^{-1}(\\sin x)', p: 'sin⁻¹(sin x)', win: [-4, 4], rw: [
      { e: 'x', t: 'x', p: 'x', take: 'sin⁻¹(sin x) = x only for −π/2 ≤ x ≤ π/2: sin⁻¹ always gives an angle in that range.' },
      { e: 'pi - x', t: '\\pi - x', p: 'π − x', take: 'sin⁻¹(sin x) = π − x only for π/2 ≤ x ≤ 3π/2.' },
      { e: 'sin(x)', t: '\\sin x', p: 'sin x', take: 'sin⁻¹ undoes sin (on its range); it does not leave sin x behind.' }] },
    { id: 'sin2x', e: 'sin(2x)', t: '\\sin(2x)', p: 'sin(2x)', win: [-3.5, 3.5], rw: [
      { e: '2sin(x)cos(x)', t: '2\\sin x\\cos x', p: '2 sin x cos x', take: 'sin(2x) = 2 sin x cos x for every x (double angle).' },
      { e: '2sin(x)', t: '2\\sin x', p: '2 sin x', take: 'Doubling the angle is not doubling the sine: sin(2x) ≠ 2 sin x.' },
      { e: 'sin(x)cos(x)', t: '\\sin x\\cos x', p: 'sin x cos x', take: 'sin x cos x is half of sin(2x): the identity has a 2.' }] },
    { id: 'cos2x', e: 'cos(x)^2 - sin(x)^2', t: '\\cos^2 x - \\sin^2 x', p: 'cos²x − sin²x', win: [-3.5, 3.5], rw: [
      { e: 'cos(2x)', t: '\\cos(2x)', p: 'cos(2x)', take: 'cos²x − sin²x = cos(2x) for every x (double angle).' },
      { e: '1 - 2sin(x)^2', t: '1 - 2\\sin^2 x', p: '1 − 2 sin²x', take: 'Also equal everywhere: replace cos²x by 1 − sin²x.' },
      { e: '1', t: '1', p: '1', take: 'cos²x + sin²x = 1; with a minus sign it is cos(2x), not 1.' }] }
  ];
  var EXAMPLES = [];
  FORMS.forEach(function(F){ F.rw.forEach(function(R){ EXAMPLES.push([F.e, R.e]); }); });

  /* Tab 2, Solve: an equation solved one move at a time. A line is { t: TeX or [TeX, 'or', TeX], L, R: [..] } with L
     and R typed expressions in x (each side is drawn: its crossings are the solutions). A stage offers moves; each move
     is { ok, rule (1 to 3 words), say (the rule written out, plain), line, effect (what changes, plain) }. A move with
     ok false keeps the equation's look but changes its crossings (the picture says lost or not a solution); it can only
     be undone. The last stage checks in the original: its line has the original sides and names any rejected value. */
  var EQS = [
    { id: 'logsum', name: 'log₂ x + log₂(x − 2) = 3', win: [-4, 7], t: '\\log_2 x + \\log_2(x - 2) = 3', L: 'log_2(x) + log_2(x - 2)', R: ['3'],
      sol: 'x = 4', take: 'Solution: x = 4. The product rule let x < 0 in, so the root x = −2 had to be checked in the original and thrown out.',
      stages: [
        [{ ok: true, rule: 'Product rule', say: 'log a + log b = log(ab)', t: '\\log_2\\big(x(x - 2)\\big) = 3', L: 'log_2(x(x - 2))', R: ['3'], effect: 'x < 0 is allowed now' },
         { ok: false, rule: 'Add the insides', say: 'log a + log b = log(a + b)?', t: '\\log_2(2x - 2) = 3', L: 'log_2(2x - 2)', R: ['3'], effect: 'not a log rule' }],
        [{ ok: false, rule: 'Times 3', say: 'log₂ M = 3 means M = 2 · 3?', t: 'x(x - 2) = 6', L: 'x(x - 2)', R: ['6'], effect: 'log₂ M = 3 means M = 2³' },
         { ok: true, rule: 'Exponential form', say: 'log₂ M = 3 means M = 2³', t: 'x(x - 2) = 8', L: 'x(x - 2)', R: ['8'], effect: 'the log is gone' }],
        [{ ok: true, rule: 'Factor', say: 'x² − 2x − 8 = (x − 4)(x + 2)', t: '(x - 4)(x + 2) = 0', L: '(x - 4)(x + 2)', R: ['0'], effect: 'one side is 0' }],
        [{ ok: true, rule: 'Zero product', say: 'ab = 0 means a = 0 or b = 0', t: ['x = 4', 'or', 'x = -2'], L: 'x', R: ['4', '-2'], effect: 'two candidates' }],
        [{ ok: false, rule: 'Keep both', say: 'keep every root', t: ['x = 4', 'or', 'x = -2'], L: 'x', R: ['4', '-2'], effect: 'not checked' },
         { ok: true, rule: 'Check', say: 'put each root back in the original', t: 'x = 4', L: 'log_2(x) + log_2(x - 2)', R: ['3'], final: true, reject: [[-2, 'log₂(−2) is undefined']], effect: 'x = −2 rejected' }]
      ] },
    { id: 'lnpow', name: '2 ln x = ln(x + 6)', win: [-6, 7], t: '2\\ln x = \\ln(x + 6)', L: '2ln(x)', R: ['ln(x + 6)'],
      sol: 'x = 3', take: 'Solution: x = 3. Writing 2 ln x as ln(x²) let x < 0 in, so x = −2 had to be thrown out.',
      stages: [
        [{ ok: false, rule: 'Cancel the logs', say: '2 ln x = ln(x + 6) means 2x = x + 6?', t: '2x = x + 6', L: '2x', R: ['x + 6'], effect: 'the 2 is outside the log' },
         { ok: true, rule: 'Power rule', say: 'c ln a = ln(aᶜ)', t: '\\ln(x^2) = \\ln(x + 6)', L: 'ln(x^2)', R: ['ln(x + 6)'], effect: 'x < 0 is allowed now' }],
        [{ ok: true, rule: 'Logs equal', say: 'ln a = ln b means a = b', t: 'x^2 = x + 6', L: 'x^2', R: ['x + 6'], effect: 'the logs are gone' }],
        [{ ok: true, rule: 'Factor', say: 'x² − x − 6 = (x − 3)(x + 2)', t: '(x - 3)(x + 2) = 0', L: '(x - 3)(x + 2)', R: ['0'], effect: 'one side is 0' }],
        [{ ok: true, rule: 'Zero product', say: 'ab = 0 means a = 0 or b = 0', t: ['x = 3', 'or', 'x = -2'], L: 'x', R: ['3', '-2'], effect: 'two candidates' }],
        [{ ok: true, rule: 'Check', say: 'put each root back in the original', t: 'x = 3', L: '2ln(x)', R: ['ln(x + 6)'], final: true, reject: [[-2, 'ln(−2) is undefined']], effect: 'x = −2 rejected' },
         { ok: false, rule: 'Keep both', say: 'keep every root', t: ['x = 3', 'or', 'x = -2'], L: 'x', R: ['3', '-2'], effect: 'not checked' }]
      ] },
    { id: 'quadex', name: 'e²ˣ − eˣ − 6 = 0', win: [-3, 2.5], t: 'e^{2x} - e^{x} - 6 = 0', L: 'e^(2x) - e^x - 6', R: ['0'],
      sol: 'x = ln 3', take: 'Solution: x = ln 3 ≈ 1.099. The root u = −2 gives eˣ = −2, which has no solution: eˣ > 0 for every x.',
      stages: [
        [{ ok: true, rule: 'Substitute u', say: 'u = eˣ, so e²ˣ = (eˣ)² = u²', t: 'u^2 - u - 6 = 0', L: 'e^(2x) - e^x - 6', R: ['0'], effect: 'the same equation, renamed' },
         { ok: false, rule: 'Split the ln', say: 'take ln term by term?', t: '2x - x = \\ln 6', L: '2x - x', R: ['ln(6)'], effect: 'ln does not split a sum' }],
        [{ ok: true, rule: 'Factor', say: 'u² − u − 6 = (u − 3)(u + 2)', t: '(u - 3)(u + 2) = 0', L: '(e^x - 3)(e^x + 2)', R: ['0'], effect: 'one side is 0' }],
        [{ ok: true, rule: 'Zero product', say: 'ab = 0 means a = 0 or b = 0', t: ['e^{x} = 3', 'or', 'e^{x} = -2'], L: 'e^x', R: ['3', '-2'], effect: 'eˣ = −2 never crosses' }],
        [{ ok: false, rule: 'ln of −2', say: 'ln(−2) = −ln 2?', t: ['x = \\ln 3', 'or', 'x = -\\ln 2'], L: 'x', R: ['ln(3)', '-ln(2)'], effect: 'ln(−2) is undefined' },
         { ok: true, rule: 'Take ln', say: 'eˣ = 3 means x = ln 3', t: 'x = \\ln 3', L: 'e^(2x) - e^x - 6', R: ['0'], final: true, reject: [], effect: 'eˣ = −2 has no solution' }]
      ] },
    { id: 'expiso', name: '3 · 2ˣ⁺¹ − 5 = 19', win: [-2, 5], t: '3 \\cdot 2^{x + 1} - 5 = 19', L: '3*2^(x + 1) - 5', R: ['19'],
      sol: 'x = 2', take: 'Solution: x = 2. Undo the outside first (add 5, divide by 3), then the power.',
      stages: [
        [{ ok: false, rule: 'Split the log', say: 'take log₂ term by term?', t: '\\log_2 3 + (x + 1) - \\log_2 5 = \\log_2 19', L: 'log_2(3) + x + 1 - log_2(5)', R: ['log_2(19)'], effect: 'a log does not split a difference' },
         { ok: true, rule: 'Add 5', say: 'the same to both sides', t: '3 \\cdot 2^{x + 1} = 24', L: '3*2^(x + 1)', R: ['24'], effect: 'the power is closer to alone' }],
        [{ ok: true, rule: 'Divide by 3', say: 'the same to both sides', t: '2^{x + 1} = 8', L: '2^(x + 1)', R: ['8'], effect: 'the power stands alone' },
         { ok: false, rule: 'Merge into base', say: '3 · 2ˣ⁺¹ = 6ˣ⁺¹?', t: '6^{x + 1} = 24', L: '6^(x + 1)', R: ['24'], effect: 'only the 2 has the exponent' }],
        [{ ok: true, rule: 'Same base', say: '8 = 2³, and equal powers of 2 have equal exponents', t: 'x + 1 = 3', L: 'x + 1', R: ['3'], effect: 'the exponent comes down' }],
        [{ ok: true, rule: 'Subtract 1', say: 'the same to both sides', t: 'x = 2', L: '3*2^(x + 1) - 5', R: ['19'], final: true, reject: [], effect: 'checked: 3 · 2³ − 5 = 19' }]
      ] },
    { id: 'sinfac', name: '2 sin²x = sin x', win: [0, 2 * PI_], trig: true, t: '2\\sin^2 x = \\sin x', L: '2sin(x)^2', R: ['sin(x)'],
      sol: 'x = 0, π/6, 5π/6, π', take: 'Four solutions: 0, π/6, 5π/6 and π. Dividing by sin x would throw away sin x = 0 and lose x = 0 and x = π.',
      stages: [
        [{ ok: false, rule: 'Cancel sin x', say: 'divide both sides by sin x?', t: '2\\sin x = 1', L: '2sin(x)', R: ['1'], effect: 'sin x = 0 is thrown away' },
         { ok: true, rule: 'One side 0', say: 'subtract sin x from both sides', t: '2\\sin^2 x - \\sin x = 0', L: '2sin(x)^2 - sin(x)', R: ['0'], effect: 'nothing is lost' }],
        [{ ok: true, rule: 'Factor', say: 'take out the common sin x', t: '\\sin x(2\\sin x - 1) = 0', L: 'sin(x)(2sin(x) - 1)', R: ['0'], effect: 'a product is 0' }],
        [{ ok: true, rule: 'Zero product', say: 'ab = 0 means a = 0 or b = 0', t: ['\\sin x = 0', 'or', '\\sin x = \\frac{1}{2}'], L: 'sin(x)', R: ['0', '1/2'], effect: 'two values of sin x' }],
        [{ ok: true, rule: 'Unit circle', say: 'every angle in [0, 2π) with that sine', t: 'x = 0, \\frac{\\pi}{6}, \\frac{5\\pi}{6}, \\pi', L: '2sin(x)^2', R: ['sin(x)'], final: true, reject: [], effect: 'four solutions' }]
      ] },
    { id: 'cosdbl', name: 'cos(2x) = cos x', win: [0, 2 * PI_], trig: true, t: '\\cos(2x) = \\cos x', L: 'cos(2x)', R: ['cos(x)'],
      sol: 'x = 0, 2π/3, 4π/3', take: 'Three solutions: 0, 2π/3 and 4π/3. The double-angle identity puts everything in cos x.',
      stages: [
        [{ ok: true, rule: 'Double angle', say: 'cos(2x) = 2cos²x − 1', t: '2\\cos^2 x - 1 = \\cos x', L: '2cos(x)^2 - 1', R: ['cos(x)'], effect: 'only cos x is left' },
         { ok: false, rule: 'Double the cosine', say: 'cos(2x) = 2 cos x?', t: '2\\cos x = \\cos x', L: '2cos(x)', R: ['cos(x)'], effect: 'not an identity' }],
        [{ ok: true, rule: 'One side 0', say: 'subtract cos x from both sides', t: '2\\cos^2 x - \\cos x - 1 = 0', L: '2cos(x)^2 - cos(x) - 1', R: ['0'], effect: 'a quadratic in cos x' }],
        [{ ok: true, rule: 'Factor', say: '2u² − u − 1 = (2u + 1)(u − 1)', t: '(2\\cos x + 1)(\\cos x - 1) = 0', L: '(2cos(x) + 1)(cos(x) - 1)', R: ['0'], effect: 'a product is 0' }],
        [{ ok: true, rule: 'Zero product', say: 'ab = 0 means a = 0 or b = 0', t: ['\\cos x = -\\frac{1}{2}', 'or', '\\cos x = 1'], L: 'cos(x)', R: ['-1/2', '1'], effect: 'two values of cos x' }],
        [{ ok: true, rule: 'Unit circle', say: 'every angle in [0, 2π) with that cosine', t: 'x = 0, \\frac{2\\pi}{3}, \\frac{4\\pi}{3}', L: 'cos(2x)', R: ['cos(x)'], final: true, reject: [], effect: 'three solutions' }]
      ] },
    { id: 'samebase', name: '4ˣ = 8ˣ⁻¹', win: [-1, 5], t: '4^{x} = 8^{x - 1}', L: '4^x', R: ['8^(x - 1)'],
      sol: 'x = 3', take: 'Solution: x = 3. Write both sides as powers of one base; then the exponents are equal.',
      stages: [
        [{ ok: false, rule: 'Exponents now', say: 'set x = x − 1 right away?', t: 'x = x - 1', L: 'x', R: ['x - 1'], effect: 'the bases differ' },
         { ok: true, rule: 'Powers of 2', say: '4 = 2² and 8 = 2³', t: '2^{2x} = 2^{3x - 3}', L: '2^(2x)', R: ['2^(3x - 3)'], effect: 'one base on both sides' }],
        [{ ok: true, rule: 'Equal exponents', say: '2ᵃ = 2ᵇ means a = b', t: '2x = 3x - 3', L: '2x', R: ['3x - 3'], effect: 'a line' }],
        [{ ok: true, rule: 'Solve the line', say: 'subtract 2x, add 3', t: 'x = 3', L: '4^x', R: ['8^(x - 1)'], final: true, reject: [], effect: 'checked: 4³ = 8² = 64' }]
      ] }
  ];
  /* The crossings of y = L(x) and y = R_i(x) on [a, b]: sign changes of L − R between samples (not across a jump),
     refined by bisection, plus exact touches; trig windows snap to a multiple of π/24. Returns sorted x values. */
  function crossings(L, Rs, win, n){
    var X = E(), fl = X.fn(L), out = [], a = win[0], b = win[1], N = n || 1600, h = (b - a) / N;
    Rs.forEach(function(rs){
      var fr = X.fn(rs), d = function(x){ var u = fl(x), v = fr(x); return isFinite(u) && isFinite(v) && Math.abs(u) < 1e7 && Math.abs(v) < 1e7 ? u - v : NaN; };
      var px = a, py = d(a);
      if(Math.abs(py) < 1e-9) out.push(a);
      for(var i = 1; i <= N; i++){
        var x = a + i * h, y = d(x);
        if(Math.abs(y) < 1e-9){ out.push(x); }
        else if(isFinite(py) && isFinite(y) && Math.abs(py) >= 1e-9 && py * y < 0){
          var lo = px, hi = x, flo = py;
          for(var k = 0; k < 60; k++){ var m = (lo + hi) / 2, fm = d(m); if(!isFinite(fm)) break; if(fm * flo <= 0) hi = m; else { lo = m; flo = fm; } }
          var r = (lo + hi) / 2, gap = Math.abs(d(r));
          if(isFinite(gap) && gap < 1e-6 * Math.max(1, Math.abs(fl(r)))) out.push(r);
        }
        px = x; py = y;
      }
    });
    out.sort(function(p, q){ return p - q; });
    var uniq = out.filter(function(x, i){ return !i || x - out[i - 1] > h * 1.5; });
    return uniq.map(function(x){ var u = Math.round(x / (Math.PI / 24)); return Math.abs(u * Math.PI / 24 - x) < 1e-6 ? u * Math.PI / 24 : x; }).filter(function(x){ return x >= a - 1e-9 && x < b - 1e-9; });
  }

  M.register('symbolicSteps', { ang: ang, VAL: VAL, INV: INV, KINDS: KINDS, TITLE: TITLE, GEN: GEN, generate: generate, compareForms: compareForms, EXAMPLES: EXAMPLES, FORMS: FORMS, EQS: EQS, crossings: crossings, TV: TV, tvTex: tvTex, solsOf: solsOf });
})(typeof window !== 'undefined' ? window : globalThis);
