/* Heart Loop Lab model: HphMath.heartLoopLab (docs/tools-v2-heart-loop-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/humanphysiology-tool-checks/heart-loop-lab.mjs) and the test run this code.

   One left ventricle, one beat. Three influences, each moving a different side of the pressure-volume loop:
     filling   the filling pressure sets the end-diastolic volume on the course's filling curve (EDPVR)
     load      the artery's elastance Ea: the end-systolic pressure is Ea x the volume ejected into the aorta
     strength  the slope E of the end-systolic line, with ESV = V0 + Pes / E   (the course's own equation)
   Those three close on one another, so one beat is solved, not read off:
     Pes = Ea'(EDV - V0) / (1 + Ea'/E),  ESV = V0 + Pes/E,  SV = EDV - ESV,   Ea' = Ea x (1 - leak)
   A leaking mitral valve sends a share `leak` of the beat back into the atrium, so the ventricle works against a lighter load
   (Ea') and only (1 - leak) of the beat goes forward.
     B, EDPVR (Klotz), PRESETS, HANDS, state(o), beat(st), path(st), says(st, o), TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.HphMath;
  if(!M) return;
  /* ---- the constants, every one named in the "?" sheet of the tool */
  var B = {
    E0: 2.0, V0: 10,            // the course's own end-systolic line: ESV = 10 + Pes/2.0
    Ea0: 90 / 65,               // chosen so that the course's rest beat comes out: EDV 120, Pes 90, SV 65
    fill0: 8, Ved0: 120,        // the rest beat the filling curve is built around (EDV 120 mL at a filling pressure of 8 mmHg)
    An: 27.78, Bn: 2.76,        // Klotz's normalized filling curve
    HR0: 70, open: 0.85, peak: 1.10,   // the aortic pressures are drawn as shares of the end-systolic pressure
    fillLo: 2, fillHi: 20, EaLo: 0.6, EaHi: 3.4, ELo: 0.6, EHi: 4.2, stiffLo: 1, stiffHi: 3
  };
  // Klotz: V0d = Ved(0.6 - 0.006 Ped), V30 = V0d + (Ved - V0d)/(Ped/An)^(1/Bn), then P = alpha x V^beta through (Ved, Ped) and (V30, 30)
  var V0d = B.Ved0 * (0.6 - 0.006 * B.fill0), V30 = V0d + (B.Ved0 - V0d) / Math.pow(B.fill0 / B.An, 1 / B.Bn);
  var beta = Math.log(B.fill0 / 30) / Math.log(B.Ved0 / V30), alpha = 30 / Math.pow(V30, beta);
  B.beta = beta; B.alpha = alpha; B.V30 = V30;
  function edpOf(V, stiff){ return (stiff || 1) * alpha * Math.pow(Math.max(1, V), beta); }
  function edvOf(P, stiff){ return Math.pow(Math.max(0.2, P) / ((stiff || 1) * alpha), 1 / beta); }

  function num(x, d){ var s = +(+x).toFixed(d == null ? 0 : d), t = String(Math.abs(s)).split('.'); t[0] = t[0].replace(/\B(?=(\d{3})+$)/g, ','); return (s < 0 ? '−' : '') + t.join('.'); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function state(o){
    o = o || {}; var c = o.free ? function(v){ return v; } : clamp;                  // free: a problem's own beat, which may lie outside the knob's ranges
    return { hand: o.hand || 'fill', fill: o.fill == null ? B.fill0 : c(o.fill, B.fillLo, B.fillHi), ea: o.ea == null ? B.Ea0 : c(o.ea, B.EaLo, B.EaHi),
      E: o.E == null ? B.E0 : c(o.E, B.ELo, B.EHi), stiff: o.stiff == null ? 1 : clamp(o.stiff, B.stiffLo, B.stiffHi), leak: o.leak || 0, ar: o.ar || 0, V0: o.V0 == null ? B.V0 : o.V0, HR: o.HR || B.HR0 };
  }
  function same(a, b){ return ['fill', 'ea', 'E', 'stiff', 'leak', 'ar', 'V0', 'HR'].every(function(k){ return Math.abs(a[k] - b[k]) < 0.004; }); }
  /* part of the way from one state to another, so that a case can be seen arriving */
  function between(a, b, t){ var o = {}; Object.keys(b).forEach(function(k){ o[k] = typeof b[k] === 'number' ? a[k] + (b[k] - a[k]) * t : b[k]; }); return o; }
  /* the state whose beat has exactly these volumes and this end-systolic pressure */
  function fit(EDV, ESV, Pes, V0){ V0 = V0 == null ? B.V0 : V0; return state({ free: true, fill: edpOf(EDV, 1), E: Pes / (ESV - V0), ea: Pes / (EDV - ESV), V0: V0 }); }
  /* ---- one beat */
  function beat(st){
    var EDV = edvOf(st.fill, st.stiff), back = st.leak || st.ar || 0, V0 = st.V0, Ea = st.ea * (1 - back);     // back: the share that comes back through a leaking valve
    var Pes = Ea * (EDV - V0) / (1 + Ea / st.E), ESV = V0 + Pes / st.E;
    if(ESV > EDV){ ESV = EDV; Pes = (ESV - V0) * st.E; }
    var SV = Math.max(0, EDV - ESV), fwd = SV * (1 - back);
    var o = { EDV: EDV, ESV: ESV, SV: SV, fwd: fwd, EF: EDV > 0 ? SV / EDV : 0, fEF: EDV > 0 ? fwd / EDV : 0, Pes: Pes, EDP: edpOf(EDV, st.stiff),
      open: Pes * (st.ar ? 0.6 : B.open), peak: Pes * B.peak, CO: fwd * st.HR / 1000, leak: st.leak, ar: st.ar, E: st.E, ea: st.ea };
    o.work = area(path(st, o)); o.mean = o.SV > 0 ? o.work / o.SV : 0;           // stroke work is the area inside the drawn loop
    o.joule = o.work * 0.000133;                                                  // the notes' conversion, mmHg·mL to joules
    return o;
  }
  /* ---- the loop as it is drawn, counterclockwise from the end of filling. Each point is [volume, pressure]. */
  function path(st, o){
    o = o || beat(st); var P = [], i, n = 16, V, t;
    // a leaking mitral valve sends blood back into the atrium while both valves should be shut: half of the leak before
    // the aortic valve opens and half after it shuts (the split is drawn, not solved; the "?" sheet says so)
    var half = o.SV * st.leak * 0.5, wet = o.SV * (st.ar || 0) * 0.5, V1 = o.ESV + wet, ESVo = edpOf(V1, st.stiff);
    // a leaking aortic valve lets blood back in as soon as the pressure falls: half of it before filling starts, the rest during it
    for(i = 0; i <= n; i++){ V = V1 + (o.EDV - V1) * i / n; P.push([V, edpOf(V, st.stiff)]); }                           // filling, along the filling curve itself
    for(i = 1; i <= n; i++){ t = i / n; P.push([o.EDV - half * t, o.EDP + (o.open - o.EDP) * t]); }                            // up the right side, to the aortic valve
    for(i = 1; i <= n; i++){ t = i / n; P.push([o.EDV - half - (o.EDV - half - o.ESV - half) * t,                              // ejection, through the peak
      o.open * (1 - t) + o.Pes * t + (o.peak - (o.open + o.Pes) / 2) * Math.sin(Math.PI * t)]); }
    for(i = 1; i <= n; i++){ t = i / n; P.push([o.ESV + half * (1 - t) + wet * t, o.Pes + (ESVo - o.Pes) * t]); }                         // down the left side, back to the filling curve
    return P;
  }
  function area(P){ var a = 0, i, j; for(i = 0, j = P.length - 1; i < P.length; j = i++) a += (P[j][0] - P[i][0]) * (P[j][1] + P[i][1]) / 2; return Math.abs(a); }

  var PRESETS = [
    { id: 'rest', tab: 'At rest', s: {} },
    { id: 'fill', tab: 'More filling', s: { fill: 16 } },
    { id: 'load', tab: 'A heavy aorta', s: { ea: 2.3, hand: 'load' } },
    { id: 'adren', tab: 'Adrenaline', s: { E: 3.4, fill: 9.5, HR: 110, hand: 'strength' } },
    { id: 'weak', tab: 'A weak heart', s: { E: 0.9, fill: 16, hand: 'strength' } },
    { id: 'leak', tab: 'A leaking mitral valve', s: { leak: 0.4, fill: 13 } }
  ];
  function preset(id){ return PRESETS.filter(function(p){ return p.id === id; })[0] || PRESETS[0]; }
  function which(st){ var f = PRESETS.filter(function(p){ return same(state(p.s), st); })[0]; return f ? f.id : ''; }
  var REST = beat(state());
  /* ---- the three handles: which side of the loop the student is holding */
  var HANDS = [
    { id: 'fill', tab: 'Filling', side: 'the right side', what: 'the filling pressure', unit: 'mmHg', lo: B.fillLo, hi: B.fillHi, step: 0.5, get: function(st){ return st.fill; }, set: function(st, v){ st.fill = v; } },
    { id: 'load', tab: 'Aortic load', side: 'the top', what: 'the load the aorta puts on the beat', unit: 'mmHg per mL', lo: B.EaLo, hi: B.EaHi, step: 0.02, get: function(st){ return st.ea; }, set: function(st, v){ st.ea = v; } },
    { id: 'strength', tab: 'Strength', side: 'the end-systolic line', what: 'the strength of the muscle', unit: 'mmHg per mL', lo: B.ELo, hi: B.EHi, step: 0.05, get: function(st){ return st.E; }, set: function(st, v){ st.E = v; } }
  ];
  function hand(id){ return HANDS.filter(function(h){ return h.id === id; })[0] || HANDS[0]; }

  /* ---- the line under the picture. [[v|...]] volumes, [[p|...]] pressures, [[s|...]] the muscle */
  function says(st, o){
    o = o || beat(st); var w = which(st), a;
    if(w === 'rest') return 'The ventricle fills to [[v|' + num(o.EDV) + ' mL]], ejects [[v|' + num(o.SV) + ' mL]] and keeps [[v|' + num(o.ESV) + ' mL]], ending the beat at [[p|' + num(o.Pes) + ' mmHg]]. Grab the side of the loop you want to move.';
    // the sentence starts from the side the student is holding, then from whatever else is not at rest
    var moved = { fill: Math.abs(st.fill - B.fill0) > 0.2, load: Math.abs(st.ea - B.Ea0) > 0.02, strength: Math.abs(st.E - B.E0) > 0.02 };
    var h = moved[st.hand] ? st.hand : ['fill', 'load', 'strength'].filter(function(x){ return moved[x]; })[0];
    if(st.leak) a = 'A leaking mitral valve sends ' + num(st.leak * 100) + '% of every beat back into the atrium, so the upright sides of the loop are gone';
    else if(w === 'adren') a = 'Adrenaline steepens the end-systolic line to [[s|' + num(st.E, 1) + ']] and the heart runs at ' + num(st.HR) + ' a minute';
    else if(w === 'weak') a = 'A weak muscle has a flatter end-systolic line, [[s|' + num(st.E, 1) + ']] instead of ' + num(B.E0, 1) + ', and it is filled harder to make up for it';
    else if(h === 'fill') a = 'You filled the ventricle at ' + num(st.fill, 1) + ' mmHg, ' + (st.fill > B.fill0 ? 'more' : 'less') + ' than at rest, so the right side of the loop moved ' + (st.fill > B.fill0 ? 'right' : 'left');
    else if(h === 'load') a = 'You made the aorta ' + (st.ea > B.Ea0 ? 'harder' : 'easier') + ' to eject into, so the beat ends ' + (st.ea > B.Ea0 ? 'higher' : 'lower') + ' on the same end-systolic line';
    else if(h === 'strength') a = 'You ' + (st.E > B.E0 ? 'steepened' : 'flattened') + ' the end-systolic line to [[s|' + num(st.E, 1) + ']]';
    else a = 'This is close to the beat at rest';
    var d = o.SV - REST.SV, c = Math.abs(d) < 0.6 ? ', as at rest' : ', ' + num(Math.abs(d)) + ' mL ' + (d > 0 ? 'more' : 'less') + ' than at rest';
    return a + '. Each beat ejects [[v|' + num(o.SV) + ' mL]]' + (st.leak ? ', but only [[v|' + num(o.fwd) + ' mL]] of it reaches the aorta, and leaves ' : c + ', and leaves ') + '[[v|' + num(o.ESV) + ' mL]] behind at [[p|' + num(o.Pes) + ' mmHg]].';
  }

  /* ================================================================ Test yourself */
  var T0 = 'pressure-volume-loops', T1 = 'contractility-afterload', T2 = 'frank-starling', T3 = 'heart-failure';
  var TYPES = [
    { value: 'read', label: 'Read the loop' }, { value: 'corner', label: 'Which valve, which corner' }, { value: 'phase', label: 'Name the phase' },
    { value: 'which', label: 'Which influence changed' }, { value: 'sv', label: 'Stroke volume from the line' }, { value: 'work', label: 'Stroke work' }, { value: 'valve', label: 'Which valve fault' }
  ];
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function whys(L){ var w = {}; L.forEach(function(x){ if(x[2]) w[x[0]] = x[2]; }); return w; }
  function slips(key, tol, L){ var seen = []; return L.filter(function(m){ var ok = isFinite(m.value) && Math.abs(m.value - key) > 2.01 * tol && !seen.some(function(v){ return Math.abs(v - m.value) <= tol; }); if(ok) seen.push(m.value); return ok; }); }
  var NAMES = ['Nadia', 'Omar', 'Ines', 'Tobias', 'Leila', 'Bram', 'Sofia', 'Kwame'];
  function who(r){ return r.pick(NAMES); }
  var GEN = {
    // the four numbers a loop carries, from its two sides
    read: function(r){
      var EDV = r.int(90, 200), ESV = r.int(30, Math.max(40, Math.round(EDV * 0.75))), SV = EDV - ESV, ask = r.pick(['sv', 'ef', 'ef', 'co', 'esv']), HR = r.int(52, 96), CO = SV * HR / 1000;
      var key = ask === 'sv' ? SV : ask === 'ef' ? SV / EDV * 100 : ask === 'co' ? CO : ESV, tol = ask === 'ef' ? 1.2 : ask === 'co' ? 0.12 : 1.2;
      // the left side is never printed in the one question that asks for it
      var txt = ask === 'esv' ? 'A loop of an invented person has its right side at ' + EDV + ' mL, and the loop is ' + SV + ' mL wide. How much blood is left in the ventricle at the end of the beat?'
        : 'A loop of an invented person has its right side at ' + EDV + ' mL and its left side at ' + ESV + ' mL' + (ask === 'co' ? ', and the heart beats ' + HR + ' times a minute' : '') + '. '
          + { sv: 'What is the stroke volume?', ef: 'What is the ejection fraction?', co: 'What is the cardiac output?' }[ask];
      return { type: 'read', topic: T0, practice: '2', level: 'apply', diff: ask === 'co' ? 2 : 1, ask: ask, EDV: EDV, ESV: ESV, HR: HR, key: key, tol: tol,
        unit: ask === 'ef' ? '%' : ask === 'co' ? 'L/min' : 'mL', lab: { sv: 'Stroke volume', ef: 'Ejection fraction', co: 'Cardiac output', esv: 'End-systolic volume' }[ask],
        text: txt, todo: 'The width of the loop is the stroke volume; its two upright sides are the two volumes.',
        slips: slips(key, tol, ask === 'ef' ? [{ value: SV / ESV * 100, why: 'The share is of what was in the ventricle before the beat, not of what is left.' }, { value: ESV / EDV * 100, why: 'That is the share left behind. The ejection fraction is the share that left.' }, { value: SV, why: 'That is the stroke volume in mL. Divide it by the end-diastolic volume and multiply by 100.' }]
          : ask === 'co' ? [{ value: SV * HR, why: 'That is in mL a minute. The answer is wanted in liters.' }, { value: EDV * HR / 1000, why: 'Only the stroke volume leaves on each beat, not the whole end-diastolic volume.' }]
          : ask === 'sv' ? [{ value: EDV + ESV, why: 'The width of the loop is a difference, not a sum.' }, { value: EDV, why: 'That is the volume before the beat, the right side of the loop.' }] : [{ value: EDV + SV, why: 'The blood that leaves is taken off the volume before the beat, not added to it.' }, { value: EDV, why: 'That is the right side of the loop, the volume before the beat.' }]),
        hints: [ask === 'esv' ? 'The width of the loop is what left, so the rest stayed.' : 'Stroke volume is the right side minus the left side.', ask === 'sv' ? EDV + ' − ' + ESV + '.' : ask === 'esv' ? EDV + ' − ' + SV + '.' : 'Stroke volume: ' + EDV + ' − ' + ESV + ' = ' + SV + ' mL.'],
        solution: ask === 'sv' ? ['Stroke volume: ' + EDV + ' − ' + ESV + ' = ' + SV + ' mL.', 'That width is the only volume that leaves on this beat.']
          : ask === 'ef' ? ['Stroke volume: ' + EDV + ' − ' + ESV + ' = ' + SV + ' mL.', num(SV) + ' ÷ ' + EDV + ' = ' + num(key, 1) + '%.', 'A healthy ventricle is usually about 60%.']
          : ask === 'co' ? ['Stroke volume: ' + EDV + ' − ' + ESV + ' = ' + SV + ' mL.', SV + ' × ' + HR + ' = ' + num(SV * HR) + ' mL a minute, or ' + num(key, 2) + ' L/min.', 'The rate is never on the loop: it has to come from outside it.']
          : ['What is left is the right side minus the width: ' + EDV + ' − ' + SV + ' = ' + ESV + ' mL.', 'That is the left side of the loop. The ventricle never empties; here ' + num(SV / EDV * 100) + '% of it left.'] };
    },
    // the four corners are the four valve events, asked either way round
    corner: function(r){
      var k = r.pick(['br', 'tl', 'tr', 'bl']), rev = r() < 0.45, w = who(r);
      var EV = { br: 'The mitral valve shuts', tr: 'The aortic valve opens', tl: 'The aortic valve shuts', bl: 'The mitral valve opens' };
      var WH = { br: 'The bottom right corner, where filling ends and the pressure starts to climb', tr: 'The corner where the pressure stops climbing at a fixed volume and the volume starts to fall',
        tl: 'The top left corner, where the volume stops falling and the pressure drops at a fixed volume', bl: 'The bottom left corner, where the pressure stops falling and the volume starts to rise' };
      var WHY = { br: 'The mitral valve shuts at the bottom right, when filling ends. That is the first heart sound.', tr: 'The aortic valve opens where the ventricle passes the pressure in the aorta, at the top of the right side.',
        tl: 'The aortic valve shuts at the top left, when ejection ends. That is the second heart sound.', bl: 'The mitral valve opens at the bottom left, when filling begins.' };
      var L = ['br', 'tr', 'tl', 'bl'].map(function(x){ return x === k ? [x, rev ? WH[x] : EV[x]] : [x, rev ? WH[x] : EV[x], WHY[x]]; });
      var text = rev ? 'On the loop of an invented person, ' + w + ', where does ' + EV[k].replace('The ', 'the ').replace(/s$/, '') + '?'
        : 'On the loop of an invented person, ' + w + ', look at ' + WH[k].charAt(0).toLowerCase() + WH[k].slice(1) + '. What happens to a valve there?';
      return { type: 'corner', topic: T0, practice: '3', level: 'recall', diff: rev ? 2 : 1, kind: k, rev: rev, answer: k, key: k, text: text,
        todo: 'Each corner of the loop is one valve opening or shutting.', options: opts(r, L), whys: whys(L),
        hints: ['Go round the loop counterclockwise: fill at the bottom, climb on the right, eject along the top, fall on the left.', 'An upright side means both valves are shut; a corner is where one of them moves.'],
        solution: ['The loop runs counterclockwise: filling at the bottom to the right, then up the right side, then left along the top, then down the left side.', WHY[k]] };
    },
    // which of the four phases a stretch of the loop is, asked either way round
    phase: function(r){
      var k = r.pick(['fill', 'iso', 'eject', 'relax']), rev = r() < 0.45, w = who(r);
      var NAME = { fill: 'Filling', iso: 'Isovolumetric contraction', eject: 'Ejection', relax: 'Isovolumetric relaxation' };
      var SEE = { fill: 'The volume rises and the pressure hardly changes', iso: 'The pressure climbs steeply and the volume does not change',
        eject: 'The volume falls while the pressure is high', relax: 'The pressure falls steeply and the volume does not change' };
      var WHY = { fill: 'In filling the volume rises, with the mitral valve open.', iso: 'In isovolumetric contraction the volume is fixed and the pressure climbs, with both valves shut.',
        eject: 'In ejection the volume falls, with the aortic valve open.', relax: 'In isovolumetric relaxation the volume is fixed and the pressure falls, with both valves shut.' };
      var L = ['fill', 'iso', 'eject', 'relax'].map(function(x){ return x === k ? [x, rev ? SEE[x] : NAME[x]] : [x, rev ? SEE[x] : NAME[x], WHY[x]]; });
      var text = rev ? 'On the loop of an invented person, ' + w + ', what does the stretch of ' + NAME[k].toLowerCase() + ' look like?'
        : 'On one stretch of an invented person’s loop, ' + SEE[k].charAt(0).toLowerCase() + SEE[k].slice(1) + '. Which phase of the beat is it?';
      return { type: 'phase', topic: T0, practice: '3', level: 'recall', diff: rev ? 2 : 1, kind: k, rev: rev, answer: k, key: k, text: text,
        todo: 'Volume on one axis, pressure on the other: look at which of them is moving.', options: opts(r, L), whys: whys(L),
        hints: ['An upright side of the loop means the volume is not changing, so both valves are shut.', 'Then ask whether the pressure is going up or down.'],
        solution: [SEE[k] + ', so ' + { iso: 'both valves are shut and the muscle is tightening', relax: 'both valves are shut and the muscle is letting go', fill: 'the mitral valve is open', eject: 'the aortic valve is open' }[k] + '.', 'That is ' + NAME[k].toLowerCase() + '.'] };
    },
    // which influence moved, from the numbers before and after
    which: function(r){
      var k = r.pick(['pre', 'after', 'cont']), EDV0 = r.int(110, 130), P0 = r.int(85, 98), E = r.between(1.7, 2.4, 2), ESV0 = Math.round(B.V0 + P0 / E), EDV1 = EDV0, ESV1, P1;
      // both beats end on an end-systolic line; only a stronger muscle gets a new, steeper one
      if(k === 'pre'){ EDV1 = EDV0 + r.int(14, 34); P1 = P0 + r.int(4, 12); ESV1 = Math.round(B.V0 + P1 / E); }
      else if(k === 'after'){ P1 = P0 + r.int(20, 36); ESV1 = Math.round(B.V0 + P1 / E); }
      else { EDV1 = EDV0 - r.int(0, 3); P1 = P0 + r.int(3, 11); ESV1 = ESV0 - r.int(12, 20); }
      var L = [['pre', 'More filling'], ['after', 'A heavier aortic load'], ['cont', 'A stronger muscle'], ['rate', 'A faster heart rate']].map(function(x){
        return x[0] === k ? x : x.concat([{ pre: 'More filling moves the right side of the loop to the right. Here it ' + (EDV1 === EDV0 ? 'stayed where it was.' : 'hardly moved.'),
          after: 'A heavier load leaves more blood behind at a higher pressure. Here the left side ' + (ESV1 > ESV0 ? 'rose, but so did the right side.' : 'moved the other way.'),
          cont: 'A stronger muscle empties the ventricle further, so the left side moves left. Here it ' + (ESV1 < ESV0 ? 'did, but check the right side.' : 'moved the other way.'), rate: 'The loop shows no time at all, so a rate cannot be read from it.' }[x[0]]]); });
      return { type: 'which', topic: T1, practice: '3', level: 'analyze', diff: 3, kind: k, answer: k, key: k,
        text: 'An invented person’s loop changes. Before: right side ' + EDV0 + ' mL, left side ' + ESV0 + ' mL, end-systolic pressure ' + P0 + ' mmHg. After: ' + EDV1 + ' mL, ' + ESV1 + ' mL and ' + P1 + ' mmHg. Which influence changed?',
        EDV0: EDV0, ESV0: ESV0, P0: P0, EDV1: EDV1, ESV1: ESV1, P1: P1, todo: 'Each influence moves a different side of the loop.', options: opts(r, L), whys: whys(L),
        hints: ['Work out the stroke volume before and after, then ask which side of the loop moved.', 'Right side ' + EDV0 + ' → ' + EDV1 + ', left side ' + ESV0 + ' → ' + ESV1 + '.'],
        solution: ['Stroke volume: ' + (EDV0 - ESV0) + ' mL before, ' + (EDV1 - ESV1) + ' mL after.', 'The right side went ' + EDV0 + ' → ' + EDV1 + ' and the left side ' + ESV0 + ' → ' + ESV1 + ', with the pressure ' + P0 + ' → ' + P1 + '.',
          { pre: 'Only filling moves the right side far while the left side hardly moves: more preload.', after: 'The right side stayed and the left side moved right at a much higher pressure: a heavier load.',
            cont: 'The left side moved left at a higher pressure with the same filling: the muscle itself is stronger.' }[k]] };
    },
    // the course's own equation, both ways round
    sv: function(r){
      var E = r.pick([1.2, 1.5, 2, 2.5, 3, 3.5]), V0 = r.pick([0, 5, 10, 15]), EDV = r.int(100, 170), P = r.int(70, 150), ask = r.pick(['sv', 'sv', 'esv', 'E']);
      var ESV = V0 + P / E, SV = EDV - ESV, guard = 0;
      while((SV < 18 || ESV < 18) && guard++ < 60){ EDV = r.int(100, 180); P = r.int(70, 140); E = r.pick([1.5, 2, 2.5, 3, 3.5]); ESV = V0 + P / E; SV = EDV - ESV; }
      var key = ask === 'sv' ? SV : ask === 'esv' ? ESV : E, tol = ask === 'E' ? 0.08 : 1.2;
      var text = ask === 'E' ? 'An invented ventricle has V₀ = ' + V0 + ' mL. It ends a beat at ' + num(P) + ' mmHg with ' + num(ESV, 1) + ' mL left inside. What is the slope E of its end-systolic line?'
        : 'An invented ventricle has an end-systolic line with E = ' + num(E, 1) + ' mmHg per mL and V₀ = ' + V0 + ' mL. It fills to ' + EDV + ' mL and ends the beat at ' + num(P) + ' mmHg. ' + (ask === 'sv' ? 'What is the stroke volume?' : 'How much blood is left at the end of the beat?');
      return { type: 'sv', topic: T1, practice: '2', level: 'apply', diff: 2, ask: ask, E: E, V0: V0, EDV: EDV, P: P, key: key, tol: tol, unit: ask === 'E' ? 'mmHg per mL' : 'mL',
        lab: ask === 'sv' ? 'Stroke volume' : ask === 'esv' ? 'End-systolic volume' : 'E', text: text, todo: 'ESV = V₀ + end-systolic pressure ÷ E.',
        slips: slips(key, tol, ask === 'sv' ? [{ value: EDV - P / E, why: 'V₀ belongs in the end-systolic volume too.' }, { value: ESV, why: 'That is what is left behind. The stroke volume is what left.' }, { value: EDV - V0 - P * E, why: 'Divide the pressure by E; do not multiply.' }]
          : ask === 'esv' ? [{ value: P / E, why: 'Add V₀, the volume the line meets at no pressure.' }, { value: EDV - (V0 + P / E), why: 'That is the stroke volume. The question asks what is left.' }, { value: V0 + P * E, why: 'Divide by E; a steeper line leaves less behind.' }]
          : [{ value: P / ESV, why: 'Take V₀ off the volume first: the line starts there.' }, { value: (ESV - V0) / P, why: 'Upside down. E is a pressure per mL.' }]),
        hints: ['ESV = V₀ + P ÷ E.', ask === 'E' ? 'E = P ÷ (ESV − V₀).' : 'Here that is ' + V0 + ' + ' + num(P) + ' ÷ ' + num(E, 1) + '.'],
        solution: ask === 'E' ? ['The line runs from V₀: ' + num(ESV, 1) + ' − ' + V0 + ' = ' + num(ESV - V0, 1) + ' mL.', 'E = ' + num(P) + ' ÷ ' + num(ESV - V0, 1) + ' = ' + num(key, 1) + ' mmHg per mL.']
          : ['End-systolic volume: ' + V0 + ' + ' + num(P) + ' ÷ ' + num(E, 1) + ' = ' + num(ESV, 1) + ' mL.', ask === 'esv' ? 'So ' + num(key, 1) + ' mL is left behind.' : 'Stroke volume: ' + EDV + ' − ' + num(ESV, 1) + ' = ' + num(key, 1) + ' mL.',
            'The load moves the corner along the line; only a change of E moves the line itself.'] };
    },
    // the area inside the loop, as the notes estimate it
    work: function(r){
      var SV = r.int(50, 95), P = r.int(85, 145), ask = r.pick(['work', 'work', 'joule', 'right']);
      var W = SV * P, key = ask === 'joule' ? W * 0.000133 : ask === 'right' ? W / 6 : W, tol = ask === 'joule' ? 0.03 : ask === 'right' ? 90 : 90;
      var text = ask === 'joule' ? 'An invented left ventricle ejects ' + SV + ' mL against an average pressure of ' + P + ' mmHg during ejection. What is its stroke work in joules? (1 mmHg·mL is 0.000133 J.)'
        : ask === 'right' ? 'An invented left ventricle ejects ' + SV + ' mL against an average pressure of ' + P + ' mmHg during ejection. The right ventricle ejects the same volume at about a sixth of the pressure. What is the right ventricle’s stroke work?'
        : 'An invented left ventricle ejects ' + SV + ' mL against an average pressure of ' + P + ' mmHg during ejection. Estimate its stroke work.';
      return { type: 'work', topic: T0, practice: '2', level: 'apply', diff: 2, ask: ask, SV: SV, P: P, key: key, tol: tol, unit: ask === 'joule' ? 'J' : 'mmHg·mL', lab: ask === 'joule' ? 'Stroke work' : ask === 'right' ? 'Stroke work of the right ventricle' : 'Stroke work',
        text: text, todo: 'The area inside the loop is about the stroke volume times the average pressure during ejection.',
        slips: slips(key, tol, ask === 'joule' ? [{ value: W, why: 'That is in mmHg·mL. Multiply by 0.000133 to get joules.' }, { value: SV * P * 0.00133, why: 'Check the decimal point in the conversion.' }]
          : ask === 'right' ? [{ value: W, why: 'That is the left ventricle’s work. The right one pushes against about a sixth of the pressure.' }, { value: W * 6, why: 'A sixth of the pressure means less work, not more.' }] : [{ value: SV + P, why: 'The area is a product, not a sum.' }, { value: SV * P / 1000, why: 'Keep the units as they are: mL times mmHg.' }]),
        hints: ['Stroke work ≈ stroke volume × average pressure during ejection.', SV + ' × ' + P + ' = ' + num(W) + ' mmHg·mL.'],
        solution: ['Area ≈ ' + SV + ' × ' + P + ' = ' + num(W) + ' mmHg·mL.', ask === 'joule' ? num(W) + ' × 0.000133 = ' + num(key, 2) + ' J, about the work of lifting a 100 g apple by ' + num(key / 0.98, 1) + ' m.' : ask === 'right' ? num(W) + ' ÷ 6 = ' + num(key) + ' mmHg·mL: the same volume at a sixth of the pressure.' : 'Making pressure costs oxygen even where no volume moves, so stroke work is not the whole oxygen bill.'] };
    },
    // a side of the loop that should be upright, and is not, asked either way round
    valve: function(r){
      var k = r.pick(['mr', 'ar', 'as', 'ms']), rev = r() < 0.45, w = who(r);
      var NAME = { mr: 'A leaking mitral valve', ar: 'A leaking aortic valve', as: 'A narrowed aortic valve', ms: 'A narrowed mitral valve' };
      var SIGN = { mr: 'The right side of the loop is not upright: the volume starts to fall as soon as the pressure climbs, and the loop is wide with a low pressure at the top',
        ar: 'The left side of the loop is not upright: the volume keeps rising as the pressure falls, and the aortic valve opens at an unusually low pressure',
        as: 'The loop is tall and narrow: the ventricle climbs far above its usual pressure during ejection, and the stroke volume is small',
        ms: 'The loop has its usual shape, with both sides upright, but it is small and sits to the left: the ventricle never fills far' };
      var WHY = { mr: 'A leaking mitral valve loses the upright right side: blood goes back to the atrium while the pressure climbs.',
        ar: 'A leaking aortic valve loses the upright left side: blood comes back from the aorta while the pressure falls.',
        as: 'A narrowed aortic valve makes a tall, narrow loop: the ventricle has to climb far above the aorta.',
        ms: 'A narrowed mitral valve keeps both sides upright, but filling is limited, so the loop is small.' };
      var L = ['mr', 'ar', 'as', 'ms'].map(function(x){ return x === k ? [x, rev ? SIGN[x] : NAME[x]] : [x, rev ? SIGN[x] : NAME[x], WHY[x]]; });
      var text = rev ? 'An invented person, ' + w + ', has ' + NAME[k].replace('A ', 'a ') + '. What does the loop look like?'
        : 'An invented person’s loop, in words. ' + SIGN[k] + '. Which valve fault fits?';
      return { type: 'valve', topic: T3, practice: '3', level: 'analyze', diff: 3, kind: k, rev: rev, answer: k, key: k, text: text,
        todo: 'An upright side means both valves are shut. A valve that leaks takes that side away.', options: opts(r, L), whys: whys(L),
        hints: ['Ask which side of the loop has lost its upright edge, or whether both are still upright.', 'A leak on the filling side spoils the right edge; a leak on the ejecting side spoils the left edge.'],
        solution: [SIGN[k] + '.', WHY[k]] };
    }
  };
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = /^(?:about|=|~|≈)?\s*([-−]?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d+)?)\s*(ml|l|%|mmhg\s*(?:per|\/)\s*ml|mmhg\s*[·*x×]?\s*ml|mmhg|j|joules?|l\s*\/\s*min|l per min(?:ute)?|ml\s*\/\s*min)?\.?$/i.exec(s); if(!m || !/\d/.test(m[1])) return NaN; return { v: +m[1].replace(/,/g, '').replace('−', '-'), u: (m[2] || '').toLowerCase() }; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one.'] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number first.'] }; if(typeof n === 'number') return { blank: true, why: ['This box reads a number, with or without its unit.'] };
    var x = n.v; if(p.unit === 'mL' && n.u === 'l') x *= 1000; if(p.unit === 'L/min' && /^ml/.test(n.u)) x /= 1000; if(p.unit === 'L/min' && n.u === 'ml') x /= 1000;
    if(Math.abs(x - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(x - p.slips[i].value) <= Math.max(p.tol * 0.8, Math.abs(p.slips[i].value) * 0.012)) return { ok: false, why: [p.slips[i].why] };
    if(p.key && Math.abs(x - p.key) <= Math.abs(p.key) * 0.06) return { ok: false, why: ['Close. Keep every digit until the last step, then round.'] };
    return { ok: false, why: [x > p.key ? 'Too large. Work through the steps once more.' : 'Too small. Work through the steps once more.'] };
  }

  M.register('heartLoopLab', { B: B, PRESETS: PRESETS, HANDS: HANDS, TYPES: TYPES, REST: REST, num: num, clamp: clamp, state: state, same: same, preset: preset, which: which,
    hand: hand, edpOf: edpOf, edvOf: edvOf, beat: beat, fit: fit, between: between, path: path, area: area, says: says, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
