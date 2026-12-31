/* Blood Pressure Lab model: HphMath.bloodPressureLab (docs/tools-v2-blood-pressure-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/humanphysiology-tool-checks/blood-pressure-lab.mjs) and the test run this code.

   One invented person. Pressure is output times resistance, and the baroreceptor reflex moves both. Every number comes from one circuit:
     venous return = (filling pressure − right atrial pressure) / 1.2      (the notes' venous return curve)
     cardiac output = heart rate × stroke volume, from a Frank-Starling curve on right atrial pressure
     the two must match: the crossing of the two curves gives right atrial pressure
     MAP = output × total resistance + right atrial pressure
   The sensors read MAP minus half the height of the neck above the heart (the carotid sinus is up there, the aortic arch is not), and
   their firing sets one sympathetic signal; the heart answers within a beat or two and the vessels and veins over 5 to 20 seconds.
     BASE, PUSH, CUTS, PRESETS
     state(o), steady(st, x), settle(st), advance(st, s, dt)    the state at a moment; s is { xf, xs } (the two answers)
     firing(Pc, st), says(st, s), TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.HphMath;
  if(!M) return;
  /* ---- the circuit. Every constant is named in the "?" sheet of the tool. */
  var B = { Rvr: 1.2, C: 0.2, Pmf0: 7, HR0: 60, SVp: 108, TPR0: 18.5, x0: 0.5, Pset: 90, k: 10, gH: 1.0, gR: 0.85, gC: 0.45, gV: 0.7, neck: 22, pool: 0.7, tauF: 1.2, tauS: 12 };
  var LOW = 60, HIGH = 180;                        // the sensors work between these pressures (the notes)
  function num(x, d){ var s = +(+x).toFixed(d == null ? 0 : d), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  var PUSH = [
    { id: 'tilt', tab: 'Tilt up', unit: '°', max: 90, step: 5, word: function(v){ return v ? 'tilted ' + v + '°' + (v === 90 ? ', which is standing' : '') : 'lying flat'; }, did: function(v){ return v ? 'is tilted ' + v + '°' + (v === 90 ? ', which is standing' : '') : 'lies flat'; }, lead: 'The invented person on the tilt table' },
    { id: 'bleed', tab: 'Lose blood', unit: 'mL', max: 1200, step: 50, word: function(v){ return v ? num(v) + ' mL of blood lost' : 'no blood lost'; }, did: function(v){ return v ? 'has lost ' + num(v) + ' mL of blood' : 'has lost no blood'; }, lead: 'The invented patient' },
    { id: 'drug', tab: 'Open the arterioles', unit: '%', max: 45, step: 5, word: function(v){ return v ? 'arterioles opened until resistance is ' + (100 - v) + '% of the usual' : 'no drug'; }, did: function(v){ return v ? 'has been given a drug that opens the arterioles until their resistance is ' + (100 - v) + '% of the usual' : 'has been given no drug'; }, lead: 'The invented patient' }
  ];
  var CUTS = [ { id: 'sensor', name: 'Nerve from the sensors', short: 'sensor nerve' }, { id: 'heart', name: 'Nerves to the heart', short: 'heart nerves' }, { id: 'vessel', name: 'Nerves to the vessels', short: 'vessel nerves' } ];
  function push(id){ for(var i = 0; i < PUSH.length; i++) if(PUSH[i].id === id) return PUSH[i]; return PUSH[0]; }
  function state(o){ o = o || {}; var c = {}; CUTS.forEach(function(q){ c[q.id] = !!(o.cut && o.cut[q.id]); }); return { push: o.push || 'tilt', v: o.v || 0, cut: c, reset: o.reset || 0 }; }   // reset: how far the sensors' curve has moved to the right, mmHg
  function same(a, b){ return a.push === b.push && a.v === b.v && a.reset === b.reset && CUTS.every(function(q){ return !a.cut[q.id] === !b.cut[q.id]; }); }
  var PRESETS = [
    { id: 'rest', tab: 'Lying still', s: {} },
    { id: 'stand', tab: 'Stand up', s: { push: 'tilt', v: 90 } },
    { id: 'bleed', tab: 'Lose 500 mL', s: { push: 'bleed', v: 500 } },
    { id: 'drug', tab: 'A drug opens the arterioles', s: { push: 'drug', v: 35 } },
    { id: 'cut', tab: 'The same, nerves cut', s: { push: 'drug', v: 35, cut: { sensor: true } } },
    { id: 'reset', tab: 'High pressure for months', s: { reset: 30 } }
  ];
  function preset(id){ for(var i = 0; i < PRESETS.length; i++) if(PRESETS[i].id === id) return PRESETS[i]; return PRESETS[0]; }
  function which(st){ for(var i = 0; i < PRESETS.length; i++) if(same(state(PRESETS[i].s), st)) return PRESETS[i].id; return ''; }

  /* ---- the circulation at one setting, with the two answers already at xf (heart) and xs (vessels and veins) */
  function co(Pra, HR, cont){ return HR * B.SVp * (1 + B.gC * cont) / 1000 * (1 - Math.exp(-(Pra + 1.2) / 1.9)); }
  function steady(st, s){
    var xf = s && s.xf != null ? s.xf : B.x0, xs = s && s.xs != null ? s.xs : B.x0;
    var dH = st.cut.heart ? 0 : xf - B.x0, dV = st.cut.vessel ? 0 : xs - B.x0;
    var tilt = st.push === 'tilt' ? st.v / 90 : 0, bled = st.push === 'bleed' ? st.v / 1000 : 0, drug = st.push === 'drug' ? 1 - st.v / 100 : 1;
    var HR = B.HR0 * (1 + B.gH * dH), TPR = B.TPR0 * (1 + B.gR * dV) * drug, vol = -B.pool * tilt - bled + B.gV * dV;
    var Pmf = B.Pmf0 + vol / B.C, lo = -4, hi = Math.max(-3.9, Pmf), i, m;
    for(i = 0; i < 60; i++){ m = (lo + hi) / 2; if(co(m, HR, dH) > (Pmf - m) / B.Rvr) hi = m; else lo = m; }
    var Pra = (lo + hi) / 2, CO = Math.max(0, (Pmf - Pra) / B.Rvr), MAP = CO * TPR + Pra;
    return { HR: HR, TPR: TPR, Pmf: Pmf, Pra: Pra, CO: CO, SV: CO * 1000 / HR, MAP: MAP, Pc: MAP - B.neck * tilt / 2, pooled: B.pool * tilt, bled: bled, xf: xf, xs: xs };
  }
  /* ---- the sensors: firing from 0 (below the threshold) to 1 (saturated), as a share of their fastest rate */
  function firing(Pc, st){
    var up = st.reset || 0, lo = LOW + up, hi = HIGH + up, mid = B.Pset + up, f = function(p){ return 1 / (1 + Math.exp(-(p - mid) / 24)); };
    if(Pc <= lo) return 0; if(Pc >= hi) return 1;
    return clamp((f(Pc) - f(lo)) / (f(hi) - f(lo)), 0, 1);     // silent under the threshold, fastest at the top, a smooth climb between
  }
  function want(o, st){ return st.cut.sensor ? B.x0 : 1 / (1 + Math.exp((o.Pc - (B.Pset + (st.reset || 0))) / B.k)); }   // the drive the brain settles on
  function advance(st, s, dt){
    var o = steady(st, s), t = want(o, st), f = s.xf + (t - s.xf) * (1 - Math.exp(-dt / B.tauF)), v = s.xs + (t - s.xs) * (1 - Math.exp(-dt / B.tauS));
    return { xf: f, xs: v };
  }
  function settle(st, off){ var s = { xf: B.x0, xs: B.x0 }, i; if(off) return { s: s, o: steady(st, s) }; for(i = 0; i < 600; i++) s = advance(st, s, 0.25); return { s: s, o: steady(st, s) }; }
  var REST = settle(state()).o, RESTS = { xf: B.x0, xs: B.x0 };
  /* how the push at the heart is shared: what the reflex took out, and what is left */
  function split(st){
    /* Measured where the reflex measures it. Lying down that is the pressure at the heart; with the table up the sensors sit higher,
       so the pressure at the heart can come all the way back while the sensors still feel a fall and go on asking for more. */
    var on = settle(st).o, off = settle(st, 1).o, neck = st.push === 'tilt' && st.v > 0, push = neck ? REST.Pc - off.Pc : REST.MAP - off.MAP, left = neck ? REST.Pc - on.Pc : REST.MAP - on.MAP;
    var took = push === 0 ? 0 : 1 - left / push;
    return { neck: neck, push: push, left: left, took: Math.min(0.99, Math.max(0, took)), full: !neck && Math.abs(left) < 1 && Math.abs(push) >= 1.2, gain: Math.abs(left) < 0.01 ? Infinity : push / left - 1 };
  }
  function gain(st){ var on = settle(st).o, off = settle(st, 1).o, d = REST.Pc - off.Pc, left = REST.Pc - on.Pc; return Math.abs(left) < 0.05 ? Infinity : d / left - 1; }

  /* ---- the line under the picture */
  function says(st, s, moving){
    var o = steady(st, s), P = push(st.push), cuts = CUTS.filter(function(q){ return st.cut[q.id]; }), none = !st.v && !st.reset && !cuts.length;
    if(none) return 'Lying still, the heart pumps [[o|' + num(o.CO, 1) + ' L]] a minute into a resistance of ' + num(o.TPR, 1) + ', so mean pressure is [[p|' + num(o.MAP) + ' mmHg]]. Push it with the knob and watch the reflex answer.';
    var a = st.reset && !st.v ? 'After months of high pressure the sensors fire as if ' + num(B.Pset + st.reset) + ' mmHg were normal' : P.lead + ' ' + P.did(st.v);
    if(cuts.length) a += ', with the ' + cuts.map(function(q){ return q.short; }).join(' and ') + ' cut';
    var b = moving ? ' The reflex is still answering: pressure is [[p|' + num(o.MAP) + ' mmHg]] at this moment.' : ' Pressure settles at [[p|' + num(o.MAP) + ' mmHg]]';
    if(!moving){
      var off = settle(st, 1).o, d = split(st);
      if(st.reset && !st.v) b += ', the level the sensors now call normal: the reflex works as well as ever, and it guards the wrong pressure';
      else if(st.cut.sensor) b += ', and nothing answers: without the report from the sensors the brain holds its usual firing';
      else if(st.reset) b += ', against ' + num(off.MAP) + ' with the reflex off: the sensors’ curve has moved ' + num(st.reset) + ' mmHg to the right, so the reflex is guarding ' + num(B.Pset + st.reset) + ' mmHg';
      else if(Math.abs(d.push) < 1.2) b += ', and the reflex had little to do';
      else b += ', where it would have been ' + num(off.MAP) + ' with the reflex off: ' + (d.full ? 'at the heart the whole push is taken out' : 'about ' + num(d.took * 100) + '% of the push is taken out' + (d.neck ? ' where the sensors sit' : '') + ', never all of it');
      if(st.push === 'tilt' && st.v >= 20 && !st.cut.sensor && !st.reset) b += '. The sensors sit above the heart when the table is up, so they feel ' + num(B.neck * st.v / 90 / 2) + ' mmHg less than this and go on asking for more';
      b += '. The heart is at [[h|' + num(o.HR) + ' a minute]] and the arterioles at ' + num(o.TPR, 1) + '.';
    }
    return a + '.' + b;
  }

  /* ================================================================ Test yourself */
  var T0 = 'baroreceptor-reflex', T1 = 'venous-return', T2 = 'hemorrhage-shock';
  var TYPES = [
    { value: 'map', label: 'Pressure from output and resistance' }, { value: 'fire', label: 'Firing up or down' }, { value: 'which', label: 'Which handle moved' },
    { value: 'gain', label: 'How much was taken out' }, { value: 'cut', label: 'Which link is cut' }, { value: 'reset', label: 'Sensors that have reset' }, { value: 'time', label: 'First beats or later' }
  ];
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function whys(L){ var w = {}; L.forEach(function(x){ if(x[2]) w[x[0]] = x[2]; }); return w; }
  function slips(key, tol, L){ var seen = []; return L.filter(function(m){ var ok = isFinite(m.value) && Math.abs(m.value - key) > 2.01 * tol && !seen.some(function(v){ return Math.abs(v - m.value) <= tol; }); if(ok) seen.push(m.value); return ok; }); }
  var NAMES = ['Nadia', 'Omar', 'Ines', 'Tobias', 'Leila', 'Bram', 'Sofia', 'Kwame'];
  function who(r){ return r.pick(NAMES); }
  function st2(o){ return state(o); }
  var GEN = {
    // MAP from output and resistance, or one of them from the other two
    map: function(r){
      var HR, SV, TPR, Pra, CO, MAP, guard = 0, ask = r.pick(['map', 'map', 'tpr', 'co']);
      do { HR = r.int(48, 112); SV = r.int(38, 96); TPR = r.between(12, 26, 3); Pra = r.pick([0, 0, 1, 2]); CO = HR * SV / 1000; MAP = CO * TPR + Pra; } while((MAP < 68 || MAP > 128 || CO < 2.6 || CO > 8.5) && guard++ < 250);
      var key = ask === 'map' ? MAP : ask === 'tpr' ? TPR : CO, tol = ask === 'map' ? 1.2 : ask === 'tpr' ? 0.25 : 0.08, w = who(r);
      var text = ask === 'map' ? 'In an invented person the heart beats ' + HR + ' times a minute and pumps ' + SV + ' mL each time, into a total resistance of ' + num(TPR, 1) + ' mmHg per L/min. Right atrial pressure is ' + Pra + '. What is the mean arterial pressure?'
        : ask === 'tpr' ? 'An invented person has a cardiac output of ' + num(CO, 2) + ' L/min, a mean arterial pressure of ' + num(MAP, 1) + ' mmHg and a right atrial pressure of ' + Pra + '. What is the total resistance?'
        : 'An invented person has a mean arterial pressure of ' + num(MAP, 1) + ' mmHg, a right atrial pressure of ' + Pra + ' and a total resistance of ' + num(TPR, 1) + ' mmHg per L/min. What is the cardiac output?';
      return { type: 'map', topic: T0, practice: '2', level: 'apply', diff: 2, ask: ask, HR: HR, SV: SV, TPR: TPR, Pra: Pra, key: key, tol: tol, unit: ask === 'map' ? 'mmHg' : ask === 'tpr' ? 'mmHg per L/min' : 'L/min', lab: ask === 'map' ? 'Mean arterial pressure' : ask === 'tpr' ? 'Total resistance' : 'Cardiac output', text: text, todo: 'Pressure = output × resistance, with the venous end added.',
        slips: slips(key, tol, ask === 'map' ? [{ value: HR * SV / 1000, why: 'That is the output in liters a minute. Multiply it by the resistance.' }, { value: CO * TPR, why: 'Nearly: the pressure at the venous end still has to be added.' }, { value: SV * TPR, why: 'A beat is not a minute. Multiply rate by stroke volume first.' }]
          : ask === 'tpr' ? [{ value: MAP / CO, why: 'Take the venous pressure off the arterial one first: resistance works on the difference.' }, { value: CO / (MAP - Pra), why: 'Upside down. Resistance is the pressure difference over the flow.' }] : [{ value: MAP / TPR, why: 'Take the venous pressure off first.' }, { value: (MAP - Pra) * TPR, why: 'Divide by the resistance, do not multiply.' }]),
        hints: [ask === 'co' ? 'Output = pressure difference ÷ resistance.' : ask === 'tpr' ? 'Resistance = pressure difference ÷ output.' : 'Output first, in liters a minute.', ask === 'map' ? HR + ' × ' + SV + ' = ' + num(HR * SV) + ' mL, or ' + num(CO, 2) + ' L/min.' : 'The difference is ' + num(MAP - Pra, 1) + ' mmHg.'],
        solution: ask === 'map' ? ['Output: ' + HR + ' × ' + SV + ' = ' + num(HR * SV) + ' mL/min, or ' + num(CO, 2) + ' L/min.', num(CO, 2) + ' × ' + num(TPR, 1) + ' = ' + num(CO * TPR, 1) + ' mmHg of difference.', 'Add the ' + Pra + ' mmHg at the venous end: ' + num(key, 1) + ' mmHg.']
          : ask === 'tpr' ? ['Difference: ' + num(MAP, 1) + ' − ' + Pra + ' = ' + num(MAP - Pra, 1) + ' mmHg.', num(MAP - Pra, 1) + ' ÷ ' + num(CO, 2) + ' = ' + num(key, 1) + ' mmHg per L/min.'] : ['Difference: ' + num(MAP, 1) + ' − ' + Pra + ' = ' + num(MAP - Pra, 1) + ' mmHg.', num(MAP - Pra, 1) + ' ÷ ' + num(TPR, 1) + ' = ' + num(key, 2) + ' L/min.'] };
    },
    // what the sensors do, and what the brain does with it
    fire: function(r){
      var k = r.pick(['up', 'down', 'down', 'brain']), w = who(r), mL = r.int(2, 11) * 50 + 150, pc = r.int(2, 8) * 5, L = r.pick([1, 1.5, 2]), deg = r.int(3, 18) * 5;
      var P = r.pick([['is tilted ' + deg + '°' + (deg >= 70 ? ', which is almost standing' : '') + ' on a table', 'down'], ['loses ' + num(mL) + ' mL of blood', 'down'], ['is given a drug that opens the arterioles by ' + pc + '%', 'down'],
        ['is given a drug that narrows the arterioles by ' + pc + '%', 'up'], ['gets ' + num(L, 1) + ' liters of fluid into a vein', 'up'], ['is tilted ' + deg + '° head down', 'up'], ['has both legs raised and held up', 'up'], ['stands still at a long ceremony on a hot day', 'down']]);
      var up = P[1] === 'up', ask = k === 'brain';
      var L = ask ? [['less', 'Less sympathetic firing and more vagal firing', 'The sensors are firing ' + (up ? 'more' : 'less') + ' here.'], ['more', 'More sympathetic firing and less vagal firing', 'The sensors are firing ' + (up ? 'more' : 'less') + ' here.'], ['same', 'Neither changes: the sensors report only to the spinal cord', 'They report to the medulla, which answers at once.'], ['stretch', 'The brain stretches the sensors back to their usual length', 'Nothing stretches a sensor but the pressure in the vessel.']]
        : [['more', 'They fire faster: the walls are stretched more'], ['less', 'They fire more slowly: the walls are stretched less'], ['same', 'Their firing does not change: they report flow, not pressure', 'They report stretch, which follows the pressure in the wall.'], ['stop', 'They stop firing until the pressure is back to normal', 'They fire at every pressure in their range, faster or slower; silence means a pressure under about ' + LOW + ' mmHg.']];
      var key = ask ? (up ? 'less' : 'more') : up ? 'more' : 'less';
      if(!ask){ L = L.map(function(x){ return x[0] === key ? x.slice(0, 2) : x[0] === 'more' || x[0] === 'less' ? [x[0], x[1], 'The pressure ' + (up ? 'rose' : 'fell') + ' here, so the wall is stretched ' + (up ? 'more' : 'less') + '.'] : x; }); }
      return { type: 'fire', topic: T0, practice: '3', level: 'analyze', diff: ask ? 3 : 1, kind: k, up: up, deg: deg, answer: key, key: key, text: 'An invented person, ' + w + ', ' + P[0] + '. ' + (ask ? 'The baroreceptors answer. What does the medulla then do?' : 'What do the baroreceptors of the carotid sinus do in the first seconds?'),
        todo: 'The sensors measure the stretch of the wall.', options: opts(r, L), whys: whys(L),
        hints: ['First: does the pressure in the carotid sinus rise or fall?', (up ? 'It rises.' : 'It falls.') + (ask ? ' The medulla turns the report around.' : ' More stretch means faster firing.')],
        solution: [(up ? 'The pressure rises, the wall is stretched more, and the sensors fire faster.' : 'The pressure falls, the wall is stretched less, and the sensors fire more slowly.'), 'The medulla turns that round: ' + (up ? 'more' : 'less') + ' firing means ' + (up ? 'less sympathetic and more vagal' : 'more sympathetic and less vagal') + ' firing, so the heart ' + (up ? 'slows and the arterioles widen' : 'speeds up and the arterioles narrow') + '.'] };
    },
    // which handle the reflex moved, from the numbers before and after
    which: function(r){
      var HR0 = r.int(56, 72), SV0 = r.int(68, 88), TPR0 = r.between(16, 21, 3);
      var kind = r.pick(['rate', 'both', 'vessels', 'none']), hr = kind === 'rate' || kind === 'both' ? r.between(1.15, 1.4, 3) : 1, tp = kind === 'vessels' || kind === 'both' ? r.between(1.12, 1.35, 3) : 1, sv = r.between(0.68, 0.88, 3);
      // every number in the words is the number the key is worked out from: rounded first, then used
      var HR1, SV1, TPR1, CO1, MAP1, CO0, MAP0, guard = 0; TPR0 = +(+TPR0).toFixed(1);
      do { sv = r.between(0.6, 0.88, 3); hr = kind === 'rate' || kind === 'both' ? r.between(1.15, 1.4, 3) : 1; tp = kind === 'vessels' || kind === 'both' ? r.between(1.12, 1.35, 3) : 1; HR1 = Math.round(HR0 * hr); SV1 = Math.round(SV0 * sv); TPR1 = +(+(TPR0 * tp).toPrecision(3)).toFixed(1); CO0 = HR0 * SV0 / 1000; MAP0 = CO0 * TPR0; CO1 = HR1 * SV1 / 1000; MAP1 = CO1 * TPR1; } while((MAP1 > MAP0 + 5 || MAP1 < MAP0 - 30) && guard++ < 250);
      var L = [['rate', 'The heart rate only'], ['vessels', 'The arterioles only'], ['both', 'Both the heart rate and the arterioles'], ['none', 'Neither: the stroke volume fell on its own']].map(function(x){ return x[0] === kind ? x : [x[0], x[1], x[0] === 'none' ? 'A smaller stroke volume is the push, not the answer: ' + (kind === 'rate' ? 'the rate rose as well.' : kind === 'vessels' ? 'the resistance rose as well.' : 'rate and resistance both rose.') : x[0] === 'rate' ? 'The rate went from ' + HR0 + ' to ' + HR1 + ': ' + (hr > 1.01 ? 'it rose, but it is not the only thing that did.' : 'it hardly moved.') : x[0] === 'vessels' ? 'The resistance went from ' + num(TPR0, 1) + ' to ' + num(TPR1, 1) + ': ' + (tp > 1.01 ? 'it rose, but it is not the only thing that did.' : 'it hardly moved.') : 'Only one of the two moved here.']; });
      return { type: 'which', topic: T0, practice: '3', level: 'analyze', diff: 3, kind: kind, answer: kind, key: kind,
        text: 'An invented person is tilted upright. Before: heart rate ' + HR0 + ' a minute, stroke volume ' + SV0 + ' mL, total resistance ' + num(TPR0, 1) + ' mmHg per L/min. After: ' + HR1 + ', ' + SV1 + ' mL and ' + num(TPR1, 1) + '. Which handle did the reflex move?',
        todo: 'Stroke volume falls because blood pools in the legs. The reflex answers with the other three.', options: opts(r, L), whys: whys(L),
        hints: ['Compare each number with the one before it, and ask which of them the reflex can move.', 'Rate ' + HR0 + ' to ' + HR1 + ', resistance ' + num(TPR0, 1) + ' to ' + num(TPR1, 1) + '.'],
        solution: ['Output went from ' + num(CO0, 2) + ' to ' + num(CO1, 2) + ' L/min and pressure from ' + num(MAP0) + ' to ' + num(MAP1) + ' mmHg.', 'The rate ' + (hr > 1.01 ? 'rose by ' + num((hr - 1) * 100) + '%' : 'hardly changed') + ' and the resistance ' + (tp > 1.01 ? 'rose by ' + num((tp - 1) * 100) + '%' : 'hardly changed') + '.', kind === 'none' ? 'So the reflex moved nothing here: the pressure was left to fall.' : 'So the reflex moved ' + (kind === 'both' ? 'both' : kind === 'rate' ? 'the heart rate' : 'the arterioles') + '. The fall in stroke volume is the push, not the answer.'] };
    },
    // the size of the correction, and the gain
    gain: function(r){
      var ask = r.pick(['gain', 'gain', 'left', 'off']), d = r.int(16, 48), g = r.pick([1.5, 2, 2.5, 3, 3.5, 4]), w = who(r), c = r.pick(['a drug', 'a bleed', 'a change of posture']);
      var left = +(d / (g + 1)).toFixed(1); if(ask === 'gain') g = +((d - left) / left).toFixed(3); else if(ask === 'off') d = +(left * (g + 1)).toFixed(1);   // the key comes from the numbers as they are printed
      var key = ask === 'gain' ? g : ask === 'left' ? left : d, tol = ask === 'gain' ? 0.08 : 0.7;
      var text = ask === 'gain' ? 'In an invented person ' + c + ' would lower mean pressure by ' + d + ' mmHg if the reflex were blocked. Awake, with the reflex working, it lowers the pressure by ' + num(left, 1) + ' mmHg. What is the gain of the reflex?'
        : ask === 'left' ? 'In an invented person ' + c + ' would lower mean pressure by ' + d + ' mmHg with the reflex blocked. The reflex has a gain of ' + num(g, 1) + '. How far does the pressure actually fall?'
        : 'In an invented person ' + c + ' lowers mean pressure by ' + num(left, 1) + ' mmHg. The reflex has a gain of ' + num(g, 1) + '. How far would the pressure have fallen with the reflex blocked?';
      return { type: 'gain', topic: T0, practice: '2', level: 'apply', diff: 3, ask: ask, d: d, g: g, key: key, tol: tol, unit: ask === 'gain' ? '' : 'mmHg', lab: ask === 'gain' ? 'Gain' : ask === 'left' ? 'Fall in pressure' : 'Fall with the reflex blocked', text: text, todo: 'Gain = what the reflex took out ÷ what is left.',
        slips: slips(key, tol, ask === 'gain' ? [{ value: d / left, why: 'That is the whole push over what is left. The gain counts only the part the reflex took out.' }, { value: left / (d - left), why: 'Upside down: corrected over left, not left over corrected.' }, { value: d - left, why: 'That is the correction in mmHg. The gain is a ratio.' }]
          : ask === 'left' ? [{ value: d / g, why: 'The push is shared between the correction and what is left, so divide by the gain plus one.' }, { value: d - g, why: 'The gain is a ratio, not a number of mmHg.' }, { value: d * g, why: 'What is left must be smaller than the push.' }] : [{ value: left * g, why: 'That is the correction alone. The whole push is the correction plus what is left.' }, { value: left / g, why: 'The push is larger than what is left, not smaller.' }]),
        hints: ['Gain = correction ÷ what is left, and the push is the correction plus what is left.', ask === 'gain' ? 'The correction is ' + d + ' − ' + num(left, 1) + ' = ' + num(d - left, 1) + ' mmHg.' : ask === 'left' ? 'Push = left × (gain + 1).' : 'Push = left × (gain + 1), with left = ' + num(left, 1) + '.'],
        solution: ask === 'gain' ? ['Correction: ' + d + ' − ' + num(left, 1) + ' = ' + num(d - left, 1) + ' mmHg.', 'Gain: ' + num(d - left, 1) + ' ÷ ' + num(left, 1) + ' = ' + num(g, 1) + '.', 'So the reflex takes out ' + num(g / (g + 1) * 100) + '% of this push and leaves ' + num(100 / (g + 1)) + '%. A negative feedback keeps a small error: it is what drives the answer.']
          : ask === 'left' ? ['The push is shared: correction + left = ' + d + ', and correction = ' + num(g, 1) + ' × left.', 'So left × ' + num(g + 1, 1) + ' = ' + d + ', and left = ' + num(key, 1) + ' mmHg.'] : ['Left is ' + num(left, 1) + ', so the correction is ' + num(g, 1) + ' × ' + num(left, 1) + ' = ' + num(g * left, 1) + ' mmHg.', 'Together: ' + num(key, 1) + ' mmHg without the reflex.'] };
    },
    // which link is cut, from what did and did not happen
    cut: function(r){
      // only a push that does not move a handle by itself: a drug changes the resistance on its own, which would make the question unfair
      var k = r.pick(['sensor', 'heart', 'vessel', 'none']), P = r.pick([PUSH[0], PUSH[1]]), v = P.id === 'bleed' ? r.int(12, 36) * 25 : r.int(6, 18) * 5, w = who(r);
      var st = st2({ push: P.id, v: v, cut: k === 'none' ? {} : (function(){ var c = {}; c[k] = true; return c; })() }), o = settle(st).o, base = REST;
      var dHR = o.HR - base.HR, dT = o.TPR - base.TPR;
      var L = [['sensor', 'The nerve from the sensors', 'Then nothing would answer: the rate and the resistance would both stay as they were.'], ['heart', 'The nerves to the heart', 'Then the rate would stay near ' + num(base.HR) + '.'], ['vessel', 'The nerves to the vessels', 'Then the resistance would stay near ' + num(base.TPR, 1) + '.'], ['none', 'Nothing is cut: the reflex is whole', 'A whole reflex moves both the rate and the resistance.']].map(function(x){ return x[0] === k ? x.slice(0, 2) : x; });
      return { type: 'cut', topic: T0, practice: '3', level: 'analyze', diff: 3, kind: k, st: st, answer: k, key: k,
        text: 'An invented patient, ' + w + ', ' + P.did(v) + '. Before that the heart rate was ' + num(base.HR) + ' a minute and the total resistance ' + num(base.TPR, 1) + ' mmHg per L/min. A minute later the rate is ' + num(o.HR) + ' and the resistance ' + num(o.TPR, 1) + '. What has been cut?',
        todo: 'One link can be cut, or none.', options: opts(r, L), whys: whys(L),
        hints: ['Which of the two answers happened, and which did not?', 'Rate ' + (Math.abs(dHR) < 1.5 ? 'hardly moved' : 'rose by ' + num(dHR)) + ', resistance ' + (Math.abs(dT) < 0.4 ? 'hardly moved' : 'rose by ' + num(dT, 1)) + '.'],
        solution: ['The rate ' + (Math.abs(dHR) < 1.5 ? 'did not move' : 'rose from ' + num(base.HR) + ' to ' + num(o.HR)) + ', so the nerves to the heart are ' + (Math.abs(dHR) < 1.5 ? 'not working' : 'working') + '.', 'The resistance ' + (Math.abs(dT) < 0.4 ? 'did not move' : 'rose from ' + num(base.TPR, 1) + ' to ' + num(o.TPR, 1)) + ', so the nerves to the vessels are ' + (Math.abs(dT) < 0.4 ? 'not working' : 'working') + '.', k === 'sensor' ? 'Neither answered, so the report never arrived: the nerve from the sensors is cut.' : k === 'none' ? 'Both answered, so nothing is cut.' : 'So the ' + (k === 'heart' ? 'nerves to the heart' : 'nerves to the vessels') + ' are cut.'] };
    },
    // sensors that have moved their curve
    reset: function(r){
      var k = r.pick(['now', 'now', 'why', 'long', 'where']), up = r.int(14, 44), w = who(r), lo = LOW + up, hi = HIGH + up;
      if(k === 'where'){ var key2 = B.Pset + up, tol2 = 1.2;
        return { type: 'reset', topic: T0, practice: '2', level: 'apply', diff: 2, kind: k, up: up, key: key2, tol: tol2, unit: 'mmHg', lab: 'The pressure the sensors now call normal',
          text: 'The baroreceptors of an invented patient have reset: their whole curve has moved ' + up + ' mmHg to the right. They used to fire fastest around ' + num(HIGH) + ' mmHg and to fall silent under ' + num(LOW) + ', with their middle at ' + num(B.Pset) + '. Which pressure do they now treat as normal?',
          todo: 'The whole curve moves together.', slips: slips(key2, tol2, [{ value: B.Pset - up, why: 'To the right means to a higher pressure, not a lower one.' }, { value: up, why: 'That is how far the curve moved. The question asks where its middle now sits.' }, { value: HIGH + up, why: 'That is where they now fire fastest, not where they sit at rest.' }, { value: LOW + up, why: 'That is where they now fall silent.' }]),
          hints: ['Take the middle of the old curve and move it.', num(B.Pset) + ' + ' + up + '.'],
          solution: [num(B.Pset) + ' + ' + up + ' = ' + num(key2) + ' mmHg.', 'The ends move with it: silent under ' + num(lo) + ', fastest around ' + num(hi) + '. So the reflex now defends ' + num(key2) + ' mmHg, and a pressure of ' + num(B.Pset) + ' would be answered as if it were too low.'] };
      }
      var L = { now: [['defend', 'It defends the new, higher pressure', ''], ['lower', 'It brings the pressure back to ' + num(B.Pset) + ' mmHg within a day', 'The sensors now report the higher pressure as normal, so nothing tells the brain to lower it.'], ['stop', 'It stops working altogether', 'It works as well as before. It works at the wrong level.'], ['reverse', 'It works the other way round, raising the pressure further', 'The direction does not change: more stretch still means more firing.']],
        why: [['tell', 'The sensors report change, not the level over months', ''], ['wear', 'The sensors wear out and fire less at every pressure', 'Their whole curve moves sideways; at the new pressure they fire as they used to at the old one.'], ['brain', 'The medulla stops listening to them', 'The report still arrives. It is the sensors\u2019 own curve that has moved.'], ['vessel', 'The vessels get stiffer, so the stretch is the same', 'Stiffer vessels change the stretch, but the reflex can be reset in a soft vessel too.']],
        long: [['kidney', 'The kidneys, through salt, water and blood volume', ''], ['baro', 'The baroreceptor reflex', 'It resets within days, so it cannot hold a level for years.'], ['heart', 'The heart, by changing its rate', 'A rate that is held for years would be noticed; the reflex moves it from minute to minute.'], ['sensor2', 'The sensors themselves, by firing faster for life', 'Their curve moves to the new pressure within days.']] }[k];
      var key = L[0][0], text = { now: 'An invented patient, ' + w + ', has had a mean pressure near ' + num(B.Pset + up) + ' mmHg for months. The sensors have reset. What does the reflex do now?',
        why: 'The baroreceptors of an invented person, ' + w + ', have reset ' + up + ' mmHg to the right after months of higher pressure. Why does a sensor do that?', long: 'The baroreceptor reflex resets within days. What then sets the arterial pressure over months and years?' }[k];
      return { type: 'reset', topic: T0, practice: '3', level: 'analyze', diff: 2, kind: k, up: up, answer: key, key: key, text: text, todo: 'A reflex that resets cannot be what holds a pressure for years.', options: opts(r, L), whys: whys(L),
        hints: [k === 'long' ? 'Think of the organ that decides how much salt and water stay in the body.' : 'The curve of firing against pressure moves sideways.', k === 'long' ? 'It is in the chapter on fluid balance.' : 'At the new pressure the sensors fire as they used to at the old one.'],
        solution: [{ now: 'The whole curve has moved to the right, so at ' + num(B.Pset + up) + ' mmHg the sensors fire as they used to at ' + num(B.Pset) + '.', why: 'The sensors report change. Their curve moves to sit around whatever pressure lasts.', long: 'The baroreceptor reflex is fast and resets, so it guards against sudden change.' }[k],
          { now: 'The reflex still works, and works well, but it now defends the higher pressure. That is why it cannot explain, or cure, a pressure that has been high for months.', why: 'So the reflex guards against sudden change, not against a level that lasts.', long: 'Over months and years it is the kidneys, through salt, water and blood volume, as the chapter on fluid balance shows.' }[k]] };
    },
    // the first beats against the later seconds
    time: function(r){
      var k = r.pick(['first', 'later', 'order', 'secs']), w = who(r), deg = r.int(8, 18) * 5, mL = r.int(5, 14) * 50, sc = r.pick([['stands up', 'the pressure falls'], ['is tilted ' + deg + '° on a table', 'the pressure falls'], ['loses ' + num(mL) + ' mL of blood', 'the pressure falls'], ['is given a drug that opens the arterioles', 'the pressure falls']]);
      if(k === 'secs'){ var fast = r() < 0.5, t = fast ? r.pick([1, 2]) : r.pick([8, 12, 15, 20]), key3 = fast ? 'rate' : 'vessels';
        var L3 = [['rate', 'The heart rate, through the vagus', fast ? '' : 'The vagus has already done its part within a beat or two.'], ['vessels', 'The arterioles and the veins, through sympathetic nerves', fast ? 'Sympathetic effects need 5 to 20 seconds, so they have hardly begun.' : ''], ['volume', 'The blood volume, through the kidneys', 'The kidneys work over hours and days.'], ['nothing', 'Nothing: the reflex has finished', 'The reflex is not finished until the slow half has acted.']];
        return { type: 'time', topic: T0, practice: '3', level: 'analyze', diff: 2, kind: k, answer: key3, key: key3, text: 'An invented person, ' + w + ', ' + sc[0] + ' and ' + sc[1] + '. ' + t + ' seconds later, what is doing most of the answering?',
          todo: 'The vagus acts within a beat; sympathetic nerves take 5 to 20 seconds.', options: opts(r, L3), whys: whys(L3),
          hints: ['Put the two halves of the answer on a clock: one within a beat, one over 5 to 20 seconds.', t + ' seconds is ' + (fast ? 'still the first half.' : 'well into the second half.')],
          solution: [fast ? 'After ' + t + ' second' + (t > 1 ? 's' : '') + ' the vagal brake has been let go and the heart is already faster.' : 'After ' + t + ' seconds the sympathetic nerves have had time to narrow the arterioles and tighten the veins.', 'The reflex has a fast half, within a beat or two, and a slow half, over 5 to 20 seconds.'] };
      }
      var L = { first: [['rate', 'The heart rate, within a beat or two', ''], ['resist', 'The resistance of the arterioles', 'That takes 5 to 20 seconds: it is a sympathetic job.'], ['veins', 'The tone of the veins', 'Also sympathetic, and also slower.'], ['volume', 'The blood volume, through the kidneys', 'That takes hours to days.']],
        later: [['resist', 'The arterioles and the veins, over 5 to 20 seconds', ''], ['rate2', 'The heart rate, which keeps rising for a minute', 'The rate is quick and then steadies; it does not creep up for a minute here.'], ['nothing', 'Nothing: the whole answer is over in two beats', 'The slow half of the answer is still coming.'], ['kidney', 'The kidneys, within the same seconds', 'The kidneys work over hours, not seconds.']],
        order: [['vagus', 'Letting go of the vagal brake', ''], ['symp', 'Sympathetic nerves to the arterioles', 'They act over 5 to 20 seconds, which is slower.'], ['adr', 'Adrenaline from the adrenal medulla', 'It travels in the blood, which is slower still.'], ['renin', 'Renin from the kidneys', 'That is a matter of minutes to hours.']] }[k];
      var key = L[0][0], text = { first: 'An invented person, ' + w + ', ' + sc[0] + ' and ' + sc[1] + '. What answers first?', later: 'An invented person, ' + w + ', ' + sc[0] + '. The heart rate has already risen. What is still changing over the next 5 to 20 seconds?', order: 'An invented person, ' + w + ', ' + sc[0] + ', and ' + sc[1] + '. Which part of the answer comes first?' }[k];
      return { type: 'time', topic: T0, practice: '3', level: 'analyze', diff: 2, kind: k, answer: key, key: key, text: text, todo: 'The vagus acts within a beat; sympathetic nerves take seconds.', options: opts(r, L), whys: whys(L),
        hints: ['One of the two nerves to the heart acts almost at once.', 'The vagus can change the next beat. Sympathetic effects build up over 5 to 20 seconds.'],
        solution: [{ first: 'Vagal firing drops and the heart speeds up within a beat or two.', later: 'Sympathetic nerves narrow the arterioles and tighten the veins over 5 to 20 seconds.', order: 'The vagus works through a fast channel on the pacemaker, so letting go of it changes the very next beat.' }[k], 'The reflex has a fast half and a slow half, which is why the trace dips first and then climbs most of the way back.'] };
    }
  };
  /* a why says what is wrong with a choice, so the right one never carries one */
  function clean(p){ if(!p.options || !p.whys) return p; var w = {}; Object.keys(p.whys).forEach(function(k){ if(k !== p.answer) w[k] = p.whys[k]; }); p.whys = w; return p; }
  function generate(r, type){ var t = type || r.pick(TYPES).value; return clean(GEN[t](r)); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = /^(?:about|=|~|≈)?\s*([-−]?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d+)?)\s*(mmhg|l|liters?|litres?|ml|%)?(?:\s*(?:\/|per|a)\s*(?:min(?:ute)?|l\/min).*)?\.?$/i.exec(s); if(!m || !/\d/.test(m[1])) return NaN; return { v: +m[1].replace(/,/g, '').replace('−', '-'), u: (m[2] || '').toLowerCase() }; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one.'] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number first.'] }; if(typeof n === 'number') return { blank: true, why: ['This box reads a number, with or without its unit.'] };
    var x = n.v; if(p.unit === 'L/min' && /^m/.test(n.u)) x /= 1000;
    if(Math.abs(x - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(x - p.slips[i].value) <= Math.max(p.tol * 0.8, Math.abs(p.slips[i].value) * 0.012)) return { ok: false, why: [p.slips[i].why] };
    if(p.key && Math.abs(x - p.key) <= Math.abs(p.key) * 0.06) return { ok: false, why: ['Close. Keep every digit until the last step, then round.'] };
    return { ok: false, why: [x > p.key ? 'Too large. Work through the steps once more.' : 'Too small. Work through the steps once more.'] };
  }

  M.register('bloodPressureLab', { B: B, LOW: LOW, HIGH: HIGH, PUSH: PUSH, CUTS: CUTS, PRESETS: PRESETS, TYPES: TYPES, REST: REST, RESTS: RESTS,
    num: num, cap: cap, push: push, state: state, same: same, preset: preset, which: which, steady: steady, firing: firing, want: want, advance: advance, settle: settle, gain: gain, split: split, says: says, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
