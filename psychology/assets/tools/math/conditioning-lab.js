/* Conditioning lab model: ApPsychMath.conditioningLab (docs/appsych-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (docs/appsych-briefs/t3.md). Pure functions, no
   DOM, so the validator (scripts/lib/appsych-tool-checks/conditioning-lab.mjs)
   and the test (scripts/test/appsych-tool-conditioning-lab.test.mjs) run
   exactly this code.

   Two teaching models, said so on the page (illustrative numbers, the
   published shapes):
   Classical conditioning. A trial is "tone + food" (pairing), "tone alone"
     or a rest. The strength of the tone-food association V moves toward 1
     on a pairing and toward 0 on tone alone (the Rescorla-Wagner update
     with one rate), so acquisition rises fast then levels and extinction
     falls the same way. A rest after extinction brings part of the response
     back: spontaneous recovery. The CR (drops of saliva) is 12 x V, so a
     student reads a real-looking graph.
   Operant schedules. A rat in a Skinner box presses a lever; a seeded run
     of one simulated session decides when each press is reinforced under the
     schedule, and the cumulative record (total presses against time) is
     drawn from the presses themselves: fixed-ratio pause-then-run steps,
     variable-ratio steep and steady, fixed-interval scallops, variable-
     interval slow and steady. The response rates are typical relative
     rates, not data from one study (Ferster & Skinner, 1957, for the
     shapes).

     classical(trials, opts) -> { v: [...], cr: [...] } strength and CR per trial
     SCHEDULES                 { k, name, short, ratio|interval, fixed }
     session(k, seed, minutes) -> { presses: [t...], rewards: [t...] } in seconds
     cumulative(presses, minutes, step) -> [[minute, total], ...]
     SCENARIOS                 fresh classical conditioning stories (UCS, UCR,
                               NS/CS, CR) for the label drill
     OPERANT                   operant stories with the consequence: what is
                               added or removed, and whether the behavior
                               goes up or down
     generate(rng, ctx, type)  the drills:
       labels    a fresh story: name the UCS, the CS, the CR (and the UCR)
       phases    a classical record: read the CR, name the phase (acquisition,
                 extinction, spontaneous recovery), the mean CR of a block
       schedule  a scenario: which schedule, which cumulative record shape,
                 which is most resistant to extinction
       operant   a consequence: positive or negative, reinforcement or
                 punishment (negative reinforcement is not punishment) */
(function(G){
  'use strict';
  var M = G.ApPsychMath;
  if(!M) return;
  function S(){ return M.Stats(); }
  function E(fn, args){ return S().evaluate({ fn: fn, args: args }); }

  /* ------------------------------------------------- classical model */
  var RATE = 0.3, MAXCR = 12, RECOVER = 0.45;
  /* trials: a list of 'pair' | 'tone' | 'rest'. Returns V after each trial
     and the CR the tone alone would bring then (pairing trials too: the
     drops measured as the tone starts, before the food). A 'rest' gives
     back RECOVER of what extinction took away (spontaneous recovery), so
     the first tone after it brings more drops than the last one before it,
     however short the extinction was (the old rule, a climb toward a fixed
     share of the peak, showed FEWER drops after a rest that followed only a
     few tone-alone trials). The recovered level is the ceiling for the next
     rest, so each later recovery is smaller; two rests in a row count once. */
  /* The drops on a trial are measured as the tone starts, before any food, so they come from the association
     BEFORE that trial's update: 0 on the first pairing, the end-of-acquisition level on the first tone-alone
     trial, the recovered level on the first tone after a rest (review fix M2, 2026-12-23). pre[i] is that value;
     v[i] is the association after trial i. On a rest, cr and pre give what the next tone would bring. */
  function classical(trials){
    var V = 0, peak = 0, rested = false, v = [], cr = [], pre = [];
    (trials || []).forEach(function(t){
      var V0 = V;
      if(t === 'pair'){ V = V + RATE * (1 - V); if(V > peak) peak = V; rested = false; }
      else if(t === 'tone'){ V = V + RATE * (0 - V); rested = false; }
      else if(t === 'rest'){ if(!rested && V < peak){ V = V + RECOVER * (peak - V); peak = V; } rested = true; V0 = V; }
      v.push(V); pre.push(V0); cr.push(MAXCR * V0);
    });
    return { v: v, cr: cr, pre: pre };
  }
  var CS_AT = 0.25;
  /* The phases of a run of trials, as Explore names them: pairings are acquisition; a tone alone after pairings is
     extinction; the first tone after a rest that followed extinction is spontaneous recovery; a tone alone before
     any pairing is 'pre' (a neutral tone, no phase; review M3). [{ ph, a, b }] with trials numbered without rests. */
  function segments(list){
    var out = [], cur = null, n = 0, lastKind = null, afterRest = false, hadExt = false, hadPair = false;
    list.forEach(function(t){
      if(t === 'rest'){ afterRest = true; cur = null; return; }
      n++;
      if(t === 'pair') hadPair = true;
      var ph = t === 'pair' ? 'acq' : !hadPair ? 'pre' : (afterRest && hadExt) ? 'rec' : 'ext';
      if(t === 'tone' && ph === 'ext') hadExt = true;
      if(ph === 'rec' && cur && cur.ph === 'rec') ph = 'ext';
      if(!cur || cur.ph !== ph){ cur = { ph: ph, a: n, b: n }; out.push(cur); } else cur.b = n;
      afterRest = false; lastKind = t;
    });
    void lastKind;
    return out;
  }
  /* --------------------------------------------------- operant model */
  var SCHEDULES = [
    { k: 'fr', name: 'Fixed-ratio', short: 'FR 30', fixed: true, ratio: 30, how: 'a reward after every 30th press', shape: 'Steady runs of pressing with a short pause after each reward (stair steps)' },
    { k: 'vr', name: 'Variable-ratio', short: 'VR 30', fixed: false, ratio: 30, how: 'a reward after 30 presses on average, a different number each time', shape: 'The steepest line, steady with almost no pauses' },
    { k: 'fi', name: 'Fixed-interval', short: 'FI 60 s', fixed: true, interval: 60, how: 'the first press after each 60 seconds is rewarded', shape: 'Scallops: few presses after a reward, faster and faster as the time comes near' },
    { k: 'vi', name: 'Variable-interval', short: 'VI 60 s', fixed: false, interval: 60, how: 'the first press after a varying time (60 seconds on average) is rewarded', shape: 'A slow, steady line with no pauses' }
  ];
  function schedOf(k){ return SCHEDULES.filter(function(s){ return s.k === k; })[0]; }
  /* One simulated session, second by second. Rates are presses per second:
     FR and VR are high (ratio schedules pay for responding), FR pauses after
     each reward; FI rises from near zero to fast across each interval; VI is
     moderate and steady. Variable requirements are drawn from a uniform
     range around the mean so the average is the schedule's number. */
  function session(k, seed, minutes){
    var r = M.rng(seed || 1), sc = schedOf(k), T = (minutes || 10) * 60, presses = [], rewards = [];
    var count = 0, need = sc.ratio ? (sc.fixed ? sc.ratio : r.int(2, 2 * sc.ratio - 2)) : 0, last = 0, avail = sc.interval ? (sc.fixed ? sc.interval : 6 + r() * (2 * sc.interval - 12)) : 0, pauseTo = 0;
    for(var t = 0; t < T; t += 0.5){
      var rate;
      if(k === 'fr') rate = t < pauseTo ? 0 : 1.5;
      else if(k === 'vr') rate = 1.7;
      else if(k === 'fi'){ var f = Math.min(1, (t - last) / sc.interval); rate = 0.02 + 1.3 * Math.pow(f, 2.4); }
      else rate = 0.55;
      if(r() < rate * 0.5){
        presses.push(t); count++;
        var win = false;
        if(sc.ratio && count >= need){ win = true; count = 0; need = sc.fixed ? sc.ratio : r.int(2, 2 * sc.ratio - 2); }
        if(sc.interval && t - last >= avail){ win = true; avail = sc.fixed ? sc.interval : 6 + r() * (2 * sc.interval - 12); }
        if(win){ rewards.push(t); last = t; if(k === 'fr') pauseTo = t + 8 + r() * 8; }
      }
    }
    return { presses: presses, rewards: rewards, minutes: minutes || 10 };
  }
  function cumulative(presses, minutes, step){
    step = step || 0.25; var out = [], i = 0;
    for(var m = 0; m <= minutes + 1e-9; m += step){ while(i < presses.length && presses[i] <= m * 60) i++; out.push([M.round(m, 2), i]); }
    return out;
  }

  /* ---------------------------------------------------------- stories */
  /* Classical conditioning stories: the UCS triggers the UCR with no learning; the CS was neutral until it came
     just before the UCS. {w} is the person (a name from NAMES, so the same scene comes with different people); sim
     is a stimulus like the CS (for generalization and discrimination). */
  var NAMES = ['Ana', 'Marco', 'Priya', 'Theo', 'Grace', 'Diego', 'Mei', 'Omar', 'Lucia', 'Sam', 'Aisha', 'Noah', 'Hana', 'Mateo', 'Jada', 'Kofi',
    'Elena', 'Ines', 'Ravi', 'Zoe', 'Tariq', 'Leah', 'Bo', 'Nia'];
  var SCENARIOS = [
    { k: 'dentist', ucs: 'the drill touching a nerve', ucr: 'flinching in pain', cs: 'the whine of the dentist’s drill', cr: 'flinching at the whine', sim: 'the whine of a coffee grinder', story: 'Every time the dentist’s drill touched a nerve, {w} flinched in pain. The drill always whined first. Now {w} flinches as soon as the whine starts, before anything touches the tooth.' },
    { k: 'taste', ucs: 'the stomach virus', ucr: 'nausea from the virus', cs: 'the taste of the mango smoothie', cr: 'nausea at the taste of mango smoothie', sim: 'the taste of a peach smoothie', story: '{w} drank a mango smoothie an hour before a stomach virus made {w} sick. {w} knows the virus caused it, but now the taste of a mango smoothie brings on nausea.' },
    { k: 'alarm', ucs: 'the loud fire alarm', ucr: 'jumping and a racing heart', cs: 'the click the speaker makes', cr: 'a racing heart at the click', sim: 'the click of a pen', story: 'In {w}’s dorm the fire alarm speaker clicks just before the blaring alarm goes off during drills, and the blare makes {w} jump. Now {w}’s heart races at the click, even when no alarm follows.' },
    { k: 'cat', ucs: 'the taste of the canned food', ucr: 'salivating at the food', cs: 'the whir of the can opener', cr: 'salivating at the whir', sim: 'the whir of a blender', story: '{w}’s cat gets canned food every evening, and the food in its mouth makes it salivate. The can opener always whirs just before. Now the cat salivates at the whir of the can opener, even when {w} is opening beans.' },
    { k: 'perfume', ucs: 'a hug from a grandparent', ucr: 'feeling warm and calm', cs: 'the smell of the grandparent’s perfume', cr: 'feeling calm at that smell', sim: 'a perfume with a similar smell', story: '{w}’s grandparent always wore the same perfume and hugged {w} tightly at every visit, which made {w} feel warm and calm. Years later a stranger walks by wearing that perfume and {w} suddenly feels calm.' },
    { k: 'ringtone', ucs: 'being yelled at by the boss', ucr: 'anxiety from the yelling', cs: 'the boss’s ringtone', cr: 'anxiety at the ringtone', sim: 'a ringtone with a similar tune', story: '{w}’s boss often called to yell, which made {w} anxious. The phone played a special ringtone for her calls. Now {w} feels anxious at that ringtone, even on someone else’s phone.' },
    { k: 'thunder', ucs: 'the loud crack of thunder', ucr: 'startling at the noise', cs: 'the flash of lightning', cr: 'startling at the flash', sim: 'a camera flash', story: 'During summer storms the crack of thunder always made {w}’s dog startle, and a flash of lightning always came just before it. Now the dog startles at the flash itself, before any sound.' },
    { k: 'shot', ucs: 'the sting of the needle', ucr: 'crying in pain', cs: 'the sight of a white coat', cr: 'crying at a white coat', sim: 'a pharmacist’s white jacket', story: 'At every checkup, a doctor in a white coat gave baby {w} a shot, and the sting made {w} cry. Now {w} starts crying as soon as anyone in a white coat walks in.' },
    { k: 'lunchbell', ucs: 'the taste of lunch', ucr: 'salivating at the food', cs: 'the 11:30 bell', cr: 'salivating at the bell', sim: 'the bell between morning classes', story: 'At {w}’s school the 11:30 bell rings right before lunch, and the food makes {w}’s mouth water. Now {w}’s mouth waters when the 11:30 bell rings, even on a day {w} skips lunch.' },
    { k: 'coffee', ucs: 'the caffeine in the coffee', ucr: 'feeling alert from the caffeine', cs: 'the smell of coffee brewing', cr: 'feeling alert at the smell', sim: 'the smell of roasted nuts', story: 'Every morning {w} brews coffee, and the caffeine makes {w} alert. Lately {w} feels more awake as soon as the smell of brewing coffee fills the kitchen, before taking a sip.' },
    { k: 'balloon', ucs: 'the loud pop of a balloon', ucr: 'jumping and crying at the bang', cs: 'the sight of a balloon', cr: 'crying at the sight of a balloon', sim: 'a big beach ball', story: 'At a birthday party, balloons kept popping near toddler {w}, and each bang made {w} jump and cry. Now {w} cries at the sight of a balloon, even one that is not popping.' },
    { k: 'microwave', ucs: 'the taste of warm food', ucr: 'salivating at the food', cs: 'the microwave’s beep', cr: 'salivating at the beep', sim: 'the oven’s beep', story: '{w} warms the dog’s dinner in the microwave, and the food makes the dog salivate. The microwave always beeps first. Now the dog salivates at the beep, even when {w} heats up soup.' },
    { k: 'carsick', ucs: 'the car’s winding motion', ucr: 'nausea from the motion', cs: 'the pine smell of the air freshener', cr: 'nausea at the pine smell', sim: 'the smell of a pine candle', story: 'On a long, winding drive, the motion made {w} carsick. The car had a pine air freshener. Now the pine smell alone makes {w} feel queasy, even in a parked car.' },
    { k: 'icecream', ucs: 'the taste of ice cream', ucr: 'salivating at the taste', cs: 'the ice cream truck’s song', cr: 'salivating at the song', sim: 'a music box playing a similar tune', story: 'All summer, {w} bought ice cream whenever the truck came by playing its song, and the taste made {w}’s mouth water. Now {w}’s mouth waters at the first notes of the song.' },
    { k: 'chemo', ucs: 'the chemotherapy drug', ucr: 'nausea from the drug', cs: 'the smell of the clinic’s waiting room', cr: 'nausea at the clinic smell', sim: 'the smell of a doctor’s office', story: 'During treatment, the chemotherapy drug made {w} nauseous each time. Every session started in the same waiting room. Now the smell of that waiting room makes {w} nauseous before any drug is given.' },
    { k: 'fireworks', ucs: 'the boom of the firework', ucr: 'flinching at the boom', cs: 'the rising whistle', cr: 'flinching at the whistle', sim: 'a teakettle’s whistle', story: 'At a fireworks show, each firework whistled as it rose and then exploded with a boom that made {w} flinch. By the end of the show {w} flinches at the whistle, before the boom.' },
    { k: 'lemon', ucs: 'lemon juice on the tongue', ucr: 'salivating at the sour taste', cs: 'the sound of a knife slicing a lemon', cr: 'salivating at the slicing sound', sim: 'the sound of a knife slicing an apple', story: '{w} tastes a slice of lemon every time a recipe needs one, and the sour juice makes {w}’s mouth water. Now just hearing the knife slice a lemon makes {w}’s mouth water.' },
    { k: 'garage', ucs: 'being petted by its owner', ucr: 'excitement at the petting', cs: 'the rumble of the garage door', cr: 'excitement at the rumble', sim: 'the rumble of a passing truck', story: 'When {w} comes home from work, the first thing {w} does is pet the dog, which gets the dog excited. The garage door always rumbles first. Now the dog gets excited at the rumble of the garage door.' },
    { k: 'eyeblink', ucs: 'a puff of air on the eye', ucr: 'blinking at the puff', cs: 'a soft tone', cr: 'blinking at the tone', sim: 'a slightly higher tone', story: 'In a lab study, {w} heard a soft tone and, half a second later, felt a puff of air on the eye, which made {w} blink. After many pairings, {w} blinks at the tone, before the puff.' },
    { k: 'coaster', ucs: 'the sudden drop', ucr: 'a lurching stomach', cs: 'the clacking of the chain lift', cr: 'a lurching stomach at the clacking', sim: 'the clacking of a train on its tracks', story: 'Every ride on {w}’s favorite roller coaster starts with the clacking of the chain lift, then a sudden drop that makes {w}’s stomach lurch. Now {w}’s stomach lurches at the clacking alone, even in a video.' },
    { k: 'treats', ucs: 'the taste of a treat', ucr: 'salivating at the treat', cs: 'the crinkle of the treat bag', cr: 'salivating at the crinkle', sim: 'the crinkle of a chip bag', story: '{w} gives the dog a treat after every walk, and the treat makes the dog salivate. The treat bag crinkles as it opens. Now the dog salivates at the crinkle.' },
    { k: 'turbulence', ucs: 'the plane’s sudden bumps', ucr: 'gripping the armrest in fear', cs: 'the seatbelt chime', cr: 'gripping the armrest at the chime', sim: 'a doorbell’s chime', story: 'On a stormy flight, the seatbelt sign chimed each time, just before the plane bounced in turbulence, and {w} gripped the armrest in fear. On the next flight, {w} grips the armrest at the chime, in smooth air.' },
    { k: 'flash', ucs: 'the bright camera flash', ucr: 'blinking at the flash', cs: 'the photographer saying “cheese”', cr: 'blinking at “cheese”', sim: 'someone saying “cheers”', story: 'At picture day, the photographer said “cheese” right before each bright flash, and the flash made {w} blink. Now {w} blinks as soon as the photographer says “cheese”.' },
    { k: 'aquarium', ucs: 'the food flakes in the water', ucr: 'darting up to eat', cs: 'the tank light switching on', cr: 'darting up when the light switches on', sim: 'the room light switching on', story: '{w} feeds the fish each morning right after switching on the tank light, and the fish dart up to eat the flakes. Now the fish dart to the surface as soon as the tank light switches on.' }
  ];
  /* Operant consequences: who does what, what follows (added or removed), and which way the behavior goes. */
  var OPERANT = [
    { b: 'buckles the seatbelt', c: 'the car’s beeping stops', add: false, up: true, who: 'A driver' },
    { b: 'cleans the room', c: 'the parents give extra screen time', add: true, up: true, who: '{w}' },
    { b: 'texts during class', c: 'the teacher takes the phone for the day', add: false, up: false, who: '{w}' },
    { b: 'talks back', c: 'extra chores are assigned', add: true, up: false, who: '{w}' },
    { b: 'takes an aspirin for a headache', c: 'the headache goes away', add: false, up: true, who: '{w}' },
    { b: 'finishes homework early', c: 'the reminders to do it stop', add: false, up: true, who: '{w}' },
    { b: 'touches the hot stove', c: 'a painful burn follows', add: true, up: false, who: 'A toddler' },
    { b: 'comes home after curfew', c: 'the car keys are taken away for a week', add: false, up: false, who: '{w}' },
    { b: 'answers a question in class', c: 'the teacher praises the answer', add: true, up: true, who: '{w}' },
    { b: 'leaves a dirty dish on the table', c: 'a roommate leaves an angry note', add: true, up: false, who: '{w}' },
    { b: 'puts on sunscreen', c: 'the painful sunburns stop', add: false, up: true, who: '{w}' },
    { b: 'shares toys with a sibling', c: 'a parent gives a sticker', add: true, up: true, who: '{w}' },
    { b: 'speeds on the highway', c: 'a fine arrives in the mail', add: true, up: false, who: 'A driver' },
    { b: 'hits a classmate', c: 'recess is taken away', add: false, up: false, who: '{w}' },
    { b: 'turns in a paper on time', c: 'the late penalty is waived', add: false, up: true, who: '{w}' },
    { b: 'pulls on the leash', c: 'the walk stops until the dog sits', add: false, up: false, who: 'A dog' },
    { b: 'sits on command', c: 'the trainer gives a treat', add: true, up: true, who: 'A puppy' },
    { b: 'wears noise-canceling headphones on the bus', c: 'the loud chatter fades away', add: false, up: true, who: '{w}' },
    { b: 'swears at the dinner table', c: 'the dessert is taken away', add: false, up: false, who: '{w}' },
    { b: 'jaywalks', c: 'a police officer gives a ticket', add: true, up: false, who: '{w}' },
    { b: 'practices piano every day', c: 'the music teacher adds a gold star to the chart', add: true, up: true, who: '{w}' },
    { b: 'checks email during a meeting', c: 'the manager adds an extra report to the week', add: true, up: false, who: 'An employee' },
    { b: 'cries in the grocery store', c: 'a parent hands over candy', add: true, up: true, who: 'A child' },
    { b: 'hands over candy to a crying child', c: 'the crying stops', add: false, up: true, who: 'A parent', after: 'the parent gives in more and more often' },
    { b: 'presses the snooze button', c: 'the blaring alarm goes quiet', add: false, up: true, who: '{w}' },
    { b: 'breaks curfew again', c: 'the weekend sleepover is canceled', add: false, up: false, who: '{w}' },
    { b: 'chews on the couch', c: 'the owner sprays a bitter taste on it', add: true, up: false, who: 'A puppy' },
    { b: 'shows up to practice early', c: 'the coach stops making the player run laps', add: false, up: true, who: '{w}' },
    { b: 'forgets to feed the fish', c: 'the allowance is cut that week', add: false, up: false, who: '{w}' },
    { b: 'helps a neighbor carry groceries', c: 'the neighbor bakes cookies as thanks', add: true, up: true, who: '{w}' },
    { b: 'leaves the lights on', c: 'a parent adds a chore', add: true, up: false, who: '{w}' },
    { b: 'takes the stairs instead of the crowded elevator', c: 'the cramped, stuffy ride is avoided', add: false, up: true, who: '{w}' },
    { b: 'interrupts the teacher', c: 'the student loses a seat with friends', add: false, up: false, who: '{w}' },
    { b: 'logs a workout', c: 'the fitness app awards a badge', add: true, up: true, who: '{w}' },
    { b: 'scratches at the door', c: 'the owner scolds loudly', add: true, up: false, who: 'A cat' },
    { b: 'cleans up after dinner', c: 'the nagging from a parent stops', add: false, up: true, who: '{w}' }
  ];
  var OP_NAMES = { 'true,true': 'Positive reinforcement', 'false,true': 'Negative reinforcement', 'true,false': 'Positive punishment', 'false,false': 'Negative punishment' };

  /* ----------------------------------------------------------- drills */
  // Practice skills: 1.A apply a concept to a scenario; 3.A read a graph;
  // 3.B calculate central tendency.
  var SK = { after: '1.A', ucs: '1.A', ucr: '1.A', cs: '1.A', cr: '1.A', read: '3.A', phase: '1.A', mean: '3.B', recov: '1.A', sched: '1.A', shape: '3.A', resist: '1.A', addrem: '1.A', updown: '1.A', name: '1.A' };
  function step(key, label, o){ var s = { key: key, label: label, practice: SK[key] || '1.A' }; for(var k in o) s[k] = o[k]; return s; }
  function num(key, label, answer, d, o){
    o = o || {};
    var abs = Math.max(o.abs || 0, 0.6 * Math.pow(10, -d));
    return step(key, label, { kind: 'num', d: d, unit: o.unit, hint: o.hint, cell: M.cell(answer, 1e-6, o.mistakes || [], abs) });
  }
  function choice(key, label, opts){
    return step(key, label, { kind: 'choice', options: opts.map(function(x){ return x[0]; }), why: opts.map(function(x){ return x[1]; }), correct: 0 });
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function f1(x){ return M.minus(M.fixed(x, 1)); }

  function fill(t, w){ return t.replace(/\{w\}/g, w); }
  var PROC = {
    gen: { name: 'Generalization', why: 'A stimulus similar to the CS now brings the response too.' },
    dis: { name: 'Discrimination', why: 'The response comes to the CS but not to a similar stimulus that was never paired with the UCS.' },
    ext: { name: 'Extinction', why: 'The CS keeps coming without the UCS, so the CR fades.' },
    rec: { name: 'Spontaneous recovery', why: 'After a pause, the extinguished CR comes back, weaker.' }
  };
  function genLabels(r, c){
    var pool = c.scenes ? SCENARIOS.filter(function(s){ return c.scenes.indexOf(s.k) > -1; }) : SCENARIOS, sc = r.pick(pool), w = r.pick(NAMES);
    var all = { ucs: sc.ucs, ucr: sc.ucr, cs: sc.cs, cr: sc.cr };
    var NAMES4 = { ucs: 'unconditioned stimulus (UCS)', ucr: 'unconditioned response (UCR)', cs: 'conditioned stimulus (CS)', cr: 'conditioned response (CR)' };
    var WHY = {
      ucs: 'The UCS triggers the response with no learning: ' + sc.ucs + '.',
      ucr: 'The UCR is the unlearned response to the UCS: ' + sc.ucr + '.',
      cs: 'The CS was neutral at first and now triggers the response because it was paired with the UCS: ' + sc.cs + '.',
      cr: 'The CR is the learned response to the CS alone: ' + sc.cr + '.'
    };
    function ask(key, q){
      var opts = [[cap(all[key]) + '.', WHY[key]]];
      ['ucs', 'ucr', 'cs', 'cr'].filter(function(k){ return k !== key; }).forEach(function(k){ opts.push([cap(all[k]) + '.', 'That is the ' + NAMES4[k] + '. ' + WHY[k]]); });
      return choice(key, q, opts);
    }
    var order = M.shuffle(r, ['ucs', 'cs', 'cr']).concat(r() < 0.5 ? ['ucr'] : []);
    var Q = { ucs: 'What is the unconditioned stimulus (UCS)?', ucr: 'What is the unconditioned response (UCR)?', cs: 'What is the conditioned stimulus (CS)?', cr: 'What is the conditioned response (CR)?' };
    var text = '<p>' + fill(sc.story, w) + '</p>';
    var steps = order.map(function(k){ return ask(k, Q[k]); });
    // Half the time, one more step: what happens next (generalization, discrimination, extinction or recovery).
    var proc = null;
    if(r() < 0.5){
      proc = r.pick(['gen', 'dis', 'ext', 'rec']);
      var crBare = sc.cr.replace(/ at .*$/, '');
      var next = {
        gen: 'Later, ' + w + ' notices the same reaction to ' + sc.sim + ', which was never paired with ' + sc.ucs + '.',
        dis: 'Later, ' + sc.sim + ' brings no reaction at all, while ' + sc.cs + ' still does.',
        ext: 'Then, for weeks, ' + sc.cs + ' keeps coming without ' + sc.ucs + ', and the reaction to it grows weaker and weaker until it stops.',
        rec: 'After weeks of ' + sc.cs + ' without ' + sc.ucs + ', the reaction had stopped. After a long break, ' + sc.cs + ' brings back a weaker version of it.'
      }[proc];
      text += '<p>' + next + '</p>';
      steps.push(choice('after', 'Which process does the last part of the story show?', [[PROC[proc].name + '.', PROC[proc].why]].concat(['gen', 'dis', 'ext', 'rec'].filter(function(x){ return x !== proc; }).map(function(x){ return [PROC[x].name + '.', PROC[x].why.replace(/\.$/, '') + '; that is not what happens here.']; }))));
      void crBare;
    }
    var sol = [
      'UCS: ' + sc.ucs + ' (no learning needed). UCR: ' + sc.ucr + '.',
      'CS: ' + sc.cs + ' (neutral until it was paired with the UCS). CR: ' + sc.cr + '.',
      'The UCR and CR are the same kind of response: what differs is what triggers it, the UCS (unlearned) or the CS (learned).' + (proc ? ' The last part shows ' + PROC[proc].name.toLowerCase() + '.' : '')
    ];
    return { ctx: c.id, topic: c.topic, type: 'labels', text: text, steps: steps, solution: sol, given: { scene: sc.k, order: order, who: w, proc: proc },
      figure: { kind: 'labels', scene: sc.k } };
  }

  /* A classical record: acquisition (6 to 12 pairings), extinction (6 to 12 tone-alone trials), a rest, then 2 to 4
     tone-alone trials. The stimulus is a tone, a bell, a light or a metronome. */
  var STIMS = [['tone', 'the tone sounded', 'hears a tone'], ['bell', 'the bell rang', 'hears a bell'], ['light', 'the light came on', 'sees a light come on'], ['metronome', 'the metronome ticked', 'hears a metronome tick']];
  function record(r, c){
    var nA = r.int(6, 12), nE = r.int(6, 12), nR = r.int(2, 4), trials = [];
    for(var i = 0; i < nA; i++) trials.push('pair');
    for(var j = 0; j < nE; j++) trials.push('tone');
    trials.push('rest');
    for(var k = 0; k < nR; k++) trials.push('tone');
    // a little reading noise, none on a tone that has never been paired (it brings no drops at all)
    var cr = classical(trials).cr.map(function(v){ return v === 0 ? 0 : Math.max(0, Math.round(v + (r() - 0.5) * 1.2)); });
    return { trials: trials, cr: cr, nA: nA, nE: nE, nR: nR };
  }
  function recordOk(rec){
    var v = rec.cr.filter(function(x, i){ return rec.trials[i] !== 'rest'; }), endA = v[rec.nA - 1], endE = v[rec.nA + rec.nE - 1], back = v[rec.nA + rec.nE];
    // trial 1 comes before any pairing (0 drops); the first tone-alone trial is at least the last pairing's level
    var firstE = v[rec.nA];
    return v[0] === 0 && endA > v[0] && firstE >= endA && endE < firstE / 2 && back > endE && back < firstE;
  }
  function genPhases(r, c){
    var rec, stim = r.pick(STIMS);
    for(var g = 0; g < 200; g++){ rec = record(r, c); if(recordOk(rec)) break; }
    if(!recordOk(rec)) rec.cr = classical(rec.trials).cr.map(function(v){ return Math.round(v); });
    var tr = rec.trials, cr = rec.cr;
    // Trials are numbered without the rest (the rest is a day off between sessions).
    var pts = [], num_ = 0, restAt = 0;
    tr.forEach(function(t, i){ if(t === 'rest'){ restAt = num_; return; } num_++; pts.push([num_, cr[i], t]); });
    var which = r.pick(['acq', 'ext', 'rec']);
    var ask = which === 'acq' ? pts[r.int(1, rec.nA - 2)] : which === 'ext' ? pts[rec.nA + r.int(1, rec.nE - 2)] : pts[restAt];
    // the block for the mean: the last four acquisition trials or the first four extinction trials
    var blockKind = r() < 0.5 ? 'lastA' : 'firstE', b0 = blockKind === 'lastA' ? rec.nA - 4 : rec.nA, block = pts.slice(b0, b0 + 4).map(function(q){ return q[1]; });
    var other = (blockKind === 'lastA' ? pts.slice(0, 4) : pts.slice(rec.nA - 4, rec.nA)).map(function(q){ return q[1]; });
    var NAMES3 = { acq: 'Acquisition', ext: 'Extinction', rec: 'Spontaneous recovery' };
    var WHYS = {
      acq: 'The ' + stim[0] + ' is being paired with food, and the CR grows trial by trial.',
      ext: 'The ' + stim[0] + ' comes with no food, so the CR weakens trial by trial.',
      rec: 'After a rest, the extinguished CR comes back, weaker than before: the association was suppressed, not erased.'
    };
    var text = '<p>' + c.lead.replace(/hears a tone/, stim[2]) + ' The graph shows the drops of saliva the dog produced on each trial as ' + stim[1] + ', before any food. On trials 1 to ' + rec.nA + ' the ' + stim[0] + ' was followed by food; on trials ' + (rec.nA + 1) + ' to ' + (rec.nA + rec.nE) + ' it came alone. The dog then rested for a day, and the ' + stim[0] + ' came alone again on trials ' + (restAt + 1) + ' to ' + (restAt + rec.nR) + ' (invented data for practice).</p>';
    var phaseOpts = [[NAMES3[which] + '.', WHYS[which]]].concat(['acq', 'ext', 'rec'].filter(function(k){ return k !== which; }).map(function(k){
      return [NAMES3[k] + '.', k === 'rec' ? 'Spontaneous recovery is the return of the CR after a rest. On trial ' + ask[0] + ' ' + (which === 'acq' ? 'the ' + stim[0] + ' is still being paired with food.' : 'no rest has come yet.') :
        k === 'ext' ? (which === 'rec' ? 'Extinction is the fading during the ' + stim[0] + '-alone trials before the rest. Trial ' + ask[0] + ' is the first after the rest.' : 'On trial ' + ask[0] + ' the ' + stim[0] + ' is still followed by food, so the response is being learned, not extinguished.') :
        'Acquisition is learning while the ' + stim[0] + ' is paired with food. On trial ' + ask[0] + ' no food follows the ' + stim[0] + '.'];
    })).concat([['Generalization.', 'Generalization is responding to a stimulus similar to the CS. Here it is the same ' + stim[0] + ' throughout.']]);
    var mean = E('mean', [block]), lo = b0 + 1, hi = b0 + 4;
    var blockName = blockKind === 'lastA' ? 'the last four acquisition trials (' + lo + ' to ' + hi + ')' : 'the first four extinction trials (' + lo + ' to ' + hi + ')';
    var steps = [
      num('read', 'How many drops did the dog produce on trial ' + ask[0] + '?', ask[1], 0, { hint: 'Find trial ' + ask[0] + ' on the x-axis and read up.' }),
      choice('phase', 'Which part of classical conditioning does trial ' + ask[0] + ' show?', phaseOpts),
      num('mean', 'What is the mean number of drops on ' + blockName + '?', mean, 2, { hint: 'Add the four values and divide by 4.', mistakes: [
        { value: E('sum', [block]), why: 'That is the sum. Divide by 4.' }, { value: E('mean', [other]), why: 'That is a different block of trials. The question asks for trials ' + lo + ' to ' + hi + '.' }].filter(function(m){ return Math.abs(m.value - mean) > 0.01; }) }),
      choice('recov', 'What does the jump after the rest show?', [
        ['Extinction suppressed the response but did not erase the learning.', 'Spontaneous recovery: after a pause the CR returns, weaker, so the association was still there.'],
        ['The dog relearned the whole association from scratch during the rest.', 'No food was given after the rest, so nothing new was paired. The old learning came back.'],
        ['Extinction had erased the learning, so the response was a new one.', 'If it had been erased, the CR could not come back without new pairings.'],
        ['The ' + stim[0] + ' had turned into an unconditioned stimulus for saliva.', 'The ' + stim[0] + ' is still a learned (conditioned) stimulus; it never triggers salivation without learning.']
      ])
    ];
    var sol = [
      'Trial ' + ask[0] + ': ' + ask[1] + ' drops, during ' + NAMES3[which].toLowerCase() + '.',
      'Trials ' + lo + ' to ' + hi + ': (' + block.join(' + ') + ') ÷ 4 = ' + String(M.round(mean, 2)) + ' drops.',
      'After the rest the CR returns but is weaker than at the end of acquisition: spontaneous recovery, so extinction is new learning that suppresses the CR, not forgetting.'
    ];
    return { ctx: c.id, topic: c.topic, type: 'phases', text: text, steps: steps, solution: sol,
      given: { pts: pts.map(function(q){ return [q[0], q[1]]; }), kinds: pts.map(function(q){ return q[2]; }), nA: rec.nA, nE: rec.nE, nR: rec.nR, restAt: restAt, ask: ask[0], which: which, block: [lo, hi], stim: stim[0] },
      figure: { kind: 'phases', pts: pts.map(function(q){ return [q[0], q[1]]; }), nA: rec.nA, nE: rec.nE, restAt: restAt, stim: stim[0] } };
  }

  /* Schedule stories as templates: [text with {n} and {w}, the numbers {n} can take]. */
  var SCHED_T = {
    fr: [['A factory worker is paid $5 for every {n} shirts finished.', [10, 15, 20, 25, 30]], ['A coffee shop stamps a card and gives a free drink after every {n}th purchase.', [6, 8, 10, 12]],
      ['{w} earns a sticker for every {n} math problems completed.', [3, 4, 5, 6, 8]], ['A berry picker is paid $2 for every {n} baskets filled.', [2, 3, 4, 5]],
      ['A video game gives {w} a new level after every {n} wins.', [3, 4, 5, 10]], ['A tutor lets {w} take a break after every {n} flashcards answered.', [10, 20, 25]]],
    vr: [['A gambler plays a slot machine that pays out after an unpredictable number of plays, about one in {n} on average.', [10, 20, 50]], ['A salesperson closes a sale on some calls but never knows which call will work; about one call in {n} works.', [5, 8, 10, 12]],
      ['A child begs for candy at the store; sometimes the parent gives in after one request, sometimes after {n} or more.', [5, 8, 10]], ['{w} buys scratch-off tickets that win on an unpredictable ticket, about one in {n}.', [4, 5, 10]],
      ['{w} plays a phone game that gives a prize after an unpredictable number of taps, about one tap in {n}.', [15, 20, 40]], ['{w} opens loot boxes in a game; a rare item comes after an unpredictable number of boxes, about one in {n}.', [10, 20, 25]]],
    fi: [['A patient can press a button for pain medication, but the pump gives a dose only for the first press after each {n}-minute lockout.', [10, 15, 20, 30]], ['Mail is delivered at noon every day; checking the mailbox finds new mail only on the first check after noon, and {w} checks more and more often as noon nears.', [0]],
      ['A website posts new grades every Monday at 9 a.m.; refreshing shows new grades only the first time after each posting, and {w} refreshes more and more as Monday morning nears.', [0]], ['A lab rat’s lever gives a pellet for the first press after each {n} seconds have passed, however many times it presses before.', [30, 60, 90, 120]],
      ['{w}’s teacher checks homework every Friday; studying pays off only before that check, and {w} studies more and more as Friday nears.', [0]], ['A bakery puts out fresh bread every {n} minutes; only the first customer to ask after each batch gets a warm loaf.', [20, 30, 45, 60]]],
    vi: [['A fisher casts a line in a quiet lake; a fish bites after varying stretches of time, about every {n} minutes on average.', [10, 15, 20]], ['{w} checks a social media app for new messages that arrive at unpredictable times.', [0]],
      ['A caller keeps redialing a busy help line; the line frees up after unpredictable stretches of time, and only the first call after it frees gets through.', [0]], ['A birdwatcher scans a pond; a rare heron shows up at unpredictable times, about every {n} minutes on average.', [20, 30, 45]],
      ['A lab rat’s lever gives a pellet for the first press after a varying time, {n} seconds on average.', [30, 60, 90]], ['{w} refreshes a ticket site where seats are released at unpredictable times through the day.', [0]]]
  };
  var SCHED_STORIES = {};
  Object.keys(SCHED_T).forEach(function(k){ SCHED_STORIES[k] = SCHED_T[k].map(function(t){ return t[0]; }); });
  /* Resistance to extinction: variable over fixed, any partial schedule over continuous reinforcement. */
  function genSchedule(r, c){
    var k = r.pick(c.schedules || ['fr', 'vr', 'fi', 'vi']), sc = schedOf(k), tpl = r.pick(SCHED_T[k]), w = r.pick(NAMES), n = r.pick(tpl[1]);
    var story = fill(tpl[0], w).replace(/\{n\}/g, String(n));
    var text = '<p>' + story + '</p>';
    var WRONG = {
      fr: 'Fixed-ratio means a reward after a set number of responses.',
      vr: 'Variable-ratio means a reward after an unpredictable number of responses.',
      fi: 'Fixed-interval means the first response after a set time is rewarded.',
      vi: 'Variable-interval means the first response after an unpredictable time is rewarded.'
    };
    var SHAPES = { fr: 'Stair steps: fast runs of responses with a short pause after each reward.', vr: 'The steepest line of all, steady and fast, with almost no pauses.', fi: 'Scallops: slow just after each reward, then faster as the time nears.', vi: 'A slow, steady line with no pauses and no bursts after a reward.' };
    var key = sc.ratio ? 'responses' : 'time';
    // each wrong schedule's why names exactly what is wrong: the dimension, the fixed or variable requirement, or both
    function schedSlip(s){
      var dim = !!s.ratio === !!sc.ratio, fix = s.fixed === sc.fixed, req = sc.fixed ? 'the same every time' : 'changes unpredictably';
      if(dim) return 'Right that it is a ' + (sc.ratio ? 'ratio' : 'interval') + ' schedule, but ' + s.name.toLowerCase() + ' means the requirement ' + (s.fixed ? 'is the same every time' : 'changes unpredictably') + '. Here it is ' + req + '.';
      if(fix) return 'Right that the requirement is ' + (sc.fixed ? 'fixed' : 'variable') + ', but ' + s.name.toLowerCase() + ' rewards ' + (s.ratio ? 'a number of responses' : 'the first response after some time') + '. Here the reward depends on ' + (sc.ratio ? 'the number of responses' : 'the time that has passed') + '.';
      return s.name + ' is wrong on both counts: here the reward depends on ' + (sc.ratio ? 'the number of responses' : 'the time that has passed') + ', and the requirement is ' + req + '.';
    }
    // the extinction question: this schedule against another one where the answer is clear
    var cmp = sc.fixed ? r.pick([['cont', false], [sc.ratio ? 'vr' : 'vi', false]]) : r.pick([['cont', true], [sc.ratio ? 'fr' : 'fi', true]]);
    var otherName = cmp[0] === 'cont' ? 'continuous reinforcement (a reward after every single response)' : schedOf(cmp[0]).name.toLowerCase();
    var thisWins = cmp[0] === 'cont' ? true : cmp[1];
    var resist = choice('resist', 'Which would keep this behavior going longer once the rewards stop completely: ' + sc.name.toLowerCase() + ' or ' + otherName + '?', thisWins ? [
        [sc.name + ', because ' + (cmp[0] === 'cont' ? 'unrewarded responses were already normal.' : 'the next reward could always be the next try.'), cmp[0] === 'cont' ? 'Partial reinforcement resists extinction better than continuous reinforcement: the first unrewarded responses are nothing new.' : 'Variable schedules resist extinction better than fixed ones: the learner cannot tell when the next reward is due.'],
        [cap(otherName.replace(/ \(.*\)$/, '')) + ', because ' + (cmp[0] === 'cont' ? 'every single response had been rewarded.' : 'the learner knows exactly when to respond.'), cmp[0] === 'cont' ? 'Continuous reinforcement is learned fastest but extinguished fastest: the very first unrewarded response is noticed.' : 'Predictable rewards make their absence easy to notice, so fixed schedules extinguish faster than variable ones.'],
        ['Both last exactly as long, because the rewards stopped in both of them.', 'Schedules differ a lot in resistance to extinction.'],
        ['Neither: the behavior stops the very moment the rewards stop coming.', 'Extinction takes time; how long depends on the schedule.']] : [
        [cap(otherName.replace(/ \(.*\)$/, '')) + ', because the next reward could always be the next try.', 'Variable schedules resist extinction better than fixed ones: the learner cannot tell when the next reward is due.'],
        [sc.name + ', because the learner knows exactly when to respond.', 'Predictable rewards make their absence easy to notice, so a fixed schedule extinguishes faster than a variable one.'],
        ['Both last exactly as long, because the rewards stopped in both of them.', 'Schedules differ a lot in resistance to extinction.'],
        ['Neither: the behavior stops the very moment the rewards stop coming.', 'Extinction takes time; how long depends on the schedule.']]);
    var steps = [
      choice('sched', 'Which reinforcement schedule is this?', [[sc.name + '.', 'The reward depends on ' + (sc.ratio ? 'the number of responses' : 'the time that has passed') + ', and that ' + (sc.fixed ? 'number is set' : 'number changes unpredictably') + '. ' + WRONG[k]]].concat(
        SCHEDULES.filter(function(s){ return s.k !== k; }).map(function(s){ return [s.name + '.', schedSlip(s)]; }))),
      choice('shape', 'Which cumulative record would this behavior make?', [[SHAPES[k], sc.shape + '.']].concat(SCHEDULES.filter(function(s){ return s.k !== k; }).map(function(s){ return [SHAPES[s.k], 'That is the ' + s.name.toLowerCase() + ' record.']; }))),
      resist
    ];
    var winner = thisWins ? sc.name : cap(otherName.replace(/ \(.*\)$/, ''));
    var sol = [
      'The reward depends on ' + key + ' (a ' + (sc.ratio ? 'ratio' : 'interval') + ' schedule), and the requirement is ' + (sc.fixed ? 'fixed' : 'variable') + ': ' + sc.name.toLowerCase() + '.',
      'Its record: ' + SHAPES[k].charAt(0).toLowerCase() + SHAPES[k].slice(1),
      'Once rewards stop, ' + winner.toLowerCase() + ' lasts longer: partial beats continuous, and variable beats fixed.'
    ];
    return { ctx: c.id, topic: c.topic, type: 'schedule', text: text, steps: steps, solution: sol, given: { k: k, tpl: SCHED_T[k].indexOf(tpl), n: n, who: w, cmp: cmp[0], thisWins: thisWins },
      figure: { kind: 'schedule', k: k } };
  }

  function genOperant(r, c){
    var o = r.pick(c.items ? OPERANT.filter(function(x, i){ return c.items.indexOf(i) > -1; }) : OPERANT), name = OP_NAMES[o.add + ',' + o.up], w = r.pick(NAMES), who = fill(o.who, w);
    var text = '<p>' + who + ' ' + o.b + ', and ' + o.c + '. Over the following weeks, ' + (o.after || 'the behavior becomes ' + (o.up ? 'more' : 'less') + ' frequent') + '.</p>';
    var all = ['Positive reinforcement', 'Negative reinforcement', 'Positive punishment', 'Negative punishment'];
    var WHY = {
      'Positive reinforcement': 'Something pleasant is added, and the behavior increases.',
      'Negative reinforcement': 'Something unpleasant is removed, and the behavior increases.',
      'Positive punishment': 'Something unpleasant is added, and the behavior decreases.',
      'Negative punishment': 'Something pleasant is removed, and the behavior decreases.'
    };
    function slip(x){
      if(x === 'Negative reinforcement' && /punishment/.test(name)) return 'Negative reinforcement increases a behavior (something unpleasant is taken away). Here the behavior decreases, so this is punishment.';
      if(x === 'Positive punishment' && name === 'Negative reinforcement') return 'Positive punishment adds something unpleasant, and the behavior goes down. Here something is taken away (' + o.c + '), and the behavior goes up.';
      if(/punishment/.test(x) && name === 'Negative reinforcement') return 'Negative does not mean bad: it means something is removed. Removing something unpleasant makes the behavior more frequent, so this is reinforcement, not punishment.';
      if(/Positive/.test(x) !== /Positive/.test(name)) return 'Positive means something is added; negative means something is removed. Here ' + o.c + ': something is ' + (o.add ? 'added' : 'removed') + '.';
      return 'Reinforcement increases a behavior; punishment decreases it. Here the behavior becomes ' + (o.up ? 'more' : 'less') + ' frequent.';
    }
    var steps = [
      choice('addrem', 'Is something added or removed after the behavior?', [
        [o.add ? 'Added: something new follows the behavior.' : 'Removed: something is taken away after it.', (o.add ? 'Positive means added. ' : 'Negative means removed. ') + 'Here ' + o.c + '.'],
        [o.add ? 'Removed: something is taken away after it.' : 'Added: something new follows the behavior.', 'Look at what happens: ' + o.c + '. Something is ' + (o.add ? 'added' : 'taken away') + '.']
      ]),
      choice('updown', 'Is the behavior being reinforced or punished?', [
        [o.up ? 'Reinforced, because it becomes more frequent.' : 'Punished, because it becomes less frequent.', o.up ? 'Reinforcement always increases a behavior, whether something is added or removed.' : 'Punishment always decreases a behavior, whether something is added or removed.'],
        [o.up ? 'Punished, because something ' + (o.add ? 'is added' : 'is taken away') + '.' : 'Reinforced, because something ' + (o.add ? 'is added' : 'is taken away') + '.', 'Adding or removing decides positive or negative. Reinforced or punished depends only on what happens to the behavior: here it becomes ' + (o.up ? 'more' : 'less') + ' frequent.']
      ]),
      choice('name', 'Which operant conditioning term fits?', [[name + '.', WHY[name]]].concat(all.filter(function(x){ return x !== name; }).map(function(x){ return [x + '.', slip(x)]; })))
    ];
    var sol = [
      (o.add ? 'Added' : 'Removed') + ' (' + o.c + '), so it is ' + (o.add ? 'positive' : 'negative') + '.',
      'The behavior becomes ' + (o.up ? 'more' : 'less') + ' frequent, so it is ' + (o.up ? 'reinforcement' : 'punishment') + '.',
      name + '.' + (name === 'Negative reinforcement' ? ' Negative reinforcement is not punishment: it increases a behavior.' : '')
    ];
    return { ctx: c.id, topic: c.topic, type: 'operant', text: text, steps: steps, solution: sol, given: { add: o.add, up: o.up, name: name, item: OPERANT.indexOf(o), who: who },
      figure: { kind: 'operant', add: o.add, up: o.up, b: o.b, c: o.c, who: who } };
  }

  var GEN = { labels: genLabels, phases: genPhases, schedule: genSchedule, operant: genOperant };
  M.register('conditioningLab', {
    RATE: RATE, MAXCR: MAXCR, RECOVER: RECOVER, CS_AT: CS_AT, classical: classical, segments: segments, recordOk: recordOk, record: record, SCHEDULES: SCHEDULES, schedOf: schedOf, session: session, cumulative: cumulative,
    SCENARIOS: SCENARIOS, OPERANT: OPERANT, OP_NAMES: OP_NAMES, SCHED_STORIES: SCHED_STORIES, SCHED_T: SCHED_T, NAMES: NAMES, STIMS: STIMS, fill: fill,
    TYPES: Object.keys(GEN),
    generate: function(r, ctx, type){
      var types = ctx.types || Object.keys(GEN);
      var ty = type && types.indexOf(type) > -1 ? type : r.pick(types);
      return GEN[ty](r, ctx);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
