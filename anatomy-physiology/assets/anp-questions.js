/* A&P question engine: renders and grades every question type in the course
   (docs/anp-phase1-architecture.md, "Questions"), wherever a question appears —
   a lesson's checks, practice, review, exams.

     AnpQuestions.render(q, host, opts) -> controller
       opts.n            the number shown before the stem
       opts.record       false to skip AnpCore.record (prerequisite checks)
       opts.onAnswer(result)   result = { correct, score (0..1), q }
       opts.reveal       true to show every option's explanation after answering
                         (default true)
       opts.exam         true: grade silently, no feedback (exam mode)

   Options are shuffled for display every time a question is drawn, so an
   explanation must never say "option B" (the content check enforces it); the
   explanation shown under each option is its own why.options entry, carried
   with the option through the shuffle. */
(function(){
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // Author content may carry inline markup (<i>, <sub>); it is our own data.
  function html(s){ return String(s == null ? '' : s); }
  /* Covered labels, and the pinned label an identification question asks
     about (a highlighted box with an arrow). Shared with the exams page. */
  function figMarks(fig){
    var at = function(b){ return 'left:' + b[0] + '%;top:' + b[1] + '%;width:' + b[2] + '%;height:' + b[3] + '%'; };
    return (fig.covers || []).map(function(b){ return '<span class="anp-cover" aria-hidden="true" style="' + at(b) + '"></span>'; }).join('') +
      // A label printed with a typo, with the right spelling drawn over it.
      (fig.fixes || '') +   // generator-built SVG (scripts/lib/anp-build.mjs fixSvg)
      (fig.pin ? '<span class="anp-pin" role="img" aria-label="The label in question" style="' + at([fig.pin[0] + fig.pin[2] / 2, fig.pin[1] + fig.pin[3] / 2, fig.pin[2], fig.pin[3]]) + '"><span aria-hidden="true">?</span></span>' : '');
  }
  /* The picture at full size over the page, opened at the pin. Escape, Close
     or a click closes it; the browser's dialog returns the focus. */
  var ZOOM = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>';
  function enlarge(fig, q){
    var d = document.createElement('dialog');
    if(!d.showModal) return;
    d.className = 'anp-big';
    d.setAttribute('aria-label', 'Enlarged picture');
    d.innerHTML = '<p class="anp-big-bar"><span>' + html(q.q) + '</span><button type="button">Close</button></p><div class="anp-big-view" tabindex="0"></div>';
    var view = d.lastChild, c = fig.cloneNode(true);
    var img = c.querySelector('img'); img.loading = 'eager';
    [].forEach.call(c.querySelectorAll('source'), function(x){ x.sizes = '1100px'; });
    view.appendChild(c);
    document.body.appendChild(d);
    d.addEventListener('click', function(){ d.close(); });
    d.addEventListener('close', function(){ d.remove(); });
    d.showModal();
    // Fit the screen, but never under 620 px wide: past that it scrolls.
    var k = Math.max(Math.min(view.clientWidth / q.fig.w, view.clientHeight / q.fig.h), Math.min(1, 620 / q.fig.w));
    c.style.width = Math.round(q.fig.w * k) + 'px';
    if(q.fig.pin){
      var p = q.fig.pin;
      view.scrollLeft = c.offsetWidth * (p[0] + p[2] / 2) / 100 - view.clientWidth / 2;
      view.scrollTop = c.offsetHeight * (p[1] + p[3] / 2) / 100 - view.clientHeight / 2;
    }
  }
  function report(q){ return window.LevlReport ? window.LevlReport.button('anp', q.id) : ''; }
  var DIR = [{ v: 'up', label: 'Increases' }, { v: 'down', label: 'Decreases' }, { v: 'none', label: 'No change' }];

  /* Options are one Tab stop; arrows, Home and End move, Enter/Space answers. */
  function arrowGroup(g){
    var L = [].slice.call(g.querySelectorAll('.anp-opt')), n = L.length;
    function to(j){ L.forEach(function(b, k){ b.tabIndex = k === j ? 0 : -1; }); }
    to(0);
    g.addEventListener('focusin', function(e){ var i = L.indexOf(e.target); if(i > -1) to(i); });
    g.addEventListener('keydown', function(e){
      var i = L.indexOf(document.activeElement), k = e.key;
      var j = i < 0 ? -1 : /Down|Right/.test(k) ? (i + 1) % n : /Up|Left/.test(k) ? (i + n - 1) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
      if(j > -1){ e.preventDefault(); L[j].focus(); }
    });
  }
  // The colour's meaning in words, for a screen reader.
  function markOpt(x, text){ x.insertAdjacentHTML('beforeend', '<span class="sr-only"> (' + text + ')</span>'); }

  // Practice, Review and Exams load the shared study styles (docs/course-shell.md).
  function studyPage(){ return !!document.querySelector('.cx-study'); }
  function render(q, host, opts){
    opts = opts || {};
    var reveal = opts.reveal !== false && !opts.exam;
    var done = false, busy = false, idk = false;   // idk: "I don't know" was tapped
    /* The explanation may not be loaded yet: the bank serves explanations
       from <chapter>-why.json after a question is answered (AnpCore.loadWhy,
       audit 2026-10). explain(cb) fetches it if needed, then marks the answer.
       An exam marks nothing until its review, so it never waits. */
    var getWhy = opts.why || (window.AnpCore && window.AnpCore.loadWhy ? function(x){ return window.AnpCore.loadWhy(window.ANP_BASE || '', x); } : null);
    function explain(cb){
      if(opts.exam || (q.why && q.why.correct) || !getWhy || !q.chapter) return cb();
      fb.innerHTML = '<p class="anp-small">Loading the explanation…</p>';
      getWhy(q).then(cb, cb);
    }
    // AVIF copies (scripts/build-figure-variants.py), JPG as fallback.
    function figPicture(f){
      var base = window.ANP_BASE || '';
      var img = '<img src="' + esc(base + f.src) + '" alt="' + esc(f.alt) + '" width="' + f.w + '" height="' + f.h + '" loading="lazy">';
      var m = /^figures\/([\w.-]+)\.jpg$/.exec(f.src);
      if(!m) return img;
      var set = [480, 800].filter(function(w){ return w < f.w; }).map(function(w){ return base + 'figures/avif/' + m[1] + '-' + w + '.avif ' + w + 'w'; });
      set.push(base + 'figures/avif/' + m[1] + '.avif ' + f.w + 'w');
      return '<picture><source type="image/avif" srcset="' + esc(set.join(', ')) + '" sizes="(max-width: 760px) 100vw, 720px">' + img + '</picture>';
    }
    var wrap = document.createElement('div');
    wrap.className = 'anp-q' + (studyPage() ? ' cx-q' : '') + (q.fig ? ' has-fig' + (q.fig.w / q.fig.h > 1.3 ? ' wide-fig' : '') : '');
    if(q.fig) host.classList.add('anp-q-host');   // the layout follows the card's own width (anp.css)
    wrap.setAttribute('data-qid', q.id);
    var stem = '<p class="anp-q-stem cx-q-stem">' + (opts.n ? '<span class="anp-q-n">' + opts.n + '.</span> ' : '') + html(q.q) + '</p>';
    var fig = q.fig ? '<div class="anp-q-fig anp-figimg" style="--w:' + q.fig.w + 'px;--r:' + (q.fig.w / q.fig.h).toFixed(4) + '">' + figPicture(q.fig) +
      figMarks(q.fig) + '</div><button type="button" class="anp-zoom" aria-label="Enlarge picture">' + ZOOM + '<span>Enlarge</span></button>' : '';
    var credit = q.fig && q.fig.credit ? '<p class="anp-credit anp-q-credit">' + esc(q.fig.credit) + '</p>' : '';
    wrap.innerHTML = stem + fig + '<div class="anp-q-body"></div><div class="anp-q-feedback cx-fb" aria-live="polite"></div><div class="anp-q-actions"></div>' + credit;
    if(q.fig){
      var zoom = function(){ enlarge(wrap.querySelector('.anp-q-fig'), q); };
      wrap.querySelector('.anp-q-fig').addEventListener('click', zoom);
      wrap.querySelector('.anp-zoom').addEventListener('click', zoom);
    }
    var body = wrap.querySelector('.anp-q-body');
    var fb = wrap.querySelector('.anp-q-feedback');
    var actions = wrap.querySelector('.anp-q-actions');
    host.appendChild(wrap);
    // Flag toggle on the study pages (assets/course/flags.js); opts.flag 'session' for an exam-only item.
    if(studyPage() && window.LevlFlags && opts.flag !== false) window.LevlFlags.attach(wrap, 'anp', q.id, opts.flag);

    function finish(correct, score, detailHtml, pick, part){
      if(idk){ correct = false; score = 0; pick = null; part = ''; }
      done = true;
      wrap.classList.add('is-answered');
      var result = { correct: correct, score: score, q: q, pick: pick };
      if(opts.record !== false && window.AnpCore) window.AnpCore.record(q.id, correct, { topic: q.topic, core: q.core, level: q.level, diff: q.diff, src: 'q' });
      if(opts.record !== false && typeof pick === 'number') try{ var pk = 'anp' + '_picks_v1', po = JSON.parse(localStorage.getItem(pk) || '{}'); po[q.id] = pick; localStorage.setItem(pk, JSON.stringify(po)); }catch(e){}
      if(!opts.exam){
        var verdict = idk ? 'Here is the answer.' : correct ? 'Correct.' : score > 0 && part ? part : score > 0 ? 'Partly right.' : 'Not quite.';
        // On the study pages, the shared feedback box (assets/course/study.css):
        // the verdict as its own line with an icon, then the explanation.
        fb.innerHTML = studyPage()
          ? '<p class="cx-fb-head"><span class="anp-verdict ' + (correct ? 'ok' : 'no') + '">' + verdict + '</span></p>' + (q.why && q.why.correct ? '<p class="cx-explain">' + html(q.why.correct) + '</p>' : '') + (detailHtml || '') +
            (!correct && opts.record !== false ? '<p class="anp-small">Added to your review queue.</p>' : '')
          : '<p><span class="anp-verdict ' + (correct ? 'ok' : 'no') + '">' + verdict + '</span> ' +
          (q.why && q.why.correct ? html(q.why.correct) : '') + '</p>' + (detailHtml || '') +
          (!correct && opts.record !== false ? '<p class="anp-small">Added to your review queue.</p>' : '');
        fb.classList.toggle('is-right', !!correct); fb.classList.toggle('is-wrong', !correct);
        if(window.LevlSound && window.LevlSound.answer) try{ window.LevlSound.answer(correct); }catch(e){}
      }
      actions.innerHTML = report(q);
      if(opts.onAnswer) opts.onAnswer(result);
      // Lets a lesson open its Continue button (anp-lesson.js).
      try{ wrap.dispatchEvent(new CustomEvent('anp:answered', { bubbles: true, detail: result })); }catch(e){}
    }

    var type = q.type;
    if(type === 'predict') predict(); else if(type === 'order') order(); else if(type === 'multi') multi(); else choice();
    if(studyPage() && !opts.exam && opts.record !== false && window.LevlStudy && LevlStudy.idk) LevlStudy.idk({ q: q, body: body, actions: actions, busy: function(){ return done || busy; }, done: function(){ return done; }, lock: function(){ busy = true; }, explain: explain, go: function(){ idk = true; }, end: function(){ finish(false, 0, '', null); } });
    // In an exam nothing is graded yet, so the button says what it does.
    if(opts.exam) actions.querySelectorAll('.anp-check').forEach(function(b){ b.textContent = 'Lock in answer'; });

    /* single, vignette, graph, image, missing, error: one right option. */
    function choice(){
      // A find-the-error item lists a pathway's steps in order, and the order
      // is part of what it tests, so it is never shuffled (audit 2026-10).
      // The author varies where the wrong step sits instead.
      var items = (q.options || []).map(function(o, i){ return { o: o, i: i }; });
      if(type !== 'error') items = shuffle(items);
      // One answer, so a radio group like NREMT's, not toggle buttons
      // (audit 2026-10): arrows move between options, Enter or Space answers.
      body.innerHTML = '<div class="anp-opt-btns cx-opts" role="radiogroup" aria-label="Answer options">' + items.map(function(it){
        return '<button type="button" class="anp-opt cx-opt" role="radio" aria-checked="false" data-i="' + it.i + '">' + html(it.o) + '</button>';
      }).join('') + '</div>';
      arrowGroup(body.querySelector('.anp-opt-btns'));
      // One answer: a tap selects (and can be changed), Check grades, like every
      // other question type (consistency pass 2026-11-07).
      actions.innerHTML = '<button type="button" class="btn-press sm anp-check" disabled>Check</button>';
      var check = actions.querySelector('.anp-check'), sel = -1;
      body.querySelectorAll('.anp-opt').forEach(function(b){
        b.addEventListener('click', function(){
          if(done || busy) return;
          sel = +b.getAttribute('data-i');
          body.querySelectorAll('.anp-opt').forEach(function(x){ x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
          check.disabled = false;
        });
      });
      check.addEventListener('click', function(){
        if(done || busy || sel < 0) return;
        busy = true;
        explain(function(){
          var pick = sel;
          var ok = pick === q.correct;
          body.querySelectorAll('.anp-opt').forEach(function(x){
            var i = +x.getAttribute('data-i');
            // aria-disabled: disabling would drop the keyboard focus.
            x.setAttribute('aria-disabled', 'true');
            if(i === pick) x.setAttribute('aria-checked', 'true');
            if(opts.exam) return;
            if(i === q.correct){ x.classList.add('is-right'); markOpt(x, i === pick ? 'your answer, correct' : 'correct answer'); }
            else if(i === pick){ x.classList.add('is-wrong'); markOpt(x, 'your answer, incorrect'); }
            if(reveal && q.why && q.why.options && q.why.options[i]) x.insertAdjacentHTML('beforeend', '<span class="anp-opt-why">' + html(q.why.options[i]) + '</span>');
          });
          finish(ok, ok ? 1 : 0, '', pick);
        });
      });
    }

    /* Select all that apply. Partial credit for the display; the record is
       right only when the whole set is right. */
    function multi(){
      var items = shuffle((q.options || []).map(function(o, i){ return { o: o, i: i }; }));
      body.innerHTML = '<p class="anp-small">Select all that apply.</p><div class="anp-opt-btns cx-opts" role="group" aria-label="Answer options">' + items.map(function(it){
        return '<button type="button" class="anp-opt cx-opt" role="checkbox" aria-checked="false" data-i="' + it.i + '">' + html(it.o) + '</button>';
      }).join('') + '</div>';
      arrowGroup(body.querySelector('.anp-opt-btns'));
      // Nothing picked is not an answer: Check waits for at least one pick.
      function syncCheck(){
        var c = actions.querySelector('.anp-check');
        if(c) c.disabled = !body.querySelector('.anp-opt[aria-checked="true"]');
      }
      body.querySelectorAll('.anp-opt').forEach(function(b){
        b.addEventListener('click', function(){ if(!done && !busy){ b.setAttribute('aria-checked', b.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); syncCheck(); } });
      });
      actions.innerHTML = '<button type="button" class="btn-press sm anp-check" disabled>Check</button>';
      actions.querySelector('.anp-check').addEventListener('click', function(){
        if(busy) return;
        busy = true;
        explain(function(){
        var key = [].concat(q.correct), right = 0, total = q.options.length, chosen = [];
        body.querySelectorAll('.anp-opt').forEach(function(x){
          var i = +x.getAttribute('data-i'), picked = x.getAttribute('aria-checked') === 'true', should = key.indexOf(i) > -1;
          x.setAttribute('aria-disabled', 'true');
          if(picked) chosen.push(i);
          if(picked === should) right++;
          if(opts.exam) return;
          if(should){ x.classList.add('is-right'); markOpt(x, picked ? 'selected, correct' : 'should have been selected'); }
          else if(picked){ x.classList.add('is-wrong'); markOpt(x, 'selected, incorrect'); }
          if(reveal && q.why && q.why.options && q.why.options[i]) x.insertAdjacentHTML('beforeend', '<span class="anp-opt-why">' + html(q.why.options[i]) + '</span>');
        });
        finish(right === total, right / total, '', chosen, right + ' of ' + total + ' options marked right.');
        var first = body.querySelector('.anp-opt');
        if(first && (!document.activeElement || document.activeElement === document.body)) first.focus();
        });
      });
    }

    /* Sequencing (the NREMT order format, with per-position feedback). Up and
       down buttons move a step, so it works by keyboard and on a phone. */
    function order(){
      var n = (q.options || []).length;
      var cur = shuffle(q.options.map(function(o, i){ return i; }));
      if(cur.every(function(v, k){ return v === k; }) && n > 1) cur.reverse();
      function paint(result){
        body.innerHTML = '<p class="anp-small">Put the steps in order.</p><ol class="anp-order">' + cur.map(function(i, k){
          var cls = result && !opts.exam ? (i === k ? 'pos-ok' : 'pos-no') : '';
          return '<li class="' + cls + '"><span class="anp-order-text">' + html(q.options[i]) + '</span>' +
            (result ? '' : '<button type="button" data-k="' + k + '" data-d="-1" aria-label="Move up"' + (k === 0 ? ' disabled' : '') + '>↑</button><button type="button" data-k="' + k + '" data-d="1" aria-label="Move down"' + (k === n - 1 ? ' disabled' : '') + '>↓</button>') + '</li>';
        }).join('') + '</ol>';
        if(result) return;
        body.querySelectorAll('button[data-k]').forEach(function(b){
          b.addEventListener('click', function(){
            if(busy) return;
            var k = +b.getAttribute('data-k'), dd = +b.getAttribute('data-d'), j = k + dd;
            var t = cur[k]; cur[k] = cur[j]; cur[j] = t;
            paint(false);
            var again = body.querySelector('button[data-k="' + j + '"][data-d="' + dd + '"]') || body.querySelector('button[data-k="' + j + '"]');
            if(again) again.focus();
          });
        });
      }
      paint(false);
      actions.innerHTML = '<button type="button" class="btn-press sm anp-check">Check order</button>';
      actions.querySelector('.anp-check').addEventListener('click', function(){
        if(busy) return;
        busy = true;
        explain(function(){
        var right = cur.filter(function(v, k){ return v === k; }).length;
        // Exam mode redraws without feedback and without the move buttons.
        paint(true);
        var detail = opts.exam ? '' : '<p><b>Correct order:</b></p><ol>' + q.options.map(function(o){ return '<li>' + html(o) + '</li>'; }).join('') + '</ol>';
        finish(right === n, right / n, detail, cur.slice(), right + ' of ' + n + ' in place.');
        });
      });
    }

    /* Predict the change: up, down or no change for each variable, marked one
       by one, with partial credit and a causal chain for each. */
    function predict(){
      var picks = {};
      body.innerHTML = '<table class="anp-predict"><thead><tr><th scope="col">Variable</th><th scope="col">Your prediction</th></tr></thead><tbody>' +
        q.variables.map(function(v, k){
          return '<tr data-k="' + k + '"><th scope="row">' + html(v.name) + '<div class="anp-var-why"></div></th><td><div class="anp-dir" role="group" aria-label="' + esc(v.name) + '">' +
            DIR.map(function(d){ return '<button type="button" aria-pressed="false" data-v="' + d.v + '">' + d.label + '</button>'; }).join('') + '</div></td></tr>';
        }).join('') + '</tbody></table>';
      body.querySelectorAll('.anp-dir').forEach(function(g, k){
        g.querySelectorAll('button').forEach(function(b){
          b.addEventListener('click', function(){
            if(done || busy) return;
            g.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', 'false'); });
            b.setAttribute('aria-pressed', 'true'); picks[k] = b.getAttribute('data-v');
          });
        });
      });
      actions.innerHTML = '<button type="button" class="btn-press sm anp-check">Check predictions</button>';
      actions.querySelector('.anp-check').addEventListener('click', function(){
        if(busy) return;
        busy = true;
        explain(function(){
        var right = 0;
        q.variables.forEach(function(v, k){
          var ok = picks[k] === v.answer;
          if(ok) right++;
          var row = body.querySelector('tr[data-k="' + k + '"]');
          row.querySelectorAll('button').forEach(function(b){ b.disabled = true; });
          if(opts.exam) return;
          row.classList.add(ok ? 'var-ok' : 'var-no');
          var dirLabel = v.answer === 'up' ? 'increases' : v.answer === 'down' ? 'decreases' : 'no change';
          row.querySelector('.anp-var-why').innerHTML = (ok ? '✓ ' : '✗ ') + '<b>' + dirLabel + '.</b> ' + html(v.why || '');
        });
        finish(right === q.variables.length, right / q.variables.length, '', Object.assign({}, picks), right + ' of ' + q.variables.length + ' right.');
        });
      });
    }

    return { el: wrap, done: function(){ return done; } };
  }

  /* Swap a page's static questions (readable without JavaScript) for live ones. */
  function hydrate(container, questions, opts){
    if(!container) return [];
    container.innerHTML = '';
    return questions.map(function(q, i){
      return render(q, container, Object.assign({ n: i + 1 }, opts || {}));
    });
  }

  window.AnpQuestions = { render: render, hydrate: hydrate, shuffle: shuffle, figMarks: figMarks };
})();
