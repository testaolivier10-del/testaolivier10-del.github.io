/* Sound trainer, Test yourself "On a call" (tools v2 depth round, 2026-12-16; docs/tools-v2-nremt-sound-trainer-brief.md
   "Depth"). The trainer has one recording per lung sound and no more can be made: a synthesized wheeze would teach
   the wrong texture (sound-bank.js says why), so this adds no sounds. What it adds is the sound on a patient: the
   same recording heard in different calls, where what it means and what the EMT does next change with the patient.
   Three kinds of question, ten to a round:
     listen  a patient whose story fits two or three sounds; play the recording and name it (the story cannot give it
             away, so the ear has to)
     means   the sound on this patient: what it most likely points to
     act     the sound on this patient: what the EMT does first
   Sounds with no recording here (snoring, gurgling, diminished) are described in words, and say so; nothing is played
   for them. Every patient's age and sex vary, so a call is not one fixed person.

     NremtSoundCall.build({ sounds, studio }) -> { stage, dock, task(), shown(), stop() } */
(function(){
  'use strict';
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a){ return a[Math.floor(Math.random() * a.length)]; }

  /* Calls. who: [min age, max age] in years (months under 2 written as months); t: the story ({who} {he} {his} {him});
     means and act: [right, wrong, wrong, wrong]; why: one line on why the right one is right. */
  var CALLS = [
    { s:'wheeze', age:[18, 45], t:'{Who} with asthma is sitting bolt upright, speaking in short phrases. {He} used {his} inhaler twice with little relief.',
      means:['Narrowed lower airways (an asthma attack)', 'Fluid in the air sacs', 'A blocked upper airway', 'Air outside the lung'],
      act:['Oxygen if SpO2 is under 94% or in distress, and assist with {his} prescribed inhaler per protocol', 'Lay {him} flat and raise the legs to treat for shock', 'Suction the mouth and insert an oral airway', 'Look in the mouth for an object and sweep it out'],
      whyM:'A wheeze is the whistle of air forced through narrowed small airways, the hallmark of an asthma attack.',
      why:'A wheeze is air forced through narrowed small airways; the treatment opens them.' },
    { s:'wheeze', age:[18, 60], t:'{Who} stung by a bee ten minutes ago has hives spreading over the chest, a swollen face and a blood pressure of 86/54.',
      means:['Anaphylaxis narrowing the lower airways', 'An asthma attack unrelated to the sting', 'Heart failure', 'A collapsed lung'],
      act:['The epinephrine auto-injector per protocol, oxygen, rapid transport', 'Assist with an inhaler only and reassess in 10 minutes', 'A cold pack on the sting, then reassess in 15 minutes', 'Oral glucose and a position of comfort'],
      whyM:'Wheeze with hives, facial swelling and low blood pressure minutes after a sting is anaphylaxis narrowing the airways.',
      why:'Wheeze with hives, swelling and low blood pressure after a sting is anaphylaxis, and epinephrine is its treatment.' },
    { s:'wheeze', age:[60, 85], t:'{Who} with COPD who smokes says {his} breathing has been worse for two days; {he} breathes out through pursed lips.',
      means:['Narrowed airways in a COPD flare', 'Fluid in the air sacs from heart failure', 'Croup', 'An object in the windpipe'],
      act:['Oxygen titrated to an SpO2 of about 88 to 92% per protocol, and assist with {his} inhaler', 'Withhold oxygen completely because {he} has COPD', 'High-flow oxygen and lay {him} flat on the stretcher', 'Back blows and abdominal thrusts to clear the airway'],
      whyM:'In COPD the small airways narrow and trap air; a flare makes the wheeze and the work of breathing worse.',
      why:'A COPD flare narrows the airways; oxygen is not withheld from a hypoxic COPD patient, it is titrated.' },
    { s:'crackles', age:[60, 88], t:'{Who} with heart failure woke at 3 a.m. unable to breathe lying down. {His} ankles are swollen and {he} is sitting on the edge of the bed.',
      means:['Fluid in the air sacs (pulmonary edema)', 'Narrowed lower airways', 'A partly blocked upper airway', 'Normal breath sounds'],
      act:['Sit {him} up, oxygen if hypoxic, and CPAP per protocol if {he} is in distress', 'Lay {him} flat to rest and raise the legs', 'Give {him} water and wait for the breathing to settle', 'Abdominal thrusts to clear the airway'],
      whyM:'Crackles are fluid in the air sacs; with heart failure, ankle swelling and breathlessness lying flat it is pulmonary edema.',
      why:'Crackles are fluid in the air sacs; sitting up and positive pressure push back against it.' },
    { s:'crackles', age:[30, 85], t:'{Who} has had a fever and a cough with yellow sputum for three days; the crackles are heard low on the right side only.',
      means:['Pneumonia: fluid in the air sacs of one area', 'Asthma', 'Croup', 'A tension pneumothorax'],
      act:['Oxygen if SpO2 is under 94%, position of comfort, transport', 'The epinephrine auto-injector and rapid transport', 'Suction the mouth and insert an oral airway', 'Abdominal thrusts and back blows'],
      whyM:'Crackles in one area with fever and a productive cough point to pneumonia filling the air sacs there.',
      why:'Crackles in one area with fever and cough point to pneumonia; the care is support and transport.' },
    { s:'stridor', age:[1, 4], t:'{Who} woke at 2 a.m. with a barking cough and a mild fever. {He} is sitting up on a parent’s lap, pink and talking between coughs.',
      means:['A swollen upper airway (croup)', 'Fluid in the air sacs', 'Narrowed small airways', 'A collapsed lung'],
      act:['Keep {him} calm on the parent\u2019s lap, blow-by oxygen as tolerated, transport', 'Lay {him} flat and look down the throat with a light', 'Abdominal thrusts until the noise stops', 'Insert an oral airway and ventilate by bag and mask'],
      whyM:'Stridor is a narrowed upper airway; with a barking cough at night in a small child it is croup.',
      why:'Stridor is a narrowed upper airway; a calm child sitting up keeps it as open as it can be.' },
    { s:'stridor', age:[2, 7], t:'{Who} with a high fever is sitting forward, drooling, too frightened to swallow, and looks very ill.',
      means:['A swollen upper airway, possibly epiglottitis', 'An asthma attack', 'Pneumonia', 'Normal breathing'],
      act:['Keep {him} sitting up and calm, nothing in the mouth, oxygen as tolerated, rapid transport', 'Look in the throat with a tongue blade to see the swelling', 'Lay {him} down flat to rest on the stretcher', 'Give {him} a drink of cold water to soothe it'],
      whyM:'Stridor with drooling, fever and a toxic look is a swollen upper airway, and epiglottitis must be considered.',
      why:'A drooling, toxic child with stridor may have epiglottitis: never look in the mouth or upset the child, as that can close the airway.' },
    { s:'stridor', age:[18, 60], t:'{Who} with a peanut allergy ate a cookie at a party; {his} voice is hoarse, {his} lips are swelling, and there is a high noise on each breath in.',
      means:['Anaphylaxis swelling the upper airway', 'An asthma attack', 'Heart failure', 'A panic attack'],
      act:['The epinephrine auto-injector per protocol, oxygen, rapid transport', 'Assist with an inhaler and wait to see if it helps', 'A paper bag to slow the breathing down', 'Oral glucose and a position of comfort'],
      whyM:'Stridor with hoarseness and lip swelling after a known allergen is anaphylaxis swelling the upper airway.',
      why:'Stridor and lip swelling after a known allergen is anaphylaxis with airway swelling: epinephrine first.' },
    { s:'snoring', age:[18, 70], t:'{Who} found unresponsive after a seizure is lying on {his} back making a coarse snoring sound with each breath. No one saw a fall.',
      means:['The tongue partly blocking the airway', 'Fluid in the air sacs', 'Narrowed lower airways', 'A normal sleeping sound to leave alone'],
      act:['Open the airway: head tilt, chin lift, and an airway adjunct if tolerated', 'Suction first, then wait for {him} to wake up', 'Abdominal thrusts to clear the airway', 'Leave {him} to sleep it off on {his} back'],
      whyM:'Snoring is the tongue falling back against the throat in a patient whose muscle tone is gone.',
      why:'Snoring is the tongue in the way; positioning the airway fixes it at once.' },
    { s:'snoring', age:[25, 75], t:'{Who} who fell from a ladder and is unresponsive is snoring loudly on {his} back.',
      means:['The tongue partly blocking the airway', 'Pneumonia', 'Asthma', 'A collapsed lung'],
      act:['A jaw thrust with the head held still (possible spinal injury), then an adjunct', 'A head tilt, chin lift and an oral airway', 'Sit {him} up so {he} can breathe more easily', 'Roll {him} onto {his} stomach to drain the mouth'],
      whyM:'After a fall the snoring is still the tongue partly blocking the airway; the injury only changes how you open it.',
      why:'After trauma the airway is opened without moving the neck: a jaw thrust.' },
    { s:'gurgling', age:[18, 80], t:'{Who} who drank heavily vomited and is now barely responsive, with a wet, bubbling sound on every breath.',
      means:['Fluid in the upper airway', 'Narrowed lower airways', 'A swollen larynx', 'Normal breathing'],
      act:['Suction now (about 15 seconds at most in an adult) and turn {him} onto {his} side', 'Insert an oral airway first, then suction later', 'High-flow oxygen by mask over the vomit', 'Abdominal thrusts to clear the stomach'],
      whyM:'Gurgling is air bubbling through fluid in the upper airway: here, vomit.',
      why:'Gurgling is fluid in the airway: suction it out before anything else.' },
    { s:'gurgling', age:[20, 60], t:'{Who} with a bleeding mouth after a fall onto the face has a wet, gurgling sound with each breath.',
      means:['Blood in the upper airway', 'Asthma', 'Croup', 'Fluid in the air sacs'],
      act:['Suction the blood, keeping the head still if a spinal injury is possible', 'Wait for the bleeding to stop, then reassess', 'Give a drink of water to rinse the mouth', 'Insert an oral airway through the blood'],
      whyM:'Gurgling is air bubbling through fluid in the upper airway: here, blood from the mouth.',
      why:'Blood gurgling in the airway is suctioned at once; an adjunct does not fix a wet airway.' },
    { s:'diminished', age:[18, 50], t:'{Who} stabbed in the right chest is getting more short of breath; breath sounds on the right are absent, the neck veins bulge and the blood pressure is falling.',
      means:['A tension pneumothorax on the right', 'Asthma', 'Croup', 'Normal breath sounds'],
      act:['High-flow oxygen, seal the wound (lift an edge if worse), ALS, rapid transport', 'Sit {him} up and assist with an inhaler', 'Lay {him} flat and recheck in 10 minutes', 'Suction the mouth and insert an oral airway'],
      whyM:'One silent side with bulging neck veins and falling pressure after a chest wound is a tension pneumothorax.',
      why:'One silent side with bulging neck veins and falling pressure is a tension pneumothorax: it needs decompression beyond EMT scope, fast.' },
    { s:'diminished', age:[8, 40], t:'{Who} with severe asthma had loud wheezes ten minutes ago; now the chest is almost silent and {he} is drowsy.',
      means:['Too little air moving to make a sound: a worse attack', 'The asthma is getting better', 'Croup', 'Pneumonia'],
      act:['A bag and mask if breathing is inadequate, oxygen, rapid transport', 'Let {him} rest because the attack is passing', 'Lay {him} flat and recheck in 10 minutes', 'Back blows and abdominal thrusts'],
      whyM:'A chest that goes quiet in a severe asthma attack means too little air is moving to make a wheeze, not recovery.',
      why:'A silent chest in asthma is ominous: too little air to wheeze. Drowsiness means failing breathing.' }
  ];
  /* Listen items: a story two or three sounds fit; the recording decides. Only the recorded sounds. */
  var LISTEN = [
    { t:'{Who} with both COPD and heart failure is short of breath tonight.', fits:['wheeze', 'crackles'] },
    { t:'{Who} has had a cold for two days and now breathes noisily.', fits:['stridor', 'wheeze'], kid:true },
    { t:'{Who} is short of breath after a bee sting.', fits:['wheeze', 'stridor'] },
    { t:'{Who} in a nursing home has a fever and is short of breath.', fits:['crackles', 'wheeze'], old:true },
    { t:'{Who} who smokes is short of breath and coughing.', fits:['wheeze', 'crackles'] }
  ];
  var NAMES = { wheeze:'Wheeze', crackles:'Crackles', stridor:'Stridor', snoring:'Snoring', gurgling:'Gurgling', diminished:'Diminished or absent breath sounds' };

  function person(age){
    var m = Math.random() < 0.5, months = age < 2 ? 12 + Math.floor(Math.random() * 12) : null;
    var who = months ? 'A ' + months + ' month old ' + (m ? 'boy' : 'girl')
      : 'A ' + age + ' year old ' + (age < 13 ? (m ? 'boy' : 'girl') : age < 18 ? (m ? 'teenage boy' : 'teenage girl') : (m ? 'man' : 'woman'));
    who = who.replace(/^A (?=(8|11|18|8\d) )/, 'An ');
    return { Who: who, he: m ? 'he' : 'she', his: m ? 'his' : 'her', him: m ? 'him' : 'her' };
  }
  function fill(t, p){
    return t.replace(/\{(Who|He|His|Him|he|his|him)\}/g, function(_, k){ var v = p[k.toLowerCase()] || p[k]; return k === 'Who' ? p.Who : /^[A-Z]/.test(k) ? v.charAt(0).toUpperCase() + v.slice(1) : v; });
  }
  function ageIn(a){ return a[0] + Math.floor(Math.random() * (a[1] - a[0] + 1)); }

  var ROUND = 10;
  function build(o){
    var S = {}; (o.sounds || []).forEach(function(x){ S[x.id] = x; });
    var s = o.studio, st = { q: null, n: 0, right: 0, res: [], answered: false, done: false, lastCall: -1 };
    var stage = document.createElement('div'); stage.className = 'scl';
    stage.innerHTML = '<p class="scl-k"></p><p class="scl-story"></p><div class="scl-hear"></div><p class="scl-q"></p>' +
      '<div class="scl-ch" role="group" aria-label="Choices"></div><p class="scl-fb" role="status" aria-live="polite"></p>' +
      '<div class="scl-acts"><button type="button" class="ls-btn ls-pri scl-next" hidden>Next question</button></div>';
    var dock = document.createElement('div'); dock.className = 'scl-dock';
    dock.innerHTML = '<p class="scl-tally"></p><p>The same recordings, on different patients: what you hear, what it means for this patient, and what you do first. Ten a round.</p>';
    var $ = function(c){ return stage.querySelector(c); };
    function recorded(id){ var x = S[id]; return !!(x && x.available && !x.synth); }
    function make(){
      var kind = Math.random() < 0.3 ? 'listen' : Math.random() < 0.5 ? 'means' : 'act';
      if(kind === 'listen'){
        var L = pick(LISTEN), id = pick(L.fits.filter(recorded));
        if(id){
          var p = person(L.kid ? ageIn([2, 5]) : L.old ? ageIn([75, 92]) : ageIn([25, 80]));
          var opts = shuffle(['wheeze', 'crackles', 'stridor', 'snoring']);
          return { kind: 'listen', sound: id, story: fill(L.t, p), q: 'Play the recording. Which sound is it?', choices: opts.map(function(x){ return { t: NAMES[x], ok: x === id }; }),
            why: NAMES[id] + ': ' + firstLine(S[id].description) };
        }
        kind = 'means';
      }
      var i, tries = 0; do { i = Math.floor(Math.random() * CALLS.length); } while(i === st.lastCall && tries++ < 10);
      st.lastCall = i;
      var c = CALLS[i], pp = person(ageIn(c.age)), set = kind === 'means' ? c.means : c.act;
      return { kind: kind, sound: c.s, story: fill(c.t, pp), q: kind === 'means' ? 'What does this sound most likely point to on this patient?' : 'What do you do first?',
        choices: shuffle(set.map(function(t, k){ return { t: fill(t, pp), ok: k === 0 }; })), why: fill(kind === 'means' ? c.whyM : c.why, pp) };
    }
    function firstLine(t){ var m = /^.*?[.!?](\s|$)/.exec(t || ''); return (m ? m[0] : t || '').trim(); }
    function task(){
      if(st.done) return { kicker: 'Round done', title: st.right + ' of ' + ROUND + ' right', todo: '' };
      if(!st.q) return { kicker: 'On a call', title: 'The sound on a patient.', todo: '' };
      return { kicker: 'Question ' + st.n + ' of ' + ROUND + ' · On a call', title: esc(st.q.q), todo: st.answered ? 'Next when you are ready.' : 'Read the call, listen, then pick.' };
    }
    function hear(q){
      var x = S[q.sound], rec = recorded(q.sound);
      if(q.kind === 'listen') return '<button type="button" class="ls-btn scl-play" data-play="' + esc(q.sound) + '">Play the recording</button><span class="scl-err" hidden></span>';
      if(rec) return '<span class="scl-you">You hear: <b>' + esc(NAMES[q.sound]) + '</b></span> <button type="button" class="ls-btn scl-play" data-play="' + esc(q.sound) + '">Play it</button><span class="scl-err" hidden></span>';
      return '<span class="scl-you">You hear: <b>' + esc(NAMES[q.sound]) + '</b></span> <span class="scl-desc">(no recording here: ' + esc(firstLine(x ? x.description : '')) + ')</span>';
    }
    function render(){
      var q = st.q;
      $('.scl-k').textContent = 'Question ' + st.n + ' of ' + ROUND;
      $('.scl-story').textContent = q.story;
      $('.scl-hear').innerHTML = hear(q);
      $('.scl-q').textContent = q.q;
      $('.scl-ch').innerHTML = q.choices.map(function(c, k){ return '<button type="button" class="scl-c" data-k="' + k + '">' + esc(c.t) + '</button>'; }).join('');
      $('.scl-fb').textContent = ''; $('.scl-fb').className = 'scl-fb';
      $('.scl-next').hidden = true;
      if(s){ s.task(task(), 'quiz'); s.done(false, 'quiz'); if(s.pills) s.pills([], 'left', 'quiz'); }
      tally();
    }
    function tally(){ dock.querySelector('.scl-tally').textContent = st.res.length ? st.right + ' right of ' + st.res.length + ' answered this round' : ''; }
    function stop(){ if(window.LevlSoundBank) window.LevlSoundBank.stop(); stage.querySelectorAll('.scl-play').forEach(function(b){ b.classList.remove('is-on'); }); }
    function next(){ stop(); if(st.done || st.n >= ROUND){ newRound(); return; } st.n++; st.answered = false; st.q = make(); render(); }
    function newRound(){ st.n = 0; st.right = 0; st.res = []; st.done = false; next(); }
    function answer(k){
      if(st.answered) return;
      st.answered = true;
      var q = st.q, ok = !!q.choices[k].ok;
      if(ok) st.right++;
      st.res.push({ q: q, ok: ok });
      stage.querySelectorAll('.scl-c').forEach(function(b){ b.disabled = true; var j = +b.dataset.k; if(q.choices[j].ok) b.classList.add('ok'); else if(j === k) b.classList.add('no'); });
      var fb = $('.scl-fb'); fb.className = 'scl-fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + esc(q.why);
      if(q.kind === 'listen') $('.scl-hear').insertAdjacentHTML('beforeend', ' <span class="scl-you">It was <b>' + esc(NAMES[q.sound]) + '</b>.</span>');
      if(window.LevlSound) window.LevlSound.answer(ok);
      var nb = $('.scl-next'); nb.hidden = false; nb.textContent = st.n >= ROUND ? 'See the round' : 'Next question';
      if(s){ s.task(task(), 'quiz'); if(s.pills) s.pills([{ html: ok ? 'Right' : 'Not quite', tone: ok ? 'good' : 'bad' }], 'left', 'quiz'); }
      tally(); nb.focus({ preventScroll: true });
      // the feedback and Next in view (a long call on a phone can push them below the screen)
      var rb = nb.getBoundingClientRect(); if(rb.bottom > (window.innerHeight || 800) || rb.top < 0) nb.scrollIntoView({ block: 'nearest' });
    }
    function finish(){
      stop();
      var miss = st.res.filter(function(x){ return !x.ok; });
      st.done = true;
      $('.scl-k').textContent = 'Round done';
      $('.scl-story').textContent = st.right + ' of ' + ROUND + ' right.';
      $('.scl-hear').innerHTML = ''; $('.scl-q').textContent = '';
      $('.scl-ch').innerHTML = miss.length ? '<ul class="scl-miss">' + miss.map(function(x){ var r = x.q.choices.filter(function(c){ return c.ok; })[0]; return '<li>' + esc(x.q.story) + ' <b>' + esc(r.t) + '</b></li>'; }).join('') + '</ul>' : '';
      $('.scl-fb').className = 'scl-fb'; $('.scl-fb').textContent = miss.length ? 'The ones you missed, with their answers. A new round draws new patients.' : 'Every one right. A new round draws new patients.';
      var nb = $('.scl-next'); nb.hidden = false; nb.textContent = 'New round';
      if(s){ s.task(task(), 'quiz'); s.done({ kicker: 'Round done', title: st.right + ' of ' + ROUND + ' right', text: miss.length ? miss.length + ' missed: listed with their answers.' : 'Every one right.', next: { label: 'New round', onClick: newRound } }, 'quiz'); }
      tally();
    }
    stage.addEventListener('click', function(e){
      var p = e.target.closest('.scl-play');
      if(p){
        var x = S[p.dataset.play], err = stage.querySelector('.scl-err');
        if(p.classList.contains('is-on')){ stop(); return; }
        stop(); p.classList.add('is-on'); if(err){ err.hidden = true; err.textContent = ''; }
        if(window.LevlSoundBank && x) window.LevlSoundBank.play(x, {
          onEnd: function(){ p.classList.remove('is-on'); }, onStop: function(){ p.classList.remove('is-on'); },
          onError: function(msg){ p.classList.remove('is-on'); if(err){ err.hidden = false; err.textContent = msg; } } });
        return;
      }
      var b = e.target.closest('.scl-c'); if(b){ answer(+b.dataset.k); return; }
      if(e.target.closest('.scl-next')){ if(st.done) newRound(); else if(st.n >= ROUND && st.answered) finish(); else next(); }
    });
    return { stage: stage, dock: dock, task: task, stop: stop,
      shown: function(){ if(!st.q) next(); else if(s){ s.task(task(), 'quiz'); if(!st.done) s.done(false, 'quiz'); } } };
  }
  window.NremtSoundCall = { build: build, pure: { CALLS: CALLS, LISTEN: LISTEN, NAMES: NAMES, fill: fill, person: person } };
})();
