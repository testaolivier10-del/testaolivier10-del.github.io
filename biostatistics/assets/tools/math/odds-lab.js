/* Odds Lab model: BstMath.oddsLab (docs/tools-v2-odds-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the page, the validator
   (scripts/lib/biostatistics-tool-checks/odds-lab.mjs) and the test run this code.

     odds = p / (1 − p),   p = odds / (1 + odds),   risk with the germ from the odds ratio: p1 = fromOr(p0, or)
     ratio of risks from an odds ratio: rrOf(p0, or) = or / (1 − p0 + p0 · or)
   A table t = { a, b, c, d }: a ill and b well among those that met the germ, c ill and d well among the others.
     flock(p0, or)       100 and 100 birds, followed: exact risks, and whole birds to draw
     cases(a, k)         20 ill birds, a of them met the germ, and k healthy birds for each ill one; 1 in 5 healthy birds met it. All whole birds
     measures(t)         { r1, r0, rr, o1, o0, or }
     sayFlock, sayCases  the line under the picture.   TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.BstMath, C = G.BstCalc; if(!M || !C) return;
  var ORS = [0.2, 0.25, 0.33, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8, 10], CASES = 20, MET = 4; // MET: of every 20 healthy birds, how many met the germ
  function orAt(i){ return ORS[i] === 0.33 ? 1 / 3 : ORS[i]; }
  function odds(p){ return p / (1 - p); }
  function prob(o){ return o / (1 + o); }
  function fromOr(p0, or){ return prob(or * odds(p0)); }
  function rrOf(p0, or){ return or / (1 - p0 + p0 * or); }
  function measures(t){ var r1 = t.a / (t.a + t.b), r0 = t.c / (t.c + t.d); return { r1: r1, r0: r0, rr: C.riskRatio(t.a, t.b, t.c, t.d), o1: t.a / t.b, o0: t.c / t.d, or: C.oddsRatio(t.a, t.b, t.c, t.d) }; }
  function flock(p0, or){ var p1 = fromOr(p0, or), a = Math.round(100 * p1), c = Math.round(100 * p0); return { p0: p0, p1: p1, or: or, rr: p1 / p0, draw: { a: a, b: 100 - a, c: c, d: 100 - c } }; }
  function cases(a, k){ var t = { a: a, b: MET * k, c: CASES - a, d: (CASES - MET) * k }, m = measures(t); m.t = t; m.k = k; return m; }

  var SETS = {
    follow: [{ id: 'rare', tab: 'Rare', p: 1, or: 8 }, { id: 'ten', tab: '1 in 10', p: 10, or: 8 }, { id: 'half', tab: 'Half', p: 50, or: 8 }, { id: 'less', tab: 'It protects', p: 40, or: 1 }, { id: 'same', tab: 'No effect', p: 30, or: 5 }],
    cases: [{ id: 'pigeon', tab: 'Strong link', a: 12, k: 2 }, { id: 'weak', tab: 'Weak link', a: 8, k: 2 }, { id: 'none', tab: 'No link', a: 4, k: 2 }]
  };

  /* ---- numbers as they are read: three figures at most, no useless zeros */
  function f(x){ var a = Math.abs(x); return a >= 99.5 ? String(Math.round(x)) : String(+M.fixed(x, a >= 9.95 ? 1 : a >= 0.995 ? 2 : a >= 0.0995 ? 2 : 3)); }
  function r2(x){ return a1(x) ? String(+M.fixed(x, 1)) : f(x); } function a1(x){ return Math.abs(x) >= 9.95; }
  function inHundred(p){ var x = 100 * p; return String(+M.fixed(x, 1)); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

  function sayFlock(p0, or){
    var q = flock(p0, or), rr = r2(q.rr), o = r2(or), from = 'The risk goes from ' + inHundred(p0) + ' to ' + inHundred(q.p1) + ' in 100, ';
    if(Math.abs(or - 1) < 1e-9) return 'Both ratios are 1. The germ changes neither the odds nor the risk, however common the illness is.';
    var close = Math.abs(Math.log(q.rr / or)) < 0.1;
    if(close) return from + 'which is [[risk|' + rr + ' times]] as high. That is almost the [[odds|odds ratio of ' + o + ']], because few birds fall ill in either flock.';
    return from + 'which is [[risk|' + rr + ' times]] as high. The [[odds|odds]] are ' + o + ' times as high. “' + o + ' times as likely” would be wrong here.';
  }
  function sayCases(a, k){
    var m = cases(a, k), one = k === 1 ? '1 healthy bird' : k + ' healthy birds'; if(Math.abs(m.or - 1) < 1e-9) return 'No link: the germ is as common in ill birds as in healthy ones, so both ratios stay at 1 for any number of healthy birds.';
    return 'The team picked ' + one + ' for each ill one. That choice alone sets the “risks”, so [[risk|their ratio, ' + r2(m.rr) + ', is made up]]. The [[odds|odds ratio stays ' + r2(m.or) + ']] whatever they pick.';
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'conv', label: 'Risk and odds' }, { value: 'table', label: 'Ratios from a table' }, { value: 'back', label: 'From odds ratio to risk' }, { value: 'head', label: 'Is the headline right?' }, { value: 'may', label: 'What can this study give?' }, { value: 'move', label: 'What moves?' }, { value: 'logit', label: 'From a regression' }];
  var ODDS = 'odds-odds-ratio', RISK = 'risk-ratio-difference', COHORT = 'cohort-case-control', LOGIT = 'logistic-odds-ratios';
  // met: what the exposed birds did; not: the others; ill: what happens to them; on, off: the names over the two flocks; own: true when people could deal it out
  var ST = [
    { bird: 'gulls', met: 'fed at a dump', not: 'did not', on: 'Fed at the dump', off: 'Did not', ill: 'got a gut infection', get: 'getting a gut infection', it: 'a gut infection' },
    { bird: 'terns', met: 'nested by a busy path', not: 'nested far from it', on: 'By the path', off: 'Far from it', ill: 'lost weight', get: 'losing weight', it: 'weight loss' },
    { bird: 'gulls', met: 'swam in a ditch', not: 'did not', on: 'Swam in the ditch', off: 'Did not', ill: 'fell ill', get: 'falling ill', it: 'the illness' },
    { bird: 'ducks', met: 'carried ticks', not: 'did not', on: 'Had ticks', off: 'No ticks', ill: 'got a fever', get: 'getting a fever', it: 'the fever' },
    { bird: 'terns', met: 'ate moldy grain', not: 'ate clean grain', on: 'Moldy grain', off: 'Clean grain', ill: 'got a cough', get: 'getting a cough', it: 'the cough' },
    { bird: 'ducks', met: 'wintered on a salt lake', not: 'wintered on a river', on: 'Salt lake', off: 'River', ill: 'got sore feet', get: 'getting sore feet', it: 'sore feet' }
  ];
  function int(r, a, b){ return a + Math.floor(r() * (b - a + 1)); }
  function shuf(r, l){ l = l.slice(); for(var i = l.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function slips(L, key, tol){ return L.filter(function(x, i){ return isFinite(x.v) && x.v >= 0 && Math.abs(x.v - key) > tol * 2.05 && L.findIndex(function(y){ return Math.abs(y.v - x.v) <= tol; }) === i; }); }
  function near(k){ return Math.max(0.006, Math.abs(k) * 0.021); } // rounding is forgiven, a wrong step is not
  function pic(st, t, o){ return Object.assign({ on: st.on, off: st.off, t: t, hide: [false, false], cases: false }, o); }
  function n2(x){ return M.fixed(x, 2); }
  var GEN = {
    conv: function(r){
      var st = r.pick(ST), N = r.pick([20, 25, 40, 50, 60, 80, 100]), x, back = r() < 0.4; do { x = int(r, 1, N - 1); } while(x * 2 === N || x / N > 0.96); var p = x / N, o = odds(p), key = back ? 100 * p : o, tol = back ? 0.6 : near(o);
      if(back){ var O = r.pick([0.25, 0.5, 1.5, 2, 3, 4, 9, 0.111, 0.667]); O = O === 0.111 ? 1 / 9 : O === 0.667 ? 2 / 3 : O; p = prob(O); var W = { 0.25: [1, 4], 0.5: [1, 2], 1.5: [3, 2], 2: [2, 1], 3: [3, 1], 4: [4, 1], 9: [9, 1] }[O] || (O < 0.2 ? [1, 9] : [2, 3]); N = r.pick([20, 30, 40, 50, 60, 100].filter(function(z){ return z % (W[0] + W[1]) === 0; })); x = Math.round(N * p);
        return { type: 'conv', topic: ODDS, practice: '2', level: 'apply', diff: 1, back: true, pct: true, W: W, N: N, pic: pic(st, { a: 0, b: N, c: 0, d: 0 }, { one: true, hide: [true, false], after: { a: x, b: N - x, c: 0, d: 0 } }), key: 100 * p, tol: 0.6, text: 'In a flock of ' + N + ' ' + st.bird + ', the odds of ' + st.get + ' are ' + W[0] + ' to ' + W[1] + '. What percent of the flock is that?', todo: 'In percent.',
          slips: slips([{ v: 100 * W[0] / W[1], w: 'That divides ' + W[0] + ' by ' + W[1] + ', which is the odds. A risk divides by everyone: ' + W[0] + ' + ' + W[1] + '.' }, { v: 100 * W[1] / (W[0] + W[1]), w: 'That is the share that stays well.' }, { v: x, w: 'That is the number of birds. What share of ' + N + ' is it?' }], 100 * p, 0.6), hints: [W[0] + ' to ' + W[1] + ' means ' + W[0] + ' ill for every ' + W[1] + ' well.', 'So ' + W[0] + ' of every ' + (W[0] + W[1]) + '.'], solution: [W[0] + ' ÷ (' + W[0] + ' + ' + W[1] + ') = ' + f(p) + ', or ' + inHundred(p) + '%.', 'In this flock that is ' + x + ' of ' + N + '.'] }; }
      return { type: 'conv', topic: ODDS, practice: '2', level: 'apply', diff: 1, back: false, x: x, N: N, pic: pic(st, { a: x, b: N - x, c: 0, d: 0 }, { one: true }), key: o, tol: tol, text: 'Of ' + N + ' ' + st.bird + ', ' + x + ' ' + st.ill + '. What are the odds of ' + st.get + '?', todo: 'One number, or a fraction.',
        slips: slips([{ v: p, w: 'That is the risk: ' + x + ' of all ' + N + '. Odds compare with the ' + (N - x) + ' that stayed well.' }, { v: 1 / o, w: 'Upside down. The ill ones go on top.' }, { v: 1 - p, w: 'That is the share that stayed well.' }], o, tol), hints: ['How many stayed well?', 'Odds = ill ÷ well.'], solution: ['Well: ' + N + ' − ' + x + ' = ' + (N - x) + '.', 'Odds: ' + x + ' ÷ ' + (N - x) + ' = ' + f(o) + '. The risk is ' + x + ' ÷ ' + N + ' = ' + f(p) + '.', p < 0.1 ? 'For a rare outcome the two are nearly the same.' : 'For a common outcome odds are clearly larger than the risk.'] };
    },
    table: function(r){
      for(;;){
        var st = r.pick(ST), n1 = r.pick([20, 40, 50, 60, 80, 100]), n0 = r.pick([20, 40, 50, 60, 80, 100]), a = int(r, 2, n1 - 2), c = int(r, 2, n0 - 2), t = { a: a, b: n1 - a, c: c, d: n0 - c }, m = measures(t), ask = r.pick(['or', 'or', 'rr']), key = m[ask], tol = near(key); if(Math.abs(Math.log(m.or)) < 0.35 || m.or > 12 || m.or < 0.1 || Math.abs(m.or - m.rr) < 2.2 * tol) continue;
        return { type: 'table', topic: ask === 'or' ? ODDS : RISK, practice: '2', level: 'apply', diff: 2, ask: ask, pic: pic(st, t), key: key, tol: tol, text: 'A team follows ' + n1 + ' ' + st.bird + ' that ' + st.met + ' and ' + n0 + ' that ' + st.not + '. Of the first, ' + a + ' ' + st.ill + ', and of the others ' + c + '. What is the ' + (ask === 'or' ? 'odds ratio' : 'risk ratio') + '?', todo: 'The first group on top. Two decimals.',
          slips: slips([{ v: ask === 'or' ? m.rr : m.or, w: ask === 'or' ? 'That is the risk ratio. Odds divide by those that stayed well, not by all.' : 'That is the odds ratio. A risk divides by all birds of the group.' }, { v: 1 / key, w: 'Upside down. The group that ' + st.met + ' goes on top.' }, { v: a / c, w: 'That compares counts. The groups ' + (n1 === n0 ? 'have to be turned into ' + (ask === 'or' ? 'odds' : 'risks') + ' first.' : 'are not equally large.') }, { v: ask === 'or' ? m.o1 : m.r1, w: 'That is for the first group alone. Now divide by the same for the others.' }], key, tol),
          hints: ask === 'or' ? ['Odds of a group: ill ÷ well.', '(' + a + ' ÷ ' + t.b + ') ÷ (' + c + ' ÷ ' + t.d + ').'] : ['Risk of a group: ill ÷ all.', '(' + a + ' ÷ ' + n1 + ') ÷ (' + c + ' ÷ ' + n0 + ').'], solution: ask === 'or' ? ['Odds: ' + a + ' ÷ ' + t.b + ' = ' + f(m.o1) + ' and ' + c + ' ÷ ' + t.d + ' = ' + f(m.o0) + '.', 'Odds ratio: (' + a + ' × ' + t.d + ') ÷ (' + t.b + ' × ' + c + ') = ' + n2(m.or) + '.', 'The risk ratio is ' + n2(m.rr) + '. The odds ratio is always farther from 1.'] : ['Risks: ' + a + ' ÷ ' + n1 + ' = ' + f(m.r1) + ' and ' + c + ' ÷ ' + n0 + ' = ' + f(m.r0) + '.', 'Risk ratio: ' + n2(m.rr) + '.', 'The odds ratio is ' + n2(m.or) + ', farther from 1.'] };
      }
    },
    back: function(r){
      for(;;){
        var st = r.pick(ST), p0 = r.pick([5, 10, 15, 20, 25, 30, 40, 50, 60]) / 100, or = r.pick([0.25, 0.4, 0.5, 1.5, 2, 2.5, 3, 4, 5, 6]), p1 = fromOr(p0, or), ask = r.pick(['p', 'p', 'rr']), rr = p1 / p0, key = ask === 'p' ? 100 * p1 : rr, tol = ask === 'p' ? 0.6 : near(rr), a = Math.round(100 * p1); if(p1 > 0.93 || p1 < 0.015 || ask === 'rr' && Math.abs(rr - or) < 2.2 * tol) continue;
        return { type: 'back', topic: ODDS, practice: '2', level: 'analyze', diff: 3, ask: ask, pct: ask === 'p', p0: p0, or: or, pic: pic(st, { a: 0, b: 100, c: Math.round(100 * p0), d: 100 - Math.round(100 * p0) }, { hide: [true, false], after: { a: a, b: 100 - a, c: Math.round(100 * p0), d: 100 - Math.round(100 * p0) }, exact: [p1, p0] }), key: key, tol: tol,
          text: 'A report gives an odds ratio of ' + or + ' for ' + st.bird + ' that ' + st.met + '. Of those that ' + st.not + ', ' + Math.round(100 * p0) + '% ' + st.ill + '. ' + (ask === 'p' ? 'What percent of the first group ' + st.ill + '?' : 'What is the risk ratio?'), todo: ask === 'p' ? 'In percent.' : 'Two decimals.',
          slips: slips((ask === 'p' ? [{ v: 100 * p0 * or, w: 'You multiplied the risk by ' + or + '. An odds ratio multiplies odds: turn the risk into odds first.' }, { v: 100 * or * odds(p0), w: 'That is the odds, ' + f(or * odds(p0)) + '. Turn them back into a risk: odds ÷ (1 + odds).' }, { v: 100 * (1 - p1), w: 'That is the share that stayed well.' }] : [{ v: or, w: 'That is the odds ratio. The two agree only when the outcome is rare.' }, { v: p1, w: 'That is the risk of the first group. Divide it by ' + f(p0) + '.' }, { v: 1 / rr, w: 'Upside down.' }]), key, tol),
          hints: ['Odds of the others: ' + f(p0) + ' ÷ ' + f(1 - p0) + ' = ' + f(odds(p0)) + '.', 'Multiply by ' + or + ', then turn odds into a risk: odds ÷ (1 + odds).'], solution: ['Odds of the others: ' + f(odds(p0)) + '. Times ' + or + ' is ' + f(or * odds(p0)) + '.', 'Risk: ' + f(or * odds(p0)) + ' ÷ ' + f(1 + or * odds(p0)) + ' = ' + f(p1) + ', or ' + inHundred(p1) + '%.', 'So the risk ratio is ' + f(p1) + ' ÷ ' + f(p0) + ' = ' + n2(rr) + ', not ' + or + '.'] };
      }
    },
    head: function(r){
      for(;;){
        var st = r.pick(ST), k = r.pick(['ok', 'no', 'no', 'cant']), or = r.pick([1.5, 2, 3, 4, 5]), p0 = k === 'ok' ? r.pick([0.002, 0.004, 0.005, 0.01]) : r.pick([0.3, 0.4, 0.5, 0.6]), p1 = fromOr(p0, or), rr = p1 / p0, a = Math.round(100 * p1), c = Math.round(100 * p0); if(k === 'no' && Math.abs(or - rr) < 0.22) continue; if(k === 'ok' && Math.abs(Math.log(rr / or)) > 0.045) continue;
        var wrong = k === 'no' ? n2(rr) : String(+M.fixed(1 + (or - 1) * r.pick([0.4, 0.5, 0.6]), 1));
        return { type: 'head', topic: ODDS, practice: '5', level: 'analyze', diff: 2, p0: p0, or: or, rr: rr, pic: k === 'cant' ? pic(st, { a: 0, b: 100, c: 0, d: 100 }, { hide: [true, true] }) : pic(st, { a: a, b: 100 - a, c: c, d: 100 - c }, { hide: [true, true], after: { a: a, b: 100 - a, c: c, d: 100 - c }, exact: [p1, p0] }), answer: k,
          text: 'The odds ratio for ' + st.get + ' is ' + or + ' for ' + st.bird + ' that ' + st.met + '. ' + (k === 'cant' ? 'The report does not say how common ' + st.it + ' is.' : 'Of those that ' + st.not + ', ' + (p0 < 0.02 ? Math.round(1000 * p0) + ' in 1,000 ' : Math.round(100 * p0) + ' in 100 ') + st.ill + '.') + ' A newspaper writes “' + or + ' times as likely”. Is that right?', todo: '“Likely” means risk.',
          options: [{ key: 'ok', t: 'Yes, nearly, since few birds are affected' }, { key: 'no', t: 'No, they are about ' + wrong + ' times as likely' }, { key: 'cant', t: 'Nobody can tell from this report' }, { key: 'same', t: 'Yes, an odds ratio always says that' }],
          whys: { ok: k === 'no' ? Math.round(100 * p0) + ' in 100 is not few. How large is the risk in the first group?' : 'Does the report say that few are affected?', no: k === 'ok' ? 'Work it out: here odds and risk are almost the same number.' : 'Which risk would you start from? The report gives none.', cant: 'You can work it out: the report gives the risk of the others.', same: 'An odds ratio compares odds. Only when the outcome is rare is it close to a ratio of risks.' },
          hints: ['Turn the risk of the others into odds, multiply, and turn back.', 'Odds and risk are close only for a rare outcome.'], solution: k === 'cant' ? ['An odds ratio of ' + or + ' is a risk ratio near ' + or + ' if ' + st.it + ' is rare, and much closer to 1 if it is common.', 'Without a risk to start from, it cannot be turned into “times as likely”.'] : ['Risk in the first group: ' + inHundred(p1) + ' in 100, against ' + inHundred(p0) + '.', 'That is ' + n2(rr) + ' times as likely.', k === 'ok' ? 'For a rare outcome the odds ratio may be read this way.' : 'The odds are ' + or + ' times as high, the risk is not.'] };
      }
    },
    may: function(r){
      var st = r.pick(ST), kind = r.pick(['cohort', 'case', 'case', 'trial']), n = r.pick([20, 30, 40]), k = r.pick([1, 2, 3]), t, text; 
      if(kind === 'case'){ var a = int(r, Math.ceil(n * 0.3), Math.floor(n * 0.7)), b = int(r, Math.ceil(n * k * 0.1), Math.floor(n * k * 0.35)); t = { a: a, b: b, c: n - a, d: n * k - b }; text = 'A team picks ' + n + ' ' + st.bird + ' that ' + st.ill + ' and ' + n * k + ' that did not. It finds that ' + a + ' of the first and ' + b + ' of the others ' + st.met + '.'; }
      else { var N1 = r.pick([40, 50, 60]), N0 = r.pick([40, 50, 60, 80]), x = int(r, Math.ceil(N1 * 0.2), Math.floor(N1 * 0.6)), y = int(r, Math.ceil(N0 * 0.08), Math.floor(N0 * 0.3)); t = { a: x, b: N1 - x, c: y, d: N0 - y }; if(kind === 'trial'){ st = Object.assign({}, r.pick(ST), { on: 'Vitamin', off: 'No vitamin' }); t = { a: y, b: N0 - y, c: x, d: N1 - x }; } text = kind === 'trial' ? 'Lots decide which ' + N0 + ' of ' + (N0 + N1) + ' ' + st.bird + ' get a vitamin. In the next year ' + y + ' of them and ' + x + ' of the other ' + N1 + ' ' + st.ill + '.' : 'A team picks ' + N1 + ' healthy ' + st.bird + ' that ' + st.met + ' and ' + N0 + ' that ' + st.not + ', and watches them for a year. Of the first ' + x + ' ' + st.ill + ', of the others ' + y + '.'; }
      var cs = kind === 'case';
      return { type: 'may', topic: COHORT, practice: '3', level: 'analyze', diff: 2, kind: kind, pic: pic(st, t, { cases: cs }), answer: cs ? 'or' : 'both', text: text + ' Which ratio may the team work out for ' + st.get + '?', todo: 'How were the birds picked?', options: [{ key: 'both', t: 'The risk ratio and the odds ratio' }, { key: 'or', t: 'Only the odds ratio' }, { key: 'rr', t: 'Only the risk ratio' }, { key: 'none', t: 'Neither of them' }],
        whys: { both: 'The team decided how many ill birds there are. So the share of ill ones is its own choice, not a risk.', or: 'The birds were followed from the start, so the share that fell ill is a real risk.', rr: 'If risks can be worked out, so can odds.' + (cs ? ' And here even risks cannot: who decided how many are ill?' : ''), none: cs ? 'One of them works here. Which does not depend on how many healthy birds were picked?' : 'These birds were followed from the start. What does that allow?' },
        hints: ['Were the birds picked before or after anyone fell ill?', 'If the team chose how many ill birds to take, it cannot see how common the illness is.'], solution: cs ? ['A case-control study. It starts with the ill birds, and the team chose how many healthy ones to add.', 'The odds ratio does not depend on that number: (' + t.a + ' × ' + t.d + ') ÷ (' + t.b + ' × ' + t.c + ') = ' + n2(measures(t).or) + '.'] : [(kind === 'trial' ? 'A randomized trial' : 'A cohort study') + ' follows both groups, so ' + t.a + ' ÷ ' + (t.a + t.b) + ' and ' + t.c + ' ÷ ' + (t.c + t.d) + ' are real risks.', 'Risk ratio ' + n2(measures(t).rr) + ', odds ratio ' + n2(measures(t).or) + '. “Times as likely” is the risk ratio.'] };
    },
    move: function(r){
      for(;;){
        var st = r.pick(ST), w = r.pick(['up', 'down', 'more', 'fake', 'fake0']), or = r.pick([2, 3, 4, 5, 6]);
        if(w === 'up' || w === 'down'){ var lo = r.pick([1, 2, 5]), hi = r.pick([30, 40, 50, 60]), p = w === 'up' ? lo : hi, q = w === 'up' ? hi : lo, A = flock(p / 100, or), B = flock(q / 100, or);
          return { type: 'move', topic: ODDS, practice: '6', level: 'analyze', diff: 2, what: w, or: or, p: p, q: q, v0: A.rr, v1: B.rr, pic: pic(st, A.draw, { after: B.draw, exact0: [A.p1, A.p0], exact: [B.p1, B.p0], ratios: true }), answer: w === 'up' ? 'near' : 'far', text: 'On one shore ' + p + '% of ' + st.bird + ' that ' + st.not + ' ' + st.ill + ', on another ' + q + '%. On both, the odds ratio for those that ' + st.met + ' is ' + or + '. Compare the second shore with the first: where is the risk ratio?', todo: 'The picture shows the first shore.', options: [{ key: 'near', t: 'Closer to 1' }, { key: 'same', t: 'At the same place' }, { key: 'far', t: 'Farther from 1' }],
            whys: { same: 'The odds ratio is the same. The risk ratio also depends on how common the outcome is.', near: 'The rarer the outcome, the closer the risk ratio comes to the odds ratio of ' + or + '.', far: 'A risk cannot pass 100%. When many are ill already, there is less room above.' }, hints: ['Work out the risk ratio on both shores, or think of the most a risk can be.', 'Rare outcome: risk ratio close to the odds ratio. Common outcome: closer to 1.'], solution: ['First shore: ' + inHundred(A.p1) + '% against ' + p + '%, a risk ratio of ' + n2(A.rr) + '.', 'Second shore: ' + inHundred(B.p1) + '% against ' + q + '%, a risk ratio of ' + n2(B.rr) + '.'] }; }
        var a = int(r, 7, 15), k0 = r.pick([1, 2, 3]), k1 = r.pick([5, 6, 8]), P = cases(a, k0), Q = cases(a, k1), ask = w === 'more' ? 'the odds ratio' : w === 'fake' ? 'the share of ill birds among those that ' + st.met : 'the number of ill birds in the study', v0 = w === 'more' ? P.or : w === 'fake' ? P.r1 : 20, v1 = w === 'more' ? Q.or : w === 'fake' ? Q.r1 : 20;
        return { type: 'move', topic: COHORT, practice: '6', level: 'analyze', diff: 2, what: w, a: a, k0: k0, k1: k1, v0: v0, v1: v1, pic: pic(st, P.t, { cases: true, after: Q.t, ratios: w === 'more' }), answer: w === 'fake' ? 'down' : 'same', text: 'A team compares 20 ' + st.bird + ' that ' + st.ill + ' with ' + 20 * k0 + ' that did not. ' + a + ' of the 20 and 1 in 5 of the others ' + st.met + '. Suppose it had picked ' + 20 * k1 + ' healthy birds, again with 1 in 5. What happens to ' + ask + '?', todo: 'Only the number of healthy birds changes.', options: [{ key: 'down', t: 'It falls' }, { key: 'same', t: 'It stays the same' }, { key: 'up', t: 'It rises' }],
          whys: { down: w === 'more' ? 'Healthy birds are added to both sides in the same proportion. Work out the odds ratio with both numbers.' : 'Were any ill birds taken away?', same: w === 'fake' ? 'Healthy birds are added on one side only: the ill birds are the same 20. Does their share stay?' : 'Healthy birds are added on both sides. Does the share of ill ones stay?', up: w === 'fake' ? 'More healthy birds join the ill ones. Does their share go up?' : w === 'fake0' ? 'Only healthy birds were added. Were any ill birds added with them?' : 'More healthy birds, but in the same proportion on both sides. Work it out for both numbers.' }, hints: ['Write the four numbers of the table, before and after.', 'Healthy birds that ' + st.met + ': ' + 4 * k0 + ' before, ' + 4 * k1 + ' after.'],
          solution: w === 'more' ? ['Before: (' + a + ' × ' + 16 * k0 + ') ÷ (' + 4 * k0 + ' × ' + (20 - a) + ') = ' + n2(P.or) + '. After: (' + a + ' × ' + 16 * k1 + ') ÷ (' + 4 * k1 + ' × ' + (20 - a) + ') = ' + n2(Q.or) + '.', 'The number of healthy birds cancels out. That is why case-control studies give odds ratios.'] : w === 'fake' ? ['Before: ' + a + ' ÷ ' + (a + 4 * k0) + ' = ' + f(P.r1) + '. After: ' + a + ' ÷ ' + (a + 4 * k1) + ' = ' + f(Q.r1) + '.', 'It was never a risk. The team made it by choosing how many healthy birds to take.'] : ['The study starts with 20 ill birds, and that does not change.', 'What changes is their share among all birds, and that is why no risk can be read from such a table.'] };
      }
    },
    logit: function(r){
      for(;;){
        var st = r.pick(ST), step = r() < 0.4, b = step ? r.pick([0.02, 0.03, 0.05, 0.08, -0.03, -0.05]) : r.pick([0.41, 0.69, 0.92, 1.1, 1.39, 1.61, -0.36, -0.69, -0.92, 0.22]), k = step ? r.pick([5, 10, 20]) : 1, or = Math.exp(b * k), tol = near(or), bt = String(b).replace('-', '−'), p0 = 0.2, p1 = fromOr(p0, or); if(or > 6 || or < 0.2 || Math.abs(or - 1) < 0.15) continue;
        var S = step ? Object.assign({}, st, { on: k + ' days more', off: 'Fewer days' }) : st, D = flock(p0, or).draw;
        return { type: 'logit', topic: LOGIT, practice: '2', level: 'apply', diff: 3, b: b, k: k, step: step, pic: pic(S, { a: 0, b: 100, c: 20, d: 80 }, { hide: [true, false], after: D, exact: [p1, p0] }), key: or, tol: tol, text: 'A logistic regression looks at ' + st.get + ' in ' + st.bird + '. ' + (step ? 'The coefficient for days spent on the shore is ' + bt + ' for each day. What is the odds ratio for ' + k + ' more days?' : 'The coefficient for “' + st.on.toLowerCase() + '” (1 = yes) is ' + bt + '. What is the odds ratio?'), todo: 'Two decimals. You may use a calculator.',
          slips: slips([{ v: Math.abs(b * k), w: 'That is still a coefficient, a change in the log odds. Raise e to it.' }, { v: step ? Math.exp(b) : NaN, w: 'That is for one day. First multiply the coefficient by ' + k + '.' }, { v: step ? k * Math.exp(b) : NaN, w: 'Odds ratios multiply from day to day, they do not add up. Multiply the coefficient by ' + k + ', then raise e.' }, { v: 1 / or, w: 'Mind the sign of the coefficient.' }, { v: Math.pow(10, b * k), w: 'The base is e, not 10.' }, { v: prob(or), w: 'No need to turn it into a probability. e to the coefficient is the ratio.' }], or, tol),
          hints: ['A coefficient is added to the log odds. Adding there means multiplying the odds.', step ? 'e to the power of ' + k + ' × ' + bt + '.' : 'e to the power of ' + bt + '.'], solution: (step ? [k + ' × ' + bt + ' = ' + String(+(b * k).toFixed(2)).replace('-', '−') + '.'] : []).concat(['e to that power: ' + n2(or) + '. The odds are ' + n2(or) + ' times as high' + (step ? ' after ' + k + ' more days.' : '.'), 'If 20 in 100 of the others are affected, that means ' + inHundred(p1) + ' in 100 here, a risk ratio of ' + n2(p1 / p0) + '.']) };
      }
    }
  };
  /* a why says what is wrong with a choice, so the right one never carries one */
  function clean(p){ if(!p.options || !p.whys) return p; var w = {}; Object.keys(p.whys).forEach(function(k){ if(k !== p.answer) w[k] = p.whys[k]; }); p.whys = w; return p; }
  function generate(r, type){ return clean(GEN[type || r.pick(['conv', 'table', 'table', 'back', 'head', 'head', 'may', 'move', 'logit'])](r)); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var q = /(\d*[.,]?\d+)\s*(?:\/|÷|:|to|of)\s*(\d*[.,]?\d+)/.exec(s); if(q){ var d = parseFloat(q[2].replace(',', '.')); return d ? parseFloat(q[1].replace(',', '.')) / d : NaN; } var m = /\d*[.,]?\d+/.exec(s); return m ? parseFloat(m[0].replace(',', '.')) : NaN; }
  function check(p, x){
    if(p.options){ if(!x) return { ok: false, blank: true, why: ['Choose an answer first.'] }; return x === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[x] || 'Look again.'] }; }
    var v = readNum(x); if(v === null) return { ok: false, blank: true, why: ['Type a number first.'] }; if(isNaN(v)) return { ok: false, why: ['Type a number, like ' + (p.pct ? '35.' : '1.75.')] };
    if(p.pct && !/%|percent/.test(x) && (/[\/÷]/.test(x) || v < 1 && p.key > 1)) v *= 100; // 0.35 and 7/20 are 35% too
    if(!p.pct && /%|percent/.test(x)) v /= 100;
    if(Math.abs(v - p.key) <= p.tol + 1e-9) return { ok: true, why: [] }; var s = p.slips.filter(function(q){ return Math.abs(q.v - v) <= p.tol + 1e-9; })[0]; if(s) return { ok: false, why: [s.w] };
    return { ok: false, why: [{ conv: p.back ? 'Ill birds divided by all birds, in percent.' : 'Ill birds divided by well birds.', table: p.ask === 'or' ? 'Ill ÷ well for each group, then divide the two.' : 'Ill ÷ all for each group, then divide the two.', back: 'Risk to odds, times the odds ratio, and back to a risk.', logit: 'Raise e to the coefficient' + (p.step ? ' times ' + p.k + '.' : '.') }[p.type]] };
  }
  M.oddsLab = { ORS: ORS, orAt: orAt, CASES: CASES, MET: MET, SETS: SETS, TYPES: TYPES, ST: ST, odds: odds, prob: prob, fromOr: fromOr, rrOf: rrOf, measures: measures, flock: flock, cases: cases, f: f, r2: r2, inHundred: inHundred, cap: cap, sayFlock: sayFlock, sayCases: sayCases, generate: generate, check: check, readNum: readNum };
})(typeof window !== 'undefined' ? window : globalThis);
