/* Reference cards, tools v2: the tables every screen reads and the generated Test yourself cases
   (docs/tools-v2-nremt-reference-cards-brief.md). Pure: no DOM, so scripts/test/nremt-ref-gen.test.mjs runs it, and
   that test checks every table here against the tables in nremt/reference-cards.html (the flashcards and search read
   those), so the two can never disagree.

   Values are the course's own: the reference card tables (AAOS chapter 8 heart and breathing rates, the PALS systolic
   floor, 70 + 2 x age for ages 1 to 10), the GCS and APGAR tables, the triangle's categories (ref-cards.js, open point
   in docs/nremt-needs-author.md), START from chapter 39 (walk: green; not breathing after the airway is opened: black;
   breathing only once it is opened, over 30 a minute, no radial pulse or capillary refill over 2 seconds, or not
   following simple commands: red; otherwise yellow), the Cincinnati scale from chapter 22 (any one abnormal: about
   70%), the oxygen devices from the chapter 10 lesson (cannula 1 to 6 L/min, about 24 to 44%; simple mask 6 to 10,
   about 35 to 60%; non-rebreather 10 to 15, about 80 to 90%; BVM with a reservoir at 15, close to 100%). Burns use
   burns.js's own generator (the body map's Rule of Nines quiz), not a copy.

   Each kind is a pure function of a seed; "<prefix><seed>" rebuilds the same case.                                     */
(function(){
  'use strict';
  function rng(a){ a = a >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function deal(r, key, others){ var all = [key].concat(others), out = all.slice(); for(var i = out.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; } return { choices: out, ans: out.indexOf(key) }; }
  function pick(r, a){ return a[Math.floor(r() * a.length)]; }
  function int(r, lo, hi){ return lo + Math.floor(r() * (hi - lo + 1)); }
  function shuf(r, a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* three distractors around a key so the key's place among the four is even: lo and hi are candidate lists below and
     above the key (as [value, label]); returns three labels */
  function evenRank(r, lo, hi){
    var want = int(r, 0, 3), b = Math.min(want, lo.length); if(3 - b > hi.length) b = 3 - hi.length;
    return shuf(r, lo).slice(0, b).concat(shuf(r, hi).slice(0, 3 - b)).map(function(x){ return x[1]; });
  }
  function sex(r){ var f = r() < 0.5; return { f: f, he: f ? 'she' : 'he', He: f ? 'She' : 'He', his: f ? 'her' : 'his', him: f ? 'her' : 'him', man: f ? 'woman' : 'man', boy: f ? 'girl' : 'boy' }; }

  /* ---- the tables (checked against reference-cards.html by the test) ------------------------------------------- */
  // [name, ages, HR lo, HR hi, RR lo, RR hi, systolic text, systolic floor or null]
  var VITALS = [
    ['Newborn', '0–1 mo', 100, 170, 30, 60, '> 60', 60],
    ['Infant', '1–6 mo', 90, 160, 30, 60, '> 70', 70],
    ['Infant', '6–12 mo', 90, 160, 24, 30, '> 70', 70],
    ['Toddler', '1–3 y', 80, 140, 24, 40, '> 72–76', null],
    ['Preschool', '3–6 y', 70, 120, 22, 34, '> 76–82', null],
    ['School age', '6–12 y', 65, 120, 18, 30, '> 82–90', null],
    ['Adolescent', '12–18 y', 60, 100, 12, 20, '> 90', 90],
    ['Adult, for comparison', '', 60, 100, 12, 20, '90–140', 90]
  ];
  /* the row for an age in months (an age on a row's edge, 3, 6 or 12 years, is read as the older row: the knob and the
     cases never use those edges in a question) */
  function rowOf(m){ return m < 1 ? 0 : m < 6 ? 1 : m < 12 ? 2 : m < 36 ? 3 : m < 72 ? 4 : m < 144 ? 5 : m < 216 ? 6 : 7; }
  function sbpFloor(m){ var y = m / 12; if(m >= 12 && m <= 120) return 70 + 2 * Math.floor(y); return VITALS[rowOf(m)][7]; }
  var GCS = { E: [[4, 'Spontaneous'], [3, 'To voice'], [2, 'To pain'], [1, 'None']],
    V: [[5, 'Oriented'], [4, 'Confused'], [3, 'Inappropriate words'], [2, 'Incomprehensible sounds'], [1, 'None']],
    M: [[6, 'Obeys commands'], [5, 'Localizes pain'], [4, 'Withdraws from pain'], [3, 'Flexion (decorticate)'], [2, 'Extension (decerebrate)'], [1, 'None']] };
  function gcsBand(t){ return t <= 8 ? 'Severe (8 or below)' : t <= 12 ? 'Moderate (9 to 12)' : 'Mild (13 to 15)'; }
  var APGAR = [
    ['Appearance', ['Blue or pale all over', 'Body pink, hands and feet blue', 'Completely pink']],
    ['Pulse', ['Absent', 'Under 100', 'Over 100']],
    ['Grimace', ['No response', 'Grimace', 'Cries, coughs, sneezes']],
    ['Activity', ['Limp', 'Some flexion', 'Active motion']],
    ['Respirations', ['Absent', 'Slow, irregular, weak cry', 'Strong cry']]
  ];
  // the triangle: sides abnormal (A appearance, B work of breathing, C circulation to skin) -> what it suggests
  var PAT = { '': 'Stable', A: 'Something systemic', B: 'Respiratory distress', C: 'Compensated shock', AB: 'Respiratory failure',
    AC: 'Shock (decompensated)', BC: 'Breathing and perfusion both abnormal', ABC: 'Cardiopulmonary failure' };
  var START = { green: 'Green: minor (3)', yellow: 'Yellow: delayed (2)', red: 'Red: immediate (1)', black: 'Black: expectant (4)' };
  var O2 = {
    nc: { name: 'Nasal cannula', lo: 1, hi: 6, pct: 'about 24 to 44%' }, sm: { name: 'Simple face mask', lo: 6, hi: 10, pct: 'about 35 to 60%' },
    nrb: { name: 'Non-rebreather', lo: 10, hi: 15, pct: 'about 80 to 90%' }, bvm: { name: 'Bag-valve mask', lo: 15, hi: 15, pct: 'close to 100%' }
  };
  function o2pct(dev, flow){
    var d = O2[dev];
    if(dev === 'nc') return flow < 1 ? 'almost none added' : flow <= 6 ? 'about ' + (20 + 4 * Math.round(flow)) + '%' : 'about 44% at most';
    if(flow < d.lo) return 'below its range';
    if(flow > d.hi) return d.pct;
    return d.pct;
  }

  /* ---- vitals: is this reading low, normal or high for the age? -------------------------------------------------- */
  var AGES = [
    { m: 0.5, t: 'a 2-week-old' }, { m: 0.25, t: 'a 1-week-old' }, { m: 3, t: 'a 3-month-old' }, { m: 4, t: 'a 4-month-old' }, { m: 9, t: 'a 9-month-old' }, { m: 10, t: 'a 10-month-old' },
    { m: 18, t: 'an 18-month-old' }, { m: 24, t: 'a 2-year-old' }, { m: 48, t: 'a 4-year-old' }, { m: 60, t: 'a 5-year-old' }, { m: 84, t: 'a 7-year-old' }, { m: 96, t: 'an 8-year-old' },
    { m: 108, t: 'a 9-year-old' }, { m: 120, t: 'a 10-year-old' }, { m: 132, t: 'an 11-year-old' }, { m: 168, t: 'a 14-year-old' }, { m: 180, t: 'a 15-year-old' }, { m: 192, t: 'a 16-year-old' },
    { m: 420, t: 'a 35-year-old' }, { m: 600, t: 'a 50-year-old' }
  ];
  var CLASS = ['Low for this age', 'Normal for this age', 'High for this age'];
  /* The other common chart (PALS, Red Cross 2025 systematic assessment; an EMT text gives infant breathing 30 to 60 to
     age 1), per row of the card: [HR lo, HR hi, RR lo, RR hi]. A "low" or "high" reading lies outside BOTH the card's
     row and this one, by at least 10 (heart) or 6 (breathing); a "normal" one inside both, 2 from each edge. Where the
     two do not overlap (the card's 6 to 12 month breathing row, 24 to 30) no "normal" breathing question is asked, and
     no "high" one below 60. */
  var PALS = [[100, 205, 30, 60], [100, 180, 30, 60], [100, 180, 30, 60], [98, 140, 22, 37], [80, 120, 20, 28], [75, 118, 18, 25], [60, 100, 12, 20], [60, 100, 12, 20]];
  function genVitals(seed){
    var r = rng(seed), a = pick(r, AGES), ri = rowOf(a.m), row = VITALS[ri], pl = PALS[ri], who = a.t + ' ' + pick(r, ['boy', 'girl', 'patient']), q;
    var kind = a.m >= 12 && a.m <= 120 && r() < 0.3 ? 'sbp' : r() < 0.5 ? 'hr' : 'rr';
    if(kind === 'sbp'){
      // the key's place among the four is chosen evenly (lowest, second, third, highest), so the middle gives nothing away
      var fl = sbpFloor(a.m), y = Math.floor(a.m / 12), below = int(r, 0, 3), steps = shuf(r, [4, 8, 10, 12]);
      var lo = shuf(r, [4, 8, 10, 12]).slice(0, below).map(function(d){ return fl - d; }), hi = shuf(r, [4, 8, 10, 12]).slice(0, 3 - below).map(function(d){ return fl + d; });
      var dl = deal(r, 'Under ' + fl + ' mmHg', lo.concat(hi).map(function(v){ return 'Under ' + v + ' mmHg'; }));
      return { id: 'v' + seed, kind: 'vitals', lead: 'You are checking ' + who.replace(/patient$/, 'child') + ' for shock.', chart: null,
        text: 'Below what systolic pressure is ' + (y === 1 ? 'this 1-year-old' : 'this ' + y + '-year-old') + ' hypotensive?', choices: dl.choices, ans: dl.ans,
        why: 'For ages 1 to 10, the lowest acceptable systolic is about 70 + 2 × age: 70 + 2 × ' + y + ' = ' + fl + '.', label: 'Systolic floor at ' + y + ' years' };
    }
    var hr = kind === 'hr', cLo = hr ? row[2] : row[4], cHi = hr ? row[3] : row[5], pLo = hr ? pl[0] : pl[2], pHi = hr ? pl[1] : pl[3], m = hr ? 10 : 6;
    var uLo = Math.min(cLo, pLo), uHi = Math.max(cHi, pHi), iLo = Math.max(cLo, pLo) + 2, iHi = Math.min(cHi, pHi) - 2;
    var can = [uLo - m >= (hr ? 30 : 4), iLo <= iHi, true], c;
    do { c = int(r, 0, 2); } while(!can[c]);
    var v = c === 0 ? int(r, Math.max(hr ? 30 : 4, uLo - m - (hr ? 30 : 12)), uLo - m) : c === 2 ? int(r, uHi + m, uHi + m + (hr ? 30 : 14)) : int(r, iLo, iHi);
    var dl2 = deal(r, CLASS[c], CLASS.filter(function(x, i){ return i !== c; }));
    var name = hr ? 'heart rate' : 'breathing rate';
    q = { id: 'v' + seed, kind: 'vitals', lead: 'At rest and calm, ' + who + ' has a ' + name + ' of ' + v + ' a minute.', chart: null,
      text: 'Is that low, normal or high for the age?', choices: dl2.choices, ans: dl2.ans,
      why: row[0] + (row[1] ? ' (' + row[1].replace('–', ' to ') + ')' : '') + ': ' + name + ' ' + cLo + ' to ' + cHi + ' on the card' + (pLo !== cLo || pHi !== cHi ? ' (' + pLo + ' to ' + pHi + ' on the other common chart)' : '') + '. ' + v + ' is ' + ['below', 'inside', 'above'][c] + (c === 1 ? ' both.' : ' both, by a clear margin.'), label: who + ', ' + name + ' ' + v };
    return q;
  }

  /* ---- GCS --------------------------------------------------------------------------------------------------------- */
  var GW = {
    E: { 4: ['Eyes open as you walk up', 'Eyes already open, watching you'], 3: ['Eyes open only when you speak to ~him', 'Eyes open when you call ~his name'], 2: ['Eyes open only to a trapezius squeeze', 'Eyes open only to a firm nail-bed pinch'], 1: ['Eyes stay shut, even to a trapezius squeeze', 'No eye opening to voice or pain'] },
    V: { 5: ['Answers correctly: knows the date and where ~he is', 'Tells you ~his name, the day and what happened'], 4: ['Talks in sentences but thinks it is last year', 'Speaks in full sentences but is wrong about where ~he is'], 3: ['Shouts single words that do not answer you', 'Says random words, not a conversation'], 2: ['Only moans and groans, no words', 'Makes sounds you cannot make out'], 1: ['Makes no sound at all', 'Silent, even to pain'] },
    M: { 6: ['Squeezes your hand when asked', 'Wiggles ~his toes when you ask'], 5: ['To the squeeze, ~his hand comes up to push yours away', 'Reaches across to the pinch to stop it'], 4: ['Pulls the hand away from a nail-bed pinch', 'Pulls away from the pinch, nothing more'], 3: ['To pain, the arms bend in to the chest, wrists flexed', 'To pain, the arms curl in toward the core'], 2: ['To pain, the arms straighten and turn inward', 'To pain, the arms go stiff and straight, turned in'], 1: ['No movement to any stimulus', 'Limp: no movement to pain'] }
  };
  var GCS_OK = { 4: [[3, 5], [4, 6]], 3: [[2, 5], [3, 6]], 2: [[1, 3], [2, 5]], 1: [[1, 2], [1, 4]] };
  function gtxt(s, p){ return s.replace(/~his/g, p.his).replace(/~him/g, p.him).replace(/~he/g, p.he); }
  function gcsStr(e, v, m){ return 'E' + e + ' V' + v + ' M' + m + ' = ' + (e + v + m); }
  function genGcs(seed){
    var r = rng(seed), p = sex(r), e = int(r, 1, 4), ok = GCS_OK[e], v = int(r, ok[0][0], ok[0][1]), m = int(r, ok[1][0], ok[1][1]);
    var age = int(r, 18, 85), where = pick(r, ['after a fall down the stairs', 'found down in a parking lot', 'after a motorcycle crash', 'after a seizure', 'found in bed by family', 'after being hit by a car']);
    var key = gcsStr(e, v, m), lo = [], hi = [], seenL = {};
    // one part a level or two off (what a misread of one part gives)
    [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [2, 0, 0], [-2, 0, 0], [0, 2, 0], [0, -2, 0], [0, 0, 2], [0, 0, -2]].forEach(function(d){
      var a = e + d[0], b = v + d[1], c = m + d[2], t = gcsStr(a, b, c);
      if(a < 1 || a > 4 || b < 1 || b > 5 || c < 1 || c > 6 || seenL[t]) return; seenL[t] = 1;
      (d[0] + d[1] + d[2] < 0 ? lo : hi).push([a + b + c, t]);
    });
    var dl = deal(r, key, evenRank(r, lo, hi));
    return { id: 'g' + seed, kind: 'gcs', lead: 'A ' + age + '-year-old ' + p.man + ' ' + where + '.',
      chart: [['Eyes', gtxt(pick(r, GW.E[e]), p)], ['Words', gtxt(pick(r, GW.V[v]), p)], ['Movement', gtxt(pick(r, GW.M[m]), p)]],
      text: 'Score the Glasgow Coma Scale.', choices: dl.choices, ans: dl.ans,
      why: 'Eyes ' + GCS.E[4 - e][1].toLowerCase() + ' (E' + e + '), words ' + GCS.V[5 - v][1].toLowerCase() + ' (V' + v + '), movement ' + GCS.M[6 - m][1].toLowerCase() + ' (M' + m + '): ' + (e + v + m) + ', ' + gcsBand(e + v + m).toLowerCase() + '.',
      label: 'GCS: ' + age + '-year-old ' + p.man + ' ' + where };
  }

  /* ---- APGAR -------------------------------------------------------------------------------------------------------- */
  var AW = [
    ['Blue or pale all over', 'Body pink, hands and feet still blue', 'Pink all over, hands and feet too'],
    null,
    ['No response when you flick the soles', 'Grimaces when you suction the nose', 'Cries and pulls away when you flick the soles'],
    ['Limp, arms and legs flat', 'Some bending of the arms and legs', 'Arms and legs flexed and moving'],
    ['Not breathing', 'Slow, irregular breaths, a weak cry', 'A strong, steady cry']
  ];
  function genApgar(seed){
    var r = rng(seed), s = [int(r, 0, 2), int(r, 0, 2), int(r, 0, 2), int(r, 0, 2), int(r, 0, 2)];
    if(s[1] === 0){ s = [0, 0, 0, 0, 0]; }                 // no heart rate: nothing else
    if(s[4] === 0 && s[2] === 2) s[2] = 1;                  // a cry needs breath
    var hr = s[1] === 0 ? 'No heart rate' : s[1] === 1 ? 'Heart rate ' + int(r, 60, 96) : 'Heart rate ' + int(r, 104, 160);
    var t = s.reduce(function(a, b){ return a + b; }, 0), when = pick(r, ['At one minute', 'At five minutes']);
    var lo = [t - 1, t - 2, t - 3].filter(function(x){ return x >= 0; }).map(function(x){ return [x, String(x)]; }), hi = [t + 1, t + 2, t + 3].filter(function(x){ return x <= 10; }).map(function(x){ return [x, String(x)]; });
    var dl = deal(r, String(t), evenRank(r, lo, hi));
    return { id: 'a' + seed, kind: 'apgar', lead: when + ', a newborn delivered at home.', chart: [['Color', AW[0][s[0]]], ['Pulse', hr], ['Reflex', AW[2][s[2]]], ['Tone', AW[3][s[3]]], ['Breathing', AW[4][s[4]]]],
      text: 'What is the APGAR score?', choices: dl.choices, ans: dl.ans,
      why: 'Appearance ' + s[0] + ', pulse ' + s[1] + ', grimace ' + s[2] + ', activity ' + s[3] + ', respirations ' + s[4] + ': ' + t + ' out of 10.' + (s[0] === 1 ? ' Pink body with blue hands and feet scores 1, not 2.' : ''),
      label: 'APGAR: ' + when.toLowerCase() };
  }

  /* ---- the pediatric assessment triangle ----------------------------------------------------------------------- */
  var PW = {
    A: [['alert and watching you', 'playing with a toy and babbling', 'crying and clinging to a parent when you come close'], ['limp and not looking at anyone', 'quiet, staring past you, not consoled by a parent', 'floppy, will not look at you or a parent']],
    B: [['breathing quietly with no extra effort', 'breathing easily, no noises'], ['flaring the nostrils, the skin pulling in between the ribs', 'grunting with each breath, the head bobbing', 'sitting forward, pulling in above the collarbones']],
    C: [['skin pink', 'skin a normal color'], ['skin pale and mottled', 'lips and fingers blue-gray', 'skin blotchy and pale, hands cool']]
  };
  var PAT_WHY = { A: 'appearance abnormal', B: 'work of breathing abnormal', C: 'circulation to the skin abnormal' };
  function genPat(seed){
    var r = rng(seed), a = r() < 0.5, b = r() < 0.5, c = r() < 0.5, key = (a ? 'A' : '') + (b ? 'B' : '') + (c ? 'C' : '');
    var age = pick(r, ['an 8-month-old', 'a 14-month-old', 'a 2-year-old', 'a 3-year-old', 'a 4-year-old', 'a 5-year-old']);
    var lead = 'From the doorway: ' + age + ' ' + pick(r, PW.A[+a]) + '; ' + pick(r, PW.B[+b]) + '; ' + pick(r, PW.C[+c]) + '.';
    var others = shuf(r, Object.keys(PAT).filter(function(k){ return k !== key; })).slice(0, 3).map(function(k){ return PAT[k]; });
    var dl = deal(r, PAT[key], others);
    return { id: 'p' + seed, kind: 'pat', lead: lead, chart: null, text: 'What does the triangle suggest?', choices: dl.choices, ans: dl.ans,
      why: key ? key.split('').map(function(k){ return PAT_WHY[k]; }).join(', ') + ': ' + PAT[key].toLowerCase() + '.' : 'All three sides look normal: stable. Go on to the hands-on assessment.',
      label: 'Triangle: ' + lead.slice(17, 90) };
  }

  /* ---- START --------------------------------------------------------------------------------------------------------- */
  function genStart(seed){
    var r = rng(seed), p = sex(r), age = int(r, 18, 80), lines = [], key;
    var out = pick(r, ['green', 'yellow', 'yellow', 'red-airway', 'red-rr', 'red-pulse', 'red-cmd', 'black']);
    var inj = pick(r, ['a leg crushed under a beam', 'burns on both arms', 'a deep cut across the scalp', 'a deformed thigh', 'chest bruising from the steering wheel', 'a bleeding forearm, now bandaged']);
    if(out === 'green'){ key = 'green'; lines.push(['Walks', 'Walks to the collection point when you call out']); }
    else {
      lines.push(['Walks', 'Cannot walk']);
      if(out === 'black'){ key = 'black'; lines.push(['Breathing', 'Not breathing; still none after you open the airway']); }
      else if(out === 'red-airway'){ key = 'red'; lines.push(['Breathing', 'Not breathing until you open the airway, then ' + int(r, 12, 26) + ' a minute']); }
      else {
        var rr = out === 'red-rr' ? int(r, 34, 44) : int(r, 12, 28);
        lines.push(['Breathing', rr + ' a minute']);
        if(out !== 'red-rr'){
          lines.push(['Perfusion', out === 'red-pulse' ? pick(r, ['No radial pulse', 'Radial pulse present, capillary refill ' + int(r, 3, 5) + ' seconds']) : pick(r, ['Radial pulse present', 'Radial pulse present, capillary refill under 2 seconds'])]);
          if(out !== 'red-pulse') lines.push(['Mental status', out === 'red-cmd' ? pick(r, ['Cannot follow simple commands', 'Mumbles, does not squeeze your hand when asked']) : pick(r, ['Squeezes your hand when asked', 'Follows simple commands'])]);
        }
        key = out === 'yellow' ? 'yellow' : 'red';
      }
    }
    var dl = deal(r, START[key], Object.keys(START).filter(function(k){ return k !== key; }).map(function(k){ return START[k]; }));
    var why = { green: 'Walking wounded are green at the outset (and triaged again later).', black: 'Not breathing after the airway is opened: black.',
      red: out === 'red-airway' ? 'Breathing that starts only after the airway is opened: red.' : out === 'red-rr' ? 'Breathing over 30 a minute: red.' : out === 'red-pulse' ? 'No radial pulse, or capillary refill over 2 seconds: red.' : 'Cannot follow simple commands: red.',
      yellow: 'Breathing 30 or less, a radial pulse, follows commands, but cannot walk: yellow.' }[key];
    return { id: 's' + seed, kind: 'start', lead: 'Mass casualty, START triage: a ' + age + '-year-old ' + p.man + ' with ' + inj + '.', chart: lines,
      text: 'Which tag?', choices: dl.choices, ans: dl.ans, why: why, label: 'START: ' + age + '-year-old ' + p.man + ' with ' + inj };
  }

  /* ---- stroke: the Cincinnati scale and the time last known well -------------------------------------------- */
  var CINC = ['Facial droop', 'Arm drift', 'Speech', 'None of the three'];
  function hm(min){ min = (min + 1440) % 1440; var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  function genStroke(seed){
    var r = rng(seed), p = sex(r), age = int(r, 52, 90);
    if(r() < 0.5){
      var bad = int(r, 0, 3), face = bad === 0, arm = bad === 1, speech = bad === 2;
      var lines = [['Smile', face ? pick(r, ['One side of the mouth droops', 'Only the right side of the face moves']) : 'Both sides move the same'],
        ['Arms out, eyes closed', arm ? pick(r, ['The left arm sinks slowly', 'The right arm sinks after a few seconds']) : 'Both arms stay level'],
        ['Says a phrase', speech ? pick(r, ['Slurs the words', 'Uses the wrong words', 'Cannot get any words out']) : 'Clear, the right words']];
      var dl = deal(r, CINC[bad], CINC.filter(function(x, i){ return i !== bad; }));
      return { id: 'k' + seed, kind: 'stroke', lead: 'A ' + age + '-year-old ' + p.man + ' whose ' + pick(r, ['daughter', 'son', 'neighbor', 'partner']) + ' says ' + p.he + ' is "not right".', chart: lines,
        text: 'Which Cincinnati test is abnormal?', choices: dl.choices, ans: dl.ans,
        why: bad < 3 ? 'Abnormal ' + CINC[bad].toLowerCase() + ': any one abnormal test means about a 70% chance of an acute stroke.' : 'All three are normal. A normal scale does not rule a stroke out; keep looking and check the glucose.',
        label: 'Cincinnati: ' + age + '-year-old ' + p.man };
    }
    var t0 = int(r, 21, 23) * 60 + int(r, 0, 11) * 5, t1 = int(r, 5, 6) * 60 + int(r, 0, 11) * 5, call = t1 + int(r, 4, 12);
    var story = pick(r, [0, 1, 2, 3, 4]), lead, key, why;
    if(story === 0){ lead = 'A ' + age + '-year-old ' + p.man + ' went to bed well at ' + hm(t0) + ' and woke at ' + hm(t1) + ' unable to lift ' + p.his + ' arm. 911 was called at ' + hm(call) + '.'; key = hm(t0); why = 'Woke with it: the last time ' + p.he + ' was known well is when ' + p.he + ' went to sleep, ' + hm(t0) + '.'; }
    else if(story === 1){ var seen = int(r, 13, 16) * 60 + int(r, 0, 11) * 5, found = seen + int(r, 60, 150), c2 = found + int(r, 4, 12); lead = 'A ' + age + '-year-old ' + p.man + ' was chatting normally with a neighbor at ' + hm(seen) + '. At ' + hm(found) + ' the neighbor found ' + p.him + ' slurring. 911 was called at ' + hm(c2) + '.'; key = hm(seen); why = 'The last time ' + p.he + ' was seen normal: ' + hm(seen) + '. Not when ' + p.he + ' was found or when 911 was called.'; }
    else if(story === 2){ var start = int(r, 7, 8) * 60 + int(r, 0, 11) * 5, c3 = start + int(r, 10, 30), arr = c3 + int(r, 4, 12); lead = 'A ' + age + '-year-old ' + p.man + ', talking with family at breakfast, suddenly could not find words at ' + hm(start) + ', in front of them. 911 was called at ' + hm(c3) + ' and you arrived at ' + hm(arr) + '.'; key = hm(start); why = 'Seen to start at ' + hm(start) + ', with witnesses: that is the onset.'; }
    else if(story === 4){
      // told out of order, as a caller tells it: the call, the finding, the last time seen fine, then bedtime
      var bed = int(r, 21, 23) * 60 + int(r, 0, 11) * 5, run = int(r, 5, 6) * 60 + int(r, 0, 11) * 5, fnd = run + int(r, 30, 70), c4 = fnd + int(r, 4, 12), sp = p.f ? 'husband' : 'wife';
      lead = '911 was called at ' + hm(c4) + ' by ' + p.his + ' ' + sp + ', who found ' + p.him + ' unable to speak at ' + hm(fnd) + '. ' + p.He + ' was fine when ' + (p.f ? 'he' : 'she') + ' left for a run at ' + hm(run) + '; ' + p.he + ' went to bed at ' + hm(bed) + '. The patient is a ' + age + '-year-old ' + p.man + '.';
      key = hm(run); why = 'Seen fine at ' + hm(run) + ', when the ' + sp + ' left for a run: later than bedtime, before the finding and the call.';
    }
    else { var mid = int(r, 1, 3) * 60 + int(r, 0, 11) * 5; lead = 'A ' + age + '-year-old ' + p.man + ' went to bed well at ' + hm(t0) + ', got up normally to use the bathroom at ' + hm(mid) + ' and went back to bed. At ' + hm(t1) + ' ' + p.he + ' woke unable to speak. 911 was called at ' + hm(call) + '.'; key = hm(mid); why = p.He + ' was last seen normal at ' + hm(mid) + ', up in the night: that is later than bedtime, so it is the last known well.'; }
    // every choice is a time the story gives, so none can be ruled out for not being in it
    var times = lead.match(/\d\d:\d\d/g), cands = times.filter(function(x, i, a){ return x !== key && a.indexOf(x) === i; });
    var dl2 = deal(r, key, cands);
    return { id: 'k' + seed, kind: 'stroke', lead: lead, chart: null, text: 'What time do you report as last known well?', choices: dl2.choices, ans: dl2.ans, why: why + ' Clot-dissolving treatment typically needs an onset within 3 to 4.5 hours.', label: 'Last known well: ' + age + '-year-old ' + p.man };
  }

  /* ---- oxygen devices ----------------------------------------------------------------------------------------- */
  var O2A = { nc: 'Nasal cannula at 1 to 6 L/min', nrb: 'Non-rebreather at 10 to 15 L/min', bvm: 'Bag-valve mask with oxygen at 15 L/min', ncHi: 'Nasal cannula at 15 L/min', none: 'No oxygen: watch and reassess',
    up: 'Turn the flow up', down: 'Turn the flow down', swap: 'Change to a nasal cannula', dry: 'Dries the nose, adds little oxygen', more: 'Delivers close to 100% oxygen', nrbLike: 'Delivers about 80 to 90% oxygen', ok: 'Nothing: it is working as it should' };
  function genO2(seed){
    var r = rng(seed), p = sex(r), age = int(r, 20, 85), c = int(r, 0, 5), lead, key, near, why, text = 'Which device and flow?';
    if(c === 0){ lead = 'A ' + age + '-year-old ' + p.man + ' with a chest cold, SpO₂ ' + int(r, 91, 93) + '%, comfortable, breathing ' + int(r, 14, 20) + ' a minute.'; key = 'nc'; near = ['nrb', 'ncHi', 'bvm']; why = 'Mild hypoxia, breathing adequately: a nasal cannula at 1 to 6 L/min, titrated to 94 to 98%.'; }
    else if(c === 1){ lead = 'A ' + age + '-year-old ' + p.man + ' with pneumonia, SpO₂ ' + int(r, 78, 85) + '%, breathing ' + int(r, 26, 32) + ' a minute, deep enough.'; key = 'nrb'; near = ['nc', 'bvm', 'ncHi']; why = 'Significant hypoxia with adequate breathing: a non-rebreather at 10 to 15 L/min, the bag inflated first.'; }
    else if(c === 2){ lead = 'A ' + age + '-year-old ' + p.man + ' breathing ' + int(r, 4, 6) + ' shallow breaths a minute, SpO₂ ' + int(r, 70, 84) + '%.'; key = 'bvm'; near = ['nrb', 'nc', 'ncHi']; why = 'Breathing that is inadequate needs a bag-valve mask at 15 L/min: you move the air.'; }
    else if(c === 3){ lead = 'A ' + age + '-year-old ' + p.man + ' on a non-rebreather at ' + int(r, 4, 8) + ' L/min. The bag goes flat each time ' + p.he + ' breathes in.'; text = 'What do you do?'; key = 'up'; near = ['down', 'swap', 'ok']; why = 'A collapsing reservoir means the flow is too low: below about 10 L/min a non-rebreather cannot keep its bag full.'; }
    else if(c === 4){ lead = 'A ' + age + '-year-old ' + p.man + ' has a nasal cannula running at ' + int(r, 10, 15) + ' L/min.'; text = 'What does the extra flow do?'; key = 'dry'; near = ['more', 'nrbLike']; why = 'Above 6 L/min a cannula dries and irritates the nose without adding much oxygen.'; }
    else { lead = 'A ' + age + '-year-old ' + p.man + ' with known COPD, SpO₂ ' + int(r, 85, 87) + '%, breathing comfortably at ' + int(r, 18, 22) + ' a minute.'; key = 'nc'; near = ['none', 'bvm', 'ncHi']; why = 'Known COPD: oxygen titrated toward 88 to 92%, often by cannula. A lower target is a reason to titrate, never to withhold.'; }
    var dl = deal(r, O2A[key], near.slice(0, 3).map(function(k){ return O2A[k]; }));
    return { id: 'x' + seed, kind: 'o2', lead: lead, chart: null, text: text, choices: dl.choices, ans: dl.ans, why: why, label: 'Oxygen: ' + lead.slice(0, 80) };
  }

  /* ---- burns: the body map's own generator (burns.js), as a multiple choice ------------------------------------- */
  function genBurns(seed, B){
    B = B || (typeof window !== 'undefined' && window.NremtBurns && window.NremtBurns.pure);
    var q = B.genEstimate(seed), ans = B.qAnswer(q), r = rng(seed * 7 + 1);
    // the classic slips (choicesG) first, then a nine or half a nine away, so the key's place among the four (lowest,
    // second, third, highest) is chosen evenly and the middle gives nothing away
    var q4 = function(v){ return Math.abs(v * 4 - Math.round(v * 4)) < 1e-9; };
    var slips = B.choicesG(q).filter(function(v){ return v !== ans; });
    var extra = [4.5, 9, 13.5, 18, 22.5, 27].reduce(function(a, d){ return a.concat([ans - d, ans + d]); }, []).filter(function(v){ return v > 0 && v <= 100 && q4(v); });
    var lowP = slips.filter(function(v){ return v < ans; }).concat(shuf(r, extra.filter(function(v){ return v < ans; }))), highP = slips.filter(function(v){ return v > ans; }).concat(shuf(r, extra.filter(function(v){ return v > ans; })));
    var uniq = function(a){ return a.filter(function(v, i){ return a.indexOf(v) === i; }); };
    lowP = uniq(lowP); highP = uniq(highP);
    var want = int(r, 0, 3), below = Math.min(want, lowP.length); if(3 - below > highP.length) below = 3 - highP.length;
    var others = lowP.slice(0, below).concat(highP.slice(0, 3 - below)).map(function(v){ return (Math.round(v * 1000) / 1000) + '%'; });
    var dl = deal(r, ans + '%', others);
    return { id: 'b' + seed, kind: 'burns', lead: q.text, chart: null, text: 'About what percent of the body surface is burned?', choices: dl.choices, ans: dl.ans,
      why: (q.child ? 'Child chart (head 18%, each leg 13.5%)' : 'Adult Rule of Nines') + ': ' + ans + '%.' + (q.palms ? ' The palm patches add about 1% each.' : ''), label: 'Rule of nines: ' + q.text.slice(0, 80) };
  }

  var GEN = { vitals: genVitals, gcs: genGcs, apgar: genApgar, pat: genPat, burns: genBurns, start: genStart, stroke: genStroke, o2: genO2 };
  var PRE = { v: 'vitals', g: 'gcs', a: 'apgar', p: 'pat', b: 'burns', s: 'start', k: 'stroke', x: 'o2' };
  function gen(kind, seed){ return GEN[kind](seed); }
  function byId(id){ var m = /^([vgapbskx])(\d{1,9})$/.exec(id || ''); return m ? gen(PRE[m[1]], +m[2]) : null; }
  var api = { VITALS: VITALS, PALS: PALS, rowOf: rowOf, sbpFloor: sbpFloor, GCS: GCS, gcsBand: gcsBand, APGAR: APGAR, PAT: PAT, START: START, O2: O2, o2pct: o2pct, CINC: CINC, gen: gen, byId: byId, GEN: GEN };
  if(typeof window !== 'undefined') window.NremtRefGen = api;
})();
