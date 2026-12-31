/* Plant Mass Lab model: GbiMath.plantMassLab (docs/tools-v2-plant-mass-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/generalbiology-tool-checks/plant-mass-lab.mjs) and the test run
   this code.

   A plant (or a sprouting seed) under a lamp that stays on day and night. Everything is DRY mass in grams.
     organic part O:  dO/dt = (G x leaf(t) - R) x O         photosynthesis minus respiration, both as sugar
     G = GMAX x L / (L + HALF)                              L: light, % of full sun
     leaf(t) = 1 for the plant; for a seed 0 until day 3, 1 from day 6 (its first leaves open)
     minerals: 4% of the dry mass that is added, taken from the soil; none leave when mass is lost
   Sugar is counted by 6 CO2 + 6 H2O -> C6H12O6 + 6 O2 with 44, 18, 180 and 32 g/mol.
     run(kind, G, day, m0)          the whole state on a day; gross(L); read(kind, L, day)
     line(o), PRESETS, LIGHTS, generate(r, type), check(p, answer). Types: TYPES. */
(function(W){
  'use strict';
  var M = W.GbiMath;
  if(!M) return;
  var GMAX = 0.30, HALF = 20, R = 0.05, MIN = 0.04, DAYS = 10, START = { plant: 1, seed: 0.4 }, SOIL = 500, EVEN = 4;
  var CO2 = 6 * 44 / 180, H2O = 6 * 18 / 180, O2 = 6 * 32 / 180, AIR = 168 / 180, WET = 12 / 180; // grams for 1 g of sugar; AIR, WET: the share of its atoms from CO2 and from water
  var LIGHTS = [0, 0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 90, 100];

  function gross(L){ return GMAX * L / (L + HALF); }
  function leaf(kind, t){ if(kind !== 'seed') return 1; var x = Math.max(0, Math.min(1, (t - 3) / 3)); return x * x * (3 - 2 * x); }
  function leafDays(kind, t){ if(kind !== 'seed') return t; if(t <= 3) return 0; if(t >= 6) return 1.5 + (t - 6); var x = (t - 3) / 3; return 3 * (x * x * x - x * x * x * x / 2); }
  function org(kind, G, t, m0){ return (m0 || START[kind]) * (1 - MIN) * Math.exp(G * leafDays(kind, t) - R * t); }
  function run(kind, G, t, m0){
    var a = m0 || START[kind], O0 = a * (1 - MIN), O = org(kind, G, t, a), min0 = a * MIN, min = Math.max(min0, O * MIN / (1 - MIN)), n = 40, h = t / n, sum = 0, i;
    for(i = 0; i <= n; i++) sum += org(kind, G, h * i, a) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); // Simpson: grams times days
    var out = R * sum * h / 3, inn = O - O0 + out;
    return { m0: a, org: O, min: min, mass: O + min, dOrg: O - O0, change: O + min - a, sugarIn: inn, sugarOut: out, inDay: G * leaf(kind, t) * O * CO2, outDay: R * O * CO2, inSum: inn * CO2, outSum: out * CO2,
      air: (O - O0) * AIR, water: (O - O0) * WET, minerals: min - min0, soil: SOIL - (min - min0), leaf: leaf(kind, t) };
  }
  function read(kind, L, t, m0){ return run(kind, gross(L), t, m0); }
  function trend(L){ return Math.abs(L - EVEN) < 1e-9 ? 'even' : L > EVEN ? 'up' : L === 0 ? 'dark' : 'down'; }

  /* ---- words */
  function f2(v){ return M.fixed(v, 2); }
  function f1(v){ return M.fixed(v, 1); }
  function g(v){ v = Math.abs(v); return f2(v) + ' g'; }
  function days(d){ return d === 1 ? '1 day' : f1(d).replace('.0', '') + ' days'; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function times(n){ return n >= 1.95 ? 'about ' + (Math.abs(n - Math.round(n)) < 0.06 ? Math.round(n) : f1(n)) + ' times as much CO₂]] as' : 'more CO₂]] than'; }
  /* the line under the picture. o: { kind, L, day, did: 'lamp up' | 'lamp down' | 'day' | null } */
  function line(o){
    var q = read(o.kind, o.L, o.day), d = o.day * 2 % 1 ? Math.round(o.day) : o.day, t = trend(o.L), lead = o.did === 'lamp up' ? 'You turned the lamp up. ' : o.did === 'lamp down' ? (o.L ? 'You turned the lamp down. ' : 'You turned the lamp off. ') : '';
    if(o.kind === 'seed'){
      if(d === 0) return 'A dry bean seed on day 0. Everything it needs for the first days is stored inside it.';
      if(d < 4) return 'It sprouts, but it has [[in|no open leaves yet]]. It burns its store and [[out|breathes out CO₂]], so it gets [[mass|lighter as it grows]].';
      if(t === 'dark') return lead + 'The sprout is taller every day, yet it has [[mass|lost ' + g(q.change) + ' of dry mass]]. That mass left [[out|as CO₂]] and water.';
      return lead + (Math.abs(q.change) < 0.005 ? 'Its green leaves have [[in|taken in CO₂]], and it is [[mass|back at the mass]] of the dry seed. ' : q.change < 0 ? 'Its green leaves now take in CO₂, but it is still [[mass|' + g(q.change) + ' lighter]] than the dry seed. ' : 'Its green leaves have [[in|taken in CO₂]], and it is now [[mass|' + g(q.change) + ' heavier]] than the dry seed. ') + (q.inDay > q.outDay ? 'It gains from here on.' : 'It still [[out|gives off]] more than it takes in.');
    }
    if(d === 0) return 'Day 0: the plant holds [[mass|1.00 g of dry mass]]. Let the days run to see what this light does to it.';
    if(t === 'dark') return lead + 'It takes in no CO₂ now, but it [[out|still breathes CO₂ out]]. After ' + days(d) + ' [[mass|' + g(q.change) + ' of dry mass]] has left as CO₂ and water.';
    if(t === 'down') return lead + 'The leaves [[in|take in some CO₂]], but the plant [[out|breathes out more]]. After ' + days(d) + ' it is [[mass|' + g(q.change) + ' lighter]].';
    if(t === 'even') return lead + '[[in|CO₂ in]] and [[out|CO₂ out]] are equal. The plant is busy all the time, and still its dry mass [[mass|stays at 1.00 g]].';
    return lead + 'The plant [[in|takes in ' + times(q.inDay / q.outDay) + ' it [[out|breathes out]]. After ' + days(d) + ' it is [[mass|' + g(q.change) + ' heavier]], and the soil lost only ' + (q.minerals < 0.0095 ? 'a trace' : g(q.minerals)) + '.';
  }
  var PRESETS = [
    { id: 'sun', label: 'Full sun', short: 'Sun', kind: 'plant', L: 100 },
    { id: 'even', label: 'Dim: in equals out', short: 'In = out', kind: 'plant', L: 4 },
    { id: 'dark', label: 'Lamp off', short: 'Off', kind: 'plant', L: 0 },
    { id: 'seeddark', label: 'Seed in the dark', short: 'Seed, dark', kind: 'seed', L: 0 },
    { id: 'seedsun', label: 'Seed in the light', short: 'Seed, light', kind: 'seed', L: 100 }
  ];

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'fate', label: 'Heavier or lighter?' }, { value: 'grams', label: 'Grams in, grams out' }, { value: 'atom', label: 'Follow the atoms' }, { value: 'net', label: 'Net exchange' }, { value: 'trace', label: 'Read the record' }, { value: 'set', label: 'Set the lamp' }];
  var TOPIC = { fate: 'redox-respiration-overview', grams: 'calvin-cycle', atom: 'calvin-cycle', net: 'calvin-cycle', trace: 'redox-respiration-overview', set: 'calvin-cycle' };
  var PLANTS = ['bean', 'sunflower', 'tomato', 'pea', 'pepper', 'squash', 'soybean', 'cotton', 'tobacco', 'cucumber'];
  var EQ = '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂';
  function an(w){ return (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w; }
  function base(type, o){ o.type = type; o.topic = TOPIC[type]; return o; }
  function slips(key, list, tol){ return list.filter(function(m){ return isFinite(m.value) && Math.abs(m.value - key) > 2.2 * tol; }); }
  function choose(r, right, bad){ // [text, why] each; the right one is 'ok'
    var o = [{ key: 'ok', t: right }], w = {}; M.shuffle(r, bad.slice()).slice(0, 3).forEach(function(b, i){ o.push({ key: 'w' + i, t: b[0] }); w['w' + i] = b[1]; });
    return { options: M.shuffle(r, o), whys: w, answer: 'ok', key: 'ok' };
  }
  function mix(a, b){ Object.keys(b).forEach(function(k){ a[k] = b[k]; }); return a; }
  function num(v){ return String(Math.round(v * 100) / 100); }

  var GEN = {
    fate: function(r){
      var id = r.pick(['rates', 'rates', 'rates', 'seed', 'jar', 'store', 'wet']), P = r.pick(PLANTS), o = { id: id, practice: '6', level: 'analyze', diff: 3, todo: 'Choose what happens to the dry mass.', plant: P }, c;
      if(id === 'rates'){
        var h, a, b, net; do { h = r.pick([6, 8, 9, 10, 12, 14, 16]); b = r.int(2, 9); a = r.int(b + 1, 40); if(r() < 0.22 && (b * 24) % h === 0) a = b * 24 / h; net = a * h - b * 24; } while(a <= b || a > 60 || (net !== 0 && Math.abs(net) < 0.16 * b * 24));
        o.h = h; o.a = a; o.b = b; o.net = net; o.scene = { L: net > 0 ? 60 : net < 0 ? 2 : 4, a: a + ' mg/h in light', b: b + ' mg/h always' };
        o.text = 'Photosynthesis in ' + an(P) + ' plant uses ' + a + ' mg of CO₂ an hour while the light is on, ' + h + ' hours a day. Respiration gives off ' + b + ' mg an hour, day and night. What happens to its dry mass?';
        var right = net > 0 ? 'It gets heavier: ' + a * h + ' mg of CO₂ in, ' + b * 24 + ' mg out each day' : net < 0 ? 'It gets lighter: ' + a * h + ' mg of CO₂ in, ' + b * 24 + ' mg out each day' : 'It stays the same: ' + a * h + ' mg of CO₂ goes in and out each day';
        c = choose(r, right, [
          net > 0 ? ['It gets lighter, because it gives off CO₂ all 24 hours', 'Count both. It gives off ' + b * 24 + ' mg in a day, but it takes up ' + a + ' × ' + h + ' = ' + a * h + ' mg.'] : ['It gets heavier, because ' + a + ' is more than ' + b, 'Those are rates for one hour. Uptake runs for ' + h + ' hours, and giving off runs for 24.'],
          ['It gets heavier: ' + (a * h) + ' mg of CO₂ in, ' + (b * (24 - h)) + ' mg out at night', 'Respiration does not wait for the night. It goes on in the light too, so count 24 hours of it.'],
          net === 0 ? ['It gets lighter, because nights are when plants lose mass', 'It loses mass at night, but by day it wins back exactly as much.'] : ['It stays the same, because what goes in by day comes out at night', 'Work out the two totals. They are not equal here.'],
          ['It cannot change without fertilizer in the soil', 'Minerals are only about 4% of dry mass. The rest comes from CO₂ and water.']].filter(function(q, i){ return i !== 1 || a * h > b * (24 - h); }));
        o.hints = ['Uptake runs for ' + h + ' hours. For how many hours does the plant give off CO₂?', 'In: ' + a + ' × ' + h + '. Out: ' + b + ' × 24. Which is larger?'];
        o.solution = ['In: ' + a + ' mg × ' + h + ' h = ' + a * h + ' mg.', 'Out: ' + b + ' mg × 24 h = ' + b * 24 + ' mg.', net ? 'Net: ' + Math.abs(net) + ' mg of CO₂ ' + (net > 0 ? 'stays in the plant' : 'more leaves than enters') + ' each day.' : 'Net: 0. The plant is alive and busy, and its mass holds.'];
      } else if(id === 'seed'){
        var n = r.pick([20, 25, 30, 40, 50, 60]), S = r.pick(['pea', 'corn', 'lentil', 'wheat', 'mung bean', 'barley', 'chickpea']), d = r.int(5, 10), w = r.int(20, 90) / 10; o.scene = { L: 0, seed: 1 }; o.practice = '1';
        o.text = n + ' ' + S + ' seeds with a dry mass of ' + f1(w) + ' g sprout on wet paper in a closed drawer. After ' + d + ' days the pale shoots are ' + r.int(6, 14) + ' cm tall. All of it is dried and weighed. What does the balance show?';
        c = choose(r, 'Less than ' + f1(w) + ' g: some of the store was burned and left as CO₂ and water', [
          ['More than ' + f1(w) + ' g, because the shoots grew', 'They grew from the seeds’ own store and from water, and the water was dried off.'],
          ['More than ' + f1(w) + ' g, because the seeds took up water', 'The balance shows dry mass. The water is gone before the weighing.'],
          ['Exactly ' + f1(w) + ' g, because without light nothing goes in or out', 'No CO₂ goes in, true. But living cells respire in the dark too, and CO₂ goes out.'],
          ['Less than ' + f1(w) + ' g, because the lost mass was turned into energy', 'Mass does not turn into energy in a cell. The atoms left as CO₂ and water.']]);
        o.hints = ['No light, so no photosynthesis. What still goes on in every living cell?', 'Taller is not the same as heavier. Where could the shoot’s material come from?'];
        o.solution = ['In the dark the seeds only respire: sugar + O₂ → CO₂ + water.', 'The shoots are built from the store, and part of the store is burned to do it.', 'So the dry mass falls although the shoots get taller.'];
      } else if(id === 'jar'){
        var J = r.int(300, 900), lit = r() < 0.6, dy = r.int(2, 9); o.scene = { L: lit ? 60 : 0 }; o.practice = '2';
        o.text = 'A small ' + P + ' plant stands in an airtight glass jar with damp soil. Jar, air, soil and plant weigh ' + J + '.0 g together. The jar stands in ' + (lit ? 'bright light' : 'the dark') + ' for ' + dy + ' days and stays closed. What does the whole jar weigh now?'; o.todo = 'Choose the mass of the whole closed jar.';
        c = choose(r, 'Still ' + J + '.0 g: atoms only moved between plant, air and soil', [
          lit ? ['More, because the plant grew', 'It grew by taking atoms from the air in the jar. What the plant gained, the air and water lost.'] : ['Less, because the plant used up its sugar', 'The sugar’s atoms are still in the jar, now as CO₂ and water.'],
          lit ? ['Less, because the plant gave off O₂', 'The O₂ cannot get out of the jar, so its mass still counts.'] : ['More, because CO₂ built up in the air', 'The carbon and oxygen of that CO₂ were in the jar already, in sugar and O₂.'],
          ['Less, because mass was turned into energy', 'No atoms are lost in cells. Energy is released when they are rearranged.'],
          lit ? ['More, because light adds mass', 'Light brings energy. It brings no atoms.'] : ['More, because the roots took up water', 'That water was in the soil of the jar already.']]);
        o.hints = ['Can any atom get in or out of the jar?', 'The plant may change. Ask what the air around it does at the same time.'];
        o.solution = ['The jar is closed, so no atoms get in or out.', lit ? 'The plant gains dry mass, and the air and water in the jar lose the same amount.' : 'The plant loses dry mass, and the air and water in the jar gain the same amount.'];
      } else if(id === 'store'){
        var V = r.pick(['potatoes', 'onions', 'carrots', 'beets', 'sweet potatoes', 'turnips']), kg = r.int(3, 20), wk = r.int(4, 14); o.scene = { L: 0 }; o.practice = '1';
        o.text = 'A farmer keeps ' + kg + ' kg of ' + V + ' in a dark cellar for ' + wk + ' weeks. No animal or mold touches them. A dried sample shows that their dry mass went down. Where did it go?'; o.todo = 'Choose where the atoms went.';
        c = choose(r, 'Into the air as CO₂, and into water', [
          ['Nowhere: it was used up as energy', 'Energy was released, but the atoms of the sugar still exist. They left as CO₂ and water.'],
          ['Into heat', 'The cells do give off heat. Heat carries no atoms.'],
          ['Into O₂ given off by the ' + V, 'O₂ comes from photosynthesis, which needs light. In the dark they take O₂ in.'],
          ['Only water dried out of them', 'That lowers the fresh mass. This is dry mass, with the water already taken out.']]);
        o.hints = ['The ' + V + ' are alive. What do living cells do without light?', 'Write respiration as an equation. What comes out?'];
        o.solution = ['Living roots, tubers and bulbs respire: C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O.', 'The carbon leaves as CO₂, and the hydrogen ends up in water.'];
      } else {
        var f0 = r.int(20, 60), f3 = f0 + r.int(4, 18), d0 = r.int(20, 60) / 10, d3 = Math.round((d0 - r.int(3, Math.max(3, Math.round(d0 * 2.4))) / 10) * 10) / 10, D = r.int(3, 8); o.scene = { L: 0 }; o.practice = '5'; o.todo = 'Choose the best reading of the data.';
        o.text = 'Seedlings stand in the dark for ' + D + ' days with plenty of water. Fresh mass goes from ' + f0 + ' to ' + f3 + ' g. Dry mass goes from ' + f1(d0) + ' to ' + f1(d3) + ' g. What do the two numbers say together?';
        c = choose(r, 'They took up water and burned part of their sugar', [
          ['They made ' + (f3 - f0) + ' g of new plant material', 'New plant material would show in the dry mass, and that went down. The gain is water.'],
          ['The scale is wrong, since mass cannot go up and down at once', 'These are two different masses. Water counts in one and not in the other.'],
          ['They made sugar in the dark and stored it as water', 'Without light they make no sugar. Water taken up by the roots explains the gain.'],
          ['They lost minerals to the water', 'Minerals are only a few percent of dry mass. In the dark the loss is sugar, burned to CO₂ and water.']]);
        o.hints = ['Which of the two masses counts water?', 'Dry mass went down. Which process takes sugar away in the dark?'];
        o.solution = ['Fresh mass rose by ' + (f3 - f0) + ' g: water taken up.', 'Dry mass fell by ' + f1(d0 - d3) + ' g: sugar that was respired and left as CO₂ and water.'];
      }
      return base('fate', mix(o, c));
    },

    grams: function(r){
      var ask = r.pick(['co2', 'co2', 'water', 'o2', 'gain', 'loss', 'both']), P = r.pick(PLANTS), dark = ask === 'loss', x = r.int(4, 90) / 10 * (r() < 0.4 ? 10 : 1), dd = r.int(3, 21), K, key, to, U, sl;
      x = Math.round(x * 10) / 10; var o = { ask: ask, x: x, plant: P, practice: '4', level: 'apply', diff: ask === 'both' ? 4 : 3, unit: 'g', scene: { L: dark ? 0 : 60 }, todo: 'Use ' + EQ + ' with 44, 18, 180 and 32 g/mol.' }, S = num(x) + ' g';
      K = { co2: CO2, water: H2O, o2: O2, loss: CO2, gain: 1 / CO2, both: 0 }[ask]; to = { co2: 'CO₂', water: 'water', o2: 'O₂', loss: 'CO₂' }[ask]; U = { co2: 44, water: 18, o2: 32, loss: 44 }[ask];
      if(ask === 'gain'){ key = x / CO2; o.text = 'Over ' + dd + ' days ' + an(P) + ' plant takes in ' + S + ' of CO₂ more than it gives off. If all of the carbon becomes sugar, how many grams of sugar does it gain?';
        sl = [{ value: x, why: 'Sugar and CO₂ do not weigh the same. Go through moles: 6 CO₂ make one sugar.' }, { value: x * CO2, why: 'That is upside down. 264 g of CO₂ make 180 g of sugar, so the sugar weighs less than the CO₂.' }, { value: x * 180 / 44, why: 'That uses one CO₂ for each sugar. It takes six.' }];
        o.hints = ['Six CO₂ weigh 6 × 44 = 264 g. They make one sugar of 180 g.', 'Multiply ' + num(x) + ' by 180 ÷ 264.']; o.solution = ['6 CO₂ weigh 264 g and make 180 g of sugar.', num(x) + ' × 180 ÷ 264 = ' + f2(key) + ' g of sugar.', 'The rest of the mass left as O₂. The hydrogen came from water.'];
      } else if(ask === 'both'){ var y; do { y = r.int(3, 60) / 10 * (x > 10 ? 10 : 1); y = Math.round(y * 10) / 10; } while(y >= x * 0.8 || y < x * 0.1); o.y = y; key = (x - y) / CO2; o.text = 'In ' + dd + ' days ' + an(P) + ' plant’s leaves fix ' + S + ' of CO₂. The whole plant gives off ' + num(y) + ' g of CO₂ in the same time. How many grams of sugar are left in the plant?';
        sl = [{ value: x / CO2, why: 'That is all the sugar it made. Part of it was burned again.' }, { value: x - y, why: 'That is the net CO₂. Now turn CO₂ into sugar.' }, { value: (x + y) / CO2, why: 'The CO₂ given off is a loss. Take it away.' }, { value: (x - y) * CO2, why: 'That is upside down. 264 g of CO₂ make 180 g of sugar.' }];
        o.hints = ['First find the net CO₂: what came in minus what went out.', 'Net CO₂ is ' + num(x - y) + ' g. Then 264 g of CO₂ make 180 g of sugar.']; o.solution = ['Net CO₂: ' + num(x) + ' − ' + num(y) + ' = ' + num(x - y) + ' g.', num(x - y) + ' × 180 ÷ 264 = ' + f2(key) + ' g of sugar.'];
      } else {
        key = x * K; o.text = dark ? cap(an(P)) + ' plant stands in the dark for ' + dd + ' days and burns ' + S + ' of sugar. How many grams of CO₂ does it give off?' : cap(an(P)) + ' plant gains ' + S + ' of sugar in ' + dd + ' days. How many grams of ' + (ask === 'o2' ? 'O₂ did it give off for that sugar?' : to + ' did that sugar take?');
        sl = [{ value: x, why: 'Equal grams would mean that nothing else goes in or out. Use the equation.' }, { value: x / K, why: 'That is upside down. ' + 6 * U + ' g of ' + to + ' go with 180 g of sugar.' }, { value: x * U / 180, why: 'The equation has six ' + to + ' for each sugar, not one.' }];
        o.hints = ['One sugar (180 g/mol) goes with six ' + to + ' (6 × ' + U + ' = ' + 6 * U + ' g).', 'Multiply ' + num(x) + ' by ' + 6 * U + ' ÷ 180.'];
        o.solution = ['180 g of sugar go with 6 × ' + U + ' = ' + 6 * U + ' g of ' + to + '.', num(x) + ' × ' + 6 * U + ' ÷ 180 = ' + f2(key) + ' g of ' + to + '.', { co2: 'More than the sugar weighs, because some of the mass leaves as O₂.', water: 'Water brings the hydrogen, and its oxygen leaves as O₂.', o2: 'All of that oxygen came from water.', loss: 'More than the sugar weighs, because respiration adds O₂ from the air.' }[ask]];
      }
      o.key = key; o.tol = Math.max(0.006, key * 0.02); o.slips = slips(key, sl, o.tol); return base('grams', o);
    },

    atom: function(r){
      var id = r.pick(['from', 'from', 'label', 'label', 'budget', 'budget', 'share']), P = r.pick(PLANTS), o = { id: id, plant: P, practice: '3', level: 'apply', diff: 2, scene: { L: 60 }, todo: 'Choose the best answer.' }, c, Q;
      if(id === 'from'){
        Q = r.pick([
          ['the carbon in the wood of its stem', 'CO₂ in the air', 'co2', '1'], ['the carbon in its deepest root', 'CO₂ in the air', 'co2', '1'], ['the carbon in the cellulose of a new leaf', 'CO₂ in the air', 'co2', '1'], ['the carbon in the starch of its seeds', 'CO₂ in the air', 'co2', '1'], ['the oxygen in the sugar it makes', 'CO₂ in the air', 'co2o', '2'],
          ['the hydrogen in the sugar it makes', 'Water', 'h', '1'], ['the hydrogen in the starch it stores', 'Water', 'h', '1'], ['the O₂ its leaves give off', 'Water', 'o2', '1'], ['the nitrogen in its proteins', 'Minerals in the soil', 'n', '1'], ['the phosphorus in its DNA', 'Minerals in the soil', 'n', '1'], ['the potassium in its cells', 'Minerals in the soil', 'n', '1'], ['the carbon in the CO₂ it gives off at night', 'Sugar the plant made earlier', 'night', '3']]);
        var ctx = r.pick(['A ' + P + ' plant grows from 2 g to ' + r.int(5, 60) + ' g of dry mass.', 'A ' + P + ' plant has grown for ' + r.int(3, 12) + ' weeks in a pot.', 'A class dries and weighs a ' + P + ' plant that is ' + r.int(20, 90) + ' days old.', 'A ' + P + ' plant stands ' + r.int(20, 140) + ' cm tall in a field.']);
        o.what = Q[2]; o.text = ctx + ' Where did ' + Q[0] + ' come from?';
        var why = { co2: { a: '', w: 'Water holds hydrogen and oxygen, no carbon.', s: 'Roots take up water and minerals. The carbon enters through the leaves, as CO₂.', l: 'Light brings energy. It has no atoms to give.', o: 'O₂ holds no carbon.' }, co2o: { w: 'The oxygen of the water leaves as O₂. The sugar’s oxygen comes in with the carbon.', s: 'Sugar is made in the leaf from CO₂ and water, not from soil.', l: 'Light brings energy, not atoms.', o: 'Leaves give O₂ off when they make sugar. The oxygen in the sugar comes in with CO₂.' }, h: { a: 'CO₂ holds no hydrogen.', s: 'Minerals are not the source. Water taken up by the roots is.', l: 'Light brings energy, not atoms.', o: 'O₂ holds no hydrogen.' }, o2: { a: 'This is a common guess. Tracer experiments showed that the O₂ comes from splitting water.', s: 'Minerals do not become O₂.', l: 'Light splits the molecule, but it has no atoms to give.', g: 'Sugar is not broken down to make O₂. Water is split.' }, n: { a: 'CO₂ holds only carbon and oxygen.', w: 'Water holds only hydrogen and oxygen. The element is dissolved in it as a mineral.', l: 'Light brings energy, not atoms.', o: 'O₂ holds only oxygen.' }, night: { a: 'It takes in no CO₂ at night. This carbon was already in the plant.', w: 'Water holds no carbon.', s: 'Its roots do not take up food from the soil. The plant burns its own sugar.', l: 'Light has no atoms to give, and at night there is none.' } }[Q[2]];
        var T = { a: 'CO₂ in the air', w: 'Water', s: 'Minerals in the soil', l: 'Light', o: 'O₂ in the air', g: 'Sugar the plant made earlier' }; if(Q[2] === 'night') T.a = 'CO₂ taken in that same night';
        c = choose(r, Q[1], Object.keys(why).filter(function(k){ return why[k] && T[k] !== Q[1]; }).map(function(k){ return [T[k], why[k]]; }));
        o.hints = [{ co2: 'Which of the plant’s supplies holds carbon at all?', co2o: 'Two supplies hold oxygen. One of them loses it as O₂.', h: 'Which supply is H₂O and which is CO₂?', o2: 'The light reactions split a molecule to get electrons. Which one?', n: 'Air gives C and O, water gives H. What is left for the roots to bring?', night: 'No light, no new sugar. What does the plant live on at night?' }[Q[2]], 'Write the equation: ' + EQ + '.'];
        o.solution = [{ co2: 'All carbon in a plant came in through its leaves as CO₂. Sugar then travels to stem, roots and seeds.', co2o: 'CO₂ brings carbon and oxygen into the sugar. Water brings hydrogen.', h: 'Water is split in the light reactions. Its hydrogen ends up in the sugar.', o2: 'Light splits water: the hydrogen is kept and the oxygen leaves as O₂.', n: 'Roots take it up as a dissolved mineral. All minerals together are about 4% of dry mass.', night: 'Cells burn sugar day and night. Its carbon leaves as CO₂.' }[Q[2]]];
      } else if(id === 'label'){
        Q = r.pick([
          ['CO₂ made with carbon-13', 'light', 'First in the sugar of its leaves, later all over the plant', [['Only in the leaves, for good', 'The sugar does not stay there. It travels to the stem, roots and seeds.'], ['In the O₂ it gives off', 'O₂ holds no carbon.'], ['Nowhere: carbon enters through the roots', 'It is the other way round: carbon enters through the leaves.'], ['First in the roots, later in the leaves', 'CO₂ enters the leaves, and that is where sugar is made.']], 'The carbon goes from CO₂ into sugar in the leaf. The sugar then travels through the plant.'],
          ['water made with heavy oxygen (oxygen-18)', 'light', 'In the O₂ it gives off', [['In the sugar of its leaves', 'The oxygen in sugar comes from CO₂. The oxygen of split water leaves as O₂.'], ['In the wood of its stem', 'Wood is built from sugar, and sugar’s oxygen comes from CO₂.'], ['In the minerals of its roots', 'The minerals come from the soil, not from water’s oxygen.'], ['Nowhere: a plant does not take water apart', 'It does. The light reactions split water.']], 'Light splits water. The oxygen atoms join in pairs and leave as O₂.'],
          ['nitrate made with nitrogen-15 in the soil', 'light', 'In its proteins and DNA', [['In its sugar and starch', 'Sugar and starch hold no nitrogen.'], ['In its cellulose', 'Cellulose is made of sugar and holds no nitrogen.'], ['In the O₂ it gives off', 'O₂ holds only oxygen.'], ['In the CO₂ it gives off', 'CO₂ holds only carbon and oxygen.']], 'Roots bring nitrogen up from the soil. The plant builds it into amino acids and bases.'],
          ['CO₂ made with carbon-13 for a day, and then moves it to plain air in a dark room', 'dark', 'In CO₂ that the plant gives off', [['In O₂ that the plant gives off', 'O₂ holds no carbon, and in the dark no O₂ is given off.'], ['In water that the roots take up', 'That water comes from the soil. It never held the label.'], ['Nowhere outside: the carbon is built in for good', 'Part of the sugar is burned day and night, and its carbon leaves.'], ['In minerals in the soil', 'Plants do not turn sugar into minerals.']], 'The labeled sugar is burned in respiration, so part of the label comes back out as CO₂.']]);
        var dk = Q[1] === 'dark'; o.what = 'label' + Q[2].length; o.scene = { L: dk ? 0 : 60 };
        o.text = r.pick(['A lab', 'A class', 'A research group']) + ' gives ' + an(P) + ' plant ' + Q[0] + '. ' + r.pick(['Samples are tested for ' + r.int(2, 9) + ' days.', 'Air and plant are tested every ' + r.int(2, 8) + ' hours.', 'The test finds even ' + r.int(1, 9) + ' µg of the label.']) + ' Where ' + (dk ? 'outside the plant ' : '') + 'does the label show up?';
        c = choose(r, Q[2], Q[3]); o.hints = ['Which atom carries the label, and which molecule holds it at the start?', 'Follow that atom through ' + (dk ? 'respiration: C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O.' : EQ + '.')]; o.solution = [Q[4]];
      } else {
        var tot = r.int(40, 400), lf, st, rt; do { lf = Math.round(tot * (0.2 + 0.25 * r())); st = Math.round(tot * (0.1 + 0.15 * r())); rt = Math.round(tot * (0.1 + 0.2 * r())); } while(lf + st + rt > tot * 0.9 || lf + st + rt < tot * 0.45); var left = lf + st + rt; o.tot = tot; o.parts = [lf, st, rt]; o.practice = '4'; o.level = 'analyze'; o.diff = 3;
        o.text = 'For one hour ' + an(P) + ' plant takes in CO₂ with labeled carbon: ' + tot + ' µg of the label. ' + r.int(2, 6) + ' days later its leaves hold ' + lf + ' µg, its stem ' + st + ' µg and its roots ' + rt + ' µg. ';
        if(id === 'budget'){ o.key = tot - left; o.unit = 'µg'; o.tol = 0.55; o.text += 'How much of the label was breathed out again?'; o.slips = slips(o.key, [{ value: left, why: 'That is what is still in the plant. The question asks for what left it.' }, { value: tot - lf, why: 'Take away the label in the stem and roots as well.' }], o.tol); o.hints = ['What entered is either still in the plant or gone.', 'Still there: ' + lf + ' + ' + st + ' + ' + rt + ' = ' + left + ' µg.']; o.solution = ['Still in the plant: ' + lf + ' + ' + st + ' + ' + rt + ' = ' + left + ' µg.', 'Gone: ' + tot + ' − ' + left + ' = ' + (tot - left) + ' µg, as CO₂ from respiration.']; }
        else { o.key = 100 * left / tot; o.unit = '%'; o.tol = 0.8; o.text += 'What percent of the label is still in the plant?'; o.slips = slips(o.key, [{ value: 100 - o.key, why: 'That is the share that left as CO₂.' }, { value: 100 * lf / tot, why: 'That counts only the leaves. Add the stem and roots.' }, { value: left / tot, why: 'Almost. Multiply by 100 to get percent.' }], o.tol); o.hints = ['Add up what is still in leaves, stem and roots.', left + ' µg of ' + tot + ' µg are left. Turn that into percent.']; o.solution = ['Still in the plant: ' + lf + ' + ' + st + ' + ' + rt + ' = ' + left + ' µg.', left + ' ÷ ' + tot + ' × 100 = ' + f1(o.key) + '%.', 'The rest left as CO₂.']; }
        o.todo = 'Give a number.'; return base('atom', o);
      }
      return base('atom', mix(o, c));
    },

    net: function(r){
      var ask = r.pick(['net', 'gross', 'gross', 'day', 'day', 'hours', 'loss']), P = r.pick(PLANTS), b = r.int(2, 12), a = b + r.int(2, 36), h = r.pick([8, 9, 10, 11, 12, 13, 14, 15, 16]), key, sl, o = { ask: ask, plant: P, practice: '4', level: 'apply', diff: 3, todo: 'Give a number.', unit: 'mg', scene: { L: 60 } };
      o.a = a; o.b = b; o.h = h;
      if(ask === 'net'){ key = a - b; o.diff = 2; o.unit = 'mg/h'; o.scene.a = a + ' mg/h'; o.scene.b = b + ' mg/h'; o.text = 'In the light, photosynthesis in ' + an(P) + ' plant uses ' + a + ' mg of CO₂ an hour. Its respiration makes ' + b + ' mg an hour at the same time. How much CO₂ does the air around it lose each hour?'; sl = [{ value: a, why: 'The plant gives some of that back at the same time.' }, { value: a + b, why: 'Respiration gives CO₂ back to the air, so take it away.' }]; o.hints = ['The two run at the same time and pull in opposite directions.', 'Net uptake = photosynthesis − respiration.']; o.solution = [a + ' − ' + b + ' = ' + key + ' mg of CO₂ an hour.', 'This net uptake is what a CO₂ meter shows.']; }
      else if(ask === 'gross'){ key = a; var n = a - b; o.unit = 'mg/h'; o.text = 'A closed chamber with ' + an(P) + ' plant is tested twice. In the light the air loses ' + n + ' mg of CO₂ an hour. In the dark it gains ' + b + ' mg an hour. How much CO₂ does photosynthesis really use in the light?'; sl = [{ value: n, why: 'That is the net uptake. The plant also respires in the light and uses that CO₂ again.' }, { value: n - b, why: 'Respiration hides part of the uptake. Add it back.' }]; o.hints = ['The meter shows only the difference between the two processes.', 'Assume respiration is as fast in the light as in the dark. Add it to the net uptake.']; o.solution = ['Net uptake in the light: ' + n + ' mg an hour.', 'Respiration goes on in the light too: ' + b + ' mg an hour.', 'Photosynthesis: ' + n + ' + ' + b + ' = ' + a + ' mg an hour.']; }
      else if(ask === 'day'){ do { b = r.int(2, 10); a = r.int(b + 3, 50); h = r.pick([8, 9, 10, 11, 12, 13, 14, 15, 16]); } while(a * h - 24 * b < 20); o.a = a; o.b = b; o.h = h; key = a * h - 24 * b; o.scene.a = a + ' mg/h in light'; o.scene.b = b + ' mg/h always'; o.text = 'Photosynthesis in ' + an(P) + ' plant uses ' + a + ' mg of CO₂ an hour for ' + h + ' hours of light. Respiration makes ' + b + ' mg an hour, day and night. What is the net uptake in 24 hours?'; sl = [{ value: a * h, why: 'That leaves out respiration.' }, { value: a * h - b * (24 - h), why: 'Respiration also runs in the light. Count 24 hours of it.' }, { value: (a - b) * 24, why: 'Photosynthesis runs only while there is light, ' + h + ' hours.' }, { value: a - b, why: 'That is one hour of light. Work out the whole day.' }]; o.hints = ['Work out the two totals for a day first.', 'In: ' + a + ' × ' + h + '. Out: ' + b + ' × 24.']; o.solution = ['In: ' + a + ' × ' + h + ' = ' + a * h + ' mg.', 'Out: ' + b + ' × 24 = ' + b * 24 + ' mg.', 'Net: ' + a * h + ' − ' + b * 24 + ' = ' + key + ' mg of CO₂.']; }
      else if(ask === 'hours'){ do { b = r.int(2, 12); a = r.int(b + 2, 60); key = 24 * b / a; } while(key < 2 || key > 18 || Math.abs(key * 2 - Math.round(key * 2)) > 1e-9); o.a = a; o.b = b; o.unit = 'hours'; o.diff = 4; o.level = 'analyze'; o.scene.a = a + ' mg/h in light'; o.scene.b = b + ' mg/h always'; o.text = 'Photosynthesis in ' + an(P) + ' plant uses ' + a + ' mg of CO₂ for each hour of light. Respiration makes ' + b + ' mg an hour, day and night. How many hours of light a day does the plant need just to hold its dry mass?'; sl = [{ value: 24 * b / (a + b), why: 'Respiration runs all 24 hours, in the light as well.' }, { value: a / b, why: 'That is how many hours of respiration one hour of light pays for. You need 24 hours of it.' }, { value: 24 * b, why: 'That is the CO₂ to make up for. How many hours of light does it take?' }]; o.hints = ['How much CO₂ does it give off in 24 hours?', 'It gives off ' + 24 * b + ' mg a day. One hour of light brings ' + a + ' mg.']; o.solution = ['Out in a day: ' + b + ' × 24 = ' + 24 * b + ' mg.', 24 * b + ' ÷ ' + a + ' = ' + num(key) + ' hours of light.', 'More light than that, and the plant gains mass.']; }
      else { var d = r.int(2, 9); b = r.int(3, 30); o.b = b; o.d = d; key = b * 24 * d / CO2; o.scene = { L: 0, b: b + ' mg/h' }; o.diff = 4; o.text = cap(an(P)) + ' plant gives off ' + b + ' mg of CO₂ an hour in the dark. How many mg of sugar does it burn in ' + d + ' days without light?'; o.todo = 'Give a number. 264 g of CO₂ come from 180 g of sugar.'; sl = [{ value: b * 24 * d, why: 'That is the CO₂. The sugar behind it weighs less, 180 for every 264.' }, { value: b * d / CO2, why: 'The rate is for one hour. A day has 24.' }, { value: b * 24 * d * CO2, why: 'That is upside down. 264 g of CO₂ come from 180 g of sugar.' }]; o.hints = ['First find all the CO₂: ' + b + ' mg × 24 hours × ' + d + ' days.', 'CO₂: ' + b * 24 * d + ' mg. Then multiply by 180 ÷ 264.']; o.solution = ['CO₂: ' + b + ' × 24 × ' + d + ' = ' + b * 24 * d + ' mg.', 'Sugar: ' + b * 24 * d + ' × 180 ÷ 264 = ' + M.fixed(key, 0) + ' mg.', 'That sugar is gone from the dry mass.']; }
      o.key = key; o.tol = Math.max(ask === 'hours' ? 0.06 : 0.55, key * (ask === 'loss' ? 0.015 : 0.004)); o.slips = slips(key, sl, o.tol); return base('net', o);
    },

    /* two days on a recorder: net gain a mg/h with the lamp on, loss b mg/h with it off */
    trace: function(r){
      var ask = r.pick(['night', 'rate', 'gross', 'total', 'when', 'when', 'more']), b, a, on, len, m0 = r.pick([600, 700, 800, 900, 1000]), P = r.pick(PLANTS), pts, o, key, sl; do { b = r.pick([2.5, 5]); a = r.pick([2.5, 5, 7.5, 10]); on = r.pick([4, 6, 8]); len = r.pick([8, 10, 12, 14]); } while(ask === 'more' && a === b);
      var off = on + len, dark = 24 - len; pts = [[0, m0]]; [0, 24].forEach(function(d){ [[on, -b], [off, a], [24, -b]].forEach(function(s, i){ var p = pts[pts.length - 1]; pts.push([d + s[0], p[1] + (d + s[0] - p[0]) * s[1]]); }); });
      var end = pts[pts.length - 1][1], day = a * len, ngt = b * dark; o = { ask: ask, view: 'rec', pts: pts, a: a, b: b, on: on, off: off, m0: m0, plant: P, practice: '5', level: 'analyze', diff: 3, unit: 'mg', lamp: ask !== 'when', todo: 'Read the record, then give a number.' };
      var L = 'The record shows the dry mass of ' + an(P) + ' plant for two days. ';
      if(ask === 'when'){
        var q = r.pick(['on', 'off', 'night']); o.unit = ''; o.todo = 'Look for where the line climbs.'; o.sub = q;
        function span(x, y){ return 'From hour ' + x + ' to hour ' + y; } var tr, bd;
        if(q === 'on'){ o.text = L + 'When was the lamp on during the first day?'; tr = span(on, off); bd = [[span(0, on), 'There the line falls. Without light the plant only gives off CO₂.'], [span(off, 24), 'There the line falls. Without light the plant only gives off CO₂.'], [span(0, 24), 'Then the line would climb all day long.']]; }
        else if(q === 'off'){ o.text = L + 'When was the lamp off between the two bright stretches?'; tr = span(off, 24 + on); bd = [[span(on, off), 'The line climbs there, so more CO₂ went in than out. That takes light.'], [span(24 + on, 24 + off), 'The line climbs there, so more CO₂ went in than out. That takes light.'], [span(off, 24), 'The line goes on falling past hour 24, until it turns up again.']]; }
        else { o.text = L + 'When did the plant respire?'; o.todo = 'Think about every hour of the record.'; tr = 'All 48 hours'; bd = [['Only where the line falls', 'Where it climbs, photosynthesis is faster than respiration. Respiration has not stopped.'], ['Only where the line climbs', 'The line falls because of respiration.'], ['Only at the turning points', 'Respiration runs on. The turns show the lamp going on and off.']]; }
        mix(o, choose(r, tr, bd)); o.hints = q === 'night' ? ['What does a living cell need all the time?', 'The line shows the difference between two processes, not one of them.'] : ['Which way does dry mass go when the plant only respires?', 'The line climbs only with enough light.'];
        o.solution = q === 'night' ? ['The line falls when respiration is alone. It climbs when photosynthesis is faster.', 'Respiration itself never stops in living cells.'] : ['Falling line: lamp off, CO₂ only goes out.', 'Climbing line: lamp on, more CO₂ goes in than out.', 'The turns are at hours ' + on + ', ' + off + ', ' + (24 + on) + ' and ' + (24 + off) + '.']; return base('trace', o);
      }
      if(ask === 'night'){ key = ngt; o.text = L + 'How much dry mass does the plant lose in the dark stretch from hour ' + off + ' to hour ' + (24 + on) + '?'; sl = [{ value: day, why: 'That is the gain in the light. Look at the stretch where the line falls.' }, { value: b * (24 - off), why: 'That stops at hour 24. The dark stretch goes on to hour ' + (24 + on) + '.' }]; o.hints = ['Read the mass at hour ' + off + ' and at hour ' + (24 + on) + '.', 'It starts at ' + num(pts[2][1]) + ' mg.']; o.solution = ['Hour ' + off + ': ' + num(pts[2][1]) + ' mg. Hour ' + (24 + on) + ': ' + num(pts[4][1]) + ' mg.', 'Lost: ' + num(ngt) + ' mg, burned and breathed out.']; }
      else if(ask === 'rate'){ key = b; o.unit = 'mg/h'; o.text = L + 'How much dry mass does the plant lose per hour in the dark?'; sl = [{ value: ngt, why: 'That is the whole dark stretch. Divide by its ' + dark + ' hours.' }, { value: a, why: 'That is the gain per hour in the light.' }]; o.hints = ['Take the long dark stretch, from hour ' + off + ' to hour ' + (24 + on) + '.', 'It loses ' + num(ngt) + ' mg in ' + dark + ' hours.']; o.solution = ['From hour ' + off + ' to ' + (24 + on) + ' it loses ' + num(ngt) + ' mg.', num(ngt) + ' ÷ ' + dark + ' hours = ' + num(b) + ' mg an hour.']; }
      else if(ask === 'gross'){ key = a + b; o.unit = 'mg/h'; o.diff = 4; o.text = L + 'Respiration is as fast in the light as in the dark. How much dry mass per hour does photosynthesis really make while the lamp is on?'; sl = [{ value: a, why: 'That is the net gain. The plant burns sugar at the same time, so it must make more than that.' }, { value: Math.abs(a - b), why: 'The climb already has respiration taken out. Add it back.' }, { value: day, why: 'That is the gain of the whole bright stretch, and it is net. Find the gain per hour first.' }]; o.hints = ['Find the climb per hour with the lamp on, and the fall per hour with it off.', 'It climbs ' + num(day) + ' mg in ' + len + ' hours and falls ' + num(ngt) + ' mg in ' + dark + ' hours.']; o.solution = ['Lamp on: ' + num(day) + ' ÷ ' + len + ' = ' + num(a) + ' mg an hour, net.', 'Lamp off: ' + num(ngt) + ' ÷ ' + dark + ' = ' + num(b) + ' mg an hour burned.', 'Made in the light: ' + num(a) + ' + ' + num(b) + ' = ' + num(a + b) + ' mg an hour.']; }
      else if(ask === 'total'){ key = end - m0; o.signed = true; o.text = L + 'By how much did its dry mass change over the 48 hours? Use a minus sign for a loss.'; sl = [{ value: -(end - m0), why: 'Check the direction. Compare the last point with the first.' }, { value: day * 2, why: 'That adds up only the climbs. Take away the falls.' }, { value: end, why: 'That is the mass at the end. Take away the mass at the start.' }]; o.hints = ['You need only two points of the line.', 'It starts at ' + m0 + ' mg.']; o.solution = ['Start: ' + m0 + ' mg. End: ' + num(end) + ' mg.', 'Change: ' + num(end) + ' − ' + m0 + ' = ' + M.fmt(end - m0, 4) + ' mg.']; }
      else { key = 24 * b / (a + b); o.unit = 'hours'; o.diff = 4; o.text = L + 'With how many hours of light a day would the plant end each day at the same dry mass?'; sl = [{ value: len, why: 'That is how long the lamp was on. The mass changed from day to day.' }, { value: 24 * b / a, why: 'The climb already has respiration taken out. So only the dark hours need to be made up for.' }, { value: 12, why: 'Half the day would do only if the line climbed as fast as it falls.' }]; o.hints = ['It climbs ' + num(a) + ' mg an hour in the light and falls ' + num(b) + ' mg an hour in the dark.', 'With h hours of light: ' + num(a) + ' × h = ' + num(b) + ' × (24 − h).']; o.solution = ['Climb: ' + num(a) + ' mg an hour. Fall: ' + num(b) + ' mg an hour.', num(a) + ' × h = ' + num(b) + ' × (24 − h), so h = ' + num(24 * b) + ' ÷ ' + num(a + b) + ' = ' + f1(key) + ' hours.']; }
      o.key = key; o.tol = { night: Math.max(4, ngt * 0.08), rate: b * 0.12, gross: (a + b) * 0.08, total: 6, more: 0.35 }[ask]; o.slips = slips(key, sl, o.tol); return base('trace', o);
    },

    /* the student drags the lamp; the picture shows CO2 in and out, never the mass, until Check */
    set: function(r){
      for(;;){
        var k = r.pick(['hold', 'ratio', 'ratio', 'lose', 'grow', 'grow', 'seed']), D = r.int(4, 10), kind = k === 'seed' ? 'seed' : 'plant', m0 = k === 'seed' ? 0.4 : r.pick([0.5, 0.8, 1, 1.5, 2, 2.5, 3, 4]), P = r.pick(PLANTS), lo = 0, hi = 0, n = 0, t, todo = 'Drag the lamp, then press Check.', S = num(m0), hints, why;
        if(k === 'hold'){ lo = 0.985 * m0; hi = 1.015 * m0; t = cap(an(P)) + ' plant has ' + S + ' g of dry mass. Give it just enough light to hold that mass for ' + D + ' days.'; hints = ['The mass holds when as much CO₂ goes in as comes out.', 'Watch the two CO₂ labels while you drag. Turn the light down until they match.']; why = 'At this light the plant makes sugar exactly as fast as it burns it.'; }
        else if(k === 'ratio'){ n = r.pick([2, 3, 4, 5]); t = 'Set the lamp so that ' + an(P) + ' plant of ' + S + ' g (dry) takes in ' + n + ' times as much CO₂ as it breathes out. It stays there for ' + D + ' days.'; hints = ['Compare the two CO₂ labels on the picture.', 'CO₂ out hardly depends on the lamp. Turn it up until CO₂ in is ' + n + ' times that number.']; why = 'More light speeds up photosynthesis. Respiration goes on as before.'; }
        else if(k === 'lose'){ var q = r.pick([10, 15, 20]); hi = m0 * (1 - q / 100); lo = m0 * 0.3; t = cap(an(P)) + ' plant has ' + S + ' g of dry mass. Keep the lamp on, but let the plant lose at least ' + q + '% of it in ' + D + ' days.'; hints = ['It gets lighter when more CO₂ goes out than in, even with the lamp on.', 'Turn the lamp far down, but not off.']; why = 'There is light and there is photosynthesis, but too little to pay for respiration.'; }
        else if(k === 'grow'){ var a = r.pick([1.2, 1.5, 2, 2.5, 3]), b2 = a + r.pick([0.4, 0.6, 1]); lo = a * m0; hi = b2 * m0; t = cap(an(P)) + ' plant has ' + S + ' g of dry mass. Set the lamp so that after ' + D + ' days it has between ' + num(lo) + ' and ' + num(hi) + ' g.'; hints = ['It has to take in more CO₂ than it gives off, but not too much.', 'Press Check to see where this light takes it. Then turn the lamp a little up or down.']; why = 'The gain adds up day after day, and a bigger plant gains faster.'; }
        else { D = r.int(8, 10); lo = 0.4; hi = 99; m0 = 0.4; t = cap(an(P)) + ' seed has 0.40 g of dry mass. Find a lamp setting that makes the young plant heavier than its seed by day ' + D + '.'; hints = ['For the first days the seed only burns its store. It has to win that back.', 'Try more light. A seedling with small leaves needs a lot to catch up.']; why = 'It first loses mass, and only then do its leaves win it back.'; }
        var ok = LIGHTS.filter(function(L){ if(k === 'lose' && L === 0) return false; if(k === 'ratio') return Math.abs(gross(L) / R - n) < 0.011 * n; var m = read(kind, L, D, m0).mass; return m >= lo - 1e-9 && m <= hi + 1e-9; });
        if(!ok.length || ok.length > 9) continue; var st = r.pick(LIGHTS.filter(function(L){ return ok.indexOf(L) < 0 && Math.abs(LIGHTS.indexOf(L) - LIGHTS.indexOf(ok[0])) > 2; })); if(st == null) continue;
        var way = ok[Math.floor(ok.length / 2)];
        return base('set', { goal: k, view: 'lamp', kind: kind, m0: m0, D: D, n: n, lo: lo, hi: hi, ok: ok, start: st, way: way, key: way, plant: P, practice: '6', level: 'analyze', diff: 3, text: t, todo: todo, hints: hints, solution: ['One setting that works: ' + num(way) + '% of full sun.', why] });
      }
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function readNum(raw){ var s = String(raw == null ? '' : raw).trim().toLowerCase().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/(milligrams?|micrograms?|grams?|percent|perhour|anhour|hours?|hrs?|mg\/h|mg|µg|μg|ug|g|h|%|(of)?(sugar|co2|co₂|o2|o₂|water)|\.)+$/, '').replace(/^(about|~|≈|\+)+/, ''); if(!s) return String(raw || '').trim() ? NaN : null; if(/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); s = s.replace(',', '.'); var q = /^(-?\d+\.?\d*)\/(\d+\.?\d*)$/.exec(s); if(q && +q[2]) return q[1] / q[2]; return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; }
  function check(p, a){
    if(p.type === 'set'){
      if(p.ok.indexOf(a) >= 0) return { ok: true, why: [] }; var q = read(p.kind, a, p.D, p.m0), k = gross(a) / R;
      if(p.goal === 'ratio') return { ok: false, why: ['Here it takes in ' + (k < 0.02 ? 'no CO₂' : f1(k) + ' times as much CO₂ as it breathes out') + '. You want ' + p.n + ' times: ' + (k < p.n ? 'more' : 'less') + ' light.'] };
      if(p.goal === 'lose' && a === 0) return { ok: false, why: ['The lamp is off. Keep it on, only very dim.'] };
      var m = 'After ' + p.D + ' days it would have ' + f2(q.mass) + ' g. '; return { ok: false, why: [m + (p.goal === 'hold' ? 'It started with ' + f2(p.m0) + ' g: ' : p.goal === 'lose' ? 'It should be at ' + f2(p.hi) + ' g or less: ' : p.goal === 'seed' ? 'The seed had 0.40 g: ' : 'You want ' + num(p.lo) + ' to ' + num(p.hi) + ' g: ') + (q.mass < p.lo ? 'more' : 'less') + ' light.'] };
    }
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(n)) return { blank: true, why: ['Type one number, such as 12.5.'] };
    if(Math.abs(n - p.key) <= p.tol + 1e-9) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return Math.abs(n - m.value) <= Math.max(p.tol / 2, Math.abs(m.value) * 0.004); })[0]; if(s) return { ok: false, why: [s.why] };
    return { ok: false, why: ['Not yet. Your number is too ' + (n > p.key ? 'high' : 'low') + '. ' + { grams: 'Set up 180 g of sugar against six of the other molecule.', atom: 'What went in equals what is left plus what went out.', net: 'Photosynthesis takes CO₂ in, respiration gives it back all the time.', trace: 'Read both ends of the stretch on the scale at the left.' }[p.type]] };
  }
  M.register('plantMassLab', { GMAX: GMAX, HALF: HALF, R: R, MIN: MIN, DAYS: DAYS, START: START, SOIL: SOIL, EVEN: EVEN, CO2: CO2, H2O: H2O, O2: O2, AIR: AIR, WET: WET, LIGHTS: LIGHTS, gross: gross, leaf: leaf, leafDays: leafDays, org: org, run: run, read: read, trend: trend, line: line, PRESETS: PRESETS, TYPES: TYPES, readNum: readNum, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
