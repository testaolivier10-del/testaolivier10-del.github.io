/* Air pollution model: ApEnvMath.airPollution (docs/apenv-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T3, docs/apenv-briefs/t3.md): no
   other tool edits this file, and this tool edits no shared file. Pure
   functions, no DOM, so the validator (scripts/lib/apenv-tool-checks/air-pollution.mjs)
   and the test (scripts/test/apenv-tool-air-pollution.test.mjs) run exactly this code.

   Loaded on environmental-science/tools/air-pollution.html after env-expr.js
   (ApEnvExpr), env-calc.js (ApEnvCalc), env-grade.js (ApEnvGrade) and
   tools/env-tool-math.js (M.rng, M.cell, M.unitCell, M.setupCell), and before
   environmental-science/assets/tools/air-pollution.js.

   smogDay(o) -> { hours, NO, NO2, O3, VOC, peaks } a one-box model of a
     city's air over a day, run for four days so the last is a steady day:
       traffic emits NO (most), a little NO2, and VOCs, with rush hours at
         7:30 and 17:30
       sunlight splits NO2:           NO2 + light -> NO + O    O + O2 -> O3
       ozone is used up by NO:        NO + O3 -> NO2 + O2      (titration)
       VOC radicals turn NO into NO2 without using ozone, building through
         the morning's sunlight; that is what lets ozone pile up
       dilution by the mixed layer, deep on a sunny afternoon, shallow at
         night; a thermal inversion caps it (o.inversion)
     So NO peaks with the morning rush, NO2 an hour or two later, ozone in
     the early afternoon, and ozone falls at night (no sunlight, NO eats
     it). The rate constants are fitted so the timing matches the textbook
     curve (and the observed pattern, e.g. EPA's Los Angeles profiles);
     concentrations are illustrative, in ppb.
   inversionProfile(on) -> the temperature with height: normally cooler
     with height; in an inversion a warm layer sits over cool air.
   rainPH(f) -> rain pH for f, the share of a 1970s-scale SO2 and NOx load
     (0 to 1): clean rain about 5.6 (CO2 makes carbonic acid), acid rain
     below that (EPA). lakePH(rain, limestone): illustrative buffering.
   Every number a drill shows comes from ApEnvCalc (M.Calc()), never typed.
   Drills
     generate(rng, context, type) -> { ctx, topic, type, text, steps, solution, given }
     types: smog (read the day's curves), inversion, ph (times more acidic),
            reduce (match the fix to the pollutant), pct (percent change in
            emissions) */
(function(G){
  'use strict';
  var M = G.ApEnvMath;
  if(!M) return;
  function C(){ return M.Calc(); }
  function ev(fn, args){ return C().evaluate({ fn: fn, args: args }); }

  /* ------------------------------------------------------- smog model */
  var K = { j: 17.58, kt: 1.12, kr: 0.266, ks: 0.92, eNO: 46.6, eNO2: 1.82, lN: 0.0375, bg: 28, dep: 0.02, eV: 58.4, lV: 0.0083, rd: 0.106 };
  function gauss(t, m, s){ var z = (t - m) / s; return Math.exp(-0.5 * z * z); }
  function sunAt(h){ return h > 6 && h < 19 ? Math.sin(Math.PI * (h - 6) / 13) : 0; }
  function trafficAt(h){ return 0.04 + gauss(h, 7.5, 1.0) + 0.6 * gauss(h, 17.5, 1.3) + 0.35 * gauss(h, 12.5, 2.5); }
  function mixAt(h){ return 0.15 + (h > 8 && h < 20 ? 0.6 * Math.sin(Math.PI * (h - 8) / 12) : 0); }
  var cache = {};
  function smogDay(o){
    o = o || {};
    var cars = o.cars == null ? 1 : o.cars, sun = o.cloudy ? 0.3 : (o.sun == null ? 1 : o.sun), inv = !!o.inversion;
    var key = [cars, sun, inv].join('|');
    if(cache[key]) return cache[key];
    var NO = 5, NO2 = 10, O3 = 20, V = 50, R = 0, dt = 0.002, per = 24 / dt, out = { hours: [], NO: [], NO2: [], O3: [], VOC: [] };
    for(var k = 0; k < 4 * per; k++){
      var h = (k * dt) % 24, J = sunAt(h) * sun, E = cars * trafficAt(h), mix = mixAt(h) * (inv ? 0.3 : 1);
      var jN = K.j * J * NO2, tit = K.kt * NO * O3;
      R += (K.kr * J * V - K.rd * R) * dt;
      var conv = R * NO / (NO + K.ks);
      var dNO = K.eNO * E + jN - tit - conv - mix * NO;
      var dNO2 = K.eNO2 * E - jN + tit + conv - K.lN * J * NO2 - mix * NO2;
      // surface uptake of ozone acts on a thinner layer when mixing is shallow
      var dO3 = jN - tit - mix * (O3 - K.bg) - K.dep * (0.75 / mix) * O3;
      var dV = K.eV * E + 3 - K.lV * R * V - mix * V;
      NO += dNO * dt; NO2 += dNO2 * dt; O3 += dO3 * dt; V += dV * dt;
      if(k >= 3 * per && (k - 3 * per) % 50 === 0){
        out.hours.push(M.round((k - 3 * per) * dt, 2)); out.NO.push(Math.max(0, NO)); out.NO2.push(Math.max(0, NO2)); out.O3.push(Math.max(0, O3)); out.VOC.push(Math.max(0, V));
      }
    }
    out.peaks = {};
    ['NO', 'NO2', 'O3', 'VOC'].forEach(function(s){ var i = 0; out[s].forEach(function(v, j){ if(v > out[s][i]) i = j; }); out.peaks[s] = { hour: out.hours[i], value: out[s][i] }; });
    out.at = function(s, h){ var i = Math.max(0, Math.min(out.hours.length - 1, Math.round(h / 0.1))); return out[s][i]; };
    cache[key] = out;
    return out;
  }

  /* --------------------------------------------------- the inversion */
  function inversionProfile(on){
    // [height m, temperature °C]: about −6.5 °C per km normally; with an
    // inversion the air warms from 150 m to 450 m, then cools again.
    var pts = [];
    for(var z = 0; z <= 1200; z += 50){
      var t = on ? (z < 150 ? 8 - 0.0065 * z : z < 450 ? 7 + (z - 150) * 0.02 : 13 - (z - 450) * 0.0065) : 15 - 0.0065 * z;
      pts.push([z, M.round(t, 2)]);
    }
    return { pts: pts, lid: on ? 150 : null, top: on ? 450 : null };
  }

  /* ---------------------------------------------------------- acid rain */
  var PH_CLEAN = 5.6;
  function rainPH(f){ f = Math.max(0, Math.min(1, f)); var h = Math.pow(10, -PH_CLEAN) + 6e-5 * f; return -Math.log(h) / Math.LN10; }
  function lakePH(rain, limestone){ return limestone ? Math.max(rain, Math.min(7.6, 7.6 - (5.6 - rain) * 0.25)) : Math.min(6.8, rain + 0.7); }
  // EPA, "Effects of Acid Rain: Surface Waters": the lowest pH each animal tolerates
  var TOLERANCE = [
    { name: 'Snails', ph: 6.0 }, { name: 'Clams', ph: 6.0 }, { name: 'Bass', ph: 5.5 }, { name: 'Crayfish', ph: 5.5 }, { name: 'Mayfly', ph: 5.5 },
    { name: 'Trout', ph: 5.0 }, { name: 'Salamanders', ph: 5.0 }, { name: 'Perch', ph: 4.5 }, { name: 'Frogs', ph: 4.0 }
  ];

  /* The pollutants, the trap the readers name for each, and the fix. */
  var POLL = {
    NOx: { name: 'nitrogen oxides (NOx)', src: 'engines and power plants', from: 'car engines and power plants (nitrogen and oxygen from the air combine in hot combustion)', fix: 'a catalytic converter in the car’s exhaust (and low-NOx burners at power plants)', acid: true },
    SO2: { name: 'sulfur dioxide (SO₂)', src: 'coal-burning power plants', from: 'burning coal, which contains sulfur', fix: 'a wet scrubber (limestone slurry) in the smokestack, or low-sulfur coal', acid: true },
    PM: { name: 'particulate matter (PM)', src: 'smokestacks, diesel engines and fires', from: 'burning coal and wood, diesel engines, dust', fix: 'an electrostatic precipitator or baghouse filter in the smokestack', acid: false },
    VOC: { name: 'volatile organic compounds (VOCs)', src: 'gasoline, paints and solvents', from: 'gasoline vapor, paints and solvents', fix: 'vapor recovery nozzles at gas pumps, and low-VOC paints', acid: false },
    CO: { name: 'carbon monoxide (CO)', src: 'engines', from: 'incomplete burning of fuel in engines', fix: 'a catalytic converter, which turns CO into CO₂', acid: false },
    Pb: { name: 'lead (Pb)', src: 'car exhaust when gasoline had lead added', from: 'leaded gasoline burned in car engines', fix: 'unleaded gasoline: taking the lead out of the fuel (phased out in the U.S. under the Clean Air Act)', acid: false },
    O3: { name: 'ground-level ozone (O₃)', secondary: true, from: 'sunlight acting on NOx and VOCs', fix: 'cutting its precursors, NOx and VOCs (catalytic converters, vapor recovery)', acid: false },
    H2SO4: { name: 'sulfuric acid in rain', secondary: true, from: 'SO₂ reacting with water in the air', fix: 'scrubbers that remove SO₂ before it leaves the stack', acid: true }
  };

  /* --------------------------------------------------------- the drills */
  function step(key, label, o){ var s = { key: key, label: label, practice: o.practice || '1.B' }; for(var k in o) if(k !== 'practice') s[k] = o[k]; return s; }
  function choice(key, label, opts, practice){ return step(key, label, { kind: 'choice', practice: practice || '1.B', options: opts.map(function(x){ return x[0]; }), why: opts.map(function(x){ return x[1]; }), correct: 0 }); }
  function clock(h){ var hh = Math.floor(h), mm = Math.round((h - hh) * 60); if(mm === 60){ hh++; mm = 0; } var ap = hh >= 12 ? 'p.m.' : 'a.m.', h12 = hh % 12 || 12; return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap; }
  function big(x){ var s = String(x).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return s.join('.'); }

  /* Lean group 3 (docs/tools-v2-apenv-air-pollution-brief.md, "Pool sizes"): every kind is generated, so a student
     gets a new problem every time: the smog day from its own traffic and sunlight with the curves in any order and
     three of seven questions; the inversion from its own temperature table at a real valley city; the pH from its
     own rain or lake numbers with an animal question off EPA's chart; the fix from six pollutants in their own
     scenes; the percent change from real EPA series or invented, labeled ones. Keys come from the model or the
     hand-checked tables here, never typed. */
  function cap1(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function nameOf(k){ return { NO: 'nitric oxide (NO)', NO2: 'nitrogen dioxide (NO₂)', O3: 'ozone (O₃)' }[k]; }
  function hrTxt(h){ return clock(Math.round(h * 2) / 2); }
  var SECONDARY = [['Ozone (O₃): it forms in the air from NOx and VOCs in sunlight', 'A secondary pollutant is made by reactions in the air, not emitted.'], ['Sulfuric acid in rain: it forms in the air from SO₂ and water', 'SO₂ is emitted; the acid forms from it in the air, so the acid is secondary.'], ['Nitric acid in rain: it forms in the air from NOx and water', 'NOx is emitted; the acid forms from it in the air, so the acid is secondary.']];
  var PRIMARY = [['Nitric oxide (NO): it comes straight out of car exhaust', 'Emitted directly, so it is primary.'], ['Carbon monoxide (CO): it comes straight out of engines', 'Emitted directly, so it is primary.'], ['Sulfur dioxide (SO₂): it comes straight out of coal plant smokestacks', 'Emitted directly, so it is primary.'], ['Volatile organic compounds (VOCs): they evaporate from gasoline and paint', 'Emitted directly, so they are primary.']];
  var SMOG_PLACES = ['a city', 'Los Angeles', 'Houston', 'Phoenix', 'Atlanta', 'Denver', 'Sacramento', 'Dallas', 'a city in a valley'];
  function genSmog(r, c){
    var cars = M.round(0.6 + 0.1 * Math.floor(r() * 9), 1), hazy = r() < 0.35, sun = hazy ? 0.8 : 1;
    var day = smogDay({ cars: cars, sun: sun }), order = M.shuffle(r, ['NO', 'NO2', 'O3']), pk = day.peaks;
    var curve = function(k){ return 'Curve ' + (order.indexOf(k) + 1); };
    var where = r.pick(SMOG_PLACES);
    var forms = M.shuffle(r, ['which', 'when', 'first', 'kind', 'night', 'cars', 'cloud']).slice(0, 3);
    // the curve question always comes first: it is what the figure is for
    if(forms.indexOf('which') < 0) forms[0] = 'which';
    forms.sort(function(a, b){ return a === 'which' ? -1 : b === 'which' ? 1 : 0; });
    var ask = r.pick(['O3', 'O3', 'NO', 'NO2']);
    var steps = forms.map(function(f){
      if(f === 'which'){
        var why = { O3: 'Ozone forms from NO₂ only in sunlight and builds up through the morning, so it peaks in the early afternoon, hours after the rush.', NO: 'NO comes straight out of exhaust, so it peaks with the morning rush hour (a primary pollutant).', NO2: 'NO₂ is made in the air as NO is oxidized, so it peaks an hour or so after NO; sunlight then splits it to make ozone.' };
        var opts = [ask].concat(['NO', 'NO2', 'O3'].filter(function(k){ return k !== ask; })).map(function(k){ return [curve(k) + ' (peaks near ' + hrTxt(pk[k].hour) + ')', (k === ask ? '' : 'Not this one: ') + why[k]]; });
        return choice('o3', 'Which curve is ' + nameOf(ask) + '?', opts, '2.B');
      }
      if(f === 'when') return choice('when', 'About when does ozone peak on this day, and why then?', [
        ['Near ' + hrTxt(pk.O3.hour) + ': sunlight has been splitting NO₂ for hours, and VOCs keep NO from using the ozone up', 'Ozone is made in the air, so it lags the morning traffic and peaks after midday.'],
        ['Near ' + hrTxt(pk.NO.hour) + ': that is when the cars put it out', 'Cars put out NO, not ozone; NO peaks then.'],
        ['Near midnight: the air is calm', 'With no sunlight there is nothing to make ozone at night; NO from traffic uses it up.'],
        ['Near 6:00 p.m.: the evening rush adds the most ozone', 'Traffic adds NO, which destroys ozone; and by evening the sun is too low to make much more.']], '2.B');
      if(f === 'first') return choice('first', 'Which pollutant peaks first, and why?', [
        ['NO, because car engines emit it directly during the morning rush hour', 'Hot engines combine nitrogen and oxygen from the air into NO; it is a primary pollutant.'],
        ['Ozone, because the sun rises before the rush hour', 'Ozone needs NO₂ and hours of sunlight; it peaks in the afternoon.'],
        ['NO₂, because sunlight makes it from ozone', 'Sunlight splits NO₂ (making ozone); NO₂ comes from NO, so it peaks after NO.']], '2.B');
      if(f === 'kind'){
        if(r() < 0.5){ var sec = r.pick(SECONDARY); return choice('secondary', 'Which of these is a SECONDARY pollutant?', [sec].concat(M.shuffle(r, PRIMARY).slice(0, 3)), '1.A'); }
        var pri = r.pick(PRIMARY); return choice('secondary', 'Which of these is a PRIMARY pollutant?', [pri].concat(SECONDARY.map(function(x){ return [x[0], 'That one forms in the air, so it is secondary.']; })), '1.A');
      }
      if(f === 'night') return choice('night', 'Why does ozone fall after sunset?', [
        ['No sunlight splits NO₂ to make more, and evening NO from traffic uses ozone up (NO + O₃ → NO₂ + O₂)', 'Without light ozone is only destroyed, not made.'],
        ['Ozone rises into the stratosphere at night', 'Ground-level ozone does not move up into the ozone layer; it reacts away near the ground.'],
        ['Cars stop emitting ozone at night', 'Cars never emit ozone; it is made in the air from what they emit.']], '1.B');
      if(f === 'cars'){
        var lo = smogDay({ cars: M.round(cars * 0.7, 2), sun: sun }).peaks.O3.value;
        return choice('cars', 'The city cuts car exhaust (both NOx and VOCs) by 30%. In this model the afternoon ozone peak', [
          ['Falls, to about ' + Math.round(lo) + ' ppb from ' + Math.round(pk.O3.value) + ': less NO₂ and fewer VOCs make less ozone', 'Cutting the precursors cuts the ozone made from them.'],
          ['Rises: fewer cars means more sunlight reaches the street', 'Cars do not block sunlight; the ozone is made from what they emit.'],
          ['Does not change: ozone is not emitted by cars', 'True that cars do not emit ozone, but they emit the NOx and VOCs it is made from.']], '7.B');
      }
      var dim = smogDay({ cars: cars, sun: 0.3 }).peaks.O3.value;
      return choice('cloud', 'A cloudy day with the same traffic: the ozone peak is', [
        ['Much lower, about ' + Math.round(dim) + ' ppb: less sunlight splits less NO₂', 'Ozone needs sunlight; that is why smog is a sunny, summer problem.'],
        ['Higher: clouds trap the ozone', 'Clouds cut the sunlight that makes ozone; a temperature inversion, not a cloud, is what traps it.'],
        ['The same: ozone comes from cars', 'Cars emit NO and VOCs; sunlight makes the ozone.']], '1.B');
    });
    return { ctx: c.id, topic: c.topic, type: 'smog', text: '<p>The graph shows three pollutants measured in ' + where + ' on a ' + (hazy ? 'hazy' : 'sunny') + ' summer weekday. They are labeled only as curves 1, 2 and 3.</p>', steps: steps,
      solution: ['NO peaks with the morning rush (about ' + hrTxt(pk.NO.hour) + '): it is emitted by engines.', 'NO₂ peaks a little later (about ' + hrTxt(pk.NO2.hour) + ') as NO is oxidized.', 'Ozone peaks in the early afternoon (about ' + hrTxt(pk.O3.hour) + ', ' + Math.round(pk.O3.value) + ' ppb): sunlight splits NO₂ (NO₂ + light → NO + O, then O + O₂ → O₃), and VOCs keep NO from destroying it.', 'Ozone is secondary; NO, VOCs and CO are primary.'],
      given: { cars: cars, sun: sun, order: order, ask: ask, forms: forms, peaks: { NO: pk.NO.hour, NO2: pk.NO2.hour, O3: pk.O3.hour } }, figure: { kind: 'smog', cars: cars, sun: sun, order: order } };
  }

  /* A temperature table over a city: normal (cooling with height) or with a warm layer from base to top. */
  function invTable(r, on){
    var t0 = r.pick(on ? [-6, -4, -2, 0, 2, 4, 6, 8] : [4, 8, 12, 16, 20, 24]), base = on ? r.pick([100, 200, 300, 400]) : null, top = on ? base + r.pick([200, 300, 400]) : null, warm = on ? r.pick([3, 4, 5, 6, 8]) : 0;
    var lapse = 0.0065, pts = [];
    for(var z = 0; z <= 900; z += 50){
      var t = !on ? t0 - lapse * z : z <= base ? t0 - lapse * z : z <= top ? t0 - lapse * base + warm * (z - base) / (top - base) : t0 - lapse * base + warm - lapse * (z - top);
      pts.push([z, M.round(t, 1)]);
    }
    return { pts: pts, base: base, top: top, on: on, t0: t0, warm: warm };
  }
  function genInv(r, c){
    var city = r.pick(c.cities || [{ name: 'Salt Lake City', where: 'in a valley' }]), season = r.pick(['a still winter night', 'a calm, clear night', 'a cold, calm morning']);
    var on = r() < 0.75, P = invTable(r, on), rows = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900];
    var at = function(z){ return P.pts.filter(function(p){ return p[0] === z; })[0][1]; };
    var steps = [];
    if(on){
      // the layer the warming spans, read off the table; the wrong ranges are other 100 m bands of the same table
      var span = P.base + ' m to ' + P.top + ' m', cands = [[0, P.base], [P.top, Math.min(900, P.top + 300)], [0, 900]];
      var opts = [['From ' + span + ': the air gets warmer with height there', 'That is the warm layer: ' + M.fixed(at(P.base), 1).replace('-', '−') + ' °C at ' + P.base + ' m rising to ' + M.fixed(at(P.top), 1).replace('-', '−') + ' °C at ' + P.top + ' m.']].concat(cands.map(function(x){ return ['From ' + x[0] + ' m to ' + x[1] + ' m', 'There the air ' + (x[0] === 0 && x[1] === 900 ? 'both cools and warms; only part of it is the inversion' : 'cools with height, as it normally does') + '.']; }));
      steps.push(choice('layer', 'Read the table: between which heights is the inversion layer?', opts, '5.A'));
    } else steps.push(choice('layer', 'Read the table: is there a thermal inversion over the city?', [
      ['No: the air cools steadily with height all the way up', 'Every 100 m up is about 0.65 °C cooler, the normal lapse rate; warm air near the ground can rise and mix.'],
      ['Yes: the ground is warmer than the air above it', 'That is normal. An inversion is a layer where the air gets WARMER with height.'],
      ['Yes: the air at 900 m is below freezing', 'Cold air high up is normal; an inversion needs warmer air above cooler air.']].filter(function(x, i){ return i < 2 || at(900) < 0; }), '5.A'));
    var more = M.shuffle(r, ['what', 'trap', 'where', 'health']).slice(0, 2);
    more.forEach(function(f){
      if(f === 'what') steps.push(choice('what', 'What is a thermal inversion?', [
        ['A layer of warm air sitting on top of cooler air near the ground', 'Normally air gets cooler with height; in an inversion a warm layer sits above the cool air.'],
        ['A layer of cool air sitting on top of warm air near the ground', 'That is the normal situation, which lets warm polluted air rise and mix.'],
        ['A hole in the ozone layer over the city', 'The ozone layer is in the stratosphere and is a different issue; an inversion is a temperature layer near the ground.'],
        ['Warm air rising quickly from the ground', 'That is normal convection, which clears pollution; an inversion stops it.']], '1.A'));
      if(f === 'trap') steps.push(choice('trap', on ? 'Why does pollution build up under this layer?' : 'If a warm layer formed over the city, why would pollution build up under it?', [
        ['The cool air near the ground is denser than the warm air above it, so it cannot rise and mix: pollutants stay trapped near the ground', 'The warm layer acts as a lid.'],
        ['The warm layer makes new pollutants', 'The inversion makes nothing; it traps what is emitted below it.'],
        ['Cold air speeds up the reactions that make pollutants', 'Cold air slows most reactions; the problem is that the pollutants cannot escape.']], '1.B'));
      if(f === 'where') steps.push(choice('where', 'Why is ' + city.name + ' (' + city.where + ') especially prone to inversions?', [
        [city.why || 'Surrounding mountains block wind, and cold air drains down the slopes and pools in the valley under warmer air', 'Valleys and basins trap cold air on calm, clear nights.'],
        ['It is near the equator', 'Inversions form at many latitudes; local landforms and calm, clear nights matter more.'],
        ['Its people use more air conditioning', 'Air conditioning does not form inversions.']], '2.C'));
      if(f === 'health') steps.push(choice('health', 'Which health effect is most likely during a long inversion?', [
        ['Asthma attacks and other breathing problems from trapped particulates and smog', 'Concentrations of PM, NOx and other pollutants rise the longer the lid stays.'],
        ['Skin cancer from more UV light', 'UV is linked to the stratospheric ozone layer, not an inversion.'],
        ['Hearing loss', 'That is noise pollution.']], '7.A'));
    });
    var tbl = '<table class="ap-tbl"><caption>Air temperature over ' + city.name + ' on ' + season + '</caption><thead><tr><th scope="col">Height</th><th scope="col">Temperature</th></tr></thead><tbody>' + rows.slice().reverse().map(function(z){ return '<tr><td>' + z + ' m</td><td>' + M.fixed(at(z), 1).replace('-', '−') + ' °C</td></tr>'; }).join('') + '</tbody></table>';
    return { ctx: c.id, topic: c.topic, type: 'inversion', text: '<p>' + city.name + ' sits ' + city.where + '. A weather balloon measured the air temperature above it on ' + season + '.</p>' + tbl, steps: steps,
      solution: [on ? 'From ' + P.base + ' m to ' + P.top + ' m the air warms by ' + P.warm + ' °C: that warm layer is the inversion, a lid over the cooler air below.' : 'The air cools about 0.65 °C per 100 m all the way up: no inversion, so warm polluted air can rise and mix.', 'Normally air cools with height, so warm polluted air near the ground rises and mixes away.', 'In an inversion a warm layer sits on top of cooler, denser air, which cannot rise: pollution is trapped below the lid.', 'Valleys and calm, clear nights (the ground cools fast) make inversions more common.'],
      given: { city: city.name, on: on, base: P.base, top: P.top, warm: P.warm, t0: P.t0 }, figure: { kind: 'inversion', pts: P.pts, base: P.base, top: P.top, on: on } };
  }

  function genPH(r, c){
    // Reviewer (tools-b): rain is never cleaner than about 5.6 (CO2 alone makes it that acidic), so rain is
    // compared with 5.0 to 5.6, never 6 to 7; a lake is compared with its own earlier pH.
    var lake = r() < 0.35, a, b, where = r.pick(c.places || ['a lake in the Adirondack Mountains']);
    if(lake){ b = M.round(6.0 + 0.1 * Math.floor(r() * 11), 1); a = M.round(4.4 + 0.1 * Math.floor(r() * 12), 1); if(b - a < 0.8) a = M.round(b - 0.8 - 0.1 * Math.floor(r() * 5), 1); }
    else { a = M.round(3.9 + 0.1 * Math.floor(r() * 12), 1); b = r.pick([5.6, 5.6, 5.5, 5.4, 5.2, 5.0]); if(b - a < 0.5) a = M.round(b - 0.5 - 0.1 * Math.floor(r() * 6), 1); }
    var d = ev('sub', [b, a]), times = ev('pow', [10, d]);
    var text = lake ? '<p>Over 30 years of acid rain, the water of ' + where + ' fell from pH <b>' + b.toFixed(1) + '</b> to pH <b>' + a.toFixed(1) + '</b>.</p>'
      : '<p>Rain falling on ' + where + ' has a pH of <b>' + a.toFixed(1) + '</b>. ' + (b === 5.6 ? 'Normal, unpolluted rain' : 'Rain in a cleaner region') + ' has a pH of <b>' + b.toFixed(1) + '</b>.</p>';
    var setup = '10^(' + b.toFixed(1) + ' - ' + a.toFixed(1) + ')';
    var steps = [
      step('setup', lake ? 'Write the setup for how many times more acidic the lake is now.' : 'Write the setup for how many times more acidic the first rain is.', { kind: 'setup', practice: '6.A', hint: 'Each 1 pH unit is a factor of 10 in hydrogen ion concentration.',
        cell: M.setupCell(setup, { parens: false, mustUse: [b.toFixed(1), a.toFixed(1)], mistakes: [{ expr: b.toFixed(1) + ' - ' + a.toFixed(1), why: 'pH is a log scale: a difference of ' + M.fixed(d, 1) + ' units means 10 raised to ' + M.fixed(d, 1) + ', not ' + M.fixed(d, 1) + ' times.' }, { expr: b.toFixed(1) + ' / ' + a.toFixed(1), why: 'Divide the pH values gives nothing useful. Each pH unit is a factor of 10: raise 10 to the difference.' }] }) }),
      step('times', 'How many times more acidic? (Round to a whole number.)', { kind: 'num', practice: '6.C', d: 0, hint: 'Times = 10 raised to the difference in pH.', cell: M.cell(times, 0.01, [{ value: d, why: 'That is the difference in pH. Each unit is ×10, so the answer is 10 to that power.' }, { value: 10 * d, why: 'Not 10 times the difference: 10 raised to the difference.' }], 0.5) })
    ];
    var x = lake ? a : null, f = r.pick(lake ? ['animal', 'animal', 'buffer'] : ['cause', 'cause', 'buffer']);
    if(f === 'animal'){
      // EPA's chart: the lowest pH each animal tolerates. One animal that still lives at the lake's pH, three that cannot;
      // the lake's pH never sits on a limit (limits are whole and half units, the pH here has a tenths digit off them).
      var ok = TOLERANCE.filter(function(t){ return t.ph < x; }), gone = TOLERANCE.filter(function(t){ return t.ph > x; });
      if(ok.length && gone.length >= 3 && Math.abs(x * 2 - Math.round(x * 2)) > 1e-6){
        var k = r.pick(ok), g3 = M.shuffle(r, gone).slice(0, 3);
        steps.push(choice('animal', 'From the chart of the lowest pH each animal can live in, which of these could still live in the lake at pH ' + x.toFixed(1) + '?', [[k.name, k.name + ' can live down to about pH ' + k.ph.toFixed(1) + '.']].concat(g3.map(function(t){ return [t.name, t.name + ' need at least pH ' + t.ph.toFixed(1) + ', so they die out first.']; })), '5.B'));
      } else f = 'buffer';
    }
    if(f === 'cause') steps.push(choice('cause', 'Which pollutants make rain this acidic?', [
      ['Sulfur dioxide and nitrogen oxides, which form sulfuric and nitric acid', 'Mostly from burning coal (SO₂) and from engines and power plants (NOx).'],
      ['Carbon dioxide from all fuels', 'CO₂ makes clean rain slightly acidic (pH about 5.6); acid rain below that comes from SO₂ and NOx.'],
      ['CFCs from old refrigerators', 'CFCs destroy stratospheric ozone; they do not cause acid rain.'],
      ['Particulate matter and VOCs', 'They cause haze and smog, not acid rain.']], '1.B'));
    if(f === 'buffer') steps.push(choice('buffer', 'A lake on limestone bedrock gets the same rain as a lake on granite. Which lake’s pH drops less?', [
      ['The limestone lake: calcium carbonate neutralizes the acid', 'Limestone (CaCO₃) is a natural buffer; granite has almost none, so its lakes acidify.'],
      ['The granite lake: granite is harder', 'Hardness does not matter; only rock that can react with acid (limestone) buffers it.'],
      ['Both the same: the rain is the same', 'The bedrock and soil change how much of the acid is neutralized.']], '1.C'));
    return { ctx: c.id, topic: c.topic, type: 'ph', text: text, steps: steps,
      solution: ['pH difference: ' + b.toFixed(1) + ' − ' + a.toFixed(1) + ' = ' + M.fixed(d, 1) + '.', 'Each pH unit is a factor of 10, so 10^' + M.fixed(d, 1) + ' = <b>' + big(M.fixed(times, 0)) + ' times</b> more acidic.', 'SO₂ and NOx form sulfuric and nitric acid; limestone buffers it.'],
      given: { a: a, b: b, times: times, lake: lake }, figure: { kind: 'ph', a: a, b: b, lake: lake } };
  }

  /* Where each pollutant comes from, in scenes a city would really face. */
  var SCENES = {
    NOx: ['{city} wants to cut its nitrogen oxides (NOx). They come from car engines and power plants: nitrogen and oxygen from the air combine in hot combustion.', 'Most of {city}’s nitrogen oxides (NOx) come from its highways: cars and trucks.', 'A summer smog plan in {city} targets the nitrogen oxides (NOx) from its cars and power plants.'],
    SO2: ['A coal-burning power plant near {city} puts out sulfur dioxide (SO₂): its coal contains sulfur.', 'Most of the sulfur dioxide (SO₂) in {city}’s air comes from three old coal power plants.', 'A utility serving {city} burns high-sulfur coal and must cut its sulfur dioxide (SO₂).'],
    PM: ['A coal power plant near {city} puts out soot and fly ash from its stack: particulate matter (PM).', 'A cement kiln outside {city} puts out fine dust from its stack: particulate matter (PM).', 'A wood-burning power plant near {city} releases particulate matter (PM) from its stack.'],
    VOC: ['{city}’s gas stations release gasoline vapor: volatile organic compounds (VOCs).', 'A summer smog plan in {city} targets the volatile organic compounds (VOCs) that evaporate at gas pumps.', 'Gasoline vapor from {city}’s many gas pumps adds volatile organic compounds (VOCs) to its air.'],
    CO: ['{city}’s carbon monoxide (CO) comes from car engines that burn fuel incompletely.', 'Rush hour traffic raises the carbon monoxide (CO) in {city}’s downtown streets.', 'Old cars without pollution controls put out carbon monoxide (CO) in {city}.'],
    Pb: ['In the 1970s, the lead in {city}’s air came mostly from car exhaust: gasoline had lead added to it.', 'In the 1970s, children near busy roads in {city} had high blood lead from leaded gasoline in car exhaust.']
  };
  var CITIES = ['A city', 'Pittsburgh', 'Los Angeles', 'Houston', 'Chicago', 'Denver', 'Atlanta', 'Phoenix', 'Cleveland', 'Baltimore'];
  /* Two fixes that both cut a pollutant are never offered together: a catalytic converter also cuts CO, NOx and
     the hydrocarbons (VOCs) in exhaust, and a wet scrubber also catches some particulates. */
  var NOT_WITH = { NOx: ['CO', 'VOC'], CO: ['NOx', 'VOC'], VOC: ['NOx', 'CO'], PM: ['SO2'], SO2: ['PM'], Pb: [] };
  var FIXED_BY = { NOx: 'nitrogen oxides (NOx)', SO2: 'sulfur dioxide (SO₂)', PM: 'particulate matter (PM)', VOC: 'volatile organic compounds (VOCs)', CO: 'carbon monoxide (CO)', Pb: 'lead (Pb)' };
  var FIX_SHORT = { NOx: 'adds low-NOx burners to its power plants', SO2: 'adds wet scrubbers (limestone slurry) to its coal plants’ smokestacks', PM: 'adds electrostatic precipitators and baghouse filters to its smokestacks', VOC: 'puts vapor recovery nozzles on its gas pumps', CO: 'requires catalytic converters on its cars', Pb: 'takes the lead out of its gasoline' };
  function genReduce(r, c){
    var ids = ['NOx', 'SO2', 'PM', 'VOC', 'CO', 'Pb'], id = r.pick(ids), P = POLL[id];
    var others = M.shuffle(r, ids.filter(function(x){ return x !== id && NOT_WITH[id].indexOf(x) < 0; })).slice(0, 3);
    var back = id !== 'Pb' && r() < 0.4;
    var steps = [
      back ? choice('fix', 'It ' + FIX_SHORT[id] + '. Which pollutant does that cut at its source?', [[cap1(FIXED_BY[id]), 'Right: ' + P.fix + ' targets it.']].concat(others.map(function(o){ return [cap1(FIXED_BY[o]), 'Not ' + FIXED_BY[o] + ': it is cut by ' + POLL[o].fix + '.']; })), '7.B')
      : choice('fix', 'Which method reduces ' + P.name + ' at its source?', [[P.fix.charAt(0).toUpperCase() + P.fix.slice(1), 'It targets ' + P.name + ', which comes from ' + P.from + '.']].concat(others.map(function(o){ var Q = POLL[o]; return [Q.fix.charAt(0).toUpperCase() + Q.fix.slice(1), 'That reduces ' + Q.name + ', not ' + P.name + '.']; })), '7.B')
    ];
    // particulate matter is also formed in the air (sulfate and nitrate particles), so it is not asked primary or secondary
    if(id !== 'PM') steps.push(choice('kind', 'What kind of pollutant is this?', [
      ['Primary: it is emitted directly, from ' + P.src, 'Primary pollutants come straight from a source.'],
      ['Secondary: it forms in the air from other pollutants', 'Secondary pollutants (ozone, sulfuric and nitric acid) form by reactions in the air.'],
      ['Not a pollutant: it occurs naturally', 'Natural sources exist, but at these levels it harms health and ecosystems.']], '1.A'));
    steps.push(choice('acid', 'Does this pollutant cause acid rain?', P.acid ? [
      ['Yes: it reacts with water in the air to form an acid', id === 'SO2' ? 'SO₂ forms sulfuric acid (H₂SO₄).' : 'NOx forms nitric acid (HNO₃).'],
      ['No: only carbon dioxide makes rain acidic', 'CO₂ makes clean rain only slightly acidic (pH 5.6); SO₂ and NOx cause acid rain.'],
      ['No: it only destroys the ozone layer', 'It is CFCs that destroy stratospheric ozone.']] : [
      ['No: acid rain comes from SO₂ and NOx', 'Only sulfur and nitrogen oxides form the strong acids in acid rain.'],
      ['Yes: every air pollutant makes rain acidic', 'Only SO₂ and NOx form the strong acids.'],
      ['Yes, because it is a greenhouse gas', 'Greenhouse gases warm the climate; they do not cause acid rain (CO₂ only slightly lowers rain pH, to 5.6).']], '1.B'));
    var city = r.pick(CITIES), scene = r.pick(SCENES[id]).replace('{city}’s', city === 'A city' ? 'a city’s' : city + '’s').replace('{city}', city === 'A city' ? 'a city' : city);
    scene = scene.charAt(0).toUpperCase() + scene.slice(1);
    // the fix-first form names no pollutant in its text (the answer)
    if(back) scene = (city === 'A city' ? 'A city' : city) + ' wants to cut one air pollutant at its source.';
    return { ctx: c.id, topic: c.topic, type: 'reduce', text: '<p>' + scene + '</p>', steps: steps,
      solution: ['Fix at the source: ' + P.fix + '.', id === 'PM' ? 'Particulates come straight out of the stack here (some also form in the air from SO₂ and NOx).' : 'It is a primary pollutant, emitted directly.', P.acid ? 'It causes acid rain.' : 'It does not cause acid rain (that is SO₂ and NOx).'],
      given: { id: id, scene: scene, back: back }, figure: { kind: 'reduce', id: id } };
  }

  /* Invented emission series (labeled as such): a pollutant, a place, two years, two values. */
  var INV_PLACES = ['A county', 'A river valley', 'A coastal city', 'A state', 'A metro area', 'An industrial region'];
  var INV_POLL = [['Sulfur dioxide', 'SO₂'], ['Nitrogen oxides', 'NOx'], ['Fine particulate matter', 'PM2.5'], ['Carbon monoxide', 'CO'], ['Volatile organic compounds', 'VOCs']];
  var LAWS = [['The Montreal Protocol', 'That treaty phased out CFCs to protect the ozone layer.'], ['The Clean Water Act', 'That law regulates discharges into water.'], ['The Safe Drinking Water Act', 'That law regulates public drinking water.'], ['The Endangered Species Act', 'That law protects listed species and their habitat.'], ['The Resource Conservation and Recovery Act', 'That law governs solid and hazardous waste.']];
  var CAA = { 'SO₂': 'The Clean Air Act, whose 1990 amendments capped SO₂ from power plants (scrubbers, low-sulfur coal and traded allowances)', 'NOx': 'The Clean Air Act, whose standards required catalytic converters on cars and low-NOx burners at power plants', 'PM2.5': 'The Clean Air Act, whose air quality standards for fine particles led to filters and precipitators on stacks and cleaner diesel engines', 'CO': 'The Clean Air Act, whose vehicle standards required catalytic converters', 'VOCs': 'The Clean Air Act, whose ozone standards led to vapor recovery at gas pumps and low-VOC paints' };
  function genPct(r, c){
    var S;
    if(c.series && c.series.length && r() < 0.3) S = r.pick(c.series);
    else {
      var pol = r.pick(INV_POLL), y0 = 1990 + Math.floor(r() * 21), y1 = y0 + 8 + Math.floor(r() * 14), from = 20 + Math.floor(r() * 101), share = 0.15 + 0.05 * Math.floor(r() * 15), to = Math.max(1, Math.round(from * share));
      S = { what: r.pick(INV_PLACES) + '’s yearly ' + pol[0].toLowerCase() + ' (' + pol[1] + ') emissions', unit: 'thousand tons', from: from, to: to, y0: y0, y1: y1, source: 'invented data for practice', short: pol[1],
        law: [[CAA[pol[1]], 'Clean Air Act standards and the controls they required cut ' + pol[1] + '.']].concat(M.shuffle(r, LAWS).slice(0, 2)) };
    }
    var oldV = S.from, newV = S.to, pc = ev('percentChange', [oldV, newV]);
    var setup = '(' + newV + ' - ' + oldV + ') / ' + oldV + ' * 100';
    var steps = [
      step('setup', 'Write the setup for the percent change from ' + S.y0 + ' to ' + S.y1 + '.', { kind: 'setup', practice: '6.B', hint: 'Percent change = (new − old) / old × 100.',
        cell: M.setupCell(setup, { mustUse: [String(oldV), String(newV)], mistakes: [{ expr: '(' + newV + ' - ' + oldV + ') / ' + newV + ' * 100', why: 'Divide by the OLD value (' + oldV + '), the one you started from.' }, { expr: '(' + oldV + ' - ' + newV + ') / ' + oldV + ' * 100', why: 'New minus old: a decrease comes out negative.' }] }) }),
      step('pct', 'The percent change, with its unit.', { kind: 'unit', practice: '6.C', cell: M.unitCell(pc, '%', { units: ['percent'], mistakes: [{ value: ev('percentChange', [newV, oldV]), why: 'Divide by the old value, ' + oldV + ', not the new one.' }, { value: -pc, why: 'Emissions went down, so the change is negative (new − old).' }] }) }),
      choice('why', 'Which law most explains this drop?', S.law ? S.law : [
        ['The Clean Air Act (its 1990 amendments set a cap-and-trade system for SO₂ from power plants)', 'Power plants had to cut SO₂ (scrubbers, low-sulfur coal) or buy allowances; emissions fell far below the cap.'],
        ['The Montreal Protocol', 'That treaty phased out CFCs to protect the ozone layer.'],
        ['The Clean Water Act', 'That law regulates discharges into water.']], '7.B')
    ];
    return { ctx: c.id, topic: c.topic, type: 'pct', text: '<p>' + S.what + ' fell from <b>' + S.from + ' ' + S.unit + '</b> in ' + S.y0 + ' to <b>' + S.to + ' ' + S.unit + '</b> in ' + S.y1 + ' (' + S.source + ').</p>', steps: steps,
      solution: ['(' + newV + ' − ' + oldV + ') ÷ ' + oldV + ' × 100 = <b>' + M.fixed(pc, 1) + '%</b>.', 'Negative: a decrease. Divide by the old value.'],
      given: { from: oldV, to: newV, pc: pc }, figure: { kind: 'pct', S: S } };
  }

  var GEN = { smog: genSmog, inversion: genInv, ph: genPH, reduce: genReduce, pct: genPct };
  var TYPES = ['smog', 'inversion', 'ph', 'reduce', 'pct'];
  M.register('airPollution', {
    TYPES: TYPES, POLL: POLL, TOLERANCE: TOLERANCE, PH_CLEAN: PH_CLEAN,
    smogDay: smogDay, sunAt: sunAt, trafficAt: trafficAt, mixAt: mixAt, inversionProfile: inversionProfile, rainPH: rainPH, lakePH: lakePH, clock: clock,
    generate: function(r, c, type){
      var t = type || r.pick((c && c.types) || TYPES);
      if(!GEN[t]) throw new Error('air-pollution: unknown problem type ' + t);
      return GEN[t](r, c || {});
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
