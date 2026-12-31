/* Cutoff Lab model: BstMath.cutoffLab (docs/tools-v2-cutoff-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the page, the validator
   (scripts/lib/biostatistics-tool-checks/cutoff-lab.mjs) and the test run this code.

   A floor is two lists of whole people, each with a score from 0 to 10: { ill: [...], well: [...] }. A person is called positive from the cutoff c up.
     floor(q, nIll, nWell)   the people of test q (0 useless to 4 very good): equal slices of a normal curve, rounded to whole scores
     measure(floor, c)       tp, fn, fp, tn, sens, spec, fpr, youden, lrp, lrn
     roc(floor)              the twelve points (fpr, sens) for c = 0 (all positive) to 11 (nobody);  area(floor)  pairs won, ties as half
     come(p, q, c)           10,000 people come in, p of 100 ill: whole counts, ppv and npv
     sayRope, sayTest, sayCome   the line under the picture.   TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.BstMath, C = G.BstCalc; if(!M || !C) return;
  var N = 50, TOP = 10, SD0 = 1.55, SD1 = 1.8, GAP = [0, 1.2, 2.4, 3.7, 5.2], NAMES = ['useless', 'weak', 'fair', 'good', 'very good'], ALL = 10000;
  function z(p){ return Math.abs(p - 0.5) < 1e-12 ? 0 : p > 0.5 ? C.zCrit(2 * p - 1) : -C.zCrit(1 - 2 * p); }
  function slices(n, mean, sd){ var L = []; for(var i = 0; i < n; i++) L.push(Math.max(0, Math.min(TOP, Math.round(mean + sd * z((i + 0.5) / n))))); return L; }
  var memo = {};
  function floor(q, a, b){ a = a == null ? N : a; b = b == null ? N : b; var k = [q, a, b].join(); if(memo[k]) return memo[k]; var g = GAP[q]; return (memo[k] = { ill: slices(a, q ? 4.75 + g / 2 : 4.75, q ? SD1 : SD0), well: slices(b, 4.75 - g / 2, SD0) }); }
  function from(L, c){ return L.filter(function(s){ return s >= c; }).length; }
  function measure(f, c){ var a = f.ill.length, b = f.well.length, tp = from(f.ill, c), fp = from(f.well, c), sens = tp / a, fpr = fp / b; return { tp: tp, fn: a - tp, fp: fp, tn: b - fp, a: a, b: b, sens: sens, spec: 1 - fpr, fpr: fpr, youden: sens - fpr, lrp: fp ? sens / fpr : null, lrn: fp < b ? (1 - sens) / (1 - fpr) : null }; }
  function roc(f){ var o = []; for(var c = 0; c <= TOP + 1; c++){ var m = measure(f, c); o.push([m.fpr, m.sens]); } return o; }
  function area(f){ var s = 0; f.ill.forEach(function(x){ f.well.forEach(function(y){ s += x > y ? 1 : x === y ? 0.5 : 0; }); }); return s / (f.ill.length * f.well.length); }
  function best(f, fn){ var b = null, L = []; for(var c = 0; c <= TOP + 1; c++){ var v = fn(measure(f, c)); if(b == null || v < b - 1e-9){ b = v; L = [c]; } else if(Math.abs(v - b) <= 1e-9) L.push(c); } return L; }
  function come(p, q, c){ var m = measure(floor(q), c), ill = ALL * p / 100, well = ALL - ill, tp = Math.round(ill * m.tp / N), fp = Math.round(well * m.fp / N), o = { p: p, ill: ill, well: well, tp: tp, fn: ill - tp, fp: fp, tn: well - fp, sens: m.sens, spec: m.spec }; o.pos = tp + fp; o.neg = ALL - o.pos; o.ppv = o.pos ? tp / o.pos : null; o.npv = o.neg ? o.tn / o.neg : null; return o; }
  function lowest(q){ var f = floor(q), c = 0; while(c < TOP + 1 && measure(f, c + 1).fn === 0) c++; return c; } // the highest rope that misses nobody
  function highest(q){ var f = floor(q), c = 0; while(measure(f, c).fp) c++; return c; } // the lowest rope with no false alarm
  function youden(q){ return best(floor(q), function(m){ return -m.youden; })[0]; }

  var SETS = {
    rope: [{ id: 'best', tab: 'Best balance', q: 3, c: youden(3) }, { id: 'none', tab: 'Miss nobody', q: 3, c: lowest(3) }, { id: 'calm', tab: 'No false alarms', q: 3, c: highest(3) }, { id: 'useless', tab: 'Useless test', q: 0, c: 5 }, { id: 'better', tab: 'Better test', q: 4, c: youden(4) }],
    come: [{ id: 'town', tab: 'Whole town', p: 1 }, { id: 'doctor', tab: 'Family doctor', p: 10 }, { id: 'special', tab: 'Special clinic', p: 40 }]
  };

  /* ---- words */
  function n0(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ','); }
  function f2(x){ return M.fixed(x, 2); }
  function pct(p){ return String(+M.fixed(100 * p, 1)); }
  function people(n, one, many){ return n === 1 ? '1 ' + one : n + ' ' + many; }
  function inHundred(p){ var x = 100 * p; return x > 0 && x < 1 ? 'fewer than 1' : x < 100 && x > 99 ? 'more than 99' : String(Math.round(x)); }
  function sayRope(q, c, c0){
    var f = floor(q), m = measure(f, c), m0 = c0 == null ? null : measure(f, c0);
    if(!c) return 'Everybody is called positive. Nobody is missed, but all 50 healthy people get a [[err|false alarm]].';
    if(!m.tp && !m.fp) return 'Nobody is called positive. There is no false alarm, but all 50 ill people are [[err|missed]].';
    if(m0 && c < c0){ var a = m.tp - m0.tp, b = m.fp - m0.fp; return 'You moved the rope down. It ' + (a ? 'finds ' + people(a, 'more [[ill|ill person]]', 'more [[ill|ill people]]') : 'finds nobody new') + (b ? a ? ' and also gives ' + people(b, '[[well|healthy person]] a false alarm', '[[well|healthy people]] a false alarm') : ', and ' + people(b, '[[well|healthy person]] gets a false alarm', '[[well|healthy people]] get a false alarm') : a ? ', with no new false alarm' : '') + '.'; }
    if(m0 && c > c0){ var d = m.fn - m0.fn, e = m0.fp - m.fp; return 'You moved the rope up. It ' + (e ? 'spares ' + people(e, '[[well|healthy person]]', '[[well|healthy people]]') + ' a false alarm' : 'spares nobody a false alarm') + (d ? (e ? ', but ' : ', and ') + people(d, 'more [[ill|ill person]] is missed', 'more [[ill|ill people]] are missed') : e ? ', and nobody more is missed' : '') + '.'; }
    return 'From a score of ' + c + ' up, people are called positive. That ' + (m.fn ? 'misses [[ill|' + m.fn + ' of 50 ill]] people' : 'misses [[ill|none of the 50 ill]] people') + ' and gives [[well|' + (m.fp ? m.fp + ' of 50 healthy' : 'no healthy') + ']] people a false alarm.';
  }
  function sayTest(q, c, q0){
    var m = measure(floor(q), c), m0 = q0 == null ? null : measure(floor(q0), c); if(!q) return 'This test cannot tell the groups apart. Wherever the rope stands, it stops as many healthy people as ill ones.';
    if(!m0 || q === q0) return sayRope(q, c); var up = q > q0; return (up ? 'A better test pulls the groups apart. ' : 'A worse test lets the groups overlap. ') + 'With the same rope, [[ill|missed cases]] go from ' + m0.fn + ' to ' + m.fn + ' and [[well|false alarms]] from ' + m0.fp + ' to ' + m.fp + '.';
  }
  function sayCome(p, q, c){
    var o = come(p, q, c); if(!o.pos) return 'With the rope this high nobody is called positive.'; var r = o.ppv;
    return 'With ' + p + ' ill in 100, the rope stops ' + n0(o.tp) + ' [[ill|ill]] and ' + n0(o.fp) + ' [[well|healthy]] people. So [[real|' + inHundred(r) + ' of 100]] positive results are real. The test is the same as before.';
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'read', label: 'Read the floor' }, { value: 'set', label: 'Set the rope' }, { value: 'way', label: 'Which way to move it?' }, { value: 'curve', label: 'Rope and curve' }, { value: 'ratio', label: 'Likelihood ratios' }, { value: 'after', label: 'After a result' }, { value: 'who', label: 'Who comes in?' }, { value: 'pairs', label: 'Area as pairs' }];
  var SS = 'sensitivity-specificity', PV = 'predictive-values', ROC = 'roc-likelihood-ratios';
  var ST = [
    { t: 'A breath test looks for a stomach infection.', it: 'the infection' }, { t: 'A set of questions looks for sleep apnea.', it: 'sleep apnea' }, { t: 'A blood test looks for a thyroid disease.', it: 'the disease' },
    { t: 'An eye test looks for early glaucoma.', it: 'glaucoma' }, { t: 'A skin test looks for an allergy.', it: 'the allergy' }, { t: 'A walking test looks for nerve damage.', it: 'nerve damage' }, { t: 'A urine test looks for a kidney disease.', it: 'the disease' }
  ];
  function int(r, a, b){ return a + Math.floor(r() * (b - a + 1)); }
  function gauss(r){ return Math.sqrt(-2 * Math.log(1 - r() * 0.999999)) * Math.cos(2 * Math.PI * r()); }
  function draw(r, n, mean, sd){ var L = []; for(var i = 0; i < n; i++) L.push(Math.max(0, Math.min(TOP, Math.round(mean + sd * gauss(r))))); return L.sort(function(a, b){ return a - b; }); }
  function crowd(r, a, b, lo, hi){ var g = lo + (hi - lo) * r(); return { ill: draw(r, a, 5 + g / 2, 1.4 + 0.6 * r()), well: draw(r, b, 5 - g / 2, 1.3 + 0.5 * r()) }; }
  function shuf(r, l){ l = l.slice(); for(var i = l.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function slips(L, key, tol){ return L.filter(function(x, i){ return x.v != null && isFinite(x.v) && x.v >= 0 && Math.abs(x.v - key) > tol * 2.05 && L.findIndex(function(y){ return Math.abs(y.v - x.v) <= tol; }) === i; }); }
  function near(k){ return Math.max(0.006, Math.abs(k) * 0.021); }
  function pic(f, c, o){ return Object.assign({ ill: f.ill, well: f.well, c: c, frame: '', heads: false, nums: false, knob: false }, o); }
  function range(n){ var o = []; for(var i = 0; i <= n; i++) o.push(i); return o; }

  // stories for "which way": worse 'miss' lowers the rope, 'alarm' raises it, 'both' needs a better test
  var WAY = [
    { w: 'miss', t: 'Donated blood is checked for a virus. A good bag thrown away can be replaced. An infected bag would make a patient ill.' },
    { w: 'miss', t: 'Babies are screened for a hearing loss. A second test is quick and harmless. A loss that is missed holds back their speech.' },
    { w: 'miss', t: 'People in a shelter are checked for a lung infection that spreads fast. An X-ray clears up a false alarm within the hour.' },
    { w: 'miss', t: 'An eye disease can be stopped only if it is found early. After a false alarm, one more drop test settles it.' },
    { w: 'miss', t: 'Divers are checked for a heart problem that could kill them under water. After a false alarm they wait a day for a second test.' },
    { w: 'alarm', t: 'After a positive test comes an operation with real risks. The condition grows slowly, and everyone is tested again in three months.' },
    { w: 'alarm', t: 'After a positive test come months of pills with strong side effects. The condition itself is mild and often goes away.' },
    { w: 'alarm', t: 'A team wants to try a drug only on people who surely have the condition. It has far more volunteers than it needs.' },
    { w: 'alarm', t: 'Each positive person needs a night in the sleep lab, which is full for a year. Those who are missed come back for a check next month.' },
    { w: 'alarm', t: 'A positive test ends a pilot’s career on the spot. The condition is harmless, and a missed case has time.' },
    { w: 'both', t: 'A clinic complains about its test. It wants fewer missed cases and, with the same test, fewer false alarms too.' },
    { w: 'both', t: 'A school nurse is told to miss fewer ill children and to send fewer healthy ones home, with the test that is there.' }
  ];

  var GEN = {
    read: function(r){
      for(;;){
        var st = r.pick(ST), a = r.pick([20, 25, 40, 50]), b = r.pick([20, 25, 40, 50]), f = crowd(r, a, b, 1.8, 4), c = int(r, 4, 7), m = measure(f, c), ask = r.pick(['sens', 'spec']), key = 100 * m[ask]; if(m.fn < 2 || m.fp < 2 || m.tn < 4 || m.tp < 4 || Math.abs(m.sens - m.spec) < 0.03) continue;
        var s = ask === 'sens', L = s ? f.ill : f.well, n = s ? a : b, k = s ? m.tp : m.tn;
        return { type: 'read', topic: SS, practice: '2', level: 'apply', diff: 1, ask: ask, pct: true, c: c, pic: pic(f, c, { nums: true }), key: key, tol: 0.6, text: st.t + ' From a score of ' + c + ' up, people are called positive. What is the ' + (s ? 'sensitivity' : 'specificity') + '?', todo: 'Count on the picture. ' + a + ' people are ill, ' + b + ' are healthy. In percent.',
          slips: slips([{ v: 100 * (s ? m.spec : m.sens), w: s ? 'That is the specificity. Sensitivity looks at the ill people only.' : 'That is the sensitivity. Specificity looks at the healthy people only.' }, { v: 100 * (1 - m[ask]), w: s ? 'That is the share of ill people who are missed.' : 'That is the share of healthy people with a false alarm.' }, { v: 100 * m.tp / (m.tp + m.fp), w: 'That is the share of positive results that are right. ' + (s ? 'Divide by all ill people.' : 'Look at the healthy people only.') }, { v: 100 * (m.tp + m.tn) / (a + b), w: 'That mixes both groups. Look at ' + (s ? 'the ill' : 'the healthy') + ' people only.' }, { v: k, w: 'That is a number of people. What share of ' + n + ' is it?' }], key, 0.6),
          hints: [s ? 'Only the ill people count. How many of them stand at ' + c + ' or higher?' : 'Only the healthy people count. How many of them stand below ' + c + '?', 'Divide that by all ' + n + '.'], solution: [(s ? 'Ill people at ' + c + ' or higher: ' : 'Healthy people below ' + c + ': ') + k + ' of ' + n + '.', k + ' ÷ ' + n + ' = ' + pct(k / n) + '%.', s ? 'The healthy people do not enter into it.' : 'The ill people do not enter into it.'] };
      }
    },
    set: function(r){
      for(;;){
        var st = r.pick(ST), a = r.pick([25, 40, 50]), b = r.pick([25, 40, 50]), f = crowd(r, a, b, 1.8, 3.8), goal = r.pick(['find', 'clear', 'sum', 'cost']), T = r.pick([80, 85, 90, 95, 100]), w = r.pick([2, 3, 4, 5]), miss = r() < 0.6, ok, text, fn, todo;
        if(goal === 'find'){ ok = [Math.max.apply(null, range(TOP + 1).filter(function(c){ return measure(f, c).sens >= T / 100 - 1e-9; }))]; text = 'Find ' + (T === 100 ? 'all of the ill people' : 'at least ' + T + '% of the ill people') + ', with as few false alarms as that allows.'; }
        else if(goal === 'clear'){ ok = [Math.min.apply(null, range(TOP + 1).filter(function(c){ return measure(f, c).spec >= T / 100 - 1e-9; }))]; text = (T === 100 ? 'Give no healthy person a false alarm' : 'Clear at least ' + T + '% of the healthy people') + ', and miss as few ill people as that allows.'; }
        else if(goal === 'sum'){ fn = function(m){ return m.fn + m.fp; }; ok = best(f, fn); text = 'Both mistakes are equally bad. Make as few of them as possible.'; }
        else { fn = miss ? function(m){ return w * m.fn + m.fp; } : function(m){ return m.fn + w * m.fp; }; ok = best(f, fn); text = (miss ? 'A missed case is ' + w + ' times as bad as a false alarm.' : 'A false alarm is ' + w + ' times as bad as a missed case.') + ' Make the total harm as small as possible.'; }
        // ropes with the same people on each side are the same answer
        ok = range(TOP + 1).filter(function(c){ return ok.some(function(k){ var x = measure(f, c), y = measure(f, k); return x.tp === y.tp && x.fp === y.fp; }); });
        if(ok.length > 2 || ok[0] < 2 || ok[ok.length - 1] > 9) continue; var c0 = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(function(c){ return ok.indexOf(c) < 0 && Math.abs(c - ok[0]) > 1; })), m = measure(f, ok[0]);
        return { type: 'set', topic: goal === 'find' || goal === 'clear' ? SS : ROC, practice: '3', level: 'analyze', diff: goal === 'cost' ? 3 : 2, make: true, goal: goal, T: T, w: w, miss: miss, ok: ok, start: c0, pic: pic(f, c0, { knob: true, heads: true, after: { c: ok[0] } }), text: st.t + ' ' + text, todo: 'Drag the rope, then check.',
          hints: goal === 'find' ? ['A lower rope finds more ill people. Start low and go up as far as you can.', T + '% of ' + a + ' is ' + pct(T * a / 1e4) + ' people.'] : goal === 'clear' ? ['A higher rope clears more healthy people. Start high and come down as far as you can.', T + '% of ' + b + ' is ' + pct(T * b / 1e4) + ' people.'] : goal === 'sum' ? ['Add the missed and the false alarms at each place of the rope.', 'Try the scores where the two groups overlap.'] : ['Count each ' + (miss ? 'missed case' : 'false alarm') + ' ' + w + ' times.', 'Harm = ' + (miss ? w + ' × missed + false alarms.' : 'missed + ' + w + ' × false alarms.')],
          solution: ['The rope belongs at ' + ok[0] + ': ' + m.fn + ' missed and ' + people(m.fp, 'false alarm', 'false alarms') + '.', goal === 'find' ? 'One score higher would find ' + measure(f, ok[ok.length - 1] + 1).tp + ' of ' + a + ', which is not enough.' : goal === 'clear' ? 'One score lower would clear ' + measure(f, ok[0] - 1).tn + ' of ' + b + ', which is not enough.' : goal === 'sum' ? 'That is ' + (m.fn + m.fp) + ' mistakes in all.' : 'The harm is ' + (miss ? w + ' × ' + m.fn + ' + ' + m.fp : m.fn + ' + ' + w + ' × ' + m.fp) + ' = ' + fn(m) + '.'] };
      }
    },
    way: function(r){
      for(;;){
        var k = r.pick(['miss', 'alarm', 'miss', 'alarm', 'both']), s = r.pick(WAY.filter(function(x){ return x.w === k; })), f = crowd(r, 50, 50, 2.4, 3.4), c = int(r, 5, 6), m = measure(f, c); if(m.fn < 3 || m.fp < 3 || m.fn > 16 || m.fp > 16) continue;
        var c1 = k === 'miss' ? c - 1 : k === 'alarm' ? c + 1 : c, g = k === 'both' ? { ill: f.ill.map(function(x){ return Math.min(TOP, x + 2); }), well: f.well.map(function(x){ return Math.max(0, x - 1); }) } : f, m1 = measure(g, c1), ans = k === 'miss' ? 'down' : k === 'alarm' ? 'up' : 'none'; if(k === 'miss' && m1.fn >= m.fn || k === 'alarm' && m1.fp >= m.fp) continue;
        return { type: 'way', topic: ROC, practice: '3', level: 'analyze', diff: 2, story: k, c: c, pic: pic(f, c, { heads: true, after: { c: c1, ill: g.ill, well: g.well } }), answer: ans, text: s.t + ' The rope at ' + c + ' misses ' + m.fn + ' of 50 ill people and gives ' + m.fp + ' of 50 healthy ones a false alarm. What should be done?', todo: 'Which mistake is worse?',
          options: [{ key: 'down', t: 'Lower the rope' }, { key: 'up', t: 'Raise the rope' }, { key: 'none', t: 'Neither way works, only a better test' }],
          whys: { down: k === 'alarm' ? 'That finds more ill people, but it adds false alarms. Which mistake does more harm here?' : 'That gives fewer missed cases, but more false alarms. They want fewer of both.', up: k === 'miss' ? 'That saves false alarms, but it misses more ill people. Which mistake does more harm here?' : 'That gives fewer false alarms, but more missed cases. They want fewer of both.', none: 'A better test always helps. But here one mistake is much worse than the other, so moving the rope helps already.' },
          hints: ['What happens to someone who is missed? What happens after a false alarm?', 'A lower rope misses fewer. A higher rope gives fewer false alarms.'], solution: k === 'both' ? ['Moving the rope trades one mistake for the other. It cannot lower both.', 'A better test pulls the two groups apart: now ' + m1.fn + ' missed and ' + people(m1.fp, 'false alarm', 'false alarms') + ' with the same rope.'] : [k === 'miss' ? 'A missed case does the greater harm, so more false alarms are worth it.' : 'A false alarm does the greater harm, so more missed cases are worth it.', 'With the rope at ' + c1 + ': ' + m1.fn + ' missed and ' + people(m1.fp, 'false alarm', 'false alarms') + '.'] };
      }
    },
    curve: function(r){
      for(;;){
        var st = r.pick(ST), a = r.pick([20, 25, 40, 50]), b = r.pick([20, 25, 40, 50]), f = crowd(r, a, b, 1.5, 3.4), P = roc(f), make = r() < 0.5, L = shuf(r, [2, 3, 4, 5, 6, 7, 8]).slice(0, 4).sort(function(x, y){ return x - y; }), ok = true; L.forEach(function(x, i){ L.forEach(function(y, j){ if(j > i && Math.hypot(P[x][0] - P[y][0], P[x][1] - P[y][1]) < 0.13) ok = false; }); }); if(!ok) continue;
        var c = r.pick(L), m = measure(f, c), nm = ['P', 'Q', 'R', 'S'], pts = shuf(r, nm).map(function(n, i){ return { n: n, c: L[i] }; });
        if(make){ var same = range(TOP + 1).filter(function(k){ return P[k][0] === P[c][0] && P[k][1] === P[c][1]; }), c0 = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function(k){ return same.indexOf(k) < 0 && Math.abs(k - c) > 1; }));
          return { type: 'curve', topic: ROC, practice: '4', level: 'analyze', diff: 3, make: true, ok: same, start: c0, c: c, pic: pic(f, c0, { knob: true, frame: 'roc', nums: true, dot: false, mark: c, after: { c: c } }), text: st.t + ' The curve shows how it does with each rope. Put the rope where the ring is on the curve.', todo: 'Drag the rope, then check.', hints: ['Read the ring: how high is it, and how far to the right?', 'It finds ' + pct(m.sens) + '% of the ' + a + ' ill people. That is ' + m.tp + '.'], solution: ['The ring is at ' + pct(m.sens) + '% of the ill and ' + pct(m.fpr) + '% of the healthy.', 'From ' + c + ' up stand ' + m.tp + ' of ' + a + ' ill people and ' + m.fp + ' of ' + b + ' healthy ones.'] }; }
        var whys = {}; pts.forEach(function(p){ var q = measure(f, p.c); whys[p.n] = p.c < c ? (q.fpr > m.fpr + 1e-9 ? 'That point lies too far to the right. It calls ' + pct(q.fpr) + '% of the healthy positive' : 'That point lies too high. It finds ' + pct(q.sens) + '% of the ill') + ', so it belongs to a lower rope.' : (q.fpr < m.fpr - 1e-9 ? 'That point lies too far to the left. It calls ' + (q.fpr ? 'just ' + pct(q.fpr) + '%' : 'none') + ' of the healthy positive' : 'That point lies too low. It finds just ' + pct(q.sens) + '% of the ill') + ', so it belongs to a higher rope.'; });
        return { type: 'curve', topic: ROC, practice: '4', level: 'analyze', diff: 2, c: c, pic: pic(f, c, { frame: 'roc', nums: true, dot: false, pts: pts, after: { c: c } }), answer: pts.filter(function(p){ return p.c === c; })[0].n, text: st.t + ' The rope stands at ' + c + '. Which point on the curve belongs to it?', todo: 'Count on the floor, then look at the curve.', options: nm.map(function(n){ return { key: n, t: 'Point ' + n }; }), whys: whys, hints: ['Up on the curve: the share of ill people from ' + c + ' up. Across: the same share of healthy people.', m.tp + ' of ' + a + ' ill people and ' + m.fp + ' of ' + b + ' healthy ones.'], solution: ['Ill people from ' + c + ' up: ' + m.tp + ' of ' + a + ', or ' + pct(m.sens) + '%. That is how high the point is.', 'Healthy people from ' + c + ' up: ' + m.fp + ' of ' + b + ', or ' + pct(m.fpr) + '%. That is how far to the right.'] };
      }
    },
    ratio: function(r){
      for(;;){
        var st = r.pick(ST), a = r.pick([20, 25, 40, 50]), b = r.pick([20, 25, 40, 50]), f = crowd(r, a, b, 1.6, 4), c = int(r, 4, 7), m = measure(f, c), plus = r() < 0.55, key = plus ? m.lrp : m.lrn; if(m.fn < 2 || m.fp < 2 || m.tn < 2 || m.tp < 2 || key > 25 || Math.abs(key - 1) < 0.2) continue; var tol = near(key), xs = pct(m.sens), xp = pct(m.fpr);
        return { type: 'ratio', topic: ROC, practice: '2', level: 'apply', diff: 2, plus: plus, c: c, pic: pic(f, c, { heads: true }), key: key, tol: tol, text: st.t + ' With this rope, ' + m.tp + ' of ' + a + ' ill people and ' + m.fp + ' of ' + b + ' healthy people are positive. What is the ' + (plus ? 'positive' : 'negative') + ' likelihood ratio?', todo: plus ? 'How many times as common is a positive result among the ill?' : 'How common is a negative result among the ill, compared with the healthy?',
          slips: slips([{ v: plus ? m.lrn : m.lrp, w: plus ? 'That is the negative likelihood ratio. Compare the positive results.' : 'That is the positive likelihood ratio. Compare the negative results.' }, { v: 1 / key, w: 'Upside down. The ill people go on top.' }, { v: plus ? m.tp / m.fp : m.fn / m.tn, w: 'That compares numbers of people. Turn each into a share of its group first.' }, { v: plus ? m.sens / m.spec : (1 - m.sens) / m.fpr, w: plus ? 'You divided by the specificity. Divide by the share of healthy people who are positive.' : 'You divided by the share with a false alarm. Divide by the share of healthy people who are negative.' }], key, tol),
          hints: plus ? ['Share of ill people who are positive ÷ share of healthy people who are positive.', '(' + m.tp + ' ÷ ' + a + ') ÷ (' + m.fp + ' ÷ ' + b + ').'] : ['Share of ill people who are negative ÷ share of healthy people who are negative.', '(' + m.fn + ' ÷ ' + a + ') ÷ (' + m.tn + ' ÷ ' + b + ').'],
          solution: plus ? ['Positive among the ill: ' + xs + '%. Among the healthy: ' + xp + '%.', xs + ' ÷ ' + xp + ' = ' + f2(key) + '. A positive result is ' + f2(key) + ' times as common among the ill.'] : ['Negative among the ill: ' + pct(1 - m.sens) + '%. Among the healthy: ' + pct(m.spec) + '%.', pct(1 - m.sens) + ' ÷ ' + pct(m.spec) + ' = ' + f2(key) + '. The closer to 0, the more a negative result says.'] };
      }
    },
    after: function(r){
      for(;;){
        var st = r.pick(ST), q = r.pick([2, 3, 4]), c = int(r, 4, 7), m = measure(floor(q), c), p = r.pick([2, 5, 10, 20, 25, 30, 40, 50, 60]), pos = r() < 0.6, lr = r() < 0.5; if(m.fn < 2 || m.fp < 1 || m.fp > 25) continue;
        var L = pos ? m.lrp : m.lrn, sh = M.fixed(L, L < 1 ? 2 : 1), o = p / (100 - p), key = 100 * o * L / (1 + o * L), rough = 100 * o * +sh / (1 + o * +sh), x = come(p, q, c); if(Math.abs(rough - key) > 0.45 || Math.abs(key - p) < 1.5 || key < 0.4) continue; if(lr) key = rough; /* the key comes from the ratio the question gives, not from the unrounded one */ var se = pct(m.sens), sp = pct(m.spec), nm = pos ? 'positive' : 'negative';
        return { type: 'after', topic: lr ? ROC : PV, practice: '2', level: 'analyze', diff: 3, pct: true, lr: lr, pos: pos, p: p, c: c, pic: pic(floor(q, p, 100 - p), c, { frame: 'wait', q: q, p: p, blind: true, neg: !pos }), key: key, tol: 0.6, text: st.t + (lr ? ' The likelihood ratio of a ' + nm + ' result is ' + sh + '.' : ' Its sensitivity is ' + se + '% and its specificity ' + sp + '%.') + ' Of the people who come in, ' + p + '% are ill. One of them is ' + nm + '. How likely is it that this person is ill?', todo: 'In percent.',
          slips: slips([{ v: p * L, w: lr ? 'You multiplied the chance. A likelihood ratio multiplies odds. Turn ' + p + '% into odds first.' : 'You multiplied the chance by the likelihood ratio. It works on odds, not on chances.' }, { v: 100 * o * L, w: 'Those are the odds. Turn them back into a chance: odds ÷ (1 + odds).' }, { v: 100 * (pos ? m.sens : 1 - m.sens), w: 'That is the share of ill people who are ' + nm + '. You want the share of ' + nm + ' people who are ill.' }, { v: 100 - key, w: 'That is the chance that this person is healthy.' }, { v: pos ? 100 * m.spec : null, w: 'That is the specificity. It says nothing about how common the condition is.' }, { v: p, w: 'That was the chance before the test.' }], key, 0.6),
          hints: lr ? ['Odds before: ' + p + ' ÷ ' + (100 - p) + ' = ' + String(+o.toPrecision(3)) + '.', 'Multiply by ' + sh + ', then odds ÷ (1 + odds).'] : ['Picture 10,000 people: ' + n0(x.ill) + ' ill and ' + n0(x.well) + ' healthy.', n0(pos ? x.tp : x.fn) + ' of the ill and ' + n0(pos ? x.fp : x.tn) + ' of the healthy are ' + nm + '.'],
          solution: lr ? ['Odds before: ' + p + ' ÷ ' + (100 - p) + ' = ' + String(+o.toPrecision(3)) + '. Times ' + sh + ' is ' + String(+(o * +sh).toPrecision(3)) + '.', 'Back to a chance: ' + String(+(o * +sh).toPrecision(3)) + ' ÷ ' + String(+(1 + o * +sh).toPrecision(3)) + ', about ' + pct(key / 100) + '%.', 'The result moved the chance from ' + p + '% to about ' + pct(key / 100) + '%.'] : ['Of 10,000 people, ' + n0(x.ill) + ' are ill. ' + n0(pos ? x.tp : x.fn) + ' of them are ' + nm + '.', 'Of the ' + n0(x.well) + ' healthy, ' + n0(pos ? x.fp : x.tn) + ' are ' + nm + '.', n0(pos ? x.tp : x.fn) + ' ÷ ' + n0(pos ? x.pos : x.neg) + ' = ' + pct(key / 100) + '%.'] };
      }
    },
    who: function(r){
      for(;;){
        var st = r.pick(ST), q = r.pick([2, 3, 4]), c = int(r, 4, 7), up = r() < 0.5, lo = r.pick([1, 2, 5]), hi = r.pick([20, 30, 40]), p = up ? lo : hi, p1 = up ? hi : lo, m = measure(floor(q), c), k = r.pick(['sens', 'spec', 'ppv', 'npv', 'ppv', 'npv', 'lrp', 'falseShare']); if(m.fn < 2 || m.fp < 1 || m.fp > 25) continue;
        var A = come(p, q, c), B = come(p1, q, c), val = function(x){ return k === 'lrp' ? m.lrp : k === 'falseShare' ? 1 - x.ppv : x[k]; }, v0 = val(A), v1 = val(B), ask = { sens: 'the share of ill people who are found', spec: 'the share of healthy people who are cleared', ppv: 'the share of positive results that are right', npv: 'the share of negative results that are right', lrp: 'the positive likelihood ratio', falseShare: 'the share of positive results that are false alarms' }[k], ans = Math.abs(v0 - v1) < 1e-9 ? 'same' : v1 > v0 ? 'up' : 'down', fixed = ans === 'same';
        return { type: 'who', topic: PV, practice: '6', level: 'analyze', diff: 2, what: k, p: p, p1: p1, pic: pic(floor(q, p, 100 - p), c, { frame: 'wait', q: q, p: p, heads: true, neg: k === 'npv', after: { p: p1 } }), answer: ans, text: st.t + ' A clinic where ' + p + '% of the people have ' + st.it + ' uses it. Then a clinic where ' + p1 + '% have it takes over the same test and the same cutoff. What happens to ' + ask + '?', todo: 'The picture shows the first clinic.', options: [{ key: 'up', t: 'It goes up' }, { key: 'same', t: 'It stays the same' }, { key: 'down', t: 'It goes down' }],
          whys: { up: fixed ? 'This looks within one group only. Does it matter how large the other group is?' : 'Think of 100 ' + (k === 'npv' ? 'negative' : 'positive') + ' results. Are there more ill people among them now, or fewer?', down: fixed ? 'This looks within one group only. Does it matter how large the other group is?' : 'Think of 100 ' + (k === 'npv' ? 'negative' : 'positive') + ' results. Are there more ill people among them now, or fewer?', same: 'Test and cutoff are the same, but the mix of people is not. This number looks at ill and healthy people together.' },
          hints: ['Does the number look within one group, or at both groups together?', 'In 10,000 people: ' + n0(A.ill) + ' ill before, ' + n0(B.ill) + ' ill after.'], solution: fixed ? [k === 'lrp' ? 'It is built from the shares within the ill and within the healthy. Neither changes with the mix.' : 'It looks at ' + (k === 'sens' ? 'ill' : 'healthy') + ' people only, so the mix does not matter.', (k === 'lrp' ? 'It stays ' + f2(v0) : 'It stays ' + pct(v0) + '%') + ' in both clinics. In real life it can drift a little, since some clinics see people who are more ill.'] : ['First clinic: ' + (k === 'npv' ? n0(A.tn) + ' of ' + n0(A.neg) + ' negative' : n0(k === 'ppv' ? A.tp : A.fp) + ' of ' + n0(A.pos) + ' positive') + ' results, or ' + pct(v0) + '%.', 'Second clinic: ' + (k === 'npv' ? n0(B.tn) + ' of ' + n0(B.neg) : n0(k === 'ppv' ? B.tp : B.fp) + ' of ' + n0(B.pos)) + ', or ' + pct(v1) + '%.'] };
      }
    },
    pairs: function(r){
      for(;;){
        var st = r.pick(ST), a = int(r, 2, 5), b = int(r, 2, 5), f = crowd(r, a, b, 1.5, 3.6), A = area(f), n = a * b, won = 0, tie = 0; f.ill.forEach(function(x){ f.well.forEach(function(y){ if(x > y) won++; else if(x === y) tie++; }); }); if(A > 0.97 || A < 0.5 || n < 6) continue;
        if(r() < 0.3){ var g = crowd(r, 40, 40, 1.5, 4), ar = area(g), t = f2(ar); if(ar > 0.97 || ar < 0.6) continue; var h = String(Math.round(100 * +t));
          return { type: 'pairs', topic: ROC, practice: '5', level: 'analyze', diff: 2, say: true, area: ar, pic: pic(g, 5, { frame: 'roc', dot: true }), answer: 'pair', text: st.t + ' The area under its ROC curve is ' + t + '. What does that say?', todo: 'Choose the sentence that is right.', options: shuf(r, [{ key: 'pair', t: 'In ' + h + ' of 100 pairs of an ill and a healthy person, the ill one scores higher' }, { key: 'acc', t: 'The test is right for ' + h + ' of 100 people' }, { key: 'sens', t: 'The test finds ' + h + ' of 100 ill people' }, { key: 'ppv', t: 'Of 100 people with a positive result, ' + h + ' are ill' }]),
            whys: { acc: 'How many are right depends on where the rope stands. The area belongs to all ropes at once.', sens: 'That is the sensitivity, and it changes with the rope. The area belongs to all ropes at once.', ppv: 'That depends on the rope and on how many ill people come in. The area depends on neither.' }, hints: ['The area does not change when the rope moves.', 'It compares two people, one from each group.'], solution: ['The area is the chance that a random ill person scores higher than a random healthy one. Ties count as half.', 'It does not say where to put the rope.'] }; }
        var tol = 0.0075; return { type: 'pairs', topic: ROC, practice: '2', level: 'analyze', diff: 3, pic: pic(f, 5, { nums: true }), key: A, tol: tol, text: 'The ill people score ' + list(f.ill) + '. The healthy ones score ' + list(f.well) + '. What is the area under the ROC curve?', todo: 'Compare every ill person with every healthy one. A tie counts as half.',
          slips: slips([{ v: 1 - A, w: 'That is the share of pairs in which the healthy one scores higher.' }, { v: tie ? won / n : null, w: 'You left out the ties. Each counts as half.' }, { v: tie ? (won + tie) / n : null, w: 'You counted ties as full wins. Each counts as half.' }, { v: won + tie / 2, w: 'That is the number of pairs. What share of ' + n + ' pairs is it?' }], A, tol),
          hints: ['There are ' + a + ' × ' + b + ' = ' + n + ' pairs.', 'Take each ill person in turn and count the healthy ones with a lower score.'], solution: ['Pairs: ' + a + ' × ' + b + ' = ' + n + '.', 'The ill one scores higher in ' + won + (tie ? ', and ' + tie + (tie === 1 ? ' is a tie' : ' are ties') : '') + '.', (tie ? '(' + won + ' + ' + tie / 2 + ')' : won) + ' ÷ ' + n + ' = ' + f2(A) + '.'] };
      }
    }
  };
  function list(L){ return L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
  /* a why says what is wrong with a choice, so the right one never carries one */
  function clean(p){ if(!p.options || !p.whys) return p; var w = {}; Object.keys(p.whys).forEach(function(k){ if(k !== p.answer) w[k] = p.whys[k]; }); p.whys = w; return p; }
  function generate(r, type){ return clean(GEN[type || r.pick(['read', 'set', 'set', 'way', 'curve', 'ratio', 'after', 'after', 'who', 'pairs'])](r)); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var q = /(\d*[.,]?\d+)\s*(?:\/|÷|:|to|of|in)\s*(\d*[.,]?\d+)/.exec(s); if(q){ var d = parseFloat(q[2].replace(',', '.')); return d ? parseFloat(q[1].replace(',', '.')) / d : NaN; } var m = /\d*[.,]?\d+/.exec(s); return m ? parseFloat(m[0].replace(',', '.')) : NaN; }
  function check(p, x){
    if(p.options){ if(!x) return { ok: false, blank: true, why: ['Choose an answer first.'] }; return x === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[x] || 'Look again.'] }; }
    if(p.make){
      if(x === p.start) return { ok: false, blank: true, why: ['Move the rope first.'] }; if(p.ok.indexOf(x) >= 0) return { ok: true, why: [] }; var m = measure(p.pic, x), k = measure(p.pic, p.ok[0]);
      if(p.type === 'curve') return { ok: false, why: [x < p.ok[0] ? 'Too low. From ' + x + ' up stand ' + pct(m.sens) + '% of the ill and ' + pct(m.fpr) + '% of the healthy, and the ring is ' + (k.fpr < m.fpr - 1e-9 ? 'farther to the left.' : 'lower.') : 'Too high. From ' + x + ' up stand ' + pct(m.sens) + '% of the ill and ' + pct(m.fpr) + '% of the healthy, and the ring is ' + (k.sens > m.sens + 1e-9 ? 'higher.' : 'farther to the right.')] };
      if(p.goal === 'find') return { ok: false, why: [m.sens < p.T / 100 - 1e-9 ? 'That finds ' + m.tp + ' of ' + m.a + ' ill people, or ' + pct(m.sens) + '%. It has to be ' + p.T + '%.' : 'That finds enough. But a higher rope does too, with fewer false alarms.'] };
      if(p.goal === 'clear') return { ok: false, why: [m.spec < p.T / 100 - 1e-9 ? 'That clears ' + m.tn + ' of ' + m.b + ' healthy people, or ' + pct(m.spec) + '%. It has to be ' + p.T + '%.' : 'That clears enough. But a lower rope does too, and it misses fewer.'] };
      if(p.goal === 'sum') return { ok: false, why: ['That makes ' + m.fn + ' + ' + m.fp + ' = ' + (m.fn + m.fp) + ' mistakes. ' + (k.fn + k.fp) + ' is possible.'] };
      var h = function(q){ return p.miss ? p.w * q.fn + q.fp : q.fn + p.w * q.fp; }; return { ok: false, why: ['The harm here is ' + (p.miss ? p.w + ' × ' + m.fn + ' + ' + m.fp : m.fn + ' + ' + p.w + ' × ' + m.fp) + ' = ' + h(m) + '. It can be smaller.'] };
    }
    var v = readNum(x); if(v === null) return { ok: false, blank: true, why: ['Type a number first.'] }; if(isNaN(v)) return { ok: false, why: ['Type a number, like ' + (p.pct ? '35.' : '1.75.')] };
    if(p.pct && !/%|percent/.test(x) && (/[\/÷]/.test(x) || v < 1 && p.key > 1)) v *= 100; if(p.type === 'pairs' && (/%|percent/.test(x) || v > 40 && v <= 100)) v /= 100;
    if(Math.abs(v - p.key) <= p.tol + 1e-9) return { ok: true, why: [] }; var s = p.slips.filter(function(q){ return Math.abs(q.v - v) <= p.tol + 1e-9; })[0]; if(s) return { ok: false, why: [s.w] };
    return { ok: false, why: [{ read: p.ask === 'sens' ? 'Ill people from ' + p.c + ' up, divided by all ill people.' : 'Healthy people below ' + p.c + ', divided by all healthy people.', ratio: p.plus ? 'Share of the ill who are positive ÷ share of the healthy who are positive.' : 'Share of the ill who are negative ÷ share of the healthy who are negative.', after: p.lr ? 'Chance to odds, times the ratio, and back to a chance.' : 'Count 10,000 people. How many are ' + (p.pos ? 'positive' : 'negative') + ', and how many of those are ill?', pairs: 'Pairs won by the ill person, plus half of the ties, divided by all pairs.' }[p.type]] };
  }
  M.cutoffLab = { N: N, TOP: TOP, ALL: ALL, NAMES: NAMES, GAP: GAP, SETS: SETS, TYPES: TYPES, ST: ST, WAY: WAY, floor: floor, measure: measure, roc: roc, area: area, best: best, youden: youden, lowest: lowest, highest: highest, come: come, sayRope: sayRope, sayTest: sayTest, sayCome: sayCome, n0: n0, pct: pct, f2: f2, inHundred: inHundred, generate: generate, check: check, readNum: readNum };
})(typeof window !== 'undefined' ? window : globalThis);
