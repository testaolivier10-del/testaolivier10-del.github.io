/* Lung Matching Lab model: HphMath.lungMatchingLab (docs/tools-v2-lung-matching-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/humanphysiology-tool-checks/lung-matching-lab.mjs) and the test run this code.

   One invented person's lung, split in two halves. Each half gets its own share of the air and of the blood, so it has its own V/Q.
     V/Q x (PIO2 - PAO2) = 8.63 x (end capillary content - venous content)      the notes' ventilation-perfusion relation
     saturation from the standard curve (Severinghaus), content = 1.34 x Hb x S + 0.003 x PO2    the notes' content equation
     the two streams mix by CONTENT, which is the whole idea: the good half cannot make up for the bad one
     CO2 content on a straight line through the notes' two numbers, 48 mL/dL at 40 mmHg rising 0.4 for each mmHg
     B, PRESETS, state(o), half(st, side), blood(st), says(st), TYPES, generate(r, type), check(p, a) */
(function(G){
  'use strict';
  var M = G.HphMath;
  if(!M) return;

  var B = { PB: 760, PH2O: 47, Hb: 15, VA: 4.2, Q: 5.0, PvO2: 40, SvO2: 0.75, CvCO2: 52, co2at40: 48, co2slope: 0.4, k: 8.63 };
  B.PIO2 = 0.21 * (B.PB - B.PH2O);                                   // 150 mmHg of moist inspired air
  B.CvO2 = 1.34 * B.Hb * B.SvO2 + 0.003 * B.PvO2;                    // mixed venous content, 15.2 mL/dL
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function num(x, d){ var s = +(+x).toFixed(d == null ? 0 : d); return (s < 0 ? '\u2212' : '') + Math.abs(s).toFixed(d == null ? 0 : d); }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  /* the standard oxygen curve (Severinghaus): it gives a P50 of 26.9 mmHg, the notes' "about 27" */
  function sat(p){ p = Math.max(0.1, p); return 1 / (23400 / (p * p * p + 150 * p) + 1); }
  function po2(S){ var lo = 0.1, hi = 760, i, m; S = clamp(S, 0, 0.99999); for(i = 0; i < 80; i++){ m = (lo + hi) / 2; if(sat(m) < S) lo = m; else hi = m; } return (lo + hi) / 2; }
  function content(p, Hb){ return 1.34 * (Hb == null ? B.Hb : Hb) * sat(p) + 0.003 * p; }
  function fromContent(C, Hb){ var lo = 0.1, hi = 760, i, m; for(i = 0; i < 80; i++){ m = (lo + hi) / 2; if(content(m, Hb) < C) lo = m; else hi = m; } return (lo + hi) / 2; }
  function co2content(p){ return B.co2at40 + B.co2slope * (p - 40); }
  function co2p(C){ return 40 + (C - B.co2at40) / B.co2slope; }

  /* ---- one half of the lung at its own V/Q. r is its ventilation over its blood flow; PI is the inspired oxygen pressure. */
  function alveolus(r, PI){
    PI = PI == null ? B.PIO2 : PI;
    if(!(r > 0)) return { r: 0, PO2: B.PvO2, PCO2: co2p(B.CvCO2), C: B.CvO2, S: B.SvO2, Cc: B.CvCO2, shunt: true };   // no air: the blood leaves as it came
    var lo = 0.5, hi = PI, i, m, f;
    for(i = 0; i < 90; i++){ m = (lo + hi) / 2; f = r * (PI - m) - B.k * (content(m) - B.CvO2); if(f > 0) lo = m; else hi = m; }
    var P = (lo + hi) / 2, a = 0.5, b = 140;
    for(i = 0; i < 90; i++){ m = (a + b) / 2; if(r * m - B.k * (B.CvCO2 - co2content(m)) < 0) a = m; else b = m; }
    var PC = (a + b) / 2;
    return { r: r, PO2: P, PCO2: PC, C: content(P), S: sat(P), Cc: co2content(PC), shunt: false };
  }
  /* ---- the state: how the air and the blood are shared between the two halves, and what is being breathed */
  function state(o){
    o = o || {};
    return { v: clamp(o.v == null ? 0.5 : o.v, 0, 0.95), q: clamp(o.q == null ? 0.5 : o.q, 0, 1), o2: o.o2 ? 1 : 0 };
  }
  function same(a, b){ return Math.abs(a.v - b.v) < 0.005 && Math.abs(a.q - b.q) < 0.005 && a.o2 === b.o2; }
  function PI(st){ return (st.o2 ? 1 : 0.21) * (B.PB - B.PH2O); }
  function half(st, side){                                            // side 0 is the left half, 1 the right
    var v = side ? 1 - st.v : st.v, q = side ? 1 - st.q : st.q, V = B.VA * v, Qf = B.Q * q;
    var r = Qf <= 0.0001 ? Infinity : V / Qf;
    var o = Qf <= 0.0001 ? { r: Infinity, PO2: PI(st), PCO2: 0, C: content(PI(st)), S: sat(PI(st)), Cc: 0, dead: true } : alveolus(r, PI(st));
    o.V = V; o.Qf = Qf; o.share = q; o.dead = Qf <= 0.0001; o.side = side;
    return o;
  }
  /* ---- the two streams mixed, by content */
  function blood(st){
    var L = half(st, 0), R = half(st, 1), Qt = L.Qf + R.Qf;
    var C = Qt <= 0 ? B.CvO2 : (L.Qf * L.C + R.Qf * R.C) / Qt, Cc = Qt <= 0 ? B.CvCO2 : (L.Qf * L.Cc + R.Qf * R.Cc) / Qt;
    var P = fromContent(C), PCO = co2p(Cc), best = Math.max(L.dead ? 0 : L.C, R.dead ? 0 : R.C);
    var ideal = alveolus(B.VA / B.Q, PI(st));                         // the same person with the air and the blood matched
    var PA = PI(st) - PCO / 0.8;                                      // the alveolar gas equation of the notes, on the mixed CO2
    return { L: L, R: R, C: C, Cc: Cc, PO2: P, S: sat(P), PCO2: PCO, ideal: ideal, PAO2: PA, aA: PA - P,
      shunt: best - B.CvO2 <= 0.001 ? 0 : clamp((best - C) / (best - B.CvO2), 0, 1), bestC: best, Qt: Qt };
  }
  function vq(st, side){ var h = half(st, side); return h.dead ? Infinity : h.r; }
  var PRESETS = [
    { id: 'match', tab: 'Matched', s: { v: 0.5, q: 0.5 } },
    { id: 'plug', tab: 'A plug of mucus', s: { v: 0, q: 0.5 } },
    { id: 'narrow', tab: 'A half shut airway', s: { v: 0.12, q: 0.5 } },
    { id: 'clot', tab: 'A clot in one artery', s: { v: 0.5, q: 1 } },
    { id: 'standing', tab: 'Standing: top and bottom', s: { v: 0.36, q: 0.1 } },
    { id: 'oxygen', tab: 'The plug, on pure oxygen', s: { v: 0, q: 0.5, o2: 1 } }
  ];
  function which(st){ for(var i = 0; i < PRESETS.length; i++) if(same(state(PRESETS[i].s), st)) return PRESETS[i].id; return ''; }

  /* ---- the line under the picture */
  function rword(r){ return !isFinite(r) ? 'no blood at all' : r < 0.001 ? 'no air at all' : 'V/Q ' + num(r, r < 1 ? 2 : 1); }
  /* shown: the blood the picture is drawing at this moment, and whether it is still moving. With it the sentence
     describes the lung on screen, and while it moves it names no number at all (rule 14). */
  function says(st, shown){
    var o = blood(st), L = o.L, R = o.R, w = which(st);
    if(shown && shown.moving){
      var air0 = st.o2 ? 'breathing pure oxygen' : 'breathing room air';
      return 'One invented lung in two halves, ' + air0 + '. The air, the blood and the colors are still changing: watch the two streams meet in the vein.';
    }
    if(shown && shown.o){                       // the drawn numbers, with the matched-lung reference kept from the full solution
      var d = shown.o;
      o = { L: d.L, R: d.R, C: d.C, S: d.S, PO2: d.PO2, PCO2: d.PCO2 == null ? o.PCO2 : d.PCO2, ideal: d.ideal || o.ideal };
      L = o.L; R = o.R;
      if(L.shunt == null) L.shunt = blood(st).L.shunt;
      if(R.shunt == null) R.shunt = blood(st).R.shunt;
    }
    var air = st.o2 ? 'breathing pure oxygen' : 'breathing room air';
    var a = 'One invented lung in two halves, ' + air + '. The left half has ' + rword(L.r) + ' and the right ' + rword(R.r) + '.';
    var b;
    if(L.dead || R.dead){ var live = L.dead ? R : L, dead = L.dead ? L : R;
      b = ' No blood passes the ' + (L.dead ? 'left' : 'right') + ' half, so that air is wasted: all the blood comes from the other half at ' + num(live.C, 1) + ' mL/dL, and the arterial PO\u2082 is [[p|' + num(o.PO2) + ' mmHg]].';
    } else if(Math.abs(L.r - R.r) < 0.02){
      b = ' The two halves are the same, so there is nothing to mix: both leave at ' + num(L.C, 1) + ' mL/dL and the arterial PO\u2082 is [[p|' + num(o.PO2) + ' mmHg]].';
    } else {
      var good = L.C >= R.C ? L : R, bad = L.C >= R.C ? R : L, gs = L.C >= R.C ? 'left' : 'right', bs = L.C >= R.C ? 'right' : 'left';
      b = ' The ' + gs + ' half sends on [[o|' + num(good.C, 1) + ' mL/dL]] and the ' + bs + ' half only ' + num(bad.C, 1) + '. Mixed by content that is ' + num(o.C, 1) + ' mL/dL, a saturation of ' + num(o.S * 100) + '% and an arterial PO\u2082 of [[p|' + num(o.PO2) + ' mmHg]], against ' + num(o.ideal.PO2) + ' if the same air and blood were matched.';
      if(good.S > 0.95) b += ' The good half is already ' + num(good.S * 100) + '% full, so more air there adds almost nothing.';
    }
    if(st.o2 && (L.shunt || R.shunt)) b += ' Pure oxygen fills the half that still gets air, but the blood through the shut half never meets it.';
    if(w === 'standing') b += ' This is the standing lung: the left half here stands for its top, which gets much air and little blood, and the right half for its bottom.';
    return a + b;
  }

  /* ================================================================ Test yourself */
  var T0 = 'ventilation-perfusion', T1 = 'oxygen-transport', T2 = 'alveolar-gas-equation';
  var TYPES = [
    { value: 'content', label: 'Oxygen content' }, { value: 'mix', label: 'Mix two streams' }, { value: 'sat', label: 'The mixture\u2019s saturation' },
    { value: 'shunt', label: 'How large is the shunt' }, { value: 'o2help', label: 'Will oxygen help' }, { value: 'vq', label: 'High or low V/Q' }, { value: 'cause', label: 'Dead space or shunt' }
  ];
  var NAMES = ['Nadia', 'Omar', 'Ines', 'Tobias', 'Leila', 'Bram', 'Sofia', 'Kwame'];
  function who(r){ return r.pick(NAMES); }
  function opts(r, L){ return M.shuffle(r, L.map(function(x){ return { key: x[0], t: x[1] }; })); }
  function whys(L){ var w = {}; L.forEach(function(x){ if(x[2]) w[x[0]] = x[2]; }); return w; }
  function slips(key, tol, L){ var seen = []; return L.filter(function(m){ var ok = isFinite(m.value) && Math.abs(m.value - key) > 2.01 * tol && !seen.some(function(v){ return Math.abs(v - m.value) <= tol; }); if(ok) seen.push(m.value); return ok; }); }

  var GEN = {
    // content from hemoglobin, saturation and PO2, or the saturation back out of a content
    content: function(r){
      var ask = r.pick(['c', 'c', 's']), Hb = r.between(8, 17, 3), S = r.int(60, 99), P = r.int(30, 110), w = who(r);
      Hb = +(+Hb).toFixed(1);
      var C = 1.34 * Hb * S / 100 + 0.003 * P, key = ask === 'c' ? C : S, tol = ask === 'c' ? 0.25 : 1.2;
      var text = ask === 'c' ? 'A sample from an invented person, ' + w + ', has a hemoglobin of ' + num(Hb, 1) + ' g/dL, a saturation of ' + S + '% and a PO\u2082 of ' + P + ' mmHg. How much oxygen does each dL carry?'
        : 'A sample from an invented person, ' + w + ', has a hemoglobin of ' + num(Hb, 1) + ' g/dL, a PO\u2082 of ' + P + ' mmHg and carries ' + num(C, 1) + ' mL of oxygen per dL. What is the saturation?';
      return { type: 'content', topic: T1, practice: '3', level: 'apply', diff: 2, ask: ask, Hb: Hb, S: S, P: P, C: C, key: key, tol: tol, unit: ask === 'c' ? 'mL/dL' : '%', lab: ask === 'c' ? 'Oxygen content' : 'Saturation',
        text: text, todo: 'Content = 1.34 \u00d7 hemoglobin \u00d7 saturation + 0.003 \u00d7 PO\u2082.',
        slips: slips(key, tol, ask === 'c' ? [{ value: 1.34 * Hb * S + 0.003 * P, why: 'The saturation goes in as a fraction: ' + S + '% is ' + num(S / 100, 2) + '.' }, { value: 1.34 * Hb * S / 100, why: 'Nearly: the dissolved oxygen, 0.003 \u00d7 PO\u2082, still has to be added.' }, { value: 1.34 * Hb, why: 'That is the capacity, with every site full. Multiply by the saturation.' }]
          : [{ value: C / (1.34 * Hb) * 100, why: 'Take the dissolved oxygen off first: only the rest is on the hemoglobin.' }, { value: (C - 0.003 * P) / Hb, why: 'Each gram carries 1.34 mL when it is full, so divide by 1.34 \u00d7 hemoglobin.' }]),
        hints: [ask === 'c' ? 'Hemoglobin first, dissolved oxygen second.' : 'Take the dissolved oxygen off the content, then ask what share of the capacity is left.',
          ask === 'c' ? '1.34 \u00d7 ' + num(Hb, 1) + ' = ' + num(1.34 * Hb, 1) + ' mL/dL with every site full.' : 'Capacity: 1.34 \u00d7 ' + num(Hb, 1) + ' = ' + num(1.34 * Hb, 1) + ' mL/dL. Dissolved: ' + num(0.003 * P, 2) + ' mL/dL.'],
        solution: ask === 'c' ? ['On the hemoglobin: 1.34 \u00d7 ' + num(Hb, 1) + ' \u00d7 ' + num(S / 100, 2) + ' = ' + num(1.34 * Hb * S / 100, 1) + ' mL/dL.', 'Dissolved: 0.003 \u00d7 ' + P + ' = ' + num(0.003 * P, 2) + ' mL/dL.', 'Together: ' + num(key, 1) + ' mL/dL.']
          : ['Dissolved: 0.003 \u00d7 ' + P + ' = ' + num(0.003 * P, 2) + ' mL/dL, so ' + num(C - 0.003 * P, 2) + ' is on the hemoglobin.', 'Capacity: 1.34 \u00d7 ' + num(Hb, 1) + ' = ' + num(1.34 * Hb, 1) + ' mL/dL.', num(C - 0.003 * P, 2) + ' \u00f7 ' + num(1.34 * Hb, 1) + ' = ' + num(key) + '%.'] };
    },
    // two streams meeting: the arterial content is the average by blood flow, never the average of the pressures
    mix: function(r){
      var share = r.pick([0.5, 0.5, 0.4, 0.6, 0.3, 0.7]), Cg = r.between(19.4, 20.4, 3), Cb = r.between(12, 18, 3), w = who(r);
      Cg = +(+Cg).toFixed(1); Cb = +(+Cb).toFixed(1);
      var key = share * Cg + (1 - share) * Cb, tol = 0.2, Pg = fromContent(Cg), Pb = fromContent(Cb);
      return { type: 'mix', topic: T0, practice: '3', level: 'apply', diff: 2, share: share, Cg: Cg, Cb: Cb, key: key, tol: tol, unit: 'mL/dL', lab: 'Arterial oxygen content',
        text: 'In an invented person, ' + num(share * 100) + '% of the blood passes well aired alveoli and leaves with ' + num(Cg, 1) + ' mL of oxygen per dL. The other ' + num((1 - share) * 100) + '% passes poorly aired alveoli and leaves with ' + num(Cb, 1) + '. The two streams meet. What does the arterial blood carry?',
        todo: 'Average the contents, each weighted by its share of the blood.',
        slips: slips(key, tol, [{ value: (Cg + Cb) / 2, why: 'The two streams are not equal here: weigh each content by its share of the blood.' }, { value: Cg, why: 'The good half cannot carry the bad half: the streams mix.' }, { value: share * fromContent(Cg) + (1 - share) * fromContent(Cb), why: 'That is an average of pressures. Pressures do not add up; contents do.' }]),
        hints: ['Each dL of the mixture is made of the two streams in their own proportions.', num(share, 2) + ' \u00d7 ' + num(Cg, 1) + ' = ' + num(share * Cg, 2) + ' mL/dL from the good half.'],
        solution: ['From the good half: ' + num(share, 2) + ' \u00d7 ' + num(Cg, 1) + ' = ' + num(share * Cg, 2) + ' mL/dL.', 'From the poor half: ' + num(1 - share, 2) + ' \u00d7 ' + num(Cb, 1) + ' = ' + num((1 - share) * Cb, 2) + ' mL/dL.',
          'Together: ' + num(key, 1) + ' mL/dL. On the curve that is a PO\u2082 near ' + num(fromContent(key)) + ' mmHg, far below the ' + num(Pg) + ' of the good half, because hemoglobin there is already nearly full and cannot carry extra.'] };
    },
    // from the mixed content back to a saturation, and so back to the curve
    sat: function(r){
      var Hb = r.pick([13, 14, 15, 16]), Sg = r.int(96, 99), Sb = r.int(55, 85), share = r.pick([0.5, 0.5, 0.6, 0.4, 0.7]), w = who(r);
      var Pg = po2(Sg / 100), Pb = po2(Sb / 100), Cg = 1.34 * Hb * Sg / 100 + 0.003 * Pg, Cb = 1.34 * Hb * Sb / 100 + 0.003 * Pb;
      var C = share * Cg + (1 - share) * Cb, key = (C - 0.003 * fromContent(C, Hb)) / (1.34 * Hb) * 100, tol = 1.2;
      return { type: 'sat', topic: T1, practice: '3', level: 'apply', diff: 3, Hb: Hb, Sg: Sg, Sb: Sb, share: share, key: key, tol: tol, unit: '%', lab: 'Saturation of the mixture',
        text: 'An invented person has a hemoglobin of ' + Hb + ' g/dL. ' + num(share * 100) + '% of the blood leaves well aired alveoli ' + Sg + '% saturated and the rest leaves poorly aired alveoli ' + Sb + '% saturated. What is the saturation of the mixed arterial blood? (Leave the dissolved oxygen out.)',
        todo: 'The saturations can be averaged here because both streams carry the same hemoglobin.',
        slips: slips(key, tol, [{ value: (Sg + Sb) / 2, why: 'The streams are not equal: weigh each by its share of the blood.' }, { value: Sg, why: 'The well aired half cannot make up for the other one.' }, { value: Sg - Sb, why: 'The question asks for the mixture, not the gap between the two.' }]),
        hints: ['Each share of the blood brings its own saturation into the mixture.', num(share, 2) + ' \u00d7 ' + Sg + ' = ' + num(share * Sg, 1) + '%.'],
        solution: [num(share, 2) + ' \u00d7 ' + Sg + ' = ' + num(share * Sg, 1) + '% from the well aired half.', num(1 - share, 2) + ' \u00d7 ' + Sb + ' = ' + num((1 - share) * Sb, 1) + '% from the other.',
          'Together: ' + num(key, 1) + '%. On the curve that is a PO\u2082 of about ' + num(po2(key / 100)) + ' mmHg: the mixture sits on the steep part, where a small drop in saturation costs a lot of pressure.'] };
    },
    // the shunt equation of the notes
    shunt: function(r){
      var ask = r.pick(['f', 'f', 'a']), Cc = r.between(19.2, 20.4, 3), Cv = r.between(13.5, 15.6, 3), f = r.pick([0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4]), w = who(r);
      Cc = +(+Cc).toFixed(1); Cv = +(+Cv).toFixed(1);
      var Ca = +(Cc - f * (Cc - Cv)).toFixed(1), key = ask === 'f' ? (Cc - Ca) / (Cc - Cv) * 100 : Ca, tol = ask === 'f' ? 1.6 : 0.2;
      var text = ask === 'f' ? 'In an invented patient, ' + w + ', the oxygen content at the end of the well aired capillaries is ' + num(Cc, 1) + ' mL/dL, the arterial content is ' + num(Ca, 1) + ' and the mixed venous content is ' + num(Cv, 1) + '. What share of the blood is bypassing the air?'
        : 'In an invented patient, ' + w + ', the oxygen content at the end of the well aired capillaries is ' + num(Cc, 1) + ' mL/dL and the mixed venous content is ' + num(Cv, 1) + '. ' + num(f * 100) + '% of the blood never meets air. What is the arterial content?';
      return { type: 'shunt', topic: T0, practice: '3', level: 'apply', diff: 3, ask: ask, Cc: Cc, Cv: Cv, Ca: Ca, f: f, key: key, tol: tol, unit: ask === 'f' ? '%' : 'mL/dL', lab: ask === 'f' ? 'Share of the output' : 'Arterial content',
        text: text, todo: 'The oxygen that is missing, over the oxygen a full pass adds.',
        slips: slips(key, tol, ask === 'f' ? [{ value: (Cc - Ca) / Cc * 100, why: 'The bottom of the fraction is what one full pass adds, which is the end capillary content minus the venous one.' }, { value: (Ca - Cv) / (Cc - Cv) * 100, why: 'Upside down: that is the share that did meet air.' }, { value: Cc - Ca, why: 'That is the missing oxygen in mL/dL. The question asks for a share.' }]
          : [{ value: Cc - f * Cc, why: 'The shunted blood is not empty: it arrives with the venous content.' }, { value: Cv + f * (Cc - Cv), why: 'Most of the blood does meet air, so start from the end capillary content and take the missing part off.' }]),
        hints: [ask === 'f' ? 'Missing oxygen: ' + num(Cc, 1) + ' \u2212 ' + num(Ca, 1) + '.' : 'Each shunted dL is short by ' + num(Cc - Cv, 1) + ' mL.', 'One full pass adds ' + num(Cc - Cv, 1) + ' mL per dL.'],
        solution: ask === 'f' ? ['Oxygen that is missing: ' + num(Cc, 1) + ' \u2212 ' + num(Ca, 1) + ' = ' + num(Cc - Ca, 1) + ' mL/dL.', 'Oxygen a full pass adds: ' + num(Cc, 1) + ' \u2212 ' + num(Cv, 1) + ' = ' + num(Cc - Cv, 1) + ' mL/dL.', num(Cc - Ca, 1) + ' \u00f7 ' + num(Cc - Cv, 1) + ' = ' + num(key) + '% of the output. A healthy person has under about 5%.']
          : ['Each shunted dL is ' + num(Cc - Cv, 1) + ' mL short.', num(f, 2) + ' \u00d7 ' + num(Cc - Cv, 1) + ' = ' + num(f * (Cc - Cv), 1) + ' mL/dL is lost from the mixture.', num(Cc, 1) + ' \u2212 ' + num(f * (Cc - Cv), 1) + ' = ' + num(key, 1) + ' mL/dL.'] };
    },
    // will breathing pure oxygen raise the arterial PO2 much
    o2help: function(r){
      var k = r.pick(['shunt', 'lowvq', 'hypo', 'altitude']), w = who(r), big = r.int(30, 45), small = r.int(8, 18);
      var text = { shunt: 'In an invented patient, ' + w + ', ' + r.pick(['a whole lobe is filled with fluid', 'a lobe has collapsed', 'a lobe is full of pus']) + ': ' + big + '% of the blood passes alveoli with no air at all. The rest of the lung is healthy. Pure oxygen is given. What happens to the arterial PO\u2082?',
        lowvq: 'In an invented patient, ' + w + ', ' + r.pick(['many airways are narrowed', 'mucus half blocks many small airways', 'an asthma attack has narrowed the small airways']) + ', so about ' + big + '% of the blood passes alveoli that get only a little air. Pure oxygen is given. What happens to the arterial PO\u2082?',
        hypo: 'An invented patient, ' + w + ', breathes too little after a sedative: PCO\u2082 is ' + (40 + big) + ' mmHg and the A\u2013a difference is normal. Pure oxygen is given. What happens?',
        altitude: 'An invented person, ' + w + ', is ' + r.pick(['high in the mountains', 'at a mountain camp', 'on a high plateau']) + ', where the inspired PO\u2082 is only ' + small * 4 + ' mmHg. The lungs are healthy. Pure oxygen is given. What happens to the arterial PO\u2082?' }[k];
      var L = [['little', 'It rises very little: the shunted blood never meets the oxygen', 'Only blood that passes air can be helped by richer air.'],
        ['lots', 'It rises a long way: even a little air per alveolus now carries far more oxygen', 'This needs air to reach the blood; where there is none, nothing changes.'],
        ['co2', 'It rises, but the PCO\u2082 stays high, because only breathing more removes CO\u2082', 'That is the answer where too little breathing is the whole problem.'],
        ['none', 'Nothing changes: the hemoglobin is already full', 'Hemoglobin is not full here, and in any case the dissolved oxygen would still rise.']];
      var key = { shunt: 'little', lowvq: 'lots', hypo: 'co2', altitude: 'lots' }[k];
      var L2 = L.map(function(x){ return x[0] === key ? x.slice(0, 2) : x; });
      return { type: 'o2help', topic: T0, practice: '6', level: 'analyze', diff: 3, kind: k, answer: key, key: key, text: text,
        todo: 'Ask whether the blood that is causing the trouble meets any air at all.', options: opts(r, L2), whys: whys(L2),
        hints: ['Which blood is making the arterial oxygen low here?', k === 'shunt' ? 'That blood meets no air, whatever is breathed.' : k === 'hypo' ? 'The alveoli are aired, only not often enough.' : 'The alveoli do get air, just too little oxygen in it or too little of it.'],
        solution: [{ shunt: 'The ' + big + '% that meets no air leaves with venous blood whatever is in the alveoli, so it goes on dragging the mixture down.',
          lowvq: 'These alveoli do get air. Filling that air with oxygen raises their alveolar PO\u2082 a great deal, and the blood leaving them follows.',
          hypo: 'The alveoli are aired, only too little: richer air raises the alveolar PO\u2082 at once.',
          altitude: 'The lungs work; only the air is thin. Richer air raises the alveolar PO\u2082 at once.' }[k],
          { shunt: 'The healthy half was already nearly fully saturated, so the extra oxygen it can carry is only what dissolves, about 0.3 mL per dL for each 100 mmHg. That is why a large shunt is the one cause of hypoxemia that oxygen hardly touches.',
            lowvq: 'Low V/Q is not shunt: the two look alike on room air, and pure oxygen tells them apart.',
            hypo: 'CO\u2082 is set by how much air moves in and out, not by what is in it, so it stays high until the breathing is fixed.',
            altitude: 'Both the A\u2013a difference and the PCO\u2082 are normal here: the trouble is outside the lung.' }[k]] };
    },
    // read a half's V/Q off its alveolar gases
    vq: function(r){
      var high = r() < 0.5, rr = high ? r.between(1.9, 9, 4) : r.between(0.07, 0.48, 4), w = who(r);
      var a = alveolus(rr), L = [['high', 'A high V/Q: more air than its share of blood', ''], ['low', 'A low V/Q: more blood than its share of air', ''],
        ['none', 'No blood at all is passing it', 'With no blood its gas would be the inspired air itself: PO\u2082 150 and PCO\u2082 0 on room air.'],
        ['cant', 'The alveolar gases cannot say', 'They can: the gas of an alveolus sits between the inspired air and the venous blood, and where it sits is its V/Q.']];
      var key = high ? 'high' : 'low';
      var L2 = L.map(function(x){ return x[0] === key ? x.slice(0, 2) : x[0] === 'high' || x[0] === 'low' ? [x[0], x[1], 'Its gas would then be nearer ' + (x[0] === 'high' ? 'the inspired air, a PO\u2082 well above 110 and a PCO\u2082 under 30' : 'the venous blood, a PO\u2082 under 60 and a PCO\u2082 over 45') + '.'] : x; });
      return { type: 'vq', topic: T0, practice: '5', level: 'analyze', diff: 2, high: high, r: rr, PO2: a.PO2, PCO2: a.PCO2, answer: key, key: key,
        text: 'In an invented person, ' + w + ', a group of alveoli holds a PO\u2082 of ' + num(a.PO2, 1) + ' mmHg and a PCO\u2082 of ' + num(a.PCO2, 1) + ' mmHg, breathing room air. What is its V/Q?',
        todo: 'Inspired air is PO\u2082 150 and PCO\u2082 0; mixed venous blood is PO\u2082 40 and PCO\u2082 46.', options: opts(r, L2), whys: whys(L2),
        hints: ['Put this gas on the line between the inspired air and the venous blood.', 'A well matched group sits near PO\u2082 100 and PCO\u2082 40.'],
        solution: ['Inspired air is 150 and 0; mixed venous blood is 40 and 46; a matched group sits near 100 and 40.',
          'This gas, ' + num(a.PO2, 1) + ' and ' + num(a.PCO2, 1) + ', sits ' + (high ? 'toward the inspired air' : 'toward the venous blood') + ', so the group gets ' + (high ? 'more air than its share of blood: a high V/Q, near ' + num(rr, 1) : 'less air than its share of blood: a low V/Q, near ' + num(rr, 2)) + '.',
          high ? 'Air is being spent where there is little blood to take the oxygen up.' : 'Blood is leaving this group with less oxygen than it should, and that is what drags the mixture down.'] };
    },
    // dead space or shunt, from what was done to the lung
    cause: function(r){
      var k = r.pick(['shunt', 'dead', 'shunt', 'dead']), w = who(r), pct = r.int(16, 48), f = pct / 100;
      var st = state(k === 'shunt' ? { v: 0, q: f } : { v: 1 - f, q: 1 }), o = blood(st);
      var cause2 = (k === 'shunt' ? r.pick(['a plug of mucus closes the airways of part of the lung', 'part of the lung is filled with fluid', 'part of the lung has collapsed', 'a tumour has closed off a bronchus'])
        : r.pick(['a clot blocks the artery to part of the lung', 'the blood vessels of part of the lung are cut off', 'a clot has stopped the blood to part of the lung'])) + ', and ' + pct + '% of the ' + (k === 'shunt' ? 'blood now passes alveoli with no air' : 'breathing now goes to alveoli with no blood');
      var L = [['shunt', 'A shunt: blood without air', ''], ['dead', 'Dead space: air without blood', ''],
        ['diff', 'A diffusion problem: the wall is too thick to cross', 'Nothing here has changed the wall; the air or the blood has been stopped.'],
        ['hypo', 'Too little breathing in the whole lung', 'The whole lung still moves the same air; it is one half that has lost its air or its blood.']];
      var L2 = L.map(function(x){ return x[0] === k ? x.slice(0, 2) : x[0] === 'shunt' || x[0] === 'dead' ? [x[0], x[1], k === 'shunt' ? 'The air was stopped, not the blood: blood still passes the half that has no air.' : 'The blood was stopped, not the air: air still reaches the half that has no blood.'] : x; });
      return { type: 'cause', topic: T0, practice: '5', level: 'analyze', diff: 1, kind: k, st: { v: st.v, q: st.q, o2: 0 }, answer: k, key: k,
        text: 'In an invented patient, ' + w + ', ' + cause2 + '. The rest of the lung is healthy. What has this made?',
        todo: 'Shunt is blood without air. Dead space is air without blood.', options: opts(r, L2), whys: whys(L2),
        hints: ['Which of the two was stopped?', k === 'shunt' ? 'The blood still flows through that half.' : 'The air still reaches that half.'],
        solution: [k === 'shunt' ? 'The airways are shut, so that part gets no air, while its blood still flows.' : 'The artery is blocked, so that part gets no blood, while its air still arrives.',
          k === 'shunt' ? 'Blood without air is a shunt: it leaves with venous blood\u2019s own content, about ' + num(B.CvO2, 1) + ' mL/dL, and drags the mixture down to about ' + num(o.PO2) + ' mmHg here.' : 'Air without blood is dead space: every breath into that half is wasted. No blood leaves it, so nothing low is added to the mixture.',
          k === 'shunt' ? 'Pure oxygen would hardly help, because that blood never meets it.' : 'The waste still costs: with the same breathing, all the blood now crowds through one half, whose V/Q falls, so the arterial PO\u2082 lands near ' + num(o.PO2) + ' mmHg and the PCO\u2082 near ' + num(o.PCO2) + '. A real person answers by breathing more.'] };
    }
  };
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = /^(?:about|=|~|\u2248)?\s*([-\u2212]?\d*(?:\.\d+)?)\s*(ml\/dl|ml|%|mmhg|percent)?\.?$/i.exec(s); if(!m || !/\d/.test(m[1])) return NaN; return { v: +m[1].replace('\u2212', '-'), u: (m[2] || '').toLowerCase() }; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a] || 'Not this one.'] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number first.'] }; if(typeof n === 'number') return { blank: true, why: ['This box reads a number, with or without its unit.'] };
    var x = n.v;
    if(p.unit === '%' && x > 0 && x < 1.01 && p.key > 1.5) x *= 100;                     // a share written as a fraction
    if(Math.abs(x - p.key) <= p.tol) return { ok: true, why: [] };
    for(var i = 0; i < (p.slips || []).length; i++) if(Math.abs(x - p.slips[i].value) <= Math.max(p.tol * 0.8, Math.abs(p.slips[i].value) * 0.01)) return { ok: false, why: [p.slips[i].why] };
    if(p.key && Math.abs(x - p.key) <= Math.abs(p.key) * 0.06) return { ok: false, why: ['Close. Keep every digit until the last step, then round.'] };
    return { ok: false, why: [x > p.key ? 'Too large. Work through the steps once more.' : 'Too small. Work through the steps once more.'] };
  }

  M.register('lungMatchingLab', { B: B, PRESETS: PRESETS, TYPES: TYPES, num: num, cap: cap,
    sat: sat, po2: po2, content: content, fromContent: fromContent, co2content: co2content, co2p: co2p, alveolus: alveolus,
    state: state, same: same, PI: PI, half: half, blood: blood, vq: vq, which: which, says: says, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
