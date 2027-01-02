/* Risk Lab model: NtrMath.riskLab (docs/tools-v2-risk-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/nutrition-tool-checks/risk-lab.mjs) and the test run this code.

   Two crowds of 1,000. b: cases in 1,000 without the food (the starting risk). r: the risk ratio. y = b × r, never above 1,000.
     look(b, r)          what the picture shows: { b, y, d, any, ext, spared, whole }. any + ext people stand in front in the crowd with
                         the food; spared stay behind and would have come without it. A change under one person is not drawn.
     factor(r), says(st) the headline's words, the sentence under the picture
     nn(b, y)            how many people it takes for one case more or one fewer
     generate(r, type), check(p, answer)      Test yourself. TYPES */
(function(G){
  'use strict';
  var M = G.NtrMath;
  if(!M) return;
  var N = 1000, BASES = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300], RATIOS = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.75, 2, 2.5, 3];
  function tidy(x){ return +(+x).toFixed(6); }
  function num(x, d){ var s = +(+x).toFixed(d == null ? 2 : d), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function dec(x){ return x < 2 ? 2 : x < 20 ? 1 : 0; }
  function n1(x){ return num(x, dec(Math.abs(x))); }                                       // 1.18, 7.5, 46
  function about(x){ var t = n1(x); return (Math.abs(+t.replace(/,/g, '').replace('−', '-') - x) > 1e-6 ? 'about ' : '') + t; }
  function look(b, r){
    var y = tidy(Math.min(N, b * r)), d = tidy(y - b), drawn = Math.abs(d) < 1 - 1e-9 ? b : Math.round(y + 1e-9), up = Math.max(0, drawn - b), dn = Math.max(0, b - drawn);
    return { b: b, y: y, d: d, any: b - dn, ext: up, spared: dn, whole: Math.abs(d - Math.round(d)) < 1e-6 };
  }
  function nn(b, y){ return N / Math.abs(y - b); }
  function pct(r){ return Math.round(Math.abs(r - 1) * 1000) / 10; }
  // the headline's words. s: the food takes a plural verb
  function factor(r, s, dis){ var v = function(w){ return s ? w : w + 's'; }, o = ' the risk of ' + dis; return r === 1 ? (s ? 'do' : 'does') + ' not change' + o : r === 2 ? v('double') + o : r === 3 ? v('triple') + o : r === 0.5 ? (s ? 'halve' : 'halves') + o : (r > 1 ? v('raise') : v('cut')) + o + ' by ' + num(pct(r)) + '%'; }
  function tag(r){ return r === 1 ? 'no change' : (r > 1 ? '+' : '−') + num(pct(r)) + '%'; }
  function quote(r){ return r === 1 ? 'no change' : r === 2 ? 'doubles' : r === 3 ? 'triples' : r === 0.5 ? 'halves' : (r > 1 ? 'up ' : 'down ') + num(pct(r)) + '%'; }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---- Explore. Foods, diseases and numbers are invented, except in the last one:
     18% for each 50 g a day: IARC press release 240, 26 October 2015. 3.9% of people in the US are found to have colorectal cancer at
     some time in their life: SEER Stat Facts, data of 2021 to 2023 (read 2026-12-30). That 3.9% is of everyone, eaters included. */
  var SETS = [
    { id: 'rare', tab: 'Rare, doubled', food: 'marsh tea', pl: 0, dis: 'disease D', b: 1, r: 2, t: 'in 10 years' },
    { id: 'common', tab: 'Common, up 10%', food: 'moss bread', pl: 0, dis: 'disease H', b: 250, r: 1.1, t: 'in 10 years' },
    { id: 'guard', tab: 'It protects', food: 'sun beans', pl: 1, dis: 'disease K', b: 60, r: 0.7, t: 'in 10 years' },
    { id: 'half', tab: 'Half the risk', food: 'blue lentils', pl: 1, dis: 'disease M', b: 2, r: 0.5, t: 'in 10 years' },
    { id: 'meat', tab: 'Real: processed meat', food: 'processed meat', pl: 0, head: '50 g of processed meat a day', dis: 'bowel cancer', b: 39, r: 1.18, t: 'in a lifetime', real: true }];
  function bases(c){ var L = BASES.slice(); if(c && L.indexOf(c.b) < 0) L.push(c.b); return L.sort(function(a, b){ return a - b; }); }
  function ratios(c){ var L = RATIOS.slice(); if(c && L.indexOf(c.r) < 0) L.push(c.r); return L.sort(function(a, b){ return a - b; }); }
  function headline(c, r){ return cap(c.head || c.food) + ' ' + factor(r, c.head ? 0 : c.pl, c.dis); }
  function people(n){ return n1(n) + (n1(n) === '1' ? ' person' : ' people'); }
  function says(c, b, r){
    var L = look(b, r), it = c.pl ? 'they' : 'it', be = c.pl ? 'are' : 'is', d = Math.abs(L.d), real = c.real && b === c.b && r === c.r;
    if(real) return 'Real figures: [[any|39 in 1,000]] people in the US get bowel cancer in a lifetime. Up 18% makes it [[ext|about 46]], so about [[ext|7 extra people]] in 1,000. About 954 never get it.';
    if(r === 1) return 'A risk ratio of 1: [[any|' + num(b) + ' in 1,000]] get ' + c.dis + ' with or without ' + c.food + '. Nobody extra steps forward.';
    var lead = 'If ' + c.food + ' ' + be + ' the cause, “' + quote(r) + '” means that ', from = '[[any|' + num(b) + ']]', to = '[[' + (r > 1 ? 'ext' : 'any') + '|' + about(L.y) + ']]';
    if(d < 1 - 1e-9) return lead + from + ' in 1,000 becomes ' + to + '. That is ' + (Math.abs(d * 10 - Math.round(d * 10)) > 1e-6 ? 'about ' : '') + num(d * 10, 0) + (Math.round(d * 10) === 1 ? ' case ' : ' cases ') + (r > 1 ? 'more' : 'fewer') + ' in 10,000 people, too few to draw here.';
    return lead + from + ' in 1,000 becomes ' + to + '. That is [[' + (r > 1 ? 'ext|' : 'spa|') + (L.whole ? '' : about(d) === n1(d) ? '' : 'about ') + n1(d) + (r > 1 ? ' extra ' + (n1(d) === '1' ? 'person' : 'people') : ' fewer ' + (n1(d) === '1' ? 'case' : 'cases')) + ']]' + (Math.abs(L.y - b) < 0.1 * N ? ', and ' + num(N - Math.abs(L.any + L.ext - b)) + ' see no difference.' : '. The headline looks the same as for a rare disease.');
  }

  /* ================================================================ Test yourself */
  var T0 = 'evaluating-claims', T1 = 'nutrition-research';
  var TYPES = [{ value: 'count', label: 'From headline to people' }, { value: 'ratio', label: 'From counts to risk' }, { value: 'bigger', label: 'Which matters more' }, { value: 'nnt', label: 'How many for one case' }, { value: 'missing', label: 'What is left out' }, { value: 'write', label: 'Rewrite the headline' }, { value: 'make', label: 'Set it yourself' }];
  // invented foods: [name, plural, one day of it]
  var FOODS = [['marsh tea', 0, 'two cups of'], ['moss bread', 0, 'three slices of'], ['sun beans', 1, 'a bowl of'], ['blue lentils', 1, 'a bowl of'], ['cave cheese', 0, '40 g of'], ['ginger kelp', 0, '10 g of'], ['cloud nuts', 1, 'a handful of'], ['river plums', 1, 'four'], ['fern soup', 0, 'a bowl of'], ['star melon', 0, 'two slices of'], ['red barley', 0, '80 g of'], ['dune honey', 0, 'two spoons of']];
  var DIS = ['D', 'H', 'K', 'M', 'P', 'R', 'S', 'T'], YEARS = [2, 3, 5, 6, 8, 10, 12, 15, 20];
  function who(r){ var f = r.pick(FOODS); return { food: f[0], pl: f[1], dose: f[2], dis: 'disease ' + r.pick(DIS), y: r.pick(YEARS) }; }
  function eat(w){ return /tea/.test(w.food) ? 'drink' : 'eat'; }
  function crowds(w, b, r){ var L = look(b, r); return [{ name: 'Without ' + w.food, any: b, ext: 0, spared: 0 }, { name: 'With ' + w.food, any: L.any, ext: L.ext, spared: L.spared }]; }
  function slips(key, tol, L){ return L.filter(function(m){ return isFinite(m.value) && m.value > 0 && Math.abs(m.value - key) > 2.01 * tol; }); }
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  var PC = [10, 20, 25, 30, 40, 50, 60, 75, 100, 150, 200, -10, -20, -25, -30, -40, -50, -60, -75], BB = [2, 4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200];
  function pair(r, ok){ for(;;){ var b = r.pick(BB), p = r.pick(PC), d = b * p / 100; if(Math.abs(d - Math.round(d)) > 1e-9 || !d || b + d > 500 || ok && !ok(b, d, p)) continue; return { b: b, p: p, d: Math.round(d), y: b + Math.round(d), r: tidy(1 + p / 100) }; } }
  function hl(w, p){ return cap(w.food) + ' ' + factor(tidy(1 + p / 100), w.pl, w.dis); }
  function small(n){ return n + ' in 1,000'; }
  var GEN = {
    count: function(r){
      var w = who(r), q = pair(r), ask = r.pick(['new', 'diff', 'town', 'town']), pop = r.pick([2000, 5000, 10000, 20000, 40000, 50000, 100000]), D = Math.abs(q.d), key = ask === 'new' ? q.y : ask === 'diff' ? D : D * pop / 1000, tol = 0.01, more = q.d > 0 ? 'more' : 'fewer', e = eat(w), m = num(tidy(1 + q.p / 100));
      return { type: 'count', topic: T0, practice: '2', level: 'apply', diff: ask === 'town' ? 3 : 2, w: w, b: q.b, r: q.r, y: q.y, p: q.p, ask: ask, pop: pop, key: key, tol: tol, unit: 'people', lab: ask === 'new' ? 'Get ' + w.dis : 'Cases ' + more, head: [hl(w, q.p)], before: [crowds(w, q.b, 1)[0], { name: 'With ' + w.food, hide: true }], after: crowds(w, q.b, q.r),
        text: 'Headline: “' + hl(w, q.p) + '.” Without ' + w.food + ', ' + small(q.b) + ' people get it in ' + w.y + ' years. ' + (ask === 'new' ? 'How many of 1,000 people who ' + e + ' ' + w.food + ' get it in that time?' : ask === 'diff' ? 'How many ' + more + ' cases are there among 1,000 people who ' + e + ' ' + w.food + '?' : 'A town has ' + num(pop) + ' people who ' + e + ' ' + w.food + '. How many ' + more + ' cases is that in ' + w.y + ' years?'), todo: 'An invented study. Take it that ' + w.food + ' ' + (w.pl ? 'are' : 'is') + ' the cause.',
        slips: slips(key, tol, [{ value: ask === 'new' ? D : q.y, why: ask === 'new' ? 'That is only the change. Put it together with the ' + q.b + ' who get it anyway.' : 'That is everyone in 1,000 who gets it. Take off the ' + q.b + ' who would get it anyway.' }, { value: ask === 'town' ? D : NaN, why: 'That is for 1,000 people. The town has ' + num(pop / 1000) + ' times as many.' }, { value: ask === 'town' ? pop * q.y / 1000 : NaN, why: 'Those are all the cases. Count only the change.' }, { value: ask === 'town' ? pop * Math.abs(q.p) / 100 : NaN, why: 'That is ' + Math.abs(q.p) + '% of everybody. It is ' + Math.abs(q.p) + '% of the few who get it anyway.' }, { value: ask === 'new' ? q.b + q.p * 10 : Math.abs(q.p) * 10, why: 'You took ' + Math.abs(q.p) + '% of all 1,000 people. It is ' + Math.abs(q.p) + '% of the ' + q.b + ' who get it anyway.' }, { value: ask === 'new' ? q.b + q.p : Math.abs(q.p), why: 'The ' + Math.abs(q.p) + '% is not a number of people. Take it of ' + q.b + '.' }, { value: ask === 'new' ? q.b - q.d : NaN, why: 'Check which way it goes: the headline says that the risk ' + (q.d > 0 ? 'goes up.' : 'goes down.') }]),
        hints: ['The percent is a share of the starting risk, ' + small(q.b) + '.', num(Math.abs(q.p)) + '% of ' + q.b + ' is ' + D + '.' + (ask === 'town' ? ' That is per 1,000 people.' : '')],
        solution: ['Change: ' + num(Math.abs(q.p) / 100, 2) + ' × ' + q.b + ' = ' + D + ' in 1,000.'].concat(ask === 'new' ? ['New risk: ' + q.b + (q.d > 0 ? ' + ' : ' − ') + D + ' = ' + q.y + ' in 1,000 (or ' + q.b + ' × ' + m + ').'] : ask === 'town' ? [num(pop) + ' people are ' + num(pop / 1000) + ' thousands: ' + num(pop / 1000) + ' × ' + D + ' = ' + num(key) + '.'] : ['So ' + q.y + ' in place of ' + q.b + '.'], ['Same headline, and ' + num(N - D) + ' of 1,000 see no difference.']) };
    },
    ratio: function(r){
      var w = who(r), R = [0.5, 0.6, 0.75, 0.8, 1.2, 1.25, 1.5, 1.6, 2, 2.5, 3], S = [500, 1000, 2000, 2500, 4000, 5000, 8000, 10000], b, q, n0, n1x, c0, c1, y;
      do { b = r.pick(BB); q = r.pick(R); y = tidy(b * q); n0 = r.pick(S); n1x = r.pick(S); c0 = b * n0 / 1000; c1 = y * n1x / 1000; } while(n0 === n1x || y > 400 || y !== Math.round(y) || c0 !== Math.round(c0) || c1 !== Math.round(c1) || c0 < 3 || c1 < 3 || c0 === c1);
      var ask = r.pick(['rr', 'rr', 'diff', 'pct']), D = Math.abs(y - b), P = pct(q), key = ask === 'rr' ? q : ask === 'diff' ? D : P, tol = ask === 'rr' ? 0.011 : ask === 'diff' ? 0.05 : 0.6, up = q > 1 ? 'higher' : 'lower', e = eat(w), raw = c1 / c0;
      return { type: 'ratio', topic: T1, practice: '2', level: 'apply', diff: 3, w: w, b: b, r: q, y: y, ask: ask, n0: n0, n1: n1x, c0: c0, c1: c1, key: key, tol: tol, unit: ask === 'rr' ? '' : ask === 'diff' ? 'in 1,000' : '%', lab: ask === 'rr' ? 'Risk ratio' : ask === 'diff' ? 'Difference' : 'Percent ' + up, head: null, before: [{ name: 'Without ' + w.food, hide: true }, { name: 'With ' + w.food, hide: true }], after: crowds(w, b, q),
        text: 'In ' + w.y + ' years, ' + num(c1) + ' of ' + num(n1x) + ' people who ' + e + ' ' + w.food + ' get ' + w.dis + ', and ' + num(c0) + ' of ' + num(n0) + ' who do not. ' + (ask === 'rr' ? 'What is the risk ratio, with against without ' + w.food + '?' : ask === 'diff' ? 'By how many cases in 1,000 people do the two risks differ?' : 'By what percent is the risk ' + up + ' with ' + w.food + '?'), todo: ask === 'rr' ? 'An invented study. Two decimals are enough.' : 'An invented study. A whole number is enough.',
        slips: slips(key, tol, (ask === 'rr' ? [{ value: raw, why: 'You divided the two counts. The groups have different sizes, so work out each risk first.' }, { value: 1 / q, why: 'Turned around. Put the group with ' + w.food + ' on top.' }, { value: D, why: 'That is the difference in 1,000. A ratio divides one risk by the other.' }] : ask === 'diff' ? [{ value: Math.abs(c1 - c0), why: 'Those are the raw counts. The groups have different sizes, so bring both to 1,000 people first.' }, { value: D / 10, why: 'That is the difference in 100 people. The question asks for 1,000.' }, { value: P, why: 'That is the change in percent. The question asks for people in 1,000.' }, { value: q, why: 'That is the ratio. Take one risk away from the other.' }] : [{ value: D, why: 'That is the difference in 1,000 people. Now divide it by the risk without ' + w.food + '.' }, { value: q * 100, why: 'The ratio is ' + num(q) + '. A ratio of 1 means no change, so count from 100%.' }, { value: q, why: 'That is the ratio. Say how far it is from 1, in percent.' }, { value: D / y * 100, why: 'Divide by the starting risk, the one without ' + w.food + '.' }, { value: D / 10, why: 'Those are percentage points. The question asks for the change as a share of the starting risk.' }])),
        hints: ['First make the groups comparable: cases in 1,000 people for each.', 'With ' + w.food + ': ' + num(c1) + ' ÷ ' + num(n1x) + ' × 1,000 = ' + y + '. Without: ' + num(c0) + ' ÷ ' + num(n0) + ' × 1,000 = ' + b + '.'],
        solution: ['With ' + w.food + ': ' + num(c1) + ' ÷ ' + num(n1x) + ' = ' + y + ' in 1,000. Without: ' + num(c0) + ' ÷ ' + num(n0) + ' = ' + b + ' in 1,000.', ask === 'rr' ? 'Risk ratio: ' + y + ' ÷ ' + b + ' = ' + num(q) + '.' : ask === 'diff' ? 'Difference: ' + Math.max(y, b) + ' − ' + Math.min(y, b) + ' = ' + D + ' in 1,000.' : 'Ratio: ' + y + ' ÷ ' + b + ' = ' + num(q) + ', so ' + num(P) + '% ' + up + '.', 'People watched, not dealt into groups by chance: this shows a link, not yet a cause.'] };
    },
    bigger: function(r){
      var kind = r.pick(['trap', 'trap', 'trap', 'cant', 'cant', 'same', 'plain']), up = r() < 0.6, a, b, w = who(r), v; do { v = who(r); } while(v.food === w.food || v.dis === w.dis); v.y = w.y;
      for(;;){ a = pair(r, function(x, d, p){ return p > 0 === up; }); b = pair(r, function(x, d, p){ return p > 0 === up; }); var pa = Math.abs(a.p), pb = Math.abs(b.p), da = Math.abs(a.d), db = Math.abs(b.d); if(pa === pb && kind !== 'cant') continue; if(kind === 'same' ? da === db : kind === 'cant' ? pa !== pb : kind === 'trap' ? (pa - pb) * (da - db) < 0 && Math.max(da, db) >= 2 * Math.min(da, db) : (pa - pb) * (da - db) > 0 && Math.max(da, db) >= 2 * Math.min(da, db)) break; }
      var key = kind === 'cant' ? 'cant' : da === db ? 'same' : da > db ? 'a' : 'b', gone = kind === 'cant' ? r.pick([0, 1]) : -1, word = up ? 'more' : 'fewer', L = [[w, a], [v, b]], wit = function(i){ return L[i][0].food; };
      var line = function(i){ var x = L[i][0], q = L[i][1]; return '“' + hl(x, q.p) + '.” ' + (i === gone ? 'The report does not say how many get ' + x.dis + ' without ' + (x.pl ? 'them' : 'it') + '.' : 'Without ' + (x.pl ? 'them' : 'it') + ', ' + small(q.b) + ' get ' + x.dis + '.'); }, pc = [pa, pb], ds = [da, db], hi = pa > pb ? 0 : 1;
      var why = function(i){ return kind === 'cant' ? 'One starting risk is missing, so you cannot count the people behind that percent.' : 'Count the people: ' + pa + '% of ' + a.b + ' is ' + da + ', and ' + pb + '% of ' + b.b + ' is ' + db + '.' + (i === hi && kind === 'trap' ? ' The larger percent starts from a much smaller risk.' : ''); };
      var after = kind === 'cant' ? L.map(function(x, i){ var q = x[1], c = crowds(x[0], q.b, q.r)[1]; return i === gone ? { name: cap(wit(i)), hide: true } : { name: cap(wit(i)), any: c.any, ext: c.ext, spared: c.spared }; }) : L.map(function(x, i){ var c = crowds(x[0], x[1].b, x[1].r)[1]; return { name: cap(wit(i)), any: c.any, ext: c.ext, spared: c.spared }; });
      return { type: 'bigger', topic: T0, practice: '6', level: 'analyze', diff: kind === 'plain' ? 2 : 3, kind: kind, up: up, A: { b: a.b, p: a.p }, B: { b: b.b, p: b.p }, gone: gone, answer: key, key: key, head: [hl(w, a.p), hl(v, b.p)], before: [{ name: cap(w.food), hide: true }, { name: cap(v.food), hide: true }], after: after,
        text: 'Two headlines, both about ' + w.y + ' years and both diseases equally bad. ' + line(0) + ' ' + line(1) + ' Which food means ' + word + ' cases in 1,000 people?', todo: 'Invented studies. Take it that each food is the cause.', options: opts(r, [['a', cap(w.food)], ['b', cap(v.food)], ['same', 'Both the same'], ['cant', 'These numbers cannot tell']]),
        whys: { a: why(0), b: why(1), same: kind === 'cant' ? why(0) : why(2) + (pa === pb ? '' : ' Not the same.'), cant: 'Both starting risks are given, so you can count: ' + pa + '% of ' + a.b + ', and ' + pb + '% of ' + b.b + '.' },
        hints: ['A percent alone has no size. What is it a percent of?', kind === 'cant' ? 'Look for both starting risks. Are they there?' : pa + '% of ' + a.b + ' is ' + da + '. Now do the other one.'],
        solution: kind === 'cant' ? [cap(wit(1 - gone)) + ': ' + pc[1 - gone] + '% of ' + L[1 - gone][1].b + ' is ' + ds[1 - gone] + ' ' + word + ' cases in 1,000.', 'For ' + wit(gone) + ' the starting risk is missing. ' + pc[gone] + '% of a rare risk is next to nothing, and ' + pc[gone] + '% of a common one is a lot.'] : [cap(w.food) + ': ' + pa + '% of ' + a.b + ' = ' + da + ' ' + word + ' in 1,000.', cap(v.food) + ': ' + pb + '% of ' + b.b + ' = ' + db + ' ' + word + ' in 1,000.', kind === 'trap' ? 'The larger percent belongs to the smaller change.' : kind === 'same' ? 'Different percents, the same number of people.' : 'Here the larger percent is also the larger change. That is not always so.'] };
    },
    nnt: function(r){
      var w = who(r), q = pair(r, function(b, d){ d = Math.abs(d); return N % d === 0 && d <= 100; }), D = Math.abs(q.d), key = N / D, tol = 0.01, good = q.d < 0, how = r.pick(['counts', 'counts', 'percent']), e = eat(w), one = good ? 'one fewer case' : 'one extra case';
      return { type: 'nnt', topic: T0, practice: '2', level: 'apply', diff: 3, w: w, b: q.b, r: q.r, y: q.y, p: q.p, how: how, good: good, key: key, tol: tol, unit: 'people', lab: 'For ' + one, head: how === 'percent' ? [hl(w, q.p)] : null, before: how === 'percent' ? [crowds(w, q.b, 1)[0], { name: 'With ' + w.food, hide: true }] : [{ name: 'Without ' + w.food, any: q.b, ext: 0, spared: 0 }, { name: 'With ' + w.food, any: q.y, ext: 0, spared: 0 }], after: crowds(w, q.b, q.r),
        text: 'In a trial, chance decides who gets ' + w.food + '. After ' + w.y + ' years ' + (how === 'counts' ? small(q.y) + ' have ' + w.dis + ' with ' + (w.pl ? 'them' : 'it') + ', and ' + small(q.b) + ' without.' : small(q.b) + ' have ' + w.dis + ' without ' + (w.pl ? 'them' : 'it') + ', and ' + w.food + ' ' + factor(q.r, w.pl, w.dis) + '.') + ' How many people would have to ' + e + ' ' + w.food + ' for ' + w.y + ' years for ' + one + '?', todo: 'An invented trial. This is the ' + (good ? 'number needed to treat.' : 'number needed to harm.'),
        slips: slips(key, tol, [{ value: D, why: 'That is how many cases change in 1,000 people. How many people does one of them take?' }, { value: N / q.b, why: 'That is how many people have one case without ' + w.food + '. Use the difference between the two risks.' }, { value: N / q.y, why: 'That is how many people have one case with ' + w.food + '. Use the difference between the two risks.' }, { value: 100 / D, why: 'The difference is in 1,000 people, not in 100.' }, { value: how === 'percent' ? 10000 / Math.abs(q.p) / 100 : NaN, why: 'The percent is a share of the starting risk. Turn it into people first.' }, { value: Math.max(q.r, 1 / q.r), why: 'That is a ratio of the two risks. Take one away from the other.' }]),
        hints: ['Start with the difference in 1,000 people.', D + (D === 1 ? ' case' : ' cases') + ' in 1,000. So one case in how many?'],
        solution: ['Difference: ' + Math.max(q.b, q.y) + ' − ' + Math.min(q.b, q.y) + ' = ' + D + ' in 1,000.', '1,000 ÷ ' + D + ' = ' + num(key) + ' people for ' + one + '.', 'The other ' + num(key - 1) + ' end up as they would have without ' + w.food + '.'] };
    },
    missing: function(r){
      var w = who(r), q = pair(r), F = ['base', 'time', 'size', 'group', 'dose'], gone = r.pick(['base', 'base', 'time', 'size', 'group', 'dose']), n = r.pick([400, 900, 1200, 2600, 5000, 7400, 12000, 30000]), src = r.pick(['A news report', 'An advertisement', 'A video', 'A magazine', 'A shop sign', 'A podcast']);
      var e = eat(w), T = { base: small(q.y) + ' against ' + small(q.b), time: 'followed for ' + w.y + ' years', size: 'in a group of ' + num(n) + ' people', group: 'than people who ' + e + ' none', dose: (w.dose === 'four' ? 'four ' : w.dose + ' ') + w.food + ' a day' };
      var A = 'People who ' + e + ' ' + (gone === 'dose' ? w.food : T.dose) + ' had ' + w.dis + ' ' + Math.abs(q.p) + '% ' + (q.p > 0 ? 'more' : 'less') + ' often' + (gone === 'group' ? ',' : ' ' + T.group + ','), tail = [gone === 'size' ? '' : T.size, gone === 'time' ? '' : T.time].filter(Boolean).join(' '), O = { base: 'How high the risk is to begin with', time: 'How long people were followed', size: 'How many people took part', group: 'Whom they were compared with', dose: 'How much of the food they had' };
      if(gone === 'group') T.base = small(q.b) + ' to begin with';
      var text = src + ': “' + A + (tail ? ' ' + tail : '') + (gone === 'base' ? '' : ': ' + T.base) + '.”', third = M.shuffle(r, F.filter(function(f){ return f !== gone; })).slice(0, 3), W = {}; F.forEach(function(f){ W[f] = 'That is there: “' + T[f] + '”.'; });
      var S = { base: 'Without the starting risk, ' + Math.abs(q.p) + '% could be one person in 10,000 or one in ten.', time: small(q.b) + ' in one year is a high risk. In a lifetime it is a low one.', size: Math.abs(q.p) + '% among 20 people can be luck. Among 20,000 it seldom is.', group: 'Less often than whom? People who ' + e + ' none, or people who eat something worse?', dose: 'A trace a week or a plateful a day: without the amount nobody can tell whom it is about.' };
      if(gone === 'group') S.group = (q.p > 0 ? 'More' : 'Less') + ' often than whom? People who ' + e + ' none, or people who have something else?';
      return { type: 'missing', topic: T0, practice: '6', level: 'analyze', diff: 2, w: w, gone: gone, answer: gone, key: gone, b: q.b, r: q.r, head: [hl(w, q.p)], before: [{ name: 'Without ' + w.food, hide: true }, { name: 'With ' + w.food, hide: true }], after: gone === 'base' ? [{ name: 'Without ' + w.food, hide: true }, { name: 'With ' + w.food, hide: true }] : crowds(w, q.b, q.r), facts: T,
        text: text + ' What does it leave out?', todo: 'Everything here is invented.', options: opts(r, [gone].concat(third).map(function(f){ return [f, O[f]]; })), whys: W,
        hints: ['Go through the answers one by one and look for each in the text.', { base: 'You read a percent. A percent of what?', time: 'Is there a number of years?', size: 'Is there a number of people?', group: 'Something is compared. With what?', dose: 'Could you tell how much a person had?' }[gone]],
        solution: ['Missing: ' + O[gone].charAt(0).toLowerCase() + O[gone].slice(1) + '.', S[gone]] };
    },
    write: function(r){
      var w = who(r), q = pair(r, function(b, d, p){ return b !== Math.abs(d) && b + d !== Math.abs(d) && Math.abs(p) !== b; }), D = Math.abs(q.d), e = eat(w), up = q.d > 0, ask = [{ id: 'y', v: q.y }, { id: 'b', v: q.b }, { id: 'd', v: D }];
      var tray = [q.y, q.b, D], extra = [Math.abs(q.p), up ? Math.max(1, q.b - D) : q.b + D, N - q.y, q.y + q.b, Math.abs(q.p) * 10]; extra.forEach(function(x){ if(tray.length < 6 && x > 0 && tray.indexOf(x) < 0) tray.push(x); });
      return { type: 'write', topic: T0, practice: '4', level: 'apply', diff: 2, w: w, b: q.b, r: q.r, y: q.y, p: q.p, up: up, slots: ask, tray: M.shuffle(r, tray), key: ask.map(function(s){ return s.v; }), head: [hl(w, q.p)], before: [{ name: 'Without ' + w.food, hide: true }, { name: 'With ' + w.food, hide: true }], after: crowds(w, q.b, q.r),
        parts: ['Of 1,000 people who ' + e + ' ' + w.food + ', ', ' get ' + w.dis + ' in ' + w.y + ' years. Of 1,000 who do not, ', ' do. That is ', up ? ' extra.' : ' fewer.'],
        text: 'Headline: “' + hl(w, q.p) + '.” The study behind it: ' + (r() < 0.5 ? num(q.b / 10, 1) + '% of those who ' + e + ' none get it in ' + w.y + ' years.' : 'of 10,000 people who ' + e + ' none, ' + num(q.b * 10) + ' get it in ' + w.y + ' years.') + ' Write it so that a reader sees the size.', todo: 'Tap a number to put it in the next gap. Tap a gap to empty it.',
        why: { y: 'The number who get it with ' + w.food + ' is off. It is the starting risk, ' + (up ? 'raised' : 'cut') + ' by ' + Math.abs(q.p) + '%.', b: 'The number who get it without ' + w.food + ' is off. The study gives it: bring it to 1,000 people.', d: 'The last gap is the difference between the other two numbers.' },
        hints: ['Begin with the people who ' + e + ' none, and bring them to 1,000.', 'That is ' + small(q.b) + '. ' + Math.abs(q.p) + '% of ' + q.b + ' is ' + D + '.'],
        solution: ['Without: ' + small(q.b) + '.', 'With: ' + q.b + ' × ' + num(q.r) + ' = ' + q.y + ' in 1,000.', 'Difference: ' + D + '. Now a reader sees both how much and out of how many.'] };
    },
    make: function(r){
      var w = who(r), c, b, p, d; do { b = r.pick(BASES.slice(3)); p = r.pick([10, 20, 30, 40, 50, 100, 200, -20, -40, -50]); d = b * p / 100; } while(d !== Math.round(d) || Math.abs(d) < 2 || b + d > 600);
      var rr = tidy(1 + p / 100), D = Math.abs(d); return { type: 'make', topic: T0, practice: '2', level: 'apply', diff: 2, w: w, r: rr, p: p, d: d, key: b, tol: 0.001, head: [hl(w, p)], base: b > 20 ? 2 : 200,
        text: 'This headline stays as it is. Move the starting risk until it means ' + D + (d > 0 ? ' extra' : ' fewer') + ' cases in 1,000 people.', todo: 'Drag the knob under the picture, then press Check.',
        hints: ['The change is ' + Math.abs(p) + '% of the starting risk.', D + ' is ' + Math.abs(p) + '% of which number?'], solution: ['Starting risk × ' + num(Math.abs(p) / 100, 2) + ' = ' + D + '.', D + ' ÷ ' + num(Math.abs(p) / 100, 2) + ' = ' + b + ' in 1,000.'] };
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function readNum(s){
    s = String(s == null ? '' : s).trim(); if(!s) return null; s = s.replace(/−|–/g, '-').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/^(\d+),(\d{1,2})(?!\d)/, '$1.$2');
    var m = /^(?:about|=|~|≈|×|x)?\s*(-?(?:\d+\.?\d*|\.\d+))\s*(?:%|×|x|times|cases?|more|fewer|extra|people|persons?|percent|(?:in|of|per).*)?\.?$/i.exec(s); return m ? Math.abs(+m[1]) : NaN;
  }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    if(p.type === 'write'){ if(!a || a.length !== 3 || a.some(function(x){ return x == null; })) return { blank: true, why: ['Fill all three gaps first.'] }; for(var i = 0, o = ['b', 'y', 'd'], ix = { y: 0, b: 1, d: 2 }; i < 3; i++) if(a[ix[o[i]]] !== p.key[ix[o[i]]]) return { ok: false, bad: ix[o[i]], why: [p.why[o[i]]] }; return { ok: true, why: [] }; }
    if(p.type === 'make'){ if(a == null) return { blank: true, why: ['Move the knob first.'] }; if(Math.abs(a - p.key) < 1e-6) return { ok: true, why: [] }; var L = look(a, p.r); return { ok: false, why: ['Starting from ' + num(a) + ' in 1,000, this headline means ' + about(Math.abs(L.d)) + (L.d > 0 ? ' extra' : ' fewer') + (n1(Math.abs(L.d)) === '1' ? ' case' : ' cases') + '. Go ' + (a < p.key ? 'higher.' : 'lower.')] }; }
    var x = readNum(a); if(x == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(x)) return { blank: true, why: ['Type one number, such as 12.'] };
    if(Math.abs(x - p.key) <= p.tol + 1e-9) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return Math.abs(x - m.value) <= Math.max(p.tol, m.value * 0.004); })[0]; if(s) return { ok: false, why: [s.why] };
    return { ok: false, why: [{ count: 'Take the percent of the starting risk, ' + p.b + ' in 1,000.', ratio: 'Work out each group’s cases in 1,000 people first.', nnt: 'Divide 1,000 by the difference in 1,000 people.' }[p.type]] };
  }
  M.register('riskLab', { N: N, SETS: SETS, BASES: BASES, RATIOS: RATIOS, TYPES: TYPES, look: look, nn: nn, bases: bases, ratios: ratios, headline: headline, factor: factor, tag: tag, quote: quote, says: says, num: num, n1: n1, about: about, generate: generate, readNum: readNum, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
