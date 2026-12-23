/* AP® Statistics Practice (docs/apbio-spec.md section 1, "Question bank";
   forked from anatomy-physiology/assets/apps/practice.js).

   A set builder over the course question bank: unit, topic, mathematical practice
   (1-6), question type (standalone, stimulus sets, numeric) and difficulty.
   The page fetches the bank's index first (ApStatCore.loadIndex: ids and tags,
   enough to build a set), then only the units the set draws from
   (loadQuestions), and each explanation after its question is answered
   (loadWhy, inside ApStatQuestions).

   A STEP is one standalone question or one whole stimulus set: a set is
   served with its items in authored order under one panel, never
   split or shuffled (spec decision 6). A filter picks items; any set holding
   a picked item comes in, cut only where the number picked runs out (take).

   Modes: build a set (the filters), my weakest topics, questions I missed, flagged questions
   (retried until right, three tries at most). Deep links: ?unit=, ?topic=,
   ?practice=, ?type=standalone|sets|numeric, ?diff=1-3, ?mode=missed|weak|flagged;
   the address bar follows the builder, so any set is a stable, shareable
   link (spec section 1, "Teachers"), and it prints as a worksheet.

   Free tier: ApStatCore.serve per question shown (free units always; others
   draw on the daily allowance). The summary is the shared end panel (LevlStudy.end); the Premium card shows there once today's free questions are used.

   SKILLS HOOK: a branch that adds skills items (tools data) can mix them in
   by defining window.ApStatSkills.practiceItems(filters) -> Promise of full
   items in the bank's item format (id, type, unit, topic, practice, level,
   diff, q, options/numeric, why). They join the pool as standalone steps
   when they match the filters; nothing else here needs to change. */
(function(){
  var BASE = window.ApStatBase || '';
  var app = document.getElementById('app');
  if(!app) return;
  var hero = document.querySelector('.page-head, .stat-hero');
  var CUR = window.ApStatCurriculum || { units: [], topics: [], practices: [] };
  var Core = window.ApStatCore, Q = window.ApStatQuestions;
  var SITE = 'https://levlprep.com/statistics/';

  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function plural(n, w, ws){ return n + ' ' + (n === 1 ? w : (ws || w + 's')); }
  function shuffle(a){ return Q ? Q.shuffle(a) : a.slice(); }
  function byId(list){ var o = {}; list.forEach(function(x){ o[x.id] = x; }); return o; }
  var TOPIC = byId(CUR.topics), UNIT = byId(CUR.units);
  var PRACTICE = {}; (CUR.practices || []).forEach(function(p){ PRACTICE[String(p.id)] = p; });
  function unitName(u){ var c = UNIT[u]; return c ? (c.part === 'course' ? 'Unit ' + c.n + ': ' : '') + c.title : u; }
  function lessonHref(t){ return BASE + 'lessons/' + t + '.html'; }
  function notesHref(t){ return BASE + 'notes/' + t + '.html'; }

  var KINDS = [
    { id: 'all', name: 'All types' },
    { id: 'standalone', name: 'Standalone questions' },
    { id: 'sets', name: 'Stimulus sets' },
    { id: 'numeric', name: 'Numeric answers' },
    { id: 'interval', name: 'Intervals' },
    { id: 'setup', name: 'Typed expressions (show the setup)' },
    { id: 'conclude', name: 'Conclusions in context' },
    { id: 'set-probability', name: 'Probability sets' },
    { id: 'set-regression', name: 'Regression sets' }
  ];
  var DIFFS = [{ id: '', name: 'Any' }, { id: '1', name: 'Easier' }, { id: '2', name: 'Medium' }, { id: '3', name: 'Harder' }];
  /* The panel draws its Question type and Difficulty rows from these (assets/course/practice-panel.js). */
  window.ApStatPracticeMeta = { kinds: KINDS, diffs: DIFFS };
  var MODES = [
    { id: 'build', title: 'Any', desc: 'Pick the unit, topic, practice, type and difficulty.' },
    { id: 'weak', title: 'My weakest topics', desc: 'Your lowest-mastery topics, mixed.' },
    { id: 'missed', title: 'Questions I missed', desc: 'Retried until you get each one right.' },
    { id: 'flagged', title: 'Flagged questions', desc: '' }
  ];
  var MODE = byId(MODES);
  var COUNTS = [5, 10, 20, 0];

  var stubs = null;      // index stubs, built topics only
  var blocks = null;     // steps: { stimulus, items: [stub], topic, unit }
  var skills = [];       // full items from the skills hook (if any)
  var state = { mode: 'build', unit: '', topic: '', practice: '', kind: 'all', diff: '', count: 10 };
  var session = null;

  /* ------------------------------------------------------------ data */

  function store(){ return Core ? Core.load() : { q: {}, lessons: {} }; }
  function builtTopics(){ return CUR.topics.filter(function(t){ return t.built && t.qn; }); }
  function builtUnits(){ var h = {}; builtTopics().forEach(function(t){ h[t.unit] = 1; }); return CUR.units.filter(function(u){ return h[u.id]; }); }
  function pill(){ return Core && Core.badge ? Core.badge() : ''; }

  /* Index order is authored order; a run of items sharing a stimulus in one
     topic is one set. */
  function makeBlocks(list){
    var out = [];
    list.forEach(function(q){
      var last = out[out.length - 1];
      if(q.stimulus && last && last.stimulus === q.stimulus && last.topic === q.topic) last.items.push(q);
      else out.push({ stimulus: q.stimulus || null, items: [q], topic: q.topic, unit: q.unit });
    });
    return out;
  }

  function matches(q, f){
    if(f.unit && q.unit !== f.unit) return false;
    if(f.topic && q.topic !== f.topic) return false;
    if(f.practice && String(q.practice || '').split('.')[0] !== f.practice) return false;
    if(f.diff && String(q.diff) !== f.diff) return false;
    if(f.kind === 'standalone' && q.stimulus) return false;
    if(f.kind === 'sets' && !q.stimulus) return false;
    if(f.kind === 'numeric' && q.type !== 'numeric') return false;
    if((f.kind === 'interval' || f.kind === 'setup' || f.kind === 'conclude') && q.type !== f.kind) return false;
    // The exam's two 3-question sets (docs/apstat-architecture.md, "Sets"):
    // the bank index marks a set stimulus's items (q.set).
    if(f.kind === 'set-probability' && q.set !== 'probability') return false;
    if(f.kind === 'set-regression' && q.set !== 'regression') return false;
    return true;
  }
  /* Flags (assets/course/flags.js): kept until the student unflags them. */
  function flaggedIds(){ var o = {}; (window.LevlFlags ? window.LevlFlags.list('apstat') : []).forEach(function(id){ o[id] = 1; }); return o; }
  function flaggedCount(){ var f = flaggedIds(); return stubs ? stubs.filter(function(q){ return f[q.id]; }).length : 0; }
  function missedIds(){ var o = {}; (Core ? Core.missed() : []).forEach(function(id){ o[id] = 1; }); return o; }
  function weakTopics(){ return Core ? Core.weakest(3).filter(function(x){ return x.value < 0.8; }) : []; }

  /* The steps a mode and the filters select: whole sets, in index order. */
  function poolFor(mode){
    var pick;
    if(mode === 'missed'){ var m = missedIds(); pick = function(q){ return m[q.id]; }; }
    else if(mode === 'flagged'){ var fl = flaggedIds(); pick = function(q){ return fl[q.id]; }; }
    else if(mode === 'weak'){ var w = {}; weakTopics().forEach(function(x){ w[x.id] = 1; }); pick = function(q){ return w[q.topic]; }; }
    else pick = function(q){ return matches(q, state); };
    var out = blocks.filter(function(b){ return b.items.some(pick); });
    if(mode === 'build') skills.forEach(function(q){ if(matches(q, state) && state.kind !== 'sets') out.push({ stimulus: null, items: [q], topic: q.topic, unit: q.unit, skill: true }); });
    return out;
  }
  function itemCount(bs){ return bs.reduce(function(n, b){ return n + b.items.length; }, 0); }

  /* Never tried first, then missed, then the longest ago; a set counts as
     fresh when any of its items is. Mixed sets interleave topics. */
  function pickOrder(pool, mixed){
    var d = store(), fresh = [], wrong = [], right = [];
    function rec(b){ return b.items.map(function(q){ return d.q[q.id]; }); }
    shuffle(pool).forEach(function(b){
      var rs = rec(b);
      if(rs.some(function(r){ return !r || !r.n; })) fresh.push(b);
      else if(rs.some(function(r){ return !r.right; })) wrong.push(b);
      else right.push(b);
    });
    function seen(b){ return Math.max.apply(null, rec(b).map(function(r){ return (r && r.seen) || 0; })); }
    right.sort(function(a, b){ return seen(a) - seen(b); });
    var ordered = fresh.concat(wrong, right);
    if(!mixed) return ordered;
    var lanes = {}, order = [];
    ordered.forEach(function(b){ if(!lanes[b.topic]){ lanes[b.topic] = []; order.push(b.topic); } lanes[b.topic].push(b); });
    var out = [];
    while(out.length < ordered.length) order.forEach(function(t){ if(lanes[t].length) out.push(lanes[t].shift()); });
    return out;
  }
  /* Steps until exactly the count: every question of a set counts as one, so the last set gives only as many as fit
     (owner 2026-12-22). They keep their order; the ones pick asked for (due, missed) go before the rest of the set. */
  function take(ordered, count, pick){
    if(!count) return ordered;
    var out = [], n = 0;
    for(var i = 0; i < ordered.length && n < count; i++){
      var b = ordered[i], left = count - n;
      if(b.items.length > left){
        var want = pick ? b.items.filter(pick) : [], keep = want.concat(b.items.filter(function(q){ return want.indexOf(q) < 0; })).slice(0, left);
        b = Object.assign({}, b, { items: b.items.filter(function(q){ return keep.indexOf(q) > -1; }) });
      }
      out.push(b); n += b.items.length;
    }
    return out;
  }

  /* ------------------------------------------------------------ links */

  function query(){
    var p = new URLSearchParams();
    if(state.mode !== 'build') p.set('mode', state.mode);
    else ['unit', 'topic', 'practice', 'diff'].forEach(function(k){ if(state[k]) p.set(k, state[k]); });
    if(state.mode === 'build' && state.kind !== 'all') p.set('type', state.kind);
    return p.toString();
  }
  function syncUrl(){ try{ var q = query(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '')); }catch(e){} }
  function shareHtml(){
    var url = SITE + 'practice.html' + (query() ? '?' + query() : '');
    var title = setLabel() + ': statistics question set';
    return '<div class="stat-share" role="group" aria-label="Share or print this question set">' +
      '<a class="stat-share-btn" href="https://classroom.google.com/share?url=' + encodeURIComponent(url) + '&amp;title=' + encodeURIComponent(title) + '" target="_blank" rel="noopener">Share to Google Classroom<span class="sr-only"> (opens in a new tab)</span></a>' +
      '<button type="button" class="stat-share-btn" data-copy="' + esc(url) + '">Copy link</button>' +
      '<button type="button" class="stat-share-btn" data-act="worksheet">Print as a worksheet</button></div>' +
      '<label class="cx-check stat-pr-keyopt"><input type="checkbox" id="stat-ws-key"> <span>Add the answer key on a separate page</span></label>';
  }

  /* ------------------------------------------------------------ setup */

  function view(name){
    if(hero) hero.hidden = name !== 'setup';
    app.setAttribute('data-view', name);
    window.scrollTo(0, 0);
  }
  function setLabel(){
    if(state.mode !== 'build') return MODE[state.mode].title;
    var bits = [];
    if(state.topic && TOPIC[state.topic]) bits.push(TOPIC[state.topic].title);
    else if(state.unit && UNIT[state.unit]) bits.push(unitName(state.unit));
    else bits.push('Every published unit');
    if(state.practice) bits.push('Practice ' + state.practice);
    if(state.kind !== 'all') bits.push(KINDS.filter(function(k){ return k.id === state.kind; })[0].name.toLowerCase());
    if(state.diff) bits.push(DIFFS.filter(function(d){ return d.id === state.diff; })[0].name.toLowerCase());
    return bits.join(' · ');
  }
  function modeUnavailable(id){
    if(id === 'missed' && !poolFor('missed').length) return 'Nothing missed. Nice.';
    if(id === 'flagged' && !flaggedCount()) return 'Nothing flagged. Use Flag on any question to find it here.';
    if(id === 'weak' && !poolFor('weak').length) return Core && Core.weakest(1).length ? 'No topic below 80% mastery.' : 'Answer some questions first.';
    return '';
  }
  function select(id, label, opts, val){
    return '<label class="cx-field"><span>' + label + '</span><select id="' + id + '">' + opts.map(function(o){
      return o.group ? '<optgroup label="' + esc(o.group) + '">' + o.list.map(function(x){ return '<option value="' + esc(x.id) + '"' + (x.id === val ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</optgroup>'
        : '<option value="' + esc(o.id) + '"' + (o.id === val ? ' selected' : '') + '>' + esc(o.name) + '</option>';
    }).join('') + '</select></label>';
  }
  function filtersHtml(){
    var units = [{ id: '', name: 'Every published unit' }].concat(builtUnits().map(function(u){ return { id: u.id, name: unitName(u.id) }; }));
    var ts = builtTopics().filter(function(t){ return !state.unit || t.unit === state.unit; });
    var topics = [{ id: '', name: state.unit ? 'Every topic in the unit' : 'Every topic' }].concat(ts.map(function(t){ return { id: t.id, name: (t.ced ? t.ced + ' ' : '') + t.title }; }));
    var practices = [{ id: '', name: 'Every mathematical practice' }].concat((CUR.practices || []).map(function(p){ return { id: String(p.id), name: p.id + '. ' + p.name }; }));
    return '<div class="cx-fields stat-pr-filters">' + select('stat-pr-unit', 'Unit', units, state.unit) + select('stat-pr-topic', 'Topic', topics, state.topic) +
      select('stat-pr-practice', 'Mathematical practice', practices, state.practice) + select('stat-pr-kind', 'Question type', KINDS, state.kind) +
      select('stat-pr-diff', 'Difficulty', DIFFS, state.diff) + '</div>';
  }
  function railHtml(){
    var d = store(), answered = 0, topics = {};
    Object.keys(d.q || {}).forEach(function(k){ var r = d.q[k]; if(r.n) answered++; if(r && r.t) topics[r.t] = 1; });
    Object.keys(d.lessons || {}).forEach(function(t){ topics[t] = 1; });
    var due = Core ? Core.reviewCount() : 0, miss = Object.keys(missedIds()).length;
    var studied = builtTopics().filter(function(t){ return topics[t.id]; }).length;
    return LevlStudy.rail({
      stats: [
        ['Answered', answered, answered ? 'questions and tool items' : 'nothing yet'],
        ['Due for review', due, due ? 'waiting in your queue' : 'nothing due now', due ? 'is-due' : ''],
        ['To fix', miss, miss ? 'missed, not yet right' : 'no open misses'],
        ['Topics studied', studied, 'of ' + plural(builtTopics().length, 'published topic')]
      ],
      due: { n: due, href: BASE + 'review.html', pill: pill() },
      links: [
        { href: BASE + 'flashcards.html', title: 'Flashcards', sub: 'Spaced cards from the glossary.' },
        { href: BASE + 'practice.html?m=exam', title: 'Exams', sub: 'Unit tests and full practice exams.' },
        { href: BASE + 'frq.html', title: 'Free-response practice', sub: 'All four types, with rubrics.' }
      ]
    });
  }
  function allowanceHtml(){
    var a = Core && Core.quota ? Core.quota() : null;
    if(!a || a.limit === Infinity) return '';
    return LevlStudy.allowance('apstat', 'Unit 1 is unlimited.');
  }
  function sumText(){
    var pool = poolFor(state.mode), n = itemCount(pool);
    if(!n) return 'No questions match yet. Loosen a filter.';
    var sets = pool.filter(function(b){ return b.stimulus; }).length;
    var k = state.count ? Math.min(state.count, n) : n;
    return (state.count && state.count < n ? '' : 'All ') + plural(k, 'question') + ' of ' + n + ' that match' + (sets ? ' (' + plural(sets, 'stimulus set') + ' among them)' : '') + '.';
  }

  function renderSetup(){
    view('setup');
    GO = null; app.classList.remove('pp-defer'); app.removeAttribute('data-pp-total');
    if(state.mode === 'flagged' || modeUnavailable(state.mode)) state.mode = 'build';
    var n1 = '<span class="cx-step-n" aria-hidden="true">';
    app.innerHTML = '<div class="cx-body has-rail"><div class="cx-main">' +
      '<form class="cx-card cx-builder stat-pr-setup" novalidate aria-label="Build a practice set">' +
        '<fieldset class="cx-step"><legend>' + n1 + '1</span>Questions from</legend><div class="cx-choices">' +
          // Flagged questions live in Review now (Olivier, 2026-10-26); ?mode=flagged from there starts them directly.
          MODES.filter(function(m){ return m.id !== 'flagged'; }).map(function(m){
            var why = modeUnavailable(m.id);
            return '<label class="cx-choice"><input type="radio" name="mode" value="' + m.id + '"' + (m.id === state.mode ? ' checked' : '') + (why ? ' disabled' : '') + '><span><b>' + esc(m.title) + '</b><span>' + esc(why || (m.id === 'flagged' ? plural(flaggedCount(), 'question') + ' you flagged to come back to.' : m.desc)) + '</span></span></label>';
          }).join('') + '</div></fieldset>' +
        '<div class="cx-step stat-pr-pickstep"><h2 class="cx-step-h">' + n1 + '2</span><span class="stat-pr-pick-h"></span></h2><div class="stat-pr-pick"></div></div>' +
        '<fieldset class="cx-step stat-pr-count"><legend>' + n1 + '3</span>How many</legend><div class="cx-pills">' +
          COUNTS.map(function(n){ return '<label class="cx-pill"><input type="radio" name="count" value="' + n + '"' + (n === state.count ? ' checked' : '') + '><span>' + (n || 'All') + '</span></label>'; }).join('') + '</div></fieldset>' +
        '<div class="cx-start"><p class="cx-sum" aria-live="polite"><span class="stat-pr-sum-main"></span><small>Feedback after every answer. Stimulus sets stay whole and in order. Misses go to your review queue.</small></p>' +
          '<button type="submit" class="btn-press stat-pr-start">Start practice</button></div>' +
        allowanceHtml() + '<div class="stat-pr-sharewrap"></div>' +
      '</form></div>' + railHtml() + '</div>';
    var form = app.querySelector('form');
    function paintPick(){
      var stepEl = app.querySelector('.stat-pr-pickstep'), h = '', html = '';
      if(state.mode === 'build'){ h = 'Choose the questions'; html = filtersHtml(); }
      else if(state.mode === 'weak'){ var w = weakTopics(); h = 'Where you are weakest'; html = '<p class="stat-small">' + (w.length ? 'Lowest mastery right now: ' + w.map(function(x){ return esc(x.title) + ' (' + Core.pct(x.value) + ')'; }).join(', ') + '.' : '') + '</p>' + '<p class="stat-small">Missed questions wait in <a href="review.html">Review</a>.</p>'; }
      app.querySelector('.stat-pr-pick-h').textContent = h;
      app.querySelector('.stat-pr-pick').innerHTML = html;
      stepEl.hidden = !html;
      app.querySelector('.stat-pr-count .cx-step-n').textContent = html ? '3' : '2';
    }
    function refresh(){
      var n = itemCount(poolFor(state.mode));
      app.querySelector('.stat-pr-sum-main').textContent = sumText();
      app.querySelector('.stat-pr-start').disabled = !n;
      app.querySelector('.stat-pr-sharewrap').innerHTML = n ? shareHtml() : '';
      syncUrl();
    }
    form.addEventListener('change', function(e){
      var t = e.target;
      if(t.name === 'mode'){ state.mode = t.value; paintPick(); }
      else if(t.name === 'count') state.count = +t.value;
      else if(t.id === 'stat-pr-unit'){ state.unit = t.value; if(state.topic && TOPIC[state.topic].unit !== state.unit && state.unit) state.topic = ''; paintPick(); var u = app.querySelector('#stat-pr-unit'); if(u) u.focus(); }
      else if(t.id === 'stat-pr-topic') state.topic = t.value;
      else if(t.id === 'stat-pr-practice') state.practice = t.value;
      else if(t.id === 'stat-pr-kind') state.kind = t.value;
      else if(t.id === 'stat-pr-diff') state.diff = t.value;
      if(t.id !== 'stat-ws-key') refresh();
    });
    form.addEventListener('click', function(e){ var b = e.target.closest('[data-act="worksheet"]'); if(b){ e.preventDefault(); worksheet(b); } });
    form.addEventListener('submit', function(e){ e.preventDefault(); start(state.mode, state.count); });
    paintPick(); refresh();
  }

  /* ------------------------------------------------------------ worksheet */

  var LETTERS = 'ABCDEFGH';
  function strip(h){ return String(h || '').replace(/<[^>]+>/g, ''); }
  function wsItem(q, n){
    var body = '', key = '', keyHtml = '';
    if(q.type === 'numeric'){
      var N = q.numeric || {};
      body = '<p class="stat-ws-blank">Answer: ____________ ' + esc(N.unit || '') + '</p>';
      keyHtml = N.kind ? Q.keyText(N) : Q.formatKey(N, q.calc);
    } else if(q.type === 'interval'){
      var I = q.interval || {};
      body = '<p class="stat-ws-blank">Interval: from ________ to ________</p>';
      key = 'from ' + I.lo + ' to ' + I.hi;
    } else if(q.type === 'setup'){
      var S = q.setup || {};
      body = '<p class="stat-ws-blank">Expression: ________________________________</p>';
      keyHtml = S.answerHtml || esc(S.answer);
    } else if(q.type === 'conclude'){
      var C = q.conclude || {};
      body = '<p class="stat-ws-blank">________________________________________________________________</p><p class="stat-ws-blank">________________________________________________________________</p>';
      keyHtml = C.model || '';
    } else if(q.type === 'expr'){
      var E = q.expr || {};
      body = '<p class="stat-ws-blank">Answer: ' + (E.lhsHtml || '') + ' ________________________</p>';
      keyHtml = (E.lhsHtml ? E.lhsHtml + ' ' : '') + (E.answerHtml || esc(E.answer));
    } else if(q.type === 'predict'){
      body = '<table class="stat-ws-pred"><thead><tr><th scope="col">Variable</th><th scope="col">Increases, decreases or no change</th></tr></thead><tbody>' + q.variables.map(function(v){ return '<tr><th scope="row">' + v.name + '</th><td></td></tr>'; }).join('') + '</tbody></table>';
      key = q.variables.map(function(v){ return strip(v.name) + ': ' + (v.answer === 'up' ? 'increases' : v.answer === 'down' ? 'decreases' : 'no change'); }).join('; ');
    } else if(q.type === 'order'){
      var cur = Q.orderStart(q.options.length);
      body = '<p class="stat-small">Number these in order.</p><ul class="stat-ws-order">' + cur.map(function(i){ return '<li>____ ' + q.options[i] + '</li>'; }).join('') + '</ul>';
      key = q.options.map(function(o, i){ return (i + 1) + '. ' + strip(o); }).join(' ');
    } else {
      var ord = Q.displayOrder(q), keyIdx = [].concat(q.correct);
      body = (q.type === 'multi' ? '<p class="stat-small">Select all that apply.</p>' : '') + '<ol class="stat-ws-opts" type="A">' + ord.map(function(i){ return '<li>' + q.options[i] + '</li>'; }).join('') + '</ol>';
      key = ord.map(function(i, k){ return keyIdx.indexOf(i) > -1 ? LETTERS[k] : ''; }).filter(Boolean).join(', ');
    }
    return { html: '<div class="stat-ws-q"><p class="stat-ws-stem"><b>' + n + '.</b> ' + q.q + '</p>' + body + '</div>', key: '<li value="' + n + '">' + (keyHtml || esc(key)) + '</li>' };
  }
  function printOnly(html){
    var box = document.getElementById('stat-print');
    if(!box){ box = document.createElement('div'); box.id = 'stat-print'; document.body.appendChild(box); }
    box.innerHTML = html;
    document.body.classList.add('stat-printing');
    var done = function(){ document.body.classList.remove('stat-printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  }
  function worksheet(btn, o){
    var picked = o ? o.picked : take(pickOrder(poolFor(state.mode), state.mode !== 'build' || !state.topic), state.count);
    var withKey = o ? !!o.key : !!(app.querySelector('#stat-ws-key') || {}).checked;
    var list = [];
    picked.forEach(function(b){ if(!b.skill) b.items.forEach(function(q){ list.push(q); }); });
    var free = Core && Core.locked ? list.filter(function(q){ return !Core.locked(q.unit, q.topic); }) : list;
    var left = list.length - free.length;
    if(!free.length){ var gate = Core.gate('question-bank', 'practice-print'); if(o && o.gate) o.gate(gate); else app.querySelector('.stat-pr-sharewrap').insertAdjacentHTML('beforeend', gate); return; }
    btn.disabled = true;
    Core.loadQuestions(BASE, free).then(function(qs){
      btn.disabled = false;
      var n = 0, keys = [];
      var html = Q.group(qs).map(function(g){
        var items = g.items.map(function(q){ var w = wsItem(q, ++n); keys.push(w.key); return w.html; }).join('');
        var s = g.stimulus && g.items[0].stim;
        return s ? '<div class="stat-set">' + Q.stimulusPanel(g.stimulus, s) + items + '</div>' : items;
      }).join('');
      printOnly('<div class="stat-ws"><p class="stat-ws-head">Name: ________________________ &nbsp; Date: ____________</p>' +
        '<h1 class="stat-ws-title">' + esc(o && o.label || setLabel()) + '</h1><p class="stat-small">LevlPrep statistics question set &middot; ' + plural(n, 'question') + (left ? ' &middot; ' + plural(left, 'Premium question') + ' left out' : '') + '</p>' + html +
        (withKey ? '<section class="stat-ws-key"><h2>Answer key</h2><ol>' + keys.join('') + '</ol></section>' : '') + '</div>');
    }).catch(function(){ btn.disabled = false; });
  }

  /* ------------------------------------------------------------ session */

  function start(mode, count, fixed){
    var pool = fixed || poolFor(mode);
    if(!pool.length) return;
    var picked = fixed ? fixed : take(pickOrder(pool, mode !== 'build' || !state.topic), count);
    var btn = app.querySelector('.stat-pr-start');
    if(btn){ btn.disabled = true; btn.textContent = 'Loading questions…'; }
    var bankStubs = [];
    picked.forEach(function(b){ if(!b.skill) b.items.forEach(function(q){ bankStubs.push(q); }); });
    Core.loadQuestions(BASE, bankStubs).then(function(full){
      var by = {}; full.forEach(function(q){ by[q.id] = q; });
      var steps = picked.map(function(b){ return { stimulus: b.stimulus, items: b.skill ? b.items : b.items.map(function(q){ return by[q.id]; }).filter(Boolean) }; })
        .filter(function(s){ return s.items.length; });
      if(!steps.length) throw new Error('empty');
      begin(mode, steps);
    }).catch(function(){
      if(btn){ btn.disabled = false; btn.textContent = 'Start practice'; }
      var sum = app.querySelector('.stat-pr-sum-main');
      if(sum) sum.textContent = 'Those questions did not load. Check your connection and try again.';
    });
  }

  function begin(mode, steps){
    session = { mode: mode, label: CLS ? CLS.title : mode === 'retry' ? 'Retrying your misses' : GO && GO.label ? GO.label : setLabel(), steps: steps, i: 0, results: [], firstTry: {}, tries: {}, retry: mode === 'missed' || mode === 'retry', finished: false };
    if(GO && GO.track) GO.track.begin(session);
    session.total = itemCount(session.steps);
    app.setAttribute('data-pp-total', session.total);
    app.classList.toggle('pp-defer', !!(GO && GO.defer));
    view('session');
    app.innerHTML = '<div class="cx-session stat-pr-session">' +
      '<div class="cx-sbar"><span class="cx-sbar-t">' + esc(session.label) + '</span><span class="cx-sbar-n stat-pr-count-l" aria-live="polite"></span>' +
        '<button type="button" class="cx-end stat-pr-quit">End session</button></div>' +
      '<div class="cx-progress stat-pr-track" aria-hidden="true"><i style="width:0%"></i></div>' +
      '<h2 class="sr-only">Questions</h2><div class="stat-pr-stage"></div><div class="cx-next-row stat-pr-after" hidden></div></div>';
    app.querySelector('.stat-pr-quit').addEventListener('click', finish);
    ask();
  }
  function done(){ return session.results.length; }
  function progress(){
    var total = itemCount(session.steps);
    app.querySelector('.stat-pr-count-l').textContent = done() + ' of ' + plural(total, 'question') + ' answered';
    app.querySelector('.stat-pr-track i').style.width = Math.round(Math.min(1, done() / total) * 100) + '%';
  }

  function ask(){
    if(session.i >= session.steps.length) return finish();
    var step = session.steps[session.i];
    var stage = app.querySelector('.stat-pr-stage'), after = app.querySelector('.stat-pr-after');
    if(GO && GO.defer) goKeep(stage);
    stage.innerHTML = ''; after.hidden = true; after.innerHTML = '';
    progress();
    // The whole set is served or none of it (free tier, ApStatCore.serve).
    var ok = step.items.every(function(q){ return q.own || Core.serve(q); });
    if(!ok){
      stage.innerHTML = Core.gate('daily-limit', 'practice-limit', step.items[0].topic) +
        '<div class="stat-pr-actions">' + (session.results.length ? '<button type="button" class="btn-press" data-act="results">See your results</button>' : '') +
        '<a class="btn-outline" href="' + BASE + 'practice.html?unit=unit-1">Practice Unit 1</a></div>';
      var r = stage.querySelector('[data-act="results"]');
      if(r) r.addEventListener('click', finish);
      return;
    }
    var left = step.items.length, n0 = done();
    Q.hydrate(stage, step.items, Object.assign({ onAnswer: function(res){ answered(res.q, res); if(--left === 0) stepDone(step); } }, CLS ? CLS.opts(step, stage) : null));
    // Number the questions across the session.
    stage.querySelectorAll('.stat-q-n').forEach(function(el, k){ el.textContent = (n0 + k + 1) + '.'; });
    var first = stage.querySelector('.stat-stim h3') || stage.querySelector('.stat-q-stem');
    if(first){ first.setAttribute('tabindex', '-1'); try{ first.focus({ preventScroll: true }); }catch(e){ first.focus(); } }
    window.scrollTo(0, 0);
  }

  function answered(q, res){
    if(CLS) CLS.answer(q, res);
    session.tries[q.id] = (session.tries[q.id] || 0) + 1;
    if(!(q.id in session.firstTry)){ session.firstTry[q.id] = res.correct; session.results.push({ q: q, correct: res.correct, score: res.score, pick: res.pick }); if(GO && GO.track) GO.track.answer(q, res); }
    progress();
  }
  function stepDone(step){
    // Missed mode: a step with a miss comes back at the end (three tries at most).
    var again = session.retry && step.items.some(function(q){ return !store().q[q.id] || !store().q[q.id].right; }) && step.items.every(function(q){ return session.tries[q.id] < 3; });
    if(again) session.steps.push(step);
    var t = TOPIC[step.items[0].topic];
    var after = app.querySelector('.stat-pr-after');
    if(CLS) CLS.step(session);
    var last = session.i + 1 >= session.steps.length;
    after.innerHTML = '<p class="cx-from stat-pr-from">' + (t ? 'From <a href="' + lessonHref(t.id) + '">' + esc(t.title) + '</a> <span aria-hidden="true">&middot;</span> <a href="' + notesHref(t.id) + '">notes</a>' : '') +
      (again ? ' <span class="stat-pr-again">This comes back later in the session.</span>' : '') + '</p>' +
      '<button type="button" class="btn-press cx-next stat-pr-next">' + (last ? 'See your results' : 'Next') + '</button>';
    after.hidden = false;
    var next = after.querySelector('.stat-pr-next');
    next.addEventListener('click', function(){ session.i++; ask(); });
    try{ next.focus({ preventScroll: true }); }catch(e){ next.focus(); }
  }

  /* ------------------------------------------------------------ summary */

  function tally(res, key){
    var out = {}, order = [];
    res.forEach(function(r){ var k = key(r.q); if(!k) return; if(!out[k]){ out[k] = { n: 0, c: 0 }; order.push(k); } out[k].n++; if(r.correct) out[k].c++; });
    return order.map(function(k){ return { key: k, n: out[k].n, c: out[k].c }; });
  }
  function finish(){
    if(!session || session.finished) return;
    session.finished = true;
    if(GO && GO.track) GO.track.end();   // a set left before this comes back: assets/open-work.js
    if(GO && GO.defer){ goKeep(app.querySelector('.stat-pr-stage')); app.classList.remove('pp-defer'); }
    if(CLS && CLS.done(session.results)) return;
    var res = session.results, right = res.filter(function(r){ return r.correct; }).length;
    if(res.length && Core) Core.event('apstat-session-finish', { mode: session.mode === 'retry' ? 'missed' : session.mode, answered: res.length, correct: right });
    if(!res.length){ renderSetup(); return; }
    /* Offer to save the progress, the way NREMT and ochem do after a session
       (account.js promptToSave decides whether to show anything). */
    if(window.StudyHubAccount && window.StudyHubAccount.promptToSave && res.length >= 8){
      setTimeout(function(){ window.StudyHubAccount.promptToSave('Session finished \u2014 ' + res.length + ' questions', { kind: 'session', answered: res.length }); }, 2600);
    }
    var byTopic = tally(res, function(q){ return q.topic; });
    var byPractice = tally(res, function(q){ return String(q.practice || '').split('.')[0]; }).sort(function(a, b){ return a.key - b.key; });
    var stillWrong = [];
    session.steps.forEach(function(s){ if(stillWrong.indexOf(s) < 0 && s.items.some(function(q){ var r = store().q[q.id]; return q.id in session.firstTry && (!r || !r.right); })) stillWrong.push(s); });
    var weak = byTopic.filter(function(x){ return x.c < x.n; }).sort(function(a, b){ return a.c / a.n - b.c / b.n; });
    var pctRight = Math.round(right / res.length * 100);
    view('summary');
    /* The shared end panel (LevlStudy.end, consistency audit 2026-11, B7): the score, what to study next, Retry
       misses, one next step (the review queue when something is due), then the tables. */
    var mode = session.mode, due = Core.reviewCount();
    var again = { act: 'again', label: 'Another set like this' }, change = { act: 'setup', label: 'Change the set' };
    /* End screen v2 (mockup 2026-11-07): one topic list (misses first) carries what "What to study next" and
       "By topic" both showed; Retry counts questions, not sets; the score line names the real question count. */
    var missedQs = 0;
    stillWrong.forEach(function(s){ s.items.forEach(function(q){ if(q.id in session.firstTry && !session.firstTry[q.id]) missedQs++; }); });
    app.innerHTML = '<div class="stat-pr-summary">' + LevlStudy.end({
      right: right, total: res.length, course: 'apstat', kind: 'Practice set',
      missed: res.filter(function(r){ return !r.correct; }).map(function(r){ return LevlStudy.miss(r.q, r.pick, r.q.topic ? lessonHref(r.q.topic) : ''); }),
      nextTitle: 'Topics',
      next: LevlStudy.topics(byTopic.map(function(x){ var t = TOPIC[x.key]; return { name: t ? t.title : x.key, href: lessonHref(x.key), c: x.c, n: x.n, mastery: Core.topicMastery(x.key).value || 0,
        links: [{ label: 'Lesson', href: lessonHref(x.key) }, { label: 'Notes', href: notesHref(x.key) }] }; })),
      retry: stillWrong.length ? { act: 'retry', label: 'Retry ' + plural(missedQs || stillWrong.length, 'miss', 'misses') } : null,
      step: due ? { href: BASE + 'review.html', label: 'Review ' + plural(due, 'due question') }
        : { act: 'again', label: again.label },
      also: due ? [again, change] : weak.length ? [change] : [change, { href: BASE + 'practice.html?m=exam', label: 'Try a unit test' }],
      more:
      LevlStudy.bars('Mathematical practices', byPractice.map(function(x){ var p = PRACTICE[x.key]; return { label: x.key + (p ? '. ' + p.name : ''), c: x.c, n: x.n }; })) +
      '',
      keptN: GO && GO.defer ? GO.kept.querySelectorAll('[data-qid]').length : 0,
      kept: GO && GO.defer ? '<h2 class="cx-endp-h">All ' + res.length + ' answers, with explanations</h2><div class="pp-kept"></div>' : ''
    }) + '</div>';
    if(GO && GO.defer){ var kept = app.querySelector('.pp-kept'); if(kept) kept.appendChild(GO.kept); GO.kept = document.createDocumentFragment(); }
    LevlStudy.wire(app, {
      retry: function(){ start('retry', 0, stillWrong); },
      again: function(){ if(GO && mode !== 'retry'){ GO.again(); return; } if(mode === 'retry' || !poolFor(mode).length) renderSetup(); else start(mode, state.count); },
      setup: renderSetup
    });
  }

  /* The Practice panel's hook, window.ApStatPracticeHook (docs/course-redesign-r4.md decision 5, Practice v2): assets/course/practice-panel.js
     builds the set the settings describe (a filter over the index stubs, a count, an order) and runs it here;
     practice.html?go=1 waits for it instead of drawing this builder. o.defer keeps every answered step out of sight
     until the summary ("Explanations: at the end"). The same filter prints as a worksheet. */
  var GO = null;
  function goSteps(o){
    var steps = blocks.filter(function(b){ return b.items.some(o.pick); }); if(o.only) steps = steps.map(function(b){ return { stimulus: b.stimulus, items: b.items.filter(o.pick), topic: b.topic, unit: b.unit }; }); // a path stop's exact questions (assets/path-run.js)
    if(o.mode !== 'missed') skills.forEach(function(q){ if(o.pick(q)) steps.push({ stimulus: null, items: [q], topic: q.topic, unit: q.unit, skill: true }); });
    return steps;
  }
  function goKeep(stage){
    if(!GO || !stage || !stage.querySelector('.is-answered')) return;
    [].forEach.call(stage.querySelectorAll('[data-qid]:not(.is-answered)'), function(el){ el.remove(); });
    while(stage.firstChild) GO.kept.appendChild(stage.firstChild);
  }
  var hookApi = {
    matches: matches,
    order: function(steps){ return pickOrder(steps, true); },
    run: function(o){
      var steps = goSteps(o);
      if(!steps.length) return false;
      var picked = take(o.order ? o.order(steps) : pickOrder(steps, true), o.count, o.pick);
      GO = { label: o.label, defer: !!o.defer, kept: document.createDocumentFragment(), track: o.track || null, again: o.again || function(){ hookApi.run(o); } };
      CLS = null;
      start(o.mode === 'missed' ? 'missed' : 'build', 0, picked);
      return true;
    },
    print: function(o){ worksheet(o.btn, { picked: take(pickOrder(goSteps(o), true), o.count, o.pick), key: o.key, label: o.label, gate: o.gate }); },
    setup: function(){ renderSetup(); }
  };
  function publishHook(){
    window.ApStatPracticeHook = hookApi;
    try{ document.dispatchEvent(new Event('levl-practice-ready')); }catch(e){}
  }

  /* ?la=: a teacher's assignment, run by assets/class/class-run.js (docs/teacher-classes.md). Without la= none of this runs. */
  var LA = /[?&]la=/.test(location.search), CLS = null;
  function classBoot(){
    var s = document.createElement('script'); s.src = '/assets/class/class-run.js'; s.onerror = renderSetup;
    s.onload = function(){ window.LevlClassRun.practice({ app: app, cur: CUR, core: Core, base: BASE, view: view, blocks: blocks, pick: pickOrder, take: take, begin: begin, finish: finish, set: function(c){ CLS = c; }, fallback: renderSetup }); };
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------ boot */

  function boot(){
    if(!Q || !Core){ app.innerHTML = '<p>Practice could not start. Reload the page to try again.</p>'; return; }
    app.innerHTML = '<p class="stat-small stat-pr-loading">Loading the question bank…</p>';
    var hook = window.ApStatSkills && typeof window.ApStatSkills.practiceItems === 'function'
      ? Promise.resolve(window.ApStatSkills.practiceItems()).then(function(x){ return Array.isArray(x) ? x : []; }, function(){ return []; }) : Promise.resolve([]);
    Promise.all([Core.loadIndex(BASE), hook]).then(function(r){
      stubs = r[0].filter(function(q){ return TOPIC[q.topic] && TOPIC[q.topic].built; });
      skills = r[1].filter(function(q){ return q && q.id && q.topic && q.unit; });
      blocks = makeBlocks(stubs);
      if(!blocks.length && !skills.length){ app.innerHTML = '<p>No practice questions are published yet. Meanwhile, read the <a href="' + BASE + 'learn.html">free notes</a>.</p>'; return; }
      var p = new URLSearchParams(location.search);
      if(UNIT[p.get('unit')] && builtUnits().some(function(u){ return u.id === p.get('unit'); })) state.unit = p.get('unit');
      if(TOPIC[p.get('topic')] && TOPIC[p.get('topic')].built){ state.topic = p.get('topic'); state.unit = TOPIC[state.topic].unit; }
      if(PRACTICE[p.get('practice')]) state.practice = p.get('practice');
      if(KINDS.some(function(k){ return k.id === p.get('type'); })) state.kind = p.get('type');
      if(/^[123]$/.test(p.get('diff') || '')) state.diff = p.get('diff');
      if(MODE[p.get('mode')]) state.mode = p.get('mode');
      publishHook();
      if(LA) classBoot(); else if(p.get('go') === '1' && document.getElementById('ppConfig')){ /* the panel runs it */ } else if((state.mode === 'flagged' || state.mode === 'missed') && !modeUnavailable(state.mode)) start(state.mode, 0); else renderSetup();
      if(p.toString()){ var s = app.querySelector('.stat-pr-start'); if(s && !s.disabled) s.focus(); }
    }).catch(function(){
      app.innerHTML = '<p>The question bank did not load. Check your connection and reload; once a page has loaded online it also works offline.</p>';
    });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
