/* Loop of Henle Lab model: HphMath.loopOfHenleLab (docs/tools-v2-loop-of-henle-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/humanphysiology-tool-checks/loop-of-henle-lab.mjs) and the test run this code.

   The notes' paper model, with the two moves the student makes:
     PUMP   at each level the thick ascending limb holds a step of 200 mOsm/L against the tissue beside it: the average of the two
            goes up by half a step in the tissue and down by half a step in the limb. The descending limb lets water out until it
            matches the tissue.
     FLOW   every box of fluid moves on by one: new fluid of 300 enters the top of the descending limb, the box at the bend turns
            into the ascending limb, and the box at the top of the ascending limb leaves the loop.
   After each round the blood of the vasa recta carries a share of each level back toward 300 (strong in the cortex, weak at the tip).
   Without that loss the paper model never stops climbing; with it the tissue settles near the course's own 1200 mOsm/L at the tip.
     B, PRESETS, state(o), round(st), steady(st), out(st), urine(st), says(st), TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.HphMath;
  if(!M) return;
  var B = {
    plasma: 300, step: 200, LEN: { short: 4, usual: 6, long: 7 },
    w0: 0.88, wr: 0.73, wfloor: 0.14,          // how much of each level the blood carries off per round: w0 x wr^depth, never under wfloor
    fast: 2.2,                                 // "fast blood flow" multiplies that
    minOut: 60, minUrine: 50
  };
  function num(x, d){ var s = +(+x).toFixed(d == null ? 0 : d), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function state(o){
    o = o || {}; var len = o.len || 'usual', n = B.LEN[len];
    var st = { len: len, n: n, pumps: o.pumps === false ? false : true, fast: !!o.fast, adh: o.adh === false ? false : true, leaky: !!o.leaky, phase: o.phase || 'flow', rounds: o.rounds || 0,
      I: o.I ? o.I.slice(0, n) : null, A: o.A ? o.A.slice(0, n) : null, D: o.D ? o.D.slice(0, n) : null, left: o.left == null ? B.plasma : o.left };
    if(!st.I || st.I.length !== n){ st.I = []; st.A = []; st.D = []; for(var i = 0; i < n; i++){ st.I.push(B.plasma); st.A.push(B.plasma); st.D.push(B.plasma); } st.rounds = 0; st.phase = 'flow'; st.left = B.plasma; }
    return st;
  }
  function copy(st){ return state({ len: st.len, pumps: st.pumps, fast: st.fast, adh: st.adh, leaky: st.leaky, phase: st.phase, rounds: st.rounds, I: st.I, A: st.A, D: st.D, left: st.left }); }
  function wash(st, i){ return Math.min(0.98, (st.fast ? B.fast : 1) * Math.max(B.wfloor, B.w0 * Math.pow(B.wr, i))); }
  /* ---- the two moves */
  function pump(st){
    var i, avg;
    // the "what if": with water let through the rising limb as well, water follows the salt out, so no difference is left
    // between the limb and the tissue and there is no step to multiply
    if(st.leaky){ for(i = 0; i < st.n; i++){ avg = (st.A[i] + st.I[i]) / 2; st.I[i] = avg; st.A[i] = avg; st.D[i] = avg; } st.phase = 'pump'; return st; }
    if(st.pumps) for(i = 0; i < st.n; i++){ avg = (st.A[i] + st.I[i]) / 2; st.I[i] = avg + B.step / 2; st.A[i] = avg - B.step / 2; }
    for(i = 0; i < st.n; i++) st.D[i] = st.I[i];                               // water leaves the falling limb until it matches the tissue
    st.phase = 'pump'; return st;
  }
  function flow(st){
    var i, out = st.A[0];
    for(i = 0; i < st.n - 1; i++) st.A[i] = st.A[i + 1];
    st.A[st.n - 1] = st.D[st.n - 1];
    for(i = st.n - 1; i > 0; i--) st.D[i] = st.D[i - 1];
    st.D[0] = B.plasma;
    for(i = 0; i < st.n; i++) st.I[i] = st.I[i] - wash(st, i) * (st.I[i] - B.plasma);
    st.left = out; st.phase = 'flow'; st.rounds++; return st;
  }
  function round(st){ return flow(pump(st)); }
  function steady(st, rounds){ var q = copy(st), i; for(i = 0; i < (rounds || 900); i++) round(q); return q; }
  function after(st, rounds){ var q = copy(st), i; for(i = 0; i < rounds; i++) round(q); return q; }
  /* the fluid that has left the loop: the thick limb goes on pumping against the cortex, so it leaves dilute */
  function fresh(st){ return st.rounds === 0 && st.phase === 'flow' && st.I.every(function(v){ return v === B.plasma; }); }
  function out(st){ return fresh(st) ? B.plasma : Math.max(B.minOut, st.pumps && !st.leaky ? st.I[0] - B.step : st.I[0]); }
  /* the collecting duct runs back down through the tissue: with ADH the water leaves and the urine ends at the tip's value */
  function urine(st){ return fresh(st) ? B.plasma : st.adh ? Math.max(out(st), st.I[st.n - 1]) : Math.max(B.minUrine, out(st) - 50); }
  function tip(st){ return st.I[st.n - 1]; }
  /* the notes' own loop: tissue from C in the cortex to T at the tip, just pumped */
  function notes(C, T, o){ var n = B.LEN[(o && o.len) || 'usual'], I = [], i; for(i = 0; i < n; i++) I.push(C + (T - C) * i / (n - 1)); return Object.assign({ I: I, A: I.map(function(v){ return v - B.step; }), D: I.slice(), phase: 'pump', rounds: 1 }, o || {}); }
  function range(st){ return tip(st) - st.I[0]; }

  var PRESETS = [
    { id: 'fresh', tab: 'Fresh start', s: {}, fresh: true },
    { id: 'short', tab: 'A short loop', s: { len: 'short' }, fresh: true },
    { id: 'long', tab: 'A long loop', s: { len: 'long' }, fresh: true },
    { id: 'blocked', tab: 'Pumps blocked', s: { pumps: false } },
    { id: 'fast', tab: 'Fast blood flow', s: { fast: true } },
    { id: 'noadh', tab: 'ADH off', s: { adh: false } }
  ];
  function preset(id){ return PRESETS.filter(function(p){ return p.id === id; })[0] || PRESETS[0]; }
  function which(st){
    if(st.leaky) return '';
    if(!st.pumps) return 'blocked'; if(st.fast) return 'fast'; if(!st.adh) return 'noadh';
    if(st.len === 'short') return 'short'; if(st.len === 'long') return 'long';
    return st.rounds === 0 ? 'fresh' : '';
  }

  /* ---- the line under the picture. [[t|...]] the tissue, [[u|...]] the urine, [[s|...]] the salt */
  /* D: the numbers drawn at this moment, while a move is still easing in; the sentence then gives those */
  function says(st, D){
    var real = st; if(D){ st = copy(real); st.I = D.I.slice(); st.A = D.A.slice(); }
    var t = tip(st), o = out(st), u = urine(st), pumped = st.phase === 'pump', first = st.rounds === 0 && !pumped;
    if(first) return 'Everything is at ' + num(B.plasma) + ' mOsm/L, like plasma. Pull the lever to pump, let it go to let the fluid move on.';
    // near: compared with the same half of the round once it has run for ever; flat: no gradient is left to speak of
    var end = steady(st, 400); if(pumped) pump(end); var near = Math.abs(tip(real) - tip(end)) < 12, flat = range(real) < 6;
    var a = !pumped ? 'The fluid moved on by one box, with new fluid of ' + num(B.plasma) + ' at the top. The box that left ends at [[u|' + num(o) + ' mOsm/L]]' + (st.pumps && !st.leaky ? ', as the pumps in the cortex go on working on it.' : '.')
      : st.leaky ? 'You pumped, but water followed the salt out of the rising limb, so at every level the limb and the tissue beside it hold the same.'
      : !st.pumps ? 'The pumps are blocked, so no salt was moved. Water still left the falling limb until it matched the tissue.'
      : 'You pumped: at every level the rising limb now sits [[s|' + num(st.I[0] - st.A[0]) + ' mOsm/L]] below the tissue beside it, and water left the falling limb until it matched the tissue.';
    var b = (st.rounds ? ' After ' + num(st.rounds) + ' round' + (st.rounds === 1 ? '' : 's') + ' the' : ' The') + ' tissue runs from [[t|' + num(st.I[0]) + ']] in the cortex to [[t|' + num(t) + ' mOsm/L]] at the tip';
    if(st.leaky) b += flat ? ', so there is no gradient' : ', and what was built is washing away';
    else if(!st.pumps) b += flat ? ', so there is no gradient left' : ', and with the pumps blocked the blood is washing the rest of it away';
    else if(near) b += st.fast ? ', and it stays that low: the fast blood carries off as much as the pumps add' : ', which is as far as this loop goes: every round the blood carries off as much as the pumps add';
    else b += tip(real) > tip(end) ? ', and it is washing down' + (st.fast ? ', because fast blood carries off more than the pumps add' : '') : ', and it is still climbing';
    b += '. The urine ends at [[u|' + num(u) + ' mOsm/L]]' + (st.adh ? ', as concentrated as the tip' : ', because without ADH the duct keeps the water in') + '.';
    return a + b;
  }

  /* ================================================================ Test yourself */
  var T0 = 'loop-of-henle-countercurrent', T1 = 'adh-urine-concentration';
  var TYPES = [
    { value: 'next', label: 'The next step at one level' }, { value: 'leaves', label: 'What crosses this wall' }, { value: 'after', label: 'Pump, flow, pump again' },
    { value: 'flat', label: 'What changes the gradient' }, { value: 'urine', label: 'Urine with and without ADH' }, { value: 'dilute', label: 'Dilute or concentrated, and where' }
  ];
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function whys(L){ var w = {}; L.forEach(function(x){ if(x[2]) w[x[0]] = x[2]; }); return w; }
  function slips(key, tol, L){ var seen = []; return L.filter(function(m){ var ok = isFinite(m.value) && Math.abs(m.value - key) > 2.01 * tol && !seen.some(function(v){ return Math.abs(v - m.value) <= tol; }); if(ok) seen.push(m.value); return ok; }); }
  var GEN = {
    // one level, one pump: the average, then half a step each way
    next: function(r){
      var A = r.int(7, 28) * 20, I = A + r.int(0, 9) * 20, ask = r.pick(['tissue', 'tissue', 'limb', 'avg']);
      var avg = (A + I) / 2, Inew = avg + B.step / 2, Anew = avg - B.step / 2;
      var key = ask === 'tissue' ? Inew : ask === 'limb' ? Anew : avg, tol = 6;
      return { type: 'next', topic: T0, practice: '2', level: 'apply', diff: 2, ask: ask, A: A, I: I, key: key, tol: tol, unit: 'mOsm/L',
        lab: ask === 'tissue' ? 'The tissue at that level' : ask === 'limb' ? 'The rising limb at that level' : 'The average of the two',
        text: 'At one level of an invented loop the rising limb holds ' + num(A) + ' mOsm/L and the tissue beside it ' + num(I) + ' mOsm/L. The pumps now move salt out until there is a step of ' + num(B.step) + ' mOsm/L between them, with as much going up as goes down. ' +
          (ask === 'tissue' ? 'What does the tissue reach?' : ask === 'limb' ? 'What does the rising limb come down to?' : 'What is the average the step is built around?'),
        todo: 'Take the average of the two, then go half a step up and half a step down.',
        slips: slips(key, tol, [{ value: ask === 'tissue' ? avg + B.step : avg - B.step, why: 'The step is shared: half of it goes up and half goes down.' },
          { value: ask === 'tissue' ? I + B.step : ask === 'limb' ? A - B.step : A + B.step, why: 'Start from the average of the two, not from one of them.' },
          { value: ask === 'tissue' ? Anew : Inew, why: 'That is the other side of the step.' }]),
        hints: ['The average is (' + num(A) + ' + ' + num(I) + ') ÷ 2.', 'Then ' + num(avg) + ' ' + (ask === 'limb' ? '−' : '+') + ' ' + num(B.step / 2) + (ask === 'avg' ? ' is one side of the step; the question asks for the average itself.' : '.')],
        solution: ['The average: (' + num(A) + ' + ' + num(I) + ') ÷ 2 = ' + num(avg) + ' mOsm/L.',
          'A step of ' + num(B.step) + ' around it: ' + num(Inew) + ' in the tissue and ' + num(Anew) + ' in the rising limb.',
          ask === 'avg' ? 'The average itself is ' + num(key) + '.' : 'So the answer is ' + num(key) + ' mOsm/L. The pump can hold this much of a difference at any one level; the gradient from top to tip is built by repeating it.'] };
    },
    // which wall lets what through. The vessels swap: on the way down the blood loses water AND gains salt, on the way up the reverse
    leaves: function(r){
      var k = r.pick(['down', 'up', 'duct', 'dry', 'vdown', 'vup']);
      var Q = { down: 'What mainly crosses the wall of the falling limb?', up: 'What mainly crosses the wall of the rising limb?', duct: 'ADH is high. What mainly crosses the wall of the collecting duct?',
        dry: 'There is no ADH. What mainly crosses the wall of the last stretches, down to the collecting duct?', vdown: 'What crosses the wall of the blood vessels (vasa recta) on their way down into the salty tissue?', vup: 'What crosses the wall of the blood vessels (vasa recta) on their way back up out of the salty tissue?' };
      var key = { down: 'water', up: 'salt', duct: 'water', dry: 'salt', vdown: 'in', vup: 'outs' }[k];
      var TX = { water: 'Water leaves, and the salt stays in', salt: 'Salt leaves, and the water stays in', in: 'Water leaves and salt comes in', outs: 'Salt leaves and water comes in' };
      var SO = { down: 'The falling limb is full of water channels and lets very little salt through, so water leaves into the salty tissue and the fluid gets more concentrated on the way down.',
        up: 'The rising limb is watertight and salt leaves it, so the fluid in it gets more dilute on the way up and the tissue around it gets saltier.',
        duct: 'ADH puts water channels into the duct, so water leaves into the salty tissue. That is how the urine ends up concentrated.',
        dry: 'Without ADH the duct is nearly watertight, and the last stretches still take back some salt. So the urine ends even more dilute than the fluid that left the loop.',
        vdown: 'The wall of these vessels lets both through. On the way down the tissue is saltier than the blood, so water leaves the blood and salt enters it.',
        vup: 'The wall of these vessels lets both through. On the way up the blood is saltier than the tissue, so salt leaves the blood and water comes back in.' };
      var ves = k === 'vdown' || k === 'vup';
      var L = ['water', 'salt', 'in', 'outs'].map(function(x){ return x === key ? [x, TX[x]] : [x, TX[x],
        ves ? (x === 'water' || x === 'salt' ? 'These vessels hold nothing back: both water and salt cross their wall, each toward where there is less of it.' : 'That is the other half of the trip. Compare the blood with the tissue it is running into.')
          : x === 'in' || x === 'outs' ? 'Trading one for the other is what the blood vessels beside the loop do. This wall mainly lets one of the two through.'
          : x === 'water' ? 'This wall is nearly watertight, so the water stays in.' : 'This wall is open to water, and the salty tissue outside draws it.']; });
      return { type: 'leaves', show: notes(300, 1200, { adh: k !== 'dry' }), topic: k === 'duct' || k === 'dry' ? T1 : T0, practice: '3', level: 'recall', diff: ves || k === 'dry' ? 3 : 1, kind: k, answer: key, key: key,
        text: (k === 'dry' ? 'An invented kidney. ' : 'An invented kidney with every part working. ') + Q[k], todo: 'Ask which of the two the wall lets through, and which way it is drawn.',
        options: opts(r, L), whys: whys(L),
        hints: ves ? ['These walls let both water and salt through, with no pump.', k === 'vdown' ? 'Going down, the tissue outside is saltier than the blood.' : 'Going up, the tissue outside is less salty than the blood that comes from the tip.']
          : ['Ask what the wall of that part lets through.', { down: 'The falling limb is full of water channels.', up: 'The rising limb is watertight.', duct: 'ADH puts water channels into the duct’s wall.', dry: 'Without ADH there are almost no water channels, but the salt pumps go on working.' }[k]],
        solution: [SO[k], ves ? 'So the blood trades with itself around the hairpin, and it leaves only a little saltier than it came: the gradient stays.' : k === 'duct' || k === 'dry' ? 'ADH opens and shuts the way for water. The gradient it uses was made by the loop.' : 'Swapping the two limbs is the commonest slip: the falling limb drops water, the rising limb lets out salt.'] };
    },
    // pump, flow, pump again at the two deepest levels: small enough to do on paper, and it shows why the tip climbs fastest
    after: function(r){
      var len = r.pick(['short', 'usual', 'long']), n = B.LEN[len], ask = r.pick(['tip', 'tip', 'limb', 'above']);
      var I2 = r.int(20, 34) * 20, A2 = I2 - r.int(0, 4) * 20, I1 = I2 - r.int(1, 5) * 20, A1 = Math.max(200, I1 - r.int(2, 8) * 20);   // 2 is the tip, 1 the level above it
      var a1 = (A1 + I1) / 2, a2 = (A2 + I2) / 2, h = B.step / 2, t2 = a2 + h, l2 = a2 - h, t1 = a1 + h;
      var up = (t1 + l2) / 2, tip2 = t2 + h, limb2 = t2 - h, above = up + h;
      var key = ask === 'tip' ? tip2 : ask === 'limb' ? limb2 : above, tol = 6;
      // the whole loop for the picture, as it stands at the end: the two levels of the words, and the ones above filled in up to the cortex
      var I = [], A = [], D = [], i; for(i = 0; i < n; i++) I[i] = i === n - 1 ? tip2 : i === n - 2 ? above : Math.round(320 + (above - 320) * i / (n - 2));
      for(i = 0; i < n; i++){ A[i] = I[i] - B.step; D[i] = I[i]; }
      return { type: 'after', topic: T0, practice: '2', level: 'apply', diff: 3, len: len, n: n, ask: ask, A1: A1, I1: I1, A2: A2, I2: I2, key: key, tol: tol, unit: 'mOsm/L',
        show: { len: len, I: I, A: A, D: D, phase: 'pump', rounds: 1, left: A[0] },
        lab: ask === 'tip' ? 'The tissue at the tip' : ask === 'limb' ? 'The rising limb at the tip' : 'The tissue one level above the tip',
        text: 'The two deepest levels of an invented loop with ' + n + ' levels. At the tip: rising limb ' + num(A2) + ' and tissue ' + num(I2) + ' mOsm/L. One level above: rising limb ' + num(A1) + ' and tissue ' + num(I1) + '. The pumps make their step of ' + num(B.step) +
          ', the fluid moves on by one box, and the pumps make their step again. Leave the blood out of it. ' + { tip: 'What is the tissue at the tip now?', limb: 'What does the rising limb hold at the tip now?', above: 'What is the tissue one level above the tip now?' }[ask],
        todo: 'Pump: average, then ' + num(h) + ' up and ' + num(h) + ' down. Flow: the falling limb, which matches the tissue, turns the bend into the rising limb.',
        slips: slips(key, tol, [{ value: ask === 'tip' ? t2 : ask === 'limb' ? l2 : t1, why: 'That is after the first pump. The fluid then moves on, and the pumps work once more.' },
          { value: ask === 'tip' ? t2 + B.step : ask === 'above' ? up + B.step : t2 - B.step, why: 'The step is shared: half of it goes up and half goes down.' },
          { value: ask === 'tip' ? limb2 : ask === 'limb' ? tip2 : up - h, why: 'That is the other side of the step.' },
          { value: ask === 'above' ? tip2 : above, why: 'That is the other level. Read again which one is asked for.' }]),
        hints: ask === 'above' ? ['First pump: one level above, ' + num(a1) + ' ± ' + num(h) + '; at the tip, ' + num(a2) + ' ± ' + num(h) + '.', 'When the fluid moves on, the rising limb one level above gets the box that was at the tip.']
          : ['First pump at the tip: the average is (' + num(A2) + ' + ' + num(I2) + ') ÷ 2, then half a step each way.', 'The falling limb matches the tissue. When the fluid moves on, that box turns the bend, so the rising limb at the tip starts level with the tissue.'],
        solution: ask === 'above' ? ['First pump. One level above: average ' + num(a1) + ', so the tissue goes to ' + num(t1) + '. At the tip: average ' + num(a2) + ', so the rising limb goes to ' + num(l2) + '.',
            'Flow. The box of ' + num(l2) + ' moves up from the tip, beside tissue of ' + num(t1) + '.', 'Second pump. The average is ' + num(up) + ', so the tissue goes to ' + num(above) + ' and the rising limb to ' + num(up - h) + '.']
          : ['First pump at the tip: average ' + num(a2) + ', so the tissue goes to ' + num(t2) + ' and the falling limb matches it.', 'Flow. That box of ' + num(t2) + ' turns the bend, so both sides are at ' + num(t2) + '.',
            'Second pump: ' + num(tip2) + ' in the tissue and ' + num(limb2) + ' in the rising limb. The tip climbs because the fluid that rounds the bend was concentrated on the way down.'] };
    },
    // what flattens it, and what makes it steeper
    flat: function(r){
      var ALL = ['pump', 'fast', 'short', 'leak', 'long', 'slow'], k = r.pick(ALL);
      var ASK = { pump: 'the pumps of the rising limb are blocked', fast: 'blood runs through the medulla much faster than usual', short: 'only short loops are left', leak: 'water is let through the wall of the rising limb as well as salt',
        long: 'the loops reach deeper than usual', slow: 'blood runs through the medulla more slowly than usual' };
      var ANS = { pump: 'It flattens, because no salt is pumped into the tissue any more', fast: 'It flattens, because the blood carries more salt away', short: 'It is smaller, because the step is repeated over fewer levels', leak: 'It flattens, because water follows the salt out of the rising limb',
        long: 'It gets larger, because the step is repeated over more levels', slow: 'It gets larger, because the blood carries less salt away' };
      var WHY = { pump: 'With no pump there is no step at any level, so there is nothing to multiply.', fast: 'Fast blood has less time to trade with itself around the hairpin, so it leaves with more of the salt.',
        short: 'A short loop has fewer levels to repeat the step in, so it reaches a lower value at its tip.', leak: 'If water follows the salt out of the rising limb, the fluid in it never goes dilute and no step can be held.',
        long: 'A longer loop repeats the same step over more levels, so its tip gets saltier.', slow: 'Slow blood has more time to give back on the way up what it took in on the way down, so more salt stays.' };
      var NOT = { pump: 'The pumps still move salt here. Something else has changed.', fast: 'The blood does not run faster here. Read again what has changed.', short: 'The loops are not shorter here. Read again what has changed.', leak: 'The rising limb is still watertight here. Something else has changed.',
        long: 'The loops are not longer here. Read again what has changed.', slow: 'The blood does not run slower here. Read again what has changed.' };
      var set = [k].concat(M.shuffle(r, ALL.filter(function(x){ return x !== k; })).slice(0, 3));
      var L = set.map(function(x){ return x === k ? [x, ANS[x]] : [x, ANS[x], NOT[x]]; });
      return { type: 'flat', topic: T0, practice: '3', level: 'analyze', diff: 2, kind: k, answer: k, key: k, text: 'In an invented kidney, ' + ASK[k] + ', and nothing else changes. What happens to the gradient from the cortex to the tip, and why?',
        todo: 'Ask what the change does: to the step, to the number of levels, or to what the blood carries off.',
        options: opts(r, L), whys: whys(L), hints: ['A gradient needs a step at each level, repeated down the loop, and blood slow enough to leave it alone.', 'Which of those three has changed here?'],
        solution: [WHY[k], 'The gradient is made by repeating a small step, and it stays only as far as the blood leaves it alone.'] };
    },
    // the urine at the end, with ADH and without, and the volume a day's solute needs at that concentration
    urine: function(r){
      var len = r.pick(['short', 'usual', 'usual']), adh = r() < 0.5, n = r.int(4, 60), ask = r.pick(['conc', 'vol']), day = r.int(9, 18) * 50;
      var st = after(state({ len: len, adh: adh }), n), T = Math.round(tip(st)), O = Math.round(out(st)), U = adh ? T : O - 50, vol = ask === 'vol', key = vol ? day / U : U, tol = vol ? Math.max(0.02, key * 0.025) : 6;
      return { type: 'urine', topic: T1, practice: '2', level: 'apply', diff: vol ? 3 : 2, len: len, adh: adh, n: n, ask: ask, day: day, key: key, tol: tol, dec: vol ? 2 : 0, unit: vol ? 'L' : 'mOsm/L', lab: vol ? 'Urine in a day' : 'The urine',
        show: { len: len, adh: adh, I: st.I, A: st.A, D: st.D, phase: st.phase, rounds: st.rounds, left: st.left },
        text: 'In an invented kidney the tissue at the tip is ' + num(T) + ' mOsm/L and the fluid leaving the loop is ' + num(O) + ' mOsm/L. ' +
          (adh ? 'ADH is high, so the collecting duct is wide open to water.' : 'There is no ADH, so the collecting duct is watertight, and the last stretches take back enough salt to lower the fluid by another 50 mOsm/L.') +
          (vol ? ' This person has to pass ' + num(day) + ' mOsm of solute a day. How many liters of urine does that take?' : ' How concentrated is the urine?'),
        todo: vol ? 'Find the concentration of the urine first. Then volume = solute ÷ concentration.' : 'Ask first whether water can leave the duct as it runs down past the salty tissue.',
        slips: slips(key, tol, vol ? [{ value: day / (adh ? O : T), why: adh ? 'With ADH the urine does not stay as it left the loop: water leaves the duct on the way down.' : 'Without ADH the water cannot leave, so the urine never reaches the tissue’s concentration.' },
            { value: U / day, why: 'Upside down. Divide the solute by the concentration.' }, { value: day / U * 1000, why: 'That is in milliliters. The answer is wanted in liters.' }].concat(adh ? [] : [{ value: day / O, why: 'The last stretches take back more salt after the loop: lower the concentration first.' }])
          : [{ value: adh ? O : T, why: adh ? 'That is the fluid as it leaves the loop. The duct then runs back down past the salty tissue.' : 'The water cannot leave without ADH, so the urine never reaches the tissue’s value.' },
            { value: B.plasma, why: 'The urine is only near plasma when nothing is working: here the loop has made a gradient.' }].concat(adh ? [] : [{ value: O, why: 'That is the fluid as it leaves the loop. The last stretches then take back more salt.' }, { value: O + 50, why: 'Taking salt back makes the fluid more dilute, not more concentrated.' }])),
        hints: [adh ? 'With water channels open, water leaves the duct until it matches the tissue around it.' : 'With the duct shut to water, only salt leaves, so the fluid gets more dilute still.', vol ? 'mOsm ÷ mOsm/L gives liters.' : adh ? 'The last tissue the duct passes is the tip.' : 'Start from the fluid that left the loop and take the last salt off.'],
        solution: [adh ? 'The duct runs down to tissue of ' + num(T) + ' mOsm/L, and with ADH water leaves until the urine matches it: ' + num(U) + ' mOsm/L.' : 'Without ADH the water stays in, and taking back salt lowers ' + num(O) + ' by 50: ' + num(U) + ' mOsm/L.']
          .concat(vol ? ['Volume: ' + num(day) + ' ÷ ' + num(U) + ' = ' + num(key, 2) + ' L a day.'] : []).concat(['The loop makes the gradient; ADH decides whether the duct uses it.']) };
    },
    // where the fluid is most dilute, most concentrated, or the same all the way round
    dilute: function(r){
      var ask = r.pick(['dilute', 'dilute', 'salty']), set = r.pick(['on', 'on', 'on', 'off', 'leak']), T = r.int(12, 24) * 50, C = r.int(29, 34) * 10, O = C - B.step;
      var L = [['start', 'As it enters the falling limb, at the top'], ['bend', 'At the bend, deepest in the kidney'], ['end', 'As it leaves the rising limb, back at the top'], ['same', 'Nowhere: it is the same all the way round']];
      var key = set !== 'on' ? 'same' : ask === 'dilute' ? 'end' : 'bend', w = ask === 'dilute' ? 'most dilute' : 'most concentrated';
      var WHY = set === 'on' ? { start: 'It comes in at ' + num(B.plasma) + ' mOsm/L, like plasma: neither the most dilute nor the most concentrated.', bend: 'At the bend the fluid has lost water all the way down, so it is at its most concentrated.',
          end: 'The rising limb gives up salt and keeps its water, so at the top the fluid is at its most dilute.', same: 'The two limbs let different things through, so the fluid changes on the way down and again on the way up.' }
        : { start: 'It comes in at ' + num(B.plasma) + ' mOsm/L. Does anything change it after that?', bend: 'For that the tissue at the tip has to be saltier than the fluid. Read what the tissue holds.', end: 'For that salt has to leave the rising limb while the water stays in. Read what has changed.' };
      var L2 = L.map(function(x){ return x[0] === key ? x : x.concat([WHY[x[0]]]); });
      return { type: 'dilute', show: set === 'on' ? notes(C, T) : { pumps: set !== 'off', leaky: set === 'leak', I: [300, 300, 300, 300, 300, 300], A: [300, 300, 300, 300, 300, 300], D: [300, 300, 300, 300, 300, 300], phase: 'pump', rounds: 1 }, topic: T0, practice: '3', level: 'analyze', diff: set === 'on' ? 2 : 3, ask: ask, set: set, answer: key, key: key,
        text: 'Follow one box of fluid round an invented loop of Henle, from the top of the falling limb to the top of the rising limb. ' + { on: 'The pumps are working, and the tissue runs from ' + num(C) + ' in the cortex to ' + num(T) + ' mOsm/L at the tip.',
          off: 'The pumps have been blocked for hours, and the tissue has come back to ' + num(B.plasma) + ' mOsm/L from top to bottom.', leak: 'Water has been let through the wall of the rising limb for hours, and the tissue is at ' + num(B.plasma) + ' mOsm/L from top to bottom.' }[set] + ' Where is the fluid ' + w + '?',
        todo: 'Go down first, then up. Ask at each wall what leaves, and whether anything draws it.', options: opts(r, L2), whys: whys(L2),
        hints: ['Water leaves the falling limb only if the tissue outside is saltier than the fluid.', 'Losing water concentrates the fluid; losing salt while the water stays in dilutes it.'],
        solution: set === 'on' ? ['Down the falling limb water leaves until the fluid matches the tissue, so it is most concentrated at the bend, about ' + num(T) + ' mOsm/L.', 'Up the rising limb salt leaves and water cannot follow, so it is most dilute where it leaves the loop, about ' + num(O) + ' mOsm/L here.',
            '"The loop makes the urine concentrated" is the usual slip: the loop hands on dilute fluid, and the collecting duct does the last step.']
          : ['The fluid comes in at ' + num(B.plasma) + ' and the tissue is at ' + num(B.plasma) + ', so nothing draws water out on the way down.', set === 'off' ? 'With no pump no salt is moved on the way up, so nothing dilutes it either.' : 'On the way up water follows the salt out, so the fluid never goes dilute.', 'It is ' + num(B.plasma) + ' mOsm/L all the way round: no gradient, and no dilute fluid.'] };
    }
  };
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = /^(?:about|=|~|≈)?\s*([-−]?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d+)?)\s*(mosm\/l|mosmol\/l|mosm\/kg|mosmol\/kg|mosm|liters?|litres?|l|ml)?\.?$/i.exec(s); if(!m || !/\d/.test(m[1])) return NaN; return { v: +m[1].replace(/,/g, '').replace('−', '-'), u: (m[2] || '').toLowerCase() }; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one.'] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number first.'] }; if(typeof n === 'number') return { blank: true, why: ['This box reads a number, with or without its unit.'] };
    var x = n.v; if(p.unit === 'L' && n.u === 'ml') x /= 1000;
    if(n.u && (p.unit === 'L') !== /^(ml|l)/.test(n.u)) return { blank: true, why: ['The answer is wanted in ' + p.unit + '.'] };
    if(Math.abs(x - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(x - p.slips[i].value) <= Math.max(p.tol * 0.8, Math.abs(p.slips[i].value) * 0.012)) return { ok: false, why: [p.slips[i].why] };
    if(p.key && Math.abs(x - p.key) <= Math.abs(p.key) * 0.08) return { ok: false, why: ['Close. Work it through once more and keep every digit.'] };
    return { ok: false, why: [x > p.key ? 'Too large. Work through the steps once more.' : 'Too small. Work through the steps once more.'] };
  }

  M.register('loopOfHenleLab', { B: B, PRESETS: PRESETS, TYPES: TYPES, num: num, clamp: clamp, state: state, copy: copy, wash: wash, pump: pump, flow: flow, round: round, steady: steady, after: after, notes: notes, fresh: fresh,
    out: out, urine: urine, tip: tip, range: range, preset: preset, which: which, says: says, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
