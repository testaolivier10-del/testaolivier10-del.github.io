/* Filtration Lab model: HphMath.filtrationLab (docs/tools-v2-filtration-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/humanphysiology-tool-checks/filtration-lab.mjs) and the test run this code.

   One glomerulus between two taps. Blood comes in through the afferent arteriole and leaves through the efferent one, and the
   capillary between them leaks water into Bowman's space:
     plasma flow = (arterial pressure − glomerular pressure) / afferent resistance
     what leaves  = plasma flow − GFR = (glomerular pressure − the pressure beyond) / efferent resistance
     GFR = Kf x the average of (glomerular pressure − capsule pressure − the pull of the proteins) along the capillary
   The proteins stay behind, so their pull grows as water leaves; the tool marches along the capillary in 60 steps to find the average.
   A resistance goes with the fourth power of the radius, so a tap's radius is the handle.
     B, PRESETS, state(o), solve(st), auto(Pa), says(st, o), TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.HphMath;
  if(!M) return;
  var B = {
    Pa0: 100, Pv: 18, Pbs0: 15, C0: 7, Kf: 14.5,       // the pressure beyond the efferent arteriole, the capsule, plasma protein in g/dL, the filtration coefficient in mL/min per mmHg
    Ra0: 0.075, Re0: (55 - 18) / 480,                  // mmHg per mL/min at rest: they put the glomerulus at 55 mmHg with 600 mL/min of plasma and 120 of filtrate
    rLo: 0.7, rHi: 1.25, PaLo: 60, PaHi: 180, steps: 60,
    Pbs0Block: 28, Clow: 4.5
  };
  function num(x, d){ var s = +(+x).toFixed(d == null ? 0 : d), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  /* the pull of the plasma proteins at a concentration C (g/dL). The three numbers are the classical fit used in renal models
     (Landis and Pappenheimer); no primary source was opened for this build, so "?" calls them a model. At the usual 7 g/dL it
     gives 25.6 mmHg, and at the 8.75 g/dL of blood leaving a glomerulus that filters a fifth of its plasma, 36 mmHg. */
  function oncotic(C){ return 2.1 * C + 0.16 * C * C + 0.009 * C * C * C; }

  function state(o){
    o = o || {};
    return { tap: o.tap || 'efferent', ra: clamp(o.ra == null ? 1 : o.ra, B.rLo, B.rHi), re: clamp(o.re == null ? 1 : o.re, B.rLo, B.rHi),
      Pa: clamp(o.Pa == null ? B.Pa0 : o.Pa, B.PaLo, B.PaHi), Pbs: o.Pbs == null ? B.Pbs0 : o.Pbs, C: o.C == null ? B.C0 : o.C, autoreg: !!o.autoreg };
  }
  function same(a, b){ return ['ra', 're', 'Pa', 'Pbs', 'C'].every(function(k){ return Math.abs(a[k] - b[k]) < 0.004; }) && !a.autoreg === !b.autoreg; }
  /* one setting, solved: the glomerular pressure is the one that makes what goes in match what comes out */
  function at(st, ra, Pg){
    var Ra = B.Ra0 / Math.pow(ra, 4), RPF = (st.Pa - Pg) / Ra, filt = 0, sum = 0, i, C, net;
    if(!(RPF > 0)) return { RPF: 0, GFR: 0, mean: 0, piE: oncotic(st.C), piA: oncotic(st.C) };
    for(i = 0; i < B.steps; i++){
      C = st.C * RPF / Math.max(1e-6, RPF - filt); net = Pg - st.Pbs - oncotic(C);
      sum += net; filt += Math.max(0, B.Kf / B.steps * net);
    }
    return { RPF: RPF, GFR: filt, mean: sum / B.steps, piA: oncotic(st.C), piE: oncotic(st.C * RPF / Math.max(1e-6, RPF - filt)) };
  }
  function solveWith(st, ra){
    var Re = B.Re0 / Math.pow(st.re, 4), lo = B.Pv, hi = st.Pa, i, Pg, o;
    for(i = 0; i < 70; i++){ Pg = (lo + hi) / 2; o = at(st, ra, Pg); if((Pg - B.Pv) / Re > o.RPF - o.GFR) hi = Pg; else lo = Pg; }
    Pg = (lo + hi) / 2; o = at(st, ra, Pg);
    o.Pg = Pg; o.ra = ra; o.Ra = B.Ra0 / Math.pow(ra, 4); o.Re = Re; o.net = o.mean; o.FF = o.RPF > 0 ? o.GFR / o.RPF : 0;
    o.out = Math.max(0, o.RPF - o.GFR); o.pi = o.Pg - st.Pbs - o.mean; o.load = o.GFR / 1000 * 140;      // sodium filtered, mmol/min, at a plasma sodium of 140
    return o;
  }
  /* autoregulation: the kidney's own afferent arteriole holds GFR near its usual value between about 80 and 180 mmHg */
  var AUTO = {};
  function auto(Pa){
    var k = Math.round(Pa * 4);
    if(AUTO[k] != null) return AUTO[k];
    var st = state({ Pa: Pa }), lo = 0.55, hi = 1.6, i, m, g;
    for(i = 0; i < 40; i++){ m = (lo + hi) / 2; g = solveWith(st, m).GFR; if(g > 120) hi = m; else lo = m; }
    return (AUTO[k] = clamp((lo + hi) / 2, 0.72, 1.45));
  }
  function solve(st){ var ra = st.autoreg ? clamp(st.ra * auto(st.Pa), B.rLo * 0.8, B.rHi * 1.45) : st.ra; return solveWith(st, ra); }
  var REST = solve(state());

  var PRESETS = [
    { id: 'rest', tab: 'At rest', s: {} },
    { id: 'aff', tab: 'Afferent squeezed', s: { ra: 0.9, tap: 'afferent' } },
    { id: 'eff1', tab: 'Efferent squeezed a little', s: { re: 0.9 } },
    { id: 'eff2', tab: 'Efferent squeezed hard', s: { re: 0.7 } },
    { id: 'block', tab: 'A blocked ureter', s: { Pbs: B.Pbs0Block } },
    { id: 'prot', tab: 'Low blood protein', s: { C: B.Clow } }
  ];
  function preset(id){ return PRESETS.filter(function(p){ return p.id === id; })[0] || PRESETS[0]; }
  function which(st){ var f = PRESETS.filter(function(p){ return same(state(p.s), st); })[0]; return f ? f.id : ''; }
  var TAPS = [
    { id: 'afferent', tab: 'Afferent', name: 'the afferent arteriole', short: 'afferent', get: function(st){ return st.ra; }, set: function(st, v){ st.ra = v; } },
    { id: 'efferent', tab: 'Efferent', name: 'the efferent arteriole', short: 'efferent', get: function(st){ return st.re; }, set: function(st, v){ st.re = v; } }
  ];
  function tap(id){ return TAPS.filter(function(t){ return t.id === id; })[0] || TAPS[1]; }

  /* ---- the line under the picture. [[g|...]] the filtrate, [[f|...]] the flow, [[p|...]] the pressures */
  function says(st, o){
    o = o || solve(st); var w = which(st), a, dG = o.GFR - REST.GFR, dF = o.RPF - REST.RPF;
    if(w === 'rest') return 'Blood comes in at ' + num(st.Pa) + ' mmHg, the glomerulus sits at [[p|' + num(o.Pg) + ' mmHg]], and of the [[f|' + num(o.RPF) + ' mL]] of plasma passing each minute [[g|' + num(o.GFR) + ' mL]] is filtered. Squeeze one of the two arterioles.';
    if(st.Pbs > B.Pbs0 + 1) a = 'With urine backed up behind a block the capsule pushes back at ' + num(st.Pbs) + ' mmHg instead of ' + num(B.Pbs0);
    else if(Math.abs(st.C - B.C0) > 0.2) a = 'With the plasma proteins down to ' + num(st.C, 1) + ' g/dL their pull is only ' + num(o.piA) + ' mmHg instead of ' + num(oncotic(B.C0));
    else if(Math.abs(st.Pa - B.Pa0) > 1) a = 'Arterial pressure is ' + num(st.Pa) + ' mmHg' + (st.autoreg ? ', and the kidney has set its own afferent arteriole to ' + num(auto(st.Pa), 2) + ' of its usual radius to hold the filtrate' : ', with autoregulation switched off');
    else if(Math.abs(st.re - 1) > 0.004 && !(st.tap === 'afferent' && Math.abs(st.ra - 1) > 0.004)) a = 'You ' + (st.re < 1 ? 'squeezed' : 'opened') + ' the efferent arteriole to ' + num(st.re, 2) + ' of its radius, which is the tap after the filter';
    else if(Math.abs(st.ra - 1) > 0.004) a = 'You ' + (st.ra < 1 ? 'squeezed' : 'opened') + ' the afferent arteriole to ' + num(st.ra, 2) + ' of its radius, which is the tap before the filter';
    else if(st.autoreg) return 'Autoregulation is on, and at ' + num(st.Pa) + ' mmHg there is nothing to correct: [[g|' + num(o.GFR) + ' mL]] a minute is filtered. Change the pressure of the blood coming in and watch the afferent arteriole set itself.';
    else a = 'The two taps are at their usual width';
    var b = '. Plasma flow is [[f|' + num(o.RPF) + ' mL]] a minute' + (Math.abs(dF) < 8 ? '' : ', ' + num(Math.abs(dF)) + ' ' + (dF > 0 ? 'more' : 'less') + ' than at rest') +
      ', the glomerulus sits at [[p|' + num(o.Pg) + ' mmHg]], and ' + (o.GFR < 1 ? 'nothing is filtered at all: the push cannot beat the ' + num(st.Pbs) + ' mmHg of the capsule and the ' + num(o.piA) + ' mmHg of the proteins'
        : '[[g|' + num(o.GFR) + ' mL]] a minute is filtered' + (Math.abs(dG) < 3 ? ', about as much as at rest' : ', ' + num(Math.abs(dG)) + ' ' + (dG > 0 ? 'more' : 'less') + ' than at rest') + ', or ' + num(o.FF * 100) + '% of the plasma that came past');
    return a + b + '.';
  }

  /* ================================================================ Test yourself */
  var T0 = 'gfr-autoregulation', T1 = 'nephron-processes';
  var TYPES = [
    { value: 'net', label: 'Net pressure and GFR' }, { value: 'tap', label: 'Which arteriole moved' }, { value: 'ff', label: 'Filtration fraction' },
    { value: 'load', label: 'Filtered load' }, { value: 'table', label: 'Up, down or the same' }, { value: 'change', label: 'GFR after a change of pressure' }
  ];
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function whys(L){ var w = {}; L.forEach(function(x){ if(x[2]) w[x[0]] = x[2]; }); return w; }
  function slips(key, tol, L){ var seen = []; return L.filter(function(m){ var ok = isFinite(m.value) && Math.abs(m.value - key) > 2.01 * tol && !seen.some(function(v){ return Math.abs(v - m.value) <= tol; }); if(ok) seen.push(m.value); return ok; }); }
  var NAMES = ['Nadia', 'Omar', 'Ines', 'Tobias', 'Leila', 'Bram', 'Sofia', 'Kwame'];
  function who(r){ return r.pick(NAMES); }
  var GEN = {
    // the three forces, then Kf
    net: function(r){
      var Pg = r.int(46, 66), Pbs = r.int(10, 22), pi2 = r.int(24, 34), Kf2 = r.between(8, 14, 2), ask = r.pick(['gfr', 'gfr', 'net', 'kf']);
      var net = Pg - Pbs - pi2, GFR = Kf2 * net, guard = 0;
      while((net < 4 || net > 20) && guard++ < 80){ Pg = r.int(46, 68); Pbs = r.int(10, 22); pi2 = r.int(24, 34); net = Pg - Pbs - pi2; GFR = Kf2 * net; }
      var key = ask === 'gfr' ? GFR : ask === 'net' ? net : Kf2, tol = ask === 'kf' ? 0.3 : ask === 'net' ? 0.6 : 3;
      var text = ask === 'kf' ? 'In an invented glomerulus the pressure in the capillary is ' + Pg + ' mmHg, the capsule pushes back with ' + Pbs + ' and the proteins pull with ' + pi2 + ' mmHg. It filters ' + num(GFR) + ' mL a minute. What is its filtration coefficient?'
        : 'An invented glomerulus has a capillary pressure of ' + Pg + ' mmHg, a capsule pressure of ' + Pbs + ' mmHg and an average pull from the proteins of ' + pi2 + ' mmHg' + (ask === 'gfr' ? ', with a filtration coefficient of ' + num(Kf2, 1) + ' mL/min per mmHg. What is its GFR?' : '. What is the net pressure that drives filtration?');
      return { type: 'net', topic: T0, practice: '2', level: 'apply', diff: 2, ask: ask, Pg: Pg, Pbs: Pbs, pi: pi2, Kf: Kf2, key: key, tol: tol, unit: ask === 'gfr' ? 'mL/min' : ask === 'net' ? 'mmHg' : 'mL/min per mmHg',
        lab: ask === 'gfr' ? 'GFR' : ask === 'net' ? 'Net filtration pressure' : 'Filtration coefficient', text: text, todo: 'Only the capillary pressure pushes out. The other two push or pull the other way.',
        slips: slips(key, tol, ask === 'gfr' ? [{ value: Kf2 * (Pg + Pbs - pi2), why: 'The capsule pressure pushes back, so take it off.' }, { value: Kf2 * (Pg - Pbs + pi2), why: 'The proteins hold water in the capillary, so take their pull off too.' }, { value: net, why: 'That is the net pressure. Multiply it by the filtration coefficient.' }]
          : ask === 'net' ? [{ value: Pg + Pbs - pi2, why: 'The capsule pressure pushes back: subtract it.' }, { value: Pg - Pbs + pi2, why: 'The proteins pull water back in: subtract their pull.' }, { value: Pg - pi2, why: 'The capsule still pushes back; it belongs in the sum.' }]
          : [{ value: GFR / Pg, why: 'Divide by the net pressure, not by the capillary pressure alone.' }, { value: net / GFR, why: 'Upside down: the coefficient is a flow per mmHg.' }]),
        hints: ['Net pressure = capillary − capsule − proteins.', ask === 'kf' ? 'Net pressure is ' + num(net) + ' mmHg, and GFR = Kf × net pressure.' : Pg + ' − ' + Pbs + ' − ' + pi2 + ' = ' + num(net) + ' mmHg.'],
        solution: ['Net pressure: ' + Pg + ' − ' + Pbs + ' − ' + pi2 + ' = ' + num(net) + ' mmHg.',
          ask === 'net' ? 'Differences this small drive some 180 liters a day into the tubules of both kidneys.' : ask === 'gfr' ? 'GFR: ' + num(Kf2, 1) + ' × ' + num(net) + ' = ' + num(key) + ' mL/min.' : 'Kf: ' + num(GFR) + ' ÷ ' + num(net) + ' = ' + num(key, 1) + ' mL/min per mmHg.',
          'The net pressure is small, so a few mmHg either way changes the filtrate a lot.'] };
    },
    // which tap moved, from the flow and the filtrate
    tap: function(r){
      var k = r.pick(['affDown', 'affUp', 'effDown', 'effUp']), w = who(r);
      var j = r.int(0, 60) / 1000, st = state(k === 'affDown' ? { ra: 0.9 + j } : k === 'affUp' ? { ra: 1.05 + j } : k === 'effDown' ? { re: 0.88 + j } : { re: 1.06 + j });
      var o = solve(st), R = REST;
      var L = [['affDown', 'The afferent arteriole narrowed'], ['affUp', 'The afferent arteriole widened'], ['effDown', 'The efferent arteriole narrowed'], ['effUp', 'The efferent arteriole widened']];
      var WHY = { affDown: 'A narrower afferent arteriole lowers the flow and the pressure in the glomerulus, so both the flow and the filtrate fall.',
        affUp: 'A wider afferent arteriole raises both the flow and the pressure in the glomerulus, so both rise.',
        effDown: 'A narrower efferent arteriole holds blood back in the glomerulus: less flow through, but a higher pressure, so the filtrate rises.',
        effUp: 'A wider efferent arteriole lets blood out faster: more flow through, but a lower pressure, so the filtrate falls.' };
      L = L.map(function(x){ return x[0] === k ? x : x.concat([WHY[x[0]] + ' That is not what the numbers show.']); });
      return { type: 'tap', topic: T0, practice: '3', level: 'analyze', diff: 3, kind: k, st: { ra: st.ra, re: st.re }, answer: k, key: k,
        text: 'In an invented kidney the plasma flow through one glomerulus goes from ' + num(R.RPF) + ' to ' + num(o.RPF) + ' mL/min and the filtrate from ' + num(R.GFR) + ' to ' + num(o.GFR) + ' mL/min. Which arteriole moved, and which way?',
        todo: 'A tap before the filter moves the flow and the pressure the same way. A tap after it moves them opposite ways.',
        options: opts(r, L), whys: whys(L), hints: ['Did the flow and the filtrate move the same way, or opposite ways?', 'Flow ' + (o.RPF > R.RPF ? 'rose' : 'fell') + ', filtrate ' + (o.GFR > R.GFR ? 'rose' : 'fell') + '.'],
        solution: [(o.RPF > R.RPF ? 'The flow rose' : 'The flow fell') + ' and the filtrate ' + (o.GFR > R.GFR ? 'rose' : 'fell') + ', so they moved ' + ((o.RPF > R.RPF) === (o.GFR > R.GFR) ? 'the same way, which points at the tap before the filter' : 'opposite ways, which only the tap after the filter can do') + '.', WHY[k]] };
    },
    // the share of the plasma that is filtered
    ff: function(r){
      var ask = r.pick(['ff', 'ff', 'rpf', 'gfr']), GFR = r.int(80, 180), FF = r.pick([0.15, 0.18, 0.2, 0.22, 0.25, 0.3, 0.35]), RPF = GFR / FF;
      var key = ask === 'ff' ? FF * 100 : ask === 'rpf' ? RPF : GFR, tol = ask === 'ff' ? 0.9 : 8;
      var text = ask === 'ff' ? 'An invented kidney filters ' + GFR + ' mL a minute out of a renal plasma flow of ' + num(RPF) + ' mL/min. What is the filtration fraction?'
        : ask === 'rpf' ? 'An invented kidney filters ' + GFR + ' mL a minute, and that is ' + num(FF * 100) + '% of the plasma that reaches it. What is its renal plasma flow?'
        : 'An invented kidney has a renal plasma flow of ' + num(RPF) + ' mL/min and filters ' + num(FF * 100) + '% of it. What is its GFR?';
      return { type: 'ff', topic: T0, practice: '2', level: 'apply', diff: 1, ask: ask, GFR: GFR, FF: FF, key: key, tol: tol, unit: ask === 'ff' ? '%' : 'mL/min', lab: ask === 'ff' ? 'Filtration fraction' : ask === 'rpf' ? 'Renal plasma flow' : 'GFR',
        text: text, todo: 'The filtration fraction is the filtrate over the plasma that passed.',
        slips: slips(key, tol, ask === 'ff' ? [{ value: RPF / GFR, why: 'Upside down: the fraction is the small flow over the large one.' }, { value: GFR / (RPF - GFR) * 100, why: 'The share is of all the plasma that came past, not only of what went on.' }]
          : ask === 'rpf' ? [{ value: GFR * FF, why: 'The plasma flow is larger than the filtrate: divide, do not multiply.' }, { value: GFR / (FF * 100), why: 'Use the fraction, not the percentage, or divide by 100 first.' }] : [{ value: RPF / FF, why: 'The filtrate is the smaller flow: multiply by the fraction.' }, { value: RPF * FF * 100, why: 'A percentage is a share of a hundred: divide by 100 first.' }]),
        hints: ['Filtration fraction = GFR ÷ renal plasma flow.', ask === 'ff' ? GFR + ' ÷ ' + num(RPF) + '.' : ask === 'rpf' ? 'Plasma flow = GFR ÷ the fraction.' : 'GFR = plasma flow × the fraction.'],
        solution: [ask === 'ff' ? GFR + ' ÷ ' + num(RPF) + ' = ' + num(FF, 2) + ', or ' + num(key, 1) + '%.' : ask === 'rpf' ? GFR + ' ÷ ' + num(FF, 2) + ' = ' + num(key) + ' mL/min.' : num(RPF) + ' × ' + num(FF, 2) + ' = ' + num(key) + ' mL/min.',
          'About a fifth is the usual share; the rest flows on to the capillaries around the tubules.'] };
    },
    // how much of a solute enters the tubules each minute
    load: function(r){
      var GFR = r.int(85, 160), name = r.pick([['sodium', 140, 'mmol/L', 'mmol/min'], ['glucose', 5.5, 'mmol/L', 'mmol/min'], ['urea', 5, 'mmol/L', 'mmol/min'], ['calcium', 1.2, 'mmol/L', 'mmol/min']]);
      var P = name[1], ask = r.pick(['min', 'min', 'day']), BACK = name[0] === 'urea' ? 'Only about half of the urea is taken back; the rest leaves in the urine.' : 'Nearly all of it is taken back again further down the tubule.';
      var perMin = GFR / 1000 * P, key = ask === 'min' ? perMin : perMin * 1440, tol = Math.max(0.0051, perMin * 0.015) * (ask === 'min' ? 1 : 1440), dp = perMin < 10 ? 3 : 1;
      return { type: 'load', topic: T1, practice: '2', level: 'apply', diff: 2, ask: ask, GFR: GFR, P: P, sub: name[0], key: key, tol: tol, dec: ask === 'min' ? dp : 0, unit: ask === 'min' ? name[3] : 'mmol/day', lab: 'Filtered load of ' + name[0],
        text: 'An invented person has a GFR of ' + GFR + ' mL/min, and the free ' + name[0] + ' in their plasma is ' + num(P, P < 10 ? 1 : 0) + ' ' + name[2] + '. How much ' + name[0] + ' is filtered ' + (ask === 'min' ? 'each minute' : 'in a day') + '?',
        todo: 'Filtered load = GFR × the concentration in plasma, with the units matched.',
        slips: slips(key, tol, [{ value: GFR * P, why: 'Match the units: a GFR in mL a minute and a plasma value per liter.' }, { value: ask === 'day' ? perMin : perMin * 1440, why: 'That is the other time: a minute against a day.' }, { value: GFR / P, why: 'A load is a flow times a concentration, not a ratio.' }]),
        hints: [GFR + ' mL/min is ' + num(GFR / 1000, 3) + ' L/min.', num(GFR / 1000, 3) + ' × ' + num(P, P < 10 ? 1 : 0) + (ask === 'day' ? ', then × 1,440 minutes.' : '.')],
        solution: ['Match the units: ' + GFR + ' mL/min = ' + num(GFR / 1000, 3) + ' L/min.', num(GFR / 1000, 3) + ' × ' + num(P, P < 10 ? 1 : 0) + ' = ' + num(perMin, dp) + ' mmol a minute.',
          ask === 'day' ? 'In a day: ' + num(perMin, dp) + ' × 1,440 = ' + num(key) + ' mmol. ' + BACK : BACK] };
    },
    // the notes' table, one row at a time
    table: function(r){
      var k = r.pick(['affDown', 'affUp', 'effDown', 'effUp']);
      // the filtration fraction is asked only of the efferent tap: with the afferent one the notes' table says "about the same"
      // while this model's fraction falls a little (see "?" and docs/college-courses-3-needs-author.md)
      var q = r.pick(k === 'effDown' || k === 'effUp' ? ['flow', 'press', 'gfr', 'ff'] : ['flow', 'press', 'gfr', 'gfr']);
      var dir = { affDown: { flow: 'down', press: 'down', gfr: 'down', ff: 'same' }, affUp: { flow: 'up', press: 'up', gfr: 'up', ff: 'same' },
        effDown: { flow: 'down', press: 'up', gfr: 'up', ff: 'up' }, effUp: { flow: 'up', press: 'down', gfr: 'down', ff: 'down' } }[k][q];
      var what = { flow: 'the plasma flow through the glomerulus', press: 'the pressure in the glomerulus', gfr: 'the GFR', ff: 'the filtration fraction' }[q];
      var move = { affDown: 'The afferent arteriole narrows a little', affUp: 'The afferent arteriole widens a little', effDown: 'The efferent arteriole narrows a little', effUp: 'The efferent arteriole widens a little' }[k];
      var L = [['up', 'It rises'], ['down', 'It falls'], ['same', 'It stays about the same'], ['both', 'It rises at first and then falls below where it started']];
      var HOW = { flow: 'Both taps stand in one line, so a narrower one lets less through and a wider one more.', press: 'Pressure builds up before a narrow place and is lower behind it. Is the glomerulus before this tap or behind it?',
        gfr: 'The filtrate follows the pressure in the glomerulus. Which way did this tap move that?', ff: 'The fraction is the filtrate over the flow. Which way did each of them go?' }[q];
      var WHY = { up: HOW, down: HOW, same: HOW, both: 'Nothing here turns round: a small squeeze of the efferent arteriole raises the GFR and only a hard one turns it back down.' };
      L = L.map(function(x){ return x[0] === dir ? x : x.concat([WHY[x[0]]]); });
      return { type: 'table', topic: T0, practice: '3', level: 'analyze', diff: 2, kind: k, q: q, answer: dir, key: dir,
        text: move + ' in an invented kidney, with nothing else changed. What happens to ' + what + '?',
        todo: 'A squeeze before the filter and a squeeze after it both lower the flow, and move the pressure opposite ways.',
        options: opts(r, L), whys: whys(L),
        hints: ['Both taps are in the same line, so narrowing either lowers the flow through it.', 'The pressure in the glomerulus sits between them: a squeeze before it lets less pressure through, a squeeze after it holds pressure back.'],
        solution: [move.replace('The', 'When the').replace(' narrows', ' narrows') + ', the flow ' + ({ affDown: 'falls', affUp: 'rises', effDown: 'falls', effUp: 'rises' }[k]) + ' and the pressure in the glomerulus ' + ({ affDown: 'falls', affUp: 'rises', effDown: 'rises', effUp: 'falls' }[k]) + '.',
          'So ' + what + ' ' + (dir === 'up' ? 'rises' : dir === 'down' ? 'falls' : 'stays about the same') + '. With the afferent tap the flow and the filtrate move the same way; with the efferent tap they move apart, so the fraction moves with the filtrate.'] };
    },
    // the notes' worked problem: a few mmHg of glomerular pressure
    change: function(r){
      var Pg = r.int(50, 64), Pbs = r.int(12, 20), pi2 = r.int(26, 32), up = r() < 0.35;
      var net = Pg - Pbs - pi2, GFR = r.int(95, 135), guard = 0;
      while((net < 8 || net > 18) && guard++ < 120){ Pg = r.int(50, 68); Pbs = r.int(12, 20); pi2 = r.int(26, 32); net = Pg - Pbs - pi2; }
      var drop = r.int(2, Math.max(3, Math.min(9, net - 4)));                      // the new net pressure stays well above zero, so the answer is a real filtrate
      var Kf2 = GFR / net, net2 = net + (up ? drop : -drop), key = Math.max(0, Kf2 * net2), tol = 4;
      return { type: 'change', topic: T0, practice: '2', level: 'apply', diff: 3, Pg: Pg, Pbs: Pbs, pi: pi2, drop: drop, up: up, GFR: GFR, key: key, tol: tol, unit: 'mL/min', lab: 'The new GFR',
        text: 'An invented person has a glomerular pressure of ' + Pg + ' mmHg, a capsule pressure of ' + Pbs + ', an average protein pull of ' + pi2 + ' mmHg and a GFR of ' + GFR + ' mL/min. The glomerular pressure then ' + (up ? 'rises' : 'drops') + ' by ' + drop + ' mmHg, with nothing else changed. What is the new GFR?',
        todo: 'Find the filtration coefficient from the first set of numbers, then use the new net pressure.',
        slips: slips(key, tol, [{ value: GFR * (Pg + (up ? drop : -drop)) / Pg, why: 'The filtrate follows the net pressure, not the capillary pressure on its own.' }, { value: GFR - (up ? -drop : drop), why: 'A change of pressure is multiplied by the filtration coefficient, not subtracted from a flow.' },
          { value: Kf2 * net, why: 'That is the GFR before the change.' }]),
        hints: ['First net pressure: ' + Pg + ' − ' + Pbs + ' − ' + pi2 + ' = ' + num(net) + ' mmHg.', 'Kf = ' + GFR + ' ÷ ' + num(net) + ' = ' + num(Kf2, 1) + ' mL/min per mmHg, and the new net pressure is ' + num(net2) + '.'],
        solution: ['Net pressure before: ' + Pg + ' − ' + Pbs + ' − ' + pi2 + ' = ' + num(net) + ' mmHg.', 'Filtration coefficient: ' + GFR + ' ÷ ' + num(net) + ' = ' + num(Kf2, 1) + ' mL/min per mmHg.',
          'New net pressure: ' + num(net2) + ' mmHg, so the GFR is ' + num(Kf2, 1) + ' × ' + num(net2) + ' = ' + num(key) + ' mL/min.',
          'A change of ' + drop + ' mmHg in one pressure changed the filtrate by ' + num(Math.abs(key - GFR) / GFR * 100) + '%: the net pressure is small, so everything that pushes on it counts.'] };
    }
  };
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = /^(?:about|=|~|≈)?\s*([-−]?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d+)?)\s*(ml\/min|ml|mmhg|%|mmol\/min|mmol\/day|mmol)?.*$/i.exec(s); if(!m || !/\d/.test(m[1])) return NaN; return { v: +m[1].replace(/,/g, '').replace('−', '-'), u: (m[2] || '').toLowerCase() }; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one.'] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number first.'] }; if(typeof n === 'number') return { blank: true, why: ['This box reads a number, with or without its unit.'] };
    var x = n.v;
    if(Math.abs(x - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(x - p.slips[i].value) <= Math.max(p.tol * 0.8, Math.abs(p.slips[i].value) * 0.012)) return { ok: false, why: [p.slips[i].why] };
    if(p.key && Math.abs(x - p.key) <= Math.abs(p.key) * 0.06) return { ok: false, why: ['Close. Keep every digit until the last step, then round.'] };
    return { ok: false, why: [x > p.key ? 'Too large. Work through the steps once more.' : 'Too small. Work through the steps once more.'] };
  }

  M.register('filtrationLab', { B: B, PRESETS: PRESETS, TAPS: TAPS, TYPES: TYPES, REST: REST, num: num, clamp: clamp, oncotic: oncotic, state: state, same: same, preset: preset, which: which, tap: tap,
    at: at, solveWith: solveWith, auto: auto, solve: solve, says: says, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
