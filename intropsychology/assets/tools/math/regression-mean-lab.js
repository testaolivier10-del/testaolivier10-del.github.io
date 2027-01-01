/* Regression to the Mean Lab model: IpsMath.regressionMeanLab (docs/tools-v2-regression-mean-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure
   functions, no DOM: the page, the validator (scripts/lib/intropsychology-tool-checks/regression-mean-lab.mjs) and the test run this code.

   A score = a lasting part + luck. 80 people; z1, their first scores, are the 80 middle values of a normal curve (mean 0, SD 1) and never change.
   rho = the share of the differences between people that lasts = the correlation between two scores of the same people.
     usual level   u  = rho z1 + sqrt(rho (1 - rho)) a          second score   z2 = u + sqrt(1 - rho) e + effect
   a and e are normal, made to have mean 0, SD 1 and no correlation with z1 or each other. So over all 80 people the mean and the SD of z2 are exactly
   those of z1, their correlation is exactly rho, and the expected second score of anybody is rho times the first (the classic result).
     people()                    [{ i, z, x }] by rank, highest first; x 0 to 1: where along the hill
     deal(seed, rho)             { u: [], z2: [] }      day(seed, rho, k): scores in between, same usual levels, other luck
     study(o)                    o: { n, side, rho, seed, eff, split }: who is picked, their averages before and after
     points(z), sentence(o, r), TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.IpsMath; if(!M) return;
  var N = 80, MEAN = 5, SD = 1.7, LIM = 2.94, P = null, DEALS = {};
  function avg(l){ var s = 0; l.forEach(function(x){ s += x; }); return l.length ? s / l.length : 0; }
  function phi(x){ var t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804 * Math.exp(-x * x / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; }
  function quant(p){ var a = -6, b = 6, i; for(i = 0; i < 60; i++){ var c = (a + b) / 2; if(phi(c) < p) a = c; else b = c; } return (a + b) / 2; }
  function people(){
    if(P) return P; var z = [], i, s; for(i = 0; i < N / 2; i++) z.push(quant((N - i - 0.5) / N)); s = Math.sqrt(avg(z.map(function(v){ return v * v; }))); z = z.map(function(v){ return v / s; }); z = z.concat(z.slice().reverse().map(function(v){ return -v; }));
    return (P = z.map(function(v, j){ return { i: j, z: v, x: (0.31 + j * 0.6180339887) % 1 }; }));
  }
  function dot(a, b){ var s = 0; for(var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }
  function clean(v, against){ // mean 0, SD 1, no correlation with the ones given
    var m = avg(v); v = v.map(function(x){ return x - m; }); against.forEach(function(w){ var k = dot(v, w) / dot(w, w); v = v.map(function(x, i){ return x - k * w[i]; }); }); var s = Math.sqrt(dot(v, v) / v.length); return v.map(function(x){ return x / s; });
  }
  function luck(seed){ if(DEALS[seed]) return DEALS[seed]; var r = M.rng(seed), z = people().map(function(p){ return p.z; }), one = function(){ return z.map(function(){ return M.normal(r, 0, 1); }); }, a = clean(one(), [z]), e = clean(one(), [z, a]); return (DEALS[seed] = { a: a, e: e, more: [clean(one(), [z, a]), clean(one(), [z, a])] }); }
  function fit(v){ return Math.max(-LIM, Math.min(LIM, v)); } // the hill has a top and a foot; almost nobody gets there
  function deal(seed, rho, k){ var L = luck(seed), e = k ? L.more[k - 1] : L.e, u = people().map(function(p, i){ return rho * p.z + Math.sqrt(rho * (1 - rho)) * L.a[i]; }); return { u: u, z2: u.map(function(v, i){ return fit(v + Math.sqrt(1 - rho) * e[i]); }) }; }
  function picked(n, side){ var L = people(); return side === 'low' ? L.slice(N - n).map(function(p){ return p.i; }) : L.slice(0, n).map(function(p){ return p.i; }); }
  function halves(ids, seed){ var r = M.rng(seed * 31 + 7), a = [], b = []; for(var i = 0; i + 1 < ids.length; i += 2){ var c = r() < 0.5; a.push(ids[c ? i : i + 1]); b.push(ids[c ? i + 1 : i]); } if(ids.length % 2) (r() < 0.5 ? a : b).push(ids[ids.length - 1]); return [a, b]; } // neighbors in pairs, a coin in each pair
  function study(o){
    var L = people(), d = deal(o.seed, o.rho), ids = picked(o.n, o.side), f = function(l, k){ return avg(l.map(function(i){ return k ? d.z2[i] : L[i].z; })); }, q = { n: o.n, ids: ids, side: o.side || 'high', rho: o.rho, seed: o.seed, eff: o.eff || 0, usual: d.u };
    var h = o.split ? halves(ids, o.seed) : [ids, []], g = {}; if(q.eff) h[0].forEach(function(i){ g[i] = 1; }); q.z2 = d.z2.map(function(v, i){ return g[i] ? fit(v + q.eff) : v; }); q.a = h[0]; q.b = h[1];
    var s = function(l){ return avg(l.map(function(i){ return q.z2[i]; })); }; q.a1 = f(q.a); q.a2 = s(q.a); q.b1 = f(q.b); q.b2 = s(q.b); q.all1 = 0; q.all2 = avg(q.z2); q.gap = (q.a2 - q.a1) - (q.b2 - q.b1); return q;
  }
  // small groups wobble by luck; this finds a deal that shows what a large study would (said on "?")
  function typical(o, from, tol){ var t = tol == null ? 0.07 : tol, best = null, i; for(i = 0; i < 1500; i++){ var q = study(Object.assign({}, o, { seed: from + i })), e = o.split ? Math.max(Math.abs(q.b2 - o.rho * q.b1), Math.abs(q.a2 - o.rho * q.a1 - q.eff)) : Math.abs(q.a2 - o.rho * q.a1 - q.eff); if(!best || e < best.e) best = { e: e, q: q }; if(e < t) break; } return best.q; }
  function points(z){ return MEAN + SD * z; }
  function r1(z){ return Math.round(points(z) * 10) / 10; } // every difference in the words is that of the rounded averages beside it
  function drop(a, b){ return +(r1(a) - r1(b)).toFixed(1); }
  function f1(v){ return M.fixed(Math.abs(+v.toFixed(1)), 1); }
  function sgn(v){ var s = f1(v); return (+s === 0 ? '' : v < 0 ? '−' : '+') + s; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

  /* the line under the picture. o: { kase: 'head' | 'throws', tab: 'sell' | 'fair', cure: 'socks' | 'real', time: 0 | 1 }, q: the study, w: the other end (throws) */
  function sentence(o, q, w){
    var a = f1(points(q.a1)), b = f1(points(q.a2)), d = drop(q.a1, q.a2), A = '[[a|', Z = ']]';
    if(o.kase === 'throws'){
      if(!o.time) return 'The ' + q.n + ' best get [[b|praise]], the ' + w.n + ' worst get [[a|a scolding]]. Next week everybody throws again.';
      var c = f1(points(w.a1)), e = f1(points(w.a2)); if(q.rho > 0.94) return 'Hardly any luck in these scores, so praise and scolding change nothing: ' + a + ' and then ' + b + ', ' + c + ' and then ' + e + '.';
      if(d < 0.25 || drop(w.a2, w.a1) < 0.25) return 'This week luck stayed with one of the groups. Deal another week: most of the time both move toward 5.0.';
      return 'The praised players [[b|got worse]] (' + a + ' to ' + b + ') and the scolded ones [[a|got better]] (' + c + ' to ' + e + '). Words did neither. Their luck was just not the same again.';
    }
    if(o.tab === 'fair'){
      var c1 = f1(points(q.b1)), c2 = f1(points(q.b2)), e2 = drop(q.b1, q.b2), g = d - e2, da = f1(d), db = f1(e2), what = o.cure === 'real' ? 'the real cure' : 'socks';
      if(!o.time) return 'A coin gave ' + what + ' to [[a|half of the people you picked]]. [[b|The other half]] gets nothing. Both halves start at about ' + a + '.';
      return o.cure === 'real' ? 'Both halves went down, but [[a|the half with the cure]] by ' + da + ' and [[b|the other half]] by ' + db + '. Only the extra [[g|' + f1(g) + ']] is the work of the cure.' : 'Both halves went down: [[a|with socks]] by ' + da + ', [[b|without socks]] by ' + db + '. The gap is [[g|' + f1(g) + ']]. The socks do nothing.';
    }
    if(!o.time) return q.n === N ? 'All 80 people get lucky socks. Their average today is ' + A + a + Z + '.' : 'The ' + q.n + ' people above the rope get lucky socks. Their average today is ' + A + a + Z + '.';
    if(q.n === N) return 'You gave socks to everybody, and the average stayed at ' + A + b + Z + '. Nobody was picked for a bad day, so there is nothing to fall back from.';
    if(q.rho > 0.94) return 'Hardly any luck here, so the people you picked stay high: ' + a + ' and then ' + A + b + Z + '. Now the socks look useless, which they are.';
    if(d < 0.25) return 'This time luck stayed with them: ' + a + ' and then ' + A + b + Z + '. Deal another week. Most of the time they fall.';
    if(q.n > N / 2) return 'You picked more than half of all people, so few of them had a bad day. They fell only from ' + a + ' to ' + A + b + Z + '.';
    if(q.rho < 0.06) return 'Pure luck, so the bad day means nothing. The people you picked fell from ' + a + ' to ' + A + b + Z + ', close to everybody’s 5.0.';
    return 'You picked people on a bad day. A week later they fell from ' + a + ' to ' + A + b + Z + ', with socks that do nothing.';
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'predict', label: 'Predict the next score' }, { value: 'cause', label: 'Cure, falling back, or both?' }, { value: 'most', label: 'Which group moves most?' }, { value: 'design', label: 'Find the fair test' }, { value: 'spot', label: 'Falling back or not?' }, { value: 'steady', label: 'How steady is the score?' }];
  var A = 'confounds-bias', B = 'therapy-effectiveness';
  // m, s: average and SD of a measure. best: what the high end is called, low: the low end
  var ME = [
    { t: 'a statistics quiz', u: 'points', m: 60, s: 11, hi: 'best', lo: 'worst', who: 'students' }, { t: 'one evening of bowling', u: 'points', m: 130, s: 21, hi: 'best', lo: 'worst', who: 'players' },
    { t: 'a typing test', u: 'words a minute', m: 45, s: 8, hi: 'fastest', lo: 'slowest', who: 'typists' }, { t: 'a reaction test', u: 'milliseconds', m: 280, s: 32, hi: 'slowest', lo: 'fastest', who: 'drivers' },
    { t: 'a diary of headache days', u: 'days a month', m: 10, s: 3.4, hi: 'worst hit', lo: 'least hit', who: 'people' }, { t: 'a word memory test', u: 'words', m: 24, s: 5, hi: 'best', lo: 'worst', who: 'volunteers' },
    { t: 'a week of screen time', u: 'minutes a day', m: 190, s: 45, hi: 'heaviest', lo: 'lightest', who: 'users' }, { t: 'a proofreading task', u: 'missed errors', m: 16, s: 5, hi: 'least careful', lo: 'most careful', who: 'readers' },
    { t: 'a stress questionnaire', u: 'points', m: 40, s: 9, hi: 'most stressed', lo: 'least stressed', who: 'workers' }, { t: 'a month of sales', u: 'sales', m: 50, s: 13, hi: 'top', lo: 'bottom', who: 'sellers' }
  ];
  // things that are sold or tried against something with a score that goes up and down; the high score is the bad one
  var CU = [
    { x: 'a magnet bracelet', y: 'headache days', who: 'people', m: 10, s: 3.4 }, { x: 'a breathing app', y: 'stress points', who: 'office workers', m: 40, s: 9 }, { x: 'an herbal tea', y: 'nights with bad sleep', who: 'adults', m: 9, s: 3.2 }, { x: 'a posture shirt', y: 'back pain points', who: 'warehouse workers', m: 30, s: 8 },
    { x: 'blue light glasses', y: 'eye strain points', who: 'programmers', m: 24, s: 6 }, { x: 'a memory course', y: 'forgotten errands', who: 'retired people', m: 12, s: 3.6 }, { x: 'a focus playlist', y: 'mistakes per page', who: 'editors', m: 15, s: 4 }, { x: 'a new pillow', y: 'neck pain points', who: 'hotel guests', m: 28, s: 7 },
    { x: 'a quiet room', y: 'noise complaints', who: 'wards', m: 20, s: 5 }, { x: 'a vitamin drink', y: 'tired days', who: 'nurses', m: 11, s: 3.4 }, { x: 'a warm-up routine', y: 'missed shots', who: 'players', m: 18, s: 4.6 }, { x: 'a diary habit', y: 'worry points', who: 'students', m: 35, s: 8 }
  ];
  // falling back or not. e: picked at an extreme, luck plays a part. a: the same with nobody picked. Numbers are filled in: {1} before, {2} after, {m} the average of all
  var SP = [
    { e: 'A magazine writes about the ten {hi}scorers of the season so far. {They} hit {1}% of their shots. For the rest of the season {they} hit {2}%. The league average is {m}%.', a: 'A league measures all of its players twice. The average hits {1}% of shots at first and {2}% after a rule change.', m: 45, s: 6, dir: 1 },
    { e: 'A school sends its 20 weakest readers of the fall test to a summer camp. They had {1} points and now have {2}. The school average is {m} both times.', a: 'A school sends every one of its students to a reading camp. The average goes from {1} to {2} points.', m: 60, s: 10, dir: -1 },
    { e: 'A clinic takes people who come in on their worst days. Their pain averages {1} of 100. Two weeks later it is {2}. In a large survey people like them average {m}.', a: 'A clinic calls all of its 900 members, picked for nothing, and asks about pain. The average is {1} of 100, and after a new program {2}.', m: 45, s: 11, dir: 1 },
    { e: 'A city puts cameras at the 15 crossings with the most crashes last year. They had {1} crashes on average, and the next year {2}. All crossings together average {m} in both years.', a: 'A city puts cameras at every one of its crossings. The average falls from {1} to {2} crashes a year.', m: 6, s: 2.2, dir: 1 },
    { e: 'A company gives a talk to the 12 sellers with the worst month. They sold {1} items on average, and in the next month {2}. The whole team averages {m} each month.', a: 'A company gives a talk to its whole sales team. The average goes from {1} to {2} items a month.', m: 50, s: 12, dir: -1 },
    { e: 'A teacher scolds the ten students with the lowest quiz. They had {1} points and get {2} on the next one. The class average is {m} on both.', a: 'A teacher changes how the whole class is taught. The class average goes from {1} to {2} points.', m: 70, s: 9, dir: -1 },
    { e: 'A sleep app writes to the users with the ten worst nights. They had slept {1} minutes, and in the next night they sleep {2}. All users average {m}.', a: 'A sleep app changes the sound for all of its users. The average night goes from {1} to {2} minutes.', m: 420, s: 45, dir: -1 },
    { e: 'A coach praises the five best divers of the day. They scored {1}, and on the next day {2}. The team average is {m} on both days.', a: 'A coach films every diver of the team. The team average goes from {1} to {2}.', m: 55, s: 9, dir: 1 },
    { e: 'A record label signs the bands with the biggest first song. It reached {1} thousand people, and the second song {2} thousand. A usual song on the label reaches {m} thousand.', a: 'A record label changes how it advertises all of its songs. The average song goes from {1} to {2} thousand listeners.', m: 80, s: 25, dir: 1 },
    { e: 'A driving school picks the 20 people with the slowest reaction on Monday. They needed {1} milliseconds, and on Friday {2}. Everybody together averages {m} on both days.', a: 'A driving school tests the reaction of all of its students before and after a course. The average goes from {1} to {2} milliseconds.', m: 280, s: 30, dir: 1 }
  ];
  // measures that hardly change: picked at an extreme, but nearly no luck in them
  var ST = [{ t: 'The 12 tallest players of a club are measured in March and again in April.', u: 'centimeters', m: 176, s: 8 }, { t: 'The ten people with the largest feet get their shoes measured twice, a week apart.', u: 'millimeters', m: 262, s: 12 }, { t: 'Twenty adults who know the most words take the same large vocabulary test again after a month.', u: 'words of 200', m: 120, s: 20 }, { t: 'The 15 oldest members of a choir give their age in May and again in June.', u: 'years', m: 48, s: 13 }, { t: 'The ten heaviest suitcases of a flight go over two good scales, one after the other.', u: 'kilograms', m: 17, s: 3 }, { t: 'The eight longest streets of a town are measured by two surveyors.', u: 'meters', m: 640, s: 210 }];
  function rg(r, a, b){ return a + (b - a) * r(); }
  function round(v, s){ return s < 6 ? +v.toFixed(1) : Math.round(v); }
  function num(v){ return Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : M.fixed(v, 1); }
  function pic(o){ o.m = o.m == null ? MEAN : o.m; o.s = o.s || SD; return o; }
  function base(type, o){ o.type = type; return o; }
  var RH = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
  var GEN = {
    predict: function(r){
      var c = r.pick(ME), side = r() < 0.5 ? 'high' : 'low', rho = r.pick(RH), n = r.pick([6, 8, 10, 12]), z = avg(picked(n, side).map(function(i){ return people()[i].z; })), first = round(c.m + c.s * z, c.s), key = c.m + rho * (first - c.m), q = typical({ n: n, side: side, rho: rho }, Math.floor(r() * 1e6), 0.02), tol = Math.max(0.051, Math.abs(first - c.m) * 0.03);
      return base('predict', { topic: A, pic: pic({ q: q, m: c.m, s: c.s, u: c.u, ask: 1, lab: [[num(first), num(+key.toFixed(1))]] }), key: key, tol: tol, unit: c.u, nums: { m: c.m, first: first, rho: rho }, practice: '4', level: 'apply', diff: 3,
        text: 'In ' + c.t + ' everybody together averages ' + c.m + ' ' + c.u + '. The scores of two rounds correlate at ' + rho + '. The ' + n + ' ' + (side === 'high' ? c.hi : c.lo) + ' ' + c.who + ' have ' + num(first) + ' on average. Nothing is done with them. What do you expect next time?', todo: 'Their average in ' + c.u + '.',
        slips: [{ v: first, w: 'That is their score today. Part of it was luck, and luck is dealt again.' }, { v: c.m, w: 'They would fall all the way back only if the score were pure luck. Here part of it lasts.' }, { v: c.m + (1 - rho) * (first - c.m), w: 'That is the part that goes away. Keep the part that lasts: ' + rho + ' of the distance.' }, { v: rho * first, w: 'Take the share of the distance from the average, not of the whole score.' }, { v: first + (1 - rho) * (first - c.m), w: 'That moves them farther out. Luck brings them back toward the average.' }, { v: rho * (first - c.m), w: 'That is the distance that is left. Add it to the average.' }].filter(function(x){ return Math.abs(x.v - key) > 2 * tol; }),
        hints: ['How far are they from the average of everybody? ' + num(first) + ' and ' + c.m + '.', 'Only a share of ' + rho + ' of this distance lasts.'],
        solution: ['Distance from the average: ' + num(first) + ' − ' + c.m + ' = ' + num(first - c.m).replace('-', '−') + '.', 'The lasting share: ' + rho + ' × ' + num(first - c.m).replace('-', '−') + ' = ' + num(+(rho * (first - c.m)).toFixed(1)).replace('-', '−') + '.', 'Expected: ' + c.m + (first > c.m ? ' + ' : ' − ') + num(+Math.abs(rho * (first - c.m)).toFixed(1)) + ' = ' + num(+key.toFixed(1)) + ' ' + c.u + '.'] });
    },
    cause: function(r){
      var c, k = r.pick(['back', 'both', 'cure', 'back', 'both', 'harm']), rho, eff, q, v, few, g, n = 0;
      do { // the rounded numbers in the text must tell the story on their own
        c = r.pick(CU); rho = k === 'cure' ? 0.98 : k === 'harm' ? r.pick([0.2, 0.3]) : r.pick([0.4, 0.5, 0.6]); eff = { back: 0, both: -rg(r, 0.7, 1), cure: -rg(r, 0.7, 1), harm: rg(r, 0.5, 0.65) }[k]; q = typical({ n: r.pick([16, 20, 24]), side: 'high', rho: rho, eff: eff, split: true }, Math.floor(r() * 1e6), 0.05);
        v = [q.a1, q.a2, q.b1, q.b2].map(function(z){ return round(c.m + c.s * z, c.s); }); few = c.s < 6 ? round(c.s * 0.3, c.s) : Math.max(2, Math.round(c.s * 0.3)); g = (v[0] - v[1]) - (v[2] - v[3]);
      } while(++n < 400 && !({ back: Math.abs(g) <= few * 0.7, both: g > few * 1.3, cure: g > few * 1.3 && Math.abs(v[2] - v[3]) <= few * 0.7, harm: g < -few * 1.3 && v[0] - v[1] > 0 }[k] && (k === 'cure' || v[2] - v[3] > few)));
      if(n >= 400) return GEN.cause(r);
      return base('cause', { topic: B, pic: pic({ q: q, m: c.m, s: c.s, u: c.y, split: true, lab: [[num(v[0]), num(v[1])], [num(v[2]), num(v[3])]] }), answer: k, nums: { v: v, few: few, s: c.s }, practice: '4', level: 'analyze', diff: 3,
        text: 'Only ' + c.who + ' with the most ' + c.y + ' are picked. A coin gives half of them ' + c.x + '. With it they go from ' + num(v[0]) + ' to ' + num(v[1]) + ', without it from ' + num(v[2]) + ' to ' + num(v[3]) + '. What happened? (Gaps up to ' + num(few) + ' can be luck.)', todo: 'First look at the half that got nothing.',
        options: [{ key: 'back', t: 'They fell back on their own. It did nothing' }, { key: 'both', t: 'They fell back, and it helped on top' }, { key: 'cure', t: 'It helped. Hardly anyone fell back' }, { key: 'harm', t: 'They fell back, and it got in the way' }],
        whys: { back: k === 'cure' ? 'Look at the half without it. Did they fall back?' : 'Compare the two drops. They are not the same size.', both: k === 'back' ? 'Compare the two drops. Is the gap larger than luck?' : k === 'cure' ? 'The half without it hardly moved. So there was no falling back.' : 'Which half dropped more, the one with it or the one without?', cure: 'The half without it went down too. That part is not its work.', harm: k === 'cure' ? 'The half with it dropped more, not less.' : 'It would be in the way if the half with it had dropped less. Compare the drops.' },
        hints: ['Without it: ' + num(v[2]) + ' to ' + num(v[3]) + '. That is what happens on its own.', 'With it the drop is ' + num(+(v[0] - v[1]).toFixed(1)) + ', without it ' + num(+(v[2] - v[3]).toFixed(1)) + '. What is left over?'].map(function(t){ return t.replace(/-/g, '−'); }),
        solution: [('Without it the drop is ' + num(+(v[2] - v[3]).toFixed(1)) + '. ').replace('-', '−') + (k === 'cure' ? 'So this score hardly moves on its own.' : 'That is falling back toward the average of everybody, ' + c.m + '.'), ('With it the drop is ' + num(+(v[0] - v[1]).toFixed(1)) + '. ').replace('-', '−') + { back: 'About the same, so nothing is left for it.', both: 'The extra is what it did.', cure: 'That is its own work.', harm: 'Less than without it, so it held them up.' }[k]] });
    },
    most: function(r){
      for(;;){
        var m = r.pick([50, 60, 100]), k = r.pick(['far', 'luck', 'mix', 'mix']), D = M.shuffle(r, [10, 15, 20, 25, 30, 40]).slice(0, 4), R = M.shuffle(r, [0.1, 0.3, 0.5, 0.7, 0.9]).slice(0, 4), up = r() < 0.5 ? 1 : -1, g = [0, 1, 2, 3].map(function(i){ var d = k === 'luck' ? D[0] : D[i], q = k === 'far' ? R[0] : R[i], s = i % 2 ? -up : up; return { first: m + s * d, rho: q, d: d, move: (1 - q) * d }; }), L = g.map(function(x){ return x.move; }).sort(function(a, b){ return b - a; }); if(L[0] - L[1] < 1.5 || k === 'mix' && L[0] === Math.max.apply(null, g.map(function(x){ return x.d === Math.max.apply(null, D) ? x.move : 0; })) && r() < 0.6) continue;
        var b = g.filter(function(x){ return x.move === L[0]; })[0], names = ['A', 'B', 'C', 'D'], far = g.slice().sort(function(x, y){ return y.d - x.d; })[0], side = b.first > m ? 'high' : 'low', q0 = typical({ n: 10, side: side, rho: b.rho }, Math.floor(r() * 1e6), 0.04), W = {};
        g.forEach(function(x, i){ if(x !== b) W[names[i]] = k === 'far' ? 'All four scores are equally steady. Then the group farthest from ' + m + ' has the most to fall back.' : k === 'luck' ? 'All four are ' + b.d + ' away from ' + m + '. Then the least steady score falls back most.' : x === far ? 'It is the farthest out, but its score is steadier. Of ' + x.d + ' points only ' + num(+x.move.toFixed(1)) + ' go away.' : 'Work it out: distance ' + x.d + ', and ' + num(+(1 - x.rho).toFixed(1)) + ' of it goes away. That is ' + num(+x.move.toFixed(1)) + '. Another group moves more.'; });
        return base('most', { topic: A, pic: pic({ q: q0, m: m, s: Math.abs(b.first - m) / Math.abs(q0.a1), u: 'points', hide: true, lab: [[String(b.first), num(+(m + b.rho * (b.first - m)).toFixed(1))]] }), answer: names[g.indexOf(b)], groups: g, m: m, practice: '4', level: 'analyze', diff: 3, text: 'Four groups are picked for their first score, and nothing is done with them. Everybody together averages ' + m + '. Which group will move most by itself?', todo: 'r is the correlation between the first and the second score.',
          options: g.map(function(x, i){ return { key: names[i], t: 'Group ' + names[i] + ': first score ' + x.first + ', r = ' + x.rho }; }), whys: W, hints: ['Two things count: how far from ' + m + ' they are, and how much of the score is luck.', 'The part that goes away is (1 − r) times the distance.'],
          solution: g.map(function(x, i){ return 'Group ' + names[i] + ': ' + num(+(1 - x.rho).toFixed(1)) + ' × ' + x.d + ' = ' + num(+x.move.toFixed(1)) + (x === b ? ', the most.' : '.'); }) });
      }
    },
    design: function(r){
      var c = r.pick(CU), v = r.pick(['plan', 'plan', 'fault', 'fault', 'fault']), q = typical({ n: 20, side: 'high', rho: 0.5, split: true }, Math.floor(r() * 1e6), 0.06), good = 'Pick those with the most ' + c.y + '. A coin gives half of them ' + c.x + '. Count both halves again', X = cap(c.x);
      if(v === 'plan') return base('design', { topic: B, pic: pic({ q: q, m: c.m, s: c.s, u: c.y, hide: true, split: true }), v: v, answer: 'coin', practice: '3', level: 'analyze', diff: 2, text: 'Does ' + c.x + ' help ' + c.who + ' who have many ' + c.y + '? Which plan can tell?', todo: 'Some ' + c.who + ' will have fewer next time whatever you do.',
        options: M.shuffle(r, [{ key: 'coin', t: good }, { key: 'worst', t: 'Give ' + c.x + ' to those with the most ' + c.y + '. Count again and compare with before' }, { key: 'low', t: 'Give ' + c.x + ' to those with the most ' + c.y + '. Compare them with those who had the fewest' }, { key: 'ask', t: 'Give ' + c.x + ' to all who ask for it. Compare them with those who did not ask' }]),
        whys: { worst: 'They will most likely have fewer anyway, because they were picked at their worst.', low: 'Those with the fewest drift up on their own while the others drift down. The two groups move toward each other without any help.', ask: 'People may ask just when things are at their worst, and they differ from the others from the start.' },
        hints: ['Every plan that picks people at their worst will show a drop. What would the drop be without ' + c.x + '?', 'You need a second group that was picked in the same way.'], solution: ['Both halves were picked in the same way, so both fall back by the same amount.', 'Whatever is left between them is the work of ' + c.x + ', apart from some luck.'] });
      var F = r.pick(['worst', 'low', 'ask', 'fine']), T = { worst: 'A team gives ' + c.x + ' to the ' + c.who + ' with the most ' + c.y + '. A month later they have clearly fewer. The team says it works.', low: 'A team gives ' + c.x + ' to the ' + c.who + ' with the most ' + c.y + ' and nothing to those with the fewest. A month later the two groups are much closer. The team says it works.', ask: 'A team gives ' + c.x + ' to ' + c.who + ' who write in when their ' + c.y + ' get out of hand. A month later they have clearly fewer than when they wrote. The team says it works.', fine: 'A team picks the ' + c.who + ' with the most ' + c.y + ' and gives ' + c.x + ' to half of them by coin. A month later both halves have fewer, but the half with it clearly fewer still. The team says it works.' }[F];
      return base('design', { topic: B, pic: pic({ q: q, m: c.m, s: c.s, u: c.y, hide: true, split: true }), v: v, answer: F, practice: '3', level: 'analyze', diff: 3, text: T + ' What do you say?', todo: 'How were the people picked, and with whom are they compared?',
        options: M.shuffle(r, [{ key: 'worst', t: 'No. They were picked for their worst score and compared with nobody' }, { key: 'low', t: 'No. High and low scores move toward each other by themselves' }, { key: 'ask', t: 'No. People came when it was at its worst, and that passes' }, { key: 'fine', t: 'Yes. Falling back is the same in both halves, so the gap counts' }]),
        whys: { worst: F === 'fine' ? 'There is somebody to compare with: the other half, picked in the same way.' : F === 'low' ? 'There is a second group here. What is wrong with it?' : 'Nobody measured everyone and took the worst. How did these people get in?', low: F === 'fine' ? 'Both halves had high scores. Neither one was picked for low ones.' : 'There is no group with low scores here.', ask: 'These people did not come by themselves. How were they picked?', fine: 'A fair test needs a second group picked in the same way, with a coin between them. Is there one?' },
        hints: ['How did the people get into the study?', 'Is there a second group, and was it picked in the same way?'], solution: [{ worst: 'The highest scores are partly bad luck. The next count is lower without any help.', low: 'The highest fall and the lowest rise, because luck is dealt again. They come closer without any help.', ask: 'People write when it is at its worst. After that it mostly gets better anyway.', fine: 'Both halves fell back. The coin made them alike, so the extra drop is the work of ' + c.x + '.' }[F], F === 'fine' ? 'This is the plan that can tell.' : 'What would help: pick them in one way, then let a coin give ' + c.x + ' to half.'] });
    },
    spot: function(r){
      var k = r.pick(['back', 'back', 'all', 'steady', 'away']), S = r.pick(SP), rho = r.pick([0.3, 0.4, 0.5, 0.6]), t, q, side, m, s, v1, v2, u = '';
      if(k === 'steady'){ var X = r.pick(ST); m = X.m; s = X.s; rho = 0.995; q = typical({ n: 10, side: 'high', rho: rho }, Math.floor(r() * 1e6), 0.01); v1 = round(m + s * q.a1, s); v2 = +(v1 + r.pick([-1, 0, 1]) * (s < 6 ? 0.1 : 1)).toFixed(1); t = X.t + ' The averages are ' + num(v1) + ' and ' + num(v2) + ' ' + X.u + '. Everybody together: ' + m + '.'; }
      else {
        side = S.dir > 0 ? 'high' : 'low'; m = S.m; s = S.s; var n = r.pick([8, 10, 12]); if(k === 'all'){ v1 = round(m + s * rg(r, -0.15, 0.15), s); v2 = round(v1 - S.dir * s * rg(r, 0.35, 0.8), s); m = v1; q = study({ n: N, side: 'high', rho: rho, seed: Math.floor(r() * 1e6), eff: (v2 - v1) / s }); t = S.a; }
        else { q = typical({ n: n, side: side, rho: rho, eff: k === 'away' ? S.dir * (1 - rho) * 1.9 + S.dir * 0.35 : 0 }, Math.floor(r() * 1e6), 0.05); v1 = round(m + s * q.a1, s); v2 = round(m + s * q.a2, s); if(k === 'away' && (v2 - v1) * S.dir <= 0) v2 = +(v1 + S.dir * (s < 6 ? 0.4 : 3)).toFixed(1); t = S.e; }
        t = t.replace('{hi}', 'top ').replace(/\{They\}/g, 'They').replace(/\{they\}/g, 'they').replace('{1}', num(v1)).replace('{2}', num(v2)).replace('{m}', String(m));
      }
      return base('spot', { topic: A, pic: pic({ q: q, m: m, s: s, u: u, hide: true, lab: [[num(v1), num(v2)]] }), answer: k, nums: { v1: v1, v2: v2, m: m }, practice: '6', level: 'analyze', diff: 3, text: t + ' Could falling back toward the average be behind the change?', todo: 'Were they picked for an extreme score? Does luck play a part? Which way did they move?',
        options: [{ key: 'back', t: 'Yes: picked at an extreme, partly luck, and they moved toward the average' }, { key: 'all', t: 'No: nobody was picked for an extreme score' }, { key: 'steady', t: 'Hardly: this score is nearly the same every time' }, { key: 'away', t: 'No: they moved away from the average, not toward it' }],
        whys: { back: k === 'all' ? 'Who was measured? Were they picked for a high or a low score?' : k === 'steady' ? 'How much luck is in this score? Would it be much different next time?' : 'Look at the three numbers. Did they come closer to the average?', all: 'They were picked for their score: read who was chosen.', steady: 'This score goes up and down from one time to the next.', away: k === 'all' ? 'There is no other average here to move toward. Everybody was measured.' : k === 'steady' ? 'It is a tiny change. Ask first how much luck is in this score.' : 'Compare: before, after and the average of all. They came closer.' },
        hints: ['Who was picked, and for what?', k === 'steady' ? 'Think of measuring the same thing twice. How different can it be?' : k === 'all' ? 'If everybody is measured, good and bad luck cancel out.' : 'Put the three numbers in order: before, after, everybody.'],
        solution: [{ back: 'They were picked at an extreme, and luck plays a part. So ' + num(v1) + ' to ' + num(v2) + ', toward ' + m + ', is what you would expect with no help at all.', all: 'Everybody was measured. Good and bad luck cancel out in the whole group, so its average does not fall back.', steady: 'There is nearly no luck in this score. The same people come out nearly the same.', away: 'From ' + num(v1) + ' to ' + num(v2) + ' they moved farther from ' + m + '. Falling back goes the other way, so something else is behind this.' }[k], { back: 'To know if anything helped, compare with people picked in the same way.', all: 'Something else changed the average. It may be the new thing, or anything else that changed meanwhile.', steady: 'Falling back needs luck in the first score.', away: 'If anything, falling back hid a part of the change.' }[k]] });
    },
    steady: function(r){
      var c = r.pick(ME), side = r() < 0.5 ? 1 : -1, rho = r.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9]), D = [20, 40, 60, 80].filter(function(d){ return d / c.s > 1.1 && d / c.s < 2.2; }); if(!D.length) D = c.s < 3.5 ? [4, 6] : c.s < 6 ? [8, 10] : [10, 12, 16]; var d = r.pick(D), first = c.m + side * d, second = +(c.m + side * d * rho).toFixed(2), z = d / c.s, n = 1, L = people(), sm = 0, best = 9, i; for(i = 0; i < 40; i++){ sm += L[i].z; if(i > 4 && Math.abs(sm / (i + 1) - z) < best){ best = Math.abs(sm / (i + 1) - z); n = i + 1; } }
      var q = typical({ n: n, side: side > 0 ? 'high' : 'low', rho: rho }, Math.floor(r() * 1e6), 0.03), txt = M.fixed(second, second * 10 % 1 ? 2 : second % 1 ? 1 : 0);
      return base('steady', { topic: A, pic: pic({ q: q, m: c.m, s: d / Math.abs(q.a1), u: c.u, done: true, lab: [[String(first), txt]] }), key: rho, tol: 0.011, nums: { m: c.m, first: first, second: second }, practice: '4', level: 'apply', diff: 3, unit: '',
        text: 'In ' + c.t + ' everybody averages ' + c.m + ' ' + c.u + ', both times. The ' + (side > 0 ? c.hi : c.lo) + ' ' + c.who + ' had ' + first + ' the first time and ' + txt + ' the second time. Nothing was done with them. About how high is the correlation between the two rounds?', todo: 'A number from 0 (all luck) to 1 (nothing changes).',
        slips: [{ v: 1 - rho, w: 'That is the share that went away. The correlation is the share that stayed.' }, { v: +(second / first).toFixed(2), w: 'Measure from the average of everybody, not from zero.' }, { v: +(first / second).toFixed(2), w: 'Measure from the average of everybody, and put what is left on top.' }, { v: +(1 / rho).toFixed(2), w: 'Upside down: what is left goes on top, so it cannot be more than 1.' }].filter(function(x){ return Math.abs(x.v - rho) > 0.021; }),
        hints: ['How far from ' + c.m + ' were they the first time, and how far the second time?', 'The share of the distance that is left is the correlation.'], solution: ['First ' + d + ' away from the average, then ' + M.fixed(d * rho, d * rho * 10 % 1 > 0.001 && d * rho * 10 % 1 < 0.999 ? 2 : (d * rho) % 1 ? 1 : 0) + '.', 'What is left: ' + M.fixed(d * rho, 2).replace(/\.?0+$/, '') + ' / ' + d + ' = ' + rho + '.'] });
    }
  };
  function generate(r, type){ return GEN[type || r.pick(['predict', 'cause', 'most', 'design', 'spot', 'spot', 'steady'])](r); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = /[-−–+]?\s*\d*[.,]?\d+/.exec(s); if(!m) return NaN; var v = parseFloat(m[0].replace(/[−–]/, '-').replace(',', '.').replace(/\s+/g, '')); return /%/.test(s) ? v / 100 : v; }
  function check(p, a){
    if(p.key != null){
      var v = readNum(a); if(v == null) return { blank: true, why: ['Type a number first.'] }; if(isNaN(v)) return { ok: false, why: ['Write a number, such as ' + (p.type === 'steady' ? '0.35' : '42.5') + '.'] }; if(p.type === 'steady' && v > 1.5 && v <= 100 && Math.abs(v / 100 - p.key) <= p.tol) v /= 100;
      if(Math.abs(v - p.key) <= p.tol + 1e-9) return { ok: true, why: [] }; var m = p.slips.filter(function(s){ return Math.abs(s.v - v) <= p.tol + 1e-9; })[0]; return { ok: false, why: [m ? m.w : p.type === 'steady' ? 'Not quite. Compare the two distances from the average of everybody.' : 'Not quite. Take the distance from the average, keep the lasting share of it, and add that to the average.'] };
    }
    if(a == null || a === '') return { blank: true, why: ['Pick an answer first.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] };
  }
  M.register('regressionMeanLab', { N: N, MEAN: MEAN, SD: SD, LIM: LIM, people: people, deal: deal, study: study, typical: typical, picked: picked, points: points, drop: drop, sentence: sentence, f1: f1, sgn: sgn, cap: cap, num: num, TYPES: TYPES, generate: generate, check: check, readNum: readNum, BANK: { ME: ME, CU: CU, SP: SP, ST: ST } });
})(typeof window !== 'undefined' ? window : globalThis);
