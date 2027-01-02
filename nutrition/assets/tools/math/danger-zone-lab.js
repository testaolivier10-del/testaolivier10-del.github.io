/* Danger Zone Lab model: NtrMath.dangerZoneLab (docs/tools-v2-danger-zone-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/nutrition-tool-checks/danger-zone-lab.mjs) and the test run this code.

   Two models, both with published parameters, and one invented pot of soup between them.
   1. COOLING. Heat conduction in a slab of food of thickness d, solved on 41 nodes with a convective surface:
        dT/dt = a d2T/dx2,  -k dT/dx = h (T - Tair) at both faces.
      a (thermal diffusivity) = 1.4e-7 m2/s and k = 0.60 W/m K: a water rich food, between beef (1.23 to 1.33e-7,
      Engineering ToolBox, "Foodstuff - Thermal Diffusivity") and water. h by where the pot stands (free convection in air
      2 to 25, free convection in water 50 to 1000 W/m2 K; Incropera, Fundamentals of Heat and Mass Transfer, table of
      typical values). No stirring and no evaporation, so this is the slow end: a stirred soup cools faster.
   2. GROWTH. Baranyi and Roberts with the parameters of the USDA ComBase Perfringens Predictor (its appendix, table 1:
      b 0.03901, Tmin 12.20, c 0.0947, Tmax 54.47, pHmin 4.76, pHs 6.25, awmin 0.9755, NO2max 191; alpha0 0.01 for a meat
      with 1% salt or more, at most a 9 log increase). Checked against the predictor itself: see the test.

   Temperatures are kept in Celsius and shown in Fahrenheit (the course's unit). Counts start at an invented 100 cells per gram.
     CASES, PLACES                 the five presets and where a pot can stand
     curve(c)                      { t, mid, top, log } every 3 minutes for 12 hours
     at(c, hours)                  { mid, top, log, mult, zone, place } at one moment
     zoneHours(c, hours)           how long the middle has been between 40 and 140 F
     says(c, hours)                the plain sentence under the picture
     generate(r, type), check(p, answer)      Test yourself. TYPES */
(function(G){
  'use strict';
  var M = G.NtrMath;
  if(!M) return;
  var ZLO = 4.44, ZHI = 60, START = 85, N0 = 100, STEPS = 40, DT = 3 / 60; // the zone in C (40 and 140 F), soup off the stove, cells per gram, nodes, sample step in hours
  var P = { b: 0.03901, Tmin: 12.20, c: 0.0947, Tmax: 54.47, pHmin: 4.76, pHs: 6.25, awmin: 0.9755, NO2: 191, a0: 0.01, cap: 9 };
  var FOOD = { pH: 6.5, aw: 0.995 }; // an invented chicken and rice soup with about 1% salt
  function f(cC){ return cC * 9 / 5 + 32; }                                   // C to F
  function num(x, d){ var s = +(+x).toFixed(d == null ? 0 : d), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function big(x){ return x >= 1e6 ? num(x / 1e6, x < 1e7 ? 1 : 0) + ' million' : num(Math.round(x)); }
  function cap1(t){ return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---- where a pot can stand: air temperature and how fast heat leaves its surface */
  var PLACES = {
    counter: { id: 'counter', name: 'the counter', air: 22, h: 8 },
    fridge: { id: 'fridge', name: 'the fridge', air: 4, h: 12 },
    ice: { id: 'ice', name: 'an ice bath', air: 1, h: 150 },
    picnic: { id: 'picnic', name: 'a picnic table', air: 35, h: 8 }
  };
  var VESSELS = { pot: { id: 'pot', name: 'one deep pot', d: 0.20, r: 0.12 }, pans: { id: 'pans', name: 'four shallow pans', d: 0.05, r: 0.14 } };
  /* ---- the five presets. `plan` is where the pot stands, hour by hour: [[from, place], ...] */
  var CASES = [
    { id: 'pot-counter', tab: 'Deep pot, counter', short: 'Pot, counter', v: 'pot', plan: [[0, 'counter']] },
    { id: 'pot-fridge', tab: 'Deep pot, fridge', short: 'Pot, fridge', v: 'pot', plan: [[0, 'fridge']] },
    { id: 'pans-fridge', tab: 'Shallow pans, fridge', short: 'Pans, fridge', v: 'pans', plan: [[0, 'fridge']] },
    { id: 'picnic', tab: 'Picnic at 95 °F', short: 'Picnic', v: 'pans', plan: [[0, 'picnic']] },
    { id: 'in-out', tab: 'Out, in, out again', short: 'Out, in, out', v: 'pot', plan: [[0, 'counter'], [1.5, 'fridge'], [6, 'counter']] }
  ];
  function byId(id){ for(var i = 0; i < CASES.length; i++) if(CASES[i].id === id) return CASES[i]; return CASES[0]; }
  function placeAt(c, t){ var p = c.plan[0][1]; c.plan.forEach(function(q){ if(t >= q[0] - 1e-9) p = q[1]; }); return PLACES[p]; }

  /* ---- growth rate, ln per hour (ComBase Perfringens Predictor, equation 1) */
  function mu(T){
    if(T <= P.Tmin || T >= P.Tmax) return 0;
    var ph = Math.min(FOOD.pH, P.pHs), aw = FOOD.aw;
    return P.b * Math.pow(T - P.Tmin, 2) * (1 - Math.exp(P.c * (T - P.Tmax))) * (aw - P.awmin) * (2 - aw - P.awmin) * (ph - P.pHmin) * P.NO2;
  }
  function doubling(T){ var m = mu(T); return m > 0 ? Math.LN2 / m : Infinity; }   // hours for one doubling at a steady temperature

  /* ---- the cooling curve and the count along it, cached per preset */
  var CACHE = {}, ALPHA = 1.4e-7, KCOND = 0.60, NR = 14, NZ = 14;
  /* The food stands still, so heat leaves only by conduction. The vessel is a cylinder of food, radius r and depth d, and the
     temperature is solved on a grid of (radius, depth) with the middle of the floor at 0,0: every outer face gives heat to the
     air, the floor of the vessel gives up a third as much (it stands on a shelf or a counter), and nothing crosses the axis.
     The field is kept at every sample, so the picture can show the warm middle shrink. */
  function fieldOf(c){
    if(CACHE[c.id]) return CACHE[c.id];
    var V = VESSELS[c.v], dr = V.r / NR, dz = V.d / NZ, W = NZ + 1, n = (NR + 1) * W, hours = 12;
    var dt = Math.min(0.4 / ALPHA / (1 / (dr * dr) + 1 / (dz * dz)), 15);     // well inside the stable step, and checked against a far finer one
    var F32 = typeof Float64Array === 'function' ? Float64Array : Array, T = new F32(n), T2 = new F32(n), i, j, k, t = 0, ln = 0, q = P.a0 / (1 - P.a0), cap = P.cap * Math.LN10, mid = Math.round(NZ / 2);
    var out = { t: [], mid: [], top: [], log: [], F: [], nr: NR, nz: NZ }, ar = ALPHA * dt / (dr * dr), az = ALPHA * dt / (dz * dz), next = 0;
    for(k = 0; k < n; k++) T[k] = START;
    for(;;){
      if(t >= next - 1e-9){
        var snap = new F32(n); for(k = 0; k < n; k++) snap[k] = T[k];
        out.t.push(+t.toFixed(4)); out.mid.push(T[mid]); out.top.push(T[NZ]); out.log.push(ln / Math.LN10); out.F.push(snap);
        next += DT; if(out.t.length > hours / DT) break;
      }
      var pl = placeAt(c, t), air = pl.air, br = pl.h * dr / KCOND, bz = pl.h * dz / KCOND, bf = pl.h / 3 * dz / KCOND;
      for(i = 0; i <= NR; i++) for(j = 0; j <= NZ; j++){
        k = i * W + j; var v = T[k];
        // the neighbours, with the mirror of the far side where a face is a boundary and the air through the surface cells
        var rp = i === NR ? v - 2 * br * (v - air) : T[k + W], rm = i === 0 ? T[W + j] : T[k - W];
        var zp = j === NZ ? v - 2 * bz * (v - air) : T[k + 1], zm = j === 0 ? v - 2 * bf * (v - air) : T[k - 1];
        T2[k] = v + ar * (rp - 2 * v + rm) + az * (zp - 2 * v + zm) + (i === 0 ? 2 * ar * (T[W + j] - v) : ar * (rp - rm) / (2 * i));
      }
      var tmp = T; T = T2; T2 = tmp; t += dt / 3600;
      var m = mu(T[mid]); ln += m * (q / (1 + q)) * (1 - Math.exp(ln - cap)) * dt / 3600; q += m * q * dt / 3600;
    }
    return (CACHE[c.id] = out);
  }
  function curve(c){ return fieldOf(c); }
  // the temperature field at one moment, as a function of (part of the radius, part of the depth)
  function field(c, hours){
    var o = fieldOf(c), x = Math.max(0, Math.min(o.t.length - 1, hours / DT)), i = Math.floor(x), j = Math.min(o.t.length - 1, i + 1), u = x - i, A = o.F[i], B = o.F[j];
    return function(fr, fz){
      var a = Math.max(0, Math.min(NR, fr * NR)), b = Math.max(0, Math.min(NZ, fz * NZ)), a0 = Math.floor(a), b0 = Math.floor(b), ua = a - a0, ub = b - b0;
      function g(L){ var p = function(x1, y1){ return L[Math.min(NR, x1) * (NZ + 1) + Math.min(NZ, y1)]; }; return p(a0, b0) * (1 - ua) * (1 - ub) + p(a0 + 1, b0) * ua * (1 - ub) + p(a0, b0 + 1) * (1 - ua) * ub + p(a0 + 1, b0 + 1) * ua * ub; }
      return g(A) + (g(B) - g(A)) * u;
    };
  }
  function at(c, hours){
    var o = curve(c), x = Math.max(0, Math.min(o.t.length - 1, hours / DT)), i = Math.floor(x), j = Math.min(o.t.length - 1, i + 1), u = x - i;
    var mid = o.mid[i] + (o.mid[j] - o.mid[i]) * u, log = o.log[i] + (o.log[j] - o.log[i]) * u;
    return { mid: mid, top: o.top[i] + (o.top[j] - o.top[i]) * u, log: log, mult: Math.pow(10, log), n: N0 * Math.pow(10, log), zone: zoneHours(c, hours), place: placeAt(c, hours), inZone: mid > ZLO && mid < ZHI };
  }
  function zoneHours(c, hours){ var o = curve(c), s = 0, i; for(i = 1; i < o.t.length && o.t[i] <= hours + 1e-9; i++) if(o.mid[i] > ZLO && o.mid[i] < ZHI) s += DT; return s; }
  function reaches(c, degC){ var o = curve(c), i; for(i = 0; i < o.t.length; i++) if(o.mid[i] <= degC) return o.t[i]; return null; } // when the middle first falls to a temperature

  /* ---- the sentence under the picture. It never says that food is safe or unsafe to eat */
  function clock(t){ var h = Math.floor(t), m = Math.round((t - h) * 60); if(m === 60){ h++; m = 0; } return h + ' h ' + (m < 10 ? '0' : '') + m; }
  function says(c, t){
    var o = at(c, t), p = o.place, mid = Math.round(f(o.mid)), v = VESSELS[c.v], one = v.id === 'pot' ? 'The middle of the pot' : 'The middle of a pan';
    var where = 'After ' + clock(t) + ' ' + (p.id === 'fridge' ? 'in the fridge' : p.id === 'ice' ? 'in the ice bath' : p.id === 'picnic' ? 'on the picnic table' : 'on the counter') + ', ';
    var temp = one.toLowerCase() + ' is at [[hot|' + mid + ' °F]]' + (o.inZone ? ', inside the 40 to 140 °F zone' : mid <= 40 ? ', below the zone' : ', above the zone');
    var cells = o.log < 0.005 ? 'The count has hardly moved.' : 'The count is [[germ|' + (o.mult < 10 ? o.mult.toFixed(1) : big(Math.round(o.mult))) + ' times]] what it was when the pot came off the stove.';
    var zone = o.zone >= 0.02 ? ' So far it has spent [[hot|' + clock(o.zone) + ']] in the zone.' : '';
    return cap1(where) + temp + '. ' + cells + zone;
  }

  /* ================================================================ Test yourself */
  var T0 = 'food-handling', T1 = 'foodborne-illness';
  var TYPES = [
    { value: 'double', label: 'Count after doublings' },
    { value: 'steps', label: 'How many doublings' },
    { value: 'zone', label: 'Hours in the zone' },
    { value: 'rule', label: 'Was the rule kept' },
    { value: 'slow', label: 'What cools last' },
    { value: 'reheat', label: 'What heat does' }
  ];
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function slips(key, tol, L){ return L.filter(function(m){ return isFinite(m.value) && m.value > 0 && Math.abs(m.value - key) > 2.01 * tol; }); }
  var DISH = ['chicken and rice soup', 'lentil stew', 'turkey gravy', 'bean chili', 'pork fried rice', 'potato salad', 'macaroni and cheese', 'beef stew'];
  var NAME = ['Avery', 'Noor', 'Tomas', 'Priya', 'Luis', 'Mei', 'Omar', 'Hana', 'Ida', 'Samir'];
  function who(r){ return { dish: r.pick(DISH), who: r.pick(NAME) }; }

  var GEN = {
    // one bacterium that doubles every so many minutes: the arithmetic of the chapter
    double: function(r){
      var w = who(r), dm = r.pick([15, 20, 20, 25, 30, 45]), hrs = r.pick([1, 1.5, 2, 2.5, 3, 4]), n0 = r.pick([10, 50, 100, 100, 200, 500]);
      var k = Math.round(hrs * 60 / dm), key = n0 * Math.pow(2, k), tol = 0.5;
      return { type: 'double', topic: T0, practice: '2', level: 'apply', diff: k > 8 ? 3 : 2, w: w, dm: dm, hrs: hrs, n0: n0, k: k, key: key, tol: tol, unit: 'cells', lab: 'Cells in that gram',
        text: 'A gram of ' + w.who + '\'s ' + w.dish + ' holds ' + num(n0) + ' bacteria. It stands in a warm room where they double every ' + dm + ' minutes. How many are in that gram after ' + (hrs === 1 ? '1 hour' : num(hrs, hrs % 1 ? 1 : 0) + ' hours') + '?',
        todo: 'An invented count. Take it that every one of them divides on time.',
        slips: slips(key, tol, [{ value: n0 * k * 2, why: 'You multiplied by the number of doublings. Each doubling multiplies by 2 again, so it is 2 to the power of ' + k + '.' }, { value: n0 * k, why: 'That is the count times the number of doublings. Doubling ' + k + ' times multiplies by 2 ' + k + ' times over.' }, { value: Math.pow(2, k), why: 'That is how many times the count grows. Now put the ' + num(n0) + ' you started with back in.' }, { value: n0 * Math.pow(2, k - 1), why: 'One doubling short. In ' + (hrs === 1 ? '1 hour' : num(hrs, hrs % 1 ? 1 : 0) + ' hours') + ' there are ' + k + ' of them.' }, { value: n0 * Math.pow(2, Math.round(hrs)), why: 'You counted one doubling an hour. Here one takes ' + dm + ' minutes.' }]),
        hints: ['First count the doublings: ' + (hrs === 1 ? '60' : num(hrs * 60)) + ' minutes ÷ ' + dm + ' minutes.', 'That is ' + k + ' doublings, so the count is multiplied by 2 to the power of ' + k + ' (' + num(Math.pow(2, k)) + ').'],
        solution: ['Doublings: ' + num(hrs * 60) + ' ÷ ' + dm + ' = ' + k + '.', 'Growth: 2 to the power of ' + k + ' = ' + num(Math.pow(2, k)) + ' times.', num(n0) + ' × ' + num(Math.pow(2, k)) + ' = ' + num(key) + ' in that gram.'] };
    },
    // back the other way: two counts, how many doublings and how long
    steps: function(r){
      var w = who(r), n0 = r.pick([5, 10, 20, 50, 100]), k = r.int(4, 13), dm = r.pick([15, 20, 25, 30]), ask = r.pick(['k', 'k', 'time']), n1 = n0 * Math.pow(2, k), key = ask === 'k' ? k : k * dm / 60, tol = ask === 'k' ? 0.01 : 0.011;
      return { type: 'steps', topic: T0, practice: '2', level: 'apply', diff: 3, w: w, n0: n0, n1: n1, k: k, dm: dm, ask: ask, key: key, tol: tol, unit: ask === 'k' ? 'doublings' : 'hours', lab: ask === 'k' ? 'Doublings' : 'Hours in the warm',
        text: 'A gram of ' + w.dish + ' went from ' + num(n0) + ' bacteria to ' + num(n1) + '. They double every ' + dm + ' minutes. ' + (ask === 'k' ? 'How many doublings is that?' : 'How long did the food stand warm?'),
        todo: 'Invented counts.' + (ask === 'time' ? ' Hours, to two decimals if you need them.' : ''),
        slips: slips(key, tol, [{ value: n1 / n0, why: 'That is how many times it grew. Ask how many doublings make that: 2 to what power?' }, { value: ask === 'k' ? k * dm : k / 60, why: 'Watch the units: a doubling is ' + dm + ' minutes, and the answer wants ' + (ask === 'k' ? 'a count of doublings' : 'hours') + '.' }, { value: ask === 'time' ? k * dm : NaN, why: 'Those are minutes. The answer wants hours.' }, { value: k - 1, why: 'One doubling short. Count the one that takes it to ' + num(n1) + ' too.' }]),
        hints: ['First: how many times as many? ' + num(n1) + ' ÷ ' + num(n0) + ' = ' + num(n1 / n0) + '.', 'Then halve ' + num(n1 / n0) + ' until you reach 1, and count the steps: ' + k + '.' + (ask === 'time' ? ' Each one is ' + dm + ' minutes.' : '')],
        solution: ['Growth: ' + num(n1) + ' ÷ ' + num(n0) + ' = ' + num(n1 / n0) + ' times.', num(n1 / n0) + ' is 2 to the power of ' + k + ', so ' + k + ' doublings.'].concat(ask === 'time' ? [k + ' × ' + dm + ' minutes = ' + num(k * dm) + ' minutes, or ' + num(key, 2) + ' hours.'] : []) };
    },
    // the hours add up: a food's evening, written out
    zone: function(r){
      var w = who(r), a = r.int(20, 70), b = r.int(30, 90), c = r.int(15, 60), has3 = r() < 0.5, key = (a + b + (has3 ? c : 0)) / 60, tol = 0.011;
      var legs = [['Cooked at 6:00 pm, then left on the counter', a], ['Carried to a friend in a warm car', b]]; if(has3) legs.push(['Out on the table again after the fridge', c]);
      return { type: 'zone', topic: T0, practice: '2', level: 'apply', diff: 2, w: w, legs: legs, key: key, tol: tol, unit: 'hours', lab: 'Hours in the zone',
        text: w.who + ' made ' + w.dish + '. It was in the 40 to 140 °F zone ' + legs.map(function(l, i){ return (i ? i === legs.length - 1 ? 'and ' : '' : '') + l[1] + ' minutes (' + l[0].charAt(0).toLowerCase() + l[0].slice(1) + ')'; }).join(', ') + '. Between those times it was in the fridge. How many hours has it spent in the zone in all?',
        todo: 'Invented times. Hours, to two decimals if you need them.',
        slips: slips(key, tol, [{ value: a + b + (has3 ? c : 0), why: 'Those are the minutes. The answer wants hours.' }, { value: Math.max(a, b, has3 ? c : 0) / 60, why: 'Only the longest stretch. The USDA rule adds the stretches up.' }, { value: (a + b + (has3 ? c : 0)) / 60 / legs.length, why: 'That is the average stretch. Add them instead.' }]),
        hints: ['The time in the zone adds up over the whole life of the food. Time in the fridge does not count.', 'Add the minutes: ' + legs.map(function(l){ return l[1]; }).join(' + ') + ' = ' + (a + b + (has3 ? c : 0)) + '.'],
        solution: ['Add the warm stretches: ' + legs.map(function(l){ return l[1]; }).join(' + ') + ' = ' + num(a + b + (has3 ? c : 0)) + ' minutes.', num(a + b + (has3 ? c : 0)) + ' ÷ 60 = ' + num(key, 2) + ' hours.', 'The USDA two hour rule is about this total, not about one stretch.'] };
    },
    // was the rule kept: two hours, or one above 90 F
    rule: function(r){
      var w = who(r), hot = r() < 0.4, lim = hot ? 60 : 120, tot = r.int(30, 220), kind = tot < lim - 10 ? 'in' : tot > lim + 10 ? 'out' : (tot = lim - 20, 'in');
      var legs = [r.int(15, Math.max(16, Math.floor(tot * 0.6)))]; legs.push(tot - legs[0]);
      var key = kind === 'in' ? 'in' : 'out';
      return { type: 'rule', topic: T0, practice: '6', level: 'analyze', diff: 2, w: w, hot: hot, tot: tot, lim: lim, answer: key, key: key,
        text: w.who + ' served ' + w.dish + ' ' + (hot ? 'at an outdoor party. The thermometer on the porch read 95 °F all afternoon. ' : 'at home, in a 72 °F kitchen. ') + 'The dish stood out ' + legs[0] + ' minutes before the meal and ' + legs[1] + ' minutes after it, and was in the fridge the rest of the time. Does this keep the USDA rule?',
        todo: 'Invented times. The rule is about the time out of the fridge, nothing else.',
        options: opts(r, [['in', 'Yes: the total out of the fridge is inside the limit'], ['out', 'No: the total out of the fridge is over the limit'], ['one', 'Yes: each stretch on its own is under the limit'], ['need', 'You cannot tell without the temperature of the food']]),
        whys: { in: key === 'in' ? '' : 'Add them: ' + legs[0] + ' + ' + legs[1] + ' = ' + tot + ' minutes, over the ' + lim + ' the rule allows here.', out: key === 'out' ? '' : 'Add them: ' + legs[0] + ' + ' + legs[1] + ' = ' + tot + ' minutes, inside the ' + lim + ' the rule allows here.', one: 'The rule is about the total. The stretches add up: ' + legs[0] + ' + ' + legs[1] + ' = ' + tot + ' minutes.', need: 'The rule is written in hours out of the fridge' + (hot ? ', and the air was above 90 °F, so the limit is one hour.' : ', not in degrees of the food.') },
        hints: ['Add the stretches, then compare with the limit.', hot ? 'Above 90 °F the USDA limit is 1 hour, not 2.' : 'The limit is 2 hours in a normal room.'],
        solution: ['Total out of the fridge: ' + legs[0] + ' + ' + legs[1] + ' = ' + tot + ' minutes.', 'The limit here is ' + lim + ' minutes' + (hot ? ', because the air is above 90 °F.' : '.'), tot + ' is ' + (key === 'in' ? 'under' : 'over') + ' it, so the rule was ' + (key === 'in' ? 'kept' : 'broken') + '. The rule is a rule, not a reading of what is in the food.'] };
    },
    // depth, place and what cools last
    slow: function(r){
      var k = r.pick(['deep', 'deep', 'where', 'part', 'twice']), a, b, key, text, O;
      var w = who(r);
      if(k === 'deep'){ text = w.who + ' has two batches of ' + w.dish + ', the same amount in all. One is in a pot 8 inches deep, the other spread in pans 2 inches deep. Both go in the fridge. Which middle passes 70 °F first, and roughly how much sooner?'; key = 'pans';
        O = [['pans', 'The pans, many times sooner'], ['pans-bit', 'The pans, a few minutes sooner'], ['pot', 'The pot, because it holds the heat better'], ['same', 'Both at about the same time']];
      } else if(k === 'where'){ text = 'A pot of ' + w.dish + ' can go on the counter at 72 °F, into the fridge at 40 °F, or into a sink of ice water at 34 °F. In which one does the middle leave the 40 to 140 °F zone soonest?'; key = 'ice';
        O = [['ice', 'The ice water'], ['fridge', 'The fridge'], ['counter', 'The counter'], ['same', 'The same in all three: it is the depth that counts']];
      } else if(k === 'part'){ text = 'A deep pot of ' + w.dish + ' stands in the fridge. Which part of the food is still warmest an hour later?'; key = 'mid';
        O = [['mid', 'The middle, farthest from every surface'], ['top', 'The top, where the steam leaves'], ['edge', 'The edge, against the wall of the pot'], ['even', 'All of it, since the food has one temperature']];
      } else { text = 'In a pot, heat has to travel out of the middle. If the food is twice as deep, the time to cool is about'; key = 'four';
        O = [['four', 'four times as long'], ['two', 'twice as long'], ['same', 'the same'], ['half', 'half as long']];
      }
      return { type: 'slow', topic: T0, practice: '6', level: 'analyze', diff: k === 'twice' ? 3 : 2, w: w, kind: k, answer: key, key: key, text: text, todo: 'Think about how far the heat has to travel, and how fast it leaves the surface.',
        options: opts(r, O),
        whys: { pans: k === 'deep' ? 'The pans are four times shallower, and the time grows with the depth squared, so it is far more than a few minutes.' : 'Ice water takes heat off the surface much faster than air does.', 'pans-bit': 'Four times shallower is about sixteen times faster, not a few minutes.', pot: 'A deep pot has the longest way out for the heat in its middle.', same: k === 'deep' ? 'Depth decides it: the two cool at very different speeds.' : k === 'where' ? 'The surroundings matter too: ice water carries heat away far faster than air.' : 'Four times, not the same: the distance the heat must travel is squared.', fridge: 'Colder than a counter, but air carries heat away slowly.', counter: 'The warmest surroundings of the three, so the slowest.', mid: 'The middle is farthest from every cooled surface.', top: 'The surface is where heat leaves, so it cools first.', edge: 'The edge touches the cold wall of the pot, so it cools early.', even: 'Food is a poor conductor. While it cools, the middle lags well behind the edge.', four: 'Twice as deep is about four times as long.', two: 'Not twice: the time grows with the depth squared.', half: 'Deeper is slower, not faster.' },
        hints: ['Heat leaves at the surface and has to travel there from the middle.', 'In conduction the time grows with the square of the distance, and it also depends on how fast the surface gives heat up.'],
        solution: [k === 'part' ? 'Heat leaves through the surfaces, so the middle is last.' : k === 'twice' ? 'Doubling the depth doubles the distance; the time grows with the distance squared, so about four times.' : k === 'where' ? 'Still air takes heat off a surface slowly; stirred ice water takes it tens of times faster.' : 'Pans 2 inches deep against a pot 8 inches deep: four times shallower, and the time grows with the depth squared.', 'That is why the USDA asks for shallow containers, and why a big pot in the fridge can stay warm inside for hours.'] };
    },
    // heat, germs and a toxin that stays
    reheat: function(r){
      var w = who(r), k = r.pick(['toxin', 'toxin', 'spore', 'living', 'smell']), key, text, O;
      if(k === 'toxin'){ text = w.who + '\'s ' + w.dish + ' was handled by hand and stood out all afternoon, long enough for Staphylococcus aureus to grow and leave its toxin. What does bringing it to 165 °F do?'; key = 'kills-not-toxin';
      } else if(k === 'spore'){ text = 'Cooked rice was left in a closed pot on the counter overnight. Bacillus cereus spores can live through boiling. What does boiling the rice again do to them?'; key = 'spores';
      } else if(k === 'living'){ text = 'A tray of ' + w.dish + ' spent an hour in the zone. Only living bacteria are in it, no toxin yet. What does reheating to 165 °F do?'; key = 'living';
      } else { text = w.who + '\'s ' + w.dish + ' looks and smells exactly as it did yesterday. What does that tell you about the germs that cause illness?'; key = 'nothing'; }
      O = { 'kills-not-toxin': [['kills-not-toxin', 'It kills the bacteria, and the toxin they left stays'], ['all', 'It destroys the bacteria and the toxin with them'], ['toxin-only', 'It leaves the bacteria and destroys the toxin'], ['nothing2', 'It changes nothing at all']],
        spores: [['spores', 'Heat can wake spores instead of killing them, and they grow again as it cools'], ['all', 'Boiling kills every spore'], ['toxin-only', 'Boiling turns the spores into toxin'], ['nothing2', 'Spores cannot survive cooking in the first place']],
        living: [['living', 'It kills the bacteria that are there now'], ['all', 'It makes the hours in the zone count for nothing'], ['nothing2', 'It does nothing to living bacteria'], ['toxin-only', 'It works only on toxins']],
        nothing: [['nothing', 'Nothing: the germs that make people ill often leave no smell or taste'], ['all', 'That the food never entered the zone'], ['living', 'That any bacteria are dead'], ['nothing2', 'That only spoilage germs are left']] }[key];
      return { type: 'reheat', topic: T1, practice: '6', level: 'analyze', diff: 2, w: w, kind: k, answer: key, key: key, text: text, todo: 'Invented kitchens. This is about what heat does to germs, not about whether a food should be eaten.',
        options: opts(r, O),
        whys: { 'kills-not-toxin': k === 'toxin' ? '' : 'The toxin of Staphylococcus aureus is the heat stable one; that is a different case from this.', all: 'Heat has limits: a heat stable toxin and a spore both live through it.', 'toxin-only': 'The other way round: heat works on living cells, and a heat stable toxin stays.', nothing2: 'Reheating does kill living bacteria. What it cannot do is remove a toxin.', spores: k === 'spore' ? '' : 'Spores matter in rice and stews, but this case is about a toxin that is already made.', living: k === 'living' ? '' : (k === 'nothing' ? 'Look and smell say nothing about living or dead.' : 'Here a toxin was already left behind, and that part heat does not undo.'), nothing: k === 'nothing' ? '' : 'Smell is not the point of this case.' },
        hints: [k === 'nothing' ? 'Germs that spoil food and germs that make people ill are not the same ones.' : 'Heat acts on living cells. Ask what else is in the food besides living cells.', k === 'toxin' ? 'The Staphylococcus aureus toxin is heat stable.' : k === 'spore' ? 'A spore is a sleeping form with a tough coat.' : k === 'living' ? 'With no toxin made, the heat has only cells to deal with.' : 'Dangerous food can smell fine.'],
        solution: [{ 'kills-not-toxin': 'Reheating kills Staphylococcus aureus. Its toxin is heat stable and stays in the food.', spores: 'Spores live through boiling, and the heat can set them off; as the food cools they grow again. That is why cooked rice and stews do not belong on the counter.', living: 'Reheating to 165 °F kills the living bacteria in the food.', nothing: 'Spoilage germs make smells. The germs that cause foodborne illness often leave the food looking and smelling normal.' }[key], 'What to do with a food is the USDA\'s rule, not a reading of the picture: when in doubt, throw it out.'] };
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function readNum(s){
    s = String(s == null ? '' : s).trim(); if(!s) return null; s = s.replace(/−|–/g, '-').replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
    var m = /^(?:about|=|~|≈|×|x)?\s*(-?(?:\d+\.?\d*|\.\d+))\s*(?:hours?|h|hrs?|minutes?|min|cells?|bacteria|doublings?|times|germs?)?\.?$/i.exec(s);
    return m ? +m[1] : NaN;
  }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one. Read the case again.'] }; }
    var v = readNum(a); if(v == null) return { blank: true, why: ['Type a number first.'] };
    if(!isFinite(v)) return { blank: true, why: ['That is not a number this box can read. Digits only, please.'] };
    if(Math.abs(v - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(v - p.slips[i].value) <= Math.max(p.tol, Math.abs(p.slips[i].value) * 1e-9)) return { ok: false, why: [p.slips[i].why] };
    if(p.key > 0 && Math.abs(v - p.key) <= p.key * 0.03) return { ok: false, why: ['Close. Keep every digit until the last step, then round.'] };
    return { ok: false, why: [v > p.key ? 'Too large. Work through the steps once more.' : 'Too small. Work through the steps once more.'] };
  }

  M.register('dangerZoneLab', { CASES: CASES, PLACES: PLACES, VESSELS: VESSELS, TYPES: TYPES, START: START, N0: N0, ZLO: ZLO, ZHI: ZHI, DT: DT,
    byId: byId, placeAt: placeAt, curve: curve, field: field, at: at, zoneHours: zoneHours, reaches: reaches, mu: mu, doubling: doubling, says: says, clock: clock, f: f, num: num, big: big,
    generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
