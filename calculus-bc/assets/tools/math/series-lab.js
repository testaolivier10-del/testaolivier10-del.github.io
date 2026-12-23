/* Series lab: the model (docs/apcalcbc-architecture.md, "Trainers"; spec section 6). OWNED BY
   THIS TOOL ONLY (builder T1). Registers ApCalcMath.seriesLab; pure functions, no DOM, so
   scripts/lib/apcalcbc-tool-checks/series-lab.mjs runs it in node with the code the page runs.

   The six tests the CED assesses (docs/apcalcbc-authoring-guide.md, "Scope"):
     TESTS                      key -> { name, short }: nth, integral, direct, limit, alt, ratio
   Explore
     GALLERY                    number series: { id, chip, tex, a(n), n0, sum, sumTex, verdict,
                                  best, board: { test: [verdict, why] } }; verdict 'abs' | 'cond' | 'div'
     POWER                      power series: { id, chip, tex, center, R, loIn, hiIn, term(x, n), n0,
                                  f(x) | null, fTex, ratioTex, ends: { lo, hi } }
     partial(a, n0, N)          [S_n0, ..., S_(n0+N-1)]: the partial sums, summed in order
     powerAt(P, x, N)           { sums, L (ratio limit at x), where: 'in'|'out'|'lo'|'hi'|'center' }
     geoSum(first, r, N)        the closed form first(1 - r^N)/(1 - r) (tests compare it with partial())
   Test yourself
     generate(rng, ctx, type)   a seeded problem in ApCalcTools.drill's format. Kinds:
       partial   S_n given: a_1, a_3, the sum, does it converge
       sum       geometric: r, the first term, S_3, converges?, the sum
       test      choose and justify a test (ctx.fams: nth, integral, direct, limit, alt, ratio)
       absolute  sum of |a_n|, sum of a_n, absolutely / conditionally / diverges
       interval  ratio test limit, radius, both endpoints, the interval (an interval step,
                 graded by ApCalcBCInterval on the page)
     Every problem carries chk: { fam, prm, ... } (the givens) and codes: { stepKey: [code per
     option] }, so the validator recomputes each key from the givens with its own code. */
(function(G){
  'use strict';
  var M = G.ApCalcMath;
  if(!M) return;
  function H(s){ var t = G.ApCalcTex; return t ? t.html(s) : s; }

  /* ------------------------------------------------- numbers as TeX */
  function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ var t = a % b; a = b; b = t; } return a || 1; }
  function fracOf(v){
    if(!isFinite(v)) return null;
    for(var d = 1; d <= 400; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9 * Math.max(1, Math.abs(v * d))) return { n: Math.round(v * d), d: d };
    return null;
  }
  function tn(v){
    var f = fracOf(v);
    if(f && f.d === 1) return String(f.n);
    if(f) return (f.n < 0 ? '-' : '') + '\\frac{' + Math.abs(f.n) + '}{' + f.d + '}';
    return String(+v.toFixed(3));
  }
  function pn(v){ return v < 0 ? '\\left(' + tn(v) + '\\right)' : tn(v); }
  function dn(v, d){ var s = (+v).toFixed(d == null ? 3 : d); return /^-0\.?0*$/.test(s) ? s.slice(1) : s; }
  // a decimal, the way a calculator shows it, never "Infinity"
  function dec(v){ return isFinite(v) ? String(+(+v).toPrecision(6)) : 'undefined'; }
  // plain text of a fraction for a typed answer hint: 2/3
  function ft(v){ var f = fracOf(v); return f ? (f.d === 1 ? String(f.n) : f.n + '/' + f.d) : dn(v); }
  function fact(n){ var p = 1; for(var k = 2; k <= n; k++) p *= k; return p; }
  function cellX(ans, mis){ return M.cell(ans, 0, mis || [], 0.0011); }       // exact or to 3 places
  function cellR(ans, mis){ return M.cell(ans, 0.006, mis || [], 0); }        // 3 significant figures
  function shuffle(r, n){ var idx = []; for(var i = 0; i < n; i++) idx.push(i); for(i = n - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; } return idx; }
  function sumTex(atex, n0){ return '\\sum_{n=' + n0 + '}^{\\infty} ' + atex; }

  var TESTS = {
    nth: { name: 'The nth term test', short: 'nth term' },
    integral: { name: 'The integral test', short: 'Integral' },
    direct: { name: 'The direct comparison test', short: 'Direct comparison' },
    limit: { name: 'The limit comparison test', short: 'Limit comparison' },
    alt: { name: 'The alternating series test', short: 'Alternating series' },
    ratio: { name: 'The ratio test', short: 'Ratio' }
  };
  /* The six tests as options: each name with what it looks at, all the same visible length (37 characters), so the
     keyed test is never given away as the longest or the shortest option (review 2026-12-23). */
  var TNAME = { nth: 'The $n$th term test: does $a_n$ tend to 0?', integral: 'The integral test: is $\\int f(x)\\,dx$ finite?', direct: 'The direct comparison test: $a_n$ vs. $b_n$', limit: 'The limit comparison test: $\\lim \\frac{a_n}{b_n} > 0$?', alt: 'The alternating series test: $+$ then $-$', ratio: 'The ratio test: the limit of $\\left|\\frac{a_{n+1}}{a_n}\\right|$' };

  /* ---------------------------------------------------------- explore */
  var LN2 = Math.log(2);
  function V(v, why){ return [v, why]; }
  var NA_POS = V('na', 'The terms change sign, and this test needs positive terms.');
  var NA_ALT = V('na', 'The terms are all positive: the series does not alternate.');
  /* A series that is itself the benchmark (1/2^n, 1/n^2, 1/n): comparing it with itself is circular, so the comparison
     tests do not apply; its own fact settles it (review 2026-12-23, tv2-bc2-series-direct-self). */
  function SELF(fact){ return V('na', 'This series is the benchmark itself: with $b_n = a_n$ the comparison only repeats the fact it would need, that a ' + fact + ' behaves as it does. Use that fact directly; the comparison tests are for series that are not already a benchmark.'); }
  var GALLERY = [
    { id: 'geo', chip: '1/2ⁿ', tex: '\\sum_{n=1}^{\\infty} \\frac{1}{2^n}', a: function(n){ return Math.pow(0.5, n); }, n0: 1, sum: 1, sumTex: '1', verdict: 'abs', best: 'ratio', known: 'A geometric series with ratio $r = \\frac{1}{2}$: it converges because $|r| < 1$, to $\\frac{\\text{first term}}{1 - r} = \\frac{1/2}{1 - 1/2} = 1$.',
      board: { nth: V('inc', '$\\lim a_n = 0$: the nth term test decides nothing when the limit is 0.'), integral: V('works', '$f(x) = 2^{-x}$ is positive, continuous and decreasing, and $\\int_1^{\\infty} 2^{-x}\\,dx$ converges.'), direct: SELF('geometric series with $|r| < 1$'), limit: SELF('geometric series with $|r| < 1$'), alt: NA_ALT, ratio: V('works', '$\\lim \\frac{a_{n+1}}{a_n} = \\frac{1}{2} < 1$: it converges.') } },
    { id: 'p2', chip: '1/n²', tex: '\\sum_{n=1}^{\\infty} \\frac{1}{n^2}', a: function(n){ return 1 / (n * n); }, n0: 1, sum: Math.PI * Math.PI / 6, sumTex: '\\frac{\\pi^2}{6}', verdict: 'abs', best: 'integral', known: 'A p-series with $p = 2 > 1$: it converges. Its sum, $\\frac{\\pi^2}{6}$, is a famous result (Euler); the course never asks for it.',
      board: { nth: V('inc', '$\\lim a_n = 0$: no conclusion.'), integral: V('works', '$f(x) = \\frac{1}{x^2}$ is positive, continuous and decreasing, and $\\int_1^{\\infty} \\frac{dx}{x^2} = 1$ converges, so the series converges.'), direct: SELF('p-series with $p = 2 > 1$'), limit: SELF('p-series with $p = 2 > 1$'), alt: NA_ALT, ratio: V('inc', '$\\lim \\frac{a_{n+1}}{a_n} = \\lim \\frac{n^2}{(n+1)^2} = 1$: the ratio test decides nothing.') } },
    { id: 'harm', chip: '1/n', tex: '\\sum_{n=1}^{\\infty} \\frac{1}{n}', a: function(n){ return 1 / n; }, n0: 1, sum: null, verdict: 'div', best: 'integral', known: 'The harmonic series (a p-series with $p = 1$) diverges, even though its terms approach 0. The partial sums grow like $\\ln n$: slowly, but without bound.',
      board: { nth: V('inc', '$\\lim a_n = 0$, so the nth term test decides nothing: terms that approach 0 are needed, not enough.'), integral: V('works', '$f(x) = \\frac{1}{x}$ is positive, continuous and decreasing, and $\\int_1^{\\infty} \\frac{dx}{x} = \\lim_{b \\to \\infty} \\ln b$ diverges.'), direct: SELF('harmonic series, a p-series with $p = 1$'), limit: SELF('harmonic series, a p-series with $p = 1$'), alt: NA_ALT, ratio: V('inc', '$\\lim \\frac{n}{n+1} = 1$: no conclusion.') } },
    { id: 'altharm', chip: '(−1)ⁿ⁺¹/n', tex: '\\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1}}{n}', a: function(n){ return (n % 2 ? 1 : -1) / n; }, n0: 1, sum: LN2, sumTex: '\\ln 2', verdict: 'cond', best: 'alt', known: 'The alternating harmonic series converges (to $\\ln 2$), but only conditionally: the series of absolute values is the harmonic series, which diverges.',
      board: { nth: V('inc', '$\\lim a_n = 0$: no conclusion.'), integral: V('na', 'The terms change sign; the integral test needs positive terms.'), direct: NA_POS, limit: NA_POS, alt: V('works', '$|a_n| = \\frac{1}{n}$ decreases and approaches 0, so the series converges.'), ratio: V('inc', '$\\lim \\left|\\frac{a_{n+1}}{a_n}\\right| = 1$: no conclusion.') } },
    { id: 'leib', chip: '(−1)ⁿ/(2n+1)', tex: '\\sum_{n=0}^{\\infty} \\frac{(-1)^{n}}{2n+1}', a: function(n){ return (n % 2 ? -1 : 1) / (2 * n + 1); }, n0: 0, sum: Math.PI / 4, sumTex: '\\frac{\\pi}{4}', verdict: 'cond', best: 'alt', known: 'Leibniz\'s series for $\\frac{\\pi}{4}$ (the Maclaurin series of $\\arctan x$ at $x = 1$). It converges, conditionally, and very slowly.',
      board: { nth: V('inc', '$\\lim a_n = 0$: no conclusion.'), integral: V('na', 'The terms change sign.'), direct: NA_POS, limit: NA_POS, alt: V('works', '$|a_n| = \\frac{1}{2n+1}$ decreases and approaches 0.'), ratio: V('inc', '$\\lim \\left|\\frac{a_{n+1}}{a_n}\\right| = 1$: no conclusion.') } },
    { id: 'fact', chip: '1/n!', tex: '\\sum_{n=0}^{\\infty} \\frac{1}{n!}', a: function(n){ return 1 / fact(n); }, n0: 0, sum: Math.E, sumTex: 'e', verdict: 'abs', best: 'ratio', known: 'The Maclaurin series of $e^x$ at $x = 1$: it converges to $e$, and fast, because $n!$ grows faster than any power.',
      board: { nth: V('inc', '$\\lim a_n = 0$: no conclusion.'), integral: V('na', '$n!$ is defined only at whole numbers: there is no continuous $f(x)$ to integrate.'), direct: V('works', 'For $n \\ge 1$, $\\frac{1}{n!} \\le \\frac{1}{2^{n-1}}$, a convergent geometric series.'), limit: V('inc', 'No simple series has terms of the same size; the ratio test is the natural choice.'), alt: NA_ALT, ratio: V('works', '$\\frac{a_{n+1}}{a_n} = \\frac{n!}{(n+1)!} = \\frac{1}{n+1} \\to 0 < 1$: it converges.') } },
    { id: 'ratio3', chip: '3ⁿ/n!', tex: '\\sum_{n=0}^{\\infty} \\frac{3^n}{n!}', a: function(n){ return Math.pow(3, n) / fact(n); }, n0: 0, sum: Math.exp(3), sumTex: 'e^3', verdict: 'abs', best: 'ratio', known: 'The terms grow at first (up to $n = 3$), then the factorial wins. The sum is $e^3$, the series of $e^x$ at $x = 3$.',
      board: { nth: V('inc', '$\\lim a_n = 0$: no conclusion.'), integral: V('na', 'There is no continuous $f(x)$ for $n!$.'), direct: V('inc', 'Possible, but finding a series to compare with is the hard part.'), limit: V('inc', 'No simple series to compare with.'), alt: NA_ALT, ratio: V('works', '$\\frac{a_{n+1}}{a_n} = \\frac{3}{n+1} \\to 0 < 1$: it converges.') } },
    { id: 'nth', chip: 'n/(n+1)', tex: '\\sum_{n=1}^{\\infty} \\frac{n}{n+1}', a: function(n){ return n / (n + 1); }, n0: 1, sum: null, verdict: 'div', best: 'nth', known: 'The terms approach 1, not 0, so adding them can never settle: each new term adds almost 1.',
      board: { nth: V('works', '$\\lim \\frac{n}{n+1} = 1 \\ne 0$, so the series diverges.'), integral: V('na', '$f(x) = \\frac{x}{x+1}$ increases: the integral test needs a decreasing function.'), direct: V('works', 'For $n \\ge 1$, $\\frac{n}{n+1} \\ge \\frac{1}{2}$, and adding $\\frac{1}{2}$ forever diverges.'), limit: V('works', 'With $b_n = 1$, the limit is 1 and $\\sum 1$ diverges.'), alt: NA_ALT, ratio: V('inc', '$\\lim \\frac{a_{n+1}}{a_n} = 1$: no conclusion.') } },
    { id: 'nlogn', chip: '1/(n ln n)', tex: '\\sum_{n=2}^{\\infty} \\frac{1}{n \\ln n}', a: function(n){ return 1 / (n * Math.log(n)); }, n0: 2, sum: null, verdict: 'div', best: 'integral', known: 'It diverges, more slowly than the harmonic series: its partial sums grow like $\\ln(\\ln n)$, so they are still under 4 after 500 million terms. No picture of partial sums can show divergence; a test has to.',
      board: { nth: V('inc', '$\\lim a_n = 0$: no conclusion.'), integral: V('works', '$f(x) = \\frac{1}{x \\ln x}$ is positive, continuous and decreasing for $x \\ge 2$; with $u = \\ln x$, $\\int_2^{\\infty} \\frac{dx}{x \\ln x} = \\lim_{b \\to \\infty} \\left(\\ln(\\ln b) - \\ln(\\ln 2)\\right)$ diverges.'), direct: V('inc', 'It is smaller than $\\frac{1}{n}$, which diverges: smaller than a divergent series proves nothing.'), limit: V('inc', 'Against $\\frac{1}{n}$ the limit is 0, not a finite positive number.'), alt: NA_ALT, ratio: V('inc', 'The limit is 1: no conclusion.') } }
  ];
  /* Two more series for Explore (tools v2): a p-series that diverges slowly and an alternating series that converges
     absolutely, so absolute against conditional can be seen beside the alternating harmonic series. */
  GALLERY.splice(3, 0, { id: 'rootn', chip: '1/√n', tex: '\\sum_{n=1}^{\\infty} \\frac{1}{\\sqrt{n}}', a: function(n){ return 1 / Math.sqrt(n); }, n0: 1, sum: null, verdict: 'div', best: 'p', known: 'A p-series with $p = \\frac{1}{2} \\le 1$: it diverges. Its partial sums grow like $2\\sqrt{n}$.',
    board: { nth: V('inc', '$\\lim a_n = 0$: no conclusion.'), integral: V('works', '$f(x) = \\frac{1}{\\sqrt{x}}$ is positive, continuous and decreasing, and $\\int_1^{\\infty} \\frac{dx}{\\sqrt{x}} = \\lim_{b \\to \\infty} (2\\sqrt{b} - 2)$ diverges.'), direct: V('works', '$\\frac{1}{\\sqrt{n}} \\ge \\frac{1}{n}$, and the harmonic series diverges: larger than a divergent series.'), limit: V('works', 'With $b_n = \\frac{1}{\\sqrt{n}}$ the limit is 1, and that p-series diverges.'), alt: NA_ALT, ratio: V('inc', '$\\lim \\frac{a_{n+1}}{a_n} = \\lim \\sqrt{\\frac{n}{n+1}} = 1$: no conclusion.') } });
  GALLERY.splice(5, 0, { id: 'altp2', chip: '(−1)ⁿ⁺¹/n²', tex: '\\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1}}{n^2}', a: function(n){ return (n % 2 ? 1 : -1) / (n * n); }, n0: 1, sum: Math.PI * Math.PI / 12, sumTex: '\\frac{\\pi^2}{12}', verdict: 'abs', best: 'alt', known: 'It converges, and absolutely: the series of absolute values is $\\sum \\frac{1}{n^2}$, a p-series with $p = 2 > 1$. Compare the alternating harmonic series, which converges only conditionally.',
    board: { nth: V('inc', '$\\lim a_n = 0$: no conclusion.'), integral: V('na', 'The terms change sign; the integral test needs positive terms.'), direct: NA_POS, limit: NA_POS, alt: V('works', '$|a_n| = \\frac{1}{n^2}$ decreases and approaches 0, so the series converges.'), ratio: V('inc', '$\\lim \\left|\\frac{a_{n+1}}{a_n}\\right| = 1$: no conclusion.') } });
  /* Explore extras for every gallery series: the limit of the terms, the ratio limit, the geometric and p-series
     checks (two more boards), f and its improper integral for the integral test, the comparison series. */
  var GX = {
    geo: { lim: 0, ratioL: 0.5, geo: V('works', 'Geometric with $r = \\frac{1}{2}$: $|r| < 1$, so it converges, to $\\frac{1/2}{1 - 1/2} = 1$.'), p: V('na', 'Not of the form $\\frac{1}{n^p}$: here $n$ is in the exponent.'), f: function(x){ return Math.pow(2, -x); }, fTex: 'f(x) = 2^{-x}', I: 1 / (2 * LN2), cmp: { b: function(n){ return Math.pow(0.5, n); }, tex: 'b_n = \\frac{1}{2^n}', rel: '=' }, lc: { b: function(n){ return Math.pow(0.5, n); }, tex: 'b_n = \\frac{1}{2^n}', L: 1 } },
    p2: { lim: 0, ratioL: 1, geo: V('na', 'Not geometric: $\\frac{a_{n+1}}{a_n} = \\frac{n^2}{(n+1)^2}$ changes with $n$.'), p: V('works', 'A p-series with $p = 2 > 1$: it converges.'), f: function(x){ return 1 / (x * x); }, fTex: 'f(x) = \\frac{1}{x^2}', I: 1, cmp: { b: function(n){ return 1 / (n * n); }, tex: 'b_n = \\frac{1}{n^2}', rel: '=' }, lc: { b: function(n){ return 1 / (n * n); }, tex: 'b_n = \\frac{1}{n^2}', L: 1 } },
    harm: { lim: 0, ratioL: 1, geo: V('na', 'Not geometric: $\\frac{a_{n+1}}{a_n} = \\frac{n}{n+1}$ changes with $n$.'), p: V('works', 'A p-series with $p = 1$: the harmonic series diverges.'), f: function(x){ return 1 / x; }, fTex: 'f(x) = \\frac{1}{x}', I: Infinity, cmp: { b: function(n){ return 1 / n; }, tex: 'b_n = \\frac{1}{n}', rel: '=' }, lc: { b: function(n){ return 1 / n; }, tex: 'b_n = \\frac{1}{n}', L: 1 } },
    rootn: { lim: 0, ratioL: 1, geo: V('na', 'Not geometric: $\\frac{a_{n+1}}{a_n} = \\sqrt{\\frac{n}{n+1}}$ changes with $n$.'), p: V('works', 'A p-series with $p = \\frac{1}{2} \\le 1$: it diverges.'), f: function(x){ return 1 / Math.sqrt(x); }, fTex: 'f(x) = \\frac{1}{\\sqrt{x}}', I: Infinity, cmp: { b: function(n){ return 1 / n; }, tex: 'b_n = \\frac{1}{n}', rel: '≥' }, lc: { b: function(n){ return 1 / Math.sqrt(n); }, tex: 'b_n = \\frac{1}{\\sqrt{n}}', L: 1 } },
    altharm: { lim: 0, ratioL: 1, geo: V('na', 'Not geometric: $\\left|\\frac{a_{n+1}}{a_n}\\right| = \\frac{n}{n+1}$ changes with $n$.'), p: V('na', 'The terms change sign, and a p-series has positive terms. Its absolute values form the harmonic series ($p = 1$), which diverges, so the convergence is not absolute.'), abs: function(n){ return 1 / n; } },
    altp2: { lim: 0, ratioL: 1, geo: V('na', 'Not geometric: $\\left|\\frac{a_{n+1}}{a_n}\\right| = \\frac{n^2}{(n+1)^2}$ changes with $n$.'), p: V('works', 'Its absolute values form the p-series $\\sum \\frac{1}{n^2}$ ($p = 2 > 1$), which converges, so the series converges absolutely.'), abs: function(n){ return 1 / (n * n); } },
    leib: { lim: 0, ratioL: 1, geo: V('na', 'Not geometric: $\\left|\\frac{a_{n+1}}{a_n}\\right| = \\frac{2n+1}{2n+3}$ changes with $n$.'), p: V('na', 'The terms change sign. Their absolute values $\\frac{1}{2n+1}$ behave like $\\frac{1}{n}$ (p = 1), so the convergence is not absolute.'), abs: function(n){ return 1 / (2 * n + 1); } },
    fact: { lim: 0, ratioL: 0, geo: V('na', 'Not geometric: $\\frac{a_{n+1}}{a_n} = \\frac{1}{n+1}$ changes with $n$.'), p: V('na', 'Not of the form $\\frac{1}{n^p}$: $n!$ grows faster than any power of $n$.'), cmp: { b: function(n){ return n ? Math.pow(0.5, n - 1) : 1; }, tex: 'b_n = \\frac{1}{2^{n-1}}', rel: '≤' } },
    ratio3: { lim: 0, ratioL: 0, geo: V('na', 'Not geometric: $\\frac{a_{n+1}}{a_n} = \\frac{3}{n+1}$ changes with $n$.'), p: V('na', 'Not of the form $\\frac{1}{n^p}$.') },
    nth: { lim: 1, ratioL: 1, geo: V('na', 'Not geometric: $\\frac{a_{n+1}}{a_n}$ changes with $n$.'), p: V('na', 'Not of the form $\\frac{1}{n^p}$: its terms approach 1.'), cmp: { b: function(){ return 0.5; }, tex: 'b_n = \\frac{1}{2}', rel: '≥' }, lc: { b: function(){ return 1; }, tex: 'b_n = 1', L: 1 } },
    nlogn: { lim: 0, ratioL: 1, geo: V('na', 'Not geometric: $\\frac{a_{n+1}}{a_n}$ changes with $n$.'), p: V('na', 'Not of the form $\\frac{1}{n^p}$: the $\\ln n$ puts it between $p = 1$ and every $p > 1$.'), f: function(x){ return 1 / (x * Math.log(x)); }, fTex: 'f(x) = \\frac{1}{x \\ln x}', I: Infinity, cmp: { b: function(n){ return 1 / n; }, tex: 'b_n = \\frac{1}{n}', rel: '≤' }, lc: { b: function(n){ return 1 / n; }, tex: 'b_n = \\frac{1}{n}', L: 0 } }
  };
  GALLERY.forEach(function(g){ var x = GX[g.id] || {}; for(var k in x) if(k === 'geo' || k === 'p') g.board[k] = x[k]; else g[k] = x[k]; });
  GALLERY.forEach(function(g){ g.self = g.id === 'geo' || g.id === 'p2' || g.id === 'harm'; });
  function galleryById(id){ for(var i = 0; i < GALLERY.length; i++) if(GALLERY[i].id === id) return GALLERY[i]; return null; }
  function partial(a, n0, N){ var s = 0, out = []; for(var k = 0; k < N; k++){ s += a(n0 + k); out.push(s); } return out; }
  function geoSum(first, r, N){ return r === 1 ? first * N : first * (1 - Math.pow(r, N)) / (1 - r); }

  /* Power series (Explore). term(x, n): the nth term at x. */
  function li2(x){ var s = 0; for(var n = 1; n < 4000; n++){ var t = Math.pow(x, n) / (n * n); s += t; if(Math.abs(t) < 1e-15) break; } return s; }
  var POWER = [
    { id: 'p1', chip: '(x−3)ⁿ/(n·2ⁿ)', tex: '\\sum_{n=1}^{\\infty} \\frac{(x-3)^n}{n\\,2^n}', center: 3, R: 2, loIn: true, hiIn: false, n0: 1, view: [-0.5, 6.5],
      term: function(x, n){ return Math.pow((x - 3) / 2, n) / n; }, f: function(x){ return -Math.log(1 - (x - 3) / 2); }, fTex: '-\\ln\\left(1 - \\frac{x-3}{2}\\right)',
      ratioTex: '\\frac{|x-3|}{2}', ends: { lo: 'At $x = 1$ the series is $\\sum \\frac{(-1)^n}{n}$: it converges by the alternating series test, so $x = 1$ is included.', hi: 'At $x = 5$ it is $\\sum \\frac{1}{n}$, the harmonic series: it diverges, so $x = 5$ is left out.' } },
    { id: 'p2', chip: 'xⁿ', tex: '\\sum_{n=0}^{\\infty} x^n', center: 0, R: 1, loIn: false, hiIn: false, n0: 0, view: [-2, 2],
      term: function(x, n){ return Math.pow(x, n); }, f: function(x){ return 1 / (1 - x); }, fTex: '\\frac{1}{1-x}',
      ratioTex: '|x|', ends: { lo: 'At $x = -1$ the terms are $(-1)^n$: they do not approach 0, so it diverges.', hi: 'At $x = 1$ the terms are all 1: it diverges.' } },
    { id: 'p3', chip: 'xⁿ/n²', tex: '\\sum_{n=1}^{\\infty} \\frac{x^n}{n^2}', center: 0, R: 1, loIn: true, hiIn: true, n0: 1, view: [-2, 2],
      term: function(x, n){ return Math.pow(x, n) / (n * n); }, f: function(x){ return Math.abs(x) <= 1 ? li2(x) : NaN; }, fTex: null,
      ratioTex: '|x|', ends: { lo: 'At $x = -1$ it is $\\sum \\frac{(-1)^n}{n^2}$: it converges absolutely ($p = 2 > 1$).', hi: 'At $x = 1$ it is $\\sum \\frac{1}{n^2}$, a p-series with $p = 2 > 1$: it converges.' } },
    { id: 'p4', chip: '(−1)ⁿ⁺¹xⁿ/n', tex: '\\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1} x^n}{n}', center: 0, R: 1, loIn: false, hiIn: true, n0: 1, view: [-2, 2],
      term: function(x, n){ return (n % 2 ? 1 : -1) * Math.pow(x, n) / n; }, f: function(x){ return Math.log(1 + x); }, fTex: '\\ln(1+x)',
      ratioTex: '|x|', ends: { lo: 'At $x = -1$ every term is $-\\frac{1}{n}$: the negative of the harmonic series, which diverges.', hi: 'At $x = 1$ it is the alternating harmonic series: it converges by the alternating series test.' } },
    { id: 'p5', chip: 'x²ⁿ/4ⁿ', tex: '\\sum_{n=0}^{\\infty} \\frac{(-1)^n x^{2n}}{4^n}', center: 0, R: 2, loIn: false, hiIn: false, n0: 0, view: [-3.5, 3.5],
      term: function(x, n){ return (n % 2 ? -1 : 1) * Math.pow(x * x / 4, n); }, f: function(x){ return 1 / (1 + x * x / 4); }, fTex: '\\frac{1}{1 + x^2/4}',
      ratioTex: '\\frac{x^2}{4}', ends: { lo: 'At $x = -2$ the terms are $(-1)^n$: they do not approach 0, so it diverges.', hi: 'At $x = 2$ the same: it diverges.' }, note: 'The ratio test gives $\\frac{x^2}{4} < 1$, so $|x| < 2$: take the square root of 4. The radius is 2, not 4.' },
    { id: 'p6', chip: 'xⁿ/n!', tex: '\\sum_{n=0}^{\\infty} \\frac{x^n}{n!}', center: 0, R: Infinity, loIn: false, hiIn: false, n0: 0, view: [-4, 4],
      term: function(x, n){ return Math.pow(x, n) / fact(n); }, f: function(x){ return Math.exp(x); }, fTex: 'e^x',
      ratioTex: '\\frac{|x|}{n+1} \\to 0', ends: null },
    { id: 'p7', chip: 'n!·xⁿ', tex: '\\sum_{n=0}^{\\infty} n!\\,x^n', center: 0, R: 0, loIn: true, hiIn: true, n0: 0, view: [-1, 1],
      term: function(x, n){ return fact(n) * Math.pow(x, n); }, f: function(x){ return x === 0 ? 1 : NaN; }, fTex: null,
      ratioTex: '(n+1)|x| \\to \\infty', ends: null }
  ];
  function powerById(id){ for(var i = 0; i < POWER.length; i++) if(POWER[i].id === id) return POWER[i]; return null; }
  /* The ratio test limit at x for a power series of the gallery, and where x is. */
  function powerAt(P, x, N){
    var sums = [], s = 0, d = Math.abs(x - P.center), L, where;
    for(var k = 0; k < N; k++){ s += P.term(x, P.n0 + k); sums.push(s); }
    if(P.R === Infinity) L = 0; else if(P.R === 0) L = d === 0 ? 0 : Infinity; else L = P.id === 'p5' ? x * x / 4 : d / P.R;
    if(d < 1e-12) where = 'center';
    else if(P.R !== Infinity && Math.abs(d - P.R) < 1e-9) where = x < P.center ? 'lo' : 'hi';
    else where = L < 1 ? 'in' : 'out';
    return { sums: sums, L: L, where: where };
  }

  /* ============================================== Test yourself */
  function stepNum(key, label, cell, o){ o = o || {}; return { key: key, kind: 'num', label: label, cell: cell, d: o.d, hint: o.hint, practice: o.practice || '1.E', level: o.level || 'apply' }; }
  /* A choice step from coded options: list [{ code, html, why }], the right one first. */
  function choice(r, key, label, list, o, codes){
    o = o || {};
    var idx = shuffle(r, list.length), opts = idx.map(function(i){ return list[i]; });
    codes[key] = opts.map(function(x){ return x.code; });
    return { key: key, kind: 'choice', label: label, options: opts.map(function(x){ return H(x.html); }), correct: idx.indexOf(0), why: opts.map(function(x){ return H(x.why); }), hint: o.hint, practice: o.practice || '3.D', level: o.level || 'analyze' };
  }
  function pickN(r, list, n){ var idx = shuffle(r, list.length); return idx.slice(0, n).map(function(i){ return list[i]; }); }

  /* ---------- the families of the "test" kind. Each returns
     { fam, prm, n0, atex, aplain, pos, alt, best, verdict ('abs'|'cond'|'div'),
       wrong: { test: why } (tests that do not settle it; the distractors),
       right: why (the chosen test, with its conditions),
       mid: [steps between the choice and the conclusion], concl: [options, right first],
       sol: [worked solution lines] } */
  var FAMS = {};
  FAMS.nth = function(r){
    var v = r.int(0, 2), a, b, c, d, k, L, atex, num, den, pw = '', mis;
    if(v === 2){
      // (1 + k/n)^n -> e^k: the terms approach e^k, not 1 and not 0
      k = r.int(1, 3); atex = '\\left(1 + \\frac{' + k + '}{n}\\right)^n'; L = Math.exp(k);
      var eT = k === 1 ? 'e' : 'e^{' + k + '}';
      mis = [{ value: 1, why: H('The base approaches 1, but the power grows too: $\\left(1 + \\frac{' + k + '}{n}\\right)^n \\to ' + eT + '$, not $1^\\infty = 1$.') }, { value: 0, why: H('The terms grow toward $' + eT + '$; they do not shrink to 0.') }];
      if(k > 1) mis.push({ value: Math.E, why: H('With $\\frac{' + k + '}{n}$ inside, the limit is $e^{' + k + '}$, not $e$.') });
      return { fam: 'nth', prm: { v: v, k: k }, n0: 1, atex: atex, pos: true, alt: false, best: 'nth', verdict: 'div',
        right: 'Find $\\lim_{n \\to \\infty} a_n$ first: it is $' + eT + '$, not 0, and that alone settles divergence.',
        wrong: { ratio: 'The ratio $\\frac{a_{n+1}}{a_n}$ approaches 1 here, so the ratio test decides nothing.', alt: 'Every term is positive: the series does not alternate.', integral: 'The function $f(x) = \\left(1 + \\frac{' + k + '}{x}\\right)^x$ increases, and the integral test needs a decreasing function.' },
        mid: function(){ return [stepNum('lim', H('Find $\\lim_{n \\to \\infty} a_n$.'), cellX(L, mis), { d: 3, hint: H('A limit of the form $1^\\infty$: $\\left(1 + \\frac{k}{n}\\right)^n \\to e^k$. Three decimal places.') })]; },
        concl: [
          { code: 'div', html: 'It diverges: $\\lim a_n = ' + eT + ' \\ne 0$', why: 'Right. Each new term adds about $' + dn(L) + '$, so the partial sums keep growing.' },
          { code: 'convL', html: 'It converges to $' + eT + '$', why: '$' + eT + '$ is the limit of the terms, not of the partial sums.' },
          { code: 'conv', html: 'It converges, because $\\lim a_n$ is finite', why: 'The sequence of terms converges, but the series needs its partial sums to settle, and for that the terms must approach 0.' },
          { code: 'inc', html: 'No conclusion: the test can only show divergence', why: 'It can only show divergence, and that is what it shows here: the limit is not 0.' }
        ],
        sol: ['$\\lim_{n \\to \\infty} ' + atex + ' = ' + eT + '$.', 'Since $\\lim a_n = ' + eT + ' \\ne 0$, the series diverges by the nth term test.'] };
    }
    if(v === 0){
      do { a = r.int(1, 9); b = r.int(0, 6); c = r.int(1, 9); d = r.int(1, 9); } while(a * d - b * c <= 0 || gcd(gcd(a, b), gcd(c, d)) > 1 || a === c);
    } else { a = 1; b = 0; c = r.int(2, 9); d = r.int(1, 9); pw = '^2'; }
    num = (a === 1 ? '' : a) + 'n' + pw + (b ? ' + ' + b : ''); den = (c === 1 ? '' : c) + 'n' + pw + ' + ' + d;
    L = a / c; atex = '\\frac{' + num + '}{' + den + '}';
    mis = [{ value: c / a, why: H('Upside down: divide the leading coefficients, numerator over denominator: $' + tn(a / c) + '$.') }, { value: 0, why: H('The degrees of the top and the bottom are equal, so the limit is the ratio of the leading coefficients, not 0.') }, { value: b / d, why: H('That is $a_0$, the value at $n = 0$. Divide the leading terms: $\\frac{' + (a === 1 ? '' : a) + 'n' + pw + '}{' + (c === 1 ? '' : c) + 'n' + pw + '}$.') }];
    return { fam: 'nth', prm: { v: v, a: a, b: b, c: c, d: d }, n0: 1, atex: atex, pos: true, alt: false, best: 'nth', verdict: 'div',
      right: 'Find $\\lim_{n \\to \\infty} a_n$ first: it is $' + tn(L) + '$, not 0, and that alone settles divergence.',
      wrong: { ratio: 'The ratio $\\frac{a_{n+1}}{a_n}$ approaches 1 for a ratio of polynomials, so the ratio test decides nothing.', alt: 'Every term is positive: the series does not alternate.', integral: 'The function $f(x) = ' + atex.replace(/n/g, 'x') + '$ increases, and the integral test needs a decreasing function.' },
      mid: function(){
        return [stepNum('lim', H('Find $\\lim_{n \\to \\infty} a_n$.'), cellX(L, mis), { d: 3, hint: H('Exact (like ' + ft(1 / 3) + ') or to three decimal places.') })];
      },
      concl: [
        { code: 'div', html: 'It diverges: $\\lim a_n = ' + tn(L) + ' \\ne 0$', why: 'Right. If the terms do not approach 0, the partial sums keep growing by about $' + tn(L) + '$ each time.' },
        { code: 'convL', html: 'It converges to $' + tn(L) + '$', why: '$' + tn(L) + '$ is the limit of the terms, not of the partial sums. Adding terms near $' + tn(L) + '$ forever cannot settle.' },
        { code: 'conv', html: 'It converges, because $\\lim a_n$ is finite', why: 'The sequence of terms converges, but the series does not: the series converges only when the partial sums settle, and for that the terms must approach 0.' },
        { code: 'inc', html: 'No conclusion: the test can only show divergence', why: 'It can only show divergence, and that is what it shows here: the limit is not 0.' }
      ],
      sol: ['$\\lim_{n \\to \\infty} ' + atex + ' = ' + tn(L) + '$ (the ratio of the leading coefficients).', 'Since $\\lim a_n = ' + tn(L) + ' \\ne 0$, the series diverges by the nth term test.']
    };
  };
  /* The integral test, five shapes of f (each needs u-substitution or parts):
     v0 k/(n (ln n)^q), q = 1/2, 1, 3/2, 2, 3, from n0 = 2 or 3; v1 kn/(n^2 + c) from n0 = ceil(sqrt c) (diverges);
     v2 k/(n^2 + c^2) (converges, arctan); v3 k ln n / n^2 from 2 or 3 (converges, by parts); v4 k ln n / n from 3 or 4
     (diverges). Every distractor (nth term, ratio, alternating) fails for each, and no comparison is offered. */
  function cK(k){ return k === 1 ? '' : String(k); }
  function lnT(n){ return '\\ln ' + n; }
  FAMS.integral = function(r){
    var v = r.int(0, 4), k = r.int(1, 9), K = cK(k), P = { v: v, k: k }, n0, atex, fx, conv, I, anti, antiLo, mis = [], decWhy, noOpt, hint;
    if(v === 0){
      var q = r.pick([0.5, 1, 1.5, 2, 3]); n0 = r.int(2, 3); P.q = q; P.n0 = n0;
      var lnq = q === 0.5 ? '\\sqrt{\\ln x}' : q === 1 ? '\\ln x' : q === 1.5 ? '(\\ln x)^{3/2}' : '(\\ln x)^' + q;
      fx = '\\frac{' + k + '}{x' + (q === 0.5 ? '' : ' ') + lnq + '}'; atex = fx.replace(/x/g, 'n');
      conv = q > 1; var Lg = Math.log(n0);
      I = conv ? k * Math.pow(Lg, 1 - q) / (q - 1) : NaN;
      if(q === 1){ anti = K + '\\ln(\\ln x)'; antiLo = K + '\\ln(\\ln ' + n0 + ')'; }
      else if(q === 0.5){ anti = 2 * k + '\\sqrt{\\ln x}'; antiLo = 2 * k + '\\sqrt{\\ln ' + n0 + '}'; }
      else if(q === 1.5) anti = '-\\frac{' + 2 * k + '}{\\sqrt{\\ln x}}';
      else if(q === 2) anti = '-\\frac{' + k + '}{\\ln x}';
      else anti = k % 2 ? '-\\frac{' + k + '}{2(\\ln x)^2}' : '-\\frac{' + k / 2 + '}{(\\ln x)^2}';
      if(conv) mis = [{ value: k * Math.pow(Lg, 1 - q), why: H('An antiderivative of $u^{-' + tn(q) + '}$ is $\\frac{u^{' + tn(1 - q) + '}}{' + tn(1 - q) + '}$: divide by $' + tn(1 - q) + '$ too.') },
        { value: k / (n0 * Math.pow(Lg, q)), why: H('That is $f(' + n0 + ')$, the first term, not the integral. Substitute $u = \\ln x$, $du = \\frac{dx}{x}$: the integral becomes $\\int_{\\ln ' + n0 + '}^{\\infty} ' + K + 'u^{-' + tn(q) + '}\\,du$.') },
        { value: k / (q - 1), why: H('The lower bound is $u = \\ln ' + n0 + '$, not 1: with $u = \\ln x$, $x = ' + n0 + '$ gives $u = \\ln ' + n0 + '$.') }];
      if(conv && n0 === 3) mis.push({ value: k * Math.pow(Math.LN2, 1 - q) / (q - 1), why: H('The series starts at $n = 3$, so the lower bound is $u = \\ln 3$, not $\\ln 2$.') });
      decWhy = 'the denominator $x' + (q === 0.5 ? '' : ' ') + lnq + '$ is positive and increasing for $x \\ge ' + n0 + '$, so $f$ is positive and decreasing';
      noOpt = { html: 'It fails: $f$ is not defined at $x = 1$, so the test cannot be used', why: 'The series starts at $n = ' + n0 + '$, so only $x \\ge ' + n0 + '$ matters, and there $f$ is positive, continuous and decreasing.' };
      hint = 'With $u = \\ln x$; three decimal places.';
    } else if(v === 1){
      var c = r.int(1, 9); n0 = Math.ceil(Math.sqrt(c) - 1e-9); P.c = c; P.n0 = n0; conv = false;
      fx = '\\frac{' + K + 'x}{x^2 + ' + c + '}'; atex = fx.replace(/x/g, 'n');
      var half = k % 2 ? '\\frac{' + k + '}{2}' : cK(k / 2);
      anti = half + '\\ln(x^2 + ' + c + ')'; antiLo = half + '\\ln ' + (n0 * n0 + c);
      var rc = Number.isInteger(Math.sqrt(c)) ? String(Math.sqrt(c)) : '\\sqrt{' + c + '}';
      decWhy = '$f\'(x) = \\frac{' + (K ? K + '(' + c + ' - x^2)' : c + ' - x^2') + '}{(x^2 + ' + c + ')^2} \\le 0$ for $x \\ge ' + rc + '$, so from $x = ' + n0 + '$ on $f$ is positive and decreasing';
      noOpt = { html: 'It fails: $f$ increases at first, so it is not a decreasing function', why: '$f$ increases only for $x < ' + rc + '$, before the series starts at $n = ' + n0 + '$; from there on it decreases, and that is all the test needs.' };
    } else if(v === 2){
      var cc = r.int(1, 4); n0 = 1; P.c = cc; P.n0 = 1; conv = true;
      fx = '\\frac{' + k + '}{x^2 + ' + cc * cc + '}'; atex = fx.replace(/x/g, 'n');
      I = k / cc * (Math.PI / 2 - Math.atan(1 / cc));
      var kc = tn(k / cc), kcT = k === cc ? '' : kc;
      anti = kcT + '\\arctan ' + (cc === 1 ? 'x' : '\\frac{x}{' + cc + '}');
      mis = [{ value: k / cc * Math.PI / 2, why: H('At $x = 1$ the antiderivative is $' + kcT + '\\arctan ' + (cc === 1 ? '1' : '\\frac{1}{' + cc + '}') + '$, not 0: subtract it.') },
        { value: k * (Math.PI / 2 - Math.atan(1 / cc)), why: H('$\\int \\frac{dx}{x^2 + ' + cc * cc + '} = \\frac{1}{' + cc + '}\\arctan\\frac{x}{' + cc + '}$: keep the $\\frac{1}{' + cc + '}$.') },
        { value: k / (1 + cc * cc), why: H('That is $f(1)$, the first term, not the integral.') }];
      decWhy = 'the denominator $x^2 + ' + cc * cc + '$ is positive and increasing for $x \\ge 1$, so $f$ is positive and decreasing';
      noOpt = { html: 'It fails: $x^2$ keeps growing, so $f$ is not decreasing', why: 'The growing $x^2$ is in the denominator: $f$ decreases.' };
      hint = 'An arctangent; three decimal places.';
    } else if(v === 3){
      n0 = r.int(2, 3); P.n0 = n0; conv = true;
      fx = '\\frac{' + K + '\\ln x}{x^2}'; atex = fx.replace(/x/g, 'n');
      I = k * (Math.log(n0) + 1) / n0;
      anti = '-\\frac{' + K + '(\\ln x + 1)}{x}';
      mis = [{ value: k * Math.log(n0) / n0, why: H('By parts, $\\int \\frac{\\ln x}{x^2}dx = -\\frac{\\ln x}{x} + \\int \\frac{dx}{x^2}$: the second piece adds $\\frac{' + k + '}{' + n0 + '}$.') },
        { value: k / n0, why: H('Keep the $\\ln x$ piece too: the antiderivative is $-\\frac{' + K + '(\\ln x + 1)}{x}$.') },
        { value: k * Math.log(n0) / (n0 * n0), why: H('That is $f(' + n0 + ')$, the first term, not the integral.') }];
      decWhy = '$f\'(x) = \\frac{' + K + '(1 - 2\\ln x)}{x^3} < 0$ for $x > \\sqrt{e} \\approx 1.65$, so from $x = ' + n0 + '$ on $f$ is positive and decreasing';
      noOpt = { html: 'It fails: $\\ln x$ keeps growing, so $f$ is not decreasing', why: '$\\ln x$ grows, but $x^2$ grows faster: $f\'(x) < 0$ for $x > \\sqrt{e}$.' };
      hint = 'By parts, with $u = \\ln x$; three decimal places.';
    } else {
      n0 = r.int(3, 4); P.n0 = n0; conv = false;
      fx = '\\frac{' + K + '\\ln x}{x}'; atex = fx.replace(/x/g, 'n');
      var hk = k % 2 ? '\\frac{' + k + '}{2}' : cK(k / 2);
      anti = hk + '(\\ln x)^2'; antiLo = hk + '(\\ln ' + n0 + ')^2';
      decWhy = '$f\'(x) = \\frac{' + K + '(1 - \\ln x)}{x^2} < 0$ for $x > e \\approx 2.72$, so from $x = ' + n0 + '$ on $f$ is positive and decreasing';
      noOpt = { html: 'It fails: $\\ln x$ keeps growing, so $f$ is not decreasing', why: '$\\ln x$ grows, but $x$ grows faster: $f\'(x) < 0$ for $x > e$.' };
    }
    var sub = v === 1 ? 'u = x^2 + ' + P.c : 'u = \\ln x';
    var steps = function(r, codes){
      var out = [choice(r, 'cond', H('Check the integral test\'s conditions for $f(x) = ' + fx + '$ on $x \\ge ' + n0 + '$.'), [
        { code: 'ok', html: '$f$ is positive, continuous and decreasing for $x \\ge ' + n0 + '$', why: 'Right: ' + decWhy + '.' },
        { code: 'lim', html: '$f$ is positive and $f(x) \\to 0$ as $x \\to \\infty$; that is enough', why: 'The test needs $f$ decreasing (and continuous). A limit of 0 alone is never enough: $\\frac{1}{x}$ has limit 0 and its series diverges.' },
        { code: 'no', html: noOpt.html, why: noOpt.why },
        { code: 'alt', html: 'The terms alternate in sign and shrink to 0', why: 'Every term is positive; nothing alternates.' }
      ], { practice: '3.B', level: 'analyze' }, codes)];
      if(conv) out.push(stepNum('ival', H('Evaluate $\\int_{' + n0 + '}^{\\infty} ' + fx + '\\,dx$.'), cellX(I, mis), { d: 3, practice: '1.E', level: 'apply', hint: H(hint) }));
      else out.push(choice(r, 'intd', H('Evaluate $\\int_{' + n0 + '}^{\\infty} ' + fx + '\\,dx$.'), [
        { code: 'div', html: 'It diverges: $\\lim_{b \\to \\infty} ' + anti.replace(/x/g, 'b') + '$ is infinite', why: 'Right: with $' + sub + '$ the antiderivative is $' + anti + '$, which grows without bound.' },
        { code: 'zero', html: 'It converges, because $f(x) \\to 0$ as $x \\to \\infty$', why: 'A limit of 0 does not make an improper integral converge: here the antiderivative $' + anti + '$ grows without bound.' },
        { code: 'val', html: 'It converges: $\\lim_{b \\to \\infty} \\left[' + anti + '\\right]_{' + n0 + '}^{b} = ' + antiLo + '$', why: 'That is the antiderivative at the lower bound only. At the upper bound, $\\lim_{b \\to \\infty} ' + anti.replace(/x/g, 'b') + '$ is infinite.' }
      ], { practice: '1.E', level: 'apply' }, codes));
      return out;
    };
    return { fam: 'integral', prm: P, n0: n0, atex: atex, pos: true, alt: false, best: 'integral', verdict: conv ? 'abs' : 'div',
      right: (v === 3 ? 'By parts' : v === 2 ? 'As an arctangent' : 'With $' + sub + '$') + ' the integral of $f(x) = ' + fx + '$ can be found exactly, and $f$ is positive, continuous and decreasing for $x \\ge ' + n0 + '$.',
      wrong: { nth: 'The terms approach 0, so the nth term test decides nothing.', ratio: 'The ratio of consecutive terms approaches 1: no conclusion.', alt: 'The terms are all positive: nothing alternates.' },
      mid: steps,
      concl: conv ? [
        { code: 'conv', html: 'It converges, because the integral converges', why: 'Right. The integral test says the series and the integral both converge or both diverge.' },
        { code: 'convI', html: 'It converges to $' + dn(I) + '$, the value of the integral', why: 'The integral and the series converge together, but to different values: the integral test does not give the sum.' },
        { code: 'div', html: 'It diverges, because $' + (v === 2 ? 'x^2' : '\\ln n') + '$ grows without bound', why: 'The integral converges, so the series converges.' },
        { code: 'inc', html: 'No conclusion: the integral is not 0', why: 'Any finite value of the integral means convergence; it does not need to be 0.' }
      ] : [
        { code: 'div', html: 'It diverges, because the integral diverges', why: 'Right: the series and the integral diverge together.' },
        { code: 'conv', html: 'It converges, because $a_n \\to 0$', why: 'Terms approaching 0 are not enough (the harmonic series is the warning), and here the integral diverges.' },
        { code: 'inc', html: 'No conclusion: the integral test only shows convergence', why: 'It works both ways: a divergent integral means a divergent series.' }
      ],
      sol: ['$f(x) = ' + fx + '$ is positive, continuous and decreasing for $x \\ge ' + n0 + '$: ' + decWhy + '.', (v === 3 ? 'By parts, with $u = \\ln x$: ' : v === 2 ? 'As an arctangent: ' : 'With $' + sub + '$: ') + '$\\int_{' + n0 + '}^{\\infty} ' + fx + '\\,dx = \\lim_{b \\to \\infty} \\left[' + anti + '\\right]_{' + n0 + '}^{b}' + (conv ? ' \\approx ' + dn(I) + '$, which converges.' : '$, which diverges.'), 'By the integral test the series ' + (conv ? 'converges.' : 'diverges.')]
    };
  };
  FAMS.direct = function(r){
    var v = r.int(0, 2), k = r.int(2, 4), trig = r.pick(['sin', 'cos']), p, atex, conv, lo, hi, btex, bsay;
    if(v === 0){ p = r.pick([2, 3]); conv = true; atex = '\\frac{' + k + ' + \\' + trig + ' n}{n^' + p + '}'; btex = '\\frac{' + (k + 1) + '}{n^' + p + '}'; bsay = 'a p-series times ' + (k + 1) + ', with $p = ' + p + ' > 1$'; }
    else if(v === 1){ p = r.pick([1, 0.5]); conv = false; atex = '\\frac{' + k + ' + \\' + trig + ' n}{' + (p === 1 ? 'n' : '\\sqrt{n}') + '}'; btex = '\\frac{' + (k - 1) + '}{' + (p === 1 ? 'n' : '\\sqrt{n}') + '}'; bsay = (k - 1 === 1 ? 'a' : (k - 1) + ' times a') + ' p-series with $p = ' + (p === 1 ? '1' : '\\frac{1}{2}') + ' \\le 1$'; }
    else { p = r.pick([2, 3]); conv = true; atex = '\\frac{\\' + trig + '^2 n}{' + p + '^n}'; btex = '\\frac{1}{' + p + '^n}'; bsay = 'geometric, with $r = \\frac{1}{' + p + '}$, $|r| < 1$'; }
    var pre = v === 2 ? '0 < a_n \\le ' : v === 0 ? '0 < a_n \\le ' : 'a_n \\ge ';
    var why0 = v === 2 ? 'Since $0 < \\' + trig + '^2 n \\le 1$' : v === 0 ? 'Since $\\' + trig + ' n \\le 1$, the numerator is at most ' + (k + 1) : 'Since $\\' + trig + ' n \\ge -1$, the numerator is at least ' + (k - 1);
    var cmp = conv ? [
      { code: 'good', html: '$a_n \\le ' + btex + '$, and $\\sum ' + btex + '$ converges', why: 'Right. ' + why0 + ', and $\\sum ' + btex + '$ is ' + bsay + '. Smaller than a convergent series: it converges.' },
      v === 2 ? { code: 'big', html: '$a_n \\ge \\frac{1}{' + (p + 1) + '^n}$, and $\\sum \\frac{1}{' + (p + 1) + '^n}$ converges', why: 'That inequality fails when $\\' + trig + '^2 n$ is near 0, and a lower bound by a convergent series proves nothing anyway.' }
        : { code: 'big', html: '$a_n \\ge \\frac{' + (k - 1) + '}{n^' + p + '}$, and $\\sum \\frac{' + (k - 1) + '}{n^' + p + '}$ converges', why: 'Larger than a convergent series proves nothing: the comparison has to go the other way.' },
      v === 2 ? { code: 'small', html: '$a_n \\le \\frac{1}{n}$, and $\\sum \\frac{1}{n}$ diverges', why: 'Smaller than a divergent series proves nothing. Compare with a convergent series that is larger.' }
        : { code: 'small', html: '$a_n \\le \\frac{' + (k + 1) + '}{n}$, and $\\sum \\frac{' + (k + 1) + '}{n}$ diverges', why: 'Smaller than a divergent series proves nothing. Compare with a convergent series that is larger.' }
    ] : [
      { code: 'good', html: '$a_n \\ge ' + btex + '$, and $\\sum ' + btex + '$ diverges', why: 'Right. ' + why0 + ', and $\\sum ' + btex + '$ is ' + bsay + '. Larger than a divergent series: it diverges.' },
      { code: 'small', html: '$a_n \\le \\frac{' + (k + 1) + '}{' + (p === 1 ? 'n' : '\\sqrt{n}') + '}$, and $\\sum \\frac{' + (k + 1) + '}{' + (p === 1 ? 'n' : '\\sqrt{n}') + '}$ diverges', why: 'Smaller than a divergent series proves nothing: the comparison has to go the other way.' },
      { code: 'big', html: '$a_n \\le \\frac{' + (k + 1) + '}{n^2}$, and $\\sum \\frac{' + (k + 1) + '}{n^2}$ converges', why: 'That inequality is false: for large $n$, $\\frac{1}{' + (p === 1 ? 'n' : '\\sqrt{n}') + '}$ is much larger than $\\frac{1}{n^2}$.' }
    ];
    var wrong = { ratio: 'The ratio $\\frac{a_{n+1}}{a_n}$ keeps oscillating with $\\' + trig + ' n$: it has no limit, so the ratio test cannot be used.', limit: 'Against $' + (v === 2 ? '\\frac{1}{' + p + '^n}' : (p === 1 ? '\\frac{1}{n}' : '\\frac{1}{n^' + (p === 0.5 ? '{1/2}' : p) + '}')) + '$ the ratio is $' + (v === 2 ? '\\' + trig + '^2 n' : k + ' + \\' + trig + ' n') + '$, which has no limit: the limit comparison test needs a finite positive limit.', alt: 'The terms are all positive: nothing alternates.', integral: 'Because of $\\' + trig + ' x$, the function $f(x)$ is not decreasing, so the integral test does not apply.' };
    if(!conv) wrong.nth = 'The terms approach 0, so the nth term test decides nothing.';
    return { fam: 'direct', prm: { v: v, k: k, trig: trig, p: p }, n0: 1, atex: atex, pos: true, alt: false, best: 'direct', verdict: conv ? 'abs' : 'div',
      right: 'The $\\' + trig + '$ term stays between bounds, so the terms are trapped by a series you know.',
      wrong: wrong,
      mid: function(r, codes){ return [choice(r, 'cmp', H('Which comparison settles it?'), cmp, { practice: '3.B', level: 'analyze', hint: H('Bound $\\' + trig + (v === 2 ? '^2' : '') + ' n$, then compare with a series whose behavior you know.') }, codes)]; },
      concl: conv ? [
        { code: 'conv', html: 'It converges, by direct comparison', why: 'Right: positive terms below a convergent series.' },
        { code: 'div', html: 'It diverges, because $\\' + trig + ' n$ never settles', why: 'The terms still approach 0 fast enough: they are trapped under a convergent series.' },
        { code: 'convB', html: 'It converges to $\\sum ' + btex + '$', why: 'The comparison gives convergence only, not the sum: the sum is less than that series\' sum.' }
      ] : [
        { code: 'div', html: 'It diverges, by direct comparison', why: 'Right: positive terms above a divergent series.' },
        { code: 'conv', html: 'It converges, because $a_n \\to 0$', why: 'Terms approaching 0 are not enough; these stay above a divergent p-series.' },
        { code: 'inc', html: 'No conclusion: $\\' + trig + ' n$ has no limit', why: 'The comparison does not need a limit, only the inequality, and it holds for every $n$.' }
      ],
      sol: [why0 + ', so $' + (conv ? pre + btex : 'a_n \\ge ' + btex) + '$ for every $n \\ge 1$.', '$\\sum ' + btex + '$ is ' + bsay + ', so it ' + (conv ? 'converges' : 'diverges') + '.', 'By the direct comparison test the series ' + (conv ? 'converges.' : 'diverges.')]
    };
  };
  FAMS.limit = function(r){
    var v = r.int(0, 3), a = r.int(1, 5), c = r.pick(v >= 2 ? [1, 4, 9] : [1, 2, 3, 4, 5]), d = r.int(1, 9), b = r.int(0, 6), atex, q, L, conv;
    if(v === 0){ atex = '\\frac{' + (a === 1 ? '' : a) + 'n' + (b ? ' + ' + b : '') + '}{' + (c === 1 ? '' : c) + 'n^3 + ' + d + '}'; q = 2; L = a / c; }
    else if(v === 1){ atex = '\\frac{' + (a === 1 ? '' : a) + 'n^2' + (b ? ' + ' + b : '') + '}{' + (c === 1 ? '' : c) + 'n^3 + ' + d + '}'; q = 1; L = a / c; }
    else if(v === 2){ a = 1; atex = '\\frac{1}{\\sqrt{' + (c === 1 ? '' : c) + 'n^2 + ' + d + '}}'; q = 1; L = 1 / Math.sqrt(c); }
    else { atex = '\\frac{' + (a === 1 ? '' : a) + 'n}{\\sqrt{' + (c === 1 ? '' : c) + 'n^5 + ' + d + '}}'; q = 1.5; L = a / Math.sqrt(c); }
    conv = q > 1;
    var btex = q === 1.5 ? '\\frac{1}{n^{3/2}}' : '\\frac{1}{n' + (q === 1 ? '' : '^' + q) + '}', pt = q === 1.5 ? '\\frac{3}{2}' : String(q), nq = q === 1.5 ? 'n^{3/2}' : q === 1 ? 'n' : 'n^' + q;
    var mis = [{ value: 1, why: H('The limit is the ratio of the leading coefficients' + (v >= 2 ? ' (under the root, take its square root)' : '') + ', not 1. Any finite positive value works for the test.') }];
    if(v >= 2) mis.push({ value: a / c, why: H('Take the square root of the coefficient under the root: $\\sqrt{' + c + 'n^{' + (v === 2 ? 2 : 5) + '}} = ' + Math.sqrt(c) + (v === 2 ? 'n' : 'n^{5/2}') + '$.') });
    else mis.push({ value: c / a, why: H('Upside down: $\\frac{a_n}{b_n}$ is the given term divided by $' + btex + '$.') });
    mis.push({ value: 0, why: H('Divide $a_n$ by $b_n = ' + btex + '$ (multiply by $' + nq + '$) before taking the limit: the powers of $n$ cancel.') });
    return { fam: 'limit', prm: { v: v, a: a, b: b, c: c, d: d }, n0: 1, atex: atex, pos: true, alt: false, best: 'limit', verdict: conv ? 'abs' : 'div',
      right: 'For large $n$, $a_n$ behaves like $' + (L === 1 ? '' : tn(L) + ' \\cdot ') + btex + '$: compare with the p-series $\\sum ' + btex + '$, terms positive.',
      wrong: { ratio: 'For a ratio of powers of $n$ the ratio $\\frac{a_{n+1}}{a_n}$ approaches 1: no conclusion.', nth: 'The terms approach 0, so the nth term test decides nothing.', alt: 'The terms are all positive: nothing alternates.' },
      mid: function(r, codes){ return [stepNum('L', H('With $b_n = ' + btex + '$, find $\\lim_{n \\to \\infty} \\frac{a_n}{b_n}$.'), cellX(L, mis), { d: 3, practice: '1.E', level: 'apply', hint: H('Multiply $a_n$ by $' + nq + '$, then divide top and bottom by the highest power of $n$.') })]; },
      concl: conv ? [
        { code: 'conv', html: 'It converges, as the p-series $\\sum ' + btex + '$ does', why: 'Right. A finite positive limit means both series behave the same, and the p-series converges.' },
        { code: 'convL', html: 'It converges to $' + tn(L) + '$, the value of the limit', why: 'The limit compares the sizes of the terms; it is not the sum of the series.' },
        { code: 'inc', html: 'No conclusion: the limit is not 1', why: 'Any finite positive limit works; it does not need to be 1.' },
        { code: 'div', html: 'It diverges: the limit is positive', why: 'A positive limit means the two series do the same thing, and $\\sum ' + btex + '$ converges.' }
      ] : [
        { code: 'div', html: 'It diverges, as the p-series $\\sum ' + btex + '$ does', why: 'Right. Both series behave the same, and the harmonic series diverges.' },
        { code: 'convL', html: 'It converges to $' + tn(L) + '$, the value of the limit', why: 'The limit compares the sizes of the terms; it is not a sum. And here the comparison series diverges.' },
        { code: 'conv', html: 'It converges, because $a_n \\to 0$', why: 'Terms approaching 0 are not enough: these behave like the harmonic series.' },
        { code: 'inc', html: 'No conclusion: the limit is not 1', why: 'Any finite positive limit works; it does not need to be 1.' }
      ],
      sol: ['Both series have positive terms. With $b_n = ' + btex + '$: $\\lim_{n \\to \\infty} \\frac{a_n}{b_n} = ' + tn(L) + '$, finite and positive.', '$\\sum ' + btex + '$ is a p-series with $p = ' + pt + (conv ? ' > 1$: it converges.' : '$: it diverges.'), 'By the limit comparison test the series ' + (conv ? 'converges.' : 'diverges.')]
    };
  };
  /* The alternating series test, six shapes of |a_n| (every one conditional: sum |a_n| diverges), then the error
     bound after a partial sum: |S - S_m| <= |a_(m+1)|, the first term left out. */
  FAMS.alt = function(r){
    var v = r.int(0, 5), atex, btex, n0 = 1, prm, p, k, a, b, c, sgn = '(-1)^{n+1}', b0, decW;
    if(v === 0){ p = r.pick([1, 0.5, 1 / 3]); k = r.int(1, 6); var den = p === 1 ? 'n' : p === 0.5 ? '\\sqrt{n}' : '\\sqrt[3]{n}'; btex = '\\frac{' + k + '}{' + den + '}'; atex = '\\frac{' + (k === 1 ? '' : k) + sgn + '}{' + den + '}'; prm = { v: v, p: p, k: k }; b0 = function(n){ return k / Math.pow(n, p); }; decW = 'the denominator grows, so $|a_n|$ decreases'; }
    else if(v === 1){ n0 = 2; sgn = '(-1)^n'; k = r.int(1, 6); btex = '\\frac{' + k + '}{\\ln n}'; atex = '\\frac{' + (k === 1 ? '' : k) + sgn + '}{\\ln n}'; prm = { v: v, k: k }; b0 = function(n){ return k / Math.log(n); }; decW = '$\\ln n$ grows, so $|a_n|$ decreases'; }
    else if(v === 2){ k = r.int(1, 9); n0 = k <= 2 ? 1 : Math.ceil(Math.sqrt(k) - 1e-9); btex = '\\frac{n}{n^2 + ' + k + '}'; atex = '\\frac{' + sgn + ' n}{n^2 + ' + k + '}'; prm = { v: v, k: k }; b0 = function(n){ return n / (n * n + k); };
      var rk = Number.isInteger(Math.sqrt(k)) ? String(Math.sqrt(k)) : '\\sqrt{' + k + '}';
      decW = 'for $n \\ge ' + n0 + '$, $\\frac{n}{n^2 + ' + k + '}$ decreases (its derivative $\\frac{' + k + ' - x^2}{(x^2 + ' + k + ')^2}$ is negative for $x > ' + rk + '$' + (n0 < Math.sqrt(k) ? ', and the first terms do not increase)' : ')'); }
    else if(v === 3){ sgn = '(-1)^n'; a = r.int(1, 6); b = r.int(1, 9); var dl = (a === 1 ? '' : a) + 'n + ' + b; btex = '\\frac{1}{' + dl + '}'; atex = '\\frac{' + sgn + '}{' + dl + '}'; prm = { v: v, a: a, b: b }; b0 = function(n){ return 1 / (a * n + b); }; decW = 'the denominator grows, so $|a_n|$ decreases'; }
    else if(v === 4){ c = r.int(1, 6); btex = '\\frac{1}{\\sqrt{n} + ' + c + '}'; atex = '\\frac{' + sgn + '}{\\sqrt{n} + ' + c + '}'; prm = { v: v, c: c }; b0 = function(n){ return 1 / (Math.sqrt(n) + c); }; decW = 'the denominator grows, so $|a_n|$ decreases'; }
    else { n0 = 3; sgn = '(-1)^n'; k = r.int(1, 4); btex = '\\frac{' + (k === 1 ? '' : k) + '\\ln n}{n}'; atex = '\\frac{' + (k === 1 ? '' : k) + sgn + '\\ln n}{n}'; prm = { v: v, k: k }; b0 = function(n){ return k * Math.log(n) / n; }; decW = 'from $n = 3$ on, $' + btex + '$ decreases (its derivative $\\frac{' + (k === 1 ? '1 - \\ln x' : k + '(1 - \\ln x)') + '}{x^2}$ is negative for $x > e$)'; }
    var m = n0 + r.int(3, 9); prm.m = m;
    var errV = b0(m + 1), absWhy = v === 0 ? (p === 1 ? (k === 1 ? 'the harmonic series' : 'a multiple of the harmonic series') : (k === 1 ? 'a p-series with $p \\le 1$' : 'a multiple of a p-series with $p \\le 1$')) : v === 1 ? 'larger than $\\frac{1}{n}$ term by term' : v === 5 ? 'at least $\\frac{1}{n}$ term by term' : 'comparable to $\\frac{1}{' + (v === 4 ? '\\sqrt{n}' : 'n') + '}$ by limit comparison';
    return { fam: 'alt', prm: prm, n0: n0, atex: atex, btex: btex, pos: false, alt: true, best: 'alt', verdict: 'cond',
      right: 'The signs alternate; check that $|a_n| = ' + btex + '$ decreases and approaches 0.',
      wrong: { ratio: '$\\lim \\left|\\frac{a_{n+1}}{a_n}\\right| = 1$ here: the ratio test decides nothing.', nth: 'The terms approach 0, so the nth term test decides nothing.', direct: 'The terms change sign, and the comparison tests need positive terms.', integral: 'The terms change sign, and the integral test needs positive terms.' },
      mid: function(r, codes){ return [choice(r, 'conds', H('Do the conditions hold for $|a_n| = ' + btex + '$' + (n0 > 1 ? ' (from $n = ' + n0 + '$)' : '') + '?'), [
        { code: 'both', html: 'Yes: $|a_n|$ decreases, and $\\lim |a_n| = 0$', why: 'Right: ' + decW + ', and the limit is 0.' },
        { code: 'lim', html: 'Only $\\lim |a_n| = 0$ holds; $|a_n|$ does not decrease', why: 'It does decrease: ' + decW + '.' },
        { code: 'dec', html: 'Only the decrease holds; $\\lim |a_n| \\ne 0$', why: 'The limit is 0: the denominator grows without bound' + (v === 5 ? ' faster than the numerator' : '') + '.' },
        { code: 'limonly', html: 'Only the limit matters, and it is 0', why: 'The test needs both conditions, the decrease too. (Here both hold.)' }
      ], { practice: '3.B', level: 'analyze' }, codes)]; },
      concl: [
        { code: 'conv', html: 'It converges, by the alternating series test', why: 'Right. (Only conditionally: $\\sum ' + btex + '$ diverges, ' + absWhy + '.)' },
        { code: 'abs', html: 'It converges absolutely, so the signs do not matter', why: 'The alternating series test gives convergence, not absolute convergence. Here $\\sum ' + btex + '$ diverges (' + absWhy + '), so it converges only conditionally.' },
        { code: 'div', html: 'It diverges, because $\\sum ' + btex + '$ diverges', why: 'A divergent series of absolute values does not make the alternating series diverge: the alternating series test shows it converges.' },
        { code: 'conv0', html: 'It converges to 0, the limit of its terms', why: 'The terms approach 0; the sum is not 0. The test gives convergence, not the value.' }
      ],
      post: function(){ return [stepNum('err', H('The sum of the terms from $n = ' + n0 + '$ to $n = ' + m + '$, $\\sum_{n=' + n0 + '}^{' + m + '} a_n$, estimates the sum $S$. By the alternating series error bound, at most how far is it from $S$?'),
        cellX(errV, [{ value: b0(m), why: H('That is $|a_{' + m + '}|$, the last term used. The bound is the first term left out, $|a_{' + (m + 1) + '}|$.') }, { value: b0(m + 2), why: H('The first term left out is $|a_{' + (m + 1) + '}|$, the very next one.') }]),
        { d: 3, practice: '1.E', level: 'apply', hint: H('$\\left|S - \\sum_{n=' + n0 + '}^{' + m + '} a_n\\right| \\le |a_{' + (m + 1) + '}|$: put $n = ' + (m + 1) + '$ into $' + btex + '$. Exact or three decimal places.') })]; },
      sol: ['The series alternates, with $|a_n| = ' + btex + '$.', decW.charAt(0).toUpperCase() + decW.slice(1) + ', and $\\lim_{n \\to \\infty} |a_n| = 0$.', 'By the alternating series test the series converges.', '$\\left|S - \\sum_{n=' + n0 + '}^{' + m + '} a_n\\right| \\le |a_{' + (m + 1) + '}| ' + (fracOf(errV) ? '= ' + tn(errV) : '\\approx ' + dn(errV)) + '$.']
    };
  };
  /* The ratio test, seven shapes (factorials and powers); L < 1 converges, L > 1 diverges. */
  FAMS.ratio = function(r){
    // weighted so no fixed series is a large share of the draws (review 2026-12-23): n!/n^n is the only one-series shape
    var v = r.pick([0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 4, 4, 5, 5, 6]), atex, L, prm, n0 = 1, c, k, d, a, mis = [], conv, how, fac = false;
    if(v === 0){ c = r.int(2, 9); k = r.int(1, 5); n0 = r.int(0, 1); fac = true; atex = '\\frac{' + (k === 1 ? '' : k + '\\cdot ') + c + '^n}{n!}'; L = 0; prm = { v: v, c: c, k: k }; how = '\\frac{a_{n+1}}{a_n} = \\frac{' + c + '^{n+1}}{(n+1)!} \\cdot \\frac{n!}{' + c + '^n} = \\frac{' + c + '}{n+1} \\to 0';
      mis.push({ value: c, why: H('Cancel the factorials too: $\\frac{n!}{(n+1)!} = \\frac{1}{n+1}$, which sends the ratio to 0.') }); if(k > 1) mis.push({ value: k, why: H('The constant ' + k + ' is in every term, so it cancels in the ratio.') }); }
    else if(v === 1){ k = r.int(1, 4); c = r.int(2, 9); atex = '\\frac{n' + (k > 1 ? '^' + k : '') + '}{' + c + '^n}'; L = 1 / c; prm = { v: v, k: k, c: c }; how = '\\frac{a_{n+1}}{a_n} = \\left(\\frac{n+1}{n}\\right)' + (k > 1 ? '^{' + k + '}' : '') + ' \\cdot \\frac{1}{' + c + '} \\to \\frac{1}{' + c + '}';
      mis.push({ value: c, why: H('Upside down: $\\frac{' + c + '^n}{' + c + '^{n+1}} = \\frac{1}{' + c + '}$.') }, { value: 1, why: H('$\\left(\\frac{n+1}{n}\\right)' + (k > 1 ? '^{' + k + '}' : '') + ' \\to 1$, but the powers of ' + c + ' leave $\\frac{1}{' + c + '}$.') }); }
    else if(v === 2){ fac = true; c = r.pick([1, 1, 2, 3, 5, 6, 7]); var cn = c === 1 ? '' : c + '^n\\,'; atex = '\\frac{' + cn + '(n!)^2}{(2n)!}'; L = c / 4; prm = { v: v, c: c }; how = '\\frac{a_{n+1}}{a_n} = \\frac{' + (c === 1 ? '' : c) + '(n+1)^2}{(2n+2)(2n+1)} \\to \\frac{' + c + '}{4}';
      mis.push({ value: c / 2, why: H('$(2n+2)! = (2n+2)(2n+1)(2n)!$: two new factors, so the limit is $\\frac{' + (c === 1 ? '' : c) + 'n^2}{4n^2} = ' + tn(c / 4) + '$.') }, { value: c, why: H('Both $(n+1)^2$ and $(2n+2)(2n+1)$ grow like $n^2$, with leading coefficients 1 and 4.') });
      if(c > 1) mis.push({ value: 0.25, why: H('Keep the ' + c + ' from $\\frac{' + c + '^{n+1}}{' + c + '^n}$.') }); }
    else if(v === 3){ fac = true; atex = '\\frac{n!}{n^n}'; L = 1 / Math.E; prm = { v: v }; how = '\\frac{a_{n+1}}{a_n} = \\left(\\frac{n}{n+1}\\right)^n \\to \\frac{1}{e}';
      mis.push({ value: 1, why: H('$\\left(\\frac{n}{n+1}\\right)^n = \\frac{1}{(1 + 1/n)^n}$, and $(1 + \\frac{1}{n})^n \\to e$, so the limit is $\\frac{1}{e}$, not 1.') }, { value: Math.E, why: H('Upside down: the limit is $\\frac{1}{e}$.') }); }
    else if(v === 4){ c = r.int(2, 9); do { d = r.int(2, 9); } while(d === c || gcd(c, d) > 1); atex = '\\frac{' + c + '^n}{n^2 \\cdot ' + d + '^n}'; L = c / d; prm = { v: v, c: c, d: d }; how = '\\frac{a_{n+1}}{a_n} = \\frac{n^2}{(n+1)^2} \\cdot \\frac{' + c + '}{' + d + '} \\to \\frac{' + c + '}{' + d + '}';
      mis.push({ value: d / c, why: H('Upside down: $\\frac{' + c + '^{n+1}}{' + c + '^n} = ' + c + '$ goes on top.') }); }
    else if(v === 5){ fac = true; c = r.pick([2, 3, 5, 6, 7, 8, 9]); atex = '\\frac{(2n)!}{(n!)^2\\,' + c + '^n}'; L = 4 / c; prm = { v: v, c: c }; how = '\\frac{a_{n+1}}{a_n} = \\frac{(2n+2)(2n+1)}{(n+1)^2} \\cdot \\frac{1}{' + c + '} \\to \\frac{4}{' + c + '}';
      mis.push({ value: c / 4, why: H('Upside down: the ' + c + '^n is in the denominator, so it leaves $\\frac{1}{' + c + '}$.') }, { value: 4, why: H('Keep the $\\frac{1}{' + c + '}$ from $\\frac{' + c + '^n}{' + c + '^{n+1}}$.') }, { value: 2 / c, why: H('$(2n+2)! = (2n+2)(2n+1)(2n)!$: two new factors, about $4n^2$ over $n^2$.') }); }
    else { fac = true; a = r.int(2, 3); atex = '\\frac{' + a + '^n\\, n!}{n^n}'; L = a / Math.E; prm = { v: v, a: a }; how = '\\frac{a_{n+1}}{a_n} = ' + a + '\\left(\\frac{n}{n+1}\\right)^n \\to \\frac{' + a + '}{e}';
      mis.push({ value: a, why: H('$\\left(\\frac{n}{n+1}\\right)^n \\to \\frac{1}{e}$, not 1: the limit is $\\frac{' + a + '}{e}$.') }, { value: a * Math.E, why: H('$\\left(\\frac{n}{n+1}\\right)^n = \\frac{1}{(1 + 1/n)^n} \\to \\frac{1}{e}$: divide by $e$.') }, { value: 1 / Math.E, why: H('Keep the ' + a + ' from $\\frac{' + a + '^{n+1}}{' + a + '^n}$.') }); }
    conv = L < 1;
    var wrong = { alt: 'The terms are all positive: nothing alternates.' };
    if(conv) wrong.nth = 'The terms approach 0, so the nth term test decides nothing.';
    if(fac) wrong.integral = 'The factorial $n!$ is defined only at whole numbers: there is no continuous $f(x)$ to integrate.';
    else if(v === 4 && !conv) wrong.integral = 'For large $x$, $f(x) = \\frac{(' + c + '/' + d + ')^x}{x^2}$ increases, and the integral test needs a decreasing function.';
    if(v === 0 || v === 2) wrong.limit = 'No simple series has terms of the same size as these, so there is nothing natural to compare with.';
    var Lt = v === 2 ? tn(L) : v === 3 ? '\\frac{1}{e}' : v === 6 ? '\\frac{' + a + '}{e}' : tn(L);
    return { fam: 'ratio', prm: prm, n0: n0, atex: atex, pos: true, alt: false, best: 'ratio', verdict: conv ? 'abs' : 'div',
      right: 'Factorials and powers like $' + (fac ? 'n!' : c + '^n') + '$ simplify in $\\frac{a_{n+1}}{a_n}$: that is when the ratio test works.',
      wrong: wrong,
      mid: function(r, codes){ return [stepNum('L', H('Find $L = \\lim_{n \\to \\infty} \\left|\\frac{a_{n+1}}{a_n}\\right|$.'), cellX(L, mis), { d: 3, practice: '1.E', level: 'apply', hint: H('Write $\\frac{a_{n+1}}{a_n}$, cancel, then take the limit. Exact or three decimal places.') })]; },
      concl: conv ? [
        { code: 'conv', html: 'It converges, because $L = ' + Lt + ' < 1$', why: 'Right. The terms shrink at least as fast as a geometric series with ratio below 1.' },
        { code: 'convL', html: 'It converges to $' + Lt + '$, the value of $L$', why: '$L$ is the limit of the ratio of terms, not the sum.' },
        { code: 'div', html: 'It diverges, because $L ' + (L === 0 ? '= 0' : '< 1') + '$', why: 'The other way round: $L < 1$ means convergence, $L > 1$ divergence, $L = 1$ no conclusion.' },
        { code: 'inc', html: 'No conclusion: the ratio test needs $L = 0$ to decide', why: 'Any $L < 1$ gives convergence.' }
      ] : [
        { code: 'div', html: 'It diverges, because $L = ' + Lt + ' > 1$', why: 'Right. The terms eventually grow, so they cannot approach 0.' },
        { code: 'conv', html: 'It converges, because $L$ is a finite number', why: 'A finite $L$ is not enough: $L > 1$ means divergence.' },
        { code: 'inc', html: 'No conclusion: the ratio test needs $L < 1$', why: 'It is $L = 1$ that decides nothing; $L > 1$ means divergence.' }
      ],
      sol: ['$' + how + '$.', '$L = ' + Lt + (conv ? ' < 1$, so by the ratio test the series converges (absolutely).' : ' > 1$, so by the ratio test the series diverges.')]
    };
  };
  var FAM_TOPIC = { nth: 'nth-term-test', integral: 'integral-test', direct: 'comparison-tests', limit: 'comparison-tests', alt: 'alternating-series-test', ratio: 'ratio-test' };
  /* Words for a test that does not settle a series, by test (the default distractor reason). */
  function genTest(r, ctx){
    var fams = ctx.fams && ctx.fams.length ? ctx.fams : Object.keys(FAMS);
    var S = FAMS[r.pick(fams)](r), codes = {};
    var dist = pickN(r, Object.keys(S.wrong), Math.min(3, Object.keys(S.wrong).length));
    var opts = [{ code: S.best, html: TNAME[S.best], why: 'Right. ' + S.right }].concat(dist.map(function(t){ return { code: t, html: TNAME[t], why: S.wrong[t] }; }));
    var Stex = sumTex(S.atex, S.n0);
    var steps = [choice(r, 'test', H('Which test settles $' + Stex + '$?'), opts, { practice: '3.D', level: 'analyze', hint: H('Look at the form of $a_n$: a limit not 0, a function you can integrate, a known series to compare with, alternating signs, or factorials and powers.') }, codes)];
    steps = steps.concat(S.mid(r, codes));
    steps.push(choice(r, 'concl', H('So the series:'), S.concl, { practice: '4.E', level: 'analyze' }, codes));
    if(S.post) steps = steps.concat(S.post(r, codes));
    // a mixed context records each step under the topic of the family's test
    return { ctx: ctx.id, topic: ctx.fams && ctx.fams.length > 1 ? FAM_TOPIC[S.fam] : ctx.topic, type: 'test', tex: Stex,
      text: H('<p>Does the series $' + Stex + '$ converge or diverge? Choose a test, check what it needs, and conclude.</p>'),
      steps: steps, solution: ['Test: ' + TESTS[S.best].name + '.'].concat(S.sol).map(H),
      fig: { kind: 'series', fam: S.fam, prm: S.prm, n0: S.n0, verdict: S.verdict },
      chk: { fam: S.fam, prm: S.prm, n0: S.n0, best: S.best, verdict: S.verdict, wrong: dist }, codes: codes };
  }

  /* ---------- partial: S_n is given. Two forms with a finite limit (an/(bn + c), k - m/(n + j)) and two that grow
     without bound although a_n -> 0 (k ln(n + j), k sqrt(n)), so "So the series" is not always "converges"
     (review 2026-12-23). */
  function partialS(P){
    return P.v === 0 ? function(n){ return P.a * n / (P.b * n + P.c); } : P.v === 1 ? function(n){ return P.k - P.m / (n + P.j); }
      : P.v === 2 ? function(n){ return P.k * Math.log(n + P.j); } : function(n){ return P.k * Math.sqrt(n + (P.j || 0)); };
  }
  function nj(j){ return j > 0 ? 'n + ' + j : j < 0 ? 'n - ' + (-j) : 'n'; }
  function genPartial(r, ctx){
    var v = r.pick([0, 0, 1, 1, 2, 3]), codes = {}, S, Stex, sum = null, prm, conv = v < 2;
    if(v === 0){ var a = r.int(1, 12), b = r.int(1, 6), c = r.int(1, 9); Stex = '\\frac{' + (a === 1 ? '' : a) + 'n}{' + (b === 1 ? '' : b) + 'n + ' + c + '}'; sum = a / b; prm = { v: v, a: a, b: b, c: c }; }
    else if(v === 1){ var k = r.int(1, 9), m = r.int(1, 9), j = r.int(0, 4); Stex = k + ' - \\frac{' + m + '}{n' + (j ? ' + ' + j : '') + '}'; sum = k; prm = { v: v, k: k, m: m, j: j }; }
    else if(v === 2){ var k2 = r.int(1, 9), j2 = r.int(1, 6); Stex = (k2 === 1 ? '' : k2) + '\\ln(n + ' + j2 + ')'; prm = { v: v, k: k2, j: j2 }; }
    else { var k3 = r.int(1, 9), j3 = r.int(0, 4); Stex = (k3 === 1 ? '' : k3) + '\\sqrt{n' + (j3 ? ' + ' + j3 : '') + '}'; prm = { v: v, k: k3, j: j3 }; }
    S = partialS(prm);
    var a1 = S(1), a3 = S(3) - S(2);
    // the exact a_3 where it is short: k ln(5/4), k(sqrt 3 - sqrt 2)
    // S_n as an exact fraction [top, bottom] for the two finite forms, so a_3 = S_3 - S_2 prints exactly (7/475, not 0.015)
    var SQ = v === 0 ? function(n){ return [prm.a * n, prm.b * n + prm.c]; } : function(n){ return [prm.k * (n + prm.j) - prm.m, n + prm.j]; };
    function qT(q){ var g = gcd(q[0], q[1]), t = q[0] / g, b = q[1] / g; if(b < 0){ t = -t; b = -b; } return b === 1 ? String(t) : (t < 0 ? '-' : '') + '\\frac{' + Math.abs(t) + '}{' + b + '}'; }
    function qP(q){ return q[0] * q[1] < 0 ? '\\left(' + qT(q) + '\\right)' : qT(q); }
    var q3 = v < 2 ? SQ(3) : null, q2 = v < 2 ? SQ(2) : null, qa3 = v < 2 ? [q3[0] * q2[1] - q2[0] * q3[1], q3[1] * q2[1]] : null;
    var a3T = v === 2 ? (prm.k === 1 ? '' : prm.k) + '\\ln\\frac{' + (3 + prm.j) + '}{' + (2 + prm.j) + '} \\approx ' + dn(a3) : v === 3 ? (prm.k === 1 ? '' : prm.k) + '(\\sqrt{' + (3 + prm.j) + '} - \\sqrt{' + (2 + prm.j) + '}) \\approx ' + dn(a3) : qT(q3) + ' - ' + qP(q2) + ' = ' + qT(qa3);
    var a1T = v === 2 ? (prm.k === 1 ? '' : prm.k) + '\\ln ' + (1 + prm.j) + ' \\approx ' + dn(a1) : v === 3 && !Number.isInteger(Math.sqrt(1 + prm.j)) ? (prm.k === 1 ? '' : prm.k) + '\\sqrt{' + (1 + prm.j) + '} \\approx ' + dn(a1) : tn(a1);
    var steps = [
      stepNum('a1', H('Find $a_1$, the first term.'), cellX(a1, [{ value: S(0) || NaN, why: H('$S_0$ is not a partial sum here: the first term is $a_1 = S_1$.') }]), { d: 3, hint: H('The sum of the first one term is the first term: $a_1 = S_1$.' + (v >= 2 ? ' Three decimal places.' : '')) }),
      stepNum('a3', H('Find $a_3$, the third term.'), cellX(a3, [{ value: S(3), why: H('$S_3$ is the sum of the first three terms. The third term alone is $a_3 = S_3 - S_2$.') }, { value: S(3) - S(1), why: H('$S_3 - S_1 = a_2 + a_3$. Subtract $S_2$ instead.') }]), { d: 3, hint: H('$a_3 = S_3 - S_2$.' + (v >= 2 ? ' Three decimal places.' : '')) })
    ];
    if(conv) steps.push(stepNum('sum', H('Find $\\sum_{n=1}^{\\infty} a_n$.'), cellX(sum, [{ value: 0, why: H('The terms approach 0, but the sum is the limit of the partial sums: $\\lim_{n \\to \\infty} S_n$.') }, { value: a1, why: H('That is $S_1$. The sum is $\\lim_{n \\to \\infty} S_n$.') }]), { d: 3, practice: '1.E', hint: H('The sum is the limit of the partial sums.') }));
    else steps.push(stepNum('lim', H('Find $\\lim_{n \\to \\infty} a_n$, the limit of the terms.'), cellX(0, []), { d: 3, practice: '1.E', hint: H('$a_n = S_n - S_{n-1}$; ' + (v === 2 ? '$\\ln\\frac{n + ' + prm.j + '}{' + nj(prm.j - 1) + '}$' : '$\\sqrt{' + nj(prm.j) + '} - \\sqrt{' + nj(prm.j - 1) + '}$') + ' shrinks as $n$ grows.') }));
    steps.push(choice(r, 'concl', H('So the series:'), conv ? [
      { code: 'conv', html: 'Converges, because $\\lim S_n = ' + tn(sum) + '$ is finite', why: 'Right: a series converges exactly when its partial sums approach a finite limit.' },
      { code: 'div', html: 'Diverges, because $S_n$ keeps increasing', why: 'Increasing partial sums can still approach a limit, as these do.' },
      { code: 'conv0', html: 'Converges, because $\\lim a_n = 0$', why: '$\\lim a_n = 0$ is needed but never enough (the harmonic series). The reason is that $\\lim S_n$ is finite.' }
    ] : [
      { code: 'divS', html: 'Diverges, because $S_n$ grows without bound', why: 'Right: $' + Stex + '$ has no finite limit, so the series diverges, even though its terms approach 0.' },
      { code: 'conv0', html: 'Converges, because $\\lim a_n = 0$', why: 'Terms that approach 0 are needed but never enough: here $S_n = ' + Stex + '$ grows without bound.' },
      { code: 'convS', html: 'Converges: each new term is smaller', why: 'Shrinking terms are not enough (the harmonic series). The partial sums $' + Stex + '$ grow without bound.' }
    ], { practice: '4.E', level: 'analyze' }, codes));
    return { ctx: ctx.id, topic: ctx.topic, type: 'partial',
      text: H('<p>The $n$th partial sum of the series $\\sum_{n=1}^{\\infty} a_n$ is $S_n = ' + Stex + '$, the sum of the first $n$ terms.</p>'),
      steps: steps,
      solution: [H('$a_1 = S_1 = ' + a1T + '$.'), H('$a_3 = S_3 - S_2 = ' + a3T + '$.'), H(conv ? '$\\sum a_n = \\lim_{n \\to \\infty} S_n = ' + tn(sum) + '$: the series converges to $' + tn(sum) + '$.' : 'The terms approach 0, but $\\lim_{n \\to \\infty} S_n = \\infty$: the series diverges.')],
      fig: { kind: 'partial', prm: prm, sum: sum }, chk: { fam: 'partial', prm: prm }, codes: codes };
  }

  /* ---------- sum: geometric */
  var RATIOS = [[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 5], [3, 5], [4, 5], [1, 5], [5, 6]], BIG = [[3, 2], [5, 4], [4, 3], [2, 1], [5, 3]];
  function genSum(r, ctx){
    var codes = {}, conv = r() < 0.8, pq = r.pick(conv ? RATIOS : BIG), sg = r() < 0.3 ? -1 : 1, A = r.pick([1, 2, 3, 4, 5, 6, 8, 9, 10, 12]), n0 = r.int(0, 2);
    var rr = sg * pq[0] / pq[1], first = A * Math.pow(rr, n0), sum = conv ? first / (1 - rr) : NaN, S3 = first * (1 + rr + rr * rr);
    var rt = sg < 0 ? '\\left(-' + tn(pq[0] / pq[1]) + '\\right)' : '\\left(' + tn(pq[0] / pq[1]) + '\\right)';
    if(pq[1] === 1) rt = sg < 0 ? '(-' + pq[0] + ')' : String(pq[0]);
    var atex = (A === 1 ? '' : A) + rt + '^n', Stex = sumTex(atex, n0);
    var steps = [
      stepNum('r', H('What is the common ratio $r$?'), cellX(rr, [{ value: 1 / rr, why: H('Upside down: $r = \\frac{a_{n+1}}{a_n}$, the factor from one term to the next.') }]), { d: 3, hint: H('Divide a term by the one before it.') }),
      stepNum('first', H('What is the first term (at $n = ' + n0 + '$)?'), cellX(first, n0 ? [{ value: A, why: H('The series starts at $n = ' + n0 + '$: put $n = ' + n0 + '$ into the term. ' + A + ' would be the term at $n = 0$.') }] : [{ value: A * rr, why: H('The series starts at $n = 0$, where $' + rt + '^0 = 1$: the first term is ' + A + '.') }]), { d: 3, hint: H('Put $n = ' + n0 + '$ into $' + atex + '$.') }),
      stepNum('s3', H('Find the partial sum $S_3$: the sum of the first three terms.'), cellX(S3, [{ value: S3 + first * rr * rr * rr, why: H('That adds four terms. $S_3$ is the first three: $n = ' + n0 + ', ' + (n0 + 1) + ', ' + (n0 + 2) + '$.') }, { value: first * (1 + rr), why: H('That is two terms. Add the third.') }]), { d: 3, practice: '1.E', hint: H('Add the first three terms.') }),
      choice(r, 'conv', H('Does the series converge?'), conv ? [
        { code: 'yes', html: 'Yes: it is geometric, and its ratio has $|r| = ' + tn(Math.abs(rr)) + ' < 1$', why: 'Right: a geometric series converges exactly when $|r| < 1$.' },
        { code: 'no', html: sg < 0 ? 'No: the ratio is negative, so the signs keep flipping' : 'No: the terms are positive, so the sums keep growing', why: sg < 0 ? 'A negative ratio is fine: only $|r|$ matters.' : 'Positive terms can add to a finite sum when they shrink fast enough; here $|r| < 1$.' },
        { code: 'inc', html: 'It cannot be decided without a convergence test', why: 'For a geometric series $|r|$ decides it: converges when $|r| < 1$.' }
      ] : [
        { code: 'no', html: 'No: it is geometric, and its ratio has $|r| = ' + tn(Math.abs(rr)) + ' \\ge 1$', why: 'Right: with $|r| \\ge 1$ the terms do not approach 0.' },
        { code: 'yes', html: 'Yes: to $\\frac{\\text{first term}}{1 - r}$, as every geometric series does', why: 'The formula holds only when $|r| < 1$. Here $|r| \\ge 1$: the terms do not even approach 0.' },
        { code: 'inc', html: 'It cannot be decided without a convergence test', why: 'For a geometric series $|r|$ decides it: diverges when $|r| \\ge 1$.' }
      ], { practice: '4.E', level: 'analyze' }, codes)
    ];
    if(conv) steps.push(stepNum('sum', H('Find the sum of the series.'), cellX(sum, [{ value: A / (1 - rr), why: H('$\\frac{' + A + '}{1 - r}$ uses the term at $n = 0$, but the series starts at $n = ' + n0 + '$. Use its first term: $\\frac{' + tn(first) + '}{1 - r}$.') }, { value: first / (1 + rr), why: H('The formula is $\\frac{\\text{first term}}{1 - r}$, with $r = ' + tn(rr) + '$.') }, { value: first * rr / (1 - rr), why: H('The numerator is the first term itself, $' + tn(first) + '$.') }]), { d: 3, practice: '1.E', hint: H('$S = \\frac{\\text{first term}}{1 - r}$.') }));
    return { ctx: ctx.id, topic: ctx.topic, type: 'sum', tex: Stex,
      text: H('<p>Consider the geometric series $' + Stex + '$.</p>'),
      steps: steps,
      solution: [H('$r = ' + tn(rr) + '$; the first term (at $n = ' + n0 + '$) is $' + tn(first) + '$.'), H('$S_3 = ' + tn(first) + ' + ' + pn(first * rr) + ' + ' + pn(first * rr * rr) + ' = ' + tn(S3) + '$.'),
        H(conv ? '$|r| < 1$, so it converges, to $\\frac{' + tn(first) + '}{1 - ' + pn(rr) + '} = ' + tn(sum) + '$.' : '$|r| \\ge 1$, so it diverges: the terms do not approach 0.')],
      fig: { kind: 'geo', first: first, r: rr, sum: conv ? sum : null }, chk: { fam: 'geo', prm: { A: A, r: rr, n0: n0 } }, codes: codes };
  }

  /* ---------- absolute or conditional */
  var ABSD = { 'p+': ['div-p', 'conv-geo', 'conv-ratio', 'div-nth'], 'p-': ['conv-p', 'div-nth', 'conv-ratio', 'conv-geo'], geo: ['conv-p', 'div-p', 'div-nth', 'div-lc'], fact: ['conv-geo', 'div-nth', 'div-p', 'conv-p'], lin: ['div-nth', 'conv-p', 'conv-geo', 'conv-ratio'], nth: ['div-lc', 'conv-p', 'conv-ratio', 'div-p'] };
  function pT(p){ return p === 0.5 ? '\\frac{1}{2}' : p === 1 / 3 ? '\\frac{1}{3}' : p === 1.5 ? '\\frac{3}{2}' : String(p); }
  function nP(p){ return p === 0.5 ? '\\sqrt{n}' : p === 1 / 3 ? '\\sqrt[3]{n}' : p === 1 ? 'n' : p === 1.5 ? 'n^{3/2}' : 'n^' + p; }
  var ABS = {
    p: function(r){ var p = r.pick([1 / 3, 0.5, 1, 1.5, 2, 3]), k = r.int(1, 5), K = k === 1 ? '' : k + ' times '; return { prm: { b: 'p', p: p, k: k }, btex: '\\frac{' + k + '}{' + nP(p) + '}', num: k === 1 ? '' : String(k), den: nP(p), n0: 1, absConv: p > 1, absWhy: p > 1 ? (k === 1 ? 'a' : k + ' times a') + ' p-series with $p = ' + pT(p) + ' > 1$' : (k === 1 ? 'a' : k + ' times a') + ' p-series with $p = ' + pT(p) + ' \\le 1$', absCode: p > 1 ? 'conv-p' : 'div-p', ast: true }; },
    geo: function(r){ var k = r.int(2, 9), j = r.int(1, k - 1); return { prm: { b: 'geo', k: k, j: j }, btex: '\\frac{' + j + '}{' + k + '^n}', num: j === 1 ? '' : String(j), den: k + '^n', n0: 1, absConv: true, absWhy: 'geometric with $r = \\frac{1}{' + k + '}$', absCode: 'conv-geo', ast: true }; },
    fact: function(r){ var c = r.int(1, 5); return { prm: { b: 'fact', c: c }, btex: c === 1 ? '\\frac{1}{n!}' : '\\frac{' + c + '^n}{n!}', num: c === 1 ? '' : c + '^n', den: 'n!', n0: 0, absConv: true, absWhy: 'convergent by the ratio test ($L = 0$)', absCode: 'conv-ratio', ast: true }; },
    lin: function(r){ var a = r.int(1, 6), b = r.int(1, 9); return { prm: { b: 'lin', a: a, c: b }, btex: '\\frac{1}{' + (a === 1 ? '' : a) + 'n + ' + b + '}', num: '', den: (a === 1 ? '' : a) + 'n + ' + b, n0: 1, absConv: false, absWhy: 'divergent by limit comparison with $\\sum \\frac{1}{n}$', absCode: 'div-lc', ast: true }; },
    nth: function(r){ var k = r.int(1, 9); return { prm: { b: 'nth', k: k }, btex: '\\frac{n}{n + ' + k + '}', num: ' n', den: 'n + ' + k, n0: 1, absConv: false, absWhy: 'divergent: its terms approach 1, not 0', absCode: 'div-nth', ast: false }; }
  };
  function genAbsolute(r, ctx){
    var codes = {}, B = ABS[r.pick(['p', 'p', 'geo', 'fact', 'lin', 'lin', 'nth'])](r), sg = r() < 0.5 ? '(-1)^n' : '(-1)^{n+1}';
    var nm = !B.num ? sg : /^\d+$/.test(B.num) ? B.num + sg : sg + (B.num.charAt(0) === ' ' ? B.num : '\\,' + B.num), aT = '\\frac{' + nm + '}{' + B.den + '}', Stex;
    Stex = sumTex(aT, B.n0);
    var verdict = B.absConv ? 'abs' : B.ast ? 'cond' : 'div', pk = B.prm.b === 'p' && B.prm.k > 1;
    var POOL = {
      'conv-p': { html: 'Converges: a' + (pk ? ' multiple of a' : '') + ' p-series with $p > 1$', why: '$\\sum ' + B.btex + '$ is a' + (pk ? ' multiple of a' : '') + ' p-series with $p > 1$, so it converges.' },
      'div-p': { html: 'Diverges: a' + (pk ? ' multiple of a' : '') + ' p-series with $p \\le 1$', why: 'This is a' + (pk ? ' multiple of a' : '') + ' p-series with $p \\le 1$: it diverges.' },
      'conv-geo': { html: 'Converges: a geometric series with $|r| < 1$', why: 'This is geometric with $|r| < 1$: it converges.' },
      'conv-ratio': { html: 'Converges, by the ratio test', why: 'The ratio test gives $L = 0 < 1$: it converges.' },
      'div-lc': { html: 'Diverges, by limit comparison with $\\sum \\frac{1}{n}$', why: 'Against $\\frac{1}{n}$ the limit is finite and positive, and the harmonic series diverges.' },
      'div-nth': { html: 'Diverges: the terms do not approach 0', why: 'The terms approach 1, so it diverges by the nth term test.' }
    };
    var absList = [{ code: B.absCode, html: POOL[B.absCode].html, why: 'Right: $\\sum ' + B.btex + '$ is ' + B.absWhy + '.' }];
    var dk = B.prm.b === 'p' ? (B.absConv ? 'p+' : 'p-') : B.prm.b;
    // what is wrong with each distractor's reason, then the right reason (BC review, tools-exams)
    var NOTIT = { 'div-nth': 'Its terms do approach 0, so the nth term test decides nothing. ',
      'conv-geo': 'It is not geometric: the ratio of consecutive terms is not constant. ',
      'conv-ratio': 'The ratio test limit is 1 here, so the ratio test decides nothing. ',
      'div-lc': 'Against $\\frac{1}{n}$ the limit is not a finite positive number, so that comparison shows nothing. ',
      'conv-p': dk === 'p-' ? 'Here $p \\le 1$. ' : 'It is not a p-series. ', 'div-p': dk === 'p+' ? 'Here $p > 1$. ' : 'It is not a p-series. ' };
    pickN(r, ABSD[dk], 3).forEach(function(k){ absList.push({ code: k, html: POOL[k].html, why: (NOTIT[k] || 'Not this one. ') + '$\\sum ' + B.btex + '$ is ' + B.absWhy + '.' }); });
    absList = absList.slice(0, 4);
    var s2 = B.absConv ? [
      { code: 'conv-abs', html: 'Converges: $\\sum |a_n|$ converges, so $\\sum a_n$ does too', why: 'Right: absolute convergence implies convergence.' },
      { code: 'conv-ast', html: 'Cannot be known without the alternating series test', why: 'No test is needed: a series whose absolute values converge converges.' },
      { code: 'div-nth', html: 'Diverges: the terms do not approach 0', why: 'The terms approach 0.' }
    ] : B.ast ? [
      { code: 'conv-ast', html: 'Converges, by the alternating series test', why: 'Right: $' + B.btex + '$ decreases and approaches 0.' },
      { code: 'div-abs', html: 'Diverges, because the series $\\sum |a_n|$ diverges', why: 'A divergent series of absolute values says nothing about the alternating series; the alternating series test shows it converges.' },
      { code: 'div-nth', html: 'Diverges: the terms do not approach 0', why: 'They do approach 0.' }
    ] : [
      { code: 'div-nth', html: 'Diverges: the terms do not approach 0', why: 'Right: $|a_n| \\to 1$, so $a_n$ does not approach 0.' },
      { code: 'conv-ast', html: 'Converges, by the alternating series test', why: 'The test needs $|a_n| \\to 0$, and here $|a_n| \\to 1$.' },
      { code: 'div-abs', html: 'Diverges, because $\\sum |a_n|$ diverges', why: 'The conclusion is right but the reason is not: a divergent series of absolute values proves nothing. The nth term test does.' }
    ];
    // the three verdicts with what each means, near one length (review 2026-12-23: "Diverges" alone was always the shortest)
    var CLS = { abs: 'Absolutely convergent: $\\sum |a_n|$ converges', cond: 'Converges conditionally: but not $\\sum |a_n|$', div: 'Diverges: $\\sum a_n$ itself does not converge' };
    var s3 = [
      { code: verdict, html: CLS[verdict], why: 'Right.' },
      { code: verdict === 'abs' ? 'cond' : 'abs', html: CLS[verdict === 'abs' ? 'cond' : 'abs'], why: verdict === 'abs' ? 'Conditional means $\\sum a_n$ converges but $\\sum |a_n|$ diverges; here $\\sum |a_n|$ converges.' : 'Absolute means $\\sum |a_n|$ converges; here it diverges.' },
      { code: verdict === 'div' ? 'cond' : 'div', html: CLS[verdict === 'div' ? 'cond' : 'div'], why: verdict === 'div' ? 'Conditional convergence still needs $\\sum a_n$ to converge; it diverges here.' : 'It converges: see the step before.' }
    ];
    var steps = [
      choice(r, 'absS', H('What does $\\sum |a_n| = \\sum ' + B.btex + '$ do?'), absList, { practice: '3.D', level: 'analyze' }, codes),
      choice(r, 'serS', H('What does $' + Stex + '$ itself do?'), s2, { practice: '3.D', level: 'analyze' }, codes),
      choice(r, 'cls', H('So the series:'), s3, { practice: '4.E', level: 'analyze' }, codes)
    ];
    return { ctx: ctx.id, topic: ctx.topic, type: 'absolute', tex: Stex,
      text: H('<p>Does $' + Stex + '$ converge absolutely, converge conditionally, or diverge?</p>'),
      steps: steps,
      solution: [H('$\\sum |a_n| = \\sum ' + B.btex + '$ is ' + B.absWhy + '.'), H(B.absConv ? 'So the series converges absolutely (and so converges).' : B.ast ? 'The series alternates and $' + B.btex + '$ decreases to 0, so it converges by the alternating series test: conditionally.' : '$|a_n| \\to 1 \\ne 0$, so the series diverges by the nth term test.')],
      fig: { kind: 'abs', prm: B.prm, n0: B.n0, sgn: sg, verdict: verdict }, chk: { fam: 'abs', prm: B.prm, n0: B.n0, sgn: sg, verdict: verdict }, codes: codes };
  }

  /* ---------- interval of convergence */
  // all six the same visible length (44 characters), so no endpoint verdict is given away by its length (review 2026-12-23)
  var EP = {
    'conv-ast': 'It converges, by the alternating series test',
    'conv-p': 'It converges absolutely: a p-series with $p > 1$',
    'div-harm': 'It diverges: it is the harmonic series ($p = 1$)',
    'div-nth': 'It diverges: there, the terms do not go to 0',
    'ratio': 'The ratio test decides it, with a limit of 1',
    'div-p': 'It diverges: there it is a p-series with $p \\le 1$'
  };
  function endCode(alt, p){ // the series sum (+-1)^n / n^p at an endpoint
    if(p > 1) return 'conv-p';
    if(p <= 0) return 'div-nth';
    if(alt) return 'conv-ast';
    return p === 1 ? 'div-harm' : 'div-p';
  }
  function endTex(alt, p, sgn){ var b = p === 0 ? '1' : p === -1 ? 'n' : p === 1 ? '\\frac{1}{n}' : p === 0.5 ? '\\frac{1}{\\sqrt{n}}' : '\\frac{1}{n^' + p + '}';
    if(!alt) return '\\sum ' + (sgn < 0 ? '-' : '') + b; return '\\sum (-1)^n ' + (b === '1' ? '' : b); }
  function endWhy(code){
    return { 'conv-ast': 'the terms alternate and their sizes decrease to 0, so it converges by the alternating series test', 'conv-p': 'it is a p-series with $p > 1$ (in absolute value), so it converges absolutely', 'div-harm': 'it is the harmonic series, which diverges', 'div-nth': 'its terms do not approach 0, so it diverges by the nth term test', 'div-p': 'it is a p-series with $p \\le 1$, which diverges' }[code];
  }
  function genInterval(r, ctx){
    var codes = {}, fam = r.pick(['np', 'np', 'np', 'np', 'sq', 'fact', 'nfact']), a = r.int(-3, 4), steps = [], X = a === 0 ? 'x' : '(x ' + (a < 0 ? '+ ' + (-a) : '- ' + a) + ')', Xa = a === 0 ? '|x|' : '|x ' + (a < 0 ? '+ ' + (-a) : '- ' + a) + '|';
    var p, k, inv, alt, Rr, Rtex, I, sol = [], atex, n0 = 1, prm, ends = {};
    function X2(t){ return t === 1 ? X + '^n' : X + '^{' + t + '}'; }
    if(fam === 'np'){
      p = r.pick([-1, 0, 1, 1, 2, 0.5]); k = r.int(1, 5); inv = k > 1 && r() < 0.25; alt = r() < 0.35;
      Rr = inv ? 1 / k : k; Rtex = tn(Rr);
      var pt = p === -1 ? 'n' : p === 0 ? '' : p === 1 ? 'n' : p === 0.5 ? '\\sqrt{n}' : 'n^' + p;
      var top = (alt ? '(-1)^n' + (p === -1 ? '\\,' : '') : '') + (p === -1 ? 'n\\,' : '') + (inv ? k + '^n' : '') + X + '^n';
      var bot = (p > 0 ? pt : '') + (!inv && k > 1 ? (p > 0 ? '\\,' : '') + k + '^n' : '');
      atex = bot ? '\\frac{' + top + '}{' + bot + '}' : top; n0 = p > 0 ? 1 : 0; if(p === -1) n0 = 1;
      prm = { fam: fam, a: a, p: p, k: k, inv: inv, alt: alt };
      // at x = a + R the term is (alt ? (-1)^n : 1)/n^p; at a - R, (alt ? 1 : (-1)^n)/n^p
      var hiAlt = alt, loAlt = !alt;
      ends.hi = endCode(hiAlt, p); ends.lo = endCode(loAlt, p);
      I = { lo: ft(a - Rr), hi: ft(a + Rr), loIn: ends.lo.slice(0, 4) === 'conv', hiIn: ends.hi.slice(0, 4) === 'conv' };
      var Lt = inv ? k + Xa : (k > 1 ? '\\frac{' + Xa + '}{' + k + '}' : Xa);
      var ratioList = [{ code: 'ok', html: '$' + Lt + '$', why: 'Right: ' + (p === 0 ? 'the ratio of consecutive terms is ' : 'the powers of $n$ give a factor that approaches 1, leaving ') + '$' + Lt + '$.' },
        k > 1 ? { code: 'inv', html: '$' + (inv ? '\\frac{' + Xa + '}{' + k + '}' : k + Xa) + '$', why: 'Check the constant: $\\frac{a_{n+1}}{a_n}$ carries $' + (inv ? k : '\\frac{1}{' + k + '}') + '$ from the $' + k + '^n$.' }
          : { code: 'inv', html: '$' + Xa + '^2$', why: 'From one term to the next the power of $' + X + '$ goes up by 1, so the factor is $' + Xa + '$, not its square.' },
        { code: 'noabs', html: '$' + (inv ? k + X : (k > 1 ? '\\frac{' + X + '}{' + k + '}' : X)) + '$', why: 'The ratio test uses the absolute value: $\\left|\\frac{a_{n+1}}{a_n}\\right|$.' },
        { code: 'n', html: '$' + Lt + '\\cdot \\frac{n}{n+1}$', why: 'Take the limit as $n \\to \\infty$: no $n$ is left in it.' }];
      steps.push(choice(r, 'L', H('The ratio test: $\\lim_{n \\to \\infty} \\left|\\frac{a_{n+1}}{a_n}\\right| =$'), ratioList, { practice: '1.E', level: 'apply' }, codes));
      steps.push(stepNum('R', H('So the series converges for $' + Lt + ' < 1$. What is the radius of convergence?'), cellX(Rr, [{ value: inv ? k : 1 / k, why: H('Solve $' + Lt + ' < 1$ for $' + Xa + '$: ' + (inv ? 'divide by ' + k : 'multiply by ' + k) + '.') }, { value: a, why: H('That is the center. The radius is the distance from the center to an endpoint.') }, { value: 2 * Rr, why: H('That is the width of the interval. The radius is half of it.') }]), { d: 3, practice: '1.E', hint: H('Solve for $' + Xa + '$: it is less than the radius.') }));
      sol.push('$\\lim \\left|\\frac{a_{n+1}}{a_n}\\right| = ' + Lt + ' < 1$ gives $' + Xa + ' < ' + Rtex + '$: the radius is $' + Rtex + '$.');
    } else if(fam === 'sq'){
      p = r.pick([0, 1, 2]); k = r.pick([2, 3, 4, 9, 5]); Rr = Math.sqrt(k); Rtex = Number.isInteger(Rr) ? String(Rr) : '\\sqrt{' + k + '}';
      atex = '\\frac{' + X + '^{2n}}{' + (p === 0 ? '' : p === 1 ? 'n\\,' : 'n^2\\,') + k + '^n}'; n0 = p ? 1 : 0;
      prm = { fam: fam, a: a, p: p, k: k };
      ends.lo = ends.hi = endCode(false, p);
      I = { lo: Number.isInteger(Rr) ? String(a - Rr) : (a ? a + ' - sqrt(' + k + ')' : '-sqrt(' + k + ')'), hi: Number.isInteger(Rr) ? String(a + Rr) : (a ? a + ' + sqrt(' + k + ')' : 'sqrt(' + k + ')'), loIn: p > 1, hiIn: p > 1 };
      var Ls = '\\frac{' + X + '^2}{' + k + '}';
      steps.push(choice(r, 'L', H('The ratio test: $\\lim_{n \\to \\infty} \\left|\\frac{a_{n+1}}{a_n}\\right| =$'), [
        { code: 'ok', html: '$' + Ls + '$', why: 'Right: the power goes up by 2 from one term to the next, $' + X + '^{2n+2}$ over $' + X + '^{2n}$.' },
        { code: 'one', html: '$\\frac{' + Xa + '}{' + k + '}$', why: 'The exponent is $2n$: from $' + X + '^{2n}$ to $' + X + '^{2n+2}$ the factor is $' + X + '^2$.' },
        { code: 'inv', html: '$' + k + X + '^2$', why: 'The constant: $\\frac{' + k + '^n}{' + k + '^{n+1}} = \\frac{1}{' + k + '}$.' },
        { code: 'n', html: '$' + Ls + '\\cdot \\frac{n}{n+1}$', why: 'Take the limit: no $n$ is left.' }
      ], { practice: '1.E', level: 'apply' }, codes));
      steps.push(stepNum('R', H('So it converges for $' + Ls + ' < 1$. What is the radius of convergence?'), cellX(Rr, [{ value: k, why: H('From $' + X + '^2 < ' + k + '$, take the square root: $' + Xa + ' < ' + Rtex + '$. The radius is $' + Rtex + '$, not ' + k + '.') }, { value: k / 2, why: H('Take the square root of ' + k + ', do not halve it.') }]), { d: 3, practice: '1.E', hint: H('Solve $' + X + '^2 < ' + k + '$: take the square root once. ' + (Number.isInteger(Rr) ? '' : 'Type sqrt(' + k + ') or three decimal places.')) }));
      sol.push('$\\lim \\left|\\frac{a_{n+1}}{a_n}\\right| = ' + Ls + ' < 1$ gives $' + X + '^2 < ' + k + '$, so $' + Xa + ' < ' + Rtex + '$: the radius is $' + Rtex + '$.');
    } else if(fam === 'fact'){
      k = r.int(1, 3); atex = '\\frac{' + X + '^n}{' + (k > 1 ? k + '^n\\,' : '') + 'n!}'; n0 = 0; prm = { fam: fam, a: a, k: k };
      I = { lo: '-inf', hi: 'inf', loIn: false, hiIn: false };
      steps.push(choice(r, 'L', H('The ratio test: $\\lim_{n \\to \\infty} \\left|\\frac{a_{n+1}}{a_n}\\right| =$'), [
        { code: 'ok', html: '$0$, for every $x$', why: 'Right: $\\frac{' + Xa + '}{' + (k > 1 ? k + '(n+1)' : 'n+1') + '} \\to 0$ whatever $x$ is.' },
        { code: 'abs', html: '$' + Xa + '$', why: 'The factorials leave $\\frac{1}{n+1}$, which sends the limit to 0.' },
        { code: 'inf', html: '$\\infty$, unless $x = ' + a + '$', why: 'That is what $n!$ in the numerator would give. Here $n!$ is in the denominator.' }
      ], { practice: '1.E', level: 'apply' }, codes));
      sol.push('$\\left|\\frac{a_{n+1}}{a_n}\\right| = \\frac{' + Xa + '}{' + (k > 1 ? k + '(n+1)' : 'n+1') + '} \\to 0 < 1$ for every $x$: the radius is infinite.');
    } else {
      atex = 'n!\\,' + X + '^n'; n0 = 0; prm = { fam: fam, a: a };
      I = { point: String(a) };
      steps.push(choice(r, 'L', H('The ratio test: $\\lim_{n \\to \\infty} \\left|\\frac{a_{n+1}}{a_n}\\right| =$'), [
        { code: 'ok', html: '$\\infty$, for every $x \\ne ' + a + '$', why: 'Right: $(n+1)' + Xa + '$ grows without bound unless $x = ' + a + '$.' },
        { code: 'zero', html: '$0$, for every $x$', why: 'That is what $n!$ in the denominator would give. Here it multiplies.' },
        { code: 'abs', html: '$' + Xa + '$', why: 'The factorials leave a factor $n + 1$, which grows without bound.' }
      ], { practice: '1.E', level: 'apply' }, codes));
      sol.push('$\\left|\\frac{a_{n+1}}{a_n}\\right| = (n+1)' + Xa + ' \\to \\infty$ unless $x = ' + a + '$: the series converges only at its center.');
    }
    var Stex = sumTex(atex, n0);
    if(ends.lo){
      var loX = fam === 'sq' ? (Number.isInteger(Rr) ? tn(a - Rr) : (a ? a + ' - \\sqrt{' + k + '}' : '-\\sqrt{' + k + '}')) : tn(a - Rr), hiX = fam === 'sq' ? (Number.isInteger(Rr) ? tn(a + Rr) : (a ? a + ' + \\sqrt{' + k + '}' : '\\sqrt{' + k + '}')) : tn(a + Rr);
      [['lo', loX, fam === 'np' ? !alt : false], ['hi', hiX, fam === 'np' ? alt : false]].forEach(function(e){
        var code = ends[e[0]], et = endTex(e[2], p, 1), list = [{ code: code, html: EP[code], why: 'Right: at $x = ' + e[1] + '$ the series is $' + et + '$; ' + endWhy(code) + '.' }];
        // never a second true statement: at an alternating endpoint with p > 1 the alternating series test works too;
        // the series of 1s is also a p-series (p = 0); the harmonic series is a p-series
        var pool = ['ratio', 'conv-ast', 'conv-p', 'div-harm', 'div-nth', 'div-p'].filter(function(c){
          if(c === code) return false;
          if(code === 'conv-p' && e[2] && c === 'conv-ast') return false;
          if((code === 'div-harm' || code === 'div-nth') && c === 'div-p') return false;
          if(code === 'div-p' && c === 'div-harm') return false;
          return true; });
        var pickd = ['ratio'].concat(pickN(r, pool.filter(function(c){ return c !== 'ratio'; }), 2));
        pickd.forEach(function(c){ list.push({ code: c, html: EP[c], why: c === 'ratio' ? 'At an endpoint the ratio test limit is exactly 1, so it decides nothing. Put $x = ' + e[1] + '$ into the series: it is $' + et + '$, and ' + endWhy(code) + '.' : 'At $x = ' + e[1] + '$ the series is $' + et + '$: ' + endWhy(code) + '.' }); });
        steps.push(choice(r, e[0] === 'lo' ? 'lo' : 'hi', H('At the ' + (e[0] === 'lo' ? 'left' : 'right') + ' endpoint, $x = ' + e[1] + '$:'), list, { practice: '3.B', level: 'analyze', hint: H('Put $x = ' + e[1] + '$ into the series, then use a test that can decide that series.') }, codes));
        sol.push('At $x = ' + e[1] + '$: $' + et + '$; ' + endWhy(code) + '.');
      });
    }
    // the interval step (ApCalcBCInterval on the page); its classic slips authored
    var mk = [];
    if(I.point == null && I.lo !== '-inf'){
      var lo = I.lo, hi = I.hi;
      if(I.loIn || I.hiIn) mk.push({ answer: '(' + lo + ', ' + hi + ')', why: 'Both endpoints left out: the ratio test cannot decide an endpoint, so each must be tested on its own; ' + (I.loIn ? 'the left one' : 'the right one') + ' is included.' });
      if(!(I.loIn && I.hiIn)) mk.push({ answer: '[' + lo + ', ' + hi + ']', why: 'Both endpoints included: test each one. ' + (!I.loIn && !I.hiIn ? 'Both diverge.' : (I.loIn ? 'The right one diverges.' : 'The left one diverges.')) });
    }
    var ivWhy = { lo: ends.lo ? 'At x = ' + I.lo + ' the series ' + (I.loIn ? 'converges' : 'diverges') + ': ' + endWhy(ends.lo).replace(/\$/g, '').replace(/\\le/g, '≤').replace(/\\/g, '') + '.' : '', hi: ends.hi ? 'At x = ' + I.hi + ' the series ' + (I.hiIn ? 'converges' : 'diverges') + ': ' + endWhy(ends.hi).replace(/\$/g, '').replace(/\\le/g, '≤').replace(/\\/g, '') + '.' : '' };
    var interval = { lo: I.lo, hi: I.hi, loIn: I.loIn, hiIn: I.hiIn, center: String(a), 'var': 'x', ends: ivWhy, mistakes: mk };
    if(I.point != null) interval = { point: I.point, center: String(a), 'var': 'x', mistakes: [] };
    steps.push({ key: 'int', kind: 'custom', custom: 'interval', label: H('Give the interval of convergence.'), interval: interval, hint: H('Interval notation such as [1, 5), an inequality such as 1 <= x < 5, "all real numbers", or x = 2 for a single point.'), practice: '4.E', level: 'analyze' });
    var ivTex = I.point != null ? 'x = ' + a + '\\text{ only}' : I.lo === '-inf' ? '(-\\infty, \\infty)' : (I.loIn ? '[' : '(') + (fam === 'sq' && !Number.isInteger(Rr) ? (a ? a + ' - \\sqrt{' + k + '}' : '-\\sqrt{' + k + '}') : tn(a - Rr)) + ', ' + (fam === 'sq' && !Number.isInteger(Rr) ? (a ? a + ' + \\sqrt{' + k + '}' : '\\sqrt{' + k + '}') : tn(a + Rr)) + (I.hiIn ? ']' : ')');
    sol.push('The interval of convergence is $' + ivTex + '$.');
    return { ctx: ctx.id, topic: ctx.topic, type: 'interval', tex: Stex,
      text: H('<p>Find the interval of convergence of the power series $' + Stex + '$.</p>'),
      steps: steps, solution: sol.map(H),
      fig: { kind: 'interval', prm: prm, center: a, R: fam === 'fact' ? Infinity : fam === 'nfact' ? 0 : Rr, loIn: !!I.loIn, hiIn: !!I.hiIn, ivTex: ivTex },
      chk: { fam: 'interval', prm: prm, n0: n0, ends: ends }, codes: codes };
  }

  /* The term a_n of a test-kind or absolute problem from its givens, for the page's
     partial-sums figure (the validator has its own). */
  function termOf(fig){
    var P = fig.prm || {};
    if(fig.kind === 'abs'){
      var s = function(n){ return fig.sgn === '(-1)^n' ? (n % 2 ? -1 : 1) : (n % 2 ? 1 : -1); }, b = {
        p: function(n){ return (P.k || 1) * Math.pow(n, -P.p); }, geo: function(n){ return (P.j || 1) * Math.pow(P.k, -n); }, fact: function(n){ return Math.pow(P.c || 1, n) / fact(n); },
        lin: function(n){ return 1 / (P.a * n + P.c); }, nth: function(n){ return n / (n + P.k); } }[P.b];
      return function(n){ return s(n) * b(n); };
    }
    switch(fig.fam){
      case 'nth': return P.v === 2 ? function(n){ return Math.pow(1 + P.k / n, n); } : P.v ? function(n){ return n * n / (P.c * n * n + P.d); } : function(n){ return (P.a * n + P.b) / (P.c * n + P.d); };
      case 'integral': return [function(n){ return P.k / (n * Math.pow(Math.log(n), P.q)); }, function(n){ return P.k * n / (n * n + P.c); }, function(n){ return P.k / (n * n + P.c * P.c); }, function(n){ return P.k * Math.log(n) / (n * n); }, function(n){ return P.k * Math.log(n) / n; }][P.v || 0];
      case 'direct': return P.v === 2 ? function(n){ var t = Math[P.trig](n); return t * t / Math.pow(P.p, n); } : function(n){ return (P.k + Math[P.trig](n)) / Math.pow(n, P.p); };
      case 'limit': return [function(n){ return (P.a * n + P.b) / (P.c * n * n * n + P.d); }, function(n){ return (P.a * n * n + P.b) / (P.c * n * n * n + P.d); }, function(n){ return 1 / Math.sqrt(P.c * n * n + P.d); }, function(n){ return P.a * n / Math.sqrt(P.c * Math.pow(n, 5) + P.d); }][P.v];
      case 'alt': return [function(n){ return (n % 2 ? 1 : -1) * P.k / Math.pow(n, P.p); }, function(n){ return (n % 2 ? -1 : 1) * P.k / Math.log(n); }, function(n){ return (n % 2 ? 1 : -1) * n / (n * n + P.k); }, function(n){ return (n % 2 ? -1 : 1) / (P.a * n + P.b); }, function(n){ return (n % 2 ? 1 : -1) / (Math.sqrt(n) + P.c); }, function(n){ return (n % 2 ? -1 : 1) * (P.k || 1) * Math.log(n) / n; }][P.v];
      case 'ratio': return [function(n){ return (P.k || 1) * Math.pow(P.c, n) / fact(n); }, function(n){ return Math.pow(n, P.k) / Math.pow(P.c, n); }, function(n){ return Math.pow(P.c || 1, n) * fact(n) * fact(n) / fact(2 * n); }, function(n){ return fact(n) / Math.pow(n, n); }, function(n){ return Math.pow(P.c / P.d, n) / (n * n); }, function(n){ return fact(2 * n) / (fact(n) * fact(n) * Math.pow(P.c, n)); }, function(n){ return Math.pow(P.a, n) * fact(n) / Math.pow(n, n); }][P.v];
    }
    return null;
  }

  var GEN = { partial: genPartial, sum: genSum, test: genTest, absolute: genAbsolute, interval: genInterval };
  function generate(r, ctx, type){
    var kind = type || ctx.kind || 'test';
    if(!GEN[kind]) throw new Error('seriesLab.generate: no problem kind "' + kind + '"');
    return GEN[kind](r, ctx);
  }

  M.register('seriesLab', {
    TESTS: TESTS, GALLERY: GALLERY, POWER: POWER, galleryById: galleryById, powerById: powerById, partial: partial, powerAt: powerAt, geoSum: geoSum,
    generate: generate, partialS: partialS, KINDS: Object.keys(GEN), FAMS: Object.keys(FAMS), FAM_TOPIC: FAM_TOPIC, termOf: termOf, fact: fact, tn: tn, dn: dn, dec: dec
  });
})(typeof window !== 'undefined' ? window : globalThis);
