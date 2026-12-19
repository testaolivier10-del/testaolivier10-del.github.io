/* Mnemonics, Test yourself "Use it on a patient" (tools v2 depth round, 2026-12-16; docs/tools-v2-nremt-mnemonics-brief.md
   "Depth"). A mnemonic is fixed by nature: reciting the same 19 cards again is memorizing a list. What does not run out
   is using it: a patient says or shows something, and the student names the letter it belongs to. Three kinds of
   question, ten to a round, drawn at random from the cards on the page (nothing here repeats a card's words):
     apply    a finding or a patient's words -> which letter (authored below, 71 items over 12 mnemonics)
     letter   "In OPQRST, R stands for" -> the row (generated from every card's rows)
     reverse  "In SAMPLE, which letter is Last oral intake?" -> the letter (generated; skipped where a card repeats a
              letter, as PERRL and APGAR do)
   Choices are rows of the same card, shown as "R · Radiation", so a card with a repeated letter (two I's in
   AEIOU-TIPS) still has one right answer.

     NremtMnemonicApply.build({ cards, studio, mode }) -> { stage, dock, task(), done(), shown(), next() }
       cards: the page's .card elements; studio: the frame (task, done, pills for the 'quiz' mode). */
(function(){
  'use strict';
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* Apply items: [card id, row index (0 based), what the EMT sees or hears]. Each checked against the card's own row. */
  var APPLY = [
    ['m-sample', 1, 'She says she is allergic to penicillin and latex.'],
    ['m-sample', 2, 'He takes metoprolol and a baby aspirin every day.'],
    ['m-sample', 3, 'She had a heart attack three years ago.'],
    ['m-sample', 3, 'He has had asthma since he was a child.'],
    ['m-sample', 4, 'He ate a sandwich about an hour ago.'],
    ['m-sample', 4, 'She has had nothing to eat or drink since breakfast.'],
    ['m-sample', 5, 'She was carrying groceries up the stairs when it started.'],
    ['m-sample', 0, 'He says he feels dizzy and his chest hurts.'],
    ['m-opqrst', 0, '"It started suddenly while I was shoveling snow."'],
    ['m-opqrst', 1, '"It gets worse when I take a deep breath."'],
    ['m-opqrst', 1, '"Sitting still makes it a little better."'],
    ['m-opqrst', 2, '"It feels like a crushing weight on my chest."'],
    ['m-opqrst', 2, '"It is a sharp, stabbing pain."'],
    ['m-opqrst', 3, '"It goes up into my jaw and down my left arm."'],
    ['m-opqrst', 4, '"It is about an 8 out of 10."'],
    ['m-opqrst', 5, '"It has been going on for 45 minutes and it is getting worse."'],
    ['m-avpu', 0, 'Eyes open as you walk up; he tells you his name and asks what happened.'],
    ['m-avpu', 1, 'She opens her eyes only when you say her name loudly.'],
    ['m-avpu', 1, 'He mumbles a few words when you speak to him, then drifts off again.'],
    ['m-avpu', 2, 'He moans and pulls away only when you pinch the muscle above his shoulder.'],
    ['m-avpu', 3, 'No response to your voice or to a firm sternal rub.'],
    ['m-dcap-btls', 0, 'The forearm bends where there is no joint.'],
    ['m-dcap-btls', 1, 'A purple bruise over the left flank.'],
    ['m-dcap-btls', 2, 'A shallow scrape on the knee from the road.'],
    ['m-dcap-btls', 3, 'A small, deep wound in the foot from a nail she stepped on.'],
    ['m-dcap-btls', 4, 'Red, blistered skin on the arm from a hot oil spill.'],
    ['m-dcap-btls', 5, 'He winces when you press on his lower ribs.'],
    ['m-dcap-btls', 6, 'A jagged cut on the scalp, bleeding steadily.'],
    ['m-dcap-btls', 7, 'The left ankle is puffy compared with the right.'],
    ['m-fast', 0, 'When she smiles, the right side of her mouth droops.'],
    ['m-fast', 1, 'With both arms held out, his left arm drifts down.'],
    ['m-fast', 2, 'She repeats the phrase, but the words come out slurred.'],
    ['m-fast', 3, 'His wife says he was fine at 7:15 this morning.'],
    ['m-be-fast', 0, 'She suddenly cannot walk straight and keeps stumbling to one side.'],
    ['m-be-fast', 1, 'He says the vision in his left eye went blurry an hour ago.'],
    ['m-be-fast', 2, 'When he smiles, one side of his face does not move.'],
    ['m-be-fast', 3, 'Arms out, eyes closed: her right arm drifts down.'],
    ['m-be-fast', 4, 'He knows what he wants to say but the wrong words come out.'],
    ['m-be-fast', 5, 'Her daughter last saw her normal at bedtime last night.'],
    ['m-aeiou-tips', 0, 'He smells strongly of alcohol and there are empty bottles nearby.'],
    ['m-aeiou-tips', 1, 'A witness saw her shake all over; she is now drowsy and has bitten her tongue.'],
    ['m-aeiou-tips', 2, 'A known diabetic who took his insulin and skipped lunch.'],
    ['m-aeiou-tips', 3, 'Empty pill bottles are on the nightstand beside her.'],
    ['m-aeiou-tips', 4, 'He is on dialysis and has missed his last two treatments.'],
    ['m-aeiou-tips', 5, 'She fell from a ladder and struck her head.'],
    ['m-aeiou-tips', 6, 'He has had a fever and a productive cough for three days.'],
    ['m-aeiou-tips', 8, 'A sudden weakness of the right side and a facial droop.'],
    ['m-cups', 0, 'Not breathing, no pulse: CPR is in progress.'],
    ['m-cups', 1, 'Chest pain with a BP of 82/50 and cool, sweaty skin.'],
    ['m-cups', 2, 'Normal vital signs now, but she fell 15 feet from a roof.'],
    ['m-cups', 3, 'A small cut on a finger, bleeding controlled, normal vital signs.'],
    ['m-apgar', 0, 'One minute after birth: the body is pink, the hands and feet are blue.'],
    ['m-apgar', 1, 'The heart rate at the base of the cord is about 90.'],
    ['m-apgar', 2, 'The baby cries when you flick the soles of the feet.'],
    ['m-apgar', 3, 'Arms and legs are flexed and moving actively.'],
    ['m-apgar', 4, 'The baby has a strong, lusty cry.'],
    ['m-sludgem', 0, 'A farmworker sprayed with pesticide is drooling heavily.'],
    ['m-sludgem', 1, 'After a pesticide exposure, tears are streaming down his face.'],
    ['m-sludgem', 2, 'After a pesticide exposure, she has wet herself.'],
    ['m-sludgem', 3, 'After a pesticide exposure, he has watery diarrhea.'],
    ['m-sludgem', 4, 'After a pesticide exposure, she has stomach cramps.'],
    ['m-sludgem', 5, 'After a pesticide exposure, he is vomiting.'],
    ['m-sludgem', 6, 'After a pesticide exposure, her pupils are pinpoint and her muscles twitch.'],
    ['m-rpm', 0, 'Not breathing until you reposition the airway; then he breathes.'],
    ['m-rpm', 0, 'Breathing 36 times a minute.'],
    ['m-rpm', 1, 'No radial pulse can be felt.'],
    ['m-rpm', 1, 'Capillary refill takes 4 seconds.'],
    ['m-rpm', 2, 'Breathing 20 a minute, radial pulse present, but she cannot follow "squeeze my hand."'],
    ['m-perrl', 1, 'The right pupil is 6 mm and the left is 3 mm.'],
    ['m-perrl', 2, 'One pupil is shaped like a keyhole after eye surgery.'],
    ['m-perrl', 3, 'Neither pupil gets smaller when you shine your penlight in it.', [4]]
  ];

  function readCards(cards){
    var out = {};
    cards.forEach(function(c){
      var rows = [].slice.call(c.querySelectorAll('.breakdown .row')).map(function(r){
        var L = r.querySelector('.letter'), b = r.querySelector('b'), t = r.querySelector('span:last-child');
        var name = (b ? b.textContent : t ? t.textContent : '').replace(/\s+/g, ' ').trim();
        return L && name ? { letter: L.textContent.trim(), name: name } : null;
      }).filter(Boolean);
      if(rows.length < 3) return;
      var h = c.querySelector('h2 .letters') || c.querySelector('h2');
      out[c.id] = { id: c.id, name: h.textContent.replace(/\s+/g, ' ').trim(), rows: rows,
        dup: rows.some(function(r, i){ return rows.some(function(x, j){ return j !== i && x.letter === r.letter; }); }) };
    });
    return out;
  }
  /* Every question the cards allow: [{ id, kind, card, ans (row index), text }] */
  function pool(C){
    var out = [];
    // a fourth field lists rows never offered as choices (PERRL's "to Light" would also fit the pupils not reacting)
    APPLY.forEach(function(a, i){ if(C[a[0]] && C[a[0]].rows[a[1]]) out.push({ id: 'ap' + i, kind: 'apply', card: a[0], ans: a[1], text: a[2], not: a[3] || [] }); });
    Object.keys(C).forEach(function(k){
      var c = C[k];
      c.rows.forEach(function(r, i){
        out.push({ id: 'lt-' + k + '-' + i, kind: 'letter', card: k, ans: i, text: 'In ' + c.name + ', ' + (c.dup ? 'the letter ' + r.letter + ' in place ' + (i + 1) : r.letter) + ' stands for what?' });
        if(!c.dup) out.push({ id: 'rv-' + k + '-' + i, kind: 'reverse', card: k, ans: i, text: 'In ' + c.name + ', which letter is ' + r.name.replace(/\.$/, '') + '?' });
      });
    });
    return out;
  }
  /* Four choices from the same card (the answer and three others; all of them when the card has fewer). */
  function choices(C, q){
    var rows = C[q.card].rows, idx = rows.map(function(_, i){ return i; }).filter(function(i){ return i !== q.ans && (q.not || []).indexOf(i) < 0; });
    var pick = shuffle(idx).slice(0, 3).concat([q.ans]);
    if(q.kind === 'reverse'){
      // letters must differ (a card with a repeated letter has no reverse questions)
      var seen = {}; pick = pick.filter(function(i){ if(seen[rows[i].letter]) return false; seen[rows[i].letter] = 1; return true; });
    }
    return shuffle(pick);
  }
  function label(C, q, i){ var r = C[q.card].rows[i]; return q.kind === 'reverse' ? r.letter : q.kind === 'letter' ? r.name : r.letter + ' · ' + r.name; }

  var ROUND = 10;
  function build(o){
    var C = readCards(o.cards || []), P = pool(C), s = o.studio;
    var st = { q: null, n: 0, right: 0, res: [], answered: false, last: {}, done: null };
    var stage = document.createElement('div'); stage.className = 'mna';
    stage.innerHTML = '<p class="mna-k"></p><div class="mna-tiles" aria-hidden="true"></div><p class="mna-q"></p>' +
      '<div class="mna-ch" role="group" aria-label="Choices"></div><p class="mna-fb" role="status" aria-live="polite"></p>' +
      '<div class="mna-acts"><button type="button" class="ls-btn ls-pri mna-next" hidden>Next question</button></div>';
    var dock = document.createElement('div'); dock.className = 'mna-dock';
    dock.innerHTML = '<p class="mna-tally"></p><p class="mna-how">A finding or a patient’s words: pick the letter it belongs to. Ten questions a round, new ones each round.</p>';
    var $ = function(c){ return stage.querySelector(c); };
    function task(){
      if(st.done) return { kicker: 'Round done', title: st.right + ' of ' + ROUND + ' right', todo: '' };
      if(!st.q) return { kicker: 'Use it on a patient', title: 'Name the letter.', todo: '' };
      var c = C[st.q.card];
      return { kicker: 'Question ' + Math.min(st.n, ROUND) + ' of ' + ROUND + ' · ' + c.name, title: esc(st.q.text),
        todo: st.answered ? 'Next when you are ready.' : 'Pick an answer.' };
    }
    function tally(){ dock.querySelector('.mna-tally').textContent = st.res.length ? st.right + ' right of ' + st.res.length + ' answered this round' : ''; }
    function pickQ(){
      // a new card each time where possible, and never the question just asked; about half are apply questions
      var want = Math.random() < 0.5 ? 'apply' : Math.random() < 0.6 ? 'letter' : 'reverse';
      var cand = P.filter(function(q){ return q.kind === want && !st.last[q.id] && (!st.q || q.card !== st.q.card); });
      if(!cand.length) cand = P.filter(function(q){ return !st.last[q.id]; });
      if(!cand.length){ st.last = {}; cand = P; }
      var q = cand[Math.floor(Math.random() * cand.length)];
      st.last[q.id] = 1;
      return q;
    }
    function render(){
      var q = st.q, c = C[q.card];
      $('.mna-k').textContent = 'Question ' + st.n + ' of ' + ROUND + ' · ' + c.name;
      $('.mna-tiles').innerHTML = c.rows.map(function(r, i){ return '<span class="mna-t" data-i="' + i + '"><b>' + esc(r.letter) + '</b><i></i></span>'; }).join('');
      $('.mna-q').textContent = q.text;
      $('.mna-ch').innerHTML = choices(C, q).map(function(i){ return '<button type="button" class="mna-c" data-i="' + i + '">' + esc(label(C, q, i)) + '</button>'; }).join('');
      $('.mna-fb').textContent = ''; $('.mna-fb').className = 'mna-fb';
      $('.mna-next').hidden = true;
      if(s) { s.task(task(), 'quiz'); s.done(false, 'quiz'); }
      tally();
    }
    function next(){
      if(st.done || st.n >= ROUND){ newRound(); return; }
      st.n++; st.answered = false; st.q = pickQ(); render();
    }
    function newRound(){ st.n = 0; st.right = 0; st.res = []; st.done = null; next(); }
    function answer(i, btn){
      if(st.answered) return;
      st.answered = true;
      var q = st.q, c = C[q.card], ok = i === q.ans, r = c.rows[q.ans];
      if(ok) st.right++;
      st.res.push({ q: q, ok: ok });
      stage.querySelectorAll('.mna-c').forEach(function(b){ b.disabled = true; var k = +b.dataset.i; if(k === q.ans) b.classList.add('ok'); else if(k === i) b.classList.add('no'); });
      // the answer's letter lights on the tiles and shows its word
      var t = stage.querySelector('.mna-t[data-i="' + q.ans + '"]'); if(t){ t.classList.add('is-on'); t.querySelector('i').textContent = r.name; }
      var fb = $('.mna-fb');
      fb.className = 'mna-fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + esc(r.letter + ' in ' + c.name + ' is ' + r.name + '.') +
        (!ok && q.kind === 'apply' ? ' ' + esc(c.rows[i].letter + ' · ' + c.rows[i].name) + ' asks something else.' : '');
      if(window.LevlSound) window.LevlSound.answer(ok);
      var nb = $('.mna-next');
      nb.hidden = false; nb.textContent = st.n >= ROUND ? 'See the round' : 'Next question';
      if(s){ s.task(task(), 'quiz'); s.pills([{ html: ok ? 'Right' : 'Not quite', tone: ok ? 'good' : 'bad' }], 'left', 'quiz'); }
      tally();
      nb.focus({ preventScroll: true });
      // the feedback and Next in view (a long call on a phone can push them below the screen)
      var rb = nb.getBoundingClientRect(); if(rb.bottom > (window.innerHeight || 800) || rb.top < 0) nb.scrollIntoView({ block: 'nearest' });
    }
    function finish(){
      var miss = st.res.filter(function(x){ return !x.ok; });
      st.done = { right: st.right, miss: miss };
      $('.mna-k').textContent = 'Round done';
      $('.mna-tiles').innerHTML = '';
      $('.mna-q').textContent = st.right + ' of ' + ROUND + ' right.';
      $('.mna-ch').innerHTML = miss.length ? '<ul class="mna-miss">' + miss.map(function(x){ var c = C[x.q.card], r = c.rows[x.q.ans]; return '<li>' + esc(x.q.text) + ' <b>' + esc(r.letter + ' · ' + r.name) + '</b> (' + esc(c.name) + ')</li>'; }).join('') + '</ul>' : '';
      $('.mna-fb').textContent = miss.length ? 'The ones you missed, with their answers. A new round draws new questions.' : 'Every one right. A new round draws new questions.';
      $('.mna-fb').className = 'mna-fb';
      var nb = $('.mna-next'); nb.hidden = false; nb.textContent = 'New round';
      if(s){
        s.task(task(), 'quiz'); s.pills([{ html: st.right + ' / ' + ROUND, tone: st.right === ROUND ? 'good' : 'accent' }], 'left', 'quiz');
        s.done({ kicker: 'Round done', title: st.right + ' of ' + ROUND + ' right', text: miss.length ? miss.length + ' missed: listed on the card with their answers.' : 'Every one right.',
          next: { label: 'New round', onClick: newRound }, links: o.back ? [{ label: 'Fill the letters', onClick: o.back }] : [] }, 'quiz');
      }
      tally();
    }
    stage.addEventListener('click', function(e){
      var b = e.target.closest('.mna-c'); if(b){ answer(+b.dataset.i, b); return; }
      if(e.target.closest('.mna-next')){ if(st.done) newRound(); else if(st.n >= ROUND && st.answered) finish(); else next(); }
    });
    return { stage: stage, dock: dock, task: task, pool: P, cards: C,
      shown: function(){ if(!st.q) next(); else if(s){ s.task(task(), 'quiz'); if(!st.done) s.done(false, 'quiz'); } } };
  }
  window.NremtMnemonicApply = { build: build, pure: { APPLY: APPLY, readCards: readCards, pool: pool, choices: choices } };
})();
