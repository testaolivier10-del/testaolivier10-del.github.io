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
  function help(part, hint, slips){
    part.hint = hint;
    if(slips) part.slips = slips.filter(function(x){ return x && isFinite(x.value) && (part.type !== 'num' || Math.abs(x.value - part.answer) > 2 * part.tol); });
    return part;
  }
  function slip(value, why){ return { value: value, why: why }; }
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
       lineups   independent assortment alone: how many different gametes, 2ⁿ (contexts with lineups: true) */
  var MEI_WHEN = ['Meiosis I: a pair of homologs stayed together', 'Meiosis II: a pair of sister chromatids stayed together', 'Neither: every pair separated'];
  var MEI_ZYG = ['Trisomy: three copies of one chromosome', 'Monosomy: one copy of one chromosome', 'Neither: two copies of every chromosome'];
  function meiShuffle(r, a, b){ return r.int(0, 1) ? [a, b] : [b, a]; }
  function genMei(r, c){
    var modes = c.modes || (c.lineups ? ['mi', 'mii', 'diagnose', 'zygote', 'lineups'] : ['mi', 'mii', 'diagnose', 'zygote']);
    var mode = r.pick(modes), n2 = c.n2, n = n2 / 2, x = { kind: 'mei', mode: mode, org: c.organism, n2: n2, n: n };
    if(mode === 'mi'){ x.where = 'I'; var cs = meiShuffle(r, n + 1, n - 1); x.cells = cs; x.gametes = [cs[0], cs[0], cs[1], cs[1]]; x.ask = { g0: 1, g1: 1, g2: 1, g3: 1, c0: 1, c1: 1 }; }
    else if(mode === 'mii'){ x.where = 'II'; x.cell = r.int(0, 1); x.cells = [n, n]; var two = meiShuffle(r, n + 1, n - 1); x.gametes = x.cell ? [n, n, two[0], two[1]] : [two[0], two[1], n, n]; x.ask = { c0: 1, c1: 1, g0: 1, g1: 1, g2: 1, g3: 1 }; }
    else if(mode === 'diagnose'){
      x.where = r.pick(['I', 'I', 'II', 'II', 'none']);
      if(x.where === 'I'){ x.cells = meiShuffle(r, n + 1, n - 1); x.gametes = [x.cells[0], x.cells[0], x.cells[1], x.cells[1]]; }
      else if(x.where === 'II'){ x.cell = r.int(0, 1); x.cells = [n, n]; var t2 = meiShuffle(r, n + 1, n - 1); x.gametes = x.cell ? [n, n, t2[0], t2[1]] : [t2[0], t2[1], n, n]; }
      else { x.cells = [n, n]; x.gametes = [n, n, n, n]; }
      x.ask = { c0: 1, c1: 1 };
    }
    else if(mode === 'zygote'){ x.gam = r.pick([n + 1, n + 1, n - 1, n - 1, n]); }
    return x;
  }
  function mei(x){
    var n = x.n, n2 = x.n2, O = x.org, nm = function(v){ return v === n ? 'n' : v > n ? 'n + 1' : 'n − 1'; };
    if(x.mode === 'mi') return { parts: [
      help(num('plus', 'Chromosomes in each gamete that got both homologs of the pair', n + 1, 0, '', '6.A', { exact: true }), 'A gamete normally gets one chromosome of each pair: n = ' + n + '. This one got both copies of one pair: one more.', [slip(n2 + 1, 'That is a zygote with an extra chromosome (2n + 1). A gamete starts from n = ' + n + '.'), slip(n, 'That is a normal gamete. This one carries both copies of one pair.')]),
      help(num('minus', 'Chromosomes in each gamete that got neither', n - 1, 0, '', '6.A', { exact: true }), 'The cell on the other side got no copy of that pair: one fewer than n = ' + n + '.', [slip(n2 - 1, 'That is a zygote missing a chromosome (2n − 1). A gamete starts from n = ' + n + '.'), slip(n, 'That is a normal gamete. This one lacks that pair.')]),
      help(num('normal', 'How many of the four gametes have the normal number?', 0, 0, '', '6.A', { exact: true }), 'Both cells after meiosis I already have the wrong number, and meiosis II only splits sister chromatids.', [slip(2, 'Two normal gametes is the meiosis II pattern. After a meiosis I error both cells are already wrong.'), slip(4, 'The pair that stayed together leaves both cells with the wrong number.')])],
      steps: ['A ' + O + ' cell has 2n = ' + n2 + ', so a normal gamete has n = ' + n + '.', 'In meiosis I the homologs of one pair stay together: one cell gets ' + (n + 1) + ' chromosomes, the other ' + (n - 1) + '.', 'Meiosis II splits sister chromatids, so each cell passes its number on to both of its gametes: <b>two gametes with ' + (n + 1) + ' and two with ' + (n - 1) + '</b>; <b>none</b> is normal.'] };
    if(x.mode === 'mii') return { parts: [
      help(num('cells', 'Chromosomes in each cell after meiosis I', n, 0, '', '6.A', { exact: true }), 'Meiosis I went normally: the homologs separated, one of each pair per cell.', [slip(n2, 'Meiosis I halves the chromosome number: each cell gets one of each pair.'), slip(n + 1, 'Meiosis I went normally here; the error comes in meiosis II.')]),
      help(num('plus', 'Chromosomes in the gamete that got both sister chromatids', n + 1, 0, '', '6.A', { exact: true }), 'Each sister chromatid becomes a chromosome. This gamete got both of one chromosome\'s sisters: n + 1.', [slip(n2 + 1, 'That is a zygote (2n + 1). Start from n = ' + n + '.'), slip(n, 'That is the gamete count without the extra sister.')]),
      help(num('normal', 'How many of the four gametes have the normal number?', 2, 0, '', '6.A', { exact: true }), 'Only the cell where the sisters stuck makes wrong gametes; the other cell divides normally.', [slip(0, 'No gametes normal is the meiosis I pattern. Here the other cell divides normally.'), slip(1, 'The cell that went wrong makes one n + 1 and one n − 1; the other cell makes two normal gametes.')])],
      steps: ['A ' + O + ' cell has 2n = ' + n2 + '. Meiosis I is normal: two cells with n = ' + n + ' chromosomes, each still two chromatids.', 'In one cell the sisters of one chromosome stay together in meiosis II: that cell makes one gamete with <b>' + (n + 1) + '</b> and one with ' + (n - 1) + '.', 'The other cell divides normally: two gametes with ' + n + '. So <b>2 of the 4</b> gametes are normal.'] };
    if(x.mode === 'diagnose'){
      var w = x.where === 'I' ? 0 : x.where === 'II' ? 1 : 2, ab = x.where === 'I' ? 4 : x.where === 'II' ? 2 : 0, hi = Math.max.apply(null, x.gametes);
      return { parts: [
        help(choice('when', 'When did the error happen?', MEI_WHEN, w, '6.B'), 'Count the abnormal gametes: an error in meiosis I spoils both cells and so all four gametes; an error in meiosis II spoils one cell\'s two gametes; with every pair separating, all four have n = ' + n + '.'),
        help(num('zyg', 'If the gamete with the most chromosomes fuses with a normal gamete, how many chromosomes does the zygote have?', hi + n, 0, '', '6.A', { exact: true }), 'Fertilization adds a normal gamete\'s n = ' + n + ' to the gamete\'s own number.', [slip(2 * hi, 'The other gamete is normal: add n = ' + n + ', not ' + hi + ' again.'), slip(n2, 'That is a normal zygote. Add ' + hi + ' and ' + n + '.')])],
        steps: ['Normal gametes of a ' + O + ' have n = ' + n + ' (half of 2n = ' + n2 + ').', 'The four gametes have ' + x.gametes.join(', ') + ': ' + (ab ? ab + ' differ from ' + n : 'all are normal') + '.', x.where === 'I' ? 'All four are wrong in pairs (' + (n + 1) + ', ' + (n + 1) + ', ' + (n - 1) + ', ' + (n - 1) + '): <b>meiosis I</b>, where a pair of homologs stayed together and both cells got the wrong number.' : x.where === 'II' ? 'Two are normal and the other two are ' + (n + 1) + ' and ' + (n - 1) + ', from one cell: <b>meiosis II</b>, where one chromosome\'s sister chromatids stayed together in that cell.' : 'Every gamete has n = ' + n + ': <b>no error</b>.', 'The gamete with the most chromosomes has ' + hi + '; with a normal gamete: ' + hi + ' + ' + n + ' = <b>' + (hi + n) + '</b>' + (hi > n ? ' (2n + 1, a trisomy).' : ' (2n, normal).')] };
    }
    if(x.mode === 'zygote'){
      var z = x.gam + n, nmI = x.gam > n ? 0 : x.gam < n ? 1 : 2;
      return { parts: [
        help(num('z', 'Chromosomes in the zygote', z, 0, '', '6.A', { exact: true }), 'Fertilization adds the two gametes together: ' + x.gam + ' + ' + n + '.', [slip(x.gam * 2, 'The other gamete is normal (n = ' + n + '): add ' + x.gam + ' and ' + n + '.'), slip(n2, 'That is a normal zygote. Add the two gametes: ' + x.gam + ' + ' + n + '.')]),
        help(choice('name', 'The zygote has', MEI_ZYG, nmI, '6.B'), 'Compare with 2n = ' + n2 + ': one extra chromosome means three copies of one chromosome.')],
        steps: ['The gamete has ' + x.gam + ' chromosomes (' + nm(x.gam) + '); the normal gamete has n = ' + n + '.', 'Zygote: ' + x.gam + ' + ' + n + ' = <b>' + z + '</b> chromosomes, against 2n = ' + n2 + '.', nmI === 0 ? 'One extra: three copies of one chromosome, a <b>trisomy</b> (2n + 1). In humans, trisomy 21 causes Down syndrome.' : nmI === 1 ? 'One missing: a single copy of one chromosome, a <b>monosomy</b> (2n − 1).' : 'Two copies of every chromosome: a normal zygote, <b>neither</b>.'] };
    }
    var lu = Math.pow(2, n);
    return { parts: [
      help(num('lu', 'Different gametes from independent assortment alone', lu, 0, '', '6.C', { exact: true }), 'Each of the n = ' + n + ' pairs lines up one of 2 ways at metaphase I, independently: multiply 2 by itself n times, 2ⁿ.', [slip(2 * n, 'That is 2 × n. Each pair doubles the number of combinations: 2 to the power n.'), slip(n * n, 'That is n². The number of combinations is 2 to the power n.'), slip(Math.pow(2, n2), 'You used 2n = ' + n2 + '. Each pair counts once: 2 to the power n = ' + n + '.')])],
      steps: ['A ' + O + ' has 2n = ' + n2 + ', so n = ' + n + ' homologous pairs.', 'Each pair can face either way at metaphase I, independently of the others: 2 × 2 × … (' + n + ' times) = 2<sup>' + n + '</sup> = <b>' + big(lu) + '</b>.', 'Crossing over adds even more: it makes new combinations within a chromosome.'] };
  }
  function meiText(x){
    var O = x.org, n2 = x.n2;
    if(x.mode === 'mi') return '<p>A cell in a ' + O + ' (2n = ' + n2 + ') goes through meiosis. In meiosis I, the two homologs of one pair fail to separate and move to the same pole. Everything else goes normally.</p>';
    if(x.mode === 'mii') return '<p>A cell in a ' + O + ' (2n = ' + n2 + ') goes through meiosis. Meiosis I is normal. In meiosis II, in one of the two cells, the sister chromatids of one chromosome fail to separate. The other cell divides normally.</p>';
    if(x.mode === 'diagnose') return '<p>One cell from a ' + O + ' (2n = ' + n2 + ') made four gametes with these chromosome numbers: <b>' + x.gametes.join(', ') + '</b>.</p>';
    if(x.mode === 'zygote') return '<p>In a ' + O + ' (2n = ' + n2 + '), a gamete with ' + x.gam + ' chromosomes fuses with a normal gamete at fertilization.</p>';
    return '<p>A ' + O + ' has 2n = ' + n2 + '. Leave crossing over out: count only the ways the homologous pairs can line up at metaphase I.</p>';
  }
  function genMeiT(r, c){ var x = genMei(r, c); x.text = meiText(x); x.label = 'A ' + x.org + ' cell (2n = ' + x.n2 + ') and its gametes'; return x; }

  /* -------------------------------------------- 10. lac and trp operons (predict the cell; 2026-12-21)
     Operons simulator, Test yourself "Predict the cell" (docs/tools-v2-bio-operons-brief.md). A strain (one copy of
     each part: lacI, the operator and lacZ, or trpR and the trp operator) in a medium; the answers come from
     ApBioMath.operon.state with the tool's model (ctx.model). Context mode 'lac' or 'trp'. */
  var OP_LAC_MEDIA = [{ id: 'gl', glucose: true, lactose: false, label: 'glucose and no lactose' }, { id: 'both', glucose: true, lactose: true, label: 'both glucose and lactose' }, { id: 'none', glucose: false, lactose: false, label: 'neither glucose nor lactose' }, { id: 'lac', glucose: false, lactose: true, label: 'lactose and no glucose' }];
  var OP_TRP_MEDIA = [{ id: 'trp', trp: true, label: 'plenty of tryptophan' }, { id: 'notrp', trp: false, label: 'no tryptophan' }];
  var OP_YN = ['Yes', 'No'];
  var OP_MRNA3 = ['Almost none: only a rare leak', 'A little: RNA polymerase binds weakly without CAP', 'A lot'];
  var OP_MRNA2 = ['Almost none: only a rare leak', 'A lot'];
  var OP_ENZ = ['Yes', 'No, or only a trace'];
  function opGeno(g, lac){
    if(lac) return 'lacI' + (g.I === '+' ? '⁺' : g.I === '-' ? '⁻' : 'ˢ') + ' O' + (g.O === 'c' ? 'ᶜ' : '⁺') + ' lacZ' + (g.Z === '-' ? '⁻' : '⁺');
    return 'trpR' + (g.R === '-' ? '⁻' : '⁺') + ' O' + (g.O === 'c' ? 'ᶜ' : '⁺');
  }
  function opKey(g, lac){
    var k = [];
    if(lac){ if(g.I === '-') k.push('lacI⁻ makes no working repressor.'); if(g.I === 's') k.push('lacIˢ makes a super-repressor that cannot bind allolactose.'); if(g.O === 'c') k.push('Oᶜ is an operator no repressor can bind.'); if(g.Z === '-') k.push('lacZ⁻ makes no working β-galactosidase.'); }
    else { if(g.R === '-') k.push('trpR⁻ makes no repressor.'); if(g.O === 'c') k.push('Oᶜ is an operator no repressor can bind.'); }
    return k.length ? k.join(' ') : 'Every part is normal.';
  }
  function genOp(r, c){
    var lac = c.mode !== 'trp', g, m, pool = [];
    if(lac){ ['+', '-', 's'].forEach(function(I){ ['+', 'c'].forEach(function(O){ ['+', '-'].forEach(function(Z){ var nMut = (I !== '+') + (O !== '+') + (Z !== '+'); for(var w = 0; w < (nMut === 0 ? 3 : nMut === 1 ? 2 : 1); w++) pool.push({ I: I, O: O, Z: Z }); }); }); }); }
    else { ['+', '-'].forEach(function(R){ ['+', 'c'].forEach(function(O){ var nMut = (R !== '+') + (O !== '+'); for(var w = 0; w < (nMut === 0 ? 3 : nMut === 1 ? 2 : 1); w++) pool.push({ R: R, O: O }); }); }); }
    g = r.pick(pool); m = r.pick(lac ? OP_LAC_MEDIA : OP_TRP_MEDIA);
    var x = { kind: 'op', mode: lac ? 'lac' : 'trp', geno: g, medium: m, model: c.model };
    x.text = '<p>A strain of <i>E. coli</i> with the ' + (lac ? '<i>lac</i>' : '<i>trp</i>') + ' genotype <b>' + opGeno(g, lac) + '</b> has grown for an hour in a medium with <b>' + m.label + '</b>.</p>' +
      ' ' + opKey(g, lac) + '</p>';
    x.label = 'The strain ' + opGeno(g, lac) + ' in ' + m.label;
    return x;
  }
  function op(x){
    var O = M.operon, p = x.model, lac = x.mode !== 'trp', g = x.geno, m = x.medium;
    var s = O.state(p, lac ? { mode: 'lac', glucose: m.glucose, lactose: m.lactose, copies: [g] } : { mode: 'trp', trp: m.trp, copies: [g] }), k = s.copies[0];
    var on = k.rep === 'bound' || k.rep === 'super';
    var repWhy = { bound: lac ? 'There is no lactose, so no allolactose pulls the repressor off the operator.' : 'Tryptophan binds the repressor (as a corepressor), and the complex binds the operator.',
      released: 'Allolactose (made from lactose) binds the repressor and changes its shape, so it lets go of the operator.',
      super: 'The lacIˢ super-repressor cannot bind allolactose, so it stays on the operator whatever the medium.',
      none: lac ? 'lacI⁻ makes no working repressor, so nothing can sit on the operator.' : 'trpR⁻ makes no repressor, so nothing can sit on the operator.',
      cantbind: 'The Oᶜ operator has changed: no repressor can bind it.',
      inactive: 'With no tryptophan the repressor is inactive: it cannot bind the operator.' }[k.rep];
    var parts = [help(choice('rep', 'Is a repressor bound to the operator?', OP_YN, on ? 0 : 1, '6.B'), lac ? 'Ask three things: does lacI make a working repressor, does allolactose pull it off (lacIˢ ignores allolactose), and can the operator be bound (Oᶜ cannot)?' : 'Ask three things: does trpR make a repressor, is tryptophan there to activate it, and can the operator be bound (Oᶜ cannot)?')];
    if(lac){
      parts.push(help(choice('cap', 'Is CAP, with cAMP, bound beside the promoter?', OP_YN, s.cap ? 0 : 1, '6.B'), 'Glucose keeps cAMP low; CAP binds the DNA only with cAMP. The lac genes do not change this.'));
      parts.push(help(choice('mrna', 'How much lac mRNA is made?', OP_MRNA3, k.rate === p.basal ? 0 : k.rate === p.noCap ? 1 : 2, '6.B'), 'A repressor on the operator blocks RNA polymerase (a rare leak gets past). With the operator free, CAP decides how often RNA polymerase starts.'));
      parts.push(help(choice('enz', 'Is working β-galactosidase made at more than a trace?', OP_ENZ, k.enz >= p.noCap ? 0 : 1, '6.B'), 'β-galactosidase is made from the lacZ part of the mRNA: it needs both the mRNA and a working lacZ gene.'));
    } else parts.push(help(choice('mrna', 'How much trp mRNA is made?', OP_MRNA2, k.rate === p.basal ? 0 : 1, '6.B'), 'A repressor on the operator blocks RNA polymerase; with the operator free the genes are read.'));
    var steps = ['<b>Repressor:</b> ' + repWhy + (on ? ' It is on the operator.' : ' The operator is free.')];
    if(lac) steps.push('<b>CAP:</b> ' + (s.cap ? 'no glucose, so cAMP is high and CAP–cAMP binds beside the promoter.' : 'glucose keeps cAMP low, so CAP stays off the DNA.'));
    steps.push('<b>mRNA:</b> ' + (on ? 'RNA polymerase is blocked: almost none (a rare leak).' : lac ? (s.cap ? 'RNA polymerase starts often with CAP\'s help: a lot.' : 'without CAP, RNA polymerase starts rarely: a little.') : 'RNA polymerase reads the genes: a lot.'));
    if(lac) steps.push('<b>β-galactosidase:</b> ' + (g.Z === '-' ? 'lacZ⁻ makes no working enzyme, whatever the mRNA.' : k.enz >= p.noCap ? 'made from the lacZ mRNA.' : 'only a trace, since almost no mRNA is made.'));
    return { parts: parts, steps: steps, state: s };
  }


  root.ApBioProblems = {
    F: F, fill: fill, tableHtml: tableHtml, CI_OVERLAP: CI_OVERLAP, CI_CONCLUDE: CI_CONCLUDE, CHI_DECIDE: CHI_DECIDE, TREND: TREND, DIRS: DIRS,
    solve: { descriptive: descriptive, ci: ci, chi: chi, rates: rates, wp: wp, hw: hw, simpson: simpson, ef: ef, mei: mei, op: op },
    generate: { descriptive: genDescriptive, ci: genCi, chi: genChi, rates: genRates, wp: genWp, hw: genHw, simpson: genSimpson, ef: genEfT, mei: genMeiT, op: genOp },
    ciBorderline: ciBorderline
  };
})(typeof window !== 'undefined' ? window : globalThis);
