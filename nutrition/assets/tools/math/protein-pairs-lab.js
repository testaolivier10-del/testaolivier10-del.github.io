/* Protein Pairs Lab model: NtrMath.proteinPairsLab (docs/tools-v2-protein-pairs-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/nutrition-tool-checks/protein-pairs-lab.mjs) and the test run this code.

   The barrel: one stave per indispensable amino acid, its height the food's milligrams of that amino acid in a gram of protein
   against the scoring pattern. The shortest stave is the limiting amino acid, and it sets the amino acid score.

   FOODS: real profiles, USDA FoodData Central, SR Legacy, per 100 g, turned into mg per g of protein here (the FDC id is kept
   with each food). PATTERNS: the FAO/WHO scoring patterns as tabulated by Millward, Br J Nutr (2012) 108 (Suppl 2), S31-S43,
   table 1: the 1985 preschool child pattern, which the 1991 consultation kept for everyone but infants and which PDCAAS uses,
   and the 2007 FAO/WHO/UNU adult pattern.
     AAS, FOODS, PATTERNS, PAIRS
     mg(food)                 mg of each amino acid per g of protein
     mix(a, b, fb)            the same for a mix, fb of whose protein comes from b (protein weighted mean)
     score(profile, pat)      { pct, aa }: the amino acid score and the amino acid that limits it
     ratios(profile, pat)     every amino acid as a percent of the pattern (the stave heights)
     least(a, b, pat, goal)   the smallest share of b that reaches a score (null if it never does)
     says(a, b, fb, pat)      the sentence under the picture
     generate(r, type), check(p, answer)      Test yourself. TYPES */
(function(G){
  'use strict';
  var M = G.NtrMath;
  if(!M) return;
  var AAS = [
    { id: 'His', name: 'histidine', short: 'His' },
    { id: 'Ile', name: 'isoleucine', short: 'Ile' },
    { id: 'Leu', name: 'leucine', short: 'Leu' },
    { id: 'Lys', name: 'lysine', short: 'Lys' },
    { id: 'SAA', name: 'methionine + cysteine', short: 'Met+Cys' },
    { id: 'AAA', name: 'phenylalanine + tyrosine', short: 'Phe+Tyr' },
    { id: 'Thr', name: 'threonine', short: 'Thr' },
    { id: 'Trp', name: 'tryptophan', short: 'Trp' },
    { id: 'Val', name: 'valine', short: 'Val' }
  ];
  /* per 100 g of the food, from USDA FoodData Central (SR Legacy), read 2026-12-30 */
  var RAW = {
    rice: { name: 'white rice', tab: 'Rice', fdc: 169756, full: 'Rice, white, long-grain, regular, raw, unenriched', P: 7.13, Trp: 0.083, Thr: 0.255, Ile: 0.308, Leu: 0.589, Lys: 0.258, Met: 0.168, Cys: 0.146, Phe: 0.381, Tyr: 0.238, Val: 0.435, His: 0.168 },
    lentil: { name: 'lentils', tab: 'Lentils', fdc: 172420, full: 'Lentils, raw', P: 24.6, Trp: 0.221, Thr: 0.882, Ile: 1.06, Leu: 1.79, Lys: 1.72, Met: 0.21, Cys: 0.322, Phe: 1.22, Tyr: 0.658, Val: 1.22, His: 0.693 },
    wheat: { name: 'wheat flour', tab: 'Wheat', fdc: 168894, full: 'Wheat flour, white, all-purpose, enriched, bleached', P: 10.3, Trp: 0.127, Thr: 0.281, Ile: 0.357, Leu: 0.71, Lys: 0.228, Met: 0.183, Cys: 0.219, Phe: 0.52, Tyr: 0.312, Val: 0.415, His: 0.23 },
    peanut: { name: 'peanuts', tab: 'Peanuts', fdc: 172430, full: 'Peanuts, all types, raw', P: 25.8, Trp: 0.25, Thr: 0.883, Ile: 0.907, Leu: 1.67, Lys: 0.926, Met: 0.317, Cys: 0.331, Phe: 1.38, Tyr: 1.05, Val: 1.08, His: 0.652 },
    soy: { name: 'soybeans', tab: 'Soy', fdc: 174270, full: 'Soybeans, mature seeds, raw', P: 36.5, Trp: 0.591, Thr: 1.77, Ile: 1.97, Leu: 3.31, Lys: 2.71, Met: 0.547, Cys: 0.655, Phe: 2.12, Tyr: 1.54, Val: 2.03, His: 1.1 },
    corn: { name: 'corn', tab: 'Corn', fdc: 170288, full: 'Corn grain, yellow', P: 9.42, Trp: 0.067, Thr: 0.354, Ile: 0.337, Leu: 1.16, Lys: 0.265, Met: 0.197, Cys: 0.17, Phe: 0.463, Tyr: 0.383, Val: 0.477, His: 0.287 },
    bean: { name: 'black beans', tab: 'Beans', fdc: 173735, full: 'Beans, black, mature seeds, cooked, boiled, without salt', P: 8.86, Trp: 0.105, Thr: 0.373, Ile: 0.391, Leu: 0.708, Lys: 0.608, Met: 0.133, Cys: 0.096, Phe: 0.479, Tyr: 0.25, Val: 0.464, His: 0.247 },
    gelatin: { name: 'gelatin', tab: 'Gelatin', fdc: 169599, full: 'Gelatins, dry powder, unsweetened', P: 85.6, Trp: 0, Thr: 1.48, Ile: 1.16, Leu: 2.45, Lys: 3.46, Met: 0.606, Cys: 0, Phe: 1.74, Tyr: 0.303, Val: 2.08, His: 0.662 }
  };
  var PATTERNS = {
    child: { id: 'child', tab: 'Preschool child', note: 'the pattern PDCAAS uses', His: 19, Ile: 28, Leu: 66, Lys: 58, SAA: 25, AAA: 63, Thr: 34, Trp: 11, Val: 35 },
    adult: { id: 'adult', tab: 'Adult', note: 'FAO/WHO/UNU 2007, over 18 years', His: 15, Ile: 30, Leu: 59, Lys: 45, SAA: 22, AAA: 38, Thr: 23, Trp: 6, Val: 39 }
  };
  var PAIRS = [
    { id: 'rice-lentil', tab: 'Rice and lentils', short: 'Rice + lentils', a: 'rice', b: 'lentil' },
    { id: 'corn-bean', tab: 'Corn and beans', short: 'Corn + beans', a: 'corn', b: 'bean' },
    { id: 'wheat-peanut', tab: 'Wheat and peanuts', short: 'Wheat + peanuts', a: 'wheat', b: 'peanut' },
    { id: 'rice-soy', tab: 'Rice and soy', short: 'Rice + soy', a: 'rice', b: 'soy' },
    { id: 'wheat-gelatin', tab: 'Wheat and gelatin', short: 'Wheat + gelatin', a: 'wheat', b: 'gelatin' }
  ];
  function byId(id){ for(var i = 0; i < PAIRS.length; i++) if(PAIRS[i].id === id) return PAIRS[i]; return PAIRS[0]; }
  function num(x, d){ var s = +(+x).toFixed(d == null ? 0 : d), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function aaOf(id){ for(var i = 0; i < AAS.length; i++) if(AAS[i].id === id) return AAS[i]; return AAS[0]; }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }

  var MG = {};
  function mg(f){ // mg of each amino acid in one gram of this food's protein
    if(MG[f]) return MG[f]; var p = RAW[f], k = function(g){ return Math.round(g / p.P * 1000 * 10) / 10; };
    return (MG[f] = { His: k(p.His), Ile: k(p.Ile), Leu: k(p.Leu), Lys: k(p.Lys), SAA: k(p.Met + p.Cys), AAA: k(p.Phe + p.Tyr), Thr: k(p.Thr), Trp: k(p.Trp), Val: k(p.Val) });
  }
  function mix(a, b, fb){ var A = mg(a), B = mg(b), o = {}; AAS.forEach(function(x){ o[x.id] = A[x.id] * (1 - fb) + B[x.id] * fb; }); return o; }
  function ratios(P, pat){ var o = {}; AAS.forEach(function(x){ o[x.id] = P[x.id] / pat[x.id] * 100; }); return o; }
  function score(P, pat){ var lo = 1e9, aa = AAS[0].id; AAS.forEach(function(x){ var r = P[x.id] / pat[x.id] * 100; if(r < lo - 1e-9){ lo = r; aa = x.id; } }); return { pct: lo, aa: aa }; }
  function capped(P, pat){ return Math.min(100, score(P, pat).pct); }                   // the amino acid score as PDCAAS uses it, cut at 100
  function pdcaas(P, pat, dig){ return capped(P, pat) / 100 * dig; }
  function least(a, b, pat, goal){ // the smallest share of b (in whole percent) whose mix reaches a score
    for(var i = 0; i <= 100; i++) if(score(mix(a, b, i / 100), pat).pct >= goal - 1e-9) return i;
    return null;
  }
  function best(a, b, pat){ var hi = -1, at = 0; for(var i = 0; i <= 100; i++){ var s = score(mix(a, b, i / 100), pat).pct; if(s > hi + 1e-9){ hi = s; at = i; } } return { pct: hi, at: at }; }
  function switches(a, b, pat){ // where the shortest stave changes hands: [{ at, from, to }]
    var out = [], last = score(mg(a), pat).aa; for(var i = 1; i <= 100; i++){ var s = score(mix(a, b, i / 100), pat).aa; if(s !== last){ out.push({ at: i, from: last, to: s }); last = s; } } return out;
  }
  function says(pair, fb, pat){
    var a = RAW[pair.a], b = RAW[pair.b], P = mix(pair.a, pair.b, fb), s = score(P, pat), aa = aaOf(s.aa), pct = Math.round(s.pct);
    var who = fb <= 0.001 ? cap(a.name) + ' alone' : fb >= 0.999 ? cap(b.name) + ' alone' : 'With [[mix|' + Math.round(fb * 100) + '%]] of the protein from ' + b.name;
    var what = ' the shortest stave is [[low|' + aa.name + ']], so the score is [[score|' + pct + '%]].';
    var more = '';
    if(fb > 0.001 && fb < 0.999){ var s0 = score(mg(pair.a), pat), s1 = score(mg(pair.b), pat);
      if(s.aa !== s0.aa && pct > Math.round(s0.pct)) more = ' ' + cap(b.name) + ' brought the ' + aaOf(s0.aa).name + ' up, and now something else runs out first.';
      else if(pct < Math.round(s0.pct)) more = ' Adding ' + b.name + ' has made it worse: it is short of ' + aa.name + ' itself.';
    }
    if(pct >= 100) more = ' Nothing is short of the pattern any more.';
    return who + ',' + what + more;
  }

  /* ================================================================ Test yourself */
  var T0 = 'protein-quality', T1 = 'vegetarian-diets';
  var TYPES = [
    { value: 'limit', label: 'Which one runs out' },
    { value: 'one', label: 'Score one food' },
    { value: 'mix', label: 'Score a mix' },
    { value: 'least', label: 'How much to add' },
    { value: 'pdcaas', label: 'PDCAAS' },
    { value: 'read', label: 'What it does and does not say' }
  ];
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function slips(key, tol, L){ return L.filter(function(m){ return isFinite(m.value) && m.value > 0 && Math.abs(m.value - key) > 2.01 * tol; }); }
  var FOODKEYS = Object.keys(RAW), PAIRKEYS = PAIRS.map(function(p){ return [p.a, p.b]; });
  function patOf(r){ return r() < 0.7 ? PATTERNS.child : PATTERNS.adult; }
  function rows(P, pat, which){ return (which || AAS.map(function(x){ return x.id; })).map(function(id){ return [aaOf(id).short, +P[id].toFixed(1), pat[id]]; }); }

  var GEN = {
    // read a table of a food's amino acids against the pattern and name the one that runs out first
    limit: function(r){
      var two = r() < 0.5, pr = r.pick(PAIRKEYS), share = r.pick([25, 30, 40, 50, 60, 70, 75]);
      var f = two ? pr[0] : r.pick(FOODKEYS), pat = patOf(r), P = two ? mix(pr[0], pr[1], share / 100) : mg(f), s = score(P, pat), keep = M.shuffle(r, AAS.map(function(x){ return x.id; })).slice(0, 4);
      var hide = r() < 0.45; if(!hide && keep.indexOf(s.aa) < 0) keep[0] = s.aa; if(hide) keep = keep.filter(function(id){ return id !== s.aa; }).slice(0, 4); if(keep.length < 4){ AAS.forEach(function(x){ if(keep.length < 4 && keep.indexOf(x.id) < 0 && x.id !== s.aa) keep.push(x.id); }); } keep = AAS.filter(function(x){ return keep.indexOf(x.id) >= 0; }).map(function(x){ return x.id; });
      var low = keep.map(function(id){ return [id, P[id] / pat[id]]; }).sort(function(x, y){ return x[1] - y[1]; });
      /* The two lowest of the four shown have to be a clear two points apart. Without this, one problem in thirty had them
         within a point (73.47% against 73.51%), where both round to the same whole percent and the "why" line for the wrong
         answer read "is at 73% of the pattern. Something else is lower." Swap the runner up for an amino acid that is clear
         of the lowest; if none of the nine is, drop this problem and build another. */
      var free = AAS.map(function(x){ return x.id; }).filter(function(id){ return keep.indexOf(id) < 0 && id !== (hide ? s.aa : null); });
      var tries = 0;
      while(low[1][1] - low[0][1] < 0.02 && tries++ < 9){
        var want = null;
        for(var fi = 0; fi < free.length; fi++) if(P[free[fi]] / pat[free[fi]] - low[0][1] >= 0.02){ want = free[fi]; free.splice(fi, 1); break; }
        if(want == null) return GEN.limit(r);
        keep = keep.filter(function(id){ return id !== low[1][0]; }).concat([want]);
        keep = AAS.filter(function(x){ return keep.indexOf(x.id) >= 0; }).map(function(x){ return x.id; });
        low = keep.map(function(id){ return [id, P[id] / pat[id]]; }).sort(function(x, y){ return x[1] - y[1]; });
      }
      var what = two ? 'a gram of protein from a bowl with ' + (100 - share) + '% ' + RAW[pr[0]].name + ' and ' + share + '% ' + RAW[pr[1]].name : 'a gram of ' + RAW[f].name + ' protein';
      return { type: 'limit', topic: T0, practice: '2', level: 'apply', diff: two ? 3 : 2, food: two ? null : f, a: two ? pr[0] : null, b: two ? pr[1] : null, share: two ? share : null, pat: pat.id, rowsOf: keep, answer: low[0][0], key: low[0][0],
        text: 'The table gives four indispensable amino acids in ' + what + ', beside the ' + pat.tab.toLowerCase() + ' scoring pattern. Which of the four runs out first?',
        todo: 'Milligrams in a gram of protein. Compare each one with the pattern, not with the others. Four of the nine are shown.',
        options: opts(r, keep.map(function(id){ return [id, cap(aaOf(id).name)]; })),
        whys: (function(){ var W = {}; keep.forEach(function(id){ W[id] = id === low[0][0] ? '' : cap(aaOf(id).name) + ' is at ' + Math.round(P[id] / pat[id] * 100) + '% of the pattern. Something else is lower.'; }); return W; })(),
        hints: ['Divide each amount by the pattern\'s amount for the same amino acid.', 'The smallest of those ratios is the one that limits.'],
        solution: keep.map(function(id){ return cap(aaOf(id).short) + ': ' + +P[id].toFixed(1) + ' ÷ ' + pat[id] + ' = ' + Math.round(P[id] / pat[id] * 100) + '%.'; }).concat(['The lowest ratio is ' + aaOf(low[0][0]).name + ', so that is the limiting amino acid.']) };
    },
    // the score of one food, as a percent
    one: function(r){
      var f = r.pick(FOODKEYS.filter(function(k){ return k !== 'gelatin'; })), pat = patOf(r), P = mg(f), s = score(P, pat), key = Math.min(100, Math.round(s.pct * 10) / 10), tol = 1.1;
      var two = AAS.map(function(x){ return [x.id, P[x.id] / pat[x.id]]; }).sort(function(a, b){ return a[1] - b[1]; }).slice(0, 2);
      return { type: 'one', topic: T0, practice: '2', level: 'apply', diff: 2, food: f, pat: pat.id, rowsOf: AAS.map(function(x){ return x.id; }), key: key, tol: tol, unit: '%', lab: 'Amino acid score',
        text: 'Here is a gram of ' + RAW[f].name + ' protein against the ' + pat.tab.toLowerCase() + ' pattern. What is its amino acid score, in percent?',
        todo: 'A whole number is enough. A score above 100 is cut back to 100.',
        slips: slips(key, tol, [{ value: Math.round(two[1][1] * 100), why: 'That is the second lowest. The score is the lowest ratio of all nine.' }, { value: Math.round(P[s.aa]), why: 'That is the milligrams. Divide by the pattern and make it a percent.' }, { value: Math.round(pat[s.aa] / P[s.aa] * 100), why: 'Turned around: divide the food by the pattern.' }]),
        hints: ['Work out each amino acid as a percent of the pattern.', 'The score is the lowest of those percents, here ' + aaOf(s.aa).name + '.'],
        solution: [cap(aaOf(s.aa).name) + ' is the lowest: ' + +P[s.aa].toFixed(1) + ' ÷ ' + pat[s.aa] + ' = ' + Math.round(s.pct) + '%.', s.pct > 100 ? 'Above 100, so the score is cut back to 100%.' : 'So the amino acid score is ' + Math.round(s.pct) + '%.', 'The score says nothing about how much protein the food holds, or about anything else in it.'] };
    },
    // the score of a mix, from two profiles and a share
    mix: function(r){
      var pr = r.pick(PAIRKEYS), pat = patOf(r), share = r.pick([20, 25, 30, 40, 50, 50, 60, 70, 75, 80]), P = mix(pr[0], pr[1], share / 100), s = score(P, pat);
      var key = Math.min(100, Math.round(s.pct * 10) / 10), tol = 1.6, sa = score(mg(pr[0]), pat), sb = score(mg(pr[1]), pat);
      return { type: 'mix', topic: T0, practice: '2', level: 'analyze', diff: 3, a: pr[0], b: pr[1], share: share, pat: pat.id, rowsOf: AAS.map(function(x){ return x.id; }), key: key, tol: tol, unit: '%', lab: 'Score of the mix',
        text: 'A bowl takes ' + (100 - share) + '% of its protein from ' + RAW[pr[0]].name + ' and ' + share + '% from ' + RAW[pr[1]].name + '. The table gives both foods in milligrams per gram of protein. What is the score of the bowl?',
        todo: 'Mix the amino acids first, then score. A whole number is enough.',
        slips: slips(key, tol, [{ value: Math.round((Math.min(100, sa.pct) + Math.min(100, sb.pct)) / 2), why: 'You averaged the two scores. Average the amino acids first, then take the lowest ratio.' }, { value: Math.round(Math.min(sa.pct, sb.pct)), why: 'That is the weaker food on its own. In the bowl the other food fills part of the gap.' }, { value: Math.round(Math.max(sa.pct, sb.pct)), why: 'That is the stronger food on its own. The bowl is a mix of the two.' }]),
        hints: ['For each amino acid: ' + (100 - share) + '% of the first food plus ' + share + '% of the second.', 'Then divide each mixed amount by the pattern. The lowest is the score, here ' + aaOf(s.aa).name + '.'],
        solution: [cap(aaOf(s.aa).name) + ' in the mix: ' + (100 - share) + '% × ' + +mg(pr[0])[s.aa].toFixed(1) + ' + ' + share + '% × ' + +mg(pr[1])[s.aa].toFixed(1) + ' = ' + +P[s.aa].toFixed(1) + ' mg.', +P[s.aa].toFixed(1) + ' ÷ ' + pat[s.aa] + ' = ' + Math.round(s.pct) + '%, and nothing else is lower.', s.aa !== sa.aa ? 'Note that the limiting amino acid has changed hands: ' + RAW[pr[0]].name + ' alone was short of ' + aaOf(sa.aa).name + '.' : 'The same amino acid still limits as in ' + RAW[pr[0]].name + ' alone.'] };
    },
    // the smallest share that reaches a goal
    least: function(r){
      var pr, pat = PATTERNS.child, goal, L, guard = 0;
      do { pr = r.pick(PAIRKEYS); goal = r.int(60, 100); L = least(pr[0], pr[1], pat, goal); } while((L == null || L < 5 || L > 95) && guard++ < 80);
      if(L == null || L < 5 || L > 95){ pr = ['corn', 'bean']; goal = 80; L = least('corn', 'bean', pat, 80); }
      var key = L, tol = 2.1, at = score(mix(pr[0], pr[1], L / 100), pat);
      return { type: 'least', topic: T0, practice: '5', level: 'analyze', diff: 3, a: pr[0], b: pr[1], goal: goal, pat: pat.id, rowsOf: AAS.map(function(x){ return x.id; }), key: key, tol: tol, unit: '%', lab: 'Share from ' + RAW[pr[1]].name,
        text: 'How small a share of the protein can come from ' + RAW[pr[1]].name + ', with the rest from ' + RAW[pr[0]].name + ', and still score ' + goal + '% against the preschool pattern?',
        todo: 'Use the picture: drag the share and read the score. Whole percents, within two.',
        slips: slips(key, tol, [{ value: 100 - L, why: 'That is the share of the other food. The question asks for ' + RAW[pr[1]].name + '.' }, { value: 50, why: 'Half and half is a guess. Work out where the score first reaches ' + goal + '%.' }]),
        hints: ['Start at no ' + RAW[pr[1]].name + ' at all and raise the share until the score reaches ' + goal + '%.', 'Watch which stave is shortest: around ' + Math.max(5, Math.round(L / 5) * 5 - 5) + '% it is still ' + aaOf(score(mix(pr[0], pr[1], Math.max(0, L - 5) / 100), pat).aa).name + '.'],
        solution: ['At ' + L + '% of the protein from ' + RAW[pr[1]].name + ' the score first reaches ' + goal + '% (' + Math.round(at.pct) + '%, limited by ' + aaOf(at.aa).name + ').', 'Below that the mix falls short; above it the score goes on changing, and another amino acid may take over as the shortest.'] };
    },
    // PDCAAS from a score and a digestibility, both given
    pdcaas: function(r){
      var f = r.pick(FOODKEYS.filter(function(k){ return k !== 'gelatin'; })), pat = PATTERNS.child, raw = score(mg(f), pat).pct, dig = r.pick([0.75, 0.78, 0.8, 0.85, 0.86, 0.88, 0.9, 0.95]);
      var cut = Math.round(Math.min(100, raw)), key = Math.round(cut / 100 * dig * 100) / 100, tol = 0.011, grams = r.pick([5, 8, 10, 12, 15, 20]), ask = r.pick(['pdcaas', 'pdcaas', 'grams']);
      var key2 = Math.round(grams * key * 100) / 100;
      return { type: 'pdcaas', topic: T0, practice: '2', level: 'apply', diff: 3, food: f, pat: pat.id, raw: Math.round(raw), dig: dig, grams: grams, ask: ask, key: ask === 'grams' ? key2 : key, tol: ask === 'grams' ? 0.051 : tol, unit: ask === 'grams' ? 'g' : '', lab: ask === 'grams' ? 'Corrected grams' : 'PDCAAS',
        text: 'A serving of ' + RAW[f].name + ' has an amino acid score of ' + Math.round(raw) + '% against the preschool pattern, and ' + Math.round(dig * 100) + '% of its protein is digested. ' + (ask === 'grams' ? 'The serving holds ' + grams + ' g of protein. How many corrected grams does it bring?' : 'What is its PDCAAS?'),
        todo: ask === 'grams' ? 'Two decimals are enough.' : 'A number between 0 and 1, to two decimals.',
        slips: slips(ask === 'grams' ? key2 : key, ask === 'grams' ? 0.051 : tol, [{ value: ask === 'grams' ? grams * raw / 100 : raw / 100, why: 'You left the digestibility out. PDCAAS multiplies the score by it.' }, { value: ask === 'grams' ? grams * dig : dig, why: 'You left the amino acid score out.' }, { value: raw > 100 ? raw / 100 * dig : NaN, why: 'The score is cut back to 100 before it is multiplied.' }, { value: ask === 'pdcaas' ? cut / 100 + dig : NaN, why: 'They are multiplied, not added.' }]),
        hints: ['PDCAAS = amino acid score × digestibility, with the score cut back to 1.00 first.', (raw > 100 ? 'The score is ' + Math.round(raw) + '%, so it becomes 1.00. ' : 'The score is ' + (cut / 100).toFixed(2) + '. ') + 'Now multiply by ' + dig + '.'],
        solution: [(raw > 100 ? 'Score ' + Math.round(raw) + '%, cut back to 1.00.' : 'Score ' + cut + '% = ' + (cut / 100).toFixed(2) + '.'), 'PDCAAS = ' + (cut / 100).toFixed(2) + ' × ' + dig + ' = ' + key.toFixed(2) + '.'].concat(ask === 'grams' ? [grams + ' g × ' + key.toFixed(2) + ' = ' + key2.toFixed(2) + ' corrected grams.'] : []) };
    },
    // what the barrel does and does not say
    read: function(r){
      var k = r.pick(['plate', 'plate', 'complete', 'health', 'amount', 'pattern']), O, key = k;
      var text = { plate: 'A student eats rice at lunch and lentils at dinner. Does the pairing still work?',
        complete: 'A food is called an incomplete protein. What does that mean?',
        health: 'Two foods have the same amino acid score. What does that tell you about which is the healthier food?',
        amount: 'Someone eats 90 g of protein a day from mixed plant foods. How much does the score of each single food matter?',
        pattern: 'The same food scores 62% against the preschool pattern and 80% against the adult pattern. Why?' }[k];
      O = { plate: [['plate', 'Yes: free amino acids stay around for hours, so variety over the day is enough'], ['no-plate', 'No: the two foods have to be in the same meal'], ['no-day', 'No: amino acids are used within minutes of a meal'], ['only-child', 'Only for children, whose needs are higher']],
        complete: [['complete', 'It is low in one or more indispensable amino acids'], ['none', 'One of the indispensable amino acids is missing altogether'], ['few', 'It holds less protein than a complete food'], ['digest', 'It is digested less well']],
        health: [['health', 'Nothing: the score is about amino acids, not about fiber, salt or fat'], ['same', 'They are equally healthy'], ['better', 'The one with more protein is the healthier'], ['nothing2', 'Neither can be healthy unless the score is 100']],
        amount: [['amount', 'Little: with that much protein from mixed foods, every amino acid comes in well above the need'], ['much', 'A great deal: a low score always means a shortage'], ['none2', 'Only the lowest scoring food counts'], ['cut', 'The scores are added up to make one score for the day']],
        pattern: [['pattern', 'The patterns ask for different amounts, and an adult needs less lysine in each gram of protein'], ['food', 'The food changes'], ['dig', 'Digestibility is counted in one and not the other'], ['round', 'One of the two has been rounded']] }[k];
      var W = { plate: 'The amino acids of a meal are not gone within minutes, and the gut adds protein of its own.', 'no-plate': 'For healthy adults they do not: variety over the day is enough.', 'no-day': 'Free amino acids stay around for hours.', 'only-child': 'Children and people who are ill need closer planning, but the sharing of a plate is not the point.',
        complete: 'It means low, not absent. Gelatin, with practically no tryptophan, is the rare exception.', none: 'Almost never absent: the word means low.', few: 'Complete is about the mix of amino acids, not the amount of protein.', digest: 'Digestibility is a separate thing, counted in PDCAAS.',
        health: 'The score is about one thing only.', same: 'The score says nothing about the rest of the food.', better: 'More protein does not make a food healthier.', nothing2: 'Plenty of foods below 100 belong in a good diet.',
        amount: 'Quality matters most where the total is small or comes from one food.', much: 'Not when the total is large and mixed.', none2: 'The foods of a day are eaten together, not scored one by one.', cut: 'Scores are not added.',
        pattern: 'The 2007 adult pattern asks for less of most amino acids than the preschool pattern.', food: 'The food is the same in both.', dig: 'Neither score counts digestibility; that is PDCAAS.', round: 'Rounding could not make that much difference.' };
      return { type: 'read', topic: k === 'plate' ? T1 : T0, practice: '6', level: 'analyze', diff: 2, kind: k, answer: key, key: key, text: text, todo: 'One answer. This is about what the score means.',
        options: opts(r, O), whys: W,
        hints: [k === 'plate' ? 'What happens to amino acids after a meal?' : k === 'pattern' ? 'What is the pattern a pattern of?' : 'What exactly does the score compare?', k === 'plate' ? 'The topic says so plainly: over the day is enough for healthy adults.' : 'The score compares one gram of protein with a pattern of needs. Nothing else.'],
        solution: [{ plate: 'Free amino acids stay around for some hours and the gut adds protein of its own, so for healthy adults variety over the day is enough.',
          complete: '"Incomplete" means low in one or more indispensable amino acids. Gelatin, with practically no tryptophan, is the famous exception where one really is missing.',
          health: 'The amino acid score is about amino acids. Fiber, saturated fat, salt and everything else are outside it.',
          amount: 'Quality matters where the total is small or comes from one food. At 90 g from mixed foods, each amino acid is well covered.',
          pattern: 'A score is a comparison with a pattern of needs, and the patterns differ: the adult pattern asks for less lysine in each gram of protein than the preschool one.' }[k]] };
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function readNum(s){
    s = String(s == null ? '' : s).trim(); if(!s) return null; s = s.replace(/−|–/g, '-').replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
    var m = /^(?:about|=|~|≈)?\s*(-?(?:\d+\.?\d*|\.\d+))\s*(?:%|percent|g|grams?)?\.?$/i.exec(s); return m ? +m[1] : NaN;
  }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one.'] }; }
    var v = readNum(a); if(v == null) return { blank: true, why: ['Type a number first.'] };
    if(!isFinite(v)) return { blank: true, why: ['That is not a number this box can read. Digits only, please.'] };
    if(p.type === 'pdcaas' && p.ask !== 'grams' && v > 2 && Math.abs(v / 100 - p.key) <= p.tol) return { ok: false, why: ['Nearly: PDCAAS is written as a number between 0 and 1, not as a percent.'] };
    if(Math.abs(v - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(v - p.slips[i].value) <= Math.max(p.tol, 1e-9)) return { ok: false, why: [p.slips[i].why] };
    if(p.key > 0 && Math.abs(v - p.key) <= p.key * 0.08) return { ok: false, why: ['Close. Keep every digit until the last step, then round.'] };
    return { ok: false, why: [v > p.key ? 'Too large. Work through the steps once more.' : 'Too small. Work through the steps once more.'] };
  }

  M.register('proteinPairsLab', { AAS: AAS, FOODS: RAW, PATTERNS: PATTERNS, PAIRS: PAIRS, TYPES: TYPES,
    byId: byId, mg: mg, mix: mix, ratios: ratios, score: score, capped: capped, pdcaas: pdcaas, least: least, best: best, switches: switches, says: says, aaOf: aaOf, num: num,
    generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
