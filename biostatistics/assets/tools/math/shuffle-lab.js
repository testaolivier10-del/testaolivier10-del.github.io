/* Shuffle Lab model: BstMath.shuffleLab (docs/tools-v2-shuffle-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the page, the
   validator (scripts/lib/biostatistics-tool-checks/shuffle-lab.mjs) and the test run this code.

   A study d = { v: whole numbers, one for each plant, the first n1 got the treatment; n1; ... }. A deal hands the n1 treatment names to any n1 plants.
   Every deal is known by s, the sum of the plants that hold a treatment name, because gap = s/n1 − (T − s)/n2 and T never changes.
     gapOf(d, s), real(d)       the gap of a deal; the real one: { s, a, b, gap }
     ways(d)                    [{ s, c }], how many deals give each sum (counted by adding one plant at a time, so 12,870 deals cost nothing)
     big(d, s, side)            is this deal at least as big as the real one? side 2: either direction, side 1: treated ahead. Whole numbers, so ties are exact
     exact(d, side)             { hits, all, p } over every deal, the real one included
     deal(r, d), sumOf(d, on)   one random deal as a list of true / false; its sum
     say..., pText              the line under the picture.   TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.BstMath, C = G.BstCalc; if(!M || !C) return;
  var ADD = 8;
  function sum(l){ var s = 0; l.forEach(function(x){ s += x; }); return s; }
  function avg(l){ return sum(l) / l.length; }
  function sd(l){ var m = avg(l), s = 0; l.forEach(function(x){ s += (x - m) * (x - m); }); return Math.sqrt(s / (l.length - 1)); }
  function pooled(d){ var a = d.v.slice(0, d.n1), b = d.v.slice(d.n1); return Math.sqrt((sd(a) * sd(a) * (a.length - 1) + sd(b) * sd(b) * (b.length - 1)) / (d.v.length - 2)); }
  function gapOf(d, s){ return s / d.n1 - (sum(d.v) - s) / (d.v.length - d.n1); }
  function real(d){ var s = sum(d.v.slice(0, d.n1)), T = sum(d.v); return { s: s, a: s / d.n1, b: (T - s) / (d.v.length - d.n1), gap: gapOf(d, s) }; }
  function ways(d){
    var D = [{ 0: 1 }], i, k; for(k = 1; k <= d.n1; k++) D.push({}); d.v.forEach(function(x){ for(k = d.n1 - 1; k >= 0; k--) for(i in D[k]) D[k + 1][+i + x] = (D[k + 1][+i + x] || 0) + D[k][i]; });
    return Object.keys(D[d.n1]).map(function(s){ return { s: +s, c: D[d.n1][s] }; }).sort(function(a, b){ return a.s - b.s; });
  }
  function big(d, s, side){ var N = d.v.length, T = sum(d.v), x = N * s - T * d.n1, x0 = N * sum(d.v.slice(0, d.n1)) - T * d.n1; return side === 1 ? x >= x0 : Math.abs(x) >= Math.abs(x0); }
  function exact(d, side){ var h = 0, all = 0; ways(d).forEach(function(w){ all += w.c; if(big(d, w.s, side)) h += w.c; }); return { hits: h, all: all, p: h / all }; }
  function deal(r, d){ var L = d.v.map(function(x, i){ return i < d.n1; }), i, j, t; for(i = L.length - 1; i > 0; i--){ j = Math.floor(r() * (i + 1)); t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
  function sumOf(d, on){ var s = 0; d.v.forEach(function(x, i){ if(on[i]) s += x; }); return s; }

  /* ---- the examples. Heights in cm; the feed adds the same to each fed plant, on top of what it would have reached */
  var A = [19, 24, 16, 22, 27, 20, 17, 23], B = [21, 18, 25, 20, 15, 23, 19, 24];
  var SETS = [
    { id: 'clear', tab: 'Feed works', a: A, b: B, add: 4 },
    { id: 'none', tab: 'Feed does nothing', a: A, b: B, add: 0 },
    { id: 'wild', tab: 'Wild scatter', a: [12, 31, 20, 8, 27, 17, 34, 19], b: [23, 9, 30, 16, 26, 12, 33, 16], add: 4 },
    { id: 'three', tab: '3 against 3', a: [19, 22, 20], b: [21, 18, 20], add: 4 },
    { id: 'odd', tab: 'One odd plant', a: [20, 42, 18, 21, 19, 22, 17, 20], b: [21, 18, 22, 20, 19, 23, 17, 20], add: 0 }
  ];
  function study(set, add){ return { v: set.a.map(function(x){ return x + add; }).concat(set.b), n1: set.a.length, names: ['feed', 'plain'], kind: 'bean', ax: 12, top: Math.max.apply(null, set.a.concat(set.b)) + ADD + 1 }; }

  /* ---- words */
  function f1(x){ return M.fixed(x, 1); }
  function f2(x){ return M.fixed(x, 2); }
  function whole(n){ return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function signed(x){ var t = f1(Math.abs(x)); return +t === 0 ? '0.0' : (x < 0 ? '−' : '+') + t; }
  function pText(p){ return p < 0.001 ? 'less than 0.001' : p < 0.01 ? M.fixed(p, 4) : p < 0.1 ? M.fixed(p, 3) : f2(p); }
  function pShare(k, n){ return k ? k / n < 0.01 ? M.fixed(k / n, 3) : f2(k / n) : 'less than ' + (1 / n < 0.01 ? M.fixed(1 / n, 3) : f2(1 / n)); }
  function bigger(side){ return side === 1 ? 'a gap at least as far ahead as the real one' : 'a gap at least as big as the real one'; }
  function luck(p){ return p < 0.01 ? 'Chance alone hardly ever does that.' : p < 0.05 ? 'Chance alone does that, but not often.' : p < 0.15 ? 'Chance alone does that now and then.' : 'Chance alone does that easily.'; }
  function sayStart(d, moved){ var o = real(d); return (moved ? 'New plants, new gap: ' : 'The fed plants are on average ') + (moved ? signed(o.gap) + ' cm. ' : '[[big|' + f1(Math.abs(o.gap)) + ' cm ' + (o.gap < 0 ? 'shorter' : 'taller') + ']]. ') + 'Could chance do that without any feed? Shuffle the names and see.'; }
  function sayOne(d, s, side){ var g = gapOf(d, s); return 'No plant changed, only the names moved. This time chance alone made a gap of ' + signed(g) + ' cm, ' + (big(d, s, side) ? '[[big|at least as big as the real one]].' : 'smaller than the real one.'); }
  function sayMany(d, k, n, side){ if(n < 20) return '[[big|' + k + ' of ' + n + ']] shuffles made ' + bigger(side) + '. That is too few shuffles to tell. Add 100 more.'; return '[[big|' + k + ' of ' + whole(n) + ']] shuffles made ' + bigger(side) + ', so p is ' + (k ? 'about ' : '') + '[[big|' + pShare(k, n) + ']]. ' + luck(k / n); }
  function sayAll(d, add, side, odd){
    var e = exact(d, side), t = 'Of all ' + whole(e.all) + ' ways to deal the names, [[big|' + whole(e.hits) + ']] ' + (e.hits === 1 ? 'makes ' : 'make ') + bigger(side) + ': p\u00a0=\u00a0[[big|' + pText(e.p) + ']]. '; if(/less/.test(t)) t = t.replace('p\u00a0=\u00a0[[big|less than ', 'p\u00a0<\u00a0[[big|');
    if(odd && add < 2) return t + 'The gap comes from one plant, whichever name it holds.';
    if(e.all === 20 && e.hits <= (side === 1 ? 1 : 2)) return t + 'With three against three, p can never be smaller.';
    if(add > 0 && e.p > 0.1) return t + 'Yet this feed does add ' + add + ' cm. A large p does not show that nothing happened.';
    if(add === 0 && e.p > 0.1) return t + luck(e.p); return t + luck(e.p);
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'read', label: 'p from a pile' }, { value: 'all', label: 'Count every deal' }, { value: 'least', label: 'Smallest possible p' }, { value: 'which', label: 'Which pile?' }, { value: 'mean', label: 'What does p say?' }, { value: 'change', label: 'What changes p?' }];
  var PERM = 'permutation-tests', MEAN = 'p-value-meaning', MIS = 'p-value-misreadings';
  // kind: the plant that is drawn; names: what the labels say; got: how the treatment reads in a sentence; it: the thing that may or may not work
  var ST = [
    { kind: 'bean', pl: 'bean plants', names: ['feed', 'plain'], got: 'get plant feed', it: 'the feed' }, { kind: 'sun', pl: 'sunflowers', names: ['music', 'quiet'], got: 'hear music all day', it: 'the music' }, { kind: 'tomato', pl: 'tomato plants', names: ['warm', 'cool'], got: 'stand on a warm mat', it: 'the warm mat' },
    { kind: 'sun', pl: 'sunflowers', names: ['rain', 'tap'], got: 'get rain water instead of tap water', it: 'the rain water' }, { kind: 'tomato', pl: 'tomato plants', names: ['ash', 'plain'], got: 'get wood ash in the soil', it: 'the ash' }, { kind: 'bean', pl: 'bean plants', names: ['net', 'open'], got: 'grow under a net', it: 'the net' },
    { kind: 'bean', pl: 'bean plants', names: ['worms', 'none'], got: 'stand next to a worm box', it: 'the worm box' }, { kind: 'sun', pl: 'sunflowers', names: ['lamp', 'sun'], got: 'get lamp light at night', it: 'the lamp' }, { kind: 'tomato', pl: 'tomato plants', names: ['fan', 'still'], got: 'stand near a fan', it: 'the fan' }
  ];
  function int(r, a, b){ return a + Math.floor(r() * (b - a + 1)); }
  function make(r, st, n1, n2, m, s, add){ var v = [], i; for(i = 0; i < n1 + n2; i++) v.push(Math.round(clamp(M.normal(r, m, s), Math.max(4, m - 2.2 * s), m + 2.2 * s)) + (i < n1 ? add : 0)); return { v: v, n1: n1, names: st.names, kind: st.kind, ax: 12, top: Math.max(24, Math.max.apply(null, v) + 2) }; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function even(d){ [[0, d.n1], [d.n1, d.v.length]].forEach(function(g){ var l = d.v.slice(g[0], g[1]), n = l.length, x = sum(l) % n; for(var i = 0; i < x; i++) d.v[g[0] + i]--; }); } // whole averages
  function pic(d, o){ return Object.assign({ d: d, side: 2, pile: null, hits: false }, o); }
  function intro(st, d){ var n1 = d.n1, n2 = d.v.length - n1; return 'Lots decide which ' + n1 + ' of ' + (n1 + n2) + ' ' + st.pl + ' ' + st.got + '.'; }
  function slips(L, key, tol){ return L.filter(function(x, i){ return isFinite(x.v) && x.v >= 0 && Math.abs(x.v - key) > tol * 2.05 && L.findIndex(function(y){ return Math.abs(y.v - x.v) < 1e-9; }) === i; }); }
  function list(d, which){ return (which ? d.v.slice(d.n1) : d.v.slice(0, d.n1)).join(', '); }
  function shuf(r, l){ l = l.slice(); for(var i = l.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function hitsOf(d, P, side){ return P.filter(function(s){ return big(d, s, side); }).length; }
  var BOTH = 'Count both directions.', AHEAD = 'Count only gaps in favor of ';
  var GEN = {
    read: function(r){
      for(;;){
        var st = r.pick(ST), n = r.pick([3, 4, 4, 5]), d = make(r, st, n, n, int(r, 14, 22), 1.6 + 1.2 * r(), int(r, 1, 3)), o = real(d), N = r.pick([20, 25, 40, 50]), side = r() < 0.3 ? 1 : 2, P = [], i; if(o.gap <= 0.4) continue; for(i = 0; i < N; i++) P.push(sumOf(d, deal(r, d)));
        var up = hitsOf(d, P, 1), k = hitsOf(d, P, side), two = hitsOf(d, P, 2), edge = P.filter(function(s){ return s === o.s; }).length; if(k < 2 || k > 11 || up < 1 || two === up) continue; d.ax = Math.max(6, Math.ceil(Math.max.apply(null, ways(d).map(function(w){ return Math.abs(gapOf(d, w.s)); })) + 0.5));
        return { type: 'read', topic: PERM, practice: '5', level: 'apply', diff: 1, side: side, N: N, hits: k, pic: pic(d, { side: side, pile: P }), key: k / N, tol: 0.0051, text: intro(st, d) + ' Those plants end up ' + f1(o.gap) + ' cm taller on average. Then the names are shuffled ' + N + ' times, and each shuffle leaves a tile at its gap. What is the ' + (side === 2 ? 'two-sided' : 'one-sided') + ' p-value?',
          todo: (side === 2 ? BOTH : AHEAD + st.it + '.') + ' Each tile is one shuffle.', slips: slips([{ v: side === 2 ? up / N : two / N, w: side === 2 ? 'That counts one end only. Two-sided means both gates.' : 'That counts both ends. Here only gaps in favor of ' + st.it + ' matter.' }, { v: (k - (side === 2 ? P.filter(function(s){ return big(d, s, 2) && Math.abs(Math.abs(gapOf(d, s)) - o.gap) < 1e-9; }).length : edge)) / N, w: 'Tiles exactly at a gate count too: “at least as big”.' }, { v: k, w: 'That is the number of tiles. Divide it by all ' + N + ' shuffles.' }, { v: 1 - k / N, w: 'That is the share of tiles that fall short of the gate. Take the others.' }], k / N, 0.0051),
          hints: ['Find the tiles at a gate or beyond it' + (side === 2 ? ', on both sides.' : ', on the right.'), 'Divide by all ' + N + ' tiles.'], solution: [(side === 2 ? 'At the gates or beyond: ' + up + ' on the right and ' + (two - up) + ' on the left, ' + k + ' tiles.' : 'At the right gate or beyond: ' + k + (k === 1 ? ' tile.' : ' tiles.')), k + ' ÷ ' + N + ' = ' + num(k / N) + '.', 'If ' + st.it + ' did nothing, a gap like this would come up in about ' + Math.round(100 * k / N) + ' of 100 such studies.'] };
      }
    },
    all: function(r){
      for(;;){
        var st = r.pick(ST), n1 = 3, n2 = r.pick([3, 3, 2, 4]), d = make(r, st, n1, n2, int(r, 10, 20), 2 + 1.6 * r(), int(r, 1, 6)), o = real(d), side = n1 === n2 && r() < 0.65 ? 2 : 1, e = exact(d, side); if(o.gap <= 0.4 || e.hits > 6 || Math.max.apply(null, d.v) - Math.min.apply(null, d.v) < 3) continue; d.ax = Math.max(6, Math.ceil(Math.max.apply(null, ways(d).map(function(w){ return Math.abs(gapOf(d, w.s)); })) + 0.5));
        var one = exact(d, 1), N = n1 + n2, two = exact(d, 2);
        return { type: 'all', topic: PERM, practice: '2', level: 'analyze', diff: 3, side: side, pic: pic(d, { side: side, nums: true }), after: 'all', key: e.p, tol: 0.0051, text: intro(st, d) + ' Their heights are ' + list(d, 0) + ' cm. The others reach ' + list(d, 1) + ' cm. List every way to deal the names. What is the exact ' + (side === 2 ? 'two-sided' : 'one-sided') + ' p-value?', todo: (side === 2 ? 'Both directions count.' : 'Only gaps in favor of ' + st.it + ' count.') + ' A fraction is fine.',
          slips: slips([{ v: (e.hits - 1) / e.all, w: 'Did you leave out the real deal? It is one of the ' + e.all + ', and it counts.' }, { v: side === 2 ? one.p : two.p, w: side === 2 ? 'Now count the mirror images too: a gap as big in the other direction.' : 'That counts both directions. Only one is asked for.' }, { v: e.hits, w: 'That is the number of deals. Divide it by all ' + e.all + '.' }, { v: 1 / e.all, w: 'Is the real deal the only one? Look for another set of ' + n1 + ' with a sum of ' + o.s + ' or more.' }], e.p, 0.0051),
          hints: ['There are ' + e.all + ' ways to choose ' + n1 + ' of ' + N + ' plants. The sum of the chosen heights is enough to compare them.', 'The real sum is ' + o.s + '. Start with the tallest plants: which sets of ' + n1 + ' reach ' + o.s + ' or more?' + (side === 2 ? ' Then double, since the groups are equal.' : '')],
          solution: ['Ways to deal: ' + e.all + '. The real group adds up to ' + o.s + ' cm.', one.hits + (one.hits === 1 ? ' deal reaches ' : ' deals reach ') + o.s + ' or more, the real one included.' + (side === 2 ? (one.hits === 1 ? ' It has' : ' Each has') + ' a mirror image, so ' + e.hits + ' in all.' : ''), 'p = ' + e.hits + '/' + e.all + ' = ' + num(e.p) + '.'] };
      }
    },
    least: function(r){
      var st = r.pick(ST), side = r() < 0.6 ? 2 : 1, n1 = int(r, 2, 6), n2 = side === 2 ? n1 : int(r, 2, 6), all = C.choose(n1 + n2, n1), key = side / all, d, tol = Math.max(0.00002, key * 0.035), i = 0; do { d = make(r, st, n1, n2, 15, 2.4, 0); d.v = d.v.slice(0, n1).map(function(x){ return x + 9; }).concat(d.v.slice(n1)); } while(exact(d, side).hits !== side && ++i < 200);
      if(exact(d, side).hits !== side){ d.v = d.v.map(function(x, j){ return j < n1 ? 24 + j : 10 + j % 5; }); } d.top = Math.max.apply(null, d.v) + 2; d.ax = Math.max(12, Math.ceil(real(d).gap + 1.5));
      return { type: 'least', topic: PERM, practice: '3', level: 'apply', diff: 2, side: side, n1: n1, n2: n2, pic: pic(d, { side: side }), after: 'all', key: key, tol: tol, text: intro(st, d) + ' All the treated ones grow taller than all the others. No result could be clearer. How small can the ' + (side === 2 ? 'two-sided' : 'one-sided') + ' p-value of a shuffle test be?', todo: 'Count the ways to deal the names. A fraction is fine.',
        slips: slips([{ v: (3 - side) / all, w: side === 2 ? 'The mirror image, with all the tall plants in the other group, is just as big a gap. It counts too.' : 'Only one direction counts here, so the mirror image does not.' }, { v: 0, w: 'Never 0. The real deal is always one of the ways, so at least that one counts.' }, { v: 1 / (n1 + n2), w: 'You divided by the number of plants. Divide by the number of ways to choose ' + n1 + ' of them.' }, { v: side / Math.pow(2, n1 + n2), w: 'That lets each plant toss its own coin. Here exactly ' + n1 + ' names say “' + st.names[0] + '”.' }, { v: 0.05, w: 'A cutoff does not limit p. The number of deals does.' }], key, tol),
        hints: ['How many ways are there to choose ' + n1 + ' of ' + (n1 + n2) + ' plants?', side === 2 ? 'Two deals are as extreme as can be: the real one and its mirror image.' : 'Only the real deal is that extreme.'], solution: ['Ways to choose ' + n1 + ' of ' + (n1 + n2) + ': ' + whole(all) + '.', side === 2 ? 'The real deal and its mirror image are the biggest gaps: 2/' + whole(all) + ' = ' + num(key) + '.' : 'Only the real deal has the biggest gap: 1/' + whole(all) + ' = ' + num(key) + '.', key > 0.05 ? 'So this design can never give p < 0.05, however well ' + st.it + ' works.' : 'So this design can give p < 0.05, if the gap is clear enough.'] };
    },
    which: function(r){
      for(;;){
        var st = r.pick(ST), n = r.pick([6, 8]), s = r.pick([2.5, 3.5, 4.5, 5.5]), d = make(r, st, n, n, int(r, 18, 24), s, int(r, 3, 7)), o = real(d), S = sd(d.v), se = S * Math.sqrt(2 / n), all; if(o.gap < 2.6 || o.gap > 7 || o.gap < se * 1.2 || S > 7 || S < 2.4) continue; all = ways(d); d.ax = 14;
        var keys = shuf(r, ['ok', 'at', 'wide', 'pos']);
        return { type: 'which', topic: PERM, practice: '5', level: 'analyze', diff: 2, gap: o.gap, sd: S, n: n, pic: pic(d, {}), after: 'all', answer: 'ok', text: intro(st, d) + ' The treated ones end up ' + f1(o.gap) + ' cm taller on average, and the ' + 2 * n + ' heights have an SD of ' + f1(S) + ' cm. The names are shuffled 1,000 times. Which pile do the gaps make?', todo: 'The flag marks the real gap.',
          options: keys.map(function(k, i){ return { key: k, t: 'Pile ' + 'ABCD'.charAt(i), aria: { ok: 'centered at 0, most gaps within ' + f1(2 * se) + ' of 0', at: 'centered at the real gap, most gaps within ' + f1(2 * se) + ' of it', wide: 'centered at 0, most gaps within ' + f1(2 * S) + ' of 0', pos: 'all gaps above 0' }[k], curve: k }; }),
          whys: { at: 'That pile sits around the real gap. With shuffled names the treatment has no say, so gaps lie around 0.', wide: 'That is how far single plants scatter. Averages of ' + n + ' scatter less.', pos: 'Shuffled names put the others ahead just as often, so half of the gaps are below 0.' },
          hints: ['If names are dealt by chance, who is ahead on average?', 'The SD of a gap is about ' + f1(S) + ' × √(1/' + n + ' + 1/' + n + ').'], solution: ['Names dealt by chance favor nobody, so the pile sits around 0, with gaps on both sides.', 'Its SD is about ' + f1(S) + ' × √(2/' + n + ') = ' + f1(se) + ' cm, less than that of single plants.'], se: se, ways: all.length };
      }
    },
    mean: function(r){
      for(;;){
        var st = r.pick(ST), n = r.pick([6, 7, 8]), d = make(r, st, n, n, int(r, 15, 22), 2.4 + 2 * r(), int(r, 0, 5)), o = real(d), e = exact(d, 2), k = Math.round(e.p * 100); if(o.gap < 0.6 || k < 1 || k > 60 || k === 50 || k > 12 && r() < 0.5) continue;
        var small = e.p < 0.05, It = cap(st.it), T = [['if', 'If ' + st.it + ' did nothing, about ' + k + '% of deals would give a gap this big or bigger'], ['deals', 'Of 100 deals made by chance alone, about ' + k + ' would give a gap at least this big']], F = [
          ['null', 'The chance that ' + st.it + ' does nothing is ' + k + '%', 'It turns p around. p starts from “' + st.it + ' does nothing” and asks how often such a gap comes up. It cannot say how likely the start is.'], ['works', 'The chance that ' + st.it + ' works is ' + (100 - k) + '%', '1 − p is not the chance that something works. p is about deals made by chance alone.'],
          ['again', 'A new study would find the same with a chance of ' + (100 - k) + '%', 'p says nothing about the next study. That depends on what ' + st.it + ' really does and on how many plants there are.'], ['share', 'About ' + k + '% of the plants would have been as tall without it', 'p counts deals, not plants.'],
          small ? ['much', 'The small p shows that ' + st.it + ' makes a large difference', 'A small p can come from a small difference in a large study. Look at the gap itself.'] : ['zero', 'The large p shows that ' + st.it + ' does nothing', 'A large p says that chance could do this too. That does not show that nothing happened.']];
        var t = r.pick(T), W = [F[4]].concat(shuf(r, F.slice(0, 4)).slice(0, 2)), whys = {}; W.forEach(function(w){ whys[w[0]] = w[2]; });
        return { type: 'mean', topic: k % 2 ? MIS : MEAN, practice: '5', level: 'analyze', diff: 2, k: k, small: small, pic: pic(d, { pile: 'all', hits: true }), answer: t[0], text: intro(st, d) + ' They end up ' + f1(o.gap) + ' cm taller on average. Every deal of the names is tried, and p = ' + f2(k / 100) + '. Which sentence is right?', todo: 'Red: gaps at least as big as the real one.', options: shuf(r, [t].concat(W)).map(function(w){ return { key: w[0], t: w[1] }; }), whys: whys,
          hints: ['p is found by dealing the names at random. What does that take for granted?', 'Look for the “if”, or for “by chance alone”.'], solution: [It + ' plays no part in the shuffles. So p tells how often chance alone makes a gap like this.', 'It does not tell how likely it is that ' + st.it + ' works, nor how much it does.'] };
      }
    },
    change: function(r){
      for(;;){
        var st = r.pick(ST), side = 2, n = r.pick([5, 6, 7]), k = int(r, 2, 4), d = make(r, st, n, n, int(r, 16, 22), 2 + 1.6 * r(), int(r, 2, 4)), what = r.pick(['taller', 'both', 'unit', 'more', 'spread', 'twice', 'side', 'less']); if(what === 'twice'){ n = r.pick([4, 5]); d = make(r, st, n, n, 19, 2.6, int(r, 2, 3)); } if(what === 'spread') even(d);
        var o = real(d), e = exact(d, 2), d2 = { v: d.v.slice(), n1: n, names: d.names, kind: d.kind, ax: 12, top: d.top }, s2 = 2, a = Math.round(o.a), b = Math.round(o.b); if(o.gap < 1.2 || e.p < 0.03 || e.p > 0.4) continue; d.ax = 12;
        if(what === 'taller') d2.v = d.v.map(function(x, i){ return i < n ? x + k : x; }); if(what === 'both') d2.v = d.v.map(function(x){ return x + k; }); if(what === 'side') s2 = 1;
        if(what === 'less'){ if(o.gap < 2.6) continue; k = Math.min(k, Math.floor(o.gap - 0.6)); d2.v = d.v.map(function(x, i){ return i < n ? x - k : x; }); if(k < 1) continue; }
        if(what === 'spread'){ d2.v = d.v.map(function(x, i){ return i < n ? 2 * x - a : 2 * x - b; }); if(Math.min.apply(null, d2.v) < 3) continue; }
        if(what === 'twice'){ d2.v = d.v.slice(0, n).concat(d.v.slice(0, n), d.v.slice(n), d.v.slice(n)); d2.n1 = 2 * n; } d2.top = d.top = Math.max(d.top, Math.max.apply(null, d2.v) + 2);
        var e2 = exact(d2, s2), dir = /both|unit|more/.test(what) ? 'same' : e2.p < e.p ? 'down' : 'up'; if(dir !== 'same' && Math.abs(Math.log(e2.p / e.p)) < 0.35) continue; if(e2.p >= 0.995) continue;
        var Q = { taller: 'Suppose each treated plant had grown ' + k + ' cm more.', less: 'Suppose each treated plant had grown ' + k + ' cm less.', both: 'Suppose all plants, in both groups, had grown ' + k + ' cm more.', unit: 'Suppose all heights are written in millimeters instead.', more: 'Suppose the computer shuffles 100,000 times instead of 10,000.', spread: 'Suppose both averages stay, but every plant stands twice as far from the average of its group.', twice: 'Suppose there were twice as many plants, with the same heights over again in each group.', side: 'Suppose that, before the study, only “taller” had been chosen as a result that counts, so p is one-sided.' }[what];
        var W = { taller: 'The real gap grows by ' + k + ' cm. Shuffled gaps spread a little more too, but fewer of them reach the gate.', less: 'The real gap shrinks by ' + k + ' cm, so more shuffles reach it.', both: 'Every gap, real or shuffled, is a difference. Adding ' + k + ' cm to all plants changes none.', unit: 'Every gap becomes ten times the number, the real one too. The same deals pass the gate.', more: 'More shuffles make p steadier, not smaller. They bring no new plants.', spread: 'The gate stays, but shuffled gaps scatter wider, so more of them pass it.', twice: 'The gate stays, but averages of more plants scatter less, so fewer shuffles reach it.', side: 'Only one end counts now. With equal groups that is half as many deals.' }[what];
        var whys = { down: dir === 'same' ? 'What would have to change for fewer shuffles to pass the gate?' : 'Would fewer shuffles pass the gate, or more?', up: dir === 'same' ? 'What would have to change for more shuffles to pass the gate?' : 'Would more shuffles pass the gate, or fewer?', same: 'Something does change here: ' + (what === 'side' ? 'which end counts.' : /taller|less/.test(what) ? 'the gate moves.' : 'how wide the pile is.') }; delete whys[dir];
        return { type: 'change', topic: what === 'more' ? PERM : MEAN, practice: '6', level: 'analyze', diff: 2, what: what, k: k, p0: e.p, p1: e2.p, d2: d2, s2: s2, pic: pic(d, { pile: 'all', hits: true }), answer: dir, text: intro(st, d) + ' They end up ' + f1(o.gap) + ' cm taller on average, and a shuffle test gives p = ' + num(e.p) + ', two-sided. ' + Q + ' What happens to p?', todo: 'Think of the gate, and of how wide the pile is.',
          options: [{ key: 'down', t: 'It gets smaller' }, { key: 'same', t: what === 'more' ? 'It stays about the same' : 'It stays the same' }, { key: 'up', t: 'It gets larger' }], whys: whys, hints: ['Does the real gap change?', 'Does the pile of shuffled gaps get wider or narrower?'], solution: [W, dir === 'same' ? 'p stays ' + (what === 'more' ? 'close to ' : '') + num(e.p) + '.' : 'p goes from ' + num(e.p) + ' to ' + num(e2.p) + '.'] };
      }
    }
  };
  function num(p){ return p === 1 ? '1' : p < 0.001 ? String(+p.toPrecision(2)) : p < 0.1 ? M.fixed(p, p < 0.01 ? 4 : 3).replace(/0+$/, '').replace(/\.$/, '') : f2(p); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function generate(r, type){ return GEN[type || r.pick(['read', 'all', 'least', 'which', 'mean', 'mean', 'change', 'change'])](r); }
  // 0.08, .08, 0,08, 8% and 2/25 are all the same answer
  function readNum(s){ s = String(s == null ? '' : s).replace(/(\d)[ ,](?=\d{3}(\D|$))/g, function(m, a, b, i, all){ return /\/\s*[\d ,]*$/.test(all.slice(0, i + 1)) ? a : m; }).trim(); if(!s) return null; var f = /(\d+(?:[.,]\d+)?)\s*(?:\/|÷|of|out of)\s*(\d+)/.exec(s); if(f) return +f[2] ? parseFloat(f[1].replace(',', '.')) / +f[2] : NaN; var m = /\d*[.,]?\d+/.exec(s); if(!m) return NaN; var v = parseFloat(m[0].replace(',', '.')); return /%|percent/.test(s) ? v / 100 : v; }
  function check(p, x){
    if(p.options){ if(!x) return { ok: false, blank: true, why: ['Choose an answer first.'] }; return x === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[x] || 'Look again.'] }; }
    var v = readNum(x); if(v === null) return { ok: false, blank: true, why: ['Type a number first.'] }; if(isNaN(v)) return { ok: false, why: ['Type a number like 0.12, or a fraction like 3/25.'] };
    if(Math.abs(v - p.key) <= p.tol + 1e-9) return { ok: true, why: [] }; var s = p.slips.filter(function(q){ return Math.abs(q.v - v) <= Math.min(p.tol, 0.0051) + 1e-9; })[0]; if(s) return { ok: false, why: [s.w] };
    if(v > 1) return { ok: false, why: ['A p-value lies between 0 and 1. Divide by all deals.'] }; return { ok: false, why: [p.type === 'least' ? 'Divide the most extreme deals by the number of ways to choose ' + p.n1 + ' of ' + (p.n1 + p.n2) + '.' : p.type === 'all' ? 'Deals with a gap at least as big as the real one, divided by all deals.' : 'Tiles at a gate or beyond it, divided by all ' + p.N + ' tiles.'] };
  }
  M.shuffleLab = { ADD: ADD, SETS: SETS, TYPES: TYPES, ST: ST, study: study, sum: sum, avg: avg, sd: sd, pooled: pooled, gapOf: gapOf, real: real, ways: ways, big: big, exact: exact, deal: deal, sumOf: sumOf, signed: signed, whole: whole, pText: pText, pShare: pShare, num: num, cap: cap, sayStart: sayStart, sayOne: sayOne, sayMany: sayMany, sayAll: sayAll, generate: generate, check: check, readNum: readNum };
})(typeof window !== 'undefined' ? window : globalThis);
