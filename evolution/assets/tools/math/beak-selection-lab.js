/* Beak Selection Lab model: EvoMath.beakSelectionLab (docs/tools-v2-beak-selection-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/evolution-tool-checks/beak-selection-lab.mjs) and the test run
   this code.

   A flock is { column: birds }, whole columns of 0.4 mm around 9.4 mm, so every mean can be checked by counting the drawn birds.
     flock()                 50 birds: mean 9.40 mm, SD 0.80 (Boag and Grant 1981: 9.42 mm, variance 0.68)
     chance(col, s)          a bird's chance to live. s = -5 (only small seeds left) to 5 (only large ones). Its beak never changes.
     season(f, s)            { col: [lived, ...] } per bird, plus counts, means and S
     young(before, mean)     50 grown young around that mean (the same spread)
     year(f, s, h)           the whole year: survivors, S, R = h x S, young
     chain(y, short)         the cause line; generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.EvoMath;
  if(!M) return;
  var MID = 9.4, STEP = 0.4, SD = 0.8, SIZE = 50, SMAX = 5, LO = -11, HI = 11, GENS = 6;
  var HS = [0, 0.25, 0.5, 0.75, 1], HWORD = ['not at all', 'weakly', 'about half', 'strongly', 'fully'];
  function mm(c){ return MID + STEP * c; }
  function flock(shift){ var f = {}, n = [10, 8, 6, 4, 2]; for(var i = -4; i <= 4; i++) f[i + (shift || 0)] = n[Math.abs(i)]; return f; }
  function cols(f){ return Object.keys(f).map(Number).filter(function(c){ return f[c] > 0; }).sort(function(a, b){ return a - b; }); }
  function count(f){ return cols(f).reduce(function(a, c){ return a + f[c]; }, 0); }
  function mean(f){ var n = count(f); return n ? cols(f).reduce(function(a, c){ return a + f[c] * mm(c); }, 0) / n : null; }
  function chance(col, s){ var a = Math.abs(s) / SMAX, x = 1.1 - 3.3 * a + (s / SMAX) * (col * STEP / SD); return 1 / (1 + Math.exp(-x)); }
  // the birds of one column, dealt their luck once: bird j lives when its chance beats its luck, so the same season always gives the same survivors
  function luck(col, j, n){ var k = n > 2 ? (n % 3 ? 3 : 2) : 1; while(gcd(k, n) > 1) k++; return ((j * k + (((col % n) + n) % n)) % n + 0.5) / n; }
  function gcd(a, b){ return b ? gcd(b, a % b) : a; }
  function season(f, s){
    var live = {}, left = {};
    cols(f).forEach(function(c){ var p = chance(c, s), a = []; for(var j = 0; j < f[c]; j++) a.push(p > luck(c, j, f[c])); live[c] = a; left[c] = a.filter(Boolean).length; });
    if(!count(left)){ var best = cols(f).sort(function(a, b){ return chance(b, s) - chance(a, s); })[0]; live[best][0] = true; left[best] = 1; }
    var m0 = mean(f), m1 = mean(left);
    return { live: live, left: left, n0: count(f), n1: count(left), m0: m0, m1: m1, S: m1 - m0 };
  }
  // the inverse of the normal curve (Acklam), to deal 50 young around a mean
  function probit(p){
    var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], q, r;
    if(p < 0.02425){ q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if(p > 0.97575) return -probit(1 - p);
    q = p - 0.5; r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  function young(target){
    var at = (target - MID) / STEP, xs = [], sum = 0, i, out = {};
    for(i = 0; i < SIZE; i++){ var x = at + probit((i + 0.5) / SIZE) * SD / STEP; xs.push({ x: x, c: Math.round(x) }); }
    xs.forEach(function(o){ o.c = Math.max(LO, Math.min(HI, o.c)); sum += o.c; });
    var off = Math.round(at * SIZE) - sum, dir = off > 0 ? 1 : -1; // rounding to whole columns moves the mean a little: put it back, bird by bird
    xs.slice().sort(function(p, q){ return dir * ((q.x - q.c) - (p.x - p.c)); }).slice(0, Math.abs(off)).forEach(function(o){ o.c += dir; });
    xs.forEach(function(o){ out[o.c] = (out[o.c] || 0) + 1; }); return out;
  }
  function year(f, s, h){ var y = season(f, s), t = y.m0 + h * y.S; y.h = h; y.s = s; y.young = h === 0 || Math.abs(y.S) < 1e-9 ? (same(f) ? copy(f) : young(y.m0)) : young(t); y.m2 = mean(y.young); y.R = y.m2 - y.m0; return y; }
  function copy(f){ var o = {}; cols(f).forEach(function(c){ o[c] = f[c]; }); return o; }
  function same(f){ return count(f) === SIZE; }

  /* ---- words */
  function f2(v){ return M.fixed(v, 2); }
  function shift(v, unit){ var s = M.fixed(v, 2); return (+s > 0 ? '+' : '') + M.minus(s) + ' ' + (unit || 'mm'); }
  function hword(h){ return HWORD[HS.indexOf(h)]; }
  function chain(y, short){ // short: three links, for a phone
    var S = y.S, s = y.s, deep = s > 0, o = [];
    if(short) return Math.abs(s) < 1 ? [{ t: 'seeds of every size', role: 'env' }, { t: 'any beak may die', role: 'sel' }, { t: 'average stays ' + f2(y.m2), role: 'yng' }] : [{ t: (Math.abs(s) >= 4 ? 'almost only ' : Math.abs(s) === 3 ? 'mostly ' : 'more ') + (deep ? 'large' : 'small') + ' seeds', role: 'env' }, { t: 'survivors ' + f2(y.m1), role: 'sel' }, { t: y.h === 0 ? 'not inherited: young ' + f2(y.m2) : 'young keep ' + Math.round(y.h * 100) + '%: ' + f2(y.m2), role: 'yng' }];
    if(Math.abs(s) < 1) return [{ t: 'seeds of every size are left', role: 'env' }, { t: 'birds die, but not because of their beaks', role: 'sel' }, { t: 'the average stays at ' + f2(y.m2) + ' mm', role: 'yng' }];
    o.push({ t: (Math.abs(s) >= 4 ? 'almost only ' : Math.abs(s) === 3 ? 'mostly ' : 'more ') + (deep ? 'large, hard' : 'small') + ' seeds are left', role: 'env' });
    o.push({ t: (deep ? 'deeper' : 'smaller') + ' beaks get more food' , role: 'sel' });
    o.push({ t: 'survivors average ' + f2(y.m1) + ' mm', role: 'sel' });
    if(y.h === 0) o.push({ t: 'not inherited: young average ' + f2(y.m2) + ' again', role: 'yng' });
    else o.push({ t: (y.h === 1 ? 'young match their parents: ' : 'young keep ' + Math.round(y.h * 100) + '% of the shift: ') + f2(y.m2) + ' mm', role: 'yng' });
    return o;
  }
  function takeaway(y){ if(Math.abs(y.S) < 0.03) return 'Birds died, and the average did not move. Death alone is not selection.'; if(y.h === 0) return 'Selection happened, but the population did not evolve: the trait was not inherited.'; return 'Not one bird changed its beak. The population changed, because survivors passed their beaks on.'; }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'diff', label: 'Selection differential' }, { value: 'fitness', label: 'Relative fitness' }, { value: 'next', label: 'The next generation' }, { value: 'cause', label: 'Did it evolve?' }, { value: 'explain', label: 'Explain the change' }, { value: 'make', label: 'Make it happen' }];
  var T0 = 'measuring-selection', T1 = 'conditions-selection', TOL = 0.021;
  var KINDS = {
    finch: { one: 'finch', many: 'finches', trait: 'beak depth', part: 'beak', parts: 'beaks', big: 'deep', small: 'shallow', bigger: 'deeper', smaller: 'shallower', unit: 'mm', from: [7.5, 8, 8.5, 9], step: 0.5, hi: ['a drought that left only large, hard seeds', 'a year when small seeds ran out'], lo: ['a wet year that left mostly small seeds', 'a year when a larger species ate the large seeds'], ev: 'the season', young: 'young birds', place: 'on an island' },
    mussel: { one: 'mussel', many: 'mussels', trait: 'shell length', part: 'shell', parts: 'shells', big: 'long', small: 'short', bigger: 'longer', smaller: 'shorter', unit: 'cm', from: [3, 4, 5], step: 1, hi: ['a winter when crabs opened the short shells', 'a season when dog whelks drilled the short shells'], lo: ['a storm that tore the long shells off the rock', 'a season when gulls picked the long shells'], ev: 'the winter', young: 'young mussels', place: 'on a rocky shore' },
    beetle: { one: 'beetle', many: 'beetles', trait: 'horn length', part: 'horn', parts: 'horns', big: 'long', small: 'short', bigger: 'longer', smaller: 'shorter', unit: 'mm', from: [2, 3, 4], step: 1, hi: ['a crowded summer when long horns won the fights over food', 'a summer when beetles with short horns were pushed off the dung'], lo: ['a summer when long horns got stuck in narrow burrows', 'a summer when bats caught the beetles with long horns'], ev: 'the summer', young: 'young beetles', place: 'in a meadow' }
  };
  function wmean(v, n){ var a = 0, b = 0; v.forEach(function(x, i){ a += x * n[i]; b += n[i]; }); return a / b; }
  function tot(n){ return n.reduce(function(a, b){ return a + b; }, 0); }
  function num(v){ return String(+v.toFixed(2)); }
  function lineup(r, o){ // a group with sizes, how many of each, and how many lived. dir: 1 the big ones do better, -1 the small ones, 0 no difference
    for(var g = 0; g < 4000; g++){
      var kind = o.kind || r.pick(['finch', 'finch', 'mussel', 'beetle']), K = KINDS[kind], k = o.k || r.pick([3, 4, 5]), from = r.pick(K.from), v = [], n = [], a = [], i, dir = o.dir == null ? r.pick([1, -1]) : o.dir;
      var peak = (k - 1) / 2 + (r() - 0.5), base = 0.25 + r() * 0.3, slope = dir * (0.35 + r() * 0.5) / (k - 1), pf = r.pick([0.25, 0.5, 0.75]);
      for(i = 0; i < k; i++){
        v.push(from + K.step * i); var N = Math.max(4, Math.round((k === 3 ? 18 : 13) * Math.exp(-0.5 * Math.pow((i - peak) / 1.25, 2)) + r() * 4 - 1)); if(dir === 0) N = Math.max(4, Math.round(N / 4) * 4); if(o.even) N = r.pick([10, 12, 16, 20]);
        n.push(N); a.push(dir === 0 ? Math.round(N * pf) : Math.max(1, Math.min(N, Math.round(N * (base + 0.12 + slope * (i - (k - 1) / 2) + (r() - 0.5) * 0.08)))));
      }
      if(tot(n) > 60) continue;
      var m0 = wmean(v, n), m1 = wmean(v, a), S = m1 - m0; if(dir === 0 ? Math.abs(S) > 1e-9 : S * dir < 0.18 * K.step || tot(a) < 6) continue;
      if(dir !== 0){ var w = n.map(function(x, j){ return a[j] / x; }), ok = true; for(i = 1; i < k; i++) if((w[i] - w[i - 1]) * dir < 0.03) ok = false; if(!ok) continue; }
      return { kind: kind, K: K, v: v, n: n, a: a, m0: m0, m1: m1, S: S, dir: dir };
    }
    throw new Error('beak-selection-lab: no line-up');
  }
  function slips(key, list, tol){ return list.filter(function(m){ return isFinite(m.value) && Math.abs(m.value - key) > 2 * (tol || TOL); }); }
  function base(type, o){ o.type = type; return o; }
  function sum(v, n){ return v.map(function(x, i){ return num(x) + ' × ' + n[i]; }).join(' + '); }
  function story(q, r){ var K = q.K; return tot(q.n) + ' marked ' + K.many + ' ' + K.place + ' lived through ' + r.pick(q.dir < 0 ? K.lo : K.hi) + '.'; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  var GEN = {
    diff: function(r){
      var q = lineup(r, {}), K = q.K, u = ' ' + K.unit, dead = q.n.map(function(x, i){ return x - q.a[i]; }), flat = wmean(q.v, q.v.map(function(){ return 1; }));
      return base('diff', { topic: T0, line: q, key: q.S, unit: K.unit, practice: '4', level: 'apply', diff: q.v.length > 3 ? 3 : 2,
        text: tot(q.n) + ' ' + K.many + ' were marked before ' + K.ev + '. The faded ones died. What is the selection differential, S, for ' + K.trait + '?', todo: 'The counts are on the picture. Give S in ' + K.unit + ' with its sign.',
        slips: slips(q.S, [{ value: -q.S, why: 'The size is right and the sign is not. Take the survivors’ mean minus the mean before.' }, { value: q.m1 - wmean(q.v, dead), why: 'That compares the survivors with the dead. Compare them with everyone at the start.' }, { value: q.m1, why: 'That is the survivors’ mean. Now subtract the mean of everyone at the start.' }, { value: q.m1 - flat, why: 'Your mean before gives every size the same weight. Multiply each size by its count.' }, { value: q.m0, why: 'That is the mean before. S is the survivors’ mean minus this.' }]),
        hints: ['Find two means. For each one, multiply every size by its count, add up, and divide by the number of ' + K.many + '.', 'The mean before is ' + f2(q.m0) + u + '. Now do the same with the ' + tot(q.a) + ' survivors.'],
        solution: ['Before: (' + sum(q.v, q.n) + ') / ' + tot(q.n) + ' = ' + M.fixed(q.m0, 3) + u + '.', 'Survivors: (' + sum(q.v, q.a) + ') / ' + tot(q.a) + ' = ' + M.fixed(q.m1, 3) + u + '.', 'S = ' + M.fixed(q.m1, 3) + ' − ' + M.fixed(q.m0, 3) + ', so S is ' + shift(q.S, K.unit) + '. ' + (q.S > 0 ? cap(K.big) : cap(K.small)) + ' ' + K.parts + ' did better.'] });
    },
    fitness: function(r){
      for(;;){
        var q = lineup(r, { k: 3 }), K = q.K, w = q.n.map(function(x, i){ return q.a[i] / x; }), best = Math.max.apply(null, w), i = r.int(0, 2), ref = r.pick(['best', 'mean']), avg = tot(q.a) / tot(q.n); if(ref === 'best' && w[i] === best) continue;
        var key = w[i] / (ref === 'best' ? best : avg), un = (w[0] + w[1] + w[2]) / 3, b = w.indexOf(best); if(key < 0.2) continue;
        return base('fitness', { topic: T0, line: q, mark: i, ref: ref, key: key, unit: '', practice: '4', level: 'apply', diff: ref === 'best' ? 2 : 3,
          text: 'Count survival as fitness. What is the relative fitness of ' + K.many + ' with a ' + K.trait + ' of ' + num(q.v[i]) + ' ' + K.unit + ', compared with ' + (ref === 'best' ? 'the best type' : 'the mean of the population') + '?', todo: 'Counts at the start and after ' + K.ev + ' are on the picture.',
          slips: slips(key, [{ value: w[i], why: 'That is their survival. Now divide it by the survival of ' + (ref === 'best' ? 'the best type.' : 'the whole population.') }, { value: ref === 'best' ? w[i] / avg : w[i] / best, why: 'That compares them with ' + (ref === 'best' ? 'the population mean. The question asks for the best type.' : 'the best type. The question asks for the population mean.') }, { value: q.a[i] / q.a[b], why: 'That compares how many survived. The groups had different sizes, so use the share that survived.' }, { value: 1 / key, why: 'You divided the other way round. Their survival goes on top.' }, { value: q.a[i] / tot(q.a), why: 'That is their share of the survivors. Find the share of <b>their own group</b> that survived.' }, { value: ref === 'mean' ? w[i] / un : NaN, why: 'You averaged the three survival values. The groups differ in size, so use all survivors divided by all ' + K.many + '.' }]),
          hints: ['First find survival for this type: survivors divided by the number at the start.', 'Their survival is ' + q.a[i] + ' / ' + q.n[i] + ' = ' + f2(w[i]) + '. Divide it by the survival of ' + (ref === 'best' ? 'the type that did best.' : 'all ' + tot(q.n) + ' together.')],
          solution: ['Survival of this type: ' + q.a[i] + ' / ' + q.n[i] + ' = ' + M.fixed(w[i], 3) + '.', ref === 'best' ? 'The best type has ' + num(q.v[b]) + ' ' + K.unit + ': ' + q.a[b] + ' / ' + q.n[b] + ' = ' + M.fixed(best, 3) + '.' : 'All together: ' + tot(q.a) + ' / ' + tot(q.n) + ' = ' + M.fixed(avg, 3) + '.', 'Relative fitness = ' + M.fixed(w[i], 3) + ' / ' + M.fixed(ref === 'best' ? best : avg, 3) + ' = ' + f2(key) + '.'] });
      }
    },
    next: function(r){
      for(;;){
        var q = lineup(r, {}), K = q.K, u = ' ' + K.unit, h = r.pick([0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1]), ask = r.pick(['young', 'young', 'h', 'surv']), m0 = +q.m0.toFixed(2), m1 = +q.m1.toFixed(2), S = +(m1 - m0).toFixed(2), m2 = m0 + h * S, t2 = +m2.toFixed(2);
        if(ask === 'h' && Math.abs(S) < 0.3) continue; if(ask === 'surv' && (h < 0.4 || Math.abs(S) < 0.2)) continue; if(ask !== 'young' && h === 0 && ask === 'surv') continue;
        var hh = (t2 - m0) / S, back = m0 + (t2 - m0) / h, key = ask === 'young' ? m2 : ask === 'h' ? hh : back, tol = ask === 'h' ? 0.031 : ask === 'surv' ? 0.031 : TOL, dn = K.trait + ' of ' + K.many;
        var o = { topic: T0, line: q, ask: ask, h: h, m0: m0, m1: m1, m2: t2, key: key, tol: tol, unit: ask === 'h' ? '' : K.unit, practice: '4', level: 'apply', diff: ask === 'young' ? 2 : 3 };
        if(ask === 'young'){
          o.text = 'Before ' + K.ev + ' the ' + dn + ' averages ' + f2(m0) + u + '. The survivors average ' + f2(m1) + u + ', and only they breed. ' + (h === 0 ? 'The differences come from food alone and are <b>not inherited</b> (heritability 0).' : h === 1 ? 'The young match their parents exactly (heritability 1).' : 'Heritability is ' + h + '.') + ' What will the young average once they are grown?'; o.todo = 'Same conditions while they grow. Answer in ' + K.unit + '.';
          o.slips = slips(key, [{ value: m1, why: h === 0 ? 'Survivors cannot pass on a difference that is not inherited.' : 'That is what the young would average if every difference were inherited. Here only part of it is.' }, { value: h ? m0 : NaN, why: 'That is the mean before. Part of the difference is inherited, so the young do shift.' }, { value: h * m1, why: 'Multiply only the <b>shift</b> by the heritability, not the whole mean.' }, { value: m0 - h * S, why: 'The size of the shift is right, but it goes the other way.' }, { value: h * S, why: 'That is the shift. Add it to the mean before.' }, { value: m1 + h * S, why: 'Start from the mean before selection, not from the survivors’ mean.' }], tol);
          o.hints = ['Find how far the survivors’ mean moved, S. The young keep only the inherited part of it.', 'S = ' + shift(S, K.unit) + '. Multiply by ' + h + ', then add the result to ' + f2(m0) + '.'];
          o.solution = ['S = ' + f2(m1) + ' − ' + f2(m0) + ' = ' + shift(S, K.unit) + '.', 'The young keep ' + (h === 0 ? 'none' : h === 1 ? 'all' : h) + ' of it: ' + h + ' × ' + (S < 0 ? '(' + M.minus(f2(S)) + ')' : f2(S)) + ' = ' + (Math.abs(h * S) < 1e-9 ? '0' : shift(h * S, K.unit)) + '.', 'Young: ' + f2(m0) + (h * S < 0 ? ' − ' : ' + ') + f2(Math.abs(h * S)) + ' = ' + f2(m2) + u + '.' + (h === 0 ? ' There was selection, but no evolution.' : '')];
        } else if(ask === 'h'){
          o.text = 'Before ' + K.ev + ' the ' + dn + ' averages ' + f2(m0) + u + '. The survivors average ' + f2(m1) + u + '. Their young, grown up in the same conditions, average ' + f2(t2) + u + '. What share of the shift was inherited (the heritability)?'; o.todo = 'A number from 0 to 1.';
          o.slips = slips(key, [{ value: hh ? 1 / hh : NaN, why: 'You divided the other way round. The young’s shift goes on top.' }, { value: 1 - hh, why: 'That is the part that was lost. The question asks for the part that was kept.' }, { value: t2 / m1, why: 'Divide the shifts, not the means.' }, { value: t2 - m0, why: 'That is the young’s shift. Divide it by the survivors’ shift.' }], tol);
          o.hints = ['Compare two shifts, both measured from the mean before.', 'The survivors’ shift is ' + shift(S, K.unit) + '. The young’s shift is ' + (Math.abs(t2 - m0) < 1e-9 ? '0' : shift(t2 - m0, K.unit)) + '.'];
          o.solution = ['Survivors’ shift: S = ' + shift(S, K.unit) + '.', 'Young’s shift: R = ' + f2(t2) + ' − ' + f2(m0) + ' = ' + (Math.abs(t2 - m0) < 1e-9 ? '0' : shift(t2 - m0, K.unit)) + '.', 'Heritability = R / S = ' + f2(hh) + '.' + (Math.abs(hh) < 0.02 ? ' Nothing was passed on, so the population did not evolve.' : '')];
        } else {
          if(Math.abs(back - m1) > 0.03) continue;
          o.line = q; o.text = 'The ' + dn + ' averaged ' + f2(m0) + u + ' before ' + K.ev + '. The young of the survivors average ' + f2(t2) + u + ', and heritability is ' + h + '. What did the survivors average?'; o.todo = 'Answer in ' + K.unit + '.';
          o.slips = slips(key, [{ value: t2, why: 'That is the young’s mean. The survivors differed more, because only part of the shift is inherited.' }, { value: m0 + h * (t2 - m0), why: 'You multiplied by the heritability. To go back from the young to the survivors, divide.' }, { value: (t2 - m0) / h, why: 'That is the survivors’ shift. Add it to the mean before.' }, { value: t2 / h, why: 'Divide only the shift by the heritability, not the whole mean.' }], tol);
          o.hints = ['The young’s shift is only the inherited part of the survivors’ shift.', 'The young moved by ' + shift(t2 - m0, K.unit) + '. That is ' + h + ' of the survivors’ shift.'];
          o.solution = ['Young’s shift: ' + f2(t2) + ' − ' + f2(m0) + ' = ' + shift(t2 - m0, K.unit) + '.', 'Survivors’ shift: ' + M.minus(f2(t2 - m0)) + ' / ' + h + ' = ' + shift((t2 - m0) / h, K.unit) + '.', 'Survivors: ' + f2(m0) + ((t2 - m0) < 0 ? ' − ' : ' + ') + f2(Math.abs((t2 - m0) / h)) + ' = ' + f2(back) + u + '.'];
        }
        return base('next', o);
      }
    },
    cause: function(r){
      var c = r.pick(['both', 'sel', 'none', 'both', 'sel']), q = lineup(r, { dir: c === 'none' ? 0 : undefined }), K = q.K, u = ' ' + K.unit, h = c === 'both' ? r.pick([0.4, 0.5, 0.6, 0.7, 0.8, 1]) : c === 'sel' ? 0 : r.pick([0, 0.5, 0.8]), m2 = q.m0 + h * q.S, big = q.S > 0 ? K.bigger : K.smaller;
      return base('cause', { topic: T1, line: q, h: h, m2: m2, seen: true, answer: c, key: c, practice: '5', level: 'analyze', diff: 2,
        text: tot(q.n) + ' ' + K.many + ' ' + K.place + ' were marked, and ' + tot(q.a) + ' lived through ' + K.ev + '. Their young grew up in the same conditions. Compare the three averages for ' + K.trait + '. What happened?', todo: 'Everyone before: ' + f2(q.m0) + u + '. Survivors: ' + f2(q.m1) + u + '. Young: ' + f2(m2) + u + '.',
        options: M.shuffle(r, [{ key: 'both', t: 'There was selection, and the population evolved' }, { key: 'sel', t: 'There was selection, but the population did not evolve' }, { key: 'none', t: 'There was no selection on ' + K.trait }, { key: 'grow', t: 'Each ' + K.one + ' changed its ' + K.part + ' to survive' }]),
        whys: { both: c === 'sel' ? 'The survivors did differ. But look at the young: their average is back where it started.' : 'Compare the survivors with everyone before. Did survival depend on ' + K.trait + '?', sel: c === 'both' ? 'Look at the young. They kept part of the shift, so the population is different now.' : 'Selection needs survivors that differ from the group they came from. Compare those two averages.', none: 'Compare the survivors with everyone before. Their averages differ, so survival did depend on ' + K.trait + '.', grow: 'The ' + K.many + ' were marked, and each one kept its ' + K.part + '. What changed is who is left.' },
        hints: ['Ask two questions. Do the survivors differ from everyone before? Do the young differ from everyone before?', 'The first question is about selection. The second is about evolution.'],
        solution: [c === 'none' ? 'Survivors average ' + f2(q.m1) + ', the same as before. Many died, but not because of their ' + K.trait + ': no selection on it.' : 'The survivors’ ' + K.parts + ' are ' + big + ' on average: ' + f2(q.m1) + ' against ' + f2(q.m0) + u + '. Survival depended on ' + K.trait + ', so there was selection.', c === 'both' ? 'The young average ' + f2(m2) + u + '. The shift was passed on, so the population evolved.' : c === 'sel' ? 'The young average ' + f2(m2) + u + ' again. The difference was not inherited, so nothing was passed on.' : 'The young average ' + f2(m2) + u + ' too. Nothing shifted.', 'No ' + K.one + ' changed its own ' + K.part + ' at any point.'] });
    },
    explain: function(r){
      var id = r.pick(['surv', 'young', 'young', 'back', 'one', 'after']), h = id === 'back' ? 0 : r.pick([0.4, 0.5, 0.6, 0.7, 0.8]), q = lineup(r, {}), K = q.K, u = ' ' + K.unit, up = q.S > 0, big = up ? K.bigger : K.smaller, m2 = q.m0 + h * q.S, why = r.pick(up ? K.hi : K.lo), i = up ? 0 : q.v.length - 1, own = num(q.v[i]) + u;
      var B = { // the wrong ideas students really hold, each with its answer
        need: ['The ' + K.many + ' needed ' + big + ' ' + K.parts + ', so they developed them', 'Needing a trait does not make it appear. The ' + big + ' ' + K.parts + ' were there before ' + K.ev + '.'],
        use: ['Each ' + K.one + '’s ' + K.part + ' became ' + big + ' during ' + K.ev, 'They were marked and measured, and each kept its ' + K.part + '. Only who was left changed.'],
        env: ['The hard conditions changed the genes to give ' + big + ' ' + K.parts, 'Conditions do not aim genes at what would help. They decide which ' + K.many + ' live.'],
        good: ['The population chose the ' + K.trait + ' that is best for the species', 'A population plans nothing. Single ' + K.many + ' lived or died.'],
        luck: ['By chance alone: survival had nothing to do with ' + K.trait, 'Look at the counts. The share that lived changes steadily with ' + K.trait + '.'],
        teach: ['The survivors taught their young how to get ' + big + ' ' + K.parts, 'A ' + K.part + ' is not learned. It was inherited.'],
        all: ['Each young one inherits the change its parents went through during ' + K.ev, 'The parents went through no change. They already had ' + big + ' ' + K.parts + ' than most.']
      }, right, bad, text, sol, hints;
      if(id === 'surv'){ text = 'These ' + K.many + ' went through ' + why + '. The average ' + K.trait + ' was ' + f2(q.m0) + u + ' before and ' + f2(q.m1) + u + ' after, with no young born yet. Why did the average change?'; right = 'More of the ' + K.many + ' with ' + (up ? K.small : K.big) + ' ' + K.parts + ' died, so those left are ' + big + ' on average'; bad = ['need', 'use', 'env', 'good', 'luck']; sol = ['An average can move with nobody changing: it is enough that some leave.', 'A larger share of the ' + (up ? K.small : K.big) + ' ones died, so the average of the rest is ' + (up ? 'higher' : 'lower') + '.']; hints = ['No young were born. So who is in the second average, and who is missing?', 'Compare the share that lived at the two ends of the picture.']; }
      else if(id === 'young'){ text = 'After ' + why + ', the grown young average ' + f2(m2) + u + ' in ' + K.trait + '. Before, the population averaged ' + f2(q.m0) + u + '. Why are the young different?'; right = 'Their parents already had ' + big + ' ' + K.parts + ' than average, and passed the trait on'; bad = ['need', 'env', 'good', 'teach', 'all']; sol = ['The ' + big + ' ' + K.parts + ' existed before ' + K.ev + '. Their owners survived more often and became the parents.', 'The trait is inherited, so the young take after those parents.']; hints = ['Who became the parents of these young, and what were they like before ' + K.ev + '?', 'Two things are needed: parents who differ from the rest, and a trait that is inherited.']; }
      else if(id === 'back'){ text = 'The survivors of ' + why + ' average ' + f2(q.m1) + u + ' in ' + K.trait + ', against ' + f2(q.m0) + u + ' before. But their grown young average ' + f2(q.m0) + u + ' again. What explains this?'; right = 'The differences between the parents were not inherited, so they could not be passed on'; bad = null; sol = ['Selection happened: the survivors differ.', 'But the ' + K.trait + ' of each parent came from how it grew up, not from its genes. The young grew up in the usual conditions and came out like the population before.']; hints = ['The parents were different and the young are not. What has to link the two?', 'Think of a trait that depends only on food while growing.'];
        bad = [['The young did not need ' + big + ' ' + K.parts + ' any more, so they lost them', 'Need plays no part in either direction. Ask what the parents could pass on.'], ['There was no selection, because the young did not change', 'The survivors do differ from the rest, so there was selection. It had no lasting effect.'], ['The survivors’ ' + K.parts + ' went back to normal before they bred', 'Nobody’s ' + K.part + ' changed. The survivors stayed as they were.'], ['One generation is always too short for a population to change', 'One generation is enough when the trait is inherited. The Grants saw it in finches.']]; }
      else if(id === 'one'){ text = 'One marked ' + K.one + ' had a ' + K.trait + ' of ' + own + ' before ' + why + '. It was one of the few of its size that lived. What is its ' + K.trait + ' after ' + K.ev + '?'; right = 'Still ' + own; bad = [[f2(q.m1) + u + ', the average of the survivors', 'That average describes the group. A single ' + K.one + ' keeps its own ' + K.part + '.'], ['A little ' + big + ' than ' + own + ', because it had to adapt', 'Single animals do not adapt in this sense. Populations do, over generations.'], ['It depends on how much it used its ' + K.part, 'Selection does not work by use. This one was full grown and kept what it had.']]; sol = ['Selection sorts individuals. It does not reshape them.', 'This ' + K.one + ' keeps its ' + own + '. The <b>average</b> moved, because others died.']; hints = ['Follow one animal, not the average.', 'What does surviving do to the size of a grown ' + K.one + '’s ' + K.part + '?']; }
      else { text = 'After ' + why + ', the grown young have ' + big + ' ' + K.parts + ' on average (' + f2(m2) + u + ', against ' + f2(q.m0) + u + ' before). Next year conditions are the usual ones again, and ' + K.trait + ' no longer affects who lives or breeds. What happens to the average in the next generation?'; right = 'It stays near ' + f2(m2) + u; bad = [['It goes straight back to ' + f2(q.m0) + u, 'Nothing pulls it back. The parents now have ' + big + ' ' + K.parts + ', and they pass them on.'], ['It keeps moving the same way, because evolution has started', 'Evolution has no momentum. Without selection on the trait, there is no steady push.'], ['Each ' + K.one + ' shrinks or grows back to its old size', 'No ' + K.one + ' had another size before. They hatched this way.']]; sol = ['The parents of the next generation average ' + f2(m2) + u + ', and all of them have the same chance now.', 'With no selection, S = 0, so the mean stays about where it is (chance aside).']; hints = ['What are the parents of the next generation like now?', 'If ' + K.trait + ' makes no difference to survival, S = 0.']; }
      var opts = (typeof bad[0] === 'string' ? M.shuffle(r, bad.slice()).slice(0, 3).map(function(b){ return B[b]; }) : M.shuffle(r, bad.slice()).slice(0, 3)), whys = {}, list = [{ key: 'ok', t: right }]; opts.forEach(function(o, j){ list.push({ key: 'w' + j, t: o[0] }); whys['w' + j] = o[1]; });
      return base('explain', { topic: T1, id: id, line: q, h: h, m2: id === 'back' ? q.m0 : m2, seen: id === 'surv' || id === 'one' ? 'surv' : true, answer: 'ok', key: 'ok', whys: whys, practice: '1', level: 'analyze', diff: 2, text: text, todo: 'Choose the best explanation.'.replace(id === 'one' || id === 'after' ? 'explanation' : '', id === 'one' || id === 'after' ? 'answer' : ''), options: M.shuffle(r, list), hints: hints, solution: sol });
    },
    make: function(r){
      for(;;){
        var sh = r.int(-2, 2), f = flock(sh), s = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), h = r.pick(HS), y = year(f, s, h); if(Math.abs(y.S) < 0.12) continue;
        var both = h === 0 || r() < 0.5, a = +y.m1.toFixed(2), b = +y.m2.toFixed(2), ways = [];
        for(var i = -SMAX; i <= SMAX; i++) HS.forEach(function(k){ var z = year(f, i, k); if((!both || Math.abs(z.m1 - a) <= 0.031) && Math.abs(z.m2 - b) <= 0.031) ways.push([i, k]); });
        if(ways.some(function(w){ return w[0] === 0; })) continue;
        return base('make', { topic: T0, shift: sh, both: both, a: a, b: b, tol: 0.031, way: { s: s, h: h }, ways: ways.length, key: b, practice: '6', level: 'analyze', diff: both ? 3 : 2,
          text: 'These 50 finches average ' + f2(mean(f)) + ' mm. ' + (both ? 'Set the seeds and the inheritance so that the survivors average ' + f2(a) + ' mm and their young average ' + f2(b) + ' mm.' : 'Set the seeds and the inheritance so that the next generation averages ' + f2(b) + ' mm.'), todo: 'Give or take 0.03 mm. Set the picture, then press Check.',
          hints: [(both ? a > mean(f) : b > mean(f)) ? 'You need deep beaks to do better, so leave large seeds.' : 'You need small beaks to do better, so leave small seeds.', both ? 'First get the survivors right with the seeds. Then the young keep ' + (h === 0 ? 'none' : h === 1 ? 'all' : 'part') + ' of that shift.' : 'One way: seeds at ' + Math.abs(s) + ' of 5 toward ' + (s > 0 ? 'large' : 'small') + '. Then adjust how strongly beaks are inherited.'],
          solution: ['Seeds ' + Math.abs(s) + ' of 5 toward ' + (s > 0 ? 'large' : 'small') + ' leave survivors that average ' + f2(y.m1) + ' mm, a shift of ' + shift(y.S) + '.', h === 0 ? 'Beaks not inherited: the young go back to ' + f2(y.m2) + ' mm. Selection without evolution.' : 'Beaks inherited ' + hword(h) + ' (' + h + '): the young keep ' + shift(h * y.S) + ' and average ' + f2(y.m2) + ' mm.'] });
      }
    }
  };
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }
  function readNum(raw){ var s = String(raw == null ? '' : raw).trim().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/^(s|r|h2|h²)=/i, '').replace(/(mm|cm)$/i, ''); if(!s) return null; var pc = /%$/.test(s); if(pc) s = s.slice(0, -1); s = s.replace(',', '.'); if(/^[+-]?\d+\/\d+$/.test(s)){ var q = s.split('/'); return q[0] / q[1]; } return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s / (pc ? 100 : 1) : NaN; }
  var LAST = { diff: 'Not yet. Weight every size by its count, for everyone and then for the survivors.', fitness: 'Not yet. Find the share of this type that survived, then divide by the reference.', next: 'Not yet. Work with shifts from the mean before: S for the survivors, and the inherited part of it for the young.' };
  function check(p, a){
    if(p.type === 'make'){
      var y = year(flock(p.shift), a.s, a.h), okA = !p.both || Math.abs(y.m1 - p.a) <= p.tol, okB = Math.abs(y.m2 - p.b) <= p.tol; if(okA && okB) return { ok: true, why: [], y: y };
      if(!okA) return { ok: false, y: y, why: ['The survivors average ' + f2(y.m1) + ' mm, and you want ' + f2(p.a) + '. Move the seeds toward ' + (y.m1 < p.a ? 'large.' : 'small.')] };
      return { ok: false, y: y, why: [p.both ? 'The survivors are right. The young average ' + f2(y.m2) + ' mm, and you want ' + f2(p.b) + '. Change how strongly beaks are inherited.' : 'The young average ' + f2(y.m2) + ' mm, and you want ' + f2(p.b) + '. ' + (y.h === 0 ? 'With no inheritance the young never shift.' : Math.abs(y.S) < 0.01 ? 'The survivors did not shift, so there is nothing to inherit.' : 'Change the seeds, or how much of the shift the young keep.')] };
    }
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    var x = readNum(a), tol = p.tol || TOL; if(x == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(x)) return { blank: true, why: ['Type one number, such as ' + (p.type === 'diff' ? '−0.35.' : '0.62.')] };
    if(Math.abs(x - p.key) <= tol + 1e-9) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return Math.abs(x - m.value) <= tol; })[0]; if(s) return { ok: false, why: [s.why] };
    if(Math.abs(x - p.key) <= 2.2 * tol) return { ok: false, why: ['Very close. Keep more decimals until the last step.'] };
    return { ok: false, why: [LAST[p.type]] };
  }
  M.register('beakSelectionLab', { MID: MID, STEP: STEP, SD: SD, SIZE: SIZE, SMAX: SMAX, GENS: GENS, LO: LO, HI: HI, HS: HS, KINDS: KINDS, mm: mm, flock: flock, cols: cols, count: count, mean: mean, chance: chance, season: season, young: young, year: year, f2: f2, shift: shift, hword: hword, chain: chain, takeaway: takeaway, readNum: readNum, TYPES: TYPES, TOL: TOL, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
