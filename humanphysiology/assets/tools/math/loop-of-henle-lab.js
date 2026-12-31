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
  function out(st){ return Math.max(B.minOut, st.pumps && !st.leaky ? st.I[0] - B.step : st.I[0]); }
  /* the collecting duct runs back down through the tissue: with ADH the water leaves and the urine ends at the tip's value */
  function urine(st){ return st.adh ? Math.max(out(st), st.I[st.n - 1]) : Math.max(B.minUrine, out(st) - 50); }
  function tip(st){ return st.I[st.n - 1]; }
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
  function says(st){
    var t = tip(st), o = out(st), u = urine(st), first = st.rounds === 0, near = Math.abs(t - tip(steady(st, 400))) < 12;
    var a = first ? 'Everything is at ' + num(B.plasma) + ' mOsm/L, like plasma. Pull the lever to pump, let it go to let the fluid move on.'
      : st.phase === 'pump' ? 'You pumped: at every level the rising limb now sits [[s|' + num(B.step) + ' mOsm/L]] below the tissue beside it, and water left the falling limb until it matched the tissue.'
      : 'The fluid moved on by one box, new fluid of ' + num(B.plasma) + ' came in at the top, and [[u|' + num(o) + ' mOsm/L]] left the loop.';
    var b = first ? '' : ' After ' + num(st.rounds) + ' round' + (st.rounds === 1 ? '' : 's') + ' the tissue runs from [[t|' + num(st.I[0]) + ']] in the cortex to [[t|' + num(t) + ' mOsm/L]] at the tip';
    if(!first){
      if(!st.pumps) b += ', and with the pumps blocked the blood is washing what is left of it away';
      else if(st.fast) b += ', and the fast blood flow is washing it away as fast as you make it';
      else if(st.leaky) b += ', and with water let through the rising limb as well nothing stays dilute, so no gradient is made';
      else if(near) b += ', which is as far as this loop goes: every round the blood carries off as much as the pumps add';
      else b += ', and it is still climbing';
      b += '. The urine ends at [[u|' + num(u) + ' mOsm/L]]' + (st.adh ? ', as concentrated as the tip' : ', because without ADH the duct keeps the water in') + '.';
    }
    return a + b;
  }

  /* ================================================================ Test yourself */
  var T0 = 'loop-of-henle-countercurrent', T1 = 'adh-urine-concentration';
  var TYPES = [
    { value: 'next', label: 'The next step at one level' }, { value: 'leaves', label: 'What leaves this limb' }, { value: 'after', label: 'How far it has climbed' },
    { value: 'flat', label: 'What flattens the gradient' }, { value: 'urine', label: 'Urine with and without ADH' }, { value: 'dilute', label: 'Where the fluid is most dilute' }
  ];
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function whys(L){ var w = {}; L.forEach(function(x){ if(x[2]) w[x[0]] = x[2]; }); return w; }
  function slips(key, tol, L){ var seen = []; return L.filter(function(m){ var ok = isFinite(m.value) && Math.abs(m.value - key) > 2.01 * tol && !seen.some(function(v){ return Math.abs(v - m.value) <= tol; }); if(ok) seen.push(m.value); return ok; }); }
  var NAMES = ['Nadia', 'Omar', 'Ines', 'Tobias', 'Leila', 'Bram', 'Sofia', 'Kwame'];
  function who(r){ return r.pick(NAMES); }
  var GEN = {
    // one level, one pump: the average, then half a step each way
    next: function(r){
      var A = r.int(5, 23) * 25, I = A + r.pick([0, 25, 50, 100, 150, 200]), ask = r.pick(['tissue', 'tissue', 'limb', 'avg']);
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
    // which wall lets what through
    leaves: function(r){
      var k = r.pick(['down', 'up', 'duct', 'vasa']), w = who(r);
      var Q = { down: 'the falling limb', up: 'the rising limb', duct: 'the collecting duct with ADH working', vasa: 'the blood vessels that run beside the loop' };
      var L = [['water', 'Water, into the salty tissue'], ['salt', 'Salt, into the tissue, while water stays in'], ['both', 'Salt and water together, so the fluid inside does not change'], ['none', 'Nothing crosses the wall here']];
      var key = { down: 'water', up: 'salt', duct: 'water', vasa: 'both' }[k];
      L = L.map(function(x){ return x[0] === key ? x : x.concat([{ water: 'Water follows the salt only where the wall lets it through: the falling limb and, with ADH, the collecting duct.',
        salt: 'Salt is pumped out of the rising limb. The falling limb lets water out instead.', both: 'If salt and water left together, the fluid inside would not change and no gradient could be made. That is what the blood vessels do.',
        none: 'Every part of this loop lets something through.' }[x[0]]]); });
      return { type: 'leaves', topic: T0, practice: '3', level: 'recall', diff: k === 'vasa' ? 3 : 1, kind: k, answer: key, key: key,
        text: 'In an invented kidney, what leaves ' + Q[k] + '?', todo: 'Each wall lets a different thing through. That is the whole trick.',
        options: opts(r, L), whys: whys(L),
        hints: ['Ask what the wall of that part lets through.', k === 'up' ? 'The rising limb is watertight.' : k === 'down' ? 'The falling limb is full of water channels.' : k === 'duct' ? 'ADH puts water channels into the duct’s wall.' : 'The vessels have to take back everything the tubules give up, without taking the gradient with them.'],
        solution: [{ down: 'The falling limb lets water out into the salty tissue, so the fluid in it gets more concentrated on the way down.',
          up: 'The rising limb is watertight and pumps salt out, so the fluid in it gets more dilute on the way up and the tissue around it gets saltier.',
          duct: 'With ADH the duct lets water out into the salty tissue, which is how the urine ends up concentrated.',
          vasa: 'The vessels take up salt and water together on the way down and give most of it back on the way up, so they carry the reabsorbed fluid away without washing the gradient out.' }[k],
          'Swapping the two limbs is the commonest slip: the falling limb drops water, the rising limb lets out salt.'] };
    },
    // how far a given loop has climbed after n rounds, worked by the same rules
    after: function(r){
      var len = r.pick(['short', 'usual', 'usual', 'long']), n = r.int(2, 14), ask = r.pick(['tip', 'tip', 'range']);
      var st = after(state({ len: len }), n), key = ask === 'tip' ? tip(st) : range(st), tol = 14;
      return { type: 'after', topic: T0, practice: '2', level: 'apply', diff: 3, len: len, n: n, ask: ask, key: key, tol: tol, unit: 'mOsm/L', lab: ask === 'tip' ? 'The tissue at the tip' : 'From the cortex to the tip',
        text: 'An invented loop with ' + B.LEN[len] + ' levels starts with everything at ' + num(B.plasma) + ' mOsm/L. It is pumped and let flow ' + n + ' times, with the blood carrying its usual share away after each round. ' +
          (ask === 'tip' ? 'What does the tissue at the tip reach?' : 'How much higher is the tip than the cortex?'),
        todo: 'Each round is one pump and one flow; the blood takes part of it back each time.',
        slips: slips(key, tol, [{ value: B.plasma + B.step * n, why: 'A round does not add a whole step to the tip: the fluid moves on, and the blood carries part of it off.' },
          { value: B.plasma + B.step, why: 'That is one step. The point of the loop is that repeating the step builds something larger.' }, { value: ask === 'tip' ? range(st) : tip(st), why: 'That is the other number: one is the value at the tip, the other is the difference from the cortex.' }]),
        hints: ['Each round the pumps make a step of ' + num(B.step) + ' at every level, then the fluid moves on by one box.', 'Count the rounds on the picture in Explore: this loop reaches ' + num(tip(st)) + ' at the tip after ' + n + '.'],
        solution: ['Work it as the picture does: pump, flow, and the blood takes its share, ' + n + ' times over.', 'The tissue goes from ' + num(B.plasma) + ' to ' + num(tip(st)) + ' mOsm/L at the tip, with ' + num(st.I[0]) + ' in the cortex.',
          ask === 'range' ? 'So the gradient from the cortex to the tip is ' + num(key) + ' mOsm/L.' : 'Left running it settles near ' + num(tip(steady(state({ len: len }), 400))) + ', where the blood carries off as much as the pumps add.'] };
    },
    // what flattens it
    flat: function(r){
      var k = r.pick(['pump', 'fast', 'short', 'leak']), w = who(r);
      var L = [['pump', 'The pumps of the rising limb stop working'], ['fast', 'Blood runs through the medulla faster'], ['short', 'The loops are short and do not reach deep'], ['leak', 'Water is let through the rising limb as well']];
      var WHY = { pump: 'With no pump there is no step at any level, so there is nothing to multiply.', fast: 'Fast blood carries the salt away faster than the pumps put it there.',
        short: 'A short loop has fewer levels to repeat the step in, so it reaches a lower value at its tip.', leak: 'If water followed the salt out of the rising limb, the fluid in it would never go dilute and no step could be held.' };
      var text = 'In an invented kidney, ' + { pump: 'the pumps of the rising limb are blocked', fast: 'blood runs through the medulla much faster than usual', short: 'only short loops are left', leak: 'water is let through the wall of the rising limb as well as salt' }[k] + '. What happens to the gradient from the cortex to the tip, and why?';
      var ANS = { pump: 'It flattens, because no step is made at any level', fast: 'It flattens, because the blood carries the salt away as fast as the pumps add it', short: 'It is smaller, because the step is repeated over fewer levels', leak: 'It flattens, because the rising limb never goes dilute' };
      var L2 = ['pump', 'fast', 'short', 'leak'].map(function(x){ return x === k ? [x, ANS[x]] : [x, ANS[x], 'That is true of another change. Here ' + WHY[k].charAt(0).toLowerCase() + WHY[k].slice(1)]; });
      return { type: 'flat', topic: T0, practice: '3', level: 'analyze', diff: 2, kind: k, answer: k, key: k, text: text, todo: 'Ask what the change does to one round: the step, the flow, or the number of levels.',
        options: opts(r, L2), whys: whys(L2), hints: ['A gradient needs a step at each level, repeated down the loop, and blood slow enough to leave it alone.', 'Which of those three has changed here?'],
        solution: [WHY[k], 'The gradient is made by repeating a small step, so anything that takes away the step, the levels or the quiet blood flow takes away the gradient.'] };
    },
    // the urine at the end, with ADH and without
    urine: function(r){
      var len = r.pick(['short', 'usual', 'usual', 'long']), adh = r() < 0.5, n = r.int(6, 60), st = after(state({ len: len, adh: adh }), n);
      var key = urine(st), tol = 30;
      return { type: 'urine', topic: T1, practice: '2', level: 'apply', diff: 2, len: len, adh: adh, n: n, key: key, tol: tol, unit: 'mOsm/L', lab: 'The urine',
        text: 'An invented kidney has pumped and flowed ' + n + ' times. The tissue at the tip is ' + num(tip(st)) + ' mOsm/L and the fluid leaving the loop is ' + num(out(st)) + ' mOsm/L. ' +
          (adh ? 'ADH is high, so the collecting duct lets water through on its way down past that tissue. What is the urine?' : 'There is no ADH, so the collecting duct is nearly watertight and the last stretches take back more salt. What is the urine?'),
        todo: adh ? 'With ADH the duct comes to the same value as the tissue it passes.' : 'Without ADH the water stays in the duct.',
        slips: slips(key, tol, [{ value: adh ? out(st) : tip(st), why: adh ? 'That is the fluid as it leaves the loop. The duct then runs back down past the salty tissue.' : 'The water cannot leave without ADH, so the urine never reaches the tissue’s value.' },
          { value: B.plasma, why: 'The urine is only near plasma when nothing is working: here the loop has made a gradient.' }]),
        hints: [adh ? 'With water channels open, the duct can only come to the value of the tissue around it.' : 'With the duct shut to water, the urine stays about as dilute as the fluid that left the loop.', adh ? 'The tissue at the tip is ' + num(tip(st)) + '.' : 'The fluid leaving the loop is ' + num(out(st)) + ', and a little more salt is taken back after that.'],
        solution: [adh ? 'The duct runs down through tissue that reaches ' + num(tip(st)) + ' mOsm/L, and with ADH water leaves until the urine matches it.' : 'Without ADH the duct keeps its water, so the urine stays near the ' + num(out(st)) + ' mOsm/L that left the loop, and the last stretches take back a little more salt.',
          'So the urine is about ' + num(key) + ' mOsm/L. The gradient is made by the loop; ADH decides whether the duct uses it.'] };
    },
    // where the fluid is most dilute
    dilute: function(r){
      var ask = r.pick(['dilute', 'dilute', 'salty']), w = who(r);
      var L = [['start', 'As it enters the falling limb, at the top'], ['bend', 'At the bend, deepest in the kidney'], ['end', 'As it leaves the rising limb, back up at the top'], ['duct', 'In the collecting duct, at the tip']];
      var key = ask === 'dilute' ? 'end' : 'bend';
      var WHY = { start: 'It comes in at ' + num(B.plasma) + ' mOsm/L, like plasma: neither the most dilute nor the most concentrated.',
        bend: 'At the bend the fluid has lost water all the way down, so it is at its most concentrated.',
        end: 'The rising limb pumps salt out and keeps its water, so by the top the fluid is at its most dilute, about ' + num(100) + ' mOsm/L.',
        duct: 'With ADH the duct ends as concentrated as the tip, but that is after the loop, and the tissue is what sets it.' };
      var L2 = L.map(function(x){ return x[0] === key ? x : x.concat([WHY[x[0]]]); });
      return { type: 'dilute', topic: T0, practice: '3', level: 'analyze', diff: 2, ask: ask, answer: key, key: key,
        text: 'Follow one box of fluid round an invented loop of Henle, from the top of the falling limb to the top of the rising limb. Where is it ' + (ask === 'dilute' ? 'most dilute' : 'most concentrated') + '?',
        todo: 'Water leaves on the way down; salt leaves on the way up.', options: opts(r, L2), whys: whys(L2),
        hints: ['On the way down the fluid loses water. On the way up it loses salt and keeps its water.', 'Losing water concentrates it; losing salt dilutes it.'],
        solution: ['Down the falling limb water leaves, so the fluid is at its most concentrated at the bend.', 'Up the rising limb salt leaves and water cannot follow, so the fluid is at its most dilute where it leaves the loop, about 100 mOsm/L.',
          '"The loop makes the urine concentrated" is the usual slip: the loop hands on dilute fluid, and the collecting duct does the last step.'] };
    }
  };
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = /^(?:about|=|~|≈)?\s*([-−]?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d+)?)\s*(mosm\/l|mosm|mosmol\/l)?\.?$/i.exec(s); if(!m || !/\d/.test(m[1])) return NaN; return { v: +m[1].replace(/,/g, '').replace('−', '-'), u: (m[2] || '').toLowerCase() }; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one.'] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number first.'] }; if(typeof n === 'number') return { blank: true, why: ['This box reads a number, with or without its unit.'] };
    var x = n.v;
    if(Math.abs(x - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(x - p.slips[i].value) <= Math.max(p.tol * 0.8, Math.abs(p.slips[i].value) * 0.012)) return { ok: false, why: [p.slips[i].why] };
    if(p.key && Math.abs(x - p.key) <= Math.abs(p.key) * 0.08) return { ok: false, why: ['Close. Work the rounds through once more and keep every digit.'] };
    return { ok: false, why: [x > p.key ? 'Too large. Work through the rounds once more.' : 'Too small. Work through the rounds once more.'] };
  }

  M.register('loopOfHenleLab', { B: B, PRESETS: PRESETS, TYPES: TYPES, num: num, clamp: clamp, state: state, copy: copy, wash: wash, pump: pump, flow: flow, round: round, steady: steady, after: after,
    out: out, urine: urine, tip: tip, range: range, preset: preset, which: which, says: says, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
