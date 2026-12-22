/* Scenario simulator: a different patient on each run of the same call (tools v2 depth round, 2026-12-16;
   docs/tools-v2-nremt-scenario-sim-brief.md "Depth").

   window.NremtScenarioVary.apply(list, id, seed?) -> { seed, label }
     Puts a varied copy of call `id` into `list` in place (the same object, its title, blurb and nodes rewritten
     from the authored original, which is kept on first use). Seed 0 is the call exactly as written. Both the scored
     run and Explore read the call from that list, so both show the same patient until the next call starts.
   window.NremtScenarioVary.pure.vary(original, seed) -> a varied copy (no side effects; the tests use it).

   What changes, and why each is safe for the clinical logic (every branch, every choice and every ending stay as
   written; the right care never changes):
   - Age, inside a range the condition and the picture's age group allow (a choking toddler stays a toddler, a hip
     fracture stays an older adult), and always inside the written age's row of the monitor's table (toddler 1 to 2,
     preschool 3 to 5, school age 6 to 11...), so the monitor flags the same. "28-year-old" is rewritten everywhere it appears, and a spelled title age with it.
   - Sex, only in calls whose words name no woman or girl (so every he/him/his is the patient or a man the case can
     turn into a woman with no clash: a father becomes a mother) and whose condition does not depend on it.
   - Vitals: one shift per measure for the whole call (HR, BP, RR, SpO2, temperature), so every difference between
     two steps is exactly as written (better stays better, worse stays worse, a drift goes the same way), and only
     a shift that keeps every value on the same side of every clinical cutoff (HR 60, 100, 120...; SBP 90, 100, 140,
     160...; SpO2 90, 94...; temperature 100.4, 104, 105...). Numbers quoted in the words follow the same shift.
     Children keep their written blood pressure (the low cutoff depends on age).
   - Words at the start: one of several ways the complaint is said, one piece of history and one finding around the
     patient that fit the condition and change nothing about the care (none names a medicine an EMT gives, a
     position, a limb in a bleeding or fracture call, or a sign the picture reads as a change of state).
   Settings are not varied: each call's scene is drawn for its place (the pool, the gym, mile nineteen) and several
   cases turn on it (heat, cold, a car's back seat). */
(function(){
  'use strict';

  function rng(seed){
    var a = seed >>> 0;
    return function(){ a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function pick(r, a){ return a[Math.floor(r() * a.length)]; }
  /* The age rows of the monitor's reference table (scenario-monitor.js REF, in months): newborn, infant to 6 months,
     infant 6 to 12 months, toddler, preschool, school age, adolescent, adult. A varied age stays in its written row. */
  var BANDS = [1, 6, 12, 36, 72, 144, 216];
  function band(mo){ var i = 0; while(i < BANDS.length && mo >= BANDS[i]) i++; return i; }

  /* Per call: age [min, max] in years (or months with unit 'month'), swap (may become a woman or girl), hr false
     (the words name the pulse in decades), and the lines: say (how the complaint is said), hx (history), see (what is
     around the patient). Lines are written for the call's written sex; a swap rewrites them with the rest. */
  var VARY = {
    s1: { age: [18, 45], swap: true,
      say: ['He keeps shouting, \'It hurts, it really hurts!\'', 'He is shouting for someone to call his sister.'],
      hx: ['A bystander says a car pulled out in front of him.', 'His friend says they were riding home from a soccer game.'],
      see: ['His motorcycle jacket is scuffed along one sleeve.', 'There is road grit all over his jacket.'] },
    s2: { age: [48, 74],
      say: ['She says, \'It feels like someone is sitting on my chest.\'', 'She describes it as a tight squeezing that goes up into her jaw.', 'She says, \'It\'s a heavy pressure, and I feel sick to my stomach.\''],
      hx: ['She says she takes a pill for high cholesterol.', 'She says she was told her blood pressure was high last year.', 'She says she has never had pain like this before.'],
      see: ['Her shopping cart is half full beside the bench.', 'Her reading glasses have fallen to the floor.'] },
    s3: { age: [1, 2],
      say: ['Her father says, \'She just started coughing and won\'t stop!\'', 'Her father says she grabbed a handful off the table.'],
      hx: ['Her father says she has no medical problems.', 'Her father says they were having lunch at the park.'],
      see: ['She is wearing a bib stained with grape juice.', 'A bowl of fruit has spilled on the bench.'] },
    s4: { age: [32, 68],
      say: ['His wife says, \'He just isn\'t making sense.\'', 'His wife says he mowed the lawn after his last meal.'],
      hx: ['His wife says he takes insulin twice a day.', 'His wife says he also takes a pill for his blood pressure.'],
      see: ['His work boots are by the door.'] },
    s5: { age: [14, 17], swap: true,
      say: ['He says, \'My throat feels weird and my lips are tingling.\'', 'He keeps scratching at the hives.'],
      hx: ['His friend says he has had a peanut allergy since he was little.', 'He says he had a reaction like this once before, years ago.'],
      see: ['A paper plate of cookies is on the table next to him.'] },
    s6: { age: [40, 70], swap: true,
      say: ['The bystander says, \'He just dropped while he was lifting.\'', 'The bystander says he grabbed his chest and went down.'],
      hx: ['A gym employee says he comes in every morning.', 'A friend says he had been feeling tired this week.'],
      see: ['His water bottle has rolled a few feet away.', 'He is wearing a fitness watch.'] },
    s7: { age: [64, 90],
      say: ['She tries to tell you something, but her words are slurred and hard to follow.'],
      hx: ['The neighbor says she takes pills for her blood pressure.', 'The neighbor says she had a knee replacement last spring.'],
      see: ['A watering can lies on its side in the grass.', 'Her slippers are wet from the lawn.'] },
    s8: { age: [19, 50], swap: true,
      say: ['A bystander says, \'He was fine twenty minutes ago.\'', 'A bystander says he went behind the store a while ago and never came back.'],
      hx: ['A bystander says he finished a treatment program last week.'],
      see: ['His backpack is open on the ground beside him.', 'A phone in his pocket keeps buzzing.'] },
    s9: { age: [1, 2],
      say: ['Her mother says, \'Her eyes rolled back and she was jerking all over.\''],
      hx: ['Her mother says she has been pulling at her ear since yesterday.', 'Her mother says this has never happened before.'],
      see: ['A sippy cup is on the floor beside her.'] },
    s10: { age: [3, 4], swap: true,
      say: ['His father says the cough got worse when he lay down for bed.'],
      hx: ['His father says his older sister had a cold last week.', 'His father says he has no medical problems and takes no medicines.'],
      see: ['A stuffed dinosaur is on the bed next to him.'] },
    s11: { age: [6, 10],
      say: ['She manages a few words at a time: \'Can\'t... catch... my breath.\''],
      hx: ['Her mother says she was playing outside with the dog before this started.', 'Her mother says she has been in the hospital for asthma once before.'],
      see: ['Her schoolbag is on the floor by the chair.'] },
    s12: { age: [2, 5], unit: 'month',
      say: ['His mother says, \'He just won\'t take the bottle.\''],
      hx: ['His mother says he was born on time with no problems.', 'His mother says his older brother has had a cold this week.'],
      see: ['A full bottle of formula sits untouched on the table.'] },
    s13: { age: [5, 8], unit: 'month', swap: true,
      hx: ['The caregiver says the baby has been fussy all day.'],
      see: ['A pacifier is on the couch cushion.', 'A baby bottle is on the coffee table.'] },
    s14: { age: [3, 5],
      hx: ['Her father says she cannot swim yet.', 'Her father says he went inside for only a minute.'],
      see: ['A pool toy floats near the edge of the pool.', 'A towel and a pair of sandals are on a deck chair.'] },
    s15: { age: [23, 38],
      say: ['She says, \'I need to push, it\'s coming!\''],
      hx: ['She says her other two deliveries were fast and normal.', 'She says she has had regular prenatal care and no problems this pregnancy.'],
      see: ['A packed hospital bag is on the front seat.'] },
    s16: { age: [22, 40],
      say: ['She says, \'The pain is constant and it won\'t let up.\''],
      hx: ['She says her blood pressure was high at her last prenatal visit.', 'She says this is her second pregnancy.'],
      see: ['Her phone is on the floor where she dropped it.'] },
    s17: { age: [18, 40],
      hx: ['Her husband says this is her first pregnancy.', 'Her husband says her last prenatal visit was three weeks ago.'],
      see: ['A glass of water is spilled on the carpet beside her.'] },
    // the newborn: every heart rate sits on a resuscitation cutoff (60, 80, 100), and any word about the mother or the
    // pregnancy would turn the picture into the birth (the care layer reads "pregnan"), so it plays as written
    s18: {},
    s19: { age: [20, 50],
      hx: ['Dispatch adds that a store employee called it in.'],
      see: ['A shopping bag has spilled beside the car.'] },
    s20: { age: [18, 35],
      say: ['She says, \'Honestly, this is all a big misunderstanding.\''],
      hx: ['Her roommate says she has seemed down since she lost her job last month.', 'Her roommate says she has been seeing a counselor.'],
      see: ['A textbook lies open on her desk.'] },
    s21: { age: [22, 42],
      hx: ['A bystander says he was at a party down the street earlier.'],
      see: ['One of his shoes is lying in the road.'] },
    s22: { age: [30, 62], swap: true,
      hx: ['Staff say he has lived at the home for six years.', 'Staff say he likes to watch the news every evening.'],
      see: ['His room is tidy and his bed is made.'] },
    s23: { age: [25, 62], swap: true,
      hx: ['A volunteer says he ran past the last water station without stopping.', 'His race bib says this is his first marathon.'],
      see: ['His race bib is soaked through.'] },
    s24: { age: [76, 94], hr: false, bp: false,
      hx: ['Her daughter says she still drives herself to church every Sunday.', 'Her daughter says she has lived alone since her husband died.'],
      see: ['A dish towel is on the floor near the wet patch.'] },
    s25: { hx: ['The father says the family dog has been sleeping all day.', 'The father says they have had the windows shut all week because of the cold.'],
      see: ['Coats are piled by the door.'] }
  };

  /* ---- vitals: one shift per measure, kept only if no value crosses a cutoff ---- */
  var CUT = {
    hr: [40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 180, 200, 220],
    sys: [70, 80, 90, 100, 110, 120, 140, 160, 180, 200],
    dia: [40, 50, 60, 80, 90, 100, 110, 120],
    rr: [6, 8, 10, 12, 15, 16, 20, 24, 25, 30, 40, 50, 60],
    spo2: [85, 88, 90, 92, 94, 95, 96, 100.5],
    temp: [97, 100.4, 102, 103, 104, 105, 106]
  };
  var STEPS = { hr: [2, 4, 6], sys: [2, 4, 6, 8], dia: [2, 4], rr: [1, 2], spo2: [1], temp: [0.2, 0.4] };
  function fits(vals, d, cuts){
    // the same side of every cutoff, and a value sitting exactly on one stays on it (the monitor calls HR and RR high
    // only above its band's top, so 20 and 21 differ on screen)
    return vals.every(function(v){ var w = v + d; return cuts.every(function(t){ return (v < t) === (w < t) && (v <= t) === (w <= t); }) && w > 0; });
  }
  function chooseShift(r, vals, k){
    if(!vals.length) return 0;
    var opts = [];
    STEPS[k].forEach(function(s){ opts.push(s, -s); });
    for(var i = opts.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
    for(var n = 0; n < opts.length; n++) if(fits(vals, opts[n], CUT[k])) return opts[n];
    return 0;
  }
  var T1 = function(x){ return (Math.round(x * 10) / 10).toFixed(1); };
  /* Every vitals line and every number the words quote, read and rewritten in one place. */
  var PAT = {
    vit: [
      [/\b(HR )(\d+)/g, [null, 'hr']],
      [/\b(BP )(\d+)(\/)(\d+)/g, [null, 'sys', null, 'dia']],
      [/\b(RR (?:assisted at |~)?)(\d+)/g, [null, 'rr']],
      [/(SpO(?:₂|2) )(\d+)(%)/g, [null, 'spo2', null]],
      [/\b(Temp )(\d+\.\d)/g, [null, 'temp']]
    ],
    txt: [
      [/\b(pulse (?:is|of) )(\d+)/g, [null, 'hr']],
      [/\b(pressure is )(\d+)( systolic)/g, [null, 'sys', null]],
      [/\b(blood pressure is )(\d+)(\/)(\d+)/g, [null, 'sys', null, 'dia']],
      [/\b(respiratory rate of )(\d+)/g, [null, 'rr']],
      [/\b(saturation of )(\d+)(%)/g, [null, 'spo2', null]],
      [/\b([Tt]emperature of )(\d+\.\d)/g, [null, 'temp']]
    ]
  };
  function eachNum(str, pats, fn){
    pats.forEach(function(p){
      str = str.replace(p[0], function(){
        var g = [].slice.call(arguments, 1, 1 + p[1].length);
        return g.map(function(x, i){ var k = p[1][i]; return k ? fn(k, +x) : x; }).join('');
      });
    });
    return str;
  }

  /* ---- sex: every male word to its female word, case kept ---- */
  var SWAP = { he: 'she', him: 'her', his: 'her', himself: 'herself', man: 'woman', boy: 'girl', son: 'daughter', father: 'mother',
    dad: 'mom', husband: 'wife', brother: 'sister', sir: 'ma\'am', male: 'female' };
  var SWAP_RE = /\b(he|him|his|himself|man|boy|son|father|dad|husband|brother|sir|male)\b/gi;
  function swap(s){
    return s.replace(SWAP_RE, function(w){
      var f = SWAP[w.toLowerCase()];
      return w === w.toUpperCase() && w.length > 1 ? f.toUpperCase() : w[0] === w[0].toUpperCase() ? f[0].toUpperCase() + f.slice(1) : f;
    });
  }
  var WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function cap(w){ return w[0].toUpperCase() + w.slice(1); }

  /* Walk every string of a call (title, blurb, each node's text and vitals, each choice and consequence). */
  function walk(c, fn){
    c.title = fn(c.title, 'title'); c.blurb = fn(c.blurb, 'blurb');
    Object.keys(c.nodes).forEach(function(k){
      var n = c.nodes[k];
      if(n.text) n.text = fn(n.text, 'text');
      if(n.vitals) n.vitals = fn(n.vitals, 'vitals');
      (n.choices || []).forEach(function(ch){ ch.text = fn(ch.text, 'choice'); if(ch.consequence) ch.consequence = fn(ch.consequence, 'text'); });
    });
  }

  function vary(orig, seed){
    var c = JSON.parse(JSON.stringify(orig));
    if(!seed) return c;
    var sp = VARY[c.id] || {}, r = rng(seed), notes = [];
    var start = c.nodes[c.startNode];
    // the age written in the opening ("28-year-old", "3-month-old")
    var am = /\b(\d+)-(year|month)-old\b/.exec(start.text);
    var months = am ? (am[2] === 'month' ? +am[1] : +am[1] * 12) : null;
    if(sp.age && am){
      var n = sp.age[0] + Math.floor(r() * (sp.age[1] - sp.age[0] + 1)), unit = am[2], old = +am[1];
      // never leave the written age's row of the monitor's table (scenario-monitor.js REF), or its flags would change
      if(band(unit === 'month' ? n : n * 12) !== band(months)) n = old;
      if(n !== old){
        var re = new RegExp('\\b' + old + '-' + unit + '-old\\b', 'g');
        var wre = WORDS[old] ? new RegExp('\\b' + cap(WORDS[old]) + '-' + cap(unit) + '-Old\\b', 'g') : null;
        walk(c, function(s){ s = s.replace(re, n + '-' + unit + '-old'); return wre && WORDS[n] ? s.replace(wre, cap(WORDS[n]) + '-' + cap(unit) + '-Old') : s; });
        months = unit === 'month' ? n : n * 12;
        // "a 8-year-old" reads "an 8-year-old", "an 76-year-old" reads "a 76-year-old"
        var vowel = /^(8|11|18|8\d)$/.test(String(n));
        walk(c, function(s){ return s.replace(new RegExp('\\b([Aa])n? (?=' + n + '-' + unit + '-old)', 'g'), function(m, a){ return a + (vowel ? 'n ' : ' '); }); });
      }
      notes.push(n + (unit === 'month' ? ' months' : ''));
    }
    // the words at the start, written in the call's own sex (a swap below rewrites them with everything else)
    var add = [];
    if(sp.say && r() < 0.75) add.push(pick(r, sp.say));
    if(sp.hx && r() < 0.7) add.push(pick(r, sp.hx));
    if(sp.see && r() < 0.6) add.push(pick(r, sp.see));
    if(add.length) start.text += ' ' + add.join(' ');
    if(sp.swap && r() < 0.5){ walk(c, swap); notes.push('female'); }
    // vitals: collect every value of each measure, then one shift each
    var vals = { hr: [], sys: [], dia: [], rr: [], spo2: [], temp: [] };
    walk(JSON.parse(JSON.stringify(c)), function(s, kind){
      var collect = function(k, v){ vals[k].push(v); return ''; };
      if(kind === 'vitals') eachNum(s, PAT.vit, collect);
      else if(kind !== 'title' && kind !== 'blurb') eachNum(s, PAT.txt, collect);
      return s;
    });
    var kid = months != null && months < 144, d = {};
    Object.keys(vals).forEach(function(k){
      d[k] = (k === 'hr' && sp.hr === false) || ((kid || sp.bp === false) && (k === 'sys' || k === 'dia')) ? 0 : chooseShift(r, vals[k], k);
    });
    var put = function(k, v){ return k === 'temp' ? T1(v + d.temp) : String(v + d[k]); };
    walk(c, function(s, kind){
      if(kind === 'vitals') return eachNum(s, PAT.vit, put);
      if(kind === 'title' || kind === 'blurb') return s;
      return eachNum(s, PAT.txt, put);
    });
    c._vary = { seed: seed, shift: d, notes: notes };
    return c;
  }

  var ORIG = {};
  function apply(list, id, seed){
    var i = -1;
    for(var k = 0; k < list.length; k++) if(list[k].id === id){ i = k; break; }
    if(i < 0) return null;
    if(!ORIG[id]) ORIG[id] = JSON.parse(JSON.stringify(list[i]));
    if(seed == null) seed = 1 + Math.floor(Math.random() * 999999);
    var v = vary(ORIG[id], seed), tgt = list[i];
    Object.keys(tgt).forEach(function(key){ delete tgt[key]; });
    Object.keys(v).forEach(function(key){ tgt[key] = v[key]; });
    return { seed: seed };
  }

  window.NremtScenarioVary = { apply: apply, pure: { vary: vary, VARY: VARY, CUT: CUT, swap: swap, rng: rng } };
})();
