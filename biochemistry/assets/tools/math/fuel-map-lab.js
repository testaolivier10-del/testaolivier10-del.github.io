/* Fuel Map Lab model: BchMath.fuelMapLab (docs/tools-v2-fuel-map-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/biochemistry-tool-checks/fuel-map-lab.mjs) and the test
   all run this code. Species: a lean adult human of about 70 kg, as Chapter 18 of the course describes one.

   One state: { t, work, off } — hours since the last meal, what the body is doing ('rest', 'sprint', 'run'), and
   anything switched off (hormones insulin and glucagon; the enzymes phosphorylase, lipase, cpt1, hmg).
   at(st) solves ONE budget and everything on screen is read off it:

     1. Energy need and the brain's share of it are fixed (the course: the brain takes the energy of 120 g of glucose a day).
     2. How much of the brain's energy comes from ketone bodies is a measured curve of time (KB).
     3. So the glucose that must be made each hour is known: brain glucose + the obligate anaerobic users.
     4. That glucose comes from the gut (fed), from liver glycogen, or from gluconeogenesis in liver and kidney, in
        measured shares (GSHARE, KID). Liver glycogen is the integral of what glycogenolysis has taken out.
     5. What is left of the energy need comes from fat, so the fat burned, the fatty acids released and the glycerol
        they bring to gluconeogenesis all follow from the same budget.
   The budget closes against Owen 1969 (PMID 5773093): about 86 g of glucose a day at 5 to 6 weeks of fasting, half from
   the liver and half from the kidney. See "?" in the tool and the brief for every source.

     fresh(), clone(st), at(st), chain(st), label(st)
     STATES    the six preset states;  SWITCH  the six things that can be switched off
     TYPES, generate(r, type), check(p, answer)   Test yourself */
(function(G){
  'use strict';
  var M = G.BchMath;
  if(!M) return;

  /* ================================================================ what the course and the sources give */
  var BRAIN_G = 120,          // g of glucose a day the brain needs (notes: fed-fasted-states, ketone-bodies)
      OBLIGATE = 45,          // g a day to red cells and other tissues without mitochondria; it comes back as lactate (Cori)
      REST_KJ = 7000,         // resting energy use a day, kJ, for a lean 70 kg adult
      KJ_GLUC = 17, KJ_FAT = 38,   // kJ per gram (notes: tissue-metabolism, "38 kJ per gram, against 17")
      KJ_KET = 19.8,          // kJ per gram of beta-hydroxybutyrate, so grams of ketone body and of glucose can be compared
      LIVER_GLY0 = 100,       // g of liver glycogen, full (notes: tissue-metabolism)
      MUSCLE_GLY0 = 400,      // g of muscle glycogen, full; it never leaves the muscle
      LIVER_GLY_START = 70,   // g in the liver when the meal arrives, after a night; the meal adds to it
      MEAL_CARB = 60, MEAL_H = 4;  // the meal: 60 g of carbohydrate taken up over 4 hours
  var PROT_GLUC = 0.6;        // g of glucose from 1 g of protein (the notes' worked problem)
  var TAG_MW = 860, GLUC_MW = 180;  // the notes' triacylglycerol, for the glycerol sum

  /* How much of the brain's energy comes from ketone bodies, by hours since the last meal.
     Anchors: nothing for the first day (notes: "it takes days for their level to rise"); by 5 to 6 weeks ketone bodies
     are the brain's main fuel (Owen 1967, PMID 6061736; the notes' table: "well over half"). */
  var KB = [[0, 0], [24, 0], [48, 0.10], [72, 0.25], [168, 0.45], [336, 0.60], [672, 0.70], [960, 0.70]];
  /* The share of the glucose the liver gives out that it makes new (gluconeogenesis), against breaking glycogen down.
     Rothman 1991 (PMID 1948033) reports an AVERAGE for each stretch of a fast: 64% over the first 22 h, 82% over the
     next 14 h and 96% over the next 18 h. These anchors are fitted so that this tool's own averages over those three
     stretches, weighted by the glucose it is making at each hour, come out at 64.4%, 81.8% and 96.0%. Reading his
     averages as the value reached at 22, 36 and 54 h would take about 1.4 times too much glucose out of the glycogen
     over the first day (49% there against his 64% made new). The clock here counts from the last meal, as his counts
     from the start of the fast. */
  var GSHARE = [[4, 0.545], [12, 0.635], [22, 0.745], [29, 0.805], [36, 0.92], [42, 0.955], [54, 0.99], [96, 1], [960, 1]];
  /* The kidney's share of gluconeogenesis: small at first, about half by 5 to 6 weeks (Owen 1969, PMID 5773093). */
  var KID = [[0, 0.05], [48, 0.08], [168, 0.20], [504, 0.40], [960, 0.50]];
  /* Blood glucose, mM. Falls over the first days and then holds (notes' figure: about 5 to about 4; Hojlund 2001,
     PMID 11120658: glucose falls through a 72 h fast). The peak after a meal is inside the usual range. */
  var BG = [[0, 7.0], [1, 7.6], [2, 6.6], [4, 5.4], [12, 5.0], [24, 4.6], [48, 4.2], [72, 4.0], [168, 3.8], [960, 3.6]];
  /* Free fatty acids, mM (notes' figure: 0.5 rising to about 1.8; Hojlund 2001: a linear rise through 72 h). */
  var FFA = [[0, 0.25], [2, 0.2], [4, 0.35], [12, 0.5], [24, 0.8], [48, 1.1], [72, 1.35], [168, 1.6], [960, 1.8]];
  /* beta-Hydroxybutyrate, mM. Measured in lean adults: 0.62 at 36 h and 2.24 at 60 h (Andriessen 2023), 3.0 at 72 h in
     lean men (Bak 2018), about 4 to 5 after 6 to 8 days (Solianik 2023, Stec 2023), and the notes' 5 to 8 after weeks.
     All through the systematic review PMC13762781. */
  var BHB = [[0, 0.05], [12, 0.1], [24, 0.3], [36, 0.62], [60, 2.24], [72, 3.0], [144, 4.3], [240, 4.9], [480, 5.6], [960, 6.0]];
  /* Insulin and glucagon as the course uses them: not blood levels but how high each one is, 0 to 10, and the ratio
     between them, which is what the liver reads (notes: hormonal-control, "what counts is the insulin-to-glucagon ratio"). */
  var INS = [[0, 4], [1, 10], [2, 8], [4, 4], [12, 2], [24, 1.4], [48, 1.1], [72, 1.0], [960, 0.8]];
  var GLG = [[0, 1.2], [1, 0.8], [2, 1.0], [4, 2.0], [12, 3.0], [24, 3.6], [48, 4.0], [72, 4.2], [960, 4.2]];

  var T_MAX = 960;            // 40 days: the end of the time bar
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function look(tab, t){
    t = clamp(t, tab[0][0], tab[tab.length - 1][0]);
    for(var i = 1; i < tab.length; i++) if(t <= tab[i][0]){
      var a = tab[i - 1], b = tab[i], f = b[0] === a[0] ? 0 : (t - a[0]) / (b[0] - a[0]);
      return a[1] + (b[1] - a[1]) * f;
    }
    return tab[tab.length - 1][1];
  }

  /* ---- the state */
  var SWITCH = [
    { id: 'insulin', kind: 'hormone', name: 'Insulin', short: 'Insulin', acts: 'liver, muscle and fat', off: 'No insulin is released at all' },
    { id: 'glucagon', kind: 'hormone', name: 'Glucagon', short: 'Glucagon', acts: 'the liver', off: 'No glucagon is released' },
    { id: 'phos', kind: 'enzyme', name: 'Glycogen phosphorylase', short: 'Phosphorylase', acts: 'liver glycogen', off: 'The liver cannot break its glycogen down' },
    { id: 'lipase', kind: 'enzyme', name: 'Lipase in fat tissue', short: 'Fat lipase', acts: 'stored fat', off: 'Fat cells cannot release fatty acids' },
    { id: 'cpt1', kind: 'enzyme', name: 'Carnitine shuttle', short: 'Carnitine shuttle', acts: 'the liver mitochondria', off: 'The liver cannot burn fatty acids' },
    { id: 'hmg', kind: 'enzyme', name: 'HMG-CoA synthase', short: 'HMG-CoA synthase', acts: 'ketone bodies', off: 'The liver cannot make ketone bodies' }
  ];
  var SW = {}; SWITCH.forEach(function(s){ SW[s.id] = s; });

  var STATES = [
    { id: 'meal', label: 'After a meal', short: 'Meal', t: 2, work: 'rest', say: 'two hours after a meal' },
    { id: 'night', label: 'Overnight', short: 'Overnight', t: 12, work: 'rest', say: 'twelve hours after the last meal' },
    { id: 'day3', label: 'Three days', short: '3 days', t: 72, work: 'rest', say: 'three days without food' },
    { id: 'week3', label: 'Three weeks', short: '3 weeks', t: 504, work: 'rest', say: 'three weeks without food' },
    { id: 'sprint', label: 'A sprint', short: 'Sprint', t: 12, work: 'sprint', say: 'a sprint, hours after the last meal' },
    { id: 'run', label: 'A long run', short: 'Long run', t: 12, work: 'run', say: 'two hours into a long run' }
  ];
  var ST = {}; STATES.forEach(function(s){ ST[s.id] = s; });
  /* Energy use per hour, and how much of it muscle takes from its OWN glycogen (that glycogen never reaches the blood).
     A long run: about 50 kJ a minute, with muscle glycogen the largest single fuel and blood glucose a smaller one, as
     Romijn 1993 (PMID 8214047) measured at 65% of maximal oxygen uptake. A sprint: all out for well under a minute, paid
     for by phosphocreatine and muscle glycogen, with lactate as the end product; no sum over seconds is attempted. */
  var WORK = {
    rest: { id: 'rest', name: 'Resting', kjH: REST_KJ / 24, own: 0, blood: 0 },
    sprint: { id: 'sprint', name: 'A sprint', kjH: 6000, own: 300, blood: 14 },
    run: { id: 'run', name: 'A long run', kjH: 3000, own: 85, blood: 30 }
  };

  function fresh(){ return { t: 12, work: 'rest', off: { insulin: false, glucagon: false, phos: false, lipase: false, cpt1: false, hmg: false } }; }
  function clone(st){
    var o = { t: st.t, work: st.work || 'rest', off: {} };
    SWITCH.forEach(function(s){ o.off[s.id] = !!(st.off && st.off[s.id]); });
    return o;
  }
  function fromState(id){ var s = ST[id], o = fresh(); o.t = s.t; o.work = s.work; return o; }
  function anyOff(st){ return SWITCH.filter(function(s){ return st.off[s.id]; }); }

  /* ---- liver glycogen: the integral of what glycogenolysis has taken out, from the end of the meal onward.
     Nothing here is asserted; the store runs out when the budget says it does. */
  var GLY_CACHE = {}, GLY_STEP = 0.25, GLY_TAU = 30, GLY_TAIL = 60;   // hours: after GLY_TAIL the last of the store drains with this time constant
  function glyCurve(mult){
    var key = String(mult);
    if(GLY_CACHE[key]) return GLY_CACHE[key];
    var out = [LIVER_GLY_START], left = LIVER_GLY_START, t;
    for(t = 0; t < T_MAX; t += GLY_STEP){
      var mid = t + GLY_STEP / 2, rate = 0;
      if(mid < MEAL_H) rate = -(MEAL_CARB * 0.25) / MEAL_H;            // the meal puts a quarter of its carbohydrate into liver glycogen
      else rate = glycoRate(mid, left, baseNeed(mid).total) * mult;
      left = clamp(left - rate * GLY_STEP, 0, LIVER_GLY0);
      out.push(left);
    }
    GLY_CACHE[key] = out; return out;
  }
  /* How much glycogen is left in the liver after t hours. mult is how fast it is broken down (1 as usual, a quarter of
     that with no glucagon). With phosphorylase out the store is never opened at all, so it keeps what the meal left. */
  function liverGlycogen(t, mult){ var c = glyCurve(mult == null ? 1 : mult), i = clamp(Math.round(t / GLY_STEP), 0, c.length - 1); return c[i]; }
  /* How fast the liver breaks its glycogen down, in g of glucose an hour. The share comes from GSHARE, and the last
     grams drain with a time constant of GLY_TAU hours, so the store empties instead of freezing at a few grams.
     Rothman 1991 still measured glycogen in the liver at 68 h, so the tail is real, not a rounding. */
  function glycoRate(t, left, want){
    if(left <= 0.05 || want <= 0) return 0;
    var r = want * (1 - look(GSHARE, t));
    if(t > GLY_TAIL) r = Math.max(r, left / GLY_TAU);                 // the last grams drain instead of freezing
    return Math.min(want, r);
  }
  /* the glucose the whole body must have each hour, before anything is switched off */
  function baseNeed(t){
    var kb = look(KB, t), brain = BRAIN_G / 24 * (1 - kb), oth = otherUptake(t);
    return { brain: brain, obligate: OBLIGATE / 24, other: oth, total: brain + OBLIGATE / 24 + oth, kb: kb };
  }
  // glucose that muscle and fat still take up on insulin; large just after a meal, gone within a few days
  function otherUptake(t){
    if(t < MEAL_H) return 0;                                           // during the meal it is counted in the meal itself
    return 1.1 * Math.exp(-(t - MEAL_H) / 22);
  }

  /* ================================================================ the whole body, solved */
  function at(st){
    st = clone(st);
    var t = clamp(st.t, 0, T_MAX), off = st.off, w = WORK[st.work] || WORK.rest, fed = t < MEAL_H && st.work === 'rest';
    var noIns = !!off.insulin, noGlg = !!off.glucagon;
    var need = baseNeed(t), kb = need.kb;

    /* 1. what the hormones say. Switching one off sets it to nothing; the other does not change. */
    var ins = noIns ? 0 : look(INS, t), glg = noGlg ? 0 : look(GLG, t);
    if(st.work !== 'rest'){ ins = noIns ? 0 : ins * 0.45; glg = noGlg ? 0 : glg * 1.5; }   // working: insulin falls, glucagon and epinephrine rise
    var epi = st.work === 'sprint' ? 9 : st.work === 'run' ? 5 : 0.5;
    var ratio = glg > 0.01 ? ins / glg : (ins > 0.01 ? 99 : 1);

    /* 2. ketone bodies. The liver needs fatty acids coming in (lipase), a way into its mitochondria (the carnitine
       shuttle) and HMG-CoA synthase. With no insulin at all nothing holds lipolysis back, so they run higher. */
    var keto = !off.lipase && !off.cpt1 && !off.hmg;
    var bhb = keto ? look(BHB, t) : 0.02;
    if(keto && noIns) bhb = Math.min(12, Math.max(bhb, fed ? 4.0 : look(BHB, t) * 1.6 + 1.5));   // the chapter: it can pass 10 mM when there is no insulin at all
    if(st.work === 'run' && keto) bhb = bhb * 1.3;
    bhb = Math.min(bhb, 12);                                           // the chapter: without insulin it can pass 10 mM, and this is where the tool stops
    var kbUse = keto ? kb : 0;                                        // no ketone bodies: the brain is back on glucose
    if(noIns && keto) kbUse = Math.max(kbUse, fed ? 0.1 : kb);

    /* 3. the glucose budget, with the brain's ketone share settled */
    var brainG = BRAIN_G / 24 * (1 - kbUse), other = noIns ? need.other * 0.1 : need.other;
    var demand = brainG + OBLIGATE / 24 + other + (st.work === 'rest' ? 0 : w.blood);

    /* 4. where it comes from */
    var gly = off.phos ? liverGlycogen(Math.min(t, MEAL_H)) : liverGlycogen(t, noGlg ? 0.25 : 1);
    var gut = fed ? MEAL_CARB / MEAL_H : 0, supplyGap = 0;
    var glycogenolysis = 0, gng = 0, canGly = !off.phos && gly > 0.05;
    if(!fed || st.work !== 'rest'){
      var want = Math.max(0, demand - gut);
      glycogenolysis = canGly ? glycoRate(t, gly, want) : 0;
      if(st.work !== 'rest' && canGly) glycogenolysis = Math.min(want, glycogenolysis + want * 0.3);  // working: the liver leans on glycogen
      if(noGlg) glycogenolysis *= 0.25;
      gng = Math.max(0, want - glycogenolysis);
      var gngCap = gngLimit(t, off, noGlg);
      if(gng > gngCap){ supplyGap = gng - gngCap; gng = gngCap; }
    }
    var kidShare = look(KID, t), gngKid = gng * kidShare, gngLiv = gng - gngKid;
    var liverOut = glycogenolysis + gngLiv;                            // glucose the liver puts into the blood

    /* 5. blood glucose. The measured curve, pulled down when the liver and kidney cannot keep up, and pushed up when
       there is no insulin to clear it. The size of the move is illustrative; its direction and its cause are not. */
    var bg = look(BG, t);
    if(fed && noIns) bg = 12.5;
    else if(noIns) bg = Math.min(26, bg + 3.5 + 8 * clamp((t - MEAL_H) / 68, 0, 1));   // nothing clears it and the liver keeps making it, so it climbs the longer that goes on
    if(demand > 0 && supplyGap > 0) bg = Math.max(1.6, bg - 2.4 * (supplyGap / demand));
    if(st.work === 'sprint') bg += 0.6;                                // epinephrine pushes the liver harder than the muscle takes up
    if(st.work === 'run' && !noGlg && canGly) bg -= 0.3;

    /* 6. fat. Whatever energy the glucose burned does not cover comes from fat, so the fat burned, the fatty acids
       released and the glycerol that reaches gluconeogenesis are all one sum. */
    /* the glucose that is really burned to CO₂ each hour (the obligate share comes back as lactate, so it costs no
       energy here), plus the muscle's own glycogen; what is left of the energy need is paid for by fat. */
    var ownGly = w.own, burnedH = brainG + other + (st.work === 'rest' ? 0 : w.blood) + ownGly;
    var fatH = st.work === 'sprint' ? 0 : Math.max(0, w.kjH - burnedH * KJ_GLUC) / KJ_FAT;
    if(fed && !noIns) fatH *= 0.25;                                    // insulin holds lipolysis back, so little fat is burned after a meal
    if(off.lipase) fatH = 0;
    else if(off.cpt1) fatH *= 0.55;                                    // the liver cannot burn it; other tissues still can
    var fatDay = fatH * 24;                                            // g of fat a day at this rate
    var ffa = look(FFA, t);
    if(off.lipase) ffa = 0.05;
    else if(noIns) ffa = Math.min(3.0, ffa + (fed ? 1.1 : 0.9));
    else if(st.work === 'run') ffa = ffa * 1.5;
    else if(st.work === 'sprint') ffa = ffa * 0.8;                     // lipolysis is not what a sprint runs on
    else if(fed) ffa = look(FFA, t);
    var glycerolGluc = fatDay / TAG_MW * 0.5 * GLUC_MW;   // a day's fat, in moles; two glycerols make one glucose                // two glycerols (3 C) make one glucose (6 C)

    /* 7. what each tissue is doing, in grams an hour. These drive the picture, so nothing can disagree with them. */
    /* ketone bodies, in grams of ketone body an hour, so every arrow in the picture is in one unit. What the liver
       sends out is what the tissues take: the brain's share, plus heart and resting muscle, which start earlier. */
    var brainKeto = keto ? BRAIN_G / 24 * kbUse * KJ_GLUC / KJ_KET : 0;
    var otherKeto = keto ? Math.min(1.2, Math.max(0, (t - 18) / 150) * 1.2) : 0;
    var ketoOut = Math.min(brainKeto + otherKeto, Math.max(0, fatH * 1.2));
    if(ketoOut < brainKeto + otherKeto){ var sc = ketoOut / Math.max(1e-6, brainKeto + otherKeto); brainKeto *= sc; otherKeto *= sc; }
    var flows = [], muscleGly = muscleGlycogen(st), lactate = (OBLIGATE / 24) + (st.work === 'sprint' ? 26 : st.work === 'run' ? 2.4 : 0);
    function add(org, fuel, dir, v, why){ if(v > 0.02) flows.push({ org: org, fuel: fuel, dir: dir, v: v, why: why || '' }); }
    if(fed && !noIns){
      add('gut', 'glucose', 'out', gut, 'the meal is taken up');
      add('liver', 'glucose', 'in', MEAL_CARB * 0.25 / MEAL_H, 'stored as glycogen and turned into fat');
      add('liver', 'fat', 'out', MEAL_CARB * 0.1 / MEAL_H, 'VLDL to the fat tissue');
      add('muscle', 'glucose', 'in', MEAL_CARB * 0.45 / MEAL_H, 'GLUT4 is at the surface');
      add('fat', 'glucose', 'in', MEAL_CARB * 0.1 / MEAL_H, 'GLUT4 is at the surface');
      add('fat', 'fat', 'in', MEAL_CARB * 0.1 / MEAL_H, 'the fat of the meal, in chylomicrons');
    } else {
      if(fed && noIns) add('gut', 'glucose', 'out', gut, 'the meal is taken up, and nothing clears it');
      add('liver', 'glucose', 'out', liverOut, canGly && glycogenolysis > 0.05 ? 'glycogen and gluconeogenesis' : 'gluconeogenesis');
      add('fat', 'fatty acid', 'out', fatH, 'lipolysis is no longer held back');
      add('liver', 'fatty acid', 'in', off.lipase || off.cpt1 ? 0 : fatH * 0.3, 'it pays for gluconeogenesis');
      add('liver', 'ketone', 'out', ketoOut, 'from the extra acetyl-CoA');
      add('muscle', 'fatty acid', 'in', fatH * (st.work === 'run' ? 0.5 : 0.4), 'resting muscle burns fat and leaves the glucose');
      add('muscle', 'amino acid', 'out', t > MEAL_H ? Math.max(0.1, 1.6 * Math.exp(-t / 400)) : 0, 'alanine and glutamine for gluconeogenesis');
      add('brain', 'glucose', 'in', brainG, 'it cannot burn fatty acids');
      add('brain', 'ketone', 'in', brainKeto, 'ketone bodies do reach it');
      add('muscle', 'ketone', 'in', otherKeto, 'heart and resting muscle take them within a day or two');
      add('blood', 'lactate', 'out', OBLIGATE / 24, 'red cells have no mitochondria');
      if(st.work !== 'rest'){
        add('muscle', 'glucose', 'in', w.blood, st.work === 'sprint' ? 'it works mostly on its own glycogen' : 'and on its own glycogen');
        add('muscle', 'lactate', 'out', st.work === 'sprint' ? 26 : 2.4, 'glycolysis outruns the mitochondria');
      }
    }

    var q = {
      t: t, work: st.work, fed: fed, label: label(st), off: off, state: st,
      ins: ins, glg: glg, ratio: ratio, epi: epi,
      bg: bg, ffa: ffa, bhb: bhb, keto: keto,
      kb: kbUse, brainGlucose: brainG, brainKetone: brainKeto, otherKetone: otherKeto, ketoOut: ketoOut,
      demand: demand, perDay: demand * 24, gut: gut, glycogenolysis: glycogenolysis, gng: gng,
      gngLiver: gngLiv, gngKidney: gngKid, liverOut: liverOut, gap: supplyGap,
      liverGly: gly, ownGly: ownGly, fatH: fatH,
      muscleGly: muscleGly, fatDay: fatDay, glycerolGluc: glycerolGluc, protein: proteinUse(brainG, glycerolGluc, fed, off),
      flows: flows, lactate: lactate
    };
    q.liverGly = clamp(q.liverGly, 0, LIVER_GLY0);
    return q;
  }
  /* how much glucose the liver and kidney can make. Gluconeogenesis is paid for by burning fatty acids (notes:
     fed-fasted-states), so cutting the liver's fatty acids off cuts what it can make. */
  function gngLimit(t, off, noGlg){
    var cap = 7.5;                                                    // g an hour: more than a healthy body ever asks of it
    if(off.cpt1) cap *= 0.45;
    if(off.lipase) cap *= 0.55;
    if(noGlg) cap *= 0.5;
    return cap;
  }
  function muscleGlycogen(st){
    if(st.work === 'sprint') return MUSCLE_GLY0 * 0.88;
    if(st.work === 'run') return MUSCLE_GLY0 * 0.35;
    return st.t < MEAL_H ? MUSCLE_GLY0 : MUSCLE_GLY0 * (0.85 - 0.12 * Math.min(1, st.t / 200));
  }
  /* Protein is read as a level, not a number: how much of the new glucose cannot come from glycerol.
     (The notes give the arithmetic for a saving; see Test yourself.) */
  function proteinUse(brainG, glycerolGluc, fed, off){
    if(fed) return { level: 0, name: 'none, it is being built' };
    var net = Math.max(0, brainG * 24 - glycerolGluc);
    var lvl = net > 95 ? 3 : net > 55 ? 2 : net > 20 ? 1 : 0.5;
    return { level: lvl, net: net, name: lvl >= 3 ? 'high' : lvl >= 2 ? 'moderate' : lvl >= 1 ? 'low' : 'very low' };
  }

  function label(st){
    var w = st.work;
    if(w === 'sprint') return 'A sprint';
    if(w === 'run') return 'A long run';
    var t = st.t;
    if(t < MEAL_H) return 'After a meal';
    if(t < 20) return 'Overnight';
    if(t < 48) return 'A day without food';
    if(t < 168) return 'Days without food';
    return 'Weeks without food';
  }
  function timeWords(t){
    if(t < 1) return 'just after the meal';
    if(t < MEAL_H) return M.fixed(t, 0) + ' h after the meal';
    if(t < 48) return M.fixed(t, 0) + ' h without food';
    var d = t / 24;
    return (d < 10 ? M.fixed(d, 1) : M.fixed(d, 0)) + ' days without food';
  }

  /* ---- the cause line: the chain for this setting, in the colors of the picture */
  function chain(st){
    var q = at(st), out = [], o = st.off, hi = q.ratio > 1.2;
    out.push({ t: o.insulin ? 'no insulin at all' : o.glucagon ? 'no glucagon at all' : hi ? 'insulin high' : 'insulin low, glucagon up', role: o.insulin || !hi ? 'glg' : 'ins' });
    if(q.fed && !o.insulin){ out.push({ t: 'everything stores', role: 'gluc' }); out.push({ t: 'liver fills glycogen', role: 'liver' }); return out; }
    if(o.insulin){ out.push({ t: 'nothing takes glucose up', role: 'gluc' }); out.push({ t: 'lipolysis unchecked', role: 'ffa' }); out.push({ t: q.keto ? 'ketone bodies climb' : 'no ketone bodies', role: 'keto' }); return out; }
    if(st.work === 'sprint'){ out.push({ t: 'muscle burns its own glycogen', role: 'gluc' }); out.push({ t: 'lactate out', role: 'lac' }); out.push({ t: 'liver takes it back', role: 'liver' }); return out; }
    if(st.work === 'run'){ out.push({ t: 'fat and muscle glycogen', role: 'ffa' }); out.push({ t: 'liver keeps glucose up', role: 'liver' }); out.push({ t: 'muscle takes blood glucose', role: 'gluc' }); return out; }
    if(o.phos) out.push({ t: 'glycogen locked in', role: 'liver' });
    else if(q.liverGly < 1) out.push({ t: 'glycogen gone', role: 'liver' });
    else out.push({ t: 'liver glycogen ' + M.fixed(q.liverGly, 0) + ' g', role: 'liver' });
    out.push({ t: 'gluconeogenesis ' + M.fixed(q.gng * 24, 0) + ' g/day', role: 'liver' });
    if(o.lipase) out.push({ t: 'no fatty acids out', role: 'ffa' });
    else out.push({ t: 'fat out ' + M.fixed(q.fatDay, 0) + ' g/day', role: 'ffa' });
    if(q.keto && q.kb > 0.02) out.push({ t: 'brain ' + Math.round(q.kb * 100) + '% on ketone bodies', role: 'keto' });
    else if(!q.keto) out.push({ t: 'no ketone bodies', role: 'keto' });
    else out.push({ t: 'brain on glucose', role: 'gluc' });
    return out;
  }

  /* ================================================================ Test yourself */
  var TYPES = [
    { value: 'state', label: 'Read the body' },
    { value: 'organ', label: 'Which organ, which fuel' },
    { value: 'switch', label: 'Switch one thing off' },
    { value: 'budget', label: 'Work the numbers' },
    { value: 'enzyme', label: 'The phosphate rule' },
    { value: 'make', label: 'Set up the body' }
  ];
  function pick(r, list){ return list[r.int(0, list.length - 1)]; }
  function opts(r, list){ return M.shuffle(r, list.slice()); }
  function fmt(v){ return M.fixed(v, Math.abs(v) < 10 ? 1 : 0); }
  function mM(v){ return M.fixed(v, v < 1 ? 2 : 1) + ' mM'; }

  function generate(r, type){
    var list = TYPES.map(function(x){ return x.value; });
    return problem(r, type || list[r.int(0, list.length - 1)]);
  }
  function problem(r, type){
    var p = type === 'state' ? pState(r) : type === 'organ' ? pOrgan(r) : type === 'switch' ? pSwitch(r)
      : type === 'budget' ? pBudget(r) : type === 'enzyme' ? pEnzyme(r) : pMake(r);
    p.type = type; p.topic = p.topic || 'fed-fasted-states';
    // a named slip that falls within the tolerance of the right answer would be marked right; drop it
    if(p.slips && p.tol) p.slips = p.slips.filter(function(x, i, all){
      if(Math.abs(x.value - p.key) <= p.tol + 1e-9) return false;      // it would be marked right
      for(var j = 0; j < i; j++) if(Math.abs(x.value - all[j].value) <= p.tol) return false;   // two slips a student cannot tell apart
      return true;
    });
    return p;
  }

  /* 1. Read the body: the readings of one state, name it */
  function pState(r){
    var s = pick(r, STATES), st = fromState(s.id), q = at(st);
    var rows = [['Blood glucose', mM(q.bg)], ['Free fatty acids', mM(q.ffa)], ['β-Hydroxybutyrate', mM(q.bhb)]];
    rows.push(['Insulin : glucagon', q.ratio > 2 ? 'high' : q.ratio > 0.6 ? 'middling' : 'low']);
    if(r.int(0, 1)) rows.push(['Liver glycogen', M.fixed(q.liverGly, 0) + ' g of 100']);
    else rows.push(['Brain fuel', q.kb > 0.02 ? Math.round(q.kb * 100) + '% from ketone bodies' : 'all glucose']);
    if(r.int(0, 1)) rows.push(['Resting muscle burns', q.fed ? 'glucose' : 'fatty acids']);
    rows.push(['Lactate from muscle', q.lactate > 10 ? 'pouring out' : q.lactate > 2.5 ? 'some' : 'very little']);
    return { ask: 'state', text: 'These readings were taken from one person. Which of these is the body in?',
      todo: 'Read the readings and pick the state.', rows: rows, state: st, practice: '5', level: 'analyze', diff: 2, topic: 'fed-fasted-states',
      options: opts(r, STATES.map(function(x){ return { key: x.id, t: x.label }; })), answer: s.id,
      hints: ['Start with the two that move most: ketone bodies and free fatty acids. Both climb the longer the fast lasts.',
        q.lactate > 10 ? 'Lactate pouring out of muscle means glycolysis is outrunning the mitochondria, which happens at full power.' : 'Liver glycogen carries most of the blood\u2019s glucose through the first day and is about a third full at the end of it, so a store well under half says more than a day has passed.'],
      solution: stateWhy(s, q) };
  }
  function stateWhy(s, q){
    var out = ['The readings fit ' + s.say + '.'];
    if(s.id === 'meal') out.push('Blood glucose is up at ' + mM(q.bg) + ', insulin is high, fatty acids are low and no ketone bodies have been made. Every tissue is storing.');
    else if(s.id === 'night') out.push('Glucose is back to ' + mM(q.bg) + ' with liver glycogen half gone, fatty acids are rising, and ketone bodies are still near nothing: it takes days for them to rise.');
    else if(s.id === 'day3') out.push('Only ' + M.fixed(q.liverGly, 0) + ' g of liver glycogen are left and it is giving out almost nothing, so nearly all of the glucose is made new. β-Hydroxybutyrate is ' + mM(q.bhb) + ' and the brain has started on it.');
    else if(s.id === 'week3') out.push('Ketone bodies are at ' + mM(q.bhb) + ' and give the brain ' + Math.round(q.kb * 100) + '% of its energy, which is what spares protein.');
    else if(s.id === 'sprint') out.push('Lactate is pouring out of muscle: at full power glycolysis makes pyruvate faster than the mitochondria can burn it. Fatty acids are no help in seconds.');
    else out.push('Fatty acids are high and muscle is taking blood glucose as well as its own glycogen, which is what a long run runs on.');
    return out;
  }

  /* 2. Which organ, which fuel: the course's tissue table, and the slips it warns about */
  var ORGAN_Q = [
    { q: 'After a night without food, what does resting muscle mainly burn?', a: 'ffa', o: [['ffa', 'Fatty acids'], ['gluc', 'Blood glucose'], ['keto', 'Ketone bodies'], ['own', 'Its own glycogen, sent out as glucose']],
      w: 'Resting muscle burns fatty acids and leaves the glucose for the brain. That is the point of releasing fatty acids at all.', topic: 'tissue-metabolism' },
    { q: 'Muscle is full of glycogen. How much of it can reach the blood as glucose?', a: 'none', o: [['none', 'None of it'], ['half', 'About half'], ['all', 'All of it, through glucagon'], ['epi', 'All of it, through epinephrine']],
      w: 'Muscle has no glucose 6-phosphatase, so its glycogen only ever fuels the muscle itself. What does leave is lactate.', topic: 'tissue-metabolism' },
    { q: 'The liver makes ketone bodies in a long fast. How much of them does it burn itself?', a: 'none', o: [['none', 'None: it sends them all away'], ['most', 'Most of them'], ['half', 'About half'], ['all', 'All of them, once the fast is long enough']],
      w: 'The liver lacks the CoA transferase that other tissues use on acetoacetate, so it makes ketone bodies for others and keeps none.', topic: 'ketone-bodies' },
    { q: 'Which organ can send glucose into the blood?', a: 'liver', o: [['liver', 'The liver (and the kidney in a long fast)'], ['muscle', 'Muscle'], ['brain', 'The brain'], ['fat', 'Fat tissue']],
      w: 'Only tissues with glucose 6-phosphatase can let free glucose out: liver, and the kidney as a fast goes on.', topic: 'tissue-metabolism' },
    { q: 'Why can the brain not simply burn fatty acids in a fast?', a: 'cross', o: [['cross', 'Fatty acids are carried bound to albumin and hardly get in'], ['enz', 'It has no mitochondria'], ['atp', 'Fatty acids give too little ATP'], ['ox', 'It has no oxygen to spare']],
      w: 'Fatty acids travel bound to albumin and hardly cross into the brain. Ketone bodies dissolve in blood and do get in, which is why the liver makes them.', topic: 'ketone-bodies' },
    { q: 'Where does the glycerol of a fat drop go when fat is broken down?', a: 'liver', o: [['liver', 'To the liver, into gluconeogenesis'], ['muscle', 'To muscle, to be burned'], ['keto', 'Into ketone bodies'], ['stay', 'Nowhere: it stays in the fat cell']],
      w: 'Glycerol enters gluconeogenesis directly. It is the one part of a triacylglycerol that can become glucose.', topic: 'fed-fasted-states' },
    { q: 'Which of these gives a net gain of glucose in a long fast?', a: 'gly', o: [['gly', 'Glycerol from fat'], ['even', 'A fatty acid with 16 carbons'], ['acoa', 'Acetyl-CoA'], ['keto', 'Ketone bodies']],
      w: 'A fatty acid with an even number of carbons gives only acetyl-CoA, and its two carbons leave as CO₂ before oxaloacetate comes back. Glycerol enters gluconeogenesis as it is.', topic: 'fed-fasted-states' },
    { q: 'A sprint lasts half a minute. Where does most of its ATP come from?', a: 'own', o: [['own', 'Phosphocreatine and the muscle\u2019s own glycogen'], ['ffa', 'Fatty acids from fat tissue'], ['liver', 'Glucose sent by the liver'], ['keto', 'Ketone bodies']],
      w: 'Fat cannot be mobilized and burned in seconds. The fiber uses phosphocreatine and its own glycogen, and lactate is the end product.', topic: 'tissue-metabolism' },
    { q: 'Where does the lactate that muscle gives out in a sprint go?', a: 'liver', o: [['liver', 'To the liver, which makes glucose from it'], ['kid', 'Out in the urine'], ['brain', 'To the brain, which burns it instead of glucose'], ['fat', 'To fat tissue, to be stored']],
      w: 'The liver takes lactate up and makes glucose from it, which goes back to the muscle. Nothing is burned on the way, so no new carbon is made.', topic: 'tissue-metabolism' },
    { q: 'Which tissue holds by far the most energy, and least of it as glucose?', a: 'fat', o: [['fat', 'Fat tissue'], ['liver', 'The liver'], ['muscle', 'Muscle'], ['blood', 'The blood']],
      w: 'A lean adult holds 10 to 15 kg of fat at 38 kJ a gram, against about 100 g of liver glycogen and a few grams of glucose in the blood. Almost none of the fat can become glucose.', topic: 'tissue-metabolism' },
    { q: 'After weeks without food, which fuel gives the brain most of its energy?', a: 'keto', o: [['keto', 'Ketone bodies'], ['gluc', 'Glucose'], ['ffa', 'Fatty acids'], ['aa', 'Amino acids']],
      w: 'Ketone bodies become the brain\u2019s main fuel, which is what lets the body break down far less protein.', topic: 'ketone-bodies' },
    { q: 'Red blood cells take glucose up all day. What do they give back?', a: 'lac', o: [['lac', 'Lactate'], ['co2', 'CO₂ and water'], ['keto', 'Ketone bodies'], ['none', 'Nothing: they burn it all']],
      w: 'Red cells have no mitochondria, so their glucose can only become lactate. The liver makes it into glucose again, so that carbon is borrowed, not lost.', topic: 'tissue-metabolism' },
    { q: 'In the first hours after a meal, what is the liver doing with the glucose arriving from the gut?', a: 'store', o: [['store', 'Taking it up, filling glycogen and turning some into fat'], ['out', 'Sending glucose out into the blood'], ['keto', 'Making ketone bodies from it'], ['none', 'Nothing: it waits for glucagon']],
      w: 'Insulin is high, so the liver takes glucose up with glucokinase, fills its glycogen and sends the rest out as fat in VLDL.', topic: 'fed-fasted-states' },
    { q: 'Fat tissue is heavy and uses very little energy itself. Why?', a: 'drop', o: [['drop', 'Most of each cell is one drop of stored fat, with few enzymes'], ['blood', 'Almost no blood reaches it'], ['mito', 'Its cells have no mitochondria'], ['cold', 'It is colder than the rest of the body']],
      w: 'A fat cell is mostly one drop of triacylglycerol. It holds the largest reserve in the body and spends almost nothing keeping it.', topic: 'tissue-metabolism' },
    { q: 'Which signal tells the liver, within seconds, that this fiber of muscle is working?', a: 'none', o: [['none', 'None: that signal is calcium and AMP, and it stays inside the muscle'], ['glg', 'Glucagon'], ['ins', 'Insulin'], ['lep', 'Leptin']],
      w: 'Calcium and AMP answer inside the working fiber itself. Glucagon hardly touches skeletal muscle at all; epinephrine is the hormone that reaches it.', topic: 'glycogen-regulation' },
    { q: 'The heart works without a pause. What does it burn first?', a: 'ffa', o: [['ffa', 'Fatty acids, with lactate and ketone bodies as well'], ['gluc', 'Glucose alone'], ['own', 'Its own glycogen'], ['aa', 'Amino acids']],
      w: 'The heart runs on fatty acids most of the time, and happily takes lactate and ketone bodies too. It uses oxygen for almost all of its ATP.', topic: 'tissue-metabolism' }
  ];
  function pOrgan(r){
    var it = pick(r, ORGAN_Q);
    return { ask: 'organ', text: it.q, todo: 'Pick the answer.', options: opts(r, it.o.map(function(x){ return { key: x[0], t: x[1] }; })), answer: it.a,
      practice: '1', level: 'recall', diff: 1, topic: it.topic,
      hints: ['Ask what the tissue has and what it lacks: the enzymes, the transporters, the mitochondria.', 'The blood carries fuels between organs. Each one takes what it can use and gives out what others need.'],
      solution: [it.w] };
  }

  /* 3. Switch one thing off, and predict */
  function pSwitch(r){
    var sw = pick(r, SWITCH), base = pick(r, STATES.filter(function(s){ return sw.id === 'insulin' ? true : s.work === 'rest'; }));
    var a = fromState(base.id), b = clone(a); b.off[sw.id] = true;
    var A = at(a), B = at(b);
    var asks = [
      { k: 'bg', q: 'What happens to blood glucose?', A: A.bg, B: B.bg, o: [['up', 'It rises'], ['down', 'It falls'], ['same', 'It hardly changes']], unit: ' mM' },
      { k: 'bhb', q: 'What happens to the ketone bodies in the blood?', A: A.bhb, B: B.bhb, o: [['up', 'They rise'], ['down', 'They fall'], ['same', 'They hardly change'], ['stop', 'They stop being made altogether']], unit: ' mM' },
      { k: 'ffa', q: 'What happens to the free fatty acids in the blood?', A: A.ffa, B: B.ffa, o: [['up', 'They rise'], ['down', 'They fall'], ['same', 'They hardly change']], unit: ' mM' },
      { k: 'liverOut', q: 'What happens to the glucose the liver gives out?', A: A.liverOut, B: B.liverOut, o: [['up', 'It rises'], ['down', 'It falls'], ['same', 'It hardly changes'], ['stop', 'It stops']], unit: ' g/h' },
      { k: 'liverGly', q: 'What happens to the glycogen left in the liver?', A: A.liverGly, B: B.liverGly, o: [['up', 'More of it is left'], ['down', 'Less of it is left'], ['same', 'It hardly changes']], unit: ' g' }
    ].filter(function(x){ return Math.abs(x.A) > 0.02 || Math.abs(x.B) > 0.02; });
    var use = pick(r, asks), key = way(use.A, use.B, use.k === 'bhb' ? B.bhb < 0.05 : use.k === 'liverOut' ? B.liverOut < 0.05 : false, use.k);
    if(key === 'same' && r.int(0, 3) === 0) return pSwitch(r);          // a question where nothing happens is worth asking, but rarely
    return { ask: use.k, text: 'A body is ' + base.say + '. ' + sw.name + ' is switched off. ' + use.q,
      todo: 'Pick what happens.', state: a, after: b, sw: sw.id, base: base.id,
      practice: '6', level: 'analyze', diff: 3, topic: sw.kind === 'hormone' ? 'hormonal-control' : sw.id === 'phos' ? 'glycogen-regulation' : sw.id === 'hmg' ? 'ketone-bodies' : 'fed-fasted-states',
      options: opts(r, use.o.map(function(x){ return { key: x[0], t: x[1] }; })), answer: key,
      before: { bg: A.bg, bhb: A.bhb, ffa: A.ffa, liverOut: A.liverOut, liverGly: A.liverGly },
      afterVals: { bg: B.bg, bhb: B.bhb, ffa: B.ffa, liverOut: B.liverOut, liverGly: B.liverGly },
      value: fmt(use.A) + use.unit + ' → ' + fmt(use.B) + use.unit,
      hints: [swHint(sw.id), 'Follow it along: what reaches the liver, what the liver can do with it, and what the brain is left to burn.'],
      solution: [sw.off + '.', swWhy(sw.id, A, B, base), 'So it goes from ' + fmt(use.A) + use.unit + ' to ' + fmt(use.B) + use.unit + '.'] };
  }
  function way(a, b, stopped, k){
    if(stopped) return 'stop';
    var d = Math.abs(a) < 0.001 ? (b > 0.001 ? 9 : 1) : b / a;
    if(d > 1.12) return 'up';
    if(d < 0.89) return 'down';
    return 'same';
  }
  function swHint(id){
    return id === 'insulin' ? 'Insulin is the signal that fuel is coming in. With none at all, nothing takes glucose up and nothing holds lipolysis back.'
      : id === 'glucagon' ? 'Glucagon\u2019s main target is the liver: break glycogen down, and make new glucose.'
      : id === 'phos' ? 'Phosphorylase is the only way into the glycogen store. Gluconeogenesis is a separate path.'
      : id === 'lipase' ? 'The lipase in fat tissue is what lets fatty acids out. Everything downstream of them stops too.'
      : id === 'cpt1' ? 'The carnitine shuttle brings fatty acids into the mitochondria. Gluconeogenesis is paid for by burning them.'
      : 'HMG-CoA synthase is the controlled step of ketogenesis. Nothing before it changes.';
  }
  function swWhy(id, A, B, base){
    if(id === 'insulin') return 'With no insulin at all, muscle and fat cannot take glucose up and lipolysis runs unchecked: glucose piles up in the blood, fatty acids pour out, and the liver turns them into ketone bodies with nothing to stop it.';
    if(id === 'glucagon') return 'Without glucagon the liver is not told to break glycogen down or to make new glucose, so less glucose reaches the blood and more glycogen is left in the liver.';
    if(id === 'phos') return 'With phosphorylase out, the glycogen stays in the liver whatever the hormones say, and every gram of glucose has to be made new instead.';
    if(id === 'lipase') return 'With no fatty acids leaving the fat cells there is nothing for muscle and liver to burn, no ketone bodies can be made, and the glucose has to cover the energy by itself.';
    if(id === 'cpt1') return 'The liver can no longer burn fatty acids, so it makes no ketone bodies and has less to pay gluconeogenesis with.';
    return 'The steps before HMG-CoA synthase are untouched, so fatty acids still come out and are still broken down; only the ketone bodies are missing, and the brain is left on glucose.';
  }

  /* 4. Work the numbers: the chapter's worked problems, generated */
  function pBudget(r){
    var kind = pick(r, ['spare', 'glycerol', 'rq', 'av', 'store', 'brain']);
    if(kind === 'spare'){
      var pct = pick(r, [40, 45, 50, 55, 60, 65, 70]), need = pick(r, [110, 115, 120, 125, 130]), saved = pct / 100 * need, prot = saved / PROT_GLUC;
      return { ask: 'spare', text: 'A brain needs the energy of ' + need + ' g of glucose a day. After some weeks without food, ' + pct + '% of that comes from ketone bodies. If 1 g of protein gives ' + PROT_GLUC + ' g of glucose, how much protein does this save each day?',
        todo: 'Type the grams of protein saved a day.', key: prot, tol: Math.max(2, prot * 0.03), practice: '4', level: 'apply', diff: 2, topic: 'ketone-bodies',
        slips: [{ value: saved, why: 'That is the glucose saved. The question asks for the protein it would have taken to make it.' }, { value: saved * PROT_GLUC, why: 'You multiplied by 0.6. Each gram of protein gives only 0.6 g of glucose, so divide.' }],
        hints: ['First find the glucose that is no longer needed: ' + pct + '% of ' + need + ' g.', M.fixed(saved, 0) + ' g of glucose, and each gram of protein gives ' + PROT_GLUC + ' g of it.'],
        solution: [pct + '% × ' + need + ' = ' + M.fixed(saved, 0) + ' g of glucose a day is no longer needed.', M.fixed(saved, 0) + ' / ' + PROT_GLUC + ' = ' + M.fixed(prot, 0) + ' g of protein a day.', 'A lean adult holds around 6 kg of protein in muscle, and all of it is doing a job. A saving like this is the difference between weeks and months.'] };
    }
    if(kind === 'glycerol'){
      var fat = pick(r, [110, 130, 150, 170, 200]), mol = fat / TAG_MW, g = mol * 0.5 * GLUC_MW;
      return { ask: 'glycerol', text: 'A person burns ' + fat + ' g of fat in a day. Take a triacylglycerol of ' + TAG_MW + ' g/mol. How much glucose can be made from its glycerol?',
        todo: 'Type the grams of glucose.', key: g, tol: Math.max(0.6, g * 0.05), practice: '4', level: 'apply', diff: 2, topic: 'fed-fasted-states',
        slips: [{ value: mol * GLUC_MW, why: 'Each glycerol has 3 carbons and glucose has 6, so two glycerols make one glucose. Halve it.' },
          { value: fat * 0.1, why: 'Work it through in moles: grams over 860 g/mol, then two glycerols to a glucose, then times 180.' }]
          .filter(function(x){ return Math.abs(x.value - g) > Math.max(0.6, g * 0.05) + 0.001; }),
        hints: ['One triacylglycerol gives one glycerol, so start with the moles of fat.', M.fixed(mol, 3) + ' mol of glycerol, and two glycerols (3 carbons each) make one glucose (6 carbons).'],
        solution: [fat + ' / ' + TAG_MW + ' = ' + M.fixed(mol, 3) + ' mol of fat, and the same number of moles of glycerol.', M.fixed(mol, 3) + ' / 2 = ' + M.fixed(mol / 2, 3) + ' mol of glucose; × 180 = ' + M.fixed(g, 0) + ' g.', 'Useful, but far below the 120 g the brain needs. Fat feeds the brain through ketone bodies, not through glucose.'] };
    }
    if(kind === 'rq'){
      var o2 = pick(r, [2.00, 2.20, 2.40, 2.50, 2.80, 3.00]), share = pick(r, [0.3, 0.4, 0.5, 0.6, 0.7]), rq = 0.70 + 0.30 * share, co2 = Math.round(o2 * rq * 100) / 100;
      var sh = (co2 / o2 - 0.70) / 0.30;
      return { ask: 'rq', text: 'A cyclist uses ' + M.fixed(o2, 2) + ' L of O₂ a minute and makes ' + M.fixed(co2, 2) + ' L of CO₂. Leaving protein out, what share of the oxygen is going to carbohydrate?',
        todo: 'Type the share as a percentage.', key: sh * 100, tol: 4, practice: '4', level: 'analyze', diff: 3, topic: 'tissue-metabolism',
        slips: [{ value: co2 / o2 * 100, why: 'That is the respiratory quotient itself, as a percentage. Place it between 0.70 for fat and 1.00 for carbohydrate.' }, { value: (1 - sh) * 100, why: 'That is the share going to fat. The question asks for carbohydrate.' }],
        hints: ['The respiratory quotient is CO₂ made over O₂ used: 1.00 for carbohydrate, about 0.70 for fat.', 'RQ = ' + M.fixed(co2 / o2, 2) + '. Now place it between 0.70 and 1.00.'],
        solution: ['RQ = ' + M.fixed(co2, 2) + ' / ' + M.fixed(o2, 2) + ' = ' + M.fixed(co2 / o2, 2) + '.', '(' + M.fixed(co2 / o2, 2) + ' − 0.70) / (1.00 − 0.70) = ' + M.fixed(sh, 2) + ', so ' + Math.round(sh * 100) + '% of the oxygen goes to carbohydrate and ' + Math.round((1 - sh) * 100) + '% to fat.', 'Check: ' + M.fixed(sh, 2) + ' × 1.00 + ' + M.fixed(1 - sh, 2) + ' × 0.70 = ' + M.fixed(sh + (1 - sh) * 0.7, 2) + '.'] };
    }
    if(kind === 'av'){
      var flow = pick(r, [0.20, 0.25, 0.30, 0.40]), fuels = [
        { n: 'free fatty acids', a: pick(r, [0.60, 0.72, 0.80]), d: pick(r, [0.12, 0.16, 0.20]), o2: 23 },
        { n: 'glucose', a: 5.0, d: pick(r, [0.08, 0.10, 0.14]), o2: 6 },
        { n: 'lactate', a: 1.0, d: pick(r, [0.14, 0.20, 0.26]), o2: 3 }
      ];
      var best = fuels.map(function(f){ return { f: f, o2: f.d * flow * f.o2 }; }).sort(function(x, y){ return y.o2 - x.o2; });
      if(best[0].o2 < best[1].o2 * 1.35) return pBudget(r);             // only ask where one fuel clearly wins
      var rows = fuels.map(function(f){ return [f.n[0].toUpperCase() + f.n.slice(1), M.fixed(f.a, 2) + ' mM in, ' + M.fixed(f.a - f.d, 2) + ' mM out']; });
      return { ask: 'av', text: 'Blood flows through a heart muscle at ' + M.fixed(flow, 2) + ' L a minute. Which fuel is giving it the most energy?',
        todo: 'Pick the fuel.', rows: rows, options: opts(r, fuels.map(function(f){ return { key: f.n, t: f.n[0].toUpperCase() + f.n.slice(1) }; })), answer: best[0].f.n,
        practice: '5', level: 'analyze', diff: 3, topic: 'tissue-metabolism',
        hints: ['Take the difference between going in and coming out, then multiply by the flow. That is what the organ took up.', 'Do not compare the amounts. A 16-carbon fatty acid needs 23 O₂, glucose 6 and lactate 3, and oxygen is the fair measure of energy.'],
        solution: fuels.map(function(f){ return f.n[0].toUpperCase() + f.n.slice(1) + ': ' + M.fixed(f.d, 2) + ' mM × ' + M.fixed(flow, 2) + ' = ' + M.fixed(f.d * flow, 3) + ' mmol/min, × ' + f.o2 + ' O₂ = ' + M.fixed(f.d * flow * f.o2, 2) + ' mmol O₂/min.'; })
          .concat([best[0].f.n[0].toUpperCase() + best[0].f.n.slice(1) + ' needs the most oxygen, so it supplies the most energy, whichever had the largest difference in the blood.']) };
    }
    if(kind === 'store'){
      var gly = pick(r, [80, 90, 100, 110]), use = pick(r, [4, 5, 6]), hours = gly / use;
      return { ask: 'store', text: 'A liver holds ' + gly + ' g of glycogen. Glycogenolysis gives out ' + use + ' g of glucose an hour. If nothing else supplied any glucose, how long would the store last?',
        todo: 'Type the answer in hours.', key: hours, tol: 0.8, practice: '4', level: 'apply', diff: 2, topic: 'glycogen-regulation',
        slips: [{ value: hours / 24, why: 'That is in days. The question asks for hours.' }, { value: gly * use, why: 'Divide the store by the rate, do not multiply.' }],
        hints: ['Grams divided by grams an hour.', gly + ' / ' + use + ' = ?'],
        solution: [gly + ' / ' + use + ' = ' + M.fixed(hours, 1) + ' hours, which is about ' + M.fixed(hours / 24, 1) + ' of a day.', 'A real liver lasts longer than that sum says, because gluconeogenesis takes most of the work from the start: Rothman and colleagues measured 64% of the glucose made new over the first 22 hours. The store carries the blood for about a day, and the last grams go over the next few days.'] };
    }
    var kb = pick(r, [0.25, 0.4, 0.5, 0.6, 0.7]), tot = 120, gl = tot * (1 - kb);
    return { ask: 'brain', text: 'A brain needs the energy of ' + tot + ' g of glucose a day. Ketone bodies are covering ' + Math.round(kb * 100) + '% of that. Red cells and the other tissues without mitochondria take ' + OBLIGATE + ' g of glucose a day and give it all back as lactate. How much glucose must be made new each day?',
      todo: 'Type the grams of new glucose a day.', key: gl, tol: Math.max(3, gl * 0.04), practice: '4', level: 'analyze', diff: 3, topic: 'fed-fasted-states',
      slips: [{ value: gl + OBLIGATE, why: 'The ' + OBLIGATE + ' g comes back as lactate, which the liver turns into glucose again. It is borrowed, not lost.' }, { value: tot * kb, why: 'That is the share the ketone bodies cover. The question asks for the glucose that is still needed.' }],
      hints: ['Only glucose that is burned all the way to CO₂ has to be replaced.', 'Red cells return their carbon as lactate, so the liver can make it into glucose again. The brain\u2019s glucose does not come back.'],
      solution: ['The brain still burns ' + Math.round((1 - kb) * 100) + '% of ' + tot + ' = ' + M.fixed(gl, 0) + ' g of glucose a day, and burns it all the way.', 'The ' + OBLIGATE + ' g that the red cells take comes back as lactate, so it is made into glucose again and costs no new carbon.', 'So ' + M.fixed(gl, 0) + ' g of new carbon a day. The liver and kidney hand out more than that, because they also keep remaking the ' + OBLIGATE + ' g: Owen and colleagues measured about 86 g a day leaving them at 5 to 6 weeks, 45% of it from the kidney.'] };
  }

  /* 5. The phosphate rule (notes: hormonal-control, glycogen-regulation) */
  var ENZ = [
    { id: 'phos', name: 'glycogen phosphorylase', where: 'liver', job: 'release', w: 'Phosphorylase releases fuel, so phosphate switches it on.' },
    { id: 'syn', name: 'glycogen synthase', where: 'liver', job: 'store', w: 'Synthase stores fuel, so phosphate switches it off.' },
    { id: 'acc', name: 'acetyl-CoA carboxylase', where: 'liver', job: 'store', w: 'The carboxylase stores fuel (it starts fatty acid synthesis), so phosphate switches it off. Malonyl-CoA falls and the carnitine shuttle opens.' },
    { id: 'hsl', name: 'the lipase of fat tissue', where: 'fat', job: 'release', w: 'The lipase releases fuel, so phosphate switches it on.' },
    { id: 'pk', name: 'pyruvate kinase', where: 'liver', job: 'store', w: 'Pyruvate kinase in the liver sends glucose carbon on toward fat, so it counts as storing: phosphate switches it off.' },
    { id: 'pfk2', name: 'PFK-2', where: 'liver', job: 'store', w: 'With phosphate, PFK-2 in the liver lowers fructose 2,6-bisphosphate: glycolysis slows and gluconeogenesis speeds up.' }
  ];
  function pEnzyme(r){
    var e = pick(r, ENZ), low = r.int(0, 1) === 1;                     // low insulin-to-glucagon ratio, or high
    var sit = low ? pick(r, ['A person has not eaten since yesterday.', 'A person skips breakfast and lunch.', 'A dog barks and epinephrine reaches the liver.'])
      : pick(r, ['A person has just eaten a large meal.', 'Insulin has been high for an hour after a meal.']);
    var phos = low, on = phos === (e.job === 'release');
    var kind = r.int(0, 1);
    if(kind === 0){
      return { ask: 'phos', text: sit + ' Does ' + e.name + ' in the ' + e.where + ' gain or lose its phosphate?',
        todo: 'Pick one.', options: opts(r, [{ key: 'gain', t: 'It gains phosphate' }, { key: 'lose', t: 'It loses phosphate' }]), answer: phos ? 'gain' : 'lose',
        practice: '2', level: 'apply', diff: 2, topic: 'hormonal-control',
        hints: ['Glucagon and epinephrine work through PKA, so low glucose means more phosphate on the enzymes. Insulin favors the phosphatase.', low ? 'Insulin is low and glucagon is up here.' : 'Insulin is high here.'],
        solution: [low ? 'Insulin is low and glucagon is up, so cAMP and PKA are up: more phosphate.' : 'Insulin is high, so protein phosphatase 1 takes phosphates off.',
          'Whether the enzyme is then on or off depends on what it does: ' + e.w] };
    }
    return { ask: 'onoff', text: sit + ' Is ' + e.name + ' in the ' + e.where + ' switched on or off?',
      todo: 'Pick one.', options: opts(r, [{ key: 'on', t: 'On' }, { key: 'off', t: 'Off' }]), answer: on ? 'on' : 'off',
      practice: '2', level: 'apply', diff: 2, topic: 'hormonal-control',
      hints: ['Two steps: first the phosphate, then what the enzyme does. Never treat "phosphorylated" as "active".', 'Ask whether this enzyme stores fuel or releases it.'],
      solution: [(low ? 'Insulin is low, so PKA is up and the enzyme gains phosphate.' : 'Insulin is high, so the phosphatase takes the phosphate off.'), e.w,
        'So here it is ' + (on ? 'on' : 'off') + '.'] };
  }

  /* 6. Set up the body: the student works the real controls and the model judges the result */
  var GOALS = [
    { id: 'ketobrain', text: 'Make the brain take at least half of its energy from ketone bodies.',
      why: 'It takes days. The liver only turns fatty acids into ketone bodies once insulin is low and fat is pouring out, and the level has to climb before the brain takes much of it.',
      ok: function(q){ return q.kb >= 0.5; } },
    { id: 'nostore', text: 'Empty the liver\u2019s glycogen while the body is resting.',
      why: 'The store carries the first day and is about a third full at the end of it; the last grams go over the days after that. So leave the meal well behind \u2014 days, not one \u2014 and phosphorylase runs it down to nothing.',
      ok: function(q){ return q.liverGly < 5 && q.work === 'rest'; } },
    { id: 'fullstore', text: 'Keep the liver\u2019s glycogen almost full a day after the last meal.',
      why: 'Either the liver is not told to break it down, or the enzyme that breaks it down is out. Both leave the glycogen where it is.',
      ok: function(q){ return q.t > 20 && q.liverGly > 70; } },
    { id: 'noketo', text: 'Make the body go three days without food and still make no ketone bodies.',
      why: 'Three steps have to be there: fatty acids out of the fat cell, into the liver mitochondria, and through HMG-CoA synthase. Take any one away and there are none.',
      ok: function(q){ return q.t >= 60 && q.bhb < 0.1; } },
    { id: 'highboth', text: 'Make blood glucose and ketone bodies both run high at the same time.',
      why: 'That takes no insulin at all: nothing clears the glucose, whether it comes from the gut or from the liver, and nothing holds lipolysis back, so both climb together. The ketone bodies need a few hours to rise, so leave the meal behind or let one arrive with the insulin already off.',
      ok: function(q){ return q.bg > 9 && q.bhb > 2; } },
    { id: 'lactate', text: 'Make muscle pour lactate into the blood.',
      why: 'At full power glycolysis makes pyruvate faster than the mitochondria can burn it, and the muscle has no glucose 6-phosphatase, so what leaves is lactate.',
      ok: function(q){ return q.lactate > 10; } },
    { id: 'drop', text: 'Make blood glucose fall below 3.5 mM while the liver still holds its glycogen.',
      why: 'Lock the store (take phosphorylase or glucagon away) and wait: gluconeogenesis alone cannot keep up, so glucose falls with the glycogen still in place.',
      ok: function(q){ return q.bg < 3.5 && q.liverGly > 50; } }
  ];
  function goalOf(id){ return GOALS.filter(function(g){ return g.id === id; })[0]; }
  function pMake(r){
    var g = pick(r, GOALS);
    return { ask: 'make', goal: g.id, text: g.text, todo: 'Use the time bar and the switches on the picture, then press Check.',
      practice: '6', level: 'analyze', diff: 3, topic: 'fed-fasted-states', state: fresh(),
      hints: ['Two things set everything: how long since the last meal, and which signals and enzymes are working.', g.why],
      solution: [g.text, g.why] };
  }
  function makeWhy(goal, q){
    if(goal === 'ketobrain') return q.bhb < 0.5 ? 'Ketone bodies are only ' + mM(q.bhb) + '. They have not had time to rise, or a step of ketogenesis is switched off.' : 'The brain is taking ' + Math.round(q.kb * 100) + '% of its energy from them. Give it longer.';
    if(goal === 'nostore') return q.work !== 'rest' ? 'The body is working. The goal asks for a resting body.' : 'There are still ' + M.fixed(q.liverGly, 0) + ' g of glycogen in the liver. Either not enough time has passed, or nothing is breaking it down.';
    if(goal === 'fullstore') return q.t <= 20 ? 'Only ' + M.fixed(q.t, 0) + ' h have passed. The goal asks for a day or more.' : 'Only ' + M.fixed(q.liverGly, 0) + ' g are left. What would stop the liver breaking it down?';
    if(goal === 'noketo') return q.t < 60 ? 'Only ' + M.fixed(q.t / 24, 1) + ' days have passed.' : 'β-Hydroxybutyrate is ' + mM(q.bhb) + '. Which step of ketogenesis is still working?';
    if(goal === 'highboth') return q.bg <= 9 ? 'Blood glucose is only ' + mM(q.bg) + '. What would stop every tissue taking it up?' : 'Ketone bodies are ' + mM(q.bhb) + '. What holds lipolysis back in a healthy fast?';
    if(goal === 'lactate') return 'Lactate is ' + fmt(q.lactate) + ' g/h. What does a muscle do when it works far faster than its mitochondria can keep up with?';
    return q.bg >= 3.5 ? 'Blood glucose is still ' + mM(q.bg) + '. Take away what keeps it up.' : 'Only ' + M.fixed(q.liverGly, 0) + ' g of glycogen are left, so the store is not holding. Stop it being broken down instead.';
  }

  /* ---- grading, forgiving */
  function readNum(text){
    if(text == null) return null;
    var s = String(text).replace(/[\u2212\u2013\u2014]/g, '-').replace(/,/g, '.').replace(/[^0-9.\-+]/g, '');
    if(!s || !/[0-9]/.test(s)) return null;
    var v = parseFloat(s); return isFinite(v) ? v : NaN;
  }
  function check(p, answer){
    if(p.ask === 'make'){
      var st = answer && answer.off ? answer : null;
      if(!st) return { blank: true, why: ['Set the body up first.'] };
      var q = at(st), g = goalOf(p.goal);
      if(g.ok(q, st)) return { ok: true, why: [], q: q };
      return { ok: false, why: [makeWhy(p.goal, q)], q: q };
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
    (p.slips || []).forEach(function(s){ if(Math.abs(v - s.value) <= p.tol) why.push(s.why); });
    if(!why.length) why.push((v > p.key ? 'Too large. ' : 'Too small. ') + (p.hints ? p.hints[0] : ''));
    return { ok: false, why: why };
  }
  function missWhy(p, key){
    if(p.type === 'state'){ var s = ST[key]; return s ? 'Not ' + s.label.toLowerCase() + '. Check the ketone bodies and the fatty acids against that state.' : 'Read the readings again.'; }
    if(p.type === 'switch') return key === 'stop' ? 'Not quite: it does not stop altogether. Work out what is still running.' : 'Not quite. Follow the fuel: out of its store, into the blood, into whichever tissue can use it.';
    if(p.type === 'enzyme') return 'Not quite. Two steps: does it gain or lose phosphate, and does this enzyme store fuel or release it?';
    return 'Not that one. ' + (p.hints ? p.hints[0] : '');
  }

  M.fuelMapLab = {
    BRAIN_G: BRAIN_G, OBLIGATE: OBLIGATE, LIVER_GLY0: LIVER_GLY0, MUSCLE_GLY0: MUSCLE_GLY0, T_MAX: T_MAX,
    REST_KJ: REST_KJ, KJ_GLUC: KJ_GLUC, KJ_FAT: KJ_FAT, KJ_KET: KJ_KET, PROT_GLUC: PROT_GLUC, MEAL_CARB: MEAL_CARB, MEAL_H: MEAL_H,
    STATES: STATES, ST: ST, SWITCH: SWITCH, SW: SW, WORK: WORK, GOALS: GOALS, ENZ: ENZ,
    KB: KB, GSHARE: GSHARE, KID: KID, BG: BG, FFA: FFA, BHB: BHB, INS: INS, GLG: GLG,
    fresh: fresh, clone: clone, fromState: fromState, anyOff: anyOff, at: at, chain: chain, label: label,
    look: look, liverGlycogen: liverGlycogen, glycoRate: glycoRate, GLY_TAU: GLY_TAU, GLY_TAIL: GLY_TAIL, baseNeed: baseNeed, timeWords: timeWords,
    num: M.fixed, fmt: fmt, mM: mM, readNum: readNum, goalOf: goalOf,
    TYPES: TYPES, generate: generate, check: check
  };
})(typeof window !== 'undefined' ? window : globalThis);
