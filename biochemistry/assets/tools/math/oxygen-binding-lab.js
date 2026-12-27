/* Oxygen Binding Lab model: BchMath.oxygenBindingLab (docs/tools-v2-oxygen-binding-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/biochemistry-tool-checks/oxygen-binding-lab.mjs) and the test
   run this code. Pressures in mmHg; saturations are shares from 0 to 1; numbers as in the Chapter 5 notes.

   A state is { k, pl, pt, ph, bpg, p50, n }: the carrier ('hb', 'mb', 'one', or 'x' with its own p50 and n), the oxygen
   pressure in the lungs and in the muscle, the pH in the muscle (the lungs stay at 7.4), and BPG in the red cells in mM.

     bpgP50(mM)              P50 of hemoglobin at pH 7.4: 26 at 5 mM, 15 with no BPG
     p50(st, place), nOf(st) place 'l' (lungs) or 't' (muscle)
     sat(st, place)          the Hill equation (the course's recipe BchCalc.hill)
     out(st)                 { l, t, d }: percent full in each place, and the points between them
     deal(theta, k)          how many of the 4 sites are full in each of 10 drawn carriers; adds up to round(40 theta)
     chain(st, tab)          why: [{ t, role, join }]
     readNum(text)           { x, pct }; null when blank, NaN in x when it is not a number
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.BchMath;
  if(!M) return;
  var P50 = 26, N = 2.8, MB = 2.8, BOHR = 0.48, BPG = 5, P0 = 15, KB = BPG / (Math.pow(P50 / P0, 4) - 1);
  var LUNG = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120], MUSCLE = [1, 2, 3, 4, 5, 8, 10, 15, 20, 25, 30, 35, 40, 45, 50];
  var BPGS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10], PHS = [7.6, 7.55, 7.5, 7.45, 7.4, 7.35, 7.3, 7.25, 7.2, 7.15, 7.1, 7.05, 7];
  var CAR = { hb: { name: 'Hemoglobin', low: 'hemoglobin' }, mb: { name: 'Myoglobin', low: 'myoglobin' }, one: { name: 'One site', low: 'the one site carrier' }, x: { name: 'Hemoglobin', low: 'this hemoglobin' } };
  function usual(){ return { k: 'hb', pl: 100, pt: 40, ph: 7.4, bpg: BPG }; }
  function clone(s){ var o = {}; Object.keys(s).forEach(function(k){ o[k] = s[k]; }); return o; }
  function hill(p, h, n){ return M.Calc().hill(p, h, n); }
  /* BPG holds the T state: a site that one BPG fills moves the half point of four hemes by a fourth root. */
  function bpgP50(b){ return P0 * Math.pow(1 + b / KB, 0.25); }
  function bohr(p, ph){ return p * Math.pow(10, BOHR * (7.4 - ph)); }
  function p50(st, place){ if(st.k === 'mb') return MB; if(st.k === 'one') return P50; var b = st.k === 'x' ? st.p50 : bpgP50(st.bpg); return place === 't' ? bohr(b, st.ph) : b; }
  function nOf(st){ return st.k === 'x' ? st.n : st.k === 'hb' ? N : 1; }
  function sat(st, place){ return hill(place === 'l' ? st.pl : st.pt, p50(st, place), nOf(st)); }
  function out(st){ var l = 100 * sat(st, 'l'), t = 100 * sat(st, 't'); return { l: l, t: t, d: l - t }; }

  /* ---- the drawn carriers. Shares of molecules with 0 to 4 oxygens: the concerted model (L = 9054, c = 0.014) for a
     tetramer, independent sites for the others, each set so that its mean is theta. */
  var CH = [1, 4, 6, 4, 1];
  function shares(th, team){
    if(th <= 0) return [1, 0, 0, 0, 0]; if(th >= 1) return [0, 0, 0, 0, 1];
    var f = function(a){ var w = CH.map(function(c, i){ return c * Math.pow(a, i) * (team ? 1 + 9054 * Math.pow(0.014, i) : 1); }), s = w.reduce(function(x, y){ return x + y; }, 0); return w.map(function(x){ return x / s; }); };
    var lo = -8, hi = 8, m, w, mean; for(var j = 0; j < 70; j++){ m = (lo + hi) / 2; w = f(Math.pow(10, m)); mean = (w[1] + 2 * w[2] + 3 * w[3] + 4 * w[4]) / 4; if(mean < th) lo = m; else hi = m; } return w;
  }
  /* One oxygen is added at a time, each where it brings the ten closest to those shares, so a setting with more oxygen never
     draws any carrier emptier. */
  var DEAL = {};
  function deal(th, team){
    var key = team ? 't' : 's'; if(!DEAL[key]){
      var d = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], L = DEAL[key] = [d.slice()];
      for(var m = 1; m <= 40; m++){
        var w = shares(m / 40, team), best = -1, gain = -1e9;
        for(var i = 0; i < 10; i++){ if(d[i] > 3 || i < 9 && d[i] >= d[i + 1]) continue; var q = (i + 0.5) / 10, k = 0, acc = w[0]; while(acc < q && k < 4) acc += w[++k]; if(k - d[i] >= gain){ gain = k - d[i]; best = i; } }
        d[best]++; L.push(d.slice());
      }
    }
    return DEAL[key][Math.max(0, Math.min(40, Math.round(40 * th)))].slice();
  }

  /* ---- words */
  function pH(x){ return x % 1 ? String(x) : x + '.0'; }
  function r0(x){ return M.fixed(x, 0); }
  function mm(x){ return x < 9.95 ? String(+x.toFixed(1)) : r0(x); }
  function pts(l, t){ return Math.round(l) - Math.round(t); } // the points a student gets from the two shown percents
  function chain(st, tab){
    var o = out(st), l = r0(o.l), t = r0(o.t), d = pts(o.l, o.t), end = { t: d + ' of 100 sites unload', role: 'o' };
    if(tab === 'shift'){
      var a = st.ph < 7.399, b = st.ph > 7.401, c = st.bpg > BPG, e = st.bpg < BPG, L = [];
      if(!a && !b && !c && !e) return [{ t: 'usual acid and BPG', role: 'off' }, { t: 'half full at 26 mmHg', role: 'hb' }, end];
      if(a || b) L.push({ t: (a ? 'more' : 'less') + ' CO₂ and acid', role: 'h' });
      if(c || e) L.push({ t: (c ? 'more' : st.bpg ? 'less' : 'no') + ' BPG', role: 'b', join: L.length ? '+' : undefined });
      var hold = p50(st, 't'); L.push(hold > 26.4 ? { t: 'the T state is favored', role: 'T' } : hold < 25.6 ? { t: 'the R state is favored', role: 'R' } : { t: 'the two cancel out', role: 'off' });
      L.push({ t: 'half full at ' + mm(hold) + ' mmHg in the muscle', role: 'm' }); L.push(end); return L;
    }
    if(st.k === 'mb') return [{ t: 'myoglobin is half full at 2.8 mmHg', role: 'mb' }, { t: st.pt > 10 ? st.pt + ' mmHg still keeps it full' : 'only ' + st.pt + ' mmHg makes it let go', role: 'm' }, end];
    if(st.k === 'one') return [{ t: 'each site works alone', role: 'one' }, { t: 'only ' + l + '% fill in the lungs', role: 'l' }, { t: t + '% stay full in the muscle', role: 'm' }, end];
    if(st.pt > 35 && st.pl >= 80) return [{ t: 'lungs fill it to ' + l + '%', role: 'l' }, { t: 'a few O₂ leave in the muscle', role: 'm' }, end];
    if(st.pl < 80 && st.pt > 35) return [{ t: 'thin air fills only ' + l + '%', role: 'l' }, { t: t + '% stay full in the muscle', role: 'm' }, end];
    return [{ t: 'little O₂ in the muscle', role: 'm' }, { t: 'one O₂ leaves, and the others let go more easily', role: 'T' }, end];
  }
  function readNum(raw){
    var s = String(raw == null ? '' : raw).trim().replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(/,/g, '.'); if(!s) return null;
    var pct = /(%|percent)$/i.test(s); s = s.replace(/^n=|^p50=/i, '').replace(/(%|percent|percentagepoints|points?|pts?|mmhg|torr)$/i, '');
    return { x: /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN, pct: pct };
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'full', label: 'How full is it?' }, { value: 'deliver', label: 'How much unloads?' }, { value: 'bohr', label: 'Shift from acid' }, { value: 'hill', label: 'Hill coefficient' }, { value: 'change', label: 'Predict the change' }, { value: 'make', label: 'Set the delivery' }];
  var TOPICS = { full: 'cooperativity', deliver: 'myoglobin-hemoglobin', bohr: 'bohr-effect-bpg', hill: 'cooperativity', change: 'bohr-effect-bpg', make: 'bohr-effect-bpg' };
  var PH = '<i>P</i><sub>50</sub>', NH = '<i>n</i><sub>H</sub>', O2 = 'O<sub>2</sub>';
  function log(x){ return Math.log(x) / Math.LN10; }
  function f2(x){ return M.fmt(x, 3); }
  function base(type, o){ o.type = type; o.topic = TOPICS[type]; return o; }
  function slips(key, tol, list){ return list.filter(function(m){ return isFinite(m.value) && Math.abs(m.value - key) > 2.2 * tol; }); }
  function work(p, h, n){ var a = p / h, b = Math.pow(a, n); return '(' + p + ' / ' + mm(h) + ')' + (n === 1 ? '' : '<sup>' + n + '</sup>') + ' = ' + f2(b) + ', and ' + f2(b) + ' / ' + f2(1 + b) + ' = ' + r0(100 * hill(p, h, n)) + '%'; }
  var GEN = {
    full: function(r){
      for(;;){
        var kind = r.pick(['hb', 'hb', 'f', 'v', 'v', 'mb']), h = { hb: 26, f: 20, mb: 2.8 }[kind] || r.pick([18, 22, 24, 28, 30, 34]), n = kind === 'mb' ? 1 : kind === 'v' ? r.pick([2, 2.2, 2.5, 2.8, 3]) : 2.8, p = r.pick(kind === 'mb' ? [1, 2, 3, 4, 5, 8, 10] : [10, 15, 20, 25, 30, 35, 40, 45, 50]), k = 100 * hill(p, h, n);
        if(k < 8 || k > 95 || Math.abs(k - 50) < 4) continue;
        var who = { hb: 'Hemoglobin', f: 'Fetal hemoglobin', v: 'A hemoglobin variant', mb: 'Myoglobin' }[kind], x = p / h, b = Math.pow(x, n);
        return base('full', { st: { k: kind === 'mb' ? 'mb' : 'x', pl: 100, pt: p, ph: 7.4, bpg: 5, p50: h, n: n }, key: k, tol: 2, unit: '%', field: 'Oxygen saturation', practice: '4', level: 'apply', diff: n === 1 ? 2 : 3,
          text: who + ' has a ' + PH + ' of ' + h + ' mmHg' + (n === 1 ? ' and one site.' : ' and a Hill coefficient of ' + n + '.') + ' How full is it in a muscle where the oxygen pressure is ' + p + ' mmHg?', todo: 'Give the saturation as a percent.',
          slips: slips(k, 2, [{ value: 100 - k, why: 'That is the share that is empty. Put the ratio pressure / ' + PH + ' on top.' }, { value: n === 1 ? NaN : 100 * hill(p, h, 1), why: 'You left out the Hill coefficient. Raise the ratio to the power ' + n + ' first.' }, { value: n === 1 ? NaN : 100 * n * x / (1 + n * x), why: 'You multiplied by ' + n + '. It is an exponent.' }, { value: 100 * b, why: 'That is full sites for each empty one. Divide it by one more than itself.' }, { value: 100 * x, why: 'That is only the ratio of the pressures. It still has to become a share.' }]),
          hints: ['Take the ratio first: ' + p + ' / ' + h + ' = ' + f2(x) + '.', n === 1 ? 'With one site the exponent is 1. Divide the ratio by one more than itself.' : 'Raise it to the power ' + n + ': ' + f2(b) + ' full sites for each empty one. Now turn that into a share.'],
          solution: ['The ratio is ' + p + ' / ' + h + ' = ' + f2(x) + '.', work(p, h, n) + '.', 'Check: ' + p + ' mmHg is ' + (p > h ? 'above' : 'below') + ' the ' + PH + ', so it must be ' + (p > h ? 'more' : 'less') + ' than half full.'] });
      }
    },
    deliver: function(r){
      for(;;){
        var mb = r() < 0.2, h = mb ? 2.8 : r.pick([20, 26, 26, 28, 30]), n = mb ? 1 : 2.8, pl = r.pick([100, 100, 90, 70, 60, 50]), pt = r.pick(mb ? [2, 4, 5, 10, 20] : [15, 20, 25, 30, 35, 40]), l = 100 * hill(pl, h, n), t = 100 * hill(pt, h, n), k = l - t; if(k < 7) continue;
        return base('deliver', { st: { k: mb ? 'mb' : 'x', pl: pl, pt: pt, ph: 7.4, bpg: 5, p50: h, n: n }, key: k, tol: 2, unit: 'points', field: 'Released', practice: '4', level: 'apply', diff: 3,
          text: (mb ? 'Suppose blood carried myoglobin, with one site and a ' : h === 26 ? 'Hemoglobin has a Hill coefficient of 2.8 and a ' : h === 20 ? 'Fetal hemoglobin has a Hill coefficient of 2.8 and a ' : 'After weeks at altitude, a person’s hemoglobin has a Hill coefficient of 2.8 and a ') + PH + ' of ' + h + ' mmHg. The oxygen pressure is ' + pl + ' mmHg in the lungs and ' + pt + ' mmHg in the muscle. How many percentage points of its sites does it unload?', todo: 'Saturation in the lungs minus saturation in the muscle.',
          slips: slips(k, 2, [{ value: t, why: 'That is what stays bound in the muscle. Take it away from the saturation in the lungs.' }, { value: l, why: 'That is the saturation in the lungs. Now take away what stays bound in the muscle.' }, { value: 100 - t, why: 'That assumes that every site fills in the lungs. Work out the saturation there too.' }, { value: 100 * (l - t) / l, why: 'That is the share of the load. The question asks for points: just subtract.' }, { value: mb ? NaN : 100 * (hill(pl, h, 1) - hill(pt, h, 1)), why: 'You left out the Hill coefficient. Raise each ratio to the power 2.8.' }, { value: 100 * hill(pl - pt, h, n), why: 'You took the pressures apart first. Find the two saturations, then subtract.' }]),
          hints: ['Work out the saturation twice, once at ' + pl + ' and once at ' + pt + ' mmHg.', 'In the lungs it is ' + r0(l) + '%. Do the same at ' + pt + ' mmHg, then subtract.'],
          solution: ['Lungs: ' + work(pl, h, n) + '.', 'Muscle: ' + work(pt, h, n) + '.', r0(l) + ' − ' + r0(t) + ' = ' + pts(l, t) + ' points.'] });
      }
    },
    bohr: function(r){
      for(;;){
        var b = r.pick([23, 24, 25, 26, 26, 26, 27, 28, 29, 30]), ph = r.pick([6.9, 6.95, 7, 7.05, 7.1, 7.15, 7.2, 7.25, 7.55, 7.6, 7.65, 7.7]), pt = r.pick([20, 25, 30, 35, 40]), d = 7.4 - ph, k = bohr(b, ph), tol = 0.8, ad = M.round(Math.abs(d), 2);
        return base('bohr', { st: { k: 'x', pl: 100, pt: pt, ph: ph, bpg: 5, p50: b, n: 2.8 }, key: k, tol: tol, unit: 'mmHg', field: 'New half point', practice: '4', level: 'apply', diff: 3,
          text: 'At pH 7.4 a sample of blood has a ' + PH + ' of ' + b + ' mmHg. The log of ' + PH + ' rises by 0.48 for each unit the pH falls. What is the ' + PH + ' at pH ' + pH(ph) + '?', todo: 'Type it in mmHg.',
          slips: slips(k, tol, [{ value: b * Math.pow(10, -BOHR * d), why: d > 0 ? 'More acid makes hemoglobin let go more easily, so the half point goes up.' : 'Less acid makes hemoglobin hold on, so the half point goes down.' }, { value: b + BOHR * d, why: 'You added the change to ' + PH + ' itself. It is the <b>log</b> that changes, so multiply by a power of 10.' }, { value: b * (1 + BOHR * d), why: 'Use 10 to the power of the change, not 1 plus the change.' }, { value: b * Math.exp(BOHR * d), why: 'The log here is base 10. Use 10 to the power, not e.' }, { value: b * Math.pow(10, d), why: 'You left out the 0.48.' }, { value: b, why: 'The pH changed, so the half point moves.' }]),
          hints: ['The pH ' + (d > 0 ? 'falls' : 'rises') + ' by ' + ad + ', so the log of ' + PH + (d > 0 ? ' rises' : ' falls') + ' by 0.48 × ' + ad + ' = ' + f2(BOHR * ad) + '.', 'Multiply ' + b + ' by 10<sup>' + (d > 0 ? '' : '−') + f2(BOHR * ad) + '</sup>, which is ' + f2(Math.pow(10, BOHR * d)) + '.'],
          solution: ['Change in the log: 0.48 × ' + ad + ' = ' + f2(BOHR * ad) + ', ' + (d > 0 ? 'up' : 'down') + '.', 'New half point: ' + b + ' × 10<sup>' + (d > 0 ? '' : '−') + f2(BOHR * ad) + '</sup> = ' + b + ' × ' + f2(Math.pow(10, BOHR * d)) + ' = ' + M.fixed(k, 1) + ' mmHg.', 'At ' + pt + ' mmHg in the muscle it is now ' + r0(100 * hill(pt, k, 2.8)) + '% full, where it would be ' + r0(100 * hill(pt, b, 2.8)) + '% at pH 7.4.'] });
      }
    },
    hill: function(r){
      for(;;){
        var n0 = r.pick([1, 1.5, 2, 2.4, 2.8, 3, 3.3]), h = r.pick([16, 20, 24, 26, 30, 36]), p1 = r.pick([5, 8, 10, 12, 15, 20]), p2 = r.pick([25, 30, 40, 50, 60, 80]), a = Math.round(100 * hill(p1, h, n0)), b = Math.round(100 * hill(p2, h, n0)); if(a < 8 || b > 92 || b - a < 25 || p2 / p1 < 2) continue;
        var y1 = log(a / (100 - a)), y2 = log(b / (100 - b)), x = log(p2 / p1), k = (y2 - y1) / x, half = p1 * Math.pow(10, -y1 / k), tol = 0.09;
        return base('hill', { st: { k: 'x', pl: p2, pt: p1, ph: 7.4, bpg: 5, p50: half, n: k }, given: [p1, a, p2, b], key: k, tol: tol, unit: '', field: 'Hill coefficient', practice: '5', level: 'analyze', diff: 3,
          text: 'An altered hemoglobin (invented data) is ' + a + '% full at ' + p1 + ' mmHg and ' + b + '% full at ' + p2 + ' mmHg. What is its Hill coefficient?', todo: 'It is the slope of the Hill plot. One decimal is enough.',
          slips: slips(k, tol, [{ value: 1 / k, why: 'You turned the slope over. The change in log(full / empty) goes on top.' }, { value: log(b / a) / x, why: 'You used the percents themselves. The Hill plot uses full over empty, such as ' + a + ' / ' + (100 - a) + '.' }, { value: y2 - y1, why: 'That is the rise. Divide it by the change in log pressure.' }, { value: (b / (100 - b) - a / (100 - a)) / x, why: 'Take the log of full over empty before you subtract.' }, { value: (y2 + y1) / x, why: 'Check the signs. Subtracting a negative number adds it.' }, { value: 4, why: 'Four is the number of sites, which is only the upper limit.' }]),
          hints: ['Work out log(full / empty) at each pressure: log(' + a + ' / ' + (100 - a) + ') = ' + M.minus(M.fixed(y1, 2)) + ' and log(' + b + ' / ' + (100 - b) + ') = ' + M.minus(M.fixed(y2, 2)) + '.', 'Divide the difference by log(' + p2 + ' / ' + p1 + ') = ' + M.fixed(x, 2) + '.'],
          solution: ['log(' + a + ' / ' + (100 - a) + ') = ' + M.minus(M.fixed(y1, 2)) + ' and log(' + b + ' / ' + (100 - b) + ') = ' + M.minus(M.fixed(y2, 2)) + '.', 'The change in log pressure is log(' + p2 + ' / ' + p1 + ') = ' + M.fixed(x, 2) + '.', 'Slope = ' + M.fixed(y2 - y1, 2) + ' / ' + M.fixed(x, 2) + ' = ' + M.fixed(k, 1) + '.', k < 1.15 ? 'That is about 1: the sites do not affect each other.' : 'That is above 1, so binding is cooperative.'] });
      }
    },
    change: function(r){
      for(;;){
        var a = usual(); a.pt = r.pick([25, 30, 35, 40]); a.pl = r.pick([100, 100, 95, 105]); var ch = r.pick(CHANGES), b = clone(a); ch.f(b); var oa = out(a), ob = out(b), d = ob.d - oa.d; if(Math.abs(d) > 1.9 && Math.abs(d) < 5) continue;
        var key = Math.abs(d) <= 1.9 ? 'same' : d > 0 ? 'more' : 'less', tell = ch.why(a, b);
        return base('change', { st: a, after: b, change: ch.id, key: key, answer: key, practice: '6', level: 'analyze', diff: 2,
          text: 'Hemoglobin leaves the lungs ' + r0(oa.l) + '% full and the muscle ' + r0(oa.t) + '% full, so ' + pts(oa.l, oa.t) + ' of every 100 sites unload. ' + ch.t(a) + ' All else stays the same. How many sites unload now?', todo: 'Think about loading and unloading.',
          options: [['more', 'More'], ['same', 'About as many (within 2)'], ['less', 'Fewer']].map(function(o){ return { key: o[0], t: o[1] }; }),
          hints: ['Ask two things: how full does it get in the lungs, and how full does it stay in the muscle?', tell],
          solution: [tell, 'Lungs: ' + r0(oa.l) + '% before, ' + r0(ob.l) + '% now. Muscle: ' + r0(oa.t) + '% before, ' + r0(ob.t) + '% now.', pts(ob.l, ob.t) + ' of every 100 sites unload, where it was ' + pts(oa.l, oa.t) + '.'] });
      }
    },
    make: function(r){
      for(;;){
        var a = usual(); a.pl = r.pick([100, 100, 90, 80]); a.pt = r.pick([25, 30, 35, 40]); var from = out(a).d, way = { ph: r.pick(PHS), bpg: r.pick(BPGS) }, w = clone(a); w.ph = way.ph; w.bpg = way.bpg; var o = out(w), T = Math.round(o.d); if(Math.abs(T - from) < 9 || Math.abs(o.d - T) > 0.45) continue;
        var up = T > from;
        return base('make', { st: a, target: T, tol: 3, way: way, wayD: o.d, key: T, practice: '6', level: 'analyze', diff: 2,
          text: 'With the usual acid and BPG, hemoglobin here unloads ' + pts(out(a).l, out(a).t) + ' of every 100 sites. Set the BPG and the acid so that it unloads ' + T + ', give or take 3.', todo: 'Set the two knobs on the picture, then press Check.',
          hints: [up ? 'It must hold oxygen less tightly in the muscle. What favors the T state?' : 'It must hold oxygen more tightly in the muscle. What favors the R state?', 'One way is pH ' + pH(way.ph) + ' in the muscle and ' + way.bpg + ' mM BPG.'],
          solution: [up ? 'Acid and BPG both favor the T state, so either one makes more oxygen come off.' : 'Less acid and less BPG both favor the R state, so less oxygen comes off.', 'At pH ' + pH(way.ph) + ' and ' + way.bpg + ' mM BPG the half point in the muscle is ' + mm(p50(w, 't')) + ' mmHg, and ' + pts(o.l, o.t) + ' of every 100 sites unload.', 'Other pairs work too. BPG acts in the lungs as well, but there the curve is nearly flat.'] });
      }
    }
  };
  function half(b, w){ return mm(p50(b, w || 't')) + ' mmHg'; }
  var CHANGES = [
    { id: 'acid', f: function(b){ b.ph = 7.2; }, t: function(){ return 'The muscle works hard, and its pH falls to 7.2.'; }, why: function(a, b){ return 'Acid favors the T state, so the half point in the muscle rises to ' + half(b) + '. Back in the lungs the pH is 7.4 again, and hemoglobin fills as before.'; } },
    { id: 'acid2', f: function(b){ b.ph = 7.1; }, t: function(){ return 'More CO<sub>2</sub> from the muscle makes its pH fall to 7.1.'; }, why: function(a, b){ return 'CO<sub>2</sub> makes acid, and acid favors the T state. The half point in the muscle rises to ' + half(b) + '.'; } },
    { id: 'base', f: function(b){ b.ph = 7.6; }, t: function(){ return 'The pH in the muscle rises to 7.6.'; }, why: function(a, b){ return 'With fewer protons the R state is favored. The half point in the muscle falls to ' + half(b) + ', so hemoglobin holds on.'; } },
    { id: 'bpgUp', f: function(b){ b.bpg = 9; }, t: function(){ return 'After weeks on a mountain, back at sea level, the BPG in the red cells is 9 mM and not 5.'; }, why: function(a, b){ return 'BPG holds the T state together, so the half point rises to ' + half(b) + '. In the lungs the curve is nearly flat, so little is lost there.'; } },
    { id: 'stored', f: function(b){ b.bpg = 0.5; }, t: function(){ return 'The blood was stored for weeks, and its BPG has fallen from 5 to 0.5 mM.'; }, why: function(a, b){ return 'Without BPG to hold the T state, the half point falls to ' + half(b) + '. Hemoglobin fills well and lets go of little.'; } },
    { id: 'work', f: function(b){ b.pt = 15; }, t: function(a){ return 'The oxygen pressure in the muscle falls from ' + a.pt + ' to 15 mmHg.'; }, why: function(){ return 'The curve is steep at these pressures. As oxygen leaves, the sites that are left let go more easily.'; } },
    { id: 'pureO2', f: function(b){ b.pl = 120; }, t: function(a){ return 'The oxygen pressure in the lungs rises from ' + a.pl + ' to 120 mmHg.'; }, why: function(a){ return 'At ' + a.pl + ' mmHg hemoglobin is already almost full, so there is hardly any room for more.'; } },
    { id: 'hill', f: function(b){ b.pl = 80; }, t: function(a){ return 'The oxygen pressure in the lungs falls from ' + a.pl + ' to 80 mmHg.'; }, why: function(){ return 'The top of the curve is nearly flat. Hemoglobin still fills almost as well at 80 mmHg.'; } },
    { id: 'thin', f: function(b){ b.pl = 50; }, t: function(a){ return 'On a very high mountain the oxygen pressure in the lungs falls from ' + a.pl + ' to 50 mmHg.'; }, why: function(){ return 'At 50 mmHg the curve is no longer flat, so hemoglobin leaves the lungs less full. The muscle empties it to the same level as before.'; } },
    { id: 'myo', f: function(b){ b.k = 'mb'; }, t: function(){ return 'Suppose the blood carried myoglobin in place of hemoglobin.'; }, why: function(){ return 'Myoglobin is half full at 2.8 mmHg. The muscle has far more than that, so myoglobin keeps nearly all of its oxygen.'; } },
    { id: 'alone', f: function(b){ b.k = 'one'; }, t: function(){ return 'Suppose the four sites stopped helping each other, with the half point still at 26 mmHg.'; }, why: function(){ return 'Without cooperativity the curve is a plain hyperbola. It fills less in the lungs and empties less in the muscle.'; } }
  ];

  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  var LAST = { full: 'Not yet. Take pressure / ' + PH + ', raise it to the Hill coefficient, then divide by one more than itself.', deliver: 'Not yet. Find the saturation at each pressure with the Hill equation, then subtract.', bohr: 'Not yet. Multiply 0.48 by the change in pH, then multiply the old half point by 10 to that power.', hill: 'Not yet. The slope is the change in log(full / empty) divided by the change in log pressure.' };
  function check(p, a){
    if(p.type === 'make'){
      var d = out(a).d, miss = d - p.target; if(Math.abs(miss) <= p.tol) return { ok: true, why: [], d: d };
      return { ok: false, d: d, why: ['It unloads ' + pts(out(a).l, out(a).t) + ' of every 100 sites. ' + (miss < 0 ? 'More has to come off, so favor the T state.' : 'Less has to come off, so favor the R state.')] };
    }
    if(p.options){
      if(a == null) return { blank: true, why: ['Choose an answer first.'] }; if(a === p.answer) return { ok: true, why: [] };
      return { ok: false, why: [p.answer === 'same' ? 'Look at the curve where the change happens. Is it steep or flat there?' : a === 'same' ? 'It does change. Which end of the trip is different now, the lungs or the muscle?' : 'It goes the other way. Does the change make hemoglobin hold oxygen more tightly or less, and where?'] };
    }
    var v = readNum(a); if(!v) return { blank: true, why: ['Type a number first.'] }; if(isNaN(v.x)) return { blank: true, why: ['Type one number, such as ' + (p.type === 'hill' ? '2.4' : '41') + '.'] };
    var x = v.x, hit = function(y){ return Math.abs(x - y) <= p.tol + 1e-9; }; if(/full|deliver/.test(p.type) && !v.pct && x > 0 && x < 1) x *= 100; // 0.82 means 82%
    if(hit(p.key)) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return hit(m.value); })[0]; if(s) return { ok: false, why: [s.why] };
    if(Math.abs(x - p.key) <= 2.2 * p.tol) return { ok: false, why: ['Close. Keep three digits on the way, and round at the end.'] };
    return { ok: false, why: [LAST[p.type]] };
  }

  M.register('oxygenBindingLab', { P50: P50, N: N, MB: MB, BOHR: BOHR, KB: KB, CAR: CAR, LUNG: LUNG, MUSCLE: MUSCLE, BPGS: BPGS, PHS: PHS, TYPES: TYPES, TOPICS: TOPICS, CHANGES: CHANGES, usual: usual, clone: clone, hill: hill, bpgP50: bpgP50, p50: p50, nOf: nOf, sat: sat, out: out, shares: shares, deal: deal, mm: mm, pts: pts, chain: chain, readNum: readNum, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
