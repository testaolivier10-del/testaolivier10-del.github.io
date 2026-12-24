/* Memory lab model: ApPsychMath.memoryLab (docs/appsych-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (docs/appsych-briefs/t3.md). Pure functions, no
   DOM, so the validator (scripts/lib/appsych-tool-checks/memory-lab.mjs) and
   the test (scripts/test/appsych-tool-memory-lab.test.mjs) run exactly this
   code.

   The explore pane's curves are small teaching models, said so on the page:
   they reproduce the published shapes (the serial position curve and its
   lost recency after a filled delay, Murdock 1962 and Glanzer & Cunitz 1966;
   the forgetting curve, Ebbinghaus 1885; the spacing effect) but are not
   fitted to any one study, and no number on them is presented as measured.
   Every statistic a student computes or reads (a percent recalled, a mean, a
   drop in points) comes from ApPsychStats.

     WORDS                    concrete nouns for the list a student learns
     list(seed, n)            n words, seeded
     recallP(pos, n, delayed) the model's chance of recalling position pos
                              (1-based) of an n-word list, immediate or after
                              a 30-second filled delay
     simulate(seed, k, n, delayed) -> { hits: [[0|1 per position] per learner],
                              pct: percent recalled per position (ApPsychStats
                              mean x 100) }
     score(words, typed)      which positions a student's typed words recall
                              (case, plurals and small typos forgiven)
     retention(reviews, t)    the model's percent retained on day t after
                              learning on day 0 with reviews on the given days
     curve(reviews, days)     [[day, percent], ...] every 0.1 day
     PRESETS                  the review schedules on the Forgetting scene
     SCENES                   the interference stories (older and newer
                              learning, what intrudes)
     generate(rng, ctx, type) the drills:
       serial        a serial position table: primacy, the mean of the last
                     positions, what a delay does to recency and why
       spacing       massed vs distributed study: the variable, both means,
                     the conclusion
       interference  a fresh story: which memory is being retrieved, then
                     proactive or retroactive
       forgetting    a forgetting curve table: drops in points, the shape,
                     what flattens it */
(function(G){
  'use strict';
  var M = G.ApPsychMath;
  if(!M) return;
  function S(){ return M.Stats(); }
  function E(fn, args){ return S().evaluate({ fn: fn, args: args }); }

  var WORDS = ['apple', 'bridge', 'candle', 'dolphin', 'engine', 'feather', 'garden', 'hammer', 'island', 'jacket', 'kettle', 'ladder',
    'mirror', 'needle', 'orange', 'pencil', 'rabbit', 'saddle', 'tiger', 'violin', 'window', 'zipper', 'basket', 'camera',
    'desert', 'forest', 'guitar', 'helmet', 'lemon', 'magnet', 'pillow', 'rocket', 'spoon', 'tunnel', 'wallet', 'anchor'];
  function list(seed, n){ return M.shuffle(M.rng(seed || 1), WORDS).slice(0, n || 12); }

  /* The serial position model: a floor, a primacy bump from extra rehearsal
     of the first items, and a recency bump from the last items still in
     short-term memory, which a 30-second filled delay removes. */
  function recallP(pos, n, delayed){
    var base = 0.28, prim = 0.5 * Math.exp(-(pos - 1) / 1.6), rec = delayed ? 0.04 * Math.exp(-(n - pos) / 1.2) : 0.62 * Math.exp(-(n - pos) / 1.3);
    return Math.min(0.97, base + prim + rec);
  }
  function simulate(seed, k, n, delayed){
    var r = M.rng(seed || 1), hits = M.repeat(k, function(){ return M.repeat(n, function(i){ return r() < recallP(i + 1, n, delayed) ? 1 : 0; }); });
    var pct = M.repeat(n, function(i){ return E('mul', [100, E('mean', [hits.map(function(h){ return h[i]; })])]); });
    return { hits: hits, pct: pct };
  }
  /* Forgiving match: case, a trailing s, one wrong letter in a word of 5+. */
  function norm(w){ return String(w || '').toLowerCase().replace(/[^a-z]/g, '').replace(/s$/, ''); }
  function near1(a, b){
    if(a === b) return true;
    if(Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false;
    var i = 0, j = 0, edits = 0;
    while(i < a.length && j < b.length){
      if(a[i] === b[j]){ i++; j++; continue; }
      if(++edits > 1) return false;
      if(a.length > b.length) i++; else if(b.length > a.length) j++; else { i++; j++; }
    }
    return edits + (a.length - i) + (b.length - j) <= 1;
  }
  function score(words, typed){
    var got = words.map(function(){ return 0; }), extra = [];
    (typed || []).forEach(function(t){
      var n = norm(t), k = -1;
      words.forEach(function(w, i){ if(k < 0 && !got[i] && near1(norm(w), n)) k = i; });
      if(k > -1) got[k] = 1; else if(n) extra.push(t);
    });
    return { hits: got, extra: extra, n: E('sum', [got.length ? got : [0]]) };
  }

  /* The forgetting model: retention = 20 + 80 x e^(-t / s) percent, where t
     is the time since the last study. Learning on day 0 gives s = 1.2 days;
     each review brings retention back to 100% and multiplies s by
     1 + 4 x (the share forgotten at that moment), so a review after some
     forgetting (spaced) strengthens the memory far more than one right after
     the last (massed). The shape follows Ebbinghaus (1885) and the spacing
     effect; the numbers are illustrative, and the page says so. */
  /* Each review also adds a small lasting gain (BUMP points to the level the memory settles at), so even reviews
     crammed together help a little, just far less than the same reviews spread out (review fix 2026-12-23). */
  var S0 = 1.2, GAIN = 4, FLOOR = 20, BUMP = 2;
  function rawR(dt, s, fl){ fl = fl == null ? FLOOR : fl; return fl + (100 - fl) * Math.exp(-dt / s); }
  function stateAt(reviews, t){
    var rs = (reviews || []).filter(function(d){ return d <= t; }).slice().sort(function(a, b){ return a - b; });
    var last = 0, s = S0, fl = FLOOR;
    rs.forEach(function(d){ var R = rawR(d - last, s, fl); s = s * (1 + GAIN * (1 - R / 100)); fl += BUMP; last = d; });
    return { last: last, s: s, fl: fl };
  }
  function retention(reviews, t){ var st = stateAt(reviews, t); return rawR(t - st.last, st.s, st.fl); }
  function curve(reviews, days){
    var out = [];
    for(var i = 0; i <= days * 10; i++){ var t = i / 10; out.push([t, retention(reviews, t)]); }
    return out;
  }
  var PRESETS = [
    { k: 'none', name: 'No review', reviews: [] },
    { k: 'massed', name: 'Massed: three reviews on day 1', reviews: [1, 1.04, 1.08] },
    { k: 'spaced', name: 'Spaced: days 1, 3 and 7', reviews: [1, 3, 7] },
    { k: 'wide', name: 'Spaced wider: days 2, 6 and 14', reviews: [2, 6, 14] }
  ];

  /* Interference stories: an older and a newer learning of similar material. */
  var SCENES = [
    { k: 'locker', what: 'locker combinations', old: '24-8-31', nw: '17-5-40', learnOld: 'used the combination 24-8-31 on a gym locker all last year', learnNew: 'got a new locker this year with the combination 17-5-40',
      askOld: 'Helping a friend who now has last year’s locker', askNew: 'Standing at the new locker' },
    { k: 'spanish', what: 'words for “library”', old: 'biblioteca', nw: 'bibliothèque', learnOld: 'learned the Spanish word biblioteca in middle school', learnNew: 'learned the French word bibliothèque this semester',
      askOld: 'On a Spanish quiz', askNew: 'On a French quiz' },
    { k: 'phone', what: 'phone numbers', old: 'the old number', nw: 'the new number', learnOld: 'had the same phone number for six years', learnNew: 'switched to a new phone number last month',
      askOld: 'Filling in a form that asks for the number the family had until last month', askNew: 'Giving a friend the current number' },
    { k: 'route', what: 'routes to school', old: 'the old route', nw: 'the new route', learnOld: 'walked one route to school for years', learnNew: 'moved this summer and learned a new route',
      askOld: 'Visiting the old neighborhood and trying to walk the old route', askNew: 'Walking to school this fall' },
    { k: 'wifi', what: 'Wi-Fi passwords', old: 'maple7', nw: 'harbor4', learnOld: 'typed the home Wi-Fi password maple7 for years', learnNew: 'learned the new password harbor4 after the router was replaced',
      askOld: 'Helping a cousin connect to the old router at the cabin', askNew: 'Connecting a new laptop at home' },
    { k: 'pin', what: 'bank card PINs', old: '4071', nw: '8352', learnOld: 'used the PIN 4071 on a debit card for three years', learnNew: 'got a new card this spring with the PIN 8352',
      askOld: 'Using the old card, which still works until the end of the month', askNew: 'At a store with the new card' },
    { k: 'lines', what: 'lines in two plays', old: 'the lines from last year’s play', nw: 'the lines from this year’s play', learnOld: 'memorized a part in last year’s school play', learnNew: 'memorized a part in this year’s play, in a scene much like the old one',
      askOld: 'Performing last year’s scene at a reunion', askNew: 'At this year’s dress rehearsal' },
    { k: 'chem', what: 'formulas for two classes', old: 'the chemistry formula', nw: 'the physics formula', learnOld: 'learned a formula for density in chemistry last term', learnNew: 'learned a similar-looking formula for pressure in physics this term',
      askOld: 'On a chemistry review sheet', askNew: 'On a physics quiz' },
    { k: 'address', what: 'home addresses', old: '118 Elm Street', nw: '42 Birch Lane', learnOld: 'lived at 118 Elm Street for eight years', learnNew: 'moved to 42 Birch Lane in the summer',
      askOld: 'Filling in a form that asks where the family lived before', askNew: 'Telling a new friend where to pick them up' },
    { k: 'email', what: 'email passwords', old: 'the old password', nw: 'the new password', learnOld: 'used one email password since middle school', learnNew: 'had to switch to a new password last week',
      askOld: 'Logging in to an old account that still uses the first password', askNew: 'Logging in to email at school' },
    { k: 'coach', what: 'two coaches’ plays', old: 'the old coach’s play call', nw: 'the new coach’s play call', learnOld: 'learned the old coach’s signal for a fast break', learnNew: 'learned a new coach’s signal for the same play this season',
      askOld: 'At an alumni game run by the old coach', askNew: 'In this season’s first game' },
    { k: 'piano', what: 'two piano pieces', old: 'the old piece', nw: 'the new piece', learnOld: 'practiced one piano piece for months', learnNew: 'started a new piece that opens with almost the same notes',
      askOld: 'Playing the old piece for a grandparent', askNew: 'At this week’s lesson' },
    { k: 'names', what: 'two classes’ names', old: 'last year’s students’ names', nw: 'this year’s students’ names', learnOld: 'learned the names of last year’s 30 students', learnNew: 'learned the names of this year’s 30 students',
      askOld: 'Signing yearbooks for last year’s class', askNew: 'Taking attendance this week' },
    { k: 'keyboard', what: 'two keyboard shortcuts', old: 'the old shortcut', nw: 'the new shortcut', learnOld: 'used one keyboard shortcut to save files for years', learnNew: 'switched to a new computer where a different shortcut saves files',
      askOld: 'Back on the old computer', askNew: 'Working on the new computer' },
    { k: 'german', what: 'words for “thank you”', old: 'gracias', nw: 'danke', learnOld: 'learned to say gracias in Spanish class years ago', learnNew: 'learned danke in German class this year',
      askOld: 'On a Spanish speaking test', askNew: 'Thanking a host family in Germany' },
    { k: 'bus', what: 'bus schedules', old: 'the 7:40 bus', nw: 'the 7:25 bus', learnOld: 'caught the 7:40 bus every morning last year', learnNew: 'has to catch the 7:25 bus since the schedule changed',
      askOld: 'Telling a younger sibling, who rides last year’s route, when that bus came', askNew: 'Setting an alarm for school' },
    { k: 'gate', what: 'gate codes', old: '3-1-9-9', nw: '6-0-2-4', learnOld: 'used the code 3-1-9-9 at the apartment gate for years', learnNew: 'was given the new gate code 6-0-2-4 this month',
      askOld: 'Letting in a delivery driver at the old building', askNew: 'Coming home after practice' },
    { k: 'dance', what: 'two dance routines', old: 'the old routine', nw: 'the new routine', learnOld: 'learned a dance routine for the spring show', learnNew: 'learned a new routine to the same song for the fall show',
      askOld: 'Teaching the spring routine to a younger dancer', askNew: 'At the fall show' },
    { k: 'plate', what: 'license plates', old: 'the old plate number', nw: 'the new plate number', learnOld: 'knew the family car’s license plate by heart', learnNew: 'memorized the new plate after the family bought a different car',
      askOld: 'Filling in an insurance form about the old car', askNew: 'Registering the car for school parking' }
  ];

  /* ----------------------------------------------------------- drills */
  // Practice skills (docs/appsych-ced-map.json): 1.A apply a concept to a
  // scenario; 2.B experimental design; 3.A read a table or graph; 3.B
  // calculate and interpret central tendency.
  var SK = { primacy: '3.A', lastmean: '3.B', delay: '1.A', why: '1.A', iv: '2.B', spaced: '3.B', massed: '3.B', concl: '1.A',
    which: '1.A', kind: '1.A', drop1: '3.B', drop2: '3.B', shape: '3.A', fix: '1.A', recency: '3.A', fall: '3.B' };
  function step(key, label, o){ var s = { key: key, label: label, practice: SK[key] || '1.A' }; for(var k in o) s[k] = o[k]; return s; }
  function num(key, label, answer, d, o){
    o = o || {};
    var abs = Math.max(o.abs || 0, 0.6 * Math.pow(10, -d));
    return step(key, label, { kind: 'num', d: d, unit: o.unit, hint: o.hint, cell: M.cell(answer, 1e-6, o.mistakes || [], abs) });
  }
  function choice(key, label, opts){
    return step(key, label, { kind: 'choice', options: opts.map(function(x){ return x[0]; }), why: opts.map(function(x){ return x[1]; }), correct: 0 });
  }
  function f1(x){ return M.minus(M.fixed(x, 1)); }
  function n0(x){ return String(Math.round(x)); }

  function pctOf(r, k, p){ var cnt = Math.max(0, Math.min(k, Math.round(k * p + (r() - 0.5) * k * 0.12))); return E('div', [E('mul', [cnt, 100]), k]); }
  function mid(a){ return E('mean', [a.slice(3, a.length - 3)]); }
  function shapeOk(imm, del){
    var n = imm.length, f = function(a){ return E('mean', [a.slice(0, 3)]); }, l = function(a){ return E('mean', [a.slice(n - 3)]); };
    return f(imm) >= mid(imm) + 15 && l(imm) >= mid(imm) + 20 && l(imm) - l(del) >= 25 && l(del) <= mid(del) + 8 && Math.abs(f(imm) - f(del)) <= 12 && imm[0] > mid(imm) && del[0] > mid(del);
  }
  /* The serial position study: a list of 10, 12 or 15 words, a class of 20 to 50, one of four filler tasks for
     the delayed group. The first step asks for primacy or for recency (both keyed by position); the numbers are
     the mean of the last three (immediate), and sometimes how far the last three fell after the delay. */
  var FILLERS = [['counted backward by threes for 30 seconds', 'counting backward'], ['counted backward by sevens for 30 seconds', 'counting backward'],
    ['solved simple subtraction problems aloud for 30 seconds', 'the subtraction task'], ['read a list of numbers aloud for 30 seconds', 'reading numbers aloud']];
  var PACES = ['one every two seconds', 'one every second and a half', 'one every three seconds'];
  function genSerial(r, c){
    var n = r.pick([10, 10, 12, 15]), k = r.pick(c.groups || [20, 25, 40, 50]), fill = r.pick(FILLERS), pace = r.pick(PACES), imm, del;
    // Counts out of k from the model with a little noise, kept only when
    // the table shows the textbook shape (so the keys hold for every seed).
    for(var g = 0; g < 300; g++){
      imm = M.repeat(n, function(i){ return pctOf(r, k, recallP(i + 1, n, false)); });
      del = M.repeat(n, function(i){ return pctOf(r, k, recallP(i + 1, n, true)); });
      if(shapeOk(imm, del)) break;
    }
    var a3 = (n - 2) + ' to ' + n, last3 = imm.slice(n - 3), mean3 = E('mean', [last3]), dlast = del.slice(n - 3), dmean = E('mean', [dlast]), mids = '4 to ' + (n - 3);
    var text = '<p>' + c.lead + ' Each of ' + k + ' participants heard ' + n + ' unrelated words, ' + pace + '. One group wrote down every word they could remember at once; the other group first ' + fill[0] + '. The graph gives the percent of participants who recalled the word in each position (invented data for practice).</p>';
    var askRec = r() < 0.5;
    var first = askRec ?
      choice('recency', 'Which part of the immediate-recall curve shows the recency effect?', [
        ['Positions ' + a3 + ', recalled more than the middle of the list.', 'The last words are still in short-term memory when recall starts.'],
        ['Positions 1 to 3, recalled more than the middle of the list.', 'High recall at the start of the list is the primacy effect. Recency is the end.'],
        ['Positions ' + mids + ', the low point between the start and the end of the list.', 'The middle is the low point between the two effects, not an effect of its own.'],
        ['Every position about equally: the curve stays flat from start to end.', 'The curve is U-shaped: the beginning and the end beat the middle.']]) :
      choice('primacy', 'Which part of the immediate-recall curve shows the primacy effect?', [
        ['Positions 1 to 3, recalled more than the middle of the list.', 'The first words get the most rehearsal, so more of them reach long-term memory.'],
        ['Positions ' + a3 + ', recalled more than the middle of the list.', 'High recall at the end of the list is the recency effect. Primacy is the beginning.'],
        ['Positions ' + mids + ', the low point between the start and the end of the list.', 'The middle is the low point between the two effects, not an effect of its own.'],
        ['Every position about equally: the curve stays flat from start to end.', 'The curve is U-shaped: the beginning and the end beat the middle.']]);
    var lp = (n - 2) + ', ' + (n - 1) + ' and ' + n;
    var steps = [first,
      num('lastmean', 'What is the mean percent recalled for positions ' + lp + ' in the immediate group?', mean3, 1, { unit: '%', hint: 'Add the three percents and divide by 3.', mistakes: [
        { value: E('sum', [last3]), why: 'That is the sum. Divide by 3, the number of positions.' },
        { value: dmean, why: 'That is the delayed group. The question asks for the immediate group.' }] })];
    if(r() < 0.5) steps.push(num('fall', 'By how many percentage points did the mean of positions ' + lp + ' fall in the delayed group?', E('sub', [mean3, dmean]), 1, { hint: 'Immediate mean minus delayed mean, for those three positions.', mistakes: [
      { value: dmean, why: 'That is the delayed group’s mean. Subtract it from the immediate mean.' }, { value: E('sub', [E('sum', [last3]), E('sum', [dlast])]), why: 'That is the difference of the sums. Use the means: divide each sum by 3 first.' }] }));
    steps.push(choice('delay', 'What did ' + fill[1] + ' do to the last positions, and why?', [
        ['It removed the recency effect: the task pushed the last words out of short-term memory.', 'The filler task fills short-term memory, so the end of the list loses its advantage, while the beginning (already in long-term memory) keeps it.'],
        ['It removed the primacy effect: the task erased the first words from long-term memory.', 'Look at positions 1 to 3: they stay high after the delay. The first words were already in long-term memory.'],
        ['Nothing changed: the delayed curve has the same U shape as the immediate curve.', 'Compare positions ' + a3 + ': they fall from about ' + n0(mean3) + '% to about ' + n0(dmean) + '%.'],
        ['It caused proactive interference: the numbers in the task blocked every word of the list.', 'The task fills short-term memory; the loss is at the end of the list only, which is the recency effect disappearing.']
      ]));
    var sol = [
      'Primacy: positions 1 to 3 (' + imm.slice(0, 3).join('%, ') + '%) beat the middle; recency: positions ' + a3 + '.',
      'Mean of positions ' + a3 + ', immediate group: (' + last3.join(' + ') + ') ÷ 3 = ' + f1(mean3) + '%; delayed group ' + f1(dmean) + '%.',
      'After the 30-second task, positions ' + a3 + ' fall to ' + dlast.join('%, ') + '%: the recency effect is gone, the primacy effect stays (the pattern Glanzer and Cunitz reported in 1966).'
    ];
    return { ctx: c.id, topic: c.topic, type: 'serial', text: text, steps: steps, solution: sol,
      given: { k: k, n: n, imm: imm, del: del }, figure: { kind: 'serial', imm: imm, del: del } };
  }

  function genSpacing(r, c){
    var n = r.pick([5, 6]), lo = c.max * 0.35, hi = c.max * 0.95, base = r.int(Math.round(c.max * 0.4), Math.round(c.max * 0.55)), gain = r.int(Math.round(c.max * 0.15), Math.round(c.max * 0.3));
    function grp(mu){
      for(var g = 0; g < 200; g++){
        var d = M.repeat(n, function(){ return Math.max(0, Math.min(c.max, Math.round(mu + (r() - 0.5) * c.max * 0.3))); });
        if((E('sum', [d]) * 10) % n === 0) return d;
      }
      return M.repeat(n, function(){ return Math.round(mu); });
    }
    var massed, spaced, ms, ss;
    for(var g = 0; g < 100; g++){
      massed = grp(base); spaced = grp(base + gain); ms = E('mean', [massed]); ss = E('mean', [spaced]);
      if(ss - ms >= 0.1 * c.max) break;
    }
    var text = '<p>' + c.lead + ' Volunteers were randomly assigned to two groups. Both studied the same ' + c.material + ' for ' + c.minutes + ' minutes in all: the massed group in one session, the spaced group in ' + c.sessions + ' sessions on different days. A week later everyone took the same test (score out of ' + c.max + '; invented data for practice).</p>' +
      '<p class="ml-data">Massed: ' + massed.join(', ') + '<br>Spaced: ' + spaced.join(', ') + '</p>';
    var steps = [
      choice('iv', 'What is the independent variable?', [
        ['Whether study time was massed in one session or spread over ' + c.sessions + ' days.', 'That is what the researcher changed between the randomly assigned groups.'],
        ['The score each volunteer earned on the test given a week later.', 'The score is what was measured: the dependent variable.'],
        ['The ' + c.minutes + ' minutes of study time that both groups were given in total.', 'Total time was kept the same in both groups (a controlled variable), so it cannot explain a difference.'],
        ['The ' + c.material + ' that every volunteer in both groups studied.', 'Both groups studied the same material: it was controlled, not manipulated.']
      ]),
      num('spaced', 'What is the mean score of the spaced group?', ss, 1, { hint: 'Add the ' + n + ' scores and divide by ' + n + '.', mistakes: [
        { value: E('sum', [spaced]), why: 'That is the sum. Divide by ' + n + '.' }, { value: E('median', [spaced]), why: 'That is the median. The mean is the sum divided by ' + n + '.' }] }),
      num('massed', 'What is the mean score of the massed group?', ms, 1, { hint: 'Add the ' + n + ' scores and divide by ' + n + '.', mistakes: [
        { value: E('sum', [massed]), why: 'That is the sum. Divide by ' + n + '.' }, { value: E('median', [massed]), why: 'That is the median. The mean is the sum divided by ' + n + '.' }] }),
      choice('concl', 'Which conclusion do these results support?', [
        ['Spreading study over several days improved test scores: the spacing effect.', 'The spaced group scored higher on average (' + f1(ss) + ' vs ' + f1(ms) + '), and random assignment lets the researchers attribute the difference to the schedule.'],
        ['Cramming works better because the material is fresh in memory at the test.', 'The massed group scored lower a week later (' + f1(ms) + ' vs ' + f1(ss) + ').'],
        ['Studying for a longer time is what improved the volunteers’ memory.', 'Both groups studied for the same ' + c.minutes + ' minutes. Only the schedule differed.'],
        ['The results apply to every student because the groups were randomly assigned.', 'Random assignment supports cause, not generalizing. Whether the result holds for other people depends on who the volunteers were (age, school, culture), not on how the groups were formed or how many there were.']
      ])
    ];
    var sol = [
      'Independent variable: massed (one session) or spaced (' + c.sessions + ' days); dependent variable: the test score a week later.',
      'Spaced mean = (' + spaced.join(' + ') + ') ÷ ' + n + ' = ' + f1(ss) + '. Massed mean = (' + massed.join(' + ') + ') ÷ ' + n + ' = ' + f1(ms) + '.',
      'The spaced group remembered more: the spacing effect (distributed practice beats massed practice for the same total time).'
    ];
    return { ctx: c.id, topic: c.topic, type: 'spacing', text: text, steps: steps, solution: sol,
      given: { massed: massed, spaced: spaced, max: c.max }, figure: { kind: 'groups', massed: massed, spaced: spaced, max: c.max } };
  }

  function genInterference(r, c){
    var sc = r.pick(c.scenes ? SCENES.filter(function(s){ return c.scenes.indexOf(s.k) > -1; }) : SCENES), who = r.pick((c.people || []).concat(['Jada', 'Marcus', 'Elena', 'Kofi', 'Ines', 'Theo', 'Priya', 'Diego', 'Mei', 'Omar', 'Lucia', 'Sam', 'Aisha', 'Noah', 'Hana', 'Mateo']).filter(function(x, i, a){ return a.indexOf(x) === i; }));
    var testOld = r() < 0.5, kind = testOld ? 'retroactive' : 'proactive';
    var target = testOld ? sc.old : sc.nw, intr = testOld ? sc.nw : sc.old;
    var text = '<p>' + who + ' ' + sc.learnOld + ', then ' + sc.learnNew + '. ' + (testOld ? sc.askOld : sc.askNew) + ', ' + who + ' keeps coming up with ' + intr + ' instead of ' + target + '.</p>';
    var steps = [
      choice('which', 'Which memory is ' + who + ' trying to retrieve?', [
        [testOld ? 'The older one, learned first: ' + target + '.' : 'The newer one, learned second: ' + target + '.', 'Look at what ' + who + ' is asked for: ' + target + '.'],
        [testOld ? 'The newer one, learned second: ' + intr + '.' : 'The older one, learned first: ' + intr + '.', 'That is the memory that gets in the way, not the one ' + who + ' wants.']
      ]),
      choice('kind', 'Which kind of forgetting is this?', [
        [testOld ? 'Retroactive interference: new learning disrupts recall of older learning.' : 'Proactive interference: older learning disrupts recall of newer learning.', testOld ? 'The newer memory works backward in time on the older one: retro means backward.' : 'The older memory works forward in time on the newer one: pro means forward.'],
        [testOld ? 'Proactive interference: older learning disrupts recall of newer learning.' : 'Retroactive interference: new learning disrupts recall of older learning.', 'Name it by which memory is being retrieved. ' + who + ' wants the ' + (testOld ? 'older' : 'newer') + ' one, and the ' + (testOld ? 'newer' : 'older') + ' one intrudes: that is ' + kind + '.'],
        ['Encoding failure: the information never entered long-term memory.', who + ' did learn it and the other memory keeps intruding, so it was encoded; the trouble is at retrieval.'],
        ['The misinformation effect: misleading information after an event changed the memory.', 'The misinformation effect is about memories of events altered by later suggestions. Here two learned answers compete.']
      ])
    ];
    var sol = [
      who + ' is retrieving the ' + (testOld ? 'older' : 'newer') + ' memory (' + target + '), and the ' + (testOld ? 'newer' : 'older') + ' one (' + intr + ') intrudes.',
      testOld ? 'New learning interfering backward with old: retroactive interference.' : 'Old learning interfering forward with new: proactive interference.',
      'Interference is worst when the two memories are similar, as two ' + sc.what + ' are.'
    ];
    return { ctx: c.id, topic: c.topic, type: 'interference', text: text, steps: steps, solution: sol,
      given: { scene: sc.k, testOld: testOld }, figure: { kind: 'interf', testOld: testOld, old: sc.old, nw: sc.nw, what: sc.what } };
  }

  var DAYS = [0, 1, 2, 7, 14, 30];
  /* The second drop is days 7 to 14 or days 14 to 30 (both span far more time than day 0 to day 1 and lose far
     less); the plan question picks its right answer and three distractors from small pools, so the keyed plan
     changes from problem to problem. */
  var FIXES = ['Testing yourself on it on days 1, 3 and 7.', 'Quizzing yourself with flashcards on days 2, 5 and 12.', 'Explaining it from memory to a friend on days 1, 4 and 10.', 'Writing out what you remember on days 1, 6 and 20, then checking.'];
  /* Each plan with the review days the Explore model would give it, so a test can check that every keyed plan beats
     every distractor in the tool's own model on day 30 (review M1: a review on day 29 did not, so it is gone). */
  var FIX_DAYS = [[1, 3, 7], [2, 5, 12], [1, 4, 10], [1, 6, 20]];
  var NOFIX = [['Rereading the whole thing three times in a row on day 0.', 'Massed rereading feels fluent but adds little: the reviews come before any forgetting.', [0, 0, 0]],
    ['Studying it once, for twice as long, on the evening of day 0.', 'More time in one session is still massed practice.', [0]],
    ['Rereading it once on day 2, then never looking at it again.', 'One review helps for a few days, but by day 30 little of that gain is left; several spaced reviews help far more, and testing yourself beats rereading.', [2]],
    ['Highlighting the key lines in three different colors on day 0.', 'Highlighting is not retrieval, and it all happens before any forgetting.', [0]],
    ['Copying all of the notes out neatly, twice, on day 0.', 'Copying is a passive review, massed on one day.', [0, 0]],
    ['Reading the notes aloud twice in a row on day 0, then putting them away.', 'Both readings come before any forgetting, so this is massed practice, and reading aloud is not retrieval.', [0, 0]]];
  function genForgetting(r, c){
    // Percent retained, a power-law decay (the shape of Ebbinghaus's
    // curve) with a little noise: whole numbers, always falling.
    var a = r.pick(c.decay || [0.35, 0.4, 0.45, 0.5, 0.55]), pts = [], prev = 101, late = r() < 0.5 ? [3, 4] : [4, 5];
    for(var g = 0; g < 100; g++){
      pts = []; prev = 101;
      DAYS.forEach(function(d){ var v = d === 0 ? 100 : Math.round(100 * Math.pow(1 + d, -a) + (r() - 0.5) * 4); v = Math.min(prev - 1, v); pts.push([d, v]); prev = v; });
      if(pts[0][1] - pts[1][1] > 2 * (pts[late[0]][1] - pts[late[1]][1])) break;
    }
    var dA = DAYS[late[0]], dB = DAYS[late[1]], span = dB - dA;
    var d1 = E('sub', [pts[0][1], pts[1][1]]), d2 = E('sub', [pts[late[0]][1], pts[late[1]][1]]);
    var text = '<p>' + c.lead + ' The graph shows the percent of the material the group still remembered after each delay (invented data for practice).</p>';
    var fixes = [[r.pick(FIXES), 'Spaced retrieval practice: each review after some forgetting makes the memory last longer (the spacing and testing effects).']].concat(M.shuffle(r, NOFIX).slice(0, 3));
    var steps = [
      num('drop1', 'How many percentage points were lost between day 0 and day 1?', d1, 0, { hint: 'Day 0 percent minus day 1 percent.', mistakes: [{ value: pts[1][1], why: 'That is the percent still remembered on day 1. The question asks how much was lost.' }] }),
      num('drop2', 'How many percentage points were lost between day ' + dA + ' and day ' + dB + '?', d2, 0, { hint: 'Day ' + dA + ' percent minus day ' + dB + ' percent.', mistakes: [{ value: pts[late[1]][1], why: 'That is the percent still remembered on day ' + dB + '. Subtract it from day ' + dA + '.' }] }),
      choice('shape', 'What do the two drops show about forgetting?', [
        ['Most forgetting happens soon after learning, then it levels off.', 'One day cost ' + n0(d1) + ' points; the ' + span + ' days from day ' + dA + ' to day ' + dB + ' cost only ' + n0(d2) + ': the shape Ebbinghaus first measured.'],
        ['Forgetting happens at a steady rate, the same loss every single day.', 'A steady rate would make the loss grow with the time passed. Compare ' + n0(d1) + ' points in one day with ' + n0(d2) + ' in ' + span + '.'],
        ['Most forgetting happens weeks later, long after the first few days.', 'The biggest loss is in the first day.'],
        ['Everything is lost after a week, and nothing at all is left after that.', 'Some material is still remembered on day 30 (' + pts[5][1] + '%).']
      ]),
      choice('fix', 'Which plan would most likely keep more of the material by day 30?', fixes)
    ];
    var sol = [
      'Day 0 to day 1: ' + pts[0][1] + ' − ' + pts[1][1] + ' = ' + n0(d1) + ' points. Day ' + dA + ' to day ' + dB + ': ' + pts[late[0]][1] + ' − ' + pts[late[1]][1] + ' = ' + n0(d2) + ' points.',
      'Forgetting is fast at first and then slows: the forgetting curve.',
      'Spaced retrieval practice flattens it: ' + fixes[0][0].charAt(0).toLowerCase() + fixes[0][0].slice(1)
    ];
    return { ctx: c.id, topic: c.topic, type: 'forgetting', text: text, steps: steps, solution: sol,
      given: { pts: pts, late: [dA, dB] }, figure: { kind: 'forget', pts: pts } };
  }

  var GEN = { serial: genSerial, spacing: genSpacing, interference: genInterference, forgetting: genForgetting };
  M.register('memoryLab', {
    WORDS: WORDS, list: list, recallP: recallP, simulate: simulate, score: score, norm: norm, shapeOk: shapeOk,
    retention: retention, curve: curve, FLOOR: FLOOR, FIXES: FIXES, FIX_DAYS: FIX_DAYS, NOFIX: NOFIX, BUMP: BUMP, FILLERS: FILLERS, PRESETS: PRESETS, SCENES: SCENES, DAYS: DAYS, S0: S0, GAIN: GAIN,
    TYPES: Object.keys(GEN),
    generate: function(r, ctx, type){
      var types = ctx.types || Object.keys(GEN);
      var ty = type && types.indexOf(type) > -1 ? type : r.pick(types);
      return GEN[ty](r, ctx);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
