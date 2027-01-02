/* Growth Curve Lab model: MbiMath.growthCurveLab (docs/tools-v2-growth-curve-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/microbiology-tool-checks/growth-curve-lab.mjs) and the
   test run this code. Symbols as in the notes: N0, N, n (doublings), t, g (generation time).

   One closed flask of a harmless laboratory strain of E. coli, in cells per mL and hours, stepped every 0.01 h:
     births  = u L,  u = (ln 2 / g) x ready(t) x food / (KS + food)      every new cell uses one cell's worth of food
     deaths  = 0 until the cells have starved for HOLD hours, then KD L; dead cells stay whole
     drug    'stop':  u = 0.   'burst': u = 0 and cells burst at twice the rate they would have grown (no growth, no
             effect).   'kill': u = 0 and every cell, growing or not, dies at KILL; dead cells stay whole
   Parameters and their sources are in the brief.

     culture({ g, food, lag, N0, drug: { type, at } | null })  -> c (cached); g in minutes, food as a share of full broth
     at(c, t) -> { L live, W whole cells (living and dead), food 0..1 of full broth, act 0..1, burst 0..1 }
     phase(c, t) -> 'lag' | 'log' | 'stationary' | 'death' | 'waits' | 'stopped' | 'falling' | 'noeffect'
     measure(N0, N, t) -> { fold, n, g (minutes) }     straight(c, a, b): both times on the straight part
     cloud(W) -> 0..1, how much of the lined card behind the flask is hidden
     sci(x) (html), sciT(x) (text), sciSay(x) (spoken), generate(r, type), grade(p, answer) */
(function(G){
  'use strict';
  var M = G.MbiMath, C = G.MbiCalc;
  if(!M || !C) return;
  var END = 30, DT = 0.01, STEPS = Math.round(END / DT), LN2 = Math.LN2;
  var N0 = 1e5, TOP = 2e9, KS = 5e5, HOLD = 8, KD = 0.23, KILL = Math.LN10, LAG = 2, SEEN = 1e7;
  function on(x, w){ return 1 / (1 + Math.exp(-x / w)); }
  function ev(fn, args){ return C.evaluate({ fn: fn, args: args }); }

  var cache = {}, keys = [];
  function culture(o){
    var q = { g: o.g, food: o.food == null ? 1 : o.food, lag: o.lag == null ? LAG : o.lag, N0: o.N0 || N0, drug: o.drug || null }, key = JSON.stringify(q);
    if(cache[key]) return cache[key];
    var L = new Float64Array(STEPS + 1), W = new Float64Array(STEPS + 1), R = new Float64Array(STEPS + 1), A = new Float64Array(STEPS + 1), B = new Float64Array(STEPS + 1);
    var l = q.N0, d = 0, r = TOP * q.food, um = LN2 / (q.g / 60), starved = 0, burst = 0, i, stat = null, death = null, dr = q.drug;
    for(i = 0; i <= STEPS; i++){
      var t = i * DT, ready = on(t - q.lag, 0.06), f = r / (KS + r), s = dr ? on(t - dr.at - 0.12, 0.03) : 0, can = um * ready * f, u = can * (1 - s);
      L[i] = l; W[i] = l + d; R[i] = r; A[i] = u / um; B[i] = burst;
      if(stat == null && t > q.lag && f < 0.5) stat = t;
      if(death == null && starved >= HOLD) death = t;
      var born = Math.min(l * (Math.exp(u * DT) - 1), r),
        die = l * (1 - Math.exp(-(KD * on(starved - HOLD, 0.2) + (dr && dr.type === 'kill' ? KILL * s : 0)) * DT)),
        pop = dr && dr.type === 'burst' ? l * (1 - Math.exp(-2 * can * s * DT)) : 0;
      l += born - die - pop; d += die; r -= born; burst += pop; starved += ready * (1 - f) * DT;
    }
    var c = { o: q, L: L, W: W, R: R, A: A, B: B, stat: stat, death: death };
    cache[key] = c; keys.push(key); if(keys.length > 400) delete cache[keys.shift()];
    return c;
  }
  function read(a, t, geo){
    var x = Math.max(0, Math.min(STEPS, t / DT)), i = Math.min(STEPS - 1, Math.floor(x)), k = x - i;
    return geo && a[i] > 0 && a[i + 1] > 0 ? Math.exp(Math.log(a[i]) * (1 - k) + Math.log(a[i + 1]) * k) : a[i] * (1 - k) + a[i + 1] * k;
  }
  function at(c, t){
    var L = read(c.L, t, true), W = read(c.W, t, true), b = read(c.B, t);
    return { L: L, W: W, food: read(c.R, t) / TOP, act: read(c.A, t), burst: b > 0 ? b / (b + W) : 0 };
  }
  function phase(c, t){
    var o = c.o, d = o.drug;
    if(d && t >= d.at){
      if(d.type === 'kill') return 'falling';
      if(t < o.lag) return d.type === 'stop' ? 'stopped' : 'waits';
      if(c.stat != null && t >= c.stat) return c.death != null && t >= c.death ? 'death' : 'noeffect';
      return d.type === 'stop' ? 'stopped' : 'falling';
    }
    if(t < o.lag) return 'lag';
    if(c.stat == null || t < c.stat) return 'log';
    return c.death == null || t < c.death ? 'stationary' : 'death';
  }
  function measure(a, b, t){ var n = ev('generations', [a, b]); return { fold: b / a, n: n, g: t * 60 / n }; }
  function straight(c, a, b){
    var lo = Math.min(a, b), hi = Math.max(a, b); if(hi - lo < 0.05) return false;
    var m = measure(at(c, lo).L, at(c, hi).L, hi - lo);
    return lo >= c.o.lag - 0.05 && (c.stat == null || hi <= c.stat + 0.05) && Math.abs(m.g / c.o.g - 1) < 0.04;
  }
  /* Light through about 5 cm of culture; an optical density of 1 (1 cm) is about 8 x 10^8 E. coli cells per mL
     (Agilent's calculator; BioNumbers 104831 measured 7 x 10^8 in LB). */
  function cloud(W){ return 1 - Math.pow(10, -W * 5 / 8e8); }

  /* ---- words */
  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function parts(x){ var e = Math.floor(Math.log10(x) + 1e-9), m = Math.round(x / Math.pow(10, e) * 10) / 10; if(m >= 10){ m = 1; e++; } return [m.toFixed(1), e]; }
  function sup(e){ return String(e).split('').map(function(d){ return SUP[+d]; }).join(''); }
  function sci(x){ var p = parts(x); return p[0] + ' × 10<sup>' + p[1] + '</sup>'; }
  function sciT(x){ var p = parts(x); return p[0] + ' × 10' + sup(p[1]); }
  function sciSay(x){ var p = parts(x); return p[0] + ' times 10 to the ' + p[1]; }
  function num(x, d){ return String(+x.toFixed(d == null ? 1 : d)); }
  function hrs(h){ return num(h, 2) + (h === 1 ? ' hour' : ' hours'); }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---- problems */
  var TYPES = [
    { value: 'measure', label: 'Measure g on a curve' },
    { value: 'count', label: 'How many cells later' },
    { value: 'lag', label: 'Find the end of the lag' },
    { value: 'phase', label: 'What the cells are doing' },
    { value: 'change', label: 'What changed' }
  ];
  function base(type, topic, practice, level){ return { type: type, topic: topic, practice: practice, level: level }; }

  function genMeasure(r){
    var q = base('measure', 'generation-time', '4', 'analyze'), g = r.pick([20, 24, 30, 36, 40, 45, 50, 60]), lag = r.pick([1, 1.5, 2, 2.5, 3, 4]), N = r.pick([2e4, 5e4, 1e5, 2e5, 5e5]);
    q.cult = { g: g, lag: lag, N0: N, food: r.pick([0.25, 1]) }; q.key = g; q.unit = 'min'; q.T = 24; q.lo = 4;
    q.text = 'What is the generation time of this culture, in minutes?';
    q.todo = 'Drag A and B onto the part of the curve that you may use. Each shows its time and count.';
    var c = culture(q.cult), a = Math.ceil((lag + 0.5) * 2) / 2, b = Math.floor((c.stat - 0.5) * 2) / 2, na = at(c, a).L, nb = at(c, b).L, m = measure(na, nb, b - a), f = com(M.sig(nb / na, 3));
    q.show = [a, b];
    q.hints = ['A generation time comes from log phase, where the line is straight.', 'Divide the two counts to get the fold increase. Then n = log(N / N₀) / log 2, and g = t / n.'];
    q.solution = ['<b>Pick two points on the straight part:</b> for example ' + num(a) + ' h and ' + num(b) + ' h.', '<b>Fold increase:</b> ' + sci(nb) + ' / ' + sci(na) + ' is about ' + f + '.', '<b>Doublings:</b> n = log ' + f + ' / log 2 = ' + num(m.n, 1) + '.', '<b>Divide the time:</b> ' + num((b - a) * 60) + ' minutes / ' + num(m.n, 1) + ' is about ' + g + ' minutes.'];
    return q;
  }
  function genCount(r){
    var q = base('count', 'generation-time', '4', 'apply'), g = r.pick([20, 30, 40, 60, 90]), n = r.int(3, 9), a = r.pick([1, 1.5, 2, 3, 4, 5, 6, 8]) * Math.pow(10, r.pick([3, 4, 5])), t = g * n / 60;
    q.n = n; q.g = g; q.t = t; q.a = a; q.key = ev('grow', [a, g * n, g]); q.unit = ''; q.lo = 2; q.T = Math.max(4, Math.ceil(t * 1.25));
    q.cult = { g: g, lag: -1, N0: a, food: 1 };
    q.text = 'A culture in log phase has ' + com(a) + ' cells per mL. Its generation time is ' + g + ' minutes. How many cells per mL are there after ' + (t % 0.5 ? com(g * n) + ' minutes' : hrs(t)) + '?';
    q.todo = 'Growth stays steady the whole time. You can type 3.2e6 or 3.2 × 10^6.';
    q.hints = ['Count the doublings first: n = t / g.', 'n = ' + g * n + ' / ' + g + ' = ' + n + '. Then N = N₀ × 2 to the power n.'];
    q.solution = ['<b>Doublings:</b> ' + g * n + ' minutes / ' + g + ' minutes = ' + n + '.', '<b>Fold increase:</b> 2<sup>' + n + '</sup> = ' + Math.pow(2, n) + '.', '<b>Multiply:</b> ' + com(a) + ' × ' + Math.pow(2, n) + ' = ' + com(q.key) + ' cells per mL.'];
    return q;
  }
  function genLag(r){
    var q = base('lag', 'growth-curve', '5', 'analyze'), g = r.pick([20, 30, 60]), lag = r.pick([1, 1.5, 2, 2.5, 3, 3.5, 4]), a = r.pick([1000, 2000, 3000, 4000, 5000]), per = 60 / g, end = Math.ceil(lag) + 3, i, pts = [];
    for(i = 0; i <= end; i++) pts.push([i, i <= lag ? a : M.sig(ev('grow', [a, (i - lag) * 60, g]), 2)]);
    q.cult = { g: g, lag: lag, N0: a, food: 1 }; q.pts = pts; q.key = lag; q.unit = 'h'; q.lo = 2; q.T = end + 1; q.per = per; q.fold = Math.pow(2, per);
    var L = pts[end], d = Math.round((end - lag) * per * 10) / 10;
    q.text = 'The dots are counts of one culture, one each hour. When did the lag end, in hours?';
    q.todo = 'It can end on a dot or between two. Half hours are possible.';
    q.hints = ['The last counts all rise by the same factor each hour. How many doublings an hour is that?', 'Start from the last dot and go back, one doubling at a time, until you reach the starting count.'];
    q.solution = ['<b>The steady part:</b> the last counts rise about ' + q.fold + ' times each hour, so there ' + (per === 1 ? 'is 1 doubling' : 'are ' + per + ' doublings') + ' an hour.', '<b>Doublings since the start:</b> from ' + com(a) + ' to ' + com(L[1]) + ' is about ' + d + (d === 1 ? ' doubling.' : ' doublings.'), '<b>Go backward:</b> they took ' + num(d / per) + ' h. ' + end + ' − ' + num(d / per) + ' = ' + num(lag) + ', so the lag ended at about ' + num(lag) + ' h.'];
    return q;
  }
  var PH = {
    lag: { t: 'They make enzymes and grow in size, but do not divide yet', no: 'In lag phase the line is low and flat, before any rise.' },
    log: { t: 'Every cell doubles at the same steady rate', no: 'Steady doubling makes a straight line that climbs on this scale.' },
    stationary: { t: 'Few divide, and about as many die', no: 'In stationary phase the line is flat at the top.' },
    death: { t: 'More cells die than form', no: 'When more cells die than form, the line falls.' }
  };
  function genPhase(r){
    var q = base('phase', 'growth-curve', '5', 'apply'), g = r.pick([20, 30, 40]), lag = r.pick([2, 3, 4]), food = r.pick([0.0625, 0.25, 1]), c, w = r.pick(['lag', 'log', 'stationary', 'death']);
    q.cult = { g: g, lag: lag, food: food }; c = culture(q.cult); q.T = END; q.lo = 4;
    var se = { lag: [0, lag], log: [lag, c.stat], stationary: [c.stat, c.death], death: [c.death, END] }[w];
    q.mark = Math.round((se[0] + (se[1] - se[0]) * r.pick([0.35, 0.5, 0.65])) * 10) / 10; q.answer = w;
    q.options = M.shuffle(r, ['lag', 'log', 'stationary', 'death']).map(function(k){ return { id: k, t: PH[k].t, ok: k === w, why: PH[k].no }; });
    q.text = 'What are most of the living cells doing at the marker?'; q.todo = 'Read the slope of the line at the marker, and what came before it.';
    q.hints = ['Is the line at the marker rising, flat or falling?', w === 'lag' || w === 'stationary' ? 'There are two flat parts. One is low and early, the other is high and late.' : 'This is a log scale. A straight slope means the same factor each hour.'];
    q.solution = [{ lag: '<b>The line is flat, low and early:</b> the count has not risen yet.', log: '<b>The line climbs and is straight:</b> the count grows by the same factor each hour.', stationary: '<b>The line is flat, high and late:</b> the count has stopped rising.', death: '<b>The line falls:</b> the number of living cells goes down.' }[w],
      '<b>So this is ' + w + ' phase.</b> ' + { lag: 'The cells adjust to the new broth: they make enzymes, copy DNA and grow.', log: 'Food is plentiful, and the cells grow at the fastest rate these conditions allow.', stationary: 'The food is gone. New cells and dead cells about balance.', death: 'The cells have had no food for hours. Some can still last for a long time.' }[w],
      '<b>Look at the close up:</b> it now shows the cells at ' + num(q.mark) + ' h.'];
    return q;
  }
  /* What changed: a first flask (gray) and a second one with one thing changed. */
  var CH = {
    fast: ['Each doubling takes less time', 'A shorter generation time makes the climb steeper. The lag and the top stay the same.'],
    slow: ['Each doubling takes more time', 'A longer generation time makes the climb less steep. The lag and the top stay the same.'],
    rich: ['The broth has 4 times as much food', 'More food does not change the climb. The line goes on longer, to a higher top.'],
    poor: ['The broth has a quarter of the food', 'Less food does not change the climb. The line levels off sooner, at a lower top.'],
    late: ['The lag is longer', 'A longer lag slides the climb to the right. Its slope and the top stay the same.'],
    early: ['The lag is shorter', 'A shorter lag slides the climb to the left. Its slope and the top stay the same.'],
    stop: ['A drug that stops growth is added in log phase', 'When a drug only stops growth, the line turns flat at the count it had reached.'],
    kill: ['A drug that kills the cells is added in log phase', 'When a drug kills the cells, the line turns down.']
  };
  var SEE = {
    fast: ['the lag is the same', 'the climb is steeper', 'the top is the same'], slow: ['the lag is the same', 'the climb is less steep', 'the top is the same'],
    rich: ['the lag is the same', 'the climb has the same slope', 'the top is 4 times higher'], poor: ['the lag is the same', 'the climb has the same slope', 'the top is 4 times lower'],
    late: ['the lag is longer', 'the climb has the same slope', 'the top is the same'], early: ['the lag is shorter', 'the climb has the same slope', 'the top is the same'],
    stop: ['the lag is the same', 'the climb starts the same', 'the line turns flat below the first flask’s top'], kill: ['the lag is the same', 'the climb starts the same', 'the line turns down']
  };
  function genChange(r){
    var q = base('change', 'growth-curve', '6', 'analyze'), pairs = [['fast', 'slow'], ['rich', 'poor'], ['late', 'early'], ['stop', 'kill']], k = r.int(0, 3), ans = r.pick(pairs[k]), g = r.pick([30, 32, 34, 36, 38, 40]), one = { g: g, lag: 3, food: 0.25 }, two = { g: g, lag: 3, food: 0.25 };
    if(ans === 'fast') two.g = r.pick([18, 20]);
    if(ans === 'slow') two.g = r.pick([60, 70]);
    if(ans === 'rich') two.food = 1;
    if(ans === 'poor') two.food = 0.0625;
    if(ans === 'late') two.lag = r.pick([6, 7]);
    if(ans === 'early') two.lag = 0.5;
    if(k === 3) two.drug = { type: ans, at: r.pick([4.5, 5, 5.5, 6]) };
    var ids = [ans]; if(k === 3) ids.push(ans === 'stop' ? 'kill' : 'stop');
    M.shuffle(r, [0, 1, 2, 3].filter(function(x){ return x !== k; })).forEach(function(x){ if(ids.length < 4) ids.push(r.pick(pairs[x])); });
    q.cult = two; q.first = one; q.answer = ans; q.T = 24; q.lo = ans === 'kill' ? 2 : 4;
    q.options = M.shuffle(r, ids).map(function(i){ return { id: i, t: CH[i][0], ok: i === ans, why: CH[i][1] }; });
    q.text = 'The second flask differs from the first in one way. Which one?'; q.todo = 'Compare the lag, the slope of the climb and where the line ends up.';
    var s = SEE[ans];
    q.hints = ['Check three things in order: where the climb starts, how steep it is, and where it ends.', 'Here ' + s[0] + ', and ' + s[1] + '.'];
    q.solution = ['<b>Start:</b> ' + s[0] + '.', '<b>Slope:</b> ' + s[1] + '.', '<b>End:</b> ' + s[2] + '.', '<b>So:</b> ' + CH[ans][0].charAt(0).toLowerCase() + CH[ans][0].slice(1) + '.'];
    return q;
  }
  var GEN = { measure: genMeasure, count: genCount, lag: genLag, phase: genPhase, change: genChange };
  function generate(r, type){ return GEN[GEN[type] ? type : r.pick(TYPES).value](r); }

  function near(x, y, rel, abs){ return Math.abs(x - y) <= Math.max(Math.abs(y) * (rel || 0), abs || 0); }
  function no(t){ return { ok: false, why: [t] }; }
  /* answer: an option id, or { v, unit?, A?, B? } (A, B: the student's two times, in hours). blank: a nudge, not a miss. */
  function grade(p, a){
    if(p.options){ var o = p.options.filter(function(x){ return x.id === a; })[0]; return o ? { ok: o.ok, why: [o.why] } : { blank: true, why: ['Pick an answer.'] }; }
    var v = a && a.v, u = String(a && a.unit || '').toLowerCase().replace(/[^a-z]/g, '');
    if(v == null || !isFinite(v)) return { blank: true, why: ['Type a number.'] };
    if(p.type === 'measure'){
      if(/^h/.test(u)) v *= 60;
      if(near(v, p.key, 0.05)) return { ok: true, why: [] };
      if(!u && near(v * 60, p.key, 0.06)) return { blank: true, why: ['That is right in hours. Give it in minutes.'] };
      var c = culture(p.cult), A = Math.min(a.A, a.B), B = Math.max(a.A, a.B);
      if(isFinite(A) && B - A > 0.05){
        var m = measure(at(c, A).L, at(c, B).L, B - A), off = !straight(c, A, B);
        if(off && near(v, m.g, 0.06)) return no('That fits your two points, but they are not both on the straight part. ' + (A < p.cult.lag ? 'The lag counts as time without doubling.' : 'Growth had already ended before the later point.'));
        if(near(v, (B - A) * 60 / m.fold, 0.05)) return no('You divided the time by the fold increase. Divide by the number of doublings.');
        if(near(v, m.n, 0.05)) return no('That is the number of doublings. Divide the time by it.');
        if(off) return no('Move A and B first. Both must sit on the straight, climbing part.');
      }
      return no('Not yet. Divide the counts, find how many doublings that is, then divide the time by it.');
    }
    if(p.type === 'count'){
      if(near(v, p.key, 0.03)) return { ok: true, why: [] };
      if(near(v, Math.pow(2, p.n), 0.01)) return no('That is the fold increase. Multiply it by the starting count.');
      if(near(v, p.a * p.n, 0.01) || near(v, p.a * 2 * p.n, 0.01)) return no('Doublings multiply, they do not add up. Double ' + p.n + ' times: 2, 4, 8 and so on.');
      if(near(v, p.key * 2, 0.02) || near(v, p.key / 2, 0.02)) return no('You are one doubling off. Count them again: ' + p.g * p.n + ' minutes / ' + p.g + ' minutes.');
      return no('Not yet. First find how many times the culture doubles in that time.');
    }
    if(/^m/.test(u)) v /= 60;
    if(near(v, p.key, 0, 0.26)) return { ok: true, why: [] };
    if(v > p.key) return no('Too late. By then the count had already begun to rise.');
    return no('Too early. Doubling at this rate from then on would give more cells than the last dot shows.');
  }

  M.register('growthCurveLab', { END: END, N0: N0, TOP: TOP, LAG: LAG, HOLD: HOLD, KD: KD, KILL: KILL, KS: KS, SEEN: SEEN, TYPES: TYPES, PH: PH, CH: CH,
    culture: culture, at: at, phase: phase, measure: measure, straight: straight, cloud: cloud, sci: sci, sciT: sciT, sciSay: sciSay, num: num, com: com, generate: generate, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
