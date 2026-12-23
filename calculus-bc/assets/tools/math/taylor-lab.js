/* Taylor lab: the model (docs/apcalcbc-architecture.md, "Trainers"; spec section 6). OWNED BY
   THIS TOOL ONLY (builder T1). Registers ApCalcMath.taylorLab; pure functions, no DOM, so
   scripts/lib/apcalcbc-tool-checks/taylor-lab.mjs runs it in node with the code the page runs.

   Explore
     FUNCS                        the gallery: { id, chip, tex, f(x), d(k, t) (the kth derivative),
                                    lo, hi (domain), view, centers: [a, b], alt(c, t) }
     coef(F, c, n)                [f(c), f'(c)/1!, ..., f^(n)(c)/n!]
     poly(F, c, n, x)             P_n(x) about c
     polyTex(F, c, n)             P_n written out term by term (no "+ ...": a polynomial, not a series)
     maxAbsDeriv(F, k, a, b)      max |f^(k)| on [a, b] (exact for e^x, sin, cos, ln(1 + x), 1/(1 - x);
                                    sampled for arctan)
     lagrange(F, c, n, x)         { M, bound }: M |x - c|^(n+1) / (n+1)!, M on the interval from c to x
     altBound(F, c, n, x)         the first omitted nonzero term's size when the series at x alternates
                                    with terms decreasing in size from there on; else null
   Test yourself
     generate(rng, ctx, type)     a seeded problem in ApCalcTools.drill's format. Kinds:
       coef       a table of derivatives at c: coefficients, P_3, an approximation; or P_4 given:
                  f''(c), f'''(c), local max or min
       maclaurin  from a known series (ctx.fams 'known') or built by substituting, multiplying,
                  differentiating or integrating ('built'): a coefficient, P_n, f^(m)(0)
       lagrange   the maximum of |f^(n+1)|, the Lagrange bound, is the approximation good enough
       altbound   an alternating series ('series') or a Taylor polynomial at a point ('taylor'):
                  why the bound applies, the bound, how many terms
     Every problem carries chk (the givens) and codes (one code per option of each choice step),
     so the validator recomputes each key with its own code. */
(function(G){
  'use strict';
  var M = G.ApCalcMath;
  if(!M) return;
  function H(s){ var t = G.ApCalcTex; return t ? t.html(s) : s; }
  function fact(n){ var p = 1; for(var k = 2; k <= n; k++) p *= k; return p; }
  function fracOf(v){
    if(!isFinite(v)) return null;
    for(var d = 1; d <= 5040; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9 * Math.max(1, Math.abs(v * d))) return { n: Math.round(v * d), d: d };
    return null;
  }
  /* tn in brackets when negative, for a factor after a dot: 6 \cdot (-1). */
  function tp(v){ return v < 0 ? '\\left(' + tn(v) + '\\right)' : tn(v); }
  function tn(v){ var f = fracOf(v); if(f && f.d === 1) return String(f.n); if(f) return (f.n < 0 ? '-' : '') + '\\frac{' + Math.abs(f.n) + '}{' + f.d + '}'; return String(+v.toFixed(4)); }
  // a number in the student syntax (for expression keys): 3, -1/6
  function en(v){ var f = fracOf(v); if(f && f.d === 1) return String(f.n); if(f) return '(' + f.n + '/' + f.d + ')'; return String(v); }
  function dn(v, d){ var s = (+v).toFixed(d == null ? 3 : d); return /^-0\.?0*$/.test(s) ? s.slice(1) : s; }
  function sci(v){ if(!isFinite(v)) return '?'; var a = Math.abs(v); if(a !== 0 && a < 0.001){ var e = Math.floor(Math.log10(a)), m = v / Math.pow(10, e); return (+m.toFixed(2)) + ' \\times 10^{' + e + '}'; } return String(+v.toPrecision(3)); }
  function cellX(ans, mis){ return M.cell(ans, 0, mis || [], 0.0011); }
  function cellR(ans, mis){ return M.cell(ans, 0.006, mis || [], 0); }
  /* A coefficient (or f^(m)(0)) cell: exact or three decimal places for an ordinary coefficient, but never more than 5% of
     its size, so 0 is never accepted for a small nonzero coefficient such as 1/3840 (review 2026-12-23, must fix 3). */
  // decimal places that keep a rounded coefficient within its 5% tolerance (3 for an ordinary one)
  function dC(ans){ var a = Math.abs(ans); return a && a < 0.01 ? Math.min(8, 2 + Math.ceil(-Math.log10(a))) : 3; }
  function cellC(ans, mis){ return ans === 0 ? M.cell(0, 0, mis || [], 0.0011) : M.cell(ans, 0, mis || [], Math.min(0.0011, 0.05 * Math.abs(ans))); }
  function shuffle(r, n){ var idx = []; for(var i = 0; i < n; i++) idx.push(i); for(i = n - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; } return idx; }
  function choice(r, key, label, list, o, codes){
    o = o || {};
    var idx = shuffle(r, list.length), opts = idx.map(function(i){ return list[i]; });
    codes[key] = opts.map(function(x){ return x.code; });
    return { key: key, kind: 'choice', label: label, options: opts.map(function(x){ return H(x.html); }), correct: idx.indexOf(0), why: opts.map(function(x){ return H(x.why); }), hint: o.hint, practice: o.practice || '3.D', level: o.level || 'analyze' };
  }
  function stepNum(key, label, cell, o){ o = o || {}; return { key: key, kind: 'num', label: label, cell: cell, d: o.d, hint: o.hint, practice: o.practice || '1.E', level: o.level || 'apply' }; }
  function stepExpr(key, label, answer, opts, o){ o = o || {}; return { key: key, kind: 'expr', label: label, lhs: o.lhs, cell: M.exprCell(answer, opts), hint: o.hint, practice: o.practice || '1.E', level: o.level || 'apply' }; }
  /* (x - c) in TeX and in the student syntax */
  function xc(c){ return c === 0 ? 'x' : '(x ' + (c < 0 ? '+ ' + (-c) : '- ' + c) + ')'; }
  function xcs(c){ return c === 0 ? 'x' : '(x' + (c < 0 ? '+' + (-c) : '-' + c) + ')'; }
  /* A polynomial sum of a_k (x - c)^k: TeX (term by term) and the student syntax. */
  function polyOf(cs, c, from){
    var t = [], s = [];
    cs.forEach(function(a, k){
      k += from || 0;
      if(Math.abs(a) < 1e-12) return;
      var X = k === 0 ? '' : k === 1 ? xc(c) : xc(c) + '^{' + k + '}', Xs = k === 0 ? '' : k === 1 ? xcs(c) : xcs(c) + '^' + k;
      var f = fracOf(Math.abs(a)), mag = k === 0 ? tn(Math.abs(a)) : (f && f.d === 1 ? (f.n === 1 ? '' : String(f.n)) : f ? '\\frac{' + f.n + '}{' + f.d + '}' : String(+Math.abs(a).toFixed(4)));
      if(k > 0 && f && f.d > 1 && f.n === 1) mag = '\\frac{' + X + '}{' + f.d + '}', X = '';
      t.push((a < 0 ? (t.length ? ' - ' : '-') : (t.length ? ' + ' : '')) + mag + X);
      s.push((t.length > 1 || s.length ? (a < 0 ? ' - ' : ' + ') : (a < 0 ? '-' : '')) + (k === 0 ? en(Math.abs(a)) : en(Math.abs(a)) + '*' + Xs));
    });
    return { tex: t.join('') || '0', s: s.join('') || '0' };
  }

  /* ------------------------------------------------------- the gallery */
  var HALFPI = Math.PI / 2;
  var FUNCS = [
    { id: 'exp', chip: 'eˣ', tex: 'e^x', f: Math.exp, d: function(k, t){ return Math.exp(t); }, lo: -Infinity, hi: Infinity, view: { x: [-3.2, 3.2], y: [-1.5, 9] }, centers: [-2, 2],
      altNote: 'At a negative $x$ the terms $\\frac{x^k}{k!}$ alternate in sign.', alt: function(c, t){ return c === 0 && t < 0; } },
    { id: 'sin', chip: 'sin x', tex: '\\sin x', f: Math.sin, d: function(k, t){ return Math.sin(t + k * HALFPI); }, lo: -Infinity, hi: Infinity, view: { x: [-7, 7], y: [-2.6, 2.6] }, centers: [-3, 3], periodic: true,
      altNote: 'About 0 the nonzero terms $\\pm\\frac{x^{2k+1}}{(2k+1)!}$ alternate in sign.', alt: function(c){ return c === 0; } },
    { id: 'cos', chip: 'cos x', tex: '\\cos x', f: Math.cos, d: function(k, t){ return Math.cos(t + k * HALFPI); }, lo: -Infinity, hi: Infinity, view: { x: [-7, 7], y: [-2.6, 2.6] }, centers: [-3, 3], periodic: true,
      altNote: 'About 0 the nonzero terms $\\pm\\frac{x^{2k}}{(2k)!}$ alternate in sign.', alt: function(c){ return c === 0; } },
    { id: 'ln', chip: 'ln(1 + x)', tex: '\\ln(1 + x)', f: function(x){ return x > -1 ? Math.log(1 + x) : NaN; }, d: function(k, t){ return k === 0 ? Math.log(1 + t) : (k % 2 ? 1 : -1) * fact(k - 1) / Math.pow(1 + t, k); }, lo: -1, hi: Infinity, view: { x: [-0.98, 3], y: [-3, 2] }, centers: [-0.5, 1.5],
      altNote: 'About 0 the terms $(-1)^{k+1}\\frac{x^k}{k}$ alternate for $0 < x \\le 1$.', alt: function(c, t){ return c === 0 && t > 0 && t <= 1; } },
    { id: 'geo', chip: '1/(1 − x)', tex: '\\frac{1}{1 - x}', f: function(x){ return x < 1 ? 1 / (1 - x) : NaN; }, d: function(k, t){ return fact(k) / Math.pow(1 - t, k + 1); }, lo: -Infinity, hi: 1, view: { x: [-3, 0.97], y: [-1, 7] }, centers: [-2, 0.5],
      altNote: 'About 0 the terms $x^k$ alternate for $-1 < x < 0$.', alt: function(c, t){ return c === 0 && t < 0 && t > -1; } },
    { id: 'atan', chip: 'arctan x', tex: '\\arctan x', f: Math.atan, d: function(k, t){ if(k === 0) return Math.atan(t); var th = Math.atan(t); return fact(k - 1) * Math.pow(Math.cos(th), k) * Math.sin(k * (th + HALFPI)); }, lo: -Infinity, hi: Infinity, view: { x: [-3, 3], y: [-2.2, 2.2] }, centers: [-1.5, 1.5], sampled: true,
      altNote: 'About 0 the nonzero terms $\\pm\\frac{x^{2k+1}}{2k+1}$ alternate for $|x| \\le 1$.', alt: function(c, t){ return c === 0 && Math.abs(t) <= 1; } }
  ];
  function funcById(id){ for(var i = 0; i < FUNCS.length; i++) if(FUNCS[i].id === id) return FUNCS[i]; return null; }
  function coef(F, c, n){ var out = []; for(var k = 0; k <= n; k++) out.push(F.d(k, c) / fact(k)); return out; }
  function poly(F, c, n, x){ var cs = coef(F, c, n), s = 0, p = 1; for(var k = 0; k <= n; k++){ s += cs[k] * p; p *= (x - c); } return s; }
  // tiny coefficients (sin x at its zeros) are zero, not 1e-17
  function clean(cs){ return cs.map(function(a){ return Math.abs(a) < 1e-12 ? 0 : a; }); }
  function polyTex(F, c, n){
    var cs = clean(coef(F, c, n)), exact = F.id !== 'atan' && (c === 0 || F.id === 'ln' || F.id === 'geo');
    if(exact || cs.every(function(a){ return fracOf(a); })) return polyOf(cs, c).tex;
    // decimals for e^c, sin c, ... at a general center
    return cs.map(function(a, k){ if(!a) return ''; var X = k === 0 ? '' : k === 1 ? xc(c) : xc(c) + '^{' + k + '}'; return (a < 0 ? ' - ' : ' + ') + dn(Math.abs(a), 3) + X; }).join('').replace(/^ \+ /, '').replace(/^ - /, '-') || '0';
  }
  function maxAbsDeriv(F, k, a, b){
    if(a > b){ var t = a; a = b; b = t; }
    var m = Math.max(Math.abs(F.d(k, a)), Math.abs(F.d(k, b)));
    if(F.periodic){
      // |sin(s + k pi/2)| or |cos(...)| reaches 1 where its argument (shifted) is an odd multiple of pi/2
      var off = (F.id === 'sin' ? 0 : HALFPI) + k * HALFPI, j = Math.ceil((a + off - HALFPI) / Math.PI);
      if(HALFPI + j * Math.PI - off <= b) m = 1;
    }
    if(F.sampled) for(var i = 1; i < 800; i++) m = Math.max(m, Math.abs(F.d(k, a + (b - a) * i / 800)));
    return m;
  }
  function lagrange(F, c, n, x){ var Mx = maxAbsDeriv(F, n + 1, c, x); return { M: Mx, bound: Mx * Math.pow(Math.abs(x - c), n + 1) / fact(n + 1) }; }
  function altBound(F, c, n, x){
    if(!F.alt(c, x)) return null;
    var cs = coef(F, c, n + 60), terms = [];
    for(var k = n + 1; k < cs.length; k++){ var v = cs[k] * Math.pow(x - c, k); if(Math.abs(v) > 1e-300 && Math.abs(cs[k]) > 1e-13) terms.push({ k: k, v: v }); }
    if(!terms.length) return null;
    for(var i = 1; i < terms.length && i < 30; i++) if(Math.sign(terms[i].v) === Math.sign(terms[i - 1].v) || Math.abs(terms[i].v) > Math.abs(terms[i - 1].v)) return null;
    return { bound: Math.abs(terms[0].v), k: terms[0].k };
  }

  /* ============================================== Test yourself */
  var D3 = [-18, -12, -6, 6, 12, 18, 3, -3, 9];
  function genCoef(r, ctx){
    var codes = {}, c = r.int(-2, 3);
    if(r() < 0.55){
      var d = [r.int(-5, 5), r.nonzero(-6, 6), r.nonzero(-8, 8), r.pick(D3)], h = r.pick([0.1, 0.2, -0.1, -0.2, 0.5]);
      var cs = [d[0], d[1], d[2] / 2, d[3] / 6], P = polyOf(cs, c), x1 = c + h;
      var Pv = cs[0] + cs[1] * h + cs[2] * h * h + cs[3] * h * h * h, P2v = cs[0] + cs[1] * h + cs[2] * h * h;
      var nofact = polyOf(d, c).s, at0 = polyOf(cs, 0).s;
      var tbl = '<table class="ls-tbl tl-dtab"><caption>Values of $f$ and its derivatives at $x = ' + c + '$</caption><thead><tr><th scope="col">$f(' + c + ')$</th><th scope="col">$f\'(' + c + ')$</th><th scope="col">$f\'\'(' + c + ')$</th><th scope="col">$f\'\'\'(' + c + ')$</th></tr></thead><tbody><tr><td>' + d[0] + '</td><td>' + d[1] + '</td><td>' + d[2] + '</td><td>' + d[3] + '</td></tr></tbody></table>';
      var steps = [
        stepNum('c2', H('The coefficient of $' + xc(c) + '^2$ in $P_3(x)$'), cellX(d[2] / 2, [{ value: d[2], why: H('Divide by $2! = 2$: the coefficient is $\\frac{f\'\'(' + c + ')}{2!}$.') }]), { d: 3, hint: H('$\\frac{f\'\'(' + c + ')}{2!}$') }),
        stepNum('c3', H('The coefficient of $' + xc(c) + '^3$'), cellX(d[3] / 6, [{ value: d[3], why: H('Divide by $3! = 6$.') }, { value: d[3] / 3, why: H('$3! = 3 \\cdot 2 \\cdot 1 = 6$, not 3.') }, { value: d[3] / 2, why: H('That divides by 2; the cubic term divides by $3! = 6$.') }]), { d: 3, hint: H('$\\frac{f\'\'\'(' + c + ')}{3!}$') }),
        stepExpr('P3', H('Write the third-degree Taylor polynomial for $f$ about $x = ' + c + '$.'), P.s, { vars: ['x'], domain: [c - 1, c + 1], mistakes: [
          { expr: nofact, why: 'Each derivative is divided by its factorial: f\'\'(' + c + ')/2! and f\'\'\'(' + c + ')/3!.' },
          { expr: at0, why: 'The polynomial is in powers of ' + (c === 0 ? 'x' : xcs(c)) + ', not x: the center is x = ' + c + '.' }].filter(function(m){ return c !== 0 || m.expr !== at0; }) }, { lhs: 'P_3(x) =', hint: H('Term $k$ is $\\frac{f^{(k)}(' + c + ')}{k!}' + xc(c) + '^k$, for $k = 0$ to 3. Type powers with ^, as in ' + (c === 0 ? 'x^2' : xcs(c) + '^2') + '.') }),
        stepNum('approx', H('Use $P_3$ to approximate $f(' + tn(x1) + ')$.'), cellX(Pv, [{ value: P2v, why: H('That is $P_2(' + tn(x1) + ')$: include the cubic term too.') }, { value: d[0] + d[1] * h + d[2] * h * h + d[3] * h * h * h, why: H('Use the coefficients with the factorials, $\\frac{f^{(k)}(' + c + ')}{k!}$.') }, { value: cs[0] + cs[1] * x1 + cs[2] * x1 * x1 + cs[3] * x1 * x1 * x1, why: H('Put in $' + xc(c) + ' = ' + tn(h) + '$, not $x = ' + tn(x1) + '$.') }]), { d: 3, practice: '1.E', hint: H('Put $x = ' + tn(x1) + '$ into $P_3$: $' + xc(c) + ' = ' + tn(h) + '$.') })
      ];
      return { ctx: ctx.id, topic: ctx.topic, type: 'coef', text: H('<p>A function $f$ has derivatives of all orders. The table gives $f$ and its first three derivatives at $x = ' + c + '$.</p>' + tbl),
        steps: steps, solution: [H('$P_3(x) = ' + P.tex + '$ (each derivative over its factorial).'), H('$f(' + tn(x1) + ') \\approx P_3(' + tn(x1) + ') = ' + dn(Pv, 4) + '$.')],
        fig: { kind: 'coef', c: c, cs: cs, x1: x1 }, chk: { v: 'fwd', c: c, d: d, h: h }, codes: codes };
    }
    // P_4 given: read the derivatives back, and the local behavior at c
    var a = [r.int(-4, 4), 0, r.nonzero(-5, 5) / r.pick([1, 2]), r.nonzero(-4, 4) / r.pick([1, 3]), r.nonzero(-3, 3) / r.pick([1, 4])], Pg = polyOf(a, c);
    var mn = a[2] > 0;
    var steps2 = [
      stepNum('d2', H('Find $f\'\'(' + c + ')$.'), cellX(2 * a[2], [{ value: a[2], why: H('The coefficient is $\\frac{f\'\'(' + c + ')}{2!}$: multiply it by 2.') }]), { d: 3, hint: H('Coefficient of $' + xc(c) + '^2$ times $2!$.') }),
      stepNum('d3', H('Find $f\'\'\'(' + c + ')$.'), cellX(6 * a[3], [{ value: a[3], why: H('The coefficient is $\\frac{f\'\'\'(' + c + ')}{3!}$: multiply it by $3! = 6$.') }, { value: 3 * a[3], why: H('$3! = 6$, not 3.') }]), { d: 3, hint: H('Coefficient of $' + xc(c) + '^3$ times $3!$.') }),
      choice(r, 'ext', H('What does $f$ do at $x = ' + c + '$?'), [
        { code: mn ? 'min' : 'max', html: 'A local ' + (mn ? 'minimum' : 'maximum') + ': $f\'(' + c + ') = 0$ and $f\'\'(' + c + ') ' + (mn ? '> 0' : '< 0') + '$', why: 'Right: the linear term is missing, so $f\'(' + c + ') = 0$, and the second derivative test decides.' },
        { code: mn ? 'max' : 'min', html: 'A local ' + (mn ? 'maximum' : 'minimum') + ': $f\'(' + c + ') = 0$ and $f\'\'(' + c + ') ' + (mn ? '> 0' : '< 0') + '$', why: (mn ? 'A positive' : 'A negative') + ' second derivative at a critical point means a local ' + (mn ? 'minimum' : 'maximum') + '.' },
        { code: 'none', html: 'Neither: $f\'(' + c + ') \\ne 0$', why: 'There is no $' + xc(c) + '$ term, so $f\'(' + c + ') = 0$: it is a critical point.' },
        { code: 'cant', html: 'Cannot tell from a Taylor polynomial', why: 'The polynomial gives $f\'(' + c + ')$ and $f\'\'(' + c + ')$ exactly, and that is all the second derivative test needs.' }
      ], { practice: '3.D', level: 'analyze' }, codes)
    ];
    return { ctx: ctx.id, topic: ctx.topic, type: 'coef', text: H('<p>The fourth-degree Taylor polynomial for $f$ about $x = ' + c + '$ is $P_4(x) = ' + Pg.tex + '$.</p>'),
      steps: steps2, solution: [H('The coefficient of $' + xc(c) + '^k$ is $\\frac{f^{(k)}(' + c + ')}{k!}$, so $f^{(k)}(' + c + ') = k! \\cdot$ coefficient.'), H('$f\'\'(' + c + ') = 2 \\cdot ' + tp(a[2]) + ' = ' + tn(2 * a[2]) + '$ and $f\'\'\'(' + c + ') = 6 \\cdot ' + tp(a[3]) + ' = ' + tn(6 * a[3]) + '$.'), H('No linear term: $f\'(' + c + ') = 0$. With $f\'\'(' + c + ') ' + (mn ? '> 0' : '< 0') + '$, $f$ has a local ' + (mn ? 'minimum' : 'maximum') + ' at $x = ' + c + '$.')],
      fig: { kind: 'coef', c: c, cs: a }, chk: { v: 'rev', c: c, a: a }, codes: codes };
  }

  /* ---------- Maclaurin: from the four memorized series, or built from them.
     A series is described by its coefficients co(j) of x^j, the factorial that divides term j (fct(j), for the
     "forgot the factorial" slip), its TeX and its string in the student syntax. */
  function kT(k){ var f = fracOf(k); return f && f.d > 1 ? (f.n < 0 ? '-' : '') + '\\frac{' + Math.abs(f.n) + '}{' + f.d + '}' : String(k); }
  function kS(k){ var f = fracOf(k); return f && f.d > 1 ? '(' + f.n + '/' + f.d + ')' : '(' + k + ')'; }
  /* kx in TeX: x, -x, 2x, \frac{x}{2} */
  function kxT(k, v){ v = v || 'x'; var f = fracOf(k); if(k === 1) return v; if(k === -1) return '-' + v; if(f && f.d > 1) return (f.n < 0 ? '-' : '') + '\\frac{' + (Math.abs(f.n) === 1 ? '' : Math.abs(f.n)) + v + '}{' + f.d + '}'; return k + v; }
  function aT(A){ return A === 1 ? '' : String(A); }
  function xp(j){ return j === 1 ? 'x' : 'x^{' + j + '}'; }
  function kP(k, e){ var t = kT(k); return (k < 0 || /frac/.test(t) ? '\\left(' + t + '\\right)' : t) + '^{' + e + '}'; }
  var KNOWN = {
    expk: function(r){ var k = r.pick([2, 3, -1, -2, -3, 0.5, -0.5]), A = r.pick([1, 1, 2, 3, 5]); return { tex: aT(A) + 'e^{' + kxT(k) + '}', s: A + '*e^(' + kS(k) + '*x)', co: function(j){ return A * Math.pow(k, j) / fact(j); }, fct: fact, kp: function(j){ return j; }, k: k, A: A, n: 4, m: r.pick([2, 3, 4]),
      how: 'Put $' + kxT(k) + '$ for $x$ in $e^x = 1 + x + \\frac{x^2}{2!} + \\cdots$' + (A > 1 ? ', then multiply by ' + A : '') + '.' }; },
    sink: function(r){ var k = r.pick([2, 3, 4, 0.5]), A = r.pick([1, 1, 2, 3]); return { tex: aT(A) + '\\sin(' + kxT(k) + ')', s: A + '*sin(' + kS(k) + '*x)', co: function(j){ return j % 2 ? (j % 4 === 1 ? 1 : -1) * A * Math.pow(k, j) / fact(j) : 0; }, fct: fact, kp: function(j){ return j; }, k: k, A: A, n: 5, m: r.pick([3, 5]),
      how: 'Put $' + kxT(k) + '$ for $x$ in $\\sin x = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\cdots$' + (A > 1 ? ', then multiply by ' + A : '') + '.' }; },
    cosk: function(r){ var k = r.pick([2, 3, 4, 0.5]), A = r.pick([1, 1, 2, 3]); return { tex: aT(A) + '\\cos(' + kxT(k) + ')', s: A + '*cos(' + kS(k) + '*x)', co: function(j){ return j % 2 ? 0 : (j % 4 === 0 ? 1 : -1) * A * Math.pow(k, j) / fact(j); }, fct: fact, kp: function(j){ return j; }, k: k, A: A, n: 4, m: r.pick([2, 4]),
      how: 'Put $' + kxT(k) + '$ for $x$ in $\\cos x = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\cdots$' + (A > 1 ? ', then multiply by ' + A : '') + '.' }; },
    cosx2: function(r){ var k = r.pick([1, 2, 3]); return { tex: '\\cos(' + aT(k) + 'x^2)', s: 'cos(' + k + '*x^2)', co: function(j){ return j % 4 ? 0 : (j % 8 === 0 ? 1 : -1) * Math.pow(k, j / 2) / fact(j / 2); }, fct: function(j){ return fact(j / 2 | 0); }, kp: function(j){ return j / 2; }, k: k, n: 8, m: r.pick([4, 8]),
      how: 'Put $' + aT(k) + 'x^2$ for $x$ in $\\cos x = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\cdots$.' }; },
    ex2: function(r){ var k = r.pick([1, -1, 2, -2, 3, -3]); return { tex: 'e^{' + kxT(k, 'x^2') + '}', s: 'e^(' + kS(k) + '*x^2)', co: function(j){ return j % 2 ? 0 : Math.pow(k, j / 2) / fact(j / 2); }, fct: function(j){ return fact(j / 2 | 0); }, kp: function(j){ return j / 2; }, k: k, n: 6, m: r.pick([2, 4, 6]),
      how: 'Put $' + kxT(k, 'x^2') + '$ for $x$ in $e^x = 1 + x + \\frac{x^2}{2!} + \\cdots$.' }; },
    sinx2: function(r){ var k = r.pick([1, 2, 3]); return { tex: '\\sin(' + aT(k) + 'x^2)', s: 'sin(' + k + '*x^2)', co: function(j){ return j % 4 === 2 ? (j % 8 === 2 ? 1 : -1) * Math.pow(k, j / 2) / fact(j / 2) : 0; }, fct: function(j){ return fact(j / 2 | 0); }, kp: function(j){ return j / 2; }, k: k, n: 6, m: r.pick([2, 6]),
      how: 'Put $' + aT(k) + 'x^2$ for $x$ in $\\sin x = x - \\frac{x^3}{3!} + \\cdots$.' }; },
    geok: function(r){ var k = r.pick([2, 3, 4, -1, -2, -3, 0.5, -0.5]), A = r.pick([1, 1, 2, 3, 5]); return { tex: '\\frac{' + A + '}{1 ' + (k < 0 ? '+ ' + kxT(-k) : '- ' + kxT(k)) + '}', s: A + '/(1 - ' + kS(k) + '*x)', co: function(j){ return A * Math.pow(k, j); }, fct: null, kp: function(j){ return j; }, k: k, A: A, n: 4, m: r.pick([2, 3, 4]), R: 1 / Math.abs(k),
      how: 'Put $' + kxT(k) + '$ for $x$ in $\\frac{1}{1 - x} = 1 + x + x^2 + \\cdots$' + (A > 1 ? ', then multiply by ' + A : '') + '.' }; },
    geox2: function(r){ var k = r.pick([1, 2, 3, 4]), A = r.pick([1, 2, 3]); return { tex: '\\frac{' + A + '}{1 + ' + aT(k) + 'x^2}', s: A + '/(1 + ' + k + '*x^2)', co: function(j){ return j % 2 ? 0 : A * Math.pow(-k, j / 2); }, fct: null, kp: function(j){ return j / 2; }, k: -k, A: A, n: 6, m: r.pick([2, 4, 6]),
      how: 'Put $-' + aT(k) + 'x^2$ for $x$ in $\\frac{1}{1 - x} = 1 + x + x^2 + \\cdots$' + (A > 1 ? ', then multiply by ' + A : '') + '.' }; }
  };
  /* Built: a base series and one operation on it (multiply by x^a, differentiate, integrate from 0, put x^2 in).
     base(k): { tex, s, bc(i) }; each operation knows the function it makes (string), so every "how" choice is checked
     against the function itself (the validator compares them numerically). */
  var BASE = {
    exp: function(k){ return { tex: 'e^{' + kxT(k) + '}', s: 'e^(' + kS(k) + '*x)', bc: function(i){ return Math.pow(k, i) / fact(i); }, d: k + '*e^(' + kS(k) + '*x)', I: '(e^(' + kS(k) + '*x) - 1)/' + kS(k) }; },
    sin: function(k){ return { tex: '\\sin ' + (k === 1 ? 'x' : '(' + kxT(k) + ')'), s: 'sin(' + kS(k) + '*x)', bc: function(i){ return i % 2 ? (i % 4 === 1 ? 1 : -1) * Math.pow(k, i) / fact(i) : 0; }, d: k + '*cos(' + kS(k) + '*x)', I: '(1 - cos(' + kS(k) + '*x))/' + kS(k) }; },
    cos: function(k){ return { tex: '\\cos ' + (k === 1 ? 'x' : '(' + kxT(k) + ')'), s: 'cos(' + kS(k) + '*x)', bc: function(i){ return i % 2 ? 0 : (i % 4 === 0 ? 1 : -1) * Math.pow(k, i) / fact(i); }, d: (-k) + '*sin(' + kS(k) + '*x)', I: 'sin(' + kS(k) + '*x)/' + kS(k) }; },
    geo: function(k){ return { tex: '\\frac{1}{1 ' + (k < 0 ? '+ ' + kxT(-k) : '- ' + kxT(k)) + '}', s: '1/(1 - ' + kS(k) + '*x)', bc: function(i){ return Math.pow(k, i); }, d: k + '/(1 - ' + kS(k) + '*x)^2', I: '-ln(1 - ' + kS(k) + '*x)/' + kS(k) }; },
    lnb: function(k){ return { tex: '\\frac{' + k + '}{1 + ' + kxT(k) + '}', s: k + '/(1 + ' + kS(k) + '*x)', bc: function(i){ return k * Math.pow(-k, i); }, d: (-k * k) + '/(1 + ' + kS(k) + '*x)^2', I: 'ln(1 + ' + kS(k) + '*x)' }; },
    atb: function(k){ return { tex: '\\frac{' + k + '}{1 + ' + (k === 1 ? '' : k * k) + 'x^2}', s: k + '/(1 + ' + (k * k) + '*x^2)', bc: function(i){ return i % 2 ? 0 : k * Math.pow(-k * k, i / 2); }, d: (-2 * k * k * k) + '*x/(1 + ' + (k * k) + '*x^2)^2', I: 'atan(' + kS(k) + '*x)' }; }
  };
  function opCo(op, B, a){ return op === 'mul' ? function(j){ return j >= a ? B.bc(j - a) : 0; } : op === 'diff' ? function(j){ return (j + 1) * B.bc(j + 1); } : op === 'int' ? function(j){ return j ? B.bc(j - 1) / j : 0; } : function(j){ return j % 2 ? 0 : B.bc(j / 2); }; }
  function opS(op, B, a){ return op === 'mul' ? 'x^' + a + '*(' + B.s + ')' : op === 'diff' ? B.d : op === 'int' ? B.I : B.s.replace(/\bx\b/g, '(x^2)'); }
  function opHtml(op, B, a){ return op === 'mul' ? 'Multiply the series of $' + B.tex + '$ by $' + (a === 1 ? 'x' : 'x^' + a) + '$' : op === 'diff' ? 'Differentiate the series of $' + B.tex + '$ term by term' : op === 'int' ? 'Integrate the series of $' + B.tex + '$ term by term from 0' : 'Put $x^2$ for $x$ in the series of $' + B.tex + '$'; }
  var BUILT = {
    ln: function(r){ var k = r.pick([1, 2, 3]); return { base: 'lnb', k: k, op: 'int', tex: '\\ln(1 + ' + kxT(k) + ')' }; },
    atan: function(r){ var k = r.pick([1, 2, 3]); return { base: 'atb', k: k, op: 'int', tex: '\\arctan ' + (k === 1 ? 'x' : '(' + kxT(k) + ')') }; },
    dgeo: function(r){ var k = r.pick([1, 2, 3, -1, -2]); return { base: 'geo', k: k, op: 'diff', tex: (k < 0 ? '-' : '') + '\\frac{' + Math.abs(k) + '}{(1 ' + (k < 0 ? '+ ' + kxT(-k) : '- ' + kxT(k)) + ')^2}' }; },
    mulexp: function(r){ var k = r.pick([1, -1, 2, -2]), a = r.int(1, 3); return { base: 'exp', k: k, op: 'mul', a: a, tex: (a === 1 ? 'x' : 'x^' + a) + 'e^{' + kxT(k) + '}' }; },
    mulsin: function(r){ var k = r.pick([1, 2, 3]), a = r.int(1, 2); return { base: 'sin', k: k, op: 'mul', a: a, tex: (a === 1 ? 'x' : 'x^' + a) + '\\sin ' + (k === 1 ? 'x' : '(' + kxT(k) + ')') }; },
    mulcos: function(r){ var k = r.pick([1, 2, 3]), a = r.int(1, 2); return { base: 'cos', k: k, op: 'mul', a: a, tex: (a === 1 ? 'x' : 'x^' + a) + '\\cos ' + (k === 1 ? 'x' : '(' + kxT(k) + ')') }; },
    mulgeo: function(r){ var k = r.pick([1, 2, -1, -3]), a = r.int(1, 2); return { base: 'geo', k: k, op: 'mul', a: a, tex: '\\frac{' + (a === 1 ? 'x' : 'x^' + a) + '}{1 ' + (k < 0 ? '+ ' + kxT(-k) : '- ' + kxT(k)) + '}' }; },
    subexp: function(r){ var k = r.pick([1, -1, 2, -2]); return { base: 'exp', k: k, op: 'sub', tex: 'e^{' + kxT(k, 'x^2') + '}' }; },
    subcos: function(r){ var k = r.pick([1, 2, 3]); return { base: 'cos', k: k, op: 'sub', tex: '\\cos(' + aT(k) + 'x^2)' }; },
    subgeo: function(r){ var k = r.pick([1, 2, 3]); return { base: 'geo', k: -k, op: 'sub', tex: '\\frac{1}{1 + ' + aT(k) + 'x^2}' }; }
  };
  function buildF(r, key){
    var T = BUILT[key](r), B = BASE[T.base](T.k), co = opCo(T.op, B, T.a), nz = [];
    for(var j = 0; j <= 12; j++){ var c = co(j); if(Math.abs(c) > 1e-14) nz.push(j); }
    var n = nz[3] != null && nz[3] <= 8 ? nz[3] : nz[Math.min(2, nz.length - 1)];
    var ms = nz.filter(function(j){ return j >= 2 && j <= n; }), m = r.pick(ms.length ? ms : [n]);
    var others = ['mul', 'diff', 'int', 'sub'].filter(function(o){ return o !== T.op; }), alt = T.op === 'mul' ? (T.a === 1 ? 2 : 1) : 1;
    var opts = [{ code: T.op, html: opHtml(T.op, B, T.a), s: opS(T.op, B, T.a) }].concat(others.map(function(o){ return { code: o, html: opHtml(o, B, alt), s: opS(o, B, alt) }; }));
    if(T.op === 'mul') opts.push({ code: 'mul2', html: opHtml('mul', B, alt), s: opS('mul', B, alt) });
    var how = { mul: 'Multiply each term of the series of $' + B.tex + '$ by $' + (T.a === 1 ? 'x' : 'x^' + T.a) + '$: every power goes up by ' + T.a + '.', diff: 'Differentiate the series of $' + B.tex + '$ term by term.', int: 'Integrate the series of $' + B.tex + '$ term by term from 0 (the constant is 0, since the function is 0 at $x = 0$).', sub: 'Put $x^2$ for $x$ in the series of $' + B.tex + '$: every power doubles.' }[T.op];
    var slips = function(j){ var o = []; if(T.op === 'mul') o.push({ value: B.bc(j), why: 'Multiplying by $' + xp(T.a) + '$ shifts every power up by ' + T.a + ': $' + xp(j) + '$ comes from the ' + (j - T.a ? '$' + xp(j - T.a) + '$' : 'constant') + ' term of $' + B.tex + '$.' });
      else if(T.op === 'diff') o.push({ value: B.bc(j + 1), why: 'The term with $' + xp(j + 1) + '$ differentiates to ' + (j + 1) + ' times $' + xp(j) + '$: multiply by ' + (j + 1) + '.' });
      else if(T.op === 'int') o.push({ value: B.bc(j - 1), why: 'Integrating ' + (j - 1 ? '$' + xp(j - 1) + '$' : 'the constant term') + ' gives $\\frac{' + xp(j) + '}{' + j + '}$: divide by ' + j + '.' });
      else o.push({ value: B.bc(j), why: 'After putting in $x^2$, $' + xp(j) + '$ comes from the $' + xp(j / 2) + '$ term of $' + B.tex + '$.' });
      if(co(j) < 0) o.push({ value: -co(j), why: 'Check the sign: the terms alternate.' });
      return o; };
    return { tex: T.tex, s: opS(T.op, B, T.a), co: co, n: n, m: m, how: how, slips: slips, opts: opts, key: key, op: T.op, B: B, a: T.a };
  }
  function knownSlips(F, j){
    var o = [], a = F.co(j);
    if(F.fct && F.fct(j) > 1) o.push({ value: a * F.fct(j), why: 'Divide by $' + (F.fct === fact ? j : (j / 2 | 0)) + '! = ' + F.fct(j) + '$: the factorial belongs to the term of the series you started from.' });
    if(F.k && Math.abs(F.k) !== 1 && F.kp(j) > 1) o.push({ value: a / Math.pow(F.k, F.kp(j)) * F.k, why: 'Raise $' + (F.k < 0 ? '\\left(' + kT(F.k) + '\\right)' : kT(F.k)) + '$ to the power ' + F.kp(j) + ', not just once: it comes with every factor of ' + (F.kp(j) === j ? 'x' : 'x^2') + '.' });
    if(F.k && Math.abs(F.k) !== 1) o.push({ value: a / Math.pow(F.k, F.kp(j)), why: 'Substituting brings in ' + (F.kp(j) === 1 ? 'a factor $' + kT(F.k) + '$' : '$' + kP(F.k, F.kp(j)) + '$') + ' too.' });
    if(a < 0) o.push({ value: -a, why: 'Check the sign: the terms alternate.' });
    if(F.A && F.A > 1) o.push({ value: a / F.A, why: 'Multiply every coefficient by ' + F.A + ' as well.' });
    return o;
  }
  function genMaclaurin(r, ctx){
    var codes = {}, built = (ctx.fams || []).indexOf('built') > -1, key = r.pick(Object.keys(built ? BUILT : KNOWN)), F = built ? buildF(r, key) : KNOWN[key](r), n = F.n, m = F.m;
    var cs = []; for(var j = 0; j <= n; j++) cs.push(F.co(j));
    var P = polyOf(cs, 0), am = F.co(m), mistakes = [];
    if(!built && F.fct) mistakes.push({ expr: polyOf(cs.map(function(a, j){ return a * F.fct(j); }), 0).s, why: 'Divide each term by its factorial, as in the series of e^x, sin x and cos x.' });
    if(built && F.op === 'mul') mistakes.push({ expr: polyOf(cs.map(function(a, j){ return F.B.bc(j); }), 0).s, why: 'Multiplying by x^' + F.a + ' shifts every power up by ' + F.a + '.' });
    if(built && F.op === 'int') mistakes.push({ expr: polyOf(cs.map(function(a, j){ return j ? F.B.bc(j - 1) : 0; }), 0).s, why: 'Integrating x^(j-1) gives x^j/j: divide each term by its new power.' });
    if(built && F.op === 'diff') mistakes.push({ expr: polyOf(cs.map(function(a, j){ return F.B.bc(j + 1); }), 0).s, why: 'Differentiating x^(j+1) gives (j + 1)x^j: multiply by the old power.' });
    if(cs.some(function(a){ return a < 0; })) mistakes.push({ expr: polyOf(cs.map(Math.abs), 0).s, why: 'Check the signs: the terms alternate.' });
    var steps = [];
    if(built){
      var opts = F.opts.slice(0, 1).concat(shuffle(r, F.opts.length - 1).slice(0, 3).map(function(i){ return F.opts[i + 1]; }));
      var list = opts.map(function(o, i){ return { code: o.code, html: o.html, why: i ? 'That gives a different function. ' + F.how : 'Right: ' + F.how }; });
      steps.push(choice(r, 'how', H('How do you get the Maclaurin series of $' + F.tex + '$ from a series you know?'), list, { practice: '1.E', level: 'apply' }, codes));
      codes.howS = codes.how.map(function(cd){ return opts.filter(function(o){ return o.code === cd; })[0].s; });
    }
    var sl = (built ? F.slips(m) : knownSlips(F, m)).map(function(x){ return { value: x.value, why: H(x.why) }; });
    steps.push(stepNum('co', H('The coefficient of $x^' + m + '$ in the Maclaurin series for $' + F.tex + '$'), cellC(am, sl), { d: dC(am), hint: H(Math.abs(am) < 0.01 && am !== 0 ? 'Exact, as a fraction like 1/3840: this coefficient is too small for three decimal places.' : 'Exact, like ' + (fracOf(am) && fracOf(am).d > 1 ? '-4/3' : '2') + ', or three decimal places.') }));
    steps.push(stepExpr('Pn', H('Write the Taylor polynomial of degree ' + n + ' for $' + F.tex + '$ about $x = 0$.'), P.s, { vars: ['x'], domain: [-0.5, 0.5], mistakes: mistakes }, { lhs: 'P_' + n + '(x) =', hint: H('Term by term, up to $x^' + n + '$; a polynomial, so no "+ ...". Type fractions with /, as in x^3/6.') }));
    steps.push(stepNum('dm', H('Find $f^{(' + m + ')}(0)$ for $f(x) = ' + F.tex + '$.'), cellC(am * fact(m), [{ value: am, why: H('That is the coefficient, $\\frac{f^{(' + m + ')}(0)}{' + m + '!}$: multiply by $' + m + '! = ' + fact(m) + '$.') }, { value: am * m, why: H('Multiply by $' + m + '! = ' + fact(m) + '$, not by ' + m + '.') }]), { d: dC(am * fact(m)), hint: H('The coefficient of $x^' + m + '$ is $\\frac{f^{(' + m + ')}(0)}{' + m + '!}$.') }));
    return { ctx: ctx.id, topic: ctx.topic, type: 'maclaurin',
      text: H('<p>Let $f(x) = ' + F.tex + '$. ' + (built ? 'Build its Maclaurin series from one you know.' : 'Use a Maclaurin series you know.') + '</p>'),
      steps: steps, solution: [H(F.how), H('$P_' + n + '(x) = ' + P.tex + '$.'), H('The coefficient of $x^' + m + '$ is $' + tn(am) + '$, so $f^{(' + m + ')}(0) = ' + m + '! \\cdot ' + (am < 0 ? '\\left(' + tn(am) + '\\right)' : tn(am)) + ' = ' + tn(am * fact(m)) + '$.')],
      fig: { kind: 'mac', f: F.s, cs: cs, n: n }, chk: { f: F.s, n: n, m: m, code: built ? F.op : null, howS: built ? codes.howS : null }, codes: codes };
  }

  /* ---------- the Lagrange error bound */
  function genLagrange(r, ctx){
    var codes = {}, v = r.pick(['exp', 'exp', 'ln', 'trig', 'given']), n, c = 0, x1, Mx, Mgiven = null, fTex, fS, dTex, steps = [], mis = [];
    if(v === 'exp'){ n = r.int(2, 5); x1 = r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]); Mx = Math.exp(x1); fTex = 'e^x'; fS = 'exp'; dTex = 'e^t';
      mis = [{ value: 1, why: H('$e^t$ is increasing, so on $[0, ' + x1 + ']$ its largest value is at the right end, $e^{' + x1 + '}$, not $e^0$.') }]; }
    else if(v === 'ln'){ n = r.int(2, 4); x1 = r.pick([0.1, 0.2, 0.3, 0.4, 0.5]); Mx = fact(n); fTex = '\\ln(1 + x)'; fS = 'ln'; dTex = '\\frac{' + (n % 2 ? '-' : '') + fact(n) + '}{(1 + t)^{' + (n + 1) + '}}';
      mis = [{ value: fact(n) / Math.pow(1 + x1, n + 1), why: H('$\\frac{' + fact(n) + '}{(1 + t)^{' + (n + 1) + '}}$ decreases, so its largest value on $[0, ' + x1 + ']$ is at $t = 0$.') }, { value: fact(n - 1), why: H('Use the derivative of order $n + 1 = ' + (n + 1) + '$, not ' + n + '.') }]; }
    /* sin with even n and cos with odd n only: there the next Taylor term is not 0, so f^(n+1) gives the sharp bound and
       "not guaranteed" is honest. (sin with odd n has P_n = P_(n+1), and f^(n+2) would prove more: review 2026-12-23.) */
    else if(v === 'trig'){ x1 = r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5]); Mgiven = 1; fTex = r.pick(['\\sin x', '\\cos x']); fS = fTex === '\\sin x' ? 'sin' : 'cos'; n = fS === 'sin' ? r.pick([2, 4]) : r.pick([3, 5]); }
    else { n = r.int(2, 4); c = r.int(1, 4); x1 = Math.round((c + r.pick([0.1, 0.2, 0.3, 0.4, 0.5, -0.1, -0.2, -0.3, -0.5])) * 10) / 10; Mgiven = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]); fTex = 'f(x)'; fS = null; }
    var h = Math.abs(x1 - c), bound = (Mgiven != null ? Mgiven : Mx) * Math.pow(h, n + 1) / fact(n + 1), Muse = Mgiven != null ? Mgiven : Mx;
    var eps = Math.pow(10, Math.round(Math.log10(bound) + (r() < 0.5 ? 0.6 : -0.6)));
    if(Math.abs(Math.log10(bound / eps)) < 0.08) eps *= 10;
    var good = bound < eps;
    var given = Mgiven != null ? (fS ? 'Every derivative of $' + fTex + '$ is $\\pm\\sin x$ or $\\pm\\cos x$, so $|f^{(' + (n + 1) + ')}(t)| \\le 1$ for all $t$.' : 'For $' + Math.min(c, x1) + ' \\le t \\le ' + Math.max(c, x1) + '$, $|f^{(' + (n + 1) + ')}(t)| \\le ' + Mgiven + '$.') : '';
    if(Mgiven == null) steps.push(stepNum('M', H('Find the maximum of $|f^{(' + (n + 1) + ')}(t)|$ for $t$ between $' + c + '$ and $' + x1 + '$.'), cellX(Mx, mis), { d: 3, hint: H('$f^{(' + (n + 1) + ')}(t) = ' + dTex + '$ here. Where on the interval is it largest?') }));
    else steps.push(choice(r, 'which', H('Which derivative does the Lagrange error bound for $P_' + n + '$ use?'), [
      { code: 'n1', html: '$f^{(' + (n + 1) + ')}$, one order above the degree', why: 'Right: the Lagrange bound uses the derivative one order above the degree of the polynomial.' },
      { code: 'n', html: '$f^{(' + n + ')}$, the order of the degree', why: 'The error of $P_' + n + '$ is governed by the next derivative, $f^{(' + (n + 1) + ')}$.' },
      { code: 'n2', html: '$f^{(' + (n + 2) + ')}$, two orders above the degree', why: 'One order above the degree: $f^{(' + (n + 1) + ')}$.' }
    ], { practice: '3.B', level: 'analyze' }, codes));
    steps.push(stepNum('B', H('Compute the Lagrange error bound for $P_' + n + '(' + x1 + ')$.'), cellR(bound, [
      { value: Muse * Math.pow(h, n + 1) / fact(n), why: H('Divide by $(n + 1)! = ' + (n + 1) + '! = ' + fact(n + 1) + '$, not $' + n + '!$.') },
      { value: Muse * Math.pow(h, n) / fact(n), why: H('Both go up by one: $\\frac{M}{(n+1)!}|x - c|^{n+1}$ with $n + 1 = ' + (n + 1) + '$.') },
      { value: Muse * Math.pow(h, n) / fact(n + 1), why: H('The power is $n + 1 = ' + (n + 1) + '$ too: $|' + x1 + ' - ' + c + '|^{' + (n + 1) + '}$.') }]), { practice: '1.E', level: 'apply', hint: H('$\\frac{M}{(n+1)!}|x - c|^{n+1}$; three significant figures, or scientific notation like 2.5e-5.') }));
    steps.push(choice(r, 'tol', H('Is $P_' + n + '(' + x1 + ')$ guaranteed to be within $' + sci(eps) + '$ of $f(' + x1 + ')$?'), good ? [
      { code: 'yes', html: 'Yes: the error is at most $' + sci(bound) + '$, below $' + sci(eps) + '$', why: 'Right: the error is at most the bound, and the bound is below the tolerance.' },
      { code: 'eq', html: 'Yes: the error is exactly $' + sci(bound) + '$, the bound', why: 'The bound is an upper limit on the error, not its value: say "at most".' },
      { code: 'no', html: 'No: a bound that small cannot make it certain at all', why: 'A smaller bound is better: the error is at most $' + sci(bound) + '$, below the tolerance.' }
    ] : [
      { code: 'ng', html: 'Not guaranteed: the bound $' + sci(bound) + '$ is more than $' + sci(eps) + '$', why: 'Right: the bound does not show it. (The actual error may still be smaller; the bound cannot promise it.)' },
      { code: 'no', html: 'No: the error is $' + sci(bound) + '$, so it is more than $' + sci(eps) + '$', why: 'The bound is an upper limit, not the error: the actual error may well be smaller, but it is not guaranteed.' },
      { code: 'yes', html: 'Yes: the error is at most $' + sci(bound) + '$, which is close enough', why: 'At most $' + sci(bound) + '$, and that is more than $' + sci(eps) + '$, so it is not guaranteed.' }
    ], { practice: '4.E', level: 'analyze' }, codes));
    var intro = fS === null ? 'The function $f$ has derivatives of all orders. ' + given + ' Let $P_' + n + '(x)$ be the Taylor polynomial of degree ' + n + ' for $f$ about $x = ' + c + '$, used to approximate $f(' + x1 + ')$.'
      : 'Let $P_' + n + '(x)$ be the Taylor polynomial of degree ' + n + ' for $f(x) = ' + fTex + '$ about $x = 0$, used to approximate $f(' + x1 + ')$.' + (given ? ' ' + given : '');
    return { ctx: ctx.id, topic: ctx.topic, type: 'lagrange', text: H('<p>' + intro + '</p>'), steps: steps,
      solution: [H(Mgiven != null ? given : '$|f^{(' + (n + 1) + ')}(t)| = ' + dTex.replace(/^\\frac\{-/, '\\frac{') + '$ is largest at $t = ' + (v === 'exp' ? x1 : 0) + '$ on the interval: $M = ' + (v === 'exp' ? 'e^{' + x1 + '} \\approx ' + dn(Mx, 4) : fact(n)) + '$.'),
        H('$|f(' + x1 + ') - P_' + n + '(' + x1 + ')| \\le \\frac{M}{' + (n + 1) + '!}|' + x1 + ' - ' + c + '|^{' + (n + 1) + '} \\approx ' + sci(bound) + '$.'), H(good ? 'That is less than $' + sci(eps) + '$: guaranteed.' : 'That is more than $' + sci(eps) + '$: the bound does not guarantee it.')],
      fig: { kind: 'lag', f: fS, c: c, n: n, x1: x1, bound: bound }, chk: { v: v, f: fS, c: c, n: n, x1: x1, M: Mgiven, eps: eps }, codes: codes };
  }

  /* ---------- the alternating series error bound. Families of |a_n| (b), the sign, n0, the known sum where there
     is one, and the tolerances that fit how fast the terms fall (eps: powers of ten). */
  var ALTF = {
    pk: { pick: function(r){ return { p: r.pick([2, 3, 4]) }; }, make: function(P){ var p = P.p; return { tex: '\\frac{(-1)^{n+1}}{n^' + p + '}', b: function(n){ return Math.pow(n, -p); }, n0: 1, sg: 'n+1', sumTex: p === 2 ? '\\frac{\\pi^2}{12}' : p === 4 ? '\\frac{7\\pi^4}{720}' : null, sum: p === 2 ? Math.PI * Math.PI / 12 : p === 4 ? 7 * Math.pow(Math.PI, 4) / 720 : null, eps: p === 2 ? [2, 3] : p === 3 ? [2, 3, 4] : [3, 4, 5] }; } },
    fact: { pick: function(r){ return { w: r.int(0, 2) }; }, make: function(P){ var w = P.w; return { tex: w === 0 ? '\\frac{(-1)^{n}}{n!}' : w === 1 ? '\\frac{(-1)^{n}}{(2n)!}' : '\\frac{(-1)^{n}}{(2n+1)!}', b: function(n){ return 1 / fact(w === 0 ? n : 2 * n + (w === 2 ? 1 : 0)); }, n0: 0, sg: 'n', sumTex: w === 0 ? '\\frac{1}{e}' : w === 1 ? '\\cos 1' : '\\sin 1', sum: w === 0 ? 1 / Math.E : w === 1 ? Math.cos(1) : Math.sin(1), eps: [3, 4, 5, 6, 7] }; } },
    pow: { pick: function(r){ return { k: r.int(2, 5) }; }, make: function(P){ var k = P.k; return { tex: '\\frac{(-1)^{n+1}}{n \\, ' + k + '^n}', b: function(n){ return 1 / (n * Math.pow(k, n)); }, n0: 1, sg: 'n+1', sumTex: '\\ln\\frac{' + (k + 1) + '}{' + k + '}', sum: Math.log((k + 1) / k), eps: [3, 4, 5, 6] }; } },
    lb: { pick: function(r){ return { a: r.int(1, 4), b: r.int(1, 3) }; }, make: function(P){ var a = P.a, c = P.b; return { tex: '\\frac{(-1)^{n}}{' + (a === 1 ? '' : a) + 'n + ' + c + '}', b: function(n){ return 1 / (a * n + c); }, n0: 0, sg: 'n', sumTex: a === 2 && c === 1 ? '\\frac{\\pi}{4}' : null, sum: a === 2 && c === 1 ? Math.PI / 4 : null, eps: [2] }; } },
    sq: { pick: function(r){ return { c: r.int(1, 5) }; }, make: function(P){ var c = P.c; return { tex: '\\frac{(-1)^{n+1}}{n^2 + ' + c + '}', b: function(n){ return 1 / (n * n + c); }, n0: 1, sg: 'n+1', sumTex: null, sum: null, eps: [2, 3, 4] }; } }
  };
  function altFam(id, prm){ var A = ALTF[id].make(prm); A.id = id; A.prm = prm; return A; }
  function genAlt(r, ctx){
    var codes = {}, taylor = (ctx.fams || []).indexOf('taylor') > -1;
    if(!taylor){
      var id0 = r.pick(Object.keys(ALTF)), A = altFam(id0, ALTF[id0].pick(r)), id = A.id, N = r.int(3, 8), last = A.n0 + N - 1, B = A.b(last + 1);
      var k = r.pick(A.eps), eps = Math.pow(10, -k), Nmin = 1; while(A.b(A.n0 + Nmin) >= eps) Nmin++;
      /* Why the bound applies, and on which side of S the partial sum lies: S - S_N has the sign of the first term left
         out, so the key moves between "above" and "below" (review 2026-12-23: the "why" key never changed). */
      var nOut = A.n0 + N, sgOut = A.sg === 'n' ? (nOut % 2 ? -1 : 1) : (nOut % 2 ? 1 : -1), side = sgOut > 0 ? 'below' : 'above', other = side === 'above' ? 'below' : 'above';
      var sideWhy = 'The first term left out, $a_{' + nOut + '}$, is ' + (sgOut > 0 ? 'positive' : 'negative') + ', so $S$ is ' + (sgOut > 0 ? 'above' : 'below') + ' $S_{' + N + '}$: $S_{' + N + '}$ is ' + side + ' $S$.';
      var steps = [
        choice(r, 'why', H('Why does the alternating series error bound apply, and where is $S_{' + N + '}$ compared with the sum $S$?'), [
          { code: 'ok-' + side, html: 'The signs alternate and the sizes shrink to 0; $S_{' + N + '}$ is ' + side + ' $S$', why: 'Right: those are the alternating series test\'s conditions, and they make the bound hold. ' + sideWhy },
          { code: 'ok-' + other, html: 'The signs alternate and the sizes shrink to 0; $S_{' + N + '}$ is ' + other + ' $S$', why: 'The reason is right, the side is not. ' + sideWhy },
          { code: 'lim-' + side, html: 'All it needs is terms that approach 0; $S_{' + N + '}$ is ' + side + ' $S$', why: 'Also needed: the signs alternate and the sizes decrease. Terms approaching 0 alone bound nothing.' },
          { code: 'ratio-' + side, html: 'The ratio test limit is below 1; $S_{' + N + '}$ is ' + side + ' $S$', why: 'That can show convergence, not the size of the error. The bound needs alternating signs with sizes decreasing to 0.' }
        ], { practice: '3.B', level: 'analyze' }, codes),
        stepNum('B', H('The sum of the first ' + N + ' terms, $S_{' + N + '}$, approximates the sum. Give the alternating series error bound.'), cellR(B, [{ value: A.b(last), why: H('That is the last term used. The bound is the first term left out, $|a_{' + (last + 1) + '}|$.') }, { value: A.b(last + 2), why: H('Use the first term left out, $|a_{' + (last + 1) + '}|$.') }]), { hint: H('The size of the first term left out; three significant figures or a fraction.') }),
        stepNum('N', H('How many terms are needed to guarantee an error less than $' + sci(eps) + '$?'), M.cell(Nmin, 0, [{ value: Nmin + 1, why: H('With ' + Nmin + ' terms the bound is $|a_{' + (A.n0 + Nmin) + '}| = ' + sci(A.b(A.n0 + Nmin)) + '$, already less than $' + sci(eps) + '$.') }, { value: Nmin - 1, why: H('With ' + (Nmin - 1) + ' terms the bound is $' + sci(A.b(A.n0 + Nmin - 1)) + '$, not yet less than $' + sci(eps) + '$.') }], 0.01), { d: 0, practice: '1.E', hint: H('Find the first term smaller than $' + sci(eps) + '$: the terms before it are the ones you add.') })
      ];
      return { ctx: ctx.id, topic: ctx.topic, type: 'altbound', text: H('<p>Consider the alternating series $\\sum_{n=' + A.n0 + '}^{\\infty} ' + A.tex + '$.</p>'), steps: steps,
        solution: [H('The series alternates and $|a_n|$ decreases to 0, so $|S - S_N| \\le |a_{N+1}|$, the first term left out. ' + sideWhy), H('With ' + N + ' terms (through $n = ' + last + '$): error $\\le ' + sci(B) + '$.'), H('The first term below $' + sci(eps) + '$ is $|a_{' + (A.n0 + Nmin) + '}|$, so ' + Nmin + ' terms are enough.')],
        fig: { kind: 'alt', id: id, prm: A.prm, n0: A.n0, N: N, sum: A.sum, sumTex: A.sumTex }, chk: { v: 'series', id: id, prm: A.prm, n0: A.n0, sg: A.sg, N: N, eps: eps, side: side }, codes: codes };
    }
    /* a Maclaurin polynomial at a point. Mostly a series that alternates at x (the first nonzero term left out bounds the
       error); about one in four is e^x at a positive x, where every term is positive, so the Lagrange bound is the natural
       one (review 2026-12-23: the "which bound" key never changed). */
    var f = r() < 0.25 ? 'exp' : r.pick(['sin', 'cos', 'expneg', 'atan', 'ln']), x1, n, cs = [], next, skip, j, lag = f === 'exp';
    x1 = f === 'atan' || f === 'ln' ? r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) : r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]);
    if(f === 'sin'){ n = r.pick([3, 5, 7]); for(j = 0; j <= n + 2; j++) cs.push(j % 2 ? (j % 4 === 1 ? 1 : -1) / fact(j) : 0); next = n + 2; skip = n + 1; }
    else if(f === 'cos'){ n = r.pick([2, 4, 6]); for(j = 0; j <= n + 2; j++) cs.push(j % 2 ? 0 : (j % 4 === 0 ? 1 : -1) / fact(j)); next = n + 2; skip = n + 1; }
    else if(f === 'atan'){ n = r.pick([3, 5]); for(j = 0; j <= n + 2; j++) cs.push(j % 2 ? (j % 4 === 1 ? 1 : -1) / j : 0); next = n + 2; skip = n + 1; }
    else if(f === 'ln'){ n = r.pick([2, 3, 4]); cs.push(0); for(j = 1; j <= n + 2; j++) cs.push((j % 2 ? 1 : -1) / j); next = n + 1; skip = n; }
    else if(f === 'exp'){ n = r.pick([2, 3, 4, 5]); for(j = 0; j <= n + 2; j++) cs.push(1 / fact(j)); next = n + 1; skip = n; }
    else { n = r.pick([2, 3, 4]); for(j = 0; j <= n + 2; j++) cs.push(Math.pow(-1, j) / fact(j)); next = n + 1; skip = n; }
    var xv = x1, Pv = 0; for(j = 0; j <= n; j++) Pv += cs[j] * Math.pow(xv, j);
    var fT = f === 'sin' ? '\\sin x' : f === 'cos' ? '\\cos x' : f === 'atan' ? '\\arctan x' : f === 'ln' ? '\\ln(1 + x)' : f === 'exp' ? 'e^x' : 'e^{-x}', P = polyOf(cs.slice(0, n + 1), 0);
    var eX = xv === 1 ? 'e' : 'e^{' + xv + '}';
    var fAt = f === 'expneg' ? 'e^{-' + xv + '}' : f === 'exp' ? eX : f === 'ln' ? '\\ln ' + (+(1 + xv).toFixed(4)) : fT.replace('x', '(' + xv + ')'), PvT = String(+Pv.toFixed(6));
    var Mx = Math.exp(xv), Bt = lag ? Mx * Math.pow(xv, n + 1) / fact(n + 1) : Math.abs(cs[next]) * Math.pow(xv, next);
    var zeroSkip = next !== skip, wrongB = zeroSkip ? Math.pow(xv, skip) / (f === 'atan' ? skip : fact(skip)) : Math.abs(cs[n]) * Math.pow(xv, n);
    var nextT = f === 'atan' || f === 'ln' ? '\\frac{' + xv + '^{' + next + '}}{' + next + '}' : '\\frac{' + xv + '^{' + next + '}}{' + next + '!}';
    var lagT = '\\frac{' + eX + '}{' + (n + 1) + '!}' + (xv === 1 ? '' : '(' + xv + ')^{' + (n + 1) + '}');
    var whyAlt = lag ? 'At $x = ' + xv + '$ every term $\\frac{x^k}{k!}$ is positive: nothing alternates, so the alternating bound does not apply.' : 'Right: the first term left out bounds the error.';
    var whyLag = lag ? 'Right: the terms do not alternate, so use $\\frac{M}{(n+1)!}|x|^{n+1}$ with $M = \\max |f^{(' + (n + 1) + ')}(t)| = ' + eX + '$ on $[0, ' + xv + ']$.' : 'At $x = ' + xv + '$ the terms alternate in sign, and then the first term left out is the natural bound.';
    var steps2 = [
      choice(r, 'which', H('Which bound is the natural one for $|' + fAt + ' - P_' + n + '(' + xv + ')|$?'), [
        { code: lag ? 'lag' : 'alt', html: lag ? 'The Lagrange error bound: at $x = ' + xv + '$ the terms keep one sign' : 'The alternating series bound: at $x = ' + xv + '$ the signs alternate', why: lag ? whyLag : whyAlt },
        { code: lag ? 'alt' : 'lag', html: lag ? 'The alternating series bound: at $x = ' + xv + '$ the signs alternate' : 'The Lagrange error bound: at $x = ' + xv + '$ the terms keep one sign', why: lag ? whyAlt : whyLag },
        { code: 'none', html: 'No bound applies: infinitely many terms are left out of $P_' + n + '$', why: 'An error bound handles all the terms left out at once: ' + (lag ? 'the Lagrange bound does here.' : 'here the first term left out bounds them.') },
        { code: 'geo', html: 'The geometric series formula: the terms shrink at one rate', why: 'This is not geometric: the ratio of consecutive terms changes.' }
      ], { practice: '3.B', level: 'analyze' }, codes),
      lag ? stepNum('B', H('Give the Lagrange error bound for $P_' + n + '(' + xv + ')$, with $M = ' + eX + '$.'), cellR(Bt, [
          { value: Math.pow(xv, n + 1) / fact(n + 1), why: H('That uses $M = 1$, the value of $e^t$ at $t = 0$. $e^t$ increases, so on $[0, ' + xv + ']$ its largest value is $' + eX + '$.') },
          { value: Mx * Math.pow(xv, n) / fact(n), why: H('Both go up by one: $\\frac{M}{(n+1)!}|x|^{n+1}$ with $n + 1 = ' + (n + 1) + '$.') },
          { value: Mx * Math.pow(xv, n + 1) / fact(n), why: H('Divide by $(n + 1)! = ' + fact(n + 1) + '$, not $' + n + '!$.') }]), { hint: H('$\\frac{M}{(n+1)!}|x - 0|^{n+1}$. Three significant figures or scientific notation.') })
      : stepNum('B', H('Give the alternating series error bound for $P_' + n + '(' + xv + ')$.'), cellR(Bt, [{ value: wrongB, why: H(!zeroSkip ? 'That is the last term used. The bound is the first term left out, $' + nextT + '$.' : 'The $x^{' + skip + '}$ term of $' + fT + '$ is 0, so it is not left out. The first nonzero term left out is $' + nextT + '$.') }].concat(f === 'atan' || f === 'ln' ? [{ value: Math.pow(xv, next) / fact(next), why: H('No factorial here: the coefficient of $x^{' + next + '}$ in $' + fT + '$ is $\\frac{1}{' + next + '}$ in size.') }] : [{ value: Math.pow(xv, next) / fact(next - 1), why: H('The factorial is $' + next + '! = ' + fact(next) + '$.') }])), { hint: H('The first nonzero term left out, at $x = ' + xv + '$. Three significant figures or scientific notation.') }),
      choice(r, 'say', H('So:'), [
        { code: 'le', html: '$|' + fAt + ' - P_' + n + '(' + xv + ')| \\le ' + sci(Bt) + '$', why: 'Right: "at most", with the bound.' },
        { code: 'eq', html: '$|' + fAt + ' - P_' + n + '(' + xv + ')| = ' + sci(Bt) + '$', why: 'The bound is an upper limit on the error, not its value.' },
        { code: 'ge', html: '$|' + fAt + ' - P_' + n + '(' + xv + ')| \\ge ' + sci(Bt) + '$', why: 'The other way: the error is at most the bound.' }
      ], { practice: '4.E', level: 'analyze' }, codes)
    ];
    return { ctx: ctx.id, topic: ctx.topic, type: 'altbound', text: H('<p>$P_' + n + '(x) = ' + P.tex + '$ is the Taylor polynomial of degree ' + n + ' for $' + fT + '$ about $x = 0$. Its value $P_' + n + '(' + xv + ') = ' + PvT + '$ approximates $' + fAt + '$.</p>'), steps: steps2,
      solution: lag ? [H('At $x = ' + xv + '$ every term of the series of $e^x$ is positive, so the Lagrange bound is the one to use.'), H('$|f^{(' + (n + 1) + ')}(t)| = e^t \\le ' + eX + '$ on $[0, ' + xv + ']$, so the bound is $' + lagT + ' \\approx ' + sci(Bt) + '$.'), H('So $|' + fAt + ' - P_' + n + '(' + xv + ')| \\le ' + sci(Bt) + '$.')]
        : [H('At $x = ' + xv + '$ the Maclaurin series of $' + fT + '$ alternates, and its terms decrease in size to 0.'), H('The first nonzero term left out is $' + nextT + ' \\approx ' + sci(Bt) + '$.'), H('So $|' + fAt + ' - P_' + n + '(' + xv + ')| \\le ' + sci(Bt) + '$.')],
      fig: { kind: 'talt', f: f, n: n, x1: xv, bound: Bt }, chk: { v: 'taylor', f: f, n: n, x1: xv, lag: lag }, codes: codes };
  }

  var GEN = { coef: genCoef, maclaurin: genMaclaurin, lagrange: genLagrange, altbound: genAlt };
  function generate(r, ctx, type){
    var kind = type || ctx.kind || 'coef';
    if(!GEN[kind]) throw new Error('taylorLab.generate: no problem kind "' + kind + '"');
    return prettyKeys(GEN[kind](r, ctx));
  }
  /* A key as a student would type it, for "Show the answer": abs() as bars (ln|x - 1|), no 1*, ^1 or /1,
     no "+ -", 2x for 2*x, x^3/6 for (1/6)*x^3, 3/b for 3*b^(-1). Kept only when it evaluates to the very
     same function at the cell's points (M.compare), so grading never changes. (BC review, tools-exams.) */
  function pretty(s, E){
    var t = String(s), i, guard = 0;
    while((i = t.indexOf('abs(')) > -1 && guard++ < 20){
      var d = 0, j = i + 3;
      for(; j < t.length; j++){ if(t.charAt(j) === '(') d++; else if(t.charAt(j) === ')'){ d--; if(!d) break; } }
      if(j >= t.length) break;
      t = t.slice(0, i) + '|' + t.slice(i + 4, j) + '|' + t.slice(j + 1);
    }
    t = t.replace(/ln\(\|([^|]*)\|\)/g, 'ln|$1|')
      .replace(/(\d)\*\((ln\|[^|]*\|)\)/g, '$1 $2')
      .replace(/\((-?\d+)\/(\d+)\)\*(ln\|[^|]*\|)/g, function(m, n, q, v){ return (n === '1' ? '' : n === '-1' ? '-' : n + ' ') + v + '/' + q; })
      .replace(/\((-?\d+)\/(\d+)\)\*([a-z])\^\(-(\d+)\)/g, function(m, n, q, v, k){ return n + '/(' + q + v + (k === '1' ? '' : '^' + k) + ')'; })
      .replace(/\/1(?![\d.])/g, '')
      .replace(/\^1(?![\d.\/])/g, '')
      .replace(/\((-?\d+)\/(\d+)\)\*(e\^\([^()]*\)|sin\([^()]*\)|cos\([^()]*\))/g, function(m, n, q, v){ return (n === '1' ? '' : n === '-1' ? '-' : n + ' ') + v + '/' + q; })
      .replace(/(^|[\s(])\((-?\d+(?:\.\d+)?(?:\/\d+)?)\)(?![\^*(\w])/g, '$1$2')
      .replace(/\+\s*-\s*/g, '- ').replace(/-\s+-\s*/g, '+ ')
      .replace(/(^|[^\w.)|])1\*(?=[a-z(|])/g, '$1')
      .replace(/\((\d+)\/(\d+)\)\*([a-z](?:\^\d+)?)(?![\w(^])/g, function(m, n, q, v){ return (n === '1' ? '' : n) + v + '/' + q; })
      .replace(/(^|[^\^\w.])(\d+)\*(ln|sin|cos|tan|atan|sqrt|e\^)/g, '$1$2 $3')
      .replace(/(^|[^\^\w.])(\d+)\*([a-z(|])/g, '$1$2$3')
      .replace(/(^|[^\^\w.])(\d+)?([a-z])\^\(-1\)/g, function(m, p, c, v){ return p + (c || '1') + '/' + v; })
      .replace(/(^|[^\^\w.])(\d+)?([a-z])\^\(-([2-9])\)/g, function(m, p, c, v, k){ return p + (c || '1') + '/' + v + '^' + k; })
      .replace(/(^|[^\^\w.])(\d+)?([a-z])\^\(-1\/2\)/g, function(m, p, c, v){ return p + (c || '1') + '/sqrt(' + v + ')'; })
      .replace(/\((\d+)\/(\d+)\)\*(\([^()]*\)\^\d+)/g, function(m, n, q, v){ return (n === '1' ? '' : n) + v + '/' + q; })
      .replace(/(^|[^a-z])([a-z])\*(?=[a-df-z]\b|\()/g, '$1$2')
      .replace(/^\+\s*/, '').trim();
    if(t === s) return s;
    try{ var c = M.compare(t, s, { vars: E.vars, mode: 'exact', domain: E.domain }); return c && c.valid && c.equal ? t : s; }catch(e){ return s; }
  }
  function prettyKeys(p){
    (p.steps || []).forEach(function(st){ var E = st.kind === 'expr' && st.cell && st.cell.expr; if(E) E.answer = pretty(E.answer, E); });
    return p;
  }

  M.register('taylorLab', {
    FUNCS: FUNCS, funcById: funcById, coef: coef, poly: poly, polyTex: polyTex, maxAbsDeriv: maxAbsDeriv, lagrange: lagrange, altBound: altBound,
    ALTF: ALTF, altFam: altFam, generate: generate, KINDS: Object.keys(GEN), fact: fact, tn: tn, dn: dn, sci: sci, polyOf: polyOf
  });
})(typeof window !== 'undefined' ? window : globalThis);
