/* Calculus exams (docs/collegecalculus-spec.md section 1, docs/collegecalculus-architecture.md "Tests"): the same three kinds as
   Organic Chemistry (ochem/assets/exams-page.js), drawn from the question bank every time, never premade.

     Chapter test      one chapter, 20 or 25 questions, every topic an equal share
     Midterm           a range of chapters, 30 or 40 questions, weighted by how many topics each has
     Cumulative final  50 questions over every published chapter, at least one from each, 90 minutes

   Which questions: pages/exam-pick.js (CclExamPick.draw): at least half are problems (numbers, setups, questions in
   a data set) wherever the bank allows; question sets stay whole. Timed at 1.8 minutes a question, with extra time
   and untimed settings. The run and its results are the engine every course with this bank format uses: an exam
   grades silently (CclQuestions opts.exam), the first Lock in is final, skipped questions can be gone back to, and
   every answer is recorded through CclCore when the exam ends, so misses reach review. An unfinished exam is kept
   on the device (assets/course/exam-save.js, docs/exam-resume.md).

   ?go=1 from the Practice panel, the path and a teacher's link: kind=chapter&chapter=<id>&len=20|25,
   kind=midterm&from=<n>&to=<n>&len=30|40, kind=final; timing=std|x15|x2|off. History goes to
   collegecalculus_prefs_v1.examHistory with the kinds every course's readers know: unit (a chapter test), midterm, full
   (the final).

   Free tier: one exam of any kind (CclCore.freeExam), used when it starts; an exam in progress can always be
   finished. */
(function(){
  var BASE = window.CclBase || '';
  var app = document.getElementById('app');
  if(!app) return;
  var hero = document.querySelector('.r3-inner > .band, .page-head, .ccl-hero');
  var CUR = window.CclCurriculum || { units: [], topics: [], practices: [] };
  var Core = window.CclCore, Q = window.CclQuestions, Pick = window.CclExamPick;
  var PREFS = 'collegecalculus_prefs_v1', PER_Q = 108;   // seconds a question: 50 in 90 minutes
  var KINDS = [
    { id: 'unit', title: 'Chapter test', desc: '20 or 25 questions over every topic in one chapter.' },
    { id: 'midterm', title: 'Midterm', desc: 'A range of chapters, weighted by how many topics each has.' },
    { id: 'full', title: 'Cumulative final', desc: '50 questions from all chapters, 90 minutes.' }
  ];
  var URL_KIND = { chapter: 'unit', midterm: 'midterm', final: 'full' };
  var TIMINGS = [
    { id: 'std', name: 'Standard time', k: 1 }, { id: 'x15', name: 'Extra time (1.5×)', k: 1.5 },
    { id: 'x2', name: 'Double time', k: 2 }, { id: 'off', name: 'No timer', k: 0 }
  ];

  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function html(s){ return String(s == null ? '' : s); }
  function plural(n, w, ws){ return n + ' ' + (n === 1 ? w : (ws || w + 's')); }
  function byId(list){ var o = {}; list.forEach(function(x){ o[x.id] = x; }); return o; }
  function pctOf(c, n){ return n ? Math.round(c / n * 100) : 0; }
  function mmss(ms){ var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; s = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function minutes(sec){ var m = Math.round(sec / 6) / 10; return (m % 1 ? m.toFixed(1) : m) + ' min'; }
  var TOPIC = byId(CUR.topics), UNIT = byId(CUR.units);
  var PRACTICE = {}; (CUR.practices || []).forEach(function(p){ PRACTICE[String(p.id)] = p; });
  function unitName(u){ var c = UNIT[u]; return c ? (c.part === 'course' ? 'Chapter ' + c.n + ': ' : '') + c.title : u; }
  function prefs(){ try{ return JSON.parse(localStorage.getItem(PREFS) || '{}') || {}; }catch(e){ return {}; } }
  function setPref(k, v){ try{ var p = prefs(); p[k] = v; localStorage.setItem(PREFS, JSON.stringify(p)); }catch(e){} }

  var bank = null, run = null;
  // Shown on the page: the chapter test's chapter and length, the midterm's range (chapter numbers) and length.
  var cfg = { kind: 'unit', unit: '', len: 20, from: 0, to: 0, midLen: 40, timing: 'std' };

  /* ------------------------------------------------------ planning */

  function builtUnits(){ var h = {}; CUR.topics.forEach(function(t){ if(t.built && t.qn) h[t.unit] = 1; }); return CUR.units.filter(function(u){ return h[u.id]; }); }
  function rangeIds(){ var lo = Math.min(cfg.from, cfg.to), hi = Math.max(cfg.from, cfg.to); return builtUnits().filter(function(u){ return u.n >= lo && u.n <= hi; }).map(function(u){ return u.id; }); }
  function plan(){
    if(cfg.kind === 'unit') return { chapters: [cfg.unit], n: cfg.len || 1e6, label: 'Chapter test: ' + unitName(cfg.unit) };
    if(cfg.kind === 'midterm'){
      var lo = Math.min(cfg.from, cfg.to), hi = Math.max(cfg.from, cfg.to);
      return { chapters: rangeIds(), n: cfg.midLen, label: 'Midterm: chapter' + (hi > lo ? 's ' + lo + ' to ' + hi : ' ' + lo) };
    }
    return { chapters: builtUnits().map(function(u){ return u.id; }), n: 50, label: 'Cumulative final' };
  }
  function available(p){ return bank.filter(function(q){ return p.chapters.indexOf(q.unit) > -1; }).length; }

  /* ------------------------------------------------------ setup */

  function view(name){ if(hero) hero.hidden = name !== 'setup'; app.setAttribute('data-view', name); window.scrollTo(0, 0); }
  function timing(){ return TIMINGS.filter(function(t){ return t.id === cfg.timing; })[0]; }
  function freeExamHtml(fe){
    if(fe.unlimited || (SV && SV.saved())) return '';
    if(!fe.available) return Core.gate('exams', 'exams');
    return '<p class="cx-notice ccl-ex-free"><b>Your free exam.</b> One full exam is free: any chapters, any length. Starting one uses it, and once started you can always finish it. ' + (Core.badge ? Core.badge() : '') + '</p>';
  }
  function chapterSelect(name, label, value, byN){
    return '<label class="cx-field"><span>' + label + '</span><select name="' + name + '">' + builtUnits().map(function(u){
      var v = byN ? u.n : u.id;
      return '<option value="' + esc(v) + '"' + (String(v) === String(value) ? ' selected' : '') + '>' + esc(u.n + '. ' + u.title) + '</option>';
    }).join('') + '</select></label>';
  }
  function pills(name, list, cur){
    return '<fieldset class="cx-group"><legend>Length</legend><div class="cx-pills">' + list.map(function(v){
      return '<label class="cx-pill"><input type="radio" name="' + name + '" value="' + v + '"' + (cur === v ? ' checked' : '') + '><span>' + v + ' questions</span></label>';
    }).join('') + '</div></fieldset>';
  }
  function panelHtml(){
    var h = cfg.kind === 'unit' ? chapterSelect('unit', 'Chapter', cfg.unit) + pills('len', [20, 25], cfg.len)
      : cfg.kind === 'midterm' ? '<div class="cx-fields">' + chapterSelect('from', 'From chapter', cfg.from, true) + chapterSelect('to', 'To chapter', cfg.to, true) + '</div>' + pills('midLen', [30, 40], cfg.midLen)
      : '<p class="cx-note ccl-ex-note">Every chapter is on it, each in proportion to how many topics it has, and every chapter gets at least one question.</p>';
    return h + '<label class="cx-field"><span>Timing</span><select name="timing">' + TIMINGS.map(function(t){ return '<option value="' + t.id + '"' + (t.id === cfg.timing ? ' selected' : '') + '>' + t.name + '</option>'; }).join('') + '</select></label>';
  }
  function summary(){
    var p = plan(), n = Math.min(p.n, available(p)), k = timing().k;
    if(!n) return 'No questions are available for that yet.';
    return plural(n, 'question') + ', ' + (k ? minutes(n * PER_Q * k) + (k > 1 ? ' with extra time' : '') : 'no timer') + (cfg.kind === 'midterm' ? ', from ' + plural(p.chapters.length, 'chapter') : '') +
      (n < p.n && cfg.kind !== 'unit' ? ': every question published so far' : '') + '.';
  }

  /* The same rail as Practice and Review (assets/course/study.js). */
  function examRail(){
    var d = Core.load(), answered = 0, topics = {};
    Object.keys(d.q || {}).forEach(function(k){ var r = d.q[k]; if(r.n) answered++; if(r && r.t) topics[r.t] = 1; });
    Object.keys(d.lessons || {}).forEach(function(t){ topics[t] = 1; });
    var due = Core.reviewCount ? Core.reviewCount() : 0, miss = (Core.missed ? Core.missed() : []).length;
    return LevlStudy.rail({
      stats: [
        ['Answered', answered, answered ? 'questions and tool items' : 'nothing yet'],
        ['Due for review', due, due ? 'waiting in your queue' : 'nothing due now', due ? 'is-due' : ''],
        ['To fix', miss, miss ? 'missed, not yet right' : 'no open misses'],
        ['Topics studied', Object.keys(topics).length, 'lessons or questions']
      ],
      due: { n: due, href: BASE + 'practice.html?m=rev', pill: Core.badge ? Core.badge() : '' },
      links: [
        { href: BASE + 'practice.html', title: 'Practice', sub: 'Untimed, with feedback after every answer.' },
        { href: BASE + 'flashcards.html', title: 'Flashcards', sub: 'Spaced cards from the glossary.' },
        { href: BASE + 'frq.html', title: 'Written problems', sub: 'Several parts, scored with a rubric.' }
      ]
    });
  }

  function renderSetup(){
    view('setup');
    var fe = Core.freeExam ? Core.freeExam() : { unlimited: true, available: true };
    var n1 = '<span class="cx-step-n" aria-hidden="true">';
    app.innerHTML = '<div class="cx-body has-rail"><div class="cx-main">' +
      '<form class="cx-card cx-builder ccl-pr-setup ccl-ex-setup" novalidate aria-label="Set up an exam">' +
      '<div class="cx-builder-head"><h2>Set up <span>an exam</span></h2><p>Pick the kind, then the timing.</p></div>' + freeExamHtml(fe) +
      '<fieldset class="cx-step"><legend>' + n1 + '1</span>Choose an exam</legend><div class="cx-choices">' + KINDS.map(function(k){
        return '<label class="cx-choice"><input type="radio" name="kind" value="' + k.id + '"' + (cfg.kind === k.id ? ' checked' : '') + '><span><b>' + k.title + '</b><span>' + k.desc + '</span></span></label>';
      }).join('') + '</div></fieldset>' +
      '<div class="cx-step"><h2 class="cx-step-h">' + n1 + '2</span>Settings</h2><div class="ccl-ex-panel">' + panelHtml() + '</div></div>' +
      '<div class="cx-start"><p class="cx-sum"><span class="ccl-pr-avail" aria-live="polite"></span>' +
      '<small>New questions every time, at least half of them problems. No feedback until the end; you can skip, flag and come back. Misses go to your review queue.</small></p>' +
      '<button type="submit" class="btn-press ccl-pr-start">Start exam</button></div></form>' +
      historyHtml() + '</div>' + examRail() + '</div>';
    var form = app.querySelector('form');
    function refresh(){
      var t = summary();
      app.querySelector('.ccl-pr-avail').textContent = t;
      app.querySelector('.ccl-pr-start').disabled = !!(SV && SV.saved()) || !fe.available || /^No questions/.test(t);
    }
    form.addEventListener('change', function(e){
      var n = e.target.name, v = e.target.value;
      if(n === 'kind' || n === 'unit' || n === 'timing') cfg[n] = v;
      else if(n === 'len' || n === 'midLen' || n === 'from' || n === 'to') cfg[n] = +v;
      if(n === 'from' && cfg.to < cfg.from) cfg.to = cfg.from;
      if(n === 'to' && cfg.from > cfg.to) cfg.from = cfg.to;
      setPref('examSetup', { kind: cfg.kind, unit: cfg.unit, len: cfg.len, from: cfg.from, to: cfg.to, midLen: cfg.midLen });
      if(n === 'timing') setPref('examTiming', v);
      if(n === 'kind' || n === 'from' || n === 'to'){
        app.querySelector('.ccl-ex-panel').innerHTML = panelHtml();
        var again = form.querySelector('[name="' + n + '"]' + (e.target.type === 'radio' ? '[value="' + v + '"]' : '')); if(again) again.focus();
      }
      refresh();
    });
    form.addEventListener('submit', function(e){ e.preventDefault(); begin(); });
    refresh();
    if(SV) SV.card();
  }
  function historyHtml(){
    var h = (prefs().examHistory || []).slice(-8).reverse();
    if(!h.length) return '';
    return '<h2 class="ccl-ex-h2">Your recent exams</h2><ul class="ccl-pr-next-list">' + h.map(function(x){
      return '<li><div><b>' + esc(x.label) + '</b><span class="ccl-small">' + new Date(x.ts).toLocaleDateString() + ' &middot; ' + x.mcq.c + '/' + x.mcq.n + '</span></div></li>';
    }).join('') + '</ul>';
  }

  /* ------------------------------------------------------ building */

  function begin(){
    var p = plan(), d = Pick.draw(bank, { chapters: p.chapters, n: p.n }), stubs = [];
    d.blocks.forEach(function(b){ stubs = stubs.concat(b.items); });
    if(!stubs.length) return;
    var btn = app.querySelector('.ccl-pr-start');
    if(btn){ btn.disabled = true; btn.textContent = 'Loading questions…'; }
    Core.loadQuestions(BASE, stubs).then(function(full){
      if(full.length !== stubs.length) throw new Error('missing questions');
      // Taken only now that an exam really starts; refused if already spent.
      if(Core.freeExam && !Core.freeExam().use()){ renderSetup(); return; }
      if(CLS) full = CLS.mix(full);
      startExam(full, p.label, { kind: cfg.kind, unit: cfg.kind === 'unit' ? cfg.unit : null, partial: cfg.kind === 'full' && full.length < 50 }, CLS ? CLS.k(full.length * PER_Q) : timing().k);
    }).catch(function(){
      if(btn){ btn.disabled = false; btn.textContent = 'Start exam'; }
      var msg = app.querySelector('.ccl-pr-avail'); if(msg) msg.textContent = 'The exam questions did not load. Check your connection and try again.';
    });
  }

  function startExam(qs, label, meta, k){
    run = { label: label, meta: meta, k: k, qs: qs, res: {}, rows: [], startedAt: Date.now(), done: false, section: 1, i: 0, els: {} };
    // Where the exam is left halfway, if it is (assets/analytics.js exam-quit).
    if(window.LevlAnalytics && window.LevlAnalytics.examStart) window.LevlAnalytics.examStart('collegecalculus', meta.kind, qs.length, function(){ return run && run.res ? Object.keys(run.res).length : 0; });
    window.addEventListener('beforeunload', guard);
    view('run');
    var limit = k ? Math.round(qs.length * PER_Q * k * 1000) : 0;
    app.innerHTML = '<div class="ccl-ex-run">' +
      '<div class="ccl-ex-top"><div class="ccl-ex-title"><span class="ccl-pr-label">' + esc(label) + '</span><span class="ccl-small ccl-ex-status" aria-live="polite"></span></div>' + clockHtml(limit, !CLS) + '</div>' +
      '<p class="ccl-ex-sr" aria-live="assertive"></p>' +
      '<details class="ccl-ex-navwrap"' + (window.matchMedia && window.matchMedia('(min-width: 700px)').matches ? ' open' : '') + '><summary>Question map <span class="ccl-ex-navcount"></span></summary>' +
      '<nav class="ccl-ex-nav" aria-label="Questions">' + qs.map(function(q, i){ return '<button type="button" data-go="' + i + '" aria-label="Question ' + (i + 1) + ', not answered">' + (i + 1) + '</button>'; }).join('') + '</nav></details>' +
      '<div class="ccl-ex-paused" hidden><p><b>Paused.</b> The question is hidden while the clock is stopped.</p><button type="button" class="btn-press ccl-ex-resume">Resume</button></div>' +
      '<h2 class="sr-only">Questions</h2><div class="ccl-ex-stage"></div>' +
      '<div class="ccl-ex-controls"><button type="button" class="btn-outline ccl-ex-prev">Previous</button><button type="button" class="btn-press ccl-ex-next">Next</button><button type="button" class="btn-outline ccl-ex-finish">Finish exam</button></div>' +
      '<div class="ccl-ex-confirm" hidden role="alertdialog" aria-labelledby="ccl-ex-confirm-t"><p id="ccl-ex-confirm-t"></p><div class="cx-flaglist" hidden></div><button type="button" class="btn-press ccl-ex-yes">Finish now</button> <button type="button" class="btn-outline ccl-ex-no">Keep working</button></div>' +
    '</div>';
    app.querySelector('.ccl-ex-nav').addEventListener('click', function(e){ var b = e.target.closest('[data-go]'); if(b) go(+b.getAttribute('data-go')); });
    app.querySelector('.ccl-ex-prev').addEventListener('click', function(){ go(run.i - 1); });
    app.querySelector('.ccl-ex-next').addEventListener('click', nextUnanswered);
    app.querySelector('.ccl-ex-finish').addEventListener('click', askFinish);
    app.querySelector('.ccl-ex-yes').addEventListener('click', function(){ end(false); });
    app.querySelector('.ccl-ex-no').addEventListener('click', function(){ app.querySelector('.ccl-ex-confirm').hidden = true; app.querySelector('.ccl-ex-finish').focus(); });
    var pb = app.querySelector('.ccl-ex-pause');
    if(pb){ pb.addEventListener('click', function(){ pause(!run.paused); }); app.querySelector('.ccl-ex-resume').addEventListener('click', function(){ pause(false); }); }
    startClock(limit, function(){ end(true); });
    go(0);
  }
  function end(timeUp){
    if(!run || run.done) return;
    clearInterval(run.tick);
    if(timeUp) run.timeUp1 = true;
    run.rows = run.qs.map(function(q){ return { q: q, r: run.res[q.id] || { correct: false, score: 0, pick: null, skipped: true } }; });
    finish();
  }

  /* ------------------------------------------------------ the run */

  function clockHtml(limit, pausable){
    return '<div class="ccl-ex-clock"><span class="ccl-ex-time" role="timer" aria-label="' + (limit ? 'Time left' : 'Time used') + '">' + (limit ? mmss(limit) : '0:00') + '</span>' +
      (limit ? '' : '<span class="ccl-small">Untimed</span>') + (pausable && limit ? '<button type="button" class="btn-outline ccl-ex-pause" aria-pressed="false">Pause</button>' : '') + '</div>';
  }
  function startClock(limit, onEnd){
    run.limAll = (run.limAll || 0) + limit; run.limit = limit; run.left = limit; run.used = 0; run.last = Date.now(); run.paused = false; run.warned = {};
    clearInterval(run.tick);
    run.tick = setInterval(function(){
      if(!run || run.done) return;
      var t = Date.now(), d = t - run.last; run.last = t;
      if(run.paused) return;
      run.used += d; run.usedAll = (run.usedAll || 0) + d; if(run.section === 1) run.usedMcq = (run.usedMcq || 0) + d;
      var el = app.querySelector('.ccl-ex-time');
      if(!run.limit){ if(el) el.textContent = mmss(run.used); return; }
      run.left -= d;
      if(el){ el.textContent = mmss(run.left); el.classList.toggle('is-low', run.left < 60000); }
      [[600000, '10 minutes left.'], [300000, '5 minutes left.'], [60000, '1 minute left.']].forEach(function(w){
        if(run.limit > w[0] * 2 && run.left <= w[0] && !run.warned[w[0]]){ run.warned[w[0]] = 1; var sr = app.querySelector('.ccl-ex-sr'); if(sr) sr.textContent = w[1]; }
      });
      if(run.left <= 0){ clearInterval(run.tick); onEnd(true); }
    }, 250);
  }
  // A flag set or cleared mid exam repaints the question map (assets/course/flags.js).
  document.addEventListener('levl:flag', function(){ if(run && !run.done && run.qs && app.querySelector('.ccl-ex-navcount')) status(); });
  function guard(e){ if(run && !run.done && !(SV && SV.kept())){ e.preventDefault(); e.returnValue = ''; } }

  function pause(on){
    run.paused = on;
    var b = app.querySelector('.ccl-ex-pause');
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Resume' : 'Pause';
    ['.ccl-ex-stage', '.ccl-ex-navwrap', '.ccl-ex-controls'].forEach(function(s){ app.querySelector(s).hidden = on; });
    app.querySelector('.ccl-ex-paused').hidden = !on;
    (on ? app.querySelector('.ccl-ex-resume') : b).focus();
  }
  function answered(){ return run.qs.filter(function(q){ return run.res[q.id]; }).length; }
  function status(){
    app.querySelector('.ccl-ex-status').textContent = 'Question ' + (run.i + 1) + ' of ' + run.qs.length + ' · ' + answered() + ' answered';
    app.querySelectorAll('.ccl-ex-nav button').forEach(function(b, i){
      var d = !!run.res[run.qs[i].id];
      b.classList.toggle('is-done', d);
      if(i === run.i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.setAttribute('aria-label', 'Question ' + (i + 1) + ', ' + (d ? 'answered' : 'not answered'));
    });
    app.querySelector('.ccl-ex-navcount').textContent = '(' + answered() + ' of ' + run.qs.length + ' answered)';
    if(window.LevlFlags) window.LevlFlags.markNav(app.querySelectorAll('.ccl-ex-nav button'), 'collegecalculus', run.qs);
    app.querySelector('.ccl-ex-prev').disabled = run.i === 0;
    var left = run.qs.length - answered();
    app.querySelector('.ccl-ex-next').textContent = !left ? 'Finish exam' : (run.res[run.qs[run.i].id] ? 'Next' : 'Skip for now');
  }
  function go(i){
    if(i < 0 || i >= run.qs.length) return;
    run.i = i;
    var stage = app.querySelector('.ccl-ex-stage');
    Object.keys(run.els).forEach(function(k){ run.els[k].hidden = true; });
    var q = run.qs[i];
    if(!run.els[q.id]){
      var box = document.createElement('div');
      box.className = 'ccl-ex-q';
      stage.appendChild(box);
      run.els[q.id] = box;
      // A set's stimulus is shown with each of its questions.
      Q.hydrate(box, [q], { exam: true, record: false, onAnswer: function(res){ lockedIn(q, box, res); } });
      var nEl = box.querySelector('.ccl-q-n'); if(nEl) nEl.textContent = (i + 1) + '.';
      var chk = box.querySelector('.ccl-check'); if(chk) chk.textContent = 'Lock in answer';
      if(SV && run.res[q.id]) SV.lock(q, box, run.res[q.id].pick);
    }
    run.els[q.id].hidden = false;
    status();
    var stem = run.els[q.id].querySelector('.ccl-q-stem');
    if(stem){ stem.setAttribute('tabindex', '-1'); try{ stem.focus({ preventScroll: true }); }catch(e){ stem.focus(); } }
    var top = app.querySelector('.ccl-ex-run');
    if(top && top.getBoundingClientRect().top < 0) top.scrollIntoView();
  }
  function capture(q, box, res){
    var body = box.querySelector('.ccl-q-body');
    if(q.type === 'predict') return q.variables.map(function(v, k){ var b = body.querySelector('tr[data-k="' + k + '"] button[aria-checked="true"]'); return b ? b.getAttribute('data-v') : null; });
    if(q.type === 'order' || q.type === 'numeric' || q.type === 'expr' || q.type === 'setup' || q.type === 'specific') return res.pick;
    var picked = [].map.call(body.querySelectorAll('.ccl-opt[aria-checked="true"]'), function(b){ return +b.getAttribute('data-i'); });
    return q.type === 'multi' ? picked : (picked.length ? picked[0] : null);
  }
  function lockedIn(q, box, res){
    run.res[q.id] = { correct: res.correct, score: res.score, pick: capture(q, box, res) };
    if(CLS) CLS.answer(q, res);
    box.querySelectorAll('.ccl-q-body button').forEach(function(b){ b.disabled = true; });
    var fb = box.querySelector('.ccl-q-feedback'); if(fb) fb.innerHTML = '<p class="ccl-small">Answer locked in.</p>';
    status();
    var nb = app.querySelector('.ccl-ex-next'); try{ nb.focus({ preventScroll: true }); }catch(e){ nb.focus(); }
  }
  function nextUnanswered(){
    var n = run.qs.length;
    if(answered() === n) return askFinish();
    for(var s = 1; s <= n; s++){ var j = (run.i + s) % n; if(!run.res[run.qs[j].id]){ go(j); return; } }
  }
  function askFinish(){
    var left = run.qs.length - answered(), box = app.querySelector('.ccl-ex-confirm');
    box.querySelector('p').textContent = (left ? plural(left, 'question') + ' not answered yet. Unanswered questions count as wrong. ' : 'All ' + run.qs.length + ' answered. ') + 'Finish and see your results?';
    if(window.LevlFlags) window.LevlFlags.examList(box.querySelector('.cx-flaglist'), 'collegecalculus', run.qs, function(i){ box.hidden = true; go(i); });
    box.hidden = false;
    box.querySelector('.ccl-ex-yes').focus();
  }
  /* ------------------------------------------------------ results */

  function finish(){
    if(!run || run.done) return;
    run.done = true;
    clearInterval(run.tick);
    window.removeEventListener('beforeunload', guard);
    var rows = run.rows;
    // Recorded now, at the end (A&P decision 42); unanswered counts as a miss.
    rows.forEach(function(x){ if(!x.q.own && !(CLS && CLS.keep(x))) Core.record(x.q.id, !!x.r.correct, { skipped: !!x.r.skipped, topic: x.q.topic, unit: x.q.unit, practice: x.q.practice, level: x.q.level, diff: x.q.diff, src: 'q' }); });
    var right = rows.filter(function(x){ return x.r.correct; }).length, total = rows.length;
    if(window.StudyHubAccount && window.StudyHubAccount.promptToSave && total >= 10){
      setTimeout(function(){ window.StudyHubAccount.promptToSave('Exam finished \u2014 ' + right + '/' + total, { kind: 'exam', score: right, total: total, missed: total - right }); }, 2600);
    }
    var hist = prefs().examHistory || [];
    hist.push({ ts: Date.now(), kind: run.meta.kind, label: run.label, unit: run.meta.unit || null, form: null, mcq: { c: right, n: total }, frq: null, partial: !!run.meta.partial });
    setPref('examHistory', hist.slice(-30));
    if(window.LevlAnalytics && window.LevlAnalytics.examEnd) window.LevlAnalytics.examEnd();
    Core.event('collegecalculus-exam-finish', { kind: run.meta.kind, correct: right, total: total, partial: !!run.meta.partial });
    var stage = app.querySelector('.ccl-ex-stage') || app;
    stage.insertAdjacentHTML('afterbegin', '<p class="ccl-small">Marking your exam and loading the explanations…</p>');
    Promise.all(rows.map(function(x){ return Core.loadWhy(BASE, x.q); })).then(function(){ results(rows, right); }, function(){ results(rows, right); });
  }
  function tally(rows, keyFn){
    var out = {}, order = [];
    rows.forEach(function(x){ var k = keyFn(x.q); if(!k) return; if(!out[k]){ out[k] = { n: 0, c: 0 }; order.push(k); } out[k].n++; if(x.r.correct) out[k].c++; });
    return order.map(function(k){ return { key: k, n: out[k].n, c: out[k].c }; });
  }
  function results(rows, right){
    if(CLS && CLS.done(rows)) return;
    var total = rows.length, missedN = total - right;
    var byUnit = tally(rows, function(q){ return q.unit; }).sort(function(a, c){ return ((UNIT[a.key] || {}).n || 0) - ((UNIT[c.key] || {}).n || 0); });
    var byTopic = tally(rows, function(q){ return q.topic; }).sort(function(a, c){ return a.c / a.n - c.c / c.n; });
    var byPractice = tally(rows, function(q){ return String(q.practice || '').split('.')[0]; }).sort(function(a, c){ return a.key - c.key; });
    var byType = tally(rows, function(q){ return Pick.isProblem(q) ? 'Problems' : 'Ideas and terms'; });
    var skipped = rows.filter(function(x){ return x.r.skipped; }).length, wrongN = missedN - skipped;
    function lessonHref(t){ return BASE + 'lessons/' + t + '.html'; }
    /* Score card v3 (docs/score-card.md): one LevlStudy.end card for every exam kind. */
    var kind = KINDS.filter(function(k){ return k.id === run.meta.kind; })[0].title;
    view('results');
    app.innerHTML = '<div class="ccl-ex-results">' + LevlStudy.end({
      kind: kind, right: right, total: total, skipped: skipped, unit: 'correct',
      sub: run.label !== kind ? esc(run.label) : '', chips: run.timeUp1 ? ['Time ran out'] : [],
      timed: run.usedAll ? { used: mmss(run.usedAll), limit: run.limAll ? mmss(run.limAll) : '', pace: total && run.usedMcq ? mmss(run.usedMcq / total) : '' } : null,
      missed: rows.filter(function(x){ return !x.r.correct; }).map(function(x){ return LevlStudy.miss(x.q, x.r.pick, x.q.topic ? lessonHref(x.q.topic) : ''); }),
      missedTitle: skipped && wrongN ? 'You missed ' + wrongN + ' and left ' + skipped + ' unanswered' : skipped ? 'You left ' + skipped + ' unanswered' : '',
      step: missedN ? { href: BASE + 'practice.html?mode=missed', label: 'Practice your misses' } : { act: 'again', label: 'Another exam' },
      also: missedN ? [{ act: 'again', label: 'Another exam' }] : [],
      nextTitle: 'Topics',
      next: byTopic.length ? LevlStudy.topics(byTopic.map(function(x){ var t = TOPIC[x.key], m = Core.topicMastery ? Core.topicMastery(x.key) : null;
        return { name: t ? t.title : x.key, href: lessonHref(x.key), c: x.c, n: x.n, mastery: m ? m.value || 0 : null, links: [{ label: 'Lesson', href: lessonHref(x.key) }, { label: 'Notes', href: BASE + 'notes/' + x.key + '.html' }] }; })) : '',
      more: (missedN ? '<p>' + plural(missedN, 'missed question') + ' went to your <a href="' + BASE + 'practice.html?m=rev">review queue</a>.</p>' : '<p>Every question right.</p>') +
        LevlStudy.bars('By chapter', byUnit.map(function(x){ return { label: unitName(x.key), c: x.c, n: x.n }; })) +
        LevlStudy.bars('By kind of question', byType.map(function(x){ return { label: x.key, c: x.c, n: x.n }; })) +
        LevlStudy.bars('By skill', byPractice.map(function(x){ return { label: PRACTICE[x.key] ? PRACTICE[x.key].name : x.key, c: x.c, n: x.n }; })),
      kept: '<h2 class="cx-endp-h">Review every question</h2>' +
        '<div class="ccl-ex-filter" role="group" aria-label="Show"><button type="button" class="ccl-pr-chip-b" aria-pressed="true" data-f="all">All ' + total + '</button><button type="button" class="ccl-pr-chip-b" aria-pressed="false" data-f="miss"' + (missedN ? '' : ' disabled') + '>Missed ' + missedN + '</button></div>' +
        '<ol class="ccl-ex-review">' + rows.map(function(x, i){ return reviewItem(x.q, x.r, i + 1); }).join('') + '</ol>' +
        (window.LevlPremium && window.LevlPremium.card ? window.LevlPremium.card('collegecalculus', 'summary') : '') +
        '<div class="ccl-pr-actions"><button type="button" class="btn-outline" data-act="again">Another exam</button></div>'
    }) + '</div>';
    LevlStudy.wire(app, { again: renderSetup });
    app.querySelectorAll('[data-f]').forEach(function(x){
      x.addEventListener('click', function(){
        var miss = x.getAttribute('data-f') === 'miss';
        app.querySelectorAll('[data-f]').forEach(function(y){ y.setAttribute('aria-pressed', y === x ? 'true' : 'false'); });
        app.querySelectorAll('.ccl-ex-ritem').forEach(function(li){ li.hidden = miss && li.classList.contains('is-ok'); });
      });
    });
  }

  /* One question in the review, options in authored order, each with its
     own explanation; explanations never name a position. */
  function reviewItem(q, r, n){
    var cls = r.correct ? 'is-ok' : (r.score > 0 ? 'is-part' : 'is-no');
    var verdict = r.skipped ? 'Not answered' : r.correct ? 'Correct' : r.score > 0 ? 'Partly right' : 'Missed';
    var why = q.why || {}, opts = why.options || [], body = '';
    function tag(t, c){ return '<span class="ccl-ex-tag ' + c + '">' + t + '</span>'; }
    if(q.type === 'specific'){
      body = '<p>' + (q.specific && q.specific.model ? '<b>A complete answer:</b> ' + html(q.specific.model) : '') + '</p>';
    } else if(q.type === 'order'){
      var mine = r.pick || [];
      body = '<div class="ccl-ex-orders">' + (mine.length ? '<div><p class="ccl-small">Your order</p><ol class="ccl-order">' + mine.map(function(i, k){ return '<li class="' + (i === k ? 'pos-ok' : 'pos-no') + '"><span class="ccl-ex-mark" aria-hidden="true">' + (i === k ? '✓' : '✗') + '</span><span class="ccl-order-text">' + html(q.options[i]) + '</span><span class="ccl-ex-sr">' + (i === k ? ' (right place)' : ' (wrong place)') + '</span></li>'; }).join('') + '</ol></div>' : '') +
        '<div><p class="ccl-small">Correct order</p><ol class="ccl-order">' + q.options.map(function(o){ return '<li><span class="ccl-order-text">' + html(o) + '</span></li>'; }).join('') + '</ol></div></div>';
    } else if(q.type === 'numeric'){
      body = '<p>You: <b>' + (r.pick ? esc(typeof r.pick === 'object' ? r.pick.value + ' ' + (r.pick.unit || '') : r.pick) : 'no answer') + '</b> · Answer: <b>' + esc(Q.formatKey(q.numeric || {})) + '</b></p>';
    } else if(q.type === 'expr'){
      var EX = q.expr || {};
      body = '<p>You: <b>' + (r.pick ? esc(r.pick) : 'no answer') + '</b> · Answer: <b>' + (EX.lhsHtml ? EX.lhsHtml + ' ' : '') + (EX.answerHtml || esc(EX.answer)) + '</b></p>';
    } else if(q.type === 'setup'){
      var S = q.setup || {}, pk = r.pick && typeof r.pick === 'object' ? r.pick.expr : r.pick;
      body = '<p>You: <b>' + (pk ? esc(pk) : 'no answer') + '</b> · Setup: <b>' + (S.answerHtml || esc(S.answer)) + '</b>' + (S.then ? ' = <b>' + esc(Q.formatKey(S.then)) + '</b>' : '') + '</p>';
    } else {
      var key = [].concat(q.correct), picks = r.pick == null ? [] : [].concat(r.pick);
      body = '<ul class="ccl-ex-opts">' + (q.options || []).map(function(o, i){
        var isKey = key.indexOf(i) > -1, isPick = picks.indexOf(i) > -1;
        return '<li class="' + (isKey ? 'is-right' : isPick ? 'is-wrong' : '') + '"><span class="ccl-ex-otext">' + html(o) + '</span>' + (isPick ? tag('Your answer', isKey ? 'ok' : 'no') : '') + (isKey ? tag(q.type === 'multi' ? 'Correct' : 'Correct answer', 'key') : '') + (opts[i] ? '<span class="ccl-opt-why">' + html(opts[i]) + '</span>' : '') + '</li>';
      }).join('') + '</ul>';
    }
    var t = TOPIC[q.topic];
    return '<li class="ccl-q ccl-ex-ritem ' + cls + '"><p class="ccl-ex-verdict"><span class="ccl-ex-vtag">' + verdict + (r.score > 0 && !r.correct ? ' (' + Math.round(r.score * 100) + '%)' : '') + '</span><span class="ccl-small">' + esc(t ? t.title : '') + (PRACTICE[String(q.practice || '').split('.')[0]] ? ' · ' + esc(PRACTICE[String(q.practice || '').split('.')[0]].name) : '') + '</span></p>' +
      (q.stim ? '<details class="ccl-ex-stimd"><summary>Show the ' + ({ quantitative: 'data', visual: 'figure', pedigree: 'pedigree' }[q.stim.kind] || 'case') + ': ' + (q.stim.title || '') + '</summary>' + Q.stimulusPanel(q.stimulus, q.stim) + '</details>' : '') +
      '<p class="ccl-q-stem"><span class="ccl-q-n">' + n + '.</span> ' + html(q.q) + '</p>' + body + (why.correct ? '<p class="ccl-ex-why"><b>Why:</b> ' + html(why.correct) + '</p>' : '') +
      '<p class="ccl-ex-links"><a href="' + BASE + 'lessons/' + q.topic + '.html">Lesson</a> <span aria-hidden="true">&middot;</span> <a href="' + BASE + 'notes/' + q.topic + '.html">Notes</a>' + (window.LevlReport ? ' ' + window.LevlReport.button('collegecalculus', q.id) : '') + '</p></li>';
  }

  /* ?la=: a teacher's assignment, run by assets/class/class-run.js (docs/teacher-classes.md). Without la= none of this runs. */
  var LA = /[?&]la=/.test(location.search), CLS = null;
  function classBoot(){
    var s = document.createElement('script'); s.src = '/assets/class/class-run.js'; s.onerror = renderSetup;
    s.onload = function(){ window.LevlClassRun.exam({ app: app, cur: CUR, core: Core, base: BASE, view: view, cfg: cfg, units: builtUnits, begin: begin, set: function(c){ CLS = c; }, fallback: renderSetup }); };
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------ boot */

  /* Come back to an unfinished exam: docs/exam-resume.md. */
  var SV = null;
  function saver(){
    return new Promise(function(res){
      var s = document.createElement('script');
      s.src = '/assets/course/exam-save.js';
      s.onload = function(){ try{ SV = window.LevlExamSave({ ck: 'collegecalculus', px: 'ccl', app: app, core: Core, base: BASE, run: function(){ return run; }, off: function(){ return !!CLS; },
        bank: function(){ return bank; }, own: null, kit: function(){ return null; },
        start: function(qs, fs, s){ startExam(qs, s.label, s.meta, s.k); }, s2: function(){}, go: go, goF: function(){}, score: function(){}, setup: renderSetup }); }catch(e){} res(); };
      s.onerror = function(){ res(); };
      document.head.appendChild(s);
    });
  }

  /* ?go=1 from the Practice panel (docs/course-redesign-r4.md decision 5): start the exam the settings describe. */
  function goNow(p){
    if(p.get('go') !== '1') return;
    try{ history.replaceState(null, '', location.pathname); }catch(e){}
    var b = app.querySelector('.cx-start [type="submit"]');
    if(b && !b.disabled) b.click();
  }
  function pickNum(v, list, d){ return list.indexOf(+v) > -1 ? +v : d; }
  function readSetup(p){
    var us = builtUnits(), old = prefs().examSetup || {}, has = function(id){ return us.some(function(u){ return u.id === id; }); };
    if(KINDS.some(function(k){ return k.id === old.kind; })) cfg.kind = old.kind;
    cfg.unit = has(old.unit) ? old.unit : us[0].id;
    cfg.len = pickNum(old.len, [20, 25], 20); cfg.midLen = pickNum(old.midLen, [30, 40], 40);
    var lo = us[0].n, hi = us[us.length - 1].n, clamp = function(v, d){ v = +v; return v >= lo && v <= hi ? v : d; };
    cfg.from = clamp(old.from, lo); cfg.to = Math.max(cfg.from, clamp(old.to, Math.min(hi, lo + 3)));
    if(TIMINGS.some(function(t){ return t.id === prefs().examTiming; })) cfg.timing = prefs().examTiming;
    // The address wins over what was remembered.
    var ch = p.get('chapter') || p.get('unit');
    if(has(ch)){ cfg.unit = ch; cfg.kind = 'unit'; }
    if(URL_KIND[p.get('kind')]) cfg.kind = URL_KIND[p.get('kind')];
    if(p.get('from')) cfg.from = clamp(p.get('from'), cfg.from);
    if(p.get('to')) cfg.to = Math.max(cfg.from, clamp(p.get('to'), cfg.to));
    if(cfg.kind === 'midterm') cfg.midLen = pickNum(p.get('len'), [30, 40], cfg.midLen); else cfg.len = pickNum(p.get('len'), [20, 25], cfg.len);
    if(TIMINGS.some(function(t){ return t.id === p.get('timing'); })) cfg.timing = p.get('timing');
  }

  function boot(){
    if(!Q || !Core || !Pick){ app.innerHTML = '<p>Exams could not start. Reload the page to try again.</p>'; return; }
    app.innerHTML = '<p class="ccl-small">Loading the question bank…</p>';
    Promise.all([Core.loadIndex(BASE), LA ? null : saver()]).then(function(r){
      bank = r[0].filter(function(q){ return TOPIC[q.topic] && TOPIC[q.topic].built; });
      if(!bank.length){ app.innerHTML = '<p>No exam questions are published yet. Meanwhile, read the <a href="' + BASE + 'learn.html">free notes</a>.</p>'; return; }
      var p = new URLSearchParams(location.search);
      readSetup(p);
      if(LA) classBoot(); else { renderSetup(); goNow(p); }
    }).catch(function(){ app.innerHTML = '<p>The question bank did not load. Check your connection and reload.</p>'; });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
