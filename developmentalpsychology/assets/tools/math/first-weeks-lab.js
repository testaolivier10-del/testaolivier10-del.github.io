/* First Weeks Lab model: DvpMath.firstWeeksLab (docs/tools-v2-first-weeks-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/developmentalpsychology-tool-checks/first-weeks-lab.mjs)
   and the node test run this code.

   One invented pregnancy, day 0 (conception) to day 84. Two clocks: from conception, and a doctor's, which counts from the last
   period and so is always 14 days more. "n weeks" means n full weeks on either clock, so day 28 is 4 weeks, or 6 weeks pregnant.
     EVENTS       what happens on which day (approximate; the sources are at the end)
     PARTS        form: the days in which a part takes shape; after them, growth and the way it works go on
     sure(p, d)   'in' | 'early' | 'late' | null: null near an edge, where charts differ. Problems use only sure days
     mm(d), preg(d), late(d), line(d, mark), generate(r, type), check(p, answer). Types: TYPES.
   No risk is computed, and none may be: a window says that a part was being built, never that it was harmed. */
(function(G){
  'use strict';
  var M = G.DvpMath;
  if(!M) return;
  var D1 = 84, TUBE = 28, DUE = 14, TEST = 16;

  /* crown to rump in mm: Carnegie stages to day 56, then the fetal table (57 mm at 12 weeks pregnant, 81 at 14) */
  var SIZE = [[0, 0.1], [6, 0.15], [13, 0.2], [16, 0.4], [18, 1.2], [20, 2], [22, 2.8], [26, 3.8], [28, 4.5], [32, 6], [35, 8], [38, 9.5], [42, 12.5], [44, 14], [48, 17], [52, 21], [56, 29], [63, 44], [70, 57], [77, 68], [84, 81]];
  function mm(d){ var i; d = Math.max(0, Math.min(D1, d)); for(i = 1; i < SIZE.length; i++) if(d <= SIZE[i][0]){ var a = SIZE[i - 1], b = SIZE[i]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); } return 81; }

  var EVENTS = [
    { d: 0, t: 'one cell', say: 'an egg and a sperm have become one cell' },
    { d: 1, t: 'cells divide', say: 'the cell divides about once a day' },
    { d: 5, t: 'a hollow ball', say: 'it is a hollow ball of a hundred cells or more' },
    { d: 6, t: 'settling in', say: 'the ball burrows into the lining of the uterus', q: 'the ball of cells starts to burrow into the uterus' },
    { d: 14, t: 'three layers', say: 'the cells arrange themselves in three layers', q: 'the cells form three layers' },
    { d: 18, t: 'a groove', say: 'a groove runs down the back, and its edges rise', q: 'a groove runs down the back' },
    { d: 22, t: 'first heartbeat', say: 'the heart begins to beat, and the edges of the groove meet in the middle', q: 'the heart begins to beat' },
    { d: 25, t: 'zipping shut', say: 'the head end of the tube closes, and the zipper runs on toward the tail' },
    { d: 28, t: 'the tube is closed', say: 'the neural tube is closed, and small arm buds show', q: 'the neural tube is closed' },
    { d: 32, t: 'buds grow', say: 'arm and leg buds grow, and the eye begins to form' },
    { d: 37, t: 'hand plates', say: 'each arm ends in a flat plate, like a paddle', q: 'each arm ends in a flat plate' },
    { d: 44, t: 'finger rays', say: 'five rays show in each hand plate', q: 'finger rays show in the hand plate' },
    { d: 50, t: 'fingers part', say: 'the arms bend at the elbow, and the fingers begin to part' },
    { d: 56, t: 'fingers are free', say: 'the fingers are free, and all main parts have been started', q: 'the fingers are separate' },
    { d: 63, t: 'now a fetus', say: 'the roof of the mouth is closing, and from here on the parts mostly grow', q: 'the roof of the mouth is closing' },
    { d: 74, t: 'growing', say: 'the parts grow, and the brain goes on building until long after birth' }
  ];
  function evAt(d){ var e = EVENTS[0], i; for(i = 0; i < EVENTS.length; i++) if(EVENTS[i].d <= d + 1e-9) e = EVENTS[i]; return e; }

  /* form: days in which the part takes shape. Weeks 3 to 6 for the heart, and so on, as on the chart in the notes; the tube from the
     day table. core: the days on which the notes, Moore's chart and the stages all agree; past: from here on they agree that it is done */
  var PARTS = [
    { id: 'tube', name: 'Neural tube', low: 'the neural tube', form: [18, 28], core: [20, 27], past: 35 },
    { id: 'heart', name: 'Heart', low: 'the heart', form: [17, 42], core: [21, 39], past: 63 },
    { id: 'limbs', name: 'Arms and legs', low: 'the arms and legs', form: [26, 56], core: [28, 49], past: 63 },
    { id: 'eyes', name: 'Eyes', low: 'the eyes', form: [26, 52], core: [28, 48], on: true },
    { id: 'ears', name: 'Ears', low: 'the ears', form: [26, 63], core: [28, 56], on: true },
    { id: 'mouth', name: 'Roof of the mouth', low: 'the roof of the mouth', form: [42, 63], core: [45, 57], past: 70 },
    { id: 'brain', name: 'Brain', low: 'the brain', form: [18, D1], core: [21, D1], on: true }
  ];
  function part(id){ return PARTS.filter(function(p){ return p.id === id; })[0]; }
  function inForm(p, d){ return d >= p.form[0] && d <= p.form[1]; }
  function sure(p, d){ return d >= p.core[0] && d <= p.core[1] ? 'in' : d <= p.form[0] - 3 ? 'early' : d >= (p.past || 1e3) ? 'late' : null; }
  function forming(d){ return PARTS.filter(function(p){ return inForm(p, d); }); }
  function preg(d){ return Math.floor((d + 14) / 7); }                // full weeks on a doctor's clock
  function late(d){ return d - DUE; }

  /* ---- words */
  function f1(v){ return M.fixed(v, 1).replace(/\.0$/, ''); }
  function size(d){ var v = mm(d); return v < 0.95 ? 'under 1 mm' : v < 10 ? f1(v) + ' mm' : Math.round(v) + ' mm'; }
  function list(a){ return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function n(k, w){ return k + ' ' + w + (k === 1 ? '' : 's'); }
  function wks(d){ var w = Math.floor(d / 7), r = d % 7; return r ? n(w, 'week') + ' and ' + n(r, 'day') : n(w, 'week'); }
  function calendar(d){ return d < DUE ? 'nothing to notice' : d === DUE ? 'the period is due' : 'the period is ' + n(late(d), 'day') + ' late'; }
  /* the sentence under the picture. mark: { d, folic } or null */
  function line(d, mark){
    if(mark && mark.folic){ var left = TUBE - mark.d; return 'Folic acid started on day ' + mark.d + ', with the test, has [[film|' + n(left, 'day') + ' until the tube closes]]. That is why the advice is to start [[snap|a month before a pregnancy]]. Starting now is a question for a doctor or midwife.'; }
    if(mark){ var m = mark.d, f = forming(m).filter(function(p){ return p.id !== 'tube' || m < TUBE; }), done = PARTS.filter(function(p){ return m > p.form[1]; });
      if(m < DUE) return 'On day ' + m + ' [[film|no part is being built yet]]. An exposure this early usually either ends the pregnancy or leaves no mark. That is a rule of thumb, not a promise.';
      if(m < 17) return 'On day ' + m + ' the [[film|three layers]] are forming, and no organ has begun. What an exposure does depends on what it is, how much, and chance.';
      return 'On day ' + m + ' [[film|' + list(f.map(function(p){ return p.low; })) + ']] ' + (f.length === 1 ? 'is' : 'are') + ' being built' + (done.length > 3 ? ', and the other parts had formed before' : done.length ? ', and ' + list(done.map(function(p){ return p.low; })) + ' had formed before' : '') + '. Timing shows what could be disturbed, not what was. Most exposed pregnancies go well.'; }
    var e = evAt(d); return 'Day ' + d + ': [[film|' + e.say + ']]. In the kitchen, ' + (d < DUE ? 'there is [[snap|nothing to notice]].' : '[[snap|' + calendar(d) + ']]' + (d >= 21 ? ', and a doctor would say ' + preg(d) + ' weeks pregnant.' : '.'));
  }
  var CARE = 'An invented pregnancy. For a real one, ask a doctor or midwife: no chart can say what an exposure did.';

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'clock', label: 'Change the clock' }, { value: 'forming', label: 'What is being built?' }, { value: 'could', label: 'Does the timing fit?' }, { value: 'folic', label: 'Folic acid and the tube' }, { value: 'kind', label: 'Shape or growth' }, { value: 'order', label: 'What comes first?' }];
  var NAMES = ['Anna', 'Ruth', 'Yara', 'Dao', 'Lena', 'Nadia', 'Iris', 'Samira', 'Ines', 'Tomoko', 'Zola', 'Marta'];
  function mixIn(a, b){ Object.keys(b).forEach(function(k){ a[k] = b[k]; }); return a; }
  function base(type, topic, o){ return mixIn({ type: type, topic: topic, practice: '2', level: 'apply', diff: 2, day: 0 }, o); }
  function choose(r, right, bad){ var o = [{ key: 'ok', t: right }], w = {}; M.shuffle(r, bad.slice()).slice(0, 3).forEach(function(b, i){ o.push({ key: 'w' + i, t: b[0] }); w['w' + i] = b[1]; }); return { options: M.shuffle(r, o), whys: w, answer: 'ok', key: 'ok' }; }
  function typed(key, unit, lab, slips){ return { key: key, unit: unit, lab: lab, slips: slips.filter(function(m, i){ return isFinite(m.value) && m.value > 0 && m.value !== key && slips.every(function(q, j){ return j >= i || q.value !== m.value; }); }) }; }
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function addDays(m, d, k){ d += k; while(d > LEN[m]){ d -= LEN[m]; m = (m + 1) % 12; } return [m, d]; }
  function date(x){ return MON[x[0]] + ' ' + x[1]; }
  var EXPO = ['a high fever for three days', 'to take a strong medicine for a week', 'an X-ray after a fall', 'a stomach infection with a fever', 'a day of work with paint fumes'];
  function had(x){ return /^to /.test(x) ? x : x; }

  var GEN = {
    clock: function(r){
      var k = r.pick(['toCon', 'toPreg', 'days', 'late', 'date']), who = r.pick(NAMES), w, d, p, two = 'A doctor’s clock starts at the last period, two weeks before conception.';
      if(k === 'toCon'){ w = r.int(4, 30); p = mixIn({ day: Math.min(D1, (w - 2) * 7), text: r.pick(['A pregnancy app tells ' + who + ' “' + w + ' weeks”', 'The midwife writes “' + w + ' weeks” on ' + who + '’s card', 'A scan report says “' + w + ' weeks”']) + '. How many weeks is that from conception?' }, typed(w - 2, 'weeks', 'From conception', [{ value: w + 2, why: 'Conception comes after the last period, so the number from conception is smaller.' }, { value: w, why: 'That is still the doctor’s clock.' }])); p.solution = [two, w + ' − 2 = ' + (w - 2) + ' weeks from conception.']; }
      if(k === 'toPreg'){ w = r.int(2, 28); p = mixIn({ day: Math.min(D1, w * 7), text: r.pick(['A textbook describes an embryo or fetus ' + w + ' weeks after conception', 'A museum label says “' + w + ' weeks after conception”', 'A research paper counts ' + w + ' weeks from conception']) + '. How many weeks pregnant would a doctor say?' }, typed(w + 2, 'weeks', 'A doctor says', [{ value: w - 2, why: 'The doctor’s clock starts earlier, so its number is larger.' }, { value: w, why: 'That is still the book’s clock.' }])); p.solution = [two, w + ' + 2 = ' + (w + 2) + ' weeks pregnant.']; }
      if(k === 'days'){ d = r.int(15, 83); p = mixIn({ day: d, text: 'It is day ' + d + ' after conception. How many full weeks pregnant would a doctor say?' }, typed(preg(d), 'weeks', 'A doctor says', [{ value: Math.floor(d / 7), why: 'That counts from conception. Add the 14 days before it.' }, { value: Math.ceil((d + 14) / 7), why: 'Count only the weeks that are complete.' }])); p.solution = ['Add 14 days: ' + d + ' + 14 = ' + (d + 14) + ' days since the last period began.', (d + 14) + ' days are ' + wks(d + 14) + ', so a doctor says ' + preg(d) + ' weeks.']; }
      if(k === 'late'){ var L = r.int(1, 21); d = DUE + L; p = mixIn({ day: d, text: who + '’s cycle is always 28 days, and the period is ' + n(L, 'day') + ' late. If there is a pregnancy, about how many days ago was conception?' }, typed(d, 'days', 'Since conception', [{ value: L, why: 'That counts from the day the period was due. Conception was about two weeks before that.' }, { value: 28 + L, why: 'That counts from the start of the last period. Conception came about 14 days after it.' }, { value: L + 7, why: 'Between conception and the day a period is due lie about two weeks, not one.' }])); p.solution = ['In a 28 day cycle conception is about 14 days before the next period is due.', '14 + ' + L + ' = ' + d + ' days.', d >= TUBE ? 'By then the neural tube has closed.' : d >= 22 ? 'By then the heart is beating.' : 'The heart begins to beat around day 22.']; }
      if(k === 'date'){ var m0 = r.int(0, 11), d0 = r.int(1, LEN[m0]), wk = r.int(5, 14), ex = r.int(0, 6), t = wk * 7 + ex; d = t - 14; p = mixIn({ day: Math.min(D1, d), text: who + '’s last period began on ' + date([m0, d0]) + '. Today is ' + date(addDays(m0, d0, t)) + '. How many full weeks pregnant would a doctor say?' + (m0 <= 1 && addDays(m0, d0, t)[0] >= 2 && addDays(m0, d0, t)[0] < 7 ? ' (February has 28 days.)' : '') }, typed(wk, 'weeks', 'A doctor says', [{ value: wk - 2, why: 'That counts from conception. A doctor counts from the first day of the last period.' }, { value: wk + 1, why: 'Count only the weeks that are complete.' }, { value: wk + 2, why: 'The last period is already the start of the doctor’s clock. Add nothing.' }])); p.solution = ['From ' + date([m0, d0]) + ' to ' + date(addDays(m0, d0, t)) + ' are ' + t + ' days.', t + ' days are ' + wks(t) + ', so a doctor says ' + wk + ' weeks.', 'Conception was about two weeks after the period began, so that clock shows ' + (wk - 2) + ' weeks.']; }
      p.hints = [k === 'date' ? 'A doctor counts from the first day of the last period. How many days is that?' : 'Which clock is given, and which one is asked for?', k === 'late' ? 'Conception is about 14 days before the day the period is due.' : k === 'date' ? 'Divide the days by 7 and keep the full weeks.' : 'The two clocks differ by 14 days, always.'];
      return base('clock', 'germinal-embryonic', mixIn(p, { sub: k, hideDoc: true, practice: '1', todo: k === 'date' ? 'Count the days, then the full weeks.' : 'The two clocks are two weeks apart.' }));
    },

    forming: function(r){
      for(;;){
        var w = r.int(4, 9), d = (w - 2) * 7 + r.int(0, 6), byDoc = r() < 0.6, q = PARTS.filter(function(p){ return p.id !== 'brain'; }), yes = q.filter(function(p){ return sure(p, d) === 'in'; }), no = q.filter(function(p){ var s = sure(p, d); return s === 'early' || s === 'late'; }), flip = r() < 0.45;
        if(flip ? yes.length < 3 || !no.length : !yes.length || no.length < 3) continue;
        var x = r.pick(flip ? no : yes), why = function(p){ var s = sure(p, d); return s === 'in' ? cap(p.low) + (p.id === 'limbs' || /s$/.test(p.name) ? ' are' : ' is') + ' being built from about day ' + p.form[0] + ' to day ' + p.form[1] + ', and day ' + d + ' lies inside.' : s === 'early' ? 'Too early: that begins around day ' + p.form[0] + '.' : 'Too late: that was finished around day ' + p.form[1] + '.'; };
        var ch = choose(r, x.name, (flip ? yes : no).map(function(p){ return [p.name, why(p)]; })), when = byDoc ? 'A doctor says ' + n(w, 'week') + (d % 7 ? ' and ' + n(d % 7, 'day') : '') + ' pregnant' : 'It is day ' + d + ' after conception';
        return base('forming', 'teratogens', mixIn(ch, { at: d, flip: flip, text: when + '. Which of these is ' + (flip ? '<b>not</b> ' : '') + 'being built now?', todo: 'Drag to that day and look at the bars.', hints: [byDoc ? 'Take two weeks off to get to the days from conception.' : 'Drag the knob to day ' + d + '.', (byDoc ? 'That is day ' + d + '. ' : '') + 'Which bars does the line cross there?'], solution: (byDoc ? ['Take off two weeks: day ' + d + ' after conception.'] : []).concat([why(x), 'Being built on day ' + d + ': ' + list(yes.map(function(p){ return p.low; })) + '. The brain is being built all the time.']) }));
      }
    },

    could: function(r){
      for(;;){
        var p = r.pick(PARTS.filter(function(x){ return x.id !== 'brain'; })), w = r.int(3, 16), a = (w - 2) * 7, b = a + 6, s = sure(p, a), who = r.pick(NAMES), ex = r.pick(EXPO); if(a < DUE || !s || sure(p, b) !== s || p.on && p.id === 'brain') continue;
        var part2 = { tube: 'the way the neural tube closes', heart: 'the way the heart takes shape', limbs: 'the way the arms and legs take shape', eyes: 'the way the eyes take shape', ears: 'the way the ears take shape', mouth: 'the way the roof of the mouth closes' }[p.id], right = { in: 'The timing fits, but timing alone does not show a cause', early: 'Unlikely: that part begins later', late: 'Unlikely: that part had already formed' }[s];
        var bad = [['Yes, that was the cause', 'Timing shows what could be disturbed. It never shows that something was.'], ['The timing cannot help here', 'It can. A part can change in shape only while it is being built.'], s !== 'in' && ['The timing fits, but timing alone does not show a cause', 'It does not fit. This part is built from about day ' + p.form[0] + ' to day ' + p.form[1] + '.'], s !== 'early' && ['Unlikely: that part begins later', 'It begins around day ' + p.form[0] + ', and this was day ' + a + ' to ' + b + '.'], s !== 'late' && ['Unlikely: that part had already formed', 'It is finished around day ' + p.form[1] + ', and this was day ' + a + ' to ' + b + '.']].filter(Boolean);
        return base('could', 'teratogens', mixIn(choose(r, right, bad), { at: Math.min(D1, a + 3), mark: a + 3 <= D1 ? a + 3 : null, part: p.id, w: w, practice: '4', level: 'analyze', diff: 3, text: who + ' was ' + w + ' weeks pregnant and had ' + (/^to /.test(ex) ? ex : ex) + '. Could that have disturbed ' + part2 + '?', todo: '“' + w + ' weeks pregnant” is a doctor’s clock.', hints: ['How many days after conception was that? Take off two weeks first.', 'Day ' + a + ' to ' + b + '. ' + p.name + ': about day ' + p.form[0] + ' to ' + p.form[1] + '.'],
          solution: [w + ' weeks pregnant is ' + (w - 2) + ' weeks after conception: day ' + a + ' to ' + b + '.', p.name + ': built from about day ' + p.form[0] + ' to day ' + p.form[1] + '.', s === 'in' ? 'So it could be disturbed then. Whether it was depends on what it was, how much, genes and chance. Most exposed pregnancies go well, and often no cause is found.' : 'So this explanation is unlikely. It does not tell what the cause was. Most of the time it is nothing the parents did.'] }));
      }
    },

    folic: function(r){
      var k = r.pick(['test', 'late', 'visit', 'test', 'late', 'visit', 'when', 'why']), who = r.pick(NAMES), d, p;
      if(k === 'test'){ d = r.int(15, 26); p = mixIn({ at: d, day: d, folic: d, text: who + '’s test shows two lines on day ' + d + ' after conception, and ' + who + ' starts folic acid that day. How many days are left until the neural tube closes?' }, typed(TUBE - d, 'days', 'Days left', [{ value: d, why: 'That is how long the pregnancy has lasted. How far is it to day 28?' }, { value: 42 - d, why: 'Day 42 is on a doctor’s clock. From conception it is day 28.' }])); p.solution = ['The tube closes by about day 28.', '28 − ' + d + ' = ' + n(TUBE - d, 'day') + '.', 'The advice is to start a month before a pregnancy, so that all of those days are covered.']; }
      if(k === 'late'){ var L = r.int(1, 13); d = DUE + L; p = mixIn({ at: d, folic: d, text: who + '’s period is ' + n(L, 'day') + ' late, and the test is positive. ' + who + ' starts folic acid today. How many days are left until the neural tube closes?' }, typed(DUE - L, 'days', 'Days left', [{ value: TUBE - L, why: 'The period was due about 14 days after conception. Count those days, too.' }, { value: d, why: 'That is how many days have passed since conception. How far is it to day 28?' }])); p.solution = ['The period is due about 14 days after conception, so today is day 14 + ' + L + ' = ' + d + '.', '28 − ' + d + ' = ' + n(DUE - L, 'day') + '.', 'This is why the advice is to start before a pregnancy, and not at the test.']; }
      if(k === 'visit'){ var w = r.int(7, 14); d = (w - 2) * 7; p = mixIn({ at: d, folic: d, text: who + ' has a first appointment at ' + w + ' weeks pregnant and hears about folic acid there. How many days ago did the neural tube close?' }, typed(d - TUBE, 'days', 'Days ago', [{ value: w * 7 - TUBE, why: 'You took ' + w + ' weeks from the doctor’s clock and day 28 from the other one. Use the same clock for both.' }, { value: d, why: 'That is the time since conception.' }])); p.solution = [w + ' weeks pregnant is ' + (w - 2) + ' weeks after conception, which is day ' + d + '.', d + ' − 28 = ' + (d - TUBE) + ' days.', 'So this advice has to reach people before a pregnancy. It is no reason to blame anyone: most tubes close well without it.']; }
      if(k === 'when'){ p = choose(r, 'At least a month before a pregnancy begins', M.shuffle(r, [['On the day the test is positive', 'By then about half of the time until the tube closes is over, or more.'], ['At the first appointment', 'That is often after day 28, when the tube has closed.'], ['After the first three months', 'By then the tube closed long ago.'], ['In the last month, when the baby grows fastest', 'Folic acid is about the neural tube, and that is built in the first four weeks.']])); p.text = r.pick([who + ' and a partner would like a baby next year', 'A poster in a pharmacy is for people who might become pregnant', 'A doctor talks with ' + who + ', who might stop using birth control']) + '. When should folic acid start?'; p.at = 28; p.solution = ['The neural tube closes by about day 28 after conception, when a period is only two weeks late.', 'Health agencies advise 400 micrograms a day from at least a month before.']; }
      if(k === 'why'){ var L2 = r.int(2, 13); p = choose(r, 'The tube closes when the period is only two weeks late', [['Folic acid needs a year to work', 'The usual advice is one month before. The point is when the tube closes.'], ['It helps to become pregnant', 'That is not what it is for. It lowers the risk that the tube stays open.'], ['The tube closes on the day of conception', 'On that day there is one cell. The tube closes about day 28.'], ['Babies need it only at birth', 'It matters while the tube closes, in the first four weeks.']]); p.text = who + ' found out ' + n(L2, 'day') + ' after the missed period and asks: “Why do they tell people to take folic acid <b>before</b> they are pregnant?”'; p.at = 28; p.solution = ['A period is due on about day 14, and the tube is closed by about day 28.', who + ' found out on about day ' + (DUE + L2) + '. Many people find out later, so starting at the test often misses the days that matter.']; }
      p.hints = p.hints || ['On which day after conception does the neural tube close?', k === 'visit' ? 'Take two weeks off the doctor’s number, then make days.' : k === 'late' ? 'The period is due on about day 14.' : 'About day 28.'];
      return base('folic', 'maternal-factors', mixIn({ sub: k, todo: k === 'visit' ? 'Bring both numbers to one clock.' : 'The bar of the neural tube shows where it ends.' }, p));
    },

    kind: function(r){
      for(;;){
        var early = r() < 0.4, w = early ? r.int(6, 8) : r.int(16, 36), d = (w - 2) * 7, who = r.pick(NAMES), ex = r.pick([['heavy drinking', 'alcohol'], ['an untreated infection', 'an infection'], ['very little food', 'hunger'], ['a high level of lead in the water', 'lead']]), x = part(r.pick(['limbs', 'heart']));
        var right = early ? 'The shape of parts such as ' + (x.id === 'heart' ? 'the heart' : 'the arms and legs') + ', and growth' : 'Growth, and the way the brain works';
        var bad = early ? [['Only growth, since all parts have formed', 'Several parts are still being built at ' + w + ' weeks pregnant.'], ['Nothing, since it is too early', 'The time in which no part is built ends about 14 days after conception.'], ['Only the way the brain works', 'The brain is one of several parts being built now.']] : [['The number of fingers', 'Fingers are separate by about day 56, which is 10 weeks pregnant.'], ['Nothing, since all parts have formed', 'Formed is not finished. Parts grow, and the brain develops the whole time.'], ['Whether the neural tube closes', 'It closed about day 28, which is 6 weeks pregnant.'], ['Which rooms the heart has', 'The heart has its rooms by about 10 weeks pregnant.']];
        return base('kind', 'teratogens', mixIn(choose(r, right, bad), { at: Math.min(D1, d), early: early, w: w, practice: '4', level: 'analyze', text: 'A study looks at ' + ex[0] + ' ' + (early ? 'at ' + w + ' weeks of pregnancy' : 'from ' + w + ' weeks of pregnancy on') + '. What can still be affected?', todo: 'Which parts are being built, and which only grow?', hints: [w + ' weeks pregnant is day ' + d + ' after conception.', early ? 'Several bars are dark there.' : 'All bars but one have turned light by then.'], solution: [w + ' weeks pregnant is ' + (w - 2) + ' weeks after conception.', early ? 'Parts still being built can be changed in shape, and growth can be affected as well.' : 'The main parts have their shape. The same exposure can now affect growth and the way parts work, above all the brain, which develops throughout.', 'It raises a chance. It does not decide what happens.'] }));
      }
    },

    order: function(r){
      var E = EVENTS.filter(function(e){ return e.q; }).concat([{ d: DUE, q: 'the period is due', cal: 1 }, { d: TEST, q: 'a test can show two lines', cal: 1 }, { d: 42, q: 'a doctor says “8 weeks pregnant”', cal: 1 }]);
      for(;;){
        var x = M.shuffle(r, E).slice(0, 4).sort(function(a, b){ return a.d - b.d; }), last = r() < 0.5, ok = x.every(function(e, i){ return !i || e.d - x[i - 1].d >= 4; }); if(!ok || !x.some(function(e){ return e.cal; }) || !x.some(function(e){ return !e.cal; })) continue;
        var win = last ? x[3] : x[0];
        return base('order', 'germinal-embryonic', mixIn(choose(r, cap(win.q), x.filter(function(e){ return e !== win; }).map(function(e){ return [cap(e.q), 'That is about day ' + e.d + '. One of the others is ' + (last ? 'later' : 'earlier') + '.']; })), { at: win.d, last: last, days: x.map(function(e){ return e.d; }), text: 'Four things happen in the first weeks. Which one comes <b>' + (last ? 'last' : 'first') + '</b>?', todo: 'Drag the day and watch the kitchen and the embryo.', hints: ['The period is due about two weeks after conception. What happens before that, and what after?', 'Two of them: ' + x[1].q + ', day ' + x[1].d + '; ' + x[2].q + ', day ' + x[2].d + '.'], solution: x.map(function(e){ return 'Day ' + e.d + ': ' + e.q + '.'; }) }));
      }
    }
  };
  function generate(r, type){ return GEN[type && GEN[type] ? type : r.pick(TYPES).value](r); }
  function readNum(raw){ var s = String(raw == null ? '' : raw).trim().toLowerCase().replace(/[−–—]/g, '-').replace(/^(about|~|≈|week|day)\s*/, '').replace(/\s*(full\s*)?(weeks?|days?|w|d)\.?\s*(ago|left|pregnant)?\s*$/, '').replace(/\s+/g, ''); if(!s) return String(raw || '').trim() ? NaN : null; s = s.replace(',', '.'); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    var v = readNum(a); if(v == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(v)) return { blank: true, why: ['Type one number, such as 7.'] };
    if(Math.abs(v - p.key) < 0.01) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return Math.abs(v - m.value) < 0.01; })[0]; if(s) return { ok: false, why: [s.why] };
    return { ok: false, why: [p.type === 'folic' ? 'Not yet. Find today’s day after conception, then compare it with day 28.' : p.sub === 'date' ? 'Not yet. Count the days between the two dates, then divide by 7.' : p.sub === 'late' ? 'Not yet. The period is due about 14 days after conception.' : 'Not yet. The two clocks are 14 days apart, and the doctor’s number is the larger one.'] };
  }

  /* Sources read 2026-12-30: UNSW Embryology, Carnegie stage table, timeline, and crown to rump table; Moore's critical periods in LifeMap's
     table; MotherToBaby, Critical Periods; CDC on folic acid; the course notes (chart of weeks 3 to 6, 4 to 8, 6 to 9). */
  M.register('firstWeeksLab', { D1: D1, TUBE: TUBE, DUE: DUE, TEST: TEST, SIZE: SIZE, EVENTS: EVENTS, PARTS: PARTS, CARE: CARE, NAMES: NAMES, mm: mm, size: size, evAt: evAt, part: part, inForm: inForm, sure: sure, forming: forming, preg: preg, late: late, calendar: calendar, addDays: addDays, line: line, f1: f1, TYPES: TYPES, readNum: readNum, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
