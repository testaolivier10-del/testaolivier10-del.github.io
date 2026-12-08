/* Feedback loop builder (docs/anp-spec.md section 8.3).

   Every loop in the course has the same seven slots: Stimulus, Receptor
   (sensor), Afferent pathway, Control center, Efferent pathway, Effector,
   Response. The learner fills them from shuffled cards (some cards belong in
   no slot) by tapping or by keyboard: pick a slot, then the card for it; the
   next empty slot is picked automatically. Each slot is checked on its own
   with an explanation. Then the learner classifies the loop (negative or
   positive feedback) and predicts what happens when one named part fails.
   The finished loop is drawn as a ring in the course's visual language:
   afferent parts in the afferent color, efferent parts in the efferent
   color, "causes" arrows all the way round.

   Content: data/tools/feedback-loops.json (checked by
   scripts/lib/anp-tool-checks/feedback-loops.mjs). Items are recorded with
   AnpCore.toolResult('feedback-loops', ...) as feedback-loops:<loop>:<slot>,
   feedback-loops:<loop>:kind and feedback-loops:<loop>:failure. A finished
   loop sends the anp-loop-complete event.

   URL: ?chapter=<id> or ?topic=<id> filter the list; ?id=<loop> opens one.
   With no ?id the page opens on the next loop not yet built right (in the
   filtered list), with the whole list one tap away in a compact picker
   (AnpToolKit.picker); "Next loop" walks on through the list. */
(function(){
  'use strict';
  var app = document.getElementById('app');
  if(!app) return;
  var KIND = 'feedback-loops';
  var SLOTS = ['stimulus', 'sensor', 'afferent', 'control', 'efferent', 'effector', 'response'];
  var LABELS = { stimulus: 'Stimulus', sensor: 'Receptor (sensor)', afferent: 'Afferent pathway', control: 'Control center', efferent: 'Efferent pathway', effector: 'Effector', response: 'Response' };
  var DATA = null, filterCh = '', filterTopic = '', queue = [], qi = 0, uid = 0, booted = false;
  var startTab = param('mode') === 'test' ? 'test' : 'live', activeLive = null;
  function stopLive(){ if(activeLive){ activeLive.stop(); activeLive = null; } }
  /* Tool Studio (docs/tools-calm.md): with the page's studio flag the loop
     is drawn in #app and then moved into the calm frame (studioLoop,
     studioList); lookups go through the document, where the parts are. */
  var S = window.AnpToolKit && window.AnpToolKit.studio ? window.AnpToolKit.studio() : null, showTabNow = null;
  /* Tools v2 (docs/tools-v2-anp-feedback-loops-brief.md): with the kit on the page (pages.json "kit2": true), Explore is
     the drawn loops of tools/feedback-loops-explore.js and everything below (every loop, its Watch it work and its
     build, classify and failure steps, with every item id and record unchanged) is Test yourself. The studio's mode
     switch belongs to the kit (Explore | Test yourself), so this tool's own two modes become a small switch at the top
     of Test yourself's panel ("Watch it work" | "Build it"): subStudio() stands in for the studio, puts every part in
     the quiz mode and shows only the parts of the chosen inner mode. */
  var V2 = !!(S && window.LevlKit2 && window.AnpLoopExplore && window.AnpToolKit.kit2), KIT = null, EX = null, SS = S, qChosen = false;
  if(V2) S = subStudio(SS);
  /* v2: Test yourself opens on its test, Build it (new user audit 2026-12); Watch it work played the loop the way
     Explore does. It stays, second, and ?mode=live still opens it. */
  if(V2) startTab = param('mode') === 'live' ? 'live' : 'test';
  function subStudio(real){
    var sub = 'live', capBy = {}, pillBy = {}, doneBy = {}, seg = null, segO = null, f = {}, LBL = { live: 'Watch it work', test: 'Build it' };
    function paint(){
      real.root.querySelectorAll('[data-fl-sub]').forEach(function(el){ el.classList.toggle('fl-suboff', el.getAttribute('data-fl-sub') !== sub); });
      if(seg) seg.querySelectorAll('button').forEach(function(b){ var on = b.getAttribute('data-v') === sub; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
      real.caption(capBy[sub] != null ? capBy[sub] : (capBy['*'] || ''), 'quiz');
      real.pills(pillBy[sub] || [], 'right', 'quiz');
      if(real.done) real.done(doneBy[sub] || false, 'quiz');
    }
    f.root = real.root; f.stage = real.stage; f.suspend = function(x){ return real.suspend(x); };
    f.close = function(){ return real.close && real.close(); };
    f.put = function(region, els, o){
      real.put(region, els, { mode: 'quiz', first: !!(o && o.first) });
      if(o && o.mode) [].concat(els && els.nodeType ? [els] : [].slice.call(els || [])).forEach(function(el){ if(el) el.setAttribute('data-fl-sub', o.mode); });
      paint();
      return f;
    };
    f.reset = function(){ real.reset(); doneBy = {}; return f; };
    f.modes = function(m){
      segO = m; sub = m.value || m.items[0].value;
      var items = m.items.filter(function(it){ return it.value === 'test'; }).concat(m.items.filter(function(it){ return it.value !== 'test'; }));
      seg = document.createElement('div');
      seg.className = 'fl-sub kt-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'How to practice this loop');
      seg.innerHTML = items.map(function(it){ return '<button type="button" class="fl-subb" data-v="' + esc(it.value) + '" aria-pressed="false">' + esc(LBL[it.value] || it.label) + '</button>'; }).join('');
      seg.addEventListener('click', function(e){ var b = e.target.closest('button[data-v]'); if(!b) return; var v = b.getAttribute('data-v'); if(v === sub) return; sub = v; paint(); if(segO.onChange) segO.onChange(v); quizUrl(); });
      real.add('dock', seg, { mode: 'quiz' });
      real.dock.insertBefore(seg, real.dock.firstChild);
      paint();
      return f;
    };
    f.mode = function(v){ if(v == null) return sub; sub = v; paint(); return f; };
    f.modeBar = function(on){ if(seg) seg.hidden = !on; return f; };
    f.hint = function(){ return null; };
    f.caption = function(html, m){ capBy[m || '*'] = html || ''; if(!m || m === sub) paint(); return f; };
    f.pills = function(items, side, m){ pillBy[m || sub] = items || []; if(!m || m === sub) paint(); return f; };
    f.done = function(d, m){ doneBy[m || sub] = d || false; if(!m || m === sub) paint(); return f; };
    f.mirror = function(el, m, fallback){
      if(!el) return f;
      function up(){ var h = el.innerHTML.trim(); capBy[m || '*'] = h || fallback || ''; if(!m || m === sub) paint(); }
      if(window.MutationObserver) new MutationObserver(up).observe(el, { childList: true, characterData: true, subtree: true });
      up();
      return f;
    };
    return f;
  }
  function Q(){ return S ? document : app; }

  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function core(){ return window.AnpCore || null; }
  function cur(){ return window.AnpCurriculum || { chapters: [], topics: [] }; }
  function base(){ return window.ANP_BASE || '../'; }
  function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function param(k){ try{ return new URLSearchParams(window.location.search).get(k); }catch(e){ return null; } }
  function topicOf(id){ var ts = cur().topics; for(var i = 0; i < ts.length; i++) if(ts[i].id === id) return ts[i]; return { id: id, title: id, chapter: '' }; }
  function chapterOf(id){ var cs = cur().chapters; for(var i = 0; i < cs.length; i++) if(cs[i].id === id) return cs[i]; return { id: id, title: id }; }
  function report(id){ return window.LevlReport ? window.LevlReport.button('anp', id) : ''; }
  function focusEl(el){ if(!el) return; if(!el.hasAttribute('tabindex') && !/^(BUTTON|A|SELECT|INPUT)$/.test(el.tagName)) el.setAttribute('tabindex', '-1'); el.focus(); }
  // Slot names in running text: lower case, except the fixed label "Receptor (sensor)".
  function lower(k){ return k === 'sensor' ? LABELS[k] : LABELS[k].toLowerCase(); }
  function itemBase(l){ return 'feedback-loops:' + l.id + ':'; }

  /* ------------------------------------------------------------ load */
  app.classList.add('fl-app');
  app.innerHTML = '<p class="fl-loading anp-hint">Loading feedback loops…</p>';
  if(S){
    S.root.classList.add('fl-ls');
    S.caption('Loading feedback loops…');
    S.modes({ items: [{ value: 'live', label: 'Watch it work' }, { value: 'test', label: 'Test yourself' }], value: startTab,
      onChange: function(v){ if(showTabNow) showTabNow(v); } });
  }
  fetch(app.getAttribute('data-src') || (base() + 'data/tools/feedback-loops.json'))
    .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
    .then(init)
    .catch(function(){ if(S){ S.suspend(true); app.classList.remove('kt-staging'); } app.innerHTML = '<p class="anp-hint">The loops could not be loaded. Check your connection and reload the page.</p>'; });

  function init(data){
    DATA = data;
    DATA.loops.forEach(function(l){ l.chapter = topicOf(l.topic).chapter; });
    var ch = param('chapter'), tp = param('topic'), one = param('id');
    if(V2){
      EX = window.AnpLoopExplore.build({ data: DATA, base: base(), studio: SS, onQuiz: function(id){
        var l = DATA.loops.filter(function(x){ return x.id === id; })[0]; if(!l) return;
        qChosen = true; queue = [l]; qi = 0; startTab = 'test'; renderLoop(); KIT.go('quiz'); quizUrl();
      } });
      if(EX) KIT = window.AnpToolKit.kit2(SS, { stage: EX.stage, ref: EX.ref, onShow: function(m, user){
        EX.shown(m === 'explore');
        if(m === 'quiz') setTimeout(fitLive, 0);
        if(m === 'explore' && activeLive) activeLive.stop();
        if(!user) return;
        if(m === 'quiz' && !qChosen){
          var want = EX.loopOf(EX.tab()), l = DATA.loops.filter(function(x){ return x.id === want; })[0];
          if(l && (!queue[qi] || queue[qi].id !== l.id)){ var k = -1; queue.forEach(function(x, i){ if(x.id === l.id) k = i; }); if(k < 0){ queue = [l]; k = 0; } qi = k; renderLoop(); }
          qChosen = true;
        }
        if(m === 'quiz') quizUrl(); else { try{ history.replaceState(null, '', location.pathname + '#explore/' + EX.tab()); }catch(e){} }
      } });
      if(!KIT){ V2 = false; S = SS; }
    }
    if(tp && DATA.loops.some(function(l){ return l.topic === tp; })){ filterTopic = tp; filterCh = topicOf(tp).chapter; }
    else if(ch && DATA.loops.some(function(l){ return l.chapter === ch; })) filterCh = ch;
    var direct = one && DATA.loops.filter(function(l){ return l.id === one; })[0];
    /* v2: which mode a link opens. ?id=<loop> and ?mode=test: Test yourself, as the old links did. #explore/<tab>:
       that Explore screen. ?topic= or ?chapter= with a drawn screen: Explore on it (Test yourself holds the filtered
       list as before); with none: Test yourself. No link: Explore. */
    var h = (location.hash || '').replace(/^#/, '').split('/'), tab = null, quiz = false;
    if(V2){
      if(direct || param('mode') === 'test' || param('mode') === 'live'){ quiz = true; qChosen = true; }
      else if(h[0] === 'explore') tab = EX.tabFor({ tab: h[1] });
      else if(tp || ch){ tab = EX.tabFor({ topic: tp, chapter: ch, topicOf: topicOf }); quiz = !tab; qChosen = quiz; }
      if(tab) EX.tab(tab);
    }
    if(direct){ queue = [direct]; qi = 0; renderLoop(); }
    else {
      queue = visible(); qi = nextUnfinished(queue);
      if(V2 && tab && !(tp || ch)){ var w = EX.loopOf(tab), k = -1; queue.forEach(function(x, i){ if(x.id === w) k = i; }); if(k > -1) qi = k; }
      if(queue.length) renderLoop(); else renderList();
    }
    if(V2) KIT.go(quiz ? 'quiz' : 'explore');
  }
  function quizUrl(){
    if(!V2) return;
    var l = queue[qi];
    try{ history.replaceState(null, '', location.pathname + (l ? '?id=' + encodeURIComponent(l.id) + (startTab === 'test' ? '&mode=test' : '&mode=live') : '')); }catch(e){}
  }
  // The first loop in the list not yet built fully right, else the first.
  function nextUnfinished(list){
    for(var i = 0; i < list.length; i++){ var last = lastScore(list[i]); if(!last || last.right < last.total) return i; }
    return 0;
  }

  function visible(){
    return DATA.loops.filter(function(l){ return (!filterCh || l.chapter === filterCh) && (!filterTopic || l.topic === filterTopic); });
  }
  function lastScore(l){
    var c = core(); if(!c) return null;
    var q = c.load().q, ids = SLOTS.concat(['kind', 'failure']), n = 0, right = 0;
    ids.forEach(function(k){ var r = q[itemBase(l) + k]; if(r && r.n){ n++; if(r.right) right++; } });
    return n === ids.length ? { right: right, total: n } : null;
  }

  /* ------------------------------------------------------------ list */
  function renderList(){
    stopLive();
    var chs = [];
    DATA.loops.forEach(function(l){ if(chs.indexOf(l.chapter) < 0) chs.push(l.chapter); });
    var list = visible();
    if(S) S.reset();
    app.innerHTML =
      '<section class="fl-panel" aria-labelledby="fl-list-h">' +
        '<h2 id="fl-list-h" class="fl-h2">Pick a loop to build</h2>' +
        '<p class="fl-intro">Every feedback loop in your body has the same seven parts. Watch a loop work: push its variable off and see each part answer, or cut one part and see what goes wrong. Then test yourself: put each card in its slot, decide whether the loop is negative or positive feedback, and predict what happens when one part fails.</p>' +
        '<div class="fl-seg" role="group" aria-label="Chapter">' +
          '<button type="button" data-ch="" aria-pressed="' + (!filterCh) + '">All loops</button>' +
          chs.map(function(c){ return '<button type="button" data-ch="' + esc(c) + '" aria-pressed="' + (filterCh === c) + '">' + esc(chapterOf(c).title) + '</button>'; }).join('') +
        '</div>' +
        (filterTopic ? '<p class="anp-small">Showing loops for <b>' + esc(topicOf(filterTopic).title) + '</b>. <button type="button" class="link-quiet fl-clear">Show all</button></p>' : '') +
        '<ul class="fl-list">' + list.map(function(l){
          var last = lastScore(l);
          return '<li><button type="button" class="fl-pick" data-id="' + esc(l.id) + '"><span class="fl-pick-t">' + esc(l.title) + '</span>' +
            '<span class="fl-pick-m">' + esc(topicOf(l.topic).title) + '</span>' +
            (last ? '<span class="fl-pick-s' + (last.right === last.total ? ' full' : '') + '">Last build: ' + last.right + ' of ' + last.total + '</span>' : '') + '</button></li>';
        }).join('') + '</ul>' +
        '<div class="fl-startrow"><button type="button" class="btn-press fl-all">Test yourself on all ' + list.length + ' in order</button></div>' +
      '</section>' +
      '<section class="fl-panel" aria-labelledby="fl-parts-h">' +
        '<h2 id="fl-parts-h" class="fl-h3">The seven slots</h2>' +
        '<ol class="fl-parts">' + SLOTS.map(function(k){ return '<li class="fl-part-' + k + '">' + esc(LABELS[k]) + '</li>'; }).join('') + '</ol>' +
        '<p class="anp-small">Afferent means carried toward the control center; efferent means carried away from it. The response feeds back on the stimulus.</p>' +
      '</section>';
    Q().querySelectorAll('[data-ch]').forEach(function(b){
      b.addEventListener('click', function(){ filterCh = b.getAttribute('data-ch'); filterTopic = ''; renderList(); focusEl(Q().querySelector('[data-ch="' + filterCh + '"]')); });
    });
    var clear = Q().querySelector('.fl-clear');
    if(clear) clear.addEventListener('click', function(){ filterTopic = ''; filterCh = ''; renderList(); });
    Q().querySelectorAll('.fl-pick').forEach(function(b){
      b.addEventListener('click', function(){ var id = b.getAttribute('data-id'); queue = DATA.loops.filter(function(l){ return l.id === id; }); qi = 0; renderLoop(); });
    });
    Q().querySelector('.fl-all').addEventListener('click', function(){ queue = visible(); qi = 0; startTab = 'test'; renderLoop(); });
    if(S) studioList();
  }
  function kit(){ return window.AnpToolKit || null; }
  function addPicker(l){
    var K = kit(), host = Q().querySelector('.fl-pickhost');
    if(!K || !host) return;
    var chs = [];
    DATA.loops.forEach(function(x){ if(chs.indexOf(x.chapter) < 0) chs.push(x.chapter); });
    K.picker(host, {
      label: 'Loop', noun: 'loops', current: l.id, allLabel: 'All loops by chapter, and the seven slots',
      groups: chs.map(function(c){ return { title: chapterOf(c).title, items: DATA.loops.filter(function(x){ return x.chapter === c; }).map(function(x){
        var last = lastScore(x);
        return { id: x.id, title: x.title, meta: topicOf(x.topic).title, done: !!(last && last.right === last.total) };
      }) }; }),
      onPick: function(id){
        var k = -1; queue.forEach(function(x, i){ if(x.id === id) k = i; });
        if(k < 0){ queue = DATA.loops.filter(function(x){ return x.id === id; }); k = 0; }
        qi = k; renderLoop(); focusEl(Q().querySelector('.fl-title'));
      },
      onAll: function(){ renderList(); focusEl(Q().querySelector('#fl-list-h')); }
    });
  }

  /* ------------------------------------------------------------ one loop */
  function renderLoop(){
    stopLive();
    var l = queue[qi], n = queue.length, t = topicOf(l.topic);
    // Cards show short labels (tool audit 2026-10); "Show full sentences" swaps in the full text.
    var cards = SLOTS.map(function(k){ return { id: k, text: l.slots[k].text, short: l.slots[k].short, why: l.slots[k].why, slot: k }; })
      .concat((l.distractors || []).map(function(d, i){ return { id: 'x' + i, text: d.text, short: d.short || d.text, why: d.why, slot: null }; }));
    var full = false, tries = 0, lock = {}, hinting = false;
    function cardLabel(c){ return full ? c.text : c.short; }
    cards = shuffle(cards);
    var placed = {};    // slot -> card id
    var active = 0;     // index into SLOTS of the slot being filled, or -1
    var score = { right: 0, total: 0 };
    var p = 'fl' + (++uid);
    if(S) S.reset();
    var topicLink = t.built ? '<a class="fl-tag" href="' + esc(base() + 'lessons/' + t.id + '.html') + '">' + esc(t.title) + '</a>' : '<span class="fl-tag">' + esc(t.title) + '</span>';
    app.innerHTML =
      '<div class="fl-pickhost"></div>' +
      '<div class="fl-progress"><span class="anp-small">' + (n > 1 ? 'Loop ' + (qi + 1) + ' of ' + n : 'Feedback loop') + '</span>' +
        '<div class="track thin" aria-hidden="true"><i style="width:' + Math.round(100 * qi / n) + '%"></i></div>' +
        '<button type="button" class="link-quiet fl-back">All loops</button></div>' +
      '<article class="fl-card" aria-labelledby="' + p + '-t">' +
        '<div class="fl-meta">' + topicLink + '</div>' +
        '<h2 class="fl-title" id="' + p + '-t" tabindex="-1">' + esc(l.title) + '</h2>' +
        '<div class="fl-tabs kt-seg" role="tablist" aria-label="Mode">' +
          '<button type="button" role="tab" id="' + p + '-tab-live" aria-controls="' + p + '-live" aria-selected="true">Watch it work</button>' +
          '<button type="button" role="tab" id="' + p + '-tab-test" aria-controls="' + p + '-test" aria-selected="false" tabindex="-1">Test yourself</button>' +
        '</div>' +
        '<section class="fl-livepanel" role="tabpanel" id="' + p + '-live" aria-labelledby="' + p + '-tab-live">' + liveHtml(l, p) + '</section>' +
        '<section class="fl-testpanel" role="tabpanel" id="' + p + '-test" aria-labelledby="' + p + '-tab-test" hidden>' +
        '<p class="fl-scenario">' + esc(l.scenario) + '</p>' +
        '<ol class="fl-stepper" aria-label="Steps"><li class="is-on" data-step="1">Build</li><li data-step="2">Classify</li><li data-step="3">Predict a failure</li></ol>' +
        '<section class="fl-build" aria-labelledby="' + p + '-b">' +
          '<h3 class="fl-h3" id="' + p + '-b">Step 1: build the loop</h3>' +
          '<p class="kt-first fl-how">Tap a card to put it in the highlighted slot.</p>' +
          (kit() ? kit().why('<p>Choose a slot, then the card that belongs in it. The next empty slot is chosen for you. Some cards belong in no slot. Tap a filled slot to empty it.</p>', { label: 'How it works' }) : '') +
          '<div class="fl-board">' +
            '<ol class="fl-slots">' + SLOTS.map(function(k, i){
              return '<li class="fl-slotrow fl-r-' + k + '" data-slot="' + k + '"><button type="button" class="fl-slot fl-s-' + k + ' fl-n-' + ROLE[k] + '" data-i="' + i + '" aria-pressed="false">' +
                '<span class="fl-sic" aria-hidden="true"><svg viewBox="0 0 24 24" class="fl-ic-g">' + TICON[k] + '</svg></span><span class="fl-slot-body"><span class="fl-slot-l"><span class="fl-slot-n" aria-hidden="true">' + (i + 1) + '</span>' + esc(LABELS[k]) + '</span><span class="fl-slot-v"></span></span></button>' +
                '<div class="fl-slot-fb" hidden></div></li>';
            }).join('') + '</ol>' +
            '<div class="fl-poolwrap"><div class="fl-pool-top"><h4 class="fl-pool-h" id="' + p + '-pool">Cards</h4><button type="button" class="link-quiet fl-full" aria-pressed="false">Show full sentences</button></div><div class="fl-pool" data-ls-answer role="group" aria-labelledby="' + p + '-pool"></div></div>' +
          '</div>' +
          '<div class="fl-actions"><button type="button" class="btn-press sm fl-check" disabled>Check the loop</button><button type="button" class="btn-outline fl-reset">Clear all</button></div>' +
          '<div class="fl-hint" role="status" hidden></div>' +
          '<p class="fl-live anp-small" role="status" aria-live="polite"></p>' +
        '</section>' +
        '<section class="fl-classify" aria-labelledby="' + p + '-c" hidden></section>' +
        '<section class="fl-failure" aria-labelledby="' + p + '-f" hidden></section>' +
        '<section class="fl-done" hidden></section>' +
        '</section>' +
      '</article>';

    var build = Q().querySelector('.fl-build'), pool = Q().querySelector('.fl-pool'), live = Q().querySelector('.fl-live');
    var checkBtn = Q().querySelector('.fl-check');
    Q().querySelector('.fl-back').addEventListener('click', renderList);
    addPicker(l);
    var liveCtl = activeLive = mountLive(l, Q().querySelector('.fl-livepanel'), p);
    tabs(Q().querySelector('.fl-tabs'));
    if(S) studioLoop(l, p);
    if(V2) setTimeout(fitLive, 0);
    showTabNow = showTab;
    if(startTab === 'test') showTab('test'); else if(S) S.mode('live');

    function showTab(which){
      startTab = which;
      Q().querySelectorAll('.fl-tabs [role="tab"]').forEach(function(t){
        var on = t.id === p + '-tab-' + which;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      });
      Q().querySelector('.fl-livepanel').hidden = which !== 'live';
      Q().querySelector('.fl-testpanel').hidden = which !== 'test';
      if(which === 'test') liveCtl.stop();
      if(S) S.mode(which);
    }
    function tabs(bar){
      var ts = [].slice.call(bar.querySelectorAll('[role="tab"]'));
      ts.forEach(function(t, i){
        t.addEventListener('click', function(){ showTab(t.id.slice(t.id.lastIndexOf('-') + 1)); });
        t.addEventListener('keydown', function(e){
          var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if(!d) return;
          e.preventDefault();
          var n = ts[(i + d + ts.length) % ts.length]; n.click(); n.focus();
        });
      });
    }
    function cardById(id){ for(var i = 0; i < cards.length; i++) if(cards[i].id === id) return cards[i]; return null; }
    function used(id){ for(var k in placed) if(placed[k] === id) return true; return false; }
    function nextEmpty(from){
      for(var d = 0; d < SLOTS.length; d++){ var i = (from + d) % SLOTS.length; if(!placed[SLOTS[i]]) return i; }
      return -1;
    }
    function paint(){
      Q().querySelectorAll('.fl-slot').forEach(function(b, i){
        var k = SLOTS[i], c = placed[k] ? cardById(placed[k]) : null;
        b.setAttribute('aria-pressed', String(i === active));
        b.classList.toggle('is-filled', !!c);
        if(!b.disabled) b.querySelector('.fl-slot-v').textContent = c ? cardLabel(c) : (i === active ? 'Tap a card below' : 'Empty');
        b.setAttribute('aria-label', LABELS[k] + ': ' + (c ? c.text + '. Activate to empty this slot.' : (i === active ? 'empty, choosing now.' : 'empty.')));
      });
      pool.innerHTML = cards.filter(function(c){ return !used(c.id); }).map(function(c){
        return '<button type="button" class="fl-tile" data-card="' + esc(c.id) + '"' + (full ? '' : ' title="' + esc(c.text) + '"') + '>' + esc(cardLabel(c)) + '</button>';
      }).join('') || '<p class="anp-small fl-pool-empty">Every slot is filled. Check the loop, or tap a slot to change it.</p>';
      pool.querySelectorAll('.fl-tile').forEach(function(tb){ tb.addEventListener('click', function(){ place(tb.getAttribute('data-card')); }); });
      var filled = SLOTS.filter(function(k){ return placed[k]; }).length;
      checkBtn.disabled = filled < SLOTS.length || hinting;
      // In the studio the slots scroll on the stage: keep the one being filled in view.
      var on = S && Q().querySelector('.fl-slot[aria-pressed="true"]');
      if(on && on.scrollIntoView && on.offsetParent) on.scrollIntoView({ block: 'nearest' });
    }
    function place(cardId){
      if(active < 0) active = nextEmpty(0);
      if(active < 0) return;
      var k = SLOTS[active], pos = [].indexOf.call(pool.querySelectorAll('.fl-tile'), pool.querySelector('[data-card="' + cardId + '"]'));
      placed[k] = cardId;
      var nx = nextEmpty(active + 1);
      live.textContent = 'Placed in ' + LABELS[k] + '. ' + (nx > -1 ? 'Now choosing: ' + LABELS[SLOTS[nx]] + '.' : 'All seven slots are filled.');
      active = nx;
      paint();
      var tiles = pool.querySelectorAll('.fl-tile');
      if(tiles.length) tiles[Math.min(Math.max(pos, 0), tiles.length - 1)].focus(); else checkBtn.focus();
    }
    Q().querySelectorAll('.fl-slot').forEach(function(b, i){
      b.addEventListener('click', function(){
        if(build.classList.contains('is-done') || hinting) return;
        var k = SLOTS[i];
        if(lock[k]) return;
        if(placed[k]){ delete placed[k]; live.textContent = LABELS[k] + ' emptied. Choose a card for it.'; }
        else live.textContent = 'Choosing a card for ' + LABELS[k] + '.';
        active = i;
        paint();
        b.focus();
      });
    });
    Q().querySelector('.fl-reset').addEventListener('click', function(){ SLOTS.forEach(function(k){ if(!lock[k]) delete placed[k]; }); active = nextEmpty(0); live.textContent = 'All slots emptied.'; paint(); });
    Q().querySelector('.fl-full').addEventListener('click', function(){ full = !full; this.setAttribute('aria-pressed', String(full)); this.textContent = full ? 'Show short labels' : 'Show full sentences'; paint(); });
    paint();
    if(booted) focusEl(Q().querySelector('.fl-title'));
    booted = true;

    /* Check: the first check is the one recorded (misses reach review, as
       before). A first miss keeps the right slots, marks the wrong ones and
       gives one method hint, with Try again or Show the answer. The second
       check, or Show the answer, reveals every slot: the card placed, struck
       through where it was wrong, with the right one beside it. */
    var firstRight = 0;
    checkBtn.addEventListener('click', function(){
      if(hinting) return;
      tries++;
      var right = 0, wrong = [];
      SLOTS.forEach(function(k){ var c = cardById(placed[k]); if(c && c.slot === k) right++; else wrong.push(k); });
      if(tries === 1){
        firstRight = right;
        score.right += right; score.total += SLOTS.length;
        if(core()) core().toolResult(KIND, SLOTS.map(function(k){ var c = cardById(placed[k]); return item(l, k, c && c.slot === k, 'apply', 1); }));
        if(window.LevlSound && window.LevlSound.answer) try{ window.LevlSound.answer(right === SLOTS.length); }catch(e){}
      }
      if(right < SLOTS.length && tries === 1) return hint(wrong);
      reveal();
    });
    var SLOT_HINT = {
      stimulus: 'The stimulus is the change in the variable itself, before anything detects it.',
      sensor: 'The receptor (sensor) is what detects that change: a sensory receptor, or a cell that senses it directly.',
      afferent: 'The afferent pathway carries the information toward the control center: nerves, a hormone or a local signal. When the sensing cells are the control center, it reads "None".',
      control: 'The control center compares the variable with its set point and sends out the command.',
      efferent: 'The efferent pathway carries the command away from the control center to the effector: nerves, a hormone in the blood, or a signal inside or between cells.',
      effector: 'The effector is the muscle, gland or cell that carries out the command.',
      response: 'The response is what the effector does to the variable.'
    };
    function hint(wrong){
      hinting = true; active = -1;
      SLOTS.forEach(function(k){
        var row = Q().querySelector('.fl-slotrow[data-slot="' + k + '"]'), ok = wrong.indexOf(k) < 0;
        row.classList.add(ok ? 'is-ok' : 'is-no');
        if(ok){ lock[k] = true; var b = row.querySelector('.fl-slot'); b.disabled = true; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', LABELS[k] + ': ' + cardById(placed[k]).text + '. Right.'); }
      });
      var stray = wrong.some(function(k){ var c = cardById(placed[k]); return c && !c.slot; });
      var hb = Q().querySelector('.fl-hint');
      hb.innerHTML = '<p><b>' + (SLOTS.length - wrong.length) + ' of 7 right.</b> The green slots stay; the red ones need another card. ' +
        (stray ? 'One of your cards belongs in no slot of this loop. ' : '') +
        '<span class="fl-hint-m">Hint for the ' + esc(lower(wrong[0])) + ': ' + esc(SLOT_HINT[wrong[0]]) + '</span></p>' +
        '<div class="fl-hint-btns"><button type="button" class="btn-press sm fl-retry">Try again</button><button type="button" class="btn-outline fl-reveal">Show the answer</button></div>';
      hb.hidden = false;
      paint();
      (S ? S.root : app).classList.add('fl-hinting');
      if(S) S.caption('Read the hint, then try again or show the answer.', 'test');
      hb.querySelector('.fl-retry').addEventListener('click', function(){
        hinting = false; hb.hidden = true; (S ? S.root : app).classList.remove('fl-hinting');
        wrong.forEach(function(k){ delete placed[k]; Q().querySelector('.fl-slotrow[data-slot="' + k + '"]').classList.remove('is-no'); });
        active = nextEmpty(0);
        live.textContent = 'Fill the red slots again. Now choosing: ' + LABELS[SLOTS[active]] + '.';
        if(S) S.caption('Fill the empty slots again, then check.', 'test');
        paint();
        var t = pool.querySelector('.fl-tile'); if(t) t.focus();
      });
      hb.querySelector('.fl-reveal').addEventListener('click', function(){ hinting = false; hb.hidden = true; (S ? S.root : app).classList.remove('fl-hinting'); reveal(); });
      try{ hb.querySelector('.fl-retry').focus({ preventScroll: true }); }catch(e){ hb.querySelector('.fl-retry').focus(); }
    }
    function reveal(){
      build.classList.add('is-done');
      active = -1;
      var list = document.createElement('ol');
      list.className = 'fl-fblist';
      SLOTS.forEach(function(k){
        var c = cardById(placed[k]), ok = c && c.slot === k;
        var row = Q().querySelector('.fl-slotrow[data-slot="' + k + '"]');
        var btn = row.querySelector('.fl-slot');
        btn.disabled = true;
        btn.setAttribute('aria-pressed', 'false');
        row.classList.remove('is-ok', 'is-no');
        row.classList.add(ok ? 'is-ok' : 'is-no');
        // on the loop: yours struck through where it was wrong, the right card beside it
        btn.querySelector('.fl-slot-v').innerHTML = ok ? esc(l.slots[k].short) : (c ? '<s class="fl-yours">' + esc(c.short) + '</s> ' : '') + '<span class="fl-right">' + esc(l.slots[k].short) + '</span>';
        btn.setAttribute('aria-label', LABELS[k] + ': ' + (ok ? l.slots[k].text + '. Right.' : (c ? 'you placed ' + c.text + '; ' : '') + 'it is ' + l.slots[k].text + '.'));
        var fb = row.querySelector('.fl-slot-fb');
        var wrongWhy = !c ? '' : c.slot ? 'That card is the ' + lower(c.slot) + ' of this loop, not the ' + lower(k) + '.' : c.why;
        var li = document.createElement('li');
        li.className = ok ? 'is-ok' : 'is-no';
        li.innerHTML = '<b class="fl-fb-k">' + esc(LABELS[k]) + '</b>' + (ok
          ? '<p><b class="ok">✓ Right.</b> ' + esc(l.slots[k].why) + '</p>'
          : '<p><b class="no">✗ Not this card.</b> ' + esc(wrongWhy) + '</p><p><b>Belongs here:</b> ' + esc(l.slots[k].text) + '. ' + esc(l.slots[k].why) + '</p>') +
          '<div class="fl-report">' + report(itemBase(l) + k) + '</div>';
        list.appendChild(li);
        if(fb) fb.parentNode.removeChild(fb);
      });
      pool.parentNode.hidden = true;
      Q().querySelector('.fl-how').hidden = true;
      var hw = Q().querySelector('.fl-build > .kt-why'); if(hw) hw.hidden = true;
      Q().querySelector('.fl-actions').hidden = true;
      live.textContent = firstRight + ' of 7 slots right' + (tries > 1 ? ' on the first check' : '') + '.';
      live.classList.add('fl-live-score');
      var det = document.createElement('details');
      det.className = 'kt-more fl-fbwrap';
      det.innerHTML = '<summary>Slot by slot: why each card goes where it does</summary>';
      det.appendChild(list);
      if(firstRight < SLOTS.length) det.open = true;
      live.parentNode.insertBefore(det, live.nextSibling);
      stepper(2);
      renderClassify();
    }

    function renderClassify(){
      var sec = Q().querySelector('.fl-classify');
      sec.innerHTML = '<h3 class="fl-h3" id="' + p + '-c" tabindex="-1">Step 2: what kind of loop is it?</h3>' +
        '<p class="anp-small">Does the response oppose the stimulus, or make it stronger?</p>' +
        '<div class="fl-choices" role="group" aria-labelledby="' + p + '-c"><button type="button" class="fl-choice" data-k="negative">Negative feedback</button><button type="button" class="fl-choice" data-k="positive">Positive feedback</button></div>' +
        '<div class="fl-cfb" hidden></div>';
      sec.hidden = false;
      focusEl(sec.querySelector('h3'));
      sec.querySelectorAll('.fl-choice').forEach(function(b){
        b.addEventListener('click', function(){
          var pick = b.getAttribute('data-k'), ok = pick === l.kind;
          sec.querySelectorAll('.fl-choice').forEach(function(x){
            x.disabled = true;
            if(x.getAttribute('data-k') === l.kind) x.classList.add('is-right');
            else if(x === b) x.classList.add('is-wrong');
          });
          score.right += ok ? 1 : 0; score.total++;
          if(core()) core().toolResult(KIND, [item(l, 'kind', ok, 'apply', 1)]);
          var fb = sec.querySelector('.fl-cfb');
          fb.innerHTML = '<p><b class="' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ Right.' : '✗ Not quite.') + '</b> ' + esc(l.classify) + '</p><div class="fl-report">' + report(itemBase(l) + 'kind') + '</div>';
          fb.hidden = false;
          stepper(3);
          renderFailure();
        });
      });
    }

    function renderFailure(){
      var f = l.failure, sec = Q().querySelector('.fl-failure');
      var opts = shuffle(f.options.map(function(o, i){ return { o: o, i: i }; }));
      sec.innerHTML = '<h3 class="fl-h3" id="' + p + '-f" tabindex="-1">Step 3: when the ' + esc(lower(f.part)) + ' fails</h3>' +
        '<p class="fl-q">' + esc(f.q) + '</p>' +
        '<div class="fl-opts" role="group" aria-labelledby="' + p + '-f">' + opts.map(function(x){ return '<button type="button" class="fl-opt" data-i="' + x.i + '">' + esc(x.o.text) + '</button>'; }).join('') + '</div>';
      sec.hidden = false;
      focusEl(sec.querySelector('h3'));
      sec.querySelectorAll('.fl-opt').forEach(function(b){
        b.addEventListener('click', function(){
          var pick = +b.getAttribute('data-i'), ok = pick === f.correct;
          sec.querySelectorAll('.fl-opt').forEach(function(x){
            var i = +x.getAttribute('data-i');
            x.disabled = true;
            if(i === f.correct) x.classList.add('is-right'); else if(i === pick) x.classList.add('is-wrong');
            x.insertAdjacentHTML('beforeend', '<span class="fl-opt-why">' + esc(f.options[i].why) + '</span>');
          });
          sec.insertAdjacentHTML('beforeend', '<div class="fl-report">' + report(itemBase(l) + 'failure') + '</div>');
          score.right += ok ? 1 : 0; score.total++;
          if(core()){
            core().toolResult(KIND, [item(l, 'failure', ok, 'analyze', 2)]);
            core().event('anp-loop-complete', { loop: l.id, correct: score.right, total: score.total });
          }
          if(window.LevlSound && window.LevlSound.answer) try{ window.LevlSound.answer(ok); }catch(e){}
          renderDone();
        });
      });
    }

    function renderDone(){
      var sec = Q().querySelector('.fl-done'), more = qi < queue.length - 1;
      sec.innerHTML = '<h3 class="fl-h3" tabindex="-1">The finished loop</h3>' +
        '<figure class="anp-fig fl-figure">' + loopSvg(l) + '<figcaption>Arrows mean “causes”. Afferent parts carry information toward the control center; efferent parts carry commands away from it. The response feeds back on the stimulus.</figcaption></figure>' +
        '<p class="fl-final" role="status"><b>' + score.right + ' of ' + score.total + '</b> right on this loop.' + (score.right < score.total ? ' Missed parts are in your review queue.' : '') + '</p>' +
        '<div class="fl-after-btns">' +
          (more ? '<button type="button" class="btn-press sm fl-next">Next loop</button>' : '') +
          '<button type="button" class="btn-outline fl-again">Build it again</button>' +
          '<button type="button" class="' + (more ? 'link-quiet' : 'btn-press sm') + ' fl-list-btn">All loops</button>' +
        '</div>';
      sec.hidden = false;
      if(kit()) kit().strip(sec, { topic: l.topic, text: l.title + ' ' + l.scenario + ' ' + SLOTS.map(function(k){ return l.slots[k].text; }).join(' ') });
      if(S){
        // The finished loop is the picture now; the slots and their feedback stay below it.
        var fig = sec.querySelector('.fl-figure');
        S.put('stage', fig, { mode: 'test', first: true });
        var tt = Q().querySelector('.fl-title'); if(tt) S.stage.insertBefore(tt, S.stage.firstChild);
        S.stage.scrollTop = 0;
        if(sec.scrollIntoView) sec.scrollIntoView({ block: 'start' });
        S.caption('<b>' + score.right + ' of ' + score.total + '</b> right on this loop.' + (score.right < score.total ? ' Missed parts are in your review queue.' : ' The finished loop is on the left.'), 'test');
        S.pills([{ html: score.right + ' of ' + score.total, tone: score.right === score.total ? 'good' : 'warn' }], 'right', 'test');
        /* The finished card (standard frame): the score, then the loop's own buttons (Next loop, Build it again, All
           loops); the finished loop and the slots stay on the stage. */
        if(S.done){
          var bt = function(sel){ var b = sec.querySelector(sel); return b ? { label: b.textContent.trim(), onClick: function(){ b.click(); } } : null; };
          S.done({ kicker: 'Loop built', title: score.right + ' of ' + score.total + ' right on this loop',
            text: score.right < score.total ? 'Missed parts are in your review queue.' : 'Every part in its place.',
            next: bt('.fl-next') || bt('.fl-again'), links: [bt('.fl-next') ? bt('.fl-again') : null, bt('.fl-list-btn')].filter(Boolean) }, 'test');
        }
      }
      var nx = sec.querySelector('.fl-next');
      if(nx) nx.addEventListener('click', function(){ qi++; renderLoop(); window.scrollTo(0, 0); });
      sec.querySelector('.fl-again').addEventListener('click', function(){ startTab = 'test'; renderLoop(); window.scrollTo(0, 0); });
      sec.querySelector('.fl-list-btn').addEventListener('click', function(){ renderList(); window.scrollTo(0, 0); });
    }

    function stepper(n){
      if(S) S.caption(n === 2 ? '<b>' + score.right + ' of 7</b> slots right. Now: does the response oppose the stimulus, or make it stronger?'
        : n === 3 ? 'Last step: what happens when the <b>' + esc(lower(l.failure.part)) + '</b> fails?' : '', 'test');
      Q().querySelectorAll('.fl-stepper li').forEach(function(li){
        var s = +li.getAttribute('data-step');
        li.classList.toggle('is-on', s === n);
        li.classList.toggle('is-done', s < n);
      });
    }
  }

  /* ------------------------------------------------------------ Tool Studio
     Watch it work: the gauge over the ring is the stage; Stimulus (and the
     set point shift) and Reset are the controls, "Cut a part" a quiet row
     below them, the loop picker last. Test yourself: the seven slots are the
     stage (feedback lands on them, then the finished ring above them); the
     cards, Check, then the classify and failure steps are the dock, one step
     at a time. Why holds how it works and the seven parts; Details the
     loop's topic, its place in the run and All loops. */
  function studioLoop(l, p){
    function $(sel){ return app.querySelector(sel); }
    function box(cls, els){ var d = document.createElement('div'); d.className = cls; els.forEach(function(e){ if(e) d.appendChild(e); }); return d; }
    S.modeBar(true);
    S.pills([], 'right', 'live'); S.pills([], 'right', 'test');
    S.put('stage', $('.fl-title'));
    S.put('stage', box('fl-ls-stage', [$('.fl-gaugefig'), $('.fl-scenefig'), $('.fl-ringfig')]), { mode: 'live' });
    var how = $('.fl-live-how');
    S.mirror($('.fl-now'), 'live', how ? how.innerHTML : '');
    S.put('dock', [$('.fl-live-btns'), $('.fl-cut'), $('.fl-sr')], { mode: 'live' });
    S.put('stage', [$('.fl-scenario'), $('.fl-slots')], { mode: 'test' });
    S.caption($('.fl-how').innerHTML, 'test');
    S.put('dock', [$('.fl-stepper'), $('.fl-poolwrap'), $('.fl-hint'), $('.fl-actions'), $('.fl-live'), $('.fl-classify'), $('.fl-failure'), $('.fl-done')], { mode: 'test' });
    S.put('dock', $('.fl-pickhost'));
    var w1 = document.createElement('div');
    w1.className = 'ls-sec';
    w1.innerHTML = '<h3 class="ls-h">Watch it work</h3><p>' + (how ? esc(how.textContent) : '') + '</p>' +
      '<p>The ring shows the seven parts in order. Each lights up as the signal reaches it; then the response acts back on ' + esc(lowFirst(l.live.variable)) + '.</p>';
    S.put('why', w1, { mode: 'live' });
    var tw = $('.fl-build > .kt-why .kt-why-b');
    var w2 = document.createElement('div');
    w2.className = 'ls-sec';
    w2.innerHTML = '<h3 class="ls-h">How the test works</h3>' + (tw ? tw.innerHTML : '') +
      '<p>Three steps: build the loop, say whether it is negative or positive feedback, then predict what happens when one part fails. Missed parts go into your review queue.</p>';
    S.put('why', w2, { mode: 'test' });
    var hw = $('.fl-build > .kt-why'); if(hw) hw.parentNode.removeChild(hw);
    S.put('why', box('ls-sec', [partsEl()]));
    S.put('details', box('ls-sec fl-ls-det', [$('.fl-meta'), $('.fl-progress')]));
    if(!studioLoop.hinted){
      studioLoop.hinted = true;
      S.hint(startTab === 'test' ? { target: '.fl-pool .fl-tile', text: 'Tap a card to fill the highlighted slot' } : { target: '.ls-dock .fl-push', text: 'Push the variable off, or drag the marker' });
    }
  }
  /* v2: Watch it work is laid out for the stage it is shown in. When Test yourself is opened from Explore the stage was
     hidden while the loop was drawn, so the layout is chosen again each time the stage is shown or resized: below 760 px
     of stage the gauge, drawing and ring stack at full width (the ring's words stay at least 11 px). */
  var fitObs = null;
  function fitLive(){
    var st = document.querySelector('.fl-ls-stage'); if(!st) return;
    var w = st.getBoundingClientRect().width; if(!w) return;
    st.classList.toggle('fl-narrow', w < 760);
    if(window.ResizeObserver && fitObs !== st){ fitObs = st; new ResizeObserver(function(){ var w2 = st.getBoundingClientRect().width; if(w2) st.classList.toggle('fl-narrow', w2 < 760); }).observe(st); }
  }
  function partsEl(){
    var d = document.createElement('div');
    d.innerHTML = '<h3 class="ls-h">The seven slots</h3><ol class="fl-parts">' + SLOTS.map(function(k){ return '<li class="fl-part-' + k + '">' + esc(LABELS[k]) + '</li>'; }).join('') + '</ol>' +
      '<p class="ls-sub">Afferent means carried toward the control center; efferent means carried away from it. The response feeds back on the stimulus.</p>';
    return d;
  }
  function studioList(){
    S.modeBar(false);
    S.pills([], 'right', 'live'); S.pills([], 'right', 'test');
    var panels = app.querySelectorAll('.fl-panel');
    var intro = panels[0].querySelector('.fl-intro');
    S.put('stage', panels[0]);
    if(intro) S.put('why', intro);
    S.put('why', panels[1]);
    S.caption('Pick a loop to watch, or test yourself on all of them in order.', 'live');
    S.caption('Pick a loop to watch, or test yourself on all of them in order.', 'test');
    S.stage.scrollTop = 0;
  }

  function item(l, k, ok, level, diff){
    var t = topicOf(l.topic);
    return { id: itemBase(l) + k, correct: !!ok, topic: l.topic, core: l.core, level: level, diff: Math.min(3, diff + (t.chapter === 'cardiovascular' ? 1 : 0)), group: chapterOf(t.chapter).title };
  }

  /* ------------------------------------------------------------ the live loop
     "Watch it work": the loop's controlled variable sits on a gauge with its
     set point in the middle. Dragging the marker off the set point (only on
     the side this loop answers; the other side is a different loop), or
     pressing the stimulus button, sends a signal round the ring one part at
     a time; then the response acts on the variable. Negative feedback pulls
     it back toward the set point, cycle by cycle; positive feedback pushes it
     further each cycle until the loop's own ending (live.end). The motion is
     qualitative: direction and approach only. Numbers appear only where the
     loop's own text gives them (live.setPoint, live.shift).
     "Cut a part" breaks one part. For the part the loop's failure question
     is about, the gauge follows live.broken (read from that question's right
     answer) and the case and its outcome are shown. For any other part the
     signal stops there and nothing pushes the variable back (a positive loop
     cannot build). A part the loop does not have ("None: same cells") cannot
     be cut, and says why. */
  var sceneWait = null;
  function loadScenes(cb){
    // always after the caller's render has put its parts in the studio (the stage class depends on where they sit)
    if(window.AnpLoopScenes){ setTimeout(cb, 0); return; }
    if(sceneWait){ sceneWait.push(cb); return; }
    sceneWait = [cb];
    var sc = document.createElement('script');
    sc.src = base() + 'assets/tools/loop-scenes.js';
    sc.onload = sc.onerror = function(){ var w = sceneWait; sceneWait = null; if(!window.AnpLoopScenes) sceneWait = null; w.forEach(function(f){ f(); }); };
    document.head.appendChild(sc);
    var ln = document.createElement('link'); ln.rel = 'stylesheet'; ln.href = sc.src.replace(/\.js$/, '.css'); document.head.appendChild(ln);
  }
  function reduced(){ try{ return window.LevlMotion ? window.LevlMotion.reduced() : window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
  function lowFirst(t){ t = String(t); return /^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; }
  function noPart(l, k){ return /^none\b/i.test(l.slots[k].short); }
  var BROKEN_CUT = { uncorrected: 1, worse: 1, stalls: 1, text: 1, never: 0, reset: 0, partial: 0, slower: 0, corrected: 0 };
  function partner(l){
    var v = l.live.variable, best = null;
    DATA.loops.forEach(function(x){
      if(x === l || x.live.variable !== v || x.live.dir === l.live.dir || x.kind !== l.kind) return;
      var score = (x.topic === l.topic ? 2 : 0) + (x.chapter === l.chapter ? 1 : 0);
      if(!best || score > best.s) best = { x: x, s: score };
    });
    return best && best.x;
  }
  function liveHtml(l, p){
    var lv = l.live, pos = l.kind === 'positive';
    var cuts = ['sensor', 'afferent', 'control', 'efferent', 'effector'];
    if(cuts.indexOf(l.failure.part) < 0) cuts = (l.failure.part === 'stimulus' ? [l.failure.part] : []).concat(cuts).concat(l.failure.part === 'response' ? [l.failure.part] : []);
    return '<p class="fl-live-how kt-first">' + (lv.shift ? esc(lv.shift.label) + ', or drag' : 'Drag') + ' the marker off the ' + (pos ? 'starting level' : 'set point') + ', or press Stimulus, and watch each part answer.</p>' +
      '<figure class="anp-fig fl-gaugefig">' + gaugeSvg(l, p) + '</figure>' +
      '<figure class="anp-fig fl-scenefig" hidden></figure>' +
      '<div class="fl-live-btns">' +
        (lv.shift ? '<button type="button" class="btn-press sm fl-shift">' + esc(lv.shift.label) + '</button>' : '') +
        '<button type="button" class="' + (lv.shift ? 'btn-outline' : 'btn-press sm') + ' fl-push"><span class="fl-push-k">Stimulus:</span> ' + esc(l.slots.stimulus.short) + '</button>' +
        '<button type="button" class="link-quiet fl-lreset">Reset</button>' +
      '</div>' +
      '<p class="fl-now" aria-hidden="true"></p>' +
      '<figure class="anp-fig fl-ringfig">' + loopSvg(l, true) + '</figure>' +
      '<details class="kt-more fl-cut"><summary id="' + p + '-cut">Cut a part: what if one breaks?</summary><div class="kt-more-b">' +
        '<p class="anp-small">Break one part, then push the variable again.</p>' +
        '<div class="fl-cutrow" role="group" aria-labelledby="' + p + '-cut">' +
          '<button type="button" class="fl-cutb" data-cut="" aria-pressed="true">Nothing cut</button>' +
          cuts.map(function(k){ return '<button type="button" class="fl-cutb fl-cutb-' + k + '" data-cut="' + k + '" aria-pressed="false">' + esc(LABELS[k]) + (k === l.failure.part ? ' <span class="fl-case">a case</span>' : '') + '</button>'; }).join('') +
        '</div><div class="fl-cutfb" hidden></div>' + (partner(l) ? '<p class="anp-small fl-other">' + (lv.dir === 'up' ? 'A fall' : 'A rise') + ' is answered by another loop: <button type="button" class="link-quiet fl-otherb" data-id="' + esc(partner(l).id) + '">' + esc(partner(l).title) + '</button></p>' : '') + '</div></details>' +
      '<p class="fl-sr" role="status" aria-live="polite"></p>';
  }
  /* The gauge: a track with the set point in the middle. Only the half on the
     side this loop answers is live. */
  var GX0 = 24, GX1 = 316, GC = 170, GY = 66;
  function gaugeSvg(l, p){
    var lv = l.live, up = lv.dir === 'up', pos = l.kind === 'positive';
    var liveX = up ? GC : GX0, liveW = (GX1 - GX0) / 2;
    var sp = lv.setPoint ? lv.setPoint : (pos ? 'Starting level' : 'Set point');
    var ticks = '';
    for(var i = 0; i <= 20; i++){ var tx = GX0 + 8 + (GX1 - GX0 - 16) * i / 20; ticks += '<path class="fl-g-tk' + (i % 5 ? '' : ' big') + '" d="M' + tx.toFixed(1) + ' ' + (GY + 11) + ' V' + (GY + (i % 5 ? 15 : 18)) + '"/>'; }
    var gid = p + '-gg';
    return '<svg class="fl-gauge" viewBox="0 0 340 114" role="group" aria-labelledby="' + p + '-gl">' +
      '<title id="' + p + '-gl">' + esc(lv.variable) + ' gauge</title>' +
      '<defs><linearGradient id="' + gid + '" x1="0" x2="1" y1="0" y2="0">' +
        (up ? '<stop offset="0" class="fl-g-s0"/><stop offset="1" class="fl-g-s1 hi"/>' : '<stop offset="0" class="fl-g-s1 lo"/><stop offset="1" class="fl-g-s0"/>') +
      '</linearGradient><linearGradient id="' + gid + 't" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="fl-g-t0"/><stop offset="1" class="fl-g-t1"/></linearGradient></defs>' +
      '<text class="fl-g-name" x="' + GX0 + '" y="16">' + esc(lv.variable) + '</text>' +
      '<text class="fl-g-state" x="' + GX0 + '" y="34"></text>' +
      '<rect class="fl-g-track" x="' + GX0 + '" y="' + (GY - 8) + '" width="' + (GX1 - GX0) + '" height="16" rx="8" fill="url(#' + gid + 't)"/>' +
      '<rect class="fl-g-live ' + (up ? 'hi' : 'lo') + '" x="' + liveX + '" y="' + (GY - 8) + '" width="' + liveW + '" height="16" rx="8" fill="url(#' + gid + ')"/>' +
      '<rect class="fl-g-gloss" x="' + (GX0 + 6) + '" y="' + (GY - 6) + '" width="' + (GX1 - GX0 - 12) + '" height="4" rx="2"/>' +
      ticks +
      '<g class="fl-g-sp"><path class="fl-g-spline" d="M' + GC + ' ' + (GY - 16) + ' V' + (GY + 20) + '"/><path class="fl-g-sptri" d="M' + (GC - 6) + ' ' + (GY - 22) + ' H' + (GC + 6) + ' L' + GC + ' ' + (GY - 14) + ' Z"/><text class="fl-g-spt" x="' + GC + '" y="' + (GY + 36) + '" text-anchor="middle">' + esc(sp) + '</text></g>' +
      (lv.shift ? '<g class="fl-g-sp0" opacity="0"><path class="fl-g-spline ghost" d="M' + GC + ' ' + (GY - 14) + ' V' + (GY + 14) + '"/><text class="lbl-sm" x="' + GC + '" y="' + (GY + 34) + '" text-anchor="middle">was ' + esc(lv.setPoint) + '</text></g>' : '') +
      '<g class="fl-g-mk" tabindex="0" role="slider" aria-label="' + esc(lv.variable) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
        '<rect class="fl-g-hit" x="-22" y="' + (GY - 30) + '" width="44" height="60" fill="transparent"/>' +
        '<path class="fl-g-ptr" d="M0 ' + (GY - 24) + ' V' + (GY + 8) + '"/><circle class="fl-g-halo" cx="0" cy="' + GY + '" r="16"/><circle class="fl-g-dot" cx="0" cy="' + GY + '" r="11"/><path class="fl-g-grip" d="M-3 ' + (GY - 4) + ' V' + (GY + 4) + ' M0 ' + (GY - 4) + ' V' + (GY + 4) + ' M3 ' + (GY - 4) + ' V' + (GY + 4) + '"/>' +
      '</g>' +
      '</svg>';
  }

  function mountLive(l, panel, p){
    var lv = l.live, up = lv.dir === 'up', pos = l.kind === 'positive', f = l.failure;
    var svg = panel.querySelector('.fl-gauge'), mk = panel.querySelector('.fl-g-mk'), state = panel.querySelector('.fl-g-state');
    var spG = panel.querySelector('.fl-g-sp'), spT = panel.querySelector('.fl-g-spt'), sp0 = panel.querySelector('.fl-g-sp0');
    var ring = panel.querySelector('.fl-ringfig svg'), now = panel.querySelector('.fl-now'), sr = panel.querySelector('.fl-sr');
    var cutfb = panel.querySelector('.fl-cutfb'), band = panel.querySelector('.fl-g-live'), cutbs = [].slice.call(panel.querySelectorAll('.fl-cutb'));
    /* The place in the body (loop-scenes.js, loaded on first use): is-on while the variable is off,
       is-act once the signal reaches the effector, --fs-v how far off. */
    var sceneFig = panel.querySelector('.fl-scenefig'), scene = null;
    function sceneSet(on, act){ if(!scene) return; if(on != null) scene.classList.toggle('is-on', !!on); if(act != null) scene.classList.toggle('is-act', !!act); }
    var v = 0;          // how far the variable is off its set point, 0..1, on this loop's side
    var spOff = 0;      // how far the set point itself has moved, 0..1, on this loop's side (fever, reset)
    var cut = '';       // the part cut, or ''
    var timers = [], raf = 0, running = false;
    var half = (GX1 - GX0) / 2;
    // (after the state above: when the drawings are already loaded this runs at once and draws)
    loadScenes(function(){
      var A = window.AnpLoopScenes;
      if(!A || !A.has(l) || !document.contains(sceneFig)) return;
      sceneFig.innerHTML = A.svg(l);   // the effector is named on the ring, not again under the drawing (pass 2)
      sceneFig.hidden = false; scene = sceneFig.querySelector('svg');
      panel.classList.add('has-scene'); var st = panel.closest('.fl-ls-stage') || (sceneFig.parentNode && sceneFig.parentNode.classList.contains('fl-ls-stage') ? sceneFig.parentNode : null); if(st) st.classList.add('has-scene');
      draw();
    });
    function xOf(val){ return GC + (up ? 1 : -1) * val * half; }
    function word(){
      var d = v - spOff, a = Math.abs(d), side = (up ? d : -d) > 0 ? 'above' : 'below';
      if(pos) return a < 0.04 ? 'at the starting level' : (a > 0.85 ? 'far ' : '') + side + ' the start';
      if(a < 0.04) return spOff ? 'at the new set point' : 'at the set point';
      return (a > 0.6 ? 'far ' : a < 0.25 ? 'a little ' : '') + side + ' the ' + (spOff ? 'new ' : '') + 'set point';
    }
    function draw(){
      mk.setAttribute('transform', 'translate(' + xOf(v).toFixed(1) + ' 0)');
      spG.setAttribute('transform', 'translate(' + (xOf(spOff) - GC).toFixed(1) + ' 0)');
      var w = word();
      // pass 3: the state line speaks only when there is something to say (off the set point, or a moved set point)
      state.textContent = Math.abs(v - spOff) < 0.04 && !spOff ? '' : w.charAt(0).toUpperCase() + w.slice(1);
      mk.setAttribute('aria-valuenow', String(Math.round(Math.max(0, v) * 100)));
      mk.setAttribute('aria-valuetext', lv.variable + ': ' + w);
      svg.classList.toggle('is-off', Math.abs(v - spOff) >= 0.04);
      if(scene){ scene.style.setProperty('--fs-v', Math.max(0, Math.min(1, v - spOff)).toFixed(3)); sceneSet(Math.abs(v - spOff) >= 0.04); }
    }
    function clearRing(keepAct){ svg.classList.remove('is-na'); ring.querySelectorAll('.is-lit,.is-stop').forEach(function(x){ x.classList.remove('is-lit'); x.classList.remove('is-stop'); }); if(!pos && !keepAct) sceneSet(null, false); }
    function stop(){ timers.forEach(clearTimeout); timers = []; clearTimeout(keyT); if(raf) cancelAnimationFrame(raf); raf = 0; running = false; panel.classList.remove('is-running'); }
    function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
    function tween(to, ms, done, which){
      if(raf) cancelAnimationFrame(raf);
      var key = which || 'v', from = key === 'v' ? v : spOff, t0 = 0;
      if(reduced() || ms <= 0){ if(key === 'v') v = to; else spOff = to; draw(); if(done) done(); return; }
      function step(t){
        if(!t0) t0 = t;
        var k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3), x = from + (to - from) * e;
        if(key === 'v') v = x; else spOff = x;
        draw();
        if(k < 1) raf = requestAnimationFrame(step); else { raf = 0; if(done) done(); }
      }
      raf = requestAnimationFrame(step);
    }
    function caption(k, extra){
      now.innerHTML = '<span class="fl-now-n fl-now-' + k + '">' + (SLOTS.indexOf(k) + 1) + '</span><b>' + esc(LABELS[k]) + ':</b> ' + esc(l.slots[k].text) + (extra ? ' <span class="fl-now-x">' + esc(extra) + '</span>' : '');
    }
    function light(k){
      var g = ring.querySelector('[data-k="' + k + '"]'), a = ring.querySelector('[data-from="' + k + '"]');
      if(g){ g.classList.add('is-lit'); g.classList.add('is-seen'); }
      if(a) a.classList.add('is-lit');
      if(k === 'effector' && stopsAt() !== 'effector') sceneSet(null, true);
    }
    function brokenMode(){ return cut && cut === f.part ? lv.broken : cut ? 'cut' : ''; }
    function stopsAt(){ var m = brokenMode(); return m === 'cut' || (m && BROKEN_CUT[m]) ? cut : ''; }
    function say(t){ sr.textContent = ''; later(function(){ sr.textContent = t; }, 30); }

    /* One trip round the ring. fast: a quick pulse (later cycles). */
    function cycle(fast, done){
      /* Accuracy check 2 (2026-11-11): between the pulses of a negative loop the effector keeps working (the
         vessels stay narrowed, shivering goes on) until the variable is back; finish() turns it off. */
      clearRing(fast);
      var halt = stopsAt(), dt = fast ? 170 : 520, i = 0;
      if(reduced()){
        var end = halt ? SLOTS.indexOf(halt) : SLOTS.length - 1;
        for(var j = 0; j <= end; j++) light(SLOTS[j]);
        if(halt){ ring.querySelector('[data-k="' + halt + '"]').classList.add('is-stop'); caption(halt, 'The signal stops here.'); }
        else caption('response');
        done(!halt);
        return;
      }
      (function next(){
        var k = SLOTS[i];
        light(k);
        if(!fast) caption(k);
        if(k === halt){
          ring.querySelector('[data-k="' + k + '"]').classList.add('is-stop');
          caption(k, 'The signal stops here.');
          later(function(){ done(false); }, dt);
          return;
        }
        if(++i < SLOTS.length) later(next, dt); else later(function(){ done(true); }, dt * 0.6);
      })();
    }

    function run(){
      stop();
      var mode = brokenMode(), n = 0;
      if(Math.abs(v - spOff) < 0.04 && mode !== 'never'){
        var q = 'At the ' + (pos ? 'starting level' : spOff ? 'new set point' : 'set point') + ': no stimulus, so the loop is quiet.';
        now.textContent = q; say(q); return;
      }
      running = true; panel.classList.add('is-running');
      if(mode === 'never'){ tween(0, 600, finish); return; }
      cycle(false, function after(reached){
        n++;
        if(!reached){
          // The signal stopped at the cut part: nothing drives the effector.
          if(mode === 'text'){ svg.classList.add('is-na'); return finish(); }
          if(mode === 'stalls' || pos) return finish();
          if(mode === 'worse') return tween(1, 1400, finish);
          return tween(Math.min(1, v + 0.2), 1400, finish);   // 'cut', 'uncorrected': the stimulus goes on
        }
        if(mode === 'reset'){
          // The sensors now read the higher level as normal: the set point moves to it.
          return tween(v, 1200, finish, 'sp');
        }
        if(pos){
          tween(Math.min(1, v * 1.6 + 0.12), 520, function(){
            if(v >= 0.99 || n > 8){ v = 1; draw(); return finish(); }
            cycle(true, after);
          });
          return;
        }
        // Negative feedback: the response pulls the variable back toward the set point.
        var gap = v - spOff;
        var keep = mode === 'slower' ? 0.8 : mode === 'corrected' ? 0.55 : mode === 'partial' ? 0.7 : 0.42;
        var rest = mode === 'partial' ? Math.min(gap, 0.3) : 0;
        var next = spOff + Math.max(rest, gap * keep);
        if(reduced()){ v = spOff + rest; draw(); return finish(); }
        tween(next, mode === 'slower' ? 1100 : 650, function(){
          if(v - spOff - rest < 0.035 || n > 10){ tween(spOff + rest, 300, finish); return; }
          cycle(true, after);
        });
      });
    }
    function finish(){
      running = false; panel.classList.remove('is-running');
      var mode = brokenMode(), msg;
      if(mode === 'cut'){
        msg = 'With the ' + lower(cut) + ' cut, the signal stops at ' + lowFirst(l.slots[cut].short) + '. Nothing reaches the effector, so ' +
          (pos ? 'the loop cannot build: ' + lowFirst(lv.variable) + ' gets no stronger.'
               : 'nothing pushes ' + lowFirst(lv.variable) + ' back: it stays off the set point, and drifts further while the stimulus lasts.') +
          ' (Simplified: in the body, other routes or loops may partly make up for a broken part.)';
        now.innerHTML = '<b class="no">Loop broken.</b> ' + esc(msg);
      } else if(mode){
        var o = f.options[f.correct];
        msg = (mode === 'text' ? 'The gauge cannot show this one; here is what happens. ' : '') + o.text + '. ' + o.why.replace(/^Right\.\s*/, '');
        now.innerHTML = '<b class="no">' + esc(LABELS[cut]) + ' failing:</b> ' + esc(msg);
      } else if(pos){
        msg = 'Each cycle the response made the stimulus stronger: positive feedback. ' + (lv.end || '');
        now.innerHTML = '<b class="ok">Positive feedback.</b> ' + esc(msg);
        // Nothing in the loop brings it back: only the outside event (lv.end) stops it. That event comes after a
        // pause, and then the variable falls back, as the ending says (stretch removed, estradiol falls, flow stops).
        later(function(){
          tween(0, 1400, function(){
            clearRing(); sceneSet(false, false);
            var m2 = 'Each cycle the response made the stimulus stronger: positive feedback. ' + lv.end + ' ' + (lv.after || lv.variable + ' falls back to where it started.');
            now.innerHTML = '<b class="ok">Positive feedback, then the end.</b> ' + esc(m2);
            say(m2);
          });
        }, reduced() ? 600 : 2600);
      } else {
        later(function(){ sceneSet(null, false); }, reduced() ? 0 : 900);
        msg = 'The response opposed the stimulus and pulled ' + lowFirst(lv.variable) + ' back to the ' + (spOff ? 'new ' : '') + 'set point: negative feedback. As the gap closed, the stimulus faded and the loop went quiet.';
        now.innerHTML = '<b class="ok">Back at the ' + (spOff ? 'new ' : '') + 'set point.</b> ' + esc(msg);
      }
      say(msg);
    }

    /* Dragging and keys */
    function valFromEvent(e){
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * 340 / r.width;
      var d = (x - GC) / half * (up ? 1 : -1);
      return Math.max(0, Math.min(1, d));
    }
    var dragging = false;
    mk.addEventListener('pointerdown', function(e){ dragging = true; stop(); clearRing(); if(spOff) unshift(); try{ mk.setPointerCapture(e.pointerId); }catch(x){} e.preventDefault(); });
    svg.addEventListener('pointerdown', function(e){ if(dragging) return; if(e.target.closest('.fl-g-mk')) return; stop(); clearRing(); if(spOff) unshift(); v = valFromEvent(e); draw(); dragging = true; try{ svg.setPointerCapture(e.pointerId); }catch(x){} });
    function move(e){ if(!dragging) return; v = valFromEvent(e); draw(); }
    function up_(){ if(!dragging) return; dragging = false; run(); }
    mk.addEventListener('pointermove', move); svg.addEventListener('pointermove', move);
    mk.addEventListener('pointerup', up_); svg.addEventListener('pointerup', up_);
    mk.addEventListener('pointercancel', up_); svg.addEventListener('pointercancel', up_);
    var keyT = 0;
    mk.addEventListener('keydown', function(e){
      var d = 0;
      if(e.key === 'ArrowRight' || e.key === 'ArrowUp') d = up ? 0.1 : -0.1;
      else if(e.key === 'ArrowLeft' || e.key === 'ArrowDown') d = up ? -0.1 : 0.1;
      else if(e.key === 'Home'){ v = 0; d = 0.0001; }
      else if(e.key === 'End'){ v = 1; d = 0.0001; }
      if(!d) return;
      e.preventDefault(); stop(); clearRing(); if(spOff) unshift();
      v = Math.max(0, Math.min(1, v + (Math.abs(d) < 0.001 ? 0 : d))); draw();
      clearTimeout(keyT); keyT = setTimeout(run, 700);
    });
    function unshift(){ spOff = 0; if(lv.shift){ spT.textContent = lv.setPoint; sp0.setAttribute('opacity', '0'); } band.removeAttribute('opacity'); }
    panel.querySelector('.fl-push').addEventListener('click', function(){ stop(); clearRing(); sceneSet(null, false); v = spOff + (pos ? 0.22 : 0.7); draw(); run(); });
    panel.querySelector('.fl-lreset').addEventListener('click', function(){ stop(); clearRing(); ring.querySelectorAll('.is-seen').forEach(function(x){ x.classList.remove('is-seen'); }); sceneSet(false, false); v = 0; unshift(); draw(); now.textContent = ''; say(lv.variable + ' is back at the ' + (pos ? 'starting level' : 'set point') + '.'); });
    var sh = panel.querySelector('.fl-shift');
    if(sh) sh.addEventListener('click', function(){
      // The set point itself moves away (fever): the variable has not changed,
      // but it is now on the stimulus side of the new set point.
      stop(); clearRing(); v = 0; draw();
      spT.textContent = lv.shift.to; sp0.setAttribute('opacity', '1'); band.setAttribute('opacity', '0');
      now.innerHTML = '<b>' + esc(lv.shift.label) + '.</b> ' + esc(lv.variable) + ' has not changed, but it is now below the new set point: that gap is the stimulus.';
      say(now.textContent);
      tween(-0.6, 900, function(){ later(run, reduced() ? 0 : 500); }, 'sp');
    });
    panel.querySelectorAll('.fl-cutb').forEach(function(b){
      b.addEventListener('click', function(){
        stop(); clearRing();
        cut = b.getAttribute('data-cut');
        cutbs.forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
        ring.querySelectorAll('.is-cut').forEach(function(x){ x.classList.remove('is-cut'); });
        if(cut){ var g = ring.querySelector('[data-k="' + cut + '"]'); if(g) g.classList.add('is-cut'); }
        if(!cut){ cutfb.hidden = true; say('Nothing cut. The loop is whole again.'); }
        else if(noPart(l, cut)){
          cutfb.innerHTML = '<p>' + esc(l.slots[cut].text) + '. There is nothing separate to cut; to break this loop, cut a part it has.</p>';
          cutfb.hidden = false; cut = ''; ring.querySelectorAll('.is-cut').forEach(function(x){ x.classList.remove('is-cut'); });
          cutbs.forEach(function(x){ x.setAttribute('aria-pressed', String(x.getAttribute('data-cut') === '')); });
          say(cutfb.textContent);
        } else if(cut === f.part){
          cutfb.innerHTML = '<p><b>The case:</b> ' + esc(f.q) + '</p><p class="anp-small">Push ' + esc(lowFirst(lv.variable)) + ' off again to see what happens.</p>';
          cutfb.hidden = false; say('Case: ' + f.q);
        } else {
          cutfb.innerHTML = '<p>' + esc(LABELS[cut]) + ' cut: ' + esc(l.slots[cut].short) + ' no longer works. Push ' + esc(lowFirst(lv.variable)) + ' off again to see what happens.</p>';
          cutfb.hidden = false; say(cutfb.textContent);
        }
        v = 0; unshift(); draw(); now.textContent = '';
      });
    });
    var ob = panel.querySelector('.fl-otherb');
    if(ob) ob.addEventListener('click', function(){
      var id = ob.getAttribute('data-id'), k = -1;
      queue.forEach(function(x, i){ if(x.id === id) k = i; });
      if(k < 0){ queue = DATA.loops.filter(function(x){ return x.id === id; }); k = 0; }
      stop(); qi = k; startTab = 'live'; renderLoop(); focusEl(Q().querySelector('.fl-title'));
    });
    draw();
    return { stop: function(){ stop(); clearRing(); } };
  }

  /* ------------------------------------------------------------ the diagram
     A ring of seven boxes: down the left (stimulus to control center), across
     the bottom, up the right (efferent pathway to response), and a return
     arrow from the response back to the stimulus. */
  function wrap(text, max){
    var words = String(text).split(/\s+/), lines = [], line = '';
    words.forEach(function(w){
      if(!line) line = w;
      else if((line + ' ' + w).length <= max) line += ' ' + w;
      else { lines.push(line); line = w; }
    });
    if(line) lines.push(line);
    return lines.slice(0, 3);
  }
  /* Stage icons (visual polish 2026-10): each card carries a small drawing of
     what that part is, picked from its own text: a sensory nerve ending or a
     sensing cell, a nerve or a hormone in the blood, the brain or a gland cell,
     muscle or a secreting cell. Drawn on a 24 x 24 grid, white on the stage tone. */
  var ICON = {
    up: '<path d="M12 4 L19 12 H14.5 V20 H9.5 V12 H5 Z"/>',
    down: '<path d="M12 20 L19 12 H14.5 V4 H9.5 V12 H5 Z"/>',
    change: '<path d="M3 15 C6 15 7 7 10 7 C13 7 13.5 17 16.5 17 C18.5 17 19.5 12 21 11" class="fi-s"/>',
    ending: '<path d="M3 20 C7 18 9 15 11 12 M11 12 C11 8 9 6 6 5 M11 12 C14 10 15 7 15 4 M11 12 C15 13 18 12 20 9" class="fi-s"/><circle cx="6" cy="5" r="1.9"/><circle cx="15" cy="4" r="1.9"/><circle cx="20" cy="9" r="1.9"/>',
    cell: '<path d="M12 3.5 C17.5 3.5 20.5 7.5 20.5 12 C20.5 17 17 20.5 12 20.5 C6.5 20.5 3.5 16.5 3.5 12 C3.5 7 7 3.5 12 3.5 Z" class="fi-s"/><circle cx="12.5" cy="12" r="3.6"/><circle cx="7.5" cy="8.5" r="1"/><circle cx="16.5" cy="16.5" r="1"/>',
    nerve: '<path d="M2 12 H22" class="fi-s fi-thin"/><rect x="4" y="9" width="5" height="6" rx="3"/><rect x="11" y="9" width="5" height="6" rx="3"/><path d="M18 8 L22 12 L18 16" class="fi-s"/>',
    hormone: '<path d="M12 3 C12 3 5.5 10.5 5.5 14.5 C5.5 18.2 8.4 21 12 21 C15.6 21 18.5 18.2 18.5 14.5 C18.5 10.5 12 3 12 3 Z"/><circle cx="10" cy="15" r="1.6" class="fi-hole"/><circle cx="14" cy="12.5" r="1.2" class="fi-hole"/><circle cx="13.6" cy="17.4" r="1" class="fi-hole"/>',
    local: '<circle cx="7" cy="12" r="4.5" class="fi-s"/><circle cx="17" cy="12" r="4.5" class="fi-s"/><path d="M10.5 9.5 L13.5 9.5 M10.5 14.5 L13.5 14.5" class="fi-s fi-thin"/>',
    brain: '<path d="M12 5 C10.5 3.5 7 3.8 6.3 6.4 C3.8 6.8 3 9.6 4.2 11.3 C2.8 13.2 3.8 16.3 6.4 16.6 C7 19.2 10.4 20.2 12 18.3 C13.6 20.2 17 19.2 17.6 16.6 C20.2 16.3 21.2 13.2 19.8 11.3 C21 9.6 20.2 6.8 17.7 6.4 C17 3.8 13.5 3.5 12 5 Z"/><path d="M12 5.5 V18 M8 9 C9.5 9.5 10 11 9.2 12.5 M16 9 C14.5 9.5 14 11 14.8 12.5 M7.5 14.5 C9 14 10.5 14.6 11 15.6 M16.5 14.5 C15 14 13.5 14.6 13 15.6" class="fi-in"/>',
    gland: '<circle cx="12" cy="8.5" r="4.2"/><circle cx="7" cy="15" r="4.2"/><circle cx="17" cy="15" r="4.2"/><circle cx="12" cy="13" r="1.6" class="fi-hole"/>',
    muscle: '<path d="M2.5 12 C5 7 9 5.5 12 5.5 C15 5.5 19 7 21.5 12 C19 17 15 18.5 12 18.5 C9 18.5 5 17 2.5 12 Z"/><path d="M5 12 H19 M6.5 9.3 C10 8.4 14 8.4 17.5 9.3 M6.5 14.7 C10 15.6 14 15.6 17.5 14.7" class="fi-in"/>',
    secrete: '<path d="M4 7 C4 5 6 4 8 4 H16 C18 4 20 5 20 7 V12 C20 14 18 15 16 15 H8 C6 15 4 14 4 12 Z"/><circle cx="12" cy="9.5" r="2.4" class="fi-hole"/><circle cx="8" cy="19" r="1.5"/><circle cx="12.5" cy="20.5" r="1.5"/><circle cx="16.5" cy="18.6" r="1.5"/>',
    back: '<path d="M18 7 A7.5 7.5 0 1 0 19.5 13" class="fi-s"/><path d="M14.5 6.5 L19 6.2 L18.7 2" class="fi-s"/>'
  };
  /* The Test board's slots carry a picture of each slot's role (the loop's
     own parts are hidden until placed): a change, a sensing ending, an
     incoming signal, a control center, an outgoing signal, an effector, the
     response turning back. ROLE is the color family (anp.css visual language). */
  var ROLE = { stimulus: 'shape', sensor: 'aff', afferent: 'aff', control: 'accent', efferent: 'eff', effector: 'eff', response: 'shape' };
  var TICON = {
    stimulus: '<path d="M3 15 C6 15 7 7 10 7 C13 7 13.5 17 16.5 17 C18.5 17 19.5 12 21 11" class="fi-s"/>',
    sensor: ICON.ending,
    afferent: '<path d="M2 12 H22" class="fi-s fi-thin"/><path d="M4 12 h4 M10 12 h4" class="fi-s"/><path d="M17 8 L21 12 L17 16" class="fi-s"/>',
    control: '<circle cx="12" cy="12" r="8.5" class="fi-s"/><path d="M12 12 L16.5 8" class="fi-s"/><circle cx="12" cy="12" r="2"/>',
    efferent: '<path d="M2 12 H22" class="fi-s fi-thin"/><path d="M10 12 h4 M16 12 h4" class="fi-s"/><path d="M7 8 L3 12 L7 16" class="fi-s" transform="rotate(180 12 12)"/>',
    effector: ICON.muscle,
    response: ICON.back
  };
  function iconFor(l, k){
    var t = l.slots[k].short;
    if(k === 'stimulus') return /\b(rises?|high|more|stretch|overload|warms|inflation|trickle|flows|strain|sustained)/i.test(t) ? 'up' : /\b(falls?|low|less|cool|below)/i.test(t) ? 'down' : 'change';
    if(k === 'sensor') return /(ending|thermorecep|baroreceptor|chemoreceptor|spindle|stretch|sensory receptor|light sensor|nerve)/i.test(t) ? 'ending' : 'cell';
    if(k === 'afferent' || k === 'efferent'){
      if(/^none/i.test(t)) return 'local';
      if(/(nerve|neuron|fiber|axon|vagus|vagal|tract|sympath|motor|phrenic|splanchnic|brainstem|IX|within the hypothalamus)/i.test(t)) return 'nerve';
      if(/(blood|hormone|portal|ACTH|ADH|EPO|FSH|TSH|GnRH|secretin|PTH|insulin|glucagon|gastrin|aldosterone|angiotensin|oxytocin|ANP|vitamin)/i.test(t)) return 'hormone';
      return 'local';
    }
    if(k === 'control') return /(brain|hypothalam|medull|pontine|cord|horn|pretectal|respiratory|cardiovascular|enteric)/i.test(t) ? 'brain' : 'gland';
    if(k === 'effector') return /(muscle|detrusor|diaphragm|myometrium|sphincter|arteriol|vessel|heart|SA node|intercostal|iris|antrum)/i.test(t) ? 'muscle' : 'secrete';
    return 'back';
  }
  /* A phone in portrait (docs/tools-phone-pass.md): the ring shares a short
     stage with the gauge, so its boxes are shorter and wider (344 x 316
     instead of 340 x 416), the icon smaller and the text larger: at a
     360 px screen the box labels render at 12 px and up instead of 8. */
  function phoneRing(){ try{ return window.matchMedia('(max-width:640px), (max-width:999.98px) and (max-height:540px)').matches; }catch(e){ return false; } }
  function loopSvg(l, live){
    var ph = phoneRing();
    var W = ph ? 344 : 340, BW = ph ? 160 : 154, BH = ph ? 68 : 80, GAP = ph ? 12 : 24, X = ph ? [2, 182] : [4, 182], TOP = ph ? 4 : 12;
    function y(r){ return TOP + r * (BH + GAP); }
    var pos = { stimulus: [0, 0], sensor: [0, 1], afferent: [0, 2], control: [0, 3], efferent: [1, 3], effector: [1, 2], response: [1, 1] };
    var cls = { stimulus: 'shape', sensor: 'aff', afferent: 'aff', control: 'accent', efferent: 'eff', effector: 'eff', response: 'shape' };
    var H = y(3) + BH + TOP;
    var s = '';
    SLOTS.forEach(function(k){
      var cx = X[pos[k][0]], cy = y(pos[k][1]);
      // Phone: the bottom-right box stops short of the stage's Enlarge button.
      var bw = ph && k === 'efferent' ? BW - 18 : BW;
      var lines = wrap(l.slots[k].short, bw < BW ? 18 : 20);
      var ic = ph ? '<g transform="translate(' + (cx + 5) + ' ' + (cy + 5) + ') scale(.7)">' : '<g transform="translate(' + (cx + 7) + ' ' + (cy + 6) + ')">';
      var ly = ph ? [17, lines.length === 3 ? 35 : lines.length === 2 ? 41 : 48, 15] : [25, lines.length === 3 ? 46 : lines.length === 2 ? 52 : 59, 14];
      s += '<g data-k="' + k + '" class="fl-node fl-n-' + cls[k] + '"><rect class="fl-card-bg ' + cls[k] + '" x="' + cx + '" y="' + cy + '" width="' + bw + '" height="' + BH + '" rx="12"/>' +
        '<rect class="fl-card-band" x="' + cx + '" y="' + cy + '" width="6" height="' + BH + '" rx="3"/>' +
        ic + '<g class="fl-ic"><circle class="fl-ic-bg" cx="15" cy="15" r="15"/><g class="fl-ic-g" transform="translate(4.2 4.2) scale(.9)">' + ICON[iconFor(l, k)] + '</g></g></g>' +
        '<text class="fl-svg-l" x="' + (cx + (ph ? 32 : 43)) + '" y="' + (cy + ly[0]) + '">' + esc(LABELS[k]) + '</text>' +
        lines.map(function(t, i){ return '<text class="fl-svg-t" x="' + (cx + bw / 2) + '" y="' + (cy + ly[1] + i * ly[2]) + '" text-anchor="middle">' + esc(t) + '</text>'; }).join('') + '</g>';
    });
    var lx = X[0] + BW / 2, rx = X[1] + BW / 2;
    // each link carries a traveling impulse while it is lit
    function link(from, d, extra){ return '<g data-from="' + from + '" class="fl-link"><path class="causes' + (extra || '') + '" d="' + d + '"/><path class="fl-imp" d="' + d + '"/></g>'; }
    for(var r = 0; r < 3; r++) s += link(SLOTS[r], 'M' + lx + ' ' + (y(r) + BH + 2) + ' V' + (y(r + 1) - 5));
    s += link('control', 'M' + (X[0] + BW + 2) + ' ' + (y(3) + BH / 2) + ' H' + (X[1] - 5));
    for(r = 3; r > 1; r--) s += link(r === 3 ? 'efferent' : 'effector', 'M' + rx + ' ' + (y(r) - 2) + ' V' + (y(r - 1) + BH + 5));
    // response feeds back on the stimulus, round a rounded corner
    var fx = X[1] + BW - 28, fy = y(0) + BH / 2;
    s += link('response', 'M' + fx + ' ' + (y(1) - 2) + ' V' + (fy + 10) + ' Q' + fx + ' ' + fy + ' ' + (fx - 10) + ' ' + fy + ' H' + (X[0] + BW + 5), ' fl-return');
    var neg = l.kind === 'negative';
    if(live){
      // shown while the response's link is lit (pass 3), so the landing ring carries only the part names
      s += '<text class="lbl-sm fl-actson" x="' + (X[1] + BW / 2 - 8) + '" y="' + (fy - 9) + '" text-anchor="middle">acts on the variable</text>';
      var la = 'The loop as a ring of seven parts. ' + SLOTS.map(function(k){ return LABELS[k] + ': ' + l.slots[k].short; }).join('. ') + '. The response acts back on the variable.';
      return '<svg class="fl-svg fl-ring' + (ph ? ' fl-ph' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(la) + '">' + s + '</svg>';
    }
    s += '<text class="fl-svg-k" x="' + (X[1] + 64) + '" y="' + (fy - 9) + '" text-anchor="middle">' + (neg ? 'Negative feedback' : 'Positive feedback') + '</text>' +
      '<text class="lbl-sm" x="' + (X[1] + 60) + '" y="' + (fy + 20) + '" text-anchor="middle">' + (neg ? 'the response opposes' : 'the response strengthens') + '</text>' +
      '<text class="lbl-sm" x="' + (X[1] + 60) + '" y="' + (fy + 35) + '" text-anchor="middle">the stimulus</text>';
    var aria = 'The finished loop. ' + SLOTS.map(function(k){ return LABELS[k] + ': ' + l.slots[k].text; }).join('. ') + '. ' + (neg ? 'Negative feedback: the response opposes the stimulus.' : 'Positive feedback: the response strengthens the stimulus.');
    return '<svg class="fl-svg' + (ph ? ' fl-ph' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(aria) + '">' + s + '</svg>';
  }
})();
