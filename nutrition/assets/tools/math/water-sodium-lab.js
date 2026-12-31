/* Water Sodium Lab model: NtrMath.waterSodiumLab (docs/tools-v2-water-sodium-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/nutrition-tool-checks/water-sodium-lab.mjs) and the test run this code.

   One invented runner of a fixed size. Sodium in the blood follows the simplified Edelman relation, as the open review
   PMC8084789 gives it: the concentration is the exchangeable sodium plus potassium divided by the total body water. So the
   blood is thinned by water that stays, and salt in a drink can only slow that down.
     RUNNER, DRINKS, CASES
     run(c)                   the hour by hour run: { t, na, water, in, out, urine } every 6 minutes for 4 hours
     at(c, hours)             one moment of it
     says(c, hours)           the sentence under the picture
     cellSwell(na)            how much a cell swells (a ratio of its volume) at a blood sodium
     generate(r, type), check(p, answer)      Test yourself. TYPES

   The tool gives no drinking target and no plan: it shows what the numbers do. Confusion or a seizure after heavy drinking of
   water is an emergency, and every case says so. */
(function(G){
  'use strict';
  var M = G.NtrMath;
  if(!M) return;
  var RUNNER = { name: 'Kito', mass: 70, tbw: 42, na0: 140, sweatNa: 43, hours: 4, step: 0.1 };   // 70 kg, 42 L of body water, sweat at about 1,000 mg (43 mmol) of sodium a liter
  var DRINKS = { water: { id: 'water', name: 'water', na: 0 }, sports: { id: 'sports', name: 'a sports drink', na: 20 } };  // 460 mg of sodium a liter is about 20 mmol
  var LOW = 135, HIGH = 145;
  function num(x, d){ var s = +(+x).toFixed(d == null ? 0 : d), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---- the five cases: how much is drunk an hour, how much is sweated, and what is in the bottle */
  var CASES = [
    { id: 'thirst', tab: 'Drinks to thirst', short: 'To thirst', drink: 0.6, sweat: 0.8, what: 'water' },
    { id: 'toomuch', tab: 'Drinks far too much', short: 'Far too much', drink: 1.4, sweat: 0.4, what: 'water' },
    { id: 'none', tab: 'Sweats, drinks nothing', short: 'Drinks nothing', drink: 0, sweat: 1.2, what: 'water' },
    { id: 'sports', tab: 'Sports drink, still too much', short: 'Sports drink', drink: 1.4, sweat: 0.4, what: 'sports' },
    { id: 'salty', tab: 'Salty sweat, drinks water', short: 'Salty sweat', drink: 1.0, sweat: 1.2, what: 'water', sweatNa: 60 }
  ];
  function byId(id){ for(var i = 0; i < CASES.length; i++) if(CASES[i].id === id) return CASES[i]; return CASES[0]; }

  /* ---- the run. Water in: what is drunk. Water out: sweat, and urine while the kidneys can still make it.
     While a person is working hard, ADH stays up and little urine is made; here it is at most 0.2 L an hour. */
  var CACHE = {};
  function run(c){
    if(CACHE[c.id]) return CACHE[c.id];
    var dt = RUNNER.step, out = { t: [], na: [], water: [], drunk: [], sweat: [], urine: [] };
    var w = RUNNER.tbw, nak = RUNNER.na0 * RUNNER.tbw, drunk = 0, sweated = 0, urine = 0, t, i, sNa = c.sweatNa || RUNNER.sweatNa, dNa = DRINKS[c.what].na;
    for(t = 0; t <= RUNNER.hours + 1e-9; t += dt){
      out.t.push(+t.toFixed(3)); out.na.push(nak / w); out.water.push(w); out.drunk.push(drunk); out.sweat.push(sweated); out.urine.push(urine);
      if(t >= RUNNER.hours - 1e-9) break;
      var dIn = c.drink * dt, dSw = c.sweat * dt;
      // urine only when there is more water in the body than it started with, and never more than 0.2 L an hour while running
      var over = w - RUNNER.tbw, dUr = over > 0 ? Math.min(0.2 * dt, over * 0.35 * dt / dt * dt) : 0;
      w += dIn - dSw - dUr; nak += dIn * dNa - dSw * sNa - dUr * (nak / w) * 0.4;     // urine is dilute: about 40% of the blood's concentration
      drunk += dIn; sweated += dSw; urine += dUr;
    }
    return (CACHE[c.id] = out);
  }
  /* The same physics as run(), for any pair of rates: what one invented runner's blood sodium reads after some hours.
     Returns { na, lost }: the reading and the millimoles of sodium the sweat took out. Used to key the "Up, down or the same" problems. */
  function naAfter(drink, sweat, hrs, sports){
    var dt = RUNNER.step, w = RUNNER.tbw, nak = RUNNER.na0 * RUNNER.tbw, sNa = RUNNER.sweatNa, dNa = sports ? DRINKS.sports.na : 0, lost = 0, t;
    for(t = 0; t < hrs - 1e-9; t += dt){
      var dIn = drink * dt, dSw = sweat * dt, over = w - RUNNER.tbw, dUr = over > 0 ? Math.min(0.2 * dt, over * 0.35 * dt) : 0;
      w += dIn - dSw - dUr; nak += dIn * dNa - dSw * sNa - dUr * (nak / w) * 0.4; lost += dSw * sNa;
    }
    return { na: nak / w, lost: lost, water: w - RUNNER.tbw };
  }
  function at(c, hours){
    var o = run(c), x = Math.max(0, Math.min(o.t.length - 1, hours / RUNNER.step)), i = Math.floor(x), j = Math.min(o.t.length - 1, i + 1), u = x - i;
    function g(k){ return o[k][i] + (o[k][j] - o[k][i]) * u; }
    var na = g('na'), w = g('water');
    return { t: hours, na: na, water: w, drunk: g('drunk'), sweat: g('sweat'), urine: g('urine'), gain: w - RUNNER.tbw, low: na < LOW, high: na > HIGH, swell: cellSwell(na) };
  }
  function cellSwell(na){ return RUNNER.na0 / na; }                   // water follows the particles: a cell's volume goes as 1/concentration
  function massChange(c, hours){ var o = at(c, hours); return o.water - RUNNER.tbw; }   // kilograms gained or lost, water being nearly all of a quick change

  function says(c, t){
    var o = at(c, t), na = Math.round(o.na), d = DRINKS[c.what];
    var who = RUNNER.name + ' has run ' + (t < 1 ? Math.round(t * 60) + ' minutes' : num(t, t % 1 ? 1 : 0) + (t === 1 ? ' hour' : ' hours'));
    var what = ', drunk [[water|' + num(o.drunk, 1) + ' L]] of ' + d.name + ' and sweated [[salt|' + num(o.sweat, 1) + ' L]]';
    var now = '. Blood sodium is [[na|' + na + ' mmol/L]]' + (o.low ? ', under the 135 that counts as low' : o.high ? ', above the usual 145' : ', inside the usual 135 to 145');
    var why = o.gain > 0.3 ? ' The body holds [[water|' + num(o.gain, 1) + ' kg]] more water than at the start, and that is what thins the blood.' :
      o.gain < -0.3 ? ' The body holds [[salt|' + num(-o.gain, 1) + ' kg]] less water than at the start.' : '';
    return who + what + now + '.' + why;
  }

  /* ================================================================ Test yourself */
  var T0 = 'dehydration-overhydration', T1 = 'fluids-exercise', T2 = 'fluid-balance';
  var TYPES = [
    { value: 'way', label: 'Up, down or the same' },
    { value: 'cause', label: 'Water or sodium' },
    { value: 'osmo', label: 'Which way water moves' },
    { value: 'balance', label: 'Balance in liters' },
    { value: 'sweat', label: 'Sweat rate' },
    { value: 'case', label: 'Read the case' }
  ];
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function slips(key, tol, L){ return L.filter(function(m){ return isFinite(m.value) && Math.abs(m.value - key) > 2.01 * tol; }); }
  var NAMES = ['Kito', 'Marta', 'Devin', 'Yuki', 'Rosa', 'Abel', 'Nina', 'Tomas'], EVENTS = ['a marathon', 'a long hike', 'a half marathon', 'a bike ride', 'a day of roofing', 'a training run'];
  function who(r){ return { who: r.pick(NAMES), ev: r.pick(EVENTS) }; }
  var CARE = 'Confusion, fainting or a seizure after heavy drinking is an emergency: in the US, call 911.';

  var GEN = {
    // more water than is lost, or the other way: which way does blood sodium go
    way: function(r){
      /* The key comes from the tool's own physics, not from the water alone: sweat carries sodium out as well, so a runner who
         ends a long effort lighter can still read LOW (sweating 1.4 L an hour and drinking 1.2 for five hours ends near 136).
         The old rule, "more in than out means down", got the sign wrong in one case in ten. Cases that land between the two
         readings (0.7 to 2 mmol/L from where they started) are thrown away, so the answer is never a judgement call. */
      var w = who(r), drink, sweat, hrs, sports, o, d, key, guard = 0, want = r.pick(['down', 'up', 'same']);
      do {
        drink = r.pick([0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.5]); sweat = r.pick([0.3, 0.5, 0.7, 0.9, 1.1, 1.4]); hrs = r.int(2, 5); sports = r() < 0.35;
        o = naAfter(drink, sweat, hrs, sports); d = o.na - RUNNER.na0;
        key = Math.abs(d) <= 0.7 ? 'same' : d < 0 ? 'down' : 'up';
      } while((key !== want || (Math.abs(d) > 0.7 && Math.abs(d) < 2)) && guard++ < 120);   // the three answers come up equally often, and never from the band between them
      var net = (drink - sweat) * hrs, lost = Math.round(o.lost), na = Math.round(o.na);
      var water = net > 0.05 ? 'kept ' + num(net, 1) + ' L of water' : net < -0.05 ? 'lost ' + num(-net, 1) + ' L of water' : 'ended level on water';
      return { type: 'way', topic: T0, practice: '3', level: 'analyze', diff: 3, drink: drink, sweat: sweat, hrs: hrs, sports: sports, na: o.na, answer: key, key: key,
        text: w.who + ' spends ' + hrs + ' hours on ' + w.ev + ', drinking ' + num(drink, 1) + ' L of ' + (sports ? 'a sports drink' : 'water') + ' an hour and sweating about ' + num(sweat, 1) + ' L an hour. Which way does the sodium in the blood go?',
        todo: 'An invented person of a fixed size. Two things move: the water that stays or goes, and the sodium that the sweat takes with it.',
        options: opts(r, [['down', 'Down: the blood is thinned'], ['up', 'Up: the blood is concentrated'], ['same', 'It stays about where it was'], ['cant', 'You cannot tell without the blood test']]),
        whys: { down: key === 'down' ? '' : 'The blood is not thinned here: it ends near ' + na + ' mmol/L.', up: key === 'up' ? '' : 'The blood is not concentrated here: it ends near ' + na + ' mmol/L.',
          same: key === 'same' ? '' : 'It moves to about ' + na + ' mmol/L, which is a real move from ' + RUNNER.na0 + '.',
          cant: 'A blood test would settle it, but what goes in and out already decides the direction: ' + num(drink * hrs, 1) + ' L drunk against ' + num(sweat * hrs, 1) + ' L sweated, and ' + num(lost) + ' mmol of sodium gone in that sweat.' },
        hints: ['Two things move at once: the water (in against out) and the sodium that leaves in the sweat.', 'Over ' + hrs + ' hours the body ' + water + ' and lost about ' + num(lost) + ' mmol of sodium in ' + num(sweat * hrs, 1) + ' L of sweat' + (sports ? ', while the drink put about ' + num(Math.round(drink * hrs * 20)) + ' mmol back' : '') + '.'],
        solution: ['Water: ' + num(drink, 1) + ' L in and ' + num(sweat, 1) + ' L out each hour, so over ' + hrs + ' hours the body ' + water + '.',
          'Sodium: ' + num(sweat * hrs, 1) + ' L of sweat at about 43 mmol a liter takes roughly ' + num(Math.round(sweat * hrs * (43))) + ' mmol out' + (sports ? ', and the sports drink puts about ' + num(Math.round(drink * hrs * 20)) + ' mmol back' : '') + '.',
          'Sodium divided by body water lands near ' + na + ' mmol/L, so it goes ' + (key === 'down' ? 'down' : key === 'up' ? 'up' : 'nowhere much') + '.' + (key === 'down' && net < 0 ? ' Note that this runner finished lighter and the blood still thinned: losing salty sweat and replacing it with water does that.' : ''),
          CARE] };
    },
    // which of the two moved: the water or the sodium
    cause: function(r){
      var w = who(r), k = r.pick(['water', 'water', 'sodium', 'both']), na = k === 'water' ? r.int(126, 133) : k === 'sodium' ? r.int(147, 155) : r.int(128, 133);
      var text = { water: w.who + ' finishes ' + w.ev + ' 2 kg heavier than at the start and feels sick. The blood sodium is ' + na + ' mmol/L. What has mostly happened?',
        sodium: w.who + ' finishes ' + w.ev + ' 3 kg lighter, with little urine and a dry mouth. The blood sodium is ' + na + ' mmol/L. What has mostly happened?',
        both: w.who + ' drank steadily through ' + w.ev + ' and finished at the same weight as at the start, but the blood sodium is ' + na + ' mmol/L. What has mostly happened?' }[k];
      var key = { water: 'extra', sodium: 'lost', both: 'swap' }[k];
      return { type: 'cause', topic: T0, practice: '3', level: 'analyze', diff: 3, kind: k, na: na, answer: key, key: key, text: text, todo: 'An invented person. The weight is water: a quick change of a kilogram is a liter.',
        options: opts(r, [['extra', 'Too much water was kept, which thinned the blood'], ['lost', 'Water was lost, which concentrated the blood'], ['swap', 'Sodium left in sweat and was replaced by water'], ['salt', 'Too little salt was eaten in the days before']]),
        whys: { extra: key === 'extra' ? '' : 'The weight does not fit: nothing says more water was kept.', lost: key === 'lost' ? '' : 'Losing water raises the concentration, and here it is ' + (na < LOW ? 'low' : 'high') + '.', swap: key === 'swap' ? '' : 'That is the case where the weight hardly changes but the sodium falls.', salt: 'Low blood sodium is mostly a matter of too much water, not of the salt on yesterday\'s food.' },
        hints: ['Weight change over a few hours is water.', k === 'sodium' ? 'Lighter and dry: water left.' : k === 'water' ? 'Heavier: water stayed.' : 'The weight did not move, so water in matched water out. What else left?'],
        solution: [{ water: 'Two kilograms heavier is about two liters of water kept. The same sodium in more water reads lower: ' + na + ' mmol/L.',
          sodium: 'Three kilograms lighter is about three liters of water lost. The same sodium in less water reads higher: ' + na + ' mmol/L.',
          both: 'Water in matched water out, so the weight held. Sweat took sodium out and plain water replaced the volume, so the concentration fell to ' + na + ' mmol/L.' }[k],
          'The name for a reading under 135 is hyponatremia, and it is mostly an excess of water. ' + CARE] };
    },
    // osmosis: which way does water cross a membrane
    osmo: function(r){
      var k = r.pick(['low', 'low', 'high', 'brain']), na = k === 'high' ? r.int(150, 160) : r.int(120, 131), w = who(r), cellT = r.pick(['a muscle cell', 'a red blood cell', 'a liver cell', 'a brain cell', 'a skin cell']);
      var text = { low: 'In ' + w.who + ', after ' + w.ev + ', the fluid around ' + cellT + ' falls to ' + na + ' mmol/L of sodium. Which way does water cross the membrane, and what happens to the cell?',
        high: 'In ' + w.who + ', after ' + w.ev + ', the fluid around ' + cellT + ' rises to ' + na + ' mmol/L of sodium. Which way does water cross the membrane, and what happens to the cell?',
        brain: 'In ' + w.who + ', after ' + w.ev + ', blood sodium falls to ' + na + ' mmol/L. Why does the brain suffer before most other tissues?' }[k];
      var key = { low: 'in', high: 'out', brain: 'skull' }[k];
      return { type: 'osmo', topic: T2, practice: '1', level: 'apply', diff: 2, kind: k, na: na, answer: key, key: key, text: text, todo: 'Water goes to the side where more is dissolved.',
        options: k === 'brain' ? opts(r, [['skull', 'The skull is hard, so the swelling has nowhere to go'], ['first', 'Brain cells take up water first'], ['none', 'The brain has no membranes to cross'], ['salt2', 'The brain holds more sodium than other tissues']])
          : opts(r, [['in', 'Into the cell, and it swells'], ['out', 'Out of the cell, and it shrinks'], ['none2', 'Nowhere: water cannot cross a membrane'], ['salt3', 'Sodium crosses instead, and the cell keeps its size']]),
        whys: { in: key === 'in' ? '' : 'Water goes to the saltier side, which here is outside the cell.', out: key === 'out' ? '' : 'Water goes to the saltier side, which here is inside the cell.', none2: 'Water crosses membranes easily. It is sodium that does not.', salt3: 'Sodium stays largely outside the cells; water is what moves.',
          skull: key === 'skull' ? '' : 'Every tissue takes up water; the brain is the one with no room.', first: 'Brain cells are not first in line: they are the ones with nowhere to swell.', none: 'The brain has membranes like every other tissue.', salt2: 'Sodium is not higher inside the brain.' },
        hints: [k === 'brain' ? 'Think about where the swelling can go.' : 'Which side has more dissolved particles now?', k === 'brain' ? 'A hard case around a swelling organ.' : 'Water follows the particles.'],
        solution: [{ low: 'Outside is now thinner than inside, so water moves into the cells and they swell.',
          high: 'Outside is now saltier than inside, so water leaves the cells and they shrink.',
          brain: 'The brain sits in a hard skull. Most tissues can take some swelling; the brain cannot, so headache, nausea and confusion come first, then seizures.' }[k], CARE] };
    },
    // a balance in liters, with every way in and out
    balance: function(r){
      var w = who(r), drinks = r.int(900, 3200), food = r.int(300, 1000), meta = r.int(250, 350), urine = r.int(600, 2000), skin = r.int(600, 1400), sweat = r.int(0, 1200), stool = r.int(80, 200);
      var key = Math.round((drinks + food + meta - urine - skin - sweat - stool)) / 1000, tol = 0.011;
      return { type: 'balance', topic: T2, practice: '2', level: 'apply', diff: 2, w: w, key: key, tol: tol, unit: 'L', lab: 'Balance (plus or minus)',
        text: 'An invented day for ' + w.who + '. In: ' + num(drinks) + ' mL of drinks, ' + num(food) + ' mL from food and ' + num(meta) + ' mL made by the body. Out: ' + num(urine) + ' mL of urine, ' + num(skin) + ' mL through skin and lungs, ' + num(sweat) + ' mL of sweat and ' + num(stool) + ' mL in stool. What is the balance, in liters?',
        todo: 'Give a minus sign if more went out than came in. Two decimals are enough.',
        slips: slips(key, tol, [{ value: -key, why: 'The sign is the other way round: in minus out.' }, { value: (drinks + food + meta) / 1000, why: 'That is everything that came in. Take the losses off.' }, { value: (urine + skin + sweat + stool) / 1000, why: 'That is everything that went out.' }, { value: key * 1000, why: 'Those are milliliters. The answer wants liters.' }, { value: (drinks - urine) / 1000, why: 'Drinks and urine are not the whole balance: food, the water the body makes, skin, lungs and stool all count.' }]),
        hints: ['Add the three ways in, add the four ways out, then take one from the other.', 'In: ' + num(drinks + food + meta) + ' mL. Out: ' + num(urine + skin + sweat + stool) + ' mL.'],
        solution: ['In: ' + num(drinks) + ' + ' + num(food) + ' + ' + num(meta) + ' = ' + num(drinks + food + meta) + ' mL.', 'Out: ' + num(urine) + ' + ' + num(skin) + ' + ' + num(sweat) + ' + ' + num(stool) + ' = ' + num(urine + skin + sweat + stool) + ' mL.', 'Balance: ' + num(drinks + food + meta - urine - skin - sweat - stool) + ' mL, or ' + num(key, 2) + ' L.'] };
    },
    // a sweat rate from a weight change, what was drunk and what was passed
    sweat: function(r){
      var w = who(r), before = r.between(55, 95, 3), lost = r.pick([0.4, 0.6, 0.8, 0.9, 1.1, 1.4, 1.8, 2.1]), drunk = r.pick([0.3, 0.5, 0.8, 1.0, 1.5, 2.0]), ur = r.pick([0, 0.1, 0.2, 0.3, 0.4]), hrs = r.pick([1, 1.5, 2, 2.5, 3]);
      var after = Math.round((before - lost) * 10) / 10, sweatL = Math.round((before - after + drunk - ur) * 100) / 100, ask = r.pick(['rate', 'rate', 'pct']);
      var pct = Math.round((before - after) / before * 1000) / 10, key = ask === 'rate' ? Math.round(sweatL / hrs * 100) / 100 : pct, tol = ask === 'rate' ? 0.031 : 0.11;
      return { type: 'sweat', topic: T1, practice: '2', level: 'apply', diff: 3, before: before, after: after, drunk: drunk, ur: ur, hrs: hrs, ask: ask, key: key, tol: tol, unit: ask === 'rate' ? 'L/h' : '%', lab: ask === 'rate' ? 'Sweat rate' : 'Weight lost',
        text: 'An invented runner weighs ' + num(before, 1) + ' kg before ' + w.ev + ' and ' + num(after, 1) + ' kg after. In those ' + num(hrs, hrs % 1 ? 1 : 0) + ' hours ' + (drunk ? num(drunk, 1) + ' L was drunk' : 'nothing was drunk') + ' and ' + (ur ? num(ur, 1) + ' L of urine was passed' : 'no urine was passed') + '. ' + (ask === 'rate' ? 'What was the sweat rate, in liters an hour?' : 'What share of the starting body weight was lost?'),
        todo: 'The scale shows the difference between in and out, not the sweat itself. Two decimals are enough.',
        slips: slips(key, tol, ask === 'rate' ? [{ value: Math.round((before - after) / hrs * 100) / 100, why: 'That is the weight change an hour. What was drunk hid part of the sweat, so add it in' + (ur ? ' and take the urine off' : '') + '.' }, { value: Math.round(sweatL * 100) / 100, why: 'That is the whole sweat loss. The question asks for a rate, so divide by the hours.' }, { value: Math.round((before - after - drunk + ur) / hrs * 100) / 100, why: 'The drink should be added, not taken off: it replaced sweat that had already gone.' }]
          : [{ value: Math.round((before - after) / after * 1000) / 10, why: 'Divide by the weight before, not after.' }, { value: before - after, why: 'Those are kilograms. The question asks for a percent of the starting weight.' }, { value: Math.round(sweatL / before * 1000) / 10, why: 'The percent is worked out from the weight change, not from the sweat.' }]),
        hints: [ask === 'rate' ? 'Sweat = weight lost + what was drunk − what was passed.' : 'Percent lost = weight lost ÷ weight before × 100.', ask === 'rate' ? '(' + num(before, 1) + ' − ' + num(after, 1) + ') + ' + num(drunk, 1) + ' − ' + num(ur, 1) + ' = ' + num(sweatL, 2) + ' L, over ' + num(hrs, hrs % 1 ? 1 : 0) + ' hours.' : 'Lost ' + num(before - after, 1) + ' kg of ' + num(before, 1) + '.'],
        solution: ask === 'rate' ? ['Sweat: (' + num(before, 1) + ' − ' + num(after, 1) + ') + ' + num(drunk, 1) + ' − ' + num(ur, 1) + ' = ' + num(sweatL, 2) + ' L.', 'Rate: ' + num(sweatL, 2) + ' ÷ ' + num(hrs, hrs % 1 ? 1 : 0) + ' = ' + num(key, 2) + ' L an hour.', 'Sweat rates differ threefold between people in the same race, so one person\'s figure says nothing about another\'s.']
          : ['Weight lost: ' + num(before, 1) + ' − ' + num(after, 1) + ' = ' + num(before - after, 1) + ' kg.', num(before - after, 1) + ' ÷ ' + num(before, 1) + ' × 100 = ' + num(key, 1) + '%.', 'A gain in weight during a long effort is the warning sign, not a goal.'] };
    },
    // read a short case: too much water, too little, or neither
    case: function(r){
      var w = who(r), k = r.pick(['over', 'over', 'under', 'fine']), gain = r.pick([1.2, 1.8, 2.4]), loss = r.pick([2.5, 3.0, 3.6]), small = r.pick([0.3, 0.5, 0.8]);
      var text = { over: w.who + ' finishes ' + w.ev + ' ' + num(gain, 1) + ' kg heavier than at the start, with a headache, nausea and a swollen feeling. What fits best?',
        under: w.who + ' finishes ' + w.ev + ' ' + num(loss, 1) + ' kg lighter, dizzy, with a dry mouth and very little dark urine. What fits best?',
        fine: w.who + ' finishes ' + w.ev + ' ' + num(small, 1) + ' kg lighter and feels tired but clear headed. What fits best?' }[k];
      var key = { over: 'over', under: 'under', fine: 'fine' }[k];
      return { type: 'case', topic: T0, practice: '6', level: 'analyze', diff: 2, kind: k, answer: key, key: key, text: text, todo: 'An invented case. Weight over a few hours is water.',
        options: opts(r, [['over', 'Too much water was kept: more fluid would make it worse, and this needs medical care'], ['under', 'Water was lost and fluid is needed'], ['fine', 'A small loss of water that most people handle well'], ['same2', 'The two cannot be told apart without a blood test']]),
        whys: { over: key === 'over' ? '' : 'Nothing here says water was kept: the weight went the other way.', under: key === 'under' ? '' : 'Weight was gained, or hardly moved, so water was not the thing that was lost.', fine: key === 'fine' ? '' : 'A headache with a gain in weight, or dizziness with a large loss, is not the quiet middle.', same2: 'The weight tells the two apart, which is why runners are weighed. A blood test settles it, and the direction of the weight points the way in the meantime.' },
        hints: ['Did the weight go up or down? That is the water.', k === 'over' ? 'Heavier, and feeling ill.' : k === 'under' ? 'Lighter, thirsty and passing little.' : 'A small loss, and clear headed.'],
        solution: [{ over: 'A gain in weight during a long effort points to water kept, and the complaints fit low blood sodium. More to drink would make it worse.',
          under: 'A loss of ' + num(loss, 1) + ' kg is a loss of water, and this person needs fluid.',
          fine: 'A loss of ' + num(small, 1) + ' kg is under 1% of body weight for most adults: the quiet middle.' }[k],
          'The two feel alike and need opposite things, so the weight matters. ' + CARE] };
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function readNum(s){
    s = String(s == null ? '' : s).trim(); if(!s) return null; s = s.replace(/−|–/g, '-').replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
    var m = /^(?:about|=|~|≈)?\s*(-?(?:\d+\.?\d*|\.\d+))\s*(?:l|liters?|litres?|l\/h|lit(?:er|re)s? an hour|%|percent|kg)?\.?$/i.exec(s); return m ? +m[1] : NaN;
  }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one.'] }; }
    var v = readNum(a); if(v == null) return { blank: true, why: ['Type a number first.'] };
    if(!isFinite(v)) return { blank: true, why: ['That is not a number this box can read. Digits only, please.'] };
    if(Math.abs(v - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(v - p.slips[i].value) <= Math.max(p.tol, 1e-9)) return { ok: false, why: [p.slips[i].why] };
    if(p.key !== 0 && Math.abs(v + p.key) <= p.tol) return { ok: false, why: ['The size is right and the sign is not. In minus out.'] };
    if(p.key > 0 && Math.abs(v - p.key) <= Math.abs(p.key) * 0.06) return { ok: false, why: ['Close. Keep every digit until the last step, then round.'] };
    return { ok: false, why: [v > p.key ? 'Too large. Work through the steps once more.' : 'Too small. Work through the steps once more.'] };
  }

  M.register('waterSodiumLab', { RUNNER: RUNNER, DRINKS: DRINKS, CASES: CASES, TYPES: TYPES, LOW: LOW, HIGH: HIGH, CARE: CARE,
    byId: byId, run: run, at: at, naAfter: naAfter, cellSwell: cellSwell, massChange: massChange, says: says, num: num,
    generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
