/* Drug formulary, tools v2: the facts every screen reads (Explore, "?", Test yourself) and the generated Test yourself
   cases (docs/tools-v2-nremt-formulary-brief.md). Pure: no DOM, so scripts/test/nremt-formulary-gen.test.mjs runs it.

   EMT scope only (2019 National EMS Scope of Practice Model, the course's chapter 18): eight drugs, the seven the
   course lists and activated charcoal, which the course says some systems carry. Every value is the course's own:
   the drug cards on formulary.html and the chapter 18, 20, 22 and 26 lessons (aspirin 162 to 325 mg chewed, the
   systolic floor "below 100, some protocols 90", oral glucose one tube between cheek and gum, epinephrine 0.3 mg adult
   and 0.15 mg child under about 30 kg into the lateral thigh, naloxone 4 mg intranasal or by auto-injector, oxygen
   titrated to 94% or higher and 88 to 92% with known COPD). Points a person must confirm: docs/nremt-needs-author.md.

   Four kinds, each a pure function of a seed (the id "<kind><seed>" rebuilds the same case):
     decide  a patient chart for one drug, with every fact a choice could turn on; exactly one finding (or none) decides
             it, so no other choice is defensible
     dose    the dose and route for this patient
     which   which drug this patient's problem calls for (drugs a reader could defend are never offered)
     effect  what a drug does, or an expected side effect (distractors are drawn only from effects that drug does not
             have)                                                                                                    */
(function(){
  'use strict';
  var R = (typeof window !== 'undefined' && window.NremtCaseRound) ? window.NremtCaseRound : null;
  function rng(a){ a = a >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function deal(r, key, others){ var all = [key].concat(others), out = all.slice(); for(var i = out.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; } return { choices: out, ans: out.indexOf(key) }; }
  function pick(r, a){ return a[Math.floor(r() * a.length)]; }
  function int(r, lo, hi){ return lo + Math.floor(r() * (hi - lo + 1)); }
  function shuf(r, a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---- the eight drugs: what Explore, "?" and every case read --------------------------------------------- */
  var DRUG = {
    oxygen:    { name: 'Oxygen', short: 'Oxygen', form: 'Gas', route: 'Inhaled', dose: 'Titrate to SpO₂ 94 to 98%', auth: 'By protocol',
                 action: 'Raises the oxygen the lungs take in', side: ['dryNose'] },
    aspirin:   { name: 'Aspirin', short: 'Aspirin', form: 'Chewable tablets', route: 'By mouth, chewed', dose: '162 to 325 mg, chewed', auth: 'By protocol',
                 action: 'Stops platelets clumping, so the clot stops growing', side: ['stomach', 'bleeding'] },
    nitro:     { name: 'Nitroglycerin', short: 'Nitro', form: 'Tablet or spray', route: 'Under the tongue', dose: '0.4 mg under the tongue', auth: 'Medical direction',
                 action: 'Widens the veins, easing the heart’s work', side: ['headache', 'bpDrop', 'fastHR'] },
    glucose:   { name: 'Oral glucose', short: 'Glucose', form: 'Gel, one tube', route: 'Between cheek and gum', dose: 'One tube between cheek and gum', auth: 'By protocol',
                 action: 'Raises the blood sugar', side: [] },
    epi:       { name: 'Epinephrine', short: 'Epi', form: 'Auto-injector', route: 'Into the lateral thigh', dose: '0.3 mg into the lateral thigh', doseChild: '0.15 mg into the lateral thigh', auth: 'By protocol',
                 action: 'Narrows the vessels and opens the airways', side: ['fastHR', 'tremor', 'bpRise', 'headache'] },
    naloxone:  { name: 'Naloxone', short: 'Naloxone', form: 'Nasal spray', route: 'Into one nostril', dose: '4 mg into one nostril', auth: 'By protocol',
                 action: 'Pushes opioids off their receptors', side: ['withdrawal'] },
    albuterol: { name: 'Albuterol', short: 'Albuterol', form: 'The patient’s inhaler', route: 'Inhaled', dose: 'Two puffs, with a spacer', auth: 'Medical direction',
                 action: 'Relaxes the muscle around the small airways', side: ['fastHR', 'tremor'] },
    charcoal:  { name: 'Activated charcoal', short: 'Charcoal', form: 'Suspension to drink', route: 'By mouth', dose: '1 g per kg by mouth, as ordered', auth: 'Order only',
                 action: 'Binds the poison in the gut', side: ['blackStool', 'vomit'] }
  };
  var ORDER = ['oxygen', 'aspirin', 'nitro', 'glucose', 'epi', 'naloxone', 'albuterol', 'charcoal'];
  var SIDE = {
    dryNose: 'Dry, irritated nose', stomach: 'Upset stomach', bleeding: 'Bleeding that is slow to stop', headache: 'Throbbing headache',
    bpDrop: 'A drop in blood pressure', fastHR: 'A faster heart rate', tremor: 'Shakiness and tremor', bpRise: 'A rise in blood pressure',
    withdrawal: 'Vomiting and agitation', blackStool: 'Black stools', vomit: 'Vomiting'
  };
  /* distractors that are clearly NOT an effect of that drug (checked one by one; overlaps such as naloxone's withdrawal
     tachycardia or aspirin's GI bleeding with black stools are left out on purpose) */
  var NOT_SIDE = {
    oxygen: ['bpDrop', 'blackStool', 'withdrawal', 'bleeding', 'bpRise'],
    aspirin: ['dryNose', 'tremor', 'withdrawal', 'bpRise'],
    nitro: ['blackStool', 'withdrawal', 'dryNose', 'bleeding', 'bpRise', 'tremor'],
    epi: ['bpDrop', 'blackStool', 'dryNose', 'bleeding'],
    naloxone: ['blackStool', 'bleeding', 'bpDrop'],
    albuterol: ['bpDrop', 'blackStool', 'withdrawal', 'bleeding', 'dryNose'],
    charcoal: ['fastHR', 'tremor', 'bpDrop', 'dryNose', 'bleeding', 'bpRise']
  };
  /* drugs whose action a reader could defend for another drug's question (both open the airways) */
  var ACT_CLASH = { epi: ['albuterol'], albuterol: ['epi'] };

  /* ---- the patients ----------------------------------------------------------------------------------------- */
  var MEN = ['man', 'man', 'man'], WOMEN = ['woman', 'woman', 'woman'];
  function who(r, lo, hi, sex){ var f = sex ? sex === 'f' : r() < 0.5; return { age: int(r, lo, hi), f: f, noun: f ? 'woman' : 'man', he: f ? 'she' : 'he', his: f ? 'her' : 'his', him: f ? 'her' : 'him', He: f ? 'She' : 'He', His: f ? 'Her' : 'His' }; }
  function teen(r){ var f = r() < 0.5, a = int(r, 13, 17); return { age: a, f: f, noun: f ? 'girl' : 'boy', he: f ? 'she' : 'he', his: f ? 'her' : 'his', him: f ? 'her' : 'him', He: f ? 'She' : 'He', His: f ? 'Her' : 'His' }; }
  function kid(r){ var f = r() < 0.5, a = int(r, 3, 8); return { age: a, f: f, noun: f ? 'girl' : 'boy', he: f ? 'she' : 'he', his: f ? 'her' : 'his', him: f ? 'her' : 'him', He: f ? 'She' : 'He', His: f ? 'Her' : 'His', kg: int(r, 15, 24) }; }
  function lead(p, what){ return 'A ' + p.age + '-year-old ' + p.noun + ' ' + what + '.'; }
  function bp(r, lo, hi){ var s = int(r, lo, hi); return s + '/' + Math.max(40, Math.round(s * (0.58 + r() * 0.08))); }
  var ALLERGY_NONE = ['No known allergies', 'Allergic to penicillin', 'Allergic to sulfa drugs', 'Allergic to latex'];

  /* ---- kind 1: decide (give, or hold for one stated reason) ------------------------------------------------- */
  var OUT = {
    oxygen: { bad: 'Give oxygen by cannula at 15 L/min', give: 'Give oxygen, titrate to 94 to 98%', none: 'Hold: no hypoxia and no distress', co: 'Give high-flow oxygen whatever SpO₂ reads', copd: 'Give oxygen, titrate to 88 to 92%', wait: 'Hold until the hospital checks a blood gas' },
    aspirin: { bad: 'Give 81 mg, swallowed whole', give: 'Give 162 to 325 mg, chewed', allergy: 'Hold: allergic to aspirin', gi: 'Hold: signs of bleeding in the gut', young: 'Hold: too young for aspirin', swallow: 'Hold: cannot swallow safely' },
    nitro: { bad: 'Assist with 0.4 mg, swallowed whole', give: 'Assist with one 0.4 mg dose under the tongue', bp: 'Hold: the systolic pressure is too low', pde5: 'Hold: took an erectile dysfunction drug', max: 'Hold: three doses already taken', notown: 'Hold: not the patient’s own prescription' },
    glucose: { bad: 'Give the whole tube at once, lying flat', give: 'Give one tube between cheek and gum', swallow: 'Hold: cannot swallow safely', notlow: 'Hold: the blood sugar is not low', wait: 'Hold until a sugar check repeats it' },
    epi: { adult: 'Give 0.3 mg into the lateral thigh', child: 'Give 0.15 mg into the lateral thigh', skin: 'Hold for now, reassess often', heart: 'Hold: heart disease rules it out', buttock: 'Give 0.3 mg into the buttock' },
    naloxone: { give: 'Ventilate, then 4 mg into one nostril', breathing: 'Hold: breathing adequately', nose: 'Ventilate, then give it IM by auto-injector, if your protocol carries one', first: 'Give it, then start ventilating', wait: 'Hold until ALS arrives to give it', noop: 'Hold: no proof an opioid was taken' },
    albuterol: { bad: 'Assist with her inhaler, ten puffs at once', give: 'Assist with her own inhaler', notown: 'Hold: the inhaler is not prescribed to her', tired: 'Hold: she cannot use an inhaler now', maint: 'Hold: it is a daily maintenance inhaler' },
    charcoal: { bad: 'Give it, and press it on if refused', give: 'Give it as medical direction ordered', ams: 'Hold: altered mental status', caustic: 'Hold: swallowed an acid or alkali', refuse: 'Hold: never force it', noorder: 'Hold until medical direction orders it' }
  };
  /* the reason each outcome is right, in the course's words */
  var WHY = {
    'oxygen.give': 'SpO₂ under 94% is hypoxia: give oxygen and titrate to 94 to 98%, no higher than needed.',
    'oxygen.none': 'Oxygen is a medication: given when there is a reason (hypoxia or the risk of it) and withheld when there is not.',
    'oxygen.co': 'Carbon monoxide makes the pulse oximeter read falsely high, so high-flow oxygen goes on whatever it says.',
    'oxygen.copd': 'With known COPD the commonly taught target is 88 to 92%: a lower target is a reason to titrate, never to withhold.',
    'aspirin.give': 'Suspected cardiac chest pain, able to swallow, no allergy and no bleeding: 162 to 325 mg, chewed.',
    'aspirin.allergy': 'A known aspirin allergy rules it out.',
    'aspirin.gi': 'Coffee-ground vomit and black stools are bleeding in the gut, a contraindication to aspirin.',
    'aspirin.young': 'Aspirin is not given to a child or adolescent: the risk of Reye’s syndrome.',
    'aspirin.swallow': 'A patient who cannot swallow or protect the airway gets nothing by mouth.',
    'nitro.give': 'Own prescription, systolic above the floor, no erectile dysfunction drug, under three doses, medical direction agrees: assist with 0.4 mg under the tongue.',
    'nitro.bp': 'Nitroglycerin drops the pressure: it is held when the systolic is under 100 (90 in some protocols).',
    'nitro.pde5': 'A sildenafil-type drug in the window (often 24 to 48 hours) can crash the pressure with nitroglycerin.',
    'nitro.max': 'The usual maximum is three doses.',
    'nitro.notown': 'An EMT assists only with the patient’s own prescribed nitroglycerin.',
    'glucose.give': 'A diabetic with altered mental status who can swallow on command gets oral glucose between cheek and gum.',
    'glucose.swallow': 'Nothing goes in the mouth of a patient who cannot swallow or protect the airway.',
    'glucose.notlow': 'The measured sugar is not low: look for another cause of the confusion, such as the head injury from the fall.',
    'epi.adult': 'Anaphylaxis (an allergen and more than one body system, or low pressure): 0.3 mg into the lateral thigh.',
    'epi.child': 'A child under about 30 kg gets the 0.15 mg auto-injector, into the lateral thigh.',
    'epi.skin': 'Skin findings alone are an allergic reaction, not anaphylaxis: keep the injector ready and reassess.',
    'naloxone.give': 'Opioid overdose with depressed breathing: ventilate first, then 4 mg into one nostril.',
    'naloxone.breathing': 'The indication is the breathing, not the drug use: this patient is breathing adequately.',
    'naloxone.nose': 'Intranasal naloxone may not absorb through a damaged or blocked nose: keep ventilating, and give it IM by auto-injector if your protocol carries one.',
    'albuterol.give': 'Wheezing, her own prescribed rescue inhaler, able to follow instructions: assist, with medical direction.',
    'albuterol.notown': 'An EMT assists only with the patient’s own prescription (or an agency supply where state protocol allows), never a friend’s.',
    'albuterol.tired': 'An inhaler needs a patient who can follow the steps: support her breathing instead.',
    'albuterol.maint': 'A daily maintenance inhaler is never used to reverse an acute attack.',
    'charcoal.give': 'Alert, able to swallow, not a caustic, willing, and ordered by medical direction.',
    'charcoal.ams': 'Charcoal is never given with an altered mental status: the airway is at risk.',
    'charcoal.caustic': 'Charcoal is never given after an acid or an alkali.',
    'charcoal.refuse': 'Charcoal is never forced on a patient who refuses.',
    'charcoal.noorder': 'Activated charcoal is given only on the order of medical direction.'
  };
  var EXCL = { 'oxygen.give': ['co'], 'oxygen.copd': ['co'], 'naloxone.give': ['nose'], 'naloxone.breathing': ['wait'], 'naloxone.nose': ['give'], 'glucose.notlow': ['wait'], 'oxygen.none': ['wait'], 'oxygen.co': ['wait'] };
  function chartLines(x){ return x.filter(Boolean); }
  var DECIDE = {
    oxygen: function(r){
      var o = pick(r, ['give', 'give', 'none', 'co', 'copd']), p;
      if(o === 'co'){ p = who(r, 20, 70); return { o: o, lead: lead(p, 'with a headache and nausea; the family upstairs has the same, and the furnace came on today'),
        chart: chartLines([['SpO₂', int(r, 97, 100) + '% on room air'], ['Breathing', int(r, 16, 22) + ' a minute, speaking full sentences'], ['History', pick(r, ['Healthy', 'High blood pressure', 'Migraines'])]]) }; }
      if(o === 'none'){ p = who(r, 18, 75); return { o: o, lead: lead(p, pick(r, ['who twisted an ankle on the stairs', 'with a cut finger from a kitchen knife', 'with a sore wrist after a slip on ice', 'with a bee sting on the arm and no other symptoms'])),
        chart: chartLines([['SpO₂', int(r, 96, 99) + '% on room air'], ['Breathing', int(r, 12, 18) + ' a minute, easy'], ['Looks', 'Calm, no distress']]) }; }
      if(o === 'copd'){ p = who(r, 55, 85); return { o: o, lead: lead(p, 'with worse shortness of breath for two days'),
        chart: chartLines([['SpO₂', int(r, 84, 87) + '% on room air'], ['Breathing', int(r, 24, 30) + ' a minute'], ['History', 'Known COPD'], ['Home', 'No fumes or heaters']]) }; }
      p = who(r, 30, 85); return { o: o, lead: lead(p, pick(r, ['with a cough and fever for four days', 'with pneumonia, breathing fast'])),
        chart: chartLines([['SpO₂', int(r, 86, 91) + '% on room air'], ['Breathing', int(r, 24, 30) + ' a minute'], ['History', pick(r, ['No lung disease', 'Healthy', 'Diabetes'])], ['Home', 'No fumes or heaters']]) };
    },
    aspirin: function(r){
      var o = pick(r, ['give', 'give', 'allergy', 'gi', 'young', 'swallow']), p = o === 'young' ? teen(r) : who(r, 40, 85);
      var pain = pick(r, ['crushing chest pain for 20 minutes', 'chest pressure spreading to the jaw', 'chest tightness and sweating', 'heavy chest pain that started at rest']);
      return { o: o, lead: lead(p, 'with ' + pain + ', suspected cardiac') + (o === 'young' ? ' Your partner thinks it could be the heart.' : ''),
        chart: chartLines([
          ['Allergies', o === 'allergy' ? 'Aspirin (hives and swelling)' : pick(r, ALLERGY_NONE)],
          ['Gut', o === 'gi' ? 'Vomited coffee-ground material; black stools for two days' : pick(r, ['No vomiting, no black stools', 'Normal stools, no vomiting'])],
          ['Mental status', o === 'swallow' ? 'Responds only to pain, cannot swallow on command' : 'Alert, swallows on command'],
          ['BP', bp(r, 118, 168)]]) };
    },
    nitro: function(r){
      var o = pick(r, ['give', 'give', 'bp', 'pde5', 'max', 'notown']), p = who(r, 48, 82), pde = pick(r, ['sildenafil about ' + int(r, 8, 20) + ' hours ago', 'tadalafil about ' + int(r, 20, 34) + ' hours ago']);
      return { o: o, lead: lead(p, 'with chest pain of suspected cardiac origin; aspirin already given'),
        chart: chartLines([
          ['BP', o === 'bp' ? bp(r, 72, 88) : bp(r, 116, 172)],
          ['Heart rate', int(r, 62, 96) + ' a minute'],
          ['Nitroglycerin', o === 'notown' ? 'A bottle prescribed to ' + p.his + ' ' + (p.f ? 'husband' : 'wife') + '; none of ' + p.his + ' own' : p.His + ' own prescribed bottle'],
          ['Taken today', o === 'max' ? 'Three tablets in the last 15 minutes' : pick(r, ['None', 'One tablet 10 minutes ago'])],
          ['Erectile dysfunction drug', o === 'pde5' ? pde.charAt(0).toUpperCase() + pde.slice(1) : 'None'],
          ['Medical direction', 'Agrees to nitroglycerin if indicated']]) };
    },
    glucose: function(r){
      var o = pick(r, ['give', 'give', 'swallow', 'notlow']), p = who(r, 20, 80);
      if(o === 'notlow') return { o: o, lead: lead(p, 'with diabetes, confused after ' + pick(r, ['a fall down the stairs', 'a fall in the kitchen', 'hitting ' + p.his + ' head on a cabinet'])),
        chart: chartLines([['Glucose', int(r, 104, 132) + ' mg/dL, checked twice'], ['Mental status', 'Confused but awake, swallows on command'], ['Onset', 'Right after the fall']]) };
      return { o: o, lead: lead(p, 'with diabetes, ' + pick(r, ['confused and sweaty after skipping lunch', 'acting drunk at work, pale and clammy', 'slurring words after a long run'])),
        chart: chartLines([
          ['Glucose', int(r, 32, 58) + ' mg/dL'],
          ['Mental status', o === 'swallow' ? 'Responds only to pain; no swallow on command' : 'Confused but awake, swallows on command'],
          ['Onset', 'Sudden, over the last hour']]) };
    },
    epi: function(r){
      var o = pick(r, ['adult', 'adult', 'child', 'skin', 'heart']), p = o === 'child' ? kid(r) : o === 'heart' ? who(r, 64, 84) : who(r, 18, 60);
      var allergen = pick(r, ['ate a cookie with peanuts', 'was stung by a bee', 'ate shrimp at dinner', 'was stung by a wasp', 'ate a walnut brownie']);
      var skin = pick(r, ['Hives spreading over the chest and arms', 'Itchy hives on the trunk and neck']);
      var other = pick(r, ['throat feels tight, hoarse voice', 'wheezing, short of breath', 'tongue swelling, voice muffled, drooling', 'stridor, throat closing']);
      var lines = [['Exposure', 'Known allergy; ' + allergen + ' 10 minutes ago'], ['Skin', skin]];
      if(o === 'skin') lines.push(['Breathing', 'Easy, voice normal, no swelling'], ['BP', bp(r, 112, 138)], ['Gut', 'No cramps or vomiting']);
      else lines.push(['Airway and breathing', other.charAt(0).toUpperCase() + other.slice(1)], ['BP', o === 'heart' ? bp(r, 76, 88) : bp(r, 96, 128)]);
      if(o === 'heart') lines.push(['History', 'Coronary artery disease, high blood pressure']);
      if(o === 'child') lines.push(['Weight', p.kg + ' kg']);
      return { o: o, k: o === 'heart' ? 'adult' : o, lead: lead(p, 'with ' + p.his + ' own epinephrine auto-injector'), chart: lines };
    },
    naloxone: function(r){
      var o = pick(r, ['give', 'give', 'breathing', 'nose']), p = who(r, 18, 60), scene = pick(r, ['found in a bathroom with a needle beside ' + p.him, 'found slumped in a car, a pill bottle on the seat', 'found on a park bench by friends who say ' + p.he + ' used fentanyl']);
      var lines = o === 'breathing'
        ? [['Breathing', int(r, 14, 18) + ' a minute, adequate'], ['SpO₂', int(r, 95, 99) + '%'], ['Mental status', 'Drowsy but talking'], ['Pupils', 'Pinpoint']]
        : [['Breathing', int(r, 2, 6) + ' a minute, shallow'], ['SpO₂', int(r, 70, 86) + '%'], ['Mental status', 'Responds only to pain'], ['Pupils', 'Pinpoint'], ['Nose', o === 'nose' ? 'Nostrils crusted with blood from snorting; lining damaged' : 'Clear']];
      return { o: o, lead: lead(p, scene), chart: lines };
    },
    albuterol: function(r){
      var o = pick(r, ['give', 'give', 'notown', 'tired', 'maint']), p = who(r, 16, 45, 'f');
      var inh = o === 'notown' ? 'Borrowed from a friend; none prescribed to her' : o === 'maint' ? 'Only her daily maintenance inhaler (Advair) with her' : 'Her own prescribed albuterol rescue inhaler';
      return { o: o, lead: lead(p, 'with asthma, wheezing'),
        chart: chartLines([
          ['Speech', o === 'tired' ? 'One word at a time, too tired to follow instructions' : 'Short sentences, follows instructions'],
          ['Breathing', int(r, 24, 30) + ' a minute'], ['Inhaler', inh], ['Medical direction', 'Agrees to an inhaler if indicated']]) };
    },
    charcoal: function(r){
      var o = pick(r, ['give', 'give', 'ams', 'caustic', 'refuse', 'noorder']), p = who(r, 18, 70), mins = int(r, 15, 50);
      return { o: o, lead: lead(p, 'who swallowed ' + (o === 'caustic' ? 'drain cleaner' : pick(r, ['a handful of a friend’s pills', 'most of a bottle of blood pressure pills'])) + ' ' + mins + ' minutes ago'),
        chart: chartLines([
          ['Mental status', o === 'ams' ? 'Drowsy, slurring, drifting off' : 'Alert, swallows on command'],
          ['Willing', o === 'refuse' ? 'Refuses to drink anything you offer' : 'Agrees to drink it'],
          ['Medical direction', o === 'noorder' ? 'Not reached yet' : 'Orders activated charcoal'],
          ['You carry', 'Activated charcoal']]) };
    }
  };
  /* charcoal's drug line: some systems carry it; caustic choices are offered only beside a non caustic pill story */
  function genDecide(seed){
    var r = rng(seed), d = ORDER[Math.floor(r() * ORDER.length)], c = DECIDE[d](r), outs = OUT[d];
    // the answer: the outcome the finding calls for (epinephrine with heart disease is still the adult dose, and the
    // heart disease choice is then always offered beside it)
    // EXCL: choices a reader could defend for that answer (high flow for a hypoxic patient; the auto-injector, a
    // second EMT route, when the nose is clear) are never offered beside it
    var k = c.k || c.o, ex = EXCL[d + '.' + k] || [], rest = Object.keys(outs).filter(function(x){ return x !== k && ex.indexOf(x) < 0; });
    if(c.o !== k) rest = [c.o].concat(shuf(r, rest.filter(function(x){ return x !== c.o; })));
    else rest = shuf(r, rest);
    // a give key gets a give-worded wrong choice beside it (the wrong dose or route), so "pick the lone Give" never works
    if(/^(Give|Assist|Ventilate)/.test(outs[k])){
      var gw = rest.filter(function(x){ return /^(Give|Assist|Ventilate)/.test(outs[x]); });
      if(!gw.length && outs.bad) rest = ['bad'].concat(rest.filter(function(x){ return x !== 'bad'; }));
      else if(gw.length && rest.indexOf(gw[0]) > 2){ rest = [gw[0]].concat(rest.filter(function(x){ return x !== gw[0]; })); }
    }
    var key = outs[k], others = rest.slice(0, 3).map(function(x){ return outs[x]; });
    var dl = deal(r, key, others);
    return { id: 'd' + seed, kind: 'decide', drug: d, finding: c.o, lead: c.lead, chart: c.chart, text: 'What do you do about ' + DRUG[d].name.toLowerCase() + '?',
      choices: dl.choices, ans: dl.ans, why: c.o === 'heart' ? 'Heart disease is a caution, not a reason to withhold epinephrine from someone whose airway is closing: 0.3 mg into the lateral thigh.' : WHY[d + '.' + k],
      outcome: k, label: DRUG[d].name + ': ' + c.lead };
  }

  /* ---- kind 2: dose and route --------------------------------------------------------------------------------- */
  var DOSES = {
    aspirin: '162 to 325 mg, chewed', aspirinLow: '81 mg, chewed', aspirinSw: '162 to 325 mg, swallowed whole', aspirinSl: '162 to 325 mg under the tongue',
    nitro: '0.4 mg under the tongue', nitroSw: '0.4 mg, swallowed whole', nitroHi: '4 mg under the tongue', nitroLo: '0.04 mg under the tongue',
    epi: '0.3 mg into the lateral thigh', epiChild: '0.15 mg into the lateral thigh', epiBut: '0.3 mg into the buttock', epiButC: '0.15 mg into the buttock', epiSl: '0.3 mg under the tongue', epiSlC: '0.15 mg under the tongue',
    naloxone: '4 mg into one nostril', naloxoneSw: '4 mg, swallowed', naloxoneLo: '0.4 mg into one nostril', naloxoneBoth: '4 mg into each nostril at once',
    glucose: 'One tube between cheek and gum', glucoseNose: 'One tube into one nostril', glucoseFlat: 'The whole tube at once, lying flat', glucoseTwo: 'Two tubes, swallowed at once',
    o2nc: 'Nasal cannula at 1 to 6 L/min', o2nrb: 'Non-rebreather at 10 to 15 L/min', o2bvm: 'Bag-valve mask with oxygen at 15 L/min', o2ncHigh: 'Nasal cannula at 15 L/min'
  };
  var DOSE_CASES = [
    function(r){ var p = who(r, 40, 85); return { key: 'aspirin', near: ['aspirinLow', 'aspirinSw', 'aspirinSl'], lead: lead(p, 'with suspected cardiac chest pain, alert, no allergies, no bleeding'), text: 'You give aspirin. What dose and route?', why: 'Aspirin 162 to 325 mg, chewed: chewing gets it absorbed in minutes. 81 mg is a daily dose, not a treatment dose.', drug: 'aspirin' }; },
    function(r){ var p = who(r, 48, 82); return { key: 'nitro', near: ['nitroSw', 'nitroHi', 'nitroLo'], lead: lead(p, 'with chest pain, ' + p.his + ' own nitroglycerin, BP ' + bp(r, 124, 166) + ', medical direction agrees'), text: 'You assist with nitroglycerin. What dose and route?', why: 'One 0.4 mg tablet or spray under the tongue; it is never swallowed.', drug: 'nitro' }; },
    function(r){ var p = who(r, 18, 70); return { key: 'epi', near: ['epiChild', 'epiBut', 'epiSl'], lead: lead(p, 'in anaphylaxis after ' + pick(r, ['a bee sting', 'eating peanuts', 'eating shellfish']) + ', ' + int(r, 55, 110) + ' kg'), text: 'You give epinephrine. What dose and route?', why: 'An adult gets 0.3 mg into the lateral thigh, never the buttock.', drug: 'epi' }; },
    function(r){ var p = kid(r); return { key: 'epiChild', near: ['epi', 'epiButC', 'epiSlC'], lead: lead(p, 'in anaphylaxis after ' + pick(r, ['eating peanuts', 'a wasp sting', 'eating a cashew']) + ', ' + p.kg + ' kg'), text: 'You give epinephrine. What dose and route?', why: 'A child under about 30 kg gets 0.15 mg into the lateral thigh.', drug: 'epi' }; },
    function(r){ var p = who(r, 18, 60); return { key: 'naloxone', near: ['naloxoneSw', 'naloxoneLo', 'naloxoneBoth'], lead: lead(p, 'with pinpoint pupils, breathing ' + int(r, 2, 6) + ' a minute, nose clear; you are ventilating'), text: 'You give naloxone. What dose and route?', why: 'Naloxone 4 mg as a mist into one nostril (or by auto-injector), repeated in the other nostril if there is no response.', drug: 'naloxone' }; },
    function(r){ var p = who(r, 20, 80); return { key: 'glucose', near: ['glucoseNose', 'glucoseFlat', 'glucoseTwo'], lead: lead(p, 'with diabetes, confused, glucose ' + int(r, 32, 58) + ' mg/dL, swallows on command'), text: 'You give oral glucose. How?', why: 'One tube of gel between the cheek and the gum, a little at a time, sitting up.', drug: 'glucose' }; },
    function(r){ var p = who(r, 30, 85); return { key: 'o2nc', near: ['o2nrb', 'o2ncHigh', 'o2bvm'], lead: lead(p, 'with a chest cold, SpO₂ ' + int(r, 91, 93) + '%, comfortable, breathing ' + int(r, 16, 20) + ' a minute'), text: 'You give oxygen. Which device and flow?', why: 'Mild hypoxia with adequate breathing: a nasal cannula at 1 to 6 L/min, titrated to 94 to 98%. Above 6 L/min a cannula only dries the nose.', drug: 'oxygen' }; },
    function(r){ var p = who(r, 30, 85); return { key: 'o2nrb', near: ['o2nc', 'o2bvm', 'o2ncHigh'], lead: lead(p, 'with pneumonia, SpO₂ ' + int(r, 78, 85) + '%, breathing ' + int(r, 26, 32) + ' a minute and deep enough'), text: 'You give oxygen. Which device and flow?', why: 'Significant hypoxia with adequate breathing: a non-rebreather at 10 to 15 L/min, the bag inflated first.', drug: 'oxygen' }; },
    function(r){ var p = who(r, 20, 85); return { key: 'o2bvm', near: ['o2nrb', 'o2nc', 'o2ncHigh'], lead: lead(p, 'who is breathing ' + int(r, 4, 6) + ' shallow breaths a minute, SpO₂ ' + int(r, 70, 82) + '%'), text: 'Which device and flow?', why: 'Inadequate breathing needs a bag-valve mask with a reservoir at 15 L/min: you move the air, a mask cannot.', drug: 'oxygen' }; }
  ];
  function genDose(seed){
    var r = rng(seed), c = DOSE_CASES[Math.floor(r() * DOSE_CASES.length)](r);
    // the same drug's wrong doses and routes only (the other oxygen devices for oxygen)
    var others = c.near.slice(0, 3).map(function(k){ return DOSES[k]; });
    var dl = deal(r, DOSES[c.key], others);
    return { id: 'o' + seed, kind: 'dose', drug: c.drug, lead: c.lead, chart: null, text: c.text, choices: dl.choices, ans: dl.ans, why: c.why, label: c.lead };
  }

  /* ---- kind 3: which drug -------------------------------------------------------------------------------------- */
  var WHICH = [
    function(r){ var p = who(r, 42, 85); return { key: 'aspirin', not: ['nitro', 'oxygen'], lead: lead(p, 'with ' + pick(r, ['crushing chest pain', 'chest pressure into the left arm', 'chest tightness and sweating']) + ' for ' + int(r, 10, 40) + ' minutes'), chart: [['SpO₂', int(r, 96, 99) + '%, no distress'], ['Medications', pick(r, ['None', 'Metformin', 'Atorvastatin'])], ['Allergies', 'None'], ['Swallows', 'Yes']] }; },
    function(r){ var p = who(r, 48, 82); return { key: 'nitro', not: ['aspirin', 'oxygen'], lead: lead(p, 'with chest pain; you gave aspirin 5 minutes ago'), chart: [['SpO₂', int(r, 96, 99) + '%, no distress'], ['BP', bp(r, 130, 168)], ['Medications', p.His + ' own prescribed tablets for angina, taken under the tongue; no erectile dysfunction drug'], ['Medical direction', 'Agrees']] }; },
    function(r){ var p = who(r, 20, 80); return { key: 'glucose', not: ['oxygen'], lead: lead(p, 'with type ' + pick(r, ['1', '2']) + ' diabetes, ' + pick(r, ['confused and clammy', 'irritable and shaky', 'acting drunk'])), chart: [['Glucose', int(r, 34, 58) + ' mg/dL'], ['Swallows', 'On command'], ['SpO₂', int(r, 96, 99) + '%']] }; },
    function(r){ var p = who(r, 18, 70); return { key: 'epi', not: ['albuterol', 'oxygen'], lead: lead(p, 'stung by a ' + pick(r, ['bee', 'wasp', 'hornet']) + ' ' + int(r, 5, 15) + ' minutes ago'), chart: [['Skin', 'Hives everywhere'], ['Airway', pick(r, ['Throat tight, voice hoarse', 'Lips and tongue swelling'])], ['BP', bp(r, 76, 92)]] }; },
    function(r){ var p = who(r, 18, 60); return { key: 'naloxone', not: ['oxygen'], lead: lead(p, 'found unresponsive with ' + pick(r, ['a needle nearby', 'an empty pill bottle of oxycodone', 'a burnt spoon nearby'])), chart: [['Breathing', int(r, 2, 6) + ' a minute'], ['Pupils', 'Pinpoint'], ['Glucose', int(r, 90, 130) + ' mg/dL']] }; },
    function(r){ var p = who(r, 16, 45, 'f'); return { key: 'albuterol', not: ['oxygen', 'epi'], lead: lead(p, 'with asthma, wheezing after ' + pick(r, ['a run in the cold', 'cleaning a dusty attic', 'a cold for three days'])), chart: [['Inhaler', 'Her own prescribed rescue inhaler'], ['Speech', 'Short sentences'], ['Exposure', 'No allergen, no hives']] }; },
    function(r){ var p = who(r, 30, 85); return { key: 'oxygen', not: ['albuterol'], lead: lead(p, 'with ' + pick(r, ['pneumonia', 'a fever and cough for four days', 'flu and a bad cough'])), chart: [['SpO₂', int(r, 84, 90) + '% on room air'], ['Lungs', 'Crackles on one side'], ['Glucose', int(r, 90, 140) + ' mg/dL']] }; }
  ];
  function genWhich(seed){
    var r = rng(seed), c = WHICH[Math.floor(r() * WHICH.length)](r);
    var pool = ORDER.filter(function(k){ return k !== c.key && c.not.indexOf(k) < 0; });
    var dl = deal(r, DRUG[c.key].name, shuf(r, pool).slice(0, 3).map(function(k){ return DRUG[k].name; }));
    var why = { aspirin: 'Suspected cardiac chest pain in a patient who can swallow: aspirin, chewed.', nitro: 'Chest pain with the patient’s own nitroglycerin, a good pressure and medical direction’s agreement.',
      glucose: 'A diabetic with a low sugar who can swallow: oral glucose.', epi: 'Hives with a closing airway and a low pressure is anaphylaxis: epinephrine.',
      naloxone: 'Pinpoint pupils and depressed breathing with opioid use: naloxone, after you ventilate.', albuterol: 'Wheezing asthma with her own rescue inhaler: albuterol.',
      oxygen: 'A low SpO₂ from pneumonia: oxygen.' }[c.key];
    return { id: 'w' + seed, kind: 'which', drug: c.key, lead: c.lead, chart: c.chart, text: 'Which medication does this patient’s problem call for?', choices: dl.choices, ans: dl.ans, why: why, label: c.lead };
  }

  /* ---- kind 4: what it does, or an expected side effect --------------------------------------------------------- */
  var CONTEXT = {
    oxygen: ['a woman with pneumonia', 'a man short of breath', 'a woman after a house fire'], aspirin: ['a man with chest pain', 'a woman with chest pressure', 'a man with crushing chest pain'],
    nitro: ['a man with chest pain', 'a woman with angina', 'a man with chest pressure'], glucose: ['a man with diabetes, confused and sweaty', 'a woman with diabetes, acting drunk', 'a man with diabetes who skipped lunch'],
    epi: ['a woman in anaphylaxis', 'a man stung by a bee', 'a man who ate peanuts'], naloxone: ['a man found not breathing well', 'a woman with pinpoint pupils', 'a man who used fentanyl'],
    albuterol: ['a woman with asthma', 'a woman wheezing after a run', 'a man with asthma in the cold'], charcoal: ['a man who swallowed pills', 'a woman who took too many pills']
  };
  function genEffect(seed){
    var r = rng(seed), d = ORDER[Math.floor(r() * ORDER.length)], age = int(r, 19, 82), ctx = pick(r, CONTEXT[d]).replace(/^a (man|woman)/, 'a ' + age + '-year-old $1');
    var verb = d === 'nitro' || d === 'albuterol' ? 'You assisted ' : 'You gave ';
    var lead0 = verb + ctx + (d === 'nitro' || d === 'albuterol' ? ' with ' : ' ') + DRUG[d].name.toLowerCase() + '.';
    if(DRUG[d].side.length && r() < 0.55){
      var key = pick(r, DRUG[d].side), others = shuf(r, NOT_SIDE[d]).slice(0, 3);
      var dl = deal(r, SIDE[key], others.map(function(k){ return SIDE[k]; }));
      return { id: 'e' + seed, kind: 'effect', drug: d, lead: lead0, chart: null, text: 'Which of these is an expected side effect of ' + DRUG[d].name.toLowerCase() + '?', choices: dl.choices, ans: dl.ans,
        why: DRUG[d].name + ': expected side effects include ' + DRUG[d].side.map(function(k){ return SIDE[k].toLowerCase(); }).join(', ') + '.', label: lead0 };
    }
    var pool = ORDER.filter(function(k){ return k !== d && (ACT_CLASH[d] || []).indexOf(k) < 0; });
    var dl2 = deal(r, DRUG[d].action, shuf(r, pool).slice(0, 3).map(function(k){ return DRUG[k].action; }));
    return { id: 'e' + seed, kind: 'effect', drug: d, lead: lead0, chart: null, text: 'What does ' + DRUG[d].name.toLowerCase() + ' do in the body?', choices: dl2.choices, ans: dl2.ans,
      why: DRUG[d].name + ': ' + DRUG[d].action.charAt(0).toLowerCase() + DRUG[d].action.slice(1) + '.', label: lead0 };
  }

  var GEN = { decide: genDecide, dose: genDose, which: genWhich, effect: genEffect };
  var PRE = { d: 'decide', o: 'dose', w: 'which', e: 'effect' };
  function gen(kind, seed){ return GEN[kind](seed); }
  function byId(id){ var m = /^([dowe])(\d{1,9})$/.exec(id || ''); return m ? gen(PRE[m[1]], +m[2]) : null; }
  var KINDS = [{ value: 'decide', label: 'Give or hold' }, { value: 'dose', label: 'Dose and route' }, { value: 'which', label: 'Which drug' }, { value: 'effect', label: 'What it does' }];
  var api = { DRUG: DRUG, ORDER: ORDER, SIDE: SIDE, NOT_SIDE: NOT_SIDE, OUT: OUT, WHY: WHY, DOSES: DOSES, gen: gen, byId: byId, KINDS: KINDS };
  if(typeof window !== 'undefined') window.NremtFormularyGen = api;
  if(typeof module !== 'undefined') module.exports = api;
})();
