/* Burns mode of the body map: the Rule of Nines, on a body you paint.

   window.NremtBurns.mount(root, { record, q, anim, onChange, onSettle, onPaint })
     anim      true: a region's burn fades in or out (about 0.3 s) and the total counts with what is drawn
               (tools v2, docs/tools-v2-nremt-body-map-brief.md); reduced motion gets the result at once
     onChange  fn(ev) the moment a region, the chart or the whole body changes:
               ev = { kind: 'mark' | 'age' | 'clear', id, mark, prev, total, child }
     onSettle  fn(ev) once the picture shows that change (the fade has ended)
     onPaint   fn(total, terms) after every frame drawn: the total that frame shows and each burned region's drawn
               share [{ id, v, done }] (the sum under the total)
   Returns { quiz, stop, figs, setChild, setBrush, clear, marks, total, child, brush, shown, regionName }.

   One job: estimate how much of the body is burned, fast, by the Rule of
   Nines, and know which regions carry how much.

   Why a 2D front and back outline and not the 3D body: the Rule of Nines is a
   map of surface regions (front of the trunk, back of a leg), and the 3D model
   is bones and organs with a skin layer that has no region boundaries, so
   painting "the back of the left leg" on it would be guesswork. Two flat
   figures side by side show front and back at once, which is how the rule is
   taught and how the total adds up.

   Percentages (docs/tools-upgrade-notes/nremt-body.md, For accuracy review):
   adult: head and neck 9, each arm 9, anterior trunk 18 (chest 9, abdomen 9),
   posterior trunk 18 (upper back 9, lower back and buttocks 9), each leg 18,
   genitals 1. Child (the course's own study notes, chapter 30, and bank
   question 533): head and neck 18 and each leg 13.5; everything else as adult.
   Each limb and the head split evenly front and back. */
(function(){
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function say(t){ if(window.LevlAnnounce) window.LevlAnnounce.say(t); }

  /* ---- The regions -------------------------------------------------------- */
  var REGIONS = [
    { id:'head-f',  view:'front', name:'Head and neck, front', whole:'head', adult:4.5, child:9 },
    { id:'head-b',  view:'back',  name:'Head and neck, back',  whole:'head', adult:4.5, child:9 },
    { id:'chest',   view:'front', name:'Chest',                whole:'antTrunk', adult:9, child:9 },
    { id:'abdomen', view:'front', name:'Abdomen',              whole:'antTrunk', adult:9, child:9 },
    { id:'upback',  view:'back',  name:'Upper back',           whole:'postTrunk', adult:9, child:9 },
    { id:'lowback', view:'back',  name:'Lower back and buttocks', whole:'postTrunk', adult:9, child:9 },
    { id:'genitals',view:'front', name:'Genitals',             whole:'genitals', adult:1, child:1 },
    { id:'rarm-f',  view:'front', name:'Right arm, front',     whole:'rarm', adult:4.5, child:4.5 },
    { id:'rarm-b',  view:'back',  name:'Right arm, back',      whole:'rarm', adult:4.5, child:4.5 },
    { id:'larm-f',  view:'front', name:'Left arm, front',      whole:'larm', adult:4.5, child:4.5 },
    { id:'larm-b',  view:'back',  name:'Left arm, back',       whole:'larm', adult:4.5, child:4.5 },
    { id:'rleg-f',  view:'front', name:'Right leg, front',     whole:'rleg', adult:9, child:6.75 },
    { id:'rleg-b',  view:'back',  name:'Right leg, back',      whole:'rleg', adult:9, child:6.75 },
    { id:'lleg-f',  view:'front', name:'Left leg, front',      whole:'lleg', adult:9, child:6.75 },
    { id:'lleg-b',  view:'back',  name:'Left leg, back',       whole:'lleg', adult:9, child:6.75 }
  ];
  var R = {}; REGIONS.forEach(function(r){ R[r.id] = r; });
  var WHOLE = {
    head:{ name:'The head and neck', adult:9, child:18 },
    antTrunk:{ name:'The front of the trunk', adult:18, child:18 },
    postTrunk:{ name:'The back of the trunk', adult:18, child:18 },
    genitals:{ name:'The genitals', adult:1, child:1 },
    rarm:{ name:'Each arm', adult:9, child:9 }, larm:{ name:'Each arm', adult:9, child:9 },
    rleg:{ name:'Each leg', adult:18, child:13.5 }, lleg:{ name:'Each leg', adult:18, child:13.5 }
  };
  /* Groups a scenario can name: a whole part, both of its halves. */
  var PARTS = {
    'head':['head-f','head-b'], 'right arm':['rarm-f','rarm-b'], 'left arm':['larm-f','larm-b'],
    'right leg':['rleg-f','rleg-b'], 'left leg':['lleg-f','lleg-b'], 'anterior trunk':['chest','abdomen'],
    'back':['upback','lowback'], 'genitals':['genitals']
  };

  function pct(id, child){ return child ? R[id].child : R[id].adult; }
  /* marks: { regionId: 1 (full) | 0.5 (half) } */
  function total(marks, child){
    var t = 0;
    for(var id in marks) if(R[id]) t += pct(id, child) * marks[id];
    return Math.round(t * 1000) / 1000;
  }
  function fmt(n){ return (Math.round(n * 1000) / 1000).toString(); }

  /* ---- Quiz bank ----------------------------------------------------------
     estimate: the regions burned (whole regions), the student picks the TBSA.
     paint: a target the student paints, any combination that adds up. */
  var ESTIMATE = [
    { id:'arm-trunk', child:false, text:'An adult has burns to the entire right arm and the entire front of the trunk (chest and abdomen).', parts:['right arm','anterior trunk'] },
    { id:'both-arms', child:false, text:'An adult has burns covering both arms completely, front and back.', parts:['right arm','left arm'] },
    { id:'leg-back', child:false, text:'An adult has burns to the entire left leg and the entire back.', parts:['left leg','back'] },
    { id:'head-arm', child:false, text:'An adult has burns to the head and neck and the entire left arm.', parts:['head','left arm'] },
    { id:'legs-front', child:false, text:'An adult has burns to the front of both legs only.', regions:['rleg-f','lleg-f'] },
    { id:'genital-legs', child:false, text:'An adult has burns to the genitals and the front of both legs.', regions:['genitals','rleg-f','lleg-f'] },
    { id:'lowback-legs', child:false, text:'An adult who sat in a hot liquid has burns to the lower back and buttocks and the back of both legs.', regions:['lowback','rleg-b','lleg-b'] },
    { id:'c-head', child:true, text:'A small child has burns to the entire head and neck.', parts:['head'] },
    { id:'c-head-legs', child:true, text:'A small child has burns to the head and neck and both legs.', parts:['head','right leg','left leg'] },
    { id:'c-arm-trunk', child:true, text:'A small child has burns to the entire right arm and the front of the trunk.', parts:['right arm','anterior trunk'] },
    { id:'c-leg', child:true, text:'A small child has burns to the entire right leg.', parts:['right leg'] }
  ];
  var PAINT = [
    { id:'paint-27', child:false, target:27 },
    { id:'paint-36', child:false, target:36 },
    { id:'paint-18', child:false, target:18 },
    { id:'paint-45', child:false, target:45 },
    { id:'paint-c27', child:true, target:27 }
  ];
  function scenarioRegions(q){
    if(q.regions) return q.regions.slice();
    var out = []; q.parts.forEach(function(p){ out = out.concat(PARTS[p]); });
    return out;
  }
  function scenarioAnswer(q, child){
    var m = {}; scenarioRegions(q).forEach(function(id){ m[id] = 1; });
    return total(m, child == null ? q.child : child);
  }
  /* Choices: the answer and the classic mistakes: the other age's chart, a
     region counted as half or double (front only / both sides), one region off. */
  function choices(q){
    var ans = scenarioAnswer(q), set = [ans];
    var alt = scenarioAnswer(q, !q.child);
    [alt, ans + 9, ans - 9, ans / 2, ans + 4.5, ans * 2].forEach(function(v){
      v = Math.round(v * 100) / 100;
      if(v > 0 && v <= 100 && set.indexOf(v) < 0 && set.length < 4) set.push(v);
    });
    return set.sort(function(a, b){ return a - b; });
  }

  /* ---- Generated questions (depth round 2026-12, docs/tools-v2-nremt-body-map-brief.md "Depth") ---------------
     Three kinds, each rebuilt from a seed so a missed case comes back the same and ?q=<id> opens it again:
       ge<seed>  estimate: a patient, how they were burned, one to four burned areas (whole parts, front or back
                 halves, "the lower half all the way around") and sometimes scattered patches by the palm rule;
                 pick the TBSA from four choices.
       gp<seed>  paint a total: a target that some set of whole regions adds up to, on the adult or child chart.
       gm<seed>  mark it: burned areas named in words (the patient's right and left, front and back); mark exactly
                 those regions. Tests front against back and the patient's side, which a total cannot.
     Every number comes from REGIONS above; nothing here holds a percentage of its own (the palm rule's 1% aside). */
  function rng(seed){
    var a = seed >>> 0;
    return function(){ a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function pickOf(r, a){ return a[Math.floor(r() * a.length)]; }
  /* Areas a call can name. m: region -> share of it burned (1 whole, 0.5 half). mark: true when the area is whole
     regions only, so it can be marked with the full brush. */
  var AREAS = [
    { t:'the entire head and neck', m:{ 'head-f':1, 'head-b':1 }, mark:true },
    { t:'the face and the front of the neck', m:{ 'head-f':1 }, mark:true },
    { t:'the back of the head and neck', m:{ 'head-b':1 }, mark:true },
    { t:'the chest', m:{ chest:1 }, mark:true },
    { t:'the abdomen', m:{ abdomen:1 }, mark:true },
    { t:'the entire front of the trunk (chest and abdomen)', m:{ chest:1, abdomen:1 }, mark:true },
    { t:'the upper back', m:{ upback:1 }, mark:true },
    { t:'the lower back and buttocks', m:{ lowback:1 }, mark:true },
    { t:'the entire back from the shoulders to the buttocks', m:{ upback:1, lowback:1 }, mark:true },
    { t:'the genitals', m:{ genitals:1 }, mark:true },
    { t:'the lower half of the chest', m:{ chest:0.5 } }
  ];
  [['right','r'],['left','l']].forEach(function(s){
    var S = s[0], k = s[1];
    AREAS.push(
      { t:'the entire ' + S + ' arm', m:mk([k + 'arm-f', k + 'arm-b']), mark:true },
      { t:'the front of the ' + S + ' arm', m:mk([k + 'arm-f']), mark:true },
      { t:'the back of the ' + S + ' arm', m:mk([k + 'arm-b']), mark:true },
      { t:'the whole lower half of the ' + S + ' arm (front and back)', m:mkh([k + 'arm-f', k + 'arm-b']) },
      { t:'the entire ' + S + ' leg', m:mk([k + 'leg-f', k + 'leg-b']), mark:true },
      { t:'the front of the ' + S + ' leg', m:mk([k + 'leg-f']), mark:true },
      { t:'the back of the ' + S + ' leg', m:mk([k + 'leg-b']), mark:true },
      { t:'the whole lower half of the ' + S + ' leg (front and back)', m:mkh([k + 'leg-f', k + 'leg-b']) },
      { t:'the front of the ' + S + ' thigh', m:mkh([k + 'leg-f']), adultOnly:true }
    );
  });
  function mk(ids){ var m = {}; ids.forEach(function(i){ m[i] = 1; }); return m; }
  function mkh(ids){ var m = {}; ids.forEach(function(i){ m[i] = 0.5; }); return m; }
  var ADULT_WHO = [['man','He'],['woman','She']];
  var CHILD_AGE = ['18 month old','2 year old','3 year old','4 year old'], INFANT_AGE = ['6 month old','9 month old','11 month old'];
  /* How they were burned, fitted to where (review 2026-12-16): a spill or a splash burns what faces it, so a scald,
     steam or cooking oil story goes only with burns on the front and top of the body (the face, chest, abdomen, the
     fronts of the arms) and a small total. Burns of the genitals, buttocks, back or backs of the legs with a scald story
     are the pattern EMTs are taught to recognize as possible abuse, so every other case gets a flame story. */
  var FLAME_ADULT = ['was caught in a house fire','was burned when a gas grill flared up','was burned by a flash fire in a garage',
    'was burned when a brush pile {he} was lighting flared','was burned when {his} clothing caught fire at a campfire','was pulled from a car fire'];
  var SPLASH_ADULT = ['was burned when a pan of cooking oil caught fire and splashed','was scalded by steam from a broken radiator hose'];
  var FLAME_CHILD = ['was caught in a house fire','was burned by a space heater that tipped over','was burned when {his} clothing caught fire near a fire pit'];
  var SPLASH_CHILD = ['pulled a cup of hot coffee off a table onto {him}self','pulled a pot of hot water off the stove onto {him}self'];
  var FLAME_INFANT = ['was caught in a house fire','was burned when a space heater tipped over next to {his} crib'];
  var SPLASH_INFANT = ['was burned when a cup of hot tea spilled onto {him}'];
  var FRONT = { 'head-f':1, chest:1, abdomen:1, 'rarm-f':1, 'larm-f':1 };
  var DIAPER = { genitals:1, lowback:1 };
  var PALMS = ['', 'one', 'two', 'three', 'four', 'five'];
  function joinList(a){ return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + (a.length > 2 ? ',' : '') + ' and ' + a[a.length - 1]; }
  function overlaps(m, n){ for(var k in n) if(m[k]) return true; return false; }
  function addM(m, n){ for(var k in n) m[k] = n[k]; }
  // "an 18 month old", "an 80 year old", "a 9 month old"
  function art(t){ return (/^(8|11|18|8\d)\b/.test(t) ? 'An ' : 'A ') + t; }
  function person(r, child){
    if(child){
      var boy = r() < 0.5, inf = r() < 0.3;
      return { who:art(pickOf(r, inf ? INFANT_AGE : CHILD_AGE)) + ' ' + (inf ? 'infant' : boy ? 'boy' : 'girl'), he: boy ? 'He' : 'She', inf:inf };
    }
    var w = pickOf(r, ADULT_WHO), age = 18 + Math.floor(r() * 63);
    return { who:art(age + ' year old') + ' ' + w[0], he:w[1] };
  }
  function how(r, child, p, m){
    var front = Object.keys(m).every(function(k){ return FRONT[k]; }), small = total(m, child) <= (child ? 10 : 18);
    var splash = front && small && r() < 0.5;
    var list = child ? (p.inf ? (splash ? SPLASH_INFANT : FLAME_INFANT) : (splash ? SPLASH_CHILD : FLAME_CHILD)) : (splash ? SPLASH_ADULT : FLAME_ADULT);
    var h = pickOf(r, list), he = p.he === 'He';
    return h.replace('{he}', he ? 'he' : 'she').replace('{his}', he ? 'his' : 'her').replace('{him}', he ? 'him' : 'her');
  }
  function areasFor(r, n, markOnly, child){
    // a child's thigh would be 3.375%: not a number anyone estimates, so the thigh is adult only
    var m = {}, used = [], pool = AREAS.filter(function(a){ return (!markOnly || a.mark) && !(child && a.adultOnly); }), tries = 0;
    while(used.length < n && tries++ < 200){
      var a = pickOf(r, pool);
      if(overlaps(m, a.m)) continue;
      addM(m, a.m); used.push(a);
    }
    // a child burned only on the genitals or the lower back and buttocks is the inflicted-injury pattern whatever the
    // story (a house fire does not burn only there), so a child's case always names another area too (recheck 2026-12-17)
    while(child && Object.keys(m).every(function(k){ return DIAPER[k]; }) && tries++ < 400){
      var b = pickOf(r, pool);
      if(overlaps(m, b.m) || Object.keys(b.m).every(function(k){ return DIAPER[k]; })) continue;
      addM(m, b.m); used.push(b);
    }
    return { m: m, used: used };
  }
  function genEstimate(seed){
    var r = rng(seed), child = r() < 0.35, p = person(r, child), n = 1 + Math.floor(r() * (child ? 3 : 4));
    var A = areasFor(r, n, false, child), palms = r() < 0.3 ? 1 + Math.floor(r() * 5) : 0;
    var parts = A.used.map(function(a){ return a.t; });
    // scattered patches could be anywhere, so a case with them is a flame story
    var text = p.who + ' ' + how(r, child, p, palms ? { genitals:1 } : A.m) + '. ' + p.he + ' has partial-thickness burns to ' + joinList(parts) + '.' +
      (palms ? ' ' + p.he + ' also has small scattered burns elsewhere that together are about the size of ' + PALMS[palms] + ' of ' + (p.he === 'He' ? 'his' : 'her') + ' own palms, fingers included.' : '');
    return { id:'ge' + seed, gen:true, child:child, text:text, marks:A.m, palms:palms, areas:parts };
  }
  function genPaint(seed){
    var r = rng(seed), child = r() < 0.35, n = 1 + Math.floor(r() * 4), A = areasFor(r, n, true);
    return { id:'gp' + seed, gen:true, child:child, target: total(A.m, child) };
  }
  function genMark(seed){
    var r = rng(seed), child = r() < 0.3, p = person(r, child), n = 1 + Math.floor(r() * 3), A = areasFor(r, n, true, child);
    var parts = A.used.map(function(a){ return a.t; });
    return { id:'gm' + seed, gen:true, child:child, marks:A.m, areas:parts,
      text: p.who + ' ' + how(r, child, p, A.m) + '. ' + p.he + ' has partial-thickness burns to ' + joinList(parts) + '.' };
  }
  /* Rebuild a question from its id: generated, or one of the 16 authored ones (kept for old Review links). */
  function byId(id){
    var m = /^g([epm])(\d{1,9})$/.exec(id || '');
    if(m){ var s = +m[2]; return m[1] === 'e' ? { id:id, kind:'estimate', q:genEstimate(s) } : m[1] === 'p' ? { id:id, kind:'paint', q:genPaint(s) } : { id:id, kind:'mark', q:genMark(s) }; }
    var e = ESTIMATE.filter(function(q){ return q.id === id; })[0]; if(e) return { id:id, kind:'estimate', q:e };
    var p = PAINT.filter(function(q){ return q.id === id; })[0]; if(p) return { id:id, kind:'paint', q:p };
    return null;
  }
  function newSeed(){ return 1 + Math.floor(Math.random() * 999999); }
  /* A generated estimate's marks and answer; an authored one's from its regions. */
  function qMarks(q){ if(q.marks) return q.marks; var m = {}; scenarioRegions(q).forEach(function(id){ m[id] = 1; }); return m; }
  function qAnswer(q, child){ var c = child == null ? q.child : child; return Math.round((total(qMarks(q), c) + (q.palms || 0)) * 1000) / 1000; }
  /* Choices for any estimate: the answer and the classic mistakes: the other age's chart, a half area counted whole,
     the palm patches left out, one nine (or half a nine) off. */
  function choicesG(q){
    var ans = qAnswer(q), set = [ans], m = qMarks(q), whole = {};
    for(var k in m) whole[k] = 1;
    var cands = [qAnswer(q, !q.child), Math.round((total(whole, q.child) + (q.palms || 0)) * 1000) / 1000, q.palms ? ans - q.palms : null,
      ans + 9, ans - 9, ans + 4.5, ans - 4.5, ans * 2, ans + 18];
    cands.forEach(function(v){
      if(v == null) return;
      v = Math.round(v * 1000) / 1000;
      // quarters only, as every answer is: an odd decimal would mark itself as a wrong choice
      if(v > 0 && v <= 100 && Math.abs(v * 4 - Math.round(v * 4)) < 1e-9 && set.indexOf(v) < 0 && set.length < 4) set.push(v);
    });
    return set.sort(function(a, b){ return a - b; });
  }

  /* ---- Drawing ------------------------------------------------------------
     The figures are the body map's own 3D model (BodyParts3D), rendered flat
     by scripts/build-body-figures.mjs into assets/body-figs/ with each Rule of
     Nines region measured from the skeleton: the neck line at the shoulders,
     the arm lines from the acromion down the armpit, chest from abdomen at
     T12/L1, the abdomen's lower edge on the inguinal line (ASIS to pubis), the
     back's at the gluteal fold. assets/body-figures.js carries the paths. The
     child figure has the child's proportions (bigger head, shorter legs).
     Front view: the patient's right is on the viewer's left; back view: the
     reverse. */
  var PATH_OF = {
    'head-f':'head', chest:'upper', abdomen:'lower', genitals:'genitals', 'rarm-f':'armL', 'larm-f':'armR', 'rleg-f':'legL', 'lleg-f':'legR',
    'head-b':'head', upback:'upper', lowback:'lower', 'larm-b':'armL', 'rarm-b':'armR', 'lleg-b':'legL', 'rleg-b':'legR'
  };
  function el(tag, attrs, parent){
    var n = document.createElementNS(NS, tag);
    for(var k in attrs) n.setAttribute(k, attrs[k]);
    if(parent) parent.appendChild(n);
    return n;
  }
  function figData(variant, view){
    var F = window.LevlBodyFigs, f = F && F.figs[variant + '-' + view];
    // the anatomy-view patient (owner's pick, same figure as the scenario sim), not the plain skin mannequin
    return f ? { f: f, url: F.url(f.anat ? { src: f.anat } : f) } : null;
  }
  function drawFigure(svg, view, uid, variant){
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    var d = figData(variant, view);
    if(!d){ svg.setAttribute('viewBox', '0 0 100 100'); return {}; }
    var f = d.f;
    svg.setAttribute('viewBox', '0 0 ' + f.w + ' ' + f.h);
    var defs = el('defs', {}, svg);
    var clip = el('clipPath', { id:'bnClip' + uid }, defs); el('path', { d:f.anat && f.anatOutline || f.outline }, clip);
    var hitClip = el('clipPath', { id:'bnHit' + uid }, defs); el('path', { d:f.hitOutline }, hitClip);
    // burned skin: a mottled tint (turbulence) over the figure's own shading
    var flt = el('filter', { id:'bnBurn' + uid, x:'0', y:'0', width:'1', height:'1', 'color-interpolation-filters':'sRGB' }, defs);
    el('feTurbulence', { type:'fractalNoise', baseFrequency:'0.06', numOctaves:'2', seed:'7', result:'n' }, flt);
    el('feColorMatrix', { in:'n', type:'matrix', values:'0 0 0 0 0.42  0 0 0 0 0.06  0 0 0 0 0.03  0 0 0 -1.1 0.62', result:'m' }, flt);
    el('feComposite', { in:'m', in2:'SourceGraphic', operator:'in', result:'mc' }, flt);
    el('feMerge', {}, flt).append(el('feMergeNode', { in:'SourceGraphic' }), el('feMergeNode', { in:'mc' }));
    svg._burn = 'bnBurn' + uid;
    var pat = el('pattern', { id:'bnHalf' + uid, width:'22', height:'22', patternUnits:'userSpaceOnUse', patternTransform:'rotate(45)' }, defs);
    el('rect', { width:'10', height:'22', class:'bn-half-st' }, pat);
    el('image', { href: d.url, width:f.w, height:f.h, class:'bn-skin', 'aria-hidden':'true', preserveAspectRatio:'none' }, svg);
    var paintLayer = el('g', { 'clip-path':'url(#bnClip' + uid + ')', 'aria-hidden':'true' }, svg);
    el('path', { d:f.anat && f.anatOutline || f.outline, class:'bn-outline', 'aria-hidden':'true' }, svg);
    var hitLayer = el('g', {}, svg);
    var labels = el('g', { 'aria-hidden':'true', class:'bn-labels' }, svg);
    var regs = {};
    // the genitals last, so their (larger) tap area sits over the abdomen and legs
    REGIONS.filter(function(r){ return r.view === view; })
      .sort(function(a, b){ return (a.id === 'genitals') - (b.id === 'genitals'); })
      .forEach(function(r){
        var key = PATH_OF[r.id];
        var shape = el('path', { d:f.regions[key], class:'bn-shape' + (r.id === 'genitals' ? ' bn-shape--sm' : '') }, paintLayer);
        var g = el('g', { class:'bn-reg', 'data-region': r.id, role:'button', tabindex:'0' }, hitLayer);
        if(r.id === 'genitals') el('path', { d:f.regions.genitalHit, class:'bn-hit' }, g);
        else el('path', { d:f.regions[key], class:'bn-hit', 'clip-path':'url(#bnHit' + uid + ')' }, g);
        var at = f.anchors[key];
        var t = el('text', { x:at[0], y:at[1], class:'bn-pct' + (r.id === 'genitals' ? ' bn-pct--sm' : ''), dy:'0.36em' }, labels);
        if(r.id === 'genitals'){ t.setAttribute('x', at[0] + 34); }
        // a child's thigh number sits lower, clear of the 1% genital label (their legs are short)
        if(variant === 'child' && /^leg/.test(key)) t.setAttribute('y', at[1] + 45);
        regs[r.id] = { g:g, t:t, shape:shape };
      });
    // the 1% label sits beside the groin with a leader, as small as the region is
    var gl = regs.genitals;
    if(gl){
      var a = f.anchors.genitals;
      el('path', { d:'M' + (a[0] + 9) + ' ' + a[1] + 'L' + (a[0] + 30) + ' ' + a[1], class:'bn-leader' }, labels);
    }
    svg._half = 'bnHalf' + uid;
    return regs;
  }

  /* ---- Weighted pick: a missed question comes back more often (session) -- */
  function pick(pool, misses, lastId){
    var bag = [];
    pool.forEach(function(p){ var w = 10 + Math.min(misses[p.id] || 0, 3) * 5; for(var i = 0; i < w; i++) bag.push(p); });
    var p, n = 0;
    do { p = bag[Math.floor(Math.random() * bag.length)]; n++; } while(n < 40 && pool.length > 1 && p.id === lastId);
    return p;
  }

  /* ======================================================================= */
  function mount(root, opts){
    opts = opts || {};
    var record = opts.record || function(){};
    var st = { child:false, brush:1, marks:{}, quiz:null, answered:false, misses:Object.create(null), tally:[0,0], last:null, show:null, again:[], n:0 };

    root.innerHTML =
      '<div class="bn-bar">' +
        '<div class="bn-seg" role="group" aria-label="Patient">' +
          '<button type="button" data-age="adult">Adult</button><button type="button" data-age="child">Child</button></div>' +
        '<button type="button" class="bn-quiz" aria-pressed="false">Quiz me</button>' +
        '<button type="button" class="bn-clear" hidden>Clear</button>' +
      '</div>' +
      '<p class="bn-cue">Tap a region to mark it burned, or drag across several.</p>' +
      '<div class="bn-grid">' +
        '<div class="bn-figs">' +
          '<figure class="bn-fig"><figcaption>Front</figcaption><svg class="bn-svg" data-view="front" aria-label="Body, front. Each region is a button."></svg></figure>' +
          '<figure class="bn-fig"><figcaption>Back</figcaption><svg class="bn-svg" data-view="back" aria-label="Body, back. Each region is a button."></svg></figure>' +
          '<p class="bn-credit">Figures rendered from <a href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noopener">BodyParts3D</a>, © 2008 Life Science Integrated Database Center, <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 Japan</a>.</p>' +
        '</div>' +
        '<div class="bn-side">' +
          '<div class="bn-qpanel" hidden></div>' +
          '<div class="bn-total" aria-live="polite"><span class="bn-k">Total body surface area burned</span><span class="bn-num">0%</span><span class="bn-age"></span></div>' +
          '<div class="bn-info"></div>' +
          '<ul class="bn-list"></ul>' +
          '<details class="bn-more"><summary>More options</summary><div class="bn-more-in">' +
            '<div class="bn-seg" role="group" aria-label="Brush">' +
              '<button type="button" data-brush="1">Full</button><button type="button" data-brush="0.5">Half</button><button type="button" data-brush="0">Erase</button></div>' +
            '<p class="bn-palm"><b>Half</b> marks part of a region. <b>Palm rule.</b> The patient’s own palm, fingers included, is about 1% of their body surface. Use it for small or scattered burns the big regions do not fit.</p>' +
          '</div></details>' +
        '</div>' +
      '</div>';

    /* Element references are taken once here, not looked up under root later,
       so a host page can move the parts (the Tool Studio puts the figures on
       its stage and the controls in its dock). */
    var svgs = { front: root.querySelector('svg[data-view="front"]'), back: root.querySelector('svg[data-view="back"]') };
    var figsEl = root.querySelector('.bn-figs');
    var ageBtns = Array.prototype.slice.call(root.querySelectorAll('[data-age]'));
    var brushBtns = Array.prototype.slice.call(root.querySelectorAll('[data-brush]'));
    var regs = {}, drawn = null;
    /* What is drawn: each region's burn as a fraction (0, 0.5 or 1 when still); with opts.anim it moves toward the
       mark over FADE ms and the total shown is read from it, never from the marks (rule 14). */
    var FADE = 280, shownF = {}, lvlOf = {}, tw = 0, twLast = 0, pend = null;
    function reducedM(){ try{ if(window.LevlMotion && window.LevlMotion.reduced) return !!window.LevlMotion.reduced(); return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
    function shownTotal(){ var t = 0; REGIONS.forEach(function(r){ t += pct(r.id, st.child) * (shownF[r.id] || 0); }); return t; }
    function settled(){ return REGIONS.every(function(r){ return Math.abs((shownF[r.id] || 0) - (st.marks[r.id] || 0)) < 1e-6; }); }
    function step(now){
      tw = 0;
      var dt = Math.min(now - (twLast || now), 64); twLast = now;
      var d = dt / FADE;
      REGIONS.forEach(function(r){
        var a = shownF[r.id] || 0, b = st.marks[r.id] || 0;
        if(a === b) return;
        shownF[r.id] = a < b ? Math.min(b, a + d) : Math.max(b, a - d);
      });
      paint();
      if(!settled()){ tw = requestAnimationFrame(step); return; }
      twLast = 0;
      if(pend){ var ev = pend; pend = null; ev.total = total(st.marks, st.child); if(opts.onSettle) opts.onSettle(ev); }
    }
    function kick(ev){
      if(ev) pend = ev;
      if(!opts.anim || reducedM() || !figsEl.offsetParent){
        REGIONS.forEach(function(r){ shownF[r.id] = st.marks[r.id] || 0; });
        paint();
        if(pend){ var e2 = pend; pend = null; e2.total = total(st.marks, st.child); if(opts.onSettle) opts.onSettle(e2); }
        return;
      }
      if(!tw){ twLast = 0; tw = requestAnimationFrame(step); }
    }
    function draw(){
      var variant = st.child ? 'child' : 'adult';
      if(drawn === variant || !figData(variant, 'front')) return;
      drawn = variant; regs = {};
      ['front','back'].forEach(function(v, i){
        var svg = svgs[v];
        var r = drawFigure(svg, v, i + '' + Math.floor(Math.random() * 1e6), variant);
        for(var k in r) regs[k] = r[k];
      });
      REGIONS.forEach(function(r){
        var x = regs[r.id]; if(!x) return;
        var hot = function(on){ return function(){ x.shape.classList.toggle('is-hot', on); }; };
        x.g.addEventListener('pointerenter', hot(true)); x.g.addEventListener('pointerleave', hot(false));
        x.g.addEventListener('focus', hot(true)); x.g.addEventListener('blur', hot(false));
        x.g.addEventListener('click', function(){ if(!moved) apply(r.id, st.brush, true); });
        x.g.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); apply(r.id, st.brush, true); } });
      });
    }
    var total$ = root.querySelector('.bn-num'), age$ = root.querySelector('.bn-age');
    var info = root.querySelector('.bn-info'), list = root.querySelector('.bn-list');
    var qpanel = root.querySelector('.bn-qpanel'), clearBtn = root.querySelector('.bn-clear'), cue = root.querySelector('.bn-cue');

    function paint(){
      draw();
      REGIONS.forEach(function(r){
        var x = regs[r.id], f = opts.anim ? shownF[r.id] || 0 : st.marks[r.id] || 0, mk = st.marks[r.id] || 0;
        // the level drawn: the mark, or while a burn fades out, the one it had
        if(mk) lvlOf[r.id] = mk; else if(!f) lvlOf[r.id] = 0;
        var m = opts.anim ? (f ? lvlOf[r.id] || mk || 1 : 0) : mk;
        if(!x) return;
        x.shape.style.opacity = opts.anim && m ? Math.max(0, Math.min(1, f / m)).toFixed(3) : '';
        var shown = st.show && st.show[r.id];
        [x.g, x.shape, x.t].forEach(function(n){
          n.classList.toggle('is-full', m === 1);
          n.classList.toggle('is-half', m === 0.5);
          n.classList.toggle('is-shown', !!shown);
        });
        // half burned, or half of a region named in an estimate question: hatched
        x.shape.style.fill = m === 0.5 || (!m && shown === 0.5) ? 'url(#' + x.g.ownerSVGElement._half + ')' : '';
        x.shape.style.filter = m ? 'url(#' + x.g.ownerSVGElement._burn + ')' : '';
        var p = pct(r.id, st.child);
        var hideNum = st.quiz && st.quiz.kind === 'estimate' && !st.answered;
        x.t.textContent = hideNum ? '' : fmt(p);
        x.g.setAttribute('aria-label', r.name + ', ' + fmt(p) + ' percent' + (m === 1 ? ', burned' : m === 0.5 ? ', half burned' : ''));
      });
      var t = opts.anim ? shownTotal() : total(st.marks, st.child);
      if(opts.anim && !settled()) t = Math.round(t * 10) / 10;
      /* In "paint a 27% burn" the total is the answer, so it is hidden until Check. */
      var hideTotal = st.quiz && st.quiz.kind === 'paint' && !st.answered;
      total$.textContent = hideTotal ? '?' : fmt(t) + '%';
      age$.textContent = st.child ? 'Child chart: head 18%, each leg 13.5%' : 'Adult Rule of Nines';
      ageBtns.forEach(function(b){ b.setAttribute('aria-pressed', (b.dataset.age === 'child') === st.child ? 'true' : 'false'); });
      brushBtns.forEach(function(b){ b.setAttribute('aria-pressed', +b.dataset.brush === st.brush ? 'true' : 'false'); });
      var ids = REGIONS.filter(function(r){ return st.marks[r.id]; });
      clearBtn.hidden = !ids.length || !!(st.quiz && (st.quiz.kind === 'estimate' || st.answered));
      list.innerHTML = ids.map(function(r){
        var m = st.marks[r.id];
        return '<li><span>' + esc(r.name) + (m === 0.5 ? ' <em>(half)</em>' : '') + '</span><b>' + fmt(pct(r.id, st.child) * m) + '%</b></li>';
      }).join('');
      var big = t > 10 && !hideTotal ? '<p class="bn-flag">Over 10%: if these are partial-thickness burns, that alone meets burn center criteria. Cover with dry sterile dressings: cool wet dressings over more than 10% risk hypothermia.</p>' : '';
      var old = list.nextElementSibling; if(old && old.classList.contains('bn-flag')) old.remove();
      if(big) list.insertAdjacentHTML('afterend', big);
      if(opts.onPaint) opts.onPaint(t, REGIONS.filter(function(r){ return (opts.anim ? shownF[r.id] : st.marks[r.id]) > 0; })
        .map(function(r){ var f = opts.anim ? shownF[r.id] : st.marks[r.id]; return { id: r.id, v: pct(r.id, st.child) * f, done: f === (st.marks[r.id] || 0) }; }));
      return t;
    }

    function explain(r){
      var p = pct(r.id, st.child), w = WHOLE[r.whole], whole = st.child ? w.child : w.adult;
      var s = '<b>' + esc(r.name) + ': ' + fmt(p) + '%.</b> ';
      if(r.whole === 'genitals') s += 'The 1% that makes the nines add up to 100.';
      else if(r.whole === 'antTrunk' || r.whole === 'postTrunk') s += w.name + ' is ' + whole + '% (two nines: ' + (r.whole === 'antTrunk' ? 'chest and abdomen' : 'upper back, and lower back with buttocks') + ').';
      else s += w.name + ' is ' + fmt(whole) + '%, half on the front and half on the back.';
      if(r.whole === 'head') s += st.child ? ' A child’s head is a much bigger share of the body: 18%, twice the adult 9%.' : ' In a child the head and neck is 18%.';
      if(r.whole === 'rleg' || r.whole === 'lleg') s += st.child ? ' A child’s legs are a smaller share: 13.5% each, against 18% in an adult.' : ' In a child each leg is 13.5%.';
      if(r.whole === 'rarm' || r.whole === 'larm') s += ' The same in a child.';
      return s;
    }

    function apply(id, brush, isTap){
      if(st.quiz && (st.quiz.kind === 'estimate' || st.answered)) return;
      var cur = st.marks[id] || 0;
      var next = isTap && cur === brush && brush !== 0 ? 0 : brush;
      if(next) st.marks[id] = next; else delete st.marks[id];
      st.last = id;
      var t = total(st.marks, st.child);
      var ev = { kind:'mark', id:id, mark:next, prev:cur, total:t, child:st.child, tap:!!isTap };
      if(opts.onChange) opts.onChange(ev);
      kick(next !== cur ? ev : null);
      info.innerHTML = '<p>' + explain(R[id]) + (next === 0.5 ? ' Half of it: ' + fmt(pct(id, st.child) / 2) + '%.' : '') + '</p>';
      var quizPaint = st.quiz && st.quiz.kind === 'paint';
      if(isTap) say(R[id].name + (next === 1 ? ' marked, ' : next === 0.5 ? ' half marked, ' : ' cleared, ') + fmt(pct(id, st.child) * (next || 0)) + ' percent.' + (quizPaint ? '' : ' Total ' + fmt(t) + ' percent.'));
    }

    /* tap, keyboard, and drag to paint */
    var dragging = false, dragSeen = null, downId = null, moved = false;
    [svgs.front, svgs.back].forEach(function(svg){
      svg.addEventListener('pointerdown', function(e){
        var g = e.target.closest && e.target.closest('[data-region]');
        dragging = true; moved = false; dragSeen = {}; downId = g ? g.dataset.region : null;
        if(g) dragSeen[downId] = 1;
      });
    });
    document.addEventListener('pointermove', function(e){
      if(!dragging) return;
      var t = document.elementFromPoint(e.clientX, e.clientY);
      var g = t && t.closest && t.closest('.bn-svg [data-region]');
      if(!g || !figsEl.contains(g)) return;
      var id = g.dataset.region;
      if(dragSeen[id]) return;
      if(!moved && downId){ moved = true; apply(downId, st.brush, false); }
      moved = true; dragSeen[id] = 1;
      apply(id, st.brush, false);
    });
    document.addEventListener('pointerup', function(){
      if(dragging && moved){ var t = total(st.marks, st.child); say(st.quiz ? 'Painted.' : 'Painted. Total ' + fmt(t) + ' percent.'); }
      dragging = false;
    });

    ageBtns.forEach(function(b){ b.addEventListener('click', function(){
      if(st.quiz) return;
      setChild(b.dataset.age === 'child');
    }); });
    function setChild(child){
      if(st.quiz || st.child === child) return;
      st.child = !!child; var t = total(st.marks, st.child);
      var ev = { kind:'age', child:st.child, total:t };
      if(opts.onChange) opts.onChange(ev);
      paint(); kick(ev);
      info.innerHTML = '<p>' + (st.child
        ? '<b>Child chart.</b> Only two regions change: the head and neck becomes 18% and each leg 13.5%. Everything else is counted as in an adult. These are the infant and small-child figures; as a child grows the head’s share shrinks and the legs’ grows toward the adult chart, and many protocols use a Lund-Browder chart for children.'
        : '<b>Adult Rule of Nines.</b> Head and neck 9%, each arm 9%, front of trunk 18%, back of trunk 18%, each leg 18%, genitals 1%.') + '</p>';
      say((st.child ? 'Child chart. ' : 'Adult chart. ') + 'Total ' + fmt(t) + ' percent.');
    }
    brushBtns.forEach(function(b){ b.addEventListener('click', function(){ st.brush = +b.dataset.brush; paint(); }); });
    root.querySelector('.bn-clear').addEventListener('click', function(){
      if(st.quiz && (st.quiz.kind === 'estimate' || st.answered)) return;
      clearAll();
    });
    function clearAll(){
      if(st.quiz && (st.quiz.kind === 'estimate' || st.answered)) return;
      var had = Object.keys(st.marks).length;
      st.marks = {}; info.innerHTML = '';
      var ev = { kind:'clear', total:0, child:st.child };
      if(opts.onChange) opts.onChange(ev);
      kick(had ? ev : null); if(!had) paint();
      say('Cleared. Total 0 percent.');
    }
    var quizBtn = root.querySelector('.bn-quiz');
    quizBtn.addEventListener('click', function(){ if(st.quiz) stopQuiz(); else nextQ(); });

    /* ---- quiz ---- */
    function lockAge(on){ ageBtns.forEach(function(b){ b.disabled = on; }); }
    function stopQuiz(){
      st.quiz = null; st.answered = false; st.show = null; st.marks = {}; shownF = {}; cue.hidden = false;
      qpanel.hidden = true; quizBtn.setAttribute('aria-pressed', 'false'); quizBtn.textContent = 'Quiz me';
      lockAge(false); info.innerHTML = ''; paint();
    }
    function nextQ(forceId){
      var p = forceId ? byId(forceId) : null;
      st.n++;
      if(!p){
        // a missed case comes back once, three questions later; otherwise a new one: half estimates, a quarter each
        // mark it and paint a total
        var due = st.again.filter(function(a){ return a.at <= st.n; })[0];
        if(due){ st.again.splice(st.again.indexOf(due), 1); p = byId(due.id); }
        else { var x = Math.random(); p = byId('g' + (x < 0.5 ? 'e' : x < 0.75 ? 'm' : 'p') + newSeed()); }
      }
      st.quiz = p; st.answered = false; st.show = null; st.marks = {}; shownF = {}; cue.hidden = true;
      st.child = p.q.child; lockAge(true);
      quizBtn.setAttribute('aria-pressed', 'true'); quizBtn.textContent = 'Stop the quiz';
      info.innerHTML = '';
      if(p.kind === 'estimate') st.show = qMarks(p.q);
      renderQ();
      paint();
      say('Question. ' + qText(p));
    }
    function qText(p){
      return p.kind === 'estimate' ? p.q.text + ' Estimate the total body surface area burned.'
        : p.kind === 'mark' ? p.q.text + ' Mark exactly those regions on the body.'
        : 'Paint a ' + fmt(p.q.target) + '% burn on ' + (p.q.child ? 'a small child' : 'an adult') + '. Any regions that add up to it.';
    }
    function renderQ(result){
      var p = st.quiz;
      var head = '<span class="bn-k">' + (p.kind === 'estimate' ? 'Estimate the TBSA' : p.kind === 'mark' ? 'Mark the burns' : 'Paint it') + ' · ' + (p.q.child ? 'child' : 'adult') + '</span>' +
        '<strong>' + esc(qText(p)) + '</strong>' + (st.tally[1] ? '<div class="bn-tally">' + st.tally[0] + ' of ' + st.tally[1] + ' right</div>' : '');
      var body = '';
      if(p.kind === 'estimate'){
        body = '<div class="bn-choices">' + choicesG(p.q).map(function(v){ return '<button type="button" data-ans="' + v + '">' + fmt(v) + '%</button>'; }).join('') + '</div>';
      } else if(!st.answered){
        body = p.kind === 'mark'
          ? '<p class="bn-hint">Tap each burned region. On the front figure the patient’s right is on your left; on the back figure it is on your right.</p><button type="button" class="bn-check">Check</button>'
          : '<p class="bn-hint">Tap or drag over regions, adding up the numbers yourself; the total shows when you check.</p><button type="button" class="bn-check">Check</button>';
      }
      qpanel.innerHTML = head + body + (result || '');
      qpanel.hidden = false;
      qpanel.querySelectorAll('[data-ans]').forEach(function(b){ b.addEventListener('click', function(){ answerEstimate(+b.dataset.ans, b); }); });
      var c = qpanel.querySelector('.bn-check'); if(c) c.addEventListener('click', p.kind === 'mark' ? answerMark : answerPaint);
      var n = qpanel.querySelector('.bn-next'); if(n) n.addEventListener('click', function(){ nextQ(); });
    }
    function done(ok, label){
      st.tally[1]++; if(ok) st.tally[0]++; else { st.misses[st.quiz.id] = (st.misses[st.quiz.id] || 0) + 1; st.again.push({ id: st.quiz.id, at: st.n + 3 }); }
      if(window.LevlSound) window.LevlSound.answer(ok);
      record({ tool:'body-map', id:'burns-' + st.quiz.id, correct: ok, label: label, href:'body-map.html?mode=burns&q=' + st.quiz.id });
    }
    function breakdown(ids, child){
      // group halves of the same part into the part
      var used = {}, parts = [];
      Object.keys(PARTS).forEach(function(name){
        var ids2 = PARTS[name];
        if(ids2.length > 1 && ids2.every(function(i){ return ids.indexOf(i) >= 0; })){
          ids2.forEach(function(i){ used[i] = 1; });
          parts.push([name.replace(/^./, function(c){ return c.toUpperCase(); }), ids2.reduce(function(a, i){ return a + pct(i, child); }, 0)]);
        }
      });
      ids.forEach(function(i){ if(!used[i]) parts.push([R[i].name, pct(i, child)]); });
      return parts.map(function(p){ return esc(p[0]) + ' ' + fmt(p[1]); }).join(' + ');
    }
    /* A sum for any marks: whole parts first ("Right arm 9"), then a part's lower half all the way around, then
       single regions (a half one says so), then the palm patches. */
    function breakdownM(m, child, palms){
      var used = {}, parts = [];
      Object.keys(PARTS).forEach(function(name){
        var ids2 = PARTS[name]; if(ids2.length < 2) return;
        var lv = m[ids2[0]];
        if(lv && ids2.every(function(i){ return m[i] === lv; })){
          ids2.forEach(function(i){ used[i] = 1; });
          var v = ids2.reduce(function(a, i){ return a + pct(i, child) * lv; }, 0);
          var nm = lv === 1 ? name : (/arm|leg/.test(name) ? 'lower half of the ' + name : 'half of the ' + name);
          parts.push([nm.replace(/^./, function(c){ return c.toUpperCase(); }), v]);
        }
      });
      Object.keys(m).forEach(function(i){ if(!used[i] && R[i]) parts.push([R[i].name + (m[i] === 0.5 ? ' (half)' : ''), pct(i, child) * m[i]]); });
      if(palms) parts.push([PALMS[palms].replace(/^./, function(c){ return c.toUpperCase(); }) + (palms === 1 ? ' palm' : ' palms'), palms]);
      return parts.map(function(p){ return esc(p[0]) + ' ' + fmt(p[1]); }).join(' + ');
    }
    function answerEstimate(v, btn){
      if(st.answered) return;
      st.answered = true;
      var q = st.quiz.q, ans = qAnswer(q), ok = Math.abs(v - ans) < 0.01, m = qMarks(q);
      for(var id in m){ st.marks[id] = m[id]; shownF[id] = m[id]; }
      st.show = null;
      var alt = qAnswer(q, !q.child), whole = {}; for(var k in m) whole[k] = 1;
      var asWhole = Math.round((total(whole, q.child) + (q.palms || 0)) * 1000) / 1000;
      var why = breakdownM(m, q.child, q.palms) + ' = <b>' + fmt(ans) + '%</b>.';
      var trap = '';
      if(!ok && Math.abs(v - alt) < 0.01) trap = ' ' + fmt(v) + '% is the ' + (q.child ? 'adult' : 'child') + ' chart: ' + (q.child ? 'a child’s head is 18% and each leg 13.5%.' : 'in an adult the head is 9% and each leg 18%.');
      else if(!ok && asWhole !== ans && Math.abs(v - asWhole) < 0.01) trap = ' ' + fmt(v) + '% counts each half area as the whole region: a lower half or the front of the thigh is half its region.';
      else if(!ok && q.palms && Math.abs(v - (ans - q.palms)) < 0.01) trap = ' That leaves out the scattered burns: each of the patient’s own palms, fingers included, is about 1%.';
      else if(!ok && Math.abs(v - ans / 2) < 0.01) trap = ' Half the answer: each limb counts front and back together.';
      done(ok, 'Burn estimate: ' + q.text.replace(/\.$/, ''));
      renderQ('<div class="bn-verdict ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Right: ' : 'Not quite: ') + fmt(ans) + '%.</div><p>' + why + trap + '</p>' +
        '<div class="bn-actions"><button type="button" class="bn-next">Next question</button></div>');
      qpanel.querySelectorAll('[data-ans]').forEach(function(b){
        b.disabled = true;
        if(Math.abs(+b.dataset.ans - ans) < 0.01) b.classList.add('ok');
        else if(Math.abs(+b.dataset.ans - v) < 0.01) b.classList.add('no');
      });
      paint();
      if(window.LevlAnnounce) window.LevlAnnounce.answer(ok, breakdownM(m, q.child, q.palms).replace(/<[^>]+>/g, '') + ' equals ' + fmt(ans) + ' percent.');
      var n = qpanel.querySelector('.bn-next'); if(n) n.focus({ preventScroll:true });
    }
    /* Mark it: exactly the named regions. A miss names what is missing and what is extra, and says why when the
       mistake is the patient's side or front against back. */
    function answerMark(){
      if(st.answered) return;
      var q = st.quiz.q, want = q.marks, got = st.marks;
      if(!Object.keys(got).length){ qpanel.querySelector('.bn-hint').textContent = 'Mark some regions first: tap them on the body.'; return; }
      st.answered = true;
      var missing = Object.keys(want).filter(function(i){ return !got[i]; }), extra = Object.keys(got).filter(function(i){ return !want[i]; });
      var ok = !missing.length && !extra.length;
      var side = function(i){ return i.replace(/^r(arm|leg)/, 'L$1').replace(/^l(arm|leg)/, 'r$1').replace(/^L/, 'l'); };
      var face = function(i){ return i.replace(/-f$/, '-X').replace(/-b$/, '-f').replace(/-X$/, '-b'); };
      var swapSide = extra.some(function(i){ return missing.indexOf(side(i)) >= 0 && side(i) !== i; });
      var swapFace = extra.some(function(i){ return missing.indexOf(face(i)) >= 0 && face(i) !== i; });
      var names = function(a){ return a.map(function(i){ return esc(R[i].name); }).join(', '); };
      var msg = ok ? 'Every burned region marked, and nothing else.' :
        (missing.length ? '<b>Missed:</b> ' + names(missing) + '. ' : '') + (extra.length ? '<b>Not burned:</b> ' + names(extra) + '. ' : '') +
        (swapSide ? 'Right and left are always the patient’s own: on the front figure the patient’s right arm is on your left. ' : '') +
        (swapFace ? 'Front and back: the front figure is the patient facing you, the back figure is seen from behind. ' : '');
      var t = total(want, q.child);
      // what was asked is drawn: the right regions burned, so the student sees the answer on the body
      done(ok, 'Mark the burns: ' + q.text.replace(/\.$/, ''));
      st.marks = {}; for(var k in want) st.marks[k] = 1;
      renderQ('<div class="bn-verdict ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Right: all of them.' : 'Not quite.') + '</div><p>' + msg +
        ' The burns shown: ' + breakdownM(want, q.child, 0) + ' = <b>' + fmt(t) + '%</b>.</p>' +
        '<div class="bn-actions"><button type="button" class="bn-next">Next question</button></div>');
      kick();
      if(window.LevlAnnounce) window.LevlAnnounce.answer(ok, (ok ? 'All the burned regions marked.' : msg.replace(/<[^>]+>/g, '')) + ' Total ' + fmt(t) + ' percent.');
      var n = qpanel.querySelector('.bn-next'); if(n) n.focus({ preventScroll:true });
    }
    function answerPaint(){
      if(st.answered) return;
      var q = st.quiz.q, t = total(st.marks, q.child);
      if(t === 0){ qpanel.querySelector('.bn-hint').textContent = 'Paint some regions first: tap or drag over the body.'; return; }
      st.answered = true;
      var ok = Math.abs(t - q.target) < 0.01, diff = Math.round((t - q.target) * 100) / 100;
      var ids = Object.keys(st.marks);
      var full = ids.filter(function(i){ return st.marks[i] === 1; });
      var parts = breakdown(full, q.child);
      var halves = ids.filter(function(i){ return st.marks[i] === 0.5; }).map(function(i){ return esc(R[i].name) + ' half ' + fmt(pct(i, q.child) / 2); });
      var sum = [parts].concat(halves).filter(Boolean).join(' + ');
      var fix = '';
      if(!ok){
        var a = Math.abs(diff);
        fix = ' You are ' + fmt(a) + '% ' + (diff > 0 ? 'over' : 'under') + '. ' +
          (q.child ? 'On the child chart each side of the head is 9, each side of a leg 6.75, each side of an arm 4.5, the chest, abdomen, upper back and lower back 9 each, and the genitals 1.' :
           a === 9 ? 'One nine: an arm, the chest, the abdomen, or the front of an adult leg.' :
           a === 18 ? 'Two nines: an adult leg, or the whole front of the trunk.' :
           a === 4.5 ? 'Half a nine: the front or back of an arm, or of an adult head.' :
           a === 1 ? 'That is the genitals.' : 'Adult regions come in 9s and 4.5s, plus the 1% genitals.');
      }
      done(ok, 'Paint a ' + fmt(q.target) + '% burn' + (q.child ? ' on a child' : ''));
      renderQ('<div class="bn-verdict ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Right: exactly ' + fmt(q.target) + '%.' : 'You painted ' + fmt(t) + '%, not ' + fmt(q.target) + '%.') + '</div>' +
        '<p>' + sum + ' = <b>' + fmt(t) + '%</b>.' + fix + (ok ? ' Many combinations work; what matters is knowing each region’s share.' : '') + '</p>' +
        '<div class="bn-actions"><button type="button" class="bn-next">Next question</button></div>');
      paint();
      if(window.LevlAnnounce) window.LevlAnnounce.answer(ok, 'You painted ' + fmt(t) + ' percent.' + fix);
      var n = qpanel.querySelector('.bn-next'); if(n) n.focus({ preventScroll:true });
    }

    paint();
    // the figures' data is fetched on first use; paint again when it lands
    if(window.LevlBodyFigs) window.LevlBodyFigs.load('body', function(){ paint(); });
    info.innerHTML = '<p>Each number is that region’s share of the body.</p>';
    if(opts.q && byId(opts.q)) nextQ(opts.q);
    return { quiz: nextQ, stop: stopQuiz, figs: figsEl, setChild: setChild, clear: clearAll,
      setBrush: function(b){ st.brush = b; paint(); },
      brush: function(){ return st.brush; }, child: function(){ return st.child; },
      marks: function(){ var m = {}; for(var k in st.marks) m[k] = st.marks[k]; return m; },
      total: function(){ return total(st.marks, st.child); },
      shown: function(){ return shownTotal(); }, settled: settled,
      // finish any fade at once (the stage is hiding: nothing keeps running)
      finish: function(){ if(tw){ cancelAnimationFrame(tw); tw = 0; } kick(); },
      region: function(id){ return R[id] || null; }, pct: function(id){ return pct(id, st.child); },
      active: function(){ return !!st.quiz; } };
  }

  window.NremtBurns = {
    mount: mount,
    pure: { REGIONS: REGIONS, WHOLE: WHOLE, PARTS: PARTS, ESTIMATE: ESTIMATE, PAINT: PAINT, total: total,
      scenarioAnswer: scenarioAnswer, choices: choices, AREAS: AREAS, genEstimate: genEstimate, genPaint: genPaint,
      genMark: genMark, byId: byId, qAnswer: qAnswer, qMarks: qMarks, choicesG: choicesG }
  };
})();
