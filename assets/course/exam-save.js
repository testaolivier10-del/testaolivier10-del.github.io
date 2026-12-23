/* Come back to an unfinished exam (docs/exam-resume.md): the eleven AP® exam pages and Anatomy & Physiology.
   (Organic Chemistry and NREMT save their own.) Each page loads this file before its setup shows and gives it a few
   functions; if it does not load, the page works as it did before.

   The exam in progress is kept in this browser under <course>_exam_run_v1: question ids, answers, typed free
   responses, the part it is in and the clock. The clock stops while the student is away, as with Pause. Finishing or
   discarding removes it. A teacher's assignment is never kept here (assets/class/class-run.js has its own rules).

   o: ck       course key, such as 'aphug'
      px       class prefix, such as 'hug'
      app      the page's #app
      core     the course core (event, freeExam)
      run()    the running exam, or null
      off()    true for a teacher's assignment
      base, bank(), own()   where questions load from: the page's base, its index, its fixed exams' own questions
      kit()    the free-response kit, or null
      start(qs, fs, saved)  starts the exam at its first question, the way Start does
      s1(part), s2(part)    start a part of Section I or II (s1 only where Section I has parts)
      go(i), goF(i)         show a question
      score()  the self scoring step, from the typed answers
      setup()  draw the setup again */
(function(){
  var COPY = ['i', 'fi', 'startedAt', 'timeUp1', 'timeUp2', 'used1', 'answers'];
  var CLOCK = ['limit', 'left', 'used', 'usedAll', 'usedMcq', 'limAll', 'warned'];
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clock(ms){ var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; s = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function pick(from, keys, to){ keys.forEach(function(k){ if(from[k] !== undefined) to[k] = from[k]; }); return to; }

  window.LevlExamSave = function(o){
    var KEY = o.ck + '_exam_run_v1', app = o.app, busy = false, kept = false, soon = null;
    function all(sel){ return [].slice.call(app.querySelectorAll(sel)); }
    function read(){ try{ var r = JSON.parse(localStorage.getItem(KEY) || 'null'); return r && r.v === 1 && r.qs && r.fs && r.qs.length + r.fs.length ? r : null; }catch(e){ return null; } }
    function drop(){ kept = false; try{ localStorage.removeItem(KEY); }catch(e){} }

    function questions(run){ return run.mcqParts ? run.mcqParts.reduce(function(l, p){ return l.concat(p.qs); }, []) : run.qs || []; }
    function snapshot(run){
      var s = { v: 1, at: Date.now(), label: run.label, meta: run.meta, k: run.k, section: run.section === undefined ? 1 : run.section, pi: run.pi || 0, fpi: run.fpi,
        qs: questions(run).map(function(q){ return q.id; }), own: questions(run).filter(function(q){ return q.own; }).map(function(q){ return q.id; }), fs: (run.frqs || []).map(function(f){ return f.id; }),
        res: run.res, rows: run.rows ? run.rows.map(function(x){ return [x.q.id, x.r]; }) : null };
      pick(run, COPY, s); pick(run, CLOCK, s);
      // Free responses being typed, by question and part.
      if(app.getAttribute('data-view') === 'run2') s.typed = all('.' + o.px + '-ex-fq').map(function(box){ var a = {}; [].forEach.call(box.querySelectorAll('.' + o.px + '-fq-answer'), function(t){ a[t.getAttribute('data-part')] = t.value; }); return a; });
      if(app.getAttribute('data-view') === 'score') s.checks = all('.' + o.px + '-ex-score input[type="checkbox"]').map(function(c){ return c.checked ? 1 : 0; });
      return s;
    }
    function save(){
      clearTimeout(soon); soon = null;
      var run = o.run();
      if(busy || !run || o.off()) return;
      if(run.done){ drop(); return; }
      // With Premium, an exam left before its first answer is not worth asking about.
      var fe = o.core.freeExam ? o.core.freeExam() : null;
      if(!Object.keys(run.res).length && (run.section === undefined || run.section === 1) && (!fe || fe.unlimited || run.meta.kind === 'mixed')) return;
      try{ localStorage.setItem(KEY, JSON.stringify(snapshot(run))); kept = true; }catch(e){ kept = false; }
    }
    function later(){ if(!soon) soon = setTimeout(save, 60); }
    ['click', 'input', 'change'].forEach(function(t){ app.addEventListener(t, later); });
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'hidden') save(); });
    setInterval(save, 5000);

    function saved(){ var run = o.run(); if(run && run.done) drop(); return read(); }

    /* A question answered before the student left: their choice, and nothing left to change. */
    function lock(q, box, pick){
      var body = box.querySelector('.' + o.px + '-q-body'), fb = box.querySelector('.' + o.px + '-q-feedback'), shown = false;
      if(!body) return;
      var opts = [].slice.call(body.querySelectorAll('.' + o.px + '-opt'));
      if(opts.length && (pick == null || typeof pick === 'number' || Array.isArray(pick))){
        var picks = pick == null ? [] : [].concat(pick);
        opts.forEach(function(b){ b.setAttribute('aria-checked', picks.indexOf(+b.getAttribute('data-i')) > -1 ? 'true' : 'false'); });
        shown = true;
      } else if(q.type === 'predict' && Array.isArray(pick)){
        pick.forEach(function(v, k){ [].forEach.call(body.querySelectorAll('tr[data-k="' + k + '"] button[data-v]'), function(b){
          b.setAttribute(b.hasAttribute('aria-pressed') ? 'aria-pressed' : 'aria-checked', b.getAttribute('data-v') === v ? 'true' : 'false'); }); });
        shown = true;
      } else if(q.type === 'numeric' && pick != null){
        var inp = body.querySelectorAll('input'), v = typeof pick === 'object' ? pick.value : pick;
        if(inp[0] && v != null){ inp[0].value = v; if(inp[1] && pick.unit) inp[1].value = pick.unit; shown = true; }
      }
      [].forEach.call(body.querySelectorAll('button,input,select,textarea'), function(b){ b.disabled = true; });
      if(!shown) body.inert = true;
      if(fb) fb.innerHTML = '<p class="' + o.px + '-small">Answer locked in.' + (shown ? '' : ' You will see it in the review at the end.') + '</p>';
    }

    /* The same questions again, as beginForm and begin load them; one that has left the bank since is left out. */
    function load(s){
      var O = s.meta && s.meta.form && o.own ? o.own() : null, own = {}, at = {}, got = {};
      if(O) O.items.forEach(function(q){ own[q.id] = q; });
      o.bank().forEach(function(q){ at[q.id] = q; });
      var stubs = s.qs.filter(function(id){ return !own[id] && at[id]; }).map(function(id){ return at[id]; });
      return Promise.all([stubs.length ? o.core.loadQuestions(o.base, stubs) : [], Promise.all(s.fs.map(function(id){ return o.kit().load(o.base, id); }))]).then(function(r){
        r[0].forEach(function(q){ got[q.id] = q; });
        return [s.qs.map(function(id){
          if(got[id] || !own[id]) return got[id];
          var q = JSON.parse(JSON.stringify(own[id])); q.own = (s.own || []).indexOf(id) > -1;
          if(q.stimulus && O.stimuli[q.stimulus]) q.stim = O.stimuli[q.stimulus];
          return q;
        }).filter(Boolean), r[1].filter(Boolean)];
      });
    }

    function resume(){
      var s = saved();
      if(!s || busy) return;
      busy = true;
      var b = app.querySelector('[data-act="ex-resume"]'); if(b){ b.disabled = true; b.textContent = 'Loading your exam…'; }
      return load(s).then(function(r){
        var qs = r[0], fs = r[1], by = {};
        if(s.fs.length !== fs.length || (s.qs.length && !qs.length)) throw new Error('missing questions');
        qs.forEach(function(q){ by[q.id] = q; });
        o.start(qs, fs, s);
        var run = o.run();
        run.res = {}; Object.keys(s.res || {}).forEach(function(id){ if(by[id]) run.res[id] = s.res[id]; });
        if(s.rows) run.rows = s.rows.filter(function(x){ return by[x[0]]; }).map(function(x){ return { q: by[x[0]], r: x[1] }; });
        pick(s, ['startedAt', 'timeUp1', 'timeUp2', 'used1'], run);
        pick(s, ['usedAll', 'usedMcq', 'limAll'], run);
        if(s.answers) run.answers = s.answers;
        function setClock(){ pick(s, CLOCK, run); run.last = Date.now(); var el = app.querySelector('.' + o.px + '-ex-time'); if(el) el.textContent = clock(s.limit ? s.left : s.used); }
        function fill(list){ (list || []).forEach(function(a, i){ all('.' + o.px + '-ex-fq[data-i="' + i + '"] .' + o.px + '-fq-answer').forEach(function(t){ var v = a[t.getAttribute('data-part')]; if(v){ t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); } }); }); }
        if(s.section === 1){
          if(s.pi && o.s1) o.s1(s.pi);
          setClock();
          // Drawn once without the answers by start(); drawn again with them.
          run.els = {}; app.querySelector('.' + o.px + '-ex-stage').innerHTML = '';
          o.go(Math.min(s.i || 0, run.qs.length - 1));
        } else if(s.section === 0){
          if(s.fpi !== undefined) o.s2(s.fpi + 1);
          else if(o.s1 && s.pi < run.mcqParts.length - 1) o.s1(s.pi + 1);
          else o.s2(0);
        } else if(s.section === 2){
          run.section = 2; o.s2(s.fpi || 0);
          if(s.fi !== undefined){ setClock(); fill(s.typed); o.goF(s.fi); }
        } else {
          if(!run.mcqParts){ run.section = 2; o.s2(0); fill(s.answers); }
          else run.section = 2.5;
          setClock(); o.score();
          var boxes = all('.' + o.px + '-ex-score input[type="checkbox"]');
          (s.checks || []).forEach(function(c, i){ if(c && boxes[i]) boxes[i].checked = true; });
          if(boxes[0]) boxes[0].dispatchEvent(new Event('change', { bubbles: true }));
        }
        busy = false; save();
        o.core.event('exam-resume', { course: o.ck, kind: s.meta && s.meta.kind || 'exam', at: Object.keys(run.res).length, of: s.qs.length, hours: Math.round((Date.now() - s.at) / 360000) / 10 });
      }).catch(function(){
        busy = false;
        if(b && app.contains(b)){ b.disabled = false; b.textContent = 'Resume exam'; }
        var n = app.querySelector('.cx-resume-msg'); if(n) n.textContent = 'Your exam did not load. Check your connection and try again.';
      });
    }

    /* The card above the setup, and Start held back while an exam is open. exams.html?resume=1 (the course home and
       Practice cards, assets/open-work.js) goes straight back in. */
    var asked = new URLSearchParams(location.search).get('resume') === '1';
    function card(){
      var s = saved(), form = app.querySelector('form');
      if(!s || !form) return;
      if(asked){ asked = false; setTimeout(resume, 0); }
      var n = Object.keys(s.res || {}).length, typing = s.section > 1 || (s.section === 0 && s.fpi !== undefined);
      var clocked = s.limit && s.section !== 0 && s.section < 2.5 && !(s.section === 2 && s.fi === undefined);
      form.insertAdjacentHTML('beforebegin', '<div class="cx-notice cx-resume" role="region" aria-label="Exam in progress"><p><b>' + esc(s.label) + '</b> is still open.<br><span class="' + o.px + '-small">' +
        (s.section > 2 ? 'Ready for you to score your free responses.' : typing ? 'You are in the free-response section.' : n + ' of ' + s.qs.length + ' answered.') +
        (clocked ? ' ' + clock(s.left) + ' left. The clock stopped while you were away.' : '') + '</span></p>' +
        '<div class="cx-resume-acts"><button type="button" class="btn-press" data-act="ex-resume">Resume exam</button><button type="button" class="btn-outline" data-act="ex-discard">Discard</button></div><p class="cx-resume-msg ' + o.px + '-small" role="status"></p></div>');
      app.querySelector('[data-act="ex-resume"]').addEventListener('click', resume);
      app.querySelector('[data-act="ex-discard"]').addEventListener('click', function(){
        var fe = o.core.freeExam ? o.core.freeExam() : null;
        if(!window.confirm('Discard this exam? Your answers in it will be gone.' + (fe && !fe.unlimited && !fe.available && !(s.meta && s.meta.kind === 'mixed') ? ' It was your free exam, so starting another needs Premium.' : ''))) return;
        drop(); o.setup();
      });
      var why = app.querySelector('.cx-start .cx-sum small');
      if(why) why.insertAdjacentHTML('beforebegin', '<small class="cx-resume-why">Finish or discard the exam in progress to start another.</small>');
    }

    /* Tapping away in the middle of an exam asks first (owner 2026-12-23). */
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[href]'), run = o.run();
      if(!a || app.contains(a) || a.target === '_blank' || /^#/.test(a.getAttribute('href')) || e.ctrlKey || e.metaKey) return;
      if(!run || run.done || o.off() || !/^(run2?|score)$/.test(app.getAttribute('data-view'))) return;
      save();
      if(!window.confirm(kept ? 'Leave this exam? It is saved and the clock stops. Resume it from Exams, Practice or the course home.' : 'Leave this exam? You have not answered anything yet.')){ e.preventDefault(); e.stopPropagation(); }
    }, true);

    return { saved: saved, card: card, lock: lock, kept: function(){ return kept; } };
  };
})();
