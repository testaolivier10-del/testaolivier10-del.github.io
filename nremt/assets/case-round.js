/* A round of generated cases for an NREMT tools v2 Test yourself part (the formulary and the reference cards,
   2026-12-23; docs/tools-v2-nremt-formulary-brief.md, docs/tools-v2-nremt-reference-cards-brief.md). The pattern of
   mnemonic-apply.js: ten questions a round, new ones each round, the feedback written on the stage (not only for a
   screen reader), the right choice marked, a finished card with the misses.

     NremtCaseRound.build({ key, title, kinds: [{ value, label }], gen(kind, seed) -> Q, studio, record, links, how })
       -> { stage, dock, task(), shown(), hidden(), start(id) }
     Q = { id, kind, kindLabel, chart: [[k, v], ...] | null, lead, text, choices: [string], ans (index), why, label }
       id rebuilds the same question: gen(kind, seed) is a pure function of its seed.
     record { tool, href(id) }: each answer goes to NremtToolResults (a miss comes back in Review).
     A part with more than one kind shows a row of chips to keep to one kind ("Mixed" deals them in turn).
     A fixed case (an authored one kept from the old tool, with its old record id) is passed as Q with Q.recordId. */
(function(){
  'use strict';
  if(window.NremtCaseRound) return;
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function seed(){ return 1 + Math.floor(Math.random() * 999999); }
  var ROUND = 10;

  function style(){
    if(document.getElementById('cr-style')) return;
    var e = document.createElement('style'); e.id = 'cr-style';
    e.textContent = CSS;
    document.head.appendChild(e);
  }
  var CSS = '.cr{display:flex;flex-direction:column;gap:12px;max-width:760px;padding:4px 2px 12px;}.cr[hidden]{display:none;}.cr-kinds{display:flex;flex-wrap:wrap;gap:6px;}.cr-kind{min-height:40px;padding:0 14px;border-radius:999px;border:2px solid var(--line);background:var(--white);color:var(--ink);font:800 13.5px var(--font-ui);cursor:pointer;}.cr-kind[aria-pressed="true"]{border-color:var(--cink);background:var(--cink);color:var(--white);}.cr-k{margin:0;font:800 12.5px var(--font-ui);color:var(--muted);text-transform:uppercase;letter-spacing:.05em;}.cr-chart{border:1.5px solid var(--line);border-radius:14px;background:var(--white);padding:12px 14px;}.cr-chart[hidden]{display:none;}.cr-lead{margin:0 0 8px;font:800 15.5px/1.45 var(--font-ui);color:var(--ink);}.cr-dl{margin:0;display:grid;gap:6px;}.cr-dl div{display:grid;grid-template-columns:minmax(96px,30%) 1fr;gap:10px;font-size:14.5px;line-height:1.45;}.cr-dl dt{font:900 11px var(--font-ui);text-transform:uppercase;letter-spacing:.05em;color:var(--muted);padding-top:3px;}.cr-dl dd{margin:0;}.cr-q{margin:0;font:900 16px/1.4 var(--font-ui);color:var(--accent-text,var(--ink));}.cr-ch{display:grid;gap:8px;}.cr-c{display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--white);color:var(--ink);font:700 14.5px/1.35 var(--font-ui);text-align:left;cursor:pointer;}.cr-c:hover:not(:disabled){border-color:var(--cink);}.cr-c:disabled{cursor:default;}.cr-l{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--track,#E6ECEA);font:900 12.5px var(--font-ui);}.cr-c.ok{border-color:var(--good-text);background:var(--tint-good);}.cr-c.ok .cr-l{background:var(--good-text);color:var(--white);}.cr-c.no{border-color:var(--bad-text);background:var(--tint-bad);}.cr-c.no .cr-l{background:var(--bad-text);color:var(--white);}.cr-fb{font-size:14.5px;line-height:1.5;min-height:0;}.cr-fb:empty{display:none;}.cr-fb.ok,.cr-fb.no{padding:10px 12px;border-radius:12px;border-left:4px solid;}.cr-fb.ok{border-color:var(--good-text);background:var(--tint-good);}.cr-fb.no{border-color:var(--bad-text);background:var(--tint-bad);}.cr-acts{display:flex;justify-content:flex-end;}.cr-miss{margin:0;padding-left:18px;display:grid;gap:6px;font-size:14px;line-height:1.45;}.cr-dock p{font-size:14px;line-height:1.5;margin:0 0 8px;}.cr-tally{font-weight:800;}.cr-tally:empty{display:none;}';
  function build(o){
    style();
    var s = o.studio, kinds = o.kinds || [], mix = kinds.length > 1;
    var st = { kind: 'mix', q: null, n: 0, right: 0, res: [], answered: false, done: false, seen: {}, turn: 0, fixed: (o.fixed || []).slice() };
    var stage = document.createElement('div'); stage.className = 'cr';
    stage.innerHTML = (mix ? '<div class="cr-kinds" role="group" aria-label="Which kind of question"></div>' : '') +
      '<p class="cr-k"></p><div class="cr-chart"></div><p class="cr-q"></p>' +
      '<div class="cr-ch" role="group" aria-label="Choices"></div><div class="cr-fb" role="status" aria-live="polite"></div>' +
      '<div class="cr-acts"><button type="button" class="ls-btn ls-pri cr-next" hidden>Next question</button></div>';
    var dock = document.createElement('div'); dock.className = 'cr-dock';
    dock.innerHTML = '<p class="cr-tally"></p><p class="cr-how">' + esc(o.how || 'Ten questions a round, new ones each round.') + '</p>';
    var $ = function(c){ return stage.querySelector(c); };
    if(mix){
      $('.cr-kinds').innerHTML = [{ value: 'mix', label: 'Mixed' }].concat(kinds).map(function(k){
        return '<button type="button" class="cr-kind" data-k="' + esc(k.value) + '" aria-pressed="' + (k.value === st.kind) + '">' + esc(k.label) + '</button>'; }).join('');
    }
    function kindName(q){ return q.kindLabel || (kinds.filter(function(k){ return k.value === q.kind; })[0] || {}).label || o.title; }
    function task(){
      if(st.done) return { kicker: 'Round done', title: st.right + ' of ' + st.res.length + ' right', todo: '' };
      if(!st.q) return { kicker: o.title, title: 'Read the patient, then pick.', todo: '' };
      return { kicker: 'Question ' + st.n + ' of ' + ROUND + ' · ' + kindName(st.q), title: esc(st.q.text), todo: st.answered ? 'Next when you are ready.' : 'Pick an answer.' };
    }
    function tally(){ dock.querySelector('.cr-tally').textContent = st.res.length ? st.right + ' right of ' + st.res.length + ' answered this round' : ''; }
    function nextQ(){
      if(st.fixed.length && (st.turn % 4 === 2)){ var f = st.fixed.shift(); st.fixed.push(f); st.turn++; return f; }
      var pool = st.kind === 'mix' ? kinds.map(function(k){ return k.value; }) : [st.kind];
      var k = pool[st.turn++ % pool.length], q = null;
      for(var i = 0; i < 30; i++){ q = o.gen(k, seed()); if(!st.seen[q.text]) break; }
      st.seen[q.text] = 1;
      return q;
    }
    function render(){
      var q = st.q;
      $('.cr-k').textContent = 'Question ' + st.n + ' of ' + ROUND + ' · ' + kindName(q);
      $('.cr-chart').innerHTML = (q.lead ? '<p class="cr-lead">' + esc(q.lead) + '</p>' : '') + (q.chart && q.chart.length ? '<dl class="cr-dl">' + q.chart.map(function(r){ return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' : '');
      $('.cr-chart').hidden = !q.lead && !(q.chart && q.chart.length);
      $('.cr-q').textContent = q.text;
      $('.cr-ch').innerHTML = q.choices.map(function(c, i){ return '<button type="button" class="cr-c" data-i="' + i + '"><span class="cr-l" aria-hidden="true">' + 'ABCDE'[i] + '</span><span class="cr-t">' + esc(c) + '</span></button>'; }).join('');
      $('.cr-fb').innerHTML = ''; $('.cr-fb').className = 'cr-fb';
      $('.cr-next').hidden = true;
      if(s){ s.task(task(), 'quiz'); s.done(false, 'quiz'); s.pills([], 'left', 'quiz'); }
      tally();
    }
    function next(){
      if(st.done || st.n >= ROUND){ newRound(); return; }
      st.n++; st.answered = false; st.q = nextQ(); render();
    }
    function newRound(){ st.n = 0; st.right = 0; st.res = []; st.done = false; st.seen = {}; next(); }
    function answer(i){
      if(st.answered) return;
      st.answered = true;
      var q = st.q, ok = i === q.ans;
      if(ok) st.right++;
      st.res.push({ q: q, ok: ok });
      stage.querySelectorAll('.cr-c').forEach(function(b){ b.disabled = true; var k = +b.dataset.i; if(k === q.ans) b.classList.add('ok'); else if(k === i) b.classList.add('no'); });
      var fb = $('.cr-fb');
      fb.className = 'cr-fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '<b>' + (ok ? 'Right.' : 'Not this time.') + '</b> ' + (ok ? '' : 'The answer is ' + esc(q.choices[q.ans]) + '. ') + esc(q.why || '');
      if(window.LevlSound && window.LevlSound.answer) window.LevlSound.answer(ok);
      var nb = $('.cr-next');
      nb.hidden = false; nb.textContent = st.n >= ROUND ? 'See the round' : 'Next question';
      if(s){ s.task(task(), 'quiz'); s.pills([{ html: ok ? 'Right' : 'Not this time', tone: ok ? 'good' : 'bad' }], 'left', 'quiz'); }
      tally();
      if(o.record && window.NremtToolResults) window.NremtToolResults.record({ tool: o.record.tool, id: q.recordId || q.id, correct: ok,
        label: (q.label || q.text).slice(0, 140), href: q.href || o.record.href(q.id) });
      nb.focus({ preventScroll: true });
      var rb = nb.getBoundingClientRect(); if(rb.bottom > (window.innerHeight || 800) || rb.top < 0) nb.scrollIntoView({ block: 'nearest' });
    }
    function finish(){
      var miss = st.res.filter(function(x){ return !x.ok; });
      st.done = true;
      $('.cr-k').textContent = 'Round done';
      $('.cr-chart').innerHTML = ''; $('.cr-chart').hidden = true;
      $('.cr-q').textContent = st.right + ' of ' + st.res.length + ' right.';
      $('.cr-ch').innerHTML = miss.length ? '<ul class="cr-miss">' + miss.map(function(x){ return '<li>' + esc(x.q.label || x.q.text) + ' <b>' + esc(x.q.choices[x.q.ans]) + '</b></li>'; }).join('') + '</ul>' : '';
      $('.cr-fb').textContent = miss.length ? 'The ones you missed, with their answers. They wait in Review. A new round deals new patients.' : 'Every one right. A new round deals new patients.';
      $('.cr-fb').className = 'cr-fb';
      var nb = $('.cr-next'); nb.hidden = false; nb.textContent = 'New round';
      if(s){
        s.task(task(), 'quiz'); s.pills([{ html: st.right + ' / ' + st.res.length, tone: st.right === st.res.length ? 'good' : 'accent' }], 'left', 'quiz');
        s.done({ kicker: 'Round done', title: st.right + ' of ' + st.res.length + ' right', text: miss.length ? miss.length + ' missed: listed on the card with their answers.' : 'Every one right.',
          next: { label: 'New round', onClick: newRound }, links: o.links || [] }, 'quiz');
      }
      tally();
    }
    stage.addEventListener('click', function(e){
      var kb = e.target.closest('.cr-kind');
      if(kb){ st.kind = kb.dataset.k; stage.querySelectorAll('.cr-kind').forEach(function(b){ b.setAttribute('aria-pressed', String(b === kb)); }); st.turn = 0; newRound(); return; }
      var b = e.target.closest('.cr-c'); if(b){ answer(+b.dataset.i); return; }
      if(e.target.closest('.cr-next')){ if(st.done) newRound(); else if(st.n >= ROUND && st.answered) finish(); else next(); }
    });
    return { stage: stage, dock: dock, task: task, state: st,
      /* open on one question (a Review link): it is question 1 of a new round */
      start: function(q){ st.n = 1; st.right = 0; st.res = []; st.done = false; st.answered = false; st.q = q; render(); },
      shown: function(){ if(!st.q) next(); else if(s){ s.task(task(), 'quiz'); if(!st.done) s.done(false, 'quiz'); } } };
  }
  /* a seeded random number generator (mulberry32) for the generators */
  function rng(a){ a = a >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* the answer and the distractors in an order the seed decides */
  function deal(r, key, others){ var all = [key].concat(others), out = all.slice(); for(var i = out.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; } return { choices: out, ans: out.indexOf(key) }; }
  window.NremtCaseRound = { build: build, rng: rng, deal: deal };
})();
