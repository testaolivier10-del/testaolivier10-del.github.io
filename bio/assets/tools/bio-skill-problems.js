/* AP® Biology skills tools: every problem's solver and its seeded generator
   (docs/apbio-architecture.md, "Tools"). Pure, like bio-tool-math.js, and
   loaded by the validators in Node: an authored problem's printed answer is
   recomputed by the same solver the page uses, so the two cannot disagree.

     ApBioProblems.solve[kind](input) -> { parts, steps, table?, chart? }
       parts: [{ key, label, type: 'num'|'choice', unit, d, answer, tol,
                 options, correct, practice }]
       steps: worked-solution HTML, one string per step, shown after Check
     ApBioProblems.generate[kind](rng, ctx) -> input (ctx from the tool's data)

   Inputs carry everything a solver needs; generated ones also carry the
   problem text, built from the context's template. Every number shown in a
   step is the value the grader uses, rounded only for display. */
(function(root){
  'use strict';
  var M = root.ApBioMath;
  var MINUS = '−';
  /* A number for display: d decimals, a true minus sign. */
  function F(x, d){ var s = M.fixed(x, d == null ? 2 : d); return s.charAt(0) === '-' ? MINUS + s.slice(1) : s; }
  function fill(t, v){ return String(t || '').replace(/\{(\w+)\}/g, function(m, k){ return v[k] != null ? v[k] : m; }); }
  function U(u){ return u ? ' ' + u : ''; }
  function num(key, label, answer, d, unit, practice, opts){
    opts = opts || {};
    return { key: key, label: label, type: 'num', answer: answer, d: d, unit: unit || '', tol: opts.exact ? Math.pow(10, -d) / 2 : M.tol(answer, d, opts.rel), practice: practice || '5.A' };
  }
  function choice(key, label, options, correct, practice){ return { key: key, label: label, type: 'choice', options: options, correct: correct, practice: practice || '5.A' }; }
  /* Per-step help (bio-tools.js skillTool checks each part on its own):
     hint, the method for this part, shown with a wrong answer before Show
     the answer; slips, common wrong values and what each one means
     ([{ value, why }]; a slip within the part's tolerance of the right
     answer is dropped, so a right answer is never called a slip). */
  function help(part, hint, slips, near){
    part.hint = hint;
    if(slips) part.slips = slips.filter(function(x){ return x && isFinite(x.value) && (part.type === 'choice' ? x.value !== part.correct : part.type !== 'num' || Math.abs(x.value - part.answer) > (near ? 1 : 2) * part.tol); });
    return part;
  }
  /* For whole-number counts (meiosis, operons; review 2026-12-22): a slip one away from the answer is the most common
     wrong answer (n for n + 1), so only a slip the grader would accept is dropped. */
  function helpN(part, hint, slips){ return help(part, hint, slips, true); }
  function slip(value, why, mark){ return mark ? { value: value, why: why, mark: mark } : { value: value, why: why }; }
  function tableHtml(cols, rows, caption){
    return '<table class="bio-data">' + (caption ? '<caption>' + caption + '</caption>' : '') + '<thead><tr>' + cols.map(function(c){ return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function(r){ return '<tr>' + r.map(function(v, i){ return i === 0 ? '<th scope="row">' + v + '</th>' : '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }

  /* --------------------------------------------- 1. descriptive stats */
  function descriptive(x){
    var v = x.values, n = v.length, d = x.d == null ? 2 : x.d, dp = x.dp == null ? 1 : x.dp, u = x.unit || '';
    var S = M.sum(v), m = M.mean(v), med = M.median(v), rg = M.range(v), Q = M.sumSq(v), s = M.sd(v), se = M.se(v);
    var srt = M.sorted(v);
    var dev = v.map(function(a){ return [F(a, dp), F(a - m, d + 1), F((a - m) * (a - m), d + 2)]; });
    var mid = n % 2
      ? 'There are ' + n + ' values (odd), so the median is the middle one, value number ' + ((n + 1) / 2) + ': <b>' + F(med, d) + U(u) + '</b>.'
      : 'There are ' + n + ' values (even), so the median is the mean of the two middle ones: (' + F(srt[n / 2 - 1], dp) + ' + ' + F(srt[n / 2], dp) + ') / 2 = <b>' + F(med, d) + U(u) + '</b>.';
    return {
      parts: [
        help(num('mean', 'Mean (x̄)', m, d, u, '5.A', { rel: 0 }), 'Add all ' + n + ' values, then divide by n = ' + n + '.', [slip(S, 'That is the sum Σx. Divide it by n = ' + n + '.')]),
        help(num('median', 'Median', med, d, u, '5.A', { rel: 0 }), 'Sort the values from smallest to largest, then take the middle one (with an even n, the mean of the middle two).', [slip(n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2, 'That is the middle of the list as given. Sort the values first.'), slip(m, 'That is the mean. The median is the middle value once the list is sorted.')]),
        help(num('range', 'Range', rg, d, u, '5.A', { rel: 0 }), 'Largest value minus smallest value.', [slip(v[n - 1] - v[0], 'That is last minus first as listed. Use the largest and smallest values.')]),
        help(num('sd', 'Standard deviation (s)', s, d, u), 's = √( Σ(x − x̄)² / (n − 1) ): square each value’s distance from the mean, add the squares, divide by n − 1, then take the square root.', [slip(Math.sqrt(Q / n), 'You divided by n. For a sample, divide by n − 1 = ' + (n - 1) + '.'), slip(Q / (n - 1), 'That is the variance, s². Take its square root.'), slip(Q, 'That is Σ(x − x̄)². Divide by n − 1, then take the square root.')]),
        help(num('se', 'Standard error (SE)', se, d, u), 'SE = s / √n = s / √' + n + '.', [slip(s / n, 'You divided by n. SE divides s by √n.'), slip(s, 'That is the standard deviation. SE = s / √n.'), slip(Math.sqrt(Q / n) / Math.sqrt(n), 'Your s used n. Find s with n − 1 first, then divide by √n.')])
      ],
      steps: [
        'Add the ' + n + ' values: Σx = ' + v.map(function(a){ return F(a, dp); }).join(' + ') + ' = ' + F(S, dp + 1) + U(u) + '.',
        'Mean: x̄ = Σx / n = ' + F(S, dp + 1) + ' / ' + n + ' = <b>' + F(m, d) + U(u) + '</b>. (Keep the unrounded mean, ' + F(m, d + 2) + ', for the next steps.)',
        'Median: sort the values: ' + srt.map(function(a){ return F(a, dp); }).join(', ') + '. ' + mid,
        'Range = largest − smallest = ' + F(srt[n - 1], dp) + ' − ' + F(srt[0], dp) + ' = <b>' + F(rg, d) + U(u) + '</b>.',
        'Standard deviation: square each value’s distance from the mean and add them up.' + tableHtml(['x', 'x − x̄', '(x − x̄)²'], dev) + 'Σ(x − x̄)² = ' + F(Q, d + 2) + '.',
        's = √( Σ(x − x̄)² / (n − 1) ) = √( ' + F(Q, d + 2) + ' / ' + (n - 1) + ' ) = √' + F(Q / (n - 1), d + 3) + ' = <b>' + F(s, d) + U(u) + '</b>. Divide by n − 1, not n: distances measured from the sample’s own mean come out a little too small, and dividing by n − 1 corrects for that.',
        'Standard error: SE = s / √n = ' + F(s, d + 2) + ' / √' + n + ' = ' + F(s, d + 2) + ' / ' + F(Math.sqrt(n), 3) + ' = <b>' + F(se, d) + U(u) + '</b>. SE measures how far the sample mean is likely to be from the true mean; it shrinks as n grows.'
      ],
      table: tableHtml([x.label || 'Measurement', 'Value' + (u ? ' (' + u + ')' : '')], v.map(function(a, i){ return [String(i + 1), F(a, dp)]; }), x.caption || '')
    };
  }
  function genDescriptive(r, c){
    var n = r.int(c.n[0], c.n[1]), m = r.real(c.mean[0], c.mean[1]), s = r.real(c.sd[0], c.sd[1]), dp = c.dp == null ? 1 : c.dp, v;
    do {
      v = [];
      for(var i = 0; i < n; i++) v.push(M.round(Math.max(c.min == null ? 0 : c.min, r.normal(m, s)), dp));
    } while(M.range(v) === 0);
    return { kind: 'descriptive', values: v, unit: c.unit, dp: dp, d: c.d == null ? 2 : c.d, label: c.label, text: fill(c.text, { n: n }) };
  }

  /* ------------------------------------- 2. 95% CI and error bars */
  var CI_OVERLAP = ['Yes: the two intervals overlap', 'No: there is a gap between the two intervals'];
  var CI_CONCLUDE = [
    'The difference between the means is likely statistically significant: chance alone is unlikely to explain it',
    'The data do not show a statistically significant difference: chance could explain the gap between the means',
    'The two means are the same, so the treatment had no effect'
  ];
  function ci(x){
    var d = x.d == null ? 2 : x.d, u = x.unit || '', g = x.groups;
    var parts = [], steps = [], iv = [];
    g.forEach(function(gr, k){
      var se = M.seFrom(gr.sd, gr.n), c = M.ci95(gr.mean, se);
      iv.push(c);
      parts.push(help(num('se-' + k, 'SE of ' + gr.name, se, d, u, '5.B'), 'SE = s / √n = ' + F(gr.sd, d) + ' / √' + gr.n + '.', [slip(gr.sd / gr.n, 'You divided by n. Divide s by √n.'), slip(gr.sd, 'That is the standard deviation. SE = s / √n.')]));
      parts.push(help(num('lo-' + k, 'Lower end of the 95% CI for ' + gr.name, c.lo, d, u, '5.B'), 'Lower end ≈ mean − 2 SE = ' + F(gr.mean, d) + ' − 2 × SE.', [slip(gr.mean - se, 'You took away 1 SE. A 95% interval reaches 2 SE each side.'), slip(gr.mean - 2 * gr.sd, 'You used the standard deviation. Use 2 SE (SE = s / √n).'), slip(gr.mean + 2 * se, 'That is the upper end. The lower end is mean − 2 SE.')]));
      parts.push(help(num('hi-' + k, 'Upper end of the 95% CI for ' + gr.name, c.hi, d, u, '5.B'), 'Upper end ≈ mean + 2 SE = ' + F(gr.mean, d) + ' + 2 × SE.', [slip(gr.mean + se, 'You added 1 SE. A 95% interval reaches 2 SE each side.'), slip(gr.mean + 2 * gr.sd, 'You used the standard deviation. Use 2 SE (SE = s / √n).'), slip(gr.mean - 2 * se, 'That is the lower end. The upper end is mean + 2 SE.')]));
      steps.push('<b>' + gr.name + ':</b> SE = s / √n = ' + F(gr.sd, d) + ' / √' + gr.n + ' = <b>' + F(se, d) + U(u) + '</b>. 2 SE = ' + F(2 * se, d) + '. 95% CI ≈ x̄ ± 2 SE = ' + F(gr.mean, d) + ' ± ' + F(2 * se, d) + ', from <b>' + F(c.lo, d) + '</b> to <b>' + F(c.hi, d) + U(u) + '</b>.');
    });
    var ov = M.overlap(iv[0], iv[1]);
    var lowI = g[0].mean <= g[1].mean ? 0 : 1, hiI = 1 - lowI;
    parts.push(help(choice('overlap', 'Do the two 95% confidence intervals (the ±2 SE error bars) overlap?', CI_OVERLAP, ov ? 0 : 1, '5.B'), 'Compare the upper end of the lower group’s interval with the lower end of the higher group’s. If the first is bigger, they overlap.'));
    parts.push(help(choice('conclusion', 'What can you conclude?', CI_CONCLUDE, ov ? 1 : 0, '5.B'), 'Overlapping ±2 SE bars: the data do not show a significant difference. A clear gap: the difference is likely significant. Overlap never proves the means are equal.'));
    steps.push('Compare the intervals: the top of ' + g[lowI].name + '’s interval is ' + F(iv[lowI].hi, d) + ' and the bottom of ' + g[hiI].name + '’s is ' + F(iv[hiI].lo, d) + '. ' +
      (ov ? 'The intervals <b>overlap</b>.' : 'There is a <b>gap</b>: the intervals do not overlap.'));
    steps.push(ov
      ? 'Overlapping ±2 SE bars mean the data do <b>not</b> show a statistically significant difference: the true means could be equal, and chance could explain the gap between the sample means. Overlap does not prove the means are the same; it means this experiment cannot tell them apart.'
      : 'Error bars of ±2 SE that do not overlap mean the difference is <b>likely statistically significant</b>: if the true means were equal, samples this far apart would rarely happen by chance. It does not by itself tell you why the groups differ.');
    return {
      parts: parts, steps: steps,
      table: tableHtml(['Group', 'Mean' + (u ? ' (' + u + ')' : ''), 'Standard deviation' + (u ? ' (' + u + ')' : ''), 'n'], g.map(function(gr){ return [gr.name, F(gr.mean, d), F(gr.sd, d), String(gr.n)]; }), x.caption || ''),
      chart: { type: 'bar', y: x.yLabel || 'Mean', unit: u, bars: g.map(function(gr, k){ return { name: gr.name, mean: gr.mean, err: 2 * M.seFrom(gr.sd, gr.n) }; }) }
    };
  }
  function genCi(r, c){
    var d = c.d == null ? 2 : c.d, tries = 0, x;
    do {
      var n1 = r.int(c.n[0], c.n[1]), n2 = r.int(c.n[0], c.n[1]);
      var m1 = M.round(r.real(c.mean[0], c.mean[1]), c.dp == null ? 1 : c.dp);
      var s1 = M.round(r.real(c.sd[0], c.sd[1]), d), s2 = M.round(r.real(c.sd[0], c.sd[1]), d);
      var se = M.seFrom(s1, n1) + M.seFrom(s2, n2);
      var gap = r() < 0.5 ? r.real(0.2, 1.4) * se : r.real(2.6, 5) * se;   // overlapping or clearly separate
      var m2 = M.round(m1 + (r() < 0.5 ? -1 : 1) * gap, c.dp == null ? 1 : c.dp);
      x = { kind: 'ci', unit: c.unit, d: d, yLabel: c.yLabel, groups: [{ name: c.groups[0], mean: m1, sd: s1, n: n1 }, { name: c.groups[1], mean: m2, sd: s2, n: n2 }], text: c.text };
    } while((m2 <= 0 || ciBorderline(x)) && ++tries < 50);
    return x;
  }
  /* Too close to call by eye: the gap or overlap is under a tenth of an SE. */
  function ciBorderline(x){
    var a = x.groups[0], b = x.groups[1];
    var A = M.ci95(a.mean, M.seFrom(a.sd, a.n)), B = M.ci95(b.mean, M.seFrom(b.sd, b.n));
    var gap = Math.max(A.lo - B.hi, B.lo - A.hi);
    return Math.abs(gap) < 0.1 * (M.seFrom(a.sd, a.n) + M.seFrom(b.sd, b.n)) || Math.abs(gap) < 2 * Math.pow(10, -(x.d == null ? 2 : x.d));
  }

  /* ------------------------------------------------- 3. chi-square */
  var CHI_DECIDE = ['Reject the null hypothesis', 'Fail to reject the null hypothesis'];
  function chi(x){
    var N = M.sum(x.obs), d = x.d == null ? 2 : x.d;
    var exp = x.props.map(function(p){ return N * p; });
    var res = M.chiSquare(x.obs, exp);
    var frac = function(p){ return F(p, 4).replace(/0+$/, '').replace(/\.$/, ''); };
    var parts = exp.map(function(e, i){ return help(num('exp-' + i, 'Expected count: ' + x.cats[i], e, 1, '', '5.C'), 'Expected = total × expected fraction = ' + N + ' × ' + frac(x.props[i]) + '.', [slip(N / x.cats.length, 'That splits the total equally. Use the expected ratio: ' + N + ' × ' + frac(x.props[i]) + '.'), slip(x.obs[i], 'That is the observed count. Expected comes from the ratio, not the data.')]); });
    var sq = M.sum(x.obs.map(function(o, i){ return (o - exp[i]) * (o - exp[i]); })), byO = M.sum(x.obs.map(function(o, i){ return o ? (o - exp[i]) * (o - exp[i]) / o : 0; }));
    parts.push(help(num('chi2', 'Chi-square value (χ²)', res.chi2, d, '', '5.C'), 'For each category work out (o − e)² / e, then add them all.', [slip(byO, 'You divided by the observed counts. Divide each (o − e)² by the expected count e.'), slip(sq, 'You added the (o − e)² without dividing. Divide each by its expected count first.')]));
    parts.push(help(num('df', 'Degrees of freedom', res.df, 0, '', '5.C', { exact: true }), 'df = number of categories − 1 = ' + x.cats.length + ' − 1.', [slip(x.cats.length, 'That is the number of categories. Subtract 1.'), slip(N - 1, 'df counts categories, not individuals: categories − 1.')]));
    var crit = help(num('crit', 'Critical value at p = 0.05', res.crit, 2, '', '5.C', { exact: true }), 'Read the critical value table at p = 0.05 and your df.', [slip(M.CHI_CRIT['0.01'][res.df], 'That is the p = 0.01 column. Use p = 0.05.'), M.CHI_CRIT['0.05'][res.df + 1] ? slip(M.CHI_CRIT['0.05'][res.df + 1], 'That is the row for df = ' + (res.df + 1) + '. Use df = ' + res.df + '.') : null, res.df > 1 ? slip(M.CHI_CRIT['0.05'][res.df - 1], 'That is the row for df = ' + (res.df - 1) + '. Use df = ' + res.df + '.') : null]);
    crit.tol = 0.011;   // 7.815 is printed 7.82 on the formula sheet; accept 7.81 too
    parts.push(crit);
    parts.push(help(choice('decision', 'Decision about the null hypothesis', CHI_DECIDE, res.reject ? 0 : 1, '5.D'), 'Compare χ² with the critical value: larger means reject the null; smaller means fail to reject it.'));
    var rows = x.cats.map(function(c, i){ return [c, String(x.obs[i]), F(exp[i], 1), F(x.obs[i] - exp[i], 1), F(res.terms[i], 3)]; });
    rows.push(['Total', String(N), F(N, 1), '', '<b>χ² = ' + F(res.chi2, d) + '</b>']);
    return {
      parts: parts,
      steps: [
        'Null hypothesis: ' + (x.null || 'the observed counts fit the expected ratio; any difference is due to chance') + '.',
        'Expected counts = total × expected fraction. The total is ' + N + '. ' + x.cats.map(function(c, i){ return c + ': ' + N + ' × ' + F(x.props[i], 4).replace(/0+$/, '').replace(/\.$/, '') + ' = ' + F(exp[i], 1); }).join('; ') + '.',
        'For each category compute (o − e)² / e, then add them:' + tableHtml(['Category', 'Observed (o)', 'Expected (e)', 'o − e', '(o − e)² / e'], rows),
        'Degrees of freedom = number of categories − 1 = ' + x.cats.length + ' − 1 = <b>' + res.df + '</b>.',
        'From the table at p = 0.05 and df = ' + res.df + ', the critical value is <b>' + F(res.crit, 2) + '</b>.',
        res.reject
          ? 'χ² = ' + F(res.chi2, d) + ' is <b>greater than</b> ' + F(res.crit, 2) + ', so <b>reject the null hypothesis</b>: a difference this large would happen by chance less than 5% of the time if the null were true.'
          : 'χ² = ' + F(res.chi2, d) + ' is <b>less than</b> ' + F(res.crit, 2) + ', so <b>fail to reject the null hypothesis</b>: the difference from the expected counts is small enough to be explained by chance. This does not prove the null hypothesis true.'
      ],
      table: tableHtml(['Category', 'Observed count'], x.cats.map(function(c, i){ return [c, String(x.obs[i])]; }), x.caption || '')
    };
  }
  function genChi(r, c){
    var tries = 0, x;
    do {
      var N = r.int(c.N[0], c.N[1]);
      var props = c.props.slice(), use = props.slice();
      if(r() < 0.5){   // a real departure from the expected ratio
        var b = r.real(c.bias[0], c.bias[1]), i = r.int(0, props.length - 1), j = (i + 1 + r.int(0, props.length - 2)) % props.length;
        var shift = Math.min(use[j] * 0.9, b * use[j]);
        use[i] += shift; use[j] -= shift;
      }
      var obs = props.map(function(){ return 0; });
      for(var k = 0; k < N; k++){ var u = r(), acc = 0; for(var q = 0; q < use.length; q++){ acc += use[q]; if(u < acc || q === use.length - 1){ obs[q]++; break; } } }
      x = { kind: 'chi', cats: c.cats.slice(), obs: obs, props: props, d: 2, null: c.null, text: fill(c.text, { N: N }) };
      var res = M.chiSquare(obs, props.map(function(p){ return N * p; }));
    } while((Math.abs(res.chi2 - res.crit) < 0.4 || props.some(function(p){ return N * p < 5; })) && ++tries < 60);
    return x;
  }

  /* ---------------------------------------- 4. rates and percent change */
  var TREND = ['It is speeding up', 'It is slowing down', 'It stays about the same'];
  function rates(x){
    var d = x.d == null ? 2 : x.d;
    if(x.mode === 'pct'){
      var parts = [], steps = [];
      x.items.forEach(function(it, k){
        var pc = M.percentChange(it.initial, it.final);
        parts.push(help(num('pct-' + k, 'Percent change: ' + it.name, pc, 1, '%'), 'Percent change = (final − initial) / initial × 100. A loss comes out negative.', [slip((it.final - it.initial) / it.final * 100, 'You divided by the final value. Divide by the initial value.'), slip(-pc, 'The size is right but the sign is wrong: a gain is positive, a loss negative.'), slip(pc / 100, 'That is a fraction. Multiply by 100 for a percent.'), slip(it.final - it.initial, 'That is the change itself. Divide it by the initial value, then multiply by 100.'), slip(it.final / it.initial * 100, 'That is final as a percent of initial. Subtract 100 (or put final − initial on top).')]));
        steps.push('<b>' + it.name + ':</b> percent change = (final − initial) / initial × 100 = (' + F(it.final, x.dp) + ' − ' + F(it.initial, x.dp) + ') / ' + F(it.initial, x.dp) + ' × 100 = ' + F(it.final - it.initial, x.dp) + ' / ' + F(it.initial, x.dp) + ' × 100 = <b>' + F(pc, 1) + '%</b>' + (pc < 0 ? ' (a loss: the sign matters).' : ' (a gain).'));
      });
      steps.push('Percent change compares each sample with its own starting value, so samples that started at different sizes can be compared fairly.');
      return { parts: parts, steps: steps, table: tableHtml([x.label || 'Sample', 'Initial (' + x.unit + ')', 'Final (' + x.unit + ')'], x.items.map(function(it){ return [it.name, F(it.initial, x.dp), F(it.final, x.dp)]; }), x.caption || '') };
    }
    var t = x.times, y = x.values, a = x.early, b = x.late, ut = x.unitT, uy = x.unitY;
    var r1 = M.rate(y[a[0]], y[a[1]], t[a[0]], t[a[1]]), r2 = M.rate(y[b[0]], y[b[1]], t[b[0]], t[b[1]]);
    var ratio = r2 / r1, tr = ratio > 1.15 ? 0 : ratio < 0.85 ? 1 : 2;
    var ru = uy + '/' + ut;
    function rateHelp(part, i){
      return help(part, 'Rate = change in amount / change in time = (amount at ' + t[i[1]] + ' − amount at ' + t[i[0]] + ') / (' + t[i[1]] + ' − ' + t[i[0]] + ').',
        [slip(y[i[1]] - y[i[0]], 'That is the change in amount. Divide by the time between the two points.'), slip(y[i[1]] / t[i[1]], 'That is amount / time at one point. Use the change between the two points.'), slip((t[i[1]] - t[i[0]]) / (y[i[1]] - y[i[0]]), 'That is upside down: the change in amount goes on top.')]);
    }
    function step(i, rr){ return 'Rate from ' + t[i[0]] + ' to ' + t[i[1]] + ' ' + ut + ' = Δy / Δt = (' + F(y[i[1]], x.dp) + ' − ' + F(y[i[0]], x.dp) + ') / (' + t[i[1]] + ' − ' + t[i[0]] + ') = ' + F(y[i[1]] - y[i[0]], x.dp) + ' / ' + (t[i[1]] - t[i[0]]) + ' = <b>' + F(rr, d) + ' ' + ru + '</b>.'; }
    return {
      parts: [
        rateHelp(num('rate-early', 'Rate from ' + t[a[0]] + ' to ' + t[a[1]] + ' ' + ut, r1, d, ru), a),
        rateHelp(num('rate-late', 'Rate from ' + t[b[0]] + ' to ' + t[b[1]] + ' ' + ut, r2, d, ru), b),
        help(choice('trend', 'How is the rate changing over time?', TREND, tr, '4.B'), 'Compare your two rates: a bigger later rate means speeding up; a smaller one, slowing down.')
      ],
      steps: [step(a, r1), step(b, r2),
        'Compare: ' + F(r2, d) + ' is ' + (tr === 0 ? 'larger than' : tr === 1 ? 'smaller than' : 'about the same as') + ' ' + F(r1, d) + ', so the rate is <b>' + (tr === 0 ? 'speeding up' : tr === 1 ? 'slowing down' : 'about constant') + '</b>.' + (x.why ? ' ' + x.why : '')],
      table: tableHtml(['Time (' + ut + ')', (x.label || 'Amount') + ' (' + uy + ')'], t.map(function(tt, i){ return [String(tt), F(y[i], x.dp)]; }), x.caption || '')
    };
  }
  function genRates(r, c){
    var dp = c.dp == null ? 1 : c.dp;
    if(c.mode === 'pct'){
      var names = r.shuffle([r.pick(c.gainItems), r.pick(c.lossItems)]), items = names.map(function(nm){
        var init = M.round(r.real(c.initial[0], c.initial[1]), dp), gain = c.gainItems.indexOf(nm) > -1;
        var ch = gain ? r.real(c.gain[0], c.gain[1]) : -r.real(c.loss[0], c.loss[1]);
        return { name: nm, initial: init, final: M.round(init * (1 + ch / 100), dp) };
      });
      return { kind: 'rates', mode: 'pct', items: items, unit: c.unit, dp: dp, label: c.label, text: c.text };
    }
    var tries = 0, x;
    do {
      // Amount made by time t when the rate starts at r0 and falls off at k per unit time.
      var r0 = r.real(c.r0[0], c.r0[1]), k = r.real(c.k[0], c.k[1]), A = r0 / k, tEnd = c.times[c.times.length - 1];
      var sdN = 0.01 * A * (1 - Math.exp(-k * tEnd));
      var vals = c.times.map(function(t){ return M.round(Math.max(0, A * (1 - Math.exp(-k * t)) + (t ? r.normal(0, sdN) : 0)), dp); });
      x = { kind: 'rates', mode: 'rate', times: c.times.slice(), values: vals, early: c.early, late: c.late, unitT: c.unitT, unitY: c.unitY, dp: dp, d: c.d == null ? 2 : c.d, label: c.label, why: c.why, text: c.text };
      var sol = rates(x), r1 = sol.parts[0].answer, r2 = sol.parts[1].answer, q = r2 / r1;
    } while(((q > 0.75 && q < 0.95) || (q > 1.05 && q < 1.25) || r1 <= 0 || !vals.every(function(v, i){ return i === 0 || v >= vals[i - 1]; })) && ++tries < 60);
    return x;
  }

  /* -------------------------------------------- 5. water potential */
  var DIRS = ['Into the cell', 'Out of the cell', 'No net movement'];
  function psiStep(lbl, i, C, tc, v){
    return lbl + ': ψs = −iCRT = −(' + i + ')(' + F(C, 2) + ' mol/L)(0.0831 L·bar/(mol·K))(' + (tc + M.K0) + ' K) = <b>' + F(v, 2) + ' bar</b>.';
  }
  function psiSlips(i, C, tc, ans, name){
    return [slip(-ans, 'Solute potential is negative: solutes lower water potential. ψs = −iCRT.'),
      slip(-i * C * M.R * tc, 'You used the temperature in °C. Convert to kelvin: ' + tc + ' + 273 = ' + (tc + M.K0) + ' K.'),
      i !== 1 ? slip(-C * M.R * (tc + M.K0), 'You left out i. ' + (name ? name.charAt(0).toUpperCase() + name.slice(1) : 'This solute') + ' splits into ' + i + ' particles, so i = ' + i + '.') : null];
  }
  function wp(x){
    var tc = x.T;
    if(x.mode === 'zero'){
      var ps = M.psiS(x.sol.i, x.sol.C, tc);
      return {
        parts: [help(num('psi-sol', 'Solute potential of the ' + F(x.sol.C, 2) + ' M ' + x.sol.name + ' solution', ps, 2, 'bar'), 'ψs = −iCRT with i = 1 (sucrose), C = ' + F(x.sol.C, 2) + ' mol/L, R = 0.0831 and T in kelvin (' + tc + ' + 273).', psiSlips(x.sol.i, x.sol.C, tc, ps)),
          help(num('psi-tissue', 'Water potential of the tissue', ps, 2, 'bar'), 'No mass change means no net water movement, so the tissue’s ψ equals the solution’s.', [slip(0, 'Zero would mean pure water. No net movement means the tissue’s ψ matches the solution’s.'), slip(-ps, 'Water potential here is negative: it matches the solution’s ψ.')])],
        steps: [
          'T = ' + tc + ' °C + 273 = ' + (tc + M.K0) + ' K.',
          psiStep('The solution', x.sol.i, x.sol.C, tc, ps) + ' It is in an open beaker, so ψp = 0 and ψ = ψs = ' + F(ps, 2) + ' bar.',
          'No net water moved at this concentration (no mass change), so the tissue’s water potential equals the solution’s: <b>ψ(tissue) = ' + F(ps, 2) + ' bar</b>. Water moves only when the water potentials differ.'
        ]
      };
    }
    var cS = M.psiS(x.cell.i, x.cell.C, tc), cPsi = cS + x.cell.psiP, sS = M.psiS(x.sol.i, x.sol.C, tc);
    var dir = Math.abs(sS - cPsi) < 0.005 ? 2 : sS > cPsi ? 0 : 1;
    return {
      parts: [
        help(num('psiS-cell', 'Solute potential of the cell (ψs)', cS, 2, 'bar'), 'ψs = −iCRT: i = ' + x.cell.i + ' for ' + x.cell.name + ', C = ' + F(x.cell.C, 2) + ' mol/L, R = 0.0831, T = ' + tc + ' + 273 K.', psiSlips(x.cell.i, x.cell.C, tc, cS, x.cell.name)),
        help(num('psi-cell', 'Water potential of the cell (ψ)', cPsi, 2, 'bar'), 'ψ = ψs + ψp: add the pressure potential (' + F(x.cell.psiP, 1) + ' bar) to your ψs.', [slip(cS - x.cell.psiP, 'You subtracted ψp. ψ = ψs + ψp.'), slip(cS, 'That is ψs alone. Add the pressure potential, ' + F(x.cell.psiP, 1) + ' bar.')]),
        help(num('psi-sol', 'Water potential of the solution (ψ)', sS, 2, 'bar'), 'An open beaker has ψp = 0, so ψ = ψs = −iCRT: i = ' + x.sol.i + ' for ' + x.sol.name + ', C = ' + F(x.sol.C, 2) + ' mol/L.', psiSlips(x.sol.i, x.sol.C, tc, sS, x.sol.name)),
        help(choice('direction', 'Which way does water move overall?', DIRS, dir, '6.E'), 'Water moves from higher (less negative) ψ to lower (more negative) ψ. Compare the cell’s ψ with the solution’s.')
      ],
      steps: [
        'T = ' + tc + ' °C + 273 = ' + (tc + M.K0) + ' K. i = ' + x.cell.i + ' for ' + x.cell.name + (x.cell.i === 1 ? ' (it does not split into ions)' : ' (it splits into ' + x.cell.i + ' particles; we assume it ionizes completely)') + '.',
        psiStep('The cell', x.cell.i, x.cell.C, tc, cS),
        'The cell: ψ = ψs + ψp = ' + F(cS, 2) + ' + ' + F(x.cell.psiP, 2) + ' = <b>' + F(cPsi, 2) + ' bar</b>.',
        psiStep('The solution (' + x.sol.name + ', i = ' + x.sol.i + ')', x.sol.i, x.sol.C, tc, sS) + ' In an open beaker ψp = 0, so ψ = ' + F(sS, 2) + ' bar.',
        dir === 2 ? 'The two water potentials are equal, so there is <b>no net movement</b> of water.'
          : 'Water moves from higher (less negative) to lower (more negative) water potential: ' + F(dir === 0 ? sS : cPsi, 2) + ' bar is higher than ' + F(dir === 0 ? cPsi : sS, 2) + ' bar, so water moves <b>' + (dir === 0 ? 'into the cell' : 'out of the cell') + '</b>.'
      ]
    };
  }
  function genWp(r, c){
    var T = r.int(c.T[0], c.T[1]);
    if(c.mode === 'zero'){
      var C0 = M.round(r.real(c.C[0], c.C[1]), 2);
      return { kind: 'wp', mode: 'zero', T: T, sol: { name: 'sucrose', i: 1, C: C0 }, text: fill(c.text, { C: F(C0, 2), T: T }) };
    }
    var tries = 0, x;
    do {
      var cs = r.pick(c.cellSolutes), ss = r.pick(c.solSolutes);
      x = { kind: 'wp', mode: 'cell', T: T, cell: { name: cs.name, i: cs.i, C: M.round(r.real(c.cellC[0], c.cellC[1]), 2), psiP: M.round(r.real(c.psiP[0], c.psiP[1]), 1) }, sol: { name: ss.name, i: ss.i, C: M.round(r.real(c.solC[0], c.solC[1]), 2) } };
      var cp = M.psiS(x.cell.i, x.cell.C, T) + x.cell.psiP, sp = M.psiS(x.sol.i, x.sol.C, T);
    } while(Math.abs(cp - sp) < 0.5 && ++tries < 60);
    x.text = fill(c.text, { cellC: F(x.cell.C, 2), cellSolute: x.cell.name, psiP: F(x.cell.psiP, 1), solC: F(x.sol.C, 2), solSolute: x.sol.name, T: T });
    return x;
  }

  /* -------------------------------------------- 6. Hardy-Weinberg */
  function hw(x){
    if(x.mode === 'recessive'){
      var q2 = x.affected / x.N, h = M.hwRecessive(q2);
      return {
        parts: [help(num('q2', 'q² (frequency of the recessive phenotype)', q2, 3, '', '5.A'), 'Only aa individuals show a recessive trait, so q² = number showing it / total = ' + x.affected + ' / ' + x.N + '.', [slip(Math.sqrt(q2), 'That is q. This step asks for q² itself: ' + x.affected + ' / ' + x.N + '.')]),
          help(num('q', 'q', h.q, 2), 'q = √q².', [slip(q2, 'That is q². Take its square root.'), slip(q2 / 2, 'Halving does not undo a square. q = √q².')]),
          help(num('p', 'p', h.p, 2), 'p = 1 − q.', [slip(1 - q2, 'You used q². p = 1 − q.')]),
          help(num('pq2', '2pq (expected heterozygote frequency)', h.pq2, 2), 'Multiply p × q, then double it.', [slip(h.p * h.q, 'That is pq. Double it: there are two ways to be heterozygous.'), slip(1 - q2, 'That is p² + 2pq, everyone without the trait. Use 2pq.')]),
          help(num('carriers', 'Expected number of heterozygous carriers', h.pq2 * x.N, 0, '', '5.A', { rel: 0.02 }), 'Carriers = 2pq × N = 2pq × ' + x.N + '.', [slip(h.p * h.q * x.N, 'You used pq. Use 2pq × N.')])],
        steps: [
          'Only homozygous recessive individuals show the recessive phenotype, so q² = ' + x.affected + ' / ' + x.N + ' = <b>' + F(q2, 3) + '</b>. (This assumes the population is in Hardy-Weinberg equilibrium.)',
          'q = √q² = √' + F(q2, 4) + ' = <b>' + F(h.q, 3) + '</b>.',
          'p = 1 − q = 1 − ' + F(h.q, 3) + ' = <b>' + F(h.p, 3) + '</b>.',
          '2pq = 2 × ' + F(h.p, 3) + ' × ' + F(h.q, 3) + ' = <b>' + F(h.pq2, 3) + '</b>.',
          'Expected carriers = 2pq × N = ' + F(h.pq2, 3) + ' × ' + x.N + ' = <b>' + F(h.pq2 * x.N, 0) + '</b>.',
          'Check: p² + 2pq + q² = ' + F(h.p2, 3) + ' + ' + F(h.pq2, 3) + ' + ' + F(q2, 3) + ' = ' + F(h.p2 + h.pq2 + q2, 3) + '.'
        ]
      };
    }
    var c = M.hwCounts(x.AA, x.Aa, x.aa);
    return {
      parts: [help(num('p', 'p (frequency of ' + x.A + ')', c.p, 2), 'Count alleles: each individual has two. p = (2 × ' + x.A + x.A + ' + ' + x.A + x.a + ') / (2 × ' + c.N + ').', [slip(x.AA / c.N, 'That counts individuals, not alleles. Each ' + x.A + x.A + ' carries two ' + x.A + ' alleles and each ' + x.A + x.a + ' carries one.'), slip((x.AA + x.Aa) / c.N, 'That counts individuals with at least one ' + x.A + '. Count alleles: 2 × ' + x.A + x.A + ' + ' + x.A + x.a + ', out of 2N.'), slip((2 * x.AA + x.Aa) / c.N, 'Divide by the number of alleles, 2N = ' + (2 * c.N) + ', not by N.'), slip(Math.sqrt(x.AA / c.N), 'The square root shortcut assumes equilibrium. You have every genotype counted, so count alleles.')]),
        help(num('q', 'q (frequency of ' + x.a + ')', c.q, 2), 'q = 1 − p.', [slip(x.aa / c.N, 'That counts individuals, not alleles. q = 1 − p.')]),
        help(num('pq2', '2pq (expected heterozygote frequency)', c.pq2, 2), 'Multiply p × q, then double it.', [slip(c.p * c.q, 'That is pq. Double it: there are two ways to be heterozygous.'), slip(x.Aa / c.N, 'That is the observed heterozygote share. This step asks what equilibrium predicts: 2pq.')]),
        help(num('het', 'Expected number of heterozygotes', c.pq2 * c.N, 0, '', '5.A', { rel: 0.02 }), 'Expected number = 2pq × N = 2pq × ' + c.N + '.', [slip(c.p * c.q * c.N, 'You used pq. Use 2pq × N.')])],
      steps: [
        'Count alleles: each individual has two. Total alleles = 2 × ' + c.N + ' = ' + (2 * c.N) + '.',
        x.A + ' alleles = 2 × ' + x.AA + ' (homozygous) + ' + x.Aa + ' (heterozygous) = ' + (2 * x.AA + x.Aa) + '. p = ' + (2 * x.AA + x.Aa) + ' / ' + (2 * c.N) + ' = <b>' + F(c.p, 3) + '</b>.',
        'q = 1 − p = <b>' + F(c.q, 3) + '</b>. (Check: ' + x.a + ' alleles = 2 × ' + x.aa + ' + ' + x.Aa + ' = ' + (2 * x.aa + x.Aa) + ', and ' + (2 * x.aa + x.Aa) + ' / ' + (2 * c.N) + ' = ' + F(c.q, 3) + '.)',
        'If the population were in Hardy-Weinberg equilibrium, the heterozygote frequency would be 2pq = 2 × ' + F(c.p, 3) + ' × ' + F(c.q, 3) + ' = <b>' + F(c.pq2, 3) + '</b>.',
        'Expected heterozygotes = 2pq × N = ' + F(c.pq2, 3) + ' × ' + c.N + ' = <b>' + F(c.pq2 * c.N, 0) + '</b>; ' + x.Aa + ' were observed. Comparing observed and expected counts (for example with chi-square) tests whether the population is in equilibrium.'
      ],
      table: tableHtml(['Genotype', 'Number of individuals'], [[x.A + x.A, String(x.AA)], [x.A + x.a, String(x.Aa)], [x.a + x.a, String(x.aa)]], x.caption || '')
    };
  }
  function genHw(r, c){
    var N = r.int(c.N[0], c.N[1]);
    if(c.mode === 'recessive'){
      var q2 = r.real(c.q2[0], c.q2[1]), aff = Math.max(1, Math.round(q2 * N));
      return { kind: 'hw', mode: 'recessive', N: N, affected: aff, text: fill(c.text, { N: N, affected: aff }) };
    }
    var p = r.real(c.p[0], c.p[1]), q = 1 - p, dev = r.real(-0.08, 0.08);
    var AA = Math.round(N * p * p), Aa = Math.max(1, Math.round(N * (2 * p * q) * (1 + dev))), aa = Math.max(0, N - AA - Aa);
    var out = { kind: 'hw', mode: 'counts', AA: AA, Aa: Aa, aa: aa, A: c.A, a: c.a, text: fill(c.text, { N: AA + Aa + aa }) };
    // Incomplete or codominance: each genotype has its own phenotype (no carriers, no recessive trait).
    if(c.phen) out.phen = c.phen.slice();
    return out;
  }

  /* -------------------------------------------- 7. Simpson's diversity */
  function simpson(x){
    var s = M.simpson(x.species.map(function(sp){ return sp.n; }));
    var rows = x.species.map(function(sp, i){ return [sp.name, String(sp.n), F(s.props[i], 3), F(s.squares[i], 4)]; });
    rows.push(['Total', String(s.N), '1.000', '<b>' + F(s.sumSq, 4) + '</b>']);
    return {
      parts: [help(num('N', 'Total number of organisms (N)', s.N, 0, '', '5.A', { exact: true }), 'Add the counts of every species.', [slip(x.species.length, 'That is the number of species. N is the number of organisms.')]),
        help(num('sum', 'Σ(n/N)²', s.sumSq, 3, '', '5.A', { rel: 0.02 }), 'For each species divide its count by N, square that, then add the squares.', [slip(1, 'The proportions add to 1. Square each one before adding.'), slip(M.sum(x.species.map(function(sp){ return sp.n * sp.n; })), 'You squared the counts. Square the proportions n/N.')]),
        help(num('D', 'Simpson’s diversity index (D)', s.D, 2, '', '5.A', { rel: 0.02 }), 'D = 1 − Σ(n/N)².', [slip(s.sumSq, 'That is Σ(n/N)². D = 1 minus it.'), slip(1 / s.sumSq, 'That is the inverse index, 1/Σ(n/N)². Here D = 1 − Σ(n/N)².')])],
      steps: [
        'N = ' + x.species.map(function(sp){ return sp.n; }).join(' + ') + ' = <b>' + s.N + '</b>.',
        'For each species, divide its count by N, then square it:' + tableHtml(['Species', 'n', 'n/N', '(n/N)²'], rows),
        'D = 1 − Σ(n/N)² = 1 − ' + F(s.sumSq, 4) + ' = <b>' + F(s.D, 2) + '</b>.',
        'D runs from 0 (one species only) toward 1 (many species, evenly represented). It rises with both more species (richness) and more even counts (evenness).'
      ],
      table: tableHtml(['Species', 'Number counted'], x.species.map(function(sp){ return [sp.name, String(sp.n)]; }), x.caption || '')
    };
  }
  function genSimpson(r, c){
    var k = r.int(c.k[0], c.k[1]), names = r.shuffle(c.species).slice(0, k), even = r() < 0.5;
    var sp = names.map(function(nm){ return { name: nm, n: even ? r.int(c.count[0] + 5, Math.round(c.count[1] / 2)) : r.int(c.count[0], c.count[1]) }; });
    return { kind: 'simpson', species: sp, text: c.text };
  }


  /* -------------------------------------------- 8. energy flow (the 10% rule; practice depth 2026-12-16)
     Energy flow simulator, Test yourself "10% rule practice" (docs/tools-v2-bio-energy-flow-brief.md, "Practice
     depth"). One food chain per context (organisms bottom up, kcal/m²/yr). Modes, picked at random per problem:
       up     energy stored by the producers; the energy at a level n transfers up (× 0.1 per transfer)
       down   what a top level needs; what the producers must store (× 10 per transfer down)
       npp    GPP and the producers' respiration; NPP, then the primary consumers' share (10% of NPP, not GPP)
       eff    two measured levels; the transfer efficiency in percent, and above or below the 10% rule
       level  the producers' energy and an amount; which level receives that amount (choice) */
  var EF_LEVELS = ['producers', 'primary consumers', 'secondary consumers', 'tertiary consumers', 'quaternary consumers'];
  var EF_U = 'kcal/m²/yr';
  function big(x){ var s = String(M.round(x, 6)); var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); }
  function efName(c, k){ return c.chain[k] + ' (' + EF_LEVELS[k] + ')'; }
  function genEf(r, c){
    var mode = r.pick(c.modes || ['up', 'down', 'npp', 'eff', 'level']), top = c.chain.length - 1;
    if(mode === 'up') return { kind: 'ef', mode: mode, chain: c.chain.slice(), e0: r.pick([1000, 2000, 2500, 4000, 5000, 8000, 10000, 12000, 15000, 20000, 25000, 40000, 50000]), n: r.int(1, top) };
    if(mode === 'down') return { kind: 'ef', mode: mode, chain: c.chain.slice(), need: r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50]), n: r.int(2, top) };
    if(mode === 'npp') return { kind: 'ef', mode: mode, chain: c.chain.slice(), gpp: r.pick([4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000, 24000, 30000]), rPct: r.pick([35, 40, 45, 55, 60, 65]) };
    if(mode === 'eff'){
      var k = r.int(0, top - 1), ea = r.pick([2000, 2500, 4000, 5000, 6000, 8000, 10000, 12000]) / Math.pow(10, k), pct = r.pick([5, 6, 8, 12, 14, 15, 16, 18, 20]);
      return { kind: 'ef', mode: mode, chain: c.chain.slice(), k: k, ea: ea, eb: M.round(ea * pct / 100, 6) };
    }
    return { kind: 'ef', mode: 'level', chain: c.chain.slice(), e0: r.pick([1000, 5000, 10000, 20000, 50000, 100000]), n: r.int(1, top) };
  }
  function ef(x){
    var C = x.chain, Fk = function(v){ return big(v); };
    if(x.mode === 'up'){
      var n = x.n, ans = x.e0 * Math.pow(0.1, n);
      return { parts: [
        help(num('t', 'Number of transfers from the ' + C[0] + ' to the ' + C[n], n, 0, '', '6.A', { exact: true }), 'Count the feeding steps (the arrows), not the levels.', [slip(n + 1, 'That counts the levels. Count the arrows between them: ' + n + '.')]),
        help(num('e', 'Energy reaching the ' + C[n], ans, 2, EF_U, '6.C', { rel: 0.001 }), 'Multiply the producers\' energy by 0.1 once for each transfer.', [slip(x.e0 * Math.pow(0.1, n + 1), 'One factor of 0.1 too many: ' + n + ' transfers, ' + n + ' factors.'), slip(n > 1 ? x.e0 * Math.pow(0.1, n - 1) : x.e0, 'One transfer short.'), slip(x.e0 * Math.pow(0.9, n), 'The 90% is what is lost at each step. Keep 10% (× 0.1).')])],
        steps: ['The energy passes ' + n + ' feeding step' + (n > 1 ? 's' : '') + ': ' + C.slice(0, n + 1).join(' → ') + '.', Fk(x.e0) + ' × ' + Array(n + 1).join('0.1 × ').slice(0, -3) + ' = <b>' + Fk(ans) + ' ' + EF_U + '</b>.', 'That is ' + M.round(100 * Math.pow(0.1, n), 4) + '% of the producers\' energy; the rest left the chain, mostly as heat from cellular respiration.'] };
    }
    if(x.mode === 'down'){
      var m = x.n, need = x.need * Math.pow(10, m);
      return { parts: [
        help(num('e', 'Energy the ' + C[0] + ' must store', need, 0, EF_U, '6.C', { rel: 0.001 }), 'Going down the chain, each level must hold 10 times the energy of the level above it. Multiply by 10 once per transfer.', [slip(x.need * Math.pow(10, m + 1), 'One factor of 10 too many: count the transfers, not the levels.'), slip(x.need * Math.pow(0.1, m), 'That multiplies by 0.1, as if energy went up. Going down to the producers, multiply by 10 per step.'), slip(x.need * Math.pow(10, m - 1), 'One transfer short.')])],
        steps: ['The ' + C[m] + ' are ' + m + ' feeding steps above the ' + C[0] + '.', 'Each level below holds 10 times the level above: ' + Fk(x.need) + ' × ' + Array(m + 1).join('10 × ').slice(0, -3) + ' = <b>' + Fk(need) + ' ' + EF_U + '</b>.'] };
    }
    if(x.mode === 'npp'){
      var resp = x.gpp * x.rPct / 100, npp = x.gpp - resp, c1 = npp * 0.1;
      return { parts: [
        help(num('npp', 'Net primary productivity (NPP) of the ' + C[0], npp, 0, EF_U, '6.C', { rel: 0.001 }), 'NPP = GPP − the producers\' own respiration.', [slip(x.gpp + resp, 'Respiration is used up, not added: NPP = GPP − respiration.'), slip(resp, 'That is the energy used in respiration. NPP is what is left: GPP − respiration.')]),
        help(num('c1', 'Energy reaching the ' + C[1] + ' (10% rule)', c1, 0, EF_U, '6.C', { rel: 0.001 }), 'Consumers get only what the producers store: 10% of the NPP.', [slip(x.gpp * 0.1, 'Consumers can only eat what the producers stored: take 10% of the NPP, not of the GPP.'), slip(npp, 'That is the NPP itself. Take 10% of it.')])],
        steps: ['Respiration = ' + x.rPct + '% of ' + Fk(x.gpp) + ' = ' + Fk(resp) + ' ' + EF_U + '.', 'NPP = GPP − respiration = ' + Fk(x.gpp) + ' − ' + Fk(resp) + ' = <b>' + Fk(npp) + ' ' + EF_U + '</b>.', C[1].charAt(0).toUpperCase() + C[1].slice(1) + ': ' + Fk(npp) + ' × 0.1 = <b>' + Fk(c1) + ' ' + EF_U + '</b>. The energy used in respiration left as heat; it never reaches consumers.'] };
    }
    if(x.mode === 'eff'){
      var pc = x.eb / x.ea * 100, above = pc > 10;
      return { parts: [
        help(num('pct', 'Transfer efficiency from the ' + C[x.k] + ' to the ' + C[x.k + 1], pc, 1, '%', '6.C', { rel: 0.002 }), 'Efficiency = energy in the higher level ÷ energy in the lower level × 100.', [slip(x.ea / x.eb * 100, 'Upside down: divide the higher level\'s energy by the lower level\'s.'), slip(x.eb / x.ea, 'That is the fraction; multiply by 100 for a percent.')]),
        help(choice('cmp', 'Compared with the 10% rule, this transfer is', ['more efficient than 10%', 'less efficient than 10%'], above ? 0 : 1, '6.D'), 'Compare your percent with 10.')],
        steps: ['Efficiency = ' + Fk(x.eb) + ' ÷ ' + Fk(x.ea) + ' × 100 = <b>' + F(pc, 1) + '%</b>.', F(pc, 1) + '% is ' + (above ? 'above' : 'below') + ' 10%. The 10% rule is an average; real transfers range from about 5% to 20%.'] };
    }
    var e = x.e0 * Math.pow(0.1, x.n), opts = C.slice(1).map(function(o, i){ return o + ' (' + EF_LEVELS[i + 1] + ')'; });
    return { parts: [
      help(choice('lvl', 'Which organisms receive about ' + Fk(e) + ' ' + EF_U + '?', opts, x.n - 1, '6.A'), 'Each transfer keeps a tenth: count how many times you divide ' + Fk(x.e0) + ' by 10 to reach ' + Fk(e) + '.')],
      steps: [Fk(x.e0) + ' → ' + C.slice(1, x.n + 1).map(function(o, i){ return Fk(x.e0 * Math.pow(0.1, i + 1)) + ' (' + o + ')'; }).join(' → ') + '.', 'So ' + Fk(e) + ' ' + EF_U + ' reaches the <b>' + efName(x, x.n) + '</b>, ' + x.n + ' transfer' + (x.n > 1 ? 's' : '') + ' above the producers.'] };
  }
  function efText(x){
    var C = x.chain;
    if(x.mode === 'up') return '<p>In a food chain of ' + C.join(' → ') + ', the ' + C[0] + ' store ' + big(x.e0) + ' ' + EF_U + ' in new tissue. Use the 10% rule: about 10% of the energy stored at one level is stored by the level that eats it.</p>';
    if(x.mode === 'down') return '<p>In a food chain of ' + C.join(' → ') + ', the ' + C[x.n] + ' (' + EF_LEVELS[x.n] + ') must store ' + big(x.need) + ' ' + EF_U + ' to survive. If 10% of the energy passes up each level, how much energy must the ' + C[0] + ' store?</p>';
    if(x.mode === 'npp') return '<p>The ' + C[0] + ' at the base of a food chain (' + C.join(' → ') + ') capture ' + big(x.gpp) + ' ' + EF_U + ' in photosynthesis (gross primary productivity, GPP) and use ' + x.rPct + '% of it in their own cellular respiration.</p>';
    if(x.mode === 'eff') return '<p>In a food chain of ' + C.join(' → ') + ', researchers measured the energy stored each year: the ' + C[x.k] + ' store ' + big(x.ea) + ' ' + EF_U + ' and the ' + C[x.k + 1] + ' that eat them store ' + big(x.eb) + ' ' + EF_U + '.</p>';
    return '<p>In a food chain of ' + C.join(' → ') + ', the ' + C[0] + ' store ' + big(x.e0) + ' ' + EF_U + '. About 10% of the energy stored at each level passes to the level above.</p>';
  }
  function genEfT(r, c){ var x = genEf(r, c); x.text = efText(x); return x; }

  /* -------------------------------------------- 9. meiosis and nondisjunction (count the chromosomes; 2026-12-21)
     Meiosis and nondisjunction simulator, Test yourself "Count the chromosomes"
     (docs/tools-v2-bio-meiosis-nondisjunction-brief.md). One organism per context, with its diploid number n2
     (sex chromosomes counted in, as karyotypes count them). Modes, picked at random per problem:
       mi        one pair fails to separate in meiosis I: the n + 1 and n − 1 gametes, and how many are normal (0)
       mii       one chromosome's sisters fail to separate in meiosis II in one cell: the cells after meiosis I (n),
                 the n + 1 gamete, and how many are normal (2)
       diagnose  four gametes' chromosome numbers: which division went wrong (or neither), and how many are abnormal
       zygote    an n + 1, n − 1 or normal gamete meets a normal gamete: the zygote's number and its name
       lineups   independent assortment alone: how many different gametes, 2ⁿ (contexts with lineups: true)
     Added in the review fixes (2026-12-22, depth):
       stage     one cell of an abnormal meiosis at metaphase II or as a gamete: its chromosomes and chromatids
       origin    the inverse: the n + 1 gamete holds two homologs (meiosis I) or two identical sisters (meiosis II);
                 which division, its partner gamete and how many of the four are normal
       sex       (contexts with xy: true, mammals) X and Y nondisjunction in the father or the mother: the zygote's sex
                 chromosomes and its chromosome number
       sexinv    the inverse: an XXY, XYY or XXX child with where its chromosomes came from: which parent and division
       named     (contexts with named: true, human) trisomy 21, 18 or 13: copies, total, the gamete, the gametes made
       luinv     the inverse of lineups: 2ⁿ kinds of gametes given, the pairs and 2n
       lumat     the chance a gamete gets only maternal chromosomes (1 in 2ⁿ) and how many kinds are mixed (2ⁿ − 2)
       luzyg     two parents' gametes: 2ⁿ × 2ⁿ zygote combinations (n of 12 or less) */
  var MEI_WHEN = ['Meiosis I: a pair of homologs stayed together', 'Meiosis II: a pair of sister chromatids stayed together', 'Neither: every pair separated'];
  var MEI_ZYG = ['Trisomy: three copies of one chromosome', 'Monosomy: one copy of one chromosome', 'Neither: two copies of every chromosome'];
  var MEI_SEXK = ['XX', 'XY', 'XXY', 'XYY', 'XXX', 'XO'];
  var MEI_SEXNAME = { XXY: 'Klinefelter syndrome', XO: 'Turner syndrome', XXX: 'triple X syndrome', XYY: 'XYY syndrome (often no obvious signs)' };
  var MEI_WHO = ['The father, in meiosis I', 'The father, in meiosis II', 'The mother, in meiosis I', 'The mother, in meiosis II'];
  var MEI_SEXINV = [
    { k: 'XYY', ev: 'Its two Y chromosomes both came from its father.', who: 1 },
    { k: 'XXY', ev: 'One X and the Y came from its father.', who: 0 },
    { k: 'XXX', ev: 'Two of its X chromosomes came from its father.', who: 1 },
    { k: 'XXY', ev: 'Both X chromosomes came from its mother, and they are her two different X chromosomes (one from each of her parents).', who: 2 },
    { k: 'XXY', ev: 'Both X chromosomes came from its mother, and they are identical copies of one of her X chromosomes.', who: 3 }];
  var MEI_TRI = [{ c: 21, name: 'Down syndrome' }, { c: 18, name: 'Edwards syndrome' }, { c: 13, name: 'Patau syndrome' }];
  function art(w, cap){ var a = /^[aeiou]/i.test(w) ? 'an' : 'a'; return (cap ? a.charAt(0).toUpperCase() + a.slice(1) : a) + ' ' + w; }
  function meiShuffle(r, a, b){ return r.int(0, 1) ? [a, b] : [b, a]; }
  /* the sex chromosomes of a zygote from two gametes ('O' is a gamete with none): X's first, then Y's */
  function meiKary(a, b){ var s = (a === 'O' ? '' : a) + (b === 'O' ? '' : b), k = s.replace(/[^X]/g, '') + s.replace(/[^Y]/g, ''); return k.length === 1 ? k + 'O' : k; }
  function meiTree(r, x, n, where){
    x.where = where;
    if(where === 'I'){ x.cells = meiShuffle(r, n + 1, n - 1); x.gametes = [x.cells[0], x.cells[0], x.cells[1], x.cells[1]]; }
    else if(where === 'II'){ x.cell = r.int(0, 1); x.cells = [n, n]; var t = meiShuffle(r, n + 1, n - 1); x.gametes = x.cell ? [n, n, t[0], t[1]] : [t[0], t[1], n, n]; }
    else { x.cells = [n, n]; x.gametes = [n, n, n, n]; }
  }
  function genMei(r, c){
    var n2 = c.n2, n = n2 / 2;
    var modes = c.modes || ['mi', 'mii', 'diagnose', 'zygote', 'stage', 'origin'].concat(c.lineups ? ['lineups', 'luinv', 'lumat'] : []).concat(c.lineups && n <= 12 ? ['luzyg'] : []).concat(c.xy ? ['sex', 'sexinv'] : []).concat(c.named ? ['named'] : []);
    var mode = r.pick(modes), x = { kind: 'mei', mode: mode, org: c.organism, n2: n2, n: n };
    if(mode === 'mi'){ meiTree(r, x, n, 'I'); x.ask = { g0: 1, g1: 1, g2: 1, g3: 1, c0: 1, c1: 1 }; }
    else if(mode === 'mii'){ meiTree(r, x, n, 'II'); x.ask = { c0: 1, c1: 1, g0: 1, g1: 1, g2: 1, g3: 1 }; }
    else if(mode === 'diagnose'){ meiTree(r, x, n, r.pick(['I', 'I', 'II', 'II', 'none'])); x.ask = { c0: 1, c1: 1 }; }
    else if(mode === 'zygote'){ x.gam = r.pick([n + 1, n + 1, n - 1, n - 1, n]); }
    else if(mode === 'stage'){
      meiTree(r, x, n, r.pick(['I', 'II'])); x.at = r.pick(['metII', 'gamete']);
      x.side = x.where === 'II' && x.at === 'metII' ? 'plus' : r.pick(['plus', 'minus']);
      x.chr = x.where === 'II' && x.at === 'metII' ? n : x.side === 'plus' ? n + 1 : n - 1;
      x.ctd = x.at === 'metII' ? 2 * x.chr : x.chr;
      var fk = x.at === 'metII' ? 'c' + (x.where === 'II' ? x.cell : x.cells.indexOf(x.chr)) : 'g' + x.gametes.indexOf(x.chr);
      x.focus = fk; x.ask = { c0: 1, c1: 1, g0: 1, g1: 1, g2: 1, g3: 1 };   // every number hidden: the others would give the answer away
    }
    else if(mode === 'origin'){ meiTree(r, x, n, r.pick(['I', 'II'])); x.from = r.pick(['mother', 'father']); x.chrom = r.int(1, Math.max(1, Math.min(n - 1, 20))); x.ask = { c0: 1, c1: 1, g0: 1, g1: 1, g2: 1, g3: 1 }; }
    else if(mode === 'sex'){
      x.parent = r.pick(['father', 'mother']); x.where = r.pick(['I', 'II']); x.extra = r.int(0, 2) > 0;
      if(x.parent === 'father'){ x.sc = x.where === 'II' ? r.pick(['X', 'Y']) : 'XY'; x.gam = x.extra ? (x.where === 'I' ? 'XY' : x.sc + x.sc) : 'O'; x.other = 'X'; }
      else { x.gam = x.extra ? 'XX' : 'O'; x.other = x.extra ? r.pick(['X', 'Y']) : 'X'; }
      x.kary = meiKary(x.gam, x.other);
    }
    else if(mode === 'sexinv'){ x.case = r.int(0, MEI_SEXINV.length - 1); x.kary = MEI_SEXINV[x.case].k; }
    else if(mode === 'named'){ x.tri = r.int(0, MEI_TRI.length - 1); x.where = r.pick(['I', 'II']); }
    return x;
  }
  function mei(x){
    var n = x.n, n2 = x.n2, O = x.org, aO = art(O), AO = art(O, true), nm = function(v){ return v === n ? 'n' : v > n ? 'n + 1' : 'n − 1'; };
    if(x.mode === 'mi') return { parts: [
      helpN(num('plus', 'Chromosomes in each gamete that got both homologs of the pair', n + 1, 0, '', '6.A', { exact: true }), 'A gamete normally gets one chromosome of each pair: n = ' + n + '. This one got both copies of one pair: one more.', [slip(n2 + 1, 'That is a zygote with an extra chromosome (2n + 1). A gamete starts from n = ' + n + '.'), slip(n, 'That is a normal gamete. This one carries both copies of one pair.')]),
      helpN(num('minus', 'Chromosomes in each gamete that got neither', n - 1, 0, '', '6.A', { exact: true }), 'The cell on the other side got no copy of that pair: one fewer than n = ' + n + '.', [slip(n2 - 1, 'That is a zygote missing a chromosome (2n − 1). A gamete starts from n = ' + n + '.'), slip(n, 'That is a normal gamete. This one lacks that pair.')]),
      helpN(num('normal', 'How many of the four gametes have the normal number?', 0, 0, '', '6.A', { exact: true }), 'Both cells after meiosis I already have the wrong number, and meiosis II only splits sister chromatids.', [slip(2, 'Two normal gametes is the meiosis II pattern. After a meiosis I error both cells are already wrong.'), slip(1, 'Meiosis II passes each cell\'s wrong number on to both of its gametes: none is normal.'), slip(4, 'The pair that stayed together leaves both cells with the wrong number.')])],
      steps: [AO + ' cell has 2n = ' + n2 + ', so a normal gamete has n = ' + n + '.', 'In meiosis I the homologs of one pair stay together: one cell gets ' + (n + 1) + ' chromosomes, the other ' + (n - 1) + '.', 'Meiosis II splits sister chromatids, so each cell passes its number on to both of its gametes: <b>two gametes with ' + (n + 1) + ' and two with ' + (n - 1) + '</b>; <b>none</b> is normal.'] };
    if(x.mode === 'mii') return { parts: [
      helpN(num('cells', 'Chromosomes in each cell after meiosis I', n, 0, '', '6.A', { exact: true }), 'Meiosis I went normally: the homologs separated, one of each pair per cell.', [slip(n2, 'Meiosis I halves the chromosome number: each cell gets one of each pair.'), slip(n + 1, 'Meiosis I went normally here; the error comes in meiosis II.')]),
      helpN(num('plus', 'Chromosomes in the gamete that got both sister chromatids', n + 1, 0, '', '6.A', { exact: true }), 'Each sister chromatid becomes a chromosome. This gamete got both of one chromosome\'s sisters: n + 1.', [slip(n2 + 1, 'That is a zygote (2n + 1). Start from n = ' + n + '.'), slip(n, 'That is the gamete count without the extra sister.')]),
      helpN(num('normal', 'How many of the four gametes have the normal number?', 2, 0, '', '6.A', { exact: true }), 'Only the cell where the sisters stuck makes wrong gametes; the other cell divides normally.', [slip(0, 'No gametes normal is the meiosis I pattern. Here the other cell divides normally.'), slip(1, 'The cell that went wrong makes one n + 1 and one n − 1; the other cell makes two normal gametes.'), slip(3, 'The cell that went wrong makes two abnormal gametes (n + 1 and n − 1), not one.')])],
      steps: [AO + ' cell has 2n = ' + n2 + '. Meiosis I is normal: two cells with n = ' + n + ' chromosomes, each still two chromatids.', 'In one cell the sisters of one chromosome stay together in meiosis II: that cell makes one gamete with <b>' + (n + 1) + '</b> and one with ' + (n - 1) + '.', 'The other cell divides normally: two gametes with ' + n + '. So <b>2 of the 4</b> gametes are normal.'] };
    if(x.mode === 'diagnose'){
      var w = x.where === 'I' ? 0 : x.where === 'II' ? 1 : 2, ab = x.where === 'I' ? 4 : x.where === 'II' ? 2 : 0, hi = Math.max.apply(null, x.gametes);
      return { parts: [
        help(choice('when', 'When did the error happen?', MEI_WHEN, w, '6.B'), 'Count the abnormal gametes: an error in meiosis I spoils both cells and so all four gametes; an error in meiosis II spoils one cell\'s two gametes; with every pair separating, all four have n = ' + n + '.'),
        helpN(num('zyg', 'If the gamete with the most chromosomes fuses with a normal gamete, how many chromosomes does the zygote have?', hi + n, 0, '', '6.A', { exact: true }), 'Fertilization adds a normal gamete\'s n = ' + n + ' to the gamete\'s own number.', [slip(2 * hi, 'The other gamete is normal: add n = ' + n + ', not ' + hi + ' again.'), slip(n2, 'That is a normal zygote. Add ' + hi + ' and ' + n + '.')])],
        steps: ['Normal gametes of ' + aO + ' have n = ' + n + ' (half of 2n = ' + n2 + ').', 'The four gametes have ' + x.gametes.join(', ') + ': ' + (ab ? ab + ' differ from ' + n : 'all are normal') + '.', x.where === 'I' ? 'All four are wrong in pairs (' + (n + 1) + ', ' + (n + 1) + ', ' + (n - 1) + ', ' + (n - 1) + '): <b>meiosis I</b>, where a pair of homologs stayed together and both cells got the wrong number.' : x.where === 'II' ? 'Two are normal and the other two are ' + (n + 1) + ' and ' + (n - 1) + ', from one cell: <b>meiosis II</b>, where one chromosome\'s sister chromatids stayed together in that cell.' : 'Every gamete has n = ' + n + ': <b>no error</b>.', 'The gamete with the most chromosomes has ' + hi + '; with a normal gamete: ' + hi + ' + ' + n + ' = <b>' + (hi + n) + '</b>' + (hi > n ? ' (2n + 1, a trisomy).' : ' (2n, normal).')] };
    }
    if(x.mode === 'zygote'){
      var z = x.gam + n, nmI = x.gam > n ? 0 : x.gam < n ? 1 : 2;
      return { parts: [
        helpN(num('z', 'Chromosomes in the zygote', z, 0, '', '6.A', { exact: true }), 'Fertilization adds the two gametes together: ' + x.gam + ' + ' + n + '.', [slip(x.gam * 2, 'The other gamete is normal (n = ' + n + '): add ' + x.gam + ' and ' + n + '.'), slip(n2, 'That is a normal zygote. Add the two gametes: ' + x.gam + ' + ' + n + '.')]),
        help(choice('name', 'The zygote has', MEI_ZYG, nmI, '6.B'), 'Compare with 2n = ' + n2 + ': one chromosome extra means three copies of one chromosome; one missing means a single copy; the same number means two copies of each.')],
        steps: ['The gamete has ' + x.gam + ' chromosomes (' + nm(x.gam) + '); the normal gamete has n = ' + n + '.', 'Zygote: ' + x.gam + ' + ' + n + ' = <b>' + z + '</b> chromosomes, against 2n = ' + n2 + '.', nmI === 0 ? 'One extra: three copies of one chromosome, a <b>trisomy</b> (2n + 1). In humans, trisomy 21 causes Down syndrome.' : nmI === 1 ? 'One missing: a single copy of one chromosome, a <b>monosomy</b> (2n − 1).' : 'Two copies of every chromosome: a normal zygote, <b>neither</b>.'] };
    }
    if(x.mode === 'stage'){
      var met = x.at === 'metII', ii = x.where === 'II';
      var who = met ? (ii ? 'the cell where the sisters will stick, at metaphase II' : 'the cell after meiosis I that got ' + (x.side === 'plus' ? 'both homologs' : 'neither homolog') + ', at metaphase II') : 'the gamete that got ' + (x.side === 'plus' ? (ii ? 'both sisters' : 'both homologs') : (ii ? 'neither sister' : 'neither homolog'));
      return { parts: [
        helpN(num('chr', 'Chromosomes in ' + who, x.chr, 0, '', '6.A', { exact: true }), met ? (ii ? 'At metaphase II the error has not happened yet: meiosis I was normal, so this cell has one of each pair.' : 'Count after meiosis I: the stuck pair went to one cell together. Count each chromosome once, whatever its chromatids.') : 'A gamete gets one chromatid of each chromosome its cell had, and each chromatid is now a chromosome.',
          [slip(n2, 'That is the parent cell (2n). The cells after meiosis I have about half.'), met && ii ? slip(n + 1, 'The sisters have not stuck yet at metaphase II; this cell still has n = ' + n + '.') : slip(n, 'That is the normal number. Count the stuck pair or chromosome in.'), slip(2 * x.chr, 'That counts chromatids. A chromosome with two chromatids is still one chromosome.')]),
        helpN(num('ctd', 'Chromatids (DNA molecules) in that cell', x.ctd, 0, '', '6.A', { exact: true }), met ? 'At metaphase II every chromosome still has its two sister chromatids: two DNA molecules each.' : 'After meiosis II each chromosome is a single chromatid: one DNA molecule each.',
          [met ? slip(x.chr, 'At metaphase II each chromosome still has two sister chromatids: double it.') : slip(2 * x.chr, 'In a gamete the sisters have separated: one chromatid per chromosome.'), slip(2 * n2, 'That is the parent cell after S phase (2 × 2n).')])],
        steps: [AO + ' cell has 2n = ' + n2 + ' (n = ' + n + ').', ii ? 'Meiosis I is normal: each cell gets n = ' + n + ' chromosomes, each with two sister chromatids.' : 'In meiosis I one pair stays together: one cell gets ' + (n + 1) + ' chromosomes, the other ' + (n - 1) + ', each chromosome still with two sister chromatids.',
          met ? (ii ? 'At metaphase II the sisters are still joined; the error comes at anaphase II. This cell has <b>' + x.chr + '</b> chromosomes and 2 × ' + x.chr + ' = <b>' + x.ctd + '</b> chromatids.' : 'At metaphase II this cell has <b>' + x.chr + '</b> chromosomes, each two chromatids: <b>' + x.ctd + '</b> chromatids.') : (ii ? 'At anaphase II the stuck sisters go together, so one gamete gets ' + (n + 1) + ' and its partner ' + (n - 1) + '.' : 'Meiosis II splits the sisters, so each gamete keeps its cell\'s number.') + ' This gamete: <b>' + x.chr + '</b> chromosomes, each a single chromatid: <b>' + x.ctd + '</b> DNA molecules.'] };
    }
    if(x.mode === 'origin'){
      var oi = x.where === 'I';
      return { parts: [
        help(choice('when', 'In which division did the chromosomes fail to separate?', MEI_WHEN, oi ? 0 : 1, '6.B'), 'Homologs (one from each parent) separate in meiosis I; identical sister chromatids separate in meiosis II.'),
        helpN(num('mate', 'Its partner gamete (from the same cell after meiosis I): how many chromosomes?', oi ? n + 1 : n - 1, 0, '', '6.A', { exact: true }), oi ? 'After a meiosis I error the cell with the extra chromosome passes it on to both of its gametes.' : 'The stuck sisters went to one gamete, so its partner from the same meiosis II got none of that chromosome.',
          [slip(n, 'Is that cell normal? Think about which division went wrong.'), slip(oi ? n - 1 : n + 1, oi ? 'That is a gamete from the other cell. The same cell gives both of its gametes the extra chromosome.' : 'That would be a meiosis I pattern, where both gametes of a cell share the extra chromosome.')]),
        helpN(num('normal', 'How many of the four gametes from that meiosis have the normal number?', oi ? 0 : 2, 0, '', '6.A', { exact: true }), 'A meiosis I error spoils both cells; a meiosis II error spoils only one cell\'s two gametes.', [slip(oi ? 2 : 0, oi ? 'Two normal is the meiosis II pattern.' : 'None normal is the meiosis I pattern.'), slip(oi ? 1 : 3, 'Gametes go wrong in pairs from one cell: count again.')])],
        steps: ['A gamete of ' + aO + ' normally has n = ' + n + '; this one has ' + (n + 1) + ', with two copies of chromosome ' + x.chrom + '.', oi ? 'The two copies came from different parents: they are <b>homologs</b>. Homologs separate in <b>meiosis I</b>, so that is where it went wrong.' : 'The two copies are identical copies of one chromosome: <b>sister chromatids</b>. Sisters separate in <b>meiosis II</b>, so that is where it went wrong.',
          oi ? 'Both cells after meiosis I were wrong (' + (n + 1) + ' and ' + (n - 1) + '), and each passed its number to both of its gametes: the partner gamete has <b>' + (n + 1) + '</b>, and <b>0</b> of the four are normal.' : 'Meiosis I was normal. In this cell one gamete got both sisters (' + (n + 1) + ') and its partner got none: <b>' + (n - 1) + '</b>. The other cell made two normal gametes: <b>2</b> of the four.'] };
    }
    if(x.mode === 'sex'){
      var fa = x.parent === 'father', zz = x.gam === 'O' ? n2 - 1 : n2 + 1, hu = /^human$/.test(O), nk = MEI_SEXNAME[x.kary];
      return { parts: [
        help(choice('kary', 'Sex chromosomes of the zygote', MEI_SEXK, MEI_SEXK.indexOf(x.kary), '6.B'), 'Write the abnormal gamete\'s sex chromosomes, then add the normal gamete\'s one: ' + (x.gam === 'O' ? 'none' : x.gam) + ' + ' + x.other + '.'),
        helpN(num('z', 'Chromosomes in the zygote', zz, 0, '', '6.A', { exact: true }), 'Start from 2n = ' + n2 + ': one sex chromosome extra adds one; one missing takes one away.', [slip(n2, 'Count the sex chromosomes: the zygote does not have exactly two.'), slip(x.gam === 'O' ? n2 + 1 : n2 - 1, x.gam === 'O' ? 'This gamete had no sex chromosome: one fewer, not one more.' : 'This gamete had an extra sex chromosome: one more.')])],
        steps: [fa ? 'The father is XY. ' + (x.where === 'I' ? 'In meiosis I the X and Y (a homologous pair) go to the same cell: two sperm get <b>XY</b> and two get no sex chromosome (O).' : 'Meiosis I is normal: one cell gets the X, the other the Y. In meiosis II the ' + x.sc + '\'s sister chromatids stay together: one sperm gets <b>' + x.sc + x.sc + '</b> and one gets none (O).') : 'The mother is XX. ' + (x.where === 'I' ? 'In meiosis I her two X chromosomes go to the same cell, so the egg gets <b>XX</b> or no X (O).' : 'Meiosis I is normal. In meiosis II an X\'s sister chromatids stay together, so the egg gets <b>XX</b> or no X (O).'),
          'This ' + (fa ? 'sperm' : 'egg') + ' (' + (x.gam === 'O' ? 'no sex chromosome' : x.gam) + ') meets a normal ' + (fa ? 'egg' : 'sperm') + ' (' + x.other + '): <b>' + x.kary + '</b>, with ' + n2 + (x.gam === 'O' ? ' − 1' : ' + 1') + ' = <b>' + zz + '</b> chromosomes.' + (hu && nk ? ' In humans, ' + x.kary + ' is ' + nk + '.' : '')] };
    }
    if(x.mode === 'sexinv'){
      var cs = MEI_SEXINV[x.case], fa2 = cs.who < 2;
      return { parts: [
        help(choice('who', 'Whose meiosis went wrong, and in which division?', MEI_WHO, cs.who, '6.B'), 'A father is XY: his meiosis I error puts X and Y in one sperm; a meiosis II error gives XX or YY. A mother is XX: meiosis I puts her two different X chromosomes together; meiosis II puts two identical copies of one X together.'),
        helpN(num('gam', 'Chromosomes in the gamete with the error', n + 1, 0, '', '6.A', { exact: true }), 'The gamete carried one extra sex chromosome: n + 1.', [slip(n, 'That is a normal gamete; this one carried an extra sex chromosome.'), slip(n2 + 1, 'That is the child. The gamete had half as many plus one.')]),
        helpN(num('z', 'Chromosomes in the child\'s cells', n2 + 1, 0, '', '6.A', { exact: true }), 'Three sex chromosomes instead of two: one more than 2n = ' + n2 + '.', [slip(n2, 'The child has three sex chromosomes, one more than usual.')])],
        steps: [cs.k === 'XYY' ? 'Only a father has a Y, so YY came from one sperm. A Y and a Y together are sister chromatids of his one Y: they separate in <b>meiosis II</b>.' : cs.who === 0 ? 'X and Y in one sperm: the father\'s X and Y are a homologous pair, and homologs separate in <b>meiosis I</b>.' : cs.who === 1 ? 'The father has only one X, so two X\'s from him are sister chromatids of that X: <b>meiosis II</b>.' : cs.who === 2 ? 'Her two different X chromosomes are homologs, which separate in <b>meiosis I</b>.' : 'Two identical copies of one X are sister chromatids, which separate in <b>meiosis II</b>.',
          'So the error was the <b>' + (fa2 ? 'father' : 'mother') + '\'s, in meiosis ' + (cs.who % 2 ? 'II' : 'I') + '</b>. That gamete had n + 1 = <b>' + (n + 1) + '</b> chromosomes, and the child has 2n + 1 = <b>' + (n2 + 1) + '</b>.' + (/^human$/.test(O) && MEI_SEXNAME[cs.k] ? ' In humans, ' + cs.k + ' is ' + MEI_SEXNAME[cs.k] + '.' : '') + ' (The model ignores crossing over, as these questions do.)'] };
    }
    if(x.mode === 'named'){
      var tr = MEI_TRI[x.tri], i1 = x.where === 'I';
      return { parts: [
        helpN(num('copies', 'Copies of chromosome ' + tr.c + ' in each of the child\'s cells', 3, 0, '', '6.A', { exact: true }), 'Trisomy means three copies of one chromosome.', [slip(2, 'Two copies is normal. A trisomy has one extra.')]),
        helpN(num('total', 'Chromosomes in each of the child\'s cells', n2 + 1, 0, '', '6.A', { exact: true }), 'Every other chromosome comes in two copies: 2n = ' + n2 + ', plus one.', [slip(n2, 'Count the extra chromosome ' + tr.c + '.'), slip(n2 + 2, 'Only one chromosome is extra.')]),
        helpN(num('gam', 'Chromosomes in the gamete that carried the extra chromosome ' + tr.c, n + 1, 0, '', '6.A', { exact: true }), 'A normal gamete has n = ' + n + '; this one had one more.', [slip(n, 'That is a normal gamete.'), slip(n2 + 1, 'That is the child, not the gamete.')]),
        helpN(num('many', 'If that meiosis had made four sperm (in a mother it makes one egg), how many of the four would carry an extra chromosome ' + tr.c + '?', i1 ? 2 : 1, 0, '', '6.A', { exact: true }), i1 ? 'In meiosis I the pair went to one cell, and that cell passed both homologs to both of its gametes.' : 'In meiosis II the sisters went to one gamete; its partner got none.', [slip(i1 ? 1 : 2, i1 ? 'A meiosis I error spoils both gametes of that cell.' : 'A meiosis II error gives one gamete the extra copy and its partner none.')])],
        steps: ['Trisomy ' + tr.c + ' (' + tr.name + '): <b>3</b> copies of chromosome ' + tr.c + ', so ' + n2 + ' + 1 = <b>' + (n2 + 1) + '</b> chromosomes.', 'One gamete had n + 1 = <b>' + (n + 1) + '</b>, with two copies of chromosome ' + tr.c + '; the other was normal (' + n + ').', i1 ? 'A meiosis I error: the cell that got both homologs passed them to both of its gametes, so <b>2</b> of the 4 carried the extra copy (the other two had none).' : 'A meiosis II error: one gamete got both sisters and its partner none, so <b>1</b> of the 4 carried the extra copy.'] };
    }
    var lu = Math.pow(2, n);
    if(x.mode === 'luinv') return { parts: [
      helpN(num('pairs', 'Homologous pairs (n)', n, 0, '', '6.C', { exact: true }), 'The number of kinds is 2ⁿ: find the power of 2 that gives ' + big(lu) + '.', [slip(n2, 'That is 2n, the chromosomes. Each pair doubles the kinds, so ' + big(lu) + ' = 2 to the power of the pairs.'), slip(lu / 2, 'Halving gives the kinds for one pair fewer, not the pairs.')]),
      helpN(num('dip', 'Chromosomes in a body cell (2n)', n2, 0, '', '6.C', { exact: true }), 'Each pair has two chromosomes: 2n = 2 × n.', [slip(n, 'That is n, the pairs. A body cell has two of each.')])],
      steps: ['Independent assortment alone gives 2ⁿ kinds of gametes, where n is the number of pairs.', big(lu) + ' = 2<sup>' + n + '</sup>, so <b>n = ' + n + '</b> pairs.', 'A body cell has two of each: 2n = <b>' + n2 + '</b>. (' + AO + ' does have 2n = ' + n2 + '.)'] };
    if(x.mode === 'lumat') return { parts: [
      helpN(num('onein', 'The chance a gamete gets only chromosomes this ' + O + ' inherited from its mother is 1 in', lu, 0, '', '6.C', { exact: true }), 'Each pair sends the mother\'s homolog to a given gamete with chance 1/2, independently: multiply ' + n + ' halves.', [slip(2 * n, 'That is 2 × n. The chances multiply: (1/2)ⁿ.'), slip(n, 'Each pair gives a chance of 1/2; multiply them, do not count them.'), slip(2, 'That is one pair. All ' + n + ' must go the maternal way.')]),
      helpN(num('mixed', 'How many of the ' + big(lu) + ' kinds of gametes carry chromosomes from both of its parents?', lu - 2, 0, '', '6.C', { exact: true }), 'Only two kinds are not mixed: all from its mother and all from its father.', [slip(lu - 1, 'Two kinds are unmixed: all maternal and all paternal.'), slip(lu, 'Take away the all-maternal and all-paternal kinds.')])],
      steps: ['At metaphase I each of the n = ' + n + ' pairs faces either way with chance 1/2, on its own.', 'All ' + n + ' maternal: (1/2)<sup>' + n + '</sup> = <b>1 in ' + big(lu) + '</b>.', 'Of the ' + big(lu) + ' kinds, one is all maternal and one all paternal; the other <b>' + big(lu - 2) + '</b> mix the two (before crossing over adds even more mixing).'] };
    if(x.mode === 'luzyg') return { parts: [
      helpN(num('each', 'Kinds of gametes each parent can make (independent assortment alone)', lu, 0, '', '6.C', { exact: true }), 'Each parent has n = ' + n + ' pairs: 2ⁿ kinds.', [slip(2 * n, 'That is 2 × n: use 2 to the power n.'), slip(Math.pow(2, n2), 'Use the pairs, n = ' + n + ', not 2n.')]),
      helpN(num('zyg', 'Different combinations of chromosomes possible in their offspring\'s zygotes', lu * lu, 0, '', '6.C', { exact: true }), 'Any egg can meet any sperm: multiply the kinds of each.', [slip(2 * lu, 'Any of one parent\'s kinds can pair with any of the other\'s: multiply, do not add.'), slip(lu, 'That is one parent. Multiply by the other parent\'s kinds.')])],
      steps: ['Each parent has n = ' + n + ' pairs, so each makes 2<sup>' + n + '</sup> = <b>' + big(lu) + '</b> kinds of gametes.', 'Any egg can meet any sperm: ' + big(lu) + ' × ' + big(lu) + ' = <b>' + big(lu * lu) + '</b> combinations (2<sup>' + n2 + '</sup>), before crossing over and before the chance that two parents share alleles.'] };
    return { parts: [
      helpN(num('lu', 'Different gametes from independent assortment alone', lu, 0, '', '6.C', { exact: true }), 'Each of the n = ' + n + ' pairs lines up one of 2 ways at metaphase I, independently: multiply 2 by itself n times, 2ⁿ.', [slip(2 * n, 'That is 2 × n. Each pair doubles the number of combinations: 2 to the power n.'), slip(n * n, 'That is n². The number of combinations is 2 to the power n.'), slip(Math.pow(2, n2), 'You used 2n = ' + n2 + '. Each pair counts once: 2 to the power n = ' + n + '.')])],
      steps: [AO + ' has 2n = ' + n2 + ', so n = ' + n + ' homologous pairs.', 'Each pair can face either way at metaphase I, independently of the others: 2 × 2 × … (' + n + ' times) = 2<sup>' + n + '</sup> = <b>' + big(lu) + '</b>.', 'Crossing over adds even more: it makes new combinations within a chromosome.'] };
  }
  function meiText(x){
    var O = x.org, n2 = x.n2, aO = art(O), AO = art(O, true);
    if(x.mode === 'mi') return '<p>A cell in ' + aO + ' (2n = ' + n2 + ') goes through meiosis. In meiosis I, the two homologs of one pair fail to separate and move to the same pole. Everything else goes normally.</p>';
    if(x.mode === 'mii') return '<p>A cell in ' + aO + ' (2n = ' + n2 + ') goes through meiosis. Meiosis I is normal. In meiosis II, in one of the two cells, the sister chromatids of one chromosome fail to separate. The other cell divides normally.</p>';
    if(x.mode === 'diagnose') return '<p>One cell from ' + aO + ' (2n = ' + n2 + ') made four gametes with these chromosome numbers: <b>' + x.gametes.join(', ') + '</b>. At most one chromosome failed to separate, once.</p>';
    if(x.mode === 'zygote') return '<p>In ' + aO + ' (2n = ' + n2 + '), a gamete with ' + x.gam + ' chromosomes fuses with a normal gamete at fertilization.</p>';
    if(x.mode === 'stage') return '<p>A cell in ' + aO + ' (2n = ' + n2 + ') goes through meiosis. ' + (x.where === 'I' ? 'In meiosis I, the two homologs of one pair fail to separate and move to the same pole; meiosis II is normal.' : 'Meiosis I is normal. In meiosis II, in one of the two cells, the sister chromatids of one chromosome fail to separate.') + ' Look at ' + (x.at === 'metII' ? (x.where === 'II' ? 'the cell where the sisters will fail to separate, at <b>metaphase II</b>' : 'the cell after meiosis I that got ' + (x.side === 'plus' ? 'both homologs' : 'neither homolog') + ' of that pair, at <b>metaphase II</b>') : 'the <b>gamete</b> that got ' + (x.side === 'plus' ? 'two copies' : 'no copy') + ' of that chromosome') + '.</p>';
    if(x.mode === 'origin') return '<p>A gamete from ' + aO + ' (2n = ' + n2 + ') has ' + (x.n + 1) + ' chromosomes, with two copies of chromosome ' + x.chrom + ': ' + (x.where === 'I' ? 'one that the ' + O + ' inherited from its mother and one from its father' : 'two identical copies of the chromosome ' + x.chrom + ' that the ' + O + ' inherited from its ' + x.from) + '. One chromosome failed to separate, once; ignore crossing over.</p>';
    if(x.mode === 'sex'){
      var fa = x.parent === 'father';
      return '<p>In ' + aO + ' (2n = ' + n2 + ', with XY males and XX females), ' + (fa ? 'the father\'s sex chromosomes fail to separate during sperm formation, in ' + (x.where === 'I' ? 'meiosis I (the X and the Y go to the same pole)' : 'meiosis II, in the cell with the ' + x.sc + ' (its sister chromatids go to the same pole)') + '. A sperm with ' + (x.gam === 'O' ? 'no sex chromosome' : x.gam === 'XY' ? 'both an X and a Y' : 'two ' + x.sc + ' chromosomes') + ' fertilizes a normal egg (X).' : 'the mother\'s X chromosomes fail to separate during egg formation, in ' + (x.where === 'I' ? 'meiosis I (her two X chromosomes go to the same pole)' : 'meiosis II (an X\'s sister chromatids go to the same pole)') + '. An egg with ' + (x.gam === 'O' ? 'no X' : 'two X chromosomes') + ' is fertilized by a normal sperm carrying ' + (x.other === 'X' ? 'an X' : 'a Y') + '.') + '</p>';
    }
    if(x.mode === 'sexinv'){ var cs = MEI_SEXINV[x.case]; return '<p>' + AO + ' (2n = ' + n2 + ', XY males and XX females) is born <b>' + cs.k + '</b>. ' + cs.ev + ' One parent\'s gamete had one nondisjunction; the other parent\'s gamete was normal. Ignore crossing over.</p>'; }
    if(x.mode === 'named'){ var tr = MEI_TRI[x.tri]; return '<p>A child has trisomy ' + tr.c + ' (' + tr.name + '). One parent\'s gamete carried an extra chromosome ' + tr.c + ' after it failed to separate in <b>meiosis ' + x.where + '</b>; the other parent\'s gamete was normal. Humans have 2n = ' + n2 + '.</p>'; }
    if(x.mode === 'luinv') return '<p>Leave crossing over out. Independent assortment alone lets ' + aO + ' make <b>' + big(Math.pow(2, x.n)) + '</b> different kinds of gametes.</p>';
    if(x.mode === 'lumat') return '<p>' + AO + ' has 2n = ' + n2 + '. Leave crossing over out: each homologous pair lines up either way at metaphase I, with equal chance.</p>';
    if(x.mode === 'luzyg') return '<p>Two parents, each ' + aO + ' with 2n = ' + n2 + ', produce offspring. Leave crossing over out, and treat every chromosome of the two parents as different.</p>';
    return '<p>' + AO + ' has 2n = ' + n2 + '. Leave crossing over out: count only the ways the homologous pairs can line up at metaphase I.</p>';
  }
  function genMeiT(r, c){
    var x = genMei(r, c); x.text = meiText(x);
    x.label = x.mode === 'luinv' ? art(x.org, true) + ' and its kinds of gametes' : /^(sex|sexinv|named)$/.test(x.mode) ? 'Fertilization in ' + art(x.org) + ' (2n = ' + x.n2 + ')' : art(x.org, true) + ' cell (2n = ' + x.n2 + ') and its gametes';
    return x;
  }

  /* -------------------------------------------- 10. lac and trp operons (predict the cell; 2026-12-21)
     Operons simulator, Test yourself "Predict the cell" (docs/tools-v2-bio-operons-brief.md). A strain (one copy of
     each part: lacI, the operator and lacZ, or trpR and the trp operator) in a medium; the answers come from
     ApBioMath.operon.state with the tool's model (ctx.model). Context mode 'lac' or 'trp'.
     Added in the review fixes (2026-12-22, depth), by the context's "ask":
       time   (lac or trp) wild-type cells settled in one medium, then a change at 0 min; at t minutes, from
              ApBioMath.operon.course: is the repressor on, how far the mRNA (half-life mHalf) and the enzyme (stable,
              diluted by growth every eDouble minutes) have moved toward their new levels, and for a fall, what share
              would be left with no new synthesis
       cap    (lac) a crp⁻ (no CAP) or cya⁻ (no adenylyl cyclase, so no cAMP) strain, with lacI⁺ or lacI⁻, in a medium,
              with cAMP added in some media without glucose: the same four questions as the strain problems */
  var OP_LAC_MEDIA = [{ id: 'gl', glucose: true, lactose: false, label: 'glucose and no lactose' }, { id: 'both', glucose: true, lactose: true, label: 'both glucose and lactose' }, { id: 'none', glucose: false, lactose: false, label: 'neither glucose nor lactose' }, { id: 'lac', glucose: false, lactose: true, label: 'lactose and no glucose' }];
  var OP_TRP_MEDIA = [{ id: 'trp', trp: true, label: 'plenty of tryptophan' }, { id: 'notrp', trp: false, label: 'no tryptophan' }];
  var OP_YN = ['Yes', 'No'];
  var OP_MRNA3 = ['Almost none: only a rare leak', 'A little: RNA polymerase binds weakly without CAP', 'A lot'];
  var OP_MRNA2 = ['Almost none: only a rare leak', 'A lot'];
  var OP_ENZ = ['Yes', 'No, or only a trace'];
  var OP_T3 = ['Still close to its level before the change', 'Partway to its new level', 'Already close to its new level'];
  var OP_TIMES = [1, 2, 4, 10, 20, 40, 80];
  var OP_LAC_T = [
    { id: 'on', before: OP_LAC_MEDIA[2], after: OP_LAC_MEDIA[3], say: 'had grown for hours with neither glucose nor lactose. At 0 min, lactose is added (still no glucose).', what: 'lactose added', why: 'allolactose pulls the repressor off, and with no glucose CAP–cAMP helps RNA polymerase: fully on' },
    { id: 'onG', before: OP_LAC_MEDIA[0], after: OP_LAC_MEDIA[3], say: 'had grown for hours on glucose with no lactose. At 0 min, the cells are moved to a medium with lactose and no glucose.', what: 'moved from glucose to lactose', why: 'allolactose pulls the repressor off, and without glucose cAMP rises and CAP–cAMP helps RNA polymerase: fully on' },
    { id: 'off', before: OP_LAC_MEDIA[3], after: OP_LAC_MEDIA[2], say: 'had grown for hours on lactose with no glucose. At 0 min, the cells are washed and moved to a medium with neither sugar.', what: 'lactose taken away', why: 'with no allolactose the repressor binds the operator again: only a rare leak' },
    { id: 'glu', before: OP_LAC_MEDIA[3], after: OP_LAC_MEDIA[1], say: 'had grown for hours on lactose with no glucose. At 0 min, glucose is added (the lactose stays).', what: 'glucose added', why: 'glucose lowers cAMP, so CAP leaves the DNA; the operator stays free (lactose is still there), so RNA polymerase starts rarely: low' }];
  var OP_TRP_T = [
    { id: 'on', before: OP_TRP_MEDIA[0], after: OP_TRP_MEDIA[1], say: 'had grown for hours with plenty of tryptophan. At 0 min, the cells are moved to a medium with no tryptophan.', what: 'tryptophan taken away', why: 'without tryptophan the repressor is inactive and leaves the operator: on' },
    { id: 'off', before: OP_TRP_MEDIA[1], after: OP_TRP_MEDIA[0], say: 'had grown for hours with no tryptophan. At 0 min, tryptophan is added.', what: 'tryptophan added', why: 'tryptophan binds the repressor, which then binds the operator: only a rare leak' }];
  var OP_IPTG = 'As in most textbook problems, assume lactose still gives allolactose in this strain (real lacZ⁻ cells need a lab inducer such as IPTG, because β-galactosidase is what makes allolactose).';
  function opGeno(g, lac){
    if(lac) return 'lacI' + (g.I === '+' ? '⁺' : g.I === '-' ? '⁻' : 'ˢ') + ' O' + (g.O === 'c' ? 'ᶜ' : '⁺') + ' lacZ' + (g.Z === '-' ? '⁻' : '⁺') + (g.crp === '-' ? ' crp⁻' : '') + (g.cya === '-' ? ' cya⁻' : '');
    return 'trpR' + (g.R === '-' ? '⁻' : '⁺') + ' O' + (g.O === 'c' ? 'ᶜ' : '⁺');
  }
  function opKey(g, lac){
    var k = [];
    if(lac){ if(g.I === '-') k.push('lacI⁻ makes no working repressor.'); if(g.I === 's') k.push('lacIˢ makes a super-repressor that cannot bind allolactose.'); if(g.O === 'c') k.push('Oᶜ is an operator no repressor can bind.'); if(g.Z === '-') k.push('lacZ⁻ makes no working β-galactosidase. ' + OP_IPTG);
      if(g.crp === '-') k.push('crp⁻ makes no CAP (the catabolite activator protein).'); if(g.cya === '-') k.push('cya⁻ makes no adenylyl cyclase, the enzyme that makes cAMP.'); }
    else { if(g.R === '-') k.push('trpR⁻ makes no repressor.'); if(g.O === 'c') k.push('Oᶜ is an operator no repressor can bind.'); }
    return k.length ? k.join(' ') : 'Every part is normal.';
  }
  function opCond(x){
    var g = x.geno, m = x.medium;
    return x.mode !== 'trp' ? { mode: 'lac', glucose: m.glucose, lactose: m.lactose, copies: [g], crp: g.crp, cya: g.cya, camp: !!m.camp } : { mode: 'trp', trp: m.trp, copies: [g] };
  }
  function genOp(r, c){
    var lac = c.mode !== 'trp', g, m, pool = [], x;
    if(c.ask === 'time'){
      var sc = r.pick(lac ? OP_LAC_T : OP_TRP_T), t = r.pick(OP_TIMES);
      g = lac ? { I: '+', O: '+', Z: '+' } : { R: '+', O: '+' };
      x = { kind: 'op', ask: 'time', mode: lac ? 'lac' : 'trp', geno: g, scen: sc.id, why: sc.why, before: sc.before, medium: sc.after, t: t, model: c.model };
      x.text = '<p>Wild-type <i>E. coli</i> ' + sc.say + ' Look at the cells <b>' + t + ' min</b> later.</p> <p>In these cells ' + (lac ? '<i>lac</i>' : '<i>trp</i>') + ' mRNA has a half-life of about ' + c.model.mHalf + ' min. The enzymes are stable: they are only shared out between daughter cells as the cells divide, every ' + c.model.eDouble + ' min.</p>';
      x.label = 'Wild-type cells ' + t + ' min after ' + sc.what;
      return x;
    }
    if(c.ask === 'cap'){
      var I = r.pick(['+', '+', '-']), which = r.pick(['crp', 'cya']);
      g = { I: I, O: '+', Z: r.pick(['+', '+', '-']) }; g[which] = '-';
      var m0 = r.pick(OP_LAC_MEDIA);
      m = m0.glucose || !r.int(0, 1) ? m0 : { id: m0.id + '-camp', glucose: false, lactose: m0.lactose, camp: true, label: m0.label + ', with cAMP added' };
      x = { kind: 'op', ask: 'cap', mode: 'lac', geno: g, medium: m, model: c.model };
      x.text = '<p>A strain of <i>E. coli</i> with the <i>lac</i> genotype <b>' + opGeno(g, true) + '</b> has grown for an hour in a medium with <b>' + m.label + '</b>.</p> <p>' + opKey(g, true) + '</p>';
      x.label = 'The strain ' + opGeno(g, true) + ' in ' + m.label;
      return x;
    }
    if(lac){ ['+', '-', 's'].forEach(function(I){ ['+', 'c'].forEach(function(O){ ['+', '-'].forEach(function(Z){ var nMut = (I !== '+') + (O !== '+') + (Z !== '+'); for(var w = 0; w < (nMut === 0 ? 3 : nMut === 1 ? 2 : 1); w++) pool.push({ I: I, O: O, Z: Z }); }); }); }); }
    else { ['+', '-'].forEach(function(R){ ['+', 'c'].forEach(function(O){ var nMut = (R !== '+') + (O !== '+'); for(var w = 0; w < (nMut === 0 ? 3 : nMut === 1 ? 2 : 1); w++) pool.push({ R: R, O: O }); }); }); }
    g = r.pick(pool); m = r.pick(lac ? OP_LAC_MEDIA : OP_TRP_MEDIA);
    x = { kind: 'op', mode: lac ? 'lac' : 'trp', geno: g, medium: m, model: c.model };
    x.text = '<p>A strain of <i>E. coli</i> with the ' + (lac ? '<i>lac</i>' : '<i>trp</i>') + ' genotype <b>' + opGeno(g, lac) + '</b> has grown for an hour in a medium with <b>' + m.label + '</b>.</p>' +
      ' <p>' + opKey(g, lac) + '</p>';
    x.label = 'The strain ' + opGeno(g, lac) + ' in ' + m.label;
    return x;
  }
  /* How far a level has moved from its old steady value toward its new one: 0 (still at the old) to 1 (at the new). */
  function opFrac(v, v0, v1){ return Math.abs(v1 - v0) < 1e-9 ? 1 : (v - v0) / (v1 - v0); }
  function opT3(f){ return f < 0.2 ? 0 : f > 0.85 ? 2 : 1; }
  function opTime(x){
    var O = M.operon, p = x.model, lac = x.mode !== 'trp', g = x.geno, t = x.t;
    var cb = lac ? { mode: 'lac', glucose: x.before.glucose, lactose: x.before.lactose, copies: [g] } : { mode: 'trp', trp: x.before.trp, copies: [g] };
    var co = O.course(p, cb, opCond(x)), a = O.at(co, t), s0 = co.before, s1 = co.after, k = s1.copies[0];
    var fm = opFrac(a.m, s0.m, s1.m), fe = opFrac(a.e, s0.e, s1.e), cm = opT3(fm), ce = opT3(fe), on = k.rep === 'bound' || k.rep === 'super';
    var enzN = lac ? 'β-galactosidase' : 'the trp enzymes', fall = s1.m < s0.m, hm = t / p.mHalf, he = t / p.eDouble;
    var parts = [help(choice('rep', 'Is a repressor bound to the operator now?', OP_YN, on ? 0 : 1, '6.B'), lac ? 'The repressor responds within seconds: allolactose pulls it off; without lactose it binds again.' : 'The repressor responds within seconds: with tryptophan it binds the operator; without, it lets go.'),
      help(choice('mnow', 'The ' + (lac ? 'lac' : 'trp') + ' mRNA level now, compared with before the change', OP_T3, cm, '6.B'), 'mRNA is made and broken down quickly: each half-life (' + p.mHalf + ' min) closes half of the gap to its new level. ' + t + ' min is ' + M.round(hm, 2) + ' half-lives.'),
      help(choice('enow', 'The amount of ' + enzN + ' per cell now', OP_T3, ce, '6.B'), 'The enzyme is stable: it changes only as new enzyme is made or as growth shares it out. Each ' + p.eDouble + ' min of growth closes about half of the gap. ' + t + ' min is ' + M.round(he, 2) + ' of those.')];
    if(fall && t <= 10) parts.push(helpN(num('mleft', 'If no new mRNA were made after 0 min, what percent of the mRNA present at 0 min would be left?', 100 * Math.pow(0.5, hm), 0, '%', '5.A'), 'Halve 100% once per half-life: ' + M.round(hm, 2) + ' half-lives.', [slip(100 - 100 * Math.pow(0.5, hm), 'That is the share broken down, not the share left.'), slip(Math.max(0, 100 - 50 * hm), 'mRNA does not fall by a fixed amount each half-life: it halves each time.')]));
    if(fall && t >= 20) parts.push(helpN(num('eleft', 'If no new enzyme were made after 0 min, what percent of the ' + enzN + ' per cell at 0 min would be left?', 100 * Math.pow(0.5, he), 0, '%', '5.A'), 'The enzyme is not broken down; each division halves the amount per cell. ' + t + ' min of growth is ' + M.round(he, 2) + ' divisions.', [slip(100 * Math.pow(0.5, hm), 'That uses the mRNA half-life. The enzyme is stable: only cell division dilutes it.'), slip(100 - 100 * Math.pow(0.5, he), 'That is the share lost, not the share left.')]));
    var steps = ['<b>The new steady state:</b> ' + x.why + '. <b>Repressor:</b> ' + (on ? 'on the operator' : 'off the operator') + ' within seconds of the change.',
      '<b>mRNA:</b> it moves from ' + M.round(s0.m, 0) + ' toward ' + M.round(s1.m, 0) + ' (relative units). ' + t + ' min = ' + M.round(hm, 2) + (M.round(hm, 2) === 1 ? ' half-life of ' : ' half-lives of ') + p.mHalf + ' min, so it has closed about ' + Math.round(100 * fm) + '% of the gap: <b>' + OP_T3[cm].toLowerCase() + '</b>.',
      '<b>' + (lac ? 'β-galactosidase' : 'Trp enzymes') + ':</b> the amount per cell moves from ' + M.round(s0.e, 0) + ' toward ' + M.round(s1.e, 0) + ', but only as fast as growth (a doubling every ' + p.eDouble + ' min) replaces or dilutes the old enzyme: about ' + Math.round(100 * fe) + '% of the gap so far, <b>' + OP_T3[ce].toLowerCase() + '</b>.' + (cm !== ce ? ' This lag is why a cell keeps making use of an enzyme for a while after its gene is switched off, and needs time to build it up after a switch on.' : '')];
    if(fall && t <= 10) steps.push('<b>With no new mRNA:</b> 100% × (1/2)<sup>' + M.round(hm, 2) + '</sup> = <b>' + F(100 * Math.pow(0.5, hm), 0) + '%</b> left.');
    if(fall && t >= 20) steps.push('<b>With no new enzyme:</b> 100% × (1/2)<sup>' + M.round(he, 2) + '</sup> = <b>' + F(100 * Math.pow(0.5, he), 0) + '%</b> per cell left.');
    return { parts: parts, steps: steps, state: s1, at: a, fm: fm, fe: fe };
  }
  function op(x){
    if(x.ask === 'time') return opTime(x);
    var O = M.operon, p = x.model, lac = x.mode !== 'trp', g = x.geno, m = x.medium;
    var s = O.state(p, opCond(x)), k = s.copies[0];
    var on = k.rep === 'bound' || k.rep === 'super';
    var repWhy = { bound: lac ? 'There is no lactose, so no allolactose pulls the repressor off the operator.' : 'Tryptophan binds the repressor (as a corepressor), and the complex binds the operator.',
      released: 'Allolactose (made from lactose) binds the repressor and changes its shape, so it lets go of the operator.',
      super: 'The lacIˢ super-repressor cannot bind allolactose, so it stays on the operator whatever the medium.',
      none: lac ? 'lacI⁻ makes no working repressor, so nothing can sit on the operator.' : 'trpR⁻ makes no repressor, so nothing can sit on the operator.',
      cantbind: 'The Oᶜ operator has changed: no repressor can bind it.',
      inactive: 'With no tryptophan the repressor is inactive: it cannot bind the operator.' }[k.rep];
    var capMut = g.crp === '-' || g.cya === '-';
    var parts = [help(choice('rep', 'Is a repressor bound to the operator?', OP_YN, on ? 0 : 1, '6.B'), lac ? 'Ask three things: does lacI make a working repressor, does allolactose pull it off (lacIˢ ignores allolactose), and can the operator be bound (Oᶜ cannot)?' : 'Ask three things: does trpR make a repressor, is tryptophan there to activate it, and can the operator be bound (Oᶜ cannot)?')];
    if(lac){
      parts.push(help(choice('cap', 'Is CAP, with cAMP, bound beside the promoter?', OP_YN, s.cap ? 0 : 1, '6.B'), capMut ? 'CAP binds the DNA only with cAMP bound. The crp gene makes CAP; the cya gene makes adenylyl cyclase, which makes cAMP (cAMP is high without glucose, or when it is added to the medium).' : 'Glucose keeps cAMP low; CAP binds the DNA only with cAMP. The lac genes do not change this.'));
      parts.push(help(choice('mrna', 'How much lac mRNA is made?', OP_MRNA3, k.rate === p.basal ? 0 : k.rate === p.noCap ? 1 : 2, '6.B'), 'A repressor on the operator blocks RNA polymerase (a rare leak gets past). With the operator free, CAP decides how often RNA polymerase starts.'));
      parts.push(help(choice('enz', 'Is working β-galactosidase made at more than a trace?', OP_ENZ, k.enz >= p.noCap ? 0 : 1, '6.B'), 'β-galactosidase is made from the lacZ part of the mRNA: it needs both the mRNA and a working lacZ gene.'));
    } else parts.push(help(choice('mrna', 'How much trp mRNA is made?', OP_MRNA2, k.rate === p.basal ? 0 : 1, '6.B'), 'A repressor on the operator blocks RNA polymerase; with the operator free the genes are read.'));
    var steps = ['<b>Repressor:</b> ' + repWhy + (on ? ' It is on the operator.' : ' The operator is free.')];
    if(lac) steps.push('<b>CAP:</b> ' + (g.crp === '-' ? 'crp⁻ makes no CAP, so nothing helps RNA polymerase start, whatever the cAMP.' : g.cya === '-' && !m.camp ? 'cya⁻ makes no cAMP, so CAP cannot bind the DNA, with or without glucose.' : m.camp ? 'cAMP was added to the medium, so CAP–cAMP binds beside the promoter' + (g.cya === '-' ? ' even though cya⁻ makes none.' : '.') : s.cap ? 'no glucose, so cAMP is high and CAP–cAMP binds beside the promoter.' : 'glucose keeps cAMP low, so CAP stays off the DNA.'));
    steps.push('<b>mRNA:</b> ' + (on ? 'RNA polymerase is blocked: almost none (a rare leak).' : lac ? (s.cap ? 'RNA polymerase starts often with CAP\'s help: a lot.' : 'without CAP, RNA polymerase starts rarely: a little.') : 'RNA polymerase reads the genes: a lot.'));
    if(lac) steps.push('<b>β-galactosidase:</b> ' + (g.Z === '-' ? 'lacZ⁻ makes no working enzyme, whatever the mRNA.' : k.enz >= p.noCap ? 'made from the lacZ mRNA.' : 'only a trace, since almost no mRNA is made.'));
    return { parts: parts, steps: steps, state: s };
  }


  /* ------------------------------------------------ 11. graphs (graph builder, tools v2 2026-12-22) */
  /* Graph builder's two practice kinds (docs/tools-v2-bio-graph-builder-brief.md):
     graphData(r, tpl): a new data table from one of the data's experiment templates (graph-builder.json
       "templates"), the same shape as an authored data set (columns, iv, dv, type, rows, err, typeWhy, justify, scale),
       for the "Plot the data" part; its reference scale comes from graphScale and passes ApBioMath.graph.checkScale.
     gtype (Which graph?): an experiment in words (graph-builder.json "practice"), three parts: the x-axis variable,
       the kind of graph, the reason. */
  var GB_TYPES = ['Line graph', 'Bar graph', 'Scatter plot'], GB_TID = ['line', 'bar', 'scatter'];
  var GB_WHY = ['The independent variable is continuous, so joining the means shows the trend between the values tested',
    'The independent variable is a set of separate categories, so each group gets its own bar',
    'Each point is a separate individual and both variables were measured, so the points are not joined',
    'Data with error bars always go on a line graph'];
  function r6(x){ return M.round(x, 6); }
  /* A full-credit reference scale for these values (bar: from zero; positives far from zero may start above it). */
  function graphScale(values, opts){
    opts = opts || {};
    var lo = Math.min.apply(null, values), hi = Math.max.apply(null, values), best = null;
    var nice = [0.005, 0.01, 0.02, 0.025, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500];
    nice.forEach(function(iv){
      var min, max;
      if(opts.bar || lo < 0) min = Math.min(0, Math.floor(lo / iv + 1e-9) * iv);
      else min = lo > 0.5 * hi ? Math.floor(lo / iv + 1e-9) * iv : 0;
      max = Math.ceil(Math.max(hi, opts.bar || lo < 0 ? 0 : hi) / iv - 1e-9) * iv;
      if(max <= hi - 1e-9) max += iv;
      if(max - hi < 1e-9 && opts.room) max += iv;
      min = r6(min); max = r6(max);
      var steps = Math.round((max - min) / iv);
      if(steps < 4 || steps > 15) return;
      var fails = M.graph.checkScale({ min: min, max: max, interval: iv }, values, { bar: opts.bar }).filter(function(x){ return !x.ok; });
      if(fails.length) return;
      var score = Math.abs(steps - 8);
      if(!best || score < best.score) best = { min: min, max: max, interval: iv, score: score };
    });
    return best ? { min: best.min, max: best.max, interval: best.interval } : null;
  }
  function gbFmt(v, d){ return r6(M.round(v, d)); }
  /* ±2 SE for a mean y, kept inside what the quantity can be (review 2026-12-22, must fix 1): a volume, a rate, a percent
     or a count cannot go below its floor (0, or the 6 mm disc) or above its ceiling (100%), so the bar is cut there; a
     reading of exactly the floor (0 at time 0) has no spread at all. */
  function gbErr(e, y, lo, hi, d){
    e = gbFmt(e, d);
    if(lo != null) e = Math.min(e, gbFmt(y - lo, d));
    if(hi != null) e = Math.min(e, gbFmt(hi - y, d));
    return Math.max(0, e);
  }
  /* the y value of a template's model at x (or the category's mean) */
  function gbModel(m, x, k){
    switch(m.kind){
      case 'peak': return m.base + m.top * Math.exp(-Math.pow((x - m.at) / m.width, 2));
      case 'sat': return m.base + m.top * x / (m.half + x);
      case 'lin': return m.a + m.b * x;
      case 'decay': return m.base + m.top * Math.exp(-x / m.scale);
      case 'logistic': return m.top / (1 + Math.exp(-(x - m.mid) / m.scale));
      case 'power': return m.a * Math.pow(x, m.b);
      default: return 0;
    }
  }
  function gbPick(r, a, n){ var s = r.shuffle(a); return s.slice(0, n); }
  function graphData(r, t){
    var cat = t.type === 'bar', xs, rows = [], err = t.err ? [] : null, mdl = {}, k;
    // the variant first (it may carry its own model ranges, x range and x decimals: each seed its own mass, each
    // amylase its own optimum pH; review 2026-12-22), then the model with its parameters drawn from their ranges
    var variant = t.variants ? r.pick(t.variants) : null, model = Object.assign({}, t.model || {}, variant && variant.model || {});
    var xr = variant && variant.xr || t.xr, dx = variant && variant.dx != null ? variant.dx : t.dx;
    Object.keys(model).forEach(function(key){ var v = model[key]; mdl[key] = Array.isArray(v) ? (typeof v[0] === 'number' ? r6(r.real(v[0], v[1])) : r.pick(v)) : v; });
    if(cat){
      var cats = variant && variant.cats ? variant.cats : t.cats, nc = r.int(t.n[0], Math.min(t.n[1], cats.length));
      var chosen = (t.keepFirst ? [cats[0]].concat(gbPick(r, cats.slice(1), nc - 1)) : gbPick(r, cats, nc));
      chosen.forEach(function(c){ var mean = r.real(c.lo, c.hi); rows.push([c.name, gbFmt(mean, t.d)]); if(err) err.push(gbErr(Math.max(t.eMin || 0.1, mean * r.real(t.eRel[0], t.eRel[1])), gbFmt(mean, t.d), t.floor == null ? 0 : t.floor, t.ceil, t.d)); });
    } else if(t.type === 'line'){
      var lv = variant && variant.levels ? variant.levels : r.pick(t.levels);
      xs = lv.slice();
      xs.forEach(function(x){ var y = gbModel(mdl, x) * (1 + r.normal(0, t.noise || 0.03)); y = Math.min(t.ceil == null ? 1e9 : t.ceil, Math.max(t.floor == null ? -1e9 : t.floor, y)); rows.push([x, gbFmt(y, t.d)]); if(err) err.push(gbErr(Math.max(t.eMin || 0.1, Math.abs(y) * r.real(t.eRel[0], t.eRel[1])), gbFmt(y, t.d), t.floor, t.ceil, t.d)); });
    } else {
      var n = r.int(t.n[0], t.n[1]);
      for(k = 0; k < n; k++){ var x = gbFmt(r.real(xr[0], xr[1]), dx), y = gbModel(mdl, x) * (1 + r.normal(0, t.noise || 0.05)); rows.push([x, gbFmt(y, t.d)]); }
    }
    var cols = t.columns.map(function(c){ return Object.assign({}, c); });
    var vv = Object.assign({ n: t.trials ? r.int(t.trials[0], t.trials[1]) : '', rows: rows.length }, variant || {});
    delete vv.cats; delete vv.levels; delete vv.model; delete vv.xr; delete vv.dx;
    cols.forEach(function(c){ c.name = fill(c.name, vv); });
    var xn = cols[0].name, ind = fill(t.ind || 'individual', vv), ys = rows.map(function(x){ return x[1]; });
    var all = ys.concat(err ? ys.map(function(v, i){ return v + err[i]; }).concat(ys.map(function(v, i){ return v - err[i]; })) : []);
    var scale = { y: graphScale(all, { bar: cat }) };
    if(!cat) scale.x = graphScale(rows.map(function(x){ return x[0]; }), {});
    var low = xn.charAt(0).toLowerCase() + xn.slice(1), cats2 = cat ? (t.catWord ? fill(t.catWord, vv) : 'groups') : '';
    var why = {
      line: { line: xn + ' is continuous and was set at chosen values, so a line graph joining the means shows the trend across the range.',
        bar: 'Bars suit separate categories. ' + xn + ' is a number scale, and bars would hide the trend between the values tested.',
        scatter: 'Accepted: many rubrics take a scatter plot for means at set values of a continuous variable. A line graph, joining the means, shows the trend more clearly, so it is the best choice here.' },
      bar: { line: 'The ' + cats2 + ' are separate categories with no order between them, so a line joining them would suggest values in between that do not exist.',
        bar: 'The ' + cats2 + ' are separate categories, so each gets its own bar.',
        scatter: 'The ' + cats2 + ' are categories, not numbers, so they cannot go on a number scale.' },
      scatter: { line: 'Each point is a different ' + ind + ', and ' + low + ' was measured, not set, so joining the points in order would draw a path that means nothing.',
        bar: low.charAt(0).toUpperCase() + low.slice(1) + ' is a continuous number, not a category, and each ' + ind + ' is an individual.',
        scatter: 'Each point is one ' + ind + ' with two measured values, so a scatter plot shows whether the two are related.' } }[t.type];
    var jwhy = {
      line: ['Right: ' + low + ' is continuous, and joining the means shows the trend.', low.charAt(0).toUpperCase() + low.slice(1) + ' lies on a continuous scale, not in separate categories.', 'Each value is a mean at a level the investigators set, not a separate measured individual.', 'Error bars can go on bar graphs and line graphs alike; they do not decide the type.'],
      bar: ['The ' + cats2 + ' are not on a continuous scale: there is nothing between one and the next.', 'Right: the ' + cats2 + ' are separate categories.', 'Each value is a group mean for a treatment the investigators chose, not a measured individual.', 'Error bars can go on bar graphs; here the categories decide the type.'],
      scatter: ['The investigators did not set ' + low + '; each value belongs to a different ' + ind + ', so there is no trend line to draw between means.', low.charAt(0).toUpperCase() + low.slice(1) + ' is a continuous number, not a set of categories.', 'Right: separate individuals with two measured variables call for a scatter plot.', 'There are no error bars here, and error bars never decide the type anyway.'] }[t.type];
    return { id: 'gen-' + t.id, gen: t.id, topic: t.topic, title: fill(t.title, vv), text: '<p>' + fill(t.text, vv) + '</p>', caption: fill(t.caption, vv), columns: cols, iv: cols[0].id, dv: cols[1].id, type: t.type,
      rows: rows, err: err, typeWhy: why, justify: { correct: { line: 0, bar: 1, scatter: 2 }[t.type], why: jwhy }, scale: scale, alsoAccept: t.type === 'line' ? ['scatter'] : undefined };
  }
  /* Which graph? */
  function genGtype(r, c){
    var v = c.variants ? r.pick(c.variants) : {}, vv = Object.assign({}, v);
    if(c.counts) Object.keys(c.counts).forEach(function(k){ var a = c.counts[k]; vv[k] = r.int(a[0], a[1]); });
    if(c.lists) Object.keys(c.lists).forEach(function(k){ var a = c.lists[k], n = r.int(a.n[0], a.n[1]); vv[k] = gbList(gbPick(r, a.items, n)); vv[k + 'N'] = n; });
    var iv = fill(c.iv, vv), dv = fill(c.dv, vv), flip = r.int(0, 1) === 1;
    var x = { kind: 'gtype', type: c.type, iv: iv, dv: dv, order: flip ? [dv, iv] : [iv, dv], sketch: c.sketch || c.type, ind: c.ind ? fill(c.ind, vv) : '' };
    // the reasons in their own order, not the kinds' (review 2026-12-22: option n was always the reason for kind n)
    x.whyOrder = r.shuffle([0, 1, 2, 3]);
    x.text = '<p>' + fill(c.text, vv) + '</p>';
    x.label = 'An experiment: ' + iv + ' and ' + dv;
    return x;
  }
  function gbList(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function gtype(x){
    var ti = GB_TID.indexOf(x.type), xi = x.order.indexOf(x.iv);
    var whyX = { line: 'The investigators chose the values of ' + x.iv + '; ' + x.dv + ' is what they measured, so it goes on the y-axis.',
      bar: 'The investigators chose the groups (' + x.iv + '); ' + x.dv + ' is what they measured.',
      scatter: 'Both were measured on each ' + (x.ind || 'individual') + '; ' + x.iv + ' is the one that explains or predicts the other, so it goes on the x-axis.' }[x.type];
    var wo = x.whyOrder || [0, 1, 2, 3], wc = wo.indexOf(ti), cap = function(s){ return s.charAt(0).toUpperCase() + s.slice(1); }, ind = x.ind || 'individual';
    // what each wrong pick means (review 2026-12-22): scatter for a line context is accepted by many rubrics, only not the best
    var typeSlip = { line: [null, slip(1, 'Bars suit separate groups. ' + cap(x.iv) + ' is a number scale the investigators set, and bars would hide the trend between the values tested.'),
        slip(2, 'Accepted by many rubrics: a scatter plot of the means at set values is not wrong. A line graph shows more, because joining the means shows the trend between the values tested, so it is the best choice here.', 'Not the best')],
      bar: [slip(0, 'The groups (' + x.iv + ') are separate categories with no order between them; a line joining them would suggest values in between that do not exist.'), null,
        slip(2, 'The groups (' + x.iv + ') are categories, not numbers, so they cannot go on a number scale.')],
      scatter: [slip(0, 'Each point is a different ' + ind + ', and both values were measured, not set; joining the points in order would draw a path that means nothing.'),
        slip(1, cap(x.iv) + ' is a continuous number measured on each ' + ind + ', not a set of separate groups.'), null] }[x.type];
    var reasonOf = ['a line graph', 'a bar graph', 'a scatter plot'];
    var whySlips = wo.map(function(k, i){ return i === wc ? null : k === 3 ? slip(i, 'Error bars can go on bar graphs and line graphs alike; they never decide the kind of graph.') : slip(i, 'That is the reason for ' + reasonOf[k] + ', which these data do not call for.'); });
    var parts = [
      help(choice('x', 'Which variable goes on the x-axis?', x.order.map(cap), xi, '4.A'), x.type === 'scatter' ? 'On a scatter plot, put the variable that explains or predicts the other on the x-axis.' : 'The independent variable (what the investigators chose or changed) goes on the x-axis.',
        [slip(1 - xi, x.type === 'scatter' ? 'The variable to be explained or predicted is ' + x.dv + '. The variable that explains or predicts it, ' + x.iv + ', goes on the x-axis.' : cap(x.dv) + ' is what was measured, the dependent variable: it goes on the y-axis.')]),
      help(choice('type', 'Which kind of graph shows these data best?', GB_TYPES, ti, '4.A'), 'Ask what the x variable is: a number scale the investigators set (line), separate groups (bar), or a value measured on each individual (scatter).', typeSlip),
      help(choice('why', 'Why does that kind fit?', wo.map(function(k){ return GB_WHY[k]; }), wc, '4.A'), 'The kind of variable on the x-axis decides the graph, not the error bars.', whySlips)
    ];
    var steps = ['<b>x-axis:</b> ' + whyX,
      '<b>Kind of graph:</b> ' + { line: x.iv.charAt(0).toUpperCase() + x.iv.slice(1) + ' is a continuous number scale that was set at chosen values: join the means with a line.', bar: 'Each group (' + x.iv + ') is a separate category with nothing between one and the next: one bar each.', scatter: 'Each point is a separate ' + (x.ind || 'individual') + ' with two measured values: plot the points and do not join them.' }[x.type],
      '<b>Reason:</b> ' + GB_WHY[ti] + '.'];
    return { parts: parts, steps: steps };
  }

  /* ------------------------------------------------ 12. forces of evolution (hardy-weinberg-drift, tools v2) */
  /* "Predict the population" (docs/tools-v2-bio-hardy-weinberg-drift-brief.md), kind hwd. Every number comes from
     the tool's own model (ApBioMath.popgen.pool and .zygotes), so the page, its picture and the key agree:
       sel   one generation of selection against a phenotype (q after selection, which way it moved)
       flow  gene flow: p after one generation and after t generations, p_t = p_m + (p₀ − p_m)(1 − m)ᵗ
       mate  non-random mating: Aa and AA frequencies with F, does p change
       het   heterozygote advantage: the stable q, q* = s / (s + t) with w_AA = 1 − s, w_aa = 1 − t
       found founders: the chance that n founders carry no copy of an allele with frequency q, (1 − q)^(2n)
       force which force acts in a described population, and what it changes */
  var HWD_FORCE = ['Genetic drift', 'Natural selection', 'Gene flow', 'Non-random mating', 'Mutation'];
  /* what each force does, in the hint and the worked solution of Which force (one per force, in HWD_FORCE's order) */
  var HWD_WHAT = ['it changes allele frequencies in no set direction, by chance, and most in small populations', 'it changes allele frequencies toward the alleles that help survival or reproduction', 'it moves allele frequencies toward those of the other population', 'it changes genotype frequencies (fewer heterozygotes) but not allele frequencies', 'it makes a new allele, but on its own changes allele frequencies very slowly'];
  var HWD_DIR = ['It rises', 'It falls', 'It stays the same'];
  function q3(v){ return r6(M.round(v, 3)); }
  /* heterozygote advantage's q* = s / (s + t) and the inbreeding genotype formulas are not in the AP® Biology CED: marked
     (review 2026-12-22 should fix 11; founders' (1 − q)^(2n) is the product rule on the founder effect, 7.3, and stays) */
  var BEYOND = '<p class="bt-small"><b>Beyond the AP® exam.</b> This formula is not in the AP® Biology course framework; it is here for students who want to go further.</p>';
  /* gene flow's two keys and the values a student could give instead: the start p, the linear slip, one generation */
  function flowKeys(x){
    var p1 = (1 - x.m) * x.p + x.m * x.pm, pt = x.pm + (x.p - x.pm) * Math.pow(1 - x.m, x.t);
    return { p1: q3(p1), pt: q3(pt), lin: q3(x.p + x.t * (q3(p1) - x.p)) };
  }
  function flowClear(x){
    var k = flowKeys(x), t1 = M.tol(k.p1, 3), tt = M.tol(k.pt, 3);
    var e = 1e-9;
    return Math.abs(k.p1 - x.p) > 2 * t1 + e && Math.abs(k.pt - k.lin) > 2 * tt + e && Math.abs(k.pt - k.p1) > 2 * tt + e && Math.abs(k.pt - x.p) > 2 * tt + e;
  }
  function genHwd(r, c){
    var ask = c.ask, v = c.variants ? r.pick(c.variants) : {}, x = { kind: 'hwd', ask: ask, v: v };
    if(ask === 'sel'){
      // selection against one phenotype: the recessive (aa) or the dominant (AA and Aa)
      var rec = r.int(0, 2) > 0, p = r.int(4, 16) * 0.05, w = r.pick([0, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9]);
      x.p = q3(p); x.rec = rec; x.w = w; x.wv = rec ? [1, 1, w] : [w, w, 1];
      x.text = '<p>' + fill(v.say, { what: rec ? v.rec : v.dom }) + ' The ' + v.allele + ' allele <i>a</i> is recessive. At the start the frequency of <i>A</i> is <b>p = ' + F(x.p, 2) + '</b>, the population mates at random and is very large, so chance plays no part.</p> <p>' +
        (rec ? 'Only <i>aa</i> ' + v.plural + ' are ' + v.recWord + ': they leave ' + (w === 0 ? 'no offspring' : 'offspring at a relative fitness of <b>' + F(w, 2) + '</b>') + ', while <i>AA</i> and <i>Aa</i> have fitness 1.'
          : '<i>AA</i> and <i>Aa</i> ' + v.plural + ' show the dominant phenotype and are ' + v.domWord + ': they leave ' + (w === 0 ? 'no offspring' : 'offspring at a relative fitness of <b>' + F(w, 2) + '</b>') + ', while <i>aa</i> has fitness 1.') + '</p>';
      x.label = 'Selection against ' + (rec ? 'aa' : 'the dominant phenotype') + ', p = ' + F(x.p, 2);
      return x;
    }
    if(ask === 'flow'){
      /* only clear-cut draws (review 2026-12-22, must fix 4): after one generation p has moved by more than twice the
         grading tolerance (so "nothing changed" is never graded right), and after t generations the exact answer is
         more than twice the tolerance away from the linear slip (so the part tests "the gap shrinks by (1 − m)"). */
      for(var ft = 0; ft < 200; ft++){
        var p0 = r.int(1, 19) * 0.05, pm = r.int(1, 19) * 0.05; while(Math.abs(pm - p0) < 0.15) pm = r.int(1, 19) * 0.05;
        x.p = q3(p0); x.pm = q3(pm); x.m = r.pick([0.02, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3]); x.t = r.int(2, 8);
        if(flowClear(x)) break;
      }
      x.place = v.place || 'island population'; x.source = v.source || 'mainland';
      x.text = '<p>' + v.say + ' In the ' + x.place + ' the frequency of allele <i>A</i> is <b>p = ' + F(x.p, 2) + '</b>; in the ' + x.source + ' it is <b>' + F(x.pm, 2) + '</b>. Each generation, alleles from the ' + x.source + ' make up <b>' + Math.round(x.m * 100) + '%</b> of the ' + x.place + '\'s gene pool. Treat the ' + x.place + ' as large (no drift) and let nothing else act.</p>';
      x.label = 'Gene flow: p ' + F(x.p, 2) + ', source ' + F(x.pm, 2) + ', ' + Math.round(x.m * 100) + '% migrants';
      return x;
    }
    if(ask === 'mate'){
      x.p = q3(r.int(2, 18) * 0.05); x.F = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75]);
      x.text = BEYOND + '<p>' + v.say + ' The frequency of allele <i>A</i> is <b>p = ' + F(x.p, 2) + '</b>. The inbreeding coefficient is <b>F = ' + F(x.F, 2) + '</b>: the chance that an individual\'s two copies of the gene are identical by descent (both copied from one ancestor\'s copy). Genotypes then are <i>AA</i> = p²(1 − F) + pF, <i>Aa</i> = 2pq(1 − F) and <i>aa</i> = q²(1 − F) + qF.</p>';
      x.label = 'Inbreeding (F): p ' + F(x.p, 2) + ', F ' + F(x.F, 2);
      return x;
    }
    if(ask === 'het'){
      x.s = r.pick([0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5]); x.t = r.pick([0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1]);
      if(x.s === x.t) x.t = x.s === 1 ? 0.5 : r6(Math.min(1, x.s + 0.1));
      x.text = BEYOND + '<p>' + v.say + ' Relative fitnesses: <i>AA</i> <b>' + F(1 - x.s, 2) + '</b>, <i>Aa</i> <b>1</b>, <i>aa</i> <b>' + F(1 - x.t, 2) + '</b>. With heterozygote advantage the frequencies settle where q = s / (s + t), with w<sub>AA</sub> = 1 − s and w<sub>aa</sub> = 1 − t.</p>';
      x.label = 'Heterozygote advantage: fitness ' + F(1 - x.s, 2) + ', 1, ' + F(1 - x.t, 2);
      return x;
    }
    if(ask === 'found'){
      // only clear cases for the comparison: one copy in 2n at least twice q, at most half of it, or within a quarter of it
      for(var tr = 0; tr < 60; tr++){ x.n = r.int(2, 10); x.q = q3(r.pick([0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25])); var ra = 1 / (2 * x.n) / x.q; if(ra >= 2 || ra <= 0.5 || (ra >= 0.8 && ra <= 1.25)) break; }
      x.text = '<p>' + fill(v.say, { n: x.n }) + ' In the source population the allele <i>a</i> has frequency <b>q = ' + F(x.q, 2) + '</b>. Each founder carries two copies of the gene, each one <i>a</i> with chance q, independently.</p>';
      x.label = x.n + ' founders, q = ' + F(x.q, 2);
      return x;
    }
    // force: a described population and what is changing it
    var sc = r.pick(c.scenes), vv = Object.assign({}, sc.fill ? r.pick(sc.fill) : {});
    if(sc.nums) Object.keys(sc.nums).forEach(function(k){ var a = sc.nums[k]; vv[k] = r.int(a[0], a[1]); });
    // the second part is the scene's own question (review 2026-12-22, should fix 5): what follows in this population,
    // not a restatement of the force, with its options in a new order each time
    var ord = r.shuffle(sc.what.options.map(function(o, i){ return i; }));
    x.force = sc.force; x.sc = sc.id; x.vv = vv;
    x.what = { q: fill(sc.what.q, vv), options: ord.map(function(i){ return fill(sc.what.options[i], vv); }), correct: ord.indexOf(sc.what.correct) };
    x.text = '<p>' + fill(sc.text, vv) + '</p>';
    x.label = 'Which force: ' + sc.id;
    return x;
  }
  function hwd(x){
    var Gp = M.popgen, parts, steps;
    if(x.ask === 'sel'){
      var z = Gp.zygotes(x.p, 0), p1 = Gp.pool({ w: x.wv }, z), q0 = 1 - x.p, q1 = q3(1 - p1);
      var mean = z[0] * x.wv[0] + z[1] * x.wv[1] + z[2] * x.wv[2];
      parts = [help(num('q1', 'Frequency of a after one generation of selection (q′)', q1, 3, '', '5.A'), 'Start from p², 2pq and q². Each genotype passes on alleles in proportion to its frequency times its fitness: q′ = (½·2pq·w_Aa + q²·w_aa) / (p²·w_AA + 2pq·w_Aa + q²·w_aa).',
          [slip(q3(q0), 'That is q before selection. Weight each genotype by its fitness first.'), slip(q3(q0 * q0 * x.wv[2] + 0), 'That is the frequency of aa individuals that survive, not the allele frequency among all the survivors.'), slip(q3(1 - x.p * x.wv[0]), 'Weight the genotypes, not the alleles.')]),
        help(choice('dir', 'How does the frequency of a change?', HWD_DIR, q1 < q0 - 1e-9 ? 1 : q1 > q0 + 1e-9 ? 0 : 2, '6.C'), 'Selection against the phenotype a gives removes a; selection against the dominant phenotype removes A, so a rises.')];
      steps = ['<b>Before selection:</b> p² = ' + F(z[0], 4) + ', 2pq = ' + F(z[1], 4) + ', q² = ' + F(z[2], 4) + '.',
        '<b>Weighted by fitness:</b> ' + F(z[0], 4) + ' × ' + F(x.wv[0], 2) + ' + ' + F(z[1], 4) + ' × ' + F(x.wv[1], 2) + ' + ' + F(z[2], 4) + ' × ' + F(x.wv[2], 2) + ' = ' + F(mean, 4) + ' (the mean fitness).',
        '<b>a among the survivors\' gametes:</b> q′ = (½ × ' + F(z[1] * x.wv[1], 4) + ' + ' + F(z[2] * x.wv[2], 4) + ') / ' + F(mean, 4) + ' = <b>' + F(q1, 3) + '</b>, ' + (q1 < q0 ? 'down' : q1 > q0 ? 'up' : 'unchanged') + ' from ' + F(q0, 3) + '.'];
      return { parts: parts, steps: steps };
    }
    if(x.ask === 'flow'){
      var p1f = q3(Gp.pool({ m: x.m, pm: x.pm }, Gp.zygotes(x.p, 0))), pt = x.p, k;
      for(k = 0; k < x.t; k++) pt = Gp.pool({ m: x.m, pm: x.pm }, Gp.zygotes(pt, 0));
      pt = q3(pt);
      parts = [help(num('p1', 'p in the ' + x.place + ' after one generation', p1f, 3, '', '5.A'), 'p′ = (1 − m)·p + m·p_m: the population\'s own share plus the migrants\' share.',
          [slip(q3(x.m * x.pm + x.p), 'The migrants replace a share of the gene pool: multiply the population\'s own p by (1 − m).'), slip(q3((x.p + x.pm) / 2), 'That is the plain average; weight by the migrants\' share m.')]),
        help(num('pt', 'p in the ' + x.place + ' after ' + x.t + ' generations', pt, 3, '', '5.A'), 'Each generation the gap to the ' + x.source + ' shrinks by the factor (1 − m): p_t = p_m + (p₀ − p_m)(1 − m)ᵗ.',
          [slip(q3(x.p + x.t * (p1f - x.p)), 'The change is not the same each generation: the gap shrinks by (1 − m) each time.'), slip(p1f, 'That is after one generation.')])];
      steps = ['<b>One generation:</b> p′ = (1 − ' + F(x.m, 2) + ') × ' + F(x.p, 2) + ' + ' + F(x.m, 2) + ' × ' + F(x.pm, 2) + ' = <b>' + F(p1f, 3) + '</b>.',
        '<b>' + x.t + ' generations:</b> the gap ' + F(x.p - x.pm, 2) + ' shrinks by ' + F(1 - x.m, 2) + ' each generation: ' + F(x.pm, 2) + ' + (' + F(x.p - x.pm, 2) + ') × ' + F(1 - x.m, 2) + '<sup>' + x.t + '</sup> = <b>' + F(pt, 3) + '</b>, moving toward the ' + x.source + '\'s ' + F(x.pm, 2) + '.'];
      return { parts: parts, steps: steps };
    }
    if(x.ask === 'mate'){
      var zz = Gp.zygotes(x.p, x.F), q = 1 - x.p, het = q3(zz[1]), AA = q3(zz[0]);
      parts = [help(num('het', 'Frequency of Aa', het, 3, '', '5.A'), 'Aa = 2pq(1 − F).', [slip(q3(2 * x.p * q), 'That is 2pq for random mating: multiply by (1 − F).'), slip(q3(2 * x.p * q * x.F), 'That is 2pq × F. Multiply 2pq by (1 − F).')]),
        help(num('AA', 'Frequency of AA', AA, 3, '', '5.A'), 'AA = p²(1 − F) + pF.', [slip(q3(x.p * x.p), 'That is p² for random mating; inbreeding adds pF of homozygotes.')]),
        help(choice('p', 'After a generation of this mating, how does the frequency of A change?', HWD_DIR, 2, '6.C'), 'Count the alleles: AA + ½·Aa.')];
      steps = ['<b>Aa:</b> 2 × ' + F(x.p, 2) + ' × ' + F(q, 2) + ' × (1 − ' + F(x.F, 2) + ') = <b>' + F(het, 3) + '</b> (random mating would give ' + F(2 * x.p * q, 3) + ').',
        '<b>AA:</b> ' + F(x.p, 2) + '² × (1 − ' + F(x.F, 2) + ') + ' + F(x.p, 2) + ' × ' + F(x.F, 2) + ' = <b>' + F(AA, 3) + '</b>.',
        '<b>p:</b> AA + ½·Aa = ' + F(AA, 3) + ' + ' + F(het / 2, 4) + ' = ' + F(zz[0] + zz[1] / 2, 3) + ': the same p. Inbreeding moves alleles into homozygotes; it does not change their frequency.'];
      return { parts: parts, steps: steps };
    }
    if(x.ask === 'het'){
      var qs = q3(x.s / (x.s + x.t));
      parts = [help(num('q', 'Frequency of a where the population settles (q*)', qs, 3, '', '5.A'), 'q* = s / (s + t): s is how much AA falls short of Aa, t how much aa falls short.',
          [slip(q3(x.t / (x.s + x.t)), 'That is p*, the frequency of A. The allele whose homozygote is fitter ends up more common.'), slip(q3(1 - x.t), 'That is aa\'s fitness, not an allele frequency.')]),
        help(choice('keep', 'What happens to the two alleles over many generations?', ['Both stay in the population', 'A replaces a', 'a replaces A'], 0, '6.C'), 'Each allele is favored when it is rare, because it then sits mostly in heterozygotes.')];
      steps = ['<b>Shortfalls:</b> s = 1 − ' + F(1 - x.s, 2) + ' = ' + F(x.s, 2) + ' for AA, t = 1 − ' + F(1 - x.t, 2) + ' = ' + F(x.t, 2) + ' for aa.',
        '<b>Balance:</b> q* = ' + F(x.s, 2) + ' / (' + F(x.s, 2) + ' + ' + F(x.t, 2) + ') = <b>' + F(qs, 3) + '</b>. Heterozygotes are fittest, so both alleles stay (a balanced polymorphism).'];
      return { parts: parts, steps: steps };
    }
    if(x.ask === 'found'){
      var none = q3(Math.pow(1 - x.q, 2 * x.n));
      parts = [help(num('none', 'Chance that the ' + x.n + ' founders carry no copy of a', none, 3, '', '5.A'), 'Each of the 2n gene copies is A with chance 1 − q: multiply 2n of them.',
          [slip(q3(Math.pow(1 - x.q, x.n)), 'Each founder carries two copies: use 2n, not n.'), slip(q3(1 - none), 'That is the chance at least one copy comes along.')]),
        help(choice('dir', 'If the a allele does come along in one copy, how does its frequency among the founders compare with the source?', ['Much higher', 'About the same', 'Much lower'], 1 / (2 * x.n) >= x.q * 2 - 1e-9 ? 0 : 1 / (2 * x.n) <= x.q / 2 + 1e-9 ? 2 : 1, '6.C'), 'One copy among 2n is 1 / (2n); compare it with q.')];
      steps = ['<b>Copies:</b> ' + x.n + ' founders carry ' + 2 * x.n + ' copies of the gene.', '<b>No a at all:</b> (1 − ' + F(x.q, 2) + ')<sup>' + 2 * x.n + '</sup> = <b>' + F(none, 3) + '</b>.',
        '<b>One copy:</b> 1 / ' + 2 * x.n + ' = ' + F(1 / (2 * x.n), 3) + ' against ' + F(x.q, 2) + ' in the source. Chance in who founds a population shifts allele frequencies: the founder effect.'];
      return { parts: parts, steps: steps };
    }
    var fi = HWD_FORCE.indexOf(x.force), w2 = x.what;
    parts = [help(choice('force', 'Which force is acting?', HWD_FORCE, fi, '6.C'), 'Ask what decides who passes on alleles: chance (drift), survival or mating success (selection), arrivals (gene flow), who mates with whom (non-random mating), or a changed DNA copy (mutation).'),
      help(choice('what', w2.q, w2.options, w2.correct, '6.C'), 'Name the force first, then use what it does: ' + (fi > -1 ? HWD_WHAT[fi] : '') + '.')];
    steps = ['<b>Force:</b> ' + x.force + ': ' + HWD_WHAT[fi] + '.', '<b>Here:</b> ' + w2.options[w2.correct] + '.'];
    return { parts: parts, steps: steps };
  }

  /* ------------------------------------------------ 13. cell cycle checkpoints (predict the cells, tools v2 2026-12-23) */
  /* Kind cc (docs/tools-v2-bio-cell-cycle-checkpoints-brief.md). Four asks, every key from a rule that the validator
     (scripts/lib/apbio-tool-checks/cell-cycle-checkpoints.mjs) recomputes on its own, never through this solver:
       time    cells counted by stage (a squash under the microscope) or by phase (a DNA stain): the share of cells in a
               stage, and the time spent in it (time = share × cycle length; cells dividing at random times);
       dna     a named cell of an organism whose G1 (or G2) DNA is given: its DNA, chromosomes and chromatids;
       arrest  a dish under a drug, a mutation, no growth factor or DNA damage: where the cells stop, their DNA, how
               active cyclin B–CDK1 is, whether damaged cells divide and whether they die;
       gene    a change in a cell cycle gene: accelerator or brake, whether it pushes toward cancer, one copy or both.
     Every choice question has one fixed list of options, so the number and the length of the options never point to the
     key; the key's place changes with the situation. */
  var CC_TISS = [
    { name: 'an onion root tip', T: [16, 18, 20, 24], how: 'micro' }, { name: 'a garlic root tip', T: [18, 20, 22], how: 'micro' },
    { name: 'a broad bean root tip', T: [17, 19, 21], how: 'micro' }, { name: 'a hyacinth root tip', T: [20, 22, 24], how: 'micro' },
    { name: 'human skin cells growing in a dish', T: [20, 22, 24, 26], how: 'flow' }, { name: 'hamster ovary cells growing in a dish', T: [12, 14, 16], how: 'flow' },
    { name: 'mouse fibroblasts growing in a dish', T: [16, 18, 20], how: 'flow' }, { name: 'human bone marrow cells growing in a dish', T: [20, 24, 28], how: 'flow' }
  ];
  var CC_STAGE = [['prophase', 'a'], ['metaphase', 'b'], ['anaphase', 'c'], ['telophase', 'd']];
  var CC_PHASE = [['G1', 'g'], ['S', 's'], ['G2 or M', 'm']];
  var CC_ORG = [
    { name: 'human', pl: 'humans', n2: 46, x: 6.4, d: 1 }, { name: 'mouse', pl: 'mice', n2: 40, x: 6.0, d: 1 }, { name: 'dog', pl: 'dogs', n2: 78, x: 5.8, d: 1 },
    { name: 'cat', pl: 'cats', n2: 38, x: 5.8, d: 1 }, { name: 'chicken', pl: 'chickens', n2: 78, x: 2.5, d: 1 }, { name: 'African clawed frog', pl: 'African clawed frogs', n2: 36, x: 6.3, d: 1 },
    { name: 'fruit fly', pl: 'fruit flies', n2: 8, x: 0.36, d: 2 }, { name: 'onion', pl: 'onions', n2: 16, x: 33.5, d: 1 }, { name: 'corn (maize)', pl: 'corn (maize)', n2: 20, x: 5.5, d: 1 },
    { name: 'garden pea', pl: 'garden peas', n2: 14, x: 9.1, d: 1 }, { name: 'tomato', pl: 'tomatoes', n2: 24, x: 2.0, d: 1 }, { name: 'rice', pl: 'rice', n2: 24, x: 0.86, d: 2 }
  ];
  // f: DNA as a multiple of a G1 cell's; chr: chromosomes as a multiple of 2n; cht: chromatids as a multiple of 2n (null: not asked)
  var CC_STATE = [
    { id: 'g0', say: 'a cell resting in G0', f: 1, chr: 1, cht: 1 },
    { id: 'g1', say: 'a cell in G1', f: 1, chr: 1, cht: 1 },
    { id: 'h1', say: 'a cell with damaged DNA held at the G1 checkpoint by p53', f: 1, chr: 1, cht: 1 },
    { id: 'smid', say: 'a cell halfway through S phase', f: 1.5, chr: 1, cht: null },
    { id: 'g2', say: 'a cell in G2', f: 2, chr: 1, cht: 2 },
    { id: 'h2', say: 'a cell held at the G2 checkpoint', f: 2, chr: 1, cht: 2 },
    { id: 'pro', say: 'a cell in prophase of mitosis', f: 2, chr: 1, cht: 2 },
    { id: 'meta', say: 'a cell in metaphase of mitosis', f: 2, chr: 1, cht: 2 },
    { id: 'spin', say: 'a cell stuck in mitosis by a drug that stops the spindle from forming', f: 2, chr: 1, cht: 2 },
    { id: 'ana', say: 'a cell in anaphase of mitosis', f: 2, chr: 2, cht: null },
    { id: 'dau', say: 'one of the two daughter cells just after cytokinesis', f: 1, chr: 1, cht: 1 }
  ];
  var CC_GIVEN = ['g1', 'g2', 'dau', 'h2'];
  var CC_CELLS = ['human skin cells', 'mouse fibroblasts', 'human breast cells', 'rat liver cells', 'hamster ovary cells', 'human lung cells'];
  var CC_Q = {
    where: { label: 'After two days, where in the cell cycle are most of the cells?', options: ['Resting in G0 or held in G1', 'Held at the G2 checkpoint', 'Stuck in mitosis', 'Spread over the whole cycle: still dividing'],
      hint: 'Find the step that cannot happen. Cells move on until they reach it and stop there; if nothing is blocked, they keep cycling.' },
    dna: { label: 'How much DNA does a typical cell in the dish hold then? (A G1 cell holds 2 units.)', options: ['2 units, like a G1 cell', '4 units, like a G2 cell', 'Anywhere from 2 to 4 units: cells are in every phase'],
      hint: 'DNA is copied in S phase: 2 units before it, 4 after it until the cell divides.' },
    mpf: { label: 'How active is cyclin B–CDK1 (MPF) in most of these cells?', options: ['High', 'Low'],
      hint: 'Cyclin B builds up in G2, cyclin B–CDK1 drives the cell into mitosis, and cyclin B is broken down at anaphase. A blocked CDK is not active even with its cyclin.' },
    dmg: { label: 'Do cells with damaged DNA go on to divide?', options: ['Rarely: they are held until repaired, or they die', 'Often: nothing holds them back'],
      hint: 'p53 is what holds a cell with damaged DNA at the G1 and G2 checkpoints.' },
    apo: { label: 'What happens to a damaged cell that cannot repair its DNA?', options: ['It dies by apoptosis', 'It keeps cycling with the damage'],
      hint: 'Apoptosis of a damaged cell is triggered through p53.' }
  };
  var CC_ARR = [
    { id: 'nogf', say: 'grown for two days in a medium with no growth factor', k: { where: 0, dna: 0, mpf: 1 },
      why: 'With no growth factor, cyclin D–CDK is not made, so Rb keeps holding E2F and the S phase genes stay off. Cells finish the cycle they are in, then stop in G1 or rest in G0.' },
    { id: 'gf', say: 'grown for two days with plenty of growth factor and nothing wrong with them', k: { where: 3, dna: 2 },
      why: 'Growth factor lets cyclin D–CDK switch Rb off at every G1 checkpoint, and no checkpoint has a reason to hold them, so the cells keep cycling.' },
    { id: 'rb', say: 'grown for two days with no growth factor; both copies of their Rb gene carry a mutation that stops Rb from being made', k: { where: 3, dna: 2 },
      why: 'With no Rb, nothing holds E2F, so the S phase genes are on with or without growth factor: a broken brake. The cells keep dividing.' },
    { id: 'ras', say: 'grown for two days with no growth factor; one copy of their Ras gene carries a mutation that keeps Ras switched on', k: { where: 3, dna: 2 },
      why: 'A Ras that stays on sends the growth signal with no growth factor at all: a stuck accelerator. Cyclin D is made, Rb is switched off and the cells keep dividing.' },
    { id: 'cycd', say: 'grown for two days with no growth factor; their cyclin D gene has been copied many times, so they make far too much cyclin D', k: { where: 3, dna: 2 },
      why: 'Too much cyclin D–CDK switches Rb off without any growth factor: a stuck accelerator. The cells keep dividing.' },
    { id: 'spin', say: 'grown for two days with plenty of growth factor and {drug}, which stops spindle microtubules from forming', drugs: ['colchicine', 'nocodazole', 'vinblastine'], k: { where: 2, dna: 1, mpf: 0 },
      why: 'With no spindle, no chromosome is attached, so the spindle checkpoint never lets anaphase start. Cyclin B is not broken down, so cyclin B–CDK1 stays active, and each cell keeps its 4 units of copied DNA.' },
    { id: 'cycb', say: 'grown for two days with plenty of growth factor; they make a form of cyclin B that cannot be broken down', k: { where: 2, dna: 1, mpf: 0 },
      why: 'A cell leaves mitosis only after cyclin B is broken down. If it cannot be, cyclin B–CDK1 stays active and the cell stays in mitosis, its DNA still in one cell (4 units).' },
    { id: 'cdk2', say: 'grown for two days with plenty of growth factor and a drug that blocks CDK2, the kinase that pairs with cyclin E to start S phase', k: { where: 0, dna: 0, mpf: 1 },
      why: 'Without active cyclin E–CDK2 no cell can start S phase. Cells that were already past G1 finish and divide, then stop in G1 with 2 units of DNA; cyclin B is broken down at each division, so cyclin B–CDK1 is low.' },
    { id: 'cdk1', say: 'grown for two days with plenty of growth factor and a drug that blocks CDK1, the kinase that pairs with cyclin B', k: { where: 1, dna: 1, mpf: 1 },
      why: 'Cyclin B–CDK1 is what starts mitosis. With CDK1 blocked, cells copy their DNA and stop at the G2 checkpoint with 4 units; cyclin B is there, but the complex is not active.' },
    { id: 'dmg53', say: 'grown with plenty of growth factor and {hit}; their p53 works normally', hits: ['a little UV light every hour', 'a low dose of X-rays every few hours', 'a chemical that damages DNA'], k: { dmg: 0, apo: 0 },
      why: 'p53 holds a damaged cell at the G1 and G2 checkpoints while the DNA is repaired, and triggers apoptosis if it cannot be repaired. Only damage that happens after the G2 checkpoint slips through.' },
    { id: 'dmgno53', say: 'grown with plenty of growth factor and {hit}; both copies of their p53 gene carry a mutation that stops p53 from working', hits: ['a little UV light every hour', 'a low dose of X-rays every few hours', 'a chemical that damages DNA'], k: { dmg: 1, apo: 1 },
      why: 'Without p53 the G1 checkpoint does not hold damaged cells, the G2 hold does not last, and no damaged cell is sent into apoptosis, so damaged cells divide and pass the damage to their daughters.' }
  ];
  var CC_GENE = [
    { name: 'Ras', role: 0, job: 'a protein that passes the growth factor signal on inside the cell' },
    { name: 'Myc', role: 0, job: 'a transcription factor that switches on genes for the cell cycle' },
    { name: 'cyclin D', role: 0, onSay: 'a mutation that stops the protein from being broken down, so it builds up in the cell', job: 'the cyclin that pairs with CDK4 or CDK6 in G1 and switches Rb off' },
    { name: 'CDK4', role: 0, job: 'a kinase that pairs with cyclin D in G1 and switches Rb off' },
    { name: 'HER2', role: 0, job: 'a growth factor receptor in the plasma membrane' },
    { name: 'p53', role: 1, job: 'a transcription factor that holds cells with damaged DNA at checkpoints and can trigger apoptosis' },
    { name: 'Rb', role: 1, job: 'a protein that holds E2F, the transcription factor for the S phase genes, until cyclin D–CDK switches it off' },
    { name: 'p21', role: 1, job: 'a protein that blocks cyclin–CDK complexes; p53 switches its gene on' },
    { name: 'p16', role: 1, job: 'a protein that blocks CDK4 and CDK6' }
  ];
  /* each change as a whole sentence: the copy comes before the change, and amplification is worded on its own (one
     copy of a gene cannot be "copied many times in one of its copies"); amplification asks no copies question */
  var CC_CHG = [
    { id: 'on', say: 'a mutation that leaves the protein switched on all the time', gain: true, one: true },
    { id: 'amp', say: 'many extra copies of the gene', gain: true, one: false },
    { id: 'stop', say: 'an early stop codon in one copy of the gene', gain: false, one: true },
    { id: 'del', say: 'a deletion that removes one copy of the gene', gain: false, one: true },
    { id: 'dead', say: 'a mutation that leaves the protein unable to do its job', gain: false, one: true }
  ];
  function ccGeneText(gn, ch, ti){
    var g = '<b>' + gn.name + '</b> gene';
    if(ch.id === 'amp') return 'In a cell in ' + ti + ', the ' + g + ' has been copied many times over, so the cell makes far more of the normal protein.';
    if(ch.id === 'del') return 'A cell in ' + ti + ' has lost one of its two copies of the ' + g + ' to a deletion.';
    var what = ch.id === 'on' ? (gn.onSay || ch.say) : ch.id === 'stop' ? 'a mutation that puts a stop codon early in the gene, so that copy makes no working protein' : ch.say;
    return 'In one of its two copies of the ' + g + ', a cell in ' + ti + ' has ' + what + '.';
  }
  var CC_TISSUE = ['the colon lining', 'the breast', 'the lung', 'the skin', 'the bladder lining', 'the pancreas'];
  var CC_GQ = {
    role: ['A proto-oncogene: it is an accelerator', 'A tumor suppressor: it is a brake'],
    push: ['Yes: it is like a stuck accelerator', 'Yes: it is like a broken brake', 'No: it does not push the cell to divide'],
    copies: ['One copy is enough', 'Both copies must be changed']
  };
  /* The gene ask's keys, from the role and the change (the validator repeats this rule). */
  function ccGeneKey(role, gain){ var push = role === 0 ? (gain ? 0 : 2) : (gain ? 2 : 1); return { role: role, push: push, copies: push === 2 ? null : (push === 0 ? 0 : 1) }; }
  function ccSplit(total, fr){ var out = fr.map(function(f, i){ return i ? Math.max(1, Math.round(total * f)) : 0; }); out[0] = total - out[1] - out[2] - out[3]; return out; }
  function genCc(r, c){
    var x = { kind: 'cc', ask: c.ask };
    if(c.ask === 'time'){
      var t = r.pick(CC_TISS.filter(function(z){ return z.how === (c.how || z.how); })), T = r.pick(t.T), N = r.int(150, 600);
      x.tissue = t.name; x.T = T; x.how = t.how; x.N = N;
      if(t.how === 'micro'){
        // prophase takes what is left after metaphase, anaphase and telophase; every stage has at least one cell
        var Mi = Math.round(N * r.real(0.05, 0.14)), sp = ccSplit(Mi, [0, r.real(0.16, 0.24), r.real(0.07, 0.12), r.real(0.1, 0.18)]);
        x.counts = { I: N - Mi, a: sp[0], b: sp[1], c: sp[2], d: sp[3] };
        x.stage = r.int(0, 2) ? null : r.pick(CC_STAGE)[0];
        x.text = '<p>A student squashed ' + t.name + ', stained it and counted <b>' + N + '</b> cells under the microscope (the table). In this tissue one cell cycle takes about <b>' + T + ' hours</b>.</p> <p>Assume the cells divide at random times, so the share of cells in a stage is the share of the cycle spent in it.</p>';
        x.label = N + ' cells of ' + t.name + (T === 18 ? ', an ' : ', a ') + T + ' hour cycle';
      } else {
        var g = Math.round(N * r.real(0.4, 0.58)), s = Math.round(N * r.real(0.24, 0.38)), m = N - g - s;
        if(m < Math.round(N * 0.08)){ s -= Math.round(N * 0.08) - m; m = N - g - s; }
        x.counts = { g: g, s: s, m: m }; x.phase = r.pick(CC_PHASE)[0];
        x.text = '<p>A DNA stain sorted <b>' + N + '</b> ' + t.name.replace(/ growing in a dish$/, '') + ' growing in a dish by how much DNA each held (the table): 2 units means G1, 2 to 4 units means S, and 4 units means G2 or M. One cell cycle takes about <b>' + T + ' hours</b>.</p> <p>Assume the cells divide at random times, so the share of cells in a phase is the share of the cycle spent in it.</p>';
        x.label = N + ' ' + t.name.replace(/ growing in a dish$/, '') + (T === 18 ? ', an ' : ', a ') + T + ' hour cycle';
      }
      return x;
    }
    if(c.ask === 'dna'){
      var o = r.pick(CC_ORG), gv = r.pick(CC_GIVEN), st = r.pick(CC_STATE.filter(function(z){ return z.id !== gv; })), G = CC_STATE.filter(function(z){ return z.id === gv; })[0];
      x.org = o.name; x.n2 = o.n2; x.x = o.x; x.d = o.d; x.given = gv; x.state = st.id;
      x.text = '<p>In ' + o.pl + ', 2n = <b>' + o.n2 + '</b>. ' + cap1(G.say) + ' holds <b>' + F(o.x * G.f, o.d) + ' pg</b> of DNA in its nucleus.</p> <p>Now think about <b>' + st.say + '</b>.</p>';
      x.label = o.name + ': ' + st.say;
      return x;
    }
    if(c.ask === 'arrest'){
      var sc = r.pick(CC_ARR), cells = r.pick(CC_CELLS), ks = Object.keys(sc.k), say = sc.say;
      if(sc.drugs) say = say.replace('{drug}', r.pick(sc.drugs)); if(sc.hits) say = say.replace('{hit}', r.pick(sc.hits));
      if(ks.length > 2){ ks = r.shuffle(ks).slice(0, 2); ks.sort(function(a, b){ return Object.keys(CC_Q).indexOf(a) - Object.keys(CC_Q).indexOf(b); }); }
      x.scen = sc.id; x.qs = ks; x.cells = cells;
      x.text = '<p>Dishes of ' + cells + ' are ' + say + '.</p>';
      x.label = cap1(cells) + ', ' + sc.id;
      return x;
    }
    var gn = r.pick(CC_GENE), ch = r.pick(CC_CHG), ti = r.pick(CC_TISSUE);
    x.ask = 'gene'; x.gene = gn.name; x.chg = ch.id;
    x.text = '<p>' + ccGeneText(gn, ch, ti) + ' Normally ' + gn.name + ' is ' + gn.job + '.</p>';
    x.label = gn.name + ': ' + (ch.id === 'on' && gn.onSay ? gn.onSay : ch.say);
    return x;
  }
  function cap1(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function cc(x){
    if(x.ask === 'time'){
      var N = x.N, T = x.T, ct = x.counts, parts, steps, table;
      if(x.how === 'micro'){
        var Mi = ct.a + ct.b + ct.c + ct.d, idx = 100 * Mi / N, minM = 60 * T * Mi / N;
        table = tableHtml(['Stage', 'Cells'], [['Interphase', String(ct.I)], ['Prophase', String(ct.a)], ['Metaphase', String(ct.b)], ['Anaphase', String(ct.c)], ['Telophase', String(ct.d)], ['Total', String(N)]], 'Cells counted in ' + x.tissue);
        parts = [help(num('index', 'What percent of the cells are in mitosis (the mitotic index)?', idx, 1, '%', '5.A', { rel: 0.003 }), 'Add the cells in the four stages of mitosis, divide by all ' + N + ' cells and multiply by 100.', [slip(100 * ct.I / N, 'That is the percent in interphase. Count the cells in prophase, metaphase, anaphase and telophase.'), slip(Mi, 'That is the number of cells in mitosis. Divide it by ' + N + ' and multiply by 100.'), slip(100 * ct.b / N, 'That is metaphase alone. Add all four stages of mitosis.')])];
        if(x.stage){
          var k = CC_STAGE.filter(function(z){ return z[0] === x.stage; })[0][1], n = ct[k], mins = 60 * T * n / N;
          parts.push(help(num('stage', 'About how many minutes does a cell spend in ' + x.stage + '?', mins, 0, 'min', '5.A', { rel: 0.01 }), 'Time in ' + x.stage + ' = (cells in ' + x.stage + ' ÷ all cells) × the cycle length, ' + T + ' h = ' + (60 * T) + ' min.', [slip(T * n / N, 'That is in hours. Multiply by 60 for minutes.'), slip(60 * T * n / Mi, 'You divided by the cells in mitosis. Divide by all ' + N + ' cells.'), slip(minM, 'That is all of mitosis. Use only the ' + n + ' cells in ' + x.stage + '.')]));
          steps = ['<b>Cells in mitosis:</b> ' + ct.a + ' + ' + ct.b + ' + ' + ct.c + ' + ' + ct.d + ' = ' + Mi + ', so the mitotic index is ' + Mi + ' ÷ ' + N + ' × 100 = <b>' + F(idx, 1) + '%</b>.',
            '<b>Time in ' + x.stage + ':</b> ' + n + ' ÷ ' + N + ' of the cells are in ' + x.stage + ', so a cell spends that share of its ' + T + ' h (' + (60 * T) + ' min) cycle there: ' + n + ' ÷ ' + N + ' × ' + (60 * T) + ' = <b>' + F(mins, 0) + ' min</b>.'];
        } else {
          parts.push(help(num('mit', 'About how many minutes does a cell spend in mitosis?', minM, 0, 'min', '5.A', { rel: 0.01 }), 'Time in mitosis = (cells in mitosis ÷ all cells) × the cycle length, ' + T + ' h = ' + (60 * T) + ' min.', [slip(T * Mi / N, 'That is in hours. Multiply by 60 for minutes.'), slip(60 * T * ct.I / N, 'That is the time in interphase. Use the cells in mitosis.'), slip(idx * T, 'Use the share as a fraction (' + F(Mi / N, 3) + '), not a percent, and the cycle in minutes.')]));
          steps = ['<b>Cells in mitosis:</b> ' + ct.a + ' + ' + ct.b + ' + ' + ct.c + ' + ' + ct.d + ' = ' + Mi + ', so the mitotic index is ' + Mi + ' ÷ ' + N + ' × 100 = <b>' + F(idx, 1) + '%</b>.',
            '<b>Time in mitosis:</b> a cell spends ' + F(Mi / N, 3) + ' of its ' + T + ' h (' + (60 * T) + ' min) cycle in mitosis: ' + F(Mi / N, 3) + ' × ' + (60 * T) + ' = <b>' + F(minM, 0) + ' min</b>.'];
        }
        return { parts: parts, steps: steps, table: table };
      }
      var ph = CC_PHASE.filter(function(z){ return z[0] === x.phase; })[0], nP = ct[ph[1]], pct = 100 * nP / N, hrs = T * nP / N;
      table = tableHtml(['DNA per cell', 'Phase', 'Cells'], [['2 units', 'G1', String(ct.g)], ['2 to 4 units', 'S', String(ct.s)], ['4 units', 'G2 or M', String(ct.m)], ['Total', '', String(N)]], 'Cells sorted by DNA content');
      parts = [help(num('pct', 'What percent of the cells are in ' + x.phase + '?', pct, 1, '%', '5.A', { rel: 0.003 }), 'Cells in ' + x.phase + ' ÷ all ' + N + ' cells × 100.', [slip(nP, 'That is the number of cells. Divide it by ' + N + ' and multiply by 100.')]),
        help(num('hrs', 'About how many hours does a cell spend in ' + x.phase + '?', hrs, 1, 'h', '5.A', { rel: 0.01 }), 'Time in ' + x.phase + ' = (cells in ' + x.phase + ' ÷ all cells) × ' + T + ' h.', [slip(60 * T * nP / N, 'That is in minutes. The question asks for hours.'), slip(pct * T, 'Use the share as a fraction (' + F(nP / N, 3) + '), not a percent.'), slip(T * (N - nP) / N, 'That is the time in the other phases.')])];
      steps = ['<b>Share in ' + x.phase + ':</b> ' + nP + ' ÷ ' + N + ' = ' + F(nP / N, 3) + ', or <b>' + F(pct, 1) + '%</b>.',
        '<b>Time in ' + x.phase + ':</b> ' + F(nP / N, 3) + ' × ' + T + ' h = <b>' + F(hrs, 1) + ' h</b>.'];
      return { parts: parts, steps: steps, table: table };
    }
    if(x.ask === 'dna'){
      var st = CC_STATE.filter(function(z){ return z.id === x.state; })[0], G = CC_STATE.filter(function(z){ return z.id === x.given; })[0], g1 = x.x, dna = g1 * st.f, chr = x.n2 * st.chr;
      var pts = [help(num('dna', 'How much DNA does it hold?', dna, x.d, 'pg', '5.A', { rel: 0.004 }), 'A G1 cell holds ' + F(g1, x.d) + ' pg. DNA doubles in S phase and is shared between two cells at cytokinesis.', [slip(g1 * G.f === dna ? NaN : g1 * G.f, 'That is the amount in the cell you were given. Has DNA been copied, or shared out, since?'), slip(dna * 2, 'DNA doubles once, in S phase. Count from a G1 cell, ' + F(g1, x.d) + ' pg.'), slip(dna / 2, st.f > 1 ? 'The DNA is not shared out until cytokinesis.' : st.id === 'dau' ? 'Cytokinesis shares the copied DNA between two cells, so each daughter holds as much as a G1 cell, not half of it.' : 'This cell has not copied its DNA and has not divided: it holds the G1 amount.')]),
        helpN(num('chr', 'How many chromosomes does it have? (Count the centromeres.)', chr, 0, '', '5.A', { exact: true }), 'Copying DNA does not change the number of chromosomes: each becomes two sister chromatids joined at one centromere. Only at anaphase do the sisters separate into chromosomes of their own.', [slip(x.n2 * 2 === chr ? NaN : x.n2 * 2, 'Copied chromosomes are still one chromosome each until anaphase separates the sisters.'), slip(x.n2 / 2, 'That is n. A body cell is diploid: 2n = ' + x.n2 + '.'), slip(x.n2 === chr ? NaN : x.n2, 'In anaphase the sisters have separated: each is now a chromosome, so there are twice as many for a moment.')])];
      if(st.cht != null) pts.push(helpN(num('cht', 'How many chromatids? (An unduplicated chromosome is one chromatid; a duplicated one is two sister chromatids.)', x.n2 * st.cht, 0, '', '5.A', { exact: true }), 'Before S phase each chromosome is one chromatid; after it each is two, until anaphase.', [slip(st.cht === 2 ? x.n2 : x.n2 * 2, st.cht === 2 ? 'The DNA has been copied, so each chromosome is two sister chromatids.' : 'This cell has not copied its DNA (or has just divided): one chromatid per chromosome.')]));
      var where = { g0: 'G0 is before S, so the DNA is not copied', g1: 'G1 is before S, so the DNA is not copied', h1: 'a cell held at the G1 checkpoint has not entered S', smid: 'halfway through S, half of the DNA is copied', g2: 'G2 is after S, so all the DNA is copied', h2: 'a cell held at G2 has finished S', pro: 'prophase comes after S, before the cell divides', meta: 'metaphase comes after S, before the cell divides', spin: 'the cell copied its DNA in S and cannot divide', ana: 'in anaphase the copied DNA is still in one cell', dau: 'cytokinesis shares the copied DNA between two cells' }[st.id];
      var stp = ['<b>From what you were given:</b> ' + G.say + ' holds ' + F(g1 * G.f, x.d) + ' pg, so a G1 cell holds ' + (G.f === 2 ? F(g1 * 2, x.d) + ' ÷ 2 = ' : '') + F(g1, x.d) + ' pg.',
        '<b>DNA:</b> ' + where + ': ' + F(st.f, st.f === 1.5 ? 1 : 0) + ' × ' + F(g1, x.d) + ' = <b>' + F(dna, x.d) + ' pg</b>.',
        '<b>Chromosomes:</b> ' + (st.chr === 2 ? 'in anaphase each sister chromatid has its own centromere, so there are 2 × ' + x.n2 + ' = <b>' + chr + '</b> for a moment.' : 'copying does not change the number of centromeres: <b>' + chr + '</b>.')];
      if(st.cht != null) stp.push('<b>Chromatids:</b> ' + (st.cht === 2 ? 'two per chromosome: 2 × ' + x.n2 + ' = <b>' + (2 * x.n2) + '</b>.' : 'one per chromosome: <b>' + x.n2 + '</b>.'));
      return { parts: pts, steps: stp };
    }
    if(x.ask === 'arrest'){
      var sc = CC_ARR.filter(function(z){ return z.id === x.scen; })[0];
      var ps = x.qs.map(function(q){ var Q = CC_Q[q]; return help(choice(q, Q.label, Q.options, sc.k[q], '6.B'), Q.hint); });
      return { parts: ps, steps: ['<b>What happens:</b> ' + sc.why].concat(x.qs.map(function(q){ return '<b>' + CC_Q[q].label + '</b> ' + CC_Q[q].options[sc.k[q]] + '.'; })) };
    }
    var gn = CC_GENE.filter(function(z){ return z.name === x.gene; })[0], ch = CC_CHG.filter(function(z){ return z.id === x.chg; })[0], key = ccGeneKey(gn.role, ch.gain);
    var gp = [help(choice('role', 'What kind of gene is the normal ' + gn.name + ' gene?', CC_GQ.role, key.role, '6.B'), 'An accelerator (proto-oncogene) helps a cell divide; a brake (tumor suppressor) stops it dividing or removes it.'),
      help(choice('push', 'Does this change push the cell toward dividing out of control?', CC_GQ.push, key.push, '6.B'), 'Ask whether the change makes the protein do more or less of its job, then whether that job helps division or stops it.')];
    if(key.copies != null && ch.one) gp.push(help(choice('copies', 'How many of the cell\u2019s two copies of the gene must carry such a change before it loses control?', CC_GQ.copies, key.copies, '6.B'), 'A stuck accelerator works even if the other copy is normal. A brake still works while one normal copy is left.'));
    var more = ch.gain ? 'The change gives more of the protein\u2019s activity.' : 'The change removes the protein\u2019s activity.';
    var res = key.push === 0 ? (ch.one ? 'More activity of an accelerator drives the cell to divide even without a growth signal: one changed copy is enough (dominant at the level of the cell).' : 'More activity of an accelerator drives the cell to divide even without a growth signal.') : key.push === 1 ? 'Losing a brake removes a check on division, but the other normal copy still makes the brake: both copies must be lost (recessive at the level of the cell).' : (gn.role === 0 ? 'Losing an accelerator\u2019s activity does not push the cell to divide; with one copy left working, the cell may hardly change.' : 'More of a brake does not push the cell to divide: if anything it holds the cell back.');
    return { parts: gp, steps: ['<b>The gene:</b> ' + gn.name + ' is ' + gn.job + ', so it is ' + (gn.role === 0 ? 'an accelerator (a proto-oncogene).' : 'a brake (a tumor suppressor).'), '<b>The change:</b> ' + more + ' ' + res] };
  }

  /* ------------------------------------------------ 14. signal transduction (follow the signal, tools v2 2026-12-23) */
  /* Kind sig (docs/tools-v2-bio-signal-transduction-amplification-brief.md). Three asks:
       amp    a cascade's numbers per step (switches on, makes per second, for how long): how many at a step;
              the key is the product, recomputed by the validator;
       drug   liver cells given epinephrine with and without a drug or toxin: higher, about the same or lower, read from
              ApBioMath.signal (the tool's own model); a quantity whose ratio sits near a class border is never asked;
       off    epinephrine washed out after 120 s, with or without a drug: how far glucose release has fallen, from the
              model, and what switches a named step off in a normal cell. */
  var SIG_AMP = [
    { id: 'epi', shape: 'top', hormone: 'epinephrine', cell: 'liver cell', rec: ['its receptor', 'their receptors'] },
    { id: 'glu', shape: 'top', hormone: 'glucagon', cell: 'liver cell', rec: ['a glucagon receptor', 'glucagon receptors'] },
    { id: 'fat', shape: 'top', hormone: 'epinephrine', cell: 'fat cell', rec: ['its receptor', 'their receptors'] },
    { id: 'smell', shape: 'top', hormone: 'odor', cell: 'smell neuron in the nose', rec: ['an odorant receptor', 'odorant receptors'], g: 'G proteins (G olf)' },
    { id: 'gly', shape: 'bottom' },
    { id: 'eye', shape: 'eye' }
  ];
  var SIG_N = { r: [1, 1, 1, 2, 3, 4, 5], g: [10, 15, 20, 25, 30, 40, 50, 60, 80, 100], c: [50, 100, 150, 200, 250, 400, 500, 1000], s: [2, 3, 4, 5, 10, 15, 20],
    a: [1, 2, 3, 5, 10], k1: [5, 10, 15, 20, 30], k2: [4, 5, 8, 10, 12, 20], k3: [10, 20, 25, 50, 100], t: [100, 150, 200, 250, 300, 500], h: [400, 500, 800, 1000, 2000] };
  function genSigAmp(r, c){
    var p = r.pick(SIG_AMP.filter(function(z){ return !c.shape || z.shape === c.shape; })), x = { kind: 'sig', ask: 'amp', path: p.id, shape: p.shape };
    function pk(k){ return r.pick(SIG_N[k]); }
    if(p.shape === 'top'){
      x.n = { r: pk('r'), g: pk('g'), c: pk('c'), s: pk('s') };
      x.text = '<p>In a ' + p.cell + ', <b>' + x.n.r + '</b> ' + p.hormone + ' molecule' + (x.n.r > 1 ? 's bind ' + p.rec[1] : ' binds ' + p.rec[0]) + '. While bound, each receptor switches on <b>' + x.n.g + '</b> ' + (p.g || 'G proteins') + '. Each active G protein switches on <b>one</b> adenylyl cyclase, and each active adenylyl cyclase makes <b>' + x.n.c + '</b> cAMP molecules per second for <b>' + x.n.s + ' seconds</b>.</p>';
      x.label = (p.hormone === 'odor' ? 'An odor' : cap1(p.hormone)) + ' in a ' + p.cell;
    } else if(p.shape === 'bottom'){
      x.n = { a: pk('a'), k1: pk('k1'), k2: pk('k2'), k3: pk('k3'), s: pk('s') };
      x.text = '<p>In a liver cell, cAMP has switched on <b>' + x.n.a + '</b> PKA molecule' + (x.n.a > 1 ? 's' : '') + '. Each active PKA switches on <b>' + x.n.k1 + '</b> phosphorylase kinase molecules, each of those switches on <b>' + x.n.k2 + '</b> glycogen phosphorylase molecules, and each glycogen phosphorylase releases <b>' + x.n.k3 + '</b> glucose units from glycogen per second (each comes off as glucose 1-phosphate, which the liver cell turns into glucose).</p> <p>Count the glucose released over <b>' + x.n.s + ' seconds</b>.</p>';
      x.label = 'From PKA to glucose';
    } else {
      x.n = { t: pk('t'), s: r.pick([0.5, 1, 2, 3]), h: pk('h') };
      x.text = '<p>In a rod cell of the eye, one photon switches on one rhodopsin (a G protein-coupled receptor). The active rhodopsin switches on <b>' + x.n.t + '</b> transducin molecules (a G protein) per second for <b>' + F(x.n.s, x.n.s % 1 ? 1 : 0) + ' second' + (x.n.s === 1 ? '' : 's') + '</b>. Each active transducin switches on <b>one</b> phosphodiesterase, and each phosphodiesterase breaks down <b>' + x.n.h + '</b> cGMP molecules per second.</p>';
      x.label = 'One photon in a rod cell';
    }
    return x;
  }
  /* the model's runs, one per setting (pure; a cache keeps the page and the validator quick) */
  var SIG_CACHE = {};
  function sigRun(p, L, agent, tOff){
    var k = [L, agent || 'none', tOff == null ? 'x' : tOff].join('|');
    if(!SIG_CACHE[k]) SIG_CACHE[k] = M.signal.simulate(p, { L: L, tOff: tOff == null ? 1e9 : tOff, gprotein: agent === 'on' ? 'on' : agent === 'off' ? 'off' : 'normal', antagonist: agent === 'antagonist', pde: agent === 'pde', pka: agent === 'pka' });
    return SIG_CACHE[k];
  }
  var SIG_AGENTS = [
    { type: 'antagonist', name: 'a receptor antagonist, a drug that binds the epinephrine receptor without switching it on' },
    { type: 'on', name: 'cholera toxin, which stops the G protein from breaking down its GTP', pre: true },
    { type: 'on', name: 'a mutant G protein that cannot break down its GTP', cells: true },
    { type: 'off', name: 'a mutant G protein that cannot pick up GTP', cells: true },
    { type: 'pde', name: 'IBMX, a drug that blocks phosphodiesterase' },
    { type: 'pde', name: 'a phosphodiesterase inhibitor' },
    { type: 'pka', name: 'H-89, a drug that blocks the active site of PKA' },
    { type: 'pka', name: 'a PKA inhibitor' }
  ];
  var SIG_QTY = [['R', 'epinephrine receptors with epinephrine bound', 'Number of epinephrine receptors with epinephrine bound'], ['G', 'active G proteins', 'Number of active G proteins'], ['cAMP', 'cAMP molecules', 'Number of cAMP molecules'], ['PKA', 'active (free, unblocked) PKA', 'Amount of active (free, unblocked) PKA'], ['rate', 'glucose released per second', 'Glucose released per second']];
  /* the sentence that gives the second dish (or the cells) its drug: a drug added "from the start" leads its sentence, so
     the appositive cannot swallow it; cholera toxin needs time to act (uptake, transport, ADP-ribosylation of Gs alpha), so
     its cells were treated an hour beforehand; a mutant protein is made by the cells, never added to the medium */
  function sigDrugSay(ag, who){
    if(ag.cells) return 'In place of the normal G protein, the cells' + who + ' make <b>' + ag.name + '</b>.';
    if(ag.pre) return 'An hour beforehand, the cells' + who + ' were treated with <b>' + ag.name + '</b>.';
    return 'From the start, ' + (who ? 'the second dish also gets' : 'the cells also get') + ' <b>' + ag.name + '</b>.';
  }
  var SIG_CMP = ['Higher', 'About the same', 'Lower'];
  var SIG_DOSE = [1, 2, 5, 10, 20, 50, 100];
  /* Higher (0) / about the same (1) / lower (2), or null when the ratio sits near a border (never asked). */
  function sigClass(ratio){ if(!(ratio >= 0) || !isFinite(ratio)) return ratio === Infinity ? 0 : null; if(ratio >= 1.4) return 0; if(ratio <= 0.7) return 2; if(ratio >= 0.92 && ratio <= 1.08) return 1; return null; }
  function sigCmp(p, L, agent, t, q){
    var a = M.signal.at(sigRun(p, L, agent), t)[q], b = M.signal.at(sigRun(p, L, null), t)[q];
    return { drug: a, norm: b, cls: sigClass(b > 0 ? a / b : (a > 0 ? Infinity : 1)) };
  }
  function genSigDrug(r, c){
    var p = c.model;
    for(var tries = 0; tries < 60; tries++){
      var ag = r.pick(SIG_AGENTS), L = r.pick(SIG_DOSE), t = r.pick([30, 60, 120]);
      var ok = SIG_QTY.filter(function(q){ return sigCmp(p, L, ag.type, t, q[0]).cls != null; });
      if(ok.length < 2) continue;
      var qs = r.shuffle(ok).slice(0, 2).sort(function(a, b){ return SIG_QTY.indexOf(a) - SIG_QTY.indexOf(b); });
      return { kind: 'sig', ask: 'drug', agent: ag.type, agentName: ag.name, L: L, t: t, qs: qs.map(function(q){ return q[0]; }), model: p,
        text: '<p>Two dishes of liver cells get <b>' + L + ' nM epinephrine</b> at time 0. ' + sigDrugSay(ag, ' in the second dish') + ' Compare the two dishes <b>' + t + ' s</b> later.</p>',
        label: L + ' nM epinephrine with ' + ag.name.split(',')[0] + ', at ' + t + ' s' };
    }
    return genSigDrug(r, Object.assign({}, c, { model: p }));
  }
  var SIG_FALL = ['More than half of its rise is left', 'Between a twentieth and half of its rise is left', 'Less than a twentieth is left: about back to resting'];
  var SIG_STEP = [['R', 'the receptor'], ['G', 'the active G protein'], ['cAMP', 'cAMP'], ['PhK', 'active phosphorylase kinase'], ['GP', 'active glycogen phosphorylase']];
  var SIG_OFFBY = ['Epinephrine leaves the receptor', 'The G protein breaks down its GTP to GDP', 'Phosphodiesterase breaks cAMP down to AMP', 'Phosphatases remove the phosphate groups'];
  var SIG_OFFKEY = { R: 0, G: 1, cAMP: 2, PhK: 3, GP: 3 };
  /* the share of glucose release's rise above resting that is left at a time after washout at 120 s */
  function sigLeft(p, L, agent, dt){
    var run = sigRun(p, L, agent, 120), base = M.signal.basal(p), b0 = p.kGP * base.P, top = M.signal.at(run, 120).rate - b0, now = M.signal.at(run, 120 + dt).rate - b0;
    return top > 0 ? now / top : 0;
  }
  /* the figure's curve: the share of the rise left at each second from the washout to 180 s after it, capped at 1 (a G
     protein locked on can push release a hair above its level at washout); the key is read from the same numbers */
  function sigLeftCurve(p, L, agent){ var out = []; for(var s = 0; s <= 180; s++) out.push(Math.max(0, Math.min(1, sigLeft(p, L, agent, s)))); return out; }
  function sigFallClass(f){ if(f > 0.6) return 0; if(f < 0.4 && f > 0.07) return 1; if(f < 0.035) return 2; return null; }
  function genSigOff(r, c){
    var p = c.model;
    for(var tries = 0; tries < 80; tries++){
      var agp = r.pick([null, null, 'pde', 'on', 'antagonist']), ag = agp ? r.pick(SIG_AGENTS.filter(function(z){ return z.type === agp; })) : null, L = r.pick(SIG_DOSE), dt = r.pick([10, 20, 30, 45, 60, 90, 120, 180]);
      var f = sigLeft(p, L, agp, dt), cls = sigFallClass(f);
      if(cls == null) continue;
      var st = r.pick(SIG_STEP);
      return { kind: 'sig', ask: 'off', agent: agp, agentName: ag ? ag.name : null, L: L, dt: dt, step: st[0], model: p,
        text: '<p>Liver cells get <b>' + L + ' nM epinephrine</b> at time 0 and glucose release climbs.' + (ag ? ' ' + sigDrugSay(ag, '') : '') + ' At <b>120 s</b> the epinephrine is washed away. Look at the cells <b>' + dt + ' s</b> after the washout. The figure shows this tool\u2019s model of glucose release after the washout.</p>',
        label: L + ' nM epinephrine' + (ag ? ' with ' + ag.name.split(',')[0] : '') + ', ' + dt + ' s after washout' };
    }
    return genSigOff(r, c);
  }
  function genSig(r, c){ return c.ask === 'drug' ? genSigDrug(r, c) : c.ask === 'off' ? genSigOff(r, c) : genSigAmp(r, c); }
  function fmtN(v){ return F(v, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function sig(x){
    if(x.ask === 'amp'){
      var n = x.n, parts, steps;
      if(x.shape === 'top'){
        var G = n.r * n.g, C = G * n.c * n.s;
        parts = [help(num('g', 'How many G proteins are switched on?', G, 0, '', '5.A', { exact: true }), n.r + ' receptor' + (n.r > 1 ? 's' : '') + ' × ' + n.g + ' G proteins each.', [slip(n.r + n.g, 'Each receptor switches on ' + n.g + ': multiply, do not add.'), slip(n.g, 'That is for one receptor. There are ' + n.r + '.')]),
          help(num('c', 'How many cAMP molecules are made?', C, 0, '', '5.A', { rel: 0.005 }), G + ' adenylyl cyclases (one per G protein) × ' + n.c + ' cAMP per second × ' + n.s + ' s.', [slip(G * n.c, 'That is cAMP made in one second. Multiply by ' + n.s + ' s.'), slip(n.g * n.c * n.s, 'That is from one receptor. There are ' + n.r + '.'), slip(n.c * n.s, 'That is from one adenylyl cyclase. There are ' + G + '.')])];
        steps = ['<b>G proteins:</b> ' + n.r + ' × ' + n.g + ' = <b>' + fmtN(G) + '</b>. Binding a G protein to adenylyl cyclase is one to one, so ' + fmtN(G) + ' cyclases are switched on: that step passes the signal on without multiplying it.',
          '<b>cAMP:</b> ' + fmtN(G) + ' × ' + n.c + ' per s × ' + n.s + ' s = <b>' + fmtN(C) + '</b>. Each enzyme makes many products, so this step multiplies the signal (amplification).'];
      } else if(x.shape === 'bottom'){
        var gp = n.a * n.k1 * n.k2, gl = gp * n.k3 * n.s;
        parts = [help(num('gp', 'How many glycogen phosphorylase molecules are switched on?', gp, 0, '', '5.A', { exact: true }), n.a + ' PKA × ' + n.k1 + ' × ' + n.k2 + '.', [slip(n.a * n.k1, 'That is phosphorylase kinase. Each of those switches on ' + n.k2 + ' glycogen phosphorylase.'), slip(n.a + n.k1 + n.k2, 'Each step multiplies: do not add.')]),
          help(num('glc', 'How many glucose units are released in ' + n.s + ' seconds?', gl, 0, '', '5.A', { rel: 0.005 }), gp + ' glycogen phosphorylase × ' + n.k3 + ' per second × ' + n.s + ' s.', [slip(gp * n.k3, 'That is in one second. Multiply by ' + n.s + ' s.'), slip(n.k1 * n.k2 * n.k3 * n.s, 'That is from one PKA. There ' + (n.a > 1 ? 'are ' + n.a : 'is 1') + '.')])];
        steps = ['<b>Phosphorylase kinase:</b> ' + n.a + ' × ' + n.k1 + ' = ' + fmtN(n.a * n.k1) + '. <b>Glycogen phosphorylase:</b> ' + fmtN(n.a * n.k1) + ' × ' + n.k2 + ' = <b>' + fmtN(gp) + '</b>.',
          '<b>Glucose:</b> ' + fmtN(gp) + ' × ' + n.k3 + ' per s × ' + n.s + ' s = <b>' + fmtN(gl) + '</b>. Every step is an enzyme switching on (or making) many of the next, so the numbers multiply.'];
      } else {
        var tr = n.t * n.s, cg = tr * n.h;
        parts = [help(num('tr', 'How many transducin molecules are switched on?', tr, 0, '', '5.A', { exact: true }), n.t + ' per second × ' + F(n.s, n.s % 1 ? 1 : 0) + ' s.', [slip(n.t, 'That is in one second. Multiply by the time.')]),
          help(num('cg', 'How many cGMP molecules are broken down each second?', cg, 0, '', '5.A', { rel: 0.005 }), tr + ' phosphodiesterases (one per transducin) × ' + n.h + ' cGMP per second.', [slip(n.t * n.h, 'That counts one second of transducin. Use all ' + tr + '.'), slip(cg * n.s, 'The question asks per second, after all ' + tr + ' are on.')])];
        steps = ['<b>Transducin:</b> ' + n.t + ' × ' + F(n.s, n.s % 1 ? 1 : 0) + ' = <b>' + fmtN(tr) + '</b> from one photon.', '<b>cGMP broken down:</b> ' + fmtN(tr) + ' phosphodiesterases × ' + n.h + ' per s = <b>' + fmtN(cg) + '</b> per second. One photon, ' + fmtN(cg) + ' cGMP broken down each second: that is amplification.'];
      }
      return { parts: parts, steps: steps };
    }
    var p = x.model;
    if(x.ask === 'drug'){
      var hint = { R: 'The receptor only "sees" epinephrine and anything competing with it for the same site.', G: 'A bound receptor switches G proteins on; a G protein switches itself off by breaking down its GTP.', cAMP: 'Active adenylyl cyclase makes cAMP; phosphodiesterase breaks it down.', PKA: 'cAMP frees PKA\u2019s active parts; a PKA inhibitor blocks those active parts.', rate: 'Glucose release follows the kinase cascade after PKA: phosphorylase kinase, then glycogen phosphorylase.' };
      var ps = x.qs.map(function(q){ var Q = SIG_QTY.filter(function(z){ return z[0] === q; })[0], cm = sigCmp(p, x.L, x.agent, x.t, q); return help(choice(q, Q[2] + ' in the second dish, compared with the first', SIG_CMP, cm.cls, '6.B'), hint[q]); });
      var act = { antagonist: 'The antagonist competes with epinephrine for the receptor, so fewer receptors have epinephrine bound and every step after it is weaker (a high dose of epinephrine can make up for it).', on: 'The G protein cannot switch itself off, so active G protein builds up and adenylyl cyclase keeps making cAMP.', off: 'The G protein cannot be switched on, so nothing after the receptor happens: no extra cAMP, PKA or glucose.', pde: 'cAMP is broken down far more slowly, so it builds up higher and so does everything it switches on.', pka: 'cAMP still frees PKA, but the inhibitor blocks PKA\u2019s active site, so the kinase cascade and glucose release stop at PKA.' }[x.agent];
      return { parts: ps, steps: ['<b>What the drug does:</b> ' + act].concat(x.qs.map(function(q){ var Q = SIG_QTY.filter(function(z){ return z[0] === q; })[0], cm = sigCmp(p, x.L, x.agent, x.t, q); return '<b>' + Q[2] + ':</b> ' + fmtN(cm.drug) + ' in the second dish against ' + fmtN(cm.norm) + ' in the first (this tool\u2019s model): <b>' + SIG_CMP[cm.cls].toLowerCase() + '</b>.'; })) };
    }
    var f = sigLeft(p, x.L, x.agent, x.dt), cls = sigFallClass(f), st = SIG_STEP.filter(function(z){ return z[0] === x.step; })[0];
    var why = x.agent === 'on' ? 'The G protein cannot break down its GTP, so it stays on after epinephrine has gone, cAMP stays high and glucose keeps pouring out.' : x.agent === 'pde' ? 'With phosphodiesterase blocked, cAMP lingers long after the G proteins have switched off, so the response fades slowly.' : x.agent === 'antagonist' ? 'The antagonist made the rise smaller, but once epinephrine is gone every step switches off as it does without the drug.' : 'Epinephrine leaves the receptors within seconds, G proteins switch off as they break down GTP, phosphodiesterase clears cAMP, and phosphatases switch the enzymes off.';
    return { parts: [help(choice('left', 'Read the curve: glucose release ' + x.dt + ' s after washout, compared with its rise above resting just before', SIG_FALL, cls, '6.B'), 'Find ' + x.dt + ' s on the curve and compare it with the dashed lines at half and a twentieth of the rise. Each step switches off on its own clock, and the last step lags the others.'),
      help(choice('by', 'In a normal cell, what switches off ' + st[1] + ' once epinephrine is gone?', SIG_OFFBY, SIG_OFFKEY[x.step], '6.B'), 'Every switch in the pathway has its own off switch. Name the one for this molecule.')],
      steps: ['<b>After washout:</b> ' + why + ' In this tool\u2019s model (the curve) ' + F(100 * Math.max(0, Math.min(1, f)), 0) + '% of the rise is left after ' + x.dt + ' s: <b>' + SIG_FALL[cls].charAt(0).toLowerCase() + SIG_FALL[cls].slice(1) + '</b>.', '<b>What switches off ' + st[1] + ':</b> ' + SIG_OFFBY[SIG_OFFKEY[x.step]] + '.'] };
  }


  /* ------------------------------------------------ 15. population growth (tools v2 2026-12-24) */
  /* Kind pop (docs/tools-v2-bio-population-growth-brief.md). Every key comes from the formula sheet's forms:
       rate   logistic: the per-capita rate and dN/dt at a given N, and what the population is doing (N can be above K)
       bd     births and deaths: dN/dt = B − D, the per-capita rate, next year's size
       peak   the N where dN/dt is largest (K/2), that dN/dt (r_max K / 4), and which way N must move to raise dN/dt
       findk  a measured dN/dt back to the carrying capacity
       factor deaths at three densities: density-dependent or density-independent, read from the data */
  var POP_DO = ['Growing, and speeding up', 'Growing, but slowing down', 'Shrinking toward K'];
  var POP_MOVE = ['A slightly larger population', 'A slightly smaller population'];
  var POP_TYPE = ['Density-dependent', 'Density-independent'];
  function popN(v){ return Math.round(v).toLocaleString('en-US'); }
  function genPop(r, c){
    var ask = c.ask, v = r.pick(c.variants), x = { kind: 'pop', ask: ask, v: v }, u = v.unit;
    if(ask === 'bd'){
      x.N = r.int(4, 60) * 50; var b = r.int(8, 60) / 100, d = r.int(4, 50) / 100;
      while(Math.abs(b - d) < 0.03) d = r.int(4, 50) / 100;
      x.B = Math.round(x.N * b); x.D = Math.round(x.N * d);
      x.text = '<p>' + v.say + ' At the start of one ' + u + ' there are <b>' + popN(x.N) + ' ' + v.pl + '</b>. During that ' + u + ', <b>' + popN(x.B) + '</b> are born and <b>' + popN(x.D) + '</b> die. None arrive or leave.</p>';
      x.label = 'Births and deaths: N ' + x.N + ', ' + x.B + ' born, ' + x.D + ' die';
      return x;
    }
    if(ask === 'factor'){
      // three populations of very different density; the share that dies is flat, or climbs clearly with density
      var base = r.int(1, 4) * 100; x.N = [base, base * 2, base * 5];
      var s0 = r.int(6, 9) * 5;
      x.dep = !!v.dep;
      x.S = x.dep ? [r.int(5, 12), r.int(24, 34), r.int(52, 70)] : [s0 + r.int(-2, 2), s0 + r.int(-2, 2), s0 + r.int(-2, 2)];
      x.i = r.int(0, 2);
x.text = '<p>' + v.say + ' Three study areas of the same size hold <b>' + popN(x.N[0]) + ', ' + popN(x.N[1]) + ' and ' + popN(x.N[2]) + ' ' + v.pl + '</b> (A, B and C). Of these, <b>' + x.S[0] + '%, ' + x.S[1] + '% and ' + x.S[2] + '%</b> die.</p>';
      x.label = 'Deaths at three densities: ' + v.id;
      return x;
    }
    x.K = r.pick([400, 600, 800, 1000, 1200, 1600, 2000, 4000]); x.r = r.int(v.r[0], v.r[1]) * 0.05;   // r_max stays in a sensible range for the animal
    x.r = r6(M.round(x.r, 2));
    if(ask === 'rate'){
      x.N = x.K * r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8, 0.9, 1.1, 1.2, 1.25]); x.N = Math.round(x.N);
      x.text = '<p>' + v.say + ' They grow logistically, with <b>r<sub>max</sub> = ' + F(x.r, 2) + ' per ' + u + '</b> and a carrying capacity of <b>K = ' + popN(x.K) + '</b>. Right now there are <b>N = ' + popN(x.N) + ' ' + v.pl + '</b>.</p>';
      x.label = 'Logistic growth: N ' + x.N + ', K ' + x.K + ', r ' + F(x.r, 2);
      return x;
    }
    if(ask === 'peak'){
      x.N = Math.round(x.K * r.pick([0.1, 0.2, 0.3, 0.7, 0.8, 0.9]));
      x.text = '<p>' + v.say + ' They grow logistically, with <b>r<sub>max</sub> = ' + F(x.r, 2) + ' per ' + u + '</b> and a carrying capacity of <b>K = ' + popN(x.K) + '</b>. Right now there are <b>N = ' + popN(x.N) + ' ' + v.pl + '</b>.</p>';
      x.label = 'Fastest growth: K ' + x.K + ', r ' + F(x.r, 2) + ', N ' + x.N;
      return x;
    }
    // findk: N a clean share of K, so the measured dN/dt is exact to two decimals
    var f = r.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]);
    x.N = Math.round(x.K * f); x.g = r6(M.round(M.population.rate('log', x.r, x.K, x.N), 2));
    x.text = '<p>' + v.say + ' With plenty of food and space each one would add <b>r<sub>max</sub> = ' + F(x.r, 2) + ' per ' + u + '</b>. A survey counts <b>N = ' + popN(x.N) + ' ' + v.pl + '</b>, and finds the population growing by <b>' + x.g.toLocaleString('en-US') + ' per ' + u + '</b>. Assume logistic growth.</p>';
    x.label = 'Find K: N ' + x.N + ', dN/dt ' + x.g + ', r ' + F(x.r, 2);
    return x;
  }
  function pop(x){
    var P = M.population, u = x.v.unit, pu = 'per ' + u, pl = x.v.pl, parts, steps, pc, g;
    if(x.ask === 'bd'){
      g = x.B - x.D; pc = g / x.N;
      parts = [help(num('g', 'dN/dt', g, 0, pl + ' ' + pu, '5.A', { exact: true }), 'dN/dt = B − D: births minus deaths.', [slip(x.B + x.D, 'Deaths take individuals away: subtract them.'), slip(-g, 'Births minus deaths, in that order. The sign tells you whether the population grows.'), slip(x.B, 'That counts the births only.')]),
        help(num('pc', 'Per-capita growth rate', pc, 3, pu, '5.A'), 'Divide dN/dt by N: the growth per individual.', [slip(x.B / x.N, 'That is the birth rate per individual. Take the deaths away first.')]),
        help(num('n1', 'Population size one ' + u + ' later', x.N + g, 0, pl, '5.A', { exact: true }), 'Add dN/dt for one ' + u + ' to N.', [slip(x.N - g, 'Check the sign of dN/dt.'), slip(x.N + x.B, 'Take the deaths away too.')])];
      steps = ['<b>dN/dt</b> = B − D = ' + popN(x.B) + ' − ' + popN(x.D) + ' = <b>' + F(g, 0) + ' ' + pl + ' ' + pu + '</b>.', '<b>Per-capita rate</b> = (dN/dt) / N = ' + F(g, 0) + ' / ' + popN(x.N) + ' = <b>' + F(pc, 3) + ' ' + pu + '</b>.', '<b>One ' + u + ' later:</b> ' + popN(x.N) + (g < 0 ? ' − ' : ' + ') + popN(Math.abs(g)) + ' = <b>' + popN(x.N + g) + '</b>.'];
      return { parts: parts, steps: steps };
    }
    if(x.ask === 'factor'){
      var i = x.i, dead = Math.round(x.N[i] * x.S[i] / 100), nm = 'ABC'[i];
      parts = [help(choice('type', 'What kind of limiting factor do the data show?', POP_TYPE, x.dep ? 0 : 1, '4.B'), 'Compare the share that died, not the number. Does the share climb as the population gets denser?'),
        help(num('dead', 'Deaths in study area ' + nm, dead, 0, pl, '5.A', { exact: true }), 'Multiply the number of ' + pl + ' by the share that died.', [slip(x.N[i] - dead, 'Those are the survivors.'), slip(x.S[i], 'That is the share in percent. Multiply it by the number of animals.')])];
      steps = ['<b>Read the shares:</b> ' + x.S.map(function(s, k){ return s + '% of ' + popN(x.N[k]); }).join(', ') + '. ' + (x.dep ? 'The share climbs with density, so the factor is <b>density-dependent</b>.' : 'The share is about the same at every density, so the factor is <b>density-independent</b>.'),
        '<b>Why:</b> ' + x.v.why, '<b>Deaths in ' + nm + ':</b> ' + popN(x.N[i]) + ' × ' + F(x.S[i] / 100, 2) + ' = <b>' + popN(dead) + '</b>.' + (x.dep ? '' : ' A denser population loses more individuals, but the same share.')];
      return { parts: parts, steps: steps };
    }
    if(x.ask === 'rate'){
      pc = P.perCap('log', x.r, x.K, x.N); g = P.rate('log', x.r, x.K, x.N);
      var left = (x.K - x.N) / x.K;
      parts = [help(num('pc', 'Per-capita growth rate', pc, 3, pu, '5.A'), 'r<sub>max</sub> × (K − N)/K: the share of K still unused, times r<sub>max</sub>.', [slip(x.r, 'That is r<sub>max</sub>, the rate with nothing in short supply. Multiply it by (K − N)/K.'), slip(x.r * x.N / x.K, 'That uses the share of K already filled, N/K. Use the share still free, (K − N)/K.'), slip(-pc, 'K − N, in that order: above K it is negative.')]),
        help(num('g', 'dN/dt', g, 1, pl + ' ' + pu, '5.A'), 'dN/dt = per-capita rate × N.', [slip(x.r * x.N, 'That is exponential growth. Multiply by (K − N)/K.'), slip(x.r * (x.K - x.N), 'Multiply by N and divide by K as well.'), slip(-g, 'K − N, in that order: above K it is negative.')]),
        help(choice('do', 'What is the population doing right now?', POP_DO, x.N > x.K ? 2 : x.N < x.K / 2 ? 0 : 1, '6.E'), 'dN/dt is largest at N = K/2. Compare N with K/2 = ' + popN(x.K / 2) + ' and with K.')];
      steps = ['<b>Share of K still free:</b> (K − N)/K = (' + popN(x.K) + ' − ' + popN(x.N) + ') / ' + popN(x.K) + ' = ' + F(left, 3) + '.', '<b>Per-capita rate:</b> ' + F(x.r, 2) + ' × ' + F(left, 3) + ' = <b>' + F(pc, 4).replace(/0$/, '') + ' ' + pu + '</b>.',
        '<b>dN/dt:</b> ' + F(pc, 4).replace(/0$/, '') + ' × ' + popN(x.N) + ' = <b>' + F(g, 1) + ' ' + pl + ' ' + pu + '</b>.',
        x.N > x.K ? 'N is above K, so deaths outnumber births and the population shrinks toward K.' : x.N < x.K / 2 ? 'N is below K/2 = ' + popN(x.K / 2) + ', so dN/dt is still rising: growth is speeding up.' : 'N is between K/2 = ' + popN(x.K / 2) + ' and K, so dN/dt is falling: the population still grows, but more slowly.'];
      return { parts: parts, steps: steps };
    }
    if(x.ask === 'peak'){
      var pk = P.peak(x.r, x.K), low = x.N < pk.N;
      parts = [help(num('nk', 'Population size where dN/dt is largest', pk.N, 0, pl, '5.A', { exact: true }), 'The graph of dN/dt against N is a hump that is zero at 0 and at K. Its top is halfway.', [slip(x.K, 'At K, births equal deaths and dN/dt is 0.')]),
        help(num('gm', 'The largest dN/dt', pk.dNdt, 1, pl + ' ' + pu, '5.A'), 'Put N = K/2 into dN/dt = r<sub>max</sub>N(K − N)/K.', [slip(x.r * x.K / 2, 'That leaves out (K − N)/K, which is ½ at N = K/2.'), slip(x.r * x.K, 'Use N = K/2, then multiply by (K − N)/K = ½.')]),
        help(choice('mv', 'Which would have a larger dN/dt than the population does now?', POP_MOVE, low ? 0 : 1, '6.E'), 'Is N below or above K/2 now? Moving toward K/2 raises dN/dt.')];
      steps = ['<b>Top of the hump:</b> N = K/2 = ' + popN(x.K) + ' / 2 = <b>' + popN(pk.N) + '</b>.', '<b>dN/dt there:</b> ' + F(x.r, 2) + ' × ' + popN(pk.N) + ' × ½ = <b>' + F(pk.dNdt, 1) + ' ' + pl + ' ' + pu + '</b>.',
        '<b>Now:</b> N = ' + popN(x.N) + ' is ' + (low ? 'below' : 'above') + ' K/2, so dN/dt is only ' + F(P.rate('log', x.r, x.K, x.N), 1) + '. ' + (low ? 'There are few individuals adding young; a larger population would add more in total.' : 'Each individual adds little because resources are short; a smaller population would add more in total.')];
      return { parts: parts, steps: steps };
    }
    pc = x.g / x.N; var share = pc / x.r;
    parts = [help(num('pc', 'Per-capita growth rate', pc, 3, pu, '5.A'), 'Divide the measured dN/dt by N.', [slip(x.r, 'That is r<sub>max</sub>. Divide the measured growth by N.')]),
      help(num('k', 'Carrying capacity, K', x.K, 0, pl, '5.A'), 'Per-capita rate = r<sub>max</sub>(K − N)/K. Find the share of K still free, then the share already filled, N/K.', [slip(x.N / share, 'That treats N as the free share. N fills the rest: N/K = 1 − (K − N)/K.'), slip(x.N, 'The population is still growing, so K is above N.')])];
    steps = ['<b>Per-capita rate:</b> ' + x.g.toLocaleString('en-US') + ' / ' + popN(x.N) + ' = <b>' + F(pc, 4).replace(/0$/, '') + ' ' + pu + '</b>.', '<b>Share of K still free:</b> ' + F(pc, 4).replace(/0$/, '') + ' / ' + F(x.r, 2) + ' = ' + F(share, 2) + ', so N fills ' + F(1 - share, 2) + ' of K.', '<b>K</b> = ' + popN(x.N) + ' / ' + F(1 - share, 2) + ' = <b>' + popN(x.K) + ' ' + pl + '</b>.'];
    return { parts: parts, steps: steps };
  }

  root.ApBioProblems = {
    F: F, fill: fill, tableHtml: tableHtml, CI_OVERLAP: CI_OVERLAP, CI_CONCLUDE: CI_CONCLUDE, CHI_DECIDE: CHI_DECIDE, TREND: TREND, DIRS: DIRS,
    solve: { descriptive: descriptive, ci: ci, chi: chi, rates: rates, wp: wp, hw: hw, simpson: simpson, ef: ef, mei: mei, op: op, gtype: gtype, hwd: hwd, cc: cc, sig: sig, pop: pop },
    generate: { descriptive: genDescriptive, ci: genCi, chi: genChi, rates: genRates, wp: genWp, hw: genHw, simpson: genSimpson, ef: genEfT, mei: genMeiT, op: genOp, gtype: genGtype, hwd: genHwd, cc: genCc, sig: genSig, pop: genPop },
    POP_DO: POP_DO, POP_TYPE: POP_TYPE, graphData: graphData, graphScale: graphScale, GB_TYPES: GB_TYPES, GB_WHY: GB_WHY, HWD_FORCE: HWD_FORCE, HWD_WHAT: HWD_WHAT,
    ciBorderline: ciBorderline, CC_Q: CC_Q, CC_GQ: CC_GQ, CC_ARR: CC_ARR, CC_GENE: CC_GENE, CC_CHG: CC_CHG, CC_STATE: CC_STATE, CC_ORG: CC_ORG, ccGeneKey: ccGeneKey,
    SIG_CMP: SIG_CMP, SIG_FALL: SIG_FALL, SIG_OFFBY: SIG_OFFBY, SIG_OFFKEY: SIG_OFFKEY, SIG_QTY: SIG_QTY, sigRun: sigRun, sigLeft: sigLeft, sigLeftCurve: sigLeftCurve, sigFallClass: sigFallClass
  };
})(typeof window !== 'undefined' ? window : globalThis);
