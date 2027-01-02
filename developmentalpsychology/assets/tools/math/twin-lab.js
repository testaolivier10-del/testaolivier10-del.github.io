/* Twin Lab model: DvpMath.twinLab (docs/tools-v2-twin-lab-brief.md). OWNED BY THIS TOOL ONLY, and written to be adapted:
   nothing here names a street, a house or a course, so Introductory Psychology can put the same model under its own scene.
   Pure functions, no DOM: the page, the validator (scripts/lib/developmentalpsychology-tool-checks/twin-lab.mjs) and the test run it.

   Pairs of twins in homes. One trait with a scale (height in cm here), split the usual way
     V = A + C + E      A genes that add up, C what a pair shares at home, E everything else, including chance
     r(MZ) = (A + C) / V,  r(DZ) = (A / 2 + C) / V,  h2 = 2 (rMZ - rDZ) = A / V
   The student moves C: how different the homes are. A and E never move, and no control sets h2, which is the point:
   heritability is a number about one group in its surroundings, not a dial on the trait.
     A problem may bring its own split instead: st.mix = [A, C, E], so the street shows the study in the question.
     WORLD(st)   { A, C, E, V, rMZ, rDZ, h2, c2, e2, mean }  from the settings
     people(st)  the pairs that are drawn, dealt from standardized, orthogonal draws, so the correlation of the drawn
                 people is the model's r to three decimals (the test checks it)
     line(st), generate(r, type), check(p, a). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.DvpMath;
  if(!M) return;
  var GENES = 50, REST = 20, CMAX = 60, MEAN = 170, PAIRS = 6; // cm², and six pairs of each kind on the screen
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function f1(v){ return M.fixed(v, 1).replace(/\.0$/, ''); }
  function f2(v){ return M.fixed(v, 2); }
  function pc(v){ return Math.round(v * 100) + '%'; }

  /* the settings: C (how different the homes are), apart (each twin of a pair in its own home), food (every home better),
     towns (two towns, the second with worse water) */
  var SET = { c: 30, apart: false, food: 0, towns: false };
  var PRESETS = [
    { id: 'alike', label: 'All homes alike', c: 0 },
    { id: 'unequal', label: 'Very unequal homes', c: CMAX },
    { id: 'food', label: 'Better food for everyone', c: 30, food: 1 },
    { id: 'towns', label: 'Two towns', c: 12, towns: true },
    { id: 'apart', label: 'Raised apart', c: 30, apart: true }
  ];
  function world(st, bare){
    var mx = st.mix, A0 = mx ? mx[0] : GENES, C = mx ? mx[1] : st.c, E0 = mx ? mx[2] : REST, V = A0 + C + E0, sh = st.apart ? 0 : C, rMZ = (A0 + sh) / V, rDZ = (A0 / 2 + sh) / V; // raised apart: a pair shares no home, so its likeness is its genes alone
    var w = { A: A0, C: C, E: E0, V: V, sd: Math.sqrt(V), rMZ: rMZ, rDZ: rDZ, h2: A0 / V, c2: C / V, e2: E0 / V, mean: MEAN + 8 * (+st.food || 0), apart: !!st.apart, towns: !!st.towns, gap: st.towns ? 9 : 0 };
    if(bare) return w;
    var P = people(st, w); w.shown = { rMZ: corr(P.mz, w.towns), rDZ: corr(P.dz, w.towns) }; // what the drawn people say; in two towns it is read inside a town
    w.shown.h2 = 2 * (w.shown.rMZ - w.shown.rDZ); w.shown.c2 = 2 * w.shown.rDZ - w.shown.rMZ; w.shown.e2 = 1 - w.shown.rMZ; return w;
  }
  /* The people that are drawn. Every part of the model gets its own vector over the pairs; within each kind of twin the
     vectors are standardized (mean 0, variance 1) and made orthogonal to each other inside this small sample, so the
     correlation of the people on the screen is the model's r exactly, not only on average. The test checks it. */
  function std(a){ var n = a.length, m = a.reduce(function(s, x){ return s + x; }, 0) / n, v = Math.sqrt(a.reduce(function(s, x){ return s + (x - m) * (x - m); }, 0) / n); return a.map(function(x){ return (x - m) / v; }); }
  function basis(seed, n, k){ // k standardized vectors over n pairs, orthogonal to each other, so the drawn people's correlation is the model's exactly (n - 1 at most)
    var r = M.rng(seed), out = [], i, j;
    for(i = 0; i < k; i++){
      var a = [], d; for(j = 0; j < n; j++) a.push(M.normal(r)); a = std(a);
      for(j = 0; j < out.length; j++){ d = a.reduce(function(s, x, q){ return s + x * out[j][q]; }, 0) / n; a = std(a.map(function(x, q){ return x - d * out[j][q]; })); }
      out.push(a);
    }
    return out;
  }
  var DEAL = null;
  function deal(){ if(!DEAL) DEAL = { mz: basis(20261230, PAIRS, 5), dz: basis(20261231, PAIRS, 5) }; return DEAL; } // mz: genes, two homes, two unique; dz: shared genes, two homes, two unique (each unique part carries the half of the genes a pair does not share as well)
  function people(st, w){
    w = w || world(st, 1); var D = deal(), sA = Math.sqrt(w.A), sC = Math.sqrt(w.C), sU = Math.sqrt(w.A / 2 + w.E), sE = Math.sqrt(w.E), out = { mz: [], dz: [], w: w }, towns = st.towns ? [0, -w.gap] : [0], i, k;
    for(k = 0; k < towns.length; k++) for(i = 0; i < PAIRS; i++){
      var t = towns[k], hm = st.apart ? [D.mz[1][i], D.mz[2][i]] : [D.mz[1][i], D.mz[1][i]];
      out.mz.push({ i: i, town: t, home: hm, h: [w.mean + t + sA * D.mz[0][i] + sC * hm[0] + sE * D.mz[3][i], w.mean + t + sA * D.mz[0][i] + sC * hm[1] + sE * D.mz[4][i]] });
      var hd = st.apart ? [D.dz[1][i], D.dz[2][i]] : [D.dz[1][i], D.dz[1][i]], g = sA * Math.SQRT1_2 * D.dz[0][i];
      out.dz.push({ i: i, town: t, home: hd, h: [w.mean + t + g + sC * hd[0] + sU * D.dz[3][i], w.mean + t + g + sC * hd[1] + sU * D.dz[4][i]] });
    }
    return out;
  }

  /* the correlation of the drawn pairs, each pair counted both ways round, as a twin study does. inside: take each town's
     own average off first, so the number is the likeness within a town and not the gap between the two. */
  function corr(list, inside){
    var x = [], y = [], i, m = {}, c = {};
    if(inside){ list.forEach(function(p){ m[p.town] = (m[p.town] || 0) + p.h[0] + p.h[1]; c[p.town] = (c[p.town] || 0) + 2; }); Object.keys(m).forEach(function(k){ m[k] /= c[k]; }); }
    list.forEach(function(p){ var o = inside ? m[p.town] : 0; x.push(p.h[0] - o, p.h[1] - o); y.push(p.h[1] - o, p.h[0] - o); });
    var n = x.length, mx = x.reduce(function(s, v){ return s + v; }, 0) / n, my = y.reduce(function(s, v){ return s + v; }, 0) / n, sxy = 0, sx = 0, sy = 0;
    for(i = 0; i < n; i++){ sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) * (x[i] - mx); sy += (y[i] - my) * (y[i] - my); }
    return sxy / Math.sqrt(sx * sy);
  }

  /* ---- words. [[a|...]] is the twins' likeness, [[b|...]] the split. */
  function line(st){
    var w = world(st), P = people(st, w);
    if(w.towns) return 'The same pairs live in both towns, and [[b|' + pc(w.shown.h2) + ' of the differences inside each town]] go with genes. Yet the second town is [[a|' + w.gap + ' cm shorter]], and that gap is in its water, not in its genes. A number inside a group says nothing about a gap between groups.';
    if(w.apart) return 'Each twin of a pair grows up in [[a|a different home]], so nothing they share at home can make them alike. Identical pairs are now [[a|alike by ' + f2(w.shown.rMZ) + ']], which is [[b|the share of genes, ' + pc(w.h2) + ']], read straight off.';
    var what = w.C === 0 ? 'All homes are alike, so nothing a pair shares at home makes them alike: [[b|home ' + pc(w.c2) + ']].' : w.C >= CMAX - 1 ? 'The homes are as unequal as they get here, and sharing one makes pairs more alike: [[b|home ' + pc(w.c2) + ']].' : 'Homes differ, so part of the likeness is the home: [[b|home ' + pc(w.c2) + ']].';
    return (st.food ? 'Everyone eats better, so everyone is taller, and [[b|heritability has not moved: ' + pc(w.h2) + ']]. ' : '') + what + ' Identical pairs are [[a|alike by ' + f2(w.shown.rMZ) + ']] and fraternal pairs by [[a|' + f2(w.shown.rDZ) + ']], so genes take [[b|' + pc(w.h2) + ' of the differences]]' + (st.food ? '.' : ', in these homes.');
  }
  var CARE = 'Invented people and heights. Heritability is about differences within one group, never about one person, and never about a gap between groups.';

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'shares', label: 'Three shares' }, { value: 'predict', label: 'Change the homes' }, { value: 'conc', label: 'Yes or no traits' }, { value: 'allowed', label: 'What may you say?' }, { value: 'gap', label: 'A gap between groups' }, { value: 'broken', label: 'A broken assumption' }];
  var T0 = 'twin-adoption-studies';
  function mixIn(a, b){ Object.keys(b).forEach(function(k){ a[k] = b[k]; }); return a; }
  function base(type, o){ return mixIn({ type: type, topic: T0, practice: '2', level: 'apply', diff: 2 }, o); }
  function choose(r, right, bad){ var o = [{ key: 'ok', t: right }], w = {}; M.shuffle(r, bad.slice()).slice(0, 3).forEach(function(b, i){ o.push({ key: 'w' + i, t: b[0] }); w['w' + i] = b[1]; }); return { options: M.shuffle(r, o), whys: w, answer: 'ok', key: 'ok' }; }
  function typed(key, unit, lab, slips){ return { key: key, unit: unit, lab: lab, tol: unit === '%' ? 0.5 : 0.005, slips: slips.filter(function(m, i){ return isFinite(m.value) && Math.abs(m.value - key) > (unit === '%' ? 0.6 : 0.006) && slips.every(function(q, j){ return j >= i || Math.abs(q.value - m.value) > 1e-9; }); }) }; }
  var TRAITS = [['scores on a reading test', 'score'], ['scores on a memory test', 'score'], ['how tall people are', 'height'], ['how much people sleep', 'hours'], ['scores on a vocabulary test', 'score'], ['how fast people run', 'speed'], ['how outgoing people are', 'score']];
  var COND = [['migraine', 'have migraines'], ['short sight', 'are short sighted'], ['asthma', 'have asthma'], ['hay fever', 'have hay fever'], ['stuttering', 'stutter'], ['flat feet', 'have flat feet']];

  var GEN = {
    /* the notes' method: h2 = 2(rMZ - rDZ), c2 = 2 rDZ - rMZ, e2 = 1 - rMZ */
    shares: function(r){
      for(;;){
        var mz = r.int(40, 95) / 100, dz = r.int(20, Math.round(mz * 100) - 5) / 100, h2 = 2 * (mz - dz), c2 = 2 * dz - mz, e2 = 1 - mz, t = r.pick(TRAITS), ask = r.pick(['h2', 'h2', 'c2', 'e2']);
        if(h2 > 1.0001 || c2 < -0.0001 || h2 < 0.08 || e2 < 0.04) continue;
        if(ask === 'c2' && c2 < 0.05 || ask === 'e2' && e2 < 0.05) continue; // never ask for a share that rounds to nothing
        var key = ask === 'h2' ? h2 : ask === 'c2' ? c2 : e2, lab = { h2: 'Heritability', c2: 'Shared home', e2: 'Everything else' }[ask];
        var p = base('shares', mixIn({ st: { c: 30, mix: [h2 * 100, Math.max(0, c2) * 100, e2 * 100] }, ask: ask, practice: '4', level: 'analyze', diff: 3, text: 'In a twin study of ' + t[0] + ', identical pairs are alike by ' + f2(mz) + ' and fraternal pairs by ' + f2(dz) + '. What is <b>' + lab.toLowerCase() + '</b>?', todo: 'Give a share between 0 and 1, to two decimals.' }, typed(M.round(key, 4), '', lab, [
          { value: mz - dz, why: ask !== 'h2' ? 'That is half of the genetic share, not what the question asks for.' : 'Fraternal twins share half of the varying genes, so the gap between the two shows only half of the genetic part. Double it.' },
          { value: dz, why: 'That is the likeness of fraternal pairs, not a share of the differences.' },
          { value: mz - h2, why: ask === 'h2' ? 'That is what is left for the shared home.' : 'Check which of the three you are asked for.' },
          { value: 1 - dz, why: 'Everything else is what identical pairs do not share: 1 − ' + f2(mz) + '.' }])));
        p.hints = ['Heritability is 2 × (identical − fraternal). The shared home is 2 × fraternal − identical. Everything else is 1 − identical.', ask === 'h2' ? '2 × (' + f2(mz) + ' − ' + f2(dz) + ')' : ask === 'c2' ? '2 × ' + f2(dz) + ' − ' + f2(mz) : '1 − ' + f2(mz)];
        p.solution = ['Heritability: 2 × (' + f2(mz) + ' − ' + f2(dz) + ') = ' + f2(h2) + '.', 'Shared home: 2 × ' + f2(dz) + ' − ' + f2(mz) + ' = ' + f2(c2) + '.', 'Everything else: 1 − ' + f2(mz) + ' = ' + f2(e2) + '. The three add up to 1.', 'In words: in <b>this group, as it lives now</b>, ' + pc(h2) + ' of the differences in ' + t[0] + ' go with genetic differences. Not ' + pc(h2) + ' of any one person.'];
        return p;
      }
    },

    /* change one thing about the homes and say what moves. The start is a random street, and the question asks for one of four numbers */
    predict: function(r){
      var c0 = r.pick([0, 12, 20, 30, 30, 40, 50, CMAX]), k = r.pick(['alike', 'unequal', 'food', 'apart', 'alike', 'unequal']), ask = r.pick(['h2', 'h2', 'c2', 'mz', 'mean']), t = r.pick(TRAITS);
      if(k === 'apart' && c0 === 0) c0 = 30; // homes that are all alike have nothing for a pair to lose
      if(k === 'alike' && c0 === 0 || k === 'unequal' && c0 === CMAX) k = 'food';
      if(k === 'food' || ask === 'mean') t = TRAITS[2]; // only heights are in cm, and only people grow with better food
      var st0 = { c: c0, apart: false, food: 0, towns: false }, st = { c: k === 'alike' ? 0 : k === 'unequal' ? CMAX : c0, apart: k === 'apart', food: k === 'food' ? 1 : 0, towns: false }, w0 = world(st0, 1), w = world(st, 1);
      var val = function(q, x){ return q === 'h2' ? x.h2 : q === 'c2' ? x.c2 : q === 'mz' ? x.rMZ : x.mean; }, a = val(ask, w0), b = val(ask, w);
      var move = b > a + 0.004 ? 'rises' : b < a - 0.004 ? 'falls' : 'does not move', name = { h2: 'heritability', c2: 'the share of the shared home', mz: 'the likeness of identical pairs', mean: 'the average height' }[ask];
      var num = function(x){ return ask === 'mean' ? Math.round(val(ask, x)) + ' cm' : ask === 'mz' ? f2(val(ask, x)) : pc(val(ask, x)); };
      var why = { alike: { h2: 'Nothing is left for the home, so the genetic share of what remains is larger.', c2: 'Homes no longer differ, so none of the differences can come from them.', mz: 'A pair no longer shares a home effect, so its likeness is its genes alone.', mean: 'Making every home alike does not lift everybody.' },
        unequal: { h2: 'Differences made by the homes are added, and they are not genetic.', c2: 'The home now makes a large part of the differences.', mz: 'A shared home makes a pair alike on top of its genes.', mean: 'Spreading the homes out does not change the average.' },
        food: { h2: 'Everybody moves up by the same amount, so no share of the differences changes.', c2: 'The same: the spread is untouched.', mz: 'Adding the same to both twins leaves their likeness alone.', mean: 'Every home eats better, so everybody grows.' },
        apart: { h2: 'Heritability belongs to the group, not to who lives with whom. What changes is what a pair shares.', c2: 'The homes still differ in the group; these pairs simply do not share one.', mz: 'What a pair shared at home is gone from their likeness.', mean: 'Moving twins between homes does not change the average.' } }[k][ask];
      var right = cap(name) + ' ' + move + (move === 'does not move' ? '' : ', from ' + num(w0) + ' to ' + num(w));
      var alts = move === 'does not move' ? ['rises', 'falls'] : [move === 'rises' ? 'falls' : 'rises', 'does not move'];
      var bad = alts.map(function(m){ return [cap(name) + ' ' + m, (m === 'does not move' ? 'It does move. ' : move === 'does not move' ? 'It stays where it was. ' : 'The other way round. ') + why]; }).concat([
        b > 0.004 && [cap(name) + ' goes to zero', 'Nothing here takes all of it away.'],
        ['The genes themselves change', 'No gene changes here. Only the homes do.'],
        ['Nothing can be said without new data', 'The split says it: ' + why]]).filter(Boolean);
      var txt = { alike: 'Every home becomes exactly as good as every other.', unequal: 'The homes become as unequal as they get here.', food: 'Every home gets better food, and everybody grows 8 cm.', apart: 'Each twin of a pair is raised in a different home.' }[k];
      return base('predict', mixIn(choose(r, right, bad), { st: st, from: st0, kind: k, ask: ask, practice: '6', level: 'analyze', diff: 3,
        text: 'A twin study of ' + t[0] + ' gives genes ' + pc(w0.h2) + ', shared home ' + pc(w0.c2) + ' and everything else ' + pc(w0.e2) + '. ' + txt + ' What happens to <b>' + name + '</b>?',
        todo: 'Predict first, then try it on the street.', hints: ['Heritability is the genetic share of <b>the differences</b>. Which differences does this change?', why],
        solution: ['Before: genes ' + pc(w0.h2) + ', shared home ' + pc(w0.c2) + ', everything else ' + pc(w0.e2) + '; identical pairs alike by ' + f2(w0.rMZ) + (t === TRAITS[2] ? ', average ' + Math.round(w0.mean) + ' cm.' : '.'),
          'After: ' + pc(w.h2) + ', ' + pc(w.c2) + ', ' + pc(w.e2) + '; ' + f2(w.rMZ) + (t === TRAITS[2] ? ', ' + Math.round(w.mean) + ' cm.' : '.'), cap(name) + ' ' + move + '. ' + why] }));
    },

    conc: function(r){
      for(;;){
        var c = r.pick(COND), nMZ = r.pick([40, 50, 60, 75, 80, 100, 120]), nDZ = r.pick([60, 80, 90, 100, 110, 150]), pMZ = r.int(25, 80), pDZ = r.int(8, Math.max(9, pMZ - 12)), kMZ = Math.round(nMZ * pMZ / 100), kDZ = Math.round(nDZ * pDZ / 100);
        if(kMZ / nMZ * 100 !== pMZ || kDZ / nDZ * 100 !== pDZ || pMZ > 95) continue;
        var ask = r.pick(['mz', 'dz', 'mz']), key = ask === 'mz' ? pMZ : pDZ, n = ask === 'mz' ? nMZ : nDZ, k = ask === 'mz' ? kMZ : kDZ, other = ask === 'mz' ? kDZ : kMZ;
        var p = base('conc', mixIn({ st: { c: 30 }, ask: ask, practice: '4', text: 'In invented data on ' + c[0] + ', ' + kMZ + ' of ' + nMZ + ' identical pairs and ' + kDZ + ' of ' + nDZ + ' fraternal pairs are pairs in which <b>both</b> twins ' + c[1] + '. What is the concordance rate for <b>' + (ask === 'mz' ? 'identical' : 'fraternal') + '</b> pairs?', todo: 'A rate, not a count.' }, typed(key, '%', 'Concordance', [
          { value: other, why: 'That is the count of the other kind of pair, and counts are not rates.' }, { value: k, why: 'That is a count of pairs. Divide by how many pairs there are.' },
          { value: M.round(n / k * 100, 1), why: 'Turn it the other way round: the pairs in which both have it, out of all the pairs.' }])));
        p.hints = ['Concordance is the share of pairs in which both twins have it.', k + ' ÷ ' + n];
        p.solution = ['Identical: ' + kMZ + ' ÷ ' + nMZ + ' = ' + pMZ + '%. Fraternal: ' + kDZ + ' ÷ ' + nDZ + ' = ' + pDZ + '%.', (nMZ === nDZ ? 'The rates are compared, never the counts, because the two groups of pairs need not be the same size.' : 'The rates are compared, never the counts: there are ' + (nMZ > nDZ ? nMZ - nDZ : nDZ - nMZ) + ' more ' + (nMZ > nDZ ? 'identical' : 'fraternal') + ' pairs than the other kind.'), 'The identical rate is the higher one, so genes contribute. It is below 100%, so something other than the DNA they share contributes as well.'];
        return p;
      }
    },

    allowed: function(r){
      var t = r.pick(TRAITS), h = r.int(40, 80) / 100, who = r.pick(['this country', 'this city', 'the people in the study', 'this group of twins']);
      var right = r.pick([['In ' + who + ', about ' + pc(h) + ' of the differences in ' + t[0] + ' go with genetic differences', 'd'], ['A different group, living differently, could give a different number', 'g']]);
      var bad = [['About ' + pc(h) + ' of any one person’s ' + { height: 'height', hours: 'sleep', speed: 'speed', score: 'score' }[t[1]] + ' comes from their genes', 'One person’s result is not split into parts. The number is about differences between people.'],
        ['Since it is heritable, it cannot be changed', 'Height is highly heritable, and the average has risen for a century. A heritable trait can still be moved.'],
        ['Any gap between two groups must be genetic too', 'A number inside a group says nothing about a gap between groups. The groups may live differently.'],
        ['The number is a fact about ' + t[0] + ', the same everywhere', 'It depends on the group, its age and its surroundings.'],
        ['The rest, ' + pc(1 - h) + ', comes from parenting', 'What is left is everything that is not genetic, which includes chance, illness, friends and measuring error.']];
      return base('allowed', mixIn(choose(r, right[0], bad), { st: { c: 30, mix: [h * 100, (1 - h) * 50, (1 - h) * 50] }, practice: '6', level: 'analyze', diff: 3, text: 'A twin study of ' + t[0] + ' gives a heritability of ' + f2(h) + '. Which sentence may the report use?', todo: 'Say no more than a heritability can carry.', hints: ['A heritability is about differences between people, in one group, as it lives now.', 'Which of the four stays inside that?'],
        solution: ['Heritability is the share of the <b>differences</b> in a group that goes with genetic differences.', 'So it is not a share of one person, not a verdict on what can change, and not an explanation of a gap between groups.', 'It also belongs to the group that was studied, and to the way that group lives.'] }));
    },

    gap: function(r){
      var g = r.pick([['two towns', 'the water in one of them carries lead'], ['two schools', 'one of them has no lunch'], ['two villages', 'one is much poorer'], ['two groups of children', 'one group was born in a famine year']]), h = r.int(60, 85) / 100, cm = r.int(4, 12);
      var right = 'No: a heritability inside each group cannot explain the gap between them';
      var bad = [['Yes: the trait is heritable, so the gap must be genetic too', 'Heritability inside a group says nothing about a gap between groups.'],
        ['Yes, because ' + pc(h) + ' is a large number', 'The size of the number does not change what it is about.'],
        ['Only if both groups have the same heritability', 'Even then it would not. Both numbers are about differences inside a group.'],
        ['No, because heritability is never above 0.5 in people', 'Heritabilities above 0.5 are common. That is not the reason.']];
      return base('gap', mixIn(choose(r, right, bad), { st: { c: 12, towns: true }, practice: '6', level: 'analyze', diff: 3, text: 'In each of ' + g[0] + ', heritability of height is ' + f2(h) + ', and the second is ' + cm + ' cm shorter on average. Someone says the gap must be genetic. Is that right?', todo: 'What is a heritability a number about?', hints: ['Both numbers describe differences <b>inside</b> a group.', 'What could make everyone in one group shorter?'],
        solution: ['Inside each group, most of the differences go with genes, which is what ' + f2(h) + ' says.', 'The gap of ' + cm + ' cm is between the groups, and here ' + g[1] + '.', 'Two groups can each be highly heritable and still differ for a reason that has nothing to do with genes. The tool shows it: the same genes, two towns, one gap.'] }));
    },

    broken: function(r){
      var t = r.pick(TRAITS), n = r.pick([120, 240, 380, 500, 640]), pl = r.pick(['one wealthy country', 'one university town', 'families who answered an advertisement', 'one well off suburb']), h = r.int(55, 85) / 100;
      var C = [
        { why: 'equal', text: 'The identical pairs were dressed alike, kept in one class and often taken for each other. The fraternal pairs were not. The study measures ' + t[0] + '.', note: 'If identical pairs share more than fraternal pairs beyond their genes, that extra likeness is counted as genes, and heritability comes out too high.' },
        { why: 'equal', text: 'Parents of the ' + n + ' identical pairs say they treat them as one child; parents of the fraternal pairs say they treat them as two.', note: 'The design assumes the two kinds of pairs share their surroundings to the same degree. Here they do not.' },
        { why: 'place', text: 'An adoption agency placed each child with a family that resembled the birth family in income and schooling.', note: 'An adoption study works by pulling genes and home apart. Homes chosen to match the birth family are not apart.' },
        { why: 'place', text: 'Children of musical birth parents were placed, as far as possible, with musical adoptive families, and the study measures musical skill.', note: 'Likeness to the birth family can now come from the home as well, so the genetic reading is too high.' },
        { why: 'range', text: 'All ' + n + ' families in the study come from ' + pl + ', and none of them is poor.', note: 'Homes that are all much alike cannot make people differ, so little is left for the home and heritability comes out high. It is high in <b>these</b> homes.' },
        { why: 'range', text: 'A study of ' + n + ' pairs in ' + pl + ' reports ' + f2(h) + ' and calls it “the heritability of ' + t[0] + '”.', note: 'A heritability belongs to the group that was measured and to the way it lives. Another group can give another number.' },
        { why: 'zyg', text: 'Twins were asked whether they are identical, and nobody checked.', note: 'If some fraternal pairs are counted as identical, the two likeness numbers move toward each other and heritability comes out too low.' },
        { why: 'zyg', text: 'Pairs were called identical whenever they looked alike to the research assistant.', note: 'Looks are not zygosity. Pairs land in the wrong group, and the two numbers move toward each other.' }
      ], c = r.pick(C), N = { equal: 'Equal environments: identical pairs may be treated more alike', place: 'Selective placement: genes and home are tied together again', range: 'Range: conditions that are not in the study cannot show their effect', zyg: 'Pairs are put in the wrong group' };
      var bad = Object.keys(N).filter(function(k){ return k !== c.why; }).map(function(k){ return [N[k], { equal: 'That one is about the two kinds of twins being treated differently.', place: 'That one is about an agency choosing homes that match the birth family.', range: 'That one is about the homes in a study being all much alike.', zyg: 'That one is about identical and fraternal pairs being muddled.' }[k]]; });
      bad.push(['The study has too few pairs', 'More pairs would give the same answer, more precisely. This is not about chance.']);
      return base('broken', mixIn(choose(r, N[c.why], bad), { st: { c: 30 }, kind: c.why, practice: '6', level: 'analyze', diff: 3, text: c.text + ' Which weak point of the design is this?', todo: 'Name the assumption that is broken.',
        hints: ['Which step of the design does this spoil?', c.note.split('. ')[0].replace(/<[^>]+>/g, '') + '.'], solution: [N[c.why] + '.', c.note] }));
    }
  };
  var TOPIC = { gap: 'gene-environment-interplay' };
  function generate(r, type){ var p = GEN[type && GEN[type] ? type : r.pick(TYPES).value](r); p.topic = TOPIC[p.type] || T0; return p; }
  function readNum(raw){ var s = String(raw == null ? '' : raw).trim().toLowerCase().replace(/[−–—]/g, '-').replace(/^(about|~|≈)\s*/, '').replace(/\s*(per ?cent|%)\s*$/, '').replace(/\s+/g, ''); if(!s) return String(raw || '').trim() ? NaN : null; s = s.replace(',', '.'); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    var v = readNum(a); if(v == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(v)) return { blank: true, why: ['Type one number, such as ' + (p.unit === '%' ? '40' : '0.40') + '.'] };
    if(p.unit === '%' && v > 0 && v <= 1 && Math.abs(v * 100 - p.key) <= p.tol) v = v * 100; // a share typed where a percentage was asked
    if(p.unit === '' && v > 1 && Math.abs(v / 100 - p.key) <= p.tol) v = v / 100;
    if(Math.abs(v - p.key) <= p.tol) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return Math.abs(v - m.value) <= (p.unit === '%' ? 0.6 : 0.006); })[0]; if(s) return { ok: false, why: [s.why] };
    return { ok: false, why: [p.unit === '%' ? 'Not yet. Count the pairs in which both twins have it, and divide by all the pairs of that kind.' : 'Not yet. Heritability is 2 × (identical − fraternal), the shared home 2 × fraternal − identical, and everything else 1 − identical.'] };
  }

  /* Numbers that are not invented, on "?" of the page: Polderman 2015 (2,748 publications, average heritability 49%), Haworth 2010
     (41% at 9, 55% at 12, 66% at 17), Jelenkovic 2016 (143,390 twin pairs born 1886 to 1994: heritability of height 0.69 to 0.84 in men
     and 0.53 to 0.78 in women, with no clear trend while people grew taller). Everything on the street is invented. */
  M.register('twinLab', { A0: GENES, E0: REST, CMAX: CMAX, MEAN: MEAN, PAIRS: PAIRS, SET: SET, PRESETS: PRESETS, CARE: CARE, world: world, people: people, corr: corr, deal: deal, line: line, f1: f1, f2: f2, pc: pc, TYPES: TYPES, TOPIC: TOPIC, readNum: readNum, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
