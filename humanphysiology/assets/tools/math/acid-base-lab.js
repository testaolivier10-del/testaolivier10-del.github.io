/* Acid-Base Lab model: HphMath.acidBaseLab (docs/tools-v2-acid-base-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/humanphysiology-tool-checks/acid-base-lab.mjs) and the test run this code.

   One invented person. pH follows the ratio of bicarbonate to dissolved CO2; a cause moves one of the two, and the student
   moves the other organ's value and sees how far the ratio comes back.
     pH = 6.1 + log10(HCO3 / (0.03 x PCO2))                         the notes' Henderson-Hasselbalch for blood
     the cause sets the primary value; the student sets the answering one
     the expected answer is the course's own rule for that disorder, with a band of +/- 2
     anion gap = Na - Cl - HCO3, with chloride following bicarbonate except where an acid was added
     CAUSES, state(o), blood(st), expect(st), verdict(st), gapOf(st), says(st, shown), TYPES, generate(r, type), check(p, a) */
(function(G){
  'use strict';
  var M = G.HphMath;
  if(!M) return;

  /* ---- the numbers of the blood. Every constant is named in the "?" sheet of the tool. */
  var B = { pK: 6.1, s: 0.03, HCO0: 24, PCO0: 40, pH0: 7.4, Na: 140, Cl0: 104, gap0: 12, loP: 10, hiP: 70, loH: 8, hiH: 46, capP: 55, floorH: 12 };
  var BAND = 2;                                   // the books differ by about a unit, so an answer within 2 of the rule fits (the notes)
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function num(x, d){ var s = +(+x).toFixed(d == null ? 0 : d); return (s < 0 ? '\u2212' : '') + Math.abs(s).toFixed(d == null ? 0 : d); }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function ph(HCO, PCO){ return B.pK + Math.log(HCO / (B.s * PCO)) / Math.LN10; }
  function hcoFor(pHv, PCO){ return Math.pow(10, pHv - B.pK) * B.s * PCO; }

  var CAUSES = [
    { id: 'diarrhea', tab: 'Diarrhea', organ: 'metabolic', dir: -1, max: 14, step: 1, gap: 'normal', unit: 'mmol/L',
      lead: 'An invented person who has had diarrhea for two days', did: function(v){ return 'has lost ' + num(v) + ' mmol/L of bicarbonate in the stool'; }, first: 'metabolic acidosis' },
    { id: 'keto', tab: 'Untreated diabetes', organ: 'metabolic', dir: -1, max: 14, step: 1, gap: 'high', unit: 'mmol/L',
      lead: 'An invented person with untreated diabetes', did: function(v){ return 'has made ketoacids, and ' + num(v) + ' mmol/L of bicarbonate have been used up buffering them'; }, first: 'metabolic acidosis' },
    { id: 'vomit', tab: 'Long vomiting', organ: 'metabolic', dir: 1, max: 14, step: 1, gap: 'normal', unit: 'mmol/L',
      lead: 'An invented person who has been vomiting for days', did: function(v){ return 'has lost stomach acid, so bicarbonate is ' + num(v) + ' mmol/L above the usual'; }, first: 'metabolic alkalosis' },
    { id: 'sedative', tab: 'Slow breathing', organ: 'respiratory', dir: 1, max: 30, step: 2, gap: 'normal', unit: 'mmHg',
      lead: 'An invented patient who was given a sedative', did: function(v){ return 'breathes so little that PCO\u2082 is ' + num(v) + ' mmHg above the usual'; }, first: 'respiratory acidosis' },
    { id: 'altitude', tab: 'A week at altitude', organ: 'respiratory', dir: -1, max: 18, step: 2, gap: 'normal', unit: 'mmHg',
      lead: 'An invented person high in the mountains', did: function(v){ return 'breathes hard in the thin air, so PCO\u2082 is ' + num(v) + ' mmHg below the usual'; }, first: 'respiratory alkalosis' }
  ];
  function cause(id){ for(var i = 0; i < CAUSES.length; i++) if(CAUSES[i].id === id) return CAUSES[i]; return CAUSES[0]; }
  /* st: which cause, how big it is, the value the student has set for the answering organ, and whether it is the first hours or after days */
  function state(o){
    o = o || {}; var c = cause(o.cause || 'diarrhea'), v = o.v == null ? 0 : o.v;
    var st = { cause: c.id, v: clamp(v, 0, c.max), time: o.time === 'days' ? 'days' : 'hours' };
    st.ans = o.ans == null ? rest(st) : o.ans;
    return st;
  }
  function rest(st){ return cause(st.cause).organ === 'metabolic' ? B.PCO0 : B.HCO0; }      // the answering organ before it has answered
  function same(a, b){ return a.cause === b.cause && a.v === b.v && a.time === b.time && Math.abs(a.ans - b.ans) < 0.01; }
  /* ---- the two values and the pH that follow from a state */
  function blood(st, ans){
    var c = cause(st.cause), a = ans == null ? st.ans : ans, met = c.organ === 'metabolic';
    var HCO = met ? B.HCO0 + c.dir * st.v : clamp(a, B.loH, B.hiH), PCO = met ? clamp(a, B.loP, B.hiP) : B.PCO0 + c.dir * st.v;
    return { HCO: HCO, PCO: PCO, pH: ph(HCO, PCO), CO2: B.s * PCO, ratio: HCO / (B.s * PCO), met: met, c: c };
  }
  /* ---- what the other organ is expected to do: the course's own rules (Winters; 0.7 per mmol/L; 1 and 4; 2 and 4.5 per 10 mmHg) */
  function expect(st){
    var c = cause(st.cause), o = blood(st), days = st.time === 'days', k, want, capped = '';
    if(c.organ === 'metabolic'){
      // Winters is a fit to real acidoses: at a bicarbonate near 24 it lands above 40, and the lungs never answer an acidosis by holding CO2 back
      if(c.dir < 0){ want = Math.min(B.PCO0, 1.5 * o.HCO + 8); k = 'PCO2'; }
      else { want = B.PCO0 + 0.7 * (o.HCO - B.HCO0); if(want > B.capP){ want = B.capP; capped = 'The lungs stop short: holding on to more CO\u2082 than about ' + B.capP + ' mmHg would starve the blood of oxygen.'; } k = 'PCO2'; }
    } else {
      var d = (o.PCO - B.PCO0) / 10, per = c.dir > 0 ? (days ? 4 : 1) : (days ? 4.5 : 2);
      want = B.HCO0 + (c.dir > 0 ? per * d : per * d);      // d is already signed, so the same line serves both ways
      if(want < B.floorH){ want = B.floorH; capped = 'The kidneys stop short: they do not let bicarbonate fall below about ' + B.floorH + ' mmol/L.'; }
      k = 'HCO3';
    }
    return { of: k, want: want, lo: want - BAND, hi: want + BAND, per: c.organ === 'metabolic' ? null : (c.dir > 0 ? (days ? 4 : 1) : (days ? 4.5 : 2)), capped: capped, days: days };
  }
  /* ---- how the student's answer compares with it, and how much of the pH change it took out */
  function verdict(st){
    var c = cause(st.cause), e = expect(st), a = st.ans, r = rest(st), o = blood(st), none = blood(st, r);
    var helps = c.organ === 'metabolic' ? (c.dir < 0 ? -1 : 1) : (c.dir > 0 ? 1 : -1);        // the way the answering value must move to help
    var moved = (a - r) * helps, want = (e.want - r) * helps, full = (B.pH0 - none.pH), took = Math.abs(full) < 0.004 ? 0 : (o.pH - none.pH) / full;
    var id;
    if(st.v === 0) id = 'calm';                                        // nothing has happened yet
    else if(want < 1) id = Math.abs(moved) <= BAND ? 'fits' : moved > BAND ? 'over' : 'wrong';   // a disorder too small for the rule to ask anything
    else if(moved < -0.6) id = 'wrong'; else if(moved < 0.6) id = 'none';
    else id = moved < want - BAND ? 'under' : moved > want + BAND ? 'over' : 'fits';
    return { id: id, e: e, took: clamp(took, -1, 1), none: none, now: o, second: id === 'over' ? secondOf(c, helps) : '' };
  }
  function secondOf(c, helps){
    if(c.organ === 'metabolic') return helps < 0 ? 'respiratory alkalosis' : 'respiratory acidosis';
    return helps > 0 ? 'metabolic alkalosis' : 'metabolic acidosis';
  }
  /* ---- the anion gap. Chloride follows bicarbonate, except where an acid was added and left its own anion behind. */
  function gapOf(st){
    var o = blood(st), high = o.c.gap === 'high', Cl = high ? B.Cl0 : B.Cl0 + (B.HCO0 - o.HCO);
    return { Na: B.Na, Cl: Math.round(Cl * 10) / 10, HCO: o.HCO, gap: B.Na - Cl - o.HCO, high: high };
  }
  var PRESETS = [
    { id: 'diarrhea', tab: 'Diarrhea', s: { cause: 'diarrhea', v: 12 } },
    { id: 'keto', tab: 'Untreated diabetes', s: { cause: 'keto', v: 12 } },
    { id: 'vomit', tab: 'Long vomiting', s: { cause: 'vomit', v: 12 } },
    { id: 'sedative', tab: 'Slow breathing', s: { cause: 'sedative', v: 20 } },
    { id: 'altitude', tab: 'A week at altitude', s: { cause: 'altitude', v: 12, time: 'days' } }
  ];
  function which(st){ for(var i = 0; i < PRESETS.length; i++) if(same(state(PRESETS[i].s), st)) return PRESETS[i].id; return ''; }

  /* which of the two values explains this pH: the one moved the way that gives it, and by more than the other.
     The fit problems use it so that the disorder a question names is the one a student would read off the numbers. */
  function explains(HCO, PCO, kind){
    var dm = ph(HCO, B.PCO0) - B.pH0, dr = ph(B.HCO0, PCO) - B.pH0, dt = ph(HCO, PCO) - B.pH0, met = kind === 'ma' || kind === 'mb';
    var d = met ? dm : dr, o = met ? dr : dm;
    if(Math.abs(dt) < 0.005) return false;
    return d * dt > 0 && Math.abs(d) > Math.abs(o) && (kind === 'ma' || kind === 'ra' ? dt < 0 : dt > 0);
  }

  /* could this reading be one simple disorder of some other kind, properly answered? Then a question may not
     call it a mixed one: the student would be right either way. */
  function alsoSimple(HCO, PCO, kind){
    var K = ['ma', 'mb', 'ra', 'rb'], i, j, k2, w, meas, times = [false, true];
    for(i = 0; i < K.length; i++){
      k2 = K[i]; if(k2 === kind) continue;
      if(!explains(HCO, PCO, k2)) continue;
      var met2 = k2 === 'ma' || k2 === 'mb';
      meas = met2 ? PCO : HCO;
      for(j = 0; j < times.length; j++){
        if(k2 === 'ma') w = 1.5 * HCO + 8;
        else if(k2 === 'mb') w = Math.min(B.capP, B.PCO0 + 0.7 * (HCO - B.HCO0));
        else w = Math.max(B.floorH, B.HCO0 + (k2 === 'ra' ? (times[j] ? 4 : 1) : (times[j] ? 4.5 : 2)) * (PCO - B.PCO0) / 10);
        if(Math.abs(meas - w) <= BAND) return true;
        if(met2) break;
      }
    }
    return false;
  }

  /* ---- the line under the picture */
  function word(pHv){ return pHv < 7.35 ? 'acidemia' : pHv > 7.45 ? 'alkalemia' : 'in the healthy range'; }
  /* shown: the bicarbonate and PCO2 the picture is drawing at this moment, and whether it is still moving. With it the
     sentence reads the blood on screen, and it names the verdict only once the picture stands still (rule 14). */
  function says(st, shown){
    var c = cause(st.cause), o = blood(st), V = verdict(st), e = V.e, met = c.organ === 'metabolic';
    if(shown){
      o = { HCO: shown.HCO, PCO: shown.PCO, pH: ph(shown.HCO, shown.PCO), CO2: B.s * shown.PCO, ratio: shown.HCO / (B.s * shown.PCO), met: met, c: c };
      if(shown.moving) V = { id: 'moving', e: e };
    }
    var organ = met ? 'the lungs' : 'the kidneys', val = met ? 'PCO\u2082 ' + num(o.PCO) + ' mmHg' : 'bicarbonate ' + num(o.HCO, 1) + ' mmol/L';
    if(st.v === 0) return 'Nothing has happened yet: bicarbonate ' + num(o.HCO, 1) + ' over ' + num(o.CO2, 2) + ' mmol/L of dissolved CO\u2082 is a ratio of ' + num(o.ratio) + ', so the pH is [[p|' + num(o.pH, 2) + ']]. Pick a case, then answer with ' + organ + '.';
    var a = c.lead + ' ' + c.did(st.v) + '.';
    var b = ' Bicarbonate ' + num(o.HCO, 1) + ' over ' + num(o.CO2, 2) + ' gives a ratio of ' + num(o.ratio) + ', so the pH is [[p|' + num(o.pH, 2) + ']], ' + word(o.pH) + '.';
    if(V.id === 'none') b += ' With ' + organ + ' still at ' + (met ? num(B.PCO0) + ' mmHg' : num(B.HCO0) + ' mmol/L') + ' nothing is answering: this is the raw ' + c.first + '.';
    else if(V.id === 'wrong') b += ' ' + cap(organ) + ' have moved the wrong way, which makes the pH worse, not better.';
    else if(V.id === 'under') b += ' With ' + val + ' ' + organ + ' are answering, but not as far as the rule asks (' + num(e.want, 1) + (e.of === 'PCO2' ? ' mmHg' : ' mmol/L') + '), so about ' + num(Math.max(0, V.took) * 100) + '% of the pH change is taken out.';
    else if(V.id === 'fits') b += ' With ' + val + ' the answer fits the expected ' + num(e.want, 1) + ' \u00b1 ' + BAND + (e.of === 'PCO2' ? ' mmHg' : ' mmol/L') + ': one simple ' + c.first + ', with about ' + num(Math.max(0, V.took) * 100) + '% of the pH change taken out and the rest left.';
    else if(V.id === 'over') b += ' ' + cap(val) + ' is past the expected ' + num(e.want, 1) + ' \u00b1 ' + BAND + ': an answer cannot go this far, so there is a second disorder, a ' + V.second + '.';
    return a + b;
  }

  /* ================================================================ Test yourself */
  var T0 = 'acid-base-disorders', T1 = 'buffers-henderson-hasselbalch', T2 = 'renal-acid-excretion';
  var TYPES = [
    { value: 'ph', label: 'pH from the two values' }, { value: 'name', label: 'Name the first disorder' }, { value: 'expect', label: 'The expected answer' },
    { value: 'fit', label: 'Does the answer fit' }, { value: 'when', label: 'Hours or days' }, { value: 'gap', label: 'The anion gap' }, { value: 'organ', label: 'Which organ is answering' }
  ];
  var NAMES = ['Nadia', 'Omar', 'Ines', 'Tobias', 'Leila', 'Bram', 'Sofia', 'Kwame'];
  function who(r){ return r.pick(NAMES); }
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function whys(L){ var w = {}; L.forEach(function(x){ if(x[2]) w[x[0]] = x[2]; }); return w; }
  function slips(key, tol, L){ var seen = []; return L.filter(function(m){ var ok = isFinite(m.value) && Math.abs(m.value - key) > 2.01 * tol && !seen.some(function(v){ return Math.abs(v - m.value) <= tol; }); if(ok) seen.push(m.value); return ok; }); }
  var FOUR = [['ra', 'Respiratory acidosis'], ['rb', 'Respiratory alkalosis'], ['ma', 'Metabolic acidosis'], ['mb', 'Metabolic alkalosis']];
  var LONG = { ra: 'respiratory acidosis', rb: 'respiratory alkalosis', ma: 'metabolic acidosis', mb: 'metabolic alkalosis' };
  /* a reading of an invented person's blood: the first disorder, how far the other organ has answered, and the numbers that follow */
  function gas(r, o){
    o = o || {};
    var kind = o.kind || r.pick(['ra', 'rb', 'ma', 'mb']), days = o.days == null ? r() < 0.5 : o.days, how = o.how || r.pick(['none', 'part', 'fits']);
    var HCO, PCO, want, per = null;
    if(kind === 'ma' || kind === 'mb'){
      HCO = kind === 'ma' ? r.int(8, 19) : r.int(29, 40);
      want = kind === 'ma' ? 1.5 * HCO + 8 : Math.min(B.capP, B.PCO0 + 0.7 * (HCO - B.HCO0));
      PCO = how === 'none' ? B.PCO0 : how === 'fits' ? want : B.PCO0 + (want - B.PCO0) * (kind === 'ma' ? 0.45 : 0.4);
      PCO = Math.round(PCO);
      if(how === 'part' && Math.abs(PCO - B.PCO0) < 3){ PCO = Math.round(want); how = 'fits'; }
    } else {
      var R = o.pco || (kind === 'ra' ? [50, 72] : [20, 32]); PCO = r.int(R[0], R[1]);
      per = kind === 'ra' ? (days ? 4 : 1) : (days ? 4.5 : 2);
      want = B.HCO0 + per * (PCO - B.PCO0) / 10;
      // a kidney answer of under 1.5 mmol/L could not be told from no answer at all, so that reading is given the slower, larger one
      if(Math.abs(want - B.HCO0) < 1.6){ days = true; per = kind === 'ra' ? 4 : 4.5; want = B.HCO0 + per * (PCO - B.PCO0) / 10; }
      HCO = how === 'none' ? B.HCO0 : how === 'fits' ? want : B.HCO0 + (want - B.HCO0) * 0.45;
      HCO = Math.max(B.floorH, Math.round(HCO * 2) / 2);
      if(how === 'part' && Math.abs(HCO - B.HCO0) < 1.5){ HCO = Math.max(B.floorH, Math.round(want * 2) / 2); how = 'fits'; }
    }
    var g = { kind: kind, days: days, how: how, HCO: HCO, PCO: PCO, want: want, per: per };
    g.pH = ph(HCO, PCO); g.who = who(r);
    return g;
  }
  function reading(g){ return 'pH ' + num(g.pH, 2) + ', PCO\u2082 ' + num(g.PCO) + ' mmHg, bicarbonate ' + num(g.HCO, 1) + ' mmol/L'; }

  var GEN = {
    // pH from the two values, or one value from the pH and the other
    ph: function(r){
      var ask = r.pick(['ph', 'ph', 'hco', 'pco']), HCO = r.int(8, 40), PCO = r.int(16, 72), w = who(r);
      var pHv = ph(HCO, PCO), guard = 0;
      while((pHv < 6.95 || pHv > 7.75) && guard++ < 200){ HCO = r.int(8, 40); PCO = r.int(16, 72); pHv = ph(HCO, PCO); }
      pHv = +pHv.toFixed(2);
      var key = ask === 'ph' ? ph(HCO, PCO) : ask === 'hco' ? hcoFor(pHv, PCO) : HCO / (Math.pow(10, pHv - B.pK) * B.s);
      var tol = ask === 'ph' ? 0.015 : ask === 'hco' ? 0.6 : 1.6;
      var text = ask === 'ph' ? 'A sample from an invented person, ' + w + ', has a bicarbonate of ' + num(HCO) + ' mmol/L and a PCO\u2082 of ' + num(PCO) + ' mmHg. What is the pH?'
        : ask === 'hco' ? 'A sample from an invented person, ' + w + ', has a pH of ' + num(pHv, 2) + ' and a PCO\u2082 of ' + num(PCO) + ' mmHg. What is the bicarbonate?'
        : 'A sample from an invented person, ' + w + ', has a pH of ' + num(pHv, 2) + ' and a bicarbonate of ' + num(HCO) + ' mmol/L. What is the PCO\u2082?';
      var dis = B.s * PCO;
      return { type: 'ph', topic: T1, practice: '3', level: 'apply', diff: 2, ask: ask, HCO: HCO, PCO: PCO, pHv: pHv, key: key, tol: tol,
        unit: ask === 'ph' ? '' : ask === 'hco' ? 'mmol/L' : 'mmHg', lab: ask === 'ph' ? 'pH' : ask === 'hco' ? 'Bicarbonate' : 'PCO\u2082', text: text,
        todo: 'pH = 6.1 + log of bicarbonate over 0.03 \u00d7 PCO\u2082.',
        slips: slips(key, tol, ask === 'ph' ? [{ value: B.pK + Math.log(HCO / PCO) / Math.LN10, why: 'The 0.03 is missing: the equation needs the dissolved CO\u2082 in mmol/L, not the pressure.' }, { value: B.pK + Math.log(dis / HCO) / Math.LN10, why: 'The ratio is upside down. Base goes on top, so more bicarbonate means a higher pH.' }, { value: HCO / dis, why: 'That is the ratio itself. Take its log and add 6.1.' }]
          : ask === 'hco' ? [{ value: Math.pow(10, pHv - B.pK) * PCO, why: 'Multiply by the dissolved CO\u2082, 0.03 \u00d7 PCO\u2082, not by the pressure.' }, { value: Math.pow(10, pHv - B.pK), why: 'That is the ratio. Multiply it by the dissolved CO\u2082.' }]
          : [{ value: HCO / Math.pow(10, pHv - B.pK), why: 'That is the dissolved CO\u2082 in mmol/L. Divide it by 0.03 to get the pressure.' }, { value: HCO * Math.pow(10, pHv - B.pK) / B.s, why: 'Divide the bicarbonate by the ratio, do not multiply.' }]),
        hints: [ask === 'ph' ? 'Dissolved CO\u2082 first: 0.03 \u00d7 ' + num(PCO) + ' mmHg.' : 'The ratio comes from the pH: 10 to the power of pH \u2212 6.1.', ask === 'ph' ? 'The ratio is ' + num(HCO) + ' \u00f7 ' + num(dis, 2) + ' = ' + num(HCO / dis, 1) + '.' : 'The ratio is ' + num(Math.pow(10, pHv - B.pK), 1) + '.'],
        solution: ask === 'ph' ? ['Dissolved CO\u2082: 0.03 \u00d7 ' + num(PCO) + ' = ' + num(dis, 2) + ' mmol/L.', 'Ratio: ' + num(HCO) + ' \u00f7 ' + num(dis, 2) + ' = ' + num(HCO / dis, 1) + '.', 'pH = 6.1 + log ' + num(HCO / dis, 1) + ' = ' + num(key, 2) + '.']
          : ask === 'hco' ? ['Ratio from the pH: 10 to the power of ' + num(pHv, 2) + ' \u2212 6.1 = ' + num(Math.pow(10, pHv - B.pK), 1) + '.', 'Dissolved CO\u2082: 0.03 \u00d7 ' + num(PCO) + ' = ' + num(dis, 2) + ' mmol/L.', 'Multiply: ' + num(Math.pow(10, pHv - B.pK), 1) + ' \u00d7 ' + num(dis, 2) + ' = ' + num(key, 1) + ' mmol/L.']
          : ['Ratio from the pH: 10 to the power of ' + num(pHv, 2) + ' \u2212 6.1 = ' + num(Math.pow(10, pHv - B.pK), 1) + '.', 'Dissolved CO\u2082: ' + num(HCO) + ' \u00f7 ' + num(Math.pow(10, pHv - B.pK), 1) + ' = ' + num(HCO / Math.pow(10, pHv - B.pK), 2) + ' mmol/L.', 'Pressure: ' + num(HCO / Math.pow(10, pHv - B.pK), 2) + ' \u00f7 0.03 = ' + num(key) + ' mmHg.'] };
    },
    // which of the two values explains the pH
    name: function(r){
      var g = gas(r, { how: r.pick(['none', 'part', 'part']) }), low = g.kind === 'ma' || g.kind === 'ra';
      var L = FOUR.map(function(x){ return x[0] === g.kind ? x : [x[0], x[1], x[0].charAt(0) === 'r' ? 'A respiratory disorder starts in the PCO\u2082, and here it is ' + (g.kind.charAt(0) === 'r' ? 'the one that explains the pH, but in the other direction' : num(g.PCO) + ' mmHg, which would push the pH the other way') + '.' : 'A metabolic disorder starts in the bicarbonate, and here it is ' + num(g.HCO, 1) + ' mmol/L, which does not explain this pH.']; });
      return { type: 'name', topic: T0, practice: '5', level: 'analyze', diff: 2, g: g, answer: g.kind, key: g.kind, blind: true,
        text: 'An invented patient, ' + g.who + ', has ' + reading(g) + '. What is the first disorder?',
        todo: 'Start from the pH, then ask which of the two values explains it.', options: opts(r, L), whys: whys(L),
        hints: ['Is the pH below 7.35 or above 7.45?', 'A high PCO\u2082 lowers the pH; a low bicarbonate lowers it too. Which one has moved the way that explains this pH?'],
        solution: ['The pH is ' + num(g.pH, 2) + ', so this is ' + (low ? 'an acidemia' : 'an alkalemia') + '.',
          g.kind.charAt(0) === 'r' ? 'PCO\u2082 is ' + num(g.PCO) + ' mmHg, ' + (low ? 'high, which makes acid' : 'low, which takes acid away') + ', so it explains the pH. Bicarbonate ' + num(g.HCO, 1) + ' has moved the same way, which is the answer of the kidneys, not the cause.'
            : 'Bicarbonate is ' + num(g.HCO, 1) + ' mmol/L, ' + (low ? 'low, which lowers the pH' : 'high, which raises it') + ', so it explains the pH. PCO\u2082 ' + num(g.PCO) + ' has moved the same way, which is the answer of the lungs.',
          'So it is a ' + LONG[g.kind] + '.'] };
    },
    // the expected answer of the other organ
    expect: function(r){
      var g = gas(r, { how: 'none' }), met = g.kind === 'ma' || g.kind === 'mb', key, tol = met ? 1.2 : 0.8, steps, hints;
      if(met){
        key = g.kind === 'ma' ? 1.5 * g.HCO + 8 : Math.min(B.capP, B.PCO0 + 0.7 * (g.HCO - B.HCO0));
        steps = g.kind === 'ma' ? ['The rule for a metabolic acidosis is PCO\u2082 = 1.5 \u00d7 bicarbonate + 8, give or take 2.', '1.5 \u00d7 ' + num(g.HCO, 1) + ' = ' + num(1.5 * g.HCO, 1) + '.', 'Add 8: ' + num(key, 1) + ' mmHg. Breathing harder blows CO\u2082 off, so the lungs move their value down with the bicarbonate.']
          : ['The rule for a metabolic alkalosis is a rise of about 0.7 mmHg of PCO\u2082 for each mmol/L of bicarbonate.', 'Bicarbonate is ' + num(g.HCO - B.HCO0, 1) + ' above 24, so PCO\u2082 rises by 0.7 \u00d7 ' + num(g.HCO - B.HCO0, 1) + ' = ' + num(0.7 * (g.HCO - B.HCO0), 1) + ' mmHg.', '40 + ' + num(0.7 * (g.HCO - B.HCO0), 1) + ' = ' + num(B.PCO0 + 0.7 * (g.HCO - B.HCO0), 1) + ' mmHg' + (key >= B.capP - 0.01 ? ', but the lungs stop near ' + B.capP + ' mmHg, because holding more CO\u2082 than that would starve the blood of oxygen, so the expected value is ' + B.capP + '.' : '.')];
        hints = [g.kind === 'ma' ? 'Winters: 1.5 \u00d7 bicarbonate + 8.' : 'About 0.7 mmHg for each mmol/L of bicarbonate above 24.', 'The lungs move PCO\u2082 the same way the bicarbonate went.'];
      } else {
        var per = g.per, d = (g.PCO - B.PCO0) / 10;
        key = Math.max(B.floorH, B.HCO0 + per * d);
        steps = ['PCO\u2082 is ' + num(Math.abs(g.PCO - B.PCO0)) + ' mmHg ' + (g.kind === 'ra' ? 'above' : 'below') + ' 40, which is ' + num(Math.abs(d), 1) + ' lots of 10 mmHg.',
          'In ' + (g.days ? 'a lasting' : 'the first hours of a') + ' ' + LONG[g.kind] + ' the kidneys move bicarbonate by about ' + num(per, 1) + ' mmol/L for each 10 mmHg.',
          num(per, 1) + ' \u00d7 ' + num(Math.abs(d), 1) + ' = ' + num(Math.abs(per * d), 1) + ', so bicarbonate is expected at 24 ' + (g.kind === 'ra' ? '+ ' : '\u2212 ') + num(Math.abs(per * d), 1) + ' = ' + num(key, 1) + ' mmol/L.'];
        hints = ['How many lots of 10 mmHg is the PCO\u2082 away from 40?', (g.days ? 'After days' : 'In the first hours') + ' the kidneys move bicarbonate by about ' + num(per, 1) + ' mmol/L per 10 mmHg.'];
      }
      return { type: 'expect', topic: T0, practice: '3', level: 'apply', diff: 3, g: g, key: key, tol: tol, unit: met ? 'mmHg' : 'mmol/L', lab: met ? 'Expected PCO\u2082' : 'Expected bicarbonate',
        text: 'An invented patient, ' + g.who + ', has a ' + LONG[g.kind] + (met ? ' with a bicarbonate of ' + num(g.HCO, 1) + ' mmol/L' : ' with a PCO\u2082 of ' + num(g.PCO) + ' mmHg, ' + (g.days ? 'and it has lasted for days' : 'and it began within the hour')) + '. What value is the other organ expected to reach?',
        todo: 'Use the rule for this disorder.', hints: hints, solution: steps,
        slips: slips(key, tol, met ? [{ value: g.kind === 'ma' ? 1.5 * g.HCO : 0.7 * (g.HCO - B.HCO0), why: g.kind === 'ma' ? 'The + 8 is missing.' : 'That is how far PCO\u2082 moves. Add it to the usual 40.' }, { value: g.kind === 'ma' ? g.HCO + 15 : B.PCO0 - 0.7 * (g.HCO - B.HCO0), why: g.kind === 'ma' ? 'That is another rule of thumb, and this course uses Winters.' : 'The lungs move the same way as the bicarbonate here, so PCO\u2082 goes up.' }]
          : [{ value: B.HCO0 - g.per * (g.PCO - B.PCO0) / 10, why: 'The kidneys move bicarbonate the same way the PCO\u2082 went, so the ratio comes partly back.' }, { value: g.per * (g.PCO - B.PCO0) / 10, why: 'That is the change. Add it to the usual 24.' }, { value: B.HCO0 + (g.kind === 'ra' ? (g.days ? 1 : 4) : (g.days ? 2 : 4.5)) * (g.PCO - B.PCO0) / 10, why: 'That is the rate for the other timing. ' + (g.days ? 'This one has lasted days.' : 'This one is only hours old.') }]) };
    },
    // does the answer fit, or is there a second disorder
    fit: function(r){
      var how = r.pick(['fits', 'fits', 'short', 'far']), g = gas(r, { how: how === 'fits' ? 'fits' : 'part' }), met = g.kind === 'ma' || g.kind === 'mb';
      var want = met ? (g.kind === 'ma' ? 1.5 * g.HCO + 8 : Math.min(B.capP, B.PCO0 + 0.7 * (g.HCO - B.HCO0))) : Math.max(B.floorH, B.HCO0 + g.per * (g.PCO - B.PCO0) / 10);
      var helps = (g.kind === 'ma' || g.kind === 'rb') ? -1 : 1;                 // the way the answering value moves to help
      // the second disorder must not grow so large that the reading is better read the other way round: the value the
      // question calls the first disorder has to be the one that still explains the pH, or the student is taught a wrong reading
      var put = function(x){ var G2 = { HCO: g.HCO, PCO: g.PCO };
        if(met) G2.PCO = Math.round(Math.max(10, Math.min(70, x))); else G2.HCO = Math.round(Math.max(B.floorH - 4, Math.min(46, x)) * 2) / 2;
        return G2; };
      var big = r.int(5, 11), v = want, off = 0, d;
      for(d = big; d >= 4; d--){
        var G3 = put(want + (how === 'short' ? -helps * d : helps * d));
        if(how === 'fits') break;
        if(explains(G3.HCO, G3.PCO, g.kind) && !alsoSimple(G3.HCO, G3.PCO, g.kind) && Math.abs((met ? G3.PCO : G3.HCO) - want) > 2.01){ off = (how === 'short' ? -helps * d : helps * d); break; }
      }
      if(how !== 'fits' && !off) how = 'fits';                      // no second disorder fits without turning the reading upside down
      v = want + off;
      var G = put(v); g.HCO = G.HCO; g.PCO = G.PCO;
      g.pH = ph(g.HCO, g.PCO);
      var second = how === 'fits' ? '' : met ? (helps < 0 ? (how === 'far' ? 'rb' : 'ra') : (how === 'far' ? 'ra' : 'rb')) : (helps > 0 ? (how === 'far' ? 'mb' : 'ma') : (how === 'far' ? 'ma' : 'mb'));
      var key = how === 'fits' ? 'one' : second;
      var L = [['one', 'One simple ' + LONG[g.kind] + ', answered as expected', 'The other value is ' + num(met ? g.PCO : g.HCO, 1) + ', and the rule expects ' + num(want, 1) + ' \u00b1 2.']].concat(FOUR.filter(function(x){ return x[0] !== g.kind; }).map(function(x){
        return [x[0], 'A ' + LONG[g.kind] + ' and a second disorder, ' + LONG[x[0]], 'The second disorder has to lie in the value that is off the expected one, and in the direction it is off.'];
      }));
      var L2 = L.map(function(x){ return x[0] === key ? x.slice(0, 2) : x; });
      return { type: 'fit', topic: T0, practice: '5', level: 'analyze', diff: 3, g: g, want: want, how: how, answer: key, key: key, blind: true,
        text: 'An invented patient, ' + g.who + ', has ' + reading(g) + (met ? '' : g.days ? ', and the trouble has lasted days' : ', and it began within the hour') + '. The first disorder is a ' + LONG[g.kind] + '. Does the answer of the other organ fit?',
        todo: 'Work out the expected answer, then compare.', options: opts(r, L2), whys: whys(L2),
        hints: ['Work out the expected value with the rule for a ' + LONG[g.kind] + '.', 'Expected ' + (met ? 'PCO\u2082' : 'bicarbonate') + ': ' + num(want, 1) + ' \u00b1 2. The measured one is ' + num(met ? g.PCO : g.HCO, 1) + '.'],
        solution: ['The rule gives ' + num(want, 1) + ' \u00b1 2 ' + (met ? 'mmHg' : 'mmol/L') + '.', 'Measured: ' + num(met ? g.PCO : g.HCO, 1) + '.',
          how === 'fits' ? 'That is inside the band, so one simple ' + LONG[g.kind] + ' explains everything. An answer never brings the pH all the way home.'
            : 'That is outside the band, so a second disorder is at work: a ' + LONG[second] + '. An organ cannot answer more than the rule, and anything past it has its own cause.'] };
    },
    // hours or days, read off the size of the kidneys' answer
    when: function(r){
      var kind = r.pick(['ra', 'rb']), g = gas(r, { kind: kind, days: r() < 0.5, how: 'fits', pco: kind === 'ra' ? [52, 72] : [20, 30] }), days = g.days;
      var other = B.HCO0 + (kind === 'ra' ? (days ? 1 : 4) : (days ? 2 : 4.5)) * (g.PCO - B.PCO0) / 10;
      var L = [['hours', 'It began within the last few hours', ''], ['days', 'It has lasted for days', ''], ['none', 'There is no way to tell from these numbers', 'The size of the kidneys\u2019 answer tells you: it is small in the first hours and several times larger after days.'], ['never', 'The kidneys never answer a breathing problem', 'They do: they keep more bicarbonate, or let more go, over hours to days.']]
        .map(function(x){ return x[0] === (days ? 'days' : 'hours') ? x.slice(0, 2) : x[0] === 'hours' || x[0] === 'days' ? [x[0], x[1], 'Bicarbonate is ' + num(g.HCO, 1) + '. ' + (days ? 'In the first hours it would be nearer ' + num(other, 1) + '.' : 'After days it would be nearer ' + num(other, 1) + '.')] : x; });
      return { type: 'when', topic: T2, practice: '5', level: 'analyze', diff: 3, g: g, days: days, answer: days ? 'days' : 'hours', key: days ? 'days' : 'hours', blind: true,
        text: 'An invented patient, ' + g.who + ', has ' + reading(g) + ', a ' + LONG[kind] + '. How old is it?',
        todo: 'The kidneys need hours to days, so the size of their answer is a clock.', options: opts(r, L), whys: whys(L),
        hints: ['How far is the bicarbonate from 24, and how far is the PCO\u2082 from 40?', 'For each 10 mmHg the kidneys move bicarbonate by about ' + (kind === 'ra' ? '1 in the first hours and 4 after days' : '2 in the first hours and 4 to 5 after days') + '.'],
        solution: ['PCO\u2082 is ' + num(Math.abs(g.PCO - B.PCO0)) + ' mmHg from 40, which is ' + num(Math.abs(g.PCO - B.PCO0) / 10, 1) + ' lots of 10.',
          'Bicarbonate is ' + num(Math.abs(g.HCO - B.HCO0), 1) + ' from 24, or ' + num(Math.abs((g.HCO - B.HCO0) / ((g.PCO - B.PCO0) / 10)), 1) + ' for each 10 mmHg.',
          'That is the ' + (days ? 'large, slow answer of days: the tubule cells have had time to make more of the machinery for excreting acid' : 'small answer of the first hours: nothing but the buffers and a little extra bicarbonate has had time to act') + '.'] };
    },
    // the anion gap
    gap: function(r){
      var ask = r.pick(['value', 'value', 'read']), high = r() < 0.5, HCO = r.int(8, 18), Na = r.int(134, 144);
      var gap = high ? r.int(18, 28) : r.int(8, 12), Cl = Na - gap - HCO, w = who(r);
      var cause2 = high ? r.pick(['lactic acid from poor blood flow', 'ketoacids from untreated diabetes', 'acids the failing kidney cannot excrete']) : r.pick(['bicarbonate lost in diarrhea', 'a tubule that cannot excrete acid']);
      if(ask === 'value'){
        var key = gap, tol = 0.6;
        return { type: 'gap', topic: T0, practice: '3', level: 'apply', diff: 1, ask: ask, high: high, Na: Na, Cl: Cl, HCO: HCO, key: key, tol: tol, unit: 'mmol/L', lab: 'Anion gap',
          text: 'An invented patient, ' + w + ', has a metabolic acidosis. Sodium is ' + num(Na) + ', chloride ' + num(Cl) + ' and bicarbonate ' + num(HCO) + ' mmol/L. What is the anion gap?',
          todo: 'Gap = sodium \u2212 chloride \u2212 bicarbonate.', hints: ['Take both measured anions off the sodium.', num(Na) + ' \u2212 ' + num(Cl) + ' = ' + num(Na - Cl) + '.'],
          solution: [num(Na) + ' \u2212 ' + num(Cl) + ' \u2212 ' + num(HCO) + ' = ' + num(key) + ' mmol/L.', 'The usual gap is 8 to 12, so this one is ' + (high ? 'high: an acid was added, and its anion is sitting in the gap' : 'normal: base was lost and chloride filled the space') + '.'],
          slips: slips(key, tol, [{ value: Na - Cl, why: 'The bicarbonate is measured too, so it comes off as well.' }, { value: Na + Cl - HCO, why: 'Chloride is an anion: take it off, do not add it.' }, { value: Cl - HCO, why: 'Start from the sodium.' }]) };
      }
      var L = [['added', 'An acid was added, and its anion is in the gap', ''], ['lost', 'Base was lost, and chloride filled the space', ''], ['both', 'Nothing can be said without the pH', 'The gap is read from the three ions alone.'], ['resp', 'This is a breathing problem, not a metabolic one', 'The anion gap sorts the causes of a metabolic acidosis; it says nothing about PCO\u2082.']]
        .map(function(x){ return x[0] === (high ? 'added' : 'lost') ? x.slice(0, 2) : x[0] === 'added' || x[0] === 'lost' ? [x[0], x[1], 'The gap is ' + num(gap) + ', which is ' + (high ? 'high' : 'normal') + ', and a ' + (high ? 'high' : 'normal') + ' gap means the other one.'] : x; });
      return { type: 'gap', topic: T0, practice: '5', level: 'analyze', diff: 2, ask: ask, high: high, Na: Na, Cl: Cl, HCO: HCO, gap: gap, answer: high ? 'added' : 'lost', key: high ? 'added' : 'lost',
        text: 'An invented patient, ' + w + ', has a metabolic acidosis with sodium ' + num(Na) + ', chloride ' + num(Cl) + ' and bicarbonate ' + num(HCO) + ' mmol/L. What does the anion gap say about the cause?',
        todo: 'Work out the gap, then read it.', options: opts(r, L), whys: whys(L),
        hints: ['Gap = sodium \u2212 chloride \u2212 bicarbonate.', 'The gap here is ' + num(gap) + ', against a usual 8 to 12.'],
        solution: [num(Na) + ' \u2212 ' + num(Cl) + ' \u2212 ' + num(HCO) + ' = ' + num(gap) + ' mmol/L, against a usual 8 to 12.',
          high ? 'A high gap means a new acid: its H\u207a used up the bicarbonate and its own anion stayed behind, as with ' + cause2 + '.' : 'A normal gap means the bicarbonate was lost or never replaced, and chloride rose to fill the space, as with ' + cause2 + '.'] };
    },
    // which organ is doing the answering, and which value is the cause
    organ: function(r){
      var g = gas(r, { how: r.pick(['part', 'fits']) }), met = g.kind === 'ma' || g.kind === 'mb';
      var L = [['lungs', 'The lungs, by changing how much CO\u2082 they blow off', ''], ['kidneys', 'The kidneys, by keeping or letting go of bicarbonate', ''], ['none', 'Neither: the buffers have already done all the work', 'Buffers bind H\u207a but remove nothing, so one of the two organs still has to answer.'], ['both', 'Both at once, each answering the other', 'The organ that caused the trouble cannot also be the one answering it.']]
        .map(function(x){ return x[0] === (met ? 'lungs' : 'kidneys') ? x.slice(0, 2) : x[0] === 'lungs' || x[0] === 'kidneys' ? [x[0], x[1], 'The ' + (met ? 'bicarbonate' : 'PCO\u2082') + ' is what started this, so the ' + (met ? 'kidneys are where the trouble is, not the answer' : 'lungs are where the trouble is, not the answer') + '.'] : x; });
      return { type: 'organ', topic: T0, practice: '2', level: 'analyze', diff: 1, g: g, answer: met ? 'lungs' : 'kidneys', key: met ? 'lungs' : 'kidneys', blind: true,
        text: 'An invented patient, ' + g.who + ', has ' + reading(g) + ', a ' + LONG[g.kind] + '. Which organ is answering, and how?',
        todo: 'The organ that did not cause the trouble answers.', options: opts(r, L), whys: whys(L),
        hints: ['Which of the two values started this?', 'The other value belongs to the other organ, and that is the one answering.'],
        solution: ['The ' + (met ? 'bicarbonate, ' + num(g.HCO, 1) + ' mmol/L, is the value that moved first' : 'PCO\u2082, ' + num(g.PCO) + ' mmHg, is the value that moved first') + '.',
          'So the answer comes from the ' + (met ? 'lungs, which breathe ' + (g.kind === 'ma' ? 'harder and blow CO\u2082 off, to ' + num(g.PCO) + ' mmHg' : 'less and hold CO\u2082 back, to ' + num(g.PCO) + ' mmHg') : 'kidneys, which ' + (g.kind === 'ra' ? 'make and keep more bicarbonate, ' + num(g.HCO, 1) + ' mmol/L' : 'let more bicarbonate go, ' + num(g.HCO, 1) + ' mmol/L')) + '.',
          (met ? 'The lungs act within minutes.' : 'The kidneys need hours to days.') + ' Either way the answer moves its value the same way the first one went, so the ratio comes partly back.'] };
    }
  };
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = /^(?:about|=|~|\u2248)?\s*([-\u2212]?\d*(?:\.\d+)?)\s*(mmhg|mmol\/l|mmol|meq\/l|meq|mm hg)?\.?$/i.exec(s); if(!m || !/\d/.test(m[1])) return NaN; return { v: +m[1].replace('\u2212', '-'), u: (m[2] || '').toLowerCase() }; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one.'] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number first.'] }; if(typeof n === 'number') return { blank: true, why: ['This box reads a number, with or without its unit.'] };
    var x = n.v;
    if(Math.abs(x - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(x - p.slips[i].value) <= Math.max(p.tol * 0.8, Math.abs(p.slips[i].value) * 0.01)) return { ok: false, why: [p.slips[i].why] };
    if(p.key && Math.abs(x - p.key) <= Math.abs(p.key) * (p.unit ? 0.06 : 0.004)) return { ok: false, why: ['Close. Keep every digit until the last step, then round.'] };
    return { ok: false, why: [x > p.key ? 'Too large. Work through the steps once more.' : 'Too small. Work through the steps once more.'] };
  }

  M.register('acidBaseLab', { B: B, BAND: BAND, CAUSES: CAUSES, PRESETS: PRESETS, TYPES: TYPES, LONG: LONG,
    num: num, ph: ph, hcoFor: hcoFor, cause: cause, state: state, same: same, rest: rest, which: which, blood: blood, expect: expect, verdict: verdict, gapOf: gapOf, says: says,
    gas: gas, reading: reading, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
