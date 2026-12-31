/* True n Lab model: BstMath.trueNLab (docs/tools-v2-true-n-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the page, the
   validator (scripts/lib/biostatistics-tool-checks/true-n-lab.mjs) and the test run this code.

   Two sides with 30 plants each. One side gets a pack that does nothing, and it is given to whole chambers, k on each side.
     value = mean + sd (√icc · chamber + √(1 − icc) · plant),   chamber and plant standard normal, so icc is the chambers' share of the scatter
     grow(k, icc, luck)    { v: [30 values, 30 values], u: [k chamber means, k], c: the chambers' own part, a: plants test, b: chambers test }
     luck(r)               the drawn numbers behind one study, kept while k or icc moves; study(k, icc, r) = grow with fresh luck
     test(x, y)            pooled t on two lists: { t, df, p, d }, or null when a list has one member (nothing to judge the gap by)
     many(k, icc, n, r)    n studies: [{ a: p counting plants, b: p counting chambers or null }]
     ALARM[icc * 10][i]    false alarms in 100 when plants are counted, k = KS[i] (20,000 studies each; the test runs them again)
     say(...), sayMany(...) the line under the picture.   TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.BstMath, C = G.BstCalc; if(!M || !C) return;
  var N = 30, KS = [1, 2, 3, 5, 15, 30], ICC = [0, 0.1, 0.2, 0.3, 0.4, 0.5];
  var ALARM = [[5, 5, 5, 5, 5, 5], [34, 21, 16, 11, 6, 5], [49, 35, 25, 17, 7, 5], [59, 42, 33, 22, 9, 5], [66, 50, 39, 27, 10, 5], [72, 54, 44, 32, 11, 5]];
  var KINDS = {
    plant: { u: 'chamber', us: 'chambers', t: 'plant', ts: 'plants', got: 'the pack', none: 'no pack', what: 'height', unit: 'cm', mean: 20, sd: 4.2, small: 'lamp' },
    fish: { u: 'tank', us: 'tanks', t: 'fish', ts: 'fish', got: 'the powder', none: 'no powder', what: 'weight', unit: 'g', mean: 15, sd: 3.1, small: 'water' },
    mouse: { u: 'litter', us: 'litters', t: 'pup', ts: 'pups', got: 'the drops', none: 'no drops', what: 'weight', unit: 'g', mean: 8, sd: 1.6, small: 'mother' }
  };
  function avg(l){ var s = 0; l.forEach(function(x){ s += x; }); return s / l.length; }
  function sd(l){ var m = avg(l), s = 0; l.forEach(function(x){ s += (x - m) * (x - m); }); return l.length > 1 ? Math.sqrt(s / (l.length - 1)) : 0; }
  function test(x, y){ if(x.length < 2 || y.length < 2) return null; var q = C.pooledT(avg(x), sd(x), x.length, avg(y), sd(y), y.length); return { t: q.t, df: q.df, p: q.p.two == null ? q.p : q.p.two, d: avg(x) - avg(y) }; }
  function norm(r, n){ var o = []; for(var i = 0; i < n; i++) o.push(M.normal(r, 0, 1)); return o; }
  function luck(r){ return { c: [norm(r, N), norm(r, N)], e: [norm(r, N), norm(r, N)] }; }
  function unitOf(i, k){ return Math.floor(i * k / N); }
  function grow(k, icc, L, kind){
    var K = KINDS[kind || 'plant'], a = Math.sqrt(icc), b = Math.sqrt(1 - icc), o = { k: k, icc: icc, v: [], u: [], c: [] };
    for(var s = 0; s < 2; s++){ var v = [], u = [], j; for(var i = 0; i < N; i++) v.push(K.mean + K.sd * (a * L.c[s][unitOf(i, k)] + b * L.e[s][i])); for(j = 0; j < k; j++) u.push(avg(v.slice(j * N / k, (j + 1) * N / k))); o.v.push(v); o.u.push(u); o.c.push(L.c[s].slice(0, k).map(function(x){ return a * x; })); }
    o.a = test(o.v[0], o.v[1]); o.b = test(o.u[0], o.u[1]); return o;
  }
  function study(k, icc, r, kind){ return grow(k, icc, luck(r), kind); }
  function many(k, icc, n, r){ var o = []; for(var i = 0; i < n; i++){ var g = study(k, icc, r); o.push({ a: g.a.p, b: g.b ? g.b.p : null }); } return o; }
  function alarms(L, key){ return L.filter(function(x){ return x[key] !== null && x[key] < 0.05; }).length; }
  function fromSeed(seed){ return luck(M.rng(seed)); }
  var SETS = [
    { id: 'one', tab: 'One chamber each', kind: 'plant', k: 1, icc: 0.3, seed: 12 },
    { id: 'five', tab: 'Five each', kind: 'plant', k: 5, icc: 0.3, seed: 12 },
    { id: 'all', tab: 'One plant per chamber', kind: 'plant', k: 30, icc: 0.3, seed: 12 },
    { id: 'alike', tab: 'Lamps all alike', kind: 'plant', k: 1, icc: 0, seed: 12 },
    { id: 'fish', tab: 'Fish in tanks', kind: 'fish', k: 3, icc: 0.4, seed: 26 },
    { id: 'mice', tab: 'Mice in litters', kind: 'mouse', k: 5, icc: 0.5, seed: 12 }
  ];

  /* ---- words */
  function p3(p){ return p < 0.001 ? 'less than 0.001' : p < 0.1 ? M.fixed(p, 3) : M.fixed(p, 2); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function say(g, kind){
    var K = KINDS[kind], bad = g.a.p < 0.05, k = g.k, one = K[k === 1 ? 'u' : 'us'];
    if(k === N) return 'Each ' + K.t + ' has its own ' + K.u + ', so both counts are the same and both are fair' + (bad ? '. This alarm is plain bad luck: it comes about 5 times in 100.' : '.');
    if(k === 1) return (bad ? 'Counting ' + K.ts + ', ' + K.got + ' seems to work, but it does nothing. ' : 'Counting ' + K.ts + ' finds nothing this time. ') + 'Only [[good|one ' + K.u + ']] got it, so ' + K.got + ' and that ' + K.u + ' cannot be told apart. No test can.';
    if(bad && g.b.p < 0.05) return 'Both counts are fooled this time. With [[good|' + k + ' ' + one + ']] a side that happens about 5 times in 100. Counting ' + K.ts + ' is fooled far more often: run it 100 times.';
    if(bad) return 'Counting [[bad|30 ' + K.ts + ']] a side, something that does nothing seems to work. Counting the [[good|' + k + ' ' + K.us + ']] that got it, there is no sign of that.';
    return 'This time neither count is fooled. Grow again, or run it 100 times to see how often counting ' + K.ts + ' goes wrong.';
  }
  function sayMany(L, k, kind){ var K = KINDS[kind], a = alarms(L, 'a'), b = alarms(L, 'b'), h = 'In ' + L.length + ' studies of something that does nothing, counting [[bad|' + K.ts + ']] finds an effect [[bad|' + a + ' times]]. '; if(k === 1) return h + 'With one ' + K.u + ' a side there is no fair count to compare with.'; if(k === N) return h + 'That is close to the 5 that a fair test allows. Here ' + K.ts + ' and ' + K.us + ' are the same count.'; return h + 'Counting [[good|' + K.us + ']] does so [[good|' + b + (b === 1 ? ' time' : ' times') + ']]. A fair test allows about 5.'; }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'what', label: 'What is n?' }, { value: 'can', label: 'Can it be tested?' }, { value: 'avg', label: 'Average, then test' }, { value: 'pay', label: 'Choose the design' }, { value: 'rep', label: 'New animal or same again?' }, { value: 'slip', label: 'Find the slip' }, { value: 'alarm', label: 'How often fooled?' }];
  var REP = 'randomization-replication', NEST = 'nested-random-effects';
  // art: what stands in the boxes. u, us: what got the treatment; t, ts: what was measured. lot, hand: how it was given; solo: one of each; meas: what was measured
  var ST = [
    { art: 'mouse', u: 'litter', us: 'litters', t: 'pup', ts: 'pups', lot: '{N} pregnant mice are assigned by lot: {k} get a new food, {k} the usual one.', hand: 'The {k} pregnant mice that are caught first get a new food, the other {k} the usual one.', solo: 'One pregnant mouse gets a new food, another the usual one.', meas: 'In each litter, {m} pups are weighed.', why: 'The mother got the food. Her pups share her, so they are one unit.' },
    { art: 'fish', u: 'tank', us: 'tanks', t: 'trout', ts: 'trout', lot: 'Lots decide which {k} of {N} tanks get warmer water.', hand: 'The {k} tanks by the window get warmer water, the {k} by the wall do not.', solo: 'One tank gets warmer water, one stays cold.', meas: 'In each tank, {m} trout are weighed.', why: 'The water was warmed for a whole tank. All its trout swim in it.' },
    { art: 'plant', u: 'chamber', us: 'chambers', t: 'bean plant', ts: 'bean plants', lot: 'By lot, {k} of {N} growth chambers are set to 25 °C and {k} to 20 °C.', hand: 'The {k} newest growth chambers are set to 25 °C, the {k} older ones to 20 °C.', solo: 'One growth chamber is set to 25 °C, one to 20 °C.', meas: 'In each chamber, {m} bean plants are measured.', why: 'A chamber gets a temperature. The plants in it share the same lamp and air.' },
    { art: 'person', u: 'classroom', us: 'classrooms', t: 'child', ts: 'children', lot: 'Lots decide which {k} of {N} classrooms use a new reading program.', hand: 'The {k} classrooms whose teachers ask for it use a new reading program, {k} others do not.', solo: 'One classroom uses a new reading program, one does not.', meas: 'In each classroom, {m} children take a reading test.', why: 'The program was given to a classroom. Its children share a teacher.' },
    { art: 'gauge', u: 'person', us: 'people', t: 'reading', ts: 'readings', lot: 'Of {N} people, {k} are drawn by lot to walk every day. The others go on as before.', hand: 'Of {N} people, the {k} who like the idea walk every day. The others go on as before.', solo: 'One person walks every day, another goes on as before.', meas: 'Each person’s blood pressure is read {m} times.', why: 'A person walks or does not. More readings of one person are not more people.' },
    { art: 'slice', u: 'rat', us: 'rats', t: 'brain slice', ts: 'brain slices', lot: 'By lot, {k} of {N} rats get a drug, the others salt water.', hand: 'The {k} heaviest of {N} rats get a drug, the others salt water.', solo: 'One rat gets a drug, another salt water.', meas: 'From each rat, {m} brain slices are measured.', why: 'The drug went into a rat. Its slices all come from the same brain.' },
    { art: 'photo', u: 'flask', us: 'flasks', t: 'photo', ts: 'photos', lot: 'Cells are grown on their own in {N} flasks. By lot, {k} flasks get a drug.', hand: 'Cells are grown on their own in {N} flasks. The {k} that grew best get a drug.', solo: 'Cells are grown in two flasks. One gets a drug.', meas: 'In each flask, cells are counted in {m} photos.', why: 'A flask gets the drug. Its photos show the same cells’ neighbors.' },
    { art: 'jar', u: 'field', us: 'fields', t: 'soil sample', ts: 'soil samples', lot: 'By lot, {k} of {N} fields get compost.', hand: 'The {k} fields next to the farm get compost, {k} others do not.', solo: 'One field gets compost, one does not.', meas: 'Worms are counted in {m} soil samples from each field.', why: 'Compost was spread on a field. Its samples share that field’s soil.' },
    { art: 'person', u: 'ward', us: 'wards', t: 'patient', ts: 'patients', lot: 'Lots decide which {k} of {N} hospital wards keep the lights low at night.', hand: 'The {k} quietest hospital wards keep the lights low at night, {k} others do not.', solo: 'One hospital ward keeps the lights low at night, one does not.', meas: 'In each ward, {m} patients report how well they slept.', why: 'The lights are low for a whole ward. Its patients share the same nights.' },
    { art: 'apple', u: 'tree', us: 'trees', t: 'apple', ts: 'apples', lot: 'By lot, {k} of {N} apple trees are pruned hard.', hand: 'The {k} apple trees that look weakest are pruned hard, {k} others are not.', solo: 'One apple tree is pruned hard, one is not.', meas: 'From each tree, {m} apples are weighed.', why: 'A tree is pruned, not an apple.' },
    { art: 'fish', u: 'pond', us: 'ponds', t: 'minnow', ts: 'minnows', lot: 'By lot, {k} of {N} ponds are shaded with a net.', hand: 'The {k} ponds near the road are shaded with a net, {k} others are not.', solo: 'One pond is shaded with a net, one is not.', meas: 'In each pond, {m} minnows are measured.', why: 'The net covers a pond. All its minnows live under it.' },
    { art: 'person', u: 'village', us: 'villages', t: 'person', ts: 'people', lot: 'Lots decide which {k} of {N} villages get a new well.', hand: 'The {k} villages closest to the city get a new well, {k} others do not.', solo: 'One village gets a new well, one does not.', meas: 'In each village, {m} people are asked about stomach trouble.', why: 'A village gets the well, and its people share it.' }
  ];
  // here the measured thing itself got the treatment
  var SINGLE = [
    { art: 'plant', u: 'pot', us: 'pots', ts: 'pots', text: 'In one greenhouse, {N} pots with one tomato plant each stand on a bench. A shuffled list decides pot by pot which {k} get plant food. Each plant is measured once.', why: 'Each pot got its food on its own, by lot. That they share a greenhouse does not matter: both groups do.' },
    { art: 'person', u: 'patient', us: 'patients', ts: 'patients', text: 'A clinic draws lots for each of {N} patients: {k} get a new cream, {k} the old one. Each patient’s rash is scored once.', why: 'Each patient was assigned alone, and measured once.' },
    { art: 'mouse', u: 'mouse', us: 'mice', ts: 'mice', text: 'Each of {N} mice lives in its own cage. By lot, {k} get a running wheel. Each mouse is weighed once.', why: 'Each mouse got its wheel on its own.' }
  ];
  var RS = [
    ['A team gives a drug to 6 mice and salt water to 6 others. For each mouse, the blood is tested three times. What are the three blood tests of a mouse?', 'tech', 'They measure the same mouse again. Average them.'],
    ['A team gives a drug to 6 mice and salt water to 6 others. What are the six mice with the drug?', 'bio', 'Six animals got the drug on their own. They are what n counts.'],
    ['One tube of blood is split into four parts, and each part goes through the machine. What are the four parts?', 'tech', 'All four come from one tube. They show how exact the machine is.'],
    ['Yeast is grown on its own in five flasks, each started from another colony. All five get the same salt. What are the five flasks?', 'bio', 'Each flask is a separate culture that got the salt on its own.'],
    ['Seeds get 0, 5 or 10 mg of plant food. What are the seeds with 5 mg, compared with those with 10 mg?', 'group', 'Another dose is another treatment. It does not repeat the first one.'],
    ['A nurse reads the same patient’s temperature twice, one minute apart. What is the second reading?', 'tech', 'It is the same patient again.'],
    ['Eight volunteers each eat the same test meal. What are the eight volunteers?', 'bio', 'Eight people, each with a body of their own.'],
    ['The RNA of one plant is loaded into three lanes of a gel. What are the three lanes?', 'tech', 'Three lanes, but one plant.'],
    ['Four ponds get a dye, four do not. What are the four ponds with dye?', 'bio', 'Each pond got the dye on its own.'],
    ['Rats get a drug by mouth or by injection. What are the injected rats, compared with those that swallow it?', 'group', 'Another way to give the drug is another treatment.'],
    ['Ten leaves are cut from one tree that was sprayed, and each is weighed. What are the ten leaves?', 'tech', 'The tree was sprayed. Ten leaves tell more about one tree, not about more trees.'],
    ['Twelve trees are sprayed one by one. One leaf of each is weighed. What are the twelve leaves?', 'bio', 'Each leaf stands for a tree of its own.'],
    ['A photo of the same cells is counted by three students. What are the three counts?', 'tech', 'One photo, counted again. They show how well the students agree.'],
    ['Cells from three patients are grown apart, and each culture gets the drug. What are the three cultures?', 'bio', 'They come from three people and were treated one by one.'],
    ['Fish are kept at 10, 15 and 20 °C, with four tanks at each. What are the tanks at 15 °C, compared with those at 20 °C?', 'group', 'Another temperature is another treatment.'],
    ['One flask of cells gets a drug. The next day, six samples are taken from it. What are the six samples?', 'tech', 'One flask got the drug. Six samples describe it more exactly.'],
    ['On six different days a team thaws new cells, treats them and measures them once. What are the six days?', 'bio', 'Each day has its own cells and its own treatment, so the whole experiment is repeated.'],
    ['A runner’s heart rate is taken at 10 points of the same run, and then averaged. What are the 10 points?', 'tech', 'They all belong to one runner on one run.'],
    ['Bees of 5 hives are fed syrup, one feeder for each hive. What are the five hives?', 'bio', 'Each hive has its own feeder, so each hive is a unit.'],
    ['Half of the wheat plots get water in the morning, half in the evening. What are the evening plots, compared with the morning plots?', 'group', 'The time of watering is what is compared.']
  ];
  function base(type, o){ o.type = type; return o; }
  function int(r, a, b){ return a + Math.floor(r() * (b - a + 1)); }
  function fill(t, k, m){ return t.replace(/\{N\}/g, 2 * k).replace(/\{k\}/g, k).replace(/\{m\}/g, m); }
  function slips(L, key, tol){ return L.filter(function(x, i){ return isFinite(x.v) && Math.abs(x.v - key) > tol * 2.05 && L.findIndex(function(y){ return Math.abs(y.v - x.v) < 1e-9; }) === i; }); }
  function pic(o){ return Object.assign({ seed: 1, tags: false }, o); }
  function f1(x){ return M.fixed(x, 1); }
  function a(u){ return (/^[aeiou]/.test(u) ? 'an ' : 'a ') + u; }
  var GEN = {
    what: function(r){
      var seed = int(r, 1, 1e6); if(r() < 0.2){ var q = r.pick(SINGLE), n = int(r, 8, 24); return base('what', { topic: REP, practice: '3', level: 'apply', diff: 2, pic: pic({ art: q.art, bench: q.art === 'plant', k: n, m: 1, seed: seed, u: q.u, us: q.us, ts: q.ts }), key: n, tol: 0.01, single: true, text: fill(q.text, n, 1) + ' How many units does each group have?', todo: 'Count what got the treatment on its own.', slips: slips([{ v: 2 * n, w: 'That is both groups together.' }, { v: 1, w: 'They share one place, but each ' + q.u + ' got its treatment on its own.' }], n, 0.4), hints: ['What was drawn by lot: a whole place, or each ' + q.u + '?', 'Was anything measured more than once?'], solution: [q.why, 'So there are ' + n + ' units in each group.'] }); }
      var s = r.pick(ST), k = int(r, 2, 8), m = int(r, 3, 12); while(m === k || m === 2 * k) m = int(r, 3, 12);
      return base('what', { topic: REP, practice: '3', level: 'apply', diff: 1, pic: pic({ art: s.art, k: k, m: m, seed: seed, u: s.u, us: s.us, ts: s.ts }), key: k, tol: 0.01, text: fill(s.lot + ' ' + s.meas, k, m) + ' How many units does each group really have?', todo: 'Count what got the treatment, not what was measured.', slips: slips([{ v: k * m, w: 'That is how many ' + s.ts + ' were measured in a group. Which bigger thing got the treatment?' }, { v: 2 * k, w: 'That is both groups together.' }, { v: 2 * k * m, w: 'That is every ' + s.t + ' in the study. Which bigger thing got the treatment?' }, { v: m, w: 'That is how often one ' + s.u + ' was measured.' }], k, 0.4), hints: ['Which thing was drawn by lot?', 'Each ' + s.u + ' counts once, however many ' + s.ts + ' it holds.'], solution: [s.why, 'So n is ' + k + ' ' + s.us + ' in each group, not ' + k * m + ' ' + s.ts + '.'] });
    },
    can: function(r){
      var s = r.pick(ST), one = r() < 0.45, k = one ? 1 : int(r, 3, 8), m = int(r, 4, 12); while(m === k) m = int(r, 4, 12);
      return base('can', { topic: REP, practice: '3', level: 'analyze', diff: 2, pic: pic({ art: s.art, k: k, m: m, seed: int(r, 1, 1e6), u: s.u, us: s.us, ts: s.ts }), k: k, answer: one ? 'one' : 'unit', text: fill((one ? s.solo : s.lot) + ' ' + s.meas, k, m) + ' Can a test tell whether the treatment works?', todo: 'What would show how much ' + s.us + ' differ by themselves?',
        options: [{ key: 'unit', t: 'Yes, with n = ' + k + ' ' + (one ? s.u : s.us) + ' in each group' }, { key: 'thing', t: 'Yes, with n = ' + k * m + ' ' + s.ts + ' in each group' }, { key: 'one', t: one ? 'No. Each treatment has only one ' + s.u : 'No. Each treatment would need more ' + s.ts }, { key: 'never', t: 'No. ' + cap(s.ts) + ' from the same ' + s.u + ' are of no use' }],
        whys: { unit: 'With one ' + s.u + ' a group you cannot see how much ' + s.us + ' differ by themselves.', thing: cap(s.ts) + ' of one ' + s.u + ' share too much to count one by one. What got the treatment?', one: 'More ' + s.ts + ' would not add ' + s.us + '. How many ' + s.us + ' got each treatment?', never: 'They are of use: their average describes the ' + s.u + ' better. They just do not raise n.' },
        hints: ['What got the treatment?', 'Is there more than one of these in each group?'], solution: one ? [s.why, 'If the two differ, it may be the treatment or just these two ' + s.us + '. Nobody can tell, however many ' + s.ts + ' are measured.'] : [s.why, 'Average the ' + m + ' ' + s.ts + ' of each ' + s.u + ', then compare ' + k + ' averages with ' + k + '.'] });
    },
    avg: function(r){
      for(;;){
        var s = r.pick(ST.filter(function(x){ return /fish|plant|mouse/.test(x.art); })), k = int(r, 3, 5), m = int(r, 4, 12), lo = int(r, 10, 20), gap = int(r, 1, 6), sp = int(r, 1, 4), A = [], B = [], i; for(i = 0; i < k; i++){ A.push(lo + gap + int(r, -sp, sp)); B.push(lo + int(r, -sp, sp)); } var s2 = +Math.sqrt((sd(A) * sd(A) + sd(B) * sd(B)) / 2).toFixed(2), d = avg(A) - avg(B); if(s2 < 0.6 || d < 0.5) continue; var ask = r.pick(['t', 't', 'df', 'se']), se = s2 * Math.sqrt(2 / k), key = ask === 't' ? d / se : ask === 'df' ? 2 * k - 2 : se, unit = s.art === 'plant' ? 'cm' : 'g'; if(ask === 't' && key > 9) continue;
        var tail = ask === 't' ? ' What is t for the difference?' : ask === 'df' ? ' How many degrees of freedom does the right t-test have?' : ' What is the standard error of the difference between the two groups?';
        return base('avg', { topic: NEST, practice: '2', level: 'apply', diff: ask === 'df' ? 2 : 3, ask: ask, A: A, B: B, sp: s2, pic: pic({ art: s.art, k: k, m: m, seed: int(r, 1, 1e6), tags: true, means: [A, B], u: s.u, us: s.us, ts: s.ts }), key: key, tol: ask === 'df' ? 0.01 : 0.025, m: m,
          text: cap(s.us) + ' got the treatment. The averages of ' + m + ' ' + s.ts + ' in each ' + s.u + ' are ' + A.join(', ') + ' with it and ' + B.join(', ') + ' without (' + unit + '). ' + (ask === 'df' ? '' : 'The pooled SD of these averages is ' + M.fixed(s2, 2) + '.') + tail, todo: ask === 'df' ? 'Each average is one number in the test.' : 'Treat each average as one number. Two decimals.',
          slips: slips(ask === 'df' ? [{ v: 2 * k * m - 2, w: 'That counts every ' + s.t + '. Count the averages.' }, { v: 2 * k - 1, w: 'Each group loses one, so take away 2.' }, { v: k - 1, w: 'That is one group. Add the other.' }, { v: 2 * k, w: 'That is how many averages there are. Each group loses one.' }] : ask === 'se' ? [{ v: s2 * Math.sqrt(2 / (k * m)), w: 'You divided by the ' + s.ts + '. Divide by the ' + k + ' ' + s.us + ' of a group.' }, { v: s2 / Math.sqrt(k), w: 'That is the standard error of one group. The difference has two groups in it.' }, { v: s2 * 2 / k, w: 'Take the square root of 2/' + k + ' first.' }, { v: s2 / Math.sqrt(2 * k), w: 'It is √(1/' + k + ' + 1/' + k + '), and that is √(2/' + k + ').' }] : [{ v: d / (s2 * Math.sqrt(2 / (k * m))), w: 'You used the number of ' + s.ts + '. That is how a false alarm is made. Use the ' + k + ' ' + s.us + '.' }, { v: d / s2, w: 'Divide by the standard error, not by the SD.' }, { v: d / (s2 / Math.sqrt(k)), w: 'The difference has two groups in it, so the 2 belongs under the root: √(2/' + k + ').' }, { v: d, w: 'That is the difference. Now divide it by its standard error.' }], key, ask === 'df' ? 0.4 : 0.025),
          hints: ask === 'df' ? ['There are ' + k + ' averages in each group.', 'n₁ + n₂ − 2.'] : ['The standard error is SD × √(1/n + 1/n), and n counts ' + s.us + '.', ask === 't' ? 'Difference of the group averages, divided by the standard error.' : 'n is ' + k + '.'],
          solution: ask === 'df' ? [k + ' + ' + k + ' − 2 = ' + (2 * k - 2) + '.', 'Counting ' + s.ts + ' would claim ' + (2 * k * m - 2) + '.'] : ['Standard error: ' + M.fixed(s2, 2) + ' × √(2/' + k + ') = ' + M.fixed(se, 2) + '.'].concat(ask === 't' ? ['Difference: ' + M.fixed(avg(A), 2) + ' − ' + M.fixed(avg(B), 2) + ' = ' + M.fixed(d, 2) + '. t = ' + M.fixed(d / se, 2) + ', with ' + (2 * k - 2) + ' degrees of freedom.'] : ['Counting ' + s.ts + ' would give ' + M.fixed(s2 * Math.sqrt(2 / (k * m)), 2) + ', far too small.']) });
      }
    },
    pay: function(r){
      for(;;){
        var s = r.pick(ST.filter(function(x){ return /plant|fish|mouse|person/.test(x.art); })), vb = r.pick([2, 4, 6, 9, 12, 16]), vw = r.pick([8, 12, 16, 24, 30, 36]), D = [], seen = {}, i; for(i = 0; i < 40 && D.length < 4; i++){ var k = r.pick([2, 3, 4, 5, 6, 8, 10]), m = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]); if(seen['k' + k] || seen['n' + k * m] || k * m < 10 || k * m > 60) continue; seen['k' + k] = seen['n' + k * m] = 1; D.push({ k: k, m: m, v: vb / k + vw / (k * m) }); } if(D.length < 4) continue;
        var S = D.slice().sort(function(a, b){ return a.v - b.v; }), most = D.slice().sort(function(a, b){ return b.k * b.m - a.k * a.m; })[0]; if(S[1].v < S[0].v * 1.15 || most === S[0]) continue;
        var best = S[0], whys = {}; D.forEach(function(x){ if(x !== best) whys['d' + x.k] = (x === most ? 'It measures the most ' + s.ts + ', but ' : '') + (x === most ? 'has' : 'It has') + ' only ' + x.k + ' ' + s.us + ' a group. The variance of the average is ' + vb + '/' + x.k + ' + ' + vw + '/' + x.k * x.m + ' = ' + M.fixed(x.v, 2) + '. Another plan does better.'; });
        if(best.k < Math.max.apply(null, D.map(function(x){ return x.k; }))) D.forEach(function(x){ if(x !== best && x.k > best.k) whys['d' + x.k] = 'It has the most ' + s.us + ', but very few ' + s.ts + ' in each: ' + vb + '/' + x.k + ' + ' + vw + '/' + x.k * x.m + ' = ' + M.fixed(x.v, 2) + '. Another plan does better.'; });
        return base('pay', { topic: NEST, practice: '3', level: 'analyze', diff: 3, vb: vb, vw: vw, D: D, answer: 'd' + best.k, pic: pic({ art: s.art, k: D[0].k, m: D[0].m, seed: int(r, 1, 1e6), u: s.u, us: s.us, ts: s.ts }), text: 'A treatment is given to whole ' + s.us + '. ' + cap(s.us) + ' vary with variance ' + vb + ', and ' + s.ts + ' in the same ' + s.u + ' with variance ' + vw + '. Which plan gives the most exact average for each group?', todo: 'Tap a plan to see it.',
          options: D.map(function(x){ return { key: 'd' + x.k, k: x.k, m: x.m, t: x.k + ' ' + s.us + ' with ' + x.m + ' ' + s.ts + ' each (' + x.k * x.m + ' ' + s.ts + ')' }; }), whys: whys,
          hints: ['The variance of the average is ' + vb + '/(' + s.us + ') + ' + vw + '/(all ' + s.ts + ' in the group).', 'More ' + s.us + ' shrink both parts. More ' + s.ts + ' in each shrink only the second.'], solution: [best.k + ' ' + s.us + ': ' + vb + '/' + best.k + ' + ' + vw + '/' + best.k * best.m + ' = ' + M.fixed(best.v, 2) + ', the smallest.', 'The plan with the most ' + s.ts + ' (' + most.k * most.m + ') gives ' + M.fixed(most.v, 2) + ', since it has only ' + most.k + ' ' + s.us + '.'] });
      }
    },
    rep: function(r){
      var q = r.pick(RS), w = { bio: 'Did each of these get the treatment on its own? Or is it the same one, measured again?', tech: 'Is this a new living thing that was treated on its own, or the same one again?', group: 'Do they get the same treatment as the ones they are compared with?' };
      return base('rep', { topic: REP, practice: '1', level: 'apply', diff: 1, pic: pic({ art: 'tube', k: 3, m: 3, seed: int(r, 1, 1e6), u: 'one', us: 'ones' }), answer: q[1], text: q[0], todo: 'One fits.', options: [{ key: 'bio', t: 'Biological replicates: they count in n' }, { key: 'tech', t: 'Technical replicates: average them first' }, { key: 'group', t: 'Neither: they are another treatment group' }],
        whys: { bio: q[1] === 'tech' ? 'They all come from the same one. Nothing new was treated.' : 'They do not repeat the treatment. They get a different one.', tech: q[1] === 'bio' ? 'These are not the same one measured again. Each was treated on its own.' : 'Nothing is measured again here. Look at what each group gets.', group: 'They get the same treatment. ' + (q[1] === 'tech' ? 'Is it a new living thing each time?' : 'Is each of them treated on its own?') },
        hints: [w[q[1]], 'New unit with the same treatment: biological. Same unit again: technical. Other treatment: neither.'], solution: [q[2]] });
    },
    slip: function(r){
      var s = r.pick(ST), key = r.pick(['count', 'count', 'lot', 'none']), k = int(r, 3, 8), m = int(r, 4, 12), ok = key !== 'count', lot = key !== 'lot';
      return base('slip', { topic: REP, practice: '3', level: 'analyze', diff: 2, pic: pic({ art: s.art, k: k, m: m, seed: int(r, 1, 1e6), u: s.u, us: s.us, ts: s.ts }), answer: key, text: fill((lot ? s.lot : s.hand) + ' ' + s.meas, k, m) + ' ' + (ok ? 'These are averaged for each ' + s.u + ', and a t-test compares ' + k + ' averages with ' + k + '.' : 'A t-test compares ' + k * m + ' ' + s.ts + ' with ' + k * m + '.') + ' Is there a slip?', todo: 'Check two things: how it was given, and what is counted.',
        options: [{ key: 'count', t: 'It counts ' + s.ts + ', though ' + s.us + ' got the treatment' }, { key: 'lot', t: 'Chance did not decide who got the treatment' }, { key: 'few', t: 'It should have measured more ' + s.ts + ' in each ' + s.u }, { key: 'none', t: 'No slip here' }],
        whys: { count: 'Read the last step again. ' + cap(s.ts) + ' are averaged first, so ' + s.us + ' are counted.', lot: 'Read the first sentence again. Lots did decide.', few: 'More ' + s.ts + ' in each ' + s.u + ' would not mend ' + (key === 'none' ? 'anything that is wrong here.' : 'this.'), none: key === 'count' ? 'What got the treatment, and what does the t-test count?' : 'How was it decided which ' + s.us + ' got the treatment?' },
        hints: ['Which ' + s.us + ' got the treatment, and who or what decided that?', 'What does the t-test count?'], solution: { count: [s.why, 'So the test should compare ' + k + ' averages with ' + k + '.'], lot: ['The ' + s.us + ' were chosen for something about them. The groups may have differed before the treatment.', 'The counting is right, but the comparison is not fair.'], none: ['Lots decided which ' + s.us + ' got the treatment, and the test counts ' + s.us + '.'] }[key] });
    },
    alarm: function(r){
      var B = [[5, 0, 7], [15, 11, 19], [35, 31, 39], [60, 56, 66]], L = []; ICC.forEach(function(c, i){ KS.forEach(function(k, j){ var x = ALARM[i][j]; B.forEach(function(b){ if(x >= b[1] && x <= b[2]) L.push({ k: k, icc: c, a: b[0] }); }); }); });
      var kind = r.pick(['plant', 'fish', 'mouse']), W = KINDS[kind], by = r() < 0.25, want = by ? 5 : r.pick([5, 15, 35, 60]), q = r.pick(L.filter(function(x){ return (by ? x.k > 1 && x.k < N && x.icc > 0 : x.a === want && x.icc > 0); })), unit = by || q.k === N; if(!by && want === 5 && r() < 0.5){ q = { k: r.pick([1, 2, 3, 5]), icc: 0, a: 5 }; }
      var m = N / q.k, alike = q.icc === 0;
      return base('alarm', { topic: REP, practice: '6', level: 'analyze', diff: 3, pic: { live: true, kind: kind, k: q.k, icc: q.icc, seed: int(r, 1, 1e6) }, by: by, answer: 'a' + (by ? 5 : q.a), text: (q.k === N ? 'Each ' + W.t + ' has its own ' + W.u + ', 30 on each side.' : 'There ' + (q.k === 1 ? 'is one ' + W.u : 'are ' + q.k + ' ' + W.us) + ' on each side, with ' + m + ' ' + W.ts + ' in each.') + ' ' + (alike ? 'All ' + W.us + ' are exactly alike.' : 'Between ' + W.us + ' lies ' + Math.round(q.icc * 100) + '% of all the scatter.') + ' The treatment does nothing. In 100 such studies, how often does a t-test on ' + (by ? W.us : W.ts) + ' find an effect?', todo: 'Guess first. Then the studies are run.',
        options: B.map(function(b){ return { key: 'a' + b[0], t: 'About ' + b[0] + ' times' }; }),
        whys: { a5: 'That would be right if every ' + W.t + ' were a unit of its own. Here ' + W.ts + ' share ' + (q.k === 1 ? 'one ' + W.u : W.us) + '.', a15: unit || alike ? 'A fair count is fooled only as often as α allows.' : q.a > 15 ? 'It is worse. So few ' + W.us + ' differ by a lot.' : 'Not that often. With so many ' + W.us + ' most of the luck evens out.', a35: unit || alike ? 'A fair count is fooled only as often as α allows.' : q.a > 35 ? 'It is worse. With one ' + W.u + ' a side its luck is never evened out.' : 'Not that often. Several ' + W.us + ' even out part of the luck.', a60: unit || alike ? 'A fair count is fooled only as often as α allows.' : 'Not that often. ' + (q.k > 1 ? 'Several ' + W.us + ' even out part of the luck.' : 'The ' + W.us + ' differ only a little here.') },
        hints: ['A fair test at α = 0.05 is fooled 5 times in 100. Is this count fair?', alike ? 'If ' + W.us + ' do not differ at all, sharing one changes nothing.' : 'The fewer ' + W.us + ' and the more they differ, the worse.'],
        solution: by ? ['It counts what got the treatment, so it is fooled about 5 times in 100, as α says.', 'Counting ' + W.ts + ' here would be fooled about ' + ALARM[Math.round(q.icc * 10)][KS.indexOf(q.k)] + ' times.'] : alike ? ['With ' + W.us + ' that are exactly alike, ' + W.ts + ' in one ' + W.u + ' have nothing special in common.', 'So the count happens to be fair: about 5 in 100. In life you cannot count on that.'] : q.k === N ? ['Each ' + W.t + ' is a unit here, so the count is fair: about 5 in 100.'] : ['About ' + ALARM[Math.round(q.icc * 10)][KS.indexOf(q.k)] + ' in 100, instead of 5.', 'The test takes 30 ' + W.ts + ' for 30 pieces of news. But there ' + (q.k === 1 ? 'is only one ' + W.u : 'are only ' + q.k + ' ' + W.us) + ' a side.'] });
    }
  };
  /* a why says what is wrong with a choice, so the right one never carries one */
  function clean(p){ if(!p.options || !p.whys) return p; var w = {}; Object.keys(p.whys).forEach(function(k){ if(k !== p.answer) w[k] = p.whys[k]; }); p.whys = w; return p; }
  function generate(r, type){ return clean(GEN[type || r.pick(['what', 'what', 'can', 'avg', 'pay', 'rep', 'slip', 'alarm'])](r)); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = /[-−–]?\s*\d*[.,]?\d+/.exec(s); return m ? Math.abs(parseFloat(m[0].replace(/[−–]/, '-').replace(',', '.').replace(/\s+/g, ''))) : NaN; }
  function check(p, x){
    if(p.options){ if(!x) return { ok: false, blank: true, why: ['Choose an answer first.'] }; return x === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[x] || 'Look again.'] }; }
    var v = readNum(x); if(v === null) return { ok: false, blank: true, why: ['Type a number first.'] }; if(isNaN(v)) return { ok: false, why: ['Type a number, like ' + (p.type === 'avg' && p.ask !== 'df' ? '2.45' : '6') + '.'] };
    if(Math.abs(v - p.key) <= p.tol + 1e-9) return { ok: true, why: [] }; var s = p.slips.filter(function(q){ return Math.abs(q.v - v) <= p.tol + 1e-9; })[0]; if(s) return { ok: false, why: [s.w] };
    return { ok: false, why: [p.type === 'what' ? 'Find what was drawn by lot, and count that in one group.' : p.ask === 'df' ? 'Count the averages in both groups, minus 2.' : 'Each average is one number. Use SD × √(1/n + 1/n), with n the averages in a group.'] };
  }
  M.trueNLab = { N: N, KS: KS, ICC: ICC, ALARM: ALARM, KINDS: KINDS, SETS: SETS, TYPES: TYPES, ST: ST, SINGLE: SINGLE, RS: RS, avg: avg, sd: sd, test: test, luck: luck, fromSeed: fromSeed, unitOf: unitOf, grow: grow, study: study, many: many, alarms: alarms, say: say, sayMany: sayMany, p3: p3, cap: cap, generate: generate, check: check, readNum: readNum };
})(typeof window !== 'undefined' ? window : globalThis);
