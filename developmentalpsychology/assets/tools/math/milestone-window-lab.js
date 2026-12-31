/* Milestone Window Lab model: DvpMath.milestoneWindowLab (docs/tools-v2-milestone-window-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/developmentalpsychology-tool-checks/milestone-window-lab.mjs) and the test run it.

   Fifty healthy babies of the same age, and the published spread of six gross motor milestones.
     P        WHO Multicentre Growth Reference Study, "Percentiles and mean in days and months for six gross motor
              milestones" (who.int, read 2026-12-30): eleven percentiles in days for each milestone, plus mean and SD.
     share(m, months)   the share of babies who have reached milestone m by that age, interpolated between the published
              percentiles and never read outside them (below the 1st it says "under 1 in 100", above the 99th "over 99")
     at(m, pct)         the age of a percentile; deal(n) the n babies, evenly spaced in the published distribution
     room(months)       what each of the fifty babies is doing, and the counts
     line(months), generate(r, type), check(p, a). Types: TYPES.
   Nothing here is a screening test: the words say "have it checked", never a name for anything. */
(function(G){
  'use strict';
  var M = G.DvpMath;
  if(!M) return;
  var DAY = 30.4375, N = 50, SKIP = 0.043; // 4.3% of the children never crawled on hands and knees (WHO 2006)
  var PCT = [1, 3, 5, 10, 25, 50, 75, 90, 95, 97, 99];
  var P = [
    { id: 'sit', name: 'Sits without support', short: 'Sits', pose: 'sit', days: [115, 125, 131, 140, 158, 179, 204, 229, 245, 256, 279], mean: 182, sd: 35 },
    { id: 'stand', name: 'Stands with help', short: 'Stands held', pose: 'pull', days: [147, 160, 167, 178, 200, 226, 256, 287, 307, 320, 348], mean: 230, sd: 43 },
    { id: 'crawl', name: 'Crawls on hands and knees', short: 'Crawls', pose: 'crawl', days: [157, 177, 187, 202, 226, 254, 284, 319, 345, 364, 409], mean: 259, sd: 51, skip: true },
    { id: 'walkhelp', name: 'Walks holding on', short: 'Walks held', pose: 'cruise', days: [181, 200, 210, 225, 249, 275, 304, 336, 360, 378, 418], mean: 279, sd: 45 },
    { id: 'standalone', name: 'Stands alone', short: 'Stands', pose: 'stand', days: [211, 235, 248, 266, 296, 330, 367, 408, 438, 461, 514], mean: 334, sd: 57 },
    { id: 'walk', name: 'Walks alone', short: 'Walks', pose: 'walk', days: [250, 274, 286, 304, 333, 365, 400, 438, 466, 487, 534], mean: 368, sd: 54 }
  ];
  function part(id){ return P.filter(function(p){ return p.id === id; })[0]; }
  /* months as the WHO table prints them for the published days (its own rounding), and days/30.4375 in between */
  var DAYMO = { 115: 3.8, 125: 4.1, 131: 4.3, 140: 4.6, 158: 5.2, 179: 5.9, 204: 6.7, 229: 7.5, 245: 8, 256: 8.4, 279: 9.2,
    147: 4.8, 160: 5.2, 167: 5.5, 178: 5.9, 200: 6.6, 226: 7.4, 287: 9.4, 307: 10.1, 320: 10.5, 348: 11.4,
    157: 5.2, 177: 5.8, 187: 6.1, 202: 6.6, 254: 8.3, 284: 9.3, 319: 10.5, 345: 11.3, 364: 12, 409: 13.5,
    181: 5.9, 210: 6.9, 225: 7.4, 249: 8.2, 275: 9, 304: 10, 336: 11, 360: 11.8, 378: 12.4, 418: 13.7,
    211: 6.9, 235: 7.7, 248: 8.1, 266: 8.8, 296: 9.7, 330: 10.8, 367: 12, 408: 13.4, 438: 14.4, 461: 15.2, 514: 16.9,
    250: 8.2, 274: 9, 286: 9.4, 333: 11, 365: 12, 400: 13.1, 466: 15.3, 487: 16, 534: 17.6 };
  function mo(d){ return DAYMO[d] != null ? DAYMO[d] : d / DAY; }
  function f1(v){ return M.fixed(v, 1).replace(/\.0$/, ''); }
  /* the age at a percentile, in months. Only the published eleven are exact; between them the age is interpolated. */
  function at(m, pct){
    var p = typeof m === 'string' ? part(m) : m, i; if(pct <= PCT[0]) return mo(p.days[0]); if(pct >= PCT[10]) return mo(p.days[10]);
    for(i = 1; i < PCT.length; i++) if(pct <= PCT[i]) return mo(p.days[i - 1] + (p.days[i] - p.days[i - 1]) * (pct - PCT[i - 1]) / (PCT[i] - PCT[i - 1]));
    return mo(p.days[10]);
  }
  /* the share (per cent) that has reached it by this age; null outside the published window, where the study says nothing */
  function share(m, months){
    var p = typeof m === 'string' ? part(m) : m, d = months * DAY, i;
    for(i = 0; i < PCT.length; i++) if(Math.abs(mo(p.days[i]) - months) < 1e-9) return PCT[i]; // an age WHO prints is its percentile, although the printed month is rounded
    if(d < p.days[0] - 1e-6) return 0; if(d > p.days[10] + 1e-6) return 100; if(d <= p.days[0]) return PCT[0];
    for(i = 1; i < PCT.length; i++) if(d <= p.days[i]) return Math.round((PCT[i - 1] + (PCT[i] - PCT[i - 1]) * (d - p.days[i - 1]) / (p.days[i] - p.days[i - 1])) * 1e9) / 1e9;
    return 100;
  }
  function known(m, months){ var p = typeof m === 'string' ? part(m) : m, d = months * DAY; return d >= p.days[0] && d <= p.days[10]; }
  function inWindow(m, months){ var p = typeof m === 'string' ? part(m) : m, d = months * DAY; return d >= p.days[0] && d <= p.days[10]; }

  /* the fifty babies. Baby i takes the quantile (i + 0.5) / N of every milestone, in an order that shifts from one
     milestone to the next, so that an early sitter is often but not always an early walker. However the order is
     shuffled, the number past a milestone at an age is exactly N x share / 100, which is what the room counts. */
  var DEAL = null;
  function deal(){
    if(DEAL) return DEAL; var r = M.rng(20261230), rank = {}, base = [], i;
    for(i = 0; i < N; i++) base.push(i);
    P.forEach(function(p, k){
      var q = base.slice(), j; for(j = 0; j < N; j++){ var swap = j + Math.floor(r() * Math.min(N - j, k ? 14 : N)); var t = q[j]; q[j] = q[swap]; q[swap] = t; }
      rank[p.id] = q; // q[j] is the baby that holds the (j + 0.5)/N quantile of this milestone
    });
    var skip = [], used = {}; while(skip.length < Math.round(N * SKIP)){ var b = Math.floor(r() * N); if(!used[b]){ used[b] = 1; skip.push(b); } }
    DEAL = { rank: rank, skip: skip }; return DEAL;
  }
  /* what every baby is doing at this age, and the counts. A baby shows the last milestone it has reached. */
  function room(months){
    var D = deal(), who = [], i, counts = {};
    for(i = 0; i < N; i++) who.push({ i: i, pose: 'lie', reached: {}, skips: D.skip.indexOf(i) >= 0 });
    P.forEach(function(p){
      var n = Math.round(N * share(p, months) / 100), list = D.rank[p.id], j, got = 0;
      for(j = 0; j < N && got < n; j++){ var b = list[j]; if(p.skip && who[b].skips) continue; who[b].reached[p.id] = true; got++; }
      counts[p.id] = got;
    });
    who.forEach(function(b){ P.forEach(function(p){ if(b.reached[p.id]) b.pose = p.pose; }); });
    return { who: who, counts: counts, months: months, n: N };
  }
  function line(months){
    var R = room(months), c = R.counts, most = P.filter(function(p){ return c[p.id] > 0 && c[p.id] < N; });
    var bits = P.filter(function(p){ return c[p.id] > 0; }).map(function(p){ return c[p.id] + ' ' + p.name.toLowerCase().replace('sits', 'sit').replace('stands', 'stand').replace('crawls', 'crawl').replace('walks', 'walk'); });
    var head = 'At [[a|' + f1(months) + ' months]], of these fifty healthy babies: ';
    if(!bits.length) return head + '[[b|none has reached any of the six yet]]. The earliest 1 in 100 sits at ' + f1(at('sit', 1)) + ' months.';
    return head + '[[b|' + bits.join(', ') + ']]. ' + (most.length ? 'Same age, same room, and they are all healthy.' : 'Every one of them has reached all six.');
  }
  var CARE = 'Fifty invented babies, with the spread of a WHO study of 816 children. A child outside a window is a reason to ask a nurse or doctor, never a diagnosis.';

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'share', label: 'How many of 100?' }, { value: 'window', label: 'Inside the window?' }, { value: 'which', label: 'Which number is it?' }, { value: 'order', label: 'Put them in order' }, { value: 'visit', label: 'Two visits' }, { value: 'parent', label: 'What to say' }];
  var T0 = 'infant-motor';
  function mixIn(a, b){ Object.keys(b).forEach(function(k){ a[k] = b[k]; }); return a; }
  function base(type, o){ return mixIn({ type: type, topic: T0, practice: '2', level: 'apply', diff: 2 }, o); }
  function choose(r, right, bad){ var o = [{ key: 'ok', t: right }], w = {}; M.shuffle(r, bad.slice()).slice(0, 3).forEach(function(b, i){ o.push({ key: 'w' + i, t: b[0] }); w['w' + i] = b[1]; }); return { options: M.shuffle(r, o), whys: w, answer: 'ok', key: 'ok' }; }
  function typed(key, unit, lab, slips){ return { key: key, unit: unit, lab: lab, tol: 0.001, slips: slips.filter(function(m, i){ return isFinite(m.value) && Math.abs(m.value - key) > 0.01 && slips.every(function(q, j){ return j >= i || Math.abs(q.value - m.value) > 1e-9; }); }) }; }
  var NAMES = ['Ilias', 'Noor', 'Mira', 'Tobi', 'Ava', 'Kiran', 'Samu', 'Lea', 'Oskar', 'Nia', 'Idris', 'Mei'];

  var GEN = {
    /* only at a published percentile: in between, the study does not say. The room holds two babies who never crawl, so it is not asked about the last crawlers. */
    share: function(r){
      var p = r.pick(P), k = r.int(0, 10), pct = PCT[k], months = mo(p.days[k]), ask = r.pick(p.skip && k > 8 ? ['have', 'not'] : ['have', 'have', 'not', 'room', 'age']);
      var lab = { have: 'Of 100 babies', not: 'Of 100 babies', room: 'Of the 50 in the room', age: 'Age' }[ask], unit = ask === 'age' ? 'months' : ask === 'room' ? 'of 50' : 'of 100';
      var key = ask === 'have' ? pct : ask === 'not' ? 100 - pct : ask === 'room' ? Math.round(N * pct / 100) : Math.round(months * 10) / 10;
      var txt = ask === 'age' ? 'By which age have ' + pct + ' of 100 healthy babies reached ' + p.name.toLowerCase() + '? Drag until the count fits, and read the age.'
        : 'The WHO study puts ' + p.name.toLowerCase() + ' at ' + f1(months) + ' months for the ' + ord(pct) + ' percentile. ' + { have: 'Of 100 healthy babies, how many have reached it by then?', not: 'Of 100 healthy babies, how many have <b>not</b> reached it by then?', room: 'Of the 50 babies in this room at that age, how many have reached it?' }[ask];
      var q = base('share', mixIn({ at: ask === 'age' ? 3 : months, goal: months,  part: p.id, pct: pct, ask: ask, free: true, text: txt, todo: ask === 'age' ? 'In this room of 50 that is ' + (pct === 1 ? 'the first baby' : 'about ' + Math.round(N * pct / 100) + ' babies') + '.' : 'A percentile is a place in line.' }, typed(key, unit, lab, [
        { value: ask === 'not' ? pct : 100 - pct, why: ask === 'not' ? 'That is how many have reached it. The question asks for the others.' : 'That is how many have not reached it yet.' },
        { value: ask === 'room' ? pct : Math.round(N * pct / 100), why: ask === 'room' ? 'That is out of 100. The room holds 50 babies.' : 'That is the count in a room of 50, not of 100.' },
        { value: Math.round(months * 10) / 10, why: 'That is the age in months, not a count of babies.' }, { value: 50, why: 'The middle is the 50th percentile; this one is the ' + ord(pct) + '.' }])));
      if(ask === 'room') q.tol = N * pct / 100 % 1 ? 1 : 0.001; if(ask === 'age') q.tol = 0.2; q.slips = q.slips.filter(function(z){ return Math.abs(z.value - q.key) > q.tol + 1e-9; }); // half a baby may be rounded either way; an age read off the picture need not match to the tenth
      q.hints = [ask === 'age' ? 'Which published percentile is ' + pct + '?' : 'The percentile <b>is</b> the number of babies in 100.', ask === 'age' ? 'The ' + ord(pct) + ' percentile of this milestone.' : 'The ' + ord(pct) + ' percentile means ' + pct + ' of 100 by that age.'];
      q.solution = ['A percentile is a place in line: the ' + ord(pct) + ' percentile is the age by which ' + pct + ' of 100 have reached the milestone.',
        'At ' + f1(months) + ' months, ' + pct + ' of 100 can do it and ' + (100 - pct) + ' cannot yet; in a room of 50, the number who can is ' + Math.round(N * pct / 100) + '.',
        'Only the eleven published percentiles are exact. Between them the picture interpolates, and outside ' + f1(mo(p.days[0])) + ' to ' + f1(mo(p.days[10])) + ' months the study says nothing.'];
      return q;
    },

    window: function(r){
      var inside = r() < 0.6, p = r.pick(inside ? P : P.filter(function(q){ return !q.skip; })), lo = mo(p.days[0]), hi = mo(p.days[10]), who = r.pick(NAMES), months;
      if(inside) months = Math.round((lo + (hi - lo) * (0.25 + r() * 0.7)) * 2) / 2; else months = Math.round((hi + 0.6 + r() * 3) * 2) / 2;
      var pct = inside ? Math.round(share(p, months)) : null;
      var right = inside ? 'Inside the window: ' + pct + ' of 100 have reached it, and ' + (100 - pct) + ' have not' : 'Outside the window: worth asking a nurse or doctor to take a look';
      var bad = [[inside ? 'Outside the window: ask for a check' : 'Inside the window: nothing to think about', 'Read the bar: the published window for this one runs from ' + f1(lo) + ' to ' + f1(hi) + ' months.'],
        ['Late, because most babies do it earlier', 'Earlier than most is not late. The window is wide on purpose.'],
        [inside ? 'Too early to be healthy' : 'Nothing can be said about this', inside ? 'Early is as healthy as late inside the window.' : 'Something can be said: this is past the published window, so a check is sensible.'],
        ['It depends on what the neighbor’s baby did', 'One other child is no yardstick. The window is.']];
      return base('window', mixIn(choose(r, right, bad), { at: Math.min(months, 19), part: p.id, inside: inside, practice: '4', level: 'analyze', diff: 3, text: who + ' is ' + f1(months) + ' months old and does not yet ' + bare(p) + '. What does the window say?', todo: 'Find the bar and read where ' + f1(months) + ' months falls.',
        hints: ['The published window runs from the 1st to the 99th percentile.', 'For ' + p.name.toLowerCase() + ': ' + f1(lo) + ' to ' + f1(hi) + ' months.'],
        solution: ['The window for ' + p.name.toLowerCase() + ' runs from ' + f1(lo) + ' to ' + f1(hi) + ' months (1st to 99th percentile).', f1(months) + ' months falls ' + (inside ? 'inside it: ' + pct + ' of 100 have reached it, so ' + (100 - pct) + ' of 100 healthy babies have not.' : 'past it, which is a reason to have it checked. It is not a diagnosis, and early help does not wait for one.'), inside ? 'Watch the path as well: a baby who is pulling up is on the way.' : 'Losing a skill, or using one side of the body much more than the other, is always checked, whatever the age.'] }));
    },

    which: function(r){
      var p = r.pick(P), k = r.pick(['cdc', 'mean', 'p99', 'p50', 'range', 'skip']), who = r.pick(NAMES);
      var m50 = f1(mo(p.days[5])), m99 = f1(mo(p.days[10])), m1 = f1(mo(p.days[0]));
      var Q = { cdc: ['A checklist says “' + p.short.toLowerCase() + '” at a certain age. What does that age mean?', 'The age by which about three in four children can do it', [['The average age', 'The average is the middle: half are later. A checklist age is set higher, so that most children are past it.'], ['The earliest age a healthy child can do it', 'The earliest is the 1st percentile, about ' + m1 + ' months here.'], ['The age by which every healthy child can do it', 'No age does that. The 99th percentile is about ' + m99 + ' months.']]],
        mean: ['In the WHO study the middle age for ' + p.name.toLowerCase() + ' is ' + m50 + ' months. What does that tell you about a baby of that age?', 'About half have reached it and about half have not', [['Every healthy baby should be doing it by then', 'Half of the healthy babies are later than the middle.'], ['A baby who is not doing it is late', 'Being later than the middle is as ordinary as being earlier.'], ['It is the age the checklist uses', 'A checklist uses a later age, so that most children are past it.']]],
        p99: ['By which age have 99 of 100 healthy babies reached ' + p.name.toLowerCase() + '?', m99 + ' months', [[m50 + ' months', 'That is the middle: half are later.'], [m1 + ' months', 'That is the 1st percentile, the earliest few.'], [f1(mo(p.mean)) + ' months, the average', 'The average is close to the middle, not to the last.']]],
        p50: ['At ' + m50 + ' months, what share of healthy babies ' + verb(p) + '?', 'About half', [['Nearly all', 'Nearly all is the 99th percentile, about ' + m99 + ' months.'], ['About three in four', 'That is the 75th percentile, which comes later.'], ['Only the earliest few', 'The earliest few are the 1st percentile, about ' + m1 + ' months.']]] ,
        range: ['Which pair of ages is the published window for ' + p.name.toLowerCase() + '?', m1 + ' to ' + m99 + ' months', [[m50 + ' to ' + m99 + ' months', 'That starts at the middle, so half of the healthy babies would fall outside it.'], [m1 + ' to ' + m50 + ' months', 'That ends at the middle, so half would fall outside it.'], [f1(mo(p.days[2])) + ' to ' + f1(mo(p.days[8])) + ' months', 'That is the 5th to the 95th percentile: 1 in 10 healthy babies falls outside.']]],
        skip: ['In the WHO study, about 4 in 100 children never crawled on hands and knees. What follows for a baby who does not crawl?', 'Crawling can be skipped; what matters is the rest of the path', [['Crawling must be taught before walking', 'Those children walked without it.'], ['It needs a check for that alone', 'Not on its own. About 4 in 100 of the healthy children in the study never crawled.'], ['The other milestones will be late as well', 'Skipping one says nothing about the ages of the others. Each has its own window.']]] }[k];
      return base('which', mixIn(choose(r, Q[1], Q[2]), { at: mo(p.days[5]), part: p.id, kind: k, practice: '2', text: Q[0], todo: 'Three numbers: the earliest few, the middle, and nearly all.', hints: ['The window runs from the 1st percentile to the 99th; the middle is the 50th.', 'For ' + p.name.toLowerCase() + ': ' + m1 + ', ' + m50 + ' and ' + m99 + ' months.'],
        solution: ['1st percentile ' + m1 + ' months, middle ' + m50 + ', 99th ' + m99 + '.', k === 'cdc' ? 'A checklist age is not the average: it is set so that about three in four children are past it (CDC, revised 2022).' : 'The middle says half and half; nearly all is the 99th percentile.', 'So an age on a list is never a deadline for one child.'] }));
    },

    order: function(r){
      var picks = M.shuffle(r, P.slice()).slice(0, 3).sort(function(a, b){ return a.days[5] - b.days[5]; }), nm = function(l){ return l.map(function(p){ return p.name.toLowerCase(); }).join(' → '); };
      var alt = [[picks[2], picks[1], picks[0]], [picks[1], picks[0], picks[2]], [picks[0], picks[2], picks[1]], [picks[2], picks[0], picks[1]]];
      var bad = alt.map(function(a){ return [nm(a), 'No. The middle ages are ' + picks.map(function(p){ return p.name.toLowerCase() + ' ' + f1(mo(p.days[5])); }).join(', ') + ' months.']; });
      return base('order', mixIn(choose(r, nm(picks), bad), { at: mo(picks[1].days[5]), show: picks.map(function(p){ return p.id; }), practice: '2', text: 'Put these in the order most babies reach them: ' + M.shuffle(r, picks.slice()).map(function(p){ return p.name.toLowerCase(); }).join(', ') + '.', todo: 'Earliest middle age first.', hints: ['Drag the age and watch which one fills first.', picks[0].name + ' first, at about ' + f1(mo(picks[0].days[5])) + ' months.'],
        solution: picks.map(function(p){ return p.name + ': middle ' + f1(mo(p.days[5])) + ' months, window ' + f1(mo(p.days[0])) + ' to ' + f1(mo(p.days[10])) + '.'; }).concat(['The order is much the same in most children, but the ages are not, and a few never crawl on hands and knees at all.']) }));
    },

    visit: function(r){
      var lost = r() < 0.35, who = r.pick(NAMES), a1 = r.int(8, 13), a2 = a1 + r.int(2, 4), p = r.pick(P.slice(2).filter(function(x){ return !x.skip; })), q = P[Math.max(0, P.indexOf(p) - 1 - (P[P.indexOf(p) - 1] && P[P.indexOf(p) - 1].skip ? 1 : 0))]; // the step just before it, so the path is seen to go forward
      var txt = lost ? who + ' sat without support and pulled up to stand at ' + a1 + ' months. At ' + a2 + ' months ' + who + ' no longer pulls up and sits less steadily.' : who + ' did not ' + bare(p) + ' at ' + a1 + ' months. At ' + a2 + ' months ' + who + ' still does not, but now ' + verb(q) + ' and moves about.';
      var inside = inWindow(p, a2);
      var right = lost ? 'A lost skill is checked, whatever the age' : inside ? 'Still inside the window, and the path is going forward: keep watching' : 'Past the window: worth having it checked';
      var bad = [[lost ? 'Wait and see: skills come and go' : 'Nothing has changed since the first visit', lost ? 'Losing a skill is one of the signs that is always checked.' : 'Something has changed: ' + who + ' has moved on to another skill.'],
        ['Compare with the neighbor’s baby', 'One other child is no yardstick, at either visit.'],
        [lost ? 'It is inside the window, so it is fine' : inside ? 'Past the window: have it checked' : 'Still inside the window, so keep watching', lost ? 'Windows are about reaching a skill, not about losing one.' : inside ? 'Read the bar again: ' + f1(a2) + ' months is still inside ' + f1(mo(p.days[0])) + ' to ' + f1(mo(p.days[10])) + '.' : 'Read the bar again: ' + f1(a2) + ' months is past ' + f1(mo(p.days[10])) + '.'],
        ['Start the skill with a walker', 'A seat on wheels does not teach walking, and babies in them sat, crawled and walked later. They also cause falls on stairs.']];
      return base('visit', mixIn(choose(r, right, bad), { at: Math.min(a2, 19), part: p.id, lost: lost, practice: '4', level: 'analyze', diff: 3, text: txt + ' What now?', todo: 'Look at the path between the two visits, not only at one day.',
        hints: [lost ? 'One of the signs is not about any window.' : 'Where does ' + a2 + ' months fall in the window for ' + p.name.toLowerCase() + '?', lost ? 'Losing a skill is always checked.' : f1(mo(p.days[0])) + ' to ' + f1(mo(p.days[10])) + ' months.'],
        solution: lost ? ['Losing a skill that was there is one of the signs that are checked at any age, together with using one side of the body much more than the other in the first year.', 'It is not a diagnosis, and a check begins with a short screening test.', 'Early help works, and it does not have to wait for a name.'] : ['The window for ' + p.name.toLowerCase() + ' runs from ' + f1(mo(p.days[0])) + ' to ' + f1(mo(p.days[10])) + ' months.', f1(a2) + ' months is ' + (inside ? 'inside it' : 'past it') + ', and in between ' + who + ' ' + verb(q) + '.', inside ? 'A path that goes forward is the thing to watch, more than one date.' : 'Past the window, a look by a nurse or doctor is sensible. Early help works.'] }));
    },

    parent: function(r){
      var p = r.pick([part('walk'), part('crawl'), part('walk'), part('standalone'), part('walkhelp')]), months = Math.round((mo(p.days[5]) + r() * 2) * 2) / 2, who = r.pick(NAMES), nb = r.pick(NAMES);
      var right = p.id === 'crawl' ? 'Some healthy children never crawl on hands and knees at all' : f1(months) + ' months is inside the window, and ' + Math.round(100 - share(p, months)) + ' of 100 healthy babies have not reached it either';
      var bad = [['Nothing to worry about, every baby is different', 'True but empty. Give the window and the number, and say what would be checked.'],
        ['It would be a worry, so try harder with practice', 'Practice does change some ages, and this is not a reason to push: it is inside the window.'],
        [nb + '’s baby did it earlier, so this one is behind', 'One other child is no yardstick.'],
        ['Get a scan and a specialist today', 'Inside the window, a check begins with a short screening test at the usual visit, if at all.']];
      return base('parent', mixIn(choose(r, right, bad), { at: months, part: p.id, practice: '6', level: 'analyze', diff: 3, text: 'A parent says: “' + who + ' is ' + f1(months) + ' months and still does not ' + bare(p) + '. ' + nb + '’s baby did it two months ago.” What is the best thing to say?', todo: 'Give a number, not a feeling.',
        hints: ['What does the window say at ' + f1(months) + ' months?', p.id === 'crawl' ? 'Crawling on hands and knees is the one milestone that can be skipped.' : Math.round(100 - share(p, months)) + ' of 100 have not reached it at that age.'],
        solution: [p.id === 'crawl' ? 'About 4 in 100 of the children in the WHO study never crawled on hands and knees; they went from sitting to pulling up and walking.' : 'At ' + f1(months) + ' months, ' + Math.round(share(p, months)) + ' of 100 have reached it, so ' + Math.round(100 - share(p, months)) + ' of 100 have not.', 'The window runs to ' + f1(mo(p.days[10])) + ' months, so there is a date at which it would be checked, and today is not it.', 'What is always checked: a lost skill, one side of the body used much more than the other in the first year, and muscles that are very stiff or very floppy.'] }));
    }
  };
  function verb(p){ return { sit: 'sits without support', stand: 'stands with help', crawl: 'crawls on hands and knees', walkhelp: 'walks holding on', standalone: 'stands alone', walk: 'walks alone' }[p.id]; }
  function bare(p){ return verb(p).replace(/^(sits|stands|crawls|walks)/, function(w){ return w.slice(0, -1); }); } // after "does not" and "did not"
  function ord(n){ return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }
  function generate(r, type){ return GEN[type && GEN[type] ? type : r.pick(TYPES).value](r); }
  function readNum(raw){ var s = String(raw == null ? '' : raw).trim().toLowerCase().replace(/[−–—]/g, '-').replace(/^(about|~|≈)\s*/, '').replace(/\s*(babies|of ?100|%|per ?cent|months?)\.?\s*$/, '').replace(/\s+/g, ''); if(!s) return String(raw || '').trim() ? NaN : null; s = s.replace(',', '.'); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    var v = readNum(a); if(v == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(v)) return { blank: true, why: ['Type one number, such as 25.'] };
    if(Math.abs(v - p.key) <= p.tol) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return Math.abs(v - m.value) < 0.01; })[0]; if(s) return { ok: false, why: [s.why] };
    return { ok: false, why: ['Not yet. A percentile is already a number out of 100.'] };
  }
  M.register('milestoneWindowLab', { N: N, PCT: PCT, P: P, DAY: DAY, SKIP: SKIP, CARE: CARE, part: part, mo: mo, at: at, share: share, known: known, inWindow: inWindow, deal: deal, room: room, line: line, verb: verb, bare: bare, ord: ord, f1: f1, TYPES: TYPES, readNum: readNum, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
