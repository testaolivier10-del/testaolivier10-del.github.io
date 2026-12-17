/* Chi-Square Lab model: GenMath.chiSquareLab (docs/tools-v2-genetics-chi-square-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/genetics-tool-checks/chi-square-lab.mjs) and the test
   run this code. Chi-square, p and the critical values come from GenCalc.

   A setup is a hypothesis (SETS): the kinds of kernel and the ratio that is tested. Every kernel is one offspring.
     draw(r, N, ratio)            -> [class of each kernel], each drawn on its own from the true ratio
     tally(list, k)               -> counts
     expected(N, ratio), terms(obs, ratio), chi(obs, ratio), p(chi, df), crit(df)
     TRAYS, width(df), tray(chi, df), share(i, df)   the trough: 12 trays and one for everything beyond; a wall of
                                  the trough always stands exactly at the critical value
     density(x, df)               the chi-square curve
     steps(seed)                  -> one ear and the five questions of the whole test on it
     generate(r, type)            -> one question (TYPES)
     grade(p, answer)             -> { ok, why: [html], cells?, blank? } */
(function(G){
  'use strict';
  var M = G.GenMath, C = G.GenCalc;
  if(!M || !C) return;
  function ev(fn, args){ return C.evaluate({ fn: fn, args: args }); }
  function sum(l){ return l.reduce(function(a, b){ return a + b; }, 0); }
  // w: wrinkled, y: yellow (how a kind is drawn)
  var PUR = { name: 'purple', y: 0, w: 0 }, YEL = { name: 'yellow', y: 1, w: 0 };
  var FOUR = [{ name: 'purple, smooth', y: 0, w: 0 }, { name: 'purple, wrinkled', y: 0, w: 1 }, { name: 'yellow, smooth', y: 1, w: 0 }, { name: 'yellow, wrinkled', y: 1, w: 1 }];
  var SETS = {
    two: { kinds: [PUR, YEL], hyp: [3, 1], alt: [2, 1] },
    four: { kinds: FOUR, hyp: [9, 3, 3, 1], alt: [19, 5, 5, 3] },
    test: { kinds: [PUR, YEL], hyp: [1, 1], alt: [3, 2] },
    test4: { kinds: FOUR, hyp: [1, 1, 1, 1], alt: [3, 2, 2, 3] }
  };
  function rt(l){ return l.join(' : '); }
  function draw(r, N, ratio){
    var T = sum(ratio), out = [], i, u, j;
    for(i = 0; i < N; i++){ u = r() * T; j = 0; while(j < ratio.length - 1 && u >= ratio[j]){ u -= ratio[j]; j++; } out.push(j); }
    return out;
  }
  function tally(list, k){ var c = []; for(var i = 0; i < k; i++) c.push(0); list.forEach(function(x){ c[x]++; }); return c; }
  function expected(N, ratio){ var T = sum(ratio); return ratio.map(function(x){ return N * x / T; }); }
  function terms(obs, ratio){ var e = expected(sum(obs), ratio); return obs.map(function(o, i){ return (o - e[i]) * (o - e[i]) / e[i]; }); }
  function chi(obs, ratio){ return sum(terms(obs, ratio)); }
  function p(x, df){ return x <= 0 ? 1 : ev('pValue', [x, df]); }
  var CR = {}; function crit(df){ return CR[df] || (CR[df] = ev('criticalValue', [df, 0.05])); }

  /* ---- the trough */
  var TRAYS = 12, CUT = { 1: 4, 2: 4, 3: 5 };
  function width(df){ return crit(df) / CUT[df]; }
  function tray(x, df){ return Math.min(TRAYS, Math.floor(x / width(df) + 1e-9)); }
  function share(i, df){ var w = width(df); return p(i * w, df) - (i >= TRAYS ? 0 : p((i + 1) * w, df)); }
  function density(x, df){ return df === 1 ? Math.exp(-x / 2) / Math.sqrt(2 * Math.PI * x) : df === 2 ? Math.exp(-x / 2) / 2 : Math.sqrt(x) * Math.exp(-x / 2) / Math.sqrt(2 * Math.PI); }

  /* ---- words */
  // a p value as "about 27 in 100"
  function inWords(v){ return v < 0.001 ? 'fewer than 1 in 1,000' : v < 0.00995 ? 'about ' + Math.max(1, Math.round(v * 1000)) + ' in 1,000' : 'about ' + Math.round(v * 100) + ' in 100'; }
  // close to 0.05 it keeps the digits that show which side of it p is on
  function pText(v){
    if(v >= 0.045 && v < 0.055) return Math.abs(v - 0.05) < 0.0005 ? v.toFixed(4) : v.toFixed(3);
    return v < 0.001 ? '< 0.001' : v < 0.00995 ? v.toFixed(3) : v.toFixed(2);
  }
  function num(x, d){ return String(+x.toFixed(d == null ? 2 : d)); }

  /* ---- problems */
  var STEP = ['expected', 'terms', 'df', 'decision', 'meaning'];
  var TYPES = [
    { value: 'expected', label: 'Expected counts' },
    { value: 'terms', label: 'Each term' },
    { value: 'df', label: 'Degrees of freedom' },
    { value: 'decision', label: 'The decision' },
    { value: 'meaning', label: 'What p means' },
    { value: 'pile', label: 'Read p from a pile' }
  ];
  /* One ear: the counts are a real draw, half of the time from another ratio, kept when chi-square is clearly on one
     side of the critical value and p can be put in words. N is a multiple of 8 (a column of the ear). */
  function ear(r){
    var id = r.pick(['two', 'two', 'four', 'four', 'test', 'test4']), S = SETS[id], k = S.kinds.length, df = k - 1, want = r() < 0.5, lo = id === 'four' ? 10 : 6, guard = 0, d;
    do {
      var N = 8 * r.int(lo, 40), list = draw(r, N, want ? S.alt : S.hyp), obs = tally(list, k), x = chi(obs, S.hyp), c = crit(df);
      d = { set: id, N: N, list: list, obs: obs, exp: expected(N, S.hyp), terms: terms(obs, S.hyp), hyp: S.hyp, df: df, chi: x, crit: c, p: p(x, df), reject: x > c };
    } while(guard++ < 4000 && (d.reject !== want || Math.abs(x - c) < 0.08 * c || d.p < 0.002 || d.p > 0.95 || x < 0.05 || obs.some(function(o){ return o < 2; })));
    return d;
  }
  function h(d){ return rt(d.hyp); }
  function ask(type, d, r){
    var S = SETS[d.set], q = { type: type, set: d.set, N: d.N, obs: d.obs, exp: d.exp, terms: d.terms, hyp: d.hyp, df: d.df, chi: d.chi, crit: d.crit, p: d.p, reject: d.reject, list: d.list, topic: 'chi-square-crosses', practice: '4' }, T = sum(d.hyp);
    if(type === 'expected'){
      q.key = d.exp.slice(); q.cells = S.kinds.map(function(k){ return k.name; });
      q.text = 'You counted ' + d.N + ' kernels. You test the hypothesis ' + h(d) + '. What count do you expect of each kind?';
      q.todo = 'Keep the decimals if there are any.';
      q.hints = ['Add up the ratio: ' + d.hyp.join(' + ') + ' = ' + T + ' parts.', 'Each count is the total times the fraction. For ' + S.kinds[0].name + ' the fraction is ' + d.hyp[0] + '/' + T + '.'];
      q.solution = d.exp.map(function(e, i){ return '<b>' + cap(S.kinds[i].name) + ':</b> ' + d.hyp[i] + '/' + T + ' × ' + d.N + ' = ' + num(e, 3) + '.'; }).concat('<b>Check:</b> they add up to ' + d.N + ', the same total as the kernels you counted.');
    } else if(type === 'terms'){
      q.key = d.terms.slice(); q.cells = S.kinds.map(function(k){ return k.name; });
q.text = 'You test ' + h(d) + '. What does each kind add to chi-square?';
      q.todo = 'Work out (O − E)² / E for each kind, to two decimals or more. O is observed, E is expected.';
      q.hints = ['Subtract, square, then divide by the expected count.', cap(S.kinds[0].name) + ': (' + d.obs[0] + ' − ' + num(d.exp[0], 3) + ')² is ' + num((d.obs[0] - d.exp[0]) * (d.obs[0] - d.exp[0]), 2) + '. Now divide by ' + num(d.exp[0], 3) + '.'];
      q.solution = d.terms.map(function(t, i){ return '<b>' + cap(S.kinds[i].name) + ':</b> (' + d.obs[i] + ' − ' + num(d.exp[i], 3) + ')² / ' + num(d.exp[i], 3) + ' = ' + t.toFixed(3) + '.'; }).concat('<b>Add them:</b> χ² = ' + d.chi.toFixed(2) + '.');
    } else if(type === 'df'){
      q.key = [d.df]; q.cells = ['Degrees of freedom'];
      q.text = 'You sorted ' + d.N + ' kernels into ' + S.kinds.length + ' kinds to test ' + h(d) + '. How many degrees of freedom does the test have?';
      q.todo = '';
      q.hints = ['Count the kinds, not the kernels.', 'Once you know the total and every count but one, the last count is fixed.'];
      q.solution = ['<b>Classes:</b> ' + S.kinds.length + ' (' + S.kinds.map(function(k){ return k.name; }).join('; ') + ').', '<b>Degrees of freedom:</b> ' + S.kinds.length + ' − 1 = ' + d.df + '. The ratio comes from the cross, so nothing was estimated and nothing more is subtracted.'];
    } else if(type === 'decision'){
      q.text = 'For ' + h(d) + ' your ear gives χ² = ' + d.chi.toFixed(2) + ' with ' + d.df + (d.df === 1 ? ' degree' : ' degrees') + ' of freedom. What do you conclude?';
      q.todo = 'The critical value for ' + d.df + (d.df === 1 ? ' degree' : ' degrees') + ' of freedom at the 0.05 level is ' + d.crit.toFixed(3) + '.';
      q.options = M.shuffle(r, [
        { id: 'fail', t: 'Fail to reject ' + h(d) + '. The counts are consistent with it.', ok: !d.reject, why: 'χ² is ' + d.chi.toFixed(2) + ', above ' + d.crit.toFixed(3) + '. A large chi-square is a poor fit.' },
        { id: 'reject', t: 'Reject ' + h(d) + '. The miss is larger than chance would usually give.', ok: d.reject, why: 'χ² is ' + d.chi.toFixed(2) + ', below ' + d.crit.toFixed(3) + '. When the hypothesis is true, chance misses by this much or more in over 5 of 100 ears.' },
        { id: 'accept', t: 'Accept ' + h(d) + '. The counts prove that it is true.', ok: false, why: d.reject ? 'χ² is above ' + d.crit.toFixed(3) + ', so the counts do not fit. A test never proves a ratio either.' : 'It does fit, but other ratios close to ' + h(d) + ' would fit these counts too. A test never proves a ratio.' },
        { id: 'prove', t: 'Reject ' + h(d) + '. The counts prove that the true ratio is ' + d.obs.join(' : ') + '.', ok: false, why: d.reject ? 'You can reject ' + h(d) + ', but the test does not tell you which ratio is the true one.' : 'χ² is below ' + d.crit.toFixed(3) + ', and a test never proves a ratio.' }
      ]);
      q.hints = ['Compare ' + d.chi.toFixed(2) + ' with ' + d.crit.toFixed(3) + '.', 'Past the critical value is a miss that chance gives only 5 times in 100.'];
      q.solution = ['<b>Compare:</b> ' + d.chi.toFixed(2) + ' is ' + (d.reject ? 'larger' : 'smaller') + ' than ' + d.crit.toFixed(3) + '.', d.reject ? '<b>So:</b> reject ' + h(d) + '. Chance alone gives a miss this large in fewer than 5 of 100 ears.' : '<b>So:</b> fail to reject ' + h(d) + '. The hypothesis is still standing, but it is not proven.'];
    } else if(type === 'meaning'){
      var w = inWords(d.p), k = /1,000/.test(w) ? 1000 : 100, a = Math.round(d.p * k), per = k === 100 ? '100' : '1,000';
      q.text = 'For ' + h(d) + ' this ear gives p = ' + pText(d.p) + '. What does that say?';
      q.todo = '';
      var wrong = M.shuffle(r, [
        { id: 'true', t: 'The chance that ' + h(d) + ' is the true ratio is ' + w + '.', why: 'p is worked out as if ' + h(d) + ' were true, so it cannot also say how likely ' + h(d) + ' is.' },
        { id: 'false', t: 'The chance that ' + h(d) + ' is wrong is about ' + (k - a) + ' in ' + per + '.', why: 'p is a chance about ears, not about the hypothesis.' },
        { id: 'kernels', t: cap(w.replace('about ', 'About ')) + ' kernels are the wrong kind.', why: 'p is about whole ears and how far their counts miss. No kernel is wrong.' },
        { id: 'exact', t: 'If ' + h(d) + ' is true, ' + w + ' ears would give exactly these counts.', why: 'p counts every ear that misses by this much or more, not only ears just like this one.' }
      ]).slice(0, 3);
      q.options = M.shuffle(r, [{ id: 'right', t: 'If ' + h(d) + ' is true, ' + w + ' ears would miss it by this much or more.', ok: true }].concat(wrong.map(function(o){ o.ok = false; return o; })));
      q.hints = ['The calculation begins by assuming that ' + h(d) + ' is true.', 'It counts the ears that chance puts this far out, or further.'];
      q.solution = ['<b>Assume</b> that ' + h(d) + ' is true and count ear after ear.', '<b>Then</b> ' + w + ' of them would miss the expected counts by this much or more. ' + (d.reject ? 'That is rare enough to reject ' + h(d) + '.' : 'That is not rare enough to reject it, so you fail to reject ' + h(d) + '.')];
    }
    return q;
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  /* A pile of ears from plants that really give the ratio. Your own ear stands at a wall between two trays, so every
     ear is clearly on one side of it. */
  function pile(r){
    var id = r.pick(['two', 'four']), S = SETS[id], df = S.kinds.length - 1, n = r.pick([100, 200]), N = 160, trays, j, right, guard = 0, i, vals;
    do {
      trays = []; vals = []; for(i = 0; i <= TRAYS; i++) trays.push(0);
      for(i = 0; i < n; i++){ var x = chi(tally(draw(r, N, S.hyp), S.kinds.length), S.hyp); vals.push(x); trays[tray(x, df)]++; }
      j = r.int(1, CUT[df] + 1); right = sum(trays.slice(j));
    } while(guard++ < 200 && (right < 3 || trays[j] === right || right * 2 === n || trays[j] === 0));
    var v = j * width(df);
    return { type: 'pile', set: id, df: df, hyp: S.hyp, n: n, N: N, trays: trays, vals: vals, wall: j, chi: v, crit: crit(df), right: right, key: [right / n], cells: ['p value'], topic: 'chi-square-crosses', practice: '4',
      text: 'These ' + n + ' ears come from plants that really give ' + rt(S.hyp) + '. Your own ear has χ² = ' + v.toFixed(2) + '. Estimate its p value from the pile.',
      todo: 'Each tray shows how many ears it holds.',
      hints: ['p counts the ears that miss by this much or more. Those are the trays to the right of your line.', 'Add those trays, then divide by all ' + n + ' ears.'],
      solution: ['<b>As far or further:</b> ' + trays.slice(j).filter(Boolean).join(' + ') + ' = ' + right + ' ears.', '<b>Share of all ears:</b> ' + right + ' / ' + n + ' = ' + num(right / n, 3) + '.', '<b>The curve says</b> ' + pText(p(v, df)) + '. A pile of real draws comes close to the curve, not exactly onto it.'] };
  }
  function generate(r, type){ if(type === 'pile') return pile(r); return ask(type, ear(r), r); }
  // the whole test on one ear: five questions
  function steps(seed){ var r = M.rng(seed), d = ear(r); return STEP.map(function(t){ return ask(t, d, r); }); }

  /* ---- grading */
  function near(x, a, t){ return Math.abs(x - a) <= t + 1e-9; }
  function slip(q, i, x){
    var T = sum(q.hyp), e, o;
    if(q.type === 'expected'){
      e = q.key[i]; o = q.obs[i];
      if(near(x, 100 * q.hyp[i] / T, 0.06) || near(x, q.hyp[i] / T, 0.006)) return 'That is a percent or a fraction. Chi-square needs counts, so multiply the fraction by ' + q.N + '.';
      if(near(x, o, 0.01)) return 'That is the observed count. The expected count comes from ' + rt(q.hyp) + '.';
      if(near(x, q.N / q.hyp.length, 0.06)) return 'That splits the kernels equally. ' + rt(q.hyp) + ' does not.';
      if(near(x, Math.round(e), 0.01)) return 'Very close. An expected count need not be a whole number, so keep the decimals.';
      return 'Take ' + q.hyp[i] + '/' + T + ' of ' + q.N + '.';
    }
    if(q.type === 'terms'){
      e = q.exp[i]; o = q.obs[i]; var d = o - e;
      if(near(x, d, 0.01) || near(x, Math.abs(d), 0.01)) return 'That is O − E. Square it, then divide by E.';
      if(near(x, d * d, 0.06)) return 'That is (O − E)². Divide it by the expected count, ' + num(e, 3) + '.';
      if(near(x, d * d / o, 0.006)) return 'You divided by the observed count. The expected count goes on the bottom.';
      if(near(x, Math.abs(d) / e, 0.006)) return 'You did not square the difference.';
      return '(' + o + ' − ' + num(e, 3) + ')², divided by ' + num(e, 3) + '.';
    }
    if(q.type === 'df'){
      if(x === q.N - 1 || x === q.N) return 'Count the kinds, not the kernels.';
      if(x === q.hyp.length) return 'That is the number of kinds. Subtract 1.';
      return 'Degrees of freedom are the number of kinds minus 1.';
    }
    var L = q.n - q.right;
    if(near(x, L / q.n, 0.0051)) return 'Those are the ears that miss by less. p counts this much or more.';
    if(near(x, q.trays[q.wall] / q.n, 0.0051)) return 'That is one tray. Add every tray to the right of your line.';
    if(near(x, q.right, 0.01)) return 'That is the number of ears. Divide it by ' + q.n + '.';
    return 'Add the trays to the right of your line, then divide by ' + q.n + '.';
  }
  function tol(q, i){ return q.type === 'expected' ? 0.051 : q.type === 'terms' ? Math.max(0.0075, 0.004 * q.key[i]) : q.type === 'df' ? 0 : 0.0051; }
  /* answer: a list of numbers (null = empty), or the id of an option */
  function grade(q, a){
    if(q.options){
      var o = q.options.filter(function(x){ return x.id === a; })[0];
      return !o ? { ok: false, blank: true, why: ['Pick one.'] } : { ok: o.ok, why: o.ok ? [] : [o.why] };
    }
    if(a.some(function(x){ return x == null; })) return { ok: false, blank: true, why: [q.key.length > 1 ? 'Fill in every box with a number.' : 'Type a number.'] };
    var cells = a.map(function(x, i){ return near(x, q.key[i], tol(q, i)); }), why = [];
    cells.forEach(function(c, i){ if(!c){ var s = slip(q, i, a[i]); s = q.key.length > 1 ? '<b>' + cap(q.cells[i]) + ':</b> ' + s : s; if(why.indexOf(s) < 0) why.push(s); } });
    return { ok: !why.length, cells: cells, why: why };
  }
  M.register('chiSquareLab', { SETS: SETS, TYPES: TYPES, STEP: STEP, TRAYS: TRAYS, CUT: CUT, sum: sum, ratioText: rt, draw: draw, tally: tally, expected: expected, terms: terms, chi: chi, p: p, crit: crit, width: width, tray: tray, share: share, density: density, inWords: inWords, pText: pText, num: num, generate: generate, steps: steps, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
