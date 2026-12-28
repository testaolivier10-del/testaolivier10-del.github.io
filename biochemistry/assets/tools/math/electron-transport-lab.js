/* Electron Transport Lab model: BchMath.electronTransportLab (docs/tools-v2-electron-transport-lab-brief.md). OWNED BY THIS TOOL
   ONLY. Pure functions, no DOM: the page, the validator (scripts/lib/biochemistry-tool-checks/electron-transport-lab.mjs) and the
   test run this code. The ratios are the course's (Chapter 9 notes: electron-transport-complexes, proton-motive-force,
   atp-synthase, respiration-inhibitors, shuttles-atp-yield).

   One chamber of isolated mitochondria. A state is { fuel, adp, add: { rotenone, antimycin, cyanide, oligomycin, dnp } }.
   steady(st) solves one equation: protons pumped out = protons coming back (ATP synthase + basal leak + uncoupler). Both sides
   fall or rise with the proton-motive force, so the root is unique and is found by bisection. Everything else is read off it.

     sites(st)      protons pumped per electron pair at each complex, and which step is blocked
     steady(st)     { dp, psi, dpH, gH, pairs, o2, atp, hOut, hSyn, hLeak, hUnc, red, stop, state }
     chain(st)      the cause line for this setting;  label(st)  the short name of the state
     TYPES, generate(r, type), check(p, answer)   Test yourself */
(function(G){
  'use strict';
  var M = G.BchMath;
  if(!M) return;

  /* ---- what the course teaches, in one place */
  var H_PER_PAIR = { I: 4, II: 0, III: 4, IV: 2 };          // notes: electron-transport-complexes, the table
  var H_PER_ATP = 4;                                         // notes: atp-synthase, about 3 in the synthase + 1 for transport
  var FUEL = {
    nadh: { id: 'nadh', name: 'NADH', long: 'malate (makes NADH)', entry: 'I', h: 10, po: 2.5, vmax: 240 },
    succinate: { id: 'succinate', name: 'succinate', long: 'succinate', entry: 'II', h: 6, po: 1.5, vmax: 290 }
  };
  var ADDS = [
    { id: 'rotenone', name: 'Rotenone', acts: 'Complex I', kind: 'block', at: 'I' },
    { id: 'antimycin', name: 'Antimycin A', acts: 'Complex III', kind: 'block', at: 'III' },
    { id: 'cyanide', name: 'Cyanide', acts: 'Complex IV', kind: 'block', at: 'IV' },
    { id: 'oligomycin', name: 'Oligomycin', acts: 'ATP synthase', kind: 'synthase', at: 'V' },
    { id: 'dnp', name: 'DNP', acts: 'the membrane', kind: 'leak', at: 'leak' }
  ];
  var ADD = {}; ADDS.forEach(function(a){ ADD[a.id] = a; });

  /* ---- the constants of the model (tuned to the numbers the notes use; see "?" and the brief) */
  var DP4 = 210,            // the proton-motive force with fuel and no ADP, in mV (notes: 0.170 V + 0.70 pH unit = 211 mV)
      K_E = 11.5, DP_E = 187.6,   // how hard the force pushes back on the chain
      L_MAX = 300, L_POW = 4,     // the basal leak at DP4, in nmol H+ per min per mg; it is steeply nonohmic
      V_SYN = 1800, K_S = 12, DP_S = 146.8,  // ATP synthase: the force it needs before protons run through it
      U_MAX = 6000;               // an uncoupler's path, near enough proportional to the force
  var ATP_EPS = 5;                                           // below this the chamber is making no ATP worth the name
  function p10(x){ return Math.pow(10, x); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

  /* leak: how tight this preparation's inner membrane is. 1 is a healthy one; a larger number is a leaky one, which the
     student meets only in Test yourself (the notes: if the rates with and without ADP are close, the membrane is leaky). */
  function fresh(fuel){ return { fuel: fuel || 'nadh', adp: false, leak: 1, add: { rotenone: false, antimycin: false, cyanide: false, oligomycin: false, dnp: false } }; }
  function clone(st){ return { fuel: st.fuel, adp: !!st.adp, leak: st.leak || 1, add: { rotenone: !!st.add.rotenone, antimycin: !!st.add.antimycin, cyanide: !!st.add.cyanide, oligomycin: !!st.add.oligomycin, dnp: !!st.add.dnp } }; }

  /* Which complexes carry electrons now, and how many protons each puts out per pair. The entrance is Complex I for NADH and
     Complex II for succinate, so rotenone stops NADH only. */
  function sites(st){
    var f = FUEL[st.fuel], a = st.add, out = [], stop = null;
    if(f.entry === 'I'){ if(a.rotenone) stop = stop || { at: 'I', by: 'rotenone' }; out.push({ at: 'I', h: H_PER_PAIR.I, on: !a.rotenone }); }
    else out.push({ at: 'II', h: H_PER_PAIR.II, on: true });
    out.push({ at: 'III', h: H_PER_PAIR.III, on: !a.antimycin }); if(a.antimycin) stop = stop || { at: 'III', by: 'antimycin' };
    out.push({ at: 'IV', h: H_PER_PAIR.IV, on: !a.cyanide }); if(a.cyanide) stop = stop || { at: 'IV', by: 'cyanide' };
    return { list: out, stop: stop, hPerPair: stop ? 0 : out.reduce(function(s, x){ return s + x.h; }, 0) };
  }
  // the order electrons go in, used for "before the block" and "after the block"
  var ORDER = ['I', 'II', 'Q', 'III', 'c', 'IV'];
  function before(at, block){ return ORDER.indexOf(at) < ORDER.indexOf(block); }

  function pumpAt(st, dp){ var s = sites(st); if(s.stop) return 0; return s.hPerPair * FUEL[st.fuel].vmax / (1 + Math.exp((dp - DP_E) / K_E)); }
  function synAt(st, dp){ return st.adp && !st.add.oligomycin ? V_SYN / (1 + Math.exp((DP_S - dp) / K_S)) : 0; }
  function leakAt(dp, mult){ return L_MAX * (mult || 1) * Math.pow(Math.max(0, dp) / DP4, L_POW); }
  function uncAt(st, dp){ return st.add.dnp ? U_MAX * Math.max(0, dp) / DP4 : 0; }
  function backAt(st, dp){ return synAt(st, dp) + leakAt(dp, st.leak) + uncAt(st, dp); }

  /* The whole state of the chamber, solved. Rates are nmol per minute per mg of protein. */
  function steady(st){
    var a = st.add, s = sites(st), lo = 0, hi = 320, i, mid, dp;
    for(i = 0; i < 60; i++){ mid = (lo + hi) / 2; if(pumpAt(st, mid) > backAt(st, mid)) lo = mid; else hi = mid; }
    dp = (lo + hi) / 2; if(s.stop) dp = 0;
    var hOut = s.stop ? 0 : s.hPerPair * FUEL[st.fuel].vmax / (1 + Math.exp((dp - DP_E) / K_E)),
        pairs = s.hPerPair ? hOut / s.hPerPair : 0, hSyn = synAt(st, dp), hLeak = leakAt(dp, st.leak), hUnc = uncAt(st, dp);
    if(s.stop){ hOut = 0; pairs = 0; hSyn = 0; hLeak = 0; hUnc = 0; }
    if(st.fuel === 'succinate' && !s.stop) pairs = hOut / s.hPerPair;
    var psi = 0.8 * dp, dpH = 0.2 * dp / 59, atp = hSyn / H_PER_ATP; if(atp < ATP_EPS) atp = 0; // 59 mV per pH unit (the notes' 5.7 kJ over 96.5)
    return {
      dp: dp, psi: psi, dpH: dpH, gH: 5.7 * dpH + 96.5 * psi / 1000, pairs: pairs, o2: pairs / 2, atp: atp,
      hOut: hOut, hSyn: hSyn, hLeak: hLeak, hUnc: hUnc, hPerPair: s.hPerPair, sites: s.list, stop: s.stop,
      red: redox(st, s, pairs), state: label(st, s, pairs), fuel: st.fuel
    };
  }
  /* How full of electrons each carrier is. At a block the pattern is the teaching point: everything before it fills up,
     everything after it empties (the crossover point). The in-between values move with the flow and are illustrative. */
  function redox(st, s, pairs){
    var x = clamp(pairs / FUEL[st.fuel].vmax, 0, 1), out = { nadh: 0.70 - 0.40 * x, q: 0.60 - 0.35 * x, c: 0.35 - 0.25 * x };
    if(st.fuel === 'succinate') out.nadh = null; // no NADH-linked fuel in the chamber: the pool is not followed
    if(s.stop){
      var b = s.stop.at;
      out.q = before('Q', b) ? 0.97 : 0.03; out.c = before('c', b) ? 0.97 : 0.03;
      if(out.nadh != null) out.nadh = 0.97;
    }
    return out;
  }
  function label(st, s, pairs){
    if(s.stop) return 'stopped';
    if(st.add.dnp) return 'uncoupled';
    if(st.adp && !st.add.oligomycin) return 'state 3';
    return 'state 4';
  }

  /* ---- words */
  function num(v, d){ var n = Math.abs(v) >= 100 || d === 0 ? Math.round(v) : Math.round(v * p10(d == null ? 1 : d)) / p10(d == null ? 1 : d); return String(n); }
  function rate(v){ return num(v, v < 10 ? 1 : 0) + ' nmol O₂/min'; }
  function mv(v){ return Math.round(v) + ' mV'; }
  function added(st){ return ADDS.filter(function(a){ return st.add[a.id]; }); }
  /* The cause line: what is happening, in a few words, in the colours of the picture. */
  function chain(st){
    var r = steady(st), f = FUEL[st.fuel], out = [], a = st.add;
    if(r.stop){
      out.push({ t: ADD[r.stop.by].name + ' blocks ' + r.stop.at, role: 'block' });
      out.push({ t: 'electrons stop', role: 'e' });
      out.push({ t: 'force 0', role: 'h' });
      out.push({ t: 'no ATP', role: 'atp' });
      return out;
    }
    out.push({ t: f.name + ' → ' + r.hPerPair + ' H⁺ out', role: 'e' });
    out.push({ t: 'force ' + mv(r.dp), role: 'h' });
    if(a.dnp && a.oligomycin) out.push({ t: 'DNP leaks, synthase shut', role: 'leak' });
    else if(a.dnp) out.push({ t: 'DNP lets H⁺ back in', role: 'leak' });
    else if(a.oligomycin) out.push({ t: 'synthase shut', role: 'block' });
    out.push({ t: r.atp > 0 ? 'ATP ' + num(r.atp, 0) + '/min' : 'no ATP made', role: 'atp' });
    return out;
  }

  /* ================================================================ Test yourself */
  var TYPES = [
    { value: 'trace', label: 'Read an oxygen trace' },
    { value: 'poison', label: 'Name what was added' },
    { value: 'predict', label: 'Predict the change' },
    { value: 'count', label: 'Protons and ATP' },
    { value: 'sides', label: 'Sides and direction' },
    { value: 'make', label: 'Set up the chamber' }
  ];
  function pick(r, list){ return list[r.int(0, list.length - 1)]; }
  function shuffle(r, list){ return M.shuffle(r, list.slice()); }
  function opts(r, list){ return shuffle(r, list); }
  function fmtPair(v){ return num(v, Math.abs(v) < 10 ? 1 : 0); }

  /* a trace: a run of additions with a rate for each stretch, built from the model so every number is the model's */
  function traceRun(r, o){
    o = o || {}; var fuel = o.fuel || (r.int(0, 2) ? 'nadh' : 'succinate'), st = fresh(fuel), segs = [], t = 0;
    st.leak = o.leak != null ? o.leak : pick(r, [1, 1, 1, 1, 1.7, 2.4, 3.4]);
    function seg(label2, note){ var q = steady(st); segs.push({ t0: t, label: label2, note: note, o2: q.o2, atp: q.atp, dp: q.dp, state: q.state }); }
    seg('fuel only', FUEL[fuel].long + ' added, no ADP');
    var plan = o.plan || pick(r, [['adp', 'spend', 'oligomycin', 'dnp'], ['adp', 'spend', 'adp'], ['adp', 'spend', 'cyanide'], ['adp', 'antimycin'], ['adp', 'spend', 'dnp'], ['adp', 'rotenone'], ['oligomycin', 'adp', 'dnp'], ['adp', 'spend', 'adp', 'cyanide']]);
    plan.forEach(function(step){
      if(step === 'adp'){ st.adp = true; seg('ADP', 'ADP added'); }
      else if(step === 'spend'){ st.adp = false; seg('ADP used up', 'the ADP has all become ATP'); }
      else { st.add[step] = true; seg(ADD[step].name, ADD[step].name + ' added'); }
    });
    segs.forEach(function(s2, i){ s2.i = i; });
    return { fuel: fuel, segs: segs, plan: plan };
  }

  function problem(r, type){
    var p;
    if(type === 'trace') p = pTrace(r);
    else if(type === 'poison') p = pPoison(r);
    else if(type === 'predict') p = pPredict(r);
    else if(type === 'count') p = pCount(r);
    else if(type === 'sides') p = pSides(r);
    else p = pMake(r);
    p.type = type; p.topic = p.topic || 'electron-transport-complexes';
    return p;
  }
  function generate(r, type){
    var list = TYPES.map(function(t){ return t.value; });
    return problem(r, type || list[r.int(0, list.length - 1)]);
  }

  /* 1. Read an oxygen trace */
  function pTrace(r, force){
    var run = traceRun(r), segs = run.segs, kind = force || pick(r, ['rate', 'rcr', 'po', 'which', 'why']), lets = 'ABCDEFG';
    var shown = segs.map(function(s2, i){ return { letter: lets[i], label: s2.label, o2: s2.o2, note: s2.note }; });
    var base = { trace: shown, run: run, fuel: run.fuel, practice: '5', level: 'apply', diff: 2, topic: 'respiration-inhibitors' };
    if(kind === 'rate'){
      var j = r.int(1, segs.length - 1), s3 = segs[j];
      return Object.assign(base, { ask: 'rate', hide: j, text: 'How fast is O₂ used in stretch ' + lets[j] + ', after ' + s3.note + '?',
        todo: 'Type the rate in nmol O₂ per minute.', key: s3.o2, tol: Math.max(1.5, s3.o2 * 0.06), level: 'apply',
        hints: ['The slope of the line is the rate. The height is only how much O₂ is left.', 'Compare it with the stretch before: does ' + s3.note + ' speed the chain up, slow it down or stop it?'],
        solution: ['Stretch ' + lets[j] + ' is ' + s3.note + '.', traceWhy(segs[j - 1], s3), 'The rate is ' + fmtPair(s3.o2) + ' nmol O₂/min.'] });
    }
    if(kind === 'rcr'){
      var a = segs[0], b = segs[1] && segs[1].label === 'ADP' ? segs[1] : null; if(!b) return pTrace(r, 'rate');
      return Object.assign(base, { ask: 'rcr', text: 'What is the respiratory control ratio of these mitochondria?',
        todo: 'Divide the rate with ADP by the rate before it. Type the number.', key: b.o2 / a.o2, tol: 0.35, level: 'apply',
        slips: [{ value: a.o2 / b.o2, why: 'That is the other way up. The ratio is the fast rate over the slow one, so it is bigger than 1.' }, { value: b.o2 - a.o2, why: 'That is the difference. The ratio is one rate divided by the other.' }],
        hints: ['The respiratory control ratio is the rate with ADP divided by the rate without it.', 'Use stretch A (' + fmtPair(a.o2) + ') and the stretch right after ADP (' + fmtPair(b.o2) + ').'],
        solution: ['With ADP the rate is ' + fmtPair(b.o2) + ' nmol O₂/min; before it, ' + fmtPair(a.o2) + '.', fmtPair(b.o2) + ' / ' + fmtPair(a.o2) + ' = ' + num(b.o2 / a.o2, 1) + '.', (b.o2 / a.o2 > 4 ? 'A ratio well above 1 means the inner membrane is tight: protons come back mostly through ATP synthase.' : 'A low ratio like this one means a leaky membrane: protons are getting back in without passing through ATP synthase.')] });
    }
    if(kind === 'po'){
      var pairsN = r.int(80, 200), f = FUEL[run.fuel], adpN = Math.round(pairsN * f.po), o2N = pairsN / 2;
      return Object.assign(base, { ask: 'po', text: 'In the stretch with ADP, ' + adpN + ' nmol of ADP is used up while ' + fmtPair(o2N) + ' nmol of O₂ is used. How many ATP is that for each electron pair?',
        todo: 'Type the ATP made for each pair of electrons.', key: f.po, tol: 0.22, level: 'analyze', diff: 3, practice: '4', topic: 'shuttles-atp-yield',
        slips: [{ value: f.po * 2, why: 'You divided by the nmol of O₂. One O₂ is two electron pairs, so double that number first.' }],
        hints: ['One O₂ takes four electrons, so it is two electron pairs.', fmtPair(o2N) + ' nmol O₂ is ' + fmtPair(o2N * 2) + ' nmol of electron pairs. Now divide the ADP by that.'],
        solution: [fmtPair(o2N) + ' nmol O₂ × 2 = ' + fmtPair(o2N * 2) + ' nmol of electron pairs.', adpN + ' / ' + fmtPair(o2N * 2) + ' = ' + num(f.po, 1) + ' ATP per pair.', 'That fits ' + f.name + ': ' + f.h + ' H⁺ out per pair, 4 H⁺ for each ATP.'] });
    }
    if(kind === 'which'){
      var fast = 0; segs.forEach(function(s5, i){ if(s5.o2 > segs[fast].o2) fast = i; });
      if(segs.filter(function(s9){ return s9.o2 > segs[fast].o2 * 0.88; }).length > 1) return pTrace(r, 'rate'); // only ask where one stretch is clearly the fastest
      return Object.assign(base, { ask: 'which', text: 'In which stretch is the chain running fastest?', todo: 'Pick the stretch.',
        options: segs.map(function(s6, i){ return { key: lets[i], t: lets[i] + ': ' + s6.label }; }), answer: lets[fast], level: 'apply',
        hints: ['The steeper the line falls, the faster O₂ is used.', 'Protons coming back let the chain run on: a way back in makes it fastest.'],
        solution: ['Stretch ' + lets[fast] + ' (' + segs[fast].label + ') uses O₂ at ' + fmtPair(segs[fast].o2) + ' nmol/min.', segs[fast].state === 'uncoupled' ? 'An uncoupler gives protons a free way back, so the chain runs with nothing holding it back.' : 'With ADP, protons run back through ATP synthase, the force drops a little and the chain catches up.'] });
    }
    var withO = null; segs.forEach(function(s7){ if(!withO && (s7.label === 'Oligomycin' || s7.label === 'ADP used up')) withO = s7; });
    if(!withO) return pTrace(r);
    return Object.assign(base, { ask: 'why', text: 'Why does the chain slow down in stretch ' + lets[withO.i] + ' (' + withO.note + ')?', todo: 'Pick the reason.',
      options: opts(r, [{ key: 'back', t: 'Protons have no easy way back in, so the force builds up and holds the chain' }, { key: 'noe', t: 'Electrons can no longer reach O₂' }, { key: 'fuel', t: 'The fuel has run out' }, { key: 'leak', t: 'The membrane has sprung a leak' }]),
      answer: 'back', level: 'analyze', diff: 3,
      hints: ['O₂ is still being used, only slowly. So electrons are still reaching O₂.', 'What has to happen to the protons that were pumped out?'],
      solution: [withO.note + ' leaves protons no easy way back into the matrix.', 'The force builds up to about ' + mv(withO.dp) + ', and pumping another proton out against it costs nearly all the electrons can pay.', 'So the chain slows, but it does not stop: the slow basal leak still lets a few protons back.'] });
  }
  function traceWhy(prev, now){
    if(now.state === 'stopped') return 'That addition blocks the chain, so O₂ use stops.';
    if(now.state === 'uncoupled') return 'An uncoupler gives protons a free way back in, so the force falls and the chain runs at its fastest.';
    if(now.label === 'Oligomycin') return 'Oligomycin shuts the proton path of ATP synthase, so the force stays high and the chain is held back.';
    if(now.state === 'state 3') return 'With ADP, protons run back through ATP synthase, so the chain speeds up.';
    return 'With no ADP left, protons have only the slow leak back, so the chain slows again.';
  }

  /* 2. Name what was added: the crossover pattern, or how the chamber behaves */
  function pPoison(r){
    var who = pick(r, ADDS), fuel = who.id === 'rotenone' ? 'nadh' : (r.int(0, 2) ? 'nadh' : 'succinate'), st = fresh(fuel);
    st.leak = pick(r, [1, 1, 1.5, 2.2]); st.adp = true; st.add[who.id] = true;
    var q = steady(st), clean = clone(st); clean.add = fresh(fuel).add; var base = steady(clean);
    var rows = [['O₂ use with ' + FUEL[fuel].name, fmtPair(q.o2) + ' nmol/min (was ' + fmtPair(base.o2) + ')'], ['ATP made', q.atp > 0 ? fmtPair(q.atp) + ' nmol/min' : 'none']];
    if(r.int(0, 3)) rows.push(['Proton-motive force', mv(q.dp)]);
    if(q.red.nadh != null && r.int(0, 2)) rows.push(['NADH reduced', Math.round(q.red.nadh * 100) + '%']);
    rows.push(['Q reduced', Math.round(q.red.q * 100) + '%'], ['Cytochrome c reduced', Math.round(q.red.c * 100) + '%']);
    // succinate rescues a Complex I block only; the row is worth showing only on an NADH-linked fuel
    if(fuel === 'nadh'){ var succ = clone(st); succ.fuel = 'succinate'; rows.push(['O₂ use with succinate instead', fmtPair(steady(succ).o2) + ' nmol/min']); }
    var how = pick(r, [
      'One thing was added to mitochondria that were using ' + FUEL[fuel].long + ' with ADP. What was it?',
      'A chamber of mitochondria on ' + FUEL[fuel].long + ', with ADP, was given one unlabelled compound. Which was it?',
      'These readings were taken after one compound was added to mitochondria on ' + FUEL[fuel].long + ' with ADP. Which compound?'
    ]);
    return { ask: 'poison', text: how,
      todo: 'Read the pattern and pick what was added.', rows: rows, state: clone(st), practice: '5', level: 'analyze', diff: 3, topic: 'respiration-inhibitors',
      options: opts(r, ADDS.map(function(a){ return { key: a.id, t: a.name + ' (acts on ' + a.acts + ')' }; })), answer: who.id,
      hints: ['Carriers before a block fill up with electrons. Carriers after it empty. The place where the pattern flips is the block.', q.atp > 0 ? 'ATP is still being made, so the chain and the synthase are both working.' : q.o2 > base.o2 ? 'O₂ use went up, so nothing is blocking the chain.' : 'No ATP is made. Is O₂ still being used?'],
      solution: poisonWhy(who, q, base, fuel) };
  }
  function poisonWhy(who, q, base, fuel){
    if(who.kind === 'block') return ['O₂ use stops, so electrons cannot reach O₂.', 'Carriers before Complex ' + who.at + ' are full (' + (q.red.q > 0.5 ? 'Q is ' + Math.round(q.red.q * 100) + '% reduced' : 'the carriers upstream are reduced') + ') and those after it are empty: the flip is at Complex ' + who.at + '.', who.at === 'I' ? 'Succinate goes round Complex I through Complex II, so with succinate the chain runs again.' : 'Succinate enters at Q, after Complex ' + (who.at === 'III' ? 'I but before III' : 'III') + ', so it does not get past this block either.'];
    if(who.kind === 'synthase') return ['O₂ use is slow even with ADP, and no ATP is made.', 'The force stays high at ' + mv(q.dp) + ': protons were pumped out and cannot get back.', 'Only the proton path of ATP synthase is shut. An uncoupler added now would make O₂ use fast again, with still no ATP.'];
    return ['O₂ use rises above the rate with ADP (' + fmtPair(q.o2) + ' against ' + fmtPair(base.o2) + ') and no ATP is made.', 'The force has fallen to ' + mv(q.dp) + ': protons are coming back without passing through ATP synthase.', 'That is an uncoupler. The energy leaves as heat instead.'];
  }

  /* 3. Predict the change */
  function pPredict(r){
    var setups = [
      { fuel: 'nadh', adp: true, add: [], now: 'using NADH with ADP' },
      { fuel: 'nadh', adp: false, add: [], now: 'using NADH with no ADP left' },
      { fuel: 'nadh', adp: true, add: ['oligomycin'], now: 'using NADH with ADP and oligomycin' },
      { fuel: 'succinate', adp: true, add: [], now: 'using succinate with ADP' },
      { fuel: 'nadh', adp: true, add: ['rotenone'], now: 'using NADH with ADP and rotenone' },
      { fuel: 'nadh', adp: true, add: ['dnp'], now: 'using NADH with ADP and DNP' }
    ], s0 = pick(r, setups), st = fresh(s0.fuel); st.adp = s0.adp; s0.add.forEach(function(a){ st.add[a] = true; });
    var choices = ADDS.filter(function(a){ return !st.add[a.id]; }).map(function(a){ return a.id; });
    if(s0.fuel === 'nadh' && !st.add.rotenone) choices.push('succinate');
    if(!st.adp) choices.push('adp');
    var mv2 = pick(r, choices), after = clone(st);
    if(mv2 === 'succinate') after.fuel = 'succinate'; else if(mv2 === 'adp') after.adp = true; else after.add[mv2] = true;
    var A = steady(st), B = steady(after), asks = ['o2', 'atp', 'force'].filter(function(k){
      if(k === 'atp') return A.atp > 0 || B.atp > 0;          // "what happens to the ATP" needs ATP before or after
      return A[k === 'o2' ? 'o2' : 'dp'] > 1 || B[k === 'o2' ? 'o2' : 'dp'] > 1;
    }), ask = pick(r, asks.length ? asks : ['o2']);
    var moveName = mv2 === 'succinate' ? 'Succinate is added as well (it enters at Complex II)' : mv2 === 'adp' ? 'ADP is added' : ADD[mv2].name + ' is added';
    var o2Key = way(A.o2, B.o2, B.o2 < 0.5), atpKey = way(A.atp, B.atp, B.atp <= 0), fKey = way(A.dp, B.dp, B.dp < 1);
    var sets = {
      o2: { q: 'What happens to O₂ use?', options: [{ key: 'up', t: 'It speeds up' }, { key: 'down', t: 'It slows down' }, { key: 'same', t: 'It hardly changes' }, { key: 'stop', t: 'It stops' }], answer: o2Key, a: fmtPair(A.o2) + ' → ' + fmtPair(B.o2) + ' nmol O₂/min' },
      atp: { q: 'What happens to ATP being made?', options: [{ key: 'up', t: 'More ATP is made' }, { key: 'down', t: 'Less ATP is made' }, { key: 'same', t: 'It hardly changes' }, { key: 'stop', t: 'It stops' }], answer: atpKey, a: (A.atp > 1 ? fmtPair(A.atp) : 'none') + ' → ' + (B.atp > 1 ? fmtPair(B.atp) + ' nmol ATP/min' : 'none') },
      force: { q: 'What happens to the proton-motive force?', options: [{ key: 'up', t: 'It rises' }, { key: 'down', t: 'It falls' }, { key: 'same', t: 'It hardly changes' }, { key: 'stop', t: 'It falls to nothing' }], answer: fKey, a: mv(A.dp) + ' → ' + mv(B.dp) }
    }, use = sets[ask];
    return { ask: ask, text: 'Mitochondria are ' + s0.now + '. ' + moveName + '. ' + use.q, todo: 'Pick what happens.',
      state: clone(st), after: clone(after), move: mv2, practice: '6', level: 'analyze', diff: 3, topic: 'respiration-inhibitors',
      options: opts(r, use.options), answer: use.answer, before: { o2: A.o2, atp: A.atp, dp: A.dp }, afterVals: { o2: B.o2, atp: B.atp, dp: B.dp },
      hints: ['The three are tied together: electrons pump protons out, protons come back, and what they come back through decides whether ATP is made.', predictHint(mv2)],
      solution: ['Before: ' + fmtPair(A.o2) + ' nmol O₂/min, force ' + mv(A.dp) + ', ATP ' + (A.atp > 1 ? fmtPair(A.atp) + ' nmol/min' : 'none') + '.', predictWhy(mv2, A, B), 'After: ' + use.a + '.'] };
  }
  function way(a, b, stopped){ if(stopped) return 'stop'; if(b > a * 1.15) return 'up'; if(b < a * 0.85) return 'down'; return 'same'; }
  function predictHint(m){
    return m === 'oligomycin' ? 'Oligomycin shuts the proton path through ATP synthase. It does not touch the chain itself.'
      : m === 'dnp' ? 'DNP carries protons back across the membrane on its own.'
      : m === 'adp' ? 'ADP is what ATP synthase needs before protons can run through it.'
      : m === 'succinate' ? 'Succinate hands its electrons to Q through Complex II, past Complex I.'
      : 'A block stops electrons at ' + ADD[m].acts + '. Ask what is upstream of it and what is downstream.';
  }
  function predictWhy(m, A, B){
    if(m === 'oligomycin') return 'With the synthase shut, protons can only trickle back through the slow leak, so the force climbs and holds the chain back; no ATP is made.';
    if(m === 'dnp') return 'DNP carries protons straight back in, so the force collapses and nothing holds the chain back; ATP synthase has nothing left to work with.';
    if(m === 'adp') return 'With ADP, protons run back through ATP synthase: the force drops a little and the chain speeds up to keep pumping.';
    if(m === 'succinate') return 'Succinate enters at Complex II, which pumps no protons, so each pair now puts out 6 H⁺ instead of 10.';
    if(m === 'rotenone') return 'Rotenone stops NADH electrons at Complex I, so nothing is pumped and the force runs down.';
    return ADD[m].name + ' stops electrons at ' + ADD[m].acts + ', so no protons are pumped and the force runs down.';
  }

  /* 4. Protons and ATP */
  function pCount(r){
    var kind = pick(r, ['hpair', 'atppair', 'natp', 'ring', 'leak', 'rateatp']);
    if(kind === 'hpair'){
      var f = pick(r, ['nadh', 'succinate']), st = fresh(f), extra = r.int(0, 2) ? null : (f === 'nadh' ? 'rotenone' : null);
      var s8 = sites(st), key = s8.hPerPair;
      return { ask: 'hpair', text: 'How many protons leave the matrix for each pair of electrons that comes in on ' + FUEL[f].name + '?',
        todo: 'Type the number of H⁺.', key: key, tol: 0.4, slips: [{ value: f === 'nadh' ? 6 : 10, why: f === 'nadh' ? 'That is the count for succinate, which comes in at Complex II and skips Complex I.' : 'That is the count for NADH. Succinate comes in at Complex II, which pumps nothing.' }], practice: '1', level: 'recall', diff: 1, topic: 'electron-transport-complexes', state: clone(st),
        hints: ['Complex I moves 4, Complex II none, Complex III 4 and Complex IV 2, for each pair.', f === 'nadh' ? 'NADH comes in at Complex I, so every pump on the way counts.' : 'Succinate comes in at Complex II, which pumps nothing, so Complex I is skipped.'],
        solution: [f === 'nadh' ? 'NADH gives its electrons to Complex I.' : 'Succinate gives its electrons to Complex II, which moves no protons.', f === 'nadh' ? '4 (I) + 4 (III) + 2 (IV) = 10 H⁺.' : '0 (II) + 4 (III) + 2 (IV) = 6 H⁺.'] };
    }
    if(kind === 'atppair'){
      var f2 = pick(r, ['nadh', 'succinate']);
      return { ask: 'atppair', text: 'Each ATP costs about 4 H⁺ coming back in (3 through the synthase and 1 for transport). How many ATP does one pair of electrons from ' + FUEL[f2].name + ' pay for?',
        todo: 'Type the ATP for each pair.', key: FUEL[f2].po, tol: 0.15, practice: '4', level: 'apply', diff: 2, topic: 'shuttles-atp-yield',
        slips: [{ value: f2 === 'nadh' ? 1.5 : 2.5, why: 'That is the other fuel. ' + FUEL[f2].name + ' pumps ' + FUEL[f2].h + ' H⁺ per pair.' }, { value: FUEL[f2].h, why: 'That is the protons, not the ATP. Each ATP costs about 4 of them.' }],
        hints: ['First find the protons pumped out for that pair.', FUEL[f2].name + ' gives ' + FUEL[f2].h + ' H⁺ per pair. Now divide by 4.'],
        solution: [FUEL[f2].name + ': ' + FUEL[f2].h + ' H⁺ out per pair.', FUEL[f2].h + ' / 4 = ' + num(FUEL[f2].po, 1) + ' ATP per pair.'] };
    }
    if(kind === 'natp'){
      var n = r.int(2, 14), f3 = pick(r, ['nadh', 'succinate']), key2 = n * FUEL[f3].po;
      return { ask: 'natp', text: n + ' ' + (f3 === 'nadh' ? 'NADH are oxidized in the matrix' : 'QH₂ are made from succinate') + '. How many ATP can that pay for?',
        todo: 'Type the number of ATP.', key: key2, tol: 0.3, practice: '4', level: 'apply', diff: 2, topic: 'shuttles-atp-yield',
        slips: [{ value: n * (f3 === 'nadh' ? 1.5 : 2.5), why: 'That uses the other fuel\u2019s value. ' + FUEL[f3].name + ' is worth ' + num(FUEL[f3].po, 1) + ' ATP per pair.' }, { value: n * FUEL[f3].h, why: 'That is the protons pumped. Divide by the 4 H⁺ each ATP costs.' }],
        hints: ['Each pair is worth ' + num(FUEL[f3].po, 1) + ' ATP.', n + ' × ' + num(FUEL[f3].po, 1) + ' = ?'],
        solution: ['Each pair from ' + FUEL[f3].name + ' is worth ' + num(FUEL[f3].po, 1) + ' ATP (' + FUEL[f3].h + ' H⁺ / 4).', n + ' × ' + num(FUEL[f3].po, 1) + ' = ' + num(key2, 1) + ' ATP.'] };
    }
    if(kind === 'rateatp'){
      var o2n = pick(r, [20, 30, 40, 50, 60, 75, 90, 110]), f5 = pick(r, ['nadh', 'succinate']), key3 = o2n * 2 * FUEL[f5].po;
      return { ask: 'rateatp', text: 'Mitochondria on ' + FUEL[f5].name + ' use ' + o2n + ' nmol of O₂ a minute. If every pumped proton came back through ATP synthase, how much ATP would that make each minute?',
        todo: 'Type the ATP in nmol per minute.', key: key3, tol: Math.max(2, key3 * 0.04), practice: '4', level: 'analyze', diff: 3, topic: 'shuttles-atp-yield',
        slips: [{ value: o2n * FUEL[f5].po, why: 'One O₂ is two electron pairs, so double the O₂ before you multiply.' }, { value: o2n * 2 * (f5 === 'nadh' ? 1.5 : 2.5), why: 'That uses the other fuel’s value.' }],
        hints: ['One O₂ takes four electrons: two pairs.', o2n + ' × 2 = ' + (o2n * 2) + ' pairs a minute, each worth ' + num(FUEL[f5].po, 1) + ' ATP.'],
        solution: [o2n + ' nmol O₂ × 2 = ' + (o2n * 2) + ' nmol of electron pairs a minute.', (o2n * 2) + ' × ' + num(FUEL[f5].po, 1) + ' = ' + num(key3, 0) + ' nmol ATP a minute.', 'A real chamber makes a little less, because some protons leak back.'] };
    }
    if(kind === 'ring'){
      var c = pick(r, [8, 10, 12, 13, 14, 15, 17]), askTurn = r.int(0, 1);
      return { ask: 'ring', text: askTurn ? 'An ATP synthase has a ring of ' + c + ' c subunits. How many protons does one ATP cost at the synthase itself?'
          : 'An ATP synthase has a ring of ' + c + ' c subunits. How many ATP does one full turn make?',
        todo: 'Type the number.', key: askTurn ? c / 3 : 3, tol: 0.12, slips: [{ value: askTurn ? 3 : c / 3, why: askTurn ? 'Three is the ATP a turn makes. The question asks for the protons each ATP costs.' : 'That is the protons each ATP costs. A turn makes 3 ATP whatever the ring size.' }, { value: c, why: 'That is the protons in one whole turn.' }], practice: '4', level: 'apply', diff: 2, topic: 'atp-synthase',
        hints: ['One full turn carries one proton for each c subunit.', 'One full turn makes 3 ATP, whatever the ring size.'],
        solution: ['One turn: ' + c + ' protons in, 3 ATP out.', askTurn ? c + ' / 3 = ' + num(c / 3, 1) + ' H⁺ for each ATP at the synthase (transport costs about one more).' : 'The head has three sites, so a turn makes 3 ATP. A bigger ring does not make more ATP; it spends more protons on them.'] };
    }
    var pct = pick(r, [8, 10, 12, 15, 20, 25, 30, 40]), f4 = pick(r, ['nadh', 'succinate']), ideal = FUEL[f4].po, keep = ideal * (100 - pct) / 100;
    return { ask: 'leak', text: pct + '% of the protons pumped out leak back without passing through ATP synthase. How many ATP does one pair of electrons from ' + FUEL[f4].name + ' now pay for?',
      todo: 'Type the ATP for each pair.', key: keep, tol: 0.12, practice: '4', level: 'analyze', diff: 3, topic: 'proton-motive-force',
      slips: [{ value: ideal, why: 'That is the value with no leak. Take the leaked share off.' }, { value: ideal * pct / 100, why: 'That is the share that leaks away. The question asks for what is left.' }],
      hints: ['Start from the ATP a pair pays for with no leak.', num(ideal, 1) + ' × ' + ((100 - pct) / 100) + ' = ?'],
      solution: ['With no leak, ' + FUEL[f4].name + ' is worth ' + num(ideal, 1) + ' ATP per pair.', 'Only ' + (100 - pct) + '% of the protons reach the synthase: ' + num(ideal, 1) + ' × ' + num((100 - pct) / 100, 2) + ' = ' + num(keep, 2) + ' ATP.', 'The leaked protons give their energy off as heat.'] };
  }

  /* 5. Sides and direction */
  function pSides(r){
    var items = [
      { q: 'Where do the complexes put the protons they pump?', a: 'ims', o: [['ims', 'Into the space between the membranes'], ['matrix', 'Into the matrix'], ['mem', 'Into the middle of the membrane'], ['cyto', 'Out of the mitochondrion altogether']], w: 'The pumps move protons out of the matrix, into the space between the membranes.' },
      { q: 'Which side of the inner membrane is more acidic?', a: 'ims', o: [['ims', 'The space between the membranes'], ['matrix', 'The matrix'], ['same', 'Both are the same'], ['none', 'Neither: pH does not change'] ], w: 'Protons leave the matrix, so the matrix goes up to about pH 7.8 and the space outside stays near 7.0 to 7.4.' },
      { q: 'Which way do protons move through ATP synthase?', a: 'in', o: [['in', 'From the space between the membranes into the matrix'], ['out', 'From the matrix out'], ['both', 'Both ways at once'], ['none', 'Protons do not pass through it']], w: 'They come back in, down the force, and the turning ring makes ATP in the matrix.' },
      { q: 'Which side of the inner membrane is negative?', a: 'matrix', o: [['matrix', 'The matrix'], ['ims', 'The space between the membranes'], ['same', 'Neither: the charge is even'], ['dep', 'It depends on the fuel']], w: 'Positive charge has left the matrix, so the matrix is about 0.17 V negative.' },
      { q: 'Where is ATP made?', a: 'matrix', o: [['matrix', 'In the matrix, on the head of ATP synthase'], ['ims', 'In the space between the membranes'], ['mem', 'Inside the membrane'], ['cyto', 'In the cytosol']], w: 'The F₁ head sticks into the matrix, so ATP is made there and is swapped out for ADP.' },
      { q: 'What crosses the inner membrane as the chain runs?', a: 'h', o: [['h', 'Protons'], ['e', 'Electrons'], ['both', 'Protons and electrons together'], ['q', 'Q and cytochrome c']], w: 'Electrons run along the chain from carrier to carrier. Protons are the ones that go across.' },
      { q: 'Where does Q carry its electrons?', a: 'mem', o: [['mem', 'Within the membrane, to Complex III'], ['ims', 'Across to the space between the membranes'], ['matrix', 'Into the matrix, to Complex I'], ['cyto', 'Out to the cytosol']], w: 'Q has a long oily tail and moves within the membrane. Cytochrome c moves along the outer face of it.' },
      { q: 'Where does cytochrome c sit?', a: 'ims', o: [['ims', 'On the face of the inner membrane that looks into the space between the membranes'], ['matrix', 'In the matrix'], ['mem', 'Buried in the middle of the membrane'], ['out', 'On the outer membrane']], w: 'It is a small protein that moves along the outer face of the inner membrane, from Complex III to Complex IV.' },
      { q: 'An uncoupler carries protons which way across the membrane?', a: 'in', o: [['in', 'Back into the matrix, the way the force pushes them'], ['out', 'Out of the matrix, with the pumps'], ['both', 'It does not move protons at all'], ['none', 'Only at Complex IV']], w: 'It picks a proton up where there are more of them and lets it go in the matrix, so the force runs down and the energy becomes heat.' }
    ], it = pick(r, items);
    return { ask: 'sides', text: it.q, todo: 'Pick the answer.', options: opts(r, it.o.map(function(o){ return { key: o[0], t: o[1] }; })), answer: it.a,
      practice: '1', level: 'recall', diff: 1, topic: 'proton-motive-force',
      hints: ['Picture the membrane: the matrix below, the space between the membranes above.', 'Protons are pumped out and come back in. Electrons never cross.'], solution: [it.w] };
  }

  /* 6. Set up the chamber: the student works the real controls, and the model judges the result */
  var GOALS = [
    { id: 'fast-noatp', text: 'Make the chain run fast while no ATP is made.', why: 'An uncoupler gives protons a free way back, so the chain races and the synthase has nothing to work with.', ok: function(q){ return q.o2 > 95 && q.atp < 1; } },
    { id: 'slow-ample', text: 'Make the chain run slowly while ADP is there.', why: 'With ATP synthase shut, protons have only the slow leak back, so the force holds the chain back even with ADP about.', ok: function(q, st){ return st.adp && q.o2 < 25 && q.o2 > 0.5; } },
    { id: 'stop', text: 'Stop O₂ use altogether while the fuel is still there.', why: 'A block anywhere in the chain stops every electron from reaching O₂.', ok: function(q){ return q.o2 < 0.5; } },
    { id: 'past-i', text: 'Keep O₂ use going with Complex I blocked.', why: 'Succinate goes in at Complex II, past the block, so the chain runs on with 6 H⁺ per pair instead of 10.', ok: function(q, st){ return st.add.rotenone && q.o2 > 20; } },
    { id: 'high-force', text: 'Keep the force high even with ADP in the chamber.', why: 'With ATP synthase shut, the ADP cannot draw protons back, so the force stays near 210 mV.', ok: function(q, st){ return st.adp && q.dp > 195 && q.o2 > 0.5; } },
    { id: 'make-atp-fast', text: 'Make ATP as fast as you can.', why: 'NADH pumps 10 H⁺ per pair, and ADP lets them back through the synthase.', ok: function(q, st){ return q.atp > 380 && st.fuel === 'nadh'; } }
  ];
  function pMake(r){
    var g = pick(r, GOALS);
    return { ask: 'make', goal: g.id, text: g.text, todo: 'Use the controls on the picture, then press Check.',
      practice: '6', level: 'analyze', diff: 3, topic: 'respiration-inhibitors', state: fresh('nadh'),
      hints: ['Everything in the chamber is tied together: fuel in, protons out, protons back. Change what the protons come back through.', g.why],
      solution: [g.text, g.why] };
  }
  function goalOf(id){ return GOALS.filter(function(g){ return g.id === id; })[0]; }

  /* ---- grading, forgiving */
  function readNum(text){
    if(text == null) return null; var s = String(text).replace(/[\u2212\u2013\u2014]/g, '-').replace(/,/g, '.').replace(/[^0-9.\-+]/g, '');
    if(!s || !/[0-9]/.test(s)) return null; var v = parseFloat(s); return isFinite(v) ? v : NaN;
  }
  function check(p, answer){
    if(p.ask === 'make'){
      var st = answer && answer.add ? answer : null; if(!st) return { blank: true, why: ['Set the chamber up first.'] };
      var q = steady(st), g = goalOf(p.goal);
      if(g.ok(q, st)) return { ok: true, why: [], q: q };
      return { ok: false, why: [makeWhy(p.goal, q, st)], q: q };
    }
    if(p.options){
      if(!answer) return { blank: true, why: ['Pick one.'] };
      if(answer === p.answer) return { ok: true, why: [] };
      return { ok: false, why: [missWhy(p, answer)] };
    }
    var v = readNum(answer);
    if(v == null) return { blank: true, why: ['Type a number.'] };
    if(isNaN(v)) return { blank: true, why: ['That is not a number.'] };
    if(Math.abs(v - p.key) <= p.tol) return { ok: true, why: [] };
    var why = [];
    if(p.slips) p.slips.forEach(function(s){ if(Math.abs(v - s.value) <= p.tol) why.push(s.why); });
    if(!why.length) why.push(v > p.key ? 'Too large. ' + (p.hints ? p.hints[0] : '') : 'Too small. ' + (p.hints ? p.hints[0] : ''));
    return { ok: false, why: why };
  }
  function missWhy(p, key){
    var o = (p.options || []).filter(function(x){ return x.key === key; })[0];
    if(p.type === 'poison'){ var a = ADD[key]; return a ? 'Not ' + a.name + ': it acts on ' + a.acts + ', which does not fit every row of the table.' : 'Not that one. Read the table again.'; }
    if(p.ask === 'o2' || p.ask === 'atp' || p.ask === 'force') return key === 'stop' ? 'Not quite: it does not fall to nothing. Work out what the protons can still do.' : 'Not quite. Follow the protons: out through the pumps, back in through whatever is open to them.';
    return o ? 'Not that one. ' + (p.hints ? p.hints[0] : '') : 'Pick one.';
  }
  function makeWhy(goal, q, st){
    if(goal === 'stop') return q.o2 > 0.5 ? 'O₂ is still being used at ' + fmtPair(q.o2) + ' nmol/min. Electrons are still reaching O₂.' : '';
    if(goal === 'fast-noatp') return q.atp > 1 ? 'ATP is still being made (' + fmtPair(q.atp) + ' nmol/min). The protons are still going through the synthase.' : 'O₂ use is only ' + fmtPair(q.o2) + ' nmol/min. The chain is not running flat out.';
    if(goal === 'slow-ample') return !st.adp ? 'Add ADP: the question asks for a slow chain while ADP is there.' : 'O₂ use is ' + fmtPair(q.o2) + ' nmol/min. ' + (q.o2 > 25 ? 'Still fast: the protons have an easy way back.' : 'Nothing is running at all: keep the chain going.');
    if(goal === 'past-i') return !st.add.rotenone ? 'Complex I is not blocked yet. Add rotenone.' : 'O₂ use is ' + fmtPair(q.o2) + ' nmol/min. Rotenone stops NADH electrons at Complex I; which fuel gets in past it?';
    if(goal === 'high-force') return !st.adp ? 'Add ADP: the question asks for a high force with ADP in the chamber.' : q.o2 < 0.5 ? 'Nothing is running, so the force has fallen to nothing. Keep the chain going.' : 'The force is ' + mv(q.dp) + '. With ADP about, something is letting protons back through the synthase.';
    return 'ATP is being made at ' + (q.atp > 1 ? fmtPair(q.atp) : '0') + ' nmol/min. ' + (st.fuel !== 'nadh' ? 'Which fuel pumps more protons per pair?' : 'What else do the protons need before they can run back through the synthase?');
  }

  M.electronTransportLab = {
    FUEL: FUEL, ADDS: ADDS, ADD: ADD, H_PER_PAIR: H_PER_PAIR, H_PER_ATP: H_PER_ATP, DP4: DP4, ORDER: ORDER, GOALS: GOALS,
    fresh: fresh, clone: clone, sites: sites, steady: steady, chain: chain, redox: redox,
    pumpAt: pumpAt, synAt: synAt, leakAt: leakAt, uncAt: uncAt, backAt: backAt,
    num: num, mv: mv, rate: rate, fmt: fmtPair, readNum: readNum, added: added,
    TYPES: TYPES, generate: generate, check: check, traceRun: traceRun, goalOf: goalOf
  };
})(typeof window !== 'undefined' ? window : globalThis);
