/* Blood Flow Lab model: HphMath.bloodFlowLab (docs/tools-v2-blood-flow-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/humanphysiology-tool-checks/blood-flow-lab.mjs) and the test run this code.

   Six organs side by side between one artery and one vein. Each has a conductance (flow per mmHg) that goes with the fourth power of
   its arteriole's radius; r is that radius over its usual one.
     flow = conductance x (Pa - Pv), TPR = 1 / (sum of the conductances), output = the sum of the flows = the flow through the lungs
   hold 'output': the heart pumps its usual 5.2 L/min, whatever the resistance, and pressure follows.
   hold 'pressure': the heart pumps whatever keeps arterial pressure at 92 mmHg.
     ORGANS, REST, PRESETS, state(o), solve(st), blend(st, P), says(st, did), TYPES, generate(r, type), check(p, answer, st) */
(function(G){
  'use strict';
  var M = G.HphMath;
  if(!M) return;
  var PA = 92, PV = 2, DP = PA - PV, PMAX = 200, COMAX = 25;   // the last two are where this tool's heart gives up (said under "?")
  // mL/min at rest: the course's own figure (Regional circulations: 5.2 L/min in all); split of gut and kidneys after OpenStax A&P 20.4
  var ORGANS = [
    { id: 'brain', name: 'Brain', the: 'the brain', pl: false, rest: 750 },
    { id: 'heart', name: 'Heart muscle', the: 'the heart muscle', pl: false, rest: 250 },
    { id: 'gut', name: 'Gut and liver', the: 'the gut and liver', pl: true, rest: 1400 },
    { id: 'kidneys', name: 'Kidneys', the: 'the kidneys', pl: true, rest: 1100 },
    { id: 'muscle', name: 'Muscle', the: 'skeletal muscle', pl: false, rest: 1000 },
    { id: 'skin', name: 'Skin and the rest', the: 'skin and the rest', pl: true, rest: 700 }
  ];
  var IDS = ORGANS.map(function(o){ return o.id; }), RMIN = 0.3, RMAX = 1.6;
  function org(id){ return ORGANS[IDS.indexOf(id)]; }
  function num(x, d){ var s = +(+x).toFixed(d == null ? 0 : d), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function state(o){ o = o || {}; var r = {}; IDS.forEach(function(k){ r[k] = o.r && o.r[k] != null ? o.r[k] : 1; }); return { r: r, hold: o.hold || 'output' }; }
  function cond(st){ var g = {}, s = 0; IDS.forEach(function(k){ g[k] = org(k).rest / 1000 / DP * Math.pow(st.r[k], 4); s += g[k]; }); g.all = s; return g; }
  /* everything at one arterial pressure: flows in L/min */
  function blend(st, P){
    var g = cond(st), o = { P: P, flow: {}, co: 0, g: g.all, tpr: g.all > 0 ? 1 / g.all : Infinity };
    IDS.forEach(function(k){ o.flow[k] = g[k] * (P - PV); o.co += o.flow[k]; }); o.lungs = o.co; o.tube = Math.pow(g.all / (REST_CO / DP), 0.25);
    return o;
  }
  var REST_CO = 0; ORGANS.forEach(function(o){ REST_CO += o.rest / 1000; });
  function solve(st){
    var g = cond(st).all, P = st.hold === 'pressure' ? PA : g > 0 ? PV + REST_CO / g : PMAX, lim = '';
    if(P > PMAX){ P = PMAX; lim = 'pressure'; } if(g * (P - PV) > COMAX){ P = PV + COMAX / g; lim = 'output'; }
    var o = blend(st, P); o.lim = lim; return o;
  }
  var REST = solve(state());

  var PRESETS = [
    { id: 'rest', tab: 'At rest', r: {} },
    { id: 'meal', tab: 'After a meal', r: { gut: 1.14 } },                                                   // +1.0 L/min to the gut (Roldan-Alzate 2016: 0.3 to 1.3 L/min in its main artery)
    { id: 'run', tab: 'Easy run', r: { muscle: 1.39, heart: 1.09, skin: 1.15, kidneys: 0.95, gut: 0.94 } },    // the fourth roots of OpenStax's mild exercise over rest
    { id: 'shut', tab: 'Muscle shut', r: { muscle: 0 } },
    { id: 'squeeze', tab: 'All squeezed', r: { brain: 0.9, heart: 0.9, gut: 0.9, kidneys: 0.9, muscle: 0.9, skin: 0.9 } }
  ];
  function preset(id){ return PRESETS.filter(function(p){ return p.id === id; })[0] || PRESETS[0]; }
  function same(a, b){ return IDS.every(function(k){ return Math.abs(a[k] - b[k]) < 0.001; }); }
  function which(st){ var f = PRESETS.filter(function(p){ return same(state(p).r, st.r); })[0]; return f ? f.id : ''; }

  /* ---- the line under the picture. did: the organ last moved. [[role|words]]: r resistance, p pressure, o the heart's output */
  function says(st, did){
    var o = solve(st), pre = which(st), a, moved = IDS.filter(function(k){ return Math.abs(st.r[k] - 1) > 0.001; }), z = did && st.r[did] !== 1 ? org(did) : moved.length === 1 ? org(moved[0]) : null;
    if(!moved.length) return 'Each organ takes what its own arterioles let through, and all [[o|' + num(o.co, 1) + ' L]] a minute go on to the lungs. ' + (st.hold === 'output' ? 'Now the heart’s output stays the same: open or shut one organ and watch the others.' : 'Now the pressure stays the same: open or shut one organ and watch the heart.');
    if(pre === 'meal') a = 'After a meal the arterioles of the gut opened';
    else if(pre === 'run') a = 'In a run muscle opened wide, and gut and kidneys narrowed a little';
    else if(pre === 'squeeze') a = 'Every arteriole narrowed by only a tenth';
    else if(z) a = st.r[z.id] === 0 ? 'You shut the arterioles of ' + z.the : 'You ' + (st.r[z.id] > 1 ? 'opened' : 'narrowed') + ' the arterioles of ' + z.the + ' to ' + num(st.r[z.id], 2) + (st.r[z.id] > 1 ? ' times' : ' of') + ' their usual radius';
    else a = 'Several organs changed';
    if(!(o.g > 0)) return 'Every path is shut, so no blood can move and the resistance has no limit. The pressure shown, ' + PMAX + ' mmHg, is as far as this heart can push.';
    var d = o.tpr / REST.tpr - 1, t = Math.abs(d) < 0.005 ? ', and the total resistance is back near [[r|' + num(o.tpr, 1) + ']]. ' : ', so the total resistance ' + (moved.length > 1 && !pre ? 'is now' : d > 0 ? 'rose to' : 'fell to') + ' [[r|' + num(o.tpr, 1) + ']] ' + (moved.length > 1 && !pre ? 'instead of ' : 'from ') + num(REST.tpr, 1) + '. ';
    var left = IDS.filter(function(k){ return st.r[k] === 1; }), ch = (o.P - PV) / DP - 1, who = left.length > 1 ? 'each organ you left alone gets ' : left.length ? org(left[0]).the + ' ' + (org(left[0]).pl ? 'get ' : 'gets ') : '';
    if(pre && who && left.length > 1) who = 'each organ that did not change gets ';
    if(o.lim === 'pressure') return a + t + 'This heart cannot push past ' + PMAX + ' mmHg, so its output falls to [[o|' + num(o.co, 1) + ' L]] a minute.';
    if(o.lim === 'output') return a + t + 'This heart cannot pump more than ' + COMAX + ' L a minute, so pressure falls to [[p|' + num(o.P) + ' mmHg]].';
    if(st.hold === 'output') return a + t + 'The heart still pumps ' + num(REST_CO, 1) + ' L a minute, so pressure ' + (Math.abs(o.P - PA) < 0.5 ? 'stays near' : o.P > PA ? 'climbs to' : 'drops to') + ' [[p|' + num(o.P) + ' mmHg]]' + (who && Math.abs(ch) >= 0.005 ? ' and ' + who + num(Math.abs(ch) * 100) + '% ' + (ch > 0 ? 'more' : 'less') : '') + '.';
    return a + t + 'Pressure is held at ' + PA + ' mmHg, so ' + (left.length ? (left.length > 1 ? 'the others keep their flow' : org(left[0]).the + (org(left[0]).pl ? ' keep their flow' : ' keeps its flow')) + ' and ' : '') + 'the heart has to pump [[o|' + num(o.co, 1) + ' L]] a minute instead of ' + num(REST_CO, 1) + '.';
  }

  /* ================================================================ Test yourself. Every problem carries the state the picture shows when it
     is solved (p.to) and the one it starts from (p.from), so a number in the words is the number on the picture. */
  var T0 = 'blood-flow-resistance', T1 = 'arterioles-blood-flow-control', T2 = 'regional-circulations', T3 = 'circulation-design';
  var TYPES = [
    { value: 'radius', label: 'New radius, new flow' }, { value: 'need', label: 'Radius for a flow' }, { value: 'total', label: 'Total resistance' }, { value: 'turn', label: 'Does the total rise?' },
    { value: 'who', label: 'What do the others get?' }, { value: 'press', label: 'New pressure or output' }, { value: 'share', label: 'Share of the output' }, { value: 'lungs', label: 'Through the lungs' }, { value: 'set', label: 'Set it on the picture' }
  ];
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function whys(L){ var w = {}; L.forEach(function(x){ if(x[2]) w[x[0]] = x[2]; }); return w; }
  function slips(key, tol, L){ var seen = []; return L.filter(function(m){ var ok = isFinite(m.value) && Math.abs(m.value - key) > 2.01 * tol && !seen.some(function(v){ return Math.abs(v - m.value) <= tol; }); if(ok) seen.push(m.value); return ok; }); }
  function one(id, r, hold){ var o = {}; o[id] = r; return state({ r: o, hold: hold }); }
  function has(z, a, b){ return z.pl ? b : a; }
  function flowT(L){ return num(Math.round(L * 1000)) + ' mL/min'; }
  // a day in the life of these organs: a few already changed, so the numbers differ every time
  function mixed(r, hold, keep){ var o = {}; IDS.forEach(function(k){ if(k !== keep && r() < 0.55) o[k] = r.pick([0.8, 0.85, 0.9, 0.95, 1.05, 1.1, 1.15, 1.2]); }); return state({ r: o, hold: hold }); }
  var GEN = {
    radius: function(r){
      var z = r.pick(ORGANS), r0 = r.int(8, 25), f, r1, guard = 0; do { r1 = r.int(5, 34); f = r1 / r0; } while((f < 0.5 || f > 1.55 || Math.abs(f - 1) < 0.045) && guard++ < 200);
      var key = z.rest * Math.pow(f, 4), pct = r() < 0.35, k = pct ? 100 * Math.pow(f, 4) : key, tol = Math.max(0.6, k * 0.025);
      return { type: 'radius', topic: T0, practice: '2', level: 'apply', diff: 2, organ: z.id, r0: r0, r1: r1, pct: pct, key: k, tol: tol, unit: pct ? '%' : 'mL/min', lab: pct ? 'New flow, as a percent of the old' : 'New flow', from: state({ hold: 'pressure' }), to: one(z.id, f, 'pressure'),
        text: 'The arterioles of ' + z.the + (f < 1 ? ' narrow' : ' widen') + ' from a radius of ' + r0 + ' to ' + r1 + ' μm. The pressure stays the same. ' + (pct ? 'What percent of the old flow is the new one?' : 'The flow was ' + num(z.rest) + ' mL/min. What is it now?'),
        todo: 'Resistance goes with 1 ÷ radius⁴.',
        slips: slips(k, tol, [{ value: (pct ? 100 : z.rest) * f, why: 'That uses the ratio of the radii once. Flow goes with its fourth power.' }, { value: (pct ? 100 : z.rest) * f * f, why: 'That is the square, which is how the area changes. Flow goes with the fourth power.' }, { value: (pct ? 100 : z.rest) / Math.pow(f, 4), why: 'Upside down: a ' + (f < 1 ? 'narrower' : 'wider') + ' vessel lets ' + (f < 1 ? 'less' : 'more') + ' through.' }, { value: (pct ? 100 : z.rest) * Math.abs(1 - Math.pow(f, 4)), why: 'That is how much the flow changed by. The question asks what it is now.' }]),
        hints: ['Divide the new radius by the old one first.', r1 + ' ÷ ' + r0 + ' = ' + num(f, 3) + '. Now take that number to the fourth power.'],
        solution: ['Ratio of the radii: ' + r1 + ' ÷ ' + r0 + ' = ' + num(f, 3) + '.', 'Fourth power: ' + num(f, 3) + '⁴ = ' + num(Math.pow(f, 4), 3) + '.', pct ? 'The flow is ' + num(k) + '% of what it was.' : num(z.rest) + ' × ' + num(Math.pow(f, 4), 3) + ' = ' + num(key) + ' mL/min.'] };
    },
    need: function(r){
      var z = r.pick(ORGANS), r0 = r.int(10, 30), q = r.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5]), f = Math.pow(q, 0.25), key = r0 * f, tol = Math.max(0.12, key * 0.012), fl = Math.round(z.rest * q);
      return { type: 'need', topic: T0, practice: '2', level: 'apply', diff: 3, organ: z.id, r0: r0, q: q, key: key, tol: tol, unit: 'μm', lab: 'New radius', from: state({ hold: 'pressure' }), to: one(z.id, f, 'pressure'),
        text: 'The arterioles of ' + z.the + ' have a radius of ' + r0 + ' μm, and the flow is ' + num(z.rest) + ' mL/min. At the same pressure, what radius gives ' + num(fl) + ' mL/min?', todo: 'One decimal is enough.',
        slips: slips(key, tol, [{ value: r0 * q, why: 'That moves the radius as much as the flow. A small change of radius is enough: take the fourth root.' }, { value: r0 * Math.sqrt(q), why: 'That is the square root. Flow goes with radius to the fourth, so take the root twice.' }, { value: r0 / f, why: 'The size of the change is right, the direction is not.' }, { value: r0 * Math.pow(q, 4), why: 'That raises to the fourth power. From flow back to radius it is the fourth root.' }]),
        hints: ['How many times the old flow is the new one? Then take the fourth root: the square root, twice.', num(fl) + ' ÷ ' + num(z.rest) + ' = ' + num(q, 2) + '. Its square root is ' + num(Math.sqrt(q), 3) + '.'],
        solution: ['The new flow is ' + num(q, 2) + ' times the old one.', 'Fourth root of ' + num(q, 2) + ' = ' + num(f, 3) + '.', 'New radius: ' + r0 + ' × ' + num(f, 3) + ' = ' + num(key, 1) + ' μm. ' + (q > 1 ? 'To get ' + num(q, 2) + ' times the flow, the radius rises only ' + num((f - 1) * 100) + '%.' : 'A radius ' + num((1 - f) * 100) + '% smaller cuts the flow by ' + num((1 - q) * 100) + '%.')] };
    },
    total: function(r){
      var L = M.shuffle(r, IDS.slice()).slice(0, r.pick([2, 3, 3])).sort(function(a, b){ return IDS.indexOf(a) - IDS.indexOf(b); }), o = {}; IDS.forEach(function(k){ o[k] = L.indexOf(k) < 0 ? 0 : r.pick([0.8, 0.9, 1, 1, 1.1, 1.2]); });
      var to = state({ r: o, hold: 'pressure' }), R = L.map(function(k){ var x = 1 / cond(to)[k]; return +x.toPrecision(3); }), g = 0, sum = 0; R.forEach(function(x){ g += 1 / x; sum += x; }); var key = 1 / g, tol = key * 0.02, n = L.length;
      return { type: 'total', topic: T3, practice: '2', level: 'apply', diff: 2, organs: L, R: R, key: key, tol: tol, unit: 'mmHg per L/min', lab: 'Total resistance', from: to, to: to,
        text: 'All organs but ' + (n === 2 ? 'two' : 'three') + ' are shut. The open ones, side by side, have resistances of ' + R.map(function(x, i){ return num(x, 1) + ' (' + org(L[i]).the.replace(/^the /, '') + ')'; }).join(n === 2 ? ' and ' : ', ').replace(/, ([^,]*)$/, ' and $1') + ' mmHg per L/min. What is the total resistance?', todo: 'One decimal is enough.',
        slips: slips(key, tol, [{ value: sum, why: 'Adding works for resistances in a row. These are side by side: add 1/R.' }, { value: sum / n, why: 'That is the average. Side by side, the total is smaller than the smallest one.' }, { value: g, why: 'That is 1/R for all of them together. Turn it over once more.' }, { value: sum === 0 ? 0 : 1 / sum, why: 'Turn each resistance over first, then add, then turn the sum over.' }]),
        hints: ['The total must be smaller than the smallest branch, because each branch is one more way through.', 'Add ' + R.map(function(x){ return '1/' + num(x, 1); }).join(' + ') + ', then turn the sum over.'],
        solution: [R.map(function(x){ return '1/' + num(x, 1); }).join(' + ') + ' = ' + num(g, 4) + '.', '1 ÷ ' + num(g, 4) + ' = ' + num(key, 1) + ' mmHg per L/min.', 'It is below ' + num(Math.min.apply(null, R), 1) + ', the smallest of them.'] };
    },
    turn: function(r){
      var z = r.pick(ORGANS), k = r.pick(['shut', 'narrow', 'open', 'limb', 'link']), f = k === 'shut' ? 0 : k === 'narrow' ? r.pick([0.6, 0.7, 0.8]) : r.pick([1.2, 1.3, 1.4, 1.5]);
      var ask = r.pick(['tpr', 'tpr', 'why']), up = k === 'shut' || k === 'narrow' || k === 'limb'; if(k === 'limb'){ z = org('muscle'); f = r.pick([0.9, 0.93]); } if(k === 'link'){ z = org('skin'); f = r.pick([1.25, 1.3]); }
      var who = r.pick(['An invented patient', 'A person in a textbook case', 'An invented runner', 'A volunteer in an imagined study', 'An invented teacher']);
      var t = { shut: 'Surgeons clamp the artery to ' + z.the + ', and no blood gets through.', narrow: 'The arterioles of ' + z.the + ' narrow to ' + num(f, 1) + ' of their radius.', open: 'The arterioles of ' + z.the + ' open to ' + num(f, 1) + ' times their radius.', limb: who + ' has a leg removed, and its vessels go with it.', link: who + ' gets a fistula for dialysis: a direct link between an artery and a vein of the arm.' }[k];
      var x = { up: 'paths', down: 'ways' }, L = up ? [['up', 'It rises: there ' + (k === 'narrow' ? 'is less room in one of the paths' : 'is one path fewer')], ['down', 'It falls: ' + (k === 'narrow' ? 'the vessel holds less blood' : 'the heart has less vessel to push through'), 'Vessels side by side are ways through, not loads. ' + (k === 'narrow' ? 'A tighter way' : 'One way fewer') + ' makes the crossing harder.'], ['same', 'It stays the same: the other organs did not change', 'The others did not change, but the total counts all paths together, and one of them ' + (k === 'narrow' ? 'got tighter.' : 'is gone.')], ['local', 'Only the resistance ' + (k === 'narrow' ? 'of that organ' : 'at that spot') + ' changes, never the total', 'The total is built from every branch: 1/R of the whole is the sum of 1/R of the parts.']]
        : [['down', 'It falls: there is ' + (k === 'link' ? 'one more way through' : 'more room in one of the paths')], ['up', 'It rises: ' + (k === 'link' ? 'one more vessel adds its resistance' : 'the wider vessels hold more blood'), k === 'link' ? 'In a row a vessel adds resistance. Side by side it adds a way through.' : 'What counts is how easily blood passes, and wider vessels let it pass more easily.'], ['same', 'It stays the same: the other organs did not change', 'The others did not change, but the total counts all paths together, and one of them opened.'], ['local', 'Only the resistance at that spot changes, never the total', 'The total is built from every branch: 1/R of the whole is the sum of 1/R of the parts.']];
      var to = one(z.id, f, 'output'), o = solve(to);
      return { type: 'turn', topic: k === 'limb' || k === 'link' ? T3 : T0, practice: '3', level: 'analyze', diff: 2, kind: k, organ: z.id, f: f, answer: up ? 'up' : 'down', key: up ? 'up' : 'down', from: state(), to: to, about: k === 'limb' || k === 'link',
        text: t + (ask === 'why' ? ' What happens to the total peripheral resistance, and why?' : ' What does the total peripheral resistance do?'), todo: 'Think of the organs as doors side by side.', options: opts(r, L), whys: whys(L),
        hints: ['Is there now more or less room for blood to cross from the arteries to the veins?', up ? 'A crowd leaves a hall by six doors. One of them ' + (k === 'narrow' ? 'is pulled half shut.' : 'is locked.') : 'A crowd leaves a hall by six doors. ' + (k === 'link' ? 'A seventh is opened.' : 'One of them is opened wider.')],
        solution: ['Side by side, 1/R adds. ' + (up ? 'A path that ' + (k === 'narrow' ? 'narrows adds less' : 'is gone adds nothing') + ', so the sum is smaller and the total resistance larger.' : 'A path that ' + (k === 'link' ? 'is new' : 'opens') + ' adds more, so the sum is larger and the total resistance smaller.'), (k === 'limb' || k === 'link' ? 'The picture shows it roughly' : 'On the picture') + ': ' + num(REST.tpr, 1) + ' goes to ' + num(o.tpr, 1) + ' mmHg per L/min.'] };
    },
    who: function(r){
      var a = r.pick(ORGANS), b = r.pick(ORGANS.filter(function(o){ return o !== a; })), hold = r.pick(['output', 'output', 'pressure']), f = r.pick([0, 0.6, 0.7, 0.8, 1.25, 1.3, 1.4, 1.5]), key = hold === 'pressure' ? 'same' : f < 1 ? 'more' : 'less';
      var to = one(a.id, f, hold), o = solve(to), ch = (o.P - PV) / DP - 1;
      var L = [['more', 'More, because the pressure rose', hold === 'pressure' ? 'The pressure did not rise: something kept it the same.' : 'Pressure rises when the total resistance rises. Here a path opened.'], ['less', 'Less, because the pressure fell', hold === 'pressure' ? 'The pressure did not fall: something kept it the same.' : 'Pressure falls when the total resistance falls. Here a path ' + (f ? 'narrowed.' : 'closed.')],
        ['same', 'The same, because the pressure did not change', 'The output is what stays the same here. With another total resistance the pressure cannot stay as it was.'],
        f < 1 ? ['none', 'Less, because ' + a.the + ' ' + has(a, 'stands', 'stand') + ' before ' + b.the + ' in the line', 'These organs are not in a line. Each has its own branch from the arteries.'] : ['none', 'Nothing until ' + a.the + ' ' + has(a, 'has', 'have') + ' enough', 'Blood does not serve organs in turn. All of them take their share at the same moment.']].map(function(x){ return x[0] === key ? x.slice(0, 2) : x; });
      return { type: 'who', topic: T1, practice: '3', level: 'analyze', diff: 3, organ: a.id, other: b.id, f: f, hold: hold, answer: key, key: key, from: state({ hold: hold }), to: to,
        text: (f === 0 ? 'The arterioles of ' + a.the + ' shut.' : 'The arterioles of ' + a.the + (f < 1 ? ' narrow' : ' open') + ' to ' + num(f, 2) + (f < 1 ? ' of' : ' times') + ' their usual radius.') + (hold === 'output' ? ' The heart goes on pumping the same amount.' : ' The heart adjusts so that arterial pressure stays the same.') + ' The arterioles of ' + b.the + ' do not change. What flow ' + has(b, 'does ', 'do ') + b.the + ' get?',
        todo: 'Flow = pressure difference ÷ the organ’s own resistance.', options: opts(r, L), whys: whys(L),
        hints: ['The resistance of ' + b.the + ' is as before. So ask only one thing: what does the pressure do?', hold === 'pressure' ? 'The pressure is held. What is left to change?' : 'Same output, ' + (f < 1 ? 'higher' : 'lower') + ' total resistance. Pressure is output × resistance.'],
        solution: [hold === 'pressure' ? 'Same pressure, same arterioles: the flow of ' + b.the + ' stays at ' + flowT(o.flow[b.id]) + '. Only the heart’s output changes, from ' + num(REST_CO, 1) + ' to ' + num(o.co, 1) + ' L/min.' : 'The total resistance ' + (f < 1 ? 'rises' : 'falls') + ' from ' + num(REST.tpr, 1) + ' to ' + num(o.tpr, 1) + ', so at the same output the pressure ' + (f < 1 ? 'climbs' : 'drops') + ' from ' + PA + ' to ' + num(o.P) + ' mmHg.', hold === 'pressure' ? 'This is why the body guards arterial pressure: each organ can then set its own flow.' : 'All organs feel that pressure. ' + cap(b.the) + ' ' + has(b, 'goes', 'go') + ' from ' + flowT(b.rest / 1000) + ' to ' + flowT(o.flow[b.id]) + ', ' + num(Math.abs(ch) * 100) + '% ' + (ch > 0 ? 'more' : 'less') + '.'] };
    },
    press: function(r){
      var L = M.shuffle(r, ORGANS.filter(function(o){ return o.id !== 'heart'; })).slice(0, r() < 0.5 ? 1 : 2), hold = r.pick(['output', 'pressure']), rest = REST_CO, now = rest, o = {}, up = r() < 0.5, D = [];
      L.forEach(function(z, i){ var R = i === 0 && L.length === 1 && r() < 0.25 ? 0 : (up ? r.pick([1.25, 2, 2.5, 4, 5]) : r.pick([0.25, 0.4, 0.5, 0.8])), m = R ? 1 / R : 0; if(!R) up = true; o[z.id] = Math.pow(m, 0.25); now -= z.rest / 1000 * (1 - m); D.push({ z: z, R: R, m: m, was: z.rest / 1000, is: z.rest / 1000 * m }); });
      var to = state({ r: o, hold: hold }), tpr = DP / now, key = hold === 'output' ? PV + rest * tpr : now, tol = hold === 'output' ? Math.max(1.6, key * 0.012) : 0.06, oth = rest; D.forEach(function(d){ oth -= d.was; });
      function f2(x){ return x.toFixed(2); }
      var tell = D.map(function(d){ return d.z.the + ' ' + has(d.z, 'takes ', 'take ') + f2(d.was); }).join(' and '), then = D.map(function(d){ return 'the arterioles of ' + d.z.the + (d.R ? (d.R > 1 ? ' narrow' : ' open') + ' until their resistance is ' + (d.R === 2 ? 'twice' : d.R === 0.5 ? 'half of' : num(d.R, 2) + (d.R > 1 ? ' times' : ' of')) + ' what it was' : ' shut'); }).join(', and ');
      return { type: 'press', topic: T0, practice: '2', level: 'analyze', diff: 3, D: D.map(function(d){ return { id: d.z.id, R: d.R }; }), hold: hold, key: key, tol: tol, unit: hold === 'output' ? 'mmHg' : 'L/min', lab: hold === 'output' ? 'New arterial pressure' : 'New output of the heart', from: state({ hold: hold }), to: to,
        text: 'At rest arterial pressure is ' + PA + ' mmHg, venous pressure ' + PV + ' and the output ' + num(rest, 1) + ' L/min. Of that, ' + tell + ' L/min. Then ' + then + '. ' + (hold === 'output' ? 'The heart keeps pumping ' + num(rest, 1) + ' L/min. What is the arterial pressure now?' : 'The pressures are held. What does the heart pump now?'),
        todo: hold === 'output' ? 'First ask what the flows would be at the old pressure.' : 'The other organs do not change.',
        slips: slips(key, tol, hold === 'output' ? [{ value: PA, why: 'With another total resistance the same output needs another pressure.' }, { value: rest * tpr, why: 'That is the pressure difference. Add the ' + PV + ' mmHg of the veins.' }, { value: PV + DP * now / rest, why: 'Upside down: ' + (up ? 'a harder crossing needs more pressure, not less.' : 'an easier crossing needs less pressure, not more.') }]
          : [{ value: rest, why: 'The output is what changes here: it is the sum of what the organs take.' }, { value: rest + (rest - now), why: 'The other way: ' + (up ? 'more resistance means less flow.' : 'less resistance means more flow.') }, { value: now - oth, why: 'That is only what changed. Add the organs that did not.' }]),
        hints: ['At the old pressure the organs that did not change take ' + f2(oth) + ' L/min, and ' + D.map(function(d){ return d.z.the + ' ' + f2(d.is); }).join(' and ') + '.', hold === 'output' ? 'That makes ' + f2(now) + ' L/min at a difference of ' + DP + ' mmHg. How much difference moves ' + num(rest, 1) + '?' : 'Add them.'],
        solution: hold === 'output' ? ['At a difference of ' + DP + ' mmHg all paths together would now carry ' + f2(now) + ' L/min.', 'Total resistance: ' + DP + ' ÷ ' + f2(now) + ' = ' + num(tpr, 1) + ' mmHg per L/min (it was ' + num(DP / rest, 1) + ').', num(rest, 1) + ' × ' + num(tpr, 1) + ' = ' + num(rest * tpr) + ' mmHg, plus ' + PV + ' in the veins: ' + num(key) + ' mmHg.'] : ['The organs that did not change still take ' + f2(oth) + ' L/min.'].concat(D.map(function(d){ return cap(d.z.the) + ' now ' + has(d.z, 'takes ', 'take ') + (d.R ? f2(d.was) + ' ÷ ' + num(d.R, 2) + ' = ' + f2(d.is) : 'nothing') + '.'; }), ['Together ' + f2(key) + ' L/min. The heart has to pump what the organs take.']) };
    },
    share: function(r){
      var z = r.pick(ORGANS), to = mixed(r, r.pick(['output', 'pressure'])), o = solve(to), back = r() < 0.4, tp = +o.tpr.toPrecision(3), ro = +(1 / cond(to)[z.id]).toPrecision(3), co = +o.co.toFixed(1), fl = Math.round(o.flow[z.id] * 1000 / 10) * 10;
      var key = back ? fl / co / 10 : tp / ro * 100, tol = Math.max(0.35, key * 0.025);
      return { type: 'share', topic: T2, practice: '2', level: 'apply', diff: back ? 1 : 3, organ: z.id, back: back, tpr: tp, ro: ro, co: co, fl: fl, key: key, tol: tol, unit: '%', lab: 'Share of the output', from: to, to: to,
        text: back ? 'The heart pumps ' + num(co, 1) + ' L/min, and ' + z.the + ' ' + has(z, 'gets', 'get') + ' ' + num(fl) + ' mL/min. What share of the output is that?' : 'The resistance of ' + z.the + ' alone is ' + num(ro, 1) + ' mmHg per L/min. The total resistance of the body is ' + num(tp, 1) + '. What share of the heart’s output goes to ' + z.the + '?',
        todo: 'Give a percent.',
        slips: slips(key, tol, back ? [{ value: fl / co, why: 'Mind the units: milliliters over liters. Turn ' + num(co, 1) + ' L into ' + num(co * 1000) + ' mL.' }, { value: key / 100, why: 'That is the fraction. Times 100 for a percent.' }, { value: co * 1000 / fl, why: 'Upside down: the part goes over the whole.' }] : [{ value: ro / tp, why: 'Upside down. A larger resistance means a smaller share.' }, { value: 100 / 6, why: 'Blood does not split evenly. Each organ takes a share that fits its resistance.' }, { value: tp / ro, why: 'That is the fraction. Times 100 for a percent.' }, { value: 100 - key, why: 'That is what all the others get.' }]),
        hints: back ? ['Part over whole, in the same units.', num(co, 1) + ' L/min is ' + num(co * 1000) + ' mL/min.'] : ['The organ and the whole body lie between the same two pressures. Flow is that difference over the resistance.', 'Organ: ΔP ÷ ' + num(ro, 1) + '. Whole body: ΔP ÷ ' + num(tp, 1) + '. In the ratio ΔP cancels.'],
        solution: back ? [num(fl) + ' ÷ ' + num(co * 1000) + ' = ' + num(key / 100, 3) + ', or ' + num(key, 1) + '%.'] : ['Both have the same pressure difference, so the share is the total resistance over the organ’s own.', num(tp, 1) + ' ÷ ' + num(ro, 1) + ' = ' + num(key / 100, 3) + ', or ' + num(key, 1) + '%.'] };
    },
    lungs: function(r){
      var k = r.pick(['sum', 'miss', 'beat']), to = mixed(r, 'pressure'), fl = IDS.map(function(id){ return Math.round(solve(to).flow[id] * 100) * 10; }), tot = 0; fl.forEach(function(x){ tot += x; });
      if(k === 'beat'){ var hr = r.int(52, 96), sv = Math.round(tot / hr), kk = hr * sv / 1000; return { type: 'lungs', topic: T3, practice: '3', level: 'apply', diff: 2, kind: k, hr: hr, sv: sv, key: kk, tol: 0.06, unit: 'L/min', lab: 'Output of the left ventricle', from: to, to: to,
        text: 'The right ventricle pumps ' + sv + ' mL into the lungs with each beat, ' + hr + ' times a minute. Over a few minutes, what does the left ventricle pump into the aorta?', todo: 'In liters a minute.',
        slips: slips(kk, 0.06, [{ value: kk * 1000, why: 'Those are milliliters. The answer is wanted in liters.' }, { value: kk * 3, why: 'The left side pushes harder, not more. Both sides move the same blood.' }, { value: kk / 2, why: 'The two sides do not share the output. All of it passes through each.' }, { value: kk * 2, why: 'The two sides do not add up. The same blood passes one after the other.' }]),
        hints: ['Blood that leaves the lungs has only one place to go: the left side of the heart.', 'Both sides pump the same. Beats times volume: ' + hr + ' × ' + sv + '.'], solution: ['The two loops are in a row, so the left ventricle pumps what comes from the lungs: the output of the right one.', hr + ' × ' + sv + ' = ' + num(hr * sv) + ' mL, or ' + num(kk, 2) + ' L/min.'] }; }
      var i = r.int(0, 5), z = ORGANS[i], sum = k === 'sum', key = sum ? tot / 1000 : fl[i], tol = sum ? 0.06 : 12;
      return { type: 'lungs', topic: T3, practice: '2', level: 'apply', diff: 2, kind: k, fl: fl, miss: i, key: key, tol: tol, unit: sum ? 'L/min' : 'mL/min', lab: sum ? 'Flow through the lungs' : 'Flow of ' + z.the, from: to, to: to,
        text: (sum ? '' : 'The lungs carry ' + num(tot / 1000, 2) + ' L/min. ') + 'Flows in mL/min: ' + ORGANS.map(function(o, j){ return sum || j !== i ? o.name.toLowerCase() + ' ' + num(fl[j]) : ''; }).filter(Boolean).join(', ') + '. ' + (sum ? 'How much blood passes through the lungs in a minute?' : 'What is left for ' + z.the + '?'), todo: sum ? 'In liters a minute.' : 'In milliliters a minute.',
        slips: slips(key, tol, sum ? [{ value: tot, why: 'Those are milliliters. The answer is wanted in liters.' }, { value: tot / 6000, why: 'That is the average of the organs. The lungs get all of it.' }, { value: tot / 7000, why: 'The lungs are not a seventh branch. They come after the organs, and all the blood passes them.' }, { value: tot / 2000, why: 'The right heart does not pump half. All the blood passes through it.' }] : [{ value: tot - fl[i], why: 'That is what the five others take. Take it from the flow of the lungs.' }, { value: tot, why: 'That is the flow of the lungs. The five others have had their part of it.' }]),
        hints: [sum ? 'The lungs are not beside the organs. They are in a row with all of them.' : 'What passes the lungs is what all six organs take together.', (sum ? 'So add the six flows' : 'The five others take ' + num(tot - fl[i]) + ' mL/min') + '.'],
        solution: sum ? ['Every organ’s blood goes back to the right heart and on through the lungs.', 'The sum is ' + num(tot) + ' mL, or ' + num(key, 2) + ' L/min.'] : ['Lungs: ' + num(tot) + ' mL/min, the sum of all six.', num(tot) + ' − ' + num(tot - fl[i]) + ' = ' + num(key) + ' mL/min.'] };
    },
    // done on the picture: turn the knobs until the goal is met
    set: function(r){
      var k = r.pick(['pressure', 'pressure', 'flow', 'output']), z, f, o = {}, from, sol, goal, lock = [], t, todo, h, s;
      if(k === 'pressure'){
        z = r.pick([org('muscle'), org('gut'), org('skin'), org('kidneys')]); f = z.id === 'skin' ? r.pick([1.25, 1.35, 1.45]) : r.pick([1.15, 1.2, 1.25, 1.3]); o[z.id] = f; from = state({ r: o, hold: 'output' }); lock = [z.id, 'brain', 'heart'];
        var need = REST_CO / DP, g = cond(from), fix = g[z.id] + g.brain + g.heart, free = g.all - fix, x = Math.pow(Math.max(0.0001, (need - fix) / free), 0.25), rr = {}; IDS.forEach(function(q){ rr[q] = lock.indexOf(q) < 0 ? +x.toFixed(2) : from.r[q]; }); sol = state({ r: rr, hold: 'output' }); goal = { of: 'pressure', lo: 88, hi: 96 };
        t = 'The arterioles of ' + z.the + ' have opened, and at the same output pressure has dropped to ' + num(solve(from).P) + ' mmHg. Bring it back to between 88 and 96, without touching ' + z.the + ', the brain or the heart muscle.'; todo = 'Use the other three knobs. This is what the nerves do in the body.';
        h = ['The total resistance fell. Make it rise again.', 'Narrow the three free organs a little each, to around ' + num(x, 2) + ' of their radius.']; s = ['Three organs near ' + num(x, 2) + ' of their usual radius bring pressure back to about ' + num(solve(sol).P) + ' mmHg.', 'The brain gets its usual flow again, and the blood for ' + z.the + ' comes from the organs you narrowed.'];
      } else if(k === 'flow'){
        z = r.pick(ORGANS); var q2 = r.pick([0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 1.4, 1.5, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3, 3.5, 4]), tg = Math.round(z.rest * q2 / 10) * 10; f = Math.pow(tg / z.rest, 0.25); from = state({ hold: 'pressure' }); o[z.id] = +f.toFixed(2); sol = state({ r: o, hold: 'pressure' }); lock = IDS.filter(function(q){ return q !== z.id; }); goal = { of: 'flow', id: z.id, lo: tg * 0.94 / 1000, hi: tg * 1.06 / 1000 };
        t = 'Pressure is held at ' + PA + ' mmHg. Turn the arterioles of ' + z.the + ' until they let ' + num(tg) + ' mL/min through instead of ' + num(z.rest) + '.'; todo = 'The flow stays hidden until you check. Within 6% counts.';
        h = ['Work out the radius first: the fourth root of the ratio of the flows.', num(tg) + ' ÷ ' + num(z.rest) + ' = ' + num(tg / z.rest, 2) + ', and its square root, twice, is ' + num(f, 2) + '.']; s = [num(tg) + ' ÷ ' + num(z.rest) + ' = ' + num(tg / z.rest, 2) + '. The fourth root is ' + num(f, 2) + '.', 'So ' + num(f, 2) + ' of the usual radius is enough for ' + num(tg / z.rest, 2) + ' times the flow.'];
      } else {
        z = r.pick([org('muscle'), org('gut'), org('kidneys')]); var c1 = r.pick([4.4, 4.5, 4.6, 4.7, 4.8, 5.8, 6, 6.2, 6.5, 6.8, 7, 7.3, 7.5, 7.8, 8]), q3 = 1 + (c1 - REST_CO) / (z.rest / 1000); f = Math.pow(q3, 0.25); from = state({ hold: 'pressure' }); o[z.id] = +f.toFixed(2); sol = state({ r: o, hold: 'pressure' }); lock = IDS.filter(function(q){ return q !== z.id; }); goal = { of: 'output', lo: c1 - 0.15, hi: c1 + 0.15 };
        t = 'Pressure is held at ' + PA + ' mmHg, and the heart pumps ' + num(REST_CO, 1) + ' L/min. Using only the arterioles of ' + z.the + ', make it pump ' + num(c1, 1) + ' L/min.'; todo = 'The output stays hidden until you check. Within 0.15 L/min counts.';
        h = ['The other organs keep their flow. How much must ' + z.the + ' take?', cap(z.the) + ' must go from ' + num(z.rest / 1000, 1) + ' to ' + num(z.rest / 1000 * q3, 1) + ' L/min, which is ' + num(q3, 2) + ' times as much. Take the fourth root.']; s = ['The others keep ' + num(REST_CO - z.rest / 1000, 1) + ' L/min, so ' + z.the + ' must take ' + num(z.rest / 1000 * q3, 1) + '.', 'That is ' + num(q3, 2) + ' times the usual flow, and the fourth root is ' + num(f, 2) + ' of the usual radius.'];
      }
      return { type: 'set', topic: k === 'pressure' ? T1 : T0, practice: '3', level: 'analyze', diff: 3, kind: k, organ: z.id, goal: goal, lock: lock, from: from, to: sol, sol: sol, text: t, todo: todo, hints: h, solution: s };
    }
  };
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }
  function readNum(s){
    s = String(s == null ? '' : s).trim(); if(!s) return null;
    var m = /^(?:about|=|~|≈)?\s*([-−]?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d+)?)\s*(ml|l|liters?|litres?|milliliters?|mmhg|%|percent|μm|um|µm|microns?|micrometers?)?(?:\s*(?:\/|per|a)\s*(?:min(?:ute)?|l\/min).*)?\.?$/i.exec(s);
    if(!m || !/\d/.test(m[1])) return NaN; return { v: +m[1].replace(/,/g, '').replace('−', '-'), u: (m[2] || '').toLowerCase() };
  }
  /* check(p, answer): a number or an option key; for "set" the state on the picture */
  function check(p, a){
    if(p.type === 'set'){
      var o = solve(a), g = p.goal, v = g.of === 'pressure' ? o.P : g.of === 'flow' ? o.flow[g.id] : o.co, moved = !same(a.r, p.from.r);
      if(!moved) return { blank: true, why: ['Turn a knob on the picture first.'] };
      if(v >= g.lo && v <= g.hi) return { ok: true, why: [] };
      var hi = v > g.hi, u = g.of === 'pressure' ? num(v) + ' mmHg' : g.of === 'flow' ? num(Math.round(v * 1000)) + ' mL/min' : num(v, 1) + ' L/min';
      return { ok: false, why: ['That gives ' + u + ', which is too ' + (hi ? 'much' : 'little') + '. ' + (g.of === 'pressure' ? (hi ? 'Open the free organs a little.' : 'Narrow the free organs a little more.') : (hi ? 'Narrow it a little.' : 'Open it a little more.'))] };
    }
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one.'] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number first.'] }; if(typeof n === 'number') return { blank: true, why: ['This box reads a number, with or without its unit.'] };
    var x = n.v; if(p.unit === 'L/min' && /^m(l|illi)/.test(n.u)) x /= 1000; if(p.unit === 'mL/min' && /^l/.test(n.u)) x *= 1000;   // a unit that was typed is read
    if(Math.abs(x - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(x - p.slips[i].value) <= Math.max(p.tol * 0.8, Math.abs(p.slips[i].value) * 0.012)) return { ok: false, why: [p.slips[i].why] };
    if(Math.abs(x - p.key) <= Math.abs(p.key) * 0.06) return { ok: false, why: ['Close. Keep every digit until the last step, then round.'] };
    return { ok: false, why: [x > p.key ? 'Too large. Work through the steps once more.' : 'Too small. Work through the steps once more.'] };
  }

  M.register('bloodFlowLab', { PA: PA, PV: PV, PMAX: PMAX, COMAX: COMAX, RMIN: RMIN, RMAX: RMAX, REST_CO: REST_CO, ORGANS: ORGANS, IDS: IDS, REST: REST, PRESETS: PRESETS, TYPES: TYPES,
    org: org, num: num, cap: cap, state: state, solve: solve, blend: blend, preset: preset, which: which, same: same, says: says, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
