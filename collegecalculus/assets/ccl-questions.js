/* Calculus question engine: renders and grades every item type
   wherever a question appears (lesson checks, practice, review, exams).
   Forked from the Environmental Science engine (docs/collegecalculus-spec.md decision 1); formats in
   docs/collegecalculus-architecture.md. `numeric` items take a number, a probability as a fraction, a decimal or a percent
   (CclGrade.numeric); `setup` items take the typed setup, graded by value (CclExpr.gradeSetup; an answer typed in
   its place is not graded, the student is asked for the work), then the answer in a second box; `specific` items
   are blanks filled from short lists, graded slot by slot (CclGrade.specific).

     CclQuestions.render(q, host, opts) -> { el, done() }
       opts.n         the number shown before the stem
       opts.record    false to skip CclCore.record (prerequisite checks)
       opts.onAnswer(result)  result = { correct, score (0..1), q, pick }
       opts.reveal    show every option's explanation after answering (default true)
       opts.exam      grade silently, no feedback
     CclQuestions.hydrate(container, items, opts) renders a list, placing one
       stimulus panel above each run of items that share a stimulus (a set),
       in authored order.
     CclQuestions.grade(q, response) is the pure grader the renderer uses
       (and the tests call): single -> option index; multi -> array of
       indices; numeric -> the typed string or { value, unit }; setup -> the
       typed expression, or { expr, value } with a value step; specific ->
       { slot: option index }; order -> authored indices in the order placed.

   Options are shuffled for display, so an explanation never names a letter
   or position (check-collegecalculus-content enforces it). An item marked "fixed" (a
   find-the-error list, options that are a scale) is never shuffled. */
(function(){
  // An authored slip may hold <i>, <b>, <em>, <strong>, <sub>, <sup> (genotypes, F2) and entities; a note can also
  // quote what the student typed, so everything is escaped first and only those bare tags are let back in.
  function rich(x){ return esc(x).replace(/&lt;(\/?(?:i|b|em|strong|sub|sup))&gt;/g, '<$1>').replace(/&amp;(#?\w+;)/g, '&$1'); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function html(s){ return String(s == null ? '' : s); }   // our own authored markup (<i>, <sub>)
  function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var uid = 0;

  function X(){ return window.CclExpr; }
  function A(){ return window.CclCas; }   // typed derivatives, integrals and other expressions
  function G(){ return window.CclGrade; }
  function T(){ return window.CclTex; }

  function formatKey(N){ return G() ? G().formatKey(N) : String(N.answer) + (N.unit ? ' ' + N.unit : ''); }
  function parseNumber(s){ var r = G() && G().readNumber(s); return r ? r.value : NaN; }

  function grade(q, resp){
    var t = q.type;
    if(t === 'numeric'){
      var gn = G().numeric(q.numeric || {}, resp);
      return { valid: gn.valid, correct: gn.correct, score: gn.score || 0, value: gn.value, notes: gn.notes || [], mistake: gn.mistake, parts: gn.parts, right: gn.right, total: gn.total };
    }
    if(t === 'expr'){
      if(!A()) return { valid: false, correct: false, score: 0, error: 'The expression checker did not load.' };
      return A().grade(q, resp);
    }
    if(t === 'setup'){
      if(!X()) return { valid: false, correct: false, score: 0, error: 'The expression checker did not load.' };
      // resp: the typed setup, or { expr, value } when the item has a second
      // step (setup.then): the answer with its unit, graded as numeric.
      var two = resp && typeof resp === 'object', T2 = q.setup && q.setup.then;
      var gs = X().gradeSetup(q, two ? resp.expr : resp), es = gs.correct ? 1 : gs.valueOk ? 0.5 : 0;
      if(!two || !T2) return { valid: gs.valid, correct: gs.correct, score: es, notes: gs.notes || [], error: gs.error, mistake: gs.mistake, tex: gs.tex };
      var gv = G().numeric(T2, resp.value);
      if(!gs.valid || !gv.valid) return { valid: false, correct: false, score: 0, error: !gs.valid ? gs.error : 'Type the answer too, such as 3/8 or 0.375.', notes: [] };
      return { valid: true, correct: gs.correct && gv.correct, score: (es + gv.score) / 2, notes: (gs.notes || []).concat(gv.notes || []), error: gs.error, mistake: gs.mistake || gv.mistake, tex: gs.tex,
        parts: { setup: gs.correct, value: gv.parts.value, unit: gv.parts.unit }, right: (gs.correct ? 1 : 0) + gv.right, total: 1 + gv.total };
    }
    if(t === 'specific'){
      var gp = G().specific(q.specific || {}, resp);
      var names = Object.keys(gp.slots || {}), rc = names.filter(function(n){ return gp.slots[n]; }).length;
      return { valid: gp.valid, correct: gp.correct, score: names.length ? rc / names.length : 0, notes: gp.notes || [], slots: gp.slots, right: rc, total: names.length };
    }
    if(t === 'multi'){
      var key = [].concat(q.correct), picks = [].concat(resp || []), n = q.options.length, right = 0;
      for(var i = 0; i < n; i++) if((picks.indexOf(i) > -1) === (key.indexOf(i) > -1)) right++;
      return { valid: picks.length > 0, correct: right === n, score: right / n, right: right, total: n };
    }
    if(t === 'order'){
      var cur = resp || [], k = q.options.length, inPlace = 0;
      for(var j = 0; j < k; j++) if(cur[j] === j) inPlace++;
      return { valid: cur.length === k, correct: inPlace === k, score: inPlace / k, right: inPlace, total: k };
    }
    var okc = resp === q.correct;
    return { valid: typeof resp === 'number', correct: okc, score: okc ? 1 : 0 };
  }

  /* Display order for choice options: shuffled unless the item is fixed. */
  function displayOrder(q){
    var idx = (q.options || []).map(function(o, i){ return i; });
    return q.fixed ? idx : shuffle(idx);
  }
  /* Order items: shuffled, and never shown already in order. */
  function orderStart(n){
    var cur = shuffle(Array.apply(null, { length: n }).map(function(_, i){ return i; }));
    if(n > 1 && cur.every(function(v, k){ return v === k; })) cur.reverse();
    return cur;
  }

  /* Runs of consecutive items that share a stimulus, in authored order. */
  function group(items){
    var out = [];
    (items || []).forEach(function(q){
      var last = out[out.length - 1];
      if(q.stimulus && last && last.stimulus === q.stimulus) last.items.push(q);
      else out.push({ stimulus: q.stimulus || null, items: [q] });
    });
    return out;
  }

  var KIND = { quantitative: 'Data', visual: 'Figure', text: 'The case', pedigree: 'Pedigree' };
  function base(){ return window.CclBase || ''; }
  /* Stimulus HTML from the bank uses paths from collegecalculus/; prefix this page's base. */
  function placePaths(h){ return String(h || '').replace(/(src|href)="figures\//g, '$1="' + base() + 'figures/'); }
  function stimulusPanel(id, s){
    var hid = 'stim-' + id + '-' + (++uid);
    return '<section class="ccl-stim" data-stim="' + esc(id) + '" aria-labelledby="' + hid + '"><p class="ccl-stim-k">' + (KIND[s.kind] || 'The case') + '</p>' +
      '<h3 id="' + hid + '">' + html(s.title || '') + '</h3>' + placePaths(s.html) + '</section>';
  }

  function report(q){ return window.LevlReport ? window.LevlReport.button('collegecalculus', q.id) : ''; }

  /* Options are one Tab stop; arrows, Home and End move, Enter or Space answers. */
  function arrowGroup(g){
    var L = [].slice.call(g.querySelectorAll('.ccl-opt')), n = L.length;
    function to(j){ L.forEach(function(b, k){ b.tabIndex = k === j ? 0 : -1; }); }
    to(0);
    g.addEventListener('focusin', function(e){ var i = L.indexOf(e.target); if(i > -1) to(i); });
    g.addEventListener('keydown', function(e){
      var i = L.indexOf(document.activeElement), k = e.key;
      var j = i < 0 ? -1 : /Down|Right/.test(k) ? (i + 1) % n : /Up|Left/.test(k) ? (i + n - 1) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
      if(j > -1){ e.preventDefault(); L[j].focus(); }
    });
  }
  function markOpt(x, word, cls){ x.insertAdjacentHTML('beforeend', '<span class="ccl-mark ' + cls + '">' + word + '</span>'); }

  // Practice, Review and Exams load the shared study styles (docs/course-shell.md).
  function studyPage(){ return !!document.querySelector('.cx-study'); }
  function render(q, host, opts){
    opts = opts || {};
    var reveal = opts.reveal !== false && !opts.exam;
    var done = false, busy = false, idk = false;   // idk: "I don't know" was tapped
    var getWhy = opts.why || (window.CclCore && window.CclCore.loadWhy ? function(x){ return window.CclCore.loadWhy(base(), x); } : null);
    function explain(cb){
      if(opts.exam || (q.why && q.why.correct) || !getWhy || !q.unit) return cb();
      fb.innerHTML = '<p class="ccl-small">Loading the explanation…</p>';
      getWhy(q).then(cb, cb);
    }
    var wrap = document.createElement('div');
    wrap.className = 'ccl-q' + (studyPage() ? ' cx-q' : '');
    wrap.setAttribute('data-qid', q.id);
    var stemId = 'q-' + (++uid);
    wrap.innerHTML = '<p class="ccl-q-stem cx-q-stem" id="' + stemId + '">' + (opts.n ? '<span class="ccl-q-n">' + opts.n + '.</span> ' : '') + '' + html(q.q) + '</p>' +
      '<div class="ccl-q-body"></div><div class="ccl-q-feedback cx-fb" aria-live="polite"></div><div class="ccl-q-actions"></div>';
    var body = wrap.querySelector('.ccl-q-body'), fb = wrap.querySelector('.ccl-q-feedback'), actions = wrap.querySelector('.ccl-q-actions');
    host.appendChild(wrap);
    // Flag toggle on the study pages (assets/course/flags.js); opts.flag 'session' for an exam-only item.
    if(studyPage() && window.LevlFlags && opts.flag !== false) window.LevlFlags.attach(wrap, 'collegecalculus', q.id, opts.flag);

    function finish(g, detailHtml, pick, part){
      if(idk){ g = { correct: false, score: 0 }; pick = null; part = ''; }
      done = true;
      wrap.classList.add('is-answered');
      var result = { correct: g.correct, score: g.score, q: q, pick: pick };
      if(opts.record !== false && window.CclCore) window.CclCore.record(q.id, g.correct, { topic: q.topic, unit: q.unit, practice: q.practice, level: q.level, diff: q.diff, src: 'q' });
      if(opts.record !== false && typeof pick === 'number') try{ var pk = 'collegecalculus' + '_picks_v1', po = JSON.parse(localStorage.getItem(pk) || '{}'); po[q.id] = pick; localStorage.setItem(pk, JSON.stringify(po)); }catch(e){}
      if(!opts.exam){
        var verdict = idk ? 'Here is the answer.' : g.correct ? 'Correct.' : g.score > 0 && part ? part : 'Not quite.';
        // On the study pages, the shared feedback box (assets/course/study.css).
        fb.innerHTML = (studyPage()
          ? '<p class="cx-fb-head"><span class="ccl-verdict ' + (g.correct ? 'ok' : 'no') + '">' + verdict + '</span></p>' + (q.why && q.why.correct ? '<p class="cx-explain">' + html(q.why.correct) + '</p>' : '')
          : '<p><span class="ccl-verdict ' + (g.correct ? 'ok' : 'no') + '">' + verdict + '</span> ' + (q.why && q.why.correct ? html(q.why.correct) : '') + '</p>') + (detailHtml || '') +
          (!g.correct && opts.record !== false ? '<p class="ccl-small">Added to your review queue.</p>' : '');
        fb.classList.toggle('is-right', !!g.correct); fb.classList.toggle('is-wrong', !g.correct);
        try{ if(window.LevlSound && window.LevlSound.answer) window.LevlSound.answer(g.correct); }catch(e){}
      }
      actions.innerHTML = report(q);
      if(opts.onAnswer) opts.onAnswer(result);
      try{ wrap.dispatchEvent(new CustomEvent('ccl:answered', { bubbles: true, detail: result })); }catch(e){}
    }

    if(q.type === 'order') order(); else if(q.type === 'multi') multi(); else if(q.type === 'numeric') numeric();
    else if(q.type === 'expr') expr(); else if(q.type === 'setup') setupItem(); else if(q.type === 'specific') specificItem(); else choice();
    if(studyPage() && !opts.exam && opts.record !== false && window.LevlStudy && LevlStudy.idk) LevlStudy.idk({ q: q, body: body, actions: actions, busy: function(){ return done || busy; }, done: function(){ return done; }, lock: function(){ busy = true; }, explain: explain, go: function(){ idk = true; }, end: function(){ finish({ correct: false, score: 0 }, '', null); } });
    // In an exam nothing is graded yet, so the button says what it does.
    if(opts.exam) actions.querySelectorAll('.ccl-check').forEach(function(b){ b.textContent = 'Lock in answer'; });

    function optWhy(x, i){
      if(reveal && q.why && q.why.options && q.why.options[i]) x.insertAdjacentHTML('beforeend', '<span class="ccl-opt-why">' + html(q.why.options[i]) + '</span>');
    }

    /* One right option: a radio group. */
    function choice(){
      body.innerHTML = '<div class="ccl-opt-btns cx-opts" role="radiogroup" aria-labelledby="' + stemId + '">' + displayOrder(q).map(function(i){
        return '<button type="button" class="ccl-opt cx-opt" role="radio" aria-checked="false" data-i="' + i + '">' + '<span class="ccl-opt-t">' + html(q.options[i]) + '</span></button>';
      }).join('') + '</div>';
      arrowGroup(body.querySelector('.ccl-opt-btns'));
      // One answer: a tap selects (and can be changed), Check grades, like every
      // other question type (consistency pass 2026-11-07).
      actions.innerHTML = '<button type="button" class="btn-press sm ccl-check" disabled>Check</button>';
      var check = actions.querySelector('.ccl-check'), sel = -1;
      body.querySelectorAll('.ccl-opt').forEach(function(b){
        b.addEventListener('click', function(){
          if(done || busy) return;
          sel = +b.getAttribute('data-i');
          body.querySelectorAll('.ccl-opt').forEach(function(x){ x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
          check.disabled = false;
        });
      });
      check.addEventListener('click', function(){
        if(done || busy || sel < 0) return;
        busy = true;
        explain(function(){
            var pick = sel, g = grade(q, pick);
            body.querySelectorAll('.ccl-opt').forEach(function(x){
              var i = +x.getAttribute('data-i');
              x.setAttribute('aria-disabled', 'true');
              if(i === pick) x.setAttribute('aria-checked', 'true');
              if(opts.exam) return;
              if(i === q.correct){ x.classList.add('is-right'); markOpt(x, i === pick ? 'Correct' : 'Correct answer', 'ok'); }
              else if(i === pick){ x.classList.add('is-wrong'); markOpt(x, 'Your answer', 'no'); }
              optWhy(x, i);
            });
            finish(g, '', pick);
        });
      });
    }

    /* Select all that apply: checkboxes; the record is right only when the
       whole set is right, partial credit is said in words. */
    function multi(){
      body.innerHTML = '<p class="ccl-small">One or more answers may be right.</p><div class="ccl-opt-btns cx-opts" role="group" aria-labelledby="' + stemId + '">' + displayOrder(q).map(function(i){
        return '<button type="button" class="ccl-opt cx-opt" role="checkbox" aria-checked="false" data-i="' + i + '">' + '<span class="ccl-opt-t">' + html(q.options[i]) + '</span></button>';
      }).join('') + '</div>';
      arrowGroup(body.querySelector('.ccl-opt-btns'));
      actions.innerHTML = '<button type="button" class="btn-press sm ccl-check" disabled>Check</button>';
      var check = actions.querySelector('.ccl-check');
      body.querySelectorAll('.ccl-opt').forEach(function(b){
        b.addEventListener('click', function(){
          if(done || busy) return;
          b.setAttribute('aria-checked', b.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
          check.disabled = !body.querySelector('.ccl-opt[aria-checked="true"]');
        });
      });
      check.addEventListener('click', function(){
        if(busy) return;
        busy = true;
        explain(function(){
          var picks = [];
          body.querySelectorAll('.ccl-opt[aria-checked="true"]').forEach(function(x){ picks.push(+x.getAttribute('data-i')); });
          var g = grade(q, picks), key = [].concat(q.correct);
          body.querySelectorAll('.ccl-opt').forEach(function(x){
            var i = +x.getAttribute('data-i'), picked = picks.indexOf(i) > -1, should = key.indexOf(i) > -1;
            x.setAttribute('aria-disabled', 'true');
            if(opts.exam) return;
            if(should){ x.classList.add('is-right'); markOpt(x, picked ? 'Correct' : 'Missed', picked ? 'ok' : 'miss'); }
            else if(picked){ x.classList.add('is-wrong'); markOpt(x, 'Your answer', 'no'); }
            optWhy(x, i);
          });
          finish(g, '', picks, g.right + ' of ' + g.total + ' options marked right.');
        });
      });
    }

    /* A number with its unit: two labeled boxes when the item has a unit
       (the number, then the unit; a unit typed after the number in the first
       box is read too), Enter checks. Value and unit are graded separately,
       each with its own line in the feedback (spec section 7, rule 2). */
    function numeric(){
      var N = q.numeric || {}, id = 'num-' + (++uid), prob = !!(G() && G().isProb(N)), ask = N.askUnit != null ? !!(N.askUnit && N.unit) : !!N.unit && N.unit !== '%';
      body.innerHTML = '<div class="ccl-num"><span class="ccl-num-row"><label class="ccl-num-vlabel" for="' + id + '">Your answer</label><input type="text" id="' + id + '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="' + id + '-h">' +
        (ask ? '<label class="ccl-num-ulabel" for="' + id + '-u">Unit</label><input type="text" class="ccl-num-u" id="' + id + '-u" autocomplete="off" spellcheck="false">' : (N.unit ? '<span class="ccl-num-unit" aria-hidden="true">' + esc(N.unit) + '</span>' : '')) + '</span>' +
        '<span class="ccl-small" id="' + id + '-h">' + (prob ? 'A fraction, a decimal or a percent, such as 3/8, 0.375 or 37.5%.' : 'A number, such as 128 or 3.84' + (ask ? ', then what it counts or its unit.' : '.')) + '</span></div>';
      actions.innerHTML = '<button type="button" class="btn-press sm ccl-check">Check</button>';
      var input = body.querySelector('input'), unitIn = body.querySelector('.ccl-num-u'), check = actions.querySelector('.ccl-check');
      function go(){
        if(done || busy) return;
        var resp = ask ? { value: input.value, unit: unitIn.value } : input.value;
        var g = grade(q, resp);
        if(!g.valid){ fb.innerHTML = '<p class="ccl-small" role="alert">' + esc((g.notes && g.notes[0]) || 'Type a number.') + '</p>'; input.focus(); return; }
        busy = true;
        explain(function(){
          input.readOnly = true; if(unitIn) unitIn.readOnly = true;
          if(!opts.exam) input.parentNode.insertAdjacentHTML('beforeend', '<span class="ccl-mark ' + (g.correct ? 'ok">Correct' : 'no">Your answer') + '</span>');
          var mark = function(v){ return v ? '<span class="ccl-mark ok">Right</span>' : '<span class="ccl-mark no">Not yet</span>'; };
          var rows = [['Value', g.parts.value]].concat(g.parts.unit !== null ? [['Units', g.parts.unit]] : []);
          var detail = opts.exam ? '' : (rows.length > 1 ? '<ul class="ccl-num-parts">' + rows.map(function(r){ return '<li>' + mark(r[1]) + ' ' + r[0] + '</li>'; }).join('') + '</ul>' : '') +
            notesHtml(g.notes) + '<p><b>Answer:</b> ' + esc(formatKey(N)) + '</p>';
          finish(g, detail, resp, g.right + ' of ' + g.total + ' parts right.');
        });
      }
      check.addEventListener('click', go);
      [input, unitIn].forEach(function(el){ if(el) el.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); if(el === input && unitIn && !unitIn.value.trim() && !G().readNumber(input.value || '0').unit) unitIn.focus(); else go(); } }); });
    }

    function notesHtml(list){ return list && list.length ? '<ul class="ccl-num-notes">' + list.map(function(n){ return '<li>' + rich(n) + '</li>'; }).join('') + '</ul>' : ''; }
    function lockMark(input, g){ input.readOnly = true; if(!opts.exam) input.parentNode.insertAdjacentHTML('beforeend', '<span class="ccl-mark ' + (g.correct ? 'ok">Correct' : 'no">Your answer') + '</span>'); }

    /* A typed expression (docs/college-courses-4.md, "expr items"): a
       labelled box with the item's left-hand side ("f'(x) ="), a live
       preview of how the answer is read, rendered as math, and Enter to
       check. Graded by evaluation at many points (CclCas.grade). */
    function expr(){
      var E = q.expr || {}, id = 'ex-' + (++uid), vars = E.vars || ['x'];
      var lhsText = E.lhs && T() ? T().text(E.lhs) : '';
      body.innerHTML = '<div class="ccl-expr"><label for="' + id + '">Your answer' + (lhsText ? '<span class="sr-only"> for ' + esc(lhsText) + '</span>' : '') + '</label>' +
        '<span class="ccl-expr-row">' + (E.lhsHtml ? '<span class="ccl-expr-lhs" aria-hidden="true">' + E.lhsHtml + '</span>' : '') +
        '<input type="text" id="' + id + '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="' + id + '-p ' + id + '-h">' +
        (E.mode === 'constant' ? '<span class="ccl-small ccl-expr-c">Include + C</span>' : '') + '</span>' +
        '<div class="ccl-expr-preview" id="' + id + '-p" aria-live="polite"><span class="ccl-small">Your answer will show here as math.</span></div>' +
        '<span class="ccl-small" id="' + id + '-h">Use ^ for powers and brackets for function inputs: 3x^2 + sin(2x), e^(x^2), sqrt(x+1), ln(x)/x, pi. Variable' + (vars.length > 1 ? 's: ' : ': ') + esc(vars.join(', ')) + '.</span></div>';
      actions.innerHTML = '<button type="button" class="btn-press sm ccl-check">Check</button>';
      var input = body.querySelector('input'), prev = body.querySelector('.ccl-expr-preview'), check = actions.querySelector('.ccl-check');
      var pending = null;
      function paint(){
        pending = null;
        var v = input.value.trim();
        if(!v || !A()){ prev.innerHTML = '<span class="ccl-small">Your answer will show here as math.</span>'; return; }
        var r = A().read(v, { vars: vars, allowC: E.mode === 'constant' });
        prev.innerHTML = r.ok ? '<span class="ccl-small">Reads as</span> ' + (T() ? T().render(r.tex + '') : esc(v)) : '<span class="ccl-expr-err">' + esc(r.error) + '</span>';
      }
      input.addEventListener('input', function(){ if(!pending) pending = setTimeout(paint, 120); });
      function go(){
        if(done || busy) return;
        var g = grade(q, input.value);
        if(!g.valid){ fb.innerHTML = '<p class="ccl-small" role="alert">' + esc(g.error || 'Type an expression.') + '</p>'; input.focus(); return; }
        busy = true;
        explain(function(){
          input.readOnly = true;
          if(!opts.exam) input.parentNode.insertAdjacentHTML('beforeend', '<span class="ccl-mark ' + (g.correct ? 'ok">Correct' : 'no">Your answer') + '</span>');
          var detail = opts.exam ? '' : (g.notes.length ? '<ul class="ccl-num-notes">' + g.notes.map(function(n){ return '<li>' + html(n) + '</li>'; }).join('') + '</ul>' : '') +
            '<p><b>Answer:</b> ' + (E.lhsHtml ? E.lhsHtml + ' ' : '') + (E.answerHtml || esc(E.answer)) + '</p>' +
            (g.correct ? '' : '<p class="ccl-small">Any equivalent form is right: answers are checked by their values, not their spelling.</p>');
          finish(g, detail, input.value);
        });
      }
      check.addEventListener('click', go);
      input.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); go(); } });
    }

    /* A calculation, as the exam's readers grade it: the setup typed as on
       the exam (brackets, units) with a live preview, graded by value and
       structure (CclExpr.gradeSetup); then, when the item has a value step
       (setup.then), the answer and its unit in their own boxes. */
    function setupItem(){
      var S = q.setup || {}, id = 'su-' + (++uid), names = Object.keys(S.bind || {}), T2 = S.then || null;
      var askU = T2 && (T2.askUnit != null ? !!(T2.askUnit && T2.unit) : !!T2.unit && T2.unit !== '%');
      body.innerHTML = '<div class="ccl-expr"><label for="' + id + '">Your setup</label>' +
        '<span class="ccl-expr-row"><input type="text" id="' + id + '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="' + id + '-p ' + id + '-h"></span>' +
        '<div class="ccl-expr-preview" id="' + id + '-p" aria-live="polite"><span class="ccl-small">Your setup will show here as math.</span></div>' +
        '<span class="ccl-small" id="' + id + '-h">Use * for times, / to divide, ^ for powers and brackets where you need them, such as 3/4 * 1/2 or (1/4)^3. C(5, 2) is the number of ways to pick 2 of 5.' +
        (names.length ? ' You may use the names ' + esc(names.join(', ')) + '.' : '') + '</span></div>' +
        (T2 ? '<div class="ccl-num ccl-then"><span class="ccl-num-row"><label class="ccl-num-vlabel" for="' + id + '-v">Then the answer</label><input type="text" class="ccl-then-v" id="' + id + '-v" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="' + id + '-vh">' +
          (askU ? '<label class="ccl-num-ulabel" for="' + id + '-u">Unit</label><input type="text" class="ccl-num-u" id="' + id + '-u" autocomplete="off" spellcheck="false">' : '') + '</span>' +
          '<span class="ccl-small" id="' + id + '-vh">Work it out from your setup' + (askU ? ', then say what it counts or its unit.' : T2 && G() && G().isProb(T2) ? ': a fraction, a decimal or a percent.' : '.') + '</span></div>' : '');
      actions.innerHTML = '<button type="button" class="btn-press sm ccl-check">Check</button>';
      var input = body.querySelector('input'), vin = body.querySelector('.ccl-then-v'), uin = body.querySelector('.ccl-num-u'), prev = body.querySelector('.ccl-expr-preview'), check = actions.querySelector('.ccl-check'), pending = null;
      function paint(){
        pending = null;
        var v = input.value.trim();
        if(!v || !X()){ prev.innerHTML = '<span class="ccl-small">Your setup will show here as math.</span>'; return; }
        var r = X().evaluate(v, S.bind || {}, S.units || []);
        prev.innerHTML = r.tex ? '<span class="ccl-small">Reads as</span> ' + (T() ? T().render(r.tex) : esc(v)) + (r.ok && r.dims && X().dimText(r.dims) ? ' <span class="ccl-small">units: ' + esc(X().dimText(r.dims)) + '</span>' : '') : '<span class="ccl-expr-err">' + esc(r.error || 'That cannot be read yet.') + '</span>';
      }
      input.addEventListener('input', function(){ if(!pending) pending = setTimeout(paint, 120); });
      function go(){
        if(done || busy) return;
        if(T2 && input.value.trim() && !vin.value.trim()){ fb.innerHTML = '<p class="ccl-small" role="alert">Now type the answer in the second box.</p>'; vin.focus(); return; }
        var resp = T2 ? { expr: input.value, value: askU ? { value: vin.value, unit: uin.value } : vin.value } : input.value;
        var g = grade(q, resp);
        if(!g.valid){ fb.innerHTML = '<p class="ccl-small" role="alert">' + esc(g.error || 'Type the setup.') + '</p>'; (T2 && X() && X().gradeSetup(q, input.value).valid ? vin : input).focus(); return; }
        busy = true;
        explain(function(){
          var mark = function(v){ return v ? '<span class="ccl-mark ok">Right</span>' : '<span class="ccl-mark no">Not yet</span>'; };
          if(T2){
            input.readOnly = vin.readOnly = true; if(uin) uin.readOnly = true;
            var rows = [['Setup', g.parts.setup], ['Answer', g.parts.value]].concat(g.parts.unit != null ? [['Units', g.parts.unit]] : []);
            var detail2 = opts.exam ? '' : '<ul class="ccl-num-parts">' + rows.map(function(r){ return '<li>' + mark(r[1]) + ' ' + r[0] + '</li>'; }).join('') + '</ul>' + notesHtml(g.notes) +
              '<p><b>Setup:</b> ' + (S.answerHtml || esc(S.answer)) + ' <b>Answer:</b> ' + esc(formatKey(T2)) + '</p>';
            finish(g, detail2, resp, g.right + ' of ' + g.total + ' parts right.');
            return;
          }
          lockMark(input, g);
          var detail = opts.exam ? '' : notesHtml(g.notes) + '<p><b>Setup:</b> ' + (S.answerHtml || esc(S.answer)) + '</p>';
          finish(g, detail, input.value, 'The value is right; the setup does not show the steps the question asks for.');
        });
      }
      check.addEventListener('click', go);
      [input, vin, uin].forEach(function(el){ if(el) el.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); if(el === input && vin && !vin.value.trim()) vin.focus(); else go(); } }); });
    }

    /* "Make it specific" (spec section 7, rule 4): write it in your own
       words first (optional; the rule flags are hints, never a score), then
       build it slot by slot, each slot graded exactly, the feedback naming
       the slot that is wrong; then the answer that earns the point. */
    function specificItem(){
      var SP = q.specific || {}, slots = SP.slots || {}, names = Object.keys(slots), base0 = 'sp-' + (++uid);
      body.innerHTML = (SP.write ? '<div class="ccl-cl-write"><label for="' + base0 + '-w">Write it in your own words first (optional)</label><textarea id="' + base0 + '-w" rows="3"></textarea><div class="ccl-cl-flags" aria-live="polite"></div></div>' : '') +
        (SP.frame ? '<p class="ccl-sp-frame">' + html(SP.frame) + '</p>' : '') +
        '<div class="ccl-cl">' + names.map(function(n, k){
          var sl = slots[n];
          return '<label class="ccl-cl-slot" for="' + base0 + '-' + k + '"><span>' + esc(sl.label || n) + '</span><select id="' + base0 + '-' + k + '" data-slot="' + esc(n) + '"><option value="">Choose</option>' +
            sl.options.map(function(o, i){ return '<option value="' + i + '">' + esc(T() ? T().plain(o) : o) + '</option>'; }).join('') + '</select></label>';
        }).join('') + '</div>';
      actions.innerHTML = '<button type="button" class="btn-press sm ccl-check">Check</button>';
      var check = actions.querySelector('.ccl-check'), area = body.querySelector('textarea');
      if(area) area.addEventListener('blur', function(){
        if(!area.value.trim()) return;
        var fl = G().flags(SP, area.value).filter(function(f){ return !f.ok; });
        body.querySelector('.ccl-cl-flags').innerHTML = fl.length ? '<ul class="ccl-num-notes">' + fl.map(function(f){ return '<li>' + rich(f.hint) + '</li>'; }).join('') + '</ul>' : '<p class="ccl-small">No flags. Compare it with the full answer after you check.</p>';
      });
      check.addEventListener('click', function(){
        if(done || busy) return;
        var picks = {};
        body.querySelectorAll('select[data-slot]').forEach(function(sel){ if(sel.value !== '') picks[sel.getAttribute('data-slot')] = +sel.value; });
        var g = grade(q, picks);
        if(!g.valid){ fb.innerHTML = '<p class="ccl-small" role="alert">Choose an option in every blank.</p>'; return; }
        busy = true;
        explain(function(){
          body.querySelectorAll('select[data-slot]').forEach(function(sel){
            sel.disabled = true;
            if(!opts.exam) sel.parentNode.insertAdjacentHTML('beforeend', '<span class="ccl-mark ' + (g.slots[sel.getAttribute('data-slot')] ? 'ok">Right' : 'no">Check this') + '</span>');
          });
          var model = SP.model ? '<p><b>A complete answer:</b> ' + html(SP.model) + '</p>' : '';
          finish(g, opts.exam ? '' : notesHtml(g.notes) + model, picks, g.right + ' of ' + g.total + ' blanks right.');
        });
      });
    }

    /* Order: up and down buttons move a step (keyboard and phone). */
    function order(){
      var n = q.options.length, cur = orderStart(n);
      function paint(result){
        body.innerHTML = '<p class="ccl-small">Put the steps in order.</p><ol class="ccl-order">' + cur.map(function(i, k){
          var cls = result && !opts.exam ? (i === k ? 'pos-ok' : 'pos-no') : '';
          return '<li class="' + cls + '"><span class="ccl-order-text">' + html(q.options[i]) + '</span>' +
            (result ? (opts.exam ? '' : '<span class="ccl-mark ' + (i === k ? 'ok">In place' : 'no">Out of place') + '</span>') : '<button type="button" data-k="' + k + '" data-d="-1" aria-label="Move up: ' + esc(String(q.options[i]).replace(/<[^>]+>/g, '')) + '"' + (k === 0 ? ' disabled' : '') + '>↑</button><button type="button" data-k="' + k + '" data-d="1" aria-label="Move down: ' + esc(String(q.options[i]).replace(/<[^>]+>/g, '')) + '"' + (k === n - 1 ? ' disabled' : '') + '>↓</button>') + '</li>';
        }).join('') + '</ol>';
        if(result) return;
        body.querySelectorAll('button[data-k]').forEach(function(b){
          b.addEventListener('click', function(){
            if(busy) return;
            var k = +b.getAttribute('data-k'), dd = +b.getAttribute('data-d'), j = k + dd, t = cur[k];
            cur[k] = cur[j]; cur[j] = t;
            paint(false);
            var again = body.querySelector('button[data-k="' + j + '"][data-d="' + dd + '"]:not([disabled])') || body.querySelector('button[data-k="' + j + '"]:not([disabled])');
            if(again) again.focus();
          });
        });
      }
      paint(false);
      actions.innerHTML = '<button type="button" class="btn-press sm ccl-check">Check order</button>';
      actions.querySelector('.ccl-check').addEventListener('click', function(){
        if(busy) return;
        busy = true;
        explain(function(){
          var g = grade(q, cur);
          paint(true);
          var detail = opts.exam ? '' : '<p><b>Correct order:</b></p><ol>' + q.options.map(function(o){ return '<li>' + html(o) + '</li>'; }).join('') + '</ol>';
          finish(g, detail, cur.slice(), g.right + ' of ' + g.total + ' in place.');
        });
      });
    }

    return { el: wrap, done: function(){ return done; } };
  }

  /* A list of items: each run sharing a stimulus goes under one panel, in a
     group named by the panel's title. stimuli: { id: { kind, title, html } },
     or each item carries its own as q.stim (the bank). */
  function hydrate(container, items, opts, stimuli){
    if(!container) return [];
    container.innerHTML = '';
    var n = 0, out = [];
    group(items).forEach(function(g){
      var s = g.stimulus && ((stimuli && stimuli[g.stimulus]) || g.items[0].stim);
      var host = container;
      if(s){
        host = document.createElement('div');
        host.className = 'ccl-set';
        host.innerHTML = stimulusPanel(g.stimulus, s);
        container.appendChild(host);
      }
      g.items.forEach(function(q){ n++; out.push(render(q, host, Object.assign({ n: n }, opts || {}))); });
    });
    return out;
  }

  window.CclQuestions = { rich: rich, render: render, hydrate: hydrate, grade: grade, parseNumber: parseNumber, formatKey: formatKey, group: group, shuffle: shuffle, displayOrder: displayOrder, orderStart: orderStart, stimulusPanel: stimulusPanel };
})();
