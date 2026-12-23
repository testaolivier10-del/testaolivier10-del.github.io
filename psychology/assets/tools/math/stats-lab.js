/* Stats lab model: ApPsychMath.statsLab (docs/appsych-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (docs/appsych-briefs/t3.md): no other tool edits this
   file, and this tool edits no shared file. Pure functions, no DOM, so the
   validator (scripts/lib/appsych-tool-checks/stats-lab.mjs) and the test
   (scripts/test/appsych-tool-stats-lab.test.mjs) run exactly this code.

   Every number a student sees comes from ApPsychStats (psy-stats.js) through
   a recipe { fn, args }: z scores, percentile ranks, the 68-95-99.7 shares,
   mean, median, mode, range, standard deviation and Pearson's r. The model
   only chooses the data (seeded, so a drill is reproducible).

     SCALES                 the explore scales (mean, SD) for the normal curve
     SETS                   the explore data sets for center and spread
     PAIRS                  the explore variable pairs for correlation
     pdf(x, mean, sd)       the normal curve's height (drawing only)
     normalAt(x, mean, sd)  { z, pct, whole, rule }: z, the exact percentile
                            (normal CDF), and, at a whole SD from -3 to 3, the
                            68-95-99.7 rule's percent below
     center(data)           { mean, median, mode, modes, range, sd, n, sum }
     corrPoints(r, n, seed, pair)
                            n points whose Pearson r is close to r (the shown r
                            is always recomputed from the rounded points)
     generate(rng, ctx, type) -> { ctx, topic, type, text, steps, solution,
                            given, figure } for the drills:
       rule      a score at a whole SD: its z, its percentile by the rule, and
                 what a percentile rank means
       between   the share between two whole-SD scores
       zcompare  two tests, two z scores: which is the better relative standing
       center    mean, median and range of a small data set by hand
       outlier   add an outlier: the new mean, the better center, the skew
       scatter   read r from a scatterplot, then correlation is not causation */
(function(G){
  'use strict';
  var M = G.ApPsychMath;
  if(!M) return;
  function S(){ return M.Stats(); }
  function E(fn, args){ return S().evaluate({ fn: fn, args: args }); }

  var SCALES = [
    { k: 'iq', name: 'Intelligence test', noun: 'score', mean: 100, sd: 15, min: 40, max: 160 },
    { k: 'entrance', name: 'College entrance test', noun: 'score', mean: 500, sd: 100, min: 150, max: 850 },
    { k: 'memory', name: 'Memory test (words recalled)', noun: 'words', mean: 40, sd: 6, min: 19, max: 61 }
  ];
  var SETS = [
    { k: 'texts', name: 'Texts sent in one hour', unit: 'texts', short: 'texts', values: [3, 4, 4, 5, 6, 6, 6, 8, 9], move: 7, lo: 0, hi: 30 },
    { k: 'sleep', name: 'Minutes to fall asleep', unit: 'min', short: 'minutes', values: [8, 10, 12, 12, 15, 15, 15, 18, 20], move: 14, lo: 0, hi: 50 },
    { k: 'recall', name: 'Words recalled (out of 20)', unit: 'words', short: 'words', values: [6, 8, 9, 10, 11, 11, 12, 13, 14], move: 11, lo: 0, hi: 20 }
  ];
  var PAIRS = [
    { k: 'study', x: 'Hours studied', y: 'Test score', xs: [1, 10], ys: [50, 100], xd: 0, yd: 0 },
    { k: 'screens', x: 'Screen time before bed (min)', y: 'Hours of sleep', xs: [0, 120], ys: [5, 9], xd: 0, yd: 1 },
    { k: 'shoe', x: 'Shoe size', y: 'Memory test score', xs: [6, 13], ys: [20, 40], xd: 1, yd: 0 }
  ];

  function pdf(x, mu, sd){ var z = (x - mu) / sd; return Math.exp(-z * z / 2) / (sd * Math.sqrt(2 * Math.PI)); }
  function isWhole(z){ return Math.abs(z - Math.round(z)) < 1e-9 && Math.abs(z) <= 3; }
  function normalAt(x, mu, sd){
    var z = E('z', [x, mu, sd]), whole = isWhole(z);
    return { z: z, pct: E('percentile', [x, mu, sd]), whole: whole, rule: whole ? E('percentileRule', [Math.round(z)]) : null };
  }
  function center(d){
    return { n: d.length, sum: E('sum', [d]), mean: E('mean', [d]), median: E('median', [d]), mode: E('mode', [d]), modes: S().modes(d),
      range: E('range', [d]), sd: E('sd', [d]), min: E('min', d), max: E('max', d) };
  }
  /* Points with a chosen correlation: x spread evenly (jittered), y built from
     the standardized x and a residual made orthogonal to it, so before
     rounding r is exactly the target; rounding moves it a little, and the
     page always shows ApPsychStats.r of the points it draws. */
  function corrPoints(target, n, seed, pair){
    var r = M.rng(seed || 1), p = pair || PAIRS[0];
    var xs = M.repeat(n, function(i){ return p.xs[0] + (p.xs[1] - p.xs[0]) * (i + 0.15 + 0.7 * r()) / n; });
    var e = M.repeat(n, function(){ return M.normal(r); });
    var mx = mean(xs), sx = Math.sqrt(xs.reduce(function(a, x){ return a + (x - mx) * (x - mx); }, 0) / n);
    var zx = xs.map(function(x){ return (x - mx) / sx; });
    var me = mean(e), ec = e.map(function(v){ return v - me; });
    var b = dot(ec, zx) / n; ec = ec.map(function(v, i){ return v - b * zx[i]; });
    var se = Math.sqrt(dot(ec, ec) / n) || 1, ze = ec.map(function(v){ return v / se; });
    var t = Math.max(-1, Math.min(1, target)), q = Math.sqrt(Math.max(0, 1 - t * t));
    var ymid = (p.ys[0] + p.ys[1]) / 2, ysd = (p.ys[1] - p.ys[0]) / 5.2;
    return xs.map(function(x, i){
      var y = ymid + ysd * (t * zx[i] + q * ze[i]);
      y = Math.max(p.ys[0], Math.min(p.ys[1], y));
      return [M.round(x, p.xd), M.round(y, p.yd)];
    });
  }
  function mean(a){ return a.reduce(function(s, v){ return s + v; }, 0) / a.length; }
  function dot(a, b){ var s = 0; for(var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }

  /* ----------------------------------------------------------- drills */
  // Practice skills (docs/appsych-ced-map.json): 3.B calculate and interpret
  // central tendency, variation and percentile rank; 3.A read a figure; 2.C
  // correlation direction and third variables.
  var SK = { z: '3.B', z1: '3.B', z2: '3.B', za: '3.B', zb: '3.B', below: '3.B', pct: '3.B', mean: '3.B', median: '3.B', range: '3.B', newmean: '3.B',
    meaning: '3.B', better: '3.B', center: '3.B', skew: '3.A', r: '3.A', words: '2.C', cause: '2.C' };
  function step(key, label, o){ var s = { key: key, label: label, practice: SK[key] || '3.B' }; for(var k in o) s[k] = o[k]; return s; }
  function num(key, label, answer, d, o){
    o = o || {};
    var abs = Math.max(o.abs || 0, 0.6 * Math.pow(10, -d));
    return step(key, label, { kind: 'num', d: d, unit: o.unit, hint: o.hint, cell: M.cell(answer, 1e-6, o.mistakes || [], abs) });
  }
  // The first option is the key; the page shuffles.
  function choice(key, label, opts){
    return step(key, label, { kind: 'choice', options: opts.map(function(x){ return x[0]; }), why: opts.map(function(x){ return x[1]; }), correct: 0 });
  }
  function f(x, d){ return M.minus(M.fixed(x, d == null ? 1 : d)); }
  function g(x){ return M.minus(String(M.round(x, 2))); }
  function sgn(z){ return (z > 0 ? '+' : z < 0 ? '−' : '') + String(Math.abs(M.round(z, 2))); }
  function ord(n){ n = Math.round(n); var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  /* a context may list several [mean, SD] scales (tools v2 depth pass), so the same kind gives new numbers */
  function scaleOf(q, c){ return { mean: q[0], sd: q[1], unitWord: (c.scale && c.scale.unitWord) || c.unitWord || 'points' }; }
  function genRule(r, c){
    var sc = c.scales ? scaleOf(r.pick(c.scales), c) : c.scale, k = r.pick(c.marks || [-3, -2, -1, 1, 2, 3]), x = E('fromZ', [k, sc.mean, sc.sd]);
    var z = E('z', [x, sc.mean, sc.sd]), below = E('percentileRule', [k]), mid = E('rulePct', [-Math.abs(k), Math.abs(k)]);
    var person = r.pick(c.people || ['Ava', 'Jordan', 'Mateo', 'Priya', 'Sam']);
    var text = '<p>' + c.lead + ' Scores are normally distributed with a mean of ' + sc.mean + ' and a standard deviation of ' + sc.sd + '. ' + person + ' scores ' + x + '.</p>';
    var oneSide = E('rulePct', k > 0 ? [0, k] : [k, 0]), exact = M.round(E('percentile', [x, sc.mean, sc.sd]), 1);
    var steps = [
      num('z', 'What is ' + person + '’s z score?', z, 1, { hint: 'z = (score − mean) ÷ standard deviation.', mistakes: [
        { value: E('sub', [x, sc.mean]), why: 'That is the distance from the mean in ' + (sc.unitWord || 'points') + '. Divide it by the standard deviation, ' + sc.sd + '.' }] }),
      num('below', 'By the 68-95-99.7 rule, what percent of test takers scored below ' + x + '?', below, 2, { unit: '%', hint: 'Add the bands to the left of the score: 0.15, 2.35, 13.5, 34 (and the same on the right).', mistakes: [
        { value: mid, why: mid + '% is the share within ' + Math.abs(k) + ' SD on both sides of the mean. The question asks for everything below this one score.' },
        { value: oneSide, why: oneSide + '% is only the part between the mean and the score. ' + (k > 0 ? 'Add the 50% below the mean.' : 'The percent below a low score is what is left in the tail.') },
        { value: E('sub', [100, below]), why: 'That is the percent who scored above ' + x + '. Below means to the left of the score.' }] }),
      choice('meaning', 'Which statement about ' + person + '’s score is correct?', [
        ['About ' + g(below) + '% of test takers scored lower than ' + person + '.', 'A percentile rank is the percent of scores below this one.'],
        [person + ' answered about ' + g(below) + '% of the questions correctly.', 'A percentile rank is not a percent correct. It compares ' + person + ' with the other test takers.'],
        ['About ' + g(below) + '% of test takers scored higher than ' + person + '.', 'Reversed: ' + g(below) + '% is the share below the score; ' + g(E('sub', [100, below])) + '% scored higher.'],
        [person + ' scored ' + Math.abs(k) + '% ' + (k > 0 ? 'above' : 'below') + ' the mean.', 'A z score counts standard deviations, not percent: ' + person + ' is ' + Math.abs(k) + ' SD ' + (k > 0 ? 'above' : 'below') + ' the mean.']
      ])
    ];
    var sol = [
      'z = (' + x + ' − ' + sc.mean + ') ÷ ' + sc.sd + ' = ' + sgn(z) + '.',
      'Below z = ' + sgn(k) + ' by the rule: ' + ruleSum(k) + ' = ' + g(below) + '%.',
      // F7: the percentile itself comes from the normal table, not the rule (z = −2: 2.28%, the 2nd percentile).
      'From a z table, about ' + g(exact) + '% of scores are lower, so ' + person + ' is at about the ' + ord(Math.max(1, Math.min(99, exact))) + ' percentile (the rule\u2019s ' + g(below) + '% is a close estimate).'
    ];
    return { ctx: c.id, topic: c.topic, type: 'rule', text: text, steps: steps, solution: sol,
      given: { mean: sc.mean, sd: sc.sd, x: x }, figure: { kind: 'normal', mean: sc.mean, sd: sc.sd, marks: [x], region: { from: null, to: x }, show: 'below' } };
  }
  /* "0.15 + 2.35 + 13.5" for the bands below a whole-SD mark. */
  function ruleSum(k){
    var B = S().BAND, parts = [];
    if(k >= 0){ parts.push('50'); for(var i = 0; i < k; i++) parts.push(String(B[i])); }
    else for(var t = B.length - 1; t >= -k; t--) parts.push(String(B[t]));
    return parts.join(' + ');
  }
  function genBetween(r, c){
    var sc = c.scales ? scaleOf(r.pick(c.scales), c) : c.scale, pairs = [[-1, 1], [-2, 2], [0, 1], [-1, 0], [1, 2], [-2, -1], [0, 2], [-2, 1], [-1, 2], [-3, 3], [2, 3], [-3, -2], [0, 3]], pr = r.pick(c.betweens || pairs);
    var a = E('fromZ', [pr[0], sc.mean, sc.sd]), b = E('fromZ', [pr[1], sc.mean, sc.sd]), pct = E('rulePct', [pr[0], pr[1]]);
    var za = E('z', [a, sc.mean, sc.sd]), zb = E('z', [b, sc.mean, sc.sd]);
    var text = '<p>' + c.lead + ' Scores are normally distributed with a mean of ' + sc.mean + ' and a standard deviation of ' + sc.sd + '.</p><p>What percent of test takers score between ' + a + ' and ' + b + '?</p>';
    var ms = [{ value: E('percentileRule', [pr[1]]), why: 'That is everything below ' + b + '. Take away the part below ' + a + '.' }];
    // Symmetric marks: the other famous share (68 for 95) means the wrong marks were read.
    if(pr[0] === -pr[1] && pr[1] <= 2){ var o = 3 - pr[1]; ms.push({ value: E('rulePct', [-o, o]), why: 'That is the share within ' + o + ' SD. ' + a + ' and ' + b + ' are ' + pr[1] + ' SD from the mean.' }); }
    if(pr[0] < 0 && pr[1] > 0) ms.push({ value: E('rulePct', [0, pr[1]]), why: 'That is only the part from the mean up to ' + b + '. Add the part from ' + a + ' up to the mean.' });
    var steps = [
      num('za', 'What is the z score of ' + a + '?', za, 1, { hint: 'z = (score − mean) ÷ SD.' }),
      num('zb', 'What is the z score of ' + b + '?', zb, 1, { hint: 'z = (score − mean) ÷ SD.' }),
      num('pct', 'By the 68-95-99.7 rule, what percent score between ' + a + ' and ' + b + '?', pct, 2, { unit: '%', hint: 'Add the bands between the two marks: 34 next to the mean, then 13.5, then 2.35.', mistakes: ms })
    ];
    var sol = [
      'z for ' + a + ' = (' + a + ' − ' + sc.mean + ') ÷ ' + sc.sd + ' = ' + sgn(za) + '; z for ' + b + ' = ' + sgn(zb) + '.',
      'Between z = ' + sgn(pr[0]) + ' and z = ' + sgn(pr[1]) + ': ' + bandList(pr[0], pr[1]) + ' = ' + g(pct) + '%.'
    ];
    return { ctx: c.id, topic: c.topic, type: 'between', text: text, steps: steps, solution: sol,
      given: { mean: sc.mean, sd: sc.sd, a: a, b: b }, figure: { kind: 'normal', mean: sc.mean, sd: sc.sd, marks: [a, b], region: { from: a, to: b }, show: 'between' } };
  }
  function bandList(lo, hi){
    var B = S().BAND, out = [];
    for(var k = lo; k < hi; k++){ var idx = k >= 0 ? k : -k - 1; out.push(String(B[idx])); }
    return out.join(' + ');
  }
  function genZcompare(r, c){
    var t = c.tests, zs = [-1, -0.5, 0.5, 1, 1.5, 2], z1 = r.pick(zs), z2 = r.pick(zs.filter(function(v){ return v !== z1; }));
    var x1 = E('fromZ', [z1, t[0].mean, t[0].sd]), x2 = E('fromZ', [z2, t[1].mean, t[1].sd]);
    var person = r.pick(c.people || ['Leo', 'Nia', 'Omar', 'Rosa']);
    var hi = z1 > z2 ? 0 : 1, raw = x1 > x2 ? 0 : x1 < x2 ? 1 : -1;
    var text = '<p>' + c.lead + ' On the ' + t[0].name + ' (mean ' + t[0].mean + ', standard deviation ' + t[0].sd + ') ' + person + ' scored ' + x1 + '. On the ' + t[1].name + ' (mean ' + t[1].mean + ', standard deviation ' + t[1].sd + ') ' + person + ' scored ' + x2 + '. Both sets of scores are normally distributed.</p>';
    var A = t[hi].name, B = t[1 - hi].name;
    var steps = [
      num('z1', 'What is ' + person + '’s z score on the ' + t[0].name + '?', E('z', [x1, t[0].mean, t[0].sd]), 2, { hint: 'z = (score − mean) ÷ SD.', mistakes: [{ value: E('sub', [x1, t[0].mean]), why: 'Divide the distance from the mean by the standard deviation, ' + t[0].sd + '.' }] }),
      num('z2', 'What is ' + person + '’s z score on the ' + t[1].name + '?', E('z', [x2, t[1].mean, t[1].sd]), 2, { hint: 'z = (score − mean) ÷ SD.', mistakes: [{ value: E('sub', [x2, t[1].mean]), why: 'Divide the distance from the mean by the standard deviation, ' + t[1].sd + '.' }] }),
      choice('better', 'Compared with the other students, on which test did ' + person + ' do better?', [
        ['The ' + A + ', because the z score is higher there.', 'A z score puts both tests on one scale: standard deviations from each test’s own mean.'],
        ['The ' + B + ', because the z score is higher there.', 'Compare the two z scores again: ' + sgn(hi ? z2 : z1) + ' on the ' + A + ' and ' + sgn(hi ? z1 : z2) + ' on the ' + B + '.'],
        [raw === hi || raw === -1 ? 'They are the same, because the raw scores cannot be compared.' : 'The ' + B + ', because the raw score is higher there.', raw === hi || raw === -1 ? 'They can be compared: convert each score to a z score.' : 'A raw score depends on the test’s mean and spread. Compare z scores, not raw scores.'],
        ['Neither: z scores need equal means.', 'z scores exist exactly so that tests with different means and spreads can be compared.']
      ])
    ];
    var sol = [
      t[0].name + ': z = (' + x1 + ' − ' + t[0].mean + ') ÷ ' + t[0].sd + ' = ' + sgn(z1) + '.',
      t[1].name + ': z = (' + x2 + ' − ' + t[1].mean + ') ÷ ' + t[1].sd + ' = ' + sgn(z2) + '.',
      'Higher z on the ' + A + ', so ' + person + ' stood out more there, whatever the raw scores.'
    ];
    return { ctx: c.id, topic: c.topic, type: 'zcompare', text: text, steps: steps, solution: sol,
      given: { tests: [{ mean: t[0].mean, sd: t[0].sd, x: x1, name: t[0].name }, { mean: t[1].mean, sd: t[1].sd, x: x2, name: t[1].name }] },
      figure: { kind: 'normal2', tests: [{ mean: t[0].mean, sd: t[0].sd, x: x1, name: t[0].name }, { mean: t[1].mean, sd: t[1].sd, x: x2, name: t[1].name }] } };
  }
  /* A small data set of whole numbers whose mean has at most one decimal
     (worked by hand). */
  function dataSet(r, c, n){
    for(var guard = 0; guard < 200; guard++){
      var d = M.repeat(n, function(){ return r.int(c.lo, c.hi); });
      var s = d.reduce(function(a, v){ return a + v; }, 0);
      if((s * 10) % n === 0 && S().modes(d).length === 1 && E('range', [d]) > 0) return d;
    }
    return M.repeat(n, function(i){ return c.lo + i; });
  }
  function genCenter(r, c){
    var n = r.pick(c.ns || [5, 6, 7]), d = dataSet(r, c, n), st = center(d), sorted = d.slice().sort(function(a, b){ return a - b; });
    var text = '<p>' + c.lead + ' The ' + n + ' values (' + c.unit + ') are:</p><p class="sl-data">' + d.join(', ') + '</p>';
    var unsortedMid = n % 2 ? d[(n - 1) / 2] : (d[n / 2 - 1] + d[n / 2]) / 2;
    var steps = [
      num('mean', 'What is the mean?', st.mean, 1, { unit: c.unit, hint: 'Add the values, then divide by how many there are (' + n + ').', mistakes: [
        { value: st.sum, why: 'That is the sum. Divide it by ' + n + ', the number of values.' },
        { value: st.median, why: 'That is the median (the middle value). The mean is the sum divided by ' + n + '.' }] }),
      num('median', 'What is the median?', st.median, 1, { unit: c.unit, hint: n % 2 ? 'Put the values in order and take the middle one.' : 'Put the values in order; with an even count, take the mean of the two middle values.', mistakes: [
        { value: unsortedMid, why: 'That is the middle of the list as written. Put the values in order first: ' + sorted.join(', ') + '.' },
        { value: st.mean, why: 'That is the mean. The median is the middle value once the values are in order.' }] }),
      num('range', 'What is the range?', st.range, 1, { unit: c.unit, hint: 'Highest value minus lowest value.', mistakes: [
        { value: st.max, why: 'That is the highest value. The range is the highest minus the lowest, ' + st.max + ' − ' + st.min + '.' }] })
    ];
    var sol = [
      'Mean = (' + d.join(' + ') + ') ÷ ' + n + ' = ' + st.sum + ' ÷ ' + n + ' = ' + f(st.mean) + '.',
      'In order: ' + sorted.join(', ') + '. Median = ' + (n % 2 ? 'the middle value, ' + f(st.median) : '(' + sorted[n / 2 - 1] + ' + ' + sorted[n / 2] + ') ÷ 2 = ' + f(st.median)) + '.',
      'Range = ' + st.max + ' − ' + st.min + ' = ' + st.range + '.'
    ];
    return { ctx: c.id, topic: c.topic, type: 'center', text: text, steps: steps, solution: sol,
      given: { data: d }, figure: { kind: 'dots', data: d, unit: c.unit } };
  }
  function genOutlier(r, c){
    var hiSide = c.side ? c.side > 0 : r() < 0.5, moved = r() < 0.45, n, d, before, base, out, d2, after;
    // Data and an outlier that make the new mean one decimal, move the mean
    // more than the median, and leave the mean on the outlier's side.
    for(var tries = 0; tries < 400; tries++){
      n = r.pick([5, 6, 7]); d = dataSet(r, c, n); before = center(d); base = before.sum;
      var far = c.far || [15, 30];
      out = hiSide ? before.max + r.int(far[0], far[1]) : before.min - r.int(far[0], far[1]);
      if(out < (c.floor != null ? c.floor : 0) || ((base + out) * 10) % (n + 1) !== 0) continue;
      d2 = d.concat([out]); after = center(d2);
      if(Math.abs(after.mean - before.mean) > Math.abs(after.median - before.median) + 1 && (hiSide ? after.mean > after.median : after.mean < after.median)) break;
    }
    var text = '<p>' + c.lead + ' The first ' + n + ' values (' + c.unit + ') are ' + d.join(', ') + ', with a mean of ' + f(before.mean) + ' and a median of ' + f(before.median) + '. One more person is added: ' + out + '.</p>';
    var skewWord = hiSide ? 'positively skewed (a tail to the right)' : 'negatively skewed (a tail to the left)';
    var steps = [
      num('newmean', 'What is the new mean of all ' + (n + 1) + ' values?', after.mean, 1, { unit: c.unit, hint: 'New sum ÷ ' + (n + 1) + '.', mistakes: [
        { value: E('div', [E('sum', [d2]), n]), why: 'Divide by ' + (n + 1) + ': there are now ' + (n + 1) + ' values.' },
        { value: E('mean', [[before.mean, out]]), why: 'Averaging the old mean with the new value treats one person like ' + n + '. Add all ' + (n + 1) + ' values and divide by ' + (n + 1) + '.' }] }),
      moved ? choice('center', 'Which measure of center moved more when the new value was added?', [
        ['The mean, which moved from ' + f(before.mean) + ' to ' + f(after.mean), 'The mean uses every value, so one extreme value pulls it toward the tail; the median moved only from ' + f(before.median) + ' to ' + f(after.median) + '.'],
        ['The median, which moved from ' + f(before.median) + ' to ' + f(after.median), 'The median moved less: only from ' + f(before.median) + ' to ' + f(after.median) + ', while the mean moved from ' + f(before.mean) + ' to ' + f(after.mean) + '.'],
        ['The range, which grew to ' + after.range, 'The range measures spread, not center.'],
        ['Neither: one value cannot move the center', 'One extreme value moved the mean from ' + f(before.mean) + ' to ' + f(after.mean) + '.']
      ]) : choice('center', 'Which measure best describes the typical value now?', [
        ['The median, ' + f(after.median) + ', because one extreme value barely moves it.', 'The mean moved from ' + f(before.mean) + ' to ' + f(after.mean) + '; the median only from ' + f(before.median) + ' to ' + f(after.median) + '. With an outlier, report the median.'],
        ['The mean, ' + f(after.mean) + ', because it uses every value in the data set.', 'Using every value is why one outlier pulls the mean ' + (hiSide ? 'up' : 'down') + '. The median resists it.'],
        ['The range, ' + after.range + ', because it shows how spread out the values are.', 'The range is a measure of variation, not of the typical value. It also grows with one outlier.'],
        ['The mode, because it is always the best measure.', 'The mode is the most frequent value. It can describe the typical value, but here the median is the robust choice.']
      ]),
      choice('skew', 'With the new value, how is the distribution shaped?', [
        [cap(skewWord) + ': the mean is ' + (hiSide ? 'above' : 'below') + ' the median.', 'The outlier pulls the mean toward the tail, so the mean sits on the tail’s side of the median.'],
        [cap(hiSide ? 'negatively skewed (a tail to the left)' : 'positively skewed (a tail to the right)') + ': the mean is ' + (hiSide ? 'above' : 'below') + ' the median.', 'A skew is named for its tail. The extreme value is ' + (hiSide ? 'high' : 'low') + ', so the tail points ' + (hiSide ? 'right: positive' : 'left: negative') + '.'],
        ['Normal and symmetric: the mean equals the median, and both sides match.', 'In a symmetric distribution they match. Here the mean (' + f(after.mean) + ') and median (' + f(after.median) + ') differ.'],
        ['Bimodal: there are two modes.', 'Bimodal means two peaks. One extreme value makes a tail, not a second peak.']
      ])
    ];
    var sol = [
      'New sum = ' + base + ' + ' + out + ' = ' + after.sum + '. New mean = ' + after.sum + ' ÷ ' + (n + 1) + ' = ' + f(after.mean) + '.',
      'The median moves only from ' + f(before.median) + ' to ' + f(after.median) + ': the median resists outliers, the mean does not.',
      'The mean is pulled toward the ' + (hiSide ? 'high' : 'low') + ' value, so the distribution is ' + skewWord + '.'
    ];
    return { ctx: c.id, topic: c.topic, type: 'outlier', text: text, steps: steps, solution: sol,
      given: { data: d, out: out, high: hiSide, moved: moved }, figure: { kind: 'dots', data: d2, mark: d2.length - 1, unit: c.unit } };
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  var R_CHOICES = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9];
  function genScatter(r, c){
    var pair = c.pair, signs = c.signs || [1, -1], sign = r.pick(signs), mag = r.pick(c.mags || [0.3, 0.6, 0.9]);
    var target = sign === 0 ? 0 : sign * mag, pts = null, rr = 0;
    for(var k = 0; k < 40; k++){
      var cand = corrPoints(target, c.n || 14, r.int(1, 99999), pair), v = E('r', [cand]);
      if(Math.abs(v - target) <= 0.06){ pts = cand; rr = v; break; }
    }
    if(!pts){ pts = corrPoints(target, c.n || 14, 7, pair); rr = E('r', [pts]); target = nearest(rr); }
    // Always the sign slip (-r), then two that differ clearly in strength or sign.
    var rest = R_CHOICES.filter(function(v){ return Math.abs(v - target) >= 0.55 && Math.abs(v + target) > 1e-9; });
    var others = target === 0 ? M.shuffle(r, rest).slice(0, 3) : [-target].concat(M.shuffle(r, rest).slice(0, 2));
    var desc = S().describe(target), sTr = S().strength(target);
    var text = '<p>' + c.lead + ' The scatterplot shows ' + pts.length + ' ' + (c.who || 'students') + ' (invented data for practice).</p>';
    var steps = [
      choice('r', 'Which correlation coefficient best fits the scatterplot?', [['r = ' + g(target), rWhy(target)]].concat(others.map(function(v){ return ['r = ' + g(v), rSlip(v, target)]; }))),
      choice('words', 'Which description fits?', wordOpts(target)),
      causeStep(r, c, sTr, target)
    ];
    var sol = [
      (target === 0 ? 'The points show no rising or falling pattern' : 'The points ' + (target > 0 ? 'rise' : 'fall') + ' to the right and lie ' + (Math.abs(target) >= 0.7 ? 'close to' : Math.abs(target) >= 0.4 ? 'loosely around' : 'far from') + ' a line') + ': r ≈ ' + g(target) + ' (computed from these exact points: r = ' + g(M.round(rr, 2)) + ').',
      'That is ' + desc + ' (a rule of thumb: |r| of .7 or more strong, .4 to .7 moderate, .1 to .4 weak).',
      'Correlation is not causation. ' + c.thirdWhy
    ];
    return { ctx: c.id, topic: c.topic, type: 'scatter', text: text, steps: steps, solution: sol,
      given: { points: pts, target: target }, figure: { kind: 'scatter', points: pts, x: pair.x, y: pair.y, xs: pair.xs, ys: pair.ys } };
  }
  function nearest(v){ var best = R_CHOICES[0]; R_CHOICES.forEach(function(c){ if(Math.abs(c - v) < Math.abs(best - v)) best = c; }); return best; }
  function rWhy(t){
    if(t === 0) return 'No line fits: as x goes up, y does not go up or down.';
    return 'The points ' + (t > 0 ? 'rise' : 'fall') + ' to the right (' + (t > 0 ? 'positive' : 'negative') + ') and lie ' + (Math.abs(t) >= 0.7 ? 'close to a line (strong)' : Math.abs(t) >= 0.4 ? 'loosely around a line (moderate)' : 'far from any line (weak)') + '.';
  }
  function rSlip(v, t){
    if(t !== 0 && Math.abs(v + t) < 1e-9) return 'The size is right but the sign is not: the points ' + (t > 0 ? 'rise' : 'fall') + ' to the right, so r is ' + (t > 0 ? 'positive' : 'negative') + '.';
    if(v === 0) return 'r = 0 means no linear pattern. These points ' + (t > 0 ? 'rise' : 'fall') + ' to the right.';
    if(t === 0) return 'These points show no pattern, so r is near 0.';
    if((v > 0) !== (t > 0)) return 'The sign is wrong: the points ' + (t > 0 ? 'rise' : 'fall') + ' to the right.';
    return Math.abs(v) > Math.abs(t) ? 'Too strong: the points are more spread out than r = ' + g(v) + ' would make them.' : 'Too weak: the points lie closer to a line than r = ' + g(v) + '.';
  }
  function wordOpts(t){
    var d = S().describe(t), all = ['a strong positive correlation', 'a moderate positive correlation', 'a weak positive correlation', 'a strong negative correlation', 'a moderate negative correlation', 'a weak negative correlation', 'little or no correlation'];
    var key = [cap(d) + '.', (t === 0 ? 'r near 0: no linear relationship.' : 'The sign gives the direction; the size (|r| = ' + g(Math.abs(t)) + ') gives the strength.')];
    var near = all.filter(function(x){ return x !== d; });
    // Keep the confusions a student makes: the opposite sign, and a neighbor strength.
    var opp = t === 0 ? 'a weak positive correlation' : d.replace(t > 0 ? 'positive' : 'negative', t > 0 ? 'negative' : 'positive');
    var pick = [opp].concat(near.filter(function(x){ return x !== opp; }).filter(function(x){ return t !== 0 ? x.indexOf(t > 0 ? 'positive' : 'negative') > -1 || x === 'little or no correlation' : true; }).slice(0, 2));
    return [key].concat(pick.map(function(x){
      return [cap(x) + '.', x === 'little or no correlation' ? 'The points do follow a ' + (t > 0 ? 'rising' : 'falling') + ' line, so there is a correlation.' : x.indexOf(t > 0 ? 'negative' : 'positive') > -1 && t !== 0 ? 'Direction: the points ' + (t > 0 ? 'rise' : 'fall') + ' to the right, so the correlation is ' + (t > 0 ? 'positive' : 'negative') + '.' : 'Strength: |r| = ' + g(Math.abs(t)) + ' is ' + S().strength(t) + ' by the rule of thumb (.7 strong, .4 moderate, .1 weak).'];
    }));
  }

  /* --------------------------------------------- tools v2: Explore helpers (docs/tools-v2-appsych-stats-lab-brief.md) */
  // the inverse of the normal CDF (Acklam's rational approximation, error below 1.2e-9), for drawing quantiles
  function zOf(p){
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    var q, rr;
    if(p < 0.02425){ q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if(p > 1 - 0.02425){ q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; rr = q * q;
    return (((((a[0] * rr + a[1]) * rr + a[2]) * rr + a[3]) * rr + a[4]) * rr + a[5]) * q / (((((b[0] * rr + b[1]) * rr + b[2]) * rr + b[3]) * rr + b[4]) * rr + 1);
  }
  /* n values from a family that runs from a long left tail (s = -1) through the normal curve (s = 0) to a long right
     tail (s = 1): each value is mu + sc * y(z) at evenly spaced quantiles, y = (e^(az) - 1) / a with a = 0.9 s (a
     monotone stretch, so the order of people never changes), rounded to a multiple of w. jit (0..1 per value) moves
     each quantile inside its slot, for drills. */
  function skewValues(s, n, mu, sc, w, jit){
    var a = 0.9 * s, out = [];
    for(var i = 0; i < n; i++){
      var z = zOf((i + (jit ? 0.2 + 0.6 * jit[i] : 0.5)) / n), y = Math.abs(a) < 1e-6 ? z : (Math.exp(a * z) - 1) / a;
      out.push(Math.round((mu + sc * y) / w) * w);
    }
    return out.sort(function(x, q){ return x - q; });
  }
  function tokens(N){ return M.repeat(N, function(i){ return zOf((i + 0.5) / N); }); }
  function modeInfo(d){ var m = S().modes(d), cnt = {}; d.forEach(function(v){ cnt[v] = (cnt[v] || 0) + 1; }); var top = Math.max.apply(null, Object.keys(cnt).map(function(k){ return cnt[k]; })); return { modes: top > 1 ? m : [], top: top }; }
  /* Points whose Pearson r is exactly t (no rounding, no clamping), moving smoothly as t changes. */
  function corrRaw(t, n, seed, pair){
    var r = M.rng(seed || 1), p = pair || PAIRS[0];
    var xs = M.repeat(n, function(i){ return p.xs[0] + (p.xs[1] - p.xs[0]) * (i + 0.15 + 0.7 * r()) / n; });
    var e = M.repeat(n, function(){ return M.normal(r); });
    var mx = mean(xs), sx = Math.sqrt(xs.reduce(function(a, x){ return a + (x - mx) * (x - mx); }, 0) / n);
    var zx = xs.map(function(x){ return (x - mx) / sx; });
    var me = mean(e), ec = e.map(function(v){ return v - me; });
    var bb = dot(ec, zx) / n; ec = ec.map(function(v, i){ return v - bb * zx[i]; });
    var se = Math.sqrt(dot(ec, ec) / n) || 1, ze = ec.map(function(v){ return v / se; });
    var tt = Math.max(-1, Math.min(1, t)), q = Math.sqrt(Math.max(0, 1 - tt * tt)), ymid = (p.ys[0] + p.ys[1]) / 2, ysd = (p.ys[1] - p.ys[0]) / 7.5;
    return xs.map(function(x, i){ return [x, ymid + ysd * (tt * zx[i] + q * ze[i])]; });
  }
  /* Two groups of n people as standard scores (mean exactly 0, population SD exactly 1), from a fixed seed. */
  function sigGroups(n, seed){
    var r = M.rng(seed || 7);
    function one(){ var z = M.repeat(n, function(){ return M.normal(r); }), m = mean(z), sd = Math.sqrt(z.reduce(function(a, v){ return a + (v - m) * (v - m); }, 0) / n); return z.map(function(v){ return (v - m) / sd; }); }
    return { a: one(), b: one() };
  }
  /* The teaching model behind Significance: groups of n with SD sd; the difference of the means is compared with
     its standard error, and p is the two-sided normal tail (a close stand-in for the test a researcher would run). */
  function sigStats(diff, n, sd){ sd = sd || 10; var se = sd * Math.sqrt(2 / n), z = diff / se; return { se: se, z: z, p: 2 * (1 - S().cdf(Math.abs(z))), d: diff / sd }; }
  function dWord(d){ d = Math.abs(d); return d < 0.2 ? 'very small' : d < 0.5 ? 'small' : d < 0.8 ? 'medium' : 'large'; }
  var SIG_P = 0.05;

  /* --------------------------------------------- drills added for tools v2 */
  /* Correlation is not causation, asked three ways so the key is never one fixed sentence. */
  /* The third-variable variant runs only when r is clearly nonzero (|r| of .3 or more), and only with a third
     variable whose direction fits the sign: each entry of c.thirds is [text, why, dir], dir +1 when it raises both
     variables, -1 when it raises one and lowers the other, 0 when its wording fits either sign (review M5). The
     wrong options (c.notThird) are real variables of the people that touch one side only (review S12). */
  function thirdsFor(c, target){ var sg = target > 0 ? 1 : -1; return Math.abs(target) < 0.3 ? [] : (c.thirds || []).filter(function(t){ return !t[2] || t[2] === sg; }); }
  function causeStep(r, c, sTr, target){
    var v = r.pick(['claim', 'third', 'expt']), fits = thirdsFor(c, target);
    if(v === 'third' && fits.length && c.notThird){
      var th = r.pick(fits), all = M.shuffle(r, c.notThird), no = all.slice(0, 3);
      if(r() < 0.8 && !no.some(function(x){ return x[0].length >= th[0].length; })){ var lg = all.filter(function(x){ return x[0].length >= th[0].length; })[0]; if(lg) no[2] = lg; }
      return choice('cause', 'Which could be a third variable that explains this correlation?', [[th[0], th[1]]].concat(no));
    }
    if(v === 'expt' && c.expt){
      return choice('cause', 'Which study could show whether ' + c.exptOf + '?', [
        [c.expt, 'Only an experiment that manipulates one variable and randomly assigns people to conditions can show cause.'],
        ['Randomly select many more ' + c.who + ' from several places and measure both variables again.', 'Random selection gives a better sample, but measuring both variables is still a correlational study: it cannot show cause.'],
        ['Measure both variables again in the same ' + c.who + ' a full year later and compare.', 'Measuring the same variables again is still correlational; a third variable could explain both.'],
        ['Report r to three decimal places instead of two, so the value is more exact.', 'More decimals do not change what kind of study it is; a correlation cannot show cause.']
      ]);
    }
    return choice('cause', c.claim, [
      [c.right, c.rightWhy],
      [c.wrong, 'A correlation shows that two variables vary together, not that one causes the other. ' + c.thirdWhy],
      [sTr === 'none' ? 'Yes, if the researcher measured more ' + c.who + ' and found the same pattern.' : sTr === 'strong' ? 'Yes, because r is large, so the pattern is too strong to be a coincidence.' : 'Yes, because r is not zero, so one variable must be affecting the other.', 'Even a perfect correlation cannot show cause. Only an experiment, with the variable manipulated and people randomly assigned, can.'],
      ['No, because a correlation needs at least 100 people, and only then could it show a cause.', 'Sample size is not the problem. Cause cannot come from any correlational study, however large.']
    ]);
  }
  /* Two groups with the same mean and different spreads. */
  var DEV = { tight: [[-2, -1, 0, 0, 0, 1, 2], [-2, -1, -1, 0, 1, 1, 2], [-1, -1, 0, 0, 0, 1, 1], [-2, 0, 0, 0, 0, 1, 1], [-1, -1, -1, 0, 1, 1, 1], [-3, -1, 0, 0, 1, 1, 2]],
    wide: [[-8, -5, -2, 0, 3, 5, 7], [-7, -6, -1, 0, 2, 5, 7], [-9, -4, -2, 1, 3, 4, 7], [-6, -6, -3, 0, 3, 6, 6], [-8, -3, -3, 0, 2, 5, 7], [-7, -5, -2, 1, 2, 4, 7]] };
  var SDQ = {
    add5: { q: 'If every score in {g} rose by 5 {u}, the standard deviation of {g} would:', opts: [['Stay the same', 'Adding the same amount to every score moves the mean, not the distances from it.'], ['Rise by 5 {u}', 'The mean rises by 5, but each score\u2019s distance from the mean stays the same.'], ['Become 5 times larger', 'Adding a constant does not multiply anything; the spread is unchanged.'], ['Fall to zero', 'The scores are still spread out exactly as before.']] },
    outlier: { q: 'If the highest score in {g} were replaced by a much higher one, the standard deviation of {g} would:', opts: [['Increase', 'One score far from the mean adds a large distance, so the typical distance grows.'], ['Stay the same', 'The standard deviation uses every score, so a score moving far away changes it.'], ['Decrease', 'Moving a score away from the others spreads the data more, not less.'], ['Become zero', 'Zero means every score is identical; these scores are not.']] },
    same: { q: 'If every person in {g} had exactly the same score, the standard deviation of {g} would be:', opts: [['Zero', 'No score would differ from the mean, so there is no spread at all.'], ['Equal to that one score', 'The standard deviation measures spread, not the scores themselves.'], ['Equal to 1', 'With no differences at all, the spread is zero, not one.'], ['The same as now', 'Identical scores have no spread, so it would drop to zero.']] },
    meaning: { q: 'What does it tell you that {w} has the larger standard deviation?', opts: [['Its scores sit farther from its mean', 'The standard deviation is about how far scores typically sit from the mean.'], ['Its mean is higher than the other group\u2019s', 'The two groups have the same mean; the standard deviation is about spread, not level.'], ['It has more people in it', 'Both groups have the same number of people.'], ['Its middle score is higher', 'That would be the median; the standard deviation is about spread.']] }
  };
  function genSpread(r, c){
    var m = r.int(c.lo + 9, c.hi - 9), tight = r.pick(DEV.tight).map(function(v){ return m + v; }), wide = r.pick(DEV.wide).map(function(v){ return m + v; });
    var wideA = r() < 0.5, A = M.shuffle(r, wideA ? wide : tight), B = M.shuffle(r, wideA ? tight : wide), gA = c.groups[0], gB = c.groups[1];
    var sA = center(A), sB = center(B), wName = wideA ? gA : gB, tName = wideA ? gB : gA, v = r.pick(['add5', 'outlier', 'same', 'meaning']), Q = SDQ[v];
    var target = r.pick([gA, gB]), fillQ = function(t){ return t.replace(/\{g\}/g, target).replace(/\{u\}/g, c.unit).replace(/\{w\}/g, wName); };
    var text = '<p>' + c.lead + ' Each group has 7 ' + c.who + '.</p><p>' + cap(gA) + ' (' + c.unit + '): ' + A.join(', ') + '.<br>' + cap(gB) + ' (' + c.unit + '): ' + B.join(', ') + '.</p>';
    var steps = [
      num('rangeA', 'What is the range of ' + gA + '?', sA.range, 1, { unit: c.unit, hint: 'Highest value minus lowest value.', mistakes: [{ value: sA.max, why: 'That is the highest value. Subtract the lowest, ' + sA.min + '.' }] }),
      num('rangeB', 'What is the range of ' + gB + '?', sB.range, 1, { unit: c.unit, hint: 'Highest value minus lowest value.', mistakes: [{ value: sB.max, why: 'That is the highest value. Subtract the lowest, ' + sB.min + '.' }] }),
      choice('sd', 'Both groups have a mean of ' + m + '. Which has the larger standard deviation?', [
        [cap(wName) + ', whose scores are more spread out', 'Its scores run from ' + (wideA ? sA : sB).min + ' to ' + (wideA ? sA : sB).max + ', far from ' + m + ' on both sides.'],
        [cap(tName) + ', whose scores are less spread out', 'Bunched scores mean a small standard deviation; ' + tName + ' is the tighter group.'],
        ['Neither: equal means give equal spreads', 'Two groups can share a mean and differ a lot in spread.'],
        ['There is no way to tell without knowing both medians first', 'The medians are not needed: the standard deviation is about distances from the mean.']
      ]),
      choice('sdq', fillQ(Q.q), Q.opts.map(function(o){ return [fillQ(o[0]), fillQ(o[1])]; }))
    ];
    var sol = ['Range of ' + gA + ' = ' + sA.max + ' − ' + sA.min + ' = ' + sA.range + '; range of ' + gB + ' = ' + sB.max + ' − ' + sB.min + ' = ' + sB.range + '.',
      'Same mean (' + m + '), different spreads: ' + wName + '\u2019s standard deviation is ' + f((wideA ? sA : sB).sd, 1) + ', ' + tName + '\u2019s is ' + f((wideA ? sB : sA).sd, 1) + ' (worked by a computer; the exam only asks you to compare).',
      Q.opts[0][1]];
    return { ctx: c.id, topic: c.topic, type: 'spread', text: text, steps: steps, solution: sol, given: { a: A, b: B, wideA: wideA, q: v, target: target },
      figure: { kind: 'dots2', a: A, b: B, names: [cap(gA), cap(gB)], unit: c.unit } };
  }
  var SHAPE = { pos: 'Positively skewed, with a long tail to the right', neg: 'Negatively skewed, with a long tail to the left', sym: 'Roughly symmetric, with neither tail stretched out', bi: 'Bimodal, with two separate peaks and a dip between' };
  function genSkew(r, c){
    var shape = r.pick(c.shapes || ['pos', 'neg', 'sym']), n = r.pick([24, 30, 36]), d, st;
    for(var g = 0; g < 200; g++){
      var s = shape === 'sym' ? 0 : (shape === 'pos' ? 1 : -1) * r.pick([0.7, 0.85, 1]), jit = M.repeat(n, function(){ return r(); });
      d = skewValues(s, n, c.mu + r.int(-2, 2) * c.w, c.sc, c.w, jit).map(function(v){ return Math.max(c.lo, Math.min(c.hi, v)); });
      st = center(d);
      var gap = st.mean - st.median;
      if(shape === 'pos' && gap >= 0.15 * c.sc) break;
      if(shape === 'neg' && gap <= -0.15 * c.sc) break;
      if(shape === 'sym' && Math.abs(gap) <= 0.04 * c.sc && st.range > 2 * c.sc) break;
    }
    var rel = shape === 'pos' ? 'above' : shape === 'neg' ? 'below' : 'about the same as';
    var text = '<p>' + c.lead + ' The histogram shows ' + n + ' ' + c.who + ' (invented data for practice).</p>';
    var steps = [
      choice('shape', 'How is this distribution shaped?', [[SHAPE[shape], shape === 'sym' ? 'The two sides mirror each other; there is no long tail.' : 'A skew is named for its tail: the long, thin side points ' + (shape === 'pos' ? 'right' : 'left') + '.']].concat(['pos', 'neg', 'sym', 'bi'].filter(function(k){ return k !== shape; }).map(function(k){ return [SHAPE[k], k === 'bi' ? 'There is one peak, not two.' : k === 'sym' ? 'One side stretches into a long tail, so it is not symmetric.' : 'Look at which side has the long, thin tail: here it is the ' + (shape === 'pos' ? 'right' : shape === 'neg' ? 'left' : 'neither') + (shape === 'sym' ? ' side; the two sides match.' : ' side.')]; }))),
      choice('compare', 'Without computing, how do the mean and the median of these data compare?', [
        ['The mean is ' + rel + ' the median', shape === 'sym' ? 'With no tail, the mean and the median sit together in the middle.' : 'The tail pulls the mean toward it; the median stays with the bulk of the scores.']].concat(['above', 'below', 'about the same as'].filter(function(x){ return x !== rel; }).map(function(x){ return ['The mean is ' + x + ' the median', shape === 'sym' ? 'With no long tail, nothing pulls the mean away from the median.' : 'The tail is on the ' + (shape === 'pos' ? 'right, so it pulls the mean up' : 'left, so it pulls the mean down') + '.']; })).concat([['The median is pulled toward the tail, not the mean', 'The tail pulls the mean, not the median; the median stays with the bulk of the scores.']]))
    ];
    var rv = r.pick(['report', 'pulled']);
    if(shape !== 'sym') steps.push(choice('report', { report: 'Which measure of center should the researcher report for these data?', pulled: 'Which measure of center is pulled farthest toward the tail?', peak: 'Which measure of center sits at the tallest bar of the histogram?' }[rv], [
      { report: ['The median, because the tail pulls the mean toward it', 'In a skewed distribution the median describes the typical score better.'], pulled: ['The mean, because it takes in the extreme scores too', 'Each extreme score in the tail pulls the mean toward it.'], peak: ['The mode, because it is the most common score', 'The tallest bar holds the most common score: the mode.'] }[rv]
    ].concat({ report: [['The mean, because it takes in the extreme scores too', 'Taking in the extreme scores is why the tail pulls the mean away from the typical score.'], ['The mode, because it is the usual measure to report', 'The mode marks the peak; for a skewed set the median is the usual report.'], ['The range, because it shows how far the scores stretch', 'The range is a measure of spread, not of center.']],
      pulled: [['The median, because it is the middle score in order', 'The median is the middle score; extreme scores barely move it.'], ['The mode, because it is the most common score', 'The mode stays at the peak, away from the tail.'], ['The range, because it shows how far the scores stretch', 'The range is a measure of spread, not of center.']],
      peak: [['The mean, because it balances all the scores', 'The tail pulls the mean away from the peak.'], ['The median, because it is the middle score in order', 'The median sits between the peak and the mean in a skewed set.'], ['The range, because it shows how far the scores stretch', 'The range is a measure of spread, not of center.']] }[rv])));
    var sol = [SHAPE[shape] + '.', 'The mean is ' + f(st.mean) + ' and the median is ' + f(st.median) + ': the mean is ' + rel + ' the median.', shape === 'sym' ? 'With roughly symmetric data the mean and median agree.' : 'In a skewed distribution, report the median.'];
    return { ctx: c.id, topic: c.topic, type: 'skew', text: text, steps: steps, solution: sol, given: { data: d, shape: shape, rv: rv }, figure: { kind: 'dots', data: d, unit: c.unit } };
  }
  var P_MEAN = {
    sig: [['With no real difference, a gap this large would happen by chance less than 5% of the time.', 'That is what p < .05 means: the result would be rare if chance alone were at work.'],
      ['A gap this big would rarely appear by chance alone if the conditions had the same effect.', 'That is the meaning of a small p value.'],
      ['Chance alone is an unlikely explanation for a difference as large as this one.', 'That is what statistical significance tells you.']],
    non: [['A gap this large could easily happen by chance even if there were no real difference.', 'A p value above .05 means chance is a plausible explanation.'],
      ['Chance alone could plausibly explain a difference as big as the one they found.', 'That is what "not statistically significant" means.'],
      ['The study cannot rule out that the difference between the groups is due to chance.', 'With p above .05, chance remains a reasonable explanation.']],
    wrongSig: [['There is a 95% chance that the researchers\u2019 hypothesis about the two conditions is true.', 'A p value is not the chance that the hypothesis is true; it assumes no real difference and asks how surprising the data are.'],
      ['The difference is large enough to matter in daily life.', 'Significance is not size: a tiny difference can be significant with enough people.'],
      ['Fewer than 5% of the participants in the study showed the effect the researchers predicted.', 'The p value is not a share of participants.']],
    wrongNon: [['The study proves that the two conditions have exactly the same effect on everyone.', 'Not finding a difference is not proof that none exists.'],
      ['Only a few of the participants in either group showed any effect of the condition at all.', 'The p value is not a count of participants.'],
      ['The researchers must have made a mistake in their math.', 'A result that is not significant is a normal outcome, not an error.']]
  };
  function pTxt(p){ return p < 0.001 ? 'p < .001' : 'p = ' + String(M.fixed(p, p < 0.01 ? 3 : 2)).replace(/^0/, ''); }
  function genSignif(r, c){
    var n, dd, st, guard = 0;
    do { n = r.pick([10, 15, 20, 30, 50, 80, 120, 200]); dd = r.pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.8, 0.9, 1.0, 1.2]); st = sigStats(dd * c.sd, n, c.sd); }
    while(guard++ < 60 && (Math.abs(st.p - SIG_P) < 0.012 || (st.p < 0.001 && dd < 0.2 && r() < 0.5)));
    var diff = M.round(dd * c.sd, 1), mA = c.base, hi = r() < 0.5, mB = M.round(c.base + (c.up ? 1 : -1) * diff, 1), sig = st.p < SIG_P, big = dd >= 0.8;
    var text = '<p>Invented study for practice. ' + c.lead.replace('{n}', n) + ' The ' + c.iv[0] + ' group averaged ' + f(mA, 1) + ' ' + c.unit + ' and the ' + c.iv[1] + ' group ' + f(mB, 1) + ' ' + c.unit + ' (standard deviation about ' + c.sd + ' in each). The researchers report ' + pTxt(st.p) + ' and an effect size of d = ' + M.fixed(dd, 2).replace(/0$/, '') + '.</p>';
    var pm = r.pick(sig ? P_MEAN.sig : P_MEAN.non), wr = (sig ? P_MEAN.wrongSig : P_MEAN.wrongNon).slice();
    void hi;
    var steps = [
      choice('sig', 'Is the difference statistically significant at the usual .05 level?', [
        [sig ? 'Yes: p is below .05, so chance alone is unlikely to explain it' : 'No: p is above .05, so chance alone could plausibly explain it', sig ? 'p below .05 is the usual line for statistical significance.' : 'p above .05 means the difference is not statistically significant.'],
        [sig ? 'No: p is above .05, so chance alone could plausibly explain it' : 'Yes: p is below .05, so chance alone is unlikely to explain it', 'Read the p value again: ' + pTxt(st.p) + ' is ' + (sig ? 'below' : 'above') + ' .05.'],
        ['Yes: the two group means are different numbers, so the result counts', 'Almost any two group means differ a little; significance asks whether chance could explain the difference.'],
        ['No: groups of this size can never show a real difference between them', 'Group size changes how big a difference must be to count, but any size can show one.']
      ]),
      choice('meaning', 'Which statement correctly says what ' + pTxt(st.p) + ' means here?', [pm].concat(wr)),
      choice('size', 'Which statement about this result is accurate?', [
        ['Significant, but the effect is small', 'p < .05 with a small d: real but small, which happens with large groups.'],
        ['Significant, and the effect is large', 'p < .05 and d of 0.8 or more.'],
        ['Not significant, and the effect is small', 'p above .05 and a small d.'],
        ['Not significant, though the effect is large', 'A large d with p above .05: small groups can miss a big effect.']
      ])
    ];
    var sizeKey = sig ? (big ? 1 : 0) : (big ? 3 : 2), so = steps[2];
    so.correct = sizeKey; so.why = so.why.map(function(w, k){ return k === sizeKey ? w : 'Check both parts: ' + pTxt(st.p) + ' is ' + (sig ? 'below' : 'above') + ' .05, and d = ' + M.fixed(dd, 2).replace(/0$/, '') + ' is ' + (big ? 'large (0.8 or more)' : 'small (under 0.5)') + '.'; });
    var sol = [pTxt(st.p) + (sig ? ' is below .05: statistically significant.' : ' is above .05: not statistically significant.'), pm[0], 'Effect size d = ' + M.fixed(dd, 2).replace(/0$/, '') + ' is ' + (big ? 'large' : 'small') + ': significance and size are different questions.'];
    return { ctx: c.id, topic: c.topic, type: 'signif', text: text, steps: steps, solution: sol, given: { n: n, d: dd, diff: diff, p: st.p, sig: sig, big: big, mA: mA, mB: mB } };
  }
  var GEN = { rule: genRule, between: genBetween, zcompare: genZcompare, center: genCenter, outlier: genOutlier, scatter: genScatter, spread: genSpread, skew: genSkew, signif: genSignif };
  M.register('statsLab', {
    SCALES: SCALES, SETS: SETS, PAIRS: PAIRS, R_CHOICES: R_CHOICES,
    pdf: pdf, normalAt: normalAt, center: center, corrPoints: corrPoints, corrRaw: corrRaw, ruleSum: ruleSum, bandList: bandList, ord: ord,
    thirdsFor: thirdsFor, skewValues: skewValues, tokens: tokens, zOf: zOf, sigGroups: sigGroups, sigStats: sigStats, modeInfo: modeInfo, dWord: dWord, SIG_P: SIG_P, SHAPE: SHAPE, P_MEAN: P_MEAN, SDQ: SDQ,
    TYPES: Object.keys(GEN),
    generate: function(r, ctx, type){
      var types = ctx.types || Object.keys(GEN);
      var ty = type && types.indexOf(type) > -1 ? type : r.pick(types);
      return GEN[ty](r, ctx);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
